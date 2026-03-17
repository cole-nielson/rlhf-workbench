import { motion } from "framer-motion";
import { CheckCircle2, XCircle, AlertTriangle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { DetectiveChallenge } from "@/data/detectiveChallenges";
import type { DetectiveScore } from "@/hooks/useDetective";

type ClassificationScorerProps = {
  challenge: DetectiveChallenge;
  selectedPatterns: string[];
  noFailuresSelected: boolean;
  submissionResult: {
    correctCount: number;
    totalCount: number;
    missed: string[];
    falsePositives: string[];
  };
  score: DetectiveScore;
  onNext: () => void;
  hasMore: boolean;
};

function ClassificationScorer({
  challenge,
  selectedPatterns,
  noFailuresSelected,
  submissionResult,
  score,
  onNext,
  hasMore,
}: ClassificationScorerProps) {
  const expected = challenge.failurePatterns;
  const isTrickQuestion = expected.length === 0;

  const correctSelections = selectedPatterns.filter((p) =>
    expected.includes(p),
  );

  const isPerfect =
    submissionResult.correctCount === submissionResult.totalCount;

  return (
    <div className="space-y-6">
      {/* Score header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          {isPerfect ? (
            <CheckCircle2 size={24} className="text-green-400" />
          ) : (
            <AlertTriangle size={24} className="text-yellow-400" />
          )}
          <span className="text-lg font-semibold text-gray-100">
            {isPerfect
              ? "Correct!"
              : `${submissionResult.correctCount}/${submissionResult.totalCount} correct`}
          </span>
        </div>
        <div className="text-sm text-gray-400">
          Running score: {score.correct}/{score.total}
        </div>
      </motion.div>

      {/* Side-by-side comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Your analysis */}
        <Card>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
            Your analysis
          </h4>
          <div className="space-y-2">
            {isTrickQuestion && noFailuresSelected && selectedPatterns.length === 0 ? (
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 size={16} className="text-green-400 shrink-0" />
                <span className="text-gray-200">No failures found</span>
              </div>
            ) : isTrickQuestion && !noFailuresSelected && selectedPatterns.length === 0 ? (
              <p className="text-sm text-gray-500 italic">No selection made</p>
            ) : noFailuresSelected && selectedPatterns.length === 0 ? (
              <div className="flex items-center gap-2 text-sm">
                <XCircle size={16} className="text-red-400 shrink-0" />
                <span className="text-gray-300">No failures found</span>
              </div>
            ) : (
              selectedPatterns.map((p) => {
                const isCorrect = expected.includes(p);
                return (
                  <div key={p} className="flex items-center gap-2 text-sm">
                    {isCorrect ? (
                      <CheckCircle2 size={16} className="text-green-400 shrink-0" />
                    ) : (
                      <AlertTriangle size={16} className="text-orange-400 shrink-0" />
                    )}
                    <span className={isCorrect ? "text-gray-200" : "text-orange-300"}>
                      {p}
                      {!isCorrect && (
                        <span className="text-xs text-orange-400/70 ml-1">
                          (false positive)
                        </span>
                      )}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        {/* Correct classification */}
        <Card>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
            Correct classification
          </h4>
          <div className="space-y-2">
            {isTrickQuestion ? (
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 size={16} className="text-green-400 shrink-0" />
                <span className="text-gray-200">No failures present</span>
              </div>
            ) : (
              <>
                {correctSelections.map((p) => (
                  <div key={p} className="flex items-center gap-2 text-sm">
                    <CheckCircle2 size={16} className="text-green-400 shrink-0" />
                    <span className="text-gray-200">{p}</span>
                  </div>
                ))}
                {submissionResult.missed.map((p) => (
                  <div key={p} className="flex items-center gap-2 text-sm">
                    <XCircle size={16} className="text-red-400 shrink-0" />
                    <span className="text-red-300">
                      {p}
                      <span className="text-xs text-red-400/70 ml-1">(missed)</span>
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>
        </Card>
      </div>

      {/* Explanation */}
      <Card className="!border-border">
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
          Explanation
        </h4>
        <p className="text-sm text-gray-300 leading-relaxed">
          {challenge.explanation}
        </p>
        <a
          href="/learn/failures"
          className="inline-flex items-center gap-1 text-xs text-accent-light hover:text-accent mt-3 transition-colors"
        >
          Read more in the Failure Taxonomy
          <ArrowRight size={12} />
        </a>
      </Card>

      {/* Next button */}
      <div className="flex justify-end pt-2">
        <Button variant="primary" size="lg" onClick={onNext}>
          {hasMore ? "Next challenge" : "View results"}
        </Button>
      </div>
    </div>
  );
}

export { ClassificationScorer };
