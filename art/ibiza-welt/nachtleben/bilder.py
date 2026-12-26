"""Alle Bilder des Pakets „nachtleben“. Aufruf: python art/ibiza-welt/nachtleben/bilder.py (Zeichenhilfen aus ../entdecken/kunst.py).
Zwei erfundene Figuren der Parade: der Tänzer auf Stelzen und der Trommler. Keine echten Personen."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "entdecken"))
import kunst
from kunst import *

kunst.OUT = Path(__file__).resolve().parent
PINK, NEON, NACHT = (240, 80, 150), (80, 240, 150), (40, 34, 60)


def stelzen():
    def bild(d):
        # Federschmuck, Kopf, kurzer Leib, darunter zwei lange gestreifte Stelzen bis zum Boden
        for i, c in enumerate((PINK, GOLD, NEON, GOLD, PINK)):
            r(d, 11 + i * 2, 0, 12 + i * 2, 3 - abs(i - 2), c)
        r(d, 12, 4, 19, 9, HAUT); px(d, INK, (14, 6), (17, 6)); r(d, 14, 8, 17, 8, (150, 60, 50))
        r(d, 11, 10, 20, 15, PINK); r(d, 11, 13, 20, 13, GOLD); r(d, 7, 10, 10, 11, PINK); r(d, 21, 10, 24, 11, PINK); r(d, 5, 9, 7, 10, HAUT); r(d, 24, 9, 26, 10, HAUT)
        for x in (12, 18):
            for y in range(16, 30):
                r(d, x, y, x + 1, y, WS if (y // 2) % 2 else LILA)
            r(d, x - 1, 30, x + 2, 31, SW)
    ding("g-stelzen", bild)


def trommler():
    figur("g-trommler", NACHT, SW, hose=(250, 250, 245), haut=(206, 150, 104), frisur="locken",
          extra=lambda d: (e(d, 8, 17, 23, 27, (190, 60, 50)), e(d, 10, 18, 21, 23, CREME), r(d, 9, 24, 22, 24, GOLD), l(d, [(5, 14), (12, 19)], HOLZ), l(d, [(26, 14), (19, 19)], HOLZ), r(d, 9, 15, 22, 15, NEON)))


if __name__ == "__main__":
    stelzen(); trommler()
