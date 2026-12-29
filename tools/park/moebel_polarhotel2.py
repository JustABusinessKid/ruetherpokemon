"""Moebel der Polarforschungsstation, Teil 2: Kojen, Pulte, Funk, Karten und Logbuecher, Ofen und Felle, Ausruestung, Technik, Labor,
Observatorium. Aufbau wie tools/ibiza/infurn.py: fn(room, x, y, w, h) mit dem Feld-Rechteck; jedes Stueck meldet seine Stellen selbst
(room.spot), damit andere Pakete Figuren und Taetigkeiten daran haengen koennen. Farben und Wandschmuck: moebel_polarhotel.py."""
import math
import numpy as np
import noise as N
from inroom import T, dark, lite
import infurn as F
from infurn import INK, box
from moebel_polarhotel import (STAHL, STAHL2, STAHL3, STAHL4, ORANGE, ORANGE2, GELB, BIRKE, BIRKE2, BIRKE3, FELL, FELL2, AURORA, MESSING, MESSING2,
                                GLUT, EIS, EIS2, ROT, schein)

DECKEN = [(196, 84, 52), (60, 104, 150), (74, 128, 108), (150, 96, 150), (206, 150, 60)]      # dicke Steppdecken


def _fell(d, a, b, c, e, seed=0, farbe=FELL):
    """Fell aus Kunstfaser: unregelmaessiger heller Fleck mit Zotteln"""
    mx, my = (a + c) / 2, (b + e) / 2; rx, ry = (c - a) / 2, (e - b) / 2
    pts = []
    for k in range(14):
        t = k * math.tau / 14; f = 0.82 + 0.18 * float(N.hash2(k, seed, 61))
        pts.append((mx + math.cos(t) * rx * f, my + math.sin(t) * ry * f))
    d.polygon(pts, fill=farbe, outline=FELL2)
    for k in range(int(rx * ry / 9)):
        qx = mx + (float(N.hash2(k, seed, 62)) - 0.5) * rx * 1.4; qy = my + (float(N.hash2(k, seed, 63)) - 0.5) * ry * 1.3
        d.line([(qx, qy), (qx + 1, qy + 2)], fill=FELL2 if k % 3 else (255, 255, 255))


# ====================== Kabine ======================
def koje(art="doppel", decke=DECKEN[0], decke2=None):
    """Koje mit Kopfende an der Nordwand: Birkenrahmen, dicke Steppdecke, Fell am Fussende, Leselampe. art: doppel (2 x 2), einzel (1 x 2),
    etage (2 x 2, zwei Betten uebereinander: oben decke, darunter decke2, dazwischen der Schatten, rechts die Leiter). Je Bett eine Stelle bett"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 1, y * T - 5, (x + w) * T - 1, (y + h) * T - 5
        # Stelle bett hoechstens ein Feld neben dem Boden, von dem man einsteigt (Regel in test/ibiza-welt/zusatzkarten.test.mjs): Die Doppelkoje an
        # der Westwand hat ihn rechts, sonst links. Einzelkojen melden ihre eigene Mitte; an die hintere kommt man nur ueber das Fussende
        west, ost = room.plan[y][x - 1] == "#", room.plan[y][x + w] == "#"
        m = x + w / 2 - (0.02 if w > 1 and not west else 0)
        if art == "etage": room.spot("bett", m * T, (y + 0.6) * T, "oben"); room.spot("bett", m * T, (y + 1.6) * T, "unten")
        else: room.spot("bett", m * T, (y + (h / 2 if w > 1 or not (west or ost) else 1.5)) * T)

        def bett(d, b, e, farbe, n, fell=True):
            """Laken, Kissen, Steppdecke, Fell zwischen den Bildzeilen b (Kopf) und e (Fuss)"""
            d.rectangle([a + 3, b + 6, c - 3, e - 9], fill=(250, 250, 246), outline=(196, 196, 190))
            for i in range(n):
                q = a + 5 + i * (c - a - 8) / n
                d.rounded_rectangle([q, b + 8, q + (c - a - 8) / n - 4, b + 18], 3, fill=(255, 255, 255), outline=(190, 190, 190))
            d.rounded_rectangle([a + 3, b + 21, c - 3, e - 9], 4, fill=farbe, outline=dark(farbe, 0.6))
            for q in range(int(a) + 10, int(c) - 5, 9): d.line([(q, b + 23), (q, e - 11)], fill=dark(farbe, 0.82))
            for v in range(int(b) + 29, int(e) - 12, 8): d.line([(a + 5, v), (c - 5, v)], fill=dark(farbe, 0.82))
            d.line([(a + 5, b + 23), (c - 5, b + 23)], fill=lite(farbe, 40))
            if fell: _fell(d, a + 2, e - 24, c - 2, e - 7, x * 7 + y)

        def draw(d, im):
            room.shadow(a, b + 10, c, e + 3)
            d.rectangle([a, b - 10, c, b + 5], fill=BIRKE2, outline=INK); d.line([(a + 2, b - 8), (c - 2, b - 8)], fill=lite(BIRKE, 20))      # Kopfbrett
            if art == "etage":
                f = e - 17                                                                      # Fuss des oberen Betts
                unten = decke2 or DECKEN[1]
                d.rectangle([a, b + 4, c, e + 3], fill=(44, 38, 40), outline=INK)               # Schatten zwischen den Betten
                d.rounded_rectangle([a + 4, f + 2, c - 4, e - 2], 3, fill=unten, outline=dark(unten, 0.6)); d.line([(a + 6, f + 4), (c - 6, f + 4)], fill=lite(unten, 40))
                for q in range(int(a) + 11, int(c) - 5, 9): d.line([(q, f + 5), (q, e - 4)], fill=dark(unten, 0.8))
                d.rectangle([a, e - 3, c, e + 3], fill=BIRKE, outline=INK)                      # Bettkasten unten
                d.rectangle([a, b + 3, c, f - 2], fill=BIRKE, outline=INK); bett(d, b - 2, f + 3, decke, 1, False)
                d.rectangle([a, f - 6, c, f - 1], fill=BIRKE, outline=INK); d.line([(a + 2, f - 5), (c - 2, f - 5)], fill=lite(BIRKE, 20))      # Rausfallbrett oben
                for q in (a, c - 4): d.rectangle([q, b + 3, q + 4, e + 3], fill=BIRKE3, outline=INK)                                            # Pfosten
                for q in (c - 19, c - 9): d.rectangle([q, f - 14, q + 2, e + 3], fill=STAHL, outline=INK)                                       # Leiter
                for v in range(int(f) - 10, int(e) + 1, 7): d.rectangle([c - 17, v, c - 8, v + 1], fill=STAHL, outline=STAHL4)
            else:
                box(d, a, b + 13, c, e + 3, 9, BIRKE, BIRKE3)                                   # Kasten
                bett(d, b, e, decke, 2 if w > 1 else 1)
            d.rectangle([a + 2, b - 14, a + 7, b - 9], fill=STAHL4, outline=INK); d.ellipse([a + 1, b - 9, a + 9, b - 3], fill=(255, 232, 160), outline=MESSING2)   # Leselampe
        room.add(e + 3, draw)
        room.lamp(a + 6, b + 8, 44, 0.75)
    return item


def messpult(art=0):
    """Schreibpult der Kabine mit eigenem Messgeraet, dazu Zeigerinstrument, Logheft, davor ein Hocker (das Feld darunter bleibt frei). art: 0 Polarlichtschreiber mit Schirm (Deck 3),
    1 Kurzwellenempfaenger (Funkdeck), 2 Trommelschreiber fuer Luftdruck (Messdeck)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "messpult"); room.spot("klang", (a + c) / 2, (b + e) / 2, "funk")      # Funkgeraeusche in jeder Kabine

        def draw(d, im):
            room.shadow(a + 2, b + 12, c - 2, e - 4)
            box(d, a + 2, b + 16, c - 2, e - 4, 12, BIRKE, BIRKE3)
            if art == 1:
                d.rectangle([a + 4, b - 8, a + 18, b + 5], fill=STAHL4, outline=INK); d.rectangle([a + 6, b - 6, a + 16, b - 2], fill=(250, 236, 180), outline=INK)
                q = a + 8 + (x * 3 + y) % 7; d.line([(q, b - 5), (q, b - 3)], fill=ROT)
                d.ellipse([a + 6, b, a + 10, b + 4], fill=STAHL, outline=INK); d.ellipse([a + 12, b, a + 16, b + 4], fill=STAHL, outline=INK); d.line([(a + 5, b - 9), (a + 3, b - 18)], fill=INK)
            elif art == 2:
                d.rectangle([a + 3, b + 2, a + 18, b + 5], fill=MESSING, outline=INK); d.rectangle([a + 5, b - 8, a + 13, b + 2], fill=(250, 250, 244), outline=INK)
                d.line([(a + 6, b - 2), (a + 8, b - 4), (a + 10, b - 3), (a + 12, b - 5)], fill=(60, 90, 170)); d.line([(a + 17, b + 1), (a + 13, b - 5)], fill=ROT); d.rectangle([a + 16, b - 3, a + 18, b + 2], fill=MESSING2)
            else:
                d.rectangle([a + 4, b - 8, a + 17, b + 5], fill=STAHL4, outline=INK); d.rectangle([a + 6, b - 6, a + 15, b + 1], fill=(16, 40, 30))
                d.line([(a + 7, b - 1), (a + 9, b - 4), (a + 11, b - 2), (a + 14, b - 5)], fill=AURORA[(x + y) % 3])
                d.point((a + 6, b + 3), fill=GELB); d.point((a + 9, b + 3), fill=AURORA[0])
            d.ellipse([c - 13, b - 6, c - 5, b + 2], fill=(246, 244, 232), outline=MESSING2); d.line([(c - 9, b - 2), (c - 7, b - 5)], fill=ROT)
            d.rectangle([a + 6, b + 8, a + 16, b + 13], fill=(250, 250, 244), outline=(150, 150, 150)); d.line([(a + 11, b + 8), (a + 11, b + 13)], fill=(150, 150, 150))
            d.rectangle([c - 12, b + 9, c - 6, b + 12], fill=ORANGE, outline=INK)
        room.add(e - 4, draw)
        _hocker(room, (a + c) / 2, e + 2)
    return item


def spind(safe=True):
    """Stahlspind der Kabine fuer Parka und Stiefel, unten der Safe"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        if safe: room.spot("safe", (a + c) / 2, (b + e) / 2)
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "spind")

        def draw(d, im):
            d.rectangle([a + 3, b - 22, c - 3, e - 2], fill=STAHL2, outline=INK); d.line([((a + c) / 2, b - 21), ((a + c) / 2, e - 3 if not safe else b + 6)], fill=INK)
            for q in (a + 6, (a + c) / 2 + 3):
                for v in (b - 18, b - 15, b - 12): d.line([(q, v), (q + 6, v)], fill=STAHL4)
            d.rectangle([(a + c) / 2 - 3, b - 4, (a + c) / 2 - 2, b + 1], fill=STAHL4); d.rectangle([(a + c) / 2 + 2, b - 4, (a + c) / 2 + 3, b + 1], fill=STAHL4)
            if safe:
                d.rectangle([a + 6, b + 8, c - 6, e - 5], fill=STAHL4, outline=INK); d.ellipse([a + 11, b + 12, a + 19, b + 20], fill=STAHL, outline=INK); d.point((c - 9, b + 11), fill=AURORA[0])
        room.add(e - 2, draw)
    return item


def dusche():
    """Duschkabine: Wanne mit Ablauf, dahinter und seitlich Milchglas im Stahlrahmen, Brausestange mit Kopf an der Rueckwand (alles ueber dem eigenen Feld und
    seiner Rueckwand; die Dusche des Baukastens malt den Kopf ein Feld weiter noerdlich und damit auf das WC)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + 1) * T - 1, (y + 1) * T - 1
        room.spot("dusche", a + 16, b + 16)

        def draw(d, im):
            d.rectangle([a + 1, b - 13, c - 1, b + 3], fill=(206, 230, 238), outline=STAHL3)
            for q in (a + 7, a + 11): d.line([(q, b - 3), (q + 7, b - 11)], fill=(244, 252, 255))
            d.rectangle([a + 1, b + 3, c - 1, e - 1], fill=(222, 234, 238), outline=STAHL2); d.rectangle([a + 4, b + 6, c - 4, e - 4], outline=(190, 208, 216))
            d.ellipse([a + 13, b + 18, a + 18, b + 23], fill=STAHL2, outline=STAHL4)
            for q in range(a + 10, a + 24, 4): d.line([(q, b + 2), (q, b + 14 + q % 3 * 2)], fill=(150, 206, 230))
            d.line([(a + 16, b - 11), (a + 16, b - 4)], fill=STAHL4, width=2); d.ellipse([a + 9, b - 6, a + 23, b], fill=STAHL, outline=INK)
            for q in (a, c - 2): d.rectangle([q, b - 14, q + 2, e], fill=STAHL, outline=STAHL3)
        room.add(e, draw)
    return item


def gepaeck(art=0):
    """Seesack und Expeditionsstiefel am Boden der Kabine"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "seesack")

        def draw(d, im):
            col = (ORANGE, (60, 90, 150), (90, 110, 80))[(x + y + art) % 3]
            room.shadow(a + 4, b + 12, a + 22, b + 26)
            d.rounded_rectangle([a + 4, b + 6, a + 22, b + 26], 6, fill=col, outline=INK); d.line([(a + 6, b + 12), (a + 20, b + 12)], fill=dark(col, 0.7)); d.arc([a + 8, b + 1, a + 18, b + 11], 180, 360, fill=INK)
            for q in (a + 23, a + 27): d.rectangle([q, b + 14, q + 3, b + 26], fill=(70, 50, 40), outline=INK); d.rectangle([q, b + 13, q + 3, b + 15], fill=FELL)
        room.add(b + 27, draw)
    return item


# ====================== Funk, Karten, Logbuecher ======================
def funkpult():
    """Funkplatz: Geraete mit Skalen und Zeigern, Kopfhoerer, Morsetaste, Mikrofon. Meldet Funk (Geraet) und Klang"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        for i in range(w):
            room.spot("geraet", (x + i + 0.5) * T, (y + 0.5) * T, "funkgeraet")
        room.spot("funk", (a + c) / 2, (b + e) / 2); room.spot("klang", (a + c) / 2, (b + e) / 2, "funk")

        def draw(d, im):
            room.shadow(a, b, c, e)
            box(d, a, b + 14, c, e, 14, BIRKE, BIRKE3)
            for i in range(w):
                q = a + i * T
                d.rectangle([q + 3, b - 14, q + 28, b + 5], fill=STAHL4, outline=INK); d.line([(q + 4, b - 13), (q + 27, b - 13)], fill=STAHL3)
                d.rectangle([q + 6, b - 11, q + 18, b - 5], fill=(250, 236, 180), outline=INK)
                for k in range(5): d.line([(q + 8 + k * 2, b - 10), (q + 8 + k * 2, b - 8)], fill=INK)
                d.line([(q + 9 + (i * 5 + x) % 7, b - 10), (q + 9 + (i * 5 + x) % 7, b - 6)], fill=ROT)
                d.ellipse([q + 20, b - 11, q + 26, b - 5], fill=STAHL, outline=INK); d.ellipse([q + 6, b - 3, q + 11, b + 2], fill=STAHL, outline=INK); d.ellipse([q + 13, b - 3, q + 18, b + 2], fill=STAHL, outline=INK)
                d.point((q + 22, b), fill=AURORA[0]); d.point((q + 25, b), fill=GELB)
                if i % 2 == 0:      # Kopfhoerer und Morsetaste
                    d.arc([q + 4, b + 5, q + 16, b + 15], 180, 360, fill=INK, width=2); d.rectangle([q + 3, b + 9, q + 6, b + 13], fill=STAHL4); d.rectangle([q + 14, b + 9, q + 17, b + 13], fill=STAHL4)
                    d.rectangle([q + 20, b + 9, q + 28, b + 12], fill=MESSING, outline=INK); d.ellipse([q + 25, b + 7, q + 29, b + 11], fill=(26, 26, 30))
                else:               # Mikrofon und Logheft
                    d.line([(q + 8, b + 12), (q + 8, b + 6)], fill=INK); d.ellipse([q + 5, b + 2, q + 11, b + 8], fill=STAHL3, outline=INK)
                    d.rectangle([q + 15, b + 7, q + 27, b + 13], fill=(250, 250, 244), outline=(150, 150, 150)); d.line([(q + 17, b + 9), (q + 25, b + 9)], fill=(120, 120, 130))
            d.line([(c - 4, b - 14), (c - 2, b - 34)], fill=INK); d.ellipse([c - 4, b - 37, c, b - 33], fill=ROT)      # Antenne
        room.add(e, draw)
        room.lamp((a + c) / 2, b, 50, 0.6)
    return item


def kartentisch():
    """Grosser Kartentisch: Seekarte mit Hoehenlinien und roter Route, Zirkel, Lupe, Kompass, darueber die gruene Tischlampe"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 4, (x + w) * T - 2, (y + h) * T - 8
        room.spot("tisch", (a + c) / 2, (b + e) / 2); room.spot("karte", (a + c) / 2, e + 12)
        for i in range(w): _hocker(room, (x + i + 0.5) * T, (y + h) * T + 8)

        def draw(d, im):
            room.shadow(a, b, c, e + 8)
            d.rectangle([a, e - 2, c, e + 8], fill=BIRKE3, outline=INK); d.rectangle([a, b - 4, c, e - 2], fill=BIRKE2, outline=INK)
            ka, kb, kc, ke = a + 5, b, c - 16, e - 7
            d.rectangle([ka, kb, kc, ke], fill=(238, 232, 210), outline=(150, 140, 110))
            mx, my = (ka + kc) / 2, (kb + ke) / 2
            for k in range(1, 4): d.ellipse([mx - (kc - ka) * k / 8 - 6, my - (ke - kb) * k / 8, mx + (kc - ka) * k / 8, my + (ke - kb) * k / 8], outline=(120, 150, 180))
            d.line([(ka + 4, ke - 4), (mx - 8, my + 3), (mx + 6, my - 5), (kc - 5, kb + 5)], fill=ROT); d.rectangle([kc - 7, kb + 3, kc - 4, kb + 6], fill=ROT)
            for q in range(int(ka) + 12, int(kc), 16): d.line([(q, kb + 1), (q, ke - 1)], fill=(214, 206, 180))
            d.ellipse([c - 13, b + 1, c - 3, b + 11], fill=MESSING, outline=INK); d.line([(c - 8, b + 3), (c - 8, b + 9)], fill=ROT)        # Kompass
            d.line([(c - 12, e - 8), (c - 9, e - 18)], fill=STAHL4); d.line([(c - 6, e - 8), (c - 9, e - 18)], fill=STAHL4)                # Zirkel
            d.ellipse([ka + 2, kb + 2, ka + 10, kb + 10], outline=MESSING2, width=2); d.line([(ka + 9, kb + 9), (ka + 14, kb + 14)], fill=MESSING2, width=2)   # Lupe
        room.add(e + 8, draw)
        F.lampat(room, (a + c) / 2, (b + e) / 2 - 4, "green")
    return item


def logbuchpult():
    """Stehpult mit aufgeschlagenem Logbuch, Feder und Leselampe"""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("logbuch", a + 16, b + 22)

        def draw(d, im):
            room.shadow(a + 5, b + 14, a + 27, b + 30)
            d.rectangle([a + 12, b + 8, a + 20, b + 30], fill=BIRKE3, outline=INK)
            d.polygon([(a + 3, b + 12), (a + 29, b + 12), (a + 26, b - 6), (a + 6, b - 6)], fill=BIRKE2, outline=INK)
            d.polygon([(a + 6, b + 9), (a + 16, b + 9), (a + 16, b - 4), (a + 8, b - 4)], fill=(250, 248, 236), outline=(150, 140, 110))
            d.polygon([(a + 16, b + 9), (a + 26, b + 9), (a + 24, b - 4), (a + 16, b - 4)], fill=(244, 240, 224), outline=(150, 140, 110))
            for v in range(int(b) - 2, int(b) + 8, 3): d.line([(a + 9, v), (a + 14, v)], fill=(90, 90, 110)); d.line([(a + 18, v), (a + 22, v)], fill=(90, 90, 110))
            d.line([(a + 22, b + 6), (a + 27, b - 8)], fill=ROT); d.rectangle([a + 3, b + 12, a + 29, b + 14], fill=(120, 40, 46), outline=INK)
        room.add(b + 30, draw)
        room.lamp(a + 16, b + 6, 40, 0.6)
    return item


def kartenschrank():
    """Flacher Schubladenschrank fuer Karten, obenauf Kartenrollen"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("regal", (a + c) / 2, (b + e) / 2, "karten")

        def draw(d, im):
            room.shadow(a + 2, b + 8, c - 2, e - 2)
            box(d, a + 2, b + 12, c - 2, e - 2, 18, BIRKE, BIRKE2)
            for v in range(int(e) - 18, int(e) - 3, 5):
                d.line([(a + 3, v), (c - 3, v)], fill=BIRKE3)
                for q in range(int(a) + 10, int(c) - 6, 24): d.rectangle([q, v + 2, q + 6, v + 3], fill=MESSING2)
            for i, q in enumerate(range(int(a) + 6, int(c) - 12, 11)): d.rounded_rectangle([q, b - 4 + (i % 2) * 3, q + 9, b + 6 + (i % 2) * 3], 3, fill=(240, 234, 214), outline=(150, 140, 110)); d.ellipse([q + 2, b - 2 + (i % 2) * 3, q + 6, b + 2 + (i % 2) * 3], outline=(150, 140, 110))
        room.add(e - 2, draw)
    return item


def globus():
    def item(room, x, y, w, h):
        a, b = x * T + 16, y * T + 28
        room.spot("geraet", a, b - 12, "globus")

        def draw(d, im):
            room.shadow(a - 9, b - 8, a + 9, b, 1)
            d.polygon([(a - 8, b), (a + 8, b), (a + 3, b - 8), (a - 3, b - 8)], fill=BIRKE3, outline=INK); d.rectangle([a - 1, b - 14, a + 1, b - 8], fill=MESSING2)
            d.ellipse([a - 12, b - 36, a + 12, b - 12], fill=(110, 170, 214), outline=INK)
            d.ellipse([a - 7, b - 36, a + 5, b - 29], fill=(250, 252, 255)); d.polygon([(a - 9, b - 26), (a - 2, b - 28), (a - 4, b - 18)], fill=(170, 190, 150)); d.polygon([(a + 3, b - 27), (a + 10, b - 24), (a + 6, b - 16)], fill=(170, 190, 150))
            d.arc([a - 14, b - 38, a + 14, b - 10], 300, 100, fill=MESSING, width=2); d.arc([a - 9, b - 33, a - 3, b - 27], 180, 270, fill=(255, 255, 255))
        room.add(b, draw)
    return item


# ====================== Ofen, Felle, Sitzen ======================
def ofen():
    """Gusseiserner Ofen mit gluehendem Sichtfenster, Rohr nach oben, Kessel obenauf, Holzkorb daneben. Meldet Klang (Knistern)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        m = (a + c) / 2
        room.spot("geraet", m, (b + e) / 2, "ofen"); room.spot("klang", m, e + 10, "ofen")

        def draw(d, im):
            room.shadow(m - 13, e - 12, m + 13, e - 2)
            d.rectangle([m - 4, b - 40, m + 4, b - 6], fill=(46, 48, 54), outline=INK); d.rectangle([m - 5, b - 22, m + 5, b - 19], fill=(70, 72, 80))                    # Ofenrohr
            d.rounded_rectangle([m - 13, b - 8, m + 13, e - 4], 4, fill=(40, 42, 48), outline=INK); d.rectangle([m - 15, b - 10, m + 15, b - 5], fill=(62, 64, 72), outline=INK)
            d.rectangle([m - 8, b + 4, m + 8, b + 17], fill=(26, 18, 16), outline=(90, 92, 100))
            for k in range(4): d.polygon([(m - 7 + k * 4, b + 16), (m - 5 + k * 4, b + 7 + (k % 2) * 3), (m - 3 + k * 4, b + 16)], fill=(GLUT, GELB, (255, 96, 40))[k % 3])
            for q in (m - 11, m + 9): d.rectangle([q, e - 4, q + 2, e - 1], fill=(26, 26, 30))
            d.ellipse([m - 6, b - 16, m + 5, b - 8], fill=STAHL2, outline=INK); d.arc([m - 4, b - 21, m + 3, b - 13], 180, 360, fill=INK); d.line([(m + 5, b - 12), (m + 9, b - 15)], fill=INK, width=2)   # Kessel
            if w > 1:               # Holzkorb
                q = a + T + 4
                d.rectangle([q, e - 16, q + 22, e - 3], fill=BIRKE3, outline=INK)
                for k in range(4): d.ellipse([q + 1 + k * 5, e - 21 + (k % 2) * 2, q + 7 + k * 5, e - 15 + (k % 2) * 2], fill=BIRKE, outline=BIRKE3)
        room.add(e - 2, draw)
        room.lamp(m, e, 96, 1.0); schein(room, m, e + 14, 110, 60, GLUT, 54)
    return item


def fell(farbe=FELL):
    """Fell aus Kunstfaser auf dem Boden (begehbar: walk=True setzen)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T + 4, (x + w) * T - 2, (y + h) * T - 4
        room.add(-3000 + len(room.items), lambda d, im: _fell(d, a, b, c, e, x * 13 + y, farbe))
    return item


def teppich(room, x, y, w, h, farbe=(64, 96, 126), rand=FELL):
    """Gewebter Teppich unter einer Sitzgruppe (liegt unter den Moebeln und Fellen; nachtraeglich auf den fertigen Raum legen)"""
    a, b, c, e = x * T + 3, y * T + 3, (x + w) * T - 3, (y + h) * T - 3

    def draw(d, im):
        d.rectangle([a, b, c, e], fill=farbe, outline=dark(farbe, 0.6)); d.rectangle([a + 5, b + 5, c - 5, e - 5], outline=rand); d.rectangle([a + 8, b + 8, c - 8, e - 8], outline=dark(farbe, 0.8))
        q = a + 20
        while q < c - 14:
            d.polygon([(q, b + 12), (q + 6, (b + e) / 2), (q, e - 12), (q - 6, (b + e) / 2)], outline=lite(farbe, 44)); q += 22
        for q in range(int(a), int(c), 4): d.line([(q, b - 2), (q, b)], fill=rand); d.line([(q, e), (q, e + 2)], fill=rand)
    room.add(-3500 + len(room.items), draw)


def fellsofa(col=(150, 110, 80), cush=ORANGE, face="s"):
    """Sofa mit uebergeworfenem Fell: das Sofa des Baukastens, darauf ein Fell ueber Lehne und Sitz"""
    sofa = F.sofa(col, cush, face, 0)

    def item(room, x, y, w, h):
        sofa(room, x, y, w, h)
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        if face in ("s", "n"): room.add(e - 1.9, lambda d, im: _fell(d, a + 6, b + 2 if face == "s" else e - 18, a + 30, b + 20 if face == "s" else e - 2, x + y))
        else: room.add(e - 1.9, lambda d, im: _fell(d, a + 2 if face == "e" else c - 18, b + 4, a + 18 if face == "e" else c - 2, b + 26, x + y))
    return item


def fellsessel(col=(150, 110, 80), face="s"):
    sessel = F.armchair(col, 0, face)

    def item(room, x, y, w, h):
        sessel(room, x, y, w, h)
        a, b = x * T, y * T
        room.add(b + T - 2.9, lambda d, im: _fell(d, a + 6, b + 4, a + 26, b + 16, x * 3 + y))
    return item


def _hocker(room, cx, cy, col=BIRKE2):
    """Runder Holzhocker um die Bildstelle cx, cy, mit seiner Stelle sitz"""
    room.spot("sitz", cx, cy)

    def draw(d, im):
        room.shadow(cx - 8, cy - 3, cx + 8, cy + 8, 1)
        for q in (cx - 6, cx + 5): d.line([(q, cy + 2), (q, cy + 9)], fill=BIRKE3, width=2)
        d.ellipse([cx - 9, cy - 6, cx + 9, cy + 5], fill=col, outline=INK); d.ellipse([cx - 6, cy - 4, cx + 1, cy], fill=lite(col, 24))
    room.add(cy + 9, draw)


def hocker():
    return lambda room, x, y, w, h: _hocker(room, x * T + 16, y * T + 18)


def heizung():
    """Rippenheizkoerper an der Wand, an die Fernwaerme angeschlossen"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 2, (y + h) * T
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "heizung")

        def draw(d, im):
            room.shadow(a, b + 10, c, b + 22)
            d.rectangle([a, b - 6, c, b + 20], fill=(236, 232, 222), outline=INK)
            for q in range(int(a) + 3, int(c) - 1, 4): d.line([(q, b - 4), (q, b + 18)], fill=(190, 186, 176))
            d.rectangle([a - 1, b + 18, a + 3, b + 22], fill=ORANGE, outline=INK); d.ellipse([c - 4, b - 8, c + 2, b - 2], fill=ROT, outline=INK)
        room.add(b + 22, draw)
        schein(room, (a + c) / 2, b + 30, (c - a) + 30, 40, GLUT, 30)
    return item


# ====================== Ausruestung ======================
def parkas(farben=(ORANGE, ROT, (60, 90, 150), ORANGE)):
    """Kleiderstange auf Rollen voller Parkas mit Fellkapuze"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 2, (y + h) * T
        room.spot("regal", (a + c) / 2, (b + e) / 2, "parkas")

        def draw(d, im):
            room.shadow(a, e - 10, c, e - 2)
            d.line([(a, b - 18), (c, b - 18)], fill=STAHL4, width=2); d.line([(a + 1, b - 18), (a + 1, e - 3)], fill=STAHL4, width=2); d.line([(c - 1, b - 18), (c - 1, e - 3)], fill=STAHL4, width=2)
            for i, q in enumerate(range(int(a) + 4, int(c) - 10, 9)):
                col = farben[(i + x) % len(farben)]
                d.rounded_rectangle([q, b - 12, q + 9, e - 8], 3, fill=col, outline=INK); d.pieslice([q, b - 17, q + 9, b - 7], 180, 360, fill=FELL, outline=FELL2)
                d.line([(q + 4.5, b - 8), (q + 4.5, e - 9)], fill=dark(col, 0.7)); d.rectangle([q + 1, e - 13, q + 8, e - 11], fill=GELB)
            for q in (a + 1, c - 1): d.ellipse([q - 2, e - 5, q + 2, e - 1], fill=INK)
        room.add(e - 2, draw)
    return item


def stiefel():
    """Stiefelregal: zwei Reihen gefuetterter Stiefel"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 2, (y + h) * T
        room.spot("regal", (a + c) / 2, (b + e) / 2, "stiefel")

        def draw(d, im):
            room.shadow(a, b + 10, c, e - 2)
            d.rectangle([a, b - 8, c, e - 2], fill=BIRKE2, outline=INK)
            for j, v in enumerate((b + 6, e - 4)):
                d.line([(a + 1, v), (c - 1, v)], fill=BIRKE3, width=2)
                for i, q in enumerate(range(int(a) + 3, int(c) - 8, 8)):
                    col = ((70, 50, 40), (40, 44, 52), ORANGE2)[(i + j + x) % 3]
                    d.rectangle([q, v - 11, q + 3, v - 1], fill=col, outline=INK); d.rectangle([q + 3, v - 4, q + 6, v - 1], fill=col, outline=INK); d.rectangle([q, v - 12, q + 3, v - 10], fill=FELL)
        room.add(e - 2, draw)
    return item


def ausruestung(art="schneeschuhe"):
    """Gestell mit Expeditionsausruestung: schneeschuhe, ski, seile (mit Eispickel), lampen (Stirn- und Sturmlampen), helme"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 2, (y + h) * T
        room.spot("regal", (a + c) / 2, (b + e) / 2, art)

        def draw(d, im):
            room.shadow(a, b + 10, c, e - 2)
            d.rectangle([a, b - 20, c, e - 2], fill=STAHL2, outline=INK); d.rectangle([a + 2, b - 18, c - 2, e - 6], fill=STAHL4)
            for i, q in enumerate(range(int(a) + 4, int(c) - 8, 12 if art != "ski" else 7)):
                if art == "schneeschuhe":
                    d.ellipse([q, b - 16, q + 9, e - 8], outline=BIRKE, width=2); d.line([(q + 1, b - 4), (q + 8, b - 4)], fill=BIRKE); d.line([(q + 1, b + 4), (q + 8, b + 4)], fill=BIRKE); d.line([(q + 4.5, b - 14), (q + 4.5, e - 10)], fill=BIRKE2)
                elif art == "ski":
                    col = (ROT, AURORA[1], GELB, (250, 250, 250))[i % 4]
                    d.rectangle([q, b - 17, q + 3, e - 7], fill=col, outline=INK); d.arc([q - 1, b - 20, q + 4, b - 14], 180, 360, fill=INK)
                elif art == "seile":
                    d.ellipse([q, b - 14, q + 10, b - 2], outline=(ORANGE, AURORA[0], GELB)[i % 3], width=3)
                    d.line([(q + 5, b + 2), (q + 5, e - 8)], fill=BIRKE2, width=2); d.line([(q + 1, b + 4), (q + 9, b + 2)], fill=STAHL, width=2)       # Eispickel
                elif art == "lampen":
                    for v in (b - 10, b + 6): d.rectangle([q + 1, v - 4, q + 9, v + 5], fill=(40, 42, 48), outline=INK); d.rectangle([q + 3, v - 2, q + 7, v + 3], fill=(255, 220, 130)); d.arc([q + 2, v - 9, q + 8, v - 3], 180, 360, fill=STAHL)
                else:
                    for v in (b - 10, b + 6): d.pieslice([q, v - 6, q + 10, v + 6], 180, 360, fill=(GELB, ORANGE, (250, 250, 250))[(i + (v > b)) % 3], outline=INK); d.rectangle([q, v, q + 10, v + 1], fill=INK)
            if art in ("lampen", "helme"): d.line([(a + 2, b - 2), (c - 2, b - 2)], fill=STAHL2, width=2)
        room.add(e - 2, draw)
    return item


def schlitten():
    """Expeditionsschlitten als Schaustueck: Holzkufen, verzurrte Kisten, Fell, Seil"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T + 2, y * T, (x + w) * T - 2, (y + h) * T
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "schlitten")

        def draw(d, im):
            room.shadow(a, e - 12, c, e - 2)
            d.arc([c - 16, e - 20, c + 2, e - 2], 270, 90, fill=BIRKE3, width=3); d.line([(a, e - 3), (c - 7, e - 3)], fill=BIRKE3, width=3)
            d.rectangle([a, e - 12, c - 8, e - 8], fill=BIRKE, outline=INK)
            for q in range(int(a) + 4, int(c) - 10, 12): d.line([(q, e - 8), (q, e - 3)], fill=BIRKE3, width=2)
            d.rectangle([a + 4, e - 26, a + 24, e - 12], fill=BIRKE2, outline=INK); d.line([(a + 4, e - 19), (a + 24, e - 19)], fill=BIRKE3)
            d.rectangle([a + 26, e - 22, a + 44, e - 12], fill=(90, 110, 80), outline=INK)
            _fell(d, a + 20, e - 32, a + 48, e - 18, x + y)
            d.line([(a + 2, e - 12), (a + 14, e - 27), (a + 34, e - 23), (c - 10, e - 12)], fill=(60, 50, 40))
        room.add(e - 2, draw)
    return item


def kisten(art="kisten"):
    """Expeditionskisten aus Holz mit Blechecken und Seilgriffen; art fass: orange Faesser fuer Brennstoff (leer, Schaustuecke), pakete: verschnuerte Pakete"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("geraet", (a + c) / 2, (b + e) / 2, {"kisten": "kisten", "fass": "fass", "pakete": "pakete"}[art])

        def draw(d, im):
            room.shadow(a + 3, b + 12, c - 3, e - 2)
            for i in range(w):
                q = a + i * T
                if art == "fass":
                    d.rectangle([q + 6, b - 6, q + 26, e - 4], fill=ORANGE, outline=INK); d.ellipse([q + 6, b - 11, q + 26, b - 1], fill=lite(ORANGE, 30), outline=INK)
                    for v in (b + 4, e - 12): d.line([(q + 6, v), (q + 26, v)], fill=ORANGE2, width=2)
                    d.ellipse([q + 13, b - 8, q + 17, b - 5], fill=STAHL4)
                elif art == "pakete":
                    for k in range(3):
                        u, v = q + 3 + (k % 2) * 11, e - 14 - (k // 2) * 12 - (k % 2) * 2; col = ((206, 170, 120), (190, 150, 100), (226, 196, 150))[(x + i + k) % 3]
                        d.rectangle([u, v, u + 15, v + 11], fill=col, outline=INK); d.line([(u + 7, v), (u + 7, v + 11)], fill=(120, 90, 60)); d.line([(u, v + 5), (u + 15, v + 5)], fill=(120, 90, 60))
                        d.rectangle([u + 9, v + 7, u + 13, v + 9], fill=(250, 250, 244))
                else:
                    for k in range(2):
                        u, v = q + 3 + k * 4, e - 16 - k * 13
                        d.rectangle([u, v, u + 22, v + 13], fill=BIRKE2, outline=INK); d.line([(u + 1, v + 4), (u + 21, v + 4)], fill=BIRKE3); d.line([(u + 1, v + 9), (u + 21, v + 9)], fill=BIRKE3)
                        for p in ((u, v), (u + 19, v), (u, v + 10), (u + 19, v + 10)): d.rectangle([p[0], p[1], p[0] + 3, p[1] + 3], fill=STAHL3)
                        d.rectangle([u + 8, v + 5, u + 14, v + 8], fill=(ORANGE, AURORA[1])[(x + i + k) % 2])
        room.add(e - 2, draw)
    return item


# ====================== Technik ======================
def waermetauscher():
    """Uebergabestation der Fernwaerme (Abwaerme der Kaelteanlage heizt das Hotel): Plattenwaermetauscher, orange Vorlauf-, blaue Ruecklaufleitung, Handraeder, Manometer"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "waermetauscher"); room.spot("klang", (a + c) / 2, e + 8, "heizung")

        def draw(d, im):
            room.shadow(a + 2, b + 8, c - 2, e - 2)
            d.rectangle([a + 4, b - 18, c - 4, e - 4], fill=STAHL2, outline=INK)
            for q in range(int(a) + 8, int(c) - 6, 4): d.line([(q, b - 16), (q, e - 6)], fill=STAHL3)
            d.rectangle([a + 2, b - 20, a + 7, e - 2], fill=STAHL4, outline=INK); d.rectangle([c - 7, b - 20, c - 2, e - 2], fill=STAHL4, outline=INK)
            for j, col in enumerate((ORANGE, (96, 150, 200))):
                v = b - 12 + j * 16
                d.rectangle([a - 2, v, a + 6, v + 6], fill=col, outline=INK); d.rectangle([c - 6, v, c + 2, v + 6], fill=col, outline=INK)
                d.rectangle([c - 6, v - 16 if j == 0 else v, c, v + 6], fill=col, outline=INK)
            for i, q in enumerate(range(int(a) + 14, int(c) - 12, 20)):
                d.ellipse([q, b - 30, q + 10, b - 20], fill=(246, 244, 232), outline=INK); d.line([(q + 5, b - 25), (q + 7 - (i % 2) * 4, b - 28)], fill=ROT)
                d.ellipse([q, e - 14, q + 10, e - 4], outline=ROT, width=2)
        room.add(e - 2, draw)
    return item


def pumpe():
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("geraet", a + 16, b + 16, "pumpe"); room.spot("klang", a + 16, b + 16, "pumpe")

        def draw(d, im):
            room.shadow(a + 3, b + 14, a + 29, b + 28)
            d.rectangle([a + 3, b + 20, a + 29, b + 28], fill=STAHL4, outline=INK)
            d.rounded_rectangle([a + 5, b + 2, a + 21, b + 20], 5, fill=(60, 110, 150), outline=INK); d.line([(a + 7, b + 5), (a + 19, b + 5)], fill=(120, 170, 210))
            for q in range(a + 8, a + 20, 3): d.line([(q, b + 8), (q, b + 18)], fill=(40, 80, 116))
            d.ellipse([a + 19, b + 4, a + 30, b + 16], fill=STAHL2, outline=INK); d.ellipse([a + 23, b + 8, a + 26, b + 11], fill=STAHL4)
            d.rectangle([a + 22, b - 14, a + 27, b + 5], fill=(96, 150, 200), outline=INK)
        room.add(b + 28, draw)
    return item


def schaltschrank():
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T, (x + w) * T, (y + h) * T
        room.spot("geraet", (a + c) / 2, (b + e) / 2, "schaltschrank")

        def draw(d, im):
            d.rectangle([a + 3, b - 22, c - 3, e - 2], fill=(200, 204, 196), outline=INK)
            for i in range(w):
                q = a + i * T
                d.rectangle([q + 6, b - 18, q + 26, b - 4], fill=STAHL4, outline=INK)
                for k in range(4): d.rectangle([q + 8 + k * 4, b - 15, q + 9 + k * 4, b - 14], fill=(AURORA[0], AURORA[0], GELB, ROT)[(k + i + x) % 4])
                for k in range(4): d.line([(q + 8 + k * 4, b - 10), (q + 8 + k * 4, b - 6)], fill=STAHL)
                d.rectangle([q + 6, b + 2, q + 26, e - 6], outline=STAHL3); d.polygon([(q + 16, b + 6), (q + 21, b + 15), (q + 11, b + 15)], fill=GELB, outline=INK); d.line([(q + 16, b + 9), (q + 16, b + 12)], fill=INK)
        room.add(e - 2, draw)
    return item


# ====================== Labor, Observatorium, Schaustuecke ======================
def eisbohrkern():
    """Vitrine mit einem Eisbohrkern: stehende Glasroehre, das Eis in Schichten, von unten kalt beleuchtet"""
    def item(room, x, y, w, h):
        a, b = x * T + 16, y * T + 28
        room.spot("geraet", a, b - 10, "eisbohrkern")

        def draw(d, im):
            room.shadow(a - 10, b - 8, a + 10, b, 1)
            d.rectangle([a - 10, b - 8, a + 10, b], fill=STAHL3, outline=INK); d.rectangle([a - 8, b - 6, a + 8, b - 4], fill=AURORA[1])
            d.rectangle([a - 7, b - 44, a + 7, b - 8], fill=(214, 236, 248), outline=INK)
            for i, v in enumerate(range(int(b) - 42, int(b) - 10, 4)): d.rectangle([a - 4, v, a + 4, v + 2], fill=(EIS, EIS2, (250, 252, 255), (150, 190, 220))[(i * 3 + x) % 4])
            d.line([(a - 5, b - 42), (a - 5, b - 12)], fill=(255, 255, 255)); d.rectangle([a - 8, b - 47, a + 8, b - 43], fill=STAHL3, outline=INK)
        room.add(b, draw)
        schein(room, a, b + 6, 56, 34, AURORA[1], 44)
    return item


def labor(art="barograph"):
    """Labortisch der Messwarte: barograph (Trommelschreiber), seismograph, mikroskop (mit Probenglaesern), kuehltruhe (Eisproben), wetter (Windmesser und Anzeigen)"""
    def item(room, x, y, w, h):
        a, b, c, e = x * T, y * T + 2, (x + w) * T, (y + h) * T - 2
        room.spot("geraet", (a + c) / 2, (b + e) / 2, art)

        def draw(d, im):
            room.shadow(a, b, c, e)
            if art == "kuehltruhe":
                box(d, a + 1, b + 14, c - 1, e, 14, (236, 240, 244), (190, 198, 206)); d.rectangle([a + 4, b + 1, c - 4, e - 17], fill=EIS2, outline=STAHL3)
                for q in range(int(a) + 7, int(c) - 8, 9): d.rectangle([q, b + 3, q + 5, e - 19], fill=EIS, outline=(150, 190, 220))
                d.rectangle([c - 9, e - 9, c - 5, e - 6], fill=AURORA[1])
                return
            box(d, a, b + 14, c, e, 14, (226, 230, 234), STAHL2); F._front(d, a, e, c, 14, "steel")
            m = (a + c) / 2
            if art in ("barograph", "seismograph"):
                d.rectangle([a + 4, b - 6, c - 4, b + 9], fill=(40, 42, 48), outline=INK)
                d.rectangle([a + 7, b - 4, c - 14, b + 7], fill=(246, 240, 222), outline=(150, 140, 110))
                pts = [(a + 8 + i * 2, b + 1.5 + (3.5 * math.sin(i * (0.5 if art == "barograph" else 2.3) + x) * (1 if art == "barograph" or i % 7 > 2 else 0.2))) for i in range(int((c - a - 24) / 2))]
                if len(pts) > 1: d.line(pts, fill=(60, 90, 160) if art == "barograph" else ROT)
                d.ellipse([c - 13, b - 3, c - 6, b + 6], fill=MESSING, outline=INK); d.line([(c - 14, b + 1), (c - 20, b + 1)], fill=INK)
            elif art == "mikroskop":
                d.rectangle([a + 7, b + 6, a + 19, b + 10], fill=(40, 42, 48), outline=INK); d.line([(a + 13, b + 6), (a + 16, b - 8)], fill=(40, 42, 48), width=3); d.ellipse([a + 13, b - 12, a + 20, b - 6], fill=STAHL2, outline=INK)
                for i, q in enumerate(range(int(a) + 24, int(c) - 6, 7)): d.rectangle([q, b, q + 4, b + 9], fill=(EIS2, AURORA[0], (250, 250, 250), AURORA[2])[i % 4], outline=INK); d.rectangle([q, b - 2, q + 4, b], fill=STAHL3)
            else:
                d.line([(a + 10, b + 8), (a + 10, b - 18)], fill=STAHL4, width=2)
                for k in range(3):
                    t = k * math.tau / 3 + 0.4; d.line([(a + 10, b - 18), (a + 10 + math.cos(t) * 8, b - 18 + math.sin(t) * 4)], fill=STAHL4); d.ellipse([a + 8 + math.cos(t) * 8, b - 20 + math.sin(t) * 4, a + 12 + math.cos(t) * 8, b - 16 + math.sin(t) * 4], fill=ROT, outline=INK)
                for i, q in enumerate(range(int(a) + 20, int(c) - 10, 12)): d.ellipse([q, b - 2, q + 10, b + 8], fill=(246, 244, 232), outline=MESSING2); d.line([(q + 5, b + 3), (q + 5 + 3 * math.cos(i + x), b + 3 - 3)], fill=ROT)
        room.add(e, draw)
    return item


def teleskop():
    """Fernrohr auf Dreibein, nach oben zur Glaskuppel gerichtet"""
    def item(room, x, y, w, h):
        a, b = x * T + 16, y * T + 28
        room.spot("geraet", a, b - 10, "teleskop"); room.spot("aussicht", a, b + 4, "himmel")

        def draw(d, im):
            room.shadow(a - 12, b - 6, a + 12, b, 1)
            for q in (-10, 0, 10): d.line([(a, b - 16), (a + q, b)], fill=BIRKE3, width=2)
            d.polygon([(a - 14, b - 14), (a - 9, b - 20), (a + 14, b - 40), (a + 18, b - 34)], fill=(240, 240, 236), outline=INK)
            d.polygon([(a + 10, b - 44), (a + 20, b - 37), (a + 22, b - 31), (a + 12, b - 38)], fill=MESSING, outline=INK); d.rectangle([a - 17, b - 16, a - 12, b - 12], fill=(40, 42, 48), outline=INK)
            d.ellipse([a - 3, b - 20, a + 3, b - 14], fill=MESSING2, outline=INK)
        room.add(b, draw)
    return item


def kuppel(room, x0, y0, x1, y1, seed=3):
    """Glaskuppel des Observatoriums (Deck-Ebene): Ringe und Sprossen, darin schwach das Polarlicht"""
    from moebel_polarhotel import polarlicht
    from PIL import Image, ImageDraw
    a, b, c, e = x0 * T, y0 * T - 24, (x1 + 1) * T, (y1 + 1) * T - 28
    mx, my = (a + c) / 2, (b + e) / 2; rx, ry = (c - a) / 2, (e - b) / 2

    def top(d, im):
        w, h = int(c - a), int(e - b)
        licht = np.asarray(polarlicht(w, h, seed, eis=False)).astype(np.float32)
        st = np.clip((licht[..., :3].max(axis=2) - 60) / 195, 0, 1)
        alpha = (np.round(st * 3) / 3 * 96 + 22).astype(np.uint8)
        maske = Image.new("L", (w, h), 0); ImageDraw.Draw(maske).ellipse([0, 0, w - 1, h - 1], fill=255)
        alpha = (alpha * (np.asarray(maske) > 0)).astype(np.uint8)
        bild = Image.fromarray(np.dstack([licht[..., :3].astype(np.uint8), alpha]), "RGBA")
        teil = im.crop((int(a), int(b), int(a) + w, int(b) + h))
        im.paste(Image.alpha_composite(teil, bild), (int(a), int(b)))
        for k in (1.0, 0.66, 0.33): d.ellipse([mx - rx * k, my - ry * k, mx + rx * k, my + ry * k], outline=STAHL + (220,), width=2)
        for k in range(8):
            t = k * math.tau / 8; d.line([(mx, my), (mx + math.cos(t) * rx, my + math.sin(t) * ry)], fill=STAHL + (200,))
        d.ellipse([mx - rx, my - ry, mx + rx, my + ry], outline=STAHL3 + (255,), width=3)
    room.top(top)
