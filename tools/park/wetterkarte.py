"""Was das Wetter zur gebackenen Parkkarte braucht. Backt in eigene Ordner und fasst art/ibiza/in-park/ nicht an. Vorher: export PYTHONIOENCODING=utf-8
  python tools/park/wetterkarte.py schnee [prozesse]       liegender Schnee (art/park/karte-lage-schnee/), Rauch- und Dampfquellen, js/park/bild/karten.gen.js
  python tools/park/wetterkarte.py umland [prozesse]       Wald und Felder rings um die Karte (art/park/karte-lage-rand/), js/park/bild/karten.gen.js
  python tools/park/wetterkarte.py stuetzen                hohe Achterbahnstützen (mit Blitzableiter), js/park/bild/karten.gen.js
  python tools/park/wetterkarte.py nacht [prozesse]        leuchtende Fenster, Laternen, Schilder und die Lichtkarte (art/park/karte-lage-nacht/), js/park/bild/karten.gen.js
  python tools/park/wetterkarte.py probe X Y W H datei.png Ausschnitt in Feldern: Karte mit Schnee, Quellen als Punkte
Schnee: ein Bild über dem Boden (base) und eins über den Kronen (top), gerechnet aus dem gebackenen Bild (Licht und Schatten bleiben zu sehen) und aus dem, was das Gerüst weiß:
Dächer und Grün tragen Schnee, Fassaden und Wasser keinen, Wege sind geräumt, am Rand liegt der Wall. Dasselbe Bild dünn aufgelegt ist der Reif am Frostmorgen."""
import hashlib, json, math, pathlib, sys, time
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import karte as K, flaechen as F, bake as B
import render as R
import k_maschinen_bau as MB, k_maschinen_dinge as MD, v_polar_haus as PH

TP, CHUNK, BLOCK = F.TP, 512, 2048
ART, GEN = K.ROOT / "art/park", K.ROOT / "js/park/bild/karten.gen.js"
RAND = 64                                                                         # so viele Felder reicht das Umland über die Karte hinaus (zwei Stücke der gröbsten Stufe)
KW = dict(lossless=True, quality=100, method=4)
TON = np.array([(150, 172, 206), (184, 203, 229), (212, 225, 242), (234, 242, 251), (252, 254, 255)], np.uint8)      # Schnee vom Schatten ins Licht

# ---------------------------------------------------------------- Haken ins Gerüst: Wo sind Dächer und Wände, wo Schlote und Ventile?
MARKE = {"esse": (255, 0, 255), "schlot": (255, 0, 0), "ventil": (0, 255, 0)}
LAGE = []                                                                         # (Maske, Dach, x, y) in der Reihenfolge, in der gezeichnet wird


def _haken():
    if getattr(_haken, "an", False): return
    _haken.an = True; alt = R.KH._setze_bauten

    def setze(base, top, bauten, schatten=True):
        for rec, ox, oy, _ in sorted(bauten, key=lambda b: b[2] + b[0]["mask"].shape[0]): LAGE.append((rec["mask"], rec["roof"], ox, oy))
        return alt(base, top, bauten, schatten)
    R.KH._setze_bauten = setze

    def ersetze(fn, neu):                                                         # überall, wo der Baustein schon unter einem Namen oder in einem Verzeichnis steht
        for m in list(sys.modules.values()):
            d = getattr(m, "__dict__", None)
            if not d or not str(getattr(m, "__file__", "")).startswith(str(K.ROOT)): continue
            for k, v in list(d.items()):
                if v is fn: d[k] = neu
                elif isinstance(v, dict):
                    for q, w in list(v.items()):
                        if w is fn: v[q] = neu

    def marke(im, x, y, r, h, art): im.paste(MARKE[art] + ((255,) if im.mode == "RGBA" else ()), (int(x - r), int(y - h), int(x + r) + 1, int(y) + 1))       # der ganze Schaft: Er bleibt schneefrei, oben in der Mitte ist die Öffnung
    z, e, v = R.KU.z_schornstein, MB.esse, MB.z_ventil

    def schornstein(im, d, x, y, s, gross=1.0): z(im, d, x, y, s, gross); marke(im, x, y, 7 * gross + 2, 23 * gross, "schlot" if gross > 1.5 else "esse")
    def esse(im, d, x, y, r=8, h=26, *a, **k): e(im, d, x, y, r, h, *a, **k); marke(im, x, y, r + 2, h + 4, "schlot" if r > 11 else "esse")
    def ventil(im, d, x, y, s): v(im, d, x, y, s); marke(im, x, y, 4, 25, "ventil")
    mv, ka, of = MD.ma_ventil, PH._kamin, PH._ofenrohr

    def bodenventil(base, top, x, y, *a, **k): mv(base, top, x, y, *a, **k); marke(base, x + 17, y, 4, 56, "ventil")
    def kamin(d, x, y, s, w=9, h=24): ka(d, x, y, s, w, h); d.rectangle([x - w, y - h - 8, x + w, y], fill=MARKE["esse"])
    def ofenrohr(d, x, y, s): of(d, x, y, s); d.rectangle([x - 4, y - 24, x + 4, y], fill=MARKE["esse"])
    for a, b in ((z, schornstein), (e, esse), (v, ventil), (mv, bodenventil), (ka, kamin), (of, ofenrohr)): ersetze(a, b)


def _karte(name, x, y, w, h): return B._gebacken(name, x, y, w, h)


def rechne(px0, py0, w, h, quellen=None, bild=None):
    """-> (base, top) Schnee als RGBA. quellen: Liste für [Art, x, y, Breite] in Weltpixeln. bild = (base, top) statt der gebackenen Karte"""
    _haken(); LAGE.clear(); base, top, fe = R.zeichne(px0, py0, w, h, nur=("bauten", "dinge", "bereiche"), malen=False); ax, ay = px0 - fe.x0, py0 - fe.y0; s = np.s_[ay:ay + h, ax:ax + w]
    wand = np.zeros((fe.h, fe.w), np.int8)                                        # 0 frei, 1 Dach, 2 Fassade
    for m, dach, ox, oy in LAGE:
        x0, y0, x1, y1 = max(0, ox), max(0, oy), min(fe.w, ox + m.shape[1]), min(fe.h, oy + m.shape[0])
        if x1 <= x0 or y1 <= y0: continue
        t = np.s_[y0 - oy:y1 - oy, x0 - ox:x1 - ox]; q = wand[y0:y1, x0:x1]; q[m[t]] = 2; q[dach[t]] = 1
    b, t = bild or (_karte("base", px0, py0, w, h), _karte("top", px0, py0, w, h))
    schaft = np.zeros((h, w), bool)
    for ebene, im in (("base", base), ("top", top)):
        a = np.asarray(im.convert("RGBA"))[s].astype(int); g = (b if ebene == "base" else t).astype(int)
        for art, f in MARKE.items():
            hoch = [i for i in range(3) if f[i]]; tief = [i for i in range(3) if not f[i]]; m = (a[..., 3] > 0) & (a[..., hoch].min(-1) > 70) & (a[..., tief].max(-1) < 12) & (np.abs(a[..., :3] - g[..., :3]).max(-1) > 30)
            if ebene == "base": schaft |= m
            if quellen is None: continue
            lab, n = ndi.label(ndi.binary_closing(m, np.ones((5, 5), bool)))
            for i, k in enumerate(ndi.find_objects(lab)):
                if k[0].stop - k[0].start >= 12 and k[1].stop - k[1].start >= 7: quellen.append([art, int(px0 + (k[1].start + k[1].stop) / 2), int(py0 + k[0].start), int(k[1].stop - k[1].start)])
    ort = R._felder(fe, F.benannt())[s] & (wand[s] == 0); zone = fe.bereich[s]; pyr = ort & (zone == F.BEREICHE.index("dschungel"))         # benannt, aber nicht vom Baukasten gezeichnet: die Pyramide trägt Schnee, die warme Schaltzentrale nicht
    W = np.where(pyr, 1, np.where(ort | schaft, 2, wand[s])).astype(np.int8); ding = (np.asarray(base.convert("RGB"))[s].max(-1) > 0) & (W == 0); return schnee(b, t, W, fe.klasse[s], ding, px0, py0)


def _hell(a): return (a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11).astype(np.float32)


def _ton(l, hebe):
    """Helligkeit -> Stufe des Schnees, gemessen an der Umgebung: Fugen, Stufen und Schatten bleiben zu sehen, auch auf hellem Stein"""
    um = ndi.uniform_filter(ndi.uniform_filter(l[::2, ::2], 41), 41); um = np.repeat(np.repeat(um, 2, 0), 2, 1)[:l.shape[0], :l.shape[1]]
    return np.clip(np.rint(2.6 + (l - um) / 17 + (um - 105) / 70 + hebe), 0, 4).astype(np.int8)


def _ruhig(i):
    """Stufen (0 = kein Schnee) -> RGBA. Einzelne Punkte gehen in ihrer Umgebung auf: ruhigeres Bild, ein Fünftel weniger Daten"""
    for _ in (1, 2): i = np.where(sum((np.roll(i, k, a) == i).astype(np.int8) for a in (0, 1) for k in (1, -1)) <= 1, ndi.median_filter(i, 3), i)
    v = np.zeros((*i.shape, 4), np.uint8); an = i > 0; v[an, :3] = TON[i[an] - 1]; v[an, 3] = 255; return Image.fromarray(v)


def schnee(b, t, wand, kl, ding, px0, py0):
    h, w = kl.shape; Y, X = np.mgrid[py0:py0 + h, px0:px0 + w]; N = R.KB.N; l = _hell(b); rgb = b.astype(np.int16); satt = rgb.max(-1) - rgb.min(-1)
    grob = N.fbm(X, Y, 46, 5, 2).astype(np.float32) + .05 * N.hash2(X // 3, Y // 3, 9).astype(np.float32); weit = N.fbm(X, Y, 150, 8, 2).astype(np.float32)
    weg = np.isin(kl, (F.PFLASTER, F.STEG)); fahr = kl == F.ASPHALT; gruen = np.isin(kl, (F.GRUEN, F.RASEN, F.HOF)); frei = wand == 0
    weiss = (l > 205) & (satt < 46)                                              # Polarwelt: dort liegt er schon
    an = np.zeros((h, w), bool); dach = wand == 1; an |= dach & (l > 26) & (grob > .25)                                                 # Dächer: fast zu, an einzelnen Stellen abgerutscht
    krone = frei & gruen & (rgb[..., 1] > rgb[..., 2] + 8) & (rgb[..., 1] >= rgb[..., 0] - 12); weich = ndi.uniform_filter(l, 9)
    an |= krone & (l > 48) & ((l > weich - 3) | (grob > .58)) & (grob > .27)      # Laub und Gras: Was im Licht liegt, trägt Schnee, die Schattenseite bleibt grün
    an |= frei & gruen & ~krone & (l > 13) & (grob > .30)
    if weg.any() or fahr.any():                                                   # geräumt: am Rand der Wall, in der Fläche wenige Flecken
        zu = frei & (weg | fahr); d = ndi.distance_transform_edt(np.pad(zu, 1, mode="edge"))[1:-1, 1:-1]
        an |= zu & (l > 26) & ((d < 5 + 26 * np.clip(grob - .3, 0, 1)) | ((grob > .70) & (weit > .5)))
    an = np.where(ding & ~krone, ding & ~np.roll(ding, 6, 0) & (l > 40), an)     # Möbel und Kisten: nur eine Haube obenauf
    an &= ~weiss & (kl != F.WASSER) & (wand != 2) & ~(rgb[..., 2] > rgb[..., 0] + 60)                                                  # Wasser auch dort, wo es die Karte als Gebäude führt
    an = ndi.binary_opening(an, np.ones((3, 3), bool)); st = _ton(l, 0)
    for k in (1, 2): unten = an & ~np.roll(an, -k, 0); st[unten] = np.maximum(0, st[unten] - 1)                                          # die Unterkante liegt im Schatten: Der Schnee bekommt Dicke
    aus = _ruhig(np.where(an, st + 1, 0))
    # über den Köpfen tragen nur die Kronen
    g = t.astype(np.int16); lt = _hell(t); da = t[..., 3] > 200; wt = ndi.uniform_filter(np.where(da, lt, 0), 9) / np.maximum(.2, ndi.uniform_filter(da.astype(np.float32), 9))
    kr = da & (g[..., 1] > g[..., 2] + 8) & (g[..., 1] >= g[..., 0] - 12); ob = kr & (lt > 48) & (lt > wt - 2) & (grob > .29)
    ob = ndi.binary_opening(ob, np.ones((2, 2), bool)); so = _ton(np.where(da, lt, l), .3); un = ob & ~np.roll(ob, -1, 0); so[un] = np.maximum(0, so[un] - 2)
    return aus, _ruhig(np.where(ob, so + 1, 0))


# ---------------------------------------------------------------- Bildstücke und ihre Verzeichnisse
WEISS = np.array(TON[3])


def _webp(a, f, **kw):
    if a[..., 3].any(): Image.fromarray(a).save(f, **(kw or KW))


def _halb(out, ebene, L, X, Y, hart=False):
    """ein Stück der Stufe L aus vier Stücken der Stufe davor. hart: jeder zweite Punkt, es bleibt bei den fünf Tönen des Schnees (halb so große Dateien); sonst gemittelt, aber nur, was da ist"""
    voll = np.zeros((2 * CHUNK, 2 * CHUNK, 4), np.uint8)
    for dy in (0, 1):
        for dx in (0, 1):
            f = out / f"{ebene}-{L - 1}-{2 * X + dx}-{2 * Y + dy}.webp"
            if f.exists(): a = np.asarray(Image.open(f).convert("RGBA")); voll[dy * CHUNK:dy * CHUNK + a.shape[0], dx * CHUNK:dx * CHUNK + a.shape[1]] = a
    if hart: return voll[::2, ::2]
    v = voll.astype(np.float32); al = v[..., 3:]; s = lambda q: q.reshape(CHUNK, 2, CHUNK, 2, -1).sum((1, 3)); A = s(al); c = s(v[..., :3] * al) / np.maximum(A, 1)
    n = B.RUNDEN.get(L, 8); return np.concatenate([np.clip(np.rint(c / n) * n, 0, 255), np.clip(np.rint(A / 4 / 17) * 17, 0, 255)], -1).astype(np.uint8)


def _schneeblock(a):
    x, y, w, h, out = a; q = []; out = pathlib.Path(out)
    for ebene, im in zip(("unten", "oben"), rechne(x, y, w, h, quellen=q)):
        v = np.asarray(im)
        for cy in range(0, h, CHUNK):
            for cx in range(0, w, CHUNK): _webp(v[cy:cy + CHUNK, cx:cx + CHUNK], out / f"{ebene}-0-{(x + cx) // CHUNK}-{(y + cy) // CHUNK}.webp")
    return q


def _grob(a): out, ebene, L, X, Y, hart = a; _webp(_halb(pathlib.Path(out), ebene, L, X, Y, hart), pathlib.Path(out) / f"{ebene}-{L}-{X}-{Y}.webp")


def _verzeichnis(out, ebenen, seit, stufen=5):
    """bake-Objekt für js/quest/boden.js: welche Stücke es gibt. Was dieser Lauf nicht geschrieben hat, ist leer geworden und zählt nicht"""
    fs = [f for f in sorted(out.glob("*.webp")) if f.stat().st_mtime >= seit - 2]; alt = [f.name for f in out.glob("*.webp") if f not in fs]; print("übrig vom letzten Mal:", alt) if alt else None; h = hashlib.sha256(); [(h.update(f.name.encode()), h.update(f.read_bytes())) for f in fs]
    print(f"{out.name}: {len(fs)} Bildstücke, {sum(f.stat().st_size for f in fs) / 1e6:.1f} MB")
    return {"dir": f"art/park/{out.name}", "chunk": CHUNK, "levels": stufen, **{e: {L: sorted(int(y) * 100 + int(x) for f in fs if f.name.startswith(f"{e}-{L}-") for x, y in [f.stem.split("-")[2:]]) for L in range(stufen)} for e in ebenen}, "v": h.hexdigest()[:8]}


def _schreibe(**neu):
    """js/park/bild/karten.gen.js: ersetzt nur die genannten Teile"""
    alt = {}
    if GEN.exists(): alt = {k: json.loads(v) for k, v in (z[len("export const "):].rstrip(";\n").split(" = ", 1) for z in GEN.read_text(encoding="utf-8").splitlines() if z.startswith("export const "))}
    alt.update(neu); alt.pop("KETTEN", None); GEN.parent.mkdir(parents=True, exist_ok=True)
    GEN.write_text("// Erzeugt von tools/park/wetterkarte.py (schnee, umland), nicht von Hand ändern.\n// SCHNEE, UMLAND: Bildstücke wie bake (js/quest/boden.js); RAND: so viele Felder reicht das Umland über die Karte hinaus [links und rechts, oben und unten].\n// LATERNEN: x, y, kalt (0 | 1), … · BIRNEN der Lichterketten: x, y, … · FEUER: [x, y, Radius in Feldern, Farbe]\n// QUELLEN: [x, y, Breite] der Öffnung in Weltpunkten: esse (Hausschornstein), schlot (Fabrik), ventil (Dampf)\n"
                   + "".join(f"export const {k} = {json.dumps(v, separators=(',', ':'))};\n" for k, v in sorted(alt.items())), encoding="utf-8", newline="\n"); print(GEN.name, GEN.stat().st_size // 1024, "KB")


def alles(procs=3):
    out = ART / "karte-lage-schnee"; out.mkdir(parents=True, exist_ok=True); t = time.time(); q = []; L_ = B._bloecke()
    with Pool(procs, maxtasksperchild=12) as pool:
        for i, l in enumerate(pool.imap_unordered(_schneeblock, [(*b, str(out)) for b in L_])): q += l; print(f"  Block {i + 1} von {len(L_)}, {time.time() - t:.0f}s", flush=True)
        for L in range(1, 5): n = math.ceil(F.W * TP / (CHUNK << L)); pool.map(_grob, [(str(out), e, L, X, Y, True) for e in ("unten", "oben") for Y in range(n) for X in range(n)])
    einzeln = {}
    for art, x, y, b in sorted(q, key=lambda e: (e[0], e[2], e[1])):              # an Blockgrenzen steht derselbe Schlot zweimal
        l = einzeln.setdefault(art, [])
        if all(abs(x - u) > 12 or abs(y - v) > 12 for u, v, _ in l[-60:]): l.append([x, y, b])
    _schreibe(SCHNEE=_verzeichnis(out, ("unten", "oben"), t), QUELLEN=einzeln); print({k: len(v) for k, v in einzeln.items()})


# ---------------------------------------------------------------- Umland: Wald und Felder laufen über den Kartenrand weiter
FERN = 384                                                                         # Felder über und unter der Karte: Passt sie der Breite nach ins hohe Handybild, ist so viel davon zu sehen
BAND = {0: 8, 1: 16, 2: 32, 3: FERN, 4: FERN}                                      # Felder je Stufe: Weiter weg vom Rand ist die Karte nie zu sehen, ohne dass eine gröbere Stufe dran ist
LOSE = dict(quality=80, method=4)


def _umland_haken():
    """Das Gerüst zeichnet auch neben der Karte. Es fehlen dort nur die Straße, die Felder und die Waldwege: sie werden verlängert"""
    if getattr(_umland_haken, "an", False): return
    _umland_haken.an = True; import v_rand as V, v_rand_umland as U; alt = F.klassen_px; W, H = F.W, F.H; weit = RAND + 8

    def klassen(x0, y0, w, h):                                                    # neben der Karte gilt die Klasse der Randspalte, darunter die der letzten Zeile
        if y0 + h > H * TP: n = max(0, H * TP - y0); u = np.repeat(klassen(x0, H * TP - 4, w, 2)[:1], h - n, 0); return np.concatenate([klassen(x0, y0, w, n), u]) if n else u
        k = alt(x0, y0, w, h)
        if x0 < 0: k[:, :min(w, -x0)] = alt(2, y0, 2, h)[:, :1]
        if x0 + w > W * TP: k[:, max(0, W * TP - x0):] = alt(W * TP - 4, y0, 2, h)[:, :1]
        return k
    F.klassen_px = klassen
    V = R.bereich_datei("rand"); U = V.U; well = lambda x, y: y + .35 * math.sin(x * .8 + y * .27); f = V.STIL["flaechen"]
    for seite, x, liste in ((-1, -2, ((219.5, 300, "rand_weizen", 30, "rand_acker"), (303, 348.5, "rand_stoppel", 38, "rand_raps"), (352, 411.5, "rand_raps", 26, "rand_weizen"), (425.5, 562, "rand_acker", 34, "rand_stoppel"))),
                            (1, W + 2, ((257, 411, "rand_acker", 32, "rand_weizen"), (425.5, 562, "rand_raps", 29, "rand_acker")))):
        for a, b, belag, bis, dann in liste:
            ya, yb = well(x, a), well(x, b); aussen = lambda u: x + seite * u
            f.append(([(aussen(-.6), ya), (aussen(bis), ya + .5), (aussen(bis + .6), (ya + yb) / 2), (aussen(bis), yb - .4), (aussen(-.6), yb)], belag, "rasen")); f.append(([(aussen(bis + 3), ya + .8), (aussen(weit), ya), (aussen(weit), yb), (aussen(bis + 3.4), yb - .6)], dann, "rasen"))
    for i, (x0, x1) in enumerate(((-70, -6), (-2, 88), (92, 170), (174, 300), (304, 402), (406, 470), (474, 566), (570, 632))): f.append((V.WELLE([(x0, 568), (x1, 568), (x1, 634), (x0, 634)]), ("rand_acker", "rand_weizen", "rand_raps", "rand_stoppel")[i * 3 % 4], "rasen"))
    baeume = list(U._baeume()); h1 = U.h1; arten = ("satt", "frisch", "tief", "oliv", "satt", "tief")       # südlich davon: Äcker bis zum Horizont, dazwischen Hecken und Feldgehölze
    for j in range(5):
        y0 = 638 + 68 * j; x = -90. + 37 * j % 60
        while x < W + RAND:
            b = 46 + 78 * h1(j, int(x), 401); i = int(h1(j, int(x), 403) * 4)
            if h1(j, int(x), 405) < .16:                                          # ein Waldstück statt eines Ackers
                baeume += [(x + 3 + (b - 8) * h1(n, j, int(x) + 411), y0 + 2 + 60 * h1(n, j, int(x) + 413), arten[int(h1(n, j, 415) * 6)], 36 + int(36 * h1(n, j, 417)), n % 7) for n in range(int(b * 3.2))]
            else: f.append((V.WELLE([(x, y0), (x + b - 4, y0), (x + b - 4, y0 + 64), (x, y0 + 64)]), ("rand_acker", "rand_weizen", "rand_raps", "rand_stoppel")[i], "rasen"))
            baeume += [(x + b - 2 + .8 * h1(n, j, 421), y0 + 64 * n / 14, arten[n % 6], 24 + int(20 * h1(n, j, 423)), n % 7) for n in range(14) if h1(n, int(x), 425) > .35]; x += b
        baeume += [(u, y0 - 2 + h1(u, j, 431), arten[u % 6], 26 + int(24 * h1(u, j, 433)), u % 7) for u in range(-RAND, W + RAND, 5) if h1(u, j, 435) > .4]
    baeume = tuple(sorted(baeume, key=lambda e: (e[1], e[0]))); U._baeume = lambda: baeume
    U.WALDWEGE = tuple(w + [(w[-1][0], -FERN - 8)] for w in U.WALDWEGE); strassen = U.strassen

    def strassen_weit(base, top, fe):
        strassen(base, top, fe); (_, ya), (_, yb) = F.fahrlinien()["land"]; asphalt = fe.klasse == F.ASPHALT
        for x0, x1 in ((-weit, 0), (W, W + weit)):
            for y in (415.72, 422.28): U.linie(base, fe, [(x0, y), (x1, y)], 4)
        if asphalt.any():
            for x0, x1, y in ((-2310 / TP, 0, ya), (17850 / TP, W + weit, yb)): R.KP.mittellinie(base, [fe.px(x0, y), fe.px(x1, y)], 90, 120, 7, maske=asphalt)
    U.strassen = strassen_weit


def _umlandblock(a):
    x, y, out = a; _umland_haken(); out = pathlib.Path(out); base, top = R.window(x, y, BLOCK, BLOCK); b, t = np.asarray(base.convert("RGB")).copy(), np.asarray(top.convert("RGBA")).copy(); im = base.copy(); im.alpha_composite(top)
    su, so = rechne(x, y, BLOCK, BLOCK, bild=(b, t)); sch = su.copy(); m = np.asarray(top)[..., 3] > 0; sa = np.asarray(sch).copy(); sa[m] = 0; sch = Image.fromarray(sa); sch.alpha_composite(so)      # neben der Karte steht keiner: eine Ebene reicht, die Kronen decken den Schnee darunter
    Y, X = np.mgrid[y:y + BLOCK, x:x + BLOCK]; G = F.W * TP; d = np.maximum.reduce([-X, X - G + 1, -Y, Y - G + 1])
    for ebene, v in (("land", np.asarray(im).copy()), ("schnee", np.asarray(sch).copy())):
        v[..., 3][d < -4] = 0                                                     # unter der Karte liegt nichts, vier Punkte Überlappung
        for L in range(5):
            if L and ebene == "schnee": v = v[::2, ::2]
            elif L: q = v.astype(np.float32); al = q[..., 3:]; s = lambda z: z.reshape(z.shape[0] // 2, 2, z.shape[1] // 2, 2, -1).sum((1, 3)); A = s(al); v = np.concatenate([s(q[..., :3] * al) / np.maximum(A, 1), A / 4], -1).round().astype(np.uint8)
            z = v.copy(); z[..., 3][d[::1 << L, ::1 << L] >= BAND[L] * TP] = 0
            Image.fromarray(z).save(out / f"teil-{ebene}-{L}-{(x + RAND * TP) // BLOCK}-{(y + FERN * TP) // BLOCK}.png", compress_level=1) if z[..., 3].any() else None


def umland(procs=3):
    out = ART / "karte-lage-rand"; out.mkdir(parents=True, exist_ok=True); import tempfile; tmp = pathlib.Path(tempfile.gettempdir()) / "park-umland-fern"; tmp.mkdir(exist_ok=True); t = time.time(); GB, GH = (F.W + 2 * RAND) * TP, (F.H + 2 * FERN) * TP; n, m = math.ceil(GB / BLOCK), math.ceil(GH / BLOCK)
    L_ = [(i * BLOCK - RAND * TP, j * BLOCK - FERN * TP, str(tmp)) for j in range(m) for i in range(n) if i in (0, n - 1, n - 2) or j * BLOCK < FERN * TP or (j + 1) * BLOCK > (F.H + FERN) * TP]
    with Pool(procs, maxtasksperchild=8) as pool:
        for i, _ in enumerate(pool.imap_unordered(_umlandblock, L_)): print(f"  Block {i + 1} von {len(L_)}, {time.time() - t:.0f}s", flush=True)
    for ebene, kw in (("land", LOSE), ("schnee", KW)):
        for L in range(5):
            g, S = Image.new("RGBA", (GB >> L, GH >> L)), BLOCK >> L
            for f in tmp.glob(f"teil-{ebene}-{L}-*.png"): i, j = map(int, f.stem.split("-")[3:]); g.paste(Image.open(f), (i * S, j * S))
            a = np.asarray(g)
            for Y in range(math.ceil(g.height / CHUNK)):
                for X in range(math.ceil(g.width / CHUNK)): _webp(a[Y * CHUNK:Y * CHUNK + CHUNK, X * CHUNK:X * CHUNK + CHUNK], out / f"{ebene}-{L}-{X}-{Y}.webp", **kw)
    _schreibe(UMLAND=_verzeichnis(out, ("land", "schnee"), t), RAND=[RAND, FERN])


# ---------------------------------------------------------------- Nacht: was auf der gebackenen Karte leuchtet, Punkt für Punkt
GLUT = {(255, 243, 196), (255, 217, 120), (255, 240, 176), (255, 214, 110), (255, 242, 196), (255, 217, 138)}      # so malen die Bausteine helles Fensterglas
NORDLICHT = ((390, 233, 402, 245), (423, 231, 432.4, 239), (444.6, 231, 453.6, 239), (434, 241.6, 443, 249.6))      # Felder: Kompass im Dorfplatz und die Glasdächer der Polarlichterhalle, ihr Grün und Violett leuchtet
WARM = np.array([(247, 170, 72), (255, 206, 104), (255, 228, 150)], np.uint8)       # Glas, das am Tag blau ist: unten dunkler, oben hell
GOLD, TUERKIS = (255, 190, 84), (110, 240, 226)                                    # Dschungel „Grün und Gold“, der Wasserfall ist angestrahlt: Diese Strahler stehen nicht in licht.gen.js
ZUSATZ = [(354 * TP, y * TP, 6.5, TUERKIS, .5, 1) for y in range(147, 176, 5)] + [(x * TP, 140 * TP, 9, GOLD, .5, 1) for x in (346, 362)] + [(x * TP, y * TP, 7, GOLD, .34, 1) for x, y in ((334, 128), (374, 128), (334, 150), (374, 150), (340, 164), (368, 164))]
SPAET = .2                                                                         # so viele Fenster bleiben die ganze Nacht an (Ebene lampen)


def _node(js): import subprocess; return json.loads(subprocess.run(["node", "--input-type=module", "-e", js], cwd=K.ROOT, capture_output=True, text=True, encoding="utf-8", check=True).stdout)


def _nachtblock(a):
    x, y, w, h, out, F_, L_ = a; M = 64; H = lambda u, v, k: float(R.KB.N.hash2(np.array([u]), np.array([v]), k)[0]); b, t = (_karte(n, x - M, y - M, w + 2 * M, h + 2 * M) for n in ("base", "top"))
    im = Image.fromarray(b).convert("RGBA"); im.alpha_composite(Image.fromarray(t)); im = np.asarray(im)[..., :3].astype(np.int16); r, g, bl = im[..., 0], im[..., 1], im[..., 2]; hh, ww = r.shape; x0, y0 = x - M, y - M
    warm = (r >= 235) & (g >= 140) & (bl <= 205) & (r - bl >= 50); lampe = np.zeros((hh, ww), bool); fen = np.zeros((hh, ww), bool); farbe = im.astype(np.uint8).copy(); licht = []; punkt = []
    zw = lambda v, n: max(0, min(n, v)); kasten = lambda px, py, l, o, re, u: np.s_[zw(py - y0 - o, hh):zw(py - y0 + u + 1, hh), zw(px - x0 - l, ww):zw(px - x0 + re + 1, ww)]
    for px, py, art, f, _, br, ho, px2, py2 in L_:
        if px < x0 - 600 or not lampe[kasten(min(px, px2 or px), min(py, py2 or py), 9, 12, abs((px2 or px) - px) + 9, abs((py2 or py) - py) + 9)].size: continue
        if art == "laterne":
            k = kasten(px, py, 18, 14, 18, 20); m = warm[k] | (np.abs(im[k] - np.array(f)).sum(-1) < 130) | ((r[k] >= 225) & (g[k] >= 190) & (bl[k] >= 100)); lab, n = ndi.label(m)
            for i in range(1, n + 1):
                c = lab == i
                if 6 < c.sum() <= 140 and not (c[0].any() or c[-1].any() or c[:, 0].any() or c[:, -1].any()): lampe[k] |= c; yy, xx = np.nonzero(c); punkt.append(("laterne", int(xx.mean()) + k[1].start + x0, int(yy.mean()) + k[0].start + y0, int(f[2] > f[0])))
        elif art == "feuer": k = kasten(px, py, 16, 20, 16, 12); lampe[k] |= (r[k] >= 215) & (r[k] - bl[k] >= 90)
        elif art == "schrift" and br > 8: k = kasten(px, py, br // 2, ho // 2, br // 2, ho // 2); lampe[k] |= im[k].max(-1) > 120
        elif art == "kette" and px2 is not None:
            k = kasten(min(px, px2), min(py, py2), 2, 4, abs(px2 - px) + 2, abs(py2 - py) + 30); lab, n = ndi.label(warm[k]); gr = np.bincount(lab.ravel(), minlength=n + 1); YY, XX = np.mgrid[k]; u = np.clip((XX + x0 - px) / ((px2 - px) or 1), 0, 1)
            birne = (lab > 0) & (gr[lab] <= 40) & (np.abs(YY + y0 - (py + (py2 - py) * u) - 10) < 22); lampe[k] |= birne
            for i in np.unique(lab[birne]): yy, xx = np.nonzero(lab == i); punkt.append(("birne", int(xx.mean()) + k[1].start + x0, int(yy.mean()) + k[0].start + y0, 0))
    saat = np.zeros((hh, ww), bool)
    for f in GLUT: saat |= (r == f[0]) & (g == f[1]) & (bl == f[2])
    lab, n = ndi.label(warm); da = np.bincount(lab.ravel(), saat.ravel(), n + 1); gr = np.bincount(lab.ravel(), minlength=n + 1)
    for i, k in enumerate(ndi.find_objects(lab)):
        if da[i + 1] < 3 or gr[i + 1] > 2600 or (326 * TP < k[1].start + x0 < 384 * TP and 108 * TP < k[0].start + y0 < 176 * TP): continue      # nicht das Gold auf der Pyramide
        c = lab[k] == i + 1; my, mx = (k[0].start + k[0].stop) // 2 + y0, (k[1].start + k[1].stop) // 2 + x0; (lampe if H(mx // 12, my // 12, 61) < SPAET else fen)[k] |= c
        if gr[i + 1] >= 10: licht.append((mx, my, int(gr[i + 1]), H(mx // 12, my // 12, 61) < SPAET))
    for px, py in F_:                                                              # Fenster der Hafenstadt sind am Tag blau: sechs von zehn bekommen abends Licht
        k = kasten(px, py, 9, 13, 9, 13); q = im[k]
        if not q.size: continue
        m = (q[..., 2] - q[..., 0] >= 22) & (q[..., 0] <= 62) & (q[..., 1] <= 100); lab, n = ndi.label(m, np.ones((3, 3), int)); cy, cx = py - y0 - k[0].start, px - x0 - k[1].start
        if not n or H(px, py, 62) > .6: continue
        c = lab > 0
        if c.sum() < 14 or c.sum() > 190: continue                                 # zu wenig zu sehen oder eine blaue Hauswand
        z = np.nonzero(c)[0]; hoch = np.clip(((z.max() - np.arange(c.shape[0])) / max(1, z.max() - z.min()) * 2.99), 0, 2).astype(int); farbe[k][c] = WARM[hoch][np.nonzero(c)[0]]; s = H(px, py, 63) < SPAET; (lampe if s else fen)[k] |= c; licht.append((px, py, int(c.sum()), s))
    for u0, v0, u1, v1 in NORDLICHT: k = kasten(int(u0 * TP), int(v0 * TP), 0, 0, int((u1 - u0) * TP), int((v1 - v0) * TP)); q = im[k]; lampe[k] |= (q.max(-1) - q.min(-1) > 62) & (q.max(-1) > 84) & (r[k] < np.maximum(g[k], bl[k]))
    out = pathlib.Path(out); s = np.s_[M:M + h, M:M + w]
    for ebene, m in (("lampen", lampe), ("fenster", fen & ~lampe)):
        v = np.dstack([farbe, np.where(m, 255, 0).astype(np.uint8)])[s]; v[v[..., 3] == 0] = 0
        for cy in range(0, h, CHUNK):
            for cx in range(0, w, CHUNK): _webp(v[cy:cy + CHUNK, cx:cx + CHUNK], out / f"{ebene}-0-{(x + cx) // CHUNK}-{(y + cy) // CHUNK}.webp")
    return [l for l in licht if x <= l[0] < x + w and y <= l[1] < y + h], [p for p in punkt if x <= p[1] < x + w and y <= p[2] < y + h]


def _schein(punkte, daempf):
    """Lichtkarte, zwei Punkte je Feld: alle festen Lichter zusammengezählt. Auf Dächern kommt wenig an, außer bei Strahlern (sechster Wert)"""
    n = F.W * 2; a = np.zeros((n, n, 3), np.float32)
    for x, y, r, f, s, *frei in punkte:
        cx, cy, R_ = x / 16, y / 16, r * 2; x0, x1, y0, y1 = max(0, int(cx - R_)), min(n, int(cx + R_) + 2), max(0, int(cy - R_)), min(n, int(cy + R_) + 2)
        if x1 <= x0 or y1 <= y0: continue
        Y, X = np.mgrid[y0:y1, x0:x1]; k = np.interp(np.hypot(X + .5 - cx, Y + .5 - cy) / R_, (0, .25, .5, .75, 1), (1, .72, .34, .1, 0)) * s * (1 if frei else daempf[y0:y1, x0:x1]); a[y0:y1, x0:x1] += k[..., None] * np.array(f, np.float32) / 255
    return Image.fromarray(np.clip(np.rint(255 * (1 - np.exp(-1.25 * a))), 0, 255).astype(np.uint8))        # viele Lichter zusammen laufen sanft gegen Weiß


def nacht(procs=3):
    out = ART / "karte-lage-nacht"; out.mkdir(parents=True, exist_ok=True); t = time.time()
    D = _node("import D from './js/ibiza/park/licht.gen.js'; import P from './" + next(d for d in ("js/park/karten", "js/quest/karten") if (K.ROOT / d / "park.gen.js").exists()) + "/park.gen.js'; console.log(JSON.stringify({ ...D, rows: P.layouts[0].map }))")
    fe = list(zip(D["fenster"][::2], D["fenster"][1::2])); li = [(l[0], l[1], D["arten"][l[2]], D["farben"][l[3]], (l[4] if len(l) > 4 else 26) / 10, l[5] if len(l) > 5 else 0, l[6] if len(l) > 6 else 0, l[10] if len(l) > 11 else None, l[11] if len(l) > 11 else None) for l in D["lichter"]]
    nah = lambda l, b, m=80: b[0] - m <= l[0] < b[0] + b[2] + m and b[1] - m <= l[1] < b[1] + b[3] + m
    J = [(*b, str(out), [f for f in fe if nah(f, b)], [l for l in li if nah(l, b, 520 if l[2] == "kette" else 80)]) for b in B._bloecke()]; q = []; punkte = []
    with Pool(procs, maxtasksperchild=12) as pool:
        for i, l in enumerate(pool.imap_unordered(_nachtblock, J)): q += l[0]; punkte += l[1]
        for L in range(1, 5): n = math.ceil(F.W * TP / (CHUNK << L)); pool.map(_grob, [(str(out), e, L, X, Y, False) for e in ("lampen", "fenster") for Y in range(n) for X in range(n)])
    zu = np.array([[c == "#" for c in z] for z in D["rows"]]); tief = ndi.distance_transform_edt(zu); d = np.repeat(np.repeat(np.interp(tief, (1.5, 3.5), (1, .3)), 2, 0), 2, 1); d = ndi.gaussian_filter(d, .8).astype(np.float32); W_ = (255, 196, 118)
    lampen = [(x, y + 40, r, f, .8 if art != "feuer" else .55) if art != "kette" else ((x + (x2 or x)) / 2, (y + (y2 or y)) / 2 + 40, 3.6, f, .42) for x, y, art, f, r, _, _, x2, y2 in li if art != "schrift"] + [(x, y + 14, r, f, .3) for x, y, art, f, r, *_ in li if art == "schrift"]
    lampen += [((u0 + u1) * TP / 2, (v0 + v1) * TP / 2, (u1 - u0) * .8, (90, 240, 200), .5) for u0, v0, u1, v1 in NORDLICHT] + ZUSATZ
    spill = lambda s: [(x, y + 34, 1.9, W_, min(.34, .1 + g / 500)) for x, y, g, sp in q if sp == s]
    for n, p in (("lampen", lampen + spill(True)), ("fenster", spill(False))): _schein(p, d).save(out / f"schein-{n}.webp", quality=92, method=6)
    print(f"{len(q)} leuchtende Fenster, {time.time() - t:.0f}s"); _schreibe(NACHT=_verzeichnis(out, ("lampen", "fenster"), t), FEUER=[[x, y, round(r, 1), f] for x, y, art, f, r, *_ in li if art == "feuer"], **{n: [v for p in sorted({(p[2], p[1], p[3]) for p in punkte if p[0] == art}) for v in ((p[1], p[0], p[2])[:k])] for n, art, k in (("LATERNEN", "laterne", 3), ("BIRNEN", "birne", 2))})


def probe(x, y, w, h, out):
    q = []; t = time.time(); a = [int(v * TP) for v in (x, y, w, h)]; b, o = rechne(*a, quellen=q); im = Image.fromarray(_karte("base", *a)).convert("RGBA"); im.alpha_composite(b); im.alpha_composite(Image.fromarray(_karte("top", *a))); im.alpha_composite(o)
    from PIL import ImageDraw
    d = ImageDraw.Draw(im)
    for art, qx, qy, _ in q: X, Y = qx - a[0], qy - a[1]; d.ellipse([X - 7, Y - 7, X + 7, Y + 7], outline=MARKE[art], width=3)
    im.convert("RGB").save(out); [v.save(out.replace(".png", f"-{n}.webp"), **KW) for n, v in (("base", b), ("top", o))]; print([round(pathlib.Path(out.replace(".png", f"-{n}.webp")).stat().st_size / (w * h / 256) / 1024, 1) for n in ("base", "top")], "KB je Stück"); print(out, im.size, f"{time.time() - t:.1f}s", len(q), "Quellen")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a and a[0] == "schnee": alles(int(a[1]) if len(a) > 1 else 3)
    elif a and a[0] == "nacht": nacht(int(a[1]) if len(a) > 1 else 3)
    elif a and a[0] == "umland": umland(int(a[1]) if len(a) > 1 else 3)
    elif a and a[0] == "stuetzen": _schreibe(STUETZEN=sorted({(round(x, 1), round(y, 1), round(h)) for b in R.FREIE_BAHNEN for x, y, w, h in R.stuetzen(b) if h >= 9}, key=lambda q: (q[1], q[0])))      # Einschlagziele
    elif a and a[0] == "umlandprobe": _umland_haken(); B.view(*(float(v) for v in a[1:5]), float(a[5]), a[6])
    elif a and a[0] == "probe": probe(*(float(v) for v in a[1:5]), a[5])
    else: print(__doc__)
