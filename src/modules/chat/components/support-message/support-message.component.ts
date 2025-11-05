import { Component, Input, ElementRef, ViewChild, AfterViewInit, OnDestroy, OnChanges, SimpleChanges } from '@angular/core';
import { ChatMessage } from '../../models/chat-message.model';
import { messageAppearAnimation } from '../../shared/animations/message-appear.animation';
import { MessageService } from '../../services/message.service';

@Component({
  selector: 'app-support-message',
  templateUrl: './support-message.component.html',
  styleUrls: ['./support-message.component.scss'],
  host: { '[@msgAnim]': '' },
  animations: [messageAppearAnimation]
})
export class SupportMessageComponent implements AfterViewInit, OnDestroy, OnChanges {
  @Input() msg!: ChatMessage;
  @ViewChild('bubbleRef', { static: false }) bubbleRef?: ElementRef<HTMLElement>;
  private io?: IntersectionObserver;
  private visibleTimer?: any;

  constructor(private messageService: MessageService) {}

  get formattedTime(): string {
    const t = this.msg?.time as any;
    if (t instanceof Date && !isNaN(t.getTime())) {
      const hh = String(t.getHours()).padStart(2, '0');
      const mm = String(t.getMinutes()).padStart(2, '0');
      return `${hh}:${mm}`;
    }
    return String(t || '');
  }

  ngAfterViewInit(): void {
    if (!this.msg || this.msg.isRead === true) return;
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

  ngOnChanges(changes: SimpleChanges): void {
    if ('msg' in changes) {
      if (this.msg && this.msg.isRead === false) {
        // re-arm if needed
        if (!this.io) {
          this.ngAfterViewInit();
        }
      } else {
        this.cleanupVisibilityObserver();
      }
    }
  }

  ngOnDestroy(): void {
    this.cleanupVisibilityObserver();
  }

  private cleanupVisibilityObserver() {
    if (this.io) { this.io.disconnect(); this.io = undefined; }
    if (this.visibleTimer) { clearTimeout(this.visibleTimer); this.visibleTimer = undefined; }
  }
}
