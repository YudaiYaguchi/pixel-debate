import type { ChatErrorResponse, ChatRequest, ChatResponse } from "./types";

/** ブラウザから /api/chat を呼び、返答テキストを返す。 */
export async function sendMessage(req: ChatRequest): Promise<string> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(req),
  });
  const data: ChatResponse | ChatErrorResponse = await res.json();
  if (!res.ok) {
    throw new Error("error" in data ? data.error : "Request failed");
  }
  return (data as ChatResponse).reply;
}
