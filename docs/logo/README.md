# Logo

**μeancolors.** μ ("mu") is the statistics symbol for the *mean*, so it stands in for the m.

- The wordmark is one ink color (`#141414`).
- The μ is the Fraunces Black glyph, sized so its top meets the x-height of the letters.
- "eancolors" is set in Bricolage Grotesque ExtraBold (opsz 96), tracked tight, with "c" set right against "n" so it reads as one word.
- The touch icon and the mobile header use the solid μ alone. The browser favicon is the same μ in paper on an ink tile, so it reads on light and dark tabs.
- Both fonts are used only here and are outlined to SVG paths, so no font file is loaded. The app UI uses Figtree.

| File | What it is |
|---|---|
| `public/logo.svg` | The wordmark. Used in the header, the footer, exported images and the share preview |
| `public/mark.svg` | The solid μ. Used in the mobile header, the manifest and the touch icon |
| `public/favicon.svg`, `public/favicon.ico` | The μ on an ink tile, for browser tabs |

If you replace either file, update `LOCKUP_RATIO` and `LOCKUP_BASELINE` in `src/config.ts` from the new `logo.svg` viewBox, and regenerate `public/og.png` and `public/apple-touch-icon.png`.

## Round 4 (current)

`build.py` outlines the glyphs (`pip install fonttools brotli`). `solid_lockup()` builds the one-color lockup; the shipped version swaps the m for the μ and sets 'eancolors' with no word space.

`round-4/` holds the shipped `lockup.svg` and `mark.svg`. It also has `mark-outlined.svg`, the white μ with a black outline and solid shadow that led here, and `directions.png`, the spacing study.

## Round 3: one grotesk

`round-3/directions.png` compares the variants: **A** (shipped briefly) has an outline and a solid shadow, B a hairline and smaller shadow, C a smaller μ, and D no shadow.

`round-3/build.py` regenerates them. It needs `pip install fonttools brotli shapely`. Make a static instance first:

```py
from fontTools.ttLib import TTFont; from fontTools.varLib import instancer
f = instancer.instantiateVariableFont(TTFont("bricolage-grotesque-latin-standard-normal.woff2"), {"opsz": 96, "wght": 800, "wdth": 100})
f.flavor = None; f.save("brico-96-800.ttf")
```

Then `python3 round-3/build.py brico-96-800.ttf out a mu_round=0 mu_inner=0 word_round=0.012 tracking=-0.4 stroke_r=0.045 shadow_r=0.065`.
The variable font comes from `@fontsource-variable/bricolage-grotesque`.

To switch:
1. Copy a `-mark.svg` over `public/mark.svg` and its `-lockup.svg` over `public/logo.svg`.
2. Update `LOCKUP_RATIO` and `LOCKUP_BASELINE` in `src/config.ts` from the new lockup's viewBox.
3. Regenerate `public/og.png` and `public/apple-touch-icon.png`.

## Round 2: μ out of the box

`round-2/directions.png` compares the candidates. Each one has a `-mark.svg` and a `-lockup.svg`.

| Typeface | Feel |
|---|---|
| Fraunces 900 (shipped briefly) | Soft, chunky serif, like a printed color guide |
| Bricolage Grotesque 800 | Quirky modern grotesk |
| Bagel Fat One | Bubbly and round |
| Gloock | High-contrast fashion serif |
| Dela Gothic One | Heavy poster grotesk |

`round-2/build.py` regenerates them with fontTools (`pip install fonttools brotli`) from a font file, for example one from `@fontsource/fraunces`. Stroke and shadow scale with the μ size.

## Earlier

- `round-1/`: μ on chips and circles. Direction A (Chip μ) shipped briefly.
- `original-mu.svg`: the very first mark.

Typefaces are under the SIL Open Font License.
