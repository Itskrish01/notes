// AI Provider Types
export type AIProvider = "groq" | "openai" | "gemini";

export interface AIMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface GenerateOptions {
  /** System instruction sent ahead of the prompt. */
  system?: string;
  /** 0–2. Lower is more deterministic. */
  temperature?: number;
  /** Upper bound on generated tokens. */
  maxTokens?: number;
  /** Ask the model for a single JSON object (the prompt must mention JSON). */
  json?: boolean;
}

export interface AIResponse {
  text: string;
  model?: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface IAIProvider {
  readonly name: AIProvider;
  generateContent(prompt: string, options?: GenerateOptions): Promise<AIResponse>;
  generateContentWithMessages(messages: AIMessage[], options?: GenerateOptions): Promise<AIResponse>;
}

export interface AIProviderConfig {
  provider: AIProvider;
  apiKey: string;
  model?: string;
}
