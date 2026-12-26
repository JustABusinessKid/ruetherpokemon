"""Alle Bilder des Pakets „lokale“ neu zeichnen: python art/ibiza-welt/lokale/fotos.py  (gleiche Eingabe, gleiche Dateien)
Sieben „Fotos“ für die laminierte Bildkarte der Touristenfalle am Kai (Mirador del Capità): jedes ein weiß gerahmter Abzug mit Glanzlicht und
zu satten Farben. Zeichenhilfen aus art/ibiza-welt/entdecken/kunst.py: gezeichnet auf 32x32, gespeichert 64x64, dunkelgrüne Kontur."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "entdecken"))
import kunst as K
from kunst import r, e, l, p, px, WS, GR, HG, ROT, ORANGE, GOLD, GRUEN, BLAU, ROSA, HOLZ, POOL_H

K.OUT = Path(__file__).resolve().parent
TISCH, TELLER, GELB, DUNKEL = (40, 110, 170), (250, 250, 245), (250, 196, 40), (60, 64, 74)


def foto(name, motiv):
    def bild(d):
        r(d, 2, 3, 29, 28, WS); r(d, 4, 5, 27, 23, TISCH)         # Abzug mit weißem Rand, unten breiter (da steht der Preis)
        motiv(d)
        l(d, [(5, 9), (9, 5)], (255, 255, 255), 1); l(d, [(5, 12), (12, 5)], (200, 230, 250), 1)   # Glanz vom Laminat
        r(d, 6, 25, 14, 26, GR); r(d, 20, 25, 25, 26, ROT)       # Zeile Text, Preis in Rot
    K.ding(name, bild)


def teller(d, c=TELLER):
    e(d, 7, 9, 24, 22, c); e(d, 9, 11, 22, 20, (236, 238, 232))


def alle():
    foto("foto-fisch", lambda d: (teller(d), p(d, [(10, 15), (16, 12), (21, 15), (16, 18)], (150, 170, 190)), p(d, [(21, 15), (24, 12), (24, 18)], (120, 140, 160)), px(d, DUNKEL, (12, 15)), e(d, 17, 16, 21, 20, GELB), r(d, 10, 18, 13, 19, GRUEN)))
    foto("foto-paella", lambda d: (e(d, 6, 8, 25, 22, DUNKEL), e(d, 8, 10, 23, 20, GELB), px(d, ROT, (11, 13), (15, 17), (19, 12), (20, 16)), px(d, GRUEN, (13, 15), (17, 13), (12, 18)), e(d, 14, 13, 17, 16, ORANGE), r(d, 3, 14, 6, 15, DUNKEL), r(d, 25, 14, 28, 15, DUNKEL)))
    foto("foto-ringe", lambda d: (teller(d), [d.ellipse((x, y, x + 5, y + 4), outline=(230, 170, 80), width=1) for x, y in ((9, 11), (14, 10), (18, 13), (11, 15), (16, 16))], e(d, 19, 17, 22, 20, GELB)))
    foto("foto-stiefel", lambda d: (p(d, [(12, 6), (18, 6), (18, 16), (24, 18), (24, 22), (12, 22)], (200, 60, 70)), p(d, [(13, 7), (17, 7), (17, 10), (13, 10)], (240, 150, 150)), e(d, 14, 12, 16, 14, ORANGE), e(d, 15, 17, 17, 19, GELB), l(d, [(19, 4), (16, 9)], GRUEN, 1)))
    foto("foto-bier", lambda d: (r(d, 11, 9, 19, 22, GELB), r(d, 11, 7, 19, 10, WS), d.arc((18, 11, 24, 19), 270, 90, fill=HG, width=2), px(d, WS, (13, 14), (16, 17), (14, 19))))
    foto("foto-wasser", lambda d: (r(d, 13, 8, 18, 22, POOL_H), r(d, 14, 6, 17, 8, BLAU), r(d, 13, 13, 18, 16, WS), l(d, [(14, 10), (14, 20)], (255, 255, 255), 1)))
    foto("foto-becher", lambda d: (p(d, [(10, 13), (21, 13), (18, 22), (13, 22)], HG), e(d, 10, 8, 15, 14, ROSA), e(d, 14, 7, 19, 13, WS), e(d, 16, 9, 21, 14, HOLZ), l(d, [(20, 8), (24, 4)], DUNKEL, 1), px(d, GOLD, (24, 3), (25, 4), (23, 4), (24, 5), (25, 2))))


if __name__ == "__main__":
    alle()
