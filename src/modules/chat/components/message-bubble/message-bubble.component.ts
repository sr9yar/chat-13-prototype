import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-message-bubble',
  templateUrl: './message-bubble.component.html',
  styleUrls: ['./message-bubble.component.scss']
})
export class MessageBubbleComponent {
  @Input() message: string = '';
  @Input() time: string = '';
  @Input() variant: 'user' | 'support' = 'user';
  @Output() bubbleClick = new EventEmitter<MouseEvent>();

  onClick(event: MouseEvent) { this.bubbleClick.emit(event); }
}
