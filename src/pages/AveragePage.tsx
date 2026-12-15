import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { DeveloperFluff } from "../components/DeveloperFluff";
import { Dropzone } from "../components/Dropzone";
import { EnlargeOverlay, type EnlargeTarget } from "../components/EnlargeOverlay";
import { HeroArt } from "../components/HeroArt";
import { Polaroid } from "../components/Polaroid";
import { ResultCard } from "../components/ResultCard";
import { SpatialMap } from "../components/SpatialMap";
import type { useImageAverage } from "../hooks/useImageAverage";
import { SAMPLES, sampleFile } from "../lib/samples";
import { withTransition } from "../lib/transition";
import type { SelectedColor } from "../types/color";

type AveragePageProps = {
  imageAverage: ReturnType<typeof useImageAverage>;
  savedHexes: Set<string>;
  onSave: (color: SelectedColor) => void;
  onShare: (colors: SelectedColor[]) => void;
};

/** Up to 32 × 32 cells; 20 × 20 on phones so cells stay tappable. */
function useMaxCells() {
  const query = "(max-width: 720px)";
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return narrow ? 20 : 32;
}

export function AveragePage({ imageAverage, savedHexes, onSave, onShare }: AveragePageProps) {
  const {
    mode,
    setMode,
    gridSize,
    setGridSize,
    file,
    previewUrl,
    result,
    selectedColor,
    selectedCellKey,
    error,
    loading,
    processFile: analyzeFile,
    selectCell,
    renameSelectedColor,
    clearImage,
  } = imageAverage;
  const [enlargeTarget, setEnlargeTarget] = useState<EnlargeTarget | null>(null);
  const maxCells = useMaxCells();

  // Keep the grid within what fits the screen (fewer, larger cells on phones).
  useEffect(() => {
    if (gridSize > maxCells) setGridSize(maxCells);
  }, [gridSize, maxCells, setGridSize]);
  const hasResult = Boolean(result && selectedColor && previewUrl);

  // A new photo always starts from the top of the page, wherever you clicked.
  const processFile = useCallback(
    (next: File) => {
      // Land at the top once the result shows, wherever the click came from.
      analyzeFile(next, () => window.scrollTo({ top: 0, behavior: "auto" }));
    },
    [analyzeFile]
  );

  function switchMode(next: typeof mode) {
    if (next !== mode) withTransition(() => setMode(next));
  }

  // Paste an image from the clipboard anywhere on the page.
  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      const item = Array.from(event.clipboardData?.files ?? []).find((f) => f.type.startsWith("image/"));
      if (item) {
        event.preventDefault();
        processFile(item);
      }
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [processFile]);

  async function trySample(id: string) {
    processFile(await sampleFile(id));
  }

  if (!hasResult) {
    return (
      <main className="app page-enter" key="average-empty">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Free · Private · Open source</p>
            <h1 className="display">The true average color of any photo.</h1>
            <p className="hero-lede">
              Drop in a photo and get its exact mean color. Or split it into a grid and
              pick colors region by region, save the ones you like, and share them.
            </p>
          </div>
          <HeroArt className="hero-art" />
        </section>

        <section className="start" aria-label="Choose a photo">
          <Dropzone fileName={null} error={error} loading={loading} compact={false} onFile={processFile} />
          <div className="samples">
            <span className="samples-label">Or try a sample</span>
            {SAMPLES.map((s) => (
              <button key={s.id} type="button" className="sample" onClick={() => trySample(s.id)}>
                <span className="sample-thumb" style={{ background: s.thumb }} />
                {s.label}
              </button>
            ))}
          </div>
        </section>

        <ul className="features">
          <li>
            <span className="feature-num">01</span>
            <strong>Stays on your device</strong>
            <span>Pixels are averaged in your browser. Nothing is uploaded, ever.</span>
          </li>
          <li>
            <span className="feature-num">02</span>
            <strong>Every pixel counts</strong>
            <span>A full-resolution, alpha-weighted mean, with no down-sampling or guessing.</span>
          </li>
          <li>
            <span className="feature-num">03</span>
            <strong>Made to share</strong>
            <span>Story-sized images, swatch cards, CSS, or a link that carries your colors.</span>
          </li>
        </ul>
      </main>
    );
  }

  // hasResult guarantees these are set.
  const res = result!;
  const color = selectedColor!;
  const url = previewUrl!;

  return (
    <main className="app page-enter" key="average-result">
      <div className="work-toolbar">
        <div className="seg" role="radiogroup" aria-label="Averaging mode">
          <button
            type="button"
            role="radio"
            aria-checked={mode === "global"}
            className={`seg-btn${mode === "global" ? " is-active" : ""}`}
            onClick={() => switchMode("global")}
          >
            Whole image
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={mode === "spatial"}
            className={`seg-btn${mode === "spatial" ? " is-active" : ""}`}
            onClick={() => switchMode("spatial")}
          >
            Grid
          </button>
        </div>

        {mode === "spatial" ? (
          <label className="grid-control">
            <span>Cells</span>
            <input
              type="range"
              min={2}
              max={maxCells}
              value={gridSize}
              step={1}
              onChange={(event) => setGridSize(Number(event.target.value))}
            />
            <output>
              {gridSize}×{gridSize}
            </output>
          </label>
        ) : null}

        <div className="work-toolbar-end">
          <Dropzone fileName={file?.name ?? null} error={error} loading={loading} compact onFile={processFile} />
          <button type="button" className="btn btn-ghost" onClick={clearImage}>
            Start over
          </button>
        </div>
      </div>

      <div className={`workspace${res.spatial ? " is-spatial" : ""}`}>
        <div
          className="media"
          style={{ "--media-ratio": `${res.image.width} / ${res.image.height}` } as CSSProperties}
        >
          <Polaroid caption={file?.name ?? "your photo"} className="vt-photo">
            <button
              type="button"
              className="media-btn"
              aria-label="Enlarge photo"
              onClick={() =>
                setEnlargeTarget({ kind: "photo", src: url, alt: "Your photo", fileName: file?.name })
              }
            >
              <img className="media-img" src={url} alt="Your photo" />
            </button>
          </Polaroid>
          {res.spatial ? (
            <Polaroid
              caption={`${res.spatial.cols} × ${res.spatial.rows} grid. Select a cell`}
              className="vt-grid"
            >
              <SpatialMap
                cells={res.spatial.cells}
                cols={res.spatial.cols}
                rows={res.spatial.rows}
                selectedKey={selectedCellKey}
                onSelect={(col, row, hex, rgb) => selectCell(col, row, rgb, hex)}
              />
            </Polaroid>
          ) : null}
        </div>

        <aside className="result-col">
          <ResultCard
            color={color}
            saved={savedHexes.has(color.hex)}
            onSave={() => onSave(color)}
            onRename={renameSelectedColor}
            onEnlarge={() => setEnlargeTarget({ kind: "color", color })}
            onShare={() => onShare([color])}
          />
        </aside>

        <DeveloperFluff result={res} className="code-col" />
      </div>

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
