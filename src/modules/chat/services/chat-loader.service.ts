import { ApplicationRef, ComponentFactoryResolver, ComponentRef, Injectable, Injector, NgModuleRef, createNgModuleRef } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ChatActivationGuard } from './chat-activation.guard';

@Injectable({ providedIn: 'root' })
export class ChatLoaderService {
  private moduleRef?: NgModuleRef<any>;
  private compRef?: ComponentRef<any>;
  private hostEl?: HTMLElement;
  private loading = false;

  constructor(
    private injector: Injector,
    private appRef: ApplicationRef,
    private guard: ChatActivationGuard,
    private cfr: ComponentFactoryResolver
  ) {}

  get isLoaded(): boolean {
    return !!this.compRef;
  }

  async load(): Promise<void> {
    if (this.loading || this.isLoaded) return;
    this.loading = true;
    try {
      const allowed = await this.evaluateGuard();
      if (!allowed) return;

      const [chatModule, chatComp] = await Promise.all([
        import('../chat.module'),
        import('../components/chat/chat.component'),
      ]);

      this.moduleRef = createNgModuleRef(chatModule.ChatModule, this.injector);

      this.hostEl = document.createElement('div');
      this.hostEl.id = 'chat-root';
      this.hostEl.className = 'chat-root-host';
      document.body.appendChild(this.hostEl);

      const factory = this.cfr.resolveComponentFactory(chatComp.ChatComponent);
      this.compRef = factory.create(this.moduleRef.injector, [], this.hostEl, this.moduleRef);
      this.appRef.attachView(this.compRef.hostView);
      this.compRef.changeDetectorRef.detectChanges();
    } finally {
      this.loading = false;
    }
  }

  async unload(): Promise<void> {
    if (this.compRef) {
      this.appRef.detachView(this.compRef.hostView);
      this.compRef.destroy();
      this.compRef = undefined;
    }
    if (this.moduleRef) {
      this.moduleRef.destroy();
      this.moduleRef = undefined;
    }
    if (this.hostEl?.parentNode) {
      this.hostEl.parentNode.removeChild(this.hostEl);
      this.hostEl = undefined;
    }
  }

  private async evaluateGuard(): Promise<boolean> {
    const res = this.guard.canActivateChat();
    if (res instanceof Promise) return res;
    if ((res as any)?.subscribe) return firstValueFrom(res as any);
    return (res as boolean) ?? true;
  }
}
