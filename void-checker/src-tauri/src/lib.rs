mod commands;

use commands::{bsod, events, processes, quicktools, startup, system};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            system::get_system_snapshot,
            system::get_system_info,
            quicktools::list_quick_tools,
            quicktools::launch_quick_tool,
            bsod::list_minidumps,
            bsod::list_bsod_events,
            processes::list_processes,
            processes::kill_process,
            events::list_critical_events,
            startup::list_startup_entries,
        ])
        .run(tauri::generate_context!())
        .expect("error while running VOID Checker");
}
