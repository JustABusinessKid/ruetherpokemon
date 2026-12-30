"""Reich der Maschinen: Gassen und Hinterhöfe einrichten. Aus dem Raster gerechnet, einmal für die ganze Karte, darum an jedem Fenster gleich.
  dinge()       [(baustein, x, y, wahl)] in Feldern: Festes auf freie feste Felder (Grün, Hinterhof), Rohrbrücken und Lampenketten von Hauswand zu Hauswand quer über die Gassen
  lichter()     [(x, y, art, wahl)] dazu
  wuchs()       bool je Feld: hier darf etwas wachsen (Bewuchs „ma_hof“)
  frei()        bool je Feld: fest, kein Haus, kein Gebäude, kein Schacht, keine tiefe Schiene"""
import functools, math
import numpy as np
from scipy import ndimage as ndi
import karte as K, flaechen as F, haeuser as HS, k_bahn as KA, k_wald as KW, render as R
import v_maschinen_boden as VB

NR = F.BEREICHE.index("maschinen")
SPERREN = [(243, 384, 256, 390), (131, 360, 143, 372), (265, 311, 271, 325), (286, 369, 290, 378), (268, 381, 292, 391), (186, 333, 216, 371), (245, 300, 266, 317), (323, 281, 343, 299), (274, 222, 288, 236), (160, 253, 178, 271), VB.SCHACHT]          # Tore, Mini-Fabrik, Schaltzentrale, Schacht: von Hand

# Häuser am Schacht rücken zur Seite, in der Helix steht der Kohlehaufen
EIGEN = {633: dict(weg=True), 666: dict(weg=True), 678: dict(weg=True), 682: dict(weg=True), 697: dict(weg=True), 638: dict(mitte=(186.7, 339.75), breit=5.2), 661: dict(mitte=(186.6, 348.3), breit=5.0, winkel=90), 673: dict(mitte=(186.2, 354.6), breit=4.4), 681: dict(mitte=(187.4, 363.6)),
         680: dict(mitte=(170.2, 361.75)), 601: dict(mitte=(184.6, 327.6)), 610: dict(mitte=(173.4, 328.4)), 634: dict(mitte=(167.4, 338.75))}


@functools.lru_cache(None)
def koerper():
    """bool, vier Punkte je Feld in jeder Richtung (8 Pixel): unter einem Haus oder benannten Gebäude, mit den Maßen, die der Bereich zeichnet"""
    from PIL import Image, ImageDraw
    im = Image.new("1", (F.W * 4, F.H * 4), 0); d = ImageDraw.Draw(im)
    for h in HS.laden():
        o = EIGEN.get(h["nr"], {}) if h["zone"] == "maschinen" else {}
        if not o.get("weg"): h = {**h, **{k: v for k, v in o.items() if k in ("mitte", "lang", "breit", "winkel")}}; h["lang"] += .4; h["breit"] += .4; d.polygon([(x * 4, y * 4) for x, y in HS.ecken(h)], fill=1)
    for k in HS.BENANNT: d.polygon([(x * 4, y * 4) for x, y in K.orte()[k]["umriss"]], fill=1)
    return np.asarray(im)


@functools.lru_cache(None)
def frei():
    kl = F.feldklasse(); m = np.isin(kl, (F.GRUEN, F.HOF)) & ~F.begehbar() & (F.bereich_feld() == NR) & ~koerper().reshape(F.H, 4, F.W, 4).any((1, 3)); m[332:366, 174:185] = False; t = np.zeros(m.shape, bool)
    for b in ("bahn-dive", "bahn-mlc"):
        for x, y, h, *_ in KA.punkte(b)[::2]:
            if h < 5: t[int(y // 32), int(x // 32)] = True
    return m & ~ndi.binary_dilation(t, np.ones((3, 3), bool))


def _platz(x, y, halb):
    """passt ein Ding mit `halb` Feldern halber Breite, Fuß bei (x, y), neben die Häuser? Nach oben (Norden) darf es die Fassade verdecken"""
    k = koerper(); return not k[int((y - .55) * 4):int((y + .3) * 4) + 1, int((x - halb) * 4):int((x + halb) * 4) + 1].any()


SCHMAL = (("ma_pumpe", 2), ("ma_amboss", 2), ("ma_feuerschale", 3), ("ma_poller", 2), ("ma_saecke", 2))
KLEIN = (("ma_kisten", 5), ("ma_faesser", 5), ("ma_ventil", 5), ("ma_saecke", 2), ("ma_raeder", 3), ("ma_trommel", 2), ("ma_pflanzkessel", 5), ("ma_pumpe", 1), ("ma_amboss", 1), ("ma_feuerschale", 2))
MITTEL = (("ma_kohle", 4), ("ma_lore", 4), ("ma_werkbank", 2), ("ma_rohre", 3), ("ma_raeder", 2), ("ma_kisten", 2), ("ma_kessel", 3), ("ma_faesser", 2), ("ma_feuerschale", 1))
GROSS = (("ma_kohle_gross", 3), ("ma_tank", 5), ("ma_kessel", 3), ("ma_schmelzofen", 2), ("baum", 5), ("ma_lore", 2))


def _wahl(liste, z):
    s = sum(g for _, g in liste); z *= s
    for n, g in liste:
        z -= g
        if z < 0: return n
    return liste[-1][0]


@functools.lru_cache(None)
def dinge():
    fr = frei(); geh = F.begehbar(); d = ndi.distance_transform_cdt(np.pad(fr, 1), "chessboard")[1:-1, 1:-1]; weg = ndi.distance_transform_cdt(~geh, "chessboard"); out = []; belegt = []
    ys, xs = np.nonzero(fr); kand = sorted(zip(xs.tolist(), ys.tolist()), key=lambda p: (min(3, int(weg[p[1], p[0]])), -min(3, int(d[p[1], p[0]])), R._h("g", *p)))
    for x, y in kand:
        w, r = int(weg[y, x]), int(d[y, x])
        if any(a <= x < c and b <= y < e for a, b, c, e in SPERREN): continue
        gr = GROSS if r >= 3 else MITTEL if r == 2 or (fr[y, x - 1] and fr[y, x + 1]) else KLEIN; ab = {GROSS: 4.2, MITTEL: 3.0, KLEIN: 2.2}[gr] + (1.4 if w > 3 else 0)
        if any(abs(x - a) < max(ab, q) and abs(y - b) < max(ab, q) * .8 for a, b, q in belegt): continue
        if not _platz(x + .5, y + .8, .5): continue
        if gr is GROSS and not _platz(x + .5, y + .8, 1.5): gr = MITTEL
        if gr is MITTEL and not _platz(x + .5, y + .8, 1.15): gr = KLEIN
        if gr is KLEIN and not _platz(x + .5, y + .8, .8): gr = SCHMAL
        z = R._h("wahl", x, y); n = _wahl(gr, (z % 1000) / 1000); o = {}; s = z // 1000 % 97; belegt.append((x, y, ab))
        if n == "baum":
            if w > 2: out.append(("wald:baum.linde", x + .5, y + .7, dict(seed=s, R=24 + s % 12)))
            continue
        if n == "ma_kohle_gross": n, o = "ma_kohle", dict(R=44 + s % 16)
        elif n == "ma_kohle": o = dict(R=22 + s % 9)
        out.append(("bau:" + n, x + .5, y + (.8 if n != "ma_tank" else .6), dict(seed=s, **o)))
    return out + ueber() + flach() + kanten()


@functools.lru_cache(None)
def kanten():
    """an den Hauswänden der Gassen: kleine Dinge auf Feldecken (die Figuren gehen über Feldmitten, 22 Pixel breite Dinge berühren sie nicht) und hängende Schilder ohne Schrift (top)"""
    geh = F.begehbar(); kl = F.feldklasse(); b = HS.besitz(); zone = F.bereich_feld() == NR; stellen = np.array([(p[0], p[1]) for o in R.orte().values() for a, l in o["spots"].items() if a not in ("wegpunkt", "parkplatz") for p in l] + [(t["feld"][0] + .5, t["feld"][1] + .5) for t in K.tueren()]); out = []; da = []; ys, xs = np.nonzero(geh & (kl == F.PFLASTER) & zone)
    for x, y in sorted(zip(xs.tolist(), ys.tolist()), key=lambda p: R._h("k", *p)):
        q = [(x + dx, y + dy) for dx in (0, 1) for dy in (0, 1) if int(geh[y + dy - 1:y + dy + 1, x + dx - 1:x + dx + 1].sum()) in (2, 3)]
        if not q or any(a - 1 <= x <= c and u - 1 <= y <= e for a, u, c, e in SPERREN[3:]) or np.hypot(*(stellen - (x + .5, y + .5)).T).min() < 2.2: continue
        cx, cy = q[R._h("q", x, y) % len(q)]
        if any(abs(cx - a) < 3.6 and abs(cy - e) < 3.6 for a, e in da): continue
        da.append((cx, cy)); out.append(("bau:ma_eck", float(cx), cy + .2, dict(seed=R._h("e", cx, cy) % 80)))
    da = []
    for x, y in sorted(zip(xs.tolist(), ys.tolist()), key=lambda p: R._h("s", *p)):
        s = 1 if b[y, x - 1] > 0 else -1 if b[y, x + 1] > 0 else 0
        if not s or any(abs(x - a) < 7 and abs(y - e) < 7 for a, e in da) or np.hypot(*(stellen - (x + .5, y + .5)).T).min() < 2.6: continue
        da.append((x, y)); z = R._h("sz", x, y); out.append(("bau:ma_schild", x + (.05 if s > 0 else .95), y + .1, dict(seite=s, zeichen_=("zahnrad", "hammer", "krug", "flamme", "stern", "tasse")[z % 6], farbe=((38, 62, 92), (30, 78, 66), (120, 44, 30), (92, 58, 34))[z // 6 % 4], z=2)))
    return out


@functools.lru_cache(None)
def flach():
    """Kanaldeckel, Ölflecken und Risse auf dem Pflaster, weit gestreut"""
    kl = F.feldklasse(); m = (kl == F.PFLASTER) & F.begehbar() & (F.bereich_feld() == NR); m[333:371, 186:216] = False; m[300:317, 245:266] = False; kand = sorted(((x, y) for y, x in np.argwhere(m).tolist()), key=lambda p: R._h("f", *p)); out = []; da = []
    for x, y in kand:
        if any(abs(x - a) < 6 and abs(y - b) < 6 for a, b in da) or math.hypot(x - VB.DREH[0], y - VB.DREH[1]) < 6: continue
        da.append((x, y)); z = R._h("fl", x, y); out.append((("bau:ma_deckel", "bau:ma_oel", "boden:riss", "bau:ma_deckel", "bau:ma_oel")[z % 5], x + .5, y + .5, dict(seed=z // 5 % 9, z=-1)))
    return out


@functools.lru_cache(None)
def wuchs():
    """bool je Feld: hier darf etwas wachsen. Nicht um ein Ding herum (3 x 3, Großes 5 x 5), nicht näher als 3 Felder an einer Gasse, nicht im Schacht und nicht über tiefen Schienen"""
    m = ndi.distance_transform_cdt(~F.begehbar(), "chessboard") > 2; x0, y0, x1, y1 = (int(v) for v in (175, 333, 184, 363)); m[y0:y1, x0:x1] = False
    for n, x, y, o in dinge():
        if not n.startswith("wald") and "nach" not in o and "z" not in o and n != "bau:ma_eck": q = 2 if o.get("R", 0) > 40 or n[4:] in ("ma_tank", "ma_kessel", "ma_schmelzofen") else 1; m[int(y) - q - 1:int(y) + q + 1, int(x) - q:int(x) + q + 1] = False
    for b, tief in (("bahn-dive", 7), ("bahn-mlc", 5)):
        for x, y, h, *_ in KA.punkte(b)[::2]:
            if h < tief: m[int(y // 32) - 1:int(y // 32) + 2, int(x // 32) - 1:int(x // 32) + 2] = False
    kx, ky = 136.9, 366.4; Y, X = np.ogrid[0:F.H, 0:F.W]; m &= np.hypot(X + .5 - kx, Y + .5 - ky) > 6; return m


# „ma_hof“: Bewuchs der Fabrikhöfe, wächst nur, wo wuchs() es erlaubt. Eigener Name, damit KW.setze für alle anderen Bereiche bleibt, wie es ist
KW.ARTEN["ma_hof"] = dict(g=46, r=(0.44, 0.74), dichte=0.66, form="rund", leitern=(KW.HOF[0], KW._l("93BA68", "71A04F", "537B3B", "3A5930", "263D22"), KW.HOF[1]))
if not getattr(KW, "_ma_eingehaengt", False):
    KW._ma_eingehaengt = True; _setze = KW.setze
    def _gefiltert(base, top, maske, art, seed=0, ox=0, oy=0, *a, **o):
        if art == "ma_hof":
            h, w = maske.shape; m = np.zeros((h // 32 + 2, w // 32 + 2), bool); fx, fy = ox // 32, oy // 32; q = wuchs()[max(0, fy):fy + m.shape[0], max(0, fx):fx + m.shape[1]]; m[max(0, -fy):max(0, -fy) + q.shape[0], max(0, -fx):max(0, -fx) + q.shape[1]] = q; maske = maske & np.repeat(np.repeat(m, 32, 0), 32, 1)[oy - fy * 32:oy - fy * 32 + h, ox - fx * 32:ox - fx * 32 + w]
            if not maske.any(): return
        return _setze(base, top, maske, art, seed, ox, oy, *a, **o)
    KW.setze = _gefiltert


# ---------------------------------------------------------------- quer über die Gassen
@functools.lru_cache(None)
def _wand():
    b = HS.besitz(); return b != 0


def _strahl(x, y, dx, dy, weit=9.5):
    """von der Gassenmitte bis zur Hauswand: Entfernung in Feldern oder None"""
    w = _wand(); t = 1.0
    while t < weit:
        a, b = x + dx * t, y + dy * t
        if not (0 <= a < F.W and 0 <= b < F.H): return None
        if w[int(b), int(a)]: return t
        t += .25
    return None


def _tabu(x, y):
    if any(a - 2 <= x <= c + 2 and b - 2 <= y <= e + 2 for a, b, c, e in SPERREN): return True
    return math.hypot((x - VB.KESSEL[0]) / 17, (y - VB.KESSEL[1]) / 15) < 1 or (243 < x < 291 and 346 < y < 388) or F.bereich_feld()[int(y), int(x)] != NR


@functools.lru_cache(None)
def ueber():
    """abwechselnd Rohrbrücke und Lampenkette, alle 7 Felder"""
    out = []; gesetzt = []; j = 0; tr = np.vstack([KA.punkte(b)[:, :3] for b in ("bahn-dive", "bahn-mlc")])
    for w in K.wege():
        P = w["linie"]
        for (ax, ay), (bx, by) in zip(P, P[1:]):
            L = math.hypot(bx - ax, by - ay); ux, uy = (bx - ax) / L, (by - ay) / L; s = 2.2
            while s < L - 1:
                x, y = ax + ux * s, ay + uy * s; s += .6
                if _tabu(x, y) or any(math.hypot(x - a, y - b) < 6.4 for a, b in gesetzt): continue
                dreh = (R._h(w["kennung"], round(s)) % 7 - 3) * .07; c, q = math.cos(dreh), math.sin(dreh); nx, ny = -uy * c - ux * q, ux * c - uy * q; l, r = _strahl(x, y, nx, ny), _strahl(x, y, -nx, -ny)
                if l is None or r is None or l + r > 13.5 or l + r < 4: continue
                p, e = (x + nx * (l + .45), y + ny * (l + .45)), (x - nx * (r + .45), y - ny * (r + .45)); p, e = (p, e) if p[0] <= e[0] else (e, p)
                if np.abs(np.hypot(tr[:, 0] / 32 - x, tr[:, 1] / 32 - y)).min() < 3.4 and j % 2 == 0: continue
                if not K.tuerfrei(p, e, (1.4, .8)[j % 2]): continue
                gesetzt.append((x, y)); o = dict(nach=(round(e[0], 2), round(e[1], 2)), seed=j, z=2)
                if j % 2 == 0: out.append(("bau:ma_rohrbruecke", round(p[0], 2), round(p[1], 2), dict(**o, metall=("kupfer", "kupfer", "messing", "patina")[j // 2 % 4])))
                else: out.append(("bau:ma_lampenkette", round(p[0], 2), round(p[1], 2), o))
                j += 1
    return out


@functools.lru_cache(None)
def lichter():
    out = []
    for n, x, y, o in dinge():
        if n == "bau:ma_feuerschale": out.append((x, y - .55, "feuer", dict(farbe="orange", r=3.4, blink=700)))
        elif n == "bau:ma_schmelzofen": out += [(x, y - .3, "feuer", dict(farbe="orange", r=4.0, blink=1100)), (x, y - 2.9, "feuer", dict(farbe="orange", r=2.6, blink=1300))]
        elif n == "bau:ma_lampenkette": out.append((x, y, "kette", dict(nach=o["nach"], farbe="warm")))
        elif n == "bau:ma_rohrbruecke" and o["seed"] % 4 == 0: out.append(((x + o["nach"][0]) / 2, (y + o["nach"][1]) / 2, "laterne", dict(farbe="orange", r=2.2)))
    return out


if __name__ == "__main__":
    from collections import Counter
    d = dinge(); print(Counter(e[0] for e in d)); print(int((wuchs() & frei()).sum()), "Felder mit Bewuchs von", int(frei().sum())); geh = F.begehbar(); assert all("nach" in o or o.get("z") in (-1, 2) or n == "bau:ma_eck" or not geh[int(y), int(x)] for n, x, y, o in d), "etwas Festes steht auf einem begehbaren Feld"
