import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import { Room } from '../models/room.model';
import { SceneService } from '../scene';
import { ScoreComponent, ScoreService } from '../score';
import { VegetableService } from '../vegetable';
import { VictoryComponent } from '../victory/victory';

@Component({
  selector: 'app-game-board',
  template: `
    @if (!sceneService.isLocked()) {
      <div class="overlay" (click)="lockCursor()">
        <div>Click to Play</div>
      </div>
    }
    <canvas #canvas></canvas>
    <app-score />
    <app-victory 
      [allCollected]="vegetableService.allCollected()" 
      (restart)="restart()" 
    />
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      position: relative;
    }
    canvas {
      width: 100%;
      height: 100%;
      display: block;
    }
    .overlay {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      color: white;
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 2em;
      cursor: pointer;
      z-index: 10; /* Ensure overlay is on top */
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScoreComponent, VictoryComponent],
})
export class GameBoardComponent {
  public sceneService = inject(SceneService);
  protected vegetableService = inject(VegetableService);
  protected scoreService = inject(ScoreService);
  private canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  public ngAfterViewInit(): void {
    this.sceneService.createScene(this.canvas(), this.rooms);
  }

  public lockCursor(): void {
    this.sceneService.lockCursor();
  }

  public restart(): void {
    this.scoreService.resetScore();
    this.vegetableService.reset();
  }

  // Level data describing the rooms, their layout, and connectivity.
  public rooms: Room[] = [
    // Level 1
    {
      name: 'Entrance Hall',
      level: 1,
      style: { 'grid-column': '1 / 5', 'grid-row': '1 / 5' },
      doors: [{ wall: 'North', position: 0.5 }]
    },
    {
      name: 'Dining Room',
      level: 1,
      style: { 'grid-column': '1 / 5', 'grid-row': '5 / 9' },
      doors: [{ wall: 'South', position: 0.5 }, { wall: 'East', position: 0.5 }]
    },
    {
      name: 'Kitchen',
      level: 1,
      style: { 'grid-column': '5 / 9', 'grid-row': '5 / 9' },
      doors: [{ wall: 'West', position: 0.5 }, { wall: 'North', position: 0.5 }]
    },
    {
        name: 'Stairwell Room',
        level: 1,
        style: { 'grid-column': '5 / 9', 'grid-row': '1 / 5' },
        doors: [{ wall: 'South', position: 0.5 }],
        staircase: 'up'
    },

    // Level 2
    {
        name: 'Upper Hall',
        level: 2,
        style: { 'grid-column': '5 / 9', 'grid-row': '1 / 5' },
        doors: [{ wall: 'South', position: 0.5 }],
        staircase: 'down'
    },
    {
        name: 'Bedroom',
        level: 2,
        style: { 'grid-column': '5 / 9', 'grid-row': '5 / 9' },
        doors: [{ wall: 'North', position: 0.5 }, { wall: 'West', position: 0.5 }]
    },
    {
        name: 'Library',
        level: 2,
        style: { 'grid-column': '1 / 5', 'grid-row': '5 / 9' },
        doors: [{ wall: 'East', position: 0.5 }]
    }
  ];
}
