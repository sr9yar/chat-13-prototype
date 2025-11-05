import { Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild, AfterViewInit, OnChanges, SimpleChanges } from '@angular/core';
import { Overlay, OverlayRef, ConnectedPosition, FlexibleConnectedPositionStrategy, ScrollStrategyOptions } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { ContextMenuComponent } from '../context-menu/context-menu.component';
import { ContextMenuService } from '../../services/context-menu.service';
import { ChatMessage } from '../../models/chat-message.model';
import { Subscription } from 'rxjs';
import { MessageService } from '../../services/message.service';
import { messageAppearAnimation } from '../../shared/animations/message-appear.animation';

@Component({
  selector: 'app-user-message',
  templateUrl: './user-message.component.html',
  styleUrls: ['./user-message.component.scss'],
  host: { '[@msgAnim]': '' },
  animations: [messageAppearAnimation]
})
export class UserMessageComponent implements OnInit, AfterViewInit, OnDestroy, OnChanges {
  @Input() msg!: ChatMessage;

  @Output() resend = new EventEmitter<void>();
  @Output() delete = new EventEmitter<string>();

  private clickListener?: () => void;
  clickPosition = { x: 0, y: 0 };
  menuPosition = { top: '0px', left: '0px', bottom: 'auto', right: 'auto' } as { top: string; left: string; bottom: string; right: string };
  private menuOverlayRef?: OverlayRef;
  @ViewChild('bubbleRef', { static: false }) bubbleRef?: ElementRef<HTMLElement>;
  private cmSub?: Subscription;
  private io?: IntersectionObserver;
  private visibleTimer?: any;

  constructor(
    private contextMenuService: ContextMenuService,
    private overlay: Overlay,
    private sso: ScrollStrategyOptions,
    private messageService: MessageService,
  ) {}

  get showMenu() { return this.contextMenuService.isMenuOpen(this.msg?.id || ''); }

  private buildMenuPositionStrategy(): FlexibleConnectedPositionStrategy {
    const pt = { x: this.clickPosition.x, y: this.clickPosition.y };
    const positions: ConnectedPosition[] = [
      { originX: 'end', originY: 'center', overlayX: 'start', overlayY: 'center', offsetX: 8 },
      { originX: 'start', originY: 'center', overlayX: 'end', overlayY: 'center', offsetX: -8 },
      { originX: 'center', originY: 'top', overlayX: 'center', overlayY: 'bottom', offsetY: -8 },
      { originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top', offsetY: 8 },
    ];
    return this.overlay
      .position()
      .flexibleConnectedTo(pt)
      .withFlexibleDimensions(true)
      .withViewportMargin(8)
      .withPush(true)
      .withPositions(positions);
  }

  ngAfterViewInit(): void {
    this.maybeStartVisibilityObserver();
  }

  private cleanupVisibilityObserver() {
    if (this.io) { this.io.disconnect(); this.io = undefined; }
    if (this.visibleTimer) { clearTimeout(this.visibleTimer); this.visibleTimer = undefined; }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('msg' in changes) {
      // If becomes unread again, re-arm observer; if marked read, cleanup
      if (this.msg && this.msg.isRead === false) {
        this.maybeStartVisibilityObserver();
      } else {
        this.cleanupVisibilityObserver();
      }
    }
  }

  private maybeStartVisibilityObserver() {
    if (!this.msg || this.msg.isRead === true) return;
    if (this.io) return; // already observing
    const target: Element | undefined = this.bubbleRef?.nativeElement || undefined;
    if (!target) return;
    const threshold = 0.5;
    const rootEl = (this.bubbleRef?.nativeElement?.closest('.chat-content') as Element) || null;
    this.io = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
        if (!this.visibleTimer) {
          this.visibleTimer = setTimeout(() => {
            this.messageService.markRead(this.msg.id);
            this.cleanupVisibilityObserver();
          }, 1000);
        }
      } else {
        if (this.visibleTimer) { clearTimeout(this.visibleTimer); this.visibleTimer = undefined; }
      }
    }, { threshold, root: rootEl });
    this.io.observe(target);
  }

  private openMenuOverlay() {
    this.closeMenuOverlay();
    this.menuOverlayRef = this.overlay.create({
      hasBackdrop: false,
      scrollStrategy: this.sso.reposition(),
      positionStrategy: this.buildMenuPositionStrategy(),
      panelClass: 'context-menu-overlay-panel'
    });

    const portal = new ComponentPortal(ContextMenuComponent);
    const ref = this.menuOverlayRef.attach(portal);
    ref.instance.resend.subscribe(() => { this.onResend(); this.closeMenuOverlay(); this.contextMenuService.closeMenu(); });
    ref.instance.delete.subscribe(() => { this.onDelete(); this.closeMenuOverlay(); this.contextMenuService.closeMenu(); });

    // Close on click-away using document listener so chat overlay backdrop also receives the event
    const onDocClick = (ev: MouseEvent) => {
      const target = ev.target as Node | null;
      const panelEl = this.menuOverlayRef?.overlayElement;
      if (panelEl && target && panelEl.contains(target)) { return; }
      this.closeMenuOverlay();
      this.contextMenuService.closeMenu();
      if (this.clickListener) {
        document.removeEventListener('click', this.clickListener, true);
        this.clickListener = undefined;
      }
    };
    this.clickListener = onDocClick as any;
    document.addEventListener('click', onDocClick, true);
    this.menuOverlayRef.detachments().subscribe(() => { this.contextMenuService.closeMenu(); });
    setTimeout(() => this.menuOverlayRef?.updatePosition(), 0);
  }

  private closeMenuOverlay() {
    if (this.menuOverlayRef) { this.menuOverlayRef.dispose(); this.menuOverlayRef = undefined; }
    if (this.clickListener) { document.removeEventListener('click', this.clickListener, true); this.clickListener = undefined; }
  }

  get formattedTime(): string {
    const t = this.msg?.time as any;
    if (t instanceof Date && !isNaN(t.getTime())) {
      const hh = String(t.getHours()).padStart(2, '0');
      const mm = String(t.getMinutes()).padStart(2, '0');
      return `${hh}:${mm}`;
    }
    return String(t || '');
  }

  ngOnInit() {
    // React to global context menu state changes: close our overlay if another opens or all closed
    this.cmSub = this.contextMenuService.openMenuId$.subscribe((openId) => {
      if (this.menuOverlayRef && openId !== this.msg?.id) {
        this.closeMenuOverlay();
      }
    });
  }

  ngOnDestroy() {
    if (this.clickListener) { document.removeEventListener('click', this.clickListener); }
    if (this.contextMenuService.isMenuOpen(this.msg?.id || '')) { this.contextMenuService.closeMenu(); }
    this.cmSub?.unsubscribe();
    this.cleanupVisibilityObserver();
  }

  toggleMenu(event?: MouseEvent) {
    if (event) { event.stopPropagation(); }
    if (this.showMenu) {
      this.closeMenuOverlay();
      this.contextMenuService.closeMenu();
    } else {
      if (event) { this.clickPosition = { x: event.clientX, y: event.clientY }; }
      this.contextMenuService.openMenu(this.msg?.id || '');
      setTimeout(() => this.openMenuOverlay(), 0);
    }
  }

  calculateMenuPosition() {
    const clickPos = this.clickPosition;
    const menuWidth = 180;
    const menuHeight = 80;
    const margin = 8;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let top = 'auto';
    let left = 'auto';
    let bottom = 'auto';
    let right = 'auto';

    const spaceRight = viewportWidth - clickPos.x;
    const spaceLeft = clickPos.x;
    const spaceBottom = viewportHeight - clickPos.y;
    const spaceTop = clickPos.y;

    if (spaceRight >= menuWidth + margin) {
      left = `${clickPos.x + margin}px`;
      top = `${Math.max(8, Math.min(clickPos.y - menuHeight / 2, viewportHeight - menuHeight - 8))}px`;
    } else if (spaceLeft >= menuWidth + margin) {
      right = `${viewportWidth - clickPos.x + margin}px`;
      top = `${Math.max(8, Math.min(clickPos.y - menuHeight / 2, viewportHeight - menuHeight - 8))}px`;
    } else {
      if (spaceBottom >= menuHeight + margin) {
        top = `${clickPos.y + margin}px`;
        left = `${Math.max(8, Math.min(clickPos.x - menuWidth / 2, viewportWidth - menuWidth - 8))}px`;
      } else if (spaceTop >= menuHeight + margin) {
        bottom = `${viewportHeight - clickPos.y + margin}px`;
        left = `${Math.max(8, Math.min(clickPos.x - menuWidth / 2, viewportWidth - menuWidth - 8))}px`;
      } else {
        if (spaceRight > spaceLeft) { left = `${Math.max(8, clickPos.x)}px`; } else { right = `${viewportWidth - clickPos.x}px`; }
        top = `${Math.max(8, Math.min(clickPos.y, viewportHeight - menuHeight - 8))}px`;
      }
    }

    this.menuPosition = { top, left, bottom, right };
  }

  closeMenu() { this.contextMenuService.closeMenu(); }
  onResend() { this.closeMenu(); this.resend.emit(); }
  onDelete() { this.closeMenu(); this.delete.emit(this.msg.id); }
  handleContainerClick(event: MouseEvent) { event.stopPropagation(); }
}
