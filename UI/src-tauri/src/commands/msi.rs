use super::{CommandResult, StepResult};
use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
pub struct MsiState {
    pub running: bool,
    pub path: Option<String>,
}

#[cfg(windows)]
const PROC_NAME: &str = "MSIAfterburner.exe";

#[tauri::command]
pub fn check_msi_afterburner() -> CommandResult<MsiState> {
    #[cfg(windows)]
    {
        use std::process::Command;
        let out = Command::new("tasklist")
            .args(["/FI", "IMAGENAME eq MSIAfterburner.exe", "/NH"])
            .output();
        let running = match out {
            Ok(o) => String::from_utf8_lossy(&o.stdout)
                .to_lowercase()
                .contains("msiafterburner.exe"),
            Err(_) => false,
        };
        let path = if running { resolve_path() } else { None };
        Ok(MsiState { running, path })
    }
    #[cfg(not(windows))]
    {
        Ok(MsiState {
            running: false,
            path: None,
        })
    }
}

#[tauri::command]
pub fn stop_msi_afterburner() -> CommandResult<StepResult> {
    #[cfg(windows)]
    {
        use std::process::Command;
        let _ = Command::new("taskkill")
            .args(["/IM", PROC_NAME, "/F"])
            .status();
        Ok(StepResult::ok("MSI Afterburner stopped."))
    }
    #[cfg(not(windows))]
    {
        Ok(StepResult::not_applicable(
            "MSI Afterburner is Windows-only.",
        ))
    }
}

#[tauri::command]
pub fn start_msi_afterburner(path: Option<String>) -> CommandResult<StepResult> {
    #[cfg(windows)]
    {
        use std::process::Command;
        let candidate = path
            .clone()
            .or_else(resolve_path)
            .or_else(|| Some(r"C:\Program Files (x86)\MSI Afterburner\MSIAfterburner.exe".into()))
            .filter(|p| std::path::Path::new(p).exists());

        match candidate {
            Some(p) => {
                let _ = Command::new("cmd").args(["/C", "start", "", &p]).spawn();
                Ok(StepResult::ok("MSI Afterburner restarted.").with_detail(p))
            }
            None => Ok(StepResult::warn(
                "MSI Afterburner path could not be detected — please launch it manually.",
            )),
        }
    }
    #[cfg(not(windows))]
    {
        let _ = path;
        Ok(StepResult::not_applicable(
            "MSI Afterburner is Windows-only.",
        ))
    }
}

#[cfg(windows)]
fn resolve_path() -> Option<String> {
    use std::process::Command;
    let out = Command::new("wmic")
        .args([
            "process",
            "where",
            "name='MSIAfterburner.exe'",
            "get",
            "ExecutablePath",
            "/value",
        ])
        .output()
        .ok()?;
    let txt = String::from_utf8_lossy(&out.stdout);
    for line in txt.lines() {
        if let Some(rest) = line.trim().strip_prefix("ExecutablePath=") {
            if !rest.is_empty() {
                return Some(rest.to_string());
            }
        }
    }
    None
}
