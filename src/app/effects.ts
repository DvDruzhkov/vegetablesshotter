import { Injectable } from '@angular/core';
import * as THREE from 'three';

@Injectable({ providedIn: 'root' })
export class EffectsService {
  private scene!: THREE.Scene;

  public init(scene: THREE.Scene): void {
    this.scene = scene;
  }

  public showCollectionEffect(position: THREE.Vector3): void {
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesMaterial = new THREE.PointsMaterial({ color: 0xffff00, size: 0.1, transparent: true, opacity: 0.8 });

    const vertices = [];
    for (let i = 0; i < 20; i++) {
      vertices.push(
        position.x + (Math.random() - 0.5),
        position.y + (Math.random() - 0.5),
        position.z + (Math.random() - 0.5)
      );
    }

    particlesGeometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    this.scene.add(particles);

    // Remove particles after a short duration
    setTimeout(() => {
      this.scene.remove(particles);
    }, 500);
  }
}
