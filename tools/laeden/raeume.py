"""Paket „laeden“: der grosse Souvenirladen von innen (Karte stadt-laden, Tuer an der Parzelle stadt.laden-11).
AUSGEDACHT: Den Laden gibt es nicht; Grundriss, Regale, Umkleide und Hinterzimmer sind erfunden. 1 Feld = rund 1 m.
Bauen:  python tools/ibiza/zusatz.py raum tools/laeden/raeume.py stadt-laden"""
from inroom import Room, Plan, T
import infurn as F, infurn2 as G


def laden():
    p = Plan(24, 17)
    p.north(0, 23, 0, "SSSS·FF·SSSS·MM··SSSS")
    # Hinterzimmer rechts oben: Wand mit Durchgang nach Sueden
    p.r(17, 0, 17, 9, "#")
    p.wall(17, 8, 23, 9, gaps=[(20, 8), (20, 9)])
    p.t(18, 4, "kk").t(22, 4, "k").t(21, 6, "u").t(18, 6, "k")
    # Regale
    p.t(2, 5, "aaaa").t(2, 8, "dddd").t(2, 11, "cccc").t(9, 5, "aaaa").t(9, 8, "bbbb")
    # Mode, Umkleide (Vorhang in der Nordwand), Spiegel
    p.t(9, 11, "h").t(11, 11, "m").t(9, 13, "s").t(12, 13, "k2"[0]).t(15, 5, "m")
    # Kasse
    p.t(18, 12, "rrrr").t(22, 14, "P").t(1, 14, "P")
    p.t(6, 3, "1").t(13, 4, "2").t(19, 7, "3").t(19, 14, "4")
    p.exit(14)
    room = Room("Souvenir Imperio", str(p), floor="stone", wall="cream",
        walls={"S": dict(deco=G.shelf("goods", (236, 228, 210))), "F": dict(deco=G.fridge("drinks")), "M": dict(deco=G.door((224, 99, 76), "curtain"))},
        legend={"a": dict(item=G.gondola("goods")), "b": dict(item=G.gondola("snacks")), "c": dict(item=G.gondola("sun")), "d": dict(item=G.gondola("toys")),
                "h": dict(item=G.clothes("round")), "m": dict(item=G.clothes("mannequin")), "s": dict(item=G.clothes("spinner")), "k": dict(item=G.roomitem("crates")),
                "u": dict(item=F.table("square", (226, 226, 220), chairc=(90, 94, 102), guests=0, sets=False)),
                "r": dict(item=F.counter("white", (250, 246, 236), ["register", "papers", "flowers"], staff=1)), "P": dict(item=F.plant("palm"))},
        labels={"1": "Souvenir Imperio", "2": "Umkleide", "3": "Privat", "4": "Kasse"})
    room.zone("regale", "Souvenir Imperio · Regale", "laden", (1, 3, 12, 12), "regale", "souvenir")
    room.zone("mode", "Souvenir Imperio · Kleider", "laden", (8, 10, 13, 14), "mode")
    room.zone("umkleide", "Souvenir Imperio · Umkleide", "umkleide", (12, 3, 16, 4), "umkleide")
    room.zone("kasse", "Souvenir Imperio · Kasse", "kasse", (17, 11, 22, 15), "kasse")
    room.zone("hinten", "Souvenir Imperio · Hinterzimmer", "lager", (18, 3, 22, 7), "privat")
    return room


def build():
    return {"stadt-laden": laden}


ART = {"stadt-laden": ("laden", ["souvenir", "stadt"])}
