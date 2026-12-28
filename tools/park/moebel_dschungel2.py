"""Moebel der Welt Dschungelabenteuer, Teil 2: Bahnen und Fahrten (Schienen, Zuege, Gondeln, Wagen der Themenfahrt, Boote, Bootslift, Bedienpult,
Schranken) und die Stuecke der sieben Szenen der Grabkammern. Aufbau wie moebel_dschungel.py. Strecken werden an den Mittellinien der JSON gemalt
(Feldkoordinaten als Kommazahl), nicht am Feldraster."""
import math
from PIL import Image, ImageDraw
import noise as N, pal as P
from inroom import T, dark, lite
import infurn as F
import moebel_dschungel as M
from moebel_dschungel import INK, GOLD, GOLD2, KOHLE, SAND0, SAND1, SAND2, SAND3, LAPIS, ROT, TUERKIS, HOLZ, DHOLZ, FELS0, FELS1, FELS2, BLATT0, BLATT1, BLATT2, STAHL, BAMBUS

EISEN, EISEN2 = (74, 78, 86), (44, 46, 52)


def entlang(pts, schritt):
    """Punkte im Abstand schritt (Pixel) entlang eines Linienzugs -> [(x, y, winkel)]"""
    out = []; rest = 0.0
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, y1 - y0)
        if L < 1e-6: continue
        t = math.atan2(y1 - y0, x1 - x0); s = rest
        while s <= L:
            out.append((x0 + (x1 - x0) * s / L, y0 + (y1 - y0) * s / L, t)); s += schritt
        rest = s - L
    return out


def px(pts):
    return [(x * T, y * T) for x, y in pts]


def schiene(room, pts, art="holz", oben=False, ord=-900):
    """Gleis entlang eines Linienzugs (Felder): holz (zwei Schienen auf Schwellen, Forscherzug), haenge (Traegerrohr mit zwei Laufschienen, Inka),
    seil (Tragschiene des Schwebers mit Haengern), spur (Leitschiene im Boden, Themenfahrt). oben = auf der Deck-Ebene (verdeckt Figuren)."""
    P_ = px(pts)

    def draw(d, im):
        a = (255,) if oben else ()
        if art == "holz":
            for x, y, t in entlang(P_, 9):
                nx, ny = -math.sin(t) * 9, math.cos(t) * 9
                d.line([(x - nx, y - ny), (x + nx, y + ny)], fill=DHOLZ + a, width=3)
            for s in (-5, 5):
                q = [(x - math.sin(t) * s, y + math.cos(t) * s) for x, y, t in entlang(P_, 6)]
                d.line(q, fill=(60, 62, 70) + a, width=2); d.line([(u, v - 1) for u, v in q], fill=(170, 176, 184) + a)
        elif art == "haenge":
            for x, y, t in entlang(P_, 14):
                nx, ny = -math.sin(t) * 8, math.cos(t) * 8
                d.line([(x - nx, y - ny), (x + nx, y + ny)], fill=EISEN2 + a, width=2)
            q = [(x, y) for x, y, t in entlang(P_, 6)]
            d.line(q, fill=(150, 52, 44) + a, width=7); d.line([(u, v - 2) for u, v in q], fill=(196, 84, 66) + a, width=2)
            for s in (-8, 8): d.line([(x - math.sin(t) * s, y + math.cos(t) * s) for x, y, t in entlang(P_, 6)], fill=EISEN + a, width=2)
        elif art == "seil":
            q = [(x, y) for x, y, t in entlang(P_, 6)]
            d.line(q, fill=(52, 60, 52) + a, width=5); d.line([(u - 1, v) for u, v in q], fill=(110, 124, 104) + a, width=1)
            for x, y, t in entlang(P_, 40):
                nx, ny = -math.sin(t) * 7, math.cos(t) * 7
                d.line([(x - nx, y - ny), (x + nx, y + ny)], fill=(52, 60, 52) + a, width=3)
        else:
            q = [(x, y) for x, y, t in entlang(P_, 5)]
            d.line(q, fill=(52, 44, 38) + a, width=6); d.line(q, fill=(150, 126, 84) + a, width=2)
            for x, y, t in entlang(P_, 16): d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=GOLD2 + a)
    (room.top if oben else lambda fn: room.add(ord, fn))(draw)


def haengezug(cy, wagen=7, farbe=(40, 110, 100)):
    """Zug der Rache der Inka in der Station (haengend, vier Sitze je Reihe, 7 Reihen = 28 Plaetze). cy = Mitte der Schiene in Feldern (Kommazahl).
    Das Stueck belegt die Felder unter dem Zug; je Reihe eine Stelle einstieg an der Bahnsteigkante (Nordseite)."""
    def item(room, x, y, w, h):
        a, c = x * T, (x + w) * T; m = cy * T
        k = (c - a) / wagen
        for i in range(wagen): room.spot("einstieg", a + (i + 0.5) * k, y * T - 6, i + 1)

        def draw(d, im):
            room.shadow(a + 2, m - 22, c - 2, m + 26)
            for i in range(wagen):
                u = a + (i + 0.5) * k
                d.rectangle([u - 8, m - 25, u + 8, m + 25], fill=EISEN2, outline=INK)                                # Querjoch der Reihe
                for s in (-19, -8, 8, 19):                                                                       # vier Sitze: Schale, Polster, Buegel
                    d.rounded_rectangle([u - 7, m + s - 5, u + 7, m + s + 5], 3, fill=farbe, outline=INK)
                    d.rectangle([u - 4, m + s - 3, u + 5, m + s + 3], fill=lite(farbe, 40)); d.rectangle([u - 7, m + s - 5, u - 4, m + s + 5], fill=dark(farbe, 0.7))
                    d.arc([u - 2, m + s - 5, u + 8, m + s + 5], 270, 90, fill=GOLD, width=2)
            d.polygon([(c - 2, m - 12), (c + 10, m - 4), (c + 10, m + 4), (c - 2, m + 12)], fill=farbe, outline=INK)   # Bugmaske
            d.rectangle([c + 2, m - 3, c + 6, m - 1], fill=GOLD); d.rectangle([c + 2, m + 1, c + 6, m + 3], fill=GOLD)
        room.add(m + 27, draw)
    return item


def forscherzug(cy, wagen=5):
    """Klappriger Forscherzug der Familienachterbahn: Zugmaschine aus Fass, Schornstein und Laterne, dahinter offene Holzloren mit je vier Plaetzen
    (5 Loren = 20 Plaetze), jede anders geflickt. cy = Mitte des Gleises in Feldern. Je Lore eine Stelle einstieg an der Suedkante."""
    def item(room, x, y, w, h):
        a, c = x * T, (x + w) * T; m = cy * T
        L = (c - a - 34) / wagen
        for i in range(wagen): room.spot("einstieg", a + (i + 0.5) * L, (y + h) * T + 8, i + 1)

        def draw(d, im):
            room.shadow(a + 2, m - 10, c - 2, m + 15)
            for i in range(wagen):
                u0 = a + i * L + 2; u1 = u0 + L - 4
                holz = [(170, 126, 80), (150, 108, 66), (186, 144, 92), (140, 112, 78), (160, 100, 60)][(i * 3 + x) % 5]
                for u in (u0 + 6, u1 - 6): d.ellipse([u - 4, m + 8, u + 4, m + 16], fill=EISEN2, outline=INK); d.ellipse([u - 4, m - 15, u + 4, m - 7], fill=EISEN2, outline=INK)
                d.rectangle([u0, m - 12, u1, m + 12], fill=holz, outline=INK)
                for v in range(int(m) - 8, int(m) + 12, 5): d.line([(u0 + 1, v), (u1 - 1, v)], fill=dark(holz, 0.76))
                d.rectangle([u0 + 3, m - 9, u1 - 3, m + 9], fill=dark(holz, 0.62), outline=INK)
                for k in range(2):                                          # zwei Baenke mit je zwei Plaetzen
                    u = u0 + 5 + k * (L - 14) / 2 + (L - 14) / 4
                    for s in (-5, 5): d.rounded_rectangle([u - 5, m + s - 4, u + 5, m + s + 4], 2, fill=(190, 70, 50) if (i + k) % 2 else (60, 120, 110), outline=INK)
                    d.line([(u + 6, m - 9), (u + 6, m + 9)], fill=GOLD2, width=2)
                if i % 2 == 0: d.rectangle([u0 + 2, m + 4, u0 + 9, m + 11], fill=(96, 100, 108), outline=INK); d.point((u0 + 4, m + 6), fill=(200, 204, 210)); d.point((u0 + 7, m + 9), fill=(200, 204, 210))   # Flickblech
                if i % 3 == 1: d.line([(u1 - 10, m - 12), (u1 - 3, m - 4)], fill=(226, 206, 160), width=2)                                                                          # Seil
                if i < wagen - 1: d.line([(u1, m), (u1 + 4, m)], fill=EISEN2, width=3)
            u = c - 32                                                       # Zugmaschine
            for q in (u + 6, u + 24): d.ellipse([q - 5, m + 8, q + 5, m + 18], fill=EISEN2, outline=INK); d.ellipse([q - 5, m - 17, q + 5, m - 7], fill=EISEN2, outline=INK)
            d.rectangle([u, m - 12, u + 30, m + 12], fill=(120, 84, 56), outline=INK)
            d.rounded_rectangle([u + 8, m - 9, u + 30, m + 9], 6, fill=(150, 70, 50), outline=INK)
            for q in (u + 13, u + 21): d.line([(q, m - 9), (q, m + 9)], fill=GOLD2, width=2)
            d.ellipse([u + 21, m - 5, u + 29, m + 3], fill=EISEN2, outline=INK); d.ellipse([u + 23, m - 3, u + 27, m + 1], fill=(30, 30, 34))
            d.rectangle([u + 1, m - 10, u + 7, m + 10], fill=(96, 66, 44), outline=INK)
            d.ellipse([u + 29, m - 3, u + 35, m + 3], fill=(255, 226, 140), outline=INK)
            d.rectangle([u + 10, m + 9, u + 16, m + 13], fill=ROT)
        room.add(m + 19, draw)
        room.lamp(c + 6, m, 40, 0.6)
    return item


def gondel(room, fx, fy, winkel=-math.pi / 2, farbe=(196, 150, 70)):
    """Gondel des Dschungel-Schwebers mit 4 Plaetzen an der Tragschiene (Deck-Ebene), Mitte in Feldern"""
    cx, cy = fx * T, fy * T

    def top(d, im):
        co, si = math.cos(winkel), math.sin(winkel)
        rot = lambda u, v: (cx + u * co - v * si, cy + u * si + v * co)
        d.polygon([rot(-17, -12), rot(17, -12), rot(17, 12), rot(-17, 12)], fill=(30, 40, 34, 70))
        d.polygon([rot(-16, -11), rot(16, -11), rot(19, 0), rot(16, 11), rot(-16, 11), rot(-19, 0)], fill=farbe + (255,), outline=INK + (255,))
        d.polygon([rot(-13, -8), rot(13, -8), rot(13, 8), rot(-13, 8)], fill=dark(farbe, 0.7) + (255,))
        for u in (-7, 7):
            for v in (-4, 4):
                q = rot(u, v); d.ellipse([q[0] - 4, q[1] - 4, q[0] + 4, q[1] + 4], fill=(60, 130, 110, 255), outline=INK + (255,))
        d.line([rot(-16, 0), rot(16, 0)], fill=(52, 60, 52, 255), width=3)
        for u in (-16, 16):
            q = rot(u, 0); d.ellipse([q[0] - 3, q[1] - 3, q[0] + 3, q[1] + 3], fill=GOLD + (255,), outline=GOLD2 + (255,))
        for k in range(3):
            q = rot(-10 + k * 10, -13); d.polygon([(q[0], q[1]), (q[0] + 5, q[1] - 2), (q[0] + 2, q[1] + 3)], fill=BLATT1 + (255,))
    room.top(top)


def gondelkante(room, kante, tore, bis=None):
    """Bahnsteigkante des Schwebers im Osten, von oben: Deckbalken entlang kante (Linienzug in Feldern, Norden zuerst), dahinter bis zur Spalte bis das
    Laub unter dem Deck, davor ein Bambusgelaender. In tore [(y0, y1, x der Gondel)] stehen statt des Gelaenders Schwingtore, davor ein Trittbrett zur Gondel."""
    P_ = px(kante)
    im_tor = lambda y: any(y0 * T <= y < y1 * T for y0, y1, _ in tore)

    def draw(d, im):
        if bis:
            x0, y0, y1 = int(min(u for u, v in P_)), int(P_[0][1]), int(P_[-1][1]); w, h = int(bis * T) - x0, y1 - y0
            mk = Image.new("L", (w, h), 0); ImageDraw.Draw(mk).polygon([(u - x0, v - y0) for u, v in P_] + [(w, h), (w, 0)], fill=255)
            im.paste(M.laubbild(w, h, x0, y0), (x0, y0), mk)
        d.line([(u + 3, v) for u, v in P_], fill=(24, 50, 34), width=5); d.line(P_, fill=DHOLZ, width=5); d.line([(u - 2, v) for u, v in P_], fill=lite(HOLZ, 14), width=2)
        for x, y, t in entlang(P_, 2):
            if not im_tor(y): d.line([(x - 10, y), (x - 5, y)], fill=dark(BAMBUS, 0.68) if int(y) % 14 < 2 else BAMBUS, width=2); d.point((x - 11, y), fill=INK); d.point((x - 4, y), fill=INK)
        for y0, y1, gx in tore:
            m = (y0 + y1) * T / 2; k = next(x for x, y, t in entlang(P_, 2) if y >= m)
            d.rectangle([k - 1, m - 10, gx * T - 10, m + 10], fill=(150, 156, 164), outline=INK)
            for v in range(int(m) - 7, int(m) + 9, 4): d.line([(k + 1, v), (gx * T - 12, v)], fill=(110, 116, 124))
            for i, v in enumerate(range(int(y0 * T) + 2, int(y1 * T) - 1, 15)):
                u = next(x for x, y, t in entlang(P_, 2) if y >= v) - 8
                d.rectangle([u - 3, v - 2, u + 3, v + 3], fill=EISEN, outline=INK)
                if v + 14 < y1 * T: d.rectangle([u - 2, v + 4, u + 1, v + 12], fill=(232, 190, 86), outline=INK)
    room.add(-850, draw)


def taschenablage():
    """Steinregal am Ausgang einer Achterbahn: Hier warten Rucksaecke, Huete und Flaschen, die nicht mitfahren duerfen"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 3, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "taschenablage")

        def draw(d, im):
            room.shadow(a, b, c, e)
            d.rectangle([a, b - 14, c, e], fill=FELS0, outline=INK)
            for i in range(w * 2):
                u = a + 3 + i * (c - a - 3) / (w * 2); k = (c - a - 3) / (w * 2) - 4
                for j, v in enumerate((b + 6, e - 3)):
                    d.rectangle([u, v - 16, u + k, v], fill=(52, 48, 44), outline=FELS2)
                    was = (i * 3 + j * 2 + x) % 5; m = u + k / 2
                    if was < 3:
                        col = [(190, 80, 60), (70, 120, 90), (60, 100, 150)][was]; d.rounded_rectangle([m - 5, v - 12, m + 5, v - 1], 3, fill=col, outline=INK); d.rectangle([m - 3, v - 6, m + 3, v - 2], fill=dark(col, 0.75)); d.arc([m - 3, v - 15, m + 3, v - 9], 180, 360, fill=INK)
                    elif was == 3: d.ellipse([m - 5, v - 5, m + 5, v - 1], fill=(226, 206, 160), outline=INK); d.pieslice([m - 3, v - 9, m + 3, v - 1], 180, 360, fill=(226, 206, 160), outline=INK)
            d.rectangle([a - 2, b - 17, c + 2, b - 12], fill=lite(FELS0, 16), outline=INK)
            for k in range(3): M.blatt(d, a + 2 + k * 4, b - 14 + k * 5, 8, 1.1 + k * 0.4, BLATT1, BLATT2)
        room.add(e, draw)
    return item


def bedienpult(rolle="bedienung"):
    """Bedienstand einer Bahn: Pult mit Hebeln, Notstopp, Monitor"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "bedienpult"); room.spot("personal", (a + c) / 2, e + 10, rolle)

        def draw(d, im):
            room.shadow(a, b, c, e)
            F.box(d, a + 1, b + 14, c - 1, e, 14, (96, 100, 108), (64, 66, 74))
            for i in range(max(1, w)):
                q = a + i * T
                d.rectangle([q + 3, b + 2, q + 15, b + 11], fill=(26, 30, 38), outline=INK); d.line([(q + 5, b + 8), (q + 8, b + 5), (q + 10, b + 7), (q + 13, b + 4)], fill=(110, 230, 140))
                d.ellipse([q + 18, b + 2, q + 26, b + 10], fill=(214, 50, 50), outline=INK); d.ellipse([q + 20, b + 4, q + 24, b + 8], fill=(250, 120, 110))
                for k, col in enumerate(((90, 200, 110), (240, 196, 60), (120, 190, 240))): d.rectangle([q + 4 + k * 5, e - 11, q + 7 + k * 5, e - 8], fill=col)
                d.line([(q + 22, e - 5), (q + 26, e - 13)], fill=(214, 218, 224), width=2); d.ellipse([q + 24, e - 16, q + 28, e - 12], fill=KOHLE)
        room.add(e, draw)
    return item


def schranke(col=(196, 150, 70)):
    """Reihe kleiner Schwingtore an der Bahnsteigkante im Sueden (begehbar: walk=True in der Legende); eine Kante im Osten malt gondelkante"""
    def item(room, x, y, w, h):
        a, b, c = x * T, y * T, (x + w) * T

        def draw(d, im):
            for u in range(a + 2, c, 16):
                d.rectangle([u - 1, b + 2, u + 1, b + 14], fill=EISEN, outline=INK)
                if (u - a) // 16 % 2 == 0: d.rectangle([u + 2, b + 6, u + 14, b + 10], fill=col, outline=INK)
        room.add(b + 15, draw)
    return item


def grabwagen(farbe=GOLD, seite="n", links=False):
    """Wagen der Themenfahrt Grabkammern: Sonnenbarke auf Leitschiene, 14 Plaetze in fuenf Reihen (2, 3, 3, 3, 3), laengs oder quer.
    seite = Bahnsteig quer stehender Wagen (n | s), None = kein Einstieg (Wagen auf der Strecke); links = faehrt nach Westen."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        quer = w >= h
        m = (b + e) / 2 if quer else (a + c) / 2
        reihen = (2, 3, 3, 3, 3)
        for i in range(len(reihen) if seite else 0):
            t = (i + 0.5) / len(reihen); t = 1 - t if links else t
            room.spot("einstieg", a + t * (c - a) if quer else a - 6, (b - 6 if seite == "n" else e + 8) if quer else b + t * (e - b), i + 1)
        q = (lambda u: a + c - u) if links else (lambda u: u)
        eck = lambda u0, v0, u1, v1: [min(q(u0), q(u1)), v0, max(q(u0), q(u1)), v1]

        def draw(d, im):
            if quer:
                room.shadow(a + 2, m - 10, c - 2, m + 14)
                d.polygon([(q(u), v) for u, v in ((a + 2, m), (a + 10, m - 13), (c - 12, m - 13), (c - 1, m), (c - 12, m + 13), (a + 10, m + 13))], fill=farbe, outline=INK)
                d.polygon([(q(u), v) for u, v in ((a + 10, m - 9), (c - 13, m - 9), (c - 7, m), (c - 13, m + 9), (a + 10, m + 9))], fill=dark(farbe, 0.6))
                k = (c - a - 26) / len(reihen)
                for i, n in enumerate(reihen):
                    u = a + 13 + (i + 0.5) * k
                    for j in range(n):
                        v = m + (j - (n - 1) / 2) * 6
                        d.rectangle(eck(u - 3, v - 2, u + 3, v + 2), fill=LAPIS if (i + j) % 2 else ROT, outline=INK)
                d.ellipse(eck(c - 6, m - 4, c + 2, m + 4), fill=(255, 214, 120), outline=GOLD2)
                d.line([(q(a + 3), m - 6), (q(a - 2), m - 12)], fill=GOLD2, width=2)
            else:
                room.shadow(m - 12, b + 4, m + 13, e - 1)
                d.polygon([(m, b + 1), (m + 13, b + 12), (m + 13, e - 10), (m, e - 2), (m - 13, e - 10), (m - 13, b + 12)], fill=farbe, outline=INK)
                d.polygon([(m, b + 7), (m + 9, b + 13), (m + 9, e - 10), (m - 9, e - 10), (m - 9, b + 13)], fill=dark(farbe, 0.6))
                k = (e - b - 26) / len(reihen)
                for i, n in enumerate(reihen):
                    v = b + 13 + (i + 0.5) * k
                    for j in range(n):
                        u = m + (j - (n - 1) / 2) * 6
                        d.rectangle([u - 2, v - 3, u + 2, v + 3], fill=LAPIS if (i + j) % 2 else ROT, outline=INK)
                d.ellipse([m - 4, b - 3, m + 4, b + 5], fill=(255, 214, 120), outline=GOLD2)
        room.add(e - 1, draw)
        room.lamp((a + c) / 2, (b + e) / 2, 44, 0.6)
    return item


def boot(plaetze=10, stelle="einstieg", seite="n", links=False):
    """Boot der Wildwasserbahn: ausgehoehlter Papyrusrumpf, zwei Plaetze je Reihe (5 Reihen = 10), laengs oder quer im Kanal.
    stelle = einstieg | ausstieg | None (Boot unterwegs), seite = Ufer quer liegender Boote (n | s); links = faehrt nach Westen, der Bug zeigt dorthin."""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        quer = w >= h
        n = plaetze // 2
        q = (lambda u: a + c - u) if links else (lambda u: u)
        for i in range(n if stelle else 0):
            t = (i + 0.5) / n; t = 1 - t if links else t
            room.spot(stelle, a + 8 + t * (c - a - 16) if quer else a - 6, (b - 6 if seite == "n" else e + 8) if quer else b + 8 + t * (e - b - 16), i + 1)

        def draw(d, im):
            col = (206, 176, 96)
            if quer:
                m = (b + e) / 2
                d.ellipse([a + 2, m - 16, c - 2, m + 18], fill=(30, 82, 86))
                d.polygon([(q(u), v) for u, v in ((a + 3, m), (a + 14, m - 13), (c - 16, m - 13), (c - 3, m), (c - 16, m + 13), (a + 14, m + 13))], fill=col, outline=INK)
                d.polygon([(q(u), v) for u, v in ((a + 14, m - 9), (c - 17, m - 9), (c - 10, m), (c - 17, m + 9), (a + 14, m + 9))], fill=dark(col, 0.58))
                for u in range(int(a) + 8, int(c) - 6, 7): d.line([(u, m - 12), (u, m - 10)], fill=dark(col, 0.7)); d.line([(u, m + 10), (u, m + 12)], fill=dark(col, 0.7))
                k = (c - a - 34) / n
                for i in range(n):
                    u = q(a + 17 + (i + 0.5) * k)
                    for s in (-4, 4): d.rounded_rectangle([u - 4, m + s - 3, u + 4, m + s + 3], 1, fill=TUERKIS if i % 2 else (236, 226, 200), outline=INK)
                d.line([(q(c - 8), m), (q(c + 1), m)], fill=GOLD2, width=3)
            else:
                m = (a + c) / 2
                d.ellipse([m - 17, b + 2, m + 17, e - 2], fill=(30, 82, 86))
                d.polygon([(m, b + 3), (m + 13, b + 14), (m + 13, e - 16), (m, e - 3), (m - 13, e - 16), (m - 13, b + 14)], fill=col, outline=INK)
                d.polygon([(m, b + 10), (m + 9, b + 15), (m + 9, e - 17), (m - 9, e - 17), (m - 9, b + 15)], fill=dark(col, 0.58))
                k = (e - b - 34) / n
                for i in range(n):
                    v = b + 17 + (i + 0.5) * k
                    for s in (-4, 4): d.rounded_rectangle([m + s - 3, v - 4, m + s + 3, v + 4], 1, fill=TUERKIS if i % 2 else (236, 226, 200), outline=INK)
                d.line([(m, b + 8), (m, b - 1)], fill=GOLD2, width=3)
        room.add(e - 1, draw)
    return item


def bootslift(room, x0, y0, x1, y1):
    """Schacht des senkrechten Bootslifts: vier Fuehrungsschienen in den Ecken, Hubbuehne mit Ketten, oben offen (Deck-Ebene: Traeger und Ketten).
    Das Wasser und das Boot stehen im Plan; hier kommen nur die Technik und das Licht von oben."""
    a, b, c, e = x0 * T, y0 * T, (x1 + 1) * T, (y1 + 1) * T

    def base(d, im):
        d.rectangle([a + 2, b + 2, c - 3, e - 3], outline=(120, 126, 134), width=3)                    # Rahmen der Hubbuehne im Wasser
        for u in range(a + 10, c - 8, 12): d.line([(u, b + 3), (u, e - 4)], fill=(96, 110, 112))
        for u, v in ((a + 1, b + 1), (c - 9, b + 1), (a + 1, e - 9), (c - 9, e - 9)): d.rectangle([u, v, u + 7, v + 7], fill=EISEN, outline=INK)
    room.add(-800, base)

    def top(d, im):
        for u, v in ((a + 5, b + 5), (c - 5, b + 5), (a + 5, e - 5), (c - 5, e - 5)):
            d.line([(u, v), ((a + c) / 2, (b + e) / 2 - 30)], fill=(200, 204, 210, 150), width=1)
            for k in range(1, 6): q = k / 6; d.ellipse([u + ((a + c) / 2 - u) * q - 1, v + ((b + e) / 2 - 30 - v) * q - 1, u + ((a + c) / 2 - u) * q + 1, v + ((b + e) / 2 - 30 - v) * q + 1], fill=(120, 126, 134, 255))
        for v in (b - 4, e - 12): d.rectangle([a - 2, v, c + 1, v + 5], fill=EISEN2 + (220,), outline=INK + (255,))
        d.ellipse([(a + c) / 2 - 9, (b + e) / 2 - 39, (a + c) / 2 + 9, (b + e) / 2 - 21], outline=(255, 244, 200, 200), width=2)
    room.top(top)
    room.lamp((a + c) / 2, (b + e) / 2, (c - a) * 0.9, 1.0)


# ====================== Szenen der Grabkammern (mechanische Figuren) ======================
def figur(art="steinmetz", farbe=None):
    """Mechanische Figur einer Szene auf einer Drehscheibe: steinmetz (mit Meissel am Block), traeger (traegt einen Korb), maler (mit Pinsel an der Wand),
    schreiber (sitzt mit Papyrus), richter (thront), priester (mit Raeucherarm). Glatte Bronzehaut, sichtbares Gelenk, keine Menschen."""
    def item(room, x, y, w, h):
        m, e = (x + w / 2) * T, (y + h) * T - 3
        room.spot("figur", m, e - 8, art)
        haut = farbe or (176, 120, 70)

        def draw(d, im):
            room.shadow(m - 10, e - 6, m + 10, e + 1, 1)
            d.ellipse([m - 11, e - 5, m + 11, e + 1], fill=(90, 84, 80), outline=INK); d.ellipse([m - 7, e - 4, m + 7, e - 1], fill=(60, 56, 54))       # Drehscheibe
            sitzt = art in ("schreiber", "richter")
            f = e - (4 if not sitzt else 2)
            if art == "richter": d.rectangle([m - 9, f - 26, m + 9, f - 2], fill=GOLD, outline=GOLD2); d.rectangle([m - 9, f - 36, m - 6, f - 26], fill=GOLD, outline=GOLD2); d.rectangle([m + 6, f - 36, m + 9, f - 26], fill=GOLD, outline=GOLD2)
            if not sitzt:
                d.rectangle([m - 4, f - 12, m - 1, f], fill=haut, outline=INK); d.rectangle([m + 1, f - 12, m + 4, f], fill=haut, outline=INK)
            rock = f - (12 if not sitzt else 6)
            d.polygon([(m - 6, rock), (m + 6, rock), (m + 5, rock - 9), (m - 5, rock - 9)], fill=(236, 230, 214), outline=INK)
            d.rectangle([m - 5, rock - 20, m + 5, rock - 9], fill=haut, outline=INK); d.ellipse([m - 1, rock - 16, m + 1, rock - 14], fill=GOLD2)       # Gelenkniet
            d.rectangle([m - 5, rock - 21, m + 5, rock - 19], fill=TUERKIS if art != "priester" else GOLD)
            d.ellipse([m - 4, rock - 30, m + 4, rock - 21], fill=haut, outline=INK); d.rectangle([m - 5, rock - 31, m + 5, rock - 27], fill=KOHLE)
            d.point((m - 2, rock - 25), fill=(250, 244, 220)); d.point((m + 2, rock - 25), fill=(250, 244, 220))
            if art == "steinmetz":
                d.line([(m + 5, rock - 17), (m + 11, rock - 12)], fill=haut, width=3); d.line([(m + 11, rock - 12), (m + 15, rock - 9)], fill=(170, 176, 184), width=2)
                d.line([(m - 5, rock - 17), (m - 9, rock - 24)], fill=haut, width=3); d.rectangle([m - 12, rock - 29, m - 7, rock - 24], fill=DHOLZ, outline=INK)
            elif art == "traeger":
                d.line([(m - 5, rock - 18), (m - 7, rock - 30)], fill=haut, width=3); d.line([(m + 5, rock - 18), (m + 7, rock - 30)], fill=haut, width=3)
                d.ellipse([m - 9, rock - 40, m + 9, rock - 30], fill=BAMBUS, outline=INK); d.ellipse([m - 6, rock - 42, m + 6, rock - 34], fill=SAND2, outline=INK)
            elif art == "maler":
                d.line([(m + 5, rock - 17), (m + 12, rock - 24)], fill=haut, width=3); d.line([(m + 12, rock - 24), (m + 15, rock - 29)], fill=DHOLZ, width=2); d.point((m + 15, rock - 30), fill=LAPIS)
                d.ellipse([m - 12, rock - 15, m - 5, rock - 10], fill=(236, 226, 200), outline=INK); d.point((m - 10, rock - 13), fill=ROT); d.point((m - 7, rock - 12), fill=LAPIS)
            elif art == "schreiber":
                d.line([(m - 5, rock - 16), (m - 2, rock - 10)], fill=haut, width=3); d.line([(m + 5, rock - 16), (m + 2, rock - 10)], fill=haut, width=3)
                d.rectangle([m - 7, rock - 11, m + 7, rock - 6], fill=(240, 226, 186), outline=INK); d.line([(m - 5, rock - 9), (m + 4, rock - 9)], fill=(124, 88, 52))
            elif art == "richter":
                d.line([(m + 5, rock - 17), (m + 11, rock - 17)], fill=haut, width=3); d.line([(m + 11, rock - 30), (m + 11, rock - 4)], fill=GOLD2, width=2)
                d.polygon([(m - 5, rock - 30), (m + 5, rock - 30), (m + 3, rock - 38), (m - 3, rock - 38)], fill=(236, 230, 214), outline=INK)
            else:
                d.line([(m + 5, rock - 17), (m + 12, rock - 20)], fill=haut, width=3); d.ellipse([m + 10, rock - 24, m + 16, rock - 18], fill=GOLD, outline=GOLD2)
                for k in range(3): d.point((m + 13 + (k % 2), rock - 27 - k * 3), fill=(220, 220, 214))
        room.add(e + 1, draw)
    return item


def werkstueck(art="block"):
    """Stuecke der Kammer der Handwerker: block (behauener Stein auf Rollen), geruest (Holzgeruest mit Leiter, 2 x 1), rampe (Schlitten mit Quader, 2 x 1), farben (Toepfe)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot("geraet", m, (b + e) / 2, {"block": "steinblock", "geruest": "geruest", "rampe": "schlitten", "farben": "farbtoepfe"}[art])

        def draw(d, im):
            if art == "block":
                room.shadow(a + 3, e - 14, c - 3, e - 1)
                for u in (a + 8, c - 8): d.ellipse([u - 4, e - 7, u + 4, e - 1], fill=DHOLZ, outline=INK)
                F.box(d, a + 3, b + 12, c - 3, e - 5, 14, SAND0, SAND2)
                d.line([(a + 8, b + 3), (a + 14, b + 6), (a + 11, b + 9)], fill=SAND3); M.glyphe(d, m - 3, e - 17, x + y, SAND3)
            elif art == "geruest":
                room.shadow(a + 2, e - 8, c - 2, e - 1)
                for u in (a + 4, m, c - 5): d.line([(u, b - 22), (u, e - 2)], fill=DHOLZ, width=3)
                for v in (b - 16, b + 2, e - 12): d.rectangle([a + 2, v, c - 2, v + 3], fill=HOLZ, outline=INK)
                d.line([(a + 6, e - 2), (m - 4, b - 16)], fill=(206, 186, 140), width=2)
                for k in range(5): d.line([(a + 6 + k * (m - a - 10) / 5, e - 2 - k * (e - b + 14) / 5), (a + 10 + k * (m - a - 10) / 5, e - 2 - k * (e - b + 14) / 5)], fill=(206, 186, 140))
                d.ellipse([c - 14, b - 22, c - 7, b - 16], fill=M.OCKER, outline=INK)
            elif art == "rampe":
                room.shadow(a + 2, e - 10, c - 2, e - 1)
                d.polygon([(a + 2, e - 2), (c - 2, e - 2), (c - 2, e - 7), (a + 8, e - 7)], fill=HOLZ, outline=INK)
                F.box(d, a + 14, b + 10, c - 8, e - 7, 12, SAND1, SAND3)
                d.line([(a + 2, e - 5), (a - 8, e - 12)], fill=(206, 186, 140), width=2)
                for u in range(int(a) + 10, int(c) - 4, 9): d.ellipse([u - 2, e - 4, u + 2, e], fill=DHOLZ)
            else:
                for i, col in enumerate((LAPIS, ROT, M.OCKER, (236, 230, 214), BLATT1)):
                    u = a + 6 + (i % 3) * 9; v = e - 5 - (i // 3) * 8
                    room.shadow(u - 3, v - 3, u + 4, v + 1, 1)
                    d.ellipse([u - 4, v - 6, u + 4, v + 1], fill=(150, 104, 70), outline=INK); d.ellipse([u - 2, v - 5, u + 2, v - 2], fill=col)
        room.add(e - 1, draw)
    return item


def waage():
    """Die Waage der Halle: Standbalken mit zwei Schalen, links die Feder, rechts das Herz (3 x 2 Felder)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot("geraet", m, e - 6, "waage")

        def draw(d, im):
            room.shadow(m - 14, e - 10, m + 14, e - 1)
            d.polygon([(m - 14, e - 2), (m + 14, e - 2), (m + 8, e - 10), (m - 8, e - 10)], fill=GOLD, outline=GOLD2)
            d.rectangle([m - 3, b - 14, m + 3, e - 10], fill=GOLD, outline=GOLD2); d.line([(m - 1, b - 12), (m - 1, e - 12)], fill=(255, 236, 160))
            d.ellipse([m - 6, b - 24, m + 6, b - 12], fill=GOLD, outline=GOLD2); d.point((m - 2, b - 19), fill=INK); d.point((m + 2, b - 19), fill=INK)
            l, r = a + 12, c - 12
            d.line([(l, b - 6), (r, b - 2)], fill=GOLD2, width=3)
            for u, v, was in ((l, b - 6, "feder"), (r, b - 2, "herz")):
                d.line([(u, v), (u - 9, v + 26)], fill=GOLD2); d.line([(u, v), (u + 9, v + 26)], fill=GOLD2)
                d.pieslice([u - 12, v + 18, u + 12, v + 36], 0, 180, fill=GOLD, outline=GOLD2)
                if was == "feder":
                    d.line([(u - 5, v + 26), (u + 6, v + 14)], fill=(250, 250, 244), width=3); d.line([(u - 5, v + 26), (u + 6, v + 14)], fill=(190, 196, 204))
                else:
                    d.ellipse([u - 6, v + 16, u, v + 23], fill=(196, 50, 60), outline=INK); d.ellipse([u, v + 16, u + 6, v + 23], fill=(196, 50, 60), outline=INK); d.polygon([(u - 6, v + 21), (u + 6, v + 21), (u, v + 28)], fill=(196, 50, 60), outline=INK)
        room.add(e - 1, draw); room.lamp(m, e - 20, 90, 0.9)
    return item


def waechter_gross():
    """Der Waechter: Kolossalfigur (2 x 3 Felder) mit gluehenden Augen, ein Arm gehoben"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot("figur", m, e - 8, "waechter")

        def draw(d, im):
            room.shadow(a + 4, e - 16, c - 4, e - 1)
            d.rectangle([a + 4, e - 14, c - 4, e - 2], fill=M.GRAB1, outline=INK); d.rectangle([a + 2, e - 6, c - 2, e - 1], fill=M.GRAB2, outline=INK)
            d.rectangle([m - 16, e - 44, m - 4, e - 14], fill=KOHLE, outline=INK); d.rectangle([m + 4, e - 40, m + 16, e - 14], fill=KOHLE, outline=INK)
            d.polygon([(m - 19, e - 46), (m + 19, e - 46), (m + 15, e - 30), (m - 15, e - 30)], fill=GOLD, outline=GOLD2)
            d.rectangle([m - 17, e - 78, m + 17, e - 46], fill=KOHLE, outline=INK); d.rectangle([m - 17, e - 78, m + 17, e - 71], fill=GOLD, outline=GOLD2)
            for v in range(e - 68, e - 50, 5): d.line([(m - 14, v), (m + 14, v)], fill=(70, 62, 56))
            d.rectangle([m - 25, e - 76, m - 18, e - 44], fill=KOHLE, outline=INK)
            d.polygon([(m + 18, e - 76), (m + 25, e - 76), (m + 30, e - 96), (m + 23, e - 98)], fill=KOHLE, outline=INK)
            d.line([(m + 27, e - 110), (m + 27, e - 60)], fill=GOLD2, width=3); d.polygon([(m + 23, e - 110), (m + 31, e - 110), (m + 27, e - 122)], fill=GOLD, outline=GOLD2)
            d.ellipse([m - 11, e - 100, m + 11, e - 78], fill=KOHLE, outline=INK)
            d.polygon([(m - 15, e - 80), (m - 13, e - 102), (m + 13, e - 102), (m + 15, e - 80), (m + 9, e - 86), (m - 9, e - 86)], fill=GOLD, outline=GOLD2)
            for v in range(e - 100, e - 84, 3): d.line([(m - 13, v), (m - 9, v)], fill=LAPIS); d.line([(m + 9, v), (m + 13, v)], fill=LAPIS)
            for u in (m - 6, m + 2): d.rectangle([u, e - 93, u + 4, e - 90], fill=(255, 90, 40)); d.point((u + 2, e - 92), fill=(255, 240, 180))
            d.rectangle([m - 4, e - 84, m + 4, e - 82], fill=(120, 30, 20))
        room.add(e - 1, draw); room.lamp(m, e - 4, 80, 0.8)
    return item


def sandfall(room, fx, fy, n=3, seed=0):
    """Sand rieselt von der Decke: Haufen am Boden (Grund-Ebene) und Schleier darueber (Deck-Ebene)"""
    r = N.rnd(seed * 131 + int(fx * 7 + fy * 13))
    ps = [(fx * T + (r.random() - 0.5) * 40, fy * T + (r.random() - 0.5) * 30, 0.7 + r.random() * 0.6) for _ in range(n)]

    def base(d, im):
        for u, v, k in ps:
            d.polygon([(u - 15 * k, v + 6), (u - 5 * k, v - 2), (u, v - 6 * k), (u + 6 * k, v - 1), (u + 15 * k, v + 6)], fill=(232, 196, 104), outline=(196, 156, 70))
            for q in range(6): d.point((u - 9 * k + q * 3.4 * k, v + 3 - (q % 3)), fill=(255, 236, 170))
    room.add(-700, base)

    def top(d, im):
        for u, v, k in ps:
            d.polygon([(u - 2, v - 80), (u + 2, v - 80), (u + 4 * k, v - 4), (u - 4 * k, v - 4)], fill=(240, 208, 124, 120))
            for q in range(0, 76, 5): d.point((u + ((q * 7) % 5) - 2, v - 78 + q), fill=(255, 240, 180, 230))
    room.top(top)


def tunnelmaul():
    """Tunnelmund, in dem eine Strecke in der Wand verschwindet (Wanddeko auf einem Wandfeld)"""
    def deco(room, d, im, px_, py, pw, ph):
        a, b, c, e = px_, py, px_ + pw, py + ph
        d.rectangle([a, b + 1, c - 1, e - 2], fill=(22, 20, 22), outline=INK)
        d.rectangle([a, b - 4, c - 1, b + 2], fill=FELS0, outline=INK); d.rectangle([a, e - 3, c - 1, e + 2], fill=FELS0, outline=INK)
        for u in range(int(a) + 3, int(c) - 2, 7): d.line([(u, b - 3), (u, b + 1)], fill=FELS2); d.line([(u + 3, e - 2), (u + 3, e + 1)], fill=FELS2)
    return deco


def fototheke():
    """Fotodruck am Ausgang einer Bahn: Tresen mit Bildschirmen und Drucker"""
    return F.counter("wood", (236, 228, 210), ["monitor", "register", "monitor", "papers"], staff=1, role="foto", hgt=13)


def steg(art="gitter"):
    """Steg ueber einem Graben oder Kanal (begehbar: walk=True): gitter = Gitterrost, durch den man die Schiene sieht; bohlen = Holzbohlen mit Seil"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            if art == "gitter":
                for u in range(a, c, 5): d.line([(u, b), (u, e - 1)], fill=(96, 100, 108))
                for v in range(b, e, 5): d.line([(a, v), (c - 1, v)], fill=(120, 126, 134))
                d.rectangle([a, b, c - 1, e - 1], outline=(180, 186, 194), width=2)
                for u in (a + 1, c - 4): d.rectangle([u, b - 10, u + 2, e + 2], fill=EISEN, outline=INK)
                for u in (a + 2, c - 3): d.line([(u, b - 9), (u, e + 1)], fill=GOLD)
            else:
                for u in range(a, c, 8): d.rectangle([u, b, u + 7, e - 1], fill=HOLZ if (u // 8) % 2 else lite(HOLZ, 16), outline=DHOLZ)
                for v in (b + 2, e - 4): d.line([(a, v), (c - 1, v)], fill=(226, 206, 160), width=2)
        room.add(-800, draw)
    return item


def uebergang():
    """Bohlenuebergang des Personals ueber ein Gleis (begehbar: walk=True), davor ein Gatter, das wie ein Stueck Ruine aussieht"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("kulissentuer", (a + c) / 2, (b + e) / 2)

        def draw(d, im):
            for v in range(b + 1, e - 2, 7): d.rectangle([a + 2, v, c - 3, v + 5], fill=HOLZ if (v // 7) % 2 else lite(HOLZ, 14), outline=DHOLZ)
        room.add(-800, draw)

        def gatter(d, im):
            d.rectangle([a + 1, e - 9, c - 2, e - 2], fill=SAND2, outline=INK)
            for u in range(a + 4, c - 4, 7): M.glyphe(d, u, e - 10, u // 7, SAND3)
            d.ellipse([c - 8, e - 8, c - 4, e - 4], fill=GOLD, outline=GOLD2)
            M.blatt(d, a + 3, e - 3, 8, -1.2, BLATT1, BLATT2)
        room.add(e - 1, gatter)
    return item
