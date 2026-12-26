"""Alle Bilder des Pakets „hafen“ (Dinge, Katze, Möwe, Boot der Hafenpolizei). Aufruf: python art/ibiza-welt/hafen/bilder.py
Zeichenhilfen aus ../entdecken/kunst.py (Raster 32 x 32, gespeichert 64 x 64). Alles gezeichnet, keine Fotos, keine Marken."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "entdecken"))
import kunst
from kunst import *

kunst.OUT = Path(__file__).resolve().parent
WEISS, STAHL, MARINE, EIS = (240, 240, 236), (170, 178, 190), (31, 58, 95), (143, 183, 217)
HOLZ_H, HOLZ_T, SILBER, SCHWARZ = (190, 150, 100), (130, 96, 60), (200, 206, 214), (34, 34, 40)


def dinge():
    def kiste(d):                                   # Lieferkiste: Styropor mit Eis, ein Fischschwanz schaut heraus
        r(d, 4, 11, 27, 27, EIS); r(d, 4, 11, 27, 13, WEISS); r(d, 4, 25, 27, 27, dunkler(EIS)); r(d, 6, 16, 25, 17, WEISS)
        p(d, [(18, 11), (22, 6), (24, 8), (21, 11)], STAHL); px(d, SW, (22, 7)); r(d, 9, 19, 16, 23, WS); l(d, [(10, 20), (15, 20)], GR); l(d, [(10, 22), (13, 22)], GR)
    def uhr(d):
        r(d, 13, 3, 18, 9, SCHWARZ); r(d, 13, 22, 18, 28, SCHWARZ); e(d, 8, 8, 23, 23, GOLD); e(d, 10, 10, 21, 21, WS); l(d, [(16, 16), (16, 12)], SW); l(d, [(16, 16), (19, 17)], SW); px(d, ROT, (16, 16)); r(d, 24, 14, 25, 17, GOLD)
    def aktien(d):
        r(d, 6, 6, 25, 26, (232, 224, 196)); r(d, 5, 8, 24, 28, (244, 238, 214)); r(d, 7, 10, 22, 11, MARINE)
        for y in (14, 16, 18, 20): l(d, [(8, y), (21, y)], GR)
        e(d, 16, 21, 22, 27, GOLD); px(d, ROT, (19, 24)); r(d, 5, 16, 24, 17, ROT)
    def kaviar(d):
        e(d, 5, 12, 26, 26, SCHWARZ); e(d, 5, 9, 26, 23, MARINE); e(d, 7, 10, 24, 21, (44, 76, 120)); e(d, 11, 13, 20, 18, GOLD); px(d, SW, (14, 15), (16, 15), (18, 15), (15, 16), (17, 16))
    def fernglas(d):
        r(d, 6, 8, 13, 24, SCHWARZ); r(d, 18, 8, 25, 24, SCHWARZ); r(d, 13, 12, 18, 17, (60, 60, 68)); e(d, 5, 20, 14, 28, SCHWARZ); e(d, 17, 20, 26, 28, SCHWARZ)
        e(d, 7, 22, 12, 27, (120, 190, 230)); e(d, 19, 22, 24, 27, (120, 190, 230)); px(d, WS, (8, 23), (20, 23)); r(d, 7, 6, 12, 8, GR); r(d, 19, 6, 24, 8, GR)
    def fisch(d, c=STAHL, auge=SW, zeitung=True):
        if zeitung:
            p(d, [(3, 22), (16, 28), (29, 20), (16, 12)], (236, 232, 220)); l(d, [(8, 21), (16, 25)], GR); l(d, [(11, 19), (19, 23)], GR)
        e(d, 6, 11, 24, 21, c); p(d, [(22, 16), (29, 10), (29, 22)], dunkler(c)); e(d, 8, 13, 20, 18, dunkler(c, 1.12)); px(d, auge, (10, 15)); px(d, WS, (9, 14)); l(d, [(13, 20), (16, 23)], dunkler(c))
    def fender(d):
        e(d, 9, 6, 22, 28, WEISS); e(d, 11, 8, 18, 22, WS); r(d, 14, 2, 17, 7, MARINE); r(d, 14, 26, 17, 30, MARINE); l(d, [(15, 0), (15, 3)], HOLZ_T); px(d, MARINE, (13, 16), (14, 16), (17, 16), (18, 16))
    def flaschenpost(d):
        p(d, [(8, 26), (6, 22), (18, 8), (23, 12), (12, 27)], (46, 125, 79)); r(d, 19, 5, 23, 9, (46, 125, 79)); r(d, 21, 3, 24, 6, HOLZ_H); p(d, [(10, 23), (16, 15), (19, 17), (13, 25)], WS); px(d, WS, (9, 21)); l(d, [(12, 22), (16, 18)], GR)
    ding("d-kiste", kiste); ding("d-uhr", uhr); ding("d-aktien", aktien); ding("d-kaviar", kaviar); ding("d-fernglas", fernglas)
    ding("d-fang", fisch); ding("d-fisch-alt", lambda d: (fisch(d, (150, 160, 130), (120, 40, 40), False), px(d, (110, 150, 90), (26, 6), (28, 8), (24, 4)), l(d, [(5, 24), (26, 26)], GR)))
    ding("d-fender", fender); ding("d-flaschenpost", flaschenpost)


def gestalten():
    def kaikatze(d):                                 # sitzt, grau getigert, Blick nach oben
        e(d, 9, 14, 23, 29, (128, 128, 134)); e(d, 10, 6, 22, 17, (140, 140, 146)); p(d, [(10, 9), (11, 3), (14, 7)], (128, 128, 134)); p(d, [(22, 9), (21, 3), (18, 7)], (128, 128, 134))
        px(d, (236, 200, 60), (13, 11), (19, 11)); px(d, SW, (13, 12), (19, 12), (16, 14)); l(d, [(12, 19), (20, 19)], (98, 98, 104)); l(d, [(12, 23), (20, 23)], (98, 98, 104)); l(d, [(23, 26), (28, 22)], (128, 128, 134), 2); r(d, 11, 28, 14, 30, WS); r(d, 18, 28, 21, 30, WS)
    def hafenmoewe(d):
        e(d, 8, 12, 23, 24, WS); e(d, 16, 6, 25, 15, WS); p(d, [(8, 15), (2, 19), (9, 21)], GR); l(d, [(10, 16), (20, 20)], GR, 2); p(d, [(25, 10), (30, 12), (25, 13)], ORANGE); px(d, SW, (22, 9)); l(d, [(13, 24), (13, 29)], ORANGE); l(d, [(18, 24), (18, 29)], ORANGE); l(d, [(11, 29), (20, 29)], ORANGE)
    def polizeiboot(d):                              # Schlauchboot von der Seite: zwei Beamte, Blaulicht, Megafon
        e(d, 1, 19, 30, 29, (236, 120, 40)); r(d, 4, 18, 27, 22, (250, 150, 60)); r(d, 3, 26, 28, 28, (60, 120, 190)); r(d, 26, 12, 28, 20, SCHWARZ)
        r(d, 8, 9, 13, 19, MARINE); e(d, 8, 3, 13, 9, (232, 190, 150)); r(d, 8, 2, 13, 4, MARINE); px(d, SW, (10, 6), (12, 6))
        r(d, 17, 10, 22, 19, MARINE); e(d, 17, 4, 22, 10, (206, 150, 104)); r(d, 17, 3, 22, 5, MARINE); px(d, SW, (19, 7), (21, 7)); p(d, [(22, 12), (28, 9), (28, 15)], WS); r(d, 14, 5, 16, 8, BLAU); px(d, WS, (15, 5))
        r(d, 6, 21, 24, 22, WS); px(d, MARINE, (8, 21), (10, 21), (12, 21), (14, 21), (16, 21))
    ding("g-katze", kaikatze); ding("g-moewe", hafenmoewe); ding("g-polizeiboot", polizeiboot)


if __name__ == "__main__":
    dinge(); gestalten()
