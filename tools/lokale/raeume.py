"""Zusatzkarte „stadt-lokal“ (Paket lokale): das feine Restaurant „El Bastió Daurat“ an der Plaça de Vila von innen. AUSGEDACHT: Lokal, Raum und
Aufteilung gibt es nicht. Gastraum mit neun Tischen, Küche hinter einer Glaswand (man sieht hinein), Toilette, Weinkeller hinter der Küche.
Ausführen: python tools/ibiza/zusatz.py raum tools/lokale/raeume.py stadt-lokal   (danach: node --test test/ibiza-welt/zusatzkarten.test.mjs)
Der Ausgang (Südwand) führt zurück an die Tür auf der Stadtkarte (stadt.lokal-07). 1 Feld = 1 m."""
from inroom import Room, Plan, T
import infurn as F, infurn2 as G

HOLZ, GOLD, WEISS, WEIN = (120, 84, 56), (214, 178, 96), (250, 248, 240), (112, 34, 52)


def lokal():
    p = Plan(26, 17)
    p.north(0, 25, 0).t(1, 1, "WW·AA·WW·SSSS·")                       # Gastraum: Fenster zum Platz, Bild, Flaschenregal hinter der Anrichte
    p.t(16, 1, "·····QQ··")                                            # Küche: das Fenster zur Gasse
    p.r(15, 0, 15, 16, "#").v(15, 4, "ggg").v(15, 8, "..")             # Glaswand zur Küche, darunter die Schwingtür
    p.wall(15, 10, 25, 11, gaps=[(22, 10), (22, 11)], deco="·····RR·RR")   # Wand zum Keller und zur Toilette, Weinregale im Keller
    p.r(19, 10, 19, 16, "#").t(15, 13, ".")                             # Toilette | Keller; Tür zur Toilette vom Gastraum
    p.r(16, 3, 24, 9, ":").r(16, 12, 18, 15, "~").r(20, 12, 24, 15, "=").t(22, 10, "^").t(22, 11, "^")
    # Gastraum: neun Tische, Anrichte, Pult des Maître am Eingang
    p.lattice(2, 5, 13, 12, 4, 3, "t")
    p.t(10, 3, "bbbb").t(10, 14, "e").t(1, 14, "j").t(13, 14, "j").t(1, 3, "j")
    # Küche: Herd an der Nordwand (unter dem Fenster bleibt frei), Arbeitsinsel, Spüle, Kühlschrank, Brotwagen
    p.t(16, 3, "hhhh").t(24, 3, "F").t(17, 6, "ssss").v(24, 6, "uu").t(16, 9, "C")
    # Toilette und Keller
    p.t(18, 12, "c").t(16, 15, "w").t(20, 15, "kk").t(24, 14, "f")
    p.t(4, 13, "1").t(19, 8, "2").t(21, 14, "3")
    p.exit(7)
    room = Room("El Bastió Daurat", str(p), floor="herring", wall="cream",
        floors={":": "kitchen", "~": "bath", "=": "darkwood", "^": "stairs"},
        walls={"W": dict(deco=G.window("garden", shaft=True), split=2), "A": dict(deco=G.picture("sea", GOLD), split=2), "S": dict(deco=G.shelf("wine", HOLZ, lit=True), split=2),
               "Q": dict(deco=G.window("garden", shaft=False), split=2), "R": dict(deco=G.shelf("wine", HOLZ), split=2), "g": dict(style="glass")},
        legend={"t": dict(item=F.table("round", WEISS, cloth=WEISS, chairc=WEIN, guests=0, seats=4)),
                "b": dict(item=F.counter("wood", (236, 228, 210), ["bottles", "glasses", "bottles", "plates"], hgt=13)), "e": dict(item=G.stand("lectern")),
                "j": dict(item=F.plant("palm")), "h": dict(item=G.kitchen("stove"), floor="kitchen"), "F": dict(item=G.kitchen("fridge"), floor="kitchen"),
                "s": dict(item=G.kitchen("steel"), floor="kitchen"), "u": dict(item=G.kitchen("sink"), floor="kitchen"), "C": dict(item=G.cart("bread"), floor="kitchen"),
                "c": dict(item=G.roomitem("toilet"), floor="bath"), "w": dict(item=G.roomitem("sink"), floor="bath"), "k": dict(item=G.roomitem("crates"), floor="darkwood"), "f": dict(item=G.kitchen("fridge"), floor="darkwood")},
        labels={"1": "Gastraum", "2": "Küche", "3": "Weinkeller"})
    G.hood(room, 16, 3, 19, 3, (176, 182, 190))
    room.zone("gastraum", "El Bastió Daurat · Gastraum", "lokal", (1, 3, 14, 15), "stadt", "fein")
    room.zone("kueche", "El Bastió Daurat · Küche", "kueche", (16, 3, 24, 9), "stadt", "kueche")
    room.zone("wc", "El Bastió Daurat · Toilette", "wc", (16, 12, 18, 15), "stadt")
    room.zone("keller", "El Bastió Daurat · Weinkeller", "keller", (20, 12, 24, 15), "stadt", "wein")
    # Plätze ohne gemalte Figuren: Kellner an der Anrichte und am Pult, Koch am Herd und (zur Zigarette) im Keller; dazu, was man antippen kann
    for x, y, rolle in ((11.5, 4.5, "kellner"), (9.5, 14.5, "kellner"), (18.5, 4.5, "koch"), (23.5, 13.5, "keller")):
        room.spot("personal", x * T, y * T, rolle)
    room.spot("fenster", 21.5 * T, 3.5 * T)       # Küchenfenster zur Gasse
    room.spot("durchblick", 14.5 * T, 5.5 * T)    # vor der Glaswand: Blick in die Küche
    room.spot("regal", 21.5 * T, 12.5 * T)        # Weinregal
    return room


def build(): return {"stadt-lokal": lokal}


ART = {"stadt-lokal": ("lokal", ["stadt", "fein"])}
WELT = {"stadt-lokal": dict(name="El Bastió Daurat", massstab=1)}
