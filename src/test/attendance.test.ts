import { describe, expect, it } from "vitest";
import { computeScore, unmarkedDays } from "@/lib/attendance";

describe("computeScore", () => {
  it("excludes holidays from the percentage", () => {
    const s = computeScore(["present", "present", "present", "absent", "holiday", "holiday"]);
    expect(s.percent).toBe(75);
    expect(s.holiday).toBe(2);
  });
  it("returns null when no class days are marked", () => {
    expect(computeScore(["holiday"]).percent).toBeNull();
  });
});

describe("unmarkedDays", () => {
  it("lists unmarked days up to today, newest first", () => {
    const res = unmarkedDays("2026-01-01", "2026-06-30", "2026-01-04", new Set(["2026-01-02"]));
    expect(res).toEqual(["2026-01-04", "2026-01-03", "2026-01-01"]);
  });
});
