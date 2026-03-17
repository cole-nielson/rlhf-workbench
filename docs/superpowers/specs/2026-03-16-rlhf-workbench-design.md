# RLHF Workbench: Design Specification

## Overview

Transform the existing RLHF Evaluation Lab from a static educational single-page app into a professional, tool-first RLHF evaluation workbench. The platform serves a dual purpose: a credible portfolio piece demonstrating practitioner-level RLHF knowledge for AI lab applications, and a genuinely useful interactive tool for people learning about or working in RLHF.

The core reframe: instead of "here's educational content about RLHF," the platform becomes "here's what RLHF actually feels like, with the knowledge to back it up." Interactive tools are the headline. Educational content supports and integrates with them.

## Audience

- Primary: hiring managers and engineers at AI labs (Anthropic, OpenAI, Scale AI, etc.) evaluating Cole's portfolio
- Secondary: AI engineers, researchers, and aspiring RLHF practitioners who want to learn and experiment
- The asset should feel like it was built by someone who does RLHF work, not someone who read about it

## Architecture

### Tech Stack

| Layer | Choice |
|---|---|
| Language | TypeScript (.tsx) |
| Framework | React 18 |
| Build | Vite |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| UI Primitives | Radix UI |
| Icons | Lucide React |
| API Gateway | Edge proxy to OpenRouter (Cloudflare Worker / Vercel Edge Function) |
| State | React hooks + context |
| Routing | React Router |

No traditional backend. API key stays server-side in a lightweight edge proxy (see API Architecture). Frontend is static hosting. All state is client-side (localStorage for persistent state, in-memory for ephemeral).

### Migration Strategy

The current app is a 1,750-line monolith (RLHFEvaluationLab.jsx). We do not convert files. We build the new structure in TypeScript from scratch, pulling content and logic from the existing code into the new architecture.

### Directory Structure

```
src/
  main.tsx
  App.tsx
  index.css
  config/
    api.ts                       -- OpenRouter config, model definitions, rate limiting
    constants.ts                 -- Shared enums, labels, color tokens
  hooks/
    useModelComparison.ts        -- Arena API call logic + ELO calculations
    useEvaluationBuilder.ts      -- Rubric state + scoring logic
    useQuiz.ts                   -- Quiz state machine
  components/
    layout/
      Sidebar.tsx                -- Navigation
      Header.tsx                 -- Section headers, breadcrumbs
      Shell.tsx                  -- Main layout wrapper
    ui/
      Accordion.tsx
      Badge.tsx
      Card.tsx
      ProgressBar.tsx
      Tabs.tsx
      Button.tsx
      LoadingState.tsx           -- Skeleton loaders for API calls
    shared/
      ModelResponseCard.tsx      -- Reused across Arena + other tools
      RubricDisplay.tsx          -- Reused across Eval Builder + Learn
      FailurePatternCard.tsx     -- Reused across Detective + Taxonomy
  pages/
    landing/
      LandingPage.tsx            -- Product-style hero, feature overview
    arena/
      ArenaPage.tsx              -- Model Arena main view
      PromptInput.tsx
      ResponseComparison.tsx
      EloLeaderboard.tsx
      VotingInterface.tsx
    evaluation/
      EvaluationBuilderPage.tsx
      RubricEditor.tsx
      ScoringInterface.tsx
      ResultsDashboard.tsx
    detective/
      FailureDetectivePage.tsx
      OutputAnalyzer.tsx
      ClassificationScorer.tsx
    alignment/
      AlignmentExplorerPage.tsx
      MethodComparison.tsx
      LiveDemoPanel.tsx
    learn/
      PipelineDeepDive.tsx
      FailureTaxonomy.tsx
      IndustryLandscape.tsx
      EvaluationDesign.tsx
    quiz/
      KnowledgeCheckPage.tsx
  data/
    pipeline.ts                  -- Pipeline deep dive content
    alignmentMethods.ts          -- Method cards data
    failurePatterns.ts           -- 21 failure patterns
    evaluationTechniques.ts      -- Techniques + principles
    industryData.ts              -- Companies, market stats
    quizQuestions.ts             -- Quiz bank
    curatedPrompts.ts            -- Curated prompt library for Arena
    detectiveChallenges.ts       -- Curated failure pattern challenges for Detective
  functions/                     -- Edge proxy (Cloudflare Worker or similar)
    api/
      openrouter.ts              -- Proxy endpoint that attaches API key and forwards to OpenRouter
```

Note: The `functions/` directory contains the edge proxy code. Depending on deployment platform (Vercel, Cloudflare, Netlify), the exact structure may vary, but the proxy logic lives in this repo alongside the frontend.

Key principles:
- Data extracted into pure typed objects, out of components
- Custom hooks encapsulate API and state logic
- Shared components reused across tools and learn sections
- Pages are self-contained feature modules

## Core Tools

### Tool 1: Model Arena

Side-by-side model comparison with RLHF-style preference voting. This is the headline feature.

**Features:**
- Two models respond to the same prompt side-by-side
- Models sourced from OpenRouter. Owner provides specific model IDs and display names
- Blind mode: model names hidden during voting to reduce bias (how real labs collect preference data)
- Reveal after voting: shows which model produced which response
- ELO leaderboard (starting rating 1200, K-factor 32, no ties, ratings stored in localStorage so they persist across page refreshes, explicit "Reset Leaderboard" button to clear)
- Category tags for comparisons (reasoning, creativity, instruction following, etc.) with independent ELO pools per category
- Curated prompt library with prompts designed to expose interesting model differences
- Free-form mode: users write their own prompts
- Rich output rendering: syntax-highlighted code blocks, markdown preview, tables
- Download output: exports a markdown file with the prompt, both responses (with model names), and the user's vote
- Satisfying vote interaction: selected card highlights, loser fades, model names reveal with animation

**Why this matters (for portfolio context):** This is literally how RLHF preference data gets collected. Building this tool demonstrates understanding of the annotation pipeline from the practitioner side.

### Tool 2: Evaluation Builder

Design rubrics and score real model outputs against them. This is the core skill of RLHF evaluation work.

**Features:**
- Rubric editor: define criteria (accuracy, completeness, tone, formatting, etc.) with weight and scoring scale
- Generate outputs: send a prompt to a model via OpenRouter, then score the response against your rubric
- Scoring interface: rate each criterion individually, add notes, see weighted total
- Guided mode: for newcomers, walks through rubric design principles (pulls from existing evaluation design content)
- Results dashboard: visualize scores across multiple evaluations
- Export rubric + scores as JSON (mimics real annotation pipeline output format)

**Why this matters:** Rubric design and consistent scoring are the most important skills in RLHF evaluation. This tool lets someone practice that workflow.

### Tool 3: Failure Detective

Given a model output, identify and classify what's wrong. Gamified pattern recognition.

**Features:**
- Challenge mode: presents model outputs from a curated bank of pre-written examples with tagged failure patterns (stored in `data/detectiveChallenges.ts`). Live generation is deferred to a future version since reliably classifying live outputs requires either a classification model or manual tagging.
- Classification task: user identifies which failure pattern(s) from the taxonomy are present
- Multiple failure patterns may be present in a single output
- Scoring: tracks accuracy at spotting failures, broken down by category
- Difficulty progression: easy (obvious hallucinations) to hard (subtle sycophancy, logical fallacies)
- After each challenge: reveals the correct classification with explanation
- Connects to the full failure taxonomy in the Learn section for deeper reading

**Why this matters:** Spotting failure patterns in model outputs is a core competency for RLHF evaluators and red teamers.

### Tool 4: Alignment Explorer

Interactive comparison of how different alignment methods shape model behavior.

**Features:**
- Same-prompt comparison: send a prompt to multiple models and compare responses side-by-side. The UI is honest that model differences come from many factors (architecture, training data, scale, alignment method), not alignment method alone.
- Method explainers: the existing PPO/DPO/GRPO/RLAIF/ORPO content presented as contextual panels within the tool, not a separate page. These are educational context, not causal explanations for specific output differences.
- Side-by-side method comparison table (migrated from existing content)
- Interactive visualizations showing training loop differences between methods (diagrams, not claims about live outputs)
- Key insights called out per method

**Why this matters:** Understanding the practical differences between alignment approaches is essential knowledge for anyone working in this space.

## Learn Hub

All existing educational content preserved at full depth, reorganized and integrated with the tools.

### Structure

**RLHF Pipeline Deep Dive:**
- All 8 stages with all subsections maintained at current depth
- Each stage gets a "Try it" link to the relevant tool where applicable
  - Preference Data Collection links to Arena
  - Evaluation and Testing links to Evaluation Builder
  - Red Teaming links to Failure Detective
- Content cleaned of AI-style writing (no em dashes, no "delve," no "it's worth noting," etc.)

**Failure Taxonomy:**
- All 21 failure patterns across 5 categories, full detail preserved
- Each pattern links to relevant Failure Detective challenges
- Same card component used in both Learn and Detective contexts

**Industry Landscape:**
- All 6 companies with market context preserved
- Career paths section maintained
- Data updated where needed

**Evaluation Design:**
- Core principles and techniques content moves into the Evaluation Builder as a reference panel / guided mode
- Still accessible as standalone content in the Learn section as well

**Alignment Methods:**
- Method cards and comparison table move into the Alignment Explorer as contextual content
- Still accessible in the Learn section for standalone reading

### Cross-linking

Every Learn section that has a corresponding tool includes clear links to that tool. Every tool that draws on Learn content includes links back to the deeper material. The content and tools reinforce each other.

## Knowledge Check

The existing 15-question quiz stays and gets expanded:
- Additional questions covering the new tools and their RLHF context
- Same interactive format with immediate feedback
- Results page with per-section breakdown
- Review of missed questions with explanations

## Navigation and Information Architecture

```
Home / Landing           -- product-style landing page
Model Arena              -- headline tool
Evaluation Builder       -- rubric design + scoring
Failure Detective        -- gamified failure recognition
Alignment Explorer       -- method comparison + live demos
Learn                    -- collapsible sub-nav
  RLHF Pipeline
  Failure Taxonomy
  Evaluation Design
  Alignment Methods
  Industry Landscape
Knowledge Check          -- expanded quiz
```

Tools are top-level navigation items. Learn content is grouped. This signals "tool, not textbook."

## Landing Page

Product-style landing page. Clean hero section, feature cards for each tool, minimal text.

**Elements:**
- Hero: clear one-line value proposition, subtitle explaining what users can do
- Tool cards: one per tool with icon, title, one-sentence description, link
- Learn section teaser: brief mention of the educational depth available
- Clean, confident, no fluff
- No personal bio or "about me" on this page (the work speaks for itself)

## Visual Design

### Design System
- Consistent spacing scale, type hierarchy, and color tokens defined in Tailwind config
- Dark base theme (slate/zinc palette)
- Primary accent: indigo or cool blue (single primary, not rainbow)
- Section-specific secondary colors used sparingly
- Clean sans-serif for UI, monospace for code and model outputs

### Micro-interactions (Framer Motion)
- Smooth page and section transitions
- Cards that subtly lift on hover
- Arena voting with satisfying feedback animation
- Progress indicators that animate
- Skeleton loaders during API calls (not spinners)
- Accordion expand/collapse with spring physics
- Page enter/exit transitions

### "Human Touch"
- All copy written in natural, human voice. No AI-isms.
- Practical asides where appropriate ("In practice, most annotators struggle with this one")
- Tool descriptions explain why something matters, not just what it does
- Empty states that are helpful and considered
- Error states that feel human ("That model is taking a while. Could be rate limited.")
- Loading states that feel polished (skeleton loaders, not blank screens)

### Component Libraries
- Framer Motion for all animation
- Radix UI for accessible primitives (dialog, tooltip, dropdown menu, tabs, accordion)
- Tailwind CSS as styling foundation
- Lucide React for icons

## API Architecture

### OpenRouter Integration
- Single API key. To keep the key off the client, deploy a lightweight edge proxy (Cloudflare Worker, Vercel Edge Function, or Netlify Function) that receives requests from the frontend and forwards them to OpenRouter with the key attached server-side. The frontend never sees the key.
- Owner provides specific model IDs and display names in `config/models.ts`. When a model ID is retired or unavailable on OpenRouter, the UI disables that model with a note rather than failing silently.
- Rate limiting and cost guardrails: configurable max tokens per request (default 2048), requests per minute per session, and a hard monthly spending cap on the OpenRouter account.
- Graceful degradation: if OpenRouter is unavailable or a specific model is down, tools fall back to cached example responses with a visible note explaining the situation.

### Cost Management
- Owner absorbs API costs
- Sensible defaults: max 2048 tokens per response, per-session request caps
- Hard monthly spending limit configured on OpenRouter account
- Session-level usage caps can be added later if needed

### Error Handling
- Request timeout: 30 seconds
- Retry policy: 1 retry with exponential backoff on transient failures (5xx, network errors)
- React error boundaries at the page level to prevent a single tool crash from taking down the app
- State preservation on failure: in-progress rubrics and arena sessions are held in state, not lost on a failed API call
- User-facing error messages are specific and human-sounding, never raw error codes

## Responsive Design

Desktop-first, since the primary audience (hiring managers, engineers) will view this on desktop. Mobile should still work well.

- Follow Tailwind defaults for breakpoints (sm: 640px, md: 768px, lg: 1024px, xl: 1280px)
- Sidebar collapses to a hamburger/slide-out drawer on screens below `lg`
- Arena side-by-side responses stack vertically on screens below `md`
- Tool pages use full width on mobile, max-width containers on desktop
- Landing page hero and feature cards reflow gracefully

## Session Persistence

Use `localStorage` for state that users would be frustrated to lose on refresh:
- Arena ELO leaderboard and vote history
- Evaluation Builder rubrics in progress
- Quiz progress

Each has an explicit "Reset" action. All other state (API responses, Failure Detective progress) is ephemeral and resets on refresh.

## Testing Strategy

Unit tests for pure logic functions:
- ELO calculation (rating updates, K-factor behavior)
- Rubric weighted scoring
- Quiz scoring and section breakdown
- Any utility functions in hooks

Use Vitest (already compatible with the Vite build). No component tests in V1; focus testing effort on the math and logic that must be correct.

## Accessibility

Target WCAG 2.1 AA:
- Radix UI handles accessible primitives (focus trapping, aria attributes, keyboard navigation for dialogs, dropdowns, tabs)
- All interactive flows (Arena voting, rubric scoring, quiz) must be keyboard navigable
- Proper aria-live regions for dynamic content updates (vote results, score changes, quiz feedback)
- Color contrast meets AA standards on the dark theme (verify with tooling during implementation)
- Skip-to-content link on the shell layout

## Download Formats

Arena output download:
- Markdown file containing the prompt, both model responses with model names, and the user's vote
- Filename: `arena-comparison-{timestamp}.md`

Evaluation Builder export:
- JSON file containing the rubric definition, the prompt, the model response, and all scores with notes
- Filename: `evaluation-{timestamp}.json`

## Content Migration Verification

During migration, verify completeness against this inventory:
- 8 pipeline stages, each with ~6 subsections (48 total subsections)
- 5 alignment methods with pros, cons, technical details, key insights
- 21 failure patterns across 5 categories with description, why, example, detection strategy
- 8 evaluation techniques + 6 evaluation principles
- 6 industry companies with market data + 4 career paths
- 15+ quiz questions with explanations

Each item gets checked off during implementation. No content is cut.

## Content Quality Standards

All text across the entire site must:
- Sound like a human wrote it
- Use no em dashes
- Use no AI filler phrases ("delve," "it's worth noting," "let's explore," "in the realm of")
- Be direct and clear
- Use short sentences where possible
- Include practical, practitioner-level insights where appropriate

## Definition of Done

A shippable V1 includes:

1. Landing page that immediately communicates what this is
2. Model Arena with blind voting, free-form + curated prompts, ELO leaderboard, rich output rendering, download
3. Evaluation Builder with rubric editor, live model scoring, guided mode, JSON export
4. Failure Detective with challenge mode, classification scoring, difficulty progression
5. Alignment Explorer with same-prompt comparison, method explainers integrated contextually
6. Learn hub with all existing content preserved at full depth, reorganized, cross-linked to tools, copy cleaned
7. Knowledge Check expanded to cover the tools
8. Polished UX: Framer Motion micro-interactions, skeleton loaders, considered empty and error states, responsive design
9. Clean TypeScript architecture following the directory structure above
10. All copy audited for natural, human-sounding writing
