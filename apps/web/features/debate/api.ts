import type { DebateEvent, DebateRequest } from "./types";

/** /api/debate を呼び、SSE で届くイベントを順に yield する。 */
export async function* streamDebate(
  req: DebateRequest,
  signal: AbortSignal,
): AsyncGenerator<DebateEvent> {
  const res = await fetch("/api/debate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(req),
    signal,
  });
  if (!res.ok || !res.body) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error ?? `リクエストに失敗しました (HTTP ${res.status})`);
  }

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += value;
    let sep: number;
    while ((sep = buffer.indexOf("\n\n")) >= 0) {
      const block = buffer.slice(0, sep);
      buffer = buffer.slice(sep + 2);
      const data = block
        .split("\n")
        .filter((l) => l.startsWith("data: "))
        .map((l) => l.slice(6))
        .join("");
      if (data) yield JSON.parse(data) as DebateEvent;
    }
  }
}
