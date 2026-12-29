"""Park-Welt „Imaginelane“: die Kulissenbauten als einzelne Häuser. Die JSON kennt sie nur als zusammenhängende Baumassen (#).
Dieses Werkzeug legt gedrehte Rechtecke (Häuser von rund 9 x 12 m, 7 x 9 Felder) in jede Masse, die kein benanntes Gebäude ist, und schreibt
sie nach data/haeuser.json. Lage, Richtung und Dachart sind an der Draufsicht des Auftraggebers gemessen (Firstlinien, Dachfarbe); das Bild
selbst liegt außerhalb des Repos. Die Datei ist fest: Die Maler sprechen Häuser über ihre Nummer an (STIL["haus"]).

    python tools/park/haeuser.py                              prüft data/haeuser.json gegen das Raster und nennt die Zahlen
    python tools/park/haeuser.py messen <draufsicht.webp>     rechnet neu und schreibt data/haeuser.json (rund 5 Minuten; danach stimmen die Nummern der v_-Dateien nicht mehr)
    python tools/park/haeuser.py bild <png> [x0 y0 x1 y1 zoom]     Probebild (jedes Haus eine Farbe, benannte Gebäude grau)

    import haeuser as HS
    HS.BENANNT            Kennungen der benannten Gebäude (Orte mit Höhe, dazu die Schaltzentrale), Reihenfolge fest
    HS.benannt_feld()     H x W int16: Nummer (ab 1) des benannten Gebäudes, in dessen Umriss die Feldmitte liegt, sonst 0
    HS.masse()            H x W bool: Baumasse der Kulissenbauten (# ohne benannte Gebäude, ohne den Kartenrand)
    HS.laden()            [{nr, zone, mitte [x, y], winkel (Grad, Richtung des Firsts), lang (am First), breit (quer), dach, felder}, …], Maße in Feldern
    HS.ecken(h)           die vier Ecken in Feldern
    HS.besitz()           H x W int32: Hausnummer (ab 1) je Feld, benannte Gebäude negativ (-Nummer aus BENANNT), sonst 0

So wird gelegt: Jede Lage bekommt einen Wert aus gedeckter freier Masse, minus Überstand auf Wege, Hecken und schon gelegte Häuser, plus Firstlinie
der Vorlage unter der eigenen Firstlinie. Die beste Lage gewinnt, dann die nächste, bis keine mehr trägt. Was übrig bleibt, ist Hinterhof."""
import functools, json, math, pathlib, sys
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import karte as K

DATEI = K.DATEN / "haeuser.json"
W, H = K.W, K.H
SOLL = 731
BAU_ARTEN = ("attraktion", "hotel", "betrieb", "eingang", "service", "shop", "gastro", "wc", "kulisse")
BENANNT = tuple(k for k, o in K.orte().items() if (o["art"] in BAU_ARTEN and o["hoehe"]) or k == "schaltzentrale")


@functools.lru_cache(None)
def benannt_feld():
    out = np.zeros((H, W), np.int16); O = K.orte()
    for k in sorted(BENANNT, key=lambda k: -O[k]["flaeche"]):          # kleine zuletzt: Sie gewinnen, wo sich Umrisse überdecken
        for x, y in K.felder(O[k]["umriss"]): out[y, x] = BENANNT.index(k) + 1
    return out


@functools.lru_cache(None)
def _zeichen():
    return np.array([list(r) for r in K.spielraster()])


@functools.lru_cache(None)
def masse():
    m = (_zeichen() == "#") & (benannt_feld() == 0)
    m[0] = m[-1] = False; m[:, 0] = m[:, -1] = False                     # der Kartenrand ist fest, aber kein Haus
    return m


@functools.lru_cache(None)
def laden():
    return json.loads(DATEI.read_text(encoding="utf-8"))["haeuser"]


def ecken(h):
    w = math.radians(h["winkel"]); c, s = math.cos(w), math.sin(w); a, b = h["lang"] / 2, h["breit"] / 2; x, y = h["mitte"]
    return [(x + u * c - v * s, y + u * s + v * c) for u, v in ((-a, -b), (a, -b), (a, b), (-a, b))]


def _lege(liste, m):
    """Hausnummern auf Felder: ein Feld gehört dem Haus, dessen Mitte es (im Maß des Hauses) am nächsten liegt"""
    out = np.zeros((H, W), np.int32); nah = np.full((H, W), 1.0)
    for h in liste:
        e = ecken(h); x0, x1 = max(0, int(min(p[0] for p in e))), min(W, int(max(p[0] for p in e)) + 1); y0, y1 = max(0, int(min(p[1] for p in e))), min(H, int(max(p[1] for p in e)) + 1)
        Y, X = np.mgrid[y0:y1, x0:x1] + 0.5; w = math.radians(h["winkel"]); dx, dy = X - h["mitte"][0], Y - h["mitte"][1]
        d = np.maximum(np.abs(dx * math.cos(w) + dy * math.sin(w)) / (h["lang"] / 2), np.abs(-dx * math.sin(w) + dy * math.cos(w)) / (h["breit"] / 2))
        g = (d <= nah[y0:y1, x0:x1]) & m[y0:y1, x0:x1]
        nah[y0:y1, x0:x1][g] = d[g]; out[y0:y1, x0:x1][g] = h["nr"]
    return out


@functools.lru_cache(None)
def besitz():
    out = -benannt_feld().astype(np.int32)
    out[~np.isin(_zeichen(), ("#", "T", ".", "=", "D", "P"))] = 0         # ein benanntes Gebäude steht nie auf Wasser, Rasen oder Asphalt
    k = _lege(laden(), masse())
    return np.where(k > 0, k, out)


# ---------- messen: Lage der Häuser aus Raster und Draufsicht ----------
WINKEL = 24                                                              # Richtungen über 180 Grad
MASSE_L, MASSE_B = (6.5, 8.0, 9.5, 11.5), (6.0, 7.5, 9.0)          # Felder am First, quer
FEIN = 2                                                                 # Proben je Feld
ENDE = 0.30                                                              # Wert, unter dem keine Lage mehr trägt; vorher ist Schluss, wenn SOLL erreicht ist


def _linie(a, w, quer, lang):
    from scipy import ndimage as ndi
    n = 2 * (lang // 2) + 1; c, s = math.cos(w), math.sin(w); r = lang // 2 + abs(quer) + 1
    k = np.zeros((2 * r + 1, 2 * r + 1), np.float32)
    for t in range(-(lang // 2), lang // 2 + 1): k[r + int(round(t * s + quer * c)), r + int(round(t * c - quer * s))] += 1 / n
    from scipy.signal import oaconvolve
    return oaconvolve(a, k[::-1, ::-1], mode="same")


def _firste(bild):
    """Je Richtung: wie deutlich läuft hier eine helle Linie (First) über ein Dach? [WINKEL, H * FEIN, W * FEIN], 0 … 1"""
    from scipy import ndimage as ndi
    f = bild.shape[1] / W; hell = bild.astype(np.float32).mean(2); g = max(1, int(round(f / FEIN)))
    out = np.zeros((WINKEL, H * FEIN, W * FEIN), np.float32)
    iy, ix = (np.clip(((np.arange(n * FEIN) + 0.5) / FEIN * f).astype(int), 0, hell.shape[0] - 1) for n in (H, W))
    for i in range(WINKEL):
        w = math.pi * i / WINKEL
        r = _linie(hell, w, 0, 15) - np.maximum(_linie(hell, w, 6, 15), _linie(hell, w, -6, 15))
        out[i] = ndi.maximum_filter(np.clip(r / 45, 0, 1), g)[np.ix_(iy, ix)]
    Y, X = np.mgrid[0:H * FEIN, 0:W * FEIN]; nah = np.zeros((H * FEIN, W * FEIN), bool)          # Schienen sind auch helle Linien
    for b in K.bahnen():
        if b["in_halle"]: continue
        for x, y, _ in b["linie"]:
            j, i = int(y * FEIN), int(x * FEIN); nah[max(0, j - 4):j + 5, max(0, i - 4):i + 5] = True
    out[:, nah] = 0
    return out


def _kasten(w, a, b):
    r = int(math.hypot(a, b) / 2 * FEIN) + 2; Y, X = np.mgrid[-r:r + 1, -r:r + 1] / FEIN; c, s = math.cos(w), math.sin(w); u, v = X * c + Y * s, -X * s + Y * c
    return ((np.abs(u) <= a / 2) & (np.abs(v) <= b / 2)).astype(np.float32), ((np.abs(v) <= 0.3) & (np.abs(u) <= a / 2 - 0.5)).astype(np.float32)


def messen(datei):
    from PIL import Image
    from scipy import fft
    bild = np.asarray(Image.open(datei).convert("RGB")); fi = _firste(bild)
    m = masse(); ys, xs = np.nonzero(m); y0, y1, x0, x1 = ys.min() - 8, ys.max() + 9, xs.min() - 8, xs.max() + 9
    gross = lambda a: np.repeat(np.repeat(a[y0:y1, x0:x1], FEIN, 0), FEIN, 1)
    Z = _zeichen(); wert = np.where(gross(m), 1.0, np.where(gross((Z == "T") & (benannt_feld() == 0)), -0.30, -2.0)).astype(np.float32)
    fi = fi[:, y0 * FEIN:y1 * FEIN, x0 * FEIN:x1 * FEIN]; frei = gross(m).copy(); h, w = wert.shape; N = (fft.next_fast_len(h + 40), fft.next_fast_len(w + 40))
    lagen = [(i, a, b) for i in range(WINKEL) for a in MASSE_L for b in MASSE_B]; kern = []; ff = [fft.rfft2(fi[i], N, workers=4) for i in range(WINKEL)]
    def falte(F, k):
        r = k.shape[0] // 2; return fft.irfft2(F * fft.rfft2(k[::-1, ::-1], N, workers=4), N, workers=4)[r:r + h, r:r + w]
    first = {}; kern = {}
    for i, a, b in lagen:
        q, l = _kasten(math.pi * i / WINKEL, a, b); kern[i, a, b] = q
        if (i, a) not in first: first[i, a] = falte(ff[i], l / l.sum())
    out = []
    for runde in range(60):
        schwelle = max(ENDE, 1.45 - 0.06 * runde)
        F = fft.rfft2(np.where(frei, 1.0, np.where(gross(m), -0.40, wert)).astype(np.float32), N, workers=4)
        best = np.full((h, w), -9.0, np.float32); art = np.zeros((h, w), np.int32)
        for n, (i, a, b) in enumerate(lagen):
            q = kern[i, a, b]; s = falte(F, q) / q.sum() * (a * b / 63) ** 0.55 + 0.5 * first[i, a]
            g = s > best; best[g] = s[g]; art[g] = n
        neu = 0
        while True:
            j = int(np.argmax(best)); y, x = divmod(j, w)
            if best[y, x] < schwelle or len(out) >= SOLL: break
            i, a, b = lagen[art[y, x]]; q = kern[i, a, b] > 0; r = q.shape[0] // 2
            yy, xx = max(0, y - r), max(0, x - r); fr = frei[yy:y + r + 1, xx:x + r + 1]; fr[q[yy - y + r:yy - y + r + fr.shape[0], xx - x + r:xx - x + r + fr.shape[1]]] = False
            out.append(dict(mitte=[round((x + 0.5) / FEIN + x0, 2), round((y + 0.5) / FEIN + y0, 2)], winkel=round(180 * i / WINKEL, 1), lang=a, breit=b, wert=round(float(best[y, x]), 2)))
            best[max(0, y - 9 * FEIN):y + 9 * FEIN, max(0, x - 9 * FEIN):x + 9 * FEIN] = -9; neu += 1
        print(f"Runde {runde + 1}: Schwelle {schwelle:.2f}, {neu} neue, {len(out)} Häuser, frei {int(frei.sum()) / FEIN ** 2:.0f} Felder", flush=True)
        if (schwelle <= ENDE and not neu) or len(out) >= SOLL: break
    return out, bild


def _dach(h, zone, bild):
    """Dachart nach der mittleren Farbe der Vorlage auf der Dachfläche (ohne Blattgrün, dunkle Fugen und helle Linien): ziegel, patina, blech, schiefer · stroh, sandstein, stein · schnee, holz"""
    f = bild.shape[1] / W; w = math.radians(h["winkel"]); a, b = h["lang"] * 0.4, h["breit"] * 0.4
    u, v = np.meshgrid(np.linspace(-a, a, 40), np.linspace(-b, b, 40))
    px = np.clip(((h["mitte"][0] + u * math.cos(w) - v * math.sin(w)) * f).astype(int), 0, bild.shape[1] - 1); py = np.clip(((h["mitte"][1] + u * math.sin(w) + v * math.cos(w)) * f).astype(int), 0, bild.shape[0] - 1)
    c = bild[py, px].reshape(-1, 3).astype(np.float32); s = c.sum(1); laub = (c[:, 1] > c[:, 0] * 1.25) & (c[:, 1] > c[:, 2] * 1.35)
    c = c[~laub & (s > np.percentile(s, 35)) & (s < np.percentile(s, 90))]
    R, G, B = np.median(c, 0) if len(c) >= 60 else (90, 90, 90)
    if zone == "maschinen": return "ziegel" if R > 1.2 * G else "patina" if G > 1.06 * R and G > 1.04 * B else "blech"
    if zone == "hafen": return "ziegel" if R > 1.2 * G else "schiefer"
    if zone == "dschungel": return "stein" if R + G + B < 340 else "stroh" if R > 1.45 * B else "sandstein"
    return "holz" if R > 1.1 * B else "schnee"


def schreibe(datei):
    roh, bild = messen(datei); Z = K.zonenfeld(); m = masse()
    for i, h in enumerate(roh, 1): h["nr"] = i
    b = _lege(roh, m); n = np.bincount(b.ravel(), minlength=len(roh) + 1)
    roh = sorted((h for h in roh if n[h["nr"]] >= 12), key=lambda h: (h["mitte"][1], h["mitte"][0]))
    for i, h in enumerate(roh, 1): h["nr"] = i
    n = np.bincount(_lege(roh, m).ravel(), minlength=len(roh) + 1); hs = []
    for h in roh:
        x, y = (int(v) for v in h["mitte"]); z = Z[y][x] or next((Z[yy][xx] for r in range(1, 9) for yy in range(max(0, y - r), y + r + 1) for xx in range(max(0, x - r), x + r + 1) if Z[yy][xx]), "maschinen")
        hs.append(dict(nr=h["nr"], zone=z, mitte=h["mitte"], winkel=h["winkel"], lang=h["lang"], breit=h["breit"], dach=_dach(h, z, bild), felder=int(n[h["nr"]])))
    kopf = dict(lies_mich=["Kulissenbauten der Karte „park“ als einzelne Häuser: gedrehte Rechtecke in den Baumassen (#), die kein benanntes Gebäude sind. Geschrieben von tools/park/haeuser.py, nicht von Hand.",
                           "nr = Hausnummer (fest, STIL[\"haus\"] der Bereichsdateien spricht sie an), mitte in Feldern, winkel = Richtung des Firsts in Grad (0 = waagerecht, im Bild im Uhrzeigersinn),",
                           "lang = Felder am First, breit = Felder quer, dach = Dachart nach der Farbe der Draufsicht, felder = Felder der Baumasse, die dem Haus gehören."], soll=SOLL)
    DATEI.write_text(json.dumps({**kopf, "haeuser": hs}, ensure_ascii=False, separators=(",", ":")).replace('"haeuser":[', '"haeuser":[\n').replace('},{"nr"', '},\n{"nr"') + "\n", encoding="utf-8", newline="\n")
    laden.cache_clear(); besitz.cache_clear()


def pruefe():
    """Zahlen nennen; bricht ab, wenn die Datei nicht zum Raster passt"""
    from collections import Counter
    hs = laden(); m = masse(); b = _lege(hs, m); n = np.bincount(b.ravel(), minlength=len(hs) + 1)
    assert [h["nr"] for h in hs] == list(range(1, len(hs) + 1)) and all(n[h["nr"]] == h["felder"] >= 12 for h in hs), "haeuser.json passt nicht zum Raster"
    gr = sorted(h["lang"] * h["breit"] for h in hs)
    print(f"{len(hs)} Häuser (Soll {SOLL}, Abweichung {len(hs) - SOLL:+d}); Baumasse {int(m.sum())} Felder, davon unter Häusern {int((b > 0).sum())} ({(b > 0).sum() / m.sum():.1%}), Rest Hinterhof")
    print(f"Grundfläche: kleinstes {gr[0] * K.FELD_M ** 2:.0f} m², Mitte {gr[len(gr) // 2] * K.FELD_M ** 2:.0f} m², größtes {gr[-1] * K.FELD_M ** 2:.0f} m² (9 x 12 m = 108 m²)")
    print("je Bereich:", dict(Counter(h["zone"] for h in hs)), "· Dächer:", dict(Counter(h["dach"] for h in hs)), "· benannte Gebäude:", len(BENANNT))


def bild(ziel, x0=0, y0=0, x1=W - 1, y1=H - 1, z=4):
    from PIL import Image, ImageDraw
    R = _zeichen()[y0:y1 + 1, x0:x1 + 1]; B = benannt_feld()[y0:y1 + 1, x0:x1 + 1]
    a = np.zeros((*R.shape, 3), np.uint8)
    for c, f in {"#": (90, 60, 50), "W": (60, 130, 210), "T": (40, 95, 50), ",": (150, 200, 120), "_": (110, 110, 115), "=": (200, 150, 80), ".": (235, 222, 190), "D": (255, 0, 0), "P": (255, 0, 0)}.items(): a[R == c] = f
    a[(B > 0) & (R == "#")] = (150, 150, 160)
    im = Image.fromarray(a).resize((R.shape[1] * z, R.shape[0] * z), Image.NEAREST); d = ImageDraw.Draw(im)
    ton = {"ziegel": (190, 90, 60), "patina": (90, 160, 130), "schiefer": (90, 100, 120), "blech": (160, 168, 175), "stroh": (225, 175, 90), "stein": (130, 128, 116), "sandstein": (205, 190, 150), "schnee": (235, 242, 250), "holz": (190, 130, 80)}
    for h in laden():
        e = [((x - x0) * z, (y - y0) * z) for x, y in ecken(h)]
        if max(p[0] for p in e) < 0 or max(p[1] for p in e) < 0 or min(p[0] for p in e) > im.width or min(p[1] for p in e) > im.height: continue
        d.polygon(e, fill=ton[h["dach"]], outline=(20, 20, 20)); d.line([((e[0][0] + e[3][0]) / 2, (e[0][1] + e[3][1]) / 2), ((e[1][0] + e[2][0]) / 2, (e[1][1] + e[2][1]) / 2)], fill=(255, 235, 200), width=max(1, z // 5))
        if z >= 8: d.text(((h["mitte"][0] - x0) * z - 8, (h["mitte"][1] - y0) * z - 5), str(h["nr"]), fill=(0, 0, 0))
    im.save(ziel)


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["bild"]: bild(a[1], *(int(v) for v in a[2:]))
    else:
        if a[:1] == ["messen"]: schreibe(a[1])
        pruefe()
