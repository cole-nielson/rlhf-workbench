import { describe, it, expect } from "vitest";
import { calculateWeightedTotal } from "../useEvaluationBuilder";
import type { RubricCriterion, Score } from "../useEvaluationBuilder";

describe("calculateWeightedTotal", () => {
  it("calculates correctly with varied weights", () => {
    const rubric: RubricCriterion[] = [
      { id: "a", name: "A", description: "", weight: 8, scale: 5 },
      { id: "b", name: "B", description: "", weight: 4, scale: 5 },
    ];
    const scores: Score[] = [
      { criterionId: "a", value: 4, notes: "" }, // 4/5 = 0.8
      { criterionId: "b", value: 3, notes: "" }, // 3/5 = 0.6
    ];
    // (0.8*8 + 0.6*4) / (8+4) * 100 = (6.4 + 2.4) / 12 * 100 = 73.333...
    const result = calculateWeightedTotal(rubric, scores);
    expect(result).toBeCloseTo(73.333, 2);
  });

  it("excludes zero-weight criteria", () => {
    const rubric: RubricCriterion[] = [
      { id: "a", name: "A", description: "", weight: 5, scale: 5 },
      { id: "b", name: "B", description: "", weight: 0, scale: 5 },
    ];
    const scores: Score[] = [
      { criterionId: "a", value: 5, notes: "" },
      { criterionId: "b", value: 1, notes: "" },
    ];
    // Only criterion A counts: (5/5 * 5) / 5 * 100 = 100
    expect(calculateWeightedTotal(rubric, scores)).toBe(100);
  });

  it("returns 100 when all criteria scored at max", () => {
    const rubric: RubricCriterion[] = [
      { id: "a", name: "A", description: "", weight: 10, scale: 5 },
      { id: "b", name: "B", description: "", weight: 3, scale: 7 },
      { id: "c", name: "C", description: "", weight: 6, scale: 10 },
    ];
    const scores: Score[] = [
      { criterionId: "a", value: 5, notes: "" },
      { criterionId: "b", value: 7, notes: "" },
      { criterionId: "c", value: 10, notes: "" },
    ];
    expect(calculateWeightedTotal(rubric, scores)).toBe(100);
  });

  it("returns 0 for empty rubric", () => {
    expect(calculateWeightedTotal([], [])).toBe(0);
  });

  it("returns 0 when no scores provided", () => {
    const rubric: RubricCriterion[] = [
      { id: "a", name: "A", description: "", weight: 5, scale: 5 },
    ];
    expect(calculateWeightedTotal(rubric, [])).toBe(0);
  });

  it("handles a single criterion", () => {
    const rubric: RubricCriterion[] = [
      { id: "x", name: "X", description: "", weight: 7, scale: 10 },
    ];
    const scores: Score[] = [{ criterionId: "x", value: 6, notes: "" }];
    // (6/10 * 7) / 7 * 100 = 60
    expect(calculateWeightedTotal(rubric, scores)).toBe(60);
  });

  it("calculates partial scores correctly", () => {
    const rubric: RubricCriterion[] = [
      { id: "a", name: "A", description: "", weight: 5, scale: 10 },
      { id: "b", name: "B", description: "", weight: 5, scale: 10 },
    ];
    const scores: Score[] = [
      { criterionId: "a", value: 5, notes: "" }, // 50%
      { criterionId: "b", value: 10, notes: "" }, // 100%
    ];
    // (0.5*5 + 1.0*5) / 10 * 100 = 7.5/10 * 100 = 75
    expect(calculateWeightedTotal(rubric, scores)).toBe(75);
  });

  it("ignores scores for criteria not in the rubric", () => {
    const rubric: RubricCriterion[] = [
      { id: "a", name: "A", description: "", weight: 5, scale: 5 },
    ];
    const scores: Score[] = [
      { criterionId: "a", value: 3, notes: "" },
      { criterionId: "ghost", value: 5, notes: "" },
    ];
    // Only criterion a: (3/5 * 5) / 5 * 100 = 60
    expect(calculateWeightedTotal(rubric, scores)).toBe(60);
  });
});
