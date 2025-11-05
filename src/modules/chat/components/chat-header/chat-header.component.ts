import { Component, EventEmitter, Output } from '@angular/core';
import { pressAnimation } from '../../shared/animations/press.animation';

@Component({
  selector: 'app-chat-header',
  templateUrl: './chat-header.component.html',
  styleUrls: ['./chat-header.component.scss'],
  animations: [pressAnimation]
})
export class ChatHeaderComponent {
  supportName = 'Поддержка 🦌';
  status = 'В сети';
  @Output() collapse = new EventEmitter<void>();
  pressed = false;

  onCollapse() {
    this.collapse.emit();
  }
}
