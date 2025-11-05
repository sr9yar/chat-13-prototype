import { Component, EventEmitter, Input, Output } from '@angular/core';
import { trigger, transition, style, animate, state } from '@angular/animations';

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
export class ErrorAlertComponent {
  @Input() message: string = '';
  @Input() closable: boolean = true;
  @Output() closed = new EventEmitter<void>();
  animState: 'open' | 'closed' = 'open';

  onClose() { if (this.closable) this.animState = 'closed'; }
  onAnimDone(event: any) { if (event.toState === 'closed') this.closed.emit(); }
}
