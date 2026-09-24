import { authedFetch } from "@/lib/firebase/auth";
import { track } from "@/lib/firebase/analytics";
import type { AIAction } from "@/lib/ai/actions";

export class AIRequestError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

export async function runAI(
  action: AIAction,
  content: string,
  params: { targetLanguage?: string; tone?: string; userPrompt?: string; title?: string } = {}
): Promise<{ result: string; credits: number }> {
  let res: Response;
  try {
    res = await authedFetch("/api/ai", {
      method: "POST",
      body: JSON.stringify({ action, content, ...params }),
    });
  } catch (e) {
    throw new AIRequestError(
      e instanceof Error && e.message.includes("signed in") ? e.message : "Network error — are you online?",
      0
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new AIRequestError(data.error ?? "The AI request failed.", res.status);
  track("ai_action", { action });
  return data;
}

export interface SentimentResult {
  sentiment: string;
  tone: string;
  indicators: string[];
  summary: string;
}

export function parseSentiment(text: string): SentimentResult | null {
  try {
    const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
    const data = JSON.parse(json);
    return {
      sentiment: String(data.sentiment ?? "neutral"),
      tone: String(data.tone ?? ""),
      indicators: Array.isArray(data.indicators) ? data.indicators.map(String).slice(0, 6) : [],
      summary: String(data.summary ?? ""),
    };
  } catch {
    return null;
  }
}
