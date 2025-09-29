import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-score-board',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-3 bg-yellow-50 rounded">
      <h4 class="font-semibold">Scores / Ranking</h4>
      <ul class="mt-2 text-sm">
        <li *ngFor="let p of players">
          <span class="font-medium">{{p.name}}</span>
          <span class="ml-2 text-gray-600">cards: {{p.hand?.length || 0}}</span>
          <span *ngIf="p.rank>0" class="ml-2 text-indigo-600">#{{p.rank}}</span>
        </li>
      </ul>
    </div>
  `
})
export class ScoreBoardComponent {
  @Input() players: any[] = [];
}
