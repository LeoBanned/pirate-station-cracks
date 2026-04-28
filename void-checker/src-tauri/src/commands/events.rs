use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize)]
pub struct CriticalEvent {
    pub time_iso: String,
    pub log: String,
    pub level: String,
    pub source: String,
    pub event_id: u32,
    #[serde(default)]
    pub message: String,
}

#[tauri::command]
pub fn list_critical_events(limit: Option<u32>) -> Result<Vec<CriticalEvent>, String> {
    let _ = limit;
    #[cfg(target_os = "windows")]
    {
        use std::process::Command;
        let max = limit.unwrap_or(100).clamp(10, 500);
        let ps = format!(
            r#"
            $ErrorActionPreference = 'SilentlyContinue';
            $logs = @('System','Application');
            $levels = 1,2; # Critical + Error
            $events = @();
            foreach ($log in $logs) {{
              $events += Get-WinEvent -FilterHashtable @{{ LogName = $log; Level = $levels }} -MaxEvents {max}
            }}
            $events | Sort-Object TimeCreated -Descending | Select-Object -First {max} |
              ForEach-Object {{
                [pscustomobject]@{{
                  time_iso = $_.TimeCreated.ToUniversalTime().ToString('o');
                  log = $_.LogName;
                  level = $_.LevelDisplayName;
                  source = $_.ProviderName;
                  event_id = [int]$_.Id;
                  message = ($_.Message -replace "`r`n", ' ' -replace "`n", ' ')
                }}
              }} | ConvertTo-Json -Compress
            "#
        );
        let output = Command::new("powershell")
            .args([
                "-NoProfile",
                "-NonInteractive",
                "-ExecutionPolicy",
                "Bypass",
                "-Command",
                &ps,
            ])
            .output()
            .map_err(|e| e.to_string())?;
        if !output.status.success() {
            return Err(String::from_utf8_lossy(&output.stderr).into_owned());
        }
        let stdout = String::from_utf8_lossy(&output.stdout);
        let trimmed = stdout.trim();
        if trimmed.is_empty() {
            return Ok(Vec::new());
        }
        let parsed: Vec<CriticalEvent> = if trimmed.starts_with('[') {
            serde_json::from_str(trimmed).map_err(|e| e.to_string())?
        } else {
            let one: CriticalEvent = serde_json::from_str(trimmed).map_err(|e| e.to_string())?;
            vec![one]
        };
        Ok(parsed)
    }

    #[cfg(not(target_os = "windows"))]
    {
        Ok(Vec::new())
    }
}
