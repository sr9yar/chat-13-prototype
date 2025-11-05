import { Component, EventEmitter, OnInit, OnDestroy, Output, Input, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';
import { ContextMenuService } from '../../services/context-menu.service';
import { Observable, Subscription } from 'rxjs';
import { ChatMessage } from '../../models/chat-message.model';
import { MessageService } from '../../services/message.service';

@Component({
  selector: 'app-chat-window',
  templateUrl: './chat-window.component.html',
  styleUrls: ['./chat-window.component.scss'],
  animations: [
    trigger('chatWindow', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(12px) scale(0.98)' }),
        animate('200ms ease-out', style({ opacity: 1, transform: 'translateY(0) scale(1)' }))
      ]),
      transition(':leave', [
        animate('150ms ease-in', style({ opacity: 0, transform: 'translateY(8px) scale(0.98)' }))
      ])
    ])
  ]
})
export class ChatWindowComponent implements OnInit, OnDestroy, AfterViewInit {
  @Input() showAttachment: boolean = true;
  @Output() collapse = new EventEmitter<void>();
  constructor(private contextMenuService: ContextMenuService, private messages: MessageService) { }

  messages$!: Observable<ChatMessage[]>;
  hasNew$!: Observable<boolean>;
  message = '';
  currentDate = new Date(); // Today's date
  errorAlertMessage: string = 'Можно отправить не больше двух файлов общим объемом до 200 Мб.';
  private sub?: Subscription;
  private prevMsgCount = 0;
  @ViewChild('contentRef') contentRef?: ElementRef<HTMLElement>;

  onOptionSelected(option: string) { this.messages.selectOption(option); }

  onSend() {
    this.messages.sendUser(this.message);
    this.message = '';
  }

  onEnter() {
    this.onSend();
  }

  onCollapse() { this.collapse.emit(); }

  onResend(msg: ChatMessage) {
    // Mark unread so the dot becomes visible again
    this.messages.markUnread(msg.id);
  }

  onDelete(id: string) {
    this.messages.delete(id);
  }

  ngOnInit() {
    this.messages$ = this.messages.messages$;
    this.hasNew$ = this.messages.hasNewMessages$;
    this.sub = this.messages.messages$.subscribe((list) => {
      const shouldScroll = Array.isArray(list) && list.length !== this.prevMsgCount;
      this.prevMsgCount = Array.isArray(list) ? list.length : this.prevMsgCount;
      // Wait for view to render then scroll only on structural changes (add/remove)
      if (shouldScroll) setTimeout(() => this.scrollToBottom(), 0);
      // Close any open context menu when messages change
      this.contextMenuService.closeMenu();
    });
  }

  ngAfterViewInit() {
    this.scrollToBottom();
  }

  ngOnDestroy() {
    // Close menu when chat window is closed
    this.contextMenuService.closeMenu();
    this.sub?.unsubscribe();
  }

  onAlertClosed() {
    this.errorAlertMessage = '';
  }

  private scrollToBottom() {
    const el = this.contentRef?.nativeElement;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }

  trackById(index: number, item: ChatMessage) { return item.id; }
}
