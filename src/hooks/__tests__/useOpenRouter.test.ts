import { describe, it, expect } from "vitest";
import { checkRateLimit } from "../useOpenRouter";

describe("checkRateLimit", () => {
  it("allows requests when under the limit", () => {
    const timestamps: number[] = [];
    const now = Date.now();
    expect(checkRateLimit(timestamps, 20, now)).toBe(true);
    expect(timestamps).toHaveLength(1);
  });

  it("allows requests up to the limit", () => {
    const now = Date.now();
    const timestamps: number[] = [];

    for (let i = 0; i < 19; i++) {
      timestamps.push(now - 30_000 + i * 100); // spread within the window
    }

    // 19 existing + 1 new = 20 -> should still be allowed
    expect(checkRateLimit(timestamps, 20, now)).toBe(true);
    expect(timestamps).toHaveLength(20);
  });

  it("rejects requests when at the limit", () => {
    const now = Date.now();
    const timestamps: number[] = [];

    for (let i = 0; i < 20; i++) {
      timestamps.push(now - 30_000 + i * 100);
    }

    expect(checkRateLimit(timestamps, 20, now)).toBe(false);
    // Should not have added a new timestamp
    expect(timestamps).toHaveLength(20);
  });

  it("resets after 60 seconds (old entries are pruned)", () => {
    const now = Date.now();
    const timestamps: number[] = [];

    // Fill with timestamps older than 60 s
    for (let i = 0; i < 20; i++) {
      timestamps.push(now - 120_000 + i * 100);
    }

    // All entries are stale — should be pruned and request allowed
    expect(checkRateLimit(timestamps, 20, now)).toBe(true);
    // Old entries removed, only the new one remains
    expect(timestamps).toHaveLength(1);
    expect(timestamps[0]).toBe(now);
  });

  it("handles empty timestamp history", () => {
    const timestamps: number[] = [];
    expect(checkRateLimit(timestamps, 20)).toBe(true);
    expect(timestamps).toHaveLength(1);
  });

  it("handles exactly-at-limit with one stale entry", () => {
    const now = Date.now();
    const timestamps: number[] = [];

    // 1 stale entry + 19 recent = after pruning, 19 remain -> allowed
    timestamps.push(now - 120_000);
    for (let i = 0; i < 19; i++) {
      timestamps.push(now - 30_000 + i * 100);
    }

    expect(checkRateLimit(timestamps, 20, now)).toBe(true);
    // stale removed, 19 kept + 1 new = 20
    expect(timestamps).toHaveLength(20);
  });

  it("correctly handles the boundary: entry at exactly 60s ago is pruned", () => {
    const now = Date.now();
    const timestamps: number[] = [];

    // Entry at exactly the 60s boundary (windowStart)
    timestamps.push(now - 60_000);

    // Entries at 60s are <= windowStart, so pruned
    expect(checkRateLimit(timestamps, 1, now)).toBe(true);
    expect(timestamps).toHaveLength(1);
    expect(timestamps[0]).toBe(now);
  });
});
