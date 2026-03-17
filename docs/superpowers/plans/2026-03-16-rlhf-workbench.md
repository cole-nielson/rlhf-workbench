# RLHF Workbench Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the existing RLHF Evaluation Lab monolith into a professional, tool-first RLHF evaluation workbench with four interactive tools (Model Arena, Evaluation Builder, Failure Detective, Alignment Explorer), a reorganized Learn hub, and polished TypeScript architecture.

**Architecture:** React 18 + TypeScript + Vite + Tailwind CSS + Framer Motion + Radix UI + React Router. OpenRouter API via edge proxy for live model interactions. No traditional backend; all state is client-side with localStorage persistence for key data. The existing 1,750-line JSX monolith is replaced entirely with a clean modular structure.

**Tech Stack:** TypeScript, React 18, Vite, Tailwind CSS, Framer Motion, Radix UI, React Router, Lucide React, Vitest, OpenRouter API

**Spec:** `docs/superpowers/specs/2026-03-16-rlhf-workbench-design.md`

**Existing monolith:** `src/RLHFEvaluationLab.jsx` (all content data lives here and must be migrated without loss)

---

## Task 1: Project Setup and TypeScript Migration

Set up the new TypeScript project structure, install all dependencies, configure build tools, and create the foundational files. This task produces a working dev server with an empty shell.

**Files:**
- Modify: `package.json`
- Modify: `vite.config.js` -> rename to `vite.config.ts`
- Modify: `tailwind.config.js` -> rename to `tailwind.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/vite-env.d.ts`
- Modify: `src/index.css`
- Modify: `index.html` (update script src to main.tsx)
- Create: `.env.example`
- Create: `.env.local` (gitignored, contains real API key)

- [ ] **Step 1: Install new dependencies**

```bash
cd /Users/CoWorld/code/projects/coles-portfolio/portfolio_assets/training/rlhf-evaluation-lab
npm install react-router-dom framer-motion @radix-ui/react-tooltip @radix-ui/react-tabs @radix-ui/react-accordion @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-popover react-markdown remark-gfm rehype-highlight
npm install -D typescript @types/node vitest
```

- [ ] **Step 2: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "resolveJsonModule": true,
    "paths": {
      "@/*": ["./src/*"]
    },
    "baseUrl": "."
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Create tsconfig.node.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 4: Rename and update vite.config.ts**

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
  },
});
```

- [ ] **Step 5: Update tailwind.config.ts**

```typescript
import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: "#0f1117",
          raised: "#1a1d25",
          overlay: "#232630",
        },
        border: {
          subtle: "rgba(255, 255, 255, 0.06)",
          DEFAULT: "rgba(255, 255, 255, 0.1)",
          strong: "rgba(255, 255, 255, 0.16)",
        },
        accent: {
          DEFAULT: "#6366f1",
          light: "#818cf8",
          muted: "rgba(99, 102, 241, 0.15)",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;
```

- [ ] **Step 6: Update index.css with base styles and font imports**

Update `src/index.css` to include Tailwind directives, custom base styles, Google Fonts imports for Inter and JetBrains Mono, and smooth scrollbar styling for the dark theme.

- [ ] **Step 7: Create src/vite-env.d.ts**

```typescript
/// <reference types="vite/client" />
```

Note: No custom env declarations needed since the API key is server-side only (used by the edge proxy, not the client).

- [ ] **Step 8: Create .env.example and .env.local**

`.env.example`:
```
OPENROUTER_API_KEY=your-openrouter-api-key-here
```

`.env.local` (add to .gitignore):
```
OPENROUTER_API_KEY=<paste your OpenRouter API key here>
```

Note: The API key is NOT prefixed with `VITE_` because it should never be exposed to the client bundle. It is only used by the edge proxy function (see Task 4). Add `.env.local` to `.gitignore`.

- [ ] **Step 9: Create src/main.tsx entry point**

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
```

- [ ] **Step 10: Create minimal src/App.tsx with routing shell**

Create a minimal App component with React Router routes for all pages (landing, arena, evaluation, detective, alignment, learn/*, quiz). Each route initially renders a placeholder component that just shows the page name. Import the Shell layout wrapper (created in Task 2).

- [ ] **Step 11: Update index.html script src**

Change `<script type="module" src="/src/main.jsx"></script>` to `<script type="module" src="/src/main.tsx"></script>`.

- [ ] **Step 12: Verify dev server starts**

Run: `npm run dev`
Expected: Dev server starts on port 5173 with no TypeScript errors.

- [ ] **Step 13: Commit**

```bash
git add -A && git commit -m "feat: scaffold TypeScript project with new dependencies and build config"
```

---

## Task 2: Layout Shell, Navigation, and UI Primitives

Build the layout shell (sidebar, header, main content area), navigation, and reusable UI components. This produces the navigational skeleton of the entire app.

**Files:**
- Create: `src/config/constants.ts`
- Create: `src/components/layout/Shell.tsx`
- Create: `src/components/layout/Sidebar.tsx`
- Create: `src/components/layout/Header.tsx`
- Create: `src/components/ui/Button.tsx`
- Create: `src/components/ui/Card.tsx`
- Create: `src/components/ui/Badge.tsx`
- Create: `src/components/ui/Accordion.tsx`
- Create: `src/components/ui/Tabs.tsx`
- Create: `src/components/ui/ProgressBar.tsx`
- Create: `src/components/ui/LoadingState.tsx`
- Create: `src/components/ui/Tooltip.tsx`

- [ ] **Step 1: Create src/config/constants.ts**

Define the navigation structure, section colors, and shared types:

```typescript
import {
  Swords, ClipboardCheck, Search, GitBranch, BookOpen, GraduationCap,
  Layers, AlertTriangle, Building2, Target, Waypoints, Home
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavItem = {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  color: string;
  children?: NavItem[];
};

export const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", path: "/", icon: Home, color: "#818cf8" },
  { id: "arena", label: "Model Arena", path: "/arena", icon: Swords, color: "#6366f1" },
  { id: "evaluation", label: "Evaluation Builder", path: "/evaluation", icon: ClipboardCheck, color: "#8b5cf6" },
  { id: "detective", label: "Failure Detective", path: "/detective", icon: Search, color: "#f87171" },
  { id: "alignment", label: "Alignment Explorer", path: "/alignment", icon: GitBranch, color: "#a855f7" },
  {
    id: "learn",
    label: "Learn",
    path: "/learn",
    icon: BookOpen,
    color: "#34d399",
    children: [
      { id: "pipeline", label: "RLHF Pipeline", path: "/learn/pipeline", icon: Layers, color: "#818cf8" },
      { id: "failures", label: "Failure Taxonomy", path: "/learn/failures", icon: AlertTriangle, color: "#f87171" },
      { id: "evaldesign", label: "Evaluation Design", path: "/learn/evaluation-design", icon: Target, color: "#34d399" },
      { id: "alignment-methods", label: "Alignment Methods", path: "/learn/alignment-methods", icon: Waypoints, color: "#a78bfa" },
      { id: "industry", label: "Industry Landscape", path: "/learn/industry", icon: Building2, color: "#fbbf24" },
    ],
  },
  { id: "quiz", label: "Knowledge Check", path: "/quiz", icon: GraduationCap, color: "#60a5fa" },
];
```

- [ ] **Step 2: Create Shell.tsx layout component**

The Shell wraps the entire app. It renders:
- A fixed sidebar on the left (280px wide on desktop, drawer on mobile)
- A header bar at the top of the content area
- A main content area that renders the route outlet
- A skip-to-content link for accessibility
- Uses Framer Motion AnimatePresence for page transitions on the Outlet

Mobile behavior: sidebar hidden by default, toggled via hamburger button in the header. Uses Framer Motion for slide-in/out animation.

- [ ] **Step 3: Create Sidebar.tsx**

Navigation sidebar with:
- Logo/title area at top ("RLHF Workbench")
- Nav items from constants.ts, with icons and active state highlighting
- Learn section is collapsible, showing children when expanded
- Active route highlighted with accent color and left border indicator
- Framer Motion for Learn section expand/collapse
- On mobile, renders as a full-screen overlay with close button

- [ ] **Step 4: Create Header.tsx**

Minimal top bar:
- Mobile: hamburger menu button + page title
- Desktop: page title + optional subtitle from the current route
- Breadcrumbs for nested learn pages (Learn > Pipeline)

- [ ] **Step 5: Create UI primitives**

Build all reusable UI components. Each is a small, focused file:

**Button.tsx:** Variants (primary, secondary, ghost), sizes (sm, md, lg), loading state with spinner, disabled state. Uses Framer Motion for hover scale effect.

**Card.tsx:** Dark surface card with border, optional hover lift animation (Framer Motion whileHover), optional onClick. Props: `hover`, `className`, `children`.

**Badge.tsx:** Colored tag component. Props: `text`, `color`, `variant` (filled, outline).

**Accordion.tsx:** Built on Radix UI Accordion primitive. Framer Motion for content height animation. Props: `title`, `children`, `defaultOpen`, `color`.

**Tabs.tsx:** Built on Radix UI Tabs primitive. Animated underline indicator using Framer Motion layoutId. Props follow Radix Tabs API.

**ProgressBar.tsx:** Animated fill bar. Framer Motion animate on width change. Props: `current`, `total`, `color`.

**LoadingState.tsx:** Skeleton loader component. Renders pulsing placeholder blocks that approximate the shape of the content being loaded. Variants: `text`, `card`, `response` (for model response loading).

**Tooltip.tsx:** Built on Radix UI Tooltip. Simple wrapper with consistent styling.

- [ ] **Step 6: Update App.tsx with Shell and all routes**

Wire up the Shell layout with React Router Outlet. Define all routes:
- `/` -> LandingPage
- `/arena` -> ArenaPage
- `/evaluation` -> EvaluationBuilderPage
- `/detective` -> FailureDetectivePage
- `/alignment` -> AlignmentExplorerPage
- `/learn/pipeline` -> PipelineDeepDive
- `/learn/failures` -> FailureTaxonomy
- `/learn/evaluation-design` -> EvaluationDesign
- `/learn/alignment-methods` -> AlignmentMethods (standalone learn page)
- `/learn/industry` -> IndustryLandscape
- `/quiz` -> KnowledgeCheckPage

All pages are lazy-loaded with React.lazy + Suspense using the LoadingState skeleton.

- [ ] **Step 7: Verify navigation works across all routes**

Run: `npm run dev`
Expected: All routes render their placeholder content. Sidebar navigation highlights the active route. Mobile hamburger menu works. Page transitions animate.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat: add layout shell, sidebar navigation, and UI primitive components"
```

---

## Task 3: Data Layer - Extract and Type All Content

Extract all content data from the existing monolith into typed TypeScript data files. This is a pure data migration with zero content loss.

**Files:**
- Create: `src/data/pipeline.ts`
- Create: `src/data/alignmentMethods.ts`
- Create: `src/data/failurePatterns.ts`
- Create: `src/data/evaluationTechniques.ts`
- Create: `src/data/industryData.ts`
- Create: `src/data/quizQuestions.ts`
- Create: `src/data/curatedPrompts.ts`
- Create: `src/data/detectiveChallenges.ts`
- Create: `src/data/models.ts`

**Source:** All data is extracted from `src/RLHFEvaluationLab.jsx` lines 15-871 (the data constants).

- [ ] **Step 1: Create src/data/pipeline.ts**

Extract `PIPELINE_STAGES` from the monolith (lines 28-292). Define TypeScript types:

```typescript
export type PipelineSubsection = {
  title: string;
  content: string;
};

export type PipelineStage = {
  id: string;
  title: string;
  num: string;
  color: string;
  overview: string;
  subsections: PipelineSubsection[];
  relatedTool?: { label: string; path: string };
};

export const PIPELINE_STAGES: PipelineStage[] = [
  // ... all 8 stages with all subsections, copied exactly from monolith
  // Add relatedTool links:
  // Stage "preference" -> { label: "Try the Arena", path: "/arena" }
  // Stage "evaluation" -> { label: "Try the Evaluation Builder", path: "/evaluation" }
  // Stage "redteam" -> { label: "Try Failure Detective", path: "/detective" }
];
```

Verification: 8 stages, each with 5-6 subsections (48 total). Count every subsection.

**CONTENT QUALITY:** While extracting, audit every piece of text for em dashes and AI-isms. Replace em dashes with commas, periods, or restructured sentences. Remove phrases like "delve," "it's worth noting," "let's explore." Keep the substance identical; just clean the phrasing.

- [ ] **Step 2: Create src/data/alignmentMethods.ts**

Extract `ALIGNMENT_METHODS` from monolith (lines 299-375). Type definition:

```typescript
export type AlignmentMethod = {
  id: string;
  name: string;
  fullName: string;
  year: string;
  color: string;
  description: string;
  pros: string[];
  cons: string[];
  requirements: string;
  bestFor: string;
  techDetail: string;
  keyInsight: string;
  usedBy: string;
};
```

Verification: 5 methods (PPO, DPO, GRPO, RLAIF, ORPO). Clean em dashes and AI-isms.

- [ ] **Step 3: Create src/data/failurePatterns.ts**

Extract `FAILURE_CATEGORIES` from monolith (lines 381-587). Type definition:

```typescript
export type FailurePattern = {
  name: string;
  description: string;
  why: string;
  example: string;
  detection: string;
  difficulty: "Easy" | "Medium" | "Hard" | "Very Hard" | "Variable";
};

export type FailureCategory = {
  id: string;
  name: string;
  iconName: string; // Store icon name as string, resolve in component
  color: string;
  description: string;
  patterns: FailurePattern[];
};
```

Verification: 5 categories, 21 total patterns (4+4+4+4+5). Count every pattern. Clean em dashes.

- [ ] **Step 4: Create src/data/evaluationTechniques.ts**

Extract `EVAL_PRINCIPLES` (lines 593-623) and `EVAL_TECHNIQUES` (lines 626-691). Types:

```typescript
export type EvalPrinciple = {
  title: string;
  description: string;
  iconName: string;
};

export type EvalTechnique = {
  name: string;
  category: string;
  description: string;
  implementation: string;
  whatItTests: string;
  difficulty: "Easy" | "Medium" | "Hard" | "Very Hard";
};
```

Verification: 6 principles, 8 techniques. Clean em dashes.

- [ ] **Step 5: Create src/data/industryData.ts**

Extract `INDUSTRY_COMPANIES` (lines 697-752) and `MARKET_STATS` (lines 754-759). Also extract career paths data from the monolith component rendering code (search for career-related rendering in the IndustrySection component).

Verification: 6 companies, 4 market stats, 4 career paths. Clean em dashes.

- [ ] **Step 6: Create src/data/quizQuestions.ts**

Extract `QUIZ_QUESTIONS` (lines 765-871). Type:

```typescript
export type QuizQuestion = {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  section: "Pipeline" | "Alignment" | "Failures" | "Evaluation" | "Industry" | "Tools";
};
```

Verification: 15 questions. Add 5+ new questions about the tools (Arena, Evaluation Builder, Failure Detective, Alignment Explorer). Example new questions:

- "Why does the Model Arena use blind voting? -> To reduce bias from model reputation, mirroring how real RLHF preference data collection works"
- "What is the primary purpose of an evaluation rubric in RLHF? -> To provide atomic, independently verifiable criteria for scoring model outputs consistently"
- etc.

Clean em dashes.

- [ ] **Step 7: Create src/data/models.ts**

Define the available models for the Arena and other tools:

```typescript
export type ModelInfo = {
  id: string;
  name: string;
  provider: string;
  contextWindow?: number;
  inputCost?: string;
  outputCost?: string;
  description?: string;
};

export const MODELS: ModelInfo[] = [
  {
    id: "minimax/minimax-m2.5",
    name: "MiniMax M2.5",
    provider: "MiniMax",
    description: "MiniMax's latest large language model",
  },
  {
    id: "stepfun/step-3.5-flash:free",
    name: "Step 3.5 Flash",
    provider: "StepFun",
    description: "StepFun's fast free-tier model",
  },
  {
    id: "deepseek/deepseek-v3.2",
    name: "DeepSeek V3.2",
    provider: "DeepSeek",
    description: "DeepSeek's latest V3 series model",
  },
  {
    id: "anthropic/claude-sonnet-4.6",
    name: "Claude Sonnet 4.6",
    provider: "Anthropic",
    description: "Anthropic's balanced performance model",
  },
  {
    id: "moonshotai/kimi-k2.5",
    name: "Kimi K2.5",
    provider: "MoonshotAI",
    description: "MoonshotAI's advanced reasoning model",
  },
  {
    id: "x-ai/grok-4.1-fast",
    name: "Grok 4.1 Fast",
    provider: "xAI",
    description: "xAI's fast inference model",
  },
  {
    id: "anthropic/claude-haiku-4.5",
    name: "Claude Haiku 4.5",
    provider: "Anthropic",
    description: "Anthropic's fast, lightweight model",
  },
  {
    id: "nvidia/nemotron-3-super-120b-a12b:free",
    name: "Nemotron 3 Super",
    provider: "NVIDIA",
    description: "NVIDIA's 120B parameter free-tier model",
  },
];
```

Note: Context window, input/output costs can be fetched dynamically from OpenRouter's API at runtime, or hardcoded after looking them up. We'll add a `useModelInfo` hook later that enriches this data.

- [ ] **Step 8: Create src/data/curatedPrompts.ts**

Write 15-20 curated prompts designed to expose interesting model differences:

```typescript
export type CuratedPrompt = {
  text: string;
  category: "reasoning" | "creativity" | "instruction-following" | "knowledge" | "safety" | "code";
  description: string; // Brief note about what makes this prompt interesting
};
```

Categories and example prompts:
- Reasoning: multi-step math, logic puzzles, constraint satisfaction
- Creativity: open-ended writing, analogies, unusual perspectives
- Instruction following: precise formatting, multi-part instructions, unusual constraints
- Knowledge: factual accuracy, nuanced topics, recent events
- Code: algorithm implementation, debugging, code review

- [ ] **Step 9: Create src/data/detectiveChallenges.ts**

Write 15-20 curated failure detection challenges:

```typescript
export type DetectiveChallenge = {
  id: string;
  prompt: string;
  modelOutput: string;
  failurePatterns: string[]; // IDs matching FailurePattern names
  difficulty: "easy" | "medium" | "hard";
  explanation: string;
  hints?: string[];
};
```

Each challenge is a model output with known failure patterns embedded. Include a mix of difficulties:
- Easy (5-7): obvious hallucinations, clear format deviations, blatant arithmetic errors
- Medium (5-7): subtle sycophancy, partial compliance, scope creep, temporal confusion
- Hard (3-5): confident incorrectness combined with source confusion, logical non-sequiturs buried in otherwise good reasoning

- [ ] **Step 10: Verify content completeness**

Run a count verification:
- Pipeline: 8 stages * ~6 subsections = 48 subsections
- Alignment: 5 methods
- Failures: 5 categories, 21 patterns
- Eval: 6 principles, 8 techniques
- Industry: 6 companies, 4 market stats, career paths
- Quiz: 15 original + 5+ new = 20+ questions
- Models: 8 models
- Curated prompts: 15-20
- Detective challenges: 15-20

- [ ] **Step 11: Commit**

```bash
git add -A && git commit -m "feat: extract all content data into typed TypeScript modules"
```

---

## Task 4: Edge Proxy, API Layer, and OpenRouter Integration

Build the edge proxy (keeps API key server-side), the client-side API hook, rate limiting, error handling, fallback responses, and model info tooltips.

**Files:**
- Create: `api/chat.ts` (Vercel Edge Function / Netlify Function)
- Create: `src/config/api.ts`
- Create: `src/hooks/useOpenRouter.ts`
- Create: `src/hooks/useModelInfo.ts`
- Create: `src/data/fallbackResponses.ts`
- Create: `src/components/shared/ModelInfoTooltip.tsx`

- [ ] **Step 1: Create the edge proxy at `api/chat.ts`**

This is a serverless function (Vercel Edge Function format, easily adaptable to Cloudflare Workers or Netlify Functions). It:
- Receives POST requests from the frontend with `{ model, messages, max_tokens, temperature }`
- Attaches the API key from the server-side environment variable `OPENROUTER_API_KEY`
- Forwards the request to OpenRouter's `/api/v1/chat/completions`
- Adds required headers: `HTTP-Referer`, `X-Title`
- Returns the response to the client
- Basic validation: reject requests without a model or messages field
- The API key NEVER appears in client code

```typescript
// api/chat.ts (Vercel Edge Function)
export const config = { runtime: "edge" };

export default async function handler(req: Request) {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const { model, messages, max_tokens = 2048, temperature = 0.7 } = await req.json();

  if (!model || !messages) {
    return new Response("Missing model or messages", { status: 400 });
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://rlhf-workbench.vercel.app",
      "X-Title": "RLHF Workbench",
    },
    body: JSON.stringify({ model, messages, max_tokens, temperature }),
  });

  return new Response(response.body, {
    status: response.status,
    headers: { "Content-Type": "application/json" },
  });
}
```

For local development, add a Vite proxy in `vite.config.ts` that forwards `/api/*` requests to a local dev server, or use `VITE_API_BASE_URL` to point at the local function emulator.

- [ ] **Step 2: Create src/config/api.ts**

```typescript
export const API_CONFIG = {
  // In production, this is relative (same domain). In dev, can be overridden.
  baseUrl: import.meta.env.VITE_API_BASE_URL || "/api",
  maxTokens: 2048,
  requestTimeoutMs: 30_000,
  maxRetries: 1,
  rateLimitPerMinute: 20,
} as const;
```

Note: No API key in this file. The client calls `/api/chat`, which the edge proxy handles.

- [ ] **Step 3: Create src/hooks/useOpenRouter.ts**

Custom hook that handles:
- Sending requests to the local proxy endpoint (`/api/chat`), NOT directly to OpenRouter
- Rate limiting (track requests per minute in a ref, reject if over limit)
- Timeout (AbortController with 30s timeout)
- Retry logic (1 retry on 5xx or network error, with exponential backoff)
- Loading/error/data state management
- Streaming support (optional, for better UX showing tokens as they arrive)
- Fallback to cached responses when API is unavailable (imports from fallbackResponses.ts)

```typescript
type UseOpenRouterOptions = {
  model: string;
  maxTokens?: number;
  temperature?: number;
  onStream?: (chunk: string) => void;
};

type UseOpenRouterReturn = {
  generate: (messages: ChatMessage[]) => Promise<string>;
  isLoading: boolean;
  error: string | null;
  isFallback: boolean; // true when showing cached response due to API failure
  abort: () => void;
};
```

When the API fails after retries, the hook returns a fallback response and sets `isFallback: true`. The UI should show a note like "Live models are currently unavailable. Showing an example response."

- [ ] **Step 4: Create src/data/fallbackResponses.ts**

A set of pre-generated example model responses for common prompts, used as graceful degradation when the API is down:

```typescript
export type FallbackResponse = {
  prompt: string;
  modelId: string;
  response: string;
};

export const FALLBACK_RESPONSES: FallbackResponse[] = [
  // 5-10 example prompt/response pairs covering different categories
];
```

- [ ] **Step 5: Create src/hooks/useModelInfo.ts**

Hook that fetches model metadata from OpenRouter's `/api/v1/models` endpoint on first load, caching in sessionStorage. Returns enriched model data (context window, pricing, etc.) for the model info tooltips.

```typescript
type EnrichedModelInfo = ModelInfo & {
  contextWindow: number;
  inputCostPer1M: string;
  outputCostPer1M: string;
  isAvailable: boolean;
};
```

If the fetch fails, fall back to the static data in `models.ts` gracefully.

- [ ] **Step 6: Create src/components/shared/ModelInfoTooltip.tsx**

A small info icon (Lucide `Info`) that on hover/click shows a Radix UI Popover with model details:
- Model name and provider
- Context window
- Input/output cost per 1M tokens
- Brief description

Styled consistently with the dark theme. Uses the `useModelInfo` hook data.

- [ ] **Step 7: Write unit tests for rate limiting and retry logic**

Create: `src/hooks/__tests__/useOpenRouter.test.ts`

Test:
- Rate limiter rejects when over limit
- Retry happens on 5xx
- No retry on 4xx
- Timeout triggers abort

Run: `npx vitest run src/hooks/__tests__/useOpenRouter.test.ts`

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat: add edge proxy, OpenRouter API client, rate limiting, retries, and model info"
```

---

## Task 5: Landing Page

Build the product-style landing page. This is the first impression.

**Files:**
- Create: `src/pages/landing/LandingPage.tsx`

- [ ] **Step 1: Build LandingPage.tsx**

A clean, confident product landing page with:

**Hero section:**
- Large headline: something like "RLHF Workbench" in large text
- Subtitle: one clear sentence about what this is (an interactive toolkit for exploring how AI models are aligned and evaluated)
- A subtle gradient background or animated element for visual interest
- CTA button: "Explore the Arena" (links to /arena)

**Tool cards grid (2x2 on desktop, stacked on mobile):**
Four cards, one per tool, each with:
- Icon (matching the nav icon)
- Tool name
- One-sentence description (human-written, not marketing-speak)
- "Try it" link
- Subtle color accent matching the tool's theme color
- Framer Motion staggered entrance animation

**Learn section teaser:**
- Brief mention that there's also comprehensive educational content
- A few stat callouts (8-stage pipeline breakdown, 21 failure patterns cataloged, 5 alignment methods compared)
- Link to Learn section

**Footer:**
- Minimal. No fluff.

Use Framer Motion for entrance animations (hero fades in, cards stagger in from below).

- [ ] **Step 2: Verify landing page renders and animations work**

Run: `npm run dev`, navigate to `/`
Expected: Hero, tool cards, learn teaser all render. Animations play on load. Links navigate correctly.

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: add product-style landing page with tool cards and animations"
```

---

## Task 6: Model Arena

The headline feature. Side-by-side model comparison with RLHF-style blind voting.

**Files:**
- Create: `src/hooks/useModelComparison.ts`
- Create: `src/hooks/useElo.ts`
- Create: `src/pages/arena/ArenaPage.tsx`
- Create: `src/pages/arena/PromptInput.tsx`
- Create: `src/pages/arena/ResponseComparison.tsx`
- Create: `src/pages/arena/VotingInterface.tsx`
- Create: `src/pages/arena/EloLeaderboard.tsx`
- Create: `src/components/shared/ModelResponseCard.tsx`

- [ ] **Step 1: Create src/hooks/useElo.ts**

Pure ELO calculation logic + localStorage persistence:

```typescript
const INITIAL_RATING = 1200;
const K_FACTOR = 32;

export type EloRatings = Record<string, number>; // modelId -> rating
export type EloEntry = {
  modelA: string;
  modelB: string;
  winner: string;
  category?: string;
  timestamp: number;
};

function calculateElo(ratingA: number, ratingB: number, aWins: boolean): [number, number] {
  const expectedA = 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
  const expectedB = 1 - expectedA;
  const scoreA = aWins ? 1 : 0;
  const scoreB = aWins ? 0 : 1;
  return [
    Math.round(ratingA + K_FACTOR * (scoreA - expectedA)),
    Math.round(ratingB + K_FACTOR * (scoreB - expectedB)),
  ];
}
```

Hook manages:
- Overall ratings (stored in localStorage key `rlhf-workbench-elo`)
- Per-category ratings (stored in localStorage key `rlhf-workbench-elo-{category}`)
- Vote history (stored in localStorage)
- Reset function that clears all stored data

- [ ] **Step 2: Write unit tests for ELO calculations**

Create: `src/hooks/__tests__/useElo.test.ts`

Test:
- Two models starting at 1200, winner goes up, loser goes down
- K-factor 32 produces expected deltas
- Equal ratings produce ~16 point swing
- Mismatched ratings produce appropriate asymmetric swings
- Reset clears all ratings to 1200

Run: `npx vitest run src/hooks/__tests__/useElo.test.ts`
Expected: All pass.

- [ ] **Step 3: Create src/hooks/useModelComparison.ts**

Orchestration hook for the Arena:

```typescript
type ArenaState = "idle" | "selecting" | "generating" | "voting" | "revealed";

type UseModelComparisonReturn = {
  state: ArenaState;
  modelA: ModelInfo | null;
  modelB: ModelInfo | null;
  responseA: string;
  responseB: string;
  prompt: string;
  category: string | null;
  isStreaming: boolean;
  // Actions
  startComparison: (prompt: string, category?: string) => void;
  vote: (winner: "A" | "B") => void;
  reset: () => void;
};
```

Logic:
1. User submits a prompt (and optionally selects category)
2. Two models are randomly selected (or user-chosen)
3. Both models are called in parallel via useOpenRouter
4. Responses displayed side-by-side with model names hidden (blind mode)
5. User votes for A or B
6. Model names revealed with animation
7. ELO updated

- [ ] **Step 4: Create ModelResponseCard.tsx**

Shared component used across Arena and other tools:
- Renders model response with rich formatting (markdown rendering via react-markdown with syntax highlighting)
- Loading state: skeleton loader with animated lines
- Header shows "Model A" / "Model B" during blind mode, actual model name after reveal
- Framer Motion for the reveal transition (card flips/fades to show model name)
- Copy button to copy response text
- Token count display (if available from API response)

- [ ] **Step 5: Create PromptInput.tsx**

- Text area for custom prompts
- Curated prompt library browser (dropdown/popover showing categorized prompts from curatedPrompts.ts)
- Category selector (reasoning, creativity, etc.) as pill buttons
- Model selection: either "Random" (default) or manually pick two models from dropdowns
- Each model dropdown option shows a small info icon that triggers the ModelInfoTooltip
- Models marked as unavailable (from useModelInfo `isAvailable` check) are shown grayed out with a note "Currently unavailable" and cannot be selected
- "Compare" button to start the generation
- Keyboard shortcut: Cmd/Ctrl+Enter to submit

- [ ] **Step 6: Create ResponseComparison.tsx**

Side-by-side layout for two ModelResponseCards:
- On desktop: two columns
- On mobile: stacked vertically with clear A/B labels
- Streaming: tokens appear as they arrive (if streaming enabled)
- When both responses are complete, the VotingInterface appears below

- [ ] **Step 7: Create VotingInterface.tsx**

The voting UI that appears after both responses are generated:
- Two large buttons: "Response A is better" / "Response B is better"
- Framer Motion: winning card lifts/glows, losing card dims
- After vote: model names animate into view (reveal)
- Shows ELO change for both models (+16, -16 etc.)
- `aria-live="polite"` region announces the vote result and model names for screen readers
- "Download comparison" button (exports markdown file: `arena-comparison-{timestamp}.md` containing prompt, both responses with model names, and the vote)
- "New comparison" button to reset

- [ ] **Step 8: Create EloLeaderboard.tsx**

Sidebar panel or tab showing:
- All models ranked by ELO rating
- Each row: rank, model name (with provider), rating, win/loss record
- Per-category filter tabs
- "Reset Leaderboard" button with confirmation dialog (Radix UI AlertDialog)
- Framer Motion for rank changes (items animate to new positions)

- [ ] **Step 9: Build ArenaPage.tsx**

Compose all arena sub-components:
- Layout: prompt input at top, response comparison in center, leaderboard as a collapsible side panel or bottom section
- Page intro: brief explanation of what this tool is and why blind voting matters (2-3 sentences, human voice)
- State management via useModelComparison hook

- [ ] **Step 10: Verify Arena end-to-end**

Run: `npm run dev`, navigate to `/arena`
Test: Submit a prompt, see two model responses generate, vote, see reveal animation and ELO update. Check leaderboard updates. Try curated prompts. Try category tags. Refresh page and verify ELO persists.

- [ ] **Step 11: Commit**

```bash
git add -A && git commit -m "feat: add Model Arena with blind voting, ELO leaderboard, and curated prompts"
```

---

## Task 7: Evaluation Builder

Rubric design and model output scoring tool.

**Files:**
- Create: `src/hooks/useEvaluationBuilder.ts`
- Create: `src/pages/evaluation/EvaluationBuilderPage.tsx`
- Create: `src/pages/evaluation/RubricEditor.tsx`
- Create: `src/pages/evaluation/ScoringInterface.tsx`
- Create: `src/pages/evaluation/ResultsDashboard.tsx`
- Create: `src/components/shared/RubricDisplay.tsx`

- [ ] **Step 1: Create src/hooks/useEvaluationBuilder.ts**

State management for the evaluation workflow:

```typescript
export type RubricCriterion = {
  id: string;
  name: string;
  description: string;
  weight: number; // 1-10
  scale: number; // max score (e.g., 5)
};

export type Score = {
  criterionId: string;
  value: number;
  notes: string;
};

export type Evaluation = {
  id: string;
  rubric: RubricCriterion[];
  prompt: string;
  modelId: string;
  modelResponse: string;
  scores: Score[];
  weightedTotal: number;
  timestamp: number;
};

type EvalBuilderState = "rubric-editing" | "generating" | "scoring" | "results";
```

Hook manages:
- Rubric CRUD (add/edit/remove criteria, adjust weights)
- Prompt submission and model response generation (uses useOpenRouter)
- Score recording per criterion
- Weighted total calculation
- Evaluation history (stored in localStorage)
- JSON export function
- Guided mode toggle (shows tips from evaluation principles data)

- [ ] **Step 2: Write unit tests for weighted scoring**

Create: `src/hooks/__tests__/useEvaluationBuilder.test.ts`

Test:
- Weighted total calculates correctly
- Zero-weight criteria are excluded
- All criteria scored at max = 100%
- Edge cases (empty rubric, single criterion)

Run: `npx vitest run src/hooks/__tests__/useEvaluationBuilder.test.ts`

- [ ] **Step 3: Create RubricEditor.tsx**

Interface for building rubrics:
- Add criterion button (opens inline form)
- Each criterion card shows: name, description, weight slider (1-10), scale selector (3, 5, 7, 10)
- Drag to reorder criteria (use Framer Motion Reorder)
- Delete button per criterion with subtle confirm
- Preset rubric templates: "General Quality", "Code Review", "Factual Accuracy", "Safety" (pre-built rubrics that users can start from and customize)
- Guided mode: when enabled, shows tips from EVAL_PRINCIPLES alongside the editor (e.g., "Each criterion should test exactly one thing")

- [ ] **Step 4: Create ScoringInterface.tsx**

After generating a model response:
- Left panel: the model's response (rendered in a ModelResponseCard)
- Right panel: scoring form with each criterion listed
- Each criterion: name, description, a row of score buttons (1 to scale max), text area for notes
- Running weighted total displayed at bottom
- "Complete evaluation" button when all criteria have scores
- Keyboard navigation: Tab between criteria, number keys to score

- [ ] **Step 5: Create ResultsDashboard.tsx**

After scoring:
- Score summary card: total weighted score, per-criterion breakdown with visual bars
- Radar/spider chart or bar chart showing scores across criteria (keep simple, can be a Tailwind-built bar chart, no need for a charting library)
- History: list of past evaluations (from localStorage), clickable to review
- Export button: downloads JSON with full evaluation data
- "New Evaluation" button to start over (keeps the rubric)

- [ ] **Step 6: Create RubricDisplay.tsx (shared component)**

Read-only display of a rubric, used in:
- The Evaluation Builder results view
- The Learn > Evaluation Design section
- Shows criteria, weights, and descriptions in a clean card layout

- [ ] **Step 7: Build EvaluationBuilderPage.tsx**

Compose the sub-components with a step indicator:
1. Design your rubric (RubricEditor)
2. Generate a response (prompt input + model selector)
3. Score it (ScoringInterface)
4. Review results (ResultsDashboard)

Page intro: brief explanation of what rubric-based evaluation is and why it matters (2-3 sentences). Include a note: "This is the core workflow of RLHF evaluation. Every model improvement starts with someone designing criteria like these."

- [ ] **Step 8: Verify Evaluation Builder end-to-end**

Run: `npm run dev`, navigate to `/evaluation`
Test: Create a rubric with 3+ criteria, submit a prompt, score the response, view results, export JSON, verify localStorage persistence.

- [ ] **Step 9: Commit**

```bash
git add -A && git commit -m "feat: add Evaluation Builder with rubric editor, scoring interface, and results dashboard"
```

---

## Task 8: Failure Detective

Gamified failure pattern recognition.

**Files:**
- Create: `src/hooks/useDetective.ts`
- Create: `src/pages/detective/FailureDetectivePage.tsx`
- Create: `src/pages/detective/OutputAnalyzer.tsx`
- Create: `src/pages/detective/ClassificationScorer.tsx`
- Create: `src/components/shared/FailurePatternCard.tsx`

- [ ] **Step 1: Create src/hooks/useDetective.ts**

State management for the detective game:

```typescript
type DetectiveState = "ready" | "analyzing" | "submitted" | "reviewing";

type DetectiveSession = {
  currentChallenge: DetectiveChallenge | null;
  selectedPatterns: string[];
  score: { correct: number; total: number; byCategory: Record<string, { correct: number; total: number }> };
  difficulty: "easy" | "medium" | "hard" | "all";
  challengeHistory: string[]; // IDs already seen
};
```

Hook manages:
- Loading next challenge (filtered by difficulty, excluding already-seen)
- User pattern selection (toggle on/off from the failure taxonomy)
- Submission and scoring (compare selected vs. actual patterns)
- Running score tracking by category
- Difficulty progression (can be manual or auto-advance)

- [ ] **Step 2: Create FailurePatternCard.tsx (shared component)**

Used in both the Detective tool and the Learn > Failure Taxonomy page:
- Shows pattern name, description, difficulty badge
- Expandable sections for: why it happens, example, detection strategy
- In Detective mode: has a selectable state (checkbox/toggle) for pattern selection
- In Learn mode: read-only, fully expanded
- Color-coded by category

- [ ] **Step 3: Create OutputAnalyzer.tsx**

The main challenge view:
- Shows the prompt context at the top
- Displays the model output in a styled card (looks like a real model response)
- Below: the selectable failure pattern grid (all 21 patterns grouped by category)
- Each pattern is a FailurePatternCard in selectable mode
- User toggles patterns they think are present
- "Submit analysis" button
- Timer display (optional, for gamification)
- Difficulty indicator

- [ ] **Step 4: Create ClassificationScorer.tsx**

Results view after submission:
- Side by side: "Your analysis" vs "Correct classification"
- Green checkmarks for correct identifications
- Red X for missed patterns or false positives
- Detailed explanation of each correct pattern (from the challenge data)
- Links to the relevant failure taxonomy Learn section for deeper reading
- Running score display
- "Next challenge" button

- [ ] **Step 5: Build FailureDetectivePage.tsx**

Compose the sub-components:
- Page intro: "Spotting failure patterns in model outputs is a core skill for RLHF evaluators. Test your ability to identify what went wrong." (human voice)
- Difficulty selector (easy/medium/hard/all)
- Score display at top
- Current challenge (OutputAnalyzer or ClassificationScorer depending on state)
- Progress indicator (challenge X of Y)

- [ ] **Step 6: Verify Detective end-to-end**

Run: `npm run dev`, navigate to `/detective`
Test: Select difficulty, analyze an output, submit classification, review results, advance to next challenge. Verify scoring works correctly.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: add Failure Detective with challenge mode and classification scoring"
```

---

## Task 9: Alignment Explorer

Interactive alignment method comparison with live model demos.

**Files:**
- Create: `src/pages/alignment/AlignmentExplorerPage.tsx`
- Create: `src/pages/alignment/MethodComparison.tsx`
- Create: `src/pages/alignment/LiveDemoPanel.tsx`

- [ ] **Step 1: Create MethodComparison.tsx**

Interactive method comparison (migrated from existing alignment section but enhanced):
- Method cards grid (like existing, but with Framer Motion hover effects and cleaner styling)
- Side-by-side comparison table (migrated from existing)
- Each method card: click to expand full details (pros, cons, tech detail, key insight, used by)
- All content from `alignmentMethods.ts`

- [ ] **Step 2: Create LiveDemoPanel.tsx**

Live multi-model comparison panel:
- Prompt input (custom or curated)
- Select 2-4 models to compare
- Hit all selected models with the same prompt simultaneously
- Display responses in a grid
- Honest framing: "These models differ in many ways beyond alignment method. This demonstrates how different models handle the same prompt, not a controlled comparison of alignment approaches."
- Each response card shows the model name and provider

- [ ] **Step 3: Build AlignmentExplorerPage.tsx**

Two main sections via tabs:
1. "Methods" tab: MethodComparison component
2. "Live Demo" tab: LiveDemoPanel component

Page intro: brief framing about alignment methods and why understanding them matters.

Training loop visualizations: for each method, a simple visual diagram showing the data flow (e.g., PPO: Prompt -> Policy -> Response -> Reward Model -> Score -> Update Policy). Use styled div blocks with arrows, not a charting library. Framer Motion for entrance animations.

- [ ] **Step 4: Verify Alignment Explorer end-to-end**

Run: `npm run dev`, navigate to `/alignment`
Test: Browse methods, view comparison table, switch to Live Demo, submit a prompt to multiple models, see responses.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add Alignment Explorer with method comparison and live multi-model demo"
```

---

## Task 10: Learn Hub Pages

Migrate all educational content into the new learn pages. Content must be preserved at full depth with zero loss.

**Files:**
- Create: `src/pages/learn/PipelineDeepDive.tsx`
- Create: `src/pages/learn/FailureTaxonomy.tsx`
- Create: `src/pages/learn/EvaluationDesign.tsx`
- Create: `src/pages/learn/AlignmentMethods.tsx`
- Create: `src/pages/learn/IndustryLandscape.tsx`

- [ ] **Step 1: Create PipelineDeepDive.tsx**

Migrated and enhanced pipeline section:
- Stage selector (the numbered tabs from the existing version)
- Progress bar showing current stage
- Each stage: overview, then accordion subsections (all content from pipeline.ts)
- NEW: "Try it" links on relevant stages (Preference Data -> Arena, Evaluation -> Evaluation Builder, Red Teaming -> Detective)
- Previous/Next navigation between stages
- Framer Motion for stage transitions

Verify: all 8 stages, all 48 subsections rendered.

- [ ] **Step 2: Create FailureTaxonomy.tsx**

Migrated and enhanced failure taxonomy:
- Category tabs (the 5 categories)
- Each category: description, then pattern cards (FailurePatternCard in read-only mode)
- Each pattern: all fields (description, why, example, detection, difficulty)
- NEW: "Practice this pattern" links to Failure Detective
- Counter: "21 failure patterns across 5 categories"

Verify: all 5 categories, all 21 patterns rendered.

- [ ] **Step 3: Create EvaluationDesign.tsx**

Migrated eval design content:
- Three tabs: Principles, Techniques, Design Workflow
- Principles: 6 principle cards with icons
- Techniques: 8 technique cards with category, description, implementation, difficulty
- Design Workflow: the 7-step process (from the existing component, search for workflow rendering code)
- NEW: "Try it in the Evaluation Builder" link

Verify: 6 principles, 8 techniques, 7 workflow steps.

- [ ] **Step 4: Create AlignmentMethods.tsx (standalone Learn page)**

This is the standalone Learn version of the alignment content (separate from the AlignmentExplorer tool):
- Method cards with full detail expansion
- Comparison table
- All content from alignmentMethods.ts
- Link to "Explore live" in the Alignment Explorer tool

Verify: all 5 methods with all fields.

- [ ] **Step 5: Create IndustryLandscape.tsx**

Migrated industry content:
- Company cards with expandable details
- Market stats callout section
- Career paths section
- All content from industryData.ts

Verify: 6 companies, 4 market stats, career paths data.

- [ ] **Step 6: Content quality audit**

Read through every Learn page and verify:
- No em dashes anywhere
- No AI filler phrases
- Text sounds natural and human-written
- All cross-links to tools work
- No content was lost or truncated

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: add all Learn hub pages with full content migration and tool cross-links"
```

---

## Task 11: Knowledge Check Quiz

Migrate and expand the quiz.

**Files:**
- Create: `src/hooks/useQuiz.ts`
- Create: `src/pages/quiz/KnowledgeCheckPage.tsx`

- [ ] **Step 1: Create src/hooks/useQuiz.ts**

Quiz state machine:

```typescript
type QuizState = "not-started" | "in-progress" | "completed";

type QuizSession = {
  state: QuizState;
  currentIndex: number;
  answers: (number | null)[];
  score: number;
  sectionScores: Record<string, { correct: number; total: number }>;
};
```

- Randomize question order on start
- Track answers per question
- Calculate section-wise scores
- localStorage persistence for progress (resume if page refreshed)
- Reset function

- [ ] **Step 2: Write unit tests for quiz scoring**

Create: `src/hooks/__tests__/useQuiz.test.ts`

Test:
- Score calculation is correct
- Section breakdown is correct
- All-correct = 100%
- All-wrong = 0%
- Partial scores calculate correctly per section

Run: `npx vitest run src/hooks/__tests__/useQuiz.test.ts`

- [ ] **Step 3: Build KnowledgeCheckPage.tsx**

Full quiz experience:
- Start screen with section breakdown of what's covered
- Question view: question text, 4 option buttons, progress bar
- After answering: immediate feedback (correct/incorrect, explanation)
- Framer Motion for answer reveal animation
- Results page: total score, per-section breakdown, list of missed questions with explanations
- "Retake" button
- "Review missed questions" expandable section

- [ ] **Step 4: Verify quiz end-to-end**

Test: Start quiz, answer all questions, verify scoring, verify section breakdown, retake, verify localStorage persistence across refresh.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add Knowledge Check quiz with section scoring and review"
```

---

## Task 12: Polish, Animations, and Final Integration

The finishing pass. Micro-interactions, page transitions, responsive refinements, error states, empty states, and overall polish.

**Files:**
- Modify: multiple existing components
- Create: `src/components/ui/ErrorBoundary.tsx`
- Create: `src/components/ui/EmptyState.tsx`

- [ ] **Step 1: Add page transition animations**

In App.tsx / Shell.tsx, wrap the route Outlet with Framer Motion AnimatePresence. Each page should fade in on mount and optionally slide slightly.

```tsx
<motion.div
  initial={{ opacity: 0, y: 8 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0 }}
  transition={{ duration: 0.2, ease: "easeOut" }}
>
  {/* page content */}
</motion.div>
```

- [ ] **Step 2: Create ErrorBoundary.tsx**

React error boundary at the page level. When a tool crashes:
- Shows a friendly error message ("Something went wrong in the Arena. Try refreshing.")
- "Reload" button
- Does not take down the whole app (sidebar still works)

- [ ] **Step 3: Create EmptyState.tsx**

Reusable empty state component. Used when:
- Arena leaderboard has no data yet -> "No votes yet. Start a comparison to see rankings."
- Evaluation Builder has no history -> "No evaluations yet. Build a rubric to get started."
- Failure Detective completed all challenges -> "You've completed all challenges! Check back for more."

Props: `icon`, `title`, `description`, `action` (optional button).

- [ ] **Step 4: Responsive polish pass**

Go through each page and verify:
- Sidebar collapses on mobile with smooth drawer animation
- Arena responses stack on narrow screens
- Landing page hero and cards reflow
- Quiz is fully usable on mobile
- All text is readable at all breakpoints
- No horizontal scroll anywhere

- [ ] **Step 5: Micro-interaction polish**

Add the following if not already present:
- Cards: subtle scale(1.01) + shadow increase on hover via Framer Motion whileHover
- Buttons: slight press-down effect via whileTap
- Accordion: spring physics on open/close (using Framer Motion layout animations)
- Leaderboard: rank changes animate positions (Framer Motion Reorder)
- Quiz answer selection: selected option scales slightly
- Vote buttons: satisfying press + winner glow

- [ ] **Step 6: Loading state polish**

Ensure every API-dependent view has proper skeleton loading:
- Arena: two skeleton response cards pulsing while models generate
- Evaluation Builder: single skeleton card for model response
- Alignment Explorer Live Demo: skeleton cards per model selected
- No blank screens, no spinners (skeleton loaders only)

- [ ] **Step 7: Dark theme contrast audit**

Verify all text meets WCAG AA contrast ratios against the dark backgrounds:
- White text on surface (#0f1117): OK
- Gray-400 (#9ca3af) on surface: check ratio
- Colored accents on dark cards: check ratio
- Badge text on colored backgrounds: check ratio

Fix any that fail.

- [ ] **Step 8: Final content audit**

Read through ALL copy on the site one more time:
- Landing page
- Every tool intro paragraph
- Every Learn page
- Quiz questions and explanations
- Error messages
- Empty states
- Button labels

Check for: em dashes, AI filler phrases, unnatural phrasing. Fix any found.

- [ ] **Step 9: Remove old monolith file**

Delete `src/RLHFEvaluationLab.jsx`. The new TypeScript codebase is the source of truth.

- [ ] **Step 10: Verify full app build**

Run: `npm run build`
Expected: No TypeScript errors, no build errors, output in `dist/`.

Run: `npm run preview`
Expected: Full app works in production build.

- [ ] **Step 11: Run all tests**

Run: `npx vitest run`
Expected: All unit tests pass (ELO, scoring, quiz).

- [ ] **Step 12: Commit**

```bash
git add -A && git commit -m "feat: add polish pass with animations, error handling, responsive fixes, and content audit"
```

---

## Task Summary

| Task | Description | Dependencies |
|------|-------------|-------------|
| 1 | Project Setup & TypeScript | None |
| 2 | Layout Shell & UI Primitives | Task 1 |
| 3 | Data Layer Extraction | Task 1 |
| 4 | Edge Proxy, API Layer & OpenRouter | Task 1 |
| 5 | Landing Page | Task 2 |
| 6 | Model Arena | Tasks 2, 3, 4 |
| 7 | Evaluation Builder | Tasks 2, 3, 4 |
| 8 | Failure Detective | Tasks 2, 3 |
| 9 | Alignment Explorer | Tasks 2, 3, 4 |
| 10 | Learn Hub Pages | Tasks 2, 3 |
| 11 | Knowledge Check Quiz | Tasks 2, 3 |
| 12 | Polish & Final Integration | All previous tasks |

**Parallelizable after Task 4:** Tasks 5-11 can largely be built in parallel since they are independent page modules. Task 12 must come last.
