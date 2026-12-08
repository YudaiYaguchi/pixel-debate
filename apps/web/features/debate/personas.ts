import type { PersonaId, SpeakerId } from "./types";

/** ドット絵スプライト用のパレットと見た目 */
export type Look = {
  skin: string;
  hair: string;
  cloth: string;
  pants: string;
  /** 小物(B)の色 */
  accent: string;
  /** 行番号 → 上書きする行(B など。"." は透過) */
  overlay: Record<number, string>;
};

export type Persona = {
  id: SpeakerId;
  name: string;
  tagline: string;
  /** テーマカラー */
  color: string;
  look: Look;
};

export const moderator: Persona = {
  id: "moderator",
  name: "ジャッジ",
  tagline: "討論を仕切る司会",
  color: "#a78bfa",
  look: {
    skin: "#f1c9a5",
    hair: "#2b2b3b",
    cloth: "#4c1d95",
    pants: "#1e1b4b",
    accent: "#fbbf24",
    overlay: {
      0: "...BBBBBB...",
      1: "..BBBBBBBB..",
      8: ".....BB.....",
    },
  },
};

export const personas: Record<PersonaId, Persona> = {
  supporter: {
    id: "supporter",
    name: "ススム",
    tagline: "賛成派 / 前のめりに支持する",
    color: "#4ade80",
    look: {
      skin: "#f1c9a5",
      hair: "#7c4a21",
      cloth: "#16a34a",
      pants: "#14532d",
      accent: "#ffffff",
      overlay: { 1: "..BBBBBBBB.." },
    },
  },
  opponent: {
    id: "opponent",
    name: "ハンナ",
    tagline: "反対派 / 鋭く批判する",
    color: "#f87171",
    look: {
      skin: "#f1c9a5",
      hair: "#1f1f1f",
      cloth: "#dc2626",
      pants: "#450a0a",
      accent: "#fca5a5",
      overlay: { 0: "..B......B.." },
    },
  },
  realist: {
    id: "realist",
    name: "ゲンジツ",
    tagline: "現実主義者 / コストと実現性",
    color: "#94a3b8",
    look: {
      skin: "#e6b998",
      hair: "#4b5563",
      cloth: "#475569",
      pants: "#1e293b",
      accent: "#0f172a",
      overlay: { 3: "..BBEBBEBB.." },
    },
  },
  optimist: {
    id: "optimist",
    name: "ポジ太",
    tagline: "楽観主義者 / 可能性を見る",
    color: "#facc15",
    look: {
      skin: "#f6d3b3",
      hair: "#f59e0b",
      cloth: "#eab308",
      pants: "#854d0e",
      accent: "#fde047",
      overlay: { 0: "..B.B..B.B.." },
    },
  },
  lawyer: {
    id: "lawyer",
    name: "ホウジョウ",
    tagline: "法律家 / ルールと責任",
    color: "#60a5fa",
    look: {
      skin: "#f1c9a5",
      hair: "#e5e7eb",
      cloth: "#1e3a8a",
      pants: "#172554",
      accent: "#ef4444",
      overlay: { 8: ".....BB....." },
    },
  },
  engineer: {
    id: "engineer",
    name: "テック",
    tagline: "技術者 / 実装できるか",
    color: "#fb923c",
    look: {
      skin: "#e6b998",
      hair: "#292524",
      cloth: "#ea580c",
      pants: "#431407",
      accent: "#fde047",
      overlay: { 0: "..BBBBBBBB..", 1: "..BBBBBBBB.." },
    },
  },
  citizen: {
    id: "citizen",
    name: "ミンナ",
    tagline: "一般市民 / 生活者の目線",
    color: "#2dd4bf",
    look: {
      skin: "#f6d3b3",
      hair: "#5b3a29",
      cloth: "#0d9488",
      pants: "#134e4a",
      accent: "#99f6e4",
      overlay: { 7: "..CCBBBBCC.." },
    },
  },
  philosopher: {
    id: "philosopher",
    name: "ソクラ",
    tagline: "哲学者 / 前提を問い直す",
    color: "#c084fc",
    look: {
      skin: "#e6b998",
      hair: "#9ca3af",
      cloth: "#7e22ce",
      pants: "#3b0764",
      accent: "#f3f4f6",
      overlay: { 5: "...BBBBBB...", 6: "....BBBB...." },
    },
  },
};

export const personaList = Object.values(personas);

export function getSpeaker(id: string): Persona | undefined {
  return id === "moderator" ? moderator : personas[id as PersonaId];
}
