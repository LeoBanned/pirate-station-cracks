use serde::Serialize;

#[derive(Serialize)]
pub struct StartupEntry {
    pub source: String,
    pub name: String,
    pub command: String,
}

#[tauri::command]
pub fn list_startup_entries() -> Result<Vec<StartupEntry>, String> {
    #[cfg(target_os = "windows")]
    {
        use winreg::enums::{HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE};
        use winreg::RegKey;

        let mut out = Vec::new();
        let registry_sources = [
            (
                HKEY_CURRENT_USER,
                r"Software\Microsoft\Windows\CurrentVersion\Run",
                "HKCU\\Run",
            ),
            (
                HKEY_CURRENT_USER,
                r"Software\Microsoft\Windows\CurrentVersion\RunOnce",
                "HKCU\\RunOnce",
            ),
            (
                HKEY_LOCAL_MACHINE,
                r"Software\Microsoft\Windows\CurrentVersion\Run",
                "HKLM\\Run",
            ),
            (
                HKEY_LOCAL_MACHINE,
                r"Software\Microsoft\Windows\CurrentVersion\RunOnce",
                "HKLM\\RunOnce",
            ),
            (
                HKEY_LOCAL_MACHINE,
                r"Software\Wow6432Node\Microsoft\Windows\CurrentVersion\Run",
                "HKLM\\Wow6432\\Run",
            ),
        ];
        for (hive, path, label) in registry_sources {
            let base = RegKey::predef(hive);
            let Ok(key) = base.open_subkey(path) else {
                continue;
            };
            for (name, value) in key.enum_values().flatten() {
                let command = match value.to_string() {
                    s if !s.is_empty() => s,
                    _ => continue,
                };
                out.push(StartupEntry {
                    source: label.to_string(),
                    name,
                    command,
                });
            }
        }

        // Startup folders
        let folders = [
            (
                "Startup (User)",
                std::env::var("APPDATA")
                    .ok()
                    .map(|p| format!("{p}\\Microsoft\\Windows\\Start Menu\\Programs\\Startup")),
            ),
            (
                "Startup (Common)",
                std::env::var("ProgramData")
                    .ok()
                    .map(|p| format!("{p}\\Microsoft\\Windows\\Start Menu\\Programs\\Startup")),
            ),
        ];
        for (label, folder) in folders {
            let Some(folder) = folder else { continue };
            let Ok(read) = std::fs::read_dir(&folder) else {
                continue;
            };
            for entry in read.flatten() {
                if entry.file_type().map(|t| t.is_file()).unwrap_or(false) {
                    out.push(StartupEntry {
                        source: label.to_string(),
                        name: entry.file_name().to_string_lossy().into_owned(),
                        command: entry.path().to_string_lossy().into_owned(),
                    });
                }
            }
        }

        Ok(out)
    }

    #[cfg(not(target_os = "windows"))]
    {
        Ok(Vec::new())
    }
}
