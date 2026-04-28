import { useCallback, useEffect, useMemo, useState } from "react";
import * as Icons from "lucide-react";
import { TopBar } from "../components/TopBar";
import { ErrorBanner } from "../components/ErrorBanner";
import { api } from "../lib/api";
import type { QuickTool } from "../lib/types";

function pickIcon(name: string): React.ComponentType<{ className?: string }> {
  // Convert lucide's id-style ("shield-alert") to PascalCase ("ShieldAlert").
  const pascal = name
    .split(/[-_]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
  const mod = Icons as unknown as Record<
    string,
    React.ComponentType<{ className?: string }>
  >;
  return mod[pascal] ?? Icons.AppWindow;
}

export function QuickToolsTab() {
  const [tools, setTools] = useState<QuickTool[]>([]);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [launching, setLaunching] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setTools(await api.listQuickTools());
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
    if (!q) return tools;
    return tools.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.command.toLowerCase().includes(q),
    );
  }, [tools, query]);

  async function run(tool: QuickTool) {
    setLaunching(tool.id);
    try {
      await api.launchQuickTool(tool.id);
      setToast(`Запущено: ${tool.name}`);
      window.setTimeout(() => setToast(null), 2400);
    } catch (e) {
      setError(e);
    } finally {
      setLaunching(null);
    }
  }

  return (
    <>
      <TopBar
        title="Quick Tools"
        subtitle="Быстрый запуск системных утилит"
        onRefresh={load}
        refreshing={loading}
      />
      <div className="flex-1 overflow-y-auto p-6">
        {error ? <ErrorBanner error={error} /> : null}

        <div className="mb-5 flex items-center gap-3">
          <div className="glass flex flex-1 items-center gap-2 rounded-xl px-3 py-2">
            <Icons.Search className="h-4 w-4 text-white/40" />
            <input
              className="w-full bg-transparent text-sm text-white placeholder:text-white/30 focus:outline-none"
              placeholder="Поиск по инструментам..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="chip glass text-white/60">
            {filtered.length} / {tools.length}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((tool) => {
            const Icon = pickIcon(tool.icon);
            const isLaunching = launching === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => run(tool)}
                disabled={isLaunching}
                className="group relative overflow-hidden rounded-2xl p-[1px] text-left transition-transform hover:-translate-y-0.5"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(168,85,247,0.35), rgba(34,211,238,0.2), rgba(244,114,182,0.35))",
                }}
              >
                <div className="relative flex h-full flex-col gap-2 rounded-[15px] bg-[#0a0816]/90 p-4 backdrop-blur-xl">
                  <div
                    className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-30 blur-2xl transition-opacity group-hover:opacity-60"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(168,85,247,0.7), transparent 70%)",
                    }}
                  />
                  <div className="flex items-center justify-between">
                    <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-purple-500/25 to-cyan-400/15 ring-1 ring-white/10">
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    {tool.admin_hint && (
                      <span className="chip bg-amber-400/10 text-amber-200 ring-1 ring-amber-300/20">
                        <Icons.ShieldAlert className="h-3 w-3" />
                        admin
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-[15px] font-semibold text-white">
                      {tool.name}
                    </div>
                    <div className="mt-0.5 text-[12.5px] leading-snug text-white/55">
                      {tool.description}
                    </div>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-2 text-[11px] text-white/40">
                    <code className="font-mono">{tool.command}</code>
                    <span className="inline-flex items-center gap-1 text-white/60 group-hover:text-white">
                      {isLaunching ? (
                        <Icons.Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Icons.ExternalLink className="h-3.5 w-3.5" />
                      )}
                      Запустить
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {toast && (
          <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
            <div className="glass-strong rounded-full px-4 py-2 text-sm text-white shadow-glow">
              {toast}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
