import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { TopBar } from "../components/TopBar";
import { ErrorBanner } from "../components/ErrorBanner";
import { api, formatBytes, formatDuration } from "../lib/api";
import type { ProcessRow } from "../lib/types";

type SortKey = "name" | "pid" | "cpu_usage" | "memory_bytes" | "run_time_seconds";

export function ProcessesTab() {
  const [rows, setRows] = useState<ProcessRow[]>([]);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("cpu_usage");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await api.listProcesses());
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

  function changeSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "name" || key === "pid" ? "asc" : "desc");
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let arr = rows;
    if (q) {
      arr = rows.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          String(r.pid).includes(q) ||
          (r.exe ?? "").toLowerCase().includes(q),
      );
    }
    const sign = sortDir === "asc" ? 1 : -1;
    const sorted = [...arr].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === "string" && typeof bv === "string") {
        return av.localeCompare(bv) * sign;
      }
      return ((av as number) - (bv as number)) * sign;
    });
    return sorted;
  }, [rows, query, sortKey, sortDir]);

  async function doKill(pid: number) {
    if (!confirm(`Завершить процесс PID ${pid}?`)) return;
    try {
      await api.killProcess(pid);
      await load();
    } catch (e) {
      setError(e);
    }
  }

  return (
    <>
      <TopBar
        title="Processes"
        subtitle={`${rows.length} процессов · ПКМ / кнопка для kill`}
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
              placeholder="Имя, PID или путь..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="chip glass text-white/60">{filtered.length}</div>
        </div>

        <div className="flex-1 overflow-hidden rounded-2xl border border-white/5 glass">
          <div className="h-full overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-[#0a0816]/90 text-left text-xs uppercase tracking-wider text-white/50 backdrop-blur">
                <tr>
                  <Th sorted={sortKey === "name"} dir={sortDir} onClick={() => changeSort("name")}>
                    Process
                  </Th>
                  <Th sorted={sortKey === "pid"} dir={sortDir} onClick={() => changeSort("pid")}>
                    PID
                  </Th>
                  <Th sorted={sortKey === "cpu_usage"} dir={sortDir} onClick={() => changeSort("cpu_usage")}>
                    CPU %
                  </Th>
                  <Th sorted={sortKey === "memory_bytes"} dir={sortDir} onClick={() => changeSort("memory_bytes")}>
                    Memory
                  </Th>
                  <Th sorted={sortKey === "run_time_seconds"} dir={sortDir} onClick={() => changeSort("run_time_seconds")}>
                    Uptime
                  </Th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((r) => (
                  <tr key={`${r.pid}-${r.name}`} className="hover:bg-white/[0.03]">
                    <td className="px-4 py-2 font-medium text-white/90">
                      <div className="truncate">{r.name}</div>
                      {r.exe && (
                        <div className="truncate font-mono text-[11px] text-white/40">
                          {r.exe}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-2 tabular-nums text-white/70">{r.pid}</td>
                    <td className="px-4 py-2 tabular-nums text-white/80">
                      {r.cpu_usage.toFixed(1)}%
                    </td>
                    <td className="px-4 py-2 tabular-nums text-white/70">
                      {formatBytes(r.memory_bytes)}
                    </td>
                    <td className="px-4 py-2 text-white/60">
                      {formatDuration(r.run_time_seconds)}
                    </td>
                    <td className="px-4 py-2 text-white/55">{r.status}</td>
                    <td className="px-4 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => doKill(r.pid)}
                        className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 px-2 py-1 text-xs font-medium text-rose-200 ring-1 ring-rose-400/20 hover:bg-rose-500/20"
                      >
                        <X className="h-3 w-3" /> Kill
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

interface ThProps {
  children: React.ReactNode;
  sorted: boolean;
  dir: "asc" | "desc";
  onClick: () => void;
}

function Th({ children, sorted, dir, onClick }: ThProps) {
  return (
    <th
      className="cursor-pointer select-none px-4 py-2.5 hover:text-white"
      onClick={onClick}
    >
      <span className="inline-flex items-center gap-1">
        {children}
        {sorted && <span className="text-white/70">{dir === "asc" ? "↑" : "↓"}</span>}
      </span>
    </th>
  );
}
