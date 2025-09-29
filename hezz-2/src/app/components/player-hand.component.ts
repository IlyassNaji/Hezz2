import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-player-hand',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mt-4">
      <div class="flex flex-wrap gap-3">
        <div *ngFor="let c of hand" class="cursor-pointer transform hover:scale-105 transition" (click)="playCard(c)">
          <img [src]="c.image" class="w-28 h-40 object-contain rounded shadow" />
        </div>
      </div>
    </div>
  `
})
export class PlayerHandComponent {
  @Input() hand: any[] = [];
  @Output() play = new EventEmitter<any>();

  playCard(card: any) {
    this.play.emit(card);
  }
}
