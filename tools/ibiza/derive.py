"""Leitet aus dem Luftbild (nur lokal im Scratchpad, nicht im Repo) kleine Datenebenen ab, die der Renderer braucht:
data/veg.png (4 px/m: 0 nichts, 1 Rasen, 2 Gehoelz), data/trees.json (Kronen x, y, r in Metern), data/parasols.json (weisse Schirme).
Aufruf: python tools/ibiza/derive.py <ordner mit sat4.png>   (sat4.png = Luftbild im Rahmen, 4 px/m)"""
import json, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import frame as F

PPM = 4


def poly_mask(polys, size, ppm=PPM):
    im = Image.new("L", size, 0)
    d = ImageDraw.Draw(im)
    for p in polys:
        d.polygon([((x - F.X0) * ppm, (y - F.Y0) * ppm) for x, y in p], fill=255)
    return np.asarray(im) > 0


def main(src):
    a = np.asarray(Image.open(pathlib.Path(src) / "sat4.png").convert("RGB")).astype(np.float32)
    h, w = a.shape[:2]
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    V = a.max(2) / 255
    ws = F.osm()
    closed = lambda m: len(m) > 3 and m[0] == m[-1]
    bld = [o["m"] for o in ws if "m" in o and "building" in o["tags"] and closed(o["m"])]
    wat = [o["m"] for o in ws if "m" in o and closed(o["m"]) and (o["tags"].get("natural") == "water" or o["tags"].get("landuse") == "salt_pond" or o["tags"].get("leisure") == "swimming_pool")]
    pitch = [o["m"] for o in ws if "m" in o and closed(o["m"]) and o["tags"].get("leisure") == "pitch"]
    mb = poly_mask(bld, (w, h))
    # Daecher kippen im Luftbild nach links oben: Maske dorthin erweitern
    mb0 = mb
    mb = ndi.binary_dilation(mb, iterations=2) | ndi.shift(mb.astype(np.uint8), (-14, -12), order=0).astype(bool) | ndi.shift(mb.astype(np.uint8), (-7, -6), order=0).astype(bool)
    mx_, mn_ = a.max(2), a.min(2)
    SAT = (mx_ - mn_) / np.maximum(mx_, 1)
    mw = ndi.binary_dilation(poly_mask(wat, (w, h)), iterations=8)
    mp = poly_mask(pitch, (w, h))
    sea = (B > R + 25) & (G > R + 25)                      # Meer und Pools: tuerkis
    sea = ndi.binary_dilation(ndi.binary_opening(sea, iterations=2), iterations=6)
    exg = 2 * G - R - B
    veg = (exg > 26) & (G > R + 6) & (SAT > 0.2) & ~mb & ~mw & ~sea & ~mp
    veg = ndi.binary_opening(veg, iterations=1)
    veg = ndi.binary_closing(veg, iterations=2)
    Vs = ndi.uniform_filter(V, 9)
    dark = veg & (Vs < 0.40)
    lawn = veg & ~dark
    dark = ndi.binary_opening(dark, iterations=2)
    lawn = (veg & ~dark)
    out = np.zeros((h, w), np.uint8); out[lawn] = 1; out[dark] = 2
    # Ton des offenen Bodens: 1 hell (Pflaster/Sand), 2 rotbraun (Terrakotta, Erde), 0 sonst
    Vb = ndi.uniform_filter(V, 5); Sb = ndi.uniform_filter(SAT, 5)
    Hd = np.degrees(np.arctan2(np.sqrt(3) * (G - B), 2 * R - G - B)) % 360
    light = ~veg & (Vb > 0.72) & (Sb < 0.33)
    light = ndi.binary_closing(ndi.binary_opening(light, iterations=1), iterations=3)
    warm = ~veg & ~light & (Vb > 0.50) & (Sb > 0.22) & ((Hd < 42) | (Hd > 345))
    warm = ndi.binary_closing(ndi.binary_opening(warm, iterations=2), iterations=2)
    tone = np.zeros((h, w), np.uint8); tone[light] = 1; tone[warm] = 2
    tp = Image.fromarray(tone).convert("P"); tp.putpalette([0, 0, 0, 240, 230, 200, 200, 120, 80] + [0] * 759); tp.save(F.DATA / "tone.png", optimize=True)
    F.DATA.mkdir(exist_ok=True)
    pal = Image.fromarray(out).convert("P"); pal.putpalette([0, 0, 0, 120, 200, 90, 20, 90, 40] + [0] * 759); pal.save(F.DATA / "veg.png", optimize=True)
    # Dachmaterial im Gebaeudeumriss (Luftbild kippt Daecher nach links oben, darum versetzt abtasten): 1 grau, 2 weiss, 3 dunkel (Solar), 4 Ziegel
    sh = lambda arr: ndi.shift(arr, (10, 12), order=0, mode="nearest")
    Rs, Gs, Bs, Vs2, Ss = sh(R), sh(G), sh(B), sh(V), sh(SAT)
    roof = np.zeros((h, w), np.uint8)
    roof[mb0] = 1
    roof[mb0 & (Vs2 > 0.80) & (Ss < 0.22)] = 2
    Vm = sh(ndi.uniform_filter(V, 11)); Vq = sh(np.sqrt(np.maximum(0, ndi.uniform_filter(V * V, 11) - ndi.uniform_filter(V, 11) ** 2)))
    roof[mb0 & (Vm < 0.42) & (Vq > 0.055)] = 3
    roof[mb0 & (Rs > Gs + 28) & (Rs > Bs + 40) & (Vs2 > 0.45)] = 4
    for v in (2, 3, 4):
        mk = ndi.binary_closing(ndi.binary_opening(roof == v, iterations=2), iterations=2)
        lab_, n_ = ndi.label(mk)
        if n_:
            big = np.isin(lab_, 1 + np.nonzero(ndi.sum(mk, lab_, range(1, n_ + 1)) >= 16 * (60 if v == 3 else 40))[0])
            mk = mk & big
        roof[(roof == v) & ~mk] = 1
        roof[mk & mb0] = v
    rp = Image.fromarray(roof).convert("P"); rp.putpalette([0, 0, 0, 150, 160, 140, 250, 250, 250, 30, 50, 90, 200, 100, 70] + [0] * 753); rp.save(F.DATA / "roof.png", optimize=True)
    # Kronen: Maxima der Distanztransformation im Gehoelz
    dt = ndi.distance_transform_edt(dark)
    mx = (dt == ndi.maximum_filter(dt, size=13)) & (dt >= 3.0)
    lab, n = ndi.label(mx)
    cs = ndi.center_of_mass(mx, lab, range(1, n + 1))
    trees = [[round(F.X0 + c[1] / PPM, 1), round(F.Y0 + c[0] / PPM, 1), round(float(dt[int(c[0]), int(c[1])]) / PPM, 1)] for c in cs]
    (F.DATA / "trees.json").write_text(json.dumps(trees), encoding="utf-8")
    # weisse Schirme: sehr helle, kleine, rundliche Flecken (2.5–4.5 m)
    white = (R > 232) & (G > 228) & (B > 215) & ~mb
    white = ndi.binary_opening(white, iterations=1)
    lab, n = ndi.label(white)
    par = []
    sl = ndi.find_objects(lab)
    for i, s in enumerate(sl, 1):
        hh, ww = s[0].stop - s[0].start, s[1].stop - s[1].start
        area = int((lab[s] == i).sum())
        if 6 <= hh <= 20 and 6 <= ww <= 20 and abs(hh - ww) <= 5 and area > 0.6 * hh * ww and 36 <= area <= 320:
            cy, cx = (s[0].start + s[0].stop) / 2, (s[1].start + s[1].stop) / 2
            par.append([round(F.X0 + cx / PPM, 1), round(F.Y0 + cy / PPM, 1), round((hh + ww) / 4 / PPM, 1)])
    (F.DATA / "parasols.json").write_text(json.dumps(par), encoding="utf-8")
    print(len(trees), "Kronen,", len(par), "Schirme, Rasen", int(lawn.sum()) // 16, "m2, Gehoelz", int(dark.sum()) // 16, "m2")
    # Kontrolle
    chk = np.asarray(Image.open(pathlib.Path(src) / "sat4.png").convert("RGB")).copy()
    chk[lawn] = (chk[lawn] * 0.4 + np.array([120, 255, 60]) * 0.6).astype(np.uint8)
    chk[dark] = (chk[dark] * 0.4 + np.array([0, 90, 255]) * 0.6).astype(np.uint8)
    im = Image.fromarray(chk); d = ImageDraw.Draw(im)
    for x, y, r in trees:
        px, py = (x - F.X0) * PPM, (y - F.Y0) * PPM; d.ellipse([px - 2, py - 2, px + 2, py + 2], fill=(255, 255, 0))
    for x, y, r in par:
        px, py = (x - F.X0) * PPM, (y - F.Y0) * PPM; d.ellipse([px - r * PPM, py - r * PPM, px + r * PPM, py + r * PPM], outline=(255, 0, 0), width=2)
    im.save(pathlib.Path(src) / "derive_check.png")
    c2 = np.asarray(Image.open(pathlib.Path(src) / "sat4.png").convert("RGB")).copy()
    c2[light] = (c2[light] * 0.3 + np.array([255, 255, 0]) * 0.7).astype(np.uint8)
    c2[warm] = (c2[warm] * 0.3 + np.array([255, 0, 0]) * 0.7).astype(np.uint8)
    Image.fromarray(c2).save(pathlib.Path(src) / "tone_check.png")


if __name__ == "__main__":
    main(sys.argv[1])
