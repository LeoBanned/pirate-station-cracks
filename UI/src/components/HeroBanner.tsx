import { motion } from "framer-motion";

const LETTERS = ["H", "V", "-", "L", "A", "U", "N", "C", "H", "E", "R"];

export function HeroBanner({
  status,
  windowsName,
}: {
  status: "idle" | "running" | "ok" | "error";
  windowsName?: string;
}) {
  return (
    <div className="relative flex flex-col items-center justify-center py-6">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex items-baseline gap-3 font-mono text-2xl font-bold uppercase tracking-[0.4em] md:text-3xl"
      >
        <span className="text-hv-accent">[</span>
        {LETTERS.map((c, i) => (
          <motion.span
            key={`${c}-${i}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 * i }}
            className="hero-title"
          >
            {c}
          </motion.span>
        ))}
        <span className="text-hv-accent">]</span>
      </motion.div>

      <div className="mt-1 font-mono text-xs uppercase tracking-[0.35em] text-hv-dim">
        Hypervisor Execution Pipeline
      </div>

      <div className="mt-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-hv-dim">
        <StatusDot status={status} />
        <span>
          {windowsName ? `${windowsName} · ` : ""}
          {labelFor(status)}
        </span>
      </div>
    </div>
  );
}

function labelFor(s: "idle" | "running" | "ok" | "error") {
  switch (s) {
    case "running":
      return "Pipeline running";
    case "ok":
      return "Pipeline complete";
    case "error":
      return "Pipeline halted";
    default:
      return "Stand by";
  }
}

function StatusDot({ status }: { status: "idle" | "running" | "ok" | "error" }) {
  const color =
    status === "ok"
      ? "bg-hv-ok shadow-glow-ok"
      : status === "error"
        ? "bg-hv-danger shadow-glow-danger"
        : status === "running"
          ? "bg-hv-cyan shadow-glow-cyan animate-pulse-slow"
          : "bg-hv-accent shadow-glow animate-pulse-slow";
  return <span className={`h-2 w-2 rounded-full ${color}`} aria-hidden />;
}
