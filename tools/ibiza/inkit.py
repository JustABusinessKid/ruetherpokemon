"""Baukasten fuer die Innenraeume der Ibiza-Welt: 1 Feld = 1,25 m = 32 px. Ein Raum sammelt Zeichenbefehle (Boden-Ebene, Deck-Ebene)
und das Feldraster fuer die Kollision (# Wand, H Moebel fest, . begehbar, x Ausgang, P Start). Koordinaten in Feldern (Gleitkomma)."""
import math
import numpy as np
from PIL import Image, ImageDraw
import noise as N, pal as P, sprites as SP

T = 32


def dark(c, f=0.75):
    return tuple(int(v * f) for v in c)


def lite(c, a=28):
    return tuple(min(255, v + a) for v in c)


FLOORS = {
    "stone": ((246, 238, 220), (238, 229, 208), (222, 211, 188)),       # cremefarbener Stein, glaenzend
    "wood": ((222, 190, 142), (208, 174, 126), (176, 142, 98)),         # helles Holz
    "darkwood": ((120, 84, 56), (104, 72, 48), (78, 52, 34)),
    "carpet": ((142, 60, 58), (128, 52, 52), (104, 40, 42)),
    "grey": ((190, 192, 190), (176, 178, 178), (150, 152, 154)),
    "terra": P.T1 and (P.T0, P.T1, P.T2),
    "deck": (P.W0, P.W1, P.W2),
    "teal": ((96, 170, 166), (84, 156, 152), (64, 128, 126)),
}


class Room:
    def __init__(s, w, h, floor="stone", wall=(244, 239, 228), trim=(200, 190, 170), name=""):
        s.w, s.h, s.name = w, h, name
        s.g = [["#" if x in (0, w - 1) or y in (0, 1, h - 1) else "." for x in range(w)] for y in range(h)]
        s.fl = [[floor] * w for _ in range(h)]
        s.wallc, s.trim = wall, trim
        s.base, s.top, s.labels = [], [], []
        s.wallart = []         # Befehle auf der Wandflaeche (Nordwand, Zeile 1)

    # ---------- Raster ----------
    def block(s, x0, y0, x1, y1, ch="H"):
        for y in range(max(0, int(math.floor(y0))), min(s.h, int(math.ceil(y1)))):
            for x in range(max(0, int(math.floor(x0))), min(s.w, int(math.ceil(x1)))):
                if s.g[y][x] in ".": s.g[y][x] = ch

    def floor(s, kind, x0, y0, x1, y1):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                s.fl[y][x] = kind

    def wall(s, x0, y0, x1, y1, gaps=()):
        """Innenwand (Rechteck aus Wandfeldern), gaps = Felder, die offen bleiben"""
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if (x, y) not in gaps: s.g[y][x] = "#"

    def frame(s, x0, y0, x1, y1, gaps=()):
        """Wandrahmen um ein Rechteck (Kammer), gaps = offene Felder"""
        for x in range(x0, x1 + 1):
            for y in (y0, y1):
                if (x, y) not in gaps: s.g[y][x] = "#"
        for y in range(y0, y1 + 1):
            for x in (x0, x1):
                if (x, y) not in gaps: s.g[y][x] = "#"

    def label(s, x, y, t):
        s.labels.append([x, y, t])

    def exit(s, x):
        s.g[s.h - 1][x] = "x"
        for a in (-1, 0):
            for b in (2, 3): s.g[s.h - b][x + a] = "P"
        s.base.append(lambda d, im: (d.rectangle([x * T - 8, (s.h - 1) * T - 6, x * T + T + 8, s.h * T], fill=(92, 62, 40), outline=P.INK),
                                     d.rectangle([x * T, (s.h - 1) * T, x * T + T, s.h * T], fill=(250, 240, 200))))
        s.label(x + 0.5, s.h - 1.7, "Ausgang")
        return s

    # ---------- Zeichnen ----------
    def b(s, fn): s.base.append(fn)
    def t(s, fn): s.top.append(fn)

    def render(s):
        W, H = s.w * T, s.h * T
        Y, X = np.mgrid[0:H, 0:W]
        rgb = np.zeros((H, W, 3), np.uint8)
        g = np.array([[c for c in row] for row in s.g])
        tx, ty = X // T, Y // T
        fl = np.array(s.fl)
        h1 = N.hash2(X, Y, 501)
        for kind in set(fl.ravel()):
            if kind == "bw": continue
            m = fl[ty, tx] == kind
            c0, c1, c2 = FLOORS[kind]
            if kind in ("stone", "grey"):
                rgb[m] = c1
                rgb[m & (N.hash2(X // 32, Y // 32, 502) > 0.6)] = c0
                rgb[m & ((X % 32 == 0) | (Y % 32 == 0))] = c2
                rgb[m & (((X + Y) % 64 < 3) & (N.hash2(X // 64, Y // 64, 503) < 0.4))] = lite(c0, 6)        # Glanzstreifen
            elif kind in ("wood", "darkwood", "deck"):
                rgb[m] = c1
                rgb[m & (N.hash2((X + (Y // 8) * 37) // 56, Y // 8, 504) > 0.55)] = c0
                rgb[m & (Y % 8 == 0)] = c2
                rgb[m & ((X + (Y // 8) * 37) % 56 == 0)] = c2
                rgb[m & (h1 < 0.012)] = c2
            elif kind == "carpet" or kind == "teal":
                rgb[m] = c1
                rgb[m & ((X // 4 + Y // 4) % 2 == 0)] = c0
                rgb[m & ((X % 32 < 2) & (Y % 32 < 2))] = c2
            elif kind == "terra":
                rgb[m] = c1
                rgb[m & (N.hash2(X // 16, Y // 16, 505) > 0.65)] = c0
                rgb[m & ((X % 16 == 0) | (Y % 16 == 0))] = c2
            elif kind == "bw":
                pass
        # schwarz-weisse Musterfliesen (Portofino)
        m = fl[ty, tx] == "bw"
        if m.any():
            u, v = X % 32, Y % 32
            rgb[m] = (238, 234, 226)
            dia = (np.abs(u - 16) + np.abs(v - 16)) < 11
            rgb[m & dia] = (44, 44, 50)
            rgb[m & ((np.abs(u - 16) + np.abs(v - 16)) < 4)] = (238, 234, 226)
            rgb[m & ((u == 0) | (v == 0))] = (170, 166, 158)
        # Waende: Kappe dunkel, Suedflaeche (wenn darunter Boden) als Wandflaeche
        wallm = g[ty, tx] == "#"
        below = np.zeros_like(wallm); below[:-T] = ~wallm[T:]
        cap = wallm & ~below
        face = wallm & below
        rgb[cap] = (74, 66, 58)
        rgb[cap & ((X % 32 < 1) | (Y % 32 < 1))] = (60, 54, 48)
        rgb[face] = s.wallc
        v = Y % T
        rgb[face & (v >= 22)] = s.trim
        rgb[face & (v == 21)] = dark(s.trim, 0.8)
        rgb[face & (v <= 2)] = (74, 66, 58)
        rgb[face & (v >= 30)] = dark(s.trim, 0.7)
        # Schatten der Wand auf den Boden darunter
        sh = ~wallm & np.roll(wallm, 6, axis=0) & (Y > 6)
        rgb[sh] = (rgb[sh] * 0.8).astype(np.uint8)
        edge = wallm & ~np.roll(wallm, 1, axis=1) | wallm & ~np.roll(wallm, -1, axis=1)
        rgb[edge & cap] = P.INK
        base = Image.fromarray(rgb, "RGB").convert("RGBA")
        # erster Durchlauf nur fuer die Schatten (auf einer eigenen Ebene), dann das eigentliche Zeichnen darueber
        shl = Image.new("RGBA", (W, H), (0, 0, 0, 0)); _SH["d"] = ImageDraw.Draw(shl)
        dummy = base.copy(); dd = ImageDraw.Draw(dummy)
        for fn in s.base: fn(dd, dummy)
        _SH["d"] = None
        base = Image.alpha_composite(base, shl)
        d = ImageDraw.Draw(base)
        for fn in s.wallart + s.base: fn(d, base)
        top = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        dt = ImageDraw.Draw(top)
        for fn in s.top: fn(dt, top)
        return base, top


# ====================== Moebel (Pixel, x/y = Mittelpunkt bzw. Fusspunkt) ======================
_SH = {"d": None}       # Schattenebene des gerade gezeichneten Raums (erster Durchlauf), sonst None


def shadow(d, x0, y0, x1, y1):
    if _SH["d"] is not None: _SH["d"].rectangle([x0 + 4, y0 + 6, x1 + 4, y1 + 5], fill=(20, 30, 40, 60))


def person(d, x, y, seed, role="guest", sit=False):
    """Person 12 x 26 px, Fuesse bei (x, y). role: guest, staff, chef, kid"""
    rng = N.rnd(seed)
    skin = P.SKIN[int(rng.integers(0, 6))]; hair = P.HAIR[int(rng.integers(0, 6))]
    cloth = {"staff": (250, 250, 246), "chef": (250, 250, 246)}.get(role, SP.SWIM[int(rng.integers(0, 10))])
    pants = (40, 44, 56) if role in ("staff", "chef") else [(70, 90, 130), (230, 220, 200), (60, 60, 66), (190, 80, 70)][int(rng.integers(0, 4))]
    x, y = int(x), int(y)
    if not sit:
        d.rectangle([x - 4, y - 9, x - 1, y], fill=pants); d.rectangle([x + 1, y - 9, x + 4, y], fill=pants)
        d.rectangle([x - 5, y - 1, x - 1, y], fill=(50, 40, 36)); d.rectangle([x + 1, y - 1, x + 5, y], fill=(50, 40, 36))
    top = y - (9 if not sit else 4)
    d.rectangle([x - 6, top - 10, x + 6, top], fill=cloth, outline=P.INK)
    d.rectangle([x - 8, top - 9, x - 7, top - 2], fill=skin); d.rectangle([x + 7, top - 9, x + 8, top - 2], fill=skin)
    if role == "staff": d.rectangle([x - 1, top - 9, x + 1, top - 3], fill=(40, 44, 56))
    d.rectangle([x - 4, top - 19, x + 4, top - 10], fill=skin, outline=P.INK)
    d.rectangle([x - 4, top - 20, x + 4, top - 16], fill=hair)
    d.point((x - 2, top - 14), fill=P.INK); d.point((x + 2, top - 14), fill=P.INK)
    if role == "chef":
        d.rectangle([x - 5, top - 27, x + 5, top - 20], fill=(255, 255, 255), outline=(170, 170, 170))


def chair(d, x, y, col, back="n"):
    d.rectangle([x - 6, y - 6, x + 6, y + 6], fill=col, outline=P.INK)
    d.rectangle([x - 5, y - 5, x + 3, y + 1], fill=lite(col, 26))
    bx = {"n": (x - 6, y - 8, x + 6, y - 5), "s": (x - 6, y + 5, x + 6, y + 8), "w": (x - 8, y - 6, x - 5, y + 6), "e": (x + 5, y - 6, x + 8, y + 6)}[back]
    d.rectangle(bx, fill=dark(col, 0.7), outline=P.INK)


def table(room, x, y, seats=4, shape="round", top=(226, 196, 150), cloth=None, chairc=(96, 168, 172), guests=0.5, big=False):
    """Tisch mit Stuehlen und Gaesten (x, y in Feldern, Mitte)."""
    px, py = x * T, y * T
    r = 15 if big else 12
    seed = int(x * 131 + y * 977)
    room.block(x - 0.4, y - 0.4, x + 0.4, y + 0.4)

    def draw(d, im):
        rng = N.rnd(seed)
        pos = [(0, -r - 9, "n"), (0, r + 9, "s"), (-r - 9, 0, "w"), (r + 9, 0, "e")][:seats] if seats <= 4 else \
              [(-9, -r - 9, "n"), (9, -r - 9, "n"), (-9, r + 9, "s"), (9, r + 9, "s"), (-r - 11, 0, "w"), (r + 11, 0, "e")]
        occ = [rng.random() < guests for _ in pos]
        for (dx, dy, bk), o in zip(pos, occ):
            if bk != "s": chair(d, px + dx, py + dy, chairc, bk)
            if o and bk == "n": person(d, px + dx, py + dy + 4, seed + dx * 7 + dy, sit=True)
        shadow(d, px - r, py - r, px + r, py + r)
        c = cloth or top
        if shape == "round":
            d.ellipse([px - r, py - r, px + r, py + r], fill=c, outline=P.INK); d.ellipse([px - r + 3, py - r + 3, px + 2, py + 2], fill=lite(c, 14))
        else:
            d.rectangle([px - r, py - r, px + r, py + r], fill=c, outline=P.INK); d.rectangle([px - r + 2, py - r + 2, px + r - 6, py + r - 6], fill=lite(c, 12))
        for i in range(int(rng.integers(1, 4))):
            qx, qy = px + int(rng.integers(-7, 8)), py + int(rng.integers(-7, 8))
            d.ellipse([qx - 3, qy - 3, qx + 3, qy + 3], fill=(250, 250, 250), outline=(170, 170, 170))
            d.rectangle([qx - 1, qy - 1, qx + 1, qy + 1], fill=[P.RED, P.YELLOW, (120, 170, 80), P.ORANGE, (150, 100, 60)][int(rng.integers(0, 5))])
        if rng.random() < 0.6: d.rectangle([px + 5, py - 8, px + 7, py - 3], fill=[P.YELLOW, (200, 60, 60), (230, 230, 240)][int(rng.integers(0, 3))], outline=P.INK)
        for (dx, dy, bk), o in zip(pos, occ):
            if bk == "s": chair(d, px + dx, py + dy, chairc, bk)
            if o and bk in ("s", "w", "e"): person(d, px + dx, py + dy + 4, seed + dx * 7 + dy, sit=True)
    room.b(draw)


def tables(room, x0, y0, x1, y1, dx=2.6, dy=2.6, **kw):
    y = y0; j = 0
    while y <= y1 + 1e-6:
        x = x0 + (dx / 2 if j % 2 and kw.get("stagger") else 0)
        while x <= x1 + 1e-6:
            if room.g[int(y)][int(x)] == ".": table(room, x, y, **{k: v for k, v in kw.items() if k != "stagger"})
            x += dx
        y += dy; j += 1


def counter(room, x0, y0, x1, y1, front=(214, 198, 168), topc=(246, 240, 226), stools=None, staff=0, items="bottles", stoolc=(250, 250, 246), led=None):
    """Tresen (Felder), stools: 's' oder 'n' Seite der Hocker; staff: Anzahl Personal dahinter"""
    room.block(x0, y0, x1, y1)
    a, b, c, e = x0 * T, y0 * T, x1 * T, y1 * T

    def draw(d, im):
        if stools == "n":
            for i in range(int((x1 - x0) / 0.9)):
                sx = a + 14 + i * 29; d.ellipse([sx - 7, b - 16, sx + 7, b - 4], fill=stoolc, outline=P.INK)
                if N.hash2(int(sx), int(b), 7) < 0.4: person(d, sx, b - 8, int(sx * 3 + b), sit=True)
        for i in range(staff):
            sx = a + (c - a) * (i + 0.5) / staff; person(d, sx, b + 2 if stools == "s" else e - 20, int(sx + b * 7), role="staff", sit=True) if stools == "n" else person(d, sx, b + 4, int(sx + b * 7), role="staff")
        d.rectangle([a, b, c, e], fill=topc, outline=P.INK)
        d.rectangle([a, e - 12, c, e], fill=front, outline=P.INK)
        if led: d.line([(a + 3 + i * 6, e - 4 - (2 if i % 2 else 0)) for i in range(int((c - a - 6) / 6) + 1)], fill=led, width=2)
        d.rectangle([a + 2, b + 2, c - 2, b + 5], fill=lite(topc, 8))
        rng = N.rnd(int(a * 7 + b))
        n = int((c - a) / 22)
        for i in range(n):
            qx = a + 12 + i * 22 + int(rng.integers(-3, 4)); qy = b + 9 + int(rng.integers(0, max(1, int(e - b - 26))))
            if items == "bottles":
                d.rectangle([qx - 2, qy - 6, qx + 2, qy + 2], fill=[P.TEAL, P.YELLOW, (150, 40, 50), (60, 120, 70), P.WH0][int(rng.integers(0, 5))], outline=P.INK)
            elif items == "food":
                d.rectangle([qx - 8, qy - 5, qx + 8, qy + 5], fill=(210, 214, 218), outline=(120, 124, 130))
                d.rectangle([qx - 6, qy - 3, qx + 6, qy + 3], fill=[(200, 80, 50), (236, 200, 90), (120, 170, 80), (230, 150, 90), (250, 240, 220), (150, 90, 60)][int(rng.integers(0, 6))])
            elif items == "cake":
                d.rectangle([qx - 7, qy - 4, qx + 7, qy + 4], fill=(190, 220, 236), outline=(120, 150, 170)); d.rectangle([qx - 4, qy - 2, qx + 4, qy + 2], fill=[P.PINK, (120, 80, 50), P.YELLOW][i % 3])
            elif items == "paper":
                d.rectangle([qx - 6, qy - 3, qx + 6, qy + 4], fill=(40, 44, 52), outline=P.INK); d.rectangle([qx - 5, qy - 2, qx + 5, qy + 1], fill=(120, 190, 230))
        if stools == "s":
            for i in range(int((x1 - x0) / 0.9)):
                sx = a + 14 + i * 29; d.ellipse([sx - 7, e + 4, sx + 7, e + 16], fill=stoolc, outline=P.INK)
                if N.hash2(int(sx), int(e), 7) < 0.4: person(d, sx, e + 14, int(sx * 3 + e), sit=True)
    room.b(draw)


def shelf(room, x0, x1, kind="bottles", y=1):
    """Regal an der Nordwand (auf der Wandflaeche)"""
    a, c = x0 * T, x1 * T; b = y * T

    def draw(d, im):
        d.rectangle([a, b + 4, c, b + 28], fill=(92, 62, 40), outline=P.INK)
        for row in (0, 1):
            yy = b + 15 + row * 12
            d.line([(a + 1, yy), (c - 1, yy)], fill=(140, 100, 66), width=2)
            x = a + 5; k = 0
            while x < c - 5:
                col = {"bottles": [P.TEAL, P.YELLOW, (150, 40, 50), (60, 120, 70), P.WH0, P.ORANGE], "wine": [(90, 20, 40), (60, 90, 50), (40, 30, 40)],
                       "goods": [P.RED, P.BLUE, P.YELLOW, P.TEAL, P.PINK, P.ORANGE, P.WH0], "light": [(250, 230, 170), (240, 200, 140)]}[kind]
                cc = col[int(N.hash2(int(x), row, 9) * len(col)) % len(col)]
                if kind == "goods": d.rectangle([x, yy - 8, x + 7, yy - 1], fill=cc, outline=P.INK); x += 10
                else: d.rectangle([x, yy - 8, x + 3, yy - 1], fill=cc); d.point((x + 1, yy - 9), fill=P.INK); x += 6
                k += 1
    room.wallart.append(draw)


def window(room, x0, x1, view="sea", y=1):
    a, c, b = x0 * T, x1 * T, y * T
    cols = {"sea": ((130, 214, 222), (70, 180, 200), (246, 232, 190)), "pond": ((170, 214, 236), (140, 190, 150), (150, 200, 150)),
            "garden": ((170, 214, 236), (110, 180, 90), (90, 160, 80)), "pool": ((170, 214, 236), (110, 216, 236), (240, 226, 196))}[view]

    def draw(d, im):
        d.rectangle([a + 2, b + 4, c - 2, b + 21], fill=cols[0], outline=P.INK)
        d.rectangle([a + 3, b + 13, c - 3, b + 20], fill=cols[1]); d.rectangle([a + 3, b + 18, c - 3, b + 20], fill=cols[2])
        x = a + 2
        while x < c - 2: d.line([(x, b + 4), (x, b + 21)], fill=(250, 250, 250), width=1); x += 26
        d.line([(a + 6, b + 7), (a + 16, b + 7)], fill=(255, 255, 255))
    room.wallart.append(draw)


def picture(room, x, kind="sea", y=1, w=1.4):
    a, b = x * T, y * T

    def draw(d, im):
        ww = w * T
        if kind == "tv":
            d.rectangle([a, b + 5, a + ww, b + 20], fill=(20, 22, 28), outline=P.INK)
            d.rectangle([a + 2, b + 7, a + ww - 2, b + 18], fill=(60, 150, 80)); d.line([(a + ww / 2, b + 7), (a + ww / 2, b + 18)], fill=(240, 240, 240))
            d.ellipse([a + ww / 2 - 4, b + 9, a + ww / 2 + 4, b + 16], outline=(240, 240, 240))
        elif kind == "mirror":
            d.rectangle([a, b + 3, a + ww, b + 21], fill=(214, 184, 96), outline=P.INK); d.rectangle([a + 3, b + 6, a + ww - 3, b + 18], fill=(196, 226, 236)); d.line([(a + 6, b + 16), (a + 12, b + 8)], fill=(255, 255, 255))
        elif kind == "dart":
            d.ellipse([a, b + 3, a + 18, b + 21], fill=(30, 30, 34), outline=P.INK); d.ellipse([a + 4, b + 7, a + 14, b + 17], fill=(200, 60, 50)); d.ellipse([a + 7, b + 10, a + 11, b + 14], fill=(240, 230, 200))
        elif kind == "sign":
            d.rectangle([a, b + 6, a + ww, b + 18], fill=(250, 246, 236), outline=P.INK)
            for i in range(int(ww / 7) - 1): d.rectangle([a + 4 + i * 7, b + 10, a + 8 + i * 7, b + 14], fill=P.INK)
        elif kind == "mural":
            d.rectangle([a, b + 3, a + ww, b + 21], fill=(34, 30, 40), outline=P.INK)
            for i in range(int(ww / 9)):
                cx = a + 6 + i * 9; cy = b + 8 + (i * 5) % 9
                d.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=[P.PINK, P.RED, P.ORANGE, P.YELLOW, (200, 80, 160)][i % 5]); d.point((cx, cy), fill=P.YELLOW)
                d.line([(cx, cy + 4), (cx - 2, b + 20)], fill=(60, 130, 70))
        elif kind == "panel":
            d.rectangle([a, b + 3, a + ww, b + 21], fill=(250, 236, 200), outline=(200, 180, 140))
            x = a + 4
            while x < a + ww - 2: d.line([(x, b + 4), (x, b + 20)], fill=(236, 214, 170)); x += 8
        else:
            d.rectangle([a, b + 4, a + ww, b + 20], fill=(150, 110, 70), outline=P.INK)
            d.rectangle([a + 2, b + 6, a + ww - 2, b + 18], fill=(70, 196, 206)); d.rectangle([a + 2, b + 14, a + ww - 2, b + 18], fill=(240, 226, 190))
            d.line([(a + 4, b + 11), (a + ww - 6, b + 12)], fill=(240, 250, 250))
    room.wallart.append(draw)


def sofa(room, x, y, w=2, col=(244, 238, 224), cush=(70, 120, 190), face="s"):
    room.block(x, y, x + w, y + 1)
    a, b = x * T, y * T

    def draw(d, im):
        ww = w * T
        shadow(d, a, b, a + ww, b + T - 4)
        d.rounded_rectangle([a + 1, b + 2, a + ww - 1, b + T - 4], 6, fill=col, outline=P.INK)
        if face == "s": d.rounded_rectangle([a + 1, b + 2, a + ww - 1, b + 12], 4, fill=dark(col, 0.86), outline=P.INK)
        else: d.rounded_rectangle([a + 1, b + T - 14, a + ww - 1, b + T - 4], 4, fill=dark(col, 0.86), outline=P.INK)
        for i in range(int(w)):
            cx = a + 16 + i * T
            d.rectangle([cx - 6, b + 13, cx + 6, b + 21], fill=cush, outline=dark(cush, 0.6)); d.rectangle([cx - 4, b + 15, cx - 1, b + 17], fill=(250, 250, 250))
            if N.hash2(int(cx), int(b), 3) < 0.3: person(d, cx, b + 26, int(cx + b), sit=True)
    room.b(draw)


def armchair(room, x, y, col=(120, 40, 50)):
    room.block(x, y, x + 1, y + 1, "~")
    a, b = x * T, y * T

    def draw(d, im):
        shadow(d, a + 3, b + 3, a + T - 3, b + T - 3)
        d.rounded_rectangle([a + 3, b + 3, a + T - 3, b + T - 3], 5, fill=col, outline=P.INK)
        d.rounded_rectangle([a + 7, b + 9, a + T - 7, b + T - 6], 3, fill=lite(col, 30))
        d.rectangle([a + 3, b + 3, a + T - 3, b + 8], fill=dark(col, 0.7))
        if N.hash2(int(a), int(b), 4) < 0.35: person(d, a + 16, b + 26, int(a * 3 + b), sit=True)
    room.b(draw)


def plant(room, x, y, kind="palm"):
    room.block(x, y, x + 1, y + 1)
    a, b = x * T + 16, y * T + 24

    def draw(d, im):
        shadow(d, a - 9, b - 8, a + 9, b)
        d.polygon([(a - 9, b - 12), (a + 9, b - 12), (a + 7, b), (a - 7, b)], fill=(250, 250, 246), outline=P.INK)
        if kind == "cactus":
            d.rounded_rectangle([a - 4, b - 34, a + 4, b - 12], 4, fill=(84, 150, 90), outline=(40, 90, 50))
            d.rounded_rectangle([a - 11, b - 28, a - 6, b - 18], 2, fill=(84, 150, 90), outline=(40, 90, 50)); d.rounded_rectangle([a + 6, b - 30, a + 11, b - 20], 2, fill=(84, 150, 90), outline=(40, 90, 50))
            d.point((a, b - 30), fill=P.PINK)
    room.b(draw)
    if kind != "cactus":
        def dt(d, im):
            spr, ax, ay = SP.palm(int(x * 7 + y) % 8, 26)
            im.alpha_composite(spr, (int(a - ax), int(b - 30 - ay))) if a - ax >= 0 and b - 30 - ay >= 0 and a - ax + spr.width <= im.width and b - 30 - ay + spr.height <= im.height else None
        room.t(dt)


def rug(room, x0, y0, x1, y1, col=(70, 120, 190), col2=(250, 246, 236)):
    a, b, c, e = x0 * T, y0 * T, x1 * T, y1 * T

    def draw(d, im):
        d.rectangle([a, b, c, e], fill=col, outline=dark(col, 0.6)); d.rectangle([a + 5, b + 5, c - 5, e - 5], outline=col2)
        x = a + 12
        while x < c - 8:
            d.polygon([(x, b + 10), (x + 5, (b + e) / 2), (x, e - 10), (x - 5, (b + e) / 2)], outline=col2); x += 18
    room.b(draw)


def lamp(room, x, y, kind="disc", col=(250, 236, 180)):
    """Haengelampe (Deck-Ebene): disc, rattan, chandelier, cone, cloud, orange, lantern"""
    a, b = x * T, y * T

    def draw(d, im):
        if kind == "chandelier":
            d.ellipse([a - 14, b - 14, a + 14, b + 14], outline=(214, 184, 96), width=2)
            for i in range(8):
                t = i * math.tau / 8; qx, qy = a + math.cos(t) * 12, b + math.sin(t) * 12
                d.ellipse([qx - 3, qy - 3, qx + 3, qy + 3], fill=(255, 250, 220), outline=(214, 184, 96))
            d.ellipse([a - 4, b - 4, a + 4, b + 4], fill=(255, 255, 240), outline=(214, 184, 96))
        elif kind == "rattan":
            d.ellipse([a - 15, b - 15, a + 15, b + 15], fill=(206, 170, 110, 235), outline=(120, 90, 50))
            for r in (5, 10): d.ellipse([a - r, b - r, a + r, b + r], outline=(150, 116, 70))
            for i in range(6): t = i * math.tau / 6; d.line([(a, b), (a + math.cos(t) * 15, b + math.sin(t) * 15)], fill=(150, 116, 70))
        elif kind == "cloud":
            for dx, dy, r in ((-8, 2, 9), (4, -3, 11), (12, 4, 8)): d.ellipse([a + dx - r, b + dy - r, a + dx + r, b + dy + r], fill=(255, 255, 255, 240), outline=(200, 206, 214))
        elif kind == "cone":
            d.ellipse([a - 9, b - 9, a + 9, b + 9], fill=(60, 62, 70), outline=P.INK); d.ellipse([a - 4, b - 4, a + 4, b + 4], fill=(255, 240, 180))
        elif kind == "lantern":
            d.rectangle([a - 7, b - 9, a + 7, b + 9], fill=(26, 26, 30), outline=P.INK); d.rectangle([a - 4, b - 6, a + 4, b + 6], fill=(255, 210, 120))
        elif kind == "beam":
            d.rectangle([a, b - 3, a + col * T, b + 2], fill=(62, 42, 28, 105))
        else:
            d.ellipse([a - 10, b - 10, a + 10, b + 10], fill=col + (235,), outline=dark(col, 0.6)); d.ellipse([a - 6, b - 7, a + 1, b - 1], fill=(255, 255, 255, 200))
    room.t(draw)


def buffet(room, x0, y0, x1, y1, topc=(246, 240, 226), front=(214, 198, 168), chef=False):
    counter(room, x0, y0, x1, y1, front=front, topc=topc, items="food")
    a, b, c = x0 * T, y0 * T, x1 * T
    if chef:
        room.b(lambda d, im: person(d, (a + c) / 2, b + 2, int(a + b), role="chef"))
    room.t(lambda d, im: d.rectangle([a + 4, b - 4, c - 4, b + 3], fill=(200, 230, 240, 150), outline=(150, 180, 196)))


def pooltable(room, x, y):
    room.block(x, y, x + 2, y + 1.3)
    a, b = x * T, y * T

    def draw(d, im):
        shadow(d, a, b, a + 62, b + 38)
        d.rectangle([a, b, a + 62, b + 38], fill=(104, 64, 36), outline=P.INK); d.rectangle([a + 5, b + 5, a + 57, b + 33], fill=(46, 140, 86))
        for qx, qy in ((a + 5, b + 5), (a + 31, b + 4), (a + 57, b + 5), (a + 5, b + 33), (a + 31, b + 34), (a + 57, b + 33)): d.ellipse([qx - 3, qy - 3, qx + 3, qy + 3], fill=(16, 18, 20))
        for i, cc in enumerate((P.YELLOW, P.RED, P.BLUE, (20, 20, 20), P.ORANGE, P.WH0)):
            qx, qy = a + 14 + (i * 17) % 40, b + 11 + (i * 11) % 18
            d.ellipse([qx - 2, qy - 2, qx + 2, qy + 2], fill=cc)
        d.line([(a + 38, b + 27), (a + 60, b + 42)], fill=(214, 184, 120), width=2)
    room.b(draw)


def water(room, x0, y0, x1, y1, col=(110, 216, 236), rim=(150, 152, 154)):
    room.block(x0, y0, x1, y1, "W")
    a, b, c, e = int(x0 * T), int(y0 * T), int(x1 * T), int(y1 * T)

    def draw(d, im):
        d.rectangle([a - 5, b - 5, c + 5, e + 5], fill=rim, outline=P.INK)
        d.rectangle([a, b, c, e], fill=col, outline=dark(col, 0.6))
        arr = np.asarray(im).copy()
        Y, X = np.mgrid[b + 2:e - 1, a + 2:c - 1]
        v = N.fbm(X, Y, 40, 601, 2)
        net = np.abs(v - 0.5) < 0.018
        sub = arr[b + 2:e - 1, a + 2:c - 1]
        sub[net] = (*lite(col, 60), 255)
        im.paste(Image.fromarray(arr, "RGBA"))
    room.b(draw)


def bed(room, x, y):
    room.block(x, y, x + 1.6, y + 2)
    a, b = x * T, y * T

    def draw(d, im):
        shadow(d, a, b, a + 50, b + 62)
        d.rectangle([a, b, a + 50, b + 10], fill=(214, 186, 140), outline=P.INK)
        d.rectangle([a, b + 8, a + 50, b + 62], fill=(252, 252, 250), outline=P.INK)
        d.rectangle([a + 4, b + 11, a + 23, b + 22], fill=(196, 110, 80), outline=(130, 70, 50)); d.rectangle([a + 27, b + 11, a + 46, b + 22], fill=(196, 110, 80), outline=(130, 70, 50))
        d.rectangle([a, b + 44, a + 50, b + 54], fill=(214, 198, 168))
    room.b(draw)


def gym(room, x, y, kind=0):
    room.block(x, y, x + 1, y + 1.6)
    a, b = x * T, y * T

    def draw(d, im):
        shadow(d, a + 4, b + 4, a + 28, b + 48)
        if kind == 0:      # Laufband
            d.rectangle([a + 5, b + 12, a + 27, b + 50], fill=(40, 42, 48), outline=P.INK); d.rectangle([a + 8, b + 16, a + 24, b + 46], fill=(88, 92, 100))
            d.rectangle([a + 4, b + 4, a + 28, b + 12], fill=(60, 64, 72), outline=P.INK); d.rectangle([a + 11, b + 6, a + 21, b + 10], fill=(120, 220, 160))
            if N.hash2(int(a), int(b), 5) < 0.6: person(d, a + 16, b + 38, int(a + b))
        elif kind == 1:    # Fahrrad
            d.ellipse([a + 6, b + 26, a + 26, b + 46], outline=(40, 42, 48), width=3); d.rectangle([a + 14, b + 10, a + 18, b + 32], fill=(200, 60, 50)); d.rectangle([a + 8, b + 8, a + 24, b + 12], fill=(40, 42, 48))
        else:              # Hantelbank
            d.rectangle([a + 9, b + 10, a + 23, b + 46], fill=(70, 74, 82), outline=P.INK)
            d.line([(a + 1, b + 16), (a + 31, b + 16)], fill=(170, 174, 180), width=2)
            for qx in (a + 1, a + 27): d.rectangle([qx, b + 11, qx + 4, b + 21], fill=(30, 32, 36))
    room.b(draw)


def column(room, x, y, col=(238, 232, 220)):
    room.block(x, y, x + 1, y + 1, "#")
    a, b = x * T, y * T
    room.b(lambda d, im: (d.rectangle([a + 6, b + 4, a + 26, b + 30], fill=col, outline=P.INK), d.rectangle([a + 4, b + 2, a + 28, b + 7], fill=lite(col, 10), outline=P.INK), d.rectangle([a + 8, b + 8, a + 12, b + 28], fill=lite(col, 14))))


def rack(room, x, y, w=2):
    """Verkaufsstaender: bunte Ware von oben"""
    room.block(x, y, x + w, y + 1)
    a, b = x * T, y * T

    def draw(d, im):
        ww = w * T
        shadow(d, a + 2, b + 4, a + ww - 2, b + 26)
        d.rectangle([a + 2, b + 4, a + ww - 2, b + 26], fill=(236, 228, 210), outline=P.INK)
        xq = a + 5; k = 0
        while xq < a + ww - 9:
            cc = [P.RED, P.BLUE, P.YELLOW, P.TEAL, P.PINK, P.ORANGE, P.WH0, P.PURPLE][int(N.hash2(int(xq), int(b), 6) * 8) % 8]
            d.rectangle([xq, b + 7, xq + 6, b + 23], fill=cc, outline=dark(cc, 0.6)); xq += 8; k += 1
    room.b(draw)


def stand(room, x, y, n=1, role="guest"):
    for i in range(n):
        room.b(lambda d, im, i=i: person(d, x * T + i * 15, y * T, int(x * 53 + y * 17 + i * 91), role=role))


def lounger(room, x, y, seed=1, occ=True):
    room.block(x, y, x + 0.8, y + 1.8, "~")
    a, b = int(x * T), int(y * T)

    def draw(d, im):
        shadow(d, a + 2, b + 2, a + 22, b + 54)
        d.rounded_rectangle([a + 2, b + 2, a + 22, b + 54], 4, fill=(160, 162, 168), outline=P.INK)
        d.rectangle([a + 5, b + 5, a + 19, b + 51], fill=(246, 246, 244)); d.rectangle([a + 5, b + 5, a + 19, b + 14], fill=(226, 230, 234))
        if occ:
            rng = N.rnd(seed); skin = P.SKIN[int(rng.integers(0, 6))]
            d.rectangle([a + 7, b + 18, a + 17, b + 48], fill=(252, 252, 252), outline=(190, 190, 190))
            d.rectangle([a + 8, b + 8, a + 16, b + 17], fill=skin, outline=P.INK); d.rectangle([a + 8, b + 7, a + 16, b + 10], fill=P.HAIR[int(rng.integers(0, 6))])
            d.rectangle([a + 9, b + 12, a + 15, b + 13], fill=(120, 200, 120))          # Gurkenmaske
    room.b(draw)
