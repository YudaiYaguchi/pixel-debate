import type { Conclusion, DebateEvent, SpeakerId } from "./types";

export type Turn = {
  id: number;
  speakerId: SpeakerId;
  round: number;
  text: string;
  done: boolean;
};

export type DebateState = {
  status: "idle" | "running" | "finished" | "stopped" | "error";
  turns: Turn[];
  conclusion: Conclusion | null;
  conclusionRaw: string | null;
  error: string | null;
};

export const initialState: DebateState = {
  status: "idle",
  turns: [],
  conclusion: null,
  conclusionRaw: null,
  error: null,
};

export type Action = DebateEvent | { type: "start" } | { type: "stop" } | { type: "reset" };

export function debateReducer(state: DebateState, action: Action): DebateState {
  switch (action.type) {
    case "reset":
      return initialState;
    case "start":
      return { ...initialState, status: "running" };
    case "stop":
      return state.status === "running" ? { ...state, status: "stopped" } : state;
    case "turn_start":
      return {
        ...state,
        turns: [
          ...state.turns,
          { id: action.turnId, speakerId: action.speakerId, round: action.round, text: "", done: false },
        ],
      };
    case "delta":
      return {
        ...state,
        turns: state.turns.map((t) =>
          t.id === action.turnId ? { ...t, text: t.text + action.text } : t,
        ),
      };
    case "turn_end":
      return {
        ...state,
        turns: state.turns.map((t) => (t.id === action.turnId ? { ...t, done: true } : t)),
      };
    case "conclusion":
      return { ...state, conclusion: action.conclusion };
    case "conclusion_raw":
      return { ...state, conclusionRaw: action.text };
    case "error":
      return { ...state, status: "error", error: action.message };
    case "done":
      return { ...state, status: "finished" };
  }
}
