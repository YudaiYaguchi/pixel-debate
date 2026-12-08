import "server-only";

const BASE_URL = process.env.LLM_BASE_URL ?? "http://localhost:11434";
const MODEL = process.env.LLM_MODEL ?? "gemma4";

export type OllamaMessage = { role: "system" | "user" | "assistant"; content: string };

export class OllamaError extends Error {}

type StreamOptions = {
  messages: OllamaMessage[];
  signal?: AbortSignal;
  maxTokens?: number;
  json?: boolean;
};

/** Ollama の /api/chat をストリーミングで呼び、テキスト断片を順に yield する。 */
export async function* streamOllama(opts: StreamOptions): AsyncGenerator<string> {
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal: opts.signal,
      body: JSON.stringify({
        model: MODEL,
        messages: opts.messages,
        stream: true,
        // gemma4 は思考モードだと num_predict を思考で使い切り本文が空になるため無効化
        think: false,
        ...(opts.json ? { format: "json" } : {}),
        options: { num_predict: opts.maxTokens ?? 300, temperature: 0.8 },
      }),
    });
  } catch (e) {
    if (opts.signal?.aborted) throw e;
    throw new OllamaError("LLM(Ollama)に接続できませんでした。起動しているか確認してください。");
  }
  if (!res.ok || !res.body) {
    throw new OllamaError(`LLMがエラーを返しました (HTTP ${res.status})`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let nl: number;
    while ((nl = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line) continue;
      const chunk = JSON.parse(line) as {
        message?: { content?: string };
        error?: string;
      };
      if (chunk.error) throw new OllamaError(chunk.error);
      if (chunk.message?.content) yield chunk.message.content;
    }
  }
}
