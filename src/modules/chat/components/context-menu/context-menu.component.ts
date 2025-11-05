import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-context-menu',
  templateUrl: './context-menu.component.html',
  styleUrls: ['./context-menu.component.scss']
})
export class ContextMenuComponent {
  @Output() resend = new EventEmitter<void>();
  @Output() delete = new EventEmitter<void>();

  onResend() { this.resend.emit(); }
  onDelete() { this.delete.emit(); }
}
