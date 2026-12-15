import { flushSync } from "react-dom";

type DocWithVT = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Run a state update as a View Transition, so layout changes morph instead of
 * snapping. Browsers without the API (or with reduced motion) just update.
 */
export function withTransition(update: () => void) {
  const doc = document as DocWithVT;
  if (!doc.startViewTransition || reducedMotion()) {
    update();
    return;
  }
  doc.startViewTransition(() => flushSync(update));
}

/** Scroll to the top, smoothly unless the user prefers reduced motion. */
export function scrollToTop(smooth = true) {
  window.scrollTo({ top: 0, behavior: smooth && !reducedMotion() ? "smooth" : "auto" });
}
