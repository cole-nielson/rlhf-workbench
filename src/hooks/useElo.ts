import { useCallback, useSyncExternalStore } from "react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type EloRatings = Record<string, number>;

export type VoteRecord = {
  modelA: string;
  modelB: string;
  winner: string;
  category?: string;
  timestamp: number;
  eloChangeA: number;
  eloChangeB: number;
};

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const STARTING_RATING = 1200;
const K_FACTOR = 32;

const STORAGE_KEY_ELO = "rlhf-workbench-elo";
const STORAGE_KEY_VOTES = "rlhf-workbench-votes";

function categoryKey(category: string) {
  return `rlhf-workbench-elo-${category}`;
}

// ---------------------------------------------------------------------------
// Pure ELO calculation (exported separately for testing)
// ---------------------------------------------------------------------------

/**
 * Calculates new ELO ratings after a match.
 * @returns [newRatingA, newRatingB]
 */
export function calculateElo(
  ratingA: number,
  ratingB: number,
  aWins: boolean,
): [number, number] {
  const expectedA = 1 / (1 + 10 ** ((ratingB - ratingA) / 400));
  const expectedB = 1 - expectedA;

  const scoreA = aWins ? 1 : 0;
  const scoreB = aWins ? 0 : 1;

  const newA = Math.round(ratingA + K_FACTOR * (scoreA - expectedA));
  const newB = Math.round(ratingB + K_FACTOR * (scoreB - expectedB));

  return [newA, newB];
}

// ---------------------------------------------------------------------------
// localStorage helpers
// ---------------------------------------------------------------------------

function readRatings(key: string): EloRatings {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as EloRatings) : {};
  } catch {
    return {};
  }
}

function writeRatings(key: string, ratings: EloRatings) {
  localStorage.setItem(key, JSON.stringify(ratings));
}

function readVotes(): VoteRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_VOTES);
    return raw ? (JSON.parse(raw) as VoteRecord[]) : [];
  } catch {
    return [];
  }
}

function writeVotes(votes: VoteRecord[]) {
  localStorage.setItem(STORAGE_KEY_VOTES, JSON.stringify(votes));
}

// ---------------------------------------------------------------------------
// External store for reactivity across components
// ---------------------------------------------------------------------------

let storeVersion = 0;
const listeners = new Set<() => void>();

function emitChange() {
  storeVersion++;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return storeVersion;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useElo() {
  // Subscribe so components re-render when ratings change
  useSyncExternalStore(subscribe, getSnapshot);

  const getRatings = useCallback((category?: string): EloRatings => {
    const key = category ? categoryKey(category) : STORAGE_KEY_ELO;
    return readRatings(key);
  }, []);

  const getRating = useCallback(
    (modelId: string, category?: string): number => {
      const ratings = getRatings(category);
      return ratings[modelId] ?? STARTING_RATING;
    },
    [getRatings],
  );

  const getVoteHistory = useCallback((): VoteRecord[] => {
    return readVotes();
  }, []);

  const recordVote = useCallback(
    (
      modelA: string,
      modelB: string,
      winner: "A" | "B",
      category?: string,
    ): { eloChangeA: number; eloChangeB: number } => {
      // Overall ratings
      const overall = readRatings(STORAGE_KEY_ELO);
      const ratingA = overall[modelA] ?? STARTING_RATING;
      const ratingB = overall[modelB] ?? STARTING_RATING;
      const aWins = winner === "A";

      const [newA, newB] = calculateElo(ratingA, ratingB, aWins);
      overall[modelA] = newA;
      overall[modelB] = newB;
      writeRatings(STORAGE_KEY_ELO, overall);

      const eloChangeA = newA - ratingA;
      const eloChangeB = newB - ratingB;

      // Category ratings
      if (category) {
        const catKey = categoryKey(category);
        const catRatings = readRatings(catKey);
        const catRatingA = catRatings[modelA] ?? STARTING_RATING;
        const catRatingB = catRatings[modelB] ?? STARTING_RATING;
        const [catNewA, catNewB] = calculateElo(catRatingA, catRatingB, aWins);
        catRatings[modelA] = catNewA;
        catRatings[modelB] = catNewB;
        writeRatings(catKey, catRatings);
      }

      // Vote history
      const votes = readVotes();
      votes.push({
        modelA,
        modelB,
        winner: aWins ? modelA : modelB,
        category,
        timestamp: Date.now(),
        eloChangeA,
        eloChangeB,
      });
      writeVotes(votes);

      emitChange();
      return { eloChangeA, eloChangeB };
    },
    [],
  );

  const resetAll = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY_ELO);
    localStorage.removeItem(STORAGE_KEY_VOTES);

    // Remove all category keys
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith("rlhf-workbench-elo-")) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));

    emitChange();
  }, []);

  return {
    getRatings,
    getRating,
    getVoteHistory,
    recordVote,
    resetAll,
  };
}
