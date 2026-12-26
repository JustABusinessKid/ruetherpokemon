"""Stadtfarben der Festung von Dalt Vila: Sandstein, Kronenpflaster, alte Mauer, Bronze, Eisen, Marmor.
Ergänzt tools/ibiza/pal.py (Kalkweiß WH*, Ziegel RT*, Holz W*, Grün V*/OL* kommen von dort). Nur Farben, kein Code."""


def h(c):
    c = c.lstrip("#")
    return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16))


# Sandstein der Renaissancemauer: 0 Licht … 6 tiefe Fuge
SS0, SS1, SS2, SS3, SS4, SS5, SS6 = h("F4E2B4"), h("E8CF98"), h("D9BB7C"), h("C4A265"), h("A6844F"), h("84653A"), h("5E4628")
# Pflaster der Mauerkrone und der Bollwerke: staubiger, heller
BO0, BO1, BO2, BO3, BO4 = h("EFE3C4"), h("E3D4AE"), h("D3C198"), h("BBA67C"), h("9A8660")
# alte Mauer (mittelalterlich, Bruchstein): grauer, rauer
AM0, AM1, AM2, AM3, AM4, AM5, AM6 = h("DDD2B8"), h("C9BCA0"), h("B5A586"), h("9C8B6D"), h("7F7057"), h("5F5341"), h("433A2E")
# Kalkputz mit Schmutz
KA0, KA1, KA2, KA3, KA4, KA5, KA6 = h("FFFFFF"), h("F7F3EA"), h("EFE9DC"), h("DDD7CA"), h("C2BAA8"), h("9E9584"), h("756D5E")
MOOS0, MOOS1, RUSS = h("8C9654"), h("66753F"), h("4A3F30")
# trockene Böschung und Graben
BG0, BG1, BG2, BG3, BG4 = h("C9BE7E"), h("B5AB69"), h("9C9656"), h("828246"), h("666B3A")
ER0, ER1, ER2 = h("D6BC8A"), h("C2A572"), h("A3875A")
# Bronze (mit Grünspan), Eisen, Marmor
BR0, BR1, BR2, BR3 = h("E0BE74"), h("B48E4A"), h("876830"), h("5A431F")
GS0, GS1, GS2 = h("8CC4AC"), h("5A9A86"), h("3A7062")
EI0, EI1, EI2, EI3 = h("9AA0A6"), h("6B7178"), h("474C53"), h("2B2F35")
MA0, MA1, MA2, MA3 = h("F7F3E8"), h("E4DDCD"), h("C4BBA8"), h("968D7B")
# Wappen (verblasst), Fahnen
WR, WG, WB = h("B5483A"), h("D9A93F"), h("3F5F92")
# Tunnel und Öffnungen: vom Licht am Eingang ins Dunkel
TU0, TU1, TU2, TU3 = h("7A6648"), h("4F4130"), h("30281E"), h("1A1612")
# Kopfstein der Rampe
KS0, KS1, KS2, KS3 = h("D8CCB0"), h("C4B698"), h("AC9D80"), h("8C7E64")
# Bauzaun und Gerüst
GE0, GE1, NETZ0, NETZ1, WARN = h("B9BEC4"), h("7E848C"), h("5FAE7A"), h("3F8A5C"), h("F2994A")
