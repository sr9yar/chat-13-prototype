import { Component, HostBinding, Input } from '@angular/core';

@Component({
  selector: 'app-message-dot',
  templateUrl: './message-dot.component.html',
  styleUrls: ['./message-dot.component.scss']
})
export class MessageDotComponent {
  @Input() show: boolean = true;

  @HostBinding('class.visible')
  get isVisible() { return !!this.show; }
}
