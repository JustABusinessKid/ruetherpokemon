"""Stadtfarben der Bausteine „Grün, Stadtmöbel, Terrassen, Stände, Fahrzeuge“ (tools/stadt/k_gruen.py).
Ergänzt tools/ibiza/pal.py; dort steht alles, was die Hotelkarte schon hat (Grün, Holz, Stoffe, Glas)."""


def h(c):
    c = c.lstrip("#")
    return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16))


# Gusseisen der alten Laternen, Poller, Bankwangen; Stahl; Zink
EISEN0, EISEN1, EISEN2, EISEN3 = h("8A929C"), h("5C646E"), h("3A4048"), h("22262C")
GUSS0, GUSS1, GUSS2 = h("5E8A72"), h("3C6450"), h("264436")            # dunkelgrün gestrichen
STAHL0, STAHL1, STAHL2, STAHL3 = h("EEF1F3"), h("CDD3D9"), h("9AA3AE"), h("6A727E")
MESSING0, MESSING1 = h("F0CF72"), h("B98E38")
LICHT0, LICHT1, LICHT2 = h("FFF9DC"), h("FAEDB4"), h("E8C878")         # Lampenglas bei Tag
# Kalkstein und Marès der Brunnen, Bänke, Sockel
STEIN0, STEIN1, STEIN2, STEIN3, STEIN4 = h("F1E6CB"), h("E2D3AE"), h("CBB88D"), h("A8946B"), h("7C6B4C")
# Ton der Töpfe, glasierte Töpfe
TON0, TON1, TON2, TON3 = h("E6A072"), h("CC7F55"), h("AC6040"), h("7E422C")
BLAU0, BLAU1, BLAU2 = h("5FA0E0"), h("2F6FC0"), h("1D4A8C")            # Fensterblau, glasierter Topf
# Bougainvillea, Blüten
BOUG0, BOUG1, BOUG2, BOUG3 = h("F07CC0"), h("D83C98"), h("AE2478"), h("781650")
BOUGO0, BOUGO1, BOUGO2 = h("FFB870"), h("F08838"), h("C0601E")          # orange Sorte
GERANIE0, GERANIE1 = h("F2584C"), h("C22C30")
LAVENDEL0, LAVENDEL1 = h("B49AE6"), h("8266C0")
OLEANDER0, OLEANDER1 = h("FAB4CC"), h("EC7CA4")
ZITRONE = h("F6DC4C"); ORANGE_F = h("F29A2E"); FEIGE_F = h("6E3C78")
# Gehölze, die die Hotelkarte nicht hat
ZYP0, ZYP1, ZYP2, ZYP3 = h("4E8C5A"), h("356E4A"), h("22523C"), h("14382C")
PLA0, PLA1, PLA2, PLA3 = h("A8CC6A"), h("82B254"), h("5E9446"), h("3C6E38")       # Platane, helles Laub
PLAR0, PLAR1, PLAR2 = h("E0D8BC"), h("B8AE8C"), h("8C8262")                       # gefleckte Rinde
FEI0, FEI1, FEI2, FEI3 = h("6CB45A"), h("489648"), h("2E743C"), h("1C5030")       # Feige, sattes Laub
AGA0, AGA1, AGA2, AGA3 = h("B4D4C0"), h("86B4A0"), h("5E9084"), h("3C6A66")       # Agave, blaugrün
KAK0, KAK1, KAK2, KAK3 = h("9CC878"), h("74A85C"), h("528648"), h("346038")       # Feigenkaktus
MAC0, MAC1, MAC2, MAC3 = h("9AA868"), h("7A8C54"), h("5C7044"), h("3E5232")       # Macchia, staubig
HALM0, HALM1, HALM2 = h("E8D48C"), h("C8B068"), h("9C8448")                       # trockenes Gras
ERDE0, ERDE1, ERDE2 = h("9C7450"), h("7A5638"), h("563A26")                       # Topferde, Baumscheibe
# Möbel der Terrassen
KORB0, KORB1, KORB2, KORB3 = h("E8C88C"), h("CCA468"), h("A47C48"), h("74542E")
PLAST0, PLAST1, PLAST2 = h("FFFFFF"), h("E8EAEC"), h("B4BAC2")
TUCH0, TUCH1, TUCH2 = h("FFFFFF"), h("EEE8DA"), h("CCC2AE")                       # weiße Tischdecke
POLSTER0, POLSTER1, POLSTER2 = h("F4ECD8"), h("DCD0B4"), h("B0A284")
TAFEL0, TAFEL1, TAFEL2 = h("56645E"), h("38443F"), h("242C2A"); KREIDE = h("F0F0E2")
FASS0, FASS1, FASS2, FASS3 = h("C08A52"), h("9C6A3A"), h("744A28"), h("4A2E1A")
# Stände
LEDER0, LEDER1, LEDER2, LEDER3 = h("D09860"), h("A86C3C"), h("7C4826"), h("4E2C18")
SAMT0, SAMT1 = h("3A3470"), h("241E4C")                                           # Schmucktuch
BATIK = [h("7B3FA8"), h("E8642C"), h("1FA6A0"), h("2C4CB4"), h("E0387C"), h("F0B424"), h("3C9C4C")]
PAPIER0, PAPIER1, PAPIER2 = h("FFFDF4"), h("EEE8D6"), h("C8C0A8")
# Fahrzeuge
BUS0, BUS1, BUS2 = h("3C8CE0"), h("2464B8"), h("163E7C")                          # Streifen des Linienbusses
POL0, POL1 = h("2C56A8"), h("1A3470")                                             # Polizei
MUELL0, MUELL1, MUELL2 = h("5CB070"), h("3A8A52"), h("245E38")                    # Müllabfuhr
REIFEN = h("26282C"); CHROM = h("DCE0E4")
BLINK_B = h("4C9CFF"); BLINK_R = h("F04438"); BLINK_O = h("FFA428")
POST0, POST1, POST2 = h("FAD23C"), h("E0AC20"), h("A87810")                       # Briefkasten
ROLLER = [h("D8382E"), h("F4F2EA"), h("2FA39A"), h("26282E"), h("F0C030"), h("9CD0C0"), h("3C6CC8"), h("F08CA8")]
