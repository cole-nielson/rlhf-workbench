import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Download,
  Plus,
  Clock,
  Trash2,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { RubricDisplay } from "@/components/shared/RubricDisplay";
import { MODELS } from "@/data/models";
import type { Evaluation } from "@/hooks/useEvaluationBuilder";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Props = {
  currentEvaluation: Evaluation | null;
  history: Evaluation[];
  onExport: (evaluation: Evaluation) => void;
  onNewEvaluation: (keepRubric: boolean) => void;
  onRemoveHistoryItem: (id: string) => void;
};

// ---------------------------------------------------------------------------
// Score color helper
// ---------------------------------------------------------------------------

function scoreColor(pct: number): string {
  if (pct >= 80) return "#22c55e";
  if (pct >= 60) return "#eab308";
  if (pct >= 40) return "#f97316";
  return "#ef4444";
}

function scoreLabel(pct: number): string {
  if (pct >= 90) return "Excellent";
  if (pct >= 80) return "Good";
  if (pct >= 60) return "Adequate";
  if (pct >= 40) return "Below Average";
  return "Poor";
}

// ---------------------------------------------------------------------------
// Score summary card
// ---------------------------------------------------------------------------

function ScoreSummary({ evaluation }: { evaluation: Evaluation }) {
  const color = scoreColor(evaluation.weightedTotal);
  const modelName =
    MODELS.find((m) => m.id === evaluation.modelId)?.name ??
    evaluation.modelId;

  return (
    <Card className="!p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
        {/* Big score */}
        <div className="text-center shrink-0">
          <div
            className="text-5xl font-bold"
            style={{ color }}
          >
            {Math.round(evaluation.weightedTotal)}%
          </div>
          <div className="text-sm font-medium mt-1" style={{ color }}>
            {scoreLabel(evaluation.weightedTotal)}
          </div>
          <div className="text-xs text-gray-500 mt-1">{modelName}</div>
        </div>

        {/* Per-criterion breakdown */}
        <div className="flex-1 w-full space-y-2.5">
          {evaluation.rubric.map((criterion) => {
            const score = evaluation.scores.find(
              (s) => s.criterionId === criterion.id,
            );
            const pct = score
              ? (score.value / criterion.scale) * 100
              : 0;
            const barColor = scoreColor(pct);

            return (
              <div key={criterion.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-300">{criterion.name}</span>
                  <span className="text-gray-400 font-mono">
                    {score?.value ?? 0}/{criterion.scale}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-surface-overlay overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: barColor }}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{
                      type: "spring",
                      stiffness: 100,
                      damping: 20,
                      delay: 0.1,
                    }}
                  />
                </div>
                {score?.notes && (
                  <p className="text-xs text-gray-500 pl-1">
                    {score.notes}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Bar chart (Tailwind divs)
// ---------------------------------------------------------------------------

function ScoreBarChart({ evaluation }: { evaluation: Evaluation }) {
  return (
    <Card className="!p-5">
      <h3 className="text-sm font-semibold text-gray-200 mb-4">
        Score Distribution
      </h3>
      <div className="flex items-end gap-3 h-40">
        {evaluation.rubric.map((criterion) => {
          const score = evaluation.scores.find(
            (s) => s.criterionId === criterion.id,
          );
          const pct = score
            ? (score.value / criterion.scale) * 100
            : 0;
          const color = scoreColor(pct);

          return (
            <div
              key={criterion.id}
              className="flex-1 flex flex-col items-center gap-1 min-w-0"
            >
              <span className="text-xs font-mono text-gray-400">
                {Math.round(pct)}%
              </span>
              <motion.div
                className="w-full rounded-t-md"
                style={{ backgroundColor: color }}
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(pct, 2)}%` }}
                transition={{
                  type: "spring",
                  stiffness: 80,
                  damping: 15,
                  delay: 0.15,
                }}
              />
              <span className="text-[10px] text-gray-500 text-center leading-tight truncate w-full">
                {criterion.name}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// History list
// ---------------------------------------------------------------------------

function HistoryList({
  history,
  onSelect,
  onExport,
  onRemove,
}: {
  history: Evaluation[];
  onSelect: (e: Evaluation) => void;
  onExport: (e: Evaluation) => void;
  onRemove: (id: string) => void;
}) {
  if (history.length === 0) {
    return (
      <p className="text-sm text-gray-500 py-4">No past evaluations yet.</p>
    );
  }

  return (
    <div className="space-y-2">
      {history.map((evaluation) => {
        const modelName =
          MODELS.find((m) => m.id === evaluation.modelId)?.name ??
          evaluation.modelId;
        const color = scoreColor(evaluation.weightedTotal);
        const date = new Date(evaluation.timestamp);
        const dateStr = date.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });

        return (
          <motion.div
            key={evaluation.id}
            layout
            className="flex items-center gap-3 bg-surface-raised border border-border-subtle rounded-lg px-4 py-3 hover:border-border-strong transition-colors group"
          >
            <button
              onClick={() => onSelect(evaluation)}
              className="flex-1 flex items-center gap-3 text-left min-w-0"
            >
              <span
                className="text-lg font-bold shrink-0 w-14 text-right"
                style={{ color }}
              >
                {Math.round(evaluation.weightedTotal)}%
              </span>
              <div className="min-w-0 flex-1">
                <span className="text-sm text-gray-200 block truncate">
                  {modelName}
                </span>
                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <Clock size={10} />
                  {dateStr}
                  {" / "}
                  {evaluation.rubric.length} criteria
                </span>
              </div>
              <ChevronRight
                size={14}
                className="text-gray-600 group-hover:text-gray-400 transition-colors shrink-0"
              />
            </button>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => onExport(evaluation)}
                className="p-1.5 rounded-md text-gray-500 hover:text-gray-300 hover:bg-white/5 transition-colors"
                aria-label="Export evaluation"
              >
                <Download size={13} />
              </button>
              <button
                onClick={() => onRemove(evaluation.id)}
                className="p-1.5 rounded-md text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                aria-label="Delete evaluation"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function ResultsDashboard({
  currentEvaluation,
  history,
  onExport,
  onNewEvaluation,
  onRemoveHistoryItem,
}: Props) {
  const [viewing, setViewing] = useState<Evaluation | null>(null);
  const active = viewing ?? currentEvaluation;

  return (
    <div className="space-y-6">
      {/* Action bar */}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="primary"
          size="sm"
          onClick={() => onNewEvaluation(true)}
        >
          <RotateCcw size={14} />
          New Evaluation (Keep Rubric)
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onNewEvaluation(false)}
        >
          <Plus size={14} />
          Start Fresh
        </Button>
        {active && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onExport(active)}
            className="ml-auto"
          >
            <Download size={14} />
            Export JSON
          </Button>
        )}
      </div>

      {/* Active evaluation results */}
      {active && (
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-4"
          >
            <ScoreSummary evaluation={active} />
            <ScoreBarChart evaluation={active} />

            {/* Rubric used */}
            <Card className="!p-5">
              <h3 className="text-sm font-semibold text-gray-200 mb-3">
                Rubric Used
              </h3>
              <RubricDisplay rubric={active.rubric} />
            </Card>

            {/* Prompt */}
            <Card className="!p-5">
              <h3 className="text-sm font-semibold text-gray-200 mb-2">
                Prompt
              </h3>
              <p className="text-sm text-gray-400 whitespace-pre-wrap">
                {active.prompt}
              </p>
            </Card>

            {viewing && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewing(null)}
              >
                Back to current evaluation
              </Button>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {/* History */}
      <div>
        <h3 className="text-sm font-semibold text-gray-200 mb-3">
          Evaluation History
        </h3>
        <HistoryList
          history={history}
          onSelect={setViewing}
          onExport={onExport}
          onRemove={onRemoveHistoryItem}
        />
      </div>
    </div>
  );
}
