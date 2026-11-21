import { useToastStore } from "../stores/toastStore";

export default function ToastViewport() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  if (!toasts.length) return null;

  return (
    <div className="pointer-events-none fixed bottom-20 right-4 z-[110] flex w-72 flex-col gap-2">
      {toasts.map((t) => (
        <button
          key={t.id}
          onClick={() => dismiss(t.id)}
          className="pointer-events-auto rounded-lg border border-accent/60 bg-panel px-4 py-2.5 text-left text-sm text-fg shadow-lg"
        >
          {t.message}
        </button>
      ))}
    </div>
  );
}
