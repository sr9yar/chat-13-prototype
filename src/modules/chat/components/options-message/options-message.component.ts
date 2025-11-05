import { Component, EventEmitter, Input, Output, ElementRef, ViewChild, AfterViewInit, OnDestroy, OnChanges, SimpleChanges } from '@angular/core';
import { ChatMessage } from '../../models/chat-message.model';
import { MessageService } from '../../services/message.service';

@Component({
  selector: 'app-options-message',
  templateUrl: './options-message.component.html',
  styleUrls: ['./options-message.component.scss']
})
export class OptionsMessageComponent implements AfterViewInit, OnDestroy, OnChanges {
  @Input() msg!: ChatMessage;
  @Output() selected = new EventEmitter<string>();
  @ViewChild('containerRef', { static: false }) containerRef?: ElementRef<HTMLElement>;
  private io?: IntersectionObserver;
  private visibleTimer?: any;

  constructor(private messages: MessageService) {}

  get options(): string[] {
    const anyMsg = this.msg as any;
    return Array.isArray(anyMsg?.options) ? anyMsg.options : [];
  }

  onSelect(option: string) {
    this.selected.emit(option);
  }

  ngAfterViewInit(): void { this.maybeStartVisibilityObserver(); }
  ngOnDestroy(): void { this.cleanupVisibilityObserver(); }
  ngOnChanges(changes: SimpleChanges): void {
    if ('msg' in changes) {
      if (this.msg && this.msg.isRead === false) {
        this.maybeStartVisibilityObserver();
      } else {
        this.cleanupVisibilityObserver();
      }
    }
  }

  private maybeStartVisibilityObserver() {
    if (!this.msg || this.msg.isRead === true) return;
    if (this.io) return;
    const target: Element | undefined = this.containerRef?.nativeElement || undefined;
    if (!target) return;
    const threshold = 0.5;
    this.io = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
        if (!this.visibleTimer) {
          this.visibleTimer = setTimeout(() => {
            this.messages.markRead(this.msg.id);
            this.cleanupVisibilityObserver();
          }, 1000);
        }
      } else {
        if (this.visibleTimer) { clearTimeout(this.visibleTimer); this.visibleTimer = undefined; }
      }
    }, { threshold });
    this.io.observe(target);
  }

  private cleanupVisibilityObserver() {
    if (this.io) { this.io.disconnect(); this.io = undefined; }
    if (this.visibleTimer) { clearTimeout(this.visibleTimer); this.visibleTimer = undefined; }
  }
}
