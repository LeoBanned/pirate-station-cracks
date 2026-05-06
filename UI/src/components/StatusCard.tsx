import { motion } from "framer-motion";
import {
  Gamepad2,
  KeySquare,
  type LucideIcon,
  Monitor,
  Shield,
  ShieldCheck,
  Syringe,
  Thermometer,
} from "lucide-react";
import type { StepStatus } from "../lib/types";

export interface CardData {
  id: string;
  title: string;
  subtitle: string;
  status: StepStatus;
  icon: keyof typeof ICONS;
  loading?: boolean;
}

const ICONS = {
  shield: Shield,
  syringe: Syringe,
  thermometer: Thermometer,
  "key-square": KeySquare,
  "gamepad-2": Gamepad2,
  "shield-check": ShieldCheck,
  monitor: Monitor,
} satisfies Record<string, LucideIcon>;

const STATUS_TONE: Record<
  StepStatus,
  {
    border: string;
    glow: string;
    accent: string;
    label: string;
    fill: string;
  }
> = {
  pending: {
    border: "border-hv-border",
    glow: "shadow-none",
    accent: "text-hv-dim",
    label: "STAND BY",
    fill: "bg-hv-panel2",
  },
  running: {
    border: "border-hv-cyan/60",
    glow: "shadow-glow-cyan",
    accent: "text-hv-cyan",
    label: "WORKING",
    fill: "bg-hv-panel",
  },
  ok: {
    border: "border-hv-ok/55",
    glow: "shadow-glow-ok",
    accent: "text-hv-ok",
    label: "READY",
    fill: "bg-hv-panel",
  },
  warn: {
    border: "border-hv-amber/55",
    glow: "shadow-glow-amber",
    accent: "text-hv-amber",
    label: "ATTENTION",
    fill: "bg-hv-panel",
  },
  error: {
    border: "border-hv-danger/60",
    glow: "shadow-glow-danger",
    accent: "text-hv-danger",
    label: "BLOCKED",
    fill: "bg-hv-panel",
  },
  notapplicable: {
    border: "border-hv-border",
    glow: "shadow-none",
    accent: "text-hv-dim",
    label: "N/A",
    fill: "bg-hv-panel2",
  },
};

export function StatusCard({ data }: { data: CardData }) {
  const tone = STATUS_TONE[data.status];
  const Icon = ICONS[data.icon] ?? Shield;
  const hot =
    data.status === "running" ||
    data.status === "ok" ||
    data.status === "warn" ||
    data.status === "error";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={`glow-card panel ${tone.fill} ${tone.border} ${tone.glow}`}
      data-hot={hot ? "true" : "false"}
    >
      <div className="relative flex flex-col items-center gap-3 px-4 py-5">
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-xl bg-black/40 ${tone.accent}`}
        >
          <Icon size={28} strokeWidth={1.6} />
          {data.loading && (
            <span className="absolute h-14 w-14 animate-spin-slow rounded-xl border border-dashed border-hv-cyan/40" />
          )}
        </div>

        <div className="text-center">
          <div className="font-mono text-[12px] font-semibold uppercase tracking-[0.22em] text-white">
            {data.title}
          </div>
          <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-hv-dim">
            {data.subtitle}
          </div>
        </div>

        <div
          className={`font-mono text-[10px] font-semibold uppercase tracking-[0.32em] ${tone.accent}`}
        >
          {tone.label}
        </div>
      </div>
    </motion.div>
  );
}
