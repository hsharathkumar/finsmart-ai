# FinSmart AI — Project Instructions (`GEMINI.md`)

## Project Overview
FinSmart AI is a mobile-first, Gemini 2026-styled Personal Finance Copilot PWA built with Next.js App Router, React 19, TypeScript, Tailwind CSS, and `@google/genai` (`gemini-2.5-flash`) paired with a 100% deterministic client/server financial calculation engine.

## Gemini 2026 Design System & Color Tokens
All UI surfaces strictly follow the light-first Gemini 2026 palette (never override to dark mode via `prefers-color-scheme: dark`):
- **Primary Canvas**: `#FFFFFF`
- **Elevated Surfaces / Inputs / Cards**: `#F0F4F9`
- **Hover / Active Pill Highlights**: `#E9EEF6`
- **Primary Text**: `#1F1F1F`
- **Secondary / Supporting Text**: `#444746`
- **Gemini Blue Accent**: `#0B57D0`

## Mobile-First PWA Rules
- **Dynamic Viewport Height**: Root workspace containers MUST use `100dvh` (`min-h-[100dvh] h-[100dvh]`), never `100vh`, so mobile browser address bars and virtual keyboards never clip the prompt bar.
- **No iOS / Android Auto-Zoom**: Every `<input>`, `<select>`, and `<textarea>` MUST use `text-base` (`16px` minimum font size).
- **Touch Target Ergonomics**: Every interactive button, toggle row, chip, and form control MUST have `min-h-[44px]` (and `min-w-[44px]` for icon-only buttons).
- **Safe-Area Insets**: Top header applies `pt-[env(safe-area-inset-top)]` and the floating bottom prompt bar applies `pb-[env(safe-area-inset-bottom)]` for notched devices (`viewportFit: "cover"`).
- **PWA Manifest & Icons**: Served via `public/manifest.json` (`display: "standalone"`, `theme_color: "#FFFFFF"`, `background_color: "#FFFFFF"`) and `public/icon.svg`.

## Security & Secret Hygiene
- **`GEMINI_API_KEY` is strictly server-only**: Read `process.env.GEMINI_API_KEY` exclusively inside `app/api/chat/route.ts` (never in `"use client"` components, never prefixed with `NEXT_PUBLIC_`).
- **Deterministic Grounding & Offline Resilience**: All numerical outputs are computed deterministically by `lib/financeMath.ts`. If `GEMINI_API_KEY` is absent or the Gemini API call fails, `app/api/chat/route.ts` seamlessly returns `generateFallbackReply(message, financialSnapshot)` with HTTP `200` so the copilot never breaks offline or without a key.
- **Strict TypeScript**: Keep `npx tsc --noEmit` clean across all modules; avoid `any`.
