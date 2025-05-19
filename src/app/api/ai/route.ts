import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// Rate limiter configuration
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute in milliseconds
const MAX_REQUESTS_PER_WINDOW = 10; // Maximum requests per minute

// In-memory store for rate limiting
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// Rate limiter middleware
function rateLimiter(userId: string): { success: boolean; message?: string } {
  const now = Date.now();
  const userLimit = rateLimitStore.get(userId);

  if (!userLimit || now > userLimit.resetTime) {
    // First request or window expired
    rateLimitStore.set(userId, {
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

// We would use the Google Generative AI SDK here
// import { GoogleGenerativeAI } from "@google/generative-ai";

// Token limit constant
const TOKEN_LIMIT = 1000000;

// Helper function to process the model response
function processModelResponse(response: any): string {
  return response
    .text()
    .trim()
    .replace(/```(?:html|[a-z]*)?|```/g, "");
  // Preserve mathematical expressions rather than trying to convert them
  // This allows client-side math rendering libraries to handle them properly
}

// This is a simplified mock implementation since we don't have the actual Gemini API key
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Apply rate limiting
    const rateLimitResult = rateLimiter(session.user.id);
    if (!rateLimitResult.success) {
      return new NextResponse(
        JSON.stringify({ error: rateLimitResult.message }),
        { status: 429 }
      );
    }

    const requestData = await req.json();
    const { action, content } = requestData;

    if (!action || (!content && action !== "customPrompt")) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    // Initialize the Gemini AI client
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new NextResponse("API key not configured", { status: 500 });
    }

    // Check if user has available credits
    const userCredits = await prisma.credits.findUnique({
      where: {
        userId: session.user.id,
      },
    });

    // If no credits record exists, create one with default 50 credits
    if (!userCredits) {
      await prisma.credits.create({
        data: {
          userId: session.user.id,
          amount: 50,
        },
      });
    } else if (userCredits.amount <= 0) {
      return new NextResponse(
        JSON.stringify({
          error: "No credits available",
          message:
            "You have run out of credits. Please purchase more to continue using AI features.",
        }),
        {
          status: 403,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Deduct 1 credit for the AI operation
    await prisma.credits.upsert({
      where: {
        userId: session.user.id,
      },
      update: {
        amount: {
          decrement: 1,
        },
        lastUpdated: new Date(),
      },
      create: {
        userId: session.user.id,
        amount: 49, // 50 default - 1 for this operation
      },
    });

    // Revalidate dashboard to update UI with new credit count
    revalidatePath("/dashboard");

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash-thinking-exp-01-21",
    });

    let prompt = "";
    let result;

    switch (action) {
      case "generateTitle":
        prompt = `Generate a concise, engaging title for the following content. 
        Make it descriptive and catchy, between 3-8 words.
        Respond with ONLY the title, nothing else.
        
        CONTENT:
        ${content}`;

        result = await model.generateContent(prompt);
        return NextResponse.json({
          result: processModelResponse(result.response),
        });

      case "rephraseContent":
        prompt = `Rephrase the following content in a clear, professional manner while preserving all HTML formatting.
        Maintain the same structure, meaning, and tone but use different wording.
        Preserve ALL HTML tags exactly as they appear in the original.
        If there are lists, headings, or formatted elements, keep them intact.
        Your response should ONLY include the rephrased content with HTML tags preserved.
        
        CONTENT:
        ${content}`;

        result = await model.generateContent(prompt);
        return NextResponse.json({
          result: processModelResponse(result.response),
        });

      case "summarizeContent":
        prompt = `Summarize the following content into a concise version that captures the main points.
        Keep the summary to about 1/3 of the original length.
        Preserve any HTML formatting if present.
        Focus on the most important information and key takeaways.
        
        CONTENT:
        ${content}`;

        result = await model.generateContent(prompt);
        return NextResponse.json({
          result: processModelResponse(result.response),
        });

      case "expandContent":
        prompt = `Expand and enrich the following content with additional relevant details, examples, or context.
        Make the content approximately twice as long while maintaining the original tone and style.
        Keep the same focus and intent of the original content.
        Preserve any HTML formatting if present.
        
        CONTENT:
        ${content}`;

        result = await model.generateContent(prompt);
        return NextResponse.json({
          result: processModelResponse(result.response),
        });

      case "translateContent":
        const { targetLanguage } = requestData;
        if (!targetLanguage) {
          return new NextResponse("Target language is required", {
            status: 400,
          });
        }

        prompt = `Translate the following content into ${targetLanguage} while preserving all HTML formatting.
        Maintain the same tone and style as much as possible.
        Preserve ALL HTML tags exactly as they appear in the original.
        
        CONTENT:
        ${content}`;

        result = await model.generateContent(prompt);
        return NextResponse.json({
          result: processModelResponse(result.response),
        });

      case "analyzeSentiment":
        prompt = `Analyze the sentiment of the following content.
        Provide a brief analysis including:
        - Overall sentiment (positive, negative, or neutral)
        - Emotional tone (e.g., enthusiastic, angry, professional, etc.)
        - Key emotional indicators from the text
        Format the response as JSON with the following structure:
        {
          "sentiment": "positive|negative|neutral",
          "tone": "description of tone",
          "indicators": ["key phrase 1", "key phrase 2"],
          "summary": "brief one-sentence summary of sentiment analysis"
        }
        
        CONTENT:
        ${content}`;

        result = await model.generateContent(prompt);
        return NextResponse.json({
          result: processModelResponse(result.response),
        });

      case "extractKeyPoints":
        prompt = `Extract the most important key points from the following content.
        Format the response as a bulleted list of 3-7 key points.
        Keep each point concise and focused on the core ideas.
        Use HTML formatting for the list (<ul> and <li> tags).
        
        CONTENT:
        ${content}`;

        result = await model.generateContent(prompt);
        return NextResponse.json({
          result: processModelResponse(result.response),
        });

      case "fixGrammarAndSpelling":
        prompt = `Fix any grammar, spelling, and punctuation errors in the following content.
        Preserve the original meaning, style, and formatting completely.
        Only make corrections to errors - do not rewrite or rephrase the content otherwise.
        Preserve ALL HTML formatting if present.
        
        CONTENT:
        ${content}`;

        result = await model.generateContent(prompt);
        return NextResponse.json({
          result: processModelResponse(result.response),
        });

      case "customPrompt":
        const { userPrompt } = requestData;
        if (!userPrompt) {
          return new NextResponse("Custom prompt is required", {
            status: 400,
          });
        }

        // Count words in user prompt
        const wordCount = userPrompt.trim().split(/\s+/).length;
        if (wordCount > 50) {
          return new NextResponse(
            JSON.stringify({
              error: "Word limit exceeded",
              message: "Custom prompts must be 50 words or less.",
              currentWordCount: wordCount,
            }),
            {
              status: 400,
              headers: { "Content-Type": "application/json" },
            }
          );
        }

        prompt = `${userPrompt}
        
        CONTENT:
        ${content}
        
        IMPORTANT: Format your response in HTML, not Markdown. Preserve all HTML formatting from the original content.
        If there are mathematical expressions, ensure they are properly formatted in HTML using appropriate tags.
        Never use Markdown formatting in your response.`;

        result = await model.generateContent(prompt);
        return NextResponse.json({
          result: processModelResponse(result.response),
        });

      default:
        return new NextResponse("Invalid action", { status: 400 });
    }
  } catch (error) {
    console.error("[AI_ERROR]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
