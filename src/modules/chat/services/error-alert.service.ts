import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable, Subscription, timer } from 'rxjs';
import { take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ErrorAlertService implements OnDestroy {
  private isAlertClosedSubject = new BehaviorSubject<boolean>(false);
  private currentMessageSubject = new BehaviorSubject<string>('');
  private subscription = new Subscription();

  // Observable streams
  isAlertClosed$: Observable<boolean> = this.isAlertClosedSubject.asObservable();
  currentMessage$: Observable<string> = this.currentMessageSubject.asObservable();

  private autoCloseTimer$: Subscription | null = null;
  private readonly AUTO_CLOSE_DELAY = 30000; // 30 seconds

  constructor() {}

  /**
   * Displays an alert with the given message
   * @param message The error message to display
   */
  showAlert(message: string): void {
    // Cancel any existing timer
    this.cancelAutoClose();
    
    // Update message and show alert
    this.currentMessageSubject.next(message);
    this.isAlertClosedSubject.next(false);
    
    // Set up auto-close
    this.autoCloseTimer$ = timer(this.AUTO_CLOSE_DELAY).pipe(
      take(1)
    ).subscribe(() => {
      this.closeAlert();
    });
  }

  /**
   * Closes the currently displayed alert
   */
  closeAlert(): void {
    this.cancelAutoClose();
    this.isAlertClosedSubject.next(true);
  }

  private cancelAutoClose(): void {
    if (this.autoCloseTimer$) {
      this.autoCloseTimer$.unsubscribe();
      this.autoCloseTimer$ = null;
    }
  }

  ngOnDestroy(): void {
    this.cancelAutoClose();
    this.subscription.unsubscribe();
  }

  /**
   * Gets the current alert message
   */
  getCurrentMessage(): string {
    return this.currentMessageSubject.value;
  }

  /**
   * Checks if the alert is currently closed
   */
  isClosed(): boolean {
    return this.isAlertClosedSubject.value;
  }
}
