"""Fensterlage der Haeuser fuer die Bildschicht js/ibiza/bild/fassaden.js: leitet sie aus demselben Raster ab wie buildings.py (Achse, Geschoss) und
prueft jede Spalte gegen das gebackene Bild (art/ibiza). Was dort kein Glas ist (Kronen davor, Hausecken), faellt heraus. Backt nichts.
Aufruf: python tools/ibiza/fenster.py  ->  js/ibiza/bild/fenster.gen.js"""
import collections, json, math
import numpy as np
from PIL import Image
import frame as F, scene as S, buildings as B

BREIT, HOCH, MIN = 34, 56, 8      # laengere Baender (steile Fassaden, auf denen die Achse nicht weiterlaeuft) werden geteilt; schmalere Reste fallen weg


def bild(x0, y0, w, h, ebene):
    im = Image.new("RGBA", (w, h))
    for Y in range(y0 // 512, (y0 + h - 1) // 512 + 1):
        for X in range(x0 // 512, (x0 + w - 1) // 512 + 1):
            f = F.ROOT / f"art/ibiza/{ebene}-0-{X}-{Y}.webp"
            if f.exists(): im.paste(Image.open(f).convert("RGBA"), (X * 512 - x0, Y * 512 - y0))
    return np.asarray(im).astype(int)


def stuecke(sp):
    """Spalten [(x, y oben)] -> gerade Stuecke [x, y, Breite, Hoehenunterschied], hoechstens 1 px neben der wahren Kante."""
    out, a = [], 0
    while a < len(sp):
        b = next((e for e in range(len(sp) - 1, a, -1) if sp[e][0] - sp[a][0] == e - a and all(abs(sp[a][1] + (sp[e][1] - sp[a][1]) * (i - a) / (e - a) - sp[i][1]) <= 1 for i in range(a, e))), a)
        out.append([sp[a][0], sp[a][1], b - a + 1, sp[b][1] - sp[a][1]]); a = b + 1
    return [s for s in out if s[2] > 1]


def haus(i):
    """-> (Name, flach, [[Geschoss, x, y, Breite, dy, ...]], gezeichnete Pixel, davon auf Glas) | None (Haus liegt nicht im Bild oder sieht dort anders aus)"""
    b = S.buildings()[i]; c = B.config(b); spr, x0, y0, mask, hoch = B.sprite(i); h, w = mask.shape
    if x0 < 0 or y0 < 0 or x0 + w > F.WP or y0 + h > F.HP: return None
    a = np.asarray(spr).astype(int); gleich = np.abs(bild(x0, y0, w, h, "base") - a)[..., :3].sum(2) == 0
    if gleich[mask].mean() < 0.5: return None
    db, dt = np.zeros((h, w), int), np.zeros((h, w), int)
    for y in range(h - 2, -1, -1): db[y] = np.where(mask[y], db[y + 1] + 1, 0)
    for y in range(1, h): dt[y] = np.where(mask[y], dt[y - 1] + 1, 0)
    v = db - 1; fl, t = v // B.FH, v % B.FH; X, Y = np.meshgrid(np.arange(x0, x0 + w), np.arange(y0, y0 + h)); u = X + (Y + v) // 3; bx = u % B.BAY
    flach = c["style"] in ("tile", "wood", "sand") and c["floors"] == 1
    glas = mask & (db <= np.minimum(hoch, ((db + dt - 1) * 0.42).astype(int))) & (fl < c["floors"]) & ((t >= 4) & (t <= 9) & (bx > 9) & (bx < 35) if flach else (t >= 5) & (t <= 10) & (bx > 6) & (bx < 38))
    frei = glas & gleich & (bild(x0, y0, w, h, "top")[..., 3] == 0)
    W = collections.defaultdict(lambda: collections.defaultdict(list))
    for y, x in zip(*np.nonzero(glas)): W[(int(fl[y, x]), int(u[y, x]) // B.BAY)][int(x)].append(int(y))
    out, n, ok = [], 0, 0
    for (f, _), sp in sorted(W.items()):
        l = [(x + x0, min(ys) + y0) for x, ys in sorted(sp.items()) if len(ys) == 6 and frei[ys, x].sum() >= 5]
        if len(l) < MIN: continue
        teile = math.ceil(max(len(l) / BREIT, abs(l[-1][1] - l[0][1]) / HOCH))
        for k in range(teile):
            st = stuecke(l[len(l) * k // teile:len(l) * (k + 1) // teile])
            if sum(s[2] for s in st) < MIN: continue
            out.append([f] + [z for s in st for z in s])
            for x, y, br, dy in st:
                for q in range(br):
                    yy = y + round(dy * q / max(1, br - 1)) - y0; n += 6; ok += int(glas[yy:yy + 6, x + q - x0].sum())
    return c["name"] or str(b["id"]), flach, out, n, ok


if __name__ == "__main__":
    H, N, OK = {}, 0, 0
    for i in range(len(S.buildings())):
        r = haus(i)
        if not r or not r[2]: continue
        name, flach, l, n, ok = r; H[name] = dict(**({"flach": 1} if flach else {}), f=l); N += n; OK += ok
        print(f"{name:14} {len(l):4} Fenster, {100 * ok / n:.1f} % auf gebackenem Glas")
    aus = F.ROOT / "js/ibiza/bild/fenster.gen.js"
    aus.write_text("// Erzeugt von tools/ibiza/fenster.py, nicht von Hand ändern. Fenster je Haus in Weltpixeln (32 je Feld): [Geschoss, x, y oben, Breite, Höhenunterschied, …weitere Stücke], Glas ist 6 px hoch\n"
                   "export default {\n" + ",\n".join(f"  {json.dumps(k)}: {json.dumps(v, separators=(',', ':'))}" for k, v in H.items()) + ",\n};\n", encoding="utf-8", newline="\n")
    print(sum(len(v["f"]) for v in H.values()), "Fenster,", f"{100 * OK / N:.2f} % der Pixel auf Glas,", aus.stat().st_size, "Bytes")
