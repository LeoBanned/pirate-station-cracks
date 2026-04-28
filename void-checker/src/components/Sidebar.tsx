import { motion } from "framer-motion";
import clsx from "clsx";
import {
  Activity,
  AlertOctagon,
  LayoutDashboard,
  ListTree,
  Rocket,
  ScrollText,
  Settings2,
  Wrench,
} from "lucide-react";
import type { TabId } from "../App";

const ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "quick", label: "Quick Tools", icon: Wrench },
  { id: "bsod", label: "BSOD Reports", icon: AlertOctagon },
  { id: "processes", label: "Processes", icon: Activity },
  { id: "system", label: "System Info", icon: Settings2 },
  { id: "events", label: "Event Viewer", icon: ScrollText },
  { id: "startup", label: "Startup", icon: Rocket },
];

interface Props {
  active: TabId;
  onChange: (id: TabId) => void;
}

export function Sidebar({ active, onChange }: Props) {
  return (
    <aside className="relative flex w-64 shrink-0 flex-col border-r border-white/5 bg-black/30 backdrop-blur-xl">
      <div className="flex items-center gap-3 px-5 pt-5 pb-6">
        <div className="relative">
          <motion.div
            className="h-10 w-10 rounded-xl"
            style={{
              background:
                "conic-gradient(from 0deg, #a855f7, #22d3ee, #f472b6, #a855f7)",
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          />
          <div className="absolute inset-[2px] rounded-[10px] bg-[#07051a] grid place-items-center">
            <ListTree className="h-5 w-5 text-white/90" />
          </div>
        </div>
        <div>
          <div className="text-[15px] font-semibold leading-tight gradient-text">
            VOID Checker
          </div>
          <div className="text-[11px] text-white/40 tracking-wider">
            WINDOWS MULTITOOL
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              data-active={isActive}
              className={clsx("tab-item group")}
            >
              <Icon className="h-[18px] w-[18px] shrink-0 opacity-80 group-hover:opacity-100" />
              <span>{item.label}</span>
              {isActive && (
                <motion.span
                  layoutId="tab-active-dot"
                  className="ml-auto h-1.5 w-1.5 rounded-full bg-gradient-to-r from-purple-400 to-cyan-400 shadow-glow"
                />
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 text-[11px] text-white/40">
        <div className="glass rounded-xl px-3 py-2 leading-snug">
          Некоторые вкладки требуют прав администратора для полной
          функциональности.
        </div>
      </div>
    </aside>
  );
}
