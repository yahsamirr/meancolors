import { describe, expect, it } from "vitest";
import { decodePaletteHash, encodePaletteHash, isPaletteHash } from "../share";
import { MAX_SWATCHES } from "../limits";

describe("palette links", () => {
  it("round-trips colors and names through the fragment", () => {
    const hash = encodePaletteHash([
      { hex: "#804867", name: "Sunset" },
      { hex: "#5AACB3", name: "Lagoon. Café ~ 1" },
      { hex: "#7e9a71", name: null },
    ]);
    expect(isPaletteHash(hash)).toBe(true);
    const out = decodePaletteHash(hash);
    expect(out.map((c) => [c.hex, c.name])).toEqual([
      ["#804867", "Sunset"],
      ["#5aacb3", "Lagoon. Café ~ 1"],
      ["#7e9a71", null],
    ]);
    expect(out[0].rgb).toEqual({ r: 128, g: 72, b: 103 });
  });

  it("skips garbage instead of throwing", () => {
    expect(decodePaletteHash("#/p/nothex~123456.%E0%A4%A~<script>")).toHaveLength(1);
    expect(decodePaletteHash("#/swatches")).toEqual([]);
  });

  it("caps the number of swatches", () => {
    const many = Array.from({ length: MAX_SWATCHES + 10 }, () => ({ hex: "#000000", name: null }));
    expect(decodePaletteHash(encodePaletteHash(many))).toHaveLength(MAX_SWATCHES);
  });
});
