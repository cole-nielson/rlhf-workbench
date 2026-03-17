import { describe, it, expect } from "vitest";
import { calculateScore, calculateSectionScores } from "../useQuiz";
import type { QuizQuestion } from "@/data/quizQuestions";

const MOCK_QUESTIONS: QuizQuestion[] = [
  {
    question: "Q1",
    options: ["A", "B", "C", "D"],
    correct: 0,
    explanation: "Explanation 1",
    section: "Pipeline",
  },
  {
    question: "Q2",
    options: ["A", "B", "C", "D"],
    correct: 1,
    explanation: "Explanation 2",
    section: "Pipeline",
  },
  {
    question: "Q3",
    options: ["A", "B", "C", "D"],
    correct: 2,
    explanation: "Explanation 3",
    section: "Alignment",
  },
  {
    question: "Q4",
    options: ["A", "B", "C", "D"],
    correct: 3,
    explanation: "Explanation 4",
    section: "Failures",
  },
  {
    question: "Q5",
    options: ["A", "B", "C", "D"],
    correct: 0,
    explanation: "Explanation 5",
    section: "Evaluation",
  },
];

// Identity order: question i is at position i
const ORDER = [0, 1, 2, 3, 4];

describe("calculateScore", () => {
  it("all correct = 100%", () => {
    const answers = [0, 1, 2, 3, 0];
    const score = calculateScore(answers, ORDER, MOCK_QUESTIONS);
    expect(score).toBe(5);
  });

  it("all wrong = 0%", () => {
    const answers = [3, 3, 3, 0, 3];
    const score = calculateScore(answers, ORDER, MOCK_QUESTIONS);
    expect(score).toBe(0);
  });

  it("partial scores calculate correctly", () => {
    // Correct for Q1 (0), Q3 (2), wrong for the rest
    const answers = [0, 0, 2, 0, 3];
    const score = calculateScore(answers, ORDER, MOCK_QUESTIONS);
    expect(score).toBe(2);
  });

  it("unanswered questions (null) count as wrong", () => {
    const answers: (number | null)[] = [0, null, null, 3, null];
    const score = calculateScore(answers, ORDER, MOCK_QUESTIONS);
    expect(score).toBe(2);
  });

  it("works with shuffled question order", () => {
    // Shuffled: position 0 has question 4, position 1 has question 2, etc.
    const shuffledOrder = [4, 2, 0, 3, 1];
    // To get all correct: answer at position i must match MOCK_QUESTIONS[shuffledOrder[i]].correct
    // Position 0 -> Q4 correct=0, Position 1 -> Q2 correct=2, Position 2 -> Q0 correct=0,
    // Position 3 -> Q3 correct=3, Position 4 -> Q1 correct=1
    const answers = [0, 2, 0, 3, 1];
    const score = calculateScore(answers, shuffledOrder, MOCK_QUESTIONS);
    expect(score).toBe(5);
  });
});

describe("calculateSectionScores", () => {
  it("counts per section correctly with all correct", () => {
    const answers = [0, 1, 2, 3, 0];
    const sections = calculateSectionScores(answers, ORDER, MOCK_QUESTIONS);

    expect(sections["Pipeline"]).toEqual({ correct: 2, total: 2 });
    expect(sections["Alignment"]).toEqual({ correct: 1, total: 1 });
    expect(sections["Failures"]).toEqual({ correct: 1, total: 1 });
    expect(sections["Evaluation"]).toEqual({ correct: 1, total: 1 });
  });

  it("counts per section correctly with all wrong", () => {
    const answers = [3, 3, 3, 0, 3];
    const sections = calculateSectionScores(answers, ORDER, MOCK_QUESTIONS);

    expect(sections["Pipeline"]).toEqual({ correct: 0, total: 2 });
    expect(sections["Alignment"]).toEqual({ correct: 0, total: 1 });
    expect(sections["Failures"]).toEqual({ correct: 0, total: 1 });
    expect(sections["Evaluation"]).toEqual({ correct: 0, total: 1 });
  });

  it("partial section scores are accurate", () => {
    // Only Q1 correct in Pipeline, Q3 correct in Alignment
    const answers = [0, 0, 2, 0, 3];
    const sections = calculateSectionScores(answers, ORDER, MOCK_QUESTIONS);

    expect(sections["Pipeline"]).toEqual({ correct: 1, total: 2 });
    expect(sections["Alignment"]).toEqual({ correct: 1, total: 1 });
    expect(sections["Failures"]).toEqual({ correct: 0, total: 1 });
    expect(sections["Evaluation"]).toEqual({ correct: 0, total: 1 });
  });

  it("unanswered questions (null) count as wrong in sections", () => {
    const answers: (number | null)[] = [0, null, null, null, 0];
    const sections = calculateSectionScores(answers, ORDER, MOCK_QUESTIONS);

    expect(sections["Pipeline"]).toEqual({ correct: 1, total: 2 });
    expect(sections["Alignment"]).toEqual({ correct: 0, total: 1 });
    expect(sections["Failures"]).toEqual({ correct: 0, total: 1 });
    expect(sections["Evaluation"]).toEqual({ correct: 1, total: 1 });
  });

  it("total across sections equals total questions", () => {
    const answers = [0, 1, 2, 3, 0];
    const sections = calculateSectionScores(answers, ORDER, MOCK_QUESTIONS);

    const totalFromSections = Object.values(sections).reduce(
      (sum, s) => sum + s.total,
      0,
    );
    expect(totalFromSections).toBe(MOCK_QUESTIONS.length);
  });
});
