import { ElementRef, Injectable, inject, signal } from '@angular/core';
import * as THREE from 'three';
import { Room } from './models/room.model';
import { CharacterService } from './character';
import { VegetableService } from './vegetable';
import { ScoreService } from './score';
import { EnemyService } from './enemy';
import { EffectsService } from './effects';

const LEVEL_HEIGHT = 3; // Height difference between floors

@Injectable({ providedIn: 'root' })
export class SceneService {
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private characterService = inject(CharacterService);
  private vegetableService = inject(VegetableService);
  private scoreService = inject(ScoreService);
  private enemyService = inject(EnemyService);
  private effectsService = inject(EffectsService);
  private keysPressed: { [key: string]: boolean } = {};
  private rooms: { roomData: Room, walls: THREE.Mesh[], floor: THREE.Mesh, staircase?: THREE.Box3[] }[] = [];
  private raycaster = new THREE.Raycaster();

  // Public state for pointer lock
  public isLocked = signal(false);

  // Event handlers for keyboard to add/remove them
  private keyDownHandler!: (event: KeyboardEvent) => void;
  private keyUpHandler!: (event: KeyboardEvent) => void;

  public createScene(el: ElementRef, rooms: Room[]): void {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x333333);

    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ canvas: el.nativeElement, antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;

    this.effectsService.init(this.scene);

    const roomPositions = this.addRoomsToScene(rooms);
    this.characterService.createCharacter(this.scene);
    this.vegetableService.createVegetables(this.scene, roomPositions);
    this.enemyService.createEnemies(this.scene, roomPositions);

    this.addLights();

    // Listen for pointer lock changes to enable/disable controls
    document.addEventListener('pointerlockchange', this.onPointerLockChange.bind(this), false);

    this.animate();
  }

  public lockCursor(): void {
    this.renderer.domElement.requestPointerLock();
  }

  private onPointerLockChange(): void {
    const isPointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.isLocked.set(isPointerLocked);
    if (isPointerLocked) {
      this.setupKeyboardListeners();
    } else {
      this.removeKeyboardListeners();
    }
  }

  private addRoomsToScene(rooms: Room[]): { x: number; z: number, level: number }[] {
    const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x808080, side: THREE.DoubleSide });
    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xcccccc });
    const roomPositions: { x: number; z: number, level: number }[] = [];

    rooms.forEach(roomData => {
        const [gridX, gridY] = this.parseGridPosition(roomData.style);
        const [width, height] = this.parseGridSpan(roomData.style);
        const roomCenterX = gridX + (width / 2) - 0.5;
        const roomCenterZ = gridY + (height / 2) - 0.5;
        const roomY = (roomData.level - 1) * LEVEL_HEIGHT;

        const floorGeometry = new THREE.BoxGeometry(width, 0.1, height);
        const floorMesh = new THREE.Mesh(floorGeometry, floorMaterial);
        floorMesh.position.set(roomCenterX, roomY, roomCenterZ);
        floorMesh.receiveShadow = true;
        this.scene.add(floorMesh);

        roomPositions.push({ x: roomCenterX, z: roomCenterZ, level: roomData.level });

        const walls = this.createWallsForRoom(roomData, roomCenterX, roomCenterZ, roomY, width, height, wallMaterial);
        const roomInfo: any = { roomData, walls, floor: floorMesh };

        if (roomData.staircase === 'up') {
            roomInfo.staircase = this.createStaircase(roomCenterX, roomCenterZ, roomY);
        }
        this.rooms.push(roomInfo);
    });
    return roomPositions;
  }

  private createWallsForRoom(room: Room, x: number, z: number, y: number, width: number, height: number, material: THREE.MeshStandardMaterial): THREE.Mesh[] {
    const wallHeight = 2.5; // Lowered ceilings
    const wallThickness = 0.2;
    let allWalls: THREE.Mesh[] = [];

    const wallConfigs = {
        North: { w: width, h: wallThickness, x_offset: 0, z_offset: -height / 2 },
        South: { w: width, h: wallThickness, x_offset: 0, z_offset: height / 2 },
        West: { w: wallThickness, h: height, x_offset: -width / 2, z_offset: 0 },
        East: { w: wallThickness, h: height, x_offset: width / 2, z_offset: 0 },
    };

    (Object.keys(wallConfigs) as Array<keyof typeof wallConfigs>).forEach(wallName => {
        const config = wallConfigs[wallName];
        const door = room.doors?.find(d => d.wall === wallName);
        const doorWidth = 1.5;

        if (door) {
            const wallSegments = this.createWallWithDoor(config, door.position, doorWidth, wallHeight, wallThickness);
            wallSegments.forEach(seg => {
                const wall = new THREE.Mesh(seg.geometry, material.clone());
                wall.position.set(x + seg.x_offset, y + wallHeight / 2, z + seg.z_offset);
                wall.castShadow = true;
                this.scene.add(wall);
                allWalls.push(wall);
            });
        } else {
            const wallGeo = new THREE.BoxGeometry(config.w, wallHeight, config.h);
            const wall = new THREE.Mesh(wallGeo, material.clone());
            wall.position.set(x + config.x_offset, y + wallHeight / 2, z + config.z_offset);
            wall.castShadow = true;
            this.scene.add(wall);
            allWalls.push(wall);
        }
    });
    return allWalls;
  }

  private createWallWithDoor(config: any, doorRelPos: number, doorWidth: number, wallHeight: number, wallThickness: number) {
    const isVertical = config.h > config.w;
    const wallLen = isVertical ? config.h : config.w;
    
    const doorCenter = -wallLen / 2 + wallLen * doorRelPos;

    const seg1Len = wallLen * doorRelPos - doorWidth / 2;
    const seg2Len = wallLen - (wallLen * doorRelPos + doorWidth / 2);

    const segments = [];

    if (seg1Len > 0.01) {
        const seg1Geo = isVertical ? new THREE.BoxGeometry(wallThickness, wallHeight, seg1Len) : new THREE.BoxGeometry(seg1Len, wallHeight, wallThickness);
        const seg1Offset = -wallLen/2 + seg1Len/2;
        segments.push({ geometry: seg1Geo, x_offset: isVertical ? config.x_offset : seg1Offset, z_offset: isVertical ? seg1Offset : config.z_offset });
    }
    if (seg2Len > 0.01) {
        const seg2Geo = isVertical ? new THREE.BoxGeometry(wallThickness, wallHeight, seg2Len) : new THREE.BoxGeometry(seg2Len, wallHeight, wallThickness);
        const seg2Offset = wallLen/2 - seg2Len/2;
        segments.push({ geometry: seg2Geo, x_offset: isVertical ? config.x_offset : seg2Offset, z_offset: isVertical ? seg2Offset : config.z_offset });
    }
    return segments;
  }

  private createStaircase(x: number, z: number, y: number): THREE.Box3[] {
    const stepCount = 12;
    const stepWidth = 1.2;
    const stepDepth = 0.35;
    const stepHeight = LEVEL_HEIGHT / stepCount;
    const boundingBoxes: THREE.Box3[] = [];

    for (let i = 0; i < stepCount; i++) {
        const geo = new THREE.BoxGeometry(stepWidth, stepHeight, stepDepth);
        const mat = new THREE.MeshStandardMaterial({ color: 0x964B00 });
        const step = new THREE.Mesh(geo, mat);
        step.position.set(x, y + i * stepHeight, z - (stepCount * stepDepth / 2) + i * stepDepth);
        step.castShadow = true;
        this.scene.add(step);

        const box = new THREE.Box3().setFromObject(step);
        boundingBoxes.push(box);
    }
    return boundingBoxes;
  }

  public checkWallCollision(nextPos: THREE.Vector3): boolean {
    const characterBox = new THREE.Box3().setFromObject(this.characterService.character);
    characterBox.translate(nextPos.clone().sub(this.characterService.character.position));

    const currentLevel = this.getCurrentLevel();
    const walls = this.rooms.filter(r => r.roomData.level === currentLevel).flatMap(r => r.walls);

    for (const wall of walls) {
        const wallBox = new THREE.Box3().setFromObject(wall);
        if (characterBox.intersectsBox(wallBox)) {
            return true;
        }
    }
    return false;
  }

  public isPositionOnStairs(pos: THREE.Vector3): boolean {
    const room = this.rooms.find(r => r.roomData.staircase && r.roomData.level === 1);
    if (!room || !room.staircase) return false;

    const charBox = new THREE.Box3().setFromObject(this.characterService.character);
    for (const stepBox of room.staircase) {
        if (charBox.intersectsBox(stepBox)) return true;
    }
    return false;
  }

  private getCurrentLevel(): number {
      return Math.floor(this.characterService.character.position.y / LEVEL_HEIGHT) + 1;
  }

  private parseGridPosition(style: { [key: string]: string }): [number, number] {
    const gridColumnStart = parseInt(style['grid-column'].split(' / ')[0]);
    const gridRowStart = parseInt(style['grid-row'].split(' / ')[0]);
    return [gridColumnStart, gridRowStart];
  }

  private parseGridSpan(style: { [key: string]: string }): [number, number] {
    const [colStart, colEnd] = style['grid-column'].split(' / ').map(Number);
    const [rowStart, rowEnd] = style['grid-row'].split(' / ').map(Number);
    return [colEnd - colStart, rowEnd - rowStart];
  }

  private addLights(): void {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
    directionalLight.position.set(20, 30, 25);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.top = 20;
    directionalLight.shadow.camera.bottom = -20;
    directionalLight.shadow.camera.left = -20;
    directionalLight.shadow.camera.right = 20;
    this.scene.add(directionalLight);
  }

  private setupKeyboardListeners(): void {
    this.keyDownHandler = (event) => { this.keysPressed[event.key.toLowerCase()] = true; };
    this.keyUpHandler = (event) => { this.keysPressed[event.key.toLowerCase()] = false; };
    window.addEventListener('keydown', this.keyDownHandler);
    window.addEventListener('keyup', this.keyUpHandler);
  }

  private removeKeyboardListeners(): void {
    window.removeEventListener('keydown', this.keyDownHandler);
    window.removeEventListener('keyup', this.keyUpHandler);
    this.keysPressed = {};
  }

  private animate(): void {
    requestAnimationFrame(() => this.animate());
    const character = this.characterService.character;

    if (character) {
        let nextPosition = this.characterService.calculateNextPosition(this.keysPressed);
        const onStairs = this.isPositionOnStairs(character.position);

        if (onStairs) {
             const stairClimbSpeed = 0.05;
             if (this.keysPressed['w']) { nextPosition.y += stairClimbSpeed; }
             if (this.keysPressed['s']) { nextPosition.y -= stairClimbSpeed; }
        }

        if (!this.checkWallCollision(nextPosition)) {
            this.characterService.setPosition(nextPosition);

            const onSolidGround = !onStairs && Math.abs(character.position.y % LEVEL_HEIGHT) < 0.1;
            if(onSolidGround) {
                this.characterService.setSafePosition(character.position);
            }
        }

        this.updateLevelVisibility(this.getCurrentLevel());

        this.vegetableService.checkCollisions(character.position, (veg) => {
            this.effectsService.showCollectionEffect(veg.mesh.position);
            this.vegetableService.removeVegetable(veg);
            this.scoreService.incrementScore();
        });

        this.enemyService.checkCollisions(character.position, () => {
            this.characterService.resetPosition();
        });

        this.updateWallOpacity();
        // Update camera to be closer to the character
        this.camera.position.set(character.position.x + 4, character.position.y + 6, character.position.z + 4);
        this.camera.lookAt(character.position);
    }

    this.renderer.render(this.scene, this.camera);
  }

  private updateLevelVisibility(currentLevel: number): void {
      this.rooms.forEach(room => {
          const isVisible = room.roomData.level === currentLevel;
          room.walls.forEach(wall => wall.visible = isVisible);
          room.floor.visible = isVisible;
          if (room.staircase) {
              // Special handling for stairs to be visible from both levels
              const isStairRoomVisible = room.roomData.level === currentLevel || room.roomData.level === currentLevel - 1;
              this.scene.children.forEach(child => {
                  if (room.staircase!.some(box => box.containsPoint(child.position))) {
                      child.visible = isStairRoomVisible;
                  }
              });
          }
      });

      this.enemyService.enemies.forEach(e => e.visible = this.rooms.some(r => r.roomData.level === currentLevel && r.floor.position.distanceTo(e.position) < 15));
      this.vegetableService.vegetables().forEach(v => v.mesh.visible = this.rooms.some(r => r.roomData.level === currentLevel && r.floor.position.distanceTo(v.mesh.position) < 15));
  }

  private updateWallOpacity(): void {
    const character = this.characterService.character;
    if (!character) return;

    const currentLevel = this.getCurrentLevel();
    const wallsOnCurrentLevel = this.rooms
        .filter(r => r.roomData.level === currentLevel)
        .flatMap(r => r.walls);

    wallsOnCurrentLevel.forEach(wall => {
        const material = wall.material as THREE.MeshStandardMaterial;
        if (material.transparent) {
            material.opacity = 1.0;
            material.transparent = false;
        }
    });

    const cameraPosition = this.camera.position;
    const direction = new THREE.Vector3().subVectors(character.position, cameraPosition).normalize();
    this.raycaster.set(cameraPosition, direction);

    const intersects = this.raycaster.intersectObjects(wallsOnCurrentLevel, false);

    for (const intersect of intersects) {
        if (intersect.distance < cameraPosition.distanceTo(character.position)) {
            const material = (intersect.object as THREE.Mesh).material as THREE.MeshStandardMaterial;
            material.transparent = true;
            material.opacity = 0.2;
        }
    }
  }
}
