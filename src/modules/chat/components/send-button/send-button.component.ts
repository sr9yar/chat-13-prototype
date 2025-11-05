import { Component, EventEmitter, Output } from '@angular/core';
import { pressAnimation } from '../../shared/animations/press.animation';

@Component({
  selector: 'app-send-button',
  templateUrl: './send-button.component.html',
  styleUrls: ['./send-button.component.scss'],
  animations: [pressAnimation]
})
export class SendButtonComponent {
  @Output() send = new EventEmitter<void>();
  pressed = false;

  onSend() { this.send.emit(); }
}
