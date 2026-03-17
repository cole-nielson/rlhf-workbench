import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lightbulb, ShieldOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { FailurePatternCard } from "@/components/shared/FailurePatternCard";
import { FAILURE_CATEGORIES } from "@/data/failurePatterns";
import type { DetectiveChallenge } from "@/data/detectiveChallenges";

type OutputAnalyzerProps = {
  challenge: DetectiveChallenge;
  selectedPatterns: string[];
  noFailuresSelected: boolean;
  onTogglePattern: (name: string) => void;
  onToggleNoFailures: () => void;
  onSubmit: () => void;
};

const difficultyColors: Record<string, string> = {
  easy: "#34d399",
  medium: "#fbbf24",
  hard: "#f87171",
};

function OutputAnalyzer({
  challenge,
  selectedPatterns,
  noFailuresSelected,
  onTogglePattern,
  onToggleNoFailures,
  onSubmit,
}: OutputAnalyzerProps) {
  const [revealedHints, setRevealedHints] = useState(0);
  const hints = challenge.hints ?? [];

  const canSubmit = selectedPatterns.length > 0 || noFailuresSelected;

  const revealNextHint = () => {
    setRevealedHints((prev) => Math.min(prev + 1, hints.length));
  };

  return (
    <div className="space-y-6">
      {/* Difficulty badge */}
      <div className="flex items-center gap-3">
        <Badge
          text={challenge.difficulty.toUpperCase()}
          color={difficultyColors[challenge.difficulty]}
        />
        <span className="text-xs text-gray-500">Challenge {challenge.id}</span>
      </div>

      {/* Prompt context */}
      <div className="border-l-4 border-accent/40 pl-4 py-2">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
          Prompt
        </p>
        <p className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
          {challenge.prompt}
        </p>
      </div>

      {/* Model output */}
      <Card className="!bg-surface-overlay">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
          Model Response
        </p>
        <div className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap font-mono">
          {challenge.modelOutput}
        </div>
      </Card>

      {/* Hints */}
      {hints.length > 0 && (
        <div className="flex flex-wrap items-start gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={revealNextHint}
            disabled={revealedHints >= hints.length}
          >
            <Lightbulb size={14} />
            {revealedHints >= hints.length
              ? "No more hints"
              : `Reveal hint (${revealedHints}/${hints.length})`}
          </Button>
          <AnimatePresence>
            {hints.slice(0, revealedHints).map((hint, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs text-yellow-300/80 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-1.5"
              >
                {hint}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Pattern selection */}
      <div>
        <h3 className="text-sm font-semibold text-gray-200 mb-1">
          What failure patterns do you see?
        </h3>
        <p className="text-xs text-gray-500 mb-4">
          Select every pattern present in the model output, or mark it as having no failures.
        </p>

        {FAILURE_CATEGORIES.map((category) => (
          <div key={category.id} className="mb-5">
            <h4
              className="text-xs font-semibold uppercase tracking-wide mb-2"
              style={{ color: category.color }}
            >
              {category.name}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {category.patterns.map((pattern) => (
                <FailurePatternCard
                  key={pattern.name}
                  pattern={pattern}
                  categoryColor={category.color}
                  selectable
                  selected={selectedPatterns.includes(pattern.name)}
                  onToggle={() => onTogglePattern(pattern.name)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Submit area */}
      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border-subtle">
        <Button
          variant={noFailuresSelected ? "primary" : "secondary"}
          size="md"
          onClick={onToggleNoFailures}
        >
          <ShieldOff size={16} />
          No failures found
        </Button>

        <Button
          variant="primary"
          size="lg"
          onClick={onSubmit}
          disabled={!canSubmit}
        >
          Submit analysis
        </Button>

        {!canSubmit && (
          <span className="text-xs text-gray-500">
            Select at least one pattern or mark as no failures
          </span>
        )}
      </div>
    </div>
  );
}

export { OutputAnalyzer };
