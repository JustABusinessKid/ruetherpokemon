"""Alle Bilder des Pakets „markt“ neu zeichnen: python art/ibiza-welt/markt/alles.py  (gleiche Eingabe, gleiche Dateien)
Zeichenhilfen aus art/ibiza-welt/entdecken/kunst.py: gezeichnet auf 32x32, gespeichert 64x64, dunkelgrüne Kontur."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "entdecken"))
import kunst as K
from kunst import r, e, l, p, px, SW, WS, GR, HG, ROT, ORANGE, GOLD, GRUEN, TEAL, BLAU, LILA, ROSA, HOLZ, HOLZ_D, CREME, POOL_H

K.OUT = Path(__file__).resolve().parent  # ding() speichert hierhin
GOLD_D, GOLD_H, DUNKEL = (204, 150, 40), (255, 232, 150), (60, 64, 74)


def schrift(d, x, y, breiten, c=DUNKEL):  # angedeutete Zeilen
    for i, b in enumerate(breiten):
        r(d, x, y + i * 3, x + b, y + i * 3, c)


def blatt(d, x0, y0, x1, y1, breiten, c=WS, nagel=ROT):
    r(d, x0, y0, x1, y1, c); schrift(d, x0 + 3, y0 + 6, breiten); r(d, (x0 + x1) // 2, y0 + 1, (x0 + x1) // 2 + 1, y0 + 2, nagel)


def stand(d, dach, schild, tuch=WS):  # Tisch mit Handtüchern und Schild darüber
    r(d, 5, 9, 6, 28, HOLZ_D); r(d, 25, 9, 26, 28, HOLZ_D)
    r(d, 3, 2, 28, 10, schild); r(d, 4, 19, 27, 27, HOLZ); r(d, 4, 19, 27, 20, HOLZ_D)
    for i, c in enumerate(dach):
        r(d, 8 + i * 6, 14, 12 + i * 6, 18, c)
    r(d, 8, 14, 23, 14, tuch)


def alle():
    b = K.ding
    b("aschenbecher", lambda d: (e(d, 5, 14, 26, 26, GR), e(d, 8, 15, 23, 22, DUNKEL), r(d, 14, 13, 17, 15, HG), l(d, [(18, 17), (25, 11)], WS, 2), px(d, ORANGE, (25, 10), (26, 10)), px(d, HG, (7, 22), (9, 24), (12, 25))))
    b("hausschuhe", lambda d: (e(d, 4, 8, 14, 27, WS), e(d, 17, 8, 27, 27, WS), e(d, 5, 9, 13, 18, (225, 232, 240)), e(d, 18, 9, 26, 18, (225, 232, 240)), r(d, 8, 12, 10, 13, TEAL), r(d, 21, 12, 23, 13, TEAL)))
    b("salzstreuer", lambda d: (r(d, 11, 11, 20, 26, (220, 236, 244)), r(d, 12, 17, 19, 25, WS), e(d, 10, 5, 21, 13, GR), r(d, 10, 10, 21, 12, GR), px(d, DUNKEL, (13, 8), (16, 7), (18, 8), (15, 9))))
    b("kissen", lambda d: (p(d, [(4, 7), (16, 9), (28, 7), (26, 16), (28, 26), (16, 24), (4, 26), (6, 16)], TEAL), l(d, [(8, 11), (24, 22)], (30, 140, 128)), l(d, [(24, 11), (8, 22)], (30, 140, 128)), px(d, GOLD, (16, 16), (15, 16), (16, 17), (15, 17))))
    b("schild", lambda d: (r(d, 14, 18, 17, 29, HOLZ_D), r(d, 3, 4, 28, 19, WS), r(d, 3, 4, 28, 7, ROT), schrift(d, 6, 10, [19, 14, 17], DUNKEL)))
    b("tuchberg", lambda d: [r(d, 5 + (i % 2), 25 - i * 5, 26 - (i % 2), 28 - i * 5, c) or r(d, 5 + (i % 2), 28 - i * 5, 26 - (i % 2), 28 - i * 5, tuple(max(0, v - 40) for v in c)) for i, c in enumerate([WS, BLAU, WS, TEAL, WS])])
    b("ananas", lambda d: (e(d, 9, 12, 22, 29, GOLD), [l(d, [(9, 14 + i * 4), (22, 18 + i * 4)], GOLD_D) for i in range(3)], [l(d, [(22, 14 + i * 4), (9, 18 + i * 4)], GOLD_D) for i in range(3)], p(d, [(16, 13), (8, 5), (13, 7), (16, 2), (19, 7), (24, 5)], GRUEN)))
    b("palme", lambda d: (p(d, [(10, 22), (22, 22), (20, 30), (12, 30)], ROT), l(d, [(16, 22), (16, 12)], HOLZ, 2), [l(d, [(16, 12), q], GRUEN, 3) for q in [(4, 8), (7, 16), (28, 8), (25, 16), (11, 3), (21, 3)]]))
    b("klingel", lambda d: (r(d, 5, 23, 26, 26, DUNKEL), e(d, 6, 10, 25, 32, GOLD), r(d, 5, 23, 26, 26, DUNKEL), r(d, 4, 27, 27, 32, (0, 0, 0, 0)), r(d, 14, 7, 17, 10, GR), l(d, [(10, 17), (13, 13)], GOLD_H, 2)))
    b("eiszange", lambda d: (l(d, [(6, 6), (20, 24)], GR, 3), l(d, [(9, 4), (24, 20)], HG, 3), e(d, 4, 2, 11, 9, GR), px(d, DUNKEL, (20, 25), (22, 24), (24, 21), (25, 19)), r(d, 22, 24, 28, 29, POOL_H)))
    b("kugel", lambda d: (e(d, 5, 5, 26, 26, SW), e(d, 11, 9, 21, 19, WS), r(d, 15, 11, 17, 12, SW), r(d, 14, 12, 15, 13, SW), r(d, 17, 12, 18, 13, SW), r(d, 15, 14, 17, 14, SW), r(d, 14, 15, 15, 16, SW), r(d, 17, 15, 18, 16, SW), r(d, 15, 17, 17, 17, SW), px(d, HG, (8, 9), (9, 8), (8, 10))))
    b("schlaeger", lambda d: (l(d, [(24, 3), (12, 25)], GR, 2), l(d, [(25, 2), (21, 9)], SW, 3), r(d, 5, 24, 14, 28, ROT), e(d, 20, 22, 27, 29, WS), px(d, HG, (23, 25), (25, 26))))
    b("duschkopf", lambda d: (l(d, [(26, 28), (22, 12)], GR, 3), e(d, 5, 4, 24, 14, HG), e(d, 7, 8, 21, 14, GR), [l(d, [(8 + i * 4, 17), (6 + i * 4, 24)], POOL_H) for i in range(4)]))
    b("fernbedienung", lambda d: (r(d, 10, 3, 21, 29, SW), r(d, 13, 6, 14, 7, ROT), [r(d, 12 + x * 3, 11 + y * 4, 13 + x * 3, 12 + y * 4, HG) for x in range(3) for y in range(4)]))
    b("bademantel", lambda d: (p(d, [(10, 4), (22, 4), (29, 14), (25, 18), (23, 14), (24, 29), (8, 29), (9, 14), (7, 18), (3, 14)], WS), l(d, [(12, 4), (16, 14)], HG, 2), l(d, [(20, 4), (16, 14)], HG, 2), r(d, 9, 17, 23, 19, TEAL), r(d, 15, 19, 16, 25, TEAL)))
    b("speisekarte", lambda d: (r(d, 6, 4, 25, 28, GOLD), r(d, 8, 6, 23, 26, GOLD_H), schrift(d, 11, 10, [9, 7, 9, 6, 8], GOLD_D), r(d, 6, 4, 7, 28, GOLD_D)))
    b("koenig", lambda d: (r(d, 14, 2, 17, 9, WS), r(d, 12, 4, 19, 6, WS), p(d, [(9, 9), (22, 9), (19, 17), (12, 17)], WS), r(d, 12, 17, 19, 24, (230, 230, 224)), r(d, 8, 24, 23, 29, WS), l(d, [(12, 17), (19, 17)], GR), l(d, [(8, 26), (23, 26)], GR)))
    b("flamingo", lambda d: (e(d, 9, 13, 26, 23, ROSA), l(d, [(11, 17), (8, 10), (11, 5)], ROSA, 3), e(d, 9, 2, 15, 8, ROSA), p(d, [(14, 5), (19, 7), (15, 8)], SW), px(d, SW, (12, 4)), l(d, [(16, 22), (16, 30)], ROT), l(d, [(20, 22), (20, 27), (17, 27)], ROT)))
    b("kabel", lambda d: (d.arc((5, 5, 25, 25), 0, 359, fill=SW, width=3), d.arc((9, 9, 21, 21), 0, 359, fill=DUNKEL, width=2), l(d, [(23, 21), (28, 27)], SW, 3), r(d, 25, 25, 30, 30, BLAU)))
    b("sonnenschirm", lambda d: (l(d, [(16, 6), (16, 30)], HOLZ_D, 2), p(d, [(2, 15), (6, 7), (16, 2), (26, 7), (30, 15)], WS), p(d, [(9, 15), (11, 5), (16, 2), (21, 5), (23, 15)], ROT), p(d, [(14, 15), (15, 3), (17, 3), (18, 15)], WS)))
    b("kette", lambda d: ([d.ellipse((2 + i * 5, 18 + (i % 2) * 3, 8 + i * 5, 23 + (i % 2) * 3), outline=GR, width=2) for i in range(4)], r(d, 21, 19, 29, 27, GOLD), d.arc((22, 12, 28, 23), 180, 360, fill=HG, width=2), px(d, SW, (25, 22), (25, 23), (25, 24))))
    b("zettel", lambda d: blatt(d, 8, 7, 23, 25, [9, 6, 8, 5]))
    b("kiste", lambda d: (r(d, 3, 10, 28, 28, HOLZ), [l(d, [(3, y), (28, y)], HOLZ_D) for y in (15, 21)], r(d, 3, 10, 5, 28, HOLZ_D), r(d, 26, 10, 28, 28, HOLZ_D), r(d, 11, 13, 20, 18, WS), schrift(d, 12, 15, [6], SW), p(d, [(2, 10), (5, 5), (26, 5), (29, 10)], HOLZ_D)))
    b("aushang", lambda d: (r(d, 14, 22, 17, 30, HOLZ_D), r(d, 3, 3, 28, 23, HOLZ), blatt(d, 5, 5, 15, 21, [4, 5, 3, 5], CREME), blatt(d, 18, 6, 26, 17, [2, 3], GOLD_H)))
    b("tafel", lambda d: (l(d, [(8, 6), (4, 30)], HOLZ_D, 2), l(d, [(23, 6), (27, 30)], HOLZ_D, 2), r(d, 5, 3, 26, 23, HOLZ_D), r(d, 7, 5, 24, 21, (40, 70, 60)), schrift(d, 9, 8, [11, 8], WS), r(d, 9, 15, 22, 17, TEAL), r(d, 9, 17, 10, 19, WS), r(d, 21, 17, 22, 19, WS)))
    b("dave", lambda d: (stand(d, [ROT, WS, BLAU], WS), schrift(d, 6, 5, [16, 10], BLAU)))
    b("dave-krieg", lambda d: (stand(d, [ROT, ROT, ROT], ROT), schrift(d, 6, 4, [18, 14], WS), r(d, 20, 6, 25, 8, GOLD), l(d, [(3, 12), (28, 12)], ROT, 2)))
    b("dave-partner", lambda d: (stand(d, [BLAU, GOLD, TEAL], GOLD), schrift(d, 6, 5, [8, 8], BLAU), schrift(d, 17, 5, [8, 8], GRUEN), r(d, 15, 3, 16, 9, WS)))
    b("dave-zu", lambda d: (r(d, 4, 19, 27, 27, HOLZ), r(d, 4, 19, 27, 20, HOLZ_D), r(d, 5, 9, 6, 28, HOLZ_D), l(d, [(26, 28), (22, 10)], HOLZ_D, 2), r(d, 10, 11, 20, 18, CREME), schrift(d, 12, 13, [6, 4])))
    b("goldwasser", lambda d: (e(d, 1, 6, 30, 27, GOLD), e(d, 5, 9, 26, 23, GOLD_H), l(d, [(8, 14), (13, 12), (18, 14), (23, 12)], GOLD_D), l(d, [(9, 19), (14, 17), (19, 19), (24, 17)], GOLD_D), px(d, WS, (11, 10), (21, 21), (25, 15))))
    b("werkbank", lambda d: (r(d, 2, 16, 29, 20, HOLZ), r(d, 4, 20, 6, 30, HOLZ_D), r(d, 25, 20, 27, 30, HOLZ_D), d.ellipse((5, 9, 14, 17), outline=GOLD, width=2), r(d, 17, 8, 20, 15, ROSA), r(d, 18, 5, 19, 8, SW), p(d, [(22, 15), (24, 9), (28, 15)], GOLD_H)))
    b("folie", lambda d: (p(d, [(5, 8), (22, 4), (28, 21), (11, 27)], GOLD), l(d, [(9, 11), (20, 8)], GOLD_H, 2), l(d, [(12, 21), (24, 17)], GOLD_D, 2), p(d, [(5, 8), (10, 7), (8, 13)], GOLD_H)))
    b("rohling", lambda d: (d.ellipse((4, 7, 27, 25), outline=HG, width=4), r(d, 13, 5, 18, 11, WS), px(d, DUNKEL, (15, 7), (16, 7), (15, 9), (16, 9))))
    b("lack", lambda d: (r(d, 10, 14, 21, 28, ROSA), r(d, 12, 16, 14, 24, (255, 210, 225)), r(d, 13, 4, 18, 14, SW), r(d, 12, 13, 19, 14, GOLD)))
    b("stempel", lambda d: (e(d, 11, 3, 20, 12, HOLZ), r(d, 14, 10, 17, 19, HOLZ), r(d, 7, 19, 24, 24, HOLZ_D), r(d, 7, 25, 24, 26, BLAU)))
    b("goldband", lambda d: (d.ellipse((3, 6, 28, 26), outline=GOLD, width=5), d.arc((3, 6, 28, 26), 200, 300, fill=GOLD_H, width=2), r(d, 12, 4, 19, 11, GOLD_H), px(d, GOLD_D, (15, 6), (16, 6), (14, 8), (17, 8), (15, 9), (16, 9))))
    b("kassenbuch", lambda d: (r(d, 5, 4, 26, 28, (150, 50, 46)), r(d, 5, 4, 8, 28, (110, 34, 32)), r(d, 11, 8, 23, 14, CREME), schrift(d, 13, 10, [8, 5]), r(d, 24, 26, 25, 31, GOLD)))
    b("streife", lambda d: (r(d, 3, 15, 28, 24, WS), r(d, 6, 5, 25, 6, SW), l(d, [(7, 6), (7, 15)], SW), l(d, [(24, 6), (24, 15)], SW), r(d, 3, 18, 28, 20, BLAU), e(d, 5, 21, 12, 28, SW), e(d, 20, 21, 27, 28, SW), r(d, 14, 3, 17, 4, ORANGE), r(d, 11, 10, 20, 15, DUNKEL)))


alle()
print("fertig")
