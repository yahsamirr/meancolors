"""Mean Colors logo: μ + wordmark from Bricolage Grotesque, outlined to SVG with rounded corners.
Corners are rounded geometrically: shrink→grow (convex) and grow→shrink (concave) with round joins.
Usage: python3 build2.py <font.woff2> <outdir> <name> [key=value ...]"""
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from shapely.geometry import Polygon, MultiPolygon
from shapely.ops import unary_union

INK = "#1d1b20"

class FlatPen(BasePen):
    def __init__(self, gs, steps=16):
        super().__init__(gs); self.contours = []; self.cur = []; self.steps = steps
    def _moveTo(self, p): self.cur = [p]
    def _lineTo(self, p): self.cur.append(p)
    def _curveToOne(self, p1, p2, p3):
        p0 = self.cur[-1]
        for i in range(1, self.steps + 1):
            t = i / self.steps; u = 1 - t
            self.cur.append((u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0],
                             u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1]))
    def _closePath(self):
        if len(self.cur) > 2: self.contours.append(self.cur)
        self.cur = []
    _endPath = _closePath

def text_shape(font, text, size, x0=0.0, tracking=0.0):
    gs = font.getGlyphSet(); cmap = font.getBestCmap(); s = size / font['head'].unitsPerEm
    shapes = []; x = x0
    for ch in text:
        g = cmap[ord(ch)]; pen = FlatPen(gs); gs[g].draw(pen)
        # nonzero winding: outer contours share one direction, counters the other
        cw, ccw = [], []
        for c in pen.contours:
            pts = [(x + px * s, -py * s) for px, py in c]
            area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))
            (cw if area > 0 else ccw).append(Polygon(pts).buffer(0))
        if not cw and not ccw: x += gs[g].width * s + tracking; continue
        outer, inner = (cw, ccw) if sum(p.area for p in cw) >= sum(p.area for p in ccw) else (ccw, cw)
        geom = unary_union(outer)
        if inner: geom = geom.difference(unary_union(inner))
        shapes.append(geom)
        x += gs[g].width * s + tracking
    return unary_union(shapes)

def soften(g, r, inner=None):
    k = dict(join_style=1, quad_segs=8)
    if r > 0: g = g.buffer(-r, **k).buffer(r, **k)          # round outer corners
    ri = r * 0.6 if inner is None else inner
    if ri > 0: g = g.buffer(ri, **k).buffer(-ri, **k)       # round inner corners, close ink traps
    return g

def to_d(g):
    g = g.simplify(0.04, preserve_topology=True)
    polys = g.geoms if isinstance(g, MultiPolygon) else [g]
    out = []
    for p in polys:
        for ring in [p.exterior, *p.interiors]:
            pts = list(ring.coords)[:-1]
            out.append("M" + "L".join(f"{a:.2f} {b:.2f}" for a, b in pts) + "Z")
    return "".join(out)

def mu_shape(font, size):
    """μ built from the font's own 'u': its left stem extended down to the 'p' descender."""
    from shapely.geometry import box, LineString
    u = text_shape(font, "u", size)
    x0, y0, x1, y1 = u.bounds
    mid = LineString([(x0 - 1, (y0 + y1) / 2), (x1 + 1, (y0 + y1) / 2)]).intersection(u)
    spans = sorted((list(mid.geoms) if hasattr(mid, "geoms") else [mid]), key=lambda l: l.bounds[0])
    sx0, _, sx1, _ = spans[0].bounds          # left stem
    desc = text_shape(font, "p", size).bounds[3]
    return unary_union([u, box(sx0, (y0 + y1) / 2, sx1, desc)])

def word_path(font, text, size, x0, tracking):
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    gs = font.getGlyphSet(); cmap = font.getBestCmap(); s = size / font['head'].unitsPerEm
    pen = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip(".")); x = x0
    for ch in text:
        g = cmap[ord(ch)]; gs[g].draw(TransformPen(pen, (s, 0, 0, -s, x, 0)))
        x += gs[g].width * s + tracking
    return pen.getCommands()

def build(fontfile, word=62.0, mu_scale=1.3, stroke_r=0.045, shadow_r=0.07, mu_round=0.05,
          mu_inner=0.09, mu_from_u=0.0, word_round=0.025, tracking=-1.2, gap=0.2):
    f = TTFont(fontfile); mu = word * mu_scale
    g = soften(text_shape(f, "µ", mu), mu * mu_round)
    stroke = mu * stroke_r; off = mu * shadow_r; d = to_d(g)
    x0, y0, x1, y1 = g.bounds; p = stroke / 2
    bx0, by0, bx1, by1 = x0 - p, y0 - p, x1 + p + off, y1 + p + off
    a = f'stroke="{INK}" stroke-width="{stroke:.2f}" stroke-linejoin="round"'
    layers = (f'<path d="{d}" transform="translate({off:.2f} {off:.2f})" fill="{INK}" {a}/>' if off else '') \
             + f'<path d="{d}" fill="#fff" {a}/>'
    side = max(bx1 - bx0, by1 - by0) * 1.1; cx, cy = (bx0 + bx1) / 2, (by0 + by1) / 2
    mark = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{cx-side/2:.1f} {cy-side/2:.1f} {side:.1f} {side:.1f}">{layers}</svg>'
    wx = bx1 + word * gap
    w = text_shape(f, "Mean Colors", word, wx, tracking)   # bounds only
    wr = word * word_round
    wx0, wy0, wx1, wy1 = w.bounds; m = 1 + wr / 2
    lx0, lx1 = bx0 - 1, wx1 + m; ly0, ly1 = min(by0, wy0 - m), max(by1, wy1 + m)
    wsoft = f' stroke="{INK}" stroke-width="{wr:.2f}" stroke-linejoin="round"' if wr else ''
    lock = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{lx0:.1f} {ly0:.1f} {lx1-lx0:.1f} {ly1-ly0:.1f}">'
            f'{layers}<path d="{word_path(f, "Mean Colors", word, wx, tracking)}" fill="{INK}"{wsoft}/></svg>')
    return mark, lock, (lx1 - lx0) / (ly1 - ly0), -ly0 / (ly1 - ly0)

if __name__ == "__main__":
    font, out, name = sys.argv[1:4]
    kw = {k: float(v) for k, v in (a.split("=") for a in sys.argv[4:])}
    m, l, ratio, base = build(font, **kw)
    open(f"{out}/{name}-mark.svg", "w").write(m); open(f"{out}/{name}-lockup.svg", "w").write(l)
    print(name, f"ratio={ratio:.4f} baseline={base:.4f}")
