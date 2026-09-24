import OpenAI from "openai";
import type { AIMessage, AIResponse, GenerateOptions, IAIProvider } from "../types";

export class OpenAIProvider implements IAIProvider {
  readonly name = "openai" as const;
  private client: OpenAI;
  private model: string;

  constructor(apiKey: string, model: string = "gpt-4o-mini") {
    this.client = new OpenAI({ apiKey, maxRetries: 2, timeout: 45_000 });
    this.model = model;
  }

  async generateContent(prompt: string, options: GenerateOptions = {}): Promise<AIResponse> {
    return this.generateContentWithMessages([{ role: "user", content: prompt }], options);
  }

  async generateContentWithMessages(
    messages: AIMessage[],
    options: GenerateOptions = {}
  ): Promise<AIResponse> {
    const completion = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        ...(options.system ? [{ role: "system" as const, content: options.system }] : []),
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
      temperature: options.temperature,
      max_tokens: options.maxTokens,
      ...(options.json ? { response_format: { type: "json_object" as const } } : {}),
    });

    return {
      text: completion.choices[0]?.message?.content ?? "",
      model: this.model,
      usage: completion.usage
        ? {
            promptTokens: completion.usage.prompt_tokens,
            completionTokens: completion.usage.completion_tokens,
            totalTokens: completion.usage.total_tokens,
          }
        : undefined,
    };
  }
}
