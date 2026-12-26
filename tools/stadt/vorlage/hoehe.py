"""Hoehenmodell holen und in den Rahmen umrechnen -> tools/stadt/data/hoehe.png (1 Pixel je Feld, Grauwert = Meter ueber dem Meer).
Quelle: MDT05 des Instituto Geográfico Nacional (CC BY 4.0, scne.es) ueber den WCS-Dienst. Aufruf: python tools/stadt/vorlage/hoehe.py [ordner]
(ordner = Zwischenablage fuer die Rohdatei dem5.tif; nach jeder Aenderung des Ausschnitts in frame.py neu laufen lassen)."""
import pathlib, sys, tempfile, urllib.request
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
import frame as F

URL = ("https://servicios.idee.es/wcs-inspire/mdt?SERVICE=WCS&REQUEST=GetCoverage&VERSION=2.0.1&COVERAGEID=Elevacion4258_5"
       "&SUBSET=Lat({s},{n})&SUBSET=Long({w},{e})&FORMAT=image/tiff")


def main(ordner):
    roh = pathlib.Path(ordner) / "dem5.tif"
    ecken = [F.m2ll(x, y) for x in (F.X0, F.X1) for y in (F.Y0, F.Y1)]
    s, n = min(c[0] for c in ecken) - 0.001, max(c[0] for c in ecken) + 0.001; w, e = min(c[1] for c in ecken) - 0.001, max(c[1] for c in ecken) + 0.001
    if not roh.exists():
        roh.write_bytes(urllib.request.urlopen(urllib.request.Request(URL.format(s=s, n=n, w=w, e=e), headers={"User-Agent": "Mozilla/5.0"}), timeout=120).read())
    im = Image.open(roh); sx, sy, _ = im.tag_v2[33550]; _, _, _, lon0, lat0, _ = im.tag_v2[33922]      # Pixelgroesse und linke obere Ecke (GeoTIFF)
    a = np.asarray(im).astype(np.float32)
    ty, tx = np.mgrid[0:F.HT, 0:F.WT]
    X = F.X0 + (tx + 0.5) * F.RES; Y = F.Y0 + (ty + 0.5) * F.RES
    lat = F.LAT0 + (X * F._c - Y * F._s) / F.MLAT; lon = F.LON0 + (X * F._s + Y * F._c) / F.MLON
    h = ndi.map_coordinates(a, [(lat0 - lat) / sy - 0.5, (lon - lon0) / sx - 0.5], order=1, mode="nearest")
    Image.fromarray(np.clip(np.round(h), 0, 255).astype(np.uint8)).save(F.DATA / "hoehe.png")
    print(F.DATA / "hoehe.png", h.shape, float(h.min()), float(h.max()))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else tempfile.gettempdir())
