export interface CpuStat {
  name: string;
  usage: number;
  frequency_mhz: number;
}

export interface DiskStat {
  name: string;
  mount: string;
  file_system: string;
  total_bytes: number;
  available_bytes: number;
  is_removable: boolean;
}

export interface NetStat {
  interface: string;
  received_bytes: number;
  transmitted_bytes: number;
}

export interface SystemSnapshot {
  global_cpu_usage: number;
  cpus: CpuStat[];
  total_memory: number;
  used_memory: number;
  total_swap: number;
  used_swap: number;
  disks: DiskStat[];
  networks: NetStat[];
  uptime_seconds: number;
  boot_time_seconds: number;
  process_count: number;
}

export interface SystemInfo {
  host_name: string | null;
  os_name: string | null;
  os_version: string | null;
  kernel_version: string | null;
  cpu_brand: string;
  cpu_cores: number | null;
  cpu_logical: number;
  arch: string;
  total_memory: number;
}

export interface QuickTool {
  id: string;
  name: string;
  description: string;
  icon: string;
  command: string;
  args: string[];
  admin_hint: boolean;
}

export interface Minidump {
  path: string;
  file_name: string;
  size_bytes: number;
  modified_iso: string | null;
}

export interface BsodEvent {
  time_iso: string;
  source: string;
  event_id: number;
  message: string;
}

export interface ProcessRow {
  pid: number;
  parent_pid: number | null;
  name: string;
  exe: string | null;
  cpu_usage: number;
  memory_bytes: number;
  status: string;
  run_time_seconds: number;
  user: string | null;
}

export interface CriticalEvent {
  time_iso: string;
  log: string;
  level: string;
  source: string;
  event_id: number;
  message: string;
}

export interface StartupEntry {
  source: string;
  name: string;
  command: string;
}
