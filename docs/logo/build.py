"""Mean Colors logo, monotone.
μ: Fraunces Black glyph, drawn as an outline plus a solid offset shadow, white inside: ink and paper
only, no accent color. Wordmark: 'mean colors' in Bricolage Grotesque (opsz 96),
lowercase, tracked tight with a narrow word space so it reads as one unit.
Usage: python3 build.py <fraunces.woff2> <bricolage.ttf> <outdir> [key=value ...]"""
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

INK = "#141414"
num = lambda v: f"{v:.2f}".rstrip("0").rstrip(".")

def run(font, text, size, x0=0.0, tracking=0.0, space=1.0):
    gs = font.getGlyphSet(); cmap = font.getBestCmap(); s = size / font['head'].unitsPerEm
    pen = SVGPathPen(gs, ntos=num); bp = BoundsPen(gs); x = x0
    for ch in text:
        g = cmap[ord(ch)]; t = (s, 0, 0, -s, x, 0)
        gs[g].draw(TransformPen(pen, t)); gs[g].draw(TransformPen(bp, t))
        x += gs[g].width * s * (space if ch == " " else 1) + tracking
    return pen.getCommands(), bp.bounds

def mu_svg(d, stroke, off, uid):
    a = f'stroke="{INK}" stroke-width="{num(stroke)}" stroke-linejoin="round"'
    return (f'<path d="{d}" transform="translate({num(off)} {num(off)})" fill="{INK}" {a}/>'
            f'<path d="{d}" fill="#fff" {a} paint-order="stroke"/>')

def build(fr, br, mu=100.0, stroke_r=0.085, shadow_r=0.075, word_r=0.56, track_r=-0.045, space=0.42, gap_r=0.1):
    d, (x0, y0, x1, y1) = run(fr, "µ", mu)
    stroke = mu * stroke_r; off = mu * shadow_r; p = stroke / 2
    bx0, by0, bx1, by1 = x0 - p, y0 - p, x1 + p + off, y1 + p + off
    side = max(bx1 - bx0, by1 - by0) * 1.08; cx, cy = (bx0 + bx1) / 2, (by0 + by1) / 2
    mark = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{cx-side/2:.1f} {cy-side/2:.1f} {side:.1f} {side:.1f}">'
            + mu_svg(d, stroke, off, "mc-mu") + '</svg>')
    ws = mu * word_r
    wd, (wx0, wy0, wx1, wy1) = run(br, "mean colors", ws, bx1 + mu * gap_r, ws * track_r, space)
    lx0, lx1 = bx0 - 1, wx1 + 1; ly0, ly1 = min(by0, wy0) - 1, max(by1, wy1) + 1
    lock = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{lx0:.1f} {ly0:.1f} {lx1-lx0:.1f} {ly1-ly0:.1f}">'
            + mu_svg(d, stroke, off, "mc-lu") + f'<path d="{wd}" fill="{INK}"/></svg>')
    return mark, lock, (lx1 - lx0, ly1 - ly0, -ly0)

if __name__ == "__main__":
    fr, br, out = TTFont(sys.argv[1]), TTFont(sys.argv[2]), sys.argv[3]
    kw = {k: float(v) for k, v in (a.split("=") for a in sys.argv[4:] if "=" in a)}
    name = next((a for a in sys.argv[4:] if "=" not in a), "logo")
    m, l, (w, h, base) = build(fr, br, **kw)
    open(f"{out}/{name}-mark.svg", "w").write(m); open(f"{out}/{name}-lockup.svg", "w").write(l)
    print(name, f"w={w:.1f} h={h:.1f} base={base:.1f}")

def solid_lockup(fr, br, word=60.0, track_r=-0.035, space=0.6, mu_gap=None):
    """One-color lockup: solid μ sized so its top meets the top of the 'm'."""
    _, (_, my0, _, _) = run(br, "m", word)                  # my0 = -x-height (y down)
    _, (_, uy0, _, _) = run(fr, "µ", 1000)
    mu = 1000 * my0 / uy0
    d, (x0, y0, x1, y1) = run(fr, "µ", mu, -0.0)
    gs = br.getGlyphSet(); sp = gs[br.getBestCmap()[32]].width * word / br['head'].unitsPerEm
    gap = sp * (space if mu_gap is None else mu_gap) + word * track_r
    wd, (wx0, wy0, wx1, wy1) = run(br, "mean colors", word, x1 + gap, word * track_r, space)
    lx0, lx1 = x0 - 1, wx1 + 1; ly0, ly1 = min(y0, wy0) - 1, max(y1, wy1) + 1
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{lx0:.1f} {ly0:.1f} {lx1-lx0:.1f} {ly1-ly0:.1f}">'
           f'<path d="{d}" fill="{INK}"/><path d="{wd}" fill="{INK}"/></svg>')
    return svg, (lx1 - lx0, ly1 - ly0, -ly0)
