"""Besondere Objekte der Ibiza-Welt (Bars, Pergolen, Buehne, Bruecke, Strand, Boote ...). Jede Art traegt sich in props.DRAW_BASE / DRAW_TOP /
DRAW_SHADOW ein: fn(bild, zeichner, objekt, x, y) mit (x, y) = Bodenpunkt im Fenster. Masse in Pixeln (12,8 px = 1 m)."""
import math
import numpy as np
from PIL import Image, ImageDraw
import frame as F, noise as N, pal as P, sprites as SP
from props import DRAW_BASE as B, DRAW_TOP as T, DRAW_SHADOW as SH

M = F.PPM
R = SP.rot_poly


def reg(kind, base=None, top=None, shadow=None):
    if base: B[kind] = base
    if top: T[kind] = top
    if shadow: SH[kind] = shadow


def rect(d, x, y, ang, a0, b0, a1, b1, **k):
    d.polygon(R([(a0, b0), (a1, b0), (a1, b1), (a0, b1)], ang, x, y), **k)


def dark(c, f=0.75):
    return tuple(int(v * f) for v in c)


def lite(c, a=28):
    return tuple(min(255, v + a) for v in c)


# ---------- Laterne, Poller, Bank, Muelleimer, Blumenkuebel ----------
def lamp_base(im, d, p, x, y):
    d.ellipse([x - 3, y - 2, x + 3, y + 2], fill=(70, 74, 80), outline=P.INK)


def lamp_top(im, d, p, x, y):
    h = 34
    d.line([(x, y - 1), (x, y - h)], fill=(70, 74, 80), width=2)
    d.line([(x, y - h), (x + 7, y - h - 2)], fill=(70, 74, 80), width=2)
    d.rectangle([x + 5, y - h - 4, x + 12, y - h - 1], fill=(250, 240, 190), outline=P.INK)


reg("lamp", lamp_base, lamp_top, lambda d, p, x, y: d.line([(x, y), (x + 20, y + 10)], fill=1, width=2))


def bollard(im, d, p, x, y):
    d.rectangle([x - 2, y - 7, x + 1, y], fill=(86, 90, 96), outline=P.INK)
    d.rectangle([x - 1, y - 6, x, y - 5], fill=(250, 240, 190))


reg("bollard", bollard)


def bench(im, d, p, x, y):
    a = p.get("ang", 0)
    rect(d, x, y, a, -9, -3, 9, 3, fill=P.W1, outline=P.INK)
    rect(d, x, y, a, -9, -3, 9, -1, fill=P.W0)
    d.line(R([(-8, 1), (8, 1)], a, x, y), fill=P.W2)


reg("bench", bench, shadow=lambda d, p, x, y: rect(d, x + 2, y + 3, p.get("ang", 0), -9, -3, 9, 3, fill=1))


def bin_(im, d, p, x, y):
    d.rectangle([x - 3, y - 7, x + 3, y], fill=(60, 110, 80), outline=P.INK)
    d.rectangle([x - 3, y - 7, x + 3, y - 6], fill=(90, 150, 110))


reg("bin", bin_)


def pot(im, d, p, x, y):
    d.polygon([(x - 5, y - 6), (x + 5, y - 6), (x + 4, y + 1), (x - 4, y + 1)], fill=P.WH1, outline=P.INK)
    import props
    spr, ax, ay = SP.bush(p.get("var", 0), p.get("R", 9), p.get("flower"))
    props._paste(im, spr, int(x - ax), int(y - 8 - ay))


reg("pot", pot)


# ---------- Pergola (Holzlamellen), Sonnensegel, Vordach ----------
def pergola_base(im, d, p, x, y):
    w, h, a = p["w"] * M / 2, p["h"] * M / 2, p.get("ang", 0)
    for sx in (-1, 1):
        for sy in (-1, 1):
            px, py = R([(sx * (w - 2), sy * (h - 2))], a, x, y)[0]
            d.rectangle([px - 2, py - 2, px + 2, py + 2], fill=p.get("post", P.W2), outline=P.INK)


def pergola_top(im, d, p, x, y):
    w, h, a = p["w"] * M / 2, p["h"] * M / 2, p.get("ang", 0)
    col = p.get("col", P.W1)
    step = p.get("step", 5)
    k = -h
    while k <= h:
        d.line(R([(-w, k), (w, k)], a, x, y - 10), fill=col if int(k) % 2 else lite(col, 18), width=2)
        k += step
    q = R([(-w, -h), (w, -h), (w, h), (-w, h)], a, x, y - 10)
    d.line(q + [q[0]], fill=dark(col, 0.6), width=2)
    for t in (-0.34, 0.34):
        d.line(R([(w * t * 2, -h), (w * t * 2, h)], a, x, y - 10), fill=dark(col, 0.7), width=2)


reg("pergola", pergola_base, pergola_top, lambda d, p, x, y: rect(d, x + 8, y + 6, p.get("ang", 0), -p["w"] * M / 2, -p["h"] * M / 2, p["w"] * M / 2, p["h"] * M / 2, fill=1))


def sail_base(im, d, p, x, y):
    for qx, qy in p["pts"]:
        d.rectangle([x + qx * M - 2, y + qy * M - 2, x + qx * M + 2, y + qy * M + 2], fill=(120, 124, 130), outline=P.INK)


def sail_top(im, d, p, x, y):
    q = [(x + qx * M, y + qy * M - 16) for qx, qy in p["pts"]]
    c = p.get("col", P.WH0)
    c2 = dark(c, 0.9)
    d.polygon(q, fill=c2, outline=dark(c, 0.55))
    cx = sum(v[0] for v in q) / len(q); cy = sum(v[1] for v in q) / len(q)
    for i in range(len(q)):          # Bahnen zum Mittelpunkt, abwechselnd hell
        a, b = q[i], q[(i + 1) % len(q)]
        for k in range(4):
            p0 = (a[0] + (b[0] - a[0]) * k / 4, a[1] + (b[1] - a[1]) * k / 4); p1 = (a[0] + (b[0] - a[0]) * (k + 1) / 4, a[1] + (b[1] - a[1]) * (k + 1) / 4)
            d.polygon([p0, p1, (cx, cy)], fill=c if (i * 4 + k) % 2 == 0 else c2)
    for v in q: d.line([v, (cx, cy)], fill=dark(c, 0.72), width=1)
    d.line(q + [q[0]], fill=dark(c, 0.5), width=2)


reg("sail", sail_base, sail_top, lambda d, p, x, y: d.polygon([(x + qx * M + 10, y + qy * M + 4) for qx, qy in p["pts"]], fill=1))


# ---------- Poolbar: Stahlwuerfel mit Holztresen, Hockern und Lamellendach ----------
def barhut_base(im, d, p, x, y):
    a = p.get("ang", 0); s = p.get("size", 4.5) * M / 2
    deck = s + 26
    rect(d, x, y, a, -deck, -deck, deck, deck, fill=P.W1, outline=P.W3)
    k = -deck
    while k < deck:
        d.line(R([(-deck, k), (deck, k)], a, x, y), fill=P.W2); k += 6
    rect(d, x, y, a, -s - 9, -s - 9, s + 9, s + 9, fill=p.get("counter", P.W0), outline=P.INK)       # Tresen
    rect(d, x, y, a, -s - 5, -s - 5, s + 5, s + 5, fill=(104, 110, 118))
    rect(d, x, y, a, -s, -s, s, s, fill=(132, 138, 146), outline=P.INK)                               # Wuerfel
    rect(d, x, y, a, -s + 4, -s + 4, s - 4, s - 2, fill=(88, 94, 102))
    for i in range(6):                                                                              # Flaschen
        bx, by = R([(-s + 8 + i * (2 * s - 16) / 5, -s + 8)], a, x, y)[0]
        d.rectangle([bx - 1, by - 3, bx + 1, by + 1], fill=[P.TEAL, P.YELLOW, P.RED, P.WH0, P.ORANGE, (90, 160, 90)][i])
    stool = p.get("stool", P.YELLOW)
    n = 5
    for side in range(4):
        for i in range(n):
            t = -s - 4 + (i + 0.5) * (2 * s + 8) / n
            q = [(t, s + 15), (s + 15, t), (t, -s - 15), (-s - 15, t)][side]
            sx, sy = R([q], a, x, y)[0]
            d.ellipse([sx - 3, sy - 3, sx + 3, sy + 3], fill=stool, outline=P.INK)
            if N.hash2(int(sx + p["x"]), int(sy + p["y"]), 5) < 0.45:
                SP.person(d, sx, sy + 2, int(sx * 7 + sy + p["x"]))


def barhut_top(im, d, p, x, y):
    pergola_top(im, d, dict(w=p.get("size", 4.5) + 3.4, h=p.get("size", 4.5) + 3.4, ang=p.get("ang", 0), col=p.get("roof", P.W1), step=4), x, y - 6)
    if p.get("sign"):
        sx, sy = x, y - 16 - (p.get("size", 4.5) + 3.4) * M / 2
        d.rectangle([sx - 22, sy - 8, sx + 22, sy], fill=P.WH0, outline=P.INK)
        for i in range(5): d.line([(sx - 17 + i * 8, sy - 5), (sx - 13 + i * 8, sy - 3)], fill=P.INK, width=1)


reg("barhut", barhut_base, barhut_top, lambda d, p, x, y: rect(d, x + 10, y + 8, p.get("ang", 0), -p.get("size", 4.5) * M / 2 - 20, -p.get("size", 4.5) * M / 2 - 20, p.get("size", 4.5) * M / 2 + 20, p.get("size", 4.5) * M / 2 + 20, fill=1))


# ---------- Bali-Bett, Strandbett (Daybed), Handtuch ----------
def balibed(im, d, p, x, y):
    a = p.get("ang", 0); s = 14
    wood = p.get("wood", P.W1)
    rect(d, x, y, a, -s, -s, s, s, fill=wood, outline=P.INK)
    rect(d, x, y, a, -s + 2, -s + 2, s - 2, s - 2, fill=p.get("mat", (240, 230, 208)))
    rect(d, x, y, a, s - 8, -s + 3, s - 3, -1, fill=P.WH0, outline=(180, 170, 150))
    rect(d, x, y, a, s - 8, 1, s - 3, s - 3, fill=P.WH0, outline=(180, 170, 150))
    h = N.hash2(int(p["x"]), int(p["y"]), 3)
    if h < 0.55:
        SP.lying(d, *R([(0, -6)], a, x, y)[0], a, P.SKIN[int(h * 97) % 6], SP.SWIM[int(h * 131) % 10], P.HAIR[int(h * 53) % 6])
        if h < 0.3: SP.lying(d, *R([(0, 6)], a, x, y)[0], a, P.SKIN[int(h * 211) % 6], SP.SWIM[int(h * 77) % 10], P.HAIR[int(h * 19) % 6])


def balibed_top(im, d, p, x, y):
    a = p.get("ang", 0); s = 14
    wood = p.get("wood", P.W2)
    for sx in (-1, 1):
        for sy in (-1, 1):
            px, py = R([(sx * s, sy * s)], a, x, y)[0]
            d.line([(px, py), (px, py - 12)], fill=wood, width=2)
    q = R([(-s, -s), (s, -s), (s, s), (-s, s)], a, x, y - 12)
    if p.get("roof", True):
        k = -s
        while k <= s:
            d.line(R([(-s, k), (s, k)], a, x, y - 12), fill=p.get("cloth", P.WH0), width=2); k += 5
    d.line(q + [q[0]], fill=wood, width=2)


reg("balibed", balibed, balibed_top, lambda d, p, x, y: rect(d, x + 6, y + 5, p.get("ang", 0), -15, -15, 15, 15, fill=1))


def daybed(im, d, p, x, y):
    """weisses Strandbett 2 x 2 m mit Kissen"""
    a = p.get("ang", 0); s = 11
    rect(d, x, y, a, -s, -s, s, s, fill=P.WH1, outline=(150, 144, 132))
    rect(d, x, y, a, -s + 2, -s + 2, s - 2, s - 2, fill=P.WH0)
    rect(d, x, y, a, s - 6, -s + 2, s - 2, s - 2, fill=p.get("pillow", (226, 232, 236)))
    h = N.hash2(int(p["x"]), int(p["y"]), 4)
    if h < 0.5: SP.lying(d, *R([(-1, -4 if h < 0.25 else 4)], a, x, y)[0], a, P.SKIN[int(h * 97) % 6], SP.SWIM[int(h * 131) % 10], P.HAIR[int(h * 53) % 6])
    elif h < 0.62: rect(d, x, y, a, -8, -6, 2, 0, fill=SP.TOWELS[int(h * 100) % 8])


reg("daybed", daybed, shadow=lambda d, p, x, y: rect(d, x + 3, y + 3, p.get("ang", 0), -11, -11, 11, 11, fill=1))


def towel(im, d, p, x, y):
    a = p.get("ang", 0); c = p.get("col", P.RED)
    rect(d, x, y, a, -11, -5, 11, 5, fill=c, outline=dark(c, 0.7))
    for k in (-6, 0, 6): d.line(R([(k, -5), (k, 5)], a, x, y), fill=lite(c, 40))
    if p.get("occ"): SP.lying(d, x, y, a, p["skin"], p["cloth"], p.get("hair"))
    if p.get("bag"): d.rectangle([x + 12, y - 4, x + 17, y + 1], fill=p["bag"], outline=P.INK)


reg("towel", towel)


# ---------- Buehne (The Stage): Sitzfaecher, Podium, weisses Bogendach ----------
def stage_base(im, d, p, x, y):
    a = p.get("ang", 0); r0, r1 = p.get("r0", 9) * M, p.get("r1", 26) * M
    span = math.radians(p.get("span", 150))
    # weisse Rundmauer hinten
    pts = [(math.cos(-math.pi / 2 - span / 2 + span * i / 24) * (r1 + 10), math.sin(-math.pi / 2 - span / 2 + span * i / 24) * (r1 + 10)) for i in range(25)]
    d.line(R(pts, a, x, y), fill=P.INK, width=7); d.line(R(pts, a, x, y), fill=P.WH0, width=5)
    # Stuhlreihen
    rr = r0 + 14; row = 0
    while rr < r1:
        n = int(rr * span / 9)
        for i in range(n):
            if i % 9 == 4: continue            # Gaenge
            t = -math.pi / 2 - span / 2 + span * (i + 0.5) / n
            cx, cy = R([(math.cos(t) * rr, math.sin(t) * rr)], a, x, y)[0]
            d.rectangle([cx - 2, cy - 2, cx + 2, cy + 2], fill=(34, 36, 42), outline=P.INK)
            if N.hash2(int(i), int(row), 41) < p.get("crowd", 0.35):          # v32: nach Reihe und Stuhl, nicht nach der Lage im Fenster
                stoff, haut = SP.SWIM[int(N.hash2(int(i), int(row), 9) * 10) % 10], P.SKIN[int(N.hash2(int(i), int(row), 8) * 6) % 6]
                if SP.mensch(d, "publikum", cx, cy, haut=haut, stoff=stoff):
                    d.rectangle([cx - 2, cy - 5, cx + 2, cy - 1], fill=stoff); d.rectangle([cx - 1, cy - 8, cx + 1, cy - 6], fill=haut)
        rr += 9; row += 1
    # Podium
    rect(d, x, y, a, -r0 * 1.5, -6, r0 * 1.5, r0 * 0.9, fill=(52, 46, 44), outline=P.INK)
    rect(d, x, y, a, -r0 * 1.5 + 3, -3, r0 * 1.5 - 3, r0 * 0.9 - 3, fill=(74, 64, 58))
    for i in range(-2, 3):
        lx, ly = R([(i * r0 * 0.5, r0 * 0.3)], a, x, y)[0]
        d.ellipse([lx - 2, ly - 2, lx + 2, ly + 2], fill=[P.PINK, P.TEAL, P.YELLOW, P.PURPLE, P.RED][i + 2])


def stage_top(im, d, p, x, y):
    a = p.get("ang", 0); r0 = p.get("r0", 9) * M
    w = r0 * 1.7
    for k in range(7):                       # Bogendach in Baendern
        t0 = -2 + k * (r0 * 1.0 + 4) / 7 - 8; t1 = t0 + (r0 * 1.0 + 4) / 7
        c = [P.WH2, P.WH1, P.WH0, P.WH0, P.WH1, P.WH2, P.WH3][k]
        rect(d, x, y - 18, a, -w, t0, w, t1, fill=c)
    q = R([(-w, -10), (w, -10), (w, r0 * 1.0 - 6), (-w, r0 * 1.0 - 6)], a, x, y - 18)
    d.line(q + [q[0]], fill=(120, 124, 130), width=2)
    for i in range(-3, 4):
        d.line(R([(i * w / 3.2, -10), (i * w / 3.2, r0 * 1.0 - 6)], a, x, y - 18), fill=(170, 174, 180), width=1)


reg("stage", stage_base, stage_top, lambda d, p, x, y: rect(d, x + 10, y + 6, p.get("ang", 0), -p.get("r0", 9) * M * 1.7, -10, p.get("r0", 9) * M * 1.7, p.get("r0", 9) * M, fill=1))


# ---------- Holzbruecke: Gelaender (die Bohlen sind Bodenklasse DECK) ----------
def bridge_top(im, d, p, x, y):
    pts = [(x + (qx - p["ox"]) * M, y + (qy - p["oy"]) * M) for qx, qy in p["pts"]]
    w = p.get("w", 2.4) * M / 2
    for a, b in zip(pts, pts[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L; vx, vy = -uy, ux
        for s in (-1, 1):
            p0 = (a[0] + vx * w * s, a[1] + vy * w * s - 7); p1 = (b[0] + vx * w * s, b[1] + vy * w * s - 7)
            d.line([p0, p1], fill=P.W3, width=3); d.line([p0, p1], fill=P.W0, width=1)
            n = max(1, int(L / 16))
            for i in range(n + 1):
                qx, qy = a[0] + ux * L * i / n + vx * w * s, a[1] + uy * L * i / n + vy * w * s
                d.line([(qx, qy), (qx, qy - 7)], fill=P.W3, width=2)


def bridge_shadow(d, p, x, y):
    pts = [(x + (qx - p["ox"]) * M + 9, y + (qy - p["oy"]) * M + 7) for qx, qy in p["pts"]]
    d.line(pts, fill=1, width=int(p.get("w", 2.4) * M) + 4)


reg("bridge", None, bridge_top, bridge_shadow)


# ---------- Zelt (weisse Kuppel) ----------
def tent_top(im, d, p, x, y):
    rx, ry = p.get("rx", 6) * M, p.get("ry", 5) * M
    d.ellipse([x - rx, y - ry - 8, x + rx, y + ry - 8], fill=P.WH1, outline=(120, 124, 130))
    d.ellipse([x - rx * 0.8, y - ry * 0.85 - 8, x + rx * 0.25, y + ry * 0.2 - 8], fill=P.WH0)
    d.arc([x - rx, y - ry - 8, x + rx, y + ry - 8], 10, 110, fill=P.WH3, width=3)
    for t in (-0.5, 0, 0.5):
        d.arc([x - rx * (1 - abs(t)), y - ry - 8, x + rx * (1 - abs(t)), y + ry - 8], 180, 360, fill=P.WH2)


reg("tent", lambda im, d, p, x, y: d.ellipse([x - p.get("rx", 6) * M, y - p.get("ry", 5) * M, x + p.get("rx", 6) * M, y + p.get("ry", 5) * M], fill=P.P2, outline=P.P4),
    tent_top, lambda d, p, x, y: d.ellipse([x - p.get("rx", 6) * M + 12, y - p.get("ry", 5) * M + 4, x + p.get("rx", 6) * M + 14, y + p.get("ry", 5) * M + 8], fill=1))


# ---------- Strand: Rettungsturm, Volleyball, Boote, Bojen, Flamingos ----------
def lifeguard(im, d, p, x, y):
    for sx in (-9, 9):
        d.line([(x + sx, y), (x + sx * 0.7, y - 22)], fill=P.W3, width=3); d.line([(x + sx, y), (x + sx * 0.7, y - 22)], fill=P.W1, width=1)
    d.line([(x - 9, y - 6), (x + 9, y - 12)], fill=P.W2, width=1)
    d.rectangle([x - 11, y - 34, x + 11, y - 22], fill=P.WH0, outline=P.INK)
    d.rectangle([x - 11, y - 34, x + 11, y - 30], fill=P.RED)
    d.rectangle([x - 5, y - 28, x + 5, y - 23], fill=P.GL2)
    d.line([(x + 11, y - 34), (x + 11, y - 52)], fill=P.INK, width=1)
    d.polygon([(x + 12, y - 52), (x + 24, y - 48), (x + 12, y - 44)], fill=p.get("flag", P.YELLOW), outline=P.INK)
    d.line([(x - 14, y), (x - 6, y - 22)], fill=P.W2, width=2)


reg("lifeguard", lifeguard, shadow=lambda d, p, x, y: d.polygon([(x - 8, y), (x + 12, y), (x + 34, y + 14), (x + 14, y + 14)], fill=1))


def volley(im, d, p, x, y):
    a = p.get("ang", 0); L, W = 8 * M, 4 * M
    q = R([(-L, -W), (L, -W), (L, W), (-L, W)], a, x, y)
    d.line(q + [q[0]], fill=P.BLUE, width=2)
    n0, n1 = R([(0, -W - 6), (0, W + 6)], a, x, y)
    d.line([n0, n1], fill=P.INK, width=3); d.line([n0, n1], fill=P.WH0, width=1)
    for q in (n0, n1): d.ellipse([q[0] - 3, q[1] - 3, q[0] + 3, q[1] + 3], fill=P.W2, outline=P.INK)
    bx, by = R([(L * 0.4, W * 0.2)], a, x, y)[0]
    d.ellipse([bx - 3, by - 3, bx + 3, by + 3], fill=P.WH0, outline=P.INK); d.point((bx, by), fill=P.YELLOW)
    for i, (qx, qy) in enumerate(((-L * 0.5, -W * 0.3), (-L * 0.3, W * 0.5), (L * 0.6, -W * 0.4), (L * 0.35, W * 0.55))):
        SP.person(d, *R([(qx, qy)], a, x, y)[0], int(p["x"] + i * 37))


reg("volley", volley)


def boat(im, d, p, x, y):
    a = p.get("ang", 0); kind = p.get("kind", "yacht")
    if kind == "yacht":
        L, W = 40, 13
        d.polygon(R([(-L, -W + 2), (L * 0.5, -W), (L, 0), (L * 0.5, W), (-L, W - 2)], a, x, y), fill=P.WH0, outline=P.INK)
        d.polygon(R([(-L + 6, -W + 5), (L * 0.3, -W + 4), (L * 0.5, 0), (L * 0.3, W - 4), (-L + 6, W - 5)], a, x, y), fill=(226, 204, 160))
        rect(d, x, y, a, -L * 0.45, -6, L * 0.15, 6, fill=P.WH1, outline=(150, 154, 160))
        rect(d, x, y, a, -L * 0.1, -5, L * 0.12, 5, fill=P.GL2)
        d.line(R([(L * 0.2, 0), (L * 0.2, -1)], a, x, y), fill=P.INK)
    elif kind == "catamaran":
        for s in (-1, 1):
            d.polygon(R([(-34, s * 14 - 4), (26, s * 14 - 3), (36, s * 14), (26, s * 14 + 3), (-34, s * 14 + 4)], a, x, y), fill=P.WH0, outline=P.INK)
        rect(d, x, y, a, -22, -12, 12, 12, fill=P.WH1, outline=(150, 154, 160))
        rect(d, x, y, a, -8, -9, 8, 9, fill=P.GL2)
        rect(d, x, y, a, 14, -11, 28, 11, fill=(60, 64, 72))
    elif kind == "pedalo":
        rect(d, x, y, a, -12, -9, 12, 9, fill=p.get("col", P.YELLOW), outline=P.INK)
        rect(d, x, y, a, -8, -6, 2, 6, fill=P.WH0)
        rect(d, x, y, a, 4, -8, 12, 8, fill=dark(p.get("col", P.YELLOW), 0.8))
    elif kind == "jetski":
        d.polygon(R([(-9, -4), (6, -4), (11, 0), (6, 4), (-9, 4)], a, x, y), fill=p.get("col", P.RED), outline=P.INK)
        rect(d, x, y, a, -5, -2, 1, 2, fill=(40, 42, 48))
    elif kind == "kayak":
        d.polygon(R([(-16, 0), (-10, -3), (10, -3), (16, 0), (10, 3), (-10, 3)], a, x, y), fill=p.get("col", P.ORANGE), outline=P.INK)
        rect(d, x, y, a, -3, -2, 3, 2, fill=(40, 42, 48))
    elif kind == "dinghy":
        d.polygon(R([(-14, -7), (8, -7), (15, 0), (8, 7), (-14, 7)], a, x, y), fill=(92, 96, 104), outline=P.INK)
        d.polygon(R([(-11, -4), (7, -4), (11, 0), (7, 4), (-11, 4)], a, x, y), fill=(200, 204, 208))
    if p.get("wake"):
        for k in (1, 2, 3):
            q = R([(-16 - k * 9, -4 - k * 3), (-16 - k * 9 - 6, -4 - k * 3 - 2)], a, x, y); d.line(q, fill=P.M0)
            q = R([(-16 - k * 9, 4 + k * 3), (-16 - k * 9 - 6, 4 + k * 3 + 2)], a, x, y); d.line(q, fill=P.M0)


reg("boat", boat)


def buoy(im, d, p, x, y):
    d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=p.get("col", P.YELLOW), outline=P.INK)
    d.point((x - 1, y - 1), fill=P.WH0)
    d.line([(x - 6, y + 4), (x + 6, y + 4)], fill=P.M0)


reg("buoy", buoy)


def flamingo(im, d, p, x, y):
    flip = -1 if p.get("flip") else 1
    c, c2 = (242, 143, 176), (250, 190, 208)
    d.line([(x, y), (x, y - 6)], fill=(214, 110, 140))
    d.ellipse([x - 4, y - 11, x + 4, y - 6], fill=c, outline=(170, 80, 110))
    d.line([(x + 3 * flip, y - 10), (x + 5 * flip, y - 16)], fill=c2, width=1)
    d.point((x + 6 * flip, y - 16), fill=P.INK)
    d.line([(x - 6, y + 1), (x + 6, y + 1)], fill=P.L1)


reg("flamingo", flamingo)


# ---------- Kinder: Fischrutsche, Spielturm, Totem, Pilz ----------
def fishslide(im, d, p, x, y):
    d.polygon([(x - 30, y - 6), (x - 8, y - 22), (x + 22, y - 20), (x + 34, y - 4), (x + 20, y + 10), (x - 10, y + 12)], fill=P.YELLOW, outline=P.INK)
    d.polygon([(x - 30, y - 6), (x - 44, y - 18), (x - 42, y + 6)], fill=P.ORANGE, outline=P.INK)
    d.polygon([(x - 6, y - 14), (x + 16, y - 14), (x + 22, y - 2), (x + 12, y + 6), (x - 8, y + 4)], fill=P.BLUE)
    d.ellipse([x + 20, y - 14, x + 27, y - 7], fill=P.WH0, outline=P.INK); d.point((x + 24, y - 10), fill=P.INK)
    d.polygon([(x + 34, y - 4), (x + 52, y + 4), (x + 50, y + 16), (x + 26, y + 8)], fill=P.O1, outline=P.BLUE)
    for k in range(3): d.polygon([(x - 2 + k * 9, y - 22), (x + 3 + k * 9, y - 30), (x + 7 + k * 9, y - 21)], fill=P.ORANGE, outline=P.INK)
    sx, sy = x - 20, y + 16
    for k in range(5):
        t = k * math.tau / 5 - 1.57
        d.polygon([(sx, sy), (sx + math.cos(t) * 8, sy + math.sin(t) * 8), (sx + math.cos(t + 0.63) * 3, sy + math.sin(t + 0.63) * 3)], fill=P.RED)


reg("fishslide", fishslide, shadow=lambda d, p, x, y: d.ellipse([x - 30, y - 6, x + 46, y + 22], fill=1))


def playtower(im, d, p, x, y):
    d.rectangle([x - 12, y - 30, x + 12, y], fill=P.W1, outline=P.INK)
    d.rectangle([x - 12, y - 30, x + 12, y - 22], fill=P.RED)
    d.polygon([(x - 15, y - 30), (x, y - 44), (x + 15, y - 30)], fill=P.BLUE, outline=P.INK)
    d.ellipse([x - 5, y - 18, x + 5, y - 8], outline=P.W3, width=2); d.line([(x - 5, y - 13), (x + 5, y - 13)], fill=P.W3); d.line([(x, y - 18), (x, y - 8)], fill=P.W3)
    d.polygon([(x + 12, y - 16), (x + 34, y + 2), (x + 30, y + 8), (x + 12, y - 6)], fill=P.YELLOW, outline=P.INK)


reg("playtower", playtower, shadow=lambda d, p, x, y: d.polygon([(x - 10, y), (x + 14, y), (x + 36, y + 14), (x + 12, y + 14)], fill=1))


def totem(im, d, p, x, y):
    cols = [P.RED, P.YELLOW, P.TEAL, P.ORANGE, P.PURPLE]
    for k in range(4):
        c = cols[(k + p.get("var", 0)) % 5]
        d.rectangle([x - 3, y - 6 - k * 6, x + 3, y - k * 6], fill=c, outline=P.INK)
        d.point((x - 1, y - 4 - k * 6), fill=P.INK); d.point((x + 1, y - 4 - k * 6), fill=P.INK)


reg("totem", totem)


def mushroom(im, d, p, x, y):
    d.rectangle([x - 2, y - 12, x + 2, y], fill=P.WH1, outline=P.INK)
    d.pieslice([x - 12, y - 24, x + 12, y - 2], 180, 360, fill=P.RED, outline=P.INK)
    for qx, qy in ((-6, -17), (2, -20), (7, -15)): d.ellipse([x + qx - 2, y + qy - 2, x + qx + 2, y + qy + 2], fill=P.WH0)
    for k in (-10, -5, 5, 10): d.line([(x + k, y - 12), (x + k, y - 4)], fill=P.O1)


reg("mushroom", mushroom)


# ---------- Minigolf-Bahn ----------
def golf(im, d, p, x, y):
    a = p.get("ang", 0); L, W = p.get("len", 9) * M / 2, 0.9 * M
    rect(d, x, y, a, -L - 2, -W - 2, L + 2, W + 2, fill=P.W2, outline=P.INK)
    rect(d, x, y, a, -L, -W, L, W, fill=(70, 160, 96))
    hx, hy = R([(L - 8, 0)], a, x, y)[0]
    d.ellipse([hx - 2, hy - 2, hx + 2, hy + 2], fill=P.INK)
    d.line([(hx, hy), (hx, hy - 10)], fill=P.WH0); d.polygon([(hx, hy - 10), (hx + 6, hy - 8), (hx, hy - 6)], fill=P.RED)
    ob = p.get("ob", 0)
    ox, oy = R([(0, 0)], a, x, y)[0]
    if ob == 1: d.rectangle([ox - 3, oy - 6, ox + 3, oy + 6], fill=P.W0, outline=P.INK)
    elif ob == 2: d.ellipse([ox - 6, oy - 6, ox + 6, oy + 6], outline=P.W0, width=2)
    elif ob == 3: d.polygon([(ox - 6, oy + 4), (ox, oy - 8), (ox + 6, oy + 4)], fill=P.ORANGE, outline=P.INK)
    bx, by = R([(-L + 6, 0)], a, x, y)[0]
    d.rectangle([bx - 1, by - 1, bx + 1, by + 1], fill=P.WH0)


reg("golf", golf)


# ---------- Schilder, Haltestelle, Fahne, Wagen ----------
def sign(im, d, p, x, y):
    w = p.get("w", 26)
    d.rectangle([x - w, y - 14, x + w, y], fill=p.get("col", (74, 70, 66)), outline=P.INK)
    d.rectangle([x - w + 4, y - 11, x + w - 4, y - 4], fill=p.get("plate", P.WH0))
    for i in range(int((2 * w - 12) / 6)):
        d.line([(x - w + 7 + i * 6, y - 9), (x - w + 10 + i * 6, y - 9)], fill=P.INK); d.line([(x - w + 7 + i * 6, y - 6), (x - w + 9 + i * 6, y - 6)], fill=(120, 120, 120))


reg("sign", sign)


def busstop(im, d, p, x, y):
    d.line([(x - 16, y), (x - 16, y - 20)], fill=(90, 94, 100), width=2); d.line([(x + 16, y), (x + 16, y - 20)], fill=(90, 94, 100), width=2)
    d.rectangle([x - 14, y - 6, x + 14, y - 3], fill=P.W1, outline=P.INK)
    d.line([(x + 22, y), (x + 22, y - 26)], fill=(90, 94, 100), width=2)
    d.rectangle([x + 18, y - 34, x + 27, y - 25], fill=P.BLUE, outline=P.INK); d.rectangle([x + 20, y - 32, x + 25, y - 28], fill=P.WH0)


def busstop_top(im, d, p, x, y):
    d.polygon([(x - 20, y - 24), (x + 20, y - 24), (x + 22, y - 16), (x - 22, y - 16)], fill=(170, 210, 226), outline=(90, 94, 100))
    d.line([(x - 18, y - 21), (x + 10, y - 21)], fill=P.WH0)


reg("busstop", busstop, busstop_top)


def flag(im, d, p, x, y):
    d.ellipse([x - 2, y - 1, x + 2, y + 1], fill=(90, 94, 100))


def flag_top(im, d, p, x, y):
    c = p.get("col", P.RED)
    d.line([(x, y), (x, y - 44)], fill=(200, 204, 208), width=2)
    d.polygon([(x + 1, y - 44), (x + 9, y - 42), (x + 17, y - 44), (x + 17, y - 33), (x + 9, y - 31), (x + 1, y - 33)], fill=c, outline=dark(c, 0.6))
    if p.get("band"): d.polygon([(x + 1, y - 40), (x + 9, y - 38), (x + 17, y - 40), (x + 17, y - 37), (x + 9, y - 35), (x + 1, y - 37)], fill=p["band"])


reg("flag", flag, flag_top)


def cart(im, d, p, x, y):
    a = p.get("ang", 0)
    rect(d, x, y, a, -13, -7, 13, 7, fill=P.WH0, outline=P.INK)
    rect(d, x, y, a, -9, -6, 6, 6, fill=(238, 228, 204))
    rect(d, x, y, a, 6, -6, 10, 6, fill=P.GL2)
    rect(d, x, y, a, -12, -6, -8, 6, fill=(92, 84, 72))


reg("cart", cart, shadow=lambda d, p, x, y: rect(d, x + 3, y + 3, p.get("ang", 0), -13, -7, 13, 7, fill=1))


# ---------- Mauer und Zaun (Linienzug in Metern relativ zum Anker) ----------
def wall(im, d, p, x, y):
    pts = [(x + (qx - p["ox"]) * M, y + (qy - p["oy"]) * M) for qx, qy in p["pts"]]
    kind = p.get("kind", "wall")
    if kind == "wall":
        d.line(pts, fill=P.INK, width=6); d.line(pts, fill=P.WH1, width=4)
        d.line([(a, b - 1) for a, b in pts], fill=P.WH0, width=1)
    elif kind == "hedge":
        for a, b in zip(pts, pts[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, int(L / 7))
            for i in range(n + 1):
                qx, qy = a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n
                d.ellipse([qx - 6, qy - 6, qx + 6, qy + 5], fill=P.V3, outline=P.V4)
                d.ellipse([qx - 5, qy - 6, qx + 1, qy - 1], fill=P.V2)
                if N.hash2(int(qx + p["x"]), int(qy + p["y"]), 3) < 0.25: d.point((qx - 2, qy - 3), fill=P.V1)
    elif kind == "fence":
        d.line(pts, fill=P.W3, width=1)
        for a, b in zip(pts, pts[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, int(L / 14))
            for i in range(n + 1):
                qx, qy = a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n
                d.rectangle([qx - 1, qy - 6, qx + 1, qy + 1], fill=P.W1, outline=P.W3)
        d.line([(a, b - 4) for a, b in pts], fill=P.W2, width=1)
    elif kind == "mesh":            # hoher Ballfangzaun
        d.line(pts, fill=(52, 96, 70), width=2)
        for a, b in zip(pts, pts[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, int(L / 30))
            for i in range(n + 1):
                qx, qy = a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n
                d.rectangle([qx - 1, qy - 12, qx + 1, qy], fill=(40, 76, 56))


def wall_shadow(d, p, x, y):
    if p.get("kind", "wall") in ("fence",): return
    pts = [(x + (qx - p["ox"]) * M + 4, y + (qy - p["oy"]) * M + 4) for qx, qy in p["pts"]]
    d.line(pts, fill=1, width=6)


reg("wall", wall, shadow=wall_shadow)


# ---------- v31 Lieferhof: Muellcontainer, Palette mit Kisten ----------
def skip(im, d, p, x, y):
    a = p.get("ang", 0); c = p.get("col", (60, 120, 70))
    rect(d, x, y, a, -9, -6, 9, 6, fill=c, outline=P.INK); rect(d, x, y, a, -9, -6, 9, -1, fill=dark(c, 0.75), outline=P.INK)
    for q in ((-7, 6), (7, 6)): d.point(R([q], a, x, y)[0], fill=P.INK)


reg("skip", skip, shadow=lambda d, p, x, y: rect(d, x + 3, y + 3, p.get("ang", 0), -9, -6, 9, 6, fill=1))


def crates(im, d, p, x, y):
    d.rectangle([x - 11, y - 8, x + 11, y + 8], fill=P.W1, outline=P.W3)
    for i, (qx, qy) in enumerate(((-6, -4), (4, -4), (-6, 3), (4, 3))):
        c = [P.RED, P.BLUE, P.YELLOW, (96, 150, 90)][(i + int(p["x"])) % 4]
        d.rectangle([x + qx - 4, y + qy - 3, x + qx + 4, y + qy + 3], fill=c, outline=P.INK); d.line([(x + qx - 3, y + qy), (x + qx + 3, y + qy)], fill=dark(c, 0.7))


reg("crates", crates, shadow=lambda d, p, x, y: d.rectangle([x - 8, y - 5, x + 14, y + 11], fill=1))


def swimmer(im, d, p, x, y):
    rng = N.rnd(p.get("seed", 1))
    skin = P.SKIN[int(rng.integers(0, 6))]; hair = P.HAIR[int(rng.integers(0, 6))]
    c = [P.PINK, P.YELLOW, P.RED, P.TEAL][int(rng.integers(0, 4))] if p.get("ring") else None
    if not SP.mensch(d, "schwimmt", x, y, haut=skin, haar=hair, stoff=c, ring=bool(c)): return
    if c:       # Schwimmreifen
        d.ellipse([x - 7, y - 5, x + 7, y + 5], fill=c, outline=dark(c, 0.7)); d.ellipse([x - 3, y - 2, x + 3, y + 2], fill=P.O2)
        d.rectangle([x - 2, y - 5, x + 2, y - 1], fill=skin, outline=(120, 80, 60)); d.rectangle([x - 2, y - 6, x + 2, y - 5], fill=hair)
        return
    d.ellipse([x - 7, y - 2, x + 7, y + 4], outline=P.O0)
    d.rectangle([x - 4, y - 1, x + 4, y + 1], fill=skin)
    d.rectangle([x - 2, y - 5, x + 2, y - 1], fill=skin, outline=(120, 80, 60)); d.rectangle([x - 2, y - 6, x + 2, y - 5], fill=hair)


reg("swimmer", swimmer)
