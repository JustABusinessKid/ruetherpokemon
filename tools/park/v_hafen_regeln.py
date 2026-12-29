"""Hafenstadt, Regeln: rechnet einmal für den ganzen Bereich aus dem Feldraster, wo etwas steht, hängt oder schwimmt. Alles in FELDERN, feste Startwerte.
    wandkram()   Dinge an der Hauswand (Fuß höchstens 0,3 Felder im Weg, Feldmitten bleiben frei), nie vor Türen, Plätzen und Ständen
    hofkram()    Schuppen, Boote, Wäsche, Beete, Bäume in den Hinterhöfen (nur feste Felder, Abstand zu Dächern)
    leinen()     [(p, q, art, seed)] quer über Gassen und Kanäle, von Wand zu Wand
    boote()      [(x, y, Grad, art, Länge, seed)] an den Kanalwänden, die Fahrrinne bleibt frei"""
import functools, math, zlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import karte as K, flaechen as F, haeuser as HS

X0, Y0, X1, Y1 = 100, 58, 262, 272                                                # Ausschnitt des Bereichs
Q = 4                                                                             # Zellen je Feld für die Höfe


EIGENE = [[(211.8, 218.2), (221.4, 216.4), (222.6, 222.4), (212.6, 224.4)]]         # Häuser, die v_hafen_bauten dazustellt (Bootshaus der Schmuggler)


def _h(*a): return zlib.crc32(repr(a).encode())


@functools.lru_cache(None)
def netz():
    s = np.s_[Y0:Y1, X0:X1]; kl = F.feldklasse()[s]; geh = F.begehbar()[s].copy(); b = HS.besitz()[s]; zone = F.bereich_feld()[s] == F.BEREICHE.index("hafen")
    return dict(kl=kl, geh=geh, haus=b != 0, nr=b, zone=zone, wasser=kl == F.WASSER, steg=kl == F.STEG)


@functools.lru_cache(None)
def tabu():
    """[(x, y, Radius)]: Türen und Stellen des Ortsverzeichnisses, vor denen nichts stehen darf"""
    import render as R
    out = [(t["feld"][0] + .5, t["feld"][1] + .5, 2.3) for t in K.tueren()] + [(x, y, 2.2) for x, y in K.staende()]
    for o in R.orte().values():
        for art, pts in o["spots"].items():
            if art in ("sitz", "theke", "verkauf", "schlange", "stand", "treff", "defibrillator", "tourniquet"): out += [(p[0], p[1], 1.5) for p in pts]
    return [p for p in out if X0 < p[0] < X1 and Y0 < p[1] < Y1]


def _frei(x, y): return all(math.hypot(x - a, y - b) >= r for a, b, r in tabu())


def _duenn(kand, abstand):
    out = []
    for c in kand:
        if all(math.hypot(c[0] - q[0], c[1] - q[1]) >= abstand for q in out[-400:]): out.append(c)
    return out


WAND = {"o": ("hf_faesser", "hf_kisten", "hf_saecke", "hf_anker", "hf_netzgestell", "hf_pumpe", "hf_holz", "hf_bank", "gruen:topf", "gruen:blumenkuebel", "hf_karren", "hf_galion", "hf_stockfisch", "hf_faesser", "hf_kisten"),
        "u": ("hf_faesser", "hf_kisten", "hf_saecke", "hf_moewen", "gruen:blumenkuebel", "hf_faesser"), "s": ("hf_faesser", "hf_kisten", "gruen:topf", "hf_faesser", "hf_schild", "gruen:topf")}
KLEIN = {"hf_faesser": (0, 1, 2), "hf_kisten": (2, 1, 4)}
ZEICHEN = ("hf_anker", "fisch", "krug", "schiff", "hf_kompass", "hf_rad", "hf_laterne", "hf_hummer")


def _topf(h): return dict(pflanze=("buchs", "geranie", "lavendel", "kraeuter", "farn", "buchs")[(h >> 4) % 6], groesse=("m", "g", "m")[(h >> 7) % 3], topf=("ton", "blau", "stein", "ton")[(h >> 9) % 4])          # nichts aus dem Süden


@functools.lru_cache(None)
def wandkram(abstand=2.7):
    z = netz(); geh, zone, w = z["geh"], z["zone"], z["wasser"]; pf = geh & zone & (z["kl"] == F.PFLASTER); kand = []; H, W = geh.shape
    for y, x in zip(*np.nonzero(pf)):
        if not (1 < x < W - 2 and 1 < y < H - 2): continue
        for s, dx, dy in (("o", 0, -1), ("u", 0, 1), ("l", -1, 0), ("r", 1, 0)):
            if geh[y + dy, x + dx] or w[y + dy, x + dx]: continue
            if ndi_n(geh, x - dy, y - dx) and ndi_n(geh, x + dy, y + dx): kand.append((x + X0 + {"o": .5, "u": .5, "l": .06, "r": .94}[s], y + Y0 + {"o": .16, "u": .98, "l": .62, "r": .62}[s], s))
    kand.sort(key=lambda c: ({"o": 0, "l": 1, "r": 1, "u": 2}[c[2]], _h("w", c[0], c[1]))); out = []
    for x, y, s in _duenn([c for c in kand if _frei(c[0], c[1])], abstand):
        h = _h("ding", x, y); l = WAND["s" if s in "lr" else s]; n = l[h % len(l)]; o = dict(seed=(h >> 8) % 60)
        if n in KLEIN and s != "o": o["seed"] = KLEIN[n][(h >> 6) % 3]
        if n == "hf_schild": o["zeichen"] = ZEICHEN[(h >> 5) % len(ZEICHEN)]
        if n == "gruen:topf": o.update(_topf(h))
        if n == "gruen:blumenkuebel": o["material"] = "holz"
        out.append((n if ":" in n else "bau:" + n, round(x, 3), round(y, 3), o))
    return out


def ndi_n(geh, x, y): return 0 <= x < geh.shape[1] and 0 <= y < geh.shape[0] and geh[y, x]


@functools.lru_cache(None)
def hoffrei():
    """Abstand in Feldern zum nächsten Dach, Weg oder Wasser je Viertelfeld (nur feste Felder im Bereich, sonst 0)"""
    z = netz(); m = np.repeat(np.repeat(z["zone"] & ~z["geh"] & ~z["wasser"], Q, 0), Q, 1); im = Image.new("1", (m.shape[1], m.shape[0]), 0); d = ImageDraw.Draw(im)
    for h in HS.laden():
        g = dict(h, lang=h["lang"] + .5, breit=h["breit"] + .5); d.polygon([((x - X0) * Q, (y - Y0) * Q) for x, y in HS.ecken(g)], fill=1)
    for u in EIGENE: d.polygon([((x - X0) * Q, (y - Y0) * Q) for x, y in u], fill=1)
    for k in HS.BENANNT: d.polygon([((x - X0) * Q, (y - Y0) * Q) for x, y in K.orte()[k]["umriss"]], fill=1)
    m &= ~np.asarray(im) & (ndi.distance_transform_edt(np.pad(m | (np.repeat(np.repeat(z["zone"], Q, 0), Q, 1)), 1))[1:-1, 1:-1] > 1.6 * Q); m &= ~_aussen(); return ndi.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1] / Q


def _aussen():
    """Streifen zwischen Hotel und Waldrand: dort bleibt es leer"""
    im = Image.new("1", ((X1 - X0) * Q, (Y1 - Y0) * Q), 0); l = ((105.9, 222), (105.9, 218.4), (114.6, 153.4), (145.9, 98.8), (197.3, 71)); ImageDraw.Draw(im).polygon([((x - X0) * Q, (y - Y0) * Q) for x, y in ((90, 222),) + l + ((197, 50), (90, 50))], fill=1); return np.asarray(im)


@functools.lru_cache(None)
def spritzen():
    """[(x, y, Seite)]: Wasserkanonen auf festem Boden am Rand des Rafting-Kanals, höchstens 1,4 Felder vom Wasser; Seite 0 zeigt nach rechts, 1 nach links"""
    d = hoffrei(); z = netz(); w = np.repeat(np.repeat(z["wasser"], Q, 0), Q, 1); ab, (iy, ix) = ndi.distance_transform_edt(~w, return_indices=True); H, W = d.shape; kand = []
    for y, x in zip(*np.nonzero((d >= .8) & (ab <= 1.7 * Q))):
        fx, fy = x / Q + X0, y / Q + Y0
        if 110 < fx < 156 and 216 < fy < 264: kand.append((fx, fy, int(ix[y, x] < x)))
    return _duenn(sorted(kand, key=lambda c: _h("spritze", c)), 8.5)


@functools.lru_cache(None)
def hofkram():
    d = hoffrei(); H, W = d.shape; out = []; belegt = [(x, y, 1.0) for x, y, _ in spritzen()]
    def setze(namen, r, ab, dy, n, ort=None):
        ys, xs = np.nonzero(d >= r); kand = sorted(((x / Q + X0, y / Q + Y0) for x, y in zip(xs.tolist(), ys.tolist())), key=lambda c: _h("hof", r, c)); da = 0
        for x, y in kand:
            if da >= n: break
            if ort and not (ort[0] < x < ort[2] and ort[1] < y < ort[3]): continue
            if any(math.hypot((x - a) * .9, y - b) < ab + c for a, b, c in belegt): continue
            h = _h("h", x, y); belegt.append((x, y, ab * .6)); nm = namen[h % len(namen)]; out.append((nm if ":" in nm else "bau:" + nm, round(x, 3), round(y + dy, 3), dict(seed=(h >> 8) % 60, **(_topf(h) if nm == "gruen:topf" else {})))); da += 1
    setze(("hf_floss",), 1.0, 3.0, .5, 4, (108, 216, 156, 264))
    setze(("hf_schuppen", "hf_schuppen", "hf_bock", "hf_waesche"), 1.15, 1.5, .75, 60)
    setze(("wald:baum.linde", "hf_beet", "hf_waesche", "hf_holz", "wald:baum.linde", "hf_netzgestell", "hf_stockfisch"), .85, 1.1, .5, 110)
    setze(("hf_faesser", "hf_kisten", "wald:busch", "hf_saecke", "wald:busch", "gruen:topf", "wald:busch", "hf_pumpe", "hf_holz"), .6, .85, .3, 260)
    setze(("wald:busch", "gruen:topf", "hf_tau", "wald:busch", "wald:busch", "hf_faesser"), .3, .7, .2, 260)
    return out


@functools.lru_cache(None)
def _maske_leinen():
    """Feldart fürs Spannen: 0 frei (Weg, Kanal), 1 Wand (Haus dahinter), 2 Hof; dazu Becken und Rafting gesperrt"""
    z = netz(); a = np.where(z["haus"] & ~z["geh"], 1, np.where(z["geh"] | z["wasser"], 0, 2)).astype(np.int8); return a


@functools.lru_cache(None)
def leinen(abstand=4.1):
    a = _maske_leinen(); z = netz(); H, W = a.shape; frei = a == 0; dist = ndi.distance_transform_edt(frei); out = []
    sperr = np.zeros(a.shape, bool); u = [(x - X0, y - Y0) for x, y in K.orte()["hafenbecken"]["umriss"]]; im = Image.new("1", (W, H), 0); ImageDraw.Draw(im).polygon(u, fill=1); sperr |= ndi.binary_dilation(np.asarray(im), iterations=4); sperr[214 - Y0:264 - Y0, 110 - X0:152 - X0] = True      # Becken mit Kai, Rafting
    for k in ("tor-hafen", "tor-dschungel"): r = K.orte()[k]["rect"]; sperr[r[1] - Y0 - 1:r[3] - Y0 + 2, r[0] - X0 - 1:r[2] - X0 + 2] = True
    kand = sorted(((x, y) for y, x in zip(*np.nonzero(frei & z["zone"] & ~sperr & (dist >= 1.6) & (dist <= 4.6)))), key=lambda c: (-round(dist[c[1], c[0]] - dist[max(0, c[1] - 1):c[1] + 2, max(0, c[0] - 1):c[0] + 2].max(), 1), _h("l", c)))
    for x, y in _duenn(kand, abstand):
        best = None
        for g in range(0, 180, 12):
            c, s = math.cos(math.radians(g)), math.sin(math.radians(g)); e = []
            for r in (1, -1):
                t = .0
                while t < 9 and 0 <= int(y + .5 + s * r * t) < H and 0 <= int(x + .5 + c * r * t) < W and a[int(y + .5 + s * r * t), int(x + .5 + c * r * t)] == 0: t += .25
                px, py = int(x + .5 + c * r * (t + .3)), int(y + .5 + s * r * (t + .3)); e.append((t, a[py, px] if 0 <= py < H and 0 <= px < W else 0))
            L = e[0][0] + e[1][0]
            if L < 3.2 or L > 10.5 or 0 in (e[0][1], e[1][1]) or not (e[0][1] == 1 or e[1][1] == 1): continue
            w = L + 1.6 * abs(s) + 1.5 * (2 in (e[0][1], e[1][1]))
            if best is None or w < best[0]: best = (w, c, s, e, L)
        if not best: continue
        _, c, s, e, L = best; p, q = (x + .5 - c * (e[1][0] + .25) + X0, y + .5 - s * (e[1][0] + .25) + Y0), (x + .5 + c * (e[0][0] + .25) + X0, y + .5 + s * (e[0][0] + .25) + Y0)
        hp, hq = _hoch(-s), _hoch(s)
        if p[0] > q[0]: p, q, hp, hq = q, p, hq, hp
        h = _h("leine", x, y); nass = z["wasser"][y, x]; art = (("waesche",) * 5 + ("laternen", "flaggen", "waesche"))[h % 8] if nass else ("flaggen", "takel", "laternen", "waesche", "netz", "wimpel", "laternen", "wimpel", "flaggen", "waesche", "takel", "netz")[h % 12]
        if art == "netz" and (L > 7.5 or abs(s) > .6): art = "laternen"
        l = ((round(p[0], 3), round(p[1] - hp, 3)), (round(q[0], 3), round(q[1] - hq, 3)))
        if K.tuerfrei(*l): out.append((*l, art, h % 97))
    return out


def _hoch(s): return .80 - .75 * s                                                  # Felder über dem Boden: oben an der Fassade (Wand im Norden), an der Dachkante (Haus im Süden)


def _wand(x, y, g, weit=7.5):
    """von (x, y) in Richtung g (Grad) bis zur ersten Hauswand: Stelle dahinter oder None"""
    a = _maske_leinen(); H, W = a.shape; c, s = math.cos(math.radians(g)), math.sin(math.radians(g)); t = .5
    while t < weit:
        px, py = int(x + c * t - X0), int(y + s * t - Y0)
        if not (0 <= px < W and 0 <= py < H) or a[py, px] == 2: return None
        if a[py, px] == 1: return round(x + c * (t + .25), 3), round(y + s * (t + .25) - _hoch(s), 3)
        t += .2


@functools.lru_cache(None)
def masten():
    """[(x, y, Höhe, [Enden der Leinen], seed)]: Spieren am Gassenrand auf Feldecken, Takelage zu den Häusern ringsum"""
    import render as R
    z = netz(); pf = z["geh"] & z["zone"] & (z["kl"] == F.PFLASTER); ecke = pf[:-1, :-1] & pf[1:, :-1] & pf[:-1, 1:] & pf[1:, 1:]; dist = ndi.distance_transform_edt(pf); lat = [(x, y) for r, _, x, y, _ in R.regeln() if r in ("laterne", "bank", "tisch", "muelleimer")]
    kand = sorted(((float(x + 1 + X0), float(y + 1 + Y0)) for y, x in zip(*np.nonzero(ecke & (dist[1:, 1:] >= 1.3) & (dist[1:, 1:] < 2.4)))), key=lambda c: _h("mast", c)); out = []
    ohne = [K.orte()[k]["rect"] for k in ("tor-hafen", "tor-dschungel", "hansaplatz")]
    for x, y in kand:
        if any(math.hypot(x - a, y - b) < 14 for a, b, *_ in out) or any(math.hypot(x - a, y - b) < 3 for a, b in lat) or not _frei(x, y) or any(r[0] - 3 < x < r[2] + 4 and r[1] - 3 < y < r[3] + 4 for r in ohne): continue
        ziel = []
        for g in sorted(range(0, 360, 15), key=lambda g: _h("strahl", x, y, g)):
            if any(min(abs(g - q), 360 - abs(g - q)) < 65 for q, _ in ziel) or 70 < g < 110: continue
            e = _wand(x, y, g)
            if e and K.tuerfrei((x, y - 4), e): ziel.append((g, e))
            if len(ziel) == 3: break
        if len(ziel) >= 2: out.append((x, y, 118 + _h("hoch", x, y) % 40, [e for _, e in ziel], _h("ms", x, y) % 60))
    return sorted(out, key=lambda e: e[1])


@functools.lru_cache(None)
def flaches():
    """Flaches auf dem Pflaster (begehbar): Netze zum Flicken, Gullydeckel, Pfützen, Laub, Moos"""
    z = netz(); geh = z["geh"] & z["zone"] & (z["kl"] == F.PFLASTER); dist = ndi.distance_transform_edt(geh); kand = sorted(((float(x + X0) + .5, float(y + Y0) + .5, float(dist[y, x])) for y, x in zip(*np.nonzero(geh & (dist >= 1.2)))), key=lambda c: _h("flach", c[0], c[1])); out = []; r = K.orte()["hansaplatz"]["rect"]
    for x, y, d in _duenn([c for c in kand if _frei(c[0], c[1]) and not (r[0] < c[0] < r[2] and r[1] < c[1] < r[3])], 4.6):
        h = _h("fl", x, y); n = ("boden:kanaldeckel_rund", "boden:fleck_nass", "boden:laub", "hafen:netz", "boden:moos", "boden:kanaldeckel_eckig", "boden:fleck_nass", "boden:gitter_h", "boden:laub", "hafen:netz")[h % 10]
        if n == "hafen:netz" and d < 2.4: n = "boden:laub"
        out.append((n, x, y, dict(z=-1, seed=h % 50, **(dict(laenge=84 + h % 30, breite=52, dreh=h % 160) if n == "hafen:netz" else {}))))
    return out


@functools.lru_cache(None)
def boote():
    z = netz(); w = z["wasser"] & z["zone"] & ~z["haus"]; w[176 - Y0:224 - Y0, 154 - X0:208 - X0] = False; w[214 - Y0:264 - Y0, 110 - X0:156 - X0] = False; dist = ndi.distance_transform_edt(w | z["steg"]); H, W = w.shape; out = []
    kand = sorted(((x, y) for y, x in zip(*np.nonzero(w & (dist >= 2.0)))), key=lambda c: (-dist[c[1], c[0]], _h("b", c)))
    for x, y in _duenn(kand, 6.2):
        ys, xs = np.nonzero(w[max(0, y - 4):y + 5, max(0, x - 4):x + 5]);
        if len(ys) < 25: continue
        xx, yy = xs - xs.mean(), ys - ys.mean(); w_ = .5 * math.atan2(2 * (xx * yy).sum(), (xx * xx).sum() - (yy * yy).sum()); h = _h("boot", x, y); s = 1 if h % 2 else -1
        if ndi.binary_dilation(z["steg"], iterations=2)[y, x]: continue
        n = (-math.sin(w_) * s, math.cos(w_) * s); t = 0
        while t < 5 and 0 <= int(y + .5 + n[1] * t) < H and 0 <= int(x + .5 + n[0] * t) < W and w[int(y + .5 + n[1] * t), int(x + .5 + n[0] * t)]: t += .1
        art, L = (("hf_kahn", 88), ("hf_schute", 144), ("hf_kahn", 100), ("hf_kahn", 80))[(h >> 4) % 4]; e = max(0, t - (1.05 if art == "hf_kahn" else 1.4)); out.append((round(x + .5 + n[0] * e + X0, 2), round(y + .5 + n[1] * e + Y0, 2), round(math.degrees(w_) + (180 if h % 3 else 0), 1), art, L, h % 60))
    return out


if __name__ == "__main__":                                                        # Selbstprüfung: python tools/park/v_hafen_regeln.py
    import render                                                                 # noqa: F401
    g = F.begehbar(); fest = [e for e in wandkram() if g[int(e[2]), int(e[1])]]
    nah = [e for e in fest if math.hypot(e[1] % 1 - .5, e[2] % 1 - .5) < .3]; assert not nah, nah[:3]
    assert not [e for e in hofkram() if g[int(e[2] - .1), int(e[1])]], "Hofkram auf einem Weg"
    for p, q, *_ in leinen(): assert math.dist(p, q) < 12
    for x, y, *_ in masten(): assert x % 1 == 0 and y % 1 == 0 and all(g[int(y) - a, int(x) - b] for a in (0, 1) for b in (0, 1)), (x, y)
    print(len(masten()), "Masten,", len(flaches()), "flach,", len(wandkram()), "an Wänden,", len(hofkram()), "in Höfen,", len(leinen()), "Leinen,", len(boote()), "Boote")
