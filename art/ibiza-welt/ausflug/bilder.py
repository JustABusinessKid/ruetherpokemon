"""Bilder des Pakets „ausflug“ (64x64, gezeichnet auf 32x32). Aufruf: python art/ibiza-welt/ausflug/bilder.py
Zeichenhilfen: art/ibiza-welt/entdecken/kunst.py. Alles erfunden: Bus, Boot und Taxi tragen keine Marke und keine echte Liniennummer."""
import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent / "entdecken"))
sys.dont_write_bytecode = True
import kunst as K
from kunst import *  # noqa: F401,F403

K.OUT = HIER
GLAS, REIFEN, BUSBLAU, BUSBLAU_D = (176, 222, 238), (40, 42, 48), (52, 120, 200), (36, 88, 156)


def rad(d, x, y, s=3):
    e(d, x - s, y - s, x + s, y + s, REIFEN); r(d, x - 1, y - 1, x, y, HG)


def bus(d):
    r(d, 2, 7, 29, 24, BUSBLAU); r(d, 2, 7, 29, 9, WS); r(d, 2, 20, 29, 24, BUSBLAU_D); r(d, 2, 19, 29, 19, GOLD)
    for x in (4, 10, 16):
        r(d, x, 11, x + 4, 16, GLAS)
    r(d, 22, 11, 27, 22, (30, 60, 100)); r(d, 23, 12, 26, 16, GLAS); r(d, 28, 12, 29, 17, GLAS)
    r(d, 9, 8, 20, 8, SW); px(d, GOLD, (11, 8), (13, 8), (15, 8), (17, 8))
    r(d, 29, 21, 30, 22, GOLD); rad(d, 8, 25); rad(d, 23, 25)


def halt(d):
    r(d, 15, 9, 16, 29, GR); r(d, 11, 28, 20, 29, GR)
    r(d, 8, 2, 23, 12, BUSBLAU); r(d, 9, 3, 22, 11, WS); r(d, 11, 5, 20, 8, BUSBLAU); r(d, 12, 6, 14, 7, GLAS); r(d, 16, 6, 19, 7, GLAS); px(d, SW, (12, 9), (18, 9))
    r(d, 9, 14, 22, 23, CREME); r(d, 9, 14, 22, 15, ROT)
    for y in (17, 19, 21):
        r(d, 11, y, 20, y, GR)


def boot(d):
    p(d, [(1, 18), (30, 18), (26, 25), (5, 25)], WS); r(d, 2, 18, 29, 19, ROT); r(d, 5, 24, 26, 25, BUSBLAU_D)
    r(d, 9, 10, 21, 17, WS); r(d, 8, 9, 22, 10, TEAL); r(d, 10, 12, 13, 15, GLAS); r(d, 15, 12, 18, 15, GLAS)
    r(d, 24, 4, 24, 17, HOLZ_D); p(d, [(25, 4), (30, 6), (25, 8)], GOLD)
    r(d, 3, 15, 7, 15, HOLZ_D); r(d, 3, 15, 3, 17, HOLZ_D); r(d, 7, 15, 7, 17, HOLZ_D)
    for x in (0, 7, 14, 21, 28):
        r(d, x, 27, x + 3, 27, MEER_H)
    r(d, 0, 28, 31, 30, MEER)


def taxi(d):
    r(d, 3, 15, 28, 23, WS); r(d, 8, 9, 23, 15, WS); r(d, 9, 10, 14, 14, GLAS); r(d, 16, 10, 22, 14, GLAS)
    r(d, 3, 19, 28, 20, GOLD); r(d, 13, 6, 18, 8, GOLD); px(d, SW, (14, 7), (16, 7))
    r(d, 27, 17, 28, 18, GOLD); r(d, 3, 17, 3, 18, ROT); r(d, 15, 16, 15, 22, HG); rad(d, 8, 24); rad(d, 23, 24)


def fahrschein(d):
    r(d, 5, 9, 26, 22, CREME); r(d, 5, 9, 26, 11, BUSBLAU); r(d, 7, 13, 17, 13, SW); r(d, 7, 15, 14, 15, GR); r(d, 7, 17, 16, 17, GR)
    r(d, 20, 13, 24, 19, WS); r(d, 21, 14, 23, 15, BUSBLAU); e(d, 21, 17, 23, 19, SW)
    for y in (9, 12, 15, 18, 21):
        px(d, (0, 0, 0, 0), (5, y), (26, y))


def tageskarte(d):
    r(d, 4, 7, 27, 24, GOLD); r(d, 4, 7, 27, 10, ROT); r(d, 6, 12, 15, 21, WS); e(d, 8, 13, 13, 18, GOLD)
    for i in range(8):
        px(d, GOLD, (10 + (i % 3 - 1) * 4, 15 + (i // 3 - 1) * 4))
    r(d, 17, 13, 25, 13, SW); r(d, 17, 16, 23, 16, dunkler(GOLD)); r(d, 17, 19, 25, 19, dunkler(GOLD)); r(d, 6, 22, 25, 22, dunkler(GOLD))


def faltplan(d):
    for i, c in enumerate((CREME, (228, 208, 164), CREME, (228, 208, 164))):
        p(d, [(4 + i * 6, 6 + (i % 2) * 2), (10 + i * 6, 6 + ((i + 1) % 2) * 2), (10 + i * 6, 24 + ((i + 1) % 2) * 2), (4 + i * 6, 24 + (i % 2) * 2)], c)
    r(d, 5, 20, 26, 23, MEER_H); l(d, [(7, 18), (12, 14), (17, 16), (24, 10)], ROT); l(d, [(9, 9), (14, 12), (20, 9)], GR)
    e(d, 22, 8, 25, 11, ROT); px(d, WS, (23, 9)); r(d, 6, 11, 8, 13, GRUEN); r(d, 18, 18, 20, 19, SW)


if __name__ == "__main__":
    for n, f in {"bus": bus, "halt": halt, "boot": boot, "taxi": taxi, "fahrschein": fahrschein, "tageskarte": tageskarte, "faltplan": faltplan}.items():
        ding(n, f)
    figur("fahrer", (120, 170, 220), (60, 44, 34), hose=(40, 50, 70), frisur="kurz", bart=(60, 44, 34))
