"use client";

import { useState } from "react";
import { personaList } from "../personas";
import { MAX_PERSONAS, MAX_TOPIC_LENGTH, MIN_PERSONAS, type DebateRequest, type PersonaId } from "../types";
import { PixelSprite } from "./PixelSprite";

const SAMPLE_TOPICS = ["週休3日制を導入すべきか", "小学校でAIを使った授業を必須にすべきか", "リモートワークを原則とすべきか"];

export function SetupPanel({
  onStart,
  error,
}: {
  onStart: (req: DebateRequest) => void;
  error?: string | null;
}) {
  const [topic, setTopic] = useState("");
  const [selected, setSelected] = useState<PersonaId[]>([]);

  function toggle(id: PersonaId) {
    setSelected((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < MAX_PERSONAS ? [...cur, id] : cur,
    );
  }

  const valid = topic.trim().length > 0 && selected.length >= MIN_PERSONAS;

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onStart({ topic: topic.trim(), personaIds: selected });
      }}
    >
      <section className="pixel-box p-4">
        <label htmlFor="topic" className="mb-2 block text-lg text-yellow-300">
          ▶ ぎだい
        </label>
        <input
          id="topic"
          value={topic}
          maxLength={MAX_TOPIC_LENGTH}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="討論させたい議題を入力…"
          className="w-full border-4 border-slate-300 bg-black px-3 py-2 text-lg text-white outline-none placeholder:text-slate-500 focus:border-yellow-300"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {SAMPLE_TOPICS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTopic(t)}
              className="border-2 border-slate-500 px-2 py-1 text-sm text-slate-300 hover:border-yellow-300 hover:text-yellow-300"
            >
              {t}
            </button>
          ))}
        </div>
      </section>

      <section className="pixel-box p-4">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg text-yellow-300">▶ なかまを えらぶ</h2>
          <span className="text-sm text-slate-300">
            {selected.length} / {MAX_PERSONAS}（{MIN_PERSONAS}〜{MAX_PERSONAS}体）
          </span>
        </div>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {personaList.map((p) => {
            const on = selected.includes(p.id as PersonaId);
            const order = selected.indexOf(p.id as PersonaId) + 1;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(p.id as PersonaId)}
                  style={{ borderColor: on ? p.color : "#475569" }}
                  className={`relative flex h-full w-full flex-col items-center gap-2 border-4 p-3 text-center transition-colors ${on ? "bg-white/10" : "bg-black/30 hover:bg-white/5"}`}
                >
                  {on && (
                    <span
                      className="absolute left-1 top-1 h-6 w-6 text-center leading-6 text-black"
                      style={{ background: p.color }}
                    >
                      {order}
                    </span>
                  )}
                  <PixelSprite look={p.look} size={5} />
                  <span className="text-lg" style={{ color: p.color }}>
                    {p.name}
                  </span>
                  <span className="text-xs leading-tight text-slate-300">{p.tagline}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-sm text-slate-400">※ 司会の「ジャッジ」は自動で参加します。</p>
      </section>

      {error && <p className="border-4 border-red-400 bg-red-950 p-3 text-red-200">⚠ {error}</p>}

      <div className="flex justify-center">
        <button type="submit" disabled={!valid} className="pixel-btn text-xl">
          とうろん かいし！
        </button>
      </div>
    </form>
  );
}
