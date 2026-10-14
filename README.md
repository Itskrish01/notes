# Notes AI

A warm, fast notebook with an AI co-writer: a paper-warm canvas, white hairline
cards, one blue for actions, and a Notion-style editor with `/` commands. Built with
**Next.js 15**, **Firebase** (Auth + Firestore + Analytics), **Tiptap 3** and **Groq**.

## Features

- **Firebase Auth**: Google and email/password, password reset, account deletion.
- **Realtime, offline-first Firestore**: notes stream in live, render instantly from
  the IndexedDB cache, and edits made offline sync on reconnect.
- **Autosaving editor**: `/` slash commands, page properties, headings, checklists, quotes, highlight, links,
  syntax-highlighted code, KaTeX math (`$$x^2$$` inline, `$$$…$$$` block), and a selection bubble menu.
- **AI co-writer** (⌘J): improve, fix grammar, summarize, expand, continue writing,
  change tone, translate (25 languages), key points, titles, tone analysis and custom prompts.
  Results are previewed first; you then choose Replace, Insert or Discard, and Undo still works.
- **Organisation**: tags, favorites, archive, published view, search, sort,
  grid and list layouts, and a ⌘K command palette (Alt+N creates a new note).
- **Publishing**: a public link per note at `/n/[id]` with SEO metadata and reader reactions.
- **Credits**: 50 free AI credits per account; optional PayPal top-ups.
- **Export**: single notes as Markdown/Text/HTML, or everything as Markdown/JSON.
- **Light and dark themes**.

## Getting started

```bash
npm install
cp .env.example .env.local   # add GROQ_API_KEY (or OPENAI_API_KEY / GEMINI_API_KEY)
npm run dev
```

### One-time Firebase setup (project `notes-ai-11980`)

1. **Authentication → Sign-in method**: enable **Google** and **Email/Password**.
   Optionally enable **Anonymous** so logged-out readers can react to public notes.
2. **Authentication → Settings → Authorized domains**: add your production domain.
3. **Firestore Database**: create the database (production mode).
4. Deploy the security rules:
   ```bash
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules,firestore:indexes
   ```

### Google sign-in on your domain (recommended)

By default the Google popup runs on `notes-ai-11980.firebaseapp.com`. Browsers that
block third-party storage (Safari, Brave, incognito, strict tracking protection) can
block or break that popup. The app proxies `/__/auth/*` to Firebase (see
`next.config.ts`), so you can serve sign-in from your own domain instead:

1. Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client IDs →
   **Web client (auto created by Google Service)** → *Authorized redirect URIs* → add
   `https://n0tez.vercel.app/__/auth/handler` (your production domain).
2. In Vercel set `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=n0tez.vercel.app` and redeploy.

If a popup is still blocked, the app automatically falls back to a full-page redirect.

The web config lives in `src/lib/firebase/config.ts`. It can be overridden with
`NEXT_PUBLIC_FIREBASE_*` env vars.

### Data model

| Path | Contents |
| --- | --- |
| `notes/{id}` | `userId, title, content (HTML), excerpt, wordCount, tagIds[], isFavorite, isArchived, isPublic, authorName, createdAt, updatedAt` |
| `notes/{id}/reactions/{uid}` | `type: like \| dislike` |
| `users/{uid}` | profile (`name, email, photoURL`) |
| `users/{uid}/tags/{id}` | `name` |
| `users/{uid}/payments/{orderId}` | server-written purchase records |
| `credits/{uid}` | `amount`. Users can only spend credits one at a time; only the server can add them. |

### AI and credits

The AI runs on **Groq** by default (`AI_PROVIDER=groq`, `GROQ_API_KEY`, optional
`GROQ_MODEL`, default `llama-3.3-70b-versatile`). If the configured model is
retired, the provider falls back to other Groq models automatically. OpenAI and
Gemini still work by changing `AI_PROVIDER`. The same provider powers
`/api/ai` and the external `/api/color-ai`, `/api/fake-chat-ai` and `/api/desi-gpt-ai` endpoints.


`/api/ai` verifies the caller's Firebase ID token with Google's public keys, then
spends one credit through the Firestore REST API *as that user*, so the
security rules enforce the balance. No service account is needed.

### Selling credits (optional)

Credits are sold with the **PayPal Web SDK v6** (`@paypal/paypal-js/sdk-v6`): each pack
shows an official `<paypal-button>`, checkout opens in a PayPal popup/modal, and the
order is captured server-side and credited idempotently via the Firebase Admin SDK.

Set these in Vercel:

| Variable | Notes |
| --- | --- |
| `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET` | From developer.paypal.com → Apps & Credentials (Live or Sandbox tab) |
| `PAYPAL_ENV` | `sandbox` for test credentials; defaults to live in production |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | Service-account JSON (raw or base64) — lets the server add purchased credits |

You can't pay with the same PayPal account that receives the money — test with a
different account (or a sandbox Personal account).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
