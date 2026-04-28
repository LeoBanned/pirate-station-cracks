export function GradientBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-aurora" />
      <div className="absolute inset-0 grid-overlay" />
      <div className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-purple-500/25 blur-3xl animate-float" />
      <div
        className="absolute -bottom-32 -right-32 h-[520px] w-[520px] rounded-full bg-cyan-400/20 blur-3xl animate-float"
        style={{ animationDelay: "-3s" }}
      />
      <div
        className="absolute top-1/2 left-1/3 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-400/15 blur-3xl animate-float"
        style={{ animationDelay: "-1.5s" }}
      />
    </div>
  );
}
