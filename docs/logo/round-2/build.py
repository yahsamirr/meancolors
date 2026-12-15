import sys, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

def run_path(font, text, size, x0=0, y0=0, tracking=0):
    """Outline `text` at `size` px; baseline at y0. Returns (d, advance_px, bounds)."""
    gs = font.getGlyphSet(); cmap = font.getBestCmap(); upm = font['head'].unitsPerEm
    s = size / upm
    svg = SVGPathPen(gs); bp = BoundsPen(gs)
    x = x0
    kern = None
    for ch in text:
        g = cmap[ord(ch)]
        t = (s, 0, 0, -s, x, y0)
        gs[g].draw(TransformPen(svg, t)); gs[g].draw(TransformPen(bp, t))
        x += gs[g].width * s + tracking
    return svg.getCommands(), x - x0 - tracking, bp.bounds

INK = "#1d1b20"
def mark_layers(d, stroke, dx, dy):
    return (f'<path d="{d}" transform="translate({dx} {dy})" fill="{INK}" stroke="{INK}" stroke-width="{stroke}" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="#ffffff" stroke="{INK}" stroke-width="{stroke}" stroke-linejoin="round" paint-order="stroke"/>')

def build(fontfile, mu_size=100, word_size=None, word_font=None, tracking=0):
    f = TTFont(fontfile)
    wf = TTFont(word_font) if word_font else f
    stroke = mu_size * 0.085; dx = dy = mu_size * 0.075
    d, adv, (x0, y0, x1, y1) = run_path(f, "µ", mu_size, 0, 0)
    pad = stroke / 2
    # square favicon: fit glyph+stroke+shadow into a box
    bx0, by0, bx1, by1 = x0 - pad, y0 - pad, x1 + pad + dx, y1 + pad + dy
    w, h = bx1 - bx0, by1 - by0; side = max(w, h) * 1.06
    cx, cy = (bx0 + bx1) / 2, (by0 + by1) / 2
    mark = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{cx-side/2:.1f} {cy-side/2:.1f} {side:.1f} {side:.1f}">'
            + mark_layers(d, stroke, dx, dy) + '</svg>')
    # lockup: μ + wordmark, baseline shared
    ws = word_size or mu_size * 0.62
    gap = mu_size * 0.16
    wd, wadv, (wx0, wy0, wx1, wy1) = run_path(wf, "Mean Colors", ws, bx1 + gap, 0, tracking)
    lx0 = bx0; lx1 = max(bx1, wx1) + 2
    ly0 = min(by0, wy0) - 2; ly1 = max(by1, wy1) + 2
    lock = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{lx0:.1f} {ly0:.1f} {lx1-lx0:.1f} {ly1-ly0:.1f}">'
            + mark_layers(d, stroke, dx, dy) + f'<path d="{wd}" fill="{INK}"/></svg>')
    return mark, lock

if __name__ == "__main__":
    out = sys.argv[1]; specs = json.loads(sys.argv[2])
    for name, spec in specs.items():
        m, l = build(**spec)
        open(f"{out}/{name}-mark.svg", "w").write(m); open(f"{out}/{name}-lockup.svg", "w").write(l)
