import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ChatStateService {
  private readonly _isOpen$ = new BehaviorSubject<boolean>(false);
  readonly isOpen$ = this._isOpen$.asObservable();

  get isOpen(): boolean {
    return this._isOpen$.value;
  }

  open(): void {
    if (!this._isOpen$.value) {
      this._isOpen$.next(true);
    }
  }

  close(): void {
    if (this._isOpen$.value) {
      this._isOpen$.next(false);
    }
  }

  toggle(): void {
    this._isOpen$.next(!this._isOpen$.value);
  }
}
