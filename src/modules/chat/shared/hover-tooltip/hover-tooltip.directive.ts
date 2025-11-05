import { Directive, ElementRef, HostListener, Input, OnDestroy, ViewContainerRef } from '@angular/core';
import { Overlay, OverlayRef, ConnectedPosition, FlexibleConnectedPositionStrategy, ScrollStrategyOptions } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { HoverTooltipComponent } from './hover-tooltip.component';

@Directive({
  selector: '[appHoverTooltip]'
})
export class HoverTooltipDirective implements OnDestroy {
  @Input('appHoverTooltip') text: string = '';

  private overlayRef?: OverlayRef;
  private positionStrategy?: FlexibleConnectedPositionStrategy;
  private hideTimer?: number;
  private overlayEnterHandler = () => this.open();
  private overlayLeaveHandler = () => this.close();

  constructor(
    private overlay: Overlay,
    private vcr: ViewContainerRef,
    private host: ElementRef<HTMLElement>,
    private sso: ScrollStrategyOptions,
  ) {}

  private buildPositionStrategy(): FlexibleConnectedPositionStrategy {
    const positions: ConnectedPosition[] = [
      { originX: 'end', originY: 'center', overlayX: 'start', overlayY: 'center', offsetX: 8 },
      { originX: 'start', originY: 'center', overlayX: 'end', overlayY: 'center', offsetX: -8 },
      { originX: 'center', originY: 'top', overlayX: 'center', overlayY: 'bottom', offsetY: -8 },
      { originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top', offsetY: 8 },
    ];
    return this.overlay
      .position()
      .flexibleConnectedTo(this.host.nativeElement)
      .withFlexibleDimensions(true)
      .withViewportMargin(8)
      .withPush(true)
      .withPositions(positions);
  }

  private ensureOverlay() {
    if (!this.overlayRef) {
      this.positionStrategy = this.buildPositionStrategy();
      this.overlayRef = this.overlay.create({
        hasBackdrop: false,
        scrollStrategy: this.sso.reposition(),
        positionStrategy: this.positionStrategy,
        panelClass: 'tooltip-overlay-panel'
      });
      const el = this.overlayRef.overlayElement;
      el.addEventListener('mouseenter', this.overlayEnterHandler);
      el.addEventListener('mouseleave', this.overlayLeaveHandler);
    }
  }

  @HostListener('mouseenter') onEnter() { this.open(); }
  @HostListener('mouseleave') onLeave() { this.close(); }
  @HostListener('focus') onFocus() { this.open(); }
  @HostListener('blur') onBlur() { this.close(); }

  open() {
    if (!this.text) return;
    if (this.overlayRef && !this.overlayRef.hasAttached()) {
      const el = this.overlayRef.overlayElement;
      el.removeEventListener('mouseenter', this.overlayEnterHandler);
      el.removeEventListener('mouseleave', this.overlayLeaveHandler);
      this.overlayRef.dispose();
      this.overlayRef = undefined;
    }
    this.ensureOverlay();
    if (this.overlayRef && !this.overlayRef.hasAttached()) {
      const portal = new ComponentPortal(HoverTooltipComponent, null, this.vcr.injector);
      const ref = this.overlayRef.attach(portal);
      ref.instance.text = this.text;
      ref.instance.visible = true;
      this.overlayRef.updatePosition();
    }
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = undefined;
    }
  }

  close() {
    if (!this.overlayRef || !this.overlayRef.hasAttached()) return;
    const detach = () => {
      if (this.overlayRef && this.overlayRef.hasAttached()) {
        this.overlayRef.detach();
      }
    };
    this.hideTimer = window.setTimeout(() => {
      detach();
      this.hideTimer = undefined;
    }, 160);
  }

  ngOnDestroy(): void {
    if (this.overlayRef) {
      const el = this.overlayRef.overlayElement;
      el.removeEventListener('mouseenter', this.overlayEnterHandler);
      el.removeEventListener('mouseleave', this.overlayLeaveHandler);
      this.overlayRef.dispose();
      this.overlayRef = undefined;
    }
  }
}
