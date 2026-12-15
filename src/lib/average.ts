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

  // Integer weights (alpha 0–255) keep every sum exact, so the result never
  // depends on the order pixels are added. Same ratio as using alpha / 255.
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a === 0) continue;
    r += data[i] * a;
    g += data[i + 1] * a;
    b += data[i + 2] * a;
    aSum += a;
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
    alphaWeight: Math.round((aSum / 255) * 1000) / 1000,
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
          r += data[i] * a;
          g += data[i + 1] * a;
          b += data[i + 2] * a;
          aSum += a;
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

/** Largest grid the UI offers; the index below covers every size up to it. */
export const MAX_GRID = 32;

/**
 * Pre-computed sums that answer any grid size from 1×1 to MAX_GRID×MAX_GRID
 * without touching the pixels again.
 *
 * Every grid size n puts cell edges at floor(k·width/n). Collect the edges of
 * all sizes, and they cut the image into small "blocks" that never straddle a
 * cell edge of any size. One pass over the pixels sums each block (alpha-
 * weighted r, g, b, total alpha, opaque count), and a 2D prefix sum over the
 * blocks then gives any cell's totals with four lookups. The sums are whole
 * numbers, so the result is identical to spatialAverages(), not just close.
 */
export type GridIndex = {
  width: number;
  height: number;
  /** Prefix sums, (blockRows + 1) × (blockCols + 1) × 5 channels. */
  sums: Float64Array;
  stride: number;
  /** Maps an x (or y) cell edge to its prefix-sum column (or row). */
  xEdge: Int32Array;
  yEdge: Int32Array;
};

const CHANNELS = 5; // r·a, g·a, b·a, a, opaque count (a = 0–255, so sums stay exact integers)

function edgesFor(length: number, maxGrid: number) {
  const edges = new Set<number>();
  for (let n = 1; n <= maxGrid; n += 1) {
    for (let k = 0; k <= n; k += 1) edges.add(Math.floor((k * length) / n));
  }
  const sorted = [...edges].sort((a, b) => a - b);
  // block[x] = which block pixel column x falls in; edge[e] = prefix index of edge e.
  const block = new Int32Array(length);
  const edge = new Int32Array(length + 1).fill(-1);
  for (let i = 0; i < sorted.length; i += 1) {
    edge[sorted[i]] = i;
    if (i < sorted.length - 1) block.fill(i, sorted[i], sorted[i + 1]);
  }
  return { block, edge, count: sorted.length - 1 };
}

export function buildGridIndex(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  maxGrid = MAX_GRID
): GridIndex {
  const xs = edgesFor(width, maxGrid);
  const ys = edgesFor(height, maxGrid);
  const stride = (xs.count + 1) * CHANNELS;
  const sums = new Float64Array((ys.count + 1) * stride);

  // 1. Sum each block, stored at (row + 1, col + 1) to leave room for the prefix.
  for (let y = 0; y < height; y += 1) {
    const rowBase = (ys.block[y] + 1) * stride;
    let i = y * width * 4;
    for (let x = 0; x < width; x += 1, i += 4) {
      const a = data[i + 3];
      if (a === 0) continue;
      const o = rowBase + (xs.block[x] + 1) * CHANNELS;
      sums[o] += data[i] * a;
      sums[o + 1] += data[i + 1] * a;
      sums[o + 2] += data[i + 2] * a;
      sums[o + 3] += a;
      sums[o + 4] += 1;
    }
  }

  // 2. 2D prefix sums: sums[r][c] = total of all blocks above and left of (r, c).
  for (let r = 1; r <= ys.count; r += 1) {
    for (let c = 1; c <= xs.count; c += 1) {
      const o = r * stride + c * CHANNELS;
      const up = o - stride;
      const left = o - CHANNELS;
      const diag = up - CHANNELS;
      for (let ch = 0; ch < CHANNELS; ch += 1) {
        sums[o + ch] += sums[up + ch] + sums[left + ch] - sums[diag + ch];
      }
    }
  }

  return { width, height, sums, stride, xEdge: xs.edge, yEdge: ys.edge };
}

/** Grid means from the index. Matches spatialAverages() for any size ≤ maxGrid. */
export function spatialAveragesFromIndex(index: GridIndex, cols: number, rows: number): SpatialCell[] {
  const { width, height, sums, stride, xEdge, yEdge } = index;
  const cells: SpatialCell[] = [];
  const total = new Float64Array(CHANNELS);

  for (let row = 0; row < rows; row += 1) {
    const y0 = Math.floor((row * height) / rows);
    const y1 = Math.floor(((row + 1) * height) / rows);
    const r0 = yEdge[y0] * stride;
    const r1 = yEdge[y1] * stride;

    for (let col = 0; col < cols; col += 1) {
      const x0 = Math.floor((col * width) / cols);
      const x1 = Math.floor(((col + 1) * width) / cols);
      const c0 = xEdge[x0] * CHANNELS;
      const c1 = xEdge[x1] * CHANNELS;
      if (r0 < 0 || r1 < 0 || c0 < 0 || c1 < 0) {
        throw new Error(`Grid ${cols}×${rows} is larger than the index supports`);
      }
      for (let ch = 0; ch < CHANNELS; ch += 1) {
        total[ch] = sums[r1 + c1 + ch] - sums[r0 + c1 + ch] - sums[r1 + c0 + ch] + sums[r0 + c0 + ch];
      }

      const aSum = total[3];
      const counted = Math.round(total[4]);
      const average =
        counted === 0 || aSum <= 0
          ? { r: 0, g: 0, b: 0 }
          : {
              r: clampByte(total[0] / aSum),
              g: clampByte(total[1] / aSum),
              b: clampByte(total[2] / aSum),
            };

      cells.push({
        row,
        col,
        bounds: { x0, y0, x1, y1 },
        opaquePixels: counted,
        average: { rgb: average, hex: toHex(average), hsl: rgbToHsl(average) },
      });
    }
  }

  return cells;
}

/** Everything read from a photo once, so changing mode or grid size is instant. */
export type PreparedImage = {
  meta: BuildMeta;
  average: AveragePayload;
  index: GridIndex;
};

/** Decode the photo once: one canvas read, one pass for the mean, one for the index. */
export function prepareImage(image: HTMLImageElement, file: File): PreparedImage {
  const { width, height, scale } = resolveSampleSize(image.naturalWidth, image.naturalHeight);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Could not create canvas context");
  }
  ctx.drawImage(image, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height);

  return {
    meta: {
      name: file.name,
      type: file.type,
      size: file.size,
      width: image.naturalWidth,
      height: image.naturalHeight,
      sampleWidth: width,
      sampleHeight: height,
      scale: Math.round(scale * 10000) / 10000,
    },
    average: averageFromImageData(data),
    index: buildGridIndex(data, width, height),
  };
}

/** Build the result for a mode and grid size from a prepared image. Cheap. */
export function resultFor(prepared: PreparedImage, mode: AverageMode, gridSize: number): AnalysisResult {
  const spatial =
    mode === "spatial"
      ? {
          cols: gridSize,
          rows: gridSize,
          cells: spatialAveragesFromIndex(prepared.index, gridSize, gridSize),
        }
      : null;
  return buildResult(mode, prepared.meta, prepared.average, spatial);
}
