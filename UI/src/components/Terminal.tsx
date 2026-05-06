import { motion } from "framer-motion";
import { useEffect, useRef } from "react";

export type TerminalLevel = "info" | "ok" | "warn" | "error" | "command";

export interface TerminalLine {
  id: number;
  level: TerminalLevel;
  text: string;
}

interface Props {
  lines: TerminalLine[];
  prompt?: string;
}

const PREFIX: Record<TerminalLevel, string> = {
  info: "[*]",
  ok: "[+]",
  warn: "[!]",
  error: "[x]",
  command: ">",
};

const COLOR: Record<TerminalLevel, string> = {
  info: "text-hv-amber",
  ok: "text-hv-ok",
  warn: "text-hv-amber",
  error: "text-hv-danger",
  command: "text-hv-cyan",
};

export function Terminal({ lines, prompt = "Enter Command" }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [lines]);

  return (
    <div className="panel relative flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-hv-border bg-black/30 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.25em] text-hv-dim">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-hv-danger/80" />
          <span className="h-2 w-2 rounded-full bg-hv-amber/80" />
          <span className="h-2 w-2 rounded-full bg-hv-ok/80" />
          <span className="ml-3 text-white/70">HV-Launcher Shell</span>
        </span>
        <span className="text-hv-accent neon-text">live</span>
      </div>

      <div
        ref={ref}
        className="flex-1 overflow-y-auto px-4 py-3 font-mono text-[13px] leading-relaxed"
      >
        {lines.map((line) => (
          <motion.div
            key={line.id}
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.18 }}
            className="term-line flex gap-2"
          >
            <span className={`shrink-0 font-bold ${COLOR[line.level]}`}>
              {PREFIX[line.level]}
            </span>
            <span
              className={
                line.level === "command" ? "text-white" : "text-white/80"
              }
            >
              {line.text}
            </span>
          </motion.div>
        ))}

        <div className="term-line flex items-center gap-2 pt-1 text-hv-cyan">
          <span className="text-hv-accent">{prompt}&gt;</span>
          <span className="text-white">_</span>
          <span className="inline-block h-4 w-2 bg-hv-cyan animate-blink-caret" />
        </div>
      </div>
    </div>
  );
}
