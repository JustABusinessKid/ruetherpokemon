"""Farben der Ibiza-Welt. Tinte und Papier wie im Spiel (js/quest/draw.js)."""


def h(c):
    c = c.lstrip("#")
    return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16))


INK = h("1E2A22"); PAPER = h("F4E8C8"); GOLD = h("F2C94C")
# Rasen
G0, G1, G2, G3, G4 = h("9BD06A"), h("84C159"), h("73B24E"), h("5C9A40"), h("3F7A34")
# Pflaster (Resort), Naturboden, Terrakotta
P0, P1, P2, P3, P4 = h("F6EBD3"), h("EADCBF"), h("DCCBA8"), h("C2AE88"), h("9C8A68")
S0, S1, S2, S3 = h("E3CFA0"), h("D8C08D"), h("C9AE7A"), h("AD9160")
T0, T1, T2, T3 = h("D98F66"), h("C97B55"), h("B46848"), h("8E4E36")
# Asphalt, Markierung
A0, A1, A2, A3 = h("6E737A"), h("5B6067"), h("50555C"), h("3C4046")
LINE = h("ECEADF"); LINEY = h("E8C447"); BLUEBAY = h("3F78C9")
# Erde, Piste
D0, D1, D2, D3 = h("E6BE85"), h("D8AB72"), h("C4955F"), h("A37848")
# Strand, Duene
Y0, Y1, Y2, Y3, Y4 = h("FBF0CF"), h("F2E2B6"), h("E6D2A0"), h("D1BB88"), h("B8A377")
N1, N2, N3 = h("DCCB9C"), h("CDB98A"), h("B5A076")
# Buschland, Waldboden, Acker
E1, E2, E3 = h("B9A06A"), h("A68D5C"), h("8C7549")
F1, F2, F3 = h("8E8A54"), h("7C7848"), h("67643B")
# Meer
M0, M1, M2, M3, M4, M5 = h("D9F6EE"), h("8EE3D6"), h("58CDC6"), h("2FA9B4"), h("1F869C"), h("176A84")
MP = h("15566B")      # Seegras
# Pool
O0, O1, O2, O3, O4 = h("E9FBFF"), h("A6ECF6"), h("6FD9EE"), h("45C3E2"), h("2FA5CF")
OC = h("FAF7EE")      # Beckenrand
# Salinen
L1, L2, L3 = h("9CC79A"), h("8BBB8C"), h("78A97D")
Z0, Z1, Z2, Z3 = h("FBF8F2"), h("EEE9E0"), h("DDD5CB"), h("E8CFCB")
# Holz
W0, W1, W2, W3 = h("C99A62"), h("B0824E"), h("8A5D36"), h("5E3F22")
# Gruen der Gehoelze
V0, V1, V2, V3, V4 = h("7FCB5A"), h("57AC47"), h("3A8B3C"), h("276B32"), h("184A27")
PN0, PN1, PN2, PN3 = h("5C9A52"), h("3F7C45"), h("2B5F3A"), h("1B432B")   # Pinie
OL0, OL1, OL2 = h("A3B58A"), h("7F9670"), h("5B7355")                    # Olive, Wacholder
TRUNK0, TRUNK1, TRUNK2 = h("B98F5E"), h("8E6A42"), h("5E432A")
# Gebaeude
WH0, WH1, WH2, WH3 = h("FFFFFF"), h("F3EFE6"), h("DDD7CA"), h("B9B2A2")
RG0, RG1, RG2, RG3 = h("A9B29B"), h("949E87"), h("7F8974"), h("68725F")   # graugruenes Dach (Palace)
RD0, RD1, RD2, RD3 = h("8E949A"), h("787E85"), h("646A71"), h("4F555C")   # dunkelgraues Dach (White Island)
RT0, RT1, RT2, RT3 = h("E08A5E"), h("C96F48"), h("AE5A3A"), h("8A432B")   # Ziegel
GL0, GL1, GL2 = h("BFE6F2"), h("7FB6D8"), h("2A3F55")                    # Glas
SOL0, SOL1, SOL2 = h("3B5C8C"), h("27406A"), h("16284A")                  # Solar
# Stoffe
RED, ORANGE, YELLOW, TEAL, BLUE, PINK, PURPLE = h("E0634C"), h("F2994A"), h("F2C94C"), h("3FC1B0"), h("3F8EF5"), h("F28FB0"), h("9B6BDF")
STRAW0, STRAW1, STRAW2, STRAW3 = h("F0D48A"), h("D9B866"), h("B8944A"), h("8A6C34")
SKIN = [h("F6C9A8"), h("EDB48E"), h("D99A6C"), h("B9774E"), h("F2A28C"), h("E5786A")]  # die letzten beiden: Sonnenbrand
HAIR = [h("3A2A1E"), h("6B4A2A"), h("C9A24A"), h("E8E0D0"), h("B5532E"), h("1E1E22")]
SHADOW = (24, 38, 46)
