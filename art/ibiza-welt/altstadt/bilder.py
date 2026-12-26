"""Alle Bilder des Pakets „altstadt“ (Dinge, Bauzaun, Katzen): python -B art/ibiza-welt/altstadt/bilder.py
Zeichenhilfen aus ../entdecken/kunst.py (32 x 32 gezeichnet, als 64 x 64 gespeichert, Kontur um alles Deckende). Keine Fotos, keine Personen."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "entdecken"))
import kunst
from kunst import *

kunst.OUT = Path(__file__).resolve().parent
EISEN, EISEN_D, BRONZE = (176, 184, 194), (112, 120, 132), (176, 130, 60)


def katze_gross(c, fleck=None, auge=(120, 190, 90), liegt=False):
    def fn(d):
        if liegt:
            e(d, 5, 17, 26, 27, c); e(d, 18, 12, 27, 21, c); p(d, [(19, 13), (20, 9), (22, 13)], c); p(d, [(24, 13), (26, 9), (27, 14)], c)
            l(d, [(5, 22), (2, 19), (3, 16)], c, 2); px(d, SW, (21, 16), (25, 16)); px(d, ROSA, (23, 18))
            if fleck: e(d, 9, 18, 15, 23, fleck)
        else:
            e(d, 9, 13, 22, 28, c); e(d, 11, 5, 21, 15, c); p(d, [(11, 8), (11, 2), (15, 6)], c); p(d, [(21, 8), (21, 2), (17, 6)], c)
            l(d, [(22, 26), (26, 22), (25, 17)], c, 2); r(d, 11, 26, 13, 28, WS); r(d, 17, 26, 19, 28, WS)
            px(d, auge, (13, 9), (18, 9)); px(d, SW, (14, 9), (19, 9)); px(d, ROSA, (16, 11)); l(d, [(15, 12), (17, 12)], dunkler(c))
            if fleck: e(d, 12, 17, 18, 23, fleck); r(d, 17, 5, 20, 8, fleck)
    return fn


def alles():
    ding("wasser", lambda d: (r(d, 12, 8, 20, 28, (150, 210, 240)), r(d, 13, 3, 19, 8, (190, 230, 248)), r(d, 13, 1, 19, 3, BLAU), r(d, 12, 15, 20, 20, WS), l(d, [(14, 17), (18, 17)], BLAU), l(d, [(14, 10), (14, 13)], WS), l(d, [(14, 22), (14, 26)], WS)))
    ding("schluessel", lambda d: (e(d, 3, 3, 15, 15, GOLD), e(d, 6, 6, 12, 12, (0, 0, 0, 0)), l(d, [(12, 12), (24, 24)], GOLD, 3), r(d, 20, 24, 22, 28, GOLD), r(d, 24, 20, 28, 22, GOLD), r(d, 17, 5, 28, 12, HOLZ), l(d, [(19, 8), (26, 8)], HOLZ_D), l(d, [(15, 8), (17, 8)], GR)))
    ding("strauss", lambda d: (p(d, [(13, 18), (19, 18), (17, 30), (15, 30)], (70, 140, 80)), r(d, 13, 18, 19, 20, ROSA), e(d, 6, 5, 16, 15, WS), e(d, 15, 4, 25, 14, WS), e(d, 10, 10, 21, 20, WS), px(d, GOLD, (11, 10), (20, 9), (15, 15)), px(d, HG, (9, 8), (18, 6), (13, 13), (22, 11)), e(d, 4, 12, 9, 17, (90, 170, 100)), e(d, 23, 12, 28, 17, (90, 170, 100))))
    ding("ruestung", lambda d: (p(d, [(8, 9), (24, 9), (22, 24), (10, 24)], EISEN), r(d, 4, 9, 8, 20, EISEN_D), r(d, 24, 9, 28, 20, EISEN_D), l(d, [(16, 10), (16, 23)], EISEN_D), e(d, 11, 0, 21, 10, EISEN), r(d, 13, 4, 19, 5, SW), l(d, [(16, 0), (16, 4)], EISEN_D), p(d, [(16, 0), (20, -3), (17, 2)], ROT),
                                r(d, 11, 24, 15, 30, EISEN), r(d, 17, 24, 21, 30, EISEN), l(d, [(10, 12), (12, 20)], WS), px(d, GOLD, (10, 10), (22, 10), (16, 14))))
    ding("kugel", lambda d: (e(d, 5, 7, 27, 29, (62, 66, 76)), e(d, 9, 10, 15, 16, (130, 136, 148)), px(d, WS, (11, 12)), r(d, 12, 3, 20, 7, CREME), l(d, [(13, 5), (19, 5)], GR)))
    ding("helm", lambda d: (e(d, 6, 4, 26, 24, EISEN), r(d, 6, 14, 26, 26, EISEN), r(d, 9, 14, 23, 17, SW), l(d, [(16, 4), (16, 14)], EISEN_D), p(d, [(16, 4), (22, 0), (18, 6)], ROT), l(d, [(9, 20), (23, 20)], EISEN_D), px(d, EISEN_D, (11, 23), (14, 23), (17, 23), (20, 23)), l(d, [(9, 8), (12, 6)], WS)))
    ding("postkarte", lambda d: (r(d, 3, 7, 29, 25, WS), r(d, 5, 9, 27, 23, (24, 26, 40)), l(d, [(8, 18), (22, 16)], (110, 116, 128), 2), e(d, 6, 15, 10, 19, (110, 116, 128)), px(d, GOLD, (24, 11), (20, 12), (11, 11))))
    def zaun(d):
        r(d, 2, 6, 29, 26, (0, 0, 0, 0))
        for x in range(3, 30, 3): l(d, [(x, 7), (x, 25)], HG)
        for y in range(8, 26, 4): l(d, [(2, y), (29, y)], GR)
        r(d, 2, 6, 29, 7, GR); r(d, 2, 25, 29, 26, GR); r(d, 2, 6, 3, 29, GR); r(d, 28, 6, 29, 29, GR); r(d, 0, 28, 6, 31, (200, 200, 196)); r(d, 25, 28, 31, 31, (200, 200, 196))
        r(d, 9, 11, 22, 19, ORANGE); l(d, [(11, 14), (20, 14)], WS); l(d, [(11, 16), (18, 16)], WS)
    ding("bauzaun", zaun)
    ding("katze-a", katze_gross((226, 150, 70), WS))
    ding("katze-b", katze_gross((70, 70, 78), None, auge=GOLD, liegt=True))
    ding("katze-c", katze_gross((240, 236, 226), (70, 70, 78)))
    ding("katze-d", katze_gross((150, 150, 156), (96, 96, 104), liegt=True))


if __name__ == "__main__":
    alles()
    print("altstadt:", len(list(kunst.OUT.glob("*.png"))), "Bilder")
