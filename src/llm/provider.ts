export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface LLMResponse {
  content: string;
  usage?: {
    inputTokens: number;
    outputTokens: number;
  };
}

export interface LLMProvider {
  name: string;
  chat(messages: Message[], systemPrompt: string): Promise<LLMResponse>;
  isConfigured(): boolean;
}

export type ProviderType = 'claude' | 'openai' | 'gemini' | 'ollama';

export interface ProviderConfig {
  type: ProviderType;
  apiKey: string;
  model?: string;
}
