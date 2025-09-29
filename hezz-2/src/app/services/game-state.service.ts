import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class GameStateService {
  private _state$ = new BehaviorSubject<any>(null);
  public state$ = this._state$.asObservable();

  setState(state: any) {
    this._state$.next(state);
  }
}
