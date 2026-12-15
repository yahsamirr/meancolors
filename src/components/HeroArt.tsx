/**
 * Hero illustration: a grid of samples from a sunset photo, reduced to its single mean color.
 * Flat SVG; the mean tile is computed from the same samples, so the picture is honest.
 */
const ROWS = [
  ["#2f2a5c", "#3a2f6b", "#463371", "#3c3168", "#332c61", "#2c285a"],
  ["#5b3a7a", "#7a4184", "#8f4887", "#7e4383", "#673d7e", "#55387a"],
  ["#b14d80", "#cf567f", "#e05e7c", "#d65a7d", "#c25380", "#a94b80"],
  ["#e9727a", "#f28a72", "#fbb36a", "#f6a06d", "#ee8574", "#e46f79"],
  ["#f49a6c", "#f8a866", "#ffc56e", "#fcb767", "#f6a366", "#ef9069"],
  ["#2a1f4a", "#33244f", "#3d2a55", "#2f2250", "#261c46", "#1f1840"],
];

const TILE = 38;
const GAP = 4;
const GRID = ROWS.length * TILE + (ROWS.length - 1) * GAP;

function mean(hexes: string[]) {
  const sum = [0, 0, 0];
  for (const h of hexes) {
    for (let i = 0; i < 3; i++) sum[i] += parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  }
  return `#${sum.map((v) => Math.round(v / hexes.length).toString(16).padStart(2, "0")).join("")}`;
}

const MEAN = mean(ROWS.flat());

export function HeroArt({ className }: { className?: string }) {
  const x2 = GRID + 72;
  const w2 = 200;
  return (
    <svg
      className={className}
      viewBox={`0 0 ${x2 + w2} ${GRID + 44}`}
      role="img"
      aria-label={`Illustration: 36 color samples from a sunset photo average to a single color, ${MEAN}`}
    >
      {ROWS.map((row, r) =>
        row.map((hex, c) => (
          <rect
            key={`${r}-${c}`}
            className="ha-tile"
            style={{ animationDelay: `${(r + c) * 40}ms` }}
            x={c * (TILE + GAP)}
            y={r * (TILE + GAP)}
            width={TILE}
            height={TILE}
            rx="3"
            fill={hex}
          />
        ))
      )}

      {/* reduction mark */}
      <g className="ha-arrow" stroke="#141414" strokeWidth="1.5" fill="none" strokeLinecap="round">
        <path d={`M${GRID + 18} ${GRID / 2} H${x2 - 18}`} />
        <path d={`M${x2 - 26} ${GRID / 2 - 7} L${x2 - 18} ${GRID / 2} L${x2 - 26} ${GRID / 2 + 7}`} strokeLinejoin="round" />
      </g>

      <rect className="ha-mean" x={x2} y="0" width={w2} height={GRID} rx="4" fill={MEAN} />

      {/* captions */}
      <g fontFamily="Figtree, sans-serif" fontSize="12" fill="#7a7a7a" letterSpacing="0.4">
        <line x1="0" x2={GRID} y1={GRID + 18} y2={GRID + 18} stroke="#d9d9d4" />
        <text x="0" y={GRID + 38}>36 SAMPLES</text>
        <line x1={x2} x2={x2 + w2} y1={GRID + 18} y2={GRID + 18} stroke="#d9d9d4" />
        <text x={x2} y={GRID + 38}>MEAN</text>
        <text x={x2 + w2} y={GRID + 38} textAnchor="end" fontFamily="'DM Mono', monospace" fill="#141414" letterSpacing="0">
          {MEAN.toUpperCase()}
        </text>
      </g>
    </svg>
  );
}
