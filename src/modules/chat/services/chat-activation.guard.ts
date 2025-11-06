import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ChatActivationGuard {
  // Allows activation by default. Extend to add flag checks, auth, etc.
  canActivateChat(): boolean | Observable<boolean> {
    return of(true);
  }
}
