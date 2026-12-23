"""Moebel und Wanddeko fuer die Innenraeume, Teil 2: Wanddeko (Fenster, Regale, Bilder, Tueren), Spa, Gym, Shop, Kinderclub, Hotelzimmer,
Kueche, Strandclub. Aufbau wie infurn.py."""
import math
import numpy as np
from PIL import Image, ImageDraw
import noise as N, pal as P, sprites as SP
from inroom import T, dark, lite
from infurn import INK, FOOD, BOTTLE, box, person, rng_of, lampat, _front, _tops, FRONT

# ====================== Wanddeko: fn(room, d, im, px, py, pw, ph, **kw) ======================
VIEW = {"sea": ((150, 220, 232), (70, 186, 204), (246, 232, 190)), "pond": ((176, 216, 236), (140, 196, 150), (196, 180, 130)),
        "garden": ((176, 216, 236), (110, 180, 90), (90, 160, 80)), "pool": ((176, 216, 236), (110, 216, 236), (240, 226, 196)),
        "night": ((30, 40, 80), (20, 60, 90), (40, 50, 60)), "street": ((176, 216, 236), (150, 156, 164), (90, 94, 102))}


def window(view="sea", curtain=None, shaft=True, frame=(250, 250, 248)):
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 6, px + pw - 3, py + ph - (20 if ph > T else 9)
        sky, mid, low = VIEW[view]
        d.rectangle([a, b, c, e], fill=sky, outline=INK)
        hgt = e - b
        d.rectangle([a + 1, b + hgt * 0.55, c - 1, e - 1], fill=mid); d.rectangle([a + 1, e - hgt * 0.16, c - 1, e - 1], fill=low)
        if view in ("sea", "pool", "pond"):
            for q in range(int(a) + 4, int(c) - 6, 9): d.line([(q, b + hgt * 0.66 + (q % 3)), (q + 4, b + hgt * 0.66 + (q % 3))], fill=lite(mid, 50))
        if view in ("garden", "pool", "sea"):
            for q in range(int(a) + 10, int(c) - 8, 34):
                d.line([(q, b + hgt * 0.5), (q, e - 4)], fill=P.TRUNK1, width=2)
                for t in range(5): d.line([(q, b + hgt * 0.5), (q + math.cos(t * 0.8 - 2.6) * 9, b + hgt * 0.5 + math.sin(t * 0.8 - 2.6) * 7)], fill=P.V2, width=2)
        d.line([(a + 5, b + 4), (a + 18, b + 4)], fill=(255, 255, 255)); d.line([(a + 8, b + 7), (a + 14, b + 7)], fill=(255, 255, 255))
        q = a
        while q <= c: d.line([(q, b), (q, e)], fill=frame, width=2); q += max(24, (c - a) / max(1, round((c - a) / 30)))
        d.line([(a, (b + e) / 2), (c, (b + e) / 2)], fill=frame)
        d.rectangle([a - 1, e, c + 1, e + 2], fill=dark(frame, 0.8), outline=INK)
        if curtain:
            for sx in (a - 2, c - 7):
                d.rectangle([sx, b - 2, sx + 9, e + 6], fill=curtain, outline=dark(curtain, 0.6))
                for k in range(2): d.line([(sx + 3 + k * 3, b), (sx + 3 + k * 3, e + 5)], fill=dark(curtain, 0.82))
        if shaft and view != "night":
            fy = py + ph
            room.lamp((a + c) / 2 + 8, fy + 14, max(50, (c - a) * 0.6), 0.7)
    return deco


def shelf(kind="bottles", wood=(92, 62, 40), lit=False):
    COL = {"bottles": BOTTLE, "wine": [(90, 20, 40), (60, 90, 50), (40, 30, 40), (120, 30, 50)], "goods": [P.RED, P.BLUE, P.YELLOW, P.TEAL, P.PINK, P.ORANGE, P.WH0, P.PURPLE],
           "books": [(150, 60, 50), (60, 90, 140), (200, 170, 90), (70, 120, 90), (230, 226, 214)], "towels": [(252, 252, 252), (236, 240, 244), (220, 232, 240)],
           "glass": [(214, 236, 244), (236, 246, 250)], "toys": [P.RED, P.BLUE, P.YELLOW, (96, 196, 130), P.PINK, P.ORANGE], "products": [(250, 250, 250), (200, 226, 210), (236, 214, 190), (180, 210, 230)]}

    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 2, py + 5, px + pw - 2, py + ph - 6
        d.rectangle([a, b, c, e], fill=wood if not lit else (250, 232, 180), outline=INK)
        rows = max(2, int((e - b) / 13))
        for r in range(rows):
            yy = b + (r + 1) * (e - b) / rows - 2
            d.line([(a + 1, yy), (c - 1, yy)], fill=lite(wood, 46) if not lit else (214, 170, 110), width=2)
            q = a + 4; cols = COL[kind]
            while q < c - 6:
                cc = cols[int(N.hash2(int(q), int(yy), 9) * len(cols)) % len(cols)]
                if kind in ("goods", "toys"): d.rectangle([q, yy - 9, q + 7, yy - 1], fill=cc, outline=INK); q += 10
                elif kind == "towels": d.rounded_rectangle([q, yy - 6, q + 11, yy - 1], 2, fill=cc, outline=(180, 180, 180)); q += 13
                elif kind == "books": hh = 7 + int(N.hash2(int(q), int(yy), 3) * 3); d.rectangle([q, yy - hh, q + 2, yy - 1], fill=cc); q += 4
                elif kind == "products": d.rounded_rectangle([q, yy - 8, q + 4, yy - 1], 1, fill=cc, outline=(150, 150, 150)); q += 7
                else: d.rectangle([q, yy - 8, q + 3, yy - 1], fill=cc); d.point((q + 1, yy - 9), fill=INK); q += 6
        if lit: room.lamp((a + c) / 2, py + ph + 10, 60, 0.6)
    return deco


def picture(kind="sea", frame=(150, 110, 70)):
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + 8, px + pw - 4, py + ph - (22 if ph > T else 8)
        if kind == "tv":
            d.rectangle([a, b, c, e], fill=(18, 20, 26), outline=INK); d.rectangle([a + 2, b + 2, c - 2, e - 2], fill=(52, 150, 80))
            d.line([((a + c) / 2, b + 2), ((a + c) / 2, e - 2)], fill=(236, 240, 236)); d.ellipse([(a + c) / 2 - 5, (b + e) / 2 - 5, (a + c) / 2 + 5, (b + e) / 2 + 5], outline=(236, 240, 236))
            d.rectangle([a + 2, b + 2, a + 12, b + 6], fill=(30, 30, 36)); d.point((a + 5, b + 4), fill=P.RED); d.point(((a + c) / 2 + 9, (b + e) / 2 + 4), fill=(250, 250, 250))
        elif kind == "screen":
            d.rectangle([a, b, c, e], fill=(250, 250, 250), outline=INK); d.rectangle([a + 4, b + 4, c - 4, e - 4], fill=(60, 90, 160))
            d.rectangle([a + 9, b + 9, a + 9 + (c - a) * 0.4, b + 12], fill=(250, 250, 250)); d.polygon([(c - 30, e - 8), (c - 22, e - 20), (c - 14, e - 12), (c - 8, e - 24), (c - 8, e - 8)], fill=P.YELLOW)
        elif kind == "mirror":
            d.rectangle([a, b - 2, c, e + 2], fill=(214, 184, 96), outline=INK); d.rectangle([a + 3, b + 1, c - 3, e - 1], fill=(200, 228, 238)); d.line([(a + 6, e - 4), (a + 14, b + 4)], fill=(255, 255, 255)); d.line([(a + 11, e - 4), (a + 19, b + 4)], fill=(255, 255, 255))
        elif kind == "dart":
            m = (a + c) / 2; n = (b + e) / 2
            d.rectangle([m - 14, n - 14, m + 14, n + 14], fill=(60, 40, 30), outline=INK); d.ellipse([m - 11, n - 11, m + 11, n + 11], fill=(30, 30, 34), outline=INK)
            d.ellipse([m - 7, n - 7, m + 7, n + 7], fill=(200, 60, 50)); d.ellipse([m - 3, n - 3, m + 3, n + 3], fill=(240, 230, 200)); d.point((m, n), fill=P.RED)
        elif kind == "mural":
            d.rectangle([a, b - 2, c, e + 4], fill=(30, 26, 38), outline=INK)
            for i in range(int((c - a) / 9)):
                cx = a + 6 + i * 9; cy = b + 6 + (i * 7) % max(4, int(e - b - 10))
                d.line([(cx, cy + 4), (cx - 2 + (i % 3), e + 2)], fill=(60, 130, 70))
                d.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=[P.PINK, P.RED, P.ORANGE, P.YELLOW, (200, 80, 160), (240, 240, 230)][i % 6]); d.point((cx, cy), fill=P.YELLOW)
        elif kind == "panel":
            d.rectangle([a - 2, b - 2, c + 2, e + 6], fill=(255, 240, 200), outline=(206, 184, 140))
            for q in range(int(a) + 4, int(c), 8): d.line([(q, b - 1), (q, e + 5)], fill=(240, 218, 170))
            room.lamp((a + c) / 2, py + ph + 6, 46, 0.5)
        elif kind == "clock":
            m = (a + c) / 2; n = (b + e) / 2
            d.ellipse([m - 9, n - 9, m + 9, n + 9], fill=(250, 250, 250), outline=INK); d.line([(m, n), (m, n - 6)], fill=INK); d.line([(m, n), (m + 4, n + 2)], fill=INK)
        elif kind == "jersey":
            for i in range(max(1, int((c - a) / 22))):
                q = a + 4 + i * 22; cc = [P.RED, (60, 110, 190), (250, 250, 250), P.YELLOW][i % 4]
                d.polygon([(q, b + 2), (q + 5, b), (q + 11, b), (q + 16, b + 2), (q + 13, b + 7), (q + 13, e), (q + 3, e), (q + 3, b + 7)], fill=cc, outline=INK); d.rectangle([q + 6, b + 6, q + 10, b + 11], fill=dark(cc, 0.6))
        elif kind == "neon":
            col = frame
            d.rectangle([a, b, c, e], fill=(26, 24, 32), outline=INK)
            for i in range(int((c - a - 8) / 7)): d.line([(a + 5 + i * 7, b + 5 + (i % 2) * 2), (a + 9 + i * 7, e - 5 - (i % 2) * 2)], fill=col, width=2)
            room.lamp((a + c) / 2, py + ph + 8, 50, 0.5)
        elif kind == "board":
            d.rectangle([a, b, c, e], fill=(36, 44, 40), outline=frame)
            for i in range(max(1, int((e - b - 6) / 5))): d.line([(a + 4, b + 4 + i * 5), (a + 4 + (c - a - 8) * (0.5 + 0.4 * N.hash2(i, int(a), 5)), b + 4 + i * 5)], fill=(236, 236, 226))
        elif kind == "abstract":
            d.rectangle([a, b, c, e], fill=(250, 248, 240), outline=frame, width=2)
            d.ellipse([a + 4, b + 4, a + (c - a) * 0.6, e - 4], fill=(226, 150, 76)); d.rectangle([a + (c - a) * 0.45, b + 6, c - 5, e - 8], fill=(70, 150, 160))
        elif kind == "photo":
            d.rectangle([a, b, c, e], fill=(250, 250, 250), outline=INK); d.rectangle([a + 3, b + 3, c - 3, e - 3], fill=(120, 124, 130)); d.ellipse([(a + c) / 2 - 5, b + 5, (a + c) / 2 + 5, b + 15], fill=(200, 204, 208))
        elif kind == "plan":
            d.rectangle([a, b, c, e], fill=(250, 250, 244), outline=INK); d.rectangle([a + 4, b + 4, c - 4, e - 4], outline=(200, 60, 50)); d.line([(a + 6, (b + e) / 2), (c - 6, (b + e) / 2)], fill=(60, 160, 90)); d.rectangle([c - 10, b + 2, c - 4, b + 6], fill=(60, 160, 90))
        elif kind == "fireplace":
            d.rectangle([a - 2, b + 4, c + 2, e + 6], fill=(200, 190, 170), outline=INK)
            for q in range(int(a), int(c), 9):
                for v_ in range(int(b) + 6, int(e) + 4, 7): d.rectangle([q + (v_ // 7 % 2) * 4, v_, q + 7 + (v_ // 7 % 2) * 4, v_ + 5], outline=(150, 140, 120))
            d.rectangle([a + 8, (b + e) / 2, c - 8, e + 6], fill=(26, 20, 18), outline=INK)
            for k in range(3): d.polygon([(a + 12 + k * 7, e + 5), (a + 15 + k * 7, e - 6 - (k % 2) * 4), (a + 18 + k * 7, e + 5)], fill=[P.ORANGE, P.YELLOW][k % 2])
        elif kind == "logo":
            m_ = (a + c) / 2; n_ = (b + e) / 2
            d.ellipse([m_ - 14, n_ - 14, m_ + 14, n_ + 14], fill=(30, 90, 150), outline=(120, 220, 250), width=2); d.ellipse([m_ - 8, n_ - 5, m_ + 8, n_ + 5], outline=(250, 250, 250)); d.line([(m_ - 6, n_), (m_ + 6, n_)], fill=(250, 250, 250))
            room.lamp(m_, py + ph + 6, 46, 0.5)
        elif kind == "white":
            d.rectangle([a, b, c, e], fill=(252, 252, 250), outline=(150, 150, 150)); d.rectangle([a - 1, b - 3, c + 1, b], fill=(60, 62, 70))
        elif kind == "banner":
            col_ = frame
            d.rectangle([a + 6, b - 2, c - 6, e + 8], fill=col_, outline=INK)
            for k in range(int((e - b + 6) / 6)): d.rectangle([a + 10, b + 2 + k * 6, c - 10, b + 5 + k * 6], fill=(250, 250, 250))
        elif kind == "plates":
            for i in range(max(1, int((c - a) / 13))):
                q = a + 7 + i * 13; v_ = b + 4 + (i * 7) % max(4, int(e - b - 8))
                d.ellipse([q - 5, v_ - 5, q + 5, v_ + 5], fill=(250, 250, 250), outline=(120, 150, 190)); d.ellipse([q - 2, v_ - 2, q + 2, v_ + 2], fill=(120, 160, 210))
        elif kind == "cowhide":
            d.rectangle([a - 2, b - 4, c + 2, e + 6], fill=(246, 240, 228), outline=(90, 60, 40))
            for i in range(int((c - a) / 10)):
                qx = a + 4 + i * 10 + int(N.hash2(i, int(a), 3) * 5); qy = b + int(N.hash2(i, int(a), 4) * max(4, e - b - 6))
                d.ellipse([qx - 5, qy - 4, qx + 6, qy + 5], fill=[(96, 62, 40), (60, 40, 30), (150, 100, 60)][i % 3])
            for q in range(int(a) + 22, int(c), 24): d.line([(q, b - 3), (q, e + 5)], fill=(90, 60, 40))
        elif kind == "arch":
            d.rectangle([a + 2, b + 8, c - 2, e + 4], fill=(26, 26, 30), outline=INK); d.pieslice([a + 2, b - 6, c - 2, b + 22], 180, 360, fill=(26, 26, 30), outline=INK)
            d.rectangle([a + 5, b + 9, c - 5, e + 1], fill=(190, 222, 232)); d.pieslice([a + 5, b - 3, c - 5, b + 21], 180, 360, fill=(190, 222, 232))
            for q in (a + (c - a) / 3, a + 2 * (c - a) / 3): d.line([(q, b - 2), (q, e + 1)], fill=(26, 26, 30))
            for v in (b + 10, (b + e) / 2 + 6): d.line([(a + 5, v), (c - 5, v)], fill=(26, 26, 30))
        elif kind == "aquarium":
            d.rectangle([a - 2, b - 2, c + 2, e + 4], fill=(60, 66, 76), outline=INK); d.rectangle([a + 1, b + 1, c - 1, e + 1], fill=(60, 150, 200))
            for i in range(max(1, int((c - a) / 16))):
                qx = a + 8 + i * 16; qy = e - 5 - (i % 2) * 6
                d.ellipse([qx - 5, qy - 3, qx + 5, qy + 3], fill=(200, 70, 50), outline=(120, 30, 20)); d.line([(qx + 5, qy - 2), (qx + 9, qy - 5)], fill=(200, 70, 50)); d.line([(qx + 5, qy + 2), (qx + 9, qy + 4)], fill=(200, 70, 50))
            for q in range(int(a) + 4, int(c), 9): d.point((q, b + 4 + (q % 5)), fill=(200, 236, 250))
        else:           # Meerbild: tuerkises Luftbild im Holzrahmen
            d.rectangle([a, b, c, e], fill=frame, outline=INK); d.rectangle([a + 2, b + 2, c - 2, e - 2], fill=(70, 196, 206))
            d.polygon([(a + 2, e - 2), (a + 2, (b + e) / 2 + 2), (a + (c - a) * 0.45, e - 2)], fill=(240, 226, 190)); d.line([(a + 6, b + 6), (c - 8, b + 9)], fill=(226, 250, 250))
    return deco


def sign(text_w=None, col=(250, 246, 236), ink=INK):
    """Schriftzug als Pixelbalken (Text selbst kommt als Schild ueber die Karte)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 5, py + ph - 34 if ph > T else py + 8, px + pw - 5, py + ph - 20 if ph > T else py + 22
        d.rectangle([a, b, c, e], fill=col, outline=INK)
        for i in range(int((c - a - 6) / 7)): d.rectangle([a + 4 + i * 7, b + 4, a + 8 + i * 7, e - 4], fill=ink)
    return deco


def door(col=(150, 110, 70), kind="wood", num=False):
    """Tuer in der Wandflaeche (zu, reine Kulisse): wood, glass, lift, swing (Kueche), curtain, arch"""
    def deco(room, d, im, px, py, pw, ph):
        a, c = px + 4, px + pw - 4; e = py + ph - 5; b = py + (12 if ph > T else 3)
        if kind == "lift":
            d.rectangle([a - 2, b - 4, c + 2, e], fill=(150, 154, 162), outline=INK); d.rectangle([a + 1, b, c - 1, e], fill=(200, 204, 210), outline=INK); d.line([((a + c) / 2, b), ((a + c) / 2, e)], fill=INK)
            d.rectangle([(a + c) / 2 - 5, b - 9, (a + c) / 2 + 5, b - 5], fill=(26, 26, 30)); d.point(((a + c) / 2 - 2, b - 7), fill=(250, 160, 60)); d.point(((a + c) / 2 + 2, b - 7), fill=(250, 160, 60))
        elif kind == "carved":         # geschnitzte Holz-Doppeltuer im Steinportal
            d.rectangle([a - 6, b - 8, c + 6, e], fill=(214, 204, 184), outline=INK); d.rectangle([a - 2, b - 3, c + 2, e], fill=(96, 62, 40), outline=INK)
            d.line([((a + c) / 2, b - 3), ((a + c) / 2, e)], fill=INK)
            for q in (a + 2, (a + c) / 2 + 3):
                for v_ in range(int(b) + 2, int(e) - 6, 9): d.rectangle([q, v_, q + (c - a) / 2 - 6, v_ + 6], outline=(60, 40, 26)); d.point((q + 3, v_ + 3), fill=(150, 104, 62))
        elif kind == "niche":          # Duschnische im weissen Kubus
            d.rectangle([a, b, c, e], fill=(150, 140, 126), outline=INK); d.rectangle([a + 3, b + 2, c - 3, e], fill=(110, 102, 92)); d.line([((a + c) / 2, b + 4), ((a + c) / 2, b + 12)], fill=(200, 204, 210))
        elif kind == "glass":
            d.rectangle([a, b, c, e], fill=(190, 226, 238), outline=INK); d.line([((a + c) / 2, b), ((a + c) / 2, e)], fill=(250, 250, 250), width=2); d.line([(a + 4, e - 8), (a + 10, b + 6)], fill=(255, 255, 255))
        elif kind == "curtain":
            d.rectangle([a, b, c, e], fill=col, outline=INK)
            for q in range(int(a) + 3, int(c), 4): d.line([(q, b + 1), (q, e - 1)], fill=dark(col, 0.82))
            d.line([(a - 1, b), (c + 1, b)], fill=(214, 184, 96), width=2)
        elif kind == "arch":
            d.rectangle([a, b + 6, c, e], fill=(40, 34, 30), outline=INK); d.pieslice([a, b - 2, c, b + 16], 180, 360, fill=(40, 34, 30), outline=INK)
        else:
            d.rectangle([a - 2, b - 2, c + 2, e], fill=dark(col, 0.7), outline=INK); d.rectangle([a, b, c, e], fill=col, outline=INK)
            d.rectangle([a + 3, b + 3, c - 3, (b + e) / 2 - 2], outline=dark(col, 0.8)); d.rectangle([a + 3, (b + e) / 2 + 2, c - 3, e - 3], outline=dark(col, 0.8)); d.ellipse([c - 8, (b + e) / 2 - 2, c - 4, (b + e) / 2 + 2], fill=(214, 184, 96), outline=INK)
            if kind == "swing": d.ellipse([(a + c) / 2 - 5, b + 5, (a + c) / 2 + 5, b + 15], fill=(190, 226, 238), outline=INK)
            if num: d.rectangle([(a + c) / 2 - 5, b + 4, (a + c) / 2 + 5, b + 9], fill=(250, 250, 250), outline=INK)
    return deco


def sconce(col=(255, 236, 170)):
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2; n = py + (ph * 0.4)
        d.rectangle([m - 3, n - 6, m + 3, n + 2], fill=col, outline=(150, 130, 80)); d.rectangle([m - 1, n + 2, m + 1, n + 6], fill=(120, 110, 90))
        room.lamp(m, py + ph + 8, 44, 0.6)
    return deco


def passthru():
    """Durchreiche zur Kueche: dunkle Oeffnung mit Waermelampen und Koechen"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 2, py + ph - 44 if ph > T else py + 4, px + pw - 2, py + ph - 14
        d.rectangle([a, b, c, e], fill=(60, 64, 70), outline=INK)
        for i in range(max(1, int(pw / 40))): person(d, a + 20 + i * 40, e + 4, int(a + i * 13), "chef", sit=True)
        d.rectangle([a, e - 3, c, e + 4], fill=(190, 196, 204), outline=INK)
        for q in range(int(a) + 12, int(c) - 8, 22): d.rectangle([q - 5, b + 1, q + 5, b + 5], fill=(250, 170, 70), outline=INK); d.ellipse([q - 5, e - 5, q + 5, e + 1], fill=(252, 252, 252), outline=(150, 150, 150))
    return deco


def fridge(kind="drinks"):
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 6, px + pw - 3, py + ph - 5
        d.rectangle([a, b, c, e], fill=(60, 66, 76), outline=INK); d.rectangle([a + 3, b + 3, c - 3, e - 3], fill=(190, 226, 238), outline=INK)
        for r in range(max(2, int((e - b) / 12))):
            yy = b + 12 + r * 12
            d.line([(a + 3, yy), (c - 3, yy)], fill=(120, 150, 170))
            for q in range(int(a) + 6, int(c) - 6, 5): d.rectangle([q, yy - 7, q + 2, yy - 1], fill=BOTTLE[int(N.hash2(q, r, 4) * 8) % 8] if kind == "drinks" else [(250, 200, 220), (250, 240, 200), (150, 100, 70), (190, 230, 190)][(q + r) % 4])
    return deco


def lockers(col=(96, 150, 170)):
    def deco(room, d, im, px, py, pw, ph):
        a, b, e = px + 2, py + 6, py + ph - 5
        for q in range(int(a), int(px + pw - 12), 15):
            d.rectangle([q, b, q + 14, e], fill=col, outline=INK); d.line([(q, (b + e) / 2), (q + 14, (b + e) / 2)], fill=INK)
            d.rectangle([q + 10, b + 6, q + 12, b + 9], fill=(214, 184, 96)); d.rectangle([q + 10, (b + e) / 2 + 6, q + 12, (b + e) / 2 + 9], fill=(214, 184, 96))
    return deco


def rail(col=(60, 62, 70), glass=True):
    """Gelaender (Balkon, Terrasse) als Moebel-Lauf: schwarzes Metall mit getoentem Glas"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            if w >= h:
                yy = b + 20
                if glass: d.rectangle([a, yy - 12, c, yy], fill=(170, 206, 214))
                d.line([(a, yy - 12), (c, yy - 12)], fill=col, width=2); d.line([(a, yy), (c, yy)], fill=col, width=2)
                for q in range(int(a), int(c) + 1, 16): d.line([(q, yy - 12), (q, yy)], fill=col, width=2)
            else:
                xx = a + 16
                d.line([(xx, b), (xx, e)], fill=col, width=3)
                for q in range(int(b), int(e) + 1, 16): d.rectangle([xx - 2, q - 2, xx + 2, q + 2], fill=col)
        room.add(b + 21 if w >= h else e, draw)
    return item


# ====================== Spa, Gym ======================
def water(col=(110, 216, 236), rim=(150, 152, 156), kind="pool", people=0.0):
    """Becken (Feldstueck, nicht begehbar): Rand, Wasser mit Lichtnetz; kind: pool, jacuzzi (Blubber), cold"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 3, y * T + 3, (x + w) * T - 3, (y + h) * T - 3
        room.spot("becken", (a + c) / 2, (b + e) / 2, kind); room.spot("einstieg", c - 9, b + 2)       # Leiter oben rechts

        def draw(d, im):
            d.rounded_rectangle([a - 5, b - 5, c + 5, e + 5], 6, fill=rim, outline=INK)
            d.rounded_rectangle([a, b, c, e], 4, fill=col, outline=dark(col, 0.55))
            arr = np.asarray(im).copy()
            ia, ib, ic, ie = int(a) + 2, int(b) + 2, int(c) - 1, int(e) - 1
            Y, X = np.mgrid[ib:ie, ia:ic]
            v = N.fbm(X, Y, 40, 601, 2); v2 = N.fbm(X + 200, Y, 40, 602, 2)
            sub = arr[ib:ie, ia:ic]
            sub[(np.abs(v - 0.5) < 0.016) | (np.abs(v2 - 0.5) < 0.014)] = (*lite(col, 60), 255)
            sub[(Y - ib) < 5] = (*dark(col, 0.82), 255)
            if kind == "jacuzzi":
                bub = N.hash2(X // 2, Y // 2, 603) < 0.10
                sub[bub] = (240, 250, 255, 255)
            im.paste(Image.fromarray(arr, "RGBA"))
            d2 = ImageDraw.Draw(im)
            d2.line([(c - 12, b - 5), (c - 12, b + 8)], fill=(200, 204, 210), width=2); d2.line([(c - 6, b - 5), (c - 6, b + 8)], fill=(200, 204, 210), width=2)      # Leiter
            n = int(w * h * people)
            for i in range(n):
                r = rng_of(x, y, i); qx, qy = a + 12 + r.random() * (c - a - 24), b + 12 + r.random() * (e - b - 20)
                d2.ellipse([qx - 7, qy - 2, qx + 7, qy + 4], outline=lite(col, 70)); person(d2, qx, qy + 3, int(qx * 3 + qy), sit=True)
        room.add(b - 500, draw)
    return item


def lounger(occ=0.5, col=(246, 246, 244), frame=(160, 162, 168), robe=True):
    def item(room, x, y, w, h):
        for i in range(w):
            a, b = (x + i) * T + 4, y * T + 2
            hh = h * T - 6
            room.spot("liege", a + 11, b + hh / 2, 0, occ=N.hash2(int(a), int(b), 6) < occ)

            def draw(d, im, a=a, b=b, i=i):
                room.shadow(a, b + 4, a + 22, b + hh)
                d.rounded_rectangle([a, b, a + 22, b + hh], 4, fill=frame, outline=INK)
                d.rectangle([a + 3, b + 3, a + 19, b + hh - 3], fill=col); d.rectangle([a + 3, b + 3, a + 19, b + 12], fill=dark(col, 0.92))
                if N.hash2(int(a), int(b), 6) < occ:
                    r = N.rnd(int(a * 3 + b)); skin = P.SKIN[int(r.integers(0, 6))]
                    stoff = (252, 252, 252) if robe else SP.SWIM[int(r.integers(0, 10))]; haar = P.HAIR[int(r.integers(0, 6))]
                    if not SP.mensch(d, "ruht", a + 11, b + hh / 2, haut=skin, stoff=stoff, haar=haar, maske=robe, h=hh): return
                    d.rectangle([a + 5, b + 16, a + 17, b + hh - 6], fill=stoff, outline=(190, 190, 190))
                    d.rectangle([a + 7, b + 6, a + 15, b + 15], fill=skin, outline=INK); d.rectangle([a + 7, b + 5, a + 15, b + 8], fill=haar)
                    if robe: d.rectangle([a + 8, b + 10, a + 14, b + 11], fill=(120, 200, 120))
            room.add(b + hh, draw)
    return item


def massage():
    def item(room, x, y, w, h):
        a, b = x * T + 4, y * T + 2
        room.spot("geraet", (x + w / 2) * T, (y + h / 2) * T, "massageliege")

        def draw(d, im):
            hh = h * T - 6
            room.shadow(a, b + 6, a + w * T - 8, b + hh)
            box(d, a, b + 8, a + w * T - 8, b + hh, 8, (150, 154, 162), (104, 64, 40))
            d.rectangle([a + 3, b + 2, a + w * T - 11, b + hh - 12], fill=(252, 252, 252)); d.ellipse([a + w * T / 2 - 9, b + 2, a + w * T / 2 + 1, b + 10], fill=(226, 230, 234))
            if (x + y) % 2 == 0 and SP.mensch(d, "massage", a + w * T / 2 - 4, b + hh / 2, haut=P.SKIN[(x + y) % 4], stoff=(252, 252, 252), haar=P.HAIR[(x + y) % 6], w=w * T, h=hh):
                d.rectangle([a + 6, b + 12, a + w * T - 14, b + hh - 14], fill=P.SKIN[(x + y) % 4], outline=INK); d.rectangle([a + 6, b + hh - 26, a + w * T - 14, b + hh - 14], fill=(252, 252, 252), outline=(190, 190, 190))
            if (x + y) % 2 == 0: person(d, a + w * T - 2, b + hh - 4, x * 7 + y, "spa")
        room.add(y * T + h * T - 4, draw)
    return item


def sauna(kind="bench"):
    """Saunabank in zwei Stufen (Feldstueck) oder Ofen"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        if kind == "stove": room.spot("geraet", (a + c) / 2, (b + e) / 2, "saunaofen")
        else:
            for i in range(w): room.spot("sitz", a + i * T + 16, b + 16, occ=N.hash2(x + i, y, 8) < 0.5)

        def draw(d, im):
            if kind == "stove":
                box(d, a + 5, b + 14, c - 5, e - 4, 12, (70, 72, 78), (50, 52, 58))
                for i in range(6): d.ellipse([a + 8 + (i % 3) * 6, b + 1 + (i // 3) * 5, a + 13 + (i % 3) * 6, b + 6 + (i // 3) * 5], fill=(150, 150, 156), outline=INK)
                d.rectangle([c - 8, e - 10, c - 2, e - 2], fill=(170, 120, 70), outline=INK)
            else:
                box(d, a, b + 16, c, e - 14, 16, (226, 180, 120), (176, 130, 80)); box(d, a, e - 14 + 8, c, e, 8, (226, 180, 120), (176, 130, 80))
                for q in range(int(a) + 5, int(c), 6): d.line([(q, b + 1), (q, e - 31)], fill=(196, 150, 96))
                for i in range(w):
                    if N.hash2(x + i, y, 8) < 0.5: person(d, a + i * T + 16, b + 16, (x + i) * 31 + y, "robe", sit=True)
        room.add(e, draw)
    return item


def shower():
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("dusche", a + 16, b + 16)
        room.add(b + T, lambda d, im: (d.rectangle([a + 2, b + 2, a + T - 2, b + T - 2], fill=(206, 224, 228), outline=(150, 180, 190)), d.ellipse([a + 12, b + 12, a + 20, b + 20], fill=(150, 156, 164), outline=INK),
                                       [d.line([(a + 6 + k * 5, b + 6), (a + 6 + k * 5, b + 26)], fill=(190, 226, 240)) for k in range(5)]))
        room.top(lambda d, im: d.ellipse([a + 9, b - 16, a + 23, b - 8], fill=(200, 204, 210, 255), outline=INK + (255,)))
    return item


def bench(col=(196, 150, 100)):
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 8, (x + w) * T - 2, (y + h) * T - 8
        for j in range(h):
            for i in range(w): room.spot("sitz", (x + i + 0.5) * T, (y + j + 0.5) * T)

        def draw(d, im):
            room.shadow(a, b, c, e + 4); box(d, a, b + 6, c, e + 4, 6, col, dark(col, 0.7))
            for q in range(int(a) + 6, int(c), 8): d.line([(q, b + 1), (q, e - 3)], fill=dark(col, 0.85))
            if w > 1 and (x + y) % 2: d.rounded_rectangle([a + 6, b, a + 20, b + 6], 2, fill=(252, 252, 252), outline=(180, 180, 180))
        room.add(e + 4, draw)
    return item


def gym(kind="tread"):
    def item(room, x, y, w, h):
        for i in range(w if kind in ("tread", "bike", "xtrain", "spin") else 1):
            a, b = (x + i) * T, y * T
            hh = h * T
            single = kind in ("tread", "bike", "xtrain", "spin", "press", "ball")
            room.spot("geraet", a + (16 if single else w * T / 2), b + hh / 2, {"tread": "laufband", "bike": "ergometer", "spin": "spinning-rad", "xtrain": "crosstrainer", "rack": "hantelregal", "press": "hantelbank", "mat": "matte", "ball": "gymnastikball"}[kind])

            def draw(d, im, a=a, b=b, i=i):
                room.shadow(a + 4, b + 8, a + 28, b + hh - 4)
                if kind == "tread":
                    d.rectangle([a + 5, b + 12, a + 27, b + hh - 4], fill=(40, 42, 48), outline=INK); d.rectangle([a + 8, b + 16, a + 24, b + hh - 8], fill=(88, 92, 100))
                    for q in range(b + 20, b + hh - 10, 6): d.line([(a + 9, q), (a + 23, q)], fill=(70, 74, 82))
                    d.rectangle([a + 4, b + 2, a + 28, b + 12], fill=(60, 64, 72), outline=INK); d.rectangle([a + 10, b + 4, a + 22, b + 9], fill=(120, 220, 160))
                    if N.hash2(a, b, 5) < 0.6: person(d, a + 16, b + hh - 14, int(a + b))
                elif kind in ("bike", "spin"):
                    d.ellipse([a + 7, b + hh - 26, a + 25, b + hh - 8], outline=(40, 42, 48), width=3); d.ellipse([a + 13, b + hh - 20, a + 19, b + hh - 14], fill=(200, 60, 50) if kind == "spin" else (90, 94, 102))
                    d.line([(a + 16, b + hh - 20), (a + 16, b + 8)], fill=(60, 64, 72), width=3); d.rectangle([a + 8, b + 5, a + 24, b + 9], fill=(40, 42, 48)); d.rectangle([a + 12, b + hh - 34, a + 20, b + hh - 30], fill=(30, 30, 36))
                    if N.hash2(a, b, 5) < 0.5: person(d, a + 16, b + hh - 22, int(a + b), sit=True)
                elif kind == "xtrain":
                    d.ellipse([a + 6, b + hh - 22, a + 26, b + hh - 6], fill=(60, 64, 72), outline=INK); d.line([(a + 9, b + 6), (a + 12, b + hh - 12)], fill=(150, 154, 162), width=2); d.line([(a + 23, b + 6), (a + 20, b + hh - 12)], fill=(150, 154, 162), width=2)
                    d.rectangle([a + 11, b + 2, a + 21, b + 8], fill=(120, 220, 160), outline=INK)
                elif kind == "rack":
                    ww = w * T
                    box(d, a + 2, b + 14, a + ww - 2, b + hh - 4, 10, (70, 74, 82), (50, 52, 58))
                    for k in range(int(ww / 11)):
                        q = a + 6 + k * 11; d.rectangle([q, b + 6, q + 7, b + 9], fill=(170, 174, 180)); d.rectangle([q - 1, b + 4, q + 1, b + 11], fill=(26, 26, 30)); d.rectangle([q + 6, b + 4, q + 8, b + 11], fill=(26, 26, 30))
                elif kind == "press":
                    d.rectangle([a + 9, b + 12, a + 23, b + hh - 4], fill=(70, 74, 82), outline=INK); d.rectangle([a + 11, b + 14, a + 21, b + hh - 8], fill=(150, 40, 46))
                    d.line([(a + 1, b + 16), (a + 31, b + 16)], fill=(190, 194, 200), width=2)
                    for q in (a + 1, a + 27): d.rectangle([q, b + 10, q + 4, b + 22], fill=(26, 26, 30))
                    if N.hash2(a, b, 5) < 0.5 and SP.mensch(d, "drueckt", a + 16, b + hh / 2, haut=P.SKIN[(a // 32) % 4], stoff=SP.SWIM[(a + b) % 10], h=hh): d.rectangle([a + 12, b + 20, a + 20, b + hh - 10], fill=SP.SWIM[(a + b) % 10]); d.rectangle([a + 13, b + 13, a + 19, b + 19], fill=P.SKIN[(a // 32) % 4], outline=INK)
                elif kind == "mat":
                    ww = w * T
                    d.rounded_rectangle([a + 3, b + 6, a + ww - 3, b + hh - 6], 3, fill=[(120, 90, 180), (60, 160, 150), (230, 120, 90)][(x + y) % 3], outline=INK)
                    if (x + y) % 2 == 0: SP.lying(d, a + ww / 2, b + hh / 2, 0, P.SKIN[(x + y) % 4], SP.SWIM[(x * 3 + y) % 10], P.HAIR[x % 6], big=True)
                elif kind == "ball":
                    d.ellipse([a + 6, b + 6, a + 26, b + 26], fill=[(120, 190, 230), (230, 120, 160), (170, 210, 90)][(x + y) % 3], outline=INK); d.ellipse([a + 10, b + 9, a + 16, b + 14], fill=(250, 250, 250))
            room.add(b + hh - 4, draw)
    return item


# ====================== Shop ======================
def gondola(kind="goods", wood=(236, 228, 210)):
    """Verkaufsregal mitten im Raum: Ware von oben und an der Front"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 6, (x + w) * T - 2, (y + h) * T - 2
        room.spot("regal", (a + c) / 2, (b + e) / 2, kind)
        cols = {"goods": [P.RED, P.BLUE, P.YELLOW, P.TEAL, P.PINK, P.ORANGE, P.WH0, P.PURPLE], "snacks": [(236, 200, 90), (200, 60, 50), (60, 110, 190), (120, 180, 80)],
                "sun": [(250, 160, 60), (250, 220, 90), (250, 250, 250), (60, 150, 190)], "toys": [P.RED, P.BLUE, P.YELLOW, (96, 196, 130), P.PINK]}[kind]

        def draw(d, im):
            room.shadow(a, b, c, e)
            box(d, a, b + 16, c, e, 16, wood, dark(wood, 0.8))
            for q in range(int(a) + 3, int(c) - 6, 8):
                cc = cols[int(N.hash2(q, int(b), 6) * len(cols)) % len(cols)]
                d.rectangle([q, b - 12, q + 6, b + (e - b) - 20], fill=cc, outline=dark(cc, 0.6))
                cc2 = cols[int(N.hash2(q, int(b), 7) * len(cols)) % len(cols)]
                d.rectangle([q, e - 13, q + 6, e - 3], fill=cc2, outline=dark(cc2, 0.6))
            d.line([(a, e - 15), (c, e - 15)], fill=INK)
        room.add(e, draw)
    return item


def clothes(kind="round"):
    def item(room, x, y, w, h):
        cx, cy = (x + w / 2) * T, (y + h / 2) * T + 4
        room.spot("regal", cx, cy, {"round": "kleiderstaender", "mannequin": "schaufensterpuppe", "spinner": "postkarten", "basket": "huete"}[kind])

        def draw(d, im):
            if kind == "round":
                room.shadow(cx - 13, cy - 8, cx + 13, cy + 10, 1)
                for i in range(12):
                    t = i * math.tau / 12; qx, qy = cx + math.cos(t) * 11, cy + math.sin(t) * 8
                    cc = [P.RED, P.BLUE, P.YELLOW, P.TEAL, P.PINK, P.WH0, P.ORANGE][i % 7]
                    d.polygon([(cx, cy - 16), (qx - 3, qy - 2), (qx + 3, qy + 2)], fill=cc, outline=dark(cc, 0.6))
                d.ellipse([cx - 3, cy - 19, cx + 3, cy - 13], fill=(200, 204, 210), outline=INK)
            elif kind == "mannequin":
                room.shadow(cx - 6, cy + 2, cx + 6, cy + 10, 1)
                d.rectangle([cx - 1, cy - 2, cx + 1, cy + 9], fill=(90, 94, 102)); d.ellipse([cx - 6, cy + 6, cx + 6, cy + 11], fill=(90, 94, 102), outline=INK)
                cc = [P.TEAL, P.PINK, P.YELLOW][(x + y) % 3]
                d.polygon([(cx - 7, cy - 18), (cx + 7, cy - 18), (cx + 9, cy), (cx - 9, cy)], fill=cc, outline=INK); d.ellipse([cx - 4, cy - 27, cx + 4, cy - 19], fill=(236, 226, 210), outline=INK)
                d.ellipse([cx - 8, cy - 31, cx + 8, cy - 25], fill=P.STRAW0, outline=P.STRAW3)
            elif kind == "spinner":
                room.shadow(cx - 7, cy + 2, cx + 7, cy + 10, 1)
                d.rectangle([cx - 1, cy - 24, cx + 1, cy + 8], fill=(90, 94, 102))
                for r in range(4):
                    for k in (-6, 0, 6): d.rectangle([cx + k - 3, cy - 24 + r * 7, cx + k + 2, cy - 19 + r * 7], fill=[(120, 200, 230), (250, 200, 120), (240, 150, 170), (150, 220, 160)][(r + k) % 4], outline=INK)
            elif kind == "basket":
                room.shadow(cx - 13, cy - 4, cx + 13, cy + 10, 1)
                d.ellipse([cx - 14, cy - 6, cx + 14, cy + 10], fill=P.STRAW1, outline=P.STRAW3)
                for i, cc in enumerate((P.PINK, P.YELLOW, P.TEAL, P.RED, (250, 250, 250))):
                    qx, qy = cx - 8 + i * 4, cy - 6 - (i % 2) * 5
                    d.ellipse([qx - 6, qy - 5, qx + 6, qy + 5], fill=cc, outline=dark(cc, 0.6)); d.ellipse([qx - 2, qy - 2, qx + 2, qy + 1], fill=P.STRAW1)
        room.add(cy + 11, draw)
    return item


# ====================== Kinderclub ======================
def kids(kind="ballpit"):
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("geraet", (a + c) / 2, (b + e) / 2, {"ballpit": "baellebad", "slide": "rutsche", "kitchen": "spielkueche", "table": "basteltisch", "crib": "gitterbett", "blocks": "baukloetze", "mascot": "maskottchen", "console": "konsole", "easel": "staffelei"}.get(kind, kind))

        def draw(d, im):
            if kind == "ballpit":
                d.rounded_rectangle([a + 2, b + 2, c - 2, e - 2], 8, fill=(96, 170, 226), outline=INK)
                r = rng_of(x, y, 2)
                for i in range(int(w * h * 26)):
                    qx, qy = a + 7 + r.random() * (c - a - 14), b + 7 + r.random() * (e - b - 14)
                    cc = [P.RED, P.YELLOW, (96, 196, 130), P.BLUE, P.PINK, P.ORANGE][int(r.integers(0, 6))]
                    d.ellipse([qx - 3, qy - 3, qx + 3, qy + 3], fill=cc, outline=dark(cc, 0.7))
                for i in range(max(1, w * h // 3)): person(d, a + 14 + r.random() * (c - a - 28), b + 16 + r.random() * (e - b - 24), int(a + i * 7), sit=True, kid=True)
            elif kind == "slide":
                room.shadow(a + 4, b + 6, c - 4, e)
                d.rectangle([a + 4, b - 14, a + 26, e - 6], fill=(250, 200, 60), outline=INK); d.rectangle([a + 4, b - 14, a + 26, b - 4], fill=P.RED, outline=INK)
                d.polygon([(a + 24, b - 4), (c - 4, e - 10), (c - 4, e - 2), (a + 24, b + 8)], fill=(96, 170, 226), outline=INK)
                for q in range(b, e - 8, 6): d.line([(a + 8, q), (a + 22, q)], fill=(180, 130, 30))
            elif kind == "kitchen":
                room.shadow(a + 2, b + 8, c - 2, e - 2); box(d, a + 2, b + 16, c - 2, e - 2, 14, (250, 190, 200), (236, 150, 170))
                for k in range(2): d.ellipse([a + 6 + k * 11, b + 4, a + 14 + k * 11, b + 10], fill=(60, 60, 66), outline=INK)
                d.rectangle([c - 12, b + 3, c - 5, b + 11], fill=(190, 226, 238), outline=INK)
            elif kind == "table":
                room.shadow(a + 4, b + 10, c - 4, e - 6)
                for qx, qy, cc in ((a + 5, b + 14, P.RED), (c - 5, b + 14, P.BLUE), (a + 5, e - 8, P.YELLOW), (c - 5, e - 8, (96, 196, 130))):
                    d.rectangle([qx - 4, qy - 4, qx + 4, qy + 4], fill=cc, outline=INK)
                    if N.hash2(int(qx), int(qy), 3) < 0.6: person(d, qx, qy + 3, int(qx * 3 + qy), sit=True, kid=True)
                d.rounded_rectangle([a + 6, b + 10, c - 6, e - 10], 4, fill=(250, 250, 250), outline=INK)
                r = rng_of(x, y, 4)
                for i in range(4): d.rectangle([a + 10 + i * 5 * w, b + 14 + (i % 2) * 5, a + 16 + i * 5 * w, b + 19 + (i % 2) * 5], fill=[P.PINK, (250, 240, 200), P.TEAL, P.YELLOW][i]); d.line([(a + 12 + i * 5 * w, b + 12), (a + 14 + i * 5 * w, b + 16)], fill=[P.RED, P.BLUE, (40, 160, 80), P.PURPLE][i])
            elif kind == "crib":
                room.shadow(a + 3, b + 8, c - 3, e - 2); d.rectangle([a + 3, b + 4, c - 3, e - 2], fill=(250, 250, 250), outline=INK); d.rectangle([a + 6, b + 7, c - 6, e - 5], fill=(190, 226, 240))
                for q in range(int(a) + 5, int(c) - 3, 5): d.line([(q, e - 10), (q, e - 2)], fill=(214, 214, 214))
                if SP.mensch(d, "baby", a + 13, b + 13, haut=P.SKIN[0]): d.ellipse([a + 9, b + 9, a + 17, b + 17], fill=P.SKIN[0], outline=INK)
            elif kind == "blocks":
                for i, (qx, qy, cc) in enumerate(((a + 4, b + 16, P.RED), (a + 14, b + 18, P.BLUE), (a + 9, b + 8, P.YELLOW), (a + 20, b + 10, (96, 196, 130)))):
                    d.rectangle([qx, qy, qx + 9, qy + 9], fill=cc, outline=INK); d.line([(qx + 1, qy + 1), (qx + 7, qy + 1)], fill=lite(cc, 50))
            elif kind == "mascot":       # Toni: Junge mit gelben Stachelhaaren und gruener Taucherbrille
                cx, cy = (a + c) / 2, e - 4
                room.shadow(cx - 10, cy - 6, cx + 10, cy + 2, 1)
                d.rectangle([cx - 8, cy - 4, cx + 8, cy], fill=(150, 154, 162), outline=INK)
                d.rectangle([cx - 7, cy - 20, cx + 7, cy - 4], fill=(60, 150, 220), outline=INK); d.rectangle([cx - 6, cy - 34, cx + 6, cy - 20], fill=P.SKIN[0], outline=INK)
                for k in range(-2, 3): d.polygon([(cx + k * 3 - 2, cy - 34), (cx + k * 3, cy - 42 - abs(k)), (cx + k * 3 + 2, cy - 34)], fill=(250, 210, 60), outline=(180, 140, 30))
                d.rectangle([cx - 7, cy - 31, cx + 7, cy - 26], fill=(60, 180, 90), outline=INK); d.rectangle([cx - 5, cy - 30, cx - 1, cy - 27], fill=(190, 240, 250)); d.rectangle([cx + 1, cy - 30, cx + 5, cy - 27], fill=(190, 240, 250))
            elif kind == "console":
                room.shadow(a + 4, b + 12, c - 4, e - 4); box(d, a + 4, b + 18, c - 4, e - 4, 8, (40, 42, 48), (26, 26, 30))
                d.rectangle([a + 8, b - 8, c - 8, b + 10], fill=(18, 20, 26), outline=INK); d.rectangle([a + 10, b - 6, c - 10, b + 8], fill=[(60, 160, 90), (200, 80, 160), (60, 120, 220)][(x + y) % 3])
                d.rectangle([a + 10, b + 14, a + 16, b + 17], fill=(120, 220, 120))
            elif kind == "easel":
                d.line([(a + 8, e - 2), (a + 16, b - 6)], fill=(150, 110, 70), width=2); d.line([(a + 24, e - 2), (a + 16, b - 6)], fill=(150, 110, 70), width=2)
                d.rectangle([a + 6, b - 2, a + 26, b + 16], fill=(250, 250, 250), outline=INK); d.ellipse([a + 9, b + 2, a + 17, b + 10], fill=P.YELLOW); d.line([(a + 10, b + 13), (a + 23, b + 5)], fill=P.BLUE, width=2)
        room.add(e - (500 if kind == "ballpit" else 0), draw)
    return item


# ====================== Hotelzimmer, Bad, Balkon, Flur ======================
def bed(kind="king", run=(214, 198, 168), cush=(196, 110, 80)):
    """Bett mit Kopfteil an der Nordseite (Feldstueck 2 x 2 oder 1 x 2)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T - 4, (x + w) * T - 2, (y + h) * T - 4
        room.spot("bett", (x + w / 2) * T, (y + h / 2) * T)

        def draw(d, im):
            if kind in ("west", "east"):      # Kopfteil an der Seitenwand, Bett liegt quer
                hx0, hx1 = (a - 1, a + 7) if kind == "west" else (c - 7, c + 1)
                bb, be = b + 8, e - 2
                room.shadow(a, bb, c, be)
                d.rectangle([hx0, bb - 12, hx1, be], fill=(222, 196, 150), outline=INK); d.line([(hx1 if kind == "west" else hx0, bb - 8), (hx1 if kind == "west" else hx0, be - 2)], fill=(255, 236, 170), width=2)
                box(d, a + (6 if kind == "west" else 0), bb + 6, c - (0 if kind == "west" else 6), be, 8, (252, 252, 250), (226, 226, 222))
                px0 = a + 9 if kind == "west" else c - 22
                for i in range(2):
                    q = bb + 1 + i * ((be - bb - 12) / 2)
                    d.rounded_rectangle([px0, q, px0 + 13, q + (be - bb - 16) / 2], 3, fill=(255, 255, 255), outline=(190, 190, 190))
                    d.rounded_rectangle([px0 + (10 if kind == "west" else -6), q + 3, px0 + (19 if kind == "west" else 3), q + (be - bb - 16) / 2 - 3], 2, fill=cush, outline=dark(cush, 0.6))
                fx0 = c - 18 if kind == "west" else a + 4
                d.rectangle([fx0, bb - 1, fx0 + 12, be - 9], fill=run, outline=dark(run, 0.8))
                for q in (bb - 14, be - 6):   # Nachttische mit Lampen am Kopfende
                    nx = a - 1 if kind == "west" else c - 9
                    d.rectangle([nx, q, nx + 10, q + 9], fill=(222, 196, 150), outline=INK); d.ellipse([nx + 2, q - 4, nx + 8, q + 2], fill=(255, 236, 170), outline=INK)
                return
            room.shadow(a, b + 10, c, e + 4)
            d.rectangle([a - 2, b - 12, c + 2, b + 4], fill=(222, 196, 150), outline=INK); d.line([(a, b + 2), (c, b + 2)], fill=(255, 236, 170), width=2)
            box(d, a, b + 12, c, e + 4, 8, (252, 252, 250), (226, 226, 222))
            n = 2 if kind == "king" else 1
            for i in range(n):
                q = a + 4 + i * (c - a - 8) / n
                d.rounded_rectangle([q, b + 6, q + (c - a - 8) / n - 4, b + 17], 3, fill=(255, 255, 255), outline=(190, 190, 190))
                d.rounded_rectangle([q + 4, b + 11, q + (c - a - 8) / n - 8, b + 19], 2, fill=cush, outline=dark(cush, 0.6))
            d.rectangle([a + 1, e - 18, c - 1, e - 8], fill=run, outline=dark(run, 0.8))
            if kind == "twin": d.line([((a + c) / 2, b + 4), ((a + c) / 2, e - 4)], fill=(200, 200, 196))
        room.add(e + 4, draw)
        room.lamp(a - 4, b + 8, 40, 0.5); room.lamp(c + 4, b + 8, 40, 0.5)
    return item


def roomitem(kind="night"):
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        mx, my = (a + c) / 2, (b + e) / 2
        if kind in ("minibar", "safe", "wc"): room.spot(kind, mx, my)
        elif kind == "toilet": room.spot("wc", mx, my)
        elif kind == "btable": room.spot("tisch", mx, my); room.spot("sitz", mx - 13, my); room.spot("sitz", mx + 13, my)
        elif kind == "jacuzzi": room.spot("becken", mx, my, "jacuzzi", occ=(x + y) % 2 == 0)
        elif kind == "hammock": room.spot("liege", mx, my, 0, occ=bool((x + y) % 2))
        elif kind in ("hkcart", "ice", "wardrobe", "luggage", "tvboard", "sink", "bath", "desk", "washer", "linen", "mangle", "bin", "crates"):
            room.spot("geraet", mx, my, {"hkcart": "putzwagen", "ice": "eismaschine", "wardrobe": "schrank", "luggage": "kofferbock", "tvboard": "fernseher", "sink": "waschbecken", "bath": "wanne", "desk": "schreibtisch",
                                        "washer": "waschmaschine", "linen": "waeschewagen", "mangle": "mangel", "bin": "muelltonne", "crates": "kisten"}[kind])

        def draw(d, im):
            if kind == "night":
                room.shadow(a + 6, b + 12, a + 26, b + 26); box(d, a + 6, b + 18, a + 26, b + 28, 10, (222, 196, 150), (190, 160, 116))
                d.rectangle([a + 14, b + 2, a + 18, b + 9], fill=(26, 26, 30)); d.ellipse([a + 11, b - 2, a + 21, b + 4], fill=(255, 236, 170), outline=INK)
            elif kind == "desk":
                room.shadow(a + 2, b + 10, c - 2, e - 6); box(d, a + 2, b + 16, c - 2, e - 6, 12, (222, 196, 150), (190, 160, 116))
                d.rectangle([a + 6, b - 8, a + 26, b + 6], fill=(18, 20, 26), outline=INK); d.rectangle([a + 8, b - 6, a + 24, b + 4], fill=(70, 130, 190))
                d.rectangle([c - 20, b + 5, c - 8, b + 10], fill=(250, 250, 250), outline=(160, 160, 160)); d.rectangle([c - 30, e - 8, c - 16, e + 4], fill=(40, 40, 46), outline=INK)
            elif kind == "luggage":
                room.shadow(a + 3, b + 12, c - 3, e - 4); box(d, a + 3, b + 18, c - 3, e - 4, 6, (190, 160, 116), (150, 120, 80))
                d.rounded_rectangle([a + 5, b + 2, c - 5, b + 16], 3, fill=[(220, 60, 60), (60, 110, 190), (40, 44, 52)][(x + y) % 3], outline=INK); d.line([(a + 8, b + 9), (c - 8, b + 9)], fill=INK)
                d.rectangle([a + 10, b + 3, a + 18, b + 8], fill=(250, 250, 250)); d.rectangle([c - 14, b + 5, c - 8, b + 12], fill=P.YELLOW)
            elif kind == "wardrobe":
                d.rectangle([a + 2, b - 26, c - 2, e - 2], fill=(222, 196, 150), outline=INK); d.line([((a + c) / 2, b - 25), ((a + c) / 2, e - 3)], fill=INK)
                for q in ((a + c) / 2 - 4, (a + c) / 2 + 3): d.rectangle([q, b - 2, q + 1, b + 6], fill=(60, 60, 66))
                d.rectangle([a + 5, b - 22, (a + c) / 2 - 3, b - 6], fill=(200, 228, 238), outline=(150, 170, 180))
            elif kind == "minibar":
                room.shadow(a + 5, b + 12, a + 27, b + 28); box(d, a + 5, b + 20, a + 27, b + 28, 14, (40, 42, 48), (26, 26, 30))
                for k in range(3): d.rectangle([a + 8 + k * 6, b, a + 10 + k * 6, b + 5], fill=BOTTLE[(x + k) % 8], outline=INK)
                d.ellipse([a + 18, b + 1, a + 25, b + 6], fill=(250, 250, 250), outline=(160, 160, 160))
            elif kind == "toilet":
                d.rectangle([a + 9, b + 2, a + 23, b + 10], fill=(250, 250, 250), outline=INK); d.ellipse([a + 8, b + 8, a + 24, b + 28], fill=(250, 250, 250), outline=INK); d.ellipse([a + 11, b + 12, a + 21, b + 24], fill=(214, 232, 238))
            elif kind == "sink":
                box(d, a + 2, b + 14, c - 2, e - 8, 10, (240, 236, 228), (200, 190, 170))
                for i in range(w): d.ellipse([a + 8 + i * T, b + 4, a + 24 + i * T, b + 12], fill=(250, 250, 250), outline=INK); d.rectangle([a + 15 + i * T, b, a + 17 + i * T, b + 5], fill=(190, 194, 200))
                d.rounded_rectangle([c - 14, b + 5, c - 5, b + 11], 2, fill=(252, 252, 252), outline=(180, 180, 180))
            elif kind == "bath":
                d.rounded_rectangle([a + 3, b + 3, c - 3, e - 3], 8, fill=(250, 250, 250), outline=INK); d.rounded_rectangle([a + 7, b + 7, c - 7, e - 7], 6, fill=(170, 226, 240), outline=(120, 180, 200))
                d.rectangle([a + 6, b + 4, a + 12, b + 8], fill=(190, 194, 200), outline=INK)
            elif kind == "btable":
                cx, cy = (a + c) / 2, (b + e) / 2
                for dx in (-13, 13): d.rectangle([cx + dx - 5, cy - 5, cx + dx + 5, cy + 5], fill=(250, 250, 250), outline=INK); d.line([(cx + dx - 5, cy), (cx + dx + 5, cy)], fill=(40, 40, 46)); d.line([(cx + dx, cy - 5), (cx + dx, cy + 5)], fill=(40, 40, 46))
                room.shadow(cx - 7, cy - 5, cx + 7, cy + 7, 1); d.ellipse([cx - 7, cy - 8, cx + 7, cy + 4], fill=(250, 250, 250), outline=INK)
                d.rectangle([cx - 2, cy - 6, cx, cy - 2], fill=(236, 200, 90), outline=INK)
            elif kind == "jacuzzi":
                room.shadow(a + 2, b + 8, c - 2, e - 2)
                box(d, a + 2, b + 14, c - 2, e - 2, 12, (250, 250, 248), (226, 226, 222)); d.rounded_rectangle([a + 7, b + 5, c - 7, e - 20], 5, fill=(110, 200, 236), outline=(70, 150, 190))
                r = rng_of(x, y, 5)
                for i in range(26): qx, qy = a + 10 + r.random() * (c - a - 20), b + 8 + r.random() * (e - b - 32); d.point((qx, qy), fill=(240, 250, 255))
                d.rectangle([a + 2, e - 10, a + 14, e - 2], fill=(226, 226, 222), outline=INK)
                if (x + y) % 2 == 0: person(d, (a + c) / 2, e - 24, x * 5 + y, sit=True)
            elif kind == "hammock":
                d.line([(a + 3, b + 6), (a + 3, e - 4)], fill=(120, 90, 60), width=3); d.line([(c - 3, b + 6), (c - 3, e - 4)], fill=(120, 90, 60), width=3)
                d.polygon([(a + 3, b + 12), (c - 3, b + 12), (c - 8, (b + e) / 2 + 8), (a + 8, (b + e) / 2 + 8)], fill=(250, 244, 226), outline=(170, 150, 110))
                for q in range(int(a) + 8, int(c) - 4, 6): d.line([(q, b + 13), (q, (b + e) / 2 + 6)], fill=(226, 210, 176))
                if (x + y) % 2: SP.lying(d, (a + c) / 2, b + 20, 0, P.SKIN[(x + y) % 6], SP.SWIM[(x * 3) % 10], P.HAIR[y % 6], big=True)
            elif kind == "hkcart":
                room.shadow(a + 3, b + 10, c - 3, e - 2); box(d, a + 3, b + 18, c - 3, e - 2, 16, (200, 204, 208), (150, 154, 162))
                for i, cc in enumerate(((252, 252, 252), P.TEAL, (252, 252, 252), (250, 230, 150))): d.rounded_rectangle([a + 6 + i * 9, b + 1, a + 14 + i * 9, b + 9], 2, fill=cc, outline=(160, 160, 160))
                d.rectangle([c - 12, b - 8, c - 4, b + 14], fill=(90, 140, 200), outline=INK)
            elif kind == "ice":
                room.shadow(a + 4, b + 10, a + 28, b + 30); d.rectangle([a + 4, b - 14, a + 28, b + 30], fill=(200, 204, 210), outline=INK); d.rectangle([a + 7, b - 10, a + 25, b + 4], fill=(150, 210, 240), outline=INK); d.rectangle([a + 10, b + 10, a + 22, b + 20], fill=(60, 66, 76))
            elif kind == "safe":           # Schrank am Zimmereingang mit dem Safe (Hotelseite: „Electronic safe“)
                d.rectangle([a + 3, b - 22, c - 3, e - 2], fill=(222, 196, 150), outline=INK); d.line([((a + c) / 2, b - 21), ((a + c) / 2, b - 6)], fill=INK)
                d.rectangle([a + 7, b - 3, c - 7, b + 15], fill=(70, 74, 82), outline=INK); d.ellipse([a + 12, b + 2, a + 20, b + 10], fill=(150, 154, 162), outline=INK); d.point((a + 16, b + 6), fill=(120, 220, 160))
            elif kind == "washer":         # Waschmaschinen in einer Reihe
                for i in range(w):
                    q = a + i * T
                    d.rectangle([q + 2, b - 12, q + 30, e - 2], fill=(236, 238, 242), outline=INK); d.ellipse([q + 7, b + 1, q + 25, b + 19], fill=(90, 130, 170), outline=INK); d.ellipse([q + 10, b + 4, q + 22, b + 16], fill=(150, 190, 220))
                    d.rectangle([q + 5, b - 9, q + 14, b - 4], fill=(60, 64, 72)); d.point((q + 25, b - 7), fill=(120, 220, 160))
            elif kind == "linen":          # Waeschewagen mit weissem Sack
                room.shadow(a + 3, b + 12, c - 3, e - 2); d.rectangle([a + 4, b + 8, c - 4, e - 6], fill=(150, 154, 162), outline=INK)
                d.ellipse([a + 5, b - 4, c - 5, b + 16], fill=(250, 250, 250), outline=(170, 170, 170)); d.arc([a + 9, b, c - 9, b + 10], 200, 340, fill=(200, 200, 200))
                for q in (a + 7, c - 7): d.ellipse([q - 3, e - 7, q + 3, e - 1], fill=INK)
            elif kind == "mangle":         # Mangel: breite Walze ueber dem Tisch
                room.shadow(a + 2, b + 10, c - 2, e - 2); box(d, a + 2, b + 16, c - 2, e - 4, 12, (200, 204, 210), (150, 156, 164))
                d.rounded_rectangle([a + 5, b + 1, c - 5, b + 10], 4, fill=(236, 236, 232), outline=INK); d.rectangle([a + 9, b + 10, c - 9, b + 17], fill=(252, 252, 252), outline=(190, 190, 190))
            elif kind == "bin":            # Rollcontainer fuer Muell
                for i in range(w):
                    q = a + i * T; cc = [(60, 120, 70), (70, 90, 150), (110, 110, 116), (190, 150, 50)][(x + i) % 4]
                    room.shadow(q + 4, b + 10, q + 28, e - 2); d.rectangle([q + 5, b + 2, q + 27, e - 6], fill=cc, outline=INK); d.rectangle([q + 4, b - 3, q + 28, b + 4], fill=dark(cc, 0.75), outline=INK)
                    for v_ in (q + 8, q + 24): d.ellipse([v_ - 3, e - 7, v_ + 3, e - 1], fill=INK)
            elif kind == "crates":         # gestapelte Getraenke- und Gemuesekisten
                room.shadow(a + 3, b + 12, c - 3, e - 2)
                for k in range(3 * w):
                    q = a + 3 + (k // 3) * T + (k % 2) * 10; v_ = e - 14 - (k % 3) * 9; cc = [(200, 60, 50), (60, 110, 190), (236, 200, 90), (96, 150, 90)][(x + k) % 4]
                    d.rectangle([q, v_, q + 16, v_ + 10], fill=cc, outline=INK); d.line([(q + 2, v_ + 3), (q + 14, v_ + 3)], fill=dark(cc, 0.7)); d.line([(q + 2, v_ + 6), (q + 14, v_ + 6)], fill=dark(cc, 0.7))
            elif kind == "tvboard":
                room.shadow(a + 2, b + 14, c - 2, e - 4); box(d, a + 2, b + 20, c - 2, e - 4, 8, (222, 196, 150), (190, 160, 116))
                d.rectangle([a + 8, b - 8, c - 8, b + 12], fill=(18, 20, 26), outline=INK); d.rectangle([a + 10, b - 6, c - 10, b + 10], fill=(40, 60, 90)); d.line([(a + 12, b - 3), (a + 22, b - 3)], fill=(120, 160, 220))
        room.add(e - 2, draw)
    return item


# ====================== Kueche, Strandclub ======================
def kitchen(kind="steel"):
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, {"stove": "herd", "sink": "spuele", "fridge": "kuehlschrank"}.get(kind, "arbeitsplatte"))

        def draw(d, im):
            room.shadow(a, b, c, e)
            if kind == "fridge":
                d.rectangle([a + 2, b - 26, c - 2, e], fill=(206, 210, 216), outline=INK)
                for q in range(int(a) + T, int(c), T): d.line([(q, b - 25), (q, e - 1)], fill=INK)
                for q in range(int(a) + 8, int(c), T): d.rectangle([q, b - 6, q + 2, b + 8], fill=(110, 114, 122))
                return
            box(d, a, b + 14, c, e, 14, (200, 204, 210), (150, 156, 164)); _front(d, a, e, c, 14, "steel")
            for i in range(w):
                q = a + i * T + 4
                if kind == "stove":
                    for k in range(2): d.ellipse([q + k * 12, b + 3, q + 10 + k * 12, b + 12], fill=(30, 30, 36), outline=INK)
                    if (i + x) % 2 == 0: d.ellipse([q + 1, b, q + 11, b + 9], fill=(120, 124, 132), outline=INK); d.line([(q + 11, b + 4), (q + 18, b + 2)], fill=INK, width=2)
                    else: d.rectangle([q + 12, b - 3, q + 22, b + 8], fill=(170, 174, 182), outline=INK)
                elif kind == "sink":
                    d.rectangle([q, b + 3, q + 22, b + 13], fill=(120, 126, 134), outline=INK); d.rectangle([q + 9, b - 2, q + 11, b + 5], fill=(210, 214, 220))
                    for k in range(3): d.ellipse([q + 2 + k * 2, b + 5 - k, q + 12 + k * 2, b + 11 - k], fill=(252, 252, 252), outline=(160, 160, 160))
                else:
                    r = rng_of(x + i, y, 6)
                    if r.random() < 0.7: d.rectangle([q + 2, b + 4, q + 20, b + 12], fill=(226, 196, 150), outline=INK); d.rectangle([q + 6, b + 6, q + 12, b + 10], fill=FOOD[int(r.integers(0, 8))])
                    else: d.ellipse([q + 4, b + 2, q + 18, b + 13], fill=(170, 174, 182), outline=INK)
        room.add(e, draw)
    return item


def dj():
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "dj-pult"); room.spot("personal", (a + c) / 2, b + 3, "dj")

        def draw(d, im):
            person(d, (a + c) / 2, b + 3, x * 3 + y, "dj", sit=True)
            room.shadow(a, b, c, e); box(d, a, b + 16, c, e, 16, (40, 42, 48), (26, 26, 30))
            _tops(d, rng_of(x, y, 1), a + 2, b + 2, c - 2, e - 16, "decks")
            for q in (a + 3, c - 13): d.rectangle([q, e - 14, q + 10, e - 2], fill=(18, 18, 22), outline=INK); d.ellipse([q + 2, e - 12, q + 8, e - 6], fill=(60, 62, 70))
            for k in range(6): d.rectangle([a + 16 + k * 5, e - 6 - (k * 3) % 7, a + 18 + k * 5, e - 3], fill=[(120, 220, 160), (240, 220, 90), (240, 120, 120)][k % 3])
        room.add(e, draw); lampat(room, (a + c) / 2, b + 10, "disco")
    return item


def daybed(col=(252, 250, 244), wood=(190, 150, 100), canopy=True):
    """Lounge-Bett mit Kissen, optional weisser Baldachin (Deck-Ebene)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 2, (x + w) * T - 2, (y + h) * T - 2
        room.spot("tagesbett", (a + c) / 2, (b + e) / 2, occ=N.hash2(x, y, 5) < 0.6)

        def draw(d, im):
            room.shadow(a, b + 6, c, e)
            box(d, a, b + 8, c, e, 8, wood, dark(wood, 0.75)); d.rectangle([a + 3, b + 3, c - 3, e - 11], fill=col, outline=(190, 186, 176))
            for i in range(w): d.rounded_rectangle([a + 5 + i * (T - 2), b + 4, a + 24 + i * (T - 2), b + 12], 3, fill=[(120, 190, 200), (236, 200, 150), (250, 250, 250)][(x + i) % 3], outline=(150, 150, 150))
            if N.hash2(x, y, 5) < 0.6: SP.lying(d, (a + c) / 2, (b + e) / 2 + 2, 0, P.SKIN[(x + y) % 6], SP.SWIM[(x * 3 + y) % 10], P.HAIR[(x + y) % 6], big=True)
        room.add(e, draw)
        if canopy:
            room.top(lambda d, im: ([d.line([(q, b - 18), (q, b + 4)], fill=wood + (255,), width=2) for q in (a + 1, c - 1)], d.rectangle([a - 1, b - 22, c + 1, b - 16], fill=(255, 255, 255, 215), outline=wood + (255,)),
                                    [d.line([(q, b - 21), (q, b - 17)], fill=(226, 226, 226, 255)) for q in range(int(a) + 6, int(c), 8)]))
    return item


def torch():
    def item(room, x, y, w, h):
        a, b = x * T + 16, y * T + 26
        room.add(b, lambda d, im: (d.line([(a, b), (a, b - 26)], fill=(120, 90, 60), width=2), d.rectangle([a - 4, b - 32, a + 4, b - 26], fill=(60, 50, 40), outline=INK), d.polygon([(a - 3, b - 32), (a, b - 42), (a + 3, b - 32)], fill=P.ORANGE), d.polygon([(a - 1, b - 32), (a, b - 37), (a + 1, b - 32)], fill=P.YELLOW)))
        room.lamp(a, b - 10, 60, 0.9)
    return item


def tree(kind="olive", R=30):
    """Baum im Pflanzbeet mitten im Raum/auf der Terrasse (Krone auf der Deck-Ebene)"""
    def item(room, x, y, w, h):
        cx, cy = (x + w / 2) * T, (y + h) * T - 6

        def draw(d, im):
            room.shadow(cx - 14, cy - 8, cx + 14, cy + 2, 1)
            d.ellipse([cx - 14, cy - 10, cx + 14, cy + 2], fill=(122, 96, 62), outline=INK); d.rectangle([cx - 2, cy - 34, cx + 2, cy - 4], fill=P.TRUNK1, outline=P.TRUNK2)
        room.add(cy + 2, draw)

        def dt(d, im):
            spr, ax, ay = (SP.palm(int(x + y) % 8, R) if kind == "palm" else SP.crown(int(x + y) % 6, R, kind))
            px, py = int(cx - ax), int(cy - 40 - ay)
            bx = (max(0, -px), max(0, -py), min(spr.width, im.width - px), min(spr.height, im.height - py))
            if bx[2] > bx[0] and bx[3] > bx[1]: im.alpha_composite(spr.crop(bx), (px + bx[0], py + bx[1]))
        room.top(dt)
    return item


def parasol(kind="white", R=24):
    def item(room, x, y, w, h):
        cx, cy = (x + 0.5) * T, (y + 0.5) * T
        room.add(cy + 4, lambda d, im: (room.shadow(cx - 12, cy - 4, cx + 14, cy + 10, 1), d.rectangle([cx - 1, cy - 12, cx + 1, cy + 6], fill=(200, 204, 210)), d.ellipse([cx - 5, cy + 3, cx + 5, cy + 8], fill=(120, 124, 130), outline=INK)))

        def dt(d, im):
            spr, ax, ay = SP.parasol(int(x + y) % 3, R, kind)
            px, py = int(cx - ax), int(cy - 22 - ay)
            bx = (max(0, -px), max(0, -py), min(spr.width, im.width - px), min(spr.height, im.height - py))
            if bx[2] > bx[0] and bx[3] > bx[1]: im.alpha_composite(spr.crop(bx), (px + bx[0], py + bx[1]))
        room.top(dt)
    return item


# ====================== Tagung ======================
def seats(col=(226, 210, 180), face="n", crowd=0.45):
    """Stuhlreihen (4 Stuehle je Feld), Blick nach Norden zur Leinwand"""
    def item(room, x, y, w, h):
        from infurn import chair
        for j in range(h * 2):
            for i in range(w * 2): room.spot("sitz", x * T + 8 + i * 16, y * T + 9 + j * 16, j + 1, occ=N.hash2(x * 2 + i, y * 2 + j, 44) < crowd)      # dritter Wert: Reihe von vorn

        def draw(d, im):
            for j in range(h * 2):
                for i in range(w * 2):
                    px, py = x * T + 8 + i * 16, y * T + 9 + j * 16
                    chair(d, px, py, col, "s")
                    if N.hash2(x * 2 + i, y * 2 + j, 44) < crowd: person(d, px, py + 7, (x * 2 + i) * 31 + y * 2 + j, sit=True, back=True)
        room.add((y + h) * T, draw)
    return item


def stand(kind="lectern"):
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        if kind == "lectern": room.spot("buehne", a + 16, b + 16, "rednerpult")
        elif kind == "hightable": room.spot("tisch", a + 16, b + 12); room.spot("theke", a + 2, b + 28, occ=N.hash2(x, y, 9) < 0.7); room.spot("theke", a + 30, b + 28, occ=N.hash2(x + 1, y, 9) < 0.7)
        elif kind in ("flip", "piano"): room.spot("geraet", (a + c) / 2, (b + e) / 2, {"flip": "flipchart", "piano": "klavier"}[kind])

        def draw(d, im):
            if kind == "lectern":
                person(d, a + 16, b + 12, x * 7 + y, "staff", sit=True)
                room.shadow(a + 7, b + 14, a + 25, b + 30); box(d, a + 7, b + 22, a + 25, b + 30, 18, (190, 150, 100), (150, 110, 70)); d.rectangle([a + 12, b + 2, a + 20, b + 6], fill=(252, 252, 252))
            elif kind == "flip":
                d.line([(a + 9, e - 2), (a + 16, b - 12)], fill=(90, 94, 102), width=2); d.line([(a + 23, e - 2), (a + 16, b - 12)], fill=(90, 94, 102), width=2)
                d.rectangle([a + 6, b - 14, a + 26, b + 12], fill=(252, 252, 252), outline=INK)
                d.line([(a + 9, b - 9), (a + 21, b - 9)], fill=P.RED); d.line([(a + 9, b - 4), (a + 18, b - 4)], fill=P.BLUE); d.polygon([(a + 10, b + 8), (a + 15, b), (a + 19, b + 5), (a + 23, b - 2), (a + 23, b + 8)], outline=(40, 150, 90))
            elif kind == "rollup":
                room.shadow(a + 8, b + 22, a + 24, b + 30)
                cc = [(60, 110, 190), (226, 150, 76), (40, 150, 140)][(x + y) % 3]
                d.rectangle([a + 7, b - 26, a + 25, b + 28], fill=cc, outline=INK); d.rectangle([a + 10, b - 22, a + 22, b - 12], fill=(250, 250, 250))
                for k in range(4): d.line([(a + 10, b - 6 + k * 6), (a + 22, b - 6 + k * 6)], fill=(250, 250, 250))
                d.rectangle([a + 5, b + 27, a + 27, b + 30], fill=(90, 94, 102), outline=INK)
            elif kind == "hightable":
                room.shadow(a + 7, b + 12, a + 25, b + 26, 1)
                d.rectangle([a + 15, b + 6, a + 17, b + 26], fill=(90, 94, 102)); d.ellipse([a + 6, b - 2, a + 26, b + 12], fill=(250, 250, 250), outline=INK)
                d.rectangle([a + 10, b + 1, a + 12, b + 5], fill=(236, 200, 90), outline=INK); d.ellipse([a + 16, b + 3, a + 22, b + 8], fill=(252, 252, 252), outline=(160, 160, 160))
                for k, q in enumerate((a + 2, a + 30)):
                    if N.hash2(x + k, y, 9) < 0.7: person(d, q, b + 28, x * 13 + y * 5 + k)
            elif kind == "piano":
                room.shadow(a + 2, b + 8, c - 2, e - 2)
                d.rounded_rectangle([a + 2, b - 6, c - 2, e - 4], 10, fill=(26, 26, 30), outline=INK); d.rectangle([a + 6, e - 14, c - 6, e - 8], fill=(250, 250, 250), outline=INK)
                for q in range(int(a) + 8, int(c) - 6, 4): d.line([(q, e - 14), (q, e - 10)], fill=INK)
        room.add(e, draw)
        if kind == "lectern": room.lamp(a + 16, b + 16, 50, 0.6)
    return item


# ====================== Einzelstuecke nach den Fotos ======================
def piece(kind="showcase", col=None):
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        cx = (a + c) / 2
        if kind == "hangchair": room.spot("sitz", cx, (b + e) / 2)
        elif kind == "stele": room.spot("regal", cx, (b + e) / 2, "wein")
        elif kind in ("showcase", "softice", "buddha", "board", "trampoline"): room.spot("geraet", cx, (b + e) / 2, {"showcase": "vitrine", "softice": "softeis", "buddha": "buddha", "board": "sideboard", "trampoline": "trampolin"}[kind])

        def draw(d, im):
            if kind == "showcase":            # Glasvitrine auf goldener Stele (Xtra Time)
                room.shadow(cx - 8, e - 12, cx + 8, e - 3)
                d.rectangle([cx - 6, b + 6, cx + 6, e - 3], fill=(214, 184, 96), outline=INK); d.line([(cx - 4, b + 8), (cx - 4, e - 5)], fill=(250, 226, 150))
                d.rectangle([cx - 9, b - 16, cx + 9, b + 6], fill=(206, 232, 240), outline=INK); d.line([(cx - 6, b + 2), (cx - 2, b - 12)], fill=(255, 255, 255))
                k = (x * 3 + y) % 4
                if k == 0: d.ellipse([cx - 5, b - 10, cx + 5, b], fill=(226, 120, 50), outline=INK); d.line([(cx - 5, b - 5), (cx + 5, b - 5)], fill=INK)
                elif k == 1: d.ellipse([cx - 6, b - 9, cx + 6, b - 1], fill=(150, 90, 50), outline=INK); d.line([(cx - 2, b - 5), (cx + 2, b - 5)], fill=(250, 250, 250))
                elif k == 2: d.pieslice([cx - 6, b - 12, cx + 6, b + 4], 180, 360, fill=(200, 50, 50), outline=INK); d.rectangle([cx - 6, b - 4, cx + 6, b], fill=(40, 40, 46))
                else: d.ellipse([cx - 6, b - 11, cx + 2, b - 1], fill=(200, 50, 50), outline=INK); d.ellipse([cx - 1, b - 9, cx + 6, b], fill=(200, 50, 50), outline=INK)
            elif kind == "bust":
                room.shadow(cx - 6, e - 10, cx + 6, e - 3)
                d.rectangle([cx - 5, b + 8, cx + 5, e - 3], fill=(60, 44, 34), outline=INK); d.ellipse([cx - 5, b - 8, cx + 5, b + 4], fill=(96, 70, 50), outline=INK); d.rectangle([cx - 6, b + 2, cx + 6, b + 9], fill=(96, 70, 50), outline=INK)
            elif kind == "softice":
                room.shadow(a + 6, b + 12, c - 6, e - 2)
                d.rectangle([a + 6, b - 14, c - 6, e - 2], fill=(236, 240, 244), outline=INK); d.rectangle([a + 9, b - 10, c - 9, b], fill=(250, 200, 220), outline=INK)
                d.polygon([(cx - 4, b + 12), (cx + 4, b + 12), (cx, b + 22)], fill=(226, 176, 100), outline=INK); d.ellipse([cx - 4, b + 5, cx + 4, b + 13], fill=(255, 255, 255), outline=(190, 190, 190))
            elif kind == "hangchair":         # Haengekorbsessel am Gestell (Portofino)
                room.shadow(cx - 12, e - 8, cx + 12, e, 1)
                d.arc([cx - 14, b - 26, cx + 16, e + 2], 150, 300, fill=(60, 62, 70), width=3); d.line([(cx - 10, e - 2), (cx + 12, e - 2)], fill=(60, 62, 70), width=3)
                d.line([(cx + 2, b - 22), (cx + 2, b - 8)], fill=(60, 62, 70))
                d.ellipse([cx - 9, b - 10, cx + 13, e - 8], fill=(206, 170, 110), outline=(120, 90, 50)); d.ellipse([cx - 4, b - 4, cx + 9, e - 12], fill=(250, 250, 244), outline=(150, 150, 140))
            elif kind == "stele":             # offene Regal-Stele mit Wein und Tonkruegen (First, Wine)
                room.shadow(cx - 6, e - 8, cx + 6, e - 2)
                d.rectangle([cx - 7, b - 20, cx + 7, e - 2], outline=(30, 30, 36), width=2)
                for k in range(4):
                    v = b - 14 + k * 11
                    d.line([(cx - 6, v + 7), (cx + 6, v + 7)], fill=(150, 110, 70), width=2)
                    if k % 2: d.ellipse([cx - 4, v - 1, cx + 4, v + 7], fill=(196, 120, 80), outline=INK)
                    else:
                        for q in (-4, 0, 4): d.rectangle([cx + q - 1, v, cx + q + 1, v + 6], fill=[(90, 20, 40), (60, 90, 50), (40, 30, 40)][(k + q) % 3])
            elif kind == "buddha":
                room.shadow(cx - 14, e - 10, cx + 14, e, 1)
                d.rectangle([cx - 13, e - 8, cx + 13, e - 1], fill=(120, 84, 56), outline=INK)
                d.polygon([(cx - 12, e - 8), (cx - 9, b - 4), (cx + 9, b - 4), (cx + 12, e - 8)], fill=(150, 104, 62), outline=INK)
                d.ellipse([cx - 7, b - 20, cx + 7, b - 4], fill=(170, 120, 74), outline=INK); d.ellipse([cx - 3, b - 26, cx + 3, b - 19], fill=(150, 104, 62), outline=INK)
                d.line([(cx - 3, b - 12), (cx - 1, b - 12)], fill=INK); d.line([(cx + 1, b - 12), (cx + 3, b - 12)], fill=INK); d.arc([cx - 8, b, cx + 8, e - 8], 20, 160, fill=(120, 84, 56), width=2)
            elif kind == "board":             # Sideboard laengs der Wand mit TV, Kocher und Stuhl (Hotelzimmer)
                room.shadow(a + 8, b + 2, c - 2, e - 2); box(d, a + 8, b + 10, c - 2, e - 2, 8, (222, 196, 150), (190, 160, 116))
                m = (b + e) / 2
                d.rectangle([a + 14, m - 14, c - 5, m + 6], fill=(18, 20, 26), outline=INK); d.rectangle([a + 16, m - 12, c - 7, m + 4], fill=(40, 70, 110))
                d.rectangle([a + 12, b + 6, a + 20, b + 13], fill=(250, 250, 250), outline=(160, 160, 160)); d.rectangle([a + 13, e - 20, a + 19, e - 13], fill=(200, 204, 210), outline=INK)
                d.rectangle([a - 2, b + 4, a + 8, b + 16], fill=(40, 40, 46), outline=INK)
            elif kind == "blade":             # steinerne Schwallklinge am Aussenbecken (Zentropia)
                d.rectangle([cx - 9, b - 14, cx + 9, e - 6], fill=(150, 146, 138), outline=INK)
                for v_ in range(int(b) - 10, int(e) - 8, 6): d.line([(cx - 8, v_), (cx + 8, v_)], fill=(110, 106, 100))
                d.rectangle([cx - 7, e - 6, cx + 7, e + 10], fill=(210, 244, 250)); d.line([(cx - 3, e - 4), (cx - 3, e + 9)], fill=(250, 250, 250)); d.line([(cx + 3, e - 5), (cx + 3, e + 9)], fill=(250, 250, 250))
            elif kind == "trampoline":
                room.shadow(a + 3, b + 6, c - 3, e - 2, 1)
                d.ellipse([a + 2, b + 2, c - 2, e - 4], fill=(40, 110, 200), outline=INK); d.ellipse([a + 8, b + 6, c - 8, e - 9], fill=(26, 26, 30), outline=(90, 94, 102))
                person(d, cx, (b + e) / 2 - 6, x * 7 + y, kid=True)
        room.add(e - 2, draw)
    return item


def roof(kind="ac"):
    """Dachaufbauten (Dach der Lobby, nach dem Orthofoto): ac Klimageraet, vent Luefterhaube, dish Schuessel"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        if kind == "ac": room.spot("geraet", (a + c) / 2, (b + e) / 2, "klimageraet")
        elif kind == "dish": room.spot("geraet", (a + c) / 2, (b + e) / 2, "schuessel")

        def draw(d, im):
            if kind == "ac":
                room.shadow(a + 2, b + 8, c - 2, e - 2); box(d, a + 2, b + 14, c - 2, e - 3, 12, (206, 210, 214), (160, 166, 172))
                for i in range(max(1, w)):
                    q = a + i * T + 16; d.ellipse([q - 9, b + 3, q + 9, b + 13], fill=(70, 74, 82), outline=INK); d.line([(q - 8, b + 8), (q + 8, b + 8)], fill=(150, 154, 162)); d.line([(q, b + 4), (q, b + 12)], fill=(150, 154, 162))
                for v_ in range(int(a) + 5, int(c) - 3, 4): d.line([(v_, e - 12), (v_, e - 5)], fill=(130, 136, 142))
            elif kind == "vent":
                room.shadow(a + 9, b + 14, a + 23, b + 24, 1); d.rectangle([a + 11, b + 12, a + 21, b + 24], fill=(120, 124, 130), outline=INK); d.rectangle([a + 8, b + 7, a + 24, b + 13], fill=(170, 174, 180), outline=INK)
            elif kind == "dish":
                room.shadow(a + 6, b + 16, a + 26, b + 28, 1); d.line([(a + 16, b + 26), (a + 16, b + 12)], fill=(90, 94, 102), width=3)
                d.ellipse([a + 3, b - 6, a + 29, b + 16], fill=(244, 244, 240), outline=INK); d.ellipse([a + 8, b - 2, a + 22, b + 9], fill=(214, 216, 214)); d.line([(a + 16, b + 4), (a + 24, b - 8)], fill=(90, 94, 102), width=2)
        room.add(e - 2, draw)
    return item


def tentroof(room, x0, y0, x1, y1):
    """weisses Pyramiden-Zeltdach auf Stahlstuetzen (Deck-Ebene, durchscheinend) ueber dem Feldrechteck"""
    a, b, c, e = x0 * T + 4, y0 * T - 18, (x1 + 1) * T - 4, (y1 + 1) * T - 22
    mx, my = (a + c) / 2, (b + e) / 2 - 12
    for qx, qy in ((a, b + 18), (c, b + 18), (a, e + 20), (c, e + 20)):
        room.add(qy + 2, lambda d, im, qx=qx, qy=qy: d.rectangle([qx - 2, qy - 30, qx + 2, qy + 2], fill=(250, 250, 250), outline=(150, 154, 160)))

    def top(d, im):
        d.polygon([(a, b), (c, b), (mx, my)], fill=(255, 255, 255, 44)); d.polygon([(a, b), (a, e), (mx, my)], fill=(255, 255, 255, 62))
        d.polygon([(c, b), (c, e), (mx, my)], fill=(236, 236, 232, 40)); d.polygon([(a, e), (c, e), (mx, my)], fill=(226, 226, 220, 52))
        d.line([(a, b), (c, b), (c, e), (a, e), (a, b)], fill=(255, 255, 255, 235), width=2)
        for q in ((a, b), (c, b), (a, e), (c, e)): d.line([q, (mx, my)], fill=(255, 255, 255, 220))
    room.top(top)


def trellis():
    """schwarzes Bogen-Rankgitter als Raumteiler (First, Wine), mit Pflanzkasten"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            d.rectangle([a + 2, e - 10, c - 2, e - 2], fill=(150, 104, 62), outline=INK)
            for q in range(int(a) + 6, int(c) - 4, 9): d.ellipse([q - 5, e - 18, q + 5, e - 8], fill=P.V2, outline=P.V4)
            n = max(1, w)
            for i in range(n):
                q0, q1 = a + i * (c - a) / n + 3, a + (i + 1) * (c - a) / n - 3
                d.line([(q0, e - 10), (q0, b - 16)], fill=(26, 26, 30), width=2); d.line([(q1, e - 10), (q1, b - 16)], fill=(26, 26, 30), width=2)
                d.arc([q0, b - 30, q1, b - 4], 180, 360, fill=(26, 26, 30), width=2)
                d.line([((q0 + q1) / 2, b - 30), ((q0 + q1) / 2, e - 10)], fill=(26, 26, 30)); d.line([(q0, b - 2), (q1, b - 2)], fill=(26, 26, 30))
        room.add(e - 2, draw)
    return item


def slounger(occ=0.5, col=(240, 228, 204)):
    """geschwungene Kunststoffliege (Zentropia), liegt quer: Kopf links"""
    def item(room, x, y, w, h):
        for i in range(h):
            a, b = x * T + 2, (y + i) * T + 6
            ww = w * T - 4
            room.spot("liege", a + ww / 2, b + 9, 0, occ=N.hash2(x, y + i, 6) < occ)

            def draw(d, im, a=a, b=b, i=i):
                room.shadow(a, b + 4, a + ww, b + 18)
                d.polygon([(a, b + 4), (a + ww * 0.3, b), (a + ww * 0.6, b + 6), (a + ww, b + 2), (a + ww, b + 16), (a + ww * 0.6, b + 20), (a + ww * 0.3, b + 14), (a, b + 18)], fill=col, outline=(150, 140, 120))
                d.line([(a + 4, b + 7), (a + ww * 0.3, b + 3), (a + ww * 0.6, b + 9), (a + ww - 3, b + 5)], fill=lite(col, 14))
                if N.hash2(x, y + i, 6) < occ:
                    SP.lying(d, a + ww / 2, b + 9, 0, P.SKIN[(x + y + i) % 6], (252, 252, 252), P.HAIR[(x * 3 + i) % 6], big=True)
            room.add(b + 20, draw)
    return item


def cart(kind="bread"):
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "brotwagen")

        def draw(d, im):
            room.shadow(a + 3, b + 10, c - 3, e - 2)
            box(d, a + 3, b + 16, c - 3, e - 6, 12, (226, 196, 150), (190, 150, 100))
            for q in range(int(a) + 6, int(c) - 8, 9): d.ellipse([q, b + 2, q + 8, b + 9], fill=(226, 176, 100), outline=(150, 100, 50))
            for q in (a + 6, c - 6): d.ellipse([q - 4, e - 8, q + 4, e], outline=INK, width=2)
            d.line([(c - 3, b + 6), (c + 5, b - 2)], fill=(150, 104, 62), width=2)
        room.add(e, draw)
    return item


def hood(room, x0, y0, x1, y1, col=(96, 66, 46)):
    """Haube ueber einer Kochstation (Deck-Ebene): dunkle Holzlamellen oder Edelstahl"""
    a, b, c, e = x0 * T + 2, y0 * T - 26, (x1 + 1) * T - 2, (y1 + 1) * T - 30
    def top(d, im):
        d.rectangle([a, b, c, e], fill=col + (230,), outline=dark(col, 0.6) + (255,))
        for q in range(int(a) + 5, int(c), 6): d.line([(q, b + 1), (q, e - 1)], fill=dark(col, 0.78) + (255,))
        d.rectangle([a + 8, e - 6, c - 8, e - 2], fill=(255, 236, 170, 255))
    room.top(top)
    room.lamp((a + c) / 2, (y1 + 1) * T, (c - a) * 0.6, 0.8)
