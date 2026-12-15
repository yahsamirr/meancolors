import { colorLabel, formatHex, formatHsl, formatRgb } from "../lib/color";
import type { SelectedColor } from "../types/color";
import { IconShare } from "./Icons";
import { Modal } from "./Modal";
import { PantoneChip } from "./PantoneChip";
import { Polaroid } from "./Polaroid";

export type EnlargeTarget =
  | { kind: "photo"; src: string; alt?: string; fileName?: string }
  | { kind: "color"; color: SelectedColor };

type EnlargeOverlayProps = {
  target: EnlargeTarget;
  onClose: () => void;
  onShare?: (color: SelectedColor) => void;
};

export function EnlargeOverlay({ target, onClose, onShare }: EnlargeOverlayProps) {
  const title =
    target.kind === "photo" ? target.fileName ?? "Source photo" : colorLabel(target.color);

  return (
    <Modal
      title={title}
      onClose={onClose}
      className="enlarge-panel"
      toolbar={
        target.kind === "color" && onShare ? (
          <button type="button" className="btn btn-small" onClick={() => onShare(target.color)}>
            <IconShare size={15} /> Share
          </button>
        ) : null
      }
    >
      {() =>
        target.kind === "photo" ? (
          <div className="enlarge-stage">
            <Polaroid caption={target.fileName ?? "your photo"}>
              <img className="enlarge-photo" src={target.src} alt={target.alt ?? "Enlarged photo"} />
            </Polaroid>
          </div>
        ) : (
          <div className="enlarge-stage">
            <PantoneChip color={target.color} size="lg" className="enlarge-chip" />
            <p className="enlarge-values">
              {formatHex(target.color.hex)} · {formatRgb(target.color.rgb)} · {formatHsl(target.color.hsl)}
            </p>
          </div>
        )
      }
    </Modal>
  );
}
