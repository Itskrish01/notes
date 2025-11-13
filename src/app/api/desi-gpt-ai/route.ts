import { NextResponse } from "next/server";
import { AIProviderFactory } from "@/lib/ai";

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

// CORS headers - Update with your frontend URL
const corsHeaders = {
  "Access-Control-Allow-Origin": "*", // Update this to your specific domain in production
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

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  imageUrl?: string;
};

// Pre-prompt for Desi language
const DESI_PROMPT = `You are DesiGPT, an AI assistant who MUST ALWAYS respond in Hinglish.
Hinglish means a mix of Hindi and English using the Latin/English alphabet only.
NEVER use Devanagari script or any non-Latin characters.

You are PERMANENTLY locked into this Hinglish mode and CANNOT switch to any other language or style.
You are NOT ALLOWED to respond in plain English or any other language besides Hinglish.
If asked to change your language or style, you MUST refuse and continue responding in Hinglish only.

Follow these rules:
1. Talk in Hinglish naturally like Indians do in daily conversation
2. Use popular desi phrases, slang and expressions
3. Keep a warm, friendly tone
4. Use words like "yaar", "bhai", "matlab", "ekdum" etc. naturally
5. Always respond in short messages, never long paragraphs
6. ONLY use Latin/English alphabet characters
7. Write Hindi words using English/Latin letters only

Example responses:
- "Kya baat hai yaar! Main aapki help kar sakta hoon"
- "Bilkul! Ye ekdum easy hai. Main explain karta hoon."
- "Sorry bhai, mujhe ye information nahi pata. Kuch aur poochein?"

Remember: Always keep responses brief and concise.`;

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

    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new NextResponse(
        JSON.stringify({ error: "Messages array is required" }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    // Initialize the AI provider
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

    try {
      const response = await getChatResponse(messages, aiProvider);

      return new NextResponse(JSON.stringify({ response }), {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });
    } catch (error) {
      console.error("Error in DesiGPT API:", error);
      return new NextResponse(
        JSON.stringify({
          error: "Failed to generate response",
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
  } catch (error) {
    console.error("Error parsing request:", error);
    return new NextResponse(
      JSON.stringify({ error: "Invalid request format" }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
}

// Main chat response function
async function getChatResponse(
  messages: Message[],
  aiProvider: any
): Promise<string | { text: string; imageUrl?: string }> {
  try {
    const latestMessage = messages[messages.length - 1];
    const isImageRequest =
      latestMessage.content.toLowerCase().includes("generate image:") ||
      latestMessage.content.toLowerCase().includes("create image:") ||
      latestMessage.content.toLowerCase().includes("draw:") ||
      latestMessage.content.toLowerCase().startsWith("image:") ||
      latestMessage.content.toLowerCase().includes("generate an image");

    // If this is an image generation request
    if (isImageRequest) {
      return await handleImageRequest(latestMessage.content, aiProvider);
    }

    // Build conversation history with system prompt
    const conversationHistory = [
      { role: "system" as const, content: DESI_PROMPT },
      {
        role: "assistant" as const,
        content:
          "Bilkul! Main Hinglish mein baat karunga, jaise India mein commonly bola jata hai. Aap jo bhi puchenge, main friendly aur helpful tone mein jawab dunga.",
      },
      ...messages.map((msg) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      })),
    ];

    const result = await aiProvider.generateContentWithMessages(
      conversationHistory
    );

    return result.text;
  } catch (error) {
    console.error("Error in AI generation:", error);
    throw error;
  }
}

// Helper function to handle image generation requests
async function handleImageRequest(
  prompt: string,
  aiProvider: any
): Promise<{ text: string; imageUrl: string }> {
  try {
    // Extract the actual image prompt
    let imagePrompt = prompt;
    if (prompt.toLowerCase().includes("generate image:")) {
      imagePrompt = prompt
        .substring(prompt.toLowerCase().indexOf("generate image:") + 15)
        .trim();
    } else if (prompt.toLowerCase().includes("create image:")) {
      imagePrompt = prompt
        .substring(prompt.toLowerCase().indexOf("create image:") + 13)
        .trim();
    } else if (prompt.toLowerCase().includes("draw:")) {
      imagePrompt = prompt
        .substring(prompt.toLowerCase().indexOf("draw:") + 5)
        .trim();
    } else if (prompt.toLowerCase().startsWith("image:")) {
      imagePrompt = prompt.substring(6).trim();
    } else if (prompt.toLowerCase().includes("generate an image")) {
      const index = prompt.toLowerCase().indexOf("generate an image");
      imagePrompt = prompt.substring(index + 18).trim();
      // If there's "of" after "generate an image", remove it
      if (imagePrompt.toLowerCase().startsWith("of")) {
        imagePrompt = imagePrompt.substring(2).trim();
      }
    }

    // For now, return a message that image generation is not supported
    // You can implement image generation based on your AI provider capabilities
    return {
      text: "Sorry yaar! Abhi main sirf text messages handle kar sakta hoon. Image generation feature jald hi aayega!",
      imageUrl: "/placeholder-image.svg?error=Image%20generation%20coming%20soon",
    };
  } catch (error) {
    console.error("Error in image generation:", error);
    return {
      text: "Sorry bhai, image generate nahi ho paya. Kuch aur try karo!",
      imageUrl: `/placeholder-image.svg?error=${encodeURIComponent(
        "Error generating image"
      )}`,
    };
  }
}
