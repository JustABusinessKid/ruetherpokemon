"""Draufsicht zuschneiden, drehen, Feldraster darueber. python fpgrid.py <in> <out> x0 y0 x1 y1 rot pxPerTile [zoom]"""
import sys
from PIL import Image, ImageDraw
src, out = sys.argv[1:3]; x0, y0, x1, y1, rot = (int(v) for v in sys.argv[3:8]); ppt = float(sys.argv[8]); zoom = float(sys.argv[9]) if len(sys.argv) > 9 else 2.5
im = Image.open(src).convert("RGB").crop((x0, y0, x1, y1))
if rot: im = im.rotate(-rot, expand=True)   # rot = Grad im Uhrzeigersinn
im = im.resize((round(im.width * zoom), round(im.height * zoom)), Image.LANCZOS)
d = ImageDraw.Draw(im); t = ppt * zoom
nx, ny = int(im.width / t) + 1, int(im.height / t) + 1
for i in range(nx + 1):
    d.line([(i * t, 0), (i * t, im.height)], fill=(255, 0, 255) if i % 5 == 0 else (255, 255, 0), width=1)
    if i < nx: d.text((i * t + 2, 1), str(i), fill=(0, 255, 255))
for j in range(ny + 1):
    d.line([(0, j * t), (im.width, j * t)], fill=(255, 0, 255) if j % 5 == 0 else (255, 255, 0), width=1)
    if j < ny: d.text((1, j * t + 2), str(j), fill=(0, 255, 255))
im.save(out, quality=90); print(im.size, nx, ny)
