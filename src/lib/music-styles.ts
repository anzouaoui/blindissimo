import { LEVELS, LEVEL_NAMES, type Piece } from "./pieces";
import { KPOP_LEVELS } from "./kpop";
import { CARTOON_LEVELS } from "./cartoons";
import { FRENCH_LEVELS } from "./french";
import { MUSICAL_LEVELS } from "./musicals";
import { DISNEY_LEVELS } from "./disney";
import { FILM_LEVELS } from "./films";
import { FRENCH_RAP_LEVELS } from "./frenchrap";

export type MusicStyle = "classical" | "kpop" | "cartoons" | "french" | "musicals" | "disney" | "films" | "frenchrap";
export type StylePiece = Piece & { strict?: boolean };
export const MUSIC_STYLES: { id: MusicStyle; label: string; shortLabel: string; prompt: string }[] = [
  { id: "classical", label: "Classique", shortLabel: "Classique", prompt: "Qui a composé ce morceau ?" },
  { id: "kpop", label: "K-pop", shortLabel: "K-pop", prompt: "Quel artiste ou groupe interprète ce titre ?" },
  { id: "cartoons", label: "Génériques de dessins animés", shortLabel: "Génériques", prompt: "De quel dessin animé vient ce générique ?" },
  { id: "french", label: "Chanson française", shortLabel: "Chanson française", prompt: "Quel artiste ou groupe interprète ce titre ?" },
  { id: "musicals", label: "Comédies musicales", shortLabel: "Comédies musicales", prompt: "De quelle comédie musicale vient ce titre ?" },
  { id: "disney", label: "Disney", shortLabel: "Disney", prompt: "De quel film Disney vient cette chanson ?" },
  { id: "films", label: "Musiques de films", shortLabel: "Musiques de films", prompt: "De quel film vient cette musique ?" },
  { id: "frenchrap", label: "Rap français", shortLabel: "Rap français", prompt: "Quel rappeur ou groupe interprète ce titre ?" },
];
const LEVELS_BY_STYLE: Record<MusicStyle, StylePiece[][]> = {
  classical: LEVELS, kpop: KPOP_LEVELS, cartoons: CARTOON_LEVELS, french: FRENCH_LEVELS,
  musicals: MUSICAL_LEVELS, disney: DISNEY_LEVELS, films: FILM_LEVELS, frenchrap: FRENCH_RAP_LEVELS,
};
export function parseStyle(value: unknown): MusicStyle {
  return MUSIC_STYLES.find((s) => s.id === value)?.id ?? "classical";
}
export function styleInfo(style: MusicStyle) {
  return MUSIC_STYLES.find((s) => s.id === style) ?? MUSIC_STYLES[0];
}
export function styleLevels(style: MusicStyle): StylePiece[][] {
  return LEVELS_BY_STYLE[style];
}
export function styleLevelNames(_style: MusicStyle): string[] {
  return LEVEL_NAMES;
}
// Optional search keeps existing classical links backward compatible.
export function styleSearch(search: Record<string, unknown>): { style?: MusicStyle } {
  return search["style"] === undefined ? {} : { style: parseStyle(search["style"]) };
}
