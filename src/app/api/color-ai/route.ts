import { NextResponse } from "next/server";
import { AIProviderFactory, processModelResponse } from "@/lib/ai";

// Rate limiter configuration
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute in milliseconds
const MAX_REQUESTS_PER_WINDOW = 10; // Maximum requests per minute

// In-memory store for rate limiting
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// Rate limiter middleware
function rateLimiter(ip: string): { success: boolean; message?: string } {
  const now = Date.now();
  const userLimit = rateLimitStore.get(ip);

  if (!userLimit || now > userLimit.resetTime) {
    // First request or window expired
    rateLimitStore.set(ip, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW,
    });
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

  // Increment request count
  userLimit.count++;
  return { success: true };
}

// CORS headers
const corsHeaders = {
  "Access-Control-Allow-Origin": "https://color-ai.netlify.app",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

// Handle OPTIONS request for CORS preflight
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export async function POST(req: Request) {
  try {
    // Get client IP for rate limiting
    const ip = req.headers.get("x-forwarded-for") || "unknown";

    // Apply rate limiting
    const rateLimitResult = rateLimiter(ip);
    if (!rateLimitResult.success) {
      return new NextResponse(
        JSON.stringify({ error: rateLimitResult.message }),
        {
          status: 429,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    // Get the prompt from request body
    const { prompt } = await req.json();

    if (!prompt) {
      return new NextResponse(JSON.stringify({ error: "Prompt is required" }), {
        status: 400,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });
    }

    // Validate prompt length
    const promptLength = prompt.trim().length;
    if (promptLength < 5) {
      return new NextResponse(
        JSON.stringify({
          error: "Prompt too short",
          message: "Prompt must be at least 5 characters long",
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    if (promptLength > 15) {
      return new NextResponse(
        JSON.stringify({
          error: "Prompt too long",
          message: "Prompt must not exceed 15 characters",
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    // Initialize the AI provider (OpenAI or Gemini based on env config)
    let aiProvider;
    try {
      aiProvider = AIProviderFactory.createProvider();
    } catch (error) {
      console.error("[AI_PROVIDER_ERROR]", error);
      return new NextResponse(
        JSON.stringify({ error: "AI provider not configured" }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const result = await aiProvider.generateContent(
      `Generate a list of hex color codes that represent colors commonly associated with "${prompt}". 
      Format the response as a JSON array of hex codes. For example: ["#FF0000", "#00FF00"].
      Generate between 15-20 colors.
      Only respond with the JSON array, no other text.`
    );
    const text = result.text;

    const sanitizedText = text.replace(/```json\n/, "").replace(/\n```/, "");

    const colorArray = JSON.parse(sanitizedText);
    if (
      Array.isArray(colorArray) &&
      colorArray.every((color) => typeof color === "string")
    ) {
      return NextResponse.json(
        { colors: colorArray },
        {
          headers: corsHeaders,
        }
      );
    }

    throw new Error("Invalid response format from AI");
  } catch (error) {
    console.error("[COLOR_AI_ERROR]", error);
    return new NextResponse(
      JSON.stringify({
        error: "Failed to generate colors",
        message: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
}
