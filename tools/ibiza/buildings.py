"""Gebaeude der Ibiza-Welt: Dach + Suedfassade in Schraegsicht, alles innerhalb des Grundrisses (kein Ueberhang ueber begehbare Felder).
Je Gebaeude ein RGBA-Bild in Weltpixeln (sprite, x0, y0), zwischengespeichert."""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import frame as F, scene as S, noise as N, pal as P, features

FH = 13            # Pixel je Geschoss in der Fassade
BAY = 44           # Pixel je Zimmerachse (3,4 m)


def poly_px(m):
    return [F.m2px(x, y) for x, y in m]


def sawtooth(m, towards, period=6.8, depth=2.4, minlen=16):
    """Lange Kanten, deren Aussenseite etwa nach `towards` (Grad, 0 = rechts, 90 = unten) zeigt, bekommen Saegezaehne (Balkonnischen)."""
    pts = m[:-1] if m[0] == m[-1] else list(m)
    area = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))
    sgn = 1 if area > 0 else -1      # y nach unten: area > 0 = im Uhrzeigersinn
    tx, ty = math.cos(math.radians(towards)), math.sin(math.radians(towards))
    out = []
    for i, a in enumerate(pts):
        b = pts[(i + 1) % len(pts)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = math.hypot(dx, dy)
        out.append(a)
        if L < minlen: continue
        ux, uy = dx / L, dy / L
        nx, ny = (uy * sgn, -ux * sgn)          # Aussennormale
        if nx * tx + ny * ty < 0.55: continue
        n = max(2, round(L / period)); step = L / n
        for k in range(n):
            s0 = k * step
            out.append((a[0] + ux * (s0 + step * 0.78) + nx * depth, a[1] + uy * (s0 + step * 0.78) + ny * depth))
            if k < n - 1: out.append((a[0] + ux * (s0 + step), a[1] + uy * (s0 + step)))
    return out + [out[0]]


def config(b):
    c = dict(style="white", floors=1, saw=None, name=None)
    c.update(features.BUILD.get(b["id"], {}))
    return c


ROOFS = {
    "palace": (P.RG1, P.RG0, P.RG2, P.RG3),
    "wi": (P.RD1, P.RD0, P.RD2, P.RD3),
    "white": (P.WH1, P.WH0, P.WH2, P.WH3),
    "tile": (P.RT1, P.RT0, P.RT2, P.RT3),
    "sand": (P.P1, P.P0, P.P2, P.P3),
    "wood": (P.W1, P.W0, P.W2, P.W3),
    "grau": (P.RG1, P.RG0, P.RG2, P.RG3),      # v28: graue Flachdaecher mit Dachluken (Wirtschaftshof, Restaurants), ohne Glasgelaender
}


@functools.lru_cache(maxsize=96)
def sprite(idx):
    b = S.buildings()[idx]
    c = config(b)
    m = b["m"]
    if c["saw"] is not None:
        m = sawtooth(m, c["saw"])
    pts = poly_px(m)
    x0 = math.floor(min(p[0] for p in pts)) - 3; y0 = math.floor(min(p[1] for p in pts)) - 3
    x1 = math.ceil(max(p[0] for p in pts)) + 3; y1 = math.ceil(max(p[1] for p in pts)) + 3
    w, h = x1 - x0, y1 - y0
    im = Image.new("L", (w, h), 0)
    ImageDraw.Draw(im).polygon([(x - x0, y - y0) for x, y in pts], fill=1)
    mask = np.asarray(im).astype(bool)
    # Laeufe je Spalte: Abstand zur Unterkante (db) und Oberkante (dt)
    db = np.zeros((h, w), np.int32); dt = np.zeros((h, w), np.int32)
    for y in range(h - 2, -1, -1):
        db[y] = np.where(mask[y], db[y + 1] + 1, 0)
    for y in range(1, h):
        dt[y] = np.where(mask[y], dt[y - 1] + 1, 0)
    run = db + dt - 1
    Hpx = c["floors"] * FH + 3
    heff = np.minimum(Hpx, (run * 0.42).astype(np.int32))
    wall = mask & (db <= heff)
    roof = mask & ~wall
    X, Y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1))
    # Dachmuster entlang der laengsten Gebaeudekante ausrichten
    Lb, th = 0, 0.0
    for a_, b_ in zip(pts, pts[1:]):
        L_ = math.hypot(b_[0] - a_[0], b_[1] - a_[1])
        if L_ > Lb: Lb, th = L_, math.atan2(b_[1] - a_[1], b_[0] - a_[0])
    th = c.get("axis", th)
    U = np.round(X * math.cos(th) + Y * math.sin(th)).astype(np.int64); V = np.round(-X * math.sin(th) + Y * math.cos(th)).astype(np.int64)
    rgb = np.zeros((h, w, 3), np.uint8)
    base, lite, dark, deep = ROOFS[c["style"]]
    h1 = N.hash2(X, Y, 101); v1 = N.fbm(X, Y, 60, 102)
    # ---- Dach
    rgb[roof] = base
    if c["style"] == "tile":
        rgb[roof & (V % 5 == 0)] = dark
        rgb[roof & (V % 5 == 2) & ((U + (V // 5) * 3) % 7 < 3)] = lite
        rgb[roof & (h1 < 0.03)] = deep
        rgb[roof & (np.abs(V - np.round(np.median(V[roof]) if roof.any() else 0)) < 2)] = deep      # First
    elif c["style"] in ("palace", "grau"):
        rgb[roof & (h1 < 0.05)] = dark
        rgb[roof & (h1 > 0.97)] = lite
        rgb[roof & ((U % 78 == 0) | (V % 64 == 0))] = dark                                         # Bahnen der Dachhaut
        # Reihen kleiner Dachluken wie im Luftbild
        dots = (U % 39 < 3) & (V % 32 < 3)
        rgb[roof & dots] = P.WH1
        rgb[roof & (U % 39 < 3) & (V % 32 == 3)] = deep
    elif c["style"] == "wi":
        rgb[roof & (h1 < 0.10)] = lite
        rgb[roof & (h1 > 0.96)] = dark
    elif c["style"] == "wood":
        rgb[roof & (V % 7 == 0)] = dark
        rgb[roof & (V % 7 == 3)] = lite
    else:
        rgb[roof & ((U % 46 == 0) | (V % 46 == 0))] = dark
    # Material aus dem Luftbild: weisse Terrassen, Solarfelder, Ziegel
    mat = S.sample(S.roofmat(), X, Y + heff, order=0)
    if c.get("mat", True):
        mw = roof & (mat == 2) & (c["style"] != "white")
        rgb[mw] = P.WH1
        rgb[mw & ((U % 12 == 0) | (V % 12 == 0))] = P.WH2
        ms = roof & (mat == 3)
        cell = ((U % 18 > 0) & (V % 11 > 0)) & (V % 48 > 4)
        rgb[ms] = dark
        rgb[ms & cell] = P.SOL1
        rgb[ms & cell & ((U % 18 < 7) & (V % 11 < 4))] = P.SOL0
        rgb[ms & cell & (V % 11 == 10)] = P.SOL2
        mt = roof & (mat == 4) & (c["style"] != "tile")
        rgb[mt] = P.RT1
        rgb[mt & (V % 5 == 0)] = P.RT2
        rgb[mt & (V % 5 == 2) & ((U + (V // 5) * 3) % 7 < 3)] = P.RT0
    # Glasdaecher und Oberlichter (features.ROOF_GLASS, Meter): hell mit Sprossen
    gim = Image.new("L", (w, h), 0); gd = ImageDraw.Draw(gim)
    for gp in features.ROOF_GLASS:
        q = [F.m2px(*v) for v in gp]
        if max(v[0] for v in q) < x0 or min(v[0] for v in q) > x1 or max(v[1] for v in q) < y0 or min(v[1] for v in q) > y1: continue
        gd.polygon([(v[0] - x0, v[1] - y0 - Hpx) for v in q], fill=1)
    gl = roof & (np.asarray(gim) > 0)
    if gl.any():
        rgb[gl] = P.GL1
        rgb[gl & ((U + V) % 23 < 6)] = P.GL0
        rgb[gl & ((U % 14 == 0) | (V % 14 == 0))] = P.WH0
        rgb[gl & ~ndi.binary_erosion(gl, iterations=2)] = P.WH3
    # Attika: heller Rand rundum, Schattenkante innen rechts/unten
    er2 = ndi.binary_erosion(roof, iterations=3, border_value=0)
    er5 = ndi.binary_erosion(roof, iterations=5, border_value=0)
    rgb[roof & ~er2] = P.WH0 if c["style"] != "white" else P.WH2
    rgb[er2 & ~er5] = dark if c["style"] != "white" else P.WH0
    # Klimageraete und Aufbauten (nur grosse Daecher)
    if c["floors"] >= 2:
        er12 = ndi.binary_erosion(roof, iterations=14, border_value=0)
        ac = (N.hash2(X // 30, Y // 26, 103) < 0.10)
        ax, ay = X % 30, Y % 26
        box = ac & (ax > 6) & (ax < 20) & (ay > 6) & (ay < 17) & er12 & (mat != 3)
        rgb[box] = P.WH3
        rgb[box & (ax > 7) & (ax < 19) & (ay > 7) & (ay < 14)] = P.WH2
        rgb[box & ((ax == 10) | (ax == 13) | (ax == 16)) & (ay > 8) & (ay < 13)] = P.RD2
        rgb[box & (ay >= 14)] = P.RD3
    # ---- Fassade
    v = db - 1
    fl = v // FH; t = v % FH
    bx = (X + (Y + v) // 3) % BAY
    rgb[wall] = P.WH1
    top = wall & (fl >= c["floors"])            # Rest ueber dem obersten Geschoss
    rgb[top] = P.WH0
    body = wall & ~top
    recess = body & (t >= 5) & (t <= 11)
    rgb[recess] = P.GL2
    glass = recess & (bx > 6) & (bx < BAY - 6)
    rgb[glass & (t <= 10)] = (52, 78, 104)
    rgb[glass & ((bx == 16) | (bx == 28))] = P.GL2
    rgb[glass & (t == 6) & (bx > 8) & (bx < 15)] = P.GL1
    rgb[recess & ((bx <= 2) | (bx >= BAY - 2))] = P.WH2          # Trennwand zwischen den Balkonen
    rgb[body & (t == 12)] = P.WH3                               # Deckenkante
    rail = body & (t <= 4)
    rgb[rail] = P.WH0
    rgb[rail & (t == 0)] = P.WH3
    rgb[rail & (t == 4)] = P.WH2
    if c["style"] in ("palace",):                              # schwarzes Gelaender mit getoentem Glas
        rgb[rail & (t >= 1) & (t <= 3)] = (150, 178, 186)
        rgb[rail & (t == 4)] = P.INK
        rgb[rail & (bx % 11 == 0)] = P.INK
    g0 = body & (fl == 0)                                      # Erdgeschoss: Tueren, Sockel
    rgb[g0 & (t <= 4)] = P.WH2
    rgb[g0 & (t <= 4) & (bx > 12) & (bx < 22)] = P.GL2
    rgb[g0 & (t == 0)] = P.WH3
    if c["style"] in ("tile", "wood", "sand") and c["floors"] == 1:
        rgb[body] = P.WH1
        rgb[body & (t >= 3) & (t <= 10) & (bx > 8) & (bx < BAY - 8)] = P.GL2
        rgb[body & (t >= 4) & (t <= 9) & (bx > 9) & (bx < BAY - 9) & (bx % 9 != 0)] = P.GL1
        rgb[body & (t <= 1)] = P.WH3
    # Traufe: Schattenlinie unter der Dachkante
    seam = wall & np.roll(roof, 1, axis=0)
    rgb[seam] = P.WH3
    # ---- Umriss
    edge = mask & ~ndi.binary_erosion(mask, iterations=1, border_value=0)
    rgb[edge] = P.INK
    edge2 = mask & ~ndi.binary_erosion(mask, structure=np.ones((3, 3), bool), iterations=2, border_value=0)
    rgb[edge2 & wall & (db <= 2)] = P.INK
    a = (mask * 255).astype(np.uint8)
    return Image.fromarray(np.dstack([rgb, a]), "RGBA"), x0, y0, mask, Hpx


def bbox(idx):
    b = S.buildings()[idx]
    xs = [F.m2px(*p)[0] for p in b["m"]]; ys = [F.m2px(*p)[1] for p in b["m"]]
    return min(xs) - 40, min(ys) - 40, max(xs) + 120, max(ys) + 120


def shadows(sh, px0, py0):
    """Schlagschatten der Gebaeude in die Schattenmaske (uint8-Array, 1 = Schatten) zeichnen."""
    h, w = sh.shape
    for i in range(len(S.buildings())):
        bx0, by0, bx1, by1 = bbox(i)
        if bx1 < px0 or by1 < py0 or bx0 > px0 + w or by0 > py0 + h: continue
        spr, x0, y0, mask, Hpx = sprite(i)
        L = int(Hpx * 0.55)
        ys, xs = np.nonzero(mask)
        if not len(ys): continue
        for k in range(2, L + 1, 2):
            yy = ys + y0 - py0 + int(k * 0.5); xx = xs + x0 - px0 + k
            ok = (yy >= 0) & (yy < h) & (xx >= 0) & (xx < w)
            sh[yy[ok], xx[ok]] = 1


def draw(base, px0, py0):
    """Gebaeude ins Fensterbild (PIL RGB/RGBA) setzen."""
    w, h = base.size
    for i in range(len(S.buildings())):
        bx0, by0, bx1, by1 = bbox(i)
        if bx1 < px0 or by1 < py0 or bx0 > px0 + w or by0 > py0 + h: continue
        spr, x0, y0, mask, Hpx = sprite(i)
        base.paste(spr, (x0 - px0, y0 - py0), spr)
