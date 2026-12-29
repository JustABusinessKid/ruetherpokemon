"""Die Polarlichterhalle von innen (Zusatzkarte park-polarhalle, 90 x 87 Felder = rechteck der JSON, 1 Feld = 1,28 m). Immer dunkel, 13 Grad: gebacken
als Nacht im Eis mit Lichtinseln; das bewegte Polarlicht an der Decke kommt zur Laufzeit.
Aus der JSON: Umriss, Tuerfeld (43/0), Treppe (30/23) und Fahrzeuglift (32/78) der Servicegaenge, die Mittellinien von „Flug ueber die Arktis“ und
„Durch das Eis“ (bis 3 m Hoehe festes Gleis am Boden, darueber Deck-Ebene). Aus dem Auftrag: die vier Kaesten der Innenaufteilung (Themenfahrt 59 x 22 m,
Eisbar 20 x 22 m, Eiswand 23 x 30 m, Forschungslager 20 x 26 m). ALLES ANDERE IST ERFUNDEN: Lage von Stationen, Wartebereichen, Bahnsteigen,
Fahrlinie und Szenen der Themenfahrt, Einrichtung, Wege, Gletscher, die fuenf Projektionsfelder des Flugs, der Gang zum Hotel (Tuer 82/0, aussen
445/258: dieselbe Spalte wie die Hallentuer des Hotels, aussen 445/251).
Station „Durch das Eis“: Das Gleis liegt dort rundum am Boden und umschliesst eine Schleife. Wartebereich und Einstieg liegen deshalb aussen, suedlich
davon; ausgestiegen wird nach innen, der Ausgang fuehrt unter der steigenden Strecke (21-23/76, 3,1 bis 3,7 m) hinaus.
Bauen: python tools/ibiza/zusatz.py park raum tools/park/innen_polar.py park-polarhalle"""
import json, math, pathlib, sys
HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER)); sys.path.insert(0, str(HIER.parent / "ibiza"))
from inroom import T                                   # noqa: E402
import infurn as F, infurn2 as G                       # noqa: E402
import moebel_polar as MP, moebel_polar_gast as MG, moebel_polar_halle as MH    # noqa: E402
from innen_polar_basis import Bau, stellen             # noqa: E402

NACHT = (0.21, 0.27, 0.42)                             # Grundlicht der Halle (Anteil je Farbe): dunkel und blau
BODEN_HOEHE = 3.0                                      # bis hierher liegt ein Gleis am Boden
LIFT = (150, 156, 166)
HOTELTUER = (82, 0)                                    # Tuer zum Hotel in der Nordwand (aussen 445/258)
# Die vier Kaesten der Innenaufteilung (prompt-3d-gesamtpark.md, Kapitel 7), gerechnet mit Geo.kasten: Felder einschliesslich
RIDE, BAR, WAND, LAGER = (19, 18, 64, 34), (68, 18, 83, 34), (47, 54, 64, 77), (67, 55, 81, 75)
FAHRLINIE = [(39, 25), (62, 25), (62, 30), (21, 30), (21, 25)]      # Ecken der Themenfahrt, geschlossen, im Uhrzeigersinn ab Einstieg


def bahnfelder(pts):
    """Felder unter einer Mittellinie -> {(x, y): kleinste Hoehe dort}"""
    aus = {}
    n = len(pts)
    for i in range(n):
        a, b = pts[i], pts[(i + 1) % n]
        k = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) * 8))
        for t in range(k + 1):
            f = (int(a[0] + (b[0] - a[0]) * t / k), int(a[1] + (b[1] - a[1]) * t / k)); hh = a[2] + (b[2] - a[2]) * t / k
            aus[f] = min(aus.get(f, 99), hh)
    return aus


def polarhalle():
    B = Bau("polarhalle"); p = B.p; geo = B.geo
    assert (geo.w, geo.h, geo.tuer) == (90, 87, (43, 0))
    for k, soll in zip(json.loads((HIER / "daten.json").read_text(encoding="utf-8"))["innen"][:4], (WAND, LAGER, BAR, RIDE)):
        assert geo.kasten(*k["at"], k["b"], k["t"]) == soll, (k["name"], geo.kasten(*k["at"], k["b"], k["t"]))
    flug, eis = geo.bahn("bahn-flug"), geo.bahn("bahn-eis")
    ding, boden, wand = B.ding, B.boden, B.wand
    ME, KU, SB, CO = wand(style="metall"), wand(style="kulisse"), wand(style="schneeblock"), wand(style="container")

    # ---------- 1. Gleis am Boden (Durch das Eis bis 3 m) und Bahngraben am Bahnsteig des Flugs ----------
    gleis = ding(None, floor="eis")
    eisfeld = bahnfelder(eis)
    for (x, y), hh in eisfeld.items():
        if hh <= BODEN_HOEHE and p.g[y][x] == ".": p.g[y][x] = gleis
    graben = ding(None, floor="fahrweg")
    for (x, y) in bahnfelder(flug):
        if 2 <= x <= 14 and 7 <= y <= 18: p.g[y][x] = graben

    # ---------- 2. Gletscher am Nordrand, Eingang als Spalte, Gang zum Hotel ----------
    p.fuell(2, 1, 41, 5, "#").fuell(16, 6, 41, 6, "#").fuell(16, 7, 22, 7, "#").fuell(28, 7, 41, 7, "#")
    p.fuell(45, 1, 62, 7, "#").fuell(63, 1, 79, 3, "#").fuell(85, 1, 87, 8, "#")
    p.wandtext(43, 0, "x")
    p.fuell(80, 1, 80, 12, ME).fuell(84, 1, 84, 12, ME)
    p.wandtext(*HOTELTUER, B.tuer("park-polarhotel", "Gang zum Hotel Polarforschungsstation", MP.tuer("gang"), style="metall"))
    for f in ((81, 2), (83, 6), (81, 10)): p.m(*f, ding(F.lamp("lantern"), walk=True, floor="bluecarpet"))
    p.m(83, 3, ding(MP.heizer(), walk=True, floor="bluecarpet")); p.m(81, 7, ding(MP.heizer(), walk=True, floor="bluecarpet")); p.m(83, 11, ding(MP.heizer(), walk=True, floor="bluecarpet"))
    p.fuell(81, 1, 83, 12, boden("bluecarpet"))

    # ---------- 3. Flug ueber die Arktis: Station (Bahnsteig auf 8 m), Wartebereich als Forschungsstation, Ausgang mit Fotodruck ----------
    p.fuell(2, 6, 15, 6, ME).fuell(15, 7, 15, 19, ME).fuell(2, 19, 16, 19, ME)
    p.fuell(16, 20, 16, 39, ME).fuell(2, 39, 16, 39, ME)
    stufen = boden("stairs")
    for f in ((5, 19), (6, 19), (15, 10), (15, 11), (16, 36), (16, 37)): p.g[f[1]][f[0]] = "."
    p.m(5, 19, stufen * 2).m(5, 20, stufen * 2).m(5, 21, stufen * 2).m(15, 10, stufen * 4).m(15, 11, stufen * 4)
    p.wandtext(3, 6, wand(deco=MP.instrumente("mess"), style="metall") * 3); p.wandtext(12, 6, wand(deco=G.lockers((96, 150, 170)), style="metall") * 3)
    p.m(12, 15, ding(MH.pult(), floor="gitter")); p.mv(4, 9, ding(MP.gelaender("rohr"), floor="gitter") * 3); p.mv(4, 14, ding(MP.gelaender("rohr"), floor="gitter") * 3)
    for f in ((6, 9), (6, 16), (12, 10)): p.m(*f, ding(MP.heizer(), walk=True, floor="gitter"))
    p.m(12, 8, ding(MP.kiste("metall"), floor="gitter")).m(2, 11, ding(MP.messgeraet("schrank"), floor="gitter")).m(13, 13, ding(MP.messgeraet("seismo"), floor="gitter")).m(2, 7, ding(MP.kiste("orange"), floor="gitter"))
    p.m(11, 17, ding(MP.fellbank(), floor="gitter") * 3)
    p.fuell(2, 7, 14, 18, boden("gitter"))
    # Wartebereich: Schlange in fuenf Bahnen, dazwischen Karten, Logbuecher, Messgeraete
    seil = lambda: ding(MP.gelaender("seil"), floor="bohle")
    p.m(2, 34, seil() * 12).m(4, 31, seil() * 12).m(2, 28, seil() * 12).m(4, 25, seil() * 12)
    p.mv(4, 20, seil() * 3).mv(7, 20, seil() * 3)
    p.wandtext(2, 19, wand(deco=MP.wandkarte("karte"), style="metall") * 2).wandtext(8, 19, wand(deco=MP.lampe_wand(), style="metall")).wandtext(11, 19, wand(deco=MP.instrumente("funk"), style="metall") * 3)
    p.wandtext(14, 19, wand(deco=MP.bullauge(), split=1, style="metall") * 2)
    for f, it in (((4, 36), MP.kartentisch("karte")), ((9, 36), MP.kartentisch("logbuch")), ((5, 32), MP.messgeraet("schrank")), ((10, 32), MP.funktisch()), ((7, 29), MP.kartentisch("karte")),
                  ((9, 26), MP.funktisch()), ((9, 20), MP.messgeraet("schrank")), ((12, 21), MP.kartentisch("logbuch")), ((12, 38), MP.fellbank())):
        p.m(*f, ding(it, floor="bohle") * (3 if f == (12, 38) else 2))
    for f, it in (((2, 38), MP.ofen()), ((15, 20), MP.ofen()), ((2, 35), MP.kiste("holz")), ((7, 38), MP.messgeraet("seismo")), ((12, 29), MP.messgeraet("theodolit")), ((5, 26), MP.kiste("metall")),
                  ((13, 26), MP.messgeraet("seismo")), ((15, 22), MP.kiste("orange")), ((3, 29), MP.kiste("fass")), ((14, 32), MP.messgeraet("seismo"))):
        p.m(*f, ding(it, floor="bohle"))
    for f in ((8, 22), (3, 27), (11, 27), (5, 30), (3, 33), (12, 33), (7, 36), (13, 36), (13, 23)): p.m(*f, ding(MP.heizer(), walk=True, floor="bohle"))
    p.m(15, 38, ding(MH.messlatte(), floor="bohle"))
    p.fuell(2, 20, 15, 38, boden("bohle"))
    p.m(16, 36, ding(MH.schranke(), walk=True, floor="bohle")).m(16, 37, boden("bohle"))
    # Ausgang: Treppe hinunter, unter der Gletscherkante der Fotodruck
    p.m(24, 8, ding(MH.fotostand()) * 3)

    # ---------- 4. Lichtung am Eingang ----------
    p.m(41, 10, ding(MH.wegweiser())).m(46, 10, ding(MH.lichtmast())).m(50, 9, ding(MP.fellbank(MH.EIS1)) * 3)
    p.m(34, 13, ding(MH.eisblock("turm")) * 2).m(54, 15, ding(MH.eisblock("brocken")) * 2).m(36, 8, ding(MH.eisblock("brocken"))).m(56, 8, ding(MH.eisblock("turm")))

    # ---------- 5. Die Legende des Nordlichts (Themenfahrt) ----------
    x0, y0, x1, y1 = RIDE
    p.fuell(x0, y0, x1, y0, KU).fuell(x0, y1, x1, y1, "#").fuell(x0, y0, x0, y1, "#").fuell(x1, y0, x1, y1, "#")
    for f in ((47, 18), (48, 18), (39, 18), (40, 18), (31, 18)): p.g[f[1]][f[0]] = "."
    p.fuell(27, 19, 27, 23, KU).fuell(33, 19, 33, 23, KU).fuell(28, 23, 32, 23, KU).fuell(38, 19, 38, 24, KU).fuell(52, 19, 52, 23, KU)
    p.m(30, 23, B.tuer("park-gaenge", geo.treppen[0][2], MP.tuer("treppe"), style="kulisse"), auf=KU)
    # Ausgang: Gelaender lenken aus dem Tor (39-40/18) nach Osten am Stand mit Fotodruck und Souvenirs vorbei
    p.mv(38, 14, ding(MP.gelaender("rohr")) * 4).m(39, 14, ding(MP.gelaender("rohr")) * 2).m(41, 14, ding(MH.fotostand()) * 2).m(43, 14, ding(MP.souvenirregal("souvenir")) * 2)
    # Trennwand zwischen den beiden Fahrspuren und zwischen den Szenen 2, 3 und 4: Man sieht immer nur die Szene, an der man gerade vorbeifaehrt
    p.fuell(22, 26, 61, 26, KU).fuell(49, 27, 49, 29, KU).fuell(37, 27, 37, 29, KU)
    p.wandtext(22, 26, wand(deco=MH.kulissenwand("himmel"), style="kulisse") * 15).wandtext(38, 26, wand(deco=MH.kulissenwand("berge"), style="kulisse") * 11).wandtext(50, 26, wand(deco=MH.kulissenwand("dorf"), style="kulisse") * 12)
    weg = boden("fahrweg")
    p.fuell(21, 25, 62, 25, weg).fuell(21, 30, 62, 30, weg).fuell(21, 26, 21, 29, weg).fuell(62, 26, 62, 29, weg)
    # Personalraum hinter der Kulissentuer
    p.m(31, 18, ding(MP.kulissentuer("kulisse", "personal"), walk=True, floor="stahl"))
    p.wandtext(28, 18, wand(deco=G.lockers((96, 150, 170)), style="metall") * 2)
    p.m(32, 19, ding(G.roomitem("desk"), floor="stahl")).m(28, 22, ding(MP.kiste("metall"), floor="stahl")).m(28, 20, ding(F.kiosk("water"), floor="stahl"))
    p.fuell(28, 19, 32, 22, boden("stahl"))
    # Warteraum (Erzaehlstube), Ausgangsspur, Bahnsteig
    p.mv(41, 19, ding(MP.gelaender("seil"), floor="dunkelbohle") * 4).m(43, 21, ding(MP.gelaender("seil"), floor="dunkelbohle") * 2).m(45, 21, ding(MP.kartentisch("logbuch"), floor="dunkelbohle") * 2).m(47, 21, ding(MP.gelaender("seil"), floor="dunkelbohle") * 2).m(49, 21, ding(MP.messgeraet("seismo"), floor="dunkelbohle")).m(50, 21, ding(MP.gelaender("seil"), floor="dunkelbohle") * 2)
    p.m(49, 19, ding(MP.fellbank(), floor="dunkelbohle") * 3).m(42, 19, ding(MP.ofen(), floor="dunkelbohle"))
    p.m(45, 23, ding(MP.heizer(), walk=True, floor="dunkelbohle")).m(50, 23, ding(MP.heizer(), walk=True, floor="dunkelbohle"))
    p.wandtext(42, 18, wand(deco=MH.kulissenwand("himmel"), style="kulisse") * 2).wandtext(44, 18, wand(deco=MP.wandkarte("karte"), style="kulisse") * 3).wandtext(49, 18, wand(deco=MP.instrumente("mess"), style="kulisse") * 3)
    p.fuell(39, 19, 51, 23, boden("dunkelbohle"))
    p.m(42, 24, ding(MH.schranke(), walk=True, floor="stahl")).m(46, 24, ding(MH.pult(), floor="stahl")).fuell(39, 24, 51, 24, boden("stahl"))
    # Szene 1: Dorf im Schnee
    p.wandtext(53, 18, wand(deco=MH.kulissenwand("dorf"), style="kulisse") * 11)
    hu = lambda: ding(MH.huette(), floor="schnee")
    for f in ((54, 20), (58, 19), (61, 21)): p.m(f[0], f[1], hu() * 2); p.g[f[1] + 1][f[0]] = p.g[f[1] + 1][f[0] + 1] = p.g[f[1]][f[0]]
    for f in ((53, 19), (57, 22), (63, 19), (63, 27), (54, 19)): p.m(*f, ding(MH.tanne(), floor="schnee"))
    p.m(56, 23, ding(MH.figur("dorf"), floor="schnee")).m(60, 24, ding(MH.figur("dorf"), floor="schnee")).m(63, 23, ding(MH.schneewehe(), floor="schnee"))
    # Szene 2: Grossmutter erzaehlt am Feuer (Zuschauer kommen von Sueden, Spur y = 30)
    p.m(50, 27, hu() * 2); p.g[28][50] = p.g[28][51] = p.g[27][50]
    p.m(53, 28, ding(MH.figur("grossmutter"), floor="schnee")).m(55, 28, ding(MH.feuer(), floor="schnee"))
    for f in ((54, 29), (56, 29), (57, 28)): p.m(*f, ding(MH.figur("kind"), floor="schnee"))
    p.m(59, 28, ding(MH.tanne(), floor="schnee")).m(60, 29, ding(MH.schneewehe(), floor="schnee") * 2)
    # Szene 3: Der Fuchs schlaegt Funken aus dem Schnee
    fu = ding(MH.fuchs(), floor="schnee"); p.mr(40, 28, 44, 29, fu)
    p.m(46, 28, ding(MH.schneewehe(), floor="schnee") * 2).m(48, 29, ding(MH.tanne(), floor="schnee")).m(38, 28, ding(MH.tanne(), floor="schnee"))
    for f in ((41, 32), (45, 33), (49, 32), (53, 33), (58, 32)): p.m(*f, ding(MH.tanne(), floor="schnee"))
    p.m(43, 33, ding(MH.schneewehe(), floor="schnee")).m(55, 32, ding(MH.schneewehe(), floor="schnee") * 2)
    # Szene 4: Reiter am Himmel
    p.mr(24, 27, 35, 29, ding(MH.reiter(4), walk=True, floor="schnee"))
    for f in ((36, 29), (23, 29)): p.m(*f, ding(MH.tanne(), floor="schnee"))
    p.m(25, 32, ding(MH.schneewehe(), floor="schnee") * 2).m(30, 33, ding(MH.schneewehe(), floor="schnee")).m(34, 32, ding(MH.schneewehe(), floor="schnee") * 2)
    p.m(22, 32, ding(MH.tanne(), floor="schnee")).m(38, 32, ding(MH.tanne(), floor="schnee"))
    # Szene 5: Forscher erklaeren die Sonne
    p.wandtext(21, 18, wand(deco=MH.sonnentafel(), style="kulisse") * 3)
    p.mr(22, 21, 24, 22, ding(MH.sonnenmodell(), floor="stahl"))
    p.m(21, 23, ding(MH.figur("forscher", (226, 116, 52)), floor="stahl")).m(25, 23, ding(MH.figur("forscher", (60, 110, 170)), floor="stahl"))
    p.m(25, 19, ding(MP.messgeraet("schrank"), floor="stahl") * 2).m(20, 19, ding(MP.kiste("metall"), floor="stahl"))
    p.fuell(20, 19, 26, 24, boden("stahl"))
    # Szene 6: gemeinsames Finale unter dem Licht (Lichtbogen ueber der Fahrlinie)
    for f, a in (((28, 24), "dorf"), ((29, 24), "kind"), ((30, 24), "musiker"), ((31, 24), "grossmutter"), ((32, 24), "forscher"), ((34, 22), "dorf"), ((35, 23), "kind"), ((36, 23), "musiker"), ((37, 21), "dorf")):
        p.m(*f, ding(MH.figur(a), floor="schnee"))
    p.m(35, 20, ding(MH.tanne(), floor="schnee")).m(34, 19, ding(MH.schneewehe(), floor="schnee"))
    p.fuell(20, 19, 63, 33, boden("schnee"))                      # alles Uebrige in der Fahrt: Kunstschnee, begehbar fuer Wartung und Raeumung

    # ---------- 6. Eisbar: eigener Kaelteraum aus Eis, Umhaenge am Einlass ----------
    x0, y0, x1, y1 = BAR
    p.kasten(x0, y0, x1, y1, SB)
    p.g[20][68] = "."; p.m(68, 20, ding(MP.durchgang("eis"), walk=True, floor="stahl"))
    p.wandtext(68, 30, wand(deco=MP.abholfenster_oben(), style="schneeblock"))
    p.fuell(73, 19, 73, 22, SB).fuell(69, 22, 72, 22, SB); p.g[22][70] = "."; p.m(70, 22, ding(MP.durchgang("eis"), walk=True, floor="eisglatt"))
    p.wandtext(69, 18, wand(deco=MP.haken("umhang"), style="metall") * 4)
    p.m(72, 21, ding(MP.kiste("holz"), floor="stahl")); p.fuell(69, 19, 72, 21, boden("stahl"))
    p.wandtext(75, 18, wand(deco=MH.glasregal(), style="schneeblock") * 7)
    p.m(75, 20, ding(MH.eistheke(), floor="eisglatt") * 7)
    et = ding(MH.eistisch(), floor="eisglatt", split=1)
    for f in ((71, 26), (76, 24), (80, 24), (72, 30), (76, 29)): p.m(*f, et)
    p.m(82, 23, ding(MH.eisfigur("baer"), floor="eisglatt")).m(69, 24, ding(MH.eisfigur("kristall"), floor="eisglatt")).m(69, 28, ding(MH.eisfigur("thron"), floor="eisglatt"))
    p.m(76, 33, ding(MH.eisfigur("schlitten"), floor="eisglatt"))
    # Rueckraum: Warenaufzug, Muellschleuse, Arbeitstisch; Kuehlzelle fuer die Eisglaeser als eigener Raum (Tuer 81/31), daneben die Spuelkueche
    p.fuell(78, 27, 78, 33, SB).fuell(79, 27, 82, 27, SB); p.g[30][78] = "."; p.m(78, 30, ding(MP.durchgang("eis"), walk=True, floor="kitchen"))
    p.wandtext(79, 27, wand(deco=G.door(LIFT, "lift"), style="schneeblock")).wandtext(80, 27, wand(deco=MP.muellschleuse(), style="schneeblock")).wandtext(81, 27, wand(deco=MH.glasregal(), style="schneeblock") * 2)
    p.m(80, 29, ding(G.kitchen("steel"), floor="kitchen") * 2)
    p.fuell(80, 31, 82, 31, SB).fuell(80, 32, 80, 33, SB); p.g[31][81] = "."; p.m(81, 31, ding(MP.durchgang("kuehl"), walk=True, floor="bath"))
    p.wandtext(82, 31, wand(deco=MH.glasregal(), style="schneeblock")); p.mv(82, 32, ding(MG.kuehlregal(), floor="bath") * 2); p.fuell(81, 32, 82, 33, boden("bath"))
    p.m(79, 33, ding(G.kitchen("sink"), floor="kitchen")); p.fuell(79, 28, 82, 33, boden("kitchen"))
    p.fuell(69, 19, 82, 33, boden("eisglatt"))

    # ---------- 7. Die Eiswand (Kletterpark, abgegrenzt) ----------
    x0, y0, x1, y1 = WAND
    p.kasten(x0, y0, x1, y1, SB); p.g[54][55] = p.g[54][56] = "."
    gr = lambda: wand(deco=MH.griffe())
    p.wandtext(48, 54, gr() * 7).wandtext(57, 54, gr() * 7)                   # niedrige Kletterwand innen an der Nordseite
    for tx, ty, tw in ((50, 57, 3), (59, 57, 3), (50, 66, 3), (59, 66, 3), (54, 61, 4)):
        p.mr(tx, ty, tx + tw - 1, ty + 1, "#"); p.m(tx, ty + 2, gr() * tw)
    ru = lambda: ding(MH.rutsche(), floor="gummi")
    p.mv(49, 58, ru() * 3).mv(62, 58, ru() * 3).m(53, 68, ding(MH.rutsche((150, 220, 250)), floor="gummi") * 3)
    p.m(55, 64, ding(MH.kletternetz(), floor="gummi") * 2).mv(48, 62, ding(MH.kletternetz(), floor="gummi") * 1)
    ig = ding(MH.iglu(), floor="gummi"); p.mr(48, 72, 49, 73, ig)
    p.mr(61, 71, 62, 72, ding(MH.iglu(), floor="gummi"))
    for f in ((51, 72), (53, 72), (52, 73), (57, 72), (58, 73), (59, 71)): p.m(*f, ding(MH.eisblock("scholle"), floor="gummi"))      # Balancieren von Scholle zu Scholle
    p.m(52, 55, ding(MP.kiste("orange"), floor="gummi")).m(62, 65, ding(MH.kletternetz(), floor="gummi") * 2)
    p.m(57, 75, ding(MP.fellbank(MH.EIS1), floor="gummi") * 5).m(48, 55, ding(MP.fellbank(MH.EIS1), floor="gummi") * 3).m(62, 75, ding(MH.eisblock("brocken"), floor="gummi") * 2)
    p.m(55, 72, ding(MH.lichtmast((220, 240, 255), 190, 1.0), floor="gummi")).m(63, 55, ding(MH.lichtmast((220, 240, 255), 170, 0.9), floor="gummi")).m(48, 68, ding(MH.lichtmast((200, 230, 255), 150, 0.8), floor="gummi"))
    p.m(53, 75, ding(MH.schneewehe(), floor="gummi") * 2).m(63, 62, ding(MH.eisblock("turm"), floor="gummi"))
    p.fuell(48, 55, 63, 76, boden("gummi")); p.m(55, 54, boden("gummi") * 2)

    # ---------- 8. Das Forschungslager: vier Mitmachstationen ----------
    for f in ((67, 55), (81, 55), (67, 75), (81, 75), (74, 55)): p.m(*f, ding(MP.flagge(MP.ORANGE if f[0] != 74 else MP.ROT), floor="schnee"))
    bo = ding(MH.bohrturm(), floor="schnee"); p.mr(68, 57, 69, 58, bo)
    p.m(71, 58, ding(MH.kerntisch(), floor="schnee") * 2).m(73, 56, ding(MP.kiste("metall"), floor="schnee")).m(71, 60, ding(MH.lichtader(), walk=True, floor="schnee") * 3)
    p.kasten(75, 56, 80, 59, CO); p.g[59][77] = p.g[59][78] = "."
    p.wandtext(76, 56, wand(deco=MP.instrumente("funk"), style="container") * 4)
    p.m(76, 57, ding(MP.funktisch(), floor="stahl") * 2).m(79, 57, ding(MP.messgeraet("schrank"), floor="stahl")); p.fuell(76, 57, 79, 58, boden("stahl")); p.m(77, 59, boden("stahl") * 2)
    p.m(80, 61, ding(MH.antenne(), floor="schnee"))
    ze = lambda c: ding(MH.zelt(c), floor="schnee")
    z1, z2 = ze(MP.ORANGE), ze((70, 130, 170)); p.mr(69, 63, 70, 64, z1); p.mr(78, 63, 79, 64, z2)
    p.m(74, 64, ding(MP.laterne((255, 170, 80), 130, 1.0, "feuer"), floor="schnee")).m(73, 66, ding(MP.fellbank(), floor="schnee") * 3).m(71, 66, ding(MP.schlitten(), floor="schnee") * 2)
    p.m(76, 62, ding(MP.kiste("orange"), floor="schnee")).m(72, 62, ding(MP.messgeraet("mast"), floor="schnee"))
    p.mr(69, 69, 72, 72, ding(MH.polarring(), walk=True, floor="eis"))
    for f in ((68, 69), (73, 69), (68, 72), (73, 72)): p.m(*f, ding(MH.lichtpult(), floor="schnee"))
    p.m(75, 68, ding(MH.spurentafel(), floor="schnee") * 2)
    p.m(75, 70, ding(MH.faehrte("fuchs"), walk=True, floor="schnee") * 5).m(75, 72, ding(MH.faehrte("baer"), walk=True, floor="schnee") * 5)
    p.mv(77, 73, ding(MH.faehrte("hase"), walk=True, floor="schnee") * 2).m(78, 74, ding(MH.faehrte("rentier"), walk=True, floor="schnee") * 3)
    p.m(80, 69, ding(MH.tier("polarfuchs"), floor="schnee")).m(80, 71, ding(MH.tier("eisbaer"), floor="schnee")).m(75, 74, ding(MH.tier("schneehase"), floor="schnee")).m(81, 73, ding(MH.tier("rentier"), floor="schnee"))
    p.fuell(67, 55, 81, 75, boden("schnee"))

    # ---------- 9. Durch das Eis: Station aussen an der Suedkurve, Ausstieg nach innen, Gletscher in der Schleife, Fahrzeuglift ----------
    for x in range(6, 17):                                          # Gleisbett zwischen den beiden Bahnsteigkanten
        for y in (77, 78): p.g[y][x] = graben
    # Bahnsteig Einstieg (Zeile 79), durch die Wand getrennt vom Wartebereich, einem geschlossenen Raum mit Metallwaenden
    p.fuell(2, 80, 21, 80, ME).fuell(21, 81, 21, 85, ME).fuell(17, 78, 17, 79, ME); p.wandtext(2, 86, ME * 20)
    for f in ((4, 80), (5, 80), (21, 84), (21, 85)): p.g[f[1]][f[0]] = "."
    p.m(16, 79, ding(MH.pult(), floor="gitter")).m(3, 78, ding(MP.gelaender("rohr"), floor="gitter") * 3); p.fuell(2, 78, 16, 79, boden("gitter"))
    p.m(4, 80, ding(MH.schranke(), walk=True, floor="bohle")).m(5, 80, boden("bohle")); p.m(21, 84, boden("bohle")).m(21, 85, boden("bohle"))
    p.wandtext(7, 80, wand(deco=MP.wandkarte("karte"), style="metall") * 3).wandtext(10, 80, wand(deco=MP.lampe_wand(), style="metall")).wandtext(15, 80, wand(deco=MP.instrumente("wetter"), style="metall") * 3).wandtext(18, 80, wand(deco=MP.wandkarte("tafel"), style="metall") * 2)
    # Zeile 83 trennt die Schlange (84-85) von der Stube (81-82): Seile, Messgeraete, Logbuch, Funk
    seil = lambda: ding(MP.gelaender("seil"), floor="bohle")
    p.m(4, 83, seil() * 4).m(8, 83, ding(MP.messgeraet("schrank"), floor="bohle") * 2).m(10, 83, seil() * 2).m(12, 83, ding(MP.kartentisch("logbuch"), floor="bohle") * 2).m(14, 83, seil() * 4).m(18, 83, ding(MP.funktisch(), floor="bohle") * 2).m(20, 83, seil())
    p.m(6, 81, ding(MH.messlatte(), floor="bohle")).m(8, 81, ding(MP.fellbank(), floor="bohle") * 2).m(11, 81, ding(MP.ofen(), floor="bohle")).m(13, 81, ding(MP.fellbank(), floor="bohle") * 3)
    p.m(18, 81, ding(MP.messgeraet("seismo"), floor="bohle")).m(19, 81, ding(MP.kartentisch("karte"), floor="bohle") * 2)
    for f in ((5, 82), (12, 82), (7, 85), (13, 85), (19, 85)): p.m(*f, ding(MP.heizer(), walk=True, floor="bohle"))
    p.fuell(2, 81, 20, 85, boden("bohle"))
    # Bahnsteig Ausstieg (Zeilen 75-76, innen), Steg unter der steigenden Strecke hinaus zum Fotostand
    p.m(7, 74, ding(MP.gelaender("rohr")) * 6).m(14, 74, ding(MP.gelaender("rohr")) * 7)
    p.fuell(6, 75, 23, 75, boden("gitter")).fuell(7, 76, 18, 76, boden("gitter"))
    p.m(24, 77, ding(MH.fotostand(), floor="gitter") * 2).m(27, 79, ding(MP.gelaender("rohr")) * 2)
    p.fuell(21, 76, 25, 79, boden("gitter")).fuell(26, 78, 28, 78, boden("gitter"))
    # Gletscher in der Schleife: festgefrorene Schneeraupe, Spalten, Lichtadern (vom Zug aus zu sehen, begehbar nur fuer Wartung und Raeumung)
    spalt = ding(None, floor="spalte")
    for f in [(9, 66), (10, 66), (11, 66), (11, 67), (12, 67), (13, 67)] + [(x, 72) for x in range(14, 18)] + [(17, 71), (18, 71)]: p.m(*f, spalt)
    p.mr(10, 69, 12, 70, ding(MG.schneeraupe())); p.m(7, 71, ding(MH.eisblock("turm"))).m(9, 72, ding(MH.eisblock("scholle"))).m(15, 69, ding(MH.eisblock("turm"))).m(11, 65, ding(MH.eisblock("turm")))
    p.m(10, 72, ding(MH.lichtader(), walk=True) * 3).mv(8, 67, ding(MH.lichtader((130, 250, 200)), walk=True) * 3).m(14, 70, ding(MH.lichtader((170, 150, 255)), walk=True) * 2)
    for f in ((31, 75), (32, 75), (34, 75), (31, 76), (34, 76), (31, 77), (34, 77), (33, 78), (34, 78)): p.m(*f, "#")
    p.m(33, 75, ding(MP.kulissentuer("eisfels", "fahrzeuglift"), walk=True, floor="stahl"))
    p.m(32, 78, B.tuer("park-gaenge", geo.treppen[1][2], MP.tuer("lift")))
    p.fuell(32, 76, 33, 77, boden("stahl"))

    # ---------- 10. Offenes Eis: Projektionsfelder des Flugs, Spalten, Lichtadern, Spots ----------
    sp = ding(None, floor="spalte")
    for x in range(49, 59): p.m(x, 46, sp)
    for x in range(56, 64): p.m(x, 47, sp)
    p.g[46][53] = "."; p.m(53, 46, boden("deck"))
    for x in range(20, 27): p.m(x, 44 + (x - 20) // 3, sp)
    for f in ((72, 14), (73, 15), (74, 15), (75, 16)): p.m(*f, sp)
    for y in range(44, 51): p.m(3 + (y - 44) // 3, y, sp)
    for f, a in (((47, 41), "scholle"), ((51, 43), "scholle"), ((58, 41), "scholle"), ((62, 44), "scholle"), ((50, 50), "scholle"), ((60, 51), "scholle"), ((72, 5), "turm"), ((75, 4), "turm"),
                 ((66, 5), "brocken"), ((64, 4), "turm"), ((69, 4), "turm"), ((76, 9), "scholle"), ((68, 10), "scholle"), ((71, 11), "brocken"), ((86, 10), "turm"), ((87, 11), "brocken"), ((86, 22), "brocken"), ((85, 45), "turm"),
                 ((23, 49), "turm"), ((27, 58), "brocken"), ((20, 60), "turm"), ((36, 62), "brocken"), ((38, 70), "turm"), ((5, 56), "brocken"), ((3, 60), "turm"), ((60, 83), "brocken"),
                 ((30, 84), "turm"), ((46, 84), "brocken"), ((72, 84), "turm"), ((86, 84), "brocken"), ((28, 40), "brocken"), ((25, 66), "brocken"), ((86, 66), "turm")):
        p.m(*f, ding(MH.eisblock(a)))
    # Mitte des Eises: Robben am Wasserloch, ziehende Rentiere, Wetterstation der Expedition
    for f in ((29, 48), (30, 48), (28, 49), (29, 49), (30, 49)): p.m(*f, sp)
    for f, a in (((32, 48), "robbe"), ((31, 50), "robbe"), ((17, 49), "rentier"), ((16, 47), "rentier"), ((20, 48), "rentier"), ((34, 52), "polarfuchs")): p.m(*f, ding(MH.tier(a)))
    p.m(29, 60, ding(MP.messgeraet("mast"))).m(30, 61, ding(MP.kiste("metall")) * 2).m(34, 60, ding(MP.messgeraet("seismo"))).m(28, 62, ding(MP.flagge())).m(35, 63, ding(MP.flagge())); p.mr(30, 63, 31, 64, ding(MH.zelt((70, 130, 170))))
    for f, n in (((48, 38), 4), ((58, 37), 3), ((70, 38), 4), ((80, 37), 3), ((85, 26), 1), ((85, 50), 1), ((45, 60), 1), ((45, 70), 1), ((66, 60), 1), ((66, 70), 1), ((40, 81), 4), ((52, 80), 3),
                 ((70, 81), 4), ((20, 14), 1), ((30, 10), 3), ((60, 14), 4), ((75, 13), 3), ((65, 8), 3), ((18, 45), 1), ((28, 55), 3), ((22, 63), 3), ((36, 66), 1), ((4, 42), 1), ((6, 52), 1), ((24, 83), 3)):
        p.m(*f, ding(MH.lichtader([MP.CYAN, (130, 250, 200), (170, 150, 255)][(f[0] + f[1]) % 3]), walk=True) * n) if n > 1 else p.mv(f[0], f[1], ding(MH.lichtader(MP.CYAN), walk=True) * 3)
    for f in ((49, 13), (66, 38), (86, 30), (86, 60), (66, 82), (10, 60), (44, 52), (36, 56), (84, 40), (77, 11), (46, 80), (19, 42)): p.m(*f, ding(MH.lichtmast()))
    for f in ((66, 37), (45, 78), (85, 38), (19, 39)): p.m(*f, ding(MH.wegweiser()))
    ba = lambda: ding(MH.baerenbild(), walk=True, floor="schnee")
    p.mr(70, 42, 75, 45, ba()); p.mr(78, 47, 83, 51, ba())
    p.m(77, 79, ding(None, floor="glasboden") * 3).m(77, 80, ding(None, floor="glasboden") * 3).m(80, 80, ding(MH.eisblock("scholle")))
    # Bodenarten des offenen Eises (was bleibt, ist blankes Gletschereis)
    firn = boden("firn")
    for re in ((16, 8, 41, 12), (36, 8, 56, 17), (42, 1, 44, 7), (17, 13, 18, 53), (53, 13, 87, 17), (65, 18, 67, 39), (44, 36, 87, 39), (84, 18, 87, 78), (65, 40, 66, 79), (44, 40, 46, 79),
               (22, 79, 87, 81), (22, 77, 26, 78)): p.fuell(*re, firn)
    p.fuell(46, 40, 64, 52, boden("packeis")); p.fuell(68, 40, 83, 53, boden("schnee")); p.fuell(63, 4, 79, 12, boden("schnee"))

    r = B.raum("Polarlichterhalle", floor="eis", wall="eisfels", nacht=NACHT, ausgang=MP.tuer("spalte"))
    r.schimmer, r.schimmer_arten = 0.75, {"eis", "schnee", "firn", "packeis", "spalte"}
    offen = lambda x, y: 0 <= y < r.h and 0 <= x < r.w and r.kind[y][x] in ("eis", "schnee", "firn", "packeis") and r.g[y][x] in ".P"
    MH.gleise(r, [("eis", eis), ("flug", flug)], offen)
    MH.leitschiene(r, FAHRLINIE); MH.sicherheitslinie(r, {(x, y) for y in range(7, 19) for x in range(2, 15) if r.kind[y][x] == "fahrweg"}, (2, 7, 14, 18))
    for rahmen in ((2, 79, 16, 79), (6, 75, 18, 76)): MH.sicherheitslinie(r, {(x, y) for y in (77, 78) for x in range(6, 17)}, rahmen)
    for a, b in (((52, 58), (59, 58)), ((52, 67), (59, 67)), ((51, 59), (51, 66)), ((60, 59), (60, 66)), ((52, 57.7), (54.2, 61.6)), ((56.8, 61.6), (59.2, 66.4))): MH.haengebruecke(r, *a, *b)
    MH.polarlicht(r, 27, 22, 38, 25, seed=5); MH.polarlicht(r, 2, 41, 6, 61, seed=2, staerke=0.9); MH.polarlicht(r, 68, 68, 73, 73, seed=8, staerke=0.8)
    MH.sterne(r, 36, 80, 86, 85)
    # Lichtinseln ohne eigenes Moebel: Eingangsspalte, Bahnsteige, Bar, Themenfahrt
    for px, py, rad, col, k in ((43.5, 4, 150, (170, 230, 255), 0.9), (8, 12, 220, (190, 220, 255), 0.55), (9, 28, 260, (255, 200, 140), 0.5), (45, 22, 170, (255, 196, 130), 0.55),
                                (76, 27, 230, (120, 190, 255), 0.5), (6, 83, 170, (255, 200, 140), 0.55), (13, 83.5, 190, (255, 200, 140), 0.55), (19, 83, 150, (255, 200, 140), 0.55), (9, 78.5, 200, (190, 220, 255), 0.5), (14, 77, 170, (190, 220, 255), 0.45), (22, 77.5, 130, (190, 220, 255), 0.5), (12, 69, 200, (110, 200, 255), 0.35), (11, 75.8, 170, (190, 220, 255), 0.4), (29.5, 49, 150, (150, 215, 255), 0.6), (19, 50, 130, (190, 220, 255), 0.45), (32, 61, 150, (200, 226, 255), 0.5), (58, 21, 150, (150, 180, 255), 0.45), (30, 28, 170, (150, 200, 255), 0.35),
                                (42, 29, 130, (255, 210, 150), 0.3), (54, 29, 170, (255, 200, 140), 0.35), (31, 29, 190, (150, 210, 255), 0.35), (42, 15.5, 120, (190, 220, 255), 0.5), (30, 20.5, 90, (255, 226, 190), 0.6), (82.5, 6, 130, (255, 206, 140), 0.7), (82.5, 11, 90, (255, 206, 140), 0.5), (4, 9, 130, (190, 220, 255), 0.6), (12, 11, 150, (190, 220, 255), 0.6), (12, 17, 120, (255, 206, 140), 0.6), (56, 60, 190, (170, 215, 255), 0.55), (56, 69, 190, (170, 215, 255), 0.45)):
        r.glow(px * T, py * T, rad, col, k)

    # ---------- Bereiche ----------
    Z = r.zone
    Z("spalte", "Polarlichterhalle · Gletscherspalte (Eingang)", "eingang", (41, 0, 45, 7), "eingang")
    Z("lichtung", "Polarlichterhalle · Lichtung am Eingang", "platz", (36, 8, 56, 17), "treffpunkt")
    Z("hotelgang", "Polarlichterhalle · Temperierter Gang zum Hotel", "flur", (80, 0, 84, 12), "hotel", "warm")
    Z("flug-station", "Flug über die Arktis · Station", "bahnsteig", (2, 6, 15, 19), "bahn-flug", "station")
    Z("flug-warte", "Flug über die Arktis · Wartebereich Forschungsstation", "wartebereich", (2, 20, 16, 39), "bahn-flug", "warm", "warten")
    Z("flug-ausgang", "Flug über die Arktis · Ausgang und Fotodruck", "ausgang", (16, 7, 35, 12), "bahn-flug", "foto")
    Z("flug-packeis", "Flug über die Arktis · Projektionsfeld Packeis", "projektion", (46, 40, 64, 52), "bahn-flug")
    Z("flug-eisbaeren", "Flug über die Arktis · Projektionsfeld Eisbären", "projektion", (68, 40, 83, 53), "bahn-flug")
    Z("flug-gletscher", "Flug über die Arktis · Projektionsfeld Gletscherabbruch", "projektion", (63, 1, 79, 12), "bahn-flug")
    Z("flug-polarnacht", "Flug über die Arktis · Projektionsfeld Polarnacht", "projektion", (36, 80, 87, 85), "bahn-flug")
    Z("flug-nordlicht", "Flug über die Arktis · Projektionsfeld Nordlicht", "projektion", (2, 40, 7, 62), "bahn-flug")
    Z("legende", "Die Legende des Nordlichts", "themenfahrt", RIDE, "legende")
    Z("legende-warte", "Die Legende des Nordlichts · Wartebereich Erzählstube", "wartebereich", (41, 19, 51, 23), "legende", "warm", "warten")
    Z("legende-einstieg", "Die Legende des Nordlichts · Einstieg", "bahnsteig", (39, 24, 51, 25), "legende", "station")
    Z("legende-ausgang", "Die Legende des Nordlichts · Ausgang und Souvenirstand", "ausgang", (38, 13, 44, 18), "legende", "foto", "shop")
    for n, (name, re) in enumerate((("Dorf im Schnee", (53, 19, 63, 24)), ("Großmutter erzählt am Feuer", (50, 27, 61, 29)), ("Der Fuchs schlägt Funken", (38, 27, 48, 29)), ("Reiter am Himmel", (22, 27, 36, 29)),
                                    ("Forscher erklären die Sonne", (20, 19, 26, 24)), ("Finale unter dem Licht", (34, 19, 37, 24))), 1):
        Z(f"legende-szene-{n}", f"Die Legende des Nordlichts · Szene {n}: {name}", "szene", re, "legende", "szene")
        r.spot("buehne", (re[0] + re[2] + 1) / 2 * T, (re[1] + re[3] + 1) / 2 * T, f"szene-{n}")
    Z("legende-personal", "Die Legende des Nordlichts · Personalraum mit Treppe zum Servicegang", "personal", (27, 18, 33, 23), "personal", "servicegang")
    Z("eisbar", "Eisbar", "bar", BAR, "bar", "kalt", "essen")
    Z("eisbar-einlass", "Eisbar · Einlass mit Umhängen", "einlass", (68, 19, 73, 22), "bar", "umhang")
    Z("eisbar-lager", "Eisbar · Rückraum (Warenaufzug, Spülküche, Kühlzelle, Müllschleuse)", "kueche", (78, 27, 82, 33), "kueche", "personal")
    Z("eisbar-kuehlzelle", "Eisbar · Kühlzelle für die Eisgläser", "lager", (81, 31, 82, 33), "kuehlzelle", "personal")
    Z("eisbar-spuelkueche", "Eisbar · Spülküche", "kueche", (79, 31, 79, 33), "spuelkueche", "personal")
    Z("eiswand", "Die Eiswand · Kletterpark", "spielplatz", WAND, "kinder", "klettern", "abgegrenzt")
    Z("forschungslager", "Das Forschungslager", "mitmachen", LAGER, "kinder", "mitmachen")
    Z("station-bohrkern", "Das Forschungslager · Eisbohrkern untersuchen", "mitmachen", (68, 56, 73, 61), "mitmachen")
    Z("station-funk", "Das Forschungslager · Funkgerät bedienen", "mitmachen", (75, 56, 80, 61), "mitmachen")
    Z("station-polarlicht", "Das Forschungslager · Polarlicht mit den Händen steuern", "mitmachen", (68, 68, 73, 74), "mitmachen")
    Z("station-spuren", "Das Forschungslager · Spuren lesen", "mitmachen", (75, 68, 81, 74), "mitmachen")
    Z("eis-station", "Durch das Eis · Station", "bahnsteig", (2, 75, 18, 79), "bahn-eis", "station")
    Z("eis-warte", "Durch das Eis · Wartebereich Forschungsstation", "wartebereich", (2, 80, 21, 85), "bahn-eis", "warm", "warten")
    Z("eis-gletscher", "Durch das Eis · Gletscher in der Schleife", "kulisse", (6, 63, 20, 73), "bahn-eis")
    Z("eis-ausgang", "Durch das Eis · Ausgang und Fotodruck", "ausgang", (19, 75, 28, 79), "bahn-eis", "foto", "shop")
    Z("fahrzeuglift", "Polarlichterhalle · Fahrzeuglift zum Servicegang", "personal", (31, 75, 34, 78), "personal", "servicegang")
    Z("eishoehle-oberlicht", "Polarlichterhalle · Oberlicht der Eishöhle", "kulisse", (77, 79, 80, 80), "unterkunft")

    # ---------- Stellen ----------
    S = lambda art, felder, *mehr: stellen(r, art, felder, *mehr)
    S("einstieg", [(8, y) for y in (9, 10, 11, 14, 15, 16, 17)] + [(7, 12), (7, 13)], "bahn-flug"); S("ausstieg", [(10, y) for y in range(9, 18)], "bahn-flug")
    for f, rolle in (((11, 15), "bedienung"), ((7, 10), "einweisung"), ((7, 16), "abfertigung"), ((13, 9), "aufsicht")): S("personal", [f], rolle)
    schlange = ([(6, 21), (6, 22), (6, 23)] + [(x, 23) for x in range(7, 15)] + [(14, 24)] + [(x, 24) for x in range(13, 1, -1)] + [(2, 25), (2, 26)] + [(x, 27) for x in range(2, 16)] + [(15, 28), (15, 29)]
                + [(x, 30) for x in range(15, 1, -1)] + [(2, 31), (2, 32)] + [(x, 33) for x in range(2, 16)] + [(15, 34), (15, 35), (15, 36)])
    S("schlange", [f for f in schlange if r.g[f[1]][f[0]] in ".P"])
    S("einstieg", [(x, 24) for x in range(43, 51) if x != 46], "legende"); S("ausstieg", [(39, 24), (40, 24), (41, 24)], "legende")
    S("schlange", [(x, 23) for x in range(50, 41, -1)] + [(42, 22), (42, 21), (42, 20)] + [(x, 20) for x in range(43, 49)] + [(47, 19), (48, 19)])
    for i, f in enumerate(FAHRLINIE): S("fahrlinie", [f], i)
    for f, rolle in (((47, 24), "bedienung"), ((44, 24), "einweisung"), ((40, 21), "aufsicht"), ((30, 20), "technik")): S("personal", [f], rolle)
    S("einstieg", [(x, 79) for x in range(7, 15)], "bahn-eis"); S("ausstieg", [(x, 76) for x in range(8, 16)], "bahn-eis")
    S("schlange", [(6, 79), (5, 79), (5, 80), (5, 81), (4, 81), (3, 81), (3, 82), (3, 83), (3, 84)] + [(x, 84) for x in range(4, 21)] + [(x, 85) for x in range(20, 22)] + [(22, 85), (23, 85)])
    for f, rolle in (((15, 79), "bedienung"), ((6, 79), "einweisung"), ((7, 76), "abfertigung"), ((20, 82), "aufsicht")): S("personal", [f], rolle)
    S("geraet", [(45, 19)], "wandkarte"); S("geraet", [(8, 82)], "wandkarte"); S("geraet", [(50, 20)], "messgeraet")
    S("umhang", [(69, 19), (70, 19), (71, 19), (72, 19)]); S("personal", [(69, 21)], "einlass"); S("personal", [(74, 24)], "service")
    S("kuehlzelle", [(81, 32), (81, 33)]); S("muellschleuse", [(80, 28)]); S("personal", [(79, 32)], "spueler"); S("abholung", [(69, 30)], 67, 30)
    S("schlange", [(x, 21) for x in range(75, 82)])
    for f in ((55, 56), (53, 71), (60, 72)): S("personal", [f], "aufsicht")
    S("geraet", [(51, 60), (60, 60), (51, 69), (60, 69), (55, 64)], "kletterwand")
    S("mitmachen", [(77, 58)], "funk"); S("personal", [(74, 60)], "betreuung"); S("personal", [(74, 70)], "betreuung")
    S("glasdecke", [(78, 81)], "eishoehle"); S("luke", [(81, 80)], "eishoehle")
    S("treff", [(43, 12), (48, 13), (66, 36), (45, 38)]); S("aussicht", [(4, 50), (5, 58)], "polarlicht"); S("aussicht", [(60, 39), (76, 39)], "projektion")
    S("verkauf", [(25, 9)], "fotodruck"); S("verkauf", [(43, 15), (44, 15)], "souvenirs")
    r.labels += [[8.5, 12.5, "Flug über die Arktis"], [8.5, 30.5, "Wartebereich"], [45.5, 21.5, "Die Legende des Nordlichts"], [76.0, 27.5, "Eisbar"], [56.0, 65.5, "Die Eiswand"],
                 [74.5, 65.5, "Das Forschungslager"], [11.5, 82.5, "Durch das Eis"], [82.5, 6.5, "Zum Hotel"]]
    return r
