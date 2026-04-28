use serde::Serialize;

#[derive(Serialize)]
pub struct Minidump {
    pub path: String,
    pub file_name: String,
    pub size_bytes: u64,
    pub modified_iso: Option<String>,
}

#[derive(Serialize)]
pub struct BsodEvent {
    pub time_iso: String,
    pub source: String,
    pub event_id: u32,
    pub message: String,
}

#[tauri::command]
pub fn list_minidumps() -> Result<Vec<Minidump>, String> {
    #[cfg(target_os = "windows")]
    {
        use chrono::{DateTime, Utc};
        use std::fs;

        let dir = std::path::Path::new("C:/Windows/Minidump");
        if !dir.exists() {
            return Ok(Vec::new());
        }
        let mut out = Vec::new();
        let entries = fs::read_dir(dir).map_err(|e| e.to_string())?;
        for entry in entries.flatten() {
            let meta = match entry.metadata() {
                Ok(m) => m,
                Err(_) => continue,
            };
            if !meta.is_file() {
                continue;
            }
            let path = entry.path();
            let file_name = path
                .file_name()
                .map(|n| n.to_string_lossy().into_owned())
                .unwrap_or_default();
            let modified_iso = meta.modified().ok().map(|mt| {
                let dt: DateTime<Utc> = mt.into();
                dt.to_rfc3339()
            });
            out.push(Minidump {
                path: path.to_string_lossy().into_owned(),
                file_name,
                size_bytes: meta.len(),
                modified_iso,
            });
        }
        out.sort_by(|a, b| b.modified_iso.cmp(&a.modified_iso));
        Ok(out)
    }

    #[cfg(not(target_os = "windows"))]
    {
        Ok(Vec::new())
    }
}

#[tauri::command]
pub fn list_bsod_events() -> Result<Vec<BsodEvent>, String> {
    #[cfg(target_os = "windows")]
    {
        use std::process::Command;
        // Use PowerShell Get-WinEvent — far simpler than hand-rolling EvtQuery.
        // BugCheck (1001), Kernel-Power unexpected shutdown (41), EventLog 6008.
        let ps = r#"
            $ErrorActionPreference = 'SilentlyContinue';
            $filters = @(
              @{ LogName='System'; ProviderName='Microsoft-Windows-WER-SystemErrorReporting' },
              @{ LogName='System'; ProviderName='Microsoft-Windows-Kernel-Power'; Id=41 },
              @{ LogName='System'; ProviderName='EventLog'; Id=6008 },
              @{ LogName='Application'; ProviderName='Windows Error Reporting' }
            );
            $events = @();
            foreach ($f in $filters) {
              $events += Get-WinEvent -FilterHashtable $f -MaxEvents 40
            }
            $events | Sort-Object TimeCreated -Descending | Select-Object -First 80 |
              ForEach-Object {
                [pscustomobject]@{
                  time_iso = $_.TimeCreated.ToUniversalTime().ToString('o');
                  source = $_.ProviderName;
                  event_id = [int]$_.Id;
                  message = ($_.Message -replace "`r`n", ' ' -replace "`n", ' ')
                }
              } | ConvertTo-Json -Compress
        "#;

        let output = Command::new("powershell")
            .args([
                "-NoProfile",
                "-NonInteractive",
                "-ExecutionPolicy",
                "Bypass",
                "-Command",
                ps,
            ])
            .output()
            .map_err(|e| e.to_string())?;

        if !output.status.success() {
            let err = String::from_utf8_lossy(&output.stderr);
            return Err(format!("PowerShell failed: {err}"));
        }
        let stdout = String::from_utf8_lossy(&output.stdout);
        let trimmed = stdout.trim();
        if trimmed.is_empty() {
            return Ok(Vec::new());
        }
        // ConvertTo-Json emits an object for 1 item, array for >1.
        let parsed: Vec<BsodEvent> = if trimmed.starts_with('[') {
            serde_json::from_str(trimmed).map_err(|e| e.to_string())?
        } else {
            let one: BsodEvent = serde_json::from_str(trimmed).map_err(|e| e.to_string())?;
            vec![one]
        };
        Ok(parsed)
    }

    #[cfg(not(target_os = "windows"))]
    {
        Ok(Vec::new())
    }
}

// Required because serde_json::from_str needs Deserialize on BsodEvent.
impl<'de> serde::Deserialize<'de> for BsodEvent {
    fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
    where
        D: serde::Deserializer<'de>,
    {
        #[derive(serde::Deserialize)]
        struct Raw {
            time_iso: String,
            source: String,
            event_id: u32,
            message: Option<String>,
        }
        let r = Raw::deserialize(deserializer)?;
        Ok(BsodEvent {
            time_iso: r.time_iso,
            source: r.source,
            event_id: r.event_id,
            message: r.message.unwrap_or_default(),
        })
    }
}
