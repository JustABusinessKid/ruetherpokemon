"""Gezeichnete Objekte der Ibiza-Welt als RGBA-Bilder (Pixel-Art ohne Kantenglaettung), zwischengespeichert nach Art und Variante.
Jede Funktion liefert (bild, ankerx, ankery): der Anker ist der Punkt des Bildes, der auf der Bodenposition des Objekts liegt."""
import functools, math, zlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import noise as N, pal as P


def outline(im, col, diag=False):
    """1 Pixel dunkler Rand um alles Deckende."""
    a = np.asarray(im)[..., 3] > 0
    st = np.ones((3, 3), bool) if diag else None
    ring = ndi.binary_dilation(a, structure=st) & ~a
    out = np.asarray(im).copy()
    out[ring] = (*col, 255)
    return Image.fromarray(out, "RGBA")


def _new(w, h):
    im = Image.new("RGBA", (int(w), int(h)), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


@functools.lru_cache(None)
def palm(var, R):
    """Palmenkrone von oben (Radius R Pixel), Wedel strahlenfoermig, Licht von links oben."""
    rng = N.rnd(1000 + var * 7 + R)
    S = 2 * R + 12
    im, d = _new(S, S)
    cx = cy = S // 2
    n = int(rng.integers(10, 14))
    base = rng.uniform(0, math.tau)
    fr = []
    for i in range(n):
        a = base + i * math.tau / n + rng.uniform(-0.16, 0.16)
        fr.append((a, R * rng.uniform(0.78, 1.0), rng.uniform(-0.25, 0.25)))
    lit = lambda a: -(math.cos(a) + math.sin(a)) * 0.7071      # 1 = zeigt nach links oben
    for a, L, bend in sorted(fr, key=lambda f: lit(f[0])):
        l = lit(a)
        col, col2, spine = (P.V1, P.V0, P.V0) if l > 0.25 else (P.V2, P.V1, P.V1) if l > -0.35 else (P.V3, P.V2, P.V2)
        ux, uy = math.cos(a), math.sin(a); vx, vy = -uy, ux
        steps = int(L)
        pts = []
        for k in range(steps + 1):
            t = k / steps
            sx = cx + ux * L * t + vx * bend * L * t * t
            sy = cy + uy * L * t + vy * bend * L * t * t
            pts.append((sx, sy))
            wd = (5.5 if R > 30 else 4.2) * math.sin(math.pi * min(1, t * 1.15)) ** 0.7 * (1 - 0.25 * t)
            if k % 2 == 0 and wd > 0.8:
                for sgn in (-1, 1):
                    ex = sx + vx * sgn * wd + ux * 2.2; ey = sy + vy * sgn * wd + uy * 2.2
                    d.line([(sx, sy), (ex, ey)], fill=(*(col if (k // 2) % 2 else col2), 255), width=1)
        d.line(pts, fill=(*spine, 255), width=1)
    d.ellipse([cx - 3, cy - 3, cx + 3, cy + 3], fill=(*P.TRUNK1, 255))
    d.ellipse([cx - 2, cy - 3, cx + 1, cy], fill=(*P.TRUNK0, 255))
    d.point([(cx + 2, cy + 3), (cx - 3, cy + 2)], fill=(*P.ORANGE, 255))
    return outline(im, P.V4), cx, cy


@functools.lru_cache(None)
def crown(var, R, kind="ficus"):
    """Runde Laubkrone aus Buckeln. kind: ficus, olive, pine, tamarisk"""
    rng = N.rnd(2000 + var * 13 + R + zlib.crc32(kind.encode()) % 97)      # v31: nicht hash(kind), das ist je Prozess anders (Kronen wechselten bei jedem Bake die Form)
    hi, mid, lo, deep = {"ficus": (P.V1, P.V2, P.V3, P.V4), "olive": (P.OL0, P.OL1, P.OL2, (62, 84, 62)),
                         "pine": (P.PN0, P.PN1, P.PN2, P.PN3), "tamarisk": (P.V0, P.V1, P.V2, P.V3)}[kind]
    S = 2 * R + 10
    im, d = _new(S, S)
    cx = cy = S // 2
    lumps = [(0.0, 0.0, 0.72 * R)]
    n = int(rng.integers(7, 11))
    for i in range(n):
        a = i * math.tau / n + rng.uniform(-0.3, 0.3)
        dist = R * rng.uniform(0.48, 0.62); r = R * rng.uniform(0.34, 0.46)
        lumps.append((math.cos(a) * dist, math.sin(a) * dist, r))
    for ox, oy, r in lumps:
        d.ellipse([cx + ox - r, cy + oy - r, cx + ox + r, cy + oy + r], fill=(*mid, 255))
    a = np.asarray(im).copy(); mask = a[..., 3] > 0
    Y, X = np.mgrid[0:S, 0:S]
    # Schattenseite rechts unten
    sh = mask & ((X - cx) + (Y - cy) > R * 0.35)
    a[sh] = (*lo, 255)
    im = Image.fromarray(a, "RGBA"); d = ImageDraw.Draw(im)
    for ox, oy, r in sorted(lumps, key=lambda l: l[0] + l[1]):
        # jeder Buckel: Schatten unten rechts, Licht oben links
        d.ellipse([cx + ox - r * 0.2, cy + oy - r * 0.15, cx + ox + r * 0.95, cy + oy + r * 0.95], fill=(*lo, 255))
        d.ellipse([cx + ox - r * 0.85, cy + oy - r * 0.9, cx + ox + r * 0.55, cy + oy + r * 0.5], fill=(*mid, 255))
        d.ellipse([cx + ox - r * 0.7, cy + oy - r * 0.78, cx + ox + r * 0.05, cy + oy - r * 0.08], fill=(*hi, 255))
    a = np.asarray(im).copy()
    a[~mask] = 0
    # Blattstruktur: einzelne helle und dunkle Pixelgruppen
    hsh = N.hash2(X // 2 + var * 31, Y // 2, 77)
    is_mid = mask & (a[..., 0] == mid[0]) & (a[..., 1] == mid[1])
    a[is_mid & (hsh < 0.10)] = (*lo, 255)
    a[is_mid & (hsh > 0.93)] = (*hi, 255)
    is_lo = mask & (a[..., 0] == lo[0]) & (a[..., 1] == lo[1])
    a[is_lo & (hsh < 0.12)] = (*deep, 255)
    im = Image.fromarray(a, "RGBA")
    return outline(im, deep if kind != "ficus" else P.V4), cx, cy


@functools.lru_cache(None)
def bush(var, R, flower=None):
    rng = N.rnd(3000 + var * 11 + R)
    S = 2 * R + 8
    im, d = _new(S, S)
    cx = cy = S // 2
    lumps = [(rng.uniform(-0.45, 0.45) * R, rng.uniform(-0.35, 0.35) * R, R * rng.uniform(0.45, 0.62)) for _ in range(4)]
    for ox, oy, r in lumps:
        d.ellipse([cx + ox - r, cy + oy - r, cx + ox + r, cy + oy + r], fill=(*P.V2, 255))
    for ox, oy, r in lumps:
        d.ellipse([cx + ox - r * 0.1, cy + oy, cx + ox + r * 0.9, cy + oy + r * 0.9], fill=(*P.V3, 255))
        d.ellipse([cx + ox - r * 0.75, cy + oy - r * 0.8, cx + ox + r * 0.1, cy + oy - r * 0.05], fill=(*P.V1, 255))
    if flower:
        for _ in range(int(R * 0.9)):
            a = rng.uniform(0, math.tau); rr = rng.uniform(0, R * 0.7)
            x, y = cx + math.cos(a) * rr, cy + math.sin(a) * rr * 0.8
            d.rectangle([x, y, x + 1, y + 1], fill=(*flower, 255))
    return outline(im, P.V4), cx, cy


@functools.lru_cache(None)
def parasol(var, R, kind="white"):
    """Sonnenschirm von oben: Achteck mit Rippen, Licht links oben. kind: white (Stoff mit Fransen), straw, color:<n>"""
    S = 2 * R + 6
    im, d = _new(S, S)
    cx = cy = S // 2
    if kind == "straw":
        cols = (P.STRAW0, P.STRAW1, P.STRAW2, P.STRAW3)
    elif kind == "grey":
        cols = ((206, 208, 212), (176, 178, 184), (146, 148, 156), (104, 106, 114))
    elif kind.startswith("color"):
        c = [P.RED, P.TEAL, P.YELLOW, P.BLUE, P.ORANGE][int(kind[5:]) % 5]
        cols = (tuple(min(255, v + 40) for v in c), c, tuple(int(v * 0.8) for v in c), tuple(int(v * 0.55) for v in c))
    else:
        cols = (P.WH0, (247, 241, 226), (226, 217, 198), (176, 166, 146))
    n = 8
    rot = math.pi / 8 + (var % 3) * 0.13
    for i in range(n):
        a0 = rot + i * math.tau / n; a1 = a0 + math.tau / n
        am = (a0 + a1) / 2
        l = -(math.cos(am) + math.sin(am)) * 0.7071
        col = cols[0] if l > 0.45 else cols[1] if l > -0.25 else cols[2]
        d.polygon([(cx, cy), (cx + math.cos(a0) * R, cy + math.sin(a0) * R), (cx + math.cos(a1) * R, cy + math.sin(a1) * R)], fill=(*col, 255))
    for i in range(n):
        a0 = rot + i * math.tau / n
        d.line([(cx, cy), (cx + math.cos(a0) * R, cy + math.sin(a0) * R)], fill=(*cols[3], 255), width=1)
    if kind == "straw":
        a = np.asarray(im).copy(); Y, X = np.mgrid[0:S, 0:S]
        m = a[..., 3] > 0
        rr = np.hypot(X - cx, Y - cy)
        a[m & ((rr.astype(int) % 4) == 0)] = (*cols[2], 255)
        a[m & (N.hash2(X, Y, var) < 0.08)] = (*cols[3], 255)
        im = Image.fromarray(a, "RGBA"); d = ImageDraw.Draw(im)
    d.ellipse([cx - 2, cy - 2, cx + 2, cy + 2], fill=(*cols[3], 255))
    d.point((cx - 1, cy - 1), fill=(*cols[0], 255))
    return outline(im, (96, 88, 74) if kind != "straw" else P.STRAW3), cx, cy


def rot_poly(pts, ang, ox, oy):
    c, s = math.cos(ang), math.sin(ang)
    return [(ox + x * c - y * s, oy + x * s + y * c) for x, y in pts]


TOWELS = [P.RED, P.BLUE, P.YELLOW, P.TEAL, P.ORANGE, P.PINK, P.WH0, P.PURPLE]
SWIM = [P.RED, P.BLUE, P.YELLOW, P.TEAL, P.ORANGE, P.PINK, P.PURPLE, (40, 40, 48), P.WH0, (60, 160, 80)]


def bed(d, x, y, ang, seed, frame=(168, 150, 128), mat=(232, 220, 196), person=None, towel=None):
    """Sonnenliege 2,0 x 0,7 m (26 x 9 px), Kopfteil bei +x im lokalen System. person: (haut, badefarbe) oder None"""
    L, W = 13, 4.5
    d.polygon(rot_poly([(-L, -W), (L, -W), (L, W), (-L, W)], ang, x, y), fill=frame, outline=(92, 80, 66))
    d.polygon(rot_poly([(-L + 1.5, -W + 1.5), (L - 1.5, -W + 1.5), (L - 1.5, W - 1.5), (-L + 1.5, W - 1.5)], ang, x, y), fill=mat)
    d.polygon(rot_poly([(L - 7, -W + 1.5), (L - 1.5, -W + 1.5), (L - 1.5, W - 1.5), (L - 7, W - 1.5)], ang, x, y), fill=tuple(min(255, v + 14) for v in mat))
    if towel:
        d.polygon(rot_poly([(-L + 2, -W + 1.5), (L - 8, -W + 1.5), (L - 8, W - 1.5), (-L + 2, W - 1.5)], ang, x, y), fill=towel)
        d.line(rot_poly([(-L + 5, -W + 1.5), (-L + 5, W - 1.5)], ang, x, y), fill=tuple(int(v * 0.8) for v in towel), width=1)
    if person:
        lying(d, x, y, ang, *person)


SCHIRME = True       # v33: False = ohne Sonnenschirme und ihre Schatten zeichnen (so backt export.py aussen; auf und zu zeichnet sie das Spiel, schirme.py)
PEOPLE = True        # v32: False = menschenleer zeichnen (so backt export.py aussen und innen; die Menschen zeichnet das Spiel, leute.py)
REC = None           # leute.py: fn(d, art, x, y, angaben) sammelt jede Person, statt sie zu zeichnen


def mensch(d, art, x, y, **k):
    """Fragt jede Stelle, die einen Menschen malt: True = jetzt malen. Wer eine neue solche Stelle baut, muss hier durch, sonst sitzt der Gast fest im Bild."""
    if REC: REC(d, art, x, y, k)
    return PEOPLE and not REC


def lying(d, x, y, ang, skin, cloth, hair=None, big=False):
    """Liegende Person, Kopf bei +x."""
    if not mensch(d, "liegt", x, y, ang=ang, haut=skin, stoff=cloth, haar=hair, big=big): return
    w = 2.6 if big else 2.0
    d.polygon(rot_poly([(-10, -w + 0.4), (-2, -w), (5, -w - 0.3), (5, w + 0.3), (-2, w), (-10, w - 0.4)], ang, x, y), fill=skin)
    d.polygon(rot_poly([(-3.5, -w), (0.5, -w), (0.5, w), (-3.5, w)], ang, x, y), fill=cloth)
    hx, hy = rot_poly([(7.5, 0)], ang, x, y)[0]
    d.ellipse([hx - 2.2, hy - 2.2, hx + 2.2, hy + 2.2], fill=skin, outline=(120, 80, 60))
    if hair:
        px, py = rot_poly([(9, 0)], ang, x, y)[0]
        d.ellipse([px - 1.5, py - 1.5, px + 1.5, py + 1.5], fill=hair)
    d.line(rot_poly([(-10, 0), (-4, 0)], ang, x, y), fill=tuple(int(v * 0.82) for v in skin), width=1)


CARS = [(236, 236, 232), (236, 236, 232), (198, 202, 206), (60, 64, 72), (36, 38, 44), (178, 44, 40), (52, 92, 160), (232, 196, 70), (120, 128, 136), (236, 236, 232), (86, 134, 110)]


def car(d, x, y, ang, seed, kind="car"):
    """Auto von oben, Front bei +x. kind: car, van, taxi"""
    rng = N.rnd(seed)
    col = CARS[int(rng.integers(0, len(CARS)))] if kind != "taxi" else (240, 240, 236)
    L, W = (28, 11.5) if kind == "car" else (33, 12.5)
    dark = tuple(int(v * 0.72) for v in col); lite = tuple(min(255, int(v * 1.12 + 8)) for v in col)
    R = lambda pts, **k: d.polygon(rot_poly(pts, ang, x, y), **k)
    R([(-L + 2, -W), (L - 4, -W), (L, -W + 3), (L, W - 3), (L - 4, W), (-L + 2, W), (-L, W - 2), (-L, -W + 2)], fill=col, outline=P.INK)
    if kind == "van":
        R([(-L + 3, -W + 2), (L - 12, -W + 2), (L - 12, W - 2), (-L + 3, W - 2)], fill=lite)
        R([(L - 11, -W + 2), (L - 6, -W + 3), (L - 6, W - 3), (L - 11, W - 2)], fill=P.GL2)
    else:
        R([(-L + 9, -W + 2), (L - 12, -W + 2), (L - 12, W - 2), (-L + 9, W - 2)], fill=lite)
        R([(L - 12, -W + 2), (L - 7, -W + 3.5), (L - 7, W - 3.5), (L - 12, W - 2)], fill=P.GL2)          # Frontscheibe
        R([(-L + 9, -W + 2), (-L + 5, -W + 3.5), (-L + 5, W - 3.5), (-L + 9, W - 2)], fill=P.GL2)        # Heckscheibe
        d.line(rot_poly([(L - 10.5, -W + 4), (L - 8.5, -W + 5)], ang, x, y), fill=P.GL1, width=1)
    for sy in (-1, 1):
        d.line(rot_poly([(L - 1, sy * (W - 4)), (L - 1, sy * (W - 2))], ang, x, y), fill=P.YELLOW, width=1)
        d.line(rot_poly([(-L + 1, sy * (W - 4)), (-L + 1, sy * (W - 2))], ang, x, y), fill=P.RED, width=1)
        d.line(rot_poly([(-L + 9, sy * (W - 0.5)), (L - 12, sy * (W - 0.5))], ang, x, y), fill=dark, width=1)
    if kind == "taxi":
        R([(-3, -3), (3, -3), (3, 3), (-3, 3)], fill=P.YELLOW, outline=P.INK)


def bus(d, x, y, ang, seed, col=(244, 244, 240), stripe=(52, 110, 190)):
    L, W = 76, 16
    R = lambda pts, **k: d.polygon(rot_poly(pts, ang, x, y), **k)
    R([(-L, -W), (L - 3, -W), (L, -W + 3), (L, W - 3), (L - 3, W), (-L, W)], fill=col, outline=P.INK)
    R([(-L + 2, -W + 2), (L - 12, -W + 2), (L - 12, W - 2), (-L + 2, W - 2)], fill=tuple(min(255, v + 8) for v in col))
    R([(L - 10, -W + 2), (L - 3, -W + 3), (L - 3, W - 3), (L - 10, W - 2)], fill=P.GL2)
    for sy in (-1, 1):
        d.line(rot_poly([(-L + 3, sy * (W - 1)), (L - 12, sy * (W - 1))], ang, x, y), fill=stripe, width=2)
    for k in range(-2, 3):
        R([(k * 26 - 8, -6), (k * 26 + 8, -6), (k * 26 + 8, 6), (k * 26 - 8, 6)], fill=(214, 216, 214), outline=(150, 154, 156))


def table(d, x, y, seed, r=6, chairs=4, top=(246, 240, 226), chair=(92, 84, 72), cloth=None):
    """Runder Tisch mit Stuehlen."""
    rng = N.rnd(seed)
    a0 = rng.uniform(0, math.tau)
    for i in range(chairs):
        a = a0 + i * math.tau / chairs
        px, py = x + math.cos(a) * (r + 4), y + math.sin(a) * (r + 4)
        d.rectangle([px - 3, py - 3, px + 3, py + 3], fill=chair, outline=P.INK)
        d.rectangle([px - 2, py - 2, px + 1, py + 1], fill=tuple(min(255, v + 36) for v in chair))
    d.ellipse([x - r, y - r, x + r, y + r], fill=cloth or top, outline=P.INK)
    d.ellipse([x - r + 2, y - r + 2, x + 1, y + 1], fill=tuple(min(255, v + 10) for v in (cloth or top)))
    if rng.random() < 0.7:
        d.rectangle([x - 1, y - 1, x + 1, y + 1], fill=[P.RED, P.YELLOW, P.TEAL, P.ORANGE][int(rng.integers(0, 4))])


def person(d, x, y, seed, skin=None, cloth=None, hair=None, hat=None):
    """Stehende Person in Schraegsicht, Fuesse bei (x, y), 8 x 15 px."""
    rng = N.rnd(seed)
    skin = skin or P.SKIN[int(rng.integers(0, len(P.SKIN)))]
    cloth = cloth or SWIM[int(rng.integers(0, len(SWIM)))]
    hair = hair or P.HAIR[int(rng.integers(0, len(P.HAIR)))]
    if not mensch(d, "steht", x, y, haut=skin, stoff=cloth, haar=hair, hut=hat): return
    x, y = int(round(x)), int(round(y))
    d.rectangle([x - 2, y - 5, x - 1, y], fill=skin); d.rectangle([x + 1, y - 5, x + 2, y], fill=skin)     # Beine
    d.rectangle([x - 3, y - 11, x + 3, y - 5], fill=cloth, outline=P.INK)                                  # Rumpf
    d.rectangle([x - 4, y - 10, x - 4, y - 6], fill=skin); d.rectangle([x + 4, y - 10, x + 4, y - 6], fill=skin)
    d.rectangle([x - 2, y - 15, x + 2, y - 11], fill=skin, outline=P.INK)                                 # Kopf
    d.rectangle([x - 2, y - 16, x + 2, y - 14], fill=hat or hair)
    if hat: d.rectangle([x - 4, y - 14, x + 4, y - 14], fill=hat)
