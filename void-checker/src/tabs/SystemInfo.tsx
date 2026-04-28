import { useCallback, useEffect, useState } from "react";
import { Cpu, Globe2, Server } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { ErrorBanner } from "../components/ErrorBanner";
import { api, formatBytes } from "../lib/api";
import type { SystemInfo } from "../lib/types";

export function SystemInfoTab() {
  const [info, setInfo] = useState<SystemInfo | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setInfo(await api.getSystemInfo());
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const items: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }[] = [
    { icon: Server, label: "Host name", value: info?.host_name ?? "—" },
    { icon: Globe2, label: "OS", value: `${info?.os_name ?? "—"} ${info?.os_version ?? ""}`.trim() },
    { icon: Server, label: "Kernel", value: info?.kernel_version ?? "—" },
    { icon: Cpu, label: "CPU", value: info?.cpu_brand ?? "—" },
    {
      icon: Cpu,
      label: "Cores",
      value:
        info
          ? `${info.cpu_cores ?? "?"} physical · ${info.cpu_logical} logical`
          : "—",
    },
    { icon: Cpu, label: "Architecture", value: info?.arch ?? "—" },
    {
      icon: Server,
      label: "Total memory",
      value: info ? formatBytes(info.total_memory) : "—",
    },
  ];

  return (
    <>
      <TopBar
        title="System Info"
        subtitle="Железо и операционная система"
        onRefresh={load}
        refreshing={loading}
      />
      <div className="flex-1 overflow-y-auto p-6">
        {error ? <ErrorBanner error={error} /> : null}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((it) => {
            const Icon = it.icon;
            return (
              <div key={it.label} className="card">
                <div className="flex items-center gap-2 text-white/50">
                  <Icon className="h-4 w-4" />
                  <span className="stat-label">{it.label}</span>
                </div>
                <div className="mt-2 break-words text-base font-medium text-white">
                  {it.value}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
