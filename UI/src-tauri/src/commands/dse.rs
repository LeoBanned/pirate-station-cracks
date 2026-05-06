use super::{CommandResult, StepResult};

#[tauri::command]
pub fn toggle_dse(on: bool) -> CommandResult<StepResult> {
    #[cfg(windows)]
    {
        use std::process::Command;
        let kvc = std::env::current_exe()
            .ok()
            .and_then(|p| p.parent().map(|p| p.to_path_buf()))
            .map(|d| d.join("kvc.exe"))
            .filter(|p| p.exists());
        let kvc = match kvc {
            Some(p) => p,
            None => {
                return Ok(StepResult::error(
                    "kvc.exe not found — install it first (Step 2).",
                ));
            }
        };
        let arg = if on { "on" } else { "off" };
        let status = Command::new(&kvc).args(["dse", arg, "--safe"]).status();
        match status {
            Ok(s) if s.success() => Ok(StepResult::ok(format!(
                "DSE turned {} via kvc.exe --safe.",
                arg
            ))),
            Ok(s) => Ok(StepResult::error(format!(
                "kvc.exe dse {arg} --safe exited with {s}"
            ))),
            Err(e) => Ok(StepResult::error(format!("Failed to invoke kvc.exe: {e}"))),
        }
    }
    #[cfg(not(windows))]
    {
        let _ = on;
        Ok(StepResult::not_applicable(
            "DSE toggle requires Windows + kvc.exe.",
        ))
    }
}
