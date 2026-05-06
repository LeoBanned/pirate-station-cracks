use super::{CommandResult, StepResult};

/// Replicates `reg query
/// HKLM\SYSTEM\CurrentControlSet\Control\DeviceGuard\Scenarios\HypervisorEnforcedCodeIntegrity
/// /v Enabled` from HV-Launcher.bat.
#[tauri::command]
pub fn check_core_isolation() -> CommandResult<StepResult> {
    #[cfg(windows)]
    {
        use winreg::enums::HKEY_LOCAL_MACHINE;
        use winreg::RegKey;

        let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);
        let path = r"SYSTEM\CurrentControlSet\Control\DeviceGuard\Scenarios\HypervisorEnforcedCodeIntegrity";

        let key = match hklm.open_subkey(path) {
            Ok(k) => k,
            Err(_) => {
                return Ok(StepResult::ok(
                    "Core Isolation registry key not present — assumed OFF.",
                ));
            }
        };

        let enabled: u32 = key.get_value("Enabled").unwrap_or(0);
        if enabled == 1 {
            Ok(StepResult::error(
                "Core Isolation (Memory Integrity) is ON. Disable it in Windows Security → Device Security and reboot.",
            ).with_detail("Enabled = 0x1"))
        } else {
            Ok(StepResult::ok("Core Isolation is OFF."))
        }
    }

    #[cfg(not(windows))]
    {
        Ok(StepResult::not_applicable(
            "Core Isolation check is only meaningful on Windows.",
        ))
    }
}
