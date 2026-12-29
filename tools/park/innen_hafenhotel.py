"""Innenräume des Hafenhotels (Imaginelane, Hafenstadt): Erdgeschoss und fünf Obergeschosse als Zusatzkarten park-hafenhotel und
park-hafenhotel-og1 bis -og5. ALLES INNEN IST ERFUNDEN: Die Karten-JSON gibt nur Umriss, Türfeld und die Treppe zum Servicegang vor,
Auftrag und Detailbuch nennen Räume und Zimmerzahlen (Kapitel 8, F1, D). Aufteilung: innen_hafenhotel_plan.py, Möbel: moebel_hafenhotel.py.

Bauen (je Karte ein Lauf, höchstens vier zugleich):
    python tools/ibiza/zusatz.py park raum tools/park/innen_hafenhotel.py park-hafenhotel
    python tools/ibiza/zusatz.py park raum tools/park/innen_hafenhotel.py park-hafenhotel-og1      (bis -og5)
Prüfbild ohne Backen:  python tools/park/innen_hafenhotel.py <stock 0 bis 5> <ziel.png> [x0 y0 x1 y1]
Danach: node --test test/park/innen-hafenhotel.test.mjs

Feld (i, j) = Außenfeld (105 + i, 71 + j) der Parkkarte, 1 Feld = 1,28 m. Türen (innen_hafenhotel_plan.tueren): x Haupteingang, in den Stockwerken
die Haupttreppe hinunter, Q zweiter Flügel des Haupteingangs, U Haupttreppe hinauf, A B C E I Aufzug, G Treppe zum Servicegang, N M K F Notausgänge
ins Freie, V Privateingang, O Eigentümeraufzug. Jeder Bau endet mit pruefe(): keine Laterne und kein hohes Möbel vor einem anderen Möbel."""
import math, pathlib, sys
import numpy as np
HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER)); sys.path.insert(0, str(HIER.parent / "ibiza"))
import noise as N
from inroom import T
import infurn as F, infurn2 as G, orte as ORTE
import moebel_hafenhotel2 as M
import innen_hafenhotel_plan as PL
from innen_hafenhotel_plan import kennung, stockname

NB4 = ((1, 0), (-1, 0), (0, 1), (0, -1))
BODEN = {",": "hh-laeufer", "+": "herring", "_": "hh-stein", "^": "hh-stein", ";": "bath", ":": "kitchen", "=": "hh-deck", "b": "hh-salon", "s": "hh-salon",
         "p": "hh-salon", "t": "hh-laeufer", "k": "herring"}
STIL = {".": "hh-kajuete", ",": "hh-hafen", "+": "hh-hafen", "_": "hh-backstein", "^": "hh-hafen", ";": "hh-kachel", ":": "hh-kachel", "=": "hh-hafen", "b": "hh-salon",
        "s": "hh-salon", "p": "hh-salon", "t": "hh-hafen", "k": "hh-hafen"}
FARBE = {0: M.MARINE, 1: M.MARINE, 2: M.ROT, 3: M.GRUEN, 4: (36, 96, 110), 5: (112, 78, 40)}        # Bettdecken je Geschoss
STUBE = {1: "Kinderkajüte", 2: "Teestube", 3: "Telegrafenzimmer", 4: "Netzmacherstube"}
SALON = {1: "Spielzimmer", 2: "Lesezimmer", 3: "Kartenzimmer", 4: "Billardzimmer", 5: "Kapitänssalon"}
RUND = lambda sitze=4, platte=M.HOLZ_H: F.table("round", platte, chairc=M.LEDER, guests=0, seats=sitze, sets=False)
SESSEL = lambda face="s": F.armchair(M.LEDER, guests=0, face=face)
SOFA = lambda face="s", kissen=M.MARINE: F.sofa(M.LEDER, kissen, face, 0)


def h01(*a):
    return float(N.hash2(int(a[0]) * 7 + 3, int(a[1]) * 13 + 5, int(a[2]) if len(a) > 2 else 77))


def wahl(liste, *a):
    return liste[int(h01(*a) * len(liste)) % len(liste)]


# ====================== Stellen von Hand ======================
HOCH = 10                        # ab so vielen Pixeln über dem eigenen Feld gilt ein Möbel als hoch: Es verdeckt, was im Feld dahinter steht


def hinter(fn, x, y, w, hh):
    """Felder, die ein Möbel verdeckt: die Reihe dahinter, wenn es hoch ist"""
    return {(a, y - 1) for a in range(x, x + w)} if M.ueberstand(fn, w, hh) > HOCH else set()


def bild_von(fn, x, y, w, hh):
    """Maske eines gestellten Möbels in Pixeln des Raums"""
    m, dx, dy = M.maske(fn, w, hh); return m, x * T + dx, y * T + dy


def stoesst(a, b):
    """Zwei Möbel (fn, x, y, w, h) überdecken sich auf dem Bild um mehr als acht Hundertstel des kleineren -> Zahl der Pixel, sonst 0"""
    if a[1] > b[1] + b[3] + 1 or b[1] > a[1] + a[3] + 1 or a[2] > b[2] + b[4] + 1 or b[2] > a[2] + a[4] + 1: return 0
    A, B = bild_von(*a), bild_von(*b); n = M.deckung(A, B)
    return n if n > 0.08 * min(A[0].sum(), B[0].sum()) else 0


def S(h, fn, x, y, w=1, hh=1, walk=False):
    """Möbel auf ein Feldrechteck stellen (walk: das Feld bleibt begehbar)"""
    if not walk: h.gestellt.append((fn, x, y, w, hh)); h.verdeckt |= hinter(fn, x, y, w, hh)
    for b in range(y, y + hh):
        for a in range(x, x + w):
            assert h.g[b][a] == ".", f"{h.name}: Feld {a},{b} ist nicht frei ({h.g[b][a]!r})"
            if not walk: h.g[b][a] = "H"
    fn(h, x, y, w, hh)


def D(h, fn, x, y, w=1, hh=1, **kw):
    """Wandschmuck auf ein Wandfeld"""
    assert all(h.kind[y][a] == "wall" for a in range(x, x + w)), f"{h.name}: {x},{y} ist keine Wand"
    h.wallart.append((fn, x, y, w, hh, kw))


def P(h, art, x, y, *mehr):
    h.spot(art, x * T, y * T, *mehr)


# ====================== Einrichten nach Regeln ======================
class Eng(Exception): pass


class Einrichter:
    """Stellt Möbel in eine Menge zusammenhängender Felder (die Zimmer sind schiefe Vierecke, Schablonen passen nicht). Jedes Stück muss an
    ein freies Feld grenzen, der freie Rest bleibt von der Tür aus zusammenhängend, das Feld hinter der Tür bleibt frei."""
    def __init__(s, haus, zellen, eingang, seed=0, tuer=None, aussen=None, sperre=()):
        s.h, s.Z, s.ein, s.seed, s.tuer, s.aussen = haus, set(zellen), eingang, seed, tuer, aussen or (lambda x, y: False)
        s.frei = {c for c in s.Z if haus.g[c[1]][c[0]] == "."}; s.sperre = set(sperre) | {eingang}
        s.stuecke, s.bad, s.liste, s.streu = [], set(), [], 0.4
        s.luft, s.verdeckt = 0, set(haus.verdeckt); xs, ys = [c[0] for c in s.Z], [c[1] for c in s.Z]
        s.punkte = []                      # Stellen der gestellten Stücke
        s.nah = [g for g in haus.gestellt if min(xs) - 3 <= g[1] <= max(xs) + 3 and min(ys) - 3 <= g[2] <= max(ys) + 3]
        s.dist = {eingang: 0}; q = [eingang]
        for c in q:
            for dx, dy in NB4:
                n = (c[0] + dx, c[1] + dy)
                if n in s.Z and n not in s.dist: s.dist[n] = s.dist[c] + 1; q.append(n)

    def geht(s, cells, punkte=()):
        if cells & s.sperre or not cells <= s.frei: return False
        frei = s.frei - cells; seen = {s.ein}; q = [s.ein]
        for c in q:
            for dx, dy in NB4:
                n = (c[0] + dx, c[1] + dy)
                if n in frei and n not in seen: seen.add(n); q.append(n)
        if len(seen) != len(frei): return False
        if not all(any((c[0] + dx, c[1] + dy) in frei for c in st for dx, dy in NB4) for st in s.stuecke + [cells] if st): return False
        return all(any((int(px) + a, int(py) + b) in frei for a in (-1, 0, 1) for b in (-1, 0, 1)) for px, py in (*punkte, *s.punkte))      # jede Stelle, auch der früheren Stücke, grenzt an ein freies Feld, auch schräg (so prüft es der Rahmen)

    def wand(s, cells):
        return sum(1 for c in cells for dx, dy in NB4 if (c[0] + dx, c[1] + dy) not in s.Z and (c[0] + dx, c[1] + dy) != s.tuer)

    def stelle(s, fn, w=1, hh=1, regel="wand", walk=False, bad=False, drehbar=False, kopf=False, pflicht=False, nur=None, hoch=False, ruecken=False, gross=False):
        """fn: Möbel. kopf: Bett, fn(kopfseite, stelle_px) -> Möbel. ruecken: Sofa oder Sessel, fn(blickrichtung) -> Möbel, mit der langen Seite
        an der Wand. gross: Die Stelle in der Mitte zieht orte.py selbst an den Rand (Geräte). hoch: bevorzugt an einer Nordwand, hoch=2: nur dort. -> (x, y, w, h) oder None"""
        kand = []
        formen = [(w, hh)] + ([(hh, w)] if drehbar and w != hh else [])
        dmax = max(s.dist.values()) or 1
        for fw, fh in formen:
            for (x, y) in s.frei:
                cells = {(x + a, y + b) for a in range(fw) for b in range(fh)}
                if not cells <= s.frei or (nur and not nur(cells)): continue
                mind = min(s.dist.get(c, 99) for c in cells); wk = s.wand(cells)
                fk = sum(1 for c in cells for dx, dy in NB4 if s.aussen(c[0] + dx, c[1] + dy))
                bk = sum(1 for c in cells for dx, dy in NB4 if (c[0] + dx, c[1] + dy) in s.bad)
                if regel == "bett": sc = 4 * mind + 3 * wk + fk
                elif regel == "bad":
                    if s.bad and not bk: continue
                    sc = 2 * wk - 3 * mind + 2 * bk
                elif regel == "tuer": sc = 2 * wk - 2 * mind
                elif regel == "fenster": sc = 3 * fk + wk + 0.5 * mind
                elif regel == "fern": sc = 2 * mind + 2 * wk
                elif regel == "mitte": sc = -2 * wk - abs(mind - dmax / 2)
                else: sc = 2 * wk
                if wk == 0 and regel != "mitte": continue
                if hoch == 2 and any((a, y - 1) in s.Z for a in range(x, x + fw)): continue
                sc -= s.luft * sum(1 for c in cells for dx, dy in NB4 if (c[0] + dx, c[1] + dy) in s.Z and s.h.g[c[1] + dy][c[0] + dx] == "H" and (c[0] + dx, c[1] + dy) not in cells)
                if hoch: sc += 5 if all((a, y - 1) not in s.Z for a in range(x, x + fw)) else -3      # hohe Stücke mit dem Rücken an die Nordwand
                kand.append((sc + s.streu * h01(x, y, s.seed), x, y, fw, fh, cells))
        kand.sort(key=lambda k: (-k[0], k[2], k[1]))
        for sc, x, y, fw, fh, cells in kand:
            punkt = (x + fw / 2, y + fh / 2); f = fn
            if ruecken:
                off = {"n": fw >= fh and all((a, y - 1) not in s.Z for a in range(x, x + fw)), "s": fw >= fh and all((a, y + fh) not in s.Z for a in range(x, x + fw)),
                       "w": fh >= fw and all((x - 1, b) not in s.Z for b in range(y, y + fh)), "e": fh >= fw and all((x + fw, b) not in s.Z for b in range(y, y + fh))}
                k = next((q for q in "news" if off[q]), None)
                if not k: continue
                f = fn({"n": "s", "s": "n", "w": "e", "e": "w"}[k])
            if kopf:
                seiten = {"n": all((a, y - 1) not in s.Z for a in range(x, x + fw)), "w": all((x - 1, b) not in s.Z for b in range(y, y + fh)),
                          "e": all((x + fw, b) not in s.Z for b in range(y, y + fh)), "s": all((a, y + fh) not in s.Z for a in range(x, x + fw))}
                k = next((q for q in "nwes" if seiten[q]), "n")
                rest = s.frei - cells
                nah = sorted((c for c in cells if any((c[0] + dx, c[1] + dy) in rest for dx, dy in NB4)), key=lambda c: (-c[1], -c[0]))
                if not nah: continue
                punkt = (nah[0][0] + 0.5, nah[0][1] + 0.5); f = fn(k, (punkt[0] * T, punkt[1] * T))
            punkte = () if walk or gross else (punkt,) if kopf or fw * fh > 2 else cells
            if not walk and not s.geht(cells, punkte): continue
            hin = set() if walk else hinter(f, x, y, fw, fh)
            if not walk and (cells & s.verdeckt or any(s.h.g[b][a] == "H" for a, b in hin) or any(stoesst((f, x, y, fw, fh), g) for g in s.nah + s.liste)): continue      # nichts hinter und nichts vor einem hohen Möbel
            s.verdeckt |= hin
            if not walk:
                s.frei -= cells; s.stuecke.append(cells); s.punkte += punkte
                for a, b in cells: s.h.g[b][a] = "H"
            if bad:
                s.bad |= cells
                for a, b in cells: s.h.kind[b][a] = "bath"
            s.liste.append((f, x, y, fw, fh))
            return x, y, fw, fh
        if pflicht: raise Eng(f"{s.h.name}: Pflichtstück passt nicht in den Raum bei {sorted(s.Z)[0]} ({len(s.frei)} Felder frei)")
        return None

    def fertig(s):
        for f, *lage in s.liste: f(s.h, *lage)
        s.h.gestellt += s.liste; s.h.verdeckt |= s.verdeckt
        return s

    def gruppe(s, teile, versuche=1):
        """Sitzgruppe als Ganzes stellen. teile: (Möbel, dx, dy, w, h). Jedes Teil muss an ein freies Feld grenzen."""
        for _ in range(versuche):
            kand = sorted(s.frei, key=lambda c: h01(c[0], c[1], s.seed + 17 * len(s.liste)))
            for x, y in kand:
                st = [{(x + dx + a, y + dy + b) for a in range(w) for b in range(h)} for _, dx, dy, w, h in teile]; alle = set().union(*st)
                if not alle <= s.frei or alle & (s.sperre | s.verdeckt): continue
                if any(s.h.g[c[1] + b][c[0] + a] == "H" for c in alle for a in (-1, 0, 1) for b in (-1, 0, 1) if (c[0] + a, c[1] + b) not in alle and (c[0] + a, c[1] + b) in s.Z): continue
                s.frei -= alle; ok = s.geht(set(), alle)
                if not ok: s.frei |= alle; continue
                s.punkte += alle
                for c in alle: s.h.g[c[1]][c[0]] = "H"
                s.liste += [(fn, x + dx, y + dy, w, h) for fn, dx, dy, w, h in teile]
                break
        return s

    def mitte(s, besetzt=()):
        """Feld für die Laterne nahe am Schwerpunkt. Sie hängt über dem Feld dahinter: Das ist frei oder ein leeres Stück Wand. None = kein Platz"""
        mx = sum(c[0] for c in s.Z) / len(s.Z); my = sum(c[1] for c in s.Z) / len(s.Z); ab = [(x, y) for x, y in s.frei if (x, y - 1) in s.frei]
        ab = ab or [(x, y) for x, y in s.frei if s.h.g[y - 1][x] == "#" and (x, y - 1) not in s.verdeckt and (x, y - 1) not in besetzt]
        return min((c for c in ab if haengt_frei(s.h, *c)), key=lambda c: (c[0] - mx) ** 2 + (c[1] - my) ** 2, default=None)


# ====================== Haus, Wände, Fenster ======================
def rohbau(stock):
    """Raum des Baukastens aus dem Plan: Böden, Wandstile je Raum, Türen in der Reihenfolge des Plans, Kanal ums Haus"""
    bau = PL.geschoss(stock); rows = bau.text()
    h = M.Haus("Hafenhotel" if stock == 0 else f"Hafenhotel · {stockname(stock)}", "\n".join(rows), floor="hh-kajuete", floors=BODEN,
               walls={c: dict(enter=t["enter"], name=t["name"]) for c, t in bau.tueren.items()}, wall="hh-hafen", exit_to="back")
    h.bau, h.stock = bau, stock
    h.gestellt, h.verdeckt, h.haengt, h.netze = [], set(), [], []       # Möbel (fn, x, y, w, h), Felder hinter hohen Möbeln, Laternen und Netze: für pruefe()
    h.doors = {c: h.doors[c] for c in bau.tueren}
    if stock: h.exit_to = kennung(stock - 1); h.doors["x"] = dict(enter=h.exit_to, name=f"Treppe hinunter · {stockname(stock - 1)}"); h.labels[-1][2] = "Treppe"
    zimmerstil = {c: {"standard": "hh-kajuete", "familie": "hh-hafen", "suite": "hh-salon"}[z["art"]] for z in bau.zimmer for c in z["zellen"]}
    boden = lambda x, y: rows[y][x] if 0 <= y < h.h and 0 <= x < h.w and rows[y][x] in STIL else None
    for y in range(h.h):
        for x in range(h.w):
            if h.kind[y][x] != "wall": continue
            for a, b in ((x, y + 1), (x, y + 2), (x + 1, y), (x - 1, y), (x, y - 1)):
                if boden(a, b): h.wstyle[y][x] = zimmerstil.get((a, b)) or STIL[boden(a, b)]; break
    return h


def draussen(h, x, y):
    return not (0 <= x < h.w and 0 <= y < h.h) or h.kind[y][x] == "void"


def blick(x, k):
    """Was vor einer Außenwand liegt, nach dem Raster der Außenkarte: (x, k) = erstes Feld draußen nördlich der Wand -> 'wasser', 'garten', 'daecher' oder 'platz'"""
    R, x0, y0 = PL.geo().raster, PL.geo().x0, PL.geo().y0
    z = [R[k - b + y0][x + a + x0] for b in range(4) for a in (-1, 0, 1)]
    if "W" in z: return "wasser"
    return max((("garten", z.count("T")), ("daecher", z.count("#")), ("platz", sum(c not in "T#" for c in z))), key=lambda q: q[1])[0]


def nordwand(h, Z):
    """Bodenfelder mit sichtbarer Wandfläche darüber -> [(x, y der obersten Flächenreihe, Blick der Außenwand oder None = Innenwand)]"""
    out = []
    for x, y in sorted(Z, key=lambda c: (c[1], c[0])):
        if h.kind[y - 1][x] != "wall" or h.g[y - 1][x] != "#": continue
        oben = y - 2 if h.facerow(x, y - 2) == 2 else y - 1
        k = y - 1
        while k >= 0 and h.kind[k][x] == "wall": k -= 1
        out.append((x, oben, blick(x, k) if draussen(h, x, k) and y - k <= 4 else None))      # dicker als drei Felder ist nur die Stirn einer Trennwand
    return out


def laeufe(felder):
    """nebeneinander liegende Wandflächen zu Läufen zusammenfassen -> [(x, y, breite, Blick)]"""
    out = []
    for x, y, a in felder:
        if out and out[-1][1] == y and out[-1][0] + out[-1][2] == x and out[-1][3] == a: out[-1][2] += 1
        else: out.append([x, y, 1, a])
    return [tuple(o) for o in out]


def schmuck(h, Z, seed, bilder, dichte=0.8, vorhang=None, frei=()):
    """Wände eines Raums: Außenwände bekommen Fenster (Nordwand mit dem Blick, der dort wirklich ist, die anderen als Glas in der Mauerkrone),
    Innenwände Bilder; hinter hohen Möbeln bleibt die Wand leer"""
    belegt = {(a, b) for _, x, y, w, hh, _ in h.wallart for a in range(x, x + w) for b in range(y, y + hh)} | set(frei) | h.verdeckt | {(a, b - 1) for a, b in h.verdeckt}
    for x, y, w, aussen in laeufe(nordwand(h, Z)):
        q = 0
        while q < w:
            b = min(2, w - q)
            if (x + q, y) in belegt or (b == 2 and (x + q + 1, y) in belegt): q += 1; continue
            if aussen: D(h, M.fenster_blick(aussen, vorhang), x + q, y, b)
            elif h01(x + q, y, seed) < dichte:
                fn, breit = bilder[(x + y + q + seed) % len(bilder)]
                D(h, fn, x + q, y, b if breit else 1)
            q += b
    for x, y in Z:
        for dx, dy in ((1, 0), (-1, 0), (0, 1)):
            a, b = x + dx, y + dy
            if h.kind[b][a] != "wall" or h.g[b][a] != "#" or (a, b) in belegt or not draussen(h, a + dx, b + dy) or h.facerow(a, b): continue
            if h01(a, b, seed + 3) < 0.7: D(h, M.fenster_oben("h" if dy else "v"), a, b); belegt.add((a, b))


BILDER = [(M.schiffsbild(), True), (M.wandlaterne(), False), (M.seekarte(), True), (M.steuerrad(), False), (M.schiffsbild(), True), (M.rettungsring(), False)]
FLURBILD = [(M.wandlaterne(), False), (M.schiffsbild(), True), (M.wandlaterne(), False), (M.feuerloescher(), False), (M.seekarte(), True)]
DIENST = [(M.wandlaterne(), False), (M.feuerloescher(), False), (G.shelf("goods", (120, 96, 72)), True)]


def haengt_frei(h, x, y):
    """Die Laterne über Feld x, y (gemalt vor dem Feld dahinter) verdeckt kein Möbel, auch keinen Hocker und keine Stuhllehne"""
    return not any(M.deckung(bild_von(fn, a, b, w, hh), (LATERNE, x * T + 8, y * T - 22)) for fn, a, b, w, hh in h.gestellt if a - 2 <= x <= a + w + 1 and b - 2 <= y <= b + hh + 2)


LATERNE = np.ones((22, 16), bool)


def laterne(h, x, y, r=78, k=0.8):
    h.haengt.append((x, y)); M.laterne(h, (x + 0.5) * T, (y + 0.5) * T, r, k)


def netz(h, *lage):
    h.netze.append(lage); M.netz(*lage)(h)


def laternen(h, Z, abstand=5.0, r=78, k=0.8, breit=6):
    """Hängelaternen über freien Feldern, gleichmäßig verteilt; breit = so viele der neun Felder ringsum gehören zum Raum"""
    da = []
    frei = lambda x, y: (x, y) in Z and h.g[y][x] in ".P"
    for x, y in sorted((c for c in Z if frei(*c) and frei(c[0], c[1] - 1)), key=lambda c: (c[1], c[0])):
        if sum((x + a, y + b) in Z for a in (-1, 0, 1) for b in (-1, 0, 1)) < breit or any(math.hypot(x - a, y - b) < abstand for a, b in da): continue
        if haengt_frei(h, x, y): da.append((x, y)); laterne(h, x, y, r, k)


def oeffnungen(h, Z):
    """Felder einer Menge, die an ein begehbares Feld oder eine Tür außerhalb grenzen: Durchgänge"""
    return [c for c in sorted(Z) for dx, dy in NB4 if (c[0] + dx, c[1] + dy) not in Z and h.g[c[1] + dy][c[0] + dx] not in "#H" and h.kind[c[1] + dy][c[0] + dx] != "void"]


def wege(h, Z):
    """kürzeste Wege zwischen allen Durchgängen eines Raums: Sie bleiben frei von Möbeln"""
    off = oeffnungen(h, Z); weg = set(off)
    if not off: return weg
    vor = {off[0]: None}; q = [off[0]]
    for c in q:
        for dx, dy in NB4:
            n = (c[0] + dx, c[1] + dy)
            if n in Z and n not in vor and h.g[n[1]][n[0]] in ".P": vor[n] = c; q.append(n)
    for c in off:
        while c is not None: weg.add(c); c = vor.get(c)
    return weg


def gruppen(farbe, *gedeck):
    """drei Vorlagen für Sitzgruppen (Teile mit Versatz in Feldern)"""
    g = lambda i: M.salontisch(gedeck[i % len(gedeck)])
    return [[(SESSEL("e"), 0, 0, 1, 1), (g(0), 1, 0, 1, 1), (SOFA("w", farbe), 2, 0, 1, 2)], [(SOFA("s", farbe), 0, 0, 2, 1), (g(1), 1, 1, 1, 1), (SESSEL("w"), 2, 1, 1, 1)], [(SESSEL("e"), 0, 0, 1, 1), (g(2), 1, 0, 1, 1), (SESSEL("w"), 2, 0, 1, 1)]]


def einrichten(h, Z, stuecke, seed=0, sperre=(), breite=0, sitz=()):
    """Möbelliste in einen Raum stellen. stuecke: (Möbel, w, h, regel[, dict(hoch, pflicht, drehbar, …)]). breite: nur, wo so viele der 25 Felder ringsum zum Raum gehören."""
    Z = {c for c in Z if h.g[c[1]][c[0]] in ".PH"}
    weg = {c for c in wege(h, Z) | set(sperre) if c in Z} | {c for c in Z if h.g[c[1]][c[0]] == "P"}
    ein = min(weg, key=lambda c: (c[1], c[0])) if weg else min(Z)
    e = Einrichter(h, Z, ein, seed, None, lambda x, y: h.kind[y][x] == "wall" and any(draussen(h, x + a, y + b) for a, b in NB4), weg)
    e.frei |= {c for c in Z if h.g[c[1]][c[0]] == "P"}
    if len(Z) > 45: e.streu, e.luft = 5, 3
    for v in sitz: e.gruppe(v)
    for st in stuecke:
        kw = dict(st[4]) if len(st) > 4 else {}
        if breite: kw["nur"] = lambda cells: all(sum((c[0] + a, c[1] + b) in Z for a in range(-2, 3) for b in range(-2, 3)) >= breite for c in cells)
        e.stelle(st[0], st[1], st[2], st[3], **kw)
    return e.fertig()


def blatt(h, x, y, schild=True, farbe=M.HOLZ, vorhang=False):
    """Türblatt auf ein begehbares Türfeld malen: Richtung nach den Wänden daneben"""
    achse = "v" if h.kind[y][x - 1] == "wall" and h.kind[y][x + 1] == "wall" else "h"
    (M.vorhang(achse=achse) if vorhang else M.tuerblatt(achse, farbe, schild))(h, x, y, 1, 1)


def kulisse(h, x, y):
    M.kulissentuer()(h, x, y, 1, 1)


# ====================== Gästezimmer ======================
SCHOEN = [(M.seekiste(), 1, 1, "wand"), (M.vitrine("flasche"), 1, 1, "wand", dict(hoch=True)), (SESSEL, 1, 1, "fenster", dict(ruecken=True)), (M.kofferstapel(), 1, 1, "wand"),
          (M.vitrine("sextant"), 1, 1, "wand", dict(hoch=True)), (M.garderobe(), 1, 1, "wand"), (F.plant("ficus", M.HOLZ), 1, 1, "fenster"), (M.globus(), 1, 1, "wand")]


def mit(moebel, *stellen):
    """Möbel, das weitere Stellen trägt (Safe im Schrank, Minibar im Schreibtisch)"""
    def item(room, x, y, w, h):
        moebel(room, x, y, w, h)
        for s in stellen: room.spot(s, (x + w / 2) * T, (y + h / 2) * T)
    item.__qualname__ = moebel.__qualname__
    return item


def moeblieren(h, z, e, zuerst, eng=False):
    """Ein Versuch, ein Gästezimmer einzurichten -> Zahl der Stücke (Eng, wenn ein Pflichtstück nicht passt)"""
    art, nr = z["art"], z["nr"]; farbe = FARBE[h.stock]; pf = dict(pflicht=True)
    def bad():
        if eng: e.stelle(lambda k, p: M.kajuetbad(p), 2, 1, "tuer", bad=True, drehbar=True, kopf=True, pflicht=True); return
        for fn, w in ([(M.wanne(), 2), (M.waschtisch(), 1), (G.roomitem("toilet"), 1)] if art == "suite" else [(M.dusche(), 1), (M.waschtisch(), 1), (G.roomitem("toilet"), 1)]): e.stelle(fn, w, 1, "bad", bad=True, drehbar=True, pflicht=True)
        if art == "suite": e.stelle(M.dusche(), 1, 1, "bad", bad=True)
    def betten():
        e.stelle(lambda k, p: M.bett(k, farbe, stelle=p), 2, 2, "bett", kopf=True, **pf)
        if art == "familie": e.stelle(lambda k, p: M.koje(wahl([M.ROT, M.GRUEN, M.MARINE], nr, 1), stelle=p), 1, 2, "fern", drehbar=True, kopf=True, **pf)
    for teil in ((bad, betten) if zuerst else (betten, bad)): teil()
    e.stelle(mit(M.schrank(), "safe"), 1, 1, "tuer", hoch=True, **pf)
    e.stelle(mit(M.schreibtisch(wahl([M.GRUEN, M.ROT, M.MARINE], nr, 2)), "minibar"), 1, 1, "fenster", **pf)
    extra = SCHOEN[nr % len(SCHOEN):] + SCHOEN[:nr % len(SCHOEN)]
    if art == "suite":
        e.stelle(M.kamin(), 2, 1, "wand", hoch=2)
        e.stelle(lambda f: SOFA(f, farbe), 2, 1, "fenster", drehbar=True, ruecken=True); e.stelle(M.salontisch(wahl(["tee", "austern", "schach", "zeitung"], nr, 3)), 1, 1, "mitte"); e.stelle(SESSEL, 1, 1, "fenster", ruecken=True)
        extra = extra[:3]
    else: extra = extra[:2 if art == "familie" else 1]
    for st in extra: e.stelle(st[0], st[1], st[2], st[3], **(st[4] if len(st) > 4 else {}))
    return len(e.liste)


def tuer_setzen(h, z, neu):
    """Zimmertür auf ein anderes Feld derselben Trennwand legen"""
    (ax, ay), (tuer, eingang) = z["tuer"], neu
    h.g[ay][ax], h.kind[ay][ax], h.wstyle[ay][ax] = "#", "wall", h.wstyle[tuer[1]][tuer[0]]; h.bau.g[ay][ax] = "#"
    x, y = tuer
    h.g[y][x], h.kind[y][x] = ".", BODEN["t"]; h.bau.g[y][x] = "t"
    z["tuer"], z["eingang"] = tuer, eingang


def gastzimmer(h, z):
    """Beste Einrichtung aus allen Türlagen und je zehn Versuchen: die mit den meisten Stücken"""
    art, nr = z["art"], z["nr"]; farbe = FARBE[h.stock]; boden = {c: h.kind[c[1]][c[0]] for c in z["zellen"]}; best = None
    def versuch(tuer, eingang, i, eng):
        e = Einrichter(h, z["zellen"], eingang, nr * 31 + i, tuer, lambda x, y: h.kind[y][x] == "wall" and any(draussen(h, x + a, y + b) for a, b in NB4)); e.streu = 0.4 + 0.5 * (i // 2)
        return e, moeblieren(h, z, e, i % 2 == 0, eng)
    lagen = [(t, d) for t, d, f in z["tueren"] if h.g[f[1]][f[0]] == "." and d in z["zellen"]]
    for eng, n_ in ((False, 10), (True, 40)):             # schiefe Zimmer mit spitzen Ecken bekommen das kompakte Bad
        for (t, d), i in ((q, i) for q in lagen for i in range(n_)):
            if best and eng: break
            try: n = versuch(t, d, i, eng)[1]
            except Eng: n = 0
            for c, q in boden.items(): h.g[c[1]][c[0]] = "."; h.kind[c[1]][c[0]] = q
            if n and (best is None or n > best[0]): best = (n, t, d, i, eng)
    assert best, f"Zimmer {nr}: keine Einrichtung passt"
    tuer_setzen(h, z, best[1:3]); e, _ = versuch(*best[1:]); e.fertig()
    schmuck(h, z["zellen"], nr, BILDER, 0.9, {"suite": M.ROT, "familie": None, "standard": farbe}[art])
    tx, ty = z["tuer"]; blatt(h, tx, ty, farbe={"suite": M.MAHAGONI, "familie": M.HOLZ_D, "standard": M.HOLZ}[art])
    P(h, "zimmertuer", tx + 0.5, ty + 0.5, nr, 1)
    m = e.mitte({(a, b) for _, x, y, w, hh, _ in h.wallart for a in range(x, x + w) for b in range(y, y + 2)}); r = 70 if art != "suite" else 96
    if m: laterne(h, *m, r)
    else: h.lamp(sum(c[0] + 0.5 for c in z["zellen"]) / len(z["zellen"]) * T, sum(c[1] + 0.5 for c in z["zellen"]) / len(z["zellen"]) * T, r, 0.8)      # kein Platz für eine Laterne: nur ihr Licht
    if h.bau.feld(*z["eingang"]) and z["fluegel"] != "nord" and z["seite"] == "hi":
        c = max(e.frei, key=lambda c: c[0]); P(h, "fenster", c[0] + 0.5, c[1] + 0.5)


BLICK = {("nord", "hi"): "platzblick", ("nord", "lo"): "hofblick", ("mitte", "hi"): "kanalblick", ("mitte", "lo"): "hofblick", ("sued", "hi"): "hafenblick", ("sued", "lo"): "hofblick"}


def zonen(h):
    """Bereiche und Zimmer als Orte eintragen. Rechtecke der schiefen Zimmer sucht PL.bereich so aus, dass ihre Stellen bei ihnen landen."""
    bau = h.bau; boden = {(x, y) for y in range(h.h) for x in range(h.w) if h.kind[y][x] not in ("wall", "void")}
    st = [(k, p[0], p[1]) for k, v in h.spots.items() for p in v]
    def eintrag(key, name, art, Z, tags, eng):
        if eng:
            eig = [(a, b) for k, a, b in st if (int(a), int(b)) in Z for _ in range(4 if k in ("zimmertuer", "bett") else 1)]; hx = [c[0] for c in Z]; hy = [c[1] for c in Z]
            nah = lambda a, b: min(hx) <= a <= max(hx) and min(hy) <= b <= max(hy)
            fremd = [(int(a), int(b)) for _, a, b in st if (int(a), int(b)) not in Z and nah(int(a), int(b))]
            rect = PL.bereich(Z, eig, fremd, [c for c in boden - Z if nah(*c)], 6 if "verboten" in tags else 1.2)
        else: rect = (min(c[0] for c in Z), min(c[1] for c in Z), max(c[0] for c in Z), max(c[1] for c in Z))
        h.zone(key, name, art, rect, *tags)
    for key, r in bau.raeume.items():
        Z = r["zellen"] | ({r["tuer"]} if r.get("tuer") and h.kind[r["tuer"][1]][r["tuer"][0]] != "wall" else set())
        name = r["name"] if key.startswith("suite-") else f"Hafenhotel · {r['name']}"
        eintrag(key, name, r["art"], Z, r["tags"], len(Z) <= 50 and not key.startswith(("suite-", "personalgang")) and min(c[1] for c in Z) < 113)      # ab Zeile 113 steht das Haus gerade
    for z in bau.zimmer:
        eigen = z.get("eigen"); Z = z["zellen"] | {z["tuer"]}
        eintrag(f"zimmer-{z['nr']}", f"Eigentümersuite · Zimmer {z['nr']}" if eigen else f"Zimmer {z['nr']}", "zimmer", Z,
                ["suite", "hafenblick", "eigentuemer", "privat"] if eigen else [z["art"], "offen", BLICK[(z["fluegel"], z["seite"])]], not eigen)


_innen = ORTE.innen


def _mit_wohnung(rid, r, legend, raumname):
    """Ortsverzeichnis (orte.py): Die Bereiche der Eigentümersuite sind Teile ihres Zimmer-Orts, nicht des Stockwerks. Damit gelten Regeln und Stellen
    von zimmer-528 auch in Bad, Schlafraum, Büro (js/ibiza/kern.js: stellen und regelnFuer folgen teil), und stellen(zimmer-528, 'bett') findet die Betten."""
    K = _innen(rid, r, legend, raumname)
    for z in getattr(r, "bau", None).zimmer if hasattr(r, "bau") else ():
        if z.get("eigen"):
            for oid, o in K.orte.items():
                if oid.startswith(f"{rid}.suite-"): o["teil"] = f"{rid}.zimmer-{z['nr']}"
    return K


ORTE.innen = _mit_wohnung


# ====================== Räume, die es in jedem Geschoss gibt ======================
def draussen_nah(x, y):
    """Außenfeld (Karte park), an dem ein Notausgang ins Freie kommt: das nächste begehbare Feld des Rasters"""
    G_ = PL.geo()
    return min(((a, b) for b in range(max(0, G_.y0 + y - 24), G_.y0 + y + 25) for a in range(max(0, G_.x0 + x - 24), G_.x0 + x + 25)
                if G_.raster[b][a] in ".,=_PD" and not (0 <= a - G_.x0 < G_.W and 0 <= b - G_.y0 < G_.H and G_.M[b - G_.y0][a - G_.x0])), key=lambda c: (math.hypot(c[0] - G_.x0 - x, c[1] - G_.y0 - y), c))


def tuerschmuck(h):
    """Wandschmuck der Türen: Treppen, Aufzüge, Lastenaufzug, Notausgänge mit dem Feld draußen, Eigentümeraufzug"""
    st = h.stock
    for c, t in h.bau.tueren.items():
        x, y = t["x"], t["y"]
        if c == "U": D(h, M.treppe("auf"), x, y, 1, 2)
        elif c in "ABCEI": D(h, M.gitteraufzug([n for n in range(6) if n != st]["ABCEI".index(c)]), x, y - (h.facerow(x, y - 1) == 2)); P(h, "aufzug", x + 0.5, y + 1.5)
        elif c == "G": D(h, M.treppe("ab"), x, y)
        elif c == "Q": D(h, M.portal(), x, y)
        elif c == "O": D(h, M.aufzug_seite(), x, y); P(h, "aufzug", x + 1.5, y + 0.5)
        else:
            seite = c in "MKV" or (x, y) == PL.FLUCHT_SUITE
            D(h, M.tuer_seite(c != "V") if seite else M.treppe("ab", True) if st else M.tuer_sued(), x, y)
            P(h, "notausgang", x + (1.5 if seite else 0.5), y + (0.5 if seite else -0.5), "park:%d,%d" % draussen_nah(x, y))
    x, y = h.exit
    if st: D(h, M.treppe("ab"), x, y, 1, 2)
    else: P(h, "notausgang", x - 0.5, y - 0.5, "park:%d,%d" % tuple(PL.geo().tuer_aussen))


def halle(h):
    st = h.stock; Z = h.bau.raeume["halle"]["zellen"]; x, y = PL.KULISSE
    kulisse(h, x, y)
    M.windrose(h, 42.5, 34, 2.3)
    S(h, M.grossmodell(), 42, 30, 3)
    stueck = [(M.standuhr(), 1, 1, "wand", dict(hoch=2)), (M.vitrine(["schiff", "flasche", "sextant"][st % 3]), 1, 1, "wand", dict(hoch=2)), (F.plant("palm", M.HOLZ), 1, 1, "fern"), (F.plant("ficus", M.HOLZ), 1, 1, "wand"), (M.trolley(), 1, 1, "wand"),
              ([M.kofferstapel, M.kofferstapel, M.anker, M.seekiste, M.garnhaspel, M.globus][st](), 1, 1, "wand"), (lambda f: SOFA(f, FARBE[st]), 2, 1, "wand", dict(ruecken=True, drehbar=True)), (M.fass(2), 1, 1, "wand"), (SESSEL, 1, 1, "wand", dict(ruecken=True))]
    rose = {(x, y) for x in range(40, 45) for y in range(28, 36)}          # Windrose und der Platz rings ums Modell bleiben frei
    einrichten(h, Z, stueck, 11 + st, rose, sitz=gruppen(FARBE[st], "zeitung", "tee", "schach")[st % 3:][:1])
    P(h, "treff", 42.5, 33.5)
    schmuck(h, Z, 20 + st, FLURBILD, 0.8); laternen(h, Z)


def etagenservice(h):
    """Hinter der Kulissentür: Wäscheschacht, Lastenaufzug, Servierwagen, Putzwagen, Regale. Im Erdgeschoss führt hier die Treppe zum Servicegang."""
    Z = h.bau.raeume["etagenservice"]["zellen"]; st = h.stock
    x, y = PL.LASTENAUFZUG[0]
    D(h, M.lastentuer(), x, y - (h.facerow(x, y - 1) == 2), 2); P(h, "geraet", x + 1, y + 1.5, "lastenaufzug")
    S(h, M.waescheschacht(), 48, 30); S(h, M.waescheregal(), 49, 30, 2)
    frei = [(51, 31), (52, 31)] + ([(50, 34), (50, 33)] if st == 0 else [])      # vor dem Lastenaufzug und der Treppe zum Servicegang steht nichts
    einrichten(h, Z, [(M.servierwagen(), 1, 1, "wand"), (G.roomitem("hkcart"), 1, 1, "wand"), (G.roomitem("linen"), 1, 1, "wand"), (M.servierwagen(), 1, 1, "wand"), (G.kitchen("sink"), 1, 1, "wand")][:5 if st else 3], 31 + st, frei)
    P(h, "personal", 50.5, 32.5, "etagenservice"); P(h, "personal", 52.5, 31.5, "lastenaufzug")
    schmuck(h, Z, 40 + st, DIENST, 0.7); laternen(h, Z)


def treppenhaeuser(h):
    """Fluchttreppen Nord und Süd"""
    st = h.stock; Zn, Zs = h.bau.raeume["treppe-nord"]["zellen"], h.bau.raeume["treppe-sued"]["zellen"]
    S(h, M.treppenlauf("auf" if st == 0 else "ab"), 95, 9, 2, 2)
    if 0 < st < 5: S(h, M.treppenlauf("auf"), 92, 4, 1, 3)
    S(h, M.treppenlauf("auf" if st == 0 else "ab"), 8, 100, 1, 2)
    nord = [(M.garnhaspel(), 1, 1, "wand"), (M.fass(2), 1, 1, "wand"), (M.taurolle(), 1, 1, "wand"), (G.roomitem("crates"), 1, 1, "wand")] if st == 0 else \
           [(SESSEL, 1, 1, "fenster", dict(ruecken=True)), (M.salontisch(["kerze", "zeitung", "tee", "schach", "kerze"][st - 1]), 1, 1, "wand"), (SESSEL, 1, 1, "fenster", dict(ruecken=True)), (M.fernrohr(), 1, 1, "fenster"), (F.plant("palm", M.HOLZ), 1, 1, "wand"),
            ([M.anker, M.fass, M.taurolle, M.garnhaspel, M.seekiste][st - 1](), 1, 1, "wand")]
    einrichten(h, Zn, nord, 50 + st, {(x, y) for x in range(90, 93) for y in range(1, 4)})      # dort hängt das Netz
    netz(h, 91.2, 2.2, 93, 4)
    schmuck(h, Zn, 52 + st, FLURBILD, 0.9); schmuck(h, Zs, 53 + st, FLURBILD, 0.9); laternen(h, Zn); laternen(h, Zs, 9)


# ====================== Obergeschosse ======================
def salon(h):
    """Etagensalon, in jedem Stock ein anderer: Spielzimmer, Lesezimmer, Kartenzimmer, Billardzimmer, Kapitänssalon"""
    r = h.bau.raeume["salon"]; st = h.stock; r["name"] = SALON[st]; r["tags"] = ["salon", ["spielen", "lesen", "karten", "billard", "bar"][st - 1]]
    hoch = dict(hoch=True); K = lambda art: (M.salontisch(art), 1, 1, "mitte")
    teile = {1: [(F.foosball(), 2, 1, "mitte"), (M.buecherschrank(), 1, 1, "wand", hoch), (RUND(2), 1, 1, "mitte"), K("schach"), (SESSEL, 1, 1, "wand", dict(ruecken=True)), (SESSEL, 1, 1, "wand", dict(ruecken=True)), (M.seekiste(), 1, 1, "wand")],
             2: [(M.kamin(), 2, 1, "wand", hoch), (M.buecherschrank(), 2, 1, "wand", hoch), (M.buecherschrank(), 1, 1, "wand", hoch), (SESSEL, 1, 1, "fenster", dict(ruecken=True)), (SESSEL, 1, 1, "fenster", dict(ruecken=True)), (SESSEL, 1, 1, "wand", dict(ruecken=True)), K("tee"), K("zeitung"), (M.globus(), 1, 1, "wand")],
             3: [(M.kartentisch(), 3, 1, "mitte"), (M.aktenschrank(), 2, 1, "wand", hoch), (M.globus(), 1, 1, "wand"), (M.vitrine("sextant"), 1, 1, "wand", hoch), (M.stehpult(), 1, 1, "wand"), (SESSEL, 1, 1, "fenster", dict(ruecken=True)), (M.vitrine("schiff"), 1, 1, "wand", hoch)],
             4: [(F.pooltable(), 3, 2, "wand", dict(gross=True)), (lambda f: SOFA(f, M.ROT), 2, 1, "wand", dict(ruecken=True, drehbar=True)), (M.standuhr(), 1, 1, "wand", hoch), (M.vitrine("flasche"), 1, 1, "wand", hoch), (F.plant("ficus", M.HOLZ), 1, 1, "wand")],
             5: [(M.rueckbuffet(), 2, 1, "wand", hoch), (G.stand("piano"), 2, 1, "wand"), (lambda f: SOFA(f, M.GRUEN), 2, 1, "fenster", dict(ruecken=True, drehbar=True)), K("austern"), (SESSEL, 1, 1, "wand", dict(ruecken=True)), (SESSEL, 1, 1, "wand", dict(ruecken=True)), (M.vitrine("schiff"), 1, 1, "wand", hoch)]}[st]
    einrichten(h, r["zellen"], teile, 60 + st)
    schmuck(h, r["zellen"], 61 + st, BILDER, 0.9, M.ROT); laternen(h, r["zellen"], 4); blatt(h, *r["tuer"])


def waeschekammer(h):
    r = h.bau.raeume["waeschekammer"]; hoch = dict(hoch=True)
    einrichten(h, r["zellen"], [(M.waescheregal(), 2, 1, "wand", hoch), (G.roomitem("linen"), 1, 1, "wand"), (G.roomitem("hkcart"), 1, 1, "wand"), (M.waescheregal(), 1, 1, "wand", hoch), (G.kitchen("sink"), 1, 1, "wand")], 70 + h.stock)
    P(h, "personal", 56.5, 30.5, "putzkolonne")
    schmuck(h, r["zellen"], 71 + h.stock, DIENST, 0.6); laternen(h, r["zellen"], 5); blatt(h, *r["tuer"], farbe=M.PATINA)


def ecken(h):
    """Nische am Kanal und Ausguck: kleine Sitzecken mit Fenster"""
    for key, teile in (("nische", [(M.bistro(), 1, 1, "fenster"), (SESSEL, 1, 1, "fenster", dict(ruecken=True)), (M.buecherschrank(), 1, 1, "wand", dict(hoch=True)), (SESSEL, 1, 1, "wand", dict(ruecken=True)), (M.salontisch("tee"), 1, 1, "mitte"), (F.plant("ficus", M.HOLZ), 1, 1, "wand")]),
                       ("ausguck", [(M.fernrohr(), 1, 1, "fenster"), (SESSEL, 1, 1, "fenster", dict(ruecken=True)), (M.vitrine("sextant"), 1, 1, "wand", dict(hoch=True)), (SESSEL, 1, 1, "wand", dict(ruecken=True)), (M.salontisch("zeitung"), 1, 1, "mitte")])):
        r = h.bau.raeume.get(key)
        if not r: continue
        einrichten(h, r["zellen"], teile, 80 + h.stock); schmuck(h, r["zellen"], 81 + h.stock, BILDER, 0.9, M.ROT); laternen(h, r["zellen"], 5); blatt(h, *r["tuer"])


def stuben(h):
    """Hafenstube neben dem Aufzugschacht (1. bis 4. Stock, in jedem eine andere) und Putzkammer an der Nordspitze"""
    st = h.stock; hoch = dict(hoch=True); r = h.bau.raeume.get("hafenstube")
    if r:
        r["name"] = STUBE[st]; r["tags"] = ["sitzecke", "hafenblick", ["kinder", "tee", "funk", "netze"][st - 1]]; K = lambda art: (M.salontisch(art), 1, 1, "mitte"); sitz = (SESSEL, 1, 1, "fenster", dict(ruecken=True))
        teile = {1: [(M.koje(M.ROT), 1, 2, "wand"), (M.seekiste(), 1, 1, "wand"), (M.fernrohr(), 1, 1, "fenster"), (M.globus(), 1, 1, "wand"), (M.fass(2), 1, 1, "wand"), K("schach"), (M.taurolle(), 1, 1, "wand")],
                 2: [(M.ofen(), 1, 1, "wand", hoch), (M.vitrine("flasche"), 1, 1, "wand", hoch), (M.bistro(), 1, 1, "fenster"), (M.bistro(), 1, 1, "fenster"), (M.servierwagen(), 1, 1, "wand"), sitz, K("tee")],
                 3: [(M.schreibtisch(), 1, 1, "wand"), (M.schreibtisch(M.ROT), 1, 1, "wand"), (M.aktenschrank(), 2, 1, "wand", hoch), (M.standuhr(), 1, 1, "wand", hoch), (M.schaltschrank(), 1, 1, "wand", hoch), sitz],
                 4: [(M.garnhaspel(), 1, 1, "wand"), (M.garnhaspel(), 1, 1, "wand"), (M.werkbank(), 2, 1, "wand", hoch), (M.taurolle(), 1, 1, "wand"), (M.anker(), 1, 1, "wand"), (G.bench(M.HOLZ_H), 2, 1, "wand"), (M.fass(1), 1, 1, "wand")]}[st]
        if st in (1, 4):
            for x, y in r["zellen"]: h.kind[y][x] = "hh-kajuete" if st == 1 else "hh-deck"
        einrichten(h, r["zellen"], teile, 84 + st, [r["eingang"]])
        D(h, M.schacht(), *PL.PRIVATAUFZUG)
        schmuck(h, r["zellen"], 85 + st, {1: [(M.steuerrad(), False), (M.rettungsring(), False)], 3: [(M.seekarte(), True), (M.wandlaterne(), False)]}.get(st, BILDER), 0.9, FARBE[st]); laternen(h, r["zellen"], 4); blatt(h, *r["tuer"])
    r = h.bau.raeume["putzkammer"]
    einrichten(h, r["zellen"], [(M.waescheregal(), 1, 1, "wand", hoch), (G.kitchen("sink"), 1, 1, "wand"), (G.roomitem("hkcart"), 1, 1, "wand"), (G.roomitem("linen"), 1, 1, "wand")], 72 + st, [r["eingang"]])
    P(h, "personal", r["eingang"][0] + 0.5, r["eingang"][1] + 0.5, "putzkolonne")
    schmuck(h, r["zellen"], 73 + st, DIENST, 0.7); laternen(h, r["zellen"], 4, breit=4); blatt(h, *r["tuer"], farbe=M.PATINA)


def laeufer(h, Z):
    """Wo der Flur breit ist, liegt der Läufer in der Mitte und am Rand sieht man die Dielen"""
    def lauf(x, y, dx, dy):
        n = 1
        for v in (1, -1):
            a, b = x + v * dx, y + v * dy
            while (a, b) in Z: n += 1; a += v * dx; b += v * dy
        return n
    for x, y in Z:
        for dx, dy in ((1, 0), (0, 1)):
            if (h.kind[y + dy][x + dx] == "wall" or h.kind[y - dy][x - dx] == "wall") and lauf(x, y, dx, dy) >= 5 and lauf(x, y, dy, dx) >= (3 if dx else 5): h.kind[y][x] = "hh-kajuete"


def flure(h):
    st = h.stock; R = h.bau.raeume; hoch = dict(hoch=2)
    for key in ("diele", "flur-nord", "flur-mitte", "galerie", "flur-sued"): laeufer(h, R[key]["zellen"])
    pflanze = (F.plant("palm", M.HOLZ), 1, 1, "wand"); farn = (F.plant("ficus", M.HOLZ), 1, 1, "wand")
    stueck = [(M.seekiste(), 1, 1, "wand"), (M.vitrine("schiff"), 1, 1, "wand", hoch), (M.kofferstapel(), 1, 1, "wand"), (M.fass(2), 1, 1, "wand"), (M.vitrine("flasche"), 1, 1, "wand", hoch), (M.globus(), 1, 1, "wand"), (M.anker(), 1, 1, "wand"), (M.taurolle(), 1, 1, "wand")]
    stueck = stueck[st:] + stueck[:st]
    sofa = (lambda f: SOFA(f, FARBE[st]), 2, 1, "fenster", dict(ruecken=True, drehbar=True)); sessel = (SESSEL, 1, 1, "fenster", dict(ruecken=True)); V = gruppen(FARBE[st], "zeitung", "kerze", "schach", "tee")
    einrichten(h, R["diele"]["zellen"], [sofa, pflanze, stueck[0], stueck[1], (M.standuhr(), 1, 1, "wand", hoch), farn, sessel], 90 + st, breite=15, sitz=[V[st % 3]])
    einrichten(h, R["flur-nord"]["zellen"], [pflanze, stueck[2], sessel, stueck[3], farn, (G.roomitem("hkcart"), 1, 1, "wand")], 92 + st, breite=12)
    einrichten(h, R["flur-mitte"]["zellen"], [pflanze, stueck[4], sofa, farn, (M.servierwagen(), 1, 1, "wand")], 94 + st, breite=15)
    bistro = (M.bistro(), 1, 1, "fenster")
    einrichten(h, R["galerie"]["zellen"], [bistro, sofa, stueck[5], bistro, pflanze, (M.fernrohr(), 1, 1, "fenster"), sessel, sofa, bistro, stueck[6], (M.vitrine("schiff"), 1, 1, "wand"), farn, sessel, bistro, (M.buecherschrank(), 2, 1, "wand", hoch),
                                           (M.fernrohr(), 1, 1, "fenster"), stueck[7], pflanze, sofa, farn, sessel], 96 + st, breite=15, sitz=[V[(st + 1) % 3], V[(st + 2) % 3], V[st % 3]])
    einrichten(h, R["flur-sued"]["zellen"], [pflanze, stueck[7], sessel, farn, stueck[1]], 98 + st, breite=15)
    for key in ("diele", "flur-nord", "flur-mitte", "galerie", "flur-sued"): schmuck(h, R[key]["zellen"], 100 + st, FLURBILD, 0.75); laternen(h, R[key]["zellen"], 5.5)


def obergeschoss(stock):
    h = rohbau(stock)
    tuerschmuck(h); halle(h); etagenservice(h); treppenhaeuser(h); salon(h); waeschekammer(h); ecken(h); stuben(h)
    for z in h.bau.zimmer:
        if not z.get("eigen"): gastzimmer(h, z)
    if stock == 5: eigentuemersuite(h)
    flure(h); abschluss(h)
    return h


# ====================== Eigentümersuite (5. Stock, Hafenende): die Familie Rüther wohnt hier ======================
def eigentuemersuite(h):
    z = next(q for q in h.bau.zimmer if q.get("eigen")); R = h.bau.raeume
    s = lambda fn, x, y, w=1, hh=1, walk=False: S(h, fn, x, y, w, hh, walk)
    for key, stil, boden in (("bad", "hh-kachel", "bath"), ("diele", "hh-salon", "herring"), ("schlafraum", "hh-hafen", "hh-kajuete"), ("wohnraum", "hh-salon", "herring"), ("aufzug", "hh-salon", "hh-salon"), ("buero", "hh-hafen", "hh-laeufer")):
        for x, y in R["suite-" + key]["zellen"]:
            h.kind[y][x] = boden
            for b in (y - 1, y - 2):
                if h.kind[b][x] == "wall": h.wstyle[b][x] = stil
                else: break
    # Bad: Wanne am Fenster, Doppelwaschtisch, Dusche, WC
    s(M.waschtisch(), 4, 130, 2); s(M.dusche(), 6, 130); s(M.wanne(), 4, 133, 1, 2); s(G.roomitem("toilet"), 6, 134); s(M.waescheregal(), 5, 134)
    # Diele: Garderobe, Truhe
    s(M.garderobe(), 9, 130); s(M.seekiste(), 9, 133)
    # Schlafraum: Doppelbett, zwei Kojen, Schränke (sechs Schlafplätze)
    s(lambda r, x, y, w, hh: M.bett("n", M.ROT, M.GOLD, M.MAHAGONI)(r, x, y, w, hh), 12, 130, 2, 2); s(M.koje(M.MARINE, M.MAHAGONI), 15, 130, 1, 2); s(M.koje(M.GRUEN, M.MAHAGONI), 15, 133, 1, 2)
    s(mit(M.schrank(M.MAHAGONI), "safe"), 11, 134, 2); s(M.seekiste(), 11, 130)
    # Wohnraum: Kamin mit Sitzgruppe, Esstisch für acht, Bücher, Bar, Klavier, Schiffsmodell
    s(M.kamin(), 4, 136, 2); s(SOFA("e", M.ROT), 3, 138, 1, 2); s(SESSEL("w"), 6, 138); s(M.salontisch("schach"), 5, 139); s(SOFA("n", M.ROT), 5, 141, 2); s(M.buecherschrank(), 3, 136)
    s(M.rueckbuffet(), 11, 136, 3); s(M.globus(), 14, 136); s(F.table("rect", M.MAHAGONI, chairc=M.LEDER, guests=0), 10, 139, 3); s(G.stand("piano"), 13, 141, 2)
    s(M.vitrine("schiff"), 6, 136); s(F.plant("palm", M.MESSING), 14, 138); s(M.standuhr(), 7, 136)
    P(h, "minibar", 12.5, 137.5)
    F.rug(M.ROT, M.GOLD)(h, 4, 138, 3, 3); F.rug(M.MARINE, M.GOLD)(h, 9, 138, 5, 3); F.rug(M.MARINE, M.GOLD)(h, 12, 132, 3, 2)
    # Eigentümeraufzug: Vorraum mit eigener Kabine
    s(F.plant("palm", M.MESSING), 5, 143); s(M.vitrine("sextant"), 2, 143); s(M.garderobe(), 5, 146); s(SESSEL("n"), 3, 146)
    # Büro mit Blick auf den Hafen: Leitstand, Modell des Parks, Akten, Fernrohr am Fenster
    s(M.aktenschrank(), 7, 143, 2); s(M.buecherschrank(), 9, 143); s(M.leitpult(), 9, 145, 3); s(M.parkmodell(), 7, 146, 2, 2)
    s(M.fernrohr(), 13, 146); s(M.vitrine("schiff"), 14, 143); s(SESSEL("n"), 11, 147); s(M.seekiste(), 10, 147)
    for key in ("bad", "schlafraum", "wohnraum", "aufzug", "buero", "diele"):
        Z = R["suite-" + key]["zellen"]
        schmuck(h, Z, 7, [(M.schiffsbild(), True), (M.wandlaterne(), False)] if key != "buero" else [(M.seekarte(), True), (M.wandlaterne(), False)], 1.0, M.ROT); laternen(h, Z, 4.5, 90, 1.0)
    for x, y in ((7, 132), (10, 132), (4, 142), (11, 142)): blatt(h, x, y, False, M.MAHAGONI)
    for x in (8, 9): M.tuerblatt("v", M.MAHAGONI, False)(h, x, 135, 1, 1)
    tx, ty = z["tuer"]; blatt(h, tx, ty, farbe=M.MAHAGONI); P(h, "zimmertuer", tx + 0.5, ty + 0.5, z["nr"], 0)      # 0 = nicht offen: Hier wohnen die Eigentümer
    P(h, "aussicht", 13.5, 145.5); P(h, "fenster", 13.5, 144.5); P(h, "treff", 8.5, 138.5)
    h.labels += [[8.5, 137.6, "Eigentümersuite"], [10.5, 144.4, "Büro"]]


# ====================== Erdgeschoss ======================
def erdgeschoss():
    h = rohbau(0); R = h.bau.raeume; s = lambda fn, x, y, w=1, hh=1, walk=False: S(h, fn, x, y, w, hh, walk)
    hoch, dreh = dict(hoch=True), dict(drehbar=True)
    tuerschmuck(h); halle(h); etagenservice(h); treppenhaeuser(h); personaltrakt(h)

    for x, y in R["kontorhalle"]["zellen"]: h.kind[y][x] = "hh-kontor"
    for x, y in R["wandelgang"]["zellen"]: h.kind[y][x] = "hh-deck"
    teppich = lambda x, y, w, hh, c=M.MARINE: F.rug(c, M.GOLD)(h, x, y, w, hh)
    for u in ((38, 53, 3, 3), (35, 57, 3, 3, M.ROT), (31, 64, 3, 2, M.GRUEN), (30, 67, 3, 2), (33, 60, 3, 2, M.ROT), (20, 78, 3, 2)): teppich(*u)
    for x, y in R["rezeption"]["zellen"]:
        if x in (14, 15) and y >= 80: h.kind[y][x] = "hh-laeufer"                       # Läufer zum Wandelgang
    # ---- Kontor der Reederei: Kamin zwischen Schubladenschränken, Kartentisch, Stehpulte
    s(M.kamin(), 37, 50, 2); s(M.aktenschrank(), 35, 50, 2); s(M.aktenschrank(), 39, 50, 2)
    for x, y in ((31, 51), (34, 51), (40, 52)): s(M.stehpult(), x, y); P(h, "personal", x + 0.5, y - 0.5, "kontorist")
    s(M.kartentisch(), 36, 52, 3); s(M.vitrine("schiff"), 37, 45); s(M.standuhr(), 36, 43); s(M.globus(), 30, 52)
    # ---- Lobby: Sitzgruppen längs der Kanalseite, Weg an der Westseite
    for x, y, farbe, gedeck, eck in ((40, 53, M.MARINE, "zeitung", None), (37, 57, M.ROT, "tee", (38, 57)), (33, 64, M.GRUEN, "schach", (34, 64)), (32, 67, M.MARINE, "kerze", None)):
        s(SOFA("w", farbe), x, y, 1, 2); s(M.salontisch(gedeck), x - 1, y + 1); s(SESSEL("e"), x - 2, y + 1)
        if eck: s(F.plant("palm", M.MESSING), *eck)
    s(M.trolley(), 29, 60); s(M.kofferstapel(), 28, 62); s(M.fass(2), 27, 64); s(F.kiosk("brochure"), 30, 70); s(F.plant("palm", M.MESSING), 29, 72)
    # ---- Rezeption: Tresen mit Messinggitter, Schlüsselbrett, dahinter Durchgang ins Kontor
    s(M.tresen(sachen=("buch", "glocke", "schluessel", "kasse"), gitter=True, personal=3, rolle="rezeption", front=M.MAHAGONI), 18, 74, 5)
    s(M.tresen(sachen=("buch",), front=M.MAHAGONI), 23, 72, 1, 3)
    D(h, M.schluesselbrett(), 20, 71, 3)
    for x in (18.8, 20.5, 22.2): P(h, "schalter", x, 75.5, "check-in"); P(h, "schlange", x, 76.5)
    s(M.tau(), 17, 77, 2, 1, True); s(M.tau(), 20, 77, 2, 1, True)
    s(M.trolley(), 28, 73); s(F.plant("palm", M.MESSING), 26, 75)
    s(SOFA("w", M.MARINE), 22, 78, 1, 2); s(M.salontisch("zeitung"), 21, 79); s(SESSEL("e"), 20, 79)
    s(M.stehpult(), 16, 78); P(h, "personal", 16.5, 77.5, "concierge"); s(M.globus(), 15, 78)
    s(M.vitrine("schiff"), 20, 82); s(F.plant("palm", M.MESSING), 12, 85); s(F.plant("palm", M.MESSING), 18, 85); s(M.taurolle(), 17, 84); s(M.fass(2), 13, 83)
    for x in (14, 15): M.tuerblatt("v", M.MESSING, False)(h, x, 86, 1, 1)
    for key, bl in (("kontorhalle", [(M.seekarte(), True), (M.steuerrad(), False), (M.schiffsbild(), True)]), ("lobby", BILDER), ("rezeption", BILDER)):
        schmuck(h, R[key]["zellen"], 5, bl, 0.9); laternen(h, R[key]["zellen"], 5, 88, 0.9)
    P(h, "treff", 32.5, 60.5); P(h, "treff", 25.5, 73.5)
    wandelgang(h); personalgang(h)

    # ---- Toiletten, Gepäckraum, Büro der Rezeption
    for key in ("wc-damen", "wc-herren"):
        einrichten(h, R[key]["zellen"], [(G.roomitem("toilet"), 1, 1, "fern"), (G.roomitem("toilet"), 1, 1, "fern"), (M.waschtisch(), 2, 1, "wand"), (G.roomitem("toilet"), 1, 1, "fern")], 8)
        schmuck(h, R[key]["zellen"], 9, [(G.picture("mirror"), True)], 1.0); laternen(h, R[key]["zellen"], 5); blatt(h, *R[key]["tuer"])
    einrichten(h, R["gepaeckraum"]["zellen"], [(M.gepaeckregal(), 3, 1, "wand", hoch), (M.gepaeckregal(), 2, 1, "wand", hoch), (M.trolley(), 1, 1, "wand"), (M.kofferstapel(), 1, 1, "wand"), (M.gepaeckregal(), 2, 1, "wand", hoch), (M.kofferstapel(), 1, 1, "wand"), (F.cases(3), 1, 1, "wand"), (M.stehpult(), 1, 1, "tuer")], 12)
    P(h, "personal", 28.5, 57.5, "gepaeck")
    einrichten(h, R["kontor"]["zellen"], [(M.schreibtisch(), 2, 1, "wand"), (M.aktenschrank(), 3, 1, "wand", hoch), (M.schreibtisch(M.ROT), 2, 1, "wand"), (G.roomitem("safe"), 1, 1, "wand", hoch), (M.buecherschrank(), 2, 1, "wand", hoch), (F.plant("ficus", M.HOLZ), 1, 1, "wand"), (M.garderobe(), 1, 1, "wand")], 13)
    P(h, "personal", 21.5, 66.5, "rezeption")
    for key in ("gepaeckraum", "kontor"): schmuck(h, R[key]["zellen"], 14, DIENST if key == "gepaeckraum" else BILDER, 0.8); laternen(h, R[key]["zellen"], 5); blatt(h, *R[key]["tuer"], farbe=M.MAHAGONI)
    terrasse(h); hotelbar(h); abschluss(h)
    h.labels += [[37, 48.6, "Kontor der Reederei"], [30, 65, "Lobby"], [20.5, 73, "Rezeption"], [13, 95, "Wandelgang"], [11.5, 133.6, "Hotelbar"], [14, 123, "Abholung"], [10.5, 144.4, "Terrasse"]]
    return h


def personaltrakt(h):
    R = h.bau.raeume; hoch = dict(hoch=True)
    tisch = lambda w=2, lampe=M.GRUEN: (M.schreibtisch(lampe), w, 1, "wand")
    teile = {
        "waeschelager": [(M.waescheregal(), 3, 1, "wand", hoch), (M.waescheregal(), 2, 1, "wand", hoch), (G.roomitem("mangle"), 2, 1, "wand"), (G.roomitem("linen"), 1, 1, "wand"), (G.roomitem("linen"), 1, 1, "wand"), (M.waescheregal(), 1, 1, "wand", hoch), (G.roomitem("linen"), 1, 1, "wand")],
        "personalraum": [(M.tafeltisch(), 3, 1, "mitte"), (G.kitchen("sink"), 1, 1, "wand", hoch), (G.kitchen("fridge"), 1, 1, "wand", hoch), (lambda f: SOFA(f, M.GRUEN), 2, 1, "wand", dict(ruecken=True, drehbar=True)), (F.kiosk("water"), 1, 1, "wand"), (F.plant("ficus", M.HOLZ), 1, 1, "wand")],
        "umkleide": [(M.spinde(), 2, 1, "wand", hoch), (M.spinde(), 2, 1, "wand", hoch), (G.bench(M.HOLZ_H), 2, 1, "mitte"), (M.dusche(), 1, 1, "wand"), (M.dusche(), 1, 1, "wand"), (M.waschtisch(), 1, 1, "wand")],
        "hausdame": [tisch(), (M.aktenschrank(), 1, 1, "wand", hoch), (M.waescheregal(), 1, 1, "wand", hoch), (SESSEL, 1, 1, "wand", dict(ruecken=True)), (F.plant("flowers", M.HOLZ), 1, 1, "wand")],
        "lager": [(G.roomitem("crates"), 1, 1, "wand"), (M.fass(2), 1, 1, "wand"), (G.roomitem("crates"), 1, 1, "wand"), (G.roomitem("hkcart"), 1, 1, "wand"), (M.waescheregal(), 2, 1, "wand", hoch), (M.kofferstapel(), 1, 1, "wand"), (M.fass(1), 1, 1, "wand"), (G.roomitem("crates"), 1, 1, "wand")],
        "fundbuero": [(M.gepaeckregal(), 2, 1, "wand", hoch), (M.gepaeckregal(), 1, 1, "wand", hoch), (M.stehpult(), 1, 1, "tuer"), (M.garderobe(), 1, 1, "wand"), (M.seekiste(), 1, 1, "wand"), (F.cases(3), 1, 1, "wand")],
        "direktion": [tisch(2), (M.buecherschrank(), 2, 1, "wand", hoch), (M.globus(), 1, 1, "wand"), (M.vitrine("schiff"), 1, 1, "wand", hoch), (SESSEL, 1, 1, "wand", dict(ruecken=True)), (G.roomitem("safe"), 1, 1, "wand", hoch), (M.aktenschrank(), 1, 1, "wand", hoch)],
        "schreibstube": [tisch(1), tisch(1, M.ROT), (M.aktenschrank(), 1, 1, "wand", hoch), (M.stehpult(), 1, 1, "wand"), (M.aktenschrank(), 1, 1, "wand", hoch)],
        "haustechnik": [(M.waermetauscher(), 2, 1, "wand", hoch), (M.schaltschrank(), 1, 1, "wand", hoch), (M.schaltschrank(), 1, 1, "wand", hoch), (M.fass(1), 1, 1, "wand"), (M.waermetauscher(), 1, 1, "wand", hoch)],
        "nachtportier": [(M.schrank(), 1, 1, "wand", hoch), (M.ofen(), 1, 1, "wand", hoch), tisch(1), (SESSEL, 1, 1, "wand", dict(ruecken=True))],
        "trockenraum": [(M.ofen(), 1, 1, "wand", hoch), (M.waescheregal(), 1, 1, "wand", hoch), (G.roomitem("linen"), 1, 1, "wand"), (G.roomitem("linen"), 1, 1, "wand")],
        "hausmeister": [(M.werkbank(), 2, 1, "wand", hoch), (M.garnhaspel(), 1, 1, "wand"), (M.taurolle(), 1, 1, "wand"), (G.roomitem("crates"), 1, 1, "wand"), (M.ofen(), 1, 1, "wand", hoch), (M.fass(1), 1, 1, "wand")]}
    rolle = {"waeschelager": "waesche", "personalraum": "pause", "umkleide": "umkleide", "hausdame": "hausdame", "lager": "lager", "fundbuero": "fundbuero", "direktion": "direktion", "schreibstube": "buchhaltung", "haustechnik": "technik", "nachtportier": "nachtportier", "hausmeister": "hausmeister", "trockenraum": "waesche"}
    for key in ("direktion", "schreibstube", "hausdame", "nachtportier"):
        for x, y in R[key]["zellen"]: h.kind[y][x] = "hh-kajuete"
    for x, y in R["personalraum"]["zellen"]: h.kind[y][x] = "terra"
    for i, (key, liste) in enumerate(teile.items()):
        r = R[key]
        if key == "nachtportier":
            e = Einrichter(h, r["zellen"], r["eingang"], 5, r["tuer"]); e.stelle(lambda k, p: M.bett(k, M.GRUEN, stelle=p), 1, 2, "bett", kopf=True, pflicht=True, drehbar=True); e.fertig()
        e = einrichten(h, r["zellen"], liste, 110 + i, [r["eingang"]])
        c = min(e.frei - {r["eingang"]} or e.frei, key=lambda c: -e.dist.get(c, 0)); P(h, "personal", c[0] + 0.5, c[1] + 0.5, rolle[key])
        schmuck(h, r["zellen"], 120 + i, BILDER if key in ("direktion", "hausdame") else DIENST, 0.6); laternen(h, r["zellen"], 5, breit=4 if key == "trockenraum" else 6); blatt(h, *r["tuer"], farbe=M.PATINA)
    Z = R["personalflur"]["zellen"]
    einrichten(h, Z, [(G.roomitem("linen"), 1, 1, "wand"), (M.servierwagen(), 1, 1, "wand"), (G.roomitem("hkcart"), 1, 1, "wand"), (G.roomitem("crates"), 1, 1, "wand"), (M.trolley(), 1, 1, "wand")], 130, breite=12)
    schmuck(h, Z, 131, DIENST, 0.7); laternen(h, Z, 5)
    kulisse(h, *R["personalflur"]["tuer"]); blatt(h, 54, 32, False, M.PATINA)


def wandelgang(h):
    """Wandelgang der Gäste von der Lobby zur Hotelbar, gebaut wie das Promenadendeck eines Dampfers: Planken, an der Kanalseite Fenster an Fenster"""
    Z = h.bau.raeume["wandelgang"]["zellen"]; sitz = (SESSEL, 1, 1, "fenster", dict(ruecken=True)); sofa = (lambda f: SOFA(f, M.MARINE), 2, 1, "fenster", dict(ruecken=True, drehbar=True))
    einrichten(h, Z, [sofa, (M.vitrine("schiff"), 1, 1, "wand"), (M.fernrohr(), 1, 1, "fenster"), sitz, (F.plant("palm", M.HOLZ), 1, 1, "wand"), sofa, (M.vitrine("sextant"), 1, 1, "wand"), sitz, (M.anker(), 1, 1, "wand"), (M.fernrohr(), 1, 1, "fenster"),
                      (F.plant("ficus", M.HOLZ), 1, 1, "wand"), sitz, (M.vitrine("flasche"), 1, 1, "wand"), (M.taurolle(), 1, 1, "wand")], 140, breite=13)
    for x, y in sorted(Z):
        if h.kind[y][x + 1] == "wall" and draussen(h, x + 2, y) and not h.facerow(x + 1, y): D(h, M.fenster_oben("v"), x + 1, y)
    schmuck(h, Z, 141, [(M.schiffsbild(), True), (M.rettungsring(), False), (M.wandlaterne(), False), (M.seekarte(), True), (M.steuerrad(), False)], 0.95); laternen(h, Z, 5, 80, 0.8, breit=5)
    P(h, "treff", 12.5, 92.5); P(h, "aussicht", 10.5, 109.5)


def personalgang(h):
    """Personalgang an der Hofseite: von der Kulissentür der Treppenhalle durch Gepäckraum und Kontor bis in die Küche der Hotelbar, ohne einen Gästebereich"""
    R = h.bau.raeume; Z = set().union(*(R[k]["zellen"] for k in R if k.startswith("personalgang")))
    schmuck(h, Z, 150, DIENST, 0.6); laternen(h, Z, 6, 76, 0.8, breit=3)
    kulisse(h, *PL.KULISSE_WEST)
    for x, y in ((28, 53), (24, 61), (17, 71), (9, 99), (8, 104), (6, 120)): blatt(h, x, y, False, M.PATINA)
    blatt(h, 19, 71, False, M.MAHAGONI)


def terrasse(h):
    """Terrasse am Hafenende, unter den Suiten: Schiffsdeck, Glasfront der Bar im Rücken, Geländer mit Blumenkästen überm Wasser, Tische für zwei, Fernrohre"""
    Z = h.bau.raeume["terrasse"]["zellen"]; s = lambda fn, x, y, w=1, hh=1, walk=False: S(h, fn, x, y, w, hh, walk)
    rand = {}
    for x, y in sorted(Z):                               # Außenkante: Geländer statt Mauer
        for a, b, da, db, seite in ((x + 1, y, 1, 0, "e"), (x, y + 1, 0, 1, "s")):
            if h.kind[b][a] == "wall" and h.g[b][a] == "#" and any(draussen(h, a + da * k, b + db * k) for k in (1, 2)): rand.setdefault((a, b), seite)
    for (a, b), seite in (*rand.items(), ((14, 148), "ecke"), ((13, 149), ""), ((14, 149), "")): h.wstyle[b][a] = "hh-reling"; D(h, M.gelaender(seite), a, b)
    h.wstyle[141][7] = "hh-salon"                       # gehört zur Bar, nicht zur Glasfront darunter
    for x in (7, 8, 9, 12, 13, 14): D(h, M.glasfront(), x, 142)
    for x in (10, 11): M.tuerblatt("v", M.MESSING, False)(h, x, 142, 1, 1)
    for x, y in ((7, 144), (9, 144), (11, 144), (13, 144), (7, 146), (11, 146), (13, 146), (14, 143), (7, 147)): s(M.bistro(), x, y)
    s(SOFA("n", M.MARINE), 11, 147, 2); s(M.fernrohr(), 13, 147)
    for (a, b), seite in rand.items():
        if (a + b) % 3 == 0: D(h, M.blumenkasten("v" if seite == "e" else "h"), a, b)
    for x, y in ((8, 143), (12, 143), (10, 146)): laterne(h, x, y, 84, 0.9)
    P(h, "aussicht", 13.5, 145.5); P(h, "aussicht", 9.5, 146.5); P(h, "treff", 10.5, 143.5)


def hotelbar(h):
    """Küche mit Warenaufzug, Spülküche, Kühlzelle und Müllschleuse; Abholfenster; Bar mit Panoramafenster zur Abendshow; drei Séparées; Privatdiele"""
    R = h.bau.raeume; s = lambda fn, x, y, w=1, hh=1, walk=False: S(h, fn, x, y, w, hh, walk)
    # Küche und Nebenräume
    s(M.muellschleuse(), 8, 114); s(G.roomitem("bin"), 9, 115)
    s(G.kitchen("sink"), 8, 117); s(G.kitchen("sink"), 9, 117); s(G.kitchen("steel"), 8, 119); s(M.servierwagen(), 9, 119)
    s(G.kitchen("fridge"), 10, 121); s(G.roomitem("crates"), 9, 121)
    s(M.warenaufzug(), 5, 121); s(G.kitchen("fridge"), 7, 121); s(G.kitchen("steel"), 5, 122); s(G.kitchen("steel"), 5, 123); s(G.kitchen("steel"), 6, 125, 3); s(G.kitchen("stove"), 5, 127, 3); s(G.kitchen("steel"), 9, 127, 2)
    G.hood(h, 5, 127, 7, 127, (176, 182, 190))
    s(M.abholfenster("e"), 11, 125)
    for x, y, rolle in ((7.5, 126.5, "koch"), (6.5, 124.5, "koch"), (8.5, 118.5, "spuelkueche"), (8.5, 129.5, "kellner")): P(h, "personal", x, y, rolle)
    P(h, "kuechentuer", 8.5, 129.5)
    for x, y in ((7, 115), (7, 118), (9, 123), (8, 128)): blatt(h, x, y, False, M.PATINA)
    for key in ("muellschleuse", "spuelkueche", "kuehlzelle", "kueche"): laternen(h, R[key]["zellen"], 4, 80, 0.8, breit=4)
    # Vorraum mit Abholfenster
    F.rug(M.MARINE, M.GOLD)(h, 12, 122, 2, 5)
    s(F.plant("palm", M.MESSING), 14, 122); s(M.garderobe(), 15, 125); s(SOFA("w", M.ROT), 16, 127, 1, 2)
    for y in (126.5, 127.5): P(h, "schlange", 12.5, y)
    # Bar: Rückbuffet, Tresen mit Hockern, Tische, Klavier, Bord mit Hockern am Panoramafenster
    s(M.rueckbuffet(), 9, 129, 4)
    s(M.tresen(front=M.MAHAGONI, sachen=("zapfhahn", "glaeser", "austern", "kaviar", "flaschen", "burger"), hocker="s", personal=2, rolle="barkeeper"), 9, 131, 5)
    s(M.tresen(front=M.MAHAGONI, sachen=("flaschen", "glaeser")), 13, 129, 1, 2)
    s(M.tresen(front=M.MAHAGONI, sachen=("austern", "glaeser", "burger"), hocker="w"), 15, 133, 1, 3)
    for x, y in ((10, 134), (13, 137), (9, 137), (11, 139)): s(F.table("round", M.MAHAGONI, chairc=M.LEDER, guests=0, seats=4, sets=False), x, y)
    s(M.bistro(M.MESSING_D), 14, 139); s(G.stand("piano"), 13, 141, 2); s(F.plant("palm", M.MESSING), 8, 141)
    for y in range(129, 142): D(h, M.panorama(), 16 if y < 136 else 15, y)
    P(h, "buehne", 12.5, 141.5, "klavier"); P(h, "aussicht", 15.5, 131.5); P(h, "aussicht", 14.5, 137.5); P(h, "fenster", 10.5, 141.5)
    # Séparées: nur auf Einladung, hinter Samtvorhängen
    A, B, C = M.MARINE, M.GRUEN, M.ROT
    for fn, x, y, w, hh in ((SOFA("s", A), 4, 130, 2, 1), (M.salontisch("austern"), 4, 131, 1, 1), (SESSEL("s"), 6, 130, 1, 1), (SESSEL("n"), 4, 132, 1, 1),
                            (SOFA("s", B), 4, 134, 2, 1), (M.salontisch("austern"), 4, 135, 1, 1), (SOFA("n", B), 4, 136, 2, 1),
                            (SOFA("s", C), 4, 138, 2, 1), (SOFA("e", C), 3, 139, 1, 2), (M.salontisch("austern"), 4, 139, 1, 1), (SESSEL("n"), 5, 140, 1, 1), (M.garderobe(), 6, 138, 1, 1), (F.plant("ficus", M.MESSING), 3, 138, 1, 1)): s(fn, x, y, w, hh)
    for i in (1, 2, 3):
        x, y = R[f"separee-{i}"]["tuer"]; blatt(h, x, y, vorhang=True); P(h, "kordel", x + 1.5, y + 0.5); P(h, "personal", x - 0.5, y + 0.5, "butler")
    kulisse(h, 3, 142)
    # Privatdiele der Eigentümer: Aufzug in die Suite, eigene Haustür zum Hof
    s(M.vitrine("schiff"), 2, 143); s(M.garderobe(), 4, 143); s(M.standuhr(), 5, 143); s(SOFA("n", M.ROT), 4, 146, 2); s(M.salontisch("zeitung"), 5, 145)
    F.rug(M.MARINE, M.GOLD)(h, 3, 144, 2, 2)
    P(h, "treff", 3.5, 145.5)
    for key in ("abholfenster", "hotelbar", "separee-1", "separee-2", "separee-3", "privatdiele"):
        schmuck(h, R[key]["zellen"], 21, BILDER, 0.9, M.ROT); laternen(h, R[key]["zellen"], 4.5 if key != "hotelbar" else 4, 84, 0.9, breit=4)


# ====================== Abschluss: Kanal, Bereiche ======================
def abschluss(h):
    """Umgebung des Hauses aus dem Raster der Außenkarte (Kanal, Boote, Dächer, Hecken), Prüfung des Zusammenhangs, Bereiche fürs Ortsverzeichnis"""
    G_ = PL.geo(); q = [(x, y) for y in range(h.h) for x in range(h.w) if h.kind[y][x] != "void"]; dist = {c: 0 for c in q}
    for c in q:
        if dist[c] >= 8: continue
        for dx, dy in NB4:
            n = (c[0] + dx, c[1] + dy)
            if n not in dist and 0 <= n[0] < h.w and 0 <= n[1] < h.h: dist[n] = dist[c] + 1; q.append(n)
    zeichen = {c: G_.raster[c[1] + G_.y0][c[0] + G_.x0] for c, n in dist.items() if n}
    h.kanal = {c: dist[c] for c, z in zeichen.items() if z == "W" and c[0] < 60}
    for c in [c for c, z in zeichen.items() if z == "T" and dist[c] <= 3]:               # schmale Grünstreifen zwischen Hauswand und Wasser: Der Kanal reicht bis ans Haus
        if sum((c[0] + a, c[1] + b) in h.kanal for a in range(-2, 3) for b in range(-2, 3)) >= 6: h.kanal[c] = dist[c]
    h.umgebung = {c: (z, dist[c]) for c, z in zeichen.items() if c not in h.kanal and dist[c] <= 5}
    h.boote = [(17.5, 104, "lastkahn"), (19.5, 91, "ruder"), (17.5, 111.5, "ruder"), (18.5, 119, "ruder"), (25.5, 80, "ruder"), (17.5, 97, "ruder"), (17.6, 146.8, "ruder")]
    h.stege = [PL.STEG]                                  # gemalter Weg vom Haupteingang bis zum Türfeld der JSON
    frei = {(x, y) for y in range(h.h) for x in range(h.w) if h.g[y][x] not in "#H"}
    teile = []
    while frei:
        q = [frei.pop()]
        for c in q:
            for dx, dy in NB4:
                n = (c[0] + dx, c[1] + dy)
                if n in frei: frei.remove(n); q.append(n)
        teile.append(sorted(q))
    assert len(teile) == 1, f"{h.name}: Die begehbare Fläche zerfällt: {[(len(t), t[:4]) for t in sorted(teile, key=len)]}"
    zonen(h); pruefe(h)


def pruefe(h):
    """Was auf dem fertigen Bild falsch aussähe: hohe Möbel, Laternen oder Netze vor einem anderen Möbel, ein Fenster mit falschem Blick, Mauerwerk ohne Raum"""
    voll = lambda x, y: h.g[y][x] == "H"; fehler = []
    name = lambda g: f"{g[0].__qualname__.split('.')[0]} {g[1]}/{g[2]}"
    for i, a in enumerate(h.gestellt):
        fehler += [f"{name(a)} und {name(b)} überdecken sich um {stoesst(a, b)} Pixel" for b in h.gestellt[:i] if stoesst(a, b)]
    fehler += [f"Laterne über einem Möbel bei {x}/{y}" for x, y in h.haengt if not haengt_frei(h, x, y)]
    for x0, y0, x1, y1 in h.netze:
        fehler += [f"Netz vor dem Möbel auf {x}/{y}" for y in range(int(y0 - 0.6), math.ceil(y1 - 0.6)) for x in range(int(x0 - (y1 - y0) / 4), math.ceil(x1)) if voll(x, y)]
    schacht = lambda x, y: (49 <= x <= 53 and 22 <= y <= 24) or (43 <= x <= 51 and 36 <= y <= 40)               # hinter den Aufzugtüren; Lauf der Haupttreppe
    fehler += [f"Mauerwerk ohne Raum bei {x}/{y}" for x, y in PL.bloecke(h.bau) if not schacht(x, y)]
    fehler += [f"Wand fehlt zwischen {a} und {b} bei {c}" for a, b, c, _ in PL.naehte(h.bau)]
    assert not fehler, f"{h.name}: " + "; ".join(fehler)


def build():
    return {kennung(0): erdgeschoss, **{kennung(n): (lambda n=n: obergeschoss(n)) for n in range(1, 6)}}


WELT = {kennung(n): dict(name="Hafenhotel" if n == 0 else f"Hafenhotel · {stockname(n)}", massstab=PL.FELD, tuer=dict(karte="park", at=PL.geo().tuer_aussen)) for n in range(6)}
ART = {kennung(n): ("hotel", ["hotel", "hafenstadt"] + (["lobby", "rezeption"] if n == 0 else ["zimmer"])) for n in range(6)}


if __name__ == "__main__":
    import sprites
    from PIL import Image
    sprites.PEOPLE = False
    st, ziel = int(sys.argv[1]), sys.argv[2]
    h = build()[kennung(st)](); base, top = h.render(); im = Image.alpha_composite(base, top).convert("RGB")
    if len(sys.argv) > 6: x0, y0, x1, y1 = (int(v) * T for v in sys.argv[3:7]); im = im.crop((x0, y0, x1, y1))
    im.save(ziel); print(ziel, im.size)
