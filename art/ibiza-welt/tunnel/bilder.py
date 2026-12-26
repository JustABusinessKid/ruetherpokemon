"""Alle Bilder des Pakets „tunnel“. Aufruf: python -B art/ibiza-welt/tunnel/bilder.py (Zeichenhilfen aus ../entdecken/kunst.py). Nur Dinge, keine Personen."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "entdecken"))
import kunst
from kunst import r, e, l, p, px, ding

kunst.OUT = Path(__file__).resolve().parent
SW, WS, STAHL, STAHL_D, GELB, ROT, BLAU, GRUEN, HOLZ, PAPIER, BETON = (26, 30, 34), (248, 246, 238), (160, 166, 176), (100, 106, 118), (242, 201, 76), (200, 62, 52), (58, 120, 190), (72, 160, 104), (150, 104, 62), (240, 234, 212), (150, 150, 146)


def lampe(d):
    r(d, 12, 14, 19, 27, GELB); r(d, 12, 20, 19, 21, SW); r(d, 9, 6, 22, 13, STAHL_D); r(d, 10, 7, 21, 12, (255, 244, 190)); r(d, 20, 16, 24, 17, STAHL); r(d, 24, 14, 25, 19, SW)
    for x in (6, 25): l(d, [(x, 4), (x + (1 if x > 16 else -1) * 2, 2)], GELB)


def plan(d):
    p(d, [(4, 6), (27, 4), (28, 26), (5, 28)], PAPIER)
    l(d, [(7, 12), (25, 11)], ROT, 2); l(d, [(15, 11), (15, 24)], ROT, 2); l(d, [(10, 7), (10, 12)], GELB, 2); l(d, [(12, 12), (12, 22)], GRUEN, 2); l(d, [(22, 7), (22, 11)], (232, 134, 52), 2); l(d, [(7, 22), (15, 22)], BLAU, 2); l(d, [(15, 24), (25, 24)], HOLZ, 2)
    for x, y in ((7, 12), (25, 11), (10, 7), (22, 7), (7, 22), (25, 24)): e(d, x - 1, y - 1, x + 1, y + 1, SW)


def haken(d):
    r(d, 7, 5, 24, 8, ROT); r(d, 14, 8, 17, 24, STAHL); l(d, [(15, 24), (15, 27), (20, 27), (20, 23)], STAHL_D, 3)


def zange(d):
    l(d, [(8, 27), (15, 14)], ROT, 3); l(d, [(23, 27), (16, 14)], ROT, 3); e(d, 13, 11, 18, 16, STAHL_D); p(d, [(13, 12), (11, 3), (15, 5), (16, 11)], STAHL); p(d, [(18, 12), (20, 3), (16, 5), (15, 11)], STAHL)


def wein(d):
    r(d, 12, 12, 19, 28, (52, 70, 50)); r(d, 14, 4, 17, 12, (52, 70, 50)); r(d, 14, 3, 17, 5, (150, 40, 50)); r(d, 12, 17, 19, 23, PAPIER); l(d, [(14, 19), (17, 19)], SW); l(d, [(13, 21), (18, 21)], (150, 40, 50))
    for x, y in ((11, 9), (21, 15), (10, 25)): px(d, (190, 186, 176), (x, y))


def konserve(d):
    r(d, 8, 9, 23, 25, STAHL); e(d, 8, 6, 23, 12, (200, 204, 210)); e(d, 8, 22, 23, 28, STAHL_D); r(d, 8, 13, 23, 21, (176, 150, 96)); l(d, [(11, 16), (20, 16)], SW); l(d, [(12, 19), (19, 19)], SW)


def golfball(d):
    e(d, 8, 8, 23, 23, WS)
    for x in range(11, 22, 3):
        for y in range(11, 22, 3): px(d, (190, 190, 184), (x + (y % 2), y))
    e(d, 9, 25, 22, 28, (60, 60, 60, 90))


def hut(d):
    e(d, 3, 16, 28, 25, (217, 180, 90)); e(d, 9, 7, 22, 21, (230, 196, 110)); r(d, 9, 15, 22, 17, BLAU); l(d, [(11, 10), (19, 9)], (246, 220, 150))


def brille(d):
    r(d, 5, 10, 26, 20, BLAU); r(d, 7, 12, 14, 18, (170, 220, 240)); r(d, 17, 12, 24, 18, (170, 220, 240)); r(d, 3, 13, 5, 16, SW); r(d, 26, 13, 28, 16, SW); l(d, [(21, 9), (24, 3), (27, 3)], (232, 134, 52), 2)


def akte(d):
    r(d, 7, 4, 24, 28, (96, 104, 116)); r(d, 7, 4, 10, 28, SW); r(d, 13, 8, 21, 14, WS); l(d, [(14, 10), (20, 10)], SW); l(d, [(14, 12), (18, 12)], ROT); e(d, 8, 22, 9, 23, STAHL)
    for y in (18, 21, 24): l(d, [(12, y), (26, y - 1)], PAPIER)


def helm(d):
    e(d, 5, 7, 26, 26, GELB); r(d, 5, 18, 26, 27, (0, 0, 0, 0)); r(d, 3, 18, 28, 21, (214, 170, 50)); r(d, 14, 5, 17, 17, (250, 220, 110)); r(d, 13, 10, 18, 14, STAHL_D); r(d, 14, 11, 17, 13, (255, 250, 210))


def ausgang(d):
    r(d, 3, 3, 28, 28, (40, 150, 90)); r(d, 16, 7, 24, 24, WS); e(d, 8, 7, 12, 11, WS); l(d, [(10, 12), (10, 18)], WS, 3); l(d, [(10, 14), (15, 12)], WS, 2); l(d, [(10, 18), (6, 24)], WS, 2); l(d, [(10, 18), (14, 24)], WS, 2)


def hebel(d):
    r(d, 8, 12, 23, 27, STAHL_D); r(d, 10, 14, 21, 25, STAHL); l(d, [(15, 19), (22, 6)], SW, 3); e(d, 20, 3, 25, 8, ROT)
    for q in range(8, 23, 5): p(d, [(q, 27), (q + 3, 27), (q + 5, 24), (q + 2, 24)], GELB)


def raum(d):
    r(d, 2, 2, 29, 29, (46, 40, 34)); r(d, 5, 12, 26, 26, BETON); r(d, 5, 6, 26, 12, (186, 184, 176)); r(d, 5, 10, 26, 12, ROT); r(d, 5, 7, 26, 7, ROT); r(d, 5, 8, 26, 8, BLAU)
    r(d, 13, 14, 18, 15, (255, 250, 220)); e(d, 9, 17, 22, 24, (176, 176, 170))


if __name__ == "__main__":
    B = [("lampe", lampe), ("plan", plan), ("haken", haken), ("zange", zange), ("wein", wein), ("konserve", konserve), ("golfball", golfball), ("hut", hut), ("brille", brille), ("akte", akte), ("helm", helm), ("ausgang", ausgang), ("hebel", hebel), ("raum", raum)]
    for name, fn in B: ding(name, fn)
    print(f"tunnel: {len(B)} Bilder")
