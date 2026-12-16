"""Jetzige Tueren (rot, aus js/quest/ibiza.js) und Ortspunkte (gelb) ueber dem Orthofoto: python doors.py X Y W H ppm out.jpg"""
import sys, json, re, pathlib
sys.path.insert(0, r"D:\GPTDev\ruetherpokemon\tools\ibiza")
from frame1 import warp, grid
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
x, y, w, h, ppm = (float(v) for v in sys.argv[1:6]); out = sys.argv[6]
src = pathlib.Path(r"D:\GPTDev\ruetherpokemon\js\quest\ibiza.js").read_text(encoding="utf-8")
m = json.loads(re.search(r"export default (\{.*\});\n", src).group(1)); rows = m["layouts"][0]["map"]
im = warp(x, y, x + w, y + h, ppm); grid(im, x, y, ppm, 10, (255, 255, 0)); d = ImageDraw.Draw(im)
for c, L in m["legend"].items():
    if not L.get("enter"): continue
    for ty, r in enumerate(rows):
        tx = r.find(c)
        if tx < 0: continue
        mx, my = tx * 2.5 - 300, ty * 2.5 - 285
        if x <= mx <= x + w and y <= my <= y + h:
            u, v = (mx - x) * ppm, (my - y) * ppm
            d.rectangle([u, v, u + 2.5 * ppm, v + 2.5 * ppm], outline=(255, 0, 0), width=3); d.text((u + 2.5 * ppm + 3, v), L["enter"], fill=(255, 60, 60))
im.save(out, quality=88); print(im.size)
