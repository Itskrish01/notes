// Shared between client and server — keep free of server-only imports.
export const AI_ACTIONS = [
  "generateTitle",
  "rephraseContent",
  "fixGrammarAndSpelling",
  "summarizeContent",
  "expandContent",
  "continueWriting",
  "changeTone",
  "translateContent",
  "extractKeyPoints",
  "analyzeSentiment",
  "customPrompt",
] as const;

export type AIAction = (typeof AI_ACTIONS)[number];

export const TONES = ["professional", "friendly", "confident", "casual", "concise"] as const;
export type Tone = (typeof TONES)[number];

export const LANGUAGES = [
  "English", "Spanish", "French", "German", "Italian", "Portuguese", "Dutch",
  "Swedish", "Norwegian", "Danish", "Finnish", "Polish", "Czech", "Romanian",
  "Hungarian", "Greek", "Bulgarian", "Croatian", "Russian", "Turkish", "Arabic",
  "Hindi", "Japanese", "Chinese", "Korean",
] as const;

export const CUSTOM_PROMPT_WORD_LIMIT = 50;
export const MAX_AI_INPUT_CHARS = 40_000;
