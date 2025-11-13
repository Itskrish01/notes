import { AIProvider, IAIProvider, AIProviderConfig } from "./types";
import { OpenAIProvider } from "./providers/openai-provider";
import { GeminiProvider } from "./providers/gemini-provider";
import { GroqProvider } from "./providers/groq-provider";

export class AIProviderFactory {
  /**
   * Create an AI provider instance based on environment configuration
   * Set AI_PROVIDER in .env to "openai" or "gemini"
   * Defaults to "openai" if not set
   */
  static createProvider(config?: Partial<AIProviderConfig>): IAIProvider {
    // Get provider from config or environment variable
    const provider: AIProvider = 
      config?.provider || 
      (process.env.AI_PROVIDER as AIProvider) || 
      "openai";

    // Get API key based on provider
    const apiKey = config?.apiKey || this.getApiKey(provider);
    
    if (!apiKey) {
      throw new Error(`API key not configured for provider: ${provider}`);
    }

    // Get model from config or use defaults
    const model = config?.model;

    switch (provider) {
      case "openai":
        return new OpenAIProvider(
          apiKey, 
          model || process.env.OPENAI_MODEL || "gpt-4o-mini"
        );
      case "gemini":
        return new GeminiProvider(
          apiKey,
          model || process.env.GEMINI_MODEL || "gemini-2.0-flash-thinking-exp-01-21"
        );
      case "groq":
        return new GroqProvider(
          apiKey,
          model || process.env.GROQ_MODEL || "llama-3.3-70b-versatile"
        );
      default:
        throw new Error(`Unsupported AI provider: ${provider}`);
    }
  }

  private static getApiKey(provider: AIProvider): string {
    switch (provider) {
      case "openai":
        return process.env.OPENAI_API_KEY || "";
      case "gemini":
        return process.env.GEMINI_API_KEY || "";
      case "groq":
        return process.env.GROQ_API_KEY || "";
      default:
        return "";
    }
  }
}

/**
 * Helper function to process model responses
 * Removes code block markers and trims the response
 */
export function processModelResponse(text: string): string {
  return text
    .trim()
    .replace(/```(?:html|json|[a-z]*)?|```/g, "");
}
