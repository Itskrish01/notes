import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { GoogleGenerativeAI } from "@google/generative-ai";

// We would use the Google Generative AI SDK here
// import { GoogleGenerativeAI } from "@google/generative-ai";

// This is a simplified mock implementation since we don't have the actual Gemini API key
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { action, content } = await req.json();

    if (!action || !content) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    // Initialize the Gemini AI client
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new NextResponse("API key not configured", { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash-thinking-exp-01-21",
    });

    let prompt = "";

    if (action === "generateTitle") {
      prompt = `Generate a concise, engaging title for the following content. 
      Make it descriptive and catchy, between 3-8 words.
      Respond with ONLY the title, nothing else.
      
      CONTENT:
      ${content}`;

      const generateResult = await model.generateContent(prompt);
      const titleText = generateResult.response.text().trim();
      return NextResponse.json({ result: titleText });
    } else if (action === "rephraseContent") {
      prompt = `Rephrase the following content in a clear, professional manner while preserving all HTML formatting.
      Maintain the same structure, meaning, and tone but use different wording.
      Preserve ALL HTML tags exactly as they appear in the original.
      If there are lists, headings, or formatted elements, keep them intact.
      Your response should ONLY include the rephrased content with HTML tags preserved.
      
      CONTENT:
      ${content}`;

      const generateResult = await model.generateContent(prompt);
      const rephrasedText = generateResult.response.text().trim();
      return NextResponse.json({ result: rephrasedText });
    } else {
      return new NextResponse("Invalid action", { status: 400 });
    }
  } catch (error) {
    console.error("[AI_ERROR]", error);
    return new NextResponse("Internal error", { status: 500 });
  }
}
