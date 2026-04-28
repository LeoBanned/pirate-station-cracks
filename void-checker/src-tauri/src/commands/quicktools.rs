use serde::Serialize;

#[derive(Serialize, Clone)]
pub struct QuickTool {
    pub id: &'static str,
    pub name: &'static str,
    pub description: &'static str,
    pub icon: &'static str,
    pub command: &'static str,
    pub args: &'static [&'static str],
    pub admin_hint: bool,
}

const TOOLS: &[QuickTool] = &[
    QuickTool {
        id: "regedit",
        name: "Registry Editor",
        description: "Edit Windows registry keys.",
        icon: "database",
        command: "regedit.exe",
        args: &[],
        admin_hint: true,
    },
    QuickTool {
        id: "msconfig",
        name: "System Configuration",
        description: "Boot, services and startup configuration.",
        icon: "settings",
        command: "msconfig.exe",
        args: &[],
        admin_hint: true,
    },
    QuickTool {
        id: "services",
        name: "Services",
        description: "Manage Windows services.",
        icon: "server",
        command: "services.msc",
        args: &[],
        admin_hint: true,
    },
    QuickTool {
        id: "taskmgr",
        name: "Task Manager",
        description: "Processes, performance, startup apps.",
        icon: "activity",
        command: "taskmgr.exe",
        args: &[],
        admin_hint: false,
    },
    QuickTool {
        id: "devmgmt",
        name: "Device Manager",
        description: "Hardware devices and drivers.",
        icon: "cpu",
        command: "devmgmt.msc",
        args: &[],
        admin_hint: true,
    },
    QuickTool {
        id: "diskmgmt",
        name: "Disk Management",
        description: "Partitions and volumes.",
        icon: "hard-drive",
        command: "diskmgmt.msc",
        args: &[],
        admin_hint: true,
    },
    QuickTool {
        id: "eventvwr",
        name: "Event Viewer",
        description: "System, Application and Security event logs.",
        icon: "scroll-text",
        command: "eventvwr.msc",
        args: &[],
        admin_hint: true,
    },
    QuickTool {
        id: "perfmon",
        name: "Performance Monitor",
        description: "Detailed performance counters.",
        icon: "line-chart",
        command: "perfmon.exe",
        args: &[],
        admin_hint: true,
    },
    QuickTool {
        id: "resmon",
        name: "Resource Monitor",
        description: "Real-time resource usage.",
        icon: "gauge",
        command: "resmon.exe",
        args: &[],
        admin_hint: false,
    },
    QuickTool {
        id: "cmd",
        name: "Command Prompt",
        description: "Classic Windows shell.",
        icon: "terminal",
        command: "cmd.exe",
        args: &[],
        admin_hint: false,
    },
    QuickTool {
        id: "powershell",
        name: "PowerShell",
        description: "Windows PowerShell console.",
        icon: "terminal-square",
        command: "powershell.exe",
        args: &[],
        admin_hint: false,
    },
    QuickTool {
        id: "control",
        name: "Control Panel",
        description: "Legacy Windows control panel.",
        icon: "sliders-horizontal",
        command: "control.exe",
        args: &[],
        admin_hint: false,
    },
    QuickTool {
        id: "appwiz",
        name: "Programs and Features",
        description: "Installed applications.",
        icon: "package",
        command: "appwiz.cpl",
        args: &[],
        admin_hint: false,
    },
    QuickTool {
        id: "ncpa",
        name: "Network Connections",
        description: "Network adapters (ncpa.cpl).",
        icon: "network",
        command: "ncpa.cpl",
        args: &[],
        admin_hint: false,
    },
    QuickTool {
        id: "firewall",
        name: "Windows Firewall",
        description: "Firewall with advanced security.",
        icon: "shield",
        command: "wf.msc",
        args: &[],
        admin_hint: true,
    },
    QuickTool {
        id: "gpedit",
        name: "Group Policy Editor",
        description: "Local Group Policy Editor.",
        icon: "file-cog",
        command: "gpedit.msc",
        args: &[],
        admin_hint: true,
    },
    QuickTool {
        id: "sysdm",
        name: "System Properties",
        description: "Advanced system settings.",
        icon: "info",
        command: "sysdm.cpl",
        args: &[],
        admin_hint: false,
    },
    QuickTool {
        id: "winver",
        name: "Windows Version",
        description: "Show Windows version dialog.",
        icon: "badge-info",
        command: "winver.exe",
        args: &[],
        admin_hint: false,
    },
];

#[tauri::command]
pub fn list_quick_tools() -> Vec<QuickTool> {
    TOOLS.to_vec()
}

#[tauri::command]
pub fn launch_quick_tool(id: String) -> Result<(), String> {
    let tool = TOOLS
        .iter()
        .find(|t| t.id == id)
        .ok_or_else(|| format!("Unknown tool id: {id}"))?;

    #[cfg(target_os = "windows")]
    {
        use std::process::Command;
        // `.msc` and `.cpl` files need to be launched via the shell/explorer.
        let lower = tool.command.to_ascii_lowercase();
        if lower.ends_with(".msc") || lower.ends_with(".cpl") {
            Command::new("cmd")
                .args(["/C", "start", "", tool.command])
                .spawn()
                .map_err(|e| e.to_string())?;
        } else {
            Command::new(tool.command)
                .args(tool.args)
                .spawn()
                .map_err(|e| e.to_string())?;
        }
        Ok(())
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = tool;
        Err("Quick tools are only available on Windows.".into())
    }
}
