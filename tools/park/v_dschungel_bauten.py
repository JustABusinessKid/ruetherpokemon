"""Dschungelabenteuer der Parkkarte: Dächer und Fassaden der Ruinen, Hütten und Stationen (gehört zu v_dschungel.py, Maler „dschungel“).
k_bau zeichnet die Körper; hier kommen drei Dachhäute und zwei Wände dazu, die nur gelten, wenn ein Haus sie verlangt:

    dach="pk_ruine"    Stufenbau nach dem eigenen Grundriss (Ringe wie in der Vorlage), Mitte je nach Startwert: Opferplatte, Schacht, Hof mit Säulen, Kapelle
    dach="pk_planke"   Schindeldach in Reihen mit hellem Firstbalken (Hütten der Vorlage)          dach="pk_stroh"   dickes Palmdach (Stationen)
    stil="pk_ruine"    Quader mit Relieffries, Halbsäulen, Portal      stil="pk_huette"   Bambuswand mit Pfosten, Sockel, leuchtenden Fenstern
                       Angabe zeichen="wc" | "info" | "kreuz" | "essen" | "kaffee" | "bahn" | "gondel": Holzschild mit Bildzeichen an der Tür
    haeuser()          Angaben je Kulissenhaus für STIL["haus"]
    schildchen(d, x, y, art)     ein Bildzeichen auf Holz, (x, y) = Mitte"""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import haeuser as HS, k_bau as KU, k_boden as KB
from k_grund import _l
import v_dschungel_fels as DF, v_dschungel_gruen as DG

N, TP, INK = KB.N, 32, (30, 24, 22)
SAND = np.array(_l("F0E2BC", "DAC99E", "BFAC82", "9E8B65", "766649", "504532", "332B22"), np.uint8)
GOLDSAND = np.array(_l("FBE3A6", "EACB84", "D2AE66", "B38E4C", "8C6B38", "644B29", "42311D"), np.uint8)
PLANKE = np.array(_l("F2C97C", "DDA957", "BE8940", "986930", "6F4A24", "4A301A", "2F1E13"), np.uint8)
STROH = np.array(_l("F6D48A", "DDB05E", "BF8E42", "9A6E31", "745025", "4E351B", "322113"), np.uint8)
MOOS = DF.MOOS
KU.T["pk_sand"], KU.T["pk_bambus"], KU.T["pk_lehm"] = _l("E9DAB2", "D0BE94", "B09D76", "87775A", "4F4433"), _l("D9AE66", "B98A48", "966B35", "6F4C27", "432C19"), _l("F0CB92", "DDB076", "C0915A", "97703F", "61472A")
KU.STILE["pk_ruine"] = dict(ton="pk_sand", art="quader", f=None, glut=0, gesims=None, dach={"pk_ruine": 1}, zeug={}, og=34)
KU.STILE["pk_huette"] = dict(ton="pk_bambus", art="stab", f=(11, 11, "recht"), glut=.72, gesims=None, dach={"pk_planke": 1}, zeug={}, og=26)
KU.STILE["pk_offen"] = dict(ton="pk_bambus", art="stab", f=None, glut=0, gesims=None, dach={"pk_planke": 1}, zeug={}, og=26)
KU.STILE["pk_lehmhaus"] = dict(ton="pk_lehm", art="putz", f=(9, 11, "recht"), glut=.6, gesims=None, dach={"pk_planke": 1}, zeug={}, og=26)


# ---------------------------------------------------------------- Dächer
def _farbe(L, t): return L[np.clip(np.rint(t), 0, len(L) - 1).astype(np.int64)]


def _ruine(rgb, m, U, V, hu, hv, w, seed, au, L=SAND):
    """Stufen parallel zum Grundriss, nach innen höher; Stirnseiten im Licht von links oben"""
    gl = ndi.gaussian_filter(au, 3); gy, gx = np.gradient(gl); g = np.hypot(gx, gy) + 1e-6; nx, ny = -gx / g, -gy / g; a = au[m]; nx, ny = nx[m], ny[m]; u, v = U[m], V[m]; tief = float(a.max()); T = min(34.0, max(15.0, tief / (3.4 + seed % 3))); art = (seed // 3) % 4
    r = np.floor(a / T); q = a - r * T; rmax = math.floor(tief / T); r = np.minimum(r, rmax); st = 4 + 9 * np.clip(ny, 0, 1) + 3 * np.clip(nx, 0, 1); st = np.where(r == 0, 0, st); fl = nx * .55 + ny * .45                  # −1 im Licht … 1 im Schatten
    cw, sw = math.cos(w), math.sin(w); quer = np.abs(nx * cw + ny * sw) > .7; lang = np.where(quer, v, u) + 4096 + r * 11; blk = np.floor(lang / 30); hb = N.hash2(blk.astype(np.int64), (r * 7 + quer * 3 + (ny > 0)).astype(np.int64), seed)
    X, Y = np.floor(u + 4096).astype(np.int64), np.floor(v + 4096).astype(np.int64); ro = N.fbm(X, Y, 42, seed % 91 + 3); ko = N.hash2(X // 2, Y // 2, 5) - .5
    t = 1.35 + (hb - .5) * 1.1 + (ro - .5) * 2.2 + ko * .5 - r * .12; wa = q < st; t = np.where(wa, 2.6 + fl * 1.5 + (hb - .5) * .8 + ko * .5, t); t = np.where(~wa & (q < st + 2), .2, t); t = np.where(~wa & (q > T - 6) & (r < rmax) & (fl > -.1), t + 1.3, t)       # Lichtkante vorn, Schatten unter der nächsten Stufe
    fu = lang % 30 < 1.5; t = np.where(fu, t + 1.5, t); t = np.where(q < 1, 4.5, t); t = np.where((hb < .05) & ~wa & (q > st + 4), t + 1.6, t)
    c = _farbe(L, t); mo = (N.fbm(X, Y, 30, seed % 53 + 60) > .60) & (N.hash2(X // 2, Y // 3, 9) < .85); c[mo] = MOOS[np.clip(np.rint(t[mo] + .2), 0, 4).astype(np.int64)]
    k = np.zeros(len(u), bool); inn = min(hu, hv) - T
    if art == 0 and tief > 40:                                                    # Opferplatte mit Sonnenscheibe
        R = np.hypot(u, v); sch = R < 21; c[sch] = _farbe(L, 1 + (np.floor(R / 5) % 2) * 1.6 + (R > 19) * 2)[sch]; s2 = (R > 9) & (R < 16) & (np.floor(np.arctan2(v, u) * 12 / 6.283) % 2 == 0); c[s2] = GOLDSAND[2]; c[R < 4] = GOLDSAND[0]
    elif art == 1 and tief > 40:                                                  # Schacht in die Tiefe mit Leiter
        d = np.maximum(np.abs(u) - 17, np.abs(v) - 14); c[d < 5] = _farbe(L, 1 + (u + v > 0) * 2.0)[d < 5]; k = d < 0; c[k] = (24, 19, 17); z = k & (v < -9); c[z] = L[5]; z = k & (np.abs(u - 5) < 6) & ((np.abs(np.abs(u - 5) - 5) < 1) | (Y % 5 == 0)); c[z] = PLANKE[3]
    elif art == 2 and tief > 44:                                                  # eingestürzter Hof mit Säulenstümpfen
        ho = a > T * 1.9; bo = 3.4 + (ro - .5) * 2.4 + ko; c[ho] = _farbe(DF.ERDE, bo - .8)[ho]; sc = ho & (a < T * 1.9 + 12) & (fl < .1); c[sc] = _farbe(DF.ERDE, bo + 1.6)[sc]; ra = (a > T * 1.9 - 3) & ~ho; c[ra] = L[0]
        su, sv = (u + 4096) % 40 - 20, (v + 4096) % 40 - 20; sd = np.hypot(su - 3, sv - 3); s = ho & (a > T * 1.9 + 12) & (sd < 10); c[s] = DF.ERDE[6]; sd = np.hypot(su, sv); s = ho & (a > T * 1.9 + 12) & (sd < 8.5); c[s] = _farbe(L, 1.2 + (su + sv) * .16 + (sd > 7) * 2)[s]; s &= sd < 4; c[s] = L[0]
        gr = ho & (N.fbm(X, Y, 20, 77) > .57); c[gr] = MOOS[np.clip(np.rint(1.5 + ko[gr] * 3), 0, 4).astype(np.int64)]
    elif tief > 40:                                                               # Kapelle: kleiner Aufbau mit eigener Front
        d = np.maximum(np.abs(u) - 26, np.abs(v) - 17); z = d < 0; c[z] = _farbe(L, .8 + (np.abs(v) > 12) + (np.abs(u) > 21) * .8)[z]; z = (d >= 0) & (d < 9) & (nx * 0 + (u * sw + v * cw) > 0); c[z] = _farbe(L, 3.2 + ko)[z]; c[(d >= -1) & (d < 0)] = L[5]
    rgb[m] = c


def _planke(rgb, m, U, V, hu, hv, w, seed, au):
    u, v = U[m], V[m]; a = np.abs(v); X, Y = np.floor(u + 4096).astype(np.int64), np.floor(a).astype(np.int64); vx, vy = -math.sin(w), math.cos(w); li = np.where(v >= 0, 1, -1) * (vx + vy) / 1.4142; H = 17                                     # li > 0: Hang nach rechts unten, dunkler
    fr = (N.hash2(X // 5, Y // 97 + 3, seed) * 5).astype(np.int64); z = Y + fr; r = z // H; q = z % H; hb = N.hash2((X + r * 13) // 11, r + (v >= 0) * 50, seed + 1)
    t = 1.7 + li * 1.0 + (hb - .5) * 1.5 + (N.fbm(X, Y, 50, seed % 37 + 8) - .5) * 1.4; t = np.where(q >= H - 3, t + 2.4, np.where(q == H - 4, t - 1.0, t)); t = np.where((X + r * 13) % 11 == 0, t + 1.0, t); t = np.where(N.hash2(X // 2, Y, 6) < .06, t + .8, t)
    c = _farbe(PLANKE, t); mo = (N.fbm(X, Y + (v >= 0) * 600, 36, seed % 41 + 30) > .635); c[mo] = MOOS[np.clip(np.rint(t[mo]), 0, 4).astype(np.int64)]
    f = a < 5; c[f] = np.array((250, 234, 196), np.uint8); c[f & (v > 2)] = (206, 176, 124); c[f & (X % 34 < 4)] = PLANKE[4]; c[(a >= 5) & (a < 6)] = PLANKE[5]; c[(a >= 6) & (a < 10) & (v > 0)] = PLANKE[4]
    e = hu - np.abs(u); o = e < 6; c[o] = PLANKE[1]; c[o & (e < 2)] = PLANKE[4]; c[(e >= 6) & (e < 7)] = PLANKE[5]; s = (hv - a < 4); c[s] = PLANKE[5]; rgb[m] = c


def _stroh(rgb, m, U, V, hu, hv, w, seed, au):
    u, v = U[m], V[m]; a = np.abs(v); X, Y = np.floor(u + 4096).astype(np.int64), np.floor(a).astype(np.int64); li = np.where(v >= 0, 1, -1) * (-math.sin(w) + math.cos(w)) / 1.4142; H = 30
    fr = (N.hash2(X // 3, 5, seed) * 9 + N.value(X, X * 0, 40, seed + 2) * 8).astype(np.int64); z = Y + fr; r = z // H; q = z % H; hb = N.hash2(X // 2, r * 3 + q // 9, seed + 1)
    t = 1.5 + li * .9 + (hb - .5) * 1.7 + (N.fbm(X, Y, 90, seed % 37 + 8) - .5) * 2.2 + q / H * .9; t = np.where(q >= H - 3, t + 1.8, np.where(q < 2, t - .9, t)); c = _farbe(STROH, t)
    mo = N.fbm(X, Y + (v >= 0) * 700, 52, seed % 41 + 31) + (N.hash2(X // 2, Y // 3, 8) - .5) * .12 > .60; c[mo] = MOOS[np.clip(np.rint(t[mo] + .2), 0, 4).astype(np.int64)]
    f = a < 13; k = (X % 26 + np.where(v > 0, a, -a)) % 26; c[f] = _farbe(STROH, 1.2 + (v > 0) * .9 + (N.hash2(X // 2, Y // 2, 7) - .5))[f]; c[f & ((k < 2) | ((26 - k + 2 * a) % 26 < 2))] = PLANKE[4]; c[(a >= 13) & (a < 15)] = STROH[5]; c[a < 2] = STROH[0]       # Firstwulst mit Schnürung
    e = hu - np.abs(u); o = e < 7; c[o] = _farbe(STROH, 1 + (N.hash2(X, Y // 3, 9) * 2))[o]; c[(e >= 7) & (e < 9)] = STROH[5]; rgb[m] = c


_dach_alt = KU.dach


def dach(rgb, m, U, V, hu, hv, art, w, seed, form=None, aussen=None):
    fn = {"pk_ruine": _ruine, "pk_planke": _planke, "pk_stroh": _stroh}.get(art)
    if fn is None: return _dach_alt(rgb, m, U, V, hu, hv, art, w, seed, form, aussen)
    if not m.any(): return
    au = KU._innenabstand(m) if aussen is None else aussen; U, V = np.broadcast_to(U, m.shape), np.broadcast_to(V, m.shape); fn(rgb, m, U, V, hu, hv, w, seed, au); rgb[m & (au <= 1.1)] = INK
    if art != "pk_ruine": rgb[m & (au > 1.1) & (au <= 2.4)] = PLANKE[0]


KU.dach = dach


# ---------------------------------------------------------------- Bildzeichen
def schildchen(d, x, y, art, r=10):
    d.rectangle([x - r + 2, y - r + 3, x + r + 2, y + r + 2], fill=(20, 16, 14)); d.rectangle([x - r, y - r, x + r, y + r], fill=(118, 78, 42), outline=INK); d.line([(x - r + 1, y - r + 1), (x + r - 1, y - r + 1)], fill=(186, 134, 78)); w = (250, 240, 210)
    if art == "wc":
        for q, rock in ((-5, 0), (4, 1)): d.ellipse([x + q - 1, y - 7, x + q + 2, y - 4], fill=w); d.polygon([(x + q, y - 3), (x + q + 1, y - 3), (x + q + (4 if rock else 2), y + 2), (x + q - (3 if rock else 1), y + 2)], fill=w); d.line([(x + q - 1, y + 2), (x + q - 1, y + 6)], fill=w); d.line([(x + q + 2, y + 2), (x + q + 2, y + 6)], fill=w)
        d.line([(x, y - 7), (x, y + 6)], fill=(70, 44, 24))
    elif art == "info": d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=(44, 104, 150), outline=w); d.rectangle([x - 1, y - 5, x + 1, y - 3], fill=w); d.rectangle([x - 1, y - 1, x + 1, y + 5], fill=w)
    elif art == "kreuz": d.rectangle([x - 8, y - 8, x + 8, y + 8], fill=(34, 132, 76)); d.rectangle([x - 2, y - 6, x + 2, y + 6], fill=(255, 255, 255)); d.rectangle([x - 6, y - 2, x + 6, y + 2], fill=(255, 255, 255))
    elif art == "essen": d.line([(x - 4, y - 7), (x - 4, y + 7)], fill=w, width=2); [d.line([(x - 6 + 2 * q, y - 7), (x - 6 + 2 * q, y - 3)], fill=w) for q in range(3)]; d.polygon([(x + 3, y - 7), (x + 6, y - 5), (x + 6, y + 1), (x + 3, y + 1)], fill=w); d.line([(x + 4, y), (x + 4, y + 7)], fill=w, width=2)
    elif art == "kaffee": d.rectangle([x - 6, y - 1, x + 3, y + 5], fill=w); d.arc([x + 1, y - 1, x + 8, y + 5], 270, 90, fill=w, width=2); d.line([(x - 3, y - 7), (x - 3, y - 3)], fill=w); d.line([(x, y - 6), (x, y - 3)], fill=w)
    elif art == "bahn": d.arc([x - 9, y - 4, x + 9, y + 12], 180, 360, fill=w, width=2); d.rectangle([x - 5, y - 7, x + 5, y - 3], fill=(208, 74, 50), outline=w)
    elif art == "gondel": d.line([(x - 8, y - 7), (x + 8, y - 4)], fill=w); d.line([(x, y - 5), (x, y - 1)], fill=w); d.rectangle([x - 5, y - 1, x + 5, y + 6], fill=(232, 178, 50), outline=w)


# ---------------------------------------------------------------- Fassaden
GLYPHE = ("01110 10001 10101 10001 01110", "00100 01110 11111 00100 01110", "11111 00001 11101 10001 11111", "10101 01010 10101 01010 10101", "00110 01100 11111 00110 01100", "01010 11111 01110 00100 01010", "11011 10001 00100 10001 11011", "00100 01010 10001 01010 00100")
GLYPHE = np.array([[[c == "1" for c in z] for z in g.split()] for g in GLYPHE])


def fries(a, y, x0, x1, L, seed, hell=0):
    """Relieffries: Band von 11 Pixel Höhe ab Zeile y mit abstrakten Zeichen (keine Schrift)"""
    H, W = a.shape[:2]; x1 = min(x1, W)
    if y + 11 > H or x1 - x0 < 10: return
    a[y:y + 11, x0:x1] = L[2 - hell]; a[y, x0:x1] = L[0]; a[y + 10, x0:x1] = L[4]
    for i, x in enumerate(range(x0 + 3, x1 - 7, 9)):
        g = GLYPHE[int(N.hash2(i, 1, seed) * len(GLYPHE))]; a[y + 3:y + 8, x:x + 5][g] = L[4]; q = np.zeros((6, 6), bool); q[1:, 1:] = g; q[:5, :5] &= ~g; z = a[y + 3:y + 9, x:x + 6]; z[q[:z.shape[0], :z.shape[1]]] = L[0]


def portal(d, x, y, b=22, h=30, L=SAND, glut=True):
    """Tempeltor: (x, y) = Mitte auf der Bodenlinie; nach oben schmaler, Sturz mit Sonnenscheibe"""
    t = lambda q: tuple(int(v) for v in L[q]); o = b * .78; d.polygon([(x - b / 2 - 5, y), (x - o / 2 - 4, y - h - 3), (x + o / 2 + 4, y - h - 3), (x + b / 2 + 5, y)], fill=t(1), outline=INK); d.polygon([(x - b / 2, y), (x - o / 2, y - h), (x + o / 2, y - h), (x + b / 2, y)], fill=(34, 24, 20))
    if glut: d.polygon([(x - b / 4, y), (x - o / 5, y - h * .62), (x + o / 5, y - h * .62), (x + b / 4, y)], fill=(150, 74, 26)); d.polygon([(x - b / 7, y), (x - o / 9, y - h * .4), (x + o / 9, y - h * .4), (x + b / 7, y)], fill=(244, 162, 60))
    d.rectangle([x - b / 2 - 7, y - h - 10, x + b / 2 + 7, y - h - 3], fill=t(0), outline=INK); d.line([(x - b / 2 - 6, y - h - 4), (x + b / 2 + 6, y - h - 4)], fill=t(3)); d.ellipse([x - 4, y - h - 11, x + 4, y - h - 3], fill=(236, 184, 70), outline=(120, 78, 30)); d.line([(x - b / 2 + 1, y - 1), (x + b / 2 - 1, y - 1)], fill=t(2))


def _offen(W, H, k, seed):
    """offene Hütte: Pfosten, dahinter der Gastraum mit Tresen, Regalen, Lampen und Hockern"""
    im = Image.new("RGB", (W, H), (52, 34, 24)); d = ImageDraw.Draw(im); B = KU.T["pk_bambus"]; fen = []; f = ((236, 170, 48), (206, 66, 48), (118, 164, 58), (250, 236, 200), (90, 150, 160))
    [d.line([(0, y), (W, y)], fill=(66 + y // 2, 44 + y // 3, 30)) for y in range(H)]; d.rectangle([0, H - 12, W, H], fill=(150, 108, 62)); [d.line([(x, H - 12), (x - 5, H)], fill=(110, 76, 42)) for x in range(0, W + 6, 11)]
    if W > 40:
        d.rectangle([6, 12, W - 6, 14], fill=B[3]); [d.rectangle([x, 7, x + 3, 12], fill=f[(x // 7 + seed) % 5]) for x in range(8, W - 8, 7)]; d.rectangle([4, H - 28, W - 4, H - 13], fill=B[2], outline=INK); d.rectangle([2, H - 31, W - 2, H - 27], fill=B[0], outline=INK); [d.line([(x, H - 26), (x, H - 14)], fill=B[3]) for x in range(8, W - 6, 6)]
        for x in range(14, W - 10, 15): d.ellipse([x - 5, H - 36, x + 5, H - 29], fill=f[(x // 15 + seed) % 5], outline=INK)
        for x in range(20, W - 14, 26): d.ellipse([x - 5, H - 13, x + 5, H - 7], fill=(196, 84, 56), outline=INK); d.line([(x, H - 7), (x, H - 2)], fill=B[4], width=2)
        for x in range(24, W - 16, 58): d.line([(x, 3), (x, 14)], fill=INK); d.polygon([(x - 6, 20), (x - 3, 13), (x + 3, 13), (x + 6, 20)], fill=(255, 204, 100), outline=(120, 66, 30)); d.point((x, 16), fill=(255, 250, 220)); fen.append((x, 17))
    for x in list(range(0, W, 64)) + [W - 6]: d.rectangle([x, 0, x + 6, H - 1], fill=B[1 if k < 2 else 2], outline=INK); d.line([(x + 1, 0), (x + 1, H - 2)], fill=B[0]); [d.line([(x, y), (x + 6, y)], fill=B[4]) for y in range(10, H, 14)]
    d.rectangle([0, 0, W, 3], fill=B[4]); return np.asarray(im), fen, fen


_fassade_alt = KU.fassade


def fassade(W, H, st, k, seed, tueren=(), schild=None):
    name = st.get("name", "")
    if not name.startswith("pk_"): return _fassade_alt(W, H, st, k, seed, tueren, schild)
    if name == "pk_offen": return _offen(W, H, k, seed)
    if name == "pk_ruine": f, fen, glut = _fassade_alt(W, H, st, k, seed, (), None)
    else: f, fen, glut = _fassade_alt(W, H, st, k, seed, tueren, None)
    a = f.copy()
    if name == "pk_ruine":
        L = np.clip(SAND.astype(np.float32) * (1.05, .98, .80)[k], 0, 255).astype(np.uint8); fries(a, 5, 0, W, L, seed); X, Y = np.meshgrid(np.arange(W), np.arange(H)); fu = Y >= H - 8; a[fu] = L[3]; a[H - 8] = L[1]; a[fu & (X % 24 == 0)] = L[5]
        port = [int(t) for t in tueren] or ([W // 2] if W > 84 and H > 34 and N.hash2(W, seed, 3) < .75 else []); im = Image.fromarray(a); d = ImageDraw.Draw(im)
        for x in range(26, W - 14, 46) if H > 36 else ():
            if any(abs(x + 4 - p) < 26 for p in port): continue
            d.rectangle([x, 18, x + 9, H - 9], fill=tuple(L[1])); d.line([(x + 1, 18), (x + 1, H - 9)], fill=tuple(L[0])); d.rectangle([x + 6, 18, x + 8, H - 9], fill=tuple(L[3])); d.rectangle([x - 2, 16, x + 11, 20], fill=tuple(L[0]), outline=tuple(L[4])); d.rectangle([x - 2, H - 12, x + 11, H - 9], fill=tuple(L[1]), outline=tuple(L[4])); d.line([(x - 1, 20), (x - 1, H - 13)], fill=tuple(L[5]))
        for p in port if H > 34 else (): portal(d, p, H - 1, 22, min(32, H - 22), L); fen.append((p, H - 14))
        a = np.asarray(im).copy(); r = N.hash2(X // 2, Y // 2, seed + 4) < .035; a[r] = L[4]; mo = (N.fbm(X + seed % 999, Y, 26, 61) > .585) & (Y > H * .35); a[mo] = MOOS[np.clip((N.hash2(X, Y // 2, 7) * 3 + 1).astype(np.int64), 0, 4)][mo]; DF.ranken(a, np.ones((H, W), bool), H, seed % 50, .16)
    else:
        im = Image.fromarray(a); d = ImageDraw.Draw(im); B = KU.T["pk_bambus"]; S = [tuple(int(v) for v in q) for q in DF.STEIN]
        d.rectangle([0, H - 7, W, H - 1], fill=S[3]); [d.rectangle([x, H - 7, x + 12, H - 2], fill=S[1 + (x // 14 + seed) % 3 + (k == 2)], outline=S[5]) for x in range(-(seed % 9), W, 14)]; d.line([(0, H - 8), (W, H - 8)], fill=B[4])
        for x in list(range(0, W, 52)) + [W - 5]: d.rectangle([x, 0, x + 4, H - 3], fill=B[2 if k < 2 else 3], outline=B[4]); d.line([(x + 1, 1), (x + 1, H - 4)], fill=B[0]); [d.line([(x, y), (x + 4, y)], fill=B[4]) for y in range(9, H - 4, 13)]
        d.rectangle([0, 0, W, 3], fill=B[4]); d.line([(0, 4), (W, 4)], fill=B[3])
        for x in range(30, W - 20, 104):                                          # Lampions unter der Traufe
            if any(abs(x - t) < 24 for t in tueren): continue
            d.line([(x, 3), (x, 8)], fill=INK); d.ellipse([x - 4, 8, x + 4, 16], fill=(255, 190, 90), outline=(130, 62, 30)); d.point((x - 1, 10), fill=(255, 246, 200)); fen.append((x, 12))
        z = st.get("zeichen")
        for t in tueren: KU.tuer(d, t, H - 1, st, 18, 26); d.polygon([(t - 17, H - 32), (t + 17, H - 32), (t + 21, H - 24), (t - 21, H - 24)], fill=(188, 70, 48), outline=INK); [d.polygon([(t - 17 + q, H - 31), (t - 11 + q, H - 31), (t - 12 + q * 1.2, H - 25), (t - 20 + q * 1.2, H - 25)], fill=(246, 230, 190)) for q in (6, 20)]
        for t in tueren:
            if z: schildchen(d, min(W - 13, t + 34) if t + 34 < W - 12 else max(13, t - 34), max(14, H - 26), z)
        a = np.asarray(im).copy(); DF.ranken(a, np.ones((H, W), bool), H, seed % 50, .07)
    return a, fen, glut


KU.fassade = fassade


# ---------------------------------------------------------------- Kulissenhäuser
@functools.lru_cache(None)
def _platz_haus():
    """Hausnummer -> Vieleck in Weltpixeln: Ruinen sind schiefe Vierecke, keine Rechtecke"""
    out = {}
    for h in HS.laden():
        if h["zone"] != "dschungel" or h["dach"] != "sandstein": continue
        E = HS.ecken(h); z = lambda k: DF._z(h["nr"], k, 7) - .5; mx, my = h["mitte"]; f = min(h["lang"], h["breit"]) * .22
        P = [((x + (z(2 * i)) * f + (x - mx) * .05) * TP, (y + (z(2 * i + 1)) * f + (y - my) * .05) * TP) for i, (x, y) in enumerate(E)]
        out[h["nr"]] = P
    return out


def haeuser():
    out = {}
    for h in HS.laden():
        if h["zone"] != "dschungel": continue
        s = int(DF._z(h["nr"], 1, 8) * 9973)
        if h["dach"] == "stein": out[h["nr"]] = dict(weg=True)
        elif h["dach"] == "sandstein": out[h["nr"]] = dict(polygon=_platz_haus()[h["nr"]], stil="pk_ruine", dach="pk_ruine", hoehe=40 + s % 26, form="flach", zeug=[], seed=s)
        else: out[h["nr"]] = dict(stil="pk_huette" if s % 3 else "pk_lehmhaus", dach="pk_planke", form="sattel", geschosse=1 + s % 2, hoehe=44 + s % 20, zeug=[], seed=s)
    return out


_zeug = KU.ZEUG
def _z_pflanze(art, R):
    def f(im, d, x, y, s):
        b = DG.bild(art, R + s % 6, s % 9); im.alpha_composite(DG.bild(art, R + s % 6, s % 9), (max(0, x - b.width // 2), max(0, y - b.height // 2)))
    return f


KU.ZEUG.update({"pk_farn": _z_pflanze("farn", 11), "pk_palme": _z_pflanze("palme", 24), "pk_busch": _z_pflanze("busch", 15), "pk_banane": _z_pflanze("banane", 18), "pk_bluete": _z_pflanze("bluete", 14)})
