mod commands;

use commands::{core_isolation, defender, dse, kvc, loader, msi, pipeline, winver};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            winver::detect_windows_version,
            core_isolation::check_core_isolation,
            kvc::check_kvc,
            kvc::install_kvc,
            msi::check_msi_afterburner,
            msi::stop_msi_afterburner,
            msi::start_msi_afterburner,
            dse::toggle_dse,
            loader::find_loader,
            loader::launch_loader,
            defender::remove_defender_exclusions,
            pipeline::collect_status,
            pipeline::run_pipeline,
        ])
        .run(tauri::generate_context!())
        .expect("error while running HV-Launcher");
}
