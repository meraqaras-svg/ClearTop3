# ClearTop3

**From messy head to today’s top three.**  
A local-first, bilingual (**English & Turkish**) voice-to-action web app inspired by Linear, Things 3, and Apple Reminders. Dump unstructured thoughts by voice or text and get only today’s **Top 3** actions, **Quick Wins (<5 min)**, and a **Parking Lot**.

> **Preview Placeholder**  
> _Add a screenshot or short GIF of the Light/Dark workspace and 25-min inline focus timer here (`./docs/preview.gif`)._

---

## Why ClearTop3?

Most task managers turn into infinite backlogs. ClearTop3 is built for the moment your head is overloaded:

- **Voice or Text Capture**: Prominent Web Speech API microphone (`en-US` and `tr-TR`) with live interim transcripts and a clean auto-resizing text fallback (`⌘/Ctrl + Enter` to clarify).
- **One-Click Demo Mode**: Realistic English and Turkish messy brain-dump samples built in — test the full flow immediately with zero API key or microphone.
- **Strict Prioritization (Gemini API)**: Uses the official `@google/genai` Interactions API (`gemini-4-hydrogen`, `store: false`, structured JSON schema) to return:
  - `top_3` — strictly capped at 3 highest-leverage tasks (`title`, `estimate_min`, `reason`)
  - `quick_wins` — actions strictly under 5 minutes (`title`, `estimate_min`)
  - `parking_lot` — deferred items (`title`, `suggested_when`)
  - `focus_tip` — one calm, practical sentence on where to start
- **Deterministic Offline Fallback**: Works even without a Gemini API key or network access using a local heuristic parser.
- **Tactile Execution**: Smooth check-off animations, inline task editing, one-click moves between buckets (auto-swapping when Top 3 is full), and an isolated 25-minute inline focus timer next to any task.
- **Local-First & Privacy-First**: Zero accounts, zero backend. Sessions, daily history, preferences, and streak count stay in your browser’s `localStorage`.

---

## Architecture

```text
cleartop3/
├── src/
│   ├── components/
│   │   ├── Header.tsx           # Brand mark, streak pill, EN/TR switch, theme, drawers
│   │   ├── CaptureComposer.tsx  # Voice + text brain-dump input, Try Demo, ⌘↵ submit
│   │   ├── TaskBoard.tsx        # Top 3, Quick Wins, Parking Lot + isolated focus timer
│   │   ├── TaskRow.tsx          # Memoized tactile row (checkbox, inline edit, move, timer)
│   │   ├── HistoryDrawer.tsx    # Daily session archive & streak stats
│   │   └── SettingsModal.tsx    # Optional local Gemini API key, theme, language
│   ├── hooks/
│   │   ├── useSpeechCapture.ts  # Web Speech API (en-US / tr-TR) with graceful errors
│   │   └── useFocusTimer.ts     # Drift-free 25-min timer with gentle Web Audio chime
│   ├── services/
│   │   ├── geminiService.ts     # @google/genai Interactions API + structured JSON schema
│   │   └── demoSamples.ts       # Bilingual realistic brain-dump samples
│   ├── lib/
│   │   ├── sanitize.ts          # Input & AI output sanitization and bounds clamping
│   │   ├── schema.ts            # Strict JSON extraction, validation & local fallback parser
│   │   ├── taskState.ts         # Pure immutable transitions (max-3 Top 3 invariant)
│   │   └── storage.ts           # Versioned localStorage repository & streak calculator
│   ├── i18n/copy.ts             # Idiomatic English & Turkish UI copy
│   └── types/domain.ts          # Strict TypeScript domain models
```

---

## Local Setup

### Prerequisites
- Node.js 20+ and npm

### Install & Run

```bash
npm install
cp .env.example .env
npm run dev
```

Open the local URL shown by Vite (typically `http://localhost:5173`).

### API Key Handling (Security & Privacy)
- **Zero-key experience**: Leave `VITE_GEMINI_API_KEY` empty to use **Try Demo** or the built-in local heuristic parser immediately.
- **BYOK in the browser**: Open **Settings** in the app and paste your Gemini API key. It is stored only in your browser’s `localStorage` and sent directly to Google’s Gemini API with `store: false`.
- **Environment variable (dev)**: Optionally set `VITE_GEMINI_API_KEY` in `.env` (already listed in `.gitignore` — never commit real keys).
- **Production note**: For a multi-user public deployment where you fund API usage, route Gemini requests through a lightweight serverless proxy rather than embedding a shared key in client bundles.

---

## Scripts

```bash
npm run dev        # Start Vite dev server
npm run test       # Run Vitest unit & integration test suite
npm run typecheck  # Strict TypeScript check (tsc --noEmit)
npm run lint       # ESLint check
npm run build      # Typecheck + production Vite bundle
```

---

## Tech Stack

- **React 19** + **TypeScript (strict)** + **Vite**
- **Tailwind CSS v4** (custom light/dark surfaces, tabular monospace metrics)
- **@google/genai** (Interactions API, structured JSON output, `store: false`)
- **Web Speech API** (`en-US` / `tr-TR`)
- **Vitest** + **React Testing Library**
