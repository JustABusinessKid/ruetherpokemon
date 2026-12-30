"""Die fertige „Naturgewalt“: Berg, Seen und Platz als Bild im Schrägblick, dazu, was die Bildschicht wissen muss (js/park/phase2/massiv.gen.js).
Aufruf: python art/park/phase2/massiv.py. Höhenfeld in 16 Punkten je Feld, im Spiel verdoppelt. Ein Meter Höhe rückt JE_M Felder nach oben; Licht von links oben,
Schatten nach rechts unten wie auf der Karte. Die Schienen kommen aus js/park/phase2/strecke.js (über node): Schluchten, Schatten und verdeckte Stücke stimmen damit."""
import json, math, subprocess
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, distance_transform_edt, map_coordinates

HIER = Path(__file__).resolve().parent; WURZEL = HIER.parents[2]
P, K, X0, Y0, X1, Y1, OBEN = 16, 0.35, 2, 228, 94, 409, 208  # Punkte je Feld, Felder je Meter, Ausschnitt in Feldern, oberste Bildzeile
SONNE = (0.172, 0.086)  # Schatten: Felder je Meter Höhe
W, H = (X1 - X0) * P, (Y1 - Y0) * P
BAHN = json.loads(subprocess.run(["node", "--input-type=module", "-e", f"import {{ BAHN }} from '{(WURZEL / 'js/park/phase2/strecke.js').as_uri()}'; console.log(JSON.stringify(Object.fromEntries(Object.entries(BAHN).map(([k, B]) => [k, {{ S: B.S.map(p => [p.x, p.y, p.h, +B.imTunnel(p)]) }}]))))"], capture_output=True, text=True, check=True).stdout)
z = np.random.default_rng(75)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); xx = X0 + (xx + 0.5) / P; yy = Y0 + (yy + 0.5) / P


def rausch(weit, seed, a=1.0):  # weiches Rauschen, weit in Feldern
    r = np.random.default_rng(seed); n = r.uniform(-1, 1, (int((Y1 - Y0) / weit) + 4, int((X1 - X0) / weit) + 4))
    return a * map_coordinates(n, [(yy - Y0) / weit + 1, (xx - X0) / weit + 1], order=3, mode="nearest").astype(np.float32)


def vieleck(P0):
    m = np.zeros(xx.shape, bool); n = len(P0)
    for i in range(n):
        (ax, ay), (bx, by) = P0[i], P0[(i + 1) % n]
        if ay == by: continue
        m ^= ((ay > yy) != (by > yy)) & (xx < (bx - ax) * (yy - ay) / (by - ay) + ax)
    return m


def ellipse(x, y, a, b, rau=0.12): return ((xx - x) / a) ** 2 + ((yy - y) / b) ** 2 < 1 + wellig * rau * 2


def zellen(gr, seed, streck=1.0):  # Voronoi: Nummer der Zelle, Abstand zur Fuge, Mittelpunkte
    r = np.random.default_rng(seed); nx, ny = int((X1 - X0) / gr) + 3, int((Y1 - Y0) / gr / streck) + 3
    c = np.stack([(np.arange(nx * ny) % nx + r.uniform(-.1, 1.1, nx * ny) - 1) * gr + X0, (np.arange(nx * ny) // nx + r.uniform(-.1, 1.1, nx * ny) - 1) * gr * streck + Y0], 1)
    d, i = cKDTree(c * [1, 1 / streck]).query(np.stack([xx.ravel(), yy.ravel() / streck], 1).astype(np.float32), k=2)
    return i[:, 0].reshape(xx.shape), (d[:, 1] - d[:, 0]).reshape(xx.shape), c


wellig = rausch(2.2, 1)
FUSS = [(9, 262), (12, 246), (24, 239.5), (60, 239.5), (74, 244), (77, 262), (76.5, 288), (75, 297.5), (66, 297), (60, 296), (34, 296), (27, 299), (20, 298), (9.5, 299), (8.5, 280)]
fuss = vieleck([(x, y) for x, y in FUSS]); INNEN = np.where(fuss, distance_transform_edt(fuss) / P + wellig * 0.35, 0)
GIPFEL = [(44, 270, 66, 22), (30, 262, 50, 17), (60, 264, 50, 16), (14, 260, 44, 13), (70, 272, 34, 12), (20, 282, 34, 13)]
NADELN = [(5, 327, 38, 3.4), (30, 401, 27, 5), (90.5, 374, 21, 3.4), (46, 352.5, 9, 3), (17, 352, 5, 3), (40, 376, 13, 4.5), (52, 384, 8, 3), (66, 372, 6, 2.6), (30, 370, 5, 2.4), (84, 344, 6, 2.4), (72, 378, 10, 3)]


def ziel(x, y, d):  # gewünschte Höhe an einem Punkt: erst eine Wand von rund zwanzig Metern, dann Stufen, dann die Gipfel
    h = np.max([a * np.exp(-((x - gx) ** 2 + ((y - gy) * 1.15) ** 2) / (2 * r * r)) for gx, gy, a, r in GIPFEL], 0)
    rand = 20 * np.clip(d / 1.0, 0, 1); return np.minimum(rand + np.clip(d - 5, 0, 99) * 3.4, np.maximum(h, rand))


# Fels in Schollen: jede Scholle eine schräge Platte, dazwischen Kanten
hoch = np.zeros(xx.shape, np.float32); felsig = np.zeros(xx.shape, bool)
for gr, seed, anteil in ((5.2, 11, 0.55), (2.3, 12, 0.45)):
    nr, fuge, c = zellen(gr, seed); r = np.random.default_rng(seed + 50); cx, cy = np.clip(((c[:, 0] - X0) * P).astype(int), 0, W - 1), np.clip(((c[:, 1] - Y0) * P).astype(int), 0, H - 1)
    b = ziel(c[:, 0], c[:, 1], INNEN[cy, cx]) * r.uniform(0.86, 1.1, len(c)); kx, ky = r.uniform(-2.2, 2.2, len(c)), r.uniform(-0.4, 2.6, len(c))
    hoch += anteil * (b[nr] + kx[nr] * (xx - c[nr, 0]) + ky[nr] * (yy - c[nr, 1]))
hoch = np.where(fuss, np.clip(hoch, 17, 70), 0)
nr, fuge, c = zellen(1.5, 13); r = np.random.default_rng(9); kx, ky, kh = r.uniform(-3, 3, len(c)), r.uniform(-1, 3.4, len(c)), r.uniform(0.75, 1.12, len(c))
for x, y, a, rad in NADELN:
    d = np.hypot(c[:, 0] - x, (c[:, 1] - y) * 1.2) / rad; hh = a * np.clip(1.25 - d, 0, 1) ** 0.8 * kh; q = np.hypot(xx - x, (yy - y) * 1.2) < rad * (1 + wellig * 0.12)
    hoch = np.where(q, np.maximum(hoch, np.clip(hh[nr] + kx[nr] * (xx - c[nr, 0]) + ky[nr] * (yy - c[nr, 1]), 1.6, 99)), hoch)
hoch = np.minimum(hoch, np.maximum(0, (yy - 237 - ((xx - 44) / 33) ** 4 * 12 - np.abs(zellen(3.4, 17)[2][zellen(3.4, 17)[0], 0] % 1) * 3.5) / K))  # die Rückseite bleibt so flach, dass sie das Tal dahinter nicht verdeckt

# Terrasse über dem großen Wasserfall und die zweite Stufe
FALL = [(53.5, 58.5, 296.4, 20), (49.5, 53, 286, 44), (27.4, 29, 298.7, 17), (69.4, 71, 292, 22)]  # x von, bis, Fuß der Wand, Höhe
stufe = vieleck([(47, 286), (55, 286), (62, 289), (61, 297.2), (52, 297.2), (47.5, 291)]); hoch = np.where(stufe, 20 + wellig * 0.4, hoch)
bach = (np.abs(xx - np.interp(yy, [286, 290, 296.5], [51.2, 53.5, 56])) < np.interp(yy, [286, 290, 297], [1.8, 1.8, 2.5])) & (yy > 286) & (yy < 296.4)
oben = vieleck([(47.5, 277), (55, 277), (55, 286), (47.5, 286)]); hoch = np.where(oben, 44 + np.maximum(0, 281 - yy) * 1.3 + np.abs(xx - 51.2) * 0.9, hoch); bach |= (np.abs(xx - 51.2) < 1.7) & (yy > 279) & (yy < 286)
hoch = np.where(bach, np.where(yy < 286, 44, 19.4), hoch)
SCHLOT = (42, 282, 44); rs = np.hypot(xx - SCHLOT[0], (yy - SCHLOT[1])); hoch = np.where(rs < 4.6 + wellig * 0.4, np.maximum(hoch, 0) * 0 + SCHLOT[2] - np.clip(rs - 2.6, 0, 9) * 2.4 + wellig, hoch); loch = rs < 2.4

nr, fuge, c = zellen(2.6, 19); r = np.random.default_rng(20); rauh = r.uniform(0, 9, len(c))[nr] + r.uniform(-1.6, 1.6, len(c))[nr] * (xx - c[nr, 0]) + r.uniform(0, 2.4, len(c))[nr] * (c[nr, 1] - yy)
# Schienen schneiden Schluchten; in Tunneln bleibt Fels darüber
for name, r0, luft in (("bahn", 2.1, 3.5), ("felsen", 1.05, 1.6)):
    S = np.array(BAHN[name]["S"]); i = np.arange(0, len(S) - 1, 0.125); S = np.stack([np.interp(i, np.arange(len(S)), S[:, k]) for k in range(4)], 1); S = S[(S[:, 3] < 0.5)], S[(S[:, 3] >= 0.5)]
    for teil, tunnel in zip(S, (False, True)):
        if not len(teil): continue
        d, i = cKDTree(teil[:, :2]).query(np.stack([xx.ravel(), yy.ravel()], 1), distance_upper_bound=r0 + (2.2 if name == 'bahn' else 0.1 if not tunnel else 1.4)); d, i = d.reshape(xx.shape), np.minimum(i, len(teil) - 1).reshape(xx.shape); h = teil[i, 2]
        if tunnel: q = (d < 2.4) & fuss; hoch[q] = np.maximum(hoch[q], h[q] + 6)
        else: q = np.isfinite(d); hoch[q] = np.minimum(hoch[q], np.maximum(0, h[q] - luft + np.clip(d[q] - r0, 0, 9) * 9 + wellig[q] * 0.5))
    for x, y, h, t in BAHN[name]['S']:  # Sichtschneise: Vor einem offenen Stück ragt kein Fels ins Bild
        if t or not 238 < y < 296: continue
        a, b, c0 = int((x - 0.9 - X0) * P), int((x + 0.9 - X0) * P), int((y + 0.4 - Y0) * P); s = np.s_[c0:c0 + 26 * P, max(0, a):b]; hoch[s] = np.minimum(hoch[s], np.maximum(0, (yy[s] - (y - K * h) - 0.7) / K - np.maximum(0, rauh[s]) * np.clip((yy[s] - y - 1.5) / 2, 0, 1)))
BEETE = [(30, 317, 5, 2.4), (45, 315, 4, 2), (61, 315, 5.2, 2.3), (17, 318, 3.6, 2.6), (38, 326, 5.5, 2.4), (55, 326, 6, 2.4), (72, 322, 3, 5), (23, 327, 4, 2)]
beet = np.zeros(xx.shape, bool)
for q in BEETE: beet |= ellipse(*q)
nr, fuge, c = zellen(1.0, 14); r = np.random.default_rng(15); hh = np.where(r.random(len(c)) < 0.3, r.uniform(1.6, 4.6, len(c)), 0)[nr]; hoch = np.where(beet & (distance_transform_edt(beet) / P > 0.7), np.maximum(hoch, hh * (fuge > 0.12)), hoch)
felsig = hoch > 1.4

# Wasser, Platz, Wege
SEEN = [(41, 237.8, 11, 2), (5.2, 291, 2.4, 6), (46, 372, 31, 19), (12, 377, 9, 8), (74, 398, 12, 6), (60, 349, 13, 4.6), (56, 299.4, 6, 3.1), (13.5, 303, 6.8, 4), (71, 300.6, 5, 2.8)]
nass = np.zeros(xx.shape, bool)
for q in SEEN: nass |= ellipse(*q)
nass &= ~felsig; wasser = nass | (bach & (hoch > 10))
INSELN = [(10, 302.4), (13.4, 304.2), (16.6, 302.2)]
insel = np.zeros(xx.shape, bool)
for x, y in INSELN: insel |= ((xx - x) / 1.25) ** 2 + ((yy - y) / 0.85) ** 2 < 1 + wellig * 0.15
nass &= ~insel; wasser &= ~insel
platz = vieleck([(8, 306), (20, 304), (30, 302), (62, 302), (77, 303.5), (78, 262), (81, 255), (85.5, 270), (86, 334), (66, 341), (40, 342), (32, 334), (14, 330), (9, 320)]) | (vieleck([(6, 304), (80, 298), (80, 312), (6, 312)]) & ~felsig)
platz &= INNEN < 0.3; rand_p = distance_transform_edt(platz) / P + wellig * 0.7; platz = (rand_p > 0.5) & ~nass & ~beet
gelaende = vieleck([(3.6, 230), (60, 232.5), (84, 236.6), (81, 246), (80.5, 268.5), (86.2, 270), (86.6, 300), (86, 336), (91.8, 352), (92.6, 407), (3.6, 407)]); grenze = distance_transform_edt(gelaende) / P + rausch(1.1, 5, 0.5)
da = (grenze > 0.55) | felsig | nass

# Schatten: das Gelände auf sich selbst, die Schienen auf das Gelände
dunkel = np.zeros(xx.shape, np.float32)
for dz in np.arange(1.5, 64, 1.5):
    sx, sy = int(round(SONNE[0] * dz * P)), int(round(SONNE[1] * dz * P)); q = np.zeros_like(hoch); q[sy:, sx:] = hoch[:H - sy or None, :W - sx or None]; dunkel = np.maximum(dunkel, (q > hoch + dz).astype(np.float32))
dunkel = gaussian_filter(dunkel, 1.2)
schiene = np.zeros(xx.shape, np.float32)
for name, br in (("bahn", 0.62), ("felsen", 0.42)):
    for x, y, h, t in BAHN[name]["S"]:
        if t: continue
        for dz in np.arange(0, h + 1, 0.5):
            ix, iy = int((x + SONNE[0] * dz - X0) * P), int((y + SONNE[1] * dz - Y0) * P)
            if not (0 <= ix < W and 0 <= iy < H) or hoch[iy, ix] >= h - dz: break
        n = int(br * P); s = np.s_[max(0, iy - n):iy + n, max(0, ix - n):ix + n]; schiene[s] = np.maximum(schiene[s], (np.hypot(xx[s] - X0 - ix / P, yy[s] - Y0 - iy / P) < br) * 0.5)

# ---------- Farben je Geländepunkt ----------
gy, gx = np.gradient(gaussian_filter(hoch, 0.7), 1 / P * 1.28); nz = 1 / np.sqrt(1 + gx * gx + gy * gy)
licht = np.clip((0.62 * gx + 0.10 * gy) * nz * 1.0 + 0.72 * nz, 0, 1.15)  # nach links gekippte Flächen hell
korn = z.uniform(-1, 1, xx.shape).astype(np.float32); grob = np.repeat(np.repeat(z.uniform(-1, 1, (H // 3 + 1, W // 5 + 1)), 3, 0), 5, 1)[:H, :W]
RAMPE = np.array([(38, 42, 54), (62, 66, 80), (90, 91, 101), (120, 117, 118), (148, 142, 135), (174, 166, 151), (199, 190, 170), (224, 216, 196)], np.float32)
MOOS = np.array([(38, 62, 46), (54, 86, 50), (74, 112, 56), (98, 140, 64), (126, 166, 78), (152, 190, 92)], np.float32)
WIESE = np.array([(112, 150, 74), (132, 172, 82), (150, 190, 94), (168, 204, 108)], np.float32)
PLATTE = np.array([(118, 110, 98), (146, 137, 122), (166, 157, 140), (182, 173, 155)], np.float32)


def stufen(R, v): return R[np.clip(np.floor(v + (korn * 0.42)), 0, len(R) - 1).astype(int)]


schoen = rausch(3.5, 21); bild = stufen(WIESE, 1.9 + schoen * 1.2)
flecken = rausch(1.3, 22) + rausch(5, 23); kies = (flecken > 0.75) & ~platz; bild[kies] = stufen(PLATTE, 1.6 + schoen)[kies]
nr2, fuge2, c2 = zellen(1.35, 31); ton = np.random.default_rng(3).uniform(0.9, 3.4, len(c2)); q = stufen(PLATTE, ton[nr2] + 0.1); q[fuge2 < 0.09] = (104, 98, 84); moosig = (fuge2 < 0.16) & (schoen > 0.1); q[moosig] = (118, 142, 78); bild[platz] = q[platz]
saum = (rand_p > 0.5) & (rand_p < 0.75) & platz; bild[saum] = (110, 102, 88); s = beet & (distance_transform_edt(beet) / P < 0.32); bild[s] = stufen(RAMPE, 5.2 + grob)[s]
v = licht * 7.4 + 0.2 + grob * 0.42; fels = stufen(RAMPE, v); gras = (nz > 0.42) & (rausch(1.6, 24) + rausch(6, 25) * 0.8 > 0.15) & (hoch < 48); m = stufen(MOOS, licht * 5.6 + 0.2 + grob * 0.3); fels[gras] = m[gras]; bild[felsig] = fels[felsig]
tief = np.clip(distance_transform_edt(wasser) / P, 0, 4); WASSER = np.array([(142, 222, 226), (74, 180, 204), (42, 142, 182), (28, 108, 152), (22, 84, 126)], np.float32); w = stufen(WASSER, tief * 1.35 + rausch(1.2, 26) * 0.5 + rausch(0.5, 27) * 0.35 + rausch(5, 28) * 0.6); bild[wasser] = w[wasser]
ufer = nass & (tief < 0.16); bild[ufer] = (228, 246, 244); nah = distance_transform_edt(~nass) / P; s = (nah > 0) & (nah < 0.35) & ~felsig & ~insel; bild[s] = (92, 88, 78)
bild[insel] = stufen(RAMPE, 5 + grob)[insel]
bild *= (1 - 0.42 * dunkel * (~wasser | (hoch > 3)))[..., None] * np.array([1, 1.02, 1.1]) ** dunkel[..., None]; bild *= (1 - schiene)[..., None]; bild[loch] = (14, 16, 22)

# ---------- Schrägblick: je Bildpunkt der vorderste Geländepunkt ----------
SH = (Y1 - OBEN) * P; aus = np.zeros((SH, W, 4), np.float32); quelle = np.full((SH, W), -1, np.int32); hz = np.zeros((SH, W), np.float32); kante = np.full(W, SH, np.int32); sp = np.arange(W)
oy = (Y0 - OBEN) * P; f = np.round(np.arange(H)[:, None] + oy - hoch * K * P).astype(np.int32)
for y in range(H - 1, -1, -1):
    zu = np.minimum(np.maximum(f[y], 0), kante); n = int((kante - zu).max(initial=0))
    for j in range(n):
        s = zu + j; ok = (s < kante) & da[y]
        if not ok.any(): break
        i = sp[ok]; t = s[ok]; quelle[t, i] = y; hz[t, i] = (y + oy - t) / (K * P); aus[t, i, :3] = bild[y, i]; aus[t, i, 3] = 255
    kante = np.minimum(kante, zu)
# Wände: Was unter der Kante liegt, bekommt Schichten, Klüfte und Licht nach der Himmelsrichtung der Wand
Q = np.maximum(quelle, 0); wand = (quelle >= 0) & (hoch[Q, sp] - hz > 0.9); tiefe = hoch[Q, sp] - hz
links = np.roll(Q, 3, 1) - np.roll(Q, -3, 1)  # Wand dreht sich nach Westen (hell) oder Osten (dunkel)
X = np.broadcast_to(X0 + (sp + 0.5) / P, Q.shape); br = np.random.default_rng(6); kluft = np.concatenate([np.full(br.integers(3, 17), br.uniform(-1, 1)) for _ in range(W // 5)])[:W]
schicht = np.sin(hz * 1.1 + np.sin(X * 0.7) * 1.8 + kluft * 2.4); vw = 4.2 + np.clip(links / 6.0, -1.8, 1.6) + schicht * 0.45 + kluft * 0.55 - np.clip(tiefe / 40, 0, 0.8) + z.uniform(-0.45, 0.45, Q.shape); vw -= (np.abs(np.roll(kluft, 1) - kluft) > 0.8) * 1.3; vw += (tiefe < 2) * 1.0
wf = RAMPE[np.clip(np.floor(vw), 0, 7).astype(int)]; moosw = (np.sin(X * 2.1 + hz * 0.35) + z.uniform(-.8, .8, Q.shape) > 1.25) & (schicht > 0.2); wf[moosw] = MOOS[np.clip(np.floor(vw - 1), 0, 5).astype(int)][moosw]
wsch = dunkel[np.minimum(Q + 2, H - 1), sp]; wf *= (1 - 0.3 * wsch)[..., None]
an_fels = felsig[Q, sp] | (hoch[Q, sp] > 1.4); aus[wand & an_fels, :3] = wf[wand & an_fels]
# Tinte: Tiefensprung nach oben oder zur Seite
da2 = quelle >= 0; tinte = np.zeros(Q.shape, bool)
for ax, sh in ((0, 1), (1, 1), (1, -1)):
    n = np.roll(Q, sh, ax); g = np.where(np.roll(da2, sh, ax), Q - n, 99); tinte |= da2 & (~(wand & np.roll(wand, 1, 0) & np.roll(wand, 2, 0)) | (ax == 1)) & (g > (22 if ax == 0 else 20)) & (hz + 1 > 0) & (hoch[Q, sp] > 2)
aus[tinte, :3] = (24, 30, 34)

# ---------- Nadelbäume: für den Maßstab ----------
def baum(bx, by, gr, r):
    iy, ix = int((by - Y0) * P), int((bx - X0) * P); s = int(by * P - OBEN * P - hoch[iy, ix] * K * P); q = quelle[min(SH - 1, max(0, s)), ix]
    if abs(q - iy) > 14: return
    h = int(gr * 32)
    for j in range(h):
        b = int((j / h) ** 0.9 * gr * 8.5 * (0.6 + 0.4 * ((j % 8) / 7))) + 1; y = s - h + j - 3
        if not 0 <= y < SH: continue
        for i in range(-b, b + 1):
            if not 0 <= ix + i < W: continue
            t = 0 if abs(i) == b or j % 8 == 7 and r.random() < 0.5 else 1 + (i < 0) + (r.random() < 0.3); aus[y, ix + i] = (*[(22, 44, 40), (34, 78, 58), (52, 108, 70), (84, 142, 84)][t], 255)
    aus[s - 4:s, max(0, ix - 1):ix + 2] = (72, 48, 34, 255)


r = np.random.default_rng(44); frei_b = ~wasser & ~insel & ~platz & da & (distance_transform_edt(~platz) / P > 1.2) & (nz > 0.5) & ~loch; mitte = {k: np.array([(p[0], p[1]) for p in v["S"]]) for k, v in BAHN.items()}; baeume = []
while len(baeume) < 120:
    x, y = r.uniform(X0 + 2, X1 - 3), r.uniform(Y0 + 10, Y1 - 4); iy, ix = int((y - Y0) * P), int((x - X0) * P)
    if not frei_b[iy, ix] or hoch[iy, ix] > 40 or min(np.hypot(m[:, 0] - x, m[:, 1] - y).min() for m in mitte.values()) < 2.2 or any(math.hypot(x - a, y - b) < 1.3 for a, b, _ in baeume): continue
    baeume.append((x, y, r.uniform(0.8, 1.5)))
r2 = np.random.default_rng(8); baeume += [(q[0] + r2.uniform(-.55, .55) * q[2], q[1] + r2.uniform(-.4, .4) * q[3], r2.uniform(0.8, 1.3)) for q in BEETE for _ in range(3)]
for x, y, gr in sorted(baeume, key=lambda b: b[1]): baum(x, y, gr, r)

# ---------- Eingänge in der Vorderwand ----------
def maul(x, fuss_y, w, h, innen, rand=0.45):  # Bogen im Fels; innen: (oben, unten) Farben
    for iy in range(int((fuss_y - h - 1 - OBEN) * P), int((fuss_y - OBEN) * P)):
        for ix in range(int((x - w / 2 - 1 - X0) * P), int((x + w / 2 + 1 - X0) * P)):
            fx, fy = X0 + ix / P, OBEN + iy / P; k = 0.09 * math.sin(fx * 2.3 + fy * 1.7) + 0.05 * math.sin(fx * 5 - fy * 3); u = abs(fx - x) / (w / 2); o = (fuss_y - fy) / h; d = (u ** 2.4 + max(0, o) ** 2.4) + k
            if d < 1: t = o * 0.9 + 0.06 * math.sin(fx * 9); c = [innen[1][j] + (innen[0][j] - innen[1][j]) * min(1, max(0, t)) for j in range(3)]; aus[iy, ix, :3] = [int(v / 9) * 9 for v in c]
            elif d < 1 + rand / min(w, h) * 2: aus[iy, ix, :3] = (24, 30, 34) if d < 1 + 0.12 / min(w, h) * 2 else RAMPE[int(5 + (fx < x) - (int(fx * 2.4 + fy * 1.7) % 3 == 0) * 2)]


MAEULER = [(71, 298.6, 6.4, 5.2, ((10, 14, 24), (30, 120, 132))), (13.4, 299.5, 8.2, 4.9, ((22, 14, 14), (146, 86, 40))), (47, 296.2, 2.6, 3.6, ((8, 9, 13), (20, 22, 30))), (64.4, 297, 1.5, 3.9, ((12, 12, 16), (120, 84, 48)))]
for q in MAEULER: maul(*q)

# ---------- Ausgabe ----------
im = Image.fromarray(np.clip(aus, 0, 255).astype(np.uint8))
stuecke = []
for cy in range(0, SH, 512):
    for cx in range(0, W, 512):
        c = im.crop((cx, cy, min(cx + 512, W), min(cy + 512, SH)))
        if c.getextrema()[3][1]: c.save(HIER / f"massiv-{cx // 512}-{cy // 512}.webp", quality=90, method=6); stuecke.append([cx // 512, cy // 512, c.width, c.height])
fest = (felsig | nass | insel | beet)
def zeile(y):  # Läufe fester Felder: ein Feld ist fest, wenn ein Drittel davon Fels oder Wasser ist
    q = fest[(y - Y0) * P:(y - Y0 + 1) * P].reshape(P, -1, P).mean((0, 2)) > 0.34; l = []; a = None
    for i, v in enumerate([*q, False]):
        if v and a is None: a = i
        if not v and a is not None: l.append([a + X0, i - 1 + X0]); a = None
    return l
def bahndaten(S):  # je zehntem Punkt der Boden darunter; dazu die verdeckten Stücke in Punktnummern
    boden, zu, a = [], [], None
    for i, (x, y, h, t) in enumerate(S):
        ix, iy = int((x - X0) * P), int((y - Y0) * P); g = float(hoch[iy, ix]); s = int((y - OBEN - h * K) * P); q = quelle[min(SH - 1, max(0, s)), ix]; v = bool(t) or g > h + 1 or (q > iy + 10 and s > 0)
        if i % 10 == 0: boden.append(round(g))
        if v and a is None: a = i
        if not v and a is not None:
            if i - a > 5: zu.append([a, i - 1])
            a = None
    if a is not None: zu.append([a, len(S) - 1])
    return {"boden": boden, "zu": zu}
# Zwölf Gipfelzimmer: Fenster in Wänden weit oben, mit Abstand
r = np.random.default_rng(12); kand = np.argwhere(wand & (hz > 34) & (tiefe > 3) & (tiefe < 14) & (np.abs(links) < 5)); r.shuffle(kand); fenster = []
for y, x in kand:
    fx, fy = X0 + x / P, OBEN + y / P
    if all(math.hypot(fx - a, (fy - b) * 1.3) > 2.6 for a, b in fenster) and abs(fx - 51.2) > 3: fenster.append([round(fx, 2), round(fy, 2)])
    if len(fenster) == 12: break
gen = dict(oben=OBEN, links=X0, stuecke=stuecke, fest=[[y, zeile(y)] for y in range(Y0, Y1) if zeile(y)], schienen={k: bahndaten(v["S"]) for k, v in BAHN.items()}, faelle=[[a, b, round(y - h * K, 2), round(y - (0 if i != 1 else 20) * K, 2)] for i, (a, b, y, h) in enumerate(FALL)], schlot=[SCHLOT[0], round(SCHLOT[1] - SCHLOT[2] * K, 2)], fenster=fenster, inseln=INSELN, seen=SEEN)
(WURZEL / "js/park/phase2/massiv.gen.js").write_text("// Erzeugt von art/park/phase2/massiv.py, nicht von Hand ändern\nexport default " + json.dumps(gen, separators=(",", ":")) + ";\n", encoding="utf8", newline="\n")
print("Stücke", len(stuecke), "KB", sum((HIER / f"massiv-{a}-{b}.webp").stat().st_size for a, b, *_ in stuecke) // 1024, "Fenster", len(fenster), "Gipfel", round(float(hoch.max()), 1), "verdeckt", {k: v["zu"] for k, v in gen["schienen"].items()})
import sys
if len(sys.argv) > 1: im.save(sys.argv[1])
