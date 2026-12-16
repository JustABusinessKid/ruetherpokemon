"""Standpunkte + Blickrichtung der Standbilder eines Rundgangs als Lageplan, dazu Kontaktbogen der grossen Standbilder.
python mpplot.py <mp_json> <prefix>"""
import json, math, sys, glob, os
from PIL import Image, ImageDraw
d = json.load(open(sys.argv[1], encoding="utf-8")); pre = sys.argv[2]
pts = []
for i, im in enumerate(d["images"]):
    m = json.loads(im["metadata"])
    if m.get("camera_mode") != 0: continue
    p, q = m["camera_position"], m["camera_quaternion"]
    # Blick = q * (0,0,-1)
    x, y, z, w = q["x"], q["y"], q["z"], q["w"]
    fx = -(2 * (x * z + w * y)); fz = -(1 - 2 * (x * x + y * y))
    pts.append((i, p["x"], p["z"], fx, fz))
xs = [p[1] for p in pts]; zs = [p[2] for p in pts]
S = 28; pad = 4
x0, z0 = min(xs) - pad, min(zs) - pad
W, H = int((max(xs) - x0 + pad) * S), int((max(zs) - z0 + pad) * S)
im = Image.new("RGB", (W, H), (20, 20, 20)); dr = ImageDraw.Draw(im)
for gx in range(int(x0), int(max(xs) + pad) + 1):
    dr.line([((gx - x0) * S, 0), ((gx - x0) * S, H)], fill=(60, 60, 60) if gx % 5 else (120, 120, 120))
    if gx % 5 == 0: dr.text(((gx - x0) * S + 2, 2), str(gx), fill=(200, 200, 0))
for gz in range(int(z0), int(max(zs) + pad) + 1):
    dr.line([(0, (gz - z0) * S), (W, (gz - z0) * S)], fill=(60, 60, 60) if gz % 5 else (120, 120, 120))
    if gz % 5 == 0: dr.text((2, (gz - z0) * S + 2), str(gz), fill=(200, 200, 0))
for i, x, z, fx, fz in pts:
    a, b = (x - x0) * S, (z - z0) * S
    dr.ellipse([a - 4, b - 4, a + 4, b + 4], fill=(255, 80, 80))
    dr.line([(a, b), (a + fx * 40, b + fz * 40)], fill=(80, 255, 80), width=2)
    dr.text((a + fx * 46 - 4, b + fz * 46 - 5), str(i), fill=(255, 255, 255))
    print(i, round(x, 1), round(z, 1), "Blick", round(math.degrees(math.atan2(fz, fx))))
im.save(f"mp/plot_{pre}.png")
fs = sorted(glob.glob(f"mp/{pre}_??f.jpg"))
for s in range(0, len(fs), 8):
    sh = Image.new("RGB", (1280, 1440), (0, 0, 0))
    for k, f in enumerate(fs[s:s + 8]):
        t = Image.open(f).convert("RGB").resize((640, 360)); ImageDraw.Draw(t).text((6, 4), os.path.basename(f)[len(pre) + 1:-5], fill=(255, 255, 0))
        sh.paste(t, ((k % 2) * 640, (k // 2) * 360))
    sh.save(f"mp/big_{pre}_{s // 8}.jpg", quality=88)
print(W, H, len(fs))
