import { LANGUAGES, TONES, type AIAction } from "./actions";

const HTML_RULES = `Return clean HTML only (p, h1-h3, ul, ol, li, strong, em, u, s, mark, code, pre, blockquote, a, hr).
Never use Markdown. Never wrap the answer in code fences. Do not add any preamble or explanation.`;

export class PromptError extends Error {}

export function buildPrompt(
  action: AIAction,
  content: string,
  params: { targetLanguage?: string; tone?: string; userPrompt?: string; title?: string }
): string {
  const ctx = params.title ? `The note is titled "${params.title}".\n` : "";
  switch (action) {
    case "generateTitle":
      return `Write a specific, engaging title (3–8 words) for the note below.
Respond with ONLY the title as plain text — no quotes, no punctuation at the end, no HTML.

NOTE:
${content}`;

    case "rephraseContent":
      return `${ctx}Rewrite the content below so it reads clearly and naturally. Keep the meaning, structure, tone and all formatting, but improve the wording and flow.
${HTML_RULES}

CONTENT:
${content}`;

    case "fixGrammarAndSpelling":
      return `Fix grammar, spelling and punctuation in the content below. Change nothing else — keep wording, meaning, structure and formatting identical wherever it is already correct.
${HTML_RULES}

CONTENT:
${content}`;

    case "summarizeContent":
      return `${ctx}Summarize the content below in roughly a third of its length. Lead with a one-sentence overview, then the essential points. Preserve important names, numbers and decisions.
${HTML_RULES}

CONTENT:
${content}`;

    case "expandContent":
      return `${ctx}Expand the content below to about twice its length with relevant detail, examples and context. Keep the author's voice, intent and formatting.
${HTML_RULES}

CONTENT:
${content}`;

    case "continueWriting":
      return `${ctx}Continue writing from where the content below ends. Write 1–3 paragraphs that follow naturally in the same voice, style and format. Output ONLY the new continuation, not the original text.
${HTML_RULES}

CONTENT:
${content}`;

    case "changeTone": {
      const tone = TONES.find((t) => t === params.tone);
      if (!tone) throw new PromptError("Pick a tone.");
      return `Rewrite the content below in a ${tone} tone. Keep the meaning and formatting.
${HTML_RULES}

CONTENT:
${content}`;
    }

    case "translateContent": {
      const lang = LANGUAGES.find((l) => l.toLowerCase() === String(params.targetLanguage ?? "").toLowerCase());
      if (!lang) throw new PromptError("Pick a language to translate into.");
      return `Translate the content below into ${lang}. Preserve all HTML structure and formatting, and keep code, URLs and LaTeX untouched.
${HTML_RULES}

CONTENT:
${content}`;
    }

    case "extractKeyPoints":
      return `${ctx}Extract the 3–7 most important takeaways from the content below as a concise bulleted list.
Respond with a single <ul> of <li> items.
${HTML_RULES}

CONTENT:
${content}`;

    case "analyzeSentiment":
      return `Analyze the sentiment of the content below. Respond with ONLY minified JSON, no code fences, in exactly this shape:
{"sentiment":"positive|negative|neutral|mixed","tone":"2-4 word description","indicators":["short quoted phrase", "..."],"summary":"one sentence"}

CONTENT:
${content}`;

    case "customPrompt": {
      const ask = (params.userPrompt ?? "").trim();
      if (!ask) throw new PromptError("Write an instruction for the AI.");
      return `You are an expert writing assistant working inside a notes app.
Instruction from the author: ${ask}

Apply the instruction to the content below (if the content is empty, write new content that satisfies the instruction).
If the instruction includes maths, write LaTeX inside <span data-type="inline-math" data-latex="..."></span>.
${HTML_RULES}

CONTENT:
${content || "(empty)"}`;
    }
  }
}
