# VOID Checker

Красивый Windows-мультитул на **Rust + Tauri 2** с фронтендом на
**React + TypeScript + Vite + Tailwind CSS**, анимированными градиентами и
glassmorphism-интерфейсом.

> Ориентирован на Windows (regedit/services/msconfig, BSOD minidumps, Event
> Log). На Linux/macOS приложение соберётся и запустится для просмотра UI, но
> Windows-специфичные команды вернут пустые данные или ошибку.

## Вкладки

| Tab | Описание |
| --- | --- |
| **Dashboard** | CPU (per-core) / RAM / swap / диски / сеть / аптайм — polling каждые 2s. |
| **Quick Tools** | Быстрый запуск `regedit`, `msconfig`, `services.msc`, `devmgmt.msc`, `eventvwr.msc`, `perfmon`, `cmd`, `powershell`, `gpedit.msc` и др. |
| **BSOD Reports** | Минидампы из `C:\Windows\Minidump` + критические события журнала (`BugCheck`, `Kernel-Power 41`, `EventLog 6008`, WER). |
| **Processes** | Список процессов с сортировкой, поиском и кнопкой Kill. |
| **System Info** | Hostname, OS, kernel, CPU brand, ядра, архитектура, RAM. |
| **Event Viewer** | Critical + Error события из System и Application (через `Get-WinEvent`). |
| **Startup** | Автозагрузка: ключи `Run`/`RunOnce` из HKCU/HKLM (+ Wow6432Node) и папки Startup. |

## Стек

- **Rust** (edition 2021, 1.77+) + **Tauri 2**
- `sysinfo` для CPU/RAM/дисков/процессов, `winreg` для реестра,
  `PowerShell + Get-WinEvent` для журнала событий
- **React 18**, **TypeScript 5**, **Vite 5**, **Tailwind CSS 3**,
  **framer-motion**, **lucide-react**

## Запуск (dev)

Требуется Node.js 18+ и Rust stable. На Linux дополнительно нужны системные
зависимости WebKitGTK (см. [Tauri prerequisites](https://tauri.app/start/prerequisites/)).

```bash
cd void-checker
npm install
npm run tauri:dev        # нативное окно
# либо только фронт без Tauri bridge
npm run dev              # откроется на http://localhost:1420
```

## Сборка релиза

```bash
cd void-checker
npm install
npm run tauri:build
```

Сборку `.msi` / `.exe` под Windows удобнее делать на Windows-машине (CI
или локально), где доступны WebView2 и WiX Toolset.

## Структура

```
void-checker/
├── src/                 # React + TS фронтенд
│   ├── components/      # Sidebar, TopBar, StatBar, GradientBackground, ...
│   ├── tabs/            # Dashboard, QuickTools, BsodReports, Processes, SystemInfo, EventViewer, Startup
│   ├── lib/             # API wrapper вокруг invoke + утилиты форматирования
│   └── index.css        # Tailwind + кастомные glass/gradient стили
└── src-tauri/           # Rust бэкенд
    ├── src/
    │   ├── main.rs
    │   ├── lib.rs
    │   └── commands/    # system, quicktools, bsod, processes, events, startup
    ├── Cargo.toml
    └── tauri.conf.json
```

## Примечания

- Для чтения `HKLM\...\Run` и запуска части `.msc`-оснасток нужны права
  администратора — запускай `VOID Checker` от имени администратора для полной
  функциональности.
- `list_bsod_events` и `list_critical_events` используют PowerShell
  `Get-WinEvent`. Если PowerShell недоступен, соответствующие вкладки будут
  возвращать ошибку.
- Иконки в `src-tauri/icons/` — сгенерированные плейсхолдеры, замени на
  фирменные при желании.
