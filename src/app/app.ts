import { Component, OnDestroy, OnInit } from '@angular/core';
import { ChatLoaderService } from '../modules/chat/services/chat-loader.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class App implements OnInit, OnDestroy {
  title: string = 'chat-13-prototype';

  constructor(private chatLoader: ChatLoaderService) { }

  ngOnInit(): void {
    // Kick off loading immediately to ensure visibility of the trigger button
    this.chatLoader.load();
    // Additionally schedule on idle as a fallback/no-op if already loaded
    const ric: any = (window as any).requestIdleCallback;
    if (typeof ric === 'function') {
      ric(() => this.chatLoader.load());
    } else {
      setTimeout(() => this.chatLoader.load(), 1500);
    }
  }

  ngOnDestroy(): void {
    // Cleanup chat if it was loaded
    this.chatLoader.unload();
  }
}
