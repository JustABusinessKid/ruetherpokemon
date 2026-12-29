"""Bausteine der Servicegänge: Leitstand, Server, Karts, Lager, Kälte, Wasser, Werkstatt, Trennwände, Wandschilder. Ergänzt den Raumbaukasten
(tools/ibiza/infurn.py, infurn2.py, tunnel.py). Möbel: fn(room, x, y, w, h) mit Feldrechteck; Wandtafeln: fn(room, d, im, px, py, pw, ph).
Körper stehen in Schrägsicht: Deckfläche und Front, Licht von links oben. Keine Schrift, keine Marken: Zeichen statt Worte."""
import math
from PIL import Image, ImageDraw
import noise as N, pal, infurn as F
from inroom import T, dark, lite
import gaenge_plan as P
from gaenge_bild import OX, OY, zeichen, misch, px

INK = pal.INK
box = F.box
STAHL, STAHL2, DUNKEL, GELB, ROT, GRUEN, BLAU = (176, 182, 190), (128, 134, 144), (44, 48, 56), (240, 200, 60), (206, 62, 50), (96, 220, 130), (70, 130, 200)
WELTFARBE = P.FARBE


def moebel(zeichne, was=None, unten=0, stellen=()):
    """Baustein aus zeichne(room, d, im, a, b, c, e): a, b, c, e = Rechteck in Pixeln. was = dritte Angabe der Stelle „geraet“"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        if was: room.spot("geraet", (a + c) / 2, (b + e) / 2, was)
        for art, u, v, *mehr in stellen: room.spot(art, a + u * T, b + v * T, *mehr)
        room.add(e + unten, lambda d, im: zeichne(room, d, im, a, b, c, e))
    return item


def schirm(d, a, b, c, e, i=0, an=(60, 120, 170)):
    """Bildschirm mit Bild: Kamera, Kurve, Balken, Plan"""
    d.rectangle([a, b, c, e], fill=(18, 20, 26), outline=INK); a, b, c, e = a + 2, b + 2, c - 2, e - 2; k = i % 5
    if c - a < 3 or e - b < 3: return
    if k == 0: d.rectangle([a, b, c, e], fill=(86, 104, 112)); d.polygon([(a, e), ((a + c) / 2 - 2, b + 2), ((a + c) / 2 + 2, b + 2), (c, e)], fill=(150, 152, 146)); d.point((c - 1, b + 1), fill=ROT)
    elif k == 1: d.rectangle([a, b, c, e], fill=(24, 44, 40)); d.line([(a + (c - a) * q / 5, e - (e - b) * (0.25 + 0.5 * ((q * 7 + i) % 5) / 5)) for q in range(6)], fill=GRUEN)
    elif k == 2:
        d.rectangle([a, b, c, e], fill=(26, 34, 52))
        for q in range(int(a) + 1, int(c), 4): d.line([(q, e), (q, e - 2 - (q * 5 + i * 3) % max(1, int(e - b - 2)))], fill=[(96, 170, 230), GELB, (230, 120, 80)][(q + i) % 3], width=2)
    elif k == 3: d.rectangle([a, b, c, e], fill=(70, 96, 70)); d.line([(a, (b + e) / 2), (c, (b + e) / 2 - 2)], fill=(190, 184, 160), width=2); d.rectangle([a + 2, b + 1, a + 6, b + 4], fill=(150, 90, 60))
    else: d.rectangle([a, b, c, e], fill=an); d.rectangle([a + 1, b + 1, (a + c) / 2, b + 2], fill=(220, 236, 246)); d.line([(a + 1, e - 2), (c - 2, e - 2)], fill=(200, 224, 240))


# ---------- Leitstand, Büro, Server ----------
def lagewand():
    def z(room, d, im, a, b, c, e):
        room.shadow(a, e - 16, c, e - 4); d.rectangle([a, e - 78, c - 1, e - 4], fill=(30, 33, 41), outline=INK); d.rectangle([a, e - 14, c - 1, e - 4], fill=(50, 55, 66), outline=INK); d.line([(a + 2, e - 76), (c - 3, e - 76)], fill=(84, 92, 108))
        m = (a + c) / 2; pl = (m - 54, e - 73, m + 54, e - 19); d.rectangle(pl, fill=(16, 20, 28), outline=(96, 104, 120))
        x0, y0, x1, y1 = 141 / 1.28, 60 / 1.28, 590 / 1.28, 502 / 1.28; k = 50 / (y1 - y0); q = lambda u: [(m + (p[0] - (x0 + x1) / 2) * k * 1.7, pl[1] + 2 + (p[1] - y0) * k) for p in u]       # Lageplan: die fünf Bereiche der JSON, Gangnetz, Tore
        import karte as K
        for w, u in K.zonen().items(): d.polygon(q(u), fill=dark(WELTFARBE[w], 0.62), outline=lite(WELTFARBE[w], 20))
        for s in P.STRAENGE: d.line(q(s["pts"]), fill=(236, 240, 244))
        for i, t in enumerate(P.TORE): u, v = q([t["at"]])[0]; d.rectangle([u - 1, v - 1, u + 1, v + 1], fill=GRUEN if i != 5 else GELB)
        i = 0
        for u0, u1 in ((a + 4, pl[0] - 3), (pl[2] + 3, c - 5)):
            n = max(1, int((u1 - u0) / 27)); br = (u1 - u0) / n
            for r in range(3):
                for j in range(n): schirm(d, u0 + j * br + 1, e - 73 + r * 18, u0 + (j + 1) * br - 1, e - 57 + r * 18, i * 3 + r + (i // 4)); i += 1
        for j, qx in enumerate(range(int(a) + 8, int(c) - 6, 16)): d.rectangle([qx, e - 11, qx + 5, e - 8], fill=[GRUEN, GRUEN, GELB, GRUEN, BLAU][j % 5])
    def item(room, x, y, w, h):
        room.spot("bildschirm", (x + w / 2) * T, (y + 0.1) * T, "lagewand", round(w - 0.2, 2), 2.2, round(x + w / 2 + OX, 2), y + h + OY + 0.5); moebel(z)(room, x, y, w, h)
    return item


def pult(rollen, farbe=(86, 94, 108), monitore=2):
    """Leitstandspult: Schirme an der Nordkante, die Leute sitzen südlich davon (eine Rolle je Platz)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T; n = len(rollen); plaetze = [a + (c - a) * (i + 0.5) / n for i in range(n)]
        for q, r in zip(plaetze, rollen): room.spot("personal", q, e + 14, r); room.spot("sitz", q, e + 14)
        def z(d, im):
            room.shadow(a, b + 8, c, e); box(d, a + 1, b + 16, c - 1, e - 2, 13, lite(farbe, 26), farbe); d.line([(a + 2, e - 6), (c - 3, e - 6)], fill=(60, 180, 230))
            for i, q in enumerate(plaetze):
                br = min(26, (c - a) / n / monitore - 2)
                for j in range(monitore): u = q + (j - monitore / 2) * (br + 1); d.rectangle([u + br / 2 - 2, b + 6, u + br / 2 + 2, b + 10], fill=DUNKEL); schirm(d, u, b - 14, u + br, b + 7, i * 3 + j * 2 + int(x))
                d.rectangle([q - 11, b + 12, q + 7, b + 17], fill=(210, 214, 220), outline=INK); d.ellipse([q + 10, b + 12, q + 15, b + 17], fill=(230, 232, 236), outline=INK)
                if i % 2 == 0: d.rectangle([q - 20, b + 9, q - 16, b + 15], fill=(236, 90, 70), outline=INK)
        def stuhl(d, im):
            for q in plaetze: room.shadow(q - 9, e + 10, q + 9, e + 22, 1); d.rounded_rectangle([q - 9, e + 6, q + 9, e + 19], 4, fill=(60, 66, 78), outline=INK); d.rounded_rectangle([q - 10, e + 15, q + 10, e + 27], 4, fill=(74, 82, 96), outline=INK); d.line([(q - 6, e + 18), (q + 6, e + 18)], fill=(110, 118, 134))
        room.add(e, z); room.add(e + 27, stuhl)
    return item


def chefschreibtisch():
    def z(room, d, im, a, b, c, e):
        m = (a + c) / 2; d.rounded_rectangle([m - 12, b - 26, m + 12, b + 4], 6, fill=(96, 50, 36), outline=INK); d.rounded_rectangle([m - 9, b - 22, m + 9, b - 2], 5, fill=(128, 70, 48))      # Ledersessel hinter dem Tisch
        room.shadow(a, b + 8, c, e); box(d, a + 1, b + 14, c - 1, e - 2, 16, (150, 96, 58), (112, 68, 40))
        d.rectangle([a + 8, b + 2, c - 8, e - 22], outline=(196, 152, 90)); d.rectangle([a + 6, e - 15, a + 26, e - 4], outline=(76, 44, 26)); d.rectangle([c - 27, e - 15, c - 7, e - 4], outline=(76, 44, 26))
        d.rectangle([a + 10, b - 14, a + 34, b + 4], fill=(40, 44, 52), outline=INK); d.rectangle([a + 20, b + 4, a + 24, b + 8], fill=(40, 44, 52))
        d.rectangle([m - 8, b + 4, m + 6, b + 13], fill=(250, 250, 244), outline=(160, 156, 146)); d.line([(m - 5, b + 7), (m + 3, b + 7)], fill=(120, 120, 130)); d.line([(m + 9, b + 12), (m + 14, b + 3)], fill=(40, 60, 130), width=2)
        d.rectangle([c - 26, b + 6, c - 16, b + 9], fill=(196, 160, 70), outline=INK); d.line([(c - 21, b + 6), (c - 21, b - 6)], fill=(196, 160, 70), width=2); d.pieslice([c - 32, b - 16, c - 10, b + 4], 180, 360, fill=(60, 130, 86), outline=INK)      # Messinglampe
    return moebel(z, "schreibtisch", stellen=(("sitz", 1.5, -0.25), ("personal", 1.5, -0.25, "eigentuemer")))


def parkmodell():
    """Vitrine mit dem Park im Kleinen"""
    import karte as K
    def z(room, d, im, a, b, c, e):
        room.shadow(a, b + 8, c, e); box(d, a + 2, b + 20, c - 2, e - 2, 18, (126, 84, 54), (96, 62, 40)); x0, y0, br = 134 / 1.28, 60 / 1.28, 456 / 1.28
        q = lambda u: [(a + 6 + (p[0] - x0) / br * (c - a - 12), b + 5 + (p[1] - y0) / br * (e - b - 26)) for p in u]; d.rectangle([a + 4, b + 3, c - 4, e - 20], fill=(96, 128, 84), outline=INK)
        for w, u in K.zonen().items(): d.polygon(q(u), fill=misch(WELTFARBE[w], (120, 130, 100), 0.35), outline=dark(WELTFARBE[w], 0.6))
        for k, f, hoch in (("pyramide", (222, 190, 110), 9), ("leuchtturm", (236, 236, 230), 14), ("polarhalle", (196, 220, 236), 6), ("giesshalle", (140, 72, 56), 6), ("turbinenhalle", (120, 80, 64), 5)):
            o = K.orte().get(k)
            if o: u, v = q([[(o["rect"][0] + o["rect"][2]) / 2, (o["rect"][1] + o["rect"][3]) / 2]])[0]; d.polygon([(u - 5, v + 2), (u, v - hoch), (u + 5, v + 2)] if k == "pyramide" else [(u - 3, v + 2), (u - 2, v - hoch), (u + 2, v - hoch), (u + 3, v + 2)], fill=f, outline=INK)
        d.rectangle([a + 4, b - 10, c - 4, e - 20], outline=(206, 230, 238)); d.line([(a + 10, b + 8), (a + 24, b - 8)], fill=(236, 246, 250)); d.line([(a + 16, b + 8), (a + 30, b - 8)], fill=(236, 246, 250))
    return moebel(z, "parkmodell")


def tresor():
    def z(room, d, im, a, b, c, e): room.shadow(a + 3, b + 8, c - 3, e); box(d, a + 3, b + 16, c - 3, e - 2, 26, (98, 106, 116), (74, 82, 92)); d.rectangle([a + 7, e - 24, c - 7, e - 6], outline=(130, 138, 150)); d.ellipse([a + 11, e - 20, a + 21, e - 10], fill=(200, 204, 210), outline=INK); d.line([(a + 16, e - 20), (a + 16, e - 10)], fill=INK)
    return moebel(z, "tresor")


def rack(hoch=62):
    """Serverschränke in einer Reihe, Front nach Süden"""
    def z(room, d, im, a, b, c, e):
        room.shadow(a, e - 14, c, e)
        for i, q in enumerate(range(int(a), int(c) - T // 2, T)):
            d.rectangle([q + 1, e - hoch, q + T - 2, e - hoch + 10], fill=(74, 80, 92), outline=INK); d.rectangle([q + 1, e - hoch + 10, q + T - 2, e - 2], fill=(30, 33, 40), outline=INK)
            for j, v in enumerate(range(int(e) - hoch + 13, int(e) - 7, 5)):
                d.rectangle([q + 4, v, q + T - 6, v + 3], fill=(50, 55, 66)); r = N.hash2(q, v, 21)
                for k in range(3):
                    if N.hash2(q + k, v, 22) < 0.75: d.point((q + 7 + k * 3, v + 1), fill=[GRUEN, (90, 180, 250), GELB][int(r * 9 + k) % 3]); d.point((q + 8 + k * 3, v + 1), fill=[GRUEN, (90, 180, 250), GELB][int(r * 9 + k) % 3])
    return moebel(z, "serverschrank")


def schrankreihe(col=(196, 202, 210), was="schrank", lichter=True, hoch=58):
    """Technikschränke, Batteriepuffer, Umluftkühler"""
    def z(room, d, im, a, b, c, e):
        room.shadow(a, e - 14, c, e)
        for i, q in enumerate(range(int(a), int(c) - T // 2, T)):
            d.rectangle([q + 1, e - hoch, q + T - 2, e - hoch + 9], fill=lite(col, 16), outline=INK); d.rectangle([q + 1, e - hoch + 9, q + T - 2, e - 2], fill=col, outline=INK); d.line([(q + 3, e - hoch + 11), (q + 3, e - 4)], fill=lite(col, 30))
            if was == "batterie":
                for v in range(int(e) - hoch + 14, int(e) - 8, 11): d.rectangle([q + 6, v, q + T - 7, v + 8], fill=(60, 68, 80), outline=INK); d.rectangle([q + 8, v + 2, q + 8 + (i * 5 + v) % 13 + 3, v + 6], fill=GRUEN)
            elif was == "umluftkuehler":
                for v in range(int(e) - 36, int(e) - 6, 4): d.line([(q + 6, v), (q + T - 7, v)], fill=dark(col, 0.6))
                d.ellipse([q + 8, e - hoch + 12, q + T - 9, e - hoch + 25], fill=(60, 66, 76), outline=INK)
            else:
                d.rectangle([q + 7, e - hoch + 14, q + T - 8, e - hoch + 23], fill=(30, 40, 36), outline=INK); d.line([(q + 9, e - hoch + 20), (q + 13, e - hoch + 17), (q + 17, e - hoch + 19), (q + 21, e - hoch + 16)], fill=GRUEN); d.rectangle([q + T - 9, e - 28, q + T - 7, e - 18], fill=DUNKEL)
            if lichter: d.point((q + 8, e - hoch + 12), fill=GRUEN); d.point((q + 11, e - hoch + 12), fill=GELB if i % 2 else GRUEN)
    return moebel(z, was)


def flaschen(col=ROT, was="loeschgas", n=3):
    def z(room, d, im, a, b, c, e):
        for i in range(n * round((c - a) / T)):
            q = a + 2 + i * (c - a - 4) / (n * round((c - a) / T)); room.shadow(q, e - 10, q + 9, e - 2, 1); d.rounded_rectangle([q, e - 42, q + 9, e - 3], 4, fill=col, outline=INK); d.line([(q + 2, e - 36), (q + 2, e - 6)], fill=lite(col, 60)); d.rectangle([q + 3, e - 47, q + 6, e - 42], fill=STAHL, outline=INK)
        d.line([(a + 1, e - 24), (c - 2, e - 24)], fill=(90, 94, 102), width=2)
    return moebel(z, was)


# ---------- Fahrzeuge ----------
def kart(face="s", col=(226, 90, 60)):
    """Elektrokart mit vier Sitzen: s = von vorn (1 x 2 Felder), n = von hinten, e / w = von der Seite (2 x 1)"""
    def z(room, d, im, a, b, c, e):
        if face in "ns":
            m = (a + c) / 2; room.shadow(a + 2, b + 14, c - 2, e - 4); d.rounded_rectangle([a + 3, b + 8, c - 3, e - 6], 5, fill=dark(col, 0.8), outline=INK)
            for q in (a + 1, c - 6):
                for v in (b + 14, e - 18): d.rectangle([q, v, q + 5, v + 12], fill=(30, 32, 36), outline=INK)
            for v in (b + 14, b + 32): d.rounded_rectangle([a + 6, v, c - 6, v + 13], 3, fill=(60, 64, 72), outline=INK); d.line([(m, v + 1), (m, v + 12)], fill=INK); d.rectangle([a + 7, v, c - 7, v + 3], fill=(92, 98, 110))
            d.rounded_rectangle([a + 4, e - 16, c - 4, e - 4], 4, fill=col, outline=INK); d.line([(a + 7, e - 14), (c - 8, e - 14)], fill=lite(col, 50))
            for q in (a + 7, c - 11): d.rectangle([q, e - 10, q + 4, e - 7], fill=(255, 246, 200) if face == "s" else (226, 60, 50), outline=INK)
            if face == "s": d.line([(m - 5, e - 22), (m + 5, e - 22)], fill=INK, width=2)
            for q in (a + 5, c - 6): d.line([(q, b + 12), (q, b - 12)], fill=(60, 64, 72), width=2); d.line([(q, e - 16), (q, b + 18)], fill=(60, 64, 72), width=1)
            d.rounded_rectangle([a + 2, b - 14, c - 2, b + 16], 4, fill=(236, 238, 240), outline=INK); d.rectangle([a + 5, b - 11, c - 5, b - 8], fill=col); d.line([(a + 6, b + 12), (c - 6, b + 12)], fill=(200, 204, 210))
        else:
            r = 1 if face == "e" else -1; m = (a + c) / 2; X = lambda q: m + r * q; R = lambda u, v, w_, y1: [min(X(u), X(w_)), v, max(X(u), X(w_)), y1]
            room.shadow(a + 3, b + 12, c - 3, e - 3); d.rounded_rectangle(R(-28, e - 17, 28, e - 6), 4, fill=col, outline=INK); d.line([(X(-25), e - 15), (X(25), e - 15)], fill=lite(col, 50))
            for q in (-19, 17): d.ellipse([X(q) - 6, e - 12, X(q) + 6, e], fill=(30, 32, 36), outline=INK); d.ellipse([X(q) - 2, e - 8, X(q) + 2, e - 4], fill=(150, 154, 162))
            for q in (-17, 2): d.rounded_rectangle(R(q, e - 24, q + 13, e - 16), 2, fill=(60, 64, 72), outline=INK); d.rounded_rectangle(R(q - 3, e - 34, q + 1, e - 17), 2, fill=(92, 98, 110), outline=INK)
            for q in (-25, 20): d.line([(X(q), e - 17), (X(q), e - 44)], fill=(60, 64, 72), width=2)
            d.rounded_rectangle(R(-29, e - 50, 26, e - 42), 3, fill=(236, 238, 240), outline=INK); d.line([(X(-26), e - 44), (X(23), e - 44)], fill=col); d.line([(X(16), e - 24), (X(13), e - 30)], fill=INK, width=2); d.rectangle(R(26, e - 14, 29, e - 11), fill=(255, 246, 200), outline=INK)
    return moebel(z, "kart")


def transporter(col=(236, 238, 240), ladung=True, was="transporter"):
    """Elektrotransporter mit Pritsche, von der Seite (3 x 1 Felder)"""
    def z(room, d, im, a, b, c, e):
        room.shadow(a + 3, b + 12, c - 3, e - 2); d.rectangle([a + 3, e - 16, c - 30, e - 8], fill=STAHL2, outline=INK)
        d.polygon([(c - 32, e - 8), (c - 32, e - 42), (c - 14, e - 42), (c - 4, e - 24), (c - 4, e - 8)], fill=col, outline=INK); d.polygon([(c - 28, e - 38), (c - 15, e - 38), (c - 8, e - 24), (c - 28, e - 24)], fill=(120, 176, 206), outline=INK); d.line([(c - 32, e - 16), (c - 4, e - 16)], fill=GELB, width=3)
        for q in (a + 16, c - 18): d.ellipse([q - 7, e - 13, q + 7, e + 1], fill=(30, 32, 36), outline=INK); d.ellipse([q - 3, e - 9, q + 3, e - 3], fill=(150, 154, 162))
        if ladung:
            for i, q in enumerate(range(int(a) + 5, int(c) - 46, 15)): k = [(206, 170, 116), (90, 140, 190), (196, 84, 66)][i % 3]; d.rectangle([q, e - 30, q + 13, e - 17], fill=k, outline=INK); d.line([(q + 6, e - 30), (q + 6, e - 17)], fill=dark(k, 0.75))
            d.rectangle([a + 12, e - 43, a + 26, e - 31], fill=(214, 182, 130), outline=INK)
    return moebel(z, was)


def kehrmaschine():
    def z(room, d, im, a, b, c, e):
        room.shadow(a + 4, b + 12, c - 4, e - 2); d.rounded_rectangle([a + 6, e - 34, c - 16, e - 8], 5, fill=(60, 150, 150), outline=INK); d.rectangle([a + 10, e - 30, a + 30, e - 20], fill=(40, 46, 54), outline=INK); d.line([(c - 26, e - 34), (c - 18, e - 48), (c - 8, e - 48)], fill=(60, 64, 72), width=3)
        for q in (a + 14, c - 24): d.ellipse([q - 5, e - 10, q + 5, e], fill=(30, 32, 36), outline=INK)
        d.ellipse([c - 22, e - 14, c - 2, e - 1], fill=(240, 200, 60), outline=INK)
        for q in range(8): t = q * math.tau / 8; d.line([(c - 12, e - 7), (c - 12 + math.cos(t) * 9, e - 7 + math.sin(t) * 6)], fill=(150, 110, 30))
    return moebel(z, "reinigungsmaschine")


def ladesaeule():
    def z(room, d, im, a, b, c, e):
        m = (a + c) / 2; room.shadow(m - 7, e - 12, m + 7, e - 3); d.rounded_rectangle([m - 7, e - 46, m + 7, e - 4], 3, fill=(236, 240, 242), outline=INK); d.rectangle([m - 5, e - 42, m + 5, e - 33], fill=(26, 40, 36), outline=INK); d.polygon([(m + 1, e - 42), (m - 3, e - 37), (m, e - 37), (m - 1, e - 33), (m + 3, e - 39), (m, e - 39)], fill=GRUEN); d.line([(m - 7, e - 28), (m + 7, e - 28)], fill=GRUEN, width=2); d.arc([m - 12, e - 26, m + 2, e - 6], 40, 200, fill=(30, 30, 34), width=2)
    return moebel(z, "ladestation")


# ---------- Lager ----------
WARE = {"kuehl": [(120, 176, 90), (232, 232, 226), (206, 82, 62), (240, 206, 110), (150, 196, 220)], "frost": [(226, 240, 248), (150, 196, 226), (200, 224, 238)], "trocken": [(206, 170, 116), (190, 150, 98), (220, 188, 136), (176, 186, 150)],
        "getraenke": [(60, 110, 190), (206, 62, 50), (70, 150, 90), (240, 200, 60)], "reinigung": [(70, 160, 200), (240, 240, 236), (240, 160, 60), (120, 190, 120)]}


def ware(d, a, e, br, hoch, art, seed):
    """Ein Stapel Ware auf einem Regalboden, Unterkante e"""
    f = WARE.get(art) or [WELTFARBE[art], misch(WELTFARBE[art], (214, 184, 134), 0.55), (206, 170, 116), lite(WELTFARBE[art], 40)]; r = N.rnd(seed); q = a
    while q < a + br - 6:
        w = min(int(r.integers(8, 17)), int(a + br - q - 1)); h = int(r.integers(max(5, hoch // 2), hoch + 1)); c = f[int(r.integers(0, len(f)))]
        if r.random() < 0.9:
            d.rectangle([q, e - h, q + w - 1, e], fill=c, outline=INK)
            if art == "getraenke":
                for u in range(int(q) + 2, int(q + w) - 2, 4): d.rectangle([u, e - h - 3, u + 1, e - h], fill=(150, 90, 50))
            elif art in ("trocken", "maschinen", "hafen", "dschungel", "polar") and w > 9: d.line([(q + w // 2, e - h + 1), (q + w // 2, e - 1)], fill=dark(c, 0.78)); d.rectangle([q + 2, e - h + 2, q + 5, e - h + 4], fill=(246, 246, 238))
            elif art == "frost": d.line([(q + 1, e - h + 1), (q + w - 3, e - h + 1)], fill=(255, 255, 255))
        q += w


def regal(art="trocken", hoch=64, pfosten=(70, 110, 180), balken=(232, 130, 50)):
    """Schwerlastregal, Front nach Süden: drei Ebenen Ware"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T; room.spot("regal", (a + c) / 2, (b + e) / 2, art)
        def z(d, im):
            room.shadow(a, e - 16, c, e); d.rectangle([a + 1, e - hoch, c - 2, e - 4], fill=(56, 58, 62)); eb = (hoch - 8) / 3
            for i in range(3):
                v = e - 6 - i * eb
                for j in range(w): ware(d, a + 3 + j * T, v - 2, T - 5, int(eb) - 5, art, int((x + j) * 131 + y * 17 + i * 7))
                d.rectangle([a, v - 1, c - 1, v + 2], fill=balken, outline=dark(balken, 0.6))
            for q in range(int(a), int(c) + 1, 2 * T): u = min(q, c - 4); d.rectangle([u, e - hoch - 2, u + 3, e - 2], fill=pfosten, outline=INK)
        room.add(e, z)
    return item


def palette(art="trocken", folie=True):
    def z(room, d, im, a, b, c, e):
        room.shadow(a + 2, b + 10, c - 2, e - 2); d.rectangle([a + 2, e - 8, c - 3, e - 3], fill=(176, 136, 86), outline=INK)
        for q in (a + 4, (a + c) / 2 - 2, c - 8): d.rectangle([q, e - 6, q + 4, e - 3], fill=(120, 88, 52))
        for i in range(2): ware(d, a + 3, e - 9 - i * 14, c - a - 6, 13, art, int(a * 3 + b + i))
        if folie: d.line([(a + 6, e - 12), (a + 12, e - 34)], fill=(240, 246, 250)); d.line([(a + 12, e - 12), (a + 18, e - 34)], fill=(240, 246, 250))
    return moebel(z, "palette")


def stapler(col=(236, 178, 46)):
    """Gabelstapler mit Palette, von der Seite (2 x 1)"""
    def z(room, d, im, a, b, c, e):
        room.shadow(a + 2, b + 12, c - 2, e - 2); d.rectangle([a + 1, e - 9, a + 24, e - 6], fill=DUNKEL); d.rectangle([a + 2, e - 22, a + 20, e - 10], fill=(206, 170, 116), outline=INK); d.rectangle([a + 21, e - 56, a + 25, e - 6], fill=(70, 74, 82), outline=INK)
        d.rounded_rectangle([a + 26, e - 28, c - 3, e - 7], 4, fill=col, outline=INK); d.line([(a + 29, e - 26), (c - 6, e - 26)], fill=lite(col, 50)); d.rectangle([a + 36, e - 36, a + 48, e - 27], fill=(50, 54, 62), outline=INK)
        for q in (a + 28, c - 8): d.line([(q, e - 27), (q, e - 54)], fill=DUNKEL, width=2)
        d.rectangle([a + 26, e - 58, c - 5, e - 53], fill=dark(col, 0.8), outline=INK); d.ellipse([a + 40, e - 63, a + 46, e - 58], fill=(255, 150, 50), outline=INK)
        for q in (a + 32, c - 12): d.ellipse([q - 6, e - 12, q + 6, e], fill=(30, 32, 36), outline=INK); d.ellipse([q - 2, e - 8, q + 2, e - 4], fill=(150, 154, 162))
    return moebel(z, "gabelstapler")


def rollwagen(art="trocken"):
    def z(room, d, im, a, b, c, e):
        room.shadow(a + 4, b + 14, c - 4, e - 2); d.rectangle([a + 4, e - 10, c - 5, e - 6], fill=STAHL2, outline=INK); ware(d, a + 5, e - 11, c - a - 11, 16, art, int(a + b * 7)); ware(d, a + 5, e - 27, c - a - 11, 12, art, int(a + b * 9))
        for q in range(int(a) + 4, int(c) - 3, 6): d.line([(q, e - 44), (q, e - 7)], fill=(190, 196, 204))
        for v in (e - 44, e - 28): d.line([(a + 4, v), (c - 5, v)], fill=(190, 196, 204), width=2)
        for q in (a + 7, c - 8): d.ellipse([q - 3, e - 6, q + 3, e], fill=(30, 32, 36))
    return moebel(z, "rollwagen")


def rollenbahn():
    """Rollenbahn von der Rampe zu den Kühlräumen, darauf Kisten"""
    def z(room, d, im, a, b, c, e):
        room.shadow(a, b + 12, c, e - 4)
        for q in range(int(a) + 6, int(c), 48): d.rectangle([q, e - 14, q + 4, e - 2], fill=STAHL2, outline=INK)
        d.rectangle([a, e - 26, c - 1, e - 12], fill=(70, 110, 180), outline=INK); d.rectangle([a + 1, e - 23, c - 2, e - 16], fill=(52, 56, 64))
        for q in range(int(a) + 3, int(c) - 3, 6): d.line([(q, e - 23), (q, e - 16)], fill=(190, 196, 204), width=2)
        for i, q in enumerate(range(int(a) + 12, int(c) - 24, 41)): k = [(206, 170, 116), (120, 176, 90), (232, 232, 226), (206, 82, 62), (150, 196, 220)][i % 5]; d.rectangle([q, e - 38 + i % 2 * 4, q + 19, e - 19], fill=k, outline=INK); d.line([(q + 9, e - 37 + i % 2 * 4), (q + 9, e - 20)], fill=dark(k, 0.78))
    return moebel(z, "rollenbahn")


def warenannahme():
    """Annahmetisch mit Waage, Handscanner und Bildschirm: zwei Personen prüfen Menge, Temperatur, Haltbarkeit"""
    def z(room, d, im, a, b, c, e):
        room.shadow(a, b + 8, c, e); box(d, a + 1, b + 14, c - 1, e - 2, 14, (206, 208, 206), (150, 154, 158)); d.rectangle([a + 6, b - 2, a + 30, b + 10], fill=(120, 126, 134), outline=INK); d.rectangle([a + 9, b - 14, a + 27, b - 1], fill=(206, 170, 116), outline=INK)
        schirm(d, c - 40, b - 16, c - 14, b + 4, 4); d.rectangle([c - 58, b + 2, c - 46, b + 10], fill=(250, 250, 244), outline=(150, 150, 140)); d.rectangle([a + 40, b + 2, a + 46, b + 10], fill=GELB, outline=INK)
    return moebel(z, "warenannahme", stellen=(("personal", 0.7, -0.45, "warenannahme"), ("personal", 2.3, -0.45, "warenannahme"), ("theke", 1.5, 1.5)))


# ---------- Kälte, Wasser ----------
def kaeltesatz(col=(70, 130, 190)):
    """Ein Maschinensatz: Verdichter mit Motor, liegender Sammler, Schaltkasten auf einem Rahmen (4 x 2 Felder)"""
    def z(room, d, im, a, b, c, e):
        room.shadow(a + 2, b + 14, c - 2, e - 2); d.rectangle([a + 2, e - 10, c - 3, e - 3], fill=GELB, outline=INK)
        for q in range(int(a) + 4, int(c) - 10, 14): d.polygon([(q, e - 4), (q + 6, e - 4), (q + 11, e - 9), (q + 5, e - 9)], fill=DUNKEL)
        d.rounded_rectangle([a + 6, b - 6, c - 34, b + 20], 12, fill=col, outline=INK); d.line([(a + 14, b), (c - 44, b)], fill=lite(col, 60), width=3)
        for q in (a + 26, a + 58): d.line([(q, b - 5), (q, b + 19)], fill=dark(col, 0.6), width=2)
        d.rounded_rectangle([a + 6, e - 36, a + 46, e - 10], 6, fill=STAHL, outline=INK)
        for q in range(int(a) + 11, int(a) + 44, 5): d.line([(q, e - 33), (q, e - 13)], fill=(130, 136, 146))
        d.ellipse([a + 42, e - 42, a + 74, e - 9], fill=dark(col, 0.85), outline=INK); d.ellipse([a + 51, e - 33, a + 65, e - 18], fill=(150, 156, 166), outline=INK)
        d.line([(a + 58, e - 40), (a + 58, b + 20)], fill=(196, 120, 70), width=5); d.line([(a + 20, e - 36), (a + 20, b + 20)], fill=(120, 190, 226), width=5)
        d.rectangle([c - 30, b - 16, c - 6, e - 10], fill=(214, 218, 222), outline=INK); schirm(d, c - 27, b - 12, c - 9, b + 2, 1)
        for i, f in enumerate((GRUEN, GELB, ROT)): d.ellipse([c - 27 + i * 7, b + 6, c - 23 + i * 7, b + 10], fill=f if i == 0 else dark(f, 0.45))
        d.ellipse([a + 74, b - 14, a + 84, b - 4], fill=(250, 250, 246), outline=INK); d.line([(a + 79, b - 9), (a + 82, b - 12)], fill=ROT)
    return moebel(z, "kaeltemaschine")


def waermetauscher():
    def z(room, d, im, a, b, c, e):
        room.shadow(a + 2, b + 12, c - 2, e - 2); d.rectangle([a + 3, e - 44, a + 9, e - 4], fill=(60, 66, 78), outline=INK); d.rectangle([c - 10, e - 44, c - 4, e - 4], fill=(60, 66, 78), outline=INK)
        for i, q in enumerate(range(int(a) + 10, int(c) - 11, 3)): d.line([(q, e - 41), (q, e - 7)], fill=[(206, 212, 220), (150, 158, 168)][i % 2], width=2)
        for v, f in ((e - 38, (206, 84, 58)), (e - 14, (70, 140, 206))): d.rectangle([a - 4, v, a + 3, v + 7], fill=f, outline=INK); d.rectangle([c - 4, v, c + 3, v + 7], fill=f, outline=INK)
        d.line([(a + 6, e - 47), (c - 7, e - 47)], fill=STAHL, width=3)
    return moebel(z, "waermetauscher")


def filterkessel(col=(84, 146, 200)):
    """Druckfilter, 2 x 2 Felder"""
    def z(room, d, im, a, b, c, e):
        room.shadow(a + 4, b + 24, c - 4, e - 2, 1); d.rectangle([a + 6, b - 4, c - 7, e - 16], fill=col); d.ellipse([a + 6, e - 30, c - 7, e - 4], fill=col, outline=INK); d.rectangle([a + 7, b + 4, c - 8, e - 17], fill=col); d.line([(a + 6, b), (a + 6, e - 17)], fill=INK); d.line([(c - 7, b), (c - 7, e - 17)], fill=INK)
        d.line([(a + 13, b + 8), (a + 13, e - 14)], fill=lite(col, 60), width=4); d.line([(c - 13, b + 8), (c - 13, e - 14)], fill=dark(col, 0.75), width=5); d.ellipse([a + 6, b - 16, c - 7, b + 12], fill=lite(col, 34), outline=INK)
        for v in (b + 18, b + 34): d.arc([a + 6, v - 12, c - 7, v + 12], 0, 180, fill=dark(col, 0.6), width=2)
        m = (a + c) / 2; d.ellipse([m - 7, b - 8, m + 7, b + 3], fill=STAHL, outline=INK); d.ellipse([m - 7, b + 22, m + 7, b + 36], fill=(250, 250, 246), outline=INK); d.line([(m, b + 29), (m + 4, b + 25)], fill=ROT, width=2); d.rectangle([c - 8, e - 22, c + 4, e - 15], fill=(60, 150, 200), outline=INK)
    return moebel(z, "filter")


def beckenrand():
    """Zisterne: Betonrand mit Geländer; das Wasser selbst malt der Boden („becken“)"""
    def z(room, d, im, a, b, c, e):
        for r, f in (((a - 5, b - 5, c + 4, b + 1), (206, 206, 198)), ((a - 5, b - 5, a + 1, e + 4), (196, 196, 188)), ((c - 2, b - 5, c + 4, e + 4), (176, 176, 168)), ((a - 5, e - 2, c + 4, e + 4), (186, 186, 178))): d.rectangle(r, fill=f, outline=INK)
        d.rectangle([a + 2, b + 2, c - 3, b + 8], fill=(36, 92, 122)); d.line([(a - 2, b - 26), (c + 1, b - 26)], fill=GELB, width=2); d.line([(a - 2, b - 16), (c + 1, b - 16)], fill=GELB, width=1)
        for q in range(int(a) - 2, int(c) + 2, 32): d.line([(q, b - 26), (q, b - 2)], fill=GELB, width=2)
        d.line([(c - 22, b - 8), (c - 22, b + 22)], fill=STAHL, width=2); d.line([(c - 12, b - 8), (c - 12, b + 22)], fill=STAHL, width=2)
        for v in range(int(b) - 4, int(b) + 22, 6): d.line([(c - 22, v), (c - 12, v)], fill=STAHL)
        d.rectangle([a + 8, b + 8, a + 12, e - 8], fill=(250, 250, 246), outline=INK)
        for v in range(int(b) + 12, int(e) - 10, 8): d.line([(a + 8, v), (a + 12, v)], fill=ROT)
    return moebel(z, "zisterne", unten=-900)


def labor():
    def z(room, d, im, a, b, c, e):
        room.shadow(a, b + 8, c, e); box(d, a + 1, b + 14, c - 1, e - 2, 14, (240, 244, 246), (196, 206, 214))
        for i, q in enumerate(range(int(a) + 8, int(c) - 40, 9)): f = [(96, 190, 220), (150, 210, 130), (240, 190, 90), (220, 120, 140)][i % 4]; d.rectangle([q, b - 6, q + 4, b + 7], fill=(230, 240, 244), outline=INK); d.rectangle([q + 1, b, q + 3, b + 6], fill=f)
        d.rectangle([c - 36, b - 2, c - 24, b + 8], fill=(60, 64, 72), outline=INK); d.line([(c - 30, b - 2), (c - 27, b - 14)], fill=(60, 64, 72), width=4); schirm(d, c - 21, b - 14, c - 3, b + 5, 2)
    return moebel(z, "labor", stellen=(("personal", 1.0, 1.45, "labor"),))


def rohrsatz(farben=((58, 130, 196), (96, 180, 214)), hoehe=16):
    """Bodenrohre längs mit Ventilen (nur Bild und Hindernis)"""
    def z(room, d, im, a, b, c, e):
        for i, f in enumerate(farben):
            v = b + 8 + i * 13; room.shadow(a, v, c, v + 6); d.rectangle([a, v, c - 1, v + 8], fill=f, outline=INK); d.line([(a + 1, v + 2), (c - 2, v + 2)], fill=lite(f, 60))
            for q in range(int(a) + 14 + i * 9, int(c) - 6, 40): d.rectangle([q, v - 2, q + 5, v + 10], fill=dark(f, 0.7), outline=INK); d.ellipse([q - 3, v - 10, q + 8, v - 3], outline=ROT, width=2)
    return moebel(z, "ventil")


# ---------- Umkleiden, Pause ----------
def spinde(col=(110, 156, 150)):
    """Freistehende Spindreihe, Front nach Süden"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        for i in range(w): room.spot("spind", a + (i + 0.5) * T, e + 14)
        def z(d, im):
            room.shadow(a, e - 14, c, e); d.rectangle([a, e - 62, c - 1, e - 53], fill=lite(col, 26), outline=INK)
            for i, q in enumerate(range(int(a), int(c) - 8, 16)):
                f = [col, lite(col, 14), dark(col, 0.9)][int(N.hash2(q, int(b), 31) * 3)]; d.rectangle([q, e - 53, q + 15, e - 3], fill=f, outline=INK); d.rectangle([q + 11, e - 30, q + 12, e - 24], fill=(230, 232, 236))
                for v in (e - 49, e - 46, e - 43): d.line([(q + 4, v), (q + 11, v)], fill=dark(f, 0.65))
                if N.hash2(q, int(b), 32) < 0.25: d.rectangle([q + 5, e - 39, q + 10, e - 35], fill=[GELB, (240, 240, 236), ROT][i % 3])
        room.add(e, z)
    return item


KOSTUEM = {"maschinen": [(120, 70, 44), (150, 96, 60), (60, 56, 54)], "hafen": [(52, 84, 140), (236, 236, 230), (196, 60, 50)], "dschungel": [(196, 176, 126), (120, 140, 84), (226, 212, 172)], "polar": [(196, 60, 60), (226, 232, 240), (70, 110, 160)]}


def kostuemstange(welt):
    """Kleiderstange mit den Kostümen einer Welt (2 x 1), darüber ihr Zeichen"""
    def z(room, d, im, a, b, c, e):
        room.shadow(a + 3, e - 12, c - 3, e - 2)
        for q in (a + 3, c - 6): d.rectangle([q, e - 52, q + 2, e - 3], fill=STAHL2, outline=INK)
        d.line([(a + 3, e - 50), (c - 4, e - 50)], fill=STAHL, width=3)
        for i, q in enumerate(range(int(a) + 8, int(c) - 13, 7)):
            f = KOSTUEM[welt][i % 3]; d.polygon([(q + 1, e - 44), (q + 7, e - 44), (q + 9, e - 12), (q - 1, e - 12)], fill=f, outline=dark(f, 0.55)); d.point((q + 4, e - 47), fill=INK)
            if welt == "hafen" and i % 3 == 1:
                for v in range(int(e) - 40, int(e) - 13, 5): d.line([(q, v), (q + 7, v)], fill=(52, 84, 140))
        m = (a + c) / 2; d.ellipse([m - 9, e - 68, m + 9, e - 50], fill=WELTFARBE[welt], outline=INK); zeichen(d, welt, m, e - 59, 6, (250, 250, 244), WELTFARBE[welt])
    return moebel(z, f"kostueme-{welt}")


def dusche():
    """Duschkabine mit Vorhang (1 x 1), an der Nordwand"""
    def z(room, d, im, a, b, c, e):
        d.rectangle([a, b - 34, c - 1, e - 4], fill=(222, 236, 238), outline=(120, 140, 146)); d.rectangle([a + 2, e - 14, c - 3, e - 5], fill=(170, 196, 204))
        for v in range(int(b) - 30, int(e) - 12, 10): d.line([(a + 1, v), (c - 2, v)], fill=(196, 214, 218))
        m = (a + c) / 2; d.line([(m, b - 32), (m, b - 22)], fill=STAHL2, width=2); d.ellipse([m - 6, b - 24, m + 6, b - 19], fill=STAHL, outline=INK)
        for q in range(-4, 6, 4): d.line([(m + q, b - 18), (m + q - 1, b + 2)], fill=(170, 214, 230))
        d.rectangle([a, b - 38, a + 3, e - 3], fill=(236, 240, 240), outline=INK); d.polygon([(c - 12, b - 36), (c - 2, b - 36), (c - 2, e - 5), (c - 9, e - 5)], fill=(96, 170, 160), outline=INK); d.line([(c - 7, b - 34), (c - 6, e - 7)], fill=(130, 200, 190))
    def item(room, x, y, w, h): room.spot("dusche", (x + 0.5) * T, (y + 0.6) * T); moebel(z)(room, x, y, w, h)
    return item


def kaffeebar():
    def z(room, d, im, a, b, c, e):
        room.shadow(a, b + 8, c, e); box(d, a + 1, b + 14, c - 1, e - 2, 16, (222, 206, 176), (150, 112, 76)); d.rectangle([a + 6, b - 20, a + 28, b + 6], fill=(60, 62, 70), outline=INK); d.rectangle([a + 9, b - 16, a + 25, b - 9], fill=(196, 84, 60)); d.rectangle([a + 14, b - 5, a + 20, b + 1], fill=(250, 250, 246), outline=INK)
        for i in range(4): d.ellipse([a + 34 + i * 6, b, a + 40 + i * 6, b + 6], fill=(250, 250, 246), outline=(150, 150, 140))
        if c - a > 64: d.ellipse([c - 28, b - 5, c - 8, b + 7], fill=(206, 170, 116), outline=INK); d.ellipse([c - 24, b - 7, c - 17, b], fill=(226, 90, 60), outline=INK); d.ellipse([c - 18, b - 6, c - 11, b + 1], fill=(120, 176, 90), outline=INK)
    return moebel(z, "kaffeemaschine")


# ---------- Werkstatt ----------
def hebebuehne_mit_zug():
    """Hebebühne (8 x 3 Felder): ein Zug aus drei Loren auf angehobenen Schienen, darunter Scheren und Montagegrube"""
    def z(room, d, im, a, b, c, e):
        d.rectangle([a + 2, e - 30, c - 3, e - 4], fill=(44, 44, 46), outline=INK)                                     # Grube
        for q in range(int(a) + 4, int(c) - 12, 12): d.polygon([(q, e - 4), (q + 6, e - 4), (q + 11, e - 9), (q + 5, e - 9)], fill=GELB)
        for q in (a + 34, c - 90): d.line([(q, e - 10), (q + 56, e - 44)], fill=(232, 130, 50), width=6); d.line([(q + 56, e - 10), (q, e - 44)], fill=(200, 104, 36), width=6); d.ellipse([q + 24, e - 31, q + 32, e - 23], fill=STAHL, outline=INK)
        room.shadow(a + 2, e - 34, c - 2, e - 30); d.rectangle([a, e - 50, c - 1, e - 43], fill=(232, 130, 50), outline=INK)
        for v in (e - 58, e - 52): d.rectangle([a + 2, v, c - 3, v + 3], fill=(176, 182, 190), outline=INK)
        br = (c - a - 16) / 3
        for i in range(3):
            u = a + 8 + i * br; w = u + br - 6; f = (150, 84, 58) if i else (178, 100, 62)
            for q in (u + 12, w - 12): d.ellipse([q - 8, e - 66, q + 8, e - 50], fill=(60, 64, 72), outline=INK); d.ellipse([q - 3, e - 61, q + 3, e - 55], fill=(196, 160, 90))
            d.polygon([(u, e - 92), (w, e - 92), (w - 5, e - 62), (u + 5, e - 62)], fill=f, outline=INK); d.line([(u + 2, e - 90), (w - 2, e - 90)], fill=(214, 170, 96), width=3); d.line([(u + 5, e - 65), (w - 5, e - 65)], fill=dark(f, 0.6), width=3)
            for q in range(int(u) + 7, int(w) - 4, 9): d.point((q, e - 85), fill=(226, 190, 120)); d.point((q, e - 70), fill=(226, 190, 120))
            for k in range(3): q = u + 9 + k * (br - 22) / 2.4; d.rounded_rectangle([q, e - 110, q + 13, e - 91], 4, fill=(50, 54, 62), outline=INK); d.line([(q + 3, e - 106), (q + 3, e - 95)], fill=(200, 62, 50), width=3); d.line([(q + 9, e - 106), (q + 9, e - 95)], fill=(200, 62, 50), width=3)
            if i < 2: d.rectangle([w - 1, e - 74, w + 8, e - 70], fill=STAHL2, outline=INK)
        d.ellipse([c - 18, e - 88, c - 4, e - 74], fill=(255, 236, 170), outline=INK); d.polygon([(a + 14, e - 118), (a + 26, e - 118), (a + 23, e - 109), (a + 17, e - 109)], fill=(60, 62, 70), outline=INK)
        d.rectangle([a + 4, e - 26, a + 20, e - 8], fill=(200, 204, 210), outline=INK); d.ellipse([a + 7, e - 22, a + 12, e - 17], fill=GRUEN, outline=INK); d.ellipse([a + 13, e - 22, a + 18, e - 17], fill=ROT, outline=INK)
    return moebel(z, "zug-hebebuehne", stellen=(("personal", 6.5, 3.4, "mechaniker"), ("personal", 8.5, 1.4, "mechaniker")))


def radpruefstand():
    def z(room, d, im, a, b, c, e):
        room.shadow(a + 2, b + 10, c - 2, e - 2); box(d, a + 3, b + 18, c - 4, e - 4, 14, (120, 128, 138), (84, 92, 102)); m = (a + c) / 2 - 8
        d.ellipse([m - 19, b - 20, m + 19, b + 16], fill=(52, 56, 64), outline=INK); d.ellipse([m - 13, b - 14, m + 13, b + 10], fill=(214, 150, 60), outline=INK); d.ellipse([m - 4, b - 6, m + 4, b + 2], fill=STAHL, outline=INK)
        for q in range(5): t = q * math.tau / 5; d.line([(m, b - 2), (m + math.cos(t) * 11, b - 2 + math.sin(t) * 10)], fill=(150, 96, 40), width=2)
        d.rectangle([m - 24, b + 12, m + 24, b + 18], fill=GELB, outline=INK); schirm(d, c - 24, b - 18, c - 3, b + 2, 1); d.line([(c - 14, b + 2), (c - 14, b + 14)], fill=DUNKEL, width=3)
    return moebel(z, "radpruefstand", stellen=(("personal", 0.9, 2.4, "mechaniker"),))


def raeder():
    def z(room, d, im, a, b, c, e):
        for i, (u, v) in enumerate(((a + 9, e - 10), (a + 23, e - 9), (a + 15, e - 20), (a + 25, e - 24))): room.shadow(u - 7, v - 2, u + 7, v + 6, 1); d.ellipse([u - 8, v - 8, u + 8, v + 8], fill=[(214, 150, 60), (70, 74, 82), (190, 70, 56)][i % 3], outline=INK); d.ellipse([u - 3, v - 3, u + 3, v + 3], fill=STAHL, outline=INK)
    return moebel(z, "ersatzraeder")


def pruefbuch():
    def z(room, d, im, a, b, c, e): room.shadow(a + 7, b + 12, c - 7, e - 2); box(d, a + 7, b + 20, c - 8, e - 3, 20, (150, 154, 162), (110, 114, 122)); d.polygon([(a + 5, b + 5), (a + 16, b + 2), (c - 5, b + 5), (c - 6, b - 8), (a + 16, b - 11), (a + 6, b - 8)], fill=(250, 248, 236), outline=INK); d.line([(a + 16, b - 10), (a + 16, b + 2)], fill=(150, 146, 130)); [d.line([(q, b - 6 + k * 3), (q + 7, b - 7 + k * 3)], fill=(110, 120, 140)) for q in (a + 7, a + 18) for k in range(3)]
    return moebel(z, "pruefbuch")


# ---------- Ruheräume ----------
def teppich(col, col2=(244, 236, 216)):
    def z(room, d, im, a, b, c, e): d.ellipse([a + 2, b + 4, c - 3, e - 5], fill=col, outline=dark(col, 0.7)); d.ellipse([a + 10, b + 10, c - 11, e - 11], outline=col2, width=2); d.ellipse([a + 18, b + 16, c - 19, e - 17], fill=misch(col, col2, 0.35))
    return moebel(z, unten=-900)


def aquarium():
    def z(room, d, im, a, b, c, e):
        room.shadow(a + 2, e - 14, c - 2, e - 2); d.rectangle([a + 3, e - 18, c - 4, e - 3], fill=(120, 84, 56), outline=INK); d.rectangle([a + 3, e - 50, c - 4, e - 18], fill=(70, 150, 190), outline=INK); d.rectangle([a + 5, e - 24, c - 6, e - 20], fill=(226, 206, 150))
        for i, q in enumerate(range(int(a) + 9, int(c) - 10, 13)): f = [(250, 150, 50), (250, 220, 90), (230, 90, 110)][i % 3]; v = e - 42 + (i * 7) % 14; d.ellipse([q, v, q + 8, v + 5], fill=f); d.polygon([(q, v + 2), (q - 4, v - 1), (q - 4, v + 5)], fill=f)
        for q in range(int(a) + 8, int(c) - 8, 17): d.line([(q, e - 22), (q + 2, e - 31), (q, e - 38)], fill=(70, 170, 90), width=2)
        d.line([(a + 6, e - 47), (a + 12, e - 47)], fill=(220, 244, 250), width=2)
    return moebel(z, "aquarium")


def stehlampe():
    def item(room, x, y, w, h):
        a, b, e = x * T + 16, y * T, (y + 1) * T
        def z(d, im): room.shadow(a - 7, e - 10, a + 7, e - 3, 1); d.ellipse([a - 7, e - 9, a + 7, e - 3], fill=(90, 70, 50), outline=INK); d.line([(a, e - 6), (a, e - 44)], fill=(120, 90, 60), width=2); d.polygon([(a - 7, e - 58), (a + 7, e - 58), (a + 11, e - 42), (a - 11, e - 42)], fill=(255, 232, 170), outline=INK)
        room.add(e, z); room.lampen.append((a, b + 6, 110, 0.9, (255, 220, 160)))
    return item


def ruhekorb():
    """Korb mit Decken und Kuscheltieren"""
    def z(room, d, im, a, b, c, e): room.shadow(a + 4, b + 14, c - 4, e - 2, 1); d.rounded_rectangle([a + 4, e - 20, c - 5, e - 3], 5, fill=(196, 156, 100), outline=INK); [d.line([(a + 6, v), (c - 7, v)], fill=(160, 120, 70)) for v in range(int(e) - 16, int(e) - 4, 4)]; d.ellipse([a + 6, e - 30, a + 18, e - 16], fill=(150, 190, 216), outline=INK); d.ellipse([a + 14, e - 32, a + 26, e - 17], fill=(180, 130, 90), outline=INK); d.point((a + 18, e - 26), fill=INK); d.point((a + 22, e - 26), fill=INK)
    return moebel(z, "deckenkorb")


# ---------- Trennwände entlang schräger Gänge ----------
def wandzug(room, pts, stil="glas", hoch=None):
    """Trennwand entlang eines Linienzugs (Felder der Karte), in Schrägsicht hochgezogen: glas, holz, gelaender"""
    hoch = hoch or {"glas": 46, "holz": 52, "gelaender": 22}[stil]
    for p, q in zip(pts, pts[1:]):
        n = max(1, round(math.dist(p, q)))
        for i in range(n):
            a = px(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n); b = px(p[0] + (q[0] - p[0]) * (i + 1) / n, p[1] + (q[1] - p[1]) * (i + 1) / n)
            def z(d, im, a=a, b=b, i=i):
                poly = [a, b, (b[0], b[1] - hoch), (a[0], a[1] - hoch)]
                if stil == "glas":
                    x0, x1, y0, y1 = int(min(a[0], b[0])) - 1, int(max(a[0], b[0])) + 2, int(min(a[1], b[1])) - hoch - 1, int(max(a[1], b[1])) + 2; teil = im.crop((x0, y0, x1, y1)); m = Image.new("L", teil.size, 0)
                    dm = ImageDraw.Draw(m); dm.polygon([(u - x0, v - y0) for u, v in poly], fill=96); dm.line([(a[0] - x0 + (b[0] - a[0]) * 0.25, a[1] - y0 - 8), (a[0] - x0 + (b[0] - a[0]) * 0.55, a[1] - y0 - hoch + 8)], fill=190, width=2)
                    teil.paste(Image.new("RGBA", teil.size, (196, 230, 240, 255)), (0, 0), m); im.paste(teil, (x0, y0)); d.line([a, b], fill=(70, 78, 92), width=4); d.line([(a[0], a[1] - hoch), (b[0], b[1] - hoch)], fill=(70, 78, 92), width=4); d.line([(a[0], a[1] - hoch - 1), (b[0], b[1] - hoch - 1)], fill=(150, 160, 176), width=1)
                elif stil == "holz":
                    d.polygon(poly, fill=(166, 120, 78), outline=INK); d.line([(a[0], a[1] - hoch), (b[0], b[1] - hoch)], fill=(206, 160, 110), width=5); d.line([(a[0], a[1] - 18), (b[0], b[1] - 18)], fill=(120, 82, 50), width=2)
                else:
                    for v in (hoch, hoch // 2): d.line([(a[0], a[1] - v), (b[0], b[1] - v)], fill=INK, width=5); d.line([(a[0], a[1] - v), (b[0], b[1] - v)], fill=GELB if v == hoch else (220, 170, 40), width=3)
                for u in (a, b): d.rectangle([u[0] - 2, u[1] - hoch - 2, u[0] + 2, u[1]], fill=(70, 78, 92) if stil == "glas" else (120, 82, 50) if stil == "holz" else DUNKEL, outline=INK)
            room.add(max(a[1], b[1]), z)


# ---------- Wandschilder der Gänge ----------
def wegweiser(ziele):
    """Schild ohne Schrift: je Ziel ein Feld in der Farbe der Welt mit Zeichen und Pfeil (l, r)"""
    def deco(room, d, im, a, b, pw, ph):
        for i, (w, wohin) in enumerate(ziele):
            y = b + 9 + i * 16; d.rectangle([a + 1, y, a + 45, y + 14], fill=WELTFARBE[w], outline=INK); zeichen(d, w, a + 10, y + 7, 6, (250, 250, 244), WELTFARBE[w]); m = a + 32
            d.polygon([(m - 8, y + 5), (m + 1, y + 5), (m + 1, y + 2), (m + 9, y + 7), (m + 1, y + 12), (m + 1, y + 9), (m - 8, y + 9)] if wohin == "r" else [(m + 8, y + 5), (m - 1, y + 5), (m - 1, y + 2), (m - 9, y + 7), (m - 1, y + 12), (m - 1, y + 9), (m + 8, y + 9)], fill=(250, 250, 244))
    return deco


def feuerloescher(room, d, im, a, b, pw, ph):
    d.rectangle([a + 4, b + 6, a + 18, b + 18], fill=ROT, outline=INK); d.polygon([(a + 8, b + 16), (a + 11, b + 8), (a + 14, b + 16)], fill=(250, 250, 244)); d.rounded_rectangle([a + 6, b + 26, a + 16, b + 50], 4, fill=ROT, outline=INK); d.line([(a + 8, b + 30), (a + 8, b + 46)], fill=(240, 130, 110)); d.rectangle([a + 9, b + 22, a + 13, b + 26], fill=DUNKEL); d.arc([a + 11, b + 22, a + 22, b + 40], 270, 90, fill=DUNKEL, width=2)


def hydrant(room, d, im, a, b, pw, ph): d.rectangle([a + 2, b + 18, a + 30, b + 50], fill=ROT, outline=INK); d.rectangle([a + 5, b + 21, a + 27, b + 47], outline=(240, 130, 110)); d.ellipse([a + 9, b + 26, a + 23, b + 40], outline=(250, 250, 244), width=3); d.rectangle([a + 14, b + 42, a + 18, b + 45], fill=(250, 250, 244))
def kamera(room, d, im, a, b, pw, ph): d.rectangle([a + 6, b + 22, a + 10, b + 26], fill=STAHL2); d.rectangle([a + 4, b + 25, a + 22, b + 34], fill=(236, 238, 240), outline=INK); d.ellipse([a + 18, b + 26, a + 26, b + 33], fill=DUNKEL, outline=INK); d.point((a + 7, b + 28), fill=ROT)
def notruf(room, d, im, a, b, pw, ph): d.rectangle([a + 3, b + 22, a + 21, b + 48], fill=(240, 200, 60), outline=INK); d.rectangle([a + 6, b + 25, a + 11, b + 43], fill=DUNKEL); d.ellipse([a + 13, b + 27, a + 18, b + 32], fill=GRUEN); d.rectangle([a + 13, b + 36, a + 18, b + 42], fill=(250, 250, 244), outline=INK)
def lueftung(room, d, im, a, b, pw, ph): d.rectangle([a + 1, b + 24, a + 43, b + 42], fill=(84, 88, 96), outline=INK); [d.line([(a + 4, v), (a + 40, v)], fill=(160, 166, 174)) for v in range(b + 27, b + 41, 4)]
def verteiler(room, d, im, a, b, pw, ph): d.rectangle([a + 2, b + 20, a + 28, b + 50], fill=(196, 200, 206), outline=INK); d.polygon([(a + 9, b + 36), (a + 15, b + 25), (a + 21, b + 36)], fill=GELB, outline=INK); d.line([(a + 15, b + 28), (a + 15, b + 32)], fill=INK); d.line([(a + 7, b + 20), (a + 7, b + 13)], fill=(150, 154, 160), width=2); d.line([(a + 23, b + 20), (a + 23, b + 13)], fill=(150, 154, 160), width=2)
def notausgang(room, d, im, a, b, pw, ph): d.rectangle([a + 1, b + 24, a + 37, b + 41], fill=(40, 150, 90), outline=INK); d.ellipse([a + 9, b + 27, a + 13, b + 31], fill=(250, 250, 250)); d.line([(a + 11, b + 31), (a + 9, b + 35), (a + 6, b + 38)], fill=(250, 250, 250), width=2); d.line([(a + 9, b + 35), (a + 13, b + 38)], fill=(250, 250, 250), width=2); d.rectangle([a + 21, b + 27, a + 33, b + 38], fill=(250, 250, 250)); d.polygon([(a + 23, b + 34), (a + 27, b + 28), (a + 31, b + 34)], fill=(40, 150, 90))


def monitorwand(n=3):
    """Messwerte am Bildschirm, Status"""
    def deco(room, d, im, a, b, pw, ph):
        br = (pw - 6) / n
        for i in range(n): schirm(d, a + 3 + i * br, b + 8, a + 1 + (i + 1) * br, b + 34, i * 2 + 1)
    return deco


def gangplan(room, d, im, a, b, pw, ph):
    """Plan des Gangnetzes an der Wand, ohne Schrift"""
    import karte as K
    d.rectangle([a + 2, b + 5, a + pw - 3, b + 46], fill=(244, 244, 236), outline=INK); k = 37 / 300; q = lambda u: [(a + pw / 2 + (p[0] - 291) * k, b + 7 + (p[1] - 84) * k) for p in u]
    for s in P.STRAENGE: d.line(q(s["pts"]), fill=WELTFARBE[P.welt(*P.punkt(s["pts"], s["laenge"] / 2)[0])], width=2)
    u = q([[262, 187]])[0]; d.ellipse([u[0] - 2, u[1] - 2, u[0] + 2, u[1] + 2], fill=ROT)


def spiegel(room, x, y):
    """Verkehrsspiegel auf einem Pfosten (Fuß in Feldern der Karte)"""
    a, b = px(x, y)
    def z(d, im): d.line([(a, b), (a, b - 40)], fill=(150, 154, 162), width=3); d.ellipse([a - 13, b - 58, a + 13, b - 34], fill=(232, 130, 50), outline=INK); d.ellipse([a - 10, b - 55, a + 10, b - 37], fill=(176, 206, 222)); d.arc([a - 8, b - 53, a + 8, b - 39], 180, 280, fill=(240, 250, 255), width=2); d.line([(a - 7, b - 42), (a, b - 48), (a + 7, b - 42)], fill=(120, 140, 150), width=2)
    room.add(b, z); room.stelle("spiegel", round(x, 2), round(y, 2))
