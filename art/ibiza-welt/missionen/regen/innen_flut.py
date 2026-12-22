"""Innenraeume fuer die Flut (js/quest/flut.js): dieselben Raeume wie art/ibiza/in-<raum>, aber in Ebenen zerlegt wie die Aussenkarte.
  base = Raum ohne Menschen · ppl = die gemalten Gaeste und das Personal (nur bei trockenem Boden) · top = Lampen, Kronen
  obj  = Moebel einzeln auf durchsichtigem Grund, unten vom Wasser abgeschnitten, mit Schaumkante: kommt ueber das Flutwasser
Aufruf im Projektordner: python art/ibiza-welt/missionen/regen/innen_flut.py [raum …]   (liest nur aus tools/ibiza, aendert dort nichts)
Schreibt art/ibiza-welt/missionen/regen/in-<raum>/*.webp und js/ibiza/missionen/regen/innen.gen.js (bake je Raum)."""
import hashlib, json, math, pathlib, shutil, sys
import numpy as np
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / "tools/ibiza"))
import infurn as F, infurn2 as G, inroom, rooms

HERE = pathlib.Path(__file__).resolve().parent
RAEUME = ["lobby-palace", "personal", "wing-3000"]
CHUNK, TIEF = 512, 6                    # TIEF: so viele Pixel stehen die Moebel im Wasser
SCHAUM = np.array([252, 244, 220, 235], np.uint8)
person = F.person


def menschen(an):
    F.person = G.person = person if an else (lambda *a, **k: None)


def zeichne(rid, an=True, moebel=True, schatten=True):
    menschen(an)
    r = rooms.build([rid])[rid]
    if not moebel: r.items = []
    if not schatten: r.shadow = lambda *a, **k: None
    out = r.render()
    menschen(True)
    return out


def ebenen(rid):
    voll, top = zeichne(rid)
    leer, _ = zeichne(rid, an=False)
    a, b = np.asarray(voll), np.asarray(leer)
    ppl = np.where((a != b).any(axis=2)[..., None], a, 0).astype(np.uint8)
    m1, m0 = (np.asarray(zeichne(rid, an=False, moebel=q, schatten=False)[0]) for q in (True, False))
    maske = (m1 != m0).any(axis=2)
    tief = maske.copy()
    for k in range(1, TIEF + 1): tief[:-k] &= maske[k:]; tief[-k:] = False      # unterste Pixel jeder Saeule stehen im Wasser
    obj = np.where(tief[..., None], m1, 0).astype(np.uint8); obj[..., 3] = np.where(tief, 255, 0)
    kante = np.zeros_like(tief); kante[1:] = tief[:-1] & ~tief[1:]
    obj[kante] = SCHAUM
    return dict(base=leer.convert("RGB"), ppl=Image.fromarray(ppl, "RGBA"), obj=Image.fromarray(obj, "RGBA"), top=top)


def stuecke(rid):
    d = HERE / f"in-{rid}"
    if d.exists(): shutil.rmtree(d)
    d.mkdir()
    h, bake = hashlib.sha256(), dict(dir=f"art/ibiza-welt/missionen/regen/in-{rid}", chunk=CHUNK, levels=1)
    for layer, im in ebenen(rid).items():
        da = []
        for y in range(math.ceil(im.height / CHUNK)):
            for x in range(math.ceil(im.width / CHUNK)):
                t = im.crop((x * CHUNK, y * CHUNK, min((x + 1) * CHUNK, im.width), min((y + 1) * CHUNK, im.height)))
                if layer != "base" and t.getextrema()[3][1] == 0: continue
                f = d / f"{layer}-0-{x}-{y}.webp"; t.save(f, lossless=True, quality=100, method=6)
                h.update(f.read_bytes()); da.append(y * 100 + x)
        if layer != "base": bake[layer] = {"0": da}
    bake["v"] = h.hexdigest()[:8]
    print(rid, sum(f.stat().st_size for f in d.iterdir()) // 1024, "KB")
    return bake


if __name__ == "__main__":
    ziel = ROOT / "js/ibiza/missionen/regen/innen.gen.js"
    ziel.parent.mkdir(parents=True, exist_ok=True)
    alt = json.loads(ziel.read_text(encoding="utf-8").split("INNEN = ")[1].rstrip(";\n")) if ziel.exists() else {}
    for rid in sys.argv[1:] or RAEUME: alt[rid] = stuecke(rid)
    ziel.write_text("// Erzeugt von art/ibiza-welt/missionen/regen/innen_flut.py: Innenräume in Ebenen für die Flut (bake wie in js/quest/ibiza.js).\n"
                    f"export const INNEN = {json.dumps(alt)};\n", encoding="utf-8")
    # Außenkarte: Bodenhöhen der Flutkarte je Feld für die Engine (der Ausschnitt zwischen Flügel 3000, Vorfahrt und Lieferhof)
    x0, y0, x1, y1 = 56, 34, 106, 122
    f = np.asarray(Image.open(ROOT / "art/ibiza/flood.png")); k = f.shape[0] // 224
    Z = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-"
    def feld(x, y):
        t = f[y * k:(y + 1) * k, x * k:(x + 1) * k]; t = t[t < 255]
        return Z[min(63, int(round(t.mean() / 254 * 63)))] if t.size else "#"
    reihen = ["".join(feld(x, y) for x in range(x0, x1 + 1)) for y in range(y0, y1 + 1)]
    (ziel.parent / "aussen.gen.js").write_text("// Erzeugt von art/ibiza-welt/missionen/regen/innen_flut.py aus art/ibiza/flood.png: Bodenhöhe je Feld (js/quest/flut.js HOEHE).\n"
        f"export const AUSSEN = {json.dumps(dict(x=x0, y=y0, reihen=reihen))};\n", encoding="utf-8")
