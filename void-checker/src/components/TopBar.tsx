import { Circle, RefreshCw } from "lucide-react";
import clsx from "clsx";
import { isTauriRuntime } from "../lib/api";

interface Props {
  title: string;
  subtitle?: string;
  onRefresh?: () => void;
  refreshing?: boolean;
}

export function TopBar({ title, subtitle, onRefresh, refreshing }: Props) {
  const tauri = isTauriRuntime();
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/5 bg-black/30 px-6 py-4 backdrop-blur-xl">
      <div>
        <h1 className="text-lg font-semibold text-white">{title}</h1>
        {subtitle && (
          <p className="mt-0.5 text-xs text-white/50">{subtitle}</p>
        )}
      </div>
      <div className="flex items-center gap-3">
        <span
          className={clsx(
            "chip glass",
            tauri ? "text-emerald-300" : "text-amber-300",
          )}
          title={
            tauri
              ? "Running inside Tauri — native commands available."
              : "Running in a plain browser — Tauri bridge not available."
          }
        >
          <Circle
            className={clsx(
              "h-2 w-2 fill-current",
              tauri ? "animate-pulse-slow" : "",
            )}
          />
          {tauri ? "Native bridge OK" : "Browser preview"}
        </span>
        {onRefresh && (
          <button
            type="button"
            className="btn-ghost"
            onClick={onRefresh}
            disabled={refreshing}
          >
            <RefreshCw
              className={clsx("h-4 w-4", refreshing && "animate-spin")}
            />
            Refresh
          </button>
        )}
      </div>
    </header>
  );
}
