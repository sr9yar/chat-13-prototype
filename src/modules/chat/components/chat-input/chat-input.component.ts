import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-chat-input',
  templateUrl: './chat-input.component.html',
  styleUrls: ['./chat-input.component.scss']
})
export class ChatInputComponent {
  @Input() message: string = '';
  @Input() placeholder: string = 'Введите своё сообщение';
  @Output() messageChange = new EventEmitter<string>();
  @Output() enterPressed = new EventEmitter<void>();

  onEnter() {
    this.enterPressed.emit();
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.onEnter();
    }
  }
}
