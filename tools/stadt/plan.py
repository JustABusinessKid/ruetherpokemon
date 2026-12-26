"""Stadtplan von Ibiza-Stadt, von Hand gesetzt (Meter im Rahmen, siehe frame.py; x nach rechts = Westen, y nach unten = Norden/Hafen).
Koordinaten aus OSM und dem Luftbild (nur Vorlage) abgelesen. Sehenswuerdigkeiten heissen wie in echt; Parzellen (Laeden, Lokale, Bars)
sind schlicht nummeriert, die Pakete benennen sie. Was hier erfunden oder verschoben ist, steht in docs/ibiza/stadt-plan.md."""
import math
import frame as F, scene as S

# ---- Korrekturen an OSM
DROP_HAEUSER = set()
DROP_WEGE = set()
DROP_FLAECHEN = {803900931}         # schmaler "breakwater"-Streifen vor dem Ostkai: im Luftbild liegt dort eine Yacht, kein Bauwerk
DROP_MAUERN = {322870524}          # in OSM als "Mercat Vell" beschriftete achteckige Mauer = Sa Peixateria; kommt als Platz mit Rand (EXTRA_FLAECHEN)
WEG_KLASSE = {
    107994794: S.RAMPE,            # Rampe von der Placa de la Constitucio zum Portal de ses Taules
    373882338: S.RAMPE,            # Zugbruecke
    1057717420: S.MAUERKRONE,      # Tunel es Soto Fosc: in echt unter der Erde entlang der Suedmauer, hier offener Gang an der Mauer
}
EXTRA_HAEUSER = []                 # (Polygon ohne Schlusspunkt, tags)
ALS_HAUS = {322870524: {"building": "market", "name": "Sa Peixateria"}}     # die achteckige alte Fischhalle (OSM fuehrt nur ihre Mauer)
EXTRA_MAUERN = []                  # (Linienzug, Hoehe in Metern)
EXTRA_WEGE = []                    # (Linienzug, Klasse, Name)
def _quad(x, y, r):
    return [(x - r, y - r), (x + r, y - r), (x + r, y + r), (x - r, y + r)]


EXTRA_FLAECHEN = [                 # (Polygon, Klasse); SOCKEL = fester Fuss eines Denkmals
    (_quad(-18, 270, 1.9), S.SOCKEL),      # Obelisk (Monumento a los Corsarios, OSM 803664356)
    (_quad(261, 82, 1.9), S.SOCKEL),       # Denkmal an der Vara de Rey (OSM-Knoten 5754638875)
    (_quad(-458, 431, 1.9), S.SOCKEL),     # Leuchtfeuer am Ende der Mole (OSM-Knoten 3644398380)
    (_quad(-99, 6, 1.6), S.SOCKEL),        # Standbild Isidor Macabich an Sa Carrossa (OSM-Knoten 12137516753)
]

# ---- Tore: einzige Durchgaenge durch die Stadtmauer (in OSM gemeinsame Knoten von Weg und Mauer = knoten). weg: von aussen nach innen.
TORE = [
    dict(id="portal-taules", name="Portal de ses Taules", knoten=(-8, 26), weg=[(-8, 34), (-8, 26), (-7, 18)], kl=S.GASSE),
    dict(id="portal-nou", name="Portal Nou", knoten=(247, -76), weg=[(257, -88), (247, -76), (240, -66), (223, -54)], kl=S.GASSE),
    dict(id="tunnel-sant-joan", name="Tunnel im Baluard de Sant Joan (Carrer de la Murada)", knoten=(122, 38), weg=[(128, 34), (125, 36), (122, 38), (119, 40), (112, 44), (91, 59)], kl=S.GASSE, breit=5.2),
    dict(id="tunnel-catedral", name="Túnel de la Catedral (Treppe am Baluard de Sant Bernat)", knoten=(-52, -189), weg=[(-58, -193), (-55, -191), (-52, -189), (-48, -188), (-29, -197)], kl=S.TREPPE),
    dict(id="tunnel-ajuntament", name="Túnel al Ajuntament (Es Revellí)", knoten=(-123, -113), weg=[(-115, -121), (-123, -113), (-123, -111), (-122, -107), (-143, -82)], kl=S.GASSE),
]
# Felder, an denen das Band der Stadtmauer offen ist, ohne Tor zu sein: Kehle des Baluard de Sant Pere (dort enden zwei Mauerstuecke aus OSM mit 9 m Luecke;
# im Feldraster blieb davon 1 Feld schraeg, zu wenig fuer drei Figuren nebeneinander). Beide Seiten liegen innerhalb der Mauer.
MAUER_OFFEN = [(366, 140)]
START = (-20, 262)                 # Ankunft: am Kai beim Obelisken

# =================================================================== Orte ===================================================================
# Jeder Ort: id (-> 'stadt.<id>'), name, kind, paket (wer ihn bespielt), dazu wahlweise
#   rect=(x0, y0, x1, y1) Meter · spots={art: [(x, y, …)]} Meter · art (Parzellen) · tags · echt (der echte Ort) · ll=(Breite, Laenge) Passpunkt
#   front=((x, y), seite): Feld vor dem Eingang einer Parzelle, seite = wo das Haus steht (o oben, u unten, l links, r rechts);
#       orte.py rueckt an die Fassade und leitet tuer, personal, theke, verkauf, schlange, treff ab
#   portal=((x, y), seite): nur Tuer und Treffpunkt (Kirche) · tuer_bei=((x, y), seite): Tuerfeld neben einem begehbaren Feld (Mauer, Wasser)
#   terr=(breit, tief): Terrasse vor der Front in Feldern (jedes zweite Feld ein Sitzplatz) · enter: Innenkarte hinter der Tuer · schild: Text auf der Karte
#   mitte=(x, y): Lage des Schilds, wenn sie nicht die Mitte des Rechtecks sein soll · bei Parzellen ersetzen eigene schlange / treff in spots die abgeleiteten
ORTE = []


def O(id, name, kind, paket, **kw):
    assert all(o["id"] != id for o in ORTE), id
    ORTE.append(dict(id=id, name=name, kind=kind, paket=paket, **kw))
    return ORTE[-1]


def an(name, t):
    """Punkt auf der benannten Gasse (OSM) bei Anteil t ihrer Laenge, entlang ihrer laengeren Achse gezaehlt (von links bzw. von oben)"""
    pts = []
    for w in S.wege():
        if w["name"] != name: continue
        for a, b in zip(w["m"], w["m"][1:]):
            n = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1])))
            pts += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1)]
    pts = [q for q in pts if F.X0 + 6 < q[0] < F.X1 - 6 and F.Y0 + 6 < q[1] < F.Y1 - 6]
    assert pts, name
    ax = 0 if max(q[0] for q in pts) - min(q[0] for q in pts) >= max(q[1] for q in pts) - min(q[1] for q in pts) else 1
    pts.sort(key=lambda q: q[ax])
    q = pts[round(t * (len(pts) - 1))]
    return (round(q[0], 1), round(q[1], 1))


def entlang(pts, anteile):
    """Punkte auf einem Linienzug bei den gegebenen Anteilen seiner Laenge"""
    seg = [math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:])]; L = sum(seg); out = []
    for t in anteile:
        d = t * L
        for (a, b), l in zip(zip(pts, pts[1:]), seg):
            if d <= l or (a, b) == (pts[-2], pts[-1]):
                k = min(1.0, d / l); out.append((round(a[0] + (b[0] - a[0]) * k, 1), round(a[1] + (b[1] - a[1]) * k, 1))); break
            d -= l
    return out


def osm_ll(nr):
    """Breite und Laenge der Mitte eines OSM-Wegs (Passpunkt, unabhaengig von den Zahlen in dieser Datei)"""
    m = next(o["m"] for o in S.osm() if o.get("id") == nr and "m" in o)
    return tuple(round(v, 6) for v in F.m2ll((min(q[0] for q in m) + max(q[0] for q in m)) / 2, (min(q[1] for q in m) + max(q[1] for q in m)) / 2))


def box(pts, rand=4):
    return (min(q[0] for q in pts) - rand, min(q[1] for q in pts) - rand, max(q[0] for q in pts) + rand, max(q[1] for q in pts) + rand)


# ---------------------------------------------------------------- Ankommen (ausflug)
O("bushalt", "Bushaltestelle am Hafen", "haltestelle", "ausflug", rect=(244, 300, 272, 336), tags=["bus", "ankunft"], schild="Bus",
  spots={"halt": [(257, 321, "bus")], "schlange": [(256, 314)], "sitz": [(255, 326), (255, 330)]},
  echt="Haltestelle „Port“ an der Avinguda de Santa Eulària", ll=(38.91138, 1.43450))
O("taxistand", "Taxistand", "haltestelle", "ausflug", rect=(288, 210, 324, 232), tags=["taxi", "ankunft"], schild="Taxi",
  spots={"halt": [(305, 222, "taxi")], "schlange": [(299, 224)]}, echt="Avinguda de Bartomeu de Rosselló (Lage nach Kenntnis der Stadt, in OSM nicht eingetragen)")
O("anleger", "Anleger der Hafenboote", "anleger", "ausflug", rect=(12, 262, 40, 282), tags=["boot", "ankunft"], schild="Anleger",
  spots={"halt": [(25, 273, "boot")], "liegeplatz": [(25, 275, 12, "laengs")], "schlange": [(21, 268)], "sitz": [(31, 266)]},
  echt="Kai vor der Plaça d’Antoni Riquer")

# ---------------------------------------------------------------- Hafen (hafen)
_kw = lambda x: 283 - (x + 16) * 0.105                      # Kaikante West (y bei x), aus der Kuestenlinie
_ko = lambda x: 269 - (-64 - x) * 0.283                     # Kaikante Ost
O("kai-west", "Kai West", "kai", "hafen", rect=(0, 248, 172, 284), tags=["kai", "promenade"], schild="Kai West",
  spots={"liegeplatz": [(x, round(_kw(x) - 3, 1), l, "heck") for x, l in ((48, 14), (64, 16), (80, 14), (124, 18))], "aussicht": [(60, round(_kw(60) - 3, 1), "hafen")],
         "sitz": [(52, 262), (88, 258), (134, 254)]}, echt="Passeig Marítim vor La Marina (Marina am Westkai)")
O("kai-ost", "Kai Ost", "kai", "hafen", rect=(-300, 208, -62, 270), tags=["kai", "promenade"], schild="Kai Ost",
  # Abnahme 26.12.2026: Die Liegeplaetze lagen 3 bis 6 Felder hinter der Kaikante (die Kueste knickt nach Osten ab, _ko ist eine Gerade), der zweite und dritte auf der
  # Promenade an der Fahrbahn; wer dort putzt oder den Namen am Heck malt, stand weit weg von der Yacht. Jetzt je das letzte Feld vor dem Wasser, gleiche Spalte.
  spots={"liegeplatz": [(-108, 259, 46, "laengs"), (-166, 247, 62, "laengs"), (-224, 235, 38, "laengs")], "aussicht": [(-140, round(_ko(-140) - 3, 1), "hafen")],
         "sitz": [(-120, 246), (-180, 228), (-236, 214)]}, echt="Avinguda de les Andanes vor Sa Penya (Liegeplätze der großen Yachten)")
_s1 = [(147, 249), (164, 339)]; _s2 = [(101, 257), (118, 350)]; _s3 = [(-329, 280), (-356, 327), (-385, 377)]
O("yachtsteg-1", "Yachtsteg 1", "steg", "hafen", rect=box(_s1), tags=["steg", "yachten"], schild="Steg 1",
  spots={"liegeplatz": [(x, y, 14 + 2 * i, "heck", "lr"[j]) for i, (x, y) in enumerate(entlang(_s1, (0.42, 0.58, 0.74, 0.9))) for j in (0, 1)], "treff": [entlang(_s1, (0.3,))[0]]},
  echt="westlicher Steg der Marina am Westkai (OSM 803900929)")
O("yachtsteg-2", "Yachtsteg 2", "steg", "hafen", rect=box(_s2, 6), tags=["steg", "yachten"], schild="Steg 2",
  spots={"liegeplatz": [(x, y, 16 + 2 * i, "heck", "lr"[j]) for i, (x, y) in enumerate(entlang(_s2, (0.42, 0.58, 0.74))) for j in (0, 1)] + [(117.5, 347, 42, "kopf", "u")],
         "treff": [entlang(_s2, (0.3,))[0]], "schlange": [entlang(_s2, (0.9,))[0]]},
  tuer_bei=((117.5, 347), "u"), enter="stadt-yacht", echt="östlicher Steg der Marina am Westkai (OSM 803900930); die Party-Yacht am Kopf ist erfunden")
O("yachtsteg-3", "Yachtsteg 3", "steg", "hafen", rect=box(_s3), tags=["steg", "yachten"], schild="Steg 3",
  spots={"liegeplatz": [(x, y, 22 + 4 * i, "laengs", "r") for i, (x, y) in enumerate(entlang(_s3, (0.3, 0.55, 0.8)))], "treff": [entlang(_s3, (0.1,))[0]]},
  echt="Schwimmsteg innen an der Mole (OSM 107994795)")
O("faehrterminal", "Fährterminal", "faehre", "hafen", rect=(-72, 298, -8, 400), tags=["faehre"], schild="Fähre",
  front=((-29, 345), "o"),      # Korrektur 26.12.2026: vor der gezeichneten Tuer in der Suedfassade (Feld 230/332); vorher an der Nordwand (228/321, Dachkante)
  spots={"halt": [(-31, 392, "faehre"), (-56, 388, "faehre")], "sitz": [(-42, 311), (-24, 311), (-46, 308)]},
  echt="Gebäude auf der Pier Es Martell (OSM 1549870924), dort stand die alte Estació Marítima", ll=osm_ll(1549870924))
# Korrektur 26.12.2026: Der gezeichnete Sockel mit seinen Stufen ist gesperrt (game.FEST_DAZU). Die Stelle `denkmal` liegt deshalb vorn auf der untersten Stufe
# (236/296,9) statt in der Mitte: So grenzt sie an ein begehbares Feld, und wer den Obelisken ansieht, steht davor.
O("obelisk", "Obelisk der Korsaren", "denkmal", "hafen", rect=(-28, 260, -8, 280), tags=["denkmal"], schild="Obelisk",
  spots={"denkmal": [(-18, 273.8)], "sitz": [(-22.5, 270), (-13.5, 270), (-18, 265.5), (-18, 274.5)], "treff": [(-18, 262)]},
  echt="Monumento a los Corsarios", ll=osm_ll(803664356))
# Abnahme 26.12.2026: Die Llauts liegen mit dem Heck an der schraegen Kaikante im Osten (v_hafen.BOOTE_HAND, Felder 88-93 / 282-291); die ersten beiden Liegeplaetze lagen
# mitten auf dem Platz zwischen den Netzen (77/283, 74/289), die erste Verkaufsstelle auf der Treppe zur Mole (71/278). Jetzt: Feld am Kai vor dem blauen und dem gelben Boot,
# Verkauf am Fuss der Treppe zwischen Waage und Fass. Das Rechteck reicht dafuer bis an diese Kaikante (Feld 94; Kai Ost beginnt bei 95).
# VOR DEM NAECHSTEN BACKEN: in v_hafen.BOOTE 'fischerkai:0', 'fischerkai:1' und 'kai-ost:2' auf dict(weg=True) setzen. Das Geruest erreicht diese Liegeplaetze jetzt
# (Wasserkante naeher als 6 Felder) und legte sonst je ein zweites Boot ueber die von Hand gesetzten (BOOTE_HAND).
O("fischerkai", "Fischerkai", "kai", "hafen", rect=(-374, 210, -300, 284), tags=["kai", "fischer"], schild="Fischerkai", mitte=(-348, 247),
  spots={"liegeplatz": [(-305, 245, 9, "heck"), (-313, 257, 9, "heck"), (-349, 270, 10, "laengs")], "verkauf": [(-341, 240), (-352, 242)], "sitz": [(-356, 226)], "treff": [(-349, 247)]},
  echt="Fuß der Mole bei Sa Riba, dem alten Fischerviertel; der heutige Fischereihafen liegt außerhalb der Karte im Nordwesten")
O("mole", "Mole", "mole", "hafen", rect=(-472, 272, -372, 448), tags=["mole", "aussicht"], schild="Mole",
  spots={"leuchtfeuer": [(-458, 431)], "aussicht": [(-452, 422, "meer")], "sitz": [(-396, 302), (-416, 340), (-436, 380)]},
  echt="Wellenbrecher mit Leuchtfeuer (OSM 803664357, Knoten 3644398380)", ll=(38.9108, 1.4428))

# ---------------------------------------------------------------- La Marina, Sa Penya, vor dem Tor
O("hippiemarkt", "Hippiemarkt", "markt", "laeden", rect=(-50, 222, 24, 254), tags=["markt", "abends"], schild="Hippiemarkt",
  spots={"stand": [(x, y) for y in (232, 244) for x in (-44, -36, -28, -20, -12)] + [(2, 228), (10, 230), (18, 232)], "treff": [(-26, 238)]},
  echt="Plaça d’Antoni Riquer und Plaça de sa Tertúlia (abendlicher Markt von La Marina)")
O("placa-riba", "Plaça de sa Riba", "stadtplatz", "laeden", rect=(-328, 174, -244, 208), tags=["platz"], schild="Plaça de sa Riba",
  spots={"stand": [(-300, 190), (-290, 193), (-280, 190), (-270, 193)], "sitz": [(-262, 184), (-262, 198)], "aussicht": [(-318, 196, "hafen")], "treff": [(-285, 197)]},
  echt="Plaça de sa Riba", ll=(38.90902, 1.44020))
O("mercat-vell", "Mercat Vell", "markthalle", "laeden", rect=(-16, 94, 6, 128), tags=["markt"], schild="Mercat Vell",
  spots={"stand": [(x, y) for x in (-13.5, 3.5) for y in (102, 108, 114, 120)], "treff": [(-5, 127)]},
  echt="Säulenhalle mitten auf der Plaça de la Constitució (OSM-Gebäude 374849949)", ll=osm_ll(374849949))
O("placa-constitucio", "Plaça de la Constitució", "stadtplatz", "laeden", rect=(-27, 84, 17, 136), tags=["platz"],
  spots={"sitz": [(-20, 92), (10, 92), (10, 128), (-20, 131)], "treff": [(-5, 89)]}, echt="Plaça de la Constitució", ll=(38.90894, 1.43687))
O("peixateria", "Sa Peixateria", "markthalle", "laeden", rect=(-66, 44, -34, 80), tags=["markt"],
  spots={"stand": [(-64, 62), (-36, 62)]}, echt="achteckige alte Fischhalle (in OSM als „Mercat Vell“ beschriftet)", ll=osm_ll(322870524))
O("sa-penya", "Sa Penya", "stadtplatz", "stadtleute", rect=(-118, 138, -90, 158), tags=["platz"], schild="Sa Penya",
  spots={"sitz": [(-108, 146), (-100, 150)], "stadtkatze": [(-112, 152), (-95, 144)], "treff": [(-104, 148)]}, echt="Plaça de sa Drassaneta, Mitte des Viertels Sa Penya", ll=(38.90906, 1.43807))

# ---------------------------------------------------------------- Westen
O("vara-de-rey", "Passeig de Vara de Rey", "promenade", "stadtleute", rect=(180, 15, 350, 150), tags=["promenade"], schild="Vara de Rey",
  spots={"denkmal": [(261, 82)], "sitz": [(254.5, 82), (267.5, 82), (261, 75.5), (261, 88.5)], "treff": [(250, 92)]}, echt="Passeig de Vara de Rey mit dem Denkmal", ll=(38.90928, 1.43380))
O("placa-parc", "Plaça del Parc", "stadtplatz", "stadtleute", rect=(201, 14, 257, 76), tags=["platz"], schild="Plaça del Parc",
  spots={"brunnen": [(229, 45)], "sitz": [(222, 40), (236, 50), (229, 56)], "treff": [(229, 50)]}, echt="Plaça des Parc; der Brunnen in der Mitte ist angenommen", ll=(38.90883, 1.43409))

# ---------------------------------------------------------------- Dalt Vila (altstadt)
O("portal-taules", "Portal de ses Taules", "tor", "altstadt", rect=(-16, 18, 2, 42), tags=["tor"], schild="Portal de ses Taules",
  spots={"tor": [(-8, 27)], "statue": [(-11.5, 31), (-4.5, 31)], "treff": [(-8, 38)]}, echt="Haupttor mit Zugbrücke (OSM: gemeinsamer Knoten von Weg und Mauer)", ll=F.m2ll(-8, 26))
O("pati-armes", "Pati d’Armes", "waffenhof", "altstadt", rect=(-14, 9, 20, 21), tags=["hof"], spots={"sitz": [(-8, 13), (12, 13)], "treff": [(3, 15)]}, echt="Waffenhof hinter dem Tor")
O("placa-vila", "Plaça de Vila", "stadtplatz", "altstadt", rect=(20, 2, 106, 28), tags=["platz"], schild="Plaça de Vila",
  spots={"brunnen": [(83, 25)], "sitz": [(40, 14), (62, 16)], "treff": [(55, 15)]}, echt="Plaça de Vila", ll=(38.90828, 1.43580))
# Korrektur 26.12.2026: Das Standbild steht mitten im Beet (Sockel 195 / 162-163), zwei Felder vom Pflaster; die Stelle wurde auf das Pflaster unter die Baeume gezogen (195,5/160,5).
# Jetzt am oberen Rand des Sockels (195,5/161,9): das Feld grenzt ans Pflaster, die Stelle bleibt, wo sie ist.
O("sa-carrossa", "Sa Carrossa", "gasse", "altstadt", rect=(-165, -4, -50, 22), tags=["rampe"],
  spots={"denkmal": [(-99, 3.8)], "sitz": [(-92, 9), (-106, 9)], "treff": [(-80, 12)]},
  echt="Carrer de sa Carrossa mit dem Standbild von Isidor Macabich")
O("placa-sol", "Plaça del Sol", "stadtplatz", "altstadt", rect=(195, -54, 235, -22), tags=["platz"], schild="Plaça del Sol",
  spots={"sitz": [(205, -36), (215, -40)], "aussicht": [(228, -30, "westen")], "treff": [(212, -36)]}, echt="Plaça del Sol", ll=(38.90810, 1.43403))
O("sant-domingo", "Sant Domingo", "kirche", "altstadt", rect=(-188, -50, -136, 8), tags=["kirche"], schild="Sant Domingo",
  portal=((-139, -22), "l"), echt="Església de Sant Domingo (OSM 322866354)", ll=osm_ll(322866354))
O("rathausplatz", "Rathausplatz", "stadtplatz", "altstadt", rect=(-190, -106, -116, -50), tags=["platz", "aussicht"], schild="Rathaus",
  spots={"aussicht": [(-178, -97, "meer")], "denkmal": [(-174, -89)], "sitz": [(-160, -84), (-146, -76)], "treff": [(-150, -80)]},
  echt="Plaça d’Espanya vor dem Ajuntament, mit dem Mirador del poeta Marià Villangómez", ll=osm_ll(607139459))
O("carrer-major", "Carrer Major", "gasse", "altstadt", rect=(-5, -168, 128, -113), tags=["gasse"], schild="Carrer Major",
  spots={"treff": [an("Carrer Major", 0.5)]}, echt="Carrer Major mit den Herrenhäusern")
O("kathedralplatz", "Kathedralplatz", "stadtplatz", "altstadt", rect=(-52, -140, -4, -100), tags=["platz", "aussicht"], schild="Kathedrale",
  portal=((-27, -124), "l"), enter="stadt-kathedrale",
  spots={"aussicht": [(-14, -104, "hafen")], "sitz": [(-20, -112), (-30, -108)], "treff": [(-20, -120)]},
  echt="Plaça de la Catedral mit dem Mirador del Rei Jaume I; Tür an der Catedral d’Eivissa", ll=osm_ll(322862991))
# Abnahme 26.12.2026: Das Rechteck reichte bis Feld 284; um seine Mitte (252/68, Dach der Burg) lag im Umkreis von 8 Feldern kein begehbares Feld, und wer ohne Platz
# dorthin versetzt wurde, stand auf dem Dach fest. Jetzt endet es bei Feld 253 (Fluegel mit dem Geruest): Die Mitte landet an der Placa de l'Almudaina,
# ein Feld unterhalb des Rechtecks von Sant Bernat (sonst hiesse der Ort in der Anzeige nach dem Bollwerk). Das Schild bleibt ueber der Burg.
# Korrektur 26.12.2026: Bei Feld 253 endete der Ort mitten in der Baustelle. Die Regel des Pakets altstadt (Bauzaun, js/ibiza/altstadt/museum.js hinterZaun) gilt nur im
# Ort und sperrt die Ronda von Feld 250 bis zum zweiten Zaun bei 264; die Felder 254 bis 264 lagen ausserhalb, von Osten kam man ohne Loch im Zaun zum hoechsten Punkt.
# Jetzt reicht das Rechteck bis Feld 264. Die Mitte (242/68) hat die Ronda in 8 Feldern (235/60).
O("burg", "Burg", "burg", "altstadt", rect=(-50, -229, 40, -134), tags=["burg", "baustelle"], schild="Burg", viertel="oben", mitte=(15, -181.5),
  spots={"treff": [an("Plaça de L'Almudaina", 0.5)], "aussicht": [(3, -209, "süden")]}, echt="Castell und Almudaina (OSM 607136377); Treffpunkt an der Plaça de l’Almudaina", ll=osm_ll(607136377))
O("portal-nou", "Portal Nou", "tor", "altstadt", rect=(236, -92, 262, -58), tags=["tor"], schild="Portal Nou",
  spots={"tor": [(247, -76)], "treff": [(253, -85)]}, echt="Tor neben dem Baluard de Sant Pere (OSM: gemeinsamer Knoten, Tunnel 242644955)", ll=F.m2ll(247, -76))
O("mauergang", "Mauergang", "wehrgang", "altstadt", rect=(172, -194, 244, -76), tags=["mauer", "aussicht"], schild="Mauergang",
  spots={"aussicht": [(*an("Ronda de Giovanni Batista Calvi", t), "westen") for t in (0.25, 0.6, 0.9)], "treff": [an("Ronda de Giovanni Batista Calvi", 0.45)]},
  echt="Ronda de Giovanni Batista Calvi auf der Westmauer zwischen Sant Pere und Sant Jaume")
O("es-soto", "Es Soto", "hang", "altstadt", rect=(-262, -318, -70, -150), tags=["hang", "abseits"], echt="Südosthang unter der Mauer mit Trampelpfaden; von hier führt der Túnel de la Catedral hinein")
_KANONEN = {"santa-llucia": [(-125, 47), (-125, 53), (-125, 59), (-124, 65)], "sant-jaume": [(194, -204), (192, -209), (188, -213), (182, -213), (172, -215)]}
_AUSSICHT = {"santa-llucia": [(-200, 105, "hafen"), (-124, 70, "hafen")], "sant-joan": [(80, 79, "marina"), (120, 48, "westen")], "sant-pere": [(250, -58, "westen"), (288, -45, "westen")],
             "sant-jaume": [(190, -214, "süden")], "sant-jordi": [(52, -250, "meer")], "sant-bernat": [(-50, -220, "meer")], "santa-tecla": [(-110, -112, "meer")], "es-revelli": [(-158, -120, "meer")]}
_LL = {"santa-llucia": (38.90827, 1.43859), "sant-joan": (38.90873, 1.43583), "sant-pere": (38.90814, 1.43338), "sant-jaume": (38.90666, 1.43389), "sant-jordi": (38.90592, 1.43517),
       "sant-bernat": (38.90605, 1.43638), "santa-tecla": (38.90683, 1.43729), "es-revelli": (38.90674, 1.43791)}
_NAME = {"santa-llucia": "Baluard de Santa Llúcia", "sant-joan": "Baluard de Sant Joan", "sant-pere": "Baluard de Sant Pere", "sant-jaume": "Baluard de Sant Jaume",
         "sant-jordi": "Baluard de Sant Jordi", "sant-bernat": "Baluard de Sant Bernat", "santa-tecla": "Baluard de Santa Tecla", "es-revelli": "Es Revellí"}
import viertel as _V
for _n, (_pts, _) in _V.BOLLWERK.items():
    _o = O(("" if _n == "es-revelli" else "bastion-") + _n, _NAME[_n], "bollwerk", "altstadt", rect=box(_pts, 0), tags=["bollwerk", "aussicht"], schild=_NAME[_n].replace("Baluard de ", ""),
           spots={"aussicht": _AUSSICHT[_n], **({"kanone": _KANONEN[_n]} if _n in _KANONEN else {})}, echt=_NAME[_n] + " (OSM: place=locality, Umriss aus dem Mauerring)", ll=_LL[_n])
    if _n == "sant-jaume": _o.update(tuer_bei=((180, -213), "o"), enter="stadt-museum", echt=_o["echt"] + "; der Eingang in die Kasematte ist angenommen")
    if _n == "santa-tecla": _o["spots"]["fahne"] = [(-100, -108)]

# ---------------------------------------------------------------- Parzellen: Laeden, Lokale, Bars
_K = {"laden": ("laden", "Laden", "laeden"), "lokal": ("lokal", "Lokal", "lokale"), "stadtbar": ("bar", "Bar", "nachtleben")}


def P(nr, kind, art, wo, seite, terr=None, enter=None):
    pre, wort, paket = _K[kind]
    pos = an(*wo) if isinstance(wo[0], str) else wo
    O(f"{pre}-{nr:02d}", f"{wort} {nr}", kind, paket, art=art, front=(pos, seite), terr=terr, enter=enter, echt=(wo[0] if isinstance(wo[0], str) else "") + (" (Platz)" if terr else ""))


# Laeden: Gassen von La Marina, am Fuss der Rampe, Sa Penya, Placa de Vila, Hafenfront
P(1, "laden", "souvenir", ("Carrer de Josep Verdera", 0.25), "o")
P(2, "laden", "mode", ("Carrer de Josep Verdera", 0.7), "o")
P(3, "laden", "keramik", ("Carrer de Mar", 0.3), "l")
# Korrektur 26.12.2026: Laden 4 und 6 hatten das Haus neben bzw. unter dem Tuerfeld (Carrer de Mar 0,65 „r“, Carrer de sa Creu 0,75 „u“): Die Karte zeigt dort nur das Dach,
# der Haendler stand an der Dachkante. Jetzt an derselben Gasse vor einem Haus ueber dem Tuerfeld (Felder 258/242 und 298/259); dort zeichnet das Geruest die Ladenfront.
P(4, "laden", "schmuck", (27, 165), "o"); ORTE[-1]["echt"] = "Carrer de Mar"
P(5, "laden", "leder", ("Carrer de sa Creu", 0.35), "o")
P(6, "laden", "hut", (107, 199), "o"); ORTE[-1]["echt"] = "Carrer de sa Creu"
P(7, "laden", "mode", ("Carrer de Castelar", 0.4), "l")
P(8, "laden", "souvenir", ("Carrer d'Antoni Palau", 0.75), "u")
P(9, "laden", "galerie", ("Carrer de Guillem de Montgrí", 0.4), "r")
P(10, "laden", "likör", ("Carrer del Bisbe Cardona", 0.5), "l")
P(11, "laden", "souvenir", ("Carrer de sa Xeringa", 0.5), "r", enter="stadt-laden")
P(12, "laden", "markt", (-14.5, 110), "r")
P(13, "laden", "keramik", ("Carrer de Bisbe Torres Mayans", 0.6), "l")
P(14, "laden", "mode", ("Carrer d'Enmig", 0.25), "o")
P(15, "laden", "schmuck", ("Carrer d'Enmig", 0.6), "o")
P(16, "laden", "leder", ("Carrer de la Mare de Déu", 0.62), "o")
P(17, "laden", "galerie", ("Plaça de Vila", 0.3), "o")
P(18, "laden", "hut", ("Carrer de Ciprià Garijo", 0.35), "o")
O("laden-19", "Laden 19", "laden", "laeden", art="decke", spots={"verkauf": [(-150, 238), (-146, 238), (-142, 238)], "personal": [(-146, 236, "verkauf")], "treff": [(-146, 242)], "schlange": [(-152, 241)]},
  echt="fliegender Händler mit Decke auf der Hafenpromenade (erfunden, Ort typisch)")
O("laden-20", "Laden 20", "laden", "laeden", art="decke", spots={"verkauf": [(238, 104), (242, 101), (246, 98)], "personal": [(241, 99, "verkauf")], "treff": [(245, 103)], "schlange": [(236, 107)]},
  echt="fliegender Händler mit Decke an der Vara de Rey (erfunden, Ort typisch)")
# Lokale: Hafenfront, Placa de sa Riba, Mercat Vell, Placa de Vila, Sa Carrossa, La Marina, Westen, Carrer Major
P(1, "lokal", "fisch", ("Carrer de Lluís Tur i Palau", 0.3), "o", terr=(7, 3))
P(2, "lokal", "paella", ("Carrer de Lluís Tur i Palau", 0.55), "o", terr=(7, 3))
P(3, "lokal", "tapas", ("Carrer de Ciprià Garijo", 0.15), "o", terr=(7, 3))
P(4, "lokal", "pizza", ("Carrer de Ciprià Garijo", 0.85), "o", terr=(7, 3))
P(5, "lokal", "eis", ("Plaça de sa Tertúlia", 0.5), "o")
P(6, "lokal", "bäckerei", (-24.5, 96), "l", terr=(5, 2))
P(7, "lokal", "fein", ("Plaça de Vila", 0.55), "u", terr=(7, 2), enter="stadt-lokal")
P(8, "lokal", "tapas", ("Plaça de Vila", 0.82), "o", terr=(5, 2))
P(9, "lokal", "bodega", ("Carrer de sa Carrossa", 0.9), "u", terr=(5, 2))
P(10, "lokal", "saft", ("Carrer des Paraires", 0.5), "o")
P(11, "lokal", "imbiss", ("Avinguda de Bartomeu Ramon i Tur", 0.5), "l")
ORTE[-1]["spots"] = {"schlange": [(193, 197)], "treff": [(193, 199)]}      # Abnahme 26.12.2026: Der Gehsteig ist dort 1 Feld breit, die abgeleiteten Stellen lagen auf dem Asphalt (342/256, 342/257); jetzt am Haus entlang
P(12, "lokal", "paella", (214, 62), "l", terr=(5, 3))
P(13, "lokal", "eis", (300, 78), "u", terr=(5, 2))
P(14, "lokal", "fisch", (-286, 178), "o", terr=(7, 3))
P(15, "lokal", "fein", ("Carrer Major", 0.6), "o")
# Bars: Hafen, Sa Penya, Dachterrasse oben, Placa del Sol, Placa del Parc, La Marina, Sa Carrossa, Fels an der Ostspitze
P(1, "stadtbar", "cocktail", ("Carrer de Ciprià Garijo", 0.6), "o", terr=(5, 2))
P(2, "stadtbar", "pub", (158.5, 217), "o", terr=(5, 2))
P(3, "stadtbar", "live", ("Carrer de la Mare de Déu", 0.42), "u")
P(4, "stadtbar", "tanz", ("Carrer de la Mare de Déu", 0.78), "o", enter="stadt-club")
P(5, "stadtbar", "cocktail", ("Carrer Alt", 0.5), "u")
P(6, "stadtbar", "dach", ("Carrer de la Conquista", 0.4), "l")
P(7, "stadtbar", "cocktail", (214, -46), "o", terr=(5, 2))
P(8, "stadtbar", "pub", (246, 40), "r", terr=(5, 2))
P(9, "stadtbar", "live", ("Carrer de Castelar", 0.78), "r")
P(10, "stadtbar", "wein", ("Carrer de sa Carrossa", 0.2), "o")
P(11, "stadtbar", "fels", ("Carrer de Miranda", 0.5), "u")

TUEREN = [dict(enter="stadt-kathedrale", name="Eingang Kathedrale"), dict(enter="stadt-museum", name="Eingang Museum im Bollwerk"), dict(enter="stadt-yacht", name="Gangway der Yacht"),
          dict(enter="stadt-club", name="Eingang Club"), dict(enter="stadt-laden", name="Eingang Souvenirladen"), dict(enter="stadt-lokal", name="Eingang Restaurant")]
# Stellen ohne eigenen Ort (kommen an den kleinsten Ort, in dem sie liegen, sonst an 'stadt'). Katzen und Moewen sind ausgedacht.
# Katzen und Moewen heissen als Stellen `stadtkatze`, `stadtmoewe`: Die Stellen `katze` und `moewe` gehoeren den Tieren des Resorts (Paket entdecken zaehlt, ob sie bewohnt sind).
STADT_SPOTS = {"stadtkatze": [(-230, 150), (-150, 135), (-75, 120), (40, -30), (120, -60), (-60, -50), (10, 150), (100, 180), (-20, -150), (150, -120)],
               "stadtmoewe": [(-100, 258), (60, 274), (-340, 250), (-440, 400), (-30, 380), (150, 300), (-200, -100), (-300, 180)]}


# ---- Umrechnen in Felder (orte.py arbeitet nur in Feldern)
def _t(p):
    return (*[round(v, 2) for v in F.m2t(p[0], p[1])], *p[2:])


for _o in ORTE:
    if _o.get("rect"):
        _r = _o["rect"]; _o.setdefault("mitte", ((_r[0] + _r[2]) / 2, (_r[1] + _r[3]) / 2)); _o["rect"] = (*F.m2t(_r[0], _r[1]), *[v - 0.01 for v in F.m2t(_r[2], _r[3])])
    else:
        _q = (_o.get("front") or _o.get("portal") or [next(iter(_o["spots"].values()))[0]])[0]; _o["mitte"] = (_q[0], _q[1])
    for _k in ("front", "portal", "tuer_bei"):
        if _o.get(_k): _o[_k] = (F.m2t(*_o[_k][0]), _o[_k][1])
    _o["spots"] = {k: [_t(p) for p in v] for k, v in _o.get("spots", {}).items()}
STADT_SPOTS_FELD = {k: [_t(p) for p in v] for k, v in STADT_SPOTS.items()}
