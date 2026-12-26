"""Dächer für tools/stadt/k_haeuser.py: Dachhaut (gekalktes Flachdach, Tonplatten-Terrasse, Kies, Ziegel), Brüstung,
alles, was auf Ibizas Dächern herumsteht (k_haeuser_teile.DACHZEUG), und Ziegelkuppeln."""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from k_haeuser_ibiza import N
import pal_haeuser as C
import k_haeuser_teile as T

DACHARTEN = ('flach', 'terrasse', 'ziegel', 'grau')


def dachflaeche(a, roof, art, st, rng):
    """Dachhaut in das Bildfeld a (H x W x 4, uint8) malen, wo roof (bool) gilt. art: flach, terrasse, ziegel, grau"""
    if not roof.any(): return
    hh, ww = roof.shape
    Y, X = np.arange(hh)[:, None], np.arange(ww)[None, :]                 # breiten sich beim Rechnen von selbst aus
    sd = int(rng.integers(0, 1 << 20))
    rgb = a[..., :3]
    if art == 'ziegel':
        Z = C.ZIEGEL
        ys, xs = np.nonzero(roof)
        if np.ptp(xs) >= np.ptp(ys):                                   # First waagerecht
            mid = np.argmax(roof, axis=0) + roof.sum(axis=0) / 2.0; v = Y - mid[None, :]; u = X
        else:
            mid = np.argmax(roof, axis=1) + roof.sum(axis=1) / 2.0; v = X - mid[:, None]; u = Y
        licht = v < 0
        vi = np.abs(v).astype(int); m4 = u % 4                         # Mönch und Nonne: Rippen den Hang hinunter
        rgb[roof & licht] = Z[1]; rgb[roof & ~licht] = Z[2]
        rgb[roof & licht & (m4 == 1)] = Z[0]; rgb[roof & ~licht & (m4 == 1)] = Z[1]
        rgb[roof & licht & (m4 == 0)] = Z[2]; rgb[roof & ~licht & (m4 == 0)] = Z[3]
        lap = (vi % 7 == 3) & (m4 >= 2)                                # Überdeckung der Ziegel, Reihe für Reihe
        rgb[roof & lap & licht] = Z[2]; rgb[roof & lap & ~licht] = Z[3]
        fleck = N.hash2(u // 4, vi // 7, sd)                           # einzelne ausgebleichte und dunkle Ziegel
        rgb[roof & (fleck < .07) & (m4 >= 2) & licht] = Z[0]; rgb[roof & (fleck > .93) & (m4 >= 1)] = Z[3]
        rgb[roof & (np.abs(v) < 1.3)] = Z[0]; rgb[roof & (v >= 1.3) & (v < 2.3)] = Z[3]
        rgb[roof & ~ndi.binary_erosion(roof)] = Z[3]
        return
    t = {'flach': C.DACH_KALK, 'terrasse': C.DACH_TON, 'grau': C.DACH_GRAU}.get(art, C.DACH_KALK)
    rgb[roof] = t[1]
    if art == 'terrasse':
        z = N.hash2(X // 6, Y // 6, sd + 2)
        rgb[roof & (z < .22)] = t[0]; rgb[roof & (z > .86)] = t[2]
        rgb[roof & ((X % 6 == 0) | (Y % 6 == 0))] = t[2]
        rgb[roof & (N.hash2(X, Y, sd + 3) < .012)] = t[3]
    else:
        v = N.fbm(X, Y, 26, sd, octaves=2)
        rgb[roof & (v > .6)] = t[0]; rgb[roof & (v < .38)] = t[2]
        h1 = N.hash2(X, Y, sd + 1)
        rgb[roof & (h1 < .018)] = t[3]; rgb[roof & (h1 > .985)] = t[0]
        rgb[roof & ((X + sd) % 43 == 0)] = t[2]                        # Bahnen der Dachhaut
        if art == 'grau': rgb[roof & ((Y + sd) % 37 == 0)] = t[2]
    # Brüstung in der Farbe des Putzes, innen ihr Schatten (Licht von links oben)
    p = st['putz']
    e1 = ndi.binary_erosion(roof, iterations=1); e3 = ndi.binary_erosion(roof, iterations=3)
    s3 = e3 & ~np.roll(np.roll(e3, 2, axis=0), 2, axis=1)
    s5 = e3 & ~np.roll(np.roll(e3, 4, axis=0), 4, axis=1) & ~s3
    rgb[s5] = t[2]; rgb[s3] = t[3]
    rgb[roof & ~e3] = p[0]
    rgb[roof & ~e1] = p[1]
    rgb[e3 & ~ndi.binary_erosion(e3)] = p[3]


def dachzeug(im, roof, art, rng, liste=None, menge=1.0):
    """Dachsachen auf das Dach stellen (mit Schatten). liste: Namen aus DACHZEUG in dieser Reihenfolge, sonst Auswahl nach Dachart
    und Fläche. Liefert das neue Bild."""
    e = ndi.binary_erosion(roof, iterations=6)
    if not e.any(): return im
    ys, xs = np.nonzero(e); x0, x1, y0, y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
    if liste is None:
        if art == 'ziegel': namen = ['kamin'] * int(rng.integers(0, 3))
        else:
            k = int(min(9, e.sum() / 1250.0 * menge + rng.random() * 1.6))
            kand = [(nm, v) for nm, v in T.DACHZEUG.items() if (art == 'terrasse' or not v[5]) and (art != 'grau' or nm in ('klima', 'dachluke', 'solarstrom', 'antenne', 'aufbau', 'schuessel'))]
            gew = np.array([v[4] * (3.0 if art == 'terrasse' and v[5] else 1.0) for _, v in kand], float)
            namen = [kand[i][0] for i in rng.choice(len(kand), size=k, p=gew / gew.sum())] if k else []
            namen.sort(key=lambda nm: -T.DACHZEUG[nm][0] * T.DACHZEUG[nm][1])
    else: namen = [nm for nm in liste if nm in T.DACHZEUG]
    occ = np.zeros(roof.shape, bool); plaetze = []
    for nm in namen:
        w, h = T.DACHZEUG[nm][:2]
        if x1 - x0 + 1 < w or y1 - y0 + 1 < h: continue
        for _ in range(16):
            x = int(rng.integers(x0, x1 - w + 2)); y = int(rng.integers(y0, y1 - h + 2))
            if e[y:y + h, x:x + w].all() and not occ[max(0, y - 3):y + h + 3, max(0, x - 3):x + w + 3].any():
                occ[y:y + h, x:x + w] = True; plaetze.append((nm, x, y)); break
    if not plaetze: return im
    a = np.asarray(im).copy(); sh = np.zeros(roof.shape, bool)
    for nm, x, y in plaetze:
        w, h, _, s = T.DACHZEUG[nm][:4]
        if nm == 'antenne':
            for k in range(12): sh[min(roof.shape[0] - 1, y + 21 + k // 2), min(roof.shape[1] - 1, x + 6 + k)] = True
        elif s: sh[y + 1 + s // 2:y + h + s // 2 + 1, x + s:x + w + s] = True
    m = sh & roof
    a[m, :3] = (a[m, :3] * 0.72 + np.array(C.SCHATTEN, np.float32) * 0.28).astype(np.uint8)
    im = Image.fromarray(a); d = ImageDraw.Draw(im)
    for nm, x, y in plaetze: T.DACHZEUG[nm][2](im, d, x, y, rng)
    return im


def kuppel(a, cx, cy, r, seed=0, laterne=True):
    """Ziegelkuppel von oben in das Bildfeld a (H x W x 4): weißer Tambour, Ziegelringe, Licht von links oben, Schatten nach rechts unten."""
    hh, ww = a.shape[:2]
    Y, X = np.mgrid[0:hh, 0:ww]
    dx, dy = X - cx, Y - cy; rr = np.hypot(dx, dy)
    sch = (np.hypot(dx - r * .45, dy - r * .3) <= r + 2) & (rr > r + 2) & (a[..., 3] > 0)
    a[sch, :3] = (a[sch, :3] * 0.7 + np.array(C.SCHATTEN, np.float32) * 0.3).astype(np.uint8)
    a[rr <= r + 2.5, :3] = C.INK; a[rr <= r + 2.5, 3] = 255
    a[rr <= r + 1.5, :3] = C.KALK[1]; a[(rr <= r + 1.5) & (dx + dy > r * .5), :3] = C.KALK[3]
    K = C.KUPPEL
    l = -(dx + dy) / (r * 1.414 + 1e-6) + (1 - rr / (r + 1e-6)) * .35
    ton = np.where(l > .42, 0, np.where(l > -.05, 1, np.where(l > -.5, 2, 3)))
    ring = (rr.astype(int) % 4 == 0)
    ton = np.clip(ton + ring, 0, 3)
    w = np.arctan2(dy, dx); fuge = ((w * rr / 3.0 + (rr.astype(int) // 4) * 1.7).astype(int) % 2 == 0) & ~ring & (N.hash2(X, Y, seed) < .22)
    ton = np.clip(ton + fuge, 0, 3)
    innen = rr <= r
    a[innen, :3] = np.array(K, np.uint8)[ton][innen]
    a[(rr > r - 1) & innen, :3] = K[3]
    if laterne:
        q = max(2.0, r / 5.0)
        a[rr <= q + 1, :3] = C.INK; a[rr <= q, :3] = C.KALK[0]; a[(rr <= q) & (dx + dy > q * .3), :3] = C.KALK[2]
        a[rr <= max(.8, q / 3), :3] = C.ZIEGEL[2]
