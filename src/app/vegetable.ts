import { Injectable, computed, signal } from '@angular/core';
import * as THREE from 'three';

interface Vegetable {
  mesh: THREE.Mesh;
  type: 'carrot' | 'tomato' | 'cabbage';
}

const LEVEL_HEIGHT = 3;

@Injectable({ providedIn: 'root' })
export class VegetableService {
  public readonly vegetables = signal<Vegetable[]>([]);
  public readonly remainingCount = computed(() => this.vegetables().length);
  public readonly allCollected = computed(() => this.initialVegetableCount > 0 && this.remainingCount() === 0);

  private sceneRef: THREE.Scene | null = null;
  private roomPositionsRef: { x: number; z: number, level: number }[] = [];
  private initialVegetableCount = 0;

  private vegetableTypes = {
    carrot: { geometry: new THREE.ConeGeometry(0.15, 0.4, 16), material: new THREE.MeshStandardMaterial({ color: 0xffa500 }) },
    tomato: { geometry: new THREE.SphereGeometry(0.15, 16, 16), material: new THREE.MeshStandardMaterial({ color: 0xff6347 }) },
    cabbage: { geometry: new THREE.SphereGeometry(0.2, 16, 16), material: new THREE.MeshStandardMaterial({ color: 0x98fb98 }) },
  };

  public createVegetables(scene: THREE.Scene, roomPositions: { x: number; z: number, level: number }[]): void {
    this.sceneRef = scene;
    this.roomPositionsRef = roomPositions;
    this.initialVegetableCount = roomPositions.length;

    this.vegetables().forEach(v => this.sceneRef?.remove(v.mesh));
    const newVegetables: Vegetable[] = [];

    const types = Object.keys(this.vegetableTypes) as (keyof typeof this.vegetableTypes)[];

    roomPositions.forEach((pos, i) => {
      const type = types[i % types.length];
      const { geometry, material } = this.vegetableTypes[type];
      const mesh = new THREE.Mesh(geometry, material.clone());
      const yPos = (pos.level - 1) * LEVEL_HEIGHT + 0.25; // Calculate Y based on level
      mesh.position.set(pos.x, yPos, pos.z);
      mesh.castShadow = true;

      const vegetable: Vegetable = { mesh, type };
      newVegetables.push(vegetable);
      scene.add(mesh);
    });

    this.vegetables.set(newVegetables);
  }

  public checkCollisions(characterPosition: THREE.Vector3, onCollect: (vegetable: Vegetable) => void): void {
    for (const vegetable of this.vegetables()) {
      if (characterPosition.distanceTo(vegetable.mesh.position) < 0.5) {
        onCollect(vegetable);
      }
    }
  }

  public removeVegetable(vegetableToRemove: Vegetable) {
    this.vegetables.update(currentVegetables => {
        if (!currentVegetables.includes(vegetableToRemove)) return currentVegetables;

        this.sceneRef?.remove(vegetableToRemove.mesh);
        return currentVegetables.filter(v => v !== vegetableToRemove);
    });
  }

  public reset() {
    if (this.sceneRef) {
      this.createVegetables(this.sceneRef, this.roomPositionsRef);
    }
  }
}
