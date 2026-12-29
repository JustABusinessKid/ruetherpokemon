"""Innenraeume der Polarlichterwelt (Freizeitpark Imaginelane, Stufe 8) als Zusatzkarten: Polarlichterhalle (innen_polar_halle.py), Arktisches Cafe,
Die Arktisstation (Shop), Polarimbiss · Forscherlunch, Restaurant Forschungsstation auf vier Ebenen (Kueche im Untergeschoss), Information Polar mit Kinderwarteraum und
Erste-Hilfe-Raum. ALLE GRUNDRISSE SIND ERFUNDEN: Die Karten-JSON kennt von jedem Gebaeude nur Umriss, Tuerfeld und (Halle, Imbiss) die Treppen der
Servicegaenge; Raumplaene enthaelt sie nicht. Thema, Angebot und Pflichtstuecke stammen aus Auftrag und Detailbuch (D, E, C12 bis C16, F2).
Bauen (einzeln):  python tools/ibiza/zusatz.py park raum tools/park/innen_polar.py park-polarimbiss
       (alle):    python tools/park/innen_polar.py alle
Ansehen:          python tools/park/innen_polar.py bild park-polarimbiss <ziel.png>      (rendert ueber den Baukasten)
                  python tools/park/innen_polar.py stuecke park-polarimbiss <ziel.png>   (setzt die gebackenen Stuecke zusammen)
1 Feld = 1,28 m. Feld (i, j) = Aussenfeld (x0 + i, y0 + j) des rechteck der JSON. Vertrag und Zaehlungen: docs/park/innen-polar.md."""
import pathlib, sys
HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER)); sys.path.insert(0, str(HIER.parent / "ibiza"))
from inroom import T                                   # noqa: E402
import infurn as F, infurn2 as G                       # noqa: E402
import moebel_polar as MP, moebel_polar_gast as MG     # noqa: E402
from innen_polar_basis import Bau, Geo, stellen, M     # noqa: E402

LIFT = (150, 156, 166)
ROT, BLAU = (150, 50, 50), (60, 96, 150)


def aussenfeld(B, x, y):
    """eigenes Feld -> Feld der Aussenkarte park"""
    return [B.geo.x0 + x, B.geo.y0 + y]


# ====================== Polarimbiss · Forscherlunch ======================
def polarimbiss():
    """ERFUNDEN. Blockhaus am Nordlichtweg: rechts der Gastraum mit Ausgabetheke und zwei Tischen an der Wand, links die Kueche mit Suppenkesseln, im
    Norden daran die Kuehlzelle als eigener Raum, im Sueden die Spuelkueche; Warenaufzug und Muellschleuse in der Kuechenwand, Abholfenster am Kopf der
    Theke. Die Treppe zum Servicegang liegt laut JSON auf Feld 367/248, zwei Felder oestlich des gerasterten Umrisses: Der Treppenkopf ist ein Anbau
    von drei Feldern (9/6, 10/6, 9/7), dahin fuehrt eine Kulissentuer."""
    B = Bau("polarimbiss", mehr={(9, 6), (10, 6), (9, 7)}); p = B.p
    p.g[7][8] = "#"                                      # der Umriss bleibt hier Wand, der Anbau ist nur der Treppenkopf
    assert (10, 6) == tuple(B.geo.treppen[0][:2])
    kue = "kitchen"
    p.wandtext(7, 2, "x")
    p.wandtext(10, 6, B.tuer("park-gaenge", B.geo.treppen[0][2], MP.tuer("treppe")))
    # Kuehlzelle: eigener Raum hinter der Kueche
    p.m(3, 3, B.wand(deco=MP.muellschleuse())); p.m(4, 3, B.ding(MP.durchgang("kuehl"), walk=True, floor="bath")); p.wandtext(3, 1, B.wand(deco=MG.kuehlwand()) * 2)
    p.fuell(3, 2, 4, 2, B.boden("bath"))
    p.wandtext(2, 3, B.wand(deco=G.door(LIFT, "lift"))); p.wandtext(5, 2, B.wand(deco=MP.abholfenster()))
    p.wandtext(6, 2, B.wand(deco=MP.tafel_karte())); p.wandtext(8, 3, B.wand(deco=MP.bullauge()))
    p.m(2, 5, B.ding(MP.kessel(), floor=kue) * 2)
    p.m(2, 7, B.ding(G.kitchen("sink"), floor=kue) * 2)
    p.m(5, 3, B.ding(MP.durchgang("holz", quer=False), floor=kue, walk=True))
    p.mv(5, 4, B.ding(MP.theke("wood", (214, 178, 128), ["register", "chafing", "bread", "coffee"], gast="e", rolle="ausgabe"), floor=kue) * 4)
    p.mv(8, 4, B.ding(MG.esstisch("imbiss", "e")) * 2); p.m(6, 8, B.ding(MG.esstisch("imbiss", "s")) * 2)
    p.m(8, 6, B.ding(MP.kulissentuer("blockhaus"), walk=True)); p.m(7, 5, B.ding(MP.heizer(), walk=True))
    p.m(9, 6, B.boden("stahl"))
    p.fuell(2, 4, 4, 7, B.boden(kue))
    r = B.raum("Polarimbiss · Forscherlunch", floor="bohle", wall="blockhaus", ausgang=MP.tuer("holz"))
    G.hood(r, 2, 5, 3, 5, (176, 182, 190))
    r.zone("gastraum", "Polarimbiss · Gastraum", "imbiss", (6, 3, 8, 8), "essen", "warm")
    r.zone("kueche", "Polarimbiss · Küche", "kueche", (2, 3, 5, 7), "kueche", "personal")
    r.zone("spuelkueche", "Polarimbiss · Spülküche", "kueche", (2, 6, 4, 7), "spuelkueche", "personal")
    r.zone("kuehlzelle", "Polarimbiss · Kühlzelle", "lager", (3, 2, 4, 2), "kuehlzelle", "personal")
    r.zone("personal", "Polarimbiss · Treppe zum Servicegang", "personal", (8, 6, 10, 6), "personal", "servicegang")
    stellen(r, "kuehlzelle", [(3, 2), (4, 2)]); stellen(r, "muellschleuse", [(3, 4)])
    stellen(r, "abholung", [(5, 3)], *aussenfeld(B, 5, 1))
    stellen(r, "personal", [(3, 4)], "koch"); stellen(r, "personal", [(3, 6)], "spueler")
    for x, y in ((6, 5), (6, 6), (6, 7), (7, 7)): stellen(r, "schlange", [(x, y)])
    return r


# ====================== Arktisches Cafe ======================
def arktisches_cafe():
    """ERFUNDEN. Lounge mit Polarlichtblick: Glasfront mit Polarlicht in der Nordwand, davor zwei Sessel auf Fellen, Ofen, ein Tisch fuer acht, eine
    Polsterbank an der Ostwand. In der Mitte die Theke mit Gebaeck und Kaffee, dahinter die Backstube, im Westen daran die Kuehlzelle als eigener Raum,
    im Suedzipfel die Spuelkueche mit dem Abholfenster."""
    B = Bau("arktisches-cafe"); p = B.p
    kue = "kitchen"
    p.wandtext(7, 8, "x")
    p.wandtext(8, 1, B.wand(deco=MP.polarfenster()) * 3); p.wandtext(6, 2, B.wand(deco=MP.bullauge(), split=1) * 2); p.wandtext(11, 3, B.wand(deco=MP.lampe_wand()))
    # Kuehlzelle: drei Felder im Westen, Waende zur Backstube
    p.m(4, 4, "#"); p.m(3, 6, B.wand(deco=MP.muellschleuse())); p.m(4, 5, B.ding(MP.durchgang("kuehl", quer=False), walk=True, floor="bath"))
    p.wandtext(3, 3, B.wand(deco=MG.kuehlwand())); p.m(2, 5, B.ding(MG.kuehlregal(), floor="bath")); p.fuell(2, 4, 3, 5, B.boden("bath"))
    p.wandtext(5, 3, B.wand(deco=G.door(LIFT, "lift"))); p.wandtext(4, 9, B.wand(deco=MP.abholfenster_oben()))
    p.m(4, 6, B.ding(G.kitchen("stove"), floor=kue)); p.m(5, 8, B.ding(G.kitchen("sink"), floor=kue))
    p.mv(6, 4, B.ding(MP.theke("wood", (236, 228, 210), ["cake", "coffee", "register"], gast="e", rolle="theke"), floor=kue) * 3)
    p.m(6, 7, B.ding(MP.durchgang("holz", quer=False), floor=kue, walk=True))
    p.fuell(3, 4, 5, 8, B.boden(kue))
    p.m(6, 3, B.ding(MP.ofen())); p.m(8, 3, B.ding(F.armchair(BLAU, guests=0, face="n"))); p.m(9, 3, B.ding(F.armchair(ROT, guests=0, face="n")))
    p.m(8, 2, B.ding(MP.felle(), walk=True) * 3)
    p.mr(8, 4, 9, 5, B.ding(MG.esstisch("lounge"))); p.mv(11, 4, B.ding(MG.esstisch("lounge", "e")) * 3); p.m(9, 7, B.ding(MP.hocker()))
    r = B.raum("Arktisches Café", floor="hellbohle", wall="blockhaus", ausgang=MP.tuer("holz"))
    r.zone("lounge", "Arktisches Café · Lounge mit Polarlichtblick", "lounge", (7, 2, 11, 7), "essen", "polarlicht", "fruehstueck")
    r.zone("theke", "Arktisches Café · Theke", "cafe", (6, 3, 7, 7), "gebaeck", "fruehstueck")
    r.zone("kueche", "Arktisches Café · Backstube", "kueche", (3, 4, 5, 7), "kueche", "personal")
    r.zone("spuelkueche", "Arktisches Café · Spülküche", "kueche", (4, 7, 5, 8), "spuelkueche", "personal")
    r.zone("kuehlzelle", "Arktisches Café · Kühlzelle", "lager", (2, 4, 3, 5), "kuehlzelle", "personal")
    stellen(r, "kuehlzelle", [(3, 4), (3, 5)]); stellen(r, "muellschleuse", [(3, 7)])
    stellen(r, "abholung", [(4, 8)], *aussenfeld(B, 4, 10))
    stellen(r, "personal", [(4, 7)], "baecker"); stellen(r, "personal", [(5, 7)], "spueler"); stellen(r, "personal", [(7, 3)], "service")
    stellen(r, "aussicht", [(8, 2), (10, 2)], "polarlicht")
    for x, y in ((7, 5), (7, 4), (7, 3)): stellen(r, "schlange", [(x, y)])
    return r


# ====================== Die Arktisstation (Shop) ======================
def arktisstation():
    """ERFUNDEN. Shop als Expeditionslager: Parkas an Staendern und Haken, Strick und Muetzen auf Kistentischen, Stiefel, Souvenirs in offenen Kisten,
    Polarlichtfotos an zwei freien Waenden, hinten das Lager mit dem beladenen Schlitten. Kasse gleich neben der Tuer."""
    B = Bau("arktisstation"); p = B.p
    p.wandtext(8, 2, "x")
    p.wandtext(6, 1, B.wand(deco=MP.wandkarte("fotos")) * 2); p.wandtext(4, 2, B.wand(deco=MP.haken("jacke")) * 2); p.wandtext(2, 3, B.wand(deco=MP.haken("fell")) * 2)
    p.wandtext(8, 3, B.wand(deco=MP.bullauge())); p.wandtext(9, 5, B.wand(deco=MP.wandkarte("karte"))); p.wandtext(10, 7, B.wand(deco=G.shelf("goods", (120, 84, 54))))
    p.wandtext(11, 8, B.wand(deco=MP.wandkarte("fotos")))
    p.m(7, 5, B.ding(MP.theke("wood", (214, 178, 128), ["register", "papers"], gast="n", rolle="kasse")) * 2)
    p.m(2, 4, B.ding(MP.parkas("puppe"))); p.m(10, 10, B.ding(MP.parkas("puppe")))
    st = B.ding(MP.parkas("staender"), split=1); p.m(3, 5, st); p.m(5, 7, st)
    p.m(5, 5, B.ding(MP.parkas("stapel")) * 2); p.m(4, 9, B.ding(MP.parkas("stapel")))
    p.m(3, 7, B.ding(MP.parkas("stiefel")))
    p.m(7, 7, B.ding(MP.souvenirregal("souvenir")) * 2); p.m(6, 9, B.ding(MP.souvenirregal("kiste")) * 2)
    p.m(5, 11, B.ding(MP.kiste("holz"))); p.m(6, 11, B.ding(MP.schlitten()) * 2); p.m(8, 11, B.ding(MP.kiste("fass"))); p.m(6, 12, "#")
    p.m(4, 6, B.ding(MP.felle(), walk=True)); p.m(9, 8, B.ding(F.lamp("lantern"), walk=True)); p.m(4, 4, B.ding(F.lamp("lantern"), walk=True))
    r = B.raum("Die Arktisstation", floor="dunkelbohle", wall="blockhaus", ausgang=MP.tuer("holz"))
    r.zone("kasse", "Die Arktisstation · Kasse", "kasse", (7, 4, 9, 6), "shop")
    r.zone("kleidung", "Die Arktisstation · Warme Kleidung", "shop", (2, 3, 6, 8), "shop", "kleidung")
    r.zone("souvenirs", "Die Arktisstation · Souvenirs", "shop", (6, 7, 11, 10), "shop", "souvenir")
    r.zone("fotos", "Die Arktisstation · Polarlichtfotos", "shop", (6, 1, 7, 3), "shop", "foto")
    r.zone("lager", "Die Arktisstation · Expeditionslager", "lager", (5, 10, 8, 11), "lager")
    stellen(r, "personal", [(4, 6)], "verkauf"); stellen(r, "personal", [(8, 8)], "verkauf")
    stellen(r, "verkauf", [(7, 6)]); stellen(r, "regal", [(6, 2), (7, 2)], "polarlichtfotos"); stellen(r, "regal", [(11, 9)], "polarlichtfotos")
    stellen(r, "regal", [(4, 3), (5, 3)], "parkas"); stellen(r, "regal", [(3, 4)], "felle")
    return r


# ====================== Restaurant Forschungsstation (vier Ebenen, 160 Plaetze) ======================
REST = "forschungsstation"
TREPPE_UG, TREPPE_EG, TREPPE_OG = (4, 2), (10, 8), (9, 6)   # dieselben Felder in beiden Geschossen: 4/2 EG-UG (Personal), 10/8 EG-OG1, 9/6 OG1-OG2


def forschungsstation():
    """ERFUNDEN. Erdgeschoss mit 42 Plaetzen: Ausgabe mit Speiseaufzug aus der Kueche (Untergeschoss), Abholfenster in der Westwand, zwei lange Tische,
    Tische an der Ostwand, Ofen, Buch der Station. Treppe in die Messe (OG1) und weiter ins Observatorium (OG2)."""
    B = Bau(REST); p = B.p
    p.wandtext(3, 10, "x")
    p.wandtext(*TREPPE_EG, B.tuer("park-forschungsstation-og1", "Treppe zur Messe", MP.tuer("geschoss")))
    p.wandtext(*TREPPE_UG, B.tuer("park-forschungsstation-ug", "Personal: Treppe zur Küche", MP.tuer("geschoss")))
    p.wandtext(5, 2, B.wand(deco=MG.speiseaufzug())); p.wandtext(6, 1, B.wand(deco=G.shelf("glass", (120, 84, 54))))
    p.wandtext(7, 2, B.wand(deco=G.shelf("products", (120, 84, 54)))); p.wandtext(2, 3, B.wand(deco=MP.instrumente("wetter")) * 2)
    p.wandtext(8, 4, B.wand(deco=MP.tafel_karte())); p.wandtext(9, 6, B.wand(deco=MP.bullauge())); p.wandtext(1, 6, B.wand(deco=MP.abholfenster_oben()))
    kue = "stahl"
    p.m(3, 5, B.ding(G.kitchen("steel"), floor=kue)); p.m(3, 6, B.ding(MP.theke("steel", (206, 212, 220), ["plates"], gast="e", rolle="ausgabe", personal=0), floor=kue))
    p.m(4, 5, B.ding(MP.theke("steel", (206, 212, 220), ["chafing", "food", "register"], gast="s", rolle="ausgabe", personal=2), floor=kue) * 3)
    p.m(7, 5, B.ding(MP.durchgang("holz", quer=True), floor=kue, walk=True)); p.fuell(2, 2, 7, 4, B.boden(kue)); p.fuell(2, 5, 2, 6, B.boden(kue))
    t = lambda *a: B.ding(MG.esstisch("huette", *a), floor="bohle")
    p.mr(3, 7, 7, 8, t()); p.mr(6, 10, 9, 11, t()); p.mv(9, 7, t("e") * 2); p.m(10, 11, t("e"))
    p.m(6, 13, "#"); p.m(8, 12, B.ding(MP.kartentisch("logbuch"))); p.m(10, 10, B.ding(F.lamp("lantern"), walk=True))
    r = B.raum("Restaurant Forschungsstation", floor="bohle", wall="metall", ausgang=MP.tuer("schott"))
    r.zone("gastraum", "Forschungsstation · Empfang und Gastraum", "restaurant", (3, 6, 10, 12), "essen", "nordisch")
    r.zone("ausgabe", "Forschungsstation · Ausgabe mit Speiseaufzug", "restaurant", (2, 2, 7, 6), "essen", "personal")
    stellen(r, "speiseaufzug", [(5, 3)]); stellen(r, "abholung", [(2, 6)], *aussenfeld(B, 0, 6))
    stellen(r, "personal", [(6, 9)], "empfang"); stellen(r, "personal", [(8, 9)], "kellner")
    for x, y in ((6, 6), (7, 6), (8, 6), (8, 7), (8, 8)): stellen(r, "schlange", [(x, y)])
    return r


def _geschoss(n, treppe):
    """anderes Geschoss des Restaurants: derselbe Umriss, Ausgang auf dem Feld der Treppe des Geschosses, aus dem man kommt"""
    B = Bau(REST, n); p = B.p
    p.wandtext(*treppe, "x")
    return B, p


def forschungsstation_ug():
    """ERFUNDEN. Die Kueche der Station unter dem Erdgeschoss, auf der Hoehe der Servicegaenge: Herdblock mit Haube, Warenaufzug aus dem Teillager,
    Muellschleuse, Speiseaufzug zur Ausgabe, dahinter Spuelkueche und Kuehlzelle als eigene Raeume. Nur fuer Personal."""
    B, p = _geschoss("-ug", TREPPE_UG)
    kue = "kitchen"
    p.wandtext(5, 2, B.wand(deco=MG.speiseaufzug())); p.wandtext(3, 3, B.wand(deco=G.door(LIFT, "lift"))); p.wandtext(2, 3, B.wand(deco=MP.wandkarte("plan")))
    p.wandtext(6, 1, B.wand(deco=G.shelf("products", (150, 160, 172)))); p.wandtext(7, 2, B.wand(deco=G.shelf("products", (150, 160, 172))))
    p.wandtext(8, 4, B.wand(deco=MP.muellschleuse())); p.wandtext(9, 6, B.wand(deco=MP.lampe_wand()))
    # Trennwaende: Spuelkueche (Tuer 5/9) und Kuehlzelle (Tuer 9/9)
    p.m(5, 9, B.ding(MP.durchgang("schott"), walk=True, floor=kue)); p.m(9, 9, B.ding(MP.durchgang("kuehl"), walk=True, floor="bath"))
    p.m(4, 9, B.wand(deco=G.shelf("glass", (150, 160, 172)))); p.m(6, 9, B.wand(deco=MP.lampe_wand((250, 250, 250)))); p.m(7, 9, "#"); p.m(8, 9, B.wand(deco=MG.kuehlwand())); p.m(10, 9, B.wand(deco=MP.lampe_wand((190, 226, 255))))
    p.mv(7, 10, "###"); p.m(6, 13, "#")
    p.m(4, 6, B.ding(G.kitchen("stove"), floor=kue) * 2); p.m(6, 6, B.ding(MP.kessel(), floor=kue) * 2)
    p.mv(2, 5, B.ding(MP.theke("steel", (206, 212, 220), ["bread", "salad"], gast="e", rolle="koch", personal=0), floor=kue) * 2); p.m(3, 8, B.ding(MP.kiste("holz"), floor=kue)); p.m(7, 3, B.ding(G.kitchen("steel"), floor=kue))
    p.m(6, 8, B.ding(G.kitchen("steel"), floor=kue) * 2)
    p.mv(6, 11, B.ding(G.kitchen("sink"), floor=kue) * 2); p.m(5, 12, B.ding(G.kitchen("steel"), floor=kue))
    p.mv(10, 10, B.ding(MG.kuehlregal(), floor="bath") * 2); p.m(8, 12, B.ding(MG.kuehlregal(), floor="bath"))
    p.fuell(8, 10, 10, 12, B.boden("bath")); p.fuell(2, 2, 10, 12, B.boden(kue))
    r = B.raum("Forschungsstation · Küche", floor=kue, wall="metall", exit_to="park-" + REST, ausgang=MP.tuer("geschoss"))
    G.hood(r, 4, 6, 7, 6, (176, 182, 190))
    r.zone("kueche", "Forschungsstation · Küche", "kueche", (2, 2, 9, 8), "kueche", "personal")
    r.zone("spuelkueche", "Forschungsstation · Spülküche", "kueche", (4, 9, 6, 12), "spuelkueche", "personal")
    r.zone("kuehlzelle", "Forschungsstation · Kühlzelle", "lager", (8, 9, 10, 12), "kuehlzelle", "personal")
    stellen(r, "speiseaufzug", [(5, 3)]); stellen(r, "muellschleuse", [(8, 5)]); stellen(r, "kuehlzelle", [(8, 10), (9, 10), (8, 11), (9, 11)])
    stellen(r, "personal", [(4, 7), (6, 7)], "koch"); stellen(r, "personal", [(6, 5)], "kuechenchef"); stellen(r, "personal", [(5, 11)], "spueler")
    return r


def forschungsstation_og1():
    """ERFUNDEN. Die Messe der Station mit 62 Plaetzen: zwei lange Tafeln quer durch den Raum, ein Tisch am Kopf, Tische an der Wand, dazwischen ein Feld
    breite Gaenge; Getraenkestation, Geraetewand, Jacken am Haken und die Stiefel darunter."""
    B, p = _geschoss("-og1", TREPPE_EG)
    p.wandtext(*TREPPE_OG, B.tuer("park-forschungsstation-og2", "Treppe zum Observatorium", MP.tuer("geschoss")))
    p.wandtext(4, 2, B.wand(deco=MP.instrumente("mess")) * 2); p.wandtext(6, 1, B.wand(deco=MP.bullauge())); p.wandtext(7, 2, B.wand(deco=MP.wandkarte("karte")))
    p.wandtext(2, 3, B.wand(deco=MP.haken("jacke")) * 2); p.wandtext(8, 4, B.wand(deco=MP.bullauge()))
    t = lambda *a: B.ding(MG.esstisch("messe", *a))
    p.mr(4, 3, 5, 4, t()); p.mr(3, 6, 7, 7, t()); p.mr(4, 9, 8, 10, t()); p.m(5, 12, t("s") * 4); p.m(10, 11, t("e")); p.mv(2, 4, t("w") * 2)
    p.m(2, 6, B.ding(MP.parkas("stiefel"))); p.m(6, 13, "#")
    p.m(6, 2, B.ding(MP.theke("steel", (206, 212, 220), ["juice"], gast="s", rolle="service", personal=0, selbst=True)))
    r = B.raum("Forschungsstation · Messe", floor="bohle", wall="metall", exit_to="park-" + REST, ausgang=MP.tuer("geschoss"))
    r.zone("messe", "Forschungsstation · Messe", "restaurant", (2, 2, 10, 12), "essen", "nordisch")
    stellen(r, "personal", [(3, 5)], "kellner"); stellen(r, "personal", [(9, 8)], "kellner")
    return r


def forschungsstation_og2():
    """ERFUNDEN. Das Observatorium mit 56 Plaetzen: Polarlichtfenster, Fernrohr, Wetterschreiber, fuenf Achtertische bei Kerzenlicht, dazu Baenke an den
    Waenden; abends nur fuer Hotelgaeste."""
    B, p = _geschoss("-og2", TREPPE_OG)
    p.wandtext(4, 2, B.wand(deco=MP.polarfenster()) * 2); p.wandtext(6, 1, B.wand(deco=MP.bullauge())); p.wandtext(2, 3, B.wand(deco=MP.polarfenster()) * 2)
    p.wandtext(7, 2, B.wand(deco=MP.bullauge())); p.wandtext(8, 4, B.wand(deco=MP.instrumente("wetter")))
    t = lambda *a, **k: B.ding(MG.esstisch("sternwarte", *a, **k))
    for x, y, q in ((4, 3, True), (3, 6, False), (6, 6, False), (4, 9, True), (7, 9, False)): p.mr(x, y, x + 1, y + 1, t(quer=q))
    p.m(5, 12, t("s") * 4); p.mv(2, 4, t("w") * 2); p.mv(10, 10, t("e") * 2)
    p.m(6, 2, B.ding(MP.messgeraet("theodolit"))); p.m(2, 6, B.ding(MP.messgeraet("seismo"))); p.m(10, 9, B.ding(MP.ofen())); p.m(6, 13, "#")
    r = B.raum("Forschungsstation · Observatorium", floor="dunkelbohle", wall="metall", exit_to="park-" + REST + "-og1", ausgang=MP.tuer("geschoss"))
    r.zone("observatorium", "Forschungsstation · Observatorium", "restaurant", (2, 2, 10, 12), "essen", "nordisch", "polarlicht", "hotelgaeste-abends")
    stellen(r, "personal", [(6, 9)], "kellner"); stellen(r, "aussicht", [(7, 3), (3, 5)], "polarlicht")
    return r


# ====================== Information Polar · Kinderwarteraum · Erste Hilfe ======================
def info_po():
    """ERFUNDEN. Gleich hinter der Tuer der Informationspunkt (Tresen fuer zwei, Parkplan, Ponchos am Haken), im Nordwesten der Erste-Hilfe-Raum mit Liege,
    im Suedwesten der Kinderwarteraum als eigener Raum (Spielteppich, Spieltisch, Bildschirm, Snacks), unten Kinderwagenparkplatz und Wartebank."""
    B = Bau("info-po"); p = B.p
    p.wandtext(8, 3, "x")
    p.m(6, 3, "#"); p.m(2, 5, "####")                                         # Trennwaende des Erste-Hilfe-Raums
    p.wandtext(4, 1, B.wand(deco=MP.medschrank("schrank"))); p.wandtext(3, 2, B.wand(deco=MP.lampe_wand((250, 250, 250)))); p.wandtext(5, 2, B.wand(deco=MP.wandkarte("plan")))
    p.wandtext(7, 3, B.wand(deco=MP.medschrank("defi"))); p.wandtext(9, 4, B.wand(deco=MP.wandkarte("karte")) * 2); p.wandtext(11, 4, B.wand(deco=MP.haken("jacke")))
    p.m(3, 4, B.ding(MP.trage(), floor="bath") * 2); p.m(3, 3, B.ding(G.roomitem("sink"), floor="bath")); p.m(6, 4, B.ding(MP.durchgang("schott"), walk=True, floor="bath"))
    p.fuell(3, 2, 5, 4, B.boden("bath"))
    # Kinderwarteraum: eigene Waende, Tuer 6/7
    p.m(6, 6, B.wand(deco=MP.bullauge())); p.m(6, 8, "#"); p.m(6, 7, B.ding(MP.durchgang("holz", quer=False), walk=True, floor="mats"))
    p.wandtext(3, 5, B.wand(deco=G.shelf("toys", (120, 84, 54))) * 2); p.wandtext(5, 5, B.wand(deco=G.picture("tv"))); p.wandtext(2, 5, B.wand(deco=MP.bullauge()))
    p.m(3, 6, B.ding(MP.spielteppich(), walk=True, floor="hellbohle") * 2); p.m(2, 6, B.ding(F.pouf((226, 116, 52), "beanbag"), floor="hellbohle")); p.m(3, 7, B.ding(G.kids("table"), floor="hellbohle"))
    p.m(5, 8, B.ding(MG.snackstation(), floor="mats")); p.fuell(5, 6, 5, 7, B.boden("mats")); p.fuell(4, 7, 4, 7, B.boden("mats"))
    p.m(9, 6, B.ding(MP.theke("wood", (214, 178, 128), ["monitor", "papers"], gast="s", rolle="info", personal=2)) * 2)
    p.m(7, 9, B.ding(MG.kinderwagen(3)) * 2); p.mv(9, 8, B.ding(MP.fellbank()) * 2)
    r = B.raum("Information Polar · Kinderwarteraum", floor="hellbohle", wall="blockhaus", ausgang=MP.tuer("holz"))
    r.zone("info", "Information Polar · Informationspunkt", "info", (7, 4, 11, 8), "info", "service")
    r.zone("kinderwarteraum", "Information Polar · Kinderwarteraum", "kinder", (2, 6, 6, 8), "kinder", "spielzeug", "snacks")
    r.zone("erste-hilfe", "Information Polar · Erste-Hilfe-Raum", "medizin", (3, 2, 6, 4), "erste-hilfe")
    r.zone("kinderwagen", "Information Polar · Kinderwagenparkplatz", "abstellplatz", (7, 9, 8, 9), "kinder", "kinderwagen")
    stellen(r, "gratis", [(9, 7), (10, 7)], "pflaster-sonnencreme-ladekabel-poncho"); stellen(r, "regal", [(11, 5)], "regenponchos")
    stellen(r, "geraet", [(7, 4)], "defibrillator"); stellen(r, "personal", [(5, 3)], "sanitaeter"); stellen(r, "personal", [(4, 7)], "betreuung")
    stellen(r, "treff", [(7, 7)])
    return r


BODENTUEREN = {"park-polarhalle": [(81, 80, "ĸ", {"name": "Luke", "enter": "park-u-eishoehle", "getarnt": True, "bild": ["eisluke", 81, 80]})]}      # im Eis über der Eishöhle; Feld = Zugang aus LAGE (innen_unterkunft.py)


def build():
    import innen_polar_halle as H
    return {"park-polarhalle": H.polarhalle, "park-arktisches-cafe": arktisches_cafe, "park-arktisstation": arktisstation, "park-polarimbiss": polarimbiss,
            "park-forschungsstation": forschungsstation, "park-forschungsstation-ug": forschungsstation_ug, "park-forschungsstation-og1": forschungsstation_og1, "park-forschungsstation-og2": forschungsstation_og2,
            "park-info-po": info_po}


def _tuer(kennung):
    return dict(karte="park", at=list(Geo(kennung).aussen))


ART = {"park-polarhalle": ("halle", ["park", "polar", "dunkel", "kalt"]), "park-arktisches-cafe": ("cafe", ["park", "polar", "essen", "fruehstueck"]),
       "park-arktisstation": ("shop", ["park", "polar", "shop"]), "park-polarimbiss": ("imbiss", ["park", "polar", "essen"]),
       "park-forschungsstation": ("restaurant", ["park", "polar", "essen", "hotelgaeste-abends"]), "park-forschungsstation-og1": ("restaurant", ["park", "polar", "essen", "hotelgaeste-abends"]),
       "park-forschungsstation-ug": ("kueche", ["park", "polar", "personal"]),
       "park-forschungsstation-og2": ("restaurant", ["park", "polar", "essen", "polarlicht", "hotelgaeste-abends"]), "park-info-po": ("info", ["park", "polar", "service"])}
WELT = {"park-polarhalle": dict(name="Polarlichterhalle", massstab=M, tuer=_tuer("polarhalle")),
        "park-arktisches-cafe": dict(name="Arktisches Café", massstab=M, tuer=_tuer("arktisches-cafe")),
        "park-arktisstation": dict(name="Die Arktisstation", massstab=M, tuer=_tuer("arktisstation")),
        "park-polarimbiss": dict(name="Polarimbiss · Forscherlunch", massstab=M, tuer=_tuer("polarimbiss")),
        "park-forschungsstation": dict(name="Restaurant Forschungsstation", massstab=M, tuer=_tuer(REST)),
        "park-forschungsstation-ug": dict(name="Restaurant Forschungsstation", massstab=M),
        "park-forschungsstation-og1": dict(name="Restaurant Forschungsstation", massstab=M),
        "park-forschungsstation-og2": dict(name="Restaurant Forschungsstation", massstab=M),
        "park-info-po": dict(name="Information Polar", massstab=M, tuer=_tuer("info-po"))}


def _bild(kid, ziel):
    """Vorschau ueber den Baukasten: Boden und Deck-Ebene uebereinander, menschenleer wie gebacken"""
    import sprites as SPR
    from PIL import Image
    SPR.PEOPLE = False
    r = build()[kid]()
    base, top = r.render()
    Image.alpha_composite(base, top).convert("RGB").save(ziel)
    print(kid, r.w, "x", r.h, "Felder ->", ziel)
    print("\n".join("".join(z) for z in r.g))


def _stuecke(kid, ziel, stufe=0):
    """Vorschau aus den gebackenen Stuecken (art/park/karte-<kid>/)"""
    from PIL import Image
    d = HIER.parent.parent / "art" / "park" / f"karte-{kid}"
    teile = {}
    for f in d.glob(f"*-{stufe}-*-*.webp"):
        lage, _, x, y = f.stem.split("-"); teile[(lage, int(x), int(y))] = Image.open(f)
    w = max(x * 512 + im.width for (l, x, y), im in teile.items() if l == "base"); h = max(y * 512 + im.height for (l, x, y), im in teile.items() if l == "base")
    bild = Image.new("RGBA", (w, h))
    for lage in ("base", "top"):
        for (l, x, y), im in teile.items():
            if l == lage: bild.alpha_composite(im.convert("RGBA"), (x * 512, y * 512))
    bild.convert("RGB").save(ziel)
    print(kid, bild.size, "->", ziel)


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["bild"]: _bild(a[1], a[2])
    elif a[:1] == ["stuecke"]: _stuecke(a[1], a[2], int(a[3]) if len(a) > 3 else 0)
    elif a[:1] == ["alle"]:
        import zusatz; zusatz.park()
        for kid in (a[1:] or build()): zusatz.raum(sys.modules["__main__"], kid)
    else: print(__doc__)
