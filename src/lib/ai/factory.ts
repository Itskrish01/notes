import type { AIProvider, AIProviderConfig, IAIProvider } from "./types";
import { OpenAIProvider } from "./providers/openai-provider";
import { GeminiProvider } from "./providers/gemini-provider";
import { GroqProvider, GROQ_DEFAULT_MODEL } from "./providers/groq-provider";

const PROVIDERS: AIProvider[] = ["groq", "openai", "gemini"];

const KEY_ENV: Record<AIProvider, string> = {
  groq: "GROQ_API_KEY",
  openai: "OPENAI_API_KEY",
  gemini: "GEMINI_API_KEY",
};

/**
 * Which provider to use: AI_PROVIDER if it's valid, otherwise the first
 * provider that has an API key (Groq first), otherwise Groq.
 */
export function resolveProvider(): AIProvider {
  const wanted = process.env.AI_PROVIDER?.trim().toLowerCase() as AIProvider | undefined;
  if (wanted && PROVIDERS.includes(wanted)) return wanted;
  return PROVIDERS.find((p) => process.env[KEY_ENV[p]]) ?? "groq";
}

let cached: { key: string; provider: IAIProvider } | null = null;

export class AIProviderFactory {
  /**
   * Create (or reuse) the configured AI provider.
   * Env: AI_PROVIDER = groq | openai | gemini (default groq),
   * plus GROQ_API_KEY / OPENAI_API_KEY / GEMINI_API_KEY and optional *_MODEL.
   */
  static createProvider(config?: Partial<AIProviderConfig>): IAIProvider {
    const provider = config?.provider ?? resolveProvider();
    const apiKey = (config?.apiKey ?? process.env[KEY_ENV[provider]] ?? "").trim();
    if (!apiKey) {
      throw new Error(`API key not configured for provider "${provider}" (set ${KEY_ENV[provider]})`);
    }

    const model = config?.model?.trim();
    const cacheKey = `${provider}:${apiKey.slice(-6)}:${model ?? ""}`;
    if (cached?.key === cacheKey) return cached.provider;

    let instance: IAIProvider;
    switch (provider) {
      case "groq":
        instance = new GroqProvider(apiKey, model || process.env.GROQ_MODEL?.trim() || GROQ_DEFAULT_MODEL);
        break;
      case "openai":
        instance = new OpenAIProvider(apiKey, model || process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini");
        break;
      case "gemini":
        instance = new GeminiProvider(apiKey, model || process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash");
        break;
      default:
        throw new Error(`Unsupported AI provider: ${provider}`);
    }
    cached = { key: cacheKey, provider: instance };
    return instance;
  }
}

/**
 * Helper function to process model responses
 * Removes code block markers and trims the response
 */
export function processModelResponse(text: string): string {
  return text
    .trim()
    .replace(/```(?:html|json|[a-z]*)?|```/g, "")
    .trim();
}

/** Pulls the first JSON object/array out of a model response. */
export function extractJson<T = unknown>(text: string): T {
  const clean = processModelResponse(text);
  try {
    return JSON.parse(clean) as T;
  } catch {
    const start = clean.search(/[[{]/);
    const end = Math.max(clean.lastIndexOf("}"), clean.lastIndexOf("]"));
    if (start === -1 || end <= start) throw new Error("No JSON found in AI response");
    return JSON.parse(clean.slice(start, end + 1)) as T;
  }
}
