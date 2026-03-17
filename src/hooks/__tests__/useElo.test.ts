import { describe, it, expect } from "vitest";
import { calculateElo } from "../useElo";

describe("calculateElo", () => {
  it("equal ratings: winner gains ~16, loser loses ~16", () => {
    const [newA, newB] = calculateElo(1200, 1200, true);
    expect(newA).toBe(1216);
    expect(newB).toBe(1184);
    // Sum stays constant
    expect(newA + newB).toBe(2400);
  });

  it("equal ratings: B wins scenario is symmetric", () => {
    const [newA, newB] = calculateElo(1200, 1200, false);
    expect(newA).toBe(1184);
    expect(newB).toBe(1216);
  });

  it("underdog win produces a bigger swing", () => {
    // A is the underdog (1000 vs 1400)
    const [newA, newB] = calculateElo(1000, 1400, true);
    const gainA = newA - 1000;
    const lossB = 1400 - newB;

    // Underdog gain should be much larger than 16
    expect(gainA).toBeGreaterThan(20);
    expect(lossB).toBeGreaterThan(20);
    // Gains and losses are symmetric
    expect(gainA).toBe(lossB);
  });

  it("favorite win produces a smaller swing", () => {
    // A is the favorite (1400 vs 1000)
    const [newA, newB] = calculateElo(1400, 1000, true);
    const gainA = newA - 1400;
    const lossB = 1000 - newB;

    // Favorite gain should be much less than 16
    expect(gainA).toBeLessThan(12);
    expect(Math.abs(lossB)).toBeLessThan(12);
  });

  it("extreme mismatch: underdog win near max K-factor swing", () => {
    const [newA, newB] = calculateElo(800, 2000, true);
    const gainA = newA - 800;

    // Expected score for A is very close to 0, so gain approaches K=32
    expect(gainA).toBeGreaterThanOrEqual(30);
    expect(gainA).toBeLessThanOrEqual(32);
    // Total rating is conserved
    expect(newA + newB).toBe(2800);
  });

  it("ratings are always integers (rounded)", () => {
    const [newA, newB] = calculateElo(1234, 1567, true);
    expect(Number.isInteger(newA)).toBe(true);
    expect(Number.isInteger(newB)).toBe(true);
  });

  it("total rating is conserved across all scenarios", () => {
    const scenarios: [number, number, boolean][] = [
      [1200, 1200, true],
      [1200, 1200, false],
      [1000, 1400, true],
      [1400, 1000, false],
      [1500, 1500, true],
    ];

    for (const [a, b, aWins] of scenarios) {
      const [newA, newB] = calculateElo(a, b, aWins);
      expect(newA + newB).toBe(a + b);
    }
  });
});
