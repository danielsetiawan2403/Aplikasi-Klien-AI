export type AIProvider = 'openai' | 'anthropic' | 'google';

export interface Message {
  id: string;
  threadId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  model: string;
  createdAt: number;
}

export interface Thread {
  id: string;
  title: string;
  updatedAt: number;
}
