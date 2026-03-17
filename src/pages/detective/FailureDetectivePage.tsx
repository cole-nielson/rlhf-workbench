import { motion } from "framer-motion";
import { RotateCcw, Trophy, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useDetective } from "@/hooks/useDetective";
import type { DifficultyFilter } from "@/hooks/useDetective";
import { OutputAnalyzer } from "@/pages/detective/OutputAnalyzer";
import { ClassificationScorer } from "@/pages/detective/ClassificationScorer";

const difficulties: { value: DifficultyFilter; label: string; color: string }[] = [
  { value: "easy", label: "Easy", color: "#34d399" },
  { value: "medium", label: "Medium", color: "#fbbf24" },
  { value: "hard", label: "Hard", color: "#f87171" },
  { value: "all", label: "All", color: "#818cf8" },
];

function FailureDetectivePage() {
  const detective = useDetective();

  const handleNext = () => {
    if (detective.isComplete) return;
    detective.loadNextChallenge();
  };

  const scorePercent =
    detective.score.total > 0
      ? Math.round((detective.score.correct / detective.score.total) * 100)
      : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-100 flex items-center gap-3">
          <Search size={24} className="text-accent-light" />
          Failure Detective
        </h1>
        <p className="text-sm text-gray-400 mt-1 max-w-2xl">
          Spotting failure patterns in model outputs is a core skill for RLHF
          evaluators. Can you identify what went wrong?
        </p>
      </div>

      {/* Controls row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Difficulty pills */}
        <div className="flex items-center gap-2">
          {difficulties.map((d) => (
            <button
              key={d.value}
              type="button"
              onClick={() => detective.setDifficulty(d.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                detective.difficulty === d.value
                  ? "text-white"
                  : "text-gray-400 bg-surface-raised hover:bg-surface-overlay"
              }`}
              style={
                detective.difficulty === d.value
                  ? { backgroundColor: d.color }
                  : undefined
              }
            >
              {d.label}
            </button>
          ))}
        </div>

        {/* Score display */}
        <div className="flex items-center gap-3">
          {detective.score.total > 0 && (
            <Badge
              text={`${detective.score.correct}/${detective.score.total} (${scorePercent}%)`}
              color="#818cf8"
              variant="outline"
            />
          )}
          <Button variant="ghost" size="sm" onClick={detective.reset}>
            <RotateCcw size={14} />
            Reset
          </Button>
        </div>
      </div>

      {/* Progress bar */}
      {detective.totalForDifficulty > 0 && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>
              Challenge {detective.completedCount} of {detective.totalForDifficulty}
            </span>
            <span>
              {Math.round(
                (detective.completedCount / detective.totalForDifficulty) * 100,
              )}
              % complete
            </span>
          </div>
          <ProgressBar
            current={detective.completedCount}
            total={detective.totalForDifficulty}
          />
        </div>
      )}

      {/* Main content */}
      {detective.state === "ready" && !detective.isComplete && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-16 gap-4"
        >
          <div className="text-center space-y-2">
            <p className="text-gray-300">
              {detective.completedCount === 0
                ? "Ready to test your pattern detection skills?"
                : "Ready for the next challenge?"}
            </p>
            <p className="text-xs text-gray-500">
              {detective.availableChallenges.length} challenge
              {detective.availableChallenges.length !== 1 ? "s" : ""} remaining
              at this difficulty
            </p>
          </div>
          <Button variant="primary" size="lg" onClick={detective.loadNextChallenge}>
            {detective.completedCount === 0 ? "Start" : "Continue"}
          </Button>
        </motion.div>
      )}

      {detective.state === "analyzing" && detective.currentChallenge && (
        <motion.div
          key={detective.currentChallenge.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <OutputAnalyzer
            challenge={detective.currentChallenge}
            selectedPatterns={detective.selectedPatterns}
            noFailuresSelected={detective.noFailuresSelected}
            onTogglePattern={detective.togglePattern}
            onToggleNoFailures={detective.toggleNoFailures}
            onSubmit={detective.submitAnalysis}
          />
        </motion.div>
      )}

      {detective.state === "submitted" &&
        detective.currentChallenge &&
        detective.submissionResult && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ClassificationScorer
              challenge={detective.currentChallenge}
              selectedPatterns={detective.selectedPatterns}
              noFailuresSelected={detective.noFailuresSelected}
              submissionResult={detective.submissionResult}
              score={detective.score}
              onNext={handleNext}
              hasMore={detective.availableChallenges.length > 0}
            />
          </motion.div>
        )}

      {detective.isComplete && detective.state === "ready" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="py-12"
        >
          <Card className="text-center !p-8">
            <Trophy size={40} className="mx-auto text-yellow-400 mb-4" />
            <h2 className="text-xl font-bold text-gray-100 mb-2">
              All challenges complete!
            </h2>
            <p className="text-sm text-gray-400 mb-4">
              Final score: {detective.score.correct}/{detective.score.total} (
              {scorePercent}%)
            </p>

            {/* Per-difficulty breakdown */}
            <div className="flex justify-center gap-6 mb-6">
              {Object.entries(detective.score.byCategory).map(([key, val]) => (
                <div key={key} className="text-center">
                  <p className="text-xs text-gray-500 capitalize">{key}</p>
                  <p className="text-sm font-semibold text-gray-200">
                    {val.correct}/{val.total}
                  </p>
                </div>
              ))}
            </div>

            <Button variant="primary" size="md" onClick={detective.reset}>
              <RotateCcw size={14} />
              Play again
            </Button>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

export default FailureDetectivePage;
