import { GoogleGenerativeAI } from "@google/generative-ai";
import type { AIMessage, AIResponse, GenerateOptions, IAIProvider } from "../types";

export class GeminiProvider implements IAIProvider {
  readonly name = "gemini" as const;
  private client: GoogleGenerativeAI;
  private model: string;

  constructor(apiKey: string, model: string = "gemini-2.5-flash") {
    this.client = new GoogleGenerativeAI(apiKey);
    this.model = model;
  }

  async generateContent(prompt: string, options: GenerateOptions = {}): Promise<AIResponse> {
    return this.generateContentWithMessages([{ role: "user", content: prompt }], options);
  }

  async generateContentWithMessages(
    messages: AIMessage[],
    options: GenerateOptions = {}
  ): Promise<AIResponse> {
    const system = [options.system, ...messages.filter((m) => m.role === "system").map((m) => m.content)]
      .filter(Boolean)
      .join("\n\n");
    const model = this.client.getGenerativeModel({
      model: this.model,
      ...(system ? { systemInstruction: system } : {}),
      generationConfig: {
        temperature: options.temperature,
        maxOutputTokens: options.maxTokens,
        ...(options.json ? { responseMimeType: "application/json" } : {}),
      },
    });

    const result = await model.generateContent({
      contents: messages
        .filter((m) => m.role !== "system")
        .map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    });
    const response = result.response;

    return {
      text: response.text(),
      model: this.model,
      usage: response.usageMetadata
        ? {
            promptTokens: response.usageMetadata.promptTokenCount || 0,
            completionTokens: response.usageMetadata.candidatesTokenCount || 0,
            totalTokens: response.usageMetadata.totalTokenCount || 0,
          }
        : undefined,
    };
  }
}
