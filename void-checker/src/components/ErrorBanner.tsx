import { AlertTriangle } from "lucide-react";

interface Props {
  error: unknown;
}

export function ErrorBanner({ error }: Props) {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : JSON.stringify(error);
  return (
    <div className="mb-4 flex items-start gap-3 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        <div className="font-medium">Не удалось выполнить запрос</div>
        <div className="mt-0.5 text-xs text-rose-100/80">{message}</div>
      </div>
    </div>
  );
}
