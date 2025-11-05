import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ContextMenuService {
  private _openMenuId: string | null = null;
  private _openMenuId$ = new BehaviorSubject<string | null>(null);
  readonly openMenuId$: Observable<string | null> = this._openMenuId$.asObservable();

  openMenu(id: string) {
    if (this._openMenuId !== null && this._openMenuId !== id) {
      this.closeMenu();
    }
    this._openMenuId = id;
    this._openMenuId$.next(this._openMenuId);
  }

  closeMenu() {
    this._openMenuId = null;
    this._openMenuId$.next(this._openMenuId);
  }

  isMenuOpen(id: string): boolean {
    return this._openMenuId === id;
  }

  getOpenMenuId(): string | null {
    return this._openMenuId;
  }
}
