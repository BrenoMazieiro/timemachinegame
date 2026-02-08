import { LLMProvider, ProviderConfig, ProviderType } from './provider';
import { ClaudeProvider } from './claude';
import { OpenAIProvider } from './openai';
import { GeminiProvider } from './gemini';
import { OllamaProvider } from './ollama';

export { type LLMProvider, type Message, type LLMResponse, type ProviderType, type ProviderConfig } from './provider';

export function createProvider(config: ProviderConfig): LLMProvider {
  switch (config.type) {
    case 'claude':
      return new ClaudeProvider(config.apiKey, config.model);
    case 'openai':
      return new OpenAIProvider(config.apiKey, config.model);
    case 'gemini':
      return new GeminiProvider(config.apiKey, config.model);
    case 'ollama':
      return new OllamaProvider(config.apiKey, config.model); // apiKey = baseUrl for Ollama
    default:
      throw new Error(`Unknown provider type: ${config.type}`);
  }
}

export function getProviderDisplayName(type: ProviderType): string {
  switch (type) {
    case 'claude':
      return 'Claude (Anthropic)';
    case 'openai':
      return 'GPT (OpenAI)';
    case 'gemini':
      return 'Gemini (Google)';
    case 'ollama':
      return 'Ollama (Local - FREE)';
  }
}

export function getDefaultModel(type: ProviderType): string {
  switch (type) {
    case 'claude':
      return 'claude-sonnet-4-20250514';
    case 'openai':
      return 'gpt-4o-mini';
    case 'gemini':
      return 'gemini-2.0-flash';
    case 'ollama':
      return 'deepseek-r1';
  }
}
