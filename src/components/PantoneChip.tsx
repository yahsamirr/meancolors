import type { ReactNode } from "react";
import { chipCode, colorLabel, inkOn } from "../lib/color";
import type { SelectedColor } from "../types/color";

type PantoneChipProps = {
  color: Pick<SelectedColor, "hex" | "rgb" | "hsl" | "name">;
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Rendered over the color block (buttons, badges). */
  overlay?: ReactNode;
  /** Replaces the plain name line (e.g. an editable label). */
  name?: ReactNode;
};

/** A swatch card in the style of a printed color-guide chip. */
export function PantoneChip({ color, size = "md", className = "", overlay, name }: PantoneChipProps) {
  return (
    <div className={`pchip pchip-${size} ${className}`.trim()}>
      <div className="pchip-color" style={{ backgroundColor: color.hex, color: inkOn(color.rgb) }}>
        {overlay}
      </div>
      <div className="pchip-label">
        <p className="pchip-brand">MEAN COLORS</p>
        <p className="pchip-code">{chipCode(color.hex)}</p>
        {name ?? <p className="pchip-name">{colorLabel(color)}</p>}
      </div>
    </div>
  );
}
