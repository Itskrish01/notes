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
  "Access-Control-Allow-Origin": "https://ai-chat-generator.netlify.app", // Adjust based on your needs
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
    const { prompt, contactName, existingMessagesCount, messageCount, style } = await req.json();

    if (!prompt) {
      return new NextResponse(JSON.stringify({ error: "Prompt is required" }), {
        status: 400,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });
    }

    // Validate messageCount if provided
    const requestedMessageCount = messageCount || 10; // Default to 10 messages
    if (requestedMessageCount < 3 || requestedMessageCount > 20) {
      return new NextResponse(
        JSON.stringify({
          error: "Invalid message count",
          message: "Message count must be between 3 and 20",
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

    // Validate style if provided
    const allowedStyles = ["friendly", "professional", "genz", "formal", "casual", "elderly", "hinglish"];
    const requestedStyle = style || "friendly"; // Default to friendly
    if (!allowedStyles.includes(requestedStyle.toLowerCase())) {
      return new NextResponse(
        JSON.stringify({
          error: "Invalid style",
          message: `Style must be one of: ${allowedStyles.join(", ")}`,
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

    if (promptLength > 200) {
      return new NextResponse(
        JSON.stringify({
          error: "Prompt too long",
          message: "Prompt must not exceed 200 characters",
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

  const systemPrompt = `You are a creative assistant that generates realistic WhatsApp chat conversations. 

Generate a conversation based on the user's prompt. The conversation should feel natural, authentic, and match the described scenario.

IMPORTANT: Return ONLY a valid JSON object, nothing else. No markdown, no explanations, no additional text.

Follow these guidelines:
1. Use natural language typical of WhatsApp chats matching the specified style
2. Include realistic typos, emojis, and internet slang when appropriate for the style
3. Make conversations feel organic with realistic timing between messages
4. Include varied message lengths based on the style
5. Use appropriate read statuses: "sent" (single tick), "delivered" (double grey), "read" (double blue)
6. Vary the conversation flow naturally

Participant mapping (STRICT):
- The contact is the RECEIVER in this conversation.
- Messages with "senderType": "sent" are from YOU (the user) and appear on the right.
- Messages with "senderType": "received" are from the CONTACT and appear on the left.
- Do NOT include speaker names like "You:" or "<name>:" in the text. Only the raw message content goes in "text".

Style Guidelines:
- "friendly": Warm, casual tone with emojis, moderate slang, balanced message lengths
- "professional": Formal language, proper grammar, minimal emojis, clear and concise
- "genz": Heavy slang, lots of emojis, abbreviations (fr, ngl, tbh), very casual, short bursts
- "formal": Very proper, no slang, no emojis, complete sentences, longer messages
- "casual": Relaxed, everyday language, some emojis, varied lengths, natural flow
- "elderly": Simple language, minimal slang, few emojis, longer more thoughtful messages, proper punctuation
- "hinglish": Mix of Hindi and English, Indian slang (yaar, bhai, kya, haan, nahi, arre), Devanagari script mixed with English, lots of emojis, very expressive and dramatic

Response Format (return ONLY this JSON structure):
{
  "messages": [
    {
      "text": "The message content",
      "timestamp": "ISO 8601 timestamp (e.g., 2025-10-30T14:30:00.000Z)",
      "senderType": "sent" or "received",
      "readStatus": "sent" | "delivered" | "read" (only for sent messages)
    }
  ]
}

Rules:
- "senderType": "sent" means YOU sent it (appears on right, green bubble)
- "senderType": "received" means CONTACT sent it (appears on left, dark grey bubble)
- Only messages with "senderType": "sent" should have a "readStatus"
- Generate exactly the requested number of messages
- Make timestamps realistic (spread over minutes or hours)
- Earlier messages should have earlier timestamps`;

  const userPrompt = `Generate a WhatsApp conversation: ${prompt}

Contact name (RECEIVER): ${contactName || "Friend"}
Number of messages to generate: ${requestedMessageCount}
Conversation style: ${requestedStyle}
Context: ${existingMessagesCount && existingMessagesCount > 0 ? `There are already ${existingMessagesCount} messages in the chat.` : "This is a new chat."}

IMPORTANT: 
- Generate exactly ${requestedMessageCount} messages, no more, no less
- Match the "${requestedStyle}" style precisely in tone, language, emoji usage, and message length
- Make the conversation feel authentic to the specified style
- All messages with "senderType": "received" MUST be from ${contactName || "Friend"} (the contact/receiver).
- All messages with "senderType": "sent" are from You (the user).
- Do NOT prefix messages with speaker names in the text.

Return ONLY valid JSON with the specified format.`;

    const result = await model.generateContent(systemPrompt + "\n\n" + userPrompt);
    const response = result.response;
    const text = response.text();

    // Remove markdown code blocks if present
    const sanitizedText = text.replace(/```json\n/, "").replace(/\n```/, "").trim();

    const generatedData = JSON.parse(sanitizedText);
    
    // Validate the response structure
    if (!generatedData.messages || !Array.isArray(generatedData.messages)) {
      throw new Error("Invalid response format from AI");
    }

    // Validate each message structure
    for (const message of generatedData.messages) {
      if (
        !message.text ||
        !message.timestamp ||
        !message.senderType ||
        (message.senderType !== "sent" && message.senderType !== "received")
      ) {
        throw new Error("Invalid message format in AI response");
      }
    }

    return NextResponse.json(
      generatedData,
      {
        headers: corsHeaders,
      }
    );
  } catch (error) {
    console.error("[CHAT_AI_ERROR]", error);
    return new NextResponse(
      JSON.stringify({
        error: "Failed to generate chat",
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
