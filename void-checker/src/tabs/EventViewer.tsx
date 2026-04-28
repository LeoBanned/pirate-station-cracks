import { useCallback, useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { ErrorBanner } from "../components/ErrorBanner";
import { EmptyState } from "../components/EmptyState";
import { api, formatIso } from "../lib/api";
import type { CriticalEvent } from "../lib/types";

export function EventViewerTab() {
  const [events, setEvents] = useState<CriticalEvent[]>([]);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setEvents(await api.listCriticalEvents(150));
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (e) =>
        e.message.toLowerCase().includes(q) ||
        e.source.toLowerCase().includes(q) ||
        String(e.event_id).includes(q) ||
        e.log.toLowerCase().includes(q),
    );
  }, [events, query]);

  return (
    <>
      <TopBar
        title="Event Viewer"
        subtitle="Critical & Error события из System и Application"
        onRefresh={load}
        refreshing={loading}
      />
      <div className="flex min-h-0 flex-1 flex-col p-6">
        {error ? <ErrorBanner error={error} /> : null}
        <div className="mb-4 flex items-center gap-3">
          <div className="glass flex flex-1 items-center gap-2 rounded-xl px-3 py-2">
            <Search className="h-4 w-4 text-white/40" />
            <input
              className="w-full bg-transparent text-sm text-white placeholder:text-white/30 focus:outline-none"
              placeholder="Поиск по сообщениям / источникам / ID..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="chip glass text-white/60">
            {filtered.length} / {events.length}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="Событий не найдено" />
        ) : (
          <div className="flex-1 overflow-hidden rounded-2xl border border-white/5 glass">
            <div className="h-full overflow-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-[#0a0816]/90 text-left text-xs uppercase tracking-wider text-white/50 backdrop-blur">
                  <tr>
                    <th className="px-4 py-2.5">Time</th>
                    <th className="px-4 py-2.5">Level</th>
                    <th className="px-4 py-2.5">Log</th>
                    <th className="px-4 py-2.5">Source</th>
                    <th className="px-4 py-2.5">ID</th>
                    <th className="px-4 py-2.5">Message</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filtered.map((e, i) => (
                    <tr key={i} className="align-top hover:bg-white/[0.03]">
                      <td className="whitespace-nowrap px-4 py-2 text-white/70">
                        {formatIso(e.time_iso)}
                      </td>
                      <td className="px-4 py-2">
                        <span
                          className={
                            e.level.toLowerCase().includes("critical")
                              ? "chip bg-rose-400/10 text-rose-200 ring-1 ring-rose-300/20"
                              : "chip bg-amber-400/10 text-amber-200 ring-1 ring-amber-300/20"
                          }
                        >
                          {e.level}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-white/60">{e.log}</td>
                      <td className="px-4 py-2 text-white/70">{e.source}</td>
                      <td className="px-4 py-2 tabular-nums text-white/70">
                        {e.event_id}
                      </td>
                      <td className="px-4 py-2 max-w-[520px] text-white/80">
                        <div className="line-clamp-3 leading-snug">
                          {e.message}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
