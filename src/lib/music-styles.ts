import { LEVELS, LEVEL_NAMES, type Piece } from "./pieces";

export type MusicStyle = "classical" | "kpop" | "cartoons";
export type StylePiece = Piece & { strict?: boolean };
const tracks = (rows: [string, string, string, number][]): StylePiece[] =>
  rows.map(([composer, query, title, dz]) => ({ composer, query, title, dz, strict: true }));

const KPOP = tracks([
  [
    "BTS",
    "BTS Dynamite",
    "Dynamite",
    1560787612
  ],
  [
    "BLACKPINK",
    "BLACKPINK DDU-DU DDU-DU",
    "DDU-DU DDU-DU",
    623470292
  ],
  [
    "TWICE",
    "TWICE What is Love?",
    "What is Love?",
    1255932992
  ],
  [
    "PSY",
    "Psy Gangnam Style (강남스타일)",
    "Gangnam Style (강남스타일)",
    60726278
  ],
  [
    "NewJeans",
    "NewJeans Super Shy",
    "Super Shy",
    2354707745
  ],
  [
    "Stray Kids",
    "Stray Kids God’s Menu",
    "God’s Menu",
    1642055102
  ],
  [
    "IVE",
    "IVE LOVE DIVE",
    "LOVE DIVE",
    1708995887
  ],
  [
    "aespa",
    "aespa Next Level",
    "Next Level",
    1371226732
  ],
  [
    "SEVENTEEN",
    "SEVENTEEN Super",
    "Super",
    2247330887
  ],
  [
    "EXO",
    "EXO Love Shot",
    "Love Shot",
    727835802
  ],
  [
    "Red Velvet",
    "Red Velvet Psycho",
    "Psycho",
    835295992
  ],
  [
    "ITZY",
    "ITZY WANNABE",
    "WANNABE",
    1642054622
  ],
  [
    "LE SSERAFIM",
    "LE SSERAFIM ANTIFRAGILE",
    "ANTIFRAGILE",
    1962896187
  ],
  [
    "(G)I-DLE",
    "(G)I-DLE Queencard",
    "Queencard",
    3282147301
  ],
  [
    "TXT",
    "TOMORROW X TOGETHER Sugar Rush Ride",
    "Sugar Rush Ride",
    2112303097
  ],
  [
    "ENHYPEN",
    "ENHYPEN Bite Me",
    "Bite Me",
    2289924375
  ],
  [
    "SHINee",
    "SHINee Ring Ding Dong",
    "Ring Ding Dong",
    728728392
  ],
  [
    "BIGBANG",
    "BIGBANG BANG BANG BANG",
    "BANG BANG BANG",
    1385115732
  ],
  [
    "Girls’ Generation",
    "Girls' Generation Gee",
    "Gee",
    728406632
  ],
  [
    "NCT 127",
    "NCT 127 Kick It",
    "Kick It",
    2983516391
  ]
]);

const CARTOONS = tracks([
  [
    "Inspecteur Gadget",
    "Jacques Cardona Inspecteur Gadget (Générique original du dessin animé)",
    "Inspecteur Gadget (Générique original du dessin animé)",
    81670580
  ],
  [
    "Les Mystérieuses Cités d’or",
    "Jacques Cardona Les mystérieuses cités d'or",
    "Les mystérieuses cités d'or",
    81670594
  ],
  [
    "Les Mondes engloutis",
    "Vladimir Cosma Les mondes engloutis (Générique)",
    "Les mondes engloutis (Générique)",
    93111672
  ],
  [
    "Ulysse 31",
    "Lionel Leroy Ulysse 31 (Générique original d'ouverture du dessin animé)",
    "Ulysse 31 (Générique original d'ouverture du dessin animé)",
    81670602
  ],
  [
    "Les Minipouss",
    "Les Minipouss Les Minipouss (Générique original du dessin animé)",
    "Les Minipouss (Générique original du dessin animé)",
    81670592
  ],
  [
    "Les Entrechats",
    "Noam Les entrechats sont là! (Générique original du dessin animé)",
    "Les entrechats sont là! (Générique original du dessin animé)",
    97879694
  ],
  [
    "Goldorak",
    "Noam Goldorak",
    "Goldorak",
    393264092
  ],
  [
    "Dragon Ball",
    "Ariane Dragon Ball (Générique)",
    "Dragon Ball (Générique)",
    96808638
  ],
  [
    "Dragon Ball Z",
    "Ariane Dragon Ball Z (Générique version 1995)",
    "Dragon Ball Z (Générique version 1995)",
    97642096
  ],
  [
    "Les Chevaliers du Zodiaque",
    "Bernard Minet Les chevaliers du zodiaque",
    "Les chevaliers du zodiaque",
    8134110
  ],
  [
    "One Piece",
    "Hiroshi Kitadani We Are!",
    "We Are!",
    3033808841
  ],
  [
    "Naruto",
    "Flow Go!!!",
    "Go!!!",
    1124776602
  ],
  [
    "Naruto Shippuden",
    "Ikimonogakari Blue Bird",
    "Blue Bird",
    976094042
  ],
  [
    "Neon Genesis Evangelion",
    "Yoko Takahashi The Cruel Angel's Thesis",
    "The Cruel Angel's Thesis",
    1143838252
  ],
  [
    "L’Attaque des Titans",
    "Linked Horizon Guren No Yumiya",
    "Guren No Yumiya",
    472698952
  ],
  [
    "Demon Slayer",
    "LiSA Gurenge",
    "Gurenge",
    976228172
  ],
  [
    "Chainsaw Man",
    "Kenshi Yonezu KICK BACK",
    "KICK BACK",
    1946911957
  ],
  [
    "Mashle",
    "Creepy Nuts Bling-Bang-Bang-Born",
    "Bling-Bang-Bang-Born",
    2580253682
  ],
  [
    "Naruto Shippuden",
    "KANA-BOON Silhouette",
    "Silhouette",
    976040302
  ],
  [
    "Tokyo Ghoul",
    "TK from Ling tosite sigure Unravel",
    "Unravel",
    975968052
  ]
]);

export const MUSIC_STYLES: { id: MusicStyle; label: string; shortLabel: string; prompt: string }[] = [
  { id: "classical", label: "Classique", shortLabel: "Classique", prompt: "Qui a composé ce morceau ?" },
  { id: "kpop", label: "K-pop", shortLabel: "K-pop", prompt: "Quel artiste ou groupe interprète ce titre ?" },
  { id: "cartoons", label: "Génériques de dessins animés", shortLabel: "Génériques", prompt: "De quel dessin animé vient ce générique ?" },
];
export function parseStyle(value: unknown): MusicStyle {
  return value === "kpop" || value === "cartoons" ? value : "classical";
}
export function styleInfo(style: MusicStyle) {
  return MUSIC_STYLES.find((s) => s.id === style) ?? MUSIC_STYLES[0];
}
export function styleLevels(style: MusicStyle): StylePiece[][] {
  return style === "kpop" ? [KPOP] : style === "cartoons" ? [CARTOONS] : LEVELS;
}
export function styleLevelNames(style: MusicStyle): string[] {
  return style === "classical" ? LEVEL_NAMES : ["Les incontournables"];
}
// Optional search keeps existing classical links backward compatible.
export function styleSearch(search: Record<string, unknown>): { style?: MusicStyle } {
  return search["style"] === undefined ? {} : { style: parseStyle(search["style"]) };
}
