import { describe, expect, it } from "vitest";
import { buildQuestions } from "@/lib/game";
import { parseStyle, styleLevels } from "@/lib/music-styles";

describe("additional music styles", () => {
  for (const style of ["kpop", "cartoons"] as const) {
    it(`${style} has twenty original pinned excerpts and four category-specific answers`, () => {
      const questions = buildQuestions(1, style);
      expect(questions).toHaveLength(20);
      const answers = styleLevels(style).flat().map((p) => p.composer);
      for (const question of questions) {
        expect(new Set(question.choices).size).toBe(4);
        expect(question.choices).toContain(question.composer);
        expect(question.choices.every((c) => answers.includes(c))).toBe(true);
        expect(question.strict).toBe(true);
        expect(question.dz).toBeGreaterThan(0);
      }
      expect(new Set(questions.map((q) => q.dz)).size).toBe(20);
    });
  }
  it("keeps classical as the default and preserves its ten levels", () => {
    expect(parseStyle(undefined)).toBe("classical");
    expect(styleLevels("classical")).toHaveLength(10);
    expect(buildQuestions(1)).toHaveLength(20);
  });
  it("mixes French cartoons and Japanese anime", () => {
    const answers = styleLevels("cartoons").flat().map((p) => p.composer);
    expect(answers).toContain("Inspecteur Gadget");
    expect(answers).toContain("One Piece");
  });
});