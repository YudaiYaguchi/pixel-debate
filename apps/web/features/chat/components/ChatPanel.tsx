"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { sendMessage } from "../api";

export function ChatPanel() {
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
    setLoading(true);
    setReply("");
    try {
      setReply(
        await sendMessage({
          message: "Next.jsのベストアーキテクチャについて教えてください",
        }),
      );
    } catch (e) {
      setReply(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <Button onClick={send} disabled={loading}>
        {loading ? "送信中..." : "LLMに送信"}
      </Button>
      {reply && <p className="max-w-md whitespace-pre-wrap">{reply}</p>}
    </div>
  );
}
