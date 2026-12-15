import { useDeferredValue, useMemo, type ReactNode } from "react";
import { copyText } from "../lib/share";
import type { AnalysisResult } from "../types/color";
import { IconCopy } from "./Icons";
import { useToast } from "./toastContext";

type CodeBoxProps = { result: AnalysisResult; className?: string };

/**
 * Pretty-print the result, but keep each grid cell on one line so a 32×32 grid
 * stays around a thousand lines instead of tens of thousands.
 */
function formatResult(result: AnalysisResult) {
  const cells = result.spatial?.cells ?? [];
  const marked = result.spatial
    ? { ...result, spatial: { ...result.spatial, cells: cells.map((_, i) => `__cell_${i}__`) } }
    : result;
  return JSON.stringify(marked, null, 2).replace(/"__cell_(\d+)__"/g, (_, i: string) =>
    JSON.stringify(cells[Number(i)]).replace(/,"/g, ', "').replace(/":/g, '": ')
  );
}

const TOKEN = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

function highlight(line: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(line.slice(last, at));
    if (m[1]) {
      out.push(
        <span key={at} className={m[2] ? "tk-key" : "tk-str"}>
          {m[1]}
        </span>
      );
      if (m[2]) out.push(m[2]);
    } else if (m[3]) {
      out.push(<span key={at} className="tk-lit">{m[3]}</span>);
    } else {
      out.push(<span key={at} className="tk-num">{m[4]}</span>);
    }
    last = at + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

/** The calculation, shown as a scrollable code panel. */
export function DeveloperFluff({ result: liveResult, className = "" }: CodeBoxProps) {
  const toast = useToast();
  // The JSON can run to a thousand highlighted lines. Render it at low priority
  // so dragging the grid slider stays smooth; it catches up when you pause.
  const result = useDeferredValue(liveResult);
  const { image, sampling } = result;
  const lines = useMemo(() => formatResult(result).split("\n"), [result]);

  return (
    <section className={`codebox ${className}`.trim()} aria-labelledby="codebox-title">
      <header className="codebox-head">
        <div className="codebox-titles">
          <h2 id="codebox-title" className="codebox-title">How this was calculated</h2>
          <p className="codebox-meta">
            {image.width}×{image.height}px · {sampling.opaquePixels.toLocaleString()} pixels averaged
          </p>
        </div>
        <button
          type="button"
          className="codebox-copy"
          onClick={async () => {
            const ok = await copyText(JSON.stringify(liveResult, null, 2));
            toast(ok ? "Copied calculation JSON" : "Couldn't copy");
          }}
        >
          <IconCopy size={14} /> Copy JSON
        </button>
      </header>
      <p className="codebox-note">
        Every opaque pixel counts, weighted by its alpha. No down-sampling.
        <code>{result.calculation.formula}</code>
      </p>
      <div className="codebox-body">
        <div className="codebox-tab">calculation.json</div>
        <div className="codebox-scroll">
          <pre className="codebox-pre" tabIndex={0} aria-label="Calculation JSON">
            <code>
              {lines.map((line, i) => (
                <span key={i} className="code-line">
                  {highlight(line)}
                  {"\n"}
                </span>
              ))}
            </code>
          </pre>
        </div>
      </div>
    </section>
  );
}
