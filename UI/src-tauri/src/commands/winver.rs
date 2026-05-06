use super::{CommandError, CommandResult};
use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
pub struct WindowsVersion {
    pub name: String,
    pub display_version: Option<String>,
    pub build: Option<u32>,
}

#[tauri::command]
pub fn detect_windows_version() -> CommandResult<WindowsVersion> {
    #[cfg(windows)]
    {
        use winreg::enums::HKEY_LOCAL_MACHINE;
        use winreg::RegKey;

        let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);
        let key = hklm
            .open_subkey(r"SOFTWARE\Microsoft\Windows NT\CurrentVersion")
            .map_err(|e| CommandError::Other(format!("open registry: {e}")))?;

        let build_str: String = key.get_value("CurrentBuild").unwrap_or_default();
        let build: Option<u32> = build_str.parse().ok();
        let display_version: Option<String> = key
            .get_value::<String, _>("DisplayVersion")
            .ok()
            .or_else(|| key.get_value::<String, _>("ReleaseId").ok());

        let name = match build {
            Some(b) if b >= 22000 => "Windows 11",
            _ => "Windows 10",
        }
        .to_string();

        Ok(WindowsVersion {
            name,
            display_version,
            build,
        })
    }

    #[cfg(not(windows))]
    {
        Err(CommandError::NotOnWindows)
    }
}
