"""Zusatzkarte „meer“ (Paket tauchen): der Meeresgrund vor dem Strand und die drei grossen Becken von unten, lagegleich zur Hotelkarte (Feld x, y hier =
Feld x, y auf „out“; darunter 24 Zeilen Tiefe, die es oben nicht gibt). Wo Wasser ist, liest das Skript aus der gebackenen Hotelkarte (art/ibiza/base-0-*)
und aus dem Feldraster (js/quest/ibiza.js): Ufer, Beckenrand und Seegraswiesen liegen pixelgenau unter dem, was man oben sieht; die Boote oben werden
erkannt und bekommen unten Rumpf und Ankerkette. Erfunden: die Grotte im Osten, das Wrack, Amphoren, alles Verlorene.
    python tools/ibiza/meer.py            backt art/ibiza/in-meer/, schreibt Karte, Orte und js/ibiza/tauchen/lage.gen.js
    python tools/ibiza/meer.py bild X Y B H datei.png [zoom]   nur ein Ausschnitt (Felder) als PNG zum Ansehen, nichts wird geschrieben"""
import sys, json, math, pathlib, subprocess
HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER))
ROOT = HIER.parent.parent
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import zusatz
T, W, H0, TIEF = 32, 224, 224, 24
H = H0 + TIEF
LEINE = 201.5                                   # Bojenleine der Badezone (Felder, y); gezeichnet oben von der Bildschicht, hier die Gewichte
GASSE = (91.5, 104.5)                           # Bootsgasse beim Wassersport: zwei Leinen vom Ufer zur Bojenleine
INSEL, BOJE, FISCHER, RIFF, SANDBANK = (78, 206), (112, 210), (150, 206), (40, 212), (205, 207)   # Orte des Pakets strand auf dem Wasser
KISTEN = {"di": (211, 198), "do": (43, 206), "so": (121, 196)}                                    # unter dem Schmugglerboot des Pakets nachts
WRACK = (101, 236)
AMPHOREN = [(61, 227), (133, 229), (177, 226)]
BECKEN = {"palace": (50, 100, "Pool Palace"), "ovalada": (80, 121, "Ovaler Pool"), "insel": (163, 140, "Pool White Island")}
DUNKEL = (12, 15, 24)

def zuf(a, b=0, c=0):
    h = (a * 374761393 + b * 668265263 + c * 2246822519) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((h ^ (h >> 16)) & 0xFFFFFFFF) / 4294967296

def raster():
    js = "import('./js/quest/ibiza.js').then(m => console.log(JSON.stringify(m.default.layouts[0].map)))"
    return json.loads(subprocess.run(["node", "-e", js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)

def hotel(x0, y0, w, h):
    """Ausschnitt der gebackenen Hotelkarte in Feldern -> RGB-Feld (h*32, w*32, 3)."""
    aus = np.zeros((h * T, w * T, 3), np.uint8)
    for ty in range(y0 * T // 512, ((y0 + h) * T - 1) // 512 + 1):
        for tx in range(x0 * T // 512, ((x0 + w) * T - 1) // 512 + 1):
            f = ROOT / f"art/ibiza/base-0-{tx}-{ty}.webp"
            if not f.exists(): continue
            a = np.array(Image.open(f).convert("RGB")); px, py = tx * 512 - x0 * T, ty * 512 - y0 * T
            sx0, sy0 = max(0, -px), max(0, -py); dx0, dy0 = max(0, px), max(0, py)
            bw, bh = min(a.shape[1] - sx0, aus.shape[1] - dx0), min(a.shape[0] - sy0, aus.shape[0] - dy0)
            if bw > 0 and bh > 0: aus[dy0:dy0 + bh, dx0:dx0 + bw] = a[sy0:sy0 + bh, sx0:sx0 + bw]
    return aus

def gross(m):                                    # Feldmaske -> Pixelmaske
    return np.kron(m, np.ones((T, T), bool))

def welle(x, y):                                 # ruhiges Rauschen aus Sinuswellen, -1..1 (x, y in Pixeln; broadcastet)
    return np.sin(x / 173 + 1.3) * 0.5 + np.sin(x / 61 + y / 97) * 0.3 + np.sin(x / 29 - y / 41 + 2) * 0.2

SAND = [(226, 220, 182), (204, 214, 180), (172, 204, 180), (140, 190, 178), (108, 170, 170), (80, 148, 160), (58, 124, 146), (42, 100, 128)]
STUFEN = [18, 60, 140, 260, 420, 620, 860]
TIEFE = [(30, 80, 110), (21, 60, 90), (14, 42, 68), (9, 28, 48), (6, 18, 34)]

class Bau:
    def __init__(self):
        self.out = raster()
        w = np.array([[c == "W" for c in r] for r in self.out])
        lab, _ = ndi.label(w)
        self.meer = lab == lab[220, 112]
        self.becken = {k: lab == lab[y, x] for k, (x, y, _) in BECKEN.items()}
        self.base = np.empty((H * T, W * T, 3), np.uint8); self.base[:] = DUNKEL
        self.top = np.zeros((H * T, W * T, 4), np.uint8)
        self.frei = np.zeros((H, W), bool)       # begehbar (unter Wasser oder Grottenboden)
        self.art = np.full((H, W), "#", "<U1")
        self.fels = np.zeros((H, W), bool)       # grosse Felsen, Wrackwand: nachtraeglich gesperrt
        self.lage = {}
        self.orte = {}
    # ---------- Meer ----------
    def see(self):
        y0 = 176; h = H - y0
        hot = hotel(0, y0, W, H0 - y0).astype(np.int16)
        r, g, b = hot[..., 0], hot[..., 1], hot[..., 2]
        fein = (b > r + 20) & (g > r)                                    # Wasserfarben der Hotelkarte (auch Schaum)
        zelle = self.meer[y0:H0]
        fein &= gross(ndi.binary_dilation(zelle, iterations=1))
        fein |= gross(ndi.binary_erosion(zelle, iterations=1, border_value=1))
        m = np.zeros((h * T, W * T), bool); m[:(H0 - y0) * T] = fein; m[(H0 - y0) * T:] = True
        m = ndi.binary_fill_holes(m)
        gras = np.zeros_like(m); gras[:(H0 - y0) * T] = (np.abs(r - 21) < 9) & (np.abs(g - 86) < 12) & (np.abs(b - 107) < 12)
        gras = ndi.binary_opening(gras, iterations=2) & m
        # Boote oben: was mitten im Wasser keine Wasserfarbe hat
        innen = gross(ndi.binary_erosion(zelle, iterations=2))
        fremd = innen & ~((b > r + 20) & (g > r)); fremd = ndi.binary_closing(fremd, iterations=2)
        lab, n = ndi.label(fremd); boote = []
        for i, sl in enumerate(ndi.find_objects(lab), 1):
            fl = int((lab[sl] == i).sum())
            if fl < 260: continue
            boote.append((sl, lab[sl] == i, fl))
        dist = ndi.distance_transform_edt(m).astype(np.float32)
        yy = np.arange(h * T, dtype=np.float32)[:, None]; xx = np.arange(W * T, dtype=np.float32)[None, :]
        n1 = welle(xx, yy + y0 * T)
        dd = dist + 46 * n1
        sb = np.exp(-(((xx - SANDBANK[0] * T) / (6 * T)) ** 2 + ((yy + y0 * T - SANDBANK[1] * T) / (3.2 * T)) ** 2))
        dd = dd - 520 * sb
        stufe = np.digitize(dd, STUFEN)
        bild = np.array(SAND, np.uint8)[stufe]
        kante = (H0 + 0.6) * T - y0 * T + 26 * n1                         # Steilkante: dahinter geht es hinunter
        tief = yy - kante
        ts = np.digitize(tief, [0, 70, 190, 360, 560])
        tiefbild = np.array([SAND[7]] + TIEFE, np.uint8)[ts]
        bild = np.where((tief > 0)[..., None], tiefbild, bild)
        # Sandrippel: feine Linien quer zur Stroemung, auf jeder Tiefenstufe etwas anders verschoben
        ph = (yy + 9 * np.sin(xx / 37 + stufe * 1.3) + 4 * np.sin(xx / 11 + yy / 53)) * (2 * math.pi / 13)
        rip = np.sin(ph)
        hell = (rip > 0.86) & (tief <= 0); dkl = (rip < -0.9) & (tief <= 0)
        luecke = (np.sin(xx / 23 + yy / 31) + np.sin(xx / 7.3)) > 0.2     # Rippel reissen ab, sonst sieht es nach Papier aus
        bild = np.where((hell & luecke)[..., None], np.clip(bild.astype(np.int16) + 14, 0, 255).astype(np.uint8), bild)
        bild = np.where((dkl & luecke)[..., None], np.clip(bild.astype(np.int16) - 16, 0, 255).astype(np.uint8), bild)
        # Felsterrassen in der Tiefe: schraege Schichtlinien
        terr = (np.sin((yy * 0.9 + xx * 0.12 + 30 * np.sin(xx / 140)) / 21) > 0.93) & (tief > 20)
        bild = np.where(terr[..., None], np.clip(bild.astype(np.int16) + 9, 0, 255).astype(np.uint8), bild)
        # Seegras: Halme auf einem Gitter 4 x 8 Pixel, drei Gruen, helle Spitzen
        cx = (xx // 4).astype(np.int64); cy = ((yy + (cx % 2) * 4) // 8).astype(np.int64)
        hsh = ((cx * 374761393 + cy * 668265263) & 0xFFFF) / 65535.0
        halm = np.array([(15, 66, 64), (24, 96, 82), (38, 122, 96), (20, 80, 72)], np.uint8)[(hsh * 4).astype(int) % 4]
        spitze = (((yy + (cx % 2) * 4) % 8) < 2) & (hsh > 0.55)
        halm = np.where(spitze[..., None], np.array((72, 160, 118), np.uint8), halm)
        rand = gras & ~ndi.binary_erosion(gras, iterations=3)
        halm = np.where((rand & (hsh > 0.5))[..., None], np.array((12, 52, 56), np.uint8), halm)
        bild = np.where(gras[..., None], halm, bild)
        # Ufer von unten: nasser Sand, der nach oben im Dunkel verschwindet
        aussen = ndi.distance_transform_edt(~m).astype(np.float32)
        ufer = np.array([(150, 134, 98), (104, 92, 72), (62, 56, 52), (30, 29, 34), DUNKEL], np.uint8)[np.digitize(aussen + 5 * n1, [14, 30, 50, 76])]
        bild = np.where(m[..., None], bild, ufer)
        self.base[y0 * T:] = bild
        self.seem, self.gras, self.sy0 = m, gras, y0
        zm = m.reshape(h, T, W, T).mean((1, 3)); zg = gras.reshape(h, T, W, T).mean((1, 3))
        for y in range(h):
            for x in range(W):
                Y = y + y0
                ok = (Y >= H0 - 1 and 0 < x < W - 1 and Y < H - 1) or (Y < H0 and self.meer[Y, x] and zm[y, x] > 0.45)
                if ok: self.frei[Y, x] = True; self.art[Y, x] = ":" if Y >= H0 + 1 else "," if zg[y, x] > 0.5 else "."
        # Ruempfe: dieselbe Form wie oben, von unten dunkel mit Kiel; dazu Kette und Anker am Grund
        self.lage["boote"] = []
        for sl, form, fl in boote:
            py, px = sl[0].start + y0 * T, sl[1].start; hh, ww = form.shape
            form = ndi.binary_fill_holes(ndi.binary_dilation(form, iterations=1))
            innen2 = ndi.binary_erosion(form, iterations=3)
            t = self.top[py:py + hh, px:px + ww]
            t[form] = (24, 36, 54, 240); t[innen2] = (36, 52, 74, 240)
            lang = ww >= hh
            kiel = np.zeros_like(form)
            if lang: kiel[hh // 2 - 1:hh // 2 + 1, 3:-3] = True
            else: kiel[3:-3, ww // 2 - 1:ww // 2 + 1] = True
            t[kiel & innen2] = (16, 24, 38, 250)
            # Lichtsaum um den Rumpf (die Sonne steht dahinter)
            saum = ndi.binary_dilation(form, iterations=2) & ~form
            ys, xs = np.nonzero(saum); self.top[py + ys, px + xs] = (190, 240, 236, 120)
            cx, cy = (px + ww / 2) / T, (py + hh / 2) / T
            if fl > 500: self.lage["boote"].append([round(cx, 2), round(cy, 2), round(max(ww, hh) / T, 2)])
        self.lage["boote"].sort()
    # ---------- Becken ----------
    def pool(self, key):
        zelle = self.becken[key]; ys, xs = np.nonzero(zelle)
        x0, x1, y0, y1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3
        w, h = x1 - x0, y1 - y0
        hot = hotel(x0, y0, w, h).astype(np.int16); r, g, b = hot[..., 0], hot[..., 1], hot[..., 2]
        z = zelle[y0:y1, x0:x1]
        fein = (b > 200) & (b > r + 25) & (g > r)
        m = (fein & gross(ndi.binary_dilation(z, iterations=1))) | gross(ndi.binary_erosion(z, iterations=1))
        m = ndi.binary_opening(ndi.binary_fill_holes(ndi.binary_closing(m, iterations=4)), iterations=2)
        lab, _ = ndi.label(m); m = lab == np.bincount(lab[m]).argmax()
        dist = ndi.distance_transform_edt(m).astype(np.float32); aussen = ndi.distance_transform_edt(~m).astype(np.float32)
        yy = (np.arange(h * T) + y0 * T)[:, None]; xx = (np.arange(w * T) + x0 * T)[None, :]
        # Fliesen 8 x 8 Pixel, schraeg zum Raster wie das Becken selbst waere zu teuer: gerade Fliesen, drei Toene, Fugen
        fx, fy = xx // 8, yy // 8
        ton = ((fx * 7 + fy * 13 + (fx * fy) % 5) % 6)
        tief = np.clip(dist / (3.2 * T), 0, 1)                             # zur Mitte hin tiefer und blauer
        f0 = np.array([(168, 226, 240), (158, 220, 238), (176, 232, 244)], np.float32)[ton % 3]
        f1 = np.array([(86, 170, 214), (78, 162, 208), (94, 178, 220)], np.float32)[ton % 3]
        st = (np.floor(tief * 5) / 5)[..., None]
        fl = f0 + (f1 - f0) * st
        fuge = ((xx % 8) == 0) | ((yy % 8) == 0)
        fl = np.where(fuge[..., None], fl - 22, fl)
        # Lichtnetz der Oberflaeche, wie oben gebacken: helle Linien der Hotelkarte fallen als Licht auf den Boden
        netz = (r > 150) & (g > 225) & (b > 235) & m
        fl = np.where(netz[..., None], np.minimum(fl + 34, 255), fl)
        # Wand: Fliesenband ringsum, oben die Wasserlinie
        wand = m & (dist < 14)
        wf = np.array([(70, 138, 184), (62, 128, 176)], np.float32)[((xx // 8 + yy // 8) % 2)]
        wf = np.where(fuge[..., None], wf - 16, wf)
        fl = np.where(wand[..., None], wf, fl)
        fl = np.where((m & (dist < 3))[..., None], np.array((226, 248, 250), np.float32), fl)
        fl = np.where((m & (dist >= 14) & (dist < 17))[..., None], fl - 30, fl)          # Schatten am Wandfuss
        beton = np.array([(104, 108, 116), (78, 82, 92), (50, 54, 64), (28, 31, 40), DUNKEL], np.uint8)[np.digitize(aussen, [6, 18, 34, 54])]
        bild = np.where(m[..., None], np.clip(fl, 0, 255).astype(np.uint8), beton)
        self.base[y0 * T:y1 * T, x0 * T:x1 * T] = bild
        zm = m.reshape(h, T, w, T).mean((1, 3)); zellen = []
        for y in range(h):
            for x in range(w):
                if z[y, x] and zm[y, x] > 0.45: self.frei[y + y0, x + x0] = True; self.art[y + y0, x + x0] = "="; zellen.append((x + x0, y + y0))
        return dict(m=m, dist=dist, x0=x0, y0=y0, zellen=zellen)
    # ---------- Grotte ----------
    def grotte(self):
        gx = 214
        ys = next(y for y in range(170, H0) if self.frei[y, gx] and self.frei[y + 1, gx])
        cx, cy, rx, ry = 213.5, ys - 11.5, 7.6, 5.2
        zellen = {}
        for y in range(ys - 6, ys + 1):                                   # gefluteter Gang vom Meer herein
            for x in (213, 214, 215): zellen[(x, y)] = "w"
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                e = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2
                if e < 1 and x < W - 2: zellen[(x, y)] = "w" if y >= ys - 9 else "l"
        gy0 = int(cy - ry) - 1
        for y in range(gy0 - 9, gy0 + 2):                                 # Gang nach Norden, trocken
            for x in (209, 210): zellen[(x, y)] = "l"
        tuer = (209, gy0 - 9)
        px0, py0 = 198, gy0 - 14; pw, ph = W - px0, ys + 2 - py0
        boden = np.zeros((ph * T, pw * T), np.uint8)                      # 0 Fels, 1 Luftboden, 2 Wasser
        for (x, y), a in zellen.items():
            boden[(y - py0) * T:(y - py0 + 1) * T, (x - px0) * T:(x - px0 + 1) * T] = 1 if a == "l" else 2
        # Kanten weich nagen, damit keine Kaestchen stehen
        yy = (np.arange(ph * T) + py0 * T)[:, None].astype(np.float32); xx = (np.arange(pw * T) + px0 * T)[None, :].astype(np.float32)
        n = welle(xx * 3.1, yy * 2.7)
        hohl = boden > 0
        d_in = ndi.distance_transform_edt(hohl); d_out = ndi.distance_transform_edt(~hohl)
        hohl2 = (d_in - d_out + 7 * n) > -3
        naechst = ndi.distance_transform_edt(boden == 0, return_indices=True)[1]
        art = boden[naechst[0], naechst[1]]
        luft = hohl2 & (art == 1); nass = hohl2 & (art == 2)
        meer_hier = np.zeros((ph * T, pw * T), bool); o = max(0, self.sy0 - py0) * T
        meer_hier[o:] = self.seem[max(0, py0 - self.sy0) * T:(py0 - self.sy0 + ph) * T, px0 * T:]
        nass &= ~meer_hier
        fels_d = ndi.distance_transform_edt(~(hohl2 | meer_hier)).astype(np.float32)
        schicht = np.sin((yy + 0.35 * xx + 22 * np.sin(xx / 90)) / 9)
        fb = np.array([(92, 86, 92), (74, 70, 78), (56, 54, 64), (38, 38, 48), (24, 25, 34), DUNKEL], np.uint8)[np.digitize(fels_d + 6 * n, [10, 26, 48, 80, 120])]
        fb = np.where(((schicht > 0.9) & (fels_d < 90))[..., None], np.clip(fb.astype(np.int16) + 12, 0, 255).astype(np.uint8), fb)
        fb = np.where(((schicht < -0.93) & (fels_d < 90))[..., None], np.clip(fb.astype(np.int16) - 10, 0, 255).astype(np.uint8), fb)
        ld = ndi.distance_transform_edt(luft).astype(np.float32)
        lb = np.array([(96, 86, 78), (120, 108, 94), (136, 124, 106), (146, 134, 114)], np.uint8)[np.digitize(ld + 5 * n, [8, 26, 60])]
        kiesel = (np.sin(xx / 5.3 + yy / 9.1) * np.sin(xx / 8.7 - yy / 4.9)) > 0.82
        lb = np.where(kiesel[..., None], np.clip(lb.astype(np.int16) - 18, 0, 255).astype(np.uint8), lb)
        nd = ndi.distance_transform_edt(nass).astype(np.float32)
        nb = np.array([(150, 226, 214), (96, 206, 204), (60, 180, 190), (40, 150, 172)], np.uint8)[np.digitize(nd + 6 * n, [7, 22, 52])]
        glitzer = (np.sin(xx / 6 + yy / 3.1) > 0.95) & (nd > 8)
        nb = np.where(glitzer[..., None], np.array((214, 248, 240), np.uint8), nb)
        alt = self.base[py0 * T:(py0 + ph) * T, px0 * T:]
        bild = np.where((meer_hier | (fels_d + 6 * n > 118))[..., None], alt, fb)
        bild = np.where(luft[..., None], lb, bild); bild = np.where(nass[..., None], nb, bild)
        # nasser Saum, wo das Becken an den Boden stoesst
        saum = luft & (ndi.distance_transform_edt(~nass) < 7)
        bild = np.where(saum[..., None], np.array((84, 92, 92), np.uint8), bild)
        self.base[py0 * T:(py0 + ph) * T, px0 * T:] = bild
        # Tropfsteine haengen von der Decke ueber den Rand (decken Koepfe)
        t = self.top[py0 * T:(py0 + ph) * T, px0 * T:]
        oben = ~hohl2 & np.roll(hohl2, -1, 0)                              # Felskante, unter der Hohlraum liegt
        ky, kx = np.nonzero(oben)
        for y, x in zip(ky, kx):
            if x % 9 != 4: continue
            lg = 8 + int(zuf(x, y) * 18); br = 3 + int(zuf(y, x) * 3)
            for i in range(lg):
                b2 = max(1, round(br * (1 - i / lg)))
                if y + 1 + i >= t.shape[0]: break
                t[y + 1 + i, max(0, x - b2):x + b2] = (40, 38, 48, 255) if i < lg - 3 else (66, 62, 72, 255)
        for (x, y), a in zellen.items():
            if not self.frei[y, x] or a == "l":
                self.frei[y, x] = True; self.art[y, x] = "_" if a == "l" else "."
        self.gz = zellen
        luftz = [p for p, a in zellen.items() if a == "l"]
        lx0, lx1 = min(p[0] for p in luftz), max(p[0] for p in luftz); ly0, ly1 = min(p[1] for p in luftz), max(p[1] for p in luftz)
        nass = sorted([list(q) for q, a in zellen.items() if a == "w" and not self.meer[q[1], q[0]]])
        geh = ".,:_=+P"; strand = min(((x, y) for y in range(150, 200) for x in range(190, W - 1) if self.out[y][x] in geh), key=lambda q: math.hypot(q[0] - 209.5, q[1] - (gy0 - 4)))
        self.lage["grotte"] = dict(nass=nass, strand=list(strand), mund=[gx, ys + 2], luft=[lx0, ly0, lx1, ly1], tuer=list(tuer), start=[212, int(cy) - 2], rand=[213, ys - 10], kisten=[217, int(cy) - 2], lampe=[207, int(cy) - 1], gang=[209, gy0 - 4])
        self.orte["meer.grotte"] = dict(name="Grotte im Fels", rect=[lx0, ly0, lx1, ly1], kind="grotte", tags=["luft", "versteck"], teil="meer",
                                        spots=dict(treff=[[212.5, int(cy) - 1.5]], sitz=[[216.5, int(cy) - 0.5]], gecko=[[207.5, int(cy) - 0.5]]))
    # ---------- Dinge am Grund ----------
    def dinge(self):
        im = Image.fromarray(self.base); d = ImageDraw.Draw(im)
        tp = Image.fromarray(self.top); dt = ImageDraw.Draw(tp)
        grund = lambda x, y: tuple(int(v) for v in self.base[int(min(H * T - 1, max(0, y))), int(min(W * T - 1, max(0, x)))])
        misch = lambda a, b, k: tuple(int(a[i] + (b[i] - a[i]) * k) for i in range(3))
        P = lambda fx, fy: (int(fx * T + T / 2), int(fy * T + T / 2))
        def stein(x, y, r, sperr=False, k=0.25):                       # Felsbrocken: Umriss, Licht von links oben, Schatten rechts unten
            g = grund(x, y); n = 9; pts = []
            for i in range(n):
                a = i / n * 2 * math.pi; rr = r * (0.72 + 0.4 * zuf(int(x), int(y), i))
                pts.append((x + math.cos(a) * rr * 1.15, y + math.sin(a) * rr * 0.85))
            d.polygon([(px + 3, py + 4) for px, py in pts], fill=misch(g, (8, 20, 34), 0.55))
            d.polygon(pts, fill=misch((96, 102, 110), g, k), outline=misch((34, 40, 52), g, k))
            d.polygon([(x + (px - x) * 0.62 - r * 0.14, y + (py - y) * 0.6 - r * 0.16) for px, py in pts], fill=misch((134, 142, 148), g, k))
            for i in range(3):
                if zuf(int(x), int(y), 40 + i) > 0.5:
                    bx, by = x + (zuf(int(x), i, 7) - 0.5) * r, y + (zuf(int(y), i, 9) - 0.2) * r * 0.7
                    d.rectangle([bx, by, bx + 3, by + 2], fill=misch((60, 130, 96), g, k))       # Bewuchs
            if sperr:
                for fy in range(int((y - r * 0.6) // T), int((y + r * 0.6) // T) + 1):
                    for fx in range(int((x - r * 0.8) // T), int((x + r * 0.8) // T) + 1):
                        if 0 <= fx < W and 0 <= fy < H: self.fels[fy, fx] = True
        def kette(x0, y0, x1, y1, farbe=(52, 60, 74)):
            n = max(2, int(math.hypot(x1 - x0, y1 - y0) / 5))
            for i in range(n + 1):
                px, py = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
                d.rectangle([px - 1, py - 1, px + 1, py + 1] if i % 2 else [px - 2, py, px + 2, py + 1], fill=farbe)
        def block(x, y, b=7, h=5):                                     # Betongewicht
            g = grund(x, y)
            d.rectangle([x - b + 2, y - h + 3, x + b + 2, y + h + 3], fill=misch(g, (8, 20, 34), 0.5))
            d.rectangle([x - b, y - h, x + b, y + h], fill=misch((122, 126, 128), g, 0.3), outline=misch((50, 56, 64), g, 0.3))
            d.rectangle([x - b + 1, y - h + 1, x + b - 1, y - h + 2], fill=misch((160, 164, 164), g, 0.3))
            d.rectangle([x - 1, y - h - 3, x + 1, y - h], fill=(52, 60, 74))
        def anker(x, y):
            f = (58, 64, 76)
            d.rectangle([x - 1, y - 12, x + 1, y + 8], fill=f); d.rectangle([x - 6, y - 10, x + 6, y - 9], fill=f)
            d.arc([x - 9, y - 4, x + 9, y + 12], 0, 180, fill=f, width=2); d.polygon([(x - 11, y + 2), (x - 7, y + 3), (x - 10, y + 7)], fill=f); d.polygon([(x + 11, y + 2), (x + 7, y + 3), (x + 10, y + 7)], fill=f)
            d.ellipse([x - 3, y - 16, x + 3, y - 11], outline=f)
        def amphore(x, y, liegt=True):
            g = grund(x, y); c, c2, c3 = misch((176, 110, 70), g, 0.3), misch((120, 70, 48), g, 0.3), misch((214, 150, 100), g, 0.3)
            if liegt:
                d.ellipse([x - 12, y - 4, x + 8, y + 9], fill=misch(g, (8, 20, 34), 0.5))
                d.ellipse([x - 13, y - 7, x + 7, y + 6], fill=c, outline=c2); d.rectangle([x + 6, y - 3, x + 13, y + 2], fill=c, outline=c2); d.rectangle([x + 13, y - 4, x + 15, y + 3], fill=c2)
                d.arc([x + 2, y - 10, x + 12, y - 1], 180, 360, fill=c2, width=2); d.rectangle([x - 9, y - 4, x - 2, y - 3], fill=c3)
            else:
                d.ellipse([x - 7, y - 8, x + 7, y + 8], fill=c, outline=c2); d.ellipse([x - 4, y - 5, x + 4, y + 3], fill=(18, 22, 30)); d.rectangle([x - 4, y - 7, x - 1, y - 6], fill=c3)
        def kiste(x, y, b=11, h=9, k=0.2):
            g = grund(x, y); c, c2, c3 = misch((142, 104, 62), g, k), misch((84, 58, 36), g, k), misch((176, 136, 86), g, k)
            d.rectangle([x - b + 3, y - h + 4, x + b + 3, y + h + 4], fill=misch(g, (8, 14, 24), 0.55))
            d.rectangle([x - b, y - h, x + b, y + h], fill=c, outline=c2)
            for i in range(-b + 4, b, 6): d.line([x + i, y - h + 1, x + i, y + h - 1], fill=c2)
            d.rectangle([x - b + 1, y - h + 1, x + b - 1, y - h + 2], fill=c3); d.rectangle([x - b, y - 1, x + b, y + 1], fill=c2)
        def klein(x, y, was):                                           # Verlorenes: wenige Pixel, aber erkennbar
            g = grund(x, y); s = misch(g, (8, 20, 34), 0.45)
            if was == "brille":
                d.rectangle([x - 6, y + 2, x + 7, y + 4], fill=s); d.rectangle([x - 6, y - 2, x - 1, y + 2], fill=(28, 30, 40)); d.rectangle([x + 1, y - 2, x + 6, y + 2], fill=(28, 30, 40)); d.rectangle([x - 1, y - 1, x + 1, y - 1], fill=(28, 30, 40)); d.rectangle([x - 5, y - 1, x - 3, y - 1], fill=(120, 160, 200))
            elif was == "latsche":
                d.ellipse([x - 4, y - 7, x + 5, y + 9], fill=s); d.ellipse([x - 5, y - 9, x + 4, y + 7], fill=(240, 110, 90)); d.line([x - 3, y - 3, x, y - 6, x + 2, y - 3], fill=(250, 240, 220), width=1)
            elif was == "handy":
                d.rectangle([x - 3, y - 5, x + 5, y + 8], fill=s); d.rectangle([x - 4, y - 7, x + 4, y + 6], fill=(30, 32, 40)); d.rectangle([x - 3, y - 6, x + 3, y + 4], fill=(70, 96, 130)); d.line([x - 2, y - 4, x + 2, y + 1], fill=(190, 210, 230))
            elif was == "muenze":
                d.ellipse([x - 2, y - 1, x + 4, y + 4], fill=s); d.ellipse([x - 3, y - 3, x + 3, y + 2], fill=(236, 196, 80), outline=(150, 110, 40)); d.point((x - 1, y - 1), fill=(255, 240, 180))
            elif was == "eimer":
                d.rectangle([x - 4, y - 3, x + 7, y + 8], fill=s); d.polygon([(x - 6, y - 6), (x + 6, y - 6), (x + 4, y + 6), (x - 4, y + 6)], fill=(240, 90, 110), outline=(150, 40, 60)); d.arc([x - 6, y - 11, x + 6, y - 1], 180, 360, fill=(250, 240, 220))
            elif was == "dose":
                d.rectangle([x - 5, y, x + 7, y + 5], fill=s); d.rectangle([x - 6, y - 3, x + 5, y + 3], fill=(196, 200, 204), outline=(110, 116, 124)); d.rectangle([x - 4, y - 3, x - 1, y + 3], fill=(226, 74, 60))
            elif was == "flasche":
                d.rectangle([x - 8, y, x + 8, y + 5], fill=s); d.rectangle([x - 8, y - 3, x + 3, y + 3], fill=(60, 140, 96), outline=(28, 80, 56)); d.rectangle([x + 3, y - 1, x + 8, y + 1], fill=(60, 140, 96)); d.rectangle([x - 6, y - 2, x - 2, y - 2], fill=(150, 214, 170))
            elif was == "seestern":
                for a in range(5):
                    w = a / 5 * 2 * math.pi - 1.57; d.line([x, y, x + math.cos(w) * 6, y + math.sin(w) * 6], fill=(236, 120, 60), width=3)
                d.point((x, y), fill=(255, 190, 130))
            elif was == "igel":
                for a in range(10):
                    w = a / 10 * 2 * math.pi; d.line([x, y, x + math.cos(w) * 5, y + math.sin(w) * 5], fill=(20, 16, 28))
                d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(44, 30, 60))
            elif was == "muschel":
                d.pieslice([x - 5, y - 5, x + 5, y + 5], 180, 360, fill=(244, 228, 210), outline=(190, 160, 150)); d.line([x, y, x - 3, y - 4], fill=(190, 160, 150)); d.line([x, y, x + 3, y - 4], fill=(190, 160, 150))
            elif was == "karte":
                d.rectangle([x - 5, y - 2, x + 8, y + 6], fill=s); d.rectangle([x - 7, y - 4, x + 6, y + 4], fill=(246, 246, 240), outline=(150, 150, 150)); d.rectangle([x - 7, y - 1, x + 6, y + 1], fill=(212, 170, 70))
            elif was == "ring":
                d.ellipse([x - 3, y - 3, x + 3, y + 3], outline=(244, 206, 90), width=2); d.rectangle([x - 1, y - 5, x + 1, y - 4], fill=(190, 240, 255))
            elif was == "gabel":
                d.line([x - 8, y, x + 4, y], fill=(190, 194, 200), width=2); [d.line([x + 4, y + o, x + 9, y + o], fill=(190, 194, 200)) for o in (-2, 0, 2)]
        # Felsen: Riff im Westen, entlang der Kante, verstreut, rund um die Grotte
        for i in range(26):
            a, r = zuf(i, 1) * 6.28, zuf(i, 2) ** 0.6 * 5.2
            x, y = RIFF[0] + math.cos(a) * r * 1.5, RIFF[1] + math.sin(a) * r * 0.8
            stein(x * T, y * T, 12 + zuf(i, 3) * 26, sperr=zuf(i, 3) > 0.6 and math.hypot(x - RIFF[0], y - RIFF[1]) > 2.2, k=0.3)
        for x in range(3, W - 3):
            z = zuf(x, 77)
            if z < 0.5: stein((x + zuf(x, 5)) * T, (H0 + 0.9 + zuf(x, 6) * 1.6) * T, 10 + z * 40, sperr=False, k=0.45)
            if z > 0.86 and abs(x - WRACK[0]) > 9: stein((x + 0.5) * T, (H0 + 5 + zuf(x, 8) * 14) * T, 26 + zuf(x, 9) * 30, sperr=True, k=0.6)
        n = 0
        for i in range(400):
            x, y = 2 + zuf(i, 11) * (W - 4), 190 + zuf(i, 12) * 32
            if not self.frei[int(y), int(x)] or n > 90: continue
            if any(math.hypot(x - q[0], y - q[1]) < 3.5 for q in (INSEL, BOJE, FISCHER, SANDBANK, *KISTEN.values())): continue
            stein(x * T, y * T, 5 + zuf(i, 13) ** 2 * 16, k=0.3); n += 1
        # Liegenstapel am Riff (versunken, bewachsen): „ein versunkener Liegenstapel, sagt der Anker“
        lx, ly = P(RIFF[0] + 1, RIFF[1] - 1)
        for i in range(5):
            ox, oy = lx - 26 + i * 5 + int(zuf(i, 31) * 8), ly - 8 - i * 4
            g = grund(ox, oy)
            d.rectangle([ox + 3, oy + 4, ox + 58, oy + 18], fill=misch(g, (8, 20, 34), 0.5))
            d.rectangle([ox, oy, ox + 54, oy + 13], fill=misch((232, 236, 238), g, 0.3), outline=misch((120, 130, 140), g, 0.3))
            for sx in range(ox + 6, ox + 52, 7): d.line([sx, oy + 1, sx, oy + 12], fill=misch((170, 180, 190), g, 0.3))
            d.rectangle([ox + 40, oy + 1, ox + 53, oy + 12], fill=misch((70, 150, 220) if i % 2 else (240, 120, 100), g, 0.35))
            for q in range(3): d.rectangle([ox + 4 + int(zuf(i, q, 5) * 40), oy + 2 + q * 3, ox + 9 + int(zuf(i, q, 5) * 40), oy + 4 + q * 3], fill=(40, 120, 90))
        # Gewichte der Bojenleine und der Bootsgasse, Ketten nach oben; die Bojen selbst haengen als Schatten in der Deck-Ebene
        for x in range(8, 217, 4):
            px, py = int((x + 0.5) * T), int(LEINE * T)
            block(px, py + 10); kette(px, py - 22, px, py + 4)
            dt.ellipse([px - 6, py - 34, px + 6, py - 22], fill=(30, 44, 62, 235), outline=(214, 120, 60, 255))
        for gx in GASSE:
            for y in range(195, 203, 3):
                px, py = int(gx * T), int((y + 0.5) * T)
                if self.frei[y, int(gx)]: block(px, py + 10, 5, 4); kette(px, py - 16, px, py + 5); dt.ellipse([px - 5, py - 27, px + 5, py - 17], fill=(30, 44, 62, 235), outline=(240, 220, 90, 255))
        dt.line([8 * T, LEINE * T - 28, 217 * T, LEINE * T - 28], fill=(26, 40, 58, 150), width=2)
        for gx in GASSE: dt.line([gx * T, 193 * T, gx * T, LEINE * T - 28], fill=(26, 40, 58, 150), width=2)
        # Badeinsel von unten: Holzrost auf vier Tonnen, vier Ketten zu vier Bloecken; darunter Gavins Dosen
        ix, iy = P(INSEL[0], INSEL[1] - 2)                              # das Floss oben ist zwei Felder ueber seiner Stelle gemalt
        for dx, dy in ((-58, -44), (58, -44), (-58, 44), (58, 44)):
            block(ix + dx * 1.5, iy + dy * 1.5, 8, 6); kette(ix + dx * 0.8, iy + dy * 0.8, ix + dx * 1.5, iy + dy * 1.5 - 8)
        dt.rectangle([ix - 62, iy - 46, ix + 62, iy + 46], fill=(40, 34, 36, 244), outline=(18, 16, 22, 255))
        for sx in range(ix - 60, ix + 60, 10): dt.line([sx, iy - 45, sx, iy + 45], fill=(26, 22, 26, 255))
        for dx, dy in ((-44, -30), (44, -30), (-44, 30), (44, 30)): dt.ellipse([ix + dx - 14, iy + dy - 11, ix + dx + 14, iy + dy + 11], fill=(30, 70, 120, 250), outline=(14, 30, 60, 255))
        dt.rectangle([ix - 66, iy - 50, ix + 66, iy - 47], fill=(190, 240, 236, 110)); dt.rectangle([ix - 66, iy + 47, ix + 66, iy + 50], fill=(190, 240, 236, 110))
        for i in range(14): klein(ix - 50 + int(zuf(i, 51) * 100), iy + 60 + int(zuf(i, 52) * 50), "dose")
        # Glockenboje: grosses Gewicht, schwere Kette
        bx, by = P(*BOJE); block(bx, by + 8, 13, 9); kette(bx, by - 40, bx, by, (40, 46, 58)); kette(bx + 2, by - 40, bx + 2, by, (70, 78, 92))
        dt.ellipse([bx - 12, by - 60, bx + 12, by - 36], fill=(120, 40, 36, 240), outline=(30, 16, 20, 255))
        # Fischer: Reuse, Netz, Ankerstein
        fx, fy = P(*FISCHER)
        d.rectangle([fx - 16, fy - 6, fx + 20, fy + 16], fill=misch(grund(fx, fy), (8, 20, 34), 0.5))
        d.rectangle([fx - 18, fy - 10, fx + 18, fy + 12], outline=(150, 120, 70), fill=misch((96, 84, 60), grund(fx, fy), 0.5))
        for i in range(-18, 19, 4): d.line([fx + i, fy - 10, fx + i, fy + 12], fill=(170, 140, 84)); d.line([fx - 18, fy - 10 + (i + 18) * 22 // 36, fx + 18, fy - 10 + (i + 18) * 22 // 36], fill=(170, 140, 84))
        d.ellipse([fx - 5, fy - 4, fx + 5, fy + 6], fill=(18, 22, 30))
        for i in range(60):
            a = zuf(i, 61) * 6.28; r = zuf(i, 62) * 40; px, py = fx + 70 + math.cos(a) * r, fy + 20 + math.sin(a) * r * 0.6
            d.point((px, py), fill=(210, 220, 200)); d.point((px + 2, py + 2), fill=(170, 190, 180))
        stein(fx - 60, fy + 26, 14, k=0.3); kette(fx - 60, fy - 30, fx - 60, fy + 14)
        # Anker und Ketten unter den Booten, die oben liegen
        for bx_, by_, lg in self.lage["boote"]:
            ax, ay = int(bx_ * T + (zuf(int(bx_), 3) - 0.5) * 60), int(by_ * T + 78)
            if ay // T >= H0 + 1: ay = int(by_ * T - 70)
            kette(bx_ * T, by_ * T, ax, ay - 14); anker(ax, ay)
        self.lage["anker"] = [[round((bx_ * T + (zuf(int(bx_), 3) - 0.5) * 60) / T, 2), round(((by_ * T + 78) if (by_ * T + 78) // T < H0 + 1 else (by_ * T - 70)) / T, 2)] for bx_, by_, lg in self.lage["boote"]]
        # Amphoren an der Kante
        for i, (ax, ay) in enumerate(AMPHOREN):
            px, py = P(ax, ay); amphore(px, py); amphore(px + 26, py + 12, False)
            if i == 1: amphore(px - 30, py + 16); amphore(px - 8, py + 28, False)
            for q in range(5): d.rectangle([px - 30 + int(zuf(i, q, 71) * 70), py + 22 + int(zuf(i, q, 72) * 14), px - 26 + int(zuf(i, q, 71) * 70), py + 24 + int(zuf(i, q, 72) * 14)], fill=misch((176, 110, 70), grund(px, py), 0.4))
        # Wrack: Fischerboot auf der Seite, Spanten, Mast, Loch im Rumpf (Eingang), Kajuete
        wx, wy = P(*WRACK); g = grund(wx, wy); k = 0.42
        hz, hd, hh = misch((118, 82, 50), g, k), misch((62, 42, 30), g, k), misch((156, 116, 72), g, k)
        rumpf = [(wx - 118, wy - 6), (wx - 96, wy - 40), (wx + 60, wy - 46), (wx + 124, wy - 14), (wx + 110, wy + 34), (wx - 84, wy + 42)]
        d.polygon([(x + 8, y + 10) for x, y in rumpf], fill=misch(g, (2, 6, 12), 0.6))
        d.polygon(rumpf, fill=hz, outline=hd)
        for i in range(-90, 110, 14): d.line([wx + i, wy - 40 + abs(i) * 0.06, wx + i - 6, wy + 36], fill=hd, width=2)          # Spanten
        for i in range(-34, 34, 9): d.line([wx - 104, wy + i, wx + 112, wy + i - 4], fill=misch(hz, hd, 0.5))                     # Planken
        d.polygon([(wx - 20, wy - 10), (wx + 30, wy - 16), (wx + 36, wy + 16), (wx - 14, wy + 20)], fill=(8, 12, 20), outline=hd)   # Loch
        d.polygon([(wx + 46, wy - 30), (wx + 92, wy - 30), (wx + 96, wy + 6), (wx + 48, wy + 10)], fill=hh, outline=hd)             # Kajuete
        d.rectangle([wx + 56, wy - 22, wx + 68, wy - 10], fill=(8, 12, 20)); d.rectangle([wx + 74, wy - 22, wx + 86, wy - 10], fill=(8, 12, 20))
        d.line([wx - 60, wy - 30, wx - 150, wy - 96], fill=hd, width=6); d.line([wx - 60, wy - 31, wx - 150, wy - 97], fill=hh, width=2)  # Mast
        d.line([wx - 150, wy - 96, wx - 120, wy - 110], fill=hd, width=3)
        for i in range(40):
            a = zuf(i, 81) * 6.28; r = 30 + zuf(i, 82) * 110; px, py = wx + math.cos(a) * r * 1.2, wy + math.sin(a) * r * 0.55
            d.rectangle([px, py, px + 3, py + 2], fill=misch((40, 130, 100) if i % 3 else (190, 80, 90), g, 0.45))                 # Bewuchs, Schwaemme
        kiste(wx + 4, wy + 2, 9, 7, 0.5)
        for fx_, fy_ in ((-3, -1), (-2, -1), (2, -1), (3, -1), (3, 0), (-3, 1), (-2, 1), (2, 1), (3, 1)): self.fels[WRACK[1] + fy_, WRACK[0] + fx_] = True
        # Schmugglerkisten am Grund (immer da, benutzbar nur nach der Nacht): drei Stellen, jede mit Tau
        for tag, (kx_, ky_) in KISTEN.items():
            px, py = P(kx_, ky_)
            if not self.frei[ky_, kx_]: continue
            kiste(px, py); kiste(px + 16, py - 12, 8, 7); kette(px, py - 50, px, py - 9, (150, 130, 90))
        # Verlorenes in der Badezone
        sachen = ["brille", "latsche", "handy", "muenze", "eimer", "dose", "flasche", "seestern", "igel", "muschel", "karte", "ring", "gabel", "muenze", "muschel", "seestern", "latsche", "muschel", "igel", "muenze"]
        n = 0; funde = []
        for i in range(900):
            x, y = 3 + zuf(i, 91) * (W - 6), 189 + zuf(i, 92) * 34
            if not self.frei[int(y), int(x)] or self.gras[int(y * T) - self.sy0 * T, int(x * T)]: continue
            w = sachen[i % len(sachen)]
            if y > 204 and w in ("eimer", "latsche", "handy", "karte", "brille") and zuf(i, 93) > 0.3: continue
            klein(int(x * T), int(y * T), w); n += 1
            if w in ("brille", "karte", "ring", "handy") and 191 < y < 203 and all(math.hypot(x - f[0], y - f[1]) > 9 for f in funde): funde.append([int(x), int(y)])
            if n > 230: break
        self.lage["funde"] = funde[:12]
        # Grotte: Kisten der Schmuggler, Laterne, Tau, Bohlen im Gang, Stahltuer am Ende
        G = self.lage["grotte"]
        kx_, ky_ = P(*G["kisten"]); kiste(kx_, ky_, 12, 10, 0); kiste(kx_ + 22, ky_ + 6, 10, 8, 0); kiste(kx_ + 8, ky_ - 16, 9, 7, 0)
        lx_, ly_ = P(*G["lampe"])
        for r, c in ((26, (150, 130, 96)), (16, (190, 164, 110)), (8, (236, 208, 130))): d.ellipse([lx_ - r, ly_ - r * 0.7, lx_ + r, ly_ + r * 0.7], fill=c)
        d.rectangle([lx_ - 4, ly_ - 9, lx_ + 4, ly_ + 5], fill=(60, 50, 40)); d.rectangle([lx_ - 3, ly_ - 6, lx_ + 3, ly_ + 2], fill=(255, 226, 120)); d.arc([lx_ - 5, ly_ - 15, lx_ + 5, ly_ - 5], 180, 360, fill=(60, 50, 40), width=2)
        rx_, ry_ = P(G["start"][0] + 3, G["start"][1] + 2)
        for r in (10, 7, 4): d.ellipse([rx_ - r, ry_ - r * 0.7, rx_ + r, ry_ + r * 0.7], outline=(170, 146, 100), width=2)
        tx, ty = G["tuer"]
        for y in range(ty, G["luft"][1] + 12):
            if self.art[y, 209] != "_": continue
            py = y * T
            for q in range(0, T, 8):
                d.rectangle([209 * T + 6, py + q, 211 * T - 6, py + q + 6], fill=(126, 98, 62) if (y + q // 8) % 2 else (112, 86, 54), outline=(70, 52, 34))
        d.rectangle([209 * T + 2, (ty - 1) * T - 14, 211 * T - 2, ty * T + 4], fill=(86, 96, 104), outline=(30, 34, 40))
        d.rectangle([209 * T + 8, (ty - 1) * T - 8, 211 * T - 8, ty * T - 2], outline=(52, 58, 66)); d.ellipse([210 * T - 7, (ty - 1) * T + 4, 210 * T + 7, (ty - 1) * T + 18], outline=(170, 60, 50), width=3)
        for q in range(6): d.rectangle([209 * T + 4 + q * 10, (ty - 1) * T - 12, 209 * T + 6 + q * 10, (ty - 1) * T - 10], fill=(150, 160, 166))
        self.base = np.array(im); self.top = np.array(tp)
    def becken_dinge(self, key, B):
        im = Image.fromarray(self.base); d = ImageDraw.Draw(im)
        z = B["zellen"]; xs = [p[0] for p in z]; ys = [p[1] for p in z]
        mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
        mitte = min(z, key=lambda p: math.hypot(p[0] - mx, p[1] - my))
        m, dist, x0, y0 = B["m"], B["dist"], B["x0"], B["y0"]
        innen = [p for p in z if dist[int((p[1] - y0 + 0.5) * T), int((p[0] - x0 + 0.5) * T)] > 40]
        rand = [p for p in z if 14 < dist[int((p[1] - y0 + 0.5) * T), int((p[0] - x0 + 0.5) * T)] <= 40]
        P = lambda p: (int(p[0] * T + T / 2), int(p[1] * T + T / 2))
        L = dict(mitte=list(mitte))
        def ablauf(p):
            x, y = P(p); d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=(60, 110, 150), outline=(34, 70, 110))
            for i in range(-6, 7, 3): d.line([x + i, y - 7 + abs(i) // 2, x + i, y + 7 - abs(i) // 2], fill=(20, 40, 70))
            d.ellipse([x - 12, y - 12, x + 12, y + 12], outline=(120, 190, 220))
        # Mosaik in der Mitte: Sonne, Welle oder Insel mit Palme (kein Zeichen eines Hauses)
        cx, cy = P(mitte)
        if key == "palace":
            for a in range(12):
                w = a / 12 * 2 * math.pi; d.polygon([(cx + math.cos(w - 0.12) * 26, cy + math.sin(w - 0.12) * 26), (cx + math.cos(w) * 50, cy + math.sin(w) * 50), (cx + math.cos(w + 0.12) * 26, cy + math.sin(w + 0.12) * 26)], fill=(236, 190, 70))
            d.ellipse([cx - 22, cy - 22, cx + 22, cy + 22], fill=(244, 214, 90), outline=(190, 130, 40), width=2)
            for q in range(cx - 20, cx + 21, 8): d.line([q, cy - 20, q, cy + 20], fill=(206, 160, 60))
            for q in range(cy - 20, cy + 21, 8): d.line([cx - 20, q, cx + 20, q], fill=(206, 160, 60))
        elif key == "ovalada":
            for j in range(3):
                pts = [(cx - 60 + i * 6, cy - 14 + j * 14 + math.sin(i / 2.2) * 6) for i in range(21)]
                d.line(pts, fill=(30, 96, 170), width=4); d.line([(x, y - 3) for x, y in pts], fill=(240, 250, 255), width=1)
        else:
            d.ellipse([cx - 40, cy - 6, cx + 40, cy + 22], fill=(232, 208, 140), outline=(170, 140, 80)); d.line([cx, cy + 6, cx + 6, cy - 34], fill=(120, 80, 40), width=4)
            for a in (-2.6, -2.0, -1.2, -0.5, 0.2): d.line([cx + 6, cy - 34, cx + 6 + math.cos(a) * 26, cy - 34 + math.sin(a) * 18], fill=(40, 140, 80), width=4)
        # Ablaeufe, Lampen an der Wand, Leitern
        ab = sorted(innen, key=lambda p: -math.hypot(p[0] - mitte[0], p[1] - mitte[1]))
        L["ablauf"] = list(ab[0]) if ab else list(mitte)
        gew = [mitte]
        for p in ab:
            if all(math.hypot(p[0] - q[0], p[1] - q[1]) > 5 for q in gew) and len(gew) < 4: gew.append(p)
        for p in gew[1:]: ablauf(p)
        if not ab: ablauf(mitte)
        lamp = []
        for p in sorted(rand, key=lambda p: (p[1], p[0])):
            if all(math.hypot(p[0] - q[0], p[1] - q[1]) > 4.2 for q in lamp): lamp.append(p)
        for p in lamp:
            x, y = P(p)
            # zur naechsten Wand schieben
            py_, px_ = int((p[1] - y0 + 0.5) * T), int((p[0] - x0 + 0.5) * T)
            gy, gx = np.gradient(dist[max(0, py_ - 3):py_ + 4, max(0, px_ - 3):px_ + 4]); vx, vy = -gx.mean(), -gy.mean(); n = math.hypot(vx, vy) or 1
            x += int(vx / n * (dist[py_, px_] - 8)); y += int(vy / n * (dist[py_, px_] - 8))
            for r, c in ((15, (150, 214, 236)), (10, (190, 236, 246)), (6, (255, 252, 214))): d.ellipse([x - r, y - r, x + r, y + r], fill=c)
            d.ellipse([x - 6, y - 6, x + 6, y + 6], outline=(120, 150, 170))
        L["lampen"] = [[p[0], p[1]] for p in lamp]
        sued = max(z, key=lambda p: (p[1], -abs(p[0] - mx))); nord = min(z, key=lambda p: (p[1], abs(p[0] - mx)))
        L["sued"], L["nord"] = list(sued), list(nord)
        west = min(innen or z, key=lambda p: p[0]); ost = max(innen or z, key=lambda p: p[0])
        L["west"], L["ost"] = list(west), list(ost)
        if key == "palace":                                               # Bar im Becken: Hocker unter Wasser am Suedrand (zur Bossa hin), verlorene Becher
            bz = sorted([p for p in rand if p[1] >= sued[1] - 3], key=lambda p: p[0])[:6] or [sued]
            for p in bz:
                x, y = P(p); d.ellipse([x - 8, y - 4, x + 12, y + 12], fill=(70, 140, 190)); d.ellipse([x - 10, y - 10, x + 10, y + 8], fill=(232, 240, 244), outline=(110, 160, 190)); d.ellipse([x - 4, y - 4, x + 4, y + 3], fill=(150, 200, 224))
            bx, by = P(bz[len(bz) // 2]); L["bar"] = list(bz[len(bz) // 2])
            for i in range(7):
                qx, qy = bx - 50 + int(zuf(i, 101) * 100), by - 30 + int(zuf(i, 102) * 24)
                d.rectangle([qx, qy, qx + 5, qy + 7], fill=(240, 90, 110) if i % 2 else (250, 220, 90)); d.line([qx + 6, qy - 5, qx + 3, qy + 2], fill=(250, 250, 250))
        if key == "ovalada":                                              # Fenster zum Pumpenraum in der Wand, Ansauggitter davor
            p = min(rand, key=lambda p: (p[0], abs(p[1] - my))); x, y = P(p); x -= 22
            d.rectangle([x - 10, y - 26, x + 6, y + 26], fill=(40, 44, 52), outline=(150, 160, 170), width=2)
            d.rectangle([x - 7, y - 22, x + 3, y + 22], fill=(238, 206, 110)); d.rectangle([x - 7, y - 4, x + 3, y + 6], fill=(60, 70, 110)); d.rectangle([x - 7, y - 14, x + 3, y - 10], fill=(190, 150, 80))
            for q in (-24, 24): d.rectangle([x - 12, y + q - 2, x - 9, y + q + 1], fill=(190, 200, 206)); d.rectangle([x + 5, y + q - 2, x + 8, y + q + 1], fill=(190, 200, 206))
            L["fenster"] = list(p)
            q = min(innen, key=lambda q: (abs(q[0] - p[0] - 3) + abs(q[1] - p[1] - 3)))
            x, y = P(q); d.rectangle([x - 13, y - 13, x + 13, y + 13], fill=(70, 120, 160), outline=(30, 60, 100), width=2)
            for i in range(-9, 10, 4): d.line([x + i, y - 11, x + i, y + 11], fill=(20, 36, 66), width=2)
            d.ellipse([x - 6, y - 7, x + 8, y + 5], fill=(250, 120, 150), outline=(170, 60, 90))                                  # die Badekappe im Gitter
            L["pumpe"] = list(q)
        if key == "insel":                                                # Trennleine zum abgesperrten Teil: Gewichte quer durchs Becken
            reihe = sorted([p for p in z if p[1] == mitte[1] + 3], key=lambda p: p[0])
            for p in reihe[::2]:
                x, y = P(p); d.rectangle([x - 5, y - 3, x + 5, y + 3], fill=(120, 126, 130), outline=(60, 70, 80)); d.line([x, y - 14, x, y - 3], fill=(60, 70, 84))
            L["leine"] = mitte[1] + 3
        # Kleinkram am Boden
        for i, p in enumerate(innen[::7]):
            x, y = P(p); x += int(zuf(i, 111) * 20) - 10; y += int(zuf(i, 112) * 20) - 10
            w = i % 5
            if w == 0: d.ellipse([x - 3, y - 3, x + 3, y + 2], fill=(236, 196, 80), outline=(150, 110, 40))
            elif w == 1: d.rectangle([x - 5, y - 1, x + 5, y + 1], fill=(250, 90, 120)); d.ellipse([x - 8, y - 3, x - 3, y + 3], outline=(250, 90, 120))   # Haargummi, Schwimmbrille
            elif w == 2: d.rectangle([x - 3, y - 5, x + 3, y + 5], fill=(246, 246, 240), outline=(170, 170, 170))                                           # Pflaster
            elif w == 3: d.line([x - 6, y, x + 6, y + 2], fill=(250, 250, 250), width=2)                                                                   # Strohhalm
            else: d.ellipse([x - 4, y - 4, x + 4, y + 4], outline=(60, 200, 120), width=2)                                                                 # Tauchring
        self.lage[key] = L
        self.base = np.array(im)
    # ---------- alles ----------
    def baue(self):
        self.see()
        B = {k: self.pool(k) for k in BECKEN}
        self.grotte()
        self.dinge()
        for k in BECKEN: self.becken_dinge(k, B[k])
        self.frei &= ~self.fels
        # Nur was zusammenhaengt und gross genug ist, bleibt begehbar (Felsen duerfen nichts abschneiden)
        lab, n = ndi.label(self.frei)
        for i in range(1, n + 1):
            if (lab == i).sum() < 40: self.frei[lab == i] = False
        self.frei[0] = self.frei[-1] = False; self.frei[:, 0] = self.frei[:, -1] = False
        G = self.lage["grotte"]; sx, sy = G["start"]
        rows = [["#" if not self.frei[y, x] else self.art[y, x] for x in range(W)] for y in range(H)]
        for dy in (0, 1):
            for dx in (0, 1): rows[sy + dy][sx + dx] = "P"
        self.rows = ["".join(r) for r in rows]
        lab, n = ndi.label(self.frei)
        self.lage["stuecke"] = [[int((lab == i).sum()), [int(v) for sl in ndi.find_objects(lab)[i - 1] for v in (sl.start, sl.stop)]] for i in range(1, n + 1)]
        return self
    def schreibe(self):
        fenster = lambda x, y, w, h: (Image.fromarray(self.base[y:y + h, x:x + w]), Image.fromarray(self.top[y:y + h, x:x + w]))   # nie das ganze Bild doppelt im Speicher
        bake = zusatz.backe("meer", fenster, groesse=(W * T, H * T), schnell="schnell" in sys.argv)
        O = dict(self.orte)
        def ort(oid, name, zellen, kind, tags, spots=None):
            xs = [p[0] for p in zellen]; ys = [p[1] for p in zellen]
            O[oid] = dict(name=name, rect=[min(xs), min(ys), max(xs), max(ys)], kind=kind, tags=tags, teil="meer", spots=spots or {})
        for k, (x, y, name) in BECKEN.items():
            L = self.lage[k]; z = [(x_, y_) for y_ in range(H0) for x_ in range(W) if self.becken[k][y_, x_] and self.frei[y_, x_]]
            ort(f"meer.{k}", f"{name} von unten", z, "becken", ["becken", "unterwasser"], dict(treff=[[L["mitte"][0] + 0.5, L["mitte"][1] + 0.5]], gecko=[[p[0] + 0.5, p[1] + 0.5] for p in L["lampen"]]))
        O["meer.badezone"] = dict(name="Badezone von unten", rect=[1, 186, W - 2, 203], kind="meer", tags=["unterwasser", "flach"], teil="meer", spots={})
        O["meer.draussen"] = dict(name="Vor der Bojenleine", rect=[1, 204, W - 2, H0], kind="meer", tags=["unterwasser"], teil="meer", spots={})
        O["meer.tiefe"] = dict(name="Hinter der Kante", rect=[1, H0 + 1, W - 2, H - 2], kind="meer", tags=["unterwasser", "tief"], teil="meer", spots={})
        O["meer.wrack"] = dict(name="Das Wrack", rect=[WRACK[0] - 5, WRACK[1] - 3, WRACK[0] + 5, WRACK[1] + 3], kind="wrack", tags=["unterwasser", "tief"], teil="meer", spots=dict(treff=[[WRACK[0] + 0.5, WRACK[1] + 0.5]]))
        m = zusatz.mission("meer", "Unter Wasser", self.rows, bake=bake, unitScale=1.2, padArt="ibiza-welt/tauchen/abstieg",   # statt der Fussmatte: ein Kranz Blasen, wo man herunterkam
                           welt=dict(massstab=2.5, name="Unter Wasser", hin="Schwimmen und abtauchen: im Meer oder in einem der drei großen Becken.", zurueck="Auftauchen, wo Wasser über einem ist.",
                                     plan=[["meer.badezone", "Badezone", "baden"], ["meer.draussen", "Vor der Bojenleine", "baden"], ["meer.tiefe", "Hinter der Kante", "weg"], ["meer.wrack", "Wrack", "weg"], ["meer.grotte", "Grotte", "haus"],
                                           ["meer.palace", "Pool Palace", "baden"], ["meer.ovalada", "Ovaler Pool", "baden"], ["meer.insel", "Pool White Island", "baden"]]))
        zusatz.schreibe("meer", m, O)
        fy, fx = np.nonzero(self.frei)
        def nah(q, wo=None):                                             # naechstes begehbares Feld (Stellen liegen nie im Fels)
            d = (fx - q[0]) ** 2 + (fy - q[1]) ** 2
            if wo is not None: d = np.where(wo[np.minimum(fy, H0 - 1), fx] & (fy < H0), d, 1e9)
            i = int(d.argmin()); return [int(fx[i]), int(fy[i])]
        A, Lg, G = self.lage["anker"], self.lage, self.lage["grotte"]
        pk = dict(krake=nah((AMPHOREN[1][0] - 1, AMPHOREN[1][1] + 1)), wrack=nah(WRACK), glocke=nah((BOJE[0], BOJE[1] + 1)), insel=nah((INSEL[0], INSEL[1] + 3)), reuse=nah((FISCHER[0], FISCHER[1] + 1)),
                  riff=nah((RIFF[0] + 1, RIFF[1] + 1)), laterne=nah((G["lampe"][0] + 1, G["lampe"][1])), lager=nah((G["kisten"][0] - 1, G["kisten"][1])), gang=nah((G["tuer"][0], G["tuer"][1] + 1)),
                  bar=nah(Lg["palace"]["bar"], self.becken["palace"]), pumpe=nah(Lg["ovalada"]["pumpe"], self.becken["ovalada"]), fenster=nah(Lg["ovalada"]["fenster"], self.becken["ovalada"]),
                  leine=nah((Lg["insel"]["mitte"][0], Lg["insel"]["leine"]), self.becken["insel"]))
        for i, a in enumerate(A): pk[f"anker{i}"] = nah(a)
        for i, a in enumerate(AMPHOREN): pk[f"amphore{i}"] = nah(a)
        for t, a in KISTEN.items(): pk[f"kiste-{t}"] = nah(a)
        for k in BECKEN: pk[f"beine-{k}"] = nah(Lg[k]["mitte"], self.becken[k]); pk[f"wagen-{k}"] = nah(Lg[k]["ablauf"], self.becken[k])
        self.lage["funde"] = [nah(q) for q in self.lage["funde"]]
        self.lage["p"] = pk
        L = dict(self.lage, insel_oben=list(INSEL), boje=list(BOJE), fischer=list(FISCHER), riff=list(RIFF), sandbank=list(SANDBANK), kisten={k: list(v) for k, v in KISTEN.items()}, wrack=list(WRACK),
                 amphoren=[list(a) for a in AMPHOREN], leine=LEINE, gasse=list(GASSE), kante=H0, breite=W, hoehe=H)
        p = ROOT / "js/ibiza/tauchen/lage.gen.js"; p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text("// Erzeugt von tools/ibiza/meer.py: wo auf der Karte „meer“ was liegt (Felder; gleiche Felder wie auf „out“). Nicht von Hand ändern.\nexport const LAGE = " + json.dumps(L, ensure_ascii=False, separators=(",", ":"), default=lambda o: o.item()) + ";\n", encoding="utf-8", newline="\n")
        print("Lage:", json.dumps({k: v for k, v in L.items() if k in ("boote", "anker", "stuecke", "p")}, default=lambda o: o.item()))

if __name__ == "__main__":
    b = Bau().baue()
    if len(sys.argv) > 1 and sys.argv[1] == "bild":
        x, y, w, h = map(int, sys.argv[2:6]); z = float(sys.argv[7]) if len(sys.argv) > 7 else 1
        im = Image.fromarray(b.base[y * T:(y + h) * T, x * T:(x + w) * T]).convert("RGBA"); im.alpha_composite(Image.fromarray(b.top[y * T:(y + h) * T, x * T:(x + w) * T]))
        if z != 1: im = im.resize((int(im.width * z), int(im.height * z)), Image.NEAREST if z > 1 else Image.BOX)
        im.convert("RGB").save(sys.argv[6]); print("stuecke", b.lage["stuecke"], "boote", b.lage["boote"], "grotte", b.lage["grotte"])
    elif len(sys.argv) > 1 and sys.argv[1] == "bilder":                # mehrere Ausschnitte in einem Lauf: x,y,w,h,zoom,datei …
        for a in sys.argv[2:]:
            x, y, w, h, z, f = a.split(","); x, y, w, h = int(x), int(y), int(w), int(h); z = float(z)
            im = Image.fromarray(b.base[y * T:(y + h) * T, x * T:(x + w) * T]).convert("RGBA"); im.alpha_composite(Image.fromarray(b.top[y * T:(y + h) * T, x * T:(x + w) * T]))
            if z != 1: im = im.resize((int(im.width * z), int(im.height * z)), Image.NEAREST if z > 1 else Image.BOX)
            im.convert("RGB").save(f)
        print("stuecke", b.lage["stuecke"], "boote", b.lage["boote"], "grotte", b.lage["grotte"], "funde", b.lage["funde"])
    else:
        b.schreibe()
