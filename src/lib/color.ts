import type { Hsl, Rgb } from "../types/color";

export function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function toHex({ r, g, b }: Rgb): string {
  return (
    "#" +
    [r, g, b].map((c) => clampByte(c).toString(16).padStart(2, "0")).join("")
  );
}

export function hexToRgb(hex: string): Rgb | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function formatRgb({ r, g, b }: Rgb): string {
  return `rgb(${r}, ${g}, ${b})`;
}

export function formatHsl({ h, s, l }: Hsl): string {
  return `hsl(${h}, ${Math.round(s)}%, ${Math.round(l)}%)`;
}

export function formatHex(hex: string): string {
  return hex.toUpperCase();
}

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
        break;
      case gn:
        h = ((bn - rn) / d + 2) / 6;
        break;
      default:
        h = ((rn - gn) / d + 4) / 6;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 1000) / 10,
    l: Math.round(l * 1000) / 10,
  };
}

function channelLuminance(c: number) {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance({ r, g, b }: Rgb) {
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

/** Dark or light ink, whichever reads better on top of `rgb`. */
export function inkOn(rgb: Rgb): "#111614" | "#ffffff" {
  return relativeLuminance(rgb) > 0.4 ? "#111614" : "#ffffff";
}

/** Short reference code printed on chips (house style, not a Pantone code). */
export function chipCode(hex: string): string {
  const digits = hex.replace("#", "").toUpperCase();
  return `MC ${digits.slice(0, 4)}-${digits.slice(4)}`;
}

const HUES: [number, string][] = [
  [10, "Red"],
  [22, "Vermilion"],
  [38, "Orange"],
  [48, "Amber"],
  [62, "Yellow"],
  [80, "Chartreuse"],
  [140, "Green"],
  [170, "Jade"],
  [190, "Teal"],
  [205, "Cyan"],
  [235, "Blue"],
  [262, "Indigo"],
  [285, "Violet"],
  [318, "Magenta"],
  [345, "Rose"],
  [360, "Red"],
];

/**
 * A friendly descriptive name from HSL — e.g. “Dusty Rose”, “Deep Teal”.
 * Deterministic, offline, no dictionary download.
 */
export function describeColor({ h, s, l }: Hsl): string {
  if (l < 7) return "Ink Black";
  if (l > 95) return "Paper White";
  if (s < 8) {
    if (l < 25) return "Charcoal";
    if (l < 45) return "Slate Grey";
    if (l < 70) return "Stone Grey";
    return "Mist Grey";
  }

  let hue = HUES.find(([max]) => h < max)?.[1] ?? "Red";
  // Low-light oranges read as browns; pale oranges as sand/peach.
  if ((hue === "Orange" || hue === "Amber" || hue === "Vermilion") && l < 38) {
    hue = "Brown";
  } else if ((hue === "Orange" || hue === "Amber") && l > 72) {
    hue = s > 60 ? "Peach" : "Sand";
  } else if (hue === "Yellow" && l < 38) {
    hue = "Olive";
  } else if (hue === "Rose" && l > 72) {
    hue = "Pink";
  }

  let mod = "";
  if (l < 22) mod = "Deep";
  else if (l < 36) mod = "Dark";
  else if (l > 82) mod = "Pale";
  else if (l > 68) mod = "Soft";
  else if (s < 28) mod = "Dusty";
  else if (s < 45) mod = "Muted";
  else if (s > 85 && l > 42 && l < 62) mod = "Vivid";

  if (hue === "Brown" && mod === "Dark") mod = "Deep";
  if ((hue === "Peach" || hue === "Sand" || hue === "Pink") && (mod === "Soft" || mod === "Pale")) {
    mod = l > 86 ? "Pale" : "";
  }

  return mod ? `${mod} ${hue}` : hue;
}

/** Max length for custom color names (chip / export safe). */
export const MAX_COLOR_NAME_LENGTH = 22;

export function clampColorName(name: string): string {
  return name.slice(0, MAX_COLOR_NAME_LENGTH);
}

export function colorLabel(color: { name: string | null; hsl: Hsl }) {
  const trimmed = color.name?.trim();
  return trimmed ? clampColorName(trimmed) : describeColor(color.hsl);
}
