"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

type ToastVariant = "info" | "success" | "error";

interface Toast {
  id: string;
  title: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (title: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const variantClassNames: Record<ToastVariant, string> = {
  info: "border-slate-200/80 bg-white/85 text-slate-900 dark:border-slate-700 dark:bg-slate-900/85 dark:text-slate-100",
  success:
    "border-emerald-200/80 bg-emerald-50/90 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-100",
  error:
    "border-rose-200/80 bg-rose-50/90 text-rose-900 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-100",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    if (toasts.length === 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setToasts((currentToasts) => currentToasts.slice(1));
    }, 3200);

    return () => window.clearTimeout(timer);
  }, [toasts]);

  const value = useMemo<ToastContextValue>(
    () => ({
      toast(title, variant = "info") {
        setToasts((currentToasts) => [
          ...currentToasts,
          {
            id: crypto.randomUUID(),
            title,
            variant,
          },
        ]);
      },
    }),
    [],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              "rounded-2xl border px-4 py-3 text-sm shadow-xl shadow-slate-950/10 backdrop-blur transition-all",
              variantClassNames[toast.variant],
            )}
          >
            {toast.title}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside the ToastProvider.");
  }

  return context;
}
