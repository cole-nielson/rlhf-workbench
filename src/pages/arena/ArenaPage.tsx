import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Swords, ChevronRight } from "lucide-react";
import { useModelComparison } from "@/hooks/useModelComparison";
import { PromptInput } from "./PromptInput";
import { ResponseComparison } from "./ResponseComparison";
import { EloLeaderboard } from "./EloLeaderboard";

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ArenaPage() {
  const {
    state,
    comparison,
    startComparison,
    vote,
    reset,
    downloadComparison,
  } = useModelComparison();

  const [leaderboardCollapsed, setLeaderboardCollapsed] = useState(false);

  const handleSubmit = useCallback(
    (
      prompt: string,
      modelA: string | undefined,
      modelB: string | undefined,
      category: string | undefined,
    ) => {
      startComparison(prompt, modelA, modelB, category);
    },
    [startComparison],
  );

  const isWorking = state === "selecting" || state === "generating";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-accent/15">
            <Swords size={18} className="text-accent-light" />
          </div>
          <h1 className="text-2xl font-bold text-gray-100">Model Arena</h1>
        </div>
        <p className="text-sm text-gray-400 max-w-2xl leading-relaxed">
          Compare AI models head-to-head with blind voting. You pick the better
          response without knowing which model wrote it. This is how real RLHF
          preference data gets collected.
        </p>
      </motion.div>

      {/* Main layout */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left: arena content */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Prompt input - always visible */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 }}
          >
            <PromptInput onSubmit={handleSubmit} isLoading={isWorking} />
          </motion.div>

          {/* Response comparison */}
          {state !== "idle" && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              <ResponseComparison
                state={state}
                comparison={comparison}
                onVote={vote}
                onDownload={downloadComparison}
                onNewComparison={reset}
              />
            </motion.div>
          )}
        </div>

        {/* Right: leaderboard (side panel on desktop, below on mobile) */}
        <div className="lg:w-80 lg:shrink-0">
          <div className="lg:sticky lg:top-6">
            <EloLeaderboard
              collapsed={leaderboardCollapsed}
              onToggle={() => setLeaderboardCollapsed((prev) => !prev)}
            />

            {/* Hint when idle */}
            {state === "idle" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-4 flex items-center gap-2 text-xs text-gray-500 px-2"
              >
                <ChevronRight size={12} />
                <span>
                  Enter a prompt or pick a curated one to get started.
                </span>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
