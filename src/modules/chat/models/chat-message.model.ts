export type ChatRole = 'user' | 'support' | 'system';
export type ChatMessageType = 'text' | 'options';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  type: ChatMessageType;
  text: string;
  time: Date | string;
  hasError?: boolean;
  errorMessage?: string;
  isRead: boolean;
}

export interface OptionsMessage extends ChatMessage {
  type: 'options';
  options: string[];
}
