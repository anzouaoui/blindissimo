import { describe, expect, it } from "vitest";
import { buildQuestions } from "@/lib/game";
import { parseStyle, styleLevels, styleLevelNames, styleSearch } from "@/lib/music-styles";

describe("additional music styles", () => {
  for (const style of ["kpop", "cartoons", "french", "musicals", "disney", "films", "frenchrap"] as const) {
    it(`${style} has ten levels of twenty original excerpts and four category-specific answers`, () => {
      expect(styleLevels(style)).toHaveLength(10);
      expect(styleLevelNames(style)).toHaveLength(10);
      expect(styleLevelNames(style)[0]).toBe("Très simple");
      expect(styleLevelNames(style)[9]).toBe("Expert");
      const questions = Array.from({ length: 10 }, (_, i) => {
        const level = buildQuestions(i + 1, style);
        expect(level).toHaveLength(20);
        return level;
      }).flat();
      const answers = styleLevels(style).flat().map((p) => p.composer);
      for (const question of questions) {
        expect(new Set(question.choices).size).toBe(4);
        expect(question.choices).toContain(question.composer);
        expect(question.choices.every((c) => answers.includes(c))).toBe(true);
        expect(question.strict).toBe(true);
        expect(question.dz).toBeGreaterThan(0);
      }
      expect(new Set(questions.map((q) => q.dz)).size).toBe(200);
      expect(new Set(questions.map((q) => `${q.composer}|${q.title.toLowerCase()}`)).size).toBe(200);
    });
  }
  it("recognises the four new categories in links", () => {
    for (const style of ["musicals", "disney", "films", "frenchrap"] as const) expect(parseStyle(style)).toBe(style);
    expect(parseStyle("unknown")).toBe("classical");
  });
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
  it("preserves the French category in links and selects its own catalogue", () => {
    expect(parseStyle("french")).toBe("french");
    expect(styleSearch({ style: "french" })).toEqual({ style: "french" });
    const answers = styleLevels("french").flat().map((p) => p.composer);
    expect(answers).toContain("Jean-Jacques Goldman");
    expect(answers).toContain("Édith Piaf");
    expect(answers).not.toContain("BTS");
    expect(styleLevels("french")).not.toBe(styleLevels("classical"));
  });
});