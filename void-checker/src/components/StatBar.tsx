import clsx from "clsx";

interface Props {
  value: number; // 0..100
  height?: "sm" | "md";
  tone?: "purple" | "cyan" | "pink" | "auto";
}

export function StatBar({ value, height = "md", tone = "auto" }: Props) {
  const clamped = Math.max(0, Math.min(100, value));
  const gradient =
    tone === "purple"
      ? "from-purple-500 to-fuchsia-400"
      : tone === "cyan"
        ? "from-cyan-400 to-sky-500"
        : tone === "pink"
          ? "from-pink-500 to-rose-400"
          : clamped > 85
            ? "from-rose-500 to-orange-400"
            : clamped > 60
              ? "from-amber-400 to-pink-400"
              : "from-purple-500 via-fuchsia-400 to-cyan-400";

  return (
    <div
      className={clsx(
        "w-full overflow-hidden rounded-full bg-white/5 ring-1 ring-white/5",
        height === "sm" ? "h-1.5" : "h-2.5",
      )}
    >
      <div
        className={clsx(
          "h-full rounded-full bg-gradient-to-r shadow-glow transition-[width] duration-500 ease-out",
          gradient,
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
