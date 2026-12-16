"""PNOA-Orthofoto (IGN Spanien, CC BY 4.0, scne.es) im Kachelraster Zoom 20 holen -> sat20.png + sat20.txt (Format wie sat19).
Nur Vorlage im Scratchpad, kommt nie ins Repo."""
import urllib.request, io, sys
from PIL import Image
Z0, TX0, TY0, NX, NY = [int(v) for v in open("sat19.txt").read().split()]
Z = 20; k = 2 ** (Z - Z0); tx0, ty0, nx, ny = TX0 * k, TY0 * k, NX * k, NY * k
OS = 20037508.342789244; res = 2 * OS / (256 * 2 ** Z); C = 8
out = Image.new("RGB", (nx * 256, ny * 256))
for cy in range(0, ny, C):
    for cx in range(0, nx, C):
        w, h = min(C, nx - cx), min(C, ny - cy)
        minx = (tx0 + cx) * 256 * res - OS; maxy = OS - (ty0 + cy) * 256 * res
        bbox = f"{minx},{maxy - h * 256 * res},{minx + w * 256 * res},{maxy}"
        u = ("https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=OI.OrthoimageCoverage&STYLES=&CRS=EPSG:3857"
             f"&BBOX={bbox}&WIDTH={w * 256}&HEIGHT={h * 256}&FORMAT=image/jpeg")
        for a in range(4):
            try:
                b = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=90).read()
                im = Image.open(io.BytesIO(b)).convert("RGB"); break
            except Exception as e: print("retry", cx, cy, e)
        out.paste(im, (cx * 256, cy * 256)); print(cx, cy, im.size, len(b)); sys.stdout.flush()
out.save("sat20.png"); open("sat20.txt", "w").write(f"{Z} {tx0} {ty0} {nx} {ny}")
print(out.size)
