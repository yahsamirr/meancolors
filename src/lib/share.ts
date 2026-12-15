import { SITE } from "../config";
import {
  clampColorName,
  colorLabel,
  formatHex,
  hexToRgb,
  rgbToHsl,
} from "./color";
import { MAX_SWATCHES } from "./limits";
import type { SelectedColor } from "../types/color";

/**
 * Palettes travel in the URL *fragment* (`#/p/…`). Browsers never send the
 * fragment to a server, so a shared link carries the colors without anyone
 * hosting or logging them.
 *
 * Format: `#/p/<hex>[.<name>]~<hex>[.<name>]…`  (names URI-encoded)
 */
const PALETTE_PREFIX = "#/p/";

export function encodePaletteHash(colors: Pick<SelectedColor, "hex" | "name">[]) {
  const body = colors
    .slice(0, MAX_SWATCHES)
    .map((c) => {
      const hex = c.hex.replace("#", "").toLowerCase();
      const name = c.name?.trim();
      // encodeURIComponent leaves "~" alone, but "~" separates entries.
      return name
        ? `${hex}.${encodeURIComponent(clampColorName(name)).replace(/~/g, "%7E")}`
        : hex;
    })
    .join("~");
  return `${PALETTE_PREFIX}${body}`;
}

export function paletteUrl(colors: Pick<SelectedColor, "hex" | "name">[]) {
  const base =
    typeof window !== "undefined" && window.location.origin.startsWith("http")
      ? `${window.location.origin}${window.location.pathname}`
      : `${SITE.url}/`;
  return `${base}${encodePaletteHash(colors)}`;
}

export function isPaletteHash(hash: string) {
  return hash.startsWith(PALETTE_PREFIX);
}

/** Parse a shared palette. Invalid entries are skipped, never thrown. */
export function decodePaletteHash(hash: string): SelectedColor[] {
  if (!isPaletteHash(hash)) return [];
  const body = hash.slice(PALETTE_PREFIX.length);
  const out: SelectedColor[] = [];
  for (const part of body.split("~").slice(0, MAX_SWATCHES)) {
    const [rawHex, ...rest] = part.split(".");
    const rgb = hexToRgb(rawHex ?? "");
    if (!rgb) continue;
    let name: string | null = null;
    if (rest.length) {
      try {
        name = clampColorName(decodeURIComponent(rest.join(".")).trim()) || null;
      } catch {
        name = null;
      }
    }
    const hex = `#${rawHex.toLowerCase()}`;
    out.push({
      id: `${hex}-shared-${out.length}-${Math.random().toString(36).slice(2, 7)}`,
      rgb,
      hex,
      hsl: rgbToHsl(rgb),
      note: "From a shared link",
      name,
      sourceFile: null,
      addedAt: new Date().toISOString(),
    });
  }
  return out;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older Safari / insecure contexts.
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

function slug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32) || "color";
}

/**
 * CSS custom properties, one per swatch, named after the swatch:
 *
 *   :root {
 *     --muted-rose: #804867;
 *     --muted-rose-rgb: 128 72 103;
 *   }
 *
 * The `-rgb` channels work with modern color syntax for transparency:
 * `rgb(var(--muted-rose-rgb) / 50%)`. Names are unique even when two swatches
 * share a name, or a name already ends in a number.
 */
export function paletteToCss(colors: SelectedColor[]) {
  const used = new Set<string>();
  const blocks = colors.map((c) => {
    const base = slug(colorLabel(c));
    let key = base;
    for (let n = 2; used.has(key); n += 1) key = `${base}-${n}`;
    used.add(key);
    const { r, g, b } = c.rgb;
    return `  --${key}: ${c.hex.toLowerCase()};\n  --${key}-rgb: ${r} ${g} ${b};`;
  });
  return `:root {\n${blocks.join("\n\n")}\n}\n`;
}

export function paletteToJson(colors: SelectedColor[]) {
  return JSON.stringify(
    colors.map((c) => ({
      name: colorLabel(c),
      hex: formatHex(c.hex),
      rgb: c.rgb,
      hsl: c.hsl,
    })),
    null,
    2
  );
}

export function shareText(colors: SelectedColor[]) {
  if (colors.length === 1) {
    const c = colors[0];
    return `${colorLabel(c)} ${formatHex(c.hex)} — the mean color of my photo, via ${SITE.name}`;
  }
  return `My ${colors.length} swatches, pulled from photos with ${SITE.name}: ${colors
    .slice(0, 8)
    .map((c) => formatHex(c.hex))
    .join(" ")}${colors.length > 8 ? " …" : ""}`;
}

export function xIntentUrl(text: string, url: string) {
  const params = new URLSearchParams({ text, url });
  return `https://x.com/intent/post?${params.toString()}`;
}

export function blueskyIntentUrl(text: string, url: string) {
  const params = new URLSearchParams({ text: `${text} ${url}` });
  return `https://bsky.app/intent/compose?${params.toString()}`;
}

export function canShareFiles(): boolean {
  if (typeof navigator === "undefined" || !navigator.canShare) return false;
  try {
    const probe = new File([new Blob(["x"], { type: "image/png" })], "probe.png", {
      type: "image/png",
    });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

export type NativeShareResult = "shared" | "cancelled" | "unsupported";

/** Opens the OS share sheet (Instagram Stories, Messages, WhatsApp…). */
export async function nativeShare(data: {
  file?: File;
  text: string;
  url?: string;
  title: string;
}): Promise<NativeShareResult> {
  if (typeof navigator === "undefined" || !navigator.share) return "unsupported";
  const payload: ShareData = { title: data.title, text: data.text };
  if (data.url) payload.url = data.url;
  if (data.file && navigator.canShare?.({ files: [data.file] })) {
    payload.files = [data.file];
  }
  try {
    await navigator.share(payload);
    return "shared";
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") return "cancelled";
    return "unsupported";
  }
}
