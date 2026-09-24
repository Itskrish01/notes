import { NextResponse } from "next/server";
import { z } from "zod";
import { AIProviderFactory, processModelResponse } from "@/lib/ai";
import {
  AI_ACTIONS,
  CUSTOM_PROMPT_WORD_LIMIT,
  MAX_AI_INPUT_CHARS,
} from "@/lib/ai/actions";
import { buildPrompt, PromptError } from "@/lib/ai/prompts";
import { ACTION_SETTINGS, WRITING_SYSTEM_PROMPT } from "@/lib/ai/settings";
import { ensureHtml } from "@/lib/ai/format";
import { getCredits, HttpError, requireUser, spendCredit } from "@/lib/firebase/server";

export const runtime = "nodejs";
export const maxDuration = 60;

// Simple per-instance limiter: 12 requests / minute / user.
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 12;
const hits = new Map<string, { count: number; reset: number }>();

function rateLimit(uid: string) {
  const now = Date.now();
  const entry = hits.get(uid);
  if (!entry || now > entry.reset) {
    hits.set(uid, { count: 1, reset: now + WINDOW_MS });
    return null;
  }
  if (entry.count >= MAX_REQUESTS) return Math.ceil((entry.reset - now) / 1000);
  entry.count++;
  return null;
}

const Body = z.object({
  action: z.enum(AI_ACTIONS),
  content: z.string().max(MAX_AI_INPUT_CHARS, "That's too much text for one AI request — try a selection.").default(""),
  title: z.string().max(300).optional(),
  targetLanguage: z.string().max(40).optional(),
  tone: z.string().max(40).optional(),
  userPrompt: z.string().max(1000).optional(),
});

function error(status: number, message: string, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export async function POST(req: Request) {
  try {
    const user = await requireUser(req);

    const retryIn = rateLimit(user.uid);
    if (retryIn) return error(429, `Slow down a little — try again in ${retryIn}s.`);

    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return error(400, parsed.error.issues[0]?.message ?? "Invalid request");
    const { action, content, ...params } = parsed.data;

    if (action !== "customPrompt" && !content.replace(/<[^>]+>/g, "").trim()) {
      return error(400, "Write something first — there's nothing for the AI to work with.");
    }
    if (action === "customPrompt") {
      const words = (params.userPrompt ?? "").trim().split(/\s+/).filter(Boolean).length;
      if (words > CUSTOM_PROMPT_WORD_LIMIT) {
        return error(400, `Custom prompts are limited to ${CUSTOM_PROMPT_WORD_LIMIT} words.`);
      }
    }

    let prompt: string;
    try {
      prompt = buildPrompt(action, content, params);
    } catch (e) {
      if (e instanceof PromptError) return error(400, e.message);
      throw e;
    }

    const balance = await getCredits(user);
    if (balance <= 0) {
      return error(402, "You're out of AI credits. Top up to keep using the co-writer.", { credits: 0 });
    }

    let provider;
    try {
      provider = AIProviderFactory.createProvider();
    } catch (e) {
      console.error("[ai] provider not configured", e);
      return error(503, "AI isn't configured on the server yet (missing API key).");
    }

    const response = await provider.generateContent(prompt, {
      system: WRITING_SYSTEM_PROMPT,
      maxTokens: 4096,
      ...ACTION_SETTINGS[action],
    });
    let result = processModelResponse(response.text);
    if (action === "generateTitle") {
      result = result
        .replace(/<[^>]+>/g, "")
        .split("\n")[0]
        .replace(/^(title:\s*)/i, "")
        .replace(/^["'“”#*\s]+|["'“”.*\s]+$/g, "")
        .slice(0, 200);
    } else if (action !== "analyzeSentiment") {
      result = ensureHtml(result);
    }
    if (!result.trim()) return error(502, "The AI returned an empty answer. Please try again.");

    const credits = await spendCredit(user);
    return NextResponse.json({ result, credits });
  } catch (e) {
    if (e instanceof HttpError) return error(e.status, e.message);
    console.error("[ai] error", e);
    const status = (e as { status?: number }).status;
    if (status === 401) return error(503, "The AI provider rejected the API key. Check GROQ_API_KEY.");
    if (status === 429) return error(429, "The AI provider is busy right now. Try again in a few seconds.");
    return error(500, "The AI request failed. Please try again.");
  }
}
