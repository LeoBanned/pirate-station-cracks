export function GradientBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-hv-bg" />
      <div className="absolute inset-0 grid-bg opacity-40" />

      <div
        className="absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full blur-3xl opacity-50 animate-float"
        style={{
          background:
            "radial-gradient(closest-side, rgba(168,85,247,0.6), rgba(168,85,247,0))",
        }}
      />
      <div
        className="absolute top-1/3 -right-40 h-[560px] w-[560px] rounded-full blur-3xl opacity-40 animate-pulse-slow"
        style={{
          background:
            "radial-gradient(closest-side, rgba(34,211,238,0.55), rgba(34,211,238,0))",
        }}
      />
      <div
        className="absolute bottom-[-120px] left-1/4 h-[460px] w-[460px] rounded-full blur-3xl opacity-40 animate-float"
        style={{
          background:
            "radial-gradient(closest-side, rgba(244,114,182,0.55), rgba(244,114,182,0))",
        }}
      />

      <div className="scanlines opacity-40" />
    </div>
  );
}
