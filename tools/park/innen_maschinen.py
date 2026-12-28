"""Innenraeume des Freizeitparks Imaginelane, Gruppe „Reich der Maschinen und Eingang“ (Stufe 8), als Zusatzkarten park-<kennung>.
AUSGEDACHT sind alle Grundrisse: Die Karten-JSON kennt je Gebaeude nur Umriss, Tuerfeld und die Treppen der Servicegaenge; die Aufteilung folgt
dem Auftrag (prompt-3d-gesamtpark.md) und dem Detailbuch (imaginelane-detailbuch.md). Vertrag und Uebergabe: docs/park/innen-maschinen.md.

Backen:   python tools/ibiza/zusatz.py raum tools/park/innen_maschinen.py park-kesselhaus        (eine Karte)
          python tools/park/innen_maschinen.py backe [kennung …]                                (alle oder die genannten)
Ansehen:  python tools/park/innen_maschinen.py bild <ordner> [kennung …]                        (Grund- und Deck-Ebene zusammengesetzt als PNG)
Danach:   node --test test/park/innen-maschinen.test.mjs test/ibiza-welt/zusatzkarten.test.mjs"""
import pathlib, sys

HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER)); sys.path.insert(0, str(HIER.parent / "ibiza"))
from innen_maschinen_basis import Geo, Grund, ParkRoom, T, M          # noqa: E402
import infurn as F, infurn2 as G                                       # noqa: E402
import moebel_maschinen as A, moebel_maschinen2 as B                   # noqa: E402

GAENGE = "park-gaenge"          # Ebene der Servicegaenge (baut ein anderes Paket)
DUNKEL, LEDER, TISCH = (84, 54, 36), (104, 56, 40), (126, 86, 54)


def treppe(geo):
    """Legendeneintrag fuer die Treppe zum Servicegang: Name aus der JSON"""
    (i, j, name), = geo.treppen
    return (i, j), dict(enter=GAENGE, name=f"Treppe und Lastenaufzug · {name}", bild="treppe")


def kulisse(name="Personal", bild="kessel"):
    """Durchgang in einen Personalbereich, der nach Kulisse aussieht (Legende mit walk=True): begehbares Feld, gemalt als Kesselblech mit Ventilrad
    (kessel), als Regalrueckwand (regal) oder als schwere Kuehltuer (kuehl). Stelle „kulissentuer“ mit Namen: daran haengen andere Pakete den Zutritt."""
    def item(room, x, y, w, h):
        a, b = x * T, y * T
        room.spot("kulissentuer", a + 16, b + 16, name)

        def draw(d, im):
            if bild == "kuehl":
                d.rectangle([a + 1, b + 1, a + 30, b + 30], fill=(214, 220, 222), outline=(40, 42, 44)); d.rectangle([a + 4, b + 4, a + 27, b + 27], outline=(150, 158, 164))
                d.rectangle([a + 22, b + 11, a + 25, b + 21], fill=A.STAHL, outline=(40, 42, 44)); d.rectangle([a + 6, b + 6, a + 12, b + 10], fill=(120, 200, 230), outline=(40, 42, 44))
            elif bild == "regal":
                d.rectangle([a + 1, b + 1, a + 30, b + 30], fill=(84, 54, 36), outline=(40, 30, 22))
                for v in (b + 10, b + 20): d.line([(a + 2, v), (a + 29, v)], fill=(60, 40, 28), width=2)
                for q in range(a + 4, a + 27, 6): d.rectangle([q, b + 4, q + 3, b + 8], fill=[A.MESSING, A.KUPFER, A.EISEN][q % 3]); d.rectangle([q, b + 13, q + 3, b + 18], fill=[A.BACKSTEIN, A.PATINA, A.MESSING][q % 3])
            else:
                d.rectangle([a + 1, b + 1, a + 30, b + 30], fill=(70, 72, 76), outline=(40, 42, 44))
                for q in range(a + 4, a + 30, 6): d.point((q, b + 4), fill=(126, 128, 132)); d.point((q, b + 27), fill=(126, 128, 132))
                d.ellipse([a + 10, b + 10, a + 22, b + 22], outline=(150, 44, 36), width=2); d.line([(a + 10, b + 16), (a + 22, b + 16)], fill=(150, 44, 36)); d.line([(a + 16, b + 10), (a + 16, b + 22)], fill=(150, 44, 36))
        room.add(b - 500, draw)
    return item


def lampen(r, *stellen, k=0.9):
    for x, y in stellen: A.haengelampe(r, x * T, y * T, k=k)


# ============================================================ Eingang und Vorplatz ============================================================
def kassen():
    """Kassen · Gaesteservice (15 x 11 m): zwei Kassen und der Gaesteservice an einem Schalter, Rollstuhl- und Bollerwagenverleih an der Westwand,
    Schliessfaecher links der Tuer, Fundbuero rechts der Tuer mit Regal und eigenem Tresen. Tuer in der Nordwand (zum Vorplatz)."""
    p = Grund("kassen").bild("""
 #LLL###AFF#
 #####x#####
 #r........#
 #r.....fff#
 #b........#
 #b........#
 #.kkkkgg..#
 #t.......u#
 ###########
            """)
    r = ParkRoom("Kassen · Gästeservice", str(p), floor="ziegel", wall="backstein-holz", ausgang_bild="holz",
        walls={"L": dict(deco=G.lockers(A.MESSING)), "A": dict(deco=A.tafel("plan")), "F": dict(deco=A.shelf("fund"))},
        legend={"r": dict(item=B.leihwagen("rollstuhl")), "b": dict(item=B.leihwagen("bollerwagen")),
                "f": dict(item=B.schalter("n", "fund", DUNKEL)), "k": dict(item=B.schalter("s", "kasse")), "g": dict(item=B.schalter("s", "service")),
                "t": dict(item=A.planschrank()), "u": dict(item=B.staender("prospekte"))})
    for x in (3.5, 8.5): A.haengelampe(r, x * T, 4.2 * T)
    r.zone("kasse", "Kassen", "kasse", (3, 5, 6, 7), "eingang", "tickets")
    r.zone("gaesteservice", "Gästeservice", "service", (7, 5, 10, 7), "eingang", "service")
    r.zone("verleih", "Rollstuhl- und Bollerwagenverleih", "verleih", (2, 3, 2, 5), "eingang", "verleih")
    r.zone("schliessfaecher", "Schließfächer", "schliessfach", (2, 2, 4, 2), "eingang")
    r.zone("fundbuero", "Fundbüro", "fundbuero", (7, 2, 10, 4), "eingang", "fundbuero")
    for i in range(3): r.spot("spind", (2.5 + i) * T, 2.4 * T)
    return r


def medizin():
    """Medizinische Station 1 (15 x 11 m), voll ausgestattet: Anmeldung, zwei Behandlungsliegen hinter der Faltwand, Notfallplatz mit Ueberwachung,
    Defibrillator, Sauerstoff und Infusion, Medikamentenschrank, Verbandwagen, Waschbecken; Liegendanfahrt (Rolltor) fuer den Notarztwagen mit
    der Fahrtrage davor. Tuer in der Nordwand (zum Vorplatz)."""
    p = Grund("medizin-1").bild("""
#MMK###RR##
#####x#####
#.........#
#eee....TT#
#.........#
#llvw.inna#
#ppp.....d#
#ll..SSrro#
###########
            """)
    r = ParkRoom("Medizinische Station 1", str(p), floor="linol", wall="weisskachel", ausgang_bild="holz",
        walls={"M": dict(deco=A.shelf("medizin", (226, 230, 224))), "K": dict(deco=A.tafel("kreuz")), "R": dict(deco=A.scheintuer("rolltor"))},
        legend={"e": dict(item=B.schalter("n", "empfang", A.PATINA)), "T": dict(item=B.liege("trage")), "l": dict(item=B.liege("liege")), "n": dict(item=B.liege("liege")),
                "v": dict(item=B.medgeraet("wagen")), "w": dict(item=G.roomitem("sink")), "i": dict(item=B.medgeraet("infusion")), "a": dict(item=B.medgeraet("monitor")),
                "p": dict(item=B.paravent()), "d": dict(item=B.medgeraet("defi")), "S": dict(item=B.medgeraet("schrank")), "r": dict(item=B.medgeraet("rucksack")),
                "o": dict(item=B.medgeraet("sauerstoff"))})
    for x in (3, 7.5): A.haengelampe(r, x * T, 5.2 * T, k=1.0)
    r.zone("anmeldung", "Anmeldung", "empfang", (1, 2, 4, 4), "medizin")
    r.zone("behandlung", "Behandlungsraum", "behandlung", (1, 5, 5, 7), "medizin", "liegen")
    r.zone("notfall", "Notfallplatz", "behandlung", (6, 4, 9, 7), "medizin", "notfall")
    r.zone("anfahrt", "Liegendanfahrt · Notarztwagen", "anfahrt", (6, 2, 9, 3), "medizin", "notarzt")
    r.spot("anfahrt", 8 * T, 2.5 * T, "notarztwagen")          # hier kommt die Trage vom Wagen herein
    for x, y, rolle in ((7, 4.5, "sanitaeter"), (3.5, 5.5, "sanitaeter")): r.spot("personal", x * T, y * T, rolle)
    return r


# ============================================================ Reich der Maschinen: Service ============================================================
def info():
    """Information Maschinen · Kinderwarteraum (13 x 10 m, um 22 Grad gedreht): Schalter mit zwei Plaetzen, Ausgabe (Pflaster, Sonnencreme, Ladekabel,
    Regenponchos) als Wandregal neben dem Eingang, Kinderwarteraum auf bunten Matten mit Spielzeug und Snacks, Erste-Hilfe-Raum in der Nische."""
    p = Grund("info-ma").bild("""
             
        MM   
      K####  
   UU###ll#  
 #####w...#  
 ##...AAA.## 
 ##iiq.....# 
 ##........x#
  #mkLLs#### 
  ##cT###    
   ####      
   #         """)
    r = ParkRoom("Information · Kinderwarteraum", str(p), floor="dielen", wall="backstein-holz", ausgang_bild="holz", floors={"~": "mats"},
        walls={"M": dict(deco=A.shelf("medizin", (226, 230, 224))), "K": dict(deco=A.tafel("kreuz")), "U": dict(deco=A.tafel("plan")), "A": dict(deco=A.shelf("ausgabe"), rows=1)},
        legend={"l": dict(item=B.liege("liege"), floor="linol"), "w": dict(item=G.roomitem("sink"), floor="linol"), "i": dict(item=B.schalter("n", "info", je=1)), "q": dict(item=kulisse("Information", "regal"), walk=True),
                "m": dict(item=B.spiel("tisch"), floor="mats"), "k": dict(item=B.spiel("kloetze"), floor="mats", walk=True), "L": dict(item=B.spiel("lok"), floor="mats", walk=True),
                "s": dict(item=F.counter("dunkelholz", (236, 228, 210), ["fruit", "juice"], hgt=12), floor="mats"), "c": dict(item=B.spiel("kiste"), floor="mats"), "T": dict(item=B.spiel("kran"), floor="mats")})
    lampen(r, (5, 7.4), (8.5, 6.6))
    r.zone("schalter", "Informationsschalter", "info", (3, 5, 5, 7), "information")
    r.zone("ausgabe", "Ausgabe", "ausgabe", (6, 6, 8, 6), "information", "kostenlos")
    r.zone("kinderwarteraum", "Kinderwarteraum", "kinderwarteraum", (3, 8, 7, 9), "kinder", "spielzeug", "snacks")
    r.zone("erste-hilfe", "Erste-Hilfe-Raum", "erste-hilfe", (6, 3, 9, 5), "medizin")
    for i, was in enumerate(("pflaster", "sonnencreme", "ladekabel", "regenponcho")): r.spot("ausgabe", (6.3 + i * 0.8) * T, 6.4 * T, was)
    r.spot("personal", 7.5 * T, 4.5 * T, "sanitaeter")
    return r


def premium():
    """Premium-Lounge (15 x 12 m, gedreht): Empfangspult am Eingang, Getraenketheke mit Rueckbuffet, Hockern und Abholfenster, Kaminrunde mit Ledersesseln am
    gemauerten Kaminblock, Sofa an der Westwand, Getraenkestation zur Selbstbedienung, Tisch am Fenster."""
    p = Grund("premium-lounge").bild("""
             
   #FU       
   ###SSSS#  
   x..###### 
   #.......# 
   #...vbbb# 
   #.e....## 
  ##.KK...#  
  #s.##..g#  
  #s.~~c.g#  
 ##s.nn.t.#  
 ##a.....##  
 ######pp#   
      ####   
             """)
    r = ParkRoom("Premium-Lounge", str(p), floor="herring", wall="holzpaneel", ausgang_bild="holz",
        walls={"F": dict(deco=A.bogenfenster()), "U": dict(deco=A.tafel("uhr")), "S": dict(deco=G.shelf("bottles", (60, 40, 28), lit=True), split=2), "K": dict(deco=A.kamin(), style="backstein")},
        legend={"b": dict(item=F.counter("kupfer", (60, 44, 36), ["taps", "glasses", "bottles", "coffee"], stools="s", stoolc=LEDER, staff=1, hgt=15, sit=0)),
                "v": dict(item=B.schalter("n", "abholung", DUNKEL)),
                "e": dict(item=F.counter("messing", (60, 44, 36), ["bell"], staff=1, hgt=14)),
                "s": dict(item=F.sofa(LEDER, A.PATINA, face="e", guests=0)), "a": dict(item=F.armchair(LEDER, guests=0, face="e")), "c": dict(item=F.armchair(LEDER, guests=0, face="w")),
                "n": dict(item=F.armchair((60, 84, 76), guests=0, face="n")), "~": dict(item=F.rug(A.BACKSTEIN, A.MESSING), walk=True),
                "t": dict(item=F.table("round", TISCH, chairc=LEDER, guests=0, seats=4, sets=False, deco="candle")),
                "g": dict(item=F.counter("dunkelholz", (236, 228, 210), ["juice", "coffee", "glasses", "ice"], hgt=13)), "p": dict(item=F.plant("palm", A.KUPFER))})
    lampen(r, (5, 5.4), (8, 7.6), (5.5, 11.2))
    r.zone("empfang", "Premium-Lounge · Empfang", "empfang", (4, 3, 5, 6), "premium")
    r.zone("bar", "Premium-Lounge · Getränketheke", "bar", (6, 4, 10, 6), "premium", "getraenke")
    r.zone("kamin", "Premium-Lounge · Kaminrunde", "lounge", (3, 7, 7, 11), "premium", "ruhe")
    r.zone("getraenke", "Premium-Lounge · Getränkestation", "buffet", (8, 7, 9, 11), "premium", "getraenke", "selbstbedienung")
    return r


def laden():
    """Mechanikerladen (15 x 15 m, gedreht): Zahnradwand ueber die ganze Nordwand, Transmissionswelle unter der Decke mit Riemen zur laufenden
    Schau-Dampfmaschine und zur Werkbank, Mini-Dampfmaschinen auf Tischen und im Regal, Vintage-Kleidung an Stangen, Puppe und Hutstaender, Kasse."""
    p = Grund("mechanikerladen").bild("""
          ##  
     ZZZZZZ#  
#DDD########  
 ####......#  
 #dd...kk..H  
 #.........## 
 #.ss.GG....# 
 ##.........# 
  #zz.ww.tt.# 
  #.........# 
  #u.ss.h...x#
  #c.j.###### 
  ######      
              """)
    r = ParkRoom("Mechanikerladen", str(p), floor="dielen", wall="backstein-holz", ausgang_bild="holz",
        walls={"Z": dict(deco=A.zahnradwand()), "D": dict(deco=A.shelf("dampf")), "H": dict(deco=A.shelf("huete"))},
        legend={"d": dict(item=B.dampfmaschine()), "k": dict(item=B.schalter("n", "kasse", DUNKEL)), "s": dict(item=B.kleider("stange")), "G": dict(item=B.dampfmaschine(gross=True)),
                "z": dict(item=B.auslage("zahnrad")), "w": dict(item=A.werkbank()), "t": dict(item=B.auslage("andenken")), "u": dict(item=B.kleider("puppe")),
                "h": dict(item=B.kleider("hutstaender")), "c": dict(item=A.lager("kisten")), "j": dict(item=B.auslage("schmuck"))})
    A.transmission(r, 5, 2, 10, [(6, 6), (7, 8), (3, 4), (9, 5)])
    lampen(r, (4.5, 7.6), (8.5, 7.2), (7.5, 10.2))
    r.zone("kasse", "Mechanikerladen · Kasse", "kasse", (6, 3, 9, 5), "laden")
    r.zone("dampfmaschinen", "Mechanikerladen · Mini-Dampfmaschinen", "laden", (2, 3, 5, 5), "laden", "dampfmaschinen")
    r.zone("zahnraeder", "Mechanikerladen · Zahnräder und Parkartikel", "laden", (3, 7, 11, 9), "laden", "zahnraeder", "parkartikel")
    r.zone("kleidung", "Mechanikerladen · Vintage-Kleidung", "laden", (3, 10, 9, 11), "laden", "kleidung")
    for x, y, was in ((3.5, 5.5, "dampfmaschine"), (6.5, 7.4, "dampfmaschine"), (3.5, 9.4, "zahnraeder"), (9.5, 9.4, "parkartikel"), (4.5, 7.4, "vintage-kleidung"), (5.5, 9.6, "vintage-kleidung"), (7, 3.5, "zahnradwand")):
        r.spot("verkauf", x * T, y * T, was)
    r.spot("geraet", 6.5 * T, 5.3 * T, "transmission")
    return r


# ============================================================ Reich der Maschinen: Gastronomie ============================================================
def schornstein():
    """Schornstein-Lounge (14 x 13 m, gedreht): Fruehstueckscafe. Theke mit Kolbenmaschine, Kuchenvitrine mit Kasse und Abholfenster, dahinter die
    Kuechenzeile mit Waffeleisen und Spuele; Warenaufzug, Kuehlzelle und Muellschleuse als Tueren in der Rueckwand. Drei Tafeln und eine Bank.
    Der Raum fasst keine 60 Plaetze (gezaehlt im Test)."""
    p = Grund("schornstein-lounge").bild("""
        #      
    LCM###     
 ########K     
 ###...Wn##    
 ##Occqa..x#   
 ##........#   
  #.t..t...##
  #.t..t..o.#
  #.t..t....##
  ##.bbbb.#### 
   ########    
   ###         
   #           """)
    r = ParkRoom("Schornstein-Lounge", str(p), floor="bw", wall="backstein-holz", ausgang_bild="holz",
        walls={"L": dict(deco=A.scheintuer("lift")), "C": dict(deco=A.scheintuer("kuehl")), "M": dict(deco=A.scheintuer("muell")), "K": dict(deco=A.kamin())},
        legend={"W": dict(item=B.kueche("waffel"), floor="kitchen"), "n": dict(item=G.kitchen("sink"), floor="kitchen"), "O": dict(item=B.kueche("kaffee")), "q": dict(item=kulisse("Küche Schornstein-Lounge", "regal"), walk=True),
                "c": dict(item=F.counter("kupfer", (60, 44, 36), ["cake", "register"], staff=1, guard=True, hgt=15)), "a": dict(item=B.schalter("n", "abholung", DUNKEL)),
                "t": dict(item=F.table("rect", TISCH, chairc=LEDER, guests=0, sets=False)), "b": dict(item=G.bench(DUNKEL)),
                "o": dict(item=F.table("round", TISCH, chairc=LEDER, guests=0, seats=4, sets=False, deco="flower"))})
    lampen(r, (4.5, 7.6), (7.5, 7.6), (10.5, 7.2))
    r.zone("theke", "Schornstein-Lounge · Theke", "theke", (3, 4, 7, 5), "cafe", "kaffee", "kuchen", "waffeln")
    r.zone("kueche", "Schornstein-Lounge · Küche", "kueche", (4, 3, 8, 3), "kueche")
    r.zone("gastraum", "Schornstein-Lounge · Gastraum", "cafe", (3, 6, 11, 9), "cafe", "fruehstueck")
    for x, was in ((4.5, "aufzug"), (5.5, "kuehlzelle"), (6.5, "muellschleuse")): r.spot(was, x * T, 3.5 * T, "warenaufzug" if was == "aufzug" else was)
    r.spot("geraet", 6.5 * T, 3.5 * T, "spuelkueche")
    for x in range(4, 7): r.kind[3][x] = "kitchen"
    return r


def dampfkessel():
    """Der Dampfkessel (15 x 13 m, gedreht): Premium-Sandwiches. Theke mit zwei Bestellplaetzen, Abholfenster und Ausgabe, offene Kuechenzeile mit
    Schinkenbock, Sandwichpressen und Brotregal, Spuelecke; dahinter das Lager fuer den Zusatzbestand (Aktionen fuer Wartende) mit Warenaufzug, Kuehlzelle
    und Muellschleuse als Tueren. Im Gastraum der namensgebende Kupferkessel; die 80 Plaetze sind die Terrasse draussen (Aussenkarte)."""
    p = Grund("dampfkessel").bild("""
          #    
       TTF#    
   RRRR#####   
 ######....#   
 ##.KK.....x   
 ##.KK.....#   
  #s.......##  
  #jqBBBBaap#  
  ##........#  
   #ttAb...n## 
   #VLCM.m.e## 
   #c....####  
   #######     
    ##         
               """)
    r = ParkRoom("Der Dampfkessel", str(p), floor="ziegel", wall="backstein-eisen", ausgang_bild="holz", floors={":": "kitchen"},
        walls={"T": dict(deco=A.tafel("speisen")), "F": dict(deco=A.bogenfenster()), "R": dict(deco=A.rohre(3)),
               "V": dict(deco=A.shelf("vorrat"), rows=1), "L": dict(deco=A.scheintuer("lift"), rows=1), "C": dict(deco=A.scheintuer("kuehl"), rows=1), "M": dict(deco=A.scheintuer("muell"), rows=1)},
        legend={"K": dict(item=B.kupferkessel()), "s": dict(item=B.stehtisch()), "q": dict(item=kulisse("Küche Dampfkessel"), walk=True), "j": dict(item=A.lager("faesser")),
                "B": dict(item=B.schalter("s", "bestellung")), "a": dict(item=B.schalter("s", "abholung")), "p": dict(item=B.kueche("pass"), floor="kitchen"),
                "t": dict(item=B.kueche("toaster"), floor="kitchen"), "A": dict(item=B.kueche("aufschnitt"), floor="kitchen"), "b": dict(item=B.kueche("brot"), floor="kitchen"),
                "w": dict(item=G.kitchen("steel"), floor="kitchen"), "n": dict(item=G.kitchen("sink"), floor="kitchen"), "m": dict(item=B.kueche("spuelmaschine"), floor="kitchen"),
                "e": dict(item=G.roomitem("bin"), floor="kitchen"), "c": dict(item=A.lager("kisten"), floor="guss")})
    for y in range(8, 12):
        for x in range(4, 12):
            if r.g[y][x] == "." and r.kind[y][x] == "ziegel": r.kind[y][x] = "kitchen" if y < 11 else "guss"
    B.haube(r, 4, 9, 8, 9)
    lampen(r, (7.5, 5.6), (9.5, 5.2))
    r.zone("gastraum", "Der Dampfkessel · Theke", "theke", (3, 3, 11, 7), "imbiss", "sandwiches")
    r.zone("kueche", "Der Dampfkessel · Küche", "kueche", (4, 8, 11, 10), "kueche")
    r.zone("lager", "Der Dampfkessel · Zusatzlager", "lager", (4, 11, 8, 11), "lager", "zusatzbestand")
    for x, was in ((5.5, "aufzug"), (6.5, "kuehlzelle"), (7.5, "muellschleuse")): r.spot(was, x * T, 11.5 * T, "warenaufzug" if was == "aufzug" else was)
    r.spot("geraet", 9.5 * T, 10.5 * T, "spuelkueche"); r.spot("regal", 4.5 * T, 11.5 * T, "zusatzbestand")
    r.spot("theke", 10.5 * T, 6.5 * T, "ausgabe")
    return r


def kesselhaus():
    """Kesselhaus, Erdgeschoss (23 x 19 m): Burger-Restaurant. Bestelltheke mit drei Kassen, Ausgabe und Abholfenster vor der offenen Kueche
    (Bratplatten, Fritteusen, Kartoffeloefen unter der Kupferhaube), zwei Kupferkessel als Schaustuecke, Spuelkueche, begehbare Kuehlzelle; die
    Muellschleuse hinter einer Kulissentuer mit Treppe und Lastenaufzug zum Servicegang (zugleich Warenaufzug aus dem Teillager). Treppe ins Obergeschoss."""
    geo = Geo("kesselhaus"); (tx, ty), td = treppe(geo)
    assert (tx, ty) == (4, 16)
    p = Grund("kesselhaus", geo=geo).bild("""
                 
  #FFMMFF#       
  #######ORRURR##
  #.......#######
  #.ttttt....KK# 
  x..........KK# 
 ##..tttt.uuu..# 
 #.............# 
 #.tttttt.uuu.s# 
 #.............# 
 #s...........s# 
 #.............# 
 #qBBBBBBpaapKK# 
 #...........KK# 
 #ggffooW.nnm.## 
 ########.....#  
####S####.#VV##  
##bb....y.c..v#  
#########.#..v#  
        #######  
                 """)
    r = ParkRoom("Kesselhaus", str(p), floor="bw", wall="backstein-eisen", ausgang_bild="holz",
        tueren={"O": dict(enter="park-kesselhaus-og1", name="Treppe ins Obergeschoss", bild="durchgang"), "S": td},
        walls={"F": dict(deco=A.bogenfenster()), "M": dict(deco=A.tafel("speisen")), "R": dict(deco=A.rohre(3)), "U": dict(deco=A.tafel("uhr")), "V": dict(deco=A.shelf("vorrat"), rows=1)},
        legend={"t": dict(item=F.table("rect", TISCH, chairc=LEDER, guests=0, sets=False)), "u": dict(item=F.table("rect", TISCH, chairc=LEDER, guests=0, sets=False)),
                "K": dict(item=B.kupferkessel()), "s": dict(item=B.stehtisch()), "q": dict(item=kulisse("Küche Kesselhaus"), walk=True),
                "B": dict(item=B.schalter("s", "bestellung")), "a": dict(item=B.schalter("s", "abholung")), "p": dict(item=B.kueche("pass"), floor="kitchen"),
                "g": dict(item=B.kueche("bratplatte"), floor="kitchen"), "f": dict(item=B.kueche("fritteuse"), floor="kitchen"), "o": dict(item=B.kueche("backofen"), floor="kitchen"),
                "W": dict(item=G.kitchen("steel"), floor="kitchen"), "n": dict(item=G.kitchen("sink"), floor="kitchen"), "m": dict(item=B.kueche("spuelmaschine"), floor="kitchen"),
                "b": dict(item=G.roomitem("bin"), floor="guss"), "y": dict(item=kulisse("Müllschleuse Kesselhaus"), walk=True, floor="guss"),
                "c": dict(item=kulisse("Kühlzelle Kesselhaus", "kuehl"), walk=True, floor="kitchen"), "v": dict(item=A.lager("kisten"), floor="kitchen")})
    for y in range(13, 19):
        for x in range(2, 14):
            if r.g[y][x] == "." and r.kind[y][x] == "bw": r.kind[y][x] = "guss" if (y == 17 and x < 8) else "kitchen"
    B.haube(r, 2, 14, 7, 14)
    lampen(r, (4.5, 5.6), (9.5, 7.6), (7, 10.6), (12, 10.6))
    r.zone("gastraum", "Kesselhaus · Gastraum", "restaurant", (2, 3, 14, 11), "restaurant", "burger")
    r.zone("theke", "Kesselhaus · Bestelltheke", "theke", (2, 11, 14, 12), "restaurant", "bestellen")
    r.zone("kueche", "Kesselhaus · Offene Küche", "kueche", (2, 13, 8, 14), "kueche", "offen")
    r.zone("spuelkueche", "Kesselhaus · Spülküche", "kueche", (9, 13, 13, 15), "kueche", "spuelkueche")
    r.zone("kuehlzelle", "Kesselhaus · Kühlzelle", "lager", (10, 17, 13, 18), "kueche", "kuehlzelle")
    r.zone("muellschleuse", "Kesselhaus · Müllschleuse", "personal", (2, 17, 8, 17), "personal", "muell", "servicegang")
    r.spot("aufzug", (tx + 0.5) * T, (ty + 1.5) * T, "warenaufzug"); r.spot("muellschleuse", 5.5 * T, 17.5 * T, "muellschleuse"); r.spot("kuehlzelle", 11.5 * T, 17.5 * T, "kuehlzelle")
    r.spot("geraet", 11 * T, 15.5 * T, "spuelkueche"); r.spot("theke", 9.5 * T, 11.5 * T, "ausgabe"); r.spot("theke", 12.5 * T, 11.5 * T, "ausgabe")
    for x in (3, 5, 7): r.spot("personal", x * T, 13.5 * T, "koch")
    return r


def kesselhaus_og():
    """Kesselhaus, Obergeschoss (gleicher Umriss, gleicher Ursprung): Galerie mit langen Tafeln wie in einer Werkskantine (Mittelgang), die Hauben der beiden Kupferkessel ragen durch den Boden,
    Rohre und Bogenfenster an der Nordwand, Geschirrwagen an der Suedseite. Hinunter geht es ueber die Treppe in der Nordwand."""
    p = Grund("kesselhaus").bild("""
                 
  #FFRRFF#       
  #######xRRFFR##
  #.......#######
  #tttt......KK# 
  #..........KK# 
 ##ttttt.tttt..# 
 #.............# 
 #tttttt.tttttt# 
 #.............# 
 #tttttt.tttttt# 
 #.............# 
 #tttttt.ttttKK# 
 #...........KK# 
 #tttttt.tttt.## 
 #............#  
##tttttt.ttttt#  
##............#  
#########..hh.#  
        #######  
                 """)
    r = ParkRoom("Kesselhaus · Galerie", str(p), floor="dielen", wall="backstein-holz", exit_to="park-kesselhaus", ausgang_bild="durchgang",
        walls={"F": dict(deco=A.bogenfenster()), "R": dict(deco=A.rohre(3))},
        legend={"t": dict(item=F.table("rect", TISCH, chairc=LEDER, guests=0, sets=False)), "K": dict(item=B.kupferkessel()), "h": dict(item=G.roomitem("hkcart"))})
    lampen(r, (5, 7.6), (9, 7.6), (5, 11.6), (9, 11.6), (5, 15.6), (9, 15.6), (12.5, 9.6))
    r.zone("galerie", "Kesselhaus · Galerie", "restaurant", (2, 5, 14, 17), "restaurant", "burger", "obergeschoss")
    r.zone("treppe", "Kesselhaus · Treppenabsatz", "treppe", (3, 3, 9, 4), "treppe")
    return r


# ============================================================ Reich der Maschinen: Wartebereiche ============================================================
STEHEN = 2.0          # Personen je Quadratmeter in einer dichten, noch bequemen Warteschlange (Auftrag: ab 2 gelb, ab 4 rot)


def schlange(r, start, sperre=(), art="schlange"):
    """Stellen der Warteschlange in Laufrichtung: Breitensuche ueber die begehbaren Felder ab dem Eingang (start), sperre = Felder, die nicht dazugehoeren.
    Je Feld [x, y, nr, personen]: nr = Schritte ab dem Eingang, personen = Flaeche des Felds x STEHEN. Gibt die Zahl der Felder zurueck."""
    from collections import deque
    seen = {tuple(start): 0}; q = deque([tuple(start)]); sperre = set(sperre)
    while q:
        x, y = q.popleft()
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (x + a, y + b)
            if n not in seen and n not in sperre and 0 <= n[1] < r.h and 0 <= n[0] < r.w and r.g[n[1]][n[0]] in ".P": seen[n] = seen[(x, y)] + 1; q.append(n)
    for (x, y), n in sorted(seen.items(), key=lambda kv: (kv[1], kv[0])): r.spot(art, (x + 0.5) * T, (y + 0.5) * T, n, round(M * M * STEHEN, 1))
    return len(seen)


def warte_mlc():
    """Wartebereich Volldampf (17 x 16 m, gedreht): Maschinensaal mit zwei laufenden Turbinen in der Mitte; die Schlange laeuft einmal ringsum
    (West, Nord, Ost, Sued) und verlaesst den Saal durch den ueberdachten Gang zur Station in der Turbinenhalle. Schalttafel und Rohre an der Nordwand."""
    p = Grund("warte-mlc").bild("""
               
        SSS#   
 #RRRRRR#####  
########ffww#  
 #..........#  
 #..........#  
 #..TTTTT...#  
 #..TTTTT...#  
 #..gggggg..## 
 #...UUUUU...# 
 ##..UUUUU...# 
  #..g.......# 
  #..g.......# 
  #..g.....### 
  #x#####h##   
  ###          """)
    r = ParkRoom("Wartebereich Volldampf", str(p), floor="guss", wall="backstein-eisen", light=0.82,
        tueren={"h": dict(enter="park-turbinenhalle", name="Gang zur Station Volldampf", bild="durchgang")},
        walls={"S": dict(deco=A.schalttafel()), "R": dict(deco=A.rohre(3))},
        legend={"T": dict(item=A.turbine()), "U": dict(item=A.turbine(patina=False)), "g": dict(item=A.gelaender()), "f": dict(item=A.lager("faesser")), "w": dict(item=A.werkbank())})
    lampen(r, (2.8, 6), (6, 4.6), (10.5, 6.5), (11, 10.5), (8, 12.2), k=1.0)
    schlange(r, (3, 13))
    r.zone("schlange", "Wartebereich Volldampf · Schlange", "schlange", (2, 3, 12, 13), "warten", "turbinen")
    r.zone("turbinen", "Wartebereich Volldampf · Turbinen", "maschine", (4, 6, 9, 10), "turbinen")
    r.spot("zugang", 3.5 * T, 12.5 * T, "schlange")
    return r


def warte_dive():
    """Wartebereich Der Sturz der Maschine (20 x 20 m, gedreht): Die Schlange laeuft durch die Umkleide der Arbeiter (zwei Spindreihen, drei Gaenge),
    durch das Meisterbuero und in einer Kehre auf dem Steg aus Gitterrost ueber die Giessgrube zur Station. Der Premium-Zugang zweigt am Eingang ab, laeuft hinter
    einer Wand an der Grube entlang (ausser Sicht der Schlange) und muendet erst am Steg. Tuer zur Station in der Westwand."""
    p = Grund("warte-dive").bild("""
                 
        UU       
      AA###      
    FF##..S      
  hh##pdd.##     
 ###.......h     
 #.........##    
 #.gLLLLLL..h    
 #.g........##   
 #.g..LLLLLL.#   
 #.g.........##  
 #..RRRMRRRR..#  
 #==..........x# 
 #==~~~~~~~~..## 
 #=======~~~~### 
 #gg~~~==~~###   
 G=======###     
 #~~kk~###       
 ##~~###         
  ####           
  ##             
                 """)
    r = ParkRoom("Wartebereich Der Sturz der Maschine", str(p), floor="pflaster", wall="backstein-eisen", light=0.8, floors={"=": "glutgitter"},
        tueren={"G": dict(enter="park-giesshalle", name="Zur Station Der Sturz der Maschine", bild="durchgang")},
        walls={"U": dict(deco=A.tafel("uhr")), "A": dict(deco=A.shelf("akten")), "F": dict(deco=A.bogenfenster()), "h": dict(deco=A.haken()), "S": dict(deco=A.tafel("stempeluhr")),
               "R": dict(deco=A.rohre(2), rows=1), "M": dict(deco=A.manometer(), rows=1)},
        legend={"p": dict(item=A.planschrank(), floor="dielen"), "d": dict(item=A.schreibtisch(), floor="dielen"), "g": dict(item=A.gelaender()), "L": dict(item=A.spindreihe()),
                "~": dict(item=A.giessgrube(), floor="glut"), "k": dict(item=A.kokillen(), floor="glut")})
    for y in range(3, 7):
        for x in range(2, 11):
            if r.g[y][x] in ".P" and r.kind[y][x] == "pflaster": r.kind[y][x] = "dielen"
    lampen(r, (6, 6.4), (9, 8.6), (6, 10.6), (12.5, 10.6), (8, 12.6), k=1.0)
    premium = [(x, 12) for x in range(4, 12)]
    schlange(r, (12, 11), sperre=premium)
    for n, (x, y) in enumerate(reversed(premium)): r.spot("schlange-premium", (x + 0.5) * T, (y + 0.5) * T, n, round(M * M * STEHEN, 1))
    r.zone("eingang", "Wartebereich Der Sturz der Maschine · Eingang", "eingang", (12, 11, 13, 13), "warten")
    r.zone("umkleide", "Umkleide der Arbeiter", "schlange", (2, 7, 12, 10), "warten", "umkleide")
    r.zone("meisterbuero", "Meisterbüro", "schlange", (2, 3, 11, 6), "warten", "buero")
    r.zone("steg", "Steg über der Gießgrube", "schlange", (2, 11, 8, 16), "warten", "steg")
    r.zone("premium", "Premium-Zugang", "schlange", (4, 12, 11, 12), "warten", "premium")
    r.zone("giessgrube", "Gießgrube", "maschine", (4, 13, 12, 18), "giessgrube", "gesperrt")
    r.spot("zugang", 12.5 * T, 11.5 * T, "schlange"); r.spot("zugang", 11.5 * T, 12.5 * T, "premium")
    return r


# ============================================================ Reich der Maschinen: Hallen der Achterbahnen ============================================================
def _gleisfelder(p, punkte, r=1.45):
    """Freie Felder des Plans, deren Mitte hoechstens r Felder von der geglaetteten Mittellinie liegt (punkte in Feldern: x, y, hoehe)"""
    L = A.glatt([(x * T, y * T, hh) for x, y, hh in punkte], 4.0)
    aus = set()
    for (px, py, _) in L:
        for y in range(int(py / T - r - 1), int(py / T + r + 2)):
            for x in range(int(px / T - r - 1), int(px / T + r + 2)):
                if p.frei(x, y) and (x + 0.5 - px / T) ** 2 + (y + 0.5 - py / T) ** 2 <= r * r: aus.add((x, y))
    return aus


def giesshalle():
    """Giesshalle · Der Sturz der Maschine (67 x 45 m). Das Gleis liegt auf der Mittellinie der JSON (bahn-dive): Einfahrt durch das Hallentor im
    Sueden, Schlussbremse, Station, Kriechfahrt nach Norden am Presshammer vorbei, Kehre, Kettenlift an der Ostseite, der bei 22 m durchs Dach geht.
    Einstieg oestlich, Ausstieg westlich des Gleises zwischen den Schmelzoefen; vom Ausstieg fuehrt eine Unterfuehrung unter dem Gleis zum Ausgang
    (Fotostand, Tuer in der Ostwand). Die Schlange kommt aus dem Wartebereich (Tuer in der Ostwand) und laeuft zwischen Kokillenfeld und Personalraum
    zum Bahnsteig. Personalraum hinter einer Kulissentuer mit Treppe und Lastenaufzug zum Servicegang (Achterbahnwerkstatt, Maschinenkammer)."""
    geo = Geo("giesshalle"); p = Grund("giesshalle", geo=geo)
    (tx, ty), td = treppe(geo); assert (tx, ty) == (22, 37)
    bahn = [(x, y, hh) for x, y, hh, n in geo.bahn("bahn-dive")]
    nr = [n for x, y, hh, n in geo.bahn("bahn-dive")]
    boden = [q for q, n in zip(bahn, nr) if n >= 244] + [q for q, n in zip(bahn, nr) if n <= 19]
    lift = [q for q, n in zip(bahn, nr) if 19 <= n <= 30]
    for (x, y) in _gleisfelder(p, boden): p.g[y][x] = "g"
    for (x, y) in _gleisfelder(p, lift):
        if p.frei(x, y): p.g[y][x] = "j"
    # Unterfuehrung vom Ausstieg zum Ausgang (zwei Felder breit), Treppenstufen an beiden Enden
    for y in (24, 25):
        for x in range(7, 12): p.g[y][x] = "u" if p.g[y][x] == "g" else "^"
    # Personalraum mit der Treppe zum Servicegang: Nordwand in den Reihen 36 und 37, Treppentuer bei (22, 37)
    p.wand(18, 36, 26, 37); p.wand(18, 41, 26, 41); p.wand(18, 38, 18, 40); p.wand(26, 38, 26, 40, luecken={(26, 39)})
    p.tuer(tx, ty, "S"); p.m(26, 39, "q")
    p.t(19, 36, "LL"); p.t(24, 36, "P")
    p.m(19, 40, "bbb").m(23, 39, "t").m(25, 40, "w")
    # Tueren: Ausgang (JSON) und Verbindung zum Wartebereich
    p.ausgang(); assert p.aus == (35, 18), p.aus
    p.tuer(35, 34, "v")
    # Nordwand: Ofenklappen, Fabrikfenster, Rohre, rechts die Bildwand des Fotostands
    p.t(3, 1, "OO").t(6, 1, "RRRRR").t(12, 1, "FF").t(15, 1, "OO").t(18, 1, "RRRR").t(23, 1, "FF").t(29, 1, "VV").t(32, 1, "VV")
    # Schmelzoefen: Westwand (am Ausstieg und an der Kriechstrecke), oestlich des Einstiegs
    for y in (6, 12, 18, 28, 34, 40, 46): p.mr(2, y, 4, y + 2, "o")
    for y in (36, 40, 46): p.mr(14, y, 16, y + 2, "o")
    # Bahnsteige: Riffelblech, gelbe Kante am Gleis, Wartefelder je Sitzreihe; Bedienstand am Nordende
    p.boden(5, 33, 7, 44, "="); p.boden(11, 33, 13, 44, "=")
    p.g[35][11] = p.g[38][11] = p.g[41][11] = "e"; p.g[35][7] = p.g[38][7] = p.g[41][7] = "a"
    p.m(12, 31, "BB")
    p.mr(11, 45, 13, 45, "r"); p.m(11, 32, "y"); p.mr(14, 43, 14, 44, "r"); p.m(14, 39, "r")
    # Gelaender: Schlange (Reihen 33 und 34), Ausgang (Reihen 24 bis 26), Giessboden, Ofenreihe
    p.mr(12, 32, 21, 32, "r"); p.m(22, 32, "q"); p.mr(23, 32, 33, 32, "r"); p.mr(14, 35, 17, 35, "r"); p.mr(27, 35, 29, 35, "r"); p.m(30, 35, "q"); p.mr(31, 35, 34, 35, "r")
    p.mr(11, 27, 33, 27, "r"); p.mr(33, 28, 33, 30, "r"); p.m(33, 31, "q")          # Spalte 34 bleibt frei: Ausweg aus der Schlange zum Ausgang
    p.mr(11, 23, 17, 23, "r"); p.m(18, 23, "q"); p.mr(19, 23, 25, 23, "r")
    p.mr(2, 23, 6, 23, "r"); p.m(7, 23, "q")
    p.mr(5, 45, 6, 45, "r"); p.m(7, 45, "q")
    # Giessboden in der Kehre: Presshammer am Gleis, Schmelzofen, Pfannen, Kokillen, Kohle, Formsand
    p.mr(12, 15, 14, 18, "H"); p.mr(20, 8, 22, 10, "o"); p.mr(17, 13, 18, 14, "p"); p.m(16, 17, "kkkkk").m(16, 20, "kkkkk")
    p.mr(15, 9, 16, 10, "c"); p.m(23, 14, "ss").m(23, 19, "f").m(22, 21, "ww")
    # Kokillenfeld zwischen Ausgang und Schlange: Rinne vom Ofen, Formen, Pfanne, Kohlebunker
    p.mr(30, 28, 32, 30, "o"); p.m(15, 29, "nnnnnnnnnnnnnn").m(16, 28, "kkkkkk").m(23, 28, "kkkkkk").m(16, 30, "kkkkkk").m(23, 30, "kkkk").mr(28, 30, 29, 31, "p")
    p.mv(14, 28, "fKfs")
    # Ausgangshalle im Osten: Fotostand unter der Bildwand, Baenke, Saeulen
    p.m(30, 4, "TTTT"); p.m(29, 9, "ddd").m(29, 13, "ddd")
    for x, y in ((29, 7), (29, 16), (21, 25), (14, 25), (21, 33), (29, 22), (33, 44), (28, 44), (4, 4), (17, 6)): p.m(x, y, "I")
    # Suedhalle hinter dem Gelaender (Personal): Kohle, Kisten, Formsand, Pfannenwagen, Werkbank
    p.mr(30, 37, 33, 38, "c"); p.m(28, 41, "KKK").m(32, 41, "ff").m(28, 47, "ss").mr(31, 46, 32, 47, "p").m(20, 44, "www").m(24, 44, "KK").m(18, 48, "kkkkkk").mr(11, 48, 12, 49, "c")
    p.mr(2, 24, 4, 25, "c"); p.m(2, 50, "KK").m(5, 50, "ff")
    p.mr(31, 48, 33, 50, "o"); p.m(19, 46, "nnnnn").m(25, 50, "KK").m(28, 50, "ss").mr(20, 50, 21, 51, "C").m(31, 19, "ddd").m(32, 15, "f")
    r = ParkRoom("Gießhalle · Der Sturz der Maschine", str(p), zu=4, floor="pflaster", wall="backstein-eisen", light=0.7, ausgang_bild="tor",
        floors={"g": "schotter", "j": "schotter", "u": "grube", "^": "stairs", "=": "riffel"},
        tueren={"S": td, "v": dict(enter="park-warte-dive", name="Zum Wartebereich", bild="durchgang")},
        walls={"O": dict(deco=A.scheintuer("ofen")), "R": dict(deco=A.rohre(3)), "F": dict(deco=A.bogenfenster()), "V": dict(deco=A.tafel("onride")),
               "L": dict(deco=G.lockers((78, 92, 88))), "P": dict(deco=A.tafel("stempeluhr"))},
        legend={"g": dict(item=None, floor="schotter"), "j": dict(item=None, floor="schotter"), "o": dict(item=A.schmelzofen(), floor="pflaster"), "e": dict(item=A.markierung("kante_w"), walk=True, floor="riffel"),
                "a": dict(item=A.markierung("kante_e"), walk=True, floor="riffel"), "B": dict(item=A.bedienpult()), "r": dict(item=A.gelaender(), floor="pflaster"),
                "q": dict(item=kulisse("Personal Gießhalle"), walk=True), "y": dict(item=A.markierung("pfeil"), walk=True),
                "H": dict(item=A.presshammer()), "p": dict(item=A.giesspfanne()), "k": dict(item=A.kokillen()), "c": dict(item=A.kohle("bunker")), "s": dict(item=A.lager("saecke")),
                "f": dict(item=A.lager("formsand")), "w": dict(item=A.werkbank()), "K": dict(item=A.lager("kisten")), "n": dict(item=A.giessrinne()), "C": dict(item=A.kohle()),
                "T": dict(item=B.schalter("n", "foto", DUNKEL)), "d": dict(item=G.bench(DUNKEL)), "I": dict(item=A.saeule()),
                "b": dict(item=G.bench(DUNKEL), floor="dielen"), "t": dict(item=F.table("round", TISCH, chairc=LEDER, guests=0, seats=-2, sets=False), floor="dielen")})
    for y in range(38, 41):
        for x in range(19, 26): r.kind[y][x] = "dielen"
    # Gleis: am Boden (Station, Kriechstrecke, Kehre), als Bruecke ueber der Unterfuehrung, der Lift ueber Kopf mit Kette und Jochen
    px = lambda L: [(x * T, y * T, hh) for x, y, hh in L]
    A.gleis(r, px(boden), spur=15, schiene=(30, 30, 32), traeger=(46, 46, 50), schwelle=(120, 52, 40))
    A.gleis(r, [(x, y, hh) for x, y, hh in px(boden) if 23.2 * T <= y <= 26.8 * T and x < 14 * T], spur=15, schiene=(30, 30, 32), traeger=(46, 46, 50), schwelle=(120, 52, 40), oben=True)
    A.gleis(r, px(lift), spur=15, schiene=(30, 30, 32), traeger=(46, 46, 50), schwelle=(120, 52, 40), oben=True, kette=True, hoehe=lambda hh: min(34, hh * 1.5))
    for x, y, hh in lift[3::2]: A.stuetze(r, x * T, y * T, 44)
    dx, dy = lift[-1][0] * T, 21.6 * T              # Dachdurchbruch: hier geht der Lift bei 22 m durchs Hallendach

    def dach(d, im):
        d.polygon([(dx - 40, dy - 10), (dx + 40, dy - 10), (dx + 52, dy + 26), (dx - 52, dy + 26)], fill=(24, 24, 28, 255), outline=(30, 42, 34, 255))
        d.polygon([(dx - 30, dy - 4), (dx + 30, dy - 4), (dx + 38, dy + 20), (dx - 38, dy + 20)], fill=(150, 176, 200, 255))
        for q in (-18, 0, 18): d.line([(dx + q, dy - 4), (dx + q * 1.25, dy + 20)], fill=(36, 36, 38, 255), width=3)
        d.line([(dx - 52, dy + 26), (dx + 52, dy + 26)], fill=A.MESSING + (255,), width=2)
    r.top(dach); r.spot("geraet", dx, dy + 2.2 * T, "kettenlift")
    # Hallentor im Sueden: Pfosten und Sturz ueber dem Gleis
    def tor(d, im):
        a, b = 7.6 * T, 52 * T
        d.rectangle([a, b, a + 3.8 * T, b + T - 1], fill=(22, 22, 24), outline=(30, 42, 34))
        for q in (a - 6, a + 3.8 * T - 2): d.rectangle([q, b - 14, q + 8, b + T - 1], fill=A.EISEN, outline=(30, 42, 34))
    r.add(-850, tor)
    r.top(lambda d, im: (d.rectangle([7.4 * T, 52 * T - 16, 11.6 * T, 52 * T - 6], fill=(236, 200, 60, 255), outline=(30, 42, 34, 255)), [d.rectangle([q, 52 * T - 16, q + 6, 52 * T - 6], fill=(30, 30, 32, 255)) for q in range(int(7.4 * T) + 4, int(11.6 * T) - 4, 14)]))
    A.laufkran(r, 11, 12, 24, 18, "pfanne")
    for x, y in ((12, 34.5), (12, 39), (12, 43), (6, 36), (6, 41), (20, 33.5), (28, 33.5), (15, 25), (24, 25), (31, 25), (31, 19), (31, 12), (31, 6), (22, 39.4), (6, 28), (30, 43), (22, 47)): A.haengelampe(r, x * T, y * T, k=1.0)
    # Stellen: Schlange vom Wartebereich bis an den Bahnsteig, Einstieg und Ausstieg je Sitzreihe, Personal der Bahn (Bedienung am Pult)
    schlange(r, (34, 34), sperre=[(22, 32), (30, 35), (34, 32)] + [(x, y) for x in range(11, 14) for y in range(32, 45)])          # bis an die Bahnsteigkante
    for i, y in enumerate((35, 38, 41)): r.spot("einstieg", 11.3 * T, (y + 0.5) * T, i + 1, 6); r.spot("ausstieg", 7.7 * T, (y + 0.5) * T, i + 1, 6)
    for x, y, rolle in ((12.5, 36.5, "einweisung"), (12.5, 42.5, "abfertigung"), (6.5, 39.5, "aufsicht")): r.spot("personal", x * T, y * T, rolle)
    r.spot("halt", 8.9 * T, 39 * T, "bahn-dive", 18); r.spot("unterfuehrung", 9.5 * T, 25 * T)
    r.zone("einstieg", "Station · Einstieg", "bahnsteig", (11, 33, 13, 44), "station", "einstieg")
    r.zone("ausstieg", "Station · Ausstieg", "bahnsteig", (5, 33, 7, 44), "station", "ausstieg")
    r.zone("bedienstand", "Bedienstand", "bedienstand", (11, 30, 13, 32), "station", "personal")
    r.zone("schlange", "Zugang zur Station", "schlange", (14, 33, 34, 34), "warten")
    r.zone("giessboden", "Gießboden · Presshammer", "maschine", (12, 6, 24, 22), "presshammer", "personal")
    r.zone("kettenlift", "Kettenlift", "maschine", (25, 3, 27, 22), "kettenlift", "gesperrt")
    r.zone("ofenreihe", "Schmelzöfen", "maschine", (2, 3, 7, 23), "schmelzofen", "personal")
    r.zone("kokillenfeld", "Kokillenfeld", "maschine", (14, 28, 33, 31), "kokillen", "gesperrt")
    r.zone("ausgang", "Ausgangshalle · Fotostand", "fotostand", (28, 3, 34, 23), "ausgang", "foto")
    r.zone("ausgangsweg", "Weg zum Ausgang", "weg", (5, 24, 34, 26), "ausgang")
    r.zone("personal", "Personalraum Gießhalle", "personal", (19, 38, 25, 40), "personal", "servicegang")
    r.zone("suedhalle", "Lager der Gießhalle", "lager", (14, 35, 34, 51), "personal", "lager")
    r.spot("aufzug", (tx + 0.5) * T, (ty + 1.5) * T, "lastenaufzug")
    return r


def turbinenhalle():
    """Turbinenhalle · Volldampf (64 x 40 m), dunkel. Das Gleis liegt auf der Mittellinie der JSON (bahn-mlc): Einfahrt durch die Nordwand, Station an
    der Nordseite, Kehre im Osten, erster Launch als geschlossener dunkler Industrietunnel an der Suedseite, Ausbruch durch die Westwand. Bahnsteig
    suedlich des Gleises vor den laufenden Turbinen; Zugang aus dem Wartebereich durch die Nordwand, Ausgang am Fotostand vorbei durch die Westwand.
    In der Hallenmitte der Personalraum hinter einer Kulissentuer mit Treppe und Lastenaufzug zum Servicegang."""
    geo = Geo("turbinenhalle"); p = Grund("turbinenhalle", geo=geo)
    (tx, ty), td = treppe(geo); assert (tx, ty) == (26, 15)
    roh = geo.bahn("bahn-mlc")
    ein = [(x, y, hh) for x, y, hh, n in roh if n >= 246]; rund = [(x, y, hh) for x, y, hh, n in roh if n <= 29]
    for (x, y) in _gleisfelder(p, ein + rund): p.g[y][x] = "g"
    # Tunnel: Kehre und Launch liegen hinter einer Wand (Spalte 40 und Reihe 23), Kulissentuer zum Fluchtsteg
    p.wand(2, 23, 40, 23); p.wand(40, 10, 40, 22, luecken={(40, 19)}); p.m(40, 19, "q"); p.wand(39, 8, 40, 10)
    for x in range(2, 49):                    # Launchgleis als gerader Graben, Fluchtstege aus Gitterrost beiderseits und um die Kehre
        for y in range(3, 31):
            if not p.frei(x, y): continue
            if (25 <= y <= 28 and x < 46) or (y <= (6 if 11 <= x <= 38 else 7) and x >= 5): p.g[y][x] = "g"          # Gleisgraben: Launch im Sueden, Station im Norden
            elif y >= 24: p.g[y][x] = ":"
    p.g[24][41] = ":"                         # Uebergang vom Fluchtsteg in die Kehre (Kulissentuer in der Tunnelwand)
    # Personalraum mit der Treppe zum Servicegang: Nordwand in den Reihen 14 und 15, Treppentuer bei (26, 15)
    p.wand(22, 14, 30, 15); p.wand(22, 19, 30, 19); p.wand(22, 16, 22, 18); p.wand(30, 16, 30, 18, luecken={(30, 17)})
    p.tuer(tx, ty, "S"); p.m(30, 17, "y")
    p.t(23, 14, "LL"); p.t(28, 14, "P"); p.m(23, 18, "bbb").m(27, 17, "t").m(29, 18, "w")
    p.ausgang(); assert p.aus == (1, 14), p.aus
    p.tuer(3, 2, "v")
    # Nordwand: Schalttafeln und Rohre ueber dem Gleis; Tunnelwand innen: Blitzlampen
    p.t(10, 1, "EEE").t(14, 1, "RRRRRR").t(21, 1, "EEE").t(25, 1, "RRRRRR").t(32, 1, "EEE").t(36, 1, "RRRRRR").t(43, 1, "FF").t(46, 1, "EE")
    for x in range(4, 40, 5): p.t(x, 23, "Z")
    # Bahnsteig: Riffelblech in den Reihen 7 bis 10 bis ans Gleis, gelbe Kante, Wartefelder je Wagen; Bedienstand am Ostende
    p.m(37, 10, "BB"); p.boden(11, 8, 38, 10, "=")
    for x in range(11, 39): p.g[7][x] = "="
    for x in (14, 19, 24, 29, 34): p.g[7][x] = p.g[7][x + 1] = "e"
    # Zugang von Norden (Spalten 2 und 3), Gelaender zum Ausgang hin und entlang des Bahnsteigs (Abgang bei Spalte 31)
    p.mr(2, 11, 30, 11, "r"); p.mr(32, 11, 39, 11, "r"); p.mr(5, 9, 10, 9, "r")
    # laufende Turbinen vor dem Bahnsteig, Saeulen, Werkbank, Oelfaesser
    for x in (6, 13, 33): p.mr(x, 13, x + 4, 14, "T")
    p.mr(33, 17, 37, 18, "U"); p.mr(6, 18, 10, 19, "U"); p.mr(13, 18, 17, 19, "T")
    for x, y in ((12, 16), (19, 16), (32, 16), (38, 16), (19, 21), (32, 21), (12, 21), (5, 21)): p.m(x, y, "I")
    p.m(34, 21, "www").m(15, 21, "ff").m(24, 21, "KK")
    # Fotostand am Ausgang
    p.m(3, 17, "OOOO"); p.m(2, 21, "dd")
    r = ParkRoom("Turbinenhalle · Volldampf", str(p), zu=118,          # 118 Felder: Fluchtsteg jenseits des Launchgleises, gesperrt
        floor="guss", wall="backstein-eisen", light=0.6, ausgang_bild="tor",
        floors={"g": "grube", "=": "riffel", ":": "gitter"},
        tueren={"S": td, "v": dict(enter="park-warte-mlc", name="Gang zum Wartebereich", bild="durchgang")},
        walls={"E": dict(deco=A.schalttafel()), "R": dict(deco=A.rohre(3)), "F": dict(deco=A.bogenfenster()), "L": dict(deco=G.lockers((78, 92, 88))), "P": dict(deco=A.tafel("stempeluhr")),
               "Z": dict(deco=A.wandlampe(), style="tunnel", rows=1)},
        legend={"g": dict(item=None, floor="grube"), "e": dict(item=A.markierung("einstieg"), walk=True, floor="riffel"), "B": dict(item=A.bedienpult(), floor="riffel"), "r": dict(item=A.gelaender()),
                "q": dict(item=kulisse("Launchtunnel Volldampf"), walk=True), "y": dict(item=kulisse("Personal Turbinenhalle"), walk=True),
                "T": dict(item=A.turbine()), "U": dict(item=A.turbine(patina=False)), "I": dict(item=A.saeule()), "w": dict(item=A.werkbank()), "f": dict(item=A.lager("faesser")), "K": dict(item=A.lager("kisten")),
                "d": dict(item=G.bench(DUNKEL)), "b": dict(item=G.bench(DUNKEL), floor="dielen"), "t": dict(item=F.table("round", TISCH, chairc=LEDER, guests=0, seats=-2, sets=False), floor="dielen"),
                "O": dict(item=B.schalter("n", "foto", DUNKEL))})
    for y in range(16, 19):
        for x in range(23, 30): r.kind[y][x] = "dielen"
    px = lambda L: [(x * T, y * T, hh) for x, y, hh in L]
    A.gleis(r, px(ein + [q for q in rund if q[1] < 12 and q[0] < 46]), spur=11, schiene=A.KUPFER, traeger=(70, 72, 78))
    A.gleis(r, px([q for q in rund if q[0] >= 38 and q[1] < 26.5]), spur=11, schiene=A.KUPFER, traeger=(70, 72, 78))
    A.gleis(r, px([q for q in rund if q[1] > 24]), spur=11, schiene=A.KUPFER, traeger=(70, 72, 78), fins=True)
    def portale(d, im):
        for a, b, w, h in ((4.6 * T, 1 * T, 3.2 * T, 2 * T), (1 * T, 24.6 * T, T, 3.6 * T)):
            d.rectangle([a, b, a + w, b + h], fill=(18, 18, 20), outline=(30, 42, 34)); d.rectangle([a - 3, b - 3, a + w + 3, b], fill=(236, 200, 60), outline=(30, 42, 34))
    r.add(-850, portale)

    def ringe(d, im):                         # Spanten des Launchtunnels (Deck-Ebene): vernietete Eisenringe ueber dem Gleis, darin die mitlaufenden Blitze
        for x in range(4, 46, 4):
            a = x * T + 16
            d.rectangle([a - 6, 24 * T - 6, a + 6, 31 * T - 4], fill=(40, 42, 46, 255), outline=(12, 12, 14, 255)); d.line([(a - 4, 24 * T - 4), (a - 4, 31 * T - 6)], fill=(78, 82, 88, 255))
            for v in range(24 * T + 4, 31 * T - 8, 14): d.point((a + 3, v), fill=(120, 122, 126, 255))
            for v in (25 * T + 4, 29 * T - 12): d.rectangle([a - 3, v, a + 3, v + 12], fill=(214, 236, 255, 255), outline=(12, 12, 14, 255))
    r.top(ringe)
    for x in range(4, 42, 4): r.spot("blitz", x * T + 16, 25.3 * T)
    lampen(r, (2.6, 6), (12, 9.4), (20, 9.4), (28, 9.4), (36, 9.4), (8, 16.4), (15, 16.4), (35, 15.6), (20, 20), (33, 20.4), (4, 15), (7, 21), (26, 17.4), k=1.0)
    schlange(r, (3, 3), sperre=[(x, y) for y in range(7, 12) for x in range(11, 40)] + [(x, 11) for x in range(2, 11)])          # bis an die Bahnsteigkante
    for i, x in enumerate((14, 19, 24, 29, 34)): r.spot("einstieg", (x + 1) * T, 7.3 * T, i + 1, 4)
    for x, y, rolle in ((13, 9.5, "einweisung"), (26, 9.5, "abfertigung"), (33, 12.5, "aufsicht")): r.spot("personal", x * T, y * T, rolle)
    r.spot("halt", 25 * T, 6 * T, "bahn-mlc", 20); r.spot("ausstieg", 31.5 * T, 10.5 * T, 1, 20)
    r.zone("zugang", "Zugang zur Station", "schlange", (2, 3, 10, 10), "warten")
    r.zone("bahnsteig", "Station · Bahnsteig", "bahnsteig", (11, 7, 39, 10), "station", "einstieg", "ausstieg")
    r.zone("bedienstand", "Bedienstand", "bedienstand", (36, 9, 39, 10), "station", "personal")
    r.zone("turbinen", "Turbinensaal", "maschine", (2, 12, 39, 22), "turbinen", "ausgang")
    r.zone("fotostand", "Fotostand", "fotostand", (2, 15, 7, 19), "ausgang", "foto")
    r.zone("personal", "Personalraum Turbinenhalle", "personal", (23, 16, 29, 18), "personal", "servicegang")
    r.zone("launchtunnel", "Launchtunnel", "tunnel", (2, 24, 48, 30), "tunnel", "dunkel", "gesperrt")
    r.zone("kehre", "Kehre im Tunnel", "tunnel", (41, 3, 48, 23), "tunnel", "dunkel", "gesperrt")
    r.spot("aufzug", (tx + 0.5) * T, (ty + 1.5) * T, "lastenaufzug")
    return r


RAEUME = {
    "park-kassen": (kassen, ("kasse", ["park", "eingang", "service"]), "kassen"),
    "park-medizin-1": (medizin, ("sanitaet", ["park", "eingang", "medizin"]), "medizin-1"),
    "park-info-ma": (info, ("info", ["park", "maschinen", "information", "kinder"]), "info-ma"),
    "park-premium-lounge": (premium, ("lounge", ["park", "maschinen", "premium"]), "premium-lounge"),
    "park-mechanikerladen": (laden, ("shop", ["park", "maschinen", "laden"]), "mechanikerladen"),
    "park-schornstein-lounge": (schornstein, ("cafe", ["park", "maschinen", "gastro", "fruehstueck"]), "schornstein-lounge"),
    "park-dampfkessel": (dampfkessel, ("imbiss", ["park", "maschinen", "gastro", "sandwiches"]), "dampfkessel"),
    "park-kesselhaus": (kesselhaus, ("restaurant", ["park", "maschinen", "gastro", "burger"]), "kesselhaus"),
    "park-kesselhaus-og1": (kesselhaus_og, ("restaurant", ["park", "maschinen", "gastro", "burger", "obergeschoss"]), "kesselhaus"),
    "park-warte-mlc": (warte_mlc, ("wartebereich", ["park", "maschinen", "warten", "volldampf"]), "warte-mlc"),
    "park-warte-dive": (warte_dive, ("wartebereich", ["park", "maschinen", "warten", "sturz"]), "warte-dive"),
    "park-giesshalle": (giesshalle, ("station", ["park", "maschinen", "achterbahn", "sturz"]), "giesshalle"),
    "park-turbinenhalle": (turbinenhalle, ("station", ["park", "maschinen", "achterbahn", "volldampf"]), "turbinenhalle"),
}


def build(): return {k: v[0] for k, v in RAEUME.items()}


def _welt(kid, kennung):
    g = Geo(kennung)
    return dict(name=g.ort["name"], massstab=M, tuer=dict(karte="park", at=g.aussen))


ART = {k: v[1] for k, v in RAEUME.items()}
WELT = {k: _welt(k, v[2]) for k, v in RAEUME.items()}


def bild(ordner, kennungen):
    """Jede Karte menschenleer rendern, Grund- und Deck-Ebene zusammensetzen, als PNG ablegen (kleine Raeume doppelt gross)"""
    import sprites as SPR
    from PIL import Image
    SPR.PEOPLE = False
    ordner = pathlib.Path(ordner); ordner.mkdir(parents=True, exist_ok=True)
    for kid in kennungen or RAEUME:
        r = RAEUME[kid][0](); base, top = r.render()
        im = Image.alpha_composite(base, top).convert("RGB")
        if max(im.size) <= 640: im = im.resize((im.width * 2, im.height * 2), Image.NEAREST)
        im.save(ordner / f"{kid}.png")
        print(f"{kid}: {r.w} x {r.h} Felder -> {ordner / (kid + '.png')}")
        print("\n".join("".join(row) for row in r.g))


def backe(kennungen):
    import zusatz
    for kid in kennungen or RAEUME: zusatz.raum(sys.modules[__name__], kid)


if __name__ == "__main__":
    a = sys.argv[1:]
    if a and a[0] == "bild": bild(a[1], a[2:])
    elif a and a[0] == "backe": backe(a[1:])
    else: print(__doc__)
