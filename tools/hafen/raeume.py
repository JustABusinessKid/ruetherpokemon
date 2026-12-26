"""Paket hafen: die Yacht „Gran Dividendo“ am Kopf von Yachtsteg 2 (Karte stadt-yacht). ERFUNDEN, wie alle Innenraeume der Stadt: Es gibt keine Vorlage,
nur die uebliche Aufteilung einer Motoryacht, auf eine Ebene gelegt (Bug oben): Bruecke, Sonnendeck mit Whirlpool, Kombuese | Salon | Kabine des Besitzers,
Achterdeck mit der Gangway als Ausgang. 1 Feld = etwa 1,2 m.
Bauen:  python tools/ibiza/zusatz.py raum tools/hafen/raeume.py stadt-yacht"""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "ibiza"))
from inroom import Room, Plan, T
import infurn as F, infurn2 as G

TEAK, WEISS, BLAU = (196, 150, 100), (250, 250, 246), (60, 96, 150)


def yacht():
    p = Plan(21, 34, " ")
    p.r(4, 0, 16, 8, "#").r(5, 3, 15, 6, "+").t(5, 1, "WWWWWWWWWWW")                  # Bruecke im Bug, schmaler als der Rumpf
    p.r(0, 7, 20, 33, "#")
    p.r(1, 9, 19, 14, ".").r(1, 27, 19, 32, ".")                                     # Sonnendeck, Achterdeck (Teak)
    p.r(1, 17, 5, 24, "=").r(7, 17, 13, 24, ":").r(15, 17, 19, 24, "~")              # Kombuese, Salon, Kabine
    for y in (7, 8, 15, 16, 25, 26): p.t(9, y, "..")                                  # Durchgaenge in der Mitte
    p.t(6, 20, "=").t(6, 21, "=").t(14, 20, "~")                                      # Tuer zur Kombuese (zwei Felder), zur Kabine (eins)
    p.t(2, 15, "Q·Q").t(12, 15, "Q·Q·Q").t(7, 25, "Q").t(12, 25, "Q")
    # Bruecke: Pult mit Bildschirmen, Kartentisch, Sessel der Kapitaenin
    p.t(7, 3, "nnnnnnn").t(5, 6, "d").t(15, 5, "c").t(13, 6, "1")
    # Sonnendeck: Bar, Liegen, Whirlpool, Pult fuer die Musik
    p.t(3, 9, "bbbb").v(2, 12, "LL").v(4, 12, "LL").v(6, 12, "LL").t(15, 10, "jj").t(15, 11, "jj").t(17, 14, "mm").t(1, 9, "q").t(19, 9, "q").t(12, 13, "2")
    # Kombuese: Herd, Kuehlschrank, Arbeitsplatte, Spuele, Kisten der Lieferung
    p.t(1, 17, "hhh").t(4, 17, "ff").t(1, 21, "ss").t(1, 19, "u").t(4, 24, "k").t(1, 24, "k").t(3, 23, "4")
    # Salon: Sofas, Tisch, Klavier, Buffet
    p.t(8, 18, "SSS").t(12, 18, "o").t(9, 21, "t").t(12, 17, "y").t(11, 23, "BBB").t(7, 23, "q").t(8, 20, "3")
    # Kabine des Besitzers: Bett, Nachttisch, Schrank, Schreibtisch, Tresor
    p.t(17, 18, "KK").t(17, 19, "KK").t(16, 18, "N").t(19, 17, "w").t(15, 23, "DD").t(19, 23, "i").t(17, 22, "5")
    # Achterdeck: zwei Tische, Sessel, Palmen
    p.t(4, 29, "t").t(16, 29, "t").t(1, 27, "a").t(19, 27, "a").t(1, 32, "q").t(19, 32, "q").t(13, 28, "6")
    p.exit(10)
    room = Room("Gran Dividendo", str(p), floor="deck", wall="white",
        floors={"+": "greywood", "=": "kitchen", ":": "sandcarpet", "~": "bluecarpet"},
        walls={"W": dict(deco=G.window("sea", shaft=False), split=2), "Q": dict(deco=G.picture("sea"))},
        legend={"n": dict(item=F.counter("dark", (60, 62, 70), ["monitor", "papers", "monitor", "monitor"], hgt=13)), "d": dict(item=G.roomitem("desk")),
                "c": dict(item=F.armchair((250, 250, 246), guests=0)), "b": dict(item=F.counter("wood", WEISS, ["bottles", "glasses", "ice", "bottles"], stools="s", staff=1, role="bar", sit=0)),
                "L": dict(item=G.lounger(0, robe=False)), "j": dict(item=G.roomitem("jacuzzi")), "m": dict(item=G.dj()), "q": dict(item=F.plant("palm")),
                "h": dict(item=G.kitchen("stove")), "f": dict(item=G.kitchen("fridge")), "s": dict(item=G.kitchen("steel")), "u": dict(item=G.kitchen("sink")), "k": dict(item=G.roomitem("crates")),
                "S": dict(item=F.sofa(WEISS, BLAU, face="s", guests=0)), "o": dict(item=F.armchair(BLAU, guests=0)), "t": dict(item=F.table("round", WEISS, chairc=TEAK, guests=0)),
                "y": dict(item=G.stand("piano")), "B": dict(item=F.counter("gold", WEISS, ["chafing", "salad", "fruit", "cake", "plates", "glasses"], hgt=13)),
                "K": dict(item=G.bed("king", cush=BLAU)), "N": dict(item=G.roomitem("night")), "w": dict(item=G.roomitem("wardrobe")), "D": dict(item=G.roomitem("desk")), "i": dict(item=G.roomitem("safe")),
                "a": dict(item=F.armchair(WEISS, guests=0))},
        labels={"1": "Brücke", "2": "Sonnendeck", "3": "Salon", "4": "Kombüse", "5": "Kabine des Besitzers", "6": "Achterdeck"})
    for zid, name, rect, tags in (("bruecke", "Brücke", (5, 3, 15, 6), ("bruecke",)), ("sonnendeck", "Sonnendeck", (1, 9, 19, 14), ("deck", "whirlpool")),
                                  ("kombuese", "Kombüse", (1, 17, 5, 24), ("kueche",)), ("salon", "Salon", (7, 17, 13, 24), ("salon", "buffet")),
                                  ("kabine", "Kabine des Besitzers", (15, 17, 19, 24), ("privat", "tresor")), ("achterdeck", "Achterdeck", (1, 27, 19, 32), ("deck", "gangway"))):
        room.zone(zid, f"Gran Dividendo · {name}", "yacht", rect, "yacht", *tags)
    # Plaetze der Besatzung (die Welt besetzt sie) und die Stellen, an denen man etwas tun kann
    for x, y, rolle in ((10.5, 4.6, "kapitaen"), (2.5, 18.6, "koch"), (12.5, 20.5, "steward"), (12.5, 31.5, "wache"), (7.5, 29.5, "matrose")):
        room.spot("personal", x * T, y * T, rolle)
    for x, y, was in ((14.5, 4.5, "horn"), (9.5, 4.5, "steuerrad"), (2.5, 32.5, "badeleiter"), (17.5, 32.5, "klampe"), (10.5, 12.5, "tanzflaeche")):
        room.spot("geraet", x * T, y * T, was)
    return room


def build(): return {"stadt-yacht": yacht}


ART = {"stadt-yacht": ("yacht", ["stadt", "viertel-hafen", "yacht"])}
WELT = {"stadt-yacht": dict(name="Gran Dividendo", massstab=1.2)}
