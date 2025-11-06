import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OverlayModule } from '@angular/cdk/overlay';
import { PortalModule } from '@angular/cdk/portal';
import { HoverTooltipComponent } from './hover-tooltip.component';
import { HoverTooltipDirective } from './hover-tooltip.directive';

@NgModule({
  declarations: [HoverTooltipComponent, HoverTooltipDirective],
  imports: [CommonModule, OverlayModule, PortalModule],
  exports: [HoverTooltipComponent, HoverTooltipDirective]
})
export class HoverTooltipModule {}
