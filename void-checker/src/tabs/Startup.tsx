import { useCallback, useEffect, useState } from "react";
import { Rocket } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { ErrorBanner } from "../components/ErrorBanner";
import { EmptyState } from "../components/EmptyState";
import { api } from "../lib/api";
import type { StartupEntry } from "../lib/types";

export function StartupTab() {
  const [entries, setEntries] = useState<StartupEntry[]>([]);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setEntries(await api.listStartupEntries());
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

  const bySource = entries.reduce<Record<string, StartupEntry[]>>((acc, e) => {
    (acc[e.source] ??= []).push(e);
    return acc;
  }, {});

  return (
    <>
      <TopBar
        title="Startup"
        subtitle="Автозагрузка из реестра и Startup-папок"
        onRefresh={load}
        refreshing={loading}
      />
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {error ? <ErrorBanner error={error} /> : null}
        {Object.keys(bySource).length === 0 ? (
          <EmptyState
            icon={Rocket}
            title="Автозагрузка пуста"
            description="Либо нет записей в Run/RunOnce, либо не удалось прочитать реестр."
          />
        ) : (
          Object.entries(bySource).map(([source, list]) => (
            <section key={source} className="card">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-white/60">
                  <Rocket className="h-4 w-4" />
                  {source}
                </h2>
                <span className="chip glass text-white/55">{list.length}</span>
              </div>
              <div className="overflow-hidden rounded-xl border border-white/5">
                <table className="w-full text-sm">
                  <thead className="bg-white/[0.03] text-left text-xs uppercase tracking-wider text-white/50">
                    <tr>
                      <th className="px-4 py-2.5">Name</th>
                      <th className="px-4 py-2.5">Command</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {list.map((e, i) => (
                      <tr key={`${source}-${i}`} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-2 font-medium text-white/90">
                          {e.name}
                        </td>
                        <td className="px-4 py-2 font-mono text-[12px] text-white/60 break-all">
                          {e.command}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))
        )}
      </div>
    </>
  );
}
