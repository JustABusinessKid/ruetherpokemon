"""Möbel des Hafenhotels, zweiter Teil: Treppenläufe, Kamin, Bar, Personalbereich, Eigentümersuite, Terrasse; dazu das Kanalwasser mit Booten,
das man rings ums Haus sieht. Aufbau und Farben wie moebel_hafenhotel.py. Alles erfunden (docs/park/innen-hafenhotel.md).
Musterblatt: python tools/park/moebel_hafenhotel2.py <ziel.png>"""
import math, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from moebel_hafenhotel import *          # Farben, T, INK, box, dark, lite, N, np, Image, ImageDraw, F, G, inroom, Haus
from moebel_hafenhotel import _knauf
from infurn import trolley, cases, kiosk
MAHAGONI, SAMT, GOLD = (104, 52, 36), (122, 44, 46), (222, 184, 104)
ALPHA = lambda c, a=255: tuple(c[:3]) + (a,)


# ====================== Treppen, Kamin, Salon ======================
def treppenlauf(richtung="ab"):
    """Treppenlauf auf dem Boden eines Treppenhauses (von oben, Stufen quer): Eichenstufen, Messinggeländer, Pfeil"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 2, (x + w) * T - 2, (y + h) * T - 2

        def draw(d, im):
            room.shadow(a, b, c, e)
            d.rectangle([a, b, c, e], fill=HOLZ_D, outline=INK)
            n = max(4, int((e - b) / 7))
            for i in range(n):
                k = i / (n - 1); k = 1 - 0.6 * k if richtung == "ab" else 0.45 + 0.55 * k
                v0 = b + 2 + i * (e - b - 4) / n; col = tuple(int(u * k) for u in (214, 190, 150))
                d.rectangle([a + 4, v0, c - 4, v0 + (e - b - 4) / n - 1], fill=col); d.line([(a + 4, v0), (c - 4, v0)], fill=dark(col, 0.72))
            for q in (a + 2, c - 2):
                d.line([(q, b), (q, e)], fill=MESSING, width=2)
                for v in range(int(b) + 4, int(e), 14): _knauf(d, q, v)
            m = (a + c) / 2; v = (b + e) / 2
            d.polygon([(m - 6, v - 5), (m + 6, v - 5), (m, v + 5)] if richtung == "ab" else [(m - 6, v + 5), (m + 6, v + 5), (m, v - 5)], fill=WEISS, outline=INK)
        room.add(e, draw)
    return item


def kamin():
    """Offener Kamin aus Backstein mit Eichensims, Messinggitter, Schiffsmodell obenauf (2 Felder breit, steht an einer Nordwand)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T, (x + w) * T - 1, (y + h) * T - 4
        room.spot("geraet", (a + c) / 2, y * T + 16, "kamin")

        def draw(d, im):
            room.shadow(a, b + 10, c, e)
            d.rectangle([a + 3, b - 26, c - 3, e], fill=(142, 72, 56), outline=INK)
            for v in range(int(b) - 22, int(e) - 1, 6):
                d.line([(a + 4, v), (c - 4, v)], fill=(104, 50, 40))
                for q in range(int(a) + 8 + (v // 6 % 2) * 5, int(c) - 4, 11): d.line([(q, v), (q, v + 5)], fill=(104, 50, 40))
            d.rectangle([a - 1, b - 12, c + 1, b - 6], fill=HOLZ, outline=INK); d.line([(a, b - 11), (c, b - 11)], fill=HOLZ_H)
            m = (a + c) / 2
            d.rectangle([m - 15, b, m + 15, e], fill=(30, 18, 16), outline=INK); d.pieslice([m - 15, b - 6, m + 15, b + 8], 180, 360, fill=(30, 18, 16), outline=INK)
            d.rectangle([m - 11, e - 6, m + 11, e - 3], fill=(96, 60, 40), outline=INK)
            for i, (q, hh) in enumerate(((-8, 9), (-3, 15), (2, 12), (7, 8))): d.polygon([(m + q - 4, e - 6), (m + q, e - 6 - hh), (m + q + 4, e - 6)], fill=[(255, 120, 40), GLUT][i % 2])
            for q in range(int(m) - 14, int(m) + 15, 5): d.line([(q, e - 7), (q, e)], fill=MESSING)
            d.line([(m - 15, e - 7), (m + 15, e - 7)], fill=MESSING, width=2)
            d.polygon([(m - 9, b - 16), (m + 9, b - 16), (m + 6, b - 13), (m - 6, b - 13)], fill=(70, 44, 30)); d.line([(m, b - 16), (m, b - 25)], fill=INK); d.polygon([(m + 1, b - 24), (m + 7, b - 18), (m + 1, b - 18)], fill=WEISS)
            for q in (a + 8, c - 8): d.rectangle([q - 1, b - 20, q + 1, b - 13], fill=WEISS); d.point((q, b - 21), fill=GLUT)
        room.add(e, draw); room.lamp((a + c) / 2, e + 10, 88, 1.1)
    return item


def grossmodell():
    """Großes Schiffsmodell unter Glas, das Prunkstück der Treppenhalle (3 x 1 Felder): Dreimaster auf Messingstützen"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 2, (y + h) * T - 3
        room.spot("geraet", (a + c) / 2, y * T + 16, "schiffsmodell")

        def draw(d, im):
            room.shadow(a, b + 10, c, e)
            d.rectangle([a, e - 14, c, e], fill=MAHAGONI, outline=INK); d.line([(a + 2, e - 11), (c - 2, e - 11)], fill=MESSING); d.rectangle([(a + c) / 2 - 9, e - 9, (a + c) / 2 + 9, e - 4], fill=MESSING, outline=MESSING_D)
            d.rectangle([a + 1, b - 38, c - 1, e - 14], fill=(206, 226, 230), outline=MESSING_D); m = (a + c) / 2; g = e - 19
            d.polygon([(m - 36, g - 11), (m + 30, g - 10), (m + 26, g), (m - 28, g)], fill=(96, 56, 36), outline=INK); d.line([(m - 32, g - 6), (m + 27, g - 6)], fill=GOLD); d.line([(m - 36, g - 11), (m - 43, g - 19)], fill=INK, width=2)
            for q in range(int(m) - 26, int(m) + 24, 8): d.point((q, g - 3), fill=GOLD)
            for q, hh in ((m - 20, 34), (m, 40), (m + 18, 32)):
                d.line([(q, g - 11), (q, g - 11 - hh)], fill=(70, 46, 32), width=2)
                for k in range(3):
                    v = g - 14 - hh + 6 + k * (hh - 6) / 3; ww = 5 + k * 2
                    d.polygon([(q - ww, v), (q + ww, v), (q + ww + 2, v + (hh - 8) / 3), (q - ww + 1, v + (hh - 8) / 3)], fill=[WEISS, CREME][k % 2], outline=(150, 146, 134))
                d.polygon([(q, g - 11 - hh), (q + 6, g - 9 - hh), (q, g - 7 - hh)], fill=ROT)
            for q in (m - 14, m + 12): d.line([(q, g), (q, e - 14)], fill=MESSING, width=2)
            d.line([(a + 5, b - 33), (a + 5, e - 20)], fill=(244, 252, 252)); d.line([(a + 9, b - 33), (a + 9, e - 28)], fill=(244, 252, 252))
        room.add(e, draw); room.lamp((a + c) / 2, e + 4, 70, 0.8)
    return item


def windrose(room, cx, cy, r):
    """Windrose als Einlegearbeit im Boden; Mitte und Halbmesser in Feldern. Wände bleiben unberührt."""
    def draw(d, im):
        px, py, R = cx * T, cy * T, r * T; lay = Image.new("RGBA", im.size, (0, 0, 0, 0)); q = ImageDraw.Draw(lay)
        q.ellipse([px - R, py - R, px + R, py + R], fill=ALPHA(HOLZ_D), outline=ALPHA(MESSING_D)); q.ellipse([px - R + 5, py - R + 5, px + R - 5, py + R - 5], fill=ALPHA((206, 178, 130)), outline=ALPHA(MESSING))
        for i in range(32): t = i * math.pi / 16; q.line([(px + math.cos(t) * (R - 5), py + math.sin(t) * (R - 5)), (px + math.cos(t) * (R - (12 if i % 4 else 17)), py + math.sin(t) * (R - (12 if i % 4 else 17)))], fill=ALPHA(HOLZ_D), width=2)
        for lang, c1, c2, ver in ((R * 0.62, ROT, (106, 32, 32), math.pi / 4), (R * 0.86, MARINE, MARINE_D, 0)):
            for i in range(4):
                t = i * math.pi / 2 + ver - math.pi / 2; s = (px + math.cos(t) * lang, py + math.sin(t) * lang)
                for v, col in ((t - math.pi / 4, c1), (t + math.pi / 4, c2)): q.polygon([(px, py), (px + math.cos(v) * R * 0.2, py + math.sin(v) * R * 0.2), s], fill=ALPHA(col), outline=ALPHA(INK))
        q.ellipse([px - 7, py - 7, px + 7, py + 7], fill=ALPHA(MESSING), outline=ALPHA(MESSING_D))
        im.alpha_composite(lay)
    room.add(-5000, draw)


def garderobe():
    """Garderobenständer aus Bugholz mit Ölmantel und Mütze"""
    def item(room, x, y, w, h):
        a, b = x * T + 16, y * T + 26
        room.spot("geraet", a, b - 10, "garderobe")

        def draw(d, im):
            room.shadow(a - 7, b - 5, a + 7, b + 2, 1)
            d.line([(a, b), (a, b - 40)], fill=HOLZ, width=3); d.line([(a - 7, b), (a, b - 6)], fill=HOLZ, width=2); d.line([(a + 7, b), (a, b - 6)], fill=HOLZ, width=2)
            for q in (-9, 9): d.line([(a, b - 34), (a + q, b - 39)], fill=HOLZ, width=2)
            d.polygon([(a - 10, b - 36), (a - 3, b - 36), (a - 1, b - 14), (a - 12, b - 14)], fill=(228, 180, 62), outline=INK); d.line([(a - 7, b - 34), (a - 7, b - 15)], fill=(180, 136, 40))
            d.polygon([(a + 3, b - 35), (a + 10, b - 35), (a + 11, b - 18), (a + 2, b - 18)], fill=MARINE, outline=INK)
            d.ellipse([a + 4, b - 43, a + 14, b - 37], fill=MARINE_D, outline=INK)
        room.add(b + 2, draw)
    return item


def salontisch(gedeck="kerze", platte=MAHAGONI):
    """Niedriger runder Tisch ohne Stühle: Kerze, Austernplatte und Kaviar, Schach, Tee oder Zeitungen"""
    def item(room, x, y, w, h):
        cx, cy = (x + w / 2) * T, (y + h / 2) * T + 2; r = 13 if w == 1 else 22
        room.spot("tisch", cx, cy)

        def draw(d, im):
            room.shadow(cx - r, cy - r * 0.6, cx + r, cy + r * 0.8, 1)
            d.ellipse([cx - r, cy - r * 0.75 + 4, cx + r, cy + r * 0.75 + 4], fill=dark(platte, 0.7), outline=INK); d.ellipse([cx - r, cy - r * 0.75, cx + r, cy + r * 0.75], fill=platte, outline=INK)
            d.arc([cx - r + 2, cy - r * 0.75 + 2, cx + r - 2, cy + r * 0.75 - 2], 190, 300, fill=lite(platte, 50))
            if gedeck == "austern":
                d.ellipse([cx - 9, cy - 6, cx + 5, cy + 4], fill=(226, 240, 248), outline=(120, 150, 170))
                for k in range(3): d.ellipse([cx - 8 + k * 4, cy - 4 + k % 2 * 2, cx - 4 + k * 4, cy - 1 + k % 2 * 2], fill=(200, 196, 184), outline=(110, 104, 96))
                d.ellipse([cx + 3, cy - 1, cx + 9, cy + 4], fill=(24, 24, 30), outline=MESSING); d.rectangle([cx + 5, cy - 11, cx + 8, cy - 3], fill=(46, 96, 60), outline=INK)
            elif gedeck == "schach":
                d.rectangle([cx - 7, cy - 6, cx + 7, cy + 5], fill=CREME, outline=INK)
                for i in range(4):
                    for j in range(3):
                        if (i + j) % 2: d.rectangle([cx - 7 + i * 3.5, cy - 6 + j * 3.6, cx - 4 + i * 3.5, cy - 3 + j * 3.6], fill=(80, 50, 36))
                for q in (-4, 1, 5): d.rectangle([cx + q - 1, cy - 9 + (q % 3), cx + q, cy - 5 + (q % 3)], fill=INK)
            elif gedeck == "tee":
                d.ellipse([cx - 7, cy - 7, cx + 1, cy], fill=MESSING, outline=MESSING_D); d.line([(cx + 1, cy - 4), (cx + 5, cy - 7)], fill=MESSING_D, width=2)
                for q in (4, -10): d.ellipse([cx + q, cy, cx + q + 6, cy + 4], fill=WEISS, outline=(150, 150, 150))
            elif gedeck == "zeitung":
                d.polygon([(cx - 9, cy - 4), (cx + 3, cy - 7), (cx + 6, cy), (cx - 6, cy + 4)], fill=(236, 232, 220), outline=(150, 146, 134))
                for q in range(3): d.line([(cx - 6 + q, cy - 2 + q * 2), (cx + 2 + q, cy - 4 + q * 2)], fill=(120, 116, 108))
            else:
                d.rectangle([cx - 2, cy - 10, cx + 2, cy], fill=(255, 226, 150), outline=MESSING_D); d.point((cx, cy - 11), fill=(255, 120, 40)); d.ellipse([cx - 5, cy - 2, cx + 5, cy + 2], outline=MESSING)
        room.add(cy + r * 0.75 + 5, draw); room.lamp(cx, cy + 2, 32, 0.4)
    return item


def garnhaspel():
    """Netzrolle: Fischernetz auf einer hölzernen Haspel, mit Korkschwimmern"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "netzhaspel")

        def draw(d, im):
            room.shadow(a + 3, b + 12, a + 29, b + 28)
            for q in (a + 4, a + 26): d.rectangle([q - 1, b - 2, q + 2, b + 27], fill=HOLZ, outline=INK)
            d.rounded_rectangle([a + 5, b + 1, a + 26, b + 20], 6, fill=(120, 146, 120), outline=INK)
            for q in range(a + 7, a + 26, 4): d.line([(q, b + 2), (q - 3, b + 19)], fill=(86, 110, 90))
            for v in range(b + 5, b + 19, 4): d.line([(a + 6, v), (a + 25, v)], fill=(86, 110, 90))
            for q, v in ((a + 9, b + 6), (a + 17, b + 12), (a + 22, b + 5)): d.ellipse([q - 2, v - 2, q + 3, v + 2], fill=(214, 120, 60), outline=INK)
        room.add(b + 28, draw)
    return item


# ====================== Bar ======================
def rueckbuffet():
    """Rückbuffet der Bar: Spiegel, drei Reihen edler Flaschen, Messinglampen (steht an der Nordwand hinter dem Tresen)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T, (x + w) * T - 1, (y + h) * T - 6
        for i in range(w): room.spot("regal", (x + i + 0.5) * T, y * T + 16, "spirituosen")

        def draw(d, im):
            room.shadow(a, b + 8, c, e)
            d.rectangle([a, b - 30, c, e], fill=MAHAGONI, outline=INK); d.rectangle([a - 1, b - 35, c + 1, b - 29], fill=lite(MAHAGONI, 26), outline=INK)
            d.rectangle([a + 3, b - 27, c - 3, b + 6], fill=(146, 170, 172), outline=MESSING_D)
            for v in (b - 16, b - 5, b + 6):
                d.line([(a + 3, v), (c - 3, v)], fill=MESSING, width=2); q = a + 6
                while q < c - 7:
                    hh = 7 + int(N.hash2(int(q), int(v), 61) * 4); cc = [(150, 84, 30), (188, 120, 44), (60, 96, 60), (120, 40, 40), (226, 214, 170), (70, 90, 120), (90, 50, 30)][int(N.hash2(int(q), int(v), 62) * 7) % 7]
                    d.rectangle([q, v - hh, q + 4, v - 2], fill=cc, outline=dark(cc, 0.6)); d.rectangle([q + 1, v - hh - 3, q + 3, v - hh], fill=GOLD if N.hash2(int(q), int(v), 63) > 0.6 else INK); q += 7
            d.rectangle([a, b + 8, c, e], fill=dark(MAHAGONI, 0.8), outline=INK)
            for q in range(int(a) + 4, int(c) - 10, 16): d.rectangle([q, b + 11, q + 13, e - 3], outline=lite(MAHAGONI, 20)); _knauf(d, q + 7, (b + 11 + e) / 2, 1)
        room.add(e, draw); room.lamp((a + c) / 2, e + 16, w * 20, 0.7)
    return item


def panorama(achse="v"):
    """Panoramafenster zur Abendshow: durchlaufendes Glas in der ganzen Wandstärke mit Messingsprossen; im Glas spiegeln sich Fontänen und Projektionen"""
    def deco(room, d, im, px, py, pw, ph):
        d.rectangle([px + 2, py - 1, px + pw - 3, py + ph], fill=(62, 96, 116))
        for i, (u, v, cc) in enumerate(((0.3, 0.2, (150, 120, 220)), (0.62, 0.55, (240, 170, 90)), (0.4, 0.8, (110, 200, 220)))):
            x, y = px + pw * u, py + ph * v; d.polygon([(x - 6, y + 5), (x, y - 7), (x + 6, y + 5)], fill=tuple(int(q * 0.55 + r * 0.45) for q, r in zip((62, 96, 116), cc)))
            d.line([(x, y - 7), (x, y + 5)], fill=cc)
        d.line([(px + 6, py + 3), (px + 12, py + ph - 6)], fill=(190, 226, 236)); d.line([(px + 9, py + 3), (px + 15, py + ph - 6)], fill=(130, 176, 192))
        for q in (px + 1, px + pw - 4): d.rectangle([q, py - 1, q + 2, py + ph], fill=MESSING, outline=MESSING_D)
        d.line([(px + 2, py + ph - 1), (px + pw - 3, py + ph - 1)], fill=MESSING_D)
        room.lamp(px - 8, py + ph / 2, 60, 0.7)
    return deco


def vorhang(farbe=SAMT, achse="v"):
    """Samtvorhang in einem Durchgang, halb aufgezogen, an einer Messingstange (Deck-Ebene; das Feld bleibt begehbar). achse wie bei tuerblatt():
    'v' = man geht senkrecht hindurch, 'h' = waagrecht (Durchgang in einer senkrechten Wand, der Vorhang hängt in Laufrichtung gesehen quer)"""
    def item(room, x, y, w, h):
        a, b, c = x * T, y * T, (x + w) * T
        room.add(b - 900, lambda d, im: d.rectangle([a, b, c - 1, b + T - 1], fill=dark(farbe, 0.7)))
        if achse == "h":
            m = a + T // 2

            def quer(d, im):
                for v0, v1 in ((b - 12, b + 5), (b + T - 14, b + T + 1)):
                    d.rounded_rectangle([m - 5, v0, m + 5, v1], 3, fill=ALPHA(farbe), outline=ALPHA(dark(farbe, 0.55)))
                    for q in (m - 2, m + 1): d.line([(q, v0 + 2), (q, v1 - 2)], fill=ALPHA(dark(farbe, 0.8)))
                    d.line([(m - 5, v1 - 5), (m + 5, v1 - 5)], fill=ALPHA(GOLD), width=2)
                d.rectangle([m - 1, b - 14, m + 1, b + T - 12], fill=ALPHA(MESSING), outline=ALPHA(MESSING_D))
                for v in (b - 15, b + T - 12): d.ellipse([m - 3, v - 2, m + 3, v + 4], fill=ALPHA(MESSING_H), outline=ALPHA(MESSING_D))
            room.top(quer); return

        def oben(d, im):
            for x0, x1 in ((a, a + 9), (c - 9, c)):
                d.rectangle([x0, b - 10, x1, b + 22], fill=ALPHA(farbe), outline=ALPHA(dark(farbe, 0.55)))
                for q in range(x0 + 3, x1, 3): d.line([(q, b - 9), (q, b + 21)], fill=ALPHA(dark(farbe, 0.8)))
                d.line([(x0, b + 10), (x1, b + 10)], fill=ALPHA(GOLD), width=2)
            d.rectangle([a - 3, b - 13, c + 3, b - 10], fill=ALPHA(MESSING), outline=ALPHA(MESSING_D))
            for q in (a - 3, c + 3): d.ellipse([q - 3, b - 15, q + 3, b - 9], fill=ALPHA(MESSING_H), outline=ALPHA(MESSING_D))
        room.top(oben)
    return item


# ====================== Personal, Küche ======================
def muellschleuse():
    """Müllschleuse zum Servicegang: Stahlkasten mit Klappe, Warnstreifen und Kontrollleuchte"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "muellschleuse")

        def draw(d, im):
            room.shadow(a + 2, b + 12, a + 30, b + 29)
            d.rectangle([a + 2, b - 18, a + 30, b + 29], fill=(120, 128, 134), outline=INK); d.rectangle([a + 1, b - 22, a + 31, b - 17], fill=(150, 158, 164), outline=INK)
            d.rectangle([a + 6, b - 11, a + 26, b + 7], fill=(70, 78, 84), outline=INK); d.rectangle([a + 8, b - 9, a + 24, b + 1], fill=(96, 104, 110)); d.rectangle([a + 11, b + 3, a + 21, b + 5], fill=(210, 214, 220))
            for q in range(a + 4, a + 27, 8): d.polygon([(q, b + 25), (q + 4, b + 25), (q + 7, b + 18), (q + 3, b + 18)], fill=(250, 200, 60))
            d.ellipse([a + 24, b - 16, a + 28, b - 12], fill=(120, 220, 160), outline=INK)
        room.add(b + 29, draw)
    return item


def waescheregal():
    """Regal mit gefalteter Bettwäsche, Handtüchern und Decken in den Farben der Stockwerke"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T, (x + w) * T - 1, (y + h) * T - 3
        room.spot("regal", (x + w / 2) * T, (y + h / 2) * T, "waesche")

        def draw(d, im):
            room.shadow(a, b + 8, c, e)
            d.rectangle([a, b - 22, c, e], fill=(120, 96, 72), outline=INK)
            for v in (b - 8, b + 7, e - 2):
                d.line([(a + 1, v), (c - 1, v)], fill=HOLZ_H, width=2); q = a + 3
                while q < c - 9:
                    cc = [WEISS, WEISS, LEINEN, MARINE, ROT, GRUEN][int(N.hash2(int(q), int(v), 71) * 6) % 6]
                    for k in range(3): d.rounded_rectangle([q, v - 4 - k * 3, q + 9, v - 1 - k * 3], 1, fill=cc if k else lite(cc, 8), outline=dark(cc, 0.72))
                    q += 12
        room.add(e, draw)
    return item


def spinde():
    """Spinde des Personals: schmale Holztüren mit Messingnummern"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T, (x + w) * T - 1, (y + h) * T - 3
        for i in range(w): room.spot("spind", (x + i + 0.5) * T, (y + h / 2) * T)

        def draw(d, im):
            room.shadow(a, b + 8, c, e)
            for i in range(2 * w):
                q0, q1 = a + i * (c - a) / (2 * w), a + (i + 1) * (c - a) / (2 * w)
                d.rectangle([q0, b - 20, q1, e], fill=[PATINA, MARINE][i % 2], outline=INK)
                for v in (b - 15, b - 11): d.line([(q0 + 4, v), (q1 - 4, v)], fill=dark([PATINA, MARINE][i % 2], 0.6))
                d.rectangle([q0 + 5, b - 7, q1 - 5, b - 3], fill=MESSING); _knauf(d, q1 - 4, b + 6, 1)
        room.add(e, draw)
    return item


def tafeltisch():
    """Langer Holztisch des Personalraums mit Bänken (Blechgeschirr, Brot)"""
    return F.table("rect", HOLZ_H, chairc=HOLZ, guests=0)


def servierwagen():
    """Servierwagen des Etagenservice: Messinggestell, Silberhaube, Flasche im Kühler"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "servierwagen")

        def draw(d, im):
            room.shadow(a + 4, b + 10, a + 28, b + 27)
            d.rectangle([a + 4, b + 16, a + 28, b + 24], fill=(150, 110, 70), outline=INK); d.rectangle([a + 3, b + 2, a + 29, b + 12], fill=WEISS, outline=INK)
            for q in (a + 4, a + 28): d.line([(q, b), (q, b + 26)], fill=MESSING, width=2); d.ellipse([q - 2, b + 24, q + 2, b + 28], fill=INK)
            d.pieslice([a + 6, b - 5, a + 19, b + 11], 180, 360, fill=(206, 212, 218), outline=INK); d.ellipse([a + 11, b - 7, a + 14, b - 4], fill=MESSING)
            d.rectangle([a + 21, b - 2, a + 27, b + 7], fill=(190, 196, 204), outline=INK); d.rectangle([a + 23, b - 9, a + 25, b - 2], fill=(46, 96, 60))
        room.add(b + 28, draw)
    return item


def feuerloescher():
    """Wandschmuck: Feuerlöscher und Fluchtplan (Rettungsweg)"""
    def deco(room, d, im, px, py, pw, ph):
        b = py + (18 if ph > T else 5)
        d.rectangle([px + 5, b, px + 17, b + 11], fill=WEISS, outline=INK); d.line([(px + 7, b + 6), (px + 14, b + 6)], fill=(40, 150, 90), width=2); d.point((px + 9, b + 3), fill=ROT)
        d.rectangle([px + 21, b + 1, px + 26, b + 14], fill=(204, 50, 44), outline=INK); d.rectangle([px + 22, b - 2, px + 25, b + 1], fill=INK)
    return deco


def glasfront():
    """Glasfront der Hotelbar zur Terrasse (ein Wandfeld je Scheibe, von der Terrasse aus gesehen): hohe Scheiben in Messing, dahinter das warme Licht der Bar"""
    def deco(room, d, im, px, py, pw, ph):
        for q in range(int(px), int(px + pw), T):
            d.rectangle([q, py, q + T - 1, py + ph - 4], fill=(74, 58, 52)); d.rectangle([q + 2, py + 2, q + T - 3, py + ph - 7], fill=(236, 186, 112))
            d.rectangle([q + 2, py + ph * 0.55, q + T - 3, py + ph - 7], fill=(168, 78, 62)); d.line([(q + 6, py + ph - 9), (q + 14, py + 4)], fill=(255, 236, 190), width=2)
            d.line([(q + T // 2, py + 1), (q + T // 2, py + ph - 6)], fill=MESSING_D); d.rectangle([q, py, q + 2, py + ph - 4], fill=MESSING, outline=MESSING_D)
        d.rectangle([px, py + ph - 6, px + pw - 1, py + ph - 3], fill=MESSING, outline=MESSING_D)
        room.lamp(px + pw / 2, py + ph + 10, 40 + 12 * pw / T, 0.8)
    return deco


def portal():
    """Zweiter Flügel des Haupteingangs in der Ostwand, von oben gesehen: Bohlen des Stegs laufen herein, der Türflügel steht offen"""
    def deco(room, d, im, px, py, pw, ph):
        d.rectangle([px, py, px + pw - 1, py + ph - 1], fill=(186, 148, 100))
        for q in range(int(px), int(px + pw), 8): d.line([(q, py), (q, py + ph - 1)], fill=(104, 76, 50))
        d.rectangle([px, py + ph - 6, px + pw - 1, py + ph - 1], fill=MAHAGONI, outline=INK); d.rectangle([px, py - 1, px + 5, py + 4], fill=MAHAGONI, outline=INK); _knauf(d, px + pw - 7, py + ph - 6)
        d.line([(px + 1, py + 4), (px + 1, py + ph - 7)], fill=MESSING, width=2)
    return deco


def tuer_seite(schild=True):
    """Tür nach draußen in einer Seitenwand, von oben gesehen. schild: grüner Notausgang, sonst die Haustür der Eigentümer aus Mahagoni"""
    def deco(room, d, im, px, py, pw, ph):
        d.rectangle([px + 2, py + 1, px + pw - 3, py + ph - 2], fill=HOLZ_D, outline=INK); d.rectangle([px + 5, py + 4, px + pw - 6, py + ph - 5], fill=(46, 110, 84) if schild else MAHAGONI, outline=INK)
        if schild: d.rectangle([px + 9, py + 8, px + pw - 10, py + 15], fill=(40, 150, 90), outline=WEISS); d.polygon([(px + 11, py + 11), (px + 16, py + 9), (px + 16, py + 14)], fill=WEISS)
        else: d.rectangle([px + 9, py + 8, px + pw - 10, py + ph - 9], outline=GOLD)
        _knauf(d, px + pw - 9, py + ph - 9, 2)
    return deco


def tuer_sued():
    """Notausgang in einer Südwand des Erdgeschosses: grüne Doppeltür mit Glasfeld und Schild, sie führt ebenerdig hinaus"""
    def deco(room, d, im, px, py, pw, ph):
        d.rectangle([px - 3, py - 2, px + pw + 2, py + ph - 1], fill=HOLZ_D, outline=INK)
        for q in (px + 1, px + pw / 2 + 1): d.rectangle([q, py + 3, q + pw / 2 - 3, py + ph - 3], fill=(46, 110, 84), outline=INK); d.rectangle([q + 3, py + 6, q + pw / 2 - 6, py + ph / 2 + 2], fill=GLAS, outline=INK)
        d.rectangle([px + 6, py - 11, px + pw - 7, py - 3], fill=(40, 150, 90), outline=INK); d.polygon([(px + 10, py - 7), (px + 15, py - 9), (px + 15, py - 5)], fill=WEISS); d.line([(px + 15, py - 7), (px + 21, py - 7)], fill=WEISS)
    return deco


def schacht():
    """Schacht des Eigentümeraufzugs in einem Stockwerk, an dem er nicht hält: Mauerkrone, darin Seile und Führungsschienen von oben"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 3, py + 3, px + pw - 4, py + ph - 4
        d.rectangle([a, b, c, e], fill=(24, 20, 20), outline=MESSING_D)
        for q in (a + 4, c - 4): d.line([(q, b + 2), (q, e - 2)], fill=(96, 100, 108), width=2)
        m, n = (a + c) / 2, (b + e) / 2; d.ellipse([m - 5, n - 5, m + 5, n + 5], outline=MESSING, width=2); d.ellipse([m - 1, n - 1, m + 1, n + 1], fill=MESSING_H)
    return deco


def kajuetbad(stelle=None):
    """Kompaktes Bad wie auf einem Schiff (2 x 1 oder 1 x 2 Felder): Dusche, daneben WC und Waschbecken unter einem Spiegel, niedrige Holzwand ringsum.
    stelle: wo man davorsteht (Pixel), wenn nur eines der beiden Felder an den freien Boden grenzt"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T + 1, (x + w) * T - 1, (y + h) * T - 1
        zx, zy = (x + 1, y) if w > h else (x, y + 1)                                    # zweites Feld: WC und Waschbecken
        p, q, u = [stelle] * 3 if stelle else [(x * T + 16, y * T + 16), (zx * T + 11, zy * T + 18), (zx * T + 24, zy * T + 12)]
        room.spot("dusche", *p); room.spot("wc", *q); room.spot("geraet", *u, "waschbecken")

        def draw(d, im):
            room.shadow(a, b + 2, c, e)
            d.rectangle([a, b, c, e], fill=(222, 232, 232), outline=INK)
            for q in range(int(a) + 8, int(c), 8): d.line([(q, b + 1), (q, e - 1)], fill=(196, 212, 214))
            for v in range(int(b) + 8, int(e), 8): d.line([(a + 1, v), (c - 1, v)], fill=(196, 212, 214))
            p, q = x * T, y * T
            d.rectangle([p + 5, q + 5, p + 27, q + 27], fill=(206, 226, 232), outline=(130, 164, 172)); d.ellipse([p + 13, q + 18, p + 19, q + 24], fill=(150, 156, 160), outline=INK)
            p, q = zx * T, zy * T
            d.rectangle([p + 4, q + 6, p + 16, q + 12], fill=WEISS, outline=INK); d.ellipse([p + 4, q + 11, p + 16, q + 26], fill=WEISS, outline=INK); d.ellipse([p + 7, q + 14, p + 13, q + 23], fill=(214, 232, 238))
            d.rectangle([p + 19, q + 6, p + 29, q + 18], fill=HOLZ, outline=INK); d.ellipse([p + 20, q + 8, p + 28, q + 16], fill=WEISS, outline=INK); d.rectangle([p + 23, q + 5, p + 25, q + 10], fill=MESSING)
            for u in ((a, b, c, b + 3), (a, b, a + 3, e), (c - 3, b, c, e), (a, e - 3, c, e)): d.rectangle(u, fill=HOLZ, outline=INK)
            if w > h: d.rectangle([x * T + 30, b, x * T + 33, e], fill=HOLZ, outline=INK)
            else: d.rectangle([a, y * T + 30, c, y * T + 33], fill=HOLZ, outline=INK)
            p, q = x * T, y * T; d.line([(p + 16, q + 3), (p + 16, q + 8)], fill=MESSING_D, width=3); d.ellipse([p + 10, q + 6, p + 22, q + 14], fill=MESSING, outline=INK)      # Brause: bleibt im eigenen Feld
        room.add(e, draw)
    return item


# ====================== Eigentümersuite ======================
def leitpult():
    """Leitstand des Eigentümers: großer Schreibtisch mit drei Bildschirmen (Lageplan, Zahlen, Kamera) und Kapitänsstuhl davor"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 5, (x + w) * T - 2, (y + h) * T - 9
        room.spot("geraet", (a + c) / 2, (y + h / 2) * T, "leitstand"); room.spot("sitz", (a + c) / 2, (y + h) * T - 4)

        def draw(d, im):
            room.shadow(a, b + 4, c, e + 2)
            box(d, a, b + 9, c, e, 9, lite(MAHAGONI, 20), MAHAGONI)
            d.line([(a + 1, e - 2), (c - 1, e - 2)], fill=MESSING)
            sw = (c - a - 10) / 3
            for i in range(3):
                q = a + 4 + i * (sw + 1)
                d.rectangle([q, b - 17, q + sw, b + 3], fill=(24, 28, 34), outline=INK); d.rectangle([q + 2, b - 15, q + sw - 2, b + 1], fill=[(40, 84, 74), (30, 44, 70), (54, 60, 70)][i])
                if i == 0:
                    d.line([(q + 4, b - 3), (q + 10, b - 11), (q + sw - 6, b - 8), (q + sw - 10, b - 2)], fill=(240, 220, 160)); d.ellipse([q + 8, b - 8, q + 13, b - 4], fill=(70, 140, 190))
                elif i == 1:
                    for k in range(5): d.rectangle([q + 5 + k * 4, b - 1 - (k * 5 % 9 + 3), q + 7 + k * 4, b - 1], fill=[(120, 220, 160), (250, 200, 60)][k % 2])
                else: d.rectangle([q + 5, b - 11, q + 12, b - 5], fill=(150, 160, 170)); d.line([(q + 4, b - 3), (q + sw - 4, b - 3)], fill=(120, 130, 140))
                d.rectangle([q + sw / 2 - 2, b + 3, q + sw / 2 + 2, b + 5], fill=INK)
            m = (a + c) / 2
            d.rounded_rectangle([m - 9, e + 1, m + 9, e + 10], 3, fill=LEDER, outline=INK); d.rounded_rectangle([m - 10, e + 7, m + 10, e + 13], 3, fill=dark(LEDER, 0.72), outline=INK)
            for q in (m - 10, m + 10): _knauf(d, q, e + 6, 1)
        room.add(e + 12, draw); room.lamp((a + c) / 2, e + 4, 60, 0.6)
    return item


def parkmodell():
    """Tisch mit dem Modell des ganzen Parks: Leuchtturm, Pyramide, Schornsteine, Eiskuppel, Hafenbecken"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 3, y * T + 4, (x + w) * T - 3, (y + h) * T - 5
        room.spot("geraet", (x + w / 2) * T, (y + h / 2) * T, "parkmodell")

        def draw(d, im):
            room.shadow(a, b + 6, c, e + 2)
            box(d, a, b + 9, c, e, 9, HOLZ, HOLZ_D); g = e - 10
            d.rectangle([a + 3, b + 3, c - 3, g], fill=(116, 150, 96), outline=MESSING_D)
            mx, my = (a + c) / 2, (b + g) / 2
            d.rectangle([a + 4, b + 4, mx, my], fill=(170, 150, 110)); d.rectangle([mx, my, c - 4, g - 1], fill=(214, 230, 240)); d.rectangle([a + 4, my, mx, g - 1], fill=(150, 104, 84))
            d.ellipse([a + 7, my - 12, a + 21, my - 3], fill=(70, 130, 160)); d.line([(mx, b + 4), (mx, g - 1)], fill=(226, 210, 176), width=2); d.line([(a + 4, my), (c - 4, my)], fill=(226, 210, 176), width=2)
            d.rectangle([a + 15, my - 25, a + 18, my - 7], fill=WEISS, outline=INK); d.rectangle([a + 15, my - 28, a + 18, my - 25], fill=ROT)
            d.polygon([(mx + 5, my - 4), (mx + 14, my - 17), (mx + 23, my - 4)], fill=(222, 196, 130), outline=INK); d.line([(mx + 14, my - 17), (mx + 16, my - 4)], fill=(180, 150, 90))
            for q in (a + 8, a + 13): d.rectangle([q, g - 15, q + 2, g - 4], fill=(90, 50, 42), outline=INK)
            d.pieslice([mx + 5, my + 3, mx + 22, my + 19], 180, 360, fill=(190, 220, 240), outline=INK)
        room.add(e, draw); room.lamp((a + c) / 2, (b + e) / 2, 50, 0.6)
    return item


# ====================== Terrasse, Wasser ======================
def fernrohr():
    """Messingfernrohr auf Dreibein, zum Hafen gerichtet"""
    def item(room, x, y, w, h):
        a, b = x * T + 16, y * T + 26
        room.spot("aussicht", a, b - 8)

        def draw(d, im):
            room.shadow(a - 8, b - 4, a + 9, b + 2, 1)
            for q in (-8, 0, 8): d.line([(a, b - 16), (a + q, b + (0 if q else 2))], fill=HOLZ_D, width=2)
            d.line([(a - 9, b - 15), (a + 12, b - 26)], fill=MESSING_D, width=6); d.line([(a - 9, b - 16), (a + 12, b - 27)], fill=MESSING, width=3); d.ellipse([a + 9, b - 31, a + 16, b - 22], fill=MESSING_H, outline=MESSING_D)
            _knauf(d, a, b - 18, 2)
        room.add(b + 2, draw)
    return item


def poller():
    def item(room, x, y, w, h):
        a, b = x * T + 16, y * T + 24

        def draw(d, im):
            room.shadow(a - 7, b - 6, a + 7, b + 2, 1)
            d.rectangle([a - 5, b - 14, a + 5, b], fill=EISEN, outline=INK); d.ellipse([a - 8, b - 19, a + 8, b - 11], fill=lite(EISEN, 20), outline=INK)
            for v in (b - 8, b - 5): d.arc([a - 8, v - 3, a + 8, v + 4], 0, 180, fill=TAU, width=2)
        room.add(b + 2, draw)
    return item


def sonnensegel(x0, y0, x1, y1, farbe=MARINE):
    """Gestreifte Markise über einem Teil der Terrasse (Deck-Ebene, durchscheinend, mit Volant); Angaben in Feldern"""
    def machen(room):
        a, b, c, e = int(x0 * T), int(y0 * T - 26), int(x1 * T), int(y1 * T - 26)

        def oben(d, im):
            for i, q in enumerate(range(a, c, 12)):
                cc = [CREME, farbe][i % 2]; u = min(q + 11, c)
                d.rectangle([q, b, u, e], fill=ALPHA(cc, 176)); d.pieslice([q, e - 5, u, e + 6], 0, 180, fill=ALPHA(dark(cc, 0.86), 220))
            d.rectangle([a - 2, b - 3, c + 1, b], fill=ALPHA(HOLZ), outline=ALPHA(INK)); d.line([(a, e), (c, e)], fill=ALPHA(dark(CREME, 0.7), 220))
            for q in (a, c - 2): d.line([(q, e), (q, e + 22)], fill=ALPHA(HOLZ_D), width=3)
        room.top(oben)
    return machen


WASSER = (52, 92, 112)


def gelaender(seite):
    """Terrassenkante über dem Kanal: Bohlen, Pfosten mit Messingkappen, zwei Taue, dahinter Wasser. seite = wo das Wasser liegt: 'e', 's' oder
    'n'; 'ecke' = Südostecke mit dem Pfosten, '' = nur Wasser"""
    def deco(room, d, im, px, py, pw, ph):
        c, e = px + pw - 1, py + ph - 1
        d.rectangle([px, py, c, e], fill=WASSER)
        if seite in ("ecke", ""):
            if seite: d.rectangle([px, py, px + 15, py + 12], fill=(190, 154, 106)); d.rectangle([px + 10, py + 6, px + 19, py + 16], fill=HOLZ, outline=INK); d.ellipse([px + 10, py + 2, px + 19, py + 10], fill=MESSING, outline=MESSING_D)
        elif seite == "e":
            d.rectangle([px, py, px + 15, e], fill=(190, 154, 106))
            for v in range(int(py), int(e), 6): d.line([(px, v), (px + 15, v)], fill=(120, 90, 60))
            d.rectangle([px + 15, py, px + 19, e], fill=dark(HOLZ, 0.7), outline=INK)
            for q in (px + 13, px + 16): d.line([(q, py), (q, e)], fill=TAU)
            for v in (py + 4, py + 20): d.rectangle([px + 11, v, px + 18, v + 8], fill=HOLZ, outline=INK); d.ellipse([px + 11, v - 4, px + 18, v + 2], fill=MESSING, outline=MESSING_D)
        else:
            y0, y1 = (py, py + 15) if seite == "s" else (e - 15, e)
            d.rectangle([px, y0, c, y1], fill=(190, 154, 106))
            for v in range(int(y0) + 3, int(y1), 6): d.line([(px, v), (c, v)], fill=(120, 90, 60))
            m = y1 - 3 if seite == "s" else y0
            for q in (m - 4, m): d.line([(px, q), (c, q)], fill=TAU, width=2)
            for q in (px + 3, px + 19): d.rectangle([q, m - 7, q + 6, m + 4], fill=HOLZ, outline=INK); d.ellipse([q, m - 10, q + 6, m - 5], fill=MESSING, outline=MESSING_D)
    return deco


def male_umgebung(base, felder, tiefe=5):
    """Was das Haus umgibt, dunkel und nur als Ahnung: Dächer der Kulissenhäuser (#), Hecken (T), Pflaster (alles andere). felder: {(x, y): (Zeichen, Abstand)}"""
    a = np.asarray(base).copy(); BGc = np.array(inroom.BG, np.float32); H, W = a.shape[:2]
    K = np.zeros((H // T, W // T), np.float32)
    for (x, y), (_, n) in felder.items(): K[y, x] = max(0.0, 0.62 * (1 - (n - 1) / tiefe))
    K = np.asarray(Image.fromarray(K).resize((W, H), Image.BILINEAR))
    for (x, y), (z, n) in felder.items():
        x0, y0 = x * T, y * T; Y, X = np.mgrid[y0:y0 + T, x0:x0 + T]; c = np.empty((T, T, 3), np.float32)
        if z == "T":
            c[:] = (52, 84, 56); d1, d2, ox, oy, idv = N.cells(X, Y, 13, 77); c[(ox + oy) < -3] = (68, 104, 66); c[d2 - d1 < 1.5] = (36, 60, 42)
        elif z == "#":
            c[:] = (118, 66, 52); c[Y % 8 == 0] = (84, 46, 38); c[(X + (Y // 8) * 8) % 16 == 0] = (96, 54, 44)
        else: c[:] = (112, 106, 96); c[(X % 16 == 0) | (Y % 16 == 0)] = (90, 84, 76)
        k = K[y0:y0 + T, x0:x0 + T, None]; a[y0:y0 + T, x0:x0 + T, :3] = c * k + BGc * (1 - k)
    return Image.fromarray(a)


def male_steg(im, weg):
    """Beleuchteter Weg vor dem Haupteingang bis zum Türfeld der JSON: weg = Eckpunkte in Feldern, je ein Feld breit. Über Wasser und Ufer ein
    Holzsteg mit Geländer, durch die Häuserzeile (die letzten Felder vor dem Ziel) ein gepflasterter Torweg, am Ziel das Tor."""
    lay = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay); zellen = []
    for (x0, y0), (x1, y1) in zip(weg, weg[1:]):
        n = max(abs(x1 - x0), abs(y1 - y0)); zellen += [(x0 + (x1 - x0) * k // n, y0 + (y1 - y0) * k // n) for k in range(n + 1)]
    zellen = list(dict.fromkeys(zellen))[1:]; da = set(zellen) | {weg[0]}; tor = weg[-1][0] - 5                     # ab hier stehen die Kulissenhäuser
    for x, y in zellen:
        a, b, c, e = x * T, y * T, x * T + T - 1, y * T + T - 1; haus = x >= tor
        quer = (x - 1, y) in da or (x + 1, y) in da
        if haus:
            d.rectangle([a, b, c, e], fill=ALPHA((112, 106, 96)))
            for q in range(a, c, 8): d.line([(q, b), (q, e)], fill=ALPHA((90, 84, 76)))
            for v in range(b, e, 8): d.line([(a, v), (c, v)], fill=ALPHA((90, 84, 76)))
        else:
            for q in range(4):
                u = (a + q * 8, b, a + q * 8 + 7, e) if quer else (a, b + q * 8, c, b + q * 8 + 7)
                d.rectangle(u, fill=ALPHA((186, 148, 100) if q % 2 else (172, 134, 88)), outline=ALPHA((104, 76, 50)))
        for dx, dy, u in ((0, -1, (a, b - 3, c, b)), (0, 1, (a, e, c, e + 3)), (-1, 0, (a - 3, b, a, e)), (1, 0, (c, b, c + 3, e))):
            if (x + dx, y + dy) not in da and (x, y) != weg[-1]: d.rectangle(u, fill=ALPHA((84, 46, 38) if haus else HOLZ_D))
    for i, (x, y) in enumerate(zellen):
        if i % 3 != 1: continue
        for dx, dy in ((0, -1), (0, 1), (-1, 0), (1, 0)):                                                   # Pfosten mit Laterne am Geländer
            if (x + dx, y + dy) in da: continue
            px, py = x * T + 16 + dx * 17, y * T + 16 + dy * 17
            d.ellipse([px - 14, py - 14, px + 14, py + 14], fill=(255, 214, 130, 46)); d.rectangle([px - 3, py - 4, px + 3, py + 7], fill=ALPHA(HOLZ), outline=ALPHA(INK)); d.ellipse([px - 4, py - 9, px + 4, py - 1], fill=(255, 226, 150, 255), outline=ALPHA(MESSING_D))
    x, y = weg[-1]; a, b = x * T, y * T                                                                      # Tor zur Teergasse: das Türfeld der JSON
    d.rectangle([a, b - 6, a + T - 1, b + T + 5], fill=ALPHA(HOLZ_D), outline=ALPHA(INK)); d.rectangle([a + 4, b, a + T - 5, b + T - 1], fill=(255, 226, 150, 255), outline=ALPHA(MESSING_D)); d.line([(a + 16, b), (a + 16, b + T - 1)], fill=ALPHA(MESSING_D), width=2)
    im.alpha_composite(lay)
    return im


def male_kanal(base, felder, boote=(), T=T):
    """Hafen- und Kanalwasser auf die Felder außerhalb des Hauses malen. felder: {(x, y): Abstand zum Haus in Feldern}; weiter draußen wird es
    dunkler, bis es im Schwarz der Karte endet. boote: [(x, y, art)] in Feldern, art 'ruder' | 'lastkahn'."""
    a = np.asarray(base).copy(); H, W = a.shape[:2]; BGc = np.array(inroom.BG, np.float32)
    K = np.zeros((H // T, W // T), np.float32)
    for (x, y), dist in felder.items(): K[y, x] = max(0.0, 1 - max(0, dist - 3) / 5)
    K = np.asarray(Image.fromarray(K).resize((W, H), Image.BILINEAR))                    # weicher Übergang ins Dunkle
    for (x, y), dist in felder.items():
        x0, y0 = x * T, y * T
        if not (0 <= x0 < W and 0 <= y0 < H): continue
        Y, X = np.mgrid[y0:y0 + T, x0:x0 + T]
        v, v2 = N.fbm(X, Y, 44, 509, 2), N.fbm(X + 300, Y, 30, 510, 2)
        c = np.empty((T, T, 3), np.float32); c[:] = (52, 92, 112)
        c[v > 0.58] = (44, 80, 100); c[(np.abs(v - 0.5) < 0.016) | (np.abs(v2 - 0.5) < 0.014)] = (104, 150, 164)
        k = K[y0:y0 + T, x0:x0 + T, None] if dist > 2 else 1.0
        a[y0:y0 + T, x0:x0 + T, :3] = c * k + BGc * (1 - k)
    im = Image.fromarray(a); d = ImageDraw.Draw(im)
    for x, y, art in boote:
        px, py = x * T, y * T
        if art == "ruder":
            d.ellipse([px - 10, py - 20, px + 12, py + 24], fill=(30, 56, 70)); d.polygon([(px, py - 22), (px + 9, py - 8), (px + 9, py + 14), (px + 5, py + 20), (px - 5, py + 20), (px - 9, py + 14), (px - 9, py - 8)], fill=HOLZ, outline=INK)
            d.polygon([(px, py - 16), (px + 6, py - 6), (px + 6, py + 13), (px - 6, py + 13), (px - 6, py - 6)], fill=HOLZ_D)
            for v in (py - 3, py + 7): d.rectangle([px - 7, v, px + 7, v + 3], fill=HOLZ_H, outline=INK)
            d.line([(px - 14, py + 9), (px + 4, py - 2)], fill=HOLZ_H, width=2)
        else:
            d.polygon([(px, py - 58), (px + 17, py - 38), (px + 18, py + 48), (px + 12, py + 58), (px - 12, py + 58), (px - 18, py + 48), (px - 17, py - 38)], fill=MARINE_D, outline=INK)
            d.polygon([(px, py - 50), (px + 13, py - 34), (px + 14, py + 46), (px + 9, py + 53), (px - 9, py + 53), (px - 14, py + 46), (px - 13, py - 34)], fill=(166, 124, 82), outline=INK)
            for v in range(int(py) - 32, int(py) + 50, 6): d.line([(px - 12, v), (px + 12, v)], fill=(140, 100, 64))
            d.rectangle([px - 9, py + 20, px + 9, py + 42], fill=(140, 60, 48), outline=INK); d.rectangle([px - 6, py + 24, px + 6, py + 30], fill=GLAS, outline=INK)
            for q, v, cc in ((-5, -18, HOLZ), (5, -14, TAU), (-4, -2, HOLZ_H), (5, 2, HOLZ)): d.rectangle([px + q - 5, py + v - 5, px + q + 5, py + v + 5], fill=cc, outline=INK)
            d.ellipse([px - 3, py - 44, px + 3, py - 38], fill=(255, 226, 150), outline=MESSING_D)
    return im


if __name__ == "__main__":
    from inroom import Plan
    p = Plan(24, 12); p.north(0, 23, 0); p.exit(12)
    r = Haus("Muster 2", str(p), floor="hh-kajuete", wall="hh-salon")
    st = lambda fn, x, y, w=1, h=1: fn(r, x, y, w, h)
    st(treppenlauf("ab"), 1, 3, 1, 3); st(treppenlauf("auf"), 3, 3, 2, 3); st(kamin(), 6, 3, 2, 1); st(garderobe(), 9, 3); st(rueckbuffet(), 11, 3, 4, 1); st(waescheregal(), 16, 3, 2, 1); st(spinde(), 19, 3, 3, 1)
    for i, g in enumerate(("kerze", "austern", "schach", "tee", "zeitung")): st(salontisch(g), 6 + i, 5)
    st(garnhaspel(), 12, 5); st(servierwagen(), 14, 5); st(muellschleuse(), 16, 5); st(leitpult(), 1, 8, 3, 1); st(parkmodell(), 5, 7, 2, 2); st(fernrohr(), 8, 8); st(poller(), 10, 8); st(vorhang(), 18, 6)
    for i in range(4): r.wallart.append((panorama(), 23, 3 + i, 1, 1, {}))
    r.wallart.append((feuerloescher(), 2, 1, 1, 2, {})); sonnensegel(19, 8, 22, 10)(r)
    base, top = r.render()
    base = male_kanal(base, {(x, y): 1 + x - 12 for x in range(13, 18) for y in range(6, 11)}, [(14, 8, "lastkahn"), (16, 8, "ruder")])
    Image.alpha_composite(base, top).convert("RGB").save(sys.argv[1])
