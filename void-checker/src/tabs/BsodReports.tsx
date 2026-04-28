import { useCallback, useEffect, useState } from "react";
import { AlertOctagon, FileWarning, HardDriveDownload } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { ErrorBanner } from "../components/ErrorBanner";
import { EmptyState } from "../components/EmptyState";
import { api, formatBytes, formatIso } from "../lib/api";
import type { BsodEvent, Minidump } from "../lib/types";

export function BsodTab() {
  const [dumps, setDumps] = useState<Minidump[]>([]);
  const [events, setEvents] = useState<BsodEvent[]>([]);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [d, e] = await Promise.all([
        api.listMinidumps(),
        api.listBsodEvents(),
      ]);
      setDumps(d);
      setEvents(e);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <TopBar
        title="BSOD Reports"
        subtitle="Минидампы и критические события из журнала"
        onRefresh={load}
        refreshing={loading}
      />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {error ? <ErrorBanner error={error} /> : null}

        <section className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-white/60">
              <HardDriveDownload className="h-4 w-4" />
              Minidumps (C:\Windows\Minidump)
            </h2>
            <span className="chip glass text-white/55">
              {dumps.length} files
            </span>
          </div>
          {dumps.length === 0 ? (
            <EmptyState
              icon={FileWarning}
              title="Минидампы не найдены"
              description="Либо система не падала, либо дампы отключены в Settings → System → About → Advanced system settings."
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-white/5">
              <table className="w-full text-sm">
                <thead className="bg-white/[0.03] text-left text-xs uppercase tracking-wider text-white/50">
                  <tr>
                    <th className="px-4 py-2.5">File</th>
                    <th className="px-4 py-2.5">Size</th>
                    <th className="px-4 py-2.5">Modified</th>
                    <th className="px-4 py-2.5">Path</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {dumps.map((d) => (
                    <tr key={d.path} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-2.5 font-medium text-white/90">
                        {d.file_name}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-white/70">
                        {formatBytes(d.size_bytes)}
                      </td>
                      <td className="px-4 py-2.5 text-white/60">
                        {formatIso(d.modified_iso)}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-white/45">
                        {d.path}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-white/60">
              <AlertOctagon className="h-4 w-4" />
              BSOD-related events
            </h2>
            <span className="chip glass text-white/55">
              {events.length} events
            </span>
          </div>
          {events.length === 0 ? (
            <EmptyState
              title="Нет записей о сбоях"
              description="В журнале не найдено BugCheck, Kernel-Power 41 или EventLog 6008."
            />
          ) : (
            <ul className="space-y-3">
              {events.map((e, i) => (
                <li
                  key={i}
                  className="rounded-xl border border-white/5 bg-white/[0.03] p-4"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="chip bg-rose-400/10 text-rose-200 ring-1 ring-rose-300/20">
                      ID {e.event_id}
                    </span>
                    <span className="text-white/50">{e.source}</span>
                    <span className="ml-auto text-white/40">
                      {formatIso(e.time_iso)}
                    </span>
                  </div>
                  <div className="mt-2 text-sm leading-relaxed text-white/80">
                    {e.message || "(no message)"}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
