import { formatHex, formatHsl, formatRgb } from "../lib/color";
import type { SelectedColor } from "../types/color";
import { ColorNameLabel } from "./ColorNameLabel";
import { CopyValue } from "./CopyValue";
import { IconCheck, IconExpand, IconPlus, IconShare } from "./Icons";
import { PantoneChip } from "./PantoneChip";

type ResultCardProps = {
  color: SelectedColor;
  saved: boolean;
  onSave: () => void;
  onRename: (name: string | null) => void;
  onEnlarge: () => void;
  onShare: () => void;
};

export function ResultCard({ color, saved, onSave, onRename, onEnlarge, onShare }: ResultCardProps) {
  return (
    <section className="result" aria-label="Selected color">
      <PantoneChip
        color={color}
        size="lg"
        className="result-chip"
        overlay={
          <>
            <span className="pchip-note">{color.note}</span>
            <button
              type="button"
              className="pchip-zoom"
              aria-label={`Enlarge ${formatHex(color.hex)}`}
              onClick={onEnlarge}
            >
              <IconExpand size={16} />
            </button>
          </>
        }
        name={
          <ColorNameLabel name={color.name} hsl={color.hsl} className="pchip-name" onRename={onRename} />
        }
      />

      <div className="result-panel">
        <div className="copy-values">
          <CopyValue label="HEX" value={formatHex(color.hex)} swatch={color.hex} />
          <CopyValue label="RGB" value={formatRgb(color.rgb)} swatch={color.hex} />
          <CopyValue label="HSL" value={formatHsl(color.hsl)} swatch={color.hex} />
        </div>
        <div className="result-actions">
          <button type="button" className={`btn btn-primary${saved ? " is-done" : ""}`} onClick={onSave}>
            {saved ? <IconCheck size={17} /> : <IconPlus size={17} />}
            {saved ? "Saved, save again?" : "Save swatch"}
          </button>
          <button type="button" className="btn" onClick={onShare}>
            <IconShare size={17} />
            Share
          </button>
        </div>
      </div>
    </section>
  );
}
