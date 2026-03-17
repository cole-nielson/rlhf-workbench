import { useState, useRef, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { motion, AnimatePresence } from "framer-motion";
import { Send, AlertTriangle, Info } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LoadingState } from "@/components/ui/LoadingState";
import { MODELS } from "@/data/models";
import { API_CONFIG, getHeaders } from "@/config/api";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type ModelResult = {
  modelId: string;
  status: "loading" | "done" | "error";
  content: string;
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

async function callModel(
  modelId: string,
  prompt: string,
  signal?: AbortSignal,
): Promise<string> {
  const url = import.meta.env.DEV
    ? `${API_CONFIG.baseUrl}/chat/completions`
    : `${API_CONFIG.baseUrl}/chat`;

  const res = await fetch(url, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      model: modelId,
      messages: [{ role: "user", content: prompt }],
      max_tokens: API_CONFIG.maxTokens,
      temperature: 0.7,
    }),
    signal,
  });

  if (!res.ok) throw new Error(`${modelId} returned ${res.status}`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content ?? "";
}

function modelInfo(id: string) {
  return MODELS.find((m) => m.id === id);
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function LiveDemoPanel() {
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set([MODELS[0].id, MODELS[1].id]),
  );
  const [prompt, setPrompt] = useState("");
  const [results, setResults] = useState<ModelResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const toggleModel = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (next.size < 4) next.add(id);
      }
      return next;
    });
  };

  const handleSubmit = useCallback(async () => {
    if (!prompt.trim() || selected.size < 2) return;

    // Abort any previous run
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const ids = Array.from(selected);
    setIsRunning(true);
    setResults(ids.map((id) => ({ modelId: id, status: "loading", content: "" })));

    // Fire all calls in parallel, updating results as each resolves
    await Promise.allSettled(
      ids.map(async (modelId) => {
        try {
          const content = await callModel(modelId, prompt.trim(), controller.signal);
          setResults((prev) =>
            prev.map((r) =>
              r.modelId === modelId ? { ...r, status: "done", content } : r,
            ),
          );
        } catch (err) {
          if (controller.signal.aborted) return;
          const message = err instanceof Error ? err.message : "Unknown error";
          setResults((prev) =>
            prev.map((r) =>
              r.modelId === modelId
                ? { ...r, status: "error", content: message }
                : r,
            ),
          );
        }
      }),
    );

    setIsRunning(false);
  }, [prompt, selected]);

  const canSubmit = prompt.trim().length > 0 && selected.size >= 2 && !isRunning;

  return (
    <div className="space-y-6">
      {/* Honest framing banner */}
      <div className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
        <Info size={18} className="mt-0.5 shrink-0 text-amber-400" />
        <p className="text-sm text-gray-300 leading-relaxed">
          These models differ in architecture, training data, scale, and alignment
          method. This shows how different models handle the same prompt, not a
          controlled comparison of any single factor.
        </p>
      </div>

      {/* Model selector */}
      <div>
        <p className="text-sm font-medium text-gray-300 mb-3">
          Select 2-4 models to compare
        </p>
        <div className="flex flex-wrap gap-2">
          {MODELS.map((model) => {
            const isSelected = selected.has(model.id);
            const isDisabled = !isSelected && selected.size >= 4;
            return (
              <button
                key={model.id}
                type="button"
                disabled={isDisabled}
                onClick={() => toggleModel(model.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors duration-150 ${
                  isSelected
                    ? "border-accent bg-accent/10 text-accent-light"
                    : isDisabled
                      ? "border-border-subtle text-gray-600 cursor-not-allowed"
                      : "border-border-subtle text-gray-400 hover:border-border-strong hover:text-gray-200"
                }`}
              >
                <div
                  className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                    isSelected
                      ? "border-accent bg-accent"
                      : "border-gray-600"
                  }`}
                >
                  {isSelected && (
                    <svg
                      viewBox="0 0 12 12"
                      className="w-2.5 h-2.5 text-white"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M2 6l3 3 5-5" />
                    </svg>
                  )}
                </div>
                <span className="font-medium">{model.name}</span>
                <span className="text-xs text-gray-500">{model.provider}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Prompt input */}
      <div className="space-y-3">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Type a prompt to send to all selected models..."
          rows={3}
          className="w-full bg-surface-overlay border border-border-subtle rounded-lg px-4 py-3 text-sm text-gray-200 placeholder-gray-600 resize-none focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/40 transition-colors"
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && canSubmit) {
              handleSubmit();
            }
          }}
        />
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-600">
            {selected.size} model{selected.size !== 1 ? "s" : ""} selected
            {selected.size < 2 && " (minimum 2)"}
          </p>
          <Button
            variant="primary"
            size="md"
            disabled={!canSubmit}
            loading={isRunning}
            onClick={handleSubmit}
          >
            <Send size={14} />
            Compare
          </Button>
        </div>
      </div>

      {/* Results grid */}
      <AnimatePresence mode="wait">
        {results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {results.map((result) => {
              const info = modelInfo(result.modelId);
              return (
                <Card key={result.modelId}>
                  <div className="flex items-center gap-2 mb-3">
                    <h4 className="text-sm font-semibold text-gray-100">
                      {info?.name ?? result.modelId}
                    </h4>
                    {info && (
                      <Badge
                        text={info.provider}
                        color="#6366f1"
                        variant="outline"
                      />
                    )}
                  </div>

                  {result.status === "loading" && (
                    <LoadingState variant="text" />
                  )}

                  {result.status === "error" && (
                    <div className="flex items-start gap-2 text-red-400 text-sm">
                      <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                      <span>{result.content}</span>
                    </div>
                  )}

                  {result.status === "done" && (
                    <div className="prose prose-invert prose-sm max-w-none text-gray-300 [&_pre]:bg-surface-overlay [&_pre]:border [&_pre]:border-border-subtle [&_code]:text-accent-light">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeHighlight]}
                      >
                        {result.content}
                      </ReactMarkdown>
                    </div>
                  )}
                </Card>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
