import "server-only";
import { getSpeaker } from "../personas";
import {
  conclusionSchema,
  type DebateEvent,
  type PersonaId,
  type SpeakerId,
} from "../types";
import { streamOllama, type OllamaMessage } from "./ollama";
import {
  MODERATOR_SYSTEM,
  conclusionPrompt,
  introPrompt,
  personaSystemPrompt,
  turnPrompt,
} from "./prompts";

type Utterance = { speakerId: SpeakerId; name: string; text: string };

function nameOf(id: SpeakerId): string {
  return getSpeaker(id)?.name ?? id;
}

function formatTranscript(log: Utterance[]): string {
  return log.length ? log.map((u) => `${u.name}: ${u.text}`).join("\n") : "（まだ発言なし）";
}

/** gemma が ```json で囲んだ場合なども考慮して JSON を取り出す */
function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

/**
 * 討論を進行し、イベントを順に yield する。
 * 司会の導入 → ラウンドロビン × rounds → 司会の結論。
 */
export async function* runDebate(args: {
  topic: string;
  personaIds: PersonaId[];
  rounds: number;
  signal: AbortSignal;
}): AsyncGenerator<DebateEvent> {
  const { topic, personaIds, rounds, signal } = args;
  const log: Utterance[] = [];
  let turnId = 0;

  async function* speak(
    speakerId: SpeakerId,
    round: number,
    messages: OllamaMessage[],
  ): AsyncGenerator<DebateEvent> {
    const id = ++turnId;
    yield { type: "turn_start", turnId: id, speakerId, round };
    let text = "";
    for await (const delta of streamOllama({ messages, signal })) {
      text += delta;
      yield { type: "delta", turnId: id, text: delta };
    }
    yield { type: "turn_end", turnId: id };
    log.push({ speakerId, name: nameOf(speakerId), text: text.trim() });
  }

  try {
    yield* speak("moderator", 0, [
      { role: "system", content: MODERATOR_SYSTEM },
      { role: "user", content: introPrompt(topic, personaIds.map(nameOf)) },
    ]);

    for (let round = 1; round <= rounds; round++) {
      for (const id of personaIds) {
        yield* speak(id, round, [
          { role: "system", content: personaSystemPrompt(id) },
          {
            role: "user",
            content: turnPrompt({
              topic,
              name: nameOf(id),
              round,
              rounds,
              transcript: formatTranscript(log),
            }),
          },
        ]);
      }
    }

    let raw = "";
    for await (const delta of streamOllama({
      messages: [
        { role: "system", content: MODERATOR_SYSTEM },
        {
          role: "user",
          content: conclusionPrompt({
            topic,
            transcript: formatTranscript(log),
            participants: personaIds.map((id) => ({ id, name: nameOf(id) })),
          }),
        },
      ],
      signal,
      json: true,
      maxTokens: 800,
    })) {
      raw += delta;
    }
    const parsed = conclusionSchema.safeParse(extractJson(raw));
    yield parsed.success
      ? { type: "conclusion", conclusion: parsed.data }
      : { type: "conclusion_raw", text: raw.trim() };
    yield { type: "done" };
  } catch (e) {
    if (signal.aborted) return; // ユーザーの停止。結論は生成しない
    yield { type: "error", message: e instanceof Error ? e.message : "討論中にエラーが発生しました" };
  }
}
