"""Stadtkarte backen und ansehen (Zeichner: render.py, Anleitung: NOTES.md). Alle Koordinaten in FELDERN der Karte. Aufruf:
  python tools/stadt/bake.py view X Y W H [zoom] [datei] [plan] [nur=boden,haeuser]   Ausschnitt (linke obere Ecke, Groesse) als PNG; „plan“ blendet
                                                           Gitter, Orte, Plaetze, Tuerfelder und Hausnummern ein; nur = einzelne Schritte von render.SCHRITTE
  python tools/stadt/bake.py viertel <name> datei.png [zoom]   das ganze Viertel (Vorgabe zoom 0.5), alles ausserhalb abgedunkelt
  python tools/stadt/bake.py all [ordner] [prozesse]       ganze Karte: Bildstuecke nach art/ibiza/in-stadt/, Spieldaten mit bake, js/ibiza/stadt/licht.gen.js
  python tools/stadt/bake.py roh X Y W H [zoom] [datei]    Rohkarte (flache Farben je Bodenklasse, Orte und Plaetze), wie sie der Plan gebaut hat
  python tools/stadt/bake.py haeuser <viertel>             Haeuser des Viertels: Kennung, Felder, Flaeche, Name, was die Regeln gewaehlt haben
  python tools/stadt/bake.py plaetze <viertel>             Parzellen, Liegeplaetze, Stellen des Plans und was die Regeln setzen
  python tools/stadt/bake.py wer X Y                       was an einem Feld liegt
  python tools/stadt/bake.py bausteine [modul]             Namen aller Bausteine (gruen, hafen, mauern, boden, haeuser)
  python tools/stadt/bake.py naht                          Selbstpruefung: ueberlappende Fenster sind Pixel fuer Pixel gleich (keine Naehte)"""
import pathlib, sys, time
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F, scene as S

FARBE = {S.WASSER: (62, 118, 168), S.KAI: (206, 200, 186), S.PROMENADE: (222, 208, 176), S.GASSE: (186, 172, 150), S.PLATZ: (232, 218, 170), S.TREPPE: (214, 120, 96),
         S.RAMPE: (226, 170, 110), S.STRASSE: (128, 128, 134), S.MAUER: (150, 110, 60), S.MAUERKRONE: (226, 196, 130), S.BOLLWERK: (214, 186, 128), S.GEBAEUDE: (238, 232, 222),
         S.HOF: (176, 190, 160), S.GRUEN: (106, 160, 90), S.HANG: (170, 158, 116), S.FELS: (140, 132, 124), S.STEG: (150, 110, 78), S.PFAD: (204, 186, 140), S.SOCKEL: (90, 90, 110)}
PLATZFARBE = {"tuer": (220, 30, 30), "theke": (200, 90, 0), "sitz": (20, 110, 200), "verkauf": (180, 0, 160), "schlange": (120, 120, 120), "treff": (0, 0, 0), "aussicht": (0, 150, 150),
              "kanone": (60, 60, 60), "liegeplatz": (0, 60, 140), "stand": (160, 100, 0), "halt": (255, 200, 0), "personal": (240, 120, 0)}


def flach(px0, py0, w, h, orte=True):
    """Rohbild eines Ausschnitts in Weltpixeln -> RGB"""
    k = S.GP / F.PPM
    G = S.ground()
    ys = np.clip(((py0 + np.arange(h)) * k).astype(int), 0, S.GH - 1); xs = np.clip(((px0 + np.arange(w)) * k).astype(int), 0, S.GW - 1)
    g = G[np.ix_(ys, xs)]
    lut = np.zeros((32, 3), np.float32)
    for c, f in FARBE.items(): lut[c] = f
    rgb = lut[g]
    st = S.stufe_feld()[np.ix_(np.clip((py0 + np.arange(h)) // F.TP, 0, F.HT - 1), np.clip((px0 + np.arange(w)) // F.TP, 0, F.WT - 1))].astype(np.float32)
    ton = 1.0 - 0.012 * st + 0.035 * (st % 2)                      # Hoehenstufen: nach oben etwas dunkler, jede zweite abgesetzt
    land = g != S.WASSER
    rgb[land] *= ton[land][:, None]
    haus = S.haus_nr()[np.ix_(ys, xs)]
    kante = np.zeros_like(haus, bool)
    kante[:-1] |= haus[:-1] != haus[1:]; kante[:, :-1] |= haus[:, :-1] != haus[:, 1:]
    rgb[kante & (g == S.GEBAEUDE)] *= 0.72
    im = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
    if orte: _orte(im, px0, py0)
    return im


def _orte(im, px0, py0):
    import game
    d = ImageDraw.Draw(im); w, h = im.size
    for x in range(px0 // F.TP * F.TP, px0 + w + 1, F.TP * 10):
        d.line([(x - px0, 0), (x - px0, h)], fill=(90, 90, 90)); d.text((x - px0 + 2, 1), str(x // F.TP), fill=(0, 0, 0))
    for y in range(py0 // F.TP * F.TP, py0 + h + 1, F.TP * 10):
        d.line([(0, y - py0), (w, y - py0)], fill=(90, 90, 90)); d.text((1, y - py0 + 2), str(y // F.TP), fill=(0, 0, 0))
    try: K = game.karte()
    except Exception as e:
        print("ohne Orte:", e); return
    rows = K["rows"]
    for ty in range(max(0, py0 // F.TP), min(F.HT, (py0 + h) // F.TP + 1)):
        for tx in range(max(0, px0 // F.TP), min(F.WT, (px0 + w) // F.TP + 1)):
            c = rows[ty][tx]
            if c in game.WALK: continue
            x, y = tx * F.TP - px0, ty * F.TP - py0
            if c == "T": d.line([(x + 8, y + 8), (x + 24, y + 24)], fill=(70, 90, 60)); d.line([(x + 24, y + 8), (x + 8, y + 24)], fill=(70, 90, 60))
            elif c == "#": d.rectangle([x + 13, y + 13, x + 18, y + 18], fill=(120, 100, 90))
            elif c != "W": d.rectangle([x + 2, y + 2, x + 29, y + 29], outline=(255, 0, 0), width=3)
    for oid, o in K["orte"].items():
        x0, y0, x1, y1 = o["rect"]
        if oid != "stadt": d.rectangle([x0 * F.TP - px0, y0 * F.TP - py0, (x1 + 1) * F.TP - px0, (y1 + 1) * F.TP - py0], outline=(200, 0, 120))
        if oid != "stadt": d.text((x0 * F.TP - px0 + 3, y0 * F.TP - py0 + 3), oid.replace("stadt.", ""), fill=(120, 0, 70))
        for kind, pts in o["spots"].items():
            for p in pts:
                x, y = p[0] * F.TP - px0, p[1] * F.TP - py0
                d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=PLATZFARBE.get(kind, (255, 255, 255)), outline=(255, 255, 255)); d.text((x + 8, y - 6), kind[:3], fill=(0, 0, 0))


def view(x, y, w, h, zoom=1, out="view.png", plan=False, nur=None):
    """Ausschnitt der fertigen Karte in Feldern"""
    import render as R
    t = time.time(); zeit = {}
    base, top = R.window(round(x * F.TP), round(y * F.TP), round(w * F.TP), round(h * F.TP), nur=nur, zeit=zeit)
    im = Image.alpha_composite(base, top).convert("RGB")
    if plan: _orte(im, round(x * F.TP), round(y * F.TP)); _hausnummern(im, round(x * F.TP), round(y * F.TP))
    if zoom != 1: im = im.resize((round(im.width * zoom), round(im.height * zoom)), Image.NEAREST if zoom >= 1 else Image.LANCZOS)
    im.save(out)
    print(out, im.size, f"{time.time() - t:.1f}s", " ".join(f"{k} {v:.1f}" for k, v in zeit.items()))


def _hausnummern(im, px0, py0):
    import render as R
    d = ImageDraw.Draw(im)
    for e in R.hausliste():
        x0, y0, x1, y1 = e["box"]
        if x1 < px0 or x0 > px0 + im.width or y1 < py0 or y0 > py0 + im.height: continue
        t = str(e["id"]); x, y = (x0 + x1) / 2 - px0 - 3 * len(t), (y0 + y1) / 2 - py0 - 5
        d.rectangle([x - 2, y - 1, x + 6 * len(t) + 2, y + 11], fill=(255, 255, 255)); d.text((x, y), t, fill=(160, 0, 0))


def roh(x, y, w, h, zoom=1, out="roh.png"):
    t = time.time()
    im = flach(round(x * F.TP), round(y * F.TP), round(w * F.TP), round(h * F.TP))
    if zoom != 1: im = im.resize((round(im.width * zoom), round(im.height * zoom)), Image.NEAREST if zoom >= 1 else Image.LANCZOS)
    im.save(out)
    print(out, im.size, f"{time.time() - t:.1f}s")


def viertel(name, out, zoom=0.5, block=1536):
    """Das ganze Viertel: Rechteck um seine Felder, in Bloecken gebacken, ausserhalb abgedunkelt"""
    import render as R, viertel as V
    t = time.time(); vf = V.feld() == V.NAMEN.index(name)
    ys, xs = np.nonzero(vf); x0, y0, x1, y1 = max(0, xs.min() - 2), max(0, ys.min() - 2), min(F.WT, xs.max() + 3), min(F.HT, ys.max() + 3)
    W, H = (x1 - x0) * F.TP, (y1 - y0) * F.TP
    im = Image.new("RGB", (round(W * zoom), round(H * zoom)))
    for by in range(0, H, block):
        for bx in range(0, W, block):
            w, h = min(block, W - bx), min(block, H - by)
            if not vf[(y0 * F.TP + by) // F.TP:(y0 * F.TP + by + h - 1) // F.TP + 1, (x0 * F.TP + bx) // F.TP:(x0 * F.TP + bx + w - 1) // F.TP + 1].any(): continue
            base, top = R.window(x0 * F.TP + bx, y0 * F.TP + by, w, h)
            a = np.asarray(Image.alpha_composite(base, top).convert("RGB")).astype(np.float32)
            m = np.repeat(np.repeat(vf[y0 + by // F.TP:y0 + (by + h - 1) // F.TP + 1, x0 + bx // F.TP:x0 + (bx + w - 1) // F.TP + 1], F.TP, 0), F.TP, 1)[by % F.TP:by % F.TP + h, bx % F.TP:bx % F.TP + w]
            a[~m] *= 0.45
            q = Image.fromarray(a.astype(np.uint8))
            if zoom != 1: q = q.resize((max(1, round(w * zoom)), max(1, round(h * zoom))), Image.LANCZOS if zoom < 1 else Image.NEAREST)
            im.paste(q, (round(bx * zoom), round(by * zoom)))
        print(f"  Zeile {by // block + 1} von {-(-H // block)}, {time.time() - t:.0f}s", flush=True)
    im.save(out)
    print(out, im.size, f"Felder x {x0}–{x1 - 1} / y {y0}–{y1 - 1}", f"{time.time() - t:.0f}s")


def liste_haeuser(name):
    import render as R
    for e in sorted(R.hausliste(), key=lambda e: (e["box"][1], e["box"][0])):
        if e["viertel"] != name: continue
        x0, y0, x1, y1 = (v / F.TP for v in e["box"]); q = e["eintraege"]
        was = f"bau={e['bau']}" if e["bau"] else f"Zeile aus {len(q)} Häusern" if len(q) > 1 else f"{q[0]['geschosse']} Geschosse, {q[0]['stil']}, Dach {q[0].get('dach') or 'gewürfelt'}, Sockel {q[0].get('sockel', 0)}"
        print(f"{str(e['id']):>14}  x {x0:6.1f}–{x1:6.1f}  y {y0:6.1f}–{y1:6.1f}  {(x1 - x0) * (y1 - y0) * 4:6.0f} m² Kiste  {was}{'  · ' + e['name'] if e['name'] else ''}")


def liste_plaetze(name):
    import render as R
    D = R.daten()
    print("Parzellen (Kennung, Art, Türfeld, Haus liegt: o oben · u unten · l links · r rechts; Sitzplätze):")
    for pid, p in D["parz"].items():
        if p["viertel"] != name: continue
        seite = {(0, -1): "o", (0, 1): "u", (-1, 0): "l", (1, 0): "r"}[(p["dx"], p["dy"])]
        print(f"  {pid:10} {p['kind']:8} {str(p['art']):9} Tür {p['tx']}/{p['ty']} Haus {seite}  Sitz {len(D['orte']['stadt.' + pid]['spots'].get('sitz', ()))}")
    print("Liegeplätze (Kennung für BOOTE, Boot der Regeln):")
    for b in R.boote():
        if R.V.von_feld(b["x"] / F.TP, b["y"] / F.TP) == name: print(f"  {b['id']:16} {b['art']:14} {b['laenge'] / F.PPM:4.0f} m  Bug {b['lage']:6} bei {b['x'] / F.TP:.1f}/{b['y'] / F.TP:.1f}")
    print("Stellen des Plans je Ort:")
    for oid, o in D["orte"].items():
        if "viertel-" + name in o["tags"]:
            print(f"  {oid[6:]:22} {o['kind']:11} x {o['rect'][0]}–{o['rect'][2]} y {o['rect'][1]}–{o['rect'][3]}  " + "  ".join(f"{k}: " + " ".join(f"{q[0]:g}/{q[1]:g}" for q in v) for k, v in o["spots"].items()))
    print("Regeln (Name für WEG, Baustein, Feld):")
    for regel, bs, x, y, opt in R.regeln():
        if R.V.von_feld(x, y) == name: print(f"  {regel:9} {bs:24} {x:g}/{y:g}  {opt}")


def naht(stellen=((1848, 7968), (7968, 5900), (9900, 9200), (5200, 3900), (2000, 9100),
                  (6050, 7250), (6976, 1472), (4200, 8500), (7700, 5100), (8000, 7400), (11700, 10000))):      # dazu je eine Stelle in Sa Penya, oben, Hafen, tor, La Marina, Westen (dort gab es Naehte)
    """Selbstpruefung: zwei Fenster, die sich ueberlappen, muessen im gemeinsamen Teil Pixel fuer Pixel gleich sein (sonst gibt es Naehte zwischen den Bloecken)"""
    import render as R
    for x, y in stellen:
        a = R.window(x, y, 400, 400); b = R.window(x + 200, y + 136, 400, 400)
        for name, p, q in zip(("base", "top"), a, b):
            d = (np.asarray(p)[136:, 200:] != np.asarray(q)[:264, :200]).any(2)
            assert not d.any(), f"Naht bei {x}/{y} in {name}: {int(d.sum())} Pixel verschieden, zuerst bei {np.argwhere(d)[0].tolist()}"
        print(f"  {x}/{y} gleich", flush=True)
    print("ok: keine Naht an", len(stellen), "Stellen")


def wer(x, y):
    import render as R, viertel as V, scene as S
    D = R.daten(); tx, ty = int(x), int(y)
    h = R.haus_bei(x + 0.5 if x == tx else x, y + 0.5 if y == ty else y)
    print(f"Feld {tx}/{ty}: Viertel {V.von_feld(tx, ty)}, Klasse {S.NAMES[int(D['kl'][ty, tx])]}, Zeichen {D['rows'][ty][tx]!r}, {'begehbar' if D['geh'][ty, tx] else 'fest'}, Höhe {S.hoehe_feld()[ty, tx]:.0f} m")
    if h: print(f"  Haus {h['id']} ({h['flaeche']} m², {h['art']}{', ' + h['name'] if h['name'] else ''})")
    for oid, o in D["orte"].items():
        if oid != "stadt" and o["rect"][0] <= tx <= o["rect"][2] and o["rect"][1] <= ty <= o["rect"][3]: print(f"  Ort {oid} ({o['kind']}, {o['name']})")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a and a[0] in ("view", "roh"):
        frei = [v for v in a[5:] if v != "plan" and not v.startswith("nur=")]
        zoom = float(frei[0]) if frei else 1; datei = frei[1] if len(frei) > 1 else a[0] + ".png"
        if a[0] == "roh": roh(*(float(v) for v in a[1:5]), zoom, datei)
        else: view(*(float(v) for v in a[1:5]), zoom, datei, plan="plan" in a, nur=next((v[4:].split(",") for v in a if v.startswith("nur=")), None))
    elif a and a[0] == "viertel": viertel(a[1], a[2], float(a[3]) if len(a) > 3 else 0.5)
    elif a and a[0] == "all":
        import export
        export.main(next((v for v in a[1:] if not v.isdigit()), None), int(next((v for v in a[1:] if v.isdigit()), 3)))
    elif a and a[0] == "haeuser": liste_haeuser(a[1])
    elif a and a[0] == "plaetze": liste_plaetze(a[1])
    elif a and a[0] == "wer": wer(float(a[1]), float(a[2]))
    elif a and a[0] == "naht": naht()
    elif a and a[0] == "bausteine":
        import render as R
        for m, mod in R.BAUSTEINE.items():
            if len(a) < 2 or a[1] == m: print(f"{m}: " + ", ".join(sorted(mod.KATALOG)))
    else:
        print(__doc__)
