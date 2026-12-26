"""Eigene Bausteine des Viertels „oben“ (gehört zu v_oben.py): die Kathedrale in ihrem schrägen Grundriss (Schiff, Apsis, Anbauten,
Glockenturm, Vorhalle am Türfeld), Baukran, Bauzaun, Katzenschälchen, Dachterrasse der Bar. Alles wird einmal auf ein eigenes Blatt
gezeichnet (Anker = fester Punkt der Karte) und ganzzahlig eingesetzt: gleicher Aufruf, gleiches Bild, keine Naht zwischen Fenstern.
Koordinaten der Kathedrale: Felder der Karte; q() rechnet in Pixel des Blatts (Ursprung Feld KX0 / KY0)."""
import functools, math
import numpy as np
from PIL import Image, ImageDraw
import k_mauern_bauten as KMB, k_mauern_kern as K, k_haeuser_dach as KD, pal_haeuser as C

N, P, F, INK = K.N, K.P, K.F, K.INK
KX0, KY0 = 205, 74                     # linke obere Ecke des Kathedralen-Blatts (Feld)
U = (0.786, -0.619)                    # Achse des Schiffs (von der Apsis zur Westfront), in Feldern
NV = (0.619, 0.786)                    # quer dazu, zum Platz hin


def q(fx, fy):
    return (int(round((fx - KX0) * 32)), int(round((fy - KY0) * 32)))


def _maske(B, pts):
    m = Image.new("1", B.st.b.size, 0); ImageDraw.Draw(m).polygon([B.L(*p) for p in pts], fill=1)
    return np.asarray(m)


def dach(B, pts, art, seed, rand=INK):
    """Dachhaut (ziegel, flach, terrasse, grau) in ein Vieleck malen, wie die Häuser der Stadt"""
    mk = _maske(B, pts); a = np.asarray(B.st.b).copy(); a[mk, 3] = 255
    KD.dachflaeche(a, mk, art, {"putz": C.KALK}, np.random.default_rng(seed))
    B.st.b = Image.fromarray(a)
    if rand: B.d.polygon([B.L(*p) for p in pts], outline=rand)


def wandband(B, a, b, H, seed, art="kalk", textur="putz", ton=0):
    """Wandfläche über einer schrägen Fußlinie a -> b (Pixel des Blatts), H Pixel hoch. Liefert y(x) der Fußlinie."""
    (ax, ay), (bx, by) = (a, b) if a[0] <= b[0] else (b, a)
    x0, x1 = int(round(ax)), int(round(bx))
    fuss = lambda x: ay + (by - ay) * (x - ax) / max(1e-6, bx - ax)
    if x1 - x0 < 2: return fuss
    X = np.arange(x0, x1); yb = fuss(X)
    y0 = int(math.floor(min(ay, by) - H)); y1 = int(math.ceil(max(ay, by))) + 1
    V = np.arange(y0, y1)[:, None] - (np.round(yb)[None, :] - H)
    mk = (V >= 0) & (V < H)
    rgb = K.wand_rgb(np.broadcast_to(X[None, :] + 5000, V.shape), np.clip(V, 0, H - 1).astype(int), float(H), seed, ton, art, textur, 0, True)
    arr = np.asarray(B.st.b).copy(); lx, ly = (int(v) for v in B.L(x0, y0))
    sub = arr[ly:ly + mk.shape[0], lx:lx + mk.shape[1]]; sub[mk, :3] = rgb[mk]; sub[mk, 3] = 255
    B.st.b = Image.fromarray(arr); d = B.d
    for p, r in (((ax, ay - H), (bx, by - H)), ((ax, ay), (bx, by)), ((ax, ay - H), (ax, ay)), ((bx, by - H), (bx, by))): d.line([B.L(*p), B.L(*r)], fill=INK)
    return fuss


def _sockel(B, a, b, fuss, hoch=5, farbe=None):
    for x in range(int(min(a[0], b[0])) + 1, int(max(a[0], b[0]))):
        y = int(round(fuss(x))); B.d.line([B.L(x, y - hoch), B.L(x, y - 1)], fill=farbe or F.SS3); B.d.point(B.L(x, y - hoch - 1), fill=F.SS5)


def _pfeiler(B, x, yu, H, breit=5):
    """Strebepfeiler aus Sandstein an einer Wand, Fuß (x, yu)"""
    B.R(x - breit, yu - H - 3, x + breit, yu, fill=F.SS2, outline=INK)
    B.d.line([B.L(x - breit + 1, yu - H - 2), B.L(x - breit + 1, yu - 1)], fill=F.SS0); B.d.line([B.L(x + breit - 1, yu - H - 2), B.L(x + breit - 1, yu - 1)], fill=F.SS4)
    for yq in range(int(yu - H) + 5, int(yu) - 1, 7): B.d.line([B.L(x - breit + 1, yq), B.L(x + breit - 1, yq)], fill=F.SS4)
    B.d.polygon([B.L(x - breit - 1, yu - H - 3), B.L(x, yu - H - 11), B.L(x + breit + 1, yu - H - 3)], fill=F.SS1, outline=INK)


@functools.lru_cache(maxsize=2)
def turm(w=134, h=116, TH=190, seed=3):
    """Glockenturm der Kathedrale als eigenes Stück: Grundfläche w × h, Wand TH Pixel hoch, Uhr, Schallfenster mit Glocken, Zinnen, Spitzhelm.
    Was über die Oberkante der Grundfläche ragt, liegt auf top."""
    B = KMB.Bau(w, h, TH + 130)
    tx0, tx1, ty0, yv = 0, w, 0, h
    B.flach(tx0, ty0 - TH, tx1, yv - TH, seed + 4, "stein")
    B.wand(tx0, yv - TH, tx1, yv, "festung", "quader", seed + 5)
    B.quader(tx0, yv - TH, yv, -1); B.quader(tx1 - 1, yv - TH, yv, 1)
    cx = (tx0 + tx1) // 2; d = B.d
    for hh in (58, 108, 150):
        B.R(tx0 - 2, yv - hh - 3, tx1 + 1, yv - hh, fill=F.SS0, outline=F.SS5); B.d.line([B.L(tx0, yv - hh + 1), B.L(tx1 - 1, yv - hh + 1)], fill=F.SS5)
    B.R(tx0 - 2, yv - 6, tx1 + 1, yv - 1, fill=F.SS3, outline=INK)
    B.R(cx - 2, yv - 44, cx + 2, yv - 28, fill=F.SS6); B.R(cx - 34, yv - 36, cx - 31, yv - 24, fill=F.SS6); B.R(cx + 30, yv - 50, cx + 33, yv - 38, fill=F.SS6)
    B.d.ellipse([*B.L(cx - 13, yv - 98), *B.L(cx + 13, yv - 72)], fill=F.SS0, outline=F.SS5)                       # Turmuhr
    B.d.ellipse([*B.L(cx - 10, yv - 95), *B.L(cx + 10, yv - 75)], fill=F.MA0, outline=F.SS5)
    for k in range(12):
        a = k * math.tau / 12; B.d.point(B.L(cx + math.cos(a) * 8, yv - 85 + math.sin(a) * 8), fill=F.MA3)
    B.d.line([B.L(cx, yv - 85), B.L(cx, yv - 92)], fill=INK); B.d.line([B.L(cx, yv - 85), B.L(cx + 5, yv - 83)], fill=INK)
    for sx in (-1, 1):
        KMB.spitzfenster(B, cx + sx * 28, yv - 113, 14, 32)
        px = cx + sx * 30
        KMB.spitzfenster(B, px, yv - 155, 22, 31, glas=F.TU2)                                                     # Schallfenster mit Glocke
        B.d.ellipse([*B.L(px - 6, yv - 174), *B.L(px + 6, yv - 162)], fill=F.BR1, outline=F.BR3); B.R(px - 7, yv - 164, px + 7, yv - 162, fill=F.BR2, outline=F.BR3)
        B.d.point(B.L(px - 3, yv - 171), fill=F.BR0); B.R(px - 1, yv - 162, px + 1, yv - 159, fill=F.BR3)
    B.zinnen(tx0, tx1, yv - TH)
    qq = 16; bx0, bx1, by0, by1 = tx0 + qq, tx1 - qq, ty0 - TH + qq - 4, yv - TH - qq - 2                          # Spitzhelm
    apx, apy = cx, (by0 + by1) // 2 - 84
    B.schatte([(bx1, by1), (bx1 + 40, by1 + 16), (tx1, by1 + 4), (tx1, by0 + 20), (bx1, by0)])
    d = B.d
    d.polygon([B.L(bx0, by0), B.L(bx0, by1), B.L(apx, apy)], fill=F.SS1, outline=INK)
    d.polygon([B.L(bx1, by1), B.L(bx1, by0), B.L(apx, apy)], fill=F.SS4, outline=INK)
    d.polygon([B.L(bx0, by1), B.L(bx1, by1), B.L(apx, apy)], fill=F.SS2, outline=INK)
    for k in range(1, 9):
        t = k / 9; ya = by1 + (apy - by1) * t; xa = bx0 + (apx - bx0) * t; xb = bx1 + (apx - bx1) * t
        d.line([B.L(xa + 1, ya), B.L(xb - 1, ya)], fill=F.SS3)
    d.line([B.L(bx0 + 3, by1 - 2), B.L(apx - 1, apy + 6)], fill=F.SS0)
    d.line([B.L(apx, apy), B.L(apx, apy - 14)], fill=INK, width=2); d.line([B.L(apx - 4, apy - 9), B.L(apx + 5, apy - 9)], fill=INK, width=2)
    d.ellipse([*B.L(apx - 2, apy - 3), *B.L(apx + 3, apy + 2)], fill=F.BR1, outline=INK)
    for ex, ey in ((tx0 + 1, ty0 - TH + 1), (tx1 - 9, ty0 - TH + 1), (tx0 + 1, yv - TH - 12), (tx1 - 9, yv - TH - 12)):      # Eckfialen
        B.R(ex, ey, ex + 7, ey + 9, fill=F.SS1, outline=INK); d.polygon([B.L(ex, ey), B.L(ex + 4, ey - 8), B.L(ex + 8, ey)], fill=F.SS0, outline=INK)
    return B.fertig(30)


# Grundriss (Felder, aus OSM 173542977) und daraus abgeleitete Teile
T0 = (218.6, 77.6)                                                       # Südecke der Westfront (oben im Bild)
R0 = (230.1, 91.65)                                                      # Ecke Westfront / Platzwand
def _p(s, t):                                                            # s Felder von T0 quer (zum Platz), t Felder die Achse entlang zur Apsis
    return (T0[0] + NV[0] * s - U[0] * t, T0[1] + NV[1] * s - U[1] * t)
N1, N2, N3, N4 = _p(10.0, 0), R0, (219.4, 100.07), _p(10.0, 13.6)
APSIS = [N4, (211.0, 95.4), (209.5, 98.8), (212.8, 102.4), (216.9, 102.8), (217.8, 102.1), (218.8, 100.0), N3]
SAKRISTEI = [T0, N1, _p(10.0, 6.6), (215.4, 84.6), (214.4, 83.2), (215.6, 80.8)]
KREUZGANG = [(215.4, 84.6), _p(10.0, 6.6), N4, (211.0, 95.4), (209.4, 92.2), (211.6, 88.0)]
TURM = (210.3, 93.0, 134, 116)                                           # linke obere Ecke (Feld), Breite, Tiefe (Pixel)
TUER = (221.5, 99.12)                                                    # Schwelle des Portals: Unterkante des Türfelds 221 / 98


@functools.lru_cache(maxsize=1)
def _kathedrale(seed=7):
    W, H = (233 - KX0) * 32, (105 - KY0) * 32
    B = KMB.Bau(W, H, 8, rechts=8)
    Q = lambda pts: [q(*p) for p in pts]
    # ---- Anbauten im Süden: Sakristei (gekalktes Flachdach), Kreuzgang-Flügel (Ziegel), dazwischen ein kleiner Hof
    dach(B, Q(SAKRISTEI), "terrasse", seed + 1)
    dach(B, Q(KREUZGANG), "ziegel", seed + 2)
    hof = Q([_p(4.2, 6.0), _p(7.6, 6.0), _p(7.6, 9.4), _p(4.2, 9.4)])
    mk = _maske(B, hof); a = np.asarray(B.st.b).copy()
    a[mk, :3] = F.BO1; a[mk, 3] = 255; B.st.b = Image.fromarray(a)
    B.d.polygon([B.L(*p) for p in hof], outline=INK)
    hx, hy = q(*_p(5.9, 7.7))
    for k in range(-2, 3):
        B.d.line([B.L(hx - 44 + k * 3, hy + k * 22), B.L(hx + 44 + k * 3, hy + k * 22 - 64)], fill=F.BO3)
    B.d.ellipse([*B.L(hx - 9, hy - 7), *B.L(hx + 9, hy + 7)], fill=F.SS1, outline=INK); B.d.ellipse([*B.L(hx - 5, hy - 4), *B.L(hx + 5, hy + 4)], fill=F.TU2)       # Zisterne im Hof
    K.krone(B.st.b, *B.L(hx + 30, hy - 30), seed, 13, "ficus"); K.krone(B.st.b, *B.L(hx - 28, hy + 24), seed + 1, 11, "olive")
    sx, sy = q(*_p(4.0, 2.6))                                                # auf dem Flachdach: Oberlicht mit Ziegelhaube, Kamin, Töpfe
    B.R(sx - 15, sy - 15, sx + 15, sy + 15, fill=F.KA1, outline=INK)
    for i, c in enumerate((P.RT0, P.RT2, P.RT1, P.RT3)):
        pts = [(sx - 13, sy - 13), (sx + 13, sy - 13), (sx + 13, sy + 13), (sx - 13, sy + 13)]
        B.d.polygon([B.L(*pts[i]), B.L(*pts[(i + 1) % 4]), B.L(sx, sy - 4)], fill=c, outline=P.RT3)
    for k, (s, t) in enumerate(((2.2, 0.9), (7.4, 1.6), (6.6, 4.4), (1.6, 3.6))):
        px, py = q(*_p(s, t)); B.R(px - 3, py - 2, px + 3, py + 3, fill=P.T1, outline=P.T3); K.busch(B.st.b, *B.L(px, py - 4), k, 5, P.PINK if k % 2 else None)
    # ---- Schiff: Satteldach über die ganze Länge, Giebelmauern aus Sandstein, Dachreiter mit Glocke an der Westfront
    dach(B, Q([N1, N2, N3, N4]), "ziegel", seed)
    for a_, b_ in ((N1, N2), (N4, N3)):
        B.d.line([B.L(*q(*a_)), B.L(*q(*b_))], fill=INK, width=9); B.d.line([B.L(*q(*a_)), B.L(*q(*b_))], fill=F.SS1, width=7)
        (x0_, y0_), (x1_, y1_) = q(*a_), q(*b_)
        for k in range(1, 12): B.d.line([B.L(x0_ + (x1_ - x0_) * k / 12 - 3, y0_ + (y1_ - y0_) * k / 12 + 2), B.L(x0_ + (x1_ - x0_) * k / 12 + 3, y0_ + (y1_ - y0_) * k / 12 - 2)], fill=F.SS4)
    gx, gy = q(*_p(14.0, 0.75))
    B.R(gx - 11, gy - 26, gx + 11, gy + 2, fill=F.SS1, outline=INK); B.d.polygon([B.L(gx - 13, gy - 26), B.L(gx, gy - 38), B.L(gx + 13, gy - 26)], fill=F.SS0, outline=INK)
    B.d.pieslice([*B.L(gx - 6, gy - 22), *B.L(gx + 6, gy - 8)], 180, 360, fill=F.TU2); B.R(gx - 6, gy - 15, gx + 6, gy - 4, fill=F.TU2)
    B.d.ellipse([*B.L(gx - 4, gy - 16), *B.L(gx + 4, gy - 8)], fill=F.BR1, outline=F.BR3); B.d.line([B.L(gx, gy - 38), B.L(gx, gy - 47)], fill=INK); B.d.line([B.L(gx - 3, gy - 43), B.L(gx + 3, gy - 43)], fill=INK)
    for k, t in enumerate((3.2, 6.4, 9.6)):                                 # Dachgauben auf der Platzseite
        px, py = q(*_p(16.2, t))
        B.R(px - 7, py - 6, px + 7, py + 6, fill=F.KA2, outline=INK); B.R(px - 4, py - 2, px + 4, py + 5, fill=F.TU2)
        B.d.polygon([B.L(px - 9, py - 6), B.L(px, py - 13), B.L(px + 9, py - 6)], fill=P.RT1, outline=P.RT3)
    # ---- Apsis: Vieleck mit Fächerdach, Wände zum Betrachter
    ap = Q(APSIS); mx, my = q(214.7, 98.3)
    farben = (P.RT1, P.RT0, P.RT1, P.RT2, P.RT2, P.RT3, P.RT2, P.RT1)
    for i in range(len(ap)):
        a_, b_ = ap[i], ap[(i + 1) % len(ap)]
        B.d.polygon([B.L(*a_), B.L(*b_), B.L(mx, my)], fill=farben[i], outline=P.RT3)
        for k in range(1, 5):
            t = k / 5; B.d.line([B.L(a_[0] + (mx - a_[0]) * t, a_[1] + (my - a_[1]) * t), B.L(b_[0] + (mx - b_[0]) * t, b_[1] + (my - b_[1]) * t)], fill=P.RT3 if i in (3, 4, 5) else P.RT2)
    B.d.ellipse([*B.L(mx - 4, my - 4), *B.L(mx + 4, my + 4)], fill=F.SS1, outline=INK)
    AH = 44
    for i in (2, 3, 4, 5):
        a_, b_ = ap[i], ap[i + 1]
        if abs(b_[0] - a_[0]) < 3: continue
        fu = wandband(B, a_, b_, AH, seed + 20 + i, "kalk", "putz", ton=(0, 0, 1, 1)[i - 2]); _sockel(B, a_, b_, fu)
        cx = (a_[0] + b_[0]) // 2
        if abs(b_[0] - a_[0]) > 40: KMB.spitzfenster(B, cx, int(fu(cx)) - 9, 10, 24, bunt=True)
    for i in (2, 3, 4, 5, 6):
        x, y = ap[i]; _pfeiler(B, x, y, AH, 4)
    # ---- Platzwand des Schiffs: Strebepfeiler, bunte Spitzbogenfenster, Sockel aus Sandstein
    NH = 66; a_, b_ = q(*N3), q(*N2)
    fu = wandband(B, a_, b_, NH, seed + 30, "kalk", "putz"); _sockel(B, a_, b_, fu, 6)
    for x in range(a_[0] + 2, b_[0] - 1):                                   # Traufgesims
        y = int(round(fu(x))) - NH; B.d.line([B.L(x, y + 1), B.L(x, y + 3)], fill=F.SS1); B.d.point(B.L(x, y + 4), fill=F.SS4)
    tx, ty = q(*TUER)
    n = 6
    for k in range(n + 1):
        x = a_[0] + 4 + k * (b_[0] - a_[0] - 8) / n
        if k < n:
            cx = x + (b_[0] - a_[0] - 8) / n / 2
            if abs(cx - tx) > 50: KMB.spitzfenster(B, cx, int(fu(cx)) - 12, 12, 30, bunt=True)
        if abs(x - tx) > 44: _pfeiler(B, int(x), int(fu(x)), NH - 8)
    B.st.wirf(26)                                                           # Schlagschatten des Baus (ohne Vorhalle und Stufen)
    # ---- Vorhalle mit Portal am Türfeld, kleine Rose, Kreuz, Stufen auf den Platz
    vh = 78
    B.d.polygon([B.L(tx - 40, ty), B.L(tx - 40, ty - vh + 16), B.L(tx, ty - vh - 8), B.L(tx + 40, ty - vh + 16), B.L(tx + 40, ty)], fill=F.SS2, outline=INK)
    for yq in range(ty - vh + 20, ty - 2, 6):
        B.d.line([B.L(tx - 39, yq), B.L(tx + 39, yq)], fill=F.SS3)
        for xq in range(tx - 36 + (yq // 6 % 2) * 7, tx + 38, 14): B.d.line([B.L(xq, yq), B.L(xq, yq + 5)], fill=F.SS3)
    B.d.line([B.L(tx - 39, ty - 1), B.L(tx - 39, ty - vh + 16)], fill=F.SS0)
    KMB.portal(B, tx, ty - 1, 30, 46)
    B.d.ellipse([*B.L(tx - 7, ty - vh + 2), *B.L(tx + 7, ty - vh + 16)], fill=F.SS0, outline=F.SS5); B.d.ellipse([*B.L(tx - 5, ty - vh + 4), *B.L(tx + 5, ty - vh + 14)], fill=P.GL2)
    for c, (dx, dy) in zip((P.RED, P.BLUE, P.YELLOW, P.TEAL), ((-2, -2), (2, -2), (-2, 2), (2, 2))): B.d.point(B.L(tx + dx, ty - vh + 9 + dy), fill=c)
    B.d.line([B.L(tx, ty - vh - 9), B.L(tx, ty - vh - 19)], fill=INK); B.d.line([B.L(tx - 3, ty - vh - 15), B.L(tx + 3, ty - vh - 15)], fill=INK)
    for sxx in (-1, 1):                                                      # Laternen am Portal
        B.R(tx + sxx * 33 - 1, ty - 34, tx + sxx * 33 + 1, ty - 28, fill=F.EI3); B.R(tx + sxx * 33 - 2, ty - 28, tx + sxx * 33 + 2, ty - 22, fill=(250, 240, 190), outline=INK)
    KMB._treppe(B, tx - 34, tx + 34, ty, ty + 27, 3)
    return B.st


def kathedrale(base, top, fenster):
    """Die Kathedrale in ihrem Grundriss; Turm zuletzt (ragt über das Dach)."""
    if not fenster.drin(219, 90, 22): return
    _kathedrale().auf(base, top, *fenster.px(KX0, KY0))
    turm(TURM[2], TURM[3]).auf(base, top, *fenster.px(TURM[0], TURM[1]))


# ---------------------------------------------------------------- Baustelle an der Burg
@functools.lru_cache(maxsize=2)
def _kran(arm=430, winkel=-28.0, hoch=118, seed=0):
    """Turmdrehkran von schräg oben. Anker = Mitte des Fußes. Fuß und unterer Mast in base, Mast, Ausleger und Gegengewicht in top."""
    st = K.Stueck(-180, -hoch - 260, 480, 40)
    gelb, gelb2, gelb3 = (238, 190, 60), (200, 150, 40), (150, 108, 30)
    db = st.db(); L = lambda x, y: (x - st.ox, y - st.oy)
    for sx, sy in ((-1, -1), (1, -1), (-1, 1), (1, 1)): db.line([L(0, 0), L(sx * 22, sy * 12)], fill=F.EI2, width=3)                       # Fußkreuz mit Betonplatten
    for sx, sy in ((-1, -1), (1, -1), (-1, 1), (1, 1)): db.rectangle([*L(sx * 22 - 6, sy * 12 - 4), *L(sx * 22 + 6, sy * 12 + 4)], fill=F.KA4, outline=INK)
    db.rectangle([*L(-9, -24), *L(9, 2)], fill=gelb2, outline=INK)
    dt = st.dt()
    dt.rectangle([*L(-8, -hoch), *L(8, -22)], fill=None, outline=INK)
    for x in (-7, 6): dt.line([L(x, -hoch), L(x, -22)], fill=gelb, width=2)
    for k, y in enumerate(range(-22, -hoch, -12)): dt.line([L(-7, y), L(7, y - 12)] if k % 2 else [L(7, y), L(-7, y - 12)], fill=gelb2)
    dt.rectangle([*L(-13, -hoch - 16), *L(13, -hoch + 4)], fill=gelb, outline=INK); dt.rectangle([*L(-9, -hoch - 12), *L(3, -hoch)], fill=P.GL2, outline=INK)     # Kabine
    a = math.radians(winkel); ux, uy = math.cos(a), math.sin(a); nx, ny = -uy, ux
    ox, oy = 0, -hoch - 8
    def bal(l0, l1, b, farbe):
        p = [(ox + ux * l0 + nx * b, oy + uy * l0 + ny * b), (ox + ux * l1 + nx * b, oy + uy * l1 + ny * b)]
        dt.line([L(*p[0]), L(*p[1])], fill=farbe, width=2)
    dt.line([L(ox - ux * 110, oy - uy * 110), L(ox + ux * arm, oy + uy * arm)], fill=INK, width=13)
    dt.line([L(ox - ux * 109, oy - uy * 109), L(ox + ux * (arm - 1), oy + uy * (arm - 1))], fill=(92, 74, 40), width=11)
    bal(-108, arm - 2, -5, gelb); bal(-108, arm - 2, 4, gelb3)
    for k, l in enumerate(range(-100, arm - 8, 12)):
        s = 1 if k % 2 else -1
        dt.line([L(ox + ux * l + nx * 5 * s, oy + uy * l + ny * 5 * s), L(ox + ux * (l + 12) - nx * 5 * s, oy + uy * (l + 12) - ny * 5 * s)], fill=gelb)
    gx, gy = ox - ux * 92, oy - uy * 92                                                                                                     # Gegengewicht
    dt.polygon([L(gx - ux * 20 - nx * 9, gy - uy * 20 - ny * 9), L(gx + ux * 20 - nx * 9, gy + uy * 20 - ny * 9), L(gx + ux * 20 + nx * 9, gy + uy * 20 + ny * 9), L(gx - ux * 20 + nx * 9, gy - uy * 20 + ny * 9)], fill=F.KA4, outline=INK)
    for k in (-10, 0, 10): dt.line([L(gx + ux * k - nx * 8, gy + uy * k - ny * 8), L(gx + ux * k + nx * 8, gy + uy * k + ny * 8)], fill=F.KA6)
    kx, ky = ox + ux * arm * 0.62, oy + uy * arm * 0.62                                                                                     # Laufkatze, Seil, Haken mit Last
    dt.rectangle([*L(kx - 5, ky - 4), *L(kx + 5, ky + 4)], fill=F.EI2, outline=INK)
    dt.line([L(kx, ky + 4), L(kx, ky + 74)], fill=F.EI3)
    dt.rectangle([*L(kx - 11, ky + 74), *L(kx + 11, ky + 86)], fill=F.SS1, outline=INK); dt.line([L(kx - 10, ky + 80), L(kx + 10, ky + 80)], fill=F.SS4)
    dt.line([L(kx - 9, ky + 74), L(kx, ky + 62)], fill=F.EI3); dt.line([L(kx + 9, ky + 74), L(kx, ky + 62)], fill=F.EI3)
    dt.line([L(ox, oy - 8), L(ox, oy - 30)], fill=gelb2, width=3); dt.line([L(ox, oy - 30), L(ox + ux * arm * 0.55, oy + uy * arm * 0.55 - 2)], fill=F.EI2)       # Turmspitze, Abspannung
    dt.line([L(ox, oy - 30), L(ox - ux * 100, oy - uy * 100 - 2)], fill=F.EI2)
    dt.rectangle([*L(ox + ux * arm - 2, oy + uy * arm - 2), *L(ox + ux * arm + 2, oy + uy * arm + 2)], fill=P.RED, outline=INK)                # Warnlampe an der Spitze
    # Schatten des Auslegers am Boden: um die Höhe nach rechts unten versetzt
    sm = Image.new("1", (st.w, st.h), 0); ds = ImageDraw.Draw(sm); sx0, sy0 = 60, hoch * 0.55 + 8
    ds.line([L(ox - ux * 108 + sx0, oy - uy * 108 + hoch + sy0 - 60), L(ox + ux * arm + sx0, oy + uy * arm + hoch + sy0 - 60)], fill=1, width=7)
    ds.line([L(4, 0), L(sx0, -8 + sy0 - 52)], fill=1, width=6)
    st.s |= np.asarray(sm)
    return st


def kran(base, top, x, y, **kw):
    _kran(**kw).auf(base, top, x, y)


def bauzaun(base, punkte, seed=0, tor=None):
    """Bauzaun aus Gitterfeldern entlang eines Linienzugs (Pixel), Füße aus Beton, jedes dritte Feld mit orangem Netz. tor = Nummer des Felds
    mit Warnschild. Steht auf festen Feldern; gezeichnet in base."""
    d = ImageDraw.Draw(base); hoch = 19; nr = 0
    for (ax, ay), (bx, by) in zip(punkte, punkte[1:]):
        L = math.hypot(bx - ax, by - ay); n = max(1, int(round(L / 30)))
        for k in range(n):
            x0, y0 = ax + (bx - ax) * k / n, ay + (by - ay) * k / n; x1, y1 = ax + (bx - ax) * (k + 1) / n, ay + (by - ay) * (k + 1) / n
            poly = [(x0, y0), (x1, y1), (x1, y1 - hoch), (x0, y0 - hoch)]
            if (nr + seed) % 4 == 1: d.polygon(poly, fill=(236, 150, 70))
            m = max(2, int(math.hypot(x1 - x0, y1 - y0) / 4))
            for j in range(1, m): d.line([(x0 + (x1 - x0) * j / m, y0 + (y1 - y0) * j / m), (x0 + (x1 - x0) * j / m, y0 + (y1 - y0) * j / m - hoch)], fill=F.GE0 if (nr + seed) % 4 != 1 else (250, 190, 120))
            d.line([(x0, y0 - hoch // 2), (x1, y1 - hoch // 2)], fill=F.GE0)
            d.line(poly + [poly[0]], fill=F.GE1)
            if tor == nr:
                cx, cy = (x0 + x1) / 2, (y0 + y1) / 2 - hoch / 2
                d.polygon([(cx, cy - 7), (cx - 7, cy + 5), (cx + 7, cy + 5)], fill=P.YELLOW, outline=INK); d.line([(cx, cy - 3), (cx, cy + 1)], fill=INK); d.point((cx, cy + 3), fill=INK)
            d.rectangle([x0 - 4, y0 - 1, x0 + 4, y0 + 2], fill=F.KA4, outline=INK)
            nr += 1
    d.rectangle([punkte[-1][0] - 4, punkte[-1][1] - 1, punkte[-1][0] + 4, punkte[-1][1] + 2], fill=F.KA4, outline=INK)


def schaelchen(base, x, y, seed=0):
    """Zwei Katzenschälchen an der Hauswand (Wasser, Futter), dazu manchmal ein Karton"""
    d = ImageDraw.Draw(base)
    for k, (dx, f) in enumerate(((0, (96, 160, 214)), (8, (150, 96, 60)))):
        d.ellipse([x + dx - 3, y - 2, x + dx + 3, y + 2], fill=(226, 226, 220) if (seed + k) % 2 else (196, 80, 60), outline=INK); d.ellipse([x + dx - 1, y - 1, x + dx + 1, y], fill=f)
    if seed % 3 == 0: d.rectangle([x + 15, y - 6, x + 26, y + 2], fill=(190, 150, 100), outline=INK); d.line([(x + 15, y - 2), (x + 26, y - 2)], fill=(150, 112, 70))


def kisten(base, x, y, seed=0):
    """Getränkekisten und ein Fass an einer Wand (Lieferung für Lokal und Bar)"""
    d = ImageDraw.Draw(base); farben = ((196, 70, 56), (60, 120, 180), (230, 190, 70), (70, 140, 90))
    for k in range(3 + seed % 2):
        cx, cy = x + (k % 2) * 13, y - (k // 2) * 9
        d.rectangle([cx - 6, cy - 8, cx + 6, cy], fill=farben[(seed + k) % 4], outline=INK); d.line([(cx - 5, cy - 4), (cx + 5, cy - 4)], fill=INK)
        for j in (-3, 0, 3): d.point((cx + j, cy - 6), fill=(240, 240, 230))


def gartenmauer(base, top, x, y, unten, links, rechts, oben=False, seed=0):
    """Gekalkte Gartenmauer am Rand eines festen Hof-Felds (linke obere Ecke x, y): unten die Ansicht (16 Pixel hoch, mit Decksteinen), an den
    Seiten die Mauerkrone von oben. Manche Felder tragen eine Pforte, einen Topf auf der Krone oder Bougainvillea (top)."""
    d = ImageDraw.Draw(base); k0, k1, k2, k3 = F.KA0, F.KA1, F.KA3, F.KA5
    if oben: d.rectangle([x, y, x + 31, y + 5], fill=k1, outline=k3); d.line([(x + 1, y + 1), (x + 30, y + 1)], fill=k0); d.line([(x + 1, y + 6), (x + 30, y + 6)], fill=F.KA4)
    if links: d.rectangle([x, y, x + 5, y + 31], fill=k1, outline=k3); d.line([(x + 1, y + 1), (x + 1, y + 30)], fill=k0)
    if rechts: d.rectangle([x + 26, y, x + 31, y + 31], fill=k1, outline=k3); d.line([(x + 27, y + 1), (x + 27, y + 30)], fill=k0); d.line([(x + 32, y + 2), (x + 32, y + 31)], fill=F.KA5)
    if unten:
        d.rectangle([x, y + 15, x + 31, y + 31], fill=k1, outline=INK)
        d.rectangle([x, y + 13, x + 31, y + 16], fill=F.SS1 if seed % 5 == 0 else k0, outline=k3)
        for i in range(3):                                                      # Flecken, abgeplatzter Putz
            fx, fy = x + 3 + (seed * (i + 3)) % 25, y + 19 + (seed // (i + 2)) % 9
            d.rectangle([fx, fy, fx + 2 + (seed + i) % 3, fy + 1], fill=k2 if (seed + i) % 3 else F.SS2)
        d.line([(x + 1, y + 30), (x + 30, y + 30)], fill=F.KA4)
        if seed % 11 == 3:                                                      # Gartenpforte aus Holz
            f = ((46, 96, 150), (40, 120, 90), (120, 78, 46))[seed % 3]
            d.rectangle([x + 10, y + 12, x + 21, y + 31], fill=f, outline=INK); d.line([(x + 15, y + 13), (x + 15, y + 30)], fill=K.dunkel(f, 0.7)); d.point((x + 19, y + 22), fill=F.BR0)
        elif seed % 7 == 2:                                                     # Topf auf der Mauerkrone
            d.rectangle([x + 13, y + 8, x + 19, y + 13], fill=P.T1, outline=P.T3); K.busch(base, x + 16, y + 6, seed, 5, (P.PINK, P.RED, None)[seed % 3])
        if seed % 9 == 4:                                                       # Bougainvillea hängt über die Mauer
            dt = ImageDraw.Draw(top); rng = N.rnd(seed)
            for _ in range(26):
                px, py = x + rng.uniform(0, 31), y + 6 + rng.uniform(0, 16) * rng.uniform(0.3, 1)
                dt.rectangle([px, py, px + 2, py + 2], fill=((214, 62, 150), (236, 96, 176), (168, 40, 120), (70, 130, 70))[int(rng.integers(0, 4))])


def fleckchen(base, x, y, wx, wy, art, seed=0):
    """Kleinigkeit am Boden (flach, begehbar): moos, laub, riss, nass, deckel. (x, y) Bildpixel, (wx, wy) dieselbe Stelle in Weltpixeln: Das Muster hängt
    nur an den Weltpixeln, damit es in jedem Fenster gleich aussieht."""
    r = 13
    if art == "deckel":                                                                    # Kanaldeckel aus Gusseisen, rund oder eckig
        d = ImageDraw.Draw(base); form = d.ellipse if seed % 2 else d.rectangle
        form([x - 8, y - 7, x + 8, y + 7], fill=F.EI1, outline=F.EI3); form([x - 6, y - 5, x + 6, y + 5], outline=F.EI2)
        for k in (-3, 0, 3): d.line([(x - 4, y + k), (x + 4, y + k)], fill=F.EI2)
        d.point((x - 5, y - 4), fill=F.EI0); d.point((x + 5, y + 4), fill=F.EI3)
        return
    box = (max(0, x - r), max(0, y - r), min(base.width, x + r + 1), min(base.height, y + r + 1))
    if box[2] <= box[0] or box[3] <= box[1]: return
    a = np.array(base.crop(box)); Y, X = np.mgrid[box[1]:box[3], box[0]:box[2]]
    WX, WY = X - x + wx, Y - y + wy
    d = np.hypot(X - x, Y - y) / r; hh = N.hash2(WX, WY, seed + 5)
    if art == "moos":
        lum = a[..., :3].astype(np.int32).sum(2)
        m = (d < 1) & ((hh < 0.3 * (1.1 - d)) | ((lum < 380) & (hh < 0.8)))                # zuerst in den dunklen Fugen
        a[m, :3] = F.MOOS1; a[m & (hh < 0.1), :3] = F.MOOS0
    elif art == "laub":
        m = (d < 1) & (hh < 0.11 * (1.15 - d)); f = N.hash2(WX, WY, seed + 6)
        for j, c in enumerate(((176, 128, 60), (150, 96, 44), (196, 160, 80), (120, 110, 52))): a[m & (f >= j / 4) & (f < (j + 1) / 4), :3] = c
    elif art == "nass":
        m = (np.hypot(X - x, (Y - y) * 1.3) / r + (N.hash2(WX // 4, WY // 4, seed + 7) - 0.5) * 0.5) < 0.8
        a[m, :3] = (a[m, :3] * 0.84 + np.array(P.SHADOW, np.float32) * 0.16).astype(np.uint8)
    else:                                                                                  # Riss: kurzer Zickzack aus einem festen Startwert
        rng = N.rnd(seed * 7919 + wx * 31 + wy * 17); px, py, w = float(x - 9), float(y), rng.uniform(-0.6, 0.6); w0 = w
        for _ in range(int(rng.integers(14, 24))):
            ix, iy = int(round(px)) - box[0], int(round(py)) - box[1]
            if 0 <= ix < a.shape[1] and 0 <= iy < a.shape[0]: a[iy, ix, :3] = (a[iy, ix, :3] * 0.55 + np.array((30, 26, 22)) * 0.45).astype(np.uint8)
            w = w0 + (w + rng.uniform(-0.5, 0.5) - w0) * 0.8; px += math.cos(w); py += math.sin(w)
    base.paste(Image.fromarray(a), box[:2])


def tresen(base, x, y, seed=0):
    """Kleiner Tresen der Dachterrassen-Bar (von oben, mit Front): dunkles Holz, Flaschen, Gläser, zwei Hocker. (x, y) = linke obere Ecke."""
    d = ImageDraw.Draw(base)
    d.rectangle([x, y, x + 46, y + 10], fill=(92, 62, 40), outline=INK); d.rectangle([x, y + 10, x + 46, y + 22], fill=(66, 44, 30), outline=INK)
    d.line([(x + 1, y + 1), (x + 45, y + 1)], fill=(130, 92, 60))
    for k, c in enumerate(((60, 150, 110), (200, 80, 60), (230, 200, 90), (90, 140, 200), (240, 240, 230), (60, 150, 110))):
        d.rectangle([x + 4 + k * 7, y + 3, x + 6 + k * 7, y + 7], fill=c, outline=K.dunkel(c, 0.6))
    for k in range(4): d.line([(x + 6 + k * 11, y + 12), (x + 6 + k * 11, y + 20)], fill=(48, 32, 22))
    for hx in (x + 10, x + 32): d.ellipse([hx - 4, y + 25, hx + 4, y + 31], fill=(60, 60, 66), outline=INK); d.point((hx - 1, y + 27), fill=(130, 130, 140))


def wandstueck(base, x, y, w, h, laden=(126, 46, 62)):
    """Ein Stück Sandsteinwand mit zwei Fenstern samt Läden und Gesims (über einer Ladenfront). (x, y) = linke obere Ecke."""
    d = ImageDraw.Draw(base)
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=F.SS1, outline=INK)
    for k, yy in enumerate(range(y + 6, y + h - 1, 7)):
        d.line([(x + 1, yy), (x + w - 2, yy)], fill=F.SS3)
        for xx in range(x + 6 + (k % 2) * 8, x + w - 2, 16): d.line([(xx, yy - 6), (xx, yy - 1)], fill=F.SS3)
    d.rectangle([x - 1, y - 3, x + w, y], fill=F.SS0, outline=F.SS5)
    for cx in (x + w // 4, x + 3 * w // 4):
        d.rectangle([cx - 5, y + 6, cx + 5, y + 21], fill=P.GL2, outline=F.SS5); d.line([(cx, y + 7), (cx, y + 20)], fill=F.SS4)
        for sx in (-1, 1):
            d.rectangle([cx + sx * 6 - (4 if sx < 0 else 0), y + 6, cx + sx * 6 + (4 if sx > 0 else 0), y + 21], fill=laden, outline=K.dunkel(laden, 0.6))
        d.rectangle([cx - 7, y + 22, cx + 7, y + 23], fill=F.SS0, outline=F.SS5)
