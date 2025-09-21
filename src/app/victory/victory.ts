import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-victory',
  template: `
    @if (allCollected()) {
      <div class="victory-overlay">
        <div class="victory-message">
          <h1>You Win!</h1>
          <button (click)="playAgain.emit()">Play Again</button>
        </div>
      </div>
    }
  `,
  styles: [`
    .victory-overlay {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.7);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 100;
    }
    .victory-message {
      background-color: white;
      padding: 40px;
      border-radius: 10px;
      text-align: center;
    }
    button {
      margin-top: 20px;
      padding: 10px 20px;
      font-size: 16px;
      cursor: pointer;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VictoryComponent {
  public allCollected = input.required<boolean>();
  public playAgain = output<void>();
}
