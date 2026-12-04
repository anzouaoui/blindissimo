import { styleLevels, type MusicStyle, type StylePiece } from "./music-styles";

export const QUESTIONS_PER_LEVEL = 20;

function shuffle<T>(arr: T[], rand: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const current = a[i];
    const other = a[j];
    if (current === undefined || other === undefined) continue;
    [a[i], a[j]] = [other, current];
  }
  return a;
}

/** Four distinct composers including the right one; distractors come from nearby levels. */
export function buildChoices(level: number, answer: string, rand: () => number = Math.random, style: MusicStyle = "classical"): string[] {
  const LEVELS = styleLevels(style);
  const near = LEVELS.slice(Math.max(0, level - 3), Math.min(LEVELS.length, level + 2)).flat();
  const pool = shuffle(Array.from(new Set(near.map((p) => p.composer))).filter((c) => c !== answer), rand);
  return shuffle([answer, ...pool.slice(0, 3)], rand);
}

export type Question = StylePiece & { choices: string[] };

export function buildQuestions(level: number, style: MusicStyle = "classical"): Question[] {
  const pieces = styleLevels(style)[level - 1] ?? [];
  return shuffle(pieces).map((p) => ({ ...p, choices: buildChoices(level, p.composer, Math.random, style) }));
}
