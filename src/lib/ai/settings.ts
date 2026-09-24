import type { AIAction } from "./actions";
import type { GenerateOptions } from "./types";

export const WRITING_SYSTEM_PROMPT = `You are the writing assistant built into Notes AI, a note-taking app.
You edit and generate note content for the author.
Rules:
- Follow the task exactly and return only the requested output — no greetings, explanations, labels or notes about what you changed.
- Unless told otherwise, output clean HTML using only: p, h1, h2, h3, ul, ol, li, strong, em, u, s, mark, code, pre, blockquote, a, hr, br.
- Never use Markdown syntax and never wrap output in code fences.
- Keep the author's language unless asked to translate, and preserve their facts, names and numbers.`;

/** Per-action generation settings tuned for Llama 3.3 on Groq (fine for other providers too). */
export const ACTION_SETTINGS: Record<AIAction, GenerateOptions> = {
  generateTitle: { temperature: 0.7, maxTokens: 60 },
  rephraseContent: { temperature: 0.5 },
  fixGrammarAndSpelling: { temperature: 0.1 },
  summarizeContent: { temperature: 0.3 },
  expandContent: { temperature: 0.7 },
  continueWriting: { temperature: 0.8, maxTokens: 1200 },
  changeTone: { temperature: 0.5 },
  translateContent: { temperature: 0.2 },
  extractKeyPoints: { temperature: 0.3, maxTokens: 1200 },
  analyzeSentiment: { temperature: 0.2, maxTokens: 500, json: true },
  customPrompt: { temperature: 0.6 },
};
