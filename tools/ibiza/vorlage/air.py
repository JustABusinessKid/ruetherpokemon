"""Nur das Orthofoto (PNOA, Zoom 20) im Kartenrahmen: python air.py X Y W H ppm out.jpg [step]"""
import sys
from frame1 import warp, grid
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
x, y, w, h, ppm = (float(v) for v in sys.argv[1:6]); out = sys.argv[6]; step = int(sys.argv[7]) if len(sys.argv) > 7 else 10
im = warp(x, y, x + w, y + h, ppm)
grid(im, x, y, ppm, step, (255, 255, 0)); im.save(out, quality=90); print(im.size)
