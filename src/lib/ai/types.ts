// AI Provider Types
export type AIProvider = "openai" | "gemini" | "groq";

export interface AIMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface AIResponse {
  text: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface IAIProvider {
  generateContent(prompt: string): Promise<AIResponse>;
  generateContentWithMessages(messages: AIMessage[]): Promise<AIResponse>;
}

export interface AIProviderConfig {
  provider: AIProvider;
  apiKey: string;
  model?: string;
}
