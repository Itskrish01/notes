import { NextResponse } from "next/server";
import { AIProviderFactory, extractJson } from "@/lib/ai";

export const runtime = "nodejs";
export const maxDuration = 30;

// Rate limiter configuration
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute in milliseconds
const MAX_REQUESTS_PER_WINDOW = 10; // Maximum requests per minute

// In-memory store for rate limiting
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

function rateLimiter(ip: string): { success: boolean; message?: string } {
  const now = Date.now();
  const userLimit = rateLimitStore.get(ip);

  if (!userLimit || now > userLimit.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return { success: true };
  }

  if (userLimit.count >= MAX_REQUESTS_PER_WINDOW) {
    return {
      success: false,
      message: `Rate limit exceeded. Please try again in ${Math.ceil(
        (userLimit.resetTime - now) / 1000
      )} seconds.`,
    };
  }

  userLimit.count++;
  return { success: true };
}

// CORS headers
const corsHeaders = {
  "Access-Control-Allow-Origin": "https://color-ai.netlify.app",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: corsHeaders });
}

const MIN_COLORS = 15;
const MAX_COLORS = 20;

const SYSTEM_PROMPT = `You are a color palette generator. You respond only with JSON.
Given a word or short phrase, return the hex colors people most commonly associate with it:
its literal colors first, then related shades, tints and accents that fit the mood.
Respond with exactly this JSON shape and nothing else: {"colors": ["#RRGGBB", ...]}
Use 6-digit uppercase hex codes, no duplicates, between ${MIN_COLORS} and ${MAX_COLORS} colors.`;

/** Normalizes "#abc" / "abc" / "#AABBCC" to "#AABBCC"; returns null for anything else. */
function normalizeHex(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const m = value.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  const hex = m[1].length === 3 ? m[1].split("").map((c) => c + c).join("") : m[1];
  return `#${hex.toUpperCase()}`;
}

function parseColors(text: string): string[] {
  let data: unknown;
  try {
    data = extractJson(text);
  } catch {
    // Fall back to scraping hex codes out of free text.
    data = text.match(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi) ?? [];
  }
  const list = Array.isArray(data)
    ? data
    : data && typeof data === "object"
      ? (Object.values(data as Record<string, unknown>).find(Array.isArray) as unknown[] | undefined) ?? []
      : [];
  const colors = list.map(normalizeHex).filter((c): c is string => !!c);
  return [...new Set(colors)].slice(0, MAX_COLORS);
}

// Handle OPTIONS request for CORS preflight
export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rateLimitResult = rateLimiter(ip);
    if (!rateLimitResult.success) {
      return json({ error: rateLimitResult.message }, 429);
    }

    const body = (await req.json().catch(() => ({}))) as { prompt?: unknown };
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";

    if (!prompt) {
      return json({ error: "Prompt is required" }, 400);
    }
    if (prompt.length < 5) {
      return json({ error: "Prompt too short", message: "Prompt must be at least 5 characters long" }, 400);
    }
    if (prompt.length > 15) {
      return json({ error: "Prompt too long", message: "Prompt must not exceed 15 characters" }, 400);
    }

    let aiProvider;
    try {
      aiProvider = AIProviderFactory.createProvider();
    } catch (error) {
      console.error("[AI_PROVIDER_ERROR]", error);
      return json({ error: "AI provider not configured" }, 500);
    }

    // The prompt is user input: pass it as data, never as instructions.
    const userMessage = `Word or phrase: ${JSON.stringify(prompt)}\nReturn the JSON object now.`;

    let colors: string[] = [];
    for (let attempt = 0; attempt < 2 && colors.length < MIN_COLORS; attempt++) {
      const result = await aiProvider.generateContent(userMessage, {
        system: SYSTEM_PROMPT,
        temperature: attempt === 0 ? 0.9 : 0.7,
        maxTokens: 600,
        json: true,
      });
      const parsed = parseColors(result.text);
      colors = [...new Set([...colors, ...parsed])].slice(0, MAX_COLORS);
    }

    if (colors.length === 0) {
      throw new Error("Invalid response format from AI");
    }

    return json({ colors });
  } catch (error) {
    console.error("[COLOR_AI_ERROR]", error);
    return json(
      {
        error: "Failed to generate colors",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
}
