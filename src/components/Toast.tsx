import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type ToastAction = { label: string; onClick: () => void };
type ToastItem = {
  id: number;
  key?: string;
  message: string;
  swatch?: string;
  action?: ToastAction;
  leaving?: boolean;
};
type ToastOptions = {
  swatch?: string;
  action?: ToastAction;
  duration?: number;
  /** Toasts sharing a key replace each other instead of stacking. */
  key?: string;
};
type ToastFn = (message: string, options?: ToastOptions) => void;

const ToastContext = createContext<ToastFn>(() => undefined);

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    window.setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id));
    }, 220);
  }, []);

  const toast = useCallback<ToastFn>(
    (message, options = {}) => {
      const id = nextId.current++;
      setItems((prev) => [
        ...prev.filter((t) => !options.key || t.key !== options.key).slice(-1),
        { id, key: options.key, message, swatch: options.swatch, action: options.action },
      ]);
      window.setTimeout(() => dismiss(id), options.duration ?? (options.action ? 4000 : 2200));
    },
    [dismiss]
  );

  const value = useMemo(() => toast, [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => (
          <div
            key={t.id}
            className={`toast${t.swatch ? " has-swatch" : ""}${t.action ? " has-action" : ""}${t.leaving ? " is-leaving" : ""}`}
          >
            {t.swatch ? (
              <span className="toast-swatch" style={{ background: t.swatch }} aria-hidden="true" />
            ) : null}
            <span className="toast-msg">{t.message}</span>
            {t.action ? (
              <button
                type="button"
                className="toast-action"
                onClick={() => {
                  t.action?.onClick();
                  dismiss(t.id);
                }}
              >
                {t.action.label}
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
