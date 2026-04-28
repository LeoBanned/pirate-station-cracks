import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GradientBackground } from "./components/GradientBackground";
import { Sidebar } from "./components/Sidebar";
import { DashboardTab } from "./tabs/Dashboard";
import { QuickToolsTab } from "./tabs/QuickTools";
import { BsodTab } from "./tabs/BsodReports";
import { ProcessesTab } from "./tabs/Processes";
import { SystemInfoTab } from "./tabs/SystemInfo";
import { EventViewerTab } from "./tabs/EventViewer";
import { StartupTab } from "./tabs/Startup";

export type TabId =
  | "dashboard"
  | "quick"
  | "bsod"
  | "processes"
  | "system"
  | "events"
  | "startup";

const TABS: Record<TabId, () => JSX.Element> = {
  dashboard: DashboardTab,
  quick: QuickToolsTab,
  bsod: BsodTab,
  processes: ProcessesTab,
  system: SystemInfoTab,
  events: EventViewerTab,
  startup: StartupTab,
};

export default function App() {
  const [active, setActive] = useState<TabId>("dashboard");
  const Active = TABS[active];

  return (
    <div className="relative flex h-screen w-screen font-sans text-white">
      <GradientBackground />
      <Sidebar active={active} onChange={setActive} />
      <main className="relative flex min-w-0 flex-1 flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="flex min-h-0 flex-1 flex-col"
          >
            <Active />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
