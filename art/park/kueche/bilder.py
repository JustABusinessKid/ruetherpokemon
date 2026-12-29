"""Symbole des Park-Pakets „kueche“: Speisen, Getränke, Dinge. Raster 32x32, dunkelgrüne Kontur, verdoppelt auf 64x64, Stil und Zeichenhilfen
aus art/ibiza-welt/gastro/gastro.py (Gläser, Teller, Tassen kommen von dort, der Rest steht hier).
Aufruf im Projektordner: python -B art/park/kueche/bilder.py [Name ...]
"""
import math, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

QUELLE = Path(__file__).resolve().parents[2] / "ibiza-welt/gastro/gastro.py"
G = {"__file__": str(QUELLE)}
exec(QUELLE.read_text(encoding="utf8").split("\nfor f in (p_tor")[0], G)  # nur die Hilfen: Der Teil danach schreibt die Ibiza-Bilder
R, E, INK, RED, GREEN, GREEN_D, GOLD, CREAM, WOOD, WOOD_D, SHINE = (G[n] for n in "R E INK RED GREEN GREEN_D GOLD CREAM WOOD WOOD_D SHINE".split())
PLATE, PLATE_D, BREAD, BREAD_D, MEAT, MEAT_D, CHEESE, GLAS, GLAS_D = (G[n] for n in "PLATE PLATE_D BREAD BREAD_D MEAT MEAT_D CHEESE GLAS GLAS_D".split())
teller, kleckse, trapez, stiel, halm, scheibe, schirm, long_, dunkler, alt = (G[n] for n in "teller kleckse trapez stiel halm scheibe schirm long_ dunkler bilder".split())
ZITRONE, LIMETTE, ORANGE = G["ZITRONE"], G["LIMETTE"], G["ORANGE"]
KOHLE, KOHLE_H, SCHOKO, ROSA, BLAU, STAHL, STAHL_D = (52, 48, 56), (92, 86, 98), (110, 66, 42), (244, 158, 178), (96, 170, 220), (176, 184, 190), (120, 128, 136)
B = {}


def heller(c, f=0.35):
    return tuple(int(v + (255 - v) * f) for v in c[:3])


def dampf(d, xs=(12, 17, 22), y=8):
    for x in xs:
        d.line((x, y, x + 1, y - 2), fill=PLATE_D); d.line((x + 1, y - 3, x, y - 5), fill=PLATE_D)


def kraut(d, *p):
    kleckse(d, p, GREEN)


def tasse(inhalt, schaum=None, untertasse=PLATE, dampft=True):
    def f(d):
        E(d, 3, 24, 28, 30, dunkler(untertasse, 0.85)); E(d, 5, 24, 26, 28, untertasse); E(d, 20, 13, 28, 22, untertasse); E(d, 22, 15, 26, 20, (0, 0, 0, 0))
        R(d, 8, 13, 22, 22, untertasse); E(d, 8, 18, 22, 27, untertasse); E(d, 8, 10, 22, 16, dunkler(untertasse, 0.85)); E(d, 9, 11, 21, 15, inhalt)
        if schaum:
            E(d, 11, 11, 19, 14, schaum)
        if dampft:
            dampf(d, (12, 17))
    return f


def blech(farbe, inhalt, haube=None):
    """Becher mit Henkel aus Blech."""
    def f(d):
        E(d, 20, 13, 29, 24, farbe); E(d, 22, 15, 27, 22, (0, 0, 0, 0)); R(d, 7, 12, 23, 28, farbe); R(d, 9, 14, 10, 26, heller(farbe)); R(d, 7, 27, 23, 28, dunkler(farbe)); E(d, 7, 9, 23, 15, dunkler(farbe)); E(d, 8, 10, 22, 14, inhalt)
        if haube:
            E(d, 8, 4, 22, 13, haube); E(d, 12, 1, 19, 8, haube); d.point((14, 5), fill=SCHOKO); d.point((18, 8), fill=SCHOKO)
        else:
            dampf(d, (12, 17), 7)
    return f


def krug(farben, schaum=(255, 252, 240)):
    def f(d):
        R(d, 22, 12, 27, 23, GLAS_D); R(d, 22, 15, 24, 20, (0, 0, 0, 0)); trapez(d, 7, 29, 8, 8, farben, 1)
        for x in (11, 15, 19):
            d.line((x, 12, x, 26), fill=dunkler(farben[-1]))
        E(d, 6, 2, 14, 10, schaum); E(d, 12, 2, 24, 10, schaum); R(d, 8, 7, 23, 10, schaum)
    return f


def suppe(c, einlage=(), schale=PLATE, dampft=True):
    def f(d):
        E(d, 3, 11, 28, 24, dunkler(schale, 0.85)); d.pieslice((3, 6, 28, 30), 0, 180, fill=schale); E(d, 4, 12, 27, 23, schale); E(d, 6, 13, 25, 22, c)
        for x, y, q, r in einlage:
            kleckse(d, [(x, y)], q, r)
        if dampft:
            dampf(d, (11, 17, 22))
    return f


def sandwich(*lagen, brot=(222, 164, 92)):
    """Halbiertes Sandwich, Schnittfläche nach vorn: Lagen von oben nach unten."""
    def f(d):
        d.polygon([(3, 9), (20, 4), (29, 8), (12, 13)], fill=heller(brot, 0.25)); d.polygon([(3, 9), (12, 13), (12, 16), (3, 12)], fill=brot); d.polygon([(12, 13), (29, 8), (29, 11), (12, 16)], fill=brot)
        y = 16
        for c, h in lagen:
            d.polygon([(3, y - 4), (12, y), (12, y + h), (3, y - 4 + h)], fill=dunkler(c, 0.85)); d.polygon([(12, y), (29, y - 5), (29, y - 5 + h), (12, y + h)], fill=c); y += h
        d.polygon([(3, y - 4), (12, y), (12, y + 4), (3, y)], fill=dunkler(brot)); d.polygon([(12, y), (29, y - 5), (29, y - 1), (12, y + 4)], fill=dunkler(brot, 0.9))
    return f


def broetchen(*lagen):
    def f(d):
        E(d, 3, 5, 28, 19, BREAD); kleckse(d, [(10, 9), (16, 7), (21, 9)], CREAM, 0); y = 14
        for c, h, a in lagen:
            R(d, 3 - a, y, 28 + a, y + h - 1, c); y += h
        E(d, 4, y - 4, 27, y + 7, BREAD_D); R(d, 4, y, 27, y + 2, BREAD_D)
    return f


def burger(*lagen, fahne=None, messer=False):
    def f(d):
        E(d, 5, 4, 26, 19, BREAD); R(d, 5, 12, 26, 14, BREAD); kleckse(d, [(11, 8), (16, 6), (20, 9)], CREAM, 0); y = 15
        for c, h, a in lagen:
            R(d, 5 - a, y, 26 + a, y + h - 1, c); y += h
        R(d, 5, y, 26, min(29, y + 4), BREAD_D)
        if fahne:
            R(d, 16, 0, 16, 6, WOOD_D); d.polygon([(17, 0), (24, 2), (17, 4)], fill=fahne)
        if messer:
            R(d, 15, 0, 17, 4, WOOD_D); R(d, 15, 5, 17, 13, STAHL); d.line((15, 5, 15, 13), fill=SHINE)
    return f


def kugeln(*c, stiel_=BREAD):
    def f(d):
        d.polygon([(9, 15), (22, 15), (16, 30), (15, 30)], fill=stiel_); d.line((11, 17, 17, 27), fill=BREAD_D); d.line((20, 17, 14, 27), fill=BREAD_D)
        for (x0, y0, x1, y1), q in zip(((7, 5, 24, 18), (9, 0, 22, 11)), c):
            E(d, x0, y0, x1, y1, q); E(d, x0 + 3, y0 + 2, x0 + 6, y0 + 5, heller(q))
    return f


def eisglas(c, deko=None):
    """Klotz aus Eis, von innen ausgehöhlt."""
    def f(d):
        d.polygon([(6, 7), (25, 7), (23, 29), (8, 29)], fill=(186, 222, 240)); d.polygon([(9, 9), (22, 9), (20, 24), (11, 24)], fill=c); E(d, 9, 7, 22, 11, heller(c, 0.3))
        d.line((8, 9, 10, 27), fill=SHINE); d.line((23, 12, 22, 22), fill=(220, 242, 252)); d.line((12, 27, 19, 26), fill=SHINE)
        if deko == "stern":
            for x, y in ((25, 4), (5, 3)):
                R(d, x, y - 2, x, y + 2, SHINE); R(d, x - 2, y, x + 2, y, SHINE)
        elif deko == "zapfen":
            d.polygon([(17, 1), (21, 1), (15, 16)], fill=(226, 246, 255))
        elif deko == "dampf":
            dampf(d, (13, 18), 6)
        elif deko == "blatt":
            E(d, 17, 2, 23, 7, GREEN); E(d, 14, 3, 18, 7, GREEN_D)
    return f


def cocktail(farben, deko):
    def f(d):
        trapez(d, 8, 19, 9, 5, farben, 2); stiel(d, 20, 28, 6)
        if deko == "rauch":
            for x, y, r in ((9, 5, 2), (15, 3, 3), (22, 5, 2)):
                E(d, x - r, y - r, x + r, y + r, (222, 226, 224))
        elif deko == "blatt":
            E(d, 9, 3, 16, 8, GREEN); E(d, 16, 2, 22, 8, GREEN_D); d.line((12, 2, 9, 0), fill=GREEN_D); d.line((19, 2, 22, 0), fill=GREEN_D)
        elif deko == "palme":
            R(d, 20, 1, 20, 12, WOOD_D); d.arc((13, 0, 21, 8), 180, 330, fill=GREEN, width=2); d.arc((19, 0, 28, 8), 210, 360, fill=GREEN_D, width=2)
        elif deko == "binde":
            for y in (11, 14, 17):
                d.line((8, y, 23, y - 2), fill=CREAM)
        elif deko == "halm":
            halm(d, 18, 0, 10); E(d, 9, 5, 14, 9, RED)
        elif deko == "bohnen":
            E(d, 10, 6, 14, 9, SCHOKO); E(d, 16, 6, 20, 9, SCHOKO)
    return f


def spiess(stuecke):
    def f(d):
        teller(d); d.line((3, 27, 29, 5), fill=WOOD_D, width=2)
        for i, c in enumerate(stuecke):
            x, y = 6 + i * 4, 21 - i * 3.4
            E(d, x - 1, y - 1, x + 6, y + 5, dunkler(c)); E(d, x - 1, y - 2, x + 5, y + 3, c)
    return f


def curry(c, einlage):
    def f(d):
        d.pieslice((2, 5, 29, 30), 0, 180, fill=(150, 88, 54)); E(d, 2, 12, 29, 23, (112, 64, 40)); E(d, 4, 13, 27, 22, c); E(d, 4, 12, 14, 20, SHINE); kleckse(d, [(7, 14), (10, 16)], PLATE_D, 0); kleckse(d, einlage, GREEN); d.line((21, 12, 25, 8), fill=RED, width=2); dampf(d, (12, 18), 9)
    return f


def auf_teller(f0):
    def f(d):
        teller(d); f0(d)
    return f


def stueck(oben, seite, tupfer=None, schichten=()):
    """Tortenstück."""
    def f(d):
        teller(d); d.polygon([(6, 14), (23, 7), (26, 12), (26, 21), (9, 26), (6, 23)], fill=seite); d.polygon([(6, 14), (23, 7), (26, 12), (9, 18)], fill=oben)
        for i, c in enumerate(schichten):
            d.line((9, 21 + i * 2, 26, 15 + i * 2), fill=c)
        if tupfer:
            E(d, 15, 7, 19, 11, tupfer)
    return f


SENF, LACHS, FISCH_, SALAT, KAESE_D = (226, 178, 56), (244, 146, 110), (236, 232, 222), (126, 186, 82), (222, 170, 60)
B.update({
    # Maschinen
    "burger": burger((SALAT, 2, 1), (MEAT_D, 4, 0), (CHEESE, 2, 0), (RED, 1, 0)),
    "pulled": burger((SENF, 1, 0), (MEAT, 3, 1), ((176, 100, 62), 3, 2), ((196, 140, 210), 1, 0)),
    "steakburger": burger((SALAT, 1, 1), (MEAT_D, 6, 1), (CREAM, 1, 0), messer=True),
    "burger-edel": burger((SALAT, 2, 1), (MEAT_D, 4, 0), (CREAM, 2, 1), fahne=GOLD),
    "krug-dunkel": krug([(96, 54, 34), (62, 34, 24)], (238, 214, 178)),
    "krug-bier": krug([(246, 196, 70), (232, 160, 40)]),
    "sandwich-schinken": sandwich(((226, 110, 100), 3), ((244, 200, 190), 1), (RED, 2)),
    "sandwich-steak": sandwich((SALAT, 1), (MEAT_D, 2), ((214, 96, 88), 2), ((130, 60, 100), 1)),
    "sandwich-huhn": sandwich((SALAT, 2), ((240, 214, 170), 3), (CREAM, 1)),
    "sandwich-ei": sandwich((SHINE, 2), ((250, 200, 60), 2), (SALAT, 1), (SHINE, 1)),
    "sandwich-fisch": sandwich((SALAT, 1), ((218, 156, 76), 1), (FISCH_, 3), (SHINE, 1)),
    "sandwich-kaese": sandwich((CHEESE, 3), (SALAT, 1), (KAESE_D, 1)),
    "tasse-kaffee": tasse((84, 50, 34)), "tasse-tee": tasse((206, 110, 46), untertasse=(214, 232, 240)),
    "becher-kakao": blech((196, 90, 60), SCHOKO, (252, 248, 236)), "becher-grog": blech(STAHL, (190, 120, 50)), "becher-bruehe": blech((92, 140, 170), (236, 200, 100)),
    # Gläser
    "glas-ingwer": long_([(250, 232, 150), (240, 206, 90)], halm=True, scheibe=ZITRONE), "glas-rosa": alt["g-rosa"], "glas-milch": alt["g-weiss"], "glas-orange": alt["g-orange"], "glas-sekt": alt["g-sekt"], "glas-whisky": alt["g-tumbler"],
    "glas-lassi": long_([(255, 206, 90), (252, 176, 60)], halm=True, blatt=True),
    "cocktail-gold": cocktail([(255, 232, 130), GOLD, (214, 160, 40)], "rauch"), "cocktail-gruen": cocktail([(170, 214, 96), (70, 140, 60)], "blatt"), "cocktail-braun": cocktail([(238, 214, 178), (140, 90, 60), (86, 52, 36)], "bohnen"),
    "cocktail-weiss": cocktail([(252, 250, 244), (232, 230, 226)], "binde"), "cocktail-tuerkis": cocktail([(150, 236, 220), (63, 193, 176)], "palme"), "cocktail-rot": cocktail([(236, 100, 110), (176, 38, 60)], "halm"),
    "eisglas-gruen": eisglas((96, 226, 170), "stern"), "eisglas-blau": eisglas((90, 170, 240), "zapfen"), "eisglas-rot": eisglas((206, 50, 60), "dampf"), "eisglas-weiss": eisglas((252, 250, 244)), "eisglas-klar": eisglas((206, 236, 246), "blatt"),
    # Suppen, Schalen
    "suppe-rot": suppe((214, 74, 48), ((11, 17, CREAM, 1), (19, 16, GREEN, 1), (16, 19, LACHS, 1))), "suppe-gruen": suppe((140, 176, 80), ((11, 17, (110, 146, 60), 1), (18, 18, LACHS, 1), (21, 15, (110, 146, 60), 1))),
    "eintopf": suppe((150, 90, 50), ((10, 17, (246, 206, 90), 2), (18, 15, ORANGE[0], 2), (20, 19, MEAT_D, 2), (14, 19, GREEN, 1)), STAHL_D),
    "schale-porridge": suppe((226, 206, 170), ((10, 16, (250, 226, 120), 2), (15, 18, (250, 226, 120), 2), (20, 16, SCHOKO, 1)), (176, 120, 66)), "schale-beeren": suppe((250, 248, 244), ((11, 16, (84, 80, 170), 2), (17, 18, (84, 80, 170), 2), (21, 15, RED, 1)), (92, 140, 170), False),
    "schale-milch": tasse((214, 170, 124), (252, 246, 232), (150, 190, 205), False),
    "curry-gruen": curry((130, 176, 70), [(17, 16), (22, 18), (18, 20)]), "curry-gelb": curry((240, 186, 60), [(17, 17), (23, 17)]),
    # Eis, Süßes
    "eis-blau": kugeln((92, 160, 232), (150, 200, 246)), "eis-schwarz": kugeln(KOHLE, (228, 178, 106)), "eis-fisch": kugeln((206, 214, 216), (232, 176, 150)),
    "kuchen-schwarz": stueck(KOHLE, SCHOKO, RED, (KOHLE, KOHLE)), "torte-gruen": stueck((130, 214, 160), (96, 180, 150), SHINE, ((130, 150, 226), (200, 240, 210))), "streusel": stueck((232, 196, 120), (120, 60, 110), None, ((222, 164, 92),)), "bananenbrot": stueck((176, 116, 56), (232, 196, 120), None, ((96, 58, 36),)),
    "spiess": spiess([MEAT, (222, 150, 70), MEAT_D, (222, 150, 70), MEAT]), "spiess-gemuese": spiess([CHEESE, GREEN, (250, 226, 120), GREEN, CHEESE]),
    "fischbroetchen": broetchen((SALAT, 2, 1), ((160, 180, 190), 3, 2), ((214, 190, 226), 1, 0)), "algenbroetchen": broetchen(((40, 100, 70), 3, 1), ((90, 160, 90), 2, 2), (CREAM, 1, 0)),
    "hummer": alt["e-hummer"], "austern": alt["e-auster"], "fruehstueck": alt["e-fruehstueck"], "suppe": alt["e-suppe"], "tonfisch-alt": alt["e-fisch"],
})
del B["suppe"], B["tonfisch-alt"]


def bild(f):
    B[f.__name__.replace("_", "-")] = f
    return f


@bild
def kartoffel(d):
    teller(d); E(d, 5, 11, 26, 26, (176, 116, 60)); E(d, 7, 11, 24, 22, (246, 214, 120)); E(d, 10, 10, 21, 18, SHINE); kraut(d, (13, 12), (17, 14), (19, 11)); kleckse(d, [(9, 19), (22, 18)], KAESE_D)


@bild
def kartoffel_speck(d):
    kartoffel(d); R(d, 11, 10, 13, 15, (206, 80, 70)); R(d, 16, 9, 18, 14, (206, 80, 70)); R(d, 12, 10, 12, 15, (246, 200, 190)); d.arc((14, 14, 22, 21), 0, 300, fill=(200, 130, 60), width=2)


@bild
def shot_schwarz(d):
    d.polygon([(8, 14), (21, 14), (23, 28), (6, 28)], fill=STAHL_D); R(d, 9, 16, 10, 26, STAHL); d.line((20, 15, 29, 5), fill=STAHL_D, width=2); R(d, 12, 10, 17, 14, STAHL); E(d, 26, 8, 30, 14, KOHLE); d.arc((2, 14, 10, 25), 90, 270, fill=STAHL_D, width=2); R(d, 11, 19, 18, 24, GOLD)


@bild
def brotkorb(d):
    for x, c in ((5, BREAD), (12, (150, 98, 54)), (18, BREAD)):
        d.pieslice((x, 4, x + 10, 24), 180, 360, fill=dunkler(c)); d.pieslice((x + 1, 6, x + 9, 24), 180, 360, fill=heller(c, 0.4))
    d.polygon([(2, 15), (29, 15), (25, 29), (6, 29)], fill=WOOD)
    for y in (18, 22, 26):
        d.line((4, y, 27, y), fill=WOOD_D)
    for x in range(6, 27, 4):
        d.line((x, 16, x, 28), fill=WOOD_D)


@bild
def waffel(d):
    teller(d)
    for i in range(8):
        a = i * math.pi / 4; x, y = 15.5 + 10 * math.cos(a), 17 + 7.5 * math.sin(a); E(d, x - 3, y - 2, x + 3, y + 3, (206, 140, 66))
    E(d, 6, 10, 25, 25, (226, 164, 84))
    for x in (10, 15, 20):
        d.line((x, 11, x, 23), fill=(190, 124, 56))
    for y in (14, 18, 22):
        d.line((7, y, 24, y), fill=(190, 124, 56))
    E(d, 12, 11, 20, 18, SHINE); kleckse(d, [(14, 12), (18, 14)], RED)


@bild
def brikett(d):
    d.polygon([(4, 14), (18, 7), (28, 11), (14, 19)], fill=KOHLE_H); d.polygon([(4, 14), (14, 19), (14, 28), (4, 23)], fill=KOHLE); d.polygon([(14, 19), (28, 11), (28, 20), (14, 28)], fill=(38, 34, 42)); E(d, 17, 17, 25, 24, (196, 40, 60)); E(d, 19, 18, 22, 21, (240, 100, 110)); d.line((8, 14, 18, 9), fill=(130, 124, 140))


@bild
def eclair_schwarz(d):
    teller(d); d.line((7, 21, 24, 14), fill=BREAD_D, width=9); d.line((7, 19, 24, 12), fill=KOHLE, width=6); d.line((8, 17, 22, 11), fill=KOHLE_H); E(d, 22, 13, 28, 20, (252, 240, 190)); kleckse(d, [(12, 17), (17, 14)], GOLD, 0)


@bild
def tuete_krokant(d):
    d.polygon([(7, 12), (24, 12), (21, 30), (10, 30)], fill=CREAM)
    for x in (10, 14, 18, 22):
        d.line((x, 13, 15.5 + (x - 15.5) * 0.7, 29), fill=RED)
    kleckse(d, [(9, 9), (14, 7), (19, 8), (23, 10), (12, 11), (17, 11)], KOHLE, 2); kleckse(d, [(9, 8), (14, 6), (19, 7)], KOHLE_H, 0)


@bild
def tuete_papier(d):
    P = (198, 156, 104)
    d.polygon([(8, 10), (24, 10), (26, 30), (6, 30)], fill=P); d.polygon([(20, 10), (24, 10), (26, 30), (21, 30)], fill=dunkler(P)); R(d, 7, 7, 25, 11, heller(P)); d.line((7, 11, 25, 11), fill=dunkler(P, 0.7))
    E(d, 10, 16, 18, 24, CREAM); d.arc((11, 17, 17, 23), 0, 360, fill=RED); dampf(d, (12, 18), 6)


@bild
def schoko_chili(d):
    d.polygon([(4, 9), (21, 5), (27, 24), (10, 28)], fill=SCHOKO)
    for i in (1, 2):
        d.line((4 + i * 2, 9 + i * 6, 21 + i * 2, 5 + i * 6), fill=(74, 42, 28))
    d.line((12, 7, 18, 26), fill=(74, 42, 28)); d.arc((12, 2, 30, 20), 20, 130, fill=RED, width=3); d.line((28, 12, 30, 8), fill=GREEN_D, width=2)


@bild
def zuckerkristall(d):
    d.line((16, 16, 16, 31), fill=WOOD, width=2)
    for p, c in (([(16, 1), (24, 7), (22, 19), (16, 22)], (198, 224, 240)), ([(16, 1), (8, 7), (10, 19), (16, 22)], (232, 246, 252)), ([(16, 1), (20, 9), (16, 20), (12, 9)], SHINE)):
        d.polygon(p, fill=c)
    d.line((22, 9, 20, 17), fill=(150, 190, 214))


@bild
def labskaus(d):
    teller(d); E(d, 6, 13, 25, 25, (196, 84, 96)); kleckse(d, [(10, 20), (20, 21), (16, 23)], (170, 60, 76)); E(d, 9, 10, 21, 19, SHINE); E(d, 13, 12, 18, 16, (250, 190, 40)); d.line((22, 14, 27, 18), fill=GREEN_D, width=3); d.line((23, 13, 27, 17), fill=GREEN)


@bild
def pannfisch(d):
    E(d, 1, 9, 25, 29, (60, 60, 64)); R(d, 24, 16, 31, 19, (60, 60, 64)); E(d, 3, 11, 23, 26, (90, 90, 96)); E(d, 4, 13, 13, 20, (232, 176, 90)); E(d, 12, 12, 21, 18, (222, 160, 76)); E(d, 9, 18, 19, 25, (232, 176, 90)); kleckse(d, [(8, 15), (16, 14), (13, 21)], SENF); kraut(d, (11, 17), (18, 20)); dampf(d, (9, 15), 8)


@bild
def matjes(d):
    teller(d)
    for y in (13, 18):
        d.polygon([(5, y + 3), (12, y), (25, y + 1), (22, y + 5), (10, y + 6)], fill=(150, 176, 190)); d.line((8, y + 3, 22, y + 3), fill=(226, 190, 190)); d.line((11, y + 1, 23, y + 2), fill=SHINE)
    for x, y in ((9, 12), (16, 15), (12, 20)):
        d.arc((x, y, x + 7, y + 5), 0, 360, fill=(240, 226, 246))


@bild
def bratkartoffeln(d):
    teller(d); kleckse(d, [(8, 17), (12, 21), (8, 22), (13, 16), (17, 23)], (226, 160, 60), 2); kleckse(d, [(8, 16), (12, 20), (13, 15)], (250, 206, 110), 1); E(d, 14, 11, 26, 20, SHINE); E(d, 18, 13, 23, 17, (250, 190, 40)); d.line((20, 23, 26, 20), fill=GREEN_D, width=2)


@bild
def garnelen(d):
    E(d, 2, 12, 29, 28, (70, 60, 60)); R(d, 0, 18, 3, 21, (70, 60, 60)); R(d, 28, 18, 31, 21, (70, 60, 60)); E(d, 4, 13, 27, 25, (226, 160, 60))
    for x, y in ((6, 14), (14, 13), (10, 18), (18, 18)):
        d.arc((x, y, x + 8, y + 7), 140, 30, fill=LACHS, width=3); d.point((x + 7, y + 4), fill=RED)
    kraut(d, (13, 17), (21, 16)); kleckse(d, [(17, 21), (9, 21)], RED, 0); dampf(d, (11, 18), 9)


@bild
def steinbutt(d):
    teller(d); d.polygon([(6, 16), (13, 11), (23, 13), (25, 19), (17, 23), (8, 21)], fill=FISCH_); d.line((9, 16, 22, 17), fill=(214, 200, 180)); d.line((12, 13, 13, 21), fill=(214, 200, 180)); d.line((18, 13, 18, 22), fill=(214, 200, 180)); d.arc((4, 12, 27, 27), 20, 160, fill=(206, 140, 50), width=2); kraut(d, (15, 14), (21, 15)); E(d, 7, 20, 12, 25, ZITRONE[0]); E(d, 8, 21, 11, 24, ZITRONE[1])


@bild
def risotto(d):
    teller(d); E(d, 6, 12, 25, 24, (250, 200, 60)); kleckse(d, [(10, 16), (14, 14), (19, 16), (12, 20), (17, 21), (21, 19)], (255, 230, 140), 1); E(d, 13, 14, 19, 20, (120, 150, 80)); d.line((16, 14, 16, 20), fill=GREEN_D); kleckse(d, [(9, 19), (22, 15)], (206, 60, 40), 0)


@bild
def sorbet(d):
    trapez(d, 14, 21, 9, 4, [GLAS], 1); stiel(d, 22, 28); E(d, 8, 5, 18, 16, (252, 240, 160)); E(d, 14, 6, 24, 16, (246, 226, 120)); E(d, 10, 6, 13, 9, SHINE); E(d, 17, 1, 22, 6, GREEN)


@bild
def raeucherfisch(d):
    R(d, 2, 21, 30, 26, (232, 232, 226)); d.line((4, 23, 26, 23), fill=PLATE_D); d.polygon([(3, 15), (10, 9), (22, 11), (29, 7), (28, 18), (21, 16), (10, 20)], fill=(190, 130, 56)); d.polygon([(6, 15), (11, 11), (21, 13), (12, 16)], fill=(232, 184, 90)); R(d, 7, 13, 8, 14, INK); d.line((14, 10, 15, 18), fill=(140, 90, 40)); d.line((18, 10, 19, 17), fill=(140, 90, 40)); dampf(d, (12, 19), 6)


@bild
def backfisch(d):
    teller(d); d.polygon([(2, 20), (8, 10), (22, 6), (30, 12), (26, 19), (12, 24)], fill=(206, 138, 56)); d.polygon([(5, 18), (10, 11), (21, 8), (27, 12), (13, 19)], fill=(238, 182, 90)); kleckse(d, [(11, 14), (17, 11), (22, 12), (15, 17)], (250, 214, 130), 0); E(d, 18, 19, 26, 26, SHINE); kraut(d, (21, 22), (23, 21))


@bild
def pommes(d):
    for i, x in enumerate(range(8, 24, 3)):
        R(d, x, 4 + (i * 5) % 7, x + 2, 18, (250, 210, 90)); R(d, x, 4 + (i * 5) % 7, x, 18, (226, 170, 50))
    d.polygon([(6, 13), (25, 13), (22, 30), (9, 30)], fill=(232, 232, 226)); d.arc((7, 9, 24, 18), 0, 180, fill=PLATE_D); d.line((10, 19, 21, 19), fill=(92, 140, 170)); d.line((11, 23, 20, 23), fill=(92, 140, 170))


@bild
def eisbecher(d):
    for i, y in enumerate((8, 12, 16, 20, 24)):
        a = 5 + i; R(d, 16 - a, y, 15 + a, y + 3, RED if i % 2 == 0 else SHINE)
    R(d, 10, 27, 21, 29, STAHL_D); E(d, 9, 3, 22, 11, SHINE); E(d, 13, 0, 18, 5, RED); d.point((15, 1), fill=SHINE); d.line((23, 1, 26, 0), fill=GOLD); d.line((8, 2, 5, 1), fill=GOLD)


@bild
def glas_rot(d):
    trapez(d, 11, 27, 9, 8, [(226, 74, 60), (160, 34, 40)], 4); R(d, 11, 17, 16, 22, (244, 140, 120)); d.arc((14, 5, 26, 16), 180, 40, fill=ORANGE[0], width=2); d.polygon([(20, 6), (23, 1), (25, 6)], fill=(250, 170, 40)); d.point((23, 4), fill=(255, 240, 160))


@bild
def kaviar(d):
    E(d, 3, 15, 28, 29, STAHL); E(d, 5, 16, 26, 26, (226, 240, 248)); E(d, 9, 12, 22, 22, STAHL_D); E(d, 10, 12, 21, 19, KOHLE); kleckse(d, [(13, 14), (16, 16), (19, 14), (15, 13)], (120, 116, 140), 0); d.line((19, 14, 29, 4), fill=(240, 230, 246), width=2); kleckse(d, [(7, 21), (24, 22), (15, 24)], SHINE)


@bild
def blini(d):
    teller(d)
    for x, y in ((5, 14), (15, 12), (11, 19)):
        E(d, x, y, x + 10, y + 6, (232, 184, 110)); E(d, x + 2, y - 1, x + 8, y + 3, SHINE); kleckse(d, [(x + 4, y), (x + 6, y + 1)], (170, 36, 86)); d.line((x + 5, y - 2, x + 7, y - 4), fill=GREEN)


@bild
def etagere(d):
    R(d, 15, 2, 16, 29, GOLD); E(d, 13, 0, 18, 4, GOLD)
    for y, a in ((27, 13), (18, 10), (10, 7)):
        E(d, 16 - a, y - 2, 15 + a, y + 2, PLATE_D); E(d, 16 - a, y - 3, 15 + a, y + 1, PLATE)
    kleckse(d, [(8, 23), (22, 23), (12, 24)], LACHS, 2); kleckse(d, [(10, 14), (21, 14)], SALAT, 2); kleckse(d, [(12, 7), (19, 7)], KOHLE, 1)


@bild
def glocke(d):
    d.pieslice((4, 6, 27, 34), 180, 360, fill=GOLD); d.arc((7, 9, 24, 31), 190, 260, fill=(255, 236, 160), width=2); R(d, 2, 20, 29, 23, (196, 150, 40)); E(d, 13, 2, 18, 7, GOLD); R(d, 6, 24, 25, 27, WOOD_D)


@bild
def menue_glocke(d):
    d.pieslice((4, 6, 27, 34), 180, 360, fill=STAHL); d.arc((7, 9, 24, 31), 190, 260, fill=SHINE, width=2); R(d, 1, 20, 30, 22, PLATE); R(d, 3, 23, 28, 24, PLATE_D); E(d, 13, 2, 18, 7, GOLD); kleckse(d, [(4, 4), (27, 5)], GOLD, 1)


@bild
def kaesebrett(d):
    R(d, 2, 21, 29, 26, WOOD_D); R(d, 2, 20, 29, 23, WOOD); d.polygon([(4, 20), (15, 20), (15, 11)], fill=CHEESE); kleckse(d, [(12, 17), (9, 19)], KAESE_D); E(d, 16, 12, 25, 21, (250, 244, 226)); d.polygon([(20, 12), (25, 16), (20, 17)], fill=(244, 226, 170)); kleckse(d, [(26, 18), (28, 19), (27, 15)], (120, 70, 150), 1)


@bild
def hummus(d):
    teller(d); E(d, 5, 11, 20, 23, (232, 206, 150)); d.arc((8, 13, 17, 21), 0, 300, fill=(206, 170, 110)); E(d, 11, 15, 14, 18, (206, 170, 40)); kleckse(d, [(8, 14), (16, 20), (9, 20)], RED, 0); d.polygon([(18, 10), (29, 13), (22, 24)], fill=BREAD); kleckse(d, [(22, 15), (24, 17), (22, 20)], BREAD_D, 0)


@bild
def lamm(d):
    teller(d); E(d, 6, 13, 21, 25, (120, 52, 34)); E(d, 8, 13, 19, 21, (160, 72, 44)); d.line((18, 15, 28, 6), fill=CREAM, width=3); E(d, 26, 3, 30, 8, CREAM); kleckse(d, [(10, 16), (14, 19), (12, 22)], (226, 90, 40), 0); kraut(d, (22, 21), (20, 23))


@bild
def tajine(d):
    d.polygon([(15, 2), (18, 2), (26, 19), (6, 19)], fill=(200, 98, 54)); d.polygon([(15, 2), (12, 19), (6, 19)], fill=(226, 130, 76)); E(d, 13, 0, 19, 5, (170, 76, 44)); E(d, 2, 17, 29, 29, (150, 66, 40)); E(d, 2, 16, 29, 25, (200, 98, 54)); E(d, 5, 17, 26, 23, (232, 170, 70)); kleckse(d, [(9, 20), (21, 20)], ORANGE[0], 1); d.polygon([(15, 6), (18, 6), (24, 18), (8, 18)], fill=(214, 112, 64)); kleckse(d, [(13, 14), (18, 14), (16, 10)], GOLD, 0)


@bild
def sauerbraten(d):
    teller(d)
    for x in (6, 11, 16):
        d.polygon([(x, 14), (x + 6, 11), (x + 8, 19), (x + 2, 23)], fill=MEAT_D); d.polygon([(x + 1, 15), (x + 6, 12), (x + 7, 18), (x + 2, 21)], fill=MEAT)
    E(d, 5, 19, 24, 26, (96, 46, 30)); kleckse(d, [(10, 22), (16, 23)], (60, 30, 24), 1); E(d, 21, 17, 27, 23, CREAM)


@bild
def tonfisch(d):
    teller(d); d.polygon([(3, 18), (9, 11), (20, 11), (28, 7), (28, 24), (20, 21), (9, 23)], fill=(206, 170, 130)); d.line((10, 12, 13, 17), fill=(140, 100, 70)); d.line((13, 17, 10, 22), fill=(140, 100, 70)); d.line((13, 17, 20, 16), fill=(140, 100, 70)); R(d, 7, 15, 8, 16, INK); d.line((22, 3, 14, 11), fill=WOOD_D, width=2); R(d, 19, 1, 26, 5, STAHL_D)


@bild
def datteln(d):
    teller(d); kleckse(d, [(9, 16), (14, 14), (10, 21)], (110, 56, 34), 3); kleckse(d, [(8, 15), (13, 13)], (160, 90, 60), 0); E(d, 16, 14, 25, 23, (110, 60, 110)); E(d, 18, 16, 24, 22, (232, 120, 130)); kleckse(d, [(20, 18), (22, 20)], CREAM, 0); E(d, 13, 20, 18, 25, SHINE)


@bild
def buffet(d):
    teller(d); E(d, 5, 13, 14, 22, (206, 138, 60)); E(d, 7, 14, 11, 18, (232, 176, 90)); E(d, 14, 15, 24, 24, SALAT); kleckse(d, [(17, 18), (21, 20)], RED, 1); E(d, 9, 6, 20, 16, MEAT); d.line((12, 8, 17, 13), fill=MEAT_D); E(d, 17, 7, 24, 14, (250, 210, 90)); d.line((16, 1, 16, 7), fill=WOOD_D); d.polygon([(17, 1), (22, 3), (17, 5)], fill=RED)


@bild
def ananas(d):
    for p in ([(16, 0), (13, 9), (19, 9)], [(9, 3), (12, 10), (17, 9)], [(23, 3), (20, 10), (15, 9)]):
        d.polygon(p, fill=GREEN)
    E(d, 7, 8, 24, 30, (240, 180, 50))
    for y in range(11, 29):
        for x in range(9, 23):
            if (x - 15.5) ** 2 / 56 + (y - 19) ** 2 / 90 < 1 and ((x + y) % 5 == 0 or (x - y) % 5 == 0):
                d.point((x, y), fill=(190, 130, 40))


@bild
def empanada(d):
    teller(d); d.pieslice((3, 6, 28, 32), 180, 360, fill=(214, 150, 70)); d.arc((5, 8, 26, 30), 200, 330, fill=(246, 200, 120), width=2)
    for x in range(4, 28, 4):
        E(d, x, 18, x + 4, 22, (190, 124, 56))


@bild
def riegel(d):
    d.polygon([(3, 16), (19, 5), (28, 13), (12, 25)], fill=(160, 104, 56)); d.polygon([(3, 16), (12, 25), (12, 29), (3, 20)], fill=(110, 68, 40)); d.polygon([(12, 25), (28, 13), (28, 17), (12, 29)], fill=(132, 84, 48)); kleckse(d, [(9, 16), (14, 13), (19, 10), (14, 19), (20, 15)], (238, 206, 140), 1); d.polygon([(19, 5), (28, 13), (28, 17), (31, 12), (22, 3)], fill=(90, 150, 200))


@bild
def lachs(d):
    d.polygon([(2, 20), (24, 12), (30, 17), (8, 27)], fill=WOOD); d.polygon([(2, 20), (8, 27), (8, 30), (2, 23)], fill=WOOD_D); d.polygon([(8, 27), (30, 17), (30, 20), (8, 30)], fill=WOOD_D); d.polygon([(6, 18), (21, 9), (27, 13), (12, 23)], fill=LACHS)
    for i in range(4):
        d.line((9 + i * 4, 17 - i * 2, 13 + i * 4, 21 - i * 2), fill=(255, 206, 184))
    kraut(d, (15, 14), (20, 13)); dampf(d, (12, 18), 7)


@bild
def braten(d):
    teller(d)
    for i in range(4):
        E(d, 5 + i * 4, 12 + i % 2, 13 + i * 4, 22, MEAT_D); E(d, 6 + i * 4, 13 + i % 2, 12 + i * 4, 20, (196, 100, 90))
    kleckse(d, [(9, 23), (13, 24), (11, 21), (16, 23)], (206, 30, 50), 1); d.line((22, 22, 26, 18), fill=GREEN_D, width=2)


@bild
def frikadelle(d):
    teller(d); E(d, 4, 10, 25, 25, (92, 50, 34)); E(d, 5, 9, 24, 21, (140, 82, 50)); kleckse(d, [(10, 13), (16, 12), (19, 16), (12, 17)], (176, 112, 70), 1); E(d, 20, 18, 27, 25, SENF)


@bild
def rippe(d):
    teller(d); d.line((5, 24, 27, 8), fill=CREAM, width=4); E(d, 24, 4, 30, 11, CREAM); E(d, 2, 20, 8, 27, CREAM); E(d, 7, 9, 23, 24, MEAT_D); E(d, 8, 9, 20, 20, (142, 70, 44)); d.line((11, 12, 16, 11), fill=(206, 130, 90)); kraut(d, (22, 22), (24, 20))


@bild
def wurzeln(d):
    teller(d); d.polygon([(5, 14), (18, 10), (9, 18)], fill=ORANGE[0]); d.polygon([(8, 21), (25, 15), (12, 24)], fill=CREAM); E(d, 15, 17, 23, 24, (140, 30, 80)); E(d, 17, 18, 21, 22, (186, 60, 120)); d.line((5, 14, 3, 10), fill=GREEN, width=2); kleckse(d, [(14, 13), (20, 13), (10, 19)], (190, 130, 70), 1)


@bild
def ahorn(d):
    E(d, 2, 16, 29, 30, (214, 236, 246)); E(d, 4, 15, 27, 26, SHINE); d.line((8, 21, 22, 18), fill=(206, 120, 30), width=3); d.line((9, 20, 20, 18), fill=(250, 190, 80)); d.line((22, 20, 27, 3), fill=WOOD, width=2); E(d, 20, 12, 27, 19, (222, 140, 40)); d.polygon([(8, 3), (10, 7), (14, 6), (12, 10), (13, 13), (8, 11), (3, 13), (4, 10), (2, 6), (6, 7)], fill=RED)


@bild
def poutine(d):
    d.polygon([(2, 14), (29, 14), (25, 29), (6, 29)], fill=(232, 232, 226))
    for i, x in enumerate(range(4, 25, 4)):
        d.line((x, 15, x + 4, 6 + i % 3 * 2), fill=(250, 210, 90), width=3)
    E(d, 6, 9, 24, 17, (140, 84, 44)); kleckse(d, [(9, 10), (15, 9), (20, 12), (13, 14)], (255, 250, 230), 2); R(d, 9, 20, 22, 24, RED)


@bild
def tagesteller(d):
    E(d, 1, 10, 30, 30, STAHL_D); E(d, 1, 9, 30, 28, STAHL); E(d, 4, 11, 27, 26, (206, 212, 216)); E(d, 6, 13, 15, 21, (250, 220, 120)); E(d, 14, 12, 25, 20, LACHS); d.line((16, 14, 23, 17), fill=(255, 206, 184)); kraut(d, (12, 22), (16, 23), (20, 22)); R(d, 14, 1, 16, 9, STAHL)


@bild
def zimtschnecke(d):
    teller(d); E(d, 5, 8, 26, 25, (196, 126, 62)); E(d, 5, 7, 26, 22, (232, 176, 100))
    d.arc((8, 9, 23, 20), 0, 320, fill=(140, 76, 40), width=2); d.arc((11, 11, 20, 18), 40, 360, fill=(140, 76, 40), width=2); E(d, 14, 13, 17, 16, (140, 76, 40)); kleckse(d, [(10, 9), (18, 8), (22, 13), (9, 15), (17, 19)], SHINE, 0)


@bild
def smorrebrod(d):
    d.polygon([(3, 18), (22, 11), (29, 19), (10, 27)], fill=(96, 60, 40)); d.polygon([(4, 16), (22, 9), (28, 17), (10, 24)], fill=SALAT); E(d, 7, 12, 15, 19, SHINE); E(d, 9, 13, 13, 17, (250, 190, 40))
    for x, y in ((14, 10), (18, 13), (13, 16), (20, 9)):
        d.arc((x, y, x + 6, y + 5), 140, 30, fill=LACHS, width=2)
    d.line((22, 8, 25, 4), fill=GREEN); d.line((23, 8, 28, 6), fill=GREEN)


@bild
def herzwaffel(d):
    teller(d)
    for x, y in ((6, 9), (15, 9), (10, 16)):
        E(d, x, y, x + 6, y + 6, (226, 164, 84)); E(d, x + 5, y, x + 11, y + 6, (226, 164, 84)); d.polygon([(x, y + 4), (x + 11, y + 4), (x + 5.5, y + 11)], fill=(226, 164, 84)); d.line((x + 2, y + 3, x + 9, y + 3), fill=(180, 116, 52)); d.line((x + 5, y + 2, x + 5, y + 9), fill=(180, 116, 52))
    R(d, 12, 11, 19, 15, (150, 90, 50)); R(d, 13, 12, 18, 13, (190, 130, 80))


@bild
def einladung(d):
    d.polygon([(3, 9), (25, 4), (29, 22), (7, 27)], fill=CREAM); d.line((8, 12, 22, 9), fill=INK); d.line((9, 16, 23, 13), fill=(120, 110, 90)); d.line((10, 19, 20, 17), fill=(120, 110, 90)); E(d, 19, 17, 26, 24, RED); E(d, 21, 19, 24, 22, (240, 120, 110)); E(d, 5, 20, 11, 25, (230, 206, 140))


@bild
def zettel(d):
    d.polygon([(7, 2), (25, 2), (25, 27), (22, 30), (19, 27), (16, 30), (13, 27), (10, 30), (7, 27)], fill=(252, 250, 242))
    for y, w in ((9, 9), (12, 7), (15, 10), (18, 6)):
        R(d, 9, y, 9 + w, y, (120, 116, 110)); R(d, 21, y, 23, y, (120, 116, 110))
    R(d, 9, 4, 22, 6, GOLD); d.line((14, 5, 15, 3), fill=INK); R(d, 16, 22, 23, 23, RED)


@bild
def haube(d):
    for x, y in ((4, 5), (11, 2), (18, 5), (8, 9), (15, 9)):
        E(d, x, y, x + 10, y + 11, SHINE)
    R(d, 8, 16, 23, 25, SHINE); R(d, 8, 22, 23, 25, (226, 230, 232))
    for x in (12, 16, 20):
        d.line((x, 12, x, 20), fill=(206, 212, 216))


def jacke(farbe, revers, knopf, lang=26):
    def f(d):
        d.polygon([(11, 4), (20, 4), (26, 8), (30, 20), (26, 22), (23, 15), (23, lang), (8, lang), (8, 15), (5, 22), (1, 20), (5, 8)], fill=farbe); d.polygon([(11, 4), (16, 16), (20, 4)], fill=revers); d.line((16, 16, 16, lang), fill=dunkler(farbe)); kleckse(d, [(18, 18), (18, 22)], knopf, 0); d.line((8, 15, 8, lang), fill=heller(farbe, 0.2))
    return f


B["sakko"] = jacke((122, 36, 56), SHINE, GOLD)
B["umhang"] = jacke((79, 134, 184), (226, 240, 248), SHINE, 29)

if __name__ == "__main__":
    OUT = Path(__file__).resolve().parent; nur = sys.argv[1:]
    for name, f in B.items():
        if nur and name not in nur:
            continue
        im = Image.new("RGBA", (32, 32), (0, 0, 0, 0)); f(ImageDraw.Draw(im))
        rand = im.split()[3].point(lambda v: 255 if v else 0).filter(ImageFilter.MaxFilter(3))
        out = Image.new("RGBA", im.size, (0, 0, 0, 0)); out.paste(INK, (0, 0), rand); out.alpha_composite(im)
        out.resize((64, 64), Image.NEAREST).quantize(64).save(OUT / f"{name}.png", optimize=True)
    print(len(B), "Bilder")
