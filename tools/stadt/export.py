"""Stadtkarte backen: Bildstuecke <ebene>-<stufe>-<x>-<y>.webp nach art/ibiza/in-stadt/ (base unter, top ueber den Figuren; Stufe 0 = voll, jede
weitere halbiert), dazu js/ibiza/stadt/licht.gen.js (Lichter fuer die Nacht) und die Spieldaten mit `bake` (game.write). Wie tools/ibiza/export.py.
Aufruf ueber `python tools/stadt/bake.py all [ordner] [prozesse]`: mit Ordner nur die Bilder dorthin (Probe), ohne Ordner alles.
Die Ebene `obj` der Hotelkarte (was aus Hochwasser ragt) gibt es hier nicht: Hochwasser gibt es nur im Resort."""
import json, math, pathlib, sys, time
from multiprocessing import Pool
from PIL import Image
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F

CHUNK = 512
BLOCK = 2048
LEVELS = 4
DIR = "art/ibiza/in-stadt"
LICHT = "js/ibiza/stadt/licht.gen.js"
KW = dict(lossless=True, quality=80, method=4)             # quality = Aufwand beim Packen; 100 mit method 6 braucht auf den groeberen Stufen 10 s je Stueck
ART = ("laterne", "fenster", "schrift", "kette", "kerze", "feuer")
ROH = pathlib.Path(__import__("tempfile").gettempdir()) / "stadt-licht-roh.json"


def _block(args):
    bx, by, out = args
    import render
    out = pathlib.Path(out)
    w, h = min(BLOCK, F.WP - bx), min(BLOCK, F.HP - by); licht = []
    base, top = render.window(bx, by, w, h, licht=licht)
    base = base.convert("RGB"); tops = []
    for cy in range(0, h, CHUNK):
        for cx in range(0, w, CHUNK):
            X, Y = (bx + cx) // CHUNK, (by + cy) // CHUNK; box = (cx, cy, min(cx + CHUNK, w), min(cy + CHUNK, h))
            base.crop(box).save(out / f"base-0-{X}-{Y}.webp", **KW)
            t = top.crop(box)
            if t.getextrema()[3][1] > 0:
                t.save(out / f"top-0-{X}-{Y}.webp", exact=False, **KW); tops.append(Y * 100 + X)
    return tops, licht


def pyramide(out, tops0):
    """Stufen 1 … aus den vier Stuecken der Stufe davor -> {stufe: [y * 100 + x der top-Stuecke]}"""
    tops = {0: sorted(tops0)}
    for L in range(1, LEVELS):
        tops[L] = []
        pw, ph = math.ceil(F.WP / (1 << (L - 1))), math.ceil(F.HP / (1 << (L - 1)))
        for layer in ("base", "top"):
            for Y in range(math.ceil(math.ceil(F.HP / (1 << L)) / CHUNK)):
                for X in range(math.ceil(math.ceil(F.WP / (1 << L)) / CHUNK)):
                    im = Image.new("RGB" if layer == "base" else "RGBA", (CHUNK * 2, CHUNK * 2)); da = False
                    for dy in (0, 1):
                        for dx in (0, 1):
                            f = out / f"{layer}-{L - 1}-{2 * X + dx}-{2 * Y + dy}.webp"
                            if f.exists(): im.paste(Image.open(f), (dx * CHUNK, dy * CHUNK)); da = True
                    if not da: continue
                    im.crop((0, 0, max(2, min(CHUNK * 2, pw - 2 * X * CHUNK)), max(2, min(CHUNK * 2, ph - 2 * Y * CHUNK)))).reduce(2).save(out / f"{layer}-{L}-{X}-{Y}.webp", **KW)
                    if layer == "top": tops[L].append(Y * 100 + X)
    return tops


def _licht_block(args):
    """nur die Lichter eines Blocks (ohne Boden, Bewuchs, Hafen, Festung zu malen)"""
    bx, by = args
    import render
    licht = []
    render.window(bx, by, min(BLOCK, F.WP - bx), min(BLOCK, F.HP - by), nur=("haeuser", "fronten", "dinge", "viertel"), licht=licht, malen=False)
    return licht


def rest(procs=3):
    """Stufe 0 liegt schon da (abgebrochener oder alter Bake): Lichter neu sammeln, groebere Stufen, licht.gen.js und Spieldaten schreiben"""
    import game, re
    out = F.ROOT / DIR; t = time.time()
    for f in out.glob("*.webp"):
        if not re.match(r"(base|top)-0-", f.name): f.unlink()
    tops0 = [int(m.group(2)) * 100 + int(m.group(1)) for m in (re.match(r"top-0-(\d+)-(\d+)", f.name) for f in out.glob("top-0-*.webp")) if m]
    with Pool(procs) as pool:
        licht = [e for li in pool.imap_unordered(_licht_block, [(bx, by) for by in range(0, F.HP, BLOCK) for bx in range(0, F.WP, BLOCK)]) for e in li]
    print(f"Lichter gesammelt, {time.time() - t:.0f}s", flush=True)
    fertig(out, tops0, licht, t)


def fertig(out, tops0, licht, t):
    import game
    pyramide(out, tops0)
    n = len(list(out.glob("*.webp")))
    print(f"{n} Stücke nach {out}, {sum(f.stat().st_size for f in out.glob('*.webp')) / 1e6:.1f} MB, {time.time() - t:.0f}s")
    if out == F.ROOT / DIR:
        ROH.write_text(json.dumps(licht), encoding="utf-8")                # Rohliste merken: `python tools/stadt/export.py licht` schreibt die Datei ohne neuen Bake
        licht_schreiben(licht)
        game.write(game.bild_da())                                         # dieselben Angaben, die `python tools/stadt/game.py` aus den Dateien liest


def _min(t):
    h, m = t.split(":"); return int(h) * 60 + int(m)


def licht_schreiben(licht):
    """Lichter (Weltpixel) -> js/ibiza/stadt/licht.gen.js. Fenster und Kerzen als flache Zahlenreihen, alles andere als kurze Listen,
    dazu die Boote (Heck, Laenge, Lage) fuer den Glanz an der Wasserlinie."""
    import render
    boote = []
    for b in render.boote():
        g = math.radians({"rechts": 0, "unten": 90, "links": 180, "oben": 270}[b["lage"]]); u = {"heck": 0.0, "mitte": -b["laenge"] / 2, "bug": -b["laenge"]}[b["anker"]]
        boote.append([int(round(b["x"] + math.cos(g) * u)), int(round(b["y"] + math.sin(g) * u)), int(b["laenge"]), ("rechts", "unten", "links", "oben").index(b["lage"])])
    for n in render.V.NAMEN:                                 # von Hand gesetzte Boote der Viertel (v_hafen.BOOTE_HAND: x, y in Feldern, Meter, Lage, Drehung, Art, Anker, …), nur die fast geraden
        for x, y, m, lage, dreh, art, anker, *_ in render.aus(n, "BOOTE_HAND", ()):
            if abs(dreh) > 15: continue
            g = math.radians({"rechts": 0, "unten": 90, "links": 180, "oben": 270}[lage]); L = m * F.PPM; u = {"heck": 0.0, "mitte": -L / 2, "bug": -L}[anker]
            boote.append([int(round(x * F.TP + math.cos(g) * u)), int(round(y * F.TP + math.sin(g) * u)), int(L), ("rechts", "unten", "links", "oben").index(lage)])
    farben = list(render.LICHTFARBE); rgb = [list(render.LICHTFARBE[k]) for k in farben]
    def fi(f):
        if isinstance(f, str): return farben.index(f)
        f = [int(v) for v in f]
        if f not in rgb: rgb.append(f)
        return rgb.index(f)
    licht = sorted(licht, key=lambda e: (e["y"], e["x"], e["art"]))
    fen = [v for e in licht if e["art"] == "fenster" for v in (e["x"], e["y"])]
    ker = [v for e in licht if e["art"] == "kerze" for v in (e["x"], e["y"])]
    rest = []
    for e in licht:
        if e["art"] in ("fenster", "kerze"): continue
        # [x, y, Art, Farbe, Radius in Zehntelfeldern, Breite, Hoehe, ab (Minute, -1 = sobald es dunkel ist), bis (-1 = bis zum Morgen), blink ms, x2, y2]
        z = [e["x"], e["y"], ART.index(e["art"]), fi(e.get("farbe", "warm")), int(round(e.get("r", 2.6) * 10)), int(e.get("b", 0)), int(e.get("h", 0)),
             _min(e["ab"]) if e.get("ab") else -1, _min(e["bis"]) if e.get("bis") else -1, int(e.get("blink", 0))] + (list(e["nach"]) if e.get("nach") else [])
        while len(z) > 5 and z[-1] in (0, -1) and len(z) <= 10: z.pop()
        rest.append(z)
    txt = ("// Erzeugt von tools/stadt/export.py (python tools/stadt/bake.py all), nicht von Hand ändern. Lichter der Stadtkarte in Weltpixeln (32 je Feld).\n"
           "// fenster, kerzen: x, y, x, y, … · lichter: [x, y, Art, Farbe, Radius (Zehntelfelder), Breite, Höhe, ab (Minute; -1 = bei Dunkelheit), bis, Blinken ms, x2, y2]\n"
           "// boote: [x, y des Hecks, Länge, Lage (0 Bug rechts, 1 unten, 2 links, 3 oben)]\n"
           f"export default {{\n  arten: {json.dumps(list(ART))},\n  farben: {json.dumps(rgb, separators=(',', ':'))},\n  fenster: {json.dumps(fen, separators=(',', ':'))},\n"
           f"  kerzen: {json.dumps(ker, separators=(',', ':'))},\n  lichter: {json.dumps(rest, separators=(',', ':'))},\n  boote: {json.dumps(boote, separators=(',', ':'))},\n}};\n")
    f = F.ROOT / LICHT; f.parent.mkdir(parents=True, exist_ok=True); f.write_text(txt, encoding="utf-8", newline="\n")
    print(f"{LICHT}: {len(fen) // 2} Fenster, {len(ker) // 2} Kerzen, {len(rest)} Lichter, {len(boote)} Boote, {len(txt) // 1024} KB")


def main(ordner=None, procs=3):
    import game
    out = pathlib.Path(ordner) if ordner else F.ROOT / DIR
    out.mkdir(parents=True, exist_ok=True)
    for f in out.glob("*.webp"): f.unlink()
    t = time.time()
    blocks = [(bx, by, str(out)) for by in range(0, F.HP, BLOCK) for bx in range(0, F.WP, BLOCK)]
    tops0 = []; licht = []
    with Pool(procs) as pool:
        for i, (tp, li) in enumerate(pool.imap_unordered(_block, blocks)):
            tops0 += tp; licht += li
            print(f"Block {i + 1} von {len(blocks)}, {time.time() - t:.0f}s", flush=True)
    fertig(out, tops0, licht, t)


if __name__ == "__main__":
    if sys.argv[1:] == ["rest"]: rest()                                  # Stufe 0 behalten, alles andere neu
    elif sys.argv[1:] == ["licht"]: licht_schreiben(json.loads(ROH.read_text(encoding="utf-8")))       # nur licht.gen.js neu, aus der Rohliste des letzten Bakes
    else: main(sys.argv[1] if len(sys.argv) > 1 else None)
