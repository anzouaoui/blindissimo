import { describe, expect, it } from "vitest";
import { buildChoices, buildQuestions } from "@/lib/game";
import { LEVELS } from "@/lib/pieces";

describe("game rules", () => {
  it("has 10 levels of 20 pieces", () => {
    expect(LEVELS).toHaveLength(10);
    for (const l of LEVELS) expect(l).toHaveLength(20);
  });
  it("offers 4 distinct composers including the answer", () => {
    for (let lvl = 1; lvl <= 10; lvl++) {
      for (const q of buildQuestions(lvl)) {
        expect(new Set(q.choices).size).toBe(4);
        expect(q.choices).toContain(q.composer);
      }
    }
    expect(buildChoices(1, "Mozart")).toContain("Mozart");
  });
});

describe("catalogue", () => {
  it("pins every piece to a distinct vetted recording", () => {
    const ids = LEVELS.flat().map((p) => p.dz);
    expect(ids.every((id) => Number.isInteger(id) && id > 0)).toBe(true);
    expect(new Set(ids).size).toBe(200);
  });
});
