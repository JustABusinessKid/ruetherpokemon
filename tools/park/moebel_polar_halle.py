"""Stuecke der Polarlichterhalle (Freizeitpark Imaginelane): Eis und Gletscher, Gleise der beiden Bahnen aus der Karten-JSON, die Szenen der Themenfahrt
„Die Legende des Nordlichts“, Eisbar, Eiswand (Kletterpark), Forschungslager, Lichtadern, Polarlicht. Aufbau wie tools/ibiza/infurn.py.
Selbstleuchtendes malt room.leucht (kommt nach dem Nachtlicht aufs Bild), Lichtinseln setzt room.glow."""
import math, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "ibiza"))
import numpy as np
from PIL import Image, ImageDraw
import inroom, noise as N, pal as P
from inroom import T, dark, lite
from infurn import box, rng_of
from moebel_polar import (INK, STAHL, STAHL2, STAHL3, HOLZ, HOLZ2, HOLZ3, EIS0, EIS1, EIS2, EIS3, SCHNEE0, SCHNEE1, SCHNEE2, FELL, FELL2, ORANGE, ROT, GELB,
                          GRUEN, VIOLETT, CYAN, WARM)

A = lambda c, a=255: tuple(c[:3]) + (a,)


# ====================== Eis, Licht ======================
def eisblock(art="brocken"):
    """Eisbrocken und Eistuerme im Raum (gesperrt): brocken, turm (hoher Serac), scholle (flach, aufgeschoben)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            r = rng_of(x, y, 51)
            n = max(1, w * h) if art != "turm" else max(1, (w * h + 1) // 2)
            for i in range(n):
                qx = a + (i % w) * T + 16 + int(r.integers(-3, 4)); qy = b + (i // w) * T + 27
                hh = {"brocken": 20, "turm": 38, "scholle": 11}[art] + int(r.integers(0, 7)); ww = 13 + int(r.integers(0, 4))
                room.shadow(qx - ww, qy - 7, qx + ww, qy + 1, 1)
                k = int(r.integers(2, 6))
                d.polygon([(qx - ww, qy), (qx - ww + 3, qy - hh * 0.6), (qx - 4, qy - hh), (qx + k, qy - hh + 4), (qx + ww - 2, qy - hh * 0.5), (qx + ww, qy)], fill=EIS1, outline=EIS3)
                d.polygon([(qx - ww + 3, qy - hh * 0.6), (qx - 4, qy - hh), (qx + k, qy - hh + 4), (qx - 2, qy - hh * 0.45)], fill=EIS0)
                d.polygon([(qx + k, qy - hh + 4), (qx + ww - 2, qy - hh * 0.5), (qx + ww, qy), (qx + 2, qy)], fill=EIS2)
                d.line([(qx - 2, qy - hh * 0.45), (qx + 2, qy)], fill=EIS3); d.line([(qx - ww + 4, qy - 3), (qx - 4, qy - 2)], fill=(240, 250, 254))
        room.add(e - 2, draw)
    return item


def lichtader(farbe=CYAN, k=0.55):
    """Lichtader im Eis: gezackte leuchtende Linie laengs durch das Stueck (begehbar: walk=True). Zeigt den Weg."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        r = rng_of(x, y, 61)
        n = max(2, (w if w >= h else h) * 2)
        pts = [((a + (c - a) * i / n, (b + e) / 2 + float(r.integers(-9, 10))) if w >= h else ((a + c) / 2 + float(r.integers(-9, 10)), b + (e - b) * i / n)) for i in range(n + 1)]

        def leucht(d, im):
            d.line(pts, fill=A(dark(farbe, 0.7), 200), width=5); d.line(pts, fill=A(farbe), width=3); d.line(pts, fill=(255, 255, 255, 235), width=1)
            for i, (qx, qy) in enumerate(pts[1:-1]):
                if i % 2 == 0: d.line([(qx, qy), (qx + (7 if i % 4 else -7), qy + (6 if w >= h else 0) - (0 if w >= h else 6))], fill=A(farbe, 220), width=1)
        room.leucht(leucht)
        for qx, qy in pts[::2]: room.glow(qx, qy, 54, farbe, k)
    return item


def lichtmast(farbe=(200, 232, 255), r=150, k=0.9):
    """Lichtmast: Fuss am Boden, Scheinwerferkopf auf der Deck-Ebene, breite kuehle Lichtinsel (einer der „einzelnen Spots“ der Halle)"""
    def item(room, x, y, w, h):
        a, b = x * T + 16, y * T + 27
        room.add(b, lambda d, im: (room.shadow(a - 6, b - 5, a + 6, b + 1, 1), d.polygon([(a - 6, b), (a + 6, b), (a + 2, b - 9), (a - 2, b - 9)], fill=(70, 78, 92), outline=INK),
                                   d.line([(a, b - 9), (a, b - 30)], fill=(150, 162, 178), width=2)))
        room.top(lambda d, im: (d.line([(a, b - 30), (a, b - 58)], fill=(150, 162, 178, 255), width=2), d.rectangle([a - 8, b - 64, a + 8, b - 56], fill=(60, 68, 82, 255), outline=INK + (255,))))
        room.leucht(lambda d, im: d.rectangle([a - 6, b - 60, a + 6, b - 58], fill=A(farbe)), oben=True)
        room.glow(a, b + 4, r, farbe, k)
    return item


def wegweiser():
    """Wegweiser ohne Schrift: Pfahl mit farbigen Pfeilbrettern, eigenes Licht"""
    def item(room, x, y, w, h):
        a, b = x * T + 16, y * T + 28

        def draw(d, im):
            room.shadow(a - 5, b - 4, a + 5, b + 1, 1)
            d.rectangle([a - 2, b - 40, a + 2, b], fill=HOLZ2, outline=INK)
            for i, (col, s_) in enumerate(((GRUEN, 1), (CYAN, -1), (ORANGE, 1), (VIOLETT, -1))):
                v = b - 38 + i * 8
                pts = [(a, v), (a + s_ * 15, v), (a + s_ * 20, v + 3), (a + s_ * 15, v + 6), (a, v + 6)]
                d.polygon(pts, fill=dark(col, 0.8), outline=INK); d.line([(a + s_ * 3, v + 3), (a + s_ * 13, v + 3)], fill=(250, 250, 250))
        room.add(b, draw); room.glow(a, b - 14, 70, (255, 240, 210), 0.8)
        room.spot("schild", a, y * T + 16)
    return item


def sterne(room, x0, y0, x1, y1, n=None, seed=7):
    """Sternenboden der Polarnacht: Lichtpunkte im Eis ueber einem Feldrechteck (nur Bild)"""
    r = N.rnd(seed * 7919 + x0 * 31 + y0)
    pts = [(x0 * T + r.random() * (x1 - x0 + 1) * T, y0 * T + r.random() * (y1 - y0 + 1) * T, r.random()) for _ in range(n or (x1 - x0 + 1) * (y1 - y0 + 1) // 2)]

    def leucht(d, im):
        for qx, qy, v in pts:
            if room.g[int(qy // T)][int(qx // T)] not in ".P": continue
            col = (255, 255, 255, 255) if v > 0.3 else (170, 220, 255, 255)
            d.point((qx, qy), fill=col)
            if v > 0.82: d.line([(qx - 2, qy), (qx + 2, qy)], fill=col); d.line([(qx, qy - 2), (qx, qy + 2)], fill=col)
    room.leucht(leucht)


def polarlicht(room, x0, y0, x1, y1, seed=3, staerke=1.0):
    """Polarlichtbaender ueber einem Feldrechteck auf der Deck-Ebene (durchscheinend, leuchtend): das gebackene Stueck Himmel; das bewegte kommt zur Laufzeit"""
    a, b, c, e = x0 * T, y0 * T, (x1 + 1) * T, (y1 + 1) * T
    quer = (c - a) >= (e - b)

    def leucht(d, im):
        lay = Image.new("RGBA", im.size, (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
        L = (c - a) if quer else (e - b); B_ = (e - b) if quer else (c - a)
        for j, (col, ph) in enumerate(((GRUEN, 0.0), (VIOLETT, 1.7), (CYAN, 3.1))):
            for u in range(0, int(L), 2):
                v = B_ * (0.28 + 0.22 * j) + math.sin(u * 0.013 + ph + seed) * B_ * 0.16 + math.sin(u * 0.041 + seed * 2 + j) * B_ * 0.05
                hh = B_ * (0.16 - 0.03 * j) * (0.6 + 0.4 * math.sin(u * 0.02 + j + seed))
                al = int((70 + 50 * math.sin(u * 0.05 + j * 2 + seed)) * staerke)
                if quer: dl.line([(a + u, b + v - hh), (a + u, b + v)], fill=A(col, max(18, al)), width=2); dl.point((a + u, b + v), fill=A(lite(col, 60), min(255, al + 90)))
                else: dl.line([(a + v - hh, b + u), (a + v, b + u)], fill=A(col, max(18, al)), width=2); dl.point((a + v, b + u), fill=A(lite(col, 60), min(255, al + 90)))
        im.alpha_composite(lay)
    room.leucht(leucht, oben=True)
    for i in range(max(1, int(((c - a) if quer else (e - b)) / 120))):
        f = (i + 0.5) / max(1, int(((c - a) if quer else (e - b)) / 120))
        room.glow(a + (c - a) * (f if quer else 0.5), b + (e - b) * (0.5 if quer else f), 150, (110, 240, 170) if i % 2 == 0 else (170, 120, 240), 0.45 * staerke)


# ====================== Gleise der Bahnen (Mittellinien der JSON) ======================
def gleise(room, bahnen, offen):
    """bahnen: [(art, [(x, y, hoehe_m), …])] in Feldern. Bis 3 m Hoehe festes Gleis auf dem Boden (die Felder sperrt der Plan), darueber auf der
    Deck-Ebene mit Schlagschatten und Stuetzen (Stuetzen nur auf Feldern, fuer die offen(x, y) gilt). Dazu Lichtadern entlang „Durch das Eis“."""
    FARBE = {"eis": ((46, 54, 70), (92, 102, 120), (196, 212, 226)), "flug": ((70, 86, 110), (112, 130, 156), (226, 238, 248))}
    stuetzen = []; adern = []
    for art, pts in bahnen:
        n = len(pts); weg = 0.0
        for i in range(n):
            a, b = pts[i], pts[(i + 1) % n]
            vor = weg; weg += math.hypot(b[0] - a[0], b[1] - a[1])
            hh = (a[2] + b[2]) / 2
            if hh > 3 and int(vor / 7) != int(weg / 7) and offen(int(a[0]), int(a[1])): stuetzen.append((a[0] * T, a[1] * T, hh))
            if art == "eis" and int(vor / 3.2) != int(weg / 3.2): adern.append((a, b, hh))
    for px, py, hh in stuetzen:
        room.add(py + 3, lambda d, im, px=px, py=py: (room.shadow(px - 5, py - 4, px + 5, py + 2, 1), d.ellipse([px - 5, py - 4, px + 5, py + 4], fill=(84, 96, 114), outline=INK),
                                                      d.ellipse([px - 2, py - 2, px + 2, py + 1], fill=(150, 164, 182))))

    def nach(base, top):
        sch = Image.new("RGBA", base.size, (0, 0, 0, 0)); ds = ImageDraw.Draw(sch)
        db = ImageDraw.Draw(base); dt = ImageDraw.Draw(top)
        segs = []
        for art, pts in bahnen:
            n = len(pts)
            for i in range(n):
                a, b = pts[i], pts[(i + 1) % n]; segs.append(((a[2] + b[2]) / 2, art, a, b))
        for hh, art, a, b in segs:                                     # Schlagschatten der hohen Strecken auf den Boden
            if hh > 3:
                o = min(34, hh * 1.5)
                ds.line([(a[0] * T + o * 0.5, a[1] * T + o), (b[0] * T + o * 0.5, b[1] * T + o)], fill=(6, 12, 26, 70), width=13)
        base.alpha_composite(sch)
        db = ImageDraw.Draw(base)
        for hh, art, a, b in sorted(segs, key=lambda q: q[0]):
            bett, schwelle, schiene = FARBE[art]
            ax, ay, bx, by = a[0] * T, a[1] * T, b[0] * T, b[1] * T
            L = math.hypot(bx - ax, by - ay) or 1; ux, uy = (bx - ax) / L, (by - ay) / L; nx, ny = -uy, ux
            d = db if hh <= 3 else dt; al = (255,)
            g = 7 if art == "eis" else 6
            if hh <= 3: d.line([(ax, ay), (bx, by)], fill=bett + al, width=24)
            else: d.line([(ax, ay), (bx, by)], fill=bett + al, width=6 if art == "flug" else 5)
            k = max(1, int(L / 9))
            for j in range(k):
                qx, qy = ax + (bx - ax) * (j + 0.5) / k, ay + (by - ay) * (j + 0.5) / k
                d.line([(qx - nx * (g + 3), qy - ny * (g + 3)), (qx + nx * (g + 3), qy + ny * (g + 3))], fill=schwelle + al, width=3)
            for s_ in (-1, 1):
                d.line([(ax + nx * g * s_, ay + ny * g * s_), (bx + nx * g * s_, by + ny * g * s_)], fill=schiene + al, width=2)
        return base, top
    room.danach(nach)

    def leucht(d, im):
        for a, b, hh in adern:
            ax, ay, bx, by = a[0] * T, a[1] * T, b[0] * T, b[1] * T
            L = math.hypot(bx - ax, by - ay) or 1; nx, ny = -(by - ay) / L, (bx - ax) / L
            for s_ in (-1, 1):
                p0 = (ax + nx * 15 * s_, ay + ny * 15 * s_); p1 = (bx + nx * 15 * s_, by + ny * 15 * s_)
                d.line([p0, p1], fill=A(CYAN, 235), width=2); d.point(p0, fill=(255, 255, 255, 255))
    room.leucht(leucht)
    room.leucht(lambda d, im: [d.line([(a[0] * T, a[1] * T), (b[0] * T, b[1] * T)], fill=A(CYAN, 150), width=1) for a, b, hh in adern if hh > 3], oben=True)
    for a, b, hh in adern[::2]:
        room.glow(a[0] * T, a[1] * T, 58, (110, 220, 250), 0.5 if hh <= 3 else 0.3)


# ====================== Themenfahrt: Kulissen und mechanische Figuren ======================
def leitschiene(room, ecken):
    """Fuehrung der Themenfahrt: Schiene in der Mitte des Fahrwegs entlang der Eckpunkte (Felder, geschlossen), abgerundete Ecken, kleine Lichtpunkte"""
    P_ = [((x + 0.5) * T, (y + 0.5) * T) for x, y in ecken]; n = len(P_)
    pts = []
    for i, (qx, qy) in enumerate(P_):
        vor, nach_ = P_[i - 1], P_[(i + 1) % n]
        ein, aus = ((qx + (z[0] - qx) / (math.hypot(z[0] - qx, z[1] - qy) or 1) * 26, qy + (z[1] - qy) / (math.hypot(z[0] - qx, z[1] - qy) or 1) * 26) for z in (vor, nach_))
        for k in range(7):
            t = k / 6; pts.append(((1 - t) ** 2 * ein[0] + 2 * t * (1 - t) * qx + t * t * aus[0], (1 - t) ** 2 * ein[1] + 2 * t * (1 - t) * qy + t * t * aus[1]))
    pts.append(pts[0])

    def nach(base, top):
        d = ImageDraw.Draw(base)
        d.line(pts, fill=(96, 106, 130, 255), width=9, joint="curve"); d.line(pts, fill=(28, 32, 46, 255), width=5, joint="curve"); d.line(pts, fill=(190, 204, 224, 255), width=1)
        return base, top
    room.danach(nach)

    def leucht(d, im):
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            for k in range(1, int(math.hypot(bx - ax, by - ay) / 64) + 1):
                t = k * 64 / math.hypot(bx - ax, by - ay); qx, qy = ax + (bx - ax) * t, ay + (by - ay) * t
                d.rectangle([qx - 1, qy - 1, qx + 1, qy + 1], fill=A(CYAN, 220))
    room.leucht(leucht)


def sicherheitslinie(room, graben, rahmen):
    """Gelbe Kante am Bahnsteig: entlang der Felder des Grabens, soweit daneben Bahnsteig liegt (rahmen = x0, y0, x1, y1 des Bahnsteigs)"""
    x0, y0, x1, y1 = rahmen
    platz = lambda x, y: x0 <= x <= x1 and y0 <= y <= y1 and (x, y) not in graben

    def nach(base, top):
        d = ImageDraw.Draw(base)
        for x, y in graben:
            for dx, dy, l in ((-1, 0, (-4, 0, -2, T - 1)), (1, 0, (T + 1, 0, T + 3, T - 1)), (0, -1, (0, -4, T - 1, -2)), (0, 1, (0, T + 1, T - 1, T + 3))):
                if platz(x + dx, y + dy): d.rectangle([x * T + l[0], y * T + l[1], x * T + l[2], y * T + l[3]], fill=GELB + (255,))
        return base, top
    room.danach(nach)


def messlatte():
    """Messlatte fuer die Mindestgroesse am Einlass: Pfahl mit farbigen Stufen, Eiszapfenpfeil auf der geforderten Hoehe (ohne Zahl)"""
    def item(room, x, y, w, h):
        a, b = x * T + 16, y * T + 28
        room.spot("geraet", a, y * T + 16, "messlatte")

        def draw(d, im):
            room.shadow(a - 6, b - 4, a + 6, b + 1, 1)
            d.rectangle([a - 7, b - 3, a + 7, b], fill=(84, 96, 114), outline=INK)
            for k, c in enumerate(((236, 240, 246), (110, 200, 226), (236, 240, 246), (240, 200, 70), (236, 240, 246), (196, 62, 52))): d.rectangle([a - 3, b - 9 - k * 6, a + 3, b - 3 - k * 6], fill=c, outline=INK)
            d.polygon([(a + 4, b - 27), (a + 14, b - 31), (a + 14, b - 23)], fill=ORANGE, outline=INK)
        room.add(b, draw)
    return item


def huette(licht=True):
    """Blockhuette im Schnee mit verschneitem Dach und leuchtendem Fenster (Szene „Dorf im Schnee“)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 2, (y + h) * T - 3
        m = (a + c) / 2

        def draw(d, im):
            room.shadow(a, e - 14, c + 3, e)
            d.rectangle([a + 2, e - 20, c - 2, e], fill=HOLZ, outline=INK)
            for v in range(int(e) - 16, int(e), 5): d.line([(a + 3, v), (c - 3, v)], fill=HOLZ3)
            d.rectangle([a + 2, e - 20, c - 2, e - 17], fill=HOLZ3)                                               # Schatten unter der Traufe
            o = e - 44 if h == 1 else b + 6                                                                        # First
            d.rectangle([c - 17, o - 9, c - 9, o + 6], fill=(120, 80, 60), outline=INK); d.rectangle([c - 18, o - 11, c - 8, o - 8], fill=SCHNEE0, outline=INK)
            d.polygon([(a - 3, e - 20), (a + 6, o), (c - 6, o), (c + 3, e - 20)], fill=SCHNEE1, outline=INK)
            d.polygon([(a + 6, o + 1), (c - 6, o + 1), (c - 4, o + 6), (a + 4, o + 6)], fill=(255, 255, 255))
            for q in range(int(a) + 4, int(c) - 2, 9): d.line([(q, e - 24), (q + (q - m) * -0.12, o + 9)], fill=SCHNEE2)
            for q in range(int(a) - 1, int(c) + 1, 6): d.ellipse([q - 1, e - 24, q + 6, e - 18], fill=SCHNEE0); d.line([(q + 2, e - 18), (q + 2, e - 14 - (q // 6) % 3)], fill=EIS1)
            d.rectangle([a + 6, e - 14, a + 13, e - 6], fill=(60, 40, 30), outline=INK); d.rectangle([c - 12, e - 12, c - 5, e - 1], fill=HOLZ3, outline=INK)
        room.add(e, draw)
        if licht:
            room.leucht(lambda d, im: (d.rectangle([a + 7, e - 13, a + 12, e - 7], fill=(255, 214, 120, 255)), d.line([(a + 9, e - 13), (a + 9, e - 7)], fill=(150, 100, 50, 255))))
            room.glow(a + 10, e + 4, 60, WARM, 0.8)
    return item


def tanne(schnee=True):
    def item(room, x, y, w, h):
        a, b = x * T + 16, y * T + 29

        def draw(d, im):
            room.shadow(a - 8, b - 5, a + 8, b + 1, 1)
            d.rectangle([a - 2, b - 8, a + 2, b], fill=(96, 66, 42), outline=INK)
            for i, (ww, v) in enumerate(((13, 8), (10, 18), (7, 28))):
                d.polygon([(a - ww, b - v), (a, b - v - 16), (a + ww, b - v)], fill=(40, 96, 76), outline=(20, 56, 48))
                if schnee: d.polygon([(a - ww + 3, b - v - 3), (a, b - v - 16), (a + ww - 4, b - v - 4), (a + 2, b - v - 8), (a - 3, b - v - 6)], fill=SCHNEE0)
        room.add(b, draw)
    return item


def figur(art="dorf", farbe=None):
    """Mechanische Figur der Themenfahrt (Kulisse, kein Gast): dorf (mit Laterne), grossmutter (im Schaukelstuhl), kind (sitzt auf einem Fell),
    forscher (Parka, Zeigestock), musiker"""
    def item(room, x, y, w, h):
        for i in range(w):
            a, b = (x + i) * T + 16, y * T + 28
            col = farbe or [(150, 60, 60), (60, 96, 150), (70, 130, 100), (170, 120, 60)][(x + i + y) % 4]

            def draw(d, im, a=a, b=b, col=col, i=i):
                room.shadow(a - 7, b - 4, a + 7, b + 1, 1)
                if art == "grossmutter":
                    d.arc([a - 12, b - 6, a + 12, b + 6], 20, 160, fill=HOLZ3, width=2); d.rectangle([a - 9, b - 24, a - 6, b - 2], fill=HOLZ2, outline=INK)
                    d.polygon([(a - 7, b - 2), (a - 6, b - 16), (a + 6, b - 16), (a + 9, b - 2)], fill=(110, 70, 110), outline=INK)
                    d.polygon([(a - 8, b - 16), (a, b - 20), (a + 8, b - 16), (a + 5, b - 9), (a - 5, b - 9)], fill=(190, 150, 170), outline=INK)
                    d.ellipse([a - 5, b - 28, a + 5, b - 18], fill=(236, 204, 176), outline=INK); d.pieslice([a - 6, b - 30, a + 6, b - 20], 180, 360, fill=(236, 236, 236), outline=INK)
                elif art == "kind":
                    d.ellipse([a - 9, b - 5, a + 9, b + 2], fill=FELL, outline=FELL2)
                    d.rectangle([a - 5, b - 13, a + 5, b - 3], fill=col, outline=INK); d.ellipse([a - 4, b - 21, a + 4, b - 13], fill=(240, 208, 180), outline=INK)
                    d.pieslice([a - 5, b - 23, a + 5, b - 14], 180, 360, fill=[ROT, GELB, (60, 110, 170)][(x + i) % 3], outline=INK)
                else:
                    d.rectangle([a - 4, b - 9, a - 1, b], fill=(60, 50, 44)); d.rectangle([a + 1, b - 9, a + 4, b], fill=(60, 50, 44))
                    d.polygon([(a - 7, b - 8), (a - 6, b - 22), (a + 6, b - 22), (a + 7, b - 8)], fill=col, outline=INK); d.line([(a, b - 21), (a, b - 9)], fill=dark(col, 0.7))
                    d.ellipse([a - 5, b - 31, a + 5, b - 21], fill=(238, 206, 178), outline=INK); d.arc([a - 7, b - 34, a + 7, b - 20], 160, 380, fill=FELL, width=3)
                    if art == "forscher": d.line([(a + 7, b - 18), (a + 17, b - 30)], fill=HOLZ3, width=2); d.rectangle([a - 9, b - 16, a - 6, b - 10], fill=(40, 44, 52))
                    elif art == "musiker": d.ellipse([a + 5, b - 18, a + 13, b - 8], fill=HOLZ, outline=INK); d.line([(a + 9, b - 18), (a + 14, b - 28)], fill=HOLZ3, width=2)
                    else: d.line([(a + 7, b - 18), (a + 10, b - 12)], fill=INK); d.rectangle([a + 8, b - 12, a + 13, b - 5], fill=(40, 44, 52), outline=INK)
            room.add(b, draw)
            if art == "dorf":
                room.leucht(lambda d, im, a=a, b=b: d.rectangle([a + 9, b - 11, a + 12, b - 6], fill=(255, 214, 120, 255)))
                room.glow(a + 10, b - 6, 36, WARM, 0.7)
    return item


def feuer(gross=True):
    """Lagerfeuer der Erzaehlszene: Steinring, Scheite, leuchtende Flammen, warmer Schein"""
    def item(room, x, y, w, h):
        a, b = (x + w / 2) * T, (y + h / 2) * T + 8
        rr = 13 if gross else 9

        def draw(d, im):
            room.shadow(a - rr, b - 5, a + rr, b + 4, 1)
            d.ellipse([a - rr, b - 7, a + rr, b + 5], fill=(84, 84, 92), outline=INK); d.ellipse([a - rr + 3, b - 5, a + rr - 3, b + 3], fill=(40, 30, 26))
            d.line([(a - 8, b + 1), (a + 6, b - 4)], fill=HOLZ3, width=3); d.line([(a - 6, b - 4), (a + 8, b + 1)], fill=HOLZ2, width=3)
        room.add(b + 4, draw)

        def leucht(d, im):
            for k_ in range(5):
                u = a - 8 + k_ * 4; hh = (16, 24, 30, 22, 14)[k_] * (1 if gross else 0.7)
                d.polygon([(u - 3, b - 2), (u, b - 2 - hh), (u + 3, b - 2)], fill=(255, 150, 40, 255))
                d.polygon([(u - 1, b - 2), (u, b - 2 - hh * 0.6), (u + 2, b - 2)], fill=(255, 236, 130, 255))
            for k_ in range(6): d.point((a - 9 + (k_ * 7) % 19, b - 30 - (k_ * 11) % 17), fill=(255, 200, 90, 255))
        room.leucht(leucht)
        room.glow(a, b - 6, 150 if gross else 90, (255, 170, 80), 1.1)
    return item


def fuchs():
    """Der Fuchs schlaegt mit dem Schwanz Funken aus dem Schnee: laufender Fuchs, Funkenbogen, der zum Polarlicht aufsteigt"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        fx, fy = a + (c - a) * 0.3, e - 6

        def draw(d, im):
            room.shadow(fx - 14, fy - 5, fx + 14, fy + 1, 1)
            col = (226, 116, 52)
            d.polygon([(fx - 12, fy - 12), (fx + 8, fy - 14), (fx + 12, fy - 9), (fx + 6, fy - 4), (fx - 10, fy - 4)], fill=col, outline=INK)
            d.polygon([(fx + 8, fy - 15), (fx + 17, fy - 20), (fx + 19, fy - 13), (fx + 13, fy - 8)], fill=col, outline=INK); d.polygon([(fx + 11, fy - 19), (fx + 12, fy - 25), (fx + 15, fy - 19)], fill=col, outline=INK)
            d.point((fx + 15, fy - 15), fill=INK); d.polygon([(fx + 17, fy - 14), (fx + 20, fy - 13), (fx + 17, fy - 11)], fill=(250, 250, 250))
            d.polygon([(fx - 12, fy - 11), (fx - 26, fy - 20), (fx - 30, fy - 12), (fx - 20, fy - 6)], fill=col, outline=INK); d.polygon([(fx - 26, fy - 20), (fx - 30, fy - 12), (fx - 26, fy - 12)], fill=(250, 250, 250))
            for q in (-8, -3, 3, 7): d.line([(fx + q, fy - 4), (fx + q + (2 if q % 2 else -2), fy)], fill=(60, 40, 30), width=2)
        room.add(fy, draw)

        def leucht(d, im):
            r = rng_of(x, y, 71)
            for i in range(60):
                t = i / 60; qx = fx - 24 + t * (c - a) * 0.75 + float(r.integers(-6, 7)); qy = fy - 12 - math.sin(t * 2.2) * (e - b + 26) + float(r.integers(-5, 6))
                col = [(255, 226, 120), (255, 180, 70), (170, 255, 190), (150, 240, 255)][min(3, int(t * 4))]
                d.point((qx, qy), fill=A(col))
                if i % 5 == 0: d.line([(qx - 1, qy), (qx + 1, qy)], fill=A(col)); d.line([(qx, qy - 1), (qx, qy + 1)], fill=A(col))
        room.leucht(leucht, oben=True)
        room.glow(fx - 20, fy - 14, 70, (255, 200, 110), 0.9); room.glow(a + (c - a) * 0.75, b, 90, (130, 240, 190), 0.6)
    return item


def reiter(n=3):
    """Reiter am Himmel: leuchtende Reiterschatten auf der Deck-Ebene, dahinter gruen-violette Lichtschweife (begehbar darunter: walk=True)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def leucht(d, im):
            lay = Image.new("RGBA", im.size, (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
            for i in range(n):
                qx = a + (i + 0.6) * (c - a) / n; qy = b + (e - b) * (0.35 + 0.18 * (i % 2))
                col = [(170, 255, 210), (200, 170, 255), (150, 236, 255)][i % 3]
                for k_ in range(26): dl.line([(qx - 20 - k_ * 3, qy - 2 + math.sin(k_ * 0.5 + i) * 4), (qx - 17 - k_ * 3, qy + 5 + math.sin(k_ * 0.5 + i) * 4)], fill=A(col, max(0, 120 - k_ * 5)), width=3)
                dl.polygon([(qx - 14, qy - 2), (qx + 8, qy - 4), (qx + 13, qy + 1), (qx + 6, qy + 6), (qx - 12, qy + 6)], fill=A(col, 215))                      # Pferd
                dl.polygon([(qx + 8, qy - 4), (qx + 14, qy - 14), (qx + 19, qy - 11), (qx + 14, qy - 2)], fill=A(col, 215)); dl.line([(qx + 19, qy - 11), (qx + 23, qy - 8)], fill=A(col, 215), width=2)
                for q, s_ in ((-10, -5), (-5, 3), (5, -4), (10, 6)): dl.line([(qx + q, qy + 6), (qx + q + s_, qy + 15)], fill=A(col, 215), width=2)
                dl.polygon([(qx - 3, qy - 3), (qx - 2, qy - 15), (qx + 4, qy - 15), (qx + 5, qy - 3)], fill=A((255, 255, 255), 225)); dl.ellipse([qx - 2, qy - 21, qx + 4, qy - 15], fill=A((255, 255, 255), 225))
                dl.line([(qx + 4, qy - 12), (qx + 12, qy - 24)], fill=A((255, 255, 255), 225), width=1)                                                 # Lanze
            im.alpha_composite(lay)
        room.leucht(leucht, oben=True)
        for i in range(n): room.glow(a + (i + 0.5) * (c - a) / n, (b + e) / 2 + 20, 100, (150, 200, 255) if i % 2 else (140, 250, 200), 0.6)
    return item


def sonnenmodell():
    """Die Forscher erklaeren die Sonne: gluehende Sonnenkugel auf einem Staender, kleine Erde, Feldlinien aus Licht"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        sx, sy = a + 16, e - 22; ex_, ey_ = c - 14, e - 16

        def draw(d, im):
            room.shadow(sx - 8, e - 8, sx + 8, e - 2, 1); room.shadow(ex_ - 6, e - 8, ex_ + 6, e - 2, 1)
            d.rectangle([sx - 2, sy, sx + 2, e - 3], fill=(90, 98, 112), outline=INK); d.rectangle([ex_ - 1, ey_, ex_ + 1, e - 3], fill=(90, 98, 112), outline=INK)
            d.ellipse([ex_ - 7, ey_ - 7, ex_ + 7, ey_ + 7], fill=(60, 120, 190), outline=INK); d.polygon([(ex_ - 4, ey_ - 3), (ex_, ey_ - 5), (ex_ + 3, ey_ - 1), (ex_ - 1, ey_ + 3)], fill=(90, 170, 110))
            d.pieslice([ex_ - 5, ey_ - 8, ex_ + 5, ey_ - 2], 180, 360, fill=(240, 246, 250))
        room.add(e - 2, draw)

        def leucht(d, im):
            d.ellipse([sx - 13, sy - 13, sx + 13, sy + 13], fill=(255, 170, 50, 255), outline=(255, 110, 30, 255)); d.ellipse([sx - 8, sy - 9, sx + 5, sy + 4], fill=(255, 230, 130, 255))
            for an in range(0, 360, 45): d.line([(sx + math.cos(math.radians(an)) * 15, sy + math.sin(math.radians(an)) * 15), (sx + math.cos(math.radians(an)) * 20, sy + math.sin(math.radians(an)) * 20)], fill=(255, 190, 80, 255), width=2)
            for k_ in (10, 15): d.arc([ex_ - k_, ey_ - k_ * 1.3, ex_ + k_, ey_ + k_ * 1.3], 300, 60, fill=(130, 250, 190, 255)); d.arc([ex_ - k_, ey_ - k_ * 1.3, ex_ + k_, ey_ + k_ * 1.3], 120, 240, fill=(130, 250, 190, 255))
            for k_ in range(6): d.point((sx + 20 + k_ * (ex_ - sx - 30) / 6, sy + 4 + (k_ % 2) * 3), fill=(255, 230, 150, 255))
        room.leucht(leucht)
        room.glow(sx, sy + 6, 110, (255, 180, 90), 1.0)
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "sonnenmodell")
    return item


def sonnentafel():
    """Tafel der Forscher an der Wand: Sonne, Erde, Teilchenstrom, Polarlichtoval"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 4, px + pw - 3, py + ph - 6
        d.rectangle([a, b, c, e], fill=(30, 44, 40), outline=HOLZ3, width=2)
        d.ellipse([a + 4, (b + e) / 2 - 6, a + 16, (b + e) / 2 + 6], outline=GELB); d.ellipse([c - 14, (b + e) / 2 - 4, c - 6, (b + e) / 2 + 4], outline=(150, 210, 240))
        for k_ in range(4): d.line([(a + 19 + k_ * 7, (b + e) / 2 - 3 + (k_ % 2) * 4), (a + 23 + k_ * 7, (b + e) / 2 - 3 + (k_ % 2) * 4)], fill=(236, 236, 226))
        d.arc([c - 18, b + 2, c - 2, e - 2], 200, 340, fill=GRUEN)
    return deco


def schneewehe():
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            for i in range(w):
                q = a + i * T
                d.pieslice([q + 1, e - 22 - (i % 2) * 5, q + 31, e + 8], 180, 360, fill=SCHNEE0, outline=SCHNEE2); d.arc([q + 6, e - 17, q + 24, e - 3], 200, 320, fill=(255, 255, 255))
        room.add(e - 2, draw)
    return item


def kulissenwand(art="berge"):
    """Gemalter Hintergrund auf der Wandflaeche: berge (Schneeberge unter Sternen), dorf (ferne Lichter), himmel (Polarlicht)"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px, py + 2, px + pw - 1, py + ph - 3
        for u in range(int(a), int(c), 2):
            k_ = u * 0.045
            v = e - 6 - abs(math.sin(k_) * 11 + math.sin(k_ * 2.3) * 5)
            if art in ("berge", "dorf"): d.line([(u, v), (u, e)], fill=(150, 176, 210)); d.line([(u, v), (u, v + 3)], fill=(232, 240, 250))
            if art == "dorf" and (u // 2) % 9 == 0: d.point((u, e - 3), fill=(255, 214, 120))
            if art == "himmel": d.line([(u, b + 6 + math.sin(k_ * 1.4) * 4), (u, b + 13 + math.sin(k_ * 1.4) * 4)], fill=(70, 210, 150)); d.point((u, b + 16 + math.sin(k_ * 1.1) * 4), fill=(140, 110, 220))
    return deco


# ====================== Stationen der Bahnen ======================
def pult():
    """Bedienstand der Bahn: Pult mit Leuchttasten, Notstopp, Bildschirm"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 4, (x + w) * T - 2, (y + h) * T - 3
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "bedienpult")

        def draw(d, im):
            room.shadow(a, b + 6, c, e)
            box(d, a, b + 14, c, e, 13, (96, 106, 122), (66, 74, 88))
            d.rectangle([a + 3, b - 8, a + 17, b + 3], fill=(16, 24, 34), outline=INK)
            d.ellipse([c - 11, b + 3, c - 4, b + 10], fill=ROT, outline=INK)
        room.add(e, draw)
        room.leucht(lambda d, im: (d.rectangle([a + 5, b - 6, a + 15, b + 1], fill=(60, 200, 150, 255)), [d.rectangle([a + 4 + k_ * 5, b + 6, a + 6 + k_ * 5, b + 8], fill=[(120, 255, 150, 255), (255, 220, 90, 255), (110, 226, 240, 255)][k_ % 3]) for k_ in range(3)]))
        room.glow((a + c) / 2, e + 2, 44, (130, 240, 190), 0.5)
    return item


def schranke():
    """Einlass am Bahnsteig: zwei Pfosten mit leuchtender Schranke (begehbar: walk=True)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("einlass", (a + c) / 2, (b + e) / 2)
        quer = w >= h

        def draw(d, im):
            for q in ((a + 2, b + 12), (c - 6, b + 12)) if quer else ((a + 12, b + 2), (a + 12, e - 6)):
                d.rectangle([q[0], q[1], q[0] + 4, q[1] + 8], fill=(84, 96, 114), outline=INK)
        room.add(e - 6, draw)
        room.leucht(lambda d, im: d.line([(a + 6, b + 15), (c - 6, b + 15)] if quer else [(a + 14, b + 6), (a + 14, e - 6)], fill=(120, 255, 150, 255), width=2))
    return item


def fotostand():
    """Fotodruck am Ausgang der Bahn: Tresen mit Bildschirmwand (leuchtet), Drucker, Kasse"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        for i in range(w): room.spot("kasse" if i == w - 1 else "verkauf", (x + i + 0.5) * T, (y + h + 0.5) * T)
        room.spot("personal", (a + c) / 2, y * T - 12, "fotodruck")

        def draw(d, im):
            room.shadow(a, b, c, e)
            box(d, a, b + 13, c, e, 13, (70, 78, 94), (46, 52, 66))
            for i in range(w):
                q = a + i * T
                d.rectangle([q + 3, b - 14, q + 28, b + 4], fill=(14, 18, 28), outline=INK)
            d.rectangle([c - 14, b + 6, c - 4, b + 12], fill=(206, 212, 220), outline=INK)
        room.add(e, draw)

        def leucht(d, im):
            for i in range(w):
                q = a + i * T
                for k_ in range(2):
                    u = q + 5 + k_ * 12
                    d.rectangle([u, b - 12, u + 9, b + 2], fill=[(40, 70, 120, 255), (30, 90, 100, 255), (70, 50, 120, 255)][(i + k_) % 3])
                    d.arc([u + 1, b - 9, u + 8, b + 4], 200, 340, fill=(140, 255, 190, 255)); d.rectangle([u + 3, b - 4, u + 6, b], fill=(250, 226, 190, 255))
        room.leucht(leucht)
        room.glow((a + c) / 2, e + 8, 70, (150, 200, 255), 0.7)
    return item


# ====================== Eisbar ======================
def eistisch():
    """Stehtisch aus Eis mit vier Fellhockern auf Eissockeln (ein Feld, Hocker ragen in die Nachbarfelder)"""
    def item(room, x, y, w, h):
        cx, cy = x * T + 16, y * T + 16
        room.spot("tisch", cx, cy)
        sitze = [(0, -22), (0, 23), (-23, 0), (23, 0)]
        for dx, dy in sitze: room.spot("sitz", cx + dx, cy + dy)

        def hock(d, qx, qy):
            d.rectangle([qx - 6, qy - 2, qx + 6, qy + 6], fill=EIS2, outline=EIS3); d.ellipse([qx - 7, qy - 7, qx + 7, qy + 2], fill=FELL, outline=FELL2)

        def draw(d, im):
            hock(d, cx, cy - 22); hock(d, cx - 23, cy); hock(d, cx + 23, cy)
            room.shadow(cx - 12, cy - 6, cx + 12, cy + 12, 1)
            d.rectangle([cx - 8, cy - 2, cx + 8, cy + 12], fill=EIS2, outline=EIS3); d.line([(cx - 5, cy + 2), (cx - 5, cy + 10)], fill=EIS0)
            d.ellipse([cx - 13, cy - 13, cx + 13, cy + 3], fill=EIS0, outline=EIS3); d.arc([cx - 9, cy - 10, cx + 4, cy - 2], 180, 300, fill=(255, 255, 255))
            d.rectangle([cx - 4, cy - 9, cx - 1, cy - 4], fill=(170, 226, 244), outline=EIS3); d.rectangle([cx + 3, cy - 7, cx + 6, cy - 2], fill=(190, 150, 230), outline=EIS3)
            hock(d, cx, cy + 23)
        room.add(cy + 30, draw)
        room.leucht(lambda d, im: d.ellipse([cx - 3, cy - 12, cx + 3, cy - 8], fill=(150, 236, 255, 200)))
        room.glow(cx, cy, 62, (120, 210, 255), 0.75)
    return item


def eistheke(items=4):
    """Theke aus klaren Eisbloecken, von unten blau beleuchtet, darauf Eisglaeser und Flaschen. Stellen wie moebel_polar.theke (Gaeste suedlich)."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        for i in range(w):
            room.spot("kasse" if i == 0 else "theke", (x + i + 0.5) * T, (y + h + 0.5) * T)
        for i in range(2): room.spot("personal", a + (c - a) * (i + 0.5) / 2, y * T - 14, "barkeeper")

        def draw(d, im):
            room.shadow(a, b, c, e)
            d.rectangle([a, e - 14, c, e], fill=EIS2, outline=EIS3); d.rectangle([a, b, c, e - 14], fill=EIS0, outline=EIS3)
            for q in range(int(a) + T, int(c), T): d.line([(q, b), (q, e)], fill=EIS3)
            for q in range(int(a) + 6, int(c) - 6, 11):
                k_ = (q // 11) % 4
                if k_ == 0: d.rectangle([q, b + 2, q + 5, b + 10], fill=(200, 236, 250), outline=EIS3); d.rectangle([q + 1, b + 4, q + 4, b + 8], fill=[(120, 220, 250), (190, 150, 240), (130, 240, 180)][(q // 7) % 3])
                elif k_ == 1: d.rectangle([q + 1, b - 3, q + 4, b + 8], fill=[(60, 120, 190), (230, 236, 244), (90, 60, 130)][(q // 5) % 3], outline=INK)
                elif k_ == 2: d.polygon([(q, b + 3), (q + 7, b + 3), (q + 5, b + 10), (q + 2, b + 10)], fill=(214, 240, 250), outline=EIS3)
            d.rectangle([a + 4, b + 3, a + 16, b + 11], fill=(60, 68, 82), outline=INK)
        room.add(e, draw)
        room.leucht(lambda d, im: (d.line([(a + 2, e - 2), (c - 2, e - 2)], fill=(110, 220, 255, 255), width=2), d.rectangle([a + 6, b + 5, a + 14, b + 8], fill=(120, 240, 160, 255))))
        for i in range(w): room.glow(a + i * T + 16, e + 8, 54, (110, 200, 255), 0.8)
    return item


def eisfigur(art="baer"):
    """Eisskulptur, von innen beleuchtet: baer, kristall, thron (Fotopunkt mit Fell), schlitten"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot("geraet" if art != "thron" else "sitz", m, (b + e) / 2, *(("eisskulptur",) if art != "thron" else ()))

        def draw(d, im):
            room.shadow(m - 12, e - 9, m + 12, e - 2, 1)
            d.rectangle([m - 13, e - 9, m + 13, e - 2], fill=EIS2, outline=EIS3)
            if art == "baer":
                d.ellipse([m - 12, e - 24, m + 9, e - 8], fill=EIS0, outline=EIS3); d.ellipse([m + 3, e - 30, m + 15, e - 18], fill=EIS0, outline=EIS3)
                d.ellipse([m + 5, e - 33, m + 8, e - 29], fill=EIS0, outline=EIS3); d.ellipse([m + 11, e - 33, m + 14, e - 29], fill=EIS0, outline=EIS3); d.point((m + 12, e - 24), fill=EIS3)
                for q in (-9, -3, 4): d.rectangle([m + q, e - 12, m + q + 4, e - 8], fill=EIS1, outline=EIS3)
            elif art == "kristall":
                for q, hh in ((-7, 26), (0, 38), (7, 22)): d.polygon([(m + q - 5, e - 9), (m + q - 3, e - 9 - hh * 0.8), (m + q, e - 9 - hh), (m + q + 4, e - 9 - hh * 0.7), (m + q + 5, e - 9)], fill=EIS0 if q else (236, 248, 254), outline=EIS3)
            elif art == "thron":
                d.rectangle([m - 11, e - 36, m + 11, e - 9], fill=EIS0, outline=EIS3); d.polygon([(m - 11, e - 36), (m - 6, e - 44), (m, e - 38), (m + 6, e - 44), (m + 11, e - 36)], fill=EIS1, outline=EIS3)
                d.rectangle([m - 13, e - 20, m - 8, e - 9], fill=EIS1, outline=EIS3); d.rectangle([m + 8, e - 20, m + 13, e - 9], fill=EIS1, outline=EIS3); d.ellipse([m - 8, e - 20, m + 8, e - 10], fill=FELL, outline=FELL2)
            else:
                d.arc([m - 14, e - 16, m + 14, e - 4], 0, 180, fill=EIS3, width=2); d.rectangle([m - 11, e - 22, m + 9, e - 12], fill=EIS0, outline=EIS3); d.arc([m + 4, e - 26, m + 16, e - 8], 270, 90, fill=EIS3, width=2)
        room.add(e - 2, draw)
        room.glow(m, e - 14, 60, [(120, 210, 255), (190, 150, 255), (130, 250, 200)][(x + y) % 3], 0.9)
    return item


def glasregal():
    """Rueckwand der Eisbar: Eisglaeser und Flaschen in beleuchteten Nischen"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 2, py + 4, px + pw - 2, py + ph - 5
        d.rectangle([a, b, c, e], fill=(196, 228, 244), outline=EIS3)
        for v in (b + (e - b) / 2,): d.line([(a + 1, v), (c - 1, v)], fill=EIS3)
        for q in range(int(a) + 3, int(c) - 5, 7):
            for v in (b + (e - b) / 2 - 1, e - 1):
                if (q // 7 + int(v)) % 3 == 0: d.rectangle([q + 1, v - 9, q + 3, v - 1], fill=[(60, 120, 190), (90, 60, 130), (230, 236, 244)][(q // 7) % 3], outline=INK)
                else: d.polygon([(q, v - 7), (q + 5, v - 7), (q + 4, v - 1), (q + 1, v - 1)], fill=(236, 248, 254), outline=EIS3)
        room.glow((a + c) / 2, py + ph + 10, 50, (130, 220, 255), 0.6)
    return deco


# ====================== Eiswand (Kletterpark) ======================
def griffe():
    """Klettergriffe und Seile auf einer Eiswandflaeche"""
    def deco(room, d, im, px, py, pw, ph):
        r = rng_of(px // T, py // T, 81)
        for i in range(int(pw * ph / 150)):
            qx, qy = px + 4 + r.random() * (pw - 8), py + 5 + r.random() * (ph - 10)
            col = [ROT, GELB, (60, 110, 190), (96, 196, 130), ORANGE, VIOLETT][int(r.integers(0, 6))]
            d.ellipse([qx - 2, qy - 2, qx + 3, qy + 2], fill=col, outline=INK)
        for q in range(int(px) + 10, int(px + pw) - 4, 22): d.line([(q, py + 1), (q + 2, py + ph - 3)], fill=(236, 214, 150))
    return deco


def rutsche(farbe=(110, 200, 240)):
    """Rutsche in Eisoptik: Rinne vom oberen zum unteren Ende des Stuecks (senkrechtes Stueck rutscht nach Sueden, waagrechtes nach Osten), unten Auslauf"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        if h >= w: room.spot("geraet", (a + c) / 2, e - 8, "rutsche")
        else: room.spot("geraet", c - 8, (b + e) / 2, "rutsche")

        def draw(d, im):
            room.shadow(a + 3, b + 8, c - 3, e - 2)
            if h >= w:
                d.polygon([(a + 6, b - 14), (c - 6, b - 14), (c - 3, e - 4), (a + 3, e - 4)], fill=farbe, outline=INK)
                d.polygon([(a + 10, b - 12), (c - 10, b - 12), (c - 8, e - 8), (a + 8, e - 8)], fill=lite(farbe, 50))
                for v in range(int(b), int(e) - 8, 9): d.line([(a + 10, v), (c - 10, v)], fill=farbe)
                d.rectangle([a + 4, b - 20, c - 4, b - 12], fill=EIS2, outline=INK); d.ellipse([a + 2, e - 10, c - 2, e], fill=SCHNEE0, outline=SCHNEE2)
            else:
                d.polygon([(a + 2, b + 2), (c - 4, b + 9), (c - 4, e - 5), (a + 2, e - 12)], fill=farbe, outline=INK)
                d.polygon([(a + 6, b + 6), (c - 8, b + 12), (c - 8, e - 9), (a + 6, e - 15)], fill=lite(farbe, 50))
                for q in range(int(a) + 12, int(c) - 8, 10): d.line([(q, b + 8), (q, e - 12)], fill=farbe)
                d.ellipse([c - 12, b + 6, c, e - 3], fill=SCHNEE0, outline=SCHNEE2)
        room.add(e - 2, draw)
    return item


def kletternetz():
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T - 10, (x + w) * T - 2, (y + h) * T - 4
        room.spot("geraet", (a + c) / 2, (y + h / 2) * T, "kletternetz")

        def draw(d, im):
            room.shadow(a, e - 8, c, e)
            for q in (a, c - 3): d.rectangle([q, b, q + 3, e], fill=(84, 96, 114), outline=INK)
            d.rectangle([a, b, c, b + 3], fill=(84, 96, 114), outline=INK)
            for q in range(int(a) + 6, int(c) - 2, 6): d.line([(q, b + 3), (q, e - 2)], fill=(236, 200, 90))
            for v in range(int(b) + 8, int(e) - 2, 6): d.line([(a + 3, v), (c - 3, v)], fill=(214, 170, 70))
        room.add(e, draw)
    return item


def iglu():
    """Iglu zum Durchkriechen (2 x 2 Felder)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 2, (x + w) * T - 2, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, e + 10, "iglu")

        def draw(d, im):
            room.shadow(a, (b + e) / 2, c, e)
            d.pieslice([a, b - 6, c, e + (e - b) * 0.7], 180, 360, fill=SCHNEE0, outline=SCHNEE2)
            for k_ in range(1, 4):
                v = e - k_ * (e - b) / 4.2
                d.arc([a + k_ * 3, v - 6, c - k_ * 3, v + 8], 200, 340, fill=SCHNEE2)
            for q in range(int(a) + 9, int(c) - 4, 11): d.line([(q, e - 3), (q + 1, e - 12)], fill=SCHNEE2)
            d.pieslice([(a + c) / 2 - 10, e - 20, (a + c) / 2 + 10, e + 16], 180, 360, fill=(20, 34, 60), outline=SCHNEE2)
        room.add(e, draw)
        room.glow((a + c) / 2, e - 4, 40, WARM, 0.5)
    return item


def haengebruecke(room, x0, y0, x1, y1):
    """Haengebruecke auf der Deck-Ebene zwischen zwei Feldern (Mitte zu Mitte): Bohlen, Seile, leichter Durchhang. Stellen an beiden Enden."""
    ax, ay, bx, by = (x0 + 0.5) * T, (y0 + 0.5) * T - 18, (x1 + 0.5) * T, (y1 + 0.5) * T - 18
    L = math.hypot(bx - ax, by - ay); nx, ny = -(by - ay) / L, (bx - ax) / L

    def top(d, im):
        n = int(L / 6)
        for i in range(n + 1):
            t = i / n; s_ = math.sin(t * math.pi) * 7
            qx, qy = ax + (bx - ax) * t, ay + (by - ay) * t + s_
            d.line([(qx - nx * 7, qy - ny * 7), (qx + nx * 7, qy + ny * 7)], fill=(170, 124, 78, 255) if i % 2 else (140, 98, 60, 255), width=3)
        for sgn in (-1, 1):
            pts = [(ax + (bx - ax) * i / n + nx * 9 * sgn, ay + (by - ay) * i / n + math.sin(i / n * math.pi) * 7 + ny * 9 * sgn - 5) for i in range(n + 1)]
            d.line(pts, fill=(236, 214, 150, 255), width=2)
    room.top(top)
    room.spot("geraet", (x0 + 0.5) * T, (y0 + 0.5) * T, "haengebruecke"); room.spot("geraet", (x1 + 0.5) * T, (y1 + 0.5) * T, "haengebruecke")

    def schatten(base, tp):
        lay = Image.new("RGBA", base.size, (0, 0, 0, 0)); ImageDraw.Draw(lay).line([(ax + 6, ay + 26), (bx + 6, by + 26)], fill=(6, 12, 26, 60), width=12)
        base.alpha_composite(lay); return base, tp
    room.danach(schatten)


# ====================== Forschungslager ======================
def bohrturm():
    """Eisbohrer: Dreibein mit Bohrgestaenge, Winde, Bohrloch mit blauem Schein (2 x 2 Felder)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m, v = (a + c) / 2, e - 10
        room.spot("geraet", m, (b + e) / 2, "eisbohrer")

        def draw(d, im):
            room.shadow(a + 6, e - 16, c - 6, e - 2, 1)
            d.ellipse([m - 9, v - 4, m + 9, v + 5], fill=(14, 30, 56), outline=EIS3)
            for q in (a + 5, c - 5, m + 2): d.line([(q, e - 3 if q != m + 2 else e - 20), (m, b - 14)], fill=(214, 170, 70), width=3)
            d.line([(m, b - 14), (m, v)], fill=(190, 200, 214), width=3)
            for k_ in range(6): d.line([(m - 3, v - 6 - k_ * 6), (m + 3, v - 9 - k_ * 6)], fill=(110, 122, 140))
            d.rectangle([a + 6, e - 16, a + 18, e - 6], fill=ORANGE, outline=INK); d.ellipse([a + 9, e - 14, a + 15, e - 8], fill=(60, 66, 76), outline=INK)
        room.add(e - 2, draw)
        room.leucht(lambda d, im: d.ellipse([m - 5, v - 2, m + 5, v + 3], fill=(110, 220, 255, 230)))
        room.glow(m, v, 60, (110, 220, 255), 0.9)
    return item


def kerntisch():
    """Tisch mit Eisbohrkernen in Halbschalen, Lupe und Leuchtplatte (Mitmachstation „Eisbohrkern untersuchen“)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 3, (x + w) * T - 2, (y + h) * T - 3
        room.spot("tisch", (a + c) / 2, (b + e) / 2); room.spot("mitmachen", (a + c) / 2, e + 14, "bohrkern")

        def draw(d, im):
            room.shadow(a, b + 6, c, e)
            box(d, a, b + 12, c, e, 10, (190, 196, 206), (120, 130, 146))
            for i in range(max(1, int((c - a - 8) / 15))):
                q = a + 5 + i * 15
                d.rounded_rectangle([q, b + 1, q + 11, e - 13], 3, fill=(60, 66, 80), outline=INK)
                d.rounded_rectangle([q + 2, b + 3, q + 9, e - 15], 3, fill=EIS0, outline=EIS3)
                for v in range(int(b) + 6, int(e) - 16, 4): d.line([(q + 3, v), (q + 8, v)], fill=[EIS2, (150, 130, 110), EIS3][(v + i) % 3])
            d.ellipse([c - 12, b + 2, c - 4, b + 10], outline=(214, 184, 96), width=2)
        room.add(e, draw)
        room.leucht(lambda d, im: d.line([(a + 4, e - 12), (c - 4, e - 12)], fill=(170, 236, 255, 255)))
        room.glow((a + c) / 2, e, 56, (150, 226, 255), 0.7)
    return item


def zelt(farbe=ORANGE):
    """Expeditionszelt (2 x 2 Felder): Kuppel mit Abspannung, offener Eingang, Licht von innen"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 2, (x + w) * T - 2, (y + h) * T - 3
        m = (a + c) / 2
        room.spot("geraet", m, e + 10, "zelt")

        def draw(d, im):
            room.shadow(a, (b + e) / 2, c, e)
            for q, v in ((a - 4, e), (c + 4, e), (a - 2, b + 14), (c + 2, b + 14)): d.line([(m, b + 4), (q, v)], fill=(200, 206, 214))
            d.polygon([(a, e), (a + 6, b + 16), (m, b - 4), (c - 6, b + 16), (c, e)], fill=farbe, outline=INK)
            d.polygon([(m, b - 4), (c - 6, b + 16), (c, e), (m + 4, e)], fill=dark(farbe, 0.78))
            d.line([(m, b - 4), (m - 2, e)], fill=dark(farbe, 0.6))
            d.polygon([(m - 10, e), (m - 3, e - 24), (m + 6, e)], fill=(30, 26, 30), outline=INK)
            d.rectangle([a + 4, e - 5, c - 4, e], fill=SCHNEE0)
        room.add(e, draw)
        room.leucht(lambda d, im: d.polygon([(m - 7, e - 1), (m - 3, e - 18), (m + 3, e - 1)], fill=(255, 200, 110, 200)))
        room.glow(m - 2, e + 4, 70, WARM, 0.8)
    return item


def antenne():
    """Funkmast: Gitterfuss am Boden, Spitze mit Draehten und rotem Licht auf der Deck-Ebene"""
    def item(room, x, y, w, h):
        a, b = x * T + 16, y * T + 28
        room.spot("geraet", a, y * T + 16, "funkmast")

        def draw(d, im):
            room.shadow(a - 8, b - 6, a + 8, b + 1, 1)
            d.polygon([(a - 8, b), (a + 8, b), (a + 2, b - 30), (a - 2, b - 30)], outline=(190, 200, 214), fill=None)
            for v in range(4, 30, 6): d.line([(a - 8 + v * 0.2, b - v), (a + 8 - v * 0.2, b - v - 5)], fill=(190, 200, 214)); d.line([(a + 8 - v * 0.2, b - v), (a - 8 + v * 0.2, b - v - 5)], fill=(150, 162, 178))
        room.add(b, draw)
        room.top(lambda d, im: (d.line([(a, b - 30), (a, b - 72)], fill=(190, 200, 214, 255), width=2), d.line([(a, b - 60), (a - 26, b - 20)], fill=(150, 162, 178, 160)), d.line([(a, b - 60), (a + 26, b - 20)], fill=(150, 162, 178, 160)),
                                d.line([(a - 8, b - 52), (a + 8, b - 52)], fill=(190, 200, 214, 255)), d.line([(a - 5, b - 62), (a + 5, b - 62)], fill=(190, 200, 214, 255))))
        room.leucht(lambda d, im: d.ellipse([a - 2, b - 76, a + 2, b - 72], fill=(255, 70, 60, 255)), oben=True)
        room.glow(a, b - 40, 40, (255, 90, 80), 0.35)
    return item


def lichtpult():
    """Mitmachstation „Polarlicht mit den Haenden steuern“: Saeule mit Handflaeche aus Licht"""
    def item(room, x, y, w, h):
        a, b = x * T + 16, y * T + 28
        room.spot("mitmachen", a, y * T + 16, "polarlicht")

        def draw(d, im):
            room.shadow(a - 7, b - 5, a + 7, b + 1, 1)
            d.polygon([(a - 7, b), (a + 7, b), (a + 4, b - 20), (a - 4, b - 20)], fill=(70, 78, 94), outline=INK); d.ellipse([a - 9, b - 27, a + 9, b - 17], fill=(40, 46, 60), outline=INK)
        room.add(b, draw)
        col = [(130, 255, 190), (190, 150, 255), (120, 226, 255)][(x + y) % 3]
        room.leucht(lambda d, im: (d.ellipse([a - 6, b - 25, a + 6, b - 19], fill=A(col)), [d.line([(a - 4 + k_ * 2, b - 24), (a - 4 + k_ * 2, b - 29 - (k_ % 2) * 2)], fill=A(col)) for k_ in range(5)]))
        room.glow(a, b - 10, 52, col, 0.9)
    return item


def polarring():
    """Lichtkreis am Boden unter dem gesteuerten Polarlicht (begehbar: walk=True)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 4, y * T + 4, (x + w) * T - 4, (y + h) * T - 4

        def leucht(d, im):
            for k_, col in ((0, (130, 255, 190, 230)), (5, (190, 150, 255, 200)), (10, (120, 226, 255, 170))):
                d.ellipse([a + k_, b + k_, c - k_, e - k_], outline=col, width=2)
            for an in range(0, 360, 30):
                qx, qy = (a + c) / 2 + math.cos(math.radians(an)) * (c - a) * 0.32, (b + e) / 2 + math.sin(math.radians(an)) * (e - b) * 0.32
                d.point((qx, qy), fill=(255, 255, 255, 255))
        room.leucht(leucht)
        room.glow((a + c) / 2, (b + e) / 2, (c - a) * 0.8, (130, 240, 190), 0.8)
    return item


def faehrte(art="fuchs"):
    """Tierspuren im Schnee quer durch das Stueck (begehbar: walk=True): fuchs, baer, hase, rentier, vogel"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("mitmachen", (a + c) / 2, (b + e) / 2, "spur-" + art)

        def draw(d, im):
            n = int(max(c - a, e - b) / {"baer": 16, "rentier": 13}.get(art, 10)); col = (130, 150, 180)
            for i in range(n):
                t = (i + 0.5) / n
                qx, qy = (a + (c - a) * t, (b + e) / 2 + math.sin(t * 5 + x) * 6 + (4 if i % 2 else -4)) if w >= h else ((a + c) / 2 + math.sin(t * 5 + y) * 6 + (4 if i % 2 else -4), b + (e - b) * t)
                if art == "baer": d.ellipse([qx - 4, qy - 3, qx + 4, qy + 4], fill=col); [d.point((qx - 3 + k_ * 2, qy - 5), fill=col) for k_ in range(4)]
                elif art == "rentier": d.ellipse([qx - 3, qy - 3, qx - 1, qy + 3], fill=col); d.ellipse([qx + 1, qy - 3, qx + 3, qy + 3], fill=col)
                elif art == "hase": d.ellipse([qx - 3, qy, qx - 1, qy + 5], fill=col); d.ellipse([qx + 1, qy, qx + 3, qy + 5], fill=col); d.point((qx, qy - 4), fill=col); d.point((qx - 1, qy - 7), fill=col)
                elif art == "vogel": d.line([(qx, qy + 3), (qx, qy - 2)], fill=col); d.line([(qx, qy - 2), (qx - 3, qy - 5)], fill=col); d.line([(qx, qy - 2), (qx + 3, qy - 5)], fill=col)
                else: d.ellipse([qx - 2, qy - 1, qx + 2, qy + 3], fill=col); [d.point((qx - 2 + k_ * 2, qy - 3), fill=col) for k_ in range(3)]
        room.add(b - 900, draw)
    return item


def spurentafel():
    """Bestimmungstafel auf zwei Pfosten: Trittsiegel zum Vergleichen (ohne Schrift), Leselampe"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T - 6, (x + w) * T - 2, (y + h) * T - 3
        room.spot("geraet", (a + c) / 2, (y + h / 2) * T, "spurentafel")

        def draw(d, im):
            room.shadow(a, e - 6, c, e)
            for q in (a + 2, c - 5): d.rectangle([q, b + 10, q + 3, e], fill=HOLZ3, outline=INK)
            d.rectangle([a, b, c, b + 22], fill=(236, 226, 196), outline=HOLZ3, width=2)
            for i in range(max(1, int((c - a - 6) / 13))):
                q = a + 5 + i * 13
                d.ellipse([q, b + 5, q + 6, b + 12], fill=(90, 84, 76)); [d.point((q + k_ * 2, b + 3), fill=(90, 84, 76)) for k_ in range(4)]
                d.line([(q, b + 16), (q + 7, b + 16)], fill=[ROT, (60, 110, 170), (70, 130, 100), ORANGE][i % 4])
        room.add(e, draw); room.glow((a + c) / 2, e, 56, (255, 236, 200), 0.8)
    return item


def tier(art="eisbaer"):
    """Tierfigur im Lager oder als Projektion aus grosser Hoehe: eisbaer, robbe, polarfuchs, schneehase, rentier"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot("geraet", m, (b + e) / 2, "tier-" + art)

        def draw(d, im):
            room.shadow(m - 12, e - 8, m + 12, e - 2, 1)
            if art == "eisbaer":
                d.ellipse([m - 14, e - 22, m + 8, e - 5], fill=(244, 244, 236), outline=(170, 176, 180)); d.ellipse([m + 2, e - 28, m + 15, e - 15], fill=(244, 244, 236), outline=(170, 176, 180))
                d.ellipse([m + 4, e - 31, m + 7, e - 27], fill=(244, 244, 236), outline=(170, 176, 180)); d.point((m + 12, e - 22), fill=INK); d.ellipse([m + 13, e - 20, m + 16, e - 17], fill=INK)
                for q in (-11, -4, 3): d.rectangle([m + q, e - 8, m + q + 5, e - 3], fill=(236, 236, 228), outline=(170, 176, 180))
            elif art == "robbe":
                d.ellipse([m - 13, e - 13, m + 9, e - 3], fill=(150, 160, 172), outline=INK); d.ellipse([m + 4, e - 20, m + 14, e - 10], fill=(150, 160, 172), outline=INK); d.point((m + 11, e - 16), fill=INK)
                d.polygon([(m - 13, e - 8), (m - 19, e - 12), (m - 18, e - 4)], fill=(120, 130, 144), outline=INK)
            elif art == "rentier":
                d.ellipse([m - 11, e - 22, m + 7, e - 11], fill=(150, 116, 84), outline=INK); d.ellipse([m + 3, e - 30, m + 12, e - 21], fill=(150, 116, 84), outline=INK)
                for q in (-9, -4, 2, 5): d.line([(m + q, e - 12), (m + q, e - 3)], fill=(110, 84, 60), width=2)
                for s_ in (-1, 1): d.line([(m + 7, e - 30), (m + 7 + s_ * 6, e - 40)], fill=(214, 200, 170), width=2); d.line([(m + 7 + s_ * 3, e - 35), (m + 7 + s_ * 8, e - 36)], fill=(214, 200, 170))
            else:
                col = (250, 250, 246)
                d.ellipse([m - 8, e - 14, m + 6, e - 4], fill=col, outline=(170, 176, 180)); d.ellipse([m + 2, e - 19, m + 10, e - 11], fill=col, outline=(170, 176, 180))
                if art == "schneehase": d.ellipse([m + 3, e - 28, m + 6, e - 17], fill=col, outline=(170, 176, 180)); d.ellipse([m + 7, e - 27, m + 10, e - 17], fill=col, outline=(170, 176, 180))
                else: d.polygon([(m + 3, e - 18), (m + 4, e - 23), (m + 7, e - 18)], fill=col, outline=(170, 176, 180)); d.polygon([(m - 8, e - 10), (m - 16, e - 15), (m - 14, e - 6)], fill=col, outline=(170, 176, 180))
                d.point((m + 8, e - 15), fill=INK)
        room.add(e - 2, draw)
    return item


def baerenbild():
    """Projektion „Eisbaeren aus grosser Hoehe“: helle Baerenschatten mit Spur auf dem Eis (begehbar: walk=True)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def leucht(d, im):
            r = rng_of(x, y, 91)
            for i in range(max(1, w * h // 3)):
                qx, qy = a + 14 + r.random() * (c - a - 28), b + 12 + r.random() * (e - b - 24); an = r.random() * 6.28
                ux, uy = math.cos(an), math.sin(an)
                d.ellipse([qx - 7, qy - 5, qx + 7, qy + 5], fill=(250, 252, 255, 220)); d.ellipse([qx + ux * 8 - 4, qy + uy * 8 - 4, qx + ux * 8 + 4, qy + uy * 8 + 4], fill=(250, 252, 255, 220))
                for k_ in range(1, 7): d.point((qx - ux * (8 + k_ * 6) + (k_ % 2) * 2, qy - uy * (8 + k_ * 6) + (k_ % 2) * 2), fill=(200, 226, 250, 200))
                d.ellipse([qx + 3, qy + 4, qx + 17, qy + 11], fill=(10, 20, 40, 70))
        room.leucht(leucht)
    return item
