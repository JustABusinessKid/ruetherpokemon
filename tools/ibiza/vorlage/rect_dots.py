import sys, json
from PIL import Image, ImageDraw
src, js, out = sys.argv[1:4]; x0, z0, x1, z1, ppm = (float(v) for v in sys.argv[4:9])
im = Image.open(src).convert("RGB"); d = ImageDraw.Draw(im)
for gx in range(int(x0), int(x1) + 1):
    if gx % 5 == 0: d.line([((gx - x0) * ppm, 0), ((gx - x0) * ppm, im.height)], fill=(255, 255, 0)); d.text(((gx - x0) * ppm + 2, 2), str(gx), fill=(255, 255, 0))
for gz in range(int(z0), int(z1) + 1):
    if gz % 5 == 0: d.line([(0, (z1 - gz) * ppm), (im.width, (z1 - gz) * ppm)], fill=(255, 255, 0)); d.text((2, (z1 - gz) * ppm + 2), str(gz), fill=(255, 255, 0))
dd = json.load(open(js, encoding="utf-8")); seen = set()
for i, e in enumerate(dd["images"]):
    m = json.loads(e["metadata"])
    if m.get("camera_mode") != 0: continue
    p = m["camera_position"]; k = (round(p["x"], 1), round(p["z"], 1))
    if k in seen or p["y"] > 3: continue
    seen.add(k); u, v = (p["x"] - x0) * ppm, (z1 - p["z"]) * ppm
    d.ellipse([u - 5, v - 5, u + 5, v + 5], fill=(255, 0, 0), outline=(255, 255, 255)); d.text((u + 6, v - 6), str(i), fill=(255, 255, 255))
im.save(out, quality=90); print(im.size)
