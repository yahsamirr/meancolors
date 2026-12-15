/** Client-side safety limits for uploads, analysis, and palette export. */

export const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
export const MAX_IMAGE_DIMENSION = 8192;
export const MAX_SWATCHES = 64;

export const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export type AllowedImageType = (typeof ALLOWED_IMAGE_TYPES)[number];

export const ACCEPT_IMAGE_ATTR = ALLOWED_IMAGE_TYPES.join(",");

const ALLOWED_SET = new Set<string>(ALLOWED_IMAGE_TYPES);

export function isAllowedImageType(type: string): type is AllowedImageType {
  return ALLOWED_SET.has(type);
}

export function formatMaxImageSize(): string {
  return `${MAX_IMAGE_BYTES / (1024 * 1024)} MB`;
}

/** Returns an error message, or null if the file is acceptable. */
export function validateImageFile(file: File): string | null {
  if (!isAllowedImageType(file.type)) {
    return "Please choose a PNG, JPG, or WEBP image";
  }
  if (file.size <= 0) {
    return "That file is empty";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `Image must be ${formatMaxImageSize()} or smaller`;
  }
  return null;
}

/** Returns an error message, or null if dimensions are within limits. */
export function validateImageDimensions(
  width: number,
  height: number
): string | null {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) {
    return "Could not read image dimensions";
  }
  if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
    return `Image must be ${MAX_IMAGE_DIMENSION}×${MAX_IMAGE_DIMENSION}px or smaller`;
  }
  return null;
}

/**
 * Safe basename for <a download>. Strips paths, odd characters, and
 * normalizes to a short image filename.
 */
export function sanitizeDownloadFilename(
  name: string | null | undefined,
  fallback = "meancolors-photo.png"
): string {
  const raw = (name ?? fallback).split(/[/\\]/).pop() ?? fallback;
  const cleaned = raw
    .replace(/[^\w.\- ()[\]]+/g, "_")
    .replace(/^\.+/, "")
    .slice(0, 120);
  const base = cleaned || fallback;
  if (/\.(png|jpe?g|webp)$/i.test(base)) {
    return base;
  }
  const withoutExt = base.replace(/\.[^.]+$/, "") || "meancolors-photo";
  return `${withoutExt}.png`;
}
