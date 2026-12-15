import { LOCKUP_RATIO } from "../config";

type LogoMarkProps = { size?: number; className?: string };

/** The μ (mean) mark — same file as the favicon. */
export function LogoMark({ size = 28, className }: LogoMarkProps) {
  return (
    <img
      className={className}
      src="/mark.svg"
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  );
}

/** μ + "Mean Colors" wordmark (Fraunces, outlined). Same file the exports use. */
export function LogoLockup({ height = 32, className }: { height?: number; className?: string }) {
  return (
    <img
      className={className}
      src="/logo.svg"
      height={height}
      width={Math.round(height * LOCKUP_RATIO)}
      alt="Mean Colors"
      draggable={false}
    />
  );
}
