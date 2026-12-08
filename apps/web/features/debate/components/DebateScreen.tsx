"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { streamDebate } from "../api";
import { getSpeaker } from "../personas";
import { debateReducer, initialState } from "../state";
import { DEFAULT_ROUNDS, type DebateRequest, type SpeakerId } from "../types";
import { ConclusionPanel } from "./ConclusionPanel";
import { SetupPanel } from "./SetupPanel";
import { Stage } from "./Stage";

export function DebateScreen() {
  const [state, dispatch] = useReducer(debateReducer, initialState);
  const [req, setReq] = useState<DebateRequest | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [state.turns]);

  async function start(request: DebateRequest) {
    setReq(request);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    dispatch({ type: "start" });
    try {
      for await (const event of streamDebate(request, ctrl.signal)) dispatch(event);
    } catch (e) {
      if (!ctrl.signal.aborted) {
        dispatch({ type: "error", message: e instanceof Error ? e.message : "通信に失敗しました" });
      }
    }
  }

  function stop() {
    abortRef.current?.abort();
    dispatch({ type: "stop" });
  }

  const idle = state.status === "idle" || (state.status === "error" && state.turns.length === 0);
  if (idle) {
    return <SetupPanel onStart={start} error={state.error} />;
  }

  const participants: SpeakerId[] = ["moderator", ...(req?.personaIds ?? [])];
  const current = [...state.turns].reverse().find((t) => !t.done);
  const speakingId = state.status === "running" ? (current?.speakerId ?? null) : null;
  const lastRound = Math.max(0, ...state.turns.map((t) => t.round));
  const running = state.status === "running";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 flex-1 truncate text-lg">
          <span className="text-yellow-300">ぎだい：</span>
          {req?.topic}
        </p>
        <span className="text-sm text-slate-300">
          {lastRound === 0 ? "オープニング" : `ラウンド ${Math.min(lastRound, DEFAULT_ROUNDS)} / ${DEFAULT_ROUNDS}`}
        </span>
        {running ? (
          <button onClick={stop} className="pixel-btn bg-red-600! text-sm">
            ■ ていし
          </button>
        ) : (
          <button onClick={() => dispatch({ type: "reset" })} className="pixel-btn text-sm">
            もう一度
          </button>
        )}
      </div>

      <Stage participants={participants} speakingId={speakingId} />

      <div ref={logRef} className="pixel-box max-h-[40vh] space-y-3 overflow-y-auto p-4" aria-live="polite">
        {state.turns.map((t) => {
          const sp = getSpeaker(t.speakerId);
          return (
            <div key={t.id} className="flex flex-col gap-0.5">
              <span style={{ color: sp?.color }}>{sp?.name}</span>
              <p className={`whitespace-pre-wrap leading-relaxed ${t.done ? "" : "pixel-cursor"}`}>{t.text}</p>
            </div>
          );
        })}
        {running && !current && <p className="text-slate-400">かんがえちゅう…</p>}
      </div>

      {state.status === "running" && state.turns.every((t) => t.done) && state.turns.length > 0 && (
        <p className="text-center text-slate-300">けつろんを まとめています…</p>
      )}
      {state.status === "stopped" && <p className="text-center text-yellow-300">討論を停止しました。</p>}
      {state.status === "error" && (
        <p className="border-4 border-red-400 bg-red-950 p-3 text-red-200">⚠ {state.error}</p>
      )}
      {(state.conclusion || state.conclusionRaw) && (
        <ConclusionPanel conclusion={state.conclusion} raw={state.conclusionRaw} />
      )}
    </div>
  );
}
