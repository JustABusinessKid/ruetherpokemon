"""Was das Wetter zur gebackenen Parkkarte braucht. Backt in eigene Ordner und fasst art/ibiza/in-park/ nicht an. Vorher: export PYTHONIOENCODING=utf-8
  python tools/park/wetterkarte.py schnee [prozesse]       liegender Schnee (art/park/karte-lage-schnee/), Rauch- und Dampfquellen, js/park/bild/karten.gen.js
  python tools/park/wetterkarte.py umland [prozesse]       Wald und Felder rings um die Karte (art/park/karte-lage-rand/), js/park/bild/karten.gen.js
  python tools/park/wetterkarte.py stuetzen                hohe Achterbahnstützen (mit Blitzableiter), js/park/bild/karten.gen.js; alle gemalten Stützen mit ihren Füßen für den Test, tools/park/data/stuetzen.json
  python tools/park/wetterkarte.py feuer [prozesse]        Schalen und Fackeln ohne Flamme, für die Stunden davor und danach (art/park/karte-lage-kalt/), js/park/bild/karten.gen.js; vor nacht
  python tools/park/wetterkarte.py nacht [prozesse]        leuchtende Fenster, Laternen, Schilder, Flammen und die Lichtkarten (art/park/karte-lage-nacht/), js/park/bild/karten.gen.js
  python tools/park/wetterkarte.py ziele                   nur die Einschlagziele noch einmal (macht nass am Ende selbst)
  python tools/park/wetterkarte.py nass [prozesse]         nasses Pflaster mit Pfützen, schwarzes Nachtwasser, Höhen für den Blitzschatten, Einschlagziele (art/park/karte-lage-nass/), js/park/bild/karten.gen.js
  python tools/park/wetterkarte.py daecher                 die beiden Dachkarten: Schnee und die Stadt ringsum (art/park/karte-lage-dach-*/), js/park/bild/karten.gen.js; nach schnee und nacht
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
SPIEGEL = dict(quality=58, method=5, alpha_quality=100)                            # Pfützen und Spiegelbilder: verlustbehaftet, die Deckkraft in Stufen von 17 genau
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


def lage(px0, py0, w, h, quellen=None, bild=None):
    """Was das Gerüst über den Ausschnitt weiß -> dict: b, t (gebackenes Bild), W (0 frei, 1 trägt Schnee, 2 trägt keinen), kl (Klasse), ding (Möbel), ort (benannt, nicht vom Baukasten), zone.
    quellen: Liste für [Art, x, y, Breite] in Weltpixeln. bild = (base, top) statt der gebackenen Karte"""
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
    ort = R._felder(fe, F.benannt())[s] & (wand[s] == 0); W, kl = np.where(ort, 0, wand[s]).astype(np.int8), fe.klasse[s].copy(); polar = fe.bereich[s] == F.BEREICHE.index("polar"); _eigene(W, kl, ort, b, px0, py0); W[schaft | ort & polar] = 2      # die Polarhäuser sind schon verschneit gemalt
    return dict(b=b, t=t, W=W, kl=kl, ding=(np.asarray(base.convert("RGB"))[s].max(-1) > 0) & (W == 0) & ~ort, ort=ort, polar=polar)


def _eigene(W, kl, ort, b, px0, py0):
    """Benannte Gebäude, die der Baukasten nicht kennt, zeichnet ihr Bereich selbst: Hier steht, was an ihnen Dach (3: Blau ist dort Wasser oder ein Solarfeld), Fassade (2) und Hang (0, wächst wie Grün) ist"""
    import v_rand_hof as RH; h, w = W.shape; px = lambda v, n: min(max(int(round(v)), 0), n)
    def feld(x0, y0, x1, y1, art): W[px(y0 * TP - py0, h):px(y1 * TP - py0, h), px(x0 * TP - px0, w):px(x1 * TP - px0, w)] = art
    W[ort] = 3; Y, X = np.mgrid[py0:py0 + h, px0:px0 + w]; in_ = lambda k: ort & (X >= K.orte()[k]["rect"][0] * TP) & (X < (K.orte()[k]["rect"][2] + 1) * TP) & (Y >= K.orte()[k]["rect"][1] * TP) & (Y < (K.orte()[k]["rect"][3] + 1) * TP)
    for k, (x0, y0, x1, y1) in RH.BOX.items(): feld(x0, y0, x1, y1 - RH.HOCH[k] / TP, 3); feld(x0, y1 - RH.HOCH[k] / TP, x1, y1, 2)
    m = in_("schaltzentrale"); W[m] = 2                                           # beheizt, der Schnee taut
    v = b[..., :3].astype(np.int16); m = in_("schmugglergrotte"); W[m] = 0; kl[m] = F.GRUEN      # ein bewachsener Hang, nur die Höhlenlöcher bleiben schwarz
    if m.any(): W[m & ndi.binary_dilation(ndi.binary_opening(m & (v.max(-1) < 40), np.ones((25, 25), bool)), np.ones((5, 5), bool), iterations=2)] = 2
    Xf, Yf = X / TP - 182, Y / TP; fels = (Xf ** 2 + (Yf - 204.8) ** 2 < 7.8 ** 2) & (kl != F.STEG) & ~((v[..., 2] > v[..., 0] + 18) & (v[..., 2] >= v[..., 1] - 26)); W[fels] = 0; kl[fels] = F.GRUEN      # Leuchtturm: Die Klippe trägt ganz, bis ans Wasser
    m = in_("leuchtturm") & ~fels; W[m] = 0; kl[m] = F.WASSER; W[(Yf > 184) & (Yf < 207.3) & (np.abs(Xf) < 2.3 + .0534 * (Yf - 195.6).clip(0)) | (np.abs(Xf) < 1.75) & (Yf >= 207.3) & (Yf < 212)] = 2      # der Turm und seine Treppe nicht


def rechne(px0, py0, w, h, quellen=None, bild=None):
    """-> (base, top) Schnee als RGBA"""
    L = lage(px0, py0, w, h, quellen, bild); return schnee(L["b"], L["t"], L["W"], L["kl"], L["ding"], L["polar"], px0, py0)


def _hell(a): return (a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11).astype(np.float32)


def _ton(l, hebe):
    """Helligkeit -> Stufe des Schnees, gemessen an der Umgebung: Fugen, Stufen und Schatten bleiben zu sehen, auch auf hellem Stein"""
    um = ndi.uniform_filter(ndi.uniform_filter(l[::2, ::2], 41), 41); um = np.repeat(np.repeat(um, 2, 0), 2, 1)[:l.shape[0], :l.shape[1]]
    return np.clip(np.rint(2.6 + (l - um) / 17 + (um - 105) / 70 + hebe), 0, 4).astype(np.int8)


def _ruhig(i):
    """Stufen (0 = kein Schnee) -> RGBA. Einzelne Punkte gehen in ihrer Umgebung auf: ruhigeres Bild, ein Fünftel weniger Daten"""
    for _ in (1, 2): i = np.where(sum((np.roll(i, k, a) == i).astype(np.int8) for a in (0, 1) for k in (1, -1)) <= 1, ndi.median_filter(i, 3), i)
    v = np.zeros((*i.shape, 4), np.uint8); an = i > 0; v[an, :3] = TON[i[an] - 1]; v[an, 3] = 255; return Image.fromarray(v)


def schnee(b, t, wand, kl, ding, polar, px0, py0):
    h, w = kl.shape; Y, X = np.mgrid[py0:py0 + h, px0:px0 + w]; N = R.KB.N; l = _hell(b); rgb = b.astype(np.int16); satt = rgb.max(-1) - rgb.min(-1)
    grob = N.fbm(X, Y, 46, 5, 2).astype(np.float32) + .05 * N.hash2(X // 3, Y // 3, 9).astype(np.float32); weit = N.fbm(X, Y, 150, 8, 2).astype(np.float32)
    weg = np.isin(kl, (F.PFLASTER, F.STEG)); fahr = kl == F.ASPHALT; gruen = np.isin(kl, (F.GRUEN, F.RASEN, F.HOF)); frei = wand == 0
    weiss = (l > 205) & (satt < 46) & (polar | (wand == 0))                       # Polarwelt: dort liegt er schon; ein helles Dach anderswo ist nur hell
    an = np.zeros((h, w), bool); dach = (wand == 1) | (wand == 3); an |= dach & (l > 26) & (grob > .25)                                                 # Dächer: fast zu, an einzelnen Stellen abgerutscht
    krone = frei & gruen & (rgb[..., 1] > rgb[..., 2] + 8) & (rgb[..., 1] >= rgb[..., 0] - 12); weich = ndi.uniform_filter(l, 9)
    an |= krone & (l > 48) & ((l > weich - 3) | (grob > .58)) & (grob > .27)      # Laub und Gras: Was im Licht liegt, trägt Schnee, die Schattenseite bleibt grün
    an |= frei & gruen & ~krone & (l > 13) & (grob > .30)
    film = np.zeros((h, w), np.int8)
    if weg.any() or fahr.any():                                                   # geräumt: am Rand der Wall, er läuft in Matsch aus; in der Fläche nur der Schleier, den der Besen übrig lässt
        zu = frei & (weg | fahr); d = ndi.distance_transform_edt(np.pad(zu, 1, mode="edge"))[1:-1, 1:-1]; wall = 4 + 20 * np.clip(grob - .3, 0, 1); korn = N.hash2(X // 2, Y // 2, 21).astype(np.float32)      # Körner zwei mal zwei Punkte: ein Viertel des Rauschens in den Dateien

        an |= zu & (l > 26) & (d < wall); s_ = np.clip(1 - (d - wall) / 26, 0, 1) * 1.5 + np.clip((weit * .5 + grob * .5 - .44) * 5, 0, .8); film = np.where(zu, np.clip(np.floor(s_ + korn * .9 - .1), 0, 2), 0).astype(np.int8)
    ding = ding & (~fahr | ndi.binary_opening(ding, np.ones((9, 9), bool)))       # Fahrbahnstriche sind keine Möbel
    an = np.where(ding & ~krone, ding & ~np.roll(ding, 6, 0) & (l > 40), an)     # Möbel und Kisten: nur eine Haube obenauf
    aus_ = weiss | (kl == F.WASSER) | (wand == 2) | ((wand != 1) & (rgb[..., 2] > rgb[..., 0] + 60)); an &= ~aus_                       # Wasser auch dort, wo es die Karte als Gebäude führt; ein blaues Glasdach des Baukastens ist keins
    an = ndi.binary_opening(an, np.ones((3, 3), bool)); st = _ton(l, 0)
    for k in (1, 2): unten = an & ~np.roll(an, -k, 0); st[unten] = np.maximum(0, st[unten] - 1)                                          # die Unterkante liegt im Schatten: Der Schnee bekommt Dicke
    aus = _ruhig(np.where(an, st + 1, 0)); v = np.asarray(aus).copy()
    for i, a_ in ((1, 62), (2, 124)): v[(film == i) & ~an & ~aus_ & ~ding] = (*TON[3], a_)
    aus = Image.fromarray(v)
    # über den Köpfen tragen nur die Kronen
    g = t.astype(np.int16); lt = _hell(t); da = t[..., 3] > 200; wt = ndi.uniform_filter(np.where(da, lt, 0), 9) / np.maximum(.2, ndi.uniform_filter(da.astype(np.float32), 9))
    kr = da & (g[..., 1] > g[..., 2] + 8) & (g[..., 1] >= g[..., 0] - 12); ob = kr & (lt > 48) & (lt > wt - 2) & (grob > .29)
    ob = ndi.binary_opening(ob, np.ones((2, 2), bool)); so = _ton(np.where(da, lt, l), .3); un = ob & ~np.roll(ob, -1, 0); so[un] = np.maximum(0, so[un] - 2)
    return aus, _ruhig(np.where(ob, so + 1, 0))


# ---------------------------------------------------------------- Bildstücke und ihre Verzeichnisse
WEISS = np.array(TON[3])


def _webp(a, f, **kw):
    if a[..., 3].any() or pathlib.Path(f).exists(): Image.fromarray(a).save(f, **(kw or KW))       # ein Stück, das leer geworden ist, bleibt als leeres Bild: Es wird nie eins gelöscht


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


def _grob(a): out, ebene, L, X, Y, hart = a; _webp(_halb(pathlib.Path(out), ebene, L, X, Y, hart), pathlib.Path(out) / f"{ebene}-{L}-{X}-{Y}.webp", **(SPIEGEL if ebene == "nass" else KW))


def _verzeichnis(out, ebenen, seit, stufen=5):
    """bake-Objekt für js/quest/boden.js: welche Stücke es gibt. Was dieser Lauf nicht geschrieben hat, ist leer geworden und zählt nicht"""
    fs = [f for f in sorted(out.glob("*.webp")) if f.stat().st_mtime >= seit - 2]; alt = [f.name for f in out.glob("*.webp") if f not in fs]; print("übrig vom letzten Mal:", alt) if alt else None; h = hashlib.sha256(); [(h.update(f.name.encode()), h.update(f.read_bytes())) for f in fs]
    print(f"{out.name}: {len(fs)} Bildstücke, {sum(f.stat().st_size for f in fs) / 1e6:.1f} MB")
    return {"dir": f"art/park/{out.name}", "chunk": CHUNK, "levels": stufen, **{e: {L: sorted(int(y) * 100 + int(x) for f in fs if f.name.startswith(f"{e}-{L}-") for x, y in [f.stem.split("-")[2:]]) for L in range(stufen)} for e in ebenen}, "v": h.hexdigest()[:8]}


def _gen(): return {k: json.loads(v) for k, v in (z[len("export const "):].rstrip(";\n").split(" = ", 1) for z in GEN.read_text(encoding="utf-8").splitlines() if z.startswith("export const "))} if GEN.exists() else {}


def _schreibe(**neu):
    """js/park/bild/karten.gen.js: ersetzt nur die genannten Teile"""
    alt = _gen(); alt.update(neu); alt.pop("KETTEN", None); GEN.parent.mkdir(parents=True, exist_ok=True)
    GEN.write_text("// Erzeugt von tools/park/wetterkarte.py nicht von Hand ändern.\n// SCHNEE, UMLAND: Bildstücke wie bake (js/quest/boden.js); RAND: so viele Felder reicht das Umland über die Karte hinaus [links und rechts, oben und unten].\n// LATERNEN: x, y, kalt (0 | 1), … · BIRNEN der Lichterketten: x, y, … · FEUER: [x, y, Radius in Feldern, Farbe, 1 = Flamme | 0 = Glut] · PFUETZEN: x, y, halbe Breite, … · ZIELE des Blitzes: x, y in halben Feldern, Art (0 Dach, 1 Krone, 2 Wasser), …\n// QUELLEN: [x, y, Breite] der Öffnung in Weltpunkten: esse (Hausschornstein), schlot (Fabrik), ventil (Dampf)\n"
                   + "".join(f"export const {k} = {json.dumps(v, separators=(',', ':'))};\n" for k, v in sorted(alt.items())), encoding="utf-8", newline="\n"); print(GEN.name, GEN.stat().st_size // 1024, "KB")


def gemalte_stuetzen():
    """{Bahn: [[x, y, Höhe, [[Fuß x, Fuß y], ...]]]} in Feldern: jede Stütze, die k_bahn._stuetze auf die Karte malt (Gerüst und die Felsen des Dschungels)"""
    import k_bahn as KA, v_dschungel_dinge as DD
    aus = {}
    for b in R.FREIE_BAHNEN:
        seil = KA.FARBEN[b].get("art") == "seil"; aus[b] = []
        for x, y, w, h in R.stuetzen(b) + (DD._stuetzen(b) if b in ("bahn-inka", "bahn-familie", "bahn-schweber") else []):
            e = 0 if seil else (KA.SPUR + 14 + min(16, h * .8)) / TP; aus[b].append([round(x, 2), round(y, 2), round(h, 1), [[round(x - math.sin(w) * v, 2), round(y + math.cos(w) * v, 2)] for v in ((0,) if seil else (-e, e))]])
    return aus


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
    warm = (r >= 235) & (g >= 140) & (bl <= 205) & (r - bl >= 50); lampe = np.zeros((hh, ww), bool); fen = np.zeros((hh, ww), bool); flamme = np.zeros((hh, ww), bool); wasser = _wasser(b, F.klassen_px(x0, y0, ww, hh)); farbe = im.astype(np.uint8).copy(); licht = []; punkt = []
    zw = lambda v, n: max(0, min(n, v)); kasten = lambda px, py, l, o, re, u: np.s_[zw(py - y0 - o, hh):zw(py - y0 + u + 1, hh), zw(px - x0 - l, ww):zw(px - x0 + re + 1, ww)]
    for px, py, art, f, _, br, ho, px2, py2 in L_:
        if px < x0 - 600 or not lampe[kasten(min(px, px2 or px), min(py, py2 or py), 9, 12, abs((px2 or px) - px) + 9, abs((py2 or py) - py) + 9)].size: continue
        if art == "laterne":
            k = kasten(px, py, 18, 14, 18, 20); m = warm[k] | (np.abs(im[k] - np.array(f)).sum(-1) < 130) | ((r[k] >= 225) & (g[k] >= 190) & (bl[k] >= 100)); lab, n = ndi.label(m)
            for i in range(1, n + 1):
                c = lab == i
                if 6 < c.sum() <= 140 and not (c[0].any() or c[-1].any() or c[:, 0].any() or c[:, -1].any()): lampe[k] |= c; yy, xx = np.nonzero(c); punkt.append(("laterne", int(xx.mean()) + k[1].start + x0, int(yy.mean()) + k[0].start + y0, int(f[2] > f[0])))
        elif art in ("glut", "flamme"): k = kasten(px, py, 16, 26 if art == "flamme" else 20, 16, 12); (lampe if art == "glut" else flamme)[k] |= (r[k] >= 215) & (r[k] - bl[k] >= (90 if art == "glut" else 50))
        elif art == "schrift" and br > 8: k = kasten(px, py, br // 2, ho // 2, br // 2, ho // 2); lampe[k] |= im[k].max(-1) > 120
        elif art == "kette" and px2 is not None:
            k = kasten(min(px, px2), min(py, py2), 2, 4, abs(px2 - px) + 2, abs(py2 - py) + 30); lab, n = ndi.label(warm[k]); gr = np.bincount(lab.ravel(), minlength=n + 1); YY, XX = np.mgrid[k]; u = np.clip((XX + x0 - px) / ((px2 - px) or 1), 0, 1)
            birne = (lab > 0) & (gr[lab] <= 40) & (np.abs(YY + y0 - (py + (py2 - py) * u) - 10) < 22); lampe[k] |= birne
            for i in np.unique(lab[birne]): yy, xx = np.nonzero(lab == i); punkt.append(("birne", int(xx.mean()) + k[1].start + x0, int(yy.mean()) + k[0].start + y0, 0))
    saat = np.zeros((hh, ww), bool)
    for f in GLUT: saat |= (r == f[0]) & (g == f[1]) & (bl == f[2])
    lab, n = ndi.label(warm); da = np.bincount(lab.ravel(), saat.ravel(), n + 1); gr = np.bincount(lab.ravel(), minlength=n + 1)
    for i, k in enumerate(ndi.find_objects(lab)):
        if da[i + 1] < 3 or gr[i + 1] > 2600 or (326 * TP < k[1].start + x0 < 384 * TP and 108 * TP < k[0].start + y0 < 176 * TP) or (flamme[k] & (lab[k] == i + 1)).any(): continue      # nicht das Gold auf der Pyramide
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
    lampe &= ~flamme; fen &= ~flamme; out = pathlib.Path(out); s = np.s_[M:M + h, M:M + w]; bahn = np.zeros((hh, ww), np.uint8)
    for px, py, kalt in {(p[1] // 24 * 24 + 12, p[2] // 16 * 16 + 8, p[3]) for p in punkt if p[0] == "laterne"}:      # Laternen am Ufer ziehen eine Lichtbahn aufs schwarze Wasser, eine je Laterne
        for i in range(44, 168, 3):
            br = int(2 + 7 * H(px + i, py, 64) * (1 - i / 210)); k = kasten(px + int((H(px, py + i, 65) - .5) * 7), py + i, br, 0, br, 1); m = wasser[k] & (bahn[k] == 0); bahn[k][m] = int(215 * (1 - i / 176)); farbe[k][m] = (196, 220, 255) if kalt else (255, 204, 124)
    for ebene, m in (("lampen", np.where(lampe, 255, bahn)), ("fenster", np.where(fen & ~lampe, 255, 0)), ("feuer", np.where(flamme & ~lampe, 255, 0))):
        v = np.dstack([farbe, m.astype(np.uint8)])[s]; v[v[..., 3] == 0] = 0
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
    G_ = {(q[0], q[1]): q[4] for q in _gen()["FEUER"]}; li = [(*l[:2], ("glut", "flamme")[G_[l[:2]]], *l[3:]) if l[2] == "feuer" else l for l in li if l[2] != "feuer" or l[:2] in G_]      # erst feuer backen: Es sagt, was Flamme ist und was Glut
    nah = lambda l, b, m=80: b[0] - m <= l[0] < b[0] + b[2] + m and b[1] - m <= l[1] < b[1] + b[3] + m
    J = [(*b, str(out), [f for f in fe if nah(f, b)], [l for l in li if nah(l, b, 520 if l[2] == "kette" else 80)]) for b in B._bloecke()]; q = []; punkte = []
    with Pool(procs, maxtasksperchild=12) as pool:
        for i, l in enumerate(pool.imap_unordered(_nachtblock, J)): q += l[0]; punkte += l[1]
        for L in range(1, 5): n = math.ceil(F.W * TP / (CHUNK << L)); pool.map(_grob, [(str(out), e, L, X, Y, False) for e in ("lampen", "fenster", "feuer") for Y in range(n) for X in range(n)])
    zu = np.array([[c == "#" for c in z] for z in D["rows"]]); tief = ndi.distance_transform_edt(zu); d = np.repeat(np.repeat(np.interp(tief, (1.5, 3.5), (1, .3)), 2, 0), 2, 1); d = ndi.gaussian_filter(d, .8).astype(np.float32); W_ = (255, 196, 118)
    lampen = [(x, y + 40, r, f, .8 if art != "glut" else .55) if art != "kette" else ((x + (x2 or x)) / 2, (y + (y2 or y)) / 2 + 40, 3.6, f, .42) for x, y, art, f, r, _, _, x2, y2 in li if art not in ("schrift", "flamme")] + [(x, y + 14, r, f, .3) for x, y, art, f, r, *_ in li if art == "schrift"]
    lampen += [((u0 + u1) * TP / 2, (v0 + v1) * TP / 2, (u1 - u0) * .8, (90, 240, 200), .5) for u0, v0, u1, v1 in NORDLICHT] + ZUSATZ
    spill = lambda s: [(x, y + 34, 1.9, W_, min(.34, .1 + g / 500)) for x, y, g, sp in q if sp == s]
    for n, p in (("lampen", lampen + spill(True)), ("fenster", spill(False)), ("feuer", [(x, y + 24, r * 1.25, f, .62) for x, y, art, f, r, *_ in li if art == "flamme"])): _schein(p, d).save(out / f"schein-{n}.webp", quality=92, method=6)
    print(f"{len(q)} leuchtende Fenster, {time.time() - t:.0f}s"); _schreibe(NACHT=_verzeichnis(out, ("lampen", "fenster", "feuer"), t), **{n: [v for p in sorted({(p[2], p[1], p[3]) for p in punkte if p[0] == art}) for v in ((p[1], p[0], p[2])[:k])] for n, art, k in (("LATERNEN", "laterne", 3), ("BIRNEN", "birne", 2))})


# ---------------------------------------------------------------- Nässe, Nachtwasser, Höhen: was Regen, Parkschluss und Blitz aus der Karte machen
NASS, WOLKE = np.array((26, 34, 52)), np.array((134, 152, 170))                   # Film auf dem Pflaster, Himmel in der Pfütze
FALL = (351 * TP, 145 * TP, 358 * TP, int(174.3 * TP))                             # js/park/bild/leben.js FAELLE
BUCHT = (208 * TP, int(233.6 * TP), 236 * TP, 243 * TP)                             # Schmugglergrotte: im Klassenbild kein Wasser
HOCH = {"dach": 42, "baum": 24, "ding": 11}                                       # Zehntel Felder, wie js/ibiza/bild/gewitter-malen.js


def naesse(px0, py0, w, h):
    """-> (nass RGBA, wasser RGBA, Höhen, vier Punkte je Feld, Pfützen [x, y, halbe Breite]). Pfützen halten Abstand von allem, was steht;
    darin spiegelt sich, was an der letzten Kante darüber steht: von ihr aus nach oben gelesen, in Zeilen zittrig wie auf bewegtem Wasser"""
    M = 192; L = lage(px0 - M, py0 - M, w + 2 * M, h + 2 * M); b, t, W, kl, ding = (L[k] for k in ("b", "t", "W", "kl", "ding")); H_, B_ = W.shape; Y, X = np.mgrid[py0 - M:py0 + h + M, px0 - M:px0 + w + M]; N = R.KB.N
    im = Image.fromarray(b).convert("RGBA"); im.alpha_composite(Image.fromarray(t)); im = np.asarray(im)[..., :3]; oben = t[..., 3] > 0; rgb = b.astype(np.int16); im_ = (X >= 0) & (Y >= 0) & (X < F.W * TP) & (Y < F.H * TP)
    zu = (W == 0) & np.isin(kl, (F.PFLASTER, F.STEG, F.ASPHALT)) & im_; steht = ndi.binary_opening(ding | (W != 0), np.ones((3, 3), bool)); weg = zu & ~steht
    d = ndi.distance_transform_edt(weg); feld = N.fbm(X, (Y * 1.75).astype(int), 84, 31, 2).astype(np.float32); pf = weg & (d > 7) & (feld > .63) & (kl != F.STEG); pf = ndi.binary_opening(pf, np.ones((7, 11), bool)) & ~oben
    zeile = np.broadcast_to(np.arange(H_)[:, None], (H_, B_)); fuss = np.maximum.accumulate(np.where((W != 0) | ding, zeile, -1), axis=0); ab = zeile - fuss; da = (fuss >= 0) & (ab < 150)
    zit = (N.hash2(Y // 2, Y * 0, 33).astype(np.float32) * 5 - 2).astype(int); q = im[np.clip(2 * fuss - zeile + 1, 0, H_ - 1), np.clip(np.arange(B_)[None] + zit, 0, B_ - 1)].astype(np.float32); k = np.where(da, 1 - ab / 150, 0).astype(np.float32)[..., None]
    wolke = WOLKE + (N.fbm(X, Y * 2, 120, 35, 2).astype(np.float32)[..., None] - .5) * 70; v = np.zeros((H_, B_, 4), np.float32); naehe = np.clip(1 - ab / 64, 0, 1)[..., None] * da[..., None]
    film = NASS * (1 - .55 * naehe) + q * .55 * naehe; v[zu] = np.concatenate([film, 74 + 62 * naehe], -1)[zu]                             # nah an der Wand glänzt auch der Film
    spiegel = (q * .8) * k ** .6 + wolke * (1 - k ** .6); v[pf] = np.concatenate([spiegel, np.full((H_, B_, 1), 218.)], -1)[pf]; rand = pf & ~np.roll(pf, 2, 0); licht = pf & ~np.roll(pf, -2, 0) & ~rand
    v[rand] = (20, 28, 44, 200); v[licht] = (214, 228, 240, 190); v[steht & zu] = (*NASS, 60); s = np.s_[M:M + h, M:M + w]; lab, n = ndi.label(pf); punkte = []
    for i, z in enumerate(ndi.find_objects(lab)):
        c = lab[z] == i + 1
        if c.sum() < 420: continue
        yy, xx = np.nonzero(c); mitte = int(np.median(yy)); r_ = xx[yy == mitte]; x_, y_ = int((r_.min() + r_.max()) / 2) + z[1].start - M, mitte + z[0].start - M
        if 0 <= x_ < w and 0 <= y_ < h: punkte.append((px0 + x_, py0 + y_, int(min(60, (r_.max() - r_.min()) / 2))))
    see = (X >= BUCHT[0]) & (X < BUCHT[2]) & (Y >= BUCHT[1]) & (Y < BUCHT[3]) & (rgb[..., 2] > rgb[..., 0] + 40) & (rgb[..., 2] > rgb[..., 1] - 26); meer = _wasser(b, np.where(see, F.WASSER, kl), np.where(see, 0, W))
    wa = np.zeros((h, w, 4), np.uint8); wa[meer[s]] = (4, 8, 18, 216)
    fall = (X >= FALL[0]) & (X < FALL[2]) & (Y >= FALL[1]) & (Y < FALL[3]); gischt = (kl == F.WASSER) & (rgb.min(-1) > 140) & (np.hypot(X - (FALL[0] + FALL[2]) / 2, Y - FALL[3]) < 420); wa[gischt[s]] = (10, 18, 40, 120); wa[(fall | (X >= int(216.4 * TP)) & (X < int(217.7 * TP)) & (Y >= 228 * TP) & (Y < int(234.5 * TP)))[s]] = 0      # die Wasserfälle bleiben hell, am großen schimmert die Gischt
    hoehe = np.zeros((H_, B_), np.uint8); hoehe[ndi.binary_opening(ding, np.ones((9, 9), bool))] = HOCH["ding"]; g = t.astype(np.int16)
    baum = ndi.binary_opening(oben & (g[..., 1] > g[..., 2] + 8) & (g[..., 1] >= g[..., 0] - 12), np.ones((9, 9), bool)); hoehe[baum] = HOCH["baum"]; hoehe[W != 0] = HOCH["dach"]
    hk = ndi.median_filter(hoehe[s][4::8, 4::8], 3); v[..., 3] = np.rint(v[..., 3] / 17) * 17; return np.clip(np.rint(v[s]), 0, 255).astype(np.uint8), wa, hk, punkte


def _wasser(b, kl, W=0):
    """offenes Wasser: die Klasse sagt je Feld, wo es sein kann, die Farbe, wo kein Boot, Steg oder Pfahl darin steht. Ufer laufen schräg durch die Felder:
    bis anderthalb Felder daneben, und wo ein Bau steht (W), zählt, was am Wasser hängt und genau dessen Farben hat"""
    v = b.astype(np.int32); blau = (v[..., 2] > v[..., 0] + 18) & (v[..., 2] >= v[..., 1] - 26); feld = (kl == F.WASSER) & (W == 0)
    if not feld.any(): return feld
    sicher = ndi.binary_opening(feld & ndi.binary_closing(blau, np.ones((5, 5), bool)), np.ones((3, 3), bool)); ton = (v[..., 0] << 16) | (v[..., 1] << 8) | v[..., 2]
    farben, n = np.unique(ton[sicher], return_counts=True); nah = ndi.binary_dilation(feld, np.ones((3, 3), bool), iterations=48) & ~feld & blau & np.isin(ton, farben[n > max(60, sicher.sum() * .0004)])
    return ndi.binary_opening(ndi.binary_propagation(sicher, mask=sicher | ndi.binary_closing(nah, np.ones((3, 3), bool)) & ~feld), np.ones((3, 3), bool))


def _nassblock(a):
    x, y, w, h, out = a; out = pathlib.Path(out); v, wa, hk, punkte = naesse(x, y, w, h)
    for ebene, q, kw in (("nass", v, SPIEGEL), ("wasser", wa, KW)):
        for cy in range(0, h, CHUNK):
            for cx in range(0, w, CHUNK): _webp(q[cy:cy + CHUNK, cx:cx + CHUNK], out / f"{ebene}-0-{(x + cx) // CHUNK}-{(y + cy) // CHUNK}.webp", **kw)
    return x // 8, y // 8, hk, punkte


def ziele():
    """nach nass, aus dessen Höhenkarte und Wasser: je Zelle von 12 Feldern bis zu neun Stellen, die der Blitz treffen kann, erst die Mitte breiter Dächer, dann offenes Wasser,
    Kronen, Buden und Standbilder, auf leeren Plätzen das Pflaster -> x, y in halben Feldern, Art (0 Dach oder Ding, 1 Krone, 2 Wasser, 3 Pflaster)"""
    aus = ART / "karte-lage-nass"; hk = np.asarray(Image.open(aus / "hoehe.webp").convert("L")); hk = np.pad(hk, ((0, -hk.shape[0] % 48), (0, -hk.shape[1] % 48))); meer = np.zeros(hk.shape, bool); out = []; n = 48
    for f in aus.glob("wasser-3-*.webp"): X, Y = (int(v) * CHUNK for v in f.stem.split("-")[2:]); q = np.asarray(Image.open(f).convert("RGBA"))[..., 3] > 170; z = meer[Y:Y + CHUNK, X:X + CHUNK]; z[:] = q[:z.shape[0], :z.shape[1]]
    tief = [ndi.distance_transform_edt(m) for m in (hk == HOCH["dach"], meer, hk == HOCH["baum"], hk == HOCH["ding"], (hk == 0) & ~meer)]
    for cy in range(hk.shape[0] // n):
        for cx in range(hk.shape[1] // n):
            da = 0; belegt = np.zeros((n, n), bool)
            for (art, ab), t in zip(((0, 4), (2, 5), (1, 2.5), (0, 1.9), (3, 7)), tief):
                a = t[cy * n:cy * n + n, cx * n:cx * n + n] * ~belegt; a = np.where(a > ab, a, 0) * (.75 + .5 * R.KB.N.hash2(*np.meshgrid(np.arange(n) + cx * n, np.arange(n) + cy * n), 71 + art))
                while da < (5 if art == 3 else 9) and a.any(): j, i = np.unravel_index(int(a.argmax()), a.shape); out += [int((cx * n + i) // 2), int((cy * n + j) // 2), art]; da += 1; q = np.s_[max(0, j - 10):j + 11, max(0, i - 10):i + 11]; a[q] = 0; belegt[q] = True
    print(len(out) // 3, "Einschlagziele"); return out


def nass(procs=3):
    out = ART / "karte-lage-nass"; out.mkdir(parents=True, exist_ok=True); t = time.time(); n4 = F.W * 4; hk = np.zeros((F.H * 4, n4), np.uint8); pf = []; L_ = B._bloecke()
    with Pool(procs, maxtasksperchild=12) as pool:
        for i, (x, y, q, p) in enumerate(pool.imap_unordered(_nassblock, [(*b, str(out)) for b in L_])): hk[y:y + q.shape[0], x:x + q.shape[1]] = q; pf += p; print(f"  Block {i + 1} von {len(L_)}, {time.time() - t:.0f}s", flush=True)
        for L in range(1, 5): n = math.ceil(F.W * TP / (CHUNK << L)); pool.map(_grob, [(str(out), e, L, X, Y, False) for e in ("nass", "wasser") for Y in range(n) for X in range(n)])
    Image.fromarray(hk).save(out / "hoehe.webp", **KW); print(len(pf), "Pfützen"); _schreibe(NAESSE=_verzeichnis(out, ("nass", "wasser"), t), PFUETZEN=[v for p in sorted(pf, key=lambda p: (p[1], p[0])) for v in p], ZIELE=ziele())


# ---------------------------------------------------------------- Die beiden Dachkarten: Schnee, und ringsum die Stadt von oben statt einer schwarzen Fläche
DAECHER = {"park-kapitaenskajuete-og1": (160, 161), "park-zentrale-og2": (357, 355)}      # hier liegt die linke obere Ecke der Karte auf der Außenkarte (gleicher Maßstab)
UMFELD = 32                                                                       # Felder ringsum


def _aus(verz, ebene, x, y, w, h):
    a = np.zeros((h, w, 4), np.uint8)
    for cy in range(y // CHUNK, (y + h - 1) // CHUNK + 1):
        for cx in range(x // CHUNK, (x + w - 1) // CHUNK + 1):
            f = ART / verz / f"{ebene}-0-{cx}-{cy}.webp"
            if f.exists(): q = np.asarray(Image.open(f).convert("RGBA")); X, Y = cx * CHUNK, cy * CHUNK; o, u, l, r_ = max(y, Y), min(y + h, Y + q.shape[0]), max(x, X), min(x + w, X + q.shape[1]); a[o - y:u - y, l - x:r_ - x] = q[o - Y:u - Y, l - X:r_ - X]
    return a


def daecher():
    """nach schnee und nacht: Ebenen je Dachkarte. tag, weiss, licht = Umfeld im Tageslicht, verschneit, bei Nacht (unscharf und dunkler: Es liegt ein paar Stockwerke tiefer), am Kartenrand läuft es weich über die Karte; schnee = was auf dem Dach liegt"""
    from PIL import ImageFilter
    neu = {}; t = time.time()
    for n, (ox, oy) in DAECHER.items():
        out = ART / f"karte-lage-dach-{n[5:]}"; out.mkdir(parents=True, exist_ok=True); D = _node(f"import D from './" + next(d for d in ("js/park/karten", "js/quest/karten") if (K.ROOT / d / f"{n}.gen.js").exists()) + f"/{n}.gen.js'; console.log(JSON.stringify([D.layouts[0].map, D.bake.dir]))"); rows, verz = D; h, w = len(rows) * TP, len(rows[0]) * TP; R_ = UMFELD * TP
        b = np.zeros((h, w, 4), np.uint8); top = b.copy()
        for ebene, z in (("base", b), ("top", top)):
            for f in (K.ROOT / verz).glob(f"{ebene}-0-*.webp"): cx, cy = (int(v) * CHUNK for v in f.stem.split("-")[2:]); q = np.asarray(Image.open(f).convert("RGBA")); z[cy:cy + q.shape[0], cx:cx + q.shape[1]] = q[:h - cy, :w - cx]
        c = np.repeat(np.repeat(np.array([list(z) for z in rows]), TP, 0), TP, 1); fest = c == "#"; W = np.full((h, w), 3, np.int8); kl = np.full((h, w), F.GRUEN)
        if n.endswith("og2"): W[int(11.3 * TP):] = 2
        else: W[~fest] = 0; kl[~fest] = F.PFLASTER; W[:int(3.2 * TP), int(3.4 * TP):int(12 * TP)] = 2; W[fest & (np.mgrid[:h, :w][0] < 4 * TP) & (np.mgrid[:h, :w][1] < 5 * TP) & (np.mgrid[:h, :w][1] > TP)] = 2      # Küche und Anrichte stehen unter dem Vordach
        ding = np.isin(c, ("H", "P")) & (W == 0); su, so = schnee(b[..., :3], top, W, kl, ding, np.zeros((h, w), bool), ox * TP, oy * TP); a = su.copy(); a.alpha_composite(so); _stufen(np.asarray(a), out, "schnee", KW)
        x, y, B_, H_ = ox * TP - R_, oy * TP - R_, w + 2 * R_, h + 2 * R_; feld = lambda f: Image.fromarray(f).convert("RGBA")
        X0, Y0 = max(0, x), max(0, y); X1, Y1 = min(F.W * TP, x + B_), min(F.H * TP, y + H_); k = (X0, Y0, X1 - X0, Y1 - Y0); tag = feld(_karte("base", *k)); tag.alpha_composite(feld(_karte("top", *k)))
        weiss = feld(_karte("base", *k)); weiss.alpha_composite(feld(_aus("karte-lage-schnee", "unten", *k))); weiss.alpha_composite(feld(_karte("top", *k))); weiss.alpha_composite(feld(_aus("karte-lage-schnee", "oben", *k)))
        nacht_ = Image.new("RGBA", (k[2], k[3])); nacht_.alpha_composite(feld(_aus("karte-lage-nacht", "fenster", *k))); nacht_.alpha_composite(feld(_aus("karte-lage-nacht", "lampen", *k)))
        YY, XX = np.mgrid[0:H_, 0:B_]; innen = np.minimum.reduce([XX - R_, R_ + w - 1 - XX, YY - R_, R_ + h - 1 - YY]); rand = np.clip(1 - innen / 26, 0, 1); rand = rand * rand * (3 - 2 * rand); aussen = np.minimum.reduce([XX, B_ - 1 - XX, YY, H_ - 1 - YY]); ferne = np.clip(aussen / (10 * TP), 0, 1)
        for ebene, im, dunkel in (("tag", tag, .66), ("weiss", weiss, .74), ("licht", nacht_, 1)):
            z = Image.new("RGBA", (B_, H_)); z.paste(im, (X0 - x, Y0 - y))
            if ebene == "licht": v = np.asarray(z).astype(np.float32); al = ndi.gaussian_filter(v[..., 3], 2.4); c_ = np.stack([ndi.gaussian_filter(v[..., i] * v[..., 3] / 255, 2.4) for i in range(3)], -1) / np.maximum(al[..., None] / 255, .01); v = np.dstack([np.clip(c_, 0, 255), np.clip(al * 1.5, 0, 255) * np.where(innen >= -2, 0, 1) * ferne])
            else: v = np.asarray(z.filter(ImageFilter.GaussianBlur(2.2))).astype(np.float32); v[..., :3] = v[..., :3] * dunkel * np.array((.93, .98, 1.08)) * (.35 + .65 * ferne[..., None]); v[..., 3] = 255 * rand
            _stufen(np.clip(np.rint(v), 0, 255).astype(np.uint8), out, ebene, dict(quality=70, method=4, alpha_quality=90))
        neu[n] = _verzeichnis(out, ("tag", "weiss", "licht", "schnee"), t)
    _schreibe(DACH=neu, UMFELD=UMFELD)


def _stufen(a, out, ebene, kw):
    im = Image.fromarray(a)
    for L in range(5):
        v = np.asarray(im)
        for cy in range(0, v.shape[0], CHUNK):
            for cx in range(0, v.shape[1], CHUNK): _webp(v[cy:cy + CHUNK, cx:cx + CHUNK], out / f"{ebene}-{L}-{cx // CHUNK}-{cy // CHUNK}.webp", **kw)
        im = im.resize((math.ceil(im.width / 2), math.ceil(im.height / 2)), Image.BOX)


# ---------------------------------------------------------------- Feuer: dieselben Schalen und Fackeln ohne Flamme
class _Kalt:
    """ImageDraw ohne Glut: Flammen fallen weg, Glut wird Kohle"""
    FLAMME = {(214, 78, 28), (250, 146, 40), (255, 226, 120)}; KOHLE = (52, 46, 46)
    def __init__(s, im): from PIL import ImageDraw as D; s.d = D.Draw(im)
    def __getattr__(s, k): return getattr(s.d, k)
    def polygon(s, p, fill=None, **k):
        if fill in s.FLAMME or fill in s.glut: return
        s.d.polygon(p, fill=fill, **k)
    def ellipse(s, p, fill=None, **k): s.d.ellipse(p, fill=s.KOHLE if fill in s.glut else fill, **k)
    def rectangle(s, p, fill=None, **k): s.d.rectangle(p, fill=(74, 66, 64) if fill in s.glut else fill, **k)


def _kalt_haken():
    if getattr(_kalt_haken, "an", False): return
    _kalt_haken.an = True; import v_dschungel_dinge as DD, v_polar_ding as PD, types; _Kalt.glut = {tuple(c) for c in MD.GLUT}; schein = types.SimpleNamespace(Draw=_Kalt)
    def nur(modul, name):                                                         # nur in diesem einen Baustein zeichnet der Stift kalt
        alt = modul.KATALOG[name]; echt = modul.ImageDraw
        def setze(*a, **k):
            modul.ImageDraw = schein
            try: return alt(*a, **k)
            finally: modul.ImageDraw = echt
        for m in list(sys.modules.values()):
            d = getattr(m, "__dict__", None)
            if d and str(getattr(m, "__file__", "")).startswith(str(K.ROOT)):
                for q, v in list(d.items()):
                    if v is alt: d[q] = setze
                    elif isinstance(v, dict):
                        for u, z in list(v.items()):
                            if z is alt: v[u] = setze
    nur(MD, "ma_feuerschale"); nur(DD, "fackel"); nur(DD, "feuerstelle"); PD._flamme = lambda *a, **k: None; punkt = PD.B.punkt; warm = {tuple(c) for c in PD.WARM}
    PD.B.punkt = lambda s, x, y, f, e="b": None if tuple(f) in warm else punkt(s, x, y, f, e)


def _feuerblock(a):
    x, y = a; _kalt_haken(); w, h, l, o = 128, 160, 64, 112; X, Y = max(0, min(F.W * TP - w, x - l)), max(0, min(F.H * TP - h, y - o)); alt = [_karte(n, X, Y, w, h) for n in ("base", "top")]; neu = [np.asarray(im.convert("RGBA")) for im in R.window(X, Y, w, h)]; out = []
    im = Image.fromarray(alt[0]).convert("RGBA"); im.alpha_composite(Image.fromarray(alt[1])); im = np.asarray(im).astype(int); k = np.s_[max(0, y - Y - 20):y - Y + 13, max(0, x - X - 16):x - X + 17]; glut = int(((im[k][..., 0] >= 215) & (im[k][..., 0] - im[k][..., 2] >= 90)).sum())
    ganz = Image.fromarray(neu[0]); ganz.alpha_composite(Image.fromarray(neu[1])); ganz = np.asarray(ganz)
    for i, v in ((0, neu[0]), (1, ganz)):                                          # ein Teil der Fackeln ragt über die Köpfe: Dort liegt das kalte Bild über den Kronen
        A = np.dstack([alt[i][..., :3], np.full((h, w), 255, np.uint8)]) if i == 0 else alt[i]; m = np.abs(A.astype(int) - neu[i].astype(int)).max(-1) > 14; out.append(np.where(m[..., None], v, 0).astype(np.uint8))
    return x, y, X, Y, out, glut


def feuer(procs=3):
    """Ebenen unten und oben: die Schalen und Fackeln, wie sie am Tag stehen. FEUER bekommt eine fünfte Zahl: 1 = Flamme, geht mit der Uhr an und aus; 0 = Glut (Öfen, Gold, kleine Lampen), brennt immer, ohne Flamme. Stellen, an denen die Karte nichts Brennendes zeigt, fallen weg"""
    out = ART / "karte-lage-kalt"; out.mkdir(parents=True, exist_ok=True); t = time.time(); D = _node("import D from './js/ibiza/park/licht.gen.js'; console.log(JSON.stringify(D))"); L_ = [(l[0], l[1], round((l[4] if len(l) > 4 else 26) / 10, 1), D["farben"][l[3]]) for l in D["lichter"] if D["arten"][l[2]] == "feuer"]
    voll = {}; F_ = []; ur = {(x, y): (r, f) for x, y, r, f in L_}
    with Pool(procs, maxtasksperchild=20) as pool:
        for x, y, X, Y, v, glut in pool.imap(_feuerblock, [(x, y) for x, y, *_ in L_]):
            n = int(sum((q[..., 3] > 0).sum() for q in v)); r, f = ur[(x, y)]
            if n >= 30: F_.append([x, y, r, f, 1])
            elif glut >= 12: F_.append([x, y, r, f, 0])
            else: print("ohne Feuer im Bild:", x, y)
            for ebene, q in zip(("unten", "oben"), v):
                for yy, xx in zip(*np.nonzero(q[..., 3])): k = (ebene, (X + xx) // CHUNK, (Y + yy) // CHUNK); voll.setdefault(k, np.zeros((CHUNK, CHUNK, 4), np.uint8))[(Y + yy) % CHUNK, (X + xx) % CHUNK] = q[yy, xx]
        for (ebene, cx, cy), v in voll.items(): _webp(v, out / f"{ebene}-0-{cx}-{cy}.webp")
        for L in range(1, 5): n = math.ceil(F.W * TP / (CHUNK << L)); pool.map(_grob, [(str(out), e, L, X, Y, False) for e in ("unten", "oben") for Y in range(n) for X in range(n)])
    print(sum(q[4] for q in F_), "Flammen,", sum(1 - q[4] for q in F_), "Gluten"); _schreibe(KALT=_verzeichnis(out, ("unten", "oben"), t), FEUER=F_)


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
    elif a and a[0] == "nass": nass(int(a[1]) if len(a) > 1 else 3)
    elif a and a[0] == "daecher": daecher()
    elif a and a[0] == "feuer": feuer(int(a[1]) if len(a) > 1 else 3)
    elif a and a[0] == "ziele": _schreibe(ZIELE=ziele())
    elif a and a[0] == "umland": umland(int(a[1]) if len(a) > 1 else 3)
    elif a and a[0] == "stuetzen": (K.ROOT / "tools/park/data/stuetzen.json").write_text("{" + ",\n".join(f"{json.dumps(b)}: {json.dumps(s)}" for b, s in gemalte_stuetzen().items()) + "}\n", encoding="utf-8", newline="\n"); _schreibe(STUETZEN=sorted({(round(x, 1), round(y, 1), round(h)) for b in R.FREIE_BAHNEN for x, y, w, h in R.stuetzen(b) if h >= 9}, key=lambda q: (q[1], q[0])))      # Einschlagziele
    elif a and a[0] == "umlandprobe": _umland_haken(); B.view(*(float(v) for v in a[1:5]), float(a[5]), a[6])
    elif a and a[0] == "probe": probe(*(float(v) for v in a[1:5]), a[5])
    else: print(__doc__)
