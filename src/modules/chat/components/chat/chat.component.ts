import { Component, OnDestroy, Injector } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { ChatStateService } from '../../services/chat-state.service';
import { Overlay, OverlayConfig, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { ChatWindowComponent } from '../chat-window/chat-window.component';
import { ContextMenuService } from '../../services/context-menu.service';
import { MessageService } from '../../services/message.service';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss']
})
export class ChatComponent implements OnDestroy {
  isOpen: boolean = false;
  private sub: Subscription;
  private overlayRef?: OverlayRef;
  hasNew$!: Observable<boolean>;

  constructor(
    private chatState: ChatStateService,
    private overlay: Overlay,
    private injector: Injector,
    private contextMenus: ContextMenuService,
    private messages: MessageService
  ) {
    this.sub = this.chatState.isOpen$.subscribe((v: boolean) => {
      this.isOpen = v;
      if (v) {
        this.openOverlay();
      } else {
        this.closeOverlay();
      }
    });
    this.hasNew$ = this.messages.hasNewMessages$;
  }

  toggleChat() {
    this.chatState.toggle();
  }

  private openOverlay(): void {
    if (this.overlayRef && this.overlayRef.hasAttached()) return;

    const config: OverlayConfig = {
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      scrollStrategy: this.overlay.scrollStrategies.block(),
      positionStrategy: this.overlay
        .position()
        .global()
        .bottom('24px')
        .right('24px')
    };

    this.overlayRef = this.overlay.create(config);

    const portal = new ComponentPortal(ChatWindowComponent, null, this.injector);
    const compRef = this.overlayRef.attach(portal);
    // Close when header collapse is clicked inside the chat window
    compRef.instance.collapse.subscribe(() => this.chatState.close());

    this.overlayRef.backdropClick().subscribe(() => { this.contextMenus.closeMenu(); this.chatState.close(); });
    this.overlayRef.keydownEvents().subscribe((e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        this.contextMenus.closeMenu();
        this.chatState.close();
      }
    });
  }

  private closeOverlay(): void {
    if (this.overlayRef) {
      this.overlayRef.detach();
      this.overlayRef.dispose();
      this.overlayRef = undefined;
    }
    // Ensure any open context menus are closed when chat overlay is closed programmatically
    this.contextMenus.closeMenu();
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.closeOverlay();
  }
}
