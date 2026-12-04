import { LEVELS, LEVEL_NAMES, type Piece } from "./pieces";
import { KPOP_LEVELS } from "./kpop";
import { CARTOON_LEVELS } from "./cartoons";
import { FRENCH_LEVELS } from "./french";

export type MusicStyle = "classical" | "kpop" | "cartoons" | "french";
export type StylePiece = Piece & { strict?: boolean };
export const MUSIC_STYLES: { id: MusicStyle; label: string; shortLabel: string; prompt: string }[] = [
  { id: "classical", label: "Classique", shortLabel: "Classique", prompt: "Qui a composé ce morceau ?" },
  { id: "kpop", label: "K-pop", shortLabel: "K-pop", prompt: "Quel artiste ou groupe interprète ce titre ?" },
  { id: "cartoons", label: "Génériques de dessins animés", shortLabel: "Génériques", prompt: "De quel dessin animé vient ce générique ?" },
  { id: "french", label: "Chanson française", shortLabel: "Chanson française", prompt: "Quel artiste ou groupe interprète ce titre ?" },
];
export function parseStyle(value: unknown): MusicStyle {
  return value === "kpop" || value === "cartoons" || value === "french" ? value : "classical";
}
export function styleInfo(style: MusicStyle) {
  return MUSIC_STYLES.find((s) => s.id === style) ?? MUSIC_STYLES[0];
}
export function styleLevels(style: MusicStyle): StylePiece[][] {
  return style === "kpop" ? KPOP_LEVELS : style === "cartoons" ? CARTOON_LEVELS : style === "french" ? FRENCH_LEVELS : LEVELS;
}
export function styleLevelNames(_style: MusicStyle): string[] {
  return LEVEL_NAMES;
}
// Optional search keeps existing classical links backward compatible.
export function styleSearch(search: Record<string, unknown>): { style?: MusicStyle } {
  return search["style"] === undefined ? {} : { style: parseStyle(search["style"]) };
}
