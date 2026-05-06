import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GradientBackground } from "./components/GradientBackground";
import { TitleBar } from "./components/TitleBar";
import { HeroBanner } from "./components/HeroBanner";
import { Terminal, type TerminalLine } from "./components/Terminal";
import { StatusCard, type CardData } from "./components/StatusCard";
import { PipelineButton } from "./components/PipelineButton";
import { StepDetail } from "./components/StepDetail";
import {
  collectStatus,
  detectWindowsVersion,
  isTauri,
  listenPipeline,
  runPipeline,
} from "./lib/api";
import type {
  PipelineEvent,
  PipelineStatus,
  StepStatus,
  WindowsVersion,
} from "./lib/types";

interface CardDef {
  id: string;
  title: string;
  subtitle: string;
  icon: CardData["icon"];
  matchSteps: string[];
}

const CARDS: CardDef[] = [
  {
    id: "core-isolation",
    title: "CORE ISO",
    subtitle: "MEMORY INTEGRITY",
    icon: "shield",
    matchSteps: ["core-isolation"],
  },
  {
    id: "kvc",
    title: "KVC.EXE",
    subtitle: "DRIVER SIGNER",
    icon: "syringe",
    matchSteps: ["kvc", "kvc-install"],
  },
  {
    id: "msi",
    title: "MSI BURN",
    subtitle: "AFTERBURNER GUARD",
    icon: "thermometer",
    matchSteps: ["msi-stop", "msi-start"],
  },
  {
    id: "dse",
    title: "DSE",
    subtitle: "DRIVER ENFORCEMENT",
    icon: "key-square",
    matchSteps: ["dse-off", "dse-on"],
  },
  {
    id: "loader",
    title: "LOADER",
    subtitle: "GAME EXECUTABLE",
    icon: "gamepad-2",
    matchSteps: ["loader-find", "loader-launch"],
  },
  {
    id: "defender",
    title: "DEFENDER",
    subtitle: "EXCLUSION CLEANUP",
    icon: "shield-check",
    matchSteps: ["defender"],
  },
];

const PIPELINE_STEPS: { id: string; title: string }[] = [
  { id: "core-isolation", title: "Check Core Isolation (Memory Integrity)" },
  { id: "kvc", title: "Verify kvc.exe presence" },
  { id: "kvc-install", title: "Install kvc.exe (download + extract 7z)" },
  { id: "msi-stop", title: "Stop MSI Afterburner" },
  { id: "dse-off", title: "Disable DSE via kvc.exe --safe" },
  { id: "loader-find", title: "Find loader executable" },
  { id: "loader-launch", title: "Launch loader" },
  { id: "dse-on", title: "Re-enable DSE" },
  { id: "msi-start", title: "Restart MSI Afterburner" },
  { id: "defender", title: "Remove Defender exclusions for kvc.exe" },
];

interface StepState {
  status: StepStatus;
  message?: string;
  detail?: string;
}

function eventLevelToCard(level: PipelineEvent["level"]): StepStatus {
  switch (level) {
    case "ok":
      return "ok";
    case "warn":
      return "warn";
    case "error":
      return "error";
    default:
      return "running";
  }
}

function aggregate(matched: StepState[]): StepStatus {
  if (matched.length === 0) return "pending";
  if (matched.some((s) => s.status === "error")) return "error";
  if (matched.some((s) => s.status === "warn")) return "warn";
  if (matched.some((s) => s.status === "running")) return "running";
  if (matched.every((s) => s.status === "ok")) return "ok";
  return "pending";
}

function seedFromStatus(
  cardId: string,
  fallback: StepStatus,
  status: PipelineStatus | null,
): StepStatus {
  if (fallback !== "pending" || !status) return fallback;
  switch (cardId) {
    case "core-isolation":
      return status.core_isolation.status;
    case "kvc":
      return status.kvc.status;
    case "msi":
      return status.msi_running ? "warn" : "ok";
    case "loader":
      return status.loader.path ? "ok" : "warn";
    default:
      return fallback;
  }
}

export default function App() {
  const [winVer, setWinVer] = useState<WindowsVersion | null>(null);
  const [status, setStatus] = useState<PipelineStatus | null>(null);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<"idle" | "running" | "ok" | "error">(
    "idle",
  );
  const [stepState, setStepState] = useState<Record<string, StepState>>({});
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const lineIdRef = useRef(1);
  const insideTauri = isTauri();

  const pushLine = useCallback(
    (level: TerminalLine["level"], text: string) => {
      const id = lineIdRef.current++;
      setLines((prev) => [...prev.slice(-200), { id, level, text }]);
    },
    [],
  );

  useEffect(() => {
    pushLine("info", "Purging zombie memory handles...");
    if (!insideTauri) {
      pushLine(
        "warn",
        "Running outside Tauri shell — pipeline disabled (preview mode).",
      );
      return;
    }
    pushLine("ok", "UPLINK ESTABLISHED.");
    void (async () => {
      const wv = await detectWindowsVersion();
      if (wv) {
        setWinVer(wv);
        pushLine(
          "ok",
          `Detected: ${wv.name}${wv.display_version ? ` ${wv.display_version}` : ""}${wv.build ? ` (build ${wv.build})` : ""}`,
        );
      }
      const st = await collectStatus();
      if (st) setStatus(st);
    })();
  }, [insideTauri, pushLine]);

  useEffect(() => {
    if (!insideTauri) return;
    let dispose: (() => void) | undefined;
    void (async () => {
      dispose = await listenPipeline<PipelineEvent>((ev) => {
        pushLine(ev.level === "info" ? "info" : ev.level, ev.message);
        setStepState((prev) => ({
          ...prev,
          [ev.step]: {
            status: eventLevelToCard(ev.level),
            message: ev.message,
          },
        }));
        if (ev.step === "pipeline" && ev.level === "ok") {
          setPhase("ok");
          setRunning(false);
        }
        if (ev.step === "pipeline" && ev.level === "error") {
          setPhase("error");
          setRunning(false);
        }
      });
    })();
    return () => {
      dispose?.();
    };
  }, [insideTauri, pushLine]);

  const cards: CardData[] = useMemo(() => {
    return CARDS.map((c) => {
      const matched = c.matchSteps
        .map((id) => stepState[id])
        .filter((s): s is StepState => Boolean(s));
      const aggregated = aggregate(matched);
      const seeded = seedFromStatus(c.id, aggregated, status);
      return {
        id: c.id,
        title: c.title,
        subtitle: c.subtitle,
        icon: c.icon,
        status: seeded,
        loading: seeded === "running",
      };
    });
  }, [stepState, status]);

  const detailRows = useMemo(
    () =>
      PIPELINE_STEPS.map((s, i) => {
        const st = stepState[s.id];
        return {
          id: s.id,
          index: i + 1,
          title: s.title,
          status: st?.status ?? "pending",
          result: st
            ? {
                status: st.status,
                message: st.message ?? "",
                detail: st.detail,
              }
            : undefined,
        };
      }),
    [stepState],
  );

  const onRun = useCallback(async () => {
    if (!insideTauri) {
      pushLine("error", "Tauri runtime not detected — open the desktop app.");
      return;
    }
    setRunning(true);
    setPhase("running");
    setStepState({});
    pushLine("command", "run pipeline");
    try {
      await runPipeline();
    } catch (e) {
      pushLine("error", String(e));
      setPhase("error");
      setRunning(false);
    }
  }, [insideTauri, pushLine]);

  return (
    <div className="vignette relative h-screen w-screen overflow-hidden">
      <GradientBackground />

      <div className="relative z-10 flex h-full w-full flex-col gap-3 p-4">
        <TitleBar version="3.2.0" subtitle="Hypervisor Execution Pipeline" />

        <div className="grid flex-1 grid-cols-1 gap-3 overflow-hidden lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex min-h-0 flex-col gap-3">
            <div className="panel flex flex-col items-center gap-2 px-4 py-3">
              <HeroBanner status={phase} windowsName={winVer?.name} />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
              {cards.map((c) => (
                <StatusCard key={c.id} data={c} />
              ))}
            </div>

            <div className="min-h-0 flex-1">
              <Terminal lines={lines} prompt="HV" />
            </div>

            <div className="flex items-center gap-3">
              <PipelineButton
                state={phase}
                disabled={!insideTauri || running}
                onRun={onRun}
              />
            </div>
          </div>

          <div className="flex min-h-0 flex-col gap-3">
            <div className="panel px-4 py-3">
              <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-hv-dim">
                System
              </div>
              <div className="mt-1 text-sm text-white/85">
                {winVer ? (
                  <>
                    {winVer.name}
                    {winVer.display_version
                      ? ` ${winVer.display_version}`
                      : ""}
                    {winVer.build ? ` · build ${winVer.build}` : ""}
                  </>
                ) : insideTauri ? (
                  "Detecting..."
                ) : (
                  "Preview mode (browser)"
                )}
              </div>
              {status?.loader?.path && (
                <div className="mt-2 break-all font-mono text-[11px] text-hv-cyan">
                  Loader: {status.loader.path}
                </div>
              )}
            </div>

            <div className="min-h-0 flex-1">
              <StepDetail rows={detailRows} />
            </div>
          </div>
        </div>

        <div className="text-center font-mono text-[10px] uppercase tracking-[0.3em] text-hv-dim">
          HV-Launcher By SOULX3X · UI by Pirate Station
        </div>
      </div>
    </div>
  );
}
