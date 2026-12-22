"""Figuren und Dinge der Ibiza-Missionen „Buffet um sechs“, „Lange Hose Pflicht“, „Nur noch Bier“ (js/ibiza/missionen/essen/*), gezeichnet im
Stil der q-*.png: 64x64, Pixel in 2er-Schritten, dunkelgrüne Kontur (Baukasten aus art/kraemer.py). Keine Fotos, keine echten Personen.
Aufruf im Projektordner: python -B art/ibiza-welt/missionen/essen/essen.py
"""
import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parents[2]))
import kraemer as K  # noqa: E402
from kraemer import figure, icon, r, INK, SKIN  # noqa: E402

K.OUT = HIER
W, C, GOLD, RED, TEAL, GRN, HOLZ, HOLZ_D = (250, 250, 245), (244, 232, 200), (242, 201, 76), (200, 70, 55), (63, 193, 176), (91, 181, 90), (176, 130, 80), (138, 93, 54)
ROT = (236, 128, 104)  # Sonnenbrand
BIER, SCHAUM, GLAS = (240, 180, 50), (255, 250, 232), (200, 220, 228)


# ---------- Figuren ----------
def krug(d):  # Krug in der Hand
    r(d, 24, 14, 28, 20, BIER); r(d, 24, 12, 28, 14, SCHAUM); r(d, 29, 15, 30, 18, GLAS)


def brand(hut=None, muster=None):  # Engländer: roter Kopf, weiße Brillenspur, Bauch
    def f(d):
        r(d, 11, 7, 20, 14, ROT); r(d, 10, 7, 10, 12, ROT); r(d, 21, 7, 21, 12, ROT)
        r(d, 12, 9, 14, 10, SKIN); r(d, 17, 9, 19, 10, SKIN); r(d, 13, 9, 13, 10, INK); r(d, 18, 9, 18, 10, INK); r(d, 14, 12, 18, 13, (120, 40, 40)); r(d, 15, 12, 17, 12, W)
        r(d, 7, 21, 8, 24, ROT); r(d, 23, 21, 24, 24, ROT); r(d, 12, 26, 14, 27, ROT); r(d, 17, 26, 19, 27, ROT)
        if hut:
            hut(d)
        if muster:
            muster(d)
        krug(d)
    return f


def fischerhut(d):
    r(d, 11, 3, 20, 6, W); r(d, 9, 6, 22, 7, (206, 212, 220)); r(d, 11, 5, 20, 5, RED)


def kreuz(d):  # weißes Hemd mit rotem Streifen
    r(d, 15, 16, 16, 24, RED); r(d, 9, 19, 22, 20, RED)


def streifen(d):
    for x in (10, 13, 18, 21):
        r(d, x, 15, x, 24, W)


def koffer(d):
    r(d, 2, 19, 8, 26, (120, 70, 50)); r(d, 4, 17, 6, 18, INK); r(d, 2, 22, 8, 22, GOLD); r(d, 24, 14, 28, 18, W); r(d, 25, 15, 27, 15, TEAL)


def bauchladen(d):
    r(d, 5, 17, 26, 21, HOLZ); r(d, 6, 18, 25, 20, C)
    for x, c in ((7, GOLD), (11, INK), (15, TEAL), (19, INK), (23, GOLD)):
        r(d, x, 18, x + 1, 19, c)
    r(d, 12, 8, 14, 10, INK); r(d, 17, 8, 19, 10, INK); r(d, 15, 8, 16, 8, INK); r(d, 8, 4, 23, 5, (240, 212, 138)); r(d, 12, 2, 19, 4, (240, 212, 138))


def eimer(d):  # Putzkraft mit Wedel und Handschuhen
    r(d, 25, 8, 26, 22, HOLZ); r(d, 23, 4, 28, 9, (240, 130, 180)); r(d, 7, 22, 8, 24, GOLD); r(d, 23, 22, 24, 24, GOLD); r(d, 11, 17, 20, 23, W)


def fliege(d):  # Oberkellner: Fliege, Serviette über dem Arm, Nase hoch
    r(d, 13, 15, 18, 16, RED); r(d, 15, 15, 16, 16, (120, 30, 30)); r(d, 5, 18, 9, 26, W); r(d, 5, 21, 9, 21, (206, 212, 220)); r(d, 14, 11, 17, 11, INK); r(d, 11, 8, 14, 8, INK); r(d, 17, 8, 20, 8, INK)


def schleier(d):  # Bräutigam im Schleier (Junggesellenabschied)
    r(d, 8, 4, 10, 20, W); r(d, 21, 4, 23, 20, W); r(d, 10, 2, 21, 4, W); r(d, 13, 1, 18, 2, (240, 150, 180)); krug(d)


def pistole(d):  # Kind: kleiner Kopf voran, bunte Wasserpistole, Schwimmring
    r(d, 23, 15, 29, 17, GRN); r(d, 24, 17, 25, 20, GRN); r(d, 25, 12, 28, 14, (240, 130, 60)); r(d, 30, 15, 30, 15, (140, 210, 240)); r(d, 6, 20, 25, 23, GOLD)
    for x in (8, 14, 20):
        r(d, x, 20, x + 2, 23, RED)


def giesskanne(d):  # Gärtner: Strohhut, Ventilschlüssel
    r(d, 7, 5, 24, 6, (240, 212, 138)); r(d, 11, 2, 20, 5, (240, 212, 138)); r(d, 11, 4, 20, 4, GRN); r(d, 25, 13, 26, 25, (150, 156, 166)); r(d, 23, 12, 28, 13, (150, 156, 166)); r(d, 11, 18, 20, 24, (60, 110, 80))


def duschkopf(d):  # Frau vom Spa: weißer Kittel, Handtuch, Duschkopf wie ein Zepter
    r(d, 25, 8, 26, 24, (190, 196, 204)); r(d, 22, 5, 28, 8, (206, 212, 220)); r(d, 22, 9, 22, 10, (140, 210, 240)); r(d, 24, 10, 24, 11, (140, 210, 240)); r(d, 27, 9, 28, 11, (140, 210, 240)); r(d, 5, 17, 8, 25, TEAL); r(d, 5, 20, 8, 20, W)


# ---------- Nachtisch ----------
def flan(d):
    r(d, 6, 23, 25, 25, W); r(d, 9, 14, 22, 22, (246, 214, 120)); r(d, 8, 18, 23, 22, (246, 214, 120)); r(d, 10, 11, 21, 14, (170, 96, 40)); r(d, 9, 15, 10, 19, (170, 96, 40)); r(d, 19, 15, 20, 18, (170, 96, 40)); r(d, 12, 12, 14, 12, (214, 150, 90))


def torte(d):
    r(d, 6, 24, 25, 25, W); r(d, 8, 12, 23, 23, (250, 220, 226)); r(d, 8, 16, 23, 17, (200, 70, 80)); r(d, 8, 20, 23, 21, (200, 70, 80)); r(d, 8, 11, 23, 13, W); r(d, 14, 6, 18, 10, (214, 50, 60)); r(d, 16, 4, 17, 5, GRN)


def eis(d):
    r(d, 13, 20, 18, 22, (214, 160, 90)); r(d, 14, 23, 17, 26, (214, 160, 90)); r(d, 15, 27, 16, 28, (170, 110, 60)); r(d, 9, 12, 15, 19, (250, 240, 220)); r(d, 16, 12, 22, 19, (240, 150, 170)); r(d, 12, 6, 19, 12, (130, 80, 50)); r(d, 11, 18, 20, 20, (214, 160, 90))


def melone(d):
    r(d, 5, 22, 26, 24, (60, 140, 70)); r(d, 6, 20, 25, 21, (220, 240, 200)); r(d, 7, 15, 24, 19, (232, 80, 80)); r(d, 10, 11, 21, 15, (232, 80, 80)); r(d, 13, 8, 18, 11, (232, 80, 80))
    for x, y in ((11, 16), (15, 13), (19, 16), (15, 18)):
        r(d, x, y, x, y + 1, INK)


def pudding(d):
    r(d, 6, 24, 25, 25, W); r(d, 9, 15, 22, 23, (90, 200, 90)); r(d, 11, 11, 20, 15, (90, 200, 90)); r(d, 12, 12, 13, 18, (190, 245, 180)); r(d, 13, 7, 18, 10, W); r(d, 15, 5, 16, 6, RED)


# ---------- Dinge ----------
def kuehlbox(d):
    r(d, 5, 13, 26, 26, (63, 142, 245)); r(d, 4, 9, 27, 13, W); r(d, 11, 6, 20, 7, (206, 212, 220)); r(d, 7, 18, 24, 20, W); r(d, 13, 22, 18, 24, (30, 90, 170))


def glocke(d):
    r(d, 4, 25, 27, 27, HOLZ); r(d, 8, 21, 23, 24, GOLD); r(d, 9, 14, 22, 21, GOLD); r(d, 11, 9, 20, 14, GOLD); r(d, 11, 11, 12, 20, (255, 238, 170)); r(d, 14, 6, 17, 8, (224, 165, 43)); r(d, 25, 6, 27, 7, C); r(d, 26, 11, 29, 12, C)


def stuhl(d):
    r(d, 9, 5, 22, 7, HOLZ); r(d, 9, 5, 10, 27, HOLZ_D); r(d, 21, 5, 22, 27, HOLZ_D); r(d, 11, 10, 20, 12, HOLZ); r(d, 8, 17, 23, 20, RED)


def fass(d):
    r(d, 8, 5, 23, 27, HOLZ); r(d, 6, 9, 25, 23, HOLZ); r(d, 11, 5, 11, 27, HOLZ_D); r(d, 16, 5, 16, 27, HOLZ_D); r(d, 21, 5, 21, 27, HOLZ_D); r(d, 7, 8, 24, 9, (150, 156, 166)); r(d, 7, 22, 24, 23, (150, 156, 166)); r(d, 14, 14, 18, 18, GOLD)


def hahn(d):
    r(d, 13, 9, 18, 27, (206, 212, 220)); r(d, 9, 27, 22, 28, (150, 156, 166)); r(d, 8, 11, 13, 13, (206, 212, 220)); r(d, 8, 13, 9, 17, (150, 156, 166)); r(d, 14, 3, 17, 9, RED); r(d, 14, 3, 17, 4, W); r(d, 7, 19, 11, 25, BIER); r(d, 7, 18, 11, 19, SCHAUM); r(d, 15, 12, 16, 20, W)


def bier(d):
    r(d, 8, 11, 20, 26, BIER); r(d, 7, 7, 21, 11, SCHAUM); r(d, 9, 5, 14, 7, SCHAUM); r(d, 21, 13, 25, 15, GLAS); r(d, 24, 15, 25, 21, GLAS); r(d, 21, 21, 25, 22, GLAS); r(d, 10, 13, 11, 23, (255, 220, 130)); r(d, 16, 14, 17, 24, (214, 150, 30))


def bohle(d):  # leerer Abstelltisch: hier lockt ein Krug
    r(d, 5, 12, 26, 16, HOLZ); r(d, 5, 16, 26, 17, HOLZ_D); r(d, 14, 18, 17, 26, HOLZ_D); r(d, 10, 26, 21, 27, HOLZ_D)


def schirm(d):
    r(d, 4, 6, 27, 22, (30, 30, 36)); r(d, 6, 8, 25, 20, (58, 150, 78)); r(d, 15, 8, 16, 20, W); r(d, 12, 12, 19, 16, (58, 150, 78)); r(d, 12, 11, 19, 11, W); r(d, 12, 17, 19, 17, W); r(d, 12, 11, 12, 17, W); r(d, 19, 11, 19, 17, W); r(d, 13, 24, 18, 26, (30, 30, 36))


def hose(farbe, dunkel, kurz=False, muster=None):
    def f(d):
        u = 15 if kurz else 27
        r(d, 9, 4, 22, 7, dunkel); r(d, 9, 7, 22, 12, farbe); r(d, 9, 12, 14, u, farbe); r(d, 17, 12, 22, u, farbe); r(d, 14, 5, 17, 6, GOLD); r(d, 11, 8, 11, u - 1, dunkel); r(d, 20, 8, 20, u - 1, dunkel)
        if muster:
            for i, (x, y) in enumerate(((10, 10), (19, 9), (13, 14), (18, 18), (10, 20), (21, 23), (13, 25))):
                if y < u:
                    r(d, x, y, x + 1, y + 1, muster[i % len(muster)])
    return f


def beine_kurz(d):  # was die Kellner sehen: Bermuda, Knie, Tennissocken in Sandalen
    r(d, 8, 4, 23, 7, (212, 120, 50)); r(d, 8, 7, 23, 11, (242, 153, 74)); r(d, 8, 11, 14, 14, (242, 153, 74)); r(d, 17, 11, 23, 14, (242, 153, 74)); r(d, 10, 9, 11, 10, W); r(d, 19, 8, 20, 9, TEAL); r(d, 12, 12, 13, 13, GOLD)
    for x in (9, 18):
        r(d, x, 15, x + 4, 23, SKIN); r(d, x + 1, 17, x + 3, 18, (236, 150, 130)); r(d, x, 20, x, 20, (150, 100, 70)); r(d, x + 3, 21, x + 3, 21, (150, 100, 70)); r(d, x, 23, x + 4, 26, W); r(d, x, 24, x + 4, 24, RED); r(d, x - 1, 27, x + 5, 28, HOLZ_D)


def beine_lang(d):
    r(d, 8, 4, 23, 11, (44, 48, 60)); r(d, 8, 11, 14, 26, (44, 48, 60)); r(d, 17, 11, 23, 26, (44, 48, 60)); r(d, 11, 8, 11, 26, (78, 84, 100)); r(d, 20, 8, 20, 26, (78, 84, 100)); r(d, 14, 4, 17, 5, GOLD); r(d, 7, 26, 14, 28, (90, 50, 30)); r(d, 17, 26, 24, 28, (90, 50, 30))


def tuch(d):  # Tischdecke
    r(d, 6, 7, 25, 24, W); r(d, 6, 24, 9, 27, W); r(d, 13, 24, 17, 28, W); r(d, 21, 24, 25, 26, W); r(d, 6, 11, 25, 12, RED); r(d, 6, 18, 25, 19, RED); r(d, 11, 7, 12, 24, RED); r(d, 19, 7, 20, 24, RED)


def speisekarte(d):
    r(d, 5, 5, 15, 26, (120, 30, 40)); r(d, 16, 5, 26, 26, (150, 44, 52)); r(d, 7, 7, 14, 24, C); r(d, 17, 7, 24, 24, C)
    for y in (10, 13, 16, 19):
        r(d, 8, y, 13, y, (150, 140, 120)); r(d, 18, y, 23, y, (150, 140, 120))


def handtasche(d):
    r(d, 6, 13, 25, 26, (150, 60, 90)); r(d, 6, 13, 25, 16, (190, 90, 120)); r(d, 14, 15, 17, 18, GOLD); r(d, 10, 6, 11, 13, (110, 40, 64)); r(d, 20, 6, 21, 13, (110, 40, 64)); r(d, 11, 5, 20, 6, (110, 40, 64))


def zimmerkarte(d):
    r(d, 5, 10, 26, 23, C); r(d, 5, 13, 26, 15, INK); r(d, 8, 18, 15, 20, TEAL); r(d, 20, 18, 23, 21, GOLD)


def waeschewagen(d):
    r(d, 4, 10, 24, 23, (232, 236, 240)); r(d, 4, 10, 24, 11, (150, 156, 166)); r(d, 24, 5, 26, 23, (150, 156, 166)); r(d, 24, 5, 29, 6, (150, 156, 166)); r(d, 6, 25, 8, 28, INK); r(d, 20, 25, 22, 28, INK)
    r(d, 5, 5, 11, 10, (63, 142, 245)); r(d, 12, 6, 17, 10, W); r(d, 18, 4, 23, 10, (240, 150, 180)); r(d, 6, 14, 22, 14, (206, 212, 220)); r(d, 6, 18, 22, 18, (206, 212, 220))


def telefon(d):
    r(d, 7, 14, 24, 25, C); r(d, 4, 7, 27, 12, RED); r(d, 4, 7, 9, 15, RED); r(d, 22, 7, 27, 15, RED); r(d, 11, 16, 20, 23, (214, 206, 190))
    for x in (12, 15, 18):
        for y in (17, 20):
            r(d, x, y, x + 1, y + 1, INK)


def sprenger(d):
    r(d, 13, 17, 18, 27, (90, 98, 108)); r(d, 10, 14, 21, 17, GRN); r(d, 5, 9, 7, 10, (140, 210, 240)); r(d, 9, 5, 11, 7, (140, 210, 240)); r(d, 20, 5, 22, 7, (140, 210, 240)); r(d, 24, 9, 26, 10, (140, 210, 240)); r(d, 15, 3, 16, 6, (140, 210, 240)); r(d, 10, 27, 21, 28, (60, 66, 76))


def foen(d):  # Händetrockner
    r(d, 7, 6, 24, 20, W); r(d, 7, 6, 24, 8, (206, 212, 220)); r(d, 11, 11, 20, 14, (150, 156, 166)); r(d, 12, 20, 19, 22, (90, 98, 108)); r(d, 10, 25, 12, 28, GOLD); r(d, 15, 25, 17, 28, GOLD); r(d, 20, 25, 22, 28, GOLD)


def sonnenschirm(d):
    r(d, 15, 13, 16, 28, HOLZ); r(d, 3, 11, 28, 13, W); r(d, 6, 8, 25, 11, W); r(d, 10, 5, 21, 8, W); r(d, 14, 3, 17, 5, W)
    r(d, 9, 9, 12, 13, TEAL); r(d, 19, 9, 22, 13, TEAL); r(d, 12, 6, 14, 9, TEAL); r(d, 17, 6, 19, 9, TEAL); r(d, 3, 13, 5, 13, TEAL); r(d, 26, 13, 28, 13, TEAL)


def wasserwagen(d):  # Straßenreinigung von der Seite, Bürsten vorn
    r(d, 2, 9, 20, 21, (240, 140, 50)); r(d, 2, 9, 20, 11, (255, 180, 90)); r(d, 21, 12, 28, 21, W); r(d, 23, 13, 27, 17, (140, 210, 240)); r(d, 5, 13, 17, 18, W); r(d, 7, 14, 15, 17, (63, 142, 245))
    r(d, 4, 21, 9, 26, INK); r(d, 6, 23, 7, 24, C); r(d, 20, 21, 25, 26, INK); r(d, 22, 23, 23, 24, C); r(d, 26, 24, 30, 27, (63, 142, 245)); r(d, 11, 5, 14, 8, GOLD)


def schild(d):
    r(d, 6, 4, 25, 20, (120, 30, 40)); r(d, 8, 6, 23, 18, C); r(d, 11, 8, 14, 16, INK); r(d, 16, 8, 19, 16, INK); r(d, 11, 8, 19, 9, INK); r(d, 15, 21, 16, 28, HOLZ_D); r(d, 11, 28, 20, 29, HOLZ_D)


if __name__ == "__main__":
    H = (120, 78, 46)
    figure("englaender", W, (214, 218, 224), (224, 180, 90), legs=(63, 142, 245), shoes=(230, 230, 230), hair_style="short", extra=brand(muster=kreuz))
    figure("englaender-2", (63, 142, 245), (44, 110, 200), W, legs=(200, 70, 55), shoes=(230, 230, 230), hair_style="bald", extra=brand(hut=fischerhut, muster=streifen))
    figure("englaender-3", ROT, (212, 104, 84), (180, 90, 50), legs=(91, 181, 90), shoes=(230, 230, 230), hair_style="short", extra=brand())
    figure("braeutigam", (240, 150, 180), (210, 110, 145), (110, 70, 40), legs=(240, 240, 244), hair_style="short", extra=schleier)
    figure("rentner", (214, 200, 150), (184, 168, 118), (214, 214, 220), legs=(150, 136, 110), shoes=(120, 100, 80), hair_style="cap", glasses=True, extra=koffer)
    figure("kind", (63, 193, 176), (40, 150, 136), (240, 200, 90), legs=(240, 130, 60), shoes=(240, 130, 60), hair_style="cap", extra=pistole)
    figure("gaertner", (91, 150, 90), (66, 120, 66), (110, 90, 60), legs=(90, 80, 60), shoes=(70, 50, 36), hair_style="short", extra=giesskanne)
    figure("spadame", W, (206, 212, 220), (60, 44, 40), legs=W, shoes=TEAL, hair_style="tail", extra=duschkopf, collar=TEAL)
    figure("verkaeufer", (242, 153, 74), (212, 120, 50), (50, 36, 30), legs=(230, 220, 200), hair_style="short", extra=bauchladen)
    figure("putzkraft", (110, 180, 200), (84, 150, 170), (90, 50, 36), legs=(84, 150, 170), shoes=W, hair_style="tail", extra=eimer)
    figure("oberkellner", (70, 24, 34), (50, 14, 24), (30, 26, 26), legs=(26, 26, 32), hair_style="side", extra=fliege, smile=False)
    for n, f in [("flan", flan), ("torte", torte), ("eis", eis), ("melone", melone), ("pudding", pudding), ("kuehlbox", kuehlbox), ("glocke", glocke), ("stuhl", stuhl), ("fass", fass), ("hahn", hahn), ("bier", bier),
                 ("bohle", bohle), ("schirm", schirm), ("hose", hose((44, 48, 60), (28, 30, 40))), ("bermuda", hose((242, 153, 74), (212, 120, 50), True, (W, TEAL, GOLD))), ("leggings", hose((240, 80, 150), (200, 50, 120), False, ((255, 200, 60),))),
                 ("badehose", hose(TEAL, (40, 150, 136), True, (W,))), ("schlafanzug", hose((170, 200, 236), (130, 160, 206), False, (W, GOLD))), ("beine-kurz", beine_kurz), ("beine-lang", beine_lang), ("tuch", tuch), ("speisekarte", speisekarte), ("handtasche", handtasche),
                 ("zimmerkarte", zimmerkarte), ("waeschewagen", waeschewagen), ("telefon", telefon), ("sprenger", sprenger), ("foen", foen), ("schild", schild), ("sonnenschirm", sonnenschirm), ("wasserwagen", wasserwagen)]:
        icon(n, f)
