import { useState, useEffect } from "react";
import { MODELS } from "@/data/models";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type EnrichedModelInfo = {
  id: string;
  name: string;
  provider: string;
  description: string;
  contextWindow?: number;
  inputCostPer1M?: string;
  outputCostPer1M?: string;
  isAvailable: boolean;
};

type OpenRouterModelEntry = {
  id: string;
  name?: string;
  context_length?: number;
  pricing?: {
    prompt?: string;
    completion?: string;
  };
};

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const CACHE_KEY = "rlhf-workbench:model-info";

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useModelInfo() {
  const [models, setModels] = useState<EnrichedModelInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchModels() {
      // Check sessionStorage cache first
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        try {
          const parsed = JSON.parse(cached) as EnrichedModelInfo[];
          if (!cancelled) {
            setModels(parsed);
            setIsLoading(false);
          }
          return;
        } catch {
          sessionStorage.removeItem(CACHE_KEY);
        }
      }

      try {
        const res = await fetch("https://openrouter.ai/api/v1/models");
        if (!res.ok) throw new Error("Failed to fetch models");

        const json = await res.json();
        const remoteModels: OpenRouterModelEntry[] = json?.data ?? [];

        const remoteMap = new Map<string, OpenRouterModelEntry>();
        for (const m of remoteModels) {
          remoteMap.set(m.id, m);
        }

        const enriched: EnrichedModelInfo[] = MODELS.map((def) => {
          const remote = remoteMap.get(def.id);
          const costToDisplay = (raw?: string) => {
            if (!raw) return undefined;
            const perToken = parseFloat(raw);
            if (isNaN(perToken)) return undefined;
            const perMillion = perToken * 1_000_000;
            return `$${perMillion.toFixed(2)}`;
          };

          return {
            id: def.id,
            name: def.name,
            provider: def.provider,
            description: def.description,
            contextWindow: remote?.context_length,
            inputCostPer1M: costToDisplay(remote?.pricing?.prompt),
            outputCostPer1M: costToDisplay(remote?.pricing?.completion),
            isAvailable: !!remote,
          };
        });

        if (!cancelled) {
          setModels(enriched);
          sessionStorage.setItem(CACHE_KEY, JSON.stringify(enriched));
        }
      } catch {
        // Fallback to static data
        const fallback: EnrichedModelInfo[] = MODELS.map((def) => ({
          id: def.id,
          name: def.name,
          provider: def.provider,
          description: def.description,
          isAvailable: true,
        }));

        if (!cancelled) {
          setModels(fallback);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchModels();

    return () => {
      cancelled = true;
    };
  }, []);

  return { models, isLoading };
}
