import { motion } from "framer-motion";
import { ChevronRight, Minus, Square, X } from "lucide-react";

interface Props {
  version: string;
  subtitle: string;
}

export function TitleBar({ version, subtitle }: Props) {
  return (
    <div className="panel relative flex items-center justify-between px-4 py-2 text-[12px] uppercase tracking-[0.18em]">
      <motion.div
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-3"
      >
        <span className="text-hv-accent neon-text">&gt;_</span>
        <span className="text-white/90">HV-Launcher</span>
        <span className="text-hv-dim">v.{version}</span>
        <span className="text-hv-dim">|</span>
        <span className="text-hv-cyan neon-text-cyan">{subtitle}</span>
      </motion.div>

      <div className="flex items-center gap-2 text-hv-dim">
        <ChevronRight size={14} className="text-hv-accent" />
        <button
          type="button"
          aria-label="minimize"
          className="rounded p-1 hover:bg-white/5"
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          aria-label="maximize"
          className="rounded p-1 hover:bg-white/5"
        >
          <Square size={12} />
        </button>
        <button
          type="button"
          aria-label="close"
          className="rounded p-1 hover:bg-hv-danger/20 hover:text-hv-danger"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
