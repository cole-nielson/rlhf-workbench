import { useState } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { CheckCircle, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { RubricCriterion, Score } from "@/hooks/useEvaluationBuilder";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Props = {
  modelResponse: string;
  rubric: RubricCriterion[];
  scores: Score[];
  weightedTotal: number;
  allScored: boolean;
  onScore: (criterionId: string, value: number, notes: string) => void;
  onComplete: () => void;
};

// ---------------------------------------------------------------------------
// Response viewer (simple markdown card, not the arena-specific one)
// ---------------------------------------------------------------------------

function ResponseViewer({ response }: { response: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="bg-surface-raised border border-border-subtle rounded-xl overflow-hidden h-full flex flex-col">
      <div className="flex items-center justify-between px-5 py-3 border-b border-border-subtle">
        <span className="text-sm font-medium text-gray-300">
          Model Response
        </span>
        <button
          onClick={handleCopy}
          className="p-1.5 rounded-md text-gray-400 hover:text-gray-200 hover:bg-white/5 transition-colors"
          aria-label="Copy response"
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
        </button>
      </div>
      <div className="flex-1 px-5 py-4 overflow-y-auto max-h-[32rem]">
        <div className="prose prose-invert prose-sm max-w-none prose-pre:bg-black/30 prose-pre:border prose-pre:border-border-subtle prose-code:text-indigo-300 prose-headings:text-gray-100 prose-p:text-gray-300 prose-li:text-gray-300 prose-strong:text-gray-200 prose-a:text-indigo-400">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight]}
          >
            {response}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Score input for a single criterion
// ---------------------------------------------------------------------------

function CriterionScorer({
  criterion,
  currentScore,
  onScore,
}: {
  criterion: RubricCriterion;
  currentScore: Score | undefined;
  onScore: (criterionId: string, value: number, notes: string) => void;
}) {
  const [notes, setNotes] = useState(currentScore?.notes ?? "");

  return (
    <div className="bg-surface-raised border border-border-subtle rounded-xl p-4 space-y-3">
      <div>
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-gray-100">
            {criterion.name}
          </h4>
          <span className="text-xs text-gray-500">
            weight: {criterion.weight}
          </span>
        </div>
        {criterion.description && (
          <p className="text-xs text-gray-400 mt-0.5">
            {criterion.description}
          </p>
        )}
      </div>

      {/* Score buttons */}
      <div className="flex gap-1.5 flex-wrap">
        {Array.from({ length: criterion.scale }, (_, i) => i + 1).map(
          (val) => {
            const isSelected = currentScore?.value === val;
            return (
              <button
                key={val}
                onClick={() => onScore(criterion.id, val, notes)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                  isSelected
                    ? "bg-accent text-white ring-2 ring-accent/50"
                    : "bg-surface text-gray-400 border border-border-subtle hover:border-border-strong hover:text-gray-200"
                }`}
              >
                {val}
              </button>
            );
          },
        )}
      </div>

      {/* Notes */}
      <textarea
        value={notes}
        onChange={(e) => {
          setNotes(e.target.value);
          if (currentScore) {
            onScore(criterion.id, currentScore.value, e.target.value);
          }
        }}
        placeholder="Optional notes..."
        rows={2}
        className="w-full bg-surface border border-border-subtle rounded-lg px-3 py-2 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-accent/50 resize-none"
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function ScoringInterface({
  modelResponse,
  rubric,
  scores,
  weightedTotal,
  allScored,
  onScore,
  onComplete,
}: Props) {
  const scoredCount = scores.length;
  const totalCount = rubric.length;

  return (
    <div className="space-y-6">
      {/* Two-column layout (stacks on medium and below) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: response */}
        <div>
          <ResponseViewer response={modelResponse} />
        </div>

        {/* Right: scoring form */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-200">
              Score Each Criterion
            </h3>
            <span className="text-xs text-gray-500">
              {scoredCount} / {totalCount} scored
            </span>
          </div>

          <div className="space-y-3 max-h-[32rem] overflow-y-auto pr-1">
            {rubric.map((criterion) => (
              <CriterionScorer
                key={criterion.id}
                criterion={criterion}
                currentScore={scores.find(
                  (s) => s.criterionId === criterion.id,
                )}
                onScore={onScore}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar: running total + complete button */}
      <motion.div
        layout
        className="flex items-center justify-between bg-surface-raised border border-border-subtle rounded-xl px-5 py-4"
      >
        <div>
          <span className="text-xs text-gray-400 block">Weighted Total</span>
          <span className="text-2xl font-bold text-gray-100">
            {scoredCount > 0 ? `${Math.round(weightedTotal)}%` : "--"}
          </span>
        </div>

        <Button
          variant="primary"
          size="md"
          disabled={!allScored}
          onClick={onComplete}
        >
          <CheckCircle size={16} />
          Complete Evaluation
        </Button>
      </motion.div>
    </div>
  );
}
