"""Parkkarte backen und ansehen (Zeichner: render.py, Anleitung: NOTES.md). Alle Koordinaten in FELDERN der Karte. Vorher: export PYTHONIOENCODING=utf-8
  python tools/park/bake.py view X Y W H [zoom] [datei] [plan] [nur=boden,bauten]   Ausschnitt (linke obere Ecke, Größe) als PNG; „plan“ blendet Gitter, Orte, Stellen,
                                                        Türen und Hausnummern ein; nur = einzelne Schritte von render.SCHRITTE
  python tools/park/bake.py welt <bereich> datei.png [zoom] [prozesse]     der ganze Bereich (maschinen, hafen, dschungel, polar, rand; Vorgabe zoom 0.25), außerhalb abgedunkelt
  python tools/park/bake.py vorlage X Y W H datei.png [zoom]     derselbe Ausschnitt aus der Draufsicht des Auftraggebers (nur in die Zwischenablage, nie ins Repo)
  python tools/park/bake.py wer X Y                     was an einem Feld liegt (Bereich, Klasse, Zeichen, Haus, Gebäude, Orte)
  python tools/park/bake.py haeuser <bereich>           Kulissenhäuser: Nummer, Mitte, Winkel, Maße, was die Regeln gewählt haben
  python tools/park/bake.py gebaeude <bereich>          benannte Gebäude: Kennung, Rechteck, Höhe, Türen, Angaben
  python tools/park/bake.py regeln <bereich>            was die Regeln setzen (Name für WEG, Baustein, Feld)
  python tools/park/bake.py bausteine [modul]           Namen aller Bausteine (bau, wald, platz, gruen, hafen, mauern, boden, haeuser)
  python tools/park/bake.py naht [n]                    Selbstprüfung: überlappende Fenster sind Pixel für Pixel gleich
  python tools/park/bake.py all [prozesse]              ganze Karte: Bilder nach art/park/karte-park/, js/ibiza/park/licht.gen.js, Spielkarte mit bake (tools/park/spiel.py)
  python tools/park/bake.py teil X0 Y0 X1 Y1 [prozesse]  wie all, aber nur die Blöcke (64 x 64 Felder), die das Rechteck schneidet; gröbere Stufen, Licht und Spielkarte ganz
  python tools/park/bake.py grenzen [prozesse]          Selbstprüfung nach all: Streifen quer über jede Blockgrenze neu gerechnet, gegen die gebackenen Bilder verglichen
  python tools/park/bake.py stufen [ordner]             Selbstprüfung nach all: Farben der gröberen Stufen gegen Stufe 0, Farbsprünge an den Grenzen der Bildstücke gegen ihre Mitte
  python tools/park/bake.py licht [prozesse]            nur js/ibiza/park/licht.gen.js (ohne Bilder)"""
import hashlib, json, math, pathlib, sys, tempfile, time
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import karte as K, flaechen as F

TP, WP, HP, BLOCK, CHUNK = F.TP, F.W * F.TP, F.H * F.TP, 2048, 512
VORLAGE = pathlib.Path("D:/GPTDev/ruetherpokemon/park-quelle/draufsicht.webp")
LICHT = K.ROOT / "js/ibiza/park/licht.gen.js"
ART = ("laterne", "fenster", "schrift", "kette", "kerze", "feuer")
STELLE = {"tuer": (220, 30, 30), "theke": (200, 90, 0), "sitz": (20, 110, 200), "verkauf": (180, 0, 160), "schlange": (120, 120, 120), "treff": (0, 0, 0), "aussicht": (0, 150, 150), "stand": (160, 100, 0), "gecko": (255, 200, 0),
          "defibrillator": (0, 160, 60), "tourniquet": (0, 200, 120), "unterkunft": (255, 0, 255), "notausgang": (0, 120, 40), "sektortor": (90, 40, 160)}


def _plan(im, px0, py0):
    import render as R, haeuser as HS
    d = ImageDraw.Draw(im); w, h = im.size; rows = K.spielraster()
    for ty in range(max(0, py0 // TP), min(F.H, (py0 + h) // TP + 1)):
        for tx in range(max(0, px0 // TP), min(F.W, (px0 + w) // TP + 1)):
            c = rows[ty][tx]; x, y = tx * TP - px0, ty * TP - py0
            if c == "T": d.line([(x + 10, y + 10), (x + 22, y + 22)], fill=(30, 60, 30)); d.line([(x + 22, y + 10), (x + 10, y + 22)], fill=(30, 60, 30))
            elif c == "#": d.rectangle([x + 13, y + 13, x + 18, y + 18], fill=(20, 20, 20))
            elif c == "D": d.rectangle([x + 2, y + 2, x + 29, y + 29], outline=(255, 0, 0), width=3)
    for t in range(px0 // TP // 10 * 10, (px0 + w) // TP + 1, 10): d.line([(t * TP - px0, 0), (t * TP - px0, h)], fill=(60, 60, 60)); d.text((t * TP - px0 + 2, 1), str(t), fill=(255, 0, 0))
    for t in range(py0 // TP // 10 * 10, (py0 + h) // TP + 1, 10): d.line([(0, t * TP - py0), (w, t * TP - py0)], fill=(60, 60, 60)); d.text((1, t * TP - py0 + 2), str(t), fill=(255, 0, 0))
    for oid, o in R.orte().items():
        x0, y0, x1, y1 = o["rect"]
        if oid == "park" or o["kind"] in ("zone", "gassenstueck", "weg"): continue
        b = [x0 * TP - px0, y0 * TP - py0, (x1 + 1) * TP - px0, (y1 + 1) * TP - py0]
        if b[2] < 0 or b[3] < 0 or b[0] > w or b[1] > h: continue
        d.rectangle(b, outline=(200, 0, 120)); d.text((b[0] + 3, b[1] + 3), oid[5:], fill=(160, 0, 90))
    for o in R.orte().values():
        for art, pts in o["spots"].items():
            if art in ("parkplatz", "wegpunkt"): continue
            for p in pts: x, y = p[0] * TP - px0, p[1] * TP - py0; d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=STELLE.get(art, (255, 255, 255)), outline=(255, 255, 255))
    for h_ in HS.laden():
        x, y = h_["mitte"][0] * TP - px0, h_["mitte"][1] * TP - py0
        if 0 < x < w and 0 < y < h: t = str(h_["nr"]); d.rectangle([x - 12, y - 7, x + 12, y + 6], fill=(255, 255, 255)); d.text((x - 3 * len(t), y - 6), t, fill=(160, 0, 0))


def view(x, y, w, h, zoom=1, out="view.png", plan=False, nur=None):
    import render as R
    R.regeln(); t = time.time(); zeit = {}; base, top = R.window(round(x * TP), round(y * TP), round(w * TP), round(h * TP), nur=nur, zeit=zeit); im = Image.alpha_composite(base, top).convert("RGB")
    if plan: _plan(im, round(x * TP), round(y * TP))
    if zoom != 1: im = im.resize((round(im.width * zoom), round(im.height * zoom)), Image.NEAREST if zoom >= 1 else Image.LANCZOS)
    im.save(out); print(out, im.size, f"{time.time() - t:.1f}s", " ".join(f"{k} {v:.1f}" for k, v in zeit.items()))


def _weltblock(a):
    import render as R
    bx, by, w, h, ziel, nr = a; base, top = R.window(bx, by, w, h); q = np.asarray(Image.alpha_composite(base, top).convert("RGB")).astype(np.float32)
    q[F.bereich_px(bx, by, w, h) != nr] *= .45; return a, Image.fromarray(q.astype(np.uint8)).resize((ziel[2] - ziel[0], ziel[3] - ziel[1]), Image.LANCZOS if ziel[2] - ziel[0] < w else Image.NEAREST)


def welt(name, out, zoom=.25, procs=3, block=1536):
    t = time.time(); nr = F.BEREICHE.index(name); b = F.bereich_feld() == nr; ys, xs = np.nonzero(b); x0, y0, x1, y1 = max(0, xs.min() - 2), max(0, ys.min() - 2), min(F.W, xs.max() + 3), min(F.H, ys.max() + 3); W, H = (x1 - x0) * TP, (y1 - y0) * TP
    im = Image.new("RGB", (round(W * zoom), round(H * zoom))); L = []
    for by in range(0, H, block):
        for bx in range(0, W, block):
            w, h = min(block, W - bx), min(block, H - by)
            if b[y0 + by // TP:y0 + (by + h - 1) // TP + 1, x0 + bx // TP:x0 + (bx + w - 1) // TP + 1].any(): L.append((int(x0 * TP + bx), int(y0 * TP + by), int(w), int(h), tuple(round(v * zoom) for v in (bx, by, bx + w, by + h)), nr))
    with Pool(procs) as pool:
        for i, (a, q) in enumerate(pool.imap_unordered(_weltblock, L)): im.paste(q, a[4][:2]); print(f"  {i + 1} von {len(L)}, {time.time() - t:.0f}s", flush=True) if i % 8 == 7 else None
    im.save(out); print(out, im.size, f"Felder x {x0} bis {x1 - 1}, y {y0} bis {y1 - 1}", f"{time.time() - t:.0f}s")


def vorlage(x, y, w, h, out, zoom=1.0):
    if K.ROOT in pathlib.Path(out).resolve().parents: raise SystemExit("Die Draufsicht kommt nicht ins Repo, auch nicht in Ausschnitten: eine Datei außerhalb des Projekts angeben.")
    im = Image.open(VORLAGE); f = im.width / F.W; im.crop([round(v * f) for v in (x, y, x + w, y + h)]).convert("RGB").resize((round(w * TP * zoom), round(h * TP * zoom)), Image.LANCZOS).save(out); print(out, f"{f:.3f} Pixel der Vorlage je Feld")


def wer(x, y):
    import render as R, haeuser as HS
    tx, ty = int(x), int(y); b = int(HS.besitz()[ty, tx]); k = F.NAMEN[int(F.klassen_px(int(x * TP) if x != tx else tx * TP + 16, int(y * TP) if y != ty else ty * TP + 16, 1, 1)[0, 0])]
    print(f"Feld {tx}/{ty}: Bereich {F.bereich_von(tx, ty)}, Zeichen {K.spielraster()[ty][tx]!r}, {'begehbar' if F.begehbar()[ty, tx] else 'fest'}, gezeichnet als {k}")
    if b > 0: print("  Kulissenhaus", HS.laden()[b - 1])
    if b < 0: print("  Gebäude", HS.BENANNT[-b - 1])
    for oid, o in R.orte().items():
        if oid != "park" and o["rect"][0] <= tx <= o["rect"][2] and o["rect"][1] <= ty <= o["rect"][3]: print(f"  Ort {oid} ({o['kind']}, {o['name']})")


def liste(was, name):
    import render as R, haeuser as HS
    if was == "haeuser":
        an = {e["key"][1]: e for _, _, e in R.hausliste()}
        for h in HS.laden():
            if h["zone"] == name: e = an.get(h["nr"]); print(f"{h['nr']:>4}  Mitte {h['mitte'][0]:6.1f}/{h['mitte'][1]:6.1f}  Winkel {h['winkel']:5.1f}  {h['lang']:4.1f} x {h['breit']:4.1f} Felder  " + (f"{e['stil']}, Dach {e['dach']}, {e.get('geschosse', '–')} Geschosse" if e else "weg"))
    elif was == "gebaeude":
        for k in HS.BENANNT:
            if R.bereich_von_ort(k) == name: o = K.orte()[k]; a = R.geb_angaben(k); print(f"{k:20} {o['name']}: x {o['rect'][0]} bis {o['rect'][2]}, y {o['rect'][1]} bis {o['rect'][3]}, {o['hoehe']} m, {len(o['umriss'])} Ecken, Türen {[(x, y, s) for q, x, y, s in R.tuerlage() if q == k]}  {a if isinstance(a, dict) else 'eigene Funktion'}")
    else:
        for r, b, x, y, o in R.regeln():
            if F.bereich_von(x, y) == name: print(f"  {r:11} {b:22} {x:g}/{y:g}  {o}")


NAHT = ((280, 376), (247, 296), (170, 190), (182, 205), (352, 150), (395, 235), (410, 262), (60, 440), (430, 370), (150, 330), (320, 330), (250, 150), (340, 85), (415, 160), (105, 120), (463, 300), (240, 412), (330, 412), (200, 230), (30, 300))


def _naht(p):
    import render as R
    x, y = p[0] * TP + 11, p[1] * TP + 5; a = R.window(x, y, 400, 400); b = R.window(x + 200, y + 136, 400, 400); out = []
    for name, u, v in zip(("base", "top"), a, b):
        d = (np.asarray(u)[136:, 200:] != np.asarray(v)[:264, :200]).any(2)
        if d.any(): j = np.argwhere(d)[0]; out.append(f"{p}: {name} {int(d.sum())} Pixel verschieden, zuerst bei Feld {(x + 200 + j[1]) / TP:.2f}/{(y + 136 + j[0]) / TP:.2f}")
    return p, out


def naht(n=len(NAHT), procs=4):
    fehler = []
    with Pool(procs) as pool:
        for p, out in pool.imap_unordered(_naht, NAHT[:n]): fehler += out; print("  ", p, "gleich" if not out else out, flush=True)
    if fehler: raise SystemExit(f"{len(fehler)} Nähte:\n" + "\n".join(fehler))
    print("ok: keine Naht an", n, "Stellen")


# ---------------------------------------------------------------- ganze Karte
KW = dict(lossless=True, quality=100, method=4)           # method 6 (zusatz.backe) braucht auf dieser Karte Stunden und spart nichts
RUNDEN = {1: 10, 3: 5, 4: 4}                                          # Schrittweite je Farbkanal in den gröberen Stufen (sonst 8): Mitteln erfindet zehntausende Zwischenfarben, ungekürzt wäre Stufe 1 größer als Stufe 0


def _runden(im, L):
    """Farben eines Stücks der Stufe L auf feste Schritte runden: überall dieselbe Abbildung, also kein Farbsprung zwischen zwei Stücken, kein Farbstich, höchstens 5 von 255 daneben, die Mitte zur geraden Zahl (sonst würde jede Stufe heller). Deckung in Schritten von 17"""
    n = RUNDEN.get(L, 8); return im.point([min(255, round(v / n) * n) for v in range(256)] * 3 + ([(v + 8) // 17 * 17 for v in range(256)] if im.mode == "RGBA" else []))


def _packe(base, top, X0, Y0, stufe, out):
    """Bildstücke eines Blocks schreiben, Namen wie zusatz.backe: <ebene>-<stufe>-<x>-<y>.webp; leere top-Stücke gibt es nicht. Gelöscht wird nichts: Ein Stück, das leer geworden ist, wird durchsichtig überschrieben"""
    for cy in range(0, base.height, CHUNK):
        for cx in range(0, base.width, CHUNK):
            X, Y = X0 + cx // CHUNK, Y0 + cy // CHUNK; box = (cx, cy, min(cx + CHUNK, base.width), min(cy + CHUNK, base.height)); base.crop(box).save(out / f"base-{stufe}-{X}-{Y}.webp", **KW); q = top.crop(box); f = out / f"top-{stufe}-{X}-{Y}.webp"
            q.save(f, **KW) if q.getextrema()[3][1] > 0 or f.exists() else None


def _lichtdatei(x, y): return pathlib.Path(tempfile.gettempdir()) / f"park-licht-{x}-{y}.json"      # Lichter je Block, damit teil nur die eigenen Blöcke rechnet


def _block(a):
    import render as R
    x, y, w, h, out = a; li = []; base, top = R.window(x, y, w, h, licht=li); _packe(base.convert("RGB"), top, x // CHUNK, y // CHUNK, 0, pathlib.Path(out)); _lichtdatei(x, y).write_text(json.dumps(li), encoding="utf-8")


def _grob(a):
    """ein Stück der Stufe L aus den vier Stücken der Stufe davor (wie zusatz.backe)"""
    layer, L, X, Y, wl, hl, out = a; out = pathlib.Path(out); im = Image.new("RGB" if layer == "base" else "RGBA", (CHUNK * 2, CHUNK * 2)); da = False
    for dy in (0, 1):
        for dx in (0, 1):
            f = out / f"{layer}-{L - 1}-{2 * X + dx}-{2 * Y + dy}.webp"
            if f.exists(): im.paste(Image.open(f), (dx * CHUNK, dy * CHUNK)); da = True
    if not da: return
    _runden(im.crop((0, 0, min(CHUNK * 2, wl - 2 * X * CHUNK), min(CHUNK * 2, hl - 2 * Y * CHUNK))).reduce(2), L).save(out / f"{layer}-{L}-{X}-{Y}.webp", **KW)


def _lichtblock(a):
    import render as R
    li = []; R.window(*a, nur=("bauten", "dinge", "bereiche"), licht=li, malen=False); return li


def _bloecke(): return [(bx, by, min(BLOCK, WP - bx), min(BLOCK, HP - by)) for by in range(0, HP, BLOCK) for bx in range(0, WP, BLOCK)]


def backe(procs=3, out=None, nur=None):
    """Bilder nach art/park/karte-park/ -> (bake-Objekt für zusatz.mission, Lichter). Dieselben Dateien, Stufen und Angaben wie zusatz.backe, aber `procs` Prozesse rechnen und packen
    gleichzeitig. Wer eine kleine Probe über den Rahmen backen will: zusatz.backe(id, render.fenster, groesse=(W, H)). nur = Rechteck in Feldern: nur dessen Blöcke, der Rest bleibt liegen"""
    out = pathlib.Path(out or K.ROOT / f"art/park/karte-{K.KARTE}"); stufen = max(1, min(6, math.ceil(math.log2(max(WP, HP) / 2048)) + 1)); assert math.ceil(WP / CHUNK) <= 100, "höchstens 100 Bildstücke je Zeile"
    out.mkdir(parents=True, exist_ok=True); t = time.time()
    L_ = [b for b in _bloecke() if not nur or b[0] < nur[2] * TP and b[0] + b[2] > nur[0] * TP and b[1] < nur[3] * TP and b[1] + b[3] > nur[1] * TP]
    with Pool(procs, maxtasksperchild=12) as pool:                                # neue Prozesse nach 12 Blöcken: gemerkte Häuser geben ihren Speicher frei
        for i, _ in enumerate(pool.imap_unordered(_block, [(*b, str(out)) for b in L_])): print(f"  Block {i + 1} von {len(L_)}, {time.time() - t:.0f}s", flush=True)
        for L in range(1, stufen):
            wl, hl = math.ceil(WP / (1 << (L - 1))), math.ceil(HP / (1 << (L - 1))); nx, ny = math.ceil(math.ceil(WP / (1 << L)) / CHUNK), math.ceil(math.ceil(HP / (1 << L)) / CHUNK)
            list(pool.imap_unordered(_grob, [(la, L, X, Y, wl, hl, str(out)) for la in ("base", "top") for Y in range(ny) for X in range(nx)]))
        licht = [e for li in pool.imap(_lichtblock, [b for b in _bloecke() if not _lichtdatei(*b[:2]).exists()]) for e in li] + [e for b in _bloecke() if _lichtdatei(*b[:2]).exists() for e in json.loads(_lichtdatei(*b[:2]).read_text(encoding="utf-8"))]
    tops = {L: [int(y) * 100 + int(x) for f in out.glob(f"top-{L}-*.webp") for x, y in [f.stem.split("-")[2:]]] for L in range(stufen)}
    h = hashlib.sha256(); fs = sorted(out.glob("*.webp")); [(h.update(f.name.encode()), h.update(f.read_bytes())) for f in fs]
    print(f"Zusatzkarte {K.KARTE}: {WP} x {HP} Pixel, {stufen} Stufen, {len(fs)} Bildstücke, {sum(f.stat().st_size for f in fs) / 1e6:.1f} MB, {time.time() - t:.0f}s -> {out}")
    return {"dir": f"art/park/karte-{K.KARTE}", "chunk": CHUNK, "levels": stufen, "top": {L: sorted(v) for L, v in tops.items()}, "v": h.hexdigest()[:8]}, licht


def _min(t): h, m = t.split(":"); return int(h) * 60 + int(m)


def licht_schreiben(licht, ziel=LICHT):
    """Lichter (Weltpixel) -> js/ibiza/park/licht.gen.js, Form wie js/ibiza/stadt/licht.gen.js (tools/stadt/export.py)"""
    import render as R
    farben = list(R.LICHTFARBE); rgb = [list(R.LICHTFARBE[k]) for k in farben]; dump = lambda v: json.dumps(v, separators=(",", ":"))
    def fi(f):
        if isinstance(f, str): return farben.index(f)
        f = [int(v) for v in f]
        if f not in rgb: rgb.append(f)
        return rgb.index(f)
    licht = sorted(licht, key=lambda e: (e["y"], e["x"], e["art"])); eben = {a: [v for e in licht if e["art"] == a for v in (e["x"], e["y"])] for a in ("fenster", "kerze")}; rest = []
    for e in licht:
        if e["art"] in eben: continue
        z = [e["x"], e["y"], ART.index(e["art"]), fi(e.get("farbe", "warm")), int(round(e.get("r", 2.6) * 10)), int(e.get("b", 0)), int(e.get("h", 0)), _min(e["ab"]) if e.get("ab") else -1, _min(e["bis"]) if e.get("bis") else -1, int(e.get("blink", 0))] + list(e.get("nach") or [])
        while len(z) > 5 and z[-1] in (0, -1) and len(z) <= 10: z.pop()
        rest.append(z)
    txt = ("// Erzeugt von tools/park/bake.py (all oder licht), nicht von Hand ändern. Lichter der Parkkarte in Weltpixeln (32 je Feld), Form wie js/ibiza/stadt/licht.gen.js.\n// fenster, kerzen: x, y, x, y, … · lichter: [x, y, Art, Farbe, Radius (Zehntelfelder), Breite, Höhe, ab (Minute; -1 = bei Dunkelheit), bis, Blinken ms, x2, y2]\n"
           f"export default {{\n  arten: {dump(list(ART))},\n  farben: {dump(rgb)},\n  fenster: {dump(eben['fenster'])},\n  kerzen: {dump(eben['kerze'])},\n  lichter: {dump(rest)},\n  boote: [],\n}};\n")
    ziel.parent.mkdir(parents=True, exist_ok=True); ziel.write_text(txt, encoding="utf-8", newline="\n"); print(f"{ziel.name}: {len(eben['fenster']) // 2} Fenster, {len(eben['kerze']) // 2} Kerzen, {len(rest)} Lichter, {len(txt) // 1024} KB")


def licht(procs=3):
    with Pool(procs) as pool: licht_schreiben([e for li in pool.imap_unordered(_lichtblock, _bloecke()) for e in li])


def _gebacken(name, x, y, w, h):
    """Ausschnitt (Weltpixel) aus den Bildstücken der feinsten Stufe"""
    im = Image.new("RGB" if name == "base" else "RGBA", (w, h)); out = K.ROOT / f"art/park/karte-{K.KARTE}"
    for Y in range(y // CHUNK, (y + h - 1) // CHUNK + 1):
        for X in range(x // CHUNK, (x + w - 1) // CHUNK + 1):
            f = out / f"{name}-0-{X}-{Y}.webp"
            if f.exists(): im.paste(Image.open(f), (X * CHUNK - x, Y * CHUNK - y))
    return np.asarray(im)


def _grenze(a):
    import render as R
    base, top = R.window(*a); out = []
    for name, u in (("base", base.convert("RGB")), ("top", top)):
        u, v = np.asarray(u).astype(int), _gebacken(name, *a).astype(int)
        if name == "top": u, v = u * (u[..., 3:] > 0), v * (v[..., 3:] > 0)       # durchsichtige Pixel haben keine Farbe
        d = np.abs(u - v).max(2); j = np.argwhere(d)
        if len(j): out.append(f"{name} {len(j)} Pixel, Felder {(a[0] + j[:, 1].min()) / TP:.1f}/{(a[1] + j[:, 0].min()) / TP:.1f} bis {(a[0] + j[:, 1].max()) / TP:.1f}/{(a[1] + j[:, 0].max()) / TP:.1f}")
    return out


def grenzen(procs=4, breit=256):
    """alle Blockgrenzen: Streifen von 256 Pixeln Breite, je Block einer. Was dort anders aussieht als im gebackenen Block, hängt am Ausschnitt und wäre eine Naht"""
    L = [(x - breit // 2, by, breit, bh) for x in range(BLOCK, WP, BLOCK) for bx, by, _, bh in _bloecke() if bx == 0] + [(bx, y - breit // 2, bw, breit) for y in range(BLOCK, HP, BLOCK) for bx, by, bw, _ in _bloecke() if by == 0]; fehler = []; t = time.time()
    with Pool(procs) as pool:
        for i, o in enumerate(pool.imap_unordered(_grenze, L, chunksize=2)): fehler += o; print("  ", o, flush=True) if o else None
    print(f"{len(L)} Streifen, {time.time() - t:.0f}s")
    if fehler: raise SystemExit(f"{len(fehler)} Nähte")
    print("ok: keine Naht an den Blockgrenzen")


def stufen(ordner=None):
    """Selbstprüfung nach all: Farben der gröberen Stufen, je Feld gemittelt, gegen Stufe 0. Prüft den Farbfehler je Feld und den Farbsprung (Unterschied des Fehlers zweier Nachbarfelder)
    an den Grenzen der Bildstücke gegen die Mitte der Stücke: Eine Grenze darf nicht zu sehen sein"""
    ordner = pathlib.Path(ordner or K.ROOT / f"art/park/karte-{K.KARTE}"); schlecht = []

    def mittel(L):
        s = TP >> L; n = -(-(WP >> L) // CHUNK); g = np.zeros((F.H, F.W, 3), np.float32); k = CHUNK // s
        for Y in range(n):
            for X in range(n):
                b = Image.open(ordner / f"base-{L}-{X}-{Y}.webp").convert("RGBA"); t = ordner / f"top-{L}-{X}-{Y}.webp"
                if t.exists(): b = Image.alpha_composite(b, Image.open(t).convert("RGBA"))
                a = np.asarray(b.convert("RGB"), np.float32); h, w = a.shape[0] // s, a.shape[1] // s; g[Y * k:Y * k + h, X * k:X * k + w] = a[:h * s, :w * s].reshape(h, s, w, s, 3).mean((1, 3))
        return g

    soll = mittel(0)
    for L in range(1, 6):
        if not (ordner / f"base-{L}-0-0.webp").exists(): break
        e = mittel(L) - soll; k = CHUNK // (TP >> L); r = {}
        for wo, off in (("Grenze", 0), ("Mitte", k // 2)):
            q = [np.abs(e[:, x] - e[:, x - 1]).max(-1) for x in range(off or k, F.W, k)] + [np.abs(e[y] - e[y - 1]).max(-1) for y in range(off or k, F.H, k)]; q = np.concatenate(q); r[wo] = (float(q.mean()), float((q > 10).mean() * 100))
        stich = np.abs(e - e.mean(-1, keepdims=True)).max(-1); fehler = np.abs(e).max(-1)
        print(f"Stufe {L}: Farbfehler je Feld im Mittel {fehler.mean():.2f}, höchstens {fehler.max():.1f}; Farbstich über 8: {int((stich > 8).sum())} Felder; Farbsprung im Mittel {r['Grenze'][0]:.2f} an Grenzen, {r['Mitte'][0]:.2f} in der Mitte; über 10: {r['Grenze'][1]:.2f} % gegen {r['Mitte'][1]:.2f} %")
        if r["Grenze"][0] > 1.15 * r["Mitte"][0] + .05 or fehler.mean() > 3: schlecht.append(L)
    assert not schlecht, f"Stufen mit sichtbaren Stückgrenzen oder verfälschten Farben: {schlecht}"


def alles(procs=3, nur=None):
    import render, spiel, festes                                                          # noqa: F401  (render zuerst: spiel lädt tools/ibiza/zusatz.py, dort heißt ein Modul gleich)
    bake, li = backe(procs, nur=nur); licht_schreiben(li); festes.schreibe(); spiel.schreibe(bake)


if __name__ == "__main__":
    a = sys.argv[1:]; b = a[0] if a else ""
    if b == "view":
        frei = [v for v in a[5:] if v != "plan" and not v.startswith("nur=")]
        view(*(float(v) for v in a[1:5]), float(frei[0]) if frei else 1, frei[1] if len(frei) > 1 else "view.png", plan="plan" in a, nur=next((v[4:].split(",") for v in a if v.startswith("nur=")), None))
    elif b == "welt": welt(a[1], a[2], float(a[3]) if len(a) > 3 else .25, int(a[4]) if len(a) > 4 else 3)
    elif b == "vorlage": vorlage(*(float(v) for v in a[1:5]), a[5], float(a[6]) if len(a) > 6 else 1.0)
    elif b == "wer": wer(float(a[1]), float(a[2]))
    elif b in ("haeuser", "gebaeude", "regeln"): liste(b, a[1])
    elif b == "naht": naht(*(int(v) for v in a[1:2]))
    elif b == "all": alles(int(a[1]) if len(a) > 1 else 3)
    elif b == "teil": alles(int(a[5]) if len(a) > 5 else 3, [float(v) for v in a[1:5]])
    elif b == "grenzen": grenzen(int(a[1]) if len(a) > 1 else 4)
    elif b == "stufen": stufen(*a[1:2])
    elif b == "licht": licht(int(a[1]) if len(a) > 1 else 3)
    elif b == "bausteine":
        import render as R
        for m, mod in R.BAUSTEINE.items():
            if len(a) < 2 or a[1] == m: print(f"{m}: " + ", ".join(sorted(mod.KATALOG)))
    else: print(__doc__)
