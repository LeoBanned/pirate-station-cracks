import { Sparkles } from "lucide-react";

interface Props {
  title: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export function EmptyState({ title, description, icon: Icon = Sparkles }: Props) {
  return (
    <div className="glass mx-auto flex max-w-md flex-col items-center rounded-2xl p-10 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-purple-500/30 to-cyan-400/20 ring-1 ring-white/10">
        <Icon className="h-6 w-6 text-white/80" />
      </div>
      <div className="text-base font-medium text-white">{title}</div>
      {description && (
        <div className="mt-1 text-sm text-white/55">{description}</div>
      )}
    </div>
  );
}
