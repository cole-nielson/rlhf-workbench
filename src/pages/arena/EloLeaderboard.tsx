import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { RotateCcw, Trophy, ChevronDown, ChevronUp } from "lucide-react";
import { useElo } from "@/hooks/useElo";
import { MODELS } from "@/data/models";
import { Button } from "@/components/ui/Button";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

type Category =
  | "overall"
  | "reasoning"
  | "creativity"
  | "instruction-following"
  | "knowledge"
  | "safety"
  | "code";

const CATEGORIES: { value: Category; label: string }[] = [
  { value: "overall", label: "Overall" },
  { value: "reasoning", label: "Reasoning" },
  { value: "creativity", label: "Creativity" },
  { value: "instruction-following", label: "Instruction" },
  { value: "knowledge", label: "Knowledge" },
  { value: "safety", label: "Safety" },
  { value: "code", label: "Code" },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

type Props = {
  collapsed?: boolean;
  onToggle?: () => void;
};

export function EloLeaderboard({ collapsed, onToggle }: Props) {
  const [activeCategory, setActiveCategory] = useState<Category>("overall");
  const { getRatings, getVoteHistory, resetAll } = useElo();

  const ratings = getRatings(
    activeCategory === "overall" ? undefined : activeCategory,
  );
  const votes = getVoteHistory();

  // Build win/loss record per model
  const records = useMemo(() => {
    const map = new Map<string, { wins: number; losses: number }>();
    for (const v of votes) {
      // Filter by category if needed
      if (activeCategory !== "overall" && v.category !== activeCategory) {
        continue;
      }
      if (!map.has(v.modelA)) map.set(v.modelA, { wins: 0, losses: 0 });
      if (!map.has(v.modelB)) map.set(v.modelB, { wins: 0, losses: 0 });

      if (v.winner === v.modelA) {
        map.get(v.modelA)!.wins++;
        map.get(v.modelB)!.losses++;
      } else {
        map.get(v.modelB)!.wins++;
        map.get(v.modelA)!.losses++;
      }
    }
    return map;
  }, [votes, activeCategory]);

  // Build sorted leaderboard rows
  const rows = useMemo(() => {
    const modelIds = new Set<string>();

    // Include all models that have ratings or records
    for (const id of Object.keys(ratings)) modelIds.add(id);
    for (const id of records.keys()) modelIds.add(id);

    return Array.from(modelIds)
      .map((id) => {
        const model = MODELS.find((m) => m.id === id);
        const record = records.get(id) ?? { wins: 0, losses: 0 };
        return {
          id,
          name: model?.name ?? id,
          provider: model?.provider ?? "",
          elo: ratings[id] ?? 1200,
          wins: record.wins,
          losses: record.losses,
        };
      })
      .sort((a, b) => b.elo - a.elo);
  }, [ratings, records]);

  const isEmpty = rows.length === 0;

  return (
    <div className="bg-surface-raised border border-border-subtle rounded-xl overflow-hidden">
      {/* Header */}
      <button
        type="button"
        onClick={onToggle}
        className="flex items-center justify-between w-full px-5 py-3 text-left hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-2">
          <Trophy size={16} className="text-accent-light" />
          <h3 className="text-sm font-semibold text-gray-100">
            ELO Leaderboard
          </h3>
          {!isEmpty && (
            <span className="text-xs text-gray-500">
              {votes.length} vote{votes.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>
        {onToggle && (
          <span className="text-gray-500">
            {collapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
          </span>
        )}
      </button>

      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            {/* Category filter */}
            <div className="flex gap-1 px-4 pb-3 overflow-x-auto">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setActiveCategory(cat.value)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                    activeCategory === cat.value
                      ? "bg-accent text-white"
                      : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Content */}
            {isEmpty ? (
              <div className="px-5 pb-5">
                <p className="text-xs text-gray-500 text-center py-6">
                  No votes yet. Start a comparison to see rankings here.
                </p>
              </div>
            ) : (
              <div className="px-4 pb-4">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-gray-500 border-b border-border-subtle">
                      <th className="text-left py-2 px-1 font-medium w-8">
                        #
                      </th>
                      <th className="text-left py-2 px-1 font-medium">
                        Model
                      </th>
                      <th className="text-right py-2 px-1 font-medium w-14">
                        ELO
                      </th>
                      <th className="text-right py-2 px-1 font-medium w-14">
                        W/L
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence>
                      {rows.map((row, i) => (
                        <motion.tr
                          key={row.id}
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="border-b border-border-subtle/50 last:border-0"
                        >
                          <td className="py-2 px-1 text-gray-500 font-mono">
                            {i + 1}
                          </td>
                          <td className="py-2 px-1">
                            <span className="text-gray-200 font-medium">
                              {row.name}
                            </span>
                            <span className="text-gray-500 ml-1.5">
                              {row.provider}
                            </span>
                          </td>
                          <td className="py-2 px-1 text-right font-mono text-gray-200">
                            {row.elo}
                          </td>
                          <td className="py-2 px-1 text-right font-mono">
                            <span className="text-green-400">{row.wins}</span>
                            <span className="text-gray-500">/</span>
                            <span className="text-red-400">{row.losses}</span>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>

                {/* Reset button */}
                <div className="mt-3 flex justify-end">
                  <AlertDialog.Root>
                    <AlertDialog.Trigger asChild>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 text-[11px] text-gray-500 hover:text-red-400 transition-colors"
                      >
                        <RotateCcw size={11} />
                        Reset
                      </button>
                    </AlertDialog.Trigger>
                    <AlertDialog.Portal>
                      <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
                      <AlertDialog.Content className="fixed z-50 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-80 rounded-xl border border-zinc-700 bg-zinc-900 p-5 shadow-2xl">
                        <AlertDialog.Title className="text-sm font-semibold text-gray-100">
                          Reset leaderboard?
                        </AlertDialog.Title>
                        <AlertDialog.Description className="mt-2 text-xs text-gray-400">
                          This will clear all ELO ratings, vote history, and
                          per-category data. This cannot be undone.
                        </AlertDialog.Description>
                        <div className="flex justify-end gap-2 mt-4">
                          <AlertDialog.Cancel asChild>
                            <Button variant="secondary" size="sm">
                              Cancel
                            </Button>
                          </AlertDialog.Cancel>
                          <AlertDialog.Action asChild>
                            <button
                              type="button"
                              onClick={resetAll}
                              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-500 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                            >
                              Reset everything
                            </button>
                          </AlertDialog.Action>
                        </div>
                      </AlertDialog.Content>
                    </AlertDialog.Portal>
                  </AlertDialog.Root>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
