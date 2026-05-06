import type {
  LoaderInfo,
  MsiState,
  PipelineStatus,
  StepResult,
  WindowsVersion,
} from "./types";

type InvokeFn = <T>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
type ListenFn = <T>(
  event: string,
  handler: (e: { payload: T }) => void,
) => Promise<() => void>;

let _invoke: InvokeFn | null = null;
let _listen: ListenFn | null = null;

async function getInvoke(): Promise<InvokeFn | null> {
  if (_invoke) return _invoke;
  if (!isTauri()) return null;
  const mod = await import("@tauri-apps/api/core");
  _invoke = mod.invoke as unknown as InvokeFn;
  return _invoke;
}

async function getListen(): Promise<ListenFn | null> {
  if (_listen) return _listen;
  if (!isTauri()) return null;
  const mod = await import("@tauri-apps/api/event");
  _listen = mod.listen as unknown as ListenFn;
  return _listen;
}

export function isTauri(): boolean {
  return (
    typeof window !== "undefined" &&
    "__TAURI_INTERNALS__" in (window as unknown as Record<string, unknown>)
  );
}

export async function detectWindowsVersion(): Promise<WindowsVersion | null> {
  const invoke = await getInvoke();
  if (!invoke) return null;
  try {
    return await invoke<WindowsVersion>("detect_windows_version");
  } catch {
    return null;
  }
}

export async function checkCoreIsolation(): Promise<StepResult | null> {
  const invoke = await getInvoke();
  if (!invoke) return null;
  return invoke<StepResult>("check_core_isolation");
}

export async function checkKvc(): Promise<StepResult | null> {
  const invoke = await getInvoke();
  if (!invoke) return null;
  return invoke<StepResult>("check_kvc");
}

export async function installKvc(): Promise<StepResult | null> {
  const invoke = await getInvoke();
  if (!invoke) return null;
  return invoke<StepResult>("install_kvc");
}

export async function checkMsi(): Promise<MsiState | null> {
  const invoke = await getInvoke();
  if (!invoke) return null;
  return invoke<MsiState>("check_msi_afterburner");
}

export async function stopMsi(): Promise<StepResult | null> {
  const invoke = await getInvoke();
  if (!invoke) return null;
  return invoke<StepResult>("stop_msi_afterburner");
}

export async function startMsi(path?: string): Promise<StepResult | null> {
  const invoke = await getInvoke();
  if (!invoke) return null;
  return invoke<StepResult>("start_msi_afterburner", { path: path ?? null });
}

export async function toggleDse(on: boolean): Promise<StepResult | null> {
  const invoke = await getInvoke();
  if (!invoke) return null;
  return invoke<StepResult>("toggle_dse", { on });
}

export async function findLoader(custom?: string): Promise<LoaderInfo | null> {
  const invoke = await getInvoke();
  if (!invoke) return null;
  return invoke<LoaderInfo>("find_loader", { custom: custom ?? null });
}

export async function launchLoader(path: string): Promise<StepResult | null> {
  const invoke = await getInvoke();
  if (!invoke) return null;
  return invoke<StepResult>("launch_loader", { path });
}

export async function removeDefenderExclusions(): Promise<StepResult | null> {
  const invoke = await getInvoke();
  if (!invoke) return null;
  return invoke<StepResult>("remove_defender_exclusions");
}

export async function collectStatus(): Promise<PipelineStatus | null> {
  const invoke = await getInvoke();
  if (!invoke) return null;
  return invoke<PipelineStatus>("collect_status");
}

export async function runPipeline(
  customLoader?: string,
): Promise<StepResult[] | null> {
  const invoke = await getInvoke();
  if (!invoke) return null;
  return invoke<StepResult[]>("run_pipeline", {
    customLoader: customLoader ?? null,
  });
}

export async function listenPipeline<T>(
  handler: (payload: T) => void,
): Promise<() => void> {
  const listen = await getListen();
  if (!listen) return () => {};
  return listen<T>("hv://pipeline", (e) => handler(e.payload));
}
