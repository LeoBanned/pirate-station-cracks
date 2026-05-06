import { motion, AnimatePresence } from "framer-motion";
import type { StepResult, StepStatus } from "../lib/types";

interface Row {
  id: string;
  index: number;
  title: string;
  status: StepStatus;
  result?: StepResult;
}

const TONE: Record<StepStatus, { dot: string; text: string }> = {
  pending: { dot: "bg-hv-dim", text: "text-hv-dim" },
  running: { dot: "bg-hv-cyan animate-pulse-slow", text: "text-hv-cyan" },
  ok: { dot: "bg-hv-ok", text: "text-hv-ok" },
  warn: { dot: "bg-hv-amber", text: "text-hv-amber" },
  error: { dot: "bg-hv-danger", text: "text-hv-danger" },
  notapplicable: { dot: "bg-hv-dim", text: "text-hv-dim" },
};

export function StepDetail({ rows }: { rows: Row[] }) {
  return (
    <div className="panel flex h-full flex-col overflow-hidden">
      <div className="border-b border-hv-border bg-black/30 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.25em] text-hv-dim">
        Pipeline · {rows.length} steps
      </div>
      <ol className="flex-1 overflow-y-auto px-3 py-2 font-mono text-[12px]">
        <AnimatePresence initial={false}>
          {rows.map((row) => (
            <motion.li
              key={row.id}
              layout
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-start gap-3 border-b border-hv-border/40 px-2 py-2 last:border-0"
            >
              <span className="w-6 shrink-0 text-right text-hv-dim">
                {row.index.toString().padStart(2, "0")}
              </span>
              <span
                className={`mt-1 inline-block h-2 w-2 shrink-0 rounded-full ${TONE[row.status].dot}`}
              />
              <div className="flex-1">
                <div className="text-white/90">{row.title}</div>
                {row.result?.message && (
                  <div className={`text-[11px] ${TONE[row.status].text}`}>
                    {row.result.message}
                  </div>
                )}
                {row.result?.detail && (
                  <div className="text-[10px] text-hv-dim">
                    {row.result.detail}
                  </div>
                )}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </div>
  );
}
