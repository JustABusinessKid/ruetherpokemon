"""Innenraeume C: die acht Hotelfluegel (Erdgeschoss als Puppenhaus-Schnitt). Innenflur mit Teppich in der Mitte, Zimmer nach Norden und
Sueden, Balkone bzw. Erdgeschoss-Terrassen aussen, mittig Halle mit Aufzug und Ausgang.
Zimmergrundriss nach dem Rundgang durchs Deluxe-Zimmer (33 m²): Tuer an der Schmalseite, daneben auf der Bettseite das Bad, Bett mit Kopfteil
an der Laengswand, Schlafsofa in der Fensterecke derselben Wand, gegenueber durchgehendes Sideboard mit Stuhl, Balkon gegenueber der Tuer.
White Island: Nordzimmer = Standard ohne Balkon, Suedzimmer = Premium Superior mit Terrasse und Haengematte."""
import numpy as np
import noise as N, pal as P
from inroom import Room, Plan
import infurn as F, infurn2 as G

N_ROOMS = 4        # Zimmer je Seite und Haelfte (je 4 Felder breit)


def _h(a, b, k=0):
    return float(N.hash2(np.int64(a), np.int64(b), k))


def wing(num, style, north, south, seed, suites=(), own=None):
    """num: 2000…9000, style: 'palace' | 'wi', north/south: Ausblick (garden, pool, sea, pond, street), suites: Suedzimmer mit Jacuzzi-Terrasse,
    own: Suedzimmer (Index), das als „eigenes Zimmer“ der Welt dient: immer offen, niemand drin, Minibar sichtbar.
    v31: Zimmernummern (Nord ungerade, Sued gerade), in jedem Zimmer ein Schrank mit Safe am Eingang und die Minibar im Sideboard
    (Hotelseite: „minibar, safe“ in allen Kategorien; wo im Zimmer, ist nicht belegt), Zonen und Stellen fuers Ortsverzeichnis."""
    zones, spots = [], []
    pal_ = style == "palace"
    W = 2 * (N_ROOMS * 5 + 1) + 3
    p = Plan(W, 30, " ")
    FLN = {"garden": "^", "pond": "~", "street": "_", "pool": "w", "sea": "w"}[north]
    p.r(0, 0, W - 1, 2, FLN)
    if pal_: p.r(0, 2, W - 1, 2, "=")                           # Balkone der Nordzimmer
    p.r(0, 3, W - 1, 23, "#")
    p.r(1, 13, W - 2, 15, ",")                                 # Flur
    hall = N_ROOMS * 5 + 1
    p.r(hall, 16, hall + 2, 28, ".").r(hall - 1, 16, hall - 1, 29, "#").r(hall + 3, 16, hall + 3, 29, "#")
    p.r(0, 24, W - 1, 25, "=")
    SV = {"pool": ("p", "w"), "sea": (":", "S"), "garden": ("^", "^"), "pond": ("^", "~"), "street": ("p", "_")}[south]
    p.r(0, 26, W - 1, 26, SV[0]).r(0, 27, W - 1, 28, SV[1]).r(0, 29, W - 1, 29, "e")
    p.r(hall - 1, 24, hall + 3, 29, "#").r(hall, 24, hall + 2, 28, ".")
    p.t(hall, 11, "ii").t(hall + 2, 11, "Q")                   # Aufzug und Fluchtplan an der Flur-Nordwand
    for side in (0, 1):
        for i in range(N_ROOMS):
            x = 1 + i * 5 + (hall + 3 if side else 0)
            idx = side * N_ROOMS + i
            mir = idx % 2                                     # gespiegelt: Bett an der Ostwand
            bedx, boardx, walkx = (x + 2, x, x + 1) if mir else (x, x + 3, x + 2)
            # ---- Nordzimmer: Fenster/Balkon oben, Tuer unten
            hn = _h(seed, idx, 1); openn = hn < 0.5
            nn, ns = num + 101 + 2 * idx, num + 102 + 2 * idx
            p.r(x, 6, x + 3, 10, ".")
            p.t(x + (0 if mir else 1), 4, "WWW").t(x + (3 if mir else 0), 4, "A")
            p.t(bedx, 6, "ss").r(bedx, 7, bedx + 1, 8, "V" if mir else "B").r(bedx, 9, bedx + 1, 10, ";")
            p.t(bedx + (0 if mir else 0), 9, "tk" if not mir else "kt").t(bedx + (1 if mir else 0), 10, "h")
            p.v(boardx, 6, "ddd")
            if hn > 0.6: p.t(boardx, 9, "c")
            if openn: p.r(walkx, 11, walkx, 12, ".")
            else: p.t(walkx, 11, "E")
            if _h(seed, idx, 2) < 0.4: p.t(walkx, 8, "g")
            p.t(boardx, 10, "S")
            zones.append((f"zimmer-{nn}", f"Zimmer {nn}", "zimmer", (x, 6, x + 3, 12), "offen" if openn else "zu", "nord"))
            spots += [("zimmertuer", walkx + 0.5, 13.5, nn, int(openn)), ("minibar", boardx + 0.5, 8.5)]
            if pal_: p.t(x + 1, 2, "T").t(x + 3, 2, "R" if _h(seed, idx, 4) < 0.3 else "=")
            # ---- Suedzimmer: Tuer oben, Terrasse/Balkon unten
            hs = _h(seed, idx, 5); mine = idx == own; opens = hs < 0.55 or idx in suites or mine
            p.r(x, 18, x + 3, 22, ".")
            p.t(walkx, 16, "D" if not opens else "·").t(boardx, 16, "M").t(bedx, 16, "A")
            p.r(bedx, 18, bedx + 1, 19, ";").t(bedx, 18, "tk" if not mir else "kt").t(bedx + (1 if mir else 0), 19, "h")
            p.r(bedx, 20, bedx + 1, 21, "V" if mir else "B").t(bedx, 22, "nn" if mine else "ss").v(boardx, 20, "ddd")      # eigenes Zimmer: niemand auf dem Sofa
            if hs > 0.65 and not mine: p.t(boardx, 19, "c")
            if opens: p.r(walkx, 16, walkx, 17, ".")
            p.t(walkx, 23, "G")                                # offene Schiebetuer zur Terrasse
            if _h(seed, idx, 6) < 0.35 and not mine: p.t(walkx, 20, "g")
            if _h(seed, idx, 7) < 0.14 and not mine: p.t(walkx, 21, "z")
            p.t(boardx, 18, "S")
            if mine: p.t(boardx, 19, "m").t(walkx, 20, "7")
            zones.append((f"zimmer-{ns}", f"Zimmer {ns}", "zimmer", (x, 16, x + 3, 25), "offen" if opens else "zu", "sued", *(("suite", "jacuzzi") if idx in suites else ()),
                          *(("eigenes-zimmer",) if mine else ())))
            spots += [("zimmertuer", walkx + 0.5, 15.5, ns, int(opens)), ("balkon", walkx + 0.5, 24.5)] + ([] if mine else [("minibar", boardx + 0.5, 20.5)])
            if idx in suites: p.r(x, 24, x + 1, 25, "j").t(x + 3, 24, "L")
            elif not pal_: p.t(x, 24, "HH").t(x + 3, 25, "T")
            else: p.t(x, 24, "T").r(x + 3, 24, x + 3, 25, ("l" if mine else "L") if south in ("pool", "sea") else "=")
            if i < N_ROOMS - 1 or side == 0: p.r(x + 4, 24, x + 4, 25, "r")
    p.r(hall - 1, 24, hall - 1, 25, "#")
    # Flur: Wagen, Eismaschine, Pflanzen, Lampen
    p.t(3, 14, "K").t(W - 5, 13, "I").t(1, 13, "P").t(W - 2, 15, "P").t(hall - 3, 15, "P").t(hall + 5, 13, "P")
    for x in range(4, W - 3, 6):
        if p.g[15][x] == ",": p.t(x, 15, "o")
    p.t(hall + 1, 14, "5").t(hall + 1, 18, "6").t(hall, 20, "C").t(hall + 2, 22, "P").t(8, 14, "1").t(hall + 12, 14, "3")
    # Aussicht: Palmen, Schirme
    for x in range(2, W - 2, 5):
        if p.g[26][x] in "p:^": p.t(x, 26, "Y" if (x // 5) % 2 else "U")
        if p.g[0][x + 1] == "^": p.t(x + 1, 0 if not pal_ else 0, "Y")
    p.r(0, 0, 0, 2, "e").r(W - 1, 0, W - 1, 2, "e").r(0, 24, 0, 29, "e").r(W - 1, 24, W - 1, 29, "e")
    if north in ("garden", "street"): p.r(0, 0, W - 1, 0, "e")
    # nur der Innenraum: die Aussichtsstreifen (Garten, Pool, Meer, Strasse) liegen auf der Aussenkarte
    p.r(0, 0, W - 1, 1 if pal_ else 2, " ")
    if pal_: p.t(0, 2, "#").t(W - 1, 2, "#")
    p.cut(27)
    p.r(0, 24, 0, 25, "#").r(W - 1, 24, W - 1, 25, "#")
    p.exit(hall + 1)
    bedc = (196, 110, 80) if pal_ else (206, 56, 120)          # Rundgaenge: Palace terrakotta, White Island magenta
    runc = (214, 198, 168) if pal_ else (196, 70, 130)
    wood = (222, 196, 150)
    room = Room(f"Flügel {num}", str(p), floor="wood" if pal_ else "honey", wall="white",
        floors={",": "sandcarpet" if pal_ else "bluecarpet", "=": "deck", "^": "grass", "~": "pond", "_": "asphalt", "w": "pool" if "pool" in (north, south) else "sea",
                "S": "sea", ":": "sand", "p": "paving", ";": "bath"},
        walls={"W": dict(deco=G.window(north, curtain=(226, 214, 190) if pal_ else (150, 152, 160))), "A": dict(deco=G.picture("sea" if pal_ else "abstract")),
               "E": dict(deco=G.door((214, 190, 150) if pal_ else (250, 250, 250), "wood", num=True)), "D": dict(deco=G.door((214, 190, 150), "wood")),
               "M": dict(deco=G.picture("mirror")), "i": dict(deco=G.door(kind="lift"), split=1), "Q": dict(deco=G.picture("plan")), "e": dict(style="hedge"),
               "r": dict(style="lowwall")},
        legend={"B": dict(item=G.bed("west", run=runc, cush=bedc)), "V": dict(item=G.bed("east", run=runc, cush=bedc)), "s": dict(item=F.sofa((226, 214, 190), bedc, "s", 0.15)),
                "d": dict(item=G.piece("board")), "t": dict(item=G.roomitem("toilet"), floor="bath"), "k": dict(item=G.roomitem("sink"), floor="bath"),
                "h": dict(item=G.shower(), floor="bath"), "c": dict(item=F.cases(2)), "g": dict(item=F.who("guest")), "z": dict(item=F.who("clean")),
                "G": dict(floor="deck", walk=True), "T": dict(item=G.roomitem("btable"), floor="deck"), "R": dict(item=F.plant("flowers"), floor="deck"),
                "L": dict(item=G.lounger(0.5, robe=False), floor="deck"), "H": dict(item=G.roomitem("hammock"), floor="deck"), "j": dict(item=G.roomitem("jacuzzi"), floor="deck"),
                "K": dict(item=G.roomitem("hkcart")), "I": dict(item=G.roomitem("ice")), "P": dict(item=F.plant("palm" if pal_ else "ficus")), "o": dict(item=F.lamp("disc"), walk=True),
                "C": dict(item=F.cases(3)), "Y": dict(item=G.tree("palm", 30)), "U": dict(item=G.parasol("white", 22)),
                "S": dict(item=G.roomitem("safe")), "m": dict(item=G.roomitem("minibar")),
                "n": dict(item=F.sofa((226, 214, 190), bedc, "s", 0)), "l": dict(item=G.lounger(0, robe=False), floor="deck")},
        labels={"1": f"Zimmer {num + 101}–{num + 108}", "3": f"Zimmer {num + 109}–{num + 116}", "5": f"Flügel {num}", "6": "Aufzug · Treppenhaus",
                "7": f"Zimmer {num + 102 + 2 * (own or 0)}"})
    room.zone("flur", f"Flügel {num} · Flur", "flur", (1, 13, W - 2, 15), "flur", "putzwagen", "eismaschine")
    room.zone("halle", f"Flügel {num} · Halle mit Aufzug", "halle", (hall, 16, hall + 2, 25), "aufzug", "eingang")
    for z in zones: room.zone(*z)
    for kind, x, y, *extra in spots: room.spot(kind, x * 32, y * 32, *extra)
    return room


def build():
    return {
        "wing-2000": lambda: wing(2000, "palace", "pond", "pool", 21, suites=(1, 6)),
        "wing-3000": lambda: wing(3000, "palace", "pool", "pool", 31, suites=(3,), own=0),      # Zimmer 3102: das eigene Zimmer der Welt (Blick zum Pool Palace)
        "wing-4000": lambda: wing(4000, "palace", "garden", "pool", 41, suites=(5,)),
        "wing-5000": lambda: wing(5000, "palace", "garden", "sea", 51, suites=(0, 2, 7)),
        "wing-6000": lambda: wing(6000, "wi", "pool", "sea", 61),
        "wing-7000": lambda: wing(7000, "wi", "street", "pool", 71),
        "wing-8000": lambda: wing(8000, "wi", "street", "pool", 81),
        "wing-9000": lambda: wing(9000, "wi", "pool", "sea", 91),
    }
