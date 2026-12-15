import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { IconClose } from "./Icons";

type ModalProps = {
  title: string;
  /** Visually hide the title (still announced). */
  hideTitle?: boolean;
  onClose: () => void;
  className?: string;
  toolbar?: ReactNode;
  children: (close: () => void) => ReactNode;
};

const EXIT_MS = 220;

export function Modal({ title, hideTitle, onClose, className = "", toolbar, children }: ModalProps) {
  const titleId = useId();
  const [exiting, setExiting] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  // Always call the latest onClose, without re-running effects when it changes.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const close = useCallback(() => {
    setExiting((was) => {
      if (!was) window.setTimeout(() => onCloseRef.current(), EXIT_MS);
      return true;
    });
  }, []);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus?.();
    };
  }, [close]);

  return createPortal(
    <div
      className={`modal${exiting ? " is-exiting" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <button type="button" className="modal-backdrop" aria-label="Close" tabIndex={-1} onClick={close} />
      <div className={`modal-panel ${className}`.trim()} ref={panelRef} tabIndex={-1}>
        <header className="modal-head">
          <h2 id={titleId} className={hideTitle ? "sr-only" : "modal-title"}>
            {title}
          </h2>
          <div className="modal-tools">
            {toolbar}
            <button type="button" className="icon-btn" aria-label="Close" onClick={close}>
              <IconClose />
            </button>
          </div>
        </header>
        {children(close)}
      </div>
    </div>,
    document.body
  );
}
