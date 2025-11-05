import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-user-option-button',
  templateUrl: './user-option-button.component.html',
  styleUrls: ['./user-option-button.component.scss']
})
export class UserOptionButtonComponent {
  @Input() label: string = '';
  @Output() selected = new EventEmitter<string>();

  onSelect() {
    this.selected.emit(this.label);
  }
}
