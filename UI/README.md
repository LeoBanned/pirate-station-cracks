# HV-Launcher UI

Modern Tauri 2 + Rust + React frontend for the **HV-Launcher By SOULX3X** hypervisor pipeline.

The original launcher is a Windows `.bat` script ([HV-Launcher.bat](https://github.com/LeoBanned/pirate-station-cracks/releases/download/v1000.1/HV-Launcher.bat)) that prepares the system for running a hypervisor-based loader:

1. Detect Windows version
2. Verify Core Isolation / Memory Integrity is OFF
3. Download `kvc.exe` if missing
4. Close MSI Afterburner if running
5. Disable DSE (`kvc.exe dse off --safe`)
6. Find and launch a loader executable
7. Re-enable DSE and remove Defender exclusions; restart MSI Afterburner

This crate ships a desktop UI that runs the same pipeline natively from Rust, exposing each step as a Tauri command and visualising the state with a cyber-shell HUD: animated gradient cards, terminal log with `[*] / [+] / [!]` prefixes, neon glow per status.

## Stack

- **Tauri 2** (Rust backend, native Windows API + PowerShell helpers)
- **React 18 + TypeScript** (frontend)
- **Vite 5**
- **Tailwind CSS 3** + **framer-motion** for animations
- **lucide-react** for icons

## Develop

```bash
cd UI
npm ci
npm run tauri:dev    # spawns Vite + Tauri shell
```

CI runs `tsc -b`, `vite build`, `cargo fmt --check`, `cargo clippy -D warnings` and `cargo check`.

## Build a Windows installer

```bash
npm run tauri:build
```

Bundles produced under `src-tauri/target/release/bundle/`:

- `*.msi` — WiX MSI installer
- `*.exe` — NSIS installer
- `hv-launcher.exe` — raw executable

## Layout

```
UI/
├── index.html
├── package.json
├── src/
│   ├── App.tsx
│   ├── components/        # GradientBackground, TitleBar, Terminal, StatusGrid, ...
│   ├── lib/api.ts         # invoke() wrappers around the Tauri commands
│   └── lib/types.ts
└── src-tauri/
    ├── src/
    │   ├── lib.rs
    │   └── commands/      # core_isolation / kvc / msi / dse / loader / defender / pipeline
    └── tauri.conf.json
```
