#[cfg(windows)]
use super::CommandError;
use super::{CommandResult, StepResult};

#[cfg(windows)]
fn working_dir() -> std::path::PathBuf {
    std::env::current_exe()
        .ok()
        .and_then(|p| p.parent().map(|p| p.to_path_buf()))
        .unwrap_or_else(|| std::path::PathBuf::from("."))
}

/// Reports whether `kvc.exe` is present next to the launcher.
#[tauri::command]
pub fn check_kvc() -> CommandResult<StepResult> {
    #[cfg(windows)]
    {
        let path = working_dir().join("kvc.exe");
        if path.exists() {
            Ok(StepResult::ok("kvc.exe is present.").with_detail(path.display().to_string()))
        } else {
            Ok(StepResult::warn(
                "kvc.exe is missing — install it before running DSE.",
            ))
        }
    }
    #[cfg(not(windows))]
    {
        Ok(StepResult::not_applicable("kvc.exe runs on Windows only."))
    }
}

/// Downloads kvc.7z and 7zr.exe, extracts kvc.exe next to the launcher.
/// Mirrors the `:KVC_CHECK` / `:DOWNLOAD_RETRY` / `:EXTRACT_KVC` flow in HV-Launcher.bat.
#[tauri::command]
pub async fn install_kvc() -> CommandResult<StepResult> {
    #[cfg(windows)]
    {
        use std::process::Command;

        let dir = working_dir();
        let kvc_path = dir.join("kvc.exe");
        if kvc_path.exists() {
            return Ok(StepResult::ok("kvc.exe already installed."));
        }

        let install_dir = dir.join("KVC Installing");
        std::fs::create_dir_all(&install_dir)
            .map_err(|e| CommandError::Other(format!("create install dir: {e}")))?;

        let archive = install_dir.join("kvc.7z");
        let zr = dir.join("7zr.exe");

        let dl_kvc = format!(
            "Invoke-WebRequest 'https://github.com/wesmar/kvc/releases/download/latest/kvc.7z' -OutFile '{}'",
            archive.display()
        );
        let mut last_err = String::new();
        let mut downloaded = false;
        for attempt in 1..=3 {
            let status = Command::new("powershell")
                .args(["-NoProfile", "-Command", &dl_kvc])
                .status();
            match status {
                Ok(s) if s.success() && archive.exists() => {
                    downloaded = true;
                    break;
                }
                Ok(s) => {
                    last_err = format!("attempt {attempt}: powershell exit {s}");
                }
                Err(e) => {
                    last_err = format!("attempt {attempt}: {e}");
                }
            }
        }
        if !downloaded {
            return Ok(StepResult::error(format!(
                "Failed to download kvc.7z after 3 attempts: {last_err}"
            )));
        }

        if !zr.exists() {
            let dl_zr = format!(
                "Invoke-WebRequest 'https://www.7-zip.org/a/7zr.exe' -OutFile '{}'",
                zr.display()
            );
            let _ = Command::new("powershell")
                .args(["-NoProfile", "-Command", &dl_zr])
                .status();
        }
        if !zr.exists() {
            return Ok(StepResult::error("Failed to download 7zr.exe."));
        }

        let extract = Command::new(&zr)
            .arg("x")
            .arg(&archive)
            .arg(format!("-o{}", install_dir.display()))
            .arg("-pgithub.com")
            .arg("-y")
            .status();
        if extract.is_err() || !install_dir.join("kvc.exe").exists() {
            return Ok(StepResult::error("Failed to extract kvc.7z."));
        }

        std::fs::rename(install_dir.join("kvc.exe"), &kvc_path)
            .map_err(|e| CommandError::Other(format!("move kvc.exe: {e}")))?;
        let _ = std::fs::remove_dir_all(&install_dir);
        let _ = std::fs::remove_file(&zr);

        Ok(StepResult::ok("kvc.exe installed.").with_detail(kvc_path.display().to_string()))
    }
    #[cfg(not(windows))]
    {
        Ok(StepResult::not_applicable("kvc.exe is Windows-only."))
    }
}
