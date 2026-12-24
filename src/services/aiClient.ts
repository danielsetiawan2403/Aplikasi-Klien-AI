import { createOpenAI } from '@ai-sdk/openai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText } from 'ai';
import { fetch as expoFetch } from 'expo/fetch';
import { AIProvider } from '../types/chat';
import { getApiKey } from './keyStorage';

function sanitizeErrorMessage(err: unknown): string {
  const rawMessage = err instanceof Error ? err.message : String(err);
  // Sensor pola API key umum (sk-..., AIza..., AQ...., Bearer ..., key=...) agar tidak pernah tampil di log/UI
  return rawMessage
    .replace(/(sk-[a-zA-Z0-9_-]+)/g, '[REDACTED_KEY]')
    .replace(/(AIza[a-zA-Z0-9_-]+)/g, '[REDACTED_KEY]')
    .replace(/(AQ\.[a-zA-Z0-9._-]+)/g, '[REDACTED_KEY]')
    .replace(/(Bearer\s+[a-zA-Z0-9._-]+)/gi, 'Bearer [REDACTED_KEY]')
    .replace(/([?&]key=)[^&\s]+/gi, '$1[REDACTED_KEY]');
}

const nativeFetch = expoFetch as unknown as typeof globalThis.fetch;

export async function sendPromptToAI(
  provider: AIProvider,
  modelId: string,
  messages: { role: 'user' | 'assistant'; content: string }[]
): Promise<string> {
  const apiKey = await getApiKey(provider);
  if (!apiKey) {
    throw new Error(`API Key untuk ${provider.toUpperCase()} belum diatur.`);
  }

  try {
    let modelInstance;
    switch (provider) {
      case 'openai':
        modelInstance = createOpenAI({ apiKey, fetch: nativeFetch })(modelId);
        break;
      case 'anthropic':
        modelInstance = createAnthropic({ apiKey, fetch: nativeFetch })(modelId);
        break;
      case 'google':
        modelInstance = createGoogleGenerativeAI({ apiKey, fetch: nativeFetch })(modelId);
        break;
    }

    const { text } = await generateText({
      model: modelInstance,
      messages,
    });

    return text;
  } catch (error) {
    // Hanya log pesan yang sudah disanitasi, jangan pernah log objek error mentah atau apiKey
    const safeMessage = sanitizeErrorMessage(error);
    console.warn(`[AI Request Failed - ${provider}]:`, safeMessage);
    throw new Error(safeMessage);
  }
}
