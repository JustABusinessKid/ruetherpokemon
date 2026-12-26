"""Rohkarte der Stadt als Bildstuecke backen: <ebene>-<stufe>-<x>-<y>.webp wie tools/ibiza/export.py (Stufe 0 = voll, jede weitere halbiert),
nur die Ebene base. Platzhalter, bis `bau` die gezeichnete Karte backt. Aufruf ueber `python tools/stadt/bake.py all [ordner]`:
ohne Ordner nach art/ibiza/in-stadt/ und mit neuen Spieldaten (js/quest/karten/stadt.gen.js, js/ibiza/orte/stadt.gen.js)."""
import hashlib, math, pathlib, sys, time
from PIL import Image
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F

CHUNK = 512
BLOCK = 2048
LEVELS = 4
DIR = "art/ibiza/in-stadt"


def main(ordner=None):
    import bake, game
    out = pathlib.Path(ordner) if ordner else F.ROOT / DIR
    out.mkdir(parents=True, exist_ok=True)
    for f in out.glob("*.webp"): f.unlink()
    t = time.time()
    for by in range(0, F.HP, BLOCK):
        for bx in range(0, F.WP, BLOCK):
            w, h = min(BLOCK, F.WP - bx), min(BLOCK, F.HP - by)
            im = bake.flach(bx, by, w, h, orte=False)
            for cy in range(0, h, CHUNK):
                for cx in range(0, w, CHUNK):
                    im.crop((cx, cy, min(cx + CHUNK, w), min(cy + CHUNK, h))).save(out / f"base-0-{(bx + cx) // CHUNK}-{(by + cy) // CHUNK}.webp", lossless=True, quality=60, method=2)
        print(f"Zeile {by // BLOCK + 1} von {math.ceil(F.HP / BLOCK)}, {time.time() - t:.0f}s"); sys.stdout.flush()
    for L in range(1, LEVELS):
        pw, ph = math.ceil(F.WP / (1 << (L - 1))), math.ceil(F.HP / (1 << (L - 1)))            # Groesse der Stufe darunter
        for Y in range(math.ceil(math.ceil(F.HP / (1 << L)) / CHUNK)):
            for X in range(math.ceil(math.ceil(F.WP / (1 << L)) / CHUNK)):
                im = Image.new("RGB", (CHUNK * 2, CHUNK * 2))
                for dy in (0, 1):
                    for dx in (0, 1):
                        f = out / f"base-{L - 1}-{2 * X + dx}-{2 * Y + dy}.webp"
                        if f.exists(): im.paste(Image.open(f), (dx * CHUNK, dy * CHUNK))
                im.crop((0, 0, max(2, min(CHUNK * 2, pw - 2 * X * CHUNK)), max(2, min(CHUNK * 2, ph - 2 * Y * CHUNK)))).reduce(2).save(out / f"base-{L}-{X}-{Y}.webp", lossless=True, quality=60, method=2)
    h = hashlib.sha256()
    for f in sorted(out.glob("*.webp")): h.update(f.read_bytes())
    n = len(list(out.glob("*.webp")))
    print(f"{n} Stücke nach {out}, {sum(f.stat().st_size for f in out.glob('*.webp')) // 1024} KB, {time.time() - t:.0f}s")
    if not ordner:
        game.write(dict(dir=DIR, chunk=CHUNK, levels=LEVELS, v=h.hexdigest()[:8], top={}))
        print("ACHTUNG: js/quest/karten/stadt.gen.js traegt jetzt bake (Rohkarte) und ist damit geaendert. Die Rohbilder und diese Aenderung NICHT committen:\n"
              "  vor dem Commit `git checkout js/quest/karten/stadt.gen.js` (oder `python tools/stadt/game.py`), art/ibiza/in-stadt/ nicht hinzufuegen.")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else None)
