use super::{CommandResult, StepResult};
use serde::Serialize;

const PREFERRED: &[&str] = &[
    "steamclient_loader_x64.exe",
    "HypervisorLauncher.exe",
    "launcher.exe",
    "hypervisor-launcher.exe",
    "HV-StartGame.exe",
];

const SYSTEM_BLACKLIST: &[&str] = &[
    "kvc.exe",
    "UnityCrashHandler64.exe",
    "7zr.exe",
    "hv-launcher.exe",
];

#[derive(Debug, Clone, Serialize)]
pub struct LoaderInfo {
    pub path: Option<String>,
    pub kind: &'static str,
    pub candidates: Vec<String>,
}

#[tauri::command]
pub fn find_loader(custom: Option<String>) -> CommandResult<LoaderInfo> {
    let dir = std::env::current_exe()
        .ok()
        .and_then(|p| p.parent().map(|p| p.to_path_buf()))
        .unwrap_or_else(|| std::path::PathBuf::from("."));

    if let Some(c) = custom.as_deref().filter(|c| !c.is_empty()) {
        let p = std::path::PathBuf::from(c);
        if p.exists() {
            return Ok(LoaderInfo {
                path: Some(p.display().to_string()),
                kind: "custom",
                candidates: vec![c.to_string()],
            });
        }
    }

    for name in PREFERRED {
        let p = dir.join(name);
        if p.exists() {
            return Ok(LoaderInfo {
                path: Some(p.display().to_string()),
                kind: "preferred",
                candidates: PREFERRED.iter().map(|s| s.to_string()).collect(),
            });
        }
    }

    let mut by_size: Vec<(std::path::PathBuf, u64)> = std::fs::read_dir(&dir)
        .ok()
        .into_iter()
        .flatten()
        .filter_map(|e| e.ok())
        .filter(|e| e.path().extension().and_then(|s| s.to_str()) == Some("exe"))
        .filter(|e| {
            let name = e
                .file_name()
                .to_string_lossy()
                .to_ascii_lowercase()
                .to_string();
            !SYSTEM_BLACKLIST
                .iter()
                .any(|b| b.eq_ignore_ascii_case(&name))
        })
        .filter_map(|e| e.metadata().ok().map(|m| (e.path(), m.len())))
        .collect();
    by_size.sort_by_key(|(_, len)| std::cmp::Reverse(*len));

    let candidates: Vec<String> = by_size
        .iter()
        .map(|(p, _)| p.display().to_string())
        .collect();

    Ok(LoaderInfo {
        path: by_size.first().map(|(p, _)| p.display().to_string()),
        kind: "auto",
        candidates,
    })
}

#[tauri::command]
pub fn launch_loader(path: String) -> CommandResult<StepResult> {
    #[cfg(windows)]
    {
        use std::process::Command;
        let p = std::path::PathBuf::from(&path);
        if !p.exists() {
            return Ok(StepResult::error(format!(
                "Loader path does not exist: {path}"
            )));
        }
        let _ = Command::new("cmd").args(["/C", "start", "", &path]).spawn();
        Ok(StepResult::ok("Loader launched.").with_detail(path))
    }
    #[cfg(not(windows))]
    {
        Ok(StepResult::not_applicable(format!(
            "Loader launch requires Windows. Would launch: {path}"
        )))
    }
}
