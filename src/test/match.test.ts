import { describe, expect, it } from "vitest";
import { buildMatchQuestions } from "@/lib/game";
import { MUSIC_STYLES } from "@/lib/music-styles";

const all = MUSIC_STYLES.map((s) => s.id);
describe("match questions", () => {
  it("has 20 distinct questions mixing every level", () => {
    const q = buildMatchQuestions("kpop", all);
    expect(q).toHaveLength(20);
    expect(new Set(q.map((x) => x.query)).size).toBe(20);
    expect(new Set(q.map((x) => x.level)).size).toBe(10);
    expect(q.every((x) => x.style === "kpop" && x.choices.includes(x.composer))).toBe(true);
  });
  it("random draws questions from several categories", () => {
    expect(new Set(buildMatchQuestions("random", all).map((x) => x.style)).size).toBeGreaterThan(1);
  });
});
