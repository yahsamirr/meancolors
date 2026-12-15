import { describe, expect, it } from "vitest";
import { chipCode, clampColorName, hexToRgb, inkOn, rgbToHsl, toHex } from "../color";

describe("hex conversion", () => {
  it("round-trips rgb ↔ hex", () => {
    expect(toHex({ r: 149, g: 89, b: 108 })).toBe("#95596c");
    expect(hexToRgb("#95596c")).toEqual({ r: 149, g: 89, b: 108 });
  });

  it("rejects malformed hex", () => {
    expect(hexToRgb("zzzzzz")).toBeNull();
    expect(hexToRgb("#12345")).toBeNull();
  });
});

describe("rgbToHsl", () => {
  it("converts primaries and greys", () => {
    expect(rgbToHsl({ r: 255, g: 0, b: 0 })).toMatchObject({ h: 0, s: 100, l: 50 });
    expect(rgbToHsl({ r: 128, g: 128, b: 128 })).toMatchObject({ s: 0 });
  });
});

describe("chip helpers", () => {
  it("formats the chip code", () => {
    expect(chipCode("#5aacb3")).toBe("MC 5AAC-B3");
  });

  it("picks readable ink", () => {
    expect(inkOn({ r: 255, g: 255, b: 255 })).not.toBe("#ffffff");
    expect(inkOn({ r: 0, g: 0, b: 0 })).toBe("#ffffff");
  });

  it("clamps long names", () => {
    expect(clampColorName("x".repeat(100)).length).toBeLessThanOrEqual(22);
  });
});
