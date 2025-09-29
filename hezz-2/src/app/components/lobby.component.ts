import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ColyseusService } from '../services/colyseus.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-lobby',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="min-h-screen flex items-center justify-center bg-gray-900">

    <!-- Background image (faint) -->
    <div class="absolute inset-0 pointer-events-none">
      <div class="absolute inset-0 bg-black/40"></div>
      <div class="absolute inset-0 bg-center bg-cover" style="background-image: url('assets/ui/hezz2Interface1.jpg'); opacity: 0.12;"></div>
    </div>

    <div class="relative z-10 w-full px-4">
      <div class="mx-auto max-w-md bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-6 transform transition-all duration-300 hover:scale-105 focus-within:scale-105">
        <div class="flex items-center justify-center mb-4">
          <div class="w-12 h-12 rounded-lg bg-gradient-to-br from-yellow-400 to-red-500 flex items-center justify-center text-white text-2xl">🃏</div>
          <h1 class="ml-3 text-2xl font-extrabold text-gray-800">Hezz2</h1>
        </div>

        <p class="text-center text-sm text-gray-700 mb-4">Play the Moroccan card game with friends</p>

        <div class="space-y-4">
          <input
            type="text"
            [(ngModel)]="name"
            placeholder="Enter your name"
            [disabled]="joining"
            class="w-full rounded-lg px-4 py-3 shadow-sm border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />

          <button
            (click)="join()"
            [disabled]="joining || !name"
            class="w-full rounded-lg py-3 font-semibold text-white bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-700 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {{ joining ? 'Joining...' : 'Join Game' }}
          </button>
        </div>
      </div>
    </div>
  </div>
  `,
  styles: [
    `
    .lobby {
      position: relative;
      text-align: center;
      padding: 4rem 1rem;
      min-height: calc(100vh - 2rem);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      background: linear-gradient(rgba(0,0,0,0.38), rgba(0,0,0,0.38)), url('/assets/ui/hezz2Interface1.jpg') center/cover no-repeat;
      background-attachment: fixed;
    }
    .join-form {
      margin: 0 auto;
      max-width: 360px;
      width: 100%;
      background: rgba(255,255,255,0.08);
      padding: 1rem;
      border-radius: 12px;
      backdrop-filter: blur(6px);
      box-shadow: 0 8px 30px rgba(0,0,0,0.45);
    }
    input {
      width: 100%;
      padding: 10px 12px;
      margin-bottom: 1rem;
      border: 1px solid rgba(0,0,0,0.12);
      border-radius: 8px;
      font-size: 1rem;
      background: rgba(255,255,255,0.95);
      color: #111;
    }
    button {
      width: 100%;
      padding: 10px 12px;
      background: linear-gradient(90deg,#4a7dff,#6ea8ff);
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
    }
    button:disabled {
      background: #9ca3af;
      cursor: not-allowed;
    }
    `
  ]
})
export class LobbyComponent implements OnInit {
  name = '';
  joining = false;

  constructor(private colyseus: ColyseusService, private router: Router) {}

  ngOnInit(): void {
    try {
      const saved = localStorage.getItem('playerName');
      if (saved) this.name = saved;
    } catch {}
  }

  async join() {
    if (this.joining || !this.name) return;
    this.joining = true;

    try {
      await this.colyseus.joinRoom('hezz2', { name: this.name });
      try { localStorage.setItem('playerName', this.name); } catch {}
      // Note: Route temporarily commented out since /game is removed
      // await this.router.navigateByUrl('/game');
    } catch (err: any) {
      console.error('Failed to join game', err);
      alert(err?.message || 'Could not join game. Please try again.');
    } finally {
      this.joining = false;
    }
  }
}
