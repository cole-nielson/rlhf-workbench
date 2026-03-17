import { useState, useCallback, useMemo } from "react";
import {
  DETECTIVE_CHALLENGES,
  type DetectiveChallenge,
} from "@/data/detectiveChallenges";

type DetectiveState = "ready" | "analyzing" | "submitted" | "reviewing";

type DifficultyFilter = "easy" | "medium" | "hard" | "all";

type ScoreEntry = {
  correct: number;
  total: number;
};

type DetectiveScore = {
  correct: number;
  total: number;
  byCategory: Record<string, ScoreEntry>;
};

type DetectiveSession = {
  state: DetectiveState;
  currentChallenge: DetectiveChallenge | null;
  selectedPatterns: string[];
  score: DetectiveScore;
  difficulty: DifficultyFilter;
  challengeHistory: string[];
  noFailuresSelected: boolean;
};

const initialScore: DetectiveScore = {
  correct: 0,
  total: 0,
  byCategory: {},
};

function getFilteredChallenges(
  difficulty: DifficultyFilter,
  history: string[],
): DetectiveChallenge[] {
  return DETECTIVE_CHALLENGES.filter((c) => {
    if (difficulty !== "all" && c.difficulty !== difficulty) return false;
    return !history.includes(c.id);
  });
}

function scoreSubmission(
  selected: string[],
  noFailuresSelected: boolean,
  challenge: DetectiveChallenge,
): { correctCount: number; totalCount: number; missed: string[]; falsePositives: string[] } {
  const expected = challenge.failurePatterns;
  const isTrickQuestion = expected.length === 0;

  if (isTrickQuestion) {
    // Correct answer is "no failures found"
    if (noFailuresSelected && selected.length === 0) {
      return { correctCount: 1, totalCount: 1, missed: [], falsePositives: [] };
    }
    // They selected patterns when there are none
    return {
      correctCount: 0,
      totalCount: selected.length || 1,
      missed: [],
      falsePositives: selected,
    };
  }

  const correctIds = selected.filter((p) => expected.includes(p));
  const falsePositives = selected.filter((p) => !expected.includes(p));
  const missed = expected.filter((p) => !selected.includes(p));

  const totalCount = correctIds.length + missed.length + falsePositives.length;

  return {
    correctCount: correctIds.length,
    totalCount: Math.max(totalCount, 1),
    missed,
    falsePositives,
  };
}

export function useDetective() {
  const [session, setSession] = useState<DetectiveSession>({
    state: "ready",
    currentChallenge: null,
    selectedPatterns: [],
    score: initialScore,
    difficulty: "easy",
    challengeHistory: [],
    noFailuresSelected: false,
  });

  const availableChallenges = useMemo(
    () => getFilteredChallenges(session.difficulty, session.challengeHistory),
    [session.difficulty, session.challengeHistory],
  );

  const totalForDifficulty = useMemo(() => {
    if (session.difficulty === "all") return DETECTIVE_CHALLENGES.length;
    return DETECTIVE_CHALLENGES.filter(
      (c) => c.difficulty === session.difficulty,
    ).length;
  }, [session.difficulty]);

  const completedCount = totalForDifficulty - availableChallenges.length;
  const isComplete = availableChallenges.length === 0 && session.challengeHistory.length > 0;

  const loadNextChallenge = useCallback(() => {
    setSession((prev) => {
      const remaining = getFilteredChallenges(prev.difficulty, prev.challengeHistory);
      if (remaining.length === 0) {
        return { ...prev, state: "ready", currentChallenge: null };
      }
      const next = remaining[Math.floor(Math.random() * remaining.length)];
      return {
        ...prev,
        state: "analyzing",
        currentChallenge: next,
        selectedPatterns: [],
        noFailuresSelected: false,
      };
    });
  }, []);

  const togglePattern = useCallback((patternName: string) => {
    setSession((prev) => {
      if (prev.state !== "analyzing") return prev;
      const has = prev.selectedPatterns.includes(patternName);
      return {
        ...prev,
        selectedPatterns: has
          ? prev.selectedPatterns.filter((p) => p !== patternName)
          : [...prev.selectedPatterns, patternName],
        noFailuresSelected: false,
      };
    });
  }, []);

  const toggleNoFailures = useCallback(() => {
    setSession((prev) => {
      if (prev.state !== "analyzing") return prev;
      return {
        ...prev,
        noFailuresSelected: !prev.noFailuresSelected,
        selectedPatterns: !prev.noFailuresSelected ? [] : prev.selectedPatterns,
      };
    });
  }, []);

  const submitAnalysis = useCallback(() => {
    setSession((prev) => {
      if (!prev.currentChallenge || prev.state !== "analyzing") return prev;

      const result = scoreSubmission(
        prev.selectedPatterns,
        prev.noFailuresSelected,
        prev.currentChallenge,
      );

      const diffKey = prev.currentChallenge.difficulty;
      const prevCat = prev.score.byCategory[diffKey] ?? { correct: 0, total: 0 };

      return {
        ...prev,
        state: "submitted",
        challengeHistory: [...prev.challengeHistory, prev.currentChallenge.id],
        score: {
          correct: prev.score.correct + result.correctCount,
          total: prev.score.total + result.totalCount,
          byCategory: {
            ...prev.score.byCategory,
            [diffKey]: {
              correct: prevCat.correct + result.correctCount,
              total: prevCat.total + result.totalCount,
            },
          },
        },
      };
    });
  }, []);

  const setDifficulty = useCallback((difficulty: DifficultyFilter) => {
    setSession((prev) => ({
      ...prev,
      difficulty,
      state: "ready",
      currentChallenge: null,
      selectedPatterns: [],
      noFailuresSelected: false,
    }));
  }, []);

  const reset = useCallback(() => {
    setSession({
      state: "ready",
      currentChallenge: null,
      selectedPatterns: [],
      score: initialScore,
      difficulty: session.difficulty,
      challengeHistory: [],
      noFailuresSelected: false,
    });
  }, [session.difficulty]);

  const submissionResult = useMemo(() => {
    if (!session.currentChallenge || session.state !== "submitted") return null;
    return scoreSubmission(
      session.selectedPatterns,
      session.noFailuresSelected,
      session.currentChallenge,
    );
  }, [session.currentChallenge, session.selectedPatterns, session.noFailuresSelected, session.state]);

  return {
    ...session,
    availableChallenges,
    totalForDifficulty,
    completedCount,
    isComplete,
    submissionResult,
    loadNextChallenge,
    togglePattern,
    toggleNoFailures,
    submitAnalysis,
    setDifficulty,
    reset,
  };
}

export type { DetectiveState, DetectiveScore, DifficultyFilter };
