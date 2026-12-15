import { describe, expect, it } from "vitest";
import { decodePaletteHash, encodePaletteHash, isPaletteHash, paletteToCss } from "../share";
import { hexToRgb, rgbToHsl } from "../color";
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

describe("paletteToCss", () => {
  const swatch = (hex: string, name: string | null) => {
    const rgb = hexToRgb(hex)!;
    return { id: hex, hex, rgb, hsl: rgbToHsl(rgb), note: "", name, sourceFile: null, addedAt: "" };
  };

  it("names variables after swatches and adds rgb channels", () => {
    expect(paletteToCss([swatch("#804867", "Muted Rose")])).toBe(
      ":root {\n  --muted-rose: #804867;\n  --muted-rose-rgb: 128 72 103;\n}\n"
    );
  });

  it("keeps names unique, even against names that end in numbers", () => {
    const css = paletteToCss([
      swatch("#111111", "Rose"),
      swatch("#222222", "Rose 2"),
      swatch("#333333", "Rose"),
    ]);
    const names = [...css.matchAll(/--([a-z0-9-]+):/g)].map((m) => m[1]).filter((n) => !n.endsWith("-rgb"));
    expect(names).toEqual(["rose", "rose-2", "rose-3"]);
  });
});
