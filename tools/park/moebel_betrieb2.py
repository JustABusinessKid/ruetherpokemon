"""Möbel und Wandschmuck für die Betriebsräume des Parks „Imaginelane“, Teil 2: Zentralwerkstatt, Anlieferung, Energiezentrale, Wäscherei mit
Kostümfundus, Sanität und Parkfeuerwehr, Dach der Verwaltung. Aufbau wie tools/ibiza/infurn.py (siehe moebel_betrieb.py)."""
import math
import noise as N, pal as P
from inroom import T, dark, lite
from infurn import INK, box, rng_of
from moebel_betrieb import (BACKSTEIN, GUSSEISEN, MESSING, KUPFER, PATINA, GLUT, STAHL, STAHL2, STAHL3, WARN, SCHWARZ, WEISS, HOLZ, HOLZ2,
                            zahnrad, nieten, figur)

ROT, GRUEN, BLAU = (200, 44, 40), (60, 130, 84), (60, 104, 170)


# ====================== Wandschmuck ======================
def werkzeugwand(art="holz"):
    """Lochwand mit Werkzeug: holz (Sägen, Hobel, Winkel), metall (Schlüssel, Zangen, Feilen), farbe (Pinsel, Rollen), teile (Ersatzköpfe und Hände der Figuren)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 6, px + pw - 3, py + ph - (12 if ph > T else 5)
        grund = {"holz": (214, 184, 136), "metall": (150, 160, 172), "farbe": (236, 232, 222), "teile": (60, 66, 78)}[art]
        d.rectangle([a, b, c, e], fill=grund, outline=INK)
        for q in range(int(a) + 4, int(c) - 2, 6):
            for v in range(int(b) + 4, int(e) - 2, 6): d.point((q, v), fill=dark(grund, 0.78))
        r = rng_of(px, py, 5); n = max(2, int((c - a) / 13))
        for i in range(n):
            u = a + 7 + i * (c - a - 14) / max(1, n - 1); v = b + 6 + (i % 2) * (e - b - 26) * 0.5
            k = (i + int(px / T)) % 4
            if art == "holz":
                if k == 0: d.polygon([(u - 5, v), (u + 6, v + 2), (u + 6, v + 8), (u - 5, v + 5)], fill=STAHL, outline=INK); d.rectangle([u - 8, v, u - 4, v + 6], fill=HOLZ2, outline=INK)
                elif k == 1: d.rectangle([u - 1, v, u + 1, v + 14], fill=HOLZ2); d.rectangle([u - 5, v - 2, u + 5, v + 3], fill=STAHL3, outline=INK)
                elif k == 2: d.line([(u - 5, v), (u - 5, v + 12), (u + 5, v + 12)], fill=STAHL3, width=2)
                else: d.rectangle([u - 6, v + 2, u + 6, v + 8], fill=HOLZ, outline=INK); d.rectangle([u - 2, v - 1, u + 2, v + 3], fill=HOLZ2, outline=INK)
            elif art == "metall":
                if k == 0: d.line([(u, v), (u, v + 14)], fill=STAHL, width=2); d.arc([u - 4, v - 5, u + 4, v + 3], 200, 520, fill=STAHL, width=2)
                elif k == 1: d.line([(u - 3, v), (u + 1, v + 9)], fill=STAHL3, width=2); d.line([(u + 3, v), (u - 1, v + 9)], fill=STAHL3, width=2); d.line([(u - 1, v + 9), (u - 3, v + 15)], fill=ROT, width=2); d.line([(u + 1, v + 9), (u + 3, v + 15)], fill=ROT, width=2)
                elif k == 2: d.rectangle([u - 1, v, u + 1, v + 10], fill=STAHL3); d.rectangle([u - 2, v + 10, u + 2, v + 15], fill=HOLZ2, outline=INK)
                else: d.rectangle([u - 5, v, u + 5, v + 4], fill=STAHL3, outline=INK); d.rectangle([u - 1, v + 4, u + 1, v + 15], fill=HOLZ2)
            elif art == "farbe":
                col = [BACKSTEIN, (40, 70, 120), (60, 124, 74), (120, 200, 230)][k]
                if i % 2: d.rectangle([u - 1, v + 6, u + 1, v + 15], fill=HOLZ2); d.rectangle([u - 3, v, u + 3, v + 6], fill=col, outline=INK)
                else: d.rounded_rectangle([u - 6, v, u + 6, v + 5], 2, fill=col, outline=INK); d.line([(u + 6, v + 2), (u + 8, v + 2), (u + 8, v + 9), (u, v + 9), (u, v + 15)], fill=STAHL3)
            else:
                haut = [(236, 204, 176), (206, 160, 120), (120, 130, 144), (236, 204, 176)][k]
                if i % 3 == 2: d.rectangle([u - 3, v + 2, u + 3, v + 10], fill=haut, outline=INK); [d.line([(u - 3 + q * 2, v - 3), (u - 3 + q * 2, v + 2)], fill=haut, width=2) for q in range(4)]
                else:
                    d.ellipse([u - 5, v, u + 5, v + 12], fill=haut, outline=INK); d.point((u - 2, v + 5), fill=WEISS); d.point((u + 2, v + 5), fill=WEISS)
                    if k == 2: d.line([(u, v + 1), (u, v + 11)], fill=SCHWARZ); zahnrad(d, u + 2, v + 8, 2, MESSING, 5, False)
        d.rectangle([a, e - 3, c, e], fill=dark(grund, 0.7))
    return deco


def schaltschrank(art="feld"):
    """Schaltanlage: je Feld ein Schrank mit Zeigerinstrumenten, Meldeleuchten, Hebel und Warnzeichen. art 'mosaik' = Blindschaltbild der Leitwarte"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 2, py + 5, px + pw - 2, py + ph - 4
        if art == "mosaik":
            d.rectangle([a, b, c, e - 10], fill=(34, 44, 40), outline=INK)
            v = (b + e - 10) / 2
            d.line([(a + 5, v), (c - 5, v)], fill=(250, 200, 70), width=2)
            for i, q in enumerate(range(int(a) + 10, int(c) - 8, 12)):
                d.line([(q, v), (q, v + (10 if i % 2 else -10))], fill=(110, 230, 150) if i % 5 else ROT, width=2); d.rectangle([q - 2, v + (10 if i % 2 else -14), q + 2, v + (14 if i % 2 else -10)], fill=(110, 230, 150) if i % 5 else ROT)
            return
        col = (150, 164, 150)
        for i, q in enumerate(range(int(a), int(c) - 20, 30)):
            d.rectangle([q, b, q + 28, e], fill=col, outline=INK); d.rectangle([q + 2, b + 2, q + 26, e - 2], outline=dark(col, 0.78))
            for k in range(2): d.ellipse([q + 4 + k * 11, b + 5, q + 13 + k * 11, b + 14], fill=WEISS, outline=INK); d.line([(q + 8.5 + k * 11, b + 9.5), (q + 11 + k * 11, b + 6 + (i + k) % 3)], fill=ROT)
            for k, lc in enumerate(((110, 230, 150), (110, 230, 150), (250, 200, 70), ROT)): d.ellipse([q + 4 + k * 6, b + 17, q + 8 + k * 6, b + 21], fill=lc if (i + k) % 4 else dark(lc, 0.5), outline=INK)
            if ph > T:
                d.rectangle([q + 20, b + 26, q + 23, b + 38], fill=SCHWARZ); d.polygon([(q + 5, b + 40), (q + 11, b + 28), (q + 17, b + 40)], fill=WARN, outline=INK); d.line([(q + 11, b + 32), (q + 10, b + 36), (q + 12, b + 36), (q + 11, b + 39)], fill=SCHWARZ)
                for v in range(int(e) - 12, int(e) - 3, 3): d.line([(q + 5, v), (q + 23, v)], fill=dark(col, 0.7))
        room.lamp((a + c) / 2, py + ph + 8, 50, 0.4)
    return deco


def rohre(art="kupfer"):
    """Rohrleitungen an der Wand mit Flanschen und Handrad; art 'kabel' = Kabelbündel auf Pritsche"""
    def deco(room, d, im, px, py, pw, ph):
        a, c = px, px + pw; v = py + (ph * 0.3 if ph > T else 8)
        for k, col in enumerate((KUPFER, PATINA, STAHL2) if art == "kupfer" else ((40, 44, 52), (200, 60, 50), (60, 110, 190))):
            yy = v + k * (9 if art == "kupfer" else 4); hh = 5 if art == "kupfer" else 2
            d.rectangle([a, yy, c, yy + hh], fill=col, outline=INK if art == "kupfer" else None)
            if art == "kupfer":
                d.line([(a, yy + 1), (c, yy + 1)], fill=lite(col, 40))
                for q in range(int(a) + 12 + k * 9, int(c), 42): d.rectangle([q, yy - 2, q + 3, yy + hh + 2], fill=dark(col, 0.7), outline=INK)
        if art == "kupfer":
            q = (a + c) / 2; d.ellipse([q - 6, v - 8, q + 6, v + 4], outline=ROT, width=2); d.line([(q - 5, v - 2), (q + 5, v - 2)], fill=ROT); d.line([(q, v - 7), (q, v + 3)], fill=ROT)
        else: d.rectangle([a, v + 13, c, v + 15], fill=STAHL3)
    return deco


def wache(art="kleidung"):
    """Feuerwache und Sanität an der Wand: kleidung (Haken mit Jacken, Helmen, Stiefeln), schlauch (gerollte Schläuche), atem (Atemschutzflaschen),
    alarm (Meldetafel mit Leuchten), arznei (Medizinschrank mit Glastüren), hut (Hutregal des Kostümfundus)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 6, px + pw - 3, py + ph - 5
        if art == "kleidung":
            d.rectangle([a, b + 2, c, b + 5], fill=STAHL3, outline=INK)
            for i, q in enumerate(range(int(a) + 9, int(c) - 6, 16)):
                d.pieslice([q - 6, b - 4, q + 6, b + 10], 180, 360, fill=(240, 220, 60) if i % 2 else (236, 236, 230), outline=INK); d.rectangle([q - 7, b + 2, q + 7, b + 4], fill=(240, 220, 60) if i % 2 else (236, 236, 230), outline=INK)
                if ph > T:
                    d.polygon([(q - 7, b + 12), (q + 7, b + 12), (q + 8, b + 36), (q - 8, b + 36)], fill=(40, 50, 76), outline=INK)
                    for v in (b + 20, b + 31): d.rectangle([q - 7, v, q + 7, v + 2], fill=(240, 230, 90)); d.line([(q - 7, v + 1), (q + 7, v + 1)], fill=(200, 204, 210))
                    d.rectangle([q - 6, e - 12, q - 1, e], fill=SCHWARZ); d.rectangle([q + 1, e - 12, q + 6, e], fill=SCHWARZ)
        elif art == "schlauch":
            d.rectangle([a, b, c, e], fill=(120, 44, 40), outline=INK)
            rows = max(1, int((e - b) / 20))
            for j in range(rows):
                for q in range(int(a) + 12, int(c) - 8, 20):
                    v = b + 11 + j * (e - b - 4) / rows
                    for rr in (9, 6, 3): d.ellipse([q - rr, v - rr * 0.9, q + rr, v + rr * 0.9], fill=(240, 236, 224) if rr % 2 else (214, 206, 190), outline=(150, 140, 120))
                    d.rectangle([q - 2, v - 1, q + 2, v + 2], fill=STAHL3)
        elif art == "atem":
            d.rectangle([a, e - 8, c, e - 5], fill=STAHL3, outline=INK)
            for q in range(int(a) + 4, int(c) - 8, 10): d.rounded_rectangle([q, b + (10 if ph > T else 2), q + 7, e - 6], 3, fill=(240, 210, 60), outline=INK); d.rectangle([q + 2, b + (6 if ph > T else 0), q + 5, b + (10 if ph > T else 2)], fill=STAHL3)
        elif art == "alarm":
            d.rectangle([a, b, c, e - (12 if ph > T else 2)], fill=(30, 34, 42), outline=INK)
            for j, v in enumerate(range(int(b) + 4, int(e) - (18 if ph > T else 7), 6)):
                for i, q in enumerate(range(int(a) + 4, int(c) - 5, 7)): d.ellipse([q, v, q + 3, v + 3], fill=[(110, 230, 150), (110, 230, 150), (250, 200, 70), (60, 70, 84)][int(N.hash2(i + int(px), j, 51) * 4)])
            d.ellipse([c - 9, b - 4, c - 1, b + 4], fill=ROT, outline=INK)
        elif art == "arznei":
            d.rectangle([a, b, c, e - (10 if ph > T else 0)], fill=WEISS, outline=INK); m = (a + c) / 2
            d.rectangle([a + 2, b + 2, m - 1, e - (12 if ph > T else 2)], fill=(206, 232, 240), outline=(150, 170, 180)); d.rectangle([m + 1, b + 2, c - 2, e - (12 if ph > T else 2)], fill=(206, 232, 240), outline=(150, 170, 180))
            for v in range(int(b) + 11, int(e) - 12, 9):
                d.line([(a + 3, v), (c - 3, v)], fill=(150, 170, 180))
                for q in range(int(a) + 4, int(c) - 5, 5): d.rectangle([q, v - 5, q + 2, v - 1], fill=[WEISS, (150, 90, 60), (90, 150, 200), (250, 220, 120)][int(N.hash2(q, v, 52) * 4)], outline=(150, 150, 150))
            d.rectangle([m - 2, b - 5, m + 2, b + 1], fill=(40, 150, 90)); d.rectangle([m - 4, b - 3, m + 4, b - 1], fill=(40, 150, 90))
        else:
            d.rectangle([a, b, c, e], fill=HOLZ2, outline=INK)
            rows = max(1, int((e - b) / 17))
            for j in range(rows):
                v = b + (j + 1) * (e - b) / rows - 2; d.line([(a + 1, v), (c - 1, v)], fill=lite(HOLZ2, 46), width=2)
                for i, q in enumerate(range(int(a) + 9, int(c) - 6, 16)):
                    k = (i + j * 2) % 4
                    if k == 0: d.ellipse([q - 7, v - 6, q + 7, v - 1], fill=(120, 110, 96), outline=INK); d.rectangle([q - 5, v - 9, q + 3, v - 5], fill=(120, 110, 96), outline=INK)
                    elif k == 1: d.pieslice([q - 5, v - 12, q + 5, v + 2], 180, 360, fill=(40, 60, 100), outline=INK); d.ellipse([q - 2, v - 14, q + 2, v - 10], fill=WEISS)
                    elif k == 2: d.ellipse([q - 8, v - 5, q + 8, v - 1], fill=(206, 184, 136), outline=INK); d.pieslice([q - 4, v - 11, q + 4, v + 1], 180, 360, fill=(206, 184, 136), outline=INK)
                    else: d.rounded_rectangle([q - 6, v - 10, q + 6, v - 1], 3, fill=(96, 70, 50), outline=INK); d.rectangle([q - 7, v - 6, q - 5, v - 1], fill=(150, 120, 90)); d.rectangle([q + 5, v - 6, q + 7, v - 1], fill=(150, 120, 90))
    return deco


# ====================== Zentralwerkstatt ======================
def werkbank(art="holz", rolle=None):
    """Werkbank (w x 1) mit Schraubstock und dem Werkzeug des Gewerks: holz, metall, farbe, elektronik"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T + 2, (x + w) * T - 1, (y + h) * T - 3
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "werkbank-" + art)
        if rolle: room.spot("personal", (a + c) / 2, e + 12, rolle)

        def draw(d, im):
            room.shadow(a, b + 4, c, e + 2)
            top = {"holz": (214, 176, 120), "metall": STAHL2, "farbe": (226, 220, 206), "elektronik": (236, 236, 230)}[art]
            box(d, a, b + 13, c, e, 13, top, dark(HOLZ2, 0.9) if art != "metall" else STAHL3)
            for q in range(a + 10, c - 4, T): d.rectangle([q, e - 9, q + 10, e - 3], outline=dark(HOLZ2, 0.6))
            d.rectangle([a + 3, b + 2, a + 10, b + 9], fill=GUSSEISEN, outline=INK); d.rectangle([a + 1, b + 4, a + 12, b + 6], fill=STAHL3); d.line([(a + 6, b + 9), (a + 6, b + 14)], fill=STAHL3, width=2)
            if art == "holz":
                d.rectangle([a + 18, b + 4, c - 8, b + 8], fill=(236, 204, 150), outline=dark(HOLZ, 0.7)); d.rectangle([c - 20, b, c - 10, b + 5], fill=HOLZ2, outline=INK); d.rectangle([c - 17, b - 3, c - 14, b], fill=HOLZ2, outline=INK)
                for k in range(5): d.arc([a + 14 + k * 9, e + 2 + (k % 2) * 3, a + 20 + k * 9, e + 8 + (k % 2) * 3], 0, 250, fill=(236, 204, 150))
            elif art == "metall":
                d.ellipse([c - 16, b - 2, c - 6, b + 8], fill=STAHL3, outline=INK); d.ellipse([c - 28, b - 2, c - 18, b + 8], fill=(150, 104, 62), outline=INK); d.rectangle([c - 20, b + 1, c - 14, b + 6], fill=BLAU, outline=INK)
                d.rectangle([a + 18, b + 5, a + 40, b + 7], fill=KUPFER); d.rectangle([a + 22, b + 1, a + 36, b + 3], fill=STAHL)
            elif art == "farbe":
                for k, col in enumerate((BACKSTEIN, (40, 70, 120), (60, 124, 74), (140, 210, 236), MESSING)):
                    q = a + 16 + k * 10
                    if q < c - 10: d.ellipse([q, b + 1, q + 8, b + 8], fill=col, outline=INK); d.ellipse([q + 2, b + 2, q + 6, b + 5], fill=lite(col, 50))
                d.rectangle([c - 9, b - 4, c - 5, b + 6], fill=STAHL, outline=INK); d.line([(c - 8, b - 8), (c - 8, b - 4)], fill=HOLZ2); d.line([(c - 6, b - 9), (c - 6, b - 4)], fill=HOLZ2)
            else:
                d.rectangle([a + 16, b + 2, a + 30, b + 9], fill=(40, 120, 70), outline=INK)
                for k in range(3): d.point((a + 19 + k * 4, b + 5), fill=MESSING); d.rectangle([a + 18 + k * 4, b + 7, a + 20 + k * 4, b + 8], fill=SCHWARZ)
                d.rectangle([c - 20, b - 6, c - 4, b + 6], fill=(60, 64, 72), outline=INK); d.rectangle([c - 18, b - 4, c - 10, b + 2], fill=(20, 40, 30))
                d.line([(c - 18, b - 1), (c - 16, b - 3), (c - 14, b + 1), (c - 12, b - 2), (c - 10, b - 1)], fill=(110, 240, 150))
                d.line([(a + 34, b + 8), (a + 38, b - 6), (a + 44, b - 8)], fill=STAHL3, width=2); d.ellipse([a + 41, b - 12, a + 49, b - 5], fill=(255, 244, 190), outline=INK)
        room.add(e + 4, draw)
        if art == "elektronik": room.lamp(a + 44, b + 10, 40, 0.8)
    return item


def maschine(art="kreissaege"):
    """kreissaege (2 x 2), bandsaege, bohrmaschine, amboss, schweissplatz (2 x 1), kompressor, werkzeugwagen"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m, n = (a + c) / 2, (b + e) / 2
        room.spot("geraet", m, n, art)

        def draw(d, im):
            room.shadow(a + 3, b + 10, c - 3, e - 2)
            if art == "kreissaege":
                box(d, a + 3, b + 14, c - 3, e - 3, 14, STAHL, (60, 110, 90))
                d.rectangle([a + 6, b + 6, c - 6, b + 9], fill=STAHL3, outline=INK); d.line([(m - 2, b + 2), (m - 2, e - 19)], fill=SCHWARZ)
                d.pieslice([m - 12, n - 20, m + 8, n], 180, 360, fill=(220, 224, 230), outline=INK)
                for k in range(7): d.point((m - 11 + k * 3, n - 12 - int(8 * math.sin(k * 0.5))), fill=SCHWARZ)
                d.rectangle([m + 8, b + 12, c - 8, e - 22], fill=(236, 204, 150), outline=dark(HOLZ, 0.7))
                d.ellipse([a + 2, e - 8, a + 16, e], fill=(236, 204, 150)); d.ellipse([a + 6, e - 11, a + 13, e - 5], fill=(226, 190, 136))
            elif art == "bandsaege":
                d.rectangle([a + 8, b - 24, a + 24, e - 3], fill=(60, 110, 90), outline=INK); d.ellipse([a + 10, b - 22, a + 22, b - 10], fill=dark((60, 110, 90), 0.8), outline=INK)
                d.rectangle([a + 4, b + 6, a + 28, b + 12], fill=STAHL, outline=INK); d.line([(a + 22, b - 10), (a + 22, b + 8)], fill=STAHL); d.rectangle([a + 12, e - 12, a + 20, e - 6], fill=WARN, outline=INK)
            elif art == "bohrmaschine":
                d.rectangle([a + 6, e - 9, a + 26, e - 3], fill=GUSSEISEN, outline=INK); d.rectangle([a + 13, b - 20, a + 18, e - 8], fill=STAHL2, outline=INK)
                d.rectangle([a + 5, b - 24, a + 26, b - 10], fill=BLAU, outline=INK); d.rectangle([a + 9, b - 10, a + 12, b - 2], fill=STAHL3); d.rectangle([a + 4, b + 2, a + 22, b + 6], fill=STAHL, outline=INK)
                for t in range(3): d.line([(a + 25, b - 17), (a + 25 + math.cos(t * 2.1) * 6, b - 17 + math.sin(t * 2.1) * 6)], fill=SCHWARZ)
            elif art == "amboss":
                d.rectangle([a + 8, b + 12, a + 24, e - 3], fill=(120, 84, 56), outline=INK); d.ellipse([a + 8, b + 8, a + 24, b + 16], fill=(150, 110, 74), outline=INK)
                d.polygon([(a + 4, b + 2), (a + 26, b + 2), (a + 30, b + 6), (a + 24, b + 6), (a + 22, b + 12), (a + 10, b + 12), (a + 8, b + 6), (a + 2, b + 5)], fill=GUSSEISEN, outline=INK); d.line([(a + 6, b + 3), (a + 24, b + 3)], fill=(110, 114, 120))
                d.rectangle([a + 18, b - 6, a + 26, b - 2], fill=STAHL3, outline=INK); d.line([(a + 22, b - 2), (a + 14, b + 2)], fill=HOLZ2, width=2)
            elif art == "schweissplatz":
                box(d, a + 2, b + 14, c - 20, e - 3, 12, STAHL2, STAHL3)
                d.rectangle([a + 8, b + 3, a + 30, b + 6], fill=GUSSEISEN); d.rectangle([a + 16, b - 2, a + 19, b + 6], fill=GUSSEISEN)
                for t in range(8): d.line([(a + 18, b + 2), (a + 18 + math.cos(t * 0.8) * (5 + t % 3 * 2), b + 2 + math.sin(t * 0.8) * (4 + t % 2 * 2))], fill=(255, 236, 150) if t % 2 else GLUT)
                d.ellipse([a + 16, b, a + 20, b + 4], fill=WEISS)
                for k, col in enumerate(((60, 104, 170), (190, 196, 204))): d.rounded_rectangle([c - 17 + k * 8, b - 16, c - 10 + k * 8, e - 4], 3, fill=col, outline=INK); d.rectangle([c - 15 + k * 8, b - 20, c - 12 + k * 8, b - 16], fill=STAHL3)
            elif art == "kompressor":
                d.rounded_rectangle([a + 3, b + 8, c - 3, e - 5], 7, fill=BLAU, outline=INK); d.line([(a + 7, b + 11), (c - 9, b + 11)], fill=lite(BLAU, 50)); d.rectangle([a + 8, b - 2, a + 20, b + 8], fill=SCHWARZ, outline=INK)
                d.ellipse([c - 12, b + 1, c - 5, b + 8], fill=WEISS, outline=INK); d.line([(c - 8, b + 4), (c - 6, b + 2)], fill=ROT)
                for q in (a + 7, c - 7): d.ellipse([q - 3, e - 7, q + 3, e - 1], fill=INK)
            elif art == "werkzeugwagen":
                d.rectangle([a + 5, b + 2, c - 5, e - 6], fill=ROT, outline=INK)
                for v in range(b + 6, e - 9, 6): d.rectangle([a + 7, v, c - 7, v + 4], outline=dark(ROT, 0.6)); d.rectangle([m - 4, v + 1, m + 4, v + 2], fill=STAHL)
                d.rectangle([a + 4, b - 3, c - 4, b + 3], fill=SCHWARZ, outline=INK); d.line([(a + 8, b - 1), (a + 14, b - 1)], fill=STAHL)
                for q in (a + 8, c - 8): d.ellipse([q - 3, e - 7, q + 3, e - 1], fill=INK)
        room.add(e - 2, draw)
        if art == "schweissplatz": room.lamp(a + 18, b + 8, 60, 1.0)
    return item


def lagerstueck(art="holz"):
    """holz (Bretterstapel), platten (Plattenwagen), stahl (Stangen- und Rohrlager), eimer (Farbeimer), trommel (Kabeltrommel), leiter"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot("regal" if art in ("holz", "platten", "stahl") else "geraet", m, (b + e) / 2, {"holz": "holz", "platten": "platten", "stahl": "stahl", "eimer": "farbeimer", "trommel": "kabeltrommel", "leiter": "leiter"}[art])

        def draw(d, im):
            room.shadow(a + 2, b + 10, c - 2, e - 2)
            if art == "holz":
                for k in range(5):
                    v = e - 6 - k * 5; col = [(226, 190, 136), (206, 166, 110), (236, 204, 150), (196, 150, 100), (214, 176, 120)][(k + x) % 5]
                    d.rectangle([a + 2 + (k % 2) * 3, v - 5, c - 3 - (k % 3) * 2, v], fill=col, outline=dark(col, 0.6))
                    for q in range(a + 8, c - 6, 11): d.line([(q, v - 4), (q + 4, v - 1)], fill=dark(col, 0.82))
            elif art == "platten":
                d.rectangle([a + 4, e - 8, c - 4, e - 4], fill=STAHL3, outline=INK)
                for k in range(4): d.polygon([(a + 6 + k * 5, e - 8), (a + 10 + k * 5, b - 16), (c - 12 + k * 3, b - 16), (c - 14 + k * 3, e - 8)], fill=[(226, 196, 150), (200, 170, 130), (236, 214, 170), (170, 130, 96)][k], outline=INK)
                for q in (a + 8, c - 8): d.ellipse([q - 3, e - 6, q + 3, e], fill=INK)
            elif art == "stahl":
                for q in (a + 5, c - 7): d.rectangle([q, b - 22, q + 2, e - 3], fill=BLAU, outline=INK)
                for k, v in enumerate(range(b - 16, e - 6, 10)):
                    d.rectangle([a + 3, v + 5, c - 3, v + 7], fill=(230, 120, 40), outline=INK)
                    for i in range(4): d.rectangle([a + 2, v - 1 + i, c - 2 - (i * 5 + k * 3) % 14, v + i], fill=[STAHL, STAHL2, KUPFER, STAHL3][(i + k) % 4])
            elif art == "eimer":
                for k, (u, v, col) in enumerate(((a + 9, b + 14, BACKSTEIN), (a + 22, b + 12, (40, 70, 120)), (a + 15, b + 22, (60, 124, 74)), (a + 26, b + 23, (140, 210, 236)))):
                    d.rectangle([u - 6, v - 6, u + 6, v + 4], fill=STAHL, outline=INK); d.ellipse([u - 6, v - 10, u + 6, v - 2], fill=col, outline=INK); d.arc([u - 6, v - 13, u + 6, v - 1], 190, 350, fill=STAHL3)
            elif art == "trommel":
                d.ellipse([a + 4, b + 2, c - 4, e - 2], fill=(190, 150, 100), outline=INK); d.ellipse([a + 9, b + 7, c - 9, e - 7], fill=SCHWARZ, outline=INK); d.ellipse([m - 4, (b + e) / 2 - 4, m + 4, (b + e) / 2 + 4], fill=(190, 150, 100), outline=INK)
            else:
                d.line([(a + 9, e - 3), (a + 13, b - 24)], fill=STAHL, width=3); d.line([(a + 23, e - 3), (a + 19, b - 24)], fill=STAHL, width=3)
                for v in range(b - 18, e - 6, 7): d.line([(a + 11, v), (a + 21, v)], fill=STAHL3, width=2)
        room.add(e - 2, draw)
    return item


def kulissenwand(welt="hafen"):
    """Flache Kulissenwand auf Böcken in der Malerei (w x 1): links fertig gemalt, rechts erst grundiert und vorgezeichnet"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 2, (y + h) * T - 3
        room.spot("kulissenteil", (a + c) / 2, (b + e) / 2, welt + "-wand")

        def draw(d, im):
            room.shadow(a, e - 8, c, e + 2)
            for q in (a + 6, c - 8): d.line([(q, e), (q + 3, b - 8)], fill=HOLZ2, width=2); d.line([(q + 8, e), (q + 3, b - 8)], fill=HOLZ2, width=2)
            m = a + (c - a) * 0.56
            d.rectangle([a, b - 30, c, e - 8], fill=(244, 240, 230), outline=INK)
            if welt == "hafen":
                d.rectangle([a + 1, b - 29, m, e - 9], fill=(150, 190, 220)); d.rectangle([a + 1, e - 20, m, e - 9], fill=(50, 90, 130))
                for q in range(a + 4, int(m) - 12, 14): d.rectangle([q, b - 16, q + 11, e - 20], fill=[(170, 80, 60), HOLZ, (90, 110, 130)][(q // 14) % 3], outline=INK); d.polygon([(q - 1, b - 16), (q + 5.5, b - 24), (q + 12, b - 16)], fill=(70, 50, 44))
            else:
                d.rectangle([a + 1, b - 29, m, e - 9], fill=BACKSTEIN)
                for v in range(b - 26, e - 10, 5): d.line([(a + 1, v), (m, v)], fill=dark(BACKSTEIN, 0.7))
                for q in range(a + 8, int(m) - 8, 16): d.rectangle([q, b - 20, q + 7, e - 16], fill=GLUT, outline=INK)
            for q in range(int(m) + 6, c - 4, 14): d.rectangle([q, b - 16, q + 11, e - 20], outline=(150, 150, 160)); d.line([(q - 1, b - 16), (q + 5.5, b - 24), (q + 12, b - 16)], fill=(150, 150, 160))
            d.line([(m, b - 29), (m, e - 9)], fill=(120, 120, 130))
        room.add(e + 2, draw)
    return item


def kulissenteil(welt):
    """Kulissenteil in Arbeit, eines je Welt (2 x 2): Zahnrad auf Böcken, Anker mit Steuerrad, Sandsteinkopf mit Zeichenplatte, Eiskristall mit Lichtband"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m, n = (a + c) / 2, (b + e) / 2
        room.spot("kulissenteil", m, n, welt)

        def draw(d, im):
            room.shadow(a + 4, n, c - 4, e - 2, 1)
            if welt == "maschinen":
                for q in (a + 8, c - 14): d.rectangle([q, e - 14, q + 6, e - 3], fill=HOLZ2, outline=INK)
                zahnrad(d, m, n - 4, 22, MESSING, 14); d.pieslice([m - 21, n - 25, m + 21, n + 17], 300, 80, fill=(150, 80, 50), outline=INK)
                zahnrad(d, m + 17, n + 13, 8, GUSSEISEN, 8)
            elif welt == "hafen":
                d.line([(m - 8, b + 2), (m - 8, e - 8)], fill=GUSSEISEN, width=4); d.ellipse([m - 13, b - 6, m - 3, b + 4], outline=GUSSEISEN, width=3)
                d.line([(m - 20, b + 12), (m + 4, b + 12)], fill=GUSSEISEN, width=3); d.arc([m - 26, n - 14, m + 10, e - 4], 20, 160, fill=GUSSEISEN, width=4)
                d.polygon([(m - 27, n + 2), (m - 20, n + 4), (m - 25, n + 10)], fill=GUSSEISEN); d.polygon([(m + 11, n + 2), (m + 4, n + 4), (m + 9, n + 10)], fill=GUSSEISEN)
                q, v = m + 14, n - 6
                d.ellipse([q - 12, v - 12, q + 12, v + 12], outline=HOLZ2, width=3); d.ellipse([q - 3, v - 3, q + 3, v + 3], fill=MESSING, outline=INK)
                for t in range(8): d.line([(q, v), (q + math.cos(t * math.pi / 4) * 15, v + math.sin(t * math.pi / 4) * 15)], fill=HOLZ2, width=2)
                d.ellipse([a + 4, e - 14, a + 20, e - 4], outline=(206, 190, 150), width=3)
            elif welt == "dschungel":
                st = (216, 188, 136)
                d.rounded_rectangle([m - 18, b - 10, m + 6, e - 6], 8, fill=st, outline=INK); d.rectangle([m - 20, e - 12, m + 8, e - 4], fill=dark(st, 0.86), outline=INK)
                d.rectangle([m - 18, b - 10, m + 6, b - 2], fill=dark(st, 0.8), outline=INK)
                for q in (m - 12, m - 2): d.rectangle([q, b + 6, q + 5, b + 9], fill=dark(st, 0.55))
                d.polygon([(m - 6, b + 10), (m - 9, b + 20), (m - 3, b + 20)], fill=dark(st, 0.8), outline=dark(st, 0.6)); d.line([(m - 12, b + 26), (m, b + 26)], fill=dark(st, 0.55), width=2)
                d.rectangle([m + 10, n - 8, c - 3, e - 5], fill=lite(st, 14), outline=INK)
                for v in range(int(n) - 4, e - 10, 7):
                    for q in range(int(m) + 13, c - 7, 6): d.rectangle([q, v, q + 3, v + 4], outline=(150, 120, 76))
                d.rectangle([a + 3, e - 10, a + 9, e - 6], fill=STAHL3); d.line([(a + 6, e - 10), (a + 12, e - 18)], fill=HOLZ2, width=2)
            else:
                d.rectangle([a + 6, e - 10, c - 6, e - 3], fill=HOLZ, outline=INK)
                for q, hh, ww in ((m - 16, 30, 12), (m - 4, 46, 14), (m + 10, 34, 12)):
                    d.polygon([(q, e - 10), (q + ww * 0.2, e - 10 - hh * 0.8), (q + ww * 0.5, e - 10 - hh), (q + ww * 0.85, e - 10 - hh * 0.7), (q + ww, e - 10)], fill=(214, 236, 250), outline=(120, 160, 200))
                    d.line([(q + ww * 0.5, e - 10 - hh), (q + ww * 0.45, e - 12)], fill=WEISS)
                d.line([(a + 8, e - 12), (c - 8, e - 12)], fill=(90, 230, 160), width=2); d.line([(a + 12, e - 14), (m, e - 14)], fill=(170, 120, 230))
        room.add(e - 2, draw)
        if welt == "polar": room.lamp(m, e - 8, 50, 0.7)
    return item


def animatronik(art="figur"):
    """figur (halb verkleidete Figur am Montagegestell, 2 x 2), pult (Steuerpult mit Reglern und Kurven, 2 x 1), wagen (Achterbahnwagen auf dem Bock, 2 x 1)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m, n = (a + c) / 2, (b + e) / 2
        room.spot({"figur": "animatronik", "pult": "geraet", "wagen": "geraet"}[art], m, n, *({"pult": ("steuerpult",), "wagen": ("bahnwagen",)}.get(art, ())))
        if art == "pult": room.spot("personal", m, e + 10, "animatronik")

        def draw(d, im):
            room.shadow(a + 4, e - 14, c - 4, e - 2)
            if art == "figur":
                d.rectangle([a + 6, e - 8, c - 6, e - 3], fill=STAHL3, outline=INK); d.line([(a + 10, e - 8), (a + 10, b - 18)], fill=STAHL2, width=3); d.line([(a + 10, b - 18), (m, b - 18)], fill=STAHL2, width=3)
                d.rectangle([m - 9, n - 12, m + 9, e - 10], outline=STAHL3, width=2)
                for v in range(int(n) - 8, e - 12, 6): d.line([(m - 8, v), (m + 8, v)], fill=STAHL3)
                zahnrad(d, m - 3, n, 6, MESSING, 8); zahnrad(d, m + 5, n + 8, 4, KUPFER, 6, False)
                d.polygon([(m, n - 12), (m + 9, n - 12), (m + 9, e - 10), (m, e - 10)], fill=(120, 60, 50), outline=INK)
                d.ellipse([m - 8, n - 30, m + 8, n - 12], fill=(236, 204, 176), outline=INK); d.pieslice([m - 8, n - 30, m + 8, n - 12], 90, 270, fill=STAHL2, outline=INK)
                d.ellipse([m - 5, n - 24, m - 1, n - 20], fill=(255, 90, 60), outline=INK); d.point((m + 4, n - 22), fill=INK); d.line([(m + 1, n - 16), (m + 5, n - 16)], fill=INK)
                d.line([(m + 9, n - 8), (m + 20, n - 18), (m + 24, n - 28)], fill=STAHL2, width=3); d.ellipse([m + 18, n - 20, m + 22, n - 16], fill=MESSING, outline=INK)
                d.polygon([(m + 21, n - 34), (m + 27, n - 32), (m + 26, n - 26), (m + 22, n - 27)], fill=(236, 204, 176), outline=INK)
                d.line([(m - 9, n - 6), (m - 18, n + 4)], fill=STAHL2, width=3)
                for k, col in enumerate((ROT, BLAU, WARN)): d.line([(m - 6 + k * 3, e - 10), (m - 12 + k * 2, e - 4), (c - 6, e - 4 - k * 2)], fill=col)
                d.rectangle([c - 12, e - 14, c - 3, e - 3], fill=(60, 64, 72), outline=INK); d.point((c - 9, e - 11), fill=(110, 230, 150)); d.point((c - 6, e - 11), fill=ROT)
            elif art == "pult":
                box(d, a + 2, b + 14, c - 2, e - 3, 12, (60, 64, 72), (40, 42, 48))
                d.rectangle([a + 6, b - 8, a + 28, b + 6], fill=(18, 20, 26), outline=INK); d.rectangle([a + 8, b - 6, a + 26, b + 4], fill=(20, 40, 30))
                d.line([(a + 9, b), (a + 12, b - 4), (a + 15, b + 2), (a + 18, b - 3), (a + 21, b + 1), (a + 25, b - 2)], fill=(110, 240, 150))
                for k in range(6): d.line([(a + 34 + k * 5, b), (a + 34 + k * 5, b + 9)], fill=STAHL3); d.rectangle([a + 33 + k * 5, b + 2 + (k * 3) % 6, a + 35 + k * 5, b + 4 + (k * 3) % 6], fill=[ROT, WARN, (110, 230, 150)][k % 3])
                d.ellipse([c - 14, b - 4, c - 6, b + 4], fill=ROT, outline=INK)
            else:
                for q in (a + 8, c - 12): d.rectangle([q, e - 12, q + 4, e - 3], fill=STAHL3, outline=INK)
                d.rounded_rectangle([a + 4, b - 2, c - 4, e - 10], 6, fill=SCHWARZ, outline=INK); d.rounded_rectangle([a + 4, b - 2, c - 4, b + 6], 4, fill=MESSING, outline=INK)
                for k in range(3):
                    q = a + 10 + k * (c - a - 30) / 2
                    d.rounded_rectangle([q, b + 8, q + 10, e - 13], 2, fill=(120, 40, 44), outline=INK); d.arc([q - 1, b + 4, q + 11, b + 16], 180, 360, fill=STAHL, width=2)
                for q in (a + 10, c - 10): zahnrad(d, q, e - 8, 4, KUPFER, 6, False)
                nieten(d, a + 4, b - 2, c - 4, b + 6, lite(MESSING, 50), 7)
        room.add(e - 2, draw)
    return item


def kran(room, y, x0, x1, haken=0.5):
    """Laufkran quer durch die Halle (Deck-Ebene, durchscheinend): gelber Träger mit Katze und Haken"""
    a, c, v = x0 * T, (x1 + 1) * T, y * T
    m = a + (c - a) * haken

    def top(d, im):
        d.rectangle([a, v - 5, c, v + 5], fill=WARN + (150,), outline=(120, 96, 20, 220))
        for q in range(int(a) + 8, int(c), 16): d.line([(q, v - 4), (q + 8, v + 4)], fill=(120, 96, 20, 150))
        d.rectangle([m - 8, v - 8, m + 8, v + 8], fill=(70, 74, 82, 230), outline=(30, 30, 34, 255)); d.line([(m, v + 8), (m, v + 22)], fill=(30, 30, 34, 255), width=2)
        d.arc([m - 4, v + 20, m + 4, v + 30], 0, 250, fill=(30, 30, 34, 255), width=2)
    room.top(top)


# ====================== Anlieferung und Lager ======================
def palette(art="kartons"):
    """Palette mit Ladung, je Feld eine: kartons, kisten (Getränkekisten), saecke, faesser, folie (in Folie gewickelt), kuehl (weiße Thermoboxen), leer (Stapel leerer Paletten), ballen (gepresste Pappe)"""
    def item(room, x, y, w, h):
        for i in range(w):
            for j in range(h): room.spot("palette", (x + i + 0.5) * T, (y + j + 0.5) * T, art)

        def draw(d, im):
            for j in range(h):
                for i in range(w):
                    a, b, c, e = (x + i) * T + 2, (y + j) * T, (x + i + 1) * T - 2, (y + j + 1) * T - 3
                    room.shadow(a, b + 10, c, e)
                    d.rectangle([a, e - 5, c, e], fill=(206, 170, 116), outline=INK)
                    for q in (a + 3, (a + c) / 2 - 2, c - 7): d.rectangle([q, e - 3, q + 4, e], fill=(110, 76, 44))
                    k = (x + i + (y + j) * 3)
                    if art == "leer":
                        for v in range(e - 9, b + 2, -4): d.rectangle([a, v - 3, c, v], fill=(214, 180, 126) if (v // 4) % 2 else (196, 160, 106), outline=dark(HOLZ, 0.6))
                    elif art in ("kartons", "folie", "kuehl"):
                        col = (196, 156, 104) if art != "kuehl" else (240, 244, 248)
                        for r in range(3):
                            v = e - 6 - r * 9
                            for q in range(2): d.rectangle([a + 1 + q * 13, v - 9, a + 13 + q * 13, v], fill=lite(col, (r + q + k) % 3 * 8), outline=dark(col, 0.6)); d.line([(a + 7 + q * 13, v - 9), (a + 7 + q * 13, v - 5)], fill=dark(col, 0.72))
                        if art == "kuehl": d.rectangle([a + 9, e - 28, a + 19, e - 24], fill=BLAU)
                        if art == "folie": d.rectangle([a, e - 33, c, e - 5], outline=(226, 240, 250)); [d.line([(a + 2 + q, e - 32), (a + q - 4, e - 6)], fill=(236, 246, 252)) for q in range(6, 28, 9)]
                    elif art == "kisten":
                        for r in range(3):
                            for q in range(2):
                                col = [(200, 60, 50), (60, 110, 190), (236, 200, 90), (96, 150, 90)][(r + q + k) % 4]; v = e - 6 - r * 8
                                d.rectangle([a + 1 + q * 13, v - 8, a + 13 + q * 13, v], fill=col, outline=INK); d.line([(a + 3 + q * 13, v - 5), (a + 11 + q * 13, v - 5)], fill=dark(col, 0.7))
                    elif art == "saecke":
                        for r in range(3):
                            v = e - 6 - r * 7; d.rounded_rectangle([a + 1 + (r % 2) * 3, v - 8, c - 2 - (r % 2) * 2, v], 4, fill=(226, 206, 166), outline=(150, 130, 96)); d.line([(a + 8, v - 4), (c - 9, v - 4)], fill=(190, 170, 130))
                    elif art == "faesser":
                        for q in range(2):
                            for r in range(2):
                                u, v = a + 7 + q * 13, e - 8 - r * 10
                                d.rectangle([u - 6, v - 8, u + 6, v], fill=STAHL, outline=INK); d.ellipse([u - 6, v - 12, u + 6, v - 5], fill=lite(STAHL, 20), outline=INK); d.ellipse([u - 2, v - 10, u + 2, v - 7], fill=STAHL3)
                    else:
                        d.rectangle([a + 1, e - 30, c - 1, e - 5], fill=(190, 160, 120), outline=INK)
                        for v in range(e - 27, e - 6, 4): d.line([(a + 2, v), (c - 2, v)], fill=[(170, 140, 100), (214, 190, 150), (150, 120, 90)][(v // 4) % 3])
                        for q in (a + 8, c - 9): d.line([(q, e - 30), (q, e - 5)], fill=STAHL3, width=2)
        room.add((y + h) * T - 3, draw)
    return item


def lagerwagen(art="hubwagen"):
    """hubwagen, stapler (Gabelstapler, 2 x 1), rollwagen (Gitterwagen mit Ware), tonne (Wertstoffbehälter; farbe = blau, gruen, gelb, braun, grau)"""
    def item(room, x, y, w, h, farbe="grau"):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m, n = (a + c) / 2, (b + e) / 2
        if art == "tonne":
            for i in range(w): room.spot("wertstoff", (x + i + 0.5) * T, n, {"blau": "papier", "gruen": "glas", "gelb": "verpackung", "braun": "speisereste", "grau": "restmuell"}[farbe])
        elif art == "stapler": room.spot("fahrzeug", m, n, "gabelstapler")
        else: room.spot("geraet", m, n, art)

        def draw(d, im):
            if art == "hubwagen":
                room.shadow(a + 4, b + 14, c - 4, e - 2)
                for q in (a + 8, a + 19): d.rectangle([q, b + 8, q + 5, e - 3], fill=(230, 120, 40), outline=INK)
                d.rectangle([a + 6, b + 4, a + 26, b + 10], fill=(230, 120, 40), outline=INK); d.line([(m, b + 6), (m, b - 14)], fill=SCHWARZ, width=3); d.rectangle([m - 6, b - 17, m + 6, b - 13], fill=SCHWARZ, outline=INK)
            elif art == "stapler":
                room.shadow(a + 2, b + 10, c - 2, e - 2)
                for q in (a + 2, a + 2): d.rectangle([q, b + 12, q + 18, b + 15], fill=STAHL3, outline=INK); d.rectangle([q, b + 21, q + 18, b + 24], fill=STAHL3, outline=INK)
                d.rectangle([a + 18, b - 16, a + 22, e - 4], fill=SCHWARZ, outline=INK)
                d.rounded_rectangle([a + 22, b + 2, c - 3, e - 5], 4, fill=WARN, outline=INK); d.rectangle([c - 14, b + 6, c - 3, e - 5], fill=dark(WARN, 0.8), outline=INK)
                d.rectangle([a + 26, b - 14, c - 10, b - 11], fill=SCHWARZ); d.line([(a + 26, b - 12), (a + 26, b + 3)], fill=SCHWARZ, width=2); d.line([(c - 10, b - 12), (c - 10, b + 3)], fill=SCHWARZ, width=2)
                d.rectangle([a + 30, b + 5, a + 38, b + 12], fill=(40, 44, 52), outline=INK)
                for q in (a + 28, c - 9): d.ellipse([q - 5, e - 9, q + 5, e - 1], fill=INK); d.ellipse([q - 2, e - 6, q + 2, e - 4], fill=STAHL3)
            elif art == "rollwagen":
                room.shadow(a + 4, b + 12, c - 4, e - 2)
                for r in range(3):
                    for q in range(2): d.rectangle([a + 6 + q * 10, e - 13 - r * 8, a + 15 + q * 10, e - 6 - r * 8], fill=[(196, 156, 104), (240, 244, 248), (200, 60, 50), (96, 150, 90)][(r + q + x) % 4], outline=INK)
                d.rectangle([a + 4, b - 12, c - 4, e - 4], outline=STAHL3, width=2)
                for q in range(a + 9, c - 5, 5): d.line([(q, b - 11), (q, e - 5)], fill=STAHL2)
                for q in (a + 7, c - 7): d.ellipse([q - 3, e - 6, q + 3, e], fill=INK)
            else:
                col = {"blau": BLAU, "gruen": GRUEN, "gelb": (236, 196, 50), "braun": (130, 90, 56), "grau": (110, 114, 122)}[farbe]
                for i in range(w):
                    q = a + i * T
                    room.shadow(q + 3, b + 10, q + 29, e - 2)
                    d.rectangle([q + 3, b + 4, q + 29, e - 6], fill=col, outline=INK); d.rounded_rectangle([q + 2, b - 6, q + 30, b + 6], 4, fill=dark(col, 0.78), outline=INK); d.line([(q + 6, b - 3), (q + 24, b - 3)], fill=lite(col, 40))
                    d.rectangle([q + 11, b + 10, q + 21, b + 18], fill=WEISS, outline=INK); d.rectangle([q + 14, b + 12, q + 18, b + 16], fill=col)
                    for u in (q + 7, q + 25): d.ellipse([u - 3, e - 7, u + 3, e - 1], fill=INK)
        room.add(e - 2, draw)
    return item


def pruefplatz(nr=1):
    """Prüfplatz der Warenannahme (3 x 1): Bodenwaage mit gelbem Rahmen, Stehpult mit Bildschirm, Handscanner und Temperaturfühler. Stellen: personal, geraet"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("personal", a + 16, e + 10, "warenannahme"); room.spot("geraet", a + 16, (b + e) / 2, "pruefplatz-%d" % nr); room.spot("geraet", (a + T + c) / 2, (b + e) / 2, "waage")

        def draw(d, im):
            d.rectangle([a + T + 2, b + 2, c - 2, e - 3], fill=STAHL2, outline=INK); d.rectangle([a + T + 2, b + 2, c - 2, e - 3], outline=WARN, width=2)
            for q in range(a + T + 8, c - 6, 6):
                for v in range(b + 7, e - 7, 6): d.line([(q, v), (q + 2, v + 2)], fill=STAHL)
            room.shadow(a + 4, b + 10, a + 28, e - 2)
            box(d, a + 4, b + 16, a + 28, e - 3, 16, (226, 220, 206), STAHL2)
            d.rectangle([a + 7, b - 12, a + 21, b - 1], fill=(18, 20, 26), outline=INK); d.rectangle([a + 9, b - 10, a + 19, b - 3], fill=(120, 220, 160)); d.line([(a + 11, b - 7), (a + 17, b - 7)], fill=(20, 60, 40))
            d.rectangle([a + 22, b - 6, a + 27, b + 4], fill=SCHWARZ, outline=INK); d.rectangle([a + 23, b - 5, a + 26, b - 2], fill=ROT)
            d.rectangle([a + 8, b + 2, a + 16, b + 9], fill=WEISS, outline=(150, 150, 150)); d.line([(a + 10, b + 4), (a + 14, b + 4)], fill=(40, 150, 90)); d.line([(a + 10, b + 6), (a + 14, b + 6)], fill=(120, 120, 130))
            d.line([(a + 28, b + 2), (a + T + 6, b + 8)], fill=SCHWARZ)
        room.add(e - 2, draw)
    return item


def muellpresse():
    """Müllpresse (3 x 2): Einwurfschacht, Presskörper mit Hydraulik, Schaltkasten, angedockter Container"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "muellpresse"); room.spot("personal", a + 16, e + 10, "entsorgung")

        def draw(d, im):
            col = (60, 120, 96)
            room.shadow(a + 2, b + 14, c - 2, e - 2)
            box(d, a + 2, b + 18, c - 2, e - 3, 22, col, dark(col, 0.72))
            d.rectangle([a + 6, b + 1, a + 36, b + 22], fill=SCHWARZ, outline=INK); d.polygon([(a + 6, b + 1), (a + 36, b + 1), (a + 30, b + 8), (a + 12, b + 8)], fill=(40, 60, 54))
            d.rectangle([a + 40, b + 6, a + 62, b + 18], fill=STAHL2, outline=INK); d.rectangle([a + 44, b + 10, a + 58, b + 14], fill=STAHL, outline=STAHL3)
            d.rectangle([c - 30, b - 2, c - 4, e - 26], fill=dark(col, 0.86), outline=INK)
            for q in range(c - 26, c - 6, 6): d.line([(q, b), (q, e - 28)], fill=dark(col, 0.6))
            d.rectangle([a + 40, e - 20, a + 54, e - 7], fill=WARN, outline=INK); d.ellipse([a + 43, e - 17, a + 47, e - 13], fill=(110, 230, 150), outline=INK); d.ellipse([a + 48, e - 17, a + 52, e - 13], fill=ROT, outline=INK)
            for q in range(a + 4, c - 4, 10): d.polygon([(q, e - 8), (q + 5, e - 8), (q + 2, e - 3), (q - 3, e - 3)], fill=WARN)
        room.add(e - 2, draw)
    return item


def schwerlastregal():
    """Palettenregal (w x 1): blaue Steher, orange Träger, Kartons und Kisten in zwei Ebenen"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("regal", (a + c) / 2, (b + e) / 2, "hochregal")

        def draw(d, im):
            room.shadow(a + 1, b + 10, c - 1, e - 2)
            for k, v in enumerate((e - 4, e - 22)):
                for q in range(a + 5, c - 12, 13):
                    col = [(196, 156, 104), (240, 244, 248), (200, 60, 50), (60, 110, 190), (206, 170, 116)][(q // 13 + k + x) % 5]
                    d.rectangle([q, v - 13, q + 11, v - 2], fill=col, outline=dark(col, 0.55))
                d.rectangle([a + 1, v - 2, c - 1, v + 1], fill=(230, 120, 40), outline=INK)
            for q in range(a, c + 1, T * 2 if w > 2 else T * w):
                u = min(q, c - 3); d.rectangle([u, b - 26, u + 2, e - 2], fill=BLAU, outline=INK)
            d.rectangle([c - 3, b - 26, c - 1, e - 2], fill=BLAU, outline=INK)
        room.add(e - 2, draw)
    return item


def streifenvorhang():
    """Kühlschleuse: Streifenvorhang aus durchsichtigem Kunststoff über einem Durchgang (begehbar, walk=True), liegt über den Figuren"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.add(b - 900, lambda d, im: d.rectangle([a, b, c - 1, e - 1], fill=(150, 176, 190)))

        def top(d, im):
            d.rectangle([a, b - 22, c, b - 18], fill=STAHL3 + (255,))
            for q in range(a, c, 5): d.rectangle([q, b - 18, q + 3, e - 6], fill=(170, 220, 240, 120), outline=(120, 180, 210, 160))
        room.top(top)
    return item


# ====================== Energiezentrale ======================
def energie(art="trafo", nr=1):
    """trafo (2 x 2, Kühlrippen und Isolatoren), generator (3 x 2, Notstromdiesel mit Abgasrohr), tank (3 x 2, liegender Tank in der Auffangwanne),
    zaun (Gitterfeld vor den Trafos, w x 1), pult (Leitpult, 3 x 1)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m, n = (a + c) / 2, (b + e) / 2
        if art != "zaun": room.spot("geraet", m, b + T / 2 if art in ("generator", "tank") else n, {"trafo": "trafo-%d" % nr, "generator": "generator-%d" % nr, "tank": "tank", "pult": "leitpult"}[art])
        if art == "pult": room.spot("personal", m, e + 10, "techniker")

        def draw(d, im):
            if art == "zaun":
                for q in range(a, c + 1, T): d.rectangle([min(q, c - 3), b - 18, min(q, c - 3) + 2, e - 6], fill=WARN, outline=INK)
                d.rectangle([a + 2, b - 16, c - 2, e - 10], outline=STAHL3)
                for q in range(a + 4, c - 2, 5): d.line([(q, b - 16), (q, e - 10)], fill=STAHL2)
                for v in range(b - 12, e - 10, 5): d.line([(a + 2, v), (c - 2, v)], fill=STAHL2)
                d.polygon([(m - 6, n - 6), (m, n - 17), (m + 6, n - 6)], fill=WARN, outline=INK); d.line([(m, n - 14), (m - 1, n - 11), (m + 1, n - 11), (m, n - 8)], fill=SCHWARZ)
                return
            room.shadow(a + 3, b + 12, c - 3, e - 2)
            if art == "trafo":
                col = (132, 148, 140)
                box(d, a + 8, b + 22, c - 8, e - 4, 26, col, dark(col, 0.74))
                for q in (a + 3, c - 8):
                    d.rectangle([q, b + 2, q + 5, e - 6], fill=dark(col, 0.86), outline=INK)
                    for v in range(b + 5, e - 8, 4): d.line([(q, v), (q + 5, v)], fill=dark(col, 0.6))
                for k in range(3):
                    q = a + 16 + k * 12
                    for r in range(3): d.ellipse([q - 4 + r * 0.6, b - 18 + r * 6, q + 4 - r * 0.6, b - 12 + r * 6], fill=(150, 80, 50), outline=INK)
                    d.rectangle([q - 1, b - 22, q + 1, b - 16], fill=STAHL)
                d.rounded_rectangle([a + 12, b + 4, c - 12, b + 12], 4, fill=lite(col, 20), outline=INK)
                d.polygon([(m - 6, e - 10), (m, e - 21), (m + 6, e - 10)], fill=WARN, outline=INK); d.line([(m, e - 18), (m - 1, e - 15), (m + 1, e - 15), (m, e - 12)], fill=SCHWARZ)
            elif art == "generator":
                d.rectangle([a + 2, e - 8, c - 2, e - 3], fill=STAHL3, outline=INK)
                d.rectangle([a + 4, b + 2, a + 22, e - 8], fill=STAHL2, outline=INK)
                for v in range(b + 6, e - 10, 4): d.line([(a + 6, v), (a + 20, v)], fill=STAHL3)
                gr = (70, 120, 80)
                box(d, a + 24, b + 16, c - 30, e - 8, 16, gr, dark(gr, 0.72))
                for k in range(6): d.ellipse([a + 28 + k * 7, b + 3, a + 33 + k * 7, b + 8], fill=dark(gr, 0.6), outline=INK); d.point((a + 30 + k * 7, b + 5), fill=MESSING)
                d.rectangle([a + 26, b + 10, c - 32, b + 13], fill=WARN, outline=INK)
                d.ellipse([c - 30, b + 2, c - 6, e - 10], fill=(150, 160, 176), outline=INK); d.ellipse([c - 24, b + 8, c - 12, e - 16], fill=(110, 120, 136), outline=INK)
                for t in range(6): d.line([(c - 18, n - 4), (c - 18 + math.cos(t * 1.05) * 11, n - 4 + math.sin(t * 1.05) * 9)], fill=(96, 106, 122))
                d.line([(a + 40, b + 2), (a + 40, b - 26)], fill=STAHL2, width=5); d.line([(a + 38, b - 26), (a + 38, b + 2)], fill=STAHL); d.ellipse([a + 36, b - 30, a + 45, b - 24], fill=SCHWARZ, outline=INK)
                d.rectangle([c - 16, e - 24, c - 4, e - 6], fill=(60, 64, 72), outline=INK); d.rectangle([c - 14, e - 22, c - 6, e - 16], fill=(120, 220, 160)); d.ellipse([c - 13, e - 13, c - 9, e - 9], fill=ROT, outline=INK)
            elif art == "tank":
                d.rectangle([a + 1, b + 8, c - 1, e - 2], fill=(150, 152, 150), outline=INK); d.rectangle([a + 4, b + 11, c - 4, e - 5], fill=(96, 100, 100), outline=INK)
                col = (214, 196, 110)
                d.rounded_rectangle([a + 6, b - 8, c - 6, e - 10], 16, fill=col, outline=INK); d.line([(a + 18, b - 4), (c - 18, b - 4)], fill=lite(col, 34), width=3)
                for q in (a + 24, c - 26): d.rectangle([q, b - 8, q + 2, e - 10], fill=dark(col, 0.7))
                d.rectangle([m - 5, b - 14, m + 5, b - 8], fill=STAHL3, outline=INK); d.line([(m, b - 14), (m, b - 22), (m + 16, b - 22)], fill=STAHL2, width=3)
                d.polygon([(a + 30, n - 12), (a + 38, n - 4), (a + 30, n + 4), (a + 22, n - 4)], fill=ROT, outline=INK); figur(d, a + 30, n - 4, "flamme", WEISS)
                d.rectangle([c - 14, b - 2, c - 11, e - 14], fill=WEISS, outline=INK); d.rectangle([c - 14, b + 6, c - 11, e - 14], fill=(200, 120, 40))
            else:
                box(d, a + 2, b + 14, c - 2, e - 3, 12, (70, 80, 96), (50, 58, 70))
                for k in range(w):
                    q = a + k * T + 16
                    d.rectangle([q - 11, b - 12, q + 11, b + 3], fill=(18, 20, 26), outline=INK); d.rectangle([q - 9, b - 10, q + 9, b + 1], fill=(24, 44, 40))
                    d.line([(q - 7, b - 5), (q + 7, b - 5)], fill=(250, 200, 70)); d.line([(q - 3, b - 5), (q - 3, b - 1)], fill=(110, 230, 150)); d.line([(q + 4, b - 5), (q + 4, b - 9)], fill=(110, 230, 150) if k != 1 else ROT)
                    for i in range(4): d.ellipse([q - 9 + i * 5, b + 6, q - 6 + i * 5, b + 9], fill=[(110, 230, 150), WARN, ROT, WEISS][(i + k) % 4])
        room.add(e - 2, draw)
    return item


def trasse(room, strecken, kaesten):
    """Kabelpritsche unter der Decke (Deck-Ebene, durchscheinend): strecken = (x0, y0, x1, y1) in Feldern, waagrecht oder senkrecht; kaesten = Punkte
    (x, y), an denen sie in einer Wand oder einem Schrank endet (Durchführung mit Flansch). Kein Ende bleibt frei."""
    farben = ((200, 60, 50, 200), (40, 44, 52, 220), (60, 110, 190, 200))

    def top(d, im):
        S = [tuple(int(v * T) for v in q) for q in strecken]
        for a, b, c, e in S: d.rectangle([min(a, c) - 4, min(b, e) - 4, max(a, c) + 4, max(b, e) + 4], fill=(150, 156, 164, 130), outline=(90, 96, 104, 200))
        for a, b, c, e in S:
            quer = b == e
            for q in range(min(a, c) if quer else min(b, e), max(a, c) if quer else max(b, e), 8): d.line([(q, b - 3), (q, b + 3)] if quer else [(a - 3, q), (a + 3, q)], fill=(90, 96, 104, 170))
            for k, col in enumerate(farben): d.line([(a, b - 2 + k * 2), (c, b - 2 + k * 2)] if quer else [(a - 2 + k * 2, b), (a - 2 + k * 2, e)], fill=col)
        for x, y in kaesten:
            u, v = int(x * T), int(y * T)
            d.rectangle([u - 8, v - 5, u + 8, v + 6], fill=STAHL3 + (255,), outline=INK + (255,)); d.line([(u - 6, v - 3), (u + 6, v - 3)], fill=STAHL2 + (255,))
            for q in (u - 6, u + 6): d.point((q, v + 4), fill=STAHL + (255,))
    room.top(top)


# ====================== Wäscherei und Kostümfundus ======================
def waesche(art="maschine"):
    """maschine (Waschschleudermaschine, je Feld eine), trockner, kontrolle (Kontrolltisch mit Leuchte, 2 x 1), regal (gefaltete Wäsche, w x 1),
    naehen (Nähmaschine, 2 x 1)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot("regal" if art == "regal" else "geraet", m, (b + e) / 2, {"maschine": "waschmaschine", "trockner": "trockner", "kontrolle": "kontrolltisch", "regal": "waesche", "naehen": "naehmaschine"}[art])
        if art in ("kontrolle", "naehen"): room.spot("personal", m, b - 14 if art == "kontrolle" else e + 10, "kontrolle" if art == "kontrolle" else "schneiderei")          # der Kontrolltisch steht vor einer Wand: geprüft wird von Norden

        def draw(d, im):
            room.shadow(a + 2, b + 10, c - 2, e - 2)
            if art in ("maschine", "trockner"):
                for i in range(w):
                    q = a + i * T; col = STAHL if art == "maschine" else (236, 232, 222)
                    d.rectangle([q + 2, b - 18, q + 30, e - 2], fill=col, outline=INK); d.rectangle([q + 4, b - 16, q + 28, b - 9], fill=(60, 64, 72), outline=INK)
                    d.rectangle([q + 6, b - 14, q + 14, b - 11], fill=(120, 220, 160) if art == "maschine" else (250, 190, 70)); d.ellipse([q + 22, b - 14, q + 25, b - 11], fill=ROT)
                    d.ellipse([q + 6, b - 5, q + 26, b + 15], fill=STAHL3, outline=INK); d.ellipse([q + 9, b - 2, q + 23, b + 12], fill=(120, 170, 210) if art == "maschine" else (70, 60, 56), outline=INK)
                    if art == "maschine": d.arc([q + 11, b, q + 21, b + 10], 20, 200, fill=WEISS)
                    else: d.ellipse([q + 12, b + 3, q + 19, b + 9], fill=(240, 240, 236))
            elif art == "kontrolle":
                box(d, a + 2, b + 14, c - 2, e - 3, 12, WEISS, (206, 210, 214))
                for k in range(3): d.rounded_rectangle([a + 6, b + 6 - k * 3, a + 24, b + 9 - k * 3], 2, fill=[WEISS, (120, 160, 210), (236, 226, 200)][k], outline=(170, 170, 170))
                d.polygon([(m + 2, b + 8), (m + 14, b + 2), (m + 24, b + 8), (m + 12, b + 12)], fill=(120, 60, 50), outline=INK); d.line([(m + 6, b + 8), (m + 20, b + 6)], fill=MESSING)
                d.line([(c - 8, b + 10), (c - 12, b - 12), (c - 22, b - 14)], fill=STAHL3, width=2); d.ellipse([c - 30, b - 18, c - 18, b - 10], fill=(255, 244, 190), outline=INK)
            elif art == "regal":
                d.rectangle([a + 1, b - 26, c - 1, e - 2], fill=STAHL, outline=INK)
                for v in range(b - 16, e - 2, 11):
                    d.line([(a + 2, v), (c - 2, v)], fill=STAHL3, width=2)
                    for q in range(a + 4, c - 12, 13):
                        col = [WEISS, (236, 240, 244), (150, 180, 220), (236, 226, 200), (120, 60, 50)][int(N.hash2(q, v, 61) * 5)]
                        for r in range(2): d.rounded_rectangle([q, v - 5 - r * 4, q + 10, v - 2 - r * 4], 1, fill=col, outline=(170, 170, 170))
            elif art == "naehen":
                box(d, a + 2, b + 14, c - 2, e - 3, 10, (226, 196, 150), HOLZ2)
                d.rectangle([a + 8, b - 6, a + 30, b + 2], fill=WEISS, outline=INK); d.rectangle([a + 24, b + 2, a + 30, b + 9], fill=WEISS, outline=INK); d.line([(a + 10, b + 2), (a + 10, b + 9)], fill=STAHL3); d.ellipse([a + 4, b - 6, a + 10, b], fill=STAHL3, outline=INK)
                d.polygon([(a + 12, b + 6), (c - 6, b + 4), (c - 4, b + 12), (a + 14, b + 12)], fill=(60, 90, 150), outline=INK)
                for k, col in enumerate((ROT, WARN, (60, 124, 74), WEISS)): d.rectangle([c - 22 + k * 5, b - 5, c - 19 + k * 5, b + 1], fill=col, outline=INK)
        room.add(e - 2, draw)
    return item


KOSTUEM = {"maschinen": [(96, 66, 46), (40, 40, 46), (236, 226, 204), (120, 84, 56)], "hafen": [(40, 60, 100), (244, 244, 240), (40, 60, 100), (190, 50, 50)],
           "dschungel": [(206, 190, 150), (170, 150, 104), (226, 214, 180), (120, 130, 80)], "polar": [(190, 50, 50), (60, 104, 170), (240, 240, 236), (240, 140, 40)]}


def kostuemstange(welt):
    """Rollständer mit den Kostümen einer Welt (2 x 1): Westen und Lederschürzen, Streifenhemden, Leinen, Strickpullover und Expeditionsjacken"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("kostueme", (a + c) / 2, (b + e) / 2, welt)

        def draw(d, im):
            room.shadow(a + 3, e - 8, c - 3, e - 2)
            d.line([(a + 4, e - 3), (a + 4, b - 22)], fill=STAHL3, width=2); d.line([(c - 5, e - 3), (c - 5, b - 22)], fill=STAHL3, width=2); d.line([(a + 3, b - 22), (c - 4, b - 22)], fill=STAHL, width=3)
            cols = KOSTUEM[welt]
            for k, q in enumerate(range(a + 9, c - 10, 7)):
                col = cols[k % len(cols)]
                d.line([(q + 3, b - 22), (q + 3, b - 18)], fill=STAHL3)
                d.polygon([(q - 2, b - 16), (q + 8, b - 16), (q + 9, e - 9), (q - 3, e - 9)], fill=col, outline=INK)
                if welt == "hafen" and k % 2 == 0:
                    for v in range(b - 12, e - 10, 4): d.line([(q - 1, v), (q + 7, v)], fill=WEISS)
                elif welt == "polar" and k % 2 == 0:
                    for u in range(q, q + 7, 3): d.point((u, b - 8), fill=WEISS); d.point((u + 1, b - 5), fill=WEISS)
                elif welt == "maschinen" and k % 2 == 0: d.point((q + 3, b - 8), fill=MESSING); d.point((q + 3, b - 3), fill=MESSING)
                elif welt == "dschungel" and k % 2 == 0: d.rectangle([q, b - 6, q + 3, b - 2], outline=dark(col, 0.7))
            for q in (a + 5, c - 6): d.ellipse([q - 3, e - 6, q + 3, e], fill=INK)
        room.add(e - 2, draw)
    return item


# ====================== Sanität und Parkfeuerwehr ======================
def fahrzeug(art="loeschfahrzeug"):
    """Fahrzeug von oben, Bug nach Süden: loeschfahrzeug (2 x 5), notarztwagen (2 x 4), kart (Elektrokart, 1 x 2). Stelle fahrzeug."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 4, y * T + 2, (x + w) * T - 4, (y + h) * T - 4
        m = (a + c) / 2
        room.spot("fahrzeug", m, (b + e) / 2, art); room.spot("einstieg", c + 10, e - 20, art)

        def draw(d, im):
            room.shadow(a, b + 6, c, e + 4)
            for v in ((b + 18, e - 34) if art != "kart" else (b + 8, e - 14)):
                d.rectangle([a - 3, v, a + 1, v + 14], fill=SCHWARZ, outline=INK); d.rectangle([c - 1, v, c + 3, v + 14], fill=SCHWARZ, outline=INK)
            if art == "loeschfahrzeug":
                d.rounded_rectangle([a, b, c, e - 10], 4, fill=ROT, outline=INK); d.rectangle([a, e - 14, c, e], fill=dark(ROT, 0.8), outline=INK)
                d.rectangle([a + 3, b + 4, c - 3, e - 50], fill=dark(ROT, 0.88), outline=dark(ROT, 0.6))
                for v in range(b + 8, e - 56, 26): d.rectangle([a + 5, v, a + 15, v + 20], fill=STAHL, outline=STAHL3); d.rectangle([c - 15, v, c - 5, v + 20], fill=STAHL, outline=STAHL3)
                for q in (m - 6, m + 5): d.line([(q, b + 6), (q, e - 54)], fill=STAHL, width=2)
                for v in range(b + 10, e - 56, 7): d.line([(m - 6, v), (m + 5, v)], fill=STAHL2, width=2)
                d.ellipse([m - 7, e - 62, m + 7, e - 50], fill=(240, 236, 224), outline=INK); d.ellipse([m - 3, e - 59, m + 3, e - 53], fill=ROT)
                d.rectangle([a + 2, e - 46, c - 2, e - 16], fill=WEISS, outline=INK); d.rectangle([a + 5, e - 24, c - 5, e - 15], fill=(70, 100, 130), outline=INK)
                d.rectangle([a + 8, e - 42, c - 8, e - 37], fill=(40, 90, 220), outline=INK); d.rectangle([m - 3, e - 42, m + 3, e - 37], fill=WEISS)
                d.rectangle([a, e - 8, c, e - 5], fill=(240, 230, 90)); d.rectangle([a + 4, e - 4, a + 11, e - 1], fill=(255, 244, 190), outline=INK); d.rectangle([c - 11, e - 4, c - 4, e - 1], fill=(255, 244, 190), outline=INK)
                d.rectangle([m - 8, e - 4, m + 8, e - 1], fill=STAHL3)
            elif art == "notarztwagen":
                d.rounded_rectangle([a + 1, b, c - 1, e - 8], 5, fill=WEISS, outline=INK); d.rectangle([a + 1, e - 12, c - 1, e], fill=(226, 226, 220), outline=INK)
                d.rectangle([a + 1, b + 14, a + 6, e - 40], fill=(250, 110, 50)); d.rectangle([c - 6, b + 14, c - 1, e - 40], fill=(250, 110, 50)); d.rectangle([a + 1, b + 4, c - 1, b + 10], fill=(240, 230, 90))
                d.rectangle([m - 5, b + 22, m + 5, b + 44], fill=(40, 150, 90)); d.rectangle([m - 13, b + 29, m + 13, b + 37], fill=(40, 150, 90)); d.rectangle([m - 2, b + 25, m + 2, b + 41], fill=WEISS); d.rectangle([m - 10, b + 31, m + 10, b + 35], fill=WEISS)
                d.rectangle([a + 6, e - 36, c - 6, e - 31], fill=(40, 90, 220), outline=INK); d.rectangle([a + 4, e - 26, c - 4, e - 14], fill=(70, 100, 130), outline=INK)
                d.rectangle([a + 1, e - 7, c - 1, e - 4], fill=(250, 110, 50)); d.rectangle([a + 4, e - 3, a + 10, e], fill=(255, 244, 190), outline=INK); d.rectangle([c - 10, e - 3, c - 4, e], fill=(255, 244, 190), outline=INK)
            else:
                d.rounded_rectangle([a, b, c, e], 5, fill=(60, 130, 120), outline=INK); d.rectangle([a + 3, b + 6, c - 3, b + 22], fill=(40, 44, 52), outline=INK); d.rectangle([a + 3, e - 22, c - 3, e - 10], fill=(40, 44, 52), outline=INK)
                d.rectangle([a + 2, e - 6, c - 2, e - 3], fill=WARN)
        room.add(e + 4, draw)
    return item


def medizin(art="liege"):
    """liege (Behandlungsliege, 2 x 1), trage (Fahrtrage, 1 x 2), tropf (Infusionsständer), sauerstoff (Flaschenwagen), hocker, koffer (Notfallrucksäcke)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m, n = (a + c) / 2, (b + e) / 2
        room.spot("behandlung" if art in ("liege", "trage") else "geraet", m, n, {"liege": "liege", "trage": "trage", "tropf": "infusion", "sauerstoff": "sauerstoff", "hocker": "hocker", "koffer": "notfallrucksack"}[art])

        def draw(d, im):
            if art == "liege":
                room.shadow(a + 2, b + 8, c - 2, e - 2)
                box(d, a + 3, b + 14, c - 3, e - 5, 10, (206, 226, 240), STAHL2)
                d.rounded_rectangle([a + 5, b + 5, a + 20, b + 12], 3, fill=WEISS, outline=(170, 170, 170)); d.rectangle([a + 22, b + 4, c - 5, b + 13], fill=WEISS, outline=(190, 200, 210))
                for q in (a + 7, c - 7): d.line([(q, e - 5), (q, e)], fill=STAHL3, width=2)
            elif art == "trage":
                room.shadow(a + 5, b + 6, c - 5, e - 2)
                d.rectangle([a + 6, b + 3, c - 6, e - 6], fill=(250, 130, 50), outline=INK); d.rectangle([a + 8, b + 6, c - 8, b + 18], fill=WEISS, outline=(170, 170, 170)); d.rectangle([a + 8, b + 20, c - 8, e - 9], fill=(60, 70, 96), outline=INK)
                for v in (n - 4, n + 10): d.rectangle([a + 6, v, c - 6, v + 2], fill=SCHWARZ)
                for q in (a + 7, c - 7):
                    for v in (b + 5, e - 6): d.ellipse([q - 3, v - 3, q + 3, v + 3], fill=INK)
            elif art == "tropf":
                d.line([(m, e - 4), (m, b - 22)], fill=STAHL, width=2); d.line([(m - 6, b - 22), (m + 6, b - 22)], fill=STAHL, width=2)
                d.rounded_rectangle([m - 9, b - 20, m - 3, b - 8], 2, fill=(206, 236, 246), outline=INK); d.line([(m - 6, b - 8), (m - 6, b + 4)], fill=(170, 200, 220))
                for t in range(5): d.line([(m, e - 4), (m + math.cos(t * 1.26) * 8, e - 4 + math.sin(t * 1.26) * 5)], fill=STAHL3, width=2)
            elif art == "sauerstoff":
                room.shadow(a + 7, e - 9, a + 25, e - 3, 1)
                for q in (a + 9, a + 18): d.rounded_rectangle([q, b - 12, q + 7, e - 4], 3, fill=WEISS, outline=INK); d.rectangle([q, b - 12, q + 7, b - 6], fill=BLAU, outline=INK); d.rectangle([q + 2, b - 16, q + 5, b - 12], fill=STAHL3)
            elif art == "hocker":
                room.shadow(m - 6, n, m + 6, n + 8, 1); d.ellipse([m - 7, n - 5, m + 7, n + 5], fill=(60, 64, 76), outline=INK); d.ellipse([m - 4, n - 3, m + 2, n + 1], fill=(96, 100, 112))
            else:
                for k, q in enumerate((a + 4, a + 17)):
                    room.shadow(q, b + 12, q + 11, e - 3)
                    d.rounded_rectangle([q, b + 6, q + 11, e - 4], 3, fill=ROT if k == 0 else (250, 130, 50), outline=INK); d.rectangle([q + 4, b + 12, q + 7, b + 18], fill=WEISS); d.rectangle([q + 2, b + 14, q + 9, b + 16], fill=WEISS)
        room.add(e - 2, draw)
    return item


def bodentor(breit=2):
    """Hallentor in der Südwand von oben gesehen: Schraffur auf dem Boden davor (begehbar, walk=True) und das Torblatt auf der Mauerkrone darunter"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            for q in range(a - 8, c, 10): d.line([(max(a, q), e - 1 - max(0, a - q)), (min(c - 1, q + 8), e - 9 + max(0, q + 8 - c + 1))], fill=WARN, width=2)
            d.line([(a, e - 10), (c - 1, e - 10)], fill=WARN, width=2)
            d.rectangle([a + 2, e + 4, c - 3, e + T - 6], fill=STAHL2, outline=INK)
            for v in range(e + 8, e + T - 8, 4): d.line([(a + 3, v), (c - 4, v)], fill=STAHL3)
            d.rectangle([a + 2, e + T - 10, c - 3, e + T - 6], fill=WARN, outline=INK)
        room.add(b - 980, draw)
    return item


# ====================== Dach der Verwaltung ======================
def treppenabgang():
    """Treppe nach unten im Feld des Ausgangs (1 x 1): Stufen, die nach Süden ins Dunkle führen, Handlauf auf beiden Seiten"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px, py, px + pw - 1, py + ph - 1
        d.rectangle([a, b, c, e], fill=(34, 34, 38))
        for i in range(6):
            v = b + i * 5; f = 1 - i * 0.14
            d.rectangle([a + 4, v, c - 4, v + 4], fill=dark(STAHL, f)); d.line([(a + 4, v), (c - 4, v)], fill=dark(WEISS, f)); d.line([(a + 4, v + 4), (c - 4, v + 4)], fill=dark(STAHL3, f * 0.7))
        d.rectangle([a + 4, b, c - 4, b + 1], fill=WARN)          # Kantenmarke der obersten Stufe
        for q in (a, c - 3):
            d.rectangle([q, b - 1, q + 3, e], fill=STAHL3, outline=INK); d.line([(q + 1, b), (q + 1, e - 1)], fill=STAHL)
            d.rectangle([q, b - 11, q + 3, b + 2], fill=MESSING, outline=INK)
    return deco


def dachhaus():
    """Blechdach des Treppenhauses auf dem Dach (Mauerkrone, w x 1): Stehfalze, helle Kante"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px, py, px + pw - 1, py + ph - 1
        d.rectangle([a, b, c, e], fill=(176, 182, 186), outline=INK); d.line([(a + 1, b + 1), (c - 1, b + 1)], fill=(214, 218, 220)); d.rectangle([a + 1, e - 4, c - 1, e - 1], fill=(130, 136, 142))
        for q in range(int(a) + 8, int(c) - 2, 8): d.line([(q, b + 2), (q, e - 5)], fill=(150, 156, 162)); d.line([(q + 1, b + 2), (q + 1, e - 5)], fill=(200, 204, 208))
    return deco


def attika():
    """Dachrand rundum (w x h): Blechabdeckung auf der Brüstung, unter der Südseite die Backsteinfassade mit den Fenstern des Obergeschosses (letzte Zeile)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px, py, px + pw - 1, py + ph - T - 1          # e = Unterkante der Südbrüstung
        blech, fuge, licht, tropf = (188, 194, 198), (146, 152, 158), (222, 226, 228), (96, 102, 108)
        for r in ((a, b, a + T - 1, e), (c - T + 1, b, c, e), (a, b, c, b + 13), (a, e - T + 1, c, e)): d.rectangle(r, fill=blech)
        for q in range(a + 2 * T, c - T, 2 * T): d.line([(q, b), (q, b + 13)], fill=fuge); d.line([(q, e - T + 1), (q, e - 9)], fill=fuge)
        for v in range(b + 2 * T, e - T, 2 * T): d.line([(a, v), (a + T - 1, v)], fill=fuge); d.line([(c - T + 1, v), (c, v)], fill=fuge)
        d.rectangle([a, b, c, e], outline=tropf, width=3); d.rectangle([a + 4, b + 4, c - 4, e - 12], outline=licht)
        d.rectangle([a + T - 5, b + 14, a + T - 1, e - T], fill=fuge); d.rectangle([c - T + 1, b + 14, c - T + 5, e - T], fill=fuge)          # Innenseite der Brüstung
        d.line([(a + T, b + 14), (c - T, b + 14)], fill=tropf); d.line([(a + T - 1, e - T), (c - T + 1, e - T)], fill=tropf)
        d.rectangle([a, e - 8, c, e], fill=tropf); d.line([(a, e - 8), (c, e - 8)], fill=licht)          # Traufblech
        d.rectangle([a, e + 1, c, e + T], fill=BACKSTEIN)
        for v in range(e + 5, e + T, 5): d.line([(a, v), (c, v)], fill=dark(BACKSTEIN, 0.72))
        for v in range(e + 1, e + T, 5):
            for q in range(a + (v // 5 % 2) * 6, c, 12): d.line([(q, v), (q, v + 4)], fill=dark(BACKSTEIN, 0.72))
        for q in range(a + 20, c - 30, 48):
            d.rectangle([q, e + 8, q + 24, e + T], fill=(236, 232, 222), outline=INK); d.rectangle([q + 3, e + 11, q + 21, e + T], fill=(70, 96, 120)); d.line([(q + 12, e + 11), (q + 12, e + T)], fill=(236, 232, 222), width=2)
            d.line([(q + 5, e + 20), (q + 9, e + 13)], fill=(150, 186, 210))
        d.rectangle([a, e + 1, c, e + 4], fill=dark(BACKSTEIN, 0.5))          # Schatten unter der Traufe
    return deco


def dach(art="drohne"):
    """drohne (Landeplatz mit Drohne und Ladebox, 2 x 2), solar (Photovoltaikfeld, w x h), mast (Funkmast mit Sektorantennen), wetter (Wetterstation), luke (Dachluke)"""
    def item(room, x, y, w, h, nr=1):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m, n = (a + c) / 2, (b + e) / 2
        if art == "drohne": room.spot("drohne", m, n, nr); room.spot("geraet", c - 8, e - 8, "ladebox")
        elif art != "solar": room.spot("geraet", m, n, {"mast": "funkmast", "wetter": "wetterstation", "luke": "dachluke"}[art])
        else: room.spot("geraet", m, n, "photovoltaik")

        def draw(d, im):
            if art == "drohne":
                d.ellipse([a + 3, b + 5, c - 3, e - 5], fill=(60, 64, 72), outline=INK); d.ellipse([a + 6, b + 8, c - 6, e - 8], outline=WARN, width=2)
                d.line([(m - 10, n), (m + 10, n)], fill=WARN, width=2); d.line([(m, n - 8), (m, n + 8)], fill=WARN, width=2)
                room.shadow(m - 14, n - 4, m + 14, n + 10, 1)
                for dx, dy in ((-14, -10), (14, -10), (-14, 8), (14, 8)):
                    d.line([(m, n - 3), (m + dx, n + dy - 3)], fill=SCHWARZ, width=3)
                    d.ellipse([m + dx - 8, n + dy - 9, m + dx + 8, n + dy + 1], fill=(206, 214, 224), outline=(120, 126, 136)); d.ellipse([m + dx - 2, n + dy - 6, m + dx + 2, n + dy - 2], fill=SCHWARZ)
                d.rounded_rectangle([m - 7, n - 9, m + 7, n + 3], 4, fill=(236, 236, 230), outline=INK); d.ellipse([m - 3, n - 1, m + 3, n + 5], fill=SCHWARZ, outline=INK); d.point((m, n + 2), fill=(120, 200, 250))
                d.point((m - 4, n - 6), fill=(110, 230, 150)); d.point((m + 4, n - 6), fill=ROT)
                box(d, c - 16, e - 2, c - 2, e + 2, 10, STAHL, STAHL2); d.point((c - 12, e - 9), fill=(110, 230, 150)); d.line([(c - 9, e - 8), (m + 6, n + 4)], fill=SCHWARZ)
            elif art == "solar":
                room.shadow(a + 2, b + 6, c - 2, e - 2)
                d.rectangle([a + 2, b + 2, c - 2, e - 5], fill=P.SOL1, outline=INK)
                for q in range(a + 2, c - 2, 16): d.line([(q, b + 2), (q, e - 5)], fill=(200, 206, 214))
                for v in range(b + 2, e - 5, 10): d.line([(a + 2, v), (c - 2, v)], fill=(200, 206, 214))
                for q in range(a + 6, c - 8, 16):
                    for v in range(b + 4, e - 10, 10): d.line([(q, v + 5), (q + 5, v)], fill=P.SOL0)
                d.rectangle([a + 2, e - 5, c - 2, e - 2], fill=STAHL3, outline=INK)
            elif art == "mast":
                room.shadow(m - 6, e - 8, m + 6, e - 2, 1)
                d.rectangle([m - 6, e - 8, m + 6, e - 3], fill=STAHL3, outline=INK)
                d.line([(m - 4, e - 8), (m - 1, b - 40)], fill=STAHL2, width=2); d.line([(m + 4, e - 8), (m + 1, b - 40)], fill=STAHL2, width=2)
                for v in range(b - 34, e - 10, 8): d.line([(m - 3, v + 6), (m + 3, v)], fill=STAHL3); d.line([(m - 3, v), (m + 3, v + 6)], fill=STAHL3)
                for dx in (-9, 9, 0): d.rectangle([m + dx - 2, b - 38, m + dx + 2, b - 22], fill=WEISS, outline=INK)
                d.ellipse([m - 2, b - 45, m + 2, b - 41], fill=ROT, outline=INK)
            elif art == "wetter":
                room.shadow(m - 5, e - 7, m + 5, e - 2, 1)
                d.line([(m, e - 4), (m, b - 14)], fill=STAHL, width=2); d.rectangle([m - 5, b - 2, m + 5, b + 8], fill=WEISS, outline=INK)
                for v in range(b, b + 8, 3): d.line([(m - 5, v), (m + 5, v)], fill=(170, 170, 170))
                for t in range(3): d.line([(m, b - 14), (m + math.cos(t * 2.1) * 8, b - 14 + math.sin(t * 2.1) * 4)], fill=SCHWARZ); d.ellipse([m + math.cos(t * 2.1) * 8 - 2, b - 16 + math.sin(t * 2.1) * 4, m + math.cos(t * 2.1) * 8 + 2, b - 12 + math.sin(t * 2.1) * 4], fill=SCHWARZ)
            else:
                box(d, a + 4, b + 10, c - 4, e - 6, 8, (190, 220, 236), STAHL2); d.line([(a + 8, b + 6), (c - 12, b + 6)], fill=WEISS)
        room.add(e - 2, draw)
    return item
