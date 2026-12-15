import { createContext, useContext } from "react";

export type ToastAction = { label: string; onClick: () => void };

export type ToastOptions = {
  swatch?: string;
  action?: ToastAction;
  duration?: number;
  /** Toasts sharing a key replace each other instead of stacking. */
  key?: string;
};

export type ToastFn = (message: string, options?: ToastOptions) => void;

export const ToastContext = createContext<ToastFn>(() => undefined);

/** Show a short notice at the bottom of the screen. */
export function useToast() {
  return useContext(ToastContext);
}
