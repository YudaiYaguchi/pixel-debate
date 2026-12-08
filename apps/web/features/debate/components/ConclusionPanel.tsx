import { getSpeaker } from "../personas";
import type { Conclusion, Stance } from "../types";
import { PixelSprite } from "./PixelSprite";

const STANCE: Record<Stance, { label: string; color: string; icon: string }> = {
  agree: { label: "賛成", color: "#4ade80", icon: "○" },
  disagree: { label: "反対", color: "#f87171", icon: "×" },
  neutral: { label: "中立", color: "#facc15", icon: "△" },
};

function List({ title, items, color }: { title: string; items: string[]; color: string }) {
  if (!items.length) return null;
  return (
    <div>
      <h4 className="mb-1" style={{ color }}>
        ■ {title}
      </h4>
      <ul className="space-y-1 text-sm">
        {items.map((t, i) => (
          <li key={i} className="pl-4 -indent-4">
            ・{t}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ConclusionPanel({ conclusion, raw }: { conclusion: Conclusion | null; raw: string | null }) {
  if (!conclusion) {
    return (
      <section className="pixel-box p-4">
        <h3 className="mb-2 text-xl text-yellow-300">★ けつろん</h3>
        <p className="whitespace-pre-wrap">{raw}</p>
      </section>
    );
  }
  const counts = { agree: 0, disagree: 0, neutral: 0 };
  conclusion.stances.forEach((s) => counts[s.stance]++);
  const total = conclusion.stances.length || 1;

  return (
    <section className="pixel-box flex flex-col gap-5 p-4">
      <h3 className="text-xl text-yellow-300">★ けつろん</h3>
      <p className="border-l-4 border-yellow-300 pl-3 leading-relaxed">{conclusion.summary}</p>

      {conclusion.stances.length > 0 && (
        <div>
          <h4 className="mb-2 text-slate-300">■ さいしゅう スタンス</h4>
          {/* 賛成・反対・中立の比率バー */}
          <div className="mb-3 flex h-5 border-4 border-slate-300 bg-black" role="img" aria-label="賛成・反対・中立の比率">
            {(Object.keys(STANCE) as Stance[]).map((k) =>
              counts[k] ? (
                <div key={k} style={{ width: `${(counts[k] / total) * 100}%`, background: STANCE[k].color }} />
              ) : null,
            )}
          </div>
          <ul className="grid gap-3 md:grid-cols-2">
            {conclusion.stances.map((s) => {
              const sp = getSpeaker(s.personaId);
              const st = STANCE[s.stance];
              return (
                <li key={s.personaId} className="flex items-center gap-3 border-2 border-slate-600 bg-black/30 p-2">
                  {sp && <PixelSprite look={sp.look} size={3} />}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span style={{ color: sp?.color }}>{sp?.name ?? s.personaId}</span>
                      <span className="px-2 text-sm text-black" style={{ background: st.color }}>
                        {st.icon} {st.label}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300">{s.reason}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <List title="賛成の論点" items={conclusion.pros} color="#4ade80" />
        <List title="反対の論点" items={conclusion.cons} color="#f87171" />
        <List title="残った課題" items={conclusion.issues} color="#facc15" />
      </div>
    </section>
  );
}
