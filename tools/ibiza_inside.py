"""Innenkarten der Ibiza-Vorschau (Thema 'resortin', 1 Kachel = 1 m), nach der Recherche (docs/superpowers/research/2026-12-13-ibiza-resort.md).
Schematisch: Grundrisse sind nicht veroeffentlicht, Lage und Ausstattung aus Datenblaettern, MICE-Plan und Beschreibungen.
Zeichen: # Wand, . Fliesen, = Parkett, , Teppich, : Naturstein, ~ Tisch mit Stuehlen / Sofa / Liege, H Tresen/Theke/Regal/Geraet,
T Pflanze, w Wasser (Spa), x Ausgang (zurueck nach draussen), P Start (am Ausgang)."""


class Room:
    def __init__(s, w, h, floor="."):
        s.w, s.h = w, h
        s.g = [["#" if x in (0, w - 1) or y in (0, h - 1) else floor for x in range(w)] for y in range(h)]
        s.labels = []

    def rect(s, x0, y0, x1, y1, ch):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                s.g[y][x] = ch

    def frame(s, x0, y0, x1, y1, gaps=()):  # Innenwand mit Durchgaengen [(x, y), …]
        for x in range(x0, x1 + 1):
            s.g[y0][x] = s.g[y1][x] = "#"
        for y in range(y0, y1 + 1):
            s.g[y][x0] = s.g[y][x1] = "#"
        for x, y in gaps:
            s.g[y][x] = "."

    def tables(s, x0, y0, x1, y1, dx=3, dy=3):
        for y in range(y0, y1 + 1, dy):
            for x in range(x0, x1 + 1, dx):
                s.g[y][x] = "~"

    def label(s, x, y, t):
        s.labels.append([x + 0.5, y + 0.5, t])

    def exit(s, x):  # Ausgang unten in der Wand bei x, Start davor
        s.g[s.h - 2][x] = "x"
        for a in (-1, 1):
            for b in (2, 3):
                s.g[s.h - b - 1 + 1][x + a] = "P"
        s.label(x, s.h - 1.6, "Ausgang")
        return s


def lobby_palace():
    r = Room(36, 22, ":")
    r.rect(12, 3, 23, 3, "H"); r.label(17, 2, "Rezeption")
    r.rect(27, 6, 33, 7, "H"); r.label(30, 5, "Salinas Lobby Bar"); r.tables(27, 10, 33, 14, 3, 2)
    r.tables(3, 4, 9, 10, 3, 3); r.label(6, 3, "Lounge")
    r.rect(25, 16, 33, 16, "H"); r.tables(26, 18, 33, 19, 3, 2); r.label(29, 15, "Piacere Coffee Corner")
    r.tables(3, 15, 9, 18, 3, 3); r.label(5, 14, "Business Corner · PTC")
    for x, y in ((1, 1), (34, 1), (1, 20), (34, 20), (17, 10)): r.g[y][x] = "T"
    return r.exit(17)


def savina():
    r = Room(34, 20, ":")
    r.rect(4, 3, 13, 3, "H"); r.label(8, 2, "Rezeption White Island")
    r.rect(18, 3, 30, 4, "H"); r.label(24, 2, "Savina Lobby Bar (24 h)")
    r.rect(25, 9, 31, 9, "H"); r.label(28, 8, "Sport-Ecke · TV")
    r.tables(18, 7, 24, 15, 3, 2); r.tables(3, 8, 12, 15, 3, 3); r.label(7, 7, "Poufs")
    for x, y in ((1, 1), (32, 1), (1, 18), (32, 18)): r.g[y][x] = "T"
    return r.exit(16)


def buffet(name, terrace_side, extra):
    r = Room(42, 28, ".")
    r.rect(3, 2, 38, 3, "H"); r.g[2][12] = r.g[3][12] = r.g[2][26] = r.g[3][26] = "."; r.label(20, 1.2, "Buffet-Theken")
    r.rect(10, 7, 14, 8, "H"); r.rect(24, 7, 28, 8, "H"); r.label(12, 6, "Show-Cooking"); r.label(26, 6, "Show-Cooking")
    if terrace_side == "right":
        r.frame(29, 11, 41, 27, gaps=[(29, 15), (29, 16), (29, 21)]); r.rect(30, 12, 40, 26, "="); r.tables(31, 13, 39, 25, 3, 3); r.label(35, 12, extra)
        r.tables(3, 11, 27, 24, 3, 3)
    else:
        r.frame(0, 20, 41, 27, gaps=[(10, 20), (20, 20), (30, 20)]); r.rect(1, 21, 40, 26, "="); r.tables(2, 22, 39, 25, 4, 3); r.label(20, 21, extra)
        r.tables(3, 11, 38, 18, 3, 3)
    r.label(8, 10, name)
    for x, y in ((1, 1), (40, 1)): r.g[y][x] = "T"
    return r.exit(6 if terrace_side == "right" else 4)


def restaurant(name, w, h, floor, bar, deco):
    r = Room(w, h, floor)
    r.rect(2, 2, w - 3, 2, "H"); r.label(w / 2, 1.2, bar)
    r.tables(3, 5, w - 4, h - 5, 3, 3)
    for x in range(1, w - 1, 4): r.g[h - 2][x] = "T" if deco else r.g[h - 2][x]
    r.label(w / 2, 4, name)
    return r.exit(w // 2)


def xtra_time():
    r = Room(26, 18, ".")
    r.rect(2, 1, 23, 1, "H"); r.label(12, 2.4, "TV-Wand")
    r.rect(3, 5, 5, 6, "H"); r.rect(9, 5, 11, 6, "H"); r.label(7, 4, "Billard")
    r.g[1][24] = "T"; r.rect(2, 9, 2, 9, "H"); r.label(4, 9, "Darts")
    r.rect(19, 5, 23, 11, "H"); r.label(21, 4, "Tresen (24 h)")
    r.tables(4, 12, 16, 14, 3, 2); r.label(10, 11, "Xtra Time Sports Bar")
    return r.exit(12)


def spa():
    r = Room(36, 24, ":")
    r.rect(3, 3, 16, 9, "w"); r.label(9, 2, "Dynamikpool · 3 Wasserfälle")
    r.rect(3, 13, 6, 15, "w"); r.label(4.5, 12, "Kaltbad 18 °C")
    r.rect(9, 13, 12, 15, "w"); r.label(10.5, 12, "Jacuzzi 34 °C")
    r.frame(15, 12, 22, 17, gaps=[(18, 17)]); r.rect(16, 13, 21, 13, "H"); r.label(18.5, 14.5, "Sauna")
    r.frame(24, 12, 30, 17, gaps=[(27, 17)]); r.label(27, 14.5, "Dampfbad")
    r.tables(20, 3, 28, 8, 2, 2); r.label(24, 2, "Ruhebereich")
    r.frame(31, 2, 35, 22, gaps=[(31, 10)]); r.rect(32, 3, 34, 21, "=")
    for y in range(4, 21, 3): r.g[y][33] = "H"
    r.label(33, 2.2, "Gym")
    return r.exit(10)


def kongress():
    r = Room(50, 18, ",")
    xs = [1, 20, 25, 30, 35, 48]
    names = ["Es Vedrà", "Sa Conillera", "Tagomago", "S'Espalmador", "Formentera"]
    for x in xs[1:-1]:
        for y in range(1, 13): r.g[y][x] = "#"
        r.g[11][x] = "."
    for (a, b), n in zip(zip(xs, xs[1:]), names):
        r.label((a + b) / 2, 2, n)
        for y in range(4, 11, 2):
            for x in range(a + 2, b - 1, 2): r.g[y][x] = "~"
    r.rect(1, 13, 48, 13, "#"); r.g[13][10] = r.g[13][28] = r.g[13][42] = "."
    r.label(25, 15, "Foyer · Oval-Terrasse")
    return r.exit(25)


def shop():
    r = Room(18, 14, ".")
    for y in (3, 6, 9): r.rect(3, y, 10, y, "H")
    r.rect(13, 3, 16, 4, "H"); r.label(14.5, 2, "Kasse"); r.label(6.5, 2, "Boutique")
    return r.exit(8)


def wing():
    r = Room(62, 11, ",")
    for y in (1, 2, 3, 7, 8, 9):
        for x in range(1, 61): r.g[y][x] = "#"
    for x in range(4, 60, 6):
        r.g[3][x] = r.g[7][x] = "H"  # Zimmertueren
    r.rect(29, 1, 32, 3, "H"); r.label(30.5, 4.4, "Aufzug"); r.label(10, 4.4, "Flur · Zimmer 33 m²")
    r.g[5][60] = "T"
    return r.exit(15)


def build():
    rooms = {
        "lobby-palace": ("Lobby Select Palace", lobby_palace()),
        "savina": ("Lobby White Island", savina()),
        "la-sal": ("La Sal", buffet("La Sal", "right", "Terrasse · Blick Ses Salines")),
        "sa-prunera": ("Sa Prunera", buffet("Sa Prunera", "bottom", "Terrasse über dem Pool")),
        "portofino": ("Portofino", restaurant("Portofino", 26, 18, "=", "Show-Cooking (mittags)", True)),
        "la-dona": ("La Doña", restaurant("La Doña · mexikanisch", 22, 16, ",", "Bar", True)),
        "il-palazzo": ("Il Palazzo", restaurant("Il Palazzo · italienisch", 22, 16, "=", "Pizzaofen", False)),
        "first-wine": ("First, Wine", restaurant("First, Wine", 20, 14, "=", "Weinregal", False)),
        "xtra-time": ("Xtra Time Sports Bar", xtra_time()),
        "spa": ("Zentropia Spa", spa()),
        "kongress": ("Kongresszentrum", kongress()),
        "shop": ("Shop", shop()),
        "wing": ("Hotelflügel", wing()),
    }
    out = {}
    for rid, (name, r) in rooms.items():
        out[rid] = {
            "id": f"ibiza-{rid}", "name": name, "place": "Playa Rüther", "theme": "resortin", "timeMs": None, "nofight": True, "mirror": False,
            "objective": {"type": "reach", "label": "Erkunden"}, "intro": "", "hint": "", "texts": {"success": "", "fail": "Vorschau beendet."},
            "legend": {"x": {"art": "q-tuerschild", "name": "Ausgang", "ms": 150, "n": 1e9, "cd": 600, "enter": "back", "quiet": True}},
            "labels": r.labels,
            "layouts": [{"id": "innen", "name": name, "gate": next([x, y] for y, row in enumerate(r.g) for x, c in enumerate(row) if c == "P"),
                         "map": ["".join(row) for row in r.g], "variants": [{"id": "leer", "name": "Leer", "desc": "", "enemies": []}]}],
        }
    return out
