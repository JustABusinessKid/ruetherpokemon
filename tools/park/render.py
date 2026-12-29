"""Parkkarte zusammensetzen („Imaginelane“): window(px0, py0, w, h) -> (base, top), wie tools/stadt/render.py. 32 Pixel je Feld, 560 x 560 Felder.
Reihenfolge (SCHRITTE): boden (Belag je Klasse und Bereich, Wasser, Kanten) · bewuchs (Wald, Hecken, Dickicht) · verkehr (Markierung, Stellplätze, Autos) ·
bauten (721 Kulissenhäuser aus data/haeuser.json und die benannten Gebäude der JSON) · bahnen (Schienen, Stützen, Schatten) · dinge (Regeln und DINGE) ·
bereiche (ZEICHNE und LICHT der Dateien v_<bereich>.py) · kulissen (die 27 getarnten Türen in die Servicegänge). Anleitung für die Maler: tools/park/NOTES.md.
Alles hängt nur an Weltpixeln und festen Startwerten: gleicher Aufruf, gleiches Bild, Fenster schließen nahtlos an (gerechnet wird mit RAND Pixeln Rand)."""
import functools, json, math, pathlib, sys, zlib
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HIER = pathlib.Path(__file__).resolve().parent
for _p in (str(HIER.parent / "stadt"),):
    if _p not in sys.path: sys.path.append(_p)
sys.path.insert(0, str(HIER))
import karte as K, haeuser as HS, flaechen as F, k_grund, k_wald as KW, k_bau as KU, k_platz as KP, k_bahn as KA, k_kulisse, k_eingang as KE, gaenge_plan      # noqa: E402,F401
import k_boden as KB, k_haeuser as KH, k_gruen as KG, k_hafen as KF, k_mauern as KM                                  # noqa: E402
sys.path[:] = [str(HIER)] + [p for p in sys.path if p != str(HIER)]                                                   # tools/stadt und tools/ibiza hängen sich vorn ein, dort heißen Module gleich

TP, WP, HP = F.TP, F.W * F.TP, F.H * F.TP
RAND, BODENRAND, SEED = 224, 128, 27
BEREICHE = F.BEREICHE
BAUSTEINE = {"bau": KU, "wald": KW, "platz": KP, "gruen": KG, "hafen": KF, "mauern": KM, "boden": KB, "haeuser": KH, "kulisse": k_kulisse}
KOORD_OPT = ("nach", "ecken", "punkte", "linie", "polygon", "plaetze")
LICHTFARBE = {"warm": (255, 210, 122), "kalt": (214, 232, 255), "gelb": (255, 226, 90), "rot": (255, 84, 72), "gruen": (96, 230, 130), "blau": (96, 160, 255), "pink": (255, 95, 162),
              "tuerkis": (80, 224, 214), "orange": (255, 150, 60), "lila": (176, 120, 255), "weiss": (255, 248, 230)}
GEH = (F.PFLASTER, F.ASPHALT, F.STEG, F.RASEN)
k_grund.neu("hofdunkel", k_grund.getoent("gasse", (34, 31, 33), 0.42, 0.82)); k_grund.neu("felsboden", k_grund.getoent("geroell", (58, 60, 48), 0.35, 0.86), "natur")

# ---------------------------------------------------------------- Vorgaben je Bereich (die v_-Dateien überschreiben sie in STIL)
VORGABE = {
    "maschinen": dict(boden=dict(pflaster="russ", gruen="waldboden", hof="hofdunkel", steg="steg", wasser="kanal", rasen="rasen", asphalt="strasse"),
                      flaechen=[("kesselplatz", "backsteinplatz"), ("mini-fabrik", "erde", "pflaster")], bewuchs=dict(gruen=("hof", 1.0), hof=("hof", 0.14)),
                      geschosse=(2, 4), stile={"ziegel": ("backstein", "backstein", "klinker"), "patina": ("backstein", "eisen"), "blech": ("klinker", "eisen", "backstein")}, laterne="mast", stand="los", tisch="metall"),
    "hafen": dict(boden=dict(pflaster="gasse", gruen="hofdunkel", hof="hofdunkel", steg="steg", wasser="wasser", rasen="rasen", asphalt="strasse"),
                  flaechen=[("hansaplatz", "platz_grau")], bewuchs=dict(gruen=("linde", 1.0), hof=("hecke", 0.12)),
                  geschosse=(3, 4), stile={"ziegel": ("fachwerk", "fachwerk", "kontor", "putz"), "schiefer": ("putz", "fachwerk", "kontor", "holz")}, laterne="doppel", stand="obst", tisch="fass"),
    "dschungel": dict(boden=dict(pflaster="lehm", gruen="waldboden", hof="felsboden", steg="steg", wasser="wasser", rasen="rasen", asphalt="strasse"),
                      flaechen=[("tempelplatz", "tempelplatten")], bewuchs=dict(gruen=("dschungel", 1.0), hof=("dschungel", 0.45)),
                      geschosse=(1, 2), stile={"stein": ("fels",), "sandstein": ("tempel",), "stroh": ("lehm", "bambus")}, laterne="mast", stand="batik", tisch="korb"),
    "polar": dict(boden=dict(pflaster="schneeweg", gruen="schnee", hof="schnee", steg="steg", wasser="wasser", rasen="schnee", asphalt="strasse"),
                  flaechen=[("dorfplatz", "schneeplatz")], bewuchs=dict(gruen=("tanne", 0.55), hof=("tanne", 0.30)),
                  geschosse=(1, 3), stile={"schnee": ("blockhaus", "blockhaus", "forschung"), "holz": ("blockhaus",)}, laterne="mast", stand="schmuck", tisch="holz"),
    "rand": dict(boden=dict(pflaster="beton", gruen="waldboden", hof="beton", steg="steg", wasser="wasser", rasen="rasen", asphalt="strasse"),
                 flaechen=[((246, 387, 314, 437), "platz", "pflaster")], bewuchs=dict(gruen=("laub", 1.0), hof=None),
                 geschosse=(1, 2), stile={"blech": ("beton",)}, laterne="modern", stand="obst", tisch="metall"),
}
ALLGEMEIN = dict(haus={}, bahn={})
DACH = {"hafen": {"ziegel": "rotziegel"}}                                         # gemessene Dachart -> Dach des Bereichs
# Benannte Gebäude: Vorgabe je Art und Bereich, darunter Ausnahmen je Kennung. GEBAEUDE der v_-Dateien überschreibt sie (dict) oder ersetzt sie (Funktion)
GEB_STIL = {"maschinen": dict(stil="klinker", schild=(120, 44, 30)), "hafen": dict(stil="kontor", schild=(36, 70, 104)), "dschungel": dict(stil="bambus", schild=(70, 96, 44)),
            "polar": dict(stil="forschung", schild=(60, 96, 132)), "betrieb": dict(stil="modern", schild=(70, 84, 96)), None: dict(stil="eingang", schild=(150, 50, 40))}
GEB_VORGABE = {
    "giesshalle": dict(stil="backstein", dach="shed", winkel=0, zeug=[("schornstein", -.82, -.8), ("schornstein", .3, .5), ("luefter", -.3, -.4), ("luefter", .5, -.6), ("tank", .75, .62)]),
    "turbinenhalle": dict(stil="backstein", dach="shed", zeug=[("schornstein", .88, .75), ("luefter", -.4, -.5), ("luefter", .1, -.5), ("tank", -.75, .5)]),
    "walzwerk": dict(stil="eisen", dach="patina"), "warte-dive": dict(stil="eisen", dach="blech"), "warte-mlc": dict(stil="eisen", dach="glas"), "kesselhaus": dict(stil="backstein", dach="patina", zeug=[("tank", -.5, -.5), ("schornstein", .6, -.5), ("zahnrad", .1, .45)]),
    "dampfkessel": dict(stil="eisen", dach="patina", zeug=[("tank", 0, -.4), ("rohr", 0, .45)]), "schornstein-lounge": dict(stil="backstein", dach="ziegel", zeug=[("schornstein", 0, 0)]), "schaltzentrale": dict(stil="eisen", dach="flach", hoehe=26, zeug=False, schild=None),
    "schmugglergrotte": dict(stil="fels", dach="stein", form="stufe", dichte=2.0, schild=(60, 44, 34)), "markthalle": dict(stil="kontor", dach="glas"), "hafenkneipe": dict(stil="fachwerk", dach="rotziegel"), "kapitaenskajuete": dict(stil="holz", dach="schiefer"),
    "hafenhotel": dict(zeile=dict(linie=((105.94, 218.44), (114.61, 153.44), (145.86, 98.75), (197.34, 71.02)), breit=10.0, tief=13.7), stile=("putz", "kontor", "fachwerk", "putz", "holz"), daecher=("schiefer", "rotziegel", "schiefer")), "leuchtturm": dict(stil="fels", dach="stein", hoehe=20, zeug=False, turm=True),
    "pyramide": dict(stil="tempel", dach="stufen", hoehe=44, zeug=[("busch", -.7, -.5), ("busch", .75, .3), ("palme", -.5, .8), ("busch", .2, -.85)], schild=(150, 104, 40)),
    "inka-station": dict(stil="bambus", dach="stroh"), "familien-station": dict(stil="bambus", dach="stroh"), "expeditionscafe": dict(stil="lehm", dach="stroh"), "medizin-2": dict(stil="putz", dach="stroh"),
    "polarhalle": dict(stil="gletscher", dach="eis", zeug=["tanne"] * 9, schild=(20, 60, 100)), "polarhotel": dict(stil="forschung", teile=(4, 3), daecher=("schnee", "flach", "schnee", "schnee", "blech")), "forschungsstation": dict(stil="forschung", dach="schnee"),
    "kassen": dict(stil="eingang", dach="ziegel", form="sattel"), "medizin-1": dict(stil="eingang", dach="ziegel", form="sattel"), "sanitaet": dict(stil="modern", dach="rotziegel"), "zentrale": dict(stil="modern", dach="flach", zeug=["solar", "solar", "mast", "klima"]),
}


def _h(*a): return zlib.crc32(repr(a).encode())


# ---------------------------------------------------------------- Bereichsdateien
@functools.lru_cache(None)
def bereich_datei(name):
    f = HIER / f"v_{name}.py"                                                     # über den Pfad: tools/stadt hat auch eine v_hafen.py
    if not f.exists(): return None
    import importlib.util
    spec = importlib.util.spec_from_file_location("v_" + name, f); m = importlib.util.module_from_spec(spec); sys.modules["v_" + name] = m; spec.loader.exec_module(m); return m


def aus(name, was, leer):
    v = getattr(bereich_datei(name), was, None); return leer if v is None else v


@functools.lru_cache(None)
def stil(name):
    """Vorgaben eines Bereichs: ALLGEMEIN, darüber VORGABE, darüber STIL der Bereichsdatei (dicts werden zusammengelegt, flaechen angehängt)"""
    s = {k: (dict(v) if isinstance(v, dict) else v) for k, v in ALLGEMEIN.items()}
    for q in (VORGABE[name], aus(name, "STIL", {})):
        for k, v in q.items():
            if k == "flaechen": s[k] = list(s.get(k, ())) + list(v)
            elif isinstance(v, dict) and isinstance(s.get(k), dict): s[k] = {**s[k], **v}
            else: s[k] = v
    return s


def _weg(name, regel, fx=-9, fy=-9):
    """Entfällt eine Regel an dieser Stelle? WEG = ['laterne', ('laterne', x, y), ('auto', x0, y0, x1, y1), …] der Bereichsdatei"""
    for e in aus(name, "WEG", ()):
        if e == regel: return True
        if isinstance(e, (tuple, list)) and e[0] == regel:
            if len(e) == 3 and abs(e[1] - fx) <= 1.01 and abs(e[2] - fy) <= 1.01: return True
            if len(e) == 5 and e[1] <= fx <= e[3] and e[2] <= fy <= e[4]: return True
    return False


@functools.lru_cache(None)
def orte():
    """Orte der Spielkarte mit ihren Stellen (js/ibiza/orte/park.gen.js, geschrieben von tools/park/spiel.py): 'park.<kennung>' -> {name, rect, kind, tags, spots}"""
    t = (K.ROOT / "js/ibiza/orte/park.gen.js").read_text(encoding="utf-8"); return json.loads("{" + t[t.index("{") + 1:t.rindex(",\n}")] + "}")


_gemeldet = set()


def _melde(text):
    if text not in _gemeldet: _gemeldet.add(text); print("  !", text, file=sys.stderr)


# ---------------------------------------------------------------- das Fenster
class Fenster:
    """Ein Ausschnitt beim Zeichnen. Koordinaten der Bereichsdateien sind FELDER der Karte (x.5 = Feldmitte); px() rechnet in Bildpixel um.
      x0, y0, w, h     Ausschnitt in Weltpixeln (mit Rand)        kern = (px0, py0, w, h) der bestellte Ausschnitt
      klasse           Bodenklasse je Pixel (F.WASSER …)          bereich  Nummer in F.BEREICHE je Pixel
      begehbar         bool je Pixel: das Feld ist begehbar       licht    Liste der Lichter (Weltpixel)"""

    def __init__(self, px0, py0, w, h):
        self.kern = (px0, py0, w, h); self.x0 = (px0 - RAND) // TP * TP; self.y0 = (py0 - RAND) // TP * TP
        self.w = -(-(px0 + w + RAND - self.x0) // TP) * TP; self.h = -(-(py0 + h + RAND - self.y0) // TP) * TP; self.licht = []; self.klasse = self.bereich = self.begehbar = None

    def px(self, fx, fy): return int(math.floor(fx * TP + .5)) - self.x0, int(math.floor(fy * TP + .5)) - self.y0
    def P(self, pts): return [self.px(*p[:2]) for p in pts]
    def pm(self, x, y): return self.px(x / K.FELD_M, y / K.FELD_M)                # aus Metern der JSON
    def feld(self, bx, by): return (bx + self.x0) / TP, (by + self.y0) / TP

    def drin(self, fx, fy, rand=5):
        """liegt die Stelle (Felder) im Ausschnitt oder höchstens `rand` Felder daneben?"""
        return self.x0 - rand * TP <= fx * TP <= self.x0 + self.w + rand * TP and self.y0 - rand * TP <= fy * TP <= self.y0 + self.h + rand * TP

    def sieht(self, x0, y0, x1, y1, rand=2):
        """schneidet das Rechteck (Felder) den Ausschnitt?"""
        return (x1 + rand) * TP > self.x0 and (x0 - rand) * TP < self.x0 + self.w and (y1 + rand) * TP > self.y0 and (y0 - rand) * TP < self.y0 + self.h

    def maske(self, name): return self.bereich == BEREICHE.index(name)

    def flaeche(self, form):
        """bool je Pixel: Rechteck (x0, y0, x1, y1) in Feldern, Vieleck [(x, y), …] in Feldern oder Umriss eines Orts (Kennung)"""
        if isinstance(form, str): form = K.orte()[form]["umriss"]
        if not isinstance(form[0], (int, float)): return F.polygon_px(form, self.x0, self.y0, self.w, self.h)
        m = np.zeros((self.h, self.w), bool); (ax, ay), (bx, by) = self.px(*form[:2]), self.px(*form[2:]); m[max(0, ay):max(0, by), max(0, ax):max(0, bx)] = True; return m

    def ding(self, base, top, name, fx, fy, **opt):
        """Einen Baustein setzen: name mit Modul ('bau:schornstein', 'gruen:bank', 'platz:auto') oder ohne; (fx, fy) in Feldern, opt wie beim Baustein (Längen in Pixeln; nach, ecken, punkte, linie, polygon, plaetze in Feldern)"""
        opt = {k: (self.px(*v) if k == "nach" else self.P(v)) if k in KOORD_OPT else v for k, v in opt.items() if k != "z"}
        return baustein(name)(base, top, *self.px(fx, fy), **opt)

    def bau(self, base, top, liste, sperre=True):
        """Körper wie k_bau.bauten, alle Maße in FELDERN: polygon=[(x, y), …] oder mitte=(x, y), lang, breit; hoehe in Pixeln, tueren=[x, …] in Feldern. sperre=True: Wege bleiben frei"""
        out = []
        for e in liste:
            e = dict(e)
            if "polygon" in e: e["polygon"] = [(x * TP, y * TP) for x, y in e["polygon"]]
            else: e["mitte"] = tuple(v * TP for v in e["mitte"]); e["lang"] *= TP; e["breit"] *= TP
            if "tueren" in e: e["tueren"] = [x * TP for x in e["tueren"]]
            e.setdefault("key", ("frei", repr(sorted((k, repr(v)) for k, v in e.items())), bool(sperre))); e["versatz"] = (self.x0, self.y0); out.append(e)
        ang = KU.bauten(base, top, out, _sperre if sperre else None)
        for a in ang: _nachtlicht(self, a)
        return ang

    def leuchte(self, fx, fy, art="laterne", farbe="warm", r=2.6, **mehr):
        """Ein Licht für die Nacht (js/ibiza/park/licht.gen.js). art: laterne (Schein am Boden und Lichtpunkt), fenster, schrift (Rechteck b x h Pixel mit Schein), kette (nach=(x, y)), kerze, feuer (blinkt).
        farbe: Name aus LICHTFARBE oder (r, g, b). r: Radius des Scheins in Feldern. mehr: b, h (Pixel), nach=(x, y) Felder, ab='HH:MM', bis='HH:MM', blink=ms"""
        e = dict(x=int(round(fx * TP)), y=int(round(fy * TP)), art=art, farbe=farbe, r=r, **mehr)
        if "nach" in e: e["nach"] = (int(round(e["nach"][0] * TP)), int(round(e["nach"][1] * TP)))
        self.licht.append(e)


@functools.lru_cache(None)
def baustein(name):
    """Funktion (base, top, x, y, **opt) zu einem Bausteinnamen; ohne Modul wird in der Reihenfolge von BAUSTEINE gesucht"""
    if ":" in name:
        mod, n = name.split(":", 1)
        if n not in BAUSTEINE[mod].KATALOG: raise KeyError(f"Baustein {name!r} gibt es nicht (python tools/park/bake.py bausteine {mod})")
        return BAUSTEINE[mod].KATALOG[n]
    da = [m for m in BAUSTEINE if name in BAUSTEINE[m].KATALOG]
    if not da: raise KeyError(f"Baustein {name!r} gibt es nicht (python tools/park/bake.py bausteine)")
    return BAUSTEINE[da[0]].KATALOG[name]


# ---------------------------------------------------------------- 1. Boden
def _felder(fe, feld):
    ys = np.clip(np.arange(fe.y0 // TP, (fe.y0 + fe.h) // TP), 0, F.H - 1); xs = np.clip(np.arange(fe.x0 // TP, (fe.x0 + fe.w) // TP), 0, F.W - 1); return np.repeat(np.repeat(feld[np.ix_(ys, xs)], TP, 0), TP, 1)


@functools.lru_cache(None)
def _tiefe():
    k = F.feldklasse(); return ndi.distance_transform_edt((k == F.WASSER) | (k == F.STEG)).astype(np.float32)


def _boden(fe, base, malen=True):
    fe.klasse = F.klassen_px(fe.x0, fe.y0, fe.w, fe.h); fe.bereich = F.bereich_px(fe.x0, fe.y0, fe.w, fe.h); fe.begehbar = _felder(fe, F.begehbar())
    if not malen: return
    for n in BEREICHE: stil(n)                                                    # lädt alle v_-Dateien: Sie melden eigene Beläge an, bevor hier gezählt wird
    nr = {n: i for i, n in enumerate(sorted(KB.FUELLER))}; Kb = np.zeros(fe.klasse.shape, np.int16)       # Nummer je Belag, für jedes Fenster gleich
    for i, n in enumerate(BEREICHE):
        vm = fe.bereich == i
        if not vm.any(): continue
        st = stil(n)
        for c, name in enumerate(F.NAMEN):
            m = vm & (fe.klasse == c)
            if m.any(): Kb[m] = nr[st["boden"][name]]
        for form, belag, *nur in st["flaechen"]:
            u = K.orte()[form]["umriss"] if isinstance(form, str) else form
            if isinstance(u[0], (int, float)): kiste = u
            else: kiste = (min(p[0] for p in u), min(p[1] for p in u), max(p[0] for p in u), max(p[1] for p in u))
            if not fe.sieht(*kiste): continue
            m = fe.flaeche(form) & vm & (np.isin(fe.klasse, [F.NAMEN.index(q) for q in nur]) if nur else np.isin(fe.klasse, GEH))
            if m.any(): Kb[m] = nr[belag]
    px0, py0, w, h = fe.kern; ax, ay = max(0, px0 - BODENRAND - fe.x0), max(0, py0 - BODENRAND - fe.y0); bx, by = min(fe.w, px0 + w + BODENRAND - fe.x0), min(fe.h, py0 + h + BODENRAND - fe.y0)
    sub = np.zeros((by - ay, bx - ax, 4), np.uint8); sub[..., 3] = 255; Ks = Kb[ay:by, ax:bx]; da = set(np.unique(Ks).tolist())
    tiefe = F.hoch(_tiefe(), fe.x0 + ax, fe.y0 + ay, bx - ax, by - ay) * TP
    KB.boden(sub, Ks, {i: n for n, i in nr.items() if i in da}, seed=SEED, ox=fe.x0 + ax, oy=fe.y0 + ay, tiefe=tiefe, aufkarte=np.zeros(Ks.shape, np.int8)); base.paste(Image.fromarray(sub), (ax, ay))


# ---------------------------------------------------------------- 2. Bewuchs
@functools.lru_cache(None)
def _hauspoly():
    """Grundrisse aller Häuser und Gebäude in Feldern mit ihrer Kiste"""
    out = [(HS.ecken(h), h["zone"], h["nr"]) for h in HS.laden()]; out = [(u, z, stil(z if z in BEREICHE else "rand")["haus"].get(nr, {}).get("weg")) for u, z, nr in out]
    return [(u, (min(p[0] for p in u), min(p[1] for p in u), max(p[0] for p in u), max(p[1] for p in u))) for u in [u for u, _, w in out if not w] + [K.orte()[k]["umriss"] for k in HS.BENANNT]]


def hausmaske(fe):
    """bool je Pixel: unter einem Haus oder Gebäude (Grundriss)"""
    from PIL import ImageDraw
    im = Image.new("1", (fe.w, fe.h), 0); d = ImageDraw.Draw(im)
    for u, k in _hauspoly():
        if fe.sieht(*k): d.polygon(fe.P(u), fill=1)
    return np.asarray(im)


def _bewuchs(fe, base, top):
    haus = hausmaske(fe)
    nah = ndi.binary_dilation(fe.begehbar[::8, ::8], iterations=6); nah = np.repeat(np.repeat(nah, 8, 0), 8, 1)      # Kronen, unter denen jemand gehen kann, liegen in top, der Rest des Walds in base
    for i, n in enumerate(BEREICHE):
        vm = fe.bereich == i
        if not vm.any(): continue
        for klasse, art in stil(n)["bewuchs"].items():
            if not art or _weg(n, "bewuchs") or _weg(n, "bewuchs-" + klasse): continue
            art, dichte = art if isinstance(art, (tuple, list)) else (art, 1.0); m = vm & (fe.klasse == F.NAMEN.index(klasse)) & ~fe.begehbar & ~haus
            for e in stil(n).get("lichtung", ()): m &= ~fe.flaeche(e)
            if m.any(): KW.setze(base, top, m, art, seed=SEED + i, ox=fe.x0, oy=fe.y0, oben=nah, dichte=KW.ARTEN[art]["dichte"] * dichte)


# ---------------------------------------------------------------- 3. Verkehr
@functools.lru_cache(None)
def stellplaetze():
    """[(x, y, art, Auto: Startwert oder None)] in Feldern: der Besucherparkplatz mit seinen 3.500 Stellen aus dem Ortsverzeichnis, die drei kleinen Plätze nach demselben Muster; Lücken sind Bauminseln"""
    out = []; besuch = orte()["park.parkplatz"]["spots"]["parkplatz"]; reihen = {}
    for x, y, *_ in besuch: reihen.setdefault(y, []).append(x)
    for y, xs in sorted(reihen.items()):
        xs = sorted(xs); st = round(min(b - a for a, b in zip(xs, xs[1:])), 3)
        for a, b in zip(xs, xs[1:] + [None]):
            out.append((a, y, "frei"))
            if b and 1.5 * st < b - a < 2.5 * st: out.append((round(a + (b - a) / 2, 2), y, "insel" if _h(a, y) % 5 < 2 else "sperr"))
    for k in ("hotelparkplatz", "polarparkplatz", "personalparkplatz"):
        x0, y0, x1, y1 = K.orte()[k]["rect"]; y = y0 + 4.5; j = 0
        while y < y1 - 2:
            for i in range(int((x1 - x0 - 5) / 1.953)):
                x = round(x0 + 3.5 + i * 1.953, 2)
                if x + 1 < x1 - 1: out.append((x, round(y, 2), "insel" if (i + j * 5) % 17 == 9 else "frei"))
            y += 3.9 if j % 2 else 8.6; j += 1
    laden = 0
    fertig = []
    for x, y, art in out:
        if art == "frei" and x < 100 and y < 450 and laden < 200 and y > 430: art = "laden"; laden += 1
        if art == "frei" and 262 < x < 298 and 434 < y < 446: art = "rolli"
        fertig.append((x, y, art, _h("auto", x, y) % 99991 if art != "insel" and art != "sperr" and _h("voll", x, y) % 100 < 84 else None))
    return fertig


def _verkehr(fe, base, top):
    L = F.fahrlinien(); asphalt = fe.klasse == F.ASPHALT
    if asphalt.any():
        for name, l in L.items():
            pts = l + l[:1] if name == "ring" else l
            KP.mittellinie(base, [fe.px(*p) for p in pts], *((62, 100, 4) if name == "ring" else (90, 120, 7)), maske=asphalt)
    vor = [e for e in stellplaetze() if fe.drin(e[0], e[1], 3)]
    for x, y, art, a in vor:
        n = F.bereich_von(x, y)
        if not _weg(n, "stellplatz", x, y): KP.stellplatz(base, top, *fe.px(x, y), seed=_h(x, y) % 997, art=art)
    for x, y, art, a in vor:
        if a is not None and not _weg("rand", "auto", x, y): KP.auto(base, top, *fe.px(x + (a % 7 - 3) * .012, y + (a % 11 - 5) * .02), seed=a, richtung=270 if a % 3 else 90)


# ---------------------------------------------------------------- 4. Bauten
@functools.lru_cache(None)
def _benannt_poly(): return [(k, K.orte()[k]["umriss"], K.orte()[k]["rect"]) for k in HS.BENANNT]


def _sperre(x0, y0, w, h):
    """begehbare Flächen und Wasser: dort steht kein Körper (Weltpixel)"""
    return F.sperre_px(x0, y0, w, h)


def _sperre_geb(x0, y0, w, h):
    """für benannte Gebäude: Ihr Umriss ist genau; nur wo ein Weg der Karte hineinläuft, gilt seine geglättete Kante. Türfelder dürfen unter dem Gebäude liegen"""
    ys, xs = np.arange(y0, y0 + h) // TP, np.arange(x0, x0 + w) // TP; k = _einschnitt()[np.ix_(np.clip(ys, 0, F.H - 1), np.clip(xs, 0, F.W - 1))]
    return k & F.wege_roh_px(x0, y0, w, h) if k.any() else k


@functools.lru_cache(None)
def _einschnitt():
    m = F.begehbar() & F.benannt()
    for t in K.tueren(): m[t["feld"][1], t["feld"][0]] = False
    return ndi.binary_dilation(m, np.ones((3, 3), bool))


def _sperre_haus(x0, y0, w, h):
    m = F.sperre_px(x0, y0, w, h)
    for k, u, r in _benannt_poly():
        if (r[2] + 1) * TP > x0 and r[0] * TP < x0 + w and (r[3] + 1) * TP > y0 and r[1] * TP < y0 + h: m |= F.polygon_px(u, x0, y0, w, h)
    return m


@functools.lru_cache(None)
def _bahn_ueber():
    """Hausnummer -> tiefste Schienenhöhe im Freien über seinem Grundriss (Meter)"""
    b = HS.besitz(); out = {}
    for k in FREIE_BAHNEN:
        for x, y, h, *_ in KA.punkte(k):
            v = int(b[int(y // TP), int(x // TP)]) if 0 <= x < WP and 0 <= y < HP else 0
            if v > 0: nr = HS.laden()[v - 1]["nr"]; out[nr] = min(out.get(nr, 1e9), float(h))
    return out


@functools.lru_cache(None)
def hausliste():
    """Kulissenhäuser als Einträge für k_bau, in Weltpixeln: [(box, bereich, eintrag)]"""
    out = []
    for h in HS.laden():
        n = h["zone"] if h["zone"] in BEREICHE else "rand"; st = stil(n); o = st["haus"].get(h["nr"], {})
        if o.get("weg"): continue
        s = _h("haus", h["nr"]); lo, hi = st["geschosse"]; stile = st["stile"].get(h["dach"]) or next(iter(st["stile"].values()))
        e = dict(mitte=(h["mitte"][0] * TP, h["mitte"][1] * TP), lang=h["lang"] * TP + 12, breit=h["breit"] * TP + 12, winkel=h["winkel"], stil=stile[s % len(stile)], dach=DACH.get(n, {}).get(h["dach"], h["dach"]), geschosse=lo + (s >> 8) % (hi - lo + 1), seed=s % 9973)
        for k, v in o.items(): e[k] = (v[0] * TP, v[1] * TP) if k == "mitte" else v * TP if k in ("lang", "breit") else [x * TP for x in v] if k == "tueren" else v
        frei = _bahn_ueber().get(h["nr"])
        if frei and "geschosse" in e and not e.get("hoehe"):                      # unter einer Bahn endet das Haus 1,5 m tiefer als die Schiene
            while e["geschosse"] > 1 and KU.EG + KU.OG * (e["geschosse"] - 1) > KU.hoehe_px(frei - 1.5): e["geschosse"] -= 1
        e["key"] = ("haus", h["nr"]); r = math.hypot(e["lang"], e["breit"]) / 2 + 40; x, y = e["mitte"]; out.append(((x - r, y - r, x + r, y + r), n, e))
    return out


def geb_angaben(k):
    """Angaben zu einem benannten Gebäude: Vorgabe des Bereichs, der Kennung, dann GEBAEUDE der Bereichsdatei. Funktion statt dict = zeichnet selbst; None = nichts"""
    o = K.orte()[k]; n = bereich_von_ort(k); v = aus(n, "GEBAEUDE", {}).get(k, {})
    if v is None or callable(v): return v
    return {**GEB_STIL.get(o["zone"], GEB_STIL[None]), **({"stil": "tempel" if o["zone"] == "dschungel" else "eingang" if o["zone"] in ("maschinen", None) else GEB_STIL[o["zone"]]["stil"]} if o["art"] == "eingang" else {}), **GEB_VORGABE.get(k, {}), **v}


def bereich_von_ort(k):
    z = K.orte()[k]["zone"]; return z if z in BEREICHE else "rand"


@functools.lru_cache(None)
def tuerlage():
    """je Tür: (kennung, x, y, Seite des Hauses von der Tür aus gesehen: 'o' oben, dann sitzt sie sichtbar in der Südfassade, 'u' unten, 'l' links, 'r' rechts). Vor der Tür liegt der Weg"""
    g = F.begehbar(); T = {tuple(t["feld"]) for t in K.tueren()}; frei = lambda x, y: 0 <= x < F.W and 0 <= y < F.H and bool(g[y, x]) and (x, y) not in T
    return [(t["kennung"], x, y, next((s for s, dx, dy in (("o", 0, 1), ("l", 1, 0), ("r", -1, 0), ("u", 0, -1)) if frei(x + dx, y + dy)), "o")) for t in K.tueren() for x, y in [t["feld"]]]


TORE = ("tor", "tor-hafen", "tor-schlucht", "tor-dschungel", "tor-eis", "tor-kohle")


@functools.lru_cache(None)
def torteile(k):
    """feste Teile eines Tors links und rechts vom Durchgang: [(Mitte x, y in Feldern, Felder)]"""
    m = (HS.benannt_feld() == HS.BENANNT.index(k) + 1) & ~F.begehbar(); lab, n = ndi.label(m); return [(float(np.nonzero(lab == q)[1].mean() + .5), float(np.nonzero(lab == q)[0].mean() + .5), int((lab == q).sum())) for q in range(1, n + 1) if (lab == q).sum() >= 8]


@functools.lru_cache(None)
def gebaeudeliste():
    """Benannte Gebäude als Einträge für k_bau, in Weltpixeln: [(box, kennung, [einträge] | Funktion)]"""
    out = []
    for k in HS.BENANNT:
        o = K.orte()[k]; a = geb_angaben(k)
        if a is None: continue
        u = [(x * TP, y * TP) for x, y in o["umriss"]]; box = (min(p[0] for p in u) - 60, min(p[1] for p in u) - 60, max(p[0] for p in u) + 60, max(p[1] for p in u) + 60)
        if callable(a): out.append((box, k, a)); continue
        a = dict(a); hoehe = a.pop("hoehe", None) or KU.hoehe_px(o["hoehe"] or 5); seed = a.pop("seed", _h("geb", k) % 9973); daecher = a.pop("daecher", None); stile = a.pop("stile", None); teile = a.pop("teile", None); zeile = a.pop("zeile", False); a.pop("turm", None); a.pop("bogen", None)
        tu = [((x + .5) * TP, (y + 1) * TP) for kk, x, y, s in tuerlage() if kk == k and s == "o" and k not in KE.TUEREN]; schild = a.pop("schild", None); L = []
        if tu: a.update(tueren=[t[0] for t in tu], tuer_y=tu[0][1], schild=schild)
        def teil(poly, j, **mehr):
            e = {**a, "polygon": poly, "hoehe": hoehe, "seed": seed + j * 17, "key": ("geb", k, j), **mehr}
            if daecher: e["dach"] = daecher[j % len(daecher)]
            if stile: e["stil"] = stile[j % len(stile)]
            L.append(e)
        if zeile:                                                                 # Häuserzeile in einem Umriss (Hafenhotel): Häuser von `breit` Feldern entlang der Linie, `tief` Felder nach innen (rechts der Laufrichtung)
            j = 0; l = zeile["linie"]
            for A, B in zip(l, l[1:]):
                L_ = math.dist(A, B); n = max(1, int(round(L_ / zeile["breit"]))); ex, ey = (B[0] - A[0]) / L_, (B[1] - A[1]) / L_; nx, ny = -ey * zeile["tief"], ex * zeile["tief"]
                for t in range(n):
                    p, q = [(A[0] + ex * L_ * s_ / n, A[1] + ey * L_ * s_ / n) for s_ in (t, t + 1)]; v = [p, q, (q[0] + nx, q[1] + ny), (p[0] + nx, p[1] + ny)]
                    teil([(x * TP, y * TP) for x, y in v], j, innen=u, winkel=math.degrees(math.atan2(ny, nx)) % 180, zeug=["schornstein", "gaube", "gaube"][:1 + j % 3]); j += 1
        elif teile and len(u) == 4:
            f = lambda s, t: tuple((u[0][d] * (1 - s) + u[1][d] * s) * (1 - t) + (u[3][d] * (1 - s) + u[2][d] * s) * t for d in (0, 1)); nx, ny = teile
            for r in range(ny):
                for c in range(nx): teil([f(c / nx, r / ny), f((c + 1) / nx, r / ny), f((c + 1) / nx, (r + 1) / ny), f(c / nx, (r + 1) / ny)], r * nx + c)
        elif k in TORE:                                                           # Der Weg teilt das Tor, jeder Teil ist ein eigener Körper
            for j, (mx, my, n) in enumerate(torteile(k)): teil(u, j, teil=(mx * TP, my * TP))
        else: teil(u, 0)
        out.append((box, k, L))
    return out


def _nachtlicht(fe, a):
    if a is None: return
    for x, y in a["fenster"]: fe.licht.append(dict(x=x + fe.x0, y=y + fe.y0, art="fenster"))
    for x, y in a["tueren"]: fe.licht.append(dict(x=x + fe.x0, y=y + fe.y0, art="laterne", farbe="warm", r=2.2))


def _bauten(fe, base, top):
    sicht = lambda b: b[2] > fe.x0 - 40 and b[0] < fe.x0 + fe.w + 40 and b[3] > fe.y0 - 40 and b[1] < fe.y0 + fe.h + 40; v = (fe.x0, fe.y0)
    L = [({**e, "versatz": v}) for box, n, e in hausliste() if sicht(box)]; nach = []
    haus = KU.bauten(base, top, L, _sperre_haus) if L else []
    G = []
    for box, k, l in gebaeudeliste():
        if not sicht(box): continue
        if callable(l): nach.append((k, l))
        else: G += [{**e, "versatz": v} for e in l]
    tor = lambda e: e["key"][1] in TORE; geb = (KU.bauten(base, top, [e for e in G if not tor(e)], _sperre_geb) if G else []) + KU.bauten(base, top, [e for e in G if tor(e)], _sperre)
    for a in haus + geb: _nachtlicht(fe, a)
    for k, fn in nach: fn(base, top, fe, K.orte()[k])
    for k, fn in SONDER.items():
        r = K.orte()[k]["rect"]
        if fe.sieht(*r, rand=20) and not callable(aus(bereich_von_ort(k), "GEBAEUDE", {}).get(k)) and not _weg(bereich_von_ort(k), "sonder-" + k): fn(fe, base, top, K.orte()[k])


def _leuchtturm(fe, base, top, o):
    x, y = fe.px((o["rect"][0] + o["rect"][2] + 1) / 2, (o["rect"][1] + o["rect"][3] + 1) / 2 + 1.2); KU.turm(base, top, x, y); fe.licht.append(dict(x=x + fe.x0, y=y + fe.y0 - 452, art="feuer", farbe="weiss", r=9.0, blink=4000))


def _schaltzentrale(fe, base, top, o):
    cx, cy = (o["rect"][0] + o["rect"][2] + 1) / 2, (o["rect"][1] + o["rect"][3] + 1) / 2
    for dx, dy, R, z, m in ((3.6, -2.2, 92, 16, "eisen"), (-1.6, -1.0, 150, 22, "messing"), (4.4, 2.6, 58, 12, "kupfer")): KU.zahnrad(base, top, *fe.px(cx + dx, cy + dy), R=R, zaehne=z, metall=m)
    for dx, dy in ((-7.4, 4.0), (-5.6, 4.2)): KU.schornstein(base, top, *fe.px(cx + dx, cy + dy), gross=2.2)
    fe.leuchte(cx - 1.6, cy - 1, "laterne", "orange", 6.0)


def _tor(fe, base, top, o):
    """Bögen über dem Durchgang (nur top, darunter geht man durch): kurze Tore einen in der Mitte, lange Gänge alle 6 Felder einen, der Boden dazwischen liegt im Schatten"""
    k = next(q for q in TORE if K.orte()[q]["name"] == o["name"]); u = [np.array(p) for p in o["umriss"]]; t = torteile(k); a = geb_angaben(k)
    if len(t) < 2: return
    m, geh, s1, s2 = sum(u) / 4, F.begehbar(), u[1] - u[0], u[2] - u[1]
    def offen(l, q):                                                              # wie viel Weg liegt vor den beiden Enden, wenn der Durchgang entlang l läuft?
        L = math.hypot(*l); return sum(bool(geh[int(p[1]), int(p[0])]) for e in (-1, 1) for v in np.linspace(-.5, .5, 15) for p in [m + l * e * (.5 + 1.2 / L) + q * v])
    q, l = (s1, s2) if offen(s2, s1) >= offen(s1, s2) else (s2, s1); L, B = math.hypot(*l), math.hypot(*q); el, eq = l / L, q / B; n = max(1, int(round(L / 6.0))); boegen = []
    for i in range(n):
        z = 0.0 if n == 1 else -L / 2 + 1.6 + (L - 3.2) * i / (n - 1); w = [v for v in np.arange(-B / 2, B / 2, .25) for p in [m + el * z + eq * v] if geh[int(p[1]), int(p[0])]]
        if w: boegen.append((m + el * z + eq * (min(w) + max(w)) / 2, max(w) - min(w)))
    sh = fe.flaeche(o["umriss"]) & fe.begehbar
    if sh.any() and L > 8: KB.schatte(base, sh)
    dach = a.get("dach") or {"tempel": "sandstein", "eingang": "patina", "forschung": "schnee", "kontor": "schiefer"}.get(a["stil"], "schiefer"); L_ = []
    for i, (p, b) in enumerate(boegen): L_.append(dict(mitte=(float(p[0]) * TP, float(p[1] - .4) * TP), lang=b * TP + 90, breit=112, winkel=math.degrees(math.atan2(eq[1], eq[0])) % 180, stil=a["stil"], dach=dach, form="sattel", hoehe=38, zeug=False, seed=5 + i, key=("bogen", k, i), versatz=(fe.x0, fe.y0)))
    KU.bauten(top, top, L_)
    for p, b in boegen:
        for v in (-b / 2 - .4, b / 2 + .4): fe.leuchte(float(p[0] + eq[0] * v), float(p[1] + eq[1] * v), "laterne", "orange" if o["zone"] == "maschinen" else "kalt" if o["zone"] == "polar" else "warm", 3.0)
    if k == "tor":                                                                # sieben ineinandergreifende Zahnräder, das größte 6 m
        for dx, dy, R, z, me in ((-5.0, .2, 30, 11, "messing"), (-3.6, .7, 26, 10, "blech"), (-2.2, -.2, 38, 13, "messing"), (0, .3, 75, 20, "kupfer"), (2.2, -.2, 38, 13, "messing"), (3.6, .7, 26, 10, "blech"), (5.0, .2, 30, 11, "messing")): KU.zahnrad(base, top, *fe.px(m[0] + dx - .5, m[1] + dy - .6), R=R, zaehne=z, metall=me, ebene="top")


def _heli(fe, base, top, o):
    x, y = (o["rect"][0] + o["rect"][2] + 1) / 2, (o["rect"][1] + o["rect"][3] + 1) / 2; KP.helipad(base, top, *fe.px(x, y))
    for i in range(0, 16, 2): fe.leuchte(x + 7.8 * math.cos(math.pi * i / 8), y + 7.8 * math.sin(math.pi * i / 8), "laterne", "gruen", .8)


SONDER = {"leuchtturm": _leuchtturm, "schaltzentrale": _schaltzentrale, "heli": _heli, **{k: _tor for k in TORE}}


# ---------------------------------------------------------------- 5. Bahnen
FREIE_BAHNEN = tuple(b["id"] for b in K.bahnen() if not b["in_halle"])


@functools.lru_cache(None)
def _geb_hoehe():
    """Höhe des benannten Gebäudes je Feld in Metern (0 = keins)"""
    b = HS.benannt_feld(); h = np.zeros(len(HS.BENANNT) + 1, np.float32); h[1:] = [K.orte()[k]["hoehe"] or 0 for k in HS.BENANNT]; return h[b]


def verdeckt(x, y, hoehe):
    if not (0 <= x < F.W and 0 <= y < F.H): return True
    g = float(_geb_hoehe()[int(y), int(x)]); return g > 0 and hoehe < g + .5


@functools.lru_cache(None)
def stuetzen(kennung):
    """[(x, y, winkel, höhe)] in Feldern: alle 7 bis 9 Felder eine Stütze, nur wo beide Füße auf Grün oder Hinterhof stehen (nie Weg, Haus, Gebäude, Wasser)"""
    P = KA.punkte(kennung); kl = F.feldklasse(); b = HS.besitz(); seil = KA.FARBEN[kennung].get("art") == "seil"; weit = (11 if seil else 7.5) * TP; out = []; naechste = 0.0
    frei = np.isin(kl, (F.GRUEN, F.HOF)) & (b == 0) & ~ndi.binary_dilation(F.begehbar())
    ok = lambda x, y: 0 <= x < F.W * TP and 0 <= y < F.H * TP and frei[int(y // TP), int(x // TP)]
    for x, y, h, w, s in P:
        if s < naechste or h < 2.0 or verdeckt(x / TP, y / TP, h): continue
        e = 0 if seil else KA.SPUR + 14 + min(16, h * .8)
        if all(ok(x - math.sin(w) * v, y + math.cos(w) * v) for v in (-e, e)): out.append((x / TP, y / TP, float(w), float(h))); naechste = s + weit
    return out


def _bahnen(fe, base, top):
    da = [b for b in FREIE_BAHNEN if not _weg("rand", b)]; m = np.zeros((fe.h, fe.w), bool); farben = {k: v for n in BEREICHE for k, v in stil(n)["bahn"].items()}
    for b in da: m |= KA.schattenmaske(b, fe.x0, fe.y0, fe.w, fe.h, verdeckt)
    if m.any(): KB.schatte(base, m)
    for b in sorted(da, key=lambda b: KA.punkte(b)[:, 2].mean()): KA.zeichne(base, top, b, fe.x0, fe.y0, verdeckt, stuetzen(b), farben.get(b))


# ---------------------------------------------------------------- 6. Dinge nach Regeln
def _duenn(kand, abstand):
    netz = {}; out = []
    for c in kand:
        gx, gy = int(c[0] // abstand), int(c[1] // abstand)
        if any(max(abs(c[0] - q[0]), abs(c[1] - q[1])) < abstand for a in (-1, 0, 1) for b in (-1, 0, 1) for q in netz.get((gx + a, gy + b), ())): continue
        netz.setdefault((gx, gy), []).append(c); out.append(c)
    return out


@functools.lru_cache(None)
def regeln():
    """Möbel nach Regeln für die ganze Karte: [(regel, baustein, x, y, opt)] in Feldern. Regeln: laterne (Feldecken am Wegrand alle 9 Felder, dazu die gecko-Stellen), bank (sitz der Plätze), tisch (sitz der Lokale),
    muelleimer, stand (mobile Stände), notausgang. Festes steht nie auf der Mitte eines begehbaren Felds, außer an einer Stelle des Ortsverzeichnisses."""
    kl = F.feldklasse(); geh = F.begehbar(); out = []; pf = (kl == F.PFLASTER) & geh; ecke = pf[:-1, :-1] & pf[1:, :-1] & pf[:-1, 1:] & pf[1:, 1:]; dist = ndi.distance_transform_edt(pf); rand = ecke & (dist[1:, 1:] >= 1.3) & (dist[1:, 1:] < 2.5)
    fest = [(round(p[0] - .5), round(p[1] - .5)) for o in orte().values() for p in o["spots"].get("gecko", ())]; tab = {(x, y) for x, y in fest}; ohne = np.zeros(pf.shape, bool)
    for k in TORE + ("heli",): r = K.orte()[k]["rect"]; ohne[max(0, r[1] - 1):r[3] + 2, max(0, r[0] - 1):r[2] + 2] = True
    kand = [(float(x + 1), float(y + 1)) for x, y in fest if 0 < x < F.W - 1 and 0 < y < F.H - 1] + sorted(((float(x) + 1, float(y) + 1) for y, x in zip(*np.nonzero(rand)) if (int(x), int(y)) not in tab), key=lambda c: (_h(c, "m") % 5, c[1], c[0]))
    for x, y in _duenn([c for c in kand if not ohne[int(c[1]), int(c[0])]], 9):
        if any(abs(x - X) < 2 and -3 < y - Y < 2 for X, Y in K.standplatz()): continue                  # nicht vor einen Verkaufsstand
        out.append(("laterne", "gruen:laterne", x, y, dict(typ=stil(F.bereich_von(x, y))["laterne"], seed=_h(x, y) % 97)))
    for oid, o in orte().items():
        n = None
        for i, p in enumerate(o["spots"].get("sitz", ())):
            st = stil(F.bereich_von(p[0], p[1])); gast = o["kind"] == "gastro" or "gastro" in o["tags"]
            if gast: out.append(("tisch", "gruen:tisch", p[0], p[1], dict(typ=st["tisch"], seed=_h(oid, i) % 97)))
            else:
                out.append(("bank", "gruen:bank", p[0], p[1] + .2, dict(typ=("holz", "eisen")[_h(oid) % 2], seed=_h(oid, i) % 97)))
                if i % 2 == 0 and geh[int(p[1]), min(F.W - 1, int(p[0]) + 1)]: out.append(("muelleimer", "gruen:muelleimer", float(int(p[0]) + 1), float(int(p[1]) + 1), dict(typ="korb", seed=i)))
    for i, (x, y) in enumerate(K.standplatz()): out.append(("stand", "gruen:stand", float(x), y - .05, dict(typ=stil(F.bereich_von(x, y))["stand"], seed=i * 7 + 3, breite=64)))
    for x, y in K.infra()["notausgaenge"]: out.append(("notausgang", "platz:notausgang", round(x) + .5, float(round(y)), dict(z=1)))
    return [e for e in out if not _weg(F.bereich_von(e[2], e[3]), e[0], e[2], e[3])]


LATERNE_KOPF = {"wand": (0, -30), "mast": (0, -58), "doppel": (0, -62), "modern": (0, -66), "kugel": (0, -44)}


def _dinge(fe, base, top):
    liste = [(o.get("z", 0), y, name, x, o, r) for r, name, x, y, o in regeln() if fe.drin(x, y)]
    for n in BEREICHE:
        for e in aus(n, "DINGE", ()):
            name, x, y = e[:3]; o = e[3] if len(e) > 3 else {}
            if not fe.drin(x, y, 12): continue
            if F.bereich_von(x, y) != n: _melde(f"v_{n}: {name} bei {x}/{y} steht nicht im Bereich {n}, entfällt"); continue
            liste.append((o.get("z", 0), y, name, x, o, None))
    for z, y, name, x, o, regel in sorted(liste, key=lambda e: (e[0], e[1])):
        unter = regel == "stand" and any(math.dist((x, y - 1), q[:2]) < 1.5 for b in K.bahnen() if not b["in_halle"] for q in b["linie"])              # unter einer Schiene: das Vordach nicht darüber malen
        try: fe.ding(base, base if unter else top, name, x, y, **o)
        except Exception as ex:
            if regel: raise
            _melde(f"DINGE {name} bei {x}/{y}: {type(ex).__name__}: {ex}")
        if regel == "laterne": kx, ky = LATERNE_KOPF.get(o.get("typ", "mast"), (0, -58)); fe.licht.append(dict(x=int(x * TP) + kx, y=int(y * TP) + ky, art="laterne", farbe="warm", r=3.2))


# ---------------------------------------------------------------- 7. Bereichsdateien
def _bereiche(fe, base, top):
    for n in BEREICHE:
        z = aus(n, "ZEICHNE", None)
        if z and fe.maske(n).any(): z(base, top, fe)
        for e in aus(n, "LICHT", ()):
            if isinstance(e, dict): e = dict(e); x, y = e.pop("x"), e.pop("y")
            else: x, y = e[0], e[1]; e = {**({"art": e[2]} if len(e) > 2 else {}), **(e[3] if len(e) > 3 else {})}
            if fe.drin(x, y, 0): fe.leuchte(x, y, **e)


# ---------------------------------------------------------------- 8. Kulissentüren und Notfallkästen
def _kulissen(fe, base, top):
    """Die 27 getarnten Türen in die Servicegänge (Felder: gaenge_plan.TUEREN, auf der Spielkarte legend[…].getarnt). Dazu Defibrillatoren und Tourniquet-Spender der JSON
    im Hafen und in der Polarlichterwelt (Feldecke; Maschinen und Dschungel zeichnen ihre selbst)"""
    for art, l, dx in (("defi", K.infra()["defibrillatoren"], 0), ("tourniquet", K.infra()["tourniquetspender"], 1)):
        for x, y in l:
            u = next((X - 2 for X, Y in K.standplatz() if abs(x - X) < 4 and abs(y - Y) < 3), round(x))                                                     # die JSON stellt sie in einen Verkaufsstand: links daneben
            if F.bereich_von(x, y) in ("hafen", "polar") and fe.drin(x, y, 3): fe.ding(base, top, "bau:ma_retter", u + dx - (u != round(x)), round(y), art=art); fe.leuchte(u + dx - (u != round(x)), round(y) - 1.2, "schrift", "gruen" if art == "defi" else "rot", b=18, h=22)
    for t in gaenge_plan.TUEREN:
        (x, y), (u, v) = t["park"], t["davor"]
        if not fe.drin(x, y, 3): continue
        fe.ding(base, top, "kulisse:tuer", x, y, welt=t["welt"], seite="s" if v > y else "n" if v < y else "o" if u > x else "w", breit=t["art"] == "L"); fe.leuchte(x + .5, y + .3, "schrift", "gruen", b=4, h=4, r=.7)


# ---------------------------------------------------------------- 9. Vorbauten an den Türen, die in keiner sichtbaren Südfassade sitzen
@functools.lru_cache(None)
def vorbauten():
    """[(Kennung, x, y, (ax, ay))]: Türfeld und Richtung hinaus, möglichst nicht nach Norden (sonst sieht man den Vorbau von hinten), vom Haus weg, sonst dorthin, wo am meisten Weg liegt"""
    g = F.begehbar(); T = {tuple(t["feld"]) for t in K.tueren()}; frei = lambda x, y: 0 <= x < F.W and 0 <= y < F.H and bool(g[y, x]) and (x, y) not in T; out = []
    for k, x, y, s in tuerlage():
        assert s == "o" or k in KE.TUEREN, f"Tür {k} braucht einen Vorbau (k_eingang.TUEREN)"
        if k in KE.TUEREN: out.append((k, x, y, max(((q >= 0, not frei(x - p, y - q), sum(frei(x + p * n, y + q * n) for n in range(1, 7)), p, q) for p, q in ((0, 1), (1, 0), (-1, 0), (0, -1)) if frei(x + p, y + q)))[3:]))
    return out


def _eingaenge(fe, base, top):
    for k, x, y, (ax, ay) in vorbauten():
        if not fe.drin(x, y, 5): continue
        KE.vorbau(base, top, *fe.px(x, y), (ax, ay), bereich_von_ort(k), *KE.TUEREN[k]); fe.leuchte(x + .5 + ax, y + .5 + ay, "laterne", "warm", 2.4); fe.leuchte(x + .5, y - (.2 if ay < 0 else 1.1), "schrift", "warm", b=30, h=24)


SCHRITTE = (("boden", _boden), ("bewuchs", _bewuchs), ("verkehr", _verkehr), ("bauten", _bauten), ("bahnen", _bahnen), ("dinge", _dinge), ("bereiche", _bereiche), ("kulissen", _kulissen), ("eingaenge", _eingaenge))


def zeichne(px0, py0, w, h, nur=None, zeit=None, malen=True):
    import time
    fe = Fenster(px0, py0, w, h); KB.URSPRUNG[:] = [fe.x0, fe.y0]; base = Image.new("RGBA", (fe.w, fe.h), (0, 0, 0, 255)); top = Image.new("RGBA", (fe.w, fe.h), (0, 0, 0, 0)); KG.schatten_neu(base)
    for name, fn in SCHRITTE:
        if nur and name not in nur and name != "boden": continue
        t = time.time(); fn(fe, base, malen) if name == "boden" else fn(fe, base, top)
        if zeit is not None: zeit[name] = zeit.get(name, 0) + time.time() - t
    return base, top, fe


def window(px0, py0, w, h, nur=None, zeit=None, licht=None, malen=True):
    """Ausschnitt in Weltpixeln -> (base, top) als RGBA. licht: Liste, in die die Lichter des Ausschnitts (ohne Rand) kommen"""
    base, top, fe = zeichne(px0, py0, w, h, nur, zeit, malen); box = (px0 - fe.x0, py0 - fe.y0, px0 - fe.x0 + w, py0 - fe.y0 + h)
    if licht is not None: licht += [e for e in fe.licht if px0 <= e["x"] < px0 + w and py0 <= e["y"] < py0 + h]
    return base.crop(box), top.crop(box)


def fenster(x0, y0, w, h):
    """für zusatz.backe(id, render.fenster, groesse=(render.WP, render.HP))"""
    return window(x0, y0, w, h)
