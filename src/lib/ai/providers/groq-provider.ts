import Groq from "groq-sdk";
import type { AIMessage, AIResponse, GenerateOptions, IAIProvider } from "../types";

export const GROQ_DEFAULT_MODEL = "llama-3.3-70b-versatile";

/** Models found to be retired in this server instance — skipped on later calls. */
const unavailable = new Set<string>();

/** Tried in order if the configured model is retired or unavailable. */
const GROQ_FALLBACK_MODELS = ["llama-3.3-70b-versatile", "openai/gpt-oss-120b", "llama-3.1-8b-instant"];

function isModelUnavailable(error: unknown) {
  if (!(error instanceof Groq.APIError)) return false;
  const message = `${error.message} ${JSON.stringify(error.error ?? {})}`;
  return (
    error.status === 404 ||
    /model_decommissioned|model_not_found|does not exist|decommissioned|not supported/i.test(message)
  );
}

export class GroqProvider implements IAIProvider {
  readonly name = "groq" as const;
  private client: Groq;
  private models: string[];

  constructor(apiKey: string, model: string = GROQ_DEFAULT_MODEL) {
    this.client = new Groq({ apiKey, maxRetries: 2, timeout: 45_000 });
    this.models = [model, ...GROQ_FALLBACK_MODELS.filter((m) => m !== model)];
  }

  async generateContent(prompt: string, options: GenerateOptions = {}): Promise<AIResponse> {
    return this.generateContentWithMessages([{ role: "user", content: prompt }], options);
  }

  async generateContentWithMessages(
    messages: AIMessage[],
    options: GenerateOptions = {}
  ): Promise<AIResponse> {
    const chat = [
      ...(options.system ? [{ role: "system" as const, content: options.system }] : []),
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ];

    let lastError: unknown;
    const candidates = this.models.filter((m) => !unavailable.has(m));
    for (const model of candidates.length ? candidates : this.models) {
      try {
        const completion = await this.client.chat.completions.create({
          model,
          messages: chat,
          temperature: options.temperature ?? 0.6,
          max_completion_tokens: options.maxTokens ?? 4096,
          ...(options.json ? { response_format: { type: "json_object" as const } } : {}),
        });
        const raw = completion.choices[0]?.message?.content ?? "";
        return {
          // Some reasoning models inline their thinking — never surface it.
          text: raw.replace(/<think>[\s\S]*?<\/think>/g, "").trim(),
          model,
          usage: completion.usage
            ? {
                promptTokens: completion.usage.prompt_tokens,
                completionTokens: completion.usage.completion_tokens,
                totalTokens: completion.usage.total_tokens,
              }
            : undefined,
        };
      } catch (error) {
        lastError = error;
        if (!isModelUnavailable(error)) throw error;
        unavailable.add(model);
        console.warn(`[groq] model "${model}" unavailable, trying the next one`);
      }
    }
    throw lastError;
  }
}
