"""Alle Bilder des Pakets „fahndung“: python art/ibiza-welt/fahndung/bilder.py  (Zeichenhilfen: ../entdecken/kunst.py; das Phantombild entsteht erst im Spiel)"""
import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent / "entdecken"))
import kunst
from kunst import *

kunst.OUT = HIER
LAUB, LAUB_H, LAUB_D = (58, 132, 70), (104, 176, 92), (36, 92, 54)
STAHL, STAHL_D = (176, 184, 194), (118, 126, 138)

figur("g-falco", (74, 58, 96), (214, 214, 218), hose=(44, 40, 56), frisur="kurz", brille=True, laecheln=False, extra=lambda d: (
    r(d, 15, 15, 16, 22, WS), px(d, GOLD, (12, 18), (12, 19)), r(d, 9, 5, 10, 11, (214, 214, 218)),  # strenger Pagenkopf, Dienstnadel
    r(d, 24, 14, 30, 22, WS), r(d, 25, 15, 29, 21, (190, 226, 240)), e(d, 26, 16, 28, 18, HAUT), px(d, INK, (26, 20), (28, 20)),  # laminiertes Bild
    r(d, 4, 20, 8, 25, (196, 170, 110)), px(d, LAUB_H, (5, 19), (7, 19), (6, 18))))  # Tüte Pistazien


def busch(d):
    e(d, 3, 12, 16, 27, LAUB); e(d, 14, 10, 28, 27, LAUB); e(d, 8, 5, 23, 20, LAUB); r(d, 5, 24, 26, 27, LAUB_D)
    for x, y in ((8, 14), (13, 8), (19, 9), (23, 15), (6, 20), (16, 16), (25, 21), (11, 21)):
        r(d, x, y, x + 1, y, LAUB_H)
    r(d, 13, 17, 14, 18, WS); r(d, 18, 17, 19, 18, WS); px(d, INK, (14, 18), (19, 18))  # Augen: so erkennt man, wozu er da ist


def strandkorb(d):
    r(d, 5, 5, 26, 28, HOLZ); r(d, 7, 7, 24, 18, WS)
    for x in range(7, 25, 4):
        r(d, x, 7, x + 1, 18, (90, 150, 210))
    r(d, 7, 19, 24, 24, (120, 180, 224)); r(d, 5, 25, 26, 28, HOLZ_D); r(d, 4, 3, 27, 6, HOLZ_D); r(d, 11, 25, 11, 28, HOLZ); r(d, 20, 25, 20, 28, HOLZ)


def tuchwagen(d):
    r(d, 4, 12, 27, 24, STAHL); r(d, 4, 12, 27, 13, STAHL_D); r(d, 6, 15, 25, 22, CREME)
    e(d, 5, 5, 15, 14, WS); e(d, 13, 4, 26, 14, (150, 206, 226)); r(d, 7, 10, 24, 12, WS); r(d, 27, 7, 29, 8, STAHL_D); r(d, 27, 8, 28, 14, STAHL_D)
    e(d, 6, 24, 10, 28, SW); e(d, 21, 24, 25, 28, SW)


def schrank(d):
    r(d, 6, 2, 25, 28, HOLZ); r(d, 7, 4, 15, 26, dunkler(HOLZ, 0.9)); r(d, 17, 4, 24, 26, dunkler(HOLZ, 0.9)); r(d, 15, 3, 16, 27, HOLZ_D)
    r(d, 13, 14, 14, 16, GOLD); r(d, 18, 14, 19, 16, GOLD); r(d, 9, 6, 13, 6, HOLZ_D); r(d, 9, 8, 13, 8, HOLZ_D); r(d, 19, 6, 23, 6, HOLZ_D); r(d, 19, 8, 23, 8, HOLZ_D); r(d, 6, 27, 25, 28, HOLZ_D)
    r(d, 14, 20, 17, 24, (200, 90, 80))  # eingeklemmter Hemdzipfel


def vorhang(d):
    r(d, 2, 3, 29, 4, GOLD)
    for i, x in enumerate(range(4, 28, 4)):
        r(d, x, 5, x + 3, 26, (176, 60, 66) if i % 2 else (206, 84, 84))
    r(d, 8, 27, 12, 28, SW); r(d, 18, 27, 22, 28, SW)  # Schuhe


def boot(d):
    p(d, [(2, 24), (7, 13), (24, 13), (29, 24)], (70, 150, 200)); r(d, 2, 23, 29, 25, WS); r(d, 9, 15, 22, 16, (120, 190, 226)); r(d, 4, 26, 27, 27, dunkler(SAND, 0.7)); r(d, 14, 11, 17, 13, HOLZ_D)


def fotowand(d):
    r(d, 4, 3, 27, 26, (250, 214, 140)); r(d, 4, 18, 27, 26, (240, 180, 120)); e(d, 8, 6, 14, 12, INK); e(d, 18, 6, 24, 12, INK)
    r(d, 8, 13, 14, 22, (216, 70, 52)); r(d, 18, 13, 24, 22, (60, 140, 190)); r(d, 6, 27, 8, 29, HOLZ_D); r(d, 23, 27, 25, 29, HOLZ_D)


def putzwagen(d):
    r(d, 5, 10, 24, 23, (246, 196, 70)); r(d, 5, 10, 24, 11, dunkler(GOLD, 0.7)); r(d, 7, 14, 13, 21, (90, 150, 210)); r(d, 16, 14, 22, 21, STAHL)
    l(d, [(20, 13), (27, 1)], HOLZ, 1); r(d, 24, 1, 29, 4, WS); r(d, 8, 5, 10, 10, (240, 120, 140)); r(d, 13, 6, 15, 10, LAUB_H); e(d, 6, 23, 10, 27, SW); e(d, 19, 23, 23, 27, SW)


def kisten(d):
    for x, y in ((4, 18), (16, 18), (10, 8)):
        r(d, x, y, x + 11, y + 9, HOLZ); r(d, x, y + 4, x + 11, y + 4, HOLZ_D); r(d, x + 5, y, x + 6, y + 9, HOLZ_D)


def eimer(d):
    p(d, [(8, 12), (24, 12), (21, 27), (11, 27)], (70, 140, 200)); e(d, 7, 9, 25, 15, (150, 210, 236)); r(d, 12, 11, 15, 12, WS); r(d, 17, 13, 19, 13, WS); r(d, 9, 17, 22, 18, (54, 110, 170)); l(d, [(23, 11), (28, 2)], HOLZ, 1)


def tablettwagen(d):
    r(d, 4, 13, 27, 14, STAHL); r(d, 4, 22, 27, 23, STAHL); r(d, 5, 6, 6, 26, STAHL_D); r(d, 25, 6, 26, 26, STAHL_D)
    r(d, 9, 8, 11, 12, (170, 220, 240)); r(d, 13, 7, 15, 12, (240, 190, 90)); r(d, 18, 9, 23, 12, WS); r(d, 9, 19, 22, 21, WS); r(d, 11, 17, 20, 18, WS); e(d, 4, 26, 7, 29, SW); e(d, 24, 26, 27, 29, SW)


def melonen(d):
    for x, y in ((3, 17), (12, 18), (20, 17), (7, 9), (16, 9), (12, 3)):
        e(d, x, y, x + 9, y + 9, (76, 160, 84)); r(d, x + 3, y + 1, x + 3, y + 8, LAUB_D); r(d, x + 6, y + 1, x + 6, y + 8, LAUB_D)


def akte(d):
    r(d, 6, 5, 25, 27, (214, 120, 60)); r(d, 8, 3, 23, 6, CREME); r(d, 9, 11, 22, 17, WS); r(d, 11, 13, 20, 13, INK); r(d, 11, 15, 17, 15, INK); r(d, 14, 21, 17, 24, ROT)


def steckbrief(d):
    r(d, 7, 3, 24, 28, CREME); r(d, 9, 5, 22, 6, ROT); e(d, 11, 9, 20, 18, HAUT); px(d, INK, (14, 13), (17, 13)); r(d, 13, 15, 18, 15, INK); l(d, [(15, 18), (15, 23)], INK); l(d, [(11, 20), (20, 20)], INK); r(d, 9, 25, 22, 25, INK)


for n, fn in {"v-busch": busch, "v-strandkorb": strandkorb, "v-tuchwagen": tuchwagen, "v-schrank": schrank, "v-vorhang": vorhang, "v-boot": boot, "v-fotowand": fotowand, "h-putzwagen": putzwagen, "h-kisten": kisten, "h-eimer": eimer, "h-tablettwagen": tablettwagen, "h-melonen": melonen, "d-akte": akte, "d-steckbrief": steckbrief}.items():
    ding(n, fn)
print("fertig")
