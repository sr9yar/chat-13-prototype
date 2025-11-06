import { Component, EventEmitter, Input, Output, OnDestroy, OnInit } from '@angular/core';
import { trigger, transition, style, animate, state } from '@angular/animations';
import { ErrorAlertService } from '../../services/error-alert.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-error-alert',
  templateUrl: './error-alert.component.html',
  styleUrls: ['./error-alert.component.scss'],
  animations: [
    trigger('alertAnim', [
      state('open', style({ opacity: 1, transform: 'scale(1)' })),
      state('closed', style({ opacity: 0, transform: 'scale(0.96)' })),
      transition('void => open', [
        style({ opacity: 0, transform: 'scale(0.96)' }),
        animate('160ms cubic-bezier(0.4, 0, 0.2, 1)')
      ]),
      transition('open => closed', [
        animate('140ms cubic-bezier(0.4, 0, 0.2, 1)')
      ])
    ])
  ]
})
export class ErrorAlertComponent implements OnInit, OnDestroy {
  @Input() message: string = '';
  @Input() closable: boolean = true;
  @Output() closed = new EventEmitter<void>();
  animState: 'open' | 'closed' = 'closed';
  
  private subscription: Subscription = new Subscription();

  constructor(private errorAlertService: ErrorAlertService) {}

  ngOnInit() {
    // Subscribe to alert visibility changes
    this.subscription.add(
      this.errorAlertService.isAlertClosed$.subscribe(isClosed => {
        if (isClosed) {
          this.animState = 'closed';
        } else {
          this.animState = 'open';
        }
      })
    );

    // Subscribe to message changes
    this.subscription.add(
      this.errorAlertService.currentMessage$.subscribe(message => {
        if (message) {
          this.message = message;
          this.animState = 'open';
        }
      })
    );
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  onClose() { 
    if (this.closable) {
      this.errorAlertService.closeAlert();
      this.closed.emit();
    }
  }
  
  onAnimDone(event: any) { 
    if (event.toState === 'closed') {
      this.closed.emit();
    }
  }
}
