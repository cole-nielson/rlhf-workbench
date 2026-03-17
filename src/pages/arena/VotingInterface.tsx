import { motion, AnimatePresence } from "framer-motion";
import { Download, RotateCcw, Trophy } from "lucide-react";
import { Button } from "@/components/ui/Button";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Props = {
  isRevealed: boolean;
  onVote: (winner: "A" | "B") => void;
  onDownload: () => void;
  onNewComparison: () => void;
  winner?: "A" | "B";
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function VotingInterface({
  isRevealed,
  onVote,
  onDownload,
  onNewComparison,
  winner,
}: Props) {
  return (
    <div aria-live="polite" className="space-y-3">
      <AnimatePresence mode="wait">
        {!isRevealed ? (
          <motion.div
            key="vote-buttons"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <p className="text-sm text-gray-400 font-medium shrink-0">
              Which response is better?
            </p>
            <div className="flex gap-3 flex-1">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onVote("A")}
                className="flex-1 rounded-xl border-2 border-indigo-500/30 bg-indigo-500/10 px-5 py-3 text-sm font-semibold text-indigo-300 hover:border-indigo-500/60 hover:bg-indigo-500/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <Trophy size={16} className="inline mr-2 -mt-0.5" />
                A is better
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onVote("B")}
                className="flex-1 rounded-xl border-2 border-violet-500/30 bg-violet-500/10 px-5 py-3 text-sm font-semibold text-violet-300 hover:border-violet-500/60 hover:bg-violet-500/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                <Trophy size={16} className="inline mr-2 -mt-0.5" />
                B is better
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="post-vote"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <p className="text-sm text-green-400 font-medium">
              You voted for {winner === "A" ? "Model A" : "Model B"}. Names
              revealed above.
            </p>
            <div className="flex gap-2 sm:ml-auto">
              <Button
                variant="secondary"
                size="sm"
                onClick={onDownload}
              >
                <Download size={14} />
                Download
              </Button>
              <Button size="sm" onClick={onNewComparison}>
                <RotateCcw size={14} />
                New comparison
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
