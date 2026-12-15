import { describe, expect, it } from "vitest";
import { averageFromImageData, resolveSampleSize, spatialAverages } from "../average";

const px = (...rgba: number[][]) => new Uint8ClampedArray(rgba.flat());

describe("averageFromImageData", () => {
  it("averages every opaque pixel", () => {
    const r = averageFromImageData(px([255, 0, 0, 255], [0, 0, 255, 255]));
    expect(r.average).toEqual({ r: 128, g: 0, b: 128 });
    expect(r.opaquePixels).toBe(2);
  });

  it("weights by alpha and skips fully transparent pixels", () => {
    const r = averageFromImageData(
      px([255, 255, 255, 255], [0, 0, 0, 85], [10, 200, 30, 0])
    );
    // white with weight 1, black with weight 1/3 → 0.75 * 255
    expect(r.average).toEqual({ r: 191, g: 191, b: 191 });
    expect(r.opaquePixels).toBe(2);
  });

  it("returns black with zero weight for a fully transparent image", () => {
    const r = averageFromImageData(px([9, 9, 9, 0]));
    expect(r).toEqual({ average: { r: 0, g: 0, b: 0 }, opaquePixels: 0, alphaWeight: 0 });
  });
});

describe("spatialAverages", () => {
  it("splits the image into row-major cells", () => {
    // 2×2 image: red, green / blue, white
    const data = px([255, 0, 0, 255], [0, 255, 0, 255], [0, 0, 255, 255], [255, 255, 255, 255]);
    const cells = spatialAverages(data, 2, 2, 2, 2);
    expect(cells.map((c) => c.average.hex)).toEqual(["#ff0000", "#00ff00", "#0000ff", "#ffffff"]);
    expect(cells[3]).toMatchObject({ row: 1, col: 1, bounds: { x0: 1, y0: 1, x1: 2, y1: 2 } });
  });

  it("covers every pixel exactly once when the grid does not divide evenly", () => {
    const w = 7;
    const h = 5;
    const data = new Uint8ClampedArray(w * h * 4).fill(255);
    const cells = spatialAverages(data, w, h, 3, 2);
    expect(cells.reduce((n, c) => n + c.opaquePixels, 0)).toBe(w * h);
  });
});

describe("resolveSampleSize", () => {
  it("keeps full resolution", () => {
    expect(resolveSampleSize(1200, 800)).toEqual({ width: 1200, height: 800, scale: 1 });
  });

  it("rejects invalid or oversized images", () => {
    expect(() => resolveSampleSize(0, 10)).toThrow();
    expect(() => resolveSampleSize(Number.NaN, 10)).toThrow();
    expect(() => resolveSampleSize(9000, 10)).toThrow();
  });
});
