import { useState } from "react";
import { EnlargeOverlay, type EnlargeTarget } from "../components/EnlargeOverlay";
import { IconArrowRight, IconCode, IconDownload, IconShare, IconTrash } from "../components/Icons";
import { SwatchCard } from "../components/SwatchCard";
import { useToast } from "../components/toastContext";
import { downloadFile, renderPng } from "../lib/exportPng";
import { copyText, paletteToCss } from "../lib/share";
import type { SelectedColor } from "../types/color";

type SwatchesPageProps = {
  colors: SelectedColor[];
  atCapacity: boolean;
  maxColors: number;
  onRemove: (id: string) => void;
  onClear: () => void;
  onRename: (id: string, name: string | null) => void;
  onShare: (colors: SelectedColor[]) => void;
  onStart: () => void;
};

export function SwatchesPage({
  colors,
  atCapacity,
  maxColors,
  onRemove,
  onClear,
  onRename,
  onShare,
  onStart,
}: SwatchesPageProps) {
  const toast = useToast();
  const [enlargeTarget, setEnlargeTarget] = useState<EnlargeTarget | null>(null);
  const [exporting, setExporting] = useState(false);
  const hasColors = colors.length > 0;

  return (
    <main className="app page-enter" key="swatches">
      <header className="page-head">
        <h1 className="display">
          Swatches
          {hasColors ? <span className="page-count">{colors.length}</span> : null}
        </h1>
        <p className="page-lede">
          Saved for this session only. They clear when you refresh.
        </p>
      </header>

      {!hasColors ? (
        <section className="empty">
          <div className="empty-art" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <h2>No swatches yet</h2>
          <p>
            Average a photo, then choose <strong>Save swatch</strong>. Your colors
            collect here.
          </p>
          <button type="button" className="btn btn-primary" onClick={onStart}>
            Average a photo <IconArrowRight size={16} />
          </button>
        </section>
      ) : (
        <>
          <div className="swatches-toolbar">
            <p className="swatches-count">
              {colors.length} of {maxColors}
              {atCapacity ? ". Full" : ""}
            </p>
            <div className="swatches-actions">
              <button type="button" className="btn btn-primary" onClick={() => onShare(colors)}>
                <IconShare size={16} /> Share
              </button>
              <button
                type="button"
                className="btn"
                disabled={exporting}
                onClick={async () => {
                  setExporting(true);
                  try {
                    const file = await renderPng("palette", colors);
                    downloadFile(file, file.name);
                    toast("Swatch sheet downloaded");
                  } catch {
                    toast("Couldn't create the image");
                  } finally {
                    setExporting(false);
                  }
                }}
              >
                <IconDownload size={16} /> {exporting ? "Rendering…" : "Download"}
              </button>
              <button
                type="button"
                className="btn"
                onClick={async () => {
                  const ok = await copyText(paletteToCss(colors));
                  toast(ok ? "Copied as CSS variables" : "Couldn't copy");
                }}
              >
                <IconCode size={16} /> CSS
              </button>
              <button type="button" className="btn btn-ghost" onClick={onClear}>
                <IconTrash size={16} /> Clear
              </button>
            </div>
          </div>

          <ul className="swatch-grid">
            {colors.map((color, index) => (
              <SwatchCard
                key={color.id}
                index={index}
                color={color}
                onRemove={onRemove}
                onRename={onRename}
                onEnlarge={(next) => setEnlargeTarget({ kind: "color", color: next })}
              />
            ))}
          </ul>
        </>
      )}

      {enlargeTarget ? (
        <EnlargeOverlay
          target={enlargeTarget}
          onClose={() => setEnlargeTarget(null)}
          onShare={(c) => {
            setEnlargeTarget(null);
            onShare([c]);
          }}
        />
      ) : null}
    </main>
  );
}
