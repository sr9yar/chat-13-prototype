import { Component } from '@angular/core';
import { pressAnimation } from '../../shared/animations/press.animation';

@Component({
  selector: 'app-attachment-button',
  templateUrl: './attachment-button.component.html',
  styleUrls: ['./attachment-button.component.scss'],
  animations: [pressAnimation]
})
export class AttachmentButtonComponent {
  pressed = false;
}
