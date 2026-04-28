import { invoke } from "@tauri-apps/api/core";
import type {
  BsodEvent,
  CriticalEvent,
  Minidump,
  ProcessRow,
  QuickTool,
  StartupEntry,
  SystemInfo,
  SystemSnapshot,
} from "./types";

/**
 * Thin wrapper around Tauri commands. When running in a normal browser
 * (e.g. `vite` standalone, for frontend development), the invoke bridge is
 * missing — we surface a readable error and any caller can fall back to
 * mocked data if desired.
 */
function isTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

function guard<T>(fn: () => Promise<T>): Promise<T> {
  if (!isTauri()) {
    return Promise.reject(
      new Error(
        "Tauri bridge not available. Launch the app via `npm run tauri:dev`.",
      ),
    );
  }
  return fn();
}

export const api = {
  getSystemSnapshot: () =>
    guard<SystemSnapshot>(() => invoke("get_system_snapshot")),
  getSystemInfo: () => guard<SystemInfo>(() => invoke("get_system_info")),
  listQuickTools: () => guard<QuickTool[]>(() => invoke("list_quick_tools")),
  launchQuickTool: (id: string) =>
    guard<void>(() => invoke("launch_quick_tool", { id })),
  listMinidumps: () => guard<Minidump[]>(() => invoke("list_minidumps")),
  listBsodEvents: () => guard<BsodEvent[]>(() => invoke("list_bsod_events")),
  listProcesses: () => guard<ProcessRow[]>(() => invoke("list_processes")),
  killProcess: (pid: number) =>
    guard<boolean>(() => invoke("kill_process", { pid })),
  listCriticalEvents: (limit = 100) =>
    guard<CriticalEvent[]>(() => invoke("list_critical_events", { limit })),
  listStartupEntries: () =>
    guard<StartupEntry[]>(() => invoke("list_startup_entries")),
};

export function isTauriRuntime(): boolean {
  return isTauri();
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB", "PB"];
  const i = Math.min(
    sizes.length - 1,
    Math.floor(Math.log(bytes) / Math.log(k)),
  );
  return `${(bytes / Math.pow(k, i)).toFixed(decimals)} ${sizes[i]}`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "—";
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export function formatIso(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString();
}
