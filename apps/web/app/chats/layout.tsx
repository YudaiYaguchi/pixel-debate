import { DotGothic16 } from "next/font/google";
import "./pixel.css";

const dot = DotGothic16({ weight: "400", subsets: ["latin"], display: "swap" });

export default function ChatsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${dot.className} min-h-screen bg-[#0f0c29] text-slate-100`}>
      {children}
    </div>
  );
}
