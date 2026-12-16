"""Weisse Sonnenschirme im Orthofoto finden (8 px/m im Kartenrahmen): helle runde Flecken ueber Differenz zweier Glaettungen.
python par.py [schwelle] -> par.json, Kontrolle par_<name>.jpg"""
import sys, json
sys.path.insert(0, r"D:\GPTDev\ruetherpokemon\tools\ibiza")
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import frame as F, scene as S
Image.MAX_IMAGE_PIXELS = None
P = 8; T = float(sys.argv[1]) if len(sys.argv) > 1 else 9.0
im = Image.open("pnoa8.png")
a = np.asarray(im.convert("RGB")).astype(np.float32)
mn, mx = a.min(2), a.max(2)
g1, g2 = ndi.gaussian_filter(mn, 4.5), ndi.gaussian_filter(mn, 10)
dog = g1 - g2
sat = ndi.gaussian_filter(mx - mn, 3)
peak = (dog == ndi.maximum_filter(dog, size=13)) & (dog > T) & (g1 > 168) & (sat < 22)
# nicht auf Daechern
ws = F.osm(); bm = Image.new("L", (a.shape[1], a.shape[0]), 0); d = ImageDraw.Draw(bm)
for o in ws:
    if "m" in o and "building" in o["tags"] and len(o["m"]) > 3: d.polygon([((x - F.X0) * P, (y - F.Y0) * P) for x, y in o["m"]], fill=255)
bm = ndi.binary_dilation(np.asarray(bm) > 0, iterations=10)
ys, xs = np.nonzero(peak & ~bm)
out = []
R = 14; yy, xx = np.mgrid[-R:R + 1, -R:R + 1]; disc = np.hypot(xx, yy) <= R
for y, x in zip(ys, xs):
    if y < R or x < R or y >= a.shape[0] - R or x >= a.shape[1] - R: continue
    w = (mn[y - R:y + R + 1, x - R:x + R + 1] > g2[y, x] + 0.45 * (mn[y, x] - g2[y, x])) & disc
    lab, n = ndi.label(w)
    if not lab[R, R]: continue
    w = lab == lab[R, R]; area = w.sum() / P / P
    if not 2.0 <= area <= 7.5: continue
    py, px = np.nonzero(w); cov = np.cov(np.stack([px, py]).astype(float)); ev = np.linalg.eigvalsh(cov)
    if ev[1] / max(ev[0], 1e-6) > 2.0: continue          # laenglich = Liege, Weg
    out.append([round(F.X0 + (x - R + px.mean()) / P, 1), round(F.Y0 + (y - R + py.mean()) / P, 1), round(float((area / 3.1416) ** 0.5), 2)])
json.dump(out, open("par.json", "w")); print(len(out), "Schirme bei Schwelle", T)
for name, (x, y, w, h) in dict(nassau=(148, 120, 82, 68), tanit=(64, 124, 62, 62), palace=(-215, -70, 110, 90), wi=(70, 20, 90, 100), ovalada=(-135, -5, 90, 80), all=(F.X0, F.Y0, 560, 560)).items():
    c = im.crop((int((x - F.X0) * P), int((y - F.Y0) * P), int((x + w - F.X0) * P), int((y + h - F.Y0) * P))).convert("RGB")
    d = ImageDraw.Draw(c)
    for px, py, r in out:
        if x <= px <= x + w and y <= py <= y + h:
            u, v = (px - x) * P, (py - y) * P; d.ellipse([u - 9, v - 9, u + 9, v + 9], outline=(255, 0, 0), width=2 if name != "all" else 5)
    if name == "all": c = c.resize((1400, 1400), Image.LANCZOS)
    c.save(f"par_{name}.jpg", quality=85)
