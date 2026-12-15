"""Flaches auf dem Boden: Pools, Sportplaetze, Parkbuchten, Markierungen. Zeichnet in ein Fensterbild (numpy RGB)."""
import math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import frame as F, scene as S, noise as N, pal as P, features


def _mask(pts, px0, py0, w, h):
    im = Image.new("L", (w, h), 0)
    ImageDraw.Draw(im).polygon([(x - px0, y - py0) for x, y in pts], fill=1)
    return np.asarray(im).astype(bool)


def _hit(pts, px0, py0, w, h, m=30):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    return not (max(xs) < px0 - m or max(ys) < py0 - m or min(xs) > px0 + w + m or min(ys) > py0 + h + m)


def pools(rgb, px0, py0):
    h, w = rgb.shape[:2]
    M = 60
    for pl in S.pools():
        pts = [F.m2px(*p) for p in pl["m"]]
        if not _hit(pts, px0, py0, w, h, M): continue
        mk = _mask(pts, px0 - M, py0 - M, w + 2 * M, h + 2 * M)
        X, Y = np.meshgrid(np.arange(px0 - M, px0 + w + M), np.arange(py0 - M, py0 + h + M))
        de = ndi.distance_transform_edt(mk)
        do = ndi.distance_transform_edt(~mk)
        out = np.zeros(mk.shape + (3,), np.uint8); a = np.zeros(mk.shape, bool)
        ring = ~mk & (do <= 6)
        out[ring] = P.OC; a |= ring
        out[ring & ((X + Y) % 9 == 0)] = P.WH2
        out[~mk & (do > 5) & (do <= 6)] = P.P3
        v = N.fbm(X, Y, 34, 201); v2 = N.fbm(X + 500, Y, 34, 202)
        v = N.fbm(X, Y, 52, 201, 2); v2 = N.fbm(X + 500, Y, 52, 202, 2)
        net = (np.abs(v - 0.5) < 0.014) | (np.abs(v2 - 0.5) < 0.012)
        out[mk] = P.O2; a |= mk
        out[mk & (de > 34)] = P.O3
        out[mk & (de > 34) & (de < 37) & ((X + Y) % 2 == 0)] = P.O2
        out[mk & (de < 9)] = P.O1
        out[mk & net & (de > 4)] = P.O1
        out[mk & net & (de > 4) & (de < 34) & (N.hash2(X, Y, 203) < 0.25)] = P.O0
        out[mk & (N.hash2(X // 3, Y // 2, 204) < 0.004) & (de > 6)] = P.O0
        out[mk & (de <= 1.5)] = P.O4
        bw = features.POOLS.get(pl["id"], {}).get("beach", 0) * F.PPM
        if bw:      # Strandeinstieg: Sandring, kariertes Flachwasser, innerer Sitzring
            dd = de + (N.value(X, Y, 16, 205) - 0.5) * 5
            sh = mk & (dd < bw * 1.9)
            chk = ((X // 9) + (Y // 9)) % 2 == 0
            out[sh] = (196, 226, 226)
            out[sh & chk] = (168, 206, 212)
            out[mk & (dd < bw)] = P.Y1
            out[mk & (dd < bw) & (N.hash2(X, Y, 206) < 0.08)] = P.Y2
            out[mk & (dd >= bw) & (dd < bw + 3)] = P.O0
            ringb = mk & (de > bw * 1.9) & (de < bw * 1.9 + 4)
            out[ringb] = P.O1
            out[mk & (de <= 1.5)] = P.P3
        sub = (slice(M, M + h), slice(M, M + w))
        aa = a[sub]
        rgb[aa] = out[sub][aa]


def _rect_axes(pts):
    """Laengsachse eines (ungefaehren) Rechtecks: Mittelpunkt, Einheitsvektoren lang/quer, halbe Laengen."""
    q = pts[:-1] if pts[0] == pts[-1] else pts
    cx = sum(p[0] for p in q) / len(q); cy = sum(p[1] for p in q) / len(q)
    best = None
    for i in range(len(q)):
        a, b = q[i], q[(i + 1) % len(q)]
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if best is None or L > best[0]: best = (L, (b[0] - a[0]) / L, (b[1] - a[1]) / L)
    ux, uy = best[1], best[2]; vx, vy = -uy, ux
    hu = max(abs((p[0] - cx) * ux + (p[1] - cy) * uy) for p in q); hv = max(abs((p[0] - cx) * vx + (p[1] - cy) * vy) for p in q)
    return cx, cy, ux, uy, vx, vy, hu, hv


def pitch(d, kind, pts, px0, py0):
    """Sportplatz in lokalen Metern zeichnen (d = ImageDraw aufs Fenster)."""
    cx, cy, ux, uy, vx, vy, hu, hv = _rect_axes(pts)
    def T(a, b):       # lokale Meter (laengs, quer) -> Fensterpixel
        x, y = F.m2px(cx + a * ux + b * vx, cy + a * uy + b * vy)
        return x - px0, y - py0
    def rect(a0, b0, a1, b1, fill=None, outline=None, width=2):
        q = [T(a0, b0), T(a1, b0), T(a1, b1), T(a0, b1)]
        if fill: d.polygon(q, fill=fill)
        if outline: d.line(q + [q[0]], fill=outline, width=width)
    def line(a0, b0, a1, b1, c=P.LINE, width=2):
        d.line([T(a0, b0), T(a1, b1)], fill=c, width=width)
    GREEN, GREEN2 = (63, 154, 98), (52, 136, 86)
    CLAY, CLAY2 = (201, 104, 74), (178, 88, 62)
    BLUE = (74, 128, 196)
    if kind == "tennis":
        rect(-hu, -hv, hu, hv, fill=GREEN, outline=P.INK, width=2)
        L, Wd, Ws = 11.885, 5.485, 4.115
        rect(-L, -Wd, L, Wd, fill=CLAY)
        rect(-L, -Wd, L, Wd, outline=P.LINE)
        line(-L, -Ws, L, -Ws); line(-L, Ws, L, Ws)
        line(-6.4, -Ws, -6.4, Ws); line(6.4, -Ws, 6.4, Ws); line(-6.4, 0, 6.4, 0)
        line(0, -Wd - 0.9, 0, Wd + 0.9, c=P.INK, width=3)
        line(0, -Wd - 0.9, 0, Wd + 0.9, c=P.WH0, width=1)
        for s in (-1, 1):
            x, y = T(0, s * (Wd + 0.9)); d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=P.INK)
    elif kind == "fussball":
        rect(-hu, -hv, hu, hv, fill=GREEN, outline=P.INK, width=2)
        for k in range(-6, 6):
            if k % 2 == 0: rect(k * hu / 6, -hv + 0.6, (k + 1) * hu / 6, hv - 0.6, fill=GREEN2)
        a, b = hu - 1.2, hv - 1.2
        rect(-a, -b, a, b, outline=P.LINE)
        line(0, -b, 0, b)
        c0 = T(0, 0); r = 3.2 * F.PPM
        d.ellipse([c0[0] - r, c0[1] - r, c0[0] + r, c0[1] + r], outline=P.LINE, width=2)
        for s in (-1, 1):
            rect(s * a, -4.5, s * (a - 3.2), 4.5, outline=P.LINE)
            rect(s * a, -1.6, s * (a + 0.9), 1.6, outline=P.WH0, width=3)
    elif kind == "multi":
        rect(-hu, -hv, hu, hv, fill=CLAY, outline=P.INK, width=2)
        a, b = hu - 1.0, hv - 1.0
        rect(-a, -b, a, b, fill=CLAY2); rect(-a, -b, a, b, outline=P.LINE)
        line(0, -b, 0, b)
        c0 = T(0, 0); r = 1.8 * F.PPM
        d.ellipse([c0[0] - r, c0[1] - r, c0[0] + r, c0[1] + r], outline=P.LINE, width=2)
        for s in (-1, 1):
            rect(s * a, -2.4, s * (a - 5.8), 2.4, fill=BLUE, outline=P.LINE)
            c1 = T(s * (a - 5.8), 0); r = 1.8 * F.PPM
            d.ellipse([c1[0] - r, c1[1] - r, c1[0] + r, c1[1] + r], outline=P.LINE, width=2)
            x, y = T(s * (a - 0.4), 0); d.rectangle([x - 2, y - 7, x + 2, y + 7], fill=P.WH0, outline=P.INK)
            x, y = T(s * (a - 1.3), 0); d.ellipse([x - 3, y - 3, x + 3, y + 3], outline=P.ORANGE, width=2)


def vector(im, px0, py0):
    """Sportplaetze, Parkbuchten, Markierungen (auf ein PIL-Bild)."""
    w, h = im.size
    d = ImageDraw.Draw(im)
    for o in S.ways(lambda t: t.get("leisure") == "pitch"):
        pts = [F.m2px(*p) for p in o["m"]]
        if _hit(pts, px0, py0, w, h): pitch(d, features.PITCH.get(o["id"], "tennis"), o["m"], px0, py0)
    for kind, pts in features.EXTRA_PITCH:
        if _hit([F.m2px(*p) for p in pts], px0, py0, w, h): pitch(d, kind, list(pts), px0, py0)
    for o in S.ways(lambda t: t.get("amenity") == "parking_space"):
        pts = [F.m2px(*p) for p in o["m"]]
        if not _hit(pts, px0, py0, w, h): continue
        q = [(x - px0, y - py0) for x, y in pts]
        if o["tags"].get("parking_space") == "disabled" or o["tags"].get("wheelchair") == "designated" or o["tags"].get("access:disabled") or o["tags"].get("capacity:disabled"):
            d.polygon(q, fill=P.BLUEBAY)
        d.line(q, fill=P.LINE, width=1)
    for pts, c, wd, dash in road_marks():
        q = [F.m2px(*p) for p in pts]
        if not _hit(q, px0, py0, w, h): continue
        q = [(x - px0, y - py0) for x, y in q]
        if dash:
            _dashed(d, q, c, wd, dash)
        else:
            d.line(q, fill=c, width=wd)


def _dashed(d, q, c, wd, dash):
    on, off = dash
    acc = 0.0; draw = True; left = on
    for a, b in zip(q, q[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L == 0: continue
        ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
        s = 0.0
        while s < L:
            step = min(left, L - s)
            if draw: d.line([(a[0] + ux * s, a[1] + uy * s), (a[0] + ux * (s + step), a[1] + uy * (s + step))], fill=c, width=wd)
            s += step; left -= step
            if left <= 1e-6:
                draw = not draw; left = on if draw else off


def road_marks():
    out = []
    for o in S.ways(lambda t: t.get("highway") in ("tertiary", "residential") and t.get("surface") != "compacted"):
        if len(o["m"]) >= 2 and not S.closed(o["m"]): out.append((o["m"], P.LINE, 2, (26, 34)))
    # Zebrastreifen an OSM-Uebergaengen: quer zur naechsten Strasse
    roads = S.ways(lambda t: t.get("highway") in ("tertiary", "residential", "service"))
    for n in S.osm():
        if "node" not in n or n["tags"].get("highway") != "crossing" or n["tags"].get("crossing:markings") == "no": continue
        x, y = n["node"]; best = None
        for r in roads:
            for a, b in zip(r["m"], r["m"][1:]):
                L2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2
                if L2 == 0: continue
                tt = max(0, min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / L2))
                dd = math.hypot(x - a[0] - tt * (b[0] - a[0]), y - a[1] - tt * (b[1] - a[1]))
                if best is None or dd < best[0]: best = (dd, (b[0] - a[0]) / math.sqrt(L2), (b[1] - a[1]) / math.sqrt(L2))
        if not best or best[0] > 6: continue
        ux, uy = best[1], best[2]; vx, vy = -uy, ux
        for k in range(-3, 4):
            cx, cy = x + vx * k * 0.9, y + vy * k * 0.9
            out.append(([(cx - ux * 1.6, cy - uy * 1.6), (cx + ux * 1.6, cy + uy * 1.6)], P.LINE, 5, None))
    return out
