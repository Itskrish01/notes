import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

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

// Allowed color-related words and patterns
const ALLOWED_WORDS = [
  "color",
  "colors",
  "colour",
  "colours",
  "red",
  "blue",
  "green",
  "yellow",
  "purple",
  "orange",
  "pink",
  "brown",
  "black",
  "white",
  "light",
  "dark",
  "bright",
  "muted",
  "pastel",
  "vibrant",
  "warm",
  "cool",
  "spring",
  "summer",
  "autumn",
  "winter",
  "sunset",
  "sunrise",
  "ocean",
  "sky",
  "forest",
  "desert",
  "mountain",
  "beach",
  "flower",
  "flowers",
  "nature",
  "natural",
  "art",
  "artistic",
  "modern",
  "classic",
  "vintage",
  "retro",
  "minimal",
  "minimalist",
  "bold",
  "soft",
  "gentle",
  "strong",
];

// Validate if prompt contains only allowed words
function isValidPrompt(prompt: string): { isValid: boolean; message?: string } {
  const words = prompt.toLowerCase().trim().split(/\s+/);

  // Check if all words are in the allowed list
  const invalidWords = words.filter((word) => !ALLOWED_WORDS.includes(word));

  if (invalidWords.length > 0) {
    return {
      isValid: false,
      message: `Invalid words found: ${invalidWords.join(
        ", "
      )}. Please use only color-related terms.`,
    };
  }

  // Check if prompt contains at least one color-related word
  const hasColorWord = words.some(
    (word) =>
      word.includes("color") ||
      word.includes("colour") ||
      [
        "red",
        "blue",
        "green",
        "yellow",
        "purple",
        "orange",
        "pink",
        "brown",
        "black",
        "white",
      ].includes(word)
  );

  if (!hasColorWord) {
    return {
      isValid: false,
      message: "Prompt must include at least one color-related term.",
    };
  }

  return { isValid: true };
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

    // Validate prompt content
    const promptValidation = isValidPrompt(prompt);
    if (!promptValidation.isValid) {
      return new NextResponse(
        JSON.stringify({
          error: "Invalid prompt",
          message: promptValidation.message,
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

    // Initialize the Gemini AI client
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new NextResponse(
        JSON.stringify({ error: "API key not configured" }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash-thinking-exp-01-21",
    });

    // Use a more specific prompt template
    const result = await model.generateContent(
      `Generate a list of hex color codes that represent colors commonly associated with "${prompt}". 
      The colors should be harmonious and aesthetically pleasing.
      Format the response as a JSON array of hex codes. For example: ["#FF0000", "#00FF00"].
      Generate between 4-8 colors.
      Only respond with the JSON array, no other text.`
    );

    const response = result.response;
    const text = response.text();

    const sanitizedText = text.replace(/```json\n/, "").replace(/\n```/, "");

    const colorArray = JSON.parse(sanitizedText);
    if (
      Array.isArray(colorArray) &&
      colorArray.every(
        (color) => typeof color === "string" && /^#[0-9A-Fa-f]{6}$/.test(color)
      )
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
