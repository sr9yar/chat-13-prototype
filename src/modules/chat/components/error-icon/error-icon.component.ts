import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-error-icon',
  templateUrl: './error-icon.component.html',
  styleUrls: ['./error-icon.component.scss']
})
export class ErrorIconComponent {
  @Input() message: string = '';
}
