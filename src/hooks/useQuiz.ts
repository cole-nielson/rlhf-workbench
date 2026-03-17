import { useState, useCallback, useEffect } from "react";
import { QUIZ_QUESTIONS } from "@/data/quizQuestions";
import type { QuizQuestion } from "@/data/quizQuestions";

type QuizState = "not-started" | "in-progress" | "completed";

type QuizSession = {
  state: QuizState;
  currentIndex: number;
  answers: (number | null)[];
  questionOrder: number[];
  score: number;
  sectionScores: Record<string, { correct: number; total: number }>;
};

const STORAGE_KEY = "rlhf-quiz-progress";

const defaultSession: QuizSession = {
  state: "not-started",
  currentIndex: 0,
  answers: [],
  questionOrder: [],
  score: 0,
  sectionScores: {},
};

/** Fisher-Yates shuffle (in-place). Returns a new array. */
function shuffleArray(length: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Pure function: calculate section-level scores from answers + question order. */
export function calculateSectionScores(
  answers: (number | null)[],
  questionOrder: number[],
  questions: QuizQuestion[] = QUIZ_QUESTIONS,
): Record<string, { correct: number; total: number }> {
  const scores: Record<string, { correct: number; total: number }> = {};

  for (let i = 0; i < questionOrder.length; i++) {
    const q = questions[questionOrder[i]];
    if (!scores[q.section]) {
      scores[q.section] = { correct: 0, total: 0 };
    }
    scores[q.section].total += 1;
    if (answers[i] === q.correct) {
      scores[q.section].correct += 1;
    }
  }

  return scores;
}

/** Pure function: calculate total score (number correct). */
export function calculateScore(
  answers: (number | null)[],
  questionOrder: number[],
  questions: QuizQuestion[] = QUIZ_QUESTIONS,
): number {
  let correct = 0;
  for (let i = 0; i < questionOrder.length; i++) {
    const q = questions[questionOrder[i]];
    if (answers[i] === q.correct) {
      correct += 1;
    }
  }
  return correct;
}

function loadFromStorage(): QuizSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as QuizSession;
  } catch {
    return null;
  }
}

function saveToStorage(session: QuizSession) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Storage full or unavailable; silently ignore.
  }
}

export function useQuiz() {
  const [session, setSession] = useState<QuizSession>(() => {
    return loadFromStorage() ?? defaultSession;
  });

  const hasSavedProgress =
    session.state === "in-progress" || session.state === "completed";

  // Persist to localStorage whenever session changes (only when in-progress or completed).
  useEffect(() => {
    if (session.state !== "not-started") {
      saveToStorage(session);
    }
  }, [session]);

  const startQuiz = useCallback(() => {
    const order = shuffleArray(QUIZ_QUESTIONS.length);
    const newSession: QuizSession = {
      state: "in-progress",
      currentIndex: 0,
      answers: new Array(QUIZ_QUESTIONS.length).fill(null),
      questionOrder: order,
      score: 0,
      sectionScores: {},
    };
    setSession(newSession);
    saveToStorage(newSession);
  }, []);

  const resumeQuiz = useCallback(() => {
    // Session is already loaded from localStorage via initial state.
    // Just ensure state is in-progress.
    if (session.state === "completed") {
      // If completed, let them view results as-is.
      return;
    }
  }, [session.state]);

  const answerQuestion = useCallback(
    (optionIndex: number) => {
      setSession((prev) => {
        if (prev.state !== "in-progress") return prev;
        if (prev.answers[prev.currentIndex] !== null) return prev; // Already answered

        const newAnswers = [...prev.answers];
        newAnswers[prev.currentIndex] = optionIndex;

        const newScore = calculateScore(newAnswers, prev.questionOrder);
        const newSectionScores = calculateSectionScores(
          newAnswers,
          prev.questionOrder,
        );

        return {
          ...prev,
          answers: newAnswers,
          score: newScore,
          sectionScores: newSectionScores,
        };
      });
    },
    [],
  );

  const nextQuestion = useCallback(() => {
    setSession((prev) => {
      if (prev.state !== "in-progress") return prev;
      const nextIdx = prev.currentIndex + 1;

      if (nextIdx >= QUIZ_QUESTIONS.length) {
        return { ...prev, state: "completed" as const };
      }

      return { ...prev, currentIndex: nextIdx };
    });
  }, []);

  const prevQuestion = useCallback(() => {
    setSession((prev) => {
      if (prev.state !== "in-progress") return prev;
      if (prev.currentIndex <= 0) return prev;
      return { ...prev, currentIndex: prev.currentIndex - 1 };
    });
  }, []);

  const resetQuiz = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSession(defaultSession);
  }, []);

  const currentQuestion =
    session.state !== "not-started" && session.questionOrder.length > 0
      ? QUIZ_QUESTIONS[session.questionOrder[session.currentIndex]]
      : null;

  const currentAnswer =
    session.state === "in-progress"
      ? session.answers[session.currentIndex]
      : null;

  const totalQuestions = QUIZ_QUESTIONS.length;

  return {
    session,
    hasSavedProgress,
    currentQuestion,
    currentAnswer,
    totalQuestions,
    startQuiz,
    resumeQuiz,
    answerQuestion,
    nextQuestion,
    prevQuestion,
    resetQuiz,
  };
}
