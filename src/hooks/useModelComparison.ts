import { useState, useCallback, useRef } from "react";
import { useOpenRouter } from "@/hooks/useOpenRouter";
import { useElo } from "@/hooks/useElo";
import { MODELS } from "@/data/models";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ArenaState =
  | "idle"
  | "selecting"
  | "generating"
  | "voting"
  | "revealed";

export type ComparisonResult = {
  prompt: string;
  category?: string;
  modelA: { id: string; name: string; response: string; error?: string };
  modelB: { id: string; name: string; response: string; error?: string };
  winner?: "A" | "B";
  eloChangeA?: number;
  eloChangeB?: number;
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function pickRandomPair(excludeIds?: string[]): [string, string] {
  const available = MODELS.filter((m) => !excludeIds?.includes(m.id));
  if (available.length < 2) {
    // Fallback: just pick from all models
    const shuffled = [...MODELS].sort(() => Math.random() - 0.5);
    return [shuffled[0].id, shuffled[1].id];
  }
  const shuffled = [...available].sort(() => Math.random() - 0.5);
  return [shuffled[0].id, shuffled[1].id];
}

function getModelName(id: string): string {
  return MODELS.find((m) => m.id === id)?.name ?? id;
}

function formatTimestamp(): string {
  return new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useModelComparison() {
  const [state, setState] = useState<ArenaState>("idle");
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);

  const { generate } = useOpenRouter();
  const { recordVote } = useElo();

  // Use a second instance for parallel generation
  const { generate: generateB } = useOpenRouter();

  const abortedRef = useRef(false);

  const startComparison = useCallback(
    async (
      prompt: string,
      modelA?: string,
      modelB?: string,
      category?: string,
    ) => {
      abortedRef.current = false;
      setState("selecting");

      // Pick models
      let idA: string;
      let idB: string;
      if (modelA && modelB) {
        idA = modelA;
        idB = modelB;
      } else {
        [idA, idB] = pickRandomPair();
      }

      // Randomize which is "A" and which is "B" for blind mode
      if (Math.random() > 0.5) {
        [idA, idB] = [idB, idA];
      }

      const result: ComparisonResult = {
        prompt,
        category,
        modelA: { id: idA, name: getModelName(idA), response: "", error: undefined },
        modelB: { id: idB, name: getModelName(idB), response: "", error: undefined },
      };

      setState("generating");

      const messages = [{ role: "user" as const, content: prompt }];

      // Generate both in parallel
      const [resA, resB] = await Promise.allSettled([
        generate(idA, messages),
        generateB(idB, messages),
      ]);

      if (abortedRef.current) return;

      if (resA.status === "fulfilled") {
        result.modelA.response = resA.value;
      } else {
        result.modelA.error =
          "This model didn't respond. Try another comparison.";
      }

      if (resB.status === "fulfilled") {
        result.modelB.response = resB.value;
      } else {
        result.modelB.error =
          "This model didn't respond. Try another comparison.";
      }

      setComparison(result);
      setState("voting");
    },
    [generate, generateB],
  );

  const vote = useCallback(
    (winner: "A" | "B") => {
      if (!comparison) return;

      const { eloChangeA, eloChangeB } = recordVote(
        comparison.modelA.id,
        comparison.modelB.id,
        winner,
        comparison.category,
      );

      setComparison((prev) =>
        prev ? { ...prev, winner, eloChangeA, eloChangeB } : prev,
      );
      setState("revealed");
    },
    [comparison, recordVote],
  );

  const reset = useCallback(() => {
    abortedRef.current = true;
    setState("idle");
    setComparison(null);
  }, []);

  const downloadComparison = useCallback(() => {
    if (!comparison) return;

    const winnerName =
      comparison.winner === "A"
        ? comparison.modelA.name
        : comparison.modelB.name;

    const md = [
      `# Arena Comparison - ${new Date().toLocaleDateString()}`,
      "",
      "## Prompt",
      comparison.prompt,
      "",
      `## Response A - ${comparison.modelA.name}`,
      comparison.modelA.error ?? comparison.modelA.response,
      "",
      `## Response B - ${comparison.modelB.name}`,
      comparison.modelB.error ?? comparison.modelB.response,
      "",
      `## Vote: ${winnerName}`,
    ].join("\n");

    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `arena-comparison-${formatTimestamp()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }, [comparison]);

  return {
    state,
    comparison,
    startComparison,
    vote,
    reset,
    downloadComparison,
  };
}
