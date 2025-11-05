import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ChatMessage, OptionsMessage } from '../models/chat-message.model';
import { v7 as uuidv7 } from 'uuid';



@Injectable({ providedIn: 'root' })
export class MessageService {
  private readonly _messages$ = new BehaviorSubject<ChatMessage[]>([]);
  readonly messages$: Observable<ChatMessage[]> = this._messages$.asObservable();
  private readonly _hasNewMessages$ = new BehaviorSubject<boolean>(false);
  readonly hasNewMessages$: Observable<boolean> = this._hasNewMessages$.asObservable();
  private readonly MAX_MESSAGES = 5000;

  supportQuestions: ChatMessage[] = [
    { id: uuidv7(), role: 'support', type: 'text', text: 'Хотите построим снеговичка вместе?', time: new Date(), isRead: false },
    { id: uuidv7(), role: 'support', type: 'text', text: 'Еще один день в нашем зоопарке. Что может быть лучше?', time: new Date(), isRead: false },
    { id: uuidv7(), role: 'support', type: 'text', text: 'Что могло пойти не так?', time: new Date(), isRead: false },
    { id: uuidv7(), role: 'support', type: 'text', text: 'Где корм?', time: new Date(), isRead: false },
    { id: uuidv7(), role: 'support', type: 'text', text: 'Кто хочет быть вместо баклана?', time: new Date(), isRead: false },
  ];
  supportReplies: ChatMessage[] = [
    { id: uuidv7(), role: 'support', type: 'text', text: 'Наш вальдшнеп не одинок в этом мире.', time: new Date(), isRead: false },
    { id: uuidv7(), role: 'support', type: 'text', text: 'Мы все немного капибары.', time: new Date(), isRead: false },
    { id: uuidv7(), role: 'support', type: 'text', text: 'У оленей нет проблем.', time: new Date(), isRead: false },
    { id: uuidv7(), role: 'support', type: 'text', text: 'Погладь кота.', time: new Date(), isRead: false },
    { id: uuidv7(), role: 'support', type: 'text', text: 'Сам удивлен, как и вы.', time: new Date(), isRead: false },
  ];

  constructor() {
    // seed with a couple of support messages
    const seed: ChatMessage[] = [
      { id: uuidv7(), role: 'support', type: 'text', text: 'Здравствуйте!', time: new Date(), isRead: false },
      { id: uuidv7(), role: 'support', type: 'text', text: 'Чем я могу помочь?', time: new Date(), isRead: false }
    ];
    this._messages$.next(seed);
    this.recomputeHasNew();

    // emit an options message mock after a moment
    setTimeout(() => {
      const opt: OptionsMessage = {
        id: uuidv7(),
        role: 'support',
        type: 'options',
        text: 'Выберите один из вариантов',
        time: new Date(),
        isRead: false,
        options: [
          'Я котик',
          'Я олень',
          'Я вальдшнеп',
          'Я капибара',
          'Я баклан',
        ]
      };
      this.append(opt);
    }, 300);
  }

  sendUser(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    const msg: ChatMessage = { id: uuidv7(), role: 'user', type: 'text', text: trimmed, time: new Date(), isRead: false };
    this.append(msg);
    this.scheduleRandomSupportReply();
  }

  selectOption(option: string) {
    const msg: ChatMessage = { id: uuidv7(), role: 'user', type: 'text', text: option, time: new Date(), isRead: false };
    this.append(msg);
    this.scheduleRandomSupportReply();
  }

  private append(message: ChatMessage) {
    const curr = this._messages$.value;
    const next = [...curr, message];
    const limited = next.length > this.MAX_MESSAGES ? next.slice(next.length - this.MAX_MESSAGES) : next;
    this._messages$.next(limited);
    this.recomputeHasNew();
  }

  delete(id: string) {
    const curr = this._messages$.value;
    this._messages$.next(curr.filter(m => m.id !== id));
    this.recomputeHasNew();
  }

  markRead(id: string) {
    const curr = this._messages$.value;
    let changed = false;
    const next = curr.map(m => {
      if (m.id === id && m.isRead === false) {
        changed = true;
        return { ...m, isRead: true } as ChatMessage;
      }
      return m;
    });
    if (changed) {
      this._messages$.next(next);
      this.recomputeHasNew();
    }
  }

  markUnread(id: string) {
    const curr = this._messages$.value;
    let changed = false;
    const next = curr.map(m => {
      if (m.id === id && m.isRead === true) {
        changed = true;
        return { ...m, isRead: false } as ChatMessage;
      }
      return m;
    });
    if (changed) {
      this._messages$.next(next);
      this.recomputeHasNew();
    }
  }

  private scheduleRandomSupportReply() {
    const pools = [this.supportQuestions, this.supportReplies];
    const pool = pools[Math.floor(Math.random() * pools.length)] || this.supportReplies;
    const sample = pool[Math.floor(Math.random() * pool.length)] || { id: uuidv7(), role: 'support', type: 'text', text: '...', time: new Date(), isRead: false } as ChatMessage;
    const delay = Math.floor(Math.random() * 2000); // 0-2000ms
    setTimeout(() => {
      const reply: ChatMessage = {
        id: uuidv7(),
        role: 'support',
        type: 'text',
        text: sample.text,
        time: new Date(),
        isRead: false
      };
      this.append(reply);
    }, delay);
  }

  private recomputeHasNew() {
    const anyUnread = this._messages$.value.some(m => m.isRead === false);
    this._hasNewMessages$.next(anyUnread);
  }
}
