# Dependency & Setup Guide

This file explains, in detail, how to get Neurix AI running locally and what
every dependency in `package.json` actually does. If you're new to the
project (or reviewing it for the first time), start here — the README
explains *what* the app does; this explains *how the pieces get installed
and wired together*.

---

## 44.1 Prerequisites

- **Node.js** — version 20 or later is recommended. This project was built
  and tested against a recent Node release; anything reasonably current will
  work, since nothing here depends on cutting-edge Node-specific APIs (the
  app mostly uses the standard `fetch`/`Request`/`Response` Web APIs, which
  are global in modern Node). Check your version with:
  ```bash
  node -v
  ```
- **npm** — ships with Node. `package-lock.json` is committed, so `npm
  install` (not `yarn`/`pnpm`) is the supported path for a reproducible
  install. You *can* use another package manager, but you'd want to
  regenerate its lockfile yourself.
- **Git** — to clone the repository.
- **An OpenRouter account and API key** — sign up and create a key at
  <https://openrouter.ai/keys>. OpenRouter's free tier is enough to run this
  project; see [§44.6](#446-environment-setup) for picking a model and
  [§44.7](#447-common-problems) for rate-limit specifics.

## 44.2 Create / Clone the Project

```bash
git clone <your-repo-url>
cd neurix-ai
```

(If you received this project as a zip rather than a git repo, just extract
it and `cd` into the folder instead.)

## 44.3 Install Dependencies

```bash
npm install
```

This reads `package.json` and `package-lock.json` and installs exactly what's
listed below — nothing is required that isn't actually imported somewhere in
the codebase.

## 44.4 Dependency-by-Dependency Explanation

### Runtime dependencies

| Package | Why it exists | Where it's used | Required? | If removed |
|---|---|---|---|---|
| **next** | The framework: React Server/Client Components, the Route Handler that hosts `/api/chat`, dev server, and the production build/bundler. | Everywhere — `app/`, the build scripts. | Yes | The app doesn't exist without it; there's no routing, no server, no build. |
| **react** / **react-dom** | The UI library Next.js is built on. | Every component. | Yes | Same as above. |
| **zod** | Schema validation for both the incoming API request and the outgoing OpenRouter response. | `lib/validation.ts`, `lib/ai.ts`, `app/api/chat/route.ts`. | Yes | You'd be back to hand-written `if` checks and unsafe type assertions on untrusted input — exactly what this project uses Zod to avoid. |
| **react-markdown** | Renders the AI's Markdown-formatted responses (headings, lists, links, tables, code fences) as real HTML instead of showing raw asterisks and backticks. | `components/MessageBubble.tsx`. | No, but close to it | AI responses would render as literal Markdown syntax — technically fine, meaningfully worse UX. |
| **remark-gfm** | A plugin for `react-markdown` adding GitHub-Flavored Markdown: tables, strikethrough, autolinks. | Passed into `<ReactMarkdown remarkPlugins={[remarkGfm]}>` in `MessageBubble.tsx`. | No | Plain Markdown still renders; tables and a few GFM extras stop working. |
| **lucide-react** | Icon set (send, copy, sun/moon, sparkles, etc.). Used instead of an emoji/Unicode glyph for the brand mark so it renders identically across platforms. | Every component with an icon. | No | You'd need to swap every icon for something else — SVGs, another icon set, or Unicode glyphs. |
| **clsx** | Conditionally joins class name strings. | `lib/utils.ts` (`cn()`), used by nearly every component. | No, but structural | `cn()` is used throughout for conditional styling; removing it means rewriting every conditional class expression by hand. |
| **tailwind-merge** | Resolves conflicting Tailwind classes (e.g. a component's default `px-4` vs. a caller passing `px-2`) so the *last* one wins predictably. | Also inside `cn()` in `lib/utils.ts`. | No, but structural | Passing a conflicting `className` prop to `Button` or similar could silently apply the wrong style instead of overriding it. |
| **@fontsource-variable/space-grotesk** | Self-hosts the Space Grotesk variable font (used for the wordmark and headings only) as an npm package, so the font ships from `node_modules` at build time instead of being fetched from Google Fonts at runtime. | Imported once, in `app/globals.css`. | No | Headings fall back to the system sans-serif stack — everything still works, it just loses the specific display typeface. |

### Dev dependencies

| Package | Why it exists | Required? | If removed |
|---|---|---|---|
| **typescript** | Type-checking. Pinned to the 5.9.x line deliberately — see the callout below. | Yes, for `npm run build` to type-check | `next build` would skip type-checking; bugs that TypeScript would've caught ship silently. |
| **@types/node**, **@types/react**, **@types/react-dom** | Type definitions for Node globals (`process.env`) and React/ReactDOM, so TypeScript understands their APIs. | Yes | Constant `any`-typed globals and lost autocomplete/type safety. |
| **tailwindcss** + **@tailwindcss/postcss** | Tailwind v4's engine and its PostCSS plugin. v4 is CSS-first — there's no `tailwind.config.ts` in this project; the whole design system (colors, fonts, motion, dark mode) lives in `app/globals.css` via `@theme` and CSS custom properties. | Yes, for any styling to compile | No Tailwind utility classes would generate any CSS at all. |
| **postcss** | The CSS transform pipeline Tailwind's plugin runs on top of. | Yes | Required by `@tailwindcss/postcss`. |
| **eslint** + **eslint-config-next** | Lints the codebase against Next.js's recommended rules (Core Web Vitals + TypeScript-aware rules). | No, but recommended | `npm run lint` stops working; nothing else breaks. |

#### A callout on the TypeScript version

At the time this was built, `npm view typescript version` returned a `7.x`
release — TypeScript's newer native-compiler line. This project deliberately
pins to the latest **5.9.x** instead. Next.js 16 doesn't require TypeScript
7 (no `typescript` entry in its `peerDependencies`), and 5.9.x is a far
better-understood, more conservative choice for a project meant to be easy
to read and reason about. If you want to try the newer major, it's a
one-line bump in `package.json` — just re-run `npm run build` afterward to
confirm nothing regressed.

#### A callout on ESLint

Similarly, `eslint` is pinned to the latest **9.x** rather than the newest
`10.x`. This wasn't a stability preference — it's a real, verified bug: at
build time, `eslint-config-next@16`'s bundled `eslint-plugin-react` calls an
internal ESLint context method (`getFilename`) that ESLint 10 removed,
which throws immediately on `npm run lint`. ESLint 9.x doesn't have this
problem and satisfies `eslint-config-next`'s own peer dependency range. If a
future `eslint-config-next` release fixes this upstream, ESLint 10 should be
safe to adopt.

## 44.5 Development Commands

Only commands that actually exist in `package.json`:

```bash
npm run dev     # Start the dev server at http://localhost:3000, with hot reload
npm run build   # Type-check and produce a production build
npm run start   # Serve the production build (run `build` first)
npm run lint    # Run ESLint
```

## 44.6 Environment Setup

Copy the example file and fill it in:

```bash
cp .env.example .env.local
```

`.env.local` is gitignored — it will never be committed. Two variables are
required:

```env
OPENROUTER_API_KEY=sk-or-v1-...
OPENROUTER_MODEL=anthropic/claude-3.5-sonnet
```

**Getting a key:** create one at <https://openrouter.ai/keys>. Keys start
with `sk-or-v1-`.

**Choosing a model:** this project intentionally does not hardcode a
"recommended" model — see [§13 of the README](./README.md#13-openrouter-integration)
for why. In short: OpenRouter's catalog (especially which models are
currently free) changes frequently enough that a specific ID suggested today
could be gone or repriced by the time you read this. Instead:

1. Go to <https://openrouter.ai/models>.
2. Optionally filter by "Free" if you want to test at no cost.
3. Copy the model's ID string — it looks like `provider-slug/model-slug`,
   optionally with a `:free` suffix (e.g. `meta-llama/llama-3.3-70b-instruct:free`).
4. Paste it as `OPENROUTER_MODEL`.

Any chat-completion-capable model on OpenRouter works — Neurix AI doesn't
depend on any model-specific features.

## 44.7 Common Problems

- **"Missing OPENROUTER_API_KEY" / "Missing OPENROUTER_MODEL" errors in
  the chat UI.** `.env.local` isn't set up, is missing a value, or you're
  running `npm run dev`/`npm run start` from a different terminal session
  than the one where you set the variables. Double check the file is named
  exactly `.env.local` (not `.env.local.txt` or `.env`) and sits at the
  project root.
- **`Error: Cannot find module 'next'` or similar.** `npm install` wasn't
  run, or was run in the wrong directory. Confirm you're in the folder that
  contains `package.json`.
- **Node version errors during install.** Update Node — see
  [§44.1](#441-prerequisites).
- **Port 3000 already in use.** Something else is already running there.
  Either stop it, or run `PORT=3001 npm run dev` to use a different port.
- **`npm run build` fails with a TypeScript error.** Read the error — it
  will point to a specific file and line. This project builds cleanly as
  shipped; a build failure means something was edited since. `npx tsc
  --noEmit` gives the same errors without a full build, if you want a
  faster inner loop while fixing them.
- **The AI request fails immediately with a generic error.** Most likely
  causes, in order of likelihood: (1) the model ID in `OPENROUTER_MODEL`
  is misspelled or no longer exists — recheck it against
  <https://openrouter.ai/models>; (2) your OpenRouter account has no credit
  and the chosen model isn't a free one; (3) you've hit OpenRouter's rate
  limit (see below); (4) a genuine network issue between your server and
  OpenRouter.
- **Rate limited ("Too many requests right now").** OpenRouter enforces
  **20 requests/minute** on every account, **50 requests/day** on accounts
  with no credit purchased, and **1,000 requests/day** once you've bought at
  least $10 in credits (this raised limit persists even if your balance
  later drops). If you're testing heavily against a free model, you're
  likely to hit the daily cap before the per-minute one.
- **Invalid OpenRouter model / "model not found"-style upstream error.**
  The model ID was renamed, deprecated, or requires a payment method on
  file that isn't set up. Re-check the exact ID at
  <https://openrouter.ai/models> — IDs are case-sensitive and easy to
  mistype.

## 44.8 Production Build

```bash
npm run build
npm run start
```

`next build` type-checks the entire project (the build fails on any
TypeScript error) and produces an optimized production build; `next start`
serves it.

## 44.9 Dependency Philosophy

Neurix AI intentionally uses a small, mostly-necessary dependency set,
because it's a portfolio project meant to be read end-to-end, not a
production platform meant to scale. Every dependency in the table above
earns its place by doing something this specific app actually needs — there
is no state-management library (React's built-in `useState` is enough for
one component's worth of state), no data-fetching library (one `fetch` call
doesn't need one), no component library beyond a single hand-rolled `Button`
primitive, no testing framework (see the README's Testing section for what
was verified and how), and no syntax-highlighting library for code blocks
(a clean monospace block covers what this project needs without the extra
weight). If you find yourself wanting to add a dependency to this project,
the right first question is the same one this list was built around: what
does this app specifically need that it doesn't already have?
