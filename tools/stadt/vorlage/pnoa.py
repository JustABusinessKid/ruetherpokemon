"""PNOA-Orthofoto (IGN Spanien, CC BY 4.0, scne.es) fuer den Stadtausschnitt holen: nur Vorlage, nie ins Repo.
Aufruf: python tools/stadt/vorlage/pnoa.py ordner  -> ordner/luft_n.png (Norden oben) und ordner/luft.png (im Rahmen der Stadtkarte, 4 Pixel je Meter:
Pixel = ((x - F.X0) * 4, (y - F.Y0) * 4), deckungsgleich mit scene.ground())."""
import io, math, pathlib, sys, urllib.request
from PIL import Image
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
import frame as F
Image.MAX_IMAGE_PIXELS = None
OS = 20037508.342789244


def merc(lat, lon):
    return lon * OS / 180, math.log(math.tan((90 + lat) * math.pi / 360)) * OS / math.pi


def main(ordner):
    out_dir = pathlib.Path(ordner); out_dir.mkdir(parents=True, exist_ok=True)
    cs = [F.m2ll(x, y) for x in (F.X0, F.X1) for y in (F.Y0, F.Y1)]
    la0, la1 = min(c[0] for c in cs) - 0.0003, max(c[0] for c in cs) + 0.0003; lo0, lo1 = min(c[1] for c in cs) - 0.0003, max(c[1] for c in cs) + 0.0003
    x0, y0 = merc(la0, lo0); x1, y1 = merc(la1, lo1)
    res = 0.25 / math.cos(math.radians(F.LAT0))           # 0,25 m am Boden
    W, H = int((x1 - x0) / res), int((y1 - y0) / res); C = 2048
    out = Image.new("RGB", (W, H))
    for cy in range(0, H, C):
        for cx in range(0, W, C):
            w, h = min(C, W - cx), min(C, H - cy)
            bbox = f"{x0 + cx * res},{y1 - (cy + h) * res},{x0 + (cx + w) * res},{y1 - cy * res}"
            u = ("https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=OI.OrthoimageCoverage&STYLES=&CRS=EPSG:3857"
                 f"&BBOX={bbox}&WIDTH={w}&HEIGHT={h}&FORMAT=image/jpeg")
            for _ in range(4):
                try:
                    im = Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=90).read())).convert("RGB"); break
                except Exception as e: print("noch einmal", cx, cy, e)
            out.paste(im, (cx, cy)); print(cx, cy, im.size); sys.stdout.flush()
    out.save(out_dir / "luft_n.png")
    GP = 4; TW, TH = int((F.X1 - F.X0) * GP), int((F.Y1 - F.Y0) * GP)

    def src(px, py):
        mx, my = merc(*F.m2ll(F.X0 + px / GP, F.Y0 + py / GP))
        return (mx - x0) / res, (y1 - my) / res
    a, b, c = src(0, 0), src(TW, 0), src(0, TH)
    out.transform((TW, TH), Image.AFFINE, ((b[0] - a[0]) / TW, (c[0] - a[0]) / TH, a[0], (b[1] - a[1]) / TW, (c[1] - a[1]) / TH, a[1]), Image.BICUBIC).save(out_dir / "luft.png")
    print(out_dir / "luft.png", TW, TH)


if __name__ == "__main__":
    main(sys.argv[1])
