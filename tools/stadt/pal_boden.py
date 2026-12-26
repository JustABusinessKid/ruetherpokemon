"""Stadtfarben für Böden und Wasser der Stadtkarte (tools/stadt/k_boden.py). Ergänzt tools/ibiza/pal.py.
Feste Palette: Jede Liste ist eine Farbleiter von hell nach dunkel; gezeichnet wird nur mit diesen Tönen."""


def h(c):
    c = c.lstrip("#")
    return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16))


def _l(*farben):
    return [h(c) for c in farben]


KAI = _l("F3EEE1", "E6DFCD", "D5CBB5", "B7AC94", "8F8571", "6B6354")          # Kaiplatten, heller Kalkstein
KAIWAND = _l("C3B8A0", "A99D85", "8A7F6A", "6A6152", "4E483D")               # Stirn der Kaimauer zum Wasser
ALGE = _l("7C9656", "5B7742", "425A33")
PROM = _l("F5E9D0", "EAD9B8", "DBC59F", "C0A781", "9C8563")                  # Promenadenpflaster, warm
PROM_ROT = _l("E2B193", "D49B7C", "BD8264")                                  # Einstreuer und Bänder in Terrakotta
GRAU = _l("D2CFC3", "B9B6AA", "9C998E", "7D7A71", "5E5C55")                  # graue Bänder (Granit)
KOPF = _l("E0D5BF", "CDC0A6", "B6A88C", "9A8C72", "786C57", "594F40")        # Kopfstein: 0–3 Steine, 4 Fuge, 5 tief
HOF = _l("ECD7B1", "DEC397", "CBAC7F", "AD8E64", "876D4B", "64503A")         # Hofpflaster, warme Bruchplatten
PLATZ = _l("FBF5E6", "F2E9D3", "E5D8BC", "CDBD9B", "A99A7B")                 # helle Platzplatten
OCKER = _l("E0BE94", "D0A678", "B58A5C", "8F6B45")                           # Bänder in Ocker
SAND = _l("F2DAA9", "E6C78E", "D5B074", "BA945A", "947242", "6F5432")        # Sandstein der Festung
FELS = _l("E0D5BE", "CBBDA1", "B1A085", "907F67", "6D5F4C", "4E4438")
ERDE = _l("E3C79A", "D3B282", "BE9A6A", "A07E52", "7E6140")                  # trockene Erde am Hang
DUERR = _l("D3CF88", "BDBC70", "A4A85E", "868E4C", "66713C")                 # dürres Gras
HAFEN = _l("A6DDD2", "6CC3BF", "46A6AE", "2F899C", "206E87", "175872", "10445C", "0B334A")   # Hafenbecken, grünlich und ruhig
MEER = _l("D2F1EE", "7FD3DD", "49B2D6", "2F93CB", "2278B6", "1A609E", "154B82")             # offenes Meer, blauer
MOOS = _l("A3B95F", "82A04B", "63803B", "49652E")
LAUB = _l("DDB15A", "C08B3C", "9C6A2D", "734D24")
BLUETE = _l("F08DB8", "DE5C9C", "B83C7E")                                    # abgefallene Bougainvillea
EISEN = _l("9A9DA0", "6C7074", "4A4E52", "2E3134", "1C1E20")
ROST = _l("C47A45", "9A5630", "6E3B22")
WEISS = h("F4F1E6"); GELB = h("E8C447")                                      # Straßenmarkierung
