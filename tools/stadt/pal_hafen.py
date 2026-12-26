"""Stadtfarben für Boote und Hafen (tools/stadt/k_hafen.py). Ergänzt tools/ibiza/pal.py, ersetzt nichts."""


def h(c):
    c = c.lstrip("#")
    return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16))


# Teak (Deck, Planken), frisch und vergraut
TK0, TK1, TK2, TK3 = h("E2B67E"), h("CE9C62"), h("B07E48"), h("7E5630")
TG0, TG1, TG2 = h("C9BCA6"), h("B1A48E"), h("8C806C")
# Rümpfe: Weiß (Gelcoat), Marineblau, Anthrazit, Creme, Flaschengrün, Silber
GC0, GC1, GC2, GC3 = h("FFFFFF"), h("F2F4F6"), h("D6DCE2"), h("A9B4BE")
NV0, NV1, NV2, NV3 = h("3A5488"), h("24365E"), h("182544"), h("0E172C")
AN0, AN1, AN2, AN3 = h("6C727C"), h("4A4F58"), h("34383F"), h("1F2227")
CR0, CR1, CR2 = h("FBF3DC"), h("EFE2BE"), h("D3C294")
BG0, BG1, BG2 = h("3F7A5C"), h("275A42"), h("173C2C")
SI0, SI1, SI2 = h("DDE3E8"), h("B9C2CA"), h("8D97A1")
# Glas (Brücke, Fenster), Solarzellen
GLA0, GLA1, GLA2, GLA3 = h("9CC7E0"), h("4E7FA6"), h("26415E"), h("14233A")
# Stahl, Eisen, Rost, Gummi
ST0, ST1, ST2, ST3 = h("C8CED4"), h("9AA2AA"), h("6A727B"), h("444B53")
EI0, EI1, EI2 = h("5A5F66"), h("3A3E44"), h("23262B")
RO0, RO1, RO2 = h("C7743C"), h("9E5226"), h("6E3618")
GU0, GU1 = h("3A3C40"), h("1E1F22")
# Tau, Netz, Schwimmer
TAU0, TAU1, TAU2 = h("EADFC0"), h("CDBE98"), h("9C8E6A")
NE0, NE1, NE2 = h("58B8A0"), h("2F8C7A"), h("1C6056")      # türkisgrünes Netz
NR0, NR1 = h("C8574A"), h("933A32")                        # rotes Netz
KORK0, KORK1 = h("F0B040"), h("C07E22")
# Signalfarben
SRT, SGN, SGE, SOR = h("D8352A"), h("1F9A54"), h("F4C832"), h("F0782A")
SRT2, SGN2, SOR2 = h("9E221C"), h("126B38"), h("B4521A")
# Beton, Kaistein, Algen an der Wasserlinie
BE0, BE1, BE2, BE3 = h("E4DFD2"), h("CFC8B8"), h("B4AC9A"), h("8C8574")
KS0, KS1, KS2 = h("EDE4CC"), h("DACFB2"), h("B9AC8C")
ALG0, ALG1 = h("5E7A4A"), h("3C5634")
# Hafenwasser (nur Musterbogen und Szene; die Karte nimmt das Wasser aus k_boden)
HW0, HW1, HW2, HW3, HW4 = h("7FD0D0"), h("3FA6B4"), h("2A8AA0"), h("1E7190"), h("185C7A")
# Teppich, Kordel, Messing
TEP0, TEP1, TEP2 = h("D8323A"), h("B01F2C"), h("7C1420")
MS0, MS1, MS2 = h("F6DC84"), h("D8AE44"), h("946E22")
# Polster
POLSTER = [h("F7F3EA"), h("E9DFC8"), h("BFD8E6"), h("F2C9A0"), h("3A5488"), h("D8D8DC")]
# Bootsfarben der llaüts (Zierstreifen) und Persenninge
BUNT = [h("2F6FB8"), h("2E9A6A"), h("D8352A"), h("E8A82C"), h("1F9AA8"), h("8A4FB0"), h("D96A2A")]
PERS = [h("24365E"), h("2F6FB8"), h("B8322C"), h("EDE6D2"), h("275A42"), h("7A1F3A"), h("3A3C40")]
