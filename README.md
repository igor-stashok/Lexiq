# Lexiq

English-learning web app built with **Next.js**, **TypeScript**, and **Tailwind CSS**.

It runs **locally without a database or auth**: word history and per-word chats are stored in the browser's `localStorage`.

## Status & AI-Assisted Workflow

This prototype was built and iterated on using AI coding tools (**Claude Code**, **Cursor**, and **ChatGPT**).

- **No bundled API keys:** the repository is published as code only. The UI loads out of the box, while `/api/*` routes expect either an Anthropic API key in `.env.local` or a local Ollama instance (without one, API calls return an authentication error).
- **Recent updates:**
  - Added `.env.example` template with required variable names.
  - Added dark-mode focus styling fix (`dark:focus:bg-neutral-950`) in `components/GrammarCheck.tsx` so the textarea stays readable on focus.
  - Added unit tests with Vitest alongside Ollama health-check support.

## Run it

```bash
npm install

# 1. Create local env file from the template
cp .env.example .env.local
#    Then edit .env.local and add your real ANTHROPIC_API_KEY (or switch to Ollama below)

# 2. Start the dev server (frontend + API together)
npm run dev
```

Open `http://localhost:3000` (dictionary) or `http://localhost:3000/grammar` (grammar checker).

> The `/api/*` routes call the configured LLM backend, so word lookups, breakdown, chat, phrase of the day, and grammar checks require either `ANTHROPIC_API_KEY` or a running local Ollama setup.

## Switching to a local model (Qwen 3.5 via Ollama)

Every route calls `complete()` in `lib/llm.ts`, so switching model backends is a config change without editing route handlers.

```bash
# 1. Pull a local model
ollama pull qwen3.5:9b

# 2. Set in .env.local:
LLM_PROVIDER=ollama
# OLLAMA_MODEL=qwen3.5:9b   (default)

# 3. Restart `npm run dev`
```

Set `LLM_PROVIDER=anthropic` (the default) to switch back to the Anthropic cloud API. On the local path, thinking is disabled and JSON mode is forced for structured endpoints (see `completeOllama` in `lib/llm.ts`).

## Tests

The project includes **Vitest** (`vitest.config.mjs`). Note that `vitest.config.mjs` currently targets `lib/**/*.test.ts`, so run tests via `npx vitest run` (or check `package.json` for scripts); `tests/text.test.ts` lives outside `lib/` and may require updating `include` in `vitest.config.mjs` if you want it included in the default run.

## Project structure

```text
app/
  layout.tsx                 Root layout: fonts, <SiteHeader/>, theme, metadata
  page.tsx                   "/"        — dictionary + sentence breakdown + chat
  grammar/page.tsx           "/grammar" — grammar checker
  globals.css                Tailwind entry + dark-mode variant
  api/
    lookup/route.ts          POST /api/lookup    — word definition
    breakdown/route.ts       POST /api/breakdown — sentence analysis
    chat/route.ts            POST /api/chat      — "ask about this word"
    grammar/route.ts         POST /api/grammar   — gentle correction
    potd/route.ts            POST /api/potd      — phrase of the day
    health/ollama/route.ts   Ollama health check route handler
components/
  SiteHeader.tsx             Nav + theme toggle (Client Component)
  SentenceBreakdown.tsx      Tabs for a broken-down sentence
  GrammarCheck.tsx           Grammar form + results
lib/
  llm.ts                     Model provider layer — Anthropic OR local Ollama
  llm.test.ts                Unit tests for LLM provider logic
  ollama-health.test.ts      Unit tests for Ollama health check logic
  api.ts                     Typed fetch helpers for the Route Handlers
  text.ts                    Text helper utilities
  tts.ts                     Browser text-to-speech
  types.ts                   Shared TypeScript types
tests/
  text.test.ts               Tests for text utilities
.env.example                 Template environment variables (no real keys)
.gitignore                   Git ignore rules
eslint.config.mjs            ESLint configuration
next-env.d.ts                Next.js generated TypeScript declarations
next.config.ts               Next.js configuration
package.json                 Dependencies and scripts
package-lock.json            Locked dependency tree
postcss.config.mjs           PostCSS configuration
tsconfig.json                TypeScript configuration
vitest.config.mjs            Vitest configuration
README.md                    Project documentation
```

## Architecture highlights

| Concept | Where it lives |
|---|---|
| App Router & file-based routing | `app/page.tsx`, `app/grammar/page.tsx` |
| Root layout & `<Link>` navigation | `app/layout.tsx`, `components/SiteHeader.tsx` |
| Route Handlers (API layer) | `app/api/*/route.ts` |
| Server vs Client Components | Interactive parts use `"use client"`; `app/grammar/page.tsx` wraps `<GrammarCheck />` |
| `next/font` | `Inter` loaded in `app/layout.tsx` |
| Tailwind CSS & dark mode | Utility classes + `app/globals.css` |
| Server-side env vars | `ANTHROPIC_API_KEY`, `LLM_PROVIDER`, `OLLAMA_MODEL` read in server code |
| Metadata | `metadata` exports in `app/layout.tsx` and `app/grammar/page.tsx` |
