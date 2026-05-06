export type StepStatus =
  | "pending"
  | "running"
  | "ok"
  | "warn"
  | "error"
  | "notapplicable";

export interface StepResult {
  status: StepStatus;
  message: string;
  detail?: string;
}

export interface WindowsVersion {
  name: string;
  display_version?: string | null;
  build?: number | null;
}

export interface MsiState {
  running: boolean;
  path: string | null;
}

export interface LoaderInfo {
  path: string | null;
  kind: "preferred" | "auto" | "custom";
  candidates: string[];
}

export interface PipelineStatus {
  windows: { Ok: WindowsVersion } | { Err: string };
  core_isolation: StepResult;
  kvc: StepResult;
  msi_running: boolean;
  loader: LoaderInfo;
  platform: "windows" | "other";
}

export interface PipelineEvent {
  step: string;
  label: string;
  level: "info" | "ok" | "warn" | "error";
  message: string;
}

export type StepId =
  | "winver"
  | "core-isolation"
  | "kvc"
  | "msi"
  | "dse"
  | "loader"
  | "defender";

export interface StepCard {
  id: StepId;
  title: string;
  subtitle: string;
  description: string;
  icon:
    | "shield"
    | "syringe"
    | "thermometer"
    | "key-square"
    | "gamepad-2"
    | "shield-check"
    | "monitor";
}
