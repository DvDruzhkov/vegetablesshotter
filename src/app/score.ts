import { ChangeDetectionStrategy, Component, inject, Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ScoreService {
  public readonly score = signal(0);

  public incrementScore(): void {
    this.score.update(s => s + 1);
  }

  public decrementScore(): void {
    this.score.update(s => Math.max(0, s - 1)); // Ensure score doesn't go below 0
  }

  public resetScore(): void {
    this.score.set(0);
  }
}


@Component({
  selector: 'app-score',
  template: `
    <div class="score-display">
      <p>SCORE</p>
      <span>{{ scoreService.score() }}</span>
    </div>
  `,
  styles: [`
    :host {
      position: absolute;
      top: 2rem;
      left: 2rem;
      z-index: 10;
    }
    .score-display {
      background: rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      padding: 1rem 2rem;
      text-align: center;
      color: white;
      font-family: "Arial", sans-serif;
      backdrop-filter: blur(10px);
      box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
      border: 1px solid rgba(255, 255, 255, 0.18);
    }
    p {
      margin: 0;
      font-weight: bold;
      font-size: 1.2rem;
      letter-spacing: 0.1em;
    }
    span {
      font-size: 2.5rem;
      font-weight: bold;
      display: block;
      margin-top: 0.5rem;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScoreComponent {
  protected scoreService = inject(ScoreService);
}
