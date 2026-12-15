/** A friendly monkey peeking over an edge. Flat SVG, no external assets. */
export function MonkeyArt({ className }: { className?: string }) {
  const fur = "#e4e4df";
  const face = "#ffffff";
  return (
    <svg className={className} viewBox="0 0 160 120" aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round">
        {/* ears */}
        <circle cx="34" cy="58" r="17" fill={fur} />
        <circle cx="34" cy="58" r="8" fill={face} />
        <circle cx="126" cy="58" r="17" fill={fur} />
        <circle cx="126" cy="58" r="8" fill={face} />
        {/* head */}
        <circle cx="80" cy="60" r="44" fill={fur} />
        {/* tuft */}
        <path d="M72 18 C 74 8, 84 6, 86 14 C 88 8, 96 10, 92 20" fill={fur} />
        {/* face mask */}
        <path
          d="M80 44 C 70 30, 48 34, 50 56 C 44 66, 50 92, 80 94 C 110 92, 116 66, 110 56 C 112 34, 90 30, 80 44 Z"
          fill={face}
        />
      </g>
      {/* eyes */}
      <g fill="currentColor">
        <ellipse cx="66" cy="56" rx="5" ry="6.5" />
        <ellipse cx="94" cy="56" rx="5" ry="6.5" />
      </g>
      <circle cx="67.8" cy="53.6" r="1.8" fill="#fff" />
      <circle cx="95.8" cy="53.6" r="1.8" fill="#fff" />
      {/* nose + smile */}
      <g fill="currentColor">
        <ellipse cx="76" cy="70" rx="1.8" ry="1.3" />
        <ellipse cx="84" cy="70" rx="1.8" ry="1.3" />
      </g>
      <path d="M70 79 Q 80 88, 90 79" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      {/* hands on the edge */}
      <g stroke="currentColor" strokeWidth="3.5" fill={fur}>
        <path d="M30 120 V 106 a10 10 0 0 1 20 0 V120" />
        <path d="M110 120 V 106 a10 10 0 0 1 20 0 V120" />
      </g>
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M37 104 v6M43 104 v6M117 104 v6M123 104 v6" />
      </g>
    </svg>
  );
}
