import { GoogleGenerativeAI } from "@google/generative-ai";
import { IAIProvider, AIResponse, AIMessage } from "../types";

export class GeminiProvider implements IAIProvider {
  private client: GoogleGenerativeAI;
  private model: string;

  constructor(apiKey: string, model: string = "gemini-2.0-flash-thinking-exp-01-21") {
    this.client = new GoogleGenerativeAI(apiKey);
    this.model = model;
  }

  async generateContent(prompt: string): Promise<AIResponse> {
    const model = this.client.getGenerativeModel({ model: this.model });
    const result = await model.generateContent(prompt);
    const response = result.response;
    
    return {
      text: response.text(),
      usage: response.usageMetadata
        ? {
            promptTokens: response.usageMetadata.promptTokenCount || 0,
            completionTokens: response.usageMetadata.candidatesTokenCount || 0,
            totalTokens: response.usageMetadata.totalTokenCount || 0,
          }
        : undefined,
    };
  }

  async generateContentWithMessages(messages: AIMessage[]): Promise<AIResponse> {
    const model = this.client.getGenerativeModel({ model: this.model });
    
    // Convert messages to Gemini format
    const systemMessage = messages.find((msg) => msg.role === "system");
    const chatMessages = messages.filter((msg) => msg.role !== "system");
    
    // Combine system message with first user message if exists
    let prompt = "";
    if (systemMessage) {
      prompt = systemMessage.content + "\n\n";
    }
    
    // For simple cases, just concatenate messages
    // For more complex conversations, you may want to use the chat API
    if (chatMessages.length > 0) {
      prompt += chatMessages.map((msg) => `${msg.role}: ${msg.content}`).join("\n\n");
    }
    
    const result = await model.generateContent(prompt);
    const response = result.response;
    
    return {
      text: response.text(),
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
