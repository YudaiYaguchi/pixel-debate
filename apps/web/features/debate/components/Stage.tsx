import { getSpeaker } from "../personas";
import type { SpeakerId } from "../types";
import { PixelSprite } from "./PixelSprite";

/** 円卓にキャラを配置する。発言中のキャラは跳ねて名前が光る。 */
export function Stage({ participants, speakingId }: { participants: SpeakerId[]; speakingId: SpeakerId | null }) {
  const count = participants.length;
  return (
    <div className="pixel-box relative mx-auto aspect-[16/9] w-full overflow-hidden bg-gradient-to-b from-indigo-950 to-[#2a1b4e]">
      {/* 円卓 */}
      <div className="absolute left-1/2 top-[56%] h-[34%] w-[56%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-4 border-amber-900 bg-amber-700 shadow-[0_6px_0_0_#451a03]" />

      {participants.map((id, i) => {
        const speaker = getSpeaker(id);
        if (!speaker) return null;
        // 上側の半円〜左右に並べる: 角度 200°〜340°（画面上は奥側）ではなく、卓の周りを一周
        const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
        const x = 50 + Math.cos(angle) * 38;
        const y = 56 + Math.sin(angle) * 30;
        const active = speakingId === id;
        return (
          <div
            key={id}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            style={{ left: `${x}%`, top: `${y}%`, zIndex: Math.round(y) }}
          >
            {active && (
              <span className="mb-1 border-2 border-white bg-white px-2 text-sm text-black">…</span>
            )}
            <div className={active ? "animate-bounce" : ""} style={active ? { filter: `drop-shadow(0 0 6px ${speaker.color})` } : undefined}>
              <PixelSprite look={speaker.look} size={5} />
            </div>
            <span
              className="mt-1 px-1 text-sm"
              style={{ background: active ? speaker.color : "#000a", color: active ? "#000" : speaker.color }}
            >
              {speaker.name}
            </span>
          </div>
        );
      })}
    </div>
  );
}
