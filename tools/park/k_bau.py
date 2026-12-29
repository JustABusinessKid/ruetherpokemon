"""Park-Bausteine „Baukörper“: Häuser und Hallen des Freizeitparks von schräg oben, wie in tools/stadt/k_haeuser.py: Dach von oben, darunter die Fassade
auf jeder Kante, die nach Süden (Bildunterkante) zeigt, Licht von links oben, Schatten nach rechts unten. Pixelkunst ohne Weichzeichner.
Der Körper bleibt in seinem Grundriss: Was als Fassade zu sehen ist, geht dem Dach ab. Gleicher Aufruf, gleiches Bild.

bauten(base, top, liste, sperre=None) -> [angaben, …]        viele Körper auf einmal (Schatten einmal gemeinsam, hohe Häuser beschatten niedrige Dächer)
    Eintrag: dict(polygon=[(x, y), …] Bildpixel ODER mitte=(x, y), lang=px, breit=px (Rechteck, gedreht um winkel),
      winkel=0      Richtung des Firsts in Grad (0 = waagerecht, im Bild im Uhrzeigersinn); bei polygon freiwillig (sonst längste Kante)
      stil          Name aus STILE oder dict(stil="backstein", ton=…, …) mit Abweichungen        hoehe=Pixel sichtbare Fassade (oder geschosse=n)
      dach          Name aus DAECHER (Vorgabe: nach Stil)            form = "sattel" | "walm" | "flach" (Vorgabe nach Dach)
      zeug          True (nach Stil gewürfelt) | False | Liste aus ZEUG, Eintrag Name oder (Name, u, v) mit u, v = −1 … 1 entlang und quer zum First
      tueren        [x, …] Bildpixel: An diesen Stellen der Südfassade sitzt eine Tür           schild = Farbe: Schildband über der Tür
      innen=[…]     Vieleck, aus dem der Körper nicht herausragt (Häuserzeile in einem Umriss)
      teil=(x, y)   zerfällt der Körper an der Sperre in Stücke (Tor), zählt das Stück an dieser Stelle, sonst das größte
      seed, key     key = fester Schlüssel für den Zwischenspeicher (z. B. Hausnummer), sonst wird jedes Mal neu gezeichnet)
    sperre: Funktion (x0, y0, w, h) in Bildpixeln -> bool-Feld: dort darf nichts vom Körper liegen (begehbare Felder).
    angaben: fenster, tueren, licht als Punktlisten in Bildpixeln, box, hoehe (wie k_haeuser)
bau(base, top, **eintrag)                                     ein einzelner Körper, dieselben Angaben
hoehe_px(meter)                                               Pixel Fassade für eine Bauhöhe in Metern

STILE: backstein, klinker, eisen (Reich der Maschinen) · fachwerk, putz, kontor, holz (Hafen) · lehm, bambus, tempel, fels (Dschungel) · blockhaus, forschung,
       gletscher (Polar) · beton, modern (Betriebshof) · eingang
DAECHER: ziegel, rotziegel, patina, blech, schiefer, stroh, schnee, holz, stein, sandstein, shed, glas, flach, stufen (Stufenpyramide), eis (Gletscher)
ZEUG (Dachsachen): schornstein, zahnrad, gaube, oberlicht, luefter, tank, rohr, solar, klima, busch, palme, tanne, moos, schneehaube, mast, uhr
KATALOG: schornstein, zahnrad, turm (Leuchtturm), rohrbruecke, vordach als einzelne Dinge: fn(base, top, x, y, seed=0, **wahl)"""
import functools, math, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

_H = pathlib.Path(__file__).resolve().parent
if str(_H.parent / "stadt") not in sys.path: sys.path.append(str(_H.parent / "stadt"))
import k_haeuser as KH, k_wald as KW, k_grund as KG_      # noqa: E402
from k_grund import _l                                     # noqa: E402

N, C = KH.N, KH.C
N.hash2 = KW.KB._hash2                    # dieselben Werte in 32-Bit-Rechnung, dreimal so schnell
INK = (30, 26, 28)
RL, RO = KH.RL, KH.RO
OG, EG, AT = 24, 30, 5                    # Pixel je Obergeschoss, Erdgeschoss, Dachkante

# ---------------------------------------------------------------- Farben (immer Fünferreihen: Licht … Fuge)
T = dict(
    backstein=_l("A85A44", "934A38", "7A3B2E", "5E2C23", "431E19"), klinker=_l("B87058", "A05A46", "854536", "683428", "49231C"), eisen=_l("6E7478", "555A5E", "3F4346", "2B2D2F", "1A1B1D"),
    creme=_l("FBF1D6", "F0E0B8", "DBC795", "B8A273", "8A7650"), kalk=_l("FFFDF4", "F3EDDF", "DCD3BF", "B7AD97", "857C69"), kontor=_l("C98263", "B26A4E", "97543D", "753E2E", "502920"),
    holzblau=_l("A9C2CF", "8AA7B7", "6D8B9C", "526D7D", "3A4F5C"), lehm=_l("E9C48C", "D6AC72", "BC915A", "967146", "6A4E32"), bambus=_l("DDBE74", "C5A35A", "A78645", "806533", "574423"),
    tempel=_l("DCCB9E", "C7B486", "AC996E", "867653", "5B503A"), fels=_l("A09C8C", "88857A", "6E6C62", "545249", "393831"), block=_l("B98352", "A06C40", "845633", "654026", "442A19"),
    forschung=_l("E4654A", "CC4B36", "AB3A2A", "842B20", "571C16"), eis=_l("FFFFFF", "E3F1FA", "BFDDEF", "92BEDC", "6797BC"), beton=_l("F2F0EA", "DEDBD2", "C3BFB4", "9D998E", "6E6B63"),
    modern=_l("FFFFFF", "EEF0F0", "D2D7DA", "A6AEB4", "6F787F"))
D = dict(
    ziegel=_l("A85D43", "8E4A35", "74392A", "592B21", "3C1C17"), rotziegel=_l("DB7A4C", "C4623A", "A64E2F", "7E3A25", "54271B"), patina=_l("A6D2BC", "7FB49E", "5E8C7D", "456B60", "2D4841"),
    blech=_l("C3C9CC", "A4ABAF", "858C91", "646A6F", "43484C"), schiefer=_l("8C99A8", "6D7A8A", "566171", "414A58", "2B323D"), stroh=_l("F2C878", "DDA957", "C08B41", "946830", "634520"),
    schnee=_l("FFFFFF", "F0F6FB", "D5E3EF", "AFC5D9", "839DB6"), holz=_l("C08A56", "A67142", "885A33", "664226", "442B19"), stein=_l("B0AC9B", "989485", "7C796C", "5D5B50", "3E3D36"),
    sandstein=_l("F0DCA8", "DCC48C", "C0A76F", "967F53", "655539"), glas=_l("F2FBFA", "BFE3E8", "93C6D1", "6399A8", "3A6270"), flach=_l("DAD7CD", "CDC9BF", "BBB7AC", "8E8A80", "5A574F"))
D["shed"], D["stufen"], D["eis"] = D["blech"], D["sandstein"], T["eis"]
GLUT, GLAS, MESSING = _l("FFF0B0", "FFD66E", "F5A83C", "C9721F"), _l("CFE6EE", "8FB6C8", "4E7288", "2E4656"), _l("F2D58C", "D4AA5C", "B5894A", "7E5C2E", "523A1C")
KUPFER, FIRST = _l("E3A07A", "C67B52", "A65E3A", "7A4228", "4E2919"), (246, 226, 190)

# art = Mauerwerk · f = Fenster (Breite, Höhe, Form) · glut = Anteil leuchtender Fenster am Tag · dach = Dächer mit Gewicht · zeug = Dachsachen mit Gewicht
STILE = {
    "backstein": dict(ton="backstein", art="ziegel", f=(9, 13, "bogen"), glut=0.55, gesims="creme", dach={"ziegel": 6, "patina": 2, "blech": 2}, zeug={"schornstein": 3, "oberlicht": 2, "zahnrad": 1, "rohr": 1, "luefter": 1}),
    "klinker": dict(ton="klinker", art="ziegel", f=(10, 12, "recht"), glut=0.45, gesims="creme", dach={"ziegel": 5, "blech": 3}, zeug={"schornstein": 3, "oberlicht": 2, "tank": 1}),
    "eisen": dict(ton="eisen", art="blech", f=(12, 12, "recht"), glut=0.6, gesims="messing", dach={"blech": 3, "patina": 2}, zeug={"luefter": 3, "rohr": 2, "schornstein": 1}),
    "fachwerk": dict(ton="creme", art="fachwerk", f=(8, 11, "recht"), glut=0.12, gesims=None, dach={"rotziegel": 5, "schiefer": 3}, zeug={"schornstein": 3, "gaube": 3, "oberlicht": 1}),
    "putz": dict(ton="kalk", art="putz", f=(8, 12, "recht"), glut=0.1, gesims="holzblau", dach={"schiefer": 4, "rotziegel": 3}, zeug={"schornstein": 2, "gaube": 3}),
    "kontor": dict(ton="kontor", art="ziegel", f=(9, 14, "recht"), glut=0.2, gesims="kalk", dach={"schiefer": 3, "rotziegel": 3}, zeug={"schornstein": 2, "gaube": 3}),
    "holz": dict(ton="holzblau", art="bohle", f=(9, 11, "recht"), glut=0.15, gesims="kalk", dach={"schiefer": 3, "rotziegel": 1}, zeug={"schornstein": 2}),
    "lehm": dict(ton="lehm", art="putz", f=(8, 10, "recht"), glut=0.1, gesims=None, dach={"stroh": 5}, zeug={"busch": 1}, og=26),
    "bambus": dict(ton="bambus", art="stab", f=(10, 11, "recht"), glut=0.15, gesims=None, dach={"stroh": 5}, zeug={"palme": 1}, og=26),
    "tempel": dict(ton="tempel", art="quader", f=(8, 14, "schlitz"), glut=0.0, gesims=None, dach={"sandstein": 5}, zeug={"moos": 3, "busch": 2, "palme": 1}, og=34),
    "fels": dict(ton="fels", art="fels", f=None, glut=0.0, gesims=None, dach={"stein": 5}, zeug={"busch": 4, "palme": 4, "moos": 3}, og=30),
    "blockhaus": dict(ton="block", art="bohle", f=(10, 10, "recht"), glut=0.75, gesims="eis", dach={"schnee": 1}, zeug={"schornstein": 3, "schneehaube": 1}),
    "forschung": dict(ton="forschung", art="blech", f=(8, 8, "rund"), glut=0.5, gesims="kalk", dach={"schnee": 2, "blech": 1}, zeug={"mast": 2, "luefter": 2, "klima": 1}),
    "gletscher": dict(ton="eis", art="fels", f=None, glut=0.0, gesims=None, dach={"eis": 1}, zeug={"tanne": 1}, og=40, zelle=66),
    "beton": dict(ton="beton", art="putz", f=(14, 9, "band"), glut=0.0, gesims=None, dach={"flach": 1}, zeug={"klima": 2, "luefter": 2, "oberlicht": 1}),
    "modern": dict(ton="modern", art="blech", f=(14, 10, "band"), glut=0.0, gesims=None, dach={"flach": 1}, zeug={"solar": 5, "klima": 2, "luefter": 1}),
    "eingang": dict(ton="klinker", art="ziegel", f=(11, 13, "bogen"), glut=0.6, gesims="messing", dach={"ziegel": 2, "patina": 1}, zeug={"zahnrad": 2, "schornstein": 1}),
}
FORM = {"flach": "flach", "stein": "stufe", "sandstein": "stufe", "stufen": "stufen", "eis": "eis", "shed": "shed"}          # alle anderen: sattel


def hoehe_px(meter):
    return int(round(min(190, max(26, meter * 7.6))))


def stil(s):
    if isinstance(s, dict): return {**STILE[s.get("stil", "backstein")], **{k: v for k, v in s.items() if k != "stil"}, "name": s.get("stil", "backstein")}
    return {**STILE[s], "name": s}


def _ton(st):
    return T[st["ton"]] if isinstance(st["ton"], str) else st["ton"]


def _wahl(gew, rng):
    k = list(gew); g = np.array([gew[q] for q in k], float); return k[int(rng.choice(len(k), p=g / g.sum()))]


# ---------------------------------------------------------------- Fassade: gerader Streifen W x H, unterste Zeile = Boden
def mauer(W, H, st, k, seed):
    """Mauerwerk ohne Öffnungen: k = Tonstufe (0 Licht, 1 von vorn, 2 Schatten)"""
    p = np.array(_ton(st), np.uint8); X, Y = np.meshgrid(np.arange(W), np.arange(H)); Z = H - 1 - Y; art = st["art"]
    i = np.full((H, W), k, np.int64); h1 = N.hash2(X, Y, seed)
    if art == "ziegel":
        r = Z // 4; u = X + (r % 2) * 4
        i += (N.hash2(u // 8, r, seed + 1) < 0.22) * 1 - (N.hash2(u // 8, r, seed + 2) < 0.12) * 1
        i = np.clip(i, 0, 3); i[(Z % 4 == 3) | (u % 8 == 0)] = min(4, k + 2)
    elif art == "quader":
        r = Z // 11; u = X + (r % 2) * 11
        i += (N.hash2(u // 22, r, seed + 1) < 0.3) * 1 - (N.hash2(u // 22, r, seed + 2) < 0.15) * 1
        i = np.clip(i, 0, 3); i[(Z % 11 == 10) | (u % 22 == 0)] = min(4, k + 2); i[(Z % 11 == 9) & (h1 < .7)] = max(0, k - 1)
    elif art == "fels":
        g = st.get("zelle", 24); v = N.fbm(X, Y, 22, seed + 3); d1, d2, ox, oy, idv = N.cells(X, Y, g, seed + 4)
        i += (v < 0.42) * 1 - (v > 0.62) * 1 + (idv > 0.7) * 1; i[(d2 - d1) < 1.6] = min(4, k + 2); i[(oy < -g / 4) & (d2 - d1 > 3)] = max(0, k - 1)
    elif art in ("bohle", "stab"):
        q = Z % 6 if art == "bohle" else X % 6; r = Z // 6 if art == "bohle" else X // 6
        i += (N.hash2(r, 0, seed + 1) < 0.35) * 1; i[q == 0] = min(4, k + 2); i[q == 5] = max(0, k - 1); i[(h1 < 0.05) & (q > 1)] = min(4, k + 1)
        if art == "stab": i[(Z % 17 == (X // 6 * 5) % 17)] = min(4, k + 2)
    elif art == "blech":
        i[X % 16 == 0] = min(4, k + 2); i[X % 16 == 1] = max(0, k - 1); i[(X % 16 == 8) & (Z % 8 == 4)] = min(4, k + 2); i[(Z % 26 == 25)] = min(4, k + 1)
    else:
        f = N.fbm(X, Y, 16, seed + 5, octaves=2); i[f > 0.70] = min(4, k + 1); i[h1 < 0.03] = min(4, k + 1); i[h1 > 0.98] = max(0, k - 1)
    if art == "fachwerk":
        bk = np.array(_l("7A5638", "5F4029", "472E1D")[min(2, k)], np.uint8); a = p[np.clip(i, 0, 4)]
        og = st.get("og", OG); m = (Z >= EG) & (((Z - EG) % og) < 3); m |= (X % 28 < 3) & (Z >= EG - 2); s = (X % 28) - 3; q = (Z - EG) % og - 3
        m |= (Z >= EG) & (N.hash2(X // 28, (Z - EG) // og, seed + 9) < 0.45) & (np.abs(s - q * 25 / max(1, og - 3)) < 2.0)
        m |= (Z < 3) | (Z >= H - 4); a[m] = bk; a[(Z < EG - 2) & (Z >= 3) & (X % 28 < 2)] = bk
        return a
    return p[np.clip(i, 0, 4)]


def _fenster(d, x, y, w, h, form, hell, st, k, rng):
    rahmen = T["kalk"][min(4, 1 + k)] if st["ton"] not in ("kalk", "creme") else T["holzblau"][min(4, 2 + k)]
    if form == "schlitz":
        d.rectangle([x + w // 2 - 2, y, x + w // 2 + 2, y + h - 1], fill=(40, 34, 28)); d.line([(x + w // 2 - 3, y + h), (x + w // 2 + 3, y + h)], fill=_ton(st)[0]); return
    G = GLUT if hell else GLAS
    if form == "rund":
        d.ellipse([x - 1, y - 1, x + w, y + w], fill=rahmen, outline=_ton(st)[4]); d.ellipse([x + 1, y + 1, x + w - 2, y + w - 2], fill=G[1 if hell else 2]); d.point((x + 2, y + 2), fill=G[0]); return
    d.rectangle([x - 1, y - 1, x + w, y + h], fill=rahmen)
    if form == "bogen": d.pieslice([x - 1, y - 4, x + w, y + 6], 180, 360, fill=rahmen); d.pieslice([x, y - 3, x + w - 1, y + 5], 180, 360, fill=G[2 if hell else 3])
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=G[1 if hell else 2]); d.line([(x, y), (x + w - 1, y)], fill=G[2 if hell else 3])
    if hell: d.rectangle([x + 1, y + h // 2, x + w - 2, y + h - 2], fill=G[0])
    else: d.line([(x + 1, y + h - 3), (x + 4, y + h - 6)], fill=G[0])
    sp = (52, 44, 40) if hell else rahmen
    for q in range(x + w // 2, x + w - 1, max(3, w // 2)): d.line([(q, y), (q, y + h - 1)], fill=sp)
    d.line([(x, y + h // 2), (x + w - 1, y + h // 2)], fill=sp)
    d.line([(x - 2, y + h + 1), (x + w + 1, y + h + 1)], fill=_ton(st)[0]); d.line([(x - 2, y + h + 2), (x + w + 1, y + h + 2)], fill=_ton(st)[4])


def tuer(d, x, y, st, breit=16, hoch=25, farbe=None, licht=True):
    """Eingang: (x, y) = Mitte auf der Bodenlinie"""
    f = farbe or {"polar": (120, 60, 40)}.get(st.get("name"), (92, 54, 34)); a, b = x - breit // 2, x + breit // 2
    d.rectangle([a - 3, y - hoch - 3, b + 3, y], fill=T["creme"][1] if st["ton"] not in ("creme", "kalk") else T["block"][2], outline=INK)
    d.rectangle([a, y - hoch, b, y], fill=GLUT[2] if licht else f); d.rectangle([a, y - hoch, b, y - hoch + 5], fill=GLUT[1])
    d.rectangle([a, y - hoch + 7, x - 1, y], fill=f, outline=INK); d.rectangle([x + 1, y - hoch + 7, b, y], fill=f, outline=INK)
    for q in (a + 3, x + 4): d.rectangle([q, y - hoch + 10, q + 2, y - 9], fill=GLUT[1])
    d.point((x - 3, y - 8), fill=MESSING[0]); d.point((x + 3, y - 8), fill=MESSING[0])
    d.line([(a - 4, y), (b + 4, y)], fill=(196, 188, 170))


def fassade(W, H, st, k, seed, tueren=(), schild=None):
    """-> (Feld H x W x 3, [(x, y) Fenster], [(x, y) leuchtende Fenster])"""
    a = mauer(W, H, st, k, seed); fen = []; glut = []; rng = N.rnd(seed * 31 + 7)
    im = Image.fromarray(a); d = ImageDraw.Draw(im); og = st.get("og", OG); p = _ton(st)
    n = max(1, 1 + int((H - AT - EG + 6) // og)); f = st["f"]
    if f and W >= 16:
        fw, fh, form = f; feld = max(fw + 9, 28 if st["art"] == "fachwerk" else fw + 13); nb = max(1, int((W - 6) // feld)); bw = (W - 6) / nb
        band = form == "band"
        for g in range(n):
            boden = H - 1 - (0 if g == 0 else EG + (g - 1) * og); platz = (EG if g == 0 else og)
            yo = boden - platz + max(4, (platz - fh) // 2)
            if yo - (4 if form == "bogen" else 1) < 3: continue
            if g and st["art"] != "fachwerk": d.line([(0, boden), (W - 1, boden)], fill=p[max(0, k - 1)] if k else p[1]); d.line([(0, boden + 1), (W - 1, boden + 1)], fill=p[min(4, k + 2)])
            if band:
                if g == 0 and tueren: pass
                d.rectangle([5, yo, W - 6, yo + fh - 1], fill=GLAS[2]); d.line([(5, yo), (W - 6, yo)], fill=GLAS[3])
                for q in range(5, W - 5, 14): d.line([(q, yo), (q, yo + fh - 1)], fill=p[1]); d.line([(q + 3, yo + fh - 2), (q + 6, yo + 3)], fill=GLAS[1])
                fen += [(q, yo + fh // 2) for q in range(18, W - 10, 56)]; continue
            for i in range(nb):
                x = int(3 + bw * (i + .5)) - fw // 2
                if st["art"] == "fachwerk": x = 28 * i + 3 + (25 - fw) // 2 + 1
                if x < 2 or x + fw > W - 2: continue
                if g == 0 and any(abs(x + fw // 2 - t) < 19 for t in tueren): continue
                if rng.random() < 0.08: continue
                hell = rng.random() < st["glut"]
                _fenster(d, x, yo, fw, fh, form, hell, st, k, rng); fen.append((x + fw // 2, yo + fh // 2))
                if hell: glut.append((x + fw // 2, yo + fh // 2))
    g = st.get("gesims")
    if g:
        q = {"messing": MESSING}.get(g) or T[g]
        d.rectangle([0, 0, W - 1, 3], fill=q[min(4, k + 1)]); d.line([(0, 0), (W - 1, 0)], fill=q[k]); d.line([(0, 4), (W - 1, 4)], fill=p[4])
        if g == "eis":
            for x in range(1, W - 1, 3): d.line([(x, 4), (x, 4 + int(N.hash2(x, 3, seed) * 6))], fill=q[0])
    if st["art"] == "fels" and st["ton"] == "fels":                               # Ranken über dem Fels
        for x in range(4, W - 4, 9):
            if N.hash2(x, 1, seed) < 0.5:
                for y in range(0, int(N.hash2(x, 2, seed) * H * 0.8)): d.point((x + int(round(math.sin(y / 4) * 1.5)), y), fill=KW.DSCH[0][2 + (y % 3 == 0)]); d.point((x + 1 + int(round(math.sin(y / 4) * 1.5)), y), fill=KW.DSCH[0][3])
    for t in tueren:
        if schild:
            d.rectangle([t - 22, H - 42, t + 22, H - 33], fill=schild, outline=INK); d.line([(t - 15, H - 38), (t + 15, H - 38)], fill=(255, 248, 224))
        tuer(d, t, H - 1, st)
    d.line([(0, H - 1), (W - 1, H - 1)], fill=p[4])
    return np.asarray(im), fen, glut


# ---------------------------------------------------------------- Dach
def _haut(art, U, V, seed):
    """Dachhaut ohne Licht: Aufschlag auf die Tonstufe je Pixel. U entlang des Firsts, V den Hang hinunter (Pixel)"""
    u, v = np.floor(U).astype(np.int64), np.floor(V).astype(np.int64); s = np.zeros(U.shape, np.int64); h1 = N.hash2(u, v, seed)
    if art in ("ziegel", "rotziegel"):
        r = v // 7; w = u + (r % 2) * 4
        s += (N.hash2(w // 8, r, seed + 1) < 0.16) * 1 - (N.hash2(w // 8, r, seed + 2) < 0.14) * 1; s[v % 7 == 6] += 1; s[(w % 8 == 0) & (v % 7 > 1)] += 1
        s[(u % 24 == 0)] += 1                                                     # Sparren zeichnen sich ab
    elif art == "schiefer":
        r = v // 6; w = u + (r % 2) * 4
        s += (N.hash2(w // 8, r, seed + 1) < 0.22) * 1 - (N.hash2(w // 8, r, seed + 2) < 0.16) * 1; s[v % 6 == 5] += 1; s[(w % 8 == 0) & (v % 6 > 2)] += 1
    elif art in ("patina", "blech"):
        s[u % 16 == 0] += 2; s[u % 16 == 1] -= 1; fl = N.fbm(u, v, 34, seed + 3); s[fl > 0.64] += 1; s[fl < 0.34] -= 1; s[(v % 58 == 57)] += 1
        s[(N.hash2(u // 3, v // 11, seed + 4) < 0.05)] += 1
    elif art == "stroh":
        s += (N.hash2(u // 2, v // 9, seed + 1) < 0.35) * 1 - (N.hash2(u // 2, v // 7, seed + 2) < 0.25) * 1; s[(v % 26 > 23)] += 1; s[(h1 < 0.06)] += 1
    elif art == "holz":
        s[v % 8 == 7] += 2; s[v % 8 == 0] -= 1; s += (N.hash2(v // 8, u // 40, seed + 1) < 0.3) * 1
    elif art == "glas":
        s += 1; s[(u % 14 == 0) | (v % 20 == 0)] += 2; s[(u + v) % 28 < 4] -= 1
    elif art == "schnee":
        fl = N.fbm(u, v, 40, seed + 3); s[fl > 0.60] += 1; s[fl < 0.30] -= 1; s[h1 < 0.01] += 1
    return s


def _innenabstand(m):
    """Pixel bis zum Rand der Dachfläche"""
    return ndi.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1].astype(np.float32)


def dach(rgb, m, U, V, hu, hv, art, w, seed, form=None, aussen=None):
    """Dachfläche in das Farbfeld rgb malen, wo m gilt. U, V: Pixel vom Mittelpunkt entlang des Firsts und quer dazu, hu, hv = halbe Maße, w = Winkel (Bogenmaß)"""
    if not m.any(): return
    L = np.array(D[art], np.uint8); form = form or FORM.get(art, "sattel")
    licht = lambda x, y: -(x + y) / 1.4142                                        # Lichteinfall von links oben für einen Hang, der nach (x, y) fällt: 1 hell … −1 dunkel
    vx, vy, ux, uy = -math.sin(w), math.cos(w), math.cos(w), math.sin(w)
    if aussen is None: aussen = _innenabstand(m)
    stufe = lambda l: np.where(l > 0.35, 0, np.where(l > -0.35, 1, 2))
    if form in ("sattel", "walm"):                                                # nur die Pixel des Dachs rechnen (1-D)
        u, v = U[m], V[m]; a = np.abs(v); q = (np.abs(u) - (hu - hv)) if form == "walm" else None; giebel = q > a if form == "walm" else np.zeros(len(u), bool)
        i = stufe(np.where(v >= 0, licht(vx, vy), -licht(vx, vy))) + _haut(art, u + 4096, np.where(v >= 0, a, a + 2048), seed)
        if giebel.any(): ug = u[giebel]; i[giebel] = stufe(np.where(ug >= 0, licht(ux, uy), -licht(ux, uy))) + _haut(art, v[giebel] + 4096, hu - np.abs(ug) + 7, seed)
        i = np.clip(i, 0, 4); c = L[i]; c[~giebel & (a < 2.2)] = FIRST if art in ("ziegel", "rotziegel", "patina", "blech", "schiefer") else L[0]; c[~giebel & (v >= 2.2) & (v < 3.4)] = L[3]
        if form == "walm": c[(np.abs(q - a) < 1.3) & (np.abs(u) > hu - hv)] = L[0]
        if art == "schnee": z = hv - a < 5 + 6 * N.value(u + 4096, v + 4096, 18, seed); c[z] = np.array(D["holz"], np.uint8)[np.clip(i + 1, 0, 4)][z]            # Traufe: Schnee ist abgerutscht, Holz schaut vor
        rgb[m] = c
    elif form == "shed":                                                          # Sheddach: Sägezähne quer zum First, Glasband leuchtet
        per = 58; t = np.floor(V + hv).astype(np.int64) % per; u = np.floor(U).astype(np.int64)
        i = 1 + (t > 30) + (u % 32 == 0) * 1 - (u % 32 == 1) * 1 + (N.fbm(u + 4096, t + (np.floor(V + hv).astype(np.int64) // per) * 97, 40, seed) > 0.66)
        rgb[m] = L[np.clip(i, 0, 4)][m]
        b = m & (t >= 38) & (t < 53); g = np.array([GLUT[2], GLUT[1], (232, 150, 60)], np.uint8)[(N.hash2(u // 32, np.floor(V + hv).astype(np.int64) // per, seed + 5) * 3).astype(np.int64)]
        rgb[b] = g[b]; rgb[b & (u % 16 == 0)] = (74, 52, 34); rgb[m & (t == 45) & (u % 16 != 0)] = GLUT[3]; rgb[m & (t >= 53)] = D["schiefer"][4]; rgb[m & ((t == 37) | (t == 0))] = L[4 if art == "shed" else 3]
    elif form in ("stufe", "stufen"):                                             # Terrassen aus Stein, nach innen höher; jede Seite im eigenen Licht
        tritt = 20 if form == "stufen" else 34; a, b = hu - np.abs(U), hv - np.abs(V); b = b * hu / hv if form == "stufen" else b; innen = np.minimum(a, b)
        r = np.floor(innen / tritt).astype(np.int64); q = innen - r * tritt; seite = np.where(a < b, np.where(U >= 0, licht(ux, uy), -licht(ux, uy)), np.where(V >= 0, licht(vx, vy), -licht(vx, vy)))
        grenze = 99 if form == "stufen" else 1; q = np.where(r > grenze, 99, q)
        lang = np.where(a < b, V, U).astype(np.int64) + 4096
        i = np.where(q < 7, 1 + stufe(seite), stufe(seite) if form == "stufen" else 1) + (N.hash2(lang // 26, r, seed) < 0.3) * 1 - (N.hash2(lang // 26, r, seed + 1) < 0.2) * 1
        i[(q < 1.2)] = 4; i[(lang % 26 == 0) & (q > 7)] += 1; i[(q >= 7) & (q < 8.2)] = 0
        i += (N.fbm(U + 4096, V + 4096, 30, seed + 3) > 0.66); rgb[m] = L[np.clip(i, 0, 4)][m]
        mo = m & (N.fbm(U + 4096, V + 4096, 26, seed + 7) > (0.62 if art == "stein" else 0.70)) & (N.hash2(np.floor(U / 2).astype(np.int64), np.floor(V / 2).astype(np.int64), seed + 8) < 0.7)
        rgb[mo] = np.array(KW.DSCH[0], np.uint8)[np.clip(i + 1, 1, 4)][mo] if art == "stein" else np.array([(150, 156, 88), (122, 130, 70)], np.uint8)[(i > 1).astype(int)][mo]
    elif form == "eis":                                                           # Gletscher: große, flach beleuchtete Bruchflächen
        u, v = np.floor(U).astype(np.int64) + 8192, np.floor(V).astype(np.int64) + 8192; d1, d2, ox, oy, idv = N.cells(u, v, 150, seed)
        p1, p2, *_ , id2 = N.cells(u + 77, v + 31, 64, seed + 5)
        i = (idv * 3.4).astype(np.int64) + (id2 > 0.7) - (id2 < 0.2); i = np.clip(i, 0, 3); i[(p2 - p1 < 1.4)] += 1; i[(d2 - d1 < 2.2)] = 0; i[(d2 - d1 >= 2.2) & (d2 - d1 < 5)] += 1
        rgb[m] = L[np.clip(i, 0, 4)][m]; g = m & (N.hash2(u, v, seed + 9) < 0.004); rgb[g] = (255, 255, 255)
    else:                                                                         # flach mit Brüstung
        u, v = np.floor(U).astype(np.int64) + 4096, np.floor(V).astype(np.int64) + 4096; fl = N.fbm(u, v, 40, seed)
        i = 1 + (fl > 0.66) - (fl < 0.30) + (N.hash2(u, v, seed + 1) < 0.02); i[(u % 72 == 0) | (v % 72 == 0)] += 1
        rgb[m] = L[np.clip(i, 0, 4)][m]; b = m & (aussen <= 6); rgb[b] = L[0]; rgb[m & (aussen > 5) & (aussen <= 6.5)] = L[4]
        s = m & (aussen > 6.5) & (aussen < 13) & (ndi.shift(aussen, (4, 6), order=0) <= 6.5); rgb[s] = L[3]
    r = m & (aussen <= 1.1); rgb[r] = INK
    if form in ("sattel", "walm", "shed"): r = m & (aussen > 1.1) & (aussen <= 2.4); rgb[r] = L[1]; r = m & (aussen > 2.4) & (aussen <= 3.4); rgb[r] = L[4]


# ---------------------------------------------------------------- Dachsachen: fn(im (RGBA), d, x, y, seed, wind) auf dem Dach, (x, y) = Fuß
def _schatten(d, form, box): getattr(d, form)(box, fill=(20, 20, 26, 90))


def _ring(d, x, y, R, col, zaehne, dicke=0.42):
    pts = []
    for i in range(zaehne * 4):
        r = R if i % 4 in (1, 2) else R * 0.80; w = 2 * math.pi * (i + 0.5) / (zaehne * 4); pts.append((x + r * math.cos(w), y + r * math.sin(w)))
    d.polygon([(a + 3, b + 3) for a, b in pts], fill=(20, 20, 26, 255) if d.mode == "RGB" else (20, 20, 26, 110)); d.polygon(pts, fill=col[1], outline=col[4])
    d.ellipse([x - R * .62, y - R * .62, x + R * .62, y + R * .62], fill=col[2], outline=col[3]); d.arc([x - R * .7, y - R * .7, x + R * .7, y + R * .7], 180, 280, fill=col[0], width=2)
    for i in range(6):
        w = math.pi * i / 3; d.line([(x, y), (x + R * .6 * math.cos(w), y + R * .6 * math.sin(w))], fill=col[1], width=max(2, int(R * .14)))
    d.ellipse([x - R * .22, y - R * .22, x + R * .22, y + R * .22], fill=col[3], outline=col[4]); d.ellipse([x - R * .09, y - R * .09, x + R * .09, y + R * .09], fill=col[0])


def z_schornstein(im, d, x, y, s, gross=1.0):
    r = int(7 * gross); h = int(20 * gross); K = T["klinker"]
    _schatten(d, "polygon", [(x + r, y - 2), (x + r + h, y + h // 2 - 2), (x + r + h - 4, y + h // 2 + 6), (x - r + 4, y + 3)])
    d.rectangle([x - r, y - h, x + r, y], fill=K[2], outline=INK); d.rectangle([x - r + 1, y - h, x - r + 3, y - 1], fill=K[0]); d.rectangle([x + r - 3, y - h, x + r - 1, y - 1], fill=K[3])
    for j in range(y - h + 4, y, 4): d.line([(x - r + 1, j), (x + r - 1, j)], fill=K[3])
    d.ellipse([x - r - 2, y - h - r // 2 - 3, x + r + 2, y - h + r // 2 + 3], fill=K[1], outline=INK); d.ellipse([x - r + 2, y - h - r // 2, x + r - 2, y - h + r // 2], fill=(26, 20, 20))


def z_zahnrad(im, d, x, y, s): _ring(d, x, y - 4, 15, MESSING if s % 3 else KUPFER, 11)


def z_gaube(im, d, x, y, s):
    _schatten(d, "polygon", [(x + 10, y - 10), (x + 18, y - 4), (x + 18, y + 6), (x + 2, y + 4)]); d.polygon([(x - 10, y - 12), (x, y - 20), (x + 10, y - 12)], fill=D["schiefer"][1], outline=INK)
    d.rectangle([x - 9, y - 12, x + 9, y], fill=T["kalk"][1], outline=INK); d.rectangle([x - 5, y - 10, x + 5, y - 2], fill=GLAS[2]); d.line([(x, y - 10), (x, y - 2)], fill=T["kalk"][0]); d.line([(x - 4, y - 4), (x - 2, y - 7)], fill=GLAS[0])


def z_oberlicht(im, d, x, y, s):
    d.rectangle([x - 8, y - 12, x + 8, y], fill=T["creme"][1], outline=INK); d.rectangle([x - 6, y - 10, x + 6, y - 2], fill=GLUT[1] if s % 2 else GLAS[1]); d.line([(x, y - 10), (x, y - 2)], fill=T["creme"][3]); d.line([(x - 5, y - 4), (x - 2, y - 8)], fill=(255, 255, 255))


def z_luefter(im, d, x, y, s):
    _schatten(d, "ellipse", [x - 6, y - 10, x + 16, y + 6]); d.ellipse([x - 10, y - 18, x + 10, y + 2], fill=D["blech"][1], outline=INK); d.ellipse([x - 7, y - 15, x + 7, y - 1], fill=D["blech"][3])
    for i in range(6): w = math.pi * i / 3 + s; d.line([(x, y - 8), (x + 7 * math.cos(w), y - 8 + 7 * math.sin(w))], fill=D["blech"][0])
    d.ellipse([x - 2, y - 10, x + 2, y - 6], fill=INK)


def z_tank(im, d, x, y, s):
    K = KUPFER if s % 2 else D["blech"]; _schatten(d, "ellipse", [x - 4, y - 14, x + 24, y + 10]); d.rectangle([x - 13, y - 20, x + 13, y], fill=K[2], outline=INK); d.rectangle([x - 11, y - 19, x - 7, y - 1], fill=K[0]); d.rectangle([x + 8, y - 19, x + 12, y - 1], fill=K[3])
    d.ellipse([x - 13, y - 28, x + 13, y - 12], fill=K[1], outline=INK); d.arc([x - 9, y - 25, x + 9, y - 15], 180, 300, fill=K[0]); d.line([(x - 12, y - 8), (x + 12, y - 8)], fill=K[4])


def z_rohr(im, d, x, y, s):
    K = KUPFER; L = 26 + s % 14
    d.line([(x - L + 4, y + 4), (x + L + 4, y + 4)], fill=(20, 20, 26, 110), width=7); d.line([(x - L, y), (x + L, y)], fill=K[4], width=9); d.line([(x - L, y), (x + L, y)], fill=K[2], width=7); d.line([(x - L, y - 2), (x + L, y - 2)], fill=K[0], width=2)
    for q in (-L, 0, L): d.rectangle([x + q - 2, y - 6, x + q + 2, y + 6], fill=K[3], outline=K[4])


def z_solar(im, d, x, y, s):
    for i in range(3):
        for j in range(2):
            a, b = x - 33 + i * 22, y - 28 + j * 15; d.rectangle([a + 3, b + 3, a + 23, b + 16], fill=(20, 20, 26, 90)); d.rectangle([a, b, a + 20, b + 13], fill=(38, 62, 120), outline=(196, 204, 212))
            for q in (a + 7, a + 14): d.line([(q, b + 1), (q, b + 12)], fill=(70, 100, 168))
            d.line([(a + 1, b + 7), (a + 19, b + 7)], fill=(70, 100, 168)); d.line([(a + 2, b + 5), (a + 5, b + 2)], fill=(150, 184, 232))


def z_klima(im, d, x, y, s):
    d.rectangle([x - 8, y - 9, x + 17, y + 6], fill=(20, 20, 26, 90)); d.rectangle([x - 12, y - 15, x + 12, y], fill=(226, 228, 226), outline=INK); d.rectangle([x - 12, y - 4, x + 12, y], fill=(168, 174, 176), outline=INK); d.ellipse([x - 8, y - 14, x + 1, y - 5], fill=(120, 126, 130), outline=INK); d.line([(x + 4, y - 13), (x + 10, y - 13)], fill=(150, 156, 160)); d.line([(x + 4, y - 10), (x + 10, y - 10)], fill=(150, 156, 160))


def z_mast(im, d, x, y, s):
    d.line([(x, y), (x + 22, y + 11)], fill=(20, 20, 26, 110), width=2); d.line([(x, y), (x, y - 40)], fill=(70, 74, 80), width=3); d.line([(x - 1, y), (x - 1, y - 40)], fill=(200, 60, 50))
    for j in (12, 22, 32): d.line([(x - 8 + j // 6, y - j), (x + 8 - j // 6, y - j)], fill=(90, 94, 100))
    d.ellipse([x - 2, y - 44, x + 2, y - 40], fill=(255, 90, 70))


def z_uhr(im, d, x, y, s):
    d.ellipse([x - 12, y - 24, x + 16, y + 4], fill=(20, 20, 26, 110)); d.ellipse([x - 14, y - 28, x + 14, y], fill=MESSING[2], outline=INK); d.ellipse([x - 11, y - 25, x + 11, y - 3], fill=(252, 244, 220), outline=MESSING[4])
    d.line([(x, y - 14), (x, y - 22)], fill=INK, width=2); d.line([(x, y - 14), (x + 6, y - 11)], fill=INK, width=2)


def _pflanze(art, R):
    def f(im, d, x, y, s):
        r = R + s % 7; kr = KW._blatt(art, r, s % 97 + 1); sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse([x - r * .7 + 6, y - r * .6 + 5, x + r * .8 + 6, y + r * .7 + 5], fill=(20, 26, 30, 96)); im.alpha_composite(sh); KW._rand(im, kr, x - r, y - r - r // 4)
    return f


def z_moos(im, d, x, y, s):
    for i in range(22):
        a, b = N.hash2(i, s, 5), N.hash2(i, s, 6); r = 1 + int(N.hash2(i, s, 7) * 3); px, py = x + int((a - .5) * 34), y + int((b - .5) * 22); d.rectangle([px, py, px + r, py + 1], fill=KW.DSCH[0][1 + i % 3])


def z_schneehaube(im, d, x, y, s): d.ellipse([x - 14, y - 8, x + 16, y + 8], fill=D["schnee"][2]); d.ellipse([x - 14, y - 10, x + 13, y + 5], fill=D["schnee"][0])


ZEUG = dict(schornstein=z_schornstein, zahnrad=z_zahnrad, gaube=z_gaube, oberlicht=z_oberlicht, luefter=z_luefter, tank=z_tank, rohr=z_rohr, solar=z_solar, klima=z_klima, mast=z_mast, uhr=z_uhr,
            moos=z_moos, schneehaube=z_schneehaube, busch=_pflanze("dschungel", 20), palme=_pflanze("palme", 26), tanne=_pflanze("tanne", 18))
MIN_FREI = dict(solar=40, tank=22, zahnrad=20, rohr=36, palme=12, busch=10, tanne=10)      # Pixel bis zum Dachrand


# ---------------------------------------------------------------- Körper
def _rechteck(e, H):
    """Dachrechteck eines gedrehten Hauses: so weit verkleinert, dass Dach und die H Pixel Fassade darunter zusammen im Grundriss bleiben"""
    w = math.radians(e["winkel"] % 180); c, s = abs(math.cos(w)), abs(math.sin(w)); a, b = e["lang"], e["breit"]
    H = int(min(H, (a - max(72, a * .52)) / max(s, 1e-6), (b - max(72, b * .52)) / max(c, 1e-6))); H = max(H, 18)
    a, b = max(48, a - H * s), max(48, b - H * c); mx, my = e["mitte"][0], e["mitte"][1] - H / 2; c, s = math.cos(w), math.sin(w)
    return [(mx + u * c - v * s, my + u * s + v * c) for u, v in ((-a / 2, -b / 2), (a / 2, -b / 2), (a / 2, b / 2), (-a / 2, b / 2))], (mx, my), a / 2, b / 2, w, H


def _lage(poly):
    """umschreibendes Rechteck entlang der längsten Kante -> (Mitte, halbe Länge, halbe Breite, Winkel); der First liegt längs"""
    n = len(poly); i = max(range(n), key=lambda i: math.dist(poly[i], poly[(i + 1) % n])); (ax, ay), (bx, by) = poly[i], poly[(i + 1) % n]; w = math.atan2(by - ay, bx - ax); c, s = math.cos(w), math.sin(w)
    us = [x * c + y * s for x, y in poly]; vs = [-x * s + y * c for x, y in poly]; u, v = (min(us) + max(us)) / 2, (min(vs) + max(vs)) / 2; hu, hv = (max(us) - min(us)) / 2, (max(vs) - min(vs)) / 2
    m = (u * c - v * s, u * s + v * c)
    return (m, hu, hv, w % math.pi) if hu >= hv else (m, hv, hu, (w + math.pi / 2) % math.pi)


def _maske(pts, w, h):
    im = Image.new("1", (w, h), 0); ImageDraw.Draw(im).polygon([(round(x, 2), round(y, 2)) for x, y in pts], fill=1, outline=1); return np.asarray(im).copy()


def _bau(e, sperre):
    st = stil(e.get("stil", "backstein")); seed = int(e.get("seed", 0)); rng = N.rnd(seed * 7919 + 13)
    H = int(e["hoehe"]) if e.get("hoehe") else AT + EG + (int(e.get("geschosse", 2)) - 1) * st.get("og", OG)
    dart = e.get("dach") or _wahl(st["dach"], rng); form = e.get("form") or FORM.get(dart, "sattel")
    if "polygon" in e:
        fuss = e["polygon"]; mitte, hu, hv, w = _lage(fuss)
        if e.get("winkel") is not None and abs(math.cos(math.radians(e["winkel"]) - w)) < 0.71: hu, hv, w = hv, hu, (w + math.pi / 2) % math.pi
        hoch = max(p[1] for p in fuss) - min(p[1] for p in fuss); H = int(min(H, hoch * 0.45)); dachpoly = None
    else:
        dachpoly, mitte, hu, hv, w, H = _rechteck(e, H); fuss = None
    alle = fuss or (dachpoly + [(x, y + H) for x, y in dachpoly])
    x0, y0 = math.floor(min(p[0] for p in alle)) - RL, math.floor(min(p[1] for p in alle)) - RO; bw, bh = math.ceil(max(p[0] for p in alle)) + 5 - x0, math.ceil(max(p[1] for p in alle)) + 26 - y0
    rel = lambda P: [(x - x0, y - y0) for x, y in P]
    if fuss: mask = _maske(rel(fuss), bw, bh); kpts = rel(fuss)
    else:
        r = _maske(rel(dachpoly), bw, bh); mask = r.copy()                        # Dach und alles bis H Pixel darunter
        k = 1; t = 0
        while t < H:
            k = min(k, H - t); mask[k:] |= mask[:-k].copy(); t += k; k *= 2
        kpts = [(x, y + H) for x, y in rel(dachpoly)]
    if "innen" in e: mask &= _maske(rel(e["innen"]), bw, bh)
    if sperre is not None:
        mask &= ~sperre(x0, y0, bw, bh)
        lab, n = ndi.label(mask)
        if n > 1:
            gr = np.bincount(lab.ravel()); gr[0] = 0; q = int(gr.argmax())
            if "teil" in e:                                                       # der Weg teilt das Gebäude (Tor): der Teil, der diesem Punkt am nächsten liegt
                m = ndi.center_of_mass(mask, lab, range(1, n + 1)); q = min((j for j in range(1, n + 1) if gr[j] > 600), key=lambda j: math.hypot(m[j - 1][1] + x0 - e["teil"][0], m[j - 1][0] + y0 - e["teil"][1]), default=q)
            mask = lab == q
    info = dict(fenster=[], tueren=[], schilder=[], licht=[]); leer = dict(spr=None, mask=mask, H=H, info=info)
    if mask.sum() < 400: return leer, x0, y0
    db, dt = KH._laeufe(mask); wall = mask & (db <= H); roof = mask & ~wall
    if roof.sum() < 0.2 * mask.sum(): H = max(12, H // 2); wall = mask & (db <= H); roof = mask & ~wall
    if not roof.any(): return leer, x0, y0
    rgb = np.zeros((bh, bw, 3), np.uint8); p = np.array(_ton(st), np.uint8); rgb[wall] = p[2]
    # Kanten nach Süden: jede bekommt ihren Streifen Fassade
    ys, xs = np.nonzero(wall); unten = ys + db[ys, xs] - 1; best = np.full(len(ys), 1e9)
    fl = sum(kpts[i][0] * kpts[(i + 1) % len(kpts)][1] - kpts[(i + 1) % len(kpts)][0] * kpts[i][1] for i in range(len(kpts))); sgn = 1 if fl > 0 else -1; ecken = []
    for i in range(len(kpts)):
        (ax, ay), (bx, by) = kpts[i], kpts[(i + 1) % len(kpts)]
        if (ax - bx) * sgn <= 1.5: continue
        if ax > bx: ax, ay, bx, by = bx, by, ax, ay
        xa, xb = int(math.floor(ax)), int(math.ceil(bx)); W = xb - xa + 1; sl = (by - ay) / max(1e-6, bx - ax); k = 0 if sl < -0.18 else 2 if sl > 0.35 else 1
        nah = np.abs(ay + sl * (xs - ax) - unten); g = (xs >= xa) & (xs <= xb) & (nah < best) & (nah < (400 if "innen" in e else 90) + abs(sl) * 4)
        if not g.any(): continue
        tu = [int(t - x0 - xa) for t in e.get("tueren", ()) if xa + 12 <= t - x0 <= xb - 12]
        tu = [t for t in tu if (g & (xs == t + xa) & (np.abs(unten - (e["tuer_y"] - y0)) < 70 if "tuer_y" in e else True)).any()]
        f, fen, glut = fassade(W, H, st, k, seed * 13 + i * 101 + 1, tu, e.get("schild")); best[g] = nah[g]
        z = H - db[ys[g], xs[g]]; rgb[ys[g], xs[g]] = f[z, xs[g] - xa]; ecken.append(xa); ecken.append(xb)
        for q, l in ((fen, info["fenster"]), ([(t, H - 12) for t in tu], info["tueren"])):
            for fx, fy in q:
                x = fx + xa; sp = np.nonzero(g & (xs == x))[0]
                if len(sp): l.append((x - RL, int(unten[sp[0]]) - H + 1 + fy - RO))
    g = best >= 1e9                                                               # Wand ohne passende Kante (angeschnittener Grundriss): Mauerwerk ohne Fenster
    if g.any(): rgb[ys[g], xs[g]] = mauer(bw, H, st, 2, seed * 13 + 7)[H - db[ys[g], xs[g]], xs[g]]
    dx = (np.arange(bw, dtype=np.float32) + (0.5 + x0 - mitte[0]))[None, :]; dy = (np.arange(bh, dtype=np.float32) + (0.5 + y0 - mitte[1] + (0 if fuss is None else H / 2)))[:, None]; c, s = math.cos(w), math.sin(w)
    U, V = dx * c + dy * s, dy * c - dx * s; innen = _innenabstand(roof)
    if fuss: hu, hv = max(20.0, float(np.abs(U[roof]).max())), max(20.0, float(np.abs(V[roof]).max()))
    dach(rgb, roof, U, V, hu, hv, dart, w, seed, form, innen)
    a = np.zeros((bh, bw, 4), np.uint8); a[..., :3] = rgb; a[mask, 3] = 255
    trauf = wall & np.roll(roof, 1, 0); a[trauf, :3] = INK; tr2 = wall & np.roll(trauf, 1, 0); a[tr2, :3] = p[4]; tr3 = wall & np.roll(tr2, 1, 0); a[tr3, :3] = p[3]
    im = Image.fromarray(a); zeug = e.get("zeug", True)
    if zeug is not False and roof.any():
        im = _zeug(im, roof, innen, U, V, hu, hv, w, st if zeug is True else {**st, "zeug": None}, None if zeug is True else zeug, rng, seed, e.get("dichte", 1.0))
        a = np.asarray(im).copy()
    rand = mask & ~ndi.binary_erosion(mask); a[rand & (a[..., 3] > 0), :3] = INK
    im = Image.fromarray(a); ueb = a[..., 3] > 0                                   # Dachsachen dürfen über die Dachkante ragen (Schornstein, Krone)
    return dict(spr=im, top=None, mask=mask, roof=roof, H=H, info=info, sch={}, da=ueb), x0, y0


def _zeug(im, roof, frei, U, V, hu, hv, w, st, liste, rng, seed, dichte):
    belegt = []; out = []; c, s = math.cos(w), math.sin(w)
    if liste is None:
        n = int(min(9, roof.sum() / 15000 * dichte + rng.random() * 1.3)); namen = [_wahl(st["zeug"], rng) for _ in range(n)] if st.get("zeug") else []
    else: namen = list(liste)
    ys, xs = np.nonzero(frei > 14)
    if not len(ys) and liste is None: return im
    for nm in namen:
        if isinstance(nm, (tuple, list)):
            nm, u, v = nm[:3]; j = int(np.argmin((U[roof] - u * hu) ** 2 + (V[roof] - v * hv) ** 2)); ry, rx = np.nonzero(roof); out.append((int(ry[j]), int(rx[j]), nm)); continue
        g = MIN_FREI.get(nm, 14); ys, xs = np.nonzero(frei > g)
        if not len(ys): continue
        for _ in range(12):
            j = int(rng.integers(0, len(ys))); y, x = int(ys[j]), int(xs[j])
            if all(math.hypot(x - a, y - b) > 34 for a, b in belegt): belegt.append((x, y)); out.append((y, x, nm)); break
    for y, x, nm in sorted(out):
        lage = Image.new("RGBA", (180, 180), (0, 0, 0, 0)); ZEUG[nm](lage, ImageDraw.Draw(lage), 90, 100, (seed * 7 + x * 3 + y) % 997); KW._rand(im, lage, x - 90, y - 100)
    return im


@functools.lru_cache(900)
def _gemerkt(key):
    e, sperre = _AUFTRAG[key]
    return _bau(e, sperre)


_AUFTRAG = {}


def bauten(base, top, liste, sperre=None):
    """siehe Kopf. Einträge mit key müssen in WELTPIXELN stehen und versatz=(x0, y0) tragen (render tut das): Dann wird das Bild gemerkt und nur versetzt."""
    recs = []
    for e in liste:
        if e.get("key") is not None:
            ox, oy = e["versatz"]; _AUFTRAG[e["key"]] = (e, sperre); rec, x, y = _gemerkt(e["key"]); x, y = x - ox, y - oy
        else: rec, x, y = _bau(e, sperre)
        recs.append((rec, x, y, int(e.get("boden", 0))) if rec["spr"] is not None else None)
    im_bild = [r and r[1] < base.width and r[2] < base.height and r[1] + r[0]["mask"].shape[1] > -160 and r[2] + r[0]["mask"].shape[0] > -160 for r in recs]; recs = [r if d else None for r, d in zip(recs, im_bild)]
    if not any(recs): return [None] * len(recs)
    ang = KH._setze_bauten(base, top, [r for r in recs if r])
    it = iter(ang)
    return [next(it) if r else None for r in recs]


def bau(base, top, **eintrag): return bauten(base, top, [eintrag])[0]


# ---------------------------------------------------------------- einzelne Dinge
def _setz(base, top, fn, x, y, r, ebene="base"):
    im = Image.new("RGBA", (2 * r, 2 * r), (0, 0, 0, 0)); fn(im, ImageDraw.Draw(im), r, r); KW._rand(base if ebene == "base" else top, im, int(x) - r, int(y) - r)


def schornstein(base, top, x, y, seed=0, gross=2.0, ebene="base"): _setz(base, top, lambda im, d, a, b: z_schornstein(im, d, a, b, seed, gross), x, y, int(40 * gross), ebene)


def zahnrad(base, top, x, y, seed=0, R=40, zaehne=14, metall="messing", ebene="base"):
    _setz(base, top, lambda im, d, a, b: _ring(d, a, b, R, {"messing": MESSING, "kupfer": KUPFER, "eisen": T["eisen"], "blech": D["blech"]}[metall], zaehne), x, y, int(R * 1.3) + 6, ebene)


def turm(base, top, x, y, seed=0, R=58, hoehe=430, ringe=7, farben=((200, 60, 48), (246, 240, 228))):
    """Leuchtturm: (x, y) = Mitte des Fußes. Sockel und Schatten in base, der Schaft ragt in top nach oben"""
    sh = np.zeros((base.height, base.width), bool); L = int(hoehe * .5)
    for q in range(0, L, 4):
        r = int(R * (1 - .35 * q / L)); cx, cy = x + q, y + q // 2
        yy, xx = np.ogrid[max(0, cy - r // 2):min(base.height, cy + r // 2 + 1), max(0, cx - r):min(base.width, cx + r + 1)]
        if yy.size and xx.size: sh[yy[0, 0]:yy[-1, 0] + 1, xx[0, 0]:xx[0, -1] + 1] |= ((xx - cx) / r) ** 2 + ((yy - cy) / (r / 2 + 1)) ** 2 <= 1
    KH.schatten_anwenden(base, sh)
    w, h = 2 * R + 60, hoehe + 150; im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); a = np.zeros((h, w, 4), np.uint8); cx, fuss = w // 2, h - R // 2 - 8; Y, X = np.mgrid[0:h, 0:w]; t = (fuss - Y) / hoehe
    r = R * (1 - .38 * np.clip(t, 0, 1)); q = (X - cx) / r; bogen = np.sqrt(np.clip(1 - q * q, 0, 1)) * r * .45; z = (Y - fuss) - bogen          # Höhe auf der runden Wand
    m = (np.abs(q) <= 1) & (Y <= fuss + bogen) & (Y >= fuss - hoehe + 0); ring = np.floor((-z) / (hoehe / ringe)).astype(int) % 2
    lt = np.where(q < -.55, 1.06, np.where(q < .15, 1.0, np.where(q < .6, .84, .68)))[..., None]
    a[m, :3] = np.clip(np.where(ring[..., None] == 0, np.array(farben[0]), np.array(farben[1])) * lt, 0, 255)[m]; a[m, 3] = 255
    fug = m & ((np.floor(-z).astype(int) % 12) == 0); a[fug, :3] = (a[fug, :3] * .9).astype(np.uint8); rand = m & ~ndi.binary_erosion(m); a[rand, :3] = INK
    im = Image.fromarray(a); d = ImageDraw.Draw(im); ob = fuss - hoehe; R2 = int(R * .62)
    for j in range(3):
        yy = fuss - int(hoehe * (.24 + .24 * j)) + R // 3; d.rectangle([cx - 6, yy - 18, cx + 6, yy], fill=GLAS[3], outline=INK); d.rectangle([cx - 4, yy - 16, cx + 4, yy - 9], fill=GLUT[1])
    d.rectangle([cx - 12, fuss + R // 2 - 34, cx + 12, fuss + R // 2 - 6], fill=T["block"][3], outline=INK); d.pieslice([cx - 12, fuss + R // 2 - 46, cx + 12, fuss + R // 2 - 22], 180, 360, fill=T["block"][2], outline=INK)
    d.ellipse([cx - R2 - 18, ob - 12, cx + R2 + 18, ob + 34], fill=T["eisen"][2], outline=INK); d.ellipse([cx - R2 - 14, ob - 14, cx + R2 + 14, ob + 26], fill=T["eisen"][1])         # Umgang, Laterne, Kuppel
    d.rectangle([cx - R2 + 6, ob - 44, cx + R2 - 6, ob + 6], fill=GLUT[1], outline=INK); d.rectangle([cx - R2 + 8, ob - 42, cx - 4, ob + 4], fill=GLUT[0])
    for q in range(cx - R2 + 6, cx + R2, 12): d.line([(q, ob - 44), (q, ob + 6)], fill=T["eisen"][3], width=2)
    d.pieslice([cx - R2 - 2, ob - 84, cx + R2 + 2, ob - 16], 180, 360, fill=farben[0], outline=INK); d.pieslice([cx - R2 + 5, ob - 80, cx - 2, ob - 22], 180, 360, fill=tuple(min(255, int(c * 1.22)) for c in farben[0])); d.rectangle([cx - R2 - 5, ob - 52, cx + R2 + 5, ob - 46], fill=T["eisen"][2], outline=INK)
    d.line([(cx, ob - 84), (cx, ob - 102)], fill=INK, width=3); d.ellipse([cx - 4, ob - 108, cx + 4, ob - 100], fill=MESSING[1], outline=INK)
    for q in range(-R2 - 16, R2 + 17, 8): yy = ob + 6 + int(20 * math.sqrt(max(0, 1 - (q / (R2 + 17)) ** 2))); d.line([(cx + q, yy - 12), (cx + q, yy)], fill=INK)
    d.arc([cx - R2 - 17, ob - 26, cx + R2 + 17, ob + 15], 0, 180, fill=INK, width=2)
    KW._rand(top, im, int(x) - cx, int(y) - fuss)


def rohrbruecke(base, top, x, y, seed=0, nach=(0, 0), dicke=11, metall="kupfer"):
    """Rohrbrücke über eine Gasse (nur top), von (x, y) nach `nach`; darunter bleibt alles begehbar, Schatten am Boden"""
    K = KUPFER if metall == "kupfer" else MESSING if metall == "messing" else D["blech"]; (x2, y2) = nach; L = math.hypot(x2 - x, y2 - y) or 1; n = max(1, int(L // 60)); q = 26
    sh = Image.new("1", base.size, 0); ImageDraw.Draw(sh).line([(x + q, y + q // 2 + 14), (x2 + q, y2 + q // 2 + 14)], fill=1, width=dicke * 2 + 4); KW.KB.schatte(base, np.asarray(sh))
    d = ImageDraw.Draw(top); nx, ny = -(y2 - y) / L, (x2 - x) / L
    for v in (-dicke * .75, dicke * .75):
        p, r = (x + nx * v, y + ny * v), (x2 + nx * v, y2 + ny * v); d.line([p, r], fill=INK, width=dicke + 2); d.line([p, r], fill=K[2], width=dicke); h = -1 if ny > 0 else 1
        d.line([(p[0] + nx * 3 * h, p[1] + ny * 3 * h), (r[0] + nx * 3 * h, r[1] + ny * 3 * h)], fill=K[0], width=3)
    for i in range(n + 1):
        cx, cy = x + (x2 - x) * i / n, y + (y2 - y) * i / n; e = dicke * 1.6; d.line([(cx - nx * e, cy - ny * e), (cx + nx * e, cy + ny * e)], fill=K[4], width=7); d.line([(cx - nx * e, cy - ny * e), (cx + nx * e, cy + ny * e)], fill=K[1], width=3)


def vordach(base, top, x, y, seed=0, breit=52, tief=22, farbe=(166, 60, 46), streifen=(246, 236, 214)):
    """Vordach über einer Tür (top): (x, y) = Mitte an der Wand"""
    d = ImageDraw.Draw(top); a = x - breit // 2
    for i in range(0, breit, 8): d.polygon([(a + i, y), (min(a + i + 8, a + breit), y), (min(a + i + 8, a + breit), y + tief), (a + i, y + tief)], fill=farbe if (i // 8) % 2 == 0 else streifen)
    d.line([(a, y), (a + breit, y)], fill=INK); d.line([(a, y + tief), (a + breit, y + tief)], fill=INK); d.line([(a, y), (a, y + tief)], fill=INK); d.line([(a + breit, y), (a + breit, y + tief)], fill=INK)


KATALOG = {"schornstein": schornstein, "zahnrad": zahnrad, "turm": turm, "rohrbruecke": rohrbruecke, "vordach": vordach}


if __name__ == "__main__":                 # python tools/park/k_bau.py demo datei.png: alle Stile und Dächer
    if sys.argv[1:2] == ["demo"]:
        W, n = 1760, len(STILE); base = Image.new("RGBA", (W, 1500), (196, 184, 160, 255)); top = Image.new("RGBA", base.size, (0, 0, 0, 0)); L = []
        for i, s in enumerate(STILE):
            x, y = 130 + (i % 6) * 290, 170 + (i // 6) * 330
            L.append(dict(mitte=(x, y), lang=224, breit=270, winkel=(i * 37) % 180, stil=s, geschosse=2 + i % 3, seed=i + 1)); L.append(dict(mitte=(x + 140, y + 60), lang=150, breit=130, winkel=(i * 53 + 20) % 180, stil=s, geschosse=2, seed=i + 40))
        for i, q in enumerate(("shed", "stufen", "eis", "glas")): L.append(dict(polygon=[(40 + i * 440, 1130), (440 + i * 440, 1130), (440 + i * 440, 1440), (40 + i * 440, 1440)], stil=("backstein", "tempel", "gletscher", "kontor")[i], dach=q, hoehe=90, seed=i, tueren=[240 + i * 440], schild=(120, 40, 30)))
        bauten(base, top, L); Image.alpha_composite(base, top).convert("RGB").save(sys.argv[2]); print(sys.argv[2])
