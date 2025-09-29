import { Component } from '@angular/core';
import { ColyseusService } from '../services/colyseus.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-game-controls',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex gap-2">
      <button (click)="start()" class="bg-green-600 text-white px-3 py-1 rounded">Start</button>
      <button (click)="draw()" class="border px-3 py-1 rounded">Draw Pile</button>
    </div>
  `
})
export class GameControlsComponent {
  constructor(private colyseus: ColyseusService) {}

  start() {
    this.colyseus.sendMessage('start', {});
  }

  draw() {
    this.colyseus.sendMessage('draw', {});
  }
}
