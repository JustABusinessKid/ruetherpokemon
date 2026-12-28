"""Moebel fuer das Reich der Maschinen, Teil 3: Sitzplaetze der Lokale (Werktafel, Nische, Fenstertresen, Galeriebruestung mit Blick nach unten, Rundbank am
Schornstein), Technik des Launchtunnels, Lager, Premium-Galerie, Kinderwarteraum. Muster und Farben wie moebel_maschinen.py.
Alle Sitze liegen in den (gesperrten) Feldern ihres Moebels: Die Gaenge daneben bleiben ein volles Feld breit."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance
import noise as N, pal as P, infurn as F
import inroom
from inroom import T, dark, lite
import moebel_maschinen as A
from moebel_maschinen import INK, BACKSTEIN, GUSS, MESSING, KUPFER, PATINA, GLUT, STAHL, HOLZ, RUSS, GELB, HEISS, EISEN, box, glimmen, nieten, zahnrad, uhr, rad

WEISS = (246, 244, 236)
LEDER = (104, 56, 40)
JE = 21                       # Pixel je Sitzplatz (0,84 m)


def reihe(a, c, n): return [a + (i + 0.5) * (c - a) / n for i in range(n)]


def hocker(d, x, y, col=LEDER):
    d.line([(x, y), (x, y + 6)], fill=INK, width=2); d.ellipse([x - 6, y - 5, x + 6, y + 4], fill=col, outline=INK); d.ellipse([x - 4, y - 4, x + 1, y - 1], fill=lite(col, 34))


# ====================== Sitzplaetze der Lokale ======================
def werktafel(art="holz", je=None):
    """Tafel der Werkskantine mit untergeschobenen Baenken an beiden Laengsseiten (1 Feld tief, Lauf quer oder laengs). je = Plaetze je Seite.
    art: holz (Bohlen, Besteckkaesten), zink (genietete Zinkplatte), rohr (Dampfrohr mit gruenen Leselampen ueber der Mitte)"""
    top = {"holz": (150, 104, 66), "zink": (150, 158, 160), "rohr": (118, 78, 50)}[art]

    def item(room, x, y, w, h):
        quer = w >= h; lang = (w if quer else h) * T; n = je or int(lang / JE)
        a, b = x * T + 2, y * T; cx, cy = x * T + 16, y * T + 16; s0 = (x if quer else y) * T + 2; sitze = reihe(s0 + 3, s0 + lang - 7, n)
        room.spot("tisch", (x + w / 2) * T, (y + h / 2) * T)
        for q in sitze:
            for off in (-13, 14): room.spot("sitz", *((q, cy + off) if quer else (cx + off, q)))
        c, e = (x + w) * T - 2, (y + h) * T - 2

        def draw(d, im):
            if quer:
                room.shadow(a + 2, cy - 12, c - 2, cy + 12)
                d.rectangle([a + 3, cy - 16, c - 3, cy - 10], fill=LEDER, outline=INK); d.line([(a + 5, cy - 14), (c - 5, cy - 14)], fill=lite(LEDER, 40))
                d.rectangle([a, cy + 5, c, cy + 9], fill=dark(top, 0.66), outline=INK); d.rectangle([a, cy - 11, c, cy + 5], fill=top, outline=INK)
                if art == "holz":
                    for v in (cy - 6, cy): d.line([(a + 2, v), (c - 2, v)], fill=dark(top, 0.86))
                    for q in range(int(a) + 24, int(c) - 14, 64): d.rectangle([q, cy - 7, q + 11, cy], fill=HOLZ, outline=INK); d.line([(q + 3, cy - 10), (q + 3, cy - 5)], fill=STAHL); d.line([(q + 6, cy - 10), (q + 6, cy - 5)], fill=STAHL); d.rectangle([q + 8, cy - 9, q + 10, cy - 4], fill=(200, 60, 44))
                else: nieten(d, a, cy - 11, c, cy + 5, lite(top, 50) if art == "zink" else MESSING)
                if art == "rohr":
                    d.rectangle([a + 4, cy - 5, c - 4, cy - 2], fill=KUPFER, outline=INK)
                    for q in range(int(a) + 18, int(c) - 8, 48): d.line([(q, cy - 3), (q, cy - 12)], fill=MESSING, width=2); d.polygon([(q - 7, cy - 12), (q - 4, cy - 17), (q + 4, cy - 17), (q + 7, cy - 12)], fill=(46, 120, 84), outline=INK); d.line([(q - 4, cy - 11), (q + 4, cy - 11)], fill=HEISS)
                d.rectangle([a + 3, cy + 11, c - 3, cy + 16], fill=LEDER, outline=INK); d.line([(a + 5, cy + 12), (c - 5, cy + 12)], fill=lite(LEDER, 40))
            else:
                room.shadow(cx - 10, b + 3, cx + 12, e)
                for u in (-16, 11): d.rectangle([cx + u, b + 4, cx + u + 5, e - 3], fill=LEDER, outline=INK); d.line([(cx + u + 1, b + 6), (cx + u + 1, e - 5)], fill=lite(LEDER, 40))
                d.rectangle([cx - 9, e - 5, cx + 9, e], fill=dark(top, 0.66), outline=INK); d.rectangle([cx - 9, b + 1, cx + 9, e - 5], fill=top, outline=INK); nieten(d, cx - 9, b + 1, cx + 9, e - 5, MESSING)
        room.add(e, draw)
        if art == "rohr":
            for q in range(int(a) + 34, int(c) - 8, 96): room.lamp(q, cy, 40, 0.6)
    return item


def nische(wand="w", polster=(120, 52, 44)):
    """Sitznischen an der Laengswand (1 Feld breit, je 2 Felder eine Nische fuer vier): hohe genietete Rueckwaende, Lederbaenke gegenueber, Tisch dazwischen"""
    def item(room, x, y, w, h):
        assert w == 1 and h % 2 == 0, "Nische: 1 Feld breit, gerade Zahl Reihen"
        a, c = x * T, (x + 1) * T
        for i in range(h // 2):
            v = (y + 2 * i) * T
            room.spot("tisch", a + 16, v + 32)
            for q in (a + 9, a + 23): room.spot("sitz", q, v + 14); room.spot("sitz", q, v + 52)

        def draw(d, im):
            room.shadow(a + 2, y * T + 4, c - 2, (y + h) * T - 4)
            for i in range(h // 2):
                v = (y + 2 * i) * T
                box(d, a + 1, v + 9, c - 1, v + 9, 9, KUPFER, dark(KUPFER, 0.7)); d.rectangle([a + 1, v, c - 1, v + 8], fill=dark(KUPFER, 0.8), outline=INK); nieten(d, a + 1, v, c - 1, v + 8, MESSING)
                d.rounded_rectangle([a + 2, v + 9, c - 2, v + 18], 3, fill=polster, outline=INK); d.line([(a + 16, v + 10), (a + 16, v + 17)], fill=dark(polster, 0.7)); d.line([(a + 4, v + 11), (c - 5, v + 11)], fill=lite(polster, 34))
                d.rectangle([a + 4, v + 22, c - 4, v + 39], fill=(150, 104, 66), outline=INK); d.rectangle([a + 4, v + 39, c - 4, v + 42], fill=(96, 62, 40), outline=INK)
                q = c - 9 if wand == "e" else a + 9                                  # Leselampe auf der Wandseite des Tischs
                d.line([(q, v + 32), (q, v + 25)], fill=MESSING, width=2); d.polygon([(q - 4, v + 25), (q - 2, v + 20), (q + 2, v + 20), (q + 4, v + 25)], fill=(46, 120, 84), outline=INK)
                d.rounded_rectangle([a + 2, v + 46, c - 2, v + 55], 3, fill=polster, outline=INK); d.line([(a + 16, v + 47), (a + 16, v + 54)], fill=dark(polster, 0.7)); d.line([(a + 4, v + 48), (c - 5, v + 48)], fill=lite(polster, 34))
            v = (y + h) * T
            d.rectangle([a + 1, v - 9, c - 1, v - 1], fill=dark(KUPFER, 0.8), outline=INK); nieten(d, a + 1, v - 9, c - 1, v - 1, MESSING)
        room.add((y + h) * T - 2, draw)
        for i in range(h // 2): room.lamp(a + 16, (y + 2 * i + 1) * T, 34, 0.5)
    return item


def fenstertresen(je=None):
    """Schmaler Tresen unter den Fenstern der Nordwand, Hocker davor (alles in einer Feldreihe)"""
    def item(room, x, y, w, h):
        a, b, c = x * T + 1, y * T, (x + w) * T - 1; n = je or int(w * T / JE); S = reihe(a + 2, c - 2, n)
        room.spot("tisch", (a + c) / 2, b + 6)
        for q in S: room.spot("sitz", q, b + 25)

        def draw(d, im):
            room.shadow(a, b + 2, c, b + 16)
            d.rectangle([a, b - 2, c, b + 9], fill=(150, 104, 66), outline=INK); d.line([(a + 2, b), (c - 2, b)], fill=lite((150, 104, 66), 26)); d.rectangle([a, b + 9, c, b + 14], fill=KUPFER, outline=INK)
            for i, q in enumerate(S):
                if i % 3 == 1: d.ellipse([q - 4, b, q + 4, b + 6], fill=WEISS, outline=(150, 150, 150)); d.point((q, b + 3), fill=(110, 70, 40))
                hocker(d, q, b + 22)
        room.add(b + 30, draw)
    return item


def bruestung(unten):
    """Galeriebruestung um einen Luftraum: ringsum Tresen mit Messinghandlauf und Hockern (Blick nach unten), in der Mitte das Geschoss darunter.
    unten = Funktion -> Bild des unteren Geschosses mit demselben Ursprung (gebackene Ebene, deckungsgleich). Der Luftraum sind alle Felder ausser dem Ring."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        tief = unten().crop((a + T, b + T, c - T, e - T)).convert("RGB")
        tief = ImageEnhance.Brightness(ImageEnhance.Color(tief).enhance(0.8)).enhance(0.5)
        S = [(q, b + 9) for q in reihe(a + 4, c - 4, int(w * T / JE))] + [(q, e - 9) for q in reihe(a + 4, c - 4, int(w * T / JE))]
        S += [(q, v) for v in reihe(b + T, e - T, int((h - 2) * T / JE)) for q in (a + 9, c - 9)]
        for q, v in S: room.spot("sitz", q, v)
        room.spot("aussicht", (a + c) / 2, e - 4, "gastraum")

        def draw(d, im):
            room.shadow(a + 12, b + 14, c - 12, e - 8)
            im.paste(tief, (a + T, b + T))
            L, R_, O, U = a + T, c - T - 1, b + T, e - T - 1                              # Rand des Luftraums
            d.rectangle([L, O, R_, O + 12], fill=(60, 44, 34)); d.line([(L, O + 12), (R_, O + 12)], fill=(24, 20, 18), width=2)            # Deckenkante mit Balkenkoepfen
            for q in range(L + 6, R_ - 8, 20): d.rectangle([q, O + 3, q + 7, O + 12], fill=(110, 76, 48), outline=INK)
            d.rectangle([L, O, L + 4, U], fill=(36, 28, 24)); d.rectangle([R_ - 4, O, R_, U], fill=(48, 36, 30))
            ring = (150, 104, 66)
            for q0, v0, q1, v1 in ((a + 14, b + 14, c - 14, O - 1), (a + 14, U + 1, c - 14, e - 15), (a + 14, b + 14, L - 1, e - 15), (R_ + 1, b + 14, c - 14, e - 15)): d.rectangle([q0, v0, q1, v1], fill=ring)
            d.rectangle([a + 14, b + 14, c - 14, e - 15], outline=INK); d.line([(a + 16, b + 16), (c - 16, b + 16)], fill=lite(ring, 26))
            d.rectangle([a + 14, e - 15, c - 14, e - 11], fill=KUPFER, outline=INK)
            for q in range(L, R_ + 1, 12): d.line([(q, O - 9), (q, O)], fill=GUSS, width=2); d.line([(q, U - 9), (q, U)], fill=GUSS, width=2)               # Gelaender innen
            for v in range(O, U, 12): d.rectangle([L - 2, v, L + 1, v + 3], fill=GUSS); d.rectangle([R_ - 1, v, R_ + 2, v + 3], fill=GUSS)
            for v in (O - 10, U - 10): d.rectangle([L - 2, v, R_ + 2, v + 3], fill=MESSING, outline=INK)
            for q in (L - 2, R_ - 1): d.rectangle([q, O - 8, q + 3, U - 8], fill=MESSING, outline=INK)
            for i, (q, v) in enumerate(S): hocker(d, q, v - 3)
        room.add(e - 1, draw)
    return item


def rundbank(je=10):
    """Der Schornstein geht durch den Raum: gemauerter Rundschacht mit Kupferbaendern, ringsum eine gepolsterte Rundbank (Schacht auf der Deck-Ebene)"""
    def item(room, x, y, w, h):
        cx, cy = (x + w / 2) * T, (y + h / 2) * T; r = w * T / 2 - 3; ri = r - 17
        for i in range(je):
            t = (i + 0.5) * math.tau / je; room.spot("sitz", cx + math.cos(t) * (r - 8), cy + math.sin(t) * (r - 8))
        room.spot("geraet", cx, (y + h) * T - 2, "schornstein")

        def draw(d, im):
            room.shadow(cx - r, cy - r + 4, cx + r, cy + r + 4, 1)
            d.ellipse([cx - r, cy - r + 5, cx + r, cy + r + 5], fill=(60, 40, 28), outline=INK); d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(120, 52, 44), outline=INK)
            for i in range(je): t = i * math.tau / je; d.line([(cx + math.cos(t) * ri, cy + math.sin(t) * ri), (cx + math.cos(t) * (r - 1), cy + math.sin(t) * (r - 1))], fill=(84, 34, 30), width=2)
            d.arc([cx - r + 3, cy - r + 3, cx + r - 3, cy + r - 3], 190, 300, fill=(170, 88, 74), width=2)
            d.ellipse([cx - ri, cy - ri, cx + ri, cy + ri], fill=dark(BACKSTEIN, 0.7), outline=INK)
        room.add((y + h) * T - 2, draw)

        def schacht(d, im):
            Q = lambda col: col + (255,)
            hoch = 70
            for k, v in enumerate(range(int(cy) - hoch, int(cy) + int(ri), 7)):                        # Ziegelschichten bis auf die Rundung, links hell, rechts im Schatten
                halb = ri if v <= cy else math.sqrt(max(0, ri * ri - (v - cy) ** 2)); u = min(v + 6, cy + ri)
                for q in range(int(cx - ri) - (k % 2) * 6, int(cx + ri), 12):
                    l, r_ = max(q, cx - halb), min(q + 11, cx + halb)
                    if r_ - l < 1: continue
                    p = ((l + r_) / 2 - cx) / ri; d.rectangle([l, v, r_, u], fill=Q(lite(BACKSTEIN, 26) if p < -0.62 else BACKSTEIN if p < 0.3 else dark(BACKSTEIN, 0.82) if p < 0.66 else dark(BACKSTEIN, 0.62)))
                    d.line([(r_, v), (r_, u)], fill=Q(dark(BACKSTEIN, 0.5)))
                d.line([(cx - halb, v), (cx + halb, v)], fill=Q(dark(BACKSTEIN, 0.5)))
            for v in (cy - hoch + 14, cy - 12): d.rectangle([cx - ri - 2, v, cx + ri + 2, v + 6], fill=Q(KUPFER), outline=Q(INK)); d.line([(cx - ri, v + 1), (cx + ri, v + 1)], fill=Q(lite(KUPFER, 60)))
            d.line([(cx - ri, cy - hoch), (cx - ri, cy)], fill=Q(INK)); d.line([(cx + ri, cy - hoch), (cx + ri, cy)], fill=Q(INK)); d.arc([cx - ri, cy - ri, cx + ri, cy + ri], 0, 180, fill=Q(INK))
            d.ellipse([cx - ri, cy - hoch - ri * 0.55, cx + ri, cy - hoch + ri * 0.55], fill=Q(dark(BACKSTEIN, 0.55)), outline=Q(INK)); d.ellipse([cx - ri + 5, cy - hoch - ri * 0.55 + 4, cx + ri - 5, cy - hoch + ri * 0.55 - 4], fill=Q((20, 18, 18)))
            uhr_x = cx; d.ellipse([uhr_x - 8, cy - 40, uhr_x + 8, cy - 24], fill=Q(MESSING), outline=Q(INK)); d.ellipse([uhr_x - 6, cy - 38, uhr_x + 6, cy - 26], fill=Q((244, 238, 222))); d.line([(uhr_x, cy - 32), (uhr_x + 4, cy - 35)], fill=Q((150, 30, 24)))
        room.top(schacht)
    return item


# ====================== Bahnsteigkante und Technik des Launchtunnels ======================
def bahnsteigkante(room, L, x0, x1, bis, abstand=0.5, achse="y"):
    """Bahnsteig bis ans Gleis: Riffelblech zwischen der geglaetteten Mittellinie L [(px, py, hoehe)] (Abstand in Feldern) und der Reihe bis (Spalten x0 bis x1),
    jenseits der Kante Gleisgrube, laengs der Kante die gelbe Sicherheitslinie. achse "x": Gleis laeuft nach Sueden, x0 bis x1 sind Reihen, bis ist eine Spalte
    (Bahnsteig oestlich, das Gleisbett bleibt)."""
    dreh = (lambda q: (q[1], q[0])) if achse == "x" else (lambda q: q)
    kante = sorted((x, y + abstand * T) for x, y in (dreh(p[:2]) for p in L) if x0 * T <= x <= (x1 + 1) * T)
    kante = [(x0 * T, kante[0][1])] + kante + [((x1 + 1) * T - 1, kante[-1][1])]

    def flaeche(im, art, y):
        """Boden art zwischen der Kante und der Waagerechten y (Pixel)"""
        m = Image.new("L", im.size, 0); ImageDraw.Draw(m).polygon([dreh(q) for q in kante + [((x1 + 1) * T - 1, y), (x0 * T, y)]], fill=255)
        a = np.array(im.convert("RGB")); Y, X = np.mgrid[0:im.height, 0:im.width]
        inroom._floor(a, np.array(m) > 0, art, X, Y); im.paste(Image.fromarray(a), (0, 0), m)
    if achse == "y": room.add(-810, lambda d, im: flaeche(im, "grube", (bis - 2) * T))          # vor dem Gleis (-800): uebermalt angeschnittene Bahnsteigfelder

    def draw(d, im):
        flaeche(im, "riffel", bis * T - 1)
        d.line([dreh((x, y - 2)) for x, y in kante], fill=(20, 20, 22), width=4); d.line([dreh((x, y + 2)) for x, y in kante], fill=GELB, width=4)
        weg = 0.0
        for (xa, ya), (xb, yb) in zip(kante, kante[1:]):                       # schwarze Querstriche alle 8 Pixel
            n = math.hypot(xb - xa, yb - ya)
            if int((weg + n) / 8) % 2 and n: d.line([dreh((xa, ya + 2)), dreh((xb, yb + 2))], fill=GUSS, width=4)
            weg += n
    room.add(-790, draw)


def gleisgelaender(room, L, abstand, von=0.0, bis=1.0):
    """Gelaender laengs des Gleises (Grund-Ebene, nur Bild): Pfosten aus Gusseisen, Handlauf aus Messing. abstand in Feldern (positiv = rechts der Laufrichtung von L)"""
    n = len(L); K = []
    for i in range(int(n * von), int(n * bis)):
        x, y = L[i][:2]; x2, y2 = L[min(i + 1, n - 1)][:2]; x1, y1 = L[max(i - 1, 0)][:2]; q = math.hypot(x2 - x1, y2 - y1) or 1
        K.append((x - (y2 - y1) / q * abstand * T, y + (x2 - x1) / q * abstand * T))

    def draw(d, im):
        for x, y in K[::3]: d.line([(x, y - 11), (x, y)], fill=GUSS, width=2)
        d.line([(x, y - 5) for x, y in K], fill=GUSS); d.line([(x, y - 12) for x, y in K], fill=INK, width=4); d.line([(x, y - 12) for x, y in K], fill=MESSING, width=2)
    room.add(-780, draw)


def blitzlampen(room, L, abstand, je):
    """Blitzlampen auf Pfosten laengs des Gleises, gleichmaessig verteilt (die mitlaufenden Blitze des Launchs). Gibt ihre Fusspunkte [(px, py)] zurueck."""
    n = len(L); aus = []
    for k in range(je):
        i = int((k + 0.5) * n / je); x, y = L[i][:2]; x2, y2 = L[min(i + 1, n - 1)][:2]; x1, y1 = L[max(i - 1, 0)][:2]; q = math.hypot(x2 - x1, y2 - y1) or 1
        aus.append((x - (y2 - y1) / q * abstand * T, y + (x2 - x1) / q * abstand * T))

    def draw(d, im):
        for x, y in aus:
            d.rectangle([x - 2, y - 14, x + 1, y + 2], fill=GUSS, outline=INK); d.rectangle([x - 4, y - 27, x + 3, y - 14], fill=(214, 236, 255), outline=INK); glimmen(im, x, y - 20, 15, col=(190, 224, 255), a=90)
    room.add(-770, draw)
    return aus


def schutzwand():
    """Hitzeschutzwand aus vernieteten Eisenplatten (Wandschmuck, eine Reihe hoch): Pfosten je Feld, Lueftungsschlitze mit Glutschein, Warnstreifen am Fuss"""
    def deco(room, d, im, px, py, pw, ph):
        for q in range(int(px), int(px + pw), T):
            d.rectangle([q, py + 2, q + T - 1, py + ph - 3], fill=EISEN, outline=INK); nieten(d, q + 1, py + 2, q + T - 2, py + ph - 3, lite(EISEN, 44))
            for v in (py + 9, py + 13): d.rectangle([q + 9, v, q + 23, v + 1], fill=GLUT if (q // T) % 3 else (120, 60, 40))
            for u in range(q, q + T, 8): d.polygon([(u, py + ph - 3), (u + 4, py + ph - 3), (u + 8, py + ph - 8), (u + 4, py + ph - 8)], fill=GELB)
    return deco


def umrichter():
    """Umrichterschraenke des Launchs: Eisenblech mit Lueftungsschlitzen, Messuhr, Blitzwarnung, Leuchten (Front nach Sueden)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "umrichter")

        def draw(d, im):
            room.shadow(a, b + 8, c, e)
            for i in range(w):
                q = a + i * T
                box(d, q + 1, b + 26, q + 30, e, 34, lite(EISEN, 16), EISEN); nieten(d, q + 1, e - 34, q + 30, e, lite(EISEN, 40))
                uhr(d, q + 10, e - 27, 5, zeiger=N.hash2(q, int(b), 14)); d.point((q + 20, e - 29), fill=(90, 220, 110)); d.point((q + 24, e - 29), fill=GELB if i % 2 else GLUT)
                d.polygon([(q + 21, e - 25), (q + 16, e - 17), (q + 26, e - 17)], fill=GELB, outline=INK); d.line([(q + 21, e - 23), (q + 21, e - 19)], fill=INK)
                for v in range(int(e) - 13, int(e) - 2, 3): d.line([(q + 6, v), (q + 25, v)], fill=RUSS)
        room.add(e, draw); room.lamp((a + c) / 2, e + 6, 40, 0.6)
    return item


def kondensator():
    """Kondensatorbank: Kupferzylinder mit Isolatoren und Sammelschiene in einem Gestell, geladen (blaues Licht)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 2, (x + w) * T - 2, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "kondensator")

        def draw(d, im):
            room.shadow(a, b + 8, c, e); box(d, a, e - 6, c, e, 6, EISEN, GUSS)
            for q in range(int(a) + 3, int(c) - 11, 14):
                d.rounded_rectangle([q, b - 4, q + 11, e - 9], 4, fill=KUPFER, outline=INK); d.line([(q + 3, b), (q + 3, e - 12)], fill=lite(KUPFER, 60))
                for v in range(int(b) + 3, int(e) - 12, 6): d.line([(q + 1, v), (q + 10, v)], fill=dark(KUPFER, 0.6))
                d.rectangle([q + 4, b - 11, q + 7, b - 4], fill=WEISS, outline=INK)
            d.rectangle([a + 2, b - 14, c - 2, b - 11], fill=MESSING, outline=INK)
            for q in range(int(a) + 8, int(c) - 4, 28): d.ellipse([q - 2, b - 19, q + 3, b - 14], fill=(170, 220, 255), outline=INK)
            glimmen(im, (a + c) / 2, b - 12, (c - a) * 0.5, col=(120, 190, 255), a=60, ry=16)
        room.add(e, draw); room.lamp((a + c) / 2, b, 50, 0.7)
    return item


def kabeltrommel():
    """Kabeltrommel aus Holz mit Kupferkabel"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T; room.spot("geraet", a + 16, b + 18, "kabeltrommel")

        def draw(d, im):
            room.shadow(a + 4, b + 12, a + 28, b + 29, 1)
            d.ellipse([a + 3, b + 12, a + 29, b + 30], fill=(110, 76, 48), outline=INK); d.rectangle([a + 7, b + 8, a + 25, b + 22], fill=KUPFER, outline=INK)
            for v in range(b + 10, b + 21, 3): d.line([(a + 8, v), (a + 24, v)], fill=dark(KUPFER, 0.6))
            d.ellipse([a + 3, b - 1, a + 29, b + 15], fill=(150, 110, 70), outline=INK); d.ellipse([a + 12, b + 4, a + 20, b + 10], fill=(60, 40, 28), outline=INK); d.arc([a + 6, b + 1, a + 26, b + 13], 180, 300, fill=lite((150, 110, 70), 40))
        room.add(b + 30, draw)
    return item


def dampfleitung():
    """Steigleitungen laengs der Wand (Lauf nach Sueden): zwei Rohre mit Flanschen, Ventilraedern und einem Leck, aus dem Dampf steht"""
    def item(room, x, y, w, h):
        a, b, e = x * T, y * T, (y + h) * T; room.spot("geraet", a + 16, (b + e) / 2, "dampfventil")

        def draw(d, im):
            room.shadow(a + 4, b + 2, a + 26, e - 2)
            for q, col in ((a + 4, KUPFER), (a + 17, PATINA)):
                d.rectangle([q, b, q + 9, e], fill=col, outline=INK); d.line([(q + 2, b + 1), (q + 2, e - 1)], fill=lite(col, 60))
                for v in range(b + 8, e - 6, 30): d.rectangle([q - 2, v, q + 11, v + 4], fill=dark(col, 0.66), outline=INK)
            for v in range(b + 26, e - 8, 60): rad(d, a + 9, v, 6); uhr(d, a + 22, v - 2, 5, zeiger=0.8)
            for i, (ox, oy, r) in enumerate(((20, 40, 8), (28, 34, 11), (37, 26, 13), (44, 16, 10))): glimmen(im, a + ox, b + oy, r, col=(226, 232, 236), a=150 - i * 26, ry=max(3, r - 2))
        room.add(e - 2, draw)
    return item


def speisepumpe():
    """Kesselspeisepumpe: liegender Kolbenmotor mit Schwungrad, Kreuzkopf und Kupferrohr"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 12, (x + w) * T - 2, (y + h) * T - 4; room.spot("geraet", (a + c) / 2, e, "speisepumpe")

        def draw(d, im):
            room.shadow(a, (b + e) / 2, c, e + 2); box(d, a, e - 4, c, e, 6, EISEN, GUSS); m = (b + e) / 2 - 6
            d.rounded_rectangle([a + 4, m - 10, a + 36, m + 10], 6, fill=BACKSTEIN, outline=INK); d.rounded_rectangle([a + 6, m - 8, a + 34, m - 2], 4, fill=lite(BACKSTEIN, 40))
            for q in (a + 12, a + 20, a + 28): d.line([(q, m - 9), (q, m + 9)], fill=dark(BACKSTEIN, 0.6))
            d.rectangle([a + 36, m - 2, c - 34, m + 2], fill=STAHL, outline=INK); d.rectangle([a + 46, m - 5, a + 54, m + 5], fill=MESSING, outline=INK)
            q = c - 20; zahnrad(d, q, m, 17, EISEN, 1); d.ellipse([q - 17, m - 17, q + 17, m + 17], outline=MESSING, width=3)
            d.arc([q - 21, m - 21, q + 21, m + 21], 200, 260, fill=(230, 230, 230)); d.arc([q - 21, m - 21, q + 21, m + 21], 20, 80, fill=(230, 230, 230))
            d.rectangle([a + 16, b - 14, a + 24, m - 10], fill=KUPFER, outline=INK); rad(d, a + 20, b - 10, 5); uhr(d, a + 9, e - 14, 5, zeiger=0.6)
        room.add(e, draw)
    return item


# ====================== Lager ======================
def vorratsregal():
    """Lagerregal aus Winkeleisen mit drei Boeden: Brotkisten, Getraenkekaesten, Glaeser, Pakete mit Tueten"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T, (x + w) * T - 1, (y + h) * T - 2
        for i in range(w): room.spot("regal", (x + i + 0.5) * T, (y + 0.5) * T, "zusatzbestand")

        def draw(d, im):
            room.shadow(a, b + 6, c, e); o = b - 16
            d.rectangle([a, o, c, e], fill=(48, 42, 38), outline=INK)
            for r, v in enumerate((b - 1, b + 14, e)):
                for i, q in enumerate(range(int(a) + 3, int(c) - 9, 13)):
                    k = (i * 2 + r) % 4
                    if k == 0: d.rectangle([q, v - 10, q + 11, v - 3], fill=(170, 126, 80), outline=INK); d.ellipse([q + 1, v - 13, q + 6, v - 8], fill=(214, 156, 88), outline=(120, 80, 46)); d.ellipse([q + 5, v - 13, q + 10, v - 8], fill=(196, 136, 72), outline=(120, 80, 46))
                    elif k == 1:
                        d.rectangle([q, v - 8, q + 11, v - 3], fill=(60, 110, 150), outline=INK)
                        for u in (1, 4, 7): d.rectangle([q + u, v - 13, q + u + 2, v - 8], fill=[(110, 170, 90), (220, 150, 60), (200, 220, 230)][(i + u) % 3], outline=INK)
                    elif k == 2:
                        for u in (0, 6): d.rectangle([q + u, v - 11, q + u + 5, v - 3], fill=[(190, 60, 44), (236, 200, 90)][u // 6], outline=INK); d.rectangle([q + u, v - 13, q + u + 5, v - 11], fill=STAHL)
                    else: d.rectangle([q, v - 11, q + 11, v - 3], fill=(214, 180, 130), outline=INK); d.line([(q + 1, v - 7), (q + 10, v - 7)], fill=BACKSTEIN)
                d.rectangle([a, v - 3, c, v], fill=STAHL, outline=INK)
            for q in (a, c - 3): d.rectangle([q, o, q + 3, e], fill=EISEN, outline=INK)
        room.add(e, draw)
    return item


def aktionswagen():
    """Verkaufswagen fuer die Aktionen in den Warteschlangen: Bauchladen mit belegten Broten, Kupferkanne, Schirm, zwei Raeder"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T; room.spot("geraet", a + 16, b + 18, "aktionswagen")

        def draw(d, im):
            room.shadow(a + 3, b + 12, a + 29, b + 29)
            for q in (a + 8, a + 24): d.ellipse([q - 5, b + 19, q + 5, b + 29], fill=GUSS, outline=MESSING); d.point((q, b + 24), fill=MESSING)
            box(d, a + 3, b + 12, a + 29, b + 22, 10, (170, 126, 80), BACKSTEIN); d.line([(a + 5, b + 17), (a + 27, b + 17)], fill=MESSING)
            for q in (a + 6, a + 13): d.rectangle([q, b + 4, q + 5, b + 9], fill=(226, 190, 130), outline=INK); d.line([(q + 1, b + 7), (q + 4, b + 7)], fill=(190, 60, 44))
            d.rounded_rectangle([a + 20, b - 2, a + 27, b + 9], 2, fill=KUPFER, outline=INK); d.line([(a + 21, b), (a + 21, b + 7)], fill=lite(KUPFER, 60))
            d.line([(a + 16, b + 6), (a + 16, b - 12)], fill=HOLZ, width=2); d.polygon([(a + 1, b - 8), (a + 16, b - 19), (a + 31, b - 8)], fill=BACKSTEIN, outline=INK); d.polygon([(a + 11, b - 8), (a + 16, b - 19), (a + 21, b - 8)], fill=WEISS, outline=INK)
        room.add(b + 30, draw)
    return item


def kuehltruhe():
    """Kuehltruhe mit Glasdeckel: belegte Brote und Getraenke fuer den Zusatzbestand"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T + 2, (x + w) * T - 1, (y + h) * T - 2; room.spot("regal", (a + c) / 2, (b + e) / 2, "zusatzbestand")

        def draw(d, im):
            room.shadow(a, b, c, e); box(d, a, b + 12, c, e, 12, (226, 232, 236), (190, 200, 206)); d.rectangle([a + 3, b + 2, c - 3, e - 15], fill=(120, 176, 200), outline=INK)
            for i, q in enumerate(range(int(a) + 5, int(c) - 7, 8)): d.rectangle([q, b + 4, q + 5, e - 18], fill=[(226, 190, 130), (110, 170, 90), (236, 200, 90)][i % 3], outline=INK)
            d.line([(a + 5, b + 3), (a + 12, e - 17)], fill=(236, 246, 250)); d.rectangle([c - 9, e - 9, c - 4, e - 5], fill=(40, 60, 70), outline=INK)
        room.add(e, draw)
    return item


# ====================== Premium-Galerie, Kinderwarteraum, Boeden ======================
def modelltisch():
    """Schautisch mit dem Modell der Bahn: Lifthuegel, Sturz in den Schacht, Schleife, Halle aus Backstein, unter einer Glashaube"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 6, (x + w) * T - 2, (y + h) * T - 3; room.spot("geraet", (a + c) / 2, e, "bahnmodell")

        def draw(d, im):
            room.shadow(a, b + 6, c, e); box(d, a, b + 16, c, e, 16, (96, 124, 84), (84, 54, 36)); d.line([(a + 1, e - 6), (c - 1, e - 6)], fill=MESSING)
            u = e - 20; m = a + (c - a) * 0.36
            d.rectangle([a + 8, u - 18, a + 34, u - 2], fill=BACKSTEIN, outline=INK); d.polygon([(a + 6, u - 18), (a + 21, u - 26), (a + 36, u - 18)], fill=dark(BACKSTEIN, 0.7), outline=INK)
            for q in (a + 12, a + 20, a + 28): d.rectangle([q, u - 13, q + 3, u - 7], fill=HEISS)
            for q in (a + 26, a + 31): d.rectangle([q, u - 38, q + 3, u - 22], fill=dark(BACKSTEIN, 0.8), outline=INK)
            bahn = [(a + 34, u - 8), (m, u - 14), (m + 18, u - 40), (m + 26, u - 42), (m + 30, u - 38), (m + 32, u - 6), (m + 42, u - 4), (m + 52, u - 22), (m + 46, u - 34), (m + 38, u - 26), (m + 50, u - 6), (c - 14, u - 14), (c - 8, u - 6), (c - 22, u), (a + 40, u)]
            for q in (m + 10, m + 20, m + 31, m + 52, c - 14): d.line([(q, u + 1), (q, u - 26 if q < m + 32 else u - 14)], fill=(150, 66, 50))
            L = A.glatt([(p, q, 0) for p, q in bahn], 4); d.line([(p, q) for p, q, _ in L], fill=INK, width=4); d.line([(p, q) for p, q, _ in L], fill=MESSING, width=2)
            d.ellipse([m + 26, u - 5, m + 38, u + 1], fill=(30, 26, 26), outline=INK)
            for q in range(int(a) + 44, int(c) - 8, 17): d.ellipse([q, u + 2, q + 5, u + 6], fill=(60, 110, 60), outline=INK)
            d.rectangle([a + 1, b - 34, c - 1, e - 16], outline=(196, 224, 234)); d.line([(a + 6, b - 30), (a + 18, b + 2)], fill=(226, 242, 248)); d.line([(a + 10, b - 30), (a + 20, b - 4)], fill=(226, 242, 248))
        room.add(e, draw); room.lamp((a + c) / 2, e, 70, 0.8)
    return item


def schalter_quer(was="info", personal="w"):
    """Schalter als Trennung zwischen zwei Raeumen (Lauf nach Sueden, je Feld ein Platz): Personal auf der Seite `personal` (w oder e), Gaeste gegenueber.
    Messinggitter auf der Laengsachse, je Platz Klingel und Block"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 3, y * T, (x + w) * T - 3, (y + h) * T - 2; s = -1 if personal == "w" else 1
        for j in range(h): room.spot("theke", (x + 0.5 - s) * T, (y + j + 0.5) * T, was); room.spot("personal", (x + 0.5 + s) * T, (y + j + 0.5) * T, was)

        def draw(d, im):
            room.shadow(a, b, c, e); box(d, a, b + 12, c, e, 14, (150, 106, 68), BACKSTEIN); d.line([(a + 1, e - 7), (c - 1, e - 7)], fill=MESSING)
            for j in range(h):
                v = b + j * T + 6; g = c - 11 if s < 0 else a + 3; i = a + 3 if s < 0 else c - 11
                d.ellipse([g, v + 2, g + 7, v + 8], fill=MESSING, outline=INK); d.rectangle([i, v, i + 8, v + 8], fill=(236, 226, 200), outline=INK); d.line([(i + 2, v + 3), (i + 6, v + 3)], fill=BACKSTEIN)
            m = (a + c) / 2
            for v in range(int(b) + 4, int(e) - 18, 16): d.rectangle([m - 1, v, m + 1, v + 10], fill=MESSING, outline=INK)
            d.rectangle([m - 2, b + 1, m + 1, e - 20], fill=MESSING, outline=INK)
        room.add(e, draw)
        for j in range(h): room.lamp(x * T + 16, (y + j + 0.5) * T, 44, 0.6)
    return item


def durchlass(bild="schwing", art="durchlass", name=""):
    """Tuerblatt oder Pforte in einem begehbaren Feld (Legende mit walk=True), Durchgang nach Norden und Sueden (schwing, hilfe) oder Osten und Westen
    (pforte, lager): schwing = Schwingtuer mit Bullaugen, hilfe = weisse Tuer mit gruenem Kreuz, pforte = bunte Kindersicherung, lager = Schiebetuer aus Brettern"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T; room.spot(art, a + 16, b + 16, name)

        def draw(d, im):
            if bild in ("schwing", "hilfe"):
                col = (84, 54, 36) if bild == "schwing" else (236, 240, 236)
                d.rectangle([a, b, a + 31, b + 31], fill=(150, 124, 86) if bild == "schwing" else (182, 198, 188))
                for q in (a, a + 28): d.rectangle([q, b - 2, q + 3, b + 31], fill=GUSS, outline=INK)
                for q in (a + 4, a + 17):                                      # zwei Fluegel, halb offen
                    d.rectangle([q, b + 2, q + 10, b + 20], fill=col, outline=INK)
                    if bild == "schwing": d.ellipse([q + 2, b + 5, q + 8, b + 11], fill=(255, 206, 120), outline=MESSING); d.rectangle([q + 1, b + 15, q + 9, b + 18], fill=MESSING)
                    else: d.rectangle([q + 4, b + 6, q + 6, b + 14], fill=(40, 150, 90)); d.rectangle([q + 1, b + 9, q + 9, b + 11], fill=(40, 150, 90))
            elif bild == "pforte":
                for i, v in enumerate(range(b + 1, b + 30, 6)): d.rectangle([a + 13, v, a + 18, v + 5], fill=[P.RED, P.BLUE, P.YELLOW, (96, 196, 130), P.ORANGE][i % 5], outline=INK)
                for v in (b - 3, b + 28): d.rectangle([a + 11, v, a + 20, v + 5], fill=HOLZ, outline=INK)
            else:
                d.rectangle([a, b, a + 31, b + 31], fill=(120, 124, 128)); d.line([(a, b + 1), (a + 31, b + 1)], fill=STAHL, width=2); d.line([(a, b + 30), (a + 31, b + 30)], fill=STAHL, width=2)
                d.rectangle([a + 11, b - 6, a + 19, b + 13], fill=(150, 110, 70), outline=INK)
                for v in (b - 1, b + 5, b + 11): d.line([(a + 12, v), (a + 18, v)], fill=(96, 62, 40))
        room.add(b - 300, draw)
    return item


def intarsie(kind="zahnrad"):
    """Einlegearbeit im Boden (begehbar): Zahnrad mit Windrose aus Messing, oder laeufer = roter Laeufer mit Messingstangen (Weg der Premium-Gaeste)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T; cx, cy = (a + c) / 2, (b + e) / 2; r = min(w, h) * T / 2 - 6

        def draw(d, im):
            if kind == "laeufer":
                o = (4, 0) if h > w else (0, 4)
                d.rectangle([a + o[0], b + o[1], c - o[0] - 1, e - o[1] - 1], fill=(126, 40, 40), outline=(84, 26, 28)); d.rectangle([a + o[0] + 3, b + o[1] + 3, c - o[0] - 4, e - o[1] - 4], outline=MESSING)
                return
            for i in range(24):
                t = i * math.tau / 24; d.polygon([(cx + math.cos(t + u) * (r + v), cy + math.sin(t + u) * (r + v)) for u, v in ((-0.07, 0), (-0.05, 5), (0.05, 5), (0.07, 0))], fill=MESSING)
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=MESSING, width=4); d.ellipse([cx - r * 0.62, cy - r * 0.62, cx + r * 0.62, cy + r * 0.62], fill=(70, 58, 52), outline=MESSING)
            for i in range(8):
                t = i * math.tau / 8; l = r * (0.86 if i % 2 == 0 else 0.5)
                d.polygon([(cx + math.cos(t) * l, cy + math.sin(t) * l), (cx + math.cos(t + 0.5) * r * 0.16, cy + math.sin(t + 0.5) * r * 0.16), (cx + math.cos(t - 0.5) * r * 0.16, cy + math.sin(t - 0.5) * r * 0.16)], fill=KUPFER if i % 2 == 0 else PATINA, outline=(60, 40, 30))
            d.ellipse([cx - 5, cy - 5, cx + 5, cy + 5], fill=MESSING, outline=(60, 40, 30))
        room.add(b - 450, draw)
    return item
