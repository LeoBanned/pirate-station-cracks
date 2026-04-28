import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Cpu,
  HardDrive,
  MemoryStick,
  Network,
  Timer,
} from "lucide-react";
import { TopBar } from "../components/TopBar";
import { StatBar } from "../components/StatBar";
import { ErrorBanner } from "../components/ErrorBanner";
import { api, formatBytes, formatDuration } from "../lib/api";
import type { SystemSnapshot } from "../lib/types";

const POLL_MS = 2000;

export function DashboardTab() {
  const [snap, setSnap] = useState<SystemSnapshot | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const next = await api.getSystemSnapshot();
      setSnap(next);
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const id = window.setInterval(load, POLL_MS);
    return () => window.clearInterval(id);
  }, [load]);

  const memPct = snap
    ? (snap.used_memory / Math.max(1, snap.total_memory)) * 100
    : 0;
  const swapPct = snap
    ? (snap.used_swap / Math.max(1, snap.total_swap)) * 100
    : 0;

  return (
    <>
      <TopBar
        title="Dashboard"
        subtitle="Реалтайм мониторинг ресурсов"
        onRefresh={load}
        refreshing={loading}
      />
      <div className="flex-1 overflow-y-auto p-6">
        {error ? <ErrorBanner error={error} /> : null}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={Cpu}
            label="CPU"
            value={`${(snap?.global_cpu_usage ?? 0).toFixed(1)}%`}
            bar={snap?.global_cpu_usage ?? 0}
            tone="purple"
            hint={`${snap?.cpus.length ?? 0} logical cores`}
          />
          <StatCard
            icon={MemoryStick}
            label="Memory"
            value={
              snap
                ? `${formatBytes(snap.used_memory)} / ${formatBytes(snap.total_memory)}`
                : "—"
            }
            bar={memPct}
            tone="cyan"
            hint={`${memPct.toFixed(1)}% used`}
          />
          <StatCard
            icon={HardDrive}
            label="Swap"
            value={
              snap && snap.total_swap > 0
                ? `${formatBytes(snap.used_swap)} / ${formatBytes(snap.total_swap)}`
                : "—"
            }
            bar={swapPct}
            tone="pink"
            hint={snap ? `${swapPct.toFixed(1)}% used` : ""}
          />
          <StatCard
            icon={Activity}
            label="Processes"
            value={snap ? String(snap.process_count) : "—"}
            hint={snap ? `Uptime ${formatDuration(snap.uptime_seconds)}` : ""}
            Icon2={Timer}
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
          <section className="card xl:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-white/60">
                Per-core CPU
              </h2>
              <span className="text-xs text-white/40">
                Обновление каждые {POLL_MS / 1000}s
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-3 xl:grid-cols-4">
              {snap?.cpus.map((c, i) => (
                <div key={i} className="min-w-0">
                  <div className="flex items-center justify-between text-xs text-white/60">
                    <span className="truncate">CPU {i}</span>
                    <span className="tabular-nums text-white/80">
                      {c.usage.toFixed(0)}%
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <StatBar value={c.usage} height="sm" />
                  </div>
                  <div className="mt-1 text-[10px] text-white/35 tabular-nums">
                    {c.frequency_mhz} MHz
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/60">
              Disks
            </h2>
            <div className="space-y-3">
              {snap?.disks.map((d, i) => {
                const used = d.total_bytes - d.available_bytes;
                const pct = (used / Math.max(1, d.total_bytes)) * 100;
                return (
                  <div key={i}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="truncate font-medium text-white/90">
                        {d.mount || d.name}
                      </span>
                      <span className="text-xs text-white/50">
                        {formatBytes(used)} / {formatBytes(d.total_bytes)}
                      </span>
                    </div>
                    <div className="mt-1.5">
                      <StatBar value={pct} height="sm" />
                    </div>
                    <div className="mt-1 text-[10px] text-white/35">
                      {d.file_system}
                      {d.is_removable ? " · removable" : ""}
                    </div>
                  </div>
                );
              })}
              {snap && snap.disks.length === 0 && (
                <div className="text-sm text-white/50">Нет доступных дисков.</div>
              )}
            </div>
          </section>
        </div>

        <section className="card mt-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/60">
              Network interfaces
            </h2>
            <Network className="h-4 w-4 text-white/40" />
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {snap?.networks.map((n, i) => (
              <div
                key={i}
                className="rounded-xl border border-white/5 bg-white/[0.03] p-3"
              >
                <div className="truncate text-sm font-medium text-white/90">
                  {n.interface}
                </div>
                <div className="mt-1 flex items-center justify-between text-xs text-white/55">
                  <span>↓ {formatBytes(n.received_bytes)}</span>
                  <span>↑ {formatBytes(n.transmitted_bytes)}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

interface StatCardProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  bar?: number;
  tone?: "purple" | "cyan" | "pink";
  hint?: string;
  Icon2?: React.ComponentType<{ className?: string }>;
}

function StatCard({ icon: Icon, label, value, bar, tone, hint, Icon2 }: StatCardProps) {
  return (
    <div className="card gradient-border overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-white/55">
          <Icon className="h-4 w-4" />
          <span className="text-xs uppercase tracking-wider">{label}</span>
        </div>
        {Icon2 && <Icon2 className="h-4 w-4 text-white/30" />}
      </div>
      <div className="stat-value">{value}</div>
      {hint && <div className="mt-1 text-xs text-white/40">{hint}</div>}
      {typeof bar === "number" && (
        <div className="mt-3">
          <StatBar value={bar} tone={tone} />
        </div>
      )}
    </div>
  );
}
