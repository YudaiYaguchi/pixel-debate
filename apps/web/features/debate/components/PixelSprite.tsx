import type { Look } from "../personas";

/** 12x14 の共通ボディ。H=髪 S=肌 E=目 M=口 C=服 D=ズボン B=小物 */
const BASE = [
  "...HHHHHH...",
  "..HHHHHHHH..",
  "..HSSSSSSH..",
  "..SSESSESS..",
  "..SSSSSSSS..",
  "...SSMMSS...",
  "....SSSS....",
  "..CCCCCCCC..",
  ".CCCCCCCCCC.",
  "SCCCCCCCCCCS",
  "SCCCCCCCCCCS",
  "..CCCCCCCC..",
  "..DD....DD..",
  "..DD....DD..",
];

const W = 12;
const H = BASE.length;

function rowsFor(look: Look): string[] {
  return BASE.map((row, y) => {
    const over = look.overlay[y];
    if (!over) return row;
    return [...row].map((c, x) => (over[x] && over[x] !== "." ? over[x] : c)).join("");
  });
}

export function PixelSprite({
  look,
  size = 6,
  className,
}: {
  look: Look;
  /** 1ドットのpx */
  size?: number;
  className?: string;
}) {
  const colors: Record<string, string> = {
    H: look.hair,
    S: look.skin,
    E: "#1a1a2e",
    M: "#c0392b",
    C: look.cloth,
    D: look.pants,
    B: look.accent,
  };
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={W * size}
      height={H * size}
      shapeRendering="crispEdges"
      className={className}
      aria-hidden
    >
      {rowsFor(look).flatMap((row, y) =>
        [...row].map((c, x) =>
          colors[c] ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={colors[c]} /> : null,
        ),
      )}
    </svg>
  );
}
