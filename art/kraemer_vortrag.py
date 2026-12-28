"""Figuren und Gegenstände der Krämer-Mission „Jörgs Vortrag“ (js/quest/kraemer/vortrag.js), im Stil von art/kraemer.py:
64x64, Pixel in 2er-Schritten, dunkelgrüne Kontur. Aufruf im Projektordner: python art/kraemer_vortrag.py
Alle Figuren sind erfunden (Personal und Gäste im Saal), keine echte Person.
"""
from kraemer import figure, icon, r, tray, SKIN

GOLD, WHITE, INKY = (242, 201, 76), (250, 250, 245), (30, 42, 34)


def kette(d):      # Vorsitzender: Amtskette und Tischglocke
    r(d, 12, 17, 19, 17, GOLD); r(d, 15, 18, 16, 19, GOLD)
    r(d, 25, 17, 27, 20, GOLD); r(d, 26, 15, 26, 16, (90, 58, 30)); r(d, 24, 21, 28, 21, (224, 165, 43))


def schuerze(d):   # Wirtin: weiße Schürze, Platte mit Schnittchen
    r(d, 11, 17, 20, 24, WHITE); r(d, 13, 15, 18, 16, WHITE)
    tray(d)


def schluessel(d):  # Hausmeister: Schlüsselbund am Gürtel, Besen
    r(d, 9, 22, 22, 22, (60, 68, 78)); r(d, 18, 23, 19, 25, GOLD)
    r(d, 26, 4, 26, 24, (138, 93, 54)); r(d, 24, 24, 28, 27, (224, 165, 43))


def programm(d):   # Zuhörer: Programmzettel in der Hand
    r(d, 23, 17, 28, 23, WHITE); r(d, 24, 19, 27, 19, (160, 168, 176)); r(d, 24, 21, 26, 21, (160, 168, 176))


def i_weste(d):
    o, o_d, s = (244, 150, 40), (214, 120, 24), (226, 232, 236)
    r(d, 8, 5, 23, 27, o); r(d, 13, 5, 18, 10, (0, 0, 0, 0)); r(d, 15, 10, 16, 27, o_d)
    r(d, 8, 14, 23, 15, s); r(d, 8, 21, 23, 22, s)
    r(d, 17, 9, 22, 12, WHITE); r(d, 18, 10, 21, 10, INKY)   # Namensschild


def i_aktentasche(d):
    b, b_d = (138, 93, 54), (90, 58, 30)
    r(d, 4, 11, 27, 26, b); r(d, 4, 11, 27, 13, b_d); r(d, 4, 18, 27, 18, b_d)
    r(d, 11, 6, 20, 7, b_d); r(d, 11, 8, 12, 10, b_d); r(d, 19, 8, 20, 10, b_d)
    r(d, 14, 16, 17, 20, GOLD); r(d, 7, 22, 12, 23, WHITE)   # Schloss, Monogramm-Schild


def i_stick(d):
    r(d, 13, 4, 18, 10, (200, 206, 214)); r(d, 14, 6, 14, 7, (90, 98, 108)); r(d, 17, 6, 17, 7, (90, 98, 108))
    r(d, 11, 11, 20, 26, (63, 142, 245)); r(d, 11, 11, 20, 12, (120, 180, 250)); r(d, 13, 16, 18, 20, WHITE); r(d, 14, 18, 17, 18, INKY)
    r(d, 15, 23, 16, 24, (91, 181, 90))


def i_pult(d):
    w, w_d = (138, 93, 54), (90, 58, 30)
    r(d, 7, 10, 24, 13, w_d); r(d, 9, 14, 22, 27, w); r(d, 9, 14, 22, 15, w_d); r(d, 13, 18, 18, 22, GOLD)
    r(d, 20, 4, 20, 9, INKY); r(d, 19, 2, 21, 4, (90, 98, 108)); r(d, 9, 8, 16, 9, WHITE)   # Mikrofon, Manuskript
    r(d, 7, 28, 24, 28, w_d)


def i_mischpult(d):
    r(d, 4, 9, 27, 25, (40, 46, 54)); r(d, 4, 9, 27, 10, (90, 98, 108)); r(d, 4, 25, 27, 26, (24, 28, 34))
    for k, x in enumerate((7, 11, 15, 19, 23)):
        r(d, x, 16, x, 23, (90, 98, 108)); r(d, x - 1, 17 + (k * 3) % 5, x + 1, 18 + (k * 3) % 5, WHITE)
        r(d, x - 1, 12, x, 13, [(176, 59, 43), GOLD, (91, 181, 90)][k % 3])


def i_kegel(d):
    for x, y in ((8, 8), (20, 8), (14, 5)):
        r(d, x, y + 4, x + 3, y + 12, WHITE); r(d, x + 1, y, x + 2, y + 3, WHITE); r(d, x, y + 5, x + 3, y + 5, (176, 59, 43))
    r(d, 16, 20, 23, 27, (40, 46, 54)); r(d, 18, 22, 18, 22, (120, 130, 140)); r(d, 20, 22, 20, 22, (120, 130, 140))


def i_karteikarten(d):
    r(d, 9, 6, 26, 19, (226, 220, 200)); r(d, 7, 9, 24, 22, (240, 234, 214)); r(d, 5, 12, 22, 25, WHITE)
    r(d, 5, 12, 22, 13, (176, 59, 43)); r(d, 7, 16, 19, 16, (160, 168, 176)); r(d, 7, 19, 17, 19, (160, 168, 176)); r(d, 7, 22, 13, 22, (160, 168, 176))


def i_leinwand(d):
    r(d, 4, 3, 27, 4, (90, 98, 108)); r(d, 5, 5, 26, 20, WHITE)
    r(d, 9, 8, 16, 15, (63, 142, 245)); r(d, 13, 8, 16, 11, (176, 59, 43)); r(d, 9, 12, 12, 15, GOLD)   # Tortendiagramm
    r(d, 19, 9, 23, 9, (160, 168, 176)); r(d, 19, 12, 24, 12, (160, 168, 176)); r(d, 19, 15, 22, 15, (160, 168, 176))
    r(d, 15, 21, 16, 26, (90, 98, 108)); r(d, 11, 27, 20, 28, (90, 98, 108))


if __name__ == "__main__":
    figure("q-vorsitz", (60, 84, 62), (40, 60, 44), (190, 190, 196), legs=(50, 54, 60), hair_style="bald", glasses=True, extra=kette, collar=WHITE)
    figure("q-wirtin", (63, 110, 170), (44, 84, 140), (150, 90, 50), legs=(44, 84, 140), shoes=(60, 40, 30), hair_style="tail", extra=schuerze)
    figure("q-saalwart", (110, 120, 132), (84, 94, 106), (60, 68, 82), legs=(60, 66, 80), hair_style="cap", extra=schluessel, smile=False)
    figure("q-zuhoerer", (190, 170, 130), (160, 140, 100), (210, 210, 214), legs=(90, 80, 70), hair_style="side", glasses=True, extra=programm, collar=WHITE)
    for n, f in [("weste", i_weste), ("aktentasche", i_aktentasche), ("stick", i_stick), ("pult", i_pult), ("mischpult", i_mischpult), ("kegel", i_kegel),
                 ("karteikarten", i_karteikarten), ("leinwand", i_leinwand)]:
        icon(f"q-{n}", f)
