import { AIProvider } from '../types/chat';

export interface ModelOption {
  id: string;
  label: string;
  provider: AIProvider;
  providerLabel: string;
}

export const AVAILABLE_MODELS: ModelOption[] = [
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash Lite',
    provider: 'google',
    providerLabel: 'Google',
  },
  {
    id: 'gemini-3.5-flash',
    label: 'Gemini 3.5 Flash',
    provider: 'google',
    providerLabel: 'Google',
  },
  { id: 'gpt-4o', label: 'GPT-4o', provider: 'openai', providerLabel: 'OpenAI' },
  {
    id: 'gpt-5.4-mini',
    label: 'GPT-5.4 Mini',
    provider: 'openai',
    providerLabel: 'OpenAI',
  },
  {
    id: 'claude-sonnet-4-6',
    label: 'Claude Sonnet 4.6',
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
    id: 'google',
    name: 'Google (Gemini)',
    placeholder: 'AIza... atau AQ....',
    hint: 'Didapat dari aistudio.google.com/apikey (tersedia kuota gratis)',
  },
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
];
