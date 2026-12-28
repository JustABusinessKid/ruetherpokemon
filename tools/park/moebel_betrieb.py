"""Möbel, Böden und Wandschmuck für die Betriebsräume des Parks „Imaginelane“ (Verwaltung, Kantine, Toiletten, Flughafen-Lounge), Teil 1.
Aufbau wie tools/ibiza/infurn.py: Möbel fn(room, x, y, w, h) auf dem Feld-Rechteck des Stücks, Wandschmuck fn(room, d, im, px, py, pw, ph) auf
der Wandfläche. Der Baukasten selbst (tools/ibiza/*) wird nur gelesen: Neue Böden und Wandstile hängen sich beim Import in dessen Tabellen
(FLOORS, WALLS) und in die Bodenmalerei (_floor) ein, vorhandene Arten bleiben, wie sie sind.
Werkstatt, Lager, Energie, Wäscherei, Sanität und Dach stehen in moebel_betrieb2.py."""
import math
import numpy as np
import inroom, noise as N, pal as P
from inroom import T, dark, lite
import infurn as F
from infurn import INK, box, rng_of

# Farben des Auftrags (Reich der Maschinen) und der drei anderen Welten
BACKSTEIN, GUSSEISEN, MESSING, KUPFER, PATINA, GLUT = (0x7A, 0x3B, 0x2E), (0x2B, 0x2D, 0x2F), (0xB5, 0x89, 0x4A), (0xA6, 0x5E, 0x3A), (0x5E, 0x8C, 0x7D), (0xFF, 0x5A, 0x1F)
STAHL, STAHL2, STAHL3 = (206, 210, 216), (156, 162, 170), (104, 110, 120)
WARN, SCHWARZ, WEISS = (240, 196, 50), (30, 30, 34), (250, 250, 248)
HAFEN, DSCHUNGEL, POLAR = (40, 70, 120), (60, 124, 74), (30, 60, 112)
HOLZ, HOLZ2 = (196, 150, 100), (150, 104, 62)
WELTEN = ("maschinen", "hafen", "dschungel", "polar")

# ---------- Böden und Wandstile ----------
BODEN = {
    "beton": ((180, 182, 180), (168, 170, 170), (140, 142, 144)), "riffel": ((160, 166, 174), (140, 146, 154), (104, 110, 118)),
    "epoxy": ((126, 154, 138), (112, 140, 126), (84, 110, 98)), "terrazzo": ((238, 232, 220), (228, 222, 210), (196, 188, 174)),
    "eisboden": ((230, 242, 250), (208, 228, 242), (168, 196, 218)), "lino": ((202, 212, 216), (190, 200, 206), (160, 170, 178)),
}
inroom.FLOORS.update(BODEN)
inroom.WALLS.update({
    "backstein": (BACKSTEIN, None, (74, 34, 28), "brick"), "beton": ((186, 188, 188), None, (126, 128, 132), "panel"),
    "metall": ((176, 190, 202), (146, 160, 174), (92, 102, 116), "panel"), "sandstein": ((216, 188, 136), None, (150, 124, 84), "stone"),
    "hafenholz": ((150, 104, 62), None, (92, 60, 36), "slat"), "kuehl": ((216, 230, 238), None, (150, 170, 186), "panel"),
    "buero": ((244, 242, 236), (226, 228, 228), (160, 164, 170), None), "nussbaum": ((126, 88, 58), None, (74, 50, 34), "slat"),
    "kantine": ((248, 240, 222), (150, 176, 132), (96, 120, 88), None),
})
_floor_alt = inroom._floor


def _floor(rgb, m, kind, X, Y):
    """Bodenmalerei des Baukastens, erweitert um die Arten in BODEN"""
    if kind not in BODEN: return _floor_alt(rgb, m, kind, X, Y)
    c0, c1, c2 = BODEN[kind]; h1 = N.hash2(X, Y, 601)
    if kind == "beton":            # geglätteter Hallenboden: wolkig, Fugen alle drei Felder, feine Flecken
        rgb[m] = c1
        rgb[m & (N.fbm(X, Y, 90, 602, 2) > 0.56)] = c0
        rgb[m & (h1 < 0.02)] = c2
        rgb[m & ((X % 96 == 0) | (Y % 96 == 0))] = c2
    elif kind == "riffel":         # Riffelblech: versetzte kurze Striche
        rgb[m] = c1
        u, v = X % 8, Y % 8
        rgb[m & (((u == v) & (u < 4) & ((X // 8 + Y // 8) % 2 == 0)) | ((u + v == 7) & (u >= 4) & ((X // 8 + Y // 8) % 2 == 1)))] = c0
        rgb[m & ((X % 64 == 0) | (Y % 64 == 0))] = c2
    elif kind == "epoxy":          # grüner Technikboden, leicht gesprenkelt
        rgb[m] = c1
        rgb[m & (N.fbm(X, Y, 70, 603, 2) > 0.6)] = c0
        rgb[m & (h1 < 0.03)] = c2
    elif kind == "terrazzo":       # helle Platten mit Körnung
        rgb[m] = c1
        rgb[m & (N.hash2(X // 64, Y // 64, 604) > 0.55)] = c0
        rgb[m & (h1 < 0.05)] = c2
        rgb[m & (N.hash2(X, Y, 605) < 0.02)] = (176, 132, 100)
        rgb[m & ((X % 64 == 0) | (Y % 64 == 0))] = c2
    elif kind == "eisboden":       # blankes Eis mit Rissen
        v = N.fbm(X, Y, 50, 606, 2)
        rgb[m] = c1; rgb[m & (v > 0.58)] = c0
        rgb[m & (np.abs(N.fbm(X + 200, Y, 60, 607, 2) - 0.5) < 0.01)] = c2
    elif kind == "lino":           # Linoleum im Büro: matt, Bahnenstoß alle zwei Felder
        rgb[m] = c1
        rgb[m & (h1 < 0.1)] = c0
        rgb[m & (X % 64 == 0)] = c2


inroom._floor = _floor


def stelle(room, art, fx, fy, *mehr):
    """Stelle fürs Ortsverzeichnis in Feldern (Kommazahl)"""
    room.spot(art, fx * T, fy * T, *mehr)


# ---------- kleine Zeichenhilfen ----------
def zahnrad(d, cx, cy, r, col, n=10, loch=True):
    for i in range(n):
        t = i * math.tau / n
        qx, qy = cx + math.cos(t) * r, cy + math.sin(t) * r
        d.rectangle([qx - 2, qy - 2, qx + 2, qy + 2], fill=col, outline=INK)
    d.ellipse([cx - r + 1, cy - r + 1, cx + r - 1, cy + r - 1], fill=col, outline=INK)
    if loch:
        d.ellipse([cx - r * 0.6, cy - r * 0.6, cx + r * 0.6, cy + r * 0.6], fill=dark(col, 0.7), outline=INK)
        for i in range(4):
            t = i * math.tau / 4 + 0.4
            d.line([(cx, cy), (cx + math.cos(t) * r * 0.6, cy + math.sin(t) * r * 0.6)], fill=col, width=2)
        d.ellipse([cx - 2, cy - 2, cx + 2, cy + 2], fill=lite(col, 40), outline=INK)


def nieten(d, a, b, c, e, col, schritt=6):
    for q in range(int(a) + 3, int(c) - 1, schritt): d.point((q, b + 2), fill=col); d.point((q, e - 2), fill=col)
    for q in range(int(b) + 5, int(e) - 3, schritt): d.point((a + 2, q), fill=col); d.point((c - 2, q), fill=col)


def pikto(d, cx, cy, r, welt):
    """Emailleschild ohne Schrift: Zahnrad (Maschinen), Anker (Hafen), Pyramide mit Palme (Dschungel), Schneestern (Polar)"""
    grund = {"maschinen": lite(MESSING, 44), "hafen": HAFEN, "dschungel": DSCHUNGEL, "polar": POLAR}[welt]
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=WEISS, outline=INK); d.ellipse([cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2], fill=grund, outline=dark(grund, 0.6))
    k = r - 4
    if welt == "maschinen": zahnrad(d, cx, cy, k - 1, GUSSEISEN, 8, False); d.ellipse([cx - 3, cy - 3, cx + 3, cy + 3], fill=MESSING, outline=INK)
    elif welt == "hafen":
        d.line([(cx, cy - k + 2), (cx, cy + k - 1)], fill=WEISS, width=2); d.ellipse([cx - 2, cy - k - 1, cx + 2, cy - k + 3], outline=WEISS)
        d.line([(cx - k * 0.5, cy - k * 0.35), (cx + k * 0.5, cy - k * 0.35)], fill=WEISS, width=2)
        d.arc([cx - k, cy - k * 0.5, cx + k, cy + k], 20, 160, fill=WEISS, width=2)
    elif welt == "dschungel":
        d.polygon([(cx - k, cy + k - 2), (cx, cy - k + 1), (cx + k, cy + k - 2)], fill=(236, 196, 96), outline=(150, 110, 40))
        for v in (cy - k * 0.2, cy + k * 0.35): d.line([(cx - k * 0.55, v), (cx + k * 0.55, v)], fill=(150, 110, 40))
        d.ellipse([cx + k * 0.35, cy - k, cx + k * 0.35 + 4, cy - k + 4], fill=(255, 236, 150))
    else:
        for i in range(3):
            t = i * math.pi / 3
            d.line([(cx - math.cos(t) * k, cy - math.sin(t) * k), (cx + math.cos(t) * k, cy + math.sin(t) * k)], fill=WEISS, width=2)
        d.ellipse([cx - 2, cy - 2, cx + 2, cy + 2], fill=(190, 226, 250))


def figur(d, cx, cy, art, col):
    """Piktogramm für Türschilder (ohne Schrift): herren, damen, rollstuhl, baby, putz, bus, tasche, treppe, blitz, flamme, kalt"""
    if art in ("herren", "damen"):
        d.ellipse([cx - 2, cy - 9, cx + 2, cy - 5], fill=col)
        if art == "herren": d.rectangle([cx - 3, cy - 4, cx + 3, cy + 3], fill=col)
        else: d.polygon([(cx, cy - 5), (cx - 5, cy + 3), (cx + 5, cy + 3)], fill=col)
        d.line([(cx - 2, cy + 3), (cx - 2, cy + 9)], fill=col, width=2); d.line([(cx + 2, cy + 3), (cx + 2, cy + 9)], fill=col, width=2)
    elif art == "rollstuhl":
        d.ellipse([cx - 1, cy - 9, cx + 3, cy - 5], fill=col); d.line([(cx + 1, cy - 5), (cx, cy + 1), (cx + 5, cy + 1), (cx + 7, cy + 7)], fill=col, width=2)
        d.arc([cx - 7, cy - 2, cx + 5, cy + 9], 60, 300, fill=col, width=2)
    elif art == "baby":
        d.ellipse([cx - 3, cy - 8, cx + 3, cy - 2], fill=col); d.rounded_rectangle([cx - 5, cy - 2, cx + 5, cy + 6], 3, fill=col)
        d.line([(cx - 5, cy + 6), (cx - 7, cy + 9)], fill=col, width=2); d.line([(cx + 5, cy + 6), (cx + 7, cy + 9)], fill=col, width=2)
    elif art == "putz":
        d.line([(cx - 4, cy - 9), (cx + 1, cy + 4)], fill=col, width=2); d.polygon([(cx - 2, cy + 3), (cx + 5, cy + 3), (cx + 7, cy + 9), (cx - 4, cy + 9)], fill=col)
    elif art == "bus":
        d.rounded_rectangle([cx - 8, cy - 6, cx + 8, cy + 5], 2, fill=col); d.rectangle([cx - 6, cy - 4, cx + 6, cy], fill=WEISS)
        for q in (cx - 5, cx + 5): d.ellipse([q - 2, cy + 3, q + 2, cy + 7], fill=SCHWARZ)
    elif art == "tasche":
        d.rectangle([cx - 6, cy - 3, cx + 6, cy + 8], fill=col); d.arc([cx - 4, cy - 9, cx + 4, cy + 1], 180, 360, fill=col, width=2)
    elif art == "treppe":
        d.line([(cx - 8, cy + 7), (cx - 3, cy + 7), (cx - 3, cy + 2), (cx + 2, cy + 2), (cx + 2, cy - 3), (cx + 7, cy - 3), (cx + 7, cy - 8)], fill=col, width=2)
    elif art == "blitz":
        d.polygon([(cx + 1, cy - 8), (cx - 4, cy + 1), (cx, cy + 1), (cx - 2, cy + 8), (cx + 5, cy - 2), (cx + 1, cy - 2)], fill=col)
    elif art == "flamme":
        d.polygon([(cx, cy - 8), (cx + 5, cy + 1), (cx + 3, cy + 7), (cx - 3, cy + 7), (cx - 5, cy + 1), (cx - 2, cy - 2)], fill=col)
    elif art == "kalt":           # Schneeflocke: drei Achsen mit Zweigen
        for i in range(6):
            t = i * math.pi / 3 + math.pi / 2; ux, uy = math.cos(t), math.sin(t)
            d.line([(cx, cy), (cx + ux * 9, cy + uy * 9)], fill=col, width=2)
            for s in (-0.7, 0.7): d.line([(cx + ux * 5, cy + uy * 5), (cx + ux * 5 + math.cos(t + s) * 4, cy + uy * 5 + math.sin(t + s) * 4)], fill=col)


# ====================== Wandschmuck ======================
def kulissentuer(welt="maschinen"):
    """Zugang zum Servicegang, als Kulisse getarnt: genietete Eisentür im Mauerbogen (Maschinen), Schott (Polar), Bohlentür (Hafen), Steinplatte (Dschungel)"""
    def deco(room, d, im, px, py, pw, ph):
        a, c, e = px + 3, px + pw - 3, py + ph - 5; b = py + (10 if ph > T else 3)
        if welt == "maschinen":
            d.rectangle([a - 2, b - 3, c + 2, e], fill=BACKSTEIN, outline=INK); d.pieslice([a - 2, b - 9, c + 2, b + 7], 180, 360, fill=BACKSTEIN, outline=INK)
            d.rectangle([a + 1, b, c - 1, e], fill=GUSSEISEN, outline=INK); nieten(d, a + 1, b, c - 1, e, (110, 114, 118), 5)
            d.line([(a + 2, (b + e) / 2), (c - 2, (b + e) / 2)], fill=(70, 74, 78)); zahnrad(d, (a + c) / 2, b + (e - b) * 0.3, 5, MESSING, 8, False)
            d.ellipse([c - 9, (b + e) / 2 + 4, c - 4, (b + e) / 2 + 9], fill=MESSING, outline=INK)
        elif welt == "polar":
            d.rounded_rectangle([a, b, c, e], 6, fill=(150, 166, 182), outline=INK); d.rounded_rectangle([a + 3, b + 3, c - 3, e - 3], 4, outline=(96, 108, 124))
            d.ellipse([(a + c) / 2 - 5, b + 8, (a + c) / 2 + 5, b + 18], fill=(120, 220, 200), outline=INK); d.ellipse([(a + c) / 2 - 4, (b + e) / 2 + 2, (a + c) / 2 + 4, (b + e) / 2 + 10], outline=(60, 70, 84), width=2)
        elif welt == "hafen":
            d.rectangle([a, b, c, e], fill=HOLZ2, outline=INK)
            for q in range(int(a) + 5, int(c), 6): d.line([(q, b + 1), (q, e - 1)], fill=dark(HOLZ2, 0.75))
            for v in (b + 6, e - 8): d.rectangle([a, v, c, v + 3], fill=GUSSEISEN)
            d.ellipse([c - 9, (b + e) / 2 - 2, c - 4, (b + e) / 2 + 3], fill=MESSING, outline=INK)
        else:
            d.rectangle([a, b, c, e], fill=(206, 176, 124), outline=INK)
            for v in range(int(b) + 5, int(e) - 3, 8):
                for q in range(int(a) + 4, int(c) - 3, 7): d.rectangle([q, v, q + 3, v + 4], outline=(150, 120, 76))
    return deco


def lastenaufzug(col=STAHL):
    """Breite Aufzugtür mit Warnrahmen, Ruftaster und Stockwerkslampen"""
    def deco(room, d, im, px, py, pw, ph):
        a, c, e = px + 4, px + pw - 4, py + ph - 5; b = py + (14 if ph > T else 4)
        d.rectangle([a - 3, b - 3, c + 3, e], fill=WARN, outline=INK)
        for q in range(int(a) - 3, int(c) + 3, 8): d.polygon([(q, b - 3), (q + 4, b - 3), (q + 1, b), (q - 3, b)], fill=SCHWARZ)
        d.rectangle([a, b, c, e], fill=col, outline=INK); d.line([((a + c) / 2, b), ((a + c) / 2, e)], fill=INK)
        for q in ((a + c) / 2 - 6, (a + c) / 2 + 3): d.rectangle([q, (b + e) / 2 - 4, q + 3, (b + e) / 2 + 6], fill=STAHL3)
        d.line([(a + 3, b + 3), (a + 3, e - 3)], fill=lite(col, 24))
        m = (a + c) / 2
        d.rectangle([m - 8, b - 12, m + 8, b - 6], fill=SCHWARZ, outline=INK); d.point((m - 4, b - 9), fill=(250, 160, 60)); d.point((m, b - 9), fill=(120, 220, 160)); d.point((m + 4, b - 9), fill=(250, 160, 60))
    return deco


def rolltor(col=STAHL2):
    """Rolltor über die ganze Breite des Stücks: Lamellen, Führungsschienen, Warnkante unten, Sichtfenster"""
    def deco(room, d, im, px, py, pw, ph):
        a, c, e = px + 3, px + pw - 3, py + ph - 3; b = py + (8 if ph > T else 3)
        d.rectangle([a - 2, b - 4, c + 2, b], fill=STAHL3, outline=INK)
        d.rectangle([a, b, c, e], fill=col, outline=INK)
        for v in range(int(b) + 4, int(e) - 4, 4): d.line([(a + 1, v), (c - 1, v)], fill=dark(col, 0.82))
        for q in range(int(a) + 10, int(c) - 12, 22): d.rectangle([q, b + 13, q + 10, b + 18], fill=(170, 206, 226), outline=INK)
        d.rectangle([a, e - 5, c, e], fill=WARN, outline=INK)
        for q in range(int(a), int(c), 8): d.polygon([(q, e - 5), (q + 4, e - 5), (q + 1, e), (q - 3, e)], fill=SCHWARZ)
        d.rectangle([a - 2, b, a, e], fill=STAHL3); d.rectangle([c, b, c + 2, e], fill=STAHL3)
    return deco


def dashboard():
    """Qualitäts-Dashboard: Kennzahlkacheln mit Ampel, Balken, Verlauf, Ring. Keine Schrift"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + 7, px + pw - 4, py + ph - (20 if ph > T else 8)
        d.rectangle([a - 2, b - 2, c + 2, e + 2], fill=SCHWARZ, outline=INK); d.rectangle([a, b, c, e], fill=(24, 34, 52))
        n = max(3, int((c - a) / 26)); kw = (c - a - 4) / n
        for i in range(n):          # Kachelzeile: Wert als Balken, Ampelpunkt
            u = a + 3 + i * kw; amp = [(96, 210, 130), (96, 210, 130), (240, 200, 70), (96, 210, 130), (230, 90, 80)][i % 5]
            d.rectangle([u, b + 3, u + kw - 3, b + 14], fill=(40, 54, 78)); d.rectangle([u + 2, b + 9, u + 2 + (kw - 9) * (0.5 + 0.4 * N.hash2(i, int(a), 11)), b + 12], fill=amp)
            d.ellipse([u + kw - 9, b + 4, u + kw - 5, b + 8], fill=amp); d.line([(u + 2, b + 6), (u + kw * 0.5, b + 6)], fill=(170, 186, 210))
        m = a + (c - a) * 0.5; v0 = b + 18
        for i in range(int((m - a - 8) / 5)):          # Balken
            hh = 4 + N.hash2(i, 3, 12) * (e - v0 - 8)
            d.rectangle([a + 4 + i * 5, e - 3 - hh, a + 7 + i * 5, e - 3], fill=(90, 170, 240) if i % 3 else (120, 220, 200))
        pts = [(m + 4 + i * 6, e - 6 - (e - v0 - 12) * (0.25 + 0.6 * N.hash2(i, 5, 13) * (0.5 + i / 20))) for i in range(int((c - m - 26) / 6))]
        if len(pts) > 1: d.line(pts, fill=(250, 200, 90), width=2)
        d.ellipse([c - 20, v0 + 2, c - 5, v0 + 17], outline=(96, 210, 130), width=3); d.arc([c - 20, v0 + 2, c - 5, v0 + 17], 300, 20, fill=(230, 90, 80), width=3)
        room.lamp((a + c) / 2, py + ph + 12, 70, 0.5)
    return deco


def pinnwand(art="kork"):
    """Pinnwand mit Zetteln (kork) oder Dienstplan mit Zeilen und farbigen Feldern (plan), Reinigungsplan mit Haken (haken)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + 8, px + pw - 4, py + ph - (22 if ph > T else 8)
        if art == "kork":
            d.rectangle([a, b, c, e], fill=(196, 150, 96), outline=(110, 76, 44))
            r = rng_of(px, py, 3)
            for i in range(int((c - a) / 9) * 2):
                u, v = a + 3 + r.random() * (c - a - 12), b + 3 + r.random() * max(2, e - b - 13)
                d.rectangle([u, v, u + 7, v + 8], fill=[(252, 250, 240), (250, 226, 120), (180, 220, 240), (250, 190, 200)][i % 4], outline=(150, 140, 120)); d.point((u + 3, v + 1), fill=P.RED)
        else:
            d.rectangle([a, b, c, e], fill=(252, 252, 250), outline=INK); d.rectangle([a, b, c, b + 4], fill=(60, 110, 170))
            for j, v in enumerate(range(int(b) + 7, int(e) - 2, 5)):
                d.line([(a + 2, v + 2), (a + 9, v + 2)], fill=(120, 120, 130))
                for i, u in enumerate(range(int(a) + 12, int(c) - 4, 6)):
                    if art == "haken":
                        if N.hash2(i, j + int(a), 21) < 0.8: d.line([(u, v + 2), (u + 1, v + 3), (u + 4, v)], fill=(40, 150, 90))
                    else: d.rectangle([u, v, u + 4, v + 3], fill=[(120, 200, 150), (250, 210, 110), (150, 190, 240), (240, 240, 236)][int(N.hash2(i, j + int(a), 22) * 4)])
    return deco


def schild(art, grund=(40, 90, 160), form="rund"):
    """Türschild ohne Schrift: Piktogramm (figur) auf farbigem Grund"""
    def deco(room, d, im, px, py, pw, ph):
        cx, cy = px + pw / 2, py + (ph * 0.42 if ph > T else ph * 0.5)
        if form == "rund": d.ellipse([cx - 12, cy - 12, cx + 12, cy + 12], fill=grund, outline=INK)
        elif form == "warn": d.polygon([(cx, cy - 13), (cx + 13, cy + 10), (cx - 13, cy + 10)], fill=WARN, outline=INK)
        else: d.rounded_rectangle([cx - 12, cy - 12, cx + 12, cy + 12], 3, fill=grund, outline=INK)
        figur(d, cx, cy + (3 if form == "warn" else 0), art, SCHWARZ if form == "warn" else WEISS)
    return deco


SCHILD_R = 19          # Halbmesser des Weltschilds in Pixeln


def weltschild(welt):
    """Das Weltschild als eigenes Bild (RGBA), deckungsgleich mit der leeren Scheibe von schildhalter()"""
    from PIL import Image, ImageDraw
    n = 2 * SCHILD_R + 1
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0)); pikto(ImageDraw.Draw(im), SCHILD_R, SCHILD_R, SCHILD_R, welt)
    return im


def schildhalter():
    """Leuchtkasten mit leerer Scheibe (2 x 2): Hier hängt das Schild der Welt, aus der man kam (weltschild). Leer gebacken, weil eine Karte für alle
    Toilettenanlagen gilt. Stelle schild: Standplatz davor, Art, Mitte der Scheibe in Feldern."""
    def deco(room, d, im, px, py, pw, ph):
        cx, cy, r = px + pw // 2, py + 27, SCHILD_R
        if "schild" not in room.spots: room.spot("schild", cx, py + ph + 8, "welt", round(cx / T, 2), round(cy / T, 2))
        d.rounded_rectangle([cx - r - 5, cy - r - 4, cx + r + 5, cy + r + 4], 5, fill=(60, 64, 72), outline=INK); d.rounded_rectangle([cx - r - 3, cy - r - 2, cx + r + 3, cy + r + 2], 4, outline=(120, 124, 132))
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(250, 246, 230), outline=INK); d.ellipse([cx - r + 3, cy - r + 3, cx + r - 3, cy + r - 3], outline=(226, 218, 194))
        room.lamp(cx, py + ph + 10, 56, 0.6)
    return deco


def kasten(art="hilfe"):
    """Wandkasten: hilfe (Erste Hilfe, weißes Kreuz auf Grün), defi (Defibrillator), loescher (Feuerlöscher mit Schlauchhaspel), trockner (Händetrockner und Papier)"""
    def deco(room, d, im, px, py, pw, ph):
        m, v = px + pw / 2, py + (ph * 0.5 if ph > T else ph * 0.5)
        if art == "hilfe":
            d.rectangle([m - 10, v - 11, m + 10, v + 9], fill=(40, 150, 90), outline=INK); d.rectangle([m - 2, v - 7, m + 2, v + 5], fill=WEISS); d.rectangle([m - 6, v - 3, m + 6, v + 1], fill=WEISS)
        elif art == "defi":
            gruen = (30, 136, 80)
            d.rectangle([m - 13, v - 13, m + 13, v + 12], fill=gruen, outline=INK); d.rectangle([m - 12, v - 12, m + 12, v + 11], outline=WEISS)
            for q in (m - 9, m): d.ellipse([q, v - 8, q + 9, v + 1], fill=WEISS)
            d.polygon([(m - 9, v - 2), (m + 9, v - 2), (m, v + 8)], fill=WEISS)
            d.line([(m + 2, v - 5), (m - 1, v), (m + 2, v), (m - 1, v + 5)], fill=gruen)          # ein Pixel breit: Das Herz bleibt ganz
        elif art == "loescher":
            d.rectangle([m - 12, v - 10, m - 1, v + 8], fill=(200, 40, 36), outline=INK); d.ellipse([m - 10, v - 7, m - 3, v], outline=WEISS, width=2)
            d.rounded_rectangle([m + 3, v - 8, m + 10, v + 12], 3, fill=(210, 44, 40), outline=INK); d.rectangle([m + 5, v - 12, m + 8, v - 8], fill=SCHWARZ); d.line([(m + 8, v - 10), (m + 12, v - 6)], fill=SCHWARZ)
        else:
            d.rounded_rectangle([m - 11, v - 9, m - 1, v + 5], 2, fill=WEISS, outline=INK); d.rectangle([m - 9, v + 2, m - 3, v + 4], fill=STAHL3)
            d.rectangle([m + 2, v - 9, m + 11, v + 3], fill=STAHL, outline=INK); d.rectangle([m + 4, v + 3, m + 9, v + 8], fill=WEISS, outline=(170, 170, 170))
    return deco


def weltbild(welt):
    """Großes hinterleuchtetes Bild einer Welt über die ganze Nische (Flughafen-Lounge)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 4, px + pw - 3, py + ph - (8 if ph > T else 4)
        rahmen = {"maschinen": GUSSEISEN, "hafen": HOLZ2, "dschungel": (176, 144, 92), "polar": (120, 136, 156)}[welt]
        d.rectangle([a - 2, b - 2, c + 2, e + 2], fill=rahmen, outline=INK)
        hgt = e - b; w = c - a
        if welt == "maschinen":
            d.rectangle([a, b, c, e], fill=(240, 150, 70)); d.rectangle([a, b, c, b + hgt * 0.4], fill=(250, 196, 110)); d.rectangle([a, e - hgt * 0.22, c, e], fill=(70, 44, 40))
            for i, (u, hh) in enumerate(((0.08, 0.5), (0.26, 0.7), (0.42, 0.42), (0.62, 0.62), (0.8, 0.5))):
                q = a + w * u; d.rectangle([q, e - hgt * hh, q + w * 0.13, e], fill=BACKSTEIN, outline=(60, 30, 26))
                for v in range(int(e - hgt * hh) + 5, int(e) - 4, 8): d.rectangle([q + 3, v, q + 6, v + 4], fill=GLUT if (i + v) % 3 else (255, 200, 90))
            for u in (0.14, 0.34, 0.7):
                q = a + w * u; d.rectangle([q, b + hgt * 0.12, q + 5, e - hgt * 0.4], fill=(92, 46, 38), outline=(60, 30, 26))
                for k in range(3): d.ellipse([q - 2 + k * 4, b + hgt * 0.1 - k * 4 - 6, q + 8 + k * 5, b + hgt * 0.1 - k * 4 + 2], fill=(236, 226, 214))
            zahnrad(d, c - w * 0.12, e - hgt * 0.3, hgt * 0.2, MESSING, 9)
        elif welt == "hafen":
            d.rectangle([a, b, c, e], fill=(120, 160, 200)); d.rectangle([a, b, c, b + hgt * 0.35], fill=(240, 190, 140)); d.rectangle([a, e - hgt * 0.3, c, e], fill=(40, 80, 120))
            for q in range(int(a) + 4, int(c) - 6, 9): d.line([(q, e - hgt * 0.2 + (q % 4)), (q + 5, e - hgt * 0.2 + (q % 4))], fill=(150, 190, 220))
            m = a + w * 0.5
            d.polygon([(m - 6, e - hgt * 0.28), (m - 4, b + hgt * 0.2), (m + 4, b + hgt * 0.2), (m + 6, e - hgt * 0.28)], fill=WEISS, outline=INK)
            for v in (0.4, 0.62): d.rectangle([m - 5, b + hgt * v, m + 5, b + hgt * v + 5], fill=(190, 50, 50))
            d.rectangle([m - 6, b + hgt * 0.12, m + 6, b + hgt * 0.2], fill=(255, 236, 150), outline=INK); d.polygon([(m - 6, b + hgt * 0.12), (m, b + hgt * 0.02), (m + 6, b + hgt * 0.12)], fill=(60, 50, 50))
            d.polygon([(m + 6, b + hgt * 0.14), (c - 4, b + hgt * 0.04), (c - 4, b + hgt * 0.3)], fill=(255, 244, 190))
            for u in (0.1, 0.24, 0.8):
                q = a + w * u; d.rectangle([q, e - hgt * 0.5, q + w * 0.1, e - hgt * 0.28], fill=[(170, 80, 60), (196, 150, 100), (90, 110, 130)][int(u * 10) % 3], outline=INK)
                d.polygon([(q - 1, e - hgt * 0.5), (q + w * 0.05, e - hgt * 0.64), (q + w * 0.1 + 1, e - hgt * 0.5)], fill=(70, 50, 44))
            d.line([(a + w * 0.36, e - hgt * 0.26), (a + w * 0.36, b + hgt * 0.24)], fill=(60, 44, 34), width=2); d.polygon([(a + w * 0.36, b + hgt * 0.26), (a + w * 0.44, e - hgt * 0.36), (a + w * 0.36, e - hgt * 0.36)], fill=(244, 236, 214))
        elif welt == "dschungel":
            d.rectangle([a, b, c, e], fill=(150, 204, 150)); d.rectangle([a, b, c, b + hgt * 0.3], fill=(250, 226, 150)); d.rectangle([a, e - hgt * 0.2, c, e], fill=(50, 110, 64))
            m = a + w * 0.52; hw = w * 0.26
            for k in range(5):
                v = e - hgt * 0.2 - k * hgt * 0.13; u = hw * (1 - k / 5.2)
                d.rectangle([m - u, v - hgt * 0.13, m + u, v], fill=(226, 190, 126) if k % 2 else (214, 178, 114), outline=(150, 118, 70))
            d.rectangle([m - 3, e - hgt * 0.3, m + 3, e - hgt * 0.2], fill=(60, 44, 34)); d.ellipse([c - w * 0.2, b + 3, c - w * 0.2 + 10, b + 13], fill=(255, 244, 170))
            for u in (0.08, 0.2, 0.86):
                q = a + w * u; d.line([(q, e - 3), (q + 2, e - hgt * 0.55)], fill=P.TRUNK1, width=2)
                for t in range(6): d.line([(q + 2, e - hgt * 0.55), (q + 2 + math.cos(t * 1.05) * 9, e - hgt * 0.55 + math.sin(t * 1.05) * 6 - 2)], fill=P.V3, width=2)
            d.rectangle([a + w * 0.3, e - hgt * 0.5, a + w * 0.33, e - hgt * 0.2], fill=(210, 240, 250))
        else:
            d.rectangle([a, b, c, e], fill=(18, 28, 60))
            for i, col in enumerate(((90, 230, 160), (120, 200, 250), (170, 120, 230))):
                pts = [(a + w * t / 12, b + hgt * (0.16 + 0.12 * i) + math.sin(t * 0.9 + i * 1.7) * hgt * 0.07) for t in range(13)]
                d.line(pts, fill=col, width=3)
                for (u, v) in pts[1:-1:2]: d.line([(u, v), (u, v + hgt * 0.14)], fill=dark(col, 0.6))
            d.polygon([(a, e), (a, e - hgt * 0.3), (a + w * 0.2, e - hgt * 0.5), (a + w * 0.36, e - hgt * 0.34), (a + w * 0.55, e - hgt * 0.58), (a + w * 0.74, e - hgt * 0.38), (c, e - hgt * 0.46), (c, e)], fill=(226, 240, 250), outline=(150, 180, 210))
            d.line([(a + w * 0.2, e - hgt * 0.5), (a + w * 0.27, e - hgt * 0.2)], fill=(170, 200, 226)); d.line([(a + w * 0.55, e - hgt * 0.58), (a + w * 0.5, e - hgt * 0.2)], fill=(170, 200, 226))
            for u in (0.12, 0.66, 0.84):
                q = a + w * u; d.rectangle([q, e - 9, q + 9, e - 2], fill=(120, 80, 54), outline=INK); d.polygon([(q - 1, e - 9), (q + 4.5, e - 14), (q + 10, e - 9)], fill=(240, 244, 250), outline=INK); d.rectangle([q + 3, e - 7, q + 6, e - 4], fill=(255, 210, 110))
            for i in range(14): d.point((a + 3 + (i * 37) % int(w - 6), b + 2 + (i * 11) % int(hgt * 0.4)), fill=(240, 240, 255))
        room.lamp((a + c) / 2, py + ph + 16, w * 0.6, 0.7)
    return deco


def fenster():
    """Bürofenster mit Blick über den Park: Himmel, in der Ferne Achterbahnbogen und Pyramide, davor Nadelbäume und die Hofmauer"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = int(px + 3), int(py + 6), int(px + pw - 3), int(py + ph - (20 if ph > T else 9))
        g = b + (e - b) * 0.62                                        # Horizont
        d.rectangle([a, b, c, e], fill=(176, 208, 232), outline=INK)
        for u, v in ((0.16, 0.16), (0.7, 0.26)): d.ellipse([a + (c - a) * u, b + (e - b) * v, min(c - 1, a + (c - a) * u + 16), b + (e - b) * v + 5], fill=(238, 244, 248))
        bahn = [(q, g - 15 - 9 * math.sin((q - a) * 0.13 + px)) for q in range(a + 1, c)]
        for q, v in bahn[3::7]: d.line([(q, v), (q, g)], fill=(140, 150, 166))
        d.line(bahn, fill=KUPFER, width=2)
        if (px // T) % 3 == 0: d.polygon([(c - 27, g), (c - 15, g - 14), (c - 3, g)], fill=(206, 180, 126), outline=(160, 134, 90))
        d.rectangle([a + 1, g, c - 1, e - 1], fill=(112, 142, 98))
        for i, q in enumerate(range(a + 5, c - 5, 9)):
            z = 13 + int(N.hash2(q, 0, 71) * 9)
            for k in range(3): d.polygon([(q - 5 + k, e - 6 - k * z / 4), (q, e - 6 - z * (0.55 + k * 0.23)), (q + 5 - k, e - 6 - k * z / 4)], fill=[(46, 88, 66), (58, 104, 74)][i % 2])
        d.rectangle([a + 1, e - 6, c - 1, e - 1], fill=BACKSTEIN); d.line([(a + 1, e - 6), (c - 1, e - 6)], fill=lite(BACKSTEIN, 40))
        q = a
        while q <= c: d.line([(q, b), (q, e)], fill=WEISS, width=2); q += max(24, (c - a) / max(1, round((c - a) / 30)))
        d.line([(a, (b + e) / 2), (c, (b + e) / 2)], fill=WEISS); d.rectangle([a - 1, e, c + 1, e + 2], fill=STAHL, outline=INK)
        room.lamp((a + c) / 2 + 8, py + ph + 14, max(50, (c - a) * 0.6), 0.7)
    return deco


def rollfeldfenster():
    """Panoramafenster aufs Vorfeld: Himmel, Rollbahn, ein Flugzeug ohne Kennzeichen, Tower"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 5, px + pw - 3, py + ph - (12 if ph > T else 5)
        hgt = e - b; w = c - a
        d.rectangle([a, b, c, e], fill=(170, 210, 240), outline=INK); d.rectangle([a + 1, b + hgt * 0.5, c - 1, b + hgt * 0.62], fill=(206, 226, 240)); d.rectangle([a + 1, b + hgt * 0.62, c - 1, e - 1], fill=(150, 156, 164))
        for q in range(int(a) + 6, int(c) - 8, 14): d.line([(q, e - hgt * 0.14), (q + 7, e - hgt * 0.14)], fill=(240, 240, 236))
        for u, v, rr in ((0.2, 0.2, 9), (0.3, 0.16, 7), (0.72, 0.26, 10)): d.ellipse([a + w * u - rr, b + hgt * v - rr * 0.5, a + w * u + rr, b + hgt * v + rr * 0.5], fill=WEISS)
        m, v = a + w * 0.48, b + hgt * 0.62
        d.rounded_rectangle([m - w * 0.3, v - 9, m + w * 0.26, v + 1], 5, fill=WEISS, outline=(120, 130, 140))
        d.polygon([(m - w * 0.3, v - 7), (m - w * 0.36, v - 22), (m - w * 0.28, v - 22), (m - w * 0.2, v - 8)], fill=(96, 120, 150), outline=(70, 90, 116))
        d.polygon([(m - w * 0.02, v - 2), (m - w * 0.14, v + 9), (m - w * 0.06, v + 9), (m + w * 0.1, v - 2)], fill=(220, 226, 232), outline=(120, 130, 140))
        for q in range(int(m - w * 0.2), int(m + w * 0.2), 5): d.point((q, v - 5), fill=(60, 90, 130))
        d.rectangle([c - w * 0.14, b + hgt * 0.28, c - w * 0.14 + 4, v], fill=(200, 204, 210), outline=(120, 124, 132)); d.rectangle([c - w * 0.14 - 4, b + hgt * 0.2, c - w * 0.14 + 8, b + hgt * 0.3], fill=(70, 100, 130), outline=INK)
        q = a
        while q <= c: d.line([(q, b), (q, e)], fill=STAHL3, width=2); q += w / max(1, round(w / 32))
        d.rectangle([a - 1, e, c + 1, e + 2], fill=STAHL2, outline=INK)
        room.lamp((a + c) / 2, py + ph + 18, w * 0.7, 0.8)
    return deco


def anzeigetafel():
    """Abfahrtstafel der Transfers: dunkle Tafel mit Zeilen aus Leuchtpunkten (keine Schrift)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + 7, px + pw - 4, py + ph - (22 if ph > T else 8)
        d.rectangle([a - 1, b - 1, c + 1, e + 1], fill=SCHWARZ, outline=INK)
        for j, v in enumerate(range(int(b) + 3, int(e) - 3, 5)):
            for q in range(int(a) + 3, int(a + (c - a) * (0.5 + 0.4 * N.hash2(j, int(a), 31))), 3): d.point((q, v + 1), fill=(250, 190, 70))
            d.rectangle([c - 8, v, c - 4, v + 2], fill=(110, 220, 150) if N.hash2(j, int(a), 32) < 0.75 else (240, 100, 90))
    return deco


# ====================== Büro ======================
def durchgang(col=(226, 226, 220), achse="ns", art="tuer"):
    """Türöffnung in einer Innenwand (begehbar, walk=True): Schwelle und aufgeschlagenes Türblatt. achse 'ns' = man geht nach Norden oder Süden durch.
    art: tuer, kulisse (Tapetentür in Holzpaneel), eisen (genietete Kulissentür der Maschinenwelt mit Zahnrad), kuehl (dicke Kühlzellentür), glas,
    brand (Brandschutztür mit Bügel). kulisse und eisen verbergen den Personalbereich mit der Treppe zum Servicegang: Stelle kulissentuer."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        f = {"kulisse": HOLZ2, "kuehl": STAHL, "glas": (190, 226, 238), "brand": (120, 130, 142)}.get(art, col)
        if art in ("kulisse", "eisen"): room.spot("kulissentuer", (a + c) / 2, (b + e) / 2)

        def eisen(d, im):
            d.rectangle([a, b, c - 1, e - 1], fill=(74, 34, 28)); d.rectangle([a + 1, b + 2, c - 2, e - 2], fill=(120, 124, 130)); nieten(d, a, b + 1, c, e, (170, 174, 180), 5)
            if achse == "ns": u0, v0, u1, v1 = a, b - 22, a + 9, e - 3          # Türblatt steht offen an der Westleibung
            else: u0, v0, u1, v1 = a + 2, b - 27, c - 3, b - 1                   # Türblatt liegt offen an der Wand über dem Durchgang
            d.rectangle([u0, v0, u1, v1], fill=GUSSEISEN, outline=INK); nieten(d, u0, v0, u1, v1, (120, 124, 128), 5)
            if achse != "ns": zahnrad(d, (u0 + u1) / 2, (v0 + v1) / 2, 6, MESSING, 8, False)
            d.ellipse([u1 - 5, v1 - 12, u1 - 1, v1 - 8], fill=MESSING, outline=INK)
        if art == "eisen":
            room.add(b - 900, eisen)
            if achse == "ns":          # Backsteinsturz mit Zahnrad über der Öffnung, zwischen den Mauern links und rechts (Deck-Ebene: Man geht darunter durch)
                def sturz(d, im):
                    o = b - T
                    d.rectangle([a - 4, o - 3, c + 3, o + 9], fill=BACKSTEIN, outline=INK)
                    for q in range(a, c, 8): d.line([(q, o - 2), (q, o + 8)], fill=(74, 34, 28))
                    d.line([(a - 3, o - 2), (c + 2, o - 2)], fill=lite(BACKSTEIN, 40)); zahnrad(d, (a + c) / 2, o + 3, 6, MESSING, 8, False)
                room.top(sturz)
            return

        def draw(d, im):
            d.rectangle([a, b, c - 1, e - 1], fill=(120, 124, 130) if art != "kulisse" else dark(HOLZ2, 0.8))
            d.rectangle([a + 1, b + 1, c - 2, e - 2], fill=(170, 174, 180) if art != "kulisse" else HOLZ)
            dick = 6 if art == "kuehl" else 4
            if achse == "ns":
                d.rectangle([a - 1, b - 20, a + dick - 1, e - 3], fill=f, outline=INK); d.line([(a + 1, b - 18), (a + 1, e - 5)], fill=lite(f, 30))
                d.rectangle([a + dick - 1, (b + e) / 2 - 8, a + dick + 1, (b + e) / 2 - 3], fill=MESSING if art in ("kulisse", "tuer") else STAHL3)
                if art == "kuehl": d.rectangle([a + dick, b - 6, a + dick + 3, b + 6], fill=STAHL3, outline=INK)
            else:
                d.rectangle([a + 2, b - 22, c - 3, b - 22 + dick + 14], fill=f, outline=INK); d.line([(a + 4, b - 20), (c - 5, b - 20)], fill=lite(f, 30))
                d.rectangle([c - 9, b - 12, c - 6, b - 9], fill=MESSING if art in ("kulisse", "tuer") else STAHL3)
                if art == "glas": d.line([(a + 6, b - 8), (a + 12, b - 18)], fill=WEISS)
        room.add(b - 900, draw)
    return item


def arbeitsplatz(rolle="verwaltung", schirme=1, top=(226, 220, 206), stuhl=(60, 64, 76), face="s", chef=False):
    """Schreibtisch (w x 1) mit Bildschirm, Tastatur, Papieren und Drehstuhl. face 's': der Stuhl steht südlich, 'n': nördlich des Tischs."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 2, (x + w) * T - 2, (y + h) * T - 4
        m = (a + c) / 2; sy = e + 9 if face == "s" else b - 7
        room.spot("personal", m, sy, rolle); room.spot("geraet", m, (b + e) / 2, "rechner")

        def chair(d):
            room.shadow(m - 7, sy - 6, m + 7, sy + 6, 1)
            d.ellipse([m - 7, sy - 6, m + 7, sy + 6], fill=stuhl, outline=INK); d.ellipse([m - 4, sy - 4, m + 2, sy + 1], fill=lite(stuhl, 30))
            bk = (m - 7, sy + 4, m + 7, sy + 8) if face == "s" else (m - 7, sy - 9, m + 7, sy - 5)
            d.rounded_rectangle(bk, 2, fill=dark(stuhl, 0.7), outline=INK)

        def draw(d, im):
            if face == "n": chair(d)
            room.shadow(a, b + 4, c, e + 2)
            box(d, a, b + 10, c, e, 10, top, dark(HOLZ2, 0.9) if chef else STAHL2)
            n = schirme
            for i in range(n):
                u = m - (n - 1) * 9 + i * 18
                d.rectangle([u - 8, b - 9, u + 8, b + 3], fill=(18, 20, 26), outline=INK); d.rectangle([u - 6, b - 7, u + 6, b + 1], fill=[(110, 180, 230), (90, 200, 170), (236, 236, 240)][(x + i) % 3])
                d.line([(u - 4, b - 4), (u + 2, b - 4)], fill=WEISS); d.rectangle([u - 2, b + 3, u + 2, b + 5], fill=STAHL3)
            d.rectangle([m - 7, b + 6, m + 5, b + 9], fill=(60, 62, 70)); d.ellipse([m + 8, b + 5, m + 12, b + 9], fill=(60, 62, 70))
            d.rectangle([a + 3, b + 4, a + 11, b + 9], fill=WEISS, outline=(160, 160, 160)); d.line([(a + 5, b + 6), (a + 9, b + 6)], fill=(120, 120, 130))
            d.ellipse([c - 10, b + 4, c - 4, b + 9], fill=[(200, 60, 50), (60, 110, 190), (250, 250, 250)][(x + y) % 3], outline=INK)
            if chef: d.rectangle([c - 22, b - 4, c - 14, b + 3], fill=MESSING, outline=INK); zahnrad(d, c - 18, b - 6, 3, GUSSEISEN, 6, False)
            if face == "s": chair(d)
        room.add(e + (16 if face == "s" else 0), draw)
    return item


def schrank(art="akten", col=(190, 196, 204)):
    """akten (Hängeregister), kopierer, server (Rack mit Leuchten), post (Fächer)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("regal" if art in ("akten", "post") else "geraet", (a + c) / 2, (b + e) / 2, {"akten": "akten", "kopierer": "kopierer", "server": "server", "post": "postfach"}[art])

        def draw(d, im):
            room.shadow(a + 2, b + 10, c - 2, e - 2)
            if art == "kopierer":
                box(d, a + 3, b + 12, c - 3, e - 3, 16, (232, 234, 238), (196, 200, 206)); d.rectangle([a + 6, b - 2, c - 6, b + 6], fill=(60, 64, 72), outline=INK)
                d.rectangle([a + 8, b + 1, a + 14, b + 4], fill=(120, 220, 160)); d.rectangle([a + 1, e - 14, a + 5, e - 6], fill=WEISS, outline=(160, 160, 160)); d.line([(a + 5, e - 10), (c - 5, e - 10)], fill=(150, 154, 162))
                return
            if art == "server":
                for i in range(w):
                    q = a + i * T
                    d.rectangle([q + 3, b - 24, q + 29, e - 2], fill=(34, 36, 42), outline=INK); d.rectangle([q + 5, b - 22, q + 27, e - 6], fill=(22, 24, 30))
                    for k, v in enumerate(range(b - 20, e - 8, 5)):
                        d.line([(q + 7, v), (q + 19, v)], fill=(70, 74, 84))
                        d.point((q + 22, v), fill=(110, 230, 150) if (k + i + x) % 5 else (250, 190, 70)); d.point((q + 25, v), fill=(90, 170, 250) if (k * 3 + i) % 4 else (30, 30, 36))
                room.lamp((a + c) / 2, e + 6, 40, 0.4)
                return
            for i in range(w):
                q = a + i * T
                d.rectangle([q + 2, b - 22, q + 30, e - 2], fill=col, outline=INK)
                if art == "akten":
                    for v in range(b - 19, e - 8, 9): d.rectangle([q + 4, v, q + 28, v + 7], outline=dark(col, 0.72)); d.rectangle([q + 13, v + 2, q + 19, v + 4], fill=WEISS); d.point((q + 16, v + 6), fill=STAHL3)
                else:
                    for v in range(b - 19, e - 6, 7):
                        for u in range(q + 4, q + 26, 8): d.rectangle([u, v, u + 6, v + 5], fill=(60, 64, 72)); d.rectangle([u + 1, v + 2, u + 4, v + 4], fill=[WEISS, (250, 226, 120), (60, 64, 72)][int(N.hash2(u, v, 41) * 3)])
        room.add(e - 2, draw)
    return item


# ====================== Kantine ======================
def kantinentisch(top=(238, 226, 204), stuhl=(96, 150, 120)):
    """Langer Tisch (w x 1) mit dichter Bestuhlung: je Feld zwei Stühle auf jeder Seite (64 cm je Platz). Stellen: tisch, sitz."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 3, y * T + 7, (x + w) * T - 3, (y + h) * T - 9
        sitze = [(a + 6 + i * (c - a - 12) / (2 * w - 1), v, s) for i in range(2 * w) for v, s in ((b - 8, "n"), (e + 9, "s"))]
        room.spot("tisch", (a + c) / 2, (b + e) / 2)
        for u, v, s in sitze: room.spot("sitz", u, v)

        def draw(d, im):
            for u, v, s in sitze:
                if s == "n": F.chair(d, u, v, stuhl, "n")
            room.shadow(a, b, c, e + 4)
            d.rectangle([a, b - 3, c, e - 2], fill=top, outline=INK); d.rectangle([a, e - 2, c, e + 2], fill=dark(top, 0.78), outline=INK); d.line([(a + 2, b - 1), (c - 2, b - 1)], fill=lite(top, 14))
            for i in range(w):
                q = a + 10 + i * T
                if (i + x + y) % 2 == 0: d.rectangle([q, b + 1, q + 3, b + 5], fill=WEISS, outline=(150, 150, 150)); d.rectangle([q + 5, b + 1, q + 8, b + 5], fill=(96, 70, 50), outline=INK)
                else: d.rectangle([q, b, q + 7, b + 6], fill=(60, 64, 72), outline=INK); d.rectangle([q + 1, b - 2, q + 6, b], fill=WEISS)
            for i in range(1, w, 2):          # Tischblumen zwischen den Plätzen
                q = a + i * T - 3
                d.rectangle([q - 2, b - 2, q + 2, b + 4], fill=(150, 196, 214), outline=INK)
                for k, (u, v) in enumerate(((-4, -6), (0, -9), (4, -6))): d.line([(q, b - 2), (q + u, b + v)], fill=P.V3); d.ellipse([q + u - 2, b + v - 2, q + u + 2, b + v + 2], fill=[(240, 120, 110), (250, 206, 90), (250, 250, 248)][(k + i) % 3])
            for u, v, s in sitze:
                if s == "s": F.chair(d, u, v, stuhl, "s")
        room.add(e + 16, draw)
    return item


def tresen(dinge=("chafing", "food"), front="steel", top=STAHL, art="buffet", rolle="ausgabe", seite="o", schutz=True):
    """Tresen längs einer Nord-Süd-Linie (1 x h): Gäste stehen auf der Seite `seite` ('o' Osten, 'w' Westen), das Personal gegenüber.
    art: buffet (Ausgabe), theke, kasse, abholung (Abholfenster für Vorbestellungen, mit Leuchtrahmen und Taschenschild)."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 4, y * T, (x + w) * T - 4, (y + h) * T - 3
        k = 1 if seite == "o" else -1
        for j in range(h):
            room.spot(art, (x + 0.5 + k) * T, (y + j + 0.5) * T, *((dinge[j % len(dinge)],) if art == "buffet" else ()))
        room.spot("personal", (x + 0.5 - k) * T, (y + h / 2) * T, rolle)

        def draw(d, im):
            room.shadow(a, b + 2, c, e)
            box(d, a, b + 12, c, e, 12, top, F.FRONT[front]); F._front(d, a, e, c, 12, front)
            r = rng_of(x, y, 9)
            for j in range(h): F._tops(d, r, a + 1, b + j * T + 6, c - 1, b + j * T + T - 6, dinge[j % len(dinge)])
            if art == "abholung":
                d.rectangle([a - 3, b - 10, c + 3, b - 2], fill=(40, 150, 140), outline=INK); figur(d, (a + c) / 2, b - 3, "tasche", WEISS)
        room.add(e, draw)
        if schutz and art == "buffet":
            u = c - 4 if seite == "o" else a - 2
            room.top(lambda d, im: (d.rectangle([u, b - 6, u + 6, e - 12], fill=(206, 234, 244, 140), outline=(150, 184, 200, 255)), d.line([(u + 2, b - 2), (u + 2, e - 30)], fill=(255, 255, 255, 200))))
        if art == "abholung": room.lamp((a + c) / 2, e, 46, 0.8)
    return item


def kuechenteil(art="kessel"):
    """kessel (Kochkessel aus Kupfer), spuelmaschine (Haubenmaschine mit Körben), tablett (Tablettwagen für die Rückgabe), regalwagen"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot("rueckgabe" if art == "tablett" else "geraet", m, (b + e) / 2, *(() if art == "tablett" else ({"kessel": "kochkessel", "spuelmaschine": "spuelmaschine", "regalwagen": "regalwagen"}[art],)))

        def draw(d, im):
            room.shadow(a + 3, b + 10, c - 3, e - 2)
            if art == "kessel":
                for i in range(w):
                    q = a + i * T + 16
                    d.rectangle([q - 12, b + 6, q + 12, e - 3], fill=STAHL2, outline=INK); d.ellipse([q - 13, b - 8, q + 13, b + 12], fill=KUPFER, outline=INK); d.ellipse([q - 9, b - 5, q + 9, b + 8], fill=lite(KUPFER, 36), outline=dark(KUPFER, 0.6))
                    d.rectangle([q - 2, b - 1, q + 2, b + 3], fill=SCHWARZ); d.rectangle([q + 10, e - 12, q + 15, e - 9], fill=MESSING, outline=INK); d.line([(q - 8, b - 2), (q - 3, b - 5)], fill=(255, 220, 190))
            elif art == "spuelmaschine":
                box(d, a + 2, b + 14, c - 2, e - 3, 12, STAHL, STAHL2)
                d.rectangle([a + 5, b - 14, a + 29, b + 10], fill=STAHL, outline=INK); d.rectangle([a + 8, b - 10, a + 26, b - 2], fill=(150, 196, 220), outline=INK); d.line([(a + 5, b + 4), (a + 29, b + 4)], fill=STAHL3)
                for q in range(a + 36, c - 6, 7): d.ellipse([q, b + 2, q + 5, b + 12], fill=WEISS, outline=(150, 150, 150))
                d.rectangle([a + 34, b + 10, c - 4, b + 13], fill=(90, 150, 200), outline=INK); d.point((a + 26, b - 12), fill=(120, 220, 160))
            elif art == "tablett":
                d.rectangle([a + 6, b - 18, c - 6, e - 4], fill=STAHL, outline=INK)
                for v in range(b - 14, e - 8, 5): d.rectangle([a + 8, v, c - 8, v + 2], fill=[(150, 104, 62), (190, 150, 100), (120, 84, 56)][(v // 5) % 3])
                for q in (a + 9, c - 9): d.ellipse([q - 3, e - 6, q + 3, e], fill=INK)
            else:
                d.rectangle([a + 4, b - 16, c - 4, e - 4], outline=STAHL3, width=2)
                for k, v in enumerate(range(b - 10, e - 6, 9)):
                    d.line([(a + 5, v + 6), (c - 5, v + 6)], fill=STAHL2, width=2)
                    for q in range(a + 7, c - 10, 9): d.rectangle([q, v - 1, q + 6, v + 5], fill=[(236, 200, 90), (200, 60, 50), (120, 170, 80), WEISS][(q + k) % 4], outline=INK)
                for q in (a + 7, c - 7): d.ellipse([q - 3, e - 6, q + 3, e], fill=INK)
        room.add(e - 2, draw)
    return item


# ====================== Toiletten ======================
KABINE = (176, 196, 190)


def kabine(zu=(), col=KABINE):
    """Toilettenkabinen nebeneinander an der Nordwand (w x 1): Schüssel, Trennwände bis ins Feld davor, Tür offen oder zu (zu = Nummern der geschlossenen).
    Stelle wc je Kabine auf dem Feld davor."""
    def item(room, x, y, w, h):
        b, e = y * T, (y + 2) * T - 6
        for i in range(w): room.spot("wc", (x + i + 0.5) * T, (y + 1.4) * T, "kabine")

        def hinten(d, im):
            for i in range(w):
                a = (x + i) * T
                d.rectangle([a + 10, b - 6, a + 22, b + 4], fill=WEISS, outline=INK); d.rectangle([a + 14, b - 9, a + 18, b - 6], fill=STAHL)
                d.ellipse([a + 8, b + 2, a + 24, b + 24], fill=WEISS, outline=INK); d.ellipse([a + 11, b + 6, a + 21, b + 20], fill=(214, 232, 238))
                d.rectangle([a + 26, b + 2, a + 29, b + 8], fill=WEISS, outline=(170, 170, 170))

        def vorn(d, im):
            for i in range(w + 1):
                a = (x + i) * T
                d.rectangle([a - 2, b - 16, a + 2, e], fill=col, outline=INK); d.line([(a - 1, b - 15), (a - 1, e - 1)], fill=lite(col, 26))
            for i in range(w):
                a = (x + i) * T
                d.rectangle([a + 2, e - 30, a + 4, e], fill=dark(col, 0.8)); d.rectangle([a + 28, e - 30, a + 30, e], fill=dark(col, 0.8))
                if i in zu:
                    d.rectangle([a + 4, e - 28, a + 28, e - 2], fill=lite(col, 12), outline=INK); d.ellipse([a + 22, e - 16, a + 26, e - 12], fill=(220, 70, 60), outline=INK)
                else:
                    d.polygon([(a + 4, e - 28), (a + 9, e - 40), (a + 9, e - 14), (a + 4, e - 2)], fill=lite(col, 12), outline=INK); d.ellipse([a + 23, e - 30, a + 27, e - 26], fill=(110, 200, 130), outline=INK)
        room.add(b + T, hinten); room.add(e + 1, vorn)
    return item


def sanitaer(art="urinal"):
    """urinal (je Feld eines, mit Schamwand), waschtisch (Becken je Feld, Seifenspender), kinderbecken (niedrig), wickeltisch (2 x 1),
    stuetz (barrierefreies WC mit Klappgriffen, 3 x 1), eimer, aufsteller (gelbes Warnschild „nass“ als Zeichen), kinderwc"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        if art == "urinal":
            for i in range(w): room.spot("wc", (x + i + 0.5) * T, (y + 0.9) * T, "urinal")
        elif art in ("waschtisch", "kinderbecken"):
            for i in range(w): room.spot("geraet", (x + i + 0.5) * T, (y + 0.5) * T, "waschbecken")
        elif art == "wickeltisch": room.spot("wickeltisch", m, (b + e) / 2)
        elif art == "stuetz": room.spot("wc", m, (y + 0.9) * T, "barrierefrei")
        elif art == "kinderwc": room.spot("wc", m, (y + 0.9) * T, "kinder")
        elif art == "eimer": room.spot("muelleimer", m, (b + e) / 2)

        def draw(d, im):
            if art == "urinal":
                for i in range(w):
                    q = a + i * T
                    d.rounded_rectangle([q + 9, b - 14, q + 23, b + 8], 5, fill=WEISS, outline=INK); d.ellipse([q + 11, b - 4, q + 21, b + 7], fill=(214, 232, 238), outline=(150, 170, 180)); d.rectangle([q + 14, b - 18, q + 18, b - 14], fill=STAHL)
                    if i: d.rectangle([q - 2, b - 18, q + 2, b + 12], fill=KABINE, outline=INK)
            elif art in ("waschtisch", "kinderbecken"):
                hgt = 8 if art == "kinderbecken" else 12
                room.shadow(a + 1, b + 6, c - 1, e - 6)
                box(d, a + 1, b + hgt + 2, c - 1, e - 8, hgt, (236, 232, 224) if art == "waschtisch" else (250, 214, 120), (190, 184, 170) if art == "waschtisch" else (220, 170, 70))
                for i in range(w):
                    q = a + i * T
                    d.ellipse([q + 7, b + 2, q + 25, b + 13], fill=WEISS, outline=INK); d.ellipse([q + 10, b + 4, q + 22, b + 11], fill=(200, 226, 236))
                    d.rectangle([q + 15, b - 3, q + 17, b + 4], fill=STAHL, outline=STAHL3); d.rectangle([q + 26, b, q + 29, b + 6], fill=(90, 170, 220), outline=INK)
            elif art == "wickeltisch":
                room.shadow(a + 2, b + 8, c - 2, e - 4)
                box(d, a + 2, b + 14, c - 2, e - 4, 12, WEISS, (214, 216, 220))
                d.rounded_rectangle([a + 6, b - 2, c - 20, b + 10], 4, fill=(250, 214, 160), outline=(190, 150, 100)); d.rounded_rectangle([a + 9, b, a + 20, b + 8], 3, fill=(255, 236, 200))
                for k in range(3): d.rectangle([c - 17, b + 6 - k * 3, c - 6, b + 8 - k * 3], fill=WEISS, outline=(170, 170, 170))
                d.rectangle([a + 2, b - 6, c - 2, b - 3], fill=(170, 210, 230), outline=INK)
            elif art == "stuetz":
                q = a + T
                d.rectangle([q + 9, b - 6, q + 23, b + 4], fill=WEISS, outline=INK); d.ellipse([q + 7, b + 2, q + 25, b + 26], fill=WEISS, outline=INK); d.ellipse([q + 10, b + 6, q + 22, b + 22], fill=(214, 232, 238))
                for u in (q - 3, q + 33):
                    d.line([(u, b - 8), (u, b + 22)], fill=(60, 110, 190), width=3); d.line([(u - 2, b + 22), (u + 2, b + 22)], fill=(60, 110, 190), width=3); d.rectangle([u - 3, b - 12, u + 3, b - 7], fill=STAHL, outline=INK)
                d.line([(c - 6, b - 16), (c - 6, b + 10)], fill=(220, 60, 50), width=2); d.ellipse([c - 9, b + 9, c - 3, b + 15], fill=(220, 60, 50), outline=INK)
                d.rectangle([a + 4, b - 10, a + 12, b + 2], fill=STAHL, outline=INK)
            elif art == "kinderwc":
                d.rectangle([a + 11, b - 2, a + 21, b + 5], fill=WEISS, outline=INK); d.ellipse([a + 10, b + 3, a + 22, b + 20], fill=(250, 214, 120), outline=INK); d.ellipse([a + 12, b + 6, a + 20, b + 17], fill=(214, 232, 238))
            elif art == "eimer":
                room.shadow(m - 7, e - 12, m + 7, e - 4, 1)
                d.rectangle([m - 7, b + 8, m + 7, e - 5], fill=STAHL2, outline=INK); d.ellipse([m - 7, b + 4, m + 7, b + 12], fill=STAHL, outline=INK); d.ellipse([m - 3, b + 6, m + 3, b + 10], fill=SCHWARZ)
            elif art == "aufsteller":
                room.shadow(m - 7, e - 9, m + 7, e - 3, 1)
                d.polygon([(m, b + 2), (m + 9, e - 4), (m - 9, e - 4)], fill=WARN, outline=INK); d.line([(m - 3, e - 9), (m, b + 12), (m + 3, e - 9)], fill=SCHWARZ)
        room.add(e - 4, draw)
    return item


def wendekreis():
    """Bodenmarke im barrierefreien WC: Wendekreis 150 cm (begehbar, walk=True)"""
    def item(room, x, y, w, h):
        cx, cy = (x + w / 2) * T, (y + h / 2) * T

        def draw(d, im):
            for i in range(0, 360, 30): d.arc([cx - 19, cy - 15, cx + 19, cy + 15], i, i + 18, fill=(90, 150, 210), width=2)
            figur(d, cx, cy, "rollstuhl", (90, 150, 210))
        room.add(y * T - 950, draw)
    return item


# ====================== Flughafen-Lounge ======================
def modell(welt):
    """Modell einer Welt unter einer Glashaube auf einem Sockel aus dem Material der Welt (w x 1, Mitte)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot("modell", m, (b + e) / 2, welt)
        sockel = {"maschinen": BACKSTEIN, "hafen": HOLZ2, "dschungel": (206, 176, 124), "polar": (170, 190, 208)}[welt]

        def draw(d, im):
            room.shadow(m - 22, e - 12, m + 22, e - 2)
            box(d, m - 22, b + 14, m + 22, e - 3, 14, lite(sockel, 30), sockel)
            v = b + 8
            if welt == "maschinen":
                d.rectangle([m - 14, v - 8, m + 2, v + 2], fill=KUPFER, outline=INK); d.rectangle([m - 12, v - 20, m - 8, v - 8], fill=BACKSTEIN, outline=INK)
                zahnrad(d, m + 9, v - 5, 8, MESSING, 9); d.line([(m - 2, v - 3), (m + 9, v - 5)], fill=GUSSEISEN, width=2)
                for k in range(2): d.ellipse([m - 14 + k * 3, v - 27 - k * 4, m - 6 + k * 4, v - 20 - k * 4], fill=(236, 230, 220))
            elif welt == "hafen":
                d.rectangle([m - 20, v - 2, m + 20, v + 3], fill=(70, 130, 180)); d.polygon([(m - 4, v - 1), (m - 2, v - 24), (m + 2, v - 24), (m + 4, v - 1)], fill=WEISS, outline=INK)
                d.rectangle([m - 3, v - 14, m + 3, v - 10], fill=(190, 50, 50)); d.rectangle([m - 4, v - 29, m + 4, v - 24], fill=(255, 236, 150), outline=INK)
                d.polygon([(m + 8, v - 1), (m + 19, v - 1), (m + 17, v + 3), (m + 10, v + 3)], fill=HOLZ, outline=INK); d.polygon([(m + 13, v - 1), (m + 13, v - 11), (m + 18, v - 3)], fill=WEISS, outline=INK)
            elif welt == "dschungel":
                for k in range(4): d.rectangle([m - 16 + k * 4, v - 2 - k * 6, m + 16 - k * 4, v + 3 - k * 6], fill=(226, 190, 126) if k % 2 else (210, 174, 110), outline=(150, 118, 70))
                for u in (m - 19, m + 19): d.line([(u, v + 2), (u, v - 9)], fill=P.TRUNK1, width=2); d.ellipse([u - 5, v - 15, u + 5, v - 7], fill=P.V2, outline=P.V4)
            else:
                d.polygon([(m - 20, v + 3), (m - 12, v - 14), (m - 2, v - 6), (m + 6, v - 20), (m + 20, v + 3)], fill=(226, 240, 250), outline=(140, 170, 200))
                d.arc([m - 18, v - 30, m + 18, v - 8], 200, 340, fill=(90, 230, 160), width=2); d.arc([m - 14, v - 28, m + 20, v - 10], 210, 330, fill=(170, 120, 230), width=2)
        def beiwerk(d, im):
            if w < 3: return
            u, v, o = a + 12, e - 4, c - 12
            if welt == "maschinen":
                d.rectangle([u - 3, b - 12, u + 3, v], fill=KUPFER, outline=INK); d.ellipse([u - 7, b - 16, u + 7, b - 4], outline=(200, 50, 46), width=2); d.line([(u - 6, b - 10), (u + 6, b - 10)], fill=(200, 50, 46))
                zahnrad(d, o, v - 9, 8, GUSSEISEN, 8); zahnrad(d, o - 6, v - 20, 5, MESSING, 6, False)
            elif welt == "hafen":
                d.line([(u, v), (u, b - 14)], fill=GUSSEISEN, width=2); d.rectangle([u - 4, b - 14, u + 4, b - 2], fill=(255, 220, 130), outline=INK); d.polygon([(u - 5, b - 14), (u, b - 20), (u + 5, b - 14)], fill=GUSSEISEN)
                for rr in (9, 6, 3): d.ellipse([o - rr, v - 8 - rr * 0.6, o + rr, v - 8 + rr * 0.6], outline=(206, 186, 140), width=2)
                d.rectangle([o - 5, b - 8, o + 5, b + 6], fill=HOLZ2, outline=INK); d.line([(o - 5, b - 3), (o + 5, b - 3)], fill=GUSSEISEN)
            elif welt == "dschungel":
                for q in (u, o):
                    d.rectangle([q - 2, b - 6, q + 2, v], fill=(150, 124, 84), outline=INK); d.polygon([(q - 5, b - 6), (q + 5, b - 6), (q + 3, b - 12), (q - 3, b - 12)], fill=(90, 70, 50), outline=INK)
                    d.polygon([(q - 4, b - 12), (q, b - 24), (q + 4, b - 12)], fill=GLUT); d.polygon([(q - 2, b - 12), (q, b - 19), (q + 2, b - 12)], fill=(255, 220, 110))
                    for t in (-1, 1): d.arc([q + t * 3 - 7, v - 12, q + t * 3 + 7, v + 2], 180, 300, fill=P.V2, width=2)
            else:
                for t in (-7, 0, 7): d.line([(u + t, v), (u, b - 8)], fill=STAHL3, width=2)
                d.rectangle([u - 5, b - 16, u + 5, b - 8], fill=(60, 70, 84), outline=INK); d.rectangle([u - 3, b - 14, u + 1, b - 10], fill=(120, 220, 200))
                d.ellipse([o - 8, v - 12, o + 8, v - 2], fill=(236, 232, 224), outline=(170, 164, 150)); d.rounded_rectangle([o - 4, b - 14, o + 4, b - 2], 2, fill=(150, 210, 250), outline=INK)
        room.add(e - 2, beiwerk)
        if w >= 3 and welt in ("hafen", "dschungel", "polar"): room.lamp(a + 12, b, 34, 0.7); room.lamp(c - 12, b, 34, 0.7)
        room.add(e - 3, draw)
        room.top(lambda d, im: (d.rounded_rectangle([m - 21, b - 26, m + 21, b + 13], 6, fill=(220, 240, 250, 46), outline=(190, 220, 236, 200)), d.line([(m - 15, b - 18), (m - 9, b - 22)], fill=(255, 255, 255, 220))))
        room.lamp(m, b + 6, 52, 0.9)
    return item


def parkmodell():
    """Großes Modell des ganzen Parks auf einem Tisch: vier Welten als Farbflächen, Wege, Leuchtturm, Pyramide, Halle"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 2, (x + w) * T - 2, (y + h) * T - 6
        room.spot("modell", (a + c) / 2, (b + e) / 2, "park")
        for i in range(w): room.spot("ansehen", (x + i + 0.5) * T, (y + h + 0.5) * T); room.spot("ansehen", (x + i + 0.5) * T, (y - 0.5) * T)

        def draw(d, im):
            room.shadow(a, b + 6, c, e + 4)
            box(d, a, b + 4, c, e + 4, 12, (60, 50, 44), (90, 66, 48))
            u0, v0, u1, v1 = a + 4, b - 6, c - 4, e - 10; ww, hh = u1 - u0, v1 - v0
            d.rectangle([u0, v0, u1, v1], fill=(120, 170, 110), outline=INK)
            d.polygon([(u0, v1), (u0, v0 + hh * 0.55), (u0 + ww * 0.3, v0 + hh * 0.5), (u0 + ww * 0.55, v0 + hh * 0.62), (u0 + ww * 0.6, v1)], fill=lite(BACKSTEIN, 40))
            d.polygon([(u0, v0), (u0, v0 + hh * 0.55), (u0 + ww * 0.3, v0 + hh * 0.5), (u0 + ww * 0.4, v0)], fill=(110, 160, 210))
            d.polygon([(u0 + ww * 0.4, v0), (u0 + ww * 0.3, v0 + hh * 0.5), (u0 + ww * 0.55, v0 + hh * 0.62), (u0 + ww * 0.78, v0 + hh * 0.42), (u0 + ww * 0.82, v0)], fill=(80, 150, 90))
            d.polygon([(u0 + ww * 0.82, v0), (u0 + ww * 0.78, v0 + hh * 0.42), (u0 + ww * 0.55, v0 + hh * 0.62), (u0 + ww * 0.6, v1), (u1, v1), (u1, v0)], fill=(230, 240, 250))
            d.line([(u0 + ww * 0.42, v1), (u0 + ww * 0.4, v0 + hh * 0.6), (u0 + ww * 0.25, v0 + hh * 0.36), (u0 + ww * 0.55, v0 + hh * 0.22), (u0 + ww * 0.74, v0 + hh * 0.5), (u0 + ww * 0.5, v0 + hh * 0.66)], fill=(240, 226, 190), width=2)
            q, v = u0 + ww * 0.2, v0 + hh * 0.3
            d.rectangle([q - 1, v - 12, q + 1, v], fill=WEISS, outline=INK); d.rectangle([q - 2, v - 15, q + 2, v - 12], fill=(255, 236, 150))
            q, v = u0 + ww * 0.62, v0 + hh * 0.26
            d.polygon([(q - 8, v + 4), (q, v - 8), (q + 8, v + 4)], fill=(226, 190, 126), outline=(150, 118, 70))
            q, v = u0 + ww * 0.82, v0 + hh * 0.66
            d.rounded_rectangle([q - 10, v - 6, q + 10, v + 5], 3, fill=(200, 220, 236), outline=(130, 160, 190)); d.arc([q - 8, v - 12, q + 8, v], 200, 340, fill=(90, 230, 160), width=2)
            q, v = u0 + ww * 0.22, v0 + hh * 0.78
            d.rectangle([q - 7, v - 4, q + 7, v + 4], fill=BACKSTEIN, outline=INK); d.rectangle([q + 3, v - 10, q + 5, v - 4], fill=(92, 46, 38)); zahnrad(d, q + 14, v, 4, MESSING, 6, False)
            d.rectangle([u0 + ww * 0.4, v1 - 3, u0 + ww * 0.44, v1], fill=GUSSEISEN)
        room.add(e + 4, draw)
        room.top(lambda d, im: d.rectangle([a + 3, b - 9, c - 3, e - 9], outline=(200, 226, 240, 170)))
        room.lamp((a + c) / 2, (b + e) / 2, (c - a) * 0.6, 1.0)
    return item


def lounge(art="band"):
    """band (Gepäckband mit Waage und Koffer, w x 1), absperrung (Pfosten mit Gurt), couchtisch, wegweiser (Stele mit Buspiktogramm)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        if art == "band": room.spot("geraet", m, (b + e) / 2, "gepaeckwaage")
        elif art == "wegweiser": room.spot("geraet", m, (b + e) / 2, "wegweiser")

        def draw(d, im):
            if art == "band":
                room.shadow(a + 2, b + 8, c - 2, e - 2)
                box(d, a + 2, b + 14, c - 2, e - 3, 10, (60, 62, 70), (40, 42, 48))
                for q in range(a + 6, c - 4, 6): d.line([(q, b + 5), (q, e - 14)], fill=(90, 94, 102))
                d.rounded_rectangle([a + 8, b - 4, a + 26, b + 12], 3, fill=(200, 60, 50), outline=INK); d.rectangle([a + 14, b - 7, a + 20, b - 4], outline=INK); d.line([(a + 11, b + 4), (a + 23, b + 4)], fill=dark((200, 60, 50), 0.7))
                d.rectangle([c - 14, b - 8, c - 4, b + 2], fill=SCHWARZ, outline=INK); d.rectangle([c - 12, b - 6, c - 6, b - 2], fill=(120, 220, 160))
            elif art == "absperrung":
                n = max(2, w + 1) if w >= h else max(2, h + 1)
                pts = [(a + 5 + i * (c - a - 10) / (n - 1), (b + e) / 2 + 4) if w >= h else (m, b + 6 + i * (e - b - 12) / (n - 1)) for i in range(n)]
                d.line(pts, fill=(150, 40, 50), width=3)
                for u, v in pts:
                    room.shadow(u - 4, v + 2, u + 4, v + 7, 1)
                    d.rectangle([u - 1, v - 16, u + 1, v + 4], fill=MESSING, outline=dark(MESSING, 0.6)); d.ellipse([u - 4, v + 2, u + 4, v + 7], fill=MESSING, outline=INK); d.ellipse([u - 2, v - 19, u + 2, v - 15], fill=lite(MESSING, 40), outline=INK)
            elif art == "couchtisch":
                room.shadow(m - 11, b + 12, m + 11, b + 26, 1)
                d.ellipse([m - 12, b + 8, m + 12, b + 24], fill=(120, 84, 56), outline=INK); d.ellipse([m - 9, b + 10, m + 3, b + 18], fill=lite((120, 84, 56), 24))
                d.rectangle([m - 6, b + 12, m + 1, b + 17], fill=[(60, 110, 170), (200, 80, 60), (236, 200, 90)][(x + y) % 3], outline=INK); d.ellipse([m + 3, b + 12, m + 8, b + 17], fill=WEISS, outline=(150, 150, 150))
            else:
                room.shadow(m - 8, e - 8, m + 8, e - 2)
                d.rectangle([m - 9, b - 22, m + 9, e - 3], fill=(40, 60, 96), outline=INK); d.rectangle([m - 7, b - 19, m + 7, b - 3], fill=(60, 130, 200))
                figur(d, m, b - 11, "bus", WEISS); d.polygon([(m - 5, b + 6), (m + 1, b + 6), (m + 1, b + 3), (m + 6, b + 8), (m + 1, b + 13), (m + 1, b + 10), (m - 5, b + 10)], fill=WARN)
        room.add(e - 2, draw)
    return item


def bodenmarke(art="streifen", col=WARN):
    """Bodenmarkierung (begehbar, walk=True): streifen (gelb-schwarze Kante unten), rahmen (gelber Stellplatzrahmen), schraffur, linie (Leitstreifen quer),
    teppichlaeufer"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T - 1, (y + h) * T - 1

        def draw(d, im):
            if art == "streifen":
                d.rectangle([a, e - 6, c, e], fill=col)
                for q in range(a, c, 10): d.polygon([(q, e - 6), (q + 5, e - 6), (q + 1, e), (q - 4, e)], fill=SCHWARZ)
            elif art == "rahmen": d.rectangle([a + 2, b + 2, c - 2, e - 2], outline=col, width=2)
            elif art == "schraffur":
                d.rectangle([a + 1, b + 1, c - 1, e - 1], outline=col, width=2)
                for q in range(a - (e - b), c, 12):
                    u0, u1 = max(a + 2, q), min(c - 2, q + (e - b) - 4)
                    if u1 > u0: d.line([(u0, b + 2 + u0 - q), (u1, b + 2 + u1 - q)], fill=col, width=2)          # Anfang und Ende bleiben im Rahmen
            elif art == "linie": d.rectangle([a, (b + e) / 2 - 2, c, (b + e) / 2 + 2], fill=col)
            elif art == "linie-ns": d.rectangle([(a + c) / 2 - 2, b, (a + c) / 2 + 2, e], fill=col)
        room.add(b - 990, draw)
    return item
