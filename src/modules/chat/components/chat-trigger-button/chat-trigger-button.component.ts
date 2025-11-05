import { Component, EventEmitter, Input, Output } from '@angular/core';
import { pressAnimation } from '../../shared/animations/press.animation';

@Component({
  selector: 'app-chat-trigger-button',
  templateUrl: './chat-trigger-button.component.html',
  styleUrls: ['./chat-trigger-button.component.scss'],
  animations: [
    pressAnimation
  ]
})
export class ChatTriggerButtonComponent {
  @Input() isOpen: boolean = false;
  @Input() showDot: boolean = true;
  @Output() toggleChat = new EventEmitter<void>();
  pressed = false;
  private autoReleaseTimeout?: any;

  onPressStart() {
    if (this.autoReleaseTimeout) { clearTimeout(this.autoReleaseTimeout); this.autoReleaseTimeout = undefined; }
    this.pressed = true;
    const duration = 120; // matches pressAnimation
    this.autoReleaseTimeout = setTimeout(() => {
      this.pressed = false;
      this.autoReleaseTimeout = undefined;
    }, duration);
  }

  onPressCancel() {
    if (this.autoReleaseTimeout) { clearTimeout(this.autoReleaseTimeout); this.autoReleaseTimeout = undefined; }
    this.pressed = false;
  }
}
