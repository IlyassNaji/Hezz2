import { Component, OnInit } from '@angular/core';
import { ColyseusService } from '../services/colyseus.service';
import { GameStateService } from '../services/game-state.service';
import { mapSchemaCardToModel } from '../services/card-mapper';
import { CommonModule } from '@angular/common';
import { PlayerHandComponent } from './player-hand.component';
import { ScoreBoardComponent } from './score-board.component';
import { GameControlsComponent } from './game-controls.component';

@Component({
  selector: 'app-game-board',
  standalone: true,
  imports: [CommonModule, PlayerHandComponent, ScoreBoardComponent, GameControlsComponent],
  template: `
    <div class="min-h-screen bg-green-50 p-6">
      <div class="max-w-5xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
        <div class="flex items-center gap-4 p-4 bg-gradient-to-r from-yellow-100 to-white">
          <img src="assets/ui/table.jpg" class="w-32 h-20 object-cover rounded" />
          <div>
            <h2 class="text-xl font-bold">Hezz2 — Table</h2>
            <p class="text-sm text-gray-600">Enjoy a convivial round with friends</p>
          </div>
          <div class="ml-auto">
            <app-game-controls></app-game-controls>
          </div>
        </div>

        <div class="p-6 grid grid-cols-3 gap-6">
          <div class="col-span-1">
            <h3 class="font-semibold">Players</h3>
            <ul class="mt-2 space-y-2">
              <li *ngFor="let p of players">
                <div class="p-2 border rounded bg-gray-50 flex items-center justify-between">
                  <div>
                    <div class="font-medium">{{p.name}}</div>
                    <div class="text-xs text-gray-500">Cards: {{p.hand?.length || 0}}</div>
                  </div>
                  <div *ngIf="p.rank>0" class="text-sm text-indigo-600">#{{p.rank}}</div>
                </div>
              </li>
            </ul>
            
            <!-- scoreboard component (also ensures ScoreBoardComponent is referenced) -->
            <div class="mt-4">
              <app-score-board [players]="players"></app-score-board>
            </div>
          </div>

          <div class="col-span-1 flex flex-col items-center">
            <h3 class="font-semibold">Disk / Pile</h3>
            <div class="mt-4 w-40 h-56 bg-gray-100 rounded shadow flex items-center justify-center">
              <img *ngIf="topCardImage" [src]="topCardImage" class="w-36 h-52 object-contain" />
              <div *ngIf="!topCardImage" class="text-gray-400">Empty</div>
            </div>
            <div class="mt-4 text-sm text-gray-600">Current suit: {{currentSuit || '—'}}</div>
            <div class="mt-2 text-sm text-red-600" *ngIf="attackStack>0">Attack +{{attackStack}}</div>
          </div>

          <div class="col-span-1">
            <h3 class="font-semibold">Your Hand</h3>
            <div class="mt-4">
              <app-player-hand [hand]="hand" (play)="onPlay($event)"></app-player-hand>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class GameBoardComponent implements OnInit {
  players: any[] = [];
  hand: any[] = [];
  topCardImage?: string;
  currentSuit?: string | null = null;
  attackStack = 0;

  private mySessionId?: string;

  constructor(private colyseus: ColyseusService, private gs: GameStateService) {}

  ngOnInit(): void {
    this.colyseus.room$.subscribe(room => {
      if (!room) return;

      // capture session id
      this.mySessionId = (room.sessionId as string) || undefined;

      room.onStateChange((state) => {
        this.gs.setState(state);
        // update players array
  const ids = Array.from(state.playerOrder || []) as string[];
  this.players = ids.map((id: string) => state.players.get(id));

        // find my hand
        if (this.mySessionId) {
          const me = state.players.get(this.mySessionId as string);
          this.hand = (me?.hand || []).map((c: any) => mapSchemaCardToModel(c));
        }

        // top disk card
        const top = state.disk && state.disk.length>0 ? state.disk[state.disk.length-1] : null;
        this.topCardImage = top ? (top.img || mapSchemaCardToModel(top).image) : undefined;
        this.currentSuit = state.currentSuit;
        this.attackStack = state.attackStack || 0;
      });
    });
  }

  onPlay(card: any) {
    if (!this.colyseus) return;
    this.colyseus.sendMessage('playCard', { cardId: card.id });
  }
}
