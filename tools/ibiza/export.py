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


def _block(args):
    bx, by = args
    import render
    px0, py0 = bx * BLOCK, by * BLOCK
    w, h = min(BLOCK, F.WP - px0), min(BLOCK, F.HP - py0)
    base, top = render.window(px0, py0, w, h)
    base = base.convert("RGB")
    import props                                    # Ebene obj: was aus Flutwasser herausragt, einzeln auf durchsichtigem Grund
    obj = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    props.draw(obj, Image.new("RGBA", (w, h), (0, 0, 0, 0)), px0, py0, only=props.TALL)
    tops, objs = [], []
    for cy in range(0, h, CHUNK):
        for cx in range(0, w, CHUNK):
            X, Y = (px0 + cx) // CHUNK, (py0 + cy) // CHUNK
            box = (cx, cy, min(cx + CHUNK, w), min(cy + CHUNK, h))
            base.crop(box).save(OUT / f"base-0-{X}-{Y}.webp", lossless=True, quality=100, method=6)
            t = top.crop(box)
            if t.getextrema()[3][1] > 0:
                t.save(OUT / f"top-0-{X}-{Y}.webp", lossless=True, quality=100, method=6, exact=False)
                tops.append(Y * 100 + X)
            o = obj.crop(box)
            if o.getextrema()[3][1] > 0:
                o.save(OUT / f"obj-0-{X}-{Y}.webp", lossless=True, quality=100, method=6, exact=False)
                objs.append(Y * 100 + X)
    return tops, objs


def pyramid(tops0, objs0):
    tops = {0: sorted(tops0)}; objs = {0: sorted(objs0)}
    for L in range(1, LEVELS):
        size = math.ceil(F.WP / (1 << L)); n = math.ceil(size / CHUNK); tops[L] = []; objs[L] = []
        for layer in ("base", "top", "obj"):
            for Y in range(n):
                for X in range(n):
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
                    if layer == "top": tops[L].append(Y * 100 + X)
                    if layer == "obj": objs[L].append(Y * 100 + X)
    return tops, objs


def rooms_out():
    """Innenraeume backen: art/ibiza/in-<id>/<ebene>-0-<x>-<y>.webp -> {id: bake}"""
    import rooms
    out = {}
    for old in OUT.glob("in-*"): shutil.rmtree(old)          # Raeume, die es nicht mehr gibt, bleiben sonst liegen
    for rid, r in rooms.build().items():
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
    tops0 = [t for r in res for t in r[0]]; objs0 = [t for r in res for t in r[1]]
    print(f"Stufe 0 fertig, {time.time() - t0:.0f}s")
    tops, objs = pyramid(tops0, objs0)
    import flood
    flood.write()                                   # Flutkarte (Starkregen) gehoert zur Karte
    h = hashlib.sha256()
    for f in sorted(OUT.glob("*.webp")): h.update(f.read_bytes())
    bake = dict(dir="art/ibiza", chunk=CHUNK, levels=LEVELS, top=tops, obj=objs, v=h.hexdigest()[:8])
    game.write(bake, rooms_out())
    size = sum(f.stat().st_size for f in OUT.rglob("*.webp"))
    print(f"{len(list(OUT.rglob('*.webp')))} Stuecke, {size / 1e6:.1f} MB, {time.time() - t0:.0f}s")


if __name__ == "__main__":
    if "rooms" in sys.argv:      # nur die Innenraeume neu backen, Aussenkarte bleibt
        import game, json, re
        src = (F.ROOT / "js/quest/ibiza.js").read_text(encoding="utf-8")
        game.write(json.loads(re.search(r'"bake":(\{.*?\}),"life"', src).group(1)), rooms_out())
    else:
        main()
