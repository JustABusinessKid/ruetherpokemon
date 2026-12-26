"""Innenraeume des Pakets altstadt: Kathedrale (stadt-kathedrale) und Museum im Bollwerk (stadt-museum). BEIDE ERFUNDEN: Es gibt
weder Rundgang noch Plan; echt ist nur, dass oben in Dalt Vila eine Kathedrale mit Glockenturm steht und dass in den Bollwerken
Ausstellungen sind. Schiff, Kapellen, Sakristei, Turmaufgang, Glockenstube, Ruestungen, Kanonenmodell, Laden und Kasematte sind ausgedacht.
Bauen:  python tools/ibiza/zusatz.py raum tools/altstadt/raeume.py stadt-kathedrale
        python tools/ibiza/zusatz.py raum tools/altstadt/raeume.py stadt-museum
1 Feld = 1,25 m. Der Ausgang fuehrt zurueck an die Tuer auf der Karte stadt (enter 'back')."""
import math
import pal as P
from inroom import Room, Plan, T, dark, lite
import infurn as F, infurn2 as G

INK = P.INK
GOLD, GOLD2 = (226, 184, 84), (170, 126, 46)
STEIN, STEIN2 = (206, 196, 176), (150, 140, 122)
EISEN, EISEN2 = (176, 184, 194), (104, 112, 124)


# ---------- Wandschmuck ----------
def glasfenster(farben=((196, 60, 60), (60, 110, 190), (236, 190, 70), (70, 150, 96))):
    """Buntes Spitzbogenfenster ueber die ganze Wandflaeche"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 6, py + 6, px + pw - 6, py + ph - 14
        d.rectangle([a, b + 8, c, e], fill=(40, 36, 44), outline=INK); d.pieslice([a, b - 6, c, b + 22], 180, 360, fill=(40, 36, 44), outline=INK)
        n = 0
        for v in range(b + 10, e - 2, 7):
            for u in range(a + 2, c - 3, 6):
                d.rectangle([u, v, u + 4, v + 5], fill=farben[(n + (v // 7)) % len(farben)]); n += 1
        d.ellipse([(a + c) / 2 - 5, b - 1, (a + c) / 2 + 5, b + 9], fill=farben[2], outline=(40, 36, 44))
        d.line([((a + c) / 2, b + 8), ((a + c) / 2, e)], fill=(40, 36, 44), width=2)
        room.lamp((a + c) / 2, e + 40, 60, 0.7)
    return deco


def retabel():
    """Goldenes Altarbild ueber drei Felder"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 2, px + pw - 3, py + ph - 10
        d.rectangle([a, b, c, e], fill=GOLD2, outline=INK)
        k = (c - a) / 5
        for i in range(5):
            u = a + i * k
            d.rectangle([u + 2, b + 10, u + k - 2, e - 3], fill=GOLD, outline=dark(GOLD2, 0.8)); d.pieslice([u + 2, b + 2, u + k - 2, b + 20], 180, 360, fill=GOLD, outline=dark(GOLD2, 0.8))
            d.ellipse([u + k / 2 - 3, b + 14, u + k / 2 + 3, b + 20], fill=(236, 200, 170)); d.rectangle([u + k / 2 - 3, b + 20, u + k / 2 + 3, e - 8], fill=((150, 50, 50), (50, 80, 150), (236, 236, 226), (60, 120, 80), (120, 60, 120))[i])
        d.line([(a + 2, b + 2), (c - 2, b + 2)], fill=lite(GOLD, 30))
    return deco


def tafel(farbe=(236, 226, 200)):
    """Schautafel mit Text und Zeichnung"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 4, py + 10, px + pw - 4, py + ph - 20
        d.rectangle([a, b, c, e], fill=farbe, outline=INK); d.rectangle([a + 3, b + 3, a + 16, b + 14], fill=(170, 190, 200), outline=(110, 110, 110))
        d.polygon([(a + 5, b + 12), (a + 9, b + 6), (a + 14, b + 12)], fill=(150, 130, 100))
        for v in range(b + 5, e - 3, 4): d.line([(a + 20, v), (c - 4 - (v * 7 % 9), v)], fill=(90, 84, 76))
        for v in range(b + 18, e - 3, 4): d.line([(a + 4, v), (a + 16, v)], fill=(90, 84, 76))
    return deco


def schiessscharte():
    """Schmale Oeffnung in der Bollwerksmauer, dahinter Himmel"""
    def deco(room, d, im, px, py, pw, ph):
        m = px + pw / 2
        d.polygon([(m - 9, py + 10), (m + 9, py + 10), (m + 4, py + ph - 18), (m - 4, py + ph - 18)], fill=(96, 84, 68), outline=INK)
        d.rectangle([m - 3, py + 14, m + 3, py + ph - 22], fill=(150, 200, 236)); d.line([(m - 3, py + ph - 30), (m + 3, py + ph - 30)], fill=(70, 130, 190))
    return deco


def schallloch():
    """Offenes Bogenfenster der Glockenstube: Himmel, Meer, Daecher"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 5, py + 8, px + pw - 5, py + ph - 10
        d.rectangle([a, b + 10, c, e], fill=(150, 204, 240)); d.pieslice([a, b - 6, c, b + 26], 180, 360, fill=(150, 204, 240))
        d.rectangle([a, e - 20, c, e - 8], fill=(60, 130, 196)); d.rectangle([a, e - 8, c, e], fill=(236, 226, 204))
        for u in range(int(a) + 3, int(c) - 6, 9): d.rectangle([u, e - 10, u + 6, e - 3], fill=(250, 248, 240), outline=(170, 160, 140))
        d.arc([a, b - 6, c, b + 26], 180, 360, fill=INK); d.line([(a, b + 10), (a, e)], fill=INK); d.line([(c, b + 10), (c, e)], fill=INK)
        for v in range(int(b) + 14, int(e), 9): d.line([(a + 1, v), (c - 1, v)], fill=(120, 96, 70))      # Lamellen
    return deco


# ---------- Stuecke ----------
def altar():
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 4, (x + w) * T, (y + h) * T - 2
        room.spot("altar", (a + c) / 2, e + 20)

        def draw(d, im):
            room.shadow(a, b + 8, c, e + 2)
            F.box(d, a + 2, b + 8, c - 2, e, 16, (250, 248, 240), (226, 220, 204))
            d.rectangle([a + 2, e - 16, c - 2, e - 12], fill=(170, 40, 46)); d.rectangle([(a + c) / 2 - 8, e - 12, (a + c) / 2 + 8, e], fill=GOLD, outline=GOLD2)
            for u in (a + 12, c - 12):
                d.rectangle([u - 2, b - 16, u + 2, b - 4], fill=(250, 246, 230), outline=(190, 180, 150)); d.ellipse([u - 2, b - 21, u + 2, b - 15], fill=(255, 200, 70))
            m = (a + c) / 2
            d.rectangle([m - 1, b - 22, m + 1, b - 6], fill=GOLD, outline=GOLD2); d.rectangle([m - 5, b - 18, m + 5, b - 16], fill=GOLD, outline=GOLD2)
        room.add(e, draw); room.lamp((a + c) / 2, b - 6, 90, 0.9)
    return item


def kerzen():
    """Opferkerzen auf einem Eisengestell"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 3, y * T + 6, (x + w) * T - 3, (y + h) * T - 3
        room.spot("kerze", (a + c) / 2, (b + e) / 2)

        def draw(d, im):
            room.shadow(a, e - 8, c, e)
            d.rectangle([a + 2, b + 6, c - 2, e - 2], outline=(40, 40, 46), width=2); d.rectangle([a, b + 4, c, b + 8], fill=(60, 60, 66), outline=INK)
            for i, u in enumerate(range(int(a) + 3, int(c) - 1, 5)):
                hh = 5 + (i * 3 + x) % 5
                d.rectangle([u, b + 4 - hh, u + 2, b + 4], fill=(250, 244, 224))
                if (i + y) % 4: d.ellipse([u - 1, b - hh - 1, u + 3, b + 5 - hh], fill=(255, 196, 60)); d.point((u + 1, b + 1 - hh), fill=(255, 250, 220))
        room.add(e, draw); room.lamp((a + c) / 2, b, 54, 1.0)
    return item


def heiliger(kleid=(60, 90, 150)):
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot("statue", m, (b + e) / 2)

        def draw(d, im):
            room.shadow(m - 9, e - 10, m + 9, e - 3)
            d.rectangle([m - 9, e - 14, m + 9, e - 3], fill=STEIN, outline=INK); d.line([(m - 8, e - 12), (m + 8, e - 12)], fill=lite(STEIN, 20))
            d.polygon([(m - 7, e - 14), (m + 7, e - 14), (m + 4, b - 6), (m - 4, b - 6)], fill=kleid, outline=INK)
            d.ellipse([m - 4, b - 15, m + 4, b - 6], fill=(236, 204, 176), outline=INK); d.arc([m - 7, b - 20, m + 7, b - 8], 200, 340, fill=GOLD, width=2)
            d.line([(m - 5, b + 2), (m + 5, b + 6)], fill=lite(kleid, 40))
        room.add(e - 3, draw)
    return item


def beichtstuhl():
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 2, (y + h) * T - 3
        room.spot("beichtstuhl", (a + c) / 2, e + 12)

        def draw(d, im):
            room.shadow(a, b + 6, c, e + 2)
            d.rectangle([a, b - 18, c, e], fill=(92, 60, 40), outline=INK); d.rectangle([a + 3, b - 14, c - 3, b - 8], fill=(120, 80, 54))
            m = (a + c) / 2
            for u0, u1 in ((a + 4, m - 3), (m + 3, c - 4)):
                d.rectangle([u0, b - 4, u1, e - 2], fill=(60, 30, 50), outline=(40, 26, 18))
                for v in range(int(b), int(e) - 3, 4): d.line([(u0 + 1, v), (u1 - 1, v)], fill=(96, 50, 80))
            d.rectangle([m - 1, b - 24, m + 1, b - 16], fill=GOLD); d.rectangle([m - 4, b - 22, m + 4, b - 20], fill=GOLD)
        room.add(e, draw)
    return item


def becken(art="weihwasser"):
    """Weihwasserbecken oder Opferstock auf einem Steinfuss"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot(art, m, (b + e) / 2)

        def draw(d, im):
            room.shadow(m - 8, e - 9, m + 8, e - 3, 1)
            if art == "weihwasser":
                d.rectangle([m - 3, b + 8, m + 3, e - 4], fill=STEIN, outline=INK); d.ellipse([m - 10, b - 2, m + 10, b + 12], fill=STEIN, outline=INK); d.ellipse([m - 7, b + 1, m + 7, b + 9], fill=(120, 190, 226), outline=STEIN2)
                d.line([(m - 4, b + 4), (m + 2, b + 4)], fill=(226, 244, 252))
            else:
                d.rectangle([m - 7, b - 4, m + 7, e - 4], fill=(104, 70, 46), outline=INK); d.rectangle([m - 4, b, m + 4, b + 2], fill=(20, 20, 24)); d.rectangle([m - 6, b + 8, m + 6, b + 16], fill=(236, 226, 196), outline=(120, 100, 70))
                d.line([(m - 4, b + 11), (m + 4, b + 11)], fill=(90, 80, 60)); d.line([(m - 4, b + 13), (m + 2, b + 13)], fill=(90, 80, 60)); d.rectangle([m - 2, e - 12, m + 2, e - 8], fill=GOLD, outline=GOLD2)
        room.add(e - 3, draw)
    return item


def glocke():
    """Grosse Bronzeglocke im Holzjoch, mit Seil (2 x 2 Felder)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot("glocke", m, e + 12)

        def draw(d, im):
            room.shadow(a + 6, e - 16, c - 6, e - 2, 1)
            for u in (a + 3, c - 9): d.rectangle([u, b - 20, u + 6, e - 3], fill=(120, 84, 54), outline=INK)
            d.rectangle([a + 1, b - 26, c - 1, b - 18], fill=(140, 100, 64), outline=INK)
            br = (176, 130, 60)
            d.polygon([(m - 10, b - 16), (m + 10, b - 16), (m + 20, e - 16), (m + 23, e - 8), (m - 23, e - 8), (m - 20, e - 16)], fill=br, outline=INK)
            d.line([(m - 8, b - 12), (m - 16, e - 18)], fill=lite(br, 50), width=2); d.line([(m - 22, e - 12), (m + 22, e - 12)], fill=dark(br, 0.7), width=2)
            d.ellipse([m - 4, e - 10, m + 4, e - 2], fill=(70, 60, 50), outline=INK)
            d.line([(c - 4, b - 20), (c - 4, e + 6)], fill=(226, 206, 160), width=2); d.ellipse([c - 7, e + 4, c - 1, e + 10], fill=(226, 206, 160), outline=(150, 130, 90))
        room.add(e, draw)
    return item


def ruestung(farbe=EISEN):
    """Ritterruestung auf einem Sockel, mit Absperrkordel"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot("ruestung", m, (b + e) / 2)

        def draw(d, im):
            room.shadow(m - 10, e - 9, m + 10, e - 2)
            d.rectangle([m - 11, e - 10, m + 11, e - 2], fill=(120, 40, 46), outline=INK)
            d.rectangle([m - 6, b + 4, m - 1, e - 10], fill=farbe, outline=INK); d.rectangle([m + 1, b + 4, m + 6, e - 10], fill=farbe, outline=INK)
            d.polygon([(m - 9, b - 12), (m + 9, b - 12), (m + 7, b + 6), (m - 7, b + 6)], fill=farbe, outline=INK); d.line([(m, b - 11), (m, b + 5)], fill=dark(farbe, 0.7))
            d.rectangle([m - 13, b - 11, m - 9, b + 4], fill=dark(farbe, 0.85), outline=INK); d.rectangle([m + 9, b - 11, m + 13, b + 4], fill=dark(farbe, 0.85), outline=INK)
            d.ellipse([m - 6, b - 25, m + 6, b - 11], fill=farbe, outline=INK); d.rectangle([m - 4, b - 19, m + 4, b - 17], fill=(30, 30, 36)); d.line([(m, b - 25), (m, b - 19)], fill=dark(farbe, 0.7))
            d.polygon([(m - 1, b - 25), (m + 1, b - 25), (m + 5, b - 32), (m, b - 28)], fill=(190, 50, 50), outline=INK)
            d.line([(m - 5, b - 22), (m - 2, b - 24)], fill=lite(farbe, 50))
            d.line([(m + 14, b - 28), (m + 14, e - 10)], fill=(120, 90, 60), width=2); d.polygon([(m + 12, b - 28), (m + 16, b - 28), (m + 14, b - 36)], fill=farbe, outline=INK)
        room.add(e - 2, draw)
    return item


def kanone(modell=True):
    """Kanone auf Lafette: als Modell auf einem Tisch (3 x 2) oder echt auf dem Boden"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("modell" if modell else "kanone", (a + c) / 2, e + 12)

        def draw(d, im):
            room.shadow(a + 2, b + 10, c - 2, e)
            v = (b + e) / 2
            if modell:
                F.box(d, a + 2, b + 8, c - 2, e - 2, 12, (214, 190, 150), (170, 140, 100)); v -= 12
                d.rectangle([a + 6, b - 2, c - 6, b + 2], fill=(236, 230, 214), outline=(150, 140, 120))
            d.polygon([(a + 14, v + 4), (c - 30, v + 4), (c - 22, v + 14), (a + 10, v + 14)], fill=(130, 90, 56), outline=INK)
            for u in (a + 22, c - 36): d.ellipse([u - 9, v + 4, u + 9, v + 22], fill=(96, 66, 42), outline=INK); d.ellipse([u - 3, v + 10, u + 3, v + 16], fill=(60, 44, 30))
            d.polygon([(a + 12, v - 6), (c - 10, v - 3), (c - 10, v + 5), (a + 12, v + 8)], fill=(74, 96, 84), outline=INK); d.rectangle([c - 12, v - 5, c - 6, v + 7], fill=(60, 80, 70), outline=INK)
            d.line([(a + 16, v - 3), (c - 14, v - 1)], fill=(130, 160, 140)); d.ellipse([a + 6, v - 4, a + 16, v + 6], fill=(74, 96, 84), outline=INK)
        room.add(e, draw)
    return item


def kugeln():
    def item(room, x, y, w, h):
        a, b, e = x * T, y * T, (y + h) * T
        m = a + T / 2

        def draw(d, im):
            room.shadow(m - 12, e - 10, m + 12, e - 2, 1)
            for u, v in ((-8, -6), (0, -6), (8, -6), (-4, -13), (4, -13), (0, -20)):
                d.ellipse([m + u - 5, e + v - 5, m + u + 5, e + v + 5], fill=(60, 62, 70), outline=INK); d.point((m + u - 2, e + v - 2), fill=(150, 154, 164))
        room.add(e - 2, draw)
    return item


def fass():
    def item(room, x, y, w, h):
        a, b, e = x * T, y * T, (y + h) * T
        m = a + T / 2

        def draw(d, im):
            room.shadow(m - 10, e - 9, m + 10, e - 2, 1)
            d.rectangle([m - 9, b - 6, m + 9, e - 4], fill=(136, 96, 60), outline=INK); d.ellipse([m - 9, b - 11, m + 9, b - 1], fill=(160, 116, 74), outline=INK)
            for v in (b + 2, e - 10): d.line([(m - 9, v), (m + 9, v)], fill=(60, 62, 70), width=2)
            for u in (m - 4, m + 3): d.line([(u, b - 2), (u, e - 5)], fill=(104, 72, 44))
        room.add(e - 3, draw)
    return item


# ---------- Kathedrale ----------
def kathedrale():
    """AUSGEDACHT. Dreischiffig gemeint, gebaut als Schiff mit drei Seitenkapellen im Westen, Sakristei und Turmaufgang im Osten; ueber die
    Treppe geht es in die Glockenstube (derselbe Plan, rechts). Plaetze fuer Kuester, Messdiener, Pfarrer, Turmkasse und das Brautpaar."""
    p = Plan(40, 29, " ")
    p.r(27, 0, 39, 28, " ")                                  # rechts steht nur der Turm
    p.r(0, 0, 26, 28, "#").r(1, 3, 25, 27, ".")
    p.t(8, 1, "F·F").t(12, 1, "YYY").t(16, 1, "F·F").t(22, 1, "F·F")
    # Westen: Mauerblock, drei Kapellen, Ecke am Eingang
    p.r(1, 3, 6, 7, "#").r(1, 8, 5, 24, ",").r(6, 8, 6, 27, "#").r(1, 13, 5, 13, "#").r(1, 19, 5, 19, "#").r(1, 25, 6, 27, "#")
    for y in (10, 11, 16, 17, 22, 23): p.t(6, y, ",")
    p.t(3, 8, "S").t(1, 10, "k").t(2, 12, "hh")
    p.r(1, 14, 2, 15, "B").t(4, 14, "k").t(4, 17, "h")
    p.t(3, 20, "Z").t(1, 22, "k").t(4, 23, "v")
    # Osten: Sakristei, Turmaufgang
    p.r(20, 3, 20, 27, "#").r(21, 3, 25, 9, ";").r(21, 10, 25, 10, "#").r(21, 26, 25, 27, "#")
    for y in (6, 7): p.t(20, y, ";")
    for y in (22, 23): p.t(20, y, ".")
    p.t(22, 3, "W").t(24, 4, "tt").t(22, 8, "i")
    p.r(23, 11, 25, 18, "^").t(21, 20, "dd")
    # Chor
    p.t(12, 4, "AAA").t(9, 5, "K").t(16, 4, "ccc").t(8, 3, "k")
    # Schiff: Teppich im Mittelgang, Baenke, Saeulen, Weihwasser und Opferstock am Eingang
    p.r(12, 6, 14, 25, "r")
    for y in range(9, 25, 2): p.t(8, y, "bbbb").t(15, y, "bbbb")
    for y in (9, 15, 21): p.t(7, y, "s").t(19, y, "s")
    p.t(9, 26, "w").t(17, 26, "o").t(10, 7, "1").t(3, 9, "2").t(22, 5, "3").t(21, 14, "4")
    # Turm: Durchgang, Treppe, Glockenstube mit offenen Schallloechern
    p.r(27, 11, 29, 14, "#").r(26, 12, 30, 13, "^")
    p.r(30, 6, 39, 19, "#").r(31, 9, 38, 18, ":").t(30, 12, "^").t(30, 13, "^")
    p.t(31, 7, "LL").t(34, 7, "LL").t(37, 7, "LL")
    p.r(34, 12, 35, 13, "G").t(33, 16, "5")
    p.exit(13)
    r = Room("Kathedrale", str(p), floor="greymarble", wall="stonetile", light=0.86,
        floors={"r": "carpet", ",": "travertine", ";": "oak", "^": "stairs", ":": "greywood"},
        walls={"F": dict(deco=glasfenster()), "Y": dict(deco=retabel()), "L": dict(deco=schallloch(), split=2)},
        legend={"A": dict(item=altar()), "k": dict(item=kerzen()), "S": dict(item=heiliger((60, 90, 150))), "Z": dict(item=heiliger((150, 60, 60))), "B": dict(item=beichtstuhl()),
                "b": dict(item=G.bench((150, 104, 66)), floor="greymarble"), "h": dict(item=G.bench((120, 84, 54))), "c": dict(item=G.bench((104, 70, 46))), "s": dict(item=F.column(STEIN, "stone"), floor="greymarble"),
                "K": dict(item=G.stand("lectern")), "w": dict(item=becken("weihwasser")), "o": dict(item=becken("opferstock")), "v": dict(item=G.piece("showcase")),
                "W": dict(item=G.roomitem("wardrobe")), "t": dict(item=F.counter("wood", (214, 190, 150), ["bottles", "papers"], hgt=13)), "i": dict(item=G.roomitem("desk")),
                "d": dict(item=F.counter("wood", (226, 214, 190), ["register", "papers"], staff=1, role="turmkasse", hgt=13)), "G": dict(item=glocke())},
        labels={"1": "Schiff", "2": "Seitenkapellen", "3": "Sakristei", "4": "Turmaufgang", "5": "Glockenstube"})
    r.zone("chor", "Kathedrale · Chor", "kirche", (7, 3, 19, 6), "still", "altar")
    r.zone("schiff", "Kathedrale · Schiff", "kirche", (7, 7, 19, 27), "still")
    for i, y in enumerate((8, 14, 20)): r.zone(f"kapelle-{i + 1}", f"Kathedrale · {('Kapelle der Fischer', 'Beichtkapelle', 'Kapelle der Reliquie')[i]}", "kapelle", (1, y, 5, y + 4), "still", "kapelle")
    r.zone("sakristei", "Kathedrale · Sakristei", "sakristei", (21, 3, 25, 9), "nur-kuester")
    r.zone("turmaufgang", "Kathedrale · Turmaufgang", "treppe", (21, 11, 29, 25), "turm")
    r.zone("turm", "Kathedrale · Glockenstube", "turm", (30, 9, 38, 18), "turm", "aussicht")
    for x, y, rolle in ((11.5, 25.5, "kuester"), (15.5, 5.5, "messdiener"), (23.5, 6.5, "pfarrer"), (10.5, 5.6, "pfarrer-altar"), (36.5, 16.5, "turm")): r.spot("personal", x * T, y * T, rolle)
    for x in (12.5, 14.5): r.spot("braut", x * T, 6.5 * T)
    for x, y, wohin in ((32.5, 9.5, "hafen"), (35.5, 9.5, "meer"), (37.5, 9.5, "burg"), (37.5, 17.5, "westen")): r.spot("aussicht", x * T, y * T, wohin)
    r.spot("seil", 36.5 * T, 13.5 * T)
    return r


# ---------- Museum ----------
def museum():
    """AUSGEDACHT. Gewoelbe im Baluard de Sant Jaume: Kasse, Saal der Ruestungen, Saal der Kanonen mit dem Modell, Museumsladen, dahinter
    eine Kasematte mit einer vergitterten Luke nach draussen (der dumme Weg hinein). Plaetze fuer zwei Waerter, Kasse und Laden."""
    p = Plan(32, 22)
    p.north(0, 31, 0).t(2, 1, "II·I·II").t(13, 1, "I·OO·I").t(22, 1, "O··O··O")
    # Waende zwischen den Saelen
    p.r(11, 3, 11, 20, "#").r(20, 3, 20, 20, "#").r(12, 13, 19, 14, "#").r(21, 10, 30, 11, "#")
    for x, y in ((11, 7), (11, 8), (11, 17), (11, 18), (15, 13), (16, 13), (15, 14), (16, 14), (20, 17), (20, 18)): p.t(x, y, ".")
    p.t(20, 6, ";").t(20, 7, ";").r(21, 3, 30, 9, ";").r(21, 12, 30, 20, ",")
    # Saal der Ruestungen
    for x in (2, 4, 6, 8): p.t(x, 4, "R")
    p.t(1, 9, "Q").t(1, 13, "Q").t(5, 10, "v").t(7, 10, "v").t(5, 15, "bb").t(9, 19, "v").t(4, 7, "1")
    # Saal der Kanonen
    p.r(14, 6, 16, 7, "M").t(12, 3, "u").t(19, 3, "u").t(13, 11, "CCC").t(18, 9, "v").t(16, 4, "2")
    # Kasse
    p.t(17, 16, "dd").t(12, 19, "j").t(13, 17, "3")
    # Laden
    p.t(23, 14, "gg").t(27, 14, "gg").t(27, 18, "kkk").t(22, 19, "q").t(30, 13, "m").t(23, 17, "nn").t(25, 16, "4")
    # Kasematte
    p.t(22, 4, "ff").t(28, 8, "f").t(30, 5, "y").t(29, 3, "y").t(25, 6, "5")
    p.exit(15)
    r = Room("Museum im Bollwerk", str(p), floor="stone", wall="stonewall", light=0.92,
        floors={";": "slate", ",": "wood"},
        walls={"I": dict(deco=tafel()), "O": dict(deco=schiessscharte())},
        legend={"R": dict(item=ruestung()), "Q": dict(item=ruestung((196, 170, 110))), "v": dict(item=G.piece("showcase")), "b": dict(item=G.bench((150, 104, 66))),
                "M": dict(item=kanone(True)), "C": dict(item=kanone(False)), "u": dict(item=kugeln()), "f": dict(item=fass()), "y": dict(item=G.roomitem("crates")),
                "d": dict(item=F.counter("wood", (226, 214, 190), ["register", "papers"], staff=1, role="kasse", hgt=13)), "j": dict(item=F.plant("palm")),
                "g": dict(item=G.gondola("goods", (214, 190, 150))), "n": dict(item=G.gondola("toys", (214, 190, 150))), "k": dict(item=F.counter("wood", (236, 228, 210), ["register", "papers", "bust"], staff=1, role="laden", hgt=13)),
                "q": dict(item=G.clothes("spinner")), "m": dict(item=G.clothes("mannequin"))},
        labels={"1": "Rüstungen", "2": "Kanonen", "3": "Kasse", "4": "Museumsladen", "5": "Kasematte"})
    r.zone("ruestungen", "Museum · Saal der Rüstungen", "ausstellung", (1, 3, 10, 20), "exponate")
    r.zone("kanonen", "Museum · Saal der Kanonen", "ausstellung", (12, 3, 19, 12), "exponate")
    r.zone("kasse", "Museum · Kasse", "kasse", (12, 15, 19, 20))
    r.zone("laden", "Museum · Museumsladen", "laden", (21, 12, 30, 20), "souvenir")
    r.zone("kasematte", "Museum · Kasematte", "kasematte", (21, 3, 30, 9), "abgesperrt")
    for x, y, rolle in ((6.5, 12.5, "waerter"), (17.5, 5.5, "waerter"), (9.5, 17.5, "waerter"), (14.5, 9.5, "waerter")): r.spot("personal", x * T, y * T, rolle)
    for x, y in ((3.5, 3.5), (6.5, 3.5), (14.5, 3.5), (17.5, 3.5)): r.spot("tafel", x * T, y * T)
    r.spot("luke", 29.5 * T, 6.5 * T); r.spot("kordel", 21.5 * T, 6.5 * T)
    return r


def build(): return {"stadt-kathedrale": kathedrale, "stadt-museum": museum}


ART = {"stadt-kathedrale": ("kirche", ["stadt", "viertel-oben", "still"]), "stadt-museum": ("museum", ["stadt", "viertel-mauer"])}
WELT = {"stadt-kathedrale": dict(name="Kathedrale", massstab=1.25), "stadt-museum": dict(name="Museum im Bollwerk", massstab=1.25)}
