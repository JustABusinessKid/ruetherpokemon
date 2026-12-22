"""Backt die Ibiza-Welt: Bildstuecke (art/ibiza/<ebene>-<stufe>-<x>-<y>.webp, Stufe 0 = voll, jede weitere halbiert) und die
Spieldaten js/quest/ibiza.js (Feldraster fuer Kollision, Orte, Tueren, Innenkarten)."""
import hashlib, json, math, pathlib, shutil, sys, time
from multiprocessing import Pool
import numpy as np
from PIL import Image
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F

CHUNK = 512
BLOCK = 1024
LEVELS = 4
OUT = F.ROOT / "art/ibiza"


LAYERS = ("top", "obj", "ppl")     # duenne Ebenen ueber base: nur Stuecke, auf denen etwas ist (Listen in bake[ebene][stufe])


def _block(args):
    bx, by = args
    import render, props, sprites as SPR
    px0, py0 = bx * BLOCK, by * BLOCK
    w, h = min(BLOCK, F.WP - px0), min(BLOCK, F.HP - py0)
    blank = lambda: Image.new("RGBA", (w, h), (0, 0, 0, 0))
    # v30: Das Grundbild ist menschenleer. Badende, Liegende, Stehende und das Theaterpublikum kommen in die Ebene ppl, die das Spiel
    # nur bei gutem Wetter zeigt (Sebi: bei Unwetter schwimmt niemand und im Theater sitzt keiner).
    SPR.PEOPLE = False
    base, top = render.window(px0, py0, w, h)
    base = base.convert("RGB")
    obj = blank(); props.draw(obj, blank(), px0, py0, only=props.TALL)        # obj: was aus Flutwasser herausragt
    leer = blank(); props.draw(leer, blank(), px0, py0)
    SPR.PEOPLE = True
    voll = blank(); props.draw(voll, blank(), px0, py0)
    a, b = np.asarray(voll), np.asarray(leer)
    ppl = Image.fromarray(np.where((a != b).any(axis=2)[..., None], a, 0).astype(np.uint8), "RGBA")   # ppl: wo die Menschen das Bild aendern
    out = {layer: [] for layer in LAYERS}
    for cy in range(0, h, CHUNK):
        for cx in range(0, w, CHUNK):
            X, Y = (px0 + cx) // CHUNK, (py0 + cy) // CHUNK
            box = (cx, cy, min(cx + CHUNK, w), min(cy + CHUNK, h))
            base.crop(box).save(OUT / f"base-0-{X}-{Y}.webp", lossless=True, quality=100, method=6)
            for layer, im in (("top", top), ("obj", obj), ("ppl", ppl)):
                t = im.crop(box)
                if t.getextrema()[3][1] > 0:
                    t.save(OUT / f"{layer}-0-{X}-{Y}.webp", lossless=True, quality=100, method=6, exact=False)
                    out[layer].append(Y * 100 + X)
    return out


def pyramid(lists0, only=None, old=None):
    """lists0 = {ebene: Stuecke der Stufe 0}. only = geaenderte Stuecke der Stufe 0 als {(X, Y)}: dann nur deren Eltern neu rechnen,
    den Rest aus old = {ebene: {stufe: liste}} uebernehmen. Ergebnis {ebene: {stufe: liste}}."""
    lists = {layer: {0: sorted(lists0[layer])} for layer in LAYERS}
    for L in range(1, LEVELS):
        size = math.ceil(F.WP / (1 << L)); n = math.ceil(size / CHUNK)
        for layer in LAYERS: lists[layer][L] = []
        if only is not None:
            only = {(X >> 1, Y >> 1) for X, Y in only}
            for layer in LAYERS:
                o = old.get(layer, {})
                lists[layer][L] += [k for k in o.get(str(L), o.get(L, [])) if (k % 100, k // 100) not in only]
                for X, Y in only: (OUT / f"{layer}-{L}-{X}-{Y}.webp").unlink(missing_ok=True)
        for layer in ("base",) + LAYERS:
            for Y in range(n):
                for X in range(n):
                    if only is not None and (X, Y) not in only: continue
                    im = Image.new("RGB" if layer == "base" else "RGBA", (CHUNK * 2, CHUNK * 2))
                    any_ = False
                    for dy in (0, 1):
                        for dx in (0, 1):
                            f = OUT / f"{layer}-{L - 1}-{2 * X + dx}-{2 * Y + dy}.webp"
                            if f.exists():
                                im.paste(Image.open(f), (dx * CHUNK, dy * CHUNK)); any_ = True
                    if not any_: continue
                    pw = min(CHUNK * 2, math.ceil(F.WP / (1 << (L - 1))) - 2 * X * CHUNK); ph = min(CHUNK * 2, math.ceil(F.HP / (1 << (L - 1))) - 2 * Y * CHUNK)
                    im = im.crop((0, 0, pw, ph)).reduce(2)
                    im.save(OUT / f"{layer}-{L}-{X}-{Y}.webp", lossless=True, quality=100, method=6)
                    if layer != "base": lists[layer][L].append(Y * 100 + X)
        for layer in LAYERS: lists[layer][L].sort()
    return lists


def _bake(lists):
    h = hashlib.sha256()
    for f in sorted(OUT.glob("*.webp")): h.update(f.read_bytes())
    return dict(dir="art/ibiza", chunk=CHUNK, levels=LEVELS, v=h.hexdigest()[:8], **lists)


def part(x0, y0, x1, y1, procs=3):
    """Nur die 1024er-Bloecke neu backen, die das Fenster (Meter) beruehren: Stufe 0, deren Eltern in der Pyramide, Flutkarte, Spieldaten.
    Die Innenraeume bleiben, ihre Angaben kommen aus der vorhandenen js/quest/ibiza.js. Fuer Korrekturen an einer Stelle statt des vollen Bakes."""
    import game, json, re, flood
    t0 = time.time()
    src = (F.ROOT / "js/quest/ibiza.js").read_text(encoding="utf-8")
    bake = json.loads(re.search(r'"bake":(\{.*?\}),"life"', src).group(1))
    rooms = {rid: m["bake"] for rid, m in json.loads(re.search(r"export const INTERIORS = (\{.*\});", src).group(1)).items()}
    (ax, ay), (bx_, by_) = F.m2px(x0, y0), F.m2px(x1, y1)
    blocks = [(bx, by) for by in range(max(0, int(ay // BLOCK)), min(math.ceil(F.HP / BLOCK) - 1, int(by_ // BLOCK)) + 1)
              for bx in range(max(0, int(ax // BLOCK)), min(math.ceil(F.WP / BLOCK) - 1, int(bx_ // BLOCK)) + 1)]
    k = BLOCK // CHUNK
    changed = {(bx * k + i, by * k + j) for bx, by in blocks for i in range(k) for j in range(k)}
    for X, Y in changed:
        for layer in LAYERS: (OUT / f"{layer}-0-{X}-{Y}.webp").unlink(missing_ok=True)
    with Pool(procs) as pool:
        res = list(pool.imap_unordered(_block, blocks))
    old = {layer: bake.get(layer, {}) for layer in LAYERS}
    lists0 = {layer: [v for v in old[layer].get("0", []) if (v % 100, v // 100) not in changed] + [t for r in res for t in r[layer]] for layer in LAYERS}
    lists = pyramid(lists0, only=changed, old=old)
    flood.write()
    game.write(_bake(lists), rooms)
    print(f"{len(blocks)} Bloecke {blocks}, {time.time() - t0:.0f}s")


def rooms_out(only=None, old=None):
    """Innenraeume backen: art/ibiza/in-<id>/<ebene>-0-<x>-<y>.webp -> {id: bake}. only = Raum-Kennungen: nur diese neu, der Rest aus old."""
    import rooms
    out = dict(old or {}) if only else {}
    for d in OUT.glob("in-*"):
        if not only or d.name[3:] in only: shutil.rmtree(d)   # Raeume, die es nicht mehr gibt, bleiben sonst liegen
    for rid, r in rooms.build(only or None).items():
        base, top = r.render()
        d = OUT / f"in-{rid}"; d.mkdir(parents=True, exist_ok=True)
        tops = []; h = hashlib.sha256()
        for Y in range(math.ceil(base.height / CHUNK)):
            for X in range(math.ceil(base.width / CHUNK)):
                box = (X * CHUNK, Y * CHUNK, min((X + 1) * CHUNK, base.width), min((Y + 1) * CHUNK, base.height))
                base.convert("RGB").crop(box).save(d / f"base-0-{X}-{Y}.webp", lossless=True, quality=100, method=6)
                h.update((d / f"base-0-{X}-{Y}.webp").read_bytes())
                t = top.crop(box)
                if t.getextrema()[3][1] > 0:
                    t.save(d / f"top-0-{X}-{Y}.webp", lossless=True, quality=100, method=6); tops.append(Y * 100 + X)
                    h.update((d / f"top-0-{X}-{Y}.webp").read_bytes())
        out[rid] = dict(dir=f"art/ibiza/in-{rid}", chunk=CHUNK, levels=1, top={0: tops}, v=h.hexdigest()[:8])
    return out


def main(procs=6):
    import game
    t0 = time.time()
    if OUT.exists(): shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    blocks = [(bx, by) for by in range(math.ceil(F.HP / BLOCK)) for bx in range(math.ceil(F.WP / BLOCK))]
    with Pool(procs) as pool:
        res = list(pool.imap_unordered(_block, blocks))
    print(f"Stufe 0 fertig, {time.time() - t0:.0f}s", flush=True)
    lists = pyramid({layer: [t for r in res for t in r[layer]] for layer in LAYERS})
    import flood
    flood.write()                                   # Flutkarte (Starkregen) gehoert zur Karte
    bake = _bake(lists)
    game.write(bake, rooms_out())
    size = sum(f.stat().st_size for f in OUT.rglob("*.webp"))
    print(f"{len(list(OUT.rglob('*.webp')))} Stuecke, {size / 1e6:.1f} MB, {time.time() - t0:.0f}s")


if __name__ == "__main__":
    if "part" in sys.argv:       # python export.py part X0 Y0 X1 Y1 (Meter): nur die beruehrten Bloecke der Aussenkarte
        part(*(float(v) for v in sys.argv[sys.argv.index("part") + 1:sys.argv.index("part") + 5]))
    elif "rooms" in sys.argv:    # nur die Innenraeume neu backen, Aussenkarte bleibt; mit Kennungen dahinter nur diese Raeume (python export.py rooms spa gym)
        import game, json, re
        src = (F.ROOT / "js/quest/ibiza.js").read_text(encoding="utf-8")
        only = sys.argv[sys.argv.index("rooms") + 1:]
        old = {rid: m["bake"] for rid, m in json.loads(re.search(r"export const INTERIORS = (\{.*\});", src).group(1)).items()}
        game.write(json.loads(re.search(r'"bake":(\{.*?\}),"life"', src).group(1)), rooms_out(only, old))
    else:
        main()
