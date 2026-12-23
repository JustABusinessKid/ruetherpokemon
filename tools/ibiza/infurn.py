"""Moebel und Wanddeko fuer die Innenraeume (inroom.py), Teil 1: Personen, Tische, Sitzmoebel, Tresen, Buffet, Lobby, Bar-Spiele, Pflanzen, Lampen.
Moebel: fn(room, x, y, w, h, **kw) mit dem Feld-Rechteck des Stuecks. Wanddeko: fn(room, d, im, px, py, pw, ph, **kw) auf der Wandflaeche.
Schraegsicht: Koerper haben Deckflaeche und Front (Hoehe in Pixeln), Licht von links oben."""
import math
import numpy as np
from PIL import Image, ImageDraw
import noise as N, pal as P, sprites as SP
from inroom import T, dark, lite

INK = P.INK
FOOD = [(200, 80, 50), (236, 200, 90), (120, 170, 80), (230, 150, 90), (250, 240, 220), (150, 90, 60), (226, 96, 110), (250, 170, 60)]
BOTTLE = [P.TEAL, P.YELLOW, (150, 40, 50), (60, 120, 70), P.WH0, P.ORANGE, (90, 60, 130), (200, 220, 240)]


def rng_of(*a):
    return N.rnd(int(sum((i + 1) * 7919 * int(v * 10) for i, v in enumerate(a))) & 0x7FFFFFFF)


def box(d, a, b, c, e, hgt, top, front=None, outline=INK):
    """Quader auf der Bodenflaeche (a,b)-(c,e), Hoehe hgt: Deckflaeche + Front"""
    front = front or dark(top, 0.78)
    d.rectangle([a, e - hgt, c, e], fill=front, outline=outline)
    d.rectangle([a, b - hgt, c, e - hgt], fill=top, outline=outline)
    d.line([(a + 2, b - hgt + 2), (c - 2, b - hgt + 2)], fill=lite(top, 16))


# ====================== Personen ======================
ROLE = {"staff": ((250, 250, 246), (40, 44, 56)), "chef": ((250, 250, 246), (60, 64, 76)), "bell": ((170, 40, 46), (40, 44, 56)), "spa": ((250, 250, 250), (240, 240, 240)),
        "anim": ((250, 200, 60), (60, 90, 160)), "dj": ((30, 30, 36), (30, 30, 36)), "clean": ((120, 170, 200), (60, 70, 90)), "robe": ((252, 252, 250), (252, 252, 250))}


def person(d, x, y, seed, role="guest", sit=False, back=False, kid=False):
    """Person, Fuesse bei (x, y). sit: ohne Beine (hinter/auf Moebel), back: von hinten."""
    r = N.rnd(seed)
    skin = P.SKIN[int(r.integers(0, 6))]; hair = P.HAIR[int(r.integers(0, 6))]
    cloth, pants = ROLE.get(role, (SP.SWIM[int(r.integers(0, 10))], [(70, 90, 130), (230, 220, 200), (60, 60, 66), (190, 80, 70), (240, 240, 236)][int(r.integers(0, 5))]))
    if not SP.mensch(d, "mensch", int(x), int(y), haut=skin, haar=hair, stoff=cloth, hose=pants, rolle=role, sitzt=sit, hinten=back, kind=kid): return
    x, y = int(x), int(y); k = 0.8 if kid else 1
    w = 5 if kid else 6
    if not sit:
        d.rectangle([x - 4, y - int(9 * k), x - 1, y], fill=pants); d.rectangle([x + 1, y - int(9 * k), x + 4, y], fill=pants)
        d.rectangle([x - 5, y - 1, x - 1, y], fill=(50, 40, 36)); d.rectangle([x + 1, y - 1, x + 5, y], fill=(50, 40, 36))
    t = y - (int(9 * k) if not sit else 3)
    d.rectangle([x - w, t - int(10 * k), x + w, t], fill=cloth, outline=INK)
    d.rectangle([x - w - 2, t - int(9 * k), x - w - 1, t - 2], fill=skin); d.rectangle([x + w + 1, t - int(9 * k), x + w + 2, t - 2], fill=skin)
    if role == "staff": d.rectangle([x - 1, t - 9, x + 1, t - 3], fill=(40, 44, 56))
    if role == "bell": d.line([(x, t - 9), (x, t - 1)], fill=(236, 200, 90))
    hb = t - int(10 * k)
    d.rectangle([x - 4, hb - 9, x + 4, hb], fill=skin if not back else hair, outline=INK)
    d.rectangle([x - 4, hb - 10, x + 4, hb - 6], fill=hair)
    if not back: d.point((x - 2, hb - 4), fill=INK); d.point((x + 2, hb - 4), fill=INK)
    if role == "chef": d.rectangle([x - 5, hb - 17, x + 5, hb - 10], fill=(255, 255, 255), outline=(170, 170, 170))
    if role == "bell": d.rectangle([x - 4, hb - 12, x + 4, hb - 9], fill=(170, 40, 46), outline=INK)
    if role == "dj": d.arc([x - 6, hb - 12, x + 6, hb], 180, 360, fill=(30, 30, 36), width=2)


def who(role="guest", n=1, kid=False, back=False, dx=0.5, dy=0.8):
    """Legendeneintrag: stehende Person(en) auf dem Feld (begehbar bleibt es nicht)"""
    def item(room, x, y, w, h, **kw):
        for i in range(n):
            px, py = (x + dx) * T + i * 13, (y + dy) * T + (i % 2) * 4
            room.add(py, lambda d, im, px=px, py=py, i=i: (SP.PEOPLE and room.shadow(px - 6, py - 3, px + 6, py, 1), person(d, px, py, int(px * 3 + py * 7 + i), role, kid=kid, back=back)))
    return item


# ====================== Stuehle, Tische ======================
def chair(d, x, y, col, back="n", style="wood"):
    if style == "wire":
        d.rectangle([x - 6, y - 6, x + 6, y + 6], outline=col); d.line([(x - 6, y), (x + 6, y)], fill=col); d.line([(x, y - 6), (x, y + 6)], fill=col); return
    d.rectangle([x - 6, y - 6, x + 6, y + 6], fill=col, outline=INK)
    d.rectangle([x - 4, y - 4, x + 3, y + 2], fill=lite(col, 26))
    hb = 5 if style == "high" else 3
    bx = {"n": (x - 6, y - 6 - hb, x + 6, y - 5), "s": (x - 6, y + 5, x + 6, y + 6 + hb), "w": (x - 6 - hb, y - 6, x - 5, y + 6), "e": (x + 5, y - 6, x + 6 + hb, y + 6)}[back]
    d.rectangle(bx, fill=dark(col, 0.68), outline=INK)
    if style == "rattan": d.line([(x - 4, y - 1), (x + 4, y - 1)], fill=dark(col, 0.8)); d.line([(x - 1, y - 4), (x - 1, y + 4)], fill=dark(col, 0.8))


def setting(d, x, y, r):
    """Gedeck: Teller mit Essen, Glas"""
    d.ellipse([x - 4, y - 3, x + 4, y + 3], fill=(252, 252, 252), outline=(170, 170, 170))
    if r.random() < 0.75: d.rectangle([x - 2, y - 1, x + 1, y + 1], fill=FOOD[int(r.integers(0, len(FOOD)))])
    if r.random() < 0.6: d.rectangle([x + 5, y - 4, x + 6, y - 1], fill=[(236, 200, 90), (200, 60, 60), (230, 236, 244), (250, 160, 70)][int(r.integers(0, 4))], outline=(120, 120, 130))


def table(shape="round", top=(226, 196, 150), cloth=None, chairc=(96, 168, 172), style="wood", guests=0.55, seats=4, deco=None, lamp=None, sets=True, check=None, runner=None):
    """Tisch: 1 Feld = Tisch mit Stuehlen ringsum; laengere Stuecke = Tafel mit Stuhlreihen."""
    def item(room, x, y, w, h):
        cx, cy = (x + w / 2) * T, (y + h / 2) * T
        hw, hh = w * T / 2 - (4 if w > 1 else 3), h * T / 2 - (4 if h > 1 else 3)
        if w == 1 and h == 1: hw = hh = 13
        r0 = rng_of(x, y, 3)
        seat = []
        if w == 1 and h == 1:
            seat = [(0, -hh - 8, "n"), (0, hh + 9, "s"), (-hw - 9, 0, "w"), (hw + 9, 0, "e")]
            seat = [] if seats == 0 else [seat[1]] if seats == 1 else seat[:2] if seats == 2 else [seat[2], seat[3]] if seats == -2 else seat
        elif w >= h:
            n = max(1, int(w * T / 26))
            for i in range(n):
                sx = -hw + (i + 0.5) * 2 * hw / n
                seat += [(sx, -hh - 8, "n"), (sx, hh + 9, "s")]
        else:
            n = max(1, int(h * T / 26))
            for i in range(n):
                sy = -hh + (i + 0.5) * 2 * hh / n
                seat += [(-hw - 9, sy, "w"), (hw + 9, sy, "e")]
        occ = [r0.random() < guests for _ in seat]
        c = cloth or top
        room.spot("tisch", cx, cy)
        for (dx, dy, bk), o in zip(seat, occ): room.spot("sitz", cx + dx, cy + dy, occ=o)

        def draw(d, im):
            r = rng_of(x, y, 3)
            for (dx, dy, bk), o in zip(seat, occ):
                if bk == "n":
                    chair(d, cx + dx, cy + dy, chairc, bk, style)
                    if o: person(d, cx + dx, cy + dy + 5, int(x * 97 + y * 31 + dx), sit=True)
            for (dx, dy, bk), o in zip(seat, occ):
                if bk in ("w", "e"):
                    chair(d, cx + dx, cy + dy, chairc, bk, style)
                    if o: person(d, cx + dx, cy + dy + 5, int(x * 97 + y * 31 + dx + dy), sit=True)
            room.shadow(cx - hw, cy - hh, cx + hw, cy + hh + 3, shape == "round")
            if shape == "round" and w == 1 and h == 1:
                d.ellipse([cx - hw, cy - hh - 3, cx + hw, cy + hh - 3], fill=c, outline=INK)
                d.ellipse([cx - hw + 3, cy - hh, cx + 2, cy], fill=lite(c, 14))
                if cloth: d.arc([cx - hw, cy - hh + 1, cx + hw, cy + hh + 1], 20, 160, fill=dark(c, 0.8), width=2)
            else:
                d.rectangle([cx - hw, cy - hh - 3, cx + hw, cy + hh - 3], fill=c, outline=INK)
                d.rectangle([cx - hw, cy + hh - 3, cx + hw, cy + hh + 1], fill=dark(c, 0.8), outline=INK)
                d.line([(cx - hw + 2, cy - hh - 1), (cx + hw - 2, cy - hh - 1)], fill=lite(c, 16))
            if check:           # karierte Decke
                for q in range(int(cx - hw) + 2, int(cx + hw), 4): d.line([(q, cy - hh - 2), (q, cy + hh - 4)], fill=check)
                for q in range(int(cy - hh) - 1, int(cy + hh) - 3, 4): d.line([(cx - hw + 1, q), (cx + hw - 1, q)], fill=check)
            if runner: d.rectangle([cx - 4, cy - hh - 2, cx + 4, cy + hh - 4], fill=runner)
            if sets:
                for (dx, dy, bk), o in zip(seat, occ):
                    if o or r.random() < 0.3:
                        k = 0.55 if bk in ("n", "s") else 0.5
                        setting(d, cx + dx * (0.45 if bk in ("w", "e") else 1) * (1 if bk in ("n", "s") else 1), cy - 3 + (dy * k if bk in ("n", "s") else dy), r)
            if deco == "candle": d.rectangle([cx - 1, cy - 9, cx + 1, cy - 4], fill=(250, 246, 230)); d.point((cx, cy - 10), fill=(255, 200, 60))
            elif deco == "flower": d.rectangle([cx - 2, cy - 6, cx + 2, cy - 2], fill=(250, 250, 250), outline=(150, 150, 150)); d.ellipse([cx - 4, cy - 12, cx + 4, cy - 5], fill=[P.PINK, (90, 130, 220), P.YELLOW][int(x + y) % 3])
            elif deco == "number": d.rectangle([cx - 3, cy - 8, cx + 3, cy - 3], fill=(40, 40, 46)); d.point((cx, cy - 6), fill=(250, 250, 250))
            for (dx, dy, bk), o in zip(seat, occ):
                if bk == "s":
                    chair(d, cx + dx, cy + dy, chairc, bk, style)
                    if o: person(d, cx + dx, cy + dy + 6, int(x * 97 + y * 31 + dx + 5), sit=True, back=True)
        room.add(cy + hh + 12, draw)
        if lamp: lampat(room, cx, cy - 6, lamp)
    return item


# ====================== Sitzmoebel ======================
def sofa(col=(244, 238, 224), cush=(70, 120, 190), face="s", guests=0.3):
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        for i in range(w if face in ("s", "n") else h):
            qx, qy = (a + 16 + i * T, (b + e) // 2 + (3 if face == "s" else -3)) if face in ("s", "n") else ((a + c) // 2 + (3 if face == "e" else -3), b + 16 + i * T)
            room.spot("sitz", qx, qy, occ=N.hash2(int(qx), int(qy), 3) < guests)

        def draw(d, im):
            room.shadow(a + 1, b + 4, c - 1, e - 2)
            d.rounded_rectangle([a + 1, b + 3, c - 1, e - 3], 6, fill=col, outline=INK)
            bk = {"s": (a + 1, b + 3, c - 1, b + 12), "n": (a + 1, e - 12, c - 1, e - 3), "e": (a + 1, b + 3, a + 10, e - 3), "w": (c - 10, b + 3, c - 1, e - 3)}[face]
            d.rounded_rectangle(bk, 4, fill=dark(col, 0.84), outline=INK)
            horiz = face in ("s", "n")
            n = w if horiz else h
            for i in range(n):
                qx, qy = (a + 16 + i * T, (b + e) // 2 + (3 if face == "s" else -3)) if horiz else ((a + c) // 2 + (3 if face == "e" else -3), b + 16 + i * T)
                d.line([(qx + (15 if horiz else 0), qy - 8), (qx + (15 if horiz else 0), qy + 8)] if horiz and i < n - 1 else [(qx, qy), (qx, qy)], fill=dark(col, 0.8))
                if (i + x + y) % 2 == 0: d.rectangle([qx - 5, qy - 4, qx + 5, qy + 4], fill=cush, outline=dark(cush, 0.6)); d.line([(qx - 3, qy - 2), (qx + 1, qy - 2)], fill=lite(cush, 60))
                if N.hash2(int(qx), int(qy), 3) < guests: person(d, qx, qy + 9, int(qx + qy * 3), sit=True, back=face == "n")
        room.add(e - 2, draw)
    return item


def armchair(col=(120, 40, 50), guests=0.35, face="s"):
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("sitz", a + 16, b + 18, occ=N.hash2(int(a), int(b), 4) < guests)

        def draw(d, im):
            room.shadow(a + 3, b + 5, a + T - 3, b + T - 3)
            d.rounded_rectangle([a + 3, b + 3, a + T - 3, b + T - 3], 5, fill=col, outline=INK)
            d.rounded_rectangle([a + 7, b + 10, a + T - 7, b + T - 6], 3, fill=lite(col, 30))
            bk = {"s": (a + 3, b + 3, a + T - 3, b + 9), "n": (a + 3, b + T - 9, a + T - 3, b + T - 3), "e": (a + 3, b + 3, a + 9, b + T - 3), "w": (a + T - 9, b + 3, a + T - 3, b + T - 3)}[face]
            d.rounded_rectangle(bk, 3, fill=dark(col, 0.7), outline=INK)
            if N.hash2(int(a), int(b), 4) < guests: person(d, a + 16, b + 27, int(a * 3 + b), sit=True, back=face == "n")
        room.add(b + T - 3, draw)
    return item


def pouf(col=(64, 190, 186), kind="pouf"):
    def item(room, x, y, w, h):
        cx, cy = x * T + 16, y * T + 18
        room.spot("sitz", cx, cy, occ=N.hash2(int(cx), int(cy), 4) < 0.3)

        def draw(d, im):
            room.shadow(cx - 11, cy - 6, cx + 11, cy + 9, 1)
            if kind == "beanbag":
                d.ellipse([cx - 13, cy - 9, cx + 13, cy + 10], fill=col, outline=INK); d.ellipse([cx - 8, cy - 8, cx + 4, cy], fill=lite(col, 30)); d.arc([cx - 9, cy - 2, cx + 9, cy + 8], 20, 160, fill=dark(col, 0.7))
            else:
                d.ellipse([cx - 11, cy - 2, cx + 11, cy + 10], fill=dark(col, 0.75), outline=INK); d.ellipse([cx - 11, cy - 8, cx + 11, cy + 4], fill=col, outline=INK); d.ellipse([cx - 7, cy - 6, cx + 1, cy - 1], fill=lite(col, 30))
            if N.hash2(int(cx), int(cy), 4) < 0.3: person(d, cx, cy + 4, int(cx + cy), sit=True, kid=kind == "beanbag")
        room.add(cy + 10, draw)
    return item


def rug(col=(70, 120, 190), col2=(250, 246, 236), kind="border"):
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 3, y * T + 3, (x + w) * T - 3, (y + h) * T - 3

        def draw(d, im):
            d.rectangle([a, b, c, e], fill=col, outline=dark(col, 0.6)); d.rectangle([a + 5, b + 5, c - 5, e - 5], outline=col2)
            if kind == "border":
                q = a + 14
                while q < c - 10:
                    d.polygon([(q, b + 10), (q + 5, (b + e) / 2), (q, e - 10), (q - 5, (b + e) / 2)], outline=col2); q += 18
            else:
                for i in range(int((e - b) / 8)): d.line([(a + 6, b + 8 + i * 8), (c - 6, b + 8 + i * 8)], fill=col2 if i % 2 else dark(col, 0.85))
            for q in range(int(a), int(c), 4): d.line([(q, b - 2), (q, b)], fill=col2); d.line([(q, e), (q, e + 2)], fill=col2)
        room.add(b - 1000, draw)
    return item


# ====================== Tresen, Bar, Buffet ======================
FRONT = {"scale": (64, 186, 190), "brickmosaic": (190, 70, 60), "gold": (206, 160, 96), "weave": (176, 130, 80), "led": (150, 104, 62), "stone": (226, 214, 190),
         "wood": (150, 104, 62), "green": (30, 92, 70), "mosaic": (176, 124, 76), "travertine": (236, 224, 198), "dark": (56, 46, 42), "steel": (150, 156, 164),
         "white": (246, 244, 238), "black": (34, 34, 40), "teal": (60, 150, 150), "bamboo": (206, 170, 100), "red": (160, 50, 50), "blue": (60, 110, 170)}


def _front(d, a, e, c, hgt, kind):
    col = FRONT[kind]
    d.rectangle([a, e - hgt, c, e], fill=col, outline=INK)
    if kind == "green":
        for q in range(int(a) + 3, int(c), 4): d.line([(q, e - hgt + 1), (q, e - 1)], fill=lite(col, 24) if (q // 4) % 3 == 0 else dark(col, 0.8))
    elif kind == "mosaic":
        for q in range(int(a) + 1, int(c) - 3, 5):
            for v in range(int(e - hgt) + 1, int(e) - 3, 5): d.rectangle([q, v, q + 3, v + 3], fill=[lite(col, 30), col, dark(col, 0.75)][int(N.hash2(q, v, 5) * 3) % 3])
    elif kind == "travertine":
        d.line([(a + 3 + i * 6, e - 4 - (2 if i % 2 else 0)) for i in range(int((c - a - 6) / 6) + 1)], fill=(255, 220, 140), width=2)
        d.line([(a + 2, e - hgt + 4), (c - 2, e - hgt + 4)], fill=dark(col, 0.9))
    elif kind in ("wood", "dark", "bamboo", "red", "blue", "teal"):
        for q in range(int(a) + 8, int(c), 12): d.line([(q, e - hgt + 1), (q, e - 1)], fill=dark(col, 0.8))
    elif kind == "scale":          # tuerkises Schuppenmosaik
        for q in range(int(a) + 1, int(c) - 2, 4):
            for v in range(int(e - hgt) + 1, int(e) - 2, 3):
                d.point((q + (v % 2) * 2, v), fill=lite(col, 40)); d.point((q + (v % 2) * 2 + 1, v + 1), fill=dark(col, 0.75))
    elif kind == "brickmosaic":
        for q in range(int(a) + 1, int(c) - 3, 6):
            for v in range(int(e - hgt) + 1, int(e) - 2, 4): d.rectangle([q + (v // 4 % 2) * 3, v, q + 4 + (v // 4 % 2) * 3, v + 2], fill=(250, 244, 236) if (q // 6 + v // 4) % 3 == 0 else lite(col, 20))
    elif kind in ("gold", "weave", "stone"):
        for q in range(int(a) + 4, int(c), 8):
            d.line([(q, e - hgt + 1), (q, e - 1)], fill=dark(col, 0.82))
            if kind == "weave": d.line([(q - 4, e - hgt / 2), (q, e - hgt / 2)], fill=lite(col, 30))
    elif kind == "led":
        for q in range(int(a) + 8, int(c), 12): d.line([(q, e - hgt + 1), (q, e - 5)], fill=dark(col, 0.8))
        d.line([(a + 2, e - 3), (c - 2, e - 3)], fill=(255, 214, 90), width=2)
    elif kind == "steel":
        d.line([(a + 2, e - hgt + 3), (c - 2, e - hgt + 3)], fill=(210, 214, 220)); d.line([(a + 2, e - 3), (c - 2, e - 3)], fill=(110, 116, 124))


def _tops(d, r, a, b, c, e, items):
    """Dinge auf einer Tresenplatte"""
    n = max(1, int((c - a) / 20))
    for i in range(n):
        qx = a + 11 + i * (c - a - 20) / max(1, n - 1) if n > 1 else (a + c) / 2
        qy = b + 5 + (i % 2) * max(0, (e - b - 14)) * 0.5
        it = items[i % len(items)] if isinstance(items, (list, tuple)) else items
        if it == "bottles":
            for k in range(2): d.rectangle([qx - 4 + k * 5, qy - 5, qx - 2 + k * 5, qy + 2], fill=BOTTLE[int(r.integers(0, len(BOTTLE)))], outline=INK)
        elif it == "food":
            d.rectangle([qx - 8, qy - 4, qx + 8, qy + 4], fill=(206, 210, 216), outline=(110, 114, 122)); d.rectangle([qx - 6, qy - 2, qx + 6, qy + 2], fill=FOOD[int(r.integers(0, len(FOOD)))])
        elif it == "chafing":
            d.rectangle([qx - 9, qy - 3, qx + 9, qy + 5], fill=(170, 176, 184), outline=INK); d.pieslice([qx - 9, qy - 10, qx + 9, qy + 4], 180, 360, fill=(214, 218, 224), outline=INK); d.rectangle([qx - 1, qy - 11, qx + 1, qy - 9], fill=INK)
        elif it == "salad":
            d.ellipse([qx - 7, qy - 4, qx + 7, qy + 5], fill=(250, 250, 250), outline=(150, 150, 150)); d.ellipse([qx - 5, qy - 2, qx + 5, qy + 3], fill=[(120, 180, 80), (220, 70, 60), (250, 210, 90), (150, 60, 110)][int(r.integers(0, 4))])
        elif it == "bread":
            d.ellipse([qx - 8, qy - 3, qx + 8, qy + 5], fill=(170, 120, 70), outline=INK)
            for k in (-4, 0, 4): d.ellipse([qx + k - 3, qy - 4, qx + k + 3, qy + 1], fill=(226, 176, 100), outline=(150, 100, 50))
        elif it == "cake":
            d.rectangle([qx - 8, qy - 5, qx + 8, qy + 4], fill=(196, 224, 238), outline=(120, 150, 170)); d.rectangle([qx - 5, qy - 2, qx + 5, qy + 2], fill=[P.PINK, (120, 80, 50), P.YELLOW, (250, 250, 240)][i % 4]); d.point((qx, qy - 3), fill=P.RED)
        elif it == "fruit":
            for k, cc in enumerate(((240, 150, 40), (220, 50, 50), (250, 220, 80), (120, 180, 70))): d.ellipse([qx - 7 + k * 4, qy - 3 + (k % 2) * 3, qx - 3 + k * 4, qy + 1 + (k % 2) * 3], fill=cc, outline=dark(cc, 0.6))
        elif it == "plates":
            for k in range(3): d.ellipse([qx - 6, qy - 1 - k * 2, qx + 6, qy + 4 - k * 2], fill=(252, 252, 252), outline=(160, 160, 160))
        elif it == "glasses":
            for k in range(4): d.rectangle([qx - 7 + k * 4, qy - 3, qx - 5 + k * 4, qy + 2], fill=(214, 236, 244), outline=(140, 170, 190))
        elif it == "juice":
            for k, cc in enumerate(((250, 160, 50), (240, 220, 90), (220, 70, 80))): d.rectangle([qx - 8 + k * 6, qy - 9, qx - 4 + k * 6, qy + 3], fill=cc, outline=INK); d.rectangle([qx - 8 + k * 6, qy - 11, qx - 4 + k * 6, qy - 9], fill=(60, 60, 66))
        elif it == "coffee":
            d.rectangle([qx - 7, qy - 10, qx + 7, qy + 3], fill=(60, 62, 70), outline=INK); d.rectangle([qx - 5, qy - 8, qx + 5, qy - 5], fill=(200, 204, 210)); d.rectangle([qx - 2, qy - 2, qx + 2, qy + 2], fill=(250, 250, 250))
        elif it == "taps":
            for k in (-4, 4): d.rectangle([qx + k - 1, qy - 9, qx + k + 1, qy + 1], fill=(214, 184, 96), outline=INK); d.rectangle([qx + k - 2, qy - 11, qx + k + 2, qy - 9], fill=(30, 30, 36))
        elif it == "monitor":
            d.rectangle([qx - 7, qy - 9, qx + 7, qy], fill=(30, 34, 42), outline=INK); d.rectangle([qx - 5, qy - 7, qx + 5, qy - 2], fill=(120, 190, 230)); d.rectangle([qx - 2, qy, qx + 2, qy + 2], fill=(90, 94, 102))
        elif it == "register":
            d.rectangle([qx - 7, qy - 6, qx + 7, qy + 3], fill=(70, 74, 82), outline=INK); d.rectangle([qx - 5, qy - 10, qx + 3, qy - 6], fill=(120, 220, 160), outline=INK)
        elif it == "flowers":
            d.rectangle([qx - 3, qy - 3, qx + 3, qy + 3], fill=(250, 250, 250), outline=(150, 150, 150)); d.ellipse([qx - 6, qy - 12, qx + 6, qy - 2], fill=[(90, 130, 220), P.PINK, (250, 250, 250)][i % 3], outline=dark((90, 130, 220), 0.6))
        elif it == "bell":
            d.pieslice([qx - 4, qy - 5, qx + 4, qy + 3], 180, 360, fill=(214, 184, 96), outline=INK)
        elif it == "towels":
            for k in range(3): d.rounded_rectangle([qx - 7, qy - 2 - k * 3, qx + 7, qy + 2 - k * 3], 2, fill=(252, 252, 252), outline=(180, 180, 180))
        elif it == "ice":
            d.rectangle([qx - 8, qy - 4, qx + 8, qy + 4], fill=(170, 176, 184), outline=INK); d.rectangle([qx - 6, qy - 2, qx + 6, qy + 2], fill=(224, 240, 250))
            for k in (-3, 2): d.rectangle([qx + k - 1, qy - 6, qx + k + 1, qy - 1], fill=BOTTLE[int(r.integers(0, 8))], outline=INK)
        elif it == "decks":
            for k in (-7, 7): d.ellipse([qx + k - 5, qy - 5, qx + k + 5, qy + 5], fill=(26, 26, 30), outline=INK); d.point((qx + k, qy), fill=(250, 250, 250))
            d.rectangle([qx - 2, qy - 4, qx + 2, qy + 4], fill=(90, 94, 102))
        elif it == "bust":
            d.rectangle([qx - 3, qy - 1, qx + 3, qy + 3], fill=(60, 44, 34), outline=INK); d.ellipse([qx - 4, qy - 10, qx + 4, qy - 1], fill=(96, 70, 50), outline=INK)
        elif it == "sushi":
            d.rectangle([qx - 8, qy - 3, qx + 8, qy + 4], fill=(40, 40, 46), outline=INK)
            for k in range(3): d.rectangle([qx - 6 + k * 5, qy - 1, qx - 3 + k * 5, qy + 2], fill=[(250, 250, 250), (240, 130, 90), (250, 250, 250)][k]); d.point((qx - 5 + k * 5, qy - 1), fill=[(240, 120, 80), (60, 140, 80), (220, 60, 60)][k])
        elif it == "nachos":
            d.ellipse([qx - 8, qy - 3, qx + 8, qy + 5], fill=(250, 250, 250), outline=(150, 150, 150))
            for k in range(5): d.polygon([(qx - 6 + k * 3, qy + 2), (qx - 4 + k * 3, qy - 3), (qx - 2 + k * 3, qy + 2)], fill=(240, 196, 80), outline=(190, 140, 40))
            d.point((qx, qy + 1), fill=P.RED)
        elif it == "hotdog":
            for k in (-3, 3): d.rounded_rectangle([qx - 8, qy + k - 2, qx + 8, qy + k + 2], 2, fill=(226, 176, 100), outline=(150, 100, 50)); d.line([(qx - 6, qy + k), (qx + 6, qy + k)], fill=(190, 70, 50))
        elif it == "papers":
            d.rectangle([qx - 5, qy - 3, qx + 5, qy + 3], fill=(252, 252, 252), outline=(160, 160, 160)); d.line([(qx - 3, qy - 1), (qx + 3, qy - 1)], fill=(120, 120, 130)); d.line([(qx - 3, qy + 1), (qx + 1, qy + 1)], fill=(120, 120, 130))


BUFFET = {"chafing", "food", "salad", "fruit", "cake", "juice", "plates"}     # Tresen mit Essen zum Selbstholen = Buffet (Ortsverzeichnis)


def counter(front="wood", top=(246, 240, 226), items="bottles", stools=None, stoolc=(250, 250, 246), staff=0, role="staff", hgt=14, guard=False, lampk=None, sit=0.45, lamps=0):
    """Tresen als Feldstueck. stools: 'n'|'s'|'w'|'e' Hocker auf dieser Seite (ragen ins Nachbarfeld), staff hinter dem Tresen (Gegenseite)."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        # Stellen: Hocker = Thekenplaetze; ohne Hocker je Feld ein Tresenstueck (orte.py macht daraus Stehplaetze davor); Personal dahinter
        if stools in ("n", "s"):
            for i in range(int(w * T / 26)):
                sx = a + 14 + i * 26; sy = b - 14 if stools == "n" else e + 11
                room.spot("theke", sx, sy, occ=N.hash2(int(sx), int(b if stools == "n" else e), 7) < sit)
        elif stools in ("w", "e"):
            for i in range(int(h * T / 26)):
                sy = b + 12 + i * 26; sx = a - 12 if stools == "w" else c + 12
                room.spot("theke", sx, sy, occ=N.hash2(int(sx), int(sy), 7) < sit)
        else:
            its = [items] if isinstance(items, str) else list(items or [""])
            cells = [(x + i, y + j) for j in range(h) for i in range(w)]
            for k, (qx, qy) in enumerate(cells): room.spot("tresen", (qx + 0.5) * T, (qy + 0.5) * T, its[k * len(its) // len(cells)], bool(guard) or bool(BUFFET & set(its)), staff > 0)
        for i in range(staff): room.spot("personal", a + (c - a) * (i + 0.5) / staff, e + 12 if stools == "n" else b + 3, role)

        def draw(d, im):
            r = rng_of(x, y, 7)
            if stools == "n":
                for i in range(int(w * T / 26)):
                    sx = a + 14 + i * 26; d.ellipse([sx - 7, b - 20, sx + 7, b - 8], fill=stoolc, outline=INK)
                    if N.hash2(int(sx), int(b), 7) < sit: person(d, sx, b - 10, int(sx * 3 + b), sit=True)
            for i in range(staff):
                sx = a + (c - a) * (i + 0.5) / staff
                if stools != "n": person(d, sx, b + 3, int(sx + b * 7), role, sit=True)
            room.shadow(a, b, c, e)
            box(d, a, b + hgt, c, e, hgt, top, FRONT[front])
            _front(d, a, e, c, hgt, front)
            if items: _tops(d, r, a + 2, b + 2, c - 2, e - hgt, items)
            for i in range(staff):
                sx = a + (c - a) * (i + 0.5) / staff
                if stools == "n": person(d, sx, e + 12, int(sx + b * 7), role)
            if stools == "s":
                for i in range(int(w * T / 26)):
                    sx = a + 14 + i * 26; d.ellipse([sx - 7, e + 5, sx + 7, e + 17], fill=stoolc, outline=INK); d.line([(sx, e + 17), (sx, e + 21)], fill=INK)
                    if N.hash2(int(sx), int(e), 7) < sit: person(d, sx, e + 16, int(sx * 3 + e), sit=True, back=True)
            if stools in ("w", "e"):
                for i in range(int(h * T / 26)):
                    sy = b + 12 + i * 26; sx = a - 12 if stools == "w" else c + 12
                    d.ellipse([sx - 7, sy - 6, sx + 7, sy + 6], fill=stoolc, outline=INK)
                    if N.hash2(int(sx), int(sy), 7) < sit: person(d, sx, sy + 4, int(sx * 3 + sy), sit=True)
        room.add(e + (18 if stools == "s" else 0), draw)
        if guard: room.top(lambda d, im: (d.rectangle([a + 4, b - 6, c - 4, b + 2], fill=(206, 234, 244, 150), outline=(150, 184, 200, 255)), d.line([(a + 8, b - 4), (c - 30, b - 4)], fill=(255, 255, 255, 200))))
        if lampk:
            n = lamps or max(1, w // 2)
            for i in range(n): lampat(room, a + (i + 0.5) * (c - a) / n, b + 4, lampk)
    return item


def island(front="green", top=(236, 230, 214), stoolc=(250, 250, 246), staff=2, sit=0.5):
    """Runde Inselbar: Ring-Tresen im Feldrechteck, Personal innen, Hocker aussen herum"""
    def item(room, x, y, w, h):
        cx, cy = (x + w / 2) * T, (y + h / 2) * T; rx, ry = w * T / 2 - 12, h * T / 2 - 12
        col = FRONT[front]
        for i in range(int((rx + ry) * 3.14 / 30)):
            t = i * math.tau / int((rx + ry) * 3.14 / 30); up = math.sin(t) < 0.2
            sx, sy = cx + math.cos(t) * (rx + 13), cy + (0 if up else 12) + math.sin(t) * (ry + 11)
            room.spot("theke", sx, sy, occ=N.hash2(int(sx), int(sy), 7) < sit)
        for i in range(staff): room.spot("personal", cx - rx * 0.4 + i * rx * 0.8 / max(1, staff - 1), cy + 6, "staff")

        def draw(d, im):
            r = rng_of(x, y, 9)
            for i in range(int((rx + ry) * 3.14 / 30)):
                t = i * math.tau / int((rx + ry) * 3.14 / 30); sx, sy = cx + math.cos(t) * (rx + 13), cy + math.sin(t) * (ry + 11)
                if math.sin(t) < 0.2:
                    d.ellipse([sx - 6, sy - 5, sx + 6, sy + 5], fill=stoolc, outline=INK)
                    if N.hash2(int(sx), int(sy), 7) < sit: person(d, sx, sy + 4, int(sx * 5 + sy), sit=True)
            room.shadow(cx - rx, cy - ry, cx + rx, cy + ry + 8, 1)
            d.ellipse([cx - rx, cy - ry + 12, cx + rx, cy + ry + 12], fill=col, outline=INK)
            if front == "green":
                for q in range(int(cx - rx) + 3, int(cx + rx), 4):
                    yy = cy + 12 + ry * math.sqrt(max(0, 1 - ((q - cx) / rx) ** 2)); d.line([(q, yy - 11), (q, yy - 1)], fill=lite(col, 24) if (q // 4) % 3 == 0 else dark(col, 0.8))
            d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=top, outline=INK)
            d.ellipse([cx - rx + 13, cy - ry + 11, cx + rx - 13, cy + ry - 9], fill=(92, 84, 76), outline=INK)
            for i in range(staff):
                person(d, cx - rx * 0.4 + i * rx * 0.8 / max(1, staff - 1), cy + 6, int(cx + i * 31), "staff", sit=True)
            for i in range(10):
                t = i * math.tau / 10 + 0.3; qx, qy = cx + math.cos(t) * (rx - 6), cy + math.sin(t) * (ry - 5)
                if i % 3 == 0: d.rectangle([qx - 1, qy - 6, qx + 1, qy], fill=BOTTLE[int(r.integers(0, 8))], outline=INK)
                elif i % 3 == 1: d.rectangle([qx - 2, qy - 3, qx + 2, qy + 1], fill=(214, 236, 244), outline=(140, 170, 190))
            for i in range(int((rx + ry) * 3.14 / 30)):
                t = i * math.tau / int((rx + ry) * 3.14 / 30); sx, sy = cx + math.cos(t) * (rx + 13), cy + 12 + math.sin(t) * (ry + 11)
                if math.sin(t) >= 0.2:
                    d.ellipse([sx - 6, sy - 5, sx + 6, sy + 5], fill=stoolc, outline=INK)
                    if N.hash2(int(sx), int(sy), 7) < sit: person(d, sx, sy + 5, int(sx * 5 + sy), sit=True, back=True)
        room.add(cy + ry + 24, draw)
        room.top(lambda d, im: (d.ellipse([cx - rx * 0.5, cy - ry * 0.6 - 26, cx + rx * 0.5, cy + ry * 0.2 - 26], outline=(250, 236, 180, 255), width=3), ))
        room.lamp(cx, cy, rx + 60, 1.0)
    return item


def grill(kind="grill"):
    """Show-Cooking: Platte mit Flammen, Koch dahinter"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        for i in range(w): room.spot("tresen", (x + i + 0.5) * T, (y + 0.5) * T, kind, True, True)
        for i in range(max(1, w // 2)): room.spot("personal", a + (i + 0.5) * (c - a) / max(1, w // 2), b + 4, "chef")

        def draw(d, im):
            for i in range(max(1, w // 2)): person(d, a + (i + 0.5) * (c - a) / max(1, w // 2), b + 4, int(a + i * 17 + b), "chef", sit=True)
            room.shadow(a, b, c, e)
            box(d, a, b + 14, c, e, 14, (190, 196, 204), (150, 156, 164)); _front(d, a, e, c, 14, "steel")
            for i in range(w):
                q = a + i * T + 4
                if kind == "pizza":
                    d.ellipse([q, b + 3, q + 22, b + 15], fill=(236, 196, 110), outline=(150, 100, 50)); d.ellipse([q + 3, b + 5, q + 19, b + 13], fill=(206, 70, 50))
                    for k in range(3): d.point((q + 7 + k * 4, b + 8 + (k % 2) * 2), fill=(250, 240, 200))
                else:
                    d.rectangle([q, b + 3, q + 23, b + 14], fill=(44, 44, 50), outline=INK)
                    for k in range(4): d.line([(q + 3 + k * 5, b + 5), (q + 3 + k * 5, b + 12)], fill=(90, 90, 98))
                    for k in range(3): d.rectangle([q + 3 + k * 6, b + 6 + (k % 2) * 2, q + 7 + k * 6, b + 9 + (k % 2) * 2], fill=[(170, 90, 50), (226, 96, 110), (236, 200, 90)][(i + k) % 3])
                    if (i + x) % 2 == 0:
                        for k in range(3): d.polygon([(q + 6 + k * 5, b + 4), (q + 8 + k * 5, b - 4 - (k % 2) * 3), (q + 10 + k * 5, b + 4)], fill=[P.ORANGE, P.YELLOW][k % 2])
        room.add(e, draw)
        room.top(lambda d, im: (d.rectangle([a + 2, b - 22, c - 2, b - 12], fill=(176, 182, 190, 235), outline=(100, 104, 112, 255)), d.line([(a + 6, b - 18), (c - 6, b - 18)], fill=(220, 224, 230, 255))))
        room.lamp((a + c) / 2, b + 8, 60, 0.8)
    return item


def oven():
    """Pizzaofen: gemauerte Kuppel mit Feuer (2 x 2 Felder)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            room.shadow(a, b + 10, c, e)
            d.rounded_rectangle([a + 1, b - 6, c - 1, e - 2], 16, fill=(200, 116, 84), outline=INK)
            for q in range(a + 6, c - 4, 9):
                for v in range(b, e - 6, 7): d.rectangle([q + (v // 7 % 2) * 4, v, q + 6 + (v // 7 % 2) * 4, v + 4], outline=(160, 86, 60))
            d.pieslice([a + 12, e - 38, c - 12, e + 14], 180, 360, fill=(26, 18, 16), outline=INK)
            for k in range(5): d.polygon([(a + 18 + k * 6, e - 4), (a + 21 + k * 6, e - 16 - (k % 2) * 6), (a + 24 + k * 6, e - 4)], fill=[P.ORANGE, P.YELLOW, P.RED][k % 3])
            d.rectangle([a + 8, e - 4, c - 8, e - 1], fill=(120, 110, 100), outline=INK)
        room.add(e, draw); room.lamp((a + c) / 2, e, 80, 1.0)
    return item


# ====================== Lobby, Bar-Spiele, Pflanzen, Saeulen ======================
def plant(kind="palm", pot=(250, 250, 246)):
    def item(room, x, y, w, h):
        a, b = x * T + 16, y * T + 26

        def draw(d, im):
            room.shadow(a - 9, b - 8, a + 9, b + 1, 1)
            d.polygon([(a - 9, b - 13), (a + 9, b - 13), (a + 7, b), (a - 7, b)], fill=pot, outline=INK); d.line([(a - 7, b - 10), (a + 7, b - 10)], fill=dark(pot, 0.85))
            if kind == "cactus":
                d.rounded_rectangle([a - 4, b - 36, a + 4, b - 13], 4, fill=(84, 150, 90), outline=(40, 90, 50))
                d.rounded_rectangle([a - 11, b - 30, a - 6, b - 19], 2, fill=(84, 150, 90), outline=(40, 90, 50)); d.rounded_rectangle([a + 6, b - 32, a + 11, b - 21], 2, fill=(84, 150, 90), outline=(40, 90, 50))
                d.point((a, b - 32), fill=P.PINK); d.line([(a, b - 34), (a, b - 15)], fill=(110, 176, 110))
            elif kind == "ficus":
                for dx, dy, rr in ((0, -30, 11), (-7, -22, 9), (7, -22, 9), (0, -18, 9)):
                    d.ellipse([a + dx - rr, b + dy - rr, a + dx + rr, b + dy + rr], fill=P.V2, outline=P.V4)
                for dx, dy in ((-3, -33), (-9, -25), (4, -25)): d.ellipse([a + dx - 4, b + dy - 4, a + dx + 3, b + dy + 2], fill=P.V1)
                d.rectangle([a - 1, b - 16, a + 1, b - 12], fill=P.TRUNK1)
            elif kind == "flowers":
                for dx, dy, cc in ((-5, -22, P.PINK), (4, -24, P.RED), (0, -30, P.YELLOW), (-2, -18, (250, 250, 250)), (6, -17, P.PURPLE)):
                    d.line([(a + dx * 0.4, b - 13), (a + dx, b + dy)], fill=P.V3); d.ellipse([a + dx - 4, b + dy - 4, a + dx + 4, b + dy + 4], fill=cc, outline=dark(cc, 0.6))
            elif kind == "bamboo":
                for dx in (-5, 0, 5): d.line([(a + dx, b - 13), (a + dx * 1.4, b - 44)], fill=(120, 170, 80), width=2)
                for dx, dy in ((-8, -40), (2, -46), (8, -36), (-3, -30), (6, -26)): d.polygon([(a + dx, b + dy), (a + dx + 8, b + dy - 3), (a + dx + 2, b + dy + 3)], fill=P.V1, outline=P.V3)
        room.add(b, draw)
        if kind == "palm":
            def dt(d, im):
                spr, ax, ay = SP.palm(int(x * 7 + y) % 8, 26)
                px, py = int(a - ax), int(b - 34 - ay)
                box_ = (max(0, -px), max(0, -py), min(spr.width, im.width - px), min(spr.height, im.height - py))
                if box_[2] > box_[0] and box_[3] > box_[1]: im.alpha_composite(spr.crop(box_), (px + box_[0], py + box_[1]))
            room.add(b + 0.5, lambda d, im: d.rectangle([a - 2, b - 34, a + 2, b - 13], fill=P.TRUNK1, outline=P.TRUNK2))
            room.top(dt)
    return item


def column(col=(238, 232, 220), kind="round"):
    def item(room, x, y, w, h):
        a, b = x * T, y * T

        def draw(d, im):
            room.shadow(a + 6, b + 12, a + 26, b + 30)
            if kind == "slat":
                d.rectangle([a + 5, b - 22, a + 27, b + 30], fill=col, outline=INK)
                for q in range(a + 8, a + 27, 4): d.line([(q, b - 21), (q, b + 29)], fill=dark(col, 0.72))
            elif kind == "tree":           # baumartige Rippensaeule (Lobby White Island): Stamm im Feldstueck, Rippen faechern in die Decke
                c_, e_ = (x + w) * T, (y + h) * T
                d.rectangle([a + 10, b - 26, c_ - 10, e_ - 2], fill=col, outline=INK)
                for q in range(a + 13, c_ - 10, 5): d.line([(q, b - 25), (q, e_ - 3)], fill=dark(col, 0.74))
            elif kind == "stone":
                d.rectangle([a + 4, b - 22, a + 28, b + 30], fill=col, outline=INK)
                for v in range(b - 18, b + 28, 8): d.line([(a + 5, v), (a + 27, v)], fill=dark(col, 0.8)); d.line([(a + 10 + (v // 8 % 2) * 8, v), (a + 10 + (v // 8 % 2) * 8, v + 8)], fill=dark(col, 0.8))
            else:
                d.rectangle([a + 7, b - 20, a + 25, b + 30], fill=col, outline=INK); d.rectangle([a + 9, b - 18, a + 13, b + 28], fill=lite(col, 14)); d.rectangle([a + 21, b - 18, a + 24, b + 28], fill=dark(col, 0.86))
                d.rectangle([a + 5, b - 24, a + 27, b - 18], fill=lite(col, 10), outline=INK); d.rectangle([a + 5, b + 26, a + 27, b + 31], fill=dark(col, 0.9), outline=INK)
        room.add((y + h) * T - 1, draw)
        if kind == "tree":
            mx, my = (x + w / 2) * T, (y + h / 2) * T - 30
            def top(d, im):
                import math
                for k in range(16):
                    an = k * math.pi / 8
                    d.line([(mx, my), (mx + math.cos(an) * 150, my + math.sin(an) * 96)], fill=col + (150,), width=3)
                for rr in (50, 100, 150): d.ellipse([mx - rr, my - rr * 0.64, mx + rr, my + rr * 0.64], outline=col + (90,), width=2)
            room.top(top); room.lamp(mx, my + 40, 150, 0.6)
    return item


def pooltable():
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 4, (x + w) * T - 2, (y + h) * T - 6
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "billard")

        def draw(d, im):
            room.shadow(a, b, c, e + 8)
            d.rectangle([a, e - 2, c, e + 8], fill=(80, 48, 28), outline=INK)
            d.rectangle([a, b - 4, c, e - 2], fill=(110, 68, 38), outline=INK); d.rectangle([a + 5, b + 1, c - 5, e - 7], fill=(46, 140, 86), outline=(30, 96, 60))
            for qx, qy in ((a + 5, b + 1), ((a + c) / 2, b), (c - 5, b + 1), (a + 5, e - 7), ((a + c) / 2, e - 6), (c - 5, e - 7)): d.ellipse([qx - 3, qy - 3, qx + 3, qy + 3], fill=(16, 18, 20))
            for i, cc in enumerate((P.YELLOW, P.RED, P.BLUE, (20, 20, 20), P.ORANGE, P.WH0, (120, 40, 140), (40, 120, 60))):
                qx, qy = a + 12 + (i * 19) % int(c - a - 24), b + 6 + (i * 7) % int(max(4, e - b - 20)); d.ellipse([qx - 2, qy - 2, qx + 2, qy + 2], fill=cc, outline=INK)
            d.line([(c - 26, e - 12), (c + 4, e + 4)], fill=(214, 184, 120), width=2)
        room.add(e + 8, draw); lampat(room, (a + c) / 2, (b + e) / 2 - 6, "green")
    return item


def foosball():
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 3, y * T + 6, (x + w) * T - 3, (y + h) * T - 6
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "kicker")

        def draw(d, im):
            room.shadow(a, b, c, e + 6)
            box(d, a, b + 8, c, e + 6, 8, (60, 150, 90), (104, 64, 36))
            for i in range(4):
                q = a + 8 + i * (c - a - 16) / 3; d.line([(q, b - 4), (q, e + 2)], fill=(200, 204, 210), width=1)
                for k in range(3): d.rectangle([q - 2, b + 4 + k * 7, q + 2, b + 8 + k * 7], fill=P.RED if i % 2 else P.BLUE)
        room.add(e + 6, draw)
    return item


def arcade(col=(40, 60, 140)):
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "automat")

        def draw(d, im):
            room.shadow(a + 4, b + 10, a + 28, b + 30)
            d.rectangle([a + 4, b - 22, a + 28, b + 30], fill=col, outline=INK); d.rectangle([a + 7, b - 18, a + 25, b - 2], fill=(20, 22, 30), outline=INK)
            d.rectangle([a + 9, b - 16, a + 23, b - 4], fill=[(120, 220, 160), (240, 120, 200), (120, 190, 240)][(x + y) % 3]); d.rectangle([a + 4, b, a + 28, b + 8], fill=lite(col, 30), outline=INK)
            d.ellipse([a + 9, b + 2, a + 13, b + 6], fill=P.RED); d.ellipse([a + 18, b + 2, a + 22, b + 6], fill=P.YELLOW)
        room.add(b + 30, draw)
    return item


def trolley():
    """Gepaeckwagen aus Messing mit Koffern"""
    def item(room, x, y, w, h):
        a, b = x * T + 2, y * T + 4
        room.spot("geraet", a + 14, b + 12, "gepaeckwagen")

        def draw(d, im):
            room.shadow(a, b + 10, a + 28, b + 26)
            d.rectangle([a, b + 16, a + 28, b + 24], fill=(150, 40, 50), outline=INK)
            for i, cc in enumerate(((60, 90, 150), (170, 120, 70), (40, 44, 52))): d.rounded_rectangle([a + 2 + i * 8, b + 4 + (i % 2) * 3, a + 11 + i * 8, b + 17], 2, fill=cc, outline=INK)
            d.arc([a, b - 18, a + 28, b + 20], 180, 360, fill=(214, 184, 96), width=2); d.line([(a, b), (a, b + 18)], fill=(214, 184, 96), width=2); d.line([(a + 28, b), (a + 28, b + 18)], fill=(214, 184, 96), width=2)
            for q in (a + 3, a + 25): d.ellipse([q - 2, b + 24, q + 2, b + 28], fill=INK)
        room.add(b + 28, draw)
    return item


def cases(n=3):
    def item(room, x, y, w, h):
        a, b = x * T + 3, y * T + 8
        room.spot("geraet", x * T + 16, y * T + 16, "koffer")

        def draw(d, im):
            for i in range(n):
                cc = [(220, 60, 60), (60, 110, 190), (240, 200, 70), (40, 44, 52), (120, 190, 120)][(x + y + i) % 5]
                q = a + i * 9; v = b + (i % 2) * 5
                room.shadow(q, v + 6, q + 8, v + 18)
                d.rounded_rectangle([q, v, q + 9, v + 18], 2, fill=cc, outline=INK); d.line([(q + 2, v + 4), (q + 2, v + 15)], fill=dark(cc, 0.7)); d.rectangle([q + 3, v - 4, q + 6, v], outline=INK)
        room.add(b + 20, draw)
    return item


def kiosk(kind="info"):
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, {"atm": "geldautomat", "brochure": "prospekte", "water": "wasserspender"}.get(kind, "infosaeule"))

        def draw(d, im):
            room.shadow(a + 6, b + 12, a + 26, b + 30)
            if kind == "atm":
                d.rectangle([a + 5, b - 18, a + 27, b + 30], fill=(60, 90, 150), outline=INK); d.rectangle([a + 8, b - 14, a + 24, b - 2], fill=(150, 210, 240), outline=INK); d.rectangle([a + 9, b + 2, a + 23, b + 8], fill=(200, 204, 210), outline=INK)
            elif kind == "brochure":
                d.rectangle([a + 5, b - 14, a + 27, b + 30], fill=(236, 228, 210), outline=INK)
                for i in range(3):
                    for k in range(3): d.rectangle([a + 7 + k * 7, b - 11 + i * 12, a + 12 + k * 7, b - 3 + i * 12], fill=[P.TEAL, P.ORANGE, P.BLUE, P.PINK, P.YELLOW][(i * 3 + k) % 5], outline=INK)
            elif kind == "water":
                d.rectangle([a + 9, b - 2, a + 23, b + 30], fill=(240, 240, 240), outline=INK); d.rounded_rectangle([a + 10, b - 22, a + 22, b - 2], 4, fill=(150, 210, 240), outline=INK); d.rectangle([a + 13, b + 6, a + 19, b + 10], fill=(60, 110, 190))
            else:
                d.rectangle([a + 14, b - 4, a + 18, b + 30], fill=(90, 94, 102)); d.rectangle([a + 4, b - 22, a + 28, b - 2], fill=(30, 34, 42), outline=INK); d.rectangle([a + 6, b - 20, a + 26, b - 4], fill=(120, 200, 230))
                d.line([(a + 8, b - 16), (a + 20, b - 16)], fill=(250, 250, 250)); d.line([(a + 8, b - 12), (a + 16, b - 12)], fill=(250, 250, 250))
        room.add(b + 30, draw)
    return item


# ====================== Lampen (Deck-Ebene) ======================
def lampat(room, px, py, kind="disc"):
    def draw(d, im):
        a, b = px, py - 26
        if kind == "chandelier":
            d.ellipse([a - 15, b - 12, a + 15, b + 12], outline=(214, 184, 96, 255), width=2)
            for i in range(8):
                t = i * math.tau / 8; qx, qy = a + math.cos(t) * 13, b + math.sin(t) * 10
                d.ellipse([qx - 3, qy - 3, qx + 3, qy + 3], fill=(255, 250, 220, 255), outline=(214, 184, 96, 255))
            d.ellipse([a - 4, b - 4, a + 4, b + 4], fill=(255, 255, 240, 255), outline=(214, 184, 96, 255))
        elif kind == "rattan":
            d.ellipse([a - 15, b - 13, a + 15, b + 13], fill=(206, 170, 110, 235), outline=(120, 90, 50, 255))
            for rr in (5, 10): d.ellipse([a - rr, b - rr * 0.85, a + rr, b + rr * 0.85], outline=(150, 116, 70, 255))
            for i in range(6): t = i * math.tau / 6; d.line([(a, b), (a + math.cos(t) * 15, b + math.sin(t) * 13)], fill=(150, 116, 70, 255))
        elif kind == "cloud":
            for dx, dy, r in ((-8, 2, 9), (4, -3, 11), (12, 4, 8)): d.ellipse([a + dx - r, b + dy - r, a + dx + r, b + dy + r], fill=(255, 255, 255, 240), outline=(200, 206, 214, 255))
        elif kind == "cone":
            d.ellipse([a - 9, b - 8, a + 9, b + 8], fill=(60, 62, 70, 255), outline=INK + (255,)); d.ellipse([a - 4, b - 3, a + 4, b + 4], fill=(255, 240, 180, 255))
        elif kind == "lantern":
            d.rectangle([a - 7, b - 9, a + 7, b + 9], fill=(26, 26, 30, 255), outline=INK + (255,)); d.rectangle([a - 4, b - 6, a + 4, b + 6], fill=(255, 210, 120, 255)); d.line([(a, b - 6), (a, b + 6)], fill=(26, 26, 30, 255))
        elif kind == "green":
            d.rectangle([a - 16, b - 4, a + 16, b + 4], fill=(40, 110, 70, 245), outline=INK + (255,)); d.rectangle([a - 12, b + 1, a + 12, b + 3], fill=(255, 244, 200, 255))
        elif kind == "globe":
            d.ellipse([a - 7, b - 7, a + 7, b + 7], fill=(255, 250, 226, 250), outline=(200, 190, 150, 255)); d.ellipse([a - 4, b - 5, a, b - 1], fill=(255, 255, 255, 255))
        elif kind == "orange":
            d.ellipse([a - 10, b - 9, a + 10, b + 9], fill=(240, 150, 60, 245), outline=(170, 90, 30, 255)); d.ellipse([a - 6, b - 6, a + 1, b - 1], fill=(255, 200, 130, 255))
        elif kind == "tier":       # gestufter weisser Leuchter (Salinas)
            for k, rr in enumerate((15, 10, 5)): d.ellipse([a - rr, b - rr * 0.7 + k * 4, a + rr, b + rr * 0.7 + k * 4], fill=(255, 255, 250, 235), outline=(200, 196, 180, 255))
        elif kind == "black5":     # schwarzer fuenfarmiger Leuchter (Il Palazzo)
            for i in range(5):
                t = i * math.tau / 5 - 1.57; qx, qy = a + math.cos(t) * 14, b + math.sin(t) * 10
                d.line([(a, b), (qx, qy)], fill=(26, 26, 30, 255), width=2); d.ellipse([qx - 3, qy - 5, qx + 3, qy + 1], fill=(255, 240, 190, 255), outline=(26, 26, 30, 255))
            d.ellipse([a - 3, b - 3, a + 3, b + 3], fill=(26, 26, 30, 255))
        elif kind == "dome":       # schwarze Kuppel-Pendelleuchte (Xtra Time)
            d.pieslice([a - 10, b - 10, a + 10, b + 10], 180, 360, fill=(26, 26, 30, 255), outline=(10, 10, 12, 255)); d.rectangle([a - 10, b - 1, a + 10, b + 2], fill=(255, 226, 150, 255))
            d.line([(a, b - 10), (a, b - 20)], fill=(26, 26, 30, 255))
        elif kind == "flower":     # grosse orangefarbene Bluetenleuchte (Sa Prunera)
            for i in range(8):
                t = i * math.tau / 8; d.ellipse([a + math.cos(t) * 12 - 7, b + math.sin(t) * 9 - 6, a + math.cos(t) * 12 + 7, b + math.sin(t) * 9 + 6], fill=(240, 150, 60, 235), outline=(170, 90, 30, 255))
            d.ellipse([a - 6, b - 5, a + 6, b + 5], fill=(255, 220, 150, 255))
        elif kind == "disco":
            d.ellipse([a - 8, b - 8, a + 8, b + 8], fill=(200, 206, 214, 255), outline=INK + (255,))
            for i in range(6): d.point((a - 5 + (i * 7) % 10, b - 5 + (i * 5) % 10), fill=[(255, 255, 255, 255), (240, 120, 200, 255), (120, 200, 255, 255)][i % 3])
        else:
            col = (250, 236, 180)
            d.ellipse([a - 10, b - 9, a + 10, b + 9], fill=col + (240,), outline=dark(col, 0.6) + (255,)); d.ellipse([a - 6, b - 6, a + 1, b - 1], fill=(255, 255, 255, 220))
    room.top(draw)
    room.lamp(px, py + 6, 78, 1.0)


def lamp(kind="disc"):
    """Legendeneintrag: Haengelampe ueber einem begehbaren Feld (walk=True setzen)"""
    def item(room, x, y, w, h):
        for i in range(w):
            for j in range(h): lampat(room, (x + i + 0.5) * T, (y + j + 0.5) * T, kind)
    return item


def beams(room, ys, x0, x1, col=(62, 42, 28)):
    """Deckenbalken quer durch den Raum (Deck-Ebene, durchscheinend)"""
    for y in ys:
        room.top(lambda d, im, y=y: d.rectangle([x0 * T, y * T - 3, x1 * T, y * T + 3], fill=col + (120,)))
