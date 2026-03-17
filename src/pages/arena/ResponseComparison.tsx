import { ModelResponseCard } from "@/components/shared/ModelResponseCard";
import { VotingInterface } from "./VotingInterface";
import { MODELS } from "@/data/models";
import type { ComparisonResult, ArenaState } from "@/hooks/useModelComparison";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Props = {
  state: ArenaState;
  comparison: ComparisonResult | null;
  onVote: (winner: "A" | "B") => void;
  onDownload: () => void;
  onNewComparison: () => void;
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getProvider(id: string): string {
  return MODELS.find((m) => m.id === id)?.provider ?? "";
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ResponseComparison({
  state,
  comparison,
  onVote,
  onDownload,
  onNewComparison,
}: Props) {
  if (!comparison && state !== "generating") return null;

  const isGenerating = state === "generating";
  const isVoting = state === "voting";
  const isRevealed = state === "revealed";

  return (
    <div className="space-y-4">
      {/* Side-by-side cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 relative">
        {/* Model A */}
        <ModelResponseCard
          label="Model A"
          response={comparison?.modelA.response ?? ""}
          error={comparison?.modelA.error}
          isLoading={isGenerating}
          isRevealed={isRevealed}
          modelName={isRevealed ? comparison?.modelA.name : undefined}
          provider={
            isRevealed && comparison
              ? getProvider(comparison.modelA.id)
              : undefined
          }
          isWinner={isRevealed && comparison?.winner === "A"}
          isLoser={isRevealed && comparison?.winner === "B"}
          eloChange={isRevealed ? comparison?.eloChangeA : undefined}
        />

        {/* VS divider - visible on large screens between cards */}
        <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
          <span className="flex items-center justify-center w-10 h-10 rounded-full bg-surface border border-border-subtle text-xs font-bold text-gray-400">
            VS
          </span>
        </div>

        {/* VS divider - visible on small screens between stacked cards */}
        <div className="flex lg:hidden items-center justify-center -my-1">
          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-surface border border-border-subtle text-xs font-bold text-gray-400">
            VS
          </span>
        </div>

        {/* Model B */}
        <ModelResponseCard
          label="Model B"
          response={comparison?.modelB.response ?? ""}
          error={comparison?.modelB.error}
          isLoading={isGenerating}
          isRevealed={isRevealed}
          modelName={isRevealed ? comparison?.modelB.name : undefined}
          provider={
            isRevealed && comparison
              ? getProvider(comparison.modelB.id)
              : undefined
          }
          isWinner={isRevealed && comparison?.winner === "B"}
          isLoser={isRevealed && comparison?.winner === "A"}
          eloChange={isRevealed ? comparison?.eloChangeB : undefined}
        />
      </div>

      {/* Voting interface */}
      {(isVoting || isRevealed) && (
        <VotingInterface
          isRevealed={isRevealed}
          onVote={onVote}
          onDownload={onDownload}
          onNewComparison={onNewComparison}
          winner={comparison?.winner}
        />
      )}
    </div>
  );
}
