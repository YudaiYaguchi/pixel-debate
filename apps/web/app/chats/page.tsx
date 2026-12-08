import type { Metadata } from "next";
import { DebateScreen } from "@/features/debate";

export const metadata: Metadata = { title: "AI討論ステージ" };

export default function ChatsPage() {
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8">
      <h1 className="text-center text-3xl tracking-widest text-yellow-300">
        ★ AI とうろん ステージ ★
      </h1>
      <DebateScreen />
    </main>
  );
}
