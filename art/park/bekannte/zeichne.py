"""Park-Welt, Paket „bekannte“: Stefan, die Rubberts, Jörg, Jana, Finn und Moshes VIP-Käufer im Februar, dazu die Dinge der Tasche.
Bausteine aus art/kraemer.py und art/ibiza-welt/familie/zeichne.py (figur: Haltungen, ding: Taschenbild). Aufruf im Projektordner: python -B art/park/bekannte/zeichne.py
Echte Gesichter (Rüthers, Maita, Moshe) kommen nur aus sprites/*.png und werden hier nie gezeichnet.
"""
import importlib.util
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("familie", HERE.parent.parent / "ibiza-welt" / "familie" / "zeichne.py")
F = importlib.util.module_from_spec(spec)
spec.loader.exec_module(F)
K, r, figur, ding = F.K, F.r, F.figur, F.ding
K.OUT = HERE
SKIN, INK, WEISS, GOLD, ROT = K.SKIN, K.INK, F.WEISS, F.GOLD, F.ROT
LEER, GRAU, STAHL, HOLZ, BLAU, TEAL = (0, 0, 0, 0), (150, 158, 168), (190, 196, 204), (138, 93, 54), (63, 142, 245), (63, 193, 176)


def karte(d, band=ROT, feld=GOLD):  # Ausweis am Band vor dem Bauch
    r(d, 12, 15, 12, 18, band); r(d, 19, 15, 19, 18, band); r(d, 13, 19, 18, 19, band); r(d, 13, 20, 18, 23, WEISS); r(d, 13, 20, 18, 20, feld)


def muetze(farbe, dunkel, bommel=WEISS):
    def male(d):
        r(d, 10, 2, 21, 6, farbe); r(d, 9, 6, 22, 7, dunkel); r(d, 14, 0, 17, 2, bommel)
    return male


def mit(*teile):
    return lambda d: [t(d) for t in teile]


# ---------- Stefan: Stirnband auch im Schnee, Trainingsjacke, Jahreskarte ----------
def stirnband(d):
    r(d, 10, 6, 21, 6, ROT); r(d, 9, 17, 9, 24, WEISS); r(d, 22, 17, 22, 24, WEISS); r(d, 13, 12, 18, 13, WEISS); r(d, 13, 13, 18, 13, (206, 212, 220))


def buegel(d):  # drückt den Schoßbügel einer Bahn: beide Arme vor, Rohr quer, Polster in der Mitte
    r(d, 7, 16, 8, 24, LEER); r(d, 23, 16, 24, 24, LEER); r(d, 6, 14, 8, 17, (242, 122, 34)); r(d, 23, 14, 25, 17, (242, 122, 34)); r(d, 5, 11, 7, 14, SKIN); r(d, 24, 11, 26, 14, SKIN)
    r(d, 2, 17, 4, 27, STAHL); r(d, 27, 17, 29, 27, STAHL); r(d, 2, 15, 29, 17, STAHL); r(d, 2, 15, 29, 15, WEISS); r(d, 9, 14, 22, 18, (30, 30, 36)); r(d, 9, 14, 22, 14, (70, 76, 86))


def kaffee(d):
    r(d, 25, 15, 29, 21, WEISS); r(d, 25, 15, 29, 16, (90, 58, 30)); r(d, 26, 11, 26, 13, (220, 226, 232)); r(d, 28, 10, 28, 12, (220, 226, 232))


# ---------- Rubberts: Thermoskanne, Stullen, Sitzkissen ----------
def schnauzbart(d):
    r(d, 12, 11, 19, 12, GRAU); r(d, 14, 13, 17, 13, (150, 60, 50))


def thermos(d):
    r(d, 25, 14, 28, 23, (60, 110, 80)); r(d, 25, 14, 28, 15, STAHL); r(d, 25, 11, 28, 13, (210, 216, 222))


def stulle(d):
    r(d, 10, 19, 21, 23, (236, 196, 130)); r(d, 10, 21, 21, 21, (236, 150, 130)); r(d, 9, 23, 22, 24, STAHL)


def locken(d):
    for x in (9, 12, 15, 18, 21):
        r(d, x, 2, x + 2, 5, (226, 200, 140))
    r(d, 9, 5, 10, 11, (226, 200, 140)); r(d, 21, 5, 22, 11, (226, 200, 140)); r(d, 14, 12, 17, 12, ROT)


def kissen(d):  # kariertes Sitzkissen unter dem Arm: Reserviert seit 1998
    r(d, 2, 16, 8, 22, ROT); r(d, 2, 18, 8, 18, WEISS); r(d, 4, 16, 4, 22, WEISS); r(d, 7, 16, 7, 22, WEISS)


# ---------- Krämers ----------
def schal(farbe, dunkel):
    def male(d):
        r(d, 11, 14, 20, 16, farbe); r(d, 17, 16, 19, 21, farbe); r(d, 17, 20, 19, 21, dunkel)
    return male


def zeigefinger(d):
    r(d, 4, 12, 5, 17, SKIN); r(d, 4, 10, 5, 11, SKIN)


def rechnung(d):
    r(d, 11, 17, 20, 24, (250, 250, 245)); r(d, 13, 19, 18, 19, INK); r(d, 13, 21, 18, 21, INK); r(d, 16, 23, 18, 23, ROT)


# ---------- Käufer: Ausweis am goldenen Band, auf dem etwas anderes steht als im Kopf des Trägers ----------
def vip(d):
    karte(d, GOLD, ROT)


def rucksack(d):
    r(d, 7, 16, 8, 23, (60, 110, 80)); r(d, 23, 16, 24, 23, (60, 110, 80)); vip(d)


def fernglas(d):
    vip(d); r(d, 24, 15, 28, 18, (30, 30, 36)); r(d, 25, 18, 27, 20, (60, 68, 82))


def block(d):
    vip(d); r(d, 24, 16, 29, 23, HOLZ); r(d, 25, 17, 28, 22, WEISS)


if __name__ == "__main__":
    S = dict(legs=(30, 30, 36), shoes=WEISS, hair_style="short")
    s = ((242, 122, 34), (204, 92, 20), (30, 26, 26))
    figur("stefan", *s, extra=mit(stirnband, karte), **S)
    figur("stefan-kaffee", *s, extra=mit(stirnband, karte, kaffee), **S)
    figur("stefan-sitzt", *s, sitzt=True, extra=mit(stirnband, kaffee), **S)
    figur("stefan-buegel", *s, sitzt=True, extra=mit(stirnband, buegel), **S)
    V = dict(legs=(70, 60, 50), shoes=(90, 60, 40), hair_style="bald", smile=False)
    v = ((60, 90, 120), (44, 68, 92), (214, 196, 150))
    figur("vater", *v, extra=mit(muetze((176, 59, 43), (140, 40, 30)), schnauzbart, karte, thermos), **V)
    figur("vater-sitzt", *v, sitzt=True, extra=mit(muetze((176, 59, 43), (140, 40, 30)), schnauzbart, stulle), **V)
    M = dict(legs=(80, 50, 80), shoes=(90, 60, 40), hair_style="short")
    m = ((150, 80, 130), (120, 60, 104), (226, 200, 140))
    figur("mutter", *m, extra=mit(locken, karte, kissen), **M)
    figur("mutter-sitzt", *m, sitzt=True, extra=mit(locken, stulle), **M)
    J = dict(legs=(60, 60, 70), shoes=(90, 60, 40), hair_style="side", glasses=True)
    j = ((176, 146, 100), (146, 118, 78), (120, 110, 100))
    figur("joerg", *j, extra=mit(schal((63, 142, 245), (40, 100, 190)), zeigefinger), **J)
    figur("joerg-sitzt", *j, sitzt=True, extra=mit(schal((63, 142, 245), (40, 100, 190)), rechnung), **J)
    A = dict(legs=(60, 68, 82), shoes=WEISS, hair_style="long")
    a = ((236, 130, 170), (200, 96, 136), (240, 214, 130))
    figur("jana", *a, extra=mit(muetze(WEISS, (220, 226, 232), (236, 130, 170)), K.phone_up), **A)
    figur("jana-sitzt", *a, sitzt=True, extra=mit(muetze(WEISS, (220, 226, 232), (236, 130, 170)), K.phone_up), **A)
    N = dict(legs=(50, 60, 90), shoes=WEISS, hair_style="cap", smile=False)
    n = ((60, 68, 82), (40, 46, 58), (30, 40, 60))
    figur("finn", *n, extra=K.phone_down, **N)
    figur("finn-sitzt", *n, sitzt=True, extra=K.phone_down, **N)

    P = [((90, 110, 70), (68, 84, 52), (120, 90, 60), "side", True, block), ((200, 90, 70), (160, 66, 50), (90, 50, 40), "long", False, vip), ((60, 110, 150), (44, 84, 118), GRAU, "bald", False, fernglas),
         ((230, 200, 90), (190, 160, 60), (60, 40, 30), "tail", False, rucksack), ((110, 80, 140), (84, 60, 110), (200, 200, 205), "short", True, vip), ((70, 150, 130), (50, 118, 100), (180, 90, 50), "long", True, fernglas),
         ((120, 120, 130), (92, 92, 102), (40, 34, 30), "short", False, rucksack), ((190, 130, 170), (150, 98, 134), (222, 216, 206), "side", True, block)]
    for i, (c, cd, h, st, br, x) in enumerate(P, 1):
        figur(f"kaeufer-{i}", c, cd, h, legs=(56, 60, 74), shoes=HOLZ, hair_style=st, glasses=br, extra=x)

    ding("schneekugel", (8, 5, 23, 20, (206, 232, 244)), (6, 8, 25, 17, (206, 232, 244)), (7, 16, 24, 20, WEISS), (15, 8, 16, 17, HOLZ), (12, 10, 19, 15, (47, 107, 79)), (13, 8, 18, 10, (47, 107, 79)), (9, 9, 9, 9, WEISS), (21, 11, 21, 11, WEISS), (11, 6, 12, 6, WEISS), (7, 21, 24, 26, ROT), (10, 23, 21, 24, GOLD))
    ding("fahrtfoto", (4, 7, 27, 25, WEISS), (6, 9, 25, 21, (60, 68, 82)), (8, 13, 12, 17, SKIN), (14, 12, 18, 16, SKIN), (20, 13, 23, 17, SKIN), (9, 16, 11, 17, INK), (15, 15, 17, 16, INK), (21, 16, 22, 17, INK), (6, 19, 25, 21, ROT), (20, 9, 25, 10, WEISS), (22, 11, 24, 11, WEISS))
    ding("kissen", (5, 9, 26, 24, ROT), (5, 12, 26, 13, WEISS), (5, 19, 26, 20, WEISS), (10, 9, 11, 24, WEISS), (19, 9, 20, 24, WEISS), (10, 12, 11, 13, (230, 190, 180)), (19, 19, 20, 20, (230, 190, 180)), (13, 14, 17, 18, (150, 40, 30)))
    ding("vip-paket", (5, 6, 26, 25, INK), (6, 7, 25, 24, (40, 34, 60)), (6, 7, 25, 9, GOLD), (6, 22, 25, 24, GOLD), (9, 12, 10, 16, GOLD), (11, 17, 12, 19, GOLD), (13, 12, 14, 16, GOLD), (16, 12, 17, 19, GOLD), (19, 12, 20, 19, GOLD), (21, 12, 23, 13, GOLD), (23, 14, 23, 15, GOLD), (21, 16, 23, 16, GOLD))
