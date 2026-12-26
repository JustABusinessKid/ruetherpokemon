"""Zusatzkarte „hinterzimmer“ (Paket wetten): Tomeus Wettbuero hinter dem Xtra Time. AUSGEDACHT: Den Raum gibt es nicht, weder im Rundgang noch im Plan.
Ausfuehren: python tools/ibiza/zusatz.py raum tools/wetten/raeume.py hinterzimmer   (danach: node --test test/ibiza-welt/zusatzkarten.test.mjs)
Der Ausgang (Suedwand) ist der Hinterausgang: Er fuehrt in die Mauernische hinter dem Xtra Time (Feld 76/80 der Aussenkarte). Hinein kommt man dort
ueber den Punkt wetten-hintertuer und aus der Bar ueber wetten-privat (beide js/ibiza/wetten/raum.js). 1 Feld = 1 m."""
from inroom import Room, Plan, T
import infurn as F, infurn2 as G

GRUEN, HOLZ, ROT = (46, 107, 90), (150, 110, 70), (120, 40, 50)


def hinterzimmer():
    p = Plan(18, 12)
    p.north(0, 17, 0).t(2, 1, "SSS").t(8, 1, "V").t(11, 1, "D").t(14, 1, "U")
    # Tomeus Tisch mit der Tafel daneben, dahinter der Tresor (die Kasse)
    p.t(2, 4, "fff").t(6, 4, "e").t(1, 3, "i")
    # Sessel vor dem Fernseher
    p.t(8, 4, "o").t(10, 4, "o")
    # Stammtisch und zweiter Tisch, Bank an der Ostwand, Wasserspender, Palme
    p.r(11, 6, 12, 7, "t").r(4, 8, 5, 9, "t")
    p.t(16, 5, "b").t(16, 6, "b").t(16, 9, "E").t(1, 10, "j").t(14, 3, "j")
    p.t(3, 6, "1").t(13, 9, "2")
    p.exit(9)
    room = Room("Hinterzimmer", str(p), floor="oak", wall="green",
        walls={"S": dict(deco=G.shelf("books", HOLZ), split=2), "V": dict(deco=G.picture("tv")), "D": dict(deco=G.picture("dart")), "U": dict(deco=G.picture("clock"))},
        legend={"f": dict(item=F.counter("wood", (236, 228, 210), ["papers", "monitor", "papers"], hgt=13)), "e": dict(item=G.stand("flip")), "i": dict(item=G.roomitem("safe")),
                "o": dict(item=F.armchair(ROT, guests=0, face="n")), "t": dict(item=F.table("round", (226, 196, 150), chairc=GRUEN, guests=0, seats=4, sets=False)),
                "b": dict(item=G.bench(HOLZ)), "E": dict(item=F.kiosk("water")), "j": dict(item=F.plant("palm"))},
        labels={"1": "Tomeus Tisch", "2": "Stammtisch"})
    room.zone("tafel", "Hinterzimmer · Tomeus Tisch", "bar", (1, 3, 7, 6), "wetten", "tafel")
    room.zone("stammtisch", "Hinterzimmer · Stammtisch", "bar", (8, 3, 16, 10), "wetten", "fernseher")
    # Plaetze ohne gemalte Figuren: Tomeu hinter dem Tisch, die Kasse am Tresor
    room.spot("personal", 3.5 * T, 3.6 * T, "buchmacher")
    room.spot("kasse", 1.5 * T, 4.5 * T)
    return room


def build(): return {"hinterzimmer": hinterzimmer}


ART = {"hinterzimmer": ("bar", ["wetten", "hinterzimmer"])}
WELT = {"hinterzimmer": dict(name="Hinterzimmer", massstab=1, tuer=dict(karte="out", at=[76, 80]))}
