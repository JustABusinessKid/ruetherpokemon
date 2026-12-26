"""Alle Bilder des Pakets „wetten“. Aufruf: python -B art/ibiza-welt/wetten/bilder.py (Zeichenhilfen aus ../entdecken/kunst.py)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "entdecken"))
import kunst
from kunst import *

kunst.OUT = Path(__file__).resolve().parent
PAPIER, TINTE, KREIDE, TAFEL, HOLZ_R = (244, 238, 216), (60, 70, 110), (240, 240, 232), (46, 74, 62), (122, 84, 52)


def schein(d):  # Wettschein: Zettel mit Zeilen, rotem Stempel und Stecknadel
    r(d, 7, 5, 24, 27, PAPIER); r(d, 7, 27, 24, 27, dunkler(PAPIER))
    for y, w in ((9, 12), (12, 9), (15, 13), (18, 7)): r(d, 10, y, 10 + w, y, TINTE)
    e(d, 14, 19, 22, 26, ROT); e(d, 16, 21, 20, 24, PAPIER); px(d, ROT, (18, 22), (18, 23))
    px(d, GR, (22, 4), (23, 3)); px(d, GOLD, (24, 2))


def tafel(d):  # Tomeus Tafel: Kreidezeilen mit Quoten, eine durchgewischt
    r(d, 4, 4, 27, 24, HOLZ_R); r(d, 6, 6, 25, 22, TAFEL)
    for y, w in ((8, 9), (11, 12), (14, 7), (17, 10)): r(d, 8, y, 8 + w, y, KREIDE); px(d, GOLD, (23, y), (24, y))
    r(d, 8, 20, 18, 20, dunkler(KREIDE, 0.55)); r(d, 9, 25, 10, 29, HOLZ_R); r(d, 21, 25, 22, 29, HOLZ_R); r(d, 12, 23, 15, 23, KREIDE)


ding("schein", schein)
ding("tafel", tafel)
