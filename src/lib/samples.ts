/**
 * Procedurally painted, flat sample "photos" so first-time visitors can try the
 * app without hunting for an image. No binary assets, no licensing.
 */
export type Sample = { id: string; label: string; /** The sample's mean color. */ thumb: string };

export const SAMPLES: Sample[] = [
  { id: "sunset", label: "Sunset", thumb: "#804867" },
  { id: "lagoon", label: "Lagoon", thumb: "#5aacb3" },
  { id: "forest", label: "Forest", thumb: "#7e9a71" },
];

function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Horizontal bands of solid color, top to bottom. `stops` are [color, endFraction]. */
function bands(ctx: CanvasRenderingContext2D, w: number, h: number, stops: [string, number][]) {
  let y = 0;
  for (const [color, end] of stops) {
    ctx.fillStyle = color;
    ctx.fillRect(0, Math.floor(y * h), w, Math.ceil((end - y) * h) + 1);
    y = end;
  }
}

/** Flat, poster-style scenes: solid shapes only, no gradients. */
function paint(id: string, ctx: CanvasRenderingContext2D, w: number, h: number) {
  const r = rand(id.length * 9973 + id.charCodeAt(0));
  if (id === "sunset") {
    bands(ctx, w, h, [
      ["#3a2f6b", 0.16],
      ["#5e3577", 0.3],
      ["#a24480", 0.43],
      ["#e8547c", 0.55],
      ["#f6826b", 0.66],
      ["#ffb35c", 1],
    ]);
    ctx.fillStyle = "#fff0b8";
    ctx.beginPath();
    ctx.arc(w * 0.62, h * 0.66, h * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a1f4a";
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += w / 8) ctx.lineTo(x, h * (0.7 + r() * 0.12));
    ctx.lineTo(w, h);
    ctx.fill();
    ctx.fillStyle = "#16112e";
    ctx.fillRect(0, h * 0.86, w, h * 0.14);
  } else if (id === "lagoon") {
    bands(ctx, w, h, [
      ["#c9f4ee", 0.22],
      ["#5cc9c8", 0.42],
      ["#1fa3b5", 0.68],
      ["#13788f", 0.84],
      ["#0d4a63", 1],
    ]);
    ctx.fillStyle = "#f3e2b3";
    ctx.beginPath();
    ctx.ellipse(w * 0.2, h * 0.5, w * 0.22, h * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8faf7";
    for (let i = 0; i < 14; i += 1) {
      const y = h * (0.6 + r() * 0.36);
      const x = r() * w;
      ctx.fillRect(x, y, w * (0.04 + r() * 0.06), 4);
    }
  } else {
    bands(ctx, w, h, [
      ["#eef5c8", 0.4],
      ["#cfe3a0", 0.6],
      ["#9cc27a", 1],
    ]);
    const greens = ["#1d3a2a", "#2c5a3a", "#4f8f4a", "#3b6e3f"];
    for (let i = 0; i < 34; i += 1) {
      const x = r() * w;
      const base = h * (0.6 + r() * 0.4);
      const th = h * (0.25 + r() * 0.3);
      ctx.fillStyle = greens[Math.floor(r() * greens.length)];
      ctx.beginPath();
      ctx.moveTo(x, base - th);
      ctx.lineTo(x - th * 0.3, base);
      ctx.lineTo(x + th * 0.3, base);
      ctx.fill();
    }
    ctx.fillStyle = "#1d3a2a";
    ctx.fillRect(0, h * 0.9, w, h * 0.1);
  }
}

export async function sampleFile(id: string): Promise<File> {
  const sample = SAMPLES.find((s) => s.id === id) ?? SAMPLES[0];
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create canvas");
  paint(sample.id, ctx, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((res) =>
    canvas.toBlob(res, "image/jpeg", 0.92)
  );
  if (!blob) throw new Error("Could not create sample");
  return new File([blob], `sample-${sample.id}.jpg`, { type: "image/jpeg" });
}
