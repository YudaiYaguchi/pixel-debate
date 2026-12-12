import { NextRequest, NextResponse } from "next/server";
import { askLlm, LlmError } from "@/features/chat/server/llm";
import { chatRequestSchema } from "@/features/chat/types";

export async function POST(req: NextRequest) {
  const parsed = chatRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 400 },
    );
  }

  try {
    const reply = await askLlm(parsed.data.message, parsed.data.model);
    return NextResponse.json({ reply });
  } catch (e) {
    if (e instanceof LlmError) {
      return NextResponse.json({ error: e.message }, { status: e.status });
    }
    throw e;
  }
}
