use super::{
    core_isolation, defender, dse, kvc, loader, msi, winver, CommandResult, StepResult, StepStatus,
};
use serde::Serialize;
use tauri::{AppHandle, Emitter};

#[derive(Debug, Clone, Serialize)]
pub struct PipelineStatus {
    pub windows: Result<winver::WindowsVersion, String>,
    pub core_isolation: StepResult,
    pub kvc: StepResult,
    pub msi_running: bool,
    pub loader: loader::LoaderInfo,
    pub platform: &'static str,
}

#[tauri::command]
pub fn collect_status() -> CommandResult<PipelineStatus> {
    let windows = winver::detect_windows_version().map_err(|e| e.to_string());
    let core_isolation = core_isolation::check_core_isolation()?;
    let kvc = kvc::check_kvc()?;
    let msi = msi::check_msi_afterburner()?;
    let loader = loader::find_loader(None)?;

    Ok(PipelineStatus {
        windows,
        core_isolation,
        kvc,
        msi_running: msi.running,
        loader,
        platform: if cfg!(windows) { "windows" } else { "other" },
    })
}

#[derive(Debug, Clone, Serialize)]
pub struct PipelineEvent {
    pub step: &'static str,
    pub label: &'static str,
    pub level: &'static str, // "info" | "ok" | "warn" | "error"
    pub message: String,
}

fn emit(app: &AppHandle, ev: PipelineEvent) {
    let _ = app.emit("hv://pipeline", ev);
}

fn level_for(s: StepStatus) -> &'static str {
    match s {
        StepStatus::Ok => "ok",
        StepStatus::Warn => "warn",
        StepStatus::Error => "error",
        StepStatus::Pending | StepStatus::Running => "info",
        StepStatus::NotApplicable => "warn",
    }
}

#[tauri::command]
pub async fn run_pipeline(
    app: AppHandle,
    custom_loader: Option<String>,
) -> CommandResult<Vec<StepResult>> {
    let mut results: Vec<StepResult> = Vec::new();

    macro_rules! step {
        ($id:expr, $label:expr, $body:expr) => {{
            emit(
                &app,
                PipelineEvent {
                    step: $id,
                    label: $label,
                    level: "info",
                    message: format!("[*] {}...", $label),
                },
            );
            let res: StepResult = $body;
            emit(
                &app,
                PipelineEvent {
                    step: $id,
                    label: $label,
                    level: level_for(res.status),
                    message: res.message.clone(),
                },
            );
            results.push(res.clone());
            res
        }};
    }

    let ci = step!(
        "core-isolation",
        "Checking Core Isolation",
        core_isolation::check_core_isolation()?
    );
    if ci.status == StepStatus::Error {
        emit(
            &app,
            PipelineEvent {
                step: "pipeline",
                label: "Pipeline halted",
                level: "error",
                message: "Core Isolation is ON — disable it in Windows Security and reboot.".into(),
            },
        );
        return Ok(results);
    }

    let kvc_state = step!("kvc", "Checking kvc.exe", kvc::check_kvc()?);
    if kvc_state.status == StepStatus::Warn {
        let installed = step!(
            "kvc-install",
            "Installing kvc.exe",
            kvc::install_kvc().await?
        );
        if installed.status == StepStatus::Error {
            emit(
                &app,
                PipelineEvent {
                    step: "pipeline",
                    label: "Pipeline halted",
                    level: "error",
                    message: "Failed to install kvc.exe.".into(),
                },
            );
            return Ok(results);
        }
    }

    let msi = msi::check_msi_afterburner()?;
    let saved_msi = msi.path.clone();
    if msi.running {
        step!(
            "msi-stop",
            "Stopping MSI Afterburner",
            msi::stop_msi_afterburner()?
        );
    } else {
        step!(
            "msi-stop",
            "Checking MSI Afterburner",
            StepResult::ok("MSI Afterburner is not running.")
        );
    }

    let dse_off = step!("dse-off", "Disabling DSE", dse::toggle_dse(false)?);
    let dse_was_off = dse_off.status == StepStatus::Ok;

    let loader_info = step!(
        "loader-find",
        "Finding loader executable",
        match loader::find_loader(custom_loader.clone())?.path {
            Some(p) => StepResult::ok(format!("Found loader: {p}")).with_detail(p),
            None => StepResult::error("No loader executable found."),
        }
    );
    if let Some(loader_path) = loader_info.detail.clone() {
        step!(
            "loader-launch",
            "Launching loader",
            loader::launch_loader(loader_path)?
        );
    }

    if dse_was_off {
        step!("dse-on", "Re-enabling DSE", dse::toggle_dse(true)?);
    }

    step!(
        "msi-start",
        "Restarting MSI Afterburner",
        msi::start_msi_afterburner(saved_msi)?
    );
    step!(
        "defender",
        "Removing Defender exclusions",
        defender::remove_defender_exclusions()?
    );

    emit(
        &app,
        PipelineEvent {
            step: "pipeline",
            label: "Pipeline complete",
            level: "ok",
            message: "Process completed successfully.".into(),
        },
    );

    Ok(results)
}
