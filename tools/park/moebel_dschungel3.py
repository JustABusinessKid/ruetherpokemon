"""Moebel der Welt Dschungelabenteuer, Teil 3: die Pyramide (Tempelsaal, Shop Der Tempelwaechter, Grabkanal, Tempelbar). Aufbau wie moebel_dschungel.py.
Die zwei verborgenen Tueren (Regal, Steinwand) sind Wanddeko auf einem Tuerfeld in einer Nordwand; ein Lichtspalt und Spuren am Boden verraten sie."""
import math
import noise as N, pal as P
from inroom import T, dark, lite
import infurn as F, infurn2 as G
import moebel_dschungel as M
from moebel_dschungel import INK, GOLD, GOLD2, KOHLE, SAND0, SAND1, SAND2, SAND3, GRAB0, GRAB1, GRAB2, LAPIS, ROT, TUERKIS, OCKER, HOLZ, DHOLZ, BLATT0, BLATT1, BLATT2, STAHL, FLAMME


# ====================== verborgene Tueren ======================
def regaltuer(kind="books"):
    """Regal vor dem Geheimgang: sieht aus wie die Nachbarn (infurn2.shelf), ein Lichtspalt rechts und Schleifspuren im Bogen am Boden verraten es"""
    regal = G.shelf(kind, HOLZ)

    def deco(room, d, im, px, py, pw, ph):
        b = py - T if room.facerow(int(px // T), int(py // T) - 1) == 2 else py
        regal(room, d, im, px, b, pw, py + ph - b)
        d.line([(px + pw - 2, b + 7), (px + pw - 2, py + ph - 6)], fill=(255, 226, 150))
        for r in (22, 27): d.arc([px + 2 - r, py + ph - r * 0.6, px + 2 + r, py + ph + r * 0.6], 8, 82, fill=SAND3)
    return deco


def steinwand():
    """Steinwand, die auf Druck aufgeht (Zugang der Unterkunft Grabkammer): Hieroglyphenplatte ohne Knauf, ein Zeichen ist blank gerieben, feine Fuge ringsum"""
    def deco(room, d, im, px, py, pw, ph):
        b = py - T if room.facerow(int(px // T), int(py // T) - 1) == 2 else py
        a, c, e = px + 1, px + pw - 2, py + ph - 7
        d.rectangle([a, b + 6, c, e], fill=SAND1, outline=SAND3)
        for i in range(12): M.glyphe(d, a + 3 + (i % 3) * 9, b + 10 + (i // 3) * 11, i * 5 + 2, (124, 88, 52))
        d.ellipse([a + 11, b + 30, a + 19, b + 41], fill=lite(SAND0, 14), outline=GOLD2); M.glyphe(d, a + 12, b + 31, 7, (168, 124, 70))
        d.line([(c, b + 8), (c, e - 1)], fill=(255, 226, 150))
        d.arc([a - 18, e - 6, a + 26, e + 18], 20, 80, fill=SAND3)
    return deco


# ====================== Tempelsaal ======================
def tajineherd():
    """Schauherd vor der Sonnenscheibe: Kegeltoepfe ueber der Glut, dazwischen Schalen mit Gewuerz"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "tajineherd"); room.spot("personal", (a + c) / 2, b - 4, "koch")

        def draw(d, im):
            room.shadow(a, b, c, e)
            F.box(d, a, b + 14, c, e, 14, SAND1, SAND3)
            for i, u in enumerate(range(int(a) + 3, int(c) - 6, 8)): M.glyphe(d, u, e - 11, i * 3 + x, (124, 88, 52))
            for i, u in enumerate(range(int(a) + 12, int(c) - 8, 22)):
                d.ellipse([u - 9, b + 3, u + 9, b + 13], fill=(70, 40, 30), outline=INK); d.ellipse([u - 7, b + 5, u + 7, b + 11], fill=FLAMME[0])
                col = [ROT, OCKER, TUERKIS, LAPIS][i % 4]
                d.ellipse([u - 8, b + 1, u + 8, b + 9], fill=dark(col, 0.8), outline=INK)
                d.polygon([(u - 7, b + 4), (u + 7, b + 4), (u + 2, b - 12), (u - 2, b - 12)], fill=col, outline=INK); d.ellipse([u - 2, b - 15, u + 2, b - 11], fill=GOLD, outline=GOLD2)
                d.line([(u - 5, b), (u + 5, b)], fill=GOLD)
        room.add(e, draw); room.lamp((a + c) / 2, e, 90, 0.9)
    return item


def wasserbecken():
    """Nilbecken: flaches Becken mit Goldrand, Lotus und Papyrus (Feldstueck)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 2, (x + w) * T - 3, (y + h) * T - 3
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "nilbecken")

        def draw(d, im):
            d.rectangle([a, b, c, e], fill=SAND2, outline=INK); d.rectangle([a + 2, b + 2, c - 2, e - 2], outline=GOLD)
            d.rectangle([a + 5, b + 5, c - 5, e - 5], fill=(52, 132, 140), outline=INK)
            for v in range(int(b) + 9, int(e) - 7, 6): u = a + 7 + (v * 5) % max(1, int(c - a - 20)); d.line([(u, v), (u + 7, v)], fill=(140, 208, 208))
            for i, v in enumerate(range(int(b) + 14, int(e) - 9, 20)): _lotus(d, a + 11 + (i * 9) % max(1, int(c - a - 20)), v, i)
        room.add(b - 700, draw)
    return item


def _lotus(d, u, v, i=0):
    d.ellipse([u - 7, v - 3, u + 7, v + 4], fill=BLATT1, outline=BLATT2); d.line([(u, v), (u + 7, v - 1)], fill=(52, 132, 140))
    col = [(250, 180, 206), (250, 244, 236), (170, 190, 250)][i % 3]
    for dx in (-4, 0, 4): d.polygon([(u + dx - 2, v), (u + dx * 1.4, v - 8), (u + dx + 2, v)], fill=col, outline=dark(col, 0.7))
    d.point((u, v - 3), fill=GOLD)


def lotus():
    """Lotus und Papyrus im Wasser (Feldstueck auf kanal)"""
    def item(room, x, y, w, h):
        r = F.rng_of(x, y, 31)

        def draw(d, im):
            for i in range(w * h):
                u, v = (x + i % w) * T + 9 + r.random() * 12, (y + i // w) * T + 12 + r.random() * 12
                if (i + x + y) % 3 == 1: _papyrus(d, u, v + 8, i)
                else: _lotus(d, u, v, i + x)
        room.add((y + h) * T - 2, draw)
    return item


def _papyrus(d, u, v, i=0):
    for k in range(4):
        q = u - 7 + k * 5; hh = 24 + (k * 7 + i * 3) % 12
        d.line([(u - 2 + k, v), (q, v - hh)], fill=BLATT2, width=2)
        for t in range(7): d.line([(q, v - hh), (q + math.cos(math.pi * (1 + t / 6)) * 7, v - hh + math.sin(math.pi * (1 + t / 6)) * 7)], fill=BLATT0 if t % 2 else BLATT1)


def papyrus():
    """Papyrusstaude am Ufer"""
    def item(room, x, y, w, h):
        def draw(d, im):
            for i in range(w):
                u, v = (x + i) * T + 16, (y + h) * T - 5
                room.shadow(u - 9, v - 4, u + 9, v + 2, 1); d.ellipse([u - 9, v - 4, u + 9, v + 2], fill=(104, 78, 54), outline=(70, 52, 38)); _papyrus(d, u, v, i + x)
        room.add((y + h) * T, draw)
    return item


def garderobe():
    """Garderobe am Empfang: Stange mit Leihsakkos und Tuechern (Dresscode), Hutablage"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 2, (y + h) * T - 3
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "garderobe")

        def draw(d, im):
            room.shadow(a, e - 10, c, e)
            for u in (a + 1, c - 3): d.rectangle([u, b - 16, u + 2, e], fill=GOLD, outline=GOLD2)
            d.rectangle([a, b - 18, c, b - 15], fill=GOLD, outline=GOLD2); d.rectangle([a, e - 3, c, e], fill=DHOLZ, outline=INK)
            for i, u in enumerate(range(int(a) + 6, int(c) - 11, 9)):
                col = [KOHLE, LAPIS, (236, 230, 214), ROT, (70, 74, 84)][i % 5]
                d.polygon([(u + 4, b - 14), (u + 10, b - 9), (u + 9, e - 10), (u - 1, e - 10), (u - 2, b - 9)], fill=col, outline=INK); d.line([(u + 4, b - 12), (u + 4, e - 12)], fill=lite(col, 40))
        room.add(e, draw)
    return item


# ====================== Shop Der Tempelwaechter ======================
def vitrine(was="amphore"):
    """Glasvitrine auf Sandsteinsockel: amphore, skarabaeus, maske, kelch, papyrus"""
    def item(room, x, y, w, h):
        m, b, e = (x + w / 2) * T, y * T, (y + h) * T - 3
        room.spot("regal", m, (b + e) / 2, "vitrine-" + was)

        def draw(d, im):
            room.shadow(m - 11, e - 10, m + 11, e)
            F.box(d, m - 12, e - 10, m + 12, e, 12, SAND0, SAND2); M.glyphe(d, m - 8, e - 10, x * 3 + y, SAND3); M.glyphe(d, m + 1, e - 10, x + y * 5, SAND3)
            t, u = e - 44, e - 14
            d.rectangle([m - 10, t, m + 10, u], fill=(206, 230, 234), outline=INK)
            n = (t + u) / 2
            if was == "amphore": d.ellipse([m - 6, n - 5, m + 6, n + 10], fill=ROT, outline=INK); d.rectangle([m - 2, n - 11, m + 2, n - 4], fill=ROT, outline=INK); d.line([(m - 5, n + 2), (m + 5, n + 2)], fill=KOHLE)
            elif was == "skarabaeus": d.ellipse([m - 6, n - 6, m + 6, n + 8], fill=LAPIS, outline=INK); d.line([(m, n - 4), (m, n + 7)], fill=INK); d.ellipse([m - 4, n - 10, m + 4, n - 4], fill=TUERKIS, outline=INK)
            elif was == "maske":
                d.polygon([(m - 8, n + 10), (m - 7, n - 9), (m + 7, n - 9), (m + 8, n + 10)], fill=GOLD, outline=GOLD2)
                for v in range(int(n) - 7, int(n) + 9, 3): d.line([(m - 7, v), (m - 5, v)], fill=LAPIS); d.line([(m + 5, v), (m + 7, v)], fill=LAPIS)
                d.ellipse([m - 4, n - 6, m + 4, n + 6], fill=lite(GOLD, 20), outline=GOLD2); d.point((m - 2, n - 1), fill=INK); d.point((m + 2, n - 1), fill=INK)
            elif was == "kelch": d.polygon([(m - 6, n - 7), (m + 6, n - 7), (m + 2, n + 2), (m - 2, n + 2)], fill=GOLD, outline=GOLD2); d.rectangle([m - 1, n + 2, m + 1, n + 8], fill=GOLD); d.rectangle([m - 5, n + 8, m + 5, n + 10], fill=GOLD, outline=GOLD2)
            else:
                d.rectangle([m - 7, n - 8, m + 7, n + 9], fill=(240, 226, 186), outline=GOLD2)
                for k in range(4): M.glyphe(d, m - 6 + (k % 2) * 7, n - 7 + (k // 2) * 8, k * 5 + x, (124, 88, 52))
            d.line([(m - 7, u - 3), (m - 3, t + 4)], fill=(255, 255, 255)); d.rectangle([m - 10, t, m + 10, t + 2], fill=GOLD, outline=GOLD2)
        room.add(e, draw); room.lamp(m, e, 34, 0.5)
    return item


def grabungskiste():
    """Ausprobieren: Sandkasten mit halb vergrabenen Scherben, Pinsel und Schaufel (Feldstueck)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 6, (x + w) * T - 3, (y + h) * T - 3
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "grabungskiste")

        def draw(d, im):
            room.shadow(a, b, c, e); F.box(d, a, b + 8, c, e, 8, HOLZ, DHOLZ)
            d.rectangle([a + 4, b + 4, c - 4, e - 11], fill=(232, 196, 104), outline=INK)
            r = F.rng_of(x, y, 41)
            for k in range(w * h * 14): d.point((a + 6 + r.random() * (c - a - 12), b + 6 + r.random() * (e - b - 20)), fill=(196, 156, 70))
            d.pieslice([a + 10, b + 6, a + 26, b + 22], 180, 330, fill=ROT, outline=INK); d.ellipse([a + 34, b + 8, a + 44, b + 15], fill=LAPIS, outline=INK)
            d.line([(c - 24, b + 7), (c - 12, b + 13)], fill=HOLZ, width=3); d.polygon([(c - 13, b + 10), (c - 8, b + 13), (c - 13, b + 17)], fill=(170, 176, 184), outline=INK)
            if h > 1: d.rounded_rectangle([a + 14, e - 32, a + 40, e - 16], 5, fill=SAND0, outline=SAND3); d.ellipse([a + 17, e - 29, a + 27, e - 19], fill=GOLD, outline=GOLD2)
        room.add(e, draw)
    return item


def _ware(d, art, u, v, i=0):
    """ein Stueck Ware, Fuss bei (u, v), rund 12 x 12 Pixel"""
    if art == "huete":
        col = [(206, 176, 120), (150, 110, 70), (226, 206, 160)][i % 3]
        d.ellipse([u - 7, v - 5, u + 7, v], fill=col, outline=INK); d.pieslice([u - 4, v - 11, u + 4, v], 180, 360, fill=col, outline=INK); d.line([(u - 4, v - 5), (u + 4, v - 5)], fill=[ROT, KOHLE, LAPIS][i % 3])
    elif art == "laternen":
        d.rectangle([u - 4, v - 10, u + 4, v], fill=(70, 62, 56), outline=INK); d.rectangle([u - 2, v - 8, u + 2, v - 2], fill=(255, 210, 120)); d.arc([u - 4, v - 15, u + 4, v - 7], 180, 360, fill=INK)
    elif art == "seile":
        d.ellipse([u - 6, v - 9, u + 6, v], fill=(214, 184, 130), outline=DHOLZ); d.ellipse([u - 3, v - 6, u + 3, v - 3], fill=DHOLZ); d.arc([u - 5, v - 8, u + 5, v - 1], 30, 200, fill=(170, 136, 86))
    elif art == "mumien":
        d.rounded_rectangle([u - 4, v - 13, u + 4, v], 3, fill=(240, 234, 216), outline=INK)
        for k in range(3): d.line([(u - 3, v - 3 - k * 3), (u + 3, v - 4 - k * 3)], fill=(190, 180, 154))
        d.point((u - 1, v - 10), fill=INK); d.point((u + 2, v - 10), fill=INK)
    elif art == "rollen":
        for k in (-3, 1, 5): d.rounded_rectangle([u + k - 2, v - 12 - (k + i) % 4, u + k + 1, v], 1, fill=(240, 226, 186), outline=(150, 116, 70)); d.point((u + k, v - 5), fill=ROT)
    elif art == "kompasse":
        d.ellipse([u - 5, v - 10, u + 5, v], fill=GOLD, outline=GOLD2); d.ellipse([u - 3, v - 8, u + 3, v - 2], fill=(250, 246, 230)); d.line([(u - 2, v - 3), (u + 2, v - 7)], fill=ROT)
    elif art == "masken":
        d.polygon([(u - 5, v), (u - 5, v - 10), (u + 5, v - 10), (u + 5, v)], fill=GOLD, outline=GOLD2); d.ellipse([u - 3, v - 9, u + 3, v - 1], fill=lite(GOLD, 20)); d.line([(u - 5, v - 6), (u - 4, v - 2)], fill=LAPIS); d.line([(u + 4, v - 6), (u + 5, v - 2)], fill=LAPIS)
        d.point((u - 1, v - 6), fill=INK); d.point((u + 1, v - 6), fill=INK)
    else:                                                     # skarabaeen
        d.ellipse([u - 4, v - 9, u + 4, v], fill=[LAPIS, TUERKIS, (70, 120, 80)][i % 3], outline=INK); d.line([(u, v - 6), (u, v - 1)], fill=INK)


def verkaufsregal(art="huete", art2=None):
    """Verkaufsregal mitten im Raum mit Abenteuerware: huete, laternen, seile, mumien (Pluesch), rollen (Papyrus), kompasse, masken, skarabaeen; art2 = unteres Fach"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 8, (x + w) * T - 2, (y + h) * T - 2
        room.spot("regal", (a + c) / 2, (b + e) / 2, art)

        def draw(d, im):
            room.shadow(a, b, c, e)
            d.rectangle([a, b - 14, c, e], fill=DHOLZ, outline=INK)
            for v, was in ((b + 2, art), (b + 19, art2 or art)):
                d.rectangle([a + 2, v - 13, c - 2, v + 1], fill=(70, 50, 36)); d.rectangle([a, v + 1, c, v + 3], fill=HOLZ, outline=INK)
                for i, u in enumerate(range(int(a) + 9, int(c) - 6, 15)): _ware(d, was, u, v + 1, i + x)
            d.rectangle([a - 1, b - 17, c + 1, b - 13], fill=HOLZ, outline=INK)
        room.add(e, draw)
    return item


def warenwand(arten=("masken", "rollen", "kompasse", "mumien")):
    """Regalwand des Tempelwaechters (Wanddeko): je Brett eine Art Ware"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px + 2, py + 5, px + pw - 3, py + ph - 6
        d.rectangle([a, b, c, e], fill=(70, 50, 36), outline=INK)
        n = max(1, int((e - b) / 16)); k = (e - b) / n
        for j in range(n):
            v = b + (j + 1) * k - 2
            d.rectangle([a, v, c, v + 2], fill=HOLZ, outline=INK)
            for i, u in enumerate(range(int(a) + 9, int(c) - 6, 15)): _ware(d, arten[j % len(arten)], u, v, i + j)
        for u in (a, (a + c) / 2, c): d.rectangle([u - 1, b, u + 1, e], fill=HOLZ, outline=INK)
    return deco


# ====================== Grabkanal ======================
def uferkante(room, art="kanal"):
    """Steinkante um alle Wasserfelder einer Bodenart: heller Rand am Ufer, Schatten darunter (Grund-Ebene, unter den Moebeln)"""
    ist = lambda x, y: 0 <= x < room.w and 0 <= y < room.h and room.kind[y][x] == art
    fest = lambda x, y: not (0 <= x < room.w and 0 <= y < room.h) or room.kind[y][x] in ("wall", "void")

    def draw(d, im):
        for y in range(room.h):
            for x in range(room.w):
                if not ist(x, y): continue
                a, b, c, e = x * T, y * T, x * T + T - 1, y * T + T - 1
                if not ist(x, y - 1) and not fest(x, y - 1): d.rectangle([a, b, c, b + 5], fill=SAND2); d.line([(a, b + 5), (c, b + 5)], fill=SAND3); d.rectangle([a, b + 6, c, b + 8], fill=(24, 60, 66))
                if not ist(x, y + 1) and not fest(x, y + 1): d.rectangle([a, e - 4, c, e], fill=SAND1); d.line([(a, e - 5), (c, e - 5)], fill=SAND3)
                if not ist(x - 1, y) and not fest(x - 1, y): d.rectangle([a, b, a + 4, e], fill=SAND1); d.line([(a + 5, b), (a + 5, e)], fill=SAND3)
                if not ist(x + 1, y) and not fest(x + 1, y): d.rectangle([c - 4, b, c, e], fill=SAND1); d.line([(c - 5, b), (c - 5, e)], fill=SAND3)
    room.add(-1100, draw)


def pylon(room, x0, x1, y, zeichen=True):
    """Tor in einer zwei Felder hohen Wand (Oeffnung x0 bis x1, y = obere Reihe): Sturz mit gefluegelter Sonne auf der Deck-Ebene, Pfosten am Boden"""
    a, c, b = x0 * T, (x1 + 1) * T, y * T
    m = (a + c) / 2

    def pfosten(d, im):
        for u in (a - 6, c - 1): d.rectangle([u, b + 14, u + 7, b + 2 * T], fill=SAND0, outline=INK); d.rectangle([u, b + 2 * T - 6, u + 7, b + 2 * T], fill=SAND2, outline=INK)
    room.add(b + 2 * T - 1, pfosten)

    def sturz(d, im):
        v = (255,)
        d.rectangle([a - 9, b - 4, c + 8, b + 16], fill=SAND1 + v, outline=INK + v); d.rectangle([a - 12, b - 9, c + 11, b - 3], fill=SAND0 + v, outline=INK + v)
        for u in range(int(a) - 10, int(c) + 9, 6): d.line([(u, b - 8), (u, b - 4)], fill=(LAPIS if (u // 6) % 2 else ROT) + v, width=2)
        k = min(26, (c - a) / 2 - 2)
        for s in (-1, 1):
            for q in range(3): d.line([(m + s * 6, b + 4 + q * 3), (m + s * (k - q * 5), b + 2 + q * 4)], fill=[LAPIS, TUERKIS, GOLD2][q] + v, width=2)
        d.ellipse([m - 6, b, m + 6, b + 12], fill=GOLD + v, outline=GOLD2 + v)
    room.top(sturz)


def schleusentor():
    """Durchlass des Kanals in der Suedmauer, von oben: Wasser zwischen zwei Steinpfosten, gehobenes Gatter, dahinter Tageslicht vom See"""
    def deco(room, d, im, px, py, pw, ph):
        a, b, c, e = px, py, px + pw - 1, py + ph - 1
        d.rectangle([a, b, c, e], fill=(52, 118, 112))
        for i, v in enumerate(range(int(b) + 3, int(e), 5)): d.line([(a + 6 + (i % 3) * 7, v), (a + 22 + (i % 3) * 9, v)], fill=(120, 196, 206))
        d.rectangle([a, e - 7, c, e], fill=(150, 210, 214))
        for u in (a - 2, c - 5): d.rectangle([u, b - 10, u + 7, e], fill=SAND1, outline=INK); M.glyphe(d, u, b + 6, int(u) % 9, SAND3)
        d.rectangle([a - 2, b - 12, c + 2, b - 5], fill=SAND2, outline=INK)
        for u in range(int(a) + 8, int(c) - 5, 6): d.line([(u, b - 5), (u, b + 1)], fill=(60, 56, 54), width=2)
        room.lamp((a + c) / 2, b - 6, 70, 0.8)
    return deco


def trockner():
    """Warmluftkabine am Ausstieg der Wildwasserbahn: Sandsteinrahmen, Heizroehren, Geblaese"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 3, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, e - 8, "trockner")

        def draw(d, im):
            room.shadow(a, e - 14, c, e)
            d.rectangle([a, b - 22, c, e], fill=SAND2, outline=INK); d.rectangle([a + 4, b - 14, c - 4, e - 1], fill=(66, 46, 40), outline=INK)
            for v in range(int(b) - 10, int(e) - 6, 7): d.line([(a + 6, v), (c - 6, v)], fill=FLAMME[0], width=2); d.line([(a + 6, v - 1), (c - 6, v - 1)], fill=FLAMME[1])
            for i, u in enumerate(range(int(a) + 3, int(c) - 6, 8)): M.glyphe(d, u, b - 22, i * 4 + x, SAND3)
        room.add(e, draw); room.lamp((a + c) / 2, e + 10, 60, 0.9)
    return item


# ====================== Grabkammern ======================
def kippboden():
    """Der Boden scheint zu kippen: schraege, auseinandergerutschte Platten ueber dunklen Spalten (begehbar: walk=True, unter den Moebeln)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T

        def draw(d, im):
            from PIL import Image, ImageDraw
            lay = Image.new("RGBA", (c - a, e - b), (26, 20, 18, 255)); q = ImageDraw.Draw(lay)
            for j in range(-1, h + 2):
                for i in range(-1, w + 2):
                    k = N.hash2(i + x, j + y, 841); s = (k - 0.5) * 12
                    u, v = i * T + (j % 2) * 12, j * T + i * 5 - w * 2.5
                    col = dark(GRAB0, 0.78 + k * 0.3)
                    q.polygon([(u + 2, v + 2 + s), (u + T - 2, v + 7 + s), (u + T - 4, v + T + 4 + s), (u + 1, v + T - 1 + s)], fill=col, outline=GRAB2)
                    q.line([(u + 3, v + 3 + s), (u + T - 3, v + 8 + s)], fill=lite(col, 26))
                    if k > 0.7: q.line([(u + 8, v + 8 + s), (u + 15, v + 17 + s), (u + 12, v + 27 + s)], fill=(40, 30, 26))
            im.paste(lay, (a, b), lay)
        room.add(-1200, draw)
    return item


# ====================== Tempelbar ======================
def loculus(was="kerzen"):
    """Wandgrab der Katakomben: flache Bogennische, darin kerzen, kruege oder schakal (liegender Waechter)"""
    def deco(room, d, im, px, py, pw, ph):
        a, c = px + 3, px + pw - 4; b, e = py + 12, py + ph - 10
        d.rectangle([a, b + 8, c, e], fill=(44, 34, 28), outline=INK); d.pieslice([a, b, c, b + 18], 180, 360, fill=(44, 34, 28), outline=INK); d.rectangle([a + 1, b + 8, c - 1, b + 11], fill=(44, 34, 28))
        d.rectangle([a - 1, e - 2, c + 1, e + 2], fill=GRAB0, outline=INK)
        for i, u in enumerate(range(int(a) + 6, int(c) - 3, 9)):
            if was == "kerzen":
                hh = 5 + (i * 5) % 7; d.rectangle([u - 2, e - 2 - hh, u + 1, e - 2], fill=(244, 236, 206), outline=(170, 150, 110)); M.flamme(d, u, e - 2 - hh, 0.4)
            elif was == "kruege": col = [OCKER, ROT, (150, 104, 70)][i % 3]; d.ellipse([u - 4, e - 12, u + 4, e - 2], fill=col, outline=INK); d.rectangle([u - 1, e - 16, u + 1, e - 11], fill=col, outline=INK)
        if was == "schakal":                                  # liegender Schakal auf einem Schrein
            m, fell = (a + c) / 2, (196, 156, 84)
            d.rectangle([m - 21, e - 7, m + 21, e - 2], fill=LAPIS, outline=INK)
            d.rounded_rectangle([m - 19, e - 17, m + 8, e - 7], 4, fill=fell, outline=INK); d.rectangle([m + 2, e - 10, m + 18, e - 7], fill=fell, outline=INK); d.line([(m - 19, e - 12), (m - 22, e - 4)], fill=fell, width=2)
            d.polygon([(m + 3, e - 15), (m + 4, e - 26), (m + 7, e - 32), (m + 9, e - 26), (m + 12, e - 31), (m + 13, e - 24), (m + 21, e - 21), (m + 20, e - 18), (m + 10, e - 15)], fill=fell, outline=INK); d.point((m + 11, e - 23), fill=INK)
            d.line([(m + 3, e - 14), (m + 10, e - 14)], fill=ROT, width=2)
        if was == "kerzen": room.lamp((a + c) / 2, py + ph + 10, 56, 0.8)
    return deco
