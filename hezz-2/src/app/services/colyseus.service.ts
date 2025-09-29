import { Injectable } from '@angular/core';
import { Client, Room } from 'colyseus.js';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ColyseusService {
  private client: Client;
  private _room$ = new BehaviorSubject<Room | undefined>(undefined);

  constructor() {
    // replace with your server address
    this.client = new Client('ws://localhost:2567');
  }

  get room$(): Observable<Room | undefined> {
    return this._room$.asObservable();
  }

  async joinRoom(roomName: string, options: any = {}): Promise<Room> {
    try {
      const room = await this.client.joinOrCreate(roomName, options);
      this._room$.next(room);

      room.onStateChange((state) => {
        // re-emit state updates via room observable for consumers to subscribe to
        console.log('Colyseus state updated', state);
      });

      room.onMessage("*", (type, message) => {
        console.log('Colyseus message', type, message);
      });

      return room;
    } catch (err) {
      console.error('Failed to join room', err);
      throw err;
    }
  }

  sendMessage(type: string, message: any) {
    const room = this._room$.value;
    if (room) room.send(type, message);
  }
}
