import { motion } from "framer-motion";
import { Play, Loader2, RotateCcw } from "lucide-react";

interface Props {
  state: "idle" | "running" | "ok" | "error";
  disabled?: boolean;
  onRun: () => void;
}

export function PipelineButton({ state, disabled, onRun }: Props) {
  const Icon = state === "running" ? Loader2 : state === "idle" ? Play : RotateCcw;
  const label =
    state === "running"
      ? "Executing pipeline..."
      : state === "ok"
        ? "Run pipeline again"
        : state === "error"
          ? "Retry pipeline"
          : "Run pipeline";
  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.02 } : undefined}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      disabled={disabled || state === "running"}
      onClick={onRun}
      className={`pipeline-button group relative flex w-full items-center justify-center gap-3 rounded-2xl px-6 py-4 font-mono text-[13px] font-semibold uppercase tracking-[0.32em] text-black shadow-glow disabled:cursor-not-allowed disabled:opacity-60`}
      type="button"
    >
      <span className="absolute inset-0 rounded-2xl bg-black/0 transition group-hover:bg-black/10" />
      <Icon
        size={18}
        className={state === "running" ? "animate-spin" : undefined}
      />
      <span>{label}</span>
    </motion.button>
  );
}
