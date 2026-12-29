"""Innenraeume des Hotels „Polarforschungsstation“ (Park „Imaginelane“, Polarlichterwelt): Erdgeschoss und drei Kabinendecks.
Bauen (je Karte ein Aufruf, aus dem Wurzelordner):
    python tools/ibiza/zusatz.py park raum tools/park/innen_polarhotel.py park-polarhotel
    python tools/ibiza/zusatz.py park raum tools/park/innen_polarhotel.py park-polarhotel-og1      (ebenso -og2, -og3)
Danach: node --test test/park/innen-polarhotel.test.mjs

Fest (tools/park/data/imaginelane-karte.json, Auftrag, Detailbuch F2): Lage und Umriss (rechteck 411/218 bis 455/252, 45 x 35 Felder zu 1,28 m),
Tuerfeld 411/235, Treppe zum Servicegang 430/248, 80 Zimmer als Forscherkabinen, Metallwaende, Messgeraete, Funk, Bullaugen mit Polarlicht,
Premiumzimmer mit Polarlicht-Glasdecke, temperierter Gang zur Halle, keine Bar, Rettungswege aus jedem Flur, 14 m hoch.
ERFUNDEN (die JSON enthaelt keine Raumplaene): die ganze Aufteilung. Vier Geschosse zu je 3,5 m; im Erdgeschoss Schleuse, Empfang, Funkbuero,
Gepaeckraum, Treppenhalle, Toiletten, Kartenraum, Aufenthaltsraum, Gang zur Halle, Ausruestungsraum und der Personalbereich; darueber drei
Decks mit 28, 28 und 24 Kabinen an zwei Fluren, in der Mitte die Deckhalle mit Treppe, Aufzug und je einem eigenen Raum (Funkraum,
Messwarte, Observatorium), an der Ostwand ein Gang zwischen den Fluren (Hoergang, Eisprobengang, Galerie), Trockenkammer und Etagenkammer. Deck 3 ist das Premiumdeck: alle 24 Kabinen mit Polarlicht-Glasdecke, vier davon Suiten.
Deckungsgleich: Feld (i, j) jedes Geschosses = Aussenfeld (411 + i, 218 + j). Uebergabe: docs/park/innen-polarhotel.md."""
import json, pathlib, sys

HIER = pathlib.Path(__file__).resolve().parent
for q in (HIER, HIER.parent / "ibiza"):
    if str(q) not in sys.path: sys.path.insert(0, str(q))
from inroom import Room, Plan, T
import infurn as F, infurn2 as G
import moebel_polarhotel as M, moebel_polarhotel2 as M2

KARTE = json.loads((HIER / "data/imaginelane-karte.json").read_text(encoding="utf-8"))
ORT = KARTE["aussen"]["orte"]["polarhotel"]
X0, Y0, X1, Y1 = ORT["rechteck"]
W, H = X1 - X0 + 1, Y1 - Y0 + 1                                 # 45 x 35 Felder
FELD = 1.28                                                     # Meter je Feld (lies_mich der JSON)
TUER = KARTE["aussen"]["gebaeude_eingang"]["polarhotel"]        # Tuerfeld aussen: [411, 235]
DIENST = next(t for t in KARTE["innen"]["servicegaenge"]["tueren"] if t["name"] == "Polarhotel")      # Treppe und Lastenaufzug zum Servicegang
EG, OG = "park-polarhotel", "park-polarhotel-og{}"
innen = lambda feld: (feld[0] - X0, feld[1] - Y0)               # Aussenfeld -> Feld des Geschosses
EIN = innen(TUER)                                               # (0, 17): Eingang in der Westwand
DX, DY = innen([int(v) for v in DIENST["fuehrt_nach"][4:].split(",")])      # (19, 30)
# Notausgaenge: Tuer im Geschoss -> Feld draussen, auf dem die Tuer oder ihre Fluchttreppe endet (Karte park). Ost- und Suedseite: Notgasse 8, die
# laut docs/park/karte.md an der Ostwand (Spalten 455 bis 457) und zwischen Hotel und Halle (Zeilen 252 bis 254) laeuft. Norden: Dort steht Kulisse an.
FLUCHT_W, FLUCHT_NO, FLUCHT_SO, FLUCHT_O, FLUCHT_S, FLUCHT_G = (0, 26), (42, 10), (43, 26), (43, 18), (8, 33), (32, 33)
DRAUSSEN = {FLUCHT_W: [X0 - 2, 244], FLUCHT_NO: [X1, 235], FLUCHT_SO: [X1, 244], FLUCHT_O: [X1, 236], FLUCHT_S: [X0 + 8, 252], FLUCHT_G: [X0 + 32, 252], EIN: list(TUER)}
HALLE = (34, 33)                                                # Tuer des temperierten Gangs zur Polarlichterhalle (Suedwand)


class Grund(Plan):
    """Plan, der sich je Feld den zuletzt gelegten Boden merkt. Der Baukasten laesst Moebelfelder den Boden vom linken Nachbarn erben; am Rand zu
    Treppe, Gummi oder Fliesen kommt so der falsche heraus. boden: Zeichen -> Bodenart"""
    def __init__(s, boden):
        super().__init__(W, H, "#"); s.boden, s.lage = boden, {}

    def r(s, x0, y0, x1, y1, ch):
        if ch in s.boden: s.lage.update({(x, y): s.boden[ch] for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)})
        return super().r(x0, y0, x1, y1, ch)

    def lege(s, room, legende):
        """nach dem Bau des Raums: jedes Moebel ohne eigene Bodenart (floor) steht auf dem Boden, der dort gelegt wurde"""
        for (x, y), art in s.lage.items():
            D = legende.get(s.g[y][x])
            if D and not D.get("floor"): room.kind[y][x] = art


def umriss():
    """umriss_meter in Felder gerastert: True, wo die Mitte des Feldes im Vieleck liegt"""
    pts = [(x / FELD - X0, y / FELD - Y0) for x, y in ORT["umriss_meter"]]

    def drin(px, py):
        c = False
        for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]):
            if (ay > py) != (by > py) and px < ax + (py - ay) * (bx - ax) / (by - ay): c = not c
        return c
    return [[drin(i + 0.5, j + 0.5) for i in range(W)] for j in range(H)]


def notausgaenge(r, *tueren):
    """Stelle notausgang innen vor jeder Tuer ins Freie, dritter Wert = Feld auf der Karte park, auf dem man draussen steht"""
    for x, y in tueren:
        dx, dy = (0.5, -0.5) if y == 33 else (1.5, 0.5) if x == 0 else (-0.5, 0.5)
        r.spot("notausgang", (x + dx) * T, (y + dy) * T, "park:%d,%d" % tuple(DRAUSSEN[x, y]))


# Aufzug: Kabine 1 (Feld 18) und Kabine 2 (Feld 19). Eine Tuer fuehrt auf genau eine Karte, deshalb hat jede Kabine je Geschoss ein festes Ziel;
# zusammen mit den Treppen ist jedes Geschoss mit jedem in einem Schritt verbunden. Wo keine Zeile steht, haelt die Kabine nicht.
LIFT = {0: {"«": 2, "»": 3}, 1: {"«": 3}, 2: {"«": 0}, 3: {"«": 1, "»": 0}}


def aufzug(p, Wd, n):
    for c, ziel in LIFT[n].items():
        p.t(18 + "«»".index(c), 12, c)
        Wd[c] = dict(enter=OG.format(ziel) if ziel else EG, name=f"Aufzug {1 + '«»'.index(c)} " + (f"zu Deck {ziel}" if ziel else "ins Erdgeschoss"))


def pruefe(r, tueren):
    """Der Raum haelt den Umriss ein: kein Boden und kein Moebel ausserhalb oder auf dem Rand des Umrisses (dort ist Wand, die Wandstaerke geht
    nach innen); Aussentueren liegen auf dem Rand; das Geschoss ist so gross wie das rechteck der JSON"""
    assert (r.w, r.h) == (W, H), f"{r.name}: {r.w} x {r.h} statt {W} x {H}"
    U = umriss()
    drin = lambda i, j: 0 <= i < W and 0 <= j < H and U[j][i]
    rand = lambda i, j: drin(i, j) and not all(drin(i + a, j + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
    for j in range(H):
        for i in range(W):
            if (i, j) in tueren: assert rand(i, j) and r.g[j][i] not in "#.H", f"Aussentuer {i},{j} liegt nicht auf dem Rand des Umrisses"
            elif r.kind[j][i] != "wall": assert drin(i, j) and not rand(i, j), f"Feld {i},{j} liegt nicht im Inneren des Umrisses"
    return r


# ---------- gemeinsame Legende ----------
# Zeichen im Plan: Grossbuchstaben = Wandschmuck, Kleinbuchstaben und griechische Buchstaben = Moebel, Sonderzeichen = Schleusen und Tueren.
def waende():
    return {
        "O": dict(deco=M.bullauge()), "G": dict(deco=M.messwand(0), split=1), "R": dict(deco=M.rohre(), split=2), "r": dict(deco=M.rohre(ventil=False), split=1),
        "A": dict(deco=M.karte("arktis")), "N": dict(deco=M.karte("hoehen")), "Z": dict(deco=M.karte("sterne")), "F": dict(deco=M.karte("funk")),
        "C": dict(deco=M.uhren()), "Y": dict(deco=M.schluesselbrett()), "H": dict(deco=M.haken(), split=2), "P": dict(deco=M.lautsprecher("funk")),
        "X": dict(deco=M.feuerloescher()), "J": dict(deco=M.lueftung()), "S": dict(deco=M.polarschirm()), "Q": dict(deco=G.picture("plan")),
        "i": dict(deco=G.door(kind="lift"), split=1), "U": dict(deco=M.treppentor(True), split=2), "D": dict(deco=M.treppentor(False), split=2),
        "L": dict(deco=G.shelf("books", M.BIRKE3), split=2), "K": dict(deco=G.lockers(M.STAHL2), split=2), "B": dict(deco=G.picture("board", M.BIRKE3)),
        "M": dict(deco=G.picture("mirror", M.STAHL2)), "T": dict(deco=G.shelf("towels", M.STAHL3), split=2), "V": dict(deco=M.treppentor(False, dienst=True)),
        "W": dict(deco=M.lastenaufzug()), "°": dict(deco=M.thermometer(16, 34)),
    }


def legende(decke=M2.DECKEN[0], pult=0):
    return {
        # Kabine
        "k": dict(item=M2.koje("doppel", decke)), "e": dict(item=M2.koje("etage", decke, M2.DECKEN[(M2.DECKEN.index(decke) + 1) % 5])), "m": dict(item=M2.messpult(pult)), "q": dict(item=M2.koje("einzel", decke), split=1), "s": dict(item=M2.spind()),
        "t": dict(item=G.roomitem("toilet"), floor="bath"), "w": dict(item=G.roomitem("sink"), floor="bath"), "h": dict(item=M2.dusche(), floor="bath"), ";": dict(floor="bath", walk=True),
        "v": dict(item=G.roomitem("bath"), floor="bath"), "g": dict(item=M2.gepaeck()), "f": dict(item=M2.fell(), walk=True),
        # Schleusen: | Kabinentuer, Blatt rechts, ¬ Blatt links, / breites Tor, - Durchgang in einer Laengswand
        "|": dict(item=M.schott("tuer"), walk=True), "¬": dict(item=M.schott("tuer", links=True), walk=True), "/": dict(item=M.schott("tor"), walk=True), "-": dict(item=M.schott_quer(), walk=True),
        # Licht, Waerme
        "o": dict(item=F.lamp("cone"), walk=True), "*": dict(item=F.lamp("lantern"), walk=True), "z": dict(item=M2.heizung()),
        # Sitzen
        "b": dict(item=G.bench(M.BIRKE2)), "j": dict(item=M2.hocker()), "c": dict(item=M2.fellsessel()), "n": dict(item=M2.fellsofa(face="s")),
        # Dienst, Schaustuecke
        "p": dict(item=G.roomitem("hkcart")), "l": dict(item=G.roomitem("linen")), "å": dict(item=M2.ofen()), "χ": dict(item=M2.globus()),
        "ζ": dict(item=M2.funkpult()), "ι": dict(item=M2.schaltschrank()), "κ": dict(item=M2.kisten("kisten")), "δ": dict(item=M2.eisbohrkern()), "ε": dict(item=M2.kisten("fass")),
    }


# ============================================================ Erdgeschoss ============================================================
def erdgeschoss():
    B = {".": "polarblech", ",": "polarholz", ":": "polargummi", "=": "polargitter", "~": "bath", "^": "stairs", "_": "polarfilzgruen"}
    p = Grund(B)
    p.r(1, 3, 6, 10, "_").r(8, 3, 14, 10, ".").r(16, 3, 17, 10, ".").r(19, 3, 24, 10, "~").r(26, 3, 41, 10, ",")                 # Nordband
    p.r(1, 13, 3, 22, "=").r(5, 13, 14, 22, ",").r(16, 13, 24, 22, ":").r(26, 13, 41, 22, ",")                                    # Mittelband
    p.r(1, 25, 5, 28, ":").r(7, 25, 14, 28, "_").r(1, 31, 30, 32, ":").r(16, 25, 34, 27, ".").r(32, 28, 34, 32, ".").r(36, 25, 41, 32, ":")   # Suedband
    # Durchgaenge (Schleusen)
    p.v(4, 16, "--").v(5, 11, "||").r(13, 11, 14, 12, "/").v(15, 16, "----").r(16, 11, 17, 12, "/").v(18, 6, "--").v(25, 17, "--")
    p.r(31, 11, 36, 12, ",").r(16, 23, 17, 24, "/").v(35, 26, "--").v(3, 29, "||").v(10, 29, "||").v(17, 28, "¦¦¦")
    # Aussentueren, Treppen, Aufzuege
    p.exit(*EIN).t(42, 18, ",").t(*FLUCHT_O, "!").t(42, 26, ":").t(*FLUCHT_SO, "%").t(*HALLE, "&").t(*FLUCHT_S, "$").t(*FLUCHT_G, "?")
    p.t(18, 11, "ii").t(20, 11, "Q").t(21, 11, "UU").t(21, 12, "uu").r(21, 13, 22, 14, "^").t(23, 11, "X").t(24, 11, "J")
    p.t(DX, DY - 1, "V").t(DX, DY, "@").t(20, 29, "WW")
    # ---- Schleuse (Windfang): Parkahaken, Bank, Stiefelregal, Heizkoerper
    p.t(1, 11, "HHH").v(1, 19, "bb").t(1, 22, "ΔΔ").t(3, 13, "z").t(2, 14, "o")
    # ---- Empfang als Stationsleitung: Leitwand mit Karte, Uhren, Schluesselbrett; Pult; Sitzgruppe, Schlitten, Eisbohrkern
    p.t(7, 11, "AA").t(9, 11, "CC").t(11, 11, "YY").t(7, 14, "αααααα")
    p.t(6, 19, "nnn").t(6, 20, "fff").t(9, 20, "j").t(5, 21, "c").t(11, 21, "γγγ").t(14, 21, "κ").t(12, 17, "δ").t(9, 16, "o").t(6, 17, "*").t(13, 19, "*")
    # ---- Funkbuero der Stationsleitung
    p.t(1, 1, "FF").t(3, 1, "P").t(4, 1, "G").t(5, 1, "CC")
    p.t(1, 3, "ζζζ").t(2, 4, "j").t(5, 3, "η").t(6, 3, "θ").t(5, 4, "j").t(1, 7, "ι").t(1, 9, "c").t(6, 6, "κ").t(3, 9, "nn").t(3, 10, "ff").t(6, 10, "z").t(4, 6, "o")
    # ---- Gepaeckraum mit Paketausgabe
    p.t(8, 1, "RR").t(10, 1, "G").t(11, 1, "RR").t(13, 1, "X")
    p.t(8, 3, "λλλ").t(12, 3, "λλ").t(8, 5, "μ").t(10, 5, "μ").t(14, 3, "ν").t(14, 5, "ν").t(14, 7, "ν").t(8, 7, "λ").t(10, 8, "ξξξ").t(8, 10, "ν").t(8, 9, "υ").t(12, 5, "κ").t(11, 6, "o")
    # ---- Vorraum und Toiletten
    p.t(16, 1, "JQ").t(16, 3, "π").t(17, 5, "z")
    p.t(19, 1, "r").t(21, 1, "r").t(23, 1, "MM").t(19, 3, "t").t(21, 3, "t").v(20, 3, "##").v(22, 3, "##").t(23, 3, "ww").t(24, 10, "ρ").t(19, 10, "z").t(20, 6, "o")
    p.r(21, 7, 24, 7, "#").v(23, 8, "#").t(22, 8, "h").t(24, 8, "h").t(21, 10, "bb").t(23, 10, "o")       # Duschen fuer alle, die durchgefroren aus der Halle kommen
    # ---- Kartenraum: Karten, Logbuecher, Kartentische
    p.t(26, 1, "AAA").t(29, 1, "LLLL").t(33, 1, "ZZ").t(35, 1, "LLLL").t(39, 1, "NNN")
    p.r(28, 5, 30, 6, "σ").r(36, 5, 38, 6, "σ").t(33, 4, "τ").t(26, 3, "φφ").t(40, 3, "φφ").t(26, 9, "χ").t(41, 9, "c").t(26, 7, "c").t(33, 8, "f").t(32, 8, "j").t(34, 8, "j")
    # ---- Treppenhalle
    p.t(23, 13, "bb").t(20, 20, "ψψψ").t(21, 21, "j").t(24, 16, "ω").t(24, 22, "ε").t(18, 22, "bb").t(24, 20, "χ").t(19, 16, "c").t(19, 18, "c").t(20, 17, "f").t(21, 16, "o").t(22, 18, "*")
    # ---- Aufenthaltsraum: Ofen, Felle, Sofas, Spieltische, Funkecke
    p.t(26, 11, "SSSS").t(30, 11, "P").t(37, 11, "LL").t(41, 11, "L")
    p.t(39, 13, "åå").t(35, 15, "nnn").t(35, 16, "fff").t(34, 16, "c").t(39, 16, "c").t(38, 17, "j")
    p.t(27, 15, "ñññ").t(27, 14, "fff").t(28, 18, "ø").t(28, 21, "ø").t(31, 20, "nn").t(31, 21, "ff").t(33, 21, "c").t(26, 13, "z").t(30, 13, "z")
    p.t(37, 21, "ζζζ").t(38, 22, "j").t(41, 21, "κ").t(41, 15, "δ").t(31, 14, "*").t(34, 19, "*").t(39, 19, "*").t(31, 17, "o")
    # ---- Gang zur Halle: Rohre, Thermometer von warm nach kuehl, Baenke, Heizkoerper
    p.t(18, 23, "RRRR").t(22, 23, "°").t(23, 23, "RRRR").t(27, 23, "°").t(28, 23, "RRRR").t(32, 23, "°").t(33, 23, "X").t(34, 23, "P")
    p.t(20, 25, "bb").t(26, 25, "z").t(30, 25, "bb").t(19, 26, "o").t(24, 26, "o").t(29, 26, "o").t(33, 26, "o").t(33, 30, "o").t(32, 29, "z")
    # ---- Ausruestungsraum: Ausgabe, Parkas, Stiefel, Seile, Schneeschuhe, Lampen, Helme, Ski
    p.t(37, 23, "HH").t(39, 23, "KK").t(41, 23, "H")
    p.t(38, 28, "æææ").t(36, 30, "ΓΓ").t(36, 32, "ΔΔ").t(41, 29, "Θ").t(41, 30, "ω").t(41, 31, "Λ").t(41, 32, "Ξ").t(39, 31, "bb").t(36, 25, "Π").t(38, 26, "o").t(39, 30, "o")
    # ---- Personal: Waeschelager, Personalraum, Flur mit Treppe und Lastenaufzug, Fernwaerme-Uebergabe
    p.t(1, 23, "TTTT").t(5, 23, "X").t(1, 25, "l").t(2, 25, "l").t(4, 25, "pp").t(1, 28, "pp").t(5, 28, "l")
    p.t(7, 23, "KKKK").t(11, 23, "B").t(12, 23, "C").t(13, 23, "J").t(9, 26, "ø").t(12, 25, "ΣΣ").t(14, 25, "Φ").t(13, 28, "nn").t(7, 28, "π")
    p.t(1, 29, "K").t(5, 29, "B").t(7, 29, "KK").t(12, 29, "X").t(13, 29, "RRRR")
    p.t(22, 29, "RRRR").t(26, 29, "G").t(27, 29, "RR").t(29, 29, "C").t(30, 29, "J")
    p.t(23, 31, "ΨΨΨ").t(27, 31, "Ω").t(29, 31, "ιι").t(6, 32, "o").t(12, 32, "o").t(18, 32, "o").t(26, 32, "o").t(1, 32, "l")
    p.t(3, 32, "κ").t(4, 32, "κ").t(10, 32, "υ").t(14, 32, "νν").t(16, 32, "ε").t(21, 32, "κ")
    L = legende()
    L.update({
        "α": dict(item=F.counter("steel", (226, 230, 234), ["monitor", "papers", "bell", "register", "papers", "monitor"], staff=2, role="rezeption", hgt=14)),
        "γ": dict(item=M2.schlitten()), "η": dict(item=G.roomitem("desk")), "θ": dict(item=G.roomitem("safe")),
        "λ": dict(item=G.roomitem("luggage")), "μ": dict(item=F.cases(3)), "ν": dict(item=M2.kisten("pakete")),
        "ξ": dict(item=F.counter("steel", (226, 230, 234), ["papers", "register", "papers"], staff=1, role="gepaeck", hgt=13)), "π": dict(item=F.kiosk("water")),
        "ρ": dict(item=G.roomitem("bin")), "σ": dict(item=M2.kartentisch()), "τ": dict(item=M2.logbuchpult()), "φ": dict(item=M2.kartenschrank()),
        "ψ": dict(item=M2.labor("wetter")), "ω": dict(item=M2.ausruestung("schneeschuhe")),
        "ø": dict(item=F.table("round", M.BIRKE, chairc=M.BIRKE3, guests=0, seats=4, sets=False)),
        "æ": dict(item=F.counter("steel", (226, 230, 234), ["papers", "towels", "register"], staff=1, role="ausruestung", hgt=13)),
        "Γ": dict(item=M2.parkas()), "Δ": dict(item=M2.stiefel()), "Θ": dict(item=M2.ausruestung("seile")), "Λ": dict(item=M2.ausruestung("lampen")),
        "Ξ": dict(item=M2.ausruestung("helme")), "Π": dict(item=M2.ausruestung("ski")),
        "Σ": dict(item=G.kitchen("sink")), "Φ": dict(item=G.kitchen("fridge")), "Ψ": dict(item=M2.waermetauscher()), "Ω": dict(item=M2.pumpe()),
        "¦": dict(item=M.schott("kulisse"), walk=True), "υ": dict(item=F.trolley()), "ñ": dict(item=M2.fellsofa(face="n")),
    })
    Wd = waende()
    raus = lambda f: dict(enter="park:%d,%d" % tuple(DRAUSSEN[f]), ohneWeg=True)      # Notausgang: geht auf, ist aber für niemanden ein Weg (baueNetz)
    Wd.update({"!": dict(**raus(FLUCHT_O), name="Notausgang Ost"), "%": dict(**raus(FLUCHT_SO), name="Notausgang Ost · Ausrüstungsraum"),
               "$": dict(**raus(FLUCHT_S), name="Notausgang Süd · Personalflur"), "?": dict(**raus(FLUCHT_G), name="Notausgang Süd · Gang zur Halle"),
               "&": dict(enter="park-polarhalle", name="Temperierter Gang zur Polarlichterhalle"),
               "u": dict(enter=OG.format(1), name="Treppe zu Deck 1"), "@": dict(enter="park-gaenge", name=DIENST["name"])})
    aufzug(p, Wd, 0)
    r = Room("Hotel Polarforschungsstation", str(p), floor=B["."], wall="polarstahl", light=0.9, floors=B, walls=Wd, legend=L)
    p.lege(r, L); pruefe(r, {EIN, FLUCHT_O, FLUCHT_SO, FLUCHT_S, FLUCHT_G, HALLE}); M.nieten(r)
    M.treppenstufen(r, 21, 13, 22, 14, True)
    M.aussentuer(r, *EIN, "w"); M.aussentuer(r, *FLUCHT_O, "e", True); M.aussentuer(r, *FLUCHT_SO, "e", True); M.aussentuer(r, *HALLE, "s")
    M.aussentuer(r, *FLUCHT_S, "s", True); M.aussentuer(r, *FLUCHT_G, "s", True)
    for t in ((5, 18, 5, 4, (64, 96, 126)), (33, 14, 8, 5, (126, 62, 50)), (30, 19, 5, 4, (64, 96, 126)), (26, 14, 5, 3, (60, 110, 100)), (31, 7, 5, 3, (126, 62, 50)), (18, 16, 4, 3, (64, 96, 126)), (2, 8, 4, 3, (126, 62, 50))):
        M2.teppich(r, *t[:4], t[4])
    M.deckenrohre(r, 26, 16, 34); M.deckenrohre(r, 26, 16, 34, (96, 150, 200), 9); M.schottrahmen(r, 22, 25, 27); M.schottrahmen(r, 28, 25, 27)
    for zid, name, kind, rect, tags in (
            ("schleuse", "Schleuse am Eingang", "halle", (1, 13, 4, 22), ("eingang", "schleuse")),
            ("empfang", "Empfang · Stationsleitung", "empfang", (5, 13, 15, 22), ("rezeption", "check-in", "empfang")),
            ("funkbuero", "Funkbüro der Stationsleitung", "personal", (1, 3, 6, 12), ("nur-personal", "personal", "funk", "tresor")),
            ("gepaeckraum", "Gepäckraum · Paketausgabe", "lager", (8, 3, 14, 12), ("gepaeck", "pakete")),
            ("wc-vorraum", "Vorraum der Toiletten", "raum", (16, 3, 17, 12), ("wartebereich",)),
            ("wc", "Toiletten und Duschen", "wc", (18, 3, 24, 10), ("wc", "dusche")),
            ("kartenraum", "Kartenraum · Karten und Logbücher", "lounge", (26, 3, 41, 12), ("karten", "logbuch", "ruhe")),
            ("treppenhalle", "Treppenhalle", "halle", (16, 13, 24, 24), ("treppe", "aufzug")),
            ("aufenthaltsraum", "Aufenthaltsraum", "lounge", (25, 13, 43, 22), ("lounge", "ofen", "sofas", "funk")),
            ("gang", "Temperierter Gang zur Halle", "gang", (16, 25, 35, 33), ("flur", "halle", "warm")),
            ("ausruestung", "Ausrüstungsraum", "umkleide", (36, 25, 43, 32), ("ausruestung", "spinde")),
            ("waeschelager", "Wäschelager", "personal", (1, 25, 5, 30), ("nur-personal", "personal", "waesche")),
            ("personalraum", "Personalraum", "personal", (7, 25, 14, 30), ("nur-personal", "personal", "pause", "spinde")),
            ("personalflur", "Personalflur · Treppe zum Servicegang", "personal", (1, 31, 22, 32), ("nur-personal", "personal", "gang", "treppe", "aufzug")),
            ("technik", "Fernwärme-Übergabe", "personal", (23, 31, 30, 32), ("nur-personal", "personal", "technik", "heizung"))):
        r.zone(zid, name, kind, rect, *tags)
    r.labels[:] = [l for l in r.labels if l[2] != "Ausgang"] + [[2.4, 14.6, "Ausgang"]]
    r.labels += [[9.5, 13.4, "Empfang · Stationsleitung"], [3.5, 5.4, "Funkbüro"], [11, 4.6, "Gepäck · Pakete"], [21.5, 5.4, "Toiletten"], [33.5, 3.4, "Karten und Logbücher"],
                 [33.5, 14.4, "Aufenthaltsraum"], [20, 15.4, "Treppe · Aufzug"], [25, 26.4, "Gang zur Polarlichterhalle"], [38.5, 25.4, "Ausrüstung"], [10, 31.4, "Nur für Personal"]]
    # Stellen ohne gemalte Figuren: Schlange am Empfang und an der Ausgabe, Treffpunkt, Personal, Notausgaenge mit ihrem Feld draussen
    for i in range(4): r.spot("schlange", 8.5 * T, (15.5 + i) * T)
    for i in range(3): r.spot("schlange", (38.5 - i) * T, 29.5 * T)
    r.spot("treff", 11.5 * T, 16.5 * T); r.spot("treff", 20.5 * T, 17.5 * T)
    for x, y, rolle in ((2.5, 5.5, "funker"), (4.5, 4.5, "stationsleitung"), (10.5, 27.5, "pause"), (2.5, 26.5, "waesche"), (25.5, 32.5, "technik"), (20.5, 31.5, "lager"), (9.5, 31.5, "posten"), (33.5, 18.5, "gastgeber")):
        r.spot("personal", x * T, y * T, rolle)
    notausgaenge(r, EIN, FLUCHT_O, FLUCHT_SO, FLUCHT_S, FLUCHT_G)
    r.spot("kulissentuer", 17.5 * T, 27.5 * T); r.spot("kulissentuer", 17.5 * T, 31.5 * T)
    r.spot("klang", 20.5 * T, 26.5 * T, "heizung"); r.spot("klang", 2.5 * T, 15.5 * T, "wind")
    return r


# ============================================================ Kabinendecks ============================================================
SLOT = lambda k: 1 + 5 * k
REIHEN = (("A", 3, "s", 9, range(8)), ("B", 13, "n", 10, (0, 1, 2, 5, 6, 7)), ("C", 19, "s", 25, (0, 1, 2, 5, 6, 7)), ("D", 29, "n", 26, range(8)))
BODEN = {1: "polarfilz", 2: "polarfilzgruen", 3: "polarfilzblau"}
NAME = {1: "Deck 1 · Funkdeck", 2: "Deck 2 · Messdeck", 3: "Deck 3 · Polarlichtdeck"}


def kabine(p, x0, y0, tuer, mir, extra, koje="k"):
    """Kabine 4 x 4 Felder ab (x0, y0): Koje unter dem Bullauge, Pult mit Messgeraet und Hocker, Spind mit Safe, Bad (Becken, WC, Dusche).
    tuer s: Schleuse in der Wand darunter, n: in der Wand darueber. koje: k Doppelkoje, e Etagenkoje, q zwei Einzelkojen. -> Spalte der Tuer"""
    bx, px, gx, bad = (x0 + 2, x0, x0 + 1, (x0 + 3, x0 + 2)) if mir else (x0, x0 + 3, x0 + 2, (x0, x0 + 1))
    p.r(x0, y0, x0 + 3, y0 + 3, ",")
    p.r(bx, y0, bx + 1, y0 + 1, koje).t(px, y0, "m").t(px, y0 + 2, "s")
    p.t(bad[0], y0 + 2, "w").t(bad[1], y0 + 2, ";").t(bad[0], y0 + 3, "t").t(bad[1], y0 + 3, "h")      # frei bleibt das Feld am Fussende: Einstieg in die hintere Einzelkoje
    if extra % 3 == 0: p.t(px, y0 + 3, "g")
    if extra % 4 == 1: p.t(gx, y0 + 1, "f")
    p.t(bx, y0 - 2, "OO").t(px, y0 - 2, "G")                 # obere Zeile der Wandflaeche ueber der Kabine
    p.v(gx, y0 + 4 if tuer == "s" else y0 - 2, "¬¬" if tuer == "n" and not mir else "||")      # Tuer neben Bullauge und Messgeraet: das Blatt steht vor dem Bullauge, dort ist Platz
    return gx


def suite(p, x0, y0, mir, extra):
    """Suite ueber zwei Kabinenbreiten (9 x 4 Felder): Koje, Wanne, Sofa mit Fell vor dem Panoramaschirm, Ofen. Tuer in der Wand darunter"""
    p.r(x0, y0, x0 + 8, y0 + 3, ",")
    f = (lambda i: x0 + 8 - i) if mir else (lambda i: x0 + i)
    k0 = min(f(0), f(1)); p.r(k0, y0, k0 + 1, y0 + 1, "k")
    p.t(f(3), y0, "m").t(f(2), y0 + 1, "f")
    p.t(f(0), y0 + 2, "t").t(f(1), y0 + 2, ";").t(k0, y0 + 3, "vv").t(f(2), y0 + 3, "w").t(f(3), y0 + 3, "h")
    s0 = min(f(5), f(7)); p.t(s0, y0, "nnn").t(s0, y0 + 1, "fff").t(f(8), y0, "å").t(f(8), y0 + 3, "s").t(f(6), y0 + 3, "c").t(f(4), y0 + 3, "g" if extra % 2 else "χ")
    p.t(k0, y0 - 2, "OO").t(f(3), y0 - 2, "G").t(s0, y0 - 2, "SSS")
    gx = f(4) - (1 if mir else -1)
    p.v(gx, y0 + 4, "¬¬" if mir else "||")
    return gx


def deck(n):
    eigen = {1: funkraum, 2: messwarte, 3: observatorium}[n]
    B = {".": "polarblech", ",": BODEN[n], ":": "polargummi", "_": eigen.boden, "^": "stairs"}
    p = Grund(B)
    p.r(1, 9, 41, 10, ".").r(1, 25, 42, 26, ".")                                             # zwei Flure
    p.r(41, 11, 41, 14, ",").r(41, 15, 42, 24, ",")                                          # Gang an der Ostwand zwischen den Fluren
    p.r(41, 3, 41, 6, ":").v(41, 7, "¬¬").r(41, 29, 42, 32, ":").v(41, 27, "||")             # Trockenkammer am Flur Nord, Etagenkammer am Flur Sued
    p.r(16, 13, 24, 15, ":").r(16, 16, 18, 22, ":").r(19, 18, 24, 22, "_")                   # Deckhalle, Durchgang, eigener Raum des Decks
    p.r(16, 11, 17, 12, "/").r(16, 23, 17, 24, "/")
    p.exit(*FLUCHT_W).t(*FLUCHT_NO, "!").t(*FLUCHT_SO, "%")
    p.t(18, 11, "ii").t(20, 11, "Q").t(23, 11, "DD").t(23, 12, "dd").r(23, 13, 24, 14, "^")
    if n < 3: p.t(21, 11, "UU").t(21, 12, "uu").r(21, 13, 22, 14, "^")
    else: p.t(21, 11, "X").t(22, 11, "J").t(21, 13, "bb")
    zimmer, nr = [], n * 100
    for reihe, y0, tuer, flur, slots in REIHEN:
        k = 0; slots = list(slots)
        while k < len(slots):
            s = slots[k]; nr += 1; x0 = SLOT(s)
            if n == 3 and reihe == "A":
                gx = suite(p, x0, y0, (s // 2) % 2, nr); k += 2
                zimmer.append((nr, (x0, y0 - 2, x0 + 8, y0 + 5), gx, flur, ("suite",), (x0, y0, x0 + 8, y0 + 3)))
            else:
                extra = nr + (0 if reihe in "AC" else 2)
                koje = "q" if n == 2 and nr % 3 == 0 else "e" if extra % 5 == 0 else "k"      # Messdeck: jede dritte Kabine mit zwei Einzelkojen
                gx = kabine(p, x0, y0, tuer, s % 2, extra, koje); k += 1
                zimmer.append((nr, (x0, y0 - 2, x0 + 3, y0 + 5) if tuer == "s" else (x0, y0 - 2, x0 + 3, y0 + 3), gx, flur, {"q": ("zweier",), "e": ("etagenkoje",)}.get(koje, ()), (x0, y0, x0 + 3, y0 + 3)))
    # Flure: Lampen, Wandschmuck an den Tuerwaenden, Etagenwagen, Heizkoerper
    for x in range(3, 41, 5):
        for y in (10, 26): p.t(x, y, "o")
    schmuck = "RGPJXRPG"
    for i, x in enumerate(range(5, 36, 5)):
        if x in (15, 25): continue
        p.t(x, 7, schmuck[(i + n) % 8]).t(x, 23, schmuck[(i + n + 3) % 8])
    p.t(19, 23, "Q").t(21, 23, "P").t(23, 23, "X").t(12, 26, "l").t(40, 9, "z").t(40, 25, "z").t(1, 9, "z")
    p.t(41, 1, "H").t(41, 3, "Δ").t(41, 5, "o").t(42, 29, "l").t(41, 32, "pp").t(41, 31, "o")
    L, Wd = legende(M2.DECKEN[n - 1], n % 3), waende()
    aufzug(p, Wd, n)
    L["Δ"] = dict(item=M2.stiefel())
    eigen = eigen(p, L)
    # Notausgaenge fuehren auf ihr Feld draussen (DRAUSSEN) und sind kein Weg (ohneWeg): Sonst liefe jeder Weg in eine Kabine ueber die Fluchttreppe statt ueber
    # Empfang, Treppe und Aufzug
    raus = lambda f: dict(enter="park:%d,%d" % tuple(DRAUSSEN[f]), ohneWeg=True)
    Wd.update({"!": dict(**raus(FLUCHT_NO), name="Notausgang Ost · Flur Nord"), "%": dict(**raus(FLUCHT_SO), name="Notausgang Ost · Flur Süd"),
               "d": dict(enter=EG if n == 1 else OG.format(n - 1), name="Treppe ins Erdgeschoss" if n == 1 else f"Treppe zu Deck {n - 1}")})
    if n < 3: Wd["u"] = dict(enter=OG.format(n + 1), name=f"Treppe zu Deck {n + 1}")
    r = Room(f"Polarforschungsstation · {NAME[n]}", str(p), floor=B["."], wall="polarstahl", light=0.9, floors=B, walls=Wd, legend=L, exit_to="park:%d,%d" % tuple(DRAUSSEN[FLUCHT_W]))
    r.doors["x"] = dict(**raus(FLUCHT_W), name="Notausgang West")
    p.lege(r, L); pruefe(r, {FLUCHT_W, FLUCHT_NO, FLUCHT_SO}); M.nieten(r)
    M.treppenstufen(r, 23, 13, 24, 14, False)
    if n < 3: M.treppenstufen(r, 21, 13, 22, 14, True)
    M.aussentuer(r, *FLUCHT_W, "w", True); M.aussentuer(r, *FLUCHT_NO, "e", True); M.aussentuer(r, *FLUCHT_SO, "e", True)
    for y in (9, 25):
        M.deckenrohre(r, y, 1, 41); M.deckenrohre(r, y, 1, 41, (96, 150, 200), 9)
        for x in (9, 19, 29, 39): M.schottrahmen(r, x, y, y + 1)      # dort haengt nichts an der Wand, was die Leuchte verdeckt
    r.zone("flur-nord", f"Deck {n} · Flur Nord", "gang", (1, 9, 42, 10), "flur", "notausgang")
    r.zone("flur-sued", f"Deck {n} · Flur Süd", "gang", (1, 25, 43, 26), "flur", "notausgang", "putzwagen")
    r.zone("deckhalle", f"Deck {n} · Deckhalle", "halle", (16, 11, 24, 24), "treppe", "aufzug")
    r.zone(eigen["id"], f"Deck {n} · {eigen['name']}", eigen["kind"], (19, 16, 24, 22), *eigen["tags"])
    r.zone("ostgang", f"Deck {n} · {eigen['ost']}", "lounge", (41, 11, 42, 24), "durchgang", *eigen["osttags"])
    r.zone("trockenkammer", f"Deck {n} · Trockenkammer", "umkleide", (41, 3, 41, 8), "parkas", "stiefel", "warm")
    r.zone("etagenkammer", f"Deck {n} · Etagenkammer", "personal", (41, 27, 42, 32), "nur-personal", "personal", "waesche", "putzwagen")
    for nr, rect, gx, flur, tags, kern in zimmer:
        premium = n == 3
        name = f"{'Suite' if 'suite' in tags else 'Premiumkabine' if premium else 'Zweierkabine' if 'zweier' in tags else 'Kabine'} {nr}"
        r.zone(f"zimmer-{nr}", name, "zimmer", rect, f"deck-{n}", "flur-nord" if flur < 20 else "flur-sued", *(("premium", "glasdecke") if premium else ()), *tags)
        r.spot("kabinentuer", (gx + 0.5) * T, (flur + 0.5) * T, nr)
        if premium: M.glasdecke(r, *kern, seed=nr); r.spot("glasdecke", (kern[0] + kern[2] + 1) / 2 * T, (kern[1] + 2.5) * T)
    r.labels[:] = [l for l in r.labels if l[2] != "Ausgang"] + [[2.6, 24.4, "Notausgang"]]
    lo, hi = n * 100 + 1, n * 100 + len(zimmer)
    r.labels += [[20, 14.6, f"Deck {n} · Treppe · Aufzug"], [21.5, 19.4, eigen["name"]], [8, 9.4, f"Kabinen {lo}–{hi - 14}"], [32, 25.4, f"Kabinen {hi - 13}–{hi}"]]
    notausgaenge(r, FLUCHT_W, FLUCHT_NO, FLUCHT_SO)
    r.spot("personal", 41.5 * T, 30.5 * T, "zimmer"); r.spot("personal", 13.5 * T, 26.5 * T, "zimmer"); r.spot("treff", 17.5 * T, 14.5 * T)
    for x, y, rolle in eigen["personal"]: r.spot("personal", x * T, y * T, rolle)
    if n == 3: M2.kuppel(r, 20, 19, 23, 21); M.glasdecke(r, 41, 15, 42, 24, seed=7); r.spot("glasdecke", 41.5 * T, 19.5 * T)
    return r


def funkraum(p, L):
    """Deck 1: Funkraum. Gaeste hoeren mit, senden Gruesse, lernen das Morsen. Ostgang: zwei Hoerplaetze"""
    p.t(19, 16, "FF").t(21, 16, "G").t(22, 16, "P").t(23, 16, "CC")
    p.t(20, 18, "ζζζ").t(21, 19, "j").t(24, 18, "ι").t(23, 22, "ζζ").t(22, 22, "j").t(19, 22, "c").t(19, 18, "κ").t(21, 20, "*").t(17, 19, "o").t(18, 14, "o")
    p.v(16, 18, "bb")
    p.t(42, 13, "P").t(42, 15, "ζ").t(42, 16, "j").t(42, 18, "κ").t(42, 20, "ζ").t(42, 21, "j").t(42, 23, "c").t(41, 13, "o").t(41, 18, "*").t(41, 23, "o")
    return dict(id="funkraum", name="Funkraum", kind="raum", tags=("funk", "geraete"), personal=((22.5, 19.5, "funker"),), ost="Hörgang", osttags=("funk",))


def messwarte(p, L):
    """Deck 2: Messwarte. Wetter, Erdbeben, Eisproben. Ostgang: drei Eisbohrkerne in Vitrinen, am Ende die Bank"""
    p.t(19, 16, "G").t(20, 16, "NN").t(22, 16, "G").t(23, 16, "O").t(24, 16, "G")
    p.t(19, 18, "éé").t(22, 18, "èè").t(24, 18, "δ").t(19, 22, "êê").t(23, 22, "ëë").t(21, 22, "j").t(20, 19, "j").t(21, 20, "*").t(17, 19, "o").t(18, 14, "o")
    p.v(16, 18, "bb")
    p.t(42, 13, "G").t(42, 15, "κ").t(42, 17, "δ").t(42, 19, "δ").t(42, 21, "δ").v(42, 23, "bb").t(41, 13, "o").t(41, 18, "o").t(41, 23, "o")
    L.update({"é": dict(item=M2.labor("barograph")), "è": dict(item=M2.labor("seismograph")), "ê": dict(item=M2.labor("mikroskop")), "ë": dict(item=M2.labor("kuehltruhe"))})
    return dict(id="messwarte", name="Messwarte", kind="raum", tags=("messgeraete", "labor", "eis"), personal=((21.5, 19.5, "forscher"),), ost="Eisprobengang", osttags=("eis",))


def observatorium(p, L):
    """Deck 3: Observatorium unter der Glaskuppel. Fernrohr, Liegen, Sternkarten. Ostgang: Liegen unter einem Streifen Glasdecke"""
    p.t(19, 16, "ZZ").t(21, 16, "SSS").t(24, 16, "Z")
    p.t(21, 20, "ú").v(19, 19, "ùù").v(24, 19, "ùù").t(22, 22, "c").t(19, 22, "χ").t(24, 22, "j").t(22, 18, "f").t(17, 19, "o").t(18, 14, "o")
    p.v(16, 18, "bb")
    p.t(42, 13, "Z").v(42, 15, "ùù").v(42, 18, "ùù").v(42, 21, "ùù").t(42, 24, "χ").t(41, 13, "o").t(41, 16, "f").t(41, 19, "f").t(41, 22, "f")
    L.update({"ú": dict(item=M2.teleskop()), "ù": dict(item=G.lounger(0, (226, 232, 240), M.STAHL3, robe=False))})
    return dict(id="observatorium", name="Observatorium", kind="raum", tags=("aussicht", "polarlicht", "ruhe"), personal=((22.5, 21.5, "sternfuehrer"),), ost="Polarlicht-Galerie", osttags=("aussicht", "polarlicht", "ruhe"))


funkraum.boden, messwarte.boden, observatorium.boden = "polarfilz", "polargummi", "polarfilzblau"


def build():
    return {EG: erdgeschoss, OG.format(1): lambda: deck(1), OG.format(2): lambda: deck(2), OG.format(3): lambda: deck(3)}


ART = {EG: ("hotel", ["park", "polar", "hotel", "station"]), **{OG.format(n): ("kabinendeck", ["park", "polar", "hotel", "zimmer", f"deck-{n}"] + (["premium"] if n == 3 else [])) for n in (1, 2, 3)}}
WELT = {EG: dict(name="Hotel Polarforschungsstation", massstab=FELD, tuer=dict(karte="park", at=list(TUER))),
        **{OG.format(n): dict(name=f"Polarforschungsstation · Deck {n}", massstab=FELD, tuer=dict(karte="park", at=list(TUER))) for n in (1, 2, 3)}}      # keine Tuer "back" auf den Decks: welt.tuer nennt nur die Adresse des Hauses
