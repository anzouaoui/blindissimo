import { LEVELS, type Piece } from "./pieces";

export const QUESTIONS_PER_LEVEL = 20;

function shuffle<T>(arr: T[], rand: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Four distinct composers including the right one; distractors come from nearby levels. */
export function buildChoices(level: number, answer: string, rand: () => number = Math.random): string[] {
  const near = LEVELS.slice(Math.max(0, level - 3), Math.min(LEVELS.length, level + 2)).flat();
  const pool = shuffle(Array.from(new Set(near.map((p) => p.composer))).filter((c) => c !== answer), rand);
  return shuffle([answer, ...pool.slice(0, 3)], rand);
}

export type Question = Piece & { choices: string[] };

export function buildQuestions(level: number): Question[] {
  const pieces = LEVELS[level - 1] ?? [];
  return shuffle(pieces).map((p) => ({ ...p, choices: buildChoices(level, p.composer) }));
}
