"""Bilder der versteckten Türen (Zugänge und Fluchtwege der 13 Unterkünfte), die auf ihrer Karte nicht gemalt sind: art/park/basis/versteck-<bild>.webp.
js/park/basis.js legt sie zur Laufzeit über die gebackene Karte; so muss für eine Tür keine Karte neu gebacken werden. Welche Tür welches Bild trägt und auf welchem Feld
es steht, sagt anschluss.BILD (Legende: bild).

    python tools/park/verstecke.py                 schreibt alle Bilder
    python tools/park/verstecke.py bogen <png>     Übersicht, vierfach

Blatt 64 x 96 Pixel, 32 je Feld: das Feld des Bilds liegt bei x 16 bis 47, y 32 bis 63; darüber ist Platz für die Höhe, darunter für den Boden davor.
Licht von links oben, Kontur INK, wie die Kulissentüren (k_kulisse.py)."""
import math, pathlib, sys
from PIL import Image, ImageDraw

ZIEL = pathlib.Path(__file__).resolve().parents[2] / "art/park/basis"
INK, SCH, LICHT = (26, 23, 26), (16, 18, 26, 92), (255, 214, 130)
GUSS, MESSING, STAHL, GELB, GRUEN, ROT, WEISS = (43, 45, 47), (181, 137, 74), (150, 158, 166), (240, 200, 60), (30, 150, 90), (214, 48, 40), (250, 250, 246)
HOLZ, FELS, SAND, MOOS, WURZEL = [((196, 150, 92), (150, 104, 62), (104, 72, 46)), ((158, 152, 144), (118, 112, 106), (78, 74, 72)), ((236, 214, 160), (204, 174, 114), (146, 114, 68)), ((122, 156, 74), (86, 120, 54), (58, 86, 42)), ((170, 124, 80), (124, 86, 54), (76, 50, 34))]
SCHRIFT = {"A": "01110 10001 10001 11111 10001 10001 10001", "B": "11110 10001 11110 10001 10001 10001 11110", "E": "11111 10000 10000 11110 10000 10000 11111", "G": "01110 10001 10000 10111 10001 10001 01110", "L": "10000 10000 10000 10000 10000 10000 11111",
           "N": "10001 11001 10101 10011 10001 10001 10001", "R": "11110 10001 10001 11110 10100 10010 10001", "T": "11111 00100 00100 00100 00100 00100 00100", "U": "10001 10001 10001 10001 10001 10001 01110", "W": "10001 10001 10001 10101 10101 11011 10001"}


def text(d, x, y, t, col=INK):
    for i, c in enumerate(t):
        for b, z in enumerate(SCHRIFT[c].split()):
            for a, p in enumerate(z): d.point((x + i * 6 + a, y + b), fill=col) if p == "1" else None


def schild(d, x, y, t, grund=GELB, col=INK):
    d.rectangle([x, y, x + len(t) * 6 + 4, y + 12], fill=grund, outline=INK); text(d, x + 3, y + 3, t, col); d.point((x + 1, y + 1), fill=INK); d.point((x + len(t) * 6 + 3, y + 1), fill=INK)


def blatt(d, col, rahmen, a=18, c=45, o=22, u=63):
    """stehendes Türblatt mit Rahmen, Schatten nach rechts unten und Lichtspalt an der Öffnungsseite"""
    d.polygon([(c + 2, o + 8), (c + 9, o + 15), (c + 9, u + 5), (a + 6, u + 5), (a, u)], fill=SCH); d.rectangle([a - 2, o - 2, c + 2, u], fill=rahmen, outline=INK); d.rectangle([a, o, c, u], fill=col, outline=INK); d.line([(a + 1, o + 1), (a + 1, u - 1)], fill=LICHT, width=2)


def brett(d, a, b, c, e, n=6):
    d.rectangle([a, b, c, e], fill=HOLZ[1], outline=INK); [d.line([(q, b + 1), (q, e - 1)], fill=HOLZ[2]) for q in range(a + n, c, n)]; [d.line([(q + 1, b + 1), (q + 1, e - 1)], fill=HOLZ[0]) for q in range(a, c, n)]


def wartung(d, im):
    blatt(d, (112, 118, 124), GUSS); d.rectangle([21, 25, 42, 34], outline=(84, 90, 96)); d.ellipse([25, 38, 38, 51], outline=MESSING, width=2); d.line([(25, 44), (38, 44)], fill=MESSING); d.line([(31, 38), (31, 51)], fill=MESSING)
    d.rectangle([20, 55, 44, 62], fill=GELB, outline=INK); [d.line([(q, 61), (q + 4, 56)], fill=INK, width=2) for q in range(22, 42, 7)]; schild(d, 2, 7, "WARTUNG")


def flucht(d, im):
    blatt(d, (126, 146, 134), (78, 92, 84)); d.rectangle([22, 26, 42, 38], outline=(92, 108, 98)); d.rectangle([22, 48, 42, 60], outline=(92, 108, 98)); d.rectangle([37, 42, 42, 45], fill=STAHL, outline=INK)
    d.rectangle([17, 6, 46, 18], fill=GRUEN, outline=INK); d.rectangle([23, 8, 24, 9], fill=WEISS); d.line([(23, 10), (22, 13)], fill=WEISS, width=2); d.line([(20, 12), (26, 11)], fill=WEISS); d.line([(22, 13), (19, 16)], fill=WEISS); d.line([(23, 13), (26, 16)], fill=WEISS)
    d.line([(31, 12), (42, 12)], fill=WEISS); d.line([(38, 8), (42, 12), (38, 16)], fill=WEISS)


def bau(d, im):
    blatt(d, (206, 176, 124), (150, 150, 146)); [d.point((20 + q * 7 % 24, 25 + q * 11 % 36), fill=(160, 130, 86)) for q in range(26)]
    for p, q in (((19, 26), (44, 60)), ((44, 26), (19, 60))): d.line([p, q], fill=WEISS, width=5); [d.line([(p[0] + (q[0] - p[0]) * k / 10, p[1] + (q[1] - p[1]) * k / 10), (p[0] + (q[0] - p[0]) * (k + 1) / 10, p[1] + (q[1] - p[1]) * (k + 1) / 10)], fill=ROT, width=5) for k in range(0, 10, 2)]
    schild(d, 20, 7, "BAU")


def lager(d, im):
    """flache Kellerklappe mit zwei Flügeln, wie zu einem Lagerraum; daneben Tau und Kiste"""
    d.rectangle([12, 30, 53, 65], fill=SCH); d.rectangle([9, 27, 50, 62], fill=FELS[0], outline=INK); d.rectangle([10, 28, 49, 29], fill=(196, 190, 180)); brett(d, 12, 31, 29, 59); brett(d, 31, 31, 47, 59); d.line([(30, 31), (30, 59)], fill=LICHT, width=1)
    for y in (34, 54): d.rectangle([13, y, 28, y + 2], fill=GUSS); d.rectangle([32, y, 46, y + 2], fill=GUSS)
    schild(d, 13, 39, "LAGER", (238, 226, 196)); [d.ellipse([q, 53, q + 4, 58], outline=MESSING) for q in (23, 33)]


def bootsluke(d, im):
    """Bodenluke im Servicebereich, darüber an der Wand eine Bootslaterne"""
    d.rectangle([17, 35, 50, 66], fill=SCH); d.rectangle([14, 33, 48, 63], fill=GUSS, outline=INK); d.rectangle([17, 36, 45, 60], fill=(12, 18, 22), outline=INK); [d.line([(q, 37), (q, 59)], fill=HOLZ[0], width=2) for q in (25, 37)]; [d.line([(25, v), (37, v)], fill=HOLZ[1], width=2) for v in range(40, 60, 6)]
    d.rectangle([17, 50, 45, 60], fill=(70, 98, 122), outline=INK); d.line([(18, 49), (44, 49)], fill=LICHT); [d.point((q, 55), fill=STAHL) for q in range(20, 44, 5)]; d.rectangle([28, 54, 34, 56], fill=STAHL, outline=INK)
    d.ellipse([18, 0, 46, 28], fill=(255, 214, 130, 44)); d.ellipse([22, 4, 42, 24], fill=(255, 214, 130, 60)); d.arc([28, 1, 36, 9], 180, 360, fill=INK); d.polygon([(26, 9), (32, 5), (38, 9)], fill=MESSING, outline=INK); d.rectangle([27, 9, 37, 21], fill=(255, 206, 104), outline=INK); d.rectangle([30, 11, 33, 19], fill=(255, 244, 196)); d.rectangle([26, 21, 38, 24], fill=MESSING, outline=INK)


def eisluke(d, im):
    """Stahlklappe im Eis, Schnee am Rand, darunter schimmert Polarlicht"""
    d.ellipse([8, 28, 56, 68], fill=(92, 134, 186)); d.ellipse([11, 30, 52, 64], fill=(62, 98, 156)); d.rectangle([16, 34, 47, 62], fill=(92, 100, 110), outline=INK); d.rectangle([19, 37, 44, 59], fill=(14, 30, 48), outline=INK)
    for i, c in enumerate(((60, 214, 160), (74, 170, 220), (150, 110, 220))): d.line([(21 + i * 8, 39 + i), (25 + i * 8, 47)], fill=c, width=3)
    d.rectangle([19, 48, 44, 59], fill=STAHL, outline=INK); d.line([(20, 47), (43, 47)], fill=(160, 250, 214)); d.rectangle([28, 52, 35, 54], fill=GELB, outline=INK); [d.point((q, 32 + q * 5 % 4), fill=(206, 226, 244)) for q in range(14, 50, 2)]


def werkzeugschrank(d, im):
    """offener Werkzeugschrank auf einem Drehzapfen; der Bogen im Boden zeigt, dass er schwenkt"""
    d.arc([18, 48, 62, 92], 100, 178, fill=(120, 104, 88), width=2); d.arc([22, 52, 58, 88], 104, 176, fill=(90, 78, 68)); d.polygon([(48, 20), (56, 28), (56, 66), (22, 66), (17, 62)], fill=SCH)
    d.rectangle([15, 10, 48, 62], fill=(150, 44, 38), outline=INK); d.line([(16, 11), (47, 11)], fill=(214, 92, 76)); d.rectangle([18, 15, 45, 45], fill=(84, 104, 116), outline=INK); [d.point((q, v), fill=(54, 70, 80)) for q in range(21, 45, 4) for v in range(18, 45, 4)]
    d.line([(23, 22), (23, 40)], fill=(214, 218, 224), width=3); d.ellipse([20, 17, 26, 23], outline=(214, 218, 224), width=2); d.ellipse([20, 38, 26, 44], outline=(214, 218, 224), width=2)                     # Schraubenschlüssel
    d.line([(32, 22), (32, 42)], fill=HOLZ[0], width=3); d.rectangle([28, 18, 37, 23], fill=(60, 62, 70), outline=INK); d.polygon([(40, 42), (40, 24), (44, 24), (44, 38)], fill=(200, 206, 212), outline=INK); d.rectangle([39, 18, 44, 24], fill=GELB, outline=INK)          # Hammer, Säge
    d.rectangle([18, 47, 45, 53], fill=(178, 58, 48), outline=INK); d.rectangle([18, 54, 45, 60], fill=(178, 58, 48), outline=INK); [d.rectangle([28, v, 35, v + 1], fill=MESSING) for v in (50, 57)]; d.line([(13, 11), (13, 62)], fill=LICHT, width=2); d.line([(12, 11), (12, 62)], fill=INK); d.ellipse([28, 61, 35, 66], fill=MESSING, outline=INK)


def _fels(d, P, seed=0):
    d.polygon([(x + 7, y + 5) for x, y in P], fill=SCH); d.polygon(P, fill=FELS[1], outline=INK)


def felsspalt(d, im):
    """gewachsener Fels mit einem schmalen Spalt, aus dem es feucht glänzt"""
    _fels(d, [(3, 67), (1, 44), (7, 26), (18, 12), (31, 7), (46, 11), (57, 25), (62, 46), (60, 68), (32, 71)]); d.polygon([(7, 27), (18, 13), (30, 8), (27, 24), (14, 40), (4, 46)], fill=FELS[0]); d.polygon([(57, 27), (61, 46), (59, 66), (44, 68), (47, 44)], fill=FELS[2])
    for l in ([(14, 40), (12, 56), (17, 68)], [(47, 44), (42, 30), (46, 12)], [(50, 52), (57, 50)]): d.line(l, fill=FELS[2], width=2)
    d.polygon([(27, 71), (24, 56), (29, 42), (27, 30), (33, 17), (35, 31), (38, 44), (35, 57), (39, 71)], fill=(14, 12, 16), outline=INK); d.line([(29, 69), (28, 57), (32, 44), (31, 32)], fill=(70, 150, 176), width=2); d.point((32, 28), fill=(170, 226, 240))
    for x, y in ((8, 34), (12, 28), (19, 17), (48, 18), (54, 30), (21, 50), (45, 62), (9, 60)): d.rectangle([x - 3, y, x + 4, y + 2], fill=MOOS[1]); d.rectangle([x - 1, y - 2, x + 3, y], fill=MOOS[0]); d.point((x, y + 4), fill=MOOS[2])


def felsentuer(d, im):
    """Steinplatte auf eisernen Angeln im Fels, einen Spalt offen"""
    _fels(d, [(6, 66), (5, 38), (10, 22), (20, 13), (34, 10), (47, 14), (55, 25), (58, 44), (57, 67)]); d.polygon([(9, 36), (12, 23), (21, 14), (32, 11), (22, 22), (15, 36)], fill=FELS[0]); d.polygon([(16, 66), (15, 38), (20, 26), (32, 20), (43, 26), (47, 38), (47, 66)], fill=(14, 12, 14), outline=INK)
    d.polygon([(22, 66), (21, 38), (25, 28), (34, 23), (43, 28), (46, 39), (46, 66)], fill=(140, 134, 126), outline=INK); d.line([(23, 64), (22, 39), (26, 29), (33, 25)], fill=(190, 184, 174), width=2); d.line([(36, 34), (40, 44), (36, 52)], fill=FELS[2]); d.line([(18, 64), (17, 40), (19, 31)], fill=LICHT, width=2)
    for v in (36, 56): d.rectangle([36, v, 49, v + 3], fill=GUSS, outline=INK); d.point((39, v + 1), fill=STAHL)
    d.ellipse([25, 44, 32, 52], outline=GUSS, width=2); d.rectangle([27, 42, 30, 45], fill=MESSING, outline=INK); [d.rectangle([x, y, x + 6, y + 2], fill=MOOS[k % 2]) for k, (x, y) in enumerate(((8, 30), (12, 21), (46, 18), (51, 36), (6, 58)))]


def ruine(d, im):
    """Rest einer Tempelwand, darin lehnt die Leiter hinauf ins Baumhaus"""
    d.polygon([(54, 30), (63, 40), (63, 72), (12, 72), (6, 66)], fill=SCH); d.polygon([(4, 66), (4, 24), (9, 20), (14, 25), (19, 21), (20, 66)], fill=SAND[1], outline=INK); d.polygon([(44, 66), (44, 34), (49, 29), (53, 33), (59, 36), (59, 66)], fill=SAND[1], outline=INK); d.rectangle([20, 40, 44, 66], fill=(44, 34, 28), outline=INK)
    for a, c, o in ((4, 20, 28), (44, 59, 40)):
        for j, y in enumerate(range(o, 66, 9)): d.line([(a + 1, y), (c - 1, y)], fill=SAND[2]); d.line([(a + 5 + j % 2 * 6, y), (a + 5 + j % 2 * 6, min(65, y + 9))], fill=SAND[2]); d.line([(a + 1, y + 1), (c - 2, y + 1)], fill=SAND[0])
    for q in (26, 37): d.line([(q, 68), (q + 2, 1)], fill=INK, width=5); d.line([(q, 67), (q + 2, 2)], fill=HOLZ[0], width=3)
    [d.line([(27 + (66 - v) // 33, v), (38 + (66 - v) // 33, v)], fill=HOLZ[0], width=2) or d.line([(28 + (66 - v) // 33, v + 2), (37 + (66 - v) // 33, v + 2)], fill=HOLZ[2]) for v in range(5, 66, 8)]
    for k, (x, y) in enumerate(((3, 27), (9, 20), (46, 32), (52, 36), (5, 58), (50, 58))): d.rectangle([x, y, x + 6, y + 2], fill=MOOS[k % 2]); d.line([(x + 2, y + 3), (x + 2, y + 5 + k % 3 * 2)], fill=MOOS[1])


def wurzelgang(d, im):
    """Wurzelbogen über einem Gang in die Erde, warmes Licht wie im Stamm des Kunstbaums"""
    d.ellipse([4, 52, 62, 76], fill=SCH); d.ellipse([5, 26, 58, 74], fill=(98, 70, 46), outline=INK); d.pieslice([15, 26, 49, 86], 180, 360, fill=(20, 14, 14), outline=INK); d.rectangle([16, 56, 48, 68], fill=(20, 14, 14)); d.polygon([(23, 68), (27, 46), (37, 46), (41, 68)], fill=(190, 112, 42)); d.polygon([(28, 68), (30, 52), (34, 52), (36, 68)], fill=(240, 176, 84))
    def ast(P, w):
        for f, dw in ((INK, 3), (WURZEL[1], 0), (WURZEL[0], -w + 2)):
            for a, b in zip(P, P[1:]): o = 0 if dw >= 0 else -w // 4; d.line([(a[0] + o, a[1] + o), (b[0] + o, b[1] + o)], fill=f, width=max(1, w + dw)); d.ellipse([b[0] + o - (w + dw) / 2, b[1] + o - (w + dw) / 2, b[0] + o + (w + dw) / 2, b[1] + o + (w + dw) / 2], fill=f) if w + dw > 2 else None
    bogen = lambda r, h, a0, a1, y=66, x=32: [(x + r * math.cos(math.radians(q)), y - h * math.sin(math.radians(q))) for q in range(a0, a1 + 1, 12)]
    ast([(0, 40), (6, 34), (14, 30), (24, 24)], 6); ast(bogen(24, 44, 0, 180), 8); ast(bogen(18, 36, 12, 168, 68, 33), 5); ast([(48, 40), (56, 50), (57, 62), (62, 70)], 6); ast([(12, 46), (6, 58), (3, 70)], 5); ast([(30, 24), (40, 18), (50, 22), (58, 30)], 4)
    for k, (x, y) in enumerate(((12, 32), (24, 22), (38, 21), (50, 40), (4, 58), (54, 62))): d.rectangle([x, y, x + 6, y + 2], fill=MOOS[k % 2]); d.rectangle([x + 2, y - 2, x + 5, y], fill=MOOS[0])


BILDER = {f.__name__: f for f in (wartung, flucht, bau, lager, bootsluke, eisluke, werkzeugschrank, felsspalt, felsentuer, ruine, wurzelgang)}


def male(name):
    im = Image.new("RGBA", (64, 96), (0, 0, 0, 0)); BILDER[name](ImageDraw.Draw(im, "RGBA"), im); return im


if __name__ == "__main__":
    if sys.argv[1:2] == ["bogen"]:
        q = Image.new("RGB", (len(BILDER) * 66 * 4, 96 * 4), (150, 140, 120))
        for i, n in enumerate(BILDER): b = male(n).resize((256, 384), 0); q.paste(b, (i * 264, 0), b)
        q.save(sys.argv[2])
    else:
        ZIEL.mkdir(parents=True, exist_ok=True); [male(n).save(ZIEL / f"versteck-{n}.webp", lossless=True, quality=100, method=6) for n in BILDER]
        print(f"{len(BILDER)} Bilder, {sum(f.stat().st_size for f in ZIEL.glob('versteck-*.webp'))} Byte -> {ZIEL}")
