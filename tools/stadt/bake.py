"""Rohkarte der Stadt backen (flache Farben je Bodenklasse, Hoehenstufen als Toenung, Orte und Plaetze eingezeichnet). Aufruf:
  python tools/stadt/bake.py view X Y W H [zoom] [datei]   Ausschnitt in FELDERN (linke obere Ecke, Groesse) als PNG zur Kontrolle
  python tools/stadt/bake.py all [ordner]                  ganze Rohkarte als Bildstuecke (Vorgabe art/ibiza/in-stadt/) und die Spieldaten
Die fertige Karte backt spaeter `bau` (render.py, export.py); diese Datei ist der Platzhalter mit derselben Schnittstelle."""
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


def window(px0, py0, w, h):
    """wie tools/ibiza/render.window: (base, top) als RGBA; top ist in der Rohkarte leer"""
    return flach(px0, py0, w, h, orte=False).convert("RGBA"), Image.new("RGBA", (w, h), (0, 0, 0, 0))


def view(x, y, w, h, zoom=1, out="view.png"):
    t = time.time()
    im = flach(round(x * F.TP), round(y * F.TP), round(w * F.TP), round(h * F.TP))
    if zoom != 1: im = im.resize((round(im.width * zoom), round(im.height * zoom)), Image.NEAREST if zoom >= 1 else Image.LANCZOS)
    im.save(out)
    print(out, im.size, f"{time.time() - t:.1f}s")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a and a[0] == "view":
        view(*(float(v) for v in a[1:5]), float(a[5]) if len(a) > 5 else 1, a[6] if len(a) > 6 else "view.png")
    elif a and a[0] == "all":
        import export
        export.main(a[1] if len(a) > 1 else None)
    else:
        print(__doc__)
