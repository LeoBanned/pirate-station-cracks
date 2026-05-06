use super::{CommandResult, StepResult};

#[tauri::command]
pub fn remove_defender_exclusions() -> CommandResult<StepResult> {
    #[cfg(windows)]
    {
        use std::process::Command;
        let kvc = std::env::current_exe()
            .ok()
            .and_then(|p| p.parent().map(|p| p.to_path_buf()))
            .map(|d| d.join("kvc.exe"))
            .map(|p| p.display().to_string())
            .unwrap_or_default();

        let path_cmd = format!(
            "[string[]]$excl = (Get-MpPreference).ExclusionPath; if ($excl -contains '{kvc}') {{ Remove-MpPreference -ExclusionPath '{kvc}' }}"
        );
        let _ = Command::new("powershell")
            .args([
                "-NoProfile",
                "-ExecutionPolicy",
                "Bypass",
                "-Command",
                &path_cmd,
            ])
            .status();
        let _ = Command::new("powershell")
            .args([
                "-NoProfile",
                "-ExecutionPolicy",
                "Bypass",
                "-Command",
                "Remove-MpPreference -ExclusionProcess 'kvc.exe' -ErrorAction SilentlyContinue",
            ])
            .status();
        Ok(StepResult::ok("Defender exclusions for kvc.exe removed."))
    }
    #[cfg(not(windows))]
    {
        Ok(StepResult::not_applicable(
            "Windows Defender exclusions are Windows-only.",
        ))
    }
}
