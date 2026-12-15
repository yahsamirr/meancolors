import { formatHex, formatRgb } from "../lib/color";
import { copyText } from "../lib/share";
import type { SelectedColor } from "../types/color";
import { ColorNameLabel } from "./ColorNameLabel";
import { IconCopy, IconExpand, IconTrash } from "./Icons";
import { PantoneChip } from "./PantoneChip";
import { useToast } from "./toastContext";

type SwatchCardProps = {
  color: SelectedColor;
  index: number;
  onRemove: (id: string) => void;
  onRename: (id: string, name: string | null) => void;
  onEnlarge: (color: SelectedColor) => void;
};

export function SwatchCard({ color, index, onRemove, onRename, onEnlarge }: SwatchCardProps) {
  const toast = useToast();
  const hex = formatHex(color.hex);
  return (
    <li className="swatch-item" style={{ animationDelay: `${Math.min(index, 12) * 25}ms` }}>
      <PantoneChip
        color={color}
        overlay={
          <>
            <button
              type="button"
              className="swatch-copy"
              aria-label={`Copy ${hex}`}
              onClick={async () => {
                const ok = await copyText(hex);
                toast(ok ? `Copied ${hex}` : "Couldn't copy", { swatch: color.hex, key: "copy" });
              }}
            >
              <IconCopy size={14} />
              Copy
            </button>
            <div className="swatch-tools">
              <button type="button" className="swatch-tool" aria-label={`Enlarge ${hex}`} onClick={() => onEnlarge(color)}>
                <IconExpand size={15} />
              </button>
              <button type="button" className="swatch-tool" aria-label={`Remove ${hex}`} onClick={() => onRemove(color.id)}>
                <IconTrash size={15} />
              </button>
            </div>
          </>
        }
        name={
          <ColorNameLabel
            name={color.name}
            hsl={color.hsl}
            className="pchip-name"
            onRename={(name) => onRename(color.id, name)}
          />
        }
      />
      <p className="swatch-values">
        <span>{hex}</span>
        <span>{formatRgb(color.rgb).replace("rgb", "")}</span>
      </p>
    </li>
  );
}
