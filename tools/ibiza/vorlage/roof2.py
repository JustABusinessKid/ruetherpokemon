"""Dachmaterial je Gebaeude aus dem Orthofoto (PNOA, 4 px/m): 1 grau, 2 weiss, 3 dunkel (Solar), 4 Ziegel -> tools/ibiza/data/roof.png"""
import sys
sys.path.insert(0, r"D:\GPTDev\ruetherpokemon\tools\ibiza")
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import frame as F, scene as S
a = np.asarray(Image.open("pnoa4/sat4.png").convert("RGB")).astype(np.float32)
h, w = a.shape[:2]; R, G, B = a[..., 0], a[..., 1], a[..., 2]
mx, mn = a.max(2), a.min(2); V = mx / 255; SAT = (mx - mn) / np.maximum(mx, 1)
im = Image.new("L", (w, h), 0); d = ImageDraw.Draw(im)
for b in S.buildings(): d.polygon([((x - F.X0) * 4, (y - F.Y0) * 4) for x, y in b["m"]], fill=255)
mb = np.asarray(im) > 0
roof = np.zeros((h, w), np.uint8); roof[mb] = 1
roof[mb & (V > 0.74) & (SAT < 0.16)] = 2
Vm = ndi.uniform_filter(V, 9)
inner = ndi.binary_erosion(mb, iterations=10)        # nicht im Randstreifen: dort liegt der Schatten der Fassade
roof[inner & (Vm < 0.46) & (Vm > 0.22) & (B >= R - 4) & (SAT < 0.30)] = 3
roof[mb & (R > G + 22) & (R > B + 30) & (V > 0.38)] = 4
old = np.asarray(Image.open(F.DATA / "roof.png"))
for v in (2, 3, 4):
    mk = ndi.binary_closing(ndi.binary_opening(roof == v, iterations=2), iterations=3)
    lab, n = ndi.label(mk)
    if n:
        big = np.isin(lab, 1 + np.nonzero(ndi.sum(mk, lab, range(1, n + 1)) >= 16 * (30 if v == 3 else 24))[0]); mk &= big
    roof[(roof == v) & ~mk] = 1; roof[mk & mb] = v
for v in (1, 2, 3, 4): print(v, int((roof == v).sum()) // 16, "m2 (alt", int((old == v).sum()) // 16, ")")
rp = Image.fromarray(roof).convert("P"); rp.putpalette([0, 0, 0, 150, 160, 140, 250, 250, 250, 30, 50, 90, 200, 100, 70] + [0] * 753); rp.save(F.DATA / "roof.png", optimize=True)
