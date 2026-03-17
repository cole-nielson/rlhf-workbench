import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ClipboardCheck, Zap, BarChart3, PenTool, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LoadingState } from "@/components/ui/LoadingState";
import { MODELS } from "@/data/models";
import { useEvaluationBuilder } from "@/hooks/useEvaluationBuilder";
import type { EvalBuilderState } from "@/hooks/useEvaluationBuilder";
import { RubricEditor } from "@/pages/evaluation/RubricEditor";
import { ScoringInterface } from "@/pages/evaluation/ScoringInterface";
import { ResultsDashboard } from "@/pages/evaluation/ResultsDashboard";

// ---------------------------------------------------------------------------
// Step definitions
// ---------------------------------------------------------------------------

type StepDef = {
  key: EvalBuilderState;
  label: string;
  shortLabel: string;
  icon: typeof ClipboardCheck;
};

const STEPS: StepDef[] = [
  { key: "rubric-editing", label: "Design Your Rubric", shortLabel: "Rubric", icon: PenTool },
  { key: "generating", label: "Generate a Response", shortLabel: "Generate", icon: Zap },
  { key: "scoring", label: "Score It", shortLabel: "Score", icon: ClipboardCheck },
  { key: "results", label: "Review Results", shortLabel: "Results", icon: BarChart3 },
];

function stepIndex(state: EvalBuilderState): number {
  return STEPS.findIndex((s) => s.key === state);
}

// ---------------------------------------------------------------------------
// Step indicator
// ---------------------------------------------------------------------------

function StepIndicator({ current }: { current: EvalBuilderState }) {
  const activeIdx = stepIndex(current);

  return (
    <div className="flex items-center gap-1 sm:gap-2">
      {STEPS.map((step, i) => {
        const isActive = i === activeIdx;
        const isComplete = i < activeIdx;
        const Icon = step.icon;

        return (
          <div key={step.key} className="flex items-center gap-1 sm:gap-2">
            {i > 0 && (
              <div
                className={`hidden sm:block w-8 h-px transition-colors ${
                  isComplete ? "bg-accent" : "bg-border-subtle"
                }`}
              />
            )}
            <div className="relative flex items-center gap-1.5">
              <div
                className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-accent text-white"
                    : isComplete
                      ? "bg-accent/20 text-accent-light"
                      : "bg-surface-overlay text-gray-500"
                }`}
              >
                <Icon size={13} />
              </div>
              <span
                className={`hidden md:inline text-xs font-medium transition-colors ${
                  isActive
                    ? "text-gray-100"
                    : isComplete
                      ? "text-gray-400"
                      : "text-gray-600"
                }`}
              >
                {step.shortLabel}
              </span>

              {isActive && (
                <motion.div
                  layoutId="step-underline"
                  className="absolute -bottom-2 left-0 right-0 h-0.5 bg-accent rounded-full"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Prompt + model selector (step 2 overlay in step 1)
// ---------------------------------------------------------------------------

function GeneratePanel({
  isLoading,
  error,
  onGenerate,
  onAbort,
}: {
  isLoading: boolean;
  error: string | null;
  onGenerate: (prompt: string, modelId: string) => void;
  onAbort: () => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [modelId, setModelId] = useState(MODELS[0]?.id ?? "");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim() || !modelId) return;
    onGenerate(prompt.trim(), modelId);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1.5">
          Your Prompt
        </label>
        <textarea
          ref={textareaRef}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter a prompt to send to the model..."
          rows={4}
          className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent resize-none"
          disabled={isLoading}
        />
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            Model
          </label>
          <select
            value={modelId}
            onChange={(e) => setModelId(e.target.value)}
            className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-accent/50 appearance-none"
            disabled={isLoading}
          >
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.provider})
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2">
          {isLoading ? (
            <Button variant="secondary" size="md" onClick={onAbort}>
              Cancel
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              type="submit"
              disabled={!prompt.trim() || !modelId}
            >
              <Send size={14} />
              Generate
            </Button>
          )}
        </div>
      </div>

      {isLoading && (
        <LoadingState variant="response" />
      )}

      {error && !isLoading && (
        <p className="text-sm text-red-400">{error}</p>
      )}
    </form>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

export default function EvaluationBuilderPage() {
  const builder = useEvaluationBuilder();
  const currentIdx = stepIndex(builder.state);

  // Build the latest evaluation for the results dashboard
  const latestEvaluation = builder.history[0] ?? null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-100">
          Evaluation Builder
        </h1>
        <p className="text-sm text-gray-400 mt-2 max-w-3xl leading-relaxed">
          This is the core workflow of RLHF evaluation. Design your criteria,
          generate a model response, and score it against your rubric. Every
          model improvement starts with someone designing criteria like these.
        </p>
      </div>

      {/* Step indicator */}
      <StepIndicator current={builder.state} />

      {/* Step content with transitions */}
      <AnimatePresence mode="wait">
        {builder.state === "rubric-editing" && (
          <motion.div
            key="rubric"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.25 }}
          >
            <div className="space-y-6">
              <RubricEditor
                rubric={builder.rubric}
                guidedMode={builder.guidedMode}
                onAdd={builder.addCriterion}
                onUpdate={builder.updateCriterion}
                onRemove={builder.removeCriterion}
                onLoadTemplate={builder.loadTemplate}
                onToggleGuided={builder.setGuidedMode}
              />

              {/* Move to generate step */}
              {builder.rubric.length > 0 && (
                <Card className="!p-5">
                  <h3 className="text-sm font-semibold text-gray-200 mb-3">
                    Generate a Response
                  </h3>
                  <GeneratePanel
                    isLoading={builder.isLoading}
                    error={builder.error}
                    onGenerate={builder.generateResponse}
                    onAbort={builder.abort}
                  />
                </Card>
              )}
            </div>
          </motion.div>
        )}

        {builder.state === "generating" && (
          <motion.div
            key="generating"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.25 }}
          >
            <Card className="!p-6">
              <div className="text-center space-y-4">
                <LoadingState variant="response" />
                <p className="text-sm text-gray-400">
                  Generating response from{" "}
                  {MODELS.find((m) => m.id === builder.modelId)?.name ??
                    builder.modelId}
                  ...
                </p>
                <Button variant="secondary" size="sm" onClick={builder.abort}>
                  Cancel
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {builder.state === "scoring" && (
          <motion.div
            key="scoring"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.25 }}
          >
            <ScoringInterface
              modelResponse={builder.modelResponse}
              rubric={builder.rubric}
              scores={builder.scores}
              weightedTotal={builder.weightedTotal}
              allScored={builder.allScored}
              onScore={builder.setScore}
              onComplete={builder.completeEvaluation}
            />
          </motion.div>
        )}

        {builder.state === "results" && (
          <motion.div
            key="results"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.25 }}
          >
            <ResultsDashboard
              currentEvaluation={latestEvaluation}
              history={builder.history}
              onExport={builder.exportEvaluation}
              onNewEvaluation={builder.startNew}
              onRemoveHistoryItem={builder.removeHistoryItem}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation helpers for non-linear flow */}
      {currentIdx > 0 && builder.state !== "generating" && (
        <div className="flex justify-start">
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              builder.goToStep(STEPS[currentIdx - 1].key)
            }
          >
            Back to {STEPS[currentIdx - 1].shortLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
