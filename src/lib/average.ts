import { clampByte, rgbToHsl, toHex } from "./color";
import { MAX_IMAGE_DIMENSION } from "./limits";
import type {
  AnalysisResult,
  AverageMode,
  AveragePayload,
  SpatialCell,
} from "../types/color";

/**
 * Full-resolution sample size. Throws if dimensions exceed safety limits
 * (callers should validate earlier; this is a last-line guard).
 */
export function resolveSampleSize(width: number, height: number) {
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width < 1 ||
    height < 1
  ) {
    throw new Error("Invalid image dimensions");
  }
  if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
    throw new Error(
      `Image exceeds ${MAX_IMAGE_DIMENSION}×${MAX_IMAGE_DIMENSION}px limit`
    );
  }
  return { width, height, scale: 1 as const };
}

export function averageFromImageData(data: Uint8ClampedArray): AveragePayload {
  let r = 0;
  let g = 0;
  let b = 0;
  let aSum = 0;
  let counted = 0;

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a === 0) continue;
    const alpha = a / 255;
    r += data[i] * alpha;
    g += data[i + 1] * alpha;
    b += data[i + 2] * alpha;
    aSum += alpha;
    counted += 1;
  }

  if (counted === 0 || aSum === 0) {
    return {
      average: { r: 0, g: 0, b: 0 },
      opaquePixels: 0,
      alphaWeight: 0,
    };
  }

  return {
    average: {
      r: clampByte(r / aSum),
      g: clampByte(g / aSum),
      b: clampByte(b / aSum),
    },
    opaquePixels: counted,
    alphaWeight: Math.round(aSum * 1000) / 1000,
  };
}

export function spatialAverages(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  cols: number,
  rows: number
): SpatialCell[] {
  const cells: SpatialCell[] = [];

  for (let row = 0; row < rows; row += 1) {
    const y0 = Math.floor((row * height) / rows);
    const y1 = Math.floor(((row + 1) * height) / rows);

    for (let col = 0; col < cols; col += 1) {
      const x0 = Math.floor((col * width) / cols);
      const x1 = Math.floor(((col + 1) * width) / cols);

      let r = 0;
      let g = 0;
      let b = 0;
      let aSum = 0;
      let counted = 0;

      for (let y = y0; y < y1; y += 1) {
        for (let x = x0; x < x1; x += 1) {
          const i = (y * width + x) * 4;
          const a = data[i + 3];
          if (a === 0) continue;
          const alpha = a / 255;
          r += data[i] * alpha;
          g += data[i + 1] * alpha;
          b += data[i + 2] * alpha;
          aSum += alpha;
          counted += 1;
        }
      }

      const average =
        counted === 0 || aSum === 0
          ? { r: 0, g: 0, b: 0 }
          : {
              r: clampByte(r / aSum),
              g: clampByte(g / aSum),
              b: clampByte(b / aSum),
            };

      const hex = toHex(average);
      cells.push({
        row,
        col,
        bounds: { x0, y0, x1, y1 },
        opaquePixels: counted,
        average: {
          rgb: average,
          hex,
          hsl: rgbToHsl(average),
        },
      });
    }
  }

  return cells;
}

type BuildMeta = {
  name: string;
  type: string;
  size: number;
  width: number;
  height: number;
  sampleWidth: number;
  sampleHeight: number;
  scale: number;
};

export function buildResult(
  mode: AverageMode,
  meta: BuildMeta,
  avgPayload: AveragePayload,
  spatial: { cols: number; rows: number; cells: SpatialCell[] } | null
): AnalysisResult {
  const { average } = avgPayload;
  const hex = toHex(average);
  const hsl = rgbToHsl(average);

  const result: AnalysisResult = {
    mode,
    file: {
      name: meta.name,
      type: meta.type,
      sizeBytes: meta.size,
    },
    image: {
      width: meta.width,
      height: meta.height,
      pixelCount: meta.width * meta.height,
    },
    sampling: {
      method:
        mode === "spatial"
          ? "full-resolution-grid-mean-rgb"
          : "full-resolution-mean-rgb",
      quality: "highest",
      sampleWidth: meta.sampleWidth,
      sampleHeight: meta.sampleHeight,
      scale: meta.scale,
      sampledPixels: meta.sampleWidth * meta.sampleHeight,
      opaquePixels: avgPayload.opaquePixels,
      alphaWeight: avgPayload.alphaWeight,
    },
    calculation: {
      formula: "avg(channel) = sum(channel * alpha) / sum(alpha)",
      channels: ["r", "g", "b"],
    },
    average: {
      rgb: average,
      hex,
      hsl,
    },
  };

  if (spatial) {
    result.spatial = {
      cols: spatial.cols,
      rows: spatial.rows,
      cellCount: spatial.cells.length,
      cells: spatial.cells,
    };
  }

  return result;
}

export function analyzeImageFile(
  image: HTMLImageElement,
  file: File,
  mode: AverageMode,
  gridSize: number
): AnalysisResult {
  const { width, height, scale } = resolveSampleSize(
    image.naturalWidth,
    image.naturalHeight
  );

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Could not create canvas context");
  }

  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(image, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height);
  const avgPayload = averageFromImageData(data);

  const cols = gridSize;
  const rows = cols;
  const spatial =
    mode === "spatial"
      ? {
          cols,
          rows,
          cells: spatialAverages(data, width, height, cols, rows),
        }
      : null;

  return buildResult(
    mode,
    {
      name: file.name,
      type: file.type,
      size: file.size,
      width: image.naturalWidth,
      height: image.naturalHeight,
      sampleWidth: width,
      sampleHeight: height,
      scale: Math.round(scale * 10000) / 10000,
    },
    avgPayload,
    spatial
  );
}
