"""Karte dach: die Dachlandschaft des ganzen Resorts, dieselben Felder wie die Hotelkarte (224 x 224, 2,5 m je Feld), unter freiem Himmel.
Begehbar sind die Daecher und was sie verbindet; der Boden liegt abgedunkelt darunter (die gebackene Hotelkarte aus art/ibiza/), mit Schlagschatten
und den Hauswaenden, die nach unten wegfallen. Umrisse und Dacharten aus scene.py / buildings.py, Solar, Terrassen und Glas aus dem Luftbild (roofmat).

  python tools/ibiza/dach.py X,Y,W,H,ZOOM,DATEI[,raster] ...   Ausschnitte in Feldern als PNG zur Kontrolle (mit dem, was ueber den Figuren liegt; raster = begehbare Felder)
  python tools/ibiza/dach.py boden                             setzt nur die Fusspunkte der Leitern in js/ibiza/dach/plan.gen.js neu (Regel: fusspunkt), ohne zu backen
  python tools/ibiza/dach.py all [schnell]                     backt art/ibiza/in-dach/, schreibt js/quest/karten/dach.gen.js, js/ibiza/orte/dach.gen.js
                                                               und js/ibiza/dach/plan.gen.js (alle Felder, an denen das Paket dach etwas tut); rund 5 Minuten
Zeichnen: dach_bild.py. Alles aus festen Startwerten: gleicher Aufruf, gleiches Bild."""
import json, math, os, pathlib, sys, time, zlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F, scene as S, buildings as B, features as FE, noise as N, pal as P, zusatz, dach_bild as Z

NF, T = 224, 32
WP = NF * T
ROOT = F.ROOT

# OSM-Kennung -> (Bereich, Name, Dachhaut). Was hier fehlt, ist Kulisse (zu klein oder nicht unser Haus).
DACH = {
    360822374: ("haupthaus", "Haupthaus", "kies"), 360822368: ("fluegel-2000", "Flügel 2000", "kies"), 360822370: ("fluegel-3000", "Flügel 3000", "kies"),
    217428803: ("fluegel-4000", "Flügel 4000", "kies"), 367058532: ("fluegel-5000", "Flügel 5000", "kies"), 217428805: ("kongress", "Kongresszentrum", "weiss"),
    367058333: ("lager", "Lagerhaus am Kreisel", "blech"), 222520313: ("portofino", "Portofino", "weiss"), 228434551: ("beachouse", "Beachouse", "holz"),
    117455824: ("white-island", "White Island", "bitumen"), 290484151: ("fluegel-9000", "Flügel 9000", "bitumen"), 290484152: ("fluegel-6000", "Flügel 6000", "bitumen"),
    214634179: ("wi-nebenhaus", "Nebenhaus White Island", "weiss"), 214634183: ("wi-schuppen", "Schuppen White Island", "blech"), 214634184: ("wi-schuppen", "Schuppen White Island", "holz"),
    213801532: ("nassau", "Nassau", "ziegel"), 214634180: ("tanit", "Tanit", "ziegel"), 367057347: ("zentropia", "Zentropia", "ziegel"),
    367057360: ("dona-palazzo", "La Doña und Il Palazzo", "blech"), 367057349: ("gym", "Fitnessraum", "weiss"), 367057482: ("kinderclub", "Kinderclub", "bunt"), "x4": ("kinderclub", "Kinderclub", "blech"),
    "x1": ("wirtschaftshof", "Wirtschaftshof", "blech"), 367057348: ("wirtschaftshof", "Wirtschaftshof", "weiss"), "x2": ("kuechentrakt", "Küchentrakt", "bitumen"), "x0": ("kuechentrakt", "Küchentrakt", "blech"),
    "x3": ("schuppen", "Schuppenzeile", "holz"), "x5": ("schuppen", "Schuppenzeile", "blech"), 367057363: ("flachbau", "Flachbau", "weiss"), 367057362: ("flachbau", "Flachbau", "blech"),
    213811011: (None, None, "ziegel"), 367057353: (None, None, "weiss"), 810280976: (None, None, "holz"),
}
# Stege ueber den Abgrund, begehbar: (Kennung, Art, Feld x, y, Richtung dx, dy, Hoehe in Geschossen). Beginnt am ersten Feld ausserhalb des Dachs und laeuft, bis wieder Dach kommt.
STEGE = [
    ("rohrbruecke", "rohr", 65, 74, 1, 0, 3), ("planke-lager", "planke", 114, 104, 1, 0, 1), ("kabelsteg-4000", "steg", 107, 108, 0, 1, 2), ("planke-6000", "planke", 146, 132, 0, 1, 4),
    ("kabelsteg-9000", "steg", 186, 131, 0, 1, 4), ("planke-gym", "planke", 111, 48, 0, -1, 1), ("planke-schuppen", "planke", 130, 58, 0, 1, 1),
]
# Auf- und Abgaenge am Boden: (Kennung, Art, Bereich, ungefaehres Feld am Dachrand)
AUF = [
    ("leiter-haupthaus", "leiter", "haupthaus", 66, 43), ("treppe-2000", "feuertreppe", "fluegel-2000", 30, 91), ("treppe-3000", "feuertreppe", "fluegel-3000", 66, 132),
    ("treppe-4000", "feuertreppe", "fluegel-4000", 93, 149), ("treppe-5000", "feuertreppe", "fluegel-5000", 51, 150), ("leiter-kongress", "leiter", "kongress", 86, 90),
    ("leiter-lager", "leiter", "lager", 120, 110), ("leiter-portofino", "leiter", "portofino", 68, 157), ("leiter-beachouse", "leiter", "beachouse", 112, 167),
    ("leiter-tanit", "leiter", "tanit", 158, 171), ("leiter-nassau", "leiter", "nassau", 193, 173), ("leiter-zentropia", "leiter", "zentropia", 118, 41),
    ("leiter-dona", "leiter", "dona-palazzo", 122, 56), ("leiter-kinderclub", "leiter", "kinderclub", 128, 63), ("treppe-7000", "feuertreppe", "white-island", 142, 131),
    ("treppe-8000", "feuertreppe", "white-island", 192, 130), ("treppe-6000", "feuertreppe", "fluegel-6000", 146, 157), ("treppe-9000", "feuertreppe", "fluegel-9000", 188, 157),
    ("leiter-nebenhaus", "leiter", "wi-nebenhaus", 204, 124), ("leiter-schuppen-wi", "leiter", "wi-schuppen", 210, 131), ("leiter-hof", "leiter", "wirtschaftshof", 113, 46), ("leiter-schuppen", "leiter", "schuppen", 131, 57),
]
# Feste Dinge: (Kennung, Art, Bereich, Feld x, y) + Angaben. Die Kennung steht mit ihrem Standfeld in plan.gen.js.
FEST = [
    ("leuchtschrift", "leuchtschrift", "haupthaus", 62, 44), ("werkstatt", "werkstatt", "haupthaus", 58, 52), ("dachhaus-lobby", "dachhaus", "haupthaus", 69, 55),
    ("schacht", "schacht", "haupthaus", 64, 61), ("haube-lobby", "haube", "haupthaus", 63, 48), ("seilturm", "seilturm", "haupthaus", 83, 66),
    ("oberlicht-lasal", "oberlicht", "haupthaus", 58, 46, dict(raum="la-sal", sicht=[9, 10, 20, 19])), ("oberlicht-xtra", "oberlicht", "haupthaus", 74, 82, dict(raum="xtra-time", sicht=[8, 6, 19, 13])),
    ("dachhaus-3000", "dachhaus", "fluegel-3000", 62, 118), ("tank-3000", "tank", "fluegel-3000", 60, 113), ("terrasse-3000", "terrasse", "fluegel-3000", 66, 105),
    ("taubenschlag", "taubenschlag", "fluegel-4000", 96, 128), ("dachhaus-4000", "dachhaus", "fluegel-4000", 94, 136), ("grossschuessel", "schuessel2", "fluegel-4000", 100, 120),
    ("terrasse-2000", "terrasse", "fluegel-2000", 52, 78), ("haube-kongress", "haube", "kongress", 100, 97),
    ("oberlicht-kongress", "oberlicht", "kongress", 104, 99, dict(raum="kongress", sicht=[1, 3, 15, 12])), ("oberlicht-palazzo", "oberlicht", "dona-palazzo", 123, 50, dict(raum="dona-palazzo", sicht=[45, 31, 56, 45])),
    ("haube-zentropia", "haube", "wirtschaftshof", 113, 43), ("haube-gym", "haubeklein", "gym", 108, 50),
    ("funkmast", "funkmast", "white-island", 185, 119), ("dachhaus-7000", "dachhaus", "white-island", 145, 116), ("dachhaus-8000", "dachhaus", "white-island", 188, 116),
    ("terrasse-wi", "terrasse", "white-island", 176, 111), ("oberlicht-prunera", "oberlicht", "white-island", 162, 116, dict(raum="sa-prunera", sicht=None)), ("haube-wi", "haube", "white-island", 154, 111),
    ("tank-6000", "tank", "fluegel-6000", 146, 150), ("tank-9000", "tank", "fluegel-9000", 188, 150), ("vergessen-5000", "kram5", "fluegel-5000", 56, 146),
]
# Stellen am Rand oder mitten auf dem Dach, an denen das Paket etwas tut: (Kennung, Bereich, x, y, "rand" | "frei")
STELLEN = [
    ("poolsprung", "fluegel-2000", 45, 94, "rand"), ("blick-pool-palace", "fluegel-2000", 49, 91, "rand"), ("blick-ovalada", "fluegel-3000", 70, 118, "rand"), ("blick-vorfahrt", "haupthaus", 80, 52, "rand"),
    ("blick-lieferhof", "haupthaus", 71, 41, "rand"), ("blick-stage", "haupthaus", 85, 72, "rand"), ("blick-wi-pool", "white-island", 160, 121, "rand"), ("blick-strand", "portofino", 72, 157, "rand"),
    ("blick-kreisel", "lager", 122, 104, "rand"), ("blick-kinderwelt", "kinderclub", 130, 60, "rand"),
    ("seil-lobby", "haupthaus", 78, 85, "rand"), ("seil-kongress", "kongress", 86, 89, "rand"), ("rinne-5000", "fluegel-5000", 59, 148, "rand"), ("rinne-portofino", "portofino", 65, 152, "rand"),
    ("sprung-dona", "dona-palazzo", 126, 56, "rand"), ("sprung-schuppen", "schuppen", 129, 56, "rand"), ("sprung-hof-west", "white-island", 178, 121, "rand"), ("sprung-hof-ost", "white-island", 181, 121, "rand"),
    ("glasdach", "haupthaus", 73, 58, "frei"), ("sterne", "haupthaus", 66, 64, "frei"), ("sterne-wi", "white-island", 172, 114, "frei"), ("nest-5000", "fluegel-5000", 54, 142, "frei"),
    ("nest-4000", "fluegel-4000", 90, 146, "frei"), ("nest-lobby", "haupthaus", 76, 46, "frei"), ("katze", "fluegel-3000", 64, 124, "frei"), ("schrift-hinten", "haupthaus", 67, 46, "frei"),
    ("foto-schrift", "haupthaus", 70, 47, "frei"), ("foto-pool", "fluegel-2000", 50, 90, "rand"), ("foto-nacht", "haupthaus", 77, 70, "rand"),
    ("manolo", "haupthaus", 60, 54, "frei"), ("personal-3000", "fluegel-3000", 67, 107, "frei"), ("personal-wi", "white-island", 177, 113, "frei"), ("personal-2000", "fluegel-2000", 53, 80, "frei"),
]
# Balkone des Pakets fahrt (klettern.js): wo man vom obersten Balkon aufs Dach kommt (Fluegel, Bereich, Feld der Kletterstelle am Boden)
BALKON = [(2000, "fluegel-2000", 48, 87), (3000, "fluegel-3000", 70, 121), (4000, "fluegel-4000", 98, 140), (5000, "fluegel-5000", 60, 148), (6000, "fluegel-6000", 151, 153),
          (7000, "white-island", 143, 128), (8000, "white-island", 192, 126), (9000, "fluegel-9000", 190, 153)]
REZEPT = {
    "haupthaus": [("klima3", 4), ("klima2", 3), ("kuppel", 6), ("antenne", 2), ("schuessel", 3), ("tank", 1), ("kram", 4), ("klima", 3)],
    "fluegel-2000": [("klima3", 3), ("schuessel", 2), ("kram", 3), ("kuppel", 3), ("klima", 2)], "fluegel-3000": [("tank", 2), ("klima", 4), ("antenne", 1), ("kram", 2), ("kuppel", 2)],
    "fluegel-4000": [("antenne", 6), ("schuessel", 5), ("klima", 3), ("kram", 2)], "fluegel-5000": [("klima", 2), ("schuessel", 1)],
    "kongress": [("klima2", 4), ("kuppel", 7), ("klima", 3)], "lager": [("kram", 3), ("klima", 1)], "portofino": [("klima", 2), ("kram", 2), ("schuessel", 1)], "beachouse": [("kram", 2)],
    "white-island": [("klima3", 6), ("klima2", 4), ("kuppel", 7), ("schuessel", 3), ("antenne", 2), ("tank", 2), ("kram", 4), ("klima", 5)],
    "fluegel-6000": [("klima3", 2), ("schuessel", 2), ("kram", 2), ("kuppel", 2)], "fluegel-9000": [("klima3", 2), ("antenne", 1), ("kram", 2), ("kuppel", 2)],
    "wi-nebenhaus": [("klima", 2), ("kram", 1)], "dona-palazzo": [("klima2", 2), ("kuppel", 3), ("kram", 1)], "wirtschaftshof": [("klima", 2), ("kram", 2)], "kuechentrakt": [("klima2", 1), ("klima", 2)],
}
# (Breite, Hoehe in Feldern, versperrt, Stelle im Ortsverzeichnis)
DINGE = {"klima": (1, 1, 1, ("geraet", "klimageraet")), "klima3": (3, 1, 1, ("geraet", "klimageraet")), "klima2": (2, 1, 1, ("geraet", "klimageraet")), "haube": (2, 2, 1, ("geraet", "lueftung")),
         "haubeklein": (1, 1, 1, ("geraet", "lueftung")), "oberlicht": (2, 2, 1, ("geraet", "oberlicht")), "kuppel": (1, 1, 1, None), "antenne": (1, 1, 1, None), "schuessel": (1, 1, 1, ("geraet", "schuessel")),
         "schuessel2": (2, 2, 1, ("geraet", "schuessel")), "tank": (2, 2, 1, ("geraet", "tank")), "dachhaus": (2, 2, 1, None), "taubenschlag": (2, 2, 1, None), "kram": (1, 1, 1, None),
         "werkstatt": (3, 2, 1, None), "funkmast": (2, 2, 1, ("geraet", "funk")), "schacht": (1, 1, 1, None), "seilturm": (2, 2, 1, None), "leuchtschrift": (12, 1, 1, None)}
rs = lambda *a: N.rnd(zlib.crc32(repr(a).encode()))


def log(*a): print(*a, flush=True)


# ---------------------------------------------------------------- Boden: die gebackene Hotelkarte, abgedunkelt
def boden():
    cache = os.environ.get("DACH_CACHE")
    if cache and os.path.exists(cache): return np.load(cache)
    a = np.zeros((WP, WP, 3), np.uint8)
    d = ROOT / "art/ibiza"
    for layer in ("base", "top"):
        for f in sorted(d.glob(f"{layer}-0-*.webp")):
            x, y = (int(v) for v in f.stem.split("-")[2:]); t = np.asarray(Image.open(f).convert("RGBA")); s = a[y * 512:y * 512 + t.shape[0], x * 512:x * 512 + t.shape[1]]
            if layer == "base": s[:] = t[..., :3]
            else: al = t[..., 3:4].astype(np.float32) / 255; s[:] = (s * (1 - al) + t[..., :3] * al).astype(np.uint8)
    ton = np.array([0.78, 0.92, 1.12], np.float32)
    for y in range(0, WP, 512):                           # tief unten: dunkler, blauer, weniger Farbe, grobere Stufen
        f = a[y:y + 512].astype(np.float32); lum = (f * np.array([0.3, 0.5, 0.2], np.float32)).sum(2, keepdims=True)
        f = (f * 0.40 + lum * 0.13) * ton + np.array([3, 7, 15], np.float32)
        a[y:y + 512] = (np.clip(f, 0, 255) // 5 * 5 + 2).astype(np.uint8)
    if cache: np.save(cache, a)
    return a


def raumbild(raum, sicht=None):
    """Gebackenes Bild eines Innenraums (art/ibiza/in-<raum>/), sicht = [x0, y0, x1, y1] in dessen Feldern."""
    d = ROOT / f"art/ibiza/in-{raum}"; teile = sorted(d.glob("base-0-*.webp"))
    if not teile: return None
    pos = {tuple(int(v) for v in f.stem.split("-")[2:]): f for f in teile}
    im = Image.new("RGB", ((max(x for x, y in pos) + 1) * 512, (max(y for x, y in pos) + 1) * 512))
    for (x, y), f in pos.items(): im.paste(Image.open(f).convert("RGB"), (x * 512, y * 512))
    if sicht: im = im.crop((sicht[0] * T, sicht[1] * T, (sicht[2] + 1) * T, (sicht[3] + 1) * T))
    return im


def aussenkarte():
    s = (ROOT / "js/quest/ibiza.js").read_text(encoding="utf-8"); m, _ = json.JSONDecoder().raw_decode(s[s.index("export default ") + 15:])
    rows = m["layouts"][0]["map"]; ok = set(".,:_=+P") | set(m["legend"])
    frei = np.array([[c in ok for c in r] for r in rows]); da = np.zeros_like(frei); q = [(77, 57)]; da[57, 77] = True
    while q:
        x, y = q.pop()
        for a, b in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= a < NF and 0 <= b < NF and frei[b, a] and not da[b, a]: da[b, a] = True; q.append((a, b))
    tuer = np.array([[c in m["legend"] for c in r] for r in rows])
    return da & ~tuer, tuer, rows


# Fuss einer Leiter am Boden. Ein Tipp auf eine Fassade sucht 2,4 Felder weit nach einer Stelle (js/ibiza/welt.js tipp): Steht die Leiter naeher als TUER_FERN Felder
# (groessere Achse) an einer Tuer, oeffnet der Tipp auf die Wand neben der Tuer das Leiterblatt, statt hineinzugehen. Dazu: nicht am Wasser (Steg ueber dem Becken am Zentropia).
TUER_FERN = 4
# Wo die Regel allein unter einem Vordach landete (das Raster kennt keine Vordaecher): Anker am Boden, von dem aus gesucht wird
FUSS = {"leiter-nassau": (199, 172)}                      # Ostwand des Nassau Beach Club, noerdlich des weissen Vordachs


def fusspunkt(aid, x, y, aussen, r=7):
    """Begehbares Feld am Boden nahe (x, y), dem Feld zwei Schritte vor dem Dachrand. Das naechste, wenn es weit genug von jeder Tuer und nicht am Wasser liegt;
    sonst das naechste solche Feld an einer freien Hauswand."""
    auf, tuer, rows = aussen; tueren = [(int(a), int(b)) for b, a in np.argwhere(tuer)]
    neben = lambda a, b, c: any(0 <= a + i < NF and 0 <= b + j < NF and rows[b + j][a + i] == c for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)))
    gut = lambda a, b: 0 <= a < NF and 0 <= b < NF and bool(auf[b, a]) and all(max(abs(a - tx), abs(b - ty)) >= TUER_FERN for tx, ty in tueren) and not neben(a, b, "W")
    def nahe(x, y, test):
        for rr in range(r + 1):
            l = [(math.hypot(a, b), x + a, y + b) for b in range(-rr, rr + 1) for a in range(-rr, rr + 1) if max(abs(a), abs(b)) == rr and test(x + a, y + b)]
            if l: return [min(l)[1], min(l)[2]]
        return None
    if aid in FUSS: return nahe(*FUSS[aid], lambda a, b: gut(a, b) and neben(a, b, "#"))
    p = nahe(x, y, lambda a, b: 0 <= a < NF and 0 <= b < NF and bool(auf[b, a]))
    return p if p and gut(*p) else nahe(x, y, lambda a, b: gut(a, b) and neben(a, b, "#")) or nahe(x, y, gut)


def nur_boden():
    """Fusspunkte in plan.gen.js neu setzen, ohne zu backen: Das Bild der Karte dach haengt nicht an ihnen (die Leiter ist oben am Dachrand gezeichnet)."""
    p = ROOT / "js/ibiza/dach/plan.gen.js"; s = p.read_text(encoding="utf-8"); i = s.index("export const PLAN = ") + 20; plan, _ = json.JSONDecoder().raw_decode(s[i:])
    k = (ROOT / "js/quest/karten/dach.gen.js").read_text(encoding="utf-8"); rows = json.JSONDecoder().raw_decode(k[k.index("export default ") + 15:])[0]["layouts"][0]["map"]
    aussen = aussenkarte()
    for aid, A in plan["auf"].items():
        x, y = A["dach"]; s_ = next(((a, b) for a, b in ((0, 1), (1, 0), (-1, 0), (0, -1)) if not (0 <= x + a < NF and 0 <= y + b < NF) or rows[y + b][x + a] == "H"), (0, 1))
        u = fusspunkt(aid, x + s_[0] * 2, y + s_[1] * 2, aussen)
        if not u: log(f"  AUFGANG {aid}: kein Boden"); continue
        if u != A["boden"]: log(f"  {aid}: Fuss {A['boden']} -> {u}")
        A["boden"] = u
    p.write_text(s[:i] + json.dumps(plan, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8", newline="\n")


# ---------------------------------------------------------------- Gebaeude
def gebaeude():
    out = []
    for i, b in enumerate(S.buildings()):
        xs = [(p[0] - F.X0) / F.RES for p in b["m"]]; ys = [(p[1] - F.Y0) / F.RES for p in b["m"]]
        if min(xs) >= NF - 1 or max(xs) <= 1 or min(ys) >= NF - 1 or max(ys) <= 1: continue
        key, name, stil = DACH.get(b["id"], (None, None, "weiss")); c = B.config(b)
        box = (max(0, math.floor(min(xs)) - 1), max(0, math.floor(min(ys)) - 1), min(NF, math.ceil(max(xs)) + 1), min(NF, math.ceil(max(ys)) + 1))
        out.append(dict(i=i, id=b["id"], pts=[(x * T, y * T) for x, y in zip(xs, ys)], h=c["floors"], key=key, name=name, stil=stil, box=box))
    return out


def baue():
    """Alles rechnen: Bild (base als Feld, top als Bild), Feldraster, Dinge, Stellen. -> dict"""
    t0 = time.time()
    G = boden(); log(f"Boden {time.time() - t0:.0f}s")
    hoehe = np.zeros((WP, WP), np.uint8); DM = np.zeros((WP, WP), bool)
    bid = np.full((NF, NF), -1, np.int16); cov = np.zeros((NF, NF), np.float32); art = np.full((NF, NF), "H", "<U1")
    H = gebaeude(); roofmat = S.roofmat(); bilder = []
    for g in H:
        cx0, cy0, cx1, cy1 = g["box"]; w, h = (cx1 - cx0) * T, (cy1 - cy0) * T; x0, y0 = cx0 * T, cy0 * T
        im = Image.new("L", (w, h), 0); ImageDraw.Draw(im).polygon([(x - x0, y - y0) for x, y in g["pts"]], fill=1)
        m0 = np.asarray(im).astype(bool)
        mask = ndi.binary_dilation(m0, iterations=g["h"]) if g["h"] > 1 else m0      # das Dach haengt etwas ueber: Unten wirkt kleiner
        Lb, th = 0, 0.0
        for a, b in zip(g["pts"], g["pts"][1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            if L > Lb: Lb, th = L, math.atan2(b[1] - a[1], b[0] - a[0])
        if th > math.pi / 2: th -= math.pi
        if th < -math.pi / 2: th += math.pi
        rgb, U, V = Z.dachhaut(mask, x0, y0, g["stil"], g["i"], th)
        X, Y = np.meshgrid(np.arange(x0, x0 + w), np.arange(y0, y0 + h))
        mat = S.sample(roofmat, X, Y, order=0); innen = ndi.binary_erosion(mask, iterations=9)
        zieg = g["stil"] == "ziegel"
        sol = innen & (mat == 3); ter = innen & (mat == 2) & (g["stil"] not in ("weiss", "ziegel", "holz")); zg = innen & (mat == 4) & (not zieg)
        sol = ndi.binary_opening(sol, iterations=6); ter = ndi.binary_opening(ter, iterations=6)
        gim = Image.new("L", (w, h), 0); gd = ImageDraw.Draw(gim); unten = None
        for n, gp in enumerate(FE.ROOF_GLASS):
            q = [((x - F.X0) / F.RES * T - x0, (y - F.Y0) / F.RES * T - y0) for x, y in gp]
            if max(v[0] for v in q) < 0 or min(v[0] for v in q) > w or max(v[1] for v in q) < 0 or min(v[1] for v in q) > h: continue
            gd.polygon(q, fill=1)
            if g["key"] == "haupthaus" and n == 0:                                  # durchs Glasdach sieht man die Salinas-Halle
                rb = raumbild("lobby-palace", [1, 13, 21, 27])
                if rb is not None:
                    bx0, by0 = int(min(v[0] for v in q)), int(min(v[1] for v in q)); bw, bh = int(max(v[0] for v in q)) - bx0, int(max(v[1] for v in q)) - by0
                    ub = Image.new("RGB", (w, h)); ub.paste(rb.resize((max(1, bw), max(1, bh)), Image.NEAREST), (bx0, by0)); unten = np.asarray(ub)
        gl = innen & (np.asarray(gim) > 0)
        if sol.any(): Z.solar(rgb, sol, U, V)
        if ter.any(): Z.terrasse(rgb, ter, U, V)
        if zg.any(): r2, _, _ = Z.dachhaut(zg, x0, y0, "ziegel", g["i"] + 50, th); rgb[zg] = r2[zg]; rgb[zg & ~ndi.binary_erosion(zg, iterations=2)] = P.RT3
        if gl.any(): Z.glas(rgb, gl, U, V, unten)
        Z.rand(rgb, mask, g["stil"], U, V)
        G[y0:y0 + h, x0:x0 + w][mask] = rgb[mask]; DM[y0:y0 + h, x0:x0 + w] |= mask
        hv = hoehe[y0:y0 + h, x0:x0 + w]; hv[mask] = np.maximum(hv[mask], g["h"])
        fr = lambda m: m.reshape(cy1 - cy0, T, cx1 - cx0, T).mean((1, 3))
        c0, fs, fg, ft, fz = fr(m0), fr(sol), fr(gl), fr(ter), fr(zg)
        for cy in range(cy1 - cy0):
            for cx in range(cx1 - cx0):
                X_, Y_ = cx0 + cx, cy0 + cy
                if c0[cy, cx] < 0.75 or c0[cy, cx] <= cov[Y_, X_]: continue
                cov[Y_, X_] = c0[cy, cx]; bid[Y_, X_] = g["i"]
                art[Y_, X_] = "S" if fs[cy, cx] > 0.35 else "G" if fg[cy, cx] > 0.25 else "Z" if fz[cy, cx] > 0.4 or zieg else "_" if ft[cy, cx] > 0.5 else ":" if g["stil"] in ("blech", "bunt") else "."
        g["th"] = th
    log(f"Daecher {time.time() - t0:.0f}s")
    # Ziegeldaecher: begehbar ist nur der Rand (die Traufe)
    dach = bid >= 0; nb = np.zeros_like(dach)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1): nb |= ~np.roll(np.roll(dach, dx, 1), dy, 0)
    nb2 = np.zeros_like(dach)
    for dx in range(-2, 3):
        for dy in range(-2, 3): nb2 |= ~np.roll(np.roll(dach, dx, 1), dy, 0)
    klein = {g["i"]: int(((bid == g["i"]) & nb).sum()) < 40 for g in H}                       # kleine Ziegeldaecher: der begehbare Rand ist zwei Felder breit, der First bleibt frei
    key = {g["i"]: g["key"] for g in H}; stil = {g["i"]: g["stil"] for g in H}; hh = {g["i"]: g["h"] for g in H}
    for y in range(NF):
        for x in range(NF):
            if art[y, x] == "Z" and stil[bid[y, x]] == "ziegel" and key[bid[y, x]] and (nb[y, x] or (nb2[y, x] and klein[int(bid[y, x])])): art[y, x] = ","
            if dach[y, x] and not key[bid[y, x]]: art[y, x] = "X"
    art[0, :] = art[-1, :] = "H"; art[:, 0] = art[:, -1] = "H"
    # Schlagschatten und Waende (im ganzen Bild auf einmal)
    sh = np.zeros((WP, WP), bool); lang = hoehe.astype(np.int16) * 15 + 10; lang[hoehe == 0] = 0
    for k in range(2, 72, 2):
        m = lang >= k
        sh[k // 2:, k:] |= m[:WP - k // 2, :WP - k]
    sh &= ~DM
    for y in range(0, WP, 1024):
        s = G[y:y + 1024]; m = sh[y:y + 1024]; s[m] = (s[m].astype(np.float32) * 0.52).astype(np.uint8)
    wt = np.zeros((WP, WP), np.uint8); wh = np.zeros((WP, WP), np.uint8); hw = hoehe.astype(np.int16) * 9 + 8; hw[hoehe == 0] = 0
    for k in range(1, 46):
        m = np.zeros((WP, WP), bool); m[k:] = hw[:WP - k] >= k
        m &= ~DM & (wt == 0); wt[m] = k; wh[k:][m[k:]] = hoehe[:WP - k][m[k:]]
    ys, xs = np.nonzero(wt); t = wt[ys, xs].astype(np.float32); hoch = wh[ys, xs].astype(np.float32) * 9 + 8
    f = np.clip(t / hoch, 0, 1) ** 0.8
    c = np.array((208, 204, 194), np.float32) * (1 - f[:, None]) + np.array((46, 60, 84), np.float32) * f[:, None]
    band = ((t - 4) % 9 >= 2) & ((t - 4) % 9 <= 6) & (t > 4) & (t < hoch - 2); fen = band & ((xs + ys // 3) % 22 > 4) & ((xs + ys // 3) % 22 < 17)
    c[fen] = np.array((34, 52, 78), np.float32) * (1 - f[fen, None] * 0.5); c[fen & ((xs + ys // 3) % 22 == 10)] *= 0.7
    c[t <= 2] = (236, 232, 222); c[(t - 4) % 9 == 8] *= 0.86
    c[(wt[ys, np.maximum(xs - 1, 0)] == 0) | (wt[ys, np.minimum(xs + 1, WP - 1)] == 0)] = P.INK
    G[ys, xs] = np.clip(c, 0, 255).astype(np.uint8)
    del sh, wt, wh, hw, lang
    log(f"Schatten, Waende {time.time() - t0:.0f}s")

    base = Image.fromarray(G); top = Image.new("RGBA", (WP, WP), (0, 0, 0, 0))
    d = ImageDraw.Draw(base, "RGBA"); dt = ImageDraw.Draw(top, "RGBA"); d.bild = base; dt.bild = top
    geh = lambda x, y: 0 <= x < NF and 0 <= y < NF and art[y, x] in ".:_,="
    # ---- Stege
    plan = {"stege": {}, "auf": {}, "fest": {}, "stellen": {}, "balkon": {}, "fund": [], "daecher": {}}
    for kid, sart, x, y, dx, dy, h in STEGE:
        zellen = [(x, y)]
        while not geh(zellen[-1][0] + dx, zellen[-1][1] + dy) and len(zellen) < 12: zellen.append((zellen[-1][0] + dx, zellen[-1][1] + dy))
        a, b = (x - dx, y - dy), (zellen[-1][0] + dx, zellen[-1][1] + dy)
        if not (geh(*a) and geh(*b)): log(f"  STEG {kid}: kein Dach an beiden Enden {a} {b}"); continue
        for cx, cy in zellen: art[cy, cx] = "="
        Z.planke(d, dt, zellen[0][0] * T + 16, zellen[0][1] * T + 16, zellen[-1][0] * T + 16, zellen[-1][1] * T + 16, h, sart)
        plan["stege"][kid] = dict(art=sart, von=list(a), nach=list(b), felder=[list(z) for z in zellen])
    # ---- Raster der Dinge
    voll = np.zeros((NF, NF), bool); res = np.zeros((NF, NF), bool); dinge = []; spots = {}
    frei = lambda x, y: geh(x, y) and not voll[y, x]
    amrand = lambda x, y: any(not (0 <= x + a < NF and 0 <= y + b < NF and art[y + b, x + a] in ".:_,=SGZ") for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
    bereich = lambda x, y: key.get(int(bid[y, x])) if bid[y, x] >= 0 else None

    def passt(x, y, w, h, k=None, ring=True, mitres=False):
        for b in range(-1 if ring else 0, h + (1 if ring else 0)):
            for a in range(-1 if ring else 0, w + (1 if ring else 0)):
                X_, Y_ = x + a, y + b
                if not frei(X_, Y_) or art[Y_, X_] == "=": return False
                if 0 <= a < w and 0 <= b < h and ((res[Y_, X_] and not mitres) or (k and bereich(X_, Y_) != k) or art[Y_, X_] == ","): return False
        return True

    def nahe(x, y, test, r=9):
        for rr in range(r + 1):
            best = None
            for b in range(-rr, rr + 1):
                for a in range(-rr, rr + 1):
                    if max(abs(a), abs(b)) == rr and test(x + a, y + b):
                        q = (math.hypot(a, b), x + a, y + b)
                        if best is None or q < best: best = q
            if best: return best[1], best[2]
        return None

    def setze(sart, x, y, **kw):
        w, h, block, spot = DINGE.get(sart, (1, 1, 0, None))
        if sart == "leuchtschrift": w = 12
        for b in range(h):
            for a in range(w):
                if block: voll[y + b, x + a] = True
                res[y + b, x + a] = True
        dinge.append((y + h, sart, x, y, kw))
        if spot and bereich(x, y): spots.setdefault(bereich(x, y), {}).setdefault(spot[0], []).append([x + w / 2, y + h / 2, spot[1]])

    # zuerst die Stellen des Pakets freihalten
    for sid, k, x, y, wie in STELLEN:
        test = (lambda a, b: frei(a, b) and bereich(a, b) == k and amrand(a, b) and not res[b, a]) if wie == "rand" else (lambda a, b: frei(a, b) and bereich(a, b) == k and not res[b, a])
        p = nahe(x, y, test)
        if not p: log(f"  STELLE {sid}: nichts frei bei {x},{y}"); continue
        res[p[1], p[0]] = True; plan["stellen"][sid] = list(p)
    aussen = aussenkarte()
    def raus(x, y):                                       # Richtung nach draussen (zum Abgrund), bevorzugt Sueden
        for a, b in ((0, 1), (1, 0), (-1, 0), (0, -1)):
            if not (0 <= x + a < NF and 0 <= y + b < NF) or art[y + b, x + a] == "H": return a, b
        return 0, 1
    for aid, aart, k, x, y in AUF:
        p = nahe(x, y, lambda a, b: frei(a, b) and bereich(a, b) == k and amrand(a, b) and not res[b, a] and art[b, a] != "=")
        if not p: log(f"  AUFGANG {aid}: kein Randfeld bei {x},{y}"); continue
        s = raus(*p); u = fusspunkt(aid, p[0] + s[0] * 2, p[1] + s[1] * 2, aussen)
        if not u: log(f"  AUFGANG {aid}: kein Boden unter {p}"); continue
        res[p[1], p[0]] = True; h = hh[int(bid[p[1], p[0]])]
        (Z.leiter if aart == "leiter" else Z.feuertreppe)(d, dt, p[0] * T + 16, p[1] * T + 16, s, h)
        plan["auf"][aid] = dict(art=aart, dach=list(p), boden=u, bereich=k, hoch=h)
    for nr, k, x, y in BALKON:
        p = nahe(x, y, lambda a, b: frei(a, b) and bereich(a, b) == k and amrand(a, b) and not res[b, a], 12)
        if not p: log(f"  BALKON {nr}: kein Randfeld"); continue
        res[p[1], p[0]] = True; plan["balkon"][str(nr)] = list(p)
    # feste Dinge
    for e in FEST:
        fid, sart, k, x, y = e[:5]; kw = dict(e[5]) if len(e) > 5 else {}
        if sart == "terrasse":                             # Dachterrasse des Personals: Holzrost 4 x 3, zwei Liegestuehle, Waescheleine
            p = nahe(x, y, lambda a, b: all(frei(a + i, b + j) and bereich(a + i, b + j) == k and not res[b + j, a + i] for i in range(4) for j in range(3)))
            if not p: log(f"  FEST {fid}: kein Platz"); continue
            dinge.append((p[1], "holzrost", p[0], p[1], dict(w=4, h=3)))
            for i in range(4):
                for j in range(3): art[p[1] + j, p[0] + i] = "_"; res[p[1] + j, p[0] + i] = True
            for i in (0, 2):
                voll[p[1] + 2, p[0] + i] = True; dinge.append((p[1] + 3, "liegestuhl", p[0] + i, p[1] + 2, {}))
                spots.setdefault(k, {}).setdefault("liege", []).append([p[0] + i + 0.5, p[1] + 2.5, 0])
            dinge.append((p[1] + 1, "waesche", p[0], p[1], dict(n=4)))
            plan["fest"][fid] = dict(art=sart, at=[p[0] + 1, p[1] + 1], feld=[p[0], p[1], p[0] + 3, p[1] + 2]); continue
        if sart == "kram5":                                # das Dach, auf dem alles liegen geblieben ist
            n = 0
            for i, was in enumerate(["liege", "stern", "puppe", "bier", "ente", "buchstabe", "stuhl", "schirm", "kiste"]):
                p = nahe(x + (i % 4) * 2 - 3, y + (i // 4) * 2, lambda a, b: passt(a, b, 1, 1, k))
                if p: setze("kram", *p, was=was); n += 1
            plan["fest"][fid] = dict(art=sart, at=[x, y], n=n); continue
        w, h = DINGE[sart][:2]
        p = nahe(x, y, lambda a, b: passt(a, b, w, h, k, ring=sart not in ("leuchtschrift", "seilturm")))
        if not p: p = nahe(x, y, lambda a, b: passt(a, b, w, h, k, ring=False))
        if not p: log(f"  FEST {fid}: kein Platz bei {x},{y}"); continue
        if sart == "oberlicht" and kw.get("raum"): kw["bild"] = raumbild(kw["raum"], kw.get("sicht"))
        if sart == "seilturm": kw["ziel"] = (93 * T, 72 * T)
        setze(sart, *p, **{a: b for a, b in kw.items() if a not in ("raum", "sicht")})
        st = nahe(p[0] + w // 2, p[1] + h, lambda a, b: frei(a, b) and not res[b, a] and bereich(a, b) == k, 4)        # Standfeld davor (suedlich)
        if st: res[st[1], st[0]] = True
        plan["fest"][fid] = dict(art=sart, at=list(st or p), ding=[p[0], p[1], w, h], **({"raum": kw["raum"]} if kw.get("raum") else {}))
    # gestreute Dinge je Dach
    for k, liste in REZEPT.items():
        zellen = [(x, y) for y in range(NF) for x in range(NF) if bereich(x, y) == k]
        if not zellen: continue
        for sart, n in liste:
            w, h = DINGE[sart][:2]; r = rs("streu", k, sart); kand = [z for z in zellen if passt(z[0], z[1], w, h, k)]
            for _ in range(n):
                kand = [z for z in kand if passt(z[0], z[1], w, h, k)]
                if not kand: break
                z = kand[int(r.integers(len(kand)))]; setze(sart, *z)
                for a in range(-1, w + 1):
                    for b in range(-1, h + 1): res[z[1] + b, z[0] + a] = True          # Luft lassen
    # Kulisse, die nichts versperrt: Luefter, Pfuetzen, Kleinkram, Nester auf Ziegeln; Rohre und Kabeltrassen
    alle = [(x, y) for y in range(NF) for x in range(NF) if dach[y, x] and art[y, x] != "X"]
    r = rs("deko")
    for x, y in alle:
        a = art[y, x]; q = r.random()
        if a in ".:_" and not res[y, x] and not voll[y, x]:
            if q < 0.05: dinge.append((y, "luefter", x, y, {}))
            elif q < 0.085: dinge.append((y, "pfuetze", x, y, {}))
            elif q < 0.16: dinge.append((y, "kleinkram", x, y, {}))
            elif q < 0.185: dinge.append((y, "gully", x, y, {}))
            elif q < 0.20: dinge.append((y, "flicken", x, y, {}))
        elif a == "Z" and stil[int(bid[y, x])] == "ziegel":
            if q < 0.012: dinge.append((y + 1, "antenne", x, y, {}))
            elif q < 0.03: dinge.append((y, "schuessel", x, y, {}))
            elif q < 0.045: dinge.append((y, "nest", x, y, {}))
    for g in H:                                            # Leitungen: von Geraeten in der Achse des Dachs zum naechsten Aufbau
        if not g["key"]: continue
        ger = [(x, y) for (_, sart, x, y, kw) in dinge if sart in ("klima", "klima3", "klima2", "tank", "haube") and bid[y, x] == g["i"]]
        r = rs("rohr", g["i"])
        for n, (x, y) in enumerate(ger):
            dx = 1 if r.random() < 0.5 else -1; L = int(r.integers(3, 9)); pts = [(x * T + 16, y * T + 29)]; cx = x
            for _ in range(L):
                if not (0 <= cx + dx < NF) or bid[y, cx + dx] != g["i"] or art[y, cx + dx] in "SG" or not dach[min(NF - 1, y + 1), cx + dx]: break
                cx += dx
            if cx == x: continue
            pts.append((cx * T + 16, y * T + 29)); dy = 1 if r.random() < 0.5 else -1; cy = y
            for _ in range(int(r.integers(1, 5))):
                if not (0 <= cy + dy < NF) or bid[cy + dy, cx] != g["i"] or art[cy + dy, cx] in "SG": break
                cy += dy
            if cy != y: pts.append((cx * T + 16, cy * T + (29 if dy > 0 else 8)))
            (Z.trasse if n % 3 == 2 else Z.rohr)(d, pts) if n % 3 == 2 else Z.rohr(d, pts, Z.ZINK if n % 2 else (150, 100, 70))
    # zeichnen, von Norden nach Sueden
    FN = dict(klima=Z.klima, klima2=Z.klima2, haube=Z.haube, luefter=Z.luefter, oberlicht=Z.oberlicht, kuppel=Z.kuppel, antenne=Z.antenne, schuessel=Z.schuessel, schuessel2=Z.schuessel2,
              tank=Z.tank, dachhaus=Z.dachhaus, liegestuhl=Z.liegestuhl, waesche=Z.waesche, taubenschlag=Z.taubenschlag, kram=Z.kram, werkstatt=Z.werkstatt, funkmast=Z.funkmast,
              schacht=Z.schacht, seilturm=Z.seilturm, leuchtschrift=Z.leuchtschrift, nest=Z.nest, pfuetze=Z.pfuetze, kleinkram=Z.kleinkram, gully=Z.gully, flicken=Z.flicken)
    for _, sart, x, y, kw in sorted(dinge, key=lambda q: (q[0], q[2])):
        r = rs("ding", sart, x, y)
        if sart == "klima3": Z.klima(d, dt, x * T, y * T, r, 3)
        elif sart == "haubeklein": Z.klima(d, dt, x * T, y * T, r, 1); d.rectangle([x * T + 9, y * T + 8, x * T + 22, y * T + 17], fill=(46, 54, 62), outline=P.INK)
        elif sart == "holzrost":
            a, b = x * T, y * T; d.rectangle([a + 2, b + 2, a + kw["w"] * T - 3, b + kw["h"] * T - 3], fill=P.W1, outline=P.INK)
            for i in range(8, kw["h"] * T - 4, 7): d.line([a + 3, b + i, a + kw["w"] * T - 4, b + i], fill=P.W2)
            for i in range(20, kw["w"] * T - 4, 37): d.line([a + i, b + 3, a + i, b + kw["h"] * T - 4], fill=P.W3)
            d.rectangle([a + 100, b + 8, a + 116, b + 20], fill=P.WH1, outline=P.INK); d.ellipse([a + 104, b + 11, a + 112, b + 17], fill=(70, 150, 200))      # Kuehltasche
        else: FN[sart](d, dt, x * T, y * T, r, **kw)
    log(f"Dinge {len(dinge)}, {time.time() - t0:.0f}s")
    # ---- Feldraster
    rows = [["H"] * NF for _ in range(NF)]
    for y in range(NF):
        for x in range(NF):
            if frei(x, y): rows[y][x] = art[y, x]
    # Taschen unter 30 Feldern gelten im Spiel als zu: melden und schliessen, damit Bild und Raster dasselbe sagen
    lab, n = ndi.label(np.array([[c != "H" for c in r_] for r_ in rows]))
    for i in range(1, n + 1):
        ys_, xs_ = np.nonzero(lab == i)
        if len(ys_) < 30:
            log(f"  Tasche mit {len(ys_)} Feldern bei {xs_[0]},{ys_[0]} ({bereich(xs_[0], ys_[0])}): nicht begehbar")
            for a, b in zip(xs_, ys_): rows[b][a] = "H"
    # Fundstellen: freie Felder quer ueber alle Daecher
    r = rs("fund"); kand = [(x, y) for x, y in alle if rows[y][x] not in "H=" and not res[y, x]]
    for k in sorted({bereich(x, y) for x, y in kand} - {None}):
        z = [q for q in kand if bereich(*q) == k]
        for i in r.choice(len(z), size=min(len(z), 3), replace=False): plan["fund"].append([int(z[i][0]), int(z[i][1])]); res[z[i][1], z[i][0]] = True
    lab, n = ndi.label(np.array([[c != "H" for c in r_] for r_ in rows]))
    for k in sorted({v for v in key.values() if v}):
        z = [(x, y) for y in range(NF) for x in range(NF) if bereich(x, y) == k and rows[y][x] != "H"]
        if not z: continue
        xs_, ys_ = [q[0] for q in z], [q[1] for q in z]
        plan["daecher"][k] = dict(name=next(g["name"] for g in H if g["key"] == k), rect=[min(xs_), min(ys_), max(xs_), max(ys_)], felder=len(z), hoch=max(g["h"] for g in H if g["key"] == k),
                                  stil=next(g["stil"] for g in H if g["key"] == k), insel=int(lab[z[0][1]][z[0][0]]), mitte=list(min(z, key=lambda q: math.hypot(q[0] - sum(xs_) / len(z), q[1] - sum(ys_) / len(z)))))
    st = plan["fest"].get("dachhaus-lobby", {}).get("at") or [69, 58]
    p = nahe(st[0], st[1] + 1, lambda a, b: all(0 <= a + i < NF and rows[b + j][a + i] in ".:_" and not voll[b + j, a + i] for i in (0, 1) for j in (0, 1)))
    for i in (0, 1):
        for j in (0, 1): rows[p[1] + j][p[0] + i] = "P"
    plan["start"] = list(p); plan["seil"] = unten(93, 72); plan["pool"] = unten(47, 98, 9)
    leer = lambda x, y: not (0 <= x < NF and 0 <= y < NF) or art[y, x] == "H"               # Abgrund (kein Dach, kein Steg)
    plan["rand"] = [x + y * NF for y in range(NF) for x in range(NF) if rows[y][x] != "H" and any(leer(x + a_, y + b_) for a_, b_ in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    return dict(base=base, top=top, rows=["".join(r_) for r_ in rows], plan=plan, spots=spots, voll=voll)


def orte(R):
    """Ortsverzeichnis: je Dach ein Bereich mit seinen Stellen, dazu die Orte, die andere Pakete ansteuern (dach.schacht, dach.manolo)."""
    rows, plan = R["rows"], R["plan"]; O = {}
    geh = lambda x, y: 0 <= x < NF and 0 <= y < NF and rows[int(y)][int(x)] != "H"
    nah = lambda x, y: any(geh(x + a, y + b) for a in (-1, 0, 1) for b in (-1, 0, 1))
    for k, D in plan["daecher"].items():
        sp = {a: [p for p in v if nah(p[0], p[1])] for a, v in R["spots"].get(k, {}).items()}
        sp["treff"] = [[D["mitte"][0] + 0.5, D["mitte"][1] + 0.5]]
        x0, y0, x1, y1 = D["rect"]; r = rs("moewe", k)
        ecken = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1) if geh(x, y) and sum(geh(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) <= 2]
        if ecken: sp["moewe"] = [[ecken[i][0] + 0.5, ecken[i][1] + 0.5] for i in r.choice(len(ecken), size=min(3, len(ecken)), replace=False)]
        sp["aussicht"] = [[v[0] + 0.5, v[1] + 0.5] for s, v in plan["stellen"].items() if s.startswith("blick-") and x0 <= v[0] <= x1 and y0 <= v[1] <= y1 and geh(*v)]
        O[f"dach.{k}"] = dict(name=f"Dach · {D['name']}", rect=D["rect"], kind="dach", tags=["dach", D["stil"]] + (["hoch"] if D["hoch"] >= 3 else []), teil="dach", spots={a: v for a, v in sp.items() if v})
    def klein(oid, name, at, tags, **sp):
        O[oid] = dict(name=name, rect=[max(1, at[0] - 1), max(1, at[1] - 1), min(NF - 2, at[0] + 1), min(NF - 2, at[1] + 1)], kind="dach", tags=["dach"] + tags, teil="dach", spots={a: v for a, v in sp.items() if v})
    F_ = plan["fest"]; St = plan["stellen"]
    if "schacht" in F_: klein("dach.schacht", "Dach · Schacht am Haupthaus", F_["schacht"]["at"], ["technik"], treff=[[F_["schacht"]["at"][0] + 0.5, F_["schacht"]["at"][1] + 0.5]])
    if "manolo" in St: klein("dach.manolo", "Dach · Manolos Reich", St["manolo"], ["technik"], treff=[[St["manolo"][0] + 0.5, St["manolo"][1] + 0.5]], gecko=[[St["manolo"][0] + 0.5, St["manolo"][1] - 0.5]])
    for n, s in (("3000", "personal-3000"), ("wi", "personal-wi"), ("2000", "personal-2000")):
        if s in St: klein(f"dach.pause-{n}", "Dach · Terrasse des Personals", St[s], ["terrasse"], treff=[[St[s][0] + 0.5, St[s][1] + 0.5]])
    for s in ("katze", "sterne", "sterne-wi"):
        if s in St: klein(f"dach.{s}", {"katze": "Dach · Katzenplatz", "sterne": "Dach · Sternenplatz", "sterne-wi": "Dach · unter der Funkantenne"}[s], St[s], [], **{("katze" if s == "katze" else "treff"): [[St[s][0] + 0.5, St[s][1] + 0.5]]})
    for h in ("dachhaus-lobby", "dachhaus-3000", "dachhaus-4000", "dachhaus-7000", "dachhaus-8000"):                 # Lampe ueber jeder Dachhaustuer
        if h in F_:
            k = next((k for k, D in plan["daecher"].items() if D["rect"][0] <= F_[h]["at"][0] <= D["rect"][2] and D["rect"][1] <= F_[h]["at"][1] <= D["rect"][3] and f"dach.{k}" in O), None)
            if k: O[f"dach.{k}"]["spots"].setdefault("gecko", []).append([F_[h]["at"][0] + 0.5, F_[h]["at"][1] + 0.5])
    return O


def schreibe(R, schnell=False):
    base, top, rows, plan = R["base"], R["top"], R["rows"], R["plan"]
    bake = zusatz.backe("dach", (base, top), schnell=True)
    if not schnell:                                        # verlustfrei nachpacken: fast so klein wie die staerkste Stufe von zusatz.backe, aber Minuten statt einer Dreiviertelstunde
        import hashlib
        d = ROOT / "art/ibiza/in-dach"; hsh = hashlib.sha256()
        for f in sorted(d.glob("*.webp")):
            im = Image.open(f); im.load()
            if f.name.startswith("base-") and not f.name.startswith("base-0-"): im = Image.fromarray(np.asarray(im.convert("RGB")) // 8 * 8 + 3)      # grobe Stufen: gemittelte Farben auf feste Stufen, sonst sind sie groesser als das Original
            im.save(f, "WEBP", lossless=True, quality=70, method=4)
            hsh.update(f.name.encode()); hsh.update(f.read_bytes())
        bake["v"] = hsh.hexdigest()[:8]; log(f"nachgepackt: {sum(f.stat().st_size for f in d.glob('*.webp')) / 1e6:.1f} MB")
    D = plan["daecher"]
    m = zusatz.mission("dach", "Über den Dächern", rows, bake=bake, unitScale=1.2,
                       welt=dict(frei=True, massstab=2.5, name="Über den Dächern", hin="Aufs Dach führen Leitern und Feuertreppen an den Häusern, die Balkone und das Treppenhaus hinter der Rezeption.",
                                 zurueck="Hinunter geht es an den Leitern und Feuertreppen am Dachrand.", plan=[[f"dach.{k}", D[k]["name"], "haus"] for k in D]))
    zusatz.schreibe("dach", m, orte(R))
    p = ROOT / "js/ibiza/dach/plan.gen.js"; p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text("// Erzeugt von tools/ibiza/dach.py: alle Felder der Karte dach, an denen das Paket etwas tut. Nicht von Hand ändern.\nexport const PLAN = " + json.dumps(plan, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8", newline="\n")
    n = sum(c != "H" for r in rows for c in r)
    log(f"dach: {n} begehbare Felder auf {len(D)} Dächern, {len(plan['auf'])} Aufgänge, {len(plan['stege'])} Stege, {len(plan['fest'])} feste Dinge, {len(plan['stellen'])} Stellen, {len(plan['fund'])} Fundfelder")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a == ["boden"]: nur_boden()
    elif a:                                          # Ausschnitte: x,y,w,h,zoom,datei[,raster] (mehrere aus einem Durchlauf); all [schnell] schreibt
        R = baue()
        for spec in [v for v in a if "," in v]:
            q = spec.split(","); x, y, w, h = (int(v) for v in q[:4]); zoom = float(q[4]); out = q[5]
            im = Image.alpha_composite(R["base"].crop((x * T, y * T, (x + w) * T, (y + h) * T)).convert("RGBA"), R["top"].crop((x * T, y * T, (x + w) * T, (y + h) * T)))
            if "raster" in q:
                dd = ImageDraw.Draw(im, "RGBA")
                for cy in range(h):
                    for cx in range(w):
                        c = R["rows"][y + cy][x + cx]
                        if c != "H": dd.rectangle([cx * T + 12, cy * T + 12, cx * T + 19, cy * T + 19], fill=(255, 60, 200, 200) if c == "P" else (60, 255, 120, 130))
            if zoom != 1: im = im.resize((round(im.width * zoom), round(im.height * zoom)), Image.NEAREST if zoom >= 1 else Image.LANCZOS)
            im.convert("RGB").save(out); log(out, im.size)
        if "all" in a: schreibe(R, schnell="schnell" in a)
    else: print(__doc__)
