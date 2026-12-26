"""Stadtfarben für Häuser, Dächer und Fronten (tools/stadt/k_haeuser.py). Ergänzt tools/ibiza/pal.py: feste Palette, keine Verläufe.
Putz ist immer eine Fünferreihe (Licht, Fläche, Schatten, tiefer Schatten, Fuge), Anstrich eine Dreierreihe (hell, Ton, dunkel)."""


def h(c):
    c = c.lstrip('#')
    return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16))


INK = h('1E2A22')
# ---- Putz
KALK = (h('FFFFFF'), h('F6F2E8'), h('E3DCCC'), h('C6BDA9'), h('9A917E'))       # frisch gekalkt
ALTWEISS = (h('FBF6EA'), h('EEE6D4'), h('D9CFB8'), h('BBB098'), h('8F8570'))   # vergilbt, Sa Penya
OCKER = (h('F8DC92'), h('ECC46A'), h('D6A94F'), h('B4883C'), h('86622C'))      # La Marina
SAND = (h('F7EACB'), h('EBD9B2'), h('D7C194'), h('B9A277'), h('8D7A56'))
LACHS = (h('F7D0B8'), h('ECB89B'), h('D89E7F'), h('B78062'), h('8B5E47'))
HIMMEL = (h('E9F2F5'), h('D5E4EB'), h('B9CDD8'), h('97AEBB'), h('6F8593'))
STEIN = (h('EFDFB4'), h('DFCA98'), h('C8B07B'), h('A89060'), h('7D6945'))      # Sandstein, Paläste in Dalt Vila
BRUCH = (h('D8C9A6'), h('C4B48F'), h('AC9B78'), h('8F7F62'), h('6A5D48'))      # Bruchsteinsockel am Hang
# ---- Anstrich für Türen, Läden, Markisen
BLAU = (h('5C9BD8'), h('2F6FB4'), h('1F4C80'))
GRUEN = (h('4E9E78'), h('2E7A5A'), h('1D5540'))
TUERKIS = (h('6CC8C0'), h('3AA39C'), h('26736E'))
HOLZ = (h('C99A62'), h('A8794A'), h('6B4728'))
DUNKELHOLZ = (h('8A5D36'), h('6E4728'), h('47301C'))
ROT = (h('D4664C'), h('A9432F'), h('742C1F'))
WEINROT = (h('A84A58'), h('7E2E3E'), h('561D2A'))
GRAU = (h('B4B8BC'), h('8E9398'), h('666B70'))
WEISS = (h('FFFFFF'), h('EFEAE0'), h('C9C2B2'))
GELB = (h('FBE08A'), h('F2C94C'), h('C49A2E'))
ORANGE = (h('F7B36E'), h('F2994A'), h('BF6F2C'))
ROSA = (h('F9BFD2'), h('F28FB0'), h('C0668A'))
MINZE = (h('BFEBD8'), h('8FD6B8'), h('5FA88C'))
NACHT = (h('4A4E5C'), h('2E313C'), h('1C1E26'))                                # Barfront bei Tag
MESSING = (h('F2D27A'), h('C9A24A'), h('8A6C2A'))
EISEN = h('2B2E33')
# ---- Glas, Inneres
GLAS = (h('BFE6F2'), h('6F9EC0'), h('34506C'), h('24364A'))
INNEN = (h('5A4636'), h('3E3028'), h('2A211C'))                                # dunkles Ladeninnere
# ---- Dach
DACH_KALK = (h('F4F0E6'), h('E8E2D4'), h('D6CEBC'), h('B8AF9B'))               # gekalktes Flachdach
DACH_GRAU = (h('CFCBC0'), h('BDB8AB'), h('A8A294'), h('8C8678'))               # Beton, Kies
DACH_TON = (h('E3AE88'), h('D39A72'), h('BE835C'), h('9C6845'))                # Terrassenplatten aus Ton
ZIEGEL = (h('E08A5E'), h('C96F48'), h('AE5A3A'), h('8A432B'))                  # Mönch und Nonne
KUPPEL = (h('E79A6A'), h('CF7C4E'), h('B0623C'), h('8A4A2C'))
# ---- Pflanzen an der Wand
BOUG = (h('F58AC8'), h('DB3FA4'), h('AA2482'), h('741660'))                    # Bougainvillea
BOUG2 = (h('F7A26A'), h('E8703C'), h('B8502A'), h('7E3418'))                   # orange Sorte
GERANIE = (h('F0584A'), h('F58CA8'), h('FFFFFF'))
BLATT = (h('7FCB5A'), h('57AC47'), h('3A8B3C'), h('276B32'))
TOPF = (h('D98F66'), h('B46848'), h('8E4E36'))
STROH = (h('F0D48A'), h('D9B866'), h('B8944A'), h('8A6C34'))
STOFFE = [h('E0634C'), h('3F8EF5'), h('F2C94C'), h('3FC1B0'), h('F2994A'), h('F28FB0'), h('FFFFFF'), h('9B6BDF'), h('2E7A5A'), h('EDE3CC')]
SCHATTEN = (24, 38, 46)

# ---- Baustile: Putz, Sockelanstrich, Fensterrahmen, mögliche Farben für Läden und Türen, Alter (0 frisch … 1 bröckelt), Dächer mit Gewicht
STILE = {
    'weiss': dict(putz=KALK, sockel=None, rahmen=WEISS, laden=[GRUEN, BLAU, HOLZ, TUERKIS], tuer=[BLAU, GRUEN, HOLZ], alter=0.15, dach={'flach': 6, 'terrasse': 3, 'ziegel': 1}),
    'kalk': dict(putz=ALTWEISS, sockel=GRAU, rahmen=WEISS, laden=[GRUEN, DUNKELHOLZ, BLAU], tuer=[DUNKELHOLZ, GRUEN, BLAU], alter=0.6, dach={'flach': 7, 'terrasse': 2}),
    'ocker': dict(putz=OCKER, sockel=None, rahmen=WEISS, laden=[GRUEN, DUNKELHOLZ, WEISS], tuer=[DUNKELHOLZ, GRUEN], alter=0.3, dach={'flach': 4, 'terrasse': 3, 'ziegel': 2}),
    'sand': dict(putz=SAND, sockel=None, rahmen=WEISS, laden=[BLAU, GRUEN, HOLZ], tuer=[HOLZ, BLAU], alter=0.3, dach={'flach': 5, 'terrasse': 3, 'ziegel': 1}),
    'lachs': dict(putz=LACHS, sockel=None, rahmen=WEISS, laden=[GRUEN, WEISS, DUNKELHOLZ], tuer=[DUNKELHOLZ, GRUEN], alter=0.35, dach={'flach': 4, 'terrasse': 3, 'ziegel': 2}),
    'himmel': dict(putz=HIMMEL, sockel=None, rahmen=WEISS, laden=[BLAU, WEISS], tuer=[BLAU, HOLZ], alter=0.25, dach={'flach': 6, 'terrasse': 2}),
    'stein': dict(putz=STEIN, sockel=None, rahmen=STEIN, laden=[DUNKELHOLZ, GRUEN], tuer=[DUNKELHOLZ], alter=0.4, dach={'ziegel': 5, 'flach': 2, 'terrasse': 2}, quader=True),
    'blausockel': dict(putz=KALK, sockel=BLAU, rahmen=WEISS, laden=[BLAU], tuer=[BLAU], alter=0.2, dach={'flach': 6, 'terrasse': 3}),
}
STIL_NAMEN = list(STILE)
