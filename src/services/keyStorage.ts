import * as SecureStore from 'expo-secure-store';
import { AIProvider } from '../types/chat';

const keyNameFor = (provider: AIProvider) => `api_key_${provider}`;

export async function saveApiKey(provider: AIProvider, key: string): Promise<void> {
  const trimmed = key.trim();
  if (!trimmed) {
    await SecureStore.deleteItemAsync(keyNameFor(provider));
    return;
  }
  await SecureStore.setItemAsync(keyNameFor(provider), trimmed);
}

export async function getApiKey(provider: AIProvider): Promise<string | null> {
  return await SecureStore.getItemAsync(keyNameFor(provider));
}

export async function deleteApiKey(provider: AIProvider): Promise<void> {
  await SecureStore.deleteItemAsync(keyNameFor(provider));
}

export async function hasApiKey(provider: AIProvider): Promise<boolean> {
  const key = await SecureStore.getItemAsync(keyNameFor(provider));
  return Boolean(key && key.trim().length > 0);
}
