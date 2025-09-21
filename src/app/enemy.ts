import { Injectable } from '@angular/core';
import * as THREE from 'three';

const LEVEL_HEIGHT = 3;

@Injectable({ providedIn: 'root' })
export class EnemyService {
  public enemies: THREE.Mesh[] = [];
  private scene!: THREE.Scene;

  public createEnemies(scene: THREE.Scene, roomPositions: { x: number; z: number, level: number }[]): void {
    this.scene = scene;
    this.enemies.forEach(e => this.scene.remove(e));
    this.enemies = [];

    const enemyGeometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
    const enemyMaterial = new THREE.MeshStandardMaterial({ color: 0xff0000 });

    // Don't spawn an enemy in the very first room (the entrance)
    const startingRoomPosition = roomPositions[0];

    roomPositions.forEach(pos => {
      // Check if the position is not the starting room
      if (pos.x !== startingRoomPosition.x || pos.z !== startingRoomPosition.z || pos.level !== startingRoomPosition.level) {
          const yPos = (pos.level - 1) * LEVEL_HEIGHT + 0.4; // Calculate Y based on level
          const enemy = new THREE.Mesh(enemyGeometry, enemyMaterial.clone());
          enemy.position.set(pos.x, yPos, pos.z);
          enemy.castShadow = true;
          this.enemies.push(enemy);
          this.scene.add(enemy);
      }
    });
  }

  public updatePositions(characterPosition: THREE.Vector3): void {
    this.enemies.forEach(enemy => {
      // Only move if on the same level
      if(Math.abs(enemy.position.y - characterPosition.y) < 1) {
        const direction = new THREE.Vector3().subVectors(characterPosition, enemy.position).normalize();
        enemy.position.add(direction.multiplyScalar(0.01));
      }
    });
  }

  public checkCollisions(characterPosition: THREE.Vector3, onCollision: () => void): void {
    for (const enemy of this.enemies) {
        if (enemy.visible && enemy.position.distanceTo(characterPosition) < 0.5) {
            onCollision();
            break; // only one collision at a time
        }
    }
  }
}
