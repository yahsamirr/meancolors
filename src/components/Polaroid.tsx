import type { ReactNode } from "react";

type PolaroidProps = {
  caption: string;
  className?: string;
  children: ReactNode;
};

/** A plain photo frame with a small caption underneath. */
export function Polaroid({ caption, className = "", children }: PolaroidProps) {
  return (
    <figure className={`polaroid ${className}`.trim()}>
      <div className="polaroid-photo">{children}</div>
      <figcaption className="polaroid-caption">{caption}</figcaption>
    </figure>
  );
}
