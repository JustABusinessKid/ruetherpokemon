"""Polarwelt, Teil „Häuser“ (gehört zu v_polar.py): Holzhäuser unter Schnee, das Hotel Polarforschungsstation, die Klimaschleuse.

Holzhäuser zeichnet weiter k_bau; nachher() malt auf dem fertigen Haus Dach und Fassade neu: dicker Schnee mit durchscheinenden Schindelreihen, Traufe mit abgerutschtem Schnee,
Eiszapfen, Lichterkette unter der Traufe, Eckbretter, Schnee auf den Fensterbänken, verwehter Sockel, Kamin, Gaube, Luke. Angaben je Haus: e["polar"] = dict(rahmen, dach, lichter,
zeug=[(name, u, v)]). holz(farbe, …) gibt die Angaben für STIL["haus"] und GEBAEUDE. Der Haken: k_bau._bau ruft nachher(), wenn ein Eintrag „polar“ trägt; andere Bereiche berührt das nicht."""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import k_bau as KU, k_boden as KB, k_wald as KW, k_haeuser as KH, v_polar_eis as E, v_polar_ding as VD
from k_grund import _l

N, INK, SCHNEE, EIS, WARM, TP = KB.N, (30, 28, 36), E.SCHNEE, E.EIS, E.WARM, 32
FARBEN = dict(rot=_l("C8563F", "AC402F", "8E3126", "6B241D", "451713"), ocker=_l("E6BA6C", "D09F4E", "B1823A", "88622B", "5B411D"), natur=_l("CFA06B", "B28352", "926743", "6D4B2F", "46311F"),
              teer=_l("7E6652", "644E3E", "4E3C30", "392C24", "241C17"), blau=_l("86AEC8", "668FAC", "4E7490", "395873", "263A4E"), gruen=_l("86A892", "688C76", "50725E", "3B5746", "273A2F"), weiss=_l("FFFFFF", "F1F2EF", "DADDDB", "B4BABB", "80888C"))
SCHINDEL = _l("9A6E48", "7F5838", "65442B", "4B321F", "332215")
TORF = _l("9FA86A", "7F8A50", "626D3E", "48512E", "31381F")
METALL = _l("D3DADF", "B4BEC6", "929EA8", "6C7883", "49535D")
STATION = _l("EC6F50", "D2523A", "B03E2D", "882E22", "5A1D17")
PETROL = _l("5F93A3", "467886", "355F6C", "274852", "193037")


def holz(farbe="rot", rahmen="weiss", glut=.8, **polar):
    """Angaben für ein Holzhaus: dict für STIL["haus"][nr] oder GEBAEUDE[kennung]"""
    oben = {k: polar.pop(k) for k in ("geschosse", "hoehe", "winkel", "mitte", "lang", "breit", "tueren", "form", "schild") if k in polar}
    return dict(stil=dict(stil="blockhaus", ton=FARBEN[farbe], glut=glut, gesims=None, f=polar.pop("fenster", (10, 11, "recht"))), dach="schnee", zeug=False, polar=dict(rahmen=rahmen, **polar), **oben)


def _d(c, f): return tuple(int(v * f) for v in c)


# ---------------------------------------------------------------- Dachsachen: fn(d, x, y, seed), (x, y) = Fuß
def _kamin(d, x, y, s, w=9, h=24):
    d.polygon([(x + w, y - 3), (x + w + 14, y + 4), (x + w + 14, y + 10), (x - 2, y + 3)], fill=(150, 170, 196)); F = ((150, 142, 134), (120, 112, 106), (92, 86, 82)) if s % 2 else ((176, 92, 70), (142, 68, 52), (104, 48, 38))
    d.ellipse([x - w - 5, y - 6, x + w + 5, y + 6], fill=SCHINDEL[2]); d.rectangle([x - w, y - h, x + w, y], fill=F[1], outline=INK); d.rectangle([x - w + 1, y - h + 1, x - w + 4, y - 1], fill=F[0]); d.rectangle([x + w - 4, y - h + 1, x + w - 1, y - 1], fill=F[2])
    for j in range(y - h + 5, y, 5): d.line([(x - w + 1, j), (x + w - 1, j)], fill=F[2]); d.line([(x - w + 4 + (j // 5 % 2) * 6, j), (x - w + 4 + (j // 5 % 2) * 6, j + 4)], fill=F[2])
    d.rectangle([x - w - 2, y - h - 4, x + w + 2, y - h], fill=F[0], outline=INK); d.rectangle([x - w + 2, y - h - 8, x + w - 2, y - h - 3], fill=(40, 34, 36), outline=INK); d.rectangle([x - w - 2, y - h - 6, x - w + 3, y - h - 3], fill=(255, 255, 255)); d.rectangle([x + w - 2, y - h - 6, x + w + 2, y - h - 3], fill=(255, 255, 255))


def _luke(d, x, y, s):
    d.rectangle([x - 9, y - 14, x + 13, y + 4], fill=SCHNEE[4]); d.rectangle([x - 10, y - 15, x + 10, y + 1], fill=(92, 64, 44), outline=INK); d.rectangle([x - 7, y - 12, x + 7, y - 2], fill=WARM[1]); d.rectangle([x - 7, y - 12, x + 7, y - 9], fill=WARM[0]); d.line([(x, y - 12), (x, y - 2)], fill=(92, 64, 44)); d.line([(x - 9, y - 16), (x + 9, y - 16)], fill=(255, 255, 255), width=3)


def _gaube(d, x, y, s):
    d.polygon([(x + 12, y - 14), (x + 24, y - 4), (x + 22, y + 6), (x, y + 4)], fill=SCHNEE[4]); d.rectangle([x - 11, y - 14, x + 11, y], fill=FARBEN["rot" if s % 3 == 0 else "natur"][1], outline=INK); d.rectangle([x - 6, y - 12, x + 6, y - 2], fill=WARM[1], outline=(250, 250, 250)); d.line([(x, y - 11), (x, y - 3)], fill=(110, 80, 50)); d.line([(x - 5, y - 7), (x + 5, y - 7)], fill=(110, 80, 50))
    d.polygon([(x - 16, y - 12), (x, y - 27), (x + 16, y - 12), (x + 12, y - 11), (x, y - 21), (x - 12, y - 11)], fill=(255, 255, 255), outline=SCHNEE[5]); d.polygon([(x - 7, y - 14), (x, y - 20), (x + 7, y - 14)], fill=FARBEN["natur"][2])


def _ofenrohr(d, x, y, s): d.polygon([(x + 3, y - 2), (x + 15, y + 4), (x + 15, y + 7), (x, y + 2)], fill=SCHNEE[4]); d.ellipse([x - 7, y - 4, x + 7, y + 4], fill=SCHINDEL[2]); d.rectangle([x - 3, y - 22, x + 3, y], fill=METALL[2], outline=INK); d.line([(x - 1, y - 21), (x - 1, y - 1)], fill=METALL[0]); d.polygon([(x - 7, y - 22), (x, y - 29), (x + 7, y - 22)], fill=METALL[3], outline=INK)
def _fahne(d, x, y, s): d.line([(x, y), (x + 14, y + 7)], fill=SCHNEE[4], width=2); d.line([(x, y), (x, y - 30)], fill=INK, width=2); d.line([(x - 9, y - 20), (x + 9, y - 20)], fill=INK); d.polygon([(x - 11, y - 30), (x + 5, y - 32), (x + 12, y - 29), (x + 4, y - 27)], fill=(214, 172, 84), outline=INK)
def _antenne(d, x, y, s): d.line([(x, y), (x + 18, y + 9)], fill=SCHNEE[4], width=2); d.line([(x, y), (x, y - 38)], fill=METALL[3], width=2); [d.line([(x - w, y - h), (x + w, y - h)], fill=METALL[3]) for h, w in ((36, 5), (30, 7), (24, 9))]; d.ellipse([x + 2, y - 18, x + 16, y - 4], fill=METALL[0], outline=INK); d.line([(x + 9, y - 11), (x + 15, y - 17)], fill=INK)


def _reiter(d, x, y, s):
    f = FARBEN[("rot", "ocker", "weiss")[s % 3]]; d.polygon([(x + 14, y - 26), (x + 34, y - 10), (x + 32, y + 4), (x + 4, y + 6)], fill=SCHNEE[4]); d.polygon([(x - 14, y - 20), (x + 14, y - 20), (x + 14, y + 2), (x, y + 6), (x - 14, y + 2)], fill=f[1], outline=INK); d.polygon([(x, y - 18), (x + 13, y - 18), (x + 13, y + 1), (x, y + 5)], fill=f[2]); [d.rectangle([q, y - 15, q + 5, y - 5], fill=WARM[1], outline=(248, 248, 244)) for q in (x - 10, x + 4)]
    d.polygon([(x - 19, y - 18), (x, y - 44), (x + 19, y - 18), (x, y - 12)], fill=(255, 255, 255), outline=INK); d.polygon([(x, y - 43), (x + 18, y - 18), (x, y - 12)], fill=SCHNEE[3]); d.line([(x, y - 44), (x, y - 58)], fill=INK, width=2); d.polygon([(x + 1, y - 57), (x + 12, y - 54), (x + 1, y - 50)], fill=(206, 58, 48), outline=INK)


def _polarglas(d, x, y, s):
    """Dachfenster der Lounge: durch das Glas sieht man das Nordlicht"""
    a, b, w, h = x - 34, y - 28, 68, 30; d.rectangle([a + 5, b + 6, a + w + 6, b + h + 6], fill=SCHNEE[4]); d.rectangle([a, b, a + w, b + h], fill=METALL[1], outline=INK); d.rectangle([a + 3, b + 3, a + w - 3, b + h - 3], fill=(20, 34, 62))
    for i in range(a + 4, a + w - 3):
        q = b + h / 2 + 6 * math.sin((i - a) * .13 + s); f = E.POL[(i - a) // 16 % 5]; d.line([(i, q - 6), (i, q + 5)], fill=_d(f, .55)); d.line([(i, q - 2), (i, q + 3)], fill=f)
    [d.line([(i, b + 3), (i, b + h - 3)], fill=METALL[2]) for i in range(a + 13, a + w - 4, 14)]; d.line([(a + 6, b + 5), (a + 6, b + 14)], fill=(214, 244, 250)); d.line([(a, b - 1), (a + w, b - 1)], fill=(255, 255, 255), width=4)


ZEUG = dict(polarglas=_polarglas, reiter=_reiter, kamin=_kamin, luke=_luke, gaube=_gaube, ofenrohr=_ofenrohr, fahne=_fahne, antenne=_antenne)


def lage(e):
    """wie in k_bau._bau: (Mitte, halbe Länge, halbe Breite, Winkel, Fassadenhöhe) eines Eintrags in Weltpixeln"""
    st = KU.stil(e.get("stil")); H = int(e["hoehe"]) if e.get("hoehe") else KU.AT + KU.EG + (int(e.get("geschosse", 2)) - 1) * st.get("og", KU.OG)
    if "polygon" not in e: _, m, hu, hv, w, H = KU._rechteck(e, H); return m, hu, hv, w, H
    f = e["polygon"]; m, hu, hv, w = KU._lage(f); ys = [p[1] for p in f]; H = int(min(H, (max(ys) - min(ys)) * .45))
    if e.get("winkel") is not None and abs(math.cos(math.radians(e["winkel"]) - w)) < 0.71: hu, hv, w = hv, hu, (w + math.pi / 2) % math.pi
    return (m[0], m[1] - H / 2), hu, hv, w, H


def dachzeug(e):
    """[(name, Welt-x, Welt-y)] der Dachsachen eines Hauses"""
    p = e["polar"]; m, hu, hv, w, H = lage(e); s = int(e.get("seed", 0)); r = N.rnd(s * 91 + 3); z = p.get("zeug")
    if z is None:
        k = (-1, 1)[s % 2]; z = [(("kamin", "kamin", "ofenrohr")[s % 3], k * (.55 + .12 * r.random()), (-.38, .34)[s // 7 % 2])]; art = ("gaube", "luke")[s // 5 % 2]
        z += [(art, -k * .5 + (.02 if hu < 120 else 0), .52), (art, k * .06, .52)] if s // 2 % 2 else [(art, -k * .28, .5)]
        if hu > 118: z.append((("luke", "antenne", "fahne", "ofenrohr")[s // 11 % 4], -k * .72, -.42))
        if s % 4 == 1 and hu > 100: z.append(("reiter", k * .3, 0))
        if hu > 150: z.append((("luke", "gaube")[s // 13 % 2], k * .2, -.5))
    c, q = math.cos(w), math.sin(w); return [(n, m[0] + u * hu * c - v * hv * q, m[1] + u * hu * q + v * hv * c) for n, u, v in z]


def nachher(r, e):
    rec, x0, y0 = r; p = e["polar"]; roof, mask, H = rec["roof"], rec["mask"], rec["H"]; bh, bw = mask.shape; seed = int(e.get("seed", 0)); (mx, my), hu, hv, w, _ = lage(e); a = np.asarray(rec["spr"]).copy(); rgb = a[..., :3]
    X, Y = E.netz(x0, y0, bw, bh); dx, dy = X + .5 - mx, Y + .5 - my; c, s = math.cos(w), math.sin(w); U, V = dx * c + dy * s, dy * c - dx * s; hv_ = max(20.0, float(np.abs(V[roof]).max())); hu_ = max(20.0, float(np.abs(U[roof]).max())); innen = KU._innenabstand(roof)
    # Dach: heller Hang nach links oben, blauer Hang nach rechts unten
    licht = lambda x, y: -(x + y) / 1.4142
    u, v = U[roof], V[roof]; av = np.abs(v); l = np.where(v >= 0, licht(-s, c), -licht(-s, c)); ui, vi = (np.floor(u) + 8192).astype(np.int64), (np.floor(av) + np.where(v >= 0, 0, 4096)).astype(np.int64); f = N.fbm(ui, vi, 58, seed + 3); i = np.where(l > .3, 0, np.where(l > -.3, 1, 2)) + (f > .64) - ((f < .33) & (l <= .3)); chk = (ui + vi) % 2 == 0
    i += ((f > .60) & (f <= .64) & chk); wo = vi + (N.value(ui, vi * 0 + 5, 60, seed + 4) * 5).astype(np.int64); reihe = (wo % 15 == 0) & (N.hash2(ui // 23, wo // 15, seed + 5) < .62); i += reihe * 1; i -= ((wo % 15 == 1) & (N.hash2(ui // 23, wo // 15, seed + 5) < .4) & (i > 0)) * 1                # Schindelreihen drücken sich durch
    col = E.leiter(SCHNEE, np.clip(i, 0, 4)); art = {"torf": TORF}.get(p.get("dach"), SCHINDEL); trauf = 6 + 8 * N.value(ui, vi * 0 + 9, 24, seed + 6) + 3 * N.hash2(ui // 3, vi * 0, seed + 7); q = hv_ - av; b = q < trauf
    schl = (f < p.get("frei", .27)) & (av > hv_ * .30); b |= schl                                                                                                    # hier ist der Schnee abgerutscht
    k = np.clip(1 + (l <= .3) + (l <= -.3) + (N.hash2(ui // 7, vi // 7, seed + 8) < .3) - (N.hash2(ui // 7, vi // 7, seed + 9) < .2) + (vi % 7 == 0) + (ui % 7 == 0), 0, 4); col[b] = E.leiter(art, k)[b]
    m2 = np.zeros((bh, bw), bool); m2[roof] = b; schnee = roof & ~m2; kante = schnee & ndi.binary_dilation(m2, iterations=2); k1 = schnee & ndi.binary_dilation(m2); col[k1[roof]] = SCHNEE[4]; col[(kante & ~k1)[roof]] = SCHNEE[0]
    fi = av < 2.4; col[fi] = SCHNEE[0]; col[(v >= 2.4) & (v < 4.2)] = SCHNEE[3]
    R = FARBEN[p["rahmen"]] if isinstance(p["rahmen"], str) else p["rahmen"]; g = hu_ - np.abs(u); col[g < 5.5] = R[1 if s * 1 >= 0 else 2]; col[g < 2.2] = R[3]; col[(g >= 5.5) & (g < 7)] = SCHNEE[4]                          # Ortgangbretter
    rgb[roof] = col; r1 = roof & (innen <= 1.1); rgb[r1] = INK
    # Fassade
    wall = mask & ~roof; db, dt = KH._laeufe(mask); tw = H - db; hx = N.hash2(X, 0 * Y, seed + 11)
    d3 = wall & (tw < 6) & (tw >= 3); rgb[d3] = (rgb[d3] * .72).astype(np.uint8)
    alle = e["polygon"] if "polygon" in e else [(px, py + H) for px, py in KU._rechteck(e, int(e["hoehe"]) if e.get("hoehe") else KU.AT + KU.EG + (int(e.get("geschosse", 2)) - 1) * KU.OG)[0]]
    for px, py in alle: q = wall & (np.abs(X - px) < 2.6) & (np.abs(Y + H / 2 - py) < H); rgb[q] = R[2]; q &= (np.abs(X - px) < 1.4); rgb[q] = R[1]
    im = Image.fromarray(a); d = ImageDraw.Draw(im); fw, fh = KU.stil(e["stil"])["f"][:2] if KU.stil(e["stil"])["f"] else (0, 0)
    for fx, fy in rec["info"]["fenster"]:
        x, y = fx + KU.RL, fy + KU.RO; lad = R[1] if seed % 2 else FARBEN["gruen" if seed % 3 else "blau"][2]
        for sx in (x - fw // 2 - 4, x + fw // 2 + 2): d.rectangle([sx, y - fh // 2, sx + 1, y + fh // 2], fill=lad)
        d.line([(x - fw // 2 - 2, y + fh // 2 + 1), (x + fw // 2 + 2, y + fh // 2 + 1)], fill=(255, 255, 255), width=2)
    a = np.asarray(im).copy(); a[~mask] = np.asarray(rec["spr"])[~mask]; rgb = a[..., :3]
    zap = wall & (tw >= 1) & (tw < 2 + hx * hx * 13) & (X % 2 == 0) & (hx > .25); rgb[zap] = EIS[0]; rgb[zap & (tw > 5)] = EIS[2]
    if p.get("lichter", seed % 3 != 0): bi = wall & (tw >= 8) & (tw < 11) & (X % 12 < 3); rgb[bi] = WARM[1]; rgb[bi & (tw == 9) & (X % 12 == 1)] = WARM[0]; ho = wall & (tw == 7); rgb[ho] = (60, 48, 44); gl = wall & (tw >= 11) & (tw < 14) & (X % 12 < 4) & ((X + Y) % 2 == 0); rgb[gl] = (rgb[gl] * .5 + np.array(WARM[2]) * .5).astype(np.uint8)
    tuer = np.zeros(bw, bool)
    for tx, ty in rec["info"]["tueren"]: tuer[max(0, tx + KU.RL - 14):tx + KU.RL + 15] = True
    dr = 2 + 6 * N.value(X, 0 * Y, 30, seed + 12); sn = wall & (db <= dr) & ~tuer[None, :]; rgb[sn] = SCHNEE[1]; rgb[sn & (db <= 1)] = SCHNEE[3]; rgb[wall & (db > dr) & (db <= dr + 1) & ~tuer[None, :]] = SCHNEE[3]
    im = Image.fromarray(a); d = ImageDraw.Draw(im)
    for n, zx, zy in sorted(dachzeug(e), key=lambda z: z[2]):
        ix, iy = int(zx - x0), int(zy - y0)
        if n == "polarglas": iy += 12                                            # sitzt mittig auf dem Hang
        if 14 < ix < bw - 14 and 14 < iy < bh and roof[min(bh - 1, iy), ix] and innen[min(bh - 1, iy), ix] > 9: ZEUG[n](d, ix, iy, seed)
    if p.get("drachen"):                                                            # Drachenköpfe an den Firstenden
        for k in (-1, 1): _drache(d, int(mx - x0 + k * (hu_ - 4) * c), int(my - y0 + k * (hu_ - 4) * s), k if abs(c) > .3 else 1)
    a = np.asarray(im).copy(); rand = mask & ~ndi.binary_erosion(mask); a[rand, :3] = INK
    return {**rec, "spr": Image.fromarray(a)}, x0, y0


def _drache(d, x, y, k):
    P = [(0, 4), (3, -6), (9, -13), (16, -14), (22, -10), (17, -9), (20, -6), (13, -6), (8, 0), (6, 7)]; d.polygon([(x + k * a, y + b) for a, b in P], fill=(150, 96, 52), outline=INK); d.line([(x + k * 5, y - 7), (x + k * 11, y - 12)], fill=(210, 156, 96)); d.point((x + k * 14, y - 11), fill=(240, 200, 90)); d.line([(x + k * 8, y - 14), (x + k * 6, y - 19)], fill=INK, width=2)


if not hasattr(KU._bau, "polar"):
    _alt = KU._bau
    def _bau(e, sperre):
        r = _alt(e, sperre); return nachher(r, e) if e.get("polar") and r[0]["spr"] is not None else r
    _bau.polar = True; KU._bau = _bau


# ---------------------------------------------------------------- Hotel Polarforschungsstation: zwölf Module auf Stelzen, keine Fenster nach außen
MODULE = (("lueft", "quer", "laengs", "lueft"), ("quer", "glas", "lueft", "glas"), ("laengs", "lueft", "glas", "quer"))
MODFARBE = (("petrol", "petrol", "rot", "petrol"), ("rot", "rot", "rot", "weiss"), ("rot", "petrol", "rot", "rot"))


def _wand_modul(W, H, F, seed):
    """Fassade eines Moduls: Stahlpaneele, weißer Streifen, Klappen, Rohre, Lampen, kein Fenster; unten Stelzen und Schneewehe"""
    a = np.zeros((H, W, 4), np.uint8); X, Y = np.meshgrid(np.arange(W), np.arange(H)); i = 1 + (N.hash2(X // 44, 0 * Y, seed) < .3) + (Y > H * .55) * 1; i[(X % 44 == 0)] = 4; i[X % 44 == 1] = 0; i[(X % 6 == 3) & (Y > 8)] += 1; i[N.fbm(X, Y * 3, 30, seed + 1) > .68] += 1; a[..., :3] = E.leiter(F, np.clip(i, 0, 4)); a[..., 3] = 255
    st = H - 13; b = (Y > 9) & (Y < 17); a[b, :3] = np.array((240, 242, 242)); a[b & (Y == 16), :3] = (176, 184, 190); a[(Y > 9) & (Y < 17) & (X % 44 == 0), :3] = (170, 176, 182); nf = (X % 44 == 6) & (Y % 9 == 4); a[nf, :3] = F[4]
    im = Image.fromarray(a); d = ImageDraw.Draw(im); r = N.rnd(seed * 17 + 1)
    d.rectangle([0, st, W, H], fill=(34, 44, 60)); d.line([(0, st), (W, st)], fill=F[4], width=2)
    for x in range(20, W - 8, 44): d.rectangle([x - 4, st, x + 4, H - 1], fill=METALL[2], outline=INK); d.line([(x - 2, st), (x - 2, H - 2)], fill=METALL[0]); d.line([(x + 6, st + 2), (x + 32, H - 2)], fill=METALL[4], width=2)
    x = 12 + int(18 * r.random())
    while x < W - 40:                                                             # Anbauten: Klappe, Lüftungsgitter, Schaltkasten, Leiter, Kabelrolle
        t = int(r.integers(0, 5))
        if t == 0: d.rounded_rectangle([x, 20, x + 22, st - 4], 5, fill=METALL[1], outline=INK); d.ellipse([x + 7, 26, x + 15, 34], fill=METALL[3], outline=INK); d.line([(x + 3, 23), (x + 3, st - 8)], fill=METALL[0]); w = 22
        elif t == 1: d.rectangle([x, 22, x + 30, 40], fill=(50, 56, 66), outline=INK); [d.line([(x + 2, y), (x + 28, y)], fill=METALL[1]) for y in range(25, 40, 4)]; w = 30
        elif t == 2: d.rectangle([x, 21, x + 13, 38], fill=(236, 190, 60), outline=INK); d.polygon([(x + 7, 23), (x + 3, 30), (x + 7, 30), (x + 5, 36), (x + 11, 28), (x + 7, 28)], fill=INK); d.line([(x + 6, 38), (x + 6, st)], fill=INK, width=2); w = 14
        elif t == 3: [d.line([(x + q, 2), (x + q, H - 2)], fill=METALL[0], width=2) for q in (0, 10)]; [d.line([(x, y), (x + 10, y)], fill=METALL[1]) for y in range(5, H - 2, 5)]; w = 12
        else: d.ellipse([x, 22, x + 18, 40], fill=(214, 120, 48), outline=INK); d.ellipse([x + 5, 27, x + 13, 35], fill=(120, 60, 30), outline=INK); w = 18
        x += w + 16 + int(38 * r.random())
    for x in range(30, W - 10, 88): d.rectangle([x - 3, 1, x + 3, 5], fill=WARM[1], outline=INK); d.polygon([(x - 3, 6), (x + 3, 6), (x + 8, 9), (x - 8, 9)], fill=(255, 226, 160))
    a = np.asarray(im).copy(); y = H - 1 - (3 + 8 * N.value(X, 0 * Y, 40, seed + 5)); m = Y > y; a[m, :3] = SCHNEE[1]; a[m & (Y < y + 1.5), :3] = SCHNEE[0]; a[(Y == H - 1), :3] = SCHNEE[4]; h = N.hash2(X, 0 * Y, seed + 6); z = (X % 2 == 0) & (Y < h * h * 11); a[z, :3] = EIS[0]; a[z & (Y > 5), :3] = EIS[2]
    return a


def _luefter(d, x, y, R):
    d.ellipse([x - R + 12, y - R + 8, x + R + 18, y + R + 12], fill=(62, 72, 88)); d.ellipse([x - R - 8, y - R - 8, x + R + 8, y + R + 8], fill=METALL[3], outline=INK); d.arc([x - R - 6, y - R - 6, x + R + 6, y + R + 6], 150, 310, fill=METALL[0], width=4); d.ellipse([x - R, y - R, x + R, y + R], fill=(30, 40, 56), outline=INK)
    for i in range(12):
        w = 2 * math.pi * i / 12; P = [(x + R * .20 * math.cos(w), y + R * .20 * math.sin(w)), (x + R * .93 * math.cos(w - .05), y + R * .93 * math.sin(w - .05)), (x + R * .93 * math.cos(w + .30), y + R * .93 * math.sin(w + .30)), (x + R * .24 * math.cos(w + .42), y + R * .24 * math.sin(w + .42))]; l = -(math.cos(w + .15) + math.sin(w + .15)) / 1.41
        d.polygon(P, fill=((248, 251, 253), (222, 230, 237), (190, 203, 215))[0 if l > .3 else 1 if l > -.4 else 2], outline=(96, 112, 132)); d.line([P[1], P[2]], fill=(255, 255, 255))
    for q in (.45, .72): d.ellipse([x - R * q, y - R * q, x + R * q, y + R * q], outline=(84, 98, 116))
    d.ellipse([x - R * .24, y - R * .24, x + R * .24, y + R * .24], fill=(216, 90, 62), outline=INK); d.ellipse([x - R * .15, y - R * .17, x + R * .06, y + R * .04], fill=(244, 140, 104))
    for i in range(8): w = math.pi * i / 4 + .2; d.ellipse([x + (R + 4) * math.cos(w) - 2, y + (R + 4) * math.sin(w) - 2, x + (R + 4) * math.cos(w) + 2, y + (R + 4) * math.sin(w) + 2], fill=INK)


def _dach_modul(W, H, art, seed):
    """Dach eines Moduls, W x H: Schnee mit First (quer, laengs), Lüfterdeck (lueft), Glasdecke über den Premiumkabinen (glas)"""
    X, Y = np.meshgrid(np.arange(W), np.arange(H)); f = N.fbm(X, Y, 60, seed); h1 = N.hash2(X // 2, Y // 2, seed + 1); r = N.rnd(seed * 13 + 5); chk = (X + Y) % 2 == 0
    if art == "lueft":
        i = 1 + (N.hash2(X // 58, Y // 58, seed + 2) < .4) + (f > .66); i[(X % 58 == 0) | (Y % 58 == 0)] = 3; i[(X % 58 == 1) | (Y % 58 == 1)] = 0; a = E.leiter(_l("AEB9C3", "98A4AF", "85919D", "66727E", "4A545F"), i); a[(X % 58 == 5) & (Y % 58 == 5)] = (60, 70, 80)
        rr = np.hypot(X - W / 2, Y - H / 2); s = (np.maximum(np.abs(X - W / 2) / W, np.abs(Y - H / 2) / H) + (f - .5) * .5 > .46); a[s] = SCHNEE[1]; a[s & (f < .42)] = SCHNEE[2]; s2 = ndi.binary_dilation(s, iterations=2) & ~s; a[s2] = SCHNEE[4]; nass = (rr < H * .40) & ~s; a[nass] = (a[nass] * .86).astype(np.uint8)
    else:
        t, n, q = (Y, H, X) if art != "laengs" else (X, W, Y); hell = t < n * .46; i = np.where(hell, 0, 2) + (f > .64) + ((f > .6) & (f <= .64) & chk) - ((f < .34) & ~hell); wo = t + (N.value(q, 0 * q, 70, seed + 3) * 4).astype(np.int64); re = (wo % 24 == 0) & (N.hash2(q // 40, wo // 24, seed + 4) < .78); i += re * (1 + hell); a = E.leiter(SCHNEE, np.clip(i, 0, 5)); m = np.abs(t - n * .46) < 2.5; a[m] = SCHNEE[0]; a[(t >= n * .46 + 2.5) & (t < n * .46 + 5)] = SCHNEE[4]
        b = f < .24; a[b] = E.leiter(METALL, 2 + (q % 24 == 0) * 2 + ~hell * 1)[b]; k = ndi.binary_dilation(b, iterations=2) & ~b; a[k] = SCHNEE[3]
    im = Image.fromarray(a); d = ImageDraw.Draw(im)
    if art == "lueft":
        _luefter(d, W // 2, H // 2 - 2, int(min(W, H) * .355))
        for x, y, w, h in ((16, 16, 44, 26), (W - 58, H - 46, 40, 26)): d.rectangle([x + 6, y + 6, x + w + 8, y + h + 7], fill=(62, 72, 88)); d.rectangle([x, y, x + w, y + h], fill=(226, 230, 232), outline=INK); d.rectangle([x, y + h - 7, x + w, y + h], fill=(168, 176, 182), outline=INK); d.ellipse([x + 4, y + 3, x + 18, y + 17], fill=(110, 120, 130), outline=INK); [d.line([(x + 23, y + 4 + 4 * j), (x + w - 4, y + 4 + 4 * j)], fill=(140, 148, 156)) for j in range(3)]; d.line([(x, y - 1), (x + w, y - 1)], fill=(255, 255, 255), width=3)
        y = H - 22; d.line([(70, y + 4), (W - 80, y + 4)], fill=(62, 72, 88), width=6); [d.line([(20, y - z), (W - 66, y - z)], fill=c, width=w) for z, c, w in ((0, INK, 9), (0, (196, 118, 74), 7), (2, (240, 176, 128), 2))]; [d.rectangle([x, y - 6, x + 5, y + 5], fill=(122, 66, 40), outline=INK) for x in range(28, W - 70, 62)]
    elif art == "glas":                                                           # drei Tonnen aus Glas, innen läuft Polarlicht
        n = 3; w = (W - 60) // n
        for j in range(n):
            x0, y0, x1, y1 = 30 + j * w + 7, 30, 30 + (j + 1) * w - 7, H - 34; d.rounded_rectangle([x0 + 7, y0 + 7, x1 + 10, y1 + 8], 16, fill=(140, 160, 188)); d.rounded_rectangle([x0 - 4, y0 - 4, x1 + 4, y1 + 4], 18, fill=METALL[1], outline=INK); d.rounded_rectangle([x0, y0, x1, y1], 14, fill=(20, 34, 62), outline=INK)
            m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).rounded_rectangle([x0 + 1, y0 + 1, x1 - 1, y1 - 1], 13, fill=255); m = np.asarray(m) > 0; b = np.asarray(im).copy(); ph = seed * .7 + j * 1.9; z = np.sin(Y * .034 + ph) * .30 + np.sin(Y * .081 + ph * 2) * .12; g = (X - (x0 + x1) / 2) / (x1 - x0) * 2 - z; s = np.exp(-(g * 2.6) ** 2) + .55 * np.exp(-((g - .62) * 3.4) ** 2); s = np.floor((s + (h1 - .5) * .10) * 5) / 5; fa = np.clip((Y / H * 3.2 + ph * .4) % 4, 0, 3.99); P = np.array(E.POL, float); k = fa.astype(int); cc = P[k] * (1 - (fa - k))[..., None] + P[k + 1] * (fa - k)[..., None]; b[m] = np.clip(np.array((18, 32, 60)) + cc * np.clip(s, 0, 1)[..., None] * .92, 0, 255).astype(np.uint8)[m]; im = Image.fromarray(b); d = ImageDraw.Draw(im)
            for y in range(y0 + 24, y1 - 4, 26): d.line([(x0 + 1, y), (x1 - 1, y)], fill=METALL[2]); d.line([(x0 + 1, y + 1), (x1 - 1, y + 1)], fill=(24, 34, 52))
            d.line([((x0 + x1) // 2, y0), ((x0 + x1) // 2, y1)], fill=METALL[1]); d.line([(x0 + 7, y0 + 8), (x0 + 7, y1 - 12)], fill=(214, 244, 250), width=2); d.line([(x0 + 11, y0 + 10), (x0 + 11, y0 + 40)], fill=(170, 220, 236)); d.chord([x0 - 4, y0 - 9, x1 + 4, y0 + 7], 180, 360, fill=(255, 255, 255))
    else:
        for j, nm in enumerate((("luke", "ofenrohr"), ("ofenrohr", "luke", "antenne"), ("luke", "ofenrohr"), ("luke", "antenne"))[seed % 4]): ZEUG[nm](d, int(W * (.24 + .27 * j + .06 * r.random())), int(H * (.36 if (j + seed) % 2 else .80)), seed + j)
        d.line([(10, H - 18), (W - 10, H - 18)], fill=METALL[2], width=2); [d.line([(x, H - 22), (x, H - 14)], fill=METALL[3], width=2) for x in range(18, W - 10, 28)]
    return np.asarray(im)


@functools.lru_cache(None)
def hotel():
    """-> (RGBA, Welt-x, Welt-y): alle zwölf Module in einem Bild"""
    x0, y0, x1, y1 = 13150, 6996, 14564, 8070; im = Image.new("RGBA", (x1 - x0, y1 - y0), (0, 0, 0, 0)); u = [(411.2 * TP, 220.5 * TP), (454.1 * TP, 218.8 * TP), (455.0 * TP, 252.0 * TP), (411.2 * TP, 252.0 * TP)]
    f = lambda s, t: [(u[0][k] * (1 - s) + u[1][k] * s) * (1 - t) + (u[3][k] * (1 - s) + u[2][k] * s) * t for k in (0, 1)]; d = ImageDraw.Draw(im); d.polygon([(x - x0, y - y0) for x, y in u], fill=(150, 172, 200)); G = []
    for r in range(3):
        for c in range(4): a, b = f((c + .02) / 4, (r + .5) / 3), f((c + .98) / 4, (r + .5) / 3); t, v = f((c + .5) / 4, r / 3), f((c + .5) / 4, (r + 1) / 3); G.append((r, c, int(a[0]) - x0 + 6, int(t[1]) - y0 + 5, int(b[0]) - x0 - 5, int(v[1]) - y0 - (5 if r < 2 else 1)))
    a = np.asarray(im).copy(); X, Y = E.netz(x0, y0, *im.size); m = a[..., 3] > 0; fl = N.fbm(X, Y, 40, 61); a[m, :3] = E.leiter(SCHNEE, 2 + (fl > .55) + (fl > .66))[m]; im = Image.fromarray(a); d = ImageDraw.Draw(im)
    for r, c, ax, ay, bx, by in G:                                                # Verbindungsröhren zwischen den Modulen
        my, mx = (ay + by) // 2 - 30, (ax + bx) // 2
        if c < 3: d.rectangle([bx - 6, my - 24, bx + 26, my + 24], fill=METALL[2], outline=INK); d.rectangle([bx - 6, my - 24, bx + 26, my - 14], fill=(255, 255, 255)); d.line([(bx - 6, my + 16), (bx + 26, my + 16)], fill=METALL[4], width=3)
        if r < 2: d.rectangle([mx - 26, by - 8, mx + 26, by + 26], fill=METALL[2], outline=INK); d.rectangle([mx - 22, by - 8, mx - 14, by + 26], fill=(255, 255, 255))
    for r, c, ax, ay, bx, by in G:
        W, H = bx - ax, by - ay; hw = 66; F = {"rot": STATION, "petrol": PETROL, "weiss": _l("FFFFFF", "EEF1F2", "D2D9DD", "A2ADB5", "68747E")}[MODFARBE[r][c]]; seed = r * 4 + c + 3; art = MODULE[r][c]; stk = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        stk.paste(Image.fromarray(_wand_modul(W, hw, F, seed)), (0, H - hw)); dh = H - hw; stk.paste(Image.fromarray(np.dstack([_dach_modul(W, dh, art, seed), np.full((dh, W), 255, np.uint8)])), (0, 0)); e = ImageDraw.Draw(stk)
        for q, k in ((0, INK), (1, F[0]), (2, F[1]), (3, F[1]), (4, F[2]), (5, F[3])): e.rectangle([q, q, W - 1 - q, dh - 1 - q], outline=k)
        e.line([(6, 6), (W - 7, 6)], fill=(255, 255, 255), width=3); e.line([(0, dh), (W, dh)], fill=INK); e.line([(0, dh + 1), (W, dh + 1)], fill=F[4]); e.line([(0, H - hw), (0, H)], fill=INK); e.line([(W - 1, H - hw), (W - 1, H)], fill=INK)
        s = 20; ma = Image.new("L", (W, H), 0); ImageDraw.Draw(ma).polygon([(s, 0), (W - s, 0), (W - 1, s), (W - 1, H - 1), (0, H - 1), (0, s)], fill=255); sch = Image.new("L", im.size, 0); sch.paste(ma, (ax + 12, ay + 8)); b = np.asarray(im).copy(); q = (np.asarray(sch) > 0) & (b[..., 3] > 0); b[q, :3] = (b[q, :3] * .7 + np.array((64, 96, 142)) * .3).astype(np.uint8); im = Image.fromarray(b)
        im.paste(stk, (ax, ay), ma); e = ImageDraw.Draw(im); [e.line(l, fill=F[1], width=5) or e.line(l, fill=INK, width=1) for l in ([(ax, ay + s), (ax + s, ay)], [(bx - s, ay), (bx - 1, ay + s)])]
    d = ImageDraw.Draw(im); r, c, ax, ay, bx, by = G[2]; x, y = bx - 74, ay + 78                                        # Radarkuppel und Schüssel auf dem Dach, Funkmast an der Ecke
    d.ellipse([x - 30, y - 20, x + 52, y + 40], fill=(150, 170, 198)); d.ellipse([x - 36, y - 40, x + 36, y + 30], fill=(244, 248, 250), outline=INK); d.chord([x - 32, y - 36, x + 18, y + 14], 130, 320, fill=(255, 255, 255)); [d.arc([x - 36 + k, y - 40, x + 36 - k, y + 30], 0, 360, fill=(176, 190, 204)) for k in (16, 28)]; [d.arc([x - 36, y - 40 + k, x + 36, y + 30 - k], 0, 360, fill=(176, 190, 204)) for k in (14, 26)]; d.arc([x - 36, y - 40, x + 36, y + 30], 0, 360, fill=INK); d.chord([x - 32, y - 2, x + 34, y + 28], 0, 110, fill=(206, 216, 226))
    for j, k in ((4, (.78, .30)), (11, (.80, .28)), (8, (.30, .64))):
        r, c, ax, ay, bx, by = G[j]; x, y = int(ax + (bx - ax) * k[0]), int(ay + (by - ay) * k[1]); d.ellipse([x - 14, y - 6, x + 30, y + 16], fill=(150, 170, 198)); d.line([(x, y + 6), (x, y - 14)], fill=METALL[4], width=5); d.ellipse([x - 24, y - 40, x + 22, y - 4], fill=METALL[1], outline=INK); d.ellipse([x - 20, y - 38, x + 14, y - 10], fill=METALL[0], outline=METALL[2]); d.line([(x - 2, y - 24), (x + 16, y - 40)], fill=INK, width=2); d.ellipse([x + 13, y - 44, x + 20, y - 37], fill=(216, 60, 48), outline=INK)
    a = np.asarray(im).copy(); m = a[..., 3] > 0; ra = m & ~ndi.binary_erosion(m); a[ra, :3] = INK; return Image.fromarray(a), x0, y0


# ---------------------------------------------------------------- Klimaschleuse: 30 m Gang von warm zu kühl, von hell zu dunkel
@functools.lru_cache(None)
def schleuse():
    """-> (base, top, Welt-x, Welt-y, Lampen [(x, y, Farbe)] in Feldern): Seitentrakte in base, Rippen und getöntes Glas in top; der Weg darunter bleibt frei"""
    import flaechen as F, karte as K
    u = [np.array(p) * TP for p in K.orte()["tor-eis"]["umriss"]]; x0, y0 = int(min(p[0] for p in u)) - 24, int(min(p[1] for p in u)) - 24; w, h = int(max(p[0] for p in u)) + 40 - x0, int(max(p[1] for p in u)) + 40 - y0; X, Y = E.netz(x0, y0, w, h)
    n0, n1 = (u[0] + u[3]) / 2, (u[1] + u[2]) / 2; L = math.dist(n0, n1); e = (n1 - n0) / L; q = np.array([-e[1], e[0]]) * -1; T = (X - n0[0]) * e[0] + (Y - n0[1]) * e[1]; Q = (X - n0[0]) * q[0] + (Y - n0[1]) * q[1]; hb = math.dist(u[0], u[3]) / 2; t = np.clip(T / L, 0, 1); drin = (T >= 0) & (T <= L) & (np.abs(Q) <= hb)
    geh = np.isin(F.klassen_px(x0, y0, w, h), (F.PFLASTER, F.ASPHALT, F.STEG)); fest = drin & ~geh; lab, n = ndi.label(fest); gr = np.bincount(lab.ravel()); fest &= gr[lab] > 900; db, dt = KH._laeufe(fest); hw = 40; wand = fest & (db <= hw); dach = fest & ~wand; f = N.fbm(X, Y, 50, 401); h1 = N.hash2(X, Y, 402)
    B_ = np.zeros((h, w, 4), np.uint8)
    # Seitentrakte: oben Holz und Moos, nach Süden erst Reif, dann blankes Eis und Schnee
    r = np.floor(T / 13).astype(np.int64); holzf = E.leiter(_l("A98455", "8E6C43", "725535", "553F28", "39291A"), 1 + (N.hash2(r, 0 * r, 403) * 2).astype(np.int64) + (T.astype(np.int64) % 13 == 0) * 2); eisf = E.leiter(EIS, 1 + (N.hash2(r, 0 * r + 3, 404) * 2).astype(np.int64) + (f > .6) + (T.astype(np.int64) % 13 == 0)); c = np.where((t + (f - .5) * .5 > .46)[..., None], eisf, holzf)
    moos = (t < .42) & (f > .52 + t * .5); c[moos] = E.leiter(KW.DSCH[0], 1 + (h1 * 3).astype(np.int64))[moos]; sn = f < (t - .38) * 1.15; c[sn] = E.leiter(SCHNEE, (f * 5).astype(np.int64))[sn]; ks = ndi.binary_dilation(sn, iterations=2) & ~sn; c[ks & (t > .4)] = SCHNEE[4]; B_[dach, :3] = c[dach]
    wf = E.leiter(METALL, 1 + (X % 24 == 0) * 2 + (N.hash2(X // 24, 0 * Y, 405) < .3)); wf[(db > 8) & (db < 15) & ((X + Y) // 8 % 2 == 0)] = (232, 236, 238); wf[(db > 8) & (db < 15) & ((X + Y) // 8 % 2 == 1)] = (66, 120, 168); z = (hw - db < 4 + 12 * N.hash2(X, 0 * Y, 406) ** 2) & (X % 2 == 0); wf[z] = EIS[0]; wf[db < 5] = SCHNEE[1]; B_[wand, :3] = wf[wand]; B_[fest, 3] = 255
    inn = KU._innenabstand(fest); B_[fest & (inn <= 1.2), :3] = INK; b = dach & (inn > 1.2) & (inn <= 4); B_[b, :3] = np.where((t > .5)[..., None], np.array(EIS[0]), np.array((206, 168, 112)))[b]; B_[dach & (np.roll(wand, -1, 0)), :3] = INK
    # Boden des Gangs: wird dunkler und bereift
    gang = drin & geh; dk = np.zeros((h, w), np.uint8); dk[gang] = (46 + 92 * t[gang]).astype(np.uint8); B_[gang, :3] = (np.array((30, 24, 20)) * (1 - t[..., None]) + np.array((12, 26, 58)) * t[..., None]).astype(np.uint8)[gang]; B_[gang, 3] = dk[gang]; fl = f + .2 * N.value(X, Y, 12, 407); reif = gang & (fl > 1.02 - t * .42); B_[reif] = (*SCHNEE[3], 210)
    im = Image.fromarray(B_); d = ImageDraw.Draw(im)
    # Dachglas und Rippen
    A = np.zeros((h, w, 4), np.uint8); m = ndi.binary_dilation(gang, iterations=16) & drin; ton = (np.array((255, 190, 96)) * (1 - t[..., None]) + np.array((70, 130, 214)) * t[..., None]); A[m, :3] = ton[m]; A[m, 3] = (34 + 56 * t[m]).astype(np.uint8); gl = m & (np.abs(Q + 34 - (T % 74) * .3) < 3); A[gl] = (255, 255, 255, 120); fi = m & (np.abs(Q) < 5); A[fi] = (*METALL[2], 255); A[m & (np.abs(Q) >= 5) & (np.abs(Q) < 6.2)] = (*INK, 255); A[fi & (Q > 1)] = (*METALL[0], 255)
    lampen = []; nr = 11
    for i in range(nr):
        tm = 14 + (L - 28) * i / (nr - 1); k = tm / L; dick = 9 + 7 * (np.abs(Q) / hb) ** 3; tb = tm - 16 * (1 - (Q / hb) ** 2); band = drin & (np.abs(T - tb) <= dick) & (np.abs(Q) < hb); li = np.clip(np.rint(1.3 - 1.9 * np.sign(Q) * (np.abs(Q) / hb) ** 1.2 + 1.2 * (T - tb > dick * .45) - (T - tb < -dick * .55)), 0, 4).astype(np.int64)
        hz = E.leiter(_l("E2C086", "C49C60", "A07A46", "775932", "4C381F"), li); ei = E.leiter([EIS[0], EIS[1], EIS[2], EIS[3], EIS[4]], li); wm = (k + (N.fbm(X, Y, 18, 410 + i) - .5) * .7) > .5; A[band, :3] = np.where(wm[..., None], ei, hz)[band]; A[band, 3] = 255; ra = band & ~ndi.binary_erosion(band); A[ra] = (*INK, 255)
        if k < .5: bl = drin & (np.abs(T - tb) < 23) & (N.fbm(X, Y, 11, 420 + i) > .56 + k * .24); A[bl, :3] = E.leiter(KW.DSCH[0], 1 + (h1 * 3).astype(np.int64))[bl]; A[bl, 3] = 255; A[bl & ~ndi.binary_erosion(bl)] = (*KW.DSCH[0][4], 255)
        else: zp = drin & (T - tb > dick) & (T - tb < dick + 24 * N.hash2(X // 2, 0 * Y, 430 + i) ** 2) & m & (X % 4 < 2); A[zp] = (*EIS[1], 255); sk = band & (T - tb < -1 - 5 * N.hash2(X // 5, 0 * Y, 440 + i)); A[sk & ~ra, :3] = 255
        for s_ in (-1, 1):
            p = n0 + e * (tm - 16 * (1 - .52 ** 2)) + q * s_ * hb * .52; fa = tuple(int(a * (1 - k) + b * k) for a, b in zip((255, 196, 104), (110, 190, 255))); lampen.append((p[0] / TP, p[1] / TP, fa)); px, py = int(p[0]) - x0, int(p[1]) - y0; dd = ImageDraw.Draw(im); top = Image.fromarray(A); td = ImageDraw.Draw(top); td.ellipse([px - 5, py - 5, px + 5, py + 5], fill=(*fa, 255), outline=(*INK, 255)); td.ellipse([px - 3, py - 3, px + 1, py + 1], fill=(255, 255, 246, 255)); A = np.asarray(top).copy()
    return im, Image.fromarray(A), x0, y0, lampen
