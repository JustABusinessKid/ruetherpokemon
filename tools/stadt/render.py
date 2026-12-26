"""Stadtkarte zusammensetzen (Ibiza-Stadt): window(px0, py0, w, h) -> (base, top) wie tools/ibiza/render.py.
Reihenfolge: Boeden je Klasse mit Hoehen und Wasser (k_boden) · Bewuchs auf Hang, Gruen, Fels, Hof (k_gruen) · Stege und Boote (k_hafen) ·
Festung: Stadtmauer, Stuetzmauern, Tore, Wachttuermchen, Denkmaeler, Kanonen (k_mauern) · Haeuser aus OSM (k_haeuser) · Fronten der Parzellen ·
Terrassen, Staende, Baenke · Regeln fuer Stadtmoebel · zuletzt die Viertel-Dateien v_<viertel>.py (STIL, FRONTEN, DINGE, BOOTE, ZEICHNE, LICHT, WEG).
Anleitung fuer die Viertel: tools/stadt/NOTES.md. Alles haengt nur an Weltkoordinaten und festen Startwerten: gleicher Aufruf, gleiches Bild,
Fenster schliessen nahtlos an (gerechnet wird mit RAND Pixeln Rand, der Rand wird abgeschnitten)."""
import functools, hashlib, importlib, json, math, pathlib, sys, tempfile, zlib
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER))
import frame as F, scene as S, viertel as V, plan, game          # zuerst: die k_*-Module haengen tools/ibiza in den Suchpfad (dort heissen Module gleich)
import k_boden as KB, k_haeuser as KH, k_mauern as KM, k_hafen as KF, k_gruen as KG
sys.path[:] = [str(HIER)] + [p for p in sys.path if p != str(HIER)]

TP = F.TP
RAND = 192                 # Pixel Rand je Fenster (Schatten, Kronen, Masten ragen so weit)
BODENRAND = 64             # so viel Rand braucht der Boden fuer nahtlose Uebergaenge
SEED = 26
HM = KM.HM                 # Pixel je Hoehenmeter in der Ansicht (Mauern)
BAUSTEINE = {"gruen": KG, "hafen": KF, "mauern": KM, "boden": KB, "haeuser": KH}
GEH = tuple(S.BEGEHBAR)

# ---------------------------------------------------------------- Vorgaben (die Viertel-Dateien ueberschreiben sie in STIL)
VORGABE = {
    "hafen": dict(geschosse=(3, 4), stile=("weiss", "weiss", "ocker", "sand", "lachs", "himmel")),
    "marina": dict(geschosse=(2, 4), stile=("weiss", "weiss", "kalk", "ocker", "sand", "lachs")),
    "penya": dict(geschosse=(1, 3), stile=("kalk", "kalk", "weiss", "blausockel", "weiss")),
    "west": dict(geschosse=(3, 5), stile=("ocker", "sand", "weiss", "lachs", "weiss"), breite=(112, 208)),
    "tor": dict(geschosse=(2, 3), stile=("weiss", "kalk", "weiss", "ocker", "stein")),
    "oben": dict(geschosse=(2, 3), stile=("weiss", "stein", "kalk", "sand")),
    "mauer": dict(geschosse=(1, 3), stile=("weiss", "kalk", "sand")),
}
ALLGEMEIN = dict(dach=None, reihe=240, breite=(80, 144), boden={}, flaechen=[], haus={}, mauer={}, tor={}, steg={},
                 bewuchs={"hang": "hang", "gruen": "garten", "fels": "fels", "hof": ("beet", 0.35)})
BESONDERS = {173542977: dict(bau="kathedrale"), 374849949: dict(bau="markthalle"), 322866354: dict(bau="kirche"), 1549870924: dict(bau="faehrterminal")}
FRONT_ART = {"dach": "cocktail", "wein": "bodega", "fels": "cocktail", "strand": "cocktail"}          # Arten des Plans, die k_haeuser nicht kennt
TISCH = {"fisch": "holz", "paella": "decke", "tapas": "fass", "pizza": "plastik", "eis": "metall", "bäckerei": "metall", "saft": "plastik", "imbiss": "plastik", "fein": "decke",
         "bodega": "fass", "cocktail": "lounge", "pub": "steh", "live": "holz", "tanz": "steh", "dach": "lounge", "wein": "fass", "fels": "korb"}
STAND = ("schmuck", "leder", "bilder", "hut", "raeucher", "batik", "obst", "blumen", "los")
LICHTFARBE = {"warm": (255, 210, 122), "kalt": (214, 232, 255), "gelb": (255, 226, 90), "rot": (255, 84, 72), "gruen": (96, 230, 130), "blau": (96, 160, 255), "pink": (255, 95, 162),
              "tuerkis": (80, 224, 214), "orange": (255, 150, 60), "lila": (176, 120, 255), "weiss": (255, 248, 230)}
KOORD_OPT = ("nach", "ecken", "punkte", "linie", "polygon", "plaetze")       # Angaben, die Feldkoordinaten tragen und in Bildpixel umgerechnet werden


def _h(*a):
    return zlib.crc32(repr(a).encode())


# ---------------------------------------------------------------- Daten des Plans (einmal gerechnet, im Temp-Ordner gemerkt)
def _stand():
    h = hashlib.sha256(S._stand().encode())
    for f in ("game.py", "orte.py"): h.update((HIER / f).read_bytes())
    return h.hexdigest()[:16]


@functools.lru_cache(None)
def daten():
    """Feldraster und Orte wie im Spiel: kl (Bodenklasse je Feld), geh (begehbar je Feld, bool), orte ('stadt.<id>' -> rect, kind, tags, spots),
    parz ({id: dict(kind, art, viertel, seite, tx, ty, dx, dy)}), doors, start."""
    f = pathlib.Path(tempfile.gettempdir()) / f"stadt-{_stand()}-daten"
    try:
        kl = np.load(str(f) + ".npy"); J = json.loads(pathlib.Path(str(f) + ".json").read_text(encoding="utf-8"))
    except Exception:
        K = game.karte(); kl = K["raster"]["kl"]
        parz = {}
        for o in plan.ORTE:
            if not o.get("front") or o["kind"] not in ("laden", "lokal", "stadtbar"): continue
            sp = o["_spots"]; t = sp["tuer"][0]; p = sp["personal"][0]
            parz[o["id"]] = dict(kind=o["kind"], art=o.get("art"), viertel=o["_viertel"], tx=int(t[0]), ty=int(t[1]), dx=int(round((p[0] - t[0]) / 0.55)), dy=int(round((p[1] - t[1]) / 0.55)))
        J = dict(orte=K["orte"], doors=K["doors"], start=K["start"], rows=["".join(r) for r in K["rows"]], parz=parz)
        try:
            np.save(str(f) + ".npy", kl); pathlib.Path(str(f) + ".json").write_text(json.dumps(J, ensure_ascii=False), encoding="utf-8")
        except Exception: pass
    geh = np.array([[c not in "#WT" for c in r] for r in J["rows"]], bool)
    return dict(kl=kl, geh=geh, orte=J["orte"], parz=J["parz"], doors=J["doors"], start=J["start"], rows=J["rows"])


@S.platte
def _tiefe():
    """Abstand zum Ufer je Rasterzelle des Wassers (Zellen); Schwimmstege zaehlen als Wasser"""
    G = S.ground()
    return ndi.distance_transform_edt((G == S.WASSER) | (G == S.STEG)).astype(np.float32)


# ---------------------------------------------------------------- Viertel-Dateien
@functools.lru_cache(None)
def viertel_datei(name):
    try: return importlib.import_module("v_" + name)
    except ModuleNotFoundError as e:
        if e.name != "v_" + name: raise
        return None


def aus(name, was, leer):
    m = viertel_datei(name)
    v = getattr(m, was, None) if m else None
    return leer if v is None else v


@functools.lru_cache(None)
def stil(name):
    """Vorgaben eines Viertels: ALLGEMEIN, darueber VORGABE, darueber STIL der Viertel-Datei"""
    s = {k: (dict(v) if isinstance(v, dict) else v) for k, v in ALLGEMEIN.items()}
    for q in (VORGABE[name], aus(name, "STIL", {})):
        for k, v in q.items():
            if isinstance(v, dict) and isinstance(s.get(k), dict): s[k] = {**s[k], **v}
            else: s[k] = v
    return s


@functools.lru_cache(None)
def _alle(was):
    """Eintraege {…} aller Viertel zusammen (haus, mauer, tor, steg, FRONTEN, BOOTE): spaeter genannte Viertel gewinnen"""
    out = {}
    for n in V.NAMEN:
        out.update(aus(n, was, {}) if was.isupper() else stil(n).get(was, {}))
    return out


def _weg(name, regel, fx, fy):
    """Entfaellt eine Regel an dieser Stelle? WEG = ['laterne', ('baum', x, y), ('poller', x0, y0, x1, y1), …] der Viertel-Datei"""
    for e in aus(name, "WEG", ()):
        if e == regel: return True
        if isinstance(e, (tuple, list)) and e[0] == regel:
            if len(e) == 3 and abs(e[1] - fx) <= 1.01 and abs(e[2] - fy) <= 1.01: return True
            if len(e) == 5 and e[1] <= fx <= e[3] and e[2] <= fy <= e[4]: return True
    return False


# ---------------------------------------------------------------- Haeuser
def _poly_px(m):
    return [((x - F.X0) * F.PPM, (y - F.Y0) * F.PPM) for x, y in m]


def _gestutzt(h, felder):
    """Grundriss ohne die Felder, die das Feldraster aufgeweitet hat (dort ist begehbar, wo in OSM ein Haus steht)"""
    k = round(F.RES * S.GP); m = h["m"]
    x0 = int(math.floor((min(p[0] for p in m) - F.X0) * S.GP)) - 1; y0 = int(math.floor((min(p[1] for p in m) - F.Y0) * S.GP)) - 1
    x1 = int(math.ceil((max(p[0] for p in m) - F.X0) * S.GP)) + 1; y1 = int(math.ceil((max(p[1] for p in m) - F.Y0) * S.GP)) + 1
    from PIL import ImageDraw
    im = Image.new("1", (x1 - x0, y1 - y0), 0); ImageDraw.Draw(im).polygon([((x - F.X0) * S.GP - x0, (y - F.Y0) * S.GP - y0) for x, y in m], fill=1)
    mk = np.asarray(im).copy()
    for tx, ty in felder: mk[max(0, ty * k - y0):max(0, (ty + 1) * k - y0), max(0, tx * k - x0):max(0, (tx + 1) * k - x0)] = False
    lab, n = ndi.label(mk)
    if n == 0: return None
    gr = max(range(1, n + 1), key=lambda i: int((lab == i).sum()))
    if (lab == gr).sum() < 10 * S.GP * S.GP: return None
    um = S._dp(S._umriss(lab == gr, x0, y0), 0.35)
    return um + [um[0]] if len(um) >= 3 else None


@functools.lru_cache(None)
def _haus_index():
    roh = S.haeuser_roh(); nach = {}
    for h in S.haeuser(): nach.setdefault(h["osm"], []).append(h)
    return roh, nach


def haus_bei(fx, fy):
    """Haus (Eintrag aus S.haeuser()) an einer Stelle in Feldern, sonst None"""
    x, y = F.t2m(fx, fy); nr = int(S.at(S.haus_nr(), x, y))
    if not nr: return None
    roh, nach = _haus_index(); kand = nach.get(roh[nr - 1]["id"], [])
    return min(kand, key=lambda h: (h["mitte"][0] - x) ** 2 + (h["mitte"][1] - y) ** 2) if kand else None


@functools.lru_cache(None)
def hausliste():
    """Alle Haeuser der Karte als Eintraege fuer k_haeuser, in Weltpixeln: [dict(id, viertel, box, eintraege=[…], bau, kiste, opt)]"""
    D = daten(); geh = D["geh"]; roh_kl = S.feldklasse_roh(); Hf = S.hoehe_feld()
    weit = {(int(x), int(y)) for y, x in zip(*np.nonzero(geh & (roh_kl == S.GEBAEUDE)))} - {tuple(v) for v in D["doors"].values()}
    gy, gx = np.gradient(Hf); steil = np.hypot(gx, gy) / F.RES
    extra = _alle("haus"); out = []
    for h in S.haeuser():
        vi = h["viertel"]; st = stil(vi)
        o = {**BESONDERS.get(h["osm"], {}), **extra.get(h["osm"], {}), **extra.get(h["id"], {})}
        if o.get("bau") == "weg": continue
        m = h["m"]
        tf = [F.m2t(*p) for p in m]
        nah = [q for q in weit if min(t[0] for t in tf) - 1 <= q[0] <= max(t[0] for t in tf) and min(t[1] for t in tf) - 1 <= q[1] <= max(t[1] for t in tf)]
        if nah:
            m = _gestutzt(h, nah)
            if m is None: continue
        poly = [(round(x, 1), round(y, 1)) for x, y in _poly_px(m)][:-1]
        seed = o.get("seed", _h(h["id"]) % 9973)
        lo, hi = o.get("geschosse", st["geschosse"]) if isinstance(o.get("geschosse", st["geschosse"]), (tuple, list)) else (o["geschosse"],) * 2
        n = lo + (_h(h["id"], "n") % (hi - lo + 1))
        if "geschosse" not in o and h["flaeche"] < 40: n = max(lo, n - 1)
        stile = st["stile"]
        tx, ty = (int(v) for v in F.m2t(*h["mitte"]))
        sockel = o.get("sockel", 8 if steil[min(F.HT - 1, max(0, ty)), min(F.WT - 1, max(0, tx))] > 0.28 else 0)
        gemein = dict(dach=o.get("dach", st["dach"]), sockel=sockel)
        if "dachzeug" in o: gemein["dachzeug"] = o["dachzeug"]
        rh = o.get("reihe", None)
        if rh is None: rh = bool(st["reihe"]) and h["flaeche"] >= st["reihe"] and not h["name"] and not o.get("bau") and "stil" not in o
        if rh:
            r = rh if isinstance(rh, dict) else {}
            ein = KH.reihe_liste(poly, seed=seed, geschosse=tuple(r.get("geschosse", (lo, hi))), stile=tuple(r.get("stile", stile)), fronten=r.get("fronten"),
                                 breite=tuple(r.get("breite", st["breite"])), dach=r.get("dach", gemein["dach"]), richtung=r.get("richtung", "auto"), steigung=r.get("steigung", 0), sockel=sockel)
        else:
            ein = [dict(polygon=poly, geschosse=n, stil=o.get("stil", stile[_h(h["id"], "s") % len(stile)]), seed=seed, front=o.get("front"), **gemein)]
        xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
        out.append(dict(id=h["id"], osm=h["osm"], viertel=vi, name=h["name"], box=(min(xs), min(ys), max(xs), max(ys)), eintraege=ein, bau=o.get("bau"), kiste=o.get("kiste"), opt=o))
    return out


# ---------------------------------------------------------------- Regeln fuer Stadtmoebel (einmal fuer die ganze Karte)
def _duenn(kand, abstand):
    """Aus Kandidaten (x, y, …) in fester Reihenfolge die behalten, die mindestens `abstand` Felder von jedem frueher behaltenen liegen"""
    netz = {}; out = []
    for c in kand:
        gx, gy = int(c[0] // abstand), int(c[1] // abstand)
        if any(max(abs(c[0] - q[0]), abs(c[1] - q[1])) < abstand for a in (-1, 0, 1) for b in (-1, 0, 1) for q in netz.get((gx + a, gy + b), ())): continue
        netz.setdefault((gx, gy), []).append(c); out.append(c)
    return out


@functools.lru_cache(None)
def regeln():
    """Stadtmoebel nach Regeln fuer die ganze Karte: [(regel, baustein, x, y, opt)] in Feldern. Regeln: laterne, baum, poller, bank, stand,
    haendler, kanone, fahne, fernrohr, brunnen, denkmal. Festes steht nie auf der Mitte eines begehbaren Felds: an der Wand, auf der Feldecke
    oder an einer Stelle des Plans (Bank am Sitzplatz, Stand am Standplatz)."""
    D = daten(); geh = D["geh"]; kl = D["kl"]; rows = D["rows"]; vf = V.feld(); out = []
    vi = lambda x, y: V.NAMEN[int(vf[min(F.HT - 1, max(0, int(y))), min(F.WT - 1, max(0, int(x)))])]
    # Wandlaternen in Gassen: begehbares Feld, darueber ein Haus (die Fassade zeigt zur Gasse)
    haus_oben = np.zeros_like(geh); haus_oben[1:] = geh[1:] & (kl[:-1] == S.GEBAEUDE) & ~geh[:-1]
    kand = sorted(((int(x), int(y)) for y, x in zip(*np.nonzero(haus_oben & np.isin(kl, (S.GASSE, S.TREPPE, S.PLATZ, S.PROMENADE, S.RAMPE))))), key=lambda c: (_h(c) % 7, c[1], c[0]))
    for x, y in _duenn(kand, 7): out.append(("laterne", "gruen:laterne", x + 0.5, float(y), dict(typ="wand", seed=_h(x, y) % 97)))
    # Mastlaternen auf Promenade, Kai, Plaetzen: an Feldecken nah am Rand der Flaeche
    breit = np.isin(kl, (S.PROMENADE, S.PLATZ, S.KAI)) & geh
    ecke = breit[:-1, :-1] & breit[1:, :-1] & breit[:-1, 1:] & breit[1:, 1:]
    dist = ndi.distance_transform_edt(geh)
    rand = ecke & (dist[1:, 1:] >= 1.5) & (dist[1:, 1:] < 3.2)
    kand = sorted(((int(x) + 1, int(y) + 1) for y, x in zip(*np.nonzero(rand))), key=lambda c: (_h(c, "m") % 5, c[1], c[0]))
    for x, y in _duenn(kand, 10): out.append(("laterne", "gruen:laterne", float(x), float(y), dict(typ="doppel" if vi(x, y) == "hafen" else "mast", seed=_h(x, y) % 97)))
    # Baeume aus OSM (natural=tree): auf festem Grund an Ort und Stelle, auf begehbarem an der naechsten Feldecke
    for b in S.nodes(lambda t: t.get("natural") == "tree"):
        fx, fy = F.m2t(*b["node"])
        if not (1 < fx < F.WT - 1 and 1 < fy < F.HT - 1): continue
        if geh[int(fy), int(fx)]: fx, fy = float(round(fx)), float(round(fy))
        v = vi(fx, fy)
        out.append(("baum", "gruen:" + ("palme" if v == "hafen" else "platane" if v in ("west", "marina") else "pinie" if v == "mauer" else "olive"), round(fx, 2), round(fy, 2), dict(seed=_h(b["id"]) % 97)))
    # Poller an der Kaikante: begehbares Kai-Feld mit Wasser daneben, am Rand zum Wasser
    for dx, dy in ((0, 1), (1, 0), (-1, 0), (0, -1)):
        nb = np.roll(np.roll(kl, -dy, 0), -dx, 1) == S.WASSER
        kand = sorted(((int(x), int(y)) for y, x in zip(*np.nonzero(geh & (kl == S.KAI) & nb))), key=lambda c: (c[1], c[0]))
        for x, y in _duenn(kand, 5): out.append(("poller", "hafen:poller", x + 0.5 + dx * 0.34, y + 0.5 + dy * 0.34, dict(seed=_h(x, y) % 97, tau=_h(x, y, "t") % 3 == 0)))
    # Stellen des Plans
    for oid, o in D["orte"].items():
        if oid == "stadt": kurz = "stadt"
        else: kurz = oid[6:]
        sp = o["spots"]; parz = o["kind"] in ("laden", "lokal", "stadtbar")
        cx, cy = (o["rect"][0] + o["rect"][2] + 1) / 2, (o["rect"][1] + o["rect"][3] + 1) / 2
        if not parz:
            for i, p in enumerate(sp.get("sitz", ())):
                out.append(("bank", "gruen:bank", p[0], p[1] + 0.2, dict(typ=("stein" if o["kind"] in ("bollwerk", "stadtplatz", "denkmal", "waffenhof") else "holz"), seed=_h(oid, i) % 97)))
        if o["kind"] in ("markt", "stadtplatz"):
            for i, p in enumerate(sp.get("stand", ())): out.append(("stand", "gruen:stand", p[0], p[1] + 0.35, dict(typ=STAND[_h(oid, i) % len(STAND)], seed=_h(oid, i) % 997)))
        if "decke" in o["tags"]:
            for i, p in enumerate(sp.get("verkauf", ())): out.append(("haendler", "gruen:haendlerdecke", p[0], p[1] + 0.3, dict(seed=_h(oid, i) % 997)))
        for i, p in enumerate(sp.get("kanone", ())):
            out.append(("kanone", "mauern:kanone", p[0], p[1], dict(richtung=round(math.degrees(math.atan2(p[1] - cy, p[0] - cx)) / 15) * 15 % 360, art=("bronze", "eisen")[i % 2], seed=i)))
        for i, p in enumerate(sp.get("fahne", ())): out.append(("fahne", "mauern:fahnenmast", p[0], p[1], dict(fahne="streifen", seed=i)))
        for i, p in enumerate(sp.get("brunnen", ())): out.append(("brunnen", "gruen:brunnen", p[0], p[1] + 0.4, dict(typ="achteck" if "parc" in oid else "rund", seed=i)))
        if o["kind"] == "bollwerk":
            for i, p in enumerate(sp.get("aussicht", ())[:1]): out.append(("fernrohr", "mauern:fernrohr", round(p[0]) + 0.0, round(p[1]) + 0.0, dict(seed=_h(oid) % 2)))
    # Denkmaeler auf ihren Sockeln (plan.EXTRA_FLAECHEN): Obelisk, Denkmal an der Vara de Rey, Leuchtfeuer, Standbild
    sock = [F.m2t(sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)) for pts, k in plan.EXTRA_FLAECHEN if k == S.SOCKEL]
    for (fx, fy), (name, dx, dy, opt) in zip(sock, (("mauern:obelisk", -1.5, -1.5, {}), ("mauern:denkmal", -2.5, -2.0, {}), ("hafen:leuchtfeuer-rot", 0, 0.4, {}), ("mauern:standbild", 0, 0.6, dict(art="kopf")))):
        out.append(("denkmal", name, round(fx + dx, 2), round(fy + dy, 2), opt))
    return [e for e in out if not _weg(vi(e[2], e[3]), e[0], e[2], e[3])]


# ---------------------------------------------------------------- das Fenster
class Fenster:
    """Ein Ausschnitt beim Zeichnen. Koordinaten der Viertel-Dateien sind FELDER der Karte (x.5 = Feldmitte); px() rechnet in Bildpixel um.
      x0, y0, w, h     Ausschnitt in Weltpixeln (mit Rand)        kern = (px0, py0, w, h) der bestellte Ausschnitt
      klasse           Bodenklasse je Pixel (S.WASSER …)          hoehe    Meter ueber dem Meer je Pixel
      begehbar         bool je Pixel: Feld ist begehbar           viertel  Index in V.NAMEN je Pixel
      licht            Liste der Lichter (Weltpixel), gefuellt von leuchte() und den Regeln"""

    def __init__(self, px0, py0, w, h):
        self.kern = (px0, py0, w, h)
        self.x0 = (px0 - RAND) // TP * TP; self.y0 = (py0 - RAND) // TP * TP
        self.w = -(-(px0 + w + RAND - self.x0) // TP) * TP; self.h = -(-(py0 + h + RAND - self.y0) // TP) * TP
        self.licht = []
        self.klasse = self.hoehe = self.begehbar = self.viertel = None

    def px(self, fx, fy):
        """Feld -> Bildpixel (ganzzahlig)"""
        return int(round(fx * TP - self.x0)), int(round(fy * TP - self.y0))

    def P(self, pts):
        return [self.px(*p[:2]) for p in pts]

    def pm(self, x, y):
        """Meter im Rahmen -> Bildpixel"""
        return int(round((x - F.X0) * F.PPM - self.x0)), int(round((y - F.Y0) * F.PPM - self.y0))

    def feld(self, bx, by):
        return (bx + self.x0) / TP, (by + self.y0) / TP

    def drin(self, fx, fy, rand=5):
        """liegt die Stelle (Felder) im Ausschnitt oder hoechstens `rand` Felder daneben?"""
        return self.x0 - rand * TP <= fx * TP <= self.x0 + self.w + rand * TP and self.y0 - rand * TP <= fy * TP <= self.y0 + self.h + rand * TP

    def maske(self, name):
        """bool je Pixel: gehoert zum Viertel `name`"""
        return self.viertel == V.NAMEN.index(name)

    def rechteck(self, x0, y0, x1, y1):
        """bool je Pixel: im Rechteck aus Feldern (x1, y1 ausschliesslich)"""
        m = np.zeros((self.h, self.w), bool); (ax, ay), (bx, by) = self.px(x0, y0), self.px(x1, y1)
        m[max(0, ay):max(0, by), max(0, ax):max(0, bx)] = True
        return m

    def ding(self, base, top, name, fx, fy, **opt):
        """Einen Baustein setzen: name = 'laterne' oder mit Modul 'gruen:laterne', 'hafen:poller', 'mauern:kanone', 'boden:rosette', 'haeuser:kirche'.
        (fx, fy) in Feldern; opt wie beim Baustein, Laengen in Pixeln. Die Angaben nach, ecken, punkte, linie, polygon, plaetze sind Felder."""
        fn = baustein(name)
        opt = dict(opt); opt.pop("z", None)
        for k in KOORD_OPT:
            if k in opt: opt[k] = self.px(*opt[k]) if k == "nach" else self.P(opt[k])
        return fn(base, top, *self.px(fx, fy), **opt)

    def leuchte(self, fx, fy, art="laterne", farbe="warm", r=2.6, **mehr):
        """Ein Licht fuer die Nacht (js/ibiza/stadt/licht.gen.js). art: laterne (Schein am Boden und Lichtpunkt), fenster (helles Rechteck b x h Pixel),
        schrift (Leuchtschrift b x h Pixel, farbig, mit Schein), kette (Lichterkette nach=(x, y)), feuer (Leuchtfeuer, blinkt).
        farbe: Name aus LICHTFARBE oder (r, g, b). r: Radius des Scheins in Feldern. mehr: b, h (Pixel), nach=(x, y) Felder, ab='HH:MM', bis='HH:MM', blink=ms"""
        e = dict(x=int(round(fx * TP)), y=int(round(fy * TP)), art=art, farbe=farbe, r=r, **mehr)
        if "nach" in e: e["nach"] = (int(round(e["nach"][0] * TP)), int(round(e["nach"][1] * TP)))
        self.licht.append(e)


@functools.lru_cache(None)
def baustein(name):
    """Funktion (base, top, x, y, **opt) zu einem Bausteinnamen; ohne Modul wird in gruen, hafen, mauern, boden, haeuser gesucht"""
    if ":" in name:
        mod, n = name.split(":", 1); kat = BAUSTEINE[mod].KATALOG
        if n not in kat: raise KeyError(f"Baustein {name!r} gibt es nicht (python tools/stadt/bake.py bausteine {mod})")
        return kat[n]
    da = [m for m in BAUSTEINE if name in BAUSTEINE[m].KATALOG]
    if not da: raise KeyError(f"Baustein {name!r} gibt es nicht (python tools/stadt/bake.py bausteine)")
    return BAUSTEINE[da[0]].KATALOG[name]


# ---------------------------------------------------------------- Schichten
def _felder(fe, feld, order=0):
    """Feldraster (HT x WT) auf die Pixel des Fensters ziehen"""
    ys = np.clip(np.arange(fe.y0 // TP, (fe.y0 + fe.h) // TP), 0, F.HT - 1); xs = np.clip(np.arange(fe.x0 // TP, (fe.x0 + fe.w) // TP), 0, F.WT - 1)
    a = feld[np.ix_(ys, xs)]
    if order == 0: return np.repeat(np.repeat(a, TP, 0), TP, 1)
    return ndi.zoom(a.astype(np.float32), TP, order=1, mode="nearest", grid_mode=True)


def _zellen(fe, raster):
    k = round(F.PPM / S.GP)
    ys = np.clip(np.arange(fe.y0 // k, (fe.y0 + fe.h) // k), 0, S.GH - 1); xs = np.clip(np.arange(fe.x0 // k, (fe.x0 + fe.w) // k), 0, S.GW - 1)
    return raster[np.ix_(ys, xs)]


@functools.lru_cache(None)
def _auf_feld():
    """Steigrichtung je Feld (0 oben, 1 rechts, 2 unten, 3 links), einmal fuer die ganze Karte: Treppen und Rampen je zusammenhaengender Flaeche,
    alles andere (Treppengasse als Belag einer Gasse) aus dem Gefaelle der Umgebung. Je Fenster gerechnet gab das Naehte (Costa de sa Drassaneta, Tunnel der Kathedrale)."""
    Hf = S.hoehe_feld().astype(np.float64); kl = daten()["kl"]
    gy, gx = np.gradient(ndi.uniform_filter(Hf, 5))
    out = np.where(np.abs(gx) > np.abs(gy), np.where(gx > 0, 1, 3), np.where(gy > 0, 2, 0)).astype(np.int8)
    for c in (S.TREPPE, S.RAMPE):
        lab, _ = ndi.label(kl == c)
        for i, sl in enumerate(ndi.find_objects(lab), 1):
            g = tuple(slice(max(0, q.start - 3), q.stop + 3) for q in sl)
            ys, xs = np.nonzero(lab == i); ri = KB._richtung(lab[g] == i, Hf[g])
            if len(xs) >= 6:                                    # lange gerade Treppe: Stufen quer zum Lauf, auch wenn das Gelaendemodell dort quer faellt (Santa Llucia, Fischerkai)
                c = np.cov(np.stack([xs, ys]).astype(np.float64)); ew, ev = np.linalg.eigh(c); ax = ev[:, 1]
                if ew[1] > 5.0 * max(ew[0], 0.25) and max(abs(ax[0]), abs(ax[1])) > 0.85:
                    senk = abs(ax[1]) > abs(ax[0]); u = ys if senk else xs
                    st = np.polyfit(u, Hf[ys, xs], 1)[0] if np.ptp(u) else 0.0
                    ri = (2 if st > 0 else 0) if senk else (1 if st > 0 else 3)
            out[g][lab[g] == i] = ri
    return out


def _boden(fe, base, malen=True):
    D = daten(); k = round(F.PPM / S.GP); z = round(F.RES * S.GP)
    R = _zellen(fe, S.ground()).copy()
    fy = np.clip(np.arange(fe.y0 // k, (fe.y0 + fe.h) // k) // z, 0, F.HT - 1); fx = np.clip(np.arange(fe.x0 // k, (fe.x0 + fe.w) // k) // z, 0, F.WT - 1)
    klf = D["kl"][np.ix_(fy, fx)]; gehf = D["geh"][np.ix_(fy, fx)]
    um = gehf & ~np.isin(R, GEH)                                  # das Feldraster gilt: begehbare Felder zeigen begehbaren Boden
    R[um] = np.where(np.isin(klf, GEH), klf, S.GASSE)[um]
    namen = dict(S.FUELLE); namen[S.GEBAEUDE] = "hof"; namen[S.MAUER] = "festung"; namen[S.STEG] = "wasser"; namen[S.BOLLWERK] = "bollwerk"
    R[np.isin(R, (S.STRASSE, S.PROMENADE)) & _zellen(fe, S.ring_innen())] = S.GASSE     # in Dalt Vila gibt es keinen Asphalt: Fahrstrassen und Gehsteige im Mauerring sind Gasse
    Kz = KB.hochziehen(R, namen, f=k, ox=fe.x0, oy=fe.y0, seed=SEED)
    fe.klasse = Kz
    fe.begehbar = _felder(fe, D["geh"])
    fe.viertel = np.repeat(np.repeat(_zellen(fe, V.raster()), k, 0), k, 1)
    fe.hoehe = _felder(fe, S.hoehe_feld(), 1)
    # Belag je Viertel (STIL['boden']) und je Rechteck (STIL['flaechen']) als eigene Klassennummern
    Kb = Kz.astype(np.int16); Kb[Kb == S.STEG] = S.WASSER; Kb[Kb == S.GEBAEUDE] = S.HOF; nr = 100       # unter den Haeusern liegt Hof (ein Fueller weniger)
    for i, n in enumerate(V.NAMEN):
        st = stil(n)
        for klasse, fuell in st["boden"].items():
            c = S.NAMES.index(klasse.upper()) if isinstance(klasse, str) else klasse
            m = (Kz == c) & (fe.viertel == i)
            if m.any(): Kb[m] = nr; namen[nr] = fuell
            nr += 1
        for fl in st["flaechen"]:
            x0, y0, x1, y1, fuell = fl[:5]
            m = fe.rechteck(x0, y0, x1, y1) & (np.isin(Kz, GEH) if len(fl) < 6 else Kz == S.NAMES.index(fl[5].upper()))
            if m.any(): Kb[m] = nr; namen[nr] = fuell
            nr += 1
    if not malen: return
    tiefe = ndi.zoom(_zellen(fe, _tiefe()), k, order=1, mode="nearest", grid_mode=True) * k
    # gemalt wird der Boden nur im bestellten Ausschnitt plus BODENRAND (so weit reichen Uebergaenge); der aeussere Rand bleibt schwarz und wird abgeschnitten
    px0, py0, w, h = fe.kern
    ax, ay = max(0, px0 - BODENRAND - fe.x0), max(0, py0 - BODENRAND - fe.y0); bx, by = min(fe.w, px0 + w + BODENRAND - fe.x0), min(fe.h, py0 + h + BODENRAND - fe.y0)
    sub = np.zeros((by - ay, bx - ax, 4), np.uint8); sub[..., 3] = 255
    Ks = Kb[ay:by, ax:bx]
    KB.boden(sub, Ks, {c: n for c, n in namen.items() if (Ks == c).any()}, seed=SEED, hoehe=fe.hoehe[ay:by, ax:bx], ox=fe.x0 + ax, oy=fe.y0 + ay, tiefe=tiefe[ay:by, ax:bx],
             aufkarte=_felder(fe, _auf_feld())[ay:by, ax:bx])
    base.paste(Image.fromarray(sub), (ax, ay))


def _bewuchs(fe, base, top):
    for i, n in enumerate(V.NAMEN):
        vm = fe.viertel == i
        if not vm.any(): continue
        for klasse, art in stil(n)["bewuchs"].items():
            if not art or _weg(n, "bewuchs", -9, -9) or _weg(n, "bewuchs-" + klasse, -9, -9): continue
            art, dichte = art if isinstance(art, (tuple, list)) else (art, 1.0)
            m = vm & (fe.klasse == S.NAMES.index(klasse.upper())) & ~fe.begehbar
            if m.any(): KG.bewuchs(base, top, m, art, seed=SEED + i, ursprung=(fe.x0, fe.y0), dichte=dichte)


def _frei_unten(wx, wy, grenze=176):
    """Pixel von (wx, wy) senkrecht nach unten bis zum ersten begehbaren Feld (hoechstens grenze)"""
    geh = daten()["geh"]; tx = int(wx // TP); ty = int(wy // TP)
    if not (0 <= tx < F.WT): return grenze
    for j in range(ty + 1, min(F.HT, ty + 2 + grenze // TP)):
        if geh[j, tx]: return max(0, j * TP - wy)
    return grenze


def _stuecke(pts, hs, schritt=6.0):
    """Linienzug (Weltpixel) an begehbaren Feldern auftrennen -> [(punkte, hoehen)]"""
    geh = daten()["geh"]; out = []; cur = []; ch = []
    def zu(x, y): return 0 <= int(y // TP) < F.HT and 0 <= int(x // TP) < F.WT and bool(geh[int(y // TP), int(x // TP)])
    for (a, b, ha, hb) in zip(pts, pts[1:], hs, hs[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, int(L / schritt))
        for i in range(n + 1):
            t = i / n; p = (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
            if zu(*p):
                if len(cur) > 1: out.append((cur, ch))
                cur = []; ch = []
            elif i in (0, n) or not cur or (i < n and zu(a[0] + (b[0] - a[0]) * (i + 1) / n, a[1] + (b[1] - a[1]) * (i + 1) / n)):
                if not cur or math.hypot(p[0] - cur[-1][0], p[1] - cur[-1][1]) > 0.5: cur.append(p); ch.append(ha + (hb - ha) * t)
    if len(cur) > 1: out.append((cur, ch))
    return out


@functools.lru_cache(None)
def _mauerzuege():
    """Mauern in Weltpixeln mit Hoehen in Bildpixeln: [dict(id, art, pts, hs, seite, opt, box)]"""
    extra = _alle("mauer"); out = []
    for w in S.mauern():
        o = extra.get(w["id"], {})
        if o.get("weg"): continue
        pts = _poly_px(w["m"]); stadt = w["art"] == "stadtmauer"
        if stadt:
            hs = [float(np.clip(min(h * HM * o.get("hoch", 1.0), _frei_unten(*p) - 6), min(48.0, w["tief"] * F.PPM), 150.0)) for p, h in zip(pts, w["hoch"])]
            teile = [(pts, hs)]
        else:
            hs = [float(np.clip(min(h * HM * o.get("hoch", 1.0), _frei_unten(*p) - 2), 10.0, 34.0)) for p, h in zip(pts, w["hoch"])]
            teile = _stuecke(pts, hs)
        for i, (p, h) in enumerate(teile):
            hmax = max(h)
            out.append(dict(id=w["id"], art=w["art"], pts=p, hs=h, seite="rechts" if w["aussen"] > 0 else "links", opt=o, nr=i,
                            box=(min(q[0] for q in p) - 40, min(q[1] for q in p) - 40, max(q[0] for q in p) + 60, max(q[1] for q in p) + hmax + 60)))
    return out


@functools.lru_cache(None)
def _durchlass():
    """Rasterzellen, an denen ein Weg unter der Stadtmauer durchgeht (Tore ohne Torbau, offene Kehle): dort wandert die Mauer nach top"""
    c = S.Canvas()
    for t in plan.TORE: c.line(t["weg"], 255, t.get("breit", 4.6) + 1.0)
    m = c.arr() > 0
    k = round(F.RES * S.GP); geh = daten()["geh"]; roh = S.feldklasse_roh()
    for ty, tx in zip(*np.nonzero(geh & (roh == S.MAUER))): m[ty * k:(ty + 1) * k, tx * k:(tx + 1) * k] = True
    return m & ndi.binary_dilation(S.mauer_maske(True), iterations=6)


def _tor_art(t):
    """(art, vorn?) eines Tors: vorn = die Mauer zeigt dort zum Betrachter (aussen liegt im Bild unter innen)"""
    a, b = t["weg"][0], t["weg"][-1]
    vorn = (a[1] - b[1]) > abs(a[0] - b[0])
    return ("taules" if t["id"] == "portal-taules" else "nou" if t["id"] == "portal-nou" else "tunnel"), vorn


def _festung(fe, base, top):
    sicht = lambda box: box[2] > fe.x0 and box[0] < fe.x0 + fe.w and box[3] > fe.y0 and box[1] < fe.y0 + fe.h
    zuege = [z for z in _mauerzuege() if sicht(z["box"])]
    if not zuege and not any(fe.drin(*F.m2t(*t["knoten"]), 8) for t in plan.TORE): return
    vorher = np.asarray(base).copy()
    for z in zuege:
        lin = [(x - fe.x0, y - fe.y0) for x, y in z["pts"]]; o = z["opt"]; seed = _h(z["id"], z["nr"]) % 997
        if z["art"] == "stadtmauer":
            KM.mauer(base, top, lin, z["hs"], z["seite"], seed, art=o.get("art", "festung"), scharten=o.get("scharten", 0), zinnen=o.get("zinnen", False), bewuchs=o.get("bewuchs", 0.5))
        else:
            KM.stuetzmauer(base, top, lin, z["hs"], z["seite"], seed, art=o.get("art", "stuetz" if z["art"] == "stuetzmauer" else "kalk"), bewuchs=o.get("bewuchs", 0.8))
    # Durchgaenge ohne Torbau: was die Mauer dort gemalt hat, liegt ueber den Figuren (Tunnel)
    dl = np.repeat(np.repeat(_zellen(fe, _durchlass()), round(F.PPM / S.GP), 0), round(F.PPM / S.GP), 1)
    if dl.any():
        jetzt = np.asarray(base); neu = dl & (jetzt != vorher).any(2)
        schatten = (vorher[..., :3].astype(np.float32) * 0.66 + np.array(KB.P.SHADOW, np.float32) * 0.34)          # nur abgedunkelter Boden ist keine Mauer
        neu &= (np.abs(jetzt[..., :3].astype(np.float32) - schatten).max(2) > 3)
        if neu.any():
            t = np.asarray(top).copy(); t[neu] = jetzt[neu]; top.paste(Image.fromarray(t))
    tore = _alle("tor")
    for t in plan.TORE:
        o = tore.get(t["id"], {})
        if o.get("weg"): continue
        art, vorn = _tor_art(t); art = o.get("art", art)
        wx, wy = _poly_px([t["knoten"]])[0]
        if not vorn and "art" not in o: continue
        if not fe.drin(wx / TP, wy / TP, 10): continue
        hoehe = o.get("hoehe", int(np.clip(_frei_unten(wx, wy) - 4, 90, 150)))
        x, y = int(round(wx - fe.x0)), int(round(wy - fe.y0))
        KM.tor(base, top, x, y, hoehe, art, seed=_h(t["id"]) % 97)
        if art == "taules" and o.get("zugbruecke", True): KM.zugbruecke(base, top, x, y + hoehe, 64, o.get("bruecke", 72), 1)
    # Wachttuermchen an der Spitze jedes Bollwerks
    rm = V.ring(); mx, my = sum(p[0] for p in rm) / len(rm), sum(p[1] for p in rm) / len(rm)
    for name, (pts, _) in V.BOLLWERK.items():
        sp = max(pts, key=lambda p: (p[0] - mx) ** 2 + (p[1] - my) ** 2)
        fx, fy = F.m2t(*sp)
        if fe.drin(fx, fy, 3) and not _weg(V.von(*sp), "wachtturm", fx, fy): KM.wachtturm(base, top, *fe.pm(*sp), seed=_h(name) % 3)


def _wasserkante(fx, fy, dx, dy, weit=6.0):
    """vom Feldpunkt in Richtung (dx, dy) bis zur ersten Wasserzelle -> Weltpixel oder None"""
    G = S.ground(); k = F.PPM / S.GP
    wx, wy = fx * TP, fy * TP
    for i in range(0, int(weit * TP), 2):
        x, y = wx + dx * i, wy + dy * i
        cx, cy = int(x // k), int(y // k)
        if 0 <= cx < S.GW and 0 <= cy < S.GH and G[cy, cx] == S.WASSER: return x, y
    return None


@functools.lru_cache(None)
def boote():
    """Boote an den Liegeplaetzen des Plans: [dict(id='<ort>:<nr>', x, y (Weltpixel), laenge, lage, art, seed, anker, opt)]. BOOTE der Viertel ueberschreibt."""
    D = daten(); extra = _alle("BOOTE"); out = []
    for oid, o in D["orte"].items():
        for i, p in enumerate(o["spots"].get("liegeplatz", ())):
            kid = f"{oid[6:]}:{i}"; e = dict(extra.get(kid, {}))
            if e.get("weg"): continue
            fx, fy, meter, wie = p[0], p[1], p[2], p[3]; seite = p[4] if len(p) > 4 else None
            if seite: ri = {"l": (-1, 0), "r": (1, 0), "u": (0, 1), "o": (0, -1)}[seite]
            else:
                best = None
                for r in ((0, 1), (-1, 0), (1, 0), (0, -1)):
                    q = _wasserkante(fx, fy, *r)
                    if q and (best is None or abs(q[0] - fx * TP) + abs(q[1] - fy * TP) < best[0]): best = (abs(q[0] - fx * TP) + abs(q[1] - fy * TP), r)
                if not best: continue
                ri = best[1]
            kante = _wasserkante(fx, fy, *ri)
            if not kante: continue
            L = int(e.get("laenge", meter)) * F.PPM
            s = _h(kid) % 997
            if "art" in e: art = e["art"]
            elif "fischer" in oid: art = "llaut"; L = min(L, 6 * TP)
            elif "anleger" in oid: art = "ausflug"; L = float(np.clip(L, 6 * TP, 12 * TP))
            elif meter >= 30: art = ("super-klassik", "super-pool", "super-heli", "super-sport", "super-explorer")[s % 5] if meter >= 44 else ("super-klassik", "super-pool", "super-sport")[s % 3]
            elif meter >= 17: art = ("segel-ketsch", "motor", "motor", "katamaran")[s % 4]
            else: art = ("segel", "motor", "segel-holz", "katamaran", "motor")[s % 5]
            lage = {(0, 1): "unten", (0, -1): "oben", (-1, 0): "links", (1, 0): "rechts"}[ri]
            x, y = kante[0] + ri[0] * 7, kante[1] + ri[1] * 7; anker = "heck"
            if wie == "laengs":                                  # laengs am Kai: Bug nach links oder rechts (bzw. oben/unten), Mitte um die halbe Breite vom Kai
                lage = ("links", "rechts")[s % 2] if ri[0] == 0 else ("oben", "unten")[s % 2]
                x, y = kante[0] + ri[0] * (L / 9 + 10), kante[1] + ri[1] * (L / 9 + 10); anker = "mitte"
            opt = {k: v for k, v in e.items() if k not in ("art", "laenge", "lage", "seed", "dreh", "anker", "dx", "dy")}
            out.append(dict(id=kid, x=x + e.get("dx", 0), y=y + e.get("dy", 0), laenge=L, lage=e.get("lage", lage), art=art, seed=e.get("seed", s), dreh=e.get("dreh", 0.0), anker=e.get("anker", anker), opt=opt))
    return out


def _hafen(fe, base, top):
    stege = _alle("steg")
    for w in S.wege():
        if w["kl"] != S.STEG: continue
        o = stege.get(w["id"], {})
        if o.get("weg"): continue
        pts = _poly_px(w["m"])
        if not any(fe.drin(p[0] / TP, p[1] / TP, 20) for p in pts): continue
        for i, (a, b) in enumerate(zip(pts, pts[1:])):
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            if L < 8: continue
            KF.steg(base, top, int(round(a[0] - fe.x0)), int(round(a[1] - fe.y0)), L + 2, "rechts", o.get("art", "schwimm"), _h(w["id"], i) % 97,
                    dreh=round(math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])), 1), breite=o.get("breite", 70), finger=o.get("finger", 0), seiten=o.get("seiten", "keine"))
    for b in boote():
        if not fe.drin(b["x"] / TP, b["y"] / TP, 6 + b["laenge"] / TP): continue
        KF.boot(base, top, int(round(b["x"] - fe.x0)), int(round(b["y"] - fe.y0)), b["laenge"], b["lage"], b["art"], b["seed"], b["dreh"], b["anker"], **b["opt"])


def _sonder(fe, base, top, e):
    """Besonderer Bau statt des Hauses aus dem Grundriss: Kiste = Rechteck um den Grundriss (oder STIL haus kiste in Feldern)"""
    if e["kiste"]: (x0, y0), (x1, y1) = fe.px(*e["kiste"][:2]), fe.px(*e["kiste"][2:])
    else: x0, y0, x1, y1 = (int(round(v)) for v in (e["box"][0] - fe.x0, e["box"][1] - fe.y0, e["box"][2] - fe.x0, e["box"][3] - fe.y0))
    w, h = x1 - x0, y1 - y0; bau = e["bau"]; s = _h(e["id"]) % 97
    vor = np.asarray(base).copy()
    if bau in ("kathedrale", "burg", "bischofspalast"): getattr(KM, bau)(base, top, x0, y0, w, h, s)
    elif bau == "hotel": KH.hotel(base, top, x0, y0, w, h, e["opt"].get("geschosse", 4), s)
    elif bau in ("markthalle", "faehrterminal", "kirche", "rathaus"): getattr(KH, bau)(base, top, x0, y0, w, h, s)
    else: raise KeyError(f"bau={bau!r} gibt es nicht (Haus {e['id']})")
    a = np.asarray(base).copy(); a[fe.begehbar] = vor[fe.begehbar]; base.paste(Image.fromarray(a))      # begehbare Felder bleiben frei


def _haeuser(fe, base, top):
    liste = []; sonder = []
    for e in hausliste():
        x0, y0, x1, y1 = e["box"]
        if x1 < fe.x0 - 200 or x0 > fe.x0 + fe.w + 60 or y1 < fe.y0 - 200 or y0 > fe.y0 + fe.h + 200: continue
        if e["bau"] and e["bau"] not in ("hanghaus",): sonder.append(e)
        for q in e["eintraege"]:
            liste.append({**q, "polygon": [(x - fe.x0, y - fe.y0) for x, y in q["polygon"]]})
    ang = KH.haeuser(base, top, liste) if liste else []
    for e in sonder: _sonder(fe, base, top, e)
    for a in ang:                                               # Fenster und Leuchtkaesten fuer die Nacht
        for x, y in a["fenster"]: fe.licht.append(dict(x=x + fe.x0, y=y + fe.y0, art="fenster"))
        for x, y in a["licht"]: fe.licht.append(dict(x=x + fe.x0, y=y + fe.y0, art="schrift", farbe="pink", b=18, h=6))


def _fassade(tx, ty, dx, dy):
    """Kante des Hauses an einer Parzelle: vom Tuerfeld in Richtung (dx, dy) bis zur ersten Hauszelle -> Weltpixel der Kante (in dieser Richtung)"""
    N = S.haus_nr(); k = F.PPM / S.GP; z = round(F.RES * S.GP)
    cx, cy = int((tx + 0.5) * z), int((ty + 0.5) * z)
    for i in range(0, 2 * z):
        x, y = cx + dx * i, cy + dy * i
        if 0 <= x < S.GW and 0 <= y < S.GH and N[y, x]: return (x + (1 if dx < 0 else 0)) * k if dx else None, (y + (1 if dy < 0 else 0)) * k if dy else None
    return ((tx + (1 if dx > 0 else 0)) * TP if dx else None), ((ty + (1 if dy > 0 else 0)) * TP if dy else None)


def _breite_oben(tx, ty, yb):
    """Lauf der Hauszellen in der Zeile ueber der Unterkante yb (Weltpixel) um die Spalte der Tuer -> (links, rechts) in Weltpixeln"""
    N = S.haus_nr(); k = F.PPM / S.GP; z = round(F.RES * S.GP)
    cy = int(yb / k) - 2; cx = int((tx + 0.5) * z)
    if not (0 <= cy < S.GH) or not N[cy, cx]: return (tx - 1) * TP, (tx + 2) * TP
    a = cx
    while a > 0 and N[cy, a - 1] and cx - a < 3 * z: a -= 1
    b = cx
    while b < S.GW - 1 and N[cy, b + 1] and b - cx < 3 * z: b += 1
    return a * k, (b + 1) * k


def _anstrich(f):
    """FRONTEN farbe: Dreierreihe aus pal_haeuser (C.BLAU) oder ein einzelnes (r, g, b); daraus wird die Reihe hell, Ton, dunkel"""
    if f is None or not isinstance(f[0], (int, float)): return f
    return (tuple(int(v + (255 - v) * 0.3) for v in f), tuple(int(v) for v in f), tuple(int(v * 0.68) for v in f))


def _fronten(fe, base, top):
    D = daten(); extra = _alle("FRONTEN")
    for pid, p in D["parz"].items():
        tx, ty, dx, dy = p["tx"], p["ty"], p["dx"], p["dy"]
        if not fe.drin(tx, ty, 4): continue
        o = {**extra.get("stadt." + pid, {}), **extra.get(pid, {})}
        if o.get("weg"): continue
        if "farbe" in o: o["farbe"] = _anstrich(o["farbe"])
        art = o.get("art", p["art"]); art = FRONT_ART.get(art, art)
        if art not in KH.FRONTEN: art = "souvenir" if p["kind"] == "laden" else "tapas" if p["kind"] == "lokal" else "cocktail"
        s = o.get("seed", _h(pid) % 997)
        kx, ky = _fassade(tx, ty, dx, dy)
        mx, my = (tx + 0.5) * TP, (ty + 0.5) * TP
        if (dx, dy) == (0, -1):                                 # Haus ueber dem Tuerfeld: Ladenfront auf der Fassade
            l, r = _breite_oben(tx, ty, ky); b = int(min(o.get("breite", 96), max(40, r - l)))
            x = int(np.clip(mx - b / 2, l, max(l, r - b)))
            a = KH.front(base, top, x - fe.x0, int(ky) - fe.y0, b, art, seed=s, farbe=o.get("farbe"), auslage=o.get("auslage", True))
            lx, ly = x + b / 2, ky - 26
        else:                                                   # Haus daneben oder darunter: Sonnensegel ueber dem Eingang, Zeichen am Boden
            if dy: pts = [(mx - 22, ky - 30), (mx + 22, ky - 30), (mx + 26, ky - 2), (mx - 26, ky - 2)]
            else: pts = [(kx - dx * 2, my - 22), (kx - dx * 30, my - 18), (kx - dx * 30, my + 14), (kx - dx * 2, my + 18)]
            KH.sonnensegel(base, top, [(int(x - fe.x0), int(y - fe.y0)) for x, y in pts], farbe=o.get("farbe"), seed=s)
            if o.get("auslage", True):
                zx, zy = (mx + 30, ky - 6) if dy else (kx - dx * 8, my + 28)
                name, opt = ("gruen:menuetafel", dict(zeichen=("fisch", "krug", "eis", "glas", "brot")[s % 5])) if p["kind"] != "laden" else ("gruen:postkartenstaender", {})
                baustein(name)(base, top, int(zx - fe.x0), int(zy - fe.y0), seed=s, **opt)
            lx, ly = (mx, ky - 16) if dy else (kx - dx * 16, my - 20)
        if p["kind"] != "laden" or art in ("likör",):
            fe.licht.append(dict(x=int(lx), y=int(ly), art="schrift", farbe=o.get("licht", {"stadtbar": ("pink", "tuerkis", "lila", "blau")[s % 4], "lokal": ("warm", "orange", "gelb")[s % 3]}.get(p["kind"], "warm")),
                                 b=26, h=7, r=2.2, **({"ab": "21:00"} if p["kind"] == "stadtbar" else {})))
        # Terrasse an den Sitzplaetzen
        sitz = D["orte"]["stadt." + pid]["spots"].get("sitz", ())
        if sitz and o.get("terrasse", True) is not False:
            t = o.get("terrasse") if isinstance(o.get("terrasse"), dict) else {}
            KG.terrasse(base, top, [fe.px(q[0], q[1]) for q in sitz], t.get("art", TISCH.get(p["art"], "holz")), s, schirme=t.get("schirme", True), schirm=t.get("schirm"),
                        versatz=t.get("versatz", (0, 0)), podest=t.get("podest", False), kuebel=False, stuehle=t.get("stuehle"))
            for i, q in enumerate(sitz):
                if i % 3 == 0: fe.licht.append(dict(x=int(q[0] * TP), y=int(q[1] * TP) - 6, art="kerze", r=1.2))


LATERNE_KOPF = {"wand": (0, -30), "mast": (0, -58), "doppel": (0, -62), "modern": (0, -66), "kugel": (0, -44)}


def _dinge(fe, base, top):
    """Stadtmoebel der Regeln und DINGE der Viertel, von hinten nach vorn"""
    vf = V.feld(); liste = []
    for regel, name, x, y, opt in regeln():
        if fe.drin(x, y): liste.append((opt.get("z", 0), y, name, x, opt, regel))
    for n in V.NAMEN:
        for e in aus(n, "DINGE", ()):
            name, x, y = e[0], e[1], e[2]; opt = e[3] if len(e) > 3 else {}
            if not fe.drin(x, y, 12): continue
            if V.NAMEN[int(vf[min(F.HT - 1, max(0, int(y))), min(F.WT - 1, max(0, int(x)))])] != n:
                _melde(f"v_{n}: {name} bei {x}/{y} steht nicht im Viertel {n}, entfällt"); continue
            liste.append((opt.get("z", 0), y, name, x, opt, None))
    for z, y, name, x, opt, regel in sorted(liste, key=lambda e: (e[0], e[1])):
        try: fe.ding(base, top, name, x, y, **opt)
        except Exception as ex:
            if regel: raise
            _melde(f"DINGE {name} bei {x}/{y}: {type(ex).__name__}: {ex}")
        if regel == "laterne":
            kx, ky = LATERNE_KOPF.get(opt.get("typ", "mast"), (0, -58))
            fe.licht.append(dict(x=int(x * TP) + kx, y=int(y * TP) + ky, art="laterne", farbe="warm", r=3.2 if opt.get("typ") != "wand" else 2.4))
        elif name.startswith("hafen:leuchtfeuer"):
            fe.licht.append(dict(x=int(x * TP), y=int(y * TP) - 60, art="feuer", farbe="rot" if name.endswith("rot") else "gruen", r=4.0, blink=3000))


_gemeldet = set()


def _melde(text):
    if text not in _gemeldet:
        _gemeldet.add(text); print("  !", text, file=sys.stderr)


def _viertel(fe, base, top):
    for n in V.NAMEN:
        z = aus(n, "ZEICHNE", None)
        if z and fe.maske(n).any(): z(base, top, fe)
        for e in aus(n, "LICHT", ()):
            if isinstance(e, dict): e = dict(e); x, y = e.pop("x"), e.pop("y")
            else: x, y = e[0], e[1]; e = {**({"art": e[2]} if len(e) > 2 else {}), **(e[3] if len(e) > 3 else {})}
            if fe.drin(x, y, 0): fe.leuchte(x, y, **e)


SCHRITTE = (("boden", _boden), ("bewuchs", _bewuchs), ("hafen", _hafen), ("festung", _festung), ("haeuser", _haeuser), ("fronten", _fronten), ("dinge", _dinge), ("viertel", _viertel))


def zeichne(px0, py0, w, h, nur=None, zeit=None, malen=True):
    """-> (base, top, fenster) mit Rand; nur = Namen der Schritte (Vorgabe alle; die Klassen des Bodens werden immer gerechnet), zeit = dict zum
    Mitstoppen, malen=False laesst den Boden schwarz (wer nur die Lichter sammelt)"""
    import time
    fe = Fenster(px0, py0, w, h)
    KB.URSPRUNG[:] = [fe.x0, fe.y0]                              # Kleinkram am Boden wuerfelt nach Weltpixeln
    base = Image.new("RGBA", (fe.w, fe.h), (0, 0, 0, 255)); top = Image.new("RGBA", (fe.w, fe.h), (0, 0, 0, 0))
    KG.schatten_neu(base) if hasattr(KG, "schatten_neu") else None
    for name, fn in SCHRITTE:
        if nur and name not in nur and name != "boden": continue
        t = time.time()
        fn(fe, base, malen) if name == "boden" else fn(fe, base, top)
        if zeit is not None: zeit[name] = zeit.get(name, 0) + time.time() - t
    return base, top, fe


def window(px0, py0, w, h, nur=None, zeit=None, licht=None, malen=True):
    """Ausschnitt in Weltpixeln -> (base, top) als RGBA. licht: Liste, in die die Lichter des Ausschnitts (ohne Rand) kommen"""
    base, top, fe = zeichne(px0, py0, w, h, nur, zeit, malen)
    box = (px0 - fe.x0, py0 - fe.y0, px0 - fe.x0 + w, py0 - fe.y0 + h)
    if licht is not None: licht += [e for e in fe.licht if px0 <= e["x"] < px0 + w and py0 <= e["y"] < py0 + h]
    return base.crop(box), top.crop(box)
