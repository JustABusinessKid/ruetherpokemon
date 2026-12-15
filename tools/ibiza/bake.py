"""Ibiza-Welt backen. Aufruf:
  python tools/ibiza/bake.py view X Y W H [zoom] [datei]   Ausschnitt in Metern (linke obere Ecke, Groesse) als PNG zur Kontrolle
  python tools/ibiza/bake.py all                            alle Stuecke nach art/ibiza/ und js/quest/ibiza.js"""
import pathlib, sys, time
import numpy as np
from PIL import Image
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F, render as R


def view(x, y, w, h, zoom=1, out="view.png"):
    px0, py0 = (round(v) for v in F.m2px(x, y))
    t = time.time()
    base, top = R.window(px0, py0, round(w * F.PPM), round(h * F.PPM))
    im = Image.alpha_composite(base.convert("RGBA"), top)
    if zoom != 1: im = im.resize((round(im.width * zoom), round(im.height * zoom)), Image.NEAREST)
    im.convert("RGB").save(out)
    print(out, im.size, f"{time.time() - t:.1f}s")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "view":
        view(*(float(v) for v in a[1:5]), float(a[5]) if len(a) > 5 else 1, a[6] if len(a) > 6 else "view.png")
    elif a[0] == "all":
        import export
        export.main()
