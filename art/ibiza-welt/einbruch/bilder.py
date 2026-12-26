"""Alle Bilder des Pakets „einbruch“. Aufruf: python -B art/ibiza-welt/einbruch/bilder.py (Zeichenhilfen aus ../entdecken/kunst.py). Nur Dinge, keine Personen."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "entdecken"))
import kunst
from kunst import *

kunst.OUT = Path(__file__).resolve().parent
CREME, PAPIER, STAHL, STAHL_D, HOLZ_B = (244, 232, 200), (236, 238, 232), (150, 158, 168), (96, 104, 116), (150, 104, 62)


def karte(farbe):
    def f(d):
        r(d, 4, 9, 27, 23, farbe); r(d, 4, 12, 27, 14, SW); r(d, 7, 17, 13, 20, GOLD); l(d, [(16, 18), (24, 18)], dunkler(farbe)); l(d, [(16, 20), (21, 20)], dunkler(farbe))
    return f


def klon(d):
    r(d, 2, 6, 23, 19, (220, 230, 238)); r(d, 2, 9, 23, 10, SW)
    karte(GOLD)(d)


def zeitung(d):
    p(d, [(5, 6), (26, 4), (28, 25), (7, 27)], PAPIER); r(d, 8, 8, 24, 10, SW)
    for y in (13, 16, 19, 22):
        l(d, [(9, y), (17, y)], GR); l(d, [(19, y), (25, y - 1)], GR)
    r(d, 19, 12, 25, 16, HG)


def zettel(d):
    p(d, [(6, 4), (26, 5), (25, 27), (5, 26)], CREME); r(d, 13, 2, 18, 6, (230, 214, 150)); l(d, [(9, 10), (22, 10)], ROT, 2)
    for y in (14, 17, 20, 23):
        l(d, [(9, y), (22 - (y % 5), y)], SW)


def safe(d):
    r(d, 4, 5, 27, 27, STAHL_D); r(d, 6, 7, 25, 25, STAHL); r(d, 8, 9, 17, 23, dunkler(STAHL, 0.9)); e(d, 10, 12, 16, 18, SW); e(d, 12, 14, 14, 16, GOLD)
    for x in (20, 22, 24):
        for y in (10, 13, 16, 19):
            px(d, WS, (x, y))
    r(d, 20, 22, 24, 23, GRUEN)


def putzplan(d):
    r(d, 6, 3, 25, 28, HOLZ_B); r(d, 8, 6, 23, 26, PAPIER); r(d, 12, 2, 19, 5, STAHL)
    for i, y in enumerate((9, 12, 15, 18, 21, 24)):
        r(d, 10, y, 11, y + 1, GRUEN if i % 3 else ROT); l(d, [(13, y), (21, y)], SW)


def pass_(d):
    r(d, 7, 4, 24, 27, (122, 46, 46)); r(d, 7, 4, 9, 27, (92, 30, 30)); e(d, 12, 9, 20, 17, GOLD); e(d, 14, 11, 18, 15, (122, 46, 46)); l(d, [(12, 21), (20, 21)], GOLD); l(d, [(13, 23), (19, 23)], GOLD)


if __name__ == "__main__":
    for name, fn in [("d-klon", klon), ("d-fremdkarte", karte(GOLD)), ("d-etagenkarte", karte(GRUEN)), ("d-zeitung", zeitung), ("zettel", zettel), ("safe", safe), ("putzplan", putzplan), ("d-pass", pass_)]:
        ding(name, fn)
    print("einbruch: 8 Bilder")
