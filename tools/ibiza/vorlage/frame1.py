import math, numpy as np
from PIL import Image, ImageDraw
LAT0, LON0 = 38.8777, 1.4015
MLAT = 111_320.0; MLON = 111_320.0*math.cos(math.radians(LAT0))
ROT = 12.0  # Grad: Bildschirm-rechts = Peilung ROT, oben = Peilung ROT-90
c, s = math.cos(math.radians(ROT)), math.sin(math.radians(ROT))
def ll2m(lat, lon):
    e, n = (lon-LON0)*MLON, (lat-LAT0)*MLAT
    return e*s + n*c, -(-e*c + n*s)   # x rechts, y unten
def m2ll(x, y):
    # x = e*s+n*c ; -y = -e*c+n*s
    e = x*s + y*c; n = x*c - y*s
    return LAT0 + n/MLAT, LON0 + e/MLON
Z, TX0, TY0, NX, NY = [int(v) for v in open("sat20.txt").read().split()]
def ll2sat(lat, lon):
    n = 2**Z
    return ((lon+180)/360*n - TX0)*256, ((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n - TY0)*256
def warp(x0, y0, x1, y1, ppm, src=None):
    """Luftbild-Ausschnitt im gedrehten Rahmen, Meter-Rechteck -> Bild mit ppm Pixel je Meter"""
    src = src or Image.open("sat20.png")
    w, h = round((x1-x0)*ppm), round((y1-y0)*ppm)
    # affine: Ausgabe-Pixel -> Quell-Pixel (linear genug auf 700 m)
    def f(px, py): return ll2sat(*m2ll(x0+px/ppm, y0+py/ppm))
    a0 = f(0,0); ax = f(w,0); ay = f(0,h)
    coef = ((ax[0]-a0[0])/w, (ay[0]-a0[0])/h, a0[0], (ax[1]-a0[1])/w, (ay[1]-a0[1])/h, a0[1])
    return src.transform((w,h), Image.AFFINE, coef, Image.BICUBIC)
def grid(im, x0, y0, ppm, step=50, col=(255,255,0)):
    d = ImageDraw.Draw(im)
    w, h = im.size
    gx = math.ceil(x0/step)*step
    while (gx-x0)*ppm < w:
        X = (gx-x0)*ppm; d.line([(X,0),(X,h)], fill=col, width=1); d.text((X+2,2), str(gx), fill=col); gx += step
    gy = math.ceil(y0/step)*step
    while (gy-y0)*ppm < h:
        Y = (gy-y0)*ppm; d.line([(0,Y),(w,Y)], fill=col, width=1); d.text((2,Y+2), str(gy), fill=col); gy += step
    return im
