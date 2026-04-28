use serde::Serialize;
use sysinfo::{Disks, Networks, System};

#[derive(Serialize)]
pub struct CpuStat {
    pub name: String,
    pub usage: f32,
    pub frequency_mhz: u64,
}

#[derive(Serialize)]
pub struct DiskStat {
    pub name: String,
    pub mount: String,
    pub file_system: String,
    pub total_bytes: u64,
    pub available_bytes: u64,
    pub is_removable: bool,
}

#[derive(Serialize)]
pub struct NetStat {
    pub interface: String,
    pub received_bytes: u64,
    pub transmitted_bytes: u64,
}

#[derive(Serialize)]
pub struct SystemSnapshot {
    pub global_cpu_usage: f32,
    pub cpus: Vec<CpuStat>,
    pub total_memory: u64,
    pub used_memory: u64,
    pub total_swap: u64,
    pub used_swap: u64,
    pub disks: Vec<DiskStat>,
    pub networks: Vec<NetStat>,
    pub uptime_seconds: u64,
    pub boot_time_seconds: u64,
    pub process_count: usize,
}

#[derive(Serialize)]
pub struct SystemInfo {
    pub host_name: Option<String>,
    pub os_name: Option<String>,
    pub os_version: Option<String>,
    pub kernel_version: Option<String>,
    pub cpu_brand: String,
    pub cpu_cores: Option<usize>,
    pub cpu_logical: usize,
    pub arch: String,
    pub total_memory: u64,
}

#[tauri::command]
pub fn get_system_snapshot() -> Result<SystemSnapshot, String> {
    let mut sys = System::new_all();
    sys.refresh_all();
    // Second refresh for accurate CPU percentages.
    std::thread::sleep(sysinfo::MINIMUM_CPU_UPDATE_INTERVAL);
    sys.refresh_cpu_usage();
    sys.refresh_memory();
    sys.refresh_processes(sysinfo::ProcessesToUpdate::All, true);

    let cpus = sys
        .cpus()
        .iter()
        .map(|c| CpuStat {
            name: c.name().to_string(),
            usage: c.cpu_usage(),
            frequency_mhz: c.frequency(),
        })
        .collect();

    let disks = Disks::new_with_refreshed_list()
        .list()
        .iter()
        .map(|d| DiskStat {
            name: d.name().to_string_lossy().into_owned(),
            mount: d.mount_point().to_string_lossy().into_owned(),
            file_system: d.file_system().to_string_lossy().into_owned(),
            total_bytes: d.total_space(),
            available_bytes: d.available_space(),
            is_removable: d.is_removable(),
        })
        .collect();

    let networks = Networks::new_with_refreshed_list()
        .list()
        .iter()
        .map(|(iface, data)| NetStat {
            interface: iface.clone(),
            received_bytes: data.total_received(),
            transmitted_bytes: data.total_transmitted(),
        })
        .collect();

    Ok(SystemSnapshot {
        global_cpu_usage: sys.global_cpu_usage(),
        cpus,
        total_memory: sys.total_memory(),
        used_memory: sys.used_memory(),
        total_swap: sys.total_swap(),
        used_swap: sys.used_swap(),
        disks,
        networks,
        uptime_seconds: System::uptime(),
        boot_time_seconds: System::boot_time(),
        process_count: sys.processes().len(),
    })
}

#[tauri::command]
pub fn get_system_info() -> Result<SystemInfo, String> {
    let mut sys = System::new_all();
    sys.refresh_all();
    let cpu_brand = sys
        .cpus()
        .first()
        .map(|c| c.brand().to_string())
        .unwrap_or_else(|| "Unknown CPU".into());

    Ok(SystemInfo {
        host_name: System::host_name(),
        os_name: System::name(),
        os_version: System::os_version(),
        kernel_version: System::kernel_version(),
        cpu_brand,
        cpu_cores: sys.physical_core_count(),
        cpu_logical: sys.cpus().len(),
        arch: std::env::consts::ARCH.to_string(),
        total_memory: sys.total_memory(),
    })
}
