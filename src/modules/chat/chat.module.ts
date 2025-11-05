import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OverlayModule } from '@angular/cdk/overlay';
import { PortalModule } from '@angular/cdk/portal';

// Chat components (migrated and legacy)
// Migrated
import { ChatComponent } from './components/chat/chat.component';
import { ChatTriggerButtonComponent } from './components/chat-trigger-button/chat-trigger-button.component';
import { ChatWindowComponent } from './components/chat-window/chat-window.component';
import { ChatHeaderComponent } from './components/chat-header/chat-header.component';
// Legacy (migrated now under components)
import { SupportMessageComponent } from './components/support-message/support-message.component';
import { UserOptionButtonComponent } from './components/user-option-button/user-option-button.component';
import { ChatInputComponent } from './components/chat-input/chat-input.component';
import { AttachmentButtonComponent } from './components/attachment-button/attachment-button.component';
import { SendButtonComponent } from './components/send-button/send-button.component';
import { UserMessageComponent } from './components/user-message/user-message.component';
import { DateSeparatorComponent } from './components/date-separator/date-separator.component';
import { ErrorAlertComponent } from './components/error-alert/error-alert.component';
import { ContextMenuComponent } from './components/context-menu/context-menu.component';
import { ErrorIconComponent } from './components/error-icon/error-icon.component';
import { MessageDotComponent } from './components/message-dot/message-dot.component';
import { MessageBubbleComponent } from './components/message-bubble/message-bubble.component';
import { OptionsMessageComponent } from './components/options-message/options-message.component';

// Shared elements used by chat
import { HoverTooltipComponent } from './shared/hover-tooltip/hover-tooltip.component';
import { HoverTooltipDirective } from './shared/hover-tooltip/hover-tooltip.directive';

@NgModule({
  declarations: [
    ChatComponent,
    ChatTriggerButtonComponent,
    ChatWindowComponent,
    ChatHeaderComponent,
    SupportMessageComponent,
    UserOptionButtonComponent,
    ChatInputComponent,
    AttachmentButtonComponent,
    SendButtonComponent,
    UserMessageComponent,
    DateSeparatorComponent,
    ErrorAlertComponent,
    ContextMenuComponent,
    ErrorIconComponent,
    MessageDotComponent,
    MessageBubbleComponent,
    OptionsMessageComponent,
    HoverTooltipComponent,
    HoverTooltipDirective,
  ],
  imports: [CommonModule, FormsModule, OverlayModule, PortalModule],
  exports: [
    // Export what AppModule templates use
    ChatComponent,
    ChatTriggerButtonComponent,
  ],
})
export class ChatModule {}
