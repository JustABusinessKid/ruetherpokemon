"""Fassaden von vorn für tools/stadt/k_haeuser.py: verputzte Wand mit Fenstern, Balkonen, Türen (`fassade`) und das Erdgeschoss
als Laden, Lokal oder Bar (`front_bild`). Gezeichnet wird ein gerader Streifen; k_haeuser.py legt ihn an die Unterkante des Grundrisses."""
import numpy as np
from PIL import Image, ImageDraw
from k_haeuser_ibiza import N, P
import pal_haeuser as C
import k_haeuser_teile as T

AT = 4           # Attika: Pixel Wand über dem obersten Geschoss
EG, OG = 30, 22  # Pixel je Erdgeschoss und Obergeschoss (von vorn, gestaucht)
VOR = 22         # Pixel unter der Bodenlinie für Auslage und Markise
OBEN = 18        # Pixel über dem Erdgeschoss, die ein Hängeschild brauchen darf
INK = C.INK

# Art: g Gruppe, z Zeichen, m Markise (Farbe, Streifen), a Auslagen, w Farben der Ware, t Lokaltyp (offen, theke)
ARTEN = {
    'souvenir': dict(g='laden', z='sonne', m=(C.GELB, C.WEISS), a=['postkarten', 'koerbe', 'huete', 'kleider'], w=[P.BLUE, P.YELLOW, P.RED, P.TEAL, P.WH0]),
    'keramik': dict(g='laden', z='vase', m=(C.BLAU, None), a=['keramik', 'kuebel', 'keramik'], w=[C.BLAU[1], P.WH0, C.TOPF[1], C.TUERKIS[1]]),
    'mode': dict(g='laden', z='hemd', m=(C.WEISS, None), a=['kleider', 'huete', 'kleider'], w=C.STOFFE),
    'schmuck': dict(g='laden', z='ring', m=(C.WEINROT, None), a=['vitrine', 'kuebel'], w=[C.MESSING[0], C.TUERKIS[1], P.WH0, C.MESSING[1]]),
    'leder': dict(g='laden', z='tasche', m=(C.DUNKELHOLZ, None), a=['taschen', 'koerbe', 'taschen'], w=[C.HOLZ[1], C.DUNKELHOLZ[1], C.HOLZ[0], C.ROT[1]]),
    'hut': dict(g='laden', z='hut', m=(C.GRUEN, C.WEISS), a=['huete', 'koerbe', 'huete'], w=[C.STROH[1], C.STROH[0], P.WH0, C.STROH[2]]),
    'galerie': dict(g='laden', z='rahmen', m=None, a=['bilder', 'kuebel', 'bilder'], w=[P.BLUE, P.ORANGE, P.PINK, P.M2, P.YELLOW]),
    'likör': dict(g='laden', z='flasche', m=(C.GRUEN, None), a=['flaschen', 'fass', 'flaschen'], w=[(46, 96, 62), C.GELB[1], (150, 40, 50), (92, 56, 30)]),
    'markt': dict(g='laden', z='korb', m=(C.GRUEN, C.WEISS), a=['obst', 'kisten', 'obst', 'koerbe'], w=[P.ORANGE, P.RED, (120, 180, 70), P.YELLOW]),
    'decke': dict(g='laden', z='stern', m=(C.ORANGE, C.WEISS), a=['decken', 'kleider', 'koerbe'], w=C.STOFFE),
    'fisch': dict(g='lokal', z='fisch', m=(C.BLAU, C.WEISS), a=['tafel', 'kisten', 'karte'], t='offen'),
    'paella': dict(g='lokal', z='pfanne', m=(C.GELB, C.ROT), a=['karte', 'kuebel', 'tafel'], t='offen'),
    'tapas': dict(g='lokal', z='tapas', m=(C.WEINROT, None), a=['fass', 'tafel', 'fass'], t='offen'),
    'pizza': dict(g='lokal', z='pizza', m=(C.GRUEN, C.WEISS), a=['karte', 'kuebel', 'tafel'], t='offen'),
    'eis': dict(g='lokal', z='eis', m=(C.ROSA, C.WEISS), a=['eistuete', 'tafel'], t='theke', w=[C.ROSA[1], C.MINZE[1], (250, 240, 214), (120, 80, 60), P.YELLOW, C.BOUG[0]]),
    'bäckerei': dict(g='lokal', z='brot', m=(C.HOLZ, C.WEISS), a=['tafel', 'koerbe'], t='theke', w=[C.STROH[1], C.HOLZ[1], C.STROH[2], C.HOLZ[0]]),
    'saft': dict(g='lokal', z='orange', m=(C.ORANGE, C.MINZE), a=['obst', 'tafel'], t='theke', w=[P.ORANGE, P.YELLOW, (120, 180, 70), P.RED]),
    'imbiss': dict(g='lokal', z='burger', m=(C.ROT, C.GELB), a=['tafel', 'tischchen', 'kisten'], t='theke', w=[P.RED, P.YELLOW, C.HOLZ[1], P.WH0]),
    'fein': dict(g='lokal', z='besteck', m=(C.NACHT, None), a=['kuebel', 'karte', 'kuebel'], t='offen'),
    'bodega': dict(g='lokal', z='fass', m=None, a=['fass', 'flaschen', 'fass', 'tafel'], t='offen'),
    'cocktail': dict(g='bar', z='glas', a=['stapel', 'kuebel', 'stapel']),
    'pub': dict(g='bar', z='krug', a=['fass', 'stapel', 'fass']),
    'live': dict(g='bar', z='note', a=['kisten', 'stapel', 'kisten']),
    'tanz': dict(g='bar', z='kugel', a=['seil', 'kuebel']),
    'hotel': dict(g='hotel', z='bett', m=(C.WEINROT, None), a=['kuebel', 'kuebel']),
}
ALIAS = {'likoer': 'likör', 'baeckerei': 'bäckerei', 'dach': 'cocktail', 'strand': 'cocktail', 'bar': 'cocktail', 'laden': 'souvenir', 'lokal': 'tapas'}
ANSTRICH = [C.BLAU, C.GRUEN, C.HOLZ, C.DUNKELHOLZ, C.WEISS, C.TUERKIS, C.WEINROT]


def art_von(art):
    """Angaben zu einer Front-Art; unbekannte Arten bekommen die Front eines Souvenirladens."""
    art = ALIAS.get(art, art)
    return art if art in ARTEN else 'souvenir'


def setze(ziel, spr, x, y):
    """spr deckend-richtig auf ziel legen, an den Rändern abgeschnitten."""
    x, y = int(x), int(y)
    W, H = ziel.size; w, h = spr.size
    x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0: return
    if ziel.mode == 'RGBA': ziel.alpha_composite(spr, (x0, y0), (x0 - x, y0 - y, x1 - x, y1 - y))
    else:
        s = spr.crop((x0 - x, y0 - y, x1 - x, y1 - y)); ziel.paste(s, (x0, y0), s)


# ------------------------------------------------------------------ Erdgeschoss als Laden, Lokal, Bar
def _ware(d, x0, y0, x1, y1, farben, rng, art):
    """Schaufenster: Glas mit Ware auf zwei Borden."""
    d.rectangle([x0, y0, x1, y1], fill=C.GLAS[2]); d.rectangle([x0, y0, x1, y0 + 1], fill=C.GLAS[3])
    for yy in (y0 + (y1 - y0) // 2, y1):
        i = x0 + 1
        while i < x1 - 2:
            b = int(rng.integers(2, 4)); hh = int(rng.integers(3, 6)) if art != 'mode' else int(rng.integers(5, 8)); c = T.wahl(rng, farben)
            if art in ('keramik', 'hut', 'schmuck'): d.ellipse([i, yy - hh, i + b, yy - 1], fill=c)
            else: d.rectangle([i, yy - hh, i + b - 1, yy - 1], fill=c)
            if art == 'mode': d.point((i + b // 2, yy - hh - 1), fill=(226, 200, 176))
            i += b + int(rng.integers(1, 3))
        d.line([(x0, yy), (x1, yy)], fill=C.INNEN[0])
    d.line([(x0 + 2, y0 + 6), (x0 + 6, y0 + 2)], fill=C.GLAS[1]); d.line([(x0 + 5, y0 + 7), (x0 + 8, y0 + 4)], fill=C.GLAS[1])


def _innen(d, x0, y0, x1, y1, rng, flaschen=False):
    """Offenes Lokal: dunkler Raum mit Lampen, Regal und Tischen."""
    d.rectangle([x0, y0, x1, y1], fill=C.INNEN[2]); d.rectangle([x0, y1 - 6, x1, y1], fill=C.INNEN[1])
    d.line([(x0, y0 + 5), (x1, y0 + 5)], fill=C.INNEN[0])
    for i in range(x0 + 2, x1 - 1, 2 if flaschen else 3):
        d.line([(i, y0 + 3), (i, y0 + 4)], fill=T.wahl(rng, [(46, 96, 62), (150, 40, 50), C.MESSING[1], (200, 200, 190), (92, 56, 30)]))
    for i in range(x0 + 5, x1 - 3, 11):
        d.line([(i, y0), (i, y0 + 7)], fill=C.INNEN[0]); d.rectangle([i - 1, y0 + 8, i + 1, y0 + 9], fill=(250, 220, 130))
    for i in range(x0 + 4, x1 - 6, 12):
        d.rectangle([i, y1 - 7, i + 5, y1 - 6], fill=(240, 234, 220)); d.line([(i + 2, y1 - 5), (i + 2, y1 - 1)], fill=C.INNEN[0])
        d.rectangle([i - 3, y1 - 5, i - 2, y1 - 1], fill=C.HOLZ[2]); d.rectangle([i + 7, y1 - 5, i + 8, y1 - 1], fill=C.HOLZ[2])


def _abzeichen(d, cx, y, name, hell_grund=True):
    """Rundes Abzeichen mit Zeichen mitten auf der Markise."""
    zw, zh = T.zeichen_mass(name)
    w = zw + 4
    d.rectangle([cx - w // 2, y, cx - w // 2 + w, y + 9], fill=(255, 252, 240) if hell_grund else C.NACHT[1], outline=T.dunkel((200, 190, 170)) if hell_grund else C.MESSING[1])
    T.zeichen(d, cx - zw // 2, y + 5 - zh // 2, name, INK if hell_grund else C.MESSING[0], C.ROT[1] if hell_grund else C.MESSING[1])


def _schildband(d, x0, y0, x1, name, grund, rng):
    d.rectangle([x0, y0, x1, y0 + 8], fill=grund[1], outline=grund[2]); d.line([(x0 + 1, y0 + 1), (x1 - 1, y0 + 1)], fill=grund[0])
    zw, zh = T.zeichen_mass(name); cx = (x0 + x1) // 2
    f = (255, 250, 236) if sum(grund[1]) < 430 else INK
    T.zeichen(d, cx - zw // 2, y0 + 5 - zh // 2, name, f, C.GELB[1] if sum(grund[1]) < 430 else C.ROT[1])
    if x1 - x0 > zw + 22:
        T.kritzel(d, x0 + 4, cx - zw // 2 - 3, y0 + 4, f, rng); T.kritzel(d, cx + zw // 2 + 4, x1 - 3, y0 + 4, f, rng)


def front_bild(b, hh, art, rng, farbe=None, auslage=True, platz_oben=OBEN):
    """Erdgeschossfront b x hh Pixel. Liefert (wand, davor, ueber, angaben): wand b x hh (durchsichtig, wo die Hauswand bleibt),
    davor und ueber b x (OBEN + hh + VOR) mit dem Erdgeschoss ab Zeile OBEN; angaben = dict(tuer=x, schild=(x, y)) in wand-Koordinaten."""
    art = art_von(art); A = ARTEN[art]; g = A['g']
    wand, d = T.neu(b, hh); davor, dd = T.neu(b, OBEN + hh + VOR); ueber, du = T.neu(b, OBEN + hh + VOR)
    fr = farbe or (T.wahl(rng, ANSTRICH) if g != 'bar' else T.wahl(rng, [C.NACHT, C.DUNKELHOLZ, C.GRUEN, C.WEINROT]))
    if art in ('bodega', 'pub', 'leder'): fr = farbe or T.wahl(rng, [C.DUNKELHOLZ, C.HOLZ])
    if art == 'fein': fr = farbe or C.NACHT
    tw = 13 if b >= 44 else 11
    mitte = b >= 88 and g in ('laden', 'hotel')
    links = rng.random() < .5
    tx = (b - tw) // 2 if mitte else (4 if links else b - 4 - tw)
    frei = [(3, tx - 3), (tx + tw + 3, b - 3)]                                 # Bereiche neben der Tür
    frei = [(a, e) for a, e in frei if e - a >= 12]
    ang = dict(tuer=tx + tw // 2, schild=(b // 2, 4), licht=[])
    mark = A.get('m')
    yo = 8
    if g in ('laden', 'hotel'):
        d.rectangle([tx - 1, yo - 1, tx + tw, hh - 1], fill=fr[1], outline=fr[2])
        if g == 'hotel':                                                      # Glastür mit Messinggriff
            d.rectangle([tx, yo, tx + tw - 1, hh - 1], fill=C.GLAS[1]); d.line([(tx + tw // 2, yo), (tx + tw // 2, hh - 1)], fill=fr[2])
            d.line([(tx + 2, yo + 3), (tx + 4, yo + 1)], fill=C.GLAS[0]); d.line([(tx + tw // 2 - 2, yo + 9), (tx + tw // 2 - 2, yo + 13)], fill=C.MESSING[0])
        else:
            d.rectangle([tx, yo, tx + tw - 1, hh - 1], fill=C.INNEN[2]); d.rectangle([tx, hh - 5, tx + tw - 1, hh - 1], fill=C.INNEN[1])
            for i in range(tx + 1, tx + tw - 1, 3): d.rectangle([i, yo + 3, i + 1, yo + 7 + int(rng.integers(0, 5))], fill=T.wahl(rng, A['w']))
            d.line([(tx, yo + 2), (tx + tw - 1, yo + 2)], fill=C.INNEN[0])
        for a, e in frei:
            d.rectangle([a, yo - 1, e, hh - 1], fill=fr[1], outline=fr[2])
            if g == 'hotel':
                d.rectangle([a + 1, yo, e - 1, hh - 6], fill=C.GLAS[2]); d.rectangle([a + 1, yo + 4, e - 1, yo + 9], fill=(226, 220, 204))
                d.line([(a + 3, hh - 9), (a + 7, hh - 13)], fill=C.GLAS[1])
            else: _ware(d, a + 1, yo, e - 1, hh - 6, A['w'], rng, art)
            d.rectangle([a + 1, hh - 4, e - 1, hh - 2], fill=fr[1]); d.line([(a + 1, hh - 5), (e - 1, hh - 5)], fill=fr[0])
            for i in range(a + 4, e - 2, 7): d.line([(i, hh - 4), (i, hh - 2)], fill=fr[2])
    elif g == 'lokal' and A['t'] == 'offen':
        for a, e in frei + [(tx - 1, tx + tw)]:
            d.rectangle([a, yo - 1, e, hh - 1], fill=fr[1], outline=fr[2])
            _innen(d, a + 1, yo, e - 1, hh - 1, rng, flaschen=art in ('bodega', 'tapas'))
            if e - a > 22:                                                    # aufgefaltete Türflügel
                for q in (a + 1, e - 3):
                    d.rectangle([q, yo, q + 2, hh - 1], fill=fr[1], outline=fr[2]); d.line([(q + 1, yo + 2), (q + 1, hh - 8)], fill=C.GLAS[1])
        if art == 'fisch' and frei:                                           # Eisbett mit Fang im Fenster
            a, e = frei[0]; d.rectangle([a + 4, hh - 9, min(e - 4, a + 22), hh - 6], fill=(226, 240, 246), outline=(150, 170, 184))
            for i in range(a + 6, min(e - 6, a + 20), 4): d.line([(i, hh - 8), (i + 2, hh - 8)], fill=T.wahl(rng, [(150, 164, 176), (220, 130, 110), (120, 136, 150)]))
    elif g == 'lokal':                                                        # Theke zur Straße
        d.rectangle([tx - 1, yo - 1, tx + tw, hh - 1], fill=fr[1], outline=fr[2]); d.rectangle([tx, yo, tx + tw - 1, hh - 1], fill=C.INNEN[2])
        d.rectangle([tx, hh - 5, tx + tw - 1, hh - 1], fill=C.INNEN[1])
        for a, e in frei:
            d.rectangle([a, yo - 1, e, hh - 1], fill=fr[1], outline=fr[2])
            d.rectangle([a + 1, yo, e - 1, hh - 13], fill=C.INNEN[2])
            for i in range(a + 3, e - 6, 8):                                  # Bildtafeln an der Rückwand
                d.rectangle([i, yo + 1, i + 5, yo + 4], fill=T.wahl(rng, [(250, 246, 236), C.GELB[0], (44, 62, 54)])); d.point((i + 2, yo + 2), fill=T.wahl(rng, A['w']))
            d.rectangle([a + 2, hh - 18, e - 2, hh - 13], fill=C.GLAS[0], outline=(150, 170, 184))                 # Vitrine
            for i in range(a + 4, e - 4, 4):
                c = T.wahl(rng, A['w'])
                if art == 'eis': d.rectangle([i, hh - 16, i + 2, hh - 14], fill=c)
                elif art == 'saft': d.ellipse([i, hh - 17, i + 3, hh - 14], fill=c)
                else: d.ellipse([i, hh - 16, i + 3, hh - 14], fill=c, outline=T.dunkel(c, .75))
            d.rectangle([a - 1, hh - 12, e + 1, hh - 11], fill=(250, 246, 236), outline=(170, 164, 150))             # Thekenplatte
            for i in range(a + 1, e):                                         # gekachelte Thekenfront
                c = mark[0][1] if mark and (i // 4) % 2 == 0 else (mark[1] or C.WEISS)[1] if mark and mark[1] else fr[1]
                d.line([(i, hh - 10), (i, hh - 2)], fill=c)
            d.line([(a + 1, hh - 10), (e - 1, hh - 10)], fill=fr[2]); d.line([(a + 1, hh - 6), (e - 1, hh - 6)], fill=T.dunkel(fr[1], .9))
    else:                                                                     # Bar bei Tag: Rollladen unten, Leuchtkasten aus
        lad = T.wahl(rng, [C.GRAU, C.GRAU, C.GRUEN, C.BLAU]) if art != 'pub' else C.GRUEN
        dk = C.DUNKELHOLZ if art == 'pub' else C.NACHT
        d.rectangle([tx - 1, yo + 1, tx + tw, hh - 1], fill=dk[1], outline=dk[2]); d.line([(tx, yo + 2), (tx, hh - 2)], fill=dk[0])
        if art == 'tanz':
            for j in range(yo + 4, hh - 3, 4):
                for i in range(tx + 2, tx + tw - 1, 3): d.point((i, j), fill=C.MESSING[1])
        else:
            d.ellipse([tx + tw // 2 - 2, yo + 5, tx + tw // 2 + 2, yo + 9], fill=C.GLAS[3], outline=dk[2])
        d.point((tx + tw - 3, yo + 13), fill=C.MESSING[0])
        for a, e in frei:
            d.rectangle([a, yo + 1, e, hh - 1], fill=lad[1], outline=T.dunkel(lad[2], .8))
            for j in range(yo + 3, hh - 2, 2): d.line([(a + 2, j), (e - 2, j)], fill=lad[0] if (j // 2) % 2 else lad[2])
            d.line([(a + 1, yo + 2), (a + 1, hh - 2)], fill=lad[2]); d.line([(e - 1, yo + 2), (e - 1, hh - 2)], fill=lad[2])
            d.rectangle([a + 1, hh - 4, e - 1, hh - 2], fill=lad[2]); d.rectangle([(a + e) // 2 - 1, hh - 5, (a + e) // 2 + 1, hh - 3], fill=C.EISEN)
            if art == 'live':                                                 # Plakate
                for i in range(a + 4, e - 8, 10):
                    c = T.wahl(rng, [P.YELLOW, P.RED, P.TEAL, (250, 246, 236), P.PINK])
                    d.rectangle([i, yo + 6, i + 6, yo + 14], fill=c, outline=T.dunkel(c, .6)); T.kritzel(d, i + 1, i + 6, yo + 8, INK, rng); T.kritzel(d, i + 1, i + 6, yo + 11, INK, rng)
        # Leuchtkasten, bei Tag dunkel
        zw, zh = T.zeichen_mass(A['z']); x0, x1 = max(2, b // 2 - 22), min(b - 3, b // 2 + 22)
        d.rectangle([x0, 0, x1, 8], fill=C.NACHT[1], outline=C.NACHT[2]); d.line([(x0 + 1, 1), (x1 - 1, 1)], fill=C.NACHT[0])
        T.zeichen(d, b // 2 - zw // 2, 5 - zh // 2, A['z'], (124, 128, 142), (96, 100, 112))
        if x1 - x0 > zw + 18:
            T.kritzel(d, x0 + 3, b // 2 - zw // 2 - 2, 4, (104, 108, 122), rng); T.kritzel(d, b // 2 + zw // 2 + 3, x1 - 2, 4, (104, 108, 122), rng)
        ang['licht'].append((b // 2, 4))
        mark = None
    # Markise oder Schildband
    if mark:
        y = OBEN - 3
        T.markise(du, 1, y, b - 2, 9, mark[0], mark[1])
        _abzeichen(du, b // 2, y, A['z'], hell_grund=sum(mark[0][1]) < 600 or art != 'fein')
        ang['schild'] = (b // 2, 2)
        if platz_oben >= OBEN - 2 and b >= 40 and rng.random() < .55:
            T.ausleger(du, 1 if links else b - 2, 1, A['z'], T.wahl(rng, [C.WEISS, fr, C.NACHT]), 1 if links else -1)
    elif g != 'bar':
        _schildband(d, 3, 0, b - 4, A['z'], fr if art != 'galerie' else C.WEISS, rng)
        if art == 'bodega': T.ranke(du, 2, OBEN - 5, b - 4, 9, rng, None, .9)
    if g == 'hotel':                                                          # Sterne über dem Eingang
        for i in (-6, 0, 6): du.point((b // 2 + i, OBEN - 6), fill=C.MESSING[0]); du.point((b // 2 + i, OBEN - 5), fill=C.MESSING[1])
    # Auslage auf der Gasse vor den Fenstern
    if auslage:
        k = int(rng.integers(0, 9)); gy = OBEN + hh
        for a, e in frei:
            x = a + 2
            while True:
                name = A['a'][k % len(A['a'])]; bw, fn = T.AUSLAGEN[name]
                if x + bw > e - 1: break
                fn(dd, x + bw // 2, gy + int(rng.integers(2, 6)), rng); x += bw + int(rng.integers(3, 9)); k += 1
    return wand, davor, ueber, ang


# ------------------------------------------------------------------ verputzte Wand
def putzwand(W, H, st, k, rng, sockel=0):
    """Putzfläche W x H in der Tonstufe k (0 Licht, 1 Fläche, 2 Schatten) mit Flecken, abgeplatztem Putz und Laufspuren; unten `sockel` Pixel Bruchstein."""
    p = st['putz']; alter = st.get('alter', .3)
    X, Y = np.arange(W)[None, :], np.arange(H)[:, None]                        # breiten sich beim Rechnen von selbst aus
    sd = int(rng.integers(0, 1 << 20))
    a = np.zeros((H, W, 4), np.uint8); a[..., 3] = 255; a[..., :3] = p[k]
    h1 = N.hash2(X, Y, sd)
    a[h1 < 0.03, :3] = p[k + 1]
    if k > 0: a[h1 > 0.975, :3] = p[k - 1]
    if st.get('quader'):
        a[((Y % 7 == 0) | ((X + (Y // 7) * 9) % 18 == 0)), :3] = p[k + 1]
        a[(N.hash2(X // 18 + (Y // 7) * 5, Y // 7, sd + 2) < .18) & (Y % 7 != 0), :3] = p[min(4, k + 1)]
    f = N.fbm(X, Y, 16, sd + 5, octaves=2) + 0.16 * (Y / max(1, H)) - 0.08
    ab = f > (0.80 - alter * 0.24)
    a[ab, :3] = p[min(4, k + 1)]
    a[ab & ~np.roll(ab, -1, axis=0), :3] = p[min(4, k + 2)]                    # Unterkante der Abplatzung
    a[ab & ~np.roll(ab, 1, axis=0) & ~np.roll(ab, 1, axis=1), :3] = p[max(0, k - 1)] if k else p[1]
    for _ in range(int(W / 36 * (0.5 + alter * 3))):                           # Laufspuren unter der Dachkante
        x = int(rng.integers(1, max(2, W - 1))); l = int(rng.integers(5, max(6, H // 3)))
        a[AT:AT + l:2, x, :3] = p[k + 1]
    if sockel > 0:
        s0 = H - sockel
        Xs, Ys = np.meshgrid(np.arange(W), np.arange(s0, H))
        d1, d2, ox, oy, idv = N.cells(Xs, Ys, 7, sd + 9)
        t = np.array([C.BRUCH[1], C.BRUCH[2], C.BRUCH[1], C.BRUCH[3]], np.uint8)[(idv * 4).astype(int) % 4]
        t[oy < -1.6] = C.BRUCH[0]
        t[(d2 - d1) < 1.2] = C.BRUCH[4]
        a[s0:, :, :3] = t
        a[s0, :, :3] = C.BRUCH[0]
    return a


def fassade(W, eg, og, n, st, rng, front=None, seite=0, sockel=0, haupt=True, tuer_da=True):
    """Hausfront als gerader Streifen. Liefert (wand W x H, davor, ueber je W x (H + VOR), angaben) mit H = AT + (n-1)*og + eg + sockel.
    seite: -1 Wand im Licht, 0 von vorn, 1 im Schatten. angaben: fenster, tueren, schilder, licht als Listen von (x, y) im Streifen."""
    H = AT + (n - 1) * og + eg + sockel
    p = st['putz']; k = {-1: 0, 0: 1, 1: 2}[seite]
    im = Image.fromarray(putzwand(W, H, st, k, rng, sockel)); d = ImageDraw.Draw(im)
    davor, dd = T.neu(W, H + VOR); ueber, du = T.neu(W, H + VOR)
    ang = dict(fenster=[], tueren=[], schilder=[], licht=[])
    d.line([(0, 0), (W - 1, 0)], fill=p[max(0, k - 1)])
    if W < 16: return im, davor, ueber, ang
    lad = T.wahl(rng, st['laden']); tf = T.wahl(rng, st['tuer'])
    mg = 5; nutz = W - 2 * mg
    nb = max(1, int(nutz // 28)); bw = nutz / nb
    ww = 10 if bw >= 26 else 8
    cx = [int(mg + bw * (i + .5)) for i in range(nb)]
    muster = T.wahl(rng, ['keine', 'einzeln', 'einzeln', 'durch', 'mitte', 'mitte']) if n > 1 and bw >= ww + 12 else 'keine'
    ohne = rng.random() < .15
    alle = st.get('balkone') == 'alle'                                        # Hotel: jeder Achse ihr Balkon
    durch_f = int(rng.integers(1, n)) if n > 1 else 0
    if alle: muster = 'keine'
    gesims = st.get('quader') or rng.random() < .3
    y_eg = AT + (n - 1) * og
    # Front des Erdgeschosses
    fx0 = fx1 = -1
    if front and haupt:
        fo = front if isinstance(front, dict) else dict(art=front)
        fb = int(min(W - 2, fo.get('breite', 156))); fx0 = (W - fb) // 2; fx1 = fx0 + fb
        fw, fd, fu, fa = front_bild(fb, eg, fo.get('art', 'souvenir'), rng, fo.get('farbe'), fo.get('auslage', True), platz_oben=y_eg - AT)
        d.rectangle([fx0, y_eg, fx1 - 1, y_eg + eg - 1], fill=p[k])
        setze(im, fw, fx0, y_eg); setze(davor, fd, fx0, y_eg - OBEN); setze(ueber, fu, fx0, y_eg - OBEN)
        ang['tueren'].append((fx0 + fa['tuer'], H - 1)); ang['schilder'].append((fx0 + fa['schild'][0], y_eg + fa['schild'][1]))
        ang['licht'] += [(fx0 + x, y_eg + y) for x, y in fa['licht']]
    # Obergeschosse
    for f in range(1, n):
        yt = AT + (n - 1 - f) * og
        if gesims:
            d.line([(0, yt + og - 1), (W - 1, yt + og - 1)], fill=p[max(0, k - 1)] if k else p[1]); d.line([(0, yt + og), (W - 1, yt + og)], fill=p[k + 2])
        if muster == 'durch' and f == durch_f:
            for c in cx:
                T.fenster(d, c - ww // 2, yt + 3, ww, og - 6, st, lad, rng, 'ohne' if ohne else T.wahl(rng, ['auf', 'auf', 'zu', 'rollo']), sims=False)
                ang['fenster'].append((c, yt + og // 2))
            T.balkon(d, cx[0] - ww // 2 - 6, yt + og - 3, cx[-1] - cx[0] + ww + 12, st, rng)
            continue
        for i, c in enumerate(cx):
            bal = (muster == 'einzeln' and rng.random() < .6) or (muster == 'mitte' and i == nb // 2) or (alle and bw >= ww + 12)
            zu = 'ohne' if ohne or alle else T.wahl(rng, ['auf', 'auf', 'auf', 'auf', 'zu', 'zu', 'halb', 'rollo', 'ohne'])
            if bal:
                T.fenster(d, c - ww // 2, yt + 3, ww, og - 6, st, lad, rng, zu, sims=False)
                T.balkon(d, c - ww // 2 - 6, yt + og - 3, ww + 12, st, rng, tuch=not alle)
                if st.get('markisen'): T.markise(d, c - ww // 2 - 3, yt + 1, ww + 6, 4, st['markisen'], C.WEISS, zacken=False)
            else:
                T.fenster(d, c - ww // 2, yt + 4, ww, og - 10, st, lad, rng, zu, kasten=rng.random() < .15)
                if rng.random() < .07 + .1 * st.get('alter', .3) and i < nb - 1:      # Wäsche unter dem Fenster bis zum Nachbarn
                    pts = T.kabel(d, c, yt + og - 3, cx[i + 1], yt + og - 3, 1, (150, 150, 150))
                    for q in pts[1:-1:2]:
                        cc = T.wahl(rng, C.STOFFE); d.rectangle([q[0] - 1, q[1] + 1, q[0] + 1, q[1] + 4 + int(rng.integers(0, 3))], fill=cc)
            ang['fenster'].append((c, yt + og // 2))
        if rng.random() < .3 and nb > 1:
            i = int(rng.integers(0, nb - 1)); T.klima_wand(d, int(mg + bw * (i + 1)) - 5, yt + 5)
    # Erdgeschoss ohne Front
    gy = H - sockel
    di = int(rng.integers(0, nb)) if tuer_da and haupt else -1
    tuer_x = None
    for i, c in enumerate(cx):
        if fx0 <= c < fx1: continue
        if fx0 >= 0 and (c - ww < fx1 and c + ww > fx0): continue
        if i == di:
            art = T.wahl(rng, ['blatt', 'blatt', 'blatt', 'doppel', 'bogen', 'perlen'])
            tw = 14 if art in ('doppel', 'bogen') and bw >= 26 else 12 if bw >= 24 else 10
            th = min(eg - 5 - (5 if art == 'bogen' else 0), 24)
            T.tuer(d, c - tw // 2, gy - th, tw, th, tf, st, rng, art)
            tuer_x = c; ang['tueren'].append((c, H - 1))
            T.hausnummer(d, min(W - 8, c + tw // 2 + 3), gy - th + 3, rng)
            if rng.random() < .55 and c - tw // 2 - 8 > 1: T.wandlampe(d, c - tw // 2 - 8, gy - th)
            continue
        r = rng.random()
        if r < .55 or sockel:
            T.fenster(d, c - ww // 2, y_eg + 7, ww, eg - 17, st, lad, rng, T.wahl(rng, ['ohne', 'zu', 'zu', 'auf']), gitter=rng.random() < .5)
            ang['fenster'].append((c, y_eg + eg // 2))
        elif r < .7 and bw >= 28:
            tw = int(min(bw - 6, 24)); T.tuer(d, c - tw // 2, gy - (eg - 8), tw, eg - 8, T.wahl(rng, [C.DUNKELHOLZ, C.HOLZ, C.GRUEN, C.GRAU]), st, rng, 'tor')
        else:
            for q in range(int(rng.integers(1, 4))): T.topf(d, c - 6 + q * 6, gy - 1, rng, gross=(q == 1))
    # gestrichener Sockel, nur neben Tür und Front
    sk = st.get('sockel')
    if (sk or rng.random() < .3) and not sockel:
        farbe = sk[1] if sk else p[k + 1]
        a = np.asarray(im).copy()
        wandpix = np.zeros((H, W), bool)
        for ton in {p[max(0, k - 1)], p[k], p[min(4, k + 1)], p[min(4, k + 2)]}: wandpix |= np.all(a[..., :3] == np.array(ton, np.uint8), axis=-1)
        wandpix[:H - 6] = False
        if fx0 >= 0: wandpix[:, fx0:fx1] = False
        a[wandpix, :3] = farbe
        top = wandpix[H - 6] if H >= 6 else None
        if top is not None: a[H - 6, top, :3] = sk[0] if sk else p[k + 2]
        im = Image.fromarray(a); d = ImageDraw.Draw(im)
    # Außentreppe über den Bruchsteinsockel zur Tür
    if sockel and tuer_x is not None:
        s = 1 if tuer_x < W / 2 else -1
        ns = max(1, sockel // 4)
        a0, a1 = tuer_x - 9, tuer_x + 9
        d.rectangle([a0, gy, a1, H - 1], fill=C.KALK[1], outline=C.KALK[3]); d.line([(a0, gy), (a1, gy)], fill=C.KALK[0])
        for i in range(1, ns + 1):
            x0 = (a1 + 1 + (i - 1) * 5) if s > 0 else (a0 - i * 5)
            yy = gy + round(i * sockel / (ns + 1))
            d.rectangle([x0, yy, x0 + 4, H - 1], fill=C.KALK[1]); d.line([(x0, yy), (x0 + 4, yy)], fill=C.KALK[0]); d.line([(x0, yy + 1), (x0 + 4, yy + 1)], fill=C.KALK[3])
        e = (a1 + ns * 5 + 1) if s > 0 else (a0 - ns * 5 - 1)
        d.line([(a1 if s > 0 else a0, gy - 7), (e, H - 8)], fill=C.EISEN)      # Handlauf
        for q in ((a1 if s > 0 else a0, gy - 7, gy), (e, H - 8, H - 1)): d.line([(q[0], q[1]), (q[0], q[2])], fill=C.EISEN)
    # Kleinteile: Fallrohr, Kabel, Bougainvillea
    rohr_links = rng.random() < .5
    if rng.random() < .75 and W >= 40: T.fallrohr(d, 2 if rohr_links else W - 4, 1, H - 2, T.wahl(rng, [(150, 120, 96), (176, 180, 184), (120, 110, 100)]))
    if rng.random() < .6 and W >= 48 and n > 1:
        T.kabel(d, 1, AT + 2, W - 2, AT + 3, int(rng.integers(2, 5)))
        q = int(rng.integers(8, W - 8)); d.line([(q, AT + 4), (q, AT + 9)], fill=(58, 60, 66)); d.rectangle([q - 1, AT + 9, q + 1, AT + 11], fill=(150, 154, 160), outline=(58, 60, 66))
    if rng.random() < (.3 if haupt else .15) and W >= 44 and H >= 40:
        s = -1 if rohr_links else 1
        T.kletterer(d, (W - 7) if rohr_links else 6, max(AT + 4, y_eg - int(rng.integers(4, 14))), H - 1, int(min(W * .45, 36)), rng, C.BOUG if rng.random() < .8 else C.BOUG2, s)
    d.line([(0, H - 1), (W - 1, H - 1)], fill=p[4] if not sockel else C.BRUCH[4])
    return im, davor, ueber, ang
