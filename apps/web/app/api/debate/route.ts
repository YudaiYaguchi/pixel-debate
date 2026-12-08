import { NextRequest, NextResponse } from "next/server";
import { runDebate } from "@/features/debate/server/engine";
import { DEFAULT_ROUNDS, debateRequestSchema } from "@/features/debate/types";

export const dynamic = "force-dynamic";

const MAX_CONCURRENT = 2;
const TIMEOUT_MS = 10 * 60 * 1000;
let active = 0;

export async function POST(req: NextRequest) {
  const parsed = debateRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 },
    );
  }
  if (active >= MAX_CONCURRENT) {
    return NextResponse.json(
      { error: "ただいま混み合っています。少し待ってからもう一度お試しください。" },
      { status: 429 },
    );
  }
  active++;

  const signal = AbortSignal.any([req.signal, AbortSignal.timeout(TIMEOUT_MS)]);
  const encoder = new TextEncoder();
  const events = runDebate({
    topic: parsed.data.topic,
    personaIds: parsed.data.personaIds,
    rounds: DEFAULT_ROUNDS,
    signal,
  });

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of events) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        }
      } catch {
        // 中断時などは黙って閉じる
      } finally {
        active--;
        try {
          controller.close();
        } catch {}
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
    },
  });
}
