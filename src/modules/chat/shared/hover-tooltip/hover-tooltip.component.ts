import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-hover-tooltip',
  template: `<div class="tooltip" [class.visible]="visible" role="tooltip">{{ text }}</div>`,
  styleUrls: ['./hover-tooltip.component.scss']
})
export class HoverTooltipComponent {
  @Input() text: string = '';
  @Input() visible: boolean = false;
}
