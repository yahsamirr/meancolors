import { LOCKUP_BASELINE, LOCKUP_RATIO, SITE } from "../config";
import { chipCode, colorLabel, formatHex, formatRgb } from "./color";
import { MAX_SWATCHES } from "./limits";
import type { SelectedColor } from "../types/color";

/* Shared look: flat soft-grey paper, ink type, hairline rules, square-ish color
   blocks. No shadows, no tilt. Mirrors styles/index.css. */
const PAPER = "#f4f4f1";
const INK = "#141414";
const MUTE = "#737373";
const LINE = "#d9d9d4";
const SANS = "Figtree, ui-sans-serif, system-ui, sans-serif";
const MONO = '"DM Mono", ui-monospace, Menlo, monospace';
const DOMAIN = SITE.url.replace(/^https?:\/\//, "");

type Ctx = CanvasRenderingContext2D;

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create export canvas");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, width, height);
  return { canvas, ctx };
}

async function ensureFonts() {
  if (!document.fonts?.load) return;
  await Promise.all([
    document.fonts.load(`700 40px ${SANS}`),
    document.fonts.load(`500 40px ${SANS}`),
    document.fonts.load(`400 40px ${MONO}`),
  ]).catch(() => undefined);
}

function canvasToBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not create PNG"))),
      "image/png"
    );
  });
}

function setFont(ctx: Ctx, weight: number, size: number, family: string, tracking = 0) {
  ctx.font = `${weight} ${size}px ${family}`;
  if ("letterSpacing" in ctx) {
    (ctx as Ctx & { letterSpacing: string }).letterSpacing = `${tracking}px`;
  }
}

/** Shrink until `text` fits. Returns the chosen size (font is left set). */
function fit(ctx: Ctx, text: string, weight: number, family: string, start: number, min: number, maxWidth: number, tracking = 0) {
  let size = start;
  setFont(ctx, weight, size, family, tracking * size);
  while (size > min && ctx.measureText(text).width > maxWidth) {
    size -= 1;
    setFont(ctx, weight, size, family, tracking * size);
  }
  return size;
}

function block(ctx: Ctx, hex: string, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = hex;
  ctx.fill();
}

function rule(ctx: Ctx, x: number, y: number, w: number, color = LINE, weight = 2) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, weight);
}

let logoImage: Promise<HTMLImageElement | null> | null = null;
let logo: HTMLImageElement | null = null;

/** The wordmark (public/logo.svg), loaded once for canvas exports. */
function loadLogo() {
  logoImage ??= new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = "/logo.svg";
  });
  return logoImage;
}

/** Title block: big ink title, a mono subtitle, then a hairline. Returns the y below it. */
function drawHeader(ctx: Ctx, width: number, pad: number, title: string, subtitle: string, size: number) {
  let y = pad + size * 0.8;
  ctx.fillStyle = INK;
  setFont(ctx, 700, size, SANS, -0.035 * size);
  ctx.fillText(title, pad, y);
  y += size * 0.62;
  ctx.fillStyle = MUTE;
  setFont(ctx, 400, size * 0.3, MONO);
  ctx.fillText(subtitle, pad, y);
  y += size * 0.42;
  rule(ctx, pad, y, width - pad * 2, INK, 3);
  return y + 3;
}

function drawFooter(ctx: Ctx, width: number, y: number, pad: number) {
  rule(ctx, pad, y - 64, width - pad * 2);
  const h = 44;
  if (logo) {
    ctx.drawImage(logo, pad, y - h * LOCKUP_BASELINE, h * LOCKUP_RATIO, h);
  } else {
    ctx.fillStyle = INK;
    setFont(ctx, 700, 30, SANS);
    ctx.fillText(SITE.name, pad, y);
  }
  ctx.textAlign = "right";
  setFont(ctx, 400, 26, MONO);
  ctx.fillStyle = MUTE;
  ctx.fillText(DOMAIN, width - pad, y);
  ctx.textAlign = "left";
}

/**
 * A swatch: flat color block with a quiet label underneath.
 * `s` scales the type (1 ≈ a 400px-wide swatch).
 */
function drawSwatch(ctx: Ctx, color: SelectedColor, x: number, y: number, w: number, h: number, s: number) {
  const labelH = 132 * s;
  block(ctx, color.hex, x, y, w, h - labelH, 8 * s);
  let ly = y + h - labelH + 44 * s;
  ctx.fillStyle = INK;
  fit(ctx, colorLabel(color), 650, SANS, 30 * s, 12 * s, w, -0.01);
  ctx.fillText(colorLabel(color), x, ly);
  ly += 38 * s;
  ctx.fillStyle = MUTE;
  fit(ctx, chipCode(color.hex), 500, SANS, 22 * s, 10 * s, w);
  ctx.fillText(chipCode(color.hex), x, ly);
  ctx.textAlign = "right";
  fit(ctx, formatHex(color.hex), 400, MONO, 22 * s, 10 * s, w / 2);
  ctx.fillText(formatHex(color.hex), x + w, ly);
  ctx.textAlign = "left";
}

/** One color, large: block, big name, codes. */
function drawHero(ctx: Ctx, c: SelectedColor, x: number, y: number, w: number, h: number) {
  const labelH = 230;
  block(ctx, c.hex, x, y, w, h - labelH, 12);
  let ly = y + h - labelH + 92;
  ctx.fillStyle = INK;
  fit(ctx, colorLabel(c), 700, SANS, 76, 36, w, -0.03);
  ctx.fillText(colorLabel(c), x, ly);
  ly += 70;
  ctx.fillStyle = MUTE;
  setFont(ctx, 500, 32, SANS);
  ctx.fillText(chipCode(c.hex), x, ly);
  ctx.textAlign = "right";
  setFont(ctx, 400, 32, MONO);
  ctx.fillText(`${formatHex(c.hex)}  ${formatRgb(c.rgb).replace("rgb", "")}`, x + w, ly);
  ctx.textAlign = "left";
}

const count = (n: number) => `${n} color${n === 1 ? "" : "s"}, averaged from photos`;

/* ───────────────────────── single swatch card ───────────────────────── */

function renderCard(color: SelectedColor) {
  const width = 1440;
  const height = 2160;
  const pad = 110;
  const { canvas, ctx } = makeCanvas(width, height);
  const top = drawHeader(ctx, width, pad, "Mean color", count(1), 120);
  drawHero(ctx, color, pad, top + 80, width - pad * 2, height - top - 80 - 260);
  drawFooter(ctx, width, height - 90, pad);
  return canvas;
}

/* ───────────────────────── swatch sheet (grid) ───────────────────────── */

function renderSheet(colors: SelectedColor[]) {
  const cols = colors.length <= 4 ? colors.length : colors.length <= 9 ? 3 : 4;
  const rows = Math.ceil(colors.length / cols);
  const pad = 110;
  const gapX = 40;
  const gapY = 64;
  const chipW = 380;
  const chipH = 560;
  const width = Math.max(1280, pad * 2 + cols * chipW + (cols - 1) * gapX);
  const w = (width - pad * 2 - (cols - 1) * gapX) / cols;
  const headerH = 400;
  const footer = 220;
  const height = headerH + rows * chipH + (rows - 1) * gapY + footer;
  const { canvas, ctx } = makeCanvas(width, height);
  drawHeader(ctx, width, pad, "Swatches", count(colors.length), 120);

  colors.forEach((color, i) => {
    const x = pad + (i % cols) * (w + gapX);
    const y = headerH + Math.floor(i / cols) * (chipH + gapY);
    drawSwatch(ctx, color, x, y, w, chipH, w / 400);
  });

  drawFooter(ctx, width, height - 90, pad);
  return canvas;
}

/* ───────────────────────── story (9:16) ───────────────────────── */

function renderStory(colors: SelectedColor[]) {
  const width = 1080;
  const height = 1920;
  const pad = 80;
  const { canvas, ctx } = makeCanvas(width, height);
  const single = colors.length === 1;
  const top = drawHeader(ctx, width, pad, single ? "Mean color" : "Swatches", count(colors.length), 104) + 64;
  const bottom = 210;
  const areaH = height - top - bottom;
  const areaW = width - pad * 2;

  if (single) {
    drawHero(ctx, colors[0], pad, top, areaW, areaH);
  } else if (colors.length <= 6) {
    // Tall strips side by side, like a fan deck laid flat.
    const n = colors.length;
    const gap = 16;
    const w = (areaW - gap * (n - 1)) / n;
    const labelH = 150;
    colors.forEach((c, i) => {
      const x = pad + i * (w + gap);
      block(ctx, c.hex, x, top, w, areaH - labelH, 8);
      ctx.fillStyle = INK;
      fit(ctx, colorLabel(c), 650, SANS, 26, 14, w, -0.01);
      ctx.fillText(colorLabel(c), x, top + areaH - labelH + 46);
      ctx.fillStyle = MUTE;
      fit(ctx, formatHex(c.hex), 400, MONO, 22, 12, w);
      ctx.fillText(formatHex(c.hex), x, top + areaH - labelH + 84);
    });
  } else {
    // Many colors: a 3-column grid.
    const list = colors.slice(0, 12);
    const cols = 3;
    const rows = Math.ceil(list.length / cols);
    const gapX = 24;
    const gapY = 36;
    const w = (areaW - gapX * (cols - 1)) / cols;
    const h = Math.min(w * 1.45, (areaH - 60 - gapY * (rows - 1)) / rows);
    list.forEach((c, i) => {
      const x = pad + (i % cols) * (w + gapX);
      const y = top + Math.floor(i / cols) * (h + gapY);
      drawSwatch(ctx, c, x, y, w, h, w / 400);
    });
    if (colors.length > list.length) {
      ctx.fillStyle = MUTE;
      setFont(ctx, 400, 26, MONO);
      ctx.fillText(`+${colors.length - list.length} more`, pad, top + rows * (h + gapY) + 20);
    }
  }

  drawFooter(ctx, width, height - 90, pad);
  return canvas;
}

/* ───────────────────────── public API ───────────────────────── */

export type ExportKind = "card" | "palette" | "story";

export async function renderPng(kind: ExportKind, colors: SelectedColor[]): Promise<File> {
  if (!colors.length) throw new Error("Nothing to export");
  await ensureFonts();
  logo = await loadLogo();
  const list = colors.slice(0, MAX_SWATCHES);
  const canvas =
    kind === "card" ? renderCard(list[0]) : kind === "story" ? renderStory(list) : renderSheet(list);
  const blob = await canvasToBlob(canvas);
  return new File([blob], exportFileName(kind, list), { type: "image/png" });
}

export function exportFileName(kind: ExportKind, colors: SelectedColor[]) {
  if (kind === "card") return `meancolors-${colors[0].hex.replace("#", "")}.png`;
  if (kind === "story") return `meancolors-story-${colors.length}.png`;
  return `meancolors-swatches-${colors.length}.png`;
}

export function downloadFile(file: Blob, filename: string) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
