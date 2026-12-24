import { AIProvider } from '../types/chat';

export interface ModelOption {
  id: string;
  label: string;
  provider: AIProvider;
  providerLabel: string;
}

export const AVAILABLE_MODELS: ModelOption[] = [
  { id: 'gpt-4o', label: 'GPT-4o', provider: 'openai', providerLabel: 'OpenAI' },
  {
    id: 'claude-3-5-sonnet-latest',
    label: 'Claude 3.5 Sonnet',
    provider: 'anthropic',
    providerLabel: 'Anthropic',
  },
  {
    id: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash',
    provider: 'google',
    providerLabel: 'Google',
  },
  { id: 'gpt-4o-mini', label: 'GPT-4o Mini', provider: 'openai', providerLabel: 'OpenAI' },
  {
    id: 'claude-sonnet-4-0',
    label: 'Claude Sonnet 4',
    provider: 'anthropic',
    providerLabel: 'Anthropic',
  },
];

export interface ProviderConfig {
  id: AIProvider;
  name: string;
  placeholder: string;
  hint: string;
}

export const PROVIDERS: ProviderConfig[] = [
  {
    id: 'openai',
    name: 'OpenAI (ChatGPT)',
    placeholder: 'sk-...',
    hint: 'Didapat dari platform.openai.com/api-keys',
  },
  {
    id: 'anthropic',
    name: 'Anthropic (Claude)',
    placeholder: 'sk-ant-...',
    hint: 'Didapat dari console.anthropic.com/settings/keys',
  },
  {
    id: 'google',
    name: 'Google (Gemini)',
    placeholder: 'AIza...',
    hint: 'Didapat dari aistudio.google.com/apikey',
  },
];
