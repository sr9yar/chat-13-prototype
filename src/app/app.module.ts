import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OverlayModule } from '@angular/cdk/overlay';
import { PortalModule } from '@angular/cdk/portal';
import { HoverTooltipModule } from '../modules/chat/shared/hover-tooltip/hover-tooltip.module';

import { App } from './app';
import { AppRoutingModule } from './app-routing.module';

// Chat-related declarations were moved into ChatModule

@NgModule({
  declarations: [App],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    CommonModule,
    FormsModule,
    RouterModule,
    OverlayModule,
    PortalModule,
    AppRoutingModule,
    HoverTooltipModule,
  ],
  providers: [],
  bootstrap: [App]
})
export class AppModule { }
