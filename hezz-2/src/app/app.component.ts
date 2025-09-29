import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ColyseusService } from './services/colyseus.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <main class="container">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    .container {
      max-width: 800px;
      margin: 0 auto;
      padding: 1rem;
    }
  `]
})
export class AppComponent {
  constructor(private colyseus: ColyseusService) {}
}

