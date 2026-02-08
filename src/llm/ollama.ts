import { LLMProvider, Message, LLMResponse } from "./provider";

const DEFAULT_MODEL = "deepseek-r1";
const DEFAULT_URL = "http://localhost:11434";

export class OllamaProvider implements LLMProvider {
  name = "Ollama";
  private baseUrl: string;
  private model: string;

  constructor(baseUrl: string = DEFAULT_URL, model: string = DEFAULT_MODEL) {
    this.baseUrl = baseUrl || DEFAULT_URL;
    this.model = model || DEFAULT_MODEL;
  }

  isConfigured(): boolean {
    return true; // Ollama doesn't need an API key
  }

  async chat(messages: Message[], systemPrompt: string): Promise<LLMResponse> {
    const ollamaMessages = [
      { role: "system", content: systemPrompt },
      ...messages
        .filter((m) => m.role !== "system")
        .map((m) => ({
          role: m.role,
          content: m.content,
        })),
    ];

    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: this.model,
        messages: ollamaMessages,
        stream: false,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Ollama error: ${response.status} - ${error}`);
    }

    const data = await response.json();

    return {
      content: data.message.content,
      usage: {
        inputTokens: data.prompt_eval_count ?? 0,
        outputTokens: data.eval_count ?? 0,
      },
    };
  }
}
