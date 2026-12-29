"""Hafenstadt, benannte Bauten mit eigener Zeichnung: Schmugglergrotte (Felsmassiv mit Lagune und Bootseinfahrt), Insel und Turm des Leuchtturms, Dachrestaurant der
Kapitänskajüte, Dachschilder. Die Funktionen für GEBAEUDE heißen (base, top, fenster, ort); alles andere ruft v_hafen.ZEICHNE auf. Koordinaten in Feldern."""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import karte as K, flaechen as F, k_bau as KU, k_haeuser as KH, k_wald as KW, k_hafen as KF, k_gruen as KG
import k_haeuser_teile as T
import v_hafen_dinge as VD, v_hafen_haus as VH
from v_hafen_boden import HAFEN, KAI

N, C, INK, _l, TP = KU.N, KU.C, KU.INK, KU._l, 32
FELS = _l("C6C2AC", "ABA791", "8E8B78", "706E5F", "525147", "35352F"); WAND = _l("A39A88", "857D6E", "6A6458", "504C43", "393630", "252320"); MOOS = _l("A9B77E", "8CA066", "708751", "566C40", "41532F"); BOHLE = _l("C9A77A", "B08D62", "93724C", "755839", "55402A")


def _hoch(m, k):
    o = np.zeros_like(m)
    if k > 0: o[:-k] = m[k:]
    elif k < 0: o[-k:] = m[:k]
    else: o[:] = m
    return o


def _fbm(ox, oy, w, h, scale, seed, octaves=3):
    """N.fbm auf einem ganzen Bild (dieselben Werte), in Zeilen und Spalten getrennt gerechnet: ein Bruchteil von Zeit und Speicher"""
    v = np.zeros((h, w), np.float32); amp, tot = .5, 0.0
    for o in range(octaves):
        g = scale / 2 ** o; fx, fy = np.arange(ox, ox + w) / g, np.arange(oy, oy + h) / g; x0, y0 = np.floor(fx).astype(np.int64), np.floor(fy).astype(np.int64); tx, ty = fx - x0, fy - y0; tx, ty = (tx * tx * (3 - 2 * tx)).astype(np.float32), (ty * ty * (3 - 2 * ty)).astype(np.float32)[:, None]
        gx, gy = np.arange(x0[0], x0[-1] + 2), np.arange(y0[0], y0[-1] + 2); A = N.hash2(*np.meshgrid(gx, gy), seed + o * 17).astype(np.float32); z = A[:, x0 - x0[0]] * (1 - tx) + A[:, x0 - x0[0] + 1] * tx; v += amp * (z[y0 - y0[0]] * (1 - ty) + z[y0 - y0[0] + 1] * ty); tot += amp; amp *= .5
    return v / tot


def _zellen(X, Y, m, g, seed):
    """N.cells nur für die Pixel der Maske, in Portionen: (Abstand zur Fuge, Versatz x, Versatz y, Zufallswert) als Felder (float32)"""
    ys, xs = np.nonzero(m); out = [np.zeros(m.shape, np.float32) for _ in range(4)]
    for i in range(0, len(ys), 400000):
        q = np.s_[i:i + 400000]; d1, d2, a, b, c = N.cells(X[ys[q], xs[q]], Y[ys[q], xs[q]], g, seed)
        for z, v in zip(out, (d2 - d1, a, b, c)): z[ys[q], xs[q]] = v
    return out


def _versetzt(m, dx, dy): o = np.zeros_like(m); o[dy:, dx:] = m[:m.shape[0] - dy, :m.shape[1] - dx]; return o


# ---------------------------------------------------------------- Schmugglergrotte
GX0, GY0, GX1, GY1, LX, LY = 195, 206, 253, 257, 216.5, 237.2


@functools.lru_cache(1)
def _grotte():
    """Felsmassiv als ein Bild (Weltpixel ab GX0, GY0): kantige Platten auf vier Terrassen, Steilwand nach Süden, Lagune mit zwei Höhlentoren, Wasserfall"""
    ox, oy, w, h = GX0 * TP, GY0 * TP, (GX1 - GX0) * TP, (GY1 - GY0) * TP; P = F.polygon_px(K.orte()["schmugglergrotte"]["umriss"], ox, oy, w, h); X, Y = np.meshgrid(np.arange(ox, ox + w, dtype=np.int32), np.arange(oy, oy + h, dtype=np.int32)); R = lambda g, s, o=3: _fbm(ox, oy, w, h, g, s, o)
    fx, fy = (X / TP).astype(np.float32), (Y / TP).astype(np.float32); dist = ndi.distance_transform_edt(P).astype(np.float32) / TP; L = ((fx - LX) / 8.4) ** 2 + ((fy - LY) / 4.0) ** 2 + (R(70, 811) - .5) * .55 < 1
    f = (dist - .7) / 1.35 + (R(210, 812, 2) - .5) * 4.4; f = np.where(((fx - LX) / 9.8) ** 2 + ((fy - 231.6) / 5.2) ** 2 < 1, np.maximum(f, 3.4), f); f = np.where(((fx - LX) / 10.5) ** 2 + ((fy - 243.4) / 4.2) ** 2 < 1, np.minimum(f, .8), f); f = np.minimum(f, dist / 1.2)
    kante, cx, cy, idv = _zellen(X, Y, P, 108, 813); qx, qy = np.clip((X - cx - ox).astype(int), 0, w - 1), np.clip((Y - cy - oy).astype(int), 0, h - 1); lev = np.floor(f[qy, qx] + (idv - .5) * .9).astype(np.int8); lev = np.clip(np.where(P & ~L, np.minimum(lev, np.floor(dist / 1.1).astype(np.int8)), 0), 0, 4); del qx, qy, fx, fy, f
    # Oberfläche: Platten mit Licht- und Schattenkante, Moos, Gras
    e, ex, ey, idw = _zellen(X, Y, P, 44, 814); i = np.full(X.shape, 1, np.int8); i[idv > .62] = 0; i[idv < .28] = 2; i[idw > .72] += 1; i[idw < .16] -= 1; i[e < 1.3] += 1; li = cx + cy; i[(kante < 9) & (li < -18)] -= 1; i[(kante < 9) & (li > 18)] += 1; i[N.hash2(X // 2, Y // 2, 815) < .05] += 1; del e, ex, ey, idw, li, cx, cy
    top = np.array(FELS, np.uint8)[np.clip(i, 0, 4)]; m = R(88, 816) + ((N.hash2(X // 2, Y // 2, 817) - .5) * .12).astype(np.float32) - (kante < 7) * .10 + np.clip(dist - 1.6, -2, 1) * .10; gr = m > .50; g = np.clip(1 + (R(30, 818) < .45) * 1 + (idv < .3) * 1 - (N.hash2(X // 3, Y // 2, 819) < .13) * 1, 0, 4); top[gr] = np.array(MOOS, np.uint8)[g][gr]; top[kante < 1.8] = FELS[5]; top[gr & (N.hash2(X, Y // 3, 820) < .03)] = MOOS[0]; del m, g, i
    # Felswand: Bänke und Klüfte, t = Pixel unter der Oberkante
    band = (Y + (R(60, 822) * 26).astype(np.int32)) % 23; mw = R(24, 823) > .62
    def wand(m, t, hoehe):
        x_, y_, t_ = X[m].astype(np.int64), Y[m].astype(np.int64), t[m]; a1, a2, _, _, ida = N.cells(x_, (y_ * .62).astype(np.int64), 30, 821); j = 1 + (ida > .6) - (ida < .25) + (t_ > hoehe * .55); j += (band[m] < 2); j -= (band[m] == 3); j[(a2 - a1) < 1.5] = 4; j[t_ <= 3] = 0; c = np.array(WAND, np.uint8)[np.clip(j, 0, 5)]; mo = mw[m] & (t_ < hoehe * .7); c[mo] = np.array(MOOS, np.uint8)[np.clip(j[mo] + 1, 1, 4)]; out[m, :3] = c; out[m, 3] = 255
    out = np.zeros((h, w, 4), np.uint8); db, _ = KH._laeufe(P); H0 = 62; S0 = P & (db > H0); C0 = P & ~S0; wand(C0, H0 - db, H0); out[S0, :3] = top[S0]; out[S0, 3] = 255; hoehe = np.zeros((h, w), np.int8); hoehe[S0] = 1
    # Lagune: Innenwand oben, Wasser
    t = np.zeros((h, w), np.int32); land = P & ~L
    for k in range(34, 0, -1): t[_hoch(land, -k) & L] = k
    iw = L & (t > 0); wand(iw, t, 34); wa = L & ~iw; dl = ndi.distance_transform_edt(wa); j = np.where(dl < 5, 1, np.where(dl < 16, 2, np.where(dl < 40, 3, 4))) + (R(70, 824) > .58); ne = np.abs(R(110, 825, 2) - .5) < .007; j[ne & (dl > 8)] -= 2; j[(N.hash2(X // 9, Y // 3, 826) < .04) & (Y % 3 == 0)] -= 1
    out[wa, :3] = np.array(HAFEN, np.uint8)[np.clip(j, 0, 6)][wa]; sch = wa & _versetzt(iw | land, 10, 16); out[sch, :3] = (out[sch, :3] * .74).astype(np.uint8); hoehe[L] = 0; Z = 36
    for l in (1, 2, 3, 4):
        S = _hoch(lev >= l, l * Z) & P
        if not S.any(): continue
        t[:] = 0
        for k in range(Z, 0, -1): t[_hoch(S, -k)] = k
        Cl = (t > 0) & ~S & P; beide = S | Cl; sh = _versetzt(beide, 20, 11) & ~beide & P; out[sh, :3] = (out[sh, :3] * .70 + np.array((8, 12, 18))).astype(np.uint8); wand(Cl, t, Z); q = np.zeros_like(top); q[:-l * Z] = top[l * Z:]; out[S, :3] = q[S]; hoehe[S] = l + 1; hoehe[Cl] = 0; r = S & ~ndi.binary_erosion(S); out[r, :3] = FELS[0]; r2 = Cl & _hoch(S, -1); out[r2, :3] = WAND[4]
    r = P & ~ndi.binary_erosion(P); out[r, :3] = INK; saum = P & (dist < 1.0 + (R(50, 827) - .5) * .8) & (hoehe == 1); out[saum, :3] = (out[saum, :3] * .55 + np.array((112, 100, 88)) * .38).astype(np.uint8)
    im = Image.fromarray(out); d = ImageDraw.Draw(im)
    def wasserlinie(x): s = np.nonzero(wa[:, x])[0]; return int(s[0]) if len(s) else None
    for mx, br in ((212.2, 104), (221.8, 88)):                                    # Höhlentore: Einfahrt und Ausfahrt
        x = int(mx * TP) - ox; y = wasserlinie(x)
        if y is None: continue
        y += 26; ho = int(br * .98); q = br // 2
        for r_, c in ((q + 13, WAND[3]), (q + 9, WAND[1]), (q + 3, WAND[4])): d.pieslice([x - r_, y - ho - (r_ - q), x + r_, y - ho + 2 * r_], 180, 360, fill=c, outline=INK); d.rectangle([x - r_, y - ho + r_ - 2, x + r_, y - 16], fill=c)
        for i_ in range(11): a_ = math.pi * (1 + i_ / 10); u, v = x + (q + 9) * math.cos(a_), y - ho + q + (q + 6) * math.sin(a_); d.line([(x + (q + 3) * math.cos(a_), y - ho + q + (q + 1) * math.sin(a_)), (x + (q + 13) * math.cos(a_), y - ho + q + (q + 11) * math.sin(a_))], fill=INK)
        d.pieslice([x - q, y - ho, x + q, y - ho + br], 180, 360, fill=(22, 22, 26)); d.rectangle([x - q, y - ho + q, x + q, y - 4], fill=(22, 22, 26)); d.polygon([(x - q, y), (x + q, y), (x + q - 14, y - 34), (x - q + 14, y - 34)], fill=HAFEN[7]); d.polygon([(x - q + 8, y), (x + q - 8, y), (x + q - 26, y - 26), (x - q + 26, y - 26)], fill=HAFEN[6])
        for z_ in range(4): d.line([(x - 20 + z_ * 7, y - 6 - z_ * 6), (x + 4 + z_ * 5, y - 6 - z_ * 6)], fill=(214, 164, 86) if z_ % 2 else HAFEN[4])
        for z_ in range(-q + 9, q - 6, 13): l_ = 7 + (z_ * 7) % 13; t_ = y - ho + q - int(math.sqrt(max(0, q * q - z_ * z_))); d.polygon([(x + z_ - 4, t_ - 1), (x + z_ + 4, t_ - 1), (x + z_, t_ + l_)], fill=WAND[2], outline=INK)
        for s_ in (-1, 1): a_, b_ = x + s_ * (q + 20), y - ho + 22; d.line([(a_, b_ - 10), (a_, b_)], fill=INK, width=2); d.rectangle([a_ - 6, b_, a_ + 6, b_ + 14], fill=KU.GLUT[1], outline=INK); d.rectangle([a_ - 3, b_ + 3, a_ + 2, b_ + 11], fill=KU.GLUT[0]); d.polygon([(a_ - 8, b_), (a_, b_ - 7), (a_ + 8, b_)], fill=(70, 66, 60), outline=INK)
    x = int(217.0 * TP) - ox; y = wasserlinie(x)                                  # Wasserfall in die Lagune, darüber ein Bach auf der Platte
    if y:
        da = np.nonzero(hoehe[:y, x] > 0)[0]; o = int(da[-1]) if len(da) else y - 142; bach = [(x + int(14 * math.sin(q / 17)) + q // 5, o - q) for q in range(0, 84, 4)]; d.line(bach, fill=FELS[4], width=20); d.line(bach, fill=HAFEN[2], width=15); d.line([(a_ - 3, b_) for a_, b_ in bach], fill=HAFEN[0], width=3); d.ellipse([bach[-1][0] - 22, bach[-1][1] - 14, bach[-1][0] + 22, bach[-1][1] + 10], fill=HAFEN[2], outline=FELS[4])
        for v in range(-17, 18):
            r1, r2 = N.hash2(np.int64(v), np.int64(0), 5), N.hash2(np.int64(v // 2), np.int64(3), 5); c = ((240, 250, 252), (186, 226, 236), (130, 196, 214))[int(r2 * 3)]; oben, unten = o + int(r1 * 5) + (abs(v) > 13) * 9, y + 12 + int(r1 * 8)
            for z_ in range(oben, unten, 11): d.line([(x + v + int(1.5 * math.sin(z_ / 13)), z_), (x + v + int(1.5 * math.sin(z_ / 13)), min(unten, z_ + 10))], fill=c if N.hash2(np.int64(v), np.int64(z_), 7) > .22 else (108, 176, 196))
        for v in range(44): a_, b_, c_ = (N.hash2(np.int64(v), np.int64(q), 6) for q in (1, 2, 3)); d.ellipse([x - 40 + a_ * 76, y + 4 + b_ * 20, x - 34 + a_ * 76 + c_ * 4, y + 8 + b_ * 20], fill=((244, 252, 252), (190, 230, 238))[v % 3 == 0])
    # Bewuchs auf den Platten
    ar = np.asarray(im); kand = []
    for gy in range(GY0 * TP + 60, GY1 * TP - 70, 78):
        for gx in range(GX0 * TP + 60, GX1 * TP - 40, 88):
            r_ = N.rnd(gx * 7 + gy * 13); a_, b_ = int(gx + r_.integers(-34, 35)) - ox, int(gy + r_.integers(-30, 31)) - oy
            if not (30 < a_ < w - 30 and 30 < b_ < h - 30): continue
            q = hoehe[b_ - 14:b_ + 10, a_ - 16:a_ + 17]
            if q.min() == q.max() > 0 and r_.random() < .62 and not (abs(a_ + ox - 217.4 * TP) < 62 and b_ + oy < 231 * TP): kand.append((b_, a_, ("tanne_gruen", "hecke", "linde", "tanne_gruen", "hecke", "hecke")[int(r_.integers(0, 6))], int(r_.integers(0, 90))))
    for b_, a_, art, s in kand:
        R = {"tanne_gruen": 30, "linde": 30, "hecke": 17}[art] + s % 9; sh = Image.new("RGBA", (2 * R + 30, 2 * R + 20), (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse([8, 8, 2 * R + 14, int(1.5 * R) + 8], fill=(18, 26, 28, 105)); KW._rand(im, sh, a_ - R + 6, b_ - R // 2); KW._rand(im, KW._blatt(art, R, s + 1), a_ - R, b_ - R - R // 3)
    return im


def grotte(base, top, fe, ort):
    if not fe.sieht(*ort["rect"], rand=5): return
    if fe.sieht(GX0, GY0, GX1, GY1): im = _grotte(); KW._rand(base, im, GX0 * TP - fe.x0, GY0 * TP - fe.y0)
    fe.bau(base, top, [dict(mitte=(216.6, 220.0), lang=8.4, breit=4.8, winkel=169, stil=VH.stil("schmuggler", typ="schuppen"), dach="schiefer", geschosse=1, hoehe=44, seed=23, zeug=[("hf_netz", -.4, .3), ("schornstein", .5, -.4)])])
    if not fe.sieht(204, 226, 228, 246): return
    p = lambda x, y: fe.px(x, y); d = ImageDraw.Draw(base)
    # Steg am Westufer der Lagune mit Leiter, Fässern und Lampen
    a, b = p(208.6, 236.6), p(213.4, 238.4); d.rectangle([a[0] + 6, a[1] + 8, b[0] + 8, b[1] + 12], fill=(20, 40, 52)); d.rectangle([a[0], a[1], b[0], b[1]], fill=BOHLE[1], outline=INK)
    for x in range(a[0] + 9, b[0], 9): d.line([(x, a[1] + 1), (x, b[1] - 1)], fill=BOHLE[3 + ((x - a[0]) // 9) % 2])
    d.rectangle([a[0], b[1], b[0], b[1] + 6], fill=BOHLE[3], outline=INK)
    for x in (a[0] + 4, (a[0] + b[0]) // 2, b[0] - 6): d.rectangle([x, b[1] - 8, x + 6, b[1] + 16], fill=BOHLE[2], outline=INK)
    for n, x, y, s in (("faesser", 209.6, 237.3, 3), ("kisten", 211.0, 237.2, 2), ("tau", 212.8, 238.0, 1), ("faesser", 224.6, 236.0, 1), ("kisten", 226.3, 238.5, 4), ("saecke", 207.6, 240.6, 1), ("faesser", 219.0, 242.6, 7), ("kisten", 213.0, 243.0, 1), ("anker", 223.6, 241.9, 0), ("stockfisch", 204.6, 238.0, 0)): KU.KATALOG["hf_" + n](base, top, *p(x, y), seed=s)
    KF.boot(base, top, *p(219.4, 238.6), 176, "rechts", "hf_kutter", 0, dreh=8); KF.boot(base, top, *p(212.4, 239.9), 92, "rechts", "hf_kahn", 8, dreh=-6, ladung="faesser"); KF.boot(base, top, *p(212.2, 234.7), 84, "unten", "hf_kahn", 4, dreh=4, ladung="kisten")
    VD.mast(base, top, *p(210, 238), seed=4, hoehe=96, fahne=False); VD.spann(base, top, p(210, 235.4), p(224.6, 233.0), "laternen", 3); VD.spann(base, top, p(208.0, 231.4), p(217.2, 229.8), "takel", 5)
    for x, y in ((210.0, 235.2), (224.6, 234.8), (212.6, 233.2), (220.6, 233.2)): fe.leuchte(x, y, "laterne", "orange", 3.0)


# ---------------------------------------------------------------- Leuchtturm der Winde
TX, TY, THOCH = 182.0, 206.6, 540


def insel(base, top, fe, ort):
    """Felsinsel im Becken: Brandungsring, Blöcke, gepflasterte Plattform mit Ringmauer; Steg und Türfelder bleiben frei"""
    if not fe.sieht(172, 195, 192, 215): return
    ox, oy, w, h = 173 * TP, 195 * TP, 18 * TP, 19 * TP; X, Y = np.meshgrid(np.arange(ox, ox + w), np.arange(oy, oy + h)); dx, dy = X / TP - 182, Y / TP - 204.8; r = np.hypot(dx, dy); wi = np.arctan2(dy, dx); nr = N.fbm((wi * 140 + 900).astype(np.int64), (r * 6).astype(np.int64), 46, 831, 3)
    R = 6.75 + (nr - .5) * 1.5; m = r < R; a = np.zeros((h, w, 4), np.uint8); g = (r >= R) & (r < R + .55 + (nr - .5) * .9); a[g] = (*HAFEN[1], 255); g2 = (r >= R) & (r < R + .16); a[g2] = (*HAFEN[0], 255); g3 = (r >= R + .75) & (r < R + .85 + (nr - .5) * .3) & (N.hash2(X // 6, Y // 6, 832) < .6); a[g3] = (*HAFEN[2], 255)
    d1, d2, cx, cy, idv = N.cells(X, Y, 36, 833); i = 2 + (idv > .6) - (idv < .3) + ((cx + cy) > 9) * 1 - ((cx + cy) < -9) * 1; c = np.array(_l("9A958A", "7C776D", "615D55", "48453F", "33312D", "211F1D"), np.uint8)[np.clip(i, 0, 4)]; c[(d2 - d1) < 2] = (28, 27, 25); al = (r > R - .7) & (N.fbm(X, Y, 18, 834) > .5); c[al] = (c[al] * .5 + np.array((62, 88, 58)) * .5).astype(np.uint8); a[m, :3] = c[m]; a[m, 3] = 255
    pl = r < 4.9; ring = (r * 32 // 17).astype(np.int64); fug = ((r * 32) % 17 < 1.2) | (np.abs(((wi + 4) * (ring + 1) * 1.55) % 1) < .03); q = np.where(N.hash2(((wi + 4) * (ring + 1) * 1.55).astype(np.int64), ring, 835) > .5, 1, 2); cc = np.array(KAI, np.uint8)[q]; cc[fug] = KAI[4]; a[pl, :3] = cc[pl]; mauer = (r >= 4.9) & (r < 5.3); a[mauer, :3] = np.where((N.hash2(((wi + 4) * 26).astype(np.int64), 0 * ring, 836) > .5)[..., None], 206, 186)[mauer] - np.array((0, 10, 30)); a[(r >= 4.84) & (r < 4.93) | (r >= 5.27) & (r < 5.36), :3] = INK
    s = (r >= 5.36) & (r < 5.9) & (dx + dy > 0); a[s, :3] = (a[s, :3] * .66).astype(np.uint8); s = pl & ((dx - .75) ** 2 / 14 + (dy - 2.3) ** 2 / 3.4 < 1); a[s, :3] = (a[s, :3] * .72).astype(np.uint8)
    weg = F.klassen_px(ox, oy, w, h) == F.STEG; a[weg] = 0; KW._rand(base, Image.fromarray(a), ox - fe.x0, oy - fe.y0)
    for n, x, y, s in (("kisten", 178.2, 207.6, 2), ("tau", 185.6, 208.0, 1), ("anker", 178.8, 203.2, 1), ("faesser", 185.9, 203.4, 1), ("moewen", 176.6, 205.4, 5), ("moewen", 187.2, 201.6, 3), ("netzgestell", 185.4, 201.3, 1)): KU.KATALOG["hf_" + n](base, top, *fe.px(x, y), seed=s)
    for x, y in ((179.0, 209.0), (185.0, 209.0)): fe.ding(base, top, "gruen:laterne", x, y, typ="mast", seed=1); fe.leuchte(x, y - 1.8, "laterne", "warm", 3.0)


def turm(base, top, fe):
    """Turm in top (nach den Schiffen, die dahinter liegen): k_bau.turm, dazu Führungsschienen der Gondel, Portal, Alterung"""
    if not fe.sieht(174, 184, 200, 214): return
    x, y = fe.px(TX, TY); KU.turm(base, top, x, y, R=92, hoehe=THOCH, ringe=9, farben=((196, 58, 46), (246, 240, 226))); d = ImageDraw.Draw(top)
    for q in (-58, 58):                                                           # Führungsschienen
        l = lambda t: (x + q * (1 - .38 * t), y - THOCH * t + 30 * (1 - t) * .55); d.line([l(.02), l(.93)], fill=INK, width=7); d.line([l(.02), l(.93)], fill=(150, 156, 160), width=4); [d.line([(l(i / 26)[0] - 5, l(i / 26)[1]), (l(i / 26)[0] + 5, l(i / 26)[1])], fill=(70, 76, 82), width=2) for i in range(1, 25)]
    b = y + 36; d.rectangle([x - 34, b - 62, x + 34, b], fill=(222, 210, 182), outline=INK); d.pieslice([x - 34, b - 92, x + 34, b - 30], 180, 360, fill=(222, 210, 182), outline=INK); d.pieslice([x - 23, b - 78, x + 23, b - 32], 180, 360, fill=KU.GLUT[1], outline=INK); d.rectangle([x - 23, b - 54, x + 23, b], fill=C.BLAU[2], outline=INK)
    for q in (-21, 1): d.rectangle([x + q, b - 52, x + q + 19, b - 2], fill=C.BLAU[1], outline=C.BLAU[2]); d.rectangle([x + q + 4, b - 46, x + q + 15, b - 24], fill=KU.GLUT[0], outline=C.BLAU[2])
    for q in range(-3, 4): d.line([(x, b - 55), (x + q * 7, b - 76 + abs(q) * 3)], fill=INK)
    d.rectangle([x - 40, b, x + 40, b + 7], fill=(206, 198, 180), outline=INK); d.rectangle([x - 46, b + 7, x + 46, b + 14], fill=(188, 180, 162), outline=INK); zw, zh = T.zeichen_mass("hf_kompass"); d.ellipse([x - 13, b - 108, x + 13, b - 82], fill=C.BLAU[1], outline=INK); d.ellipse([x - 11, b - 106, x + 11, b - 84], outline=C.MESSING[1]); T.zeichen(d, x - zw // 2, b - 95 - zh // 2, "hf_kompass", (255, 248, 226))
    fe.licht.append(dict(x=x + fe.x0, y=y + fe.y0 - THOCH - 20, art="feuer", farbe="weiss", r=10.0, blink=4000)); fe.leuchte(TX, TY + .6, "laterne", "warm", 4.0); [fe.leuchte(TX + math.cos(i) * 4.4, TY - 1.8 + math.sin(i) * 4.4, "laterne", "tuerkis", 1.6) for i in range(6)]


# ---------------------------------------------------------------- Dächer benannter Häuser
def dachmaske(k, rand=14):
    """(Maske der Dachfläche eingezogen um rand, x, y) in Weltpixeln, nachdem das Gebäude gezeichnet ist"""
    rec, x0, y0 = KU._gemerkt(("geb", k, 0)); m = ndi.distance_transform_edt(np.pad(rec["roof"], 1))[1:-1, 1:-1] > rand; return m, x0, y0


def dachrestaurant(base, top, fe):
    """Kapitänskajüte: Schiffsdeck auf dem Dach, weiß gedeckte Tische, Steuerrad, Mast mit Lichterketten, Aufzugshäuschen"""
    if not fe.sieht(*K.orte()["kapitaenskajuete"]["rect"]) or ("geb", "kapitaenskajuete", 0) not in KU._AUFTRAG: return
    m, x0, y0 = dachmaske("kapitaenskajuete"); h, w = m.shape; X, Y = np.meshgrid(np.arange(x0, x0 + w), np.arange(y0, y0 + h)); a = np.zeros((h, w, 4), np.uint8); r = Y // 7; st = (X + (N.hash2(r, 0 * r, 841) * 90).astype(np.int64)); i = 1 + (N.hash2(st // 70, r, 842) * 2.6).astype(int); c = np.array(BOHLE, np.uint8)[np.clip(i, 0, 3)]; c[(Y % 7 == 0) | (st % 70 == 0)] = BOHLE[4]; a[m, :3] = c[m]; a[m, 3] = 255
    k = m & ~ndi.binary_erosion(m, iterations=5); a[k, :3] = (238, 230, 208); k = m & ~ndi.binary_erosion(m, iterations=1) | (ndi.binary_erosion(m, iterations=5) & ~ndi.binary_erosion(m, iterations=6)); a[k, :3] = INK; KW._rand(base, Image.fromarray(a), x0 - fe.x0, y0 - fe.y0); d = ImageDraw.Draw(base)
    frei, _, _ = dachmaske("kapitaenskajuete", 52)
    for j in range(8):
        for i in range(8):                                                        # Tische im Versatz, Mast, Aufzug und Steuerrad bleiben frei
            x, y = 161.7 + i * 1.75 + (j % 2) * .85, 164.0 + j * 1.18; a_, b_ = int(y * TP) - y0, int(x * TP) - x0
            if 0 <= a_ < h and 0 <= b_ < w and frei[a_, b_] and math.hypot(x - 166, y - 169) > 1.1 and math.hypot(x - 162.4, y - 164.9) > 1.9 and math.hypot(x - 170.2, y - 164.6) > 1.6: fe.ding(base, top, "gruen:tisch", x, y, typ="decke", seed=i + j * 8); (i + j) % 5 == 0 and fe.leuchte(x, y, "kerze")
    rm, _, _ = dachmaske("kapitaenskajuete", 26); ring = np.argwhere(rm & ~ndi.binary_erosion(rm, iterations=2))
    for q in ring[np.lexsort((ring[:, 1], ring[:, 0]))][::97]: u, v = int(q[1]) + x0 - fe.x0, int(q[0]) + y0 - fe.y0; KG.ding(base, top, u, v + 5, "topf", int(q[1]) % 40, pflanze="buchs") if q[0] % 2 else None
    x, y = fe.px(162.3, 164.9); d.rectangle([x - 4, y + 2, x + 30, y + 26], fill=(20, 20, 26)); d.rectangle([x - 10, y - 14, x + 22, y + 20], fill=C.WEISS[1], outline=INK); d.rectangle([x - 6, y - 10, x + 18, y + 2], fill=C.WEINROT[1], outline=INK); d.rectangle([x, y + 4, x + 12, y + 20], fill=C.MESSING[1], outline=INK); d.line([(x + 6, y + 5), (x + 6, y + 19)], fill=INK)
    x, y = fe.px(170.2, 164.6); d.ellipse([x - 13, y - 13, x + 13, y + 13], outline=INK, width=6); d.ellipse([x - 12, y - 12, x + 12, y + 12], outline=C.HOLZ[1], width=4); [d.line([(x - 17 * math.cos(q), y - 17 * math.sin(q)), (x + 17 * math.cos(q), y + 17 * math.sin(q))], fill=C.HOLZ[2], width=2) for q in (0, .785, 1.57, 2.356)]; d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=C.MESSING[0], outline=INK)
    VD.mast(base, top, *fe.px(166, 169), seed=6, hoehe=128, punkte=[fe.px(*q) for q in ((162.4, 171.6), (170.4, 170.2), (163.0, 164.4), (171.2, 163.6))]); fe.leuchte(166, 167.5, "kette", "warm", nach=(170.4, 169.6)); fe.leuchte(162.4, 171, "kette", "warm", nach=(166, 167.5)); fe.leuchte(165.5, 168, "kerze")


def _dachschild(zeichen, f):
    def z(im, d, x, y, s):
        for q in (-13, 13): d.line([(x + q, y - 8), (x + q, y)], fill=INK, width=3)
        d.polygon([(x - 14, y + 1), (x + 22, y + 1), (x + 30, y + 6), (x - 6, y + 6)], fill=(20, 20, 26, 90)); d.rectangle([x - 18, y - 36, x + 18, y - 7], fill=f[1], outline=INK); d.rectangle([x - 15, y - 33, x + 15, y - 10], outline=(250, 240, 210)); q = Image.new("RGBA", (13, 13), (0, 0, 0, 0)); zw, zh = T.zeichen_mass(zeichen); T.zeichen(ImageDraw.Draw(q), 6 - zw // 2, 6 - zh // 2, zeichen, (255, 250, 232), C.GELB[0]); q = q.resize((26, 26), 0); im.alpha_composite(q, (x - 12, y - 34))
    return z


def dachschild(bild, x, y, zeichen, farbe):
    """dasselbe Schild frei gesetzt, (x, y) = Mitte unten in Bildpixeln"""
    im = Image.new("RGBA", (90, 70), (0, 0, 0, 0)); _dachschild(zeichen, farbe)(im, ImageDraw.Draw(im), 45, 50, 0); KW._rand(bild, im, int(x) - 45, int(y) - 50)


KU.ZEUG.update({"hf_schild_" + n: _dachschild(z, f) for n, z, f in (("wc", "hf_wc", C.BLAU), ("info", "hf_i", C.GRUEN), ("eis", "eis", C.ROSA), ("krug", "krug", C.DUNKELHOLZ), ("schiff", "schiff", C.BLAU), ("fisch", "fisch", C.TUERKIS), ("kompass", "hf_kompass", C.WEINROT), ("hummer", "hf_hummer", C.BLAU))})


def z_piraten(im, d, x, y, s):
    """Piratenstellung auf dem Dach: Bohlenplattform, Kanone aus Requisitenholz, Kugeln, schwarze Flagge"""
    VH._altan(im, d, x, y, 58, 32, s, False); f = -1 if s % 2 else 1; m = x - 6 * f
    d.rectangle([m - 13, y - 15, m + 11, y - 6], fill=C.HOLZ[2], outline=INK); [d.ellipse([m + q - 4, y - 9, m + q + 4, y - 1], fill=C.HOLZ[1], outline=INK) for q in (-8, 7)]
    for c, w in ((INK, 13), ((70, 74, 80), 9), ((130, 136, 142), 2)): d.line([(m - 10 * f, y - 15), (m + 18 * f, y - 24)], fill=c, width=w)
    d.ellipse([m + 18 * f - 5, y - 30, m + 18 * f + 5, y - 19], fill=(24, 24, 28), outline=INK); [d.ellipse([x - 24 * f + q, y - 9 - t, x - 24 * f + q + 7, y - 2 - t], fill=(48, 50, 56), outline=INK) for q, t in ((-4, 0), (3, 0), (0, 6))]
    u = x + 25 * f; d.line([(u, y - 6), (u, y - 66)], fill=INK, width=4); d.line([(u, y - 6), (u, y - 66)], fill=C.HOLZ[1], width=2); d.polygon([(u, y - 66), (u - 30 * f, y - 62), (u - 27 * f, y - 52), (u - 31 * f, y - 43), (u, y - 46)], fill=(34, 34, 40), outline=INK); v = u - 15 * f; d.ellipse([v - 4, y - 61, v + 4, y - 53], fill=(240, 236, 224)); d.point((v - 2, y - 57), fill=INK); d.point((v + 2, y - 57), fill=INK); d.line([(v - 6, y - 52), (v + 6, y - 48)], fill=(240, 236, 224)); d.line([(v - 6, y - 48), (v + 6, y - 52)], fill=(240, 236, 224))


KU.ZEUG["hf_piraten"] = z_piraten; KU.MIN_FREI["hf_piraten"] = 36
