"""Versteckte Unterkünfte des Parks „Imaginelane“ (Stufe 8), Teil 2: Möbel, Wanddeko und Deckenstücke je Welt.
Möbel fn(room, x, y, w, h), Wanddeko fn(room, d, im, px, py, pw, ph), Deckenstücke fn(room, …) malen auf die Deck-Ebene (room.top).
Gebacken wird menschenleer; jedes Stück meldet seine Stelle fürs Ortsverzeichnis selbst (room.spot)."""
import math
import numpy as np
from PIL import Image, ImageDraw
import inroom as IR, infurn as F, noise as N, pal as P, sprites as SP
from inroom import T, dark, lite
from moebel_unterkunft import SZENE, INK, GUSS, MESSING, KUPFER, PATINA, GLUT, SAND, SAND2, SAND3, GOLD, EIS2, EIS3, STAHL, STAHL2, SIGNAL, kasten

WASSER = (120, 214, 226)


# ====================== Betten ======================
BETT = {  # art: (Kopfteil, Gestell, Laken, Decke, Kissen)
    "messing": (MESSING, GUSS, (244, 238, 226), (128, 44, 40), (250, 248, 240)),
    "koje": ((120, 84, 52), (92, 62, 38), (240, 236, 226), (44, 76, 116), (250, 250, 246)),
    "himmel": ((176, 138, 90), (150, 110, 70), (250, 248, 240), (226, 206, 160), (250, 250, 246)),
    "stein": (SAND, SAND3, (246, 240, 224), (44, 92, 132), GOLD),
    "fels": ((112, 106, 102), (84, 80, 80), (244, 238, 226), KUPFER, (250, 248, 240)),
    "moos": ((116, 110, 104), (90, 86, 82), (244, 244, 230), (98, 148, 72), (250, 250, 240)),
    "eis": ((214, 236, 248), EIS3, (252, 252, 252), (206, 104, 62), (252, 252, 252)),
    "smaragd": ((96, 66, 42), (112, 106, 102), (246, 240, 226), (30, 110, 84), GOLD),
}
SOCKEL = {"stein", "fels", "moos", "eis", "smaragd"}          # Bett auf einem Sockel aus Stein oder Eis


def bett(art="messing"):
    """Doppelbett, Kopfteil an der Nordseite (2 x 2 Felder). Eine Stelle bett je Bett."""
    kopf, gest, laken, decke, kissen = BETT[art]

    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T - 4, (x + w) * T - 2, (y + h) * T - 4
        room.spot("bett", (x + w / 2) * T, (y + h / 2) * T)

        def draw(d, im):
            room.shadow(a, b + 10, c, e + 4)
            if art in SOCKEL:          # Sockel aus Stein oder Eis, breiter als die Matratze
                F.box(d, a - 2, b + 16, c + 2, e + 5, 7, gest, dark(gest, 0.78))
                if art == "eis":
                    d.rectangle([a, e - 2, c, e + 1], fill=GLUT); d.line([(a + 2, e - 3), (c - 2, e - 3)], fill=(255, 190, 90))            # Heizband unter der Matratze
                    for q in range(int(a) + 3, int(c), 9): d.line([(q, b + 12), (q + 3, b + 16)], fill=(255, 255, 255))
                if art == "stein":
                    for q in range(int(a) + 2, int(c), 8): d.rectangle([q, e, q + 5, e + 3], fill=[(44, 92, 132), GOLD, (150, 60, 44)][(q // 8) % 3])
            if art == "messing":                                 # Gitter aus Messingrohr
                for q in range(int(a) + 2, int(c), 8): d.line([(q, b - 12), (q, b + 4)], fill=MESSING, width=2)
                d.line([(a, b - 12), (c, b - 12)], fill=lite(MESSING, 40), width=3); d.line([(a, b + 3), (c, b + 3)], fill=dark(MESSING, 0.7), width=2)
                for q in (a, c): d.ellipse([q - 3, b - 16, q + 3, b - 10], fill=lite(MESSING, 50), outline=INK)
            elif art == "koje":                                  # Kojenwand mit rundem Messinglicht
                d.rectangle([a - 2, b - 16, c + 2, b + 4], fill=kopf, outline=INK)
                for q in range(int(a) + 6, int(c), 9): d.line([(q, b - 15), (q, b + 3)], fill=dark(kopf, 0.78))
                d.ellipse([(a + c) / 2 - 5, b - 12, (a + c) / 2 + 5, b - 2], fill=(255, 236, 170), outline=MESSING, width=2)
            elif art == "stein":                                 # Kopfteil mit Sonnenscheibe und Flügeln
                d.rectangle([a - 2, b - 14, c + 2, b + 4], fill=kopf, outline=INK); m = (a + c) / 2
                d.polygon([(m - 22, b - 3), (m - 6, b - 9), (m - 6, b - 4)], fill=(44, 92, 132)); d.polygon([(m + 22, b - 3), (m + 6, b - 9), (m + 6, b - 4)], fill=(44, 92, 132))
                d.ellipse([m - 6, b - 12, m + 6, b], fill=GOLD, outline=(150, 110, 40))
            elif art == "eis":
                d.rectangle([a - 2, b - 12, c + 2, b + 4], fill=kopf, outline=EIS3); d.line([(a + 2, b - 9), (c - 6, b - 9)], fill=(255, 255, 255))
                d.rectangle([c - 9, b - 9, c - 2, b - 1], fill=STAHL2, outline=INK); d.point((c - 7, b - 6), fill=GLUT); d.point((c - 4, b - 6), fill=(60, 220, 120))      # Regler der Bettheizung
            else:
                d.rectangle([a - 2, b - 12, c + 2, b + 4], fill=kopf, outline=INK); d.line([(a, b + 2), (c, b + 2)], fill=lite(kopf, 30), width=2)
            F.box(d, a, b + 12, c, e + 4 if art not in SOCKEL else e - 2, 8, laken, dark(laken, 0.88))
            for i in range(2):
                q = a + 4 + i * (c - a - 8) / 2
                d.rounded_rectangle([q, b + 6, q + (c - a - 8) / 2 - 4, b + 17], 3, fill=(255, 255, 255), outline=(190, 190, 190))
                d.rounded_rectangle([q + 4, b + 11, q + (c - a - 8) / 2 - 8, b + 19], 2, fill=kissen, outline=dark(kissen, 0.6))
            u = e - 6 if art not in SOCKEL else e - 12
            d.rectangle([a + 1, b + 24, c - 1, u], fill=decke, outline=dark(decke, 0.7)); d.line([(a + 2, b + 27), (c - 2, b + 27)], fill=lite(decke, 34), width=2)
            if art in ("eis", "moos"):                           # Fell aus Kunstfaser bzw. Moosdecke: Zotteln
                for q in range(int(a) + 3, int(c) - 2, 4):
                    for v in range(int(b) + 30, int(u) - 1, 5): d.line([(q + (v % 2), v), (q + (v % 2) + 1, v + 2)], fill=dark(decke, 0.82))
            if art == "koje":
                for v in range(int(b) + 31, int(u) - 2, 6): d.line([(a + 2, v), (c - 2, v)], fill=(250, 250, 246))
            if art == "stein":
                for q in range(int(a) + 4, int(c) - 2, 8): d.rectangle([q, b + 30, q + 3, u - 2], fill=GOLD)
        room.add(e + 4, draw)
        room.lamp((a + c) / 2, b + 8, 54, 0.6)
        if art == "eis": room.lamp((a + c) / 2, e, 60, 1.0)
        if art == "himmel":                                      # Moskitonetz auf vier Pfosten (Deck-Ebene)
            def netz(d, im):
                for q in (a + 1, c - 1): d.line([(q, b - 22), (q, b + 6)], fill=(150, 110, 70, 255), width=2)
                d.polygon([(a - 2, b - 22), (c + 2, b - 22), (c + 5, e - 16), (a - 5, e - 16)], fill=(255, 255, 255, 70), outline=(240, 236, 226, 230))
                for q in range(int(a) + 4, int(c), 7): d.line([(q, b - 21), (q + (q - (a + c) / 2) * 0.1, e - 17)], fill=(255, 255, 255, 120))
                d.rectangle([a - 3, b - 25, c + 3, b - 21], fill=(176, 138, 90, 255), outline=INK + (255,))
            room.top(netz)
    return item


def nest():
    """Rundes Bett aus geflochtenen Wurzeln (2 x 2 Felder)"""
    def item(room, x, y, w, h):
        cx, cy = (x + w / 2) * T, (y + h / 2) * T; rx, ry = w * T / 2 - 3, h * T / 2 - 6
        room.spot("bett", cx, cy)

        def draw(d, im):
            room.shadow(cx - rx, cy - ry + 4, cx + rx, cy + ry + 6, 1)
            d.ellipse([cx - rx, cy - ry + 6, cx + rx, cy + ry + 6], fill=(84, 58, 38), outline=INK)
            d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(132, 96, 60), outline=INK)
            for k in range(22):                                  # Flechtwerk
                t = k * math.tau / 22
                d.line([(cx + math.cos(t) * rx, cy + math.sin(t) * ry), (cx + math.cos(t + 0.5) * (rx - 7), cy + math.sin(t + 0.5) * (ry - 6))], fill=(96, 66, 42) if k % 2 else (170, 130, 84), width=2)
            d.ellipse([cx - rx + 7, cy - ry + 6, cx + rx - 7, cy + ry - 6], fill=(240, 236, 220), outline=(170, 160, 130))
            d.pieslice([cx - rx + 7, cy - ry + 6, cx + rx - 7, cy + ry - 6], 10, 170, fill=(98, 148, 72), outline=(62, 108, 54))
            for k in (-11, 9): d.rounded_rectangle([cx + k - 8, cy - ry + 9, cx + k + 8, cy - ry + 18], 3, fill=(255, 255, 255), outline=(190, 190, 190))
            for k in range(5): d.ellipse([cx - 18 + k * 9, cy + 6 + (k % 2) * 3, cx - 14 + k * 9, cy + 10 + (k % 2) * 3], fill=(126, 172, 86))
        room.add(cy + ry + 6, draw); room.lamp(cx, cy - 6, 60, 0.6)
    return item


def haengematte():
    """Hängematte zwischen zwei Pfosten, quer (Stück w x 1). Stelle liege."""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h)
        room.spot("liege", (a + c) / 2, (b + e) / 2, 0)

        def draw(d, im):
            room.shadow(a + 6, b + 14, c - 6, e - 2)
            for q in (a + 3, c - 3): d.rectangle([q - 2, b - 10, q + 2, e - 3], fill=(120, 90, 60), outline=INK)
            d.polygon([(a + 4, b + 2), (a + 16, b - 2), (c - 16, b - 2), (c - 4, b + 2), (c - 14, e - 8), (a + 14, e - 8)], fill=(246, 238, 214), outline=(170, 150, 110))
            for i, q in enumerate(range(int(a) + 14, int(c) - 12, 7)): d.line([(q, b - 1), (q, e - 9)], fill=[(60, 150, 140), (226, 150, 76), (246, 238, 214)][i % 3], width=2)
            d.rounded_rectangle([a + 16, b + 2, a + 30, b + 12], 3, fill=(60, 150, 140), outline=INK)
        room.add(e - 2, draw)
    return item


# ====================== Bad ======================
def wanne(art="kupfer"):
    """Badewanne: kupfer (2 x 1), stein (3 x 2, aus dem Fels gehauen), holz (2 x 2, Zuber). Stelle geraet wanne."""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h)
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "wanne")

        def draw(d, im):
            room.shadow(a + 2, b + 8, c - 2, e - 1, art == "holz")
            if art == "kupfer":
                d.rounded_rectangle([a + 2, b + 6, c - 2, e - 1], 9, fill=dark(KUPFER, 0.7), outline=INK)
                d.rounded_rectangle([a + 2, b + 1, c - 2, e - 8], 9, fill=KUPFER, outline=INK); d.rounded_rectangle([a + 6, b + 4, c - 6, e - 12], 7, fill=WASSER, outline=PATINA)
                d.line([(a + 8, b + 3), (c - 12, b + 3)], fill=lite(KUPFER, 60)); d.rectangle([c - 9, b - 4, c - 6, b + 5], fill=MESSING, outline=INK); d.ellipse([c - 12, b - 7, c - 3, b - 2], fill=MESSING, outline=INK)
                for q in (a + 8, c - 10): d.rectangle([q, e - 3, q + 3, e + 1], fill=MESSING, outline=INK)
            elif art == "holz":
                d.ellipse([a + 3, b + 8, c - 3, e - 1], fill=(104, 72, 46), outline=INK); d.ellipse([a + 3, b, c - 3, e - 10], fill=(176, 130, 84), outline=INK)
                d.ellipse([a + 8, b + 4, c - 8, e - 15], fill=WASSER, outline=(70, 150, 170))
                for q in range(int(a) + 8, int(c) - 4, 8): d.line([(q, e - 12 + abs(q - (a + c) / 2) * -0.12), (q, e - 2 + abs(q - (a + c) / 2) * -0.12)], fill=(84, 56, 34))
                d.arc([a + 3, b + 8, c - 3, e - 1], 10, 170, fill=GUSS, width=2)
            else:
                d.rounded_rectangle([a + 1, b + 2, c - 1, e - 1], 12, fill=(96, 92, 90), outline=INK)
                d.rounded_rectangle([a + 1, b - 4, c - 1, e - 8], 12, fill=(150, 144, 138), outline=INK)
                d.rounded_rectangle([a + 8, b + 2, c - 8, e - 15], 10, fill=WASSER, outline=(70, 150, 170))
                d.rounded_rectangle([a + 11, b + 5, c - 30, b + 12], 4, fill=(190, 240, 244))
                for q in range(int(a) + 16, int(c) - 12, 13): d.arc([q, b + 14, q + 9, b + 20], 190, 350, fill=(236, 250, 252))
                d.rectangle([a + 12, e - 7, a + 30, e - 2], fill=(170, 164, 158), outline=INK)                # Stufe
                d.rectangle([c - 12, b - 9, c - 8, b + 3], fill=MESSING, outline=INK)
                for q in (a + 5, c - 7): d.rectangle([q, b - 8, q + 2, b - 3], fill=(250, 246, 230)); d.point((q + 1, b - 9), fill=(255, 200, 60))      # Kerzen auf dem Rand
        room.add(e - 1, draw)
        if art == "stein":
            room.top(lambda d, im: [d.ellipse([a + 14 + k * 22, b - 20 - (k % 2) * 7, a + 30 + k * 22, b - 8 - (k % 2) * 7], fill=(255, 255, 255, 60)) for k in range(max(1, w))])     # Dampf
    return item


def waschtisch(art="kupfer"):
    """Waschgelegenheit auf einem Feld. Stelle geraet waschbecken."""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "waschbecken")
        fuss, schale = {"kupfer": (GUSS, KUPFER), "stein": ((150, 144, 138), (190, 184, 176)), "sand": (SAND3, SAND), "holz": ((120, 84, 52), (240, 240, 236)), "metall": (STAHL2, (200, 208, 216)), "wurzel": ((104, 74, 48), (170, 130, 84))}[art]

        def draw(d, im):
            room.shadow(a + 6, b + 14, a + 26, b + 30)
            F.box(d, a + 6, b + 18, a + 26, b + 30, 12, fuss, dark(fuss, 0.75))
            d.ellipse([a + 5, b + 1, a + 27, b + 15], fill=schale, outline=INK); d.ellipse([a + 9, b + 4, a + 23, b + 12], fill=WASSER, outline=dark(schale, 0.6))
            d.rectangle([a + 15, b - 5, a + 17, b + 4], fill=MESSING if art != "metall" else STAHL, outline=INK)
            d.rounded_rectangle([a + 21, b + 14, a + 28, b + 19], 2, fill=(252, 252, 252), outline=(180, 180, 180))
        room.add(b + 30, draw)
    return item


# ====================== Reich der Maschinen ======================
def ofen():
    """Kesselofen des Ingenieurs (2 x 2): genieteter Kessel, Feuertür mit Glut, Rauchrohr in die Wand. Stelle geraet ofen."""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h); m = (a + c) / 2
        room.spot("geraet", m, (b + e) / 2, "ofen")

        def draw(d, im):
            room.shadow(a + 4, b + 14, c - 4, e - 2)
            d.rectangle([m - 5, b - 30, m + 5, b + 4], fill=GUSS, outline=INK); d.rectangle([m - 7, b - 12, m + 7, b - 8], fill=MESSING, outline=INK)
            d.rounded_rectangle([a + 5, b - 2, c - 5, e - 3], 12, fill=(62, 64, 68), outline=INK)
            d.ellipse([a + 5, b - 8, c - 5, b + 10], fill=(84, 86, 92), outline=INK)
            for v in (b + 16, e - 12): d.line([(a + 6, v), (c - 6, v)], fill=MESSING, width=2)
            for q in range(int(a) + 9, int(c) - 6, 6): d.point((q, b + 13), fill=(150, 154, 160)); d.point((q, e - 9), fill=(150, 154, 160))
            d.rounded_rectangle([m - 11, e - 28, m + 11, e - 14], 3, fill=(30, 18, 14), outline=INK)
            for k in range(4): d.polygon([(m - 9 + k * 5, e - 15), (m - 7 + k * 5, e - 24 - (k % 2) * 3), (m - 5 + k * 5, e - 15)], fill=[GLUT, (255, 190, 70)][k % 2])
            for q in range(int(m) - 9, int(m) + 10, 4): d.line([(q, e - 27), (q, e - 15)], fill=GUSS)
            d.ellipse([c - 17, b + 20, c - 7, b + 30], fill=(250, 248, 240), outline=MESSING, width=2); d.line([(c - 12, b + 25), (c - 9, b + 22)], fill=SIGNAL)
        room.add(e - 3, draw); room.lamp(m, e, 80, 1.0)
    return item


def zeichentisch():
    """Zeichentisch mit Blaupause, Messinglampe und Hocker (2 x 1). Stellen sitz, geraet zeichentisch."""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h)
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "zeichentisch"); room.spot("sitz", (a + c) / 2, e + 8)

        def draw(d, im):
            room.shadow(a + 2, b + 10, c - 2, e - 3)
            F.box(d, a + 2, b + 16, c - 2, e - 3, 12, (150, 104, 62), (96, 66, 42))
            d.polygon([(a + 6, b + 3), (c - 12, b + 1), (c - 10, b + 15), (a + 8, b + 17)], fill=(44, 92, 150), outline=INK)
            d.ellipse([a + 14, b + 4, a + 26, b + 14], outline=(220, 236, 250)); d.line([(a + 20, b + 9), (c - 16, b + 6)], fill=(220, 236, 250)); d.line([(a + 30, b + 13), (c - 14, b + 12)], fill=(220, 236, 250))
            d.line([(c - 8, b + 14), (c - 6, b - 6), (c - 16, b - 10)], fill=MESSING, width=2); d.polygon([(c - 22, b - 12), (c - 12, b - 12), (c - 14, b - 6), (c - 20, b - 6)], fill=PATINA, outline=INK)
            d.ellipse([(a + c) / 2 - 7, e + 1, (a + c) / 2 + 7, e + 13], fill=(96, 54, 40), outline=INK)
        room.add(e + 13, draw); room.lamp(c - 16, b + 8, 44, 0.7)
    return item


def werkbank():
    """Werkbank des Ingenieurs (3 x 1): Holzplatte auf Gusseisen, Schraubstock, Zahnräder, Ölkanne. Stelle geraet werkbank."""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h)
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "werkbank")

        def draw(d, im):
            room.shadow(a + 2, b + 10, c - 2, e - 2)
            F.box(d, a + 2, b + 18, c - 2, e - 2, 15, (166, 120, 74), GUSS)
            for v in (b + 8, b + 13): d.line([(a + 3, v), (c - 3, v)], fill=(134, 94, 58))
            for q in range(int(a) + 10, int(c) - 20, 28): d.rectangle([q, e - 10, q + 22, e - 4], fill=(62, 64, 68), outline=INK); d.rectangle([q + 9, e - 8, q + 13, e - 7], fill=MESSING)
            d.rectangle([a + 8, b - 4, a + 22, b + 4], fill=(96, 110, 118), outline=INK); d.rectangle([a + 13, b + 4, a + 17, b + 9], fill=(70, 80, 88), outline=INK); d.line([(a + 4, b), (a + 27, b)], fill=(200, 204, 210))
            zahnrad(d, a + 42, b + 7, 8, MESSING); zahnrad(d, a + 56, b + 9, 5, KUPFER)
            d.polygon([(c - 24, b + 11), (c - 21, b), (c - 15, b), (c - 12, b + 11)], fill=PATINA, outline=INK); d.line([(c - 15, b + 3), (c - 6, b - 4)], fill=PATINA, width=2)
        room.add(e - 2, draw)
    return item


def zahnrad(d, m, n, r, col):
    for k in range(8): t = k * math.tau / 8; d.rectangle([m + math.cos(t) * r - 2, n + math.sin(t) * r - 2, m + math.cos(t) * r + 2, n + math.sin(t) * r + 2], fill=col, outline=INK)
    d.ellipse([m - r, n - r, m + r, n + r], fill=col, outline=INK); d.ellipse([m - r * 0.35, n - r * 0.35, m + r * 0.35, n + r * 0.35], fill=GUSS, outline=INK)


def dampfpumpe():
    """Alte Dampfpumpe unter der Station (4 x 2): Schwungrad, Kolben, Kupferkessel mit Kuppel auf genietetem Sockel. Stellen geraet dampfpumpe, dampf."""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h)
        room.spot("geraet", (a + c) / 2, b + 16, "dampfpumpe"); room.spot("dampf", c - 18, b + 4)          # Platz des Heizers: das freie Feld nördlich

        def draw(d, im):
            room.shadow(a + 2, b + 24, c - 2, e - 2)
            F.box(d, a + 2, e - 16, c - 2, e - 3, 12, (84, 88, 94), GUSS)
            for q in range(int(a) + 8, int(c) - 4, 10): d.point((q, e - 8), fill=(170, 174, 180))
            m, n, r = a + 28, b + 20, 25                                                        # Schwungrad
            d.ellipse([m - r, n - r, m + r, n + r], outline=INK, width=8); d.ellipse([m - r + 1, n - r + 1, m + r - 1, n + r - 1], outline=(150, 44, 40), width=6)
            for k in range(6): t = k * math.tau / 6 + 0.3; d.line([(m, n), (m + math.cos(t) * (r - 6), n + math.sin(t) * (r - 6))], fill=(120, 36, 34), width=3)
            d.ellipse([m - 5, n - 5, m + 5, n + 5], fill=MESSING, outline=INK)
            d.line([(m + 6, n + 8), (a + 74, n + 4)], fill=(206, 210, 216), width=4); d.ellipse([m + 3, n + 5, m + 10, n + 12], fill=MESSING, outline=INK)       # Pleuel
            d.rectangle([a + 62, n - 6, a + 88, n + 14], fill=(112, 118, 124), outline=INK)          # Zylinder
            for q in (a + 66, a + 84): d.rectangle([q - 2, n - 9, q + 2, n + 17], fill=MESSING, outline=INK)
            k0, k1 = c - 36, c - 6                                                              # Kupferkessel
            d.rectangle([k0, b + 2, k1, e - 18], fill=KUPFER, outline=INK); d.rectangle([k0 + 3, b + 3, k0 + 7, e - 19], fill=lite(KUPFER, 44)); d.rectangle([k1 - 6, b + 3, k1 - 1, e - 19], fill=dark(KUPFER, 0.8))
            d.pieslice([k0, b - 14, k1, b + 18], 180, 360, fill=lite(KUPFER, 16), outline=INK); d.ellipse([k0 + 11, b - 20, k0 + 19, b - 12], fill=MESSING, outline=INK)
            for v in (b + 8, e - 26): d.rectangle([k0 - 1, v, k1 + 1, v + 3], fill=MESSING, outline=INK)
            d.ellipse([k0 + 9, b + 14, k0 + 21, b + 26], fill=(250, 248, 238), outline=MESSING, width=2); d.line([(k0 + 15, b + 20), (k0 + 18, b + 16)], fill=SIGNAL)
            d.line([(a + 88, n + 2), (k0, n + 2)], fill=KUPFER, width=5); d.line([(a + 88, n), (k0, n)], fill=lite(KUPFER, 50))
        room.add(e - 3, draw)
        room.top(lambda d, im: [d.ellipse([c - 28 + k * 5, b - 30 - k * 9, c - 12 + k * 5, b - 16 - k * 9], fill=(255, 255, 255, 84 - k * 22)) for k in range(3)])
    return item


def rohre(ventil=False, uhr=False):
    """Schwere Rohre an der Wand: Kupfer, Messing, Gusseisen, mit Flanschen; ventil = rotes Handrad, uhr = Manometer."""
    def deco(room, d, im, px, py, pw, ph):
        for v, dk, col in ((py + 12, 4, KUPFER), (py + 26, 3, MESSING), (py + ph - 18, 5, (70, 72, 78))):
            d.rectangle([px, v - dk, px + pw - 1, v + dk], fill=col, outline=INK); d.line([(px, v - dk + 1), (px + pw - 1, v - dk + 1)], fill=lite(col, 50))
            for q in range(int(px) + 8, int(px + pw), 32): d.rectangle([q - 2, v - dk - 2, q + 2, v + dk + 2], fill=dark(col, 0.75), outline=INK)
        m = px + pw / 2
        d.rectangle([m - 3, py + 12, m + 3, py + 26], fill=KUPFER, outline=INK)
        if ventil:
            d.ellipse([m - 8, py + 13, m + 8, py + 29], outline=SIGNAL, width=3); d.line([(m - 7, py + 21), (m + 7, py + 21)], fill=SIGNAL, width=2); d.line([(m, py + 14), (m, py + 28)], fill=SIGNAL, width=2)
            d.ellipse([m - 2, py + 19, m + 2, py + 23], fill=MESSING, outline=INK)
        if uhr:
            d.ellipse([m - 9, py + 30, m + 9, py + 48], fill=(250, 248, 238), outline=MESSING, width=2); d.line([(m, py + 39), (m + 5, py + 34)], fill=SIGNAL, width=1)
            for k in range(5): t = math.pi * (1 + k / 4); d.point((m + math.cos(t) * 6, py + 39 + math.sin(t) * 6), fill=INK)
    return deco


def bullauge():
    """Rundes Bullauge mit Messingring und Bolzen (zwei Felder breit), Blick auf die Schienen des Sturzes der Maschine."""
    def deco(room, d, im, px, py, pw, ph):
        m, n = px + pw / 2, py + ph / 2 - 3; r = min(pw, ph) / 2 - 7
        S = int(2 * r); v = Image.new("RGBA", (S, S)); dv = ImageDraw.Draw(v)
        dv.rectangle([0, 0, S, S], fill=(34, 30, 34)); dv.rectangle([0, S * 0.62, S, S], fill=(60, 34, 26))
        for k in range(6): dv.rectangle([k * S / 5 - 3, S * 0.2, k * S / 5 + 1, S * 0.7], fill=(58, 54, 58))            # Stützen im Dunkel der Halle
        for q in range(-4, S + 4, 7): dv.line([(q, S * 0.52), (q + 5, S * 0.66)], fill=(104, 72, 46), width=2)          # Schwellen
        for v_ in (S * 0.5, S * 0.64): dv.line([(0, v_), (S, v_ + 2)], fill=(206, 210, 216), width=2)                   # zwei Schienen
        dv.rounded_rectangle([S * 0.5, S * 0.28, S * 1.2, S * 0.52], 4, fill=(150, 44, 36), outline=(20, 18, 20)); dv.rectangle([S * 0.58, S * 0.33, S * 0.8, S * 0.42], fill=MESSING)
        for q in (S * 0.6, S * 0.86): dv.ellipse([q - 5, S * 0.46, q + 5, S * 0.58], fill=(30, 30, 34), outline=(200, 204, 210))
        dv.ellipse([S * 0.1, S * 0.74, S * 0.5, S * 1.1], fill=GLUT + (255,)); dv.ellipse([S * 0.2, S * 0.82, S * 0.4, S * 1.0], fill=(255, 200, 90))
        mk = Image.new("L", (S, S), 0); ImageDraw.Draw(mk).ellipse([0, 0, S - 1, S - 1], fill=255)
        im.paste(v, (int(m - r), int(n - r)), mk)
        d.ellipse([m - r - 5, n - r - 5, m + r + 5, n + r + 5], outline=INK, width=1); d.ellipse([m - r - 4, n - r - 4, m + r + 4, n + r + 4], outline=MESSING, width=5)
        d.ellipse([m - r, n - r, m + r, n + r], outline=dark(MESSING, 0.6))
        for k in range(8): t = k * math.tau / 8 + 0.39; d.ellipse([m + math.cos(t) * (r + 2) - 2, n + math.sin(t) * (r + 2) - 2, m + math.cos(t) * (r + 2) + 2, n + math.sin(t) * (r + 2) + 2], fill=lite(MESSING, 60), outline=INK)
        d.arc([m - r + 3, n - r + 3, m + r - 3, n + r - 3], 200, 260, fill=(255, 255, 255))
        room.lamp(m, py + ph + 10, 56, 0.6)
    return deco


def blaupause():
    """Tafel mit technischer Zeichnung (ohne Schrift)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + 8, px + pw - 4, py + ph - 22
        d.rectangle([a, b, c, e], fill=(40, 84, 140), outline=MESSING, width=2); m = (a + c) / 2
        d.ellipse([m - 9, b + 5, m + 9, b + 23], outline=(220, 236, 250)); d.ellipse([m - 3, b + 11, m + 3, b + 17], outline=(220, 236, 250))
        for k in range(8): t = k * math.tau / 8; d.line([(m + math.cos(t) * 9, b + 14 + math.sin(t) * 9), (m + math.cos(t) * 12, b + 14 + math.sin(t) * 12)], fill=(220, 236, 250))
        d.line([(a + 4, e - 5), (c - 4, e - 5)], fill=(220, 236, 250)); d.line([(a + 4, e - 9), (m, e - 9)], fill=(220, 236, 250))
    return deco


def dampf():
    """Dampf in einer schmalen Spalte im Boden (walk=True setzen): glühender Riss, Schwaden auf der Deck-Ebene. Stelle dampf."""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h)
        room.spot("dampf", (a + c) / 2, (b + e) / 2)

        def draw(d, im):
            pts = [(a + 3 + k * (c - a - 6) / 6, b + (e - b) / 2 + ((k * 7) % 9) - 4) for k in range(7)]
            d.line(pts, fill=(255, 150, 60), width=5); d.line(pts, fill=(24, 18, 18), width=3); d.line(pts, fill=GLUT, width=1)
        room.add(b - 900, draw)
        room.top(lambda d, im: [d.ellipse([a + 2 + k * 9, b - 14 - (k % 3) * 9, a + 20 + k * 9, b + 2 - (k % 3) * 9], fill=(255, 255, 255, 52 + (k % 2) * 26)) for k in range(max(2, w * 3))])
        room.lamp((a + c) / 2, (b + e) / 2, 44, 0.8)
    return item


def rohrdecke(room, punkte, col=KUPFER, dick=7):
    """Rohr unter der Decke durch die Feldpunkte (Deck-Ebene), mit Flanschen"""
    pts = [(x * T, y * T) for x, y in punkte]

    def top(d, im):
        d.line(pts, fill=dark(col, 0.55) + (255,), width=dick + 2); d.line(pts, fill=col + (255,), width=dick)
        d.line([(p[0] - 1, p[1] - dick // 2 + 1) for p in pts], fill=lite(col, 60) + (255,), width=1)
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(1, int(math.hypot(x1 - x0, y1 - y0) / 56))
            for k in range(1, n + 1):
                qx, qy = x0 + (x1 - x0) * k / (n + 1), y0 + (y1 - y0) * k / (n + 1)
                d.rectangle([qx - (3 if y0 == y1 else dick // 2 + 2), qy - (dick // 2 + 2 if y0 == y1 else 3), qx + (3 if y0 == y1 else dick // 2 + 2), qy + (dick // 2 + 2 if y0 == y1 else 3)], fill=MESSING + (255,), outline=INK + (255,))
    room.top(top)


def spind():
    """Stahlspind des Wartungstrupps (ein Feld)"""
    def item(room, x, y, w, h):
        a, b, e = x * T, y * T, (y + h) * T
        room.spot("geraet", a + 16, b + 16, "spind")

        def draw(d, im):
            room.shadow(a + 4, b + 10, a + 28, e - 2)
            d.rectangle([a + 3, b - 22, a + 29, e - 2], fill=PATINA, outline=INK); d.line([(a + 16, b - 21), (a + 16, e - 3)], fill=INK)
            for q in (a + 6, a + 19):
                for v in (b - 18, b - 15, b - 12): d.line([(q, v), (q + 7, v)], fill=dark(PATINA, 0.6))
                d.rectangle([q + 6, b + 2, q + 8, b + 7], fill=MESSING)
        room.add(e - 2, draw)
    return item


def kiste(art="see"):
    """Truhe oder Kiste auf einem Feld: see | werkzeug | expedition | schatz | holz. Stelle geraet truhe."""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "truhe")

        def draw(d, im):
            room.shadow(a + 4, b + 14, a + 28, b + 29)
            if art == "werkzeug":
                F.box(d, a + 4, b + 18, a + 28, b + 29, 9, (170, 44, 40), (120, 30, 30)); d.rectangle([a + 7, b + 10, a + 25, b + 16], fill=(40, 42, 48), outline=INK)
                d.line([(a + 9, b + 12), (a + 16, b + 14)], fill=(200, 204, 210), width=2); d.line([(a + 18, b + 11), (a + 23, b + 15)], fill=MESSING, width=2)
            elif art == "expedition":
                F.box(d, a + 3, b + 16, a + 29, b + 29, 11, (190, 198, 206), (140, 148, 158)); d.rectangle([a + 3, b + 22, a + 29, b + 25], fill=(240, 130, 40))
                for q in (a + 6, a + 24): d.rectangle([q, b + 6, q + 2, b + 9], fill=STAHL2)
            elif art == "schatz":
                F.box(d, a + 4, b + 18, a + 28, b + 29, 9, (120, 80, 46), (84, 54, 30)); d.rectangle([a + 4, b - 2, a + 28, b + 9], fill=(104, 68, 38), outline=INK)
                d.rectangle([a + 6, b + 9, a + 26, b + 17], fill=GOLD); d.line([(a + 8, b + 11), (a + 22, b + 11)], fill=(255, 240, 170))
                for q in (a + 10, a + 17, a + 22): d.point((q, b + 14), fill=(255, 255, 220))
                d.ellipse([a + 18, b + 7, a + 23, b + 12], fill=(60, 130, 200), outline=INK)
            elif art == "holz":
                F.box(d, a + 4, b + 18, a + 28, b + 29, 11, (196, 160, 108), (150, 116, 74))
                for q in range(a + 8, a + 27, 6): d.line([(q, b + 19), (q, b + 28)], fill=(120, 90, 56))
                d.line([(a + 5, b + 9), (a + 27, b + 16)], fill=(150, 116, 74))
            else:
                F.box(d, a + 3, b + 18, a + 29, b + 29, 10, (132, 92, 56), (96, 64, 38))
                for q in (a + 8, a + 22): d.rectangle([q, b + 8, q + 2, b + 28], fill=MESSING)
                d.rectangle([a + 14, b + 17, a + 18, b + 22], fill=MESSING, outline=INK)
        room.add(b + 29, draw)
        if art == "schatz": room.lamp(a + 16, b + 16, 40, 0.8)
    return item


# ====================== Hafenstadt ======================
def kamin():
    """Kamin aus Backstein mit Holzsims und Messinggitter, darauf ein Schiffsmodell (zwei Felder breit)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 12, px + pw - 3, py + ph - 2; m = (a + c) / 2
        d.rectangle([a, b, c, e], fill=(150, 86, 62), outline=INK)
        for v in range(int(b) + 4, int(e), 6):
            d.line([(a + 1, v), (c - 1, v)], fill=(104, 56, 42))
            for q in range(int(a) + 4 + (v // 6 % 2) * 6, int(c), 12): d.line([(q, v), (q, v + 6)], fill=(104, 56, 42))
        d.rectangle([a - 3, b - 4, c + 3, b + 1], fill=(120, 84, 52), outline=INK)
        d.polygon([(m - 12, b - 5), (m + 12, b - 5), (m + 8, b - 9), (m - 8, b - 9)], fill=(84, 56, 34), outline=INK); d.line([(m, b - 9), (m, b - 22)], fill=INK); d.polygon([(m + 1, b - 21), (m + 10, b - 11), (m + 1, b - 11)], fill=(250, 246, 232), outline=(150, 150, 150))
        d.rectangle([a + 9, b + 14, c - 9, e], fill=(24, 16, 14), outline=INK); d.pieslice([a + 9, b + 4, c - 9, b + 26], 180, 360, fill=(24, 16, 14), outline=INK)
        for k in range(6): d.polygon([(a + 14 + k * 6, e - 2), (a + 17 + k * 6, e - 14 - (k % 2) * 6), (a + 20 + k * 6, e - 2)], fill=[GLUT, (255, 196, 70), (240, 120, 40)][k % 3])
        d.rectangle([a + 12, e - 5, c - 12, e - 2], fill=(84, 56, 34))
        for q in range(int(a) + 10, int(c) - 8, 5): d.line([(q, e - 12), (q, e)], fill=MESSING)
        d.line([(a + 9, e - 12), (c - 9, e - 12)], fill=MESSING, width=2)
        room.lamp(m, py + ph + 12, 96, 1.0)
    return deco


def netz():
    """Fischernetz mit Glaskugeln und Seestern an der Wand"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 2, py + 8, px + pw - 2, py + ph - 16
        for k in range(-int((e - b) / 8), int((c - a) / 8) + 1):
            d.line([(max(a, a + k * 8), b + max(0, -k * 8)), (min(c, a + k * 8 + (e - b)), min(e, b + (c - a - k * 8)))], fill=(196, 170, 120))
            d.line([(min(c, c - k * 8), b + max(0, -k * 8)), (max(a, c - k * 8 - (e - b)), min(e, b + (c - a - k * 8)))], fill=(170, 144, 100))
        d.line([(a, b), (c, b)], fill=(120, 90, 60), width=2)
        for i, q in enumerate(range(int(a) + 9, int(c) - 6, 17)):
            v = b + 10 + (i * 11) % max(6, int(e - b - 18)); col = [(70, 150, 130), (70, 120, 190), (200, 160, 70)][i % 3]
            d.ellipse([q - 5, v - 5, q + 5, v + 5], fill=col, outline=INK); d.point((q - 2, v - 2), fill=(240, 250, 250))
        q, v = c - 12, e - 8
        for k in range(5): t = k * math.tau / 5 - 1.57; d.line([(q, v), (q + math.cos(t) * 6, v + math.sin(t) * 6)], fill=(226, 120, 80), width=2)
    return deco


def schiffslaterne():
    """Messinglaterne am Wandhaken"""
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2; b = py + ph - 44 if ph > T else py + 3
        d.line([(m - 8, b), (m, b), (m, b + 5)], fill=GUSS, width=2)
        d.polygon([(m - 6, b + 9), (m + 6, b + 9), (m + 4, b + 5), (m - 4, b + 5)], fill=MESSING, outline=INK)
        d.rectangle([m - 5, b + 9, m + 5, b + 22], fill=(255, 226, 150), outline=MESSING, width=2); d.line([(m, b + 10), (m, b + 21)], fill=MESSING); d.rectangle([m - 6, b + 22, m + 6, b + 25], fill=MESSING, outline=INK)
        room.lamp(m, py + ph + 10, 70, 1.0)
    return deco


def seekarte():
    """Seekarte auf Pergament: Küstenlinie und Kompassrose (ohne Schrift)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + 8, px + pw - 4, py + ph - 22
        d.rectangle([a, b, c, e], fill=(236, 222, 184), outline=(120, 84, 52), width=2)
        d.line([(a + 4, b + 8), (a + 10, b + 14), (a + 8, b + 22), (a + 16, e - 5)], fill=(120, 100, 70), width=2); d.polygon([(a + 4, b + 4), (a + 4, b + 8), (a + 10, b + 14), (a + 8, b + 22), (a + 16, e - 4), (a + 4, e - 4)], fill=(206, 190, 140))
        m, n = c - 9, b + 11
        for k in range(4): t = k * math.pi / 2; d.line([(m, n), (m + math.cos(t) * 6, n + math.sin(t) * 6)], fill=(150, 60, 50))
        d.ellipse([m - 2, n - 2, m + 2, n + 2], outline=INK)
        for k in range(3): d.line([(a + 14 + k * 3, e - 6 - k * 5), (a + 16 + k * 3, e - 7 - k * 5)], fill=(60, 110, 170))
    return deco


def kanalbogen():
    """Gemauerter Bogen, durch den der Kanal in die Grotte kommt: Dunkel, Eisengitter, Wasserlinie (drei Felder breit)"""
    def deco(room, d, im, px, py, pw, ph):
        a, c, e = px + 5, px + pw - 5, py + ph; b = py + 10
        d.pieslice([a, b, c, b + (c - a)], 180, 360, fill=(14, 20, 24), outline=INK); d.rectangle([a, b + (c - a) / 2, c, e], fill=(14, 20, 24))
        for k in range(9):
            t = math.pi * (1 + k / 8); r = (c - a) / 2 + 3; m = (a + c) / 2; n = b + (c - a) / 2
            d.line([(m + math.cos(t) * (r - 6), n + math.sin(t) * (r - 6)), (m + math.cos(t) * r, n + math.sin(t) * r)], fill=(92, 50, 38), width=2)
        d.arc([a - 3, b - 3, c + 3, b + (c - a) + 3], 180, 360, fill=(176, 110, 84), width=3)
        for q in range(int(a) + 7, int(c) - 2, 8): d.line([(q, b + 8 + abs(q - (a + c) / 2) * 0.3), (q, e)], fill=(70, 74, 80), width=2)
        d.line([(a + 1, e - 14), (c - 1, e - 14)], fill=(70, 74, 80), width=2)
        d.rectangle([a + 1, e - 7, c - 1, e], fill=(36, 74, 76)); d.line([(a + 4, e - 5), (c - 8, e - 5)], fill=(90, 150, 150))
    return deco


def fass():
    def item(room, x, y, w, h):
        a, b, e = x * T, y * T, (y + h) * T; m = a + T / 2

        def draw(d, im):
            room.shadow(m - 10, e - 9, m + 10, e - 2, 1)
            d.rectangle([m - 9, b - 4, m + 9, e - 4], fill=(136, 96, 60), outline=INK); d.ellipse([m - 9, b - 9, m + 9, b + 1], fill=(160, 116, 74), outline=INK)
            for v in (b + 4, e - 10): d.line([(m - 9, v), (m + 9, v)], fill=GUSS, width=2)
            for u in (m - 4, m + 3): d.line([(u, b), (u, e - 5)], fill=(104, 72, 44))
        room.add(e - 3, draw)
    return item


def steuerrad():
    """Altes Steuerrad auf seinem Pult (ein Feld). Stelle geraet steuerrad."""
    def item(room, x, y, w, h):
        a, b = x * T, y * T; m, n = a + 16, b + 4
        room.spot("geraet", m, b + 16, "steuerrad")

        def draw(d, im):
            room.shadow(a + 7, b + 18, a + 25, b + 30)
            F.box(d, a + 8, b + 22, a + 24, b + 30, 14, (150, 108, 68), (96, 64, 38)); d.rectangle([a + 11, b + 20, a + 21, b + 23], fill=MESSING, outline=INK)
            for k in range(8): t = k * math.tau / 8; d.line([(m, n), (m + math.cos(t) * 15, n + math.sin(t) * 15)], fill=(96, 64, 38), width=2); d.ellipse([m + math.cos(t) * 15 - 2, n + math.sin(t) * 15 - 2, m + math.cos(t) * 15 + 2, n + math.sin(t) * 15 + 2], fill=(150, 108, 68), outline=INK)
            d.ellipse([m - 11, n - 11, m + 11, n + 11], outline=INK, width=5); d.ellipse([m - 10, n - 10, m + 10, n + 10], outline=(176, 124, 74), width=3)
            d.ellipse([m - 4, n - 4, m + 4, n + 4], fill=MESSING, outline=INK)
        room.add(b + 30, draw)
    return item


def tau():
    """Aufgeschossenes Tau mit Poller"""
    def item(room, x, y, w, h):
        cx, cy = x * T + 16, y * T + 20

        def draw(d, im):
            room.shadow(cx - 11, cy - 5, cx + 11, cy + 9, 1)
            for r in (11, 8, 5): d.ellipse([cx - r, cy - r * 0.6, cx + r, cy + r * 0.6 + 3], outline=(196, 170, 120), width=2)
            d.rectangle([cx - 3, cy - 14, cx + 3, cy], fill=GUSS, outline=INK); d.ellipse([cx - 5, cy - 18, cx + 5, cy - 11], fill=(70, 72, 78), outline=INK)
        room.add(cy + 9, draw)
    return item


def kahn(poller=()):
    """Kleiner Kahn im Kanal, längs vertäut (ein Feld breit, drei hoch; Boden u-kanal setzen). poller: Felder der Poller am Kai für Bug- und
    Heckleine. Stelle boot."""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h); m = (a + c) / 2
        room.spot("boot", a - 8, (b + e) / 2, "kahn")

        def draw(d, im):
            d.polygon([(m, b + 3), (m + 11, b + 22), (m + 11, e - 10), (m + 7, e - 3), (m - 7, e - 3), (m - 11, e - 10), (m - 11, b + 22)], fill=(104, 72, 46), outline=INK)
            d.polygon([(m, b + 9), (m + 7, b + 24), (m + 7, e - 11), (m - 7, e - 11), (m - 7, b + 24)], fill=(150, 108, 68))
            for v in (b + 34, e - 26): d.rectangle([m - 8, v, m + 8, v + 5], fill=(176, 130, 84), outline=INK)
            d.line([(m + 3, b + 28), (m + 9, e - 18)], fill=(196, 160, 104), width=2)
            d.ellipse([m - 4, b + 14, m + 4, b + 22], fill=(255, 220, 130), outline=MESSING, width=2)                   # die Bootslaterne am Bug
        room.add(b - 600, draw); room.lamp(m, b + 18, 60, 0.9)
        for (px, py), (sx, sy) in zip(poller, ((m - 8, b + 26), (m - 8, e - 8))):          # vom Dollbord durchhängend um den Poller
            zx, zy = px * T + 18, py * T + 15; pts = [(sx, sy), ((sx + zx) / 2, (sy + zy) / 2 + 7), (zx, zy)]
            room.add(zy + 8, lambda d, im, pts=pts: (d.line(pts, fill=(84, 62, 40), width=3), d.line(pts, fill=(206, 180, 128), width=1)))
    return item


def poller():
    """Poller auf der Kaikante (Feld bleibt Möbel)"""
    def item(room, x, y, w, h):
        cx, cy = x * T + 16, y * T + 20
        room.add(cy + 6, lambda d, im: (room.shadow(cx - 6, cy - 2, cx + 6, cy + 6, 1), d.rectangle([cx - 4, cy - 12, cx + 4, cy + 4], fill=GUSS, outline=INK), d.ellipse([cx - 7, cy - 17, cx + 7, cy - 9], fill=(70, 72, 78), outline=INK),
                                        d.line([(cx - 4, cy - 4), (cx + 4, cy - 4)], fill=(196, 170, 120), width=2)))
    return item


def unterwasser():
    """Was hinter der Glaswand im Hafenbecken liegt (Stück auf dem Boden u-wasser): Fische, Ankerkette, Seegras"""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h)

        def draw(d, im):
            r = N.rnd(x * 31 + y * 7 + 5)
            for q in range(int(a) + 8, int(c) - 4, 13):
                for k in range(3): d.line([(q + k * 3, e - 2), (q + k * 3 + (k - 1) * 3, e - 14 - k * 5)], fill=[(40, 130, 100), (30, 100, 90), (70, 160, 110)][k], width=2)
            d.line([(a + 10, b), (a + 22, b + (e - b) * 0.55), (a + 16, e - 8)], fill=(60, 70, 80), width=3)
            d.arc([a + 6, e - 18, a + 26, e - 2], 0, 180, fill=(60, 70, 80), width=3)
            for i in range(max(4, w * h // 2)):
                qx, qy = a + 8 + r.random() * (c - a - 18), b + 8 + r.random() * (e - b - 26); col = [(240, 150, 60), (226, 226, 236), (250, 210, 90), (150, 190, 230)][i % 4]; s = 1 if i % 2 else -1
                d.ellipse([qx - 5, qy - 2, qx + 5, qy + 3], fill=col, outline=dark(col, 0.55)); d.polygon([(qx - 5 * s, qy), (qx - 9 * s, qy - 3), (qx - 9 * s, qy + 4)], fill=col); d.point((qx + 3 * s, qy), fill=INK)
            for i in range(w * h): d.ellipse([a + 5 + (i * 23) % (c - a - 8), b + 4 + (i * 37) % (e - b - 8), a + 7 + (i * 23) % (c - a - 8), b + 6 + (i * 37) % (e - b - 8)], outline=(190, 236, 246))
        room.add(b - 700, draw)
    return item


def glasdecke(room, x0, y0, x1, y1, art="wasser"):
    """Glasdecke über dem Feldrechteck (Deck-Ebene, durchscheinend). wasser: Sprossen, Lichtnetz und die Rümpfe der Boote, die über das Bett
    gleiten. polarlicht: grüne und violette Schleier, Sterne."""
    a, b, c, e = x0 * T, y0 * T - 4, (x1 + 1) * T, (y1 + 1) * T - 4; W, H = c - a, e - b          # Oberkante unter allem, was an der Wand hängt

    def top(d, im):
        Y, X = np.mgrid[0:H, 0:W]; arr = np.zeros((H, W, 4), np.uint8)
        if art == "wasser":
            v = N.fbm(X + a, Y + b, 34, 861, 2); v2 = N.fbm(X + a + 200, Y + b, 34, 862, 2)
            arr[...] = (40, 130, 170, 34)
            arr[(np.abs(v - 0.5) < 0.016) | (np.abs(v2 - 0.5) < 0.014)] = (200, 244, 250, 120)
            for mx, my, L, B in ((W * 0.34, H * 0.42, 74, 19), (W * 0.8, H * 0.7, 40, 12)):           # Bootsrümpfe von unten: spitz zulaufend
                u, w_ = (X - mx) / L, (Y - my) / B
                rumpf = (np.abs(u) < 1) & (np.abs(w_) < (1 - np.abs(u) ** 1.7))
                arr[rumpf] = (16, 44, 70, 150); arr[rumpf & (np.abs(w_) < 0.08)] = (10, 30, 50, 190)
        else:
            arr[...] = (10, 20, 60, 24)
            for k, (ph_, col) in enumerate(((0.0, (70, 240, 150)), (1.9, (60, 220, 190)), (3.6, (170, 110, 240)))):
                mitte = H * (0.3 + 0.2 * k) + np.sin(X / 23.0 + ph_) * 12 + np.sin(X / 9.0 + ph_ * 2) * 4
                s = np.clip(1 - np.abs(Y - mitte) / 15.0, 0, 1) * (0.6 + 0.4 * N.hash2(X // 3, 0 * Y, 863 + k))
                al = (s * 128).astype(np.uint8); m = al > arr[..., 3]
                arr[m, 0], arr[m, 1], arr[m, 2] = col; arr[..., 3] = np.maximum(arr[..., 3], al)
            st = N.hash2(X, Y, 864) < 0.004
            arr[st] = (255, 255, 255, 220)
        im.alpha_composite(Image.fromarray(arr, "RGBA"), (int(a), int(b)))
        for q in range(int(a), int(c) + 1, 2 * T): d.line([(q, b), (q, e)], fill=(226, 238, 244, 200), width=2)
        for v_ in (b, e): d.line([(a, v_), (c, v_)], fill=(226, 238, 244, 230), width=2)
        d.line([(a, (b + e) / 2), (c, (b + e) / 2)], fill=(226, 238, 244, 150))
    room.top(top)


# ====================== Dschungel, Pyramide ======================
def glasfront(blick="pyramide"):
    """Glasfront über die ganze Wandfläche. blick: pyramide | unterwasser | wasserfall."""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = int(px + 2), int(py + 5), int(px + pw - 2), int(py + ph - 8); W, H = c - a, e - b
        v = Image.new("RGB", (W, H)); dv = ImageDraw.Draw(v)
        if blick == "pyramide":
            for k in range(H): dv.line([(0, k), (W, k)], fill=(150 + k, 206 + k // 2, 236))
            m = W * 0.56
            for s in range(6):                                                # Stufenpyramide aus Sandstein mit der Rinne der Wildwasserbahn
                hw = 16 + s * 13; y0 = 5 + s * 6
                dv.rectangle([m - hw, y0, m + hw, y0 + 6], fill=lite(SAND, 14) if s % 2 else SAND, outline=SAND3)
                dv.polygon([(m + hw - hw * 0.4, y0), (m + hw, y0), (m + hw, y0 + 6), (m + hw - hw * 0.3, y0 + 6)], fill=SAND2)
            dv.polygon([(m - 5, 0), (m + 5, 0), (m + 9, 6), (m - 9, 6)], fill=GOLD, outline=SAND3)
            dv.line([(m - 2, 6), (m - 12, 40)], fill=(150, 220, 240), width=3); dv.ellipse([m - 19, 37, m - 5, 45], fill=(236, 250, 252))
            dv.line([(0, 9), (W, 3)], fill=(60, 62, 70)); dv.rounded_rectangle([W * 0.2, 6, W * 0.2 + 9, 16], 2, fill=(40, 130, 100), outline=(20, 30, 24))
            r = N.rnd(px + 11)
            for q in range(-6, W + 8, 9):                                     # Kronendach davor
                hh = 9 + int(r.integers(0, 9)); dv.ellipse([q - 9, H - hh, q + 9, H + 8], fill=[P.V2, P.V3, P.V1][q // 9 % 3], outline=P.V4)
            for q in range(14, W, 53): dv.line([(q, H - 14), (q - 7, H - 28)], fill=P.V1, width=2); dv.line([(q, H - 14), (q + 8, H - 26)], fill=P.V2, width=2)
        elif blick == "unterwasser":
            for k in range(H): dv.line([(0, k), (W, k)], fill=(46 - k // 3, 150 - k, 186 - k // 2))
            for q in range(-20, W, 37): dv.polygon([(q, 0), (q + 10, 0), (q + 30, H), (q + 14, H)], fill=(64, 168, 196))
            r = N.rnd(px + 17)
            for i in range(max(3, W // 22)):
                qx, qy = 8 + r.random() * (W - 16), 8 + r.random() * (H - 22); col = [(240, 150, 60), (226, 226, 236), (250, 210, 90), (150, 190, 230)][i % 4]; s = 1 if i % 2 else -1
                dv.ellipse([qx - 5, qy - 2, qx + 5, qy + 3], fill=col, outline=dark(col, 0.55)); dv.polygon([(qx - 5 * s, qy), (qx - 9 * s, qy - 3), (qx - 9 * s, qy + 4)], fill=col)
            for q in range(4, W, 11): dv.line([(q, H), (q + (q % 3) * 2 - 2, H - 9 - (q % 4) * 3)], fill=(30, 110, 90), width=2)
            dv.polygon([(W * 0.55, 0), (W * 0.95, 0), (W * 0.86, 7), (W * 0.62, 7)], fill=(14, 40, 64))        # ein Rumpf an der Oberfläche
        else:                                                                  # wasserfall: das Wasser fällt vor der Scheibe
            arr = np.zeros((H, W, 3), np.uint8); Y, X = np.mgrid[0:H, 0:W]; gx = X + a
            arr[:] = (120, 196, 214)
            s = N.hash2(gx // 2, 0 * Y, 865); t = N.fbm(gx * 4, Y + b, 30, 866, 2)
            arr[s > 0.55] = (176, 226, 236); arr[(s > 0.8) | (t > 0.62)] = (240, 250, 252); arr[s < 0.12] = (84, 160, 186)
            arr[(Y > H - 9) & (N.hash2(gx // 2, Y // 2, 867) < 0.6)] = (250, 255, 255)
            v = Image.fromarray(arr, "RGB"); dv = ImageDraw.Draw(v)
            for q0, q1 in ((0, 13), (W - 13, W)):                              # bemooster Fels an den Rändern
                dv.rectangle([q0, 0, q1, H], fill=(92, 96, 86))
                for k in range(0, H, 6): dv.ellipse([q0 + (k % 5), k, q0 + 9 + (k % 4), k + 7], fill=[(98, 148, 72), (64, 110, 56), (126, 172, 86)][k // 6 % 3])
        im.paste(v, (a, b))
        d.rectangle([a - 1, b - 1, c, e], outline=INK)
        rahmen = {"pyramide": (150, 110, 70), "unterwasser": MESSING, "wasserfall": (84, 80, 76)}[blick]
        n = max(1, round(W / 62))
        for k in range(n + 1): q = a + k * (W - 2) / n; d.rectangle([q - 1, b, q + 1, e], fill=rahmen)
        d.rectangle([a - 1, b - 2, c, b + 1], fill=rahmen); d.rectangle([a - 2, e - 1, c + 1, e + 3], fill=dark(rahmen, 0.8), outline=INK)
        d.line([(a + 6, b + 5), (a + 18, b + 5)], fill=(255, 255, 255))
        room.lamp((a + c) / 2, py + ph + 16, max(60, W * 0.5), {"pyramide": 0.8, "unterwasser": 0.5, "wasserfall": 0.6}[blick])
    return deco


def wasserwand():
    """Die Wasserwand als vierte Wand: Hinter einer rahmenlosen Glasfront (Stoßfugen alle zwei Felder, Schiene in der Felsschwelle) fällt das Wasser
    über die ganze Fläche, unten Gischt, von unten grün und golden angestrahlt."""
    def deco(room, d, im, px, py, pw, ph):
        a, b, W, H = int(px), int(py + 2), int(pw), int(ph - 2)
        Y, X = np.mgrid[0:H, 0:W]; gx = X + a; arr = np.zeros((H, W, 3), np.float32)
        arr[:] = (112, 190, 208)
        s = N.hash2(gx // 2, 0 * Y, 868); t = N.fbm(gx * 4, Y * 0.6 + b, 34, 869, 2)
        arr[s > 0.5] = (168, 222, 232); arr[(s > 0.78) | (t > 0.63)] = (240, 250, 252); arr[s < 0.12] = (76, 150, 176)
        k = np.clip((Y - H * 0.2) / (H * 0.6), 0, 1)[..., None]                            # Strahler am Fuß: abwechselnd Grün und Gold
        farbe = np.where(((gx // 48) % 2 == 0)[..., None], np.array((70, 220, 130), np.float32), np.array((250, 200, 80), np.float32))
        glut = np.clip(1 - np.abs((gx % 48) - 24) / 28.0, 0, 1)[..., None] * k * 0.74
        arr = arr * (1 - glut) + farbe * glut
        arr[(Y > H - 8) & (N.hash2(gx // 2, Y // 2, 870) < 0.55)] = (250, 255, 255)
        im.paste(Image.fromarray(arr.astype(np.uint8), "RGB"), (a, b))
        for q in range(a + 24, a + W, 48): d.ellipse([q - 4, b + H - 9, q + 4, b + H - 3], fill=(60, 62, 70), outline=INK); d.point((q, b + H - 7), fill=(255, 250, 220))      # Strahler im Wasser
        for q in range(a, a + W, 64):          # Glasscheiben: Stoßfuge, Spiegelung, Punkthalter
            if q > a: d.line([(q - 1, b), (q - 1, b + H)], fill=(70, 120, 136)); d.line([(q, b), (q, b + H)], fill=(236, 248, 252))
            for k, w_ in ((14, 3), (22, 1)): d.line([(q + k + 12, b + 4), (q + k - 6, b + 30)], fill=(250, 254, 255), width=w_)
            for u in (q + 4, q + 58):
                for v in (b + 5, b + H - 14): d.ellipse([u - 1, v - 1, u + 1, v + 1], fill=STAHL)
        d.line([(a, b), (a + W, b)], fill=(84, 80, 76), width=3)
        d.rectangle([a, b + H - 3, a + W - 1, b + H + 1], fill=STAHL2, outline=INK); d.line([(a + 1, b + H - 2), (a + W - 2, b + H - 2)], fill=STAHL)          # Schiene
        room.lamp(a + W / 2, py + ph + 20, W * 0.55, 0.8)
    return deco


def hiero():
    """Hieroglyphenband auf Putz: Vogel, Auge, Welle, Sonnenscheibe, Schilf, Hand (Bildzeichen, keine Schrift)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 2, py + 6, px + pw - 2, py + ph - 14
        d.rectangle([a, b, c, e], fill=(238, 218, 166), outline=SAND3)
        for v in (b + 2, e - 3): d.line([(a + 1, v), (c - 1, v)], fill=(44, 92, 132), width=2)
        d.line([(a + 1, (b + e) / 2), (c - 1, (b + e) / 2)], fill=(170, 136, 86))
        r = N.rnd(int(px * 7 + py * 3))
        for j, v in enumerate((b + 6, (b + e) / 2 + 3)):
            for q in range(int(a) + 5, int(c) - 9, 12):
                k = int(r.integers(0, 6)); col = [(120, 60, 40), (40, 80, 130), (30, 30, 30), (150, 110, 40)][int(r.integers(0, 4))]; hh = (e - b) / 2 - 10
                if k == 0: d.polygon([(q, v + hh), (q + 4, v + 2), (q + 9, v + hh * 0.6), (q + 6, v + hh)], fill=col); d.point((q + 5, v + 4), fill=(250, 250, 250))
                elif k == 1: d.ellipse([q, v + hh * 0.3, q + 9, v + hh * 0.8], outline=col, width=1); d.ellipse([q + 3, v + hh * 0.45, q + 6, v + hh * 0.7], fill=col); d.line([(q + 4, v + hh * 0.8), (q + 2, v + hh)], fill=col)
                elif k == 2: d.line([(q, v + hh * 0.5), (q + 2, v + hh * 0.3), (q + 4, v + hh * 0.5), (q + 6, v + hh * 0.3), (q + 8, v + hh * 0.5)], fill=col, width=2)
                elif k == 3: d.ellipse([q + 1, v + 2, q + 8, v + 9], fill=(226, 150, 60), outline=col); d.line([(q + 4, v + 10), (q + 4, v + hh)], fill=col)
                elif k == 4: d.line([(q + 4, v + hh), (q + 4, v + 3)], fill=col, width=2); d.ellipse([q + 2, v + 1, q + 7, v + 6], fill=(60, 120, 80))
                else: d.rectangle([q + 1, v + hh * 0.4, q + 7, v + hh * 0.7], fill=col); d.line([(q + 7, v + hh * 0.5), (q + 10, v + hh * 0.3)], fill=col)
    return deco


def fackel():
    """Fackel im Wandhalter"""
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2; b = py + ph - 38 if ph > T else py + 6
        d.polygon([(m - 3, b + 20), (m + 3, b + 20), (m + 4, b + 6), (m - 4, b + 6)], fill=(96, 66, 42), outline=INK); d.rectangle([m - 5, b + 12, m + 5, b + 14], fill=GUSS)
        d.polygon([(m - 6, b + 6), (m - 2, b - 4), (m, b + 1), (m + 3, b - 9), (m + 6, b + 6)], fill=GLUT); d.polygon([(m - 3, b + 6), (m, b - 3), (m + 3, b + 6)], fill=(255, 210, 90))
        room.lamp(m, py + ph + 10, 76, 1.0)
    return deco


def nische():
    """Wandnische mit einer Kanope (Krug mit Tierkopfdeckel)"""
    def deco(room, d, im, px, py, pw, ph):
        a, c = px + 6, px + pw - 6; b = py + ph - 44 if ph > T else py + 3; e = b + 30; m = (a + c) / 2
        d.rectangle([a, b + 8, c, e], fill=(96, 74, 46), outline=INK); d.pieslice([a, b, c, b + 18], 180, 360, fill=(96, 74, 46), outline=INK)
        d.rectangle([a - 2, e, c + 2, e + 3], fill=SAND2, outline=INK)
        col = [(240, 232, 210), (226, 206, 160), (214, 222, 226)][int(px // T) % 3]
        d.rounded_rectangle([m - 5, b + 14, m + 5, e - 1], 3, fill=col, outline=INK); d.ellipse([m - 4, b + 6, m + 4, b + 15], fill=[(40, 40, 46), (150, 110, 40), (44, 92, 132)][int(px // T) % 3], outline=INK)
        d.line([(m - 4, b + 22), (m + 4, b + 22)], fill=(44, 92, 132))
    return deco


def speiseaufzug():
    """Speiseaufzug des Butlers: Messingrahmen, Klappe halb offen, Tablett mit Glosche, zwei Knöpfe"""
    def deco(room, d, im, px, py, pw, ph):
        a, c = px + 3, px + pw - 3; b = py + ph - 48 if ph > T else py + 2; e = b + 34; m = (a + c) / 2
        d.rectangle([a, b, c, e], fill=MESSING, outline=INK); d.rectangle([a + 3, b + 3, c - 3, e - 3], fill=(30, 26, 24), outline=INK)
        d.rectangle([a + 3, b + 3, c - 3, b + 11], fill=(200, 204, 210), outline=INK)
        d.rectangle([a + 5, e - 8, c - 5, e - 5], fill=(214, 218, 224), outline=INK); d.pieslice([m - 7, e - 18, m + 7, e - 4], 180, 360, fill=(226, 230, 236), outline=INK); d.ellipse([m - 1, e - 20, m + 1, e - 17], fill=INK)
        for k, col in ((-4, (60, 220, 120)), (4, SIGNAL)): d.ellipse([m + k - 2, e + 3, m + k + 2, e + 7], fill=col, outline=INK)
    return deco


def saeule(art="lotus"):
    """Säule auf einem Feld: lotus (bemalter Sandstein) | eis"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T

        def draw(d, im):
            room.shadow(a + 6, b + 14, a + 26, b + 30)
            if art == "lotus":
                d.rectangle([a + 8, b - 18, a + 24, b + 28], fill=SAND, outline=INK); d.rectangle([a + 10, b - 16, a + 13, b + 26], fill=lite(SAND, 20)); d.rectangle([a + 20, b - 16, a + 23, b + 26], fill=SAND2)
                for v, col in ((b - 8, (44, 92, 132)), (b - 4, (150, 60, 44)), (b + 18, (44, 92, 132)), (b + 22, GOLD)): d.rectangle([a + 8, v, a + 24, v + 2], fill=col)
                d.polygon([(a + 4, b - 26), (a + 28, b - 26), (a + 24, b - 16), (a + 8, b - 16)], fill=lite(SAND, 12), outline=INK)
                for q in range(a + 7, a + 27, 5): d.line([(q, b - 25), (q + (q - a - 16) * 0.2, b - 17)], fill=(60, 120, 80))
                d.rectangle([a + 5, b + 26, a + 27, b + 31], fill=SAND2, outline=INK)
            else:
                d.polygon([(a + 9, b + 30), (a + 6, b + 8), (a + 11, b - 16), (a + 16, b - 24), (a + 22, b - 14), (a + 26, b + 10), (a + 23, b + 30)], fill=EIS2, outline=EIS3)
                d.polygon([(a + 11, b + 26), (a + 10, b + 6), (a + 14, b - 14), (a + 16, b + 2)], fill=(244, 252, 255)); d.line([(a + 20, b - 8), (a + 22, b + 22)], fill=EIS3)
        room.add((y + h) * T - 1, draw)
    return item


def kruege():
    """Drei Tonkrüge auf einem Feld, einer bemalt, einer mit goldenem Deckel"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T

        def draw(d, im):
            room.shadow(a + 3, b + 18, a + 29, b + 30)
            for m, e, r, col, band in ((a + 10, b + 20, 6, (170, 104, 66), (44, 92, 132)), (a + 23, b + 21, 6, (196, 158, 100), (150, 60, 44)), (a + 16, b + 29, 8, (186, 116, 74), GOLD)):
                d.ellipse([m - r, e - r * 2, m + r, e], fill=col, outline=INK); d.rectangle([m - r * 0.5, e - r * 2.7, m + r * 0.5, e - r * 1.8], fill=dark(col, 0.85), outline=INK)
                d.line([(m - r + 1, e - r), (m + r - 1, e - r)], fill=band, width=2); d.point((m - r * 0.4, e - r * 1.5), fill=lite(col, 60))
        room.add(b + 30, draw)
    return item


def statue():
    """Sitzender Wächter mit Schakalkopf auf goldenem Sockel. Stelle statue."""
    def item(room, x, y, w, h):
        a, b, e = x * T, y * T, (y + h) * T; m = a + 16
        room.spot("statue", m, (b + e) / 2)

        def draw(d, im):
            room.shadow(m - 11, e - 10, m + 11, e - 2)
            d.rectangle([m - 11, e - 10, m + 11, e - 2], fill=GOLD, outline=INK); d.line([(m - 9, e - 8), (m + 9, e - 8)], fill=(255, 236, 160))
            d.polygon([(m - 8, e - 10), (m - 8, b + 6), (m - 2, b - 4), (m + 4, b + 4), (m + 8, e - 14), (m + 10, e - 10)], fill=(34, 34, 40), outline=INK)
            d.polygon([(m - 6, b - 2), (m - 7, b - 16), (m - 3, b - 9), (m + 1, b - 16), (m + 2, b - 4), (m + 9, b), (m + 2, b + 3)], fill=(34, 34, 40), outline=INK)
            d.line([(m - 7, b + 6), (m + 3, b + 6)], fill=GOLD, width=2); d.point((m, b - 6), fill=GOLD)
        room.add(e - 2, draw)
    return item


def anrichte():
    """Anrichte des Butlers (2 x 1): Glosche, Teekanne, Glocke, Obst. Stelle geraet anrichte."""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h)
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "anrichte")

        def draw(d, im):
            room.shadow(a + 2, b + 8, c - 2, e - 2)
            F.box(d, a + 2, b + 16, c - 2, e - 2, 14, (240, 232, 214), SAND2)
            for q in range(int(a) + 8, int(c) - 4, 12): d.rectangle([q, e - 12, q + 7, e - 5], outline=SAND3)
            d.pieslice([a + 6, b - 2, a + 24, b + 16], 180, 360, fill=(226, 230, 236), outline=INK); d.rectangle([a + 5, b + 7, a + 25, b + 9], fill=(200, 204, 210), outline=INK); d.ellipse([a + 14, b - 5, a + 16, b - 2], fill=INK)
            d.ellipse([a + 30, b + 1, a + 42, b + 11], fill=(250, 250, 246), outline=INK); d.line([(a + 42, b + 5), (a + 46, b + 2)], fill=INK, width=2)
            d.pieslice([c - 16, b + 2, c - 8, b + 12], 180, 360, fill=GOLD, outline=INK)
            for k, col in enumerate(((240, 150, 40), (220, 50, 50), (150, 60, 110))): d.ellipse([c - 30 + k * 4, b + 3 + (k % 2) * 3, c - 25 + k * 4, b + 8 + (k % 2) * 3], fill=col, outline=dark(col, 0.6))
        room.add(e - 2, draw)
    return item


def liftboot():
    """Boot der Wildwasserbahn auf der Hubplattform im Schacht, von oben (3 x 2, Boden u-schacht setzen)"""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h); m = (a + c) / 2; n = (b + e) / 2

        def draw(d, im):
            d.rectangle([a + 3, b + 3, c - 3, e - 3], fill=(84, 90, 98), outline=INK)
            for q in range(int(a) + 9, int(c) - 4, 8): d.line([(q, b + 4), (q, e - 4)], fill=(60, 64, 72))
            d.rounded_rectangle([a + 6, n - 13, c - 6, n + 13], 8, fill=(40, 110, 140), outline=INK)
            d.polygon([(m - 34, n), (m - 24, n - 10), (m + 30, n - 10), (m + 36, n), (m + 30, n + 10), (m - 24, n + 10)], fill=(150, 104, 62), outline=INK)
            d.rectangle([m - 20, n - 6, m + 26, n + 6], fill=(104, 72, 46))
            for k in range(5): d.rectangle([m - 17 + k * 9, n - 5, m - 12 + k * 9, n + 5], fill=(190, 140, 84), outline=(60, 44, 34))
            for qx, qy in ((a + 5, b + 5), (c - 5, b + 5), (a + 5, e - 5), (c - 5, e - 5)): d.ellipse([qx - 3, qy - 3, qx + 3, qy + 3], fill=(200, 170, 90), outline=INK)
        room.add(b - 650, draw)
        room.top(lambda d, im: [d.line([(q, b - 40), (q, b + 4)], fill=(200, 170, 90, 230), width=2) for q in (a + 5, c - 5)])
    return item


def farn(gross=False):
    """Farn, wächst aus dem Boden (ein Feld)"""
    def item(room, x, y, w, h):
        cx, cy = x * T + 16, y * T + 22

        def draw(d, im):
            room.shadow(cx - 11, cy - 4, cx + 11, cy + 6, 1)
            n = 11 if gross else 8
            for k in range(n):
                t = math.pi * (1.0 + k / (n - 1)); L = (17 if gross else 13) + (k % 3) * 2
                ex, ey = cx + math.cos(t) * L, cy + math.sin(t) * L * 0.9 + 2
                d.line([(cx, cy), ((cx + ex) / 2, (cy + ey) / 2 - 4), (ex, ey)], fill=[P.V2, P.V1, P.V3][k % 3], width=3)
                d.line([(cx, cy), ((cx + ex) / 2, (cy + ey) / 2 - 4), (ex, ey)], fill=P.V0 if k % 2 else P.V1, width=1)
            d.ellipse([cx - 3, cy - 2, cx + 3, cy + 3], fill=P.V4)
        room.add(cy + 6, draw)
    return item


def moos():
    """Moospolster am Boden, unregelmäßig (walk=True setzen)"""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h)

        def draw(d, im):
            r = N.rnd(x * 13 + y * 29 + 3)
            for k in range(7 * w * h):
                qx, qy = a + 3 + r.random() * (c - a - 6), b + 9 + r.random() * (e - b - 14); rr = 5 + r.random() * 7
                d.ellipse([qx - rr, qy - rr * 0.6, qx + rr, qy + rr * 0.6], fill=[(98, 148, 72), (64, 110, 56), (126, 172, 86), (98, 148, 72)][k % 4])
            for k in range(9 * w * h): d.point((a + 4 + r.random() * (c - a - 8), b + 8 + r.random() * (e - b - 12)), fill=[(180, 214, 120), (240, 232, 150), (62, 108, 54)][k % 3])
        room.add(b - 1000, draw)
    return item


def fernrohr():
    """Messingfernrohr auf Dreibein (ein Feld). Stelle aussicht."""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("aussicht", a + 16, b + 16, "pyramide")

        def draw(d, im):
            room.shadow(a + 6, b + 22, a + 26, b + 30, 1)
            for k in (-8, 0, 8): d.line([(a + 16, b + 8), (a + 16 + k, b + 29)], fill=(96, 66, 42), width=2)
            d.line([(a + 6, b + 10), (a + 27, b - 2)], fill=dark(MESSING, 0.6), width=7); d.line([(a + 6, b + 10), (a + 27, b - 2)], fill=MESSING, width=5)
            d.line([(a + 8, b + 7), (a + 24, b - 2)], fill=lite(MESSING, 60)); d.ellipse([a + 23, b - 7, a + 31, b + 2], fill=(150, 208, 232), outline=INK)
        room.add(b + 30, draw)
    return item


def fels():
    """Bemooster Findling auf einem Feld"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T

        def draw(d, im):
            room.shadow(a + 3, b + 14, a + 29, b + 29, 1)
            d.polygon([(a + 4, b + 28), (a + 2, b + 16), (a + 9, b + 5), (a + 20, b + 2), (a + 29, b + 13), (a + 28, b + 27)], fill=(126, 120, 114), outline=INK)
            d.polygon([(a + 6, b + 16), (a + 10, b + 7), (a + 19, b + 5), (a + 14, b + 15)], fill=(156, 150, 144)); d.line([(a + 16, b + 16), (a + 24, b + 26)], fill=(86, 82, 80))
            for qx, qy, r in ((9, 6, 5), (17, 3, 6), (24, 9, 4)): d.ellipse([a + qx - r, b + qy - r * 0.6, a + qx + r, b + qy + r * 0.6], fill=(98, 148, 72), outline=(62, 108, 54))
        room.add(b + 29, draw)
    return item


def quelle():
    """Quellbecken im Fels: Wasser rinnt aus einem Stein in eine Schale (ein Feld). Stelle geraet quelle."""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "quelle")

        def draw(d, im):
            room.shadow(a + 3, b + 12, a + 29, b + 30, 1)
            d.ellipse([a + 2, b + 8, a + 30, b + 30], fill=(116, 110, 106), outline=INK); d.ellipse([a + 6, b + 11, a + 26, b + 26], fill=WASSER, outline=(70, 150, 170))
            d.polygon([(a + 10, b + 12), (a + 9, b - 4), (a + 17, b - 10), (a + 24, b - 2), (a + 22, b + 12)], fill=(126, 120, 114), outline=INK)
            d.line([(a + 16, b + 2), (a + 16, b + 17)], fill=(226, 250, 252), width=2); d.ellipse([a + 12, b + 15, a + 20, b + 21], outline=(226, 250, 252))
            d.ellipse([a + 10, b - 6, a + 18, b - 1], fill=(98, 148, 72))
        room.add(b + 30, draw)
    return item


def feuerschale():
    """Feuerschale aus Gusseisen auf einem Steinring (ein Feld). Stelle feuer."""
    def item(room, x, y, w, h):
        cx, cy = x * T + 16, y * T + 18
        room.spot("feuer", cx, cy, "feuerschale")

        def draw(d, im):
            room.shadow(cx - 14, cy - 6, cx + 14, cy + 11, 1)
            for k in range(10): t = k * math.tau / 10; q, v = cx + math.cos(t) * 12, cy + 4 + math.sin(t) * 7; d.ellipse([q - 4, v - 3, q + 4, v + 3], fill=[(150, 144, 138), (118, 112, 108)][k % 2], outline=INK)
            d.ellipse([cx - 11, cy - 8, cx + 11, cy + 7], fill=GUSS, outline=INK); d.ellipse([cx - 9, cy - 8, cx + 9, cy + 2], fill=(120, 40, 20), outline=(84, 86, 92))
            for k in range(6): d.ellipse([cx - 7 + k * 2.6, cy - 4 + (k % 2) * 2, cx - 4 + k * 2.6, cy - 1 + (k % 2) * 2], fill=GLUT if k % 2 else (90, 60, 44))
            for q, L, col in ((-5, 11, GLUT), (5, 13, GLUT), (0, 19, GLUT), (-2, 12, (255, 190, 70)), (3, 9, (255, 224, 130))): d.polygon([(cx + q - 4, cy - 2), (cx + q + 1, cy - 2 - L), (cx + q + 4, cy - 2)], fill=col)
        room.add(cy + 11, draw); room.lamp(cx, cy + 4, 92, 1.0)
    return item


def tropfstein():
    """Gruppe von Tropfsteinen am Boden, die höchste mit nasser Kante (ein Feld)"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T

        def draw(d, im):
            room.shadow(a + 3, b + 16, a + 29, b + 30, 1)
            for m, e, r_, L in ((a + 22, b + 23, 6, 21), (a + 10, b + 25, 8, 37), (a + 20, b + 30, 6, 15)):
                d.polygon([(m - r_, e), (m - r_ * 0.55, e - L * 0.55), (m, e - L), (m + r_ * 0.6, e - L * 0.5), (m + r_, e)], fill=(136, 130, 122), outline=INK); d.ellipse([m - r_, e - 3, m + r_, e + 2], fill=(136, 130, 122))
                d.line([(m - r_ * 0.5, e - 2), (m - r_ * 0.2, e - L * 0.6), (m, e - L + 4)], fill=(196, 206, 206)); d.line([(m + r_ * 0.5, e - 1), (m + r_ * 0.3, e - L * 0.45)], fill=(88, 84, 80), width=2)
        room.add(b + 31, draw)
    return item


def pilze():
    """Leuchtpilze am Boden (ein Feld)"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T

        def draw(d, im):
            for qx, qy, r in ((9, 22, 5), (18, 26, 4), (22, 15, 6), (13, 12, 3)):
                d.rectangle([a + qx - 1, b + qy, a + qx + 1, b + qy + 5], fill=(236, 232, 214)); d.pieslice([a + qx - r, b + qy - r, a + qx + r, b + qy + r], 180, 360, fill=(110, 230, 214), outline=(40, 130, 130))
                d.point((a + qx - 1, b + qy - r + 2), fill=(240, 255, 250))
        room.add(b + 30, draw); room.lamp(a + 16, b + 20, 50, 0.9)
    return item


def baumscheibe():
    """Tisch aus einer Baumscheibe mit zwei Stammhockern (ein Feld). Stellen tisch, sitz."""
    def item(room, x, y, w, h):
        cx, cy = x * T + 16, y * T + 16
        room.spot("tisch", cx, cy); room.spot("sitz", cx - 15, cy + 4); room.spot("sitz", cx + 15, cy + 4)

        def draw(d, im):
            for k in (-15, 15): d.ellipse([cx + k - 6, cy - 1, cx + k + 6, cy + 11], fill=(104, 74, 48), outline=INK); d.ellipse([cx + k - 6, cy - 5, cx + k + 6, cy + 5], fill=(190, 150, 100), outline=INK); d.ellipse([cx + k - 3, cy - 2, cx + k + 3, cy + 2], outline=(150, 110, 70))
            room.shadow(cx - 11, cy - 6, cx + 11, cy + 10, 1)
            d.ellipse([cx - 11, cy - 3, cx + 11, cy + 12], fill=(104, 74, 48), outline=INK); d.ellipse([cx - 11, cy - 10, cx + 11, cy + 6], fill=(206, 166, 112), outline=INK)
            for r in (8, 5, 2): d.ellipse([cx - r, cy - 2 - r * 0.7, cx + r, cy - 2 + r * 0.7], outline=(160, 120, 76))
            d.ellipse([cx - 4, cy - 7, cx + 3, cy - 2], fill=(110, 230, 214), outline=(40, 130, 130))
        room.add(cy + 12, draw)
    return item


def wurzelwand():
    """Wurzeln, die über die Erdwand herabwachsen, dazwischen Leuchtpilze"""
    def deco(room, d, im, px, py, pw, ph):
        r = N.rnd(int(px * 5 + py))
        for i in range(max(2, int(pw / 12))):
            q = px + 4 + i * (pw - 8) / max(1, int(pw / 12) - 1 or 1); pts = [(q, py)]
            for k in range(1, 6): pts.append((q + (r.random() - 0.5) * 12, py + k * ph / 5 - (2 if k == 5 else 0)))
            wd = 2 + int(r.integers(0, 4))
            d.line(pts, fill=(70, 48, 30), width=wd + 2); d.line(pts, fill=[(150, 112, 72), (120, 86, 54), (176, 134, 86)][i % 3], width=wd)
        for i in range(max(1, int(pw / 30))):
            qx, qy = px + 10 + r.random() * (pw - 20), py + ph * 0.45 + r.random() * ph * 0.3
            d.pieslice([qx - 4, qy - 4, qx + 4, qy + 4], 180, 360, fill=(110, 230, 214), outline=(40, 130, 130)); d.line([(qx, qy), (qx, qy + 3)], fill=(236, 232, 214))
    return deco


def kunstbaum():
    """Stamm des Kunstbaums mitten in der Höhle (3 x 2): runde Borke, am Boden laufen Wurzeln aus, oben fächert er unter der Decke in einen Kranz aus
    Wurzeln auf (von dort ziehen die Stränge von wurzeldecke weiter). Was nördlich über sein Feld ragt, liegt auf der Deck-Ebene."""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h); m, fuss, kopf, rx, ry = (a + c) / 2, e - 17, b - 20, w * T / 2 - 10, 14
        x0, y0 = int(a) - 8, int(kopf) - ry - 4; W, H = int(c) + 8 - x0, int(e) - y0
        Y, X = np.mgrid[0:H, 0:W]; X = X + x0; Y = Y + y0
        t = np.clip((fuss - Y) / (fuss - kopf), 0, 1); hw = rx * (0.84 + 0.24 * np.exp(-t * 6) + 0.16 * np.exp(-(1 - t) * 7)); u = np.clip((X - m) / hw, -1, 1)
        oval = lambda n, r_, q=1.0: ((X - m) / (r_ * q)) ** 2 + ((Y - n) / (ry * q)) ** 2 <= 1
        k_unten, k_oben = rx * 1.08, rx * 1.0
        stamm = ((Y >= kopf) & (Y <= fuss) & (np.abs(X - m) <= hw)) | (oval(fuss, k_unten) & (Y > fuss)) | oval(kopf, k_oben)
        borke = N.fbm((np.arcsin(u) * 52 + 400) * 2.2, Y * 0.42 + 90, 20, 844, 2); rgb = np.zeros((H, W, 3), np.float32)
        rgb[:] = (118, 85, 54); rgb[borke > 0.56] = (146, 108, 70); rgb[borke < 0.43] = (74, 50, 32)
        rgb *= np.select([u < -0.72, u < 0.12, u < 0.6, u < 0.86], [0.9, 1.14, 0.94, 0.76], 0.58)[..., None]                    # Rundung: Licht von links
        rgb *= (1 - 0.5 * np.clip(1 - (Y - kopf) / 22.0, 0, 1))[..., None]                                                          # nach oben ins Dunkel unter der Decke
        innen = np.pad(stamm, 1); rand = stamm & ~(innen[:-2, 1:-1] & innen[2:, 1:-1] & innen[1:-1, :-2] & innen[1:-1, 2:]); rgb[rand] = INK[:3]
        bild = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), np.where(stamm, 255, 0).astype(np.uint8)]); teil = int(b) - y0

        def draw(d, im):
            room.shadow(m - rx - 6, fuss - ry, m + rx + 8, fuss + ry + 2, 1)
            for i, (dx, dy) in enumerate(((-66, -8), (-60, 12), (-40, 26), (-14, 30), (17, 29), (42, 25), (62, 9), (66, -11))):                   # Wurzelanlauf
                p = [(m + dx * (0.45 + 0.55 * k / 7), fuss + dy * (0.45 + 0.55 * k / 7) + math.sin(k * 1.3 + i * 2) * 2) for k in range(8)]
                for dick, col in ((2, (56, 38, 24)), (0, (122, 88, 56) if i % 2 else (106, 76, 48))):
                    for k in range(7): d.line([p[k], p[k + 1]], fill=col, width=max(2, 12 - k * 2) + dick)
                d.line([(q, v - 2) for q, v in p[:5]], fill=(170, 130, 84), width=1)
            im.alpha_composite(Image.fromarray(bild[teil:], "RGBA"), (x0, int(b)))
            for q, v, r_ in ((m - 24, fuss - 14, 5), (m - 15, fuss - 9, 4), (m + 14, fuss - 20, 4)):                                                # Leuchtpilze an der Borke
                d.pieslice([q - r_, v - r_, q + r_, v + r_], 180, 360, fill=(110, 230, 214), outline=(40, 130, 130)); d.line([(q, v), (q, v + 3)], fill=(236, 232, 214))
        room.add(e - 1, draw)

        def oben(d, im):                       # die Deck-Ebene bekommt kein Raumlicht: hier so abdunkeln wie Room.render das Übrige
            k = min(1.0, room.light); teil_ = bild[:teil].copy(); teil_[..., :3] = np.clip(teil_[..., :3] * k + (k - 1) * np.array([12, 8, -6]), 0, 255)
            im.alpha_composite(Image.fromarray(teil_, "RGBA"), (x0, y0))
            for i, (g, L) in enumerate(((200, 62), (340, 64), (232, 46), (308, 48), (270, 40), (172, 66), (8, 66), (146, 54), (34, 56), (112, 34), (68, 36))):      # Wurzelkranz an der Decke, hinten zuerst
                t = math.radians(g); p = [(m + math.cos(t) * L * k / 6, kopf - 2 + math.sin(t) * L * 0.6 * k / 6 + math.sin(k * 1.4 + i) * 1.5) for k in range(7)]
                for dick, col in ((2, (50, 34, 22, 255)), (0, ((118, 85, 54, 255), (102, 73, 46, 255))[i % 2])):
                    for k in range(6): d.line([p[k], p[k + 1]], fill=col, width=max(3, 14 - k * 2) + dick)
                d.line([(q, v - 3) for q, v in p[1:6]], fill=(164, 124, 80, 255), width=1)
        room.top(oben)
    return item


def wurzeldecke(room, straenge):
    """Wurzeln unter der Decke (Deck-Ebene, unter allen anderen Deckenstücken: der Stamm verdeckt ihren Anfang): jeder Strang eine Folge von
    Feldpunkten, geschwungen, zum Ende dünner, mit Seitenwurzeln"""
    def top(d, im):
        for i, pts in enumerate(straenge):
            p = []
            for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
                for k in range(8): t = k / 8; p.append(((x0 + (x1 - x0) * t) * T + math.sin((t + i) * 5.1) * 5, (y0 + (y1 - y0) * t) * T + math.cos((t + i * 2) * 4.3) * 5))
            p.append((pts[-1][0] * T, pts[-1][1] * T))
            for j in range(len(p) - 1):
                wd = max(3, 11 - j * 8 // len(p))
                d.line([p[j], p[j + 1]], fill=(56, 38, 24, 255), width=wd + 2)
            for j in range(len(p) - 1):
                wd = max(3, 11 - j * 8 // len(p))
                d.line([p[j], p[j + 1]], fill=[(132, 96, 60, 255), (112, 80, 52, 255)][i % 2], width=wd); d.line([(p[j][0] - 1, p[j][1] - wd // 3), (p[j + 1][0] - 1, p[j + 1][1] - wd // 3)], fill=(180, 138, 90, 255), width=1)
                if j % 5 == 3: d.line([p[j], (p[j][0] + 9 - (j % 2) * 18, p[j][1] + 12)], fill=(112, 80, 52, 255), width=2)
    room.tops.insert(0, top)


def gelaender():
    """Seilgeländer mit Holzpfosten an der Kante des Decks (Boden u-kronen setzen): Jedes Feld zeichnet seinen Lauf an der Seite, an der das Deck
    liegt; ein Feld, das das Deck nur über Eck berührt, zeichnet die Ecke mit ihrem Pfosten."""
    def item(room, x, y, w, h):
        deck = lambda i, j: 0 <= j < room.h and 0 <= i < room.w and room.kind[j][i] not in ("wall", "void", None) and room.kind[j][i] not in SZENE
        lauf = lambda i, j: 0 <= j < room.h and 0 <= i < room.w and room.plan[j][i] == room.plan[y][x]
        quer, laengs, pf = [], [], []
        for j in range(y, y + h):
            for i in range(x, x + w):
                a, b, c, e = kasten(i, j, 1, 1); n, s, o, l = deck(i, j - 1), deck(i, j + 1), deck(i + 1, j), deck(i - 1, j)
                if not (n or s or o or l):                                       # Außenecke
                    ost, sued = deck(i + 1, j + 1) or deck(i + 1, j - 1), deck(i + 1, j + 1) or deck(i - 1, j + 1)
                    q, v = c - 4 if ost else a + 4, e - 4 if sued else b + 8
                    quer.append((q, c, v) if ost else (a, q, v)); laengs.append((q, v, e) if sued else (q, b, v)); pf.append((q, v)); continue
                q, v = c - 4 if o else a + 4, e - 4 if s else b + 8
                if n or s:
                    q0, q1 = (q if l else a), (q if o else c); quer.append((q0, q1, v))
                    if not (o or l): pf.append((a + 16, v))
                    pf += [(k, v) for k, i_ in ((a, i - 1), (c, i + 1)) if not lauf(i_, j) and q0 <= k <= q1]
                if o or l: laengs.append((q, v, e - 6) if n else (q, b, v) if s else (q, b, e)); pf.append((q, v) if n or s else (q, b + 16))
                if n and (o or l): pf.append((q, e - 6))

        def zug(d, im):
            for q0, q1, v in quer:
                d.rectangle([q0, v + 2, q1, v + 5], fill=(128, 98, 62))
                for k in (-11, -5): d.line([(q0, v + k), (q1, v + k)], fill=(236, 216, 170), width=2)
            for q, v0, v1 in laengs: d.rectangle([q - 2, v0 + 2, q + 1, v1 + 5], fill=(128, 98, 62)); d.line([(q, v0 - 11), (q, v1 - 5)], fill=(236, 216, 170), width=2)

        def pfosten(d, im):
            for q, v in pf: d.rectangle([q - 2, v - 14, q + 2, v + 3], fill=(150, 110, 70), outline=INK)
        unten = y * T - 2 if h > w else (y + h) * T - 1
        room.add(unten, zug); room.add(unten + 0.5, pfosten)
    return item


def wipfel(R=30):
    """Baumkrone im Kronendach, von oben (Stück auf dem Boden u-kronen)"""
    def item(room, x, y, w, h):
        cx, cy = (x + w / 2) * T, (y + h / 2) * T

        def draw(d, im):
            spr, ax, ay = SP.palm(int(x * 3 + y) % 8, R) if (x + y) % 3 == 0 else SP.crown(int(x + y * 5) % 6, R, "ficus")
            qx, qy = int(cx - ax), int(cy - ay)
            bx = (max(0, -qx), max(0, -qy), min(spr.width, im.width - qx), min(spr.height, im.height - qy))
            if bx[2] > bx[0] and bx[3] > bx[1]: im.alpha_composite(spr.crop(bx), (qx + bx[0], qy + bx[1]))
        room.add(cy - 800 + R, draw)
    return item


def traeger(room, p0, p1, breite=18):
    """Fachwerkträger des Dschungel-Schwebers über dem Raum (Deck-Ebene), von Feldpunkt p0 nach p1"""
    (x0, y0), (x1, y1) = (p0[0] * T, p0[1] * T), (p1[0] * T, p1[1] * T); L = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / L, (y1 - y0) / L; vx, vy = -uy * breite / 2, ux * breite / 2

    def top(d, im):
        col, hell = (58, 66, 74, 235), (120, 130, 140, 235)
        n = max(2, int(L / breite))
        for k in range(n):
            qa, qb = k * L / n, (k + 1) * L / n
            d.line([(x0 + ux * qa + vx, y0 + uy * qa + vy), (x0 + ux * qb - vx, y0 + uy * qb - vy)], fill=col, width=2)
            d.line([(x0 + ux * qa - vx, y0 + uy * qa - vy), (x0 + ux * qb + vx, y0 + uy * qb + vy)], fill=col, width=2)
        for s in (1, -1):
            d.line([(x0 + vx * s, y0 + vy * s), (x1 + vx * s, y1 + vy * s)], fill=col, width=4); d.line([(x0 + vx * s, y0 + vy * s - 1), (x1 + vx * s, y1 + vy * s - 1)], fill=hell, width=1)
    room.top(top)


def gondel(room, p0, p1, bei=0.5):
    """Seil des Schwebers mit einer Gondel (Deck-Ebene)"""
    (x0, y0), (x1, y1) = (p0[0] * T, p0[1] * T), (p1[0] * T, p1[1] * T); gx, gy = x0 + (x1 - x0) * bei, y0 + (y1 - y0) * bei

    def top(d, im):
        d.line([(x0, y0), (x1, y1)], fill=(30, 32, 36, 255), width=2)
        d.line([(gx, gy), (gx, gy + 8)], fill=(30, 32, 36, 255), width=2)
        d.rounded_rectangle([gx - 13, gy + 8, gx + 13, gy + 30], 6, fill=(40, 130, 100, 255), outline=INK + (255,)); d.rectangle([gx - 10, gy + 12, gx + 10, gy + 20], fill=(190, 226, 238, 255), outline=INK + (255,))
        d.line([(gx, gy + 12), (gx, gy + 20)], fill=INK + (255,)); d.rectangle([gx - 13, gy + 23, gx + 13, gy + 25], fill=GOLD + (255,))
    room.top(top)


def lichtstrahl(room, x, y, breit=1.6):
    """Sonnenstrahl aus einem Lichtschacht auf das Feld (Deck-Ebene, durchscheinend): Der Schacht läuft als offener Kanal durch das Mauerwerk über
    der Nordwand (Kartenrand bis Oberkante der Wandfläche) und mündet dort."""
    cx, cy = x * T, y * T

    def top(d, im):
        ov = Image.new("RGBA", im.size, (0, 0, 0, 0)); do = ImageDraw.Draw(ov)
        do.polygon([(cx - 9, T + 2), (cx + 9, T + 2), (cx + breit * T, cy), (cx - breit * T, cy)], fill=(255, 240, 180, 52))
        do.ellipse([cx - breit * T, cy - 14, cx + breit * T, cy + 14], fill=(255, 244, 200, 62))
        im.alpha_composite(ov)
        d.rectangle([cx - 15, 0, cx + 15, T + 2], fill=SAND2 + (255,), outline=INK + (255,))                       # Laibung aus Quadern
        for v in range(7, T, 8): d.line([(cx - 14, v), (cx + 14, v)], fill=SAND3 + (255,))
        for v in range(T + 2): d.line([(cx - 9, v), (cx + 9, v)], fill=(255, 252 - v // 3, 226 - v * 2, 255))       # Himmel oben, warm zur Mündung
        for q in (cx - 10, cx + 10): d.line([(q, 0), (q, T + 2)], fill=(110, 82, 48, 255))
    room.top(top); room.lamp(cx, cy, 70, 1.0)


# ====================== Polarlichterwelt ======================
def messwand():
    """Messgeräte an der Wand: zwei Zeiger, Schreiber mit Kurve, Leuchten, Kippschalter"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 7, px + pw - 3, py + ph - 20
        d.rectangle([a, b, c, e], fill=(70, 78, 90), outline=INK)
        for k, q in enumerate(range(int(a) + 10, int(c) - 6, 19)):
            if k % 2 == 0:
                d.ellipse([q - 7, b + 4, q + 7, b + 18], fill=(244, 244, 238), outline=INK); d.line([(q, b + 11), (q + 4 - (k % 4) * 3, b + 7)], fill=SIGNAL)
            else:
                d.rectangle([q - 7, b + 4, q + 7, b + 18], fill=(250, 250, 244), outline=INK); d.line([(q - 6, b + 13), (q - 3, b + 9), (q, b + 14), (q + 3, b + 8), (q + 6, b + 12)], fill=(40, 110, 190))
        for k, q in enumerate(range(int(a) + 5, int(c) - 3, 6)): d.rectangle([q, e - 9, q + 2, e - 6], fill=[(60, 220, 120), (250, 190, 60), SIGNAL, (60, 220, 120), (70, 150, 250)][k % 5])
        for q in range(int(a) + 6, int(c) - 4, 9): d.line([(q, e - 3), (q + 2, e - 5)], fill=(210, 214, 220), width=2)
    return deco


def eiszapfen():
    """Eiszapfen, die von der Decke über die Wand hängen"""
    def deco(room, d, im, px, py, pw, ph):
        r = N.rnd(int(px * 3 + py * 11))
        for q in range(int(px) + 3, int(px + pw) - 3, 6):
            L = 8 + int(r.integers(0, int(ph * 0.42)))
            d.polygon([(q - 3, py), (q + 3, py), (q, py + L)], fill=(236, 248, 254), outline=EIS3); d.line([(q - 1, py + 1), (q - 1, py + L * 0.6)], fill=(255, 255, 255))
    return deco


def messpult():
    """Funk- und Messpult der Station (2 x 1): Funkgerät, Schreiber, Kopfhörer, Hocker. Stellen geraet funkgeraet, sitz."""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h)
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "funkgeraet"); room.spot("sitz", (a + c) / 2, e + 8)

        def draw(d, im):
            room.shadow(a + 2, b + 10, c - 2, e - 3)
            F.box(d, a + 2, b + 16, c - 2, e - 3, 12, (176, 184, 192), STAHL2)
            d.rectangle([a + 6, b - 6, a + 30, b + 10], fill=(60, 68, 80), outline=INK); d.ellipse([a + 9, b - 3, a + 17, b + 5], fill=(244, 244, 238), outline=INK); d.line([(a + 13, b + 1), (a + 16, b - 1)], fill=SIGNAL)
            for k in range(3): d.rectangle([a + 20 + k * 3, b - 3, a + 21 + k * 3, b + 2], fill=[(60, 220, 120), (250, 190, 60), (60, 220, 120)][k])
            d.line([(a + 28, b - 6), (a + 31, b - 22)], fill=STAHL, width=1)
            d.rectangle([c - 26, b + 2, c - 8, b + 12], fill=(250, 250, 244), outline=INK); d.line([(c - 24, b + 8), (c - 20, b + 5), (c - 16, b + 9), (c - 11, b + 4)], fill=(40, 110, 190))
            d.arc([a + 34, b + 2, a + 44, b + 14], 180, 360, fill=(40, 44, 52), width=2)
            d.ellipse([(a + c) / 2 - 7, e + 1, (a + c) / 2 + 7, e + 13], fill=(240, 130, 40), outline=INK)
        room.add(e + 13, draw); room.lamp(a + 18, b + 8, 40, 0.5)
    return item


def thermos():
    """Expeditionskiste als Tisch mit Thermoskanne und zwei dampfenden Bechern (ein Feld). Stelle geraet thermoskanne."""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "thermoskanne")

        def draw(d, im):
            room.shadow(a + 3, b + 14, a + 29, b + 29)
            F.box(d, a + 3, b + 18, a + 29, b + 29, 11, (190, 198, 206), (140, 148, 158)); d.rectangle([a + 3, b + 23, a + 29, b + 25], fill=(240, 130, 40))
            d.rounded_rectangle([a + 7, b - 6, a + 14, b + 12], 2, fill=(226, 90, 40), outline=INK); d.rectangle([a + 7, b - 8, a + 14, b - 4], fill=(200, 204, 210), outline=INK)
            for q in (a + 17, a + 23): d.rectangle([q, b + 5, q + 4, b + 11], fill=(250, 250, 246), outline=INK); d.line([(q + 1, b + 6), (q + 3, b + 6)], fill=(104, 60, 36))
        room.add(b + 29, draw)
        room.top(lambda d, im: [d.ellipse([a + 15 + k * 5, b - 12 - k * 6, a + 23 + k * 5, b - 4 - k * 6], fill=(255, 255, 255, 80)) for k in range(2)])
    return item


def fell(col=(240, 236, 226)):
    """Fell aus Kunstfaser als Vorleger (walk=True setzen)"""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h)

        def draw(d, im):
            d.polygon([(a + 6, b + 5), (a + (c - a) * 0.3, b + 2), (c - 8, b + 6), (c - 2, (b + e) / 2), (c - 7, e - 5), (a + (c - a) * 0.6, e - 2), (a + 5, e - 6), (a + 1, (b + e) / 2)], fill=col, outline=dark(col, 0.72))
            for q in range(int(a) + 7, int(c) - 6, 5):
                for v in range(int(b) + 7, int(e) - 6, 6): d.line([(q + (v % 2) * 2, v), (q + (v % 2) * 2 + 1, v + 2)], fill=dark(col, 0.84))
        room.add(b - 1000, draw)
    return item


def schneehaufen():
    """Schneewehe mit Eisbrocken in der Ecke (ein Feld)"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T

        def draw(d, im):
            d.ellipse([a + 1, b + 10, a + 31, b + 31], fill=(244, 250, 254), outline=EIS3); d.ellipse([a + 8, b + 4, a + 26, b + 22], fill=(255, 255, 255), outline=EIS2)
            d.polygon([(a + 18, b + 20), (a + 22, b + 9), (a + 28, b + 21)], fill=EIS2, outline=EIS3)
        room.add(b + 31, draw)
    return item


# ====================== Reserveräume: nur Anschlüsse ======================
def anschluss(art="wasser"):
    """Anschluss im Rohbau, verschlossen: wasser (kalt und warm, Kappen) | abwasser | strom (Verteiler) | daten | luft (Kanalstutzen) | kaelte."""
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2; b = py + ph - 46 if ph > T else py + 2
        if art == "wasser":
            for k, col in ((-6, (60, 110, 190)), (6, SIGNAL)):
                d.rectangle([m + k - 3, b + 10, m + k + 3, b + 26], fill=KUPFER, outline=INK); d.rectangle([m + k - 4, b + 24, m + k + 4, b + 30], fill=col, outline=INK); d.ellipse([m + k - 4, b + 13, m + k + 4, b + 19], outline=col, width=2)
        elif art == "abwasser":
            d.ellipse([m - 9, b + 12, m + 9, b + 30], fill=(96, 100, 106), outline=INK); d.ellipse([m - 6, b + 15, m + 6, b + 27], fill=(240, 130, 40), outline=INK); d.line([(m - 4, b + 21), (m + 4, b + 21)], fill=INK)
        elif art == "strom":
            d.rectangle([m - 2, b - 8, m + 2, b + 6], fill=(60, 62, 70), outline=INK); d.rectangle([m - 10, b + 6, m + 10, b + 32], fill=(190, 194, 200), outline=INK)
            d.polygon([(m, b + 10), (m - 6, b + 21), (m + 6, b + 21)], fill=(250, 210, 60), outline=INK); d.line([(m + 1, b + 12), (m - 2, b + 17), (m + 1, b + 17), (m - 1, b + 20)], fill=INK)
            d.rectangle([m - 7, b + 25, m + 7, b + 29], fill=(60, 62, 70)); d.point((m - 5, b + 27), fill=SIGNAL)
        elif art == "daten":
            d.rectangle([m - 2, b - 8, m + 2, b + 12], fill=(240, 130, 40), outline=INK); d.rectangle([m - 8, b + 12, m + 8, b + 26], fill=(236, 236, 232), outline=INK)
            for k in range(4): d.rectangle([m - 6 + k * 3, b + 15, m - 5 + k * 3, b + 17], fill=(40, 44, 52)); d.point((m - 6 + k * 3, b + 22), fill=(60, 220, 120))
        elif art == "kaelte":
            for k in (-6, 6):
                d.rectangle([m + k - 4, b - 6, m + k + 4, b + 30], fill=(40, 60, 90), outline=INK)
                for v in range(int(b), int(b) + 28, 5): d.point((m + k - 2 + (v % 2) * 3, v), fill=(240, 250, 255))
                d.rectangle([m + k - 5, b + 28, m + k + 5, b + 33], fill=(60, 110, 190), outline=INK)
        else:
            d.ellipse([m - 11, b + 4, m + 11, b + 26], fill=(176, 182, 190), outline=INK); d.ellipse([m - 8, b + 7, m + 8, b + 23], fill=(214, 218, 224), outline=(120, 126, 134))
            d.line([(m - 6, b + 9), (m + 6, b + 21)], fill=(150, 156, 166)); d.line([(m + 6, b + 9), (m - 6, b + 21)], fill=(150, 156, 166))
    return deco


def markierung():
    """Klebeband am Boden: hier steht später das Bett (walk=True setzen)"""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h)

        def draw(d, im):
            for q in range(int(a) + 4, int(c) - 8, 12): d.line([(q, b + 4), (q + 7, b + 4)], fill=(250, 210, 60), width=2); d.line([(q, e - 5), (q + 7, e - 5)], fill=(250, 210, 60), width=2)
            for v in range(int(b) + 4, int(e) - 8, 12): d.line([(a + 4, v), (a + 4, v + 7)], fill=(250, 210, 60), width=2); d.line([(c - 5, v), (c - 5, v + 7)], fill=(250, 210, 60), width=2)
            d.line([(a + 8, b + 8), (c - 9, e - 9)], fill=(250, 210, 60)); d.line([(c - 9, b + 8), (a + 8, e - 9)], fill=(250, 210, 60))
        room.add(b - 1000, draw)
    return item


def ablauf():
    """Bodenablauf mit Gitterrost (walk=True setzen)"""
    def item(room, x, y, w, h):
        cx, cy = x * T + 16, y * T + 16
        room.add(y * T - 1000, lambda d, im: (d.rectangle([cx - 8, cy - 8, cx + 8, cy + 8], fill=(60, 64, 72), outline=INK), [d.line([(cx - 6, cy - 6 + k * 4), (cx + 6, cy - 6 + k * 4)], fill=(150, 156, 166)) for k in range(4)]))
    return item


def baustrahler():
    """Baustrahler auf Stativ, Kabel am Boden (ein Feld)"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T

        def draw(d, im):
            room.shadow(a + 6, b + 22, a + 26, b + 30, 1)
            for k in (-9, 0, 9): d.line([(a + 16, b + 6), (a + 16 + k, b + 29)], fill=(60, 62, 70), width=2)
            d.rectangle([a + 6, b - 12, a + 26, b + 4], fill=(250, 210, 60), outline=INK); d.rectangle([a + 9, b - 9, a + 23, b + 1], fill=(255, 252, 226), outline=INK)
            d.line([(a + 16, b + 29), (a + 30, b + 26), (a + 31, b + 31)], fill=(240, 130, 40), width=2)
        room.add(b + 30, draw); room.lamp(a + 16, b + 20, 90, 1.0)
    return item


def leitstreifen(col):
    """Farbleitstreifen der Servicegänge am Boden (walk=True setzen)"""
    def item(room, x, y, w, h):
        a, b, c, e = kasten(x, y, w, h)
        room.add(b - 1000, (lambda d, im: d.rectangle([a + 13, b, a + 18, e - 1], fill=col)) if h >= w else (lambda d, im: d.rectangle([a, b + 13, c - 1, b + 18], fill=col)))
    return item
