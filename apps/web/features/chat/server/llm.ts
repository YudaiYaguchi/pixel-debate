import "server-only";

const LLM_BASE_URL = process.env.LLM_BASE_URL;
const DEFAULT_MODEL = "gemma4";

/** LLM API を呼び出して返答テキストを返す。失敗時は status 付きで throw する。 */
export async function askLlm(
  message: string,
  model: string = DEFAULT_MODEL,
): Promise<string> {
  const res = await fetch(`${LLM_BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      messages: [{ role: "user", content: message }],
      model,
      stream: false,
    }),
  });

  if (!res.ok) {
    throw new LlmError(res.status);
  }

  const data = await res.json();
  return data.message?.content ?? "No reply from LLM API";
}

export class LlmError extends Error {
  constructor(public status: number) {
    super("Failed to fetch from LLM API");
  }
}
