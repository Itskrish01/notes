# AI Provider System

This project uses a scalable AI provider system that allows you to easily switch between OpenAI and Google Gemini APIs.

## Environment Variables

Add the following environment variables to your `.env` file:

```env
# AI Provider Configuration
# Choose your AI provider: "openai", "gemini", or "groq"
AI_PROVIDER=openai

# OpenAI Configuration (required if using OpenAI)
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini  # Optional, defaults to gpt-4o-mini

# Gemini Configuration (required if using Gemini)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash-thinking-exp-01-21  # Optional, defaults to gemini-2.0-flash-thinking-exp-01-21

# Groq Configuration (required if using Groq)
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile  # Optional, defaults to llama-3.3-70b-versatile
```

## Switching Between Providers

To switch between providers, simply change the `AI_PROVIDER` environment variable:

```env
# Use OpenAI
AI_PROVIDER=openai

# OR use Gemini
AI_PROVIDER=gemini

# OR use Groq (fastest, open-source models)
AI_PROVIDER=groq
```

Make sure you have the corresponding API key set for the provider you choose.

## Supported Models

### OpenAI Models
- `gpt-4o-mini` (default, recommended for cost-effectiveness)
- `gpt-4o`
- `gpt-4-turbo`
- `gpt-4`
- `gpt-3.5-turbo`

### Gemini Models
- `gemini-2.0-flash-thinking-exp-01-21` (default)
- `gemini-1.5-pro`
- `gemini-1.5-flash`

### Groq Models (Fastest Inference!)
- `llama-3.3-70b-versatile` (default, recommended - latest Llama model)
- `llama-3.1-70b-versatile`
- `llama-3.1-8b-instant` (ultra-fast for simple tasks)
- `mixtral-8x7b-32768` (great for long context)
- `gemma2-9b-it` (Google's open model)

## Architecture

The AI provider system is located in `src/lib/ai/` and consists of:

- **`types.ts`**: TypeScript interfaces and types for AI providers
- **`factory.ts`**: Factory pattern implementation for creating AI providers
- **`providers/openai-provider.ts`**: OpenAI implementation
- **`providers/gemini-provider.ts`**: Gemini implementation
- **`index.ts`**: Central export point

### Usage in API Routes

All AI routes (`/api/ai`, `/api/color-ai`, `/api/fake-chat-ai`) automatically use the configured provider:

```typescript
import { AIProviderFactory, processModelResponse } from "@/lib/ai";

// Create provider based on environment config
const aiProvider = AIProviderFactory.createProvider();

// Generate content
const result = await aiProvider.generateContent(prompt);
const text = result.text;

// Process and return
return NextResponse.json({
  result: processModelResponse(text)
});
```

## Why Choose Groq?

**Groq** offers the **fastest inference speeds** in the industry thanks to their custom LPU (Language Processing Unit) hardware:

- ⚡ **Ultra-fast**: Up to 10x faster than traditional GPU inference
- 💰 **Cost-effective**: Competitive pricing with generous free tier
- 🔓 **Open models**: Access to Llama 3.3, Mixtral, and other open-source models
- 🎯 **Low latency**: Perfect for real-time applications

## Adding New Providers

To add a new AI provider (e.g., Anthropic Claude):

1. Create a new provider class in `src/lib/ai/providers/`:
```typescript
// claude-provider.ts
import { IAIProvider, AIResponse } from "../types";

export class ClaudeProvider implements IAIProvider {
  // Implement the interface methods
}
```

2. Update the factory in `src/lib/ai/factory.ts`:
```typescript
export type AIProvider = "openai" | "gemini" | "groq" | "claude";

// Add case in createProvider method
case "claude":
  return new ClaudeProvider(apiKey, model);
```

3. Update environment variable handling in the factory's `getApiKey` method.

## Cost Optimization

### OpenAI
- **`gpt-4o-mini`**: Most cost-effective, recommended for most use cases
- **`gpt-4o`**: More capable but more expensive

### Gemini
- **`gemini-1.5-flash`**: Faster and cheaper
- **`gemini-1.5-pro`**: More capable for complex tasks

### Groq
- **`llama-3.1-8b-instant`**: Fastest, great for simple tasks
- **`llama-3.3-70b-versatile`**: Best balance of speed and capability
- **Free tier**: Very generous, great for development and testing

## Troubleshooting

### "API key not configured" error
Make sure you have set the correct API key for your chosen provider in `.env`:
- For OpenAI: `OPENAI_API_KEY`
- For Gemini: `GEMINI_API_KEY`
- For Groq: `GROQ_API_KEY`

### "AI provider not configured" error
Set the `AI_PROVIDER` environment variable to `"openai"`, `"gemini"`, or `"groq"`.

### Rate limiting
All providers have rate limits. If you hit them:
- For OpenAI: Check your account limits at platform.openai.com
- For Gemini: Check Google AI Studio for your quota
- For Groq: Check console.groq.com for your usage and limits

## Credits System

The main AI route (`/api/ai`) uses a credits system:
- Each AI operation costs 1 credit
- New users start with 50 credits
- Credits are tracked in the database per user
- When credits run out, users need to purchase more
