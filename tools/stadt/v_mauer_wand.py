"""Bausteine nur für das Viertel „mauer“ (gehört zu v_mauer.py): der Mauerring in der Aufsicht, wo die Wand vom Betrachter weg zeigt
(breite Brüstung mit Scharten, geböschte Wand von oben, Schatten am Fuß), der Pflanzengürtel davor, Flutlicht am Fuß der sichtbaren Wände.
Alles rechnet in Weltpixeln: gleiche Welt, gleiches Bild in jedem Fenster."""
import functools, math
import numpy as np
from PIL import Image
import scene as S, k_mauern as KM, k_boden as KB

K = KM.K; N = K.N; PAL = K.F
RAMPE = K.RAMPEN["festung"]
TQ = 176            # so weit vor der Kronenlinie reicht der Streifen, der neu gemalt und bepflanzt wird (Pixel)
BR = 13             # Brüstung nach außen (Pixel); nach innen malt das Gerüst 11
NATUR = (S.MAUER, S.HANG, S.FELS, S.GRUEN)


@functools.lru_cache(None)
def zuege():
    """Stadtmauern wie das Gerüst sie zeichnet: Kronenlinie Pk (Weltpixel), Vektor nach außen, Fußlinie Fu, sichtbar je Strecke, echte Höhe in Metern"""
    import render as R
    hoch = {w["id"]: w["hoch"] for w in S.mauern()}
    out = []
    for z in R._mauerzuege():
        if z["art"] != "stadtmauer": continue
        Pk = np.array(z["pts"], float); Hs = np.array(z["hs"], float); sg = 1.0 if z["seite"] == "rechts" else -1.0
        aus = K.gehrung(Pk) * sg
        Fu = Pk + np.stack([aus[:, 0] * Hs * 0.16, Hs], 1)
        e = np.diff(Pk, axis=0); L = np.hypot(e[:, 0], e[:, 1])
        Dm = ((Fu[:-1] - Pk[:-1]) + (Fu[1:] - Pk[1:])) / 2
        vis = (e[:, 0] * Dm[:, 1] - e[:, 1] * Dm[:, 0]) * sg > 1.5 * np.maximum(L, 1e-6)
        out.append(dict(id=z["id"], Pk=Pk, Hs=Hs, aus=aus, Fu=Fu, vis=vis, L=L, cum=np.concatenate([[0.0], np.cumsum(L)]),
                        hm=np.array(hoch[z["id"]], float), sp=int(z["opt"].get("scharten", 0)), seed=int(z["id"]) % 97))
    return out


def _quad(fe, pts):
    """Viereck in Weltpixeln -> (x0, y0, x1, y1 im Fenster, maske, X, Y, g) oder None. Gerastert wird in einem Rahmen, der nur vom Viereck abhängt
    (Ursprung g, ganzzahlig): X, Y und alle Rechnungen darin sind in jedem Fenster Bit für Bit gleich; Punkte dafür als p - g übergeben."""
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    gx0, gy0 = int(math.floor(min(xs))) - 1, int(math.floor(min(ys))) - 1
    gx1, gy1 = int(math.ceil(max(xs))) + 2, int(math.ceil(max(ys))) + 2
    ax, ay, bx, by = max(gx0, fe.x0), max(gy0, fe.y0), min(gx1, fe.x0 + fe.w), min(gy1, fe.y0 + fe.h)
    if bx <= ax or by <= ay: return None
    m = K.poly_maske(gx1 - gx0, gy1 - gy0, [(x - gx0, y - gy0) for x, y in pts])[ay - gy0:by - gy0, ax - gx0:bx - gx0]
    if not m.any(): return None
    Y, X = np.mgrid[ay - gy0:by - gy0, ax - gx0:bx - gx0]
    return ax - fe.x0, ay - fe.y0, bx - fe.x0, by - fe.y0, m, X, Y, np.array((gx0, gy0), float)


def front(fe):
    """bool je Pixel: sichtbare Wandflächen des Rings samt Brüstung (dort malt dieses Modul nicht)"""
    m = np.zeros((fe.h, fe.w), bool)
    for z in zuege():
        Pk, Fu, aus = z["Pk"], z["Fu"], z["aus"]
        for i in np.nonzero(z["vis"])[0]:
            q = _quad(fe, [Pk[i] - aus[i] * 14, Pk[i + 1] - aus[i + 1] * 14, Fu[i + 1] + (5 * np.sign(aus[i + 1][0]), 6), Fu[i] + (-5 * np.sign(aus[i][0]), 6)])
            if q: m[q[1]:q[3], q[0]:q[2]] |= q[4]
    return m


def vorfeld(fe, tief=150):
    """bool je Pixel: Streifen vor dem Fuß der sichtbaren Wände (dort stehen keine Bäume, damit die Wand frei bleibt)"""
    m = np.zeros((fe.h, fe.w), bool)
    for z in zuege():
        Fu = z["Fu"]
        for i in np.nonzero(z["vis"])[0]:
            q = _quad(fe, [Fu[i] + (-24, -8), Fu[i + 1] + (24, -8), Fu[i + 1] + (24, tief), Fu[i] + (-24, tief)])
            if q: m[q[1]:q[3], q[0]:q[2]] |= q[4]
    return m


def rueckseite(base, fe, nur, seed=7):
    """Mauer von oben an allen Strecken, deren Wand nicht zum Betrachter zeigt. nur = bool je Pixel, wo gemalt werden darf.
    Gibt (wand, guertel) zurück: wo jetzt Mauer liegt und der Streifen davor (für Pflanzen)."""
    wand = np.zeros((fe.h, fe.w), bool); guertel = wand.copy()
    a = np.asarray(base).copy(); neu = False
    for z in zuege():
        Pk, aus, sp, sd = z["Pk"], z["aus"], z["sp"], seed + z["seed"]
        for i in np.nonzero(~z["vis"])[0]:
            pa, pb = Pk[i], Pk[i + 1]; qa, qb = pa + aus[i] * TQ, pb + aus[i + 1] * TQ
            q = _quad(fe, [pa, pb, qb, qa])
            if not q: continue
            x0, y0, x1, y1, m, X, Y, g = q
            m = m & nur[y0:y1, x0:x1]
            if not m.any(): continue
            s, t = K.lage(pa - g, pb - g, qa - g, qb - g, X + 0.5, Y + 0.5)
            Li = z["L"][i]; U = z["cum"][i] + s * Li; d = t * TQ
            hm = z["hm"][i] + s * (z["hm"][i + 1] - z["hm"][i])
            Tw = np.clip(hm * 2.6, 20, 62)                                         # Breite der geböschten Wand in der Aufsicht
            ex, ey = (pb - pa) / max(Li, 1e-6); nx, ny = aus[i] + aus[i + 1]; nn = math.hypot(nx, ny) or 1.0
            lit = (-nx - ny) / nn / 1.414                                          # Licht von links oben
            ton = -1 if lit > 0.35 else 1 if lit < -0.35 else 0
            Ui = np.floor(U).astype(np.int64); v = d - BR - 2; vi = np.floor(v).astype(np.int64)
            # ---- geböschte Wand von oben: Quaderlagen längs der Mauer, nach unten dunkler, Wasserfahnen, Moos am Fuß
            row = vi // 3; col = (Ui + (row % 2) * 7) // 13
            tint = N.hash2(col, row, sd + 1)
            ix = 2 + ton + (tint < 0.22).astype(np.int64) - (tint > 0.74)
            ix = ix + ((vi % 3 == 0) & (N.hash2(Ui, vi, sd + 2) < 0.8)) + (((Ui + (row % 2) * 7) % 13 == 0) & (vi % 3 != 0))
            ix = ix + (v > Tw * 0.55) + (v > Tw * 0.85)
            lauf = (N.hash2(Ui // 3, 0, sd + 3) < 0.1) & (v < N.hash2(Ui // 3, 1, sd + 4) * Tw)
            ix = ix + lauf
            rgb = RAMPE[np.clip(ix, 0, 6)]
            moos = (v > Tw - 7) & (N.hash2(Ui // 2, vi // 2, sd + 5) < 0.3)
            rgb[moos] = PAL.MOOS1
            rgb[(v > Tw * 0.3) & (N.fbm(Ui, vi * 3, 40, sd + 6) > 0.7) & ((Ui + vi) % 2 == 0)] = PAL.SS4
            # ---- Kordongesims und Brüstung (Decksteine, Scharten)
            frei = (s * Li > 12) & ((1 - s) * Li > 12)
            rgb[(v >= -2) & (v < -1)] = PAL.SS0; rgb[(v >= -1) & (v < 0)] = PAL.SS5
            br = d < BR
            rgb[br] = PAL.SS1; rgb[br & (Ui % 12 == 0)] = PAL.SS3; rgb[br & (d >= BR - 2)] = PAL.SS2; rgb[br & (d < 1.2)] = PAL.SS0
            rgb[br & (N.hash2(Ui // 4, np.floor(d).astype(np.int64) // 3, sd + 7) < 0.07)] = PAL.SS2
            if sp:
                du = np.abs(((U + sp / 2) % sp) - sp / 2); w = 5 + d * 0.45
                sch = br & frei & (du < w)
                rgb[sch] = PAL.SS3; rgb[sch & (du > w - 1.3)] = PAL.SS5; rgb[sch & (d > BR - 2)] = PAL.SS4
            # ---- Fuß: Schattenfuge, dahinter abgedunkelter Hang
            fuss = v >= Tw
            mw = m & ~fuss
            sub = a[y0:y1, x0:x1]; sub[mw, :3] = rgb[mw]; sub[mw, 3] = 255
            kante = m & fuss & (v < Tw + 2)
            sub[kante, :3] = K.INK[:3]; sub[kante, 3] = 255
            sh = m & (v >= Tw + 2) & (v < Tw + 2 + np.clip(hm * 1.1, 6, 22)) & ~wand[y0:y1, x0:x1]
            sub[sh, :3] = (sub[sh, :3].astype(np.float32) * 0.66 + np.array(K.P.SHADOW, np.float32) * 0.34).astype(np.uint8)
            wand[y0:y1, x0:x1] |= mw | kante
            guertel[y0:y1, x0:x1] |= m & (v >= Tw + 2) & (v < Tw + 120)
            neu = True
    if neu: base.paste(Image.fromarray(a))
    return wand, guertel & ~wand


def flutlicht(fe, abstand=5.0, farbe="warm"):
    """Strahler am Fuß der sichtbaren Wände (die Mauern von Dalt Vila sind nachts angestrahlt): alle `abstand` Felder ein Licht"""
    for z in zuege():
        Fu, cum = z["Fu"], z["cum"]
        for i in np.nonzero(z["vis"])[0]:
            k = math.ceil(cum[i] / (abstand * 32)) * abstand * 32
            while k < cum[i + 1]:
                t = (k - cum[i]) / max(z["L"][i], 1e-6); p = Fu[i] + t * (Fu[i + 1] - Fu[i])
                if fe.x0 - 200 <= p[0] <= fe.x0 + fe.w + 200 and fe.y0 - 200 <= p[1] <= fe.y0 + fe.h + 200:
                    fe.leuchte(p[0] / 32, (p[1] - 10) / 32, "laterne", farbe, r=3.4)
                k += abstand * 32


@functools.lru_cache(None)
def bodenfarben():
    """Farben, die der Boden von Bollwerk und Mauerkrone hat (als r << 16 | g << 8 | b): Was eine andere Farbe trägt, ist ein Ding oder ein Schatten."""
    import render as R
    out = []
    for name in ("bollwerk", "mauerkrone"):
        a = np.zeros((384, 384, 4), np.uint8); a[..., 3] = 255
        KB.fuelle(a, np.ones((384, 384), bool), name, R.SEED, np.tile(np.linspace(0, 90, 384, dtype=np.float32), (384, 1)), 5000, 3000)
        out.append(np.unique(a[..., 0].astype(np.int64) << 16 | a[..., 1].astype(np.int64) << 8 | a[..., 2]))
    return np.union1d(*out)


def bankett(base, fe, nur, breite=40, seed=5):
    """Plattenband hinter der Brüstung (Bankett der Geschütze): Sandsteinplatten längs der Mauer, Stufenkante zur Plattform. nur = wo gemalt werden darf.
    Gemalt wird nur auf blankem Boden: Geschütze, Fernrohre und Schatten, die schon dort liegen, bleiben stehen."""
    a = np.asarray(base).copy(); neu = False
    nur = nur & np.isin(a[..., 0].astype(np.int64) << 16 | a[..., 1].astype(np.int64) << 8 | a[..., 2], bodenfarben())
    for z in zuege():
        Pk, aus = z["Pk"], z["aus"]
        for i in range(len(Pk) - 1):
            pa, pb = Pk[i] - aus[i] * 11, Pk[i + 1] - aus[i + 1] * 11; qa, qb = Pk[i] - aus[i] * (11 + breite), Pk[i + 1] - aus[i + 1] * (11 + breite)
            q = _quad(fe, [pa, pb, qb, qa])
            if not q: continue
            x0, y0, x1, y1, m, X, Y, g = q
            m = m & nur[y0:y1, x0:x1]
            if not m.any(): continue
            s, t = K.lage(pa - g, pb - g, qa - g, qb - g, X + 0.5, Y + 0.5)
            rgb = K.pflaster_rgb(z["cum"][i] + s * z["L"][i], t * breite, seed + z["seed"])
            rgb[t * breite > breite - 2] = PAL.BO3; rgb[t * breite > breite - 1] = PAL.BO4
            sub = a[y0:y1, x0:x1]; sub[m, :3] = rgb[m]; neu = True
    if neu: base.paste(Image.fromarray(a))


@functools.lru_cache(None)
def laternen(schritt=9.0):
    """Mastlaternen entlang der Innenseite des Rings auf Bollwerken und Wehrgang: Feldecken, an die ein festes Feld grenzt -> [(fx, fy)]"""
    import render as R, viertel as V
    D = R.daten(); geh = D["geh"]; kl = D["kl"]; vf = V.feld(); out = []
    for z in zuege():
        Pk, aus, cum = z["Pk"], z["aus"], z["cum"]
        for i in range(len(Pk) - 1):
            L = max(z["L"][i], 1e-6); k = math.ceil((cum[i] + 40) / (schritt * 32)) * schritt * 32
            n = -(aus[i] + aus[i + 1]); n = n / (np.hypot(*n) or 1.0)
            while k < cum[i + 1] - 40:
                p = Pk[i] + (k - cum[i]) / L * (Pk[i + 1] - Pk[i]); k += schritt * 32
                for d in (18, 26, 34, 42, 50):
                    cx, cy = int(round((p[0] + n[0] * d) / 32)), int(round((p[1] + n[1] * d) / 32))
                    if not (1 <= cx < geh.shape[1] - 1 and 1 <= cy < geh.shape[0] - 1): continue
                    if (np.array((cx * 32, cy * 32)) - p) @ n < 13: continue                      # nicht auf oder vor der Brüstung
                    nb = [(cx - 1, cy - 1), (cx, cy - 1), (cx - 1, cy), (cx, cy)]
                    g = [bool(geh[y, x]) for x, y in nb]
                    if all(g) or not any(gi and kl[y, x] in (S.BOLLWERK, S.MAUERKRONE) for gi, (x, y) in zip(g, nb)): continue
                    if any(vf[y, x] != V.MAUER for x, y in nb): continue
                    if all(math.hypot(cx - a, cy - b) > 5 for a, b in out): out.append((cx, cy))
                    break
    return out


def kasematte(base, top, fe, fx0, fx1, fy, tuer_fx, hoehe=40, dach=46, seed=3):
    """Treppenhaus des Museums auf der Mauer: Sandsteinfront mit Rundbogentür über dem Türfeld tuer_fx, vergitterte Fenster, Tafel, Flachdach, Banner (top).
    (fx0…fx1, fy) = Bodenlinie der Front in Feldern."""
    from PIL import ImageDraw
    x0, yb = fe.px(fx0, fy); x1 = fe.px(fx1, fy)[0]; w = x1 - x0; H = hoehe + dach
    if x1 < -60 or x0 > fe.w + 60 or yb < -60 or yb - H > fe.h + 60: return
    Y, X = np.mgrid[0:hoehe, 0:w]
    a = np.zeros((H, w, 4), np.uint8); a[..., 3] = 255
    a[dach:, :, :3] = K.wand_rgb(X, Y, hoehe, seed, 0, "festung", "quader", 0)
    Yd, Xd = np.mgrid[0:dach, 0:w]
    a[:dach, :, :3] = K.pflaster_rgb(Xd, Yd, seed + 2)
    im = Image.fromarray(a); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, w - 1, dach - 1], outline=PAL.SS4); d.rectangle([1, 1, w - 2, dach - 2], outline=PAL.SS0); d.rectangle([2, 2, w - 3, dach - 3], outline=PAL.SS1)
    d.rectangle([4, 4, w - 5, 5], fill=PAL.SS3)
    d.line([(0, dach), (w, dach)], fill=PAL.SS0); d.line([(0, dach + 1), (w, dach + 1)], fill=PAL.SS1); d.line([(0, dach + 2), (w, dach + 2)], fill=PAL.SS5)
    d.rectangle([w - 26, 10, w - 14, 20], fill=PAL.SS2, outline=PAL.SS5); d.rectangle([w - 24, 12, w - 16, 18], fill=PAL.TU2)        # Lüftungsschacht
    tx = fe.px(tuer_fx + 0.5, fy)[0] - x0; bw, bh = 14, 31
    d.pieslice([tx - bw - 4, H - bh - 4 - bw, tx + bw + 4, H - bh - 4 + bw + 8], 180, 360, fill=PAL.SS1, outline=PAL.SS5)             # Bogensteine
    d.rectangle([tx - bw - 4, H - bh + 2, tx + bw + 4, H - 1], fill=PAL.SS1); d.line([(tx - bw - 4, H - bh + 2), (tx - bw - 4, H - 1)], fill=PAL.SS5); d.line([(tx + bw + 4, H - bh + 2), (tx + bw + 4, H - 1)], fill=PAL.SS5)
    for k in range(-3, 4): d.line([(tx + k * 5, H - bh - bw + 1 + abs(k) * 2), (tx + k * 6, H - bh - bw - 3 + abs(k) * 2)], fill=PAL.SS4)
    d.pieslice([tx - bw, H - bh - bw + 4, tx + bw, H - bh + bw + 4], 180, 360, fill=PAL.TU2); d.rectangle([tx - bw, H - bh + 4, tx + bw, H - 1], fill=PAL.TU2)
    d.rectangle([tx - bw + 4, H - bh + 8, tx + bw, H - 1], fill=PAL.TU3); d.rectangle([tx - bw, H - 3, tx + bw, H - 1], fill=PAL.TU0)      # Schwelle, Licht fällt hinein
    d.rectangle([tx - bw, H - bh + 2, tx - bw + 5, H - 1], fill=(122, 86, 52)); d.line([(tx - bw + 5, H - bh + 2), (tx - bw + 5, H - 1)], fill=(74, 50, 30))    # offener Türflügel
    d.point([(tx - bw + 3, H - 14)], fill=PAL.EI0)
    for fx_ in (tx + 52, tx + 98, tx - 50):
        if 12 < fx_ < w - 12:
            d.rectangle([fx_ - 7, H - 30, fx_ + 7, H - 14], fill=PAL.SS5); d.rectangle([fx_ - 5, H - 28, fx_ + 5, H - 15], fill=PAL.TU2)
            for g in (-3, 0, 3): d.line([(fx_ + g, H - 28), (fx_ + g, H - 15)], fill=PAL.EI2)
            d.line([(fx_ - 8, H - 13), (fx_ + 8, H - 13)], fill=PAL.SS0)
    px_ = tx + 26
    d.rectangle([px_ - 7, H - 31, px_ + 7, H - 19], fill=PAL.MA0, outline=PAL.MA3)                                                       # Tafel: Zeichen Kanone, Striche
    d.line([(px_ - 4, H - 27), (px_ + 3, H - 27)], fill=PAL.EI2); d.point([(px_ - 4, H - 26), (px_ - 2, H - 25)], fill=PAL.EI3)
    d.line([(px_ - 4, H - 23), (px_ + 4, H - 23)], fill=PAL.MA3); d.line([(px_ - 4, H - 21), (px_ + 2, H - 21)], fill=PAL.MA3)
    d.rectangle([0, dach, w - 1, H - 1], outline=K.INK); d.line([(0, 0), (0, dach)], fill=K.INK); d.line([(w - 1, 0), (w - 1, dach)], fill=K.INK); d.line([(0, 0), (w - 1, 0)], fill=K.INK)
    # Schlagschatten nach rechts unten, dann das Haus
    sx0, sy0 = x1, yb - hoehe
    b = np.asarray(base).copy()
    for k in range(0, 20, 2):
        ya, ye, xa = max(0, sy0 + k // 2), min(fe.h, yb + k // 2), sx0 + k
        if 0 <= xa < fe.w - 1 and ye > ya:
            seg = b[ya:ye, xa:xa + 2, :3]; b[ya:ye, xa:xa + 2, :3] = (seg.astype(np.float32) * 0.66 + np.array(K.P.SHADOW, np.float32) * 0.34).astype(np.uint8)
    base.paste(Image.fromarray(b))
    K.setze(base, im, x0, yb - H)
    top.paste((0, 0, 0, 0), (max(0, x0), max(0, yb - H), max(0, min(fe.w, x1)), max(0, min(fe.h, yb))))      # die Brüstung, die das Gerüst über das Türfeld nach top legt, weicht dem Haus
    t = Image.new("RGBA", (26, 46)); dt = ImageDraw.Draw(t)                                                                               # Banner über der Tür
    dt.line([(2, 2), (24, 2)], fill=PAL.EI2); dt.rectangle([5, 3, 20, 34], fill=PAL.WR); dt.polygon([(5, 34), (20, 34), (12, 42)], fill=PAL.WR)
    dt.rectangle([5, 3, 20, 34], outline=(120, 40, 34)); dt.ellipse([9, 12, 16, 19], outline=PAL.WG); dt.line([(8, 24), (17, 24)], fill=PAL.WG); dt.line([(8, 27), (17, 27)], fill=PAL.WG)
    K.setze(top, t, x0 + tx - 54, yb - H + dach - 30)
    fe.leuchte(tuer_fx + 0.5, fy - 0.45, "fenster", "warm", b=24, h=26)
    fe.leuchte(tuer_fx - 0.6, fy - 1.0, "laterne", "warm", r=2.4); fe.leuchte(tuer_fx + 1.6, fy - 1.0, "laterne", "warm", r=2.4)


SCHAUM, FLACH, NASS = (236, 246, 242), (86, 178, 190), (104, 94, 80)


def kueste(base, fe, wasser, seed=71):
    """Felsen im flachen Wasser vor der Küste und Schaum an der Uferlinie. wasser = bool je Pixel (Meer dieses Viertels)."""
    from scipy import ndimage as ndi
    if not wasser.any(): return
    alle = fe.klasse == S.WASSER
    nah = ndi.binary_dilation(~alle, iterations=1) if False else None
    dist = ndi.distance_transform_edt(alle)
    zone = wasser & (dist < 150)
    if not zone.any(): return
    ys, xs = np.nonzero(zone.any(1))[0], np.nonzero(zone.any(0))[0]
    y0, y1, x0, x1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1
    Y, X = np.mgrid[y0 + fe.y0:y1 + fe.y0, x0 + fe.x0:x1 + fe.x0]
    dz = dist[y0:y1, x0:x1]; z = zone[y0:y1, x0:x1]
    n = N.fbm(X, Y, 44, seed) + (N.fbm(X, Y, 11, seed + 1) - 0.5) * 0.3
    fels = z & (dz > 5) & (n > 0.635 + dz / 460.0)
    fels = ndi.binary_opening(fels, iterations=2)
    a = np.asarray(base).copy(); sub = a[y0:y1, x0:x1]
    h1 = N.hash2(X, Y, seed + 2); h2 = N.hash2(X // 2, Y, seed + 3)
    ufer = z & (dz < 3.2) & (h1 < 0.75)
    sub[ufer, :3] = SCHAUM
    saum = z & (dz >= 3.2) & (dz < 9) & (N.fbm(X, Y * 3, 16, seed + 4) > 0.56) & (h2 < 0.6)
    sub[saum, :3] = FLACH
    if fels.any():
        ring = ndi.binary_dilation(fels, iterations=9) & ~fels & z
        sub[ring & (h2 < 0.55), :3] = FLACH
        ring2 = ndi.binary_dilation(fels, iterations=3) & ~fels & z
        sub[ring2 & (h1 < 0.8), :3] = SCHAUM
    base.paste(Image.fromarray(a))
    if fels.any():
        voll = np.zeros((fe.h, fe.w), bool); voll[y0:y1, x0:x1] = fels
        KB.fuelle(base, voll, "fels", seed, fe.hoehe, fe.x0, fe.y0)
        a = np.asarray(base).copy(); sub = a[y0:y1, x0:x1]
        kante = fels & ~ndi.binary_erosion(fels)
        unten = fels & ~np.roll(fels, -2, 0) | fels & ~np.roll(fels, -2, 1)
        sub[unten & fels, :3] = NASS; sub[kante, :3] = K.INK[:3]
        base.paste(Image.fromarray(a))


@functools.lru_cache(None)
def platzbaeume(x0, y0, x1, y1, schritt=4):
    """Feldecken auf dem Rand eines Rechtecks (Felder), an denen ringsum Platz liegt: Standorte für Bäume in Baumscheiben -> [(fx, fy)]"""
    import render as R, viertel as V
    D = R.daten(); geh = D["geh"]; kl = D["kl"]; vf = V.feld(); out = []
    rand = [(x, y) for x in range(x0, x1 + 1, schritt) for y in (y0, y1)] + [(x, y) for y in range(y0 + schritt, y1, schritt) for x in (x0, x1)]
    for cx, cy in rand:
        nb = [(cx - 1, cy - 1), (cx, cy - 1), (cx - 1, cy), (cx, cy)]
        if all(geh[y, x] and kl[y, x] == S.PLATZ and vf[y, x] == V.MAUER for x, y in nb): out.append((cx, cy))
    return out


def tore(top, fe, mein):
    """Über jedem Durchgang durch eine abgewandte Mauer läuft die Mauer in top weiter: Wer hindurchgeht, verschwindet darunter (Portal Nou, Tunnel)."""
    import plan, frame as F
    m = np.zeros((fe.h, fe.w), bool)
    for t in plan.TORE:
        fx, fy = F.m2t(*t["knoten"])
        if fe.drin(fx, fy, 8): m |= fe.rechteck(fx - 3, fy - 3, fx + 3, fy + 3)
    m &= mein & fe.begehbar
    if m.any(): rueckseite(top, fe, m)


def felsnasen(base, fe, nur, seed=83):
    """Felsnasen im Hang: Flecken aus blankem Fels mit dunkler Kante nach unten (Stufe). nur = wo sie liegen dürfen. Gibt die Maske zurück."""
    from scipy import ndimage as ndi
    out = np.zeros((fe.h, fe.w), bool)
    if not nur.any(): return out
    ys, xs = np.nonzero(nur.any(1))[0], np.nonzero(nur.any(0))[0]
    y0, y1, x0, x1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1
    Y, X = np.mgrid[y0 + fe.y0:y1 + fe.y0, x0 + fe.x0:x1 + fe.x0]
    n = N.fbm(X, Y * 2, 90, seed) + (N.fbm(X, Y, 13, seed + 1) - 0.5) * 0.22          # quer gestreckt: Bänke entlang der Höhenlinien
    m = ndi.binary_opening(n > 0.68, iterations=3)
    ok = np.pad(ndi.binary_erosion(nur[y0:y1, x0:x1], iterations=5), 1)[1:-1, 1:-1]; ok[[0, -1], :] = False; ok[:, [0, -1]] = False
    lab, k = ndi.label(m)                                                             # nur ganze Flecken: was an Weg, Mauer oder Zonengrenze stieße, entfällt
    if k: m = np.isin(lab, np.setdiff1d(np.arange(1, k + 1), np.unique(lab[m & ~ok])))
    if not m.any(): return out
    out[y0:y1, x0:x1] = m
    KB.fuelle(base, out, "fels", seed, fe.hoehe, fe.x0, fe.y0)
    a = np.asarray(base).copy(); sub = a[y0:y1, x0:x1]
    unten = m & ~np.roll(m, -1, 0); stufe = ndi.binary_dilation(unten, structure=np.ones((5, 1), bool), origin=(-2, 0)) & ~m
    sub[stufe, :3] = (sub[stufe, :3].astype(np.float32) * 0.62 + np.array(K.P.SHADOW, np.float32) * 0.38).astype(np.uint8)
    sub[unten, :3] = K.INK[:3]
    oben = m & ~np.roll(m, 1, 0); sub[oben, :3] = np.minimum(255, sub[oben, :3].astype(np.int16) + 26).astype(np.uint8)
    base.paste(Image.fromarray(a))
    return out


def rundbuehne(base, fe, fx, fy, r=132):
    """Runde Bühne des Parc Reina Sofia in der Aufsicht: drei flache Sitzstufen als Ringe, in der Mitte die hellblau gestrichene Scheibe. Flach, begehbar."""
    from PIL import ImageDraw
    if not fe.drin(fx, fy, 8): return
    x, y = fe.px(fx, fy); d = ImageDraw.Draw(base)
    for k, (rr, f, kante) in enumerate(((r, PAL.BO2, PAL.BO4), (r - 22, PAL.BO1, PAL.BO3), (r - 44, PAL.BO0, PAL.BO3), (r - 66, (168, 206, 222), (104, 150, 176)))):
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=f, outline=kante)
        d.arc([x - rr + 1, y - rr + 1, x + rr - 1, y + rr - 1], 20, 160, fill=kante)                      # Schattenkante der Stufe unten
        if k < 3:
            for g in range(0, 360, 15 if k == 0 else 20 if k == 1 else 30):                             # Plattenfugen der Ringe
                c, s_ = math.cos(math.radians(g)), math.sin(math.radians(g))
                d.line([(x + c * (rr - 21), y + s_ * (rr - 21)), (x + c * (rr - 1), y + s_ * (rr - 1))], fill=kante)
    rr = r - 66
    d.ellipse([x - rr + 6, y - rr + 6, x + rr - 6, y + rr - 6], outline=(196, 224, 236))
    d.line([(x - rr + 10, y), (x + rr - 10, y)], fill=(140, 182, 204)); d.line([(x, y - rr + 10), (x, y + rr - 10)], fill=(140, 182, 204))
