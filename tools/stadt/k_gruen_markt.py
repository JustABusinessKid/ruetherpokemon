"""Marktstände und Straßenkunst für k_gruen.py: Hippiemarkt (Tisch mit Tuch, Ware, Gestell, Dach), Obst, Blumen, Losbude,
Staffelei des Karikaturisten, Decke des fliegenden Händlers, Kiste des Straßenmusikers, Sockel der lebenden Statue, Postkartenständer.
Menschenleer, ohne Schrift: Händler, Musiker und Statue stellt das Spiel hin."""
import math
import numpy as np
import k_gruen_kern as K
from k_gruen_kern import N, P, G, INK, baustein

GR = "Marktstände und Straßenkunst"
STAND = ("schmuck", "leder", "bilder", "hut", "raeucher", "batik", "obst", "blumen", "los")
TUCH = {"schmuck": G.SAMT0, "leder": (226, 208, 170), "bilder": P.WH1, "hut": (236, 222, 180), "raeucher": (226, 120, 44), "batik": (60, 46, 96), "obst": (70, 130, 80), "blumen": (240, 236, 224),
        "los": (214, 52, 48)}
DACH = {"schmuck": ((250, 246, 236), (250, 246, 236)), "leder": ((236, 216, 170), (250, 246, 236)), "bilder": ((250, 246, 236), (160, 200, 230)), "hut": ((250, 232, 160), (250, 246, 236)),
        "raeucher": ((240, 140, 60), (160, 80, 170)), "batik": ((140, 90, 190), (250, 200, 80)), "obst": ((80, 150, 90), (250, 246, 236)), "blumen": ((240, 150, 180), (250, 246, 236)),
        "los": ((224, 56, 50), (250, 246, 236))}
BILDER = (((250, 170, 70), (236, 90, 60), (60, 90, 150)), ((150, 210, 240), (60, 150, 200), (240, 226, 180)), ((250, 250, 244), (90, 150, 220), (236, 200, 150)), ((230, 120, 170), (120, 80, 170), (40, 50, 110)),
          ((250, 226, 120), (110, 170, 90), (70, 120, 70)))


def _bild(d, x, y, w, h, rng):
    """Kleines gerahmtes Bild: Himmel, Horizont, Land."""
    c = BILDER[int(rng.integers(0, len(BILDER)))]
    d.rectangle([x, y, x + w, y + h], fill=c[0], outline=(96, 70, 44))
    d.rectangle([x + 1, y + h // 2, x + w - 1, y + h - 1], fill=c[1]); d.rectangle([x + 1, y + h - 2, x + w - 1, y + h - 1], fill=c[2])
    d.point((x + w - 2, y + 2), fill=(255, 244, 190))


def _hut(d, x, y, r, rng):
    band = (P.RED, G.BLAU1, (40, 40, 46), P.TEAL, G.BOUG1, P.W2)[int(rng.integers(0, 6))]
    st = (P.STRAW0, P.STRAW1, P.STRAW2) if rng.random() < 0.8 else ((250, 250, 244), (232, 228, 216), (190, 184, 170))
    d.ellipse([x - r, y - r * 0.8, x + r, y + r * 0.8], fill=st[1], outline=P.STRAW3); d.arc([x - r + 1, y - r * 0.8 + 1, x + r - 1, y + r * 0.8 - 1], 150, 290, fill=st[0])
    d.ellipse([x - r * 0.5, y - r * 0.5, x + r * 0.5, y + r * 0.35], fill=st[0], outline=band)


def _ware(z, typ, x0, y0, x1, y1, rng):
    """Ware auf der Tischplatte [x0..x1] × [y0..y1]."""
    d = z.b; w = x1 - x0
    if typ == "schmuck":
        for k in range(x0 + 2, x1 - 5, 7):
            if rng.random() < 0.55:                     # Karten mit Ohrringen
                d.rectangle([k, y0 + 1, k + 4, y0 + 6], fill=P.WH0, outline=(150, 150, 160))
                for j in (2, 4): d.point((k + 1, y0 + j), fill=WAR[int(rng.integers(0, 6))]); d.point((k + 3, y0 + j), fill=WAR[int(rng.integers(0, 6))])
            else:                                       # Ketten im Bogen
                col = WAR[int(rng.integers(0, 6))]
                for j in range(3): d.arc([k - 1 + j, y0 + j, k + 5 - j, y0 + 7 - j], 0, 180, fill=col if j != 1 else G.MESSING0)
            col = WAR[int(rng.integers(0, 6))]
            d.ellipse([k, y1 - 4, k + 4, y1 - 1], outline=col); d.point((k + 2, y1 - 1), fill=G.MESSING0)                               # Armreifen
        d.rectangle([x1 - 6, y0, x1 - 2, y0 + 7], fill=(30, 28, 40), outline=(90, 86, 110)); d.arc([x1 - 6, y0 + 1, x1 - 2, y0 + 6], 0, 180, fill=G.MESSING0)   # Büste
    elif typ == "leder":
        k = x0 + 2
        while k < x1 - 8:
            a = int(rng.integers(0, 3)); col = (G.LEDER0, G.LEDER1, G.LEDER2, (60, 40, 30), (170, 60, 50))[int(rng.integers(0, 5))]
            if a == 0:                                  # Tasche
                d.rectangle([k, y0 + 3, k + 7, y1 - 1], fill=col, outline=G.LEDER3); d.arc([k + 1, y0, k + 6, y0 + 6], 180, 360, fill=G.LEDER3); d.point((k + 3, y0 + 5), fill=G.MESSING0); k += 10
            elif a == 1:                                # Gürtel, aufgerollt
                for j in (0, 6): d.ellipse([k, y0 + 1 + j, k + 5, y0 + 5 + j], fill=col, outline=G.LEDER3); d.point((k + 2, y0 + 3 + j), fill=G.LEDER3)
                k += 8
            else:                                       # Sandalen
                for j in (0, 4): d.ellipse([k + j, y0 + 2, k + j + 2, y0 + 8], fill=col, outline=G.LEDER3); d.line([(k + j, y0 + 4), (k + j + 2, y0 + 4)], fill=G.LEDER0)
                k += 9
    elif typ == "bilder":
        k = x0 + 2
        while k < x1 - 8:
            ww = int(rng.integers(6, 10)); _bild(d, k, y0 + int(rng.integers(0, 3)), ww, int(rng.integers(6, 9)), rng); k += ww + 3
    elif typ == "hut":
        for k in range(x0 + 6, x1 - 4, 11):
            _hut(d, k, y0 + 5 + int(rng.integers(-1, 2)), 5, rng)
            if rng.random() < 0.5: _hut(d, k + 1, y0 + 3, 4, rng)
    elif typ == "raeucher":
        k = x0 + 3
        while k < x1 - 8:
            a = int(rng.integers(0, 4))
            if a == 0:                                  # Stäbchen im Fächer
                for j in range(-3, 4): d.line([(k + 3, y1 - 2), (k + 3 + j, y0 + 1)], fill=(120, 84, 52)); d.point((k + 3 + j, y0 + 1), fill=WAR[(j + 3) % 6])
                k += 9
            elif a == 1:                                # Schachteln
                for j in range(3): d.rectangle([k, y0 + 1 + j * 3, k + 6, y0 + 3 + j * 3], fill=G.BATIK[int(rng.integers(0, 7))], outline=(60, 40, 60))
                k += 9
            elif a == 2:                                # Messingschale, Rauch
                d.ellipse([k, y0 + 4, k + 6, y0 + 8], fill=G.MESSING0, outline=G.MESSING1); d.point((k + 3, y0 + 5), fill=(250, 120, 60))
                for j, o in enumerate((0, 1, 0, -1, 0)): z.t.point((k + 3 + o, y0 + 2 - j * 2), fill=(226, 226, 230))
                k += 9
            else:                                       # kleine Figur
                d.ellipse([k + 1, y0 + 3, k + 5, y0 + 9], fill=G.MESSING0, outline=G.MESSING1); d.ellipse([k + 2, y0, k + 4, y0 + 3], fill=G.MESSING0, outline=G.MESSING1); k += 8
    elif typ == "batik":
        k = x0 + 2
        while k < x1 - 9:
            ww = int(rng.integers(8, 12))
            for j in range(int(rng.integers(2, 5))):
                col = G.BATIK[int(rng.integers(0, 7))]
                d.rectangle([k, y1 - 3 - j * 3, k + ww, y1 - 1 - j * 3], fill=col, outline=K.dunkel(col, 0.6)); d.point((k + 2, y1 - 2 - j * 3), fill=K.hell(col, 70)); d.point((k + ww - 3, y1 - 2 - j * 3), fill=K.hell(col, 70))
            k += ww + 2
    elif typ == "obst":
        F = ((240, 140, 40), (246, 216, 70), (220, 50, 44), (130, 190, 70), (150, 60, 130), (240, 190, 90))
        for k in range(x0 + 1, x1 - 9, 12):
            col = F[int(rng.integers(0, 6))]
            d.rectangle([k, y0, k + 10, y1], fill=P.W1, outline=P.W3); d.rectangle([k + 1, y0 + 1, k + 9, y1 - 2], fill=K.dunkel(col, 0.6))
            for j in range(12):
                fx, fy = k + 1 + int(rng.integers(0, 8)), y0 + 1 + int(rng.integers(0, max(1, y1 - y0 - 4)))
                d.rectangle([fx, fy, fx + 1, fy + 1], fill=col); d.point((fx, fy), fill=K.hell(col, 50))
        d.ellipse([x1 - 9, y0 + 1, x1 - 1, y1 - 2], fill=(60, 130, 70), outline=(30, 80, 44)); d.arc([x1 - 8, y0 + 2, x1 - 2, y1 - 3], 200, 340, fill=(40, 100, 54)); d.point((x1 - 6, y0 + 3), fill=(150, 210, 140))
    elif typ == "blumen":
        for k in range(x0 + 3, x1 - 3, 8):
            for row in (0, 1):
                cx, cy = k + row * 3, y0 + 3 + row * 6; col = BLUETEN[int(rng.integers(0, len(BLUETEN)))]
                d.ellipse([cx - 3, cy - 2, cx + 3, cy + 3], fill=(60, 96, 70), outline=(30, 54, 40))
                d.ellipse([cx - 4, cy - 5, cx + 4, cy + 1], fill=P.V2)
                for j in range(6): d.point((cx + int(rng.integers(-3, 4)), cy - 2 + int(rng.integers(-3, 3))), fill=col if j % 3 else K.hell(col, 50))


WAR = (P.TEAL, (240, 90, 80), G.MESSING0, P.WH0, G.LAVENDEL0, (60, 200, 220))
BLUETEN = (G.GERANIE0, P.YELLOW, P.PINK, P.WH0, G.LAVENDEL0, P.ORANGE, G.BOUG1, (250, 250, 160))


def _gestell(z, typ, x0, x1, yo, yu, rng):
    """Gestell hinter dem Tisch mit hängender Ware zwischen yo (Querstange) und yu."""
    d = z.b
    for px in (x0, x1): d.line([(px, yu + 4), (px, yo)], fill=P.W3, width=2)
    d.line([(x0, yo), (x1, yo)], fill=P.W3, width=2)
    k = x0 + 4
    while k < x1 - 6:
        if typ == "schmuck":
            col = WAR[int(rng.integers(0, 6))]; l0 = int(rng.integers(6, yu - yo - 2))
            for j in range(1, l0): d.point((k + (j // 3) % 2, yo + j), fill=col if j % 2 else G.MESSING0)
            d.rectangle([k - 1, yo + l0, k + 1, yo + l0 + 2], fill=col); k += 4
        elif typ == "leder":
            col = (G.LEDER0, G.LEDER1, G.LEDER2, (60, 40, 30), (170, 60, 50))[int(rng.integers(0, 5))]
            d.line([(k + 4, yo + 1), (k + 2, yo + 7)], fill=G.LEDER3); d.line([(k + 4, yo + 1), (k + 6, yo + 7)], fill=G.LEDER3)
            d.rectangle([k, yo + 7, k + 8, yo + 15], fill=col, outline=G.LEDER3); d.line([(k + 1, yo + 10), (k + 7, yo + 10)], fill=K.hell(col, 30)); d.point((k + 4, yo + 9), fill=G.MESSING0); k += 11
        elif typ == "bilder":
            ww = int(rng.integers(9, 14)); _bild(d, k, yo + 3, ww, int(rng.integers(9, 14)), rng); k += ww + 3
        elif typ == "hut":
            for j in (0, 8): _hut(d, k + 4, yo + 5 + j, 4.5, rng)
            k += 11
        elif typ == "batik":
            col = G.BATIK[int(rng.integers(0, 7))]; ww = int(rng.integers(9, 13)); hh = yu - yo - int(rng.integers(0, 5))
            d.polygon([(k, yo + 1), (k + ww, yo + 1), (k + ww, yo + hh), (k + ww - 3, yo + hh - 2), (k + ww // 2, yo + hh), (k + 2, yo + hh - 2), (k, yo + hh)], fill=col, outline=K.dunkel(col, 0.55))
            c2 = G.BATIK[int(rng.integers(0, 7))]
            d.ellipse([k + ww // 2 - 3, yo + hh // 2 - 3, k + ww // 2 + 3, yo + hh // 2 + 3], outline=K.hell(col, 80)); d.point((k + ww // 2, yo + hh // 2), fill=c2)
            for j in range(yo + 4, yo + hh - 3, 5): d.point((k + 1, j), fill=c2); d.point((k + ww - 1, j + 2), fill=c2)
            k += ww + 2
        elif typ == "raeucher":
            col = G.BATIK[int(rng.integers(0, 7))]
            d.line([(k + 2, yo + 1), (k + 2, yo + 5)], fill=G.MESSING1); d.ellipse([k, yo + 5, k + 4, yo + 10], fill=col, outline=K.dunkel(col, 0.5)); d.line([(k + 2, yo + 10), (k + 2, yo + 14)], fill=col); k += 8
        else: break


@baustein("stand", r=lambda w: (int(w.get("breite", 60)) // 2 + 16, 84, int(w.get("breite", 60)) // 2 + 26, 24), gruppe=GR, feld=(2, 1), ebene="base",
          text="Marktstand; typ " + ", ".join(STAND) + "; breite Pixel; dach=False ohne Tuchdach; Bodenpunkt = Mitte der Vorderkante", var={"typ": STAND, "dach": (False,)})
def stand(z, rng, typ="schmuck", breite=60, dach=True, tuch=None):
    x, y = z.x, z.y; d = z.b; hb = int(breite) // 2; x0, x1 = x - hb, x + hb
    T = tuch or TUCH[typ]
    z.s.polygon([(x0 + 4, y - 22), (x1 + 8, y - 22), (x1 + 8, y + 5), (x0 + 4, y + 5)], fill=255)
    if typ == "los":                                    # Bude: Kasten mit Tresen, Preise an der Rückwand, Glücksrad
        d.rectangle([x0, y - 44, x1, y - 22], fill=(250, 240, 214), outline=INK)
        for k in range(x0 + 5, x1 - 4, 8):
            for j in (0, 9):
                col = (P.PINK, P.TEAL, P.YELLOW, (170, 120, 80), P.WH0, G.LAVENDEL0)[int(rng.integers(0, 6))]
                d.ellipse([k - 3, y - 40 + j, k + 3, y - 34 + j], fill=col, outline=K.dunkel(col, 0.6)); d.point((k - 2, y - 41 + j), fill=col); d.point((k + 2, y - 41 + j), fill=col); d.point((k - 1, y - 38 + j), fill=INK); d.point((k + 1, y - 38 + j), fill=INK)
        d.rectangle([x0, y - 22, x1, y], fill=T, outline=INK)
        for k in range(x0 + 6, x1, 12): d.rectangle([k, y - 21, k + 5, y - 1], fill=(250, 216, 80))
        d.rectangle([x0 - 2, y - 25, x1 + 2, y - 21], fill=P.W0, outline=INK)
        for k in range(x0 + 4, x1 - 2, 6): d.rectangle([k, y - 24, k + 2, y - 23], fill=(P.RED, P.TEAL, P.YELLOW, P.PINK)[(k // 6) % 4])
        rx, ry = x1 + 9, y - 16
        z.b.line([(rx, y), (rx, ry)], fill=P.W3, width=2)
        for i in range(8):
            a0 = i * 45; d.pieslice([rx - 9, ry - 9, rx + 9, ry + 9], a0, a0 + 45, fill=(P.RED, P.WH0, P.YELLOW, G.BLAU1)[i % 4])
        d.ellipse([rx - 9, ry - 9, rx + 9, ry + 9], outline=INK); d.ellipse([rx - 1, ry - 1, rx + 1, ry + 1], fill=G.MESSING0); d.polygon([(rx - 2, ry - 12), (rx + 2, ry - 12), (rx, ry - 8)], fill=INK)
    else:
        if typ not in ("obst", "blumen"): _gestell(z, typ, x0 + 1, x1 - 1, y - 50, y - 30, rng)
        d.rectangle([x0, y - 10, x1, y], fill=K.dunkel(T, 0.84), outline=INK)                  # Tuch fällt vorn herab
        for k in range(x0 + 4, x1, 7): d.line([(k, y - 9), (k + int(rng.integers(-1, 2)), y - 1)], fill=K.dunkel(T, 0.68))
        if typ in ("batik", "raeucher", "schmuck"):
            for k in range(x0 + 2, x1 - 1, 4): d.point((k, y - 2), fill=(G.MESSING0, P.TEAL, P.PINK)[(k // 4) % 3])
        d.rectangle([x0, y - 26, x1, y - 10], fill=T, outline=INK); d.line([(x0 + 1, y - 25), (x1 - 1, y - 25)], fill=K.hell(T, 26))
        _ware(z, typ, x0 + 1, y - 24, x1 - 1, y - 12, rng)
        if typ == "blumen":                             # Eimer vor dem Stand
            for k in range(x0 + 6, x1 - 2, 12):
                col = BLUETEN[int(rng.integers(0, len(BLUETEN)))]
                d.polygon([(k - 4, y - 3), (k + 4, y - 3), (k + 3, y + 5), (k - 3, y + 5)], fill=G.STAHL2, outline=INK); d.line([(k - 3, y - 2), (k - 2, y + 4)], fill=G.STAHL0)
                d.ellipse([k - 6, y - 12, k + 6, y - 2], fill=P.V2, outline=P.V4)
                for j in range(9): d.rectangle([k + int(rng.integers(-4, 4)), y - 10 + int(rng.integers(0, 6)), k + int(rng.integers(-4, 4)) + 1, y - 9 + int(rng.integers(0, 6))], fill=col if j % 3 else K.hell(col, 50))
        if typ == "obst":                               # Kisten davor, Waage
            for k in (x0 + 2, x1 - 14):
                d.rectangle([k, y - 3, k + 12, y + 5], fill=P.W1, outline=P.W3); d.line([(k + 1, y + 1), (k + 11, y + 1)], fill=P.W2)
                for j in range(5): d.ellipse([k + 1 + j * 2, y - 6, k + 4 + j * 2, y - 3], fill=((240, 140, 40), (130, 190, 70))[k == x0 + 2], outline=(120, 70, 20))
            d.rectangle([x - 3, y - 30, x + 3, y - 25], fill=G.STAHL1, outline=G.STAHL3); d.ellipse([x - 5, y - 33, x + 5, y - 29], fill=G.STAHL0, outline=G.STAHL3)
    if dach:
        c1, c2 = DACH[typ]; t = z.t; yo, yu = y - 78, y - 46
        for px in (x0 - 2, x1 + 2): d.line([(px, y - 2), (px, yu)], fill=G.STAHL3, width=2)
        z.s.polygon([(x0 + 6, y - 40), (x1 + 16, y - 40), (x1 + 16, y - 18), (x0 + 6, y - 18)], fill=255)
        t.polygon([(x0 - 2, yo), (x1 + 2, yo), (x1 + 6, yu), (x0 - 6, yu)], fill=c1, outline=INK)
        n = max(4, int(breite / 9))
        for i in range(n):
            if i % 2: t.polygon([(x0 - 2 + (breite + 4) * i / n, yo + 1), (x0 - 2 + (breite + 4) * (i + 1) / n, yo + 1), (x0 - 6 + (breite + 12) * (i + 1) / n, yu - 1), (x0 - 6 + (breite + 12) * i / n, yu - 1)], fill=c2)
        t.line([(x0 - 1, yo + 1), (x1 + 1, yo + 1)], fill=K.hell(c1, 30))
        t.rectangle([x0 - 6, yu, x1 + 6, yu + 5], fill=K.dunkel(c1, 0.86), outline=INK)
        for i in range(n):
            if i % 2: t.rectangle([x0 - 5 + (breite + 10) * i / n, yu + 1, x0 - 6 + (breite + 10) * (i + 1) / n, yu + 4], fill=K.dunkel(c2, 0.86))
        for k in range(x0 - 4, x1 + 6, 6): t.polygon([(k - 2, yu + 5), (k + 2, yu + 5), (k, yu + 8)], fill=K.dunkel(c1, 0.8), outline=INK)


@baustein("staffelei", r=(40, 56, 50, 24), text="Staffelei des Karikaturisten mit zwei Hockern und Musterblättern", gruppe=GR, feld=(2, 1))
def staffelei(z, rng):
    x, y = z.x, z.y; d = z.b
    z.s.polygon([(x - 6, y), (x + 10, y), (x + 30, y + 10), (x + 10, y + 10)], fill=255)
    d.line([(x - 9, y), (x - 3, y - 40)], fill=P.W2, width=2); d.line([(x + 9, y), (x + 3, y - 40)], fill=P.W2, width=2); d.line([(x, y - 6), (x, y - 42)], fill=P.W3, width=2)
    d.rectangle([x - 12, y - 38, x + 12, y - 12], fill=P.W1, outline=INK); d.rectangle([x - 10, y - 36, x + 10, y - 14], fill=G.PAPIER0, outline=G.PAPIER2)
    d.ellipse([x - 5, y - 33, x + 5, y - 20], outline=(70, 70, 80)); d.arc([x - 7, y - 36, x + 7, y - 26], 180, 360, fill=(70, 70, 80))        # Skizze: Kopf mit Frisur
    d.point((x - 2, y - 28), fill=INK); d.point((x + 2, y - 28), fill=INK); d.arc([x - 3, y - 27, x + 3, y - 22], 20, 160, fill=(200, 60, 60)); d.line([(x + 1, y - 27), (x + 4, y - 24)], fill=(70, 70, 80))
    d.rectangle([x - 13, y - 12, x + 13, y - 10], fill=P.W0, outline=INK)
    for k, col in ((-8, P.RED), (-5, G.BLAU1), (-2, INK)): d.line([(x + k, y - 13), (x + k + 2, y - 13)], fill=col)
    for hx, hy in ((-24, 4), (24, 2)):                  # Klapphocker
        z.s.rectangle([x + hx - 3, y + hy - 3, x + hx + 8, y + hy + 4], fill=255)
        d.line([(x + hx - 4, y + hy + 3), (x + hx + 4, y + hy - 5)], fill=G.STAHL3); d.line([(x + hx + 4, y + hy + 3), (x + hx - 4, y + hy - 5)], fill=G.STAHL3)
        d.rectangle([x + hx - 5, y + hy - 8, x + hx + 5, y + hy - 4], fill=(60, 90, 150) if hx < 0 else (190, 60, 50), outline=INK)
    px = x + 14                                         # Mappe mit Mustern, angelehnt
    d.polygon([(px, y - 2), (px + 16, y - 2), (px + 14, y - 22), (px + 2, y - 22)], fill=(50, 54, 62), outline=INK)
    for i, (ax, ay) in enumerate(((2, -20), (8, -20), (3, -11), (9, -11))):
        d.rectangle([px + ax, y + ay, px + ax + 4, y + ay + 6], fill=G.PAPIER0); d.ellipse([px + ax + 1, y + ay + 1, px + ax + 3, y + ay + 4], outline=(90, 90, 100)); d.point((px + ax + 2, y + ay + 5), fill=(P.RED, G.BLAU1, P.YELLOW, P.TEAL)[i])


DECKE = ("taschen", "brillen", "uhren", "tuecher", "figuren", "schuhe", "faecher")


@baustein("haendlerdecke", r=(50, 50, 60, 24), text="Decke eines fliegenden Händlers mit Ware; typ " + ", ".join(DECKE) + "; Bodenpunkt = Mitte der Vorderkante", gruppe=GR, feld=(2, 1),
          var={"typ": DECKE})
def haendlerdecke(z, rng, typ=None, w=52, h=30):
    x, y = z.x, z.y; d = z.b; typ = typ or DECKE[int(rng.integers(0, len(DECKE)))]
    x0, x1, y0, y1 = x - w // 2, x + w // 2, y - h, y
    col = ((246, 244, 236), (200, 214, 236), (236, 220, 190), (60, 60, 70))[int(rng.integers(0, 4))]
    z.s.polygon([(x0 + 2, y0 + 3), (x1 + 3, y0 + 3), (x1 + 3, y1 + 2), (x0 + 2, y1 + 2)], fill=255)
    d.polygon([(x0 + 2, y0), (x1 - 1, y0 + 1), (x1, y1 - 1), (x0, y1), (x0 - 1, y0 + 8)], fill=col, outline=K.dunkel(col, 0.6))
    for k in range(x0 + 8, x1 - 2, 11): d.line([(k, y0 + 2), (k + int(rng.integers(-2, 3)), y1 - 2)], fill=K.dunkel(col, 0.9))
    for cx, cy in ((x0, y1), (x1, y1 - 1), (x0 + 2, y0), (x1 - 1, y0 + 1)): d.line([(cx, cy), (x + int(rng.integers(-3, 4)), y1 + 4)], fill=(150, 140, 120))      # Schnüre zum schnellen Einpacken
    for j in range(y0 + 4, y1 - 5, 9):
        for k in range(x0 + 4, x1 - 7, 9 if typ != "tuecher" else 12):
            c = (G.LEDER1, (30, 30, 36), P.RED, G.BLAU1, (236, 200, 60), P.PINK, P.TEAL, P.WH0, G.LEDER0)[int(rng.integers(0, 9))]
            kx, ky = k + int(rng.integers(-1, 2)), j + int(rng.integers(-1, 2))
            if typ == "taschen":
                d.rectangle([kx, ky + 2, kx + 6, ky + 7], fill=c, outline=K.dunkel(c, 0.5)); d.arc([kx + 1, ky - 1, kx + 5, ky + 4], 180, 360, fill=K.dunkel(c, 0.5)); d.point((kx + 3, ky + 4), fill=G.MESSING0)
            elif typ == "brillen":
                d.rectangle([kx, ky + 2, kx + 2, ky + 4], fill=(30, 30, 36), outline=c); d.rectangle([kx + 4, ky + 2, kx + 6, ky + 4], fill=(30, 30, 36), outline=c); d.point((kx + 3, ky + 2), fill=c)
            elif typ == "uhren":
                d.line([(kx + 3, ky), (kx + 3, ky + 7)], fill=c); d.ellipse([kx + 1, ky + 2, kx + 5, ky + 6], fill=G.MESSING0 if rng.random() < 0.5 else G.STAHL1, outline=INK); d.point((kx + 3, ky + 4), fill=P.WH0)
            elif typ == "tuecher":
                d.rectangle([kx, ky, kx + 9, ky + 6], fill=c, outline=K.dunkel(c, 0.6)); d.line([(kx + 1, ky + 3), (kx + 8, ky + 3)], fill=K.hell(c, 50)); d.point((kx + 4, ky + 1), fill=K.hell(c, 80))
            elif typ == "figuren":
                d.rectangle([kx + 2, ky + 2, kx + 4, ky + 7], fill=(90, 60, 40), outline=(50, 32, 22)); d.ellipse([kx + 1, ky - 1, kx + 5, ky + 3], fill=(110, 74, 48), outline=(50, 32, 22)); d.point((kx + 3, ky + 5), fill=c)
            elif typ == "schuhe":
                for o in (0, 4): d.ellipse([kx + o, ky + 1, kx + o + 2, ky + 7], fill=c, outline=K.dunkel(c, 0.5)); d.point((kx + o + 1, ky + 2), fill=P.WH0)
            else:
                d.pieslice([kx - 1, ky, kx + 8, ky + 9], 200, 340, fill=c, outline=K.dunkel(c, 0.5)); d.line([(kx + 3, ky + 5), (kx + 4, ky + 1)], fill=K.hell(c, 60))


@baustein("musikerkiste", r=(44, 40, 50, 24), text="Platz des Straßenmusikers: offener Koffer mit Münzen, Verstärker, Hocker; typ gitarre, hut, geige", gruppe=GR, feld=(2, 1),
          var={"typ": ("gitarre", "hut", "geige")})
def musikerkiste(z, rng, typ="gitarre"):
    x, y = z.x, z.y; d = z.b
    if typ == "hut":
        z.s.ellipse([x - 5, y - 4, x + 12, y + 4], fill=255)
        d.ellipse([x - 9, y - 6, x + 9, y + 3], fill=(60, 56, 54), outline=INK); d.ellipse([x - 5, y - 4, x + 5, y + 1], fill=(30, 28, 28)); d.arc([x - 8, y - 5, x + 8, y + 2], 160, 280, fill=(110, 104, 100))
    else:
        L = 19 if typ == "gitarre" else 13
        z.s.polygon([(x - L + 3, y - 9), (x + L + 4, y - 9), (x + L + 4, y + 4), (x - L + 3, y + 4)], fill=255)
        d.ellipse([x - L, y - 12, x - L + 16, y + 1], fill=(36, 32, 34), outline=INK); d.ellipse([x - 6, y - 10, x + 5, y - 1], fill=(36, 32, 34), outline=INK)
        d.rectangle([x, y - 8, x + L, y - 3], fill=(36, 32, 34), outline=INK)
        d.ellipse([x - L + 2, y - 10, x - L + 14, y - 1], fill=(170, 36, 48)); d.ellipse([x - 4, y - 8, x + 3, y - 3], fill=(170, 36, 48)); d.rectangle([x + 1, y - 7, x + L - 1, y - 4], fill=(150, 30, 40))
        d.ellipse([x - L + 3, y - 9, x - L + 9, y - 5], fill=(200, 60, 70))
        d.polygon([(x - L, y - 13), (x + L, y - 10), (x + L, y - 12), (x - L + 2, y - 20)], fill=(50, 46, 48), outline=INK)                 # aufgeklappter Deckel
    for _ in range(9):
        cx, cy = x + int(rng.integers(-12, 4)), y - 3 - int(rng.integers(0, 5)) if typ != "hut" else y - 1 - int(rng.integers(0, 3))
        d.point((cx, cy), fill=(G.MESSING0, G.STAHL0, G.MESSING1)[int(rng.integers(0, 3))])
    ax = x + 26                                         # Verstärker
    z.s.rectangle([ax - 5, y - 10, ax + 12, y + 3], fill=255)
    d.rectangle([ax - 8, y - 16, ax + 8, y], fill=(40, 40, 46), outline=INK); d.rectangle([ax - 6, y - 12, ax + 6, y - 2], fill=(84, 84, 92))
    for k in range(-5, 6, 2): d.line([(ax + k, y - 11), (ax + k, y - 3)], fill=(56, 56, 64))
    d.line([(ax - 7, y - 15), (ax + 7, y - 15)], fill=(110, 110, 120)); d.point((ax - 5, y - 14), fill=P.RED); d.point((ax + 5, y - 14), fill=G.MESSING0)
    d.line([(ax - 8, y - 4), (ax - 14, y + 2)], fill=(30, 30, 34)); d.line([(ax - 14, y + 2), (x + 6, y + 3)], fill=(30, 30, 34))
    hx = x - 30                                         # Hocker
    z.s.ellipse([hx - 3, y - 3, hx + 10, y + 4], fill=255)
    for k in (-4, 4): d.line([(hx + k, y), (hx + k * 0.6, y - 9)], fill=P.W3, width=2)
    d.ellipse([hx - 6, y - 14, hx + 6, y - 7], fill=P.W1, outline=INK); d.ellipse([hx - 4, y - 13, hx + 1, y - 10], fill=P.W0)


@baustein("statuensockel", r=(30, 36, 40, 24), text="Sockel der lebenden Statue mit Münzbüchse; typ silber, gold, weiss, bronze", gruppe=GR, var={"typ": ("silber", "gold", "weiss", "bronze")})
def statuensockel(z, rng, typ="silber"):
    x, y = z.x, z.y; d = z.b
    F = {"silber": (G.STAHL0, G.STAHL1, G.STAHL3), "gold": ((255, 236, 150), G.MESSING0, G.MESSING1), "weiss": (P.WH0, P.WH1, P.WH3), "bronze": ((170, 130, 90), (130, 96, 62), (84, 60, 40))}[typ]
    z.s.polygon([(x - 7, y - 10), (x + 15, y - 10), (x + 15, y + 4), (x - 7, y + 4)], fill=255)
    d.rectangle([x - 11, y - 12, x + 11, y], fill=F[1], outline=INK); d.line([(x - 10, y - 11), (x - 10, y - 1)], fill=F[0]); d.rectangle([x + 6, y - 11, x + 10, y - 1], fill=F[2])
    d.rectangle([x - 8, y - 9, x + 4, y - 3], outline=F[2])
    d.polygon([(x - 12, y - 12), (x + 12, y - 12), (x + 10, y - 22), (x - 10, y - 22)], fill=F[0], outline=INK); d.line([(x - 9, y - 14), (x + 9, y - 14)], fill=F[1])
    for s in (-3, 3): d.ellipse([x + s - 2, y - 20, x + s + 2, y - 16], outline=F[2])            # Fußabdrücke: hier steht sie
    cx = x - 20                                         # Büchse
    z.s.ellipse([cx - 1, y - 2, cx + 8, y + 4], fill=255)
    d.rectangle([cx - 4, y - 7, cx + 4, y + 1], fill=F[1], outline=INK); d.ellipse([cx - 4, y - 10, cx + 4, y - 5], fill=F[0], outline=INK); d.line([(cx - 2, y - 8), (cx + 2, y - 8)], fill=INK)
    d.point((cx + 7, y + 1), fill=G.MESSING0); d.point((cx - 6, y + 2), fill=G.MESSING1)


@baustein("postkartenstaender", r=(24, 50, 34, 24), text="Postkartenständer, drehbar, drei Etagen", gruppe=GR)
def postkartenstaender(z, rng, hoehe=38):
    x, y = z.x, z.y; d = z.b
    z.s.polygon([(x - 3, y), (x + 7, y), (x + 24, y + 9), (x + 12, y + 9)], fill=255)
    d.line([(x - 7, y), (x + 7, y)], fill=G.EISEN3, width=2); d.line([(x - 4, y - 3), (x + 4, y + 2)], fill=G.EISEN2)
    d.line([(x, y), (x, y - hoehe)], fill=G.EISEN2, width=2)
    for e in range(3):
        ey = y - hoehe + 2 + e * 11
        d.rectangle([x - 9, ey + 8, x + 9, ey + 9], fill=G.EISEN1)
        for k in range(-9, 8, 5):
            c = BILDER[int(rng.integers(0, len(BILDER)))]
            d.rectangle([x + k, ey, x + k + 4, ey + 7], fill=P.WH0, outline=(120, 116, 106)); d.rectangle([x + k + 1, ey + 1, x + k + 3, ey + 3], fill=c[0]); d.rectangle([x + k + 1, ey + 4, x + k + 3, ey + 6], fill=c[1])
    d.ellipse([x - 2, y - hoehe - 3, x + 2, y - hoehe + 1], fill=G.MESSING0, outline=G.EISEN3)
