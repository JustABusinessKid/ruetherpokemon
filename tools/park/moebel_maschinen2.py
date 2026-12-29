"""Moebel fuer das Reich der Maschinen, Teil 2: Kueche und Gastraum, Laden, Gaesteservice, Sanitaet, Kinderwarteraum.
Muster und Farben wie moebel_maschinen.py."""
import math
import noise as N, pal as P, infurn as F
from inroom import T, dark, lite
from moebel_maschinen import INK, BACKSTEIN, GUSS, MESSING, KUPFER, PATINA, GLUT, STAHL, HOLZ, RUSS, GELB, HEISS, EISEN, box, glimmen, nieten, zahnrad, uhr, rad

WEISS = (246, 244, 236)
LEDER = (104, 56, 40)


# ====================== Kueche, Gastraum ======================
def kupferkessel():
    """Grosser Kupferkessel mit Haube, Mannloch, Steigrohr und Feuerung (Schaustueck des Kesselhauses)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 3, y * T + 12, (x + w) * T - 3, (y + h) * T - 6; mx = (a + c) / 2; hgt = 20
        room.spot("geraet", mx, (y + h) * T - 2, "kupferkessel")

        def draw(d, im):
            my = (b + e) / 2
            room.shadow(a, my, c, e + 2, 1)
            d.ellipse([a, b, c, e], fill=dark(KUPFER, 0.55), outline=INK)
            d.rectangle([a, my - hgt, c, my], fill=KUPFER); d.line([(a, my - hgt), (a, my)], fill=INK); d.line([(c, my - hgt), (c, my)], fill=INK)
            d.rectangle([a + 3, my - hgt, a + (c - a) * 0.28, my], fill=lite(KUPFER, 46)); d.rectangle([c - (c - a) * 0.2, my - hgt, c - 1, my], fill=dark(KUPFER, 0.78))
            for k in (4, 14): d.arc([a, b - k, c, e - k], 0, 180, fill=dark(KUPFER, 0.5), width=2)
            for i in range(9): t = math.pi * i / 8; d.point((mx + math.cos(t) * (c - a) * 0.46, my - 9 + math.sin(t) * (e - b) * 0.46), fill=MESSING)
            d.ellipse([a, b - hgt, c, e - hgt], fill=lite(KUPFER, 18), outline=INK); d.ellipse([a + 6, b - hgt + 3, mx + 2, my - hgt], fill=lite(KUPFER, 60))
            d.ellipse([mx - 8, b - hgt + (e - b) * 0.3, mx + 8, b - hgt + (e - b) * 0.72], fill=dark(KUPFER, 0.72), outline=INK)       # Mannloch
            d.rectangle([c - 12, b - hgt - 12, c - 6, my - hgt], fill=PATINA, outline=INK)                                             # Steigrohr
            uhr(d, a + 10, my - 9, 5, zeiger=0.66)
            d.rectangle([mx - 8, e - 9, mx + 8, e], fill=GUSS, outline=INK); d.rectangle([mx - 5, e - 6, mx + 5, e - 2], fill=GLUT); d.line([(mx - 3, e - 4), (mx + 3, e - 4)], fill=HEISS)
            glimmen(im, mx, e + 6, 22, a=84, ry=14)
        room.add((y + h) * T - 5, draw); room.lamp(mx, (y + h) * T + 4, 60, 0.8)
    return item


def kueche(kind="bratplatte"):
    """Kuechengeraet auf Edelstahlunterbau (Feldlauf): bratplatte, fritteuse, backofen (Kartoffeln), pass (Ausgabe mit Waermelampen), spuelmaschine,
    toaster (Sandwichpresse), aufschnitt (Schinkenbock und Schneidemaschine), brot (Brotregal), kaffee (Kolbenmaschine aus Messing), waffel (Waffeleisen)"""
    NAME = {"bratplatte": "bratplatte", "fritteuse": "fritteuse", "backofen": "backofen", "pass": "pass", "spuelmaschine": "spuelmaschine", "toaster": "sandwichpresse",
            "aufschnitt": "schinkenbock", "brot": "brotregal", "kaffee": "kaffeemaschine", "waffel": "waffeleisen"}

    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, NAME[kind])

        def draw(d, im):
            room.shadow(a, b, c, e)
            unter = (200, 204, 210) if kind not in ("kaffee", "waffel", "aufschnitt", "brot") else (126, 86, 54)
            box(d, a, b + 14, c, e, 14, unter, dark(unter, 0.76)); F._front(d, a, e, c, 14, "steel" if unter[0] > 150 else "dunkelholz")
            for i in range(w):
                q = a + i * T
                if kind == "bratplatte":
                    d.rectangle([q + 2, b + 2, q + 29, b + 13], fill=(54, 54, 58), outline=INK)
                    for k in range(3): d.ellipse([q + 4 + k * 8, b + 4 + (k % 2) * 3, q + 11 + k * 8, b + 9 + (k % 2) * 3], fill=(120, 66, 40), outline=(70, 36, 24))
                elif kind == "fritteuse":
                    for k in range(2): d.rectangle([q + 3 + k * 14, b + 2, q + 14 + k * 14, b + 13], fill=(236, 190, 90), outline=INK); d.line([(q + 5 + k * 14, b + 4), (q + 12 + k * 14, b + 11)], fill=(180, 130, 50)); d.line([(q + 8 + k * 14, b - 3), (q + 8 + k * 14, b + 3)], fill=INK)
                elif kind == "backofen":
                    d.rectangle([q + 2, b - 12, q + 29, b + 13], fill=(64, 66, 72), outline=INK); d.rectangle([q + 6, b - 7, q + 25, b + 6], fill=(255, 150, 50), outline=INK)
                    for k in range(3): d.ellipse([q + 8 + k * 6, b - 3, q + 13 + k * 6, b + 3], fill=(150, 110, 70), outline=(96, 66, 40))
                    d.line([(q + 6, b + 9), (q + 25, b + 9)], fill=STAHL, width=2)
                elif kind == "pass":
                    d.rectangle([q + 1, b - 14, q + 30, b - 10], fill=KUPFER, outline=INK)
                    for k in (7, 23): d.line([(q + k, b - 10), (q + k, b - 5)], fill=INK); d.ellipse([q + k - 4, b - 6, q + k + 4, b], fill=(255, 190, 90), outline=INK); d.ellipse([q + k - 6, b + 4, q + k + 6, b + 12], fill=WEISS, outline=(150, 150, 150)); d.ellipse([q + k - 3, b + 5, q + k + 3, b + 10], fill=(150, 90, 50))
                elif kind == "spuelmaschine":
                    d.rectangle([q + 3, b - 14, q + 28, b + 12], fill=(214, 218, 224), outline=INK); d.rectangle([q + 6, b - 10, q + 25, b - 2], fill=(150, 196, 214), outline=INK); d.line([(q + 3, b + 2), (q + 28, b + 2)], fill=INK); d.rectangle([q + 12, b + 4, q + 19, b + 6], fill=STAHL)
                elif kind == "toaster":
                    d.rectangle([q + 3, b + 3, q + 28, b + 12], fill=(60, 62, 68), outline=INK); d.rectangle([q + 5, b, q + 26, b + 6], fill=(96, 98, 104), outline=INK); d.line([(q + 8, b - 3), (q + 23, b - 3)], fill=INK, width=2); d.rectangle([q + 9, b + 7, q + 22, b + 10], fill=(230, 190, 120))
                elif kind == "aufschnitt":
                    d.polygon([(q + 3, b + 10), (q + 14, b - 2), (q + 20, b + 2), (q + 9, b + 12)], fill=(150, 52, 44), outline=INK); d.line([(q + 14, b - 2), (q + 20, b - 8)], fill=(60, 40, 28), width=2); d.line([(q + 2, b + 12), (q + 22, b + 12)], fill=HOLZ, width=2)
                    d.ellipse([q + 21, b + 2, q + 30, b + 11], fill=STAHL, outline=INK)
                elif kind == "brot":
                    for k in range(3): d.ellipse([q + 2 + k * 9, b + 3, q + 12 + k * 9, b + 11], fill=[(206, 150, 84), (186, 126, 66), (226, 180, 110)][k], outline=(120, 80, 46)); d.line([(q + 5 + k * 9, b + 5), (q + 9 + k * 9, b + 9)], fill=(120, 80, 46))
                elif kind == "kaffee":
                    d.rectangle([q + 4, b - 2, q + 27, b + 11], fill=MESSING, outline=INK); d.ellipse([q + 8, b - 16, q + 23, b + 2], fill=KUPFER, outline=INK); d.ellipse([q + 10, b - 14, q + 16, b - 8], fill=lite(KUPFER, 60))
                    d.rectangle([q + 14, b - 20, q + 17, b - 15], fill=MESSING, outline=INK); uhr(d, q + 15, b - 4, 4, zeiger=0.5)
                    for k in (8, 20): d.rectangle([q + k - 2, b + 5, q + k + 2, b + 9], fill=GUSS); d.rectangle([q + k - 3, b + 10, q + k + 3, b + 13], fill=WEISS, outline=(150, 150, 150))
                elif kind == "waffel":
                    for k in range(2): d.ellipse([q + 2 + k * 15, b + 2, q + 14 + k * 15, b + 12], fill=GUSS, outline=INK); d.ellipse([q + 4 + k * 15, b + 4, q + 12 + k * 15, b + 10], fill=(236, 190, 100)); d.line([(q + 8 + k * 15, b + 4), (q + 8 + k * 15, b + 10)], fill=(180, 130, 60)); d.line([(q + 4 + k * 15, b + 7), (q + 12 + k * 15, b + 7)], fill=(180, 130, 60))
                    d.line([(q + 14, b + 2), (q + 14, b - 5)], fill=INK, width=2)
        room.add(e, draw)
        if kind in ("backofen", "pass"): room.lamp((a + c) / 2, e + 4, 44, 0.6)
    return item


def haube(room, x0, y0, x1, y1):
    """Abzugshaube aus Kupfer ueber einer Kochzeile (Deck-Ebene), genietet, mit Lichtleiste"""
    a, b, c, e = x0 * T + 2, y0 * T - 28, (x1 + 1) * T - 2, (y1 + 1) * T - 32

    def top(d, im):
        A = lambda col: col + (255,)
        d.polygon([(a, e), (a + 8, b), (c - 8, b), (c, e)], fill=A(KUPFER), outline=A(INK)); d.line([(a + 10, b + 2), (c - 10, b + 2)], fill=A(lite(KUPFER, 60)))
        for q in range(int(a) + 8, int(c) - 4, 10): d.point((q, e - 3), fill=A(MESSING))
        d.rectangle([a + 8, e - 1, c - 8, e + 2], fill=(255, 226, 150, 255))
    room.top(top); room.lamp((a + c) / 2, (y1 + 1) * T, (c - a) * 0.6, 0.8)


def stehtisch():
    """Stehtisch aus einem Fass mit runder Platte, zwei Plaetze"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("tisch", a + 16, b + 14); room.spot("theke", a + 4, b + 27); room.spot("theke", a + 28, b + 27)

        def draw(d, im):
            room.shadow(a + 5, b + 12, a + 27, b + 28, 1)
            d.rectangle([a + 9, b + 6, a + 23, b + 26], fill=(126, 86, 54), outline=INK)
            for u in (10, 20): d.line([(a + 9, b + u), (a + 23, b + u)], fill=GUSS, width=2)
            d.ellipse([a + 3, b - 2, a + 29, b + 14], fill=(150, 106, 68), outline=INK); d.ellipse([a + 7, b, a + 18, b + 7], fill=(170, 124, 82))
        room.add(b + 28, draw)
    return item


# ====================== Laden ======================
def dampfmaschine(gross=False):
    """Mini-Dampfmaschine auf einem Sockel: Kessel, Zylinder, Schwungrad aus Messing (gross = Schaustueck, das laeuft)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 4, (x + w) * T - 2, (y + h) * T - 2; mx = (a + c) / 2
        room.spot("regal", mx, (b + e) / 2, "dampfmaschine")

        def draw(d, im):
            room.shadow(a, b + 8, c, e)
            box(d, a, b + 18, c, e, 14, (126, 86, 54), (88, 58, 38)); d.rectangle([a + 2, b + 2, c - 2, e - 16], fill=(60, 44, 36), outline=INK)
            n = max(1, w if gross else int((c - a) / 26))
            for i in range(n):
                q = a + 3 + i * (c - a - 4) / n
                d.rounded_rectangle([q, b - 2, q + 12, b + 8], 3, fill=KUPFER, outline=INK); d.line([(q + 2, b), (q + 9, b)], fill=lite(KUPFER, 60)); d.rectangle([q + 3, b - 8, q + 5, b - 2], fill=GUSS)
                zahnrad(d, q + 18, b + 3, 6, MESSING, 10); d.line([(q + 12, b + 3), (q + 18, b + 3)], fill=STAHL, width=2)
                if gross: d.arc([q + 10, b - 6, q + 26, b + 12], 200, 300, fill=(250, 250, 250))
        room.add(e, draw)
    return item


def auslage(kind="zahnrad"):
    """Verkaufstisch: zahnrad (Zahnraeder lose und im Kasten), andenken (Tassen, Blechschilder, Schluesselringe), schmuck (Uhren und Anhaenger unter Glas)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T + 4, (x + w) * T - 1, (y + h) * T - 2
        room.spot("regal", (a + c) / 2, (b + e) / 2, {"zahnrad": "zahnraeder", "andenken": "parkartikel", "schmuck": "taschenuhren"}[kind])

        def draw(d, im):
            room.shadow(a, b, c, e); box(d, a, b + 14, c, e, 14, (140, 100, 62), (96, 62, 40)); F._front(d, a, e, c, 14, "dunkelholz")
            r0 = N.rnd(x * 13 + y * 29)
            for q in range(int(a) + 4, int(c) - 8, 11):
                v = b + 3 + int(r0.integers(0, max(1, int(e - b - 26))))
                if kind == "zahnrad": zahnrad(d, q + 5, v + 4, int(r0.integers(3, 6)), [MESSING, KUPFER, EISEN][int(r0.integers(0, 3))], 8)
                elif kind == "andenken":
                    k = int(r0.integers(0, 3))
                    if k == 0: d.rectangle([q, v, q + 7, v + 7], fill=[BACKSTEIN, PATINA, WEISS][int(r0.integers(0, 3))], outline=INK); d.arc([q + 5, v + 1, q + 11, v + 6], 270, 90, fill=INK)
                    elif k == 1: d.rectangle([q, v, q + 9, v + 6], fill=(226, 208, 168), outline=INK); d.line([(q + 2, v + 3), (q + 7, v + 3)], fill=BACKSTEIN)
                    else: d.ellipse([q + 1, v, q + 7, v + 6], outline=MESSING, width=2)
                else: uhr(d, q + 5, v + 4, 4, zeiger=float(r0.random()))
            if kind == "schmuck": d.rectangle([a + 2, b, c - 2, e - 16], outline=(190, 226, 238))
        room.add(e, draw)
    return item


def kleider(kind="stange"):
    """Vintage-Kleidung: stange (Rollstaender mit Westen und Maenteln), puppe (Schneiderpuppe mit Weste, Uhrkette und Zylinder), hutstaender"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T; mx = (a + c) / 2
        room.spot("regal", mx, (b + e) / 2 + 4, {"stange": "vintage-kleidung", "puppe": "schneiderpuppe", "hutstaender": "huete"}[kind])

        def draw(d, im):
            if kind == "stange":
                room.shadow(a + 3, b + 20, c - 3, e - 2)
                d.line([(a + 4, b + 2), (a + 4, e - 3)], fill=GUSS, width=2); d.line([(c - 4, b + 2), (c - 4, e - 3)], fill=GUSS, width=2); d.line([(a + 4, b + 2), (c - 4, b + 2)], fill=MESSING, width=2)
                for i, q in enumerate(range(int(a) + 7, int(c) - 9, 6)):
                    cc = [(84, 60, 44), (56, 60, 70), (120, 84, 56), (70, 84, 70), (110, 50, 44), (40, 40, 46)][int(N.hash2(q, int(b), 61) * 6) % 6]
                    d.polygon([(q, b + 4), (q + 5, b + 4), (q + 6, b + 22 + (i % 3) * 2), (q - 1, b + 22 + (i % 3) * 2)], fill=cc, outline=INK)
            elif kind == "puppe":
                room.shadow(a + 9, b + 22, a + 23, b + 30, 1)
                d.line([(a + 16, b + 14), (a + 16, b + 28)], fill=GUSS, width=2); d.ellipse([a + 10, b + 25, a + 22, b + 30], fill=GUSS, outline=INK)
                d.polygon([(a + 9, b + 1), (a + 23, b + 1), (a + 21, b + 18), (a + 11, b + 18)], fill=(84, 60, 44), outline=INK); d.polygon([(a + 13, b + 1), (a + 19, b + 1), (a + 16, b + 10)], fill=WEISS)
                d.line([(a + 13, b + 12), (a + 19, b + 14)], fill=MESSING); d.ellipse([a + 12, b - 5, a + 20, b + 2], fill=(214, 196, 160), outline=INK)
                d.rectangle([a + 11, b - 13, a + 21, b - 5], fill=(34, 32, 34), outline=INK); d.line([(a + 8, b - 5), (a + 24, b - 5)], fill=(34, 32, 34), width=2); d.line([(a + 11, b - 7), (a + 21, b - 7)], fill=BACKSTEIN)
            else:
                room.shadow(a + 8, b + 22, a + 24, b + 30, 1)
                d.line([(a + 16, b - 8), (a + 16, b + 28)], fill=HOLZ, width=3); d.ellipse([a + 10, b + 25, a + 22, b + 30], fill=HOLZ, outline=INK)
                for i, (ox, oy) in enumerate(((-9, -6), (5, -2), (-8, 8), (6, 12))):
                    cc = [(60, 44, 36), (110, 84, 60), (40, 40, 46), BACKSTEIN][i]
                    d.ellipse([a + 16 + ox - 6, b + oy + 4, a + 16 + ox + 6, b + oy + 8], fill=cc, outline=INK); d.rectangle([a + 16 + ox - 3, b + oy, a + 16 + ox + 3, b + oy + 5], fill=cc, outline=INK)
        room.add(e - 2, draw)
    return item


# ====================== Gaesteservice ======================
def schalter(seite="s", was="kasse", front=BACKSTEIN, je=2):
    """Schalter mit Messinggitter und Registrierkasse (Feldlauf, je `je` Felder ein Platz): Personal auf der Seite `seite` (n oder s), Gaeste gegenueber.
    was = kasse | service | info | fund | empfang | bestellung | foto: steht als Rolle am Platz des Personals und an der Stelle davor"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        n = max(1, w // je)
        for i in range(n):
            mx = a + (i + 0.5) * (c - a) / n
            room.spot("kasse" if was in ("kasse", "bestellung", "foto") else "abholung" if was == "abholung" else "theke", mx, (y - 0.5) * T if seite == "s" else (y + h + 0.5) * T, was)
            room.spot("personal", mx, (y + h) * T + 12 if seite == "s" else y * T - 6, was)

        def draw(d, im):
            room.shadow(a, b, c, e)
            box(d, a, b + 15, c, e, 15, (150, 106, 68), front)
            for q in range(int(a) + 6, int(c), 10): d.line([(q, e - 14), (q, e - 1)], fill=dark(front, 0.7))
            d.line([(a + 1, e - 8), (c - 1, e - 8)], fill=MESSING)
            for i in range(n):
                mx = a + (i + 0.5) * (c - a) / n
                if was in ("kasse", "bestellung", "foto"):
                    d.rectangle([mx - 7, b + 3, mx + 5, b + 12], fill=MESSING, outline=INK); d.rectangle([mx - 5, b - 2, mx + 3, b + 4], fill=dark(MESSING, 0.8), outline=INK); d.rectangle([mx - 4, b - 1, mx + 2, b + 1], fill=(236, 226, 200))
                    d.rectangle([mx + 8, b + 6, mx + 13, b + 11], fill=(236, 226, 200), outline=INK)
                    if was == "foto": d.rectangle([mx - 14, b - 4, mx - 9, b + 10], fill=(24, 24, 28), outline=INK); d.rectangle([mx - 13, b - 3, mx - 10, b + 4], fill=(120, 160, 190))
                elif was == "abholung":          # Abholfenster: Tueten mit Nummer, Lampe gruen = fertig
                    for u in (-9, 2): d.polygon([(mx + u, b + 12), (mx + u + 1, b + 1), (mx + u + 8, b + 1), (mx + u + 9, b + 12)], fill=(214, 180, 130), outline=INK); d.line([(mx + u + 2, b + 4), (mx + u + 7, b + 4)], fill=BACKSTEIN)
                    d.rectangle([mx - 6, b - 13, mx + 6, b - 8], fill=GUSS, outline=INK); d.rectangle([mx - 4, b - 12, mx - 1, b - 9], fill=(90, 220, 110)); d.rectangle([mx + 1, b - 12, mx + 4, b - 9], fill=GELB)
                elif was == "fund":
                    d.rectangle([mx - 9, b + 3, mx - 1, b + 11], fill=(236, 226, 200), outline=INK); d.line([(mx - 7, b + 6), (mx - 3, b + 6)], fill=INK); d.ellipse([mx + 3, b + 3, mx + 10, b + 10], outline=MESSING, width=2)
                else:
                    d.rectangle([mx - 9, b + 4, mx, b + 11], fill=(236, 226, 200), outline=INK); d.line([(mx - 7, b + 7), (mx - 2, b + 7)], fill=BACKSTEIN)
                    d.ellipse([mx + 4, b + 4, mx + 10, b + 10], fill=MESSING, outline=INK); d.point((mx + 7, b + 5), fill=INK)
            for i in range(n + 1):                                # Gitterpfosten zwischen den Plaetzen
                q = min(c - 3, max(a + 1, a + i * (c - a) / n - 1))
                d.rectangle([q, b - 14, q + 2, b + 6], fill=MESSING, outline=INK)
            d.line([(a + 1, b - 14), (c - 1, b - 14)], fill=MESSING, width=2)
        room.add(e, draw)

        def lampen(d, im):
            for i in range(n):
                mx = a + (i + 0.5) * (c - a) / n
                d.line([(mx, b - 40), (mx, b - 30)], fill=(30, 30, 32, 255)); d.polygon([(mx - 6, b - 24), (mx - 3, b - 30), (mx + 3, b - 30), (mx + 6, b - 24)], fill=PATINA + (255,), outline=INK + (255,)); d.rectangle([mx - 3, b - 24, mx + 3, b - 22], fill=(255, 232, 150, 255))
        room.top(lampen)
        for i in range(n): room.lamp(a + (i + 0.5) * (c - a) / n, (b + e) / 2, 46, 0.7)
    return item


def leihwagen(kind="rollstuhl"):
    """Verleih: rollstuhl oder bollerwagen, je Feld einer, abgestellt in Reih und Glied"""
    def item(room, x, y, w, h):
        for j in range(h):
            for i in range(w): room.spot("verleih", (x + i + 0.5) * T, (y + j + 0.5) * T, kind)

        def draw(d, im):
            for j in range(h):
                for i in range(w):
                    a, b = (x + i) * T, (y + j) * T
                    room.shadow(a + 5, b + 14, a + 27, b + 28)
                    if kind == "rollstuhl":
                        d.ellipse([a + 3, b + 8, a + 13, b + 28], outline=GUSS, width=2); d.ellipse([a + 19, b + 8, a + 29, b + 28], outline=GUSS, width=2)
                        d.rectangle([a + 9, b + 8, a + 23, b + 22], fill=(40, 70, 110), outline=INK); d.rectangle([a + 9, b + 2, a + 23, b + 9], fill=(52, 86, 130), outline=INK)
                        d.line([(a + 9, b + 2), (a + 6, b - 2)], fill=GUSS, width=2); d.line([(a + 23, b + 2), (a + 26, b - 2)], fill=GUSS, width=2)
                        d.rectangle([a + 10, b + 23, a + 14, b + 27], fill=STAHL); d.rectangle([a + 18, b + 23, a + 22, b + 27], fill=STAHL)
                    else:
                        box(d, a + 5, b + 14, a + 27, b + 24, 9, (150, 110, 70), (110, 76, 48)); d.rectangle([a + 7, b + 7, a + 25, b + 13], fill=(96, 62, 40))
                        for q in (a + 8, a + 24): d.ellipse([q - 4, b + 20, q + 4, b + 28], fill=GUSS, outline=INK); d.point((q, b + 24), fill=STAHL)
                        d.line([(a + 16, b + 24), (a + 16, b + 31)], fill=GUSS, width=2); d.line([(a + 12, b + 31), (a + 20, b + 31)], fill=BACKSTEIN, width=2)
        room.add((y + h) * T - 2, draw)
    return item


def staender(kind="ausgabe"):
    """Staender am Schalter: ausgabe (Pflaster, Sonnencreme, Ladekabel, Regenponchos zum Mitnehmen), prospekte, schirme"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        if kind == "ausgabe":
            for i, was in enumerate(("pflaster", "sonnencreme", "ladekabel", "regenponcho")): room.spot("ausgabe", a + 6 + i * 7, b + 20, was)
        else: room.spot("geraet", a + 16, b + 16, kind)

        def draw(d, im):
            room.shadow(a + 4, b + 14, a + 28, b + 30)
            d.rectangle([a + 4, b - 12, a + 28, b + 30], fill=(84, 54, 36), outline=INK); d.rectangle([a + 4, b - 16, a + 28, b - 12], fill=MESSING, outline=INK)
            if kind == "ausgabe":
                for i, cc in enumerate(((236, 190, 150), (255, 170, 50), (40, 44, 52), (250, 220, 60))):
                    v = b - 9 + i * 10
                    d.rectangle([a + 6, v, a + 26, v + 8], fill=(60, 40, 28))
                    for q in range(a + 7, a + 24, 5):
                        if i == 0: d.rectangle([q, v + 2, q + 3, v + 6], fill=cc, outline=(150, 110, 90)); d.point((q + 1, v + 4), fill=(220, 60, 60))
                        elif i == 1: d.rounded_rectangle([q, v + 1, q + 3, v + 7], 1, fill=cc, outline=INK)
                        elif i == 2: d.arc([q - 1, v + 1, q + 4, v + 7], 0, 300, fill=(200, 204, 210), width=1)
                        else: d.rectangle([q, v + 2, q + 3, v + 6], fill=cc, outline=INK)
            else:
                for i in range(3):
                    for k in range(3): d.rectangle([a + 7 + k * 7, b - 9 + i * 12, a + 12 + k * 7, b - 1 + i * 12], fill=[BACKSTEIN, PATINA, MESSING, WEISS, KUPFER][(i * 3 + k) % 5], outline=INK)
        room.add(b + 30, draw)
    return item


# ====================== Sanitaet ======================
def liege(kind="liege"):
    """Sanitaet: liege (Untersuchungsliege mit Papierrolle), trage (Fahrtrage mit Gurten), bett (Ruhebett mit Decke)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 6, (x + w) * T - 2, (y + h) * T - 4
        room.spot("bett", (a + c) / 2, (b + e) / 2, kind)

        def draw(d, im):
            room.shadow(a, b + 4, c, e + 2)
            if kind == "trage":
                d.rectangle([a, b + 2, c, e - 2], fill=(220, 70, 50), outline=INK); d.rectangle([a + 2, b + 4, a + 12, e - 4], fill=WEISS, outline=(180, 180, 180))
                for q in (a + (c - a) * 0.4, a + (c - a) * 0.7): d.rectangle([q, b + 2, q + 3, e - 2], fill=GELB)
                for q in (a + 4, c - 4): d.ellipse([q - 3, e - 3, q + 3, e + 3], fill=GUSS, outline=INK)
                d.line([(c, b + 3), (c + 3, b + 3)], fill=STAHL, width=2); d.line([(c, e - 3), (c + 3, e - 3)], fill=STAHL, width=2)
            else:
                box(d, a, b + 10, c, e, 9, (214, 224, 218) if kind == "liege" else (236, 230, 214), (120, 124, 130))
                d.rounded_rectangle([a + 2, b + 2, a + 12, e - 11], 3, fill=WEISS, outline=(170, 176, 180))
                if kind == "liege": d.rectangle([a + 13, b + 2, c - 3, e - 11], fill=(246, 250, 248), outline=(190, 200, 196)); d.ellipse([c - 6, b, c, e - 9], fill=WEISS, outline=(170, 176, 180))
                else: d.rectangle([a + 14, b + 1, c - 1, e - 10], fill=PATINA, outline=INK); d.line([(a + 14, b + 4), (c - 2, b + 4)], fill=lite(PATINA, 40))
        room.add(e + 2, draw)
    return item


def medgeraet(kind="monitor"):
    """Geraet der Sanitaet: monitor (Ueberwachung auf Rollstaender), defi (Defibrillator im Wandkasten auf Staender), sauerstoff (Flaschen im Gestell),
    infusion (Staender mit Beutel), schrank (Medikamentenschrank mit Glastueren), wagen (Verbandwagen), rucksack (Notfallrucksaecke, bereit)"""
    NAME = {"monitor": "ueberwachung", "defi": "defibrillator", "sauerstoff": "sauerstoff", "infusion": "infusion", "schrank": "medikamente", "wagen": "verbandwagen", "rucksack": "notfallrucksack"}

    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T; mx = (a + c) / 2
        room.spot("geraet", mx, (b + e) / 2, NAME[kind])

        def draw(d, im):
            room.shadow(a + 6, b + 16, c - 6, e - 1, 1)
            if kind == "monitor":
                d.line([(mx, b + 6), (mx, b + 28)], fill=STAHL, width=2); d.line([(mx - 7, b + 28), (mx + 7, b + 28)], fill=GUSS, width=2)
                d.rectangle([mx - 10, b - 10, mx + 10, b + 7], fill=(60, 64, 70), outline=INK); d.rectangle([mx - 8, b - 8, mx + 8, b + 3], fill=(16, 30, 26))
                d.line([(mx - 7, b - 3), (mx - 3, b - 3), (mx - 1, b - 7), (mx + 1, b + 1), (mx + 3, b - 3), (mx + 7, b - 3)], fill=(90, 230, 120))
            elif kind == "defi":
                d.line([(mx, b + 4), (mx, b + 28)], fill=STAHL, width=2); d.rectangle([mx - 6, b + 26, mx + 6, b + 29], fill=GUSS)
                d.rectangle([mx - 9, b - 10, mx + 9, b + 6], fill=(40, 150, 90), outline=INK); d.rectangle([mx - 6, b - 7, mx + 6, b + 3], fill=(230, 60, 50), outline=INK)
                d.polygon([(mx, b - 5), (mx - 3, b - 1), (mx, b - 1), (mx - 1, b + 2), (mx + 3, b - 3), (mx, b - 3)], fill=GELB)
            elif kind == "sauerstoff":
                for q in range(int(a) + 4, int(c) - 8, 8):          # drei Flaschen, blauer Koerper, weisse Schulter, Messingventil
                    d.rounded_rectangle([q, b - 4, q + 7, b + 27], 3, fill=(60, 110, 190), outline=INK); d.line([(q + 2, b + 6), (q + 2, b + 24)], fill=(120, 168, 230))
                    d.rounded_rectangle([q, b - 4, q + 7, b + 4], 3, fill=(236, 240, 240), outline=INK); d.rectangle([q + 2, b - 8, q + 5, b - 4], fill=MESSING, outline=INK)
                for v in (b + 9, b + 21): d.rectangle([a + 2, v, c - 3, v + 2], fill=GUSS)
            elif kind == "infusion":
                d.line([(mx, b - 14), (mx, b + 28)], fill=STAHL, width=2); d.line([(mx - 6, b + 28), (mx + 6, b + 28)], fill=GUSS, width=2); d.line([(mx - 5, b - 14), (mx + 5, b - 14)], fill=STAHL, width=2)
                d.rounded_rectangle([mx - 8, b - 12, mx - 2, b - 2], 2, fill=(206, 232, 244), outline=INK); d.line([(mx - 5, b - 2), (mx - 5, b + 12)], fill=(160, 200, 220))
            elif kind == "schrank":
                d.rectangle([a + 2, b - 18, c - 2, e - 2], fill=(238, 240, 234), outline=INK)
                for q in range(int(a) + 4, int(c) - 6, 14):
                    d.rectangle([q, b - 15, q + 11, b + 8], fill=(200, 226, 232), outline=INK)
                    for v in (b - 8, b, b + 7):
                        d.line([(q + 1, v), (q + 10, v)], fill=(150, 170, 176))
                        for u in range(q + 2, q + 10, 3): d.rectangle([u, v - 4, u + 1, v - 1], fill=[(220, 60, 60), (250, 250, 250), (120, 180, 220), (236, 214, 150)][(u + int(v)) % 4])
                    d.rectangle([q, b + 11, q + 11, e - 5], fill=(226, 230, 224), outline=INK); d.point((q + 9, b + 18), fill=STAHL)
                d.rectangle([mx - 4, b - 24, mx + 4, b - 18], fill=(40, 150, 90), outline=INK)
            elif kind == "wagen":
                box(d, a + 4, b + 14, c - 4, e - 4, 12, (226, 230, 232), (150, 156, 164))
                for q in range(int(a) + 7, int(c) - 8, 7): d.rounded_rectangle([q, b + 2, q + 4, b + 10], 1, fill=[WEISS, (220, 60, 60), (120, 180, 220)][(q // 7) % 3], outline=INK)
                for q in (a + 7, c - 7): d.ellipse([q - 2, e - 5, q + 2, e - 1], fill=GUSS)
            else:
                for i, q in enumerate(range(int(a) + 3, int(c) - 12, 14)):
                    d.rounded_rectangle([q, b + 6, q + 12, b + 28], 3, fill=(220, 60, 50), outline=INK); d.rectangle([q + 2, b + 12, q + 10, b + 20], fill=(190, 40, 36), outline=INK)
                    d.rectangle([q + 4, b + 14, q + 8, b + 18], fill=WEISS); d.line([(q + 1, b + 9), (q + 11, b + 9)], fill=(250, 220, 60))
        room.add(e - 1, draw)
    return item


def paravent():
    """Faltwand zwischen den Liegen (Feldlauf, sperrt): Stoffbahnen im Stahlrahmen"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            if w >= h:
                for i, q in enumerate(range(int(a), int(c), 16)):
                    o = 3 if i % 2 else 0
                    d.rectangle([q + 1, b + 2 + o, q + 15, b + 24 + o], fill=(214, 232, 224), outline=STAHL); d.line([(q + 8, b + 3 + o), (q + 8, b + 23 + o)], fill=(186, 208, 198))
                    d.line([(q + 1, b + 24 + o), (q + 1, b + 28 + o)], fill=STAHL); d.line([(q + 15, b + 24 + o), (q + 15, b + 28 + o)], fill=STAHL)
            else:
                for i, q in enumerate(range(int(b), int(e), 16)): d.rectangle([a + 13 + (i % 2) * 3, q, a + 17 + (i % 2) * 3, q + 15], fill=(214, 232, 224), outline=STAHL)
        room.add(b + 29 if w >= h else e, draw)
    return item


# ====================== Kinderwarteraum ======================
def spiel(kind="lok"):
    """Spielzeug: lok (Holzeisenbahn mit Schienenkreis), kloetze, tisch (Maltisch mit vier Hockern), kiste (Spielzeugkiste), kran (Spielkran mit Zahnraedern)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T; mx, my = (a + c) / 2, (b + e) / 2
        if kind == "tisch":
            room.spot("tisch", mx, my)
            for ox, oy in ((-11, -9), (11, -9), (-11, 11), (11, 11)): room.spot("sitz", mx + ox, my + oy)
        room.spot("geraet", mx, my, {"lok": "holzeisenbahn", "kloetze": "baukloetze", "tisch": "maltisch", "kiste": "spielzeugkiste", "kran": "spielkran"}[kind])

        def draw(d, im):
            if kind == "lok":
                d.ellipse([a + 3, b + 6, c - 3, e - 4], outline=(150, 110, 70), width=3); d.ellipse([a + 6, b + 9, c - 6, e - 7], outline=(120, 84, 54))
                q, v = a + 8, e - 14
                d.rectangle([q, v, q + 12, v + 7], fill=(206, 60, 50), outline=INK); d.rectangle([q + 8, v - 5, q + 12, v], fill=(206, 60, 50), outline=INK); d.rectangle([q + 1, v - 4, q + 4, v], fill=GUSS)
                if w > 1: d.rectangle([q + 14, v + 1, q + 22, v + 7], fill=(60, 110, 190), outline=INK); d.rectangle([q + 24, v + 1, q + 32, v + 7], fill=(250, 200, 60), outline=INK)
                else: d.rectangle([a + 1, b + 26, a + 7, b + 35], fill=(60, 110, 190), outline=INK); d.rectangle([a + 1, b + 14, a + 7, b + 23], fill=(250, 200, 60), outline=INK)      # Schienenoval laengs: Wagen auf der linken Geraden
                for u in (q + 3, q + 9, q + 17, q + 27)[:4 if w > 1 else 2]: d.ellipse([u - 2, v + 6, u + 2, v + 10], fill=GUSS)
            elif kind == "kloetze":
                for i, (ox, oy) in enumerate(((4, 16), (12, 16), (20, 18), (8, 8), (16, 9), (11, 1), (24, 24), (2, 26))):
                    d.rectangle([a + ox, b + oy, a + ox + 7, b + oy + 7], fill=[P.RED, P.BLUE, P.YELLOW, (96, 196, 130), P.ORANGE][i % 5], outline=INK)
            elif kind == "tisch":
                for ox, oy in ((-11, -9), (11, -9), (-11, 11), (11, 11)): d.ellipse([mx + ox - 5, my + oy - 4, mx + ox + 5, my + oy + 4], fill=[P.RED, P.BLUE, P.YELLOW, (96, 196, 130)][(ox > 0) + 2 * (oy > 0)], outline=INK)
                room.shadow(mx - 10, my - 6, mx + 10, my + 8, 1)
                d.ellipse([mx - 11, my - 9, mx + 11, my + 6], fill=(236, 226, 200), outline=INK); d.rectangle([mx - 6, my - 5, mx + 2, my + 1], fill=WEISS, outline=(170, 170, 170)); d.line([(mx - 4, my - 2), (mx, my - 3)], fill=P.RED)
                for i in range(3): d.line([(mx + 4 + i * 2, my - 4), (mx + 6 + i * 2, my + 1)], fill=[P.BLUE, P.ORANGE, (96, 196, 130)][i], width=2)
            elif kind == "kiste":
                room.shadow(a + 3, b + 12, c - 3, e - 2); box(d, a + 3, b + 16, c - 3, e - 3, 10, (150, 110, 70), (110, 76, 48))
                d.ellipse([a + 6, b + 2, a + 16, b + 12], fill=(190, 140, 90), outline=INK); d.ellipse([a + 6, b, a + 10, b + 4], fill=(190, 140, 90), outline=INK); d.ellipse([a + 12, b, a + 16, b + 4], fill=(190, 140, 90), outline=INK)
                d.ellipse([a + 18, b + 4, a + 27, b + 13], fill=P.RED, outline=INK); d.arc([a + 18, b + 4, a + 27, b + 13], 30, 150, fill=WEISS)
            else:
                room.shadow(a + 4, b + 16, c - 4, e - 2)
                d.rectangle([a + 6, b + 20, c - 6, e - 3], fill=(150, 110, 70), outline=INK); d.rectangle([a + 9, b - 8, a + 13, b + 22], fill=(206, 60, 50), outline=INK); d.line([(a + 11, b - 6), (c - 5, b - 2)], fill=(250, 200, 60), width=3)
                d.line([(c - 7, b - 2), (c - 7, b + 10)], fill=INK); d.rectangle([c - 10, b + 10, c - 4, b + 15], fill=(60, 110, 190), outline=INK); zahnrad(d, a + 19, b + 22, 4, MESSING, 8)
        room.add(e - (300 if kind == "lok" else 3), draw)
    return item
