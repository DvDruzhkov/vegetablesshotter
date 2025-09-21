import { Injectable } from '@angular/core';
import * as THREE from 'three';

@Injectable({ providedIn: 'root' })
export class CharacterService {
  public character!: THREE.Mesh;
  private speed = 0.1;
  private moveDirection = new THREE.Vector3();
  private lastSafePosition = new THREE.Vector3(1.5, 0.25, 1.5);

  public createCharacter(scene: THREE.Scene): void {
    const geometry = new THREE.CylinderGeometry(0.2, 0.2, 0.5, 32);
    const material = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
    this.character = new THREE.Mesh(geometry, material);
    this.character.position.copy(this.lastSafePosition);
    this.character.castShadow = true;
    scene.add(this.character);
  }

  public calculateNextPosition(keysPressed: { [key: string]: boolean }): THREE.Vector3 {
    this.moveDirection.x = 0;
    this.moveDirection.z = 0;

    if (keysPressed['w']) { this.moveDirection.z = -1; }
    if (keysPressed['s']) { this.moveDirection.z = 1; }
    if (keysPressed['a']) { this.moveDirection.x = -1; }
    if (keysPressed['d']) { this.moveDirection.x = 1; }

    if (this.moveDirection.length() > 0) {
        this.moveDirection.normalize();
    }

    const nextPosition = this.character.position.clone();
    nextPosition.x += this.moveDirection.x * this.speed;
    nextPosition.z += this.moveDirection.z * this.speed;

    return nextPosition;
  }

  public setPosition(position: THREE.Vector3): void {
    this.character.position.copy(position);
  }

  public setSafePosition(position: THREE.Vector3): void {
      this.lastSafePosition.copy(position);
  }

  public resetPosition(): void {
    this.character.position.copy(this.lastSafePosition);
  }

  public getMoveDirection(): THREE.Vector3 {
      return this.moveDirection;
  }
}
