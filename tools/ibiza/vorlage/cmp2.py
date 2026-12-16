"""Vergleich: mein Render links, Luftbild rechts. python cmp.py X Y W H ppm out.jpg"""
import sys
sys.path.insert(0, r"D:\GPTDev\ruetherpokemon\tools\ibiza")
import frame as F, render as R
from frame1 import warp, grid
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
x, y, w, h, ppm = (float(v) for v in sys.argv[1:6]); out = sys.argv[6]
px0, py0 = (round(v) for v in F.m2px(x, y))
base, top = R.window(px0, py0, round(w * F.PPM), round(h * F.PPM))
im = Image.alpha_composite(base.convert("RGBA"), top).convert("RGB")
im = im.resize((round(w * ppm), round(h * ppm)), Image.LANCZOS)
sat = warp(x, y, x + w, y + h, ppm)
step = 50 if w > 200 else 25 if w > 120 else 10
grid(im, x, y, ppm, step, (255, 0, 255)); grid(sat, x, y, ppm, step, (255, 255, 0))
both = Image.new("RGB", (im.width * 2 + 6, im.height), (0, 0, 0))
both.paste(im, (0, 0)); both.paste(sat, (im.width + 6, 0))
both.save(out, quality=86)
print(both.size)
