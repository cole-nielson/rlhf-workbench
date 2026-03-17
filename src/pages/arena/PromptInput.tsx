import { useState, useCallback, useRef, useEffect } from "react";
import * as Popover from "@radix-ui/react-popover";
import { ChevronDown, Shuffle, Sparkles, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CURATED_PROMPTS } from "@/data/curatedPrompts";
import type { CuratedPrompt } from "@/data/curatedPrompts";
import { MODELS } from "@/data/models";
import { useModelInfo } from "@/hooks/useModelInfo";
import { ModelInfoTooltip } from "@/components/shared/ModelInfoTooltip";
import type { EnrichedModelInfo } from "@/hooks/useModelInfo";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Category =
  | "reasoning"
  | "creativity"
  | "instruction-following"
  | "knowledge"
  | "safety"
  | "code";

const CATEGORIES: Category[] = [
  "reasoning",
  "creativity",
  "instruction-following",
  "knowledge",
  "safety",
  "code",
];

const CATEGORY_LABELS: Record<Category, string> = {
  reasoning: "Reasoning",
  creativity: "Creativity",
  "instruction-following": "Instruction Following",
  knowledge: "Knowledge",
  safety: "Safety",
  code: "Code",
};

type Props = {
  onSubmit: (
    prompt: string,
    modelA: string | undefined,
    modelB: string | undefined,
    category: string | undefined,
  ) => void;
  isLoading: boolean;
};

// ---------------------------------------------------------------------------
// Group prompts by category
// ---------------------------------------------------------------------------

const promptsByCategory = CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat] = CURATED_PROMPTS.filter((p) => p.category === cat);
    return acc;
  },
  {} as Record<Category, CuratedPrompt[]>,
);

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function PromptInput({ onSubmit, isLoading }: Props) {
  const [prompt, setPrompt] = useState("");
  const [category, setCategory] = useState<Category | undefined>(undefined);
  const [randomPair, setRandomPair] = useState(true);
  const [modelA, setModelA] = useState<string>("");
  const [modelB, setModelB] = useState<string>("");
  const [promptBrowserOpen, setPromptBrowserOpen] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { models: enrichedModels } = useModelInfo();

  // Build a lookup for enriched info
  const enrichedMap = new Map<string, EnrichedModelInfo>();
  for (const m of enrichedModels) {
    enrichedMap.set(m.id, m);
  }

  const canSubmit = prompt.trim().length > 0 && !isLoading;

  const handleSubmit = useCallback(() => {
    if (!canSubmit) return;
    onSubmit(
      prompt.trim(),
      randomPair ? undefined : modelA || undefined,
      randomPair ? undefined : modelB || undefined,
      category,
    );
  }, [canSubmit, onSubmit, prompt, randomPair, modelA, modelB, category]);

  // Ctrl/Cmd+Enter shortcut
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        handleSubmit();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSubmit]);

  function selectCuratedPrompt(p: CuratedPrompt) {
    setPrompt(p.text);
    setCategory(p.category);
    setPromptBrowserOpen(false);
    textareaRef.current?.focus();
  }

  return (
    <div className="space-y-4">
      {/* Textarea + curated prompt browser */}
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter a prompt to compare models..."
          rows={4}
          className="w-full rounded-xl border border-border-subtle bg-surface-raised px-4 py-3 text-sm text-gray-200 placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-colors font-sans"
        />

        <div className="absolute right-3 bottom-3">
          <Popover.Root
            open={promptBrowserOpen}
            onOpenChange={setPromptBrowserOpen}
          >
            <Popover.Trigger asChild>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-gray-400 hover:text-gray-200 hover:bg-white/5 transition-colors"
              >
                <Sparkles size={13} />
                Curated prompts
                <ChevronDown size={12} />
              </button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                side="top"
                align="end"
                sideOffset={8}
                className="z-50 w-96 max-h-80 overflow-y-auto rounded-xl border border-zinc-700 bg-zinc-900 p-3 shadow-2xl animate-in fade-in-0 zoom-in-95"
              >
                {CATEGORIES.map((cat) => (
                  <div key={cat} className="mb-3 last:mb-0">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5 px-1">
                      {CATEGORY_LABELS[cat]}
                    </p>
                    {promptsByCategory[cat].map((p, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => selectCuratedPrompt(p)}
                        className="block w-full text-left rounded-lg px-3 py-2 text-xs text-gray-300 hover:bg-white/5 hover:text-gray-100 transition-colors"
                      >
                        <span className="line-clamp-2">{p.description}</span>
                      </button>
                    ))}
                  </div>
                ))}
                <Popover.Arrow className="fill-zinc-700" />
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        </div>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() =>
              setCategory((prev) => (prev === cat ? undefined : cat))
            }
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              category === cat
                ? "bg-accent text-white"
                : "bg-surface-raised text-gray-400 border border-border-subtle hover:text-gray-200 hover:border-border-strong"
            }`}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Model selection */}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => setRandomPair((prev) => !prev)}
          className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
            randomPair
              ? "bg-accent/15 text-accent-light border border-accent/30"
              : "bg-surface-raised text-gray-400 border border-border-subtle hover:text-gray-200"
          }`}
        >
          <Shuffle size={14} />
          Random pair
        </button>

        {!randomPair && (
          <div className="flex flex-wrap items-center gap-3">
            <ModelDropdown
              value={modelA}
              onChange={setModelA}
              exclude={modelB}
              enrichedMap={enrichedMap}
              label="Model A"
            />
            <span className="text-gray-500 text-xs font-semibold">vs</span>
            <ModelDropdown
              value={modelB}
              onChange={setModelB}
              exclude={modelA}
              enrichedMap={enrichedMap}
              label="Model B"
            />
          </div>
        )}
      </div>

      {/* Submit */}
      <div className="flex items-center gap-3">
        <Button
          size="lg"
          disabled={!canSubmit}
          loading={isLoading}
          onClick={handleSubmit}
          className="min-w-[140px]"
        >
          <Send size={16} />
          Compare
        </Button>
        <span className="text-xs text-gray-500 hidden sm:inline">
          {navigator.platform.includes("Mac") ? "Cmd" : "Ctrl"}+Enter
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Model dropdown sub-component
// ---------------------------------------------------------------------------

function ModelDropdown({
  value,
  onChange,
  exclude,
  enrichedMap,
  label,
}: {
  value: string;
  onChange: (id: string) => void;
  exclude: string;
  enrichedMap: Map<string, EnrichedModelInfo>;
  label: string;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="appearance-none rounded-lg border border-border-subtle bg-surface-raised px-3 py-2 pr-8 text-xs text-gray-200 focus:outline-none focus:ring-2 focus:ring-accent/50 cursor-pointer"
      >
        <option value="">Select a model</option>
        {MODELS.map((m) => {
          const enriched = enrichedMap.get(m.id);
          const unavailable = enriched ? !enriched.isAvailable : false;
          return (
            <option
              key={m.id}
              value={m.id}
              disabled={m.id === exclude || unavailable}
            >
              {m.name} ({m.provider})
              {unavailable ? " - unavailable" : ""}
            </option>
          );
        })}
      </select>
      <ChevronDown
        size={12}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
      />

      {/* Show tooltip for selected model */}
      {value && enrichedMap.get(value) && (
        <span className="absolute -right-7 top-1/2 -translate-y-1/2">
          <ModelInfoTooltip model={enrichedMap.get(value)!} />
        </span>
      )}
    </div>
  );
}
