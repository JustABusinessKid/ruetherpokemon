"""Zusatzkarte „stadt-club“ (Paket nachtleben): die Tanzbar „Es Soterrani“ im Keller unter der Parzelle stadt.bar-04 in Sa Penya.
AUSGEDACHT: Den Keller gibt es nicht. Ausfuehren: python tools/ibiza/zusatz.py raum tools/nachtleben/raeume.py stadt-club
(danach: node --test test/ibiza-welt/zusatzkarten.test.mjs). 1 Feld = 1,25 m.
Unten links kommt man die Treppe herunter (Ausgang = zurueck an die Tuer auf stadt), links die Bar, in der Mitte die Tanzflaeche, oben in der Mitte
das DJ-Pult, oben rechts hinter der Kordel die Ecke fuer wichtige Leute, rechts unten die Bank an der Wand. Der Notausgang in der Nordwand ist nur
gemalt: Hinaus (auf die Plaça de sa Drassaneta) und herein fuehren die Punkte nachtleben-notausgang und nachtleben-luke (js/ibiza/nachtleben/club.js)."""
from inroom import Room, Plan, T
import infurn as F, infurn2 as G

NACHT, ROT, GOLD, SCHWARZ = (40, 34, 60), (150, 40, 70), (206, 160, 96), (34, 34, 40)


def club():
    p = Plan(24, 16)
    p.north(0, 23, 0).t(2, 1, "SSSS").t(8, 1, "N").t(11, 1, "MM").t(15, 1, "E").t(18, 1, "LLL")
    # Bar an der Westseite: Tresen mit Hockern nach Osten, Personal dahinter
    p.v(2, 4, "cccccc")
    # DJ-Pult vor der Nordwand, davor die Tanzflaeche
    p.t(10, 4, "ddd")
    p.r(7, 6, 16, 11, "~")
    # Ecke fuer wichtige Leute: Sofas, Tischchen, Kordel davor mit einer Luecke
    p.t(18, 3, "sss").v(22, 4, "uu").t(19, 5, "t")
    p.t(17, 7, "rr").t(20, 7, "rrr")
    # Bank an der Ostwand, zwei Palmen, die kein Licht brauchen
    p.v(22, 9, "bbbb").t(6, 13, "j").t(21, 14, "j")
    # Treppe vom Eingang herunter
    p.r(3, 12, 4, 14, "^")
    p.t(12, 9, "1").t(20, 4, "2").t(4, 6, "3")
    p.exit(4)
    room = Room("Es Soterrani", str(p), floor="darkwood", wall="dark", floors={"^": "stairs", "~": "bw"}, light=0.55,
        walls={"S": dict(deco=G.shelf("bottles", (60, 44, 40), lit=True), split=2), "N": dict(deco=G.picture("neon")), "M": dict(deco=G.picture("mirror"), split=2),
               "E": dict(deco=G.door((70, 110, 80), "wood")), "L": dict(deco=G.picture("abstract"), split=1)},
        legend={"c": dict(item=F.counter("black", (70, 60, 80), "bottles", stools="e", stoolc=ROT, staff=0, sit=0)),
                "d": dict(item=F.counter("black", (40, 42, 48), "decks", staff=0, hgt=16)),
                "s": dict(item=F.sofa(ROT, GOLD, face="s", guests=0)), "u": dict(item=F.sofa(ROT, GOLD, face="w", guests=0)),
                "t": dict(item=F.table("round", SCHWARZ, chairc=ROT, guests=0, seats=0, sets=False)),
                "r": dict(item=G.rail(GOLD, glass=False), floor="darkwood"), "b": dict(item=G.bench((90, 60, 50))), "j": dict(item=F.plant("palm", (60, 44, 40)))},
        labels={"1": "Tanzfläche", "2": "Nur mit Namen", "3": "Bar"})
    room.zone("bar", "Es Soterrani · Bar", "bar", (1, 3, 6, 11), "nachtleben")
    room.zone("tanz", "Es Soterrani · Tanzfläche", "tanzflaeche", (7, 5, 16, 12), "nachtleben")
    room.zone("vip", "Es Soterrani · Ecke für wichtige Leute", "raum", (17, 3, 22, 6), "nachtleben", "vip")
    room.zone("bank", "Es Soterrani · Bank an der Wand", "raum", (17, 8, 22, 13), "nachtleben")
    # Plaetze ohne gemalte Figuren
    room.spot("personal", 1.5 * T, 6.5 * T, "bar")
    room.spot("personal", 11.5 * T, 3.5 * T, "dj")
    room.spot("personal", 18.5 * T, 8.5 * T, "kordel")          # wer die Kordel hebt
    room.spot("notausgang", 15.5 * T, 3.5 * T)
    room.spot("treff", 9.5 * T, 13.5 * T)
    for i, (x, y) in enumerate([(8.5, 7.5), (10.5, 6.5), (12.5, 8.5), (14.5, 7.5), (9.5, 9.5), (11.5, 10.5), (13.5, 10.5), (15.5, 9.5), (8.5, 10.5), (15.5, 6.5), (11.5, 8.5), (13.5, 6.5)]):
        room.spot("tanz", x * T, y * T)
    for x in (9, 12, 15):
        F.lampat(room, x * T, 8.5 * T, "disco")
    return room


def build(): return {"stadt-club": club}


ART = {"stadt-club": ("club", ["nachtleben", "stadt", "tanz"])}
WELT = {"stadt-club": dict(name="Es Soterrani", massstab=1.25)}
