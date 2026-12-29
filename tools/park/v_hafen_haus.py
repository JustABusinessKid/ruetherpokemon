"""Hafenstadt, Häuser: macht aus den Körpern von k_bau nordische Hafenhäuser. Grundriss, Dachlage und Schatten bleiben die des Gerüsts; neu sind Fassade
(Läden, Türen, Ladenfronten, Speicherluken mit Kranbalken, Maueranker, Blumenkästen, Alterung), Giebel (Treppe, Glocke, Dreieck), Gauben an der Traufe,
Dachfarben und Dachsachen (Altan, Ausguck, Möwen, Netze, Wetterfahnen).

Wirkt nur auf Häuser, deren stil ein dict mit hafen=True ist (k_bau._bau ist dafür umhüllt, alle anderen Bereiche laufen unverändert durch).
stil(name, **mehr) -> dict für STIL["stile"], STIL["haus"][nr]["stil"] und GEBAEUDE[…]["stil"]:
    ton      Fünferreihe der Wand (TON)      art   ziegel | putz | fachwerk | bohle (Mauerwerk aus k_bau.mauer)
    typ      speicher | laden | wohn | schuppen | hotel | kneipe | halle (offene Bögen mit Ständen) | wc       giebel  stufen | glocke | dreieck | None
    laden    Dreierreihe der Fensterläden     zeichen  Name aus k_haeuser_teile.ZEICHEN fürs Hängeschild     markise  Dreierreihe     dachton  Fünferreihe"""
import math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
import k_bau as KU, k_haeuser as KH, k_wald as KW
import k_haeuser_teile as T

N, C, INK, RL, RO, _l = KU.N, KU.C, KU.INK, KU.RL, KU.RO, KU._l

# ---------------------------------------------------------------- Farben
TON = dict(
    creme=_l("FBF0D2", "F1E0B6", "DDC896", "B9A274", "857049"), sand=_l("F3DDB0", "E6C991", "CFAE74", "A98A57", "7A6240"), blau=_l("DCE9EE", "BFD3DD", "9FB8C6", "7A95A5", "546C7B"),
    salbei=_l("DDE3C8", "C3CDA8", "A4B088", "7F8C67", "5A6548"), weiss=_l("FFFFFF", "F4F1E8", "DDD7C8", "B8B09E", "877E6C"), backstein=_l("C4775A", "AF6047", "924B38", "70382B", "4C241C"),
    dunkelstein=_l("A7604A", "904D3B", "773C2F", "5B2D24", "3E1E18"), gelbstein=_l("E6C489", "D4AC6C", "B88F54", "94713F", "6A5030"), falun=_l("B8503C", "A03F2E", "863225", "66251C", "451812"),
    teer=_l("7B6A58", "665646", "524437", "3E3329", "2A221B"), wasserblau=_l("8FB3C4", "6F98AC", "557D92", "406173", "2C4553"), ocker=_l("F0CF84", "E0B862", "C49A48", "9C7936", "6E5526"))
DACHTON = dict(
    rot=_l("D2734B", "B85B3B", "9A4830", "743626", "4C231A"), braunrot=_l("BC644A", "A24F3B", "874030", "653026", "43201A"), orange=_l("E08A56", "CA6E42", "AA5533", "803E27", "54281B"),
    schiefer=_l("8492A2", "667485", "505C6C", "3C4654", "282F3A"), blaugrau=_l("93A4B0", "738592", "5B6B78", "44515D", "2E3740"), graubraun=_l("9A9288", "7C746B", "625B54", "4A443F", "322E2B"), patina=_l("A6D2BC", "7FB49E", "5E8C7D", "456B60", "2D4841"))
GRUEN, BLAU, ROT, DUNKEL, WEISS, GELB, TEER = C.GRUEN, C.BLAU, C.ROT, C.DUNKELHOLZ, C.WEISS, C.GELB, ((86, 76, 64), (60, 52, 44), (38, 32, 28))
HOLZ = C.HOLZ
T.ZEICHEN.update({
    "hf_anker": "...###.../...#.#.../...###.../..#####../....#..../#...#...#/##..#..##/.##.#.##./..#####../....#....", "hf_rad": "..#.#.#../..#####../#########/..#.#.#../##.###.##/..#.#.#../#########/..#####../..#.#.#..",
    "hf_i": "..##../..##../....../.###../..##../..##../..##../.####.", "hf_wc": ".#...#./###.###/.#...#./###.###/###.###/###.###/.#...#./.#...#.", "hf_kompass": "....#..../...##..../...##..../..####.../#########/...####../....##.../....##.../....#....",
    "hf_laterne": "..###../.#...#./#######/#ooooo#/#ooooo#/#ooooo#/#######/..###..", "hf_hummer": "##...##/##...##/.#.#.#./..###../.#####./..###../.#####./..###../.##.##."})


def stil(basis, **mehr):
    """basis: Eintrag aus STILE hier; Rückgabe passt für k_bau.stil"""
    return {**STILE[basis], **mehr}


def _st(vor, ton, art, typ="wohn", giebel=None, laden=GRUEN, dachton=None, zeug=None, **mehr):
    return dict(stil=vor, hafen=True, ton=TON[ton], art=art, typ=typ, giebel=giebel, laden=laden, dachton=dachton, zeug=zeug or dict(schornstein=6, hf_moewe=2, hf_altan=1, hf_wetterfahne=2, oberlicht=3, hf_netz=1, hf_ausguck=.5), **mehr)


STILE = {
    "speicher": _st("kontor", "backstein", "ziegel", "speicher", "stufen", GRUEN), "speicher_dunkel": _st("kontor", "dunkelstein", "ziegel", "speicher", "stufen", ROT, "graubraun"), "speicher_gelb": _st("kontor", "gelbstein", "ziegel", "speicher", "glocke", BLAU),
    "fach_creme": _st("fachwerk", "creme", "fachwerk", "wohn", "dreieck", BLAU), "fach_sand": _st("fachwerk", "sand", "fachwerk", "laden", "dreieck", GRUEN), "fach_blau": _st("fachwerk", "blau", "fachwerk", "wohn", "dreieck", ROT), "fach_weiss": _st("fachwerk", "weiss", "fachwerk", "laden", "dreieck", DUNKEL, "braunrot"),
    "putz_creme": _st("putz", "creme", "putz", "laden", "glocke", GRUEN), "putz_blau": _st("putz", "blau", "putz", "wohn", "glocke", BLAU), "putz_salbei": _st("putz", "salbei", "putz", "wohn", "stufen", DUNKEL), "putz_weiss": _st("putz", "weiss", "putz", "wohn", "stufen", BLAU), "putz_ocker": _st("putz", "ocker", "putz", "laden", "glocke", ROT),
    "hotel_weiss": _st("putz", "weiss", "putz", "hotel", "stufen", BLAU, "schiefer", markise=(C.BLAU, C.WEISS), zeichen="hf_anker"), "hotel_stein": _st("kontor", "backstein", "ziegel", "hotel", "glocke", WEISS, "schiefer", markise=(C.BLAU, C.WEISS), zeichen="hf_anker"), "hotel_creme": _st("putz", "creme", "putz", "hotel", "glocke", BLAU, "braunrot", markise=(C.BLAU, C.WEISS), zeichen="hf_anker"),
    "hotel_blau": _st("putz", "blau", "putz", "hotel", "stufen", WEISS, "blaugrau", markise=(C.BLAU, C.WEISS), zeichen="hf_anker"), "hotel_fach": _st("fachwerk", "creme", "fachwerk", "hotel", "dreieck", BLAU, "rot", markise=(C.BLAU, C.WEISS), zeichen="hf_anker"),
    "kajuete": _st("holz", "wasserblau", "bohle", "hotel", None, WEISS, zeug={"hf_moewe": 1}, zeichen="hf_hummer", tuer=C.WEINROT, markise=(C.WEINROT, C.WEISS)), "markthalle": _st("kontor", "gelbstein", "ziegel", "halle", None, GRUEN, zeug={"oberlicht": 1}, zeichen="fisch", tuer=C.GRUEN), "kneipe": _st("fachwerk", "creme", "fachwerk", "kneipe", "dreieck", ROT, "braunrot", zeichen="krug", tuer=C.DUNKELHOLZ, markise=(C.WEINROT, None)),
    "schiffskammer": _st("putz", "ocker", "putz", "laden", "glocke", BLAU, "rot", zeichen="schiff", tuer=C.BLAU, markise=(C.BLAU, C.WEISS)), "kontorhaus": _st("kontor", "backstein", "ziegel", "speicher", "stufen", GRUEN, "schiefer", zeichen="hf_kompass", tuer=C.GRUEN, zeug={"schornstein": 3, "hf_wetterfahne": 1}), "bootshaus": _st("holz", "falun", "bohle", "schuppen", "dreieck", WEISS, "graubraun", zeichen="schiff", tuer=C.GELB),
    "kiosk": _st("holz", "weiss", "bohle", "laden", None, BLAU, "schiefer", zeug={"hf_moewe": 1}, zeichen="eis", markise=(C.BLAU, C.WEISS)), "wc": _st("putz", "blau", "putz", "wc", None, WEISS, zeug={"schornstein": 1, "oberlicht": 2}, zeichen="hf_wc", tuer=C.BLAU), "info": _st("putz", "weiss", "putz", "laden", None, C.GELB, "rot", zeichen="hf_i", tuer=C.GRUEN, markise=(C.GELB, C.WEISS)),
    "schmuggler": _st("holz", "teer", "bohle", "schuppen", "dreieck", ROT, "graubraun", zeichen="fass", tuer=C.DUNKELHOLZ, zeug={"schornstein": 1, "hf_netz": 2, "hf_ausguck": 1}), "torbau": _st("kontor", "dunkelstein", "ziegel", "speicher", None, ROT, "graubraun", zeichen="hf_anker"),
    "falun": _st("holz", "falun", "bohle", "schuppen", "dreieck", WEISS), "holz_blau": _st("holz", "wasserblau", "bohle", "wohn", "dreieck", WEISS), "holz_teer": _st("holz", "teer", "bohle", "schuppen", "dreieck", ROT, "graubraun"),
}
SCHILDER = ("hf_anker", "fisch", "krug", "hut", "fass", "brot", "schiff", "flasche", "uhr", "korb", "vase", "hf_rad", "hf_kompass")
MARKISEN = ((C.BLAU, C.WEISS), (C.ROT, C.WEISS), (C.GRUEN, C.WEISS), (C.WEINROT, None), (C.BLAU, None), (C.GELB, C.WEISS))


# ---------------------------------------------------------------- Fassade
def _giebelform(W, G, art):
    """Höhe des Giebels über der Traufe je Spalte"""
    x = np.arange(W); r = np.minimum(x, W - 1 - x) / max(1, W / 2)
    if art == "stufen": n = max(3, min(7, W // 26)); return (np.floor(r * n + .55) / (n + .3) * G).clip(0, G).astype(int)
    if art == "glocke": return np.where(r < .16, 6, np.where(r < .52, 6 + (G * .62 - 6) * np.abs(np.sin((r - .16) / .36 * math.pi / 2)) ** 2.2, G * .62 + G * .38 * np.sqrt(np.clip(1 - ((1 - r) / .48) ** 2, 0, 1)))).astype(int)
    return (r * G).astype(int)


def _ware(d, x0, x1, y, rng):
    """Auslage im Schaufenster: Modellschiff, Flaschen, Brote, Laternen, Bücher"""
    x = x0 + 2
    while x < x1 - 5:
        q = int(rng.integers(0, 6))
        if q == 0: d.polygon([(x, y - 3), (x + 8, y - 3), (x + 6, y), (x + 2, y)], fill=C.HOLZ[1]); d.line([(x + 4, y - 10), (x + 4, y - 3)], fill=C.HOLZ[2]); d.polygon([(x + 5, y - 9), (x + 8, y - 4), (x + 5, y - 4)], fill=(250, 246, 232)); x += 11
        elif q == 1: [d.line([(x + i * 3, y - 6 + i % 2), (x + i * 3, y)], fill=((96, 146, 96), (150, 72, 44), (80, 116, 150))[i % 3], width=2) for i in range(3)]; x += 11
        elif q == 2: d.rectangle([x, y - 4, x + 6, y], fill=(218, 170, 96), outline=(150, 104, 52)); x += 9
        elif q == 3: d.rectangle([x, y - 7, x + 4, y - 1], fill=KU.GLUT[0], outline=(70, 60, 48)); x += 8
        elif q == 4: [d.rectangle([x + i * 3, y - 5, x + i * 3 + 1, y], fill=((168, 58, 46), (54, 90, 132), (222, 186, 84))[i]) for i in range(3)]; x += 12
        else: d.ellipse([x, y - 6, x + 6, y], fill=((214, 96, 60), (236, 200, 110), (120, 160, 176))[int(rng.integers(0, 3))], outline=INK); x += 9


def _ladenfront(d, x, B, w, st, rng, lampen):
    """Ladenfront: Holzrahmen, zwei Schaufenster, Tür dazwischen, Markise, Hängeschild. x links, B Bodenzeile"""
    f = (GRUEN, BLAU, C.WEINROT, DUNKEL, C.TUERKIS)[int(rng.integers(0, 5))]; h = 28; m = st.get("markise") or MARKISEN[int(rng.integers(0, len(MARKISEN)))]; tx = x + w // 2
    d.rectangle([x, B - h, x + w, B], fill=f[1], outline=INK); d.line([(x + 1, B - h + 1), (x + w - 1, B - h + 1)], fill=f[0]); d.rectangle([x + 1, B - 5, x + w - 1, B - 1], fill=f[2])
    for a, b in ((x + 3, tx - 9), (tx + 9, x + w - 3)):
        if b - a < 8: continue
        d.rectangle([a, B - 20, b, B - 6], fill=(74, 58, 44), outline=f[2]); d.rectangle([a + 1, B - 19, b - 1, B - 15], fill=(120, 92, 58)); _ware(d, a, b, B - 7, rng); d.line([(a + 2, B - 9), (a + 7, B - 17)], fill=(196, 216, 220))
        for q in range(a + 12, b - 5, 12): d.line([(q, B - 20), (q, B - 6)], fill=f[2])
    d.rectangle([tx - 6, B - 21, tx + 6, B], fill=f[2], outline=INK); d.rectangle([tx - 4, B - 19, tx + 4, B - 9], fill=KU.GLUT[1]); d.line([(tx, B - 19), (tx, B - 9)], fill=f[2]); d.point((tx + 4, B - 6), fill=C.MESSING[0])
    T.markise(d, x - 1, B - h - 1, w + 3, 8, *m); lampen.append((tx, B - 24))
    T.ausleger(d, x + w - 3, B - h - 18, st.get("zeichen") or SCHILDER[int(rng.integers(0, len(SCHILDER)))], f, -1)


def _tor(d, x, B, w, h, f, rng, auf=False):
    """Bogentor eines Speichers oder Schuppens"""
    d.pieslice([x - 2, B - h - w // 4 - 2, x + w + 2, B - h + w // 4 + 2], 180, 360, fill=(214, 200, 172), outline=INK); d.rectangle([x - 2, B - h, x + w + 2, B], fill=(214, 200, 172), outline=INK)
    d.pieslice([x, B - h - w // 4, x + w, B - h + w // 4], 180, 360, fill=f[2]); d.rectangle([x, B - h, x + w, B], fill=f[1])
    if auf:
        d.rectangle([x, B - h, x + w, B], fill=(44, 34, 28)); d.rectangle([x, B - h, x + 4, B], fill=f[1], outline=f[2]); d.rectangle([x + w - 4, B - h, x + w, B], fill=f[1], outline=f[2])
        for q in range(x + 7, x + w - 9, 9): t = int(rng.integers(0, 3)); d.rectangle([q, B - 9 - t * 2, q + 7, B - 1], fill=((166, 116, 64), (190, 142, 84), (120, 84, 52))[t], outline=(66, 44, 28)); d.line([(q, B - 5), (q + 7, B - 5)], fill=(90, 62, 38))
    else:
        for q in range(x + 3, x + w, 4): d.line([(q, B - h - w // 5), (q, B - 1)], fill=f[2])
        d.line([(x + w // 2, B - h - w // 4), (x + w // 2, B)], fill=INK)
        for yy in (B - h + 4, B - 7): d.line([(x + 1, yy), (x + w // 2 - 3, yy)], fill=C.EISEN); d.line([(x + w // 2 + 3, yy), (x + w - 1, yy)], fill=C.EISEN)
        d.rectangle([x + w // 2 - 3, B - 13, x + w // 2 - 2, B - 11], fill=C.MESSING[0]); d.rectangle([x + w // 2 + 2, B - 13, x + w // 2 + 3, B - 11], fill=C.MESSING[0])


def _halle(d, W, B, p, rng):
    """offene Halle: Eisenpfeiler, Bögen, dahinter Stände"""
    n = max(2, W // 46); b = W / n; d.rectangle([0, B - 40, W, B], fill=(52, 42, 36)); d.rectangle([0, B - 8, W, B], fill=(120, 104, 84))
    for i in range(n):
        x = int(i * b) + 7; e = int((i + 1) * b) - 6; f = MARKISEN[int(rng.integers(0, len(MARKISEN)))]
        d.rectangle([x, B - 14, e, B - 3], fill=(150, 104, 62), outline=INK); T.markise(d, x - 1, B - 28, e - x + 3, 6, *f)
        for q in range(x + 2, e - 5, 7): t = int(rng.integers(0, 5)); d.ellipse([q, B - 18, q + 6, B - 13], fill=((226, 96, 60), (240, 196, 88), (190, 206, 214), (120, 164, 84), (240, 160, 140))[t], outline=(70, 50, 36))
        d.rectangle([(x + e) // 2 - 2, B - 38, (x + e) // 2 + 2, B - 32], fill=KU.GLUT[0], outline=C.EISEN)
    for i in range(n + 1):
        x = min(W - 5, int(i * b)); d.rectangle([x - 1, B - 40, x + 4, B], fill=(64, 92, 86), outline=INK); d.line([(x, B - 39), (x, B - 1)], fill=(124, 160, 150))
        if i < n: d.arc([x + 2, B - 48, int((i + 1) * b) + 1, B - 20], 180, 360, fill=(64, 92, 86), width=3)


def front(W, H, G, st, seed, tueren=(), schild=None, giebel=None):
    """Fassadenstreifen (H + G) x W, unterste Zeile = Boden -> (RGBA-Feld, [Fenster], [Lampen]) in Streifenkoordinaten"""
    rng = N.rnd(seed * 37 + 11); p = st["ton"]; HG = H + G; B = HG - 1; a = KU.mauer(W, HG, {**st, "og": 24}, 1, seed).astype(np.float32); X, Y = np.meshgrid(np.arange(W), np.arange(HG)); typ = st["typ"]; fen = []; lampen = []
    if st["art"] == "putz":                                                       # Putz blättert ab, darunter steht Ziegel
        f = N.fbm(X, Y, 26, seed + 61, octaves=3); z = KU.mauer(W, HG, {**st, "ton": TON["backstein"], "art": "ziegel"}, 1, seed); m = (f > .73) & ((Y > B - 34) | (X < 26) | (X > W - 26)); a[m] = z[m]; r = ndi.binary_dilation(m) & ~m; a[r] = p[3]
    im = Image.fromarray(a.astype(np.uint8)); d = ImageDraw.Draw(im); g = _giebelform(W, G, giebel) if G else np.zeros(W, int); frei = lambda x, y, w: 2 <= x and x + w <= W - 3 and (y >= G + 5 or min(g[max(0, x - 3)], g[min(W - 1, x + w + 2)]) >= G - y + 7)
    n = max(1, 1 + int((H - 29) // 24)); feld = 28 if st["art"] == "fachwerk" else 27; nb = max(1, (W - 6) // feld); bw = feld if st["art"] == "fachwerk" else (W - 6) / nb; S = dict(putz=p, rahmen=C.WEISS if p is not TON["weiss"] else C.GRAU); lad = st["laden"]; bx = lambda i: int(3 + bw * (i + .5))
    # Sockel aus Feldstein
    if st["art"] != "bohle":
        for x in range(0, W, 9): q = int(N.hash2(x, 1, seed) * 3); d.rectangle([x, B - 5, x + 8, B], fill=((150, 146, 134), (130, 126, 116), (112, 108, 100))[q], outline=(84, 80, 74))
    else: d.rectangle([0, B - 3, W, B], fill=(96, 92, 86)); d.line([(0, B - 4), (W, B - 4)], fill=p[4])
    belegt = []; achse = None; mitte = nb // 2
    def platz(x0, x1): return all(x1 < u or x0 > v for u, v in belegt)
    for t in tueren: belegt.append((t - 17, t + 17))
    if typ == "halle" and W > 80: _halle(d, W, B, p, rng); belegt.append((0, W))
    elif typ == "speicher" and nb >= 2:
        achse = bx(mitte) if nb % 2 else int(3 + bw * mitte); w = 26
        if platz(achse - 16, achse + 16): _tor(d, achse - w // 2, B, w, 20, lad, rng, rng.random() < .55); belegt.append((achse - 17, achse + 17)); lampen.append((achse + 19, B - 26)); T.wandlampe(d, achse + 16, B - 30)
    elif typ == "schuppen" and W > 60:
        w = min(48, W - 30); x = int(rng.integers(8, max(9, W - w - 8)))
        if platz(x - 4, x + w + 4): _tor(d, x, B, w, 20, lad if lad is not WEISS else C.GRUEN, rng, rng.random() < .6); belegt.append((x - 5, x + w + 5))
    if typ in ("laden", "kneipe") or (typ == "hotel" and seed % 3 == 0):
        x = 6
        while x < W - 50:
            w = int(rng.integers(46, 64)); w = min(w, W - x - 6)
            if platz(x, x + w) and rng.random() < .8: _ladenfront(d, x, B, w, st, rng, lampen); belegt.append((x - 2, x + w + 2))
            x += w + int(rng.integers(8, 34))
    # Fenster und Haustüren im Erdgeschoss
    tuer = False
    for i in range(nb):
        x = bx(i)
        if not platz(x - 10, x + 10) or not 8 < x < W - 9: continue
        if not tuer and typ != "wc" and rng.random() < .5 or (i == nb - 1 and not tuer and not belegt and typ != "wc"):
            f = (GRUEN, BLAU, ROT, DUNKEL, C.TUERKIS)[int(rng.integers(0, 5))]; T.tuer(d, x - 5, B - 21, 11, 21, f, S, rng, ("blatt", "bogen", "doppel")[int(rng.integers(0, 3))]); d.rectangle([x - 8, B - 1, x + 8, B], fill=(196, 190, 176)); T.wandlampe(d, x + 7, B - 24); lampen.append((x + 10, B - 20)); tuer = True; belegt.append((x - 9, x + 12)); continue
        T.fenster(d, x - 5, B - 22, 10, 12, S, lad, rng, "auf" if st["art"] != "fachwerk" else "ohne", gitter=typ == "speicher", kasten=typ != "speicher" and rng.random() < .35); fen.append((x, B - 16)); belegt.append((x - 9, x + 9))
    # Obergeschosse und Giebel
    for e in range(1, n + (int(G // 24) if G else 0) + 1):
        yb = B - 30 - (e - 1) * 24 + (1 if st["art"] == "fachwerk" else 0); yo = yb - 18
        if yo < 6: break
        if st["art"] not in ("fachwerk", "bohle") and yb > G + 6 and e <= n: d.line([(0, yb), (W, yb)], fill=p[0]); d.line([(0, yb + 1), (W, yb + 1)], fill=p[3])
        for i in range(nb):
            x = bx(i)
            if achse is not None and abs(x - achse) < 13: continue
            if not frei(x - 10, yo, 20) or (e >= n and yo < G + 5 and yo > G - 9): continue
            if rng.random() < .07: continue
            if st["art"] == "fachwerk": T.fenster(d, x - 4, yo + 1, 10, 13, S, lad, rng, "ohne", kasten=rng.random() < .38)
            elif typ == "speicher": T.fenster(d, x - 4, yo + 2, 9, 11, S, lad, rng, "auf" if rng.random() < .55 else "ohne")
            else: T.fenster(d, x - 5, yo, 10, 14, S, lad, rng, ("auf", "auf", "auf", "halb", "zu")[int(rng.integers(0, 5))], kasten=rng.random() < .30)
            fen.append((x, yo + 7))
            if st["art"] == "ziegel" and i < nb - 1 and rng.random() < .5: q = int(x + bw / 2); d.line([(q - 2, yb - 7), (q + 2, yb - 3)], fill=C.EISEN); d.line([(q + 2, yb - 7), (q - 2, yb - 3)], fill=C.EISEN)
        if achse is not None and frei(achse - 9, yo, 18):                        # Luken übereinander
            auf = rng.random() < .4; f = lad; d.rectangle([achse - 9, yo - 1, achse + 9, yb - 2], fill=(208, 194, 166), outline=INK); d.rectangle([achse - 7, yo + 1, achse + 7, yb - 3], fill=(44, 34, 28) if auf else f[1])
            if auf: d.rectangle([achse - 7, yo + 1, achse - 5, yb - 3], fill=f[1]); d.rectangle([achse + 5, yo + 1, achse + 7, yb - 3], fill=f[1]); d.rectangle([achse - 3, yb - 9, achse + 4, yb - 4], fill=(196, 176, 132), outline=(110, 88, 54))
            else: d.line([(achse, yo + 1), (achse, yb - 3)], fill=f[2]); [d.line([(achse - 7, q), (achse + 7, q)], fill=f[2]) for q in (yo + 5, yb - 7)]
        if typ == "hotel" and e <= n and yb > G + 10:
            for i in range(0, nb, 2):
                if frei(bx(i) - 11, yo, 22): T.balkon(d, bx(i) - 11, yb - 4, 22, S, rng, tuch=False)
    if achse is not None:                                                         # Kranbalken mit Seil und Last
        y = max(4, G - int(g[min(W - 1, achse)]) + 7) if G else 8; d.rectangle([achse - 2, y, achse + 3, y + 5], fill=C.HOLZ[1], outline=INK); u = B - 34 - int(rng.integers(0, 30)); d.line([(achse, y + 5), (achse, u)], fill=(66, 54, 40)); d.rectangle([achse - 5, u, achse + 5, u + 9], fill=(186, 138, 82), outline=INK); d.line([(achse - 5, u + 4), (achse + 5, u + 4)], fill=(120, 84, 48))
    for t in tueren: _portal(d, t, B, st, schild); lampen.append((t, B - 26))
    # Traufe, Ortgang
    if not G:
        d.rectangle([0, 0, W, 2], fill=C.HOLZ[2] if st["art"] in ("fachwerk", "bohle") else (222, 212, 190)); d.line([(0, 3), (W, 3)], fill=p[4]); d.line([(0, 4), (W, 4)], fill=p[3])
        x = 1 if seed % 2 else W - 4; T.fallrohr(d, x, 3, B - 2, (120, 128, 126))
    # Efeu, Wäsche
    if rng.random() < .20 and W > 70: x = 3 if rng.random() < .5 else W - 24; h = int(rng.integers(26, max(27, H - 8))); [T.ranke(d, x + int(rng.integers(-2, 4)), y, int(16 + 8 * (y - B + h) / h), 9, rng, None, 1.5) for y in range(B - h, B - 4, 7)]
    if n > 2 and rng.random() < .30 and nb > 2 and typ != "hotel":
        i = int(rng.integers(0, nb - 1)); y = B - 30 - 24 + 1; x0, x1 = bx(i) + 2, bx(min(nb - 1, i + 2)) - 2; T.kabel(d, x0, y, x1, y, 2, (90, 86, 78))
        for x in range(x0 + 4, x1 - 6, 8): q = C.STOFFE[int(rng.integers(0, 10))]; d.rectangle([x, y + 2, x + 5, y + 8 + int(rng.integers(0, 3))], fill=q, outline=T.dunkel(q, .7))
    # Alterung: nasser Fuß, Regenfahnen, Ruß unter der Traufe
    a = np.asarray(im).astype(np.float32); v = N.fbm(X, Y, 30, seed + 71, octaves=2); f = np.ones((HG, W), np.float32); f[(Y > B - 14 - 10 * N.value(X, Y * 0, 14, seed + 72)) & (v > .35)] *= .88; f[(v > .62)] *= .94; f[(N.fbm(X, Y // 5, 9, seed + 73, octaves=2) > .66) & (Y > G)] *= .92
    if not G: f[(Y < 11) & (Y > 3)] *= .84
    a = np.clip(a * f[..., None], 0, 255).astype(np.uint8); out = np.dstack([a, np.full((HG, W), 255, np.uint8)])
    if G:
        zu = Y < G - g[None, :]; out[zu, 3] = 0; t = G - g[None, :]; kante = ~zu & (Y < t + 4) & (Y < G + 3); stein = (196, 186, 164) if st["art"] in ("ziegel", "putz") else C.HOLZ[1]
        out[kante, :3] = stein; out[~zu & (Y == t + 4) & (Y < G + 3), :3] = p[4]; out[~zu & (Y == t), :3] = [min(255, v + 34) for v in stein]; auss = ~zu & (ndi.binary_dilation(zu) | (Y == t)); out[auss & (Y < G), :3] = INK
    return out, fen, lampen


def _portal(d, t, B, st, schild):
    """Eingang eines benannten Hauses: Doppeltür unter Glas, Stufen, Vordach, Schild mit Zeichen"""
    f = st.get("tuer") or C.BLAU; d.rectangle([t - 15, B - 31, t + 15, B], fill=(226, 214, 186), outline=INK); d.rectangle([t - 11, B - 26, t + 11, B], fill=f[2]); d.pieslice([t - 11, B - 36, t + 11, B - 14], 180, 360, fill=KU.GLUT[1], outline=f[2])
    for q in (-10, 1): d.rectangle([t + q, B - 24, t + q + 9, B - 1], fill=f[1], outline=f[2]); d.rectangle([t + q + 2, B - 21, t + q + 7, B - 11], fill=KU.GLUT[0]); d.line([(t + q + 4, B - 21), (t + q + 4, B - 11)], fill=f[2])
    d.point((t - 2, B - 8), fill=C.MESSING[0]); d.point((t + 2, B - 8), fill=C.MESSING[0]); d.rectangle([t - 18, B - 2, t + 18, B], fill=(206, 200, 186), outline=(120, 114, 104))
    s = schild or f[1]; d.rectangle([t - 20, B - 48, t + 20, B - 34], fill=s, outline=INK); d.rectangle([t - 18, B - 46, t + 18, B - 36], outline=C.MESSING[1]); z = st.get("zeichen") or "hf_anker"; zw, zh = T.zeichen_mass(z); T.zeichen(d, t - zw // 2, B - 41 - zh // 2 + 1, z, (255, 248, 226), C.GELB[1])
    for q in (t - 19, t + 17): d.rectangle([q, B - 27, q + 3, B - 21], fill=KU.GLUT[0], outline=C.EISEN)


# ---------------------------------------------------------------- Dachsachen (in k_bau.ZEUG eingetragen, Namen mit hf_)
def z_moewe(im, d, x, y, s):
    for i in range(1 + s % 3):
        a, b = x + (i * 13 - 8), y - (i * 7) % 11; d.line([(a + 2, b + 2), (a + 8, b + 3)], fill=(20, 20, 26, 90)); d.ellipse([a - 4, b - 5, a + 4, b], fill=(250, 250, 248), outline=(120, 126, 134)); d.line([(a - 5, b - 3), (a + 1, b - 4)], fill=(140, 150, 162), width=2); d.point((a - 6, b - 2), fill=(50, 54, 60)); d.ellipse([a + 2, b - 8, a + 6, b - 4], fill=(255, 255, 252)); d.point((a + 7, b - 6), fill=(240, 170, 60)); d.point((a + 5, b - 7), fill=INK)


def z_wetterfahne(im, d, x, y, s):
    d.line([(x, y), (x + 9, y + 5)], fill=(20, 20, 26, 90), width=2); d.line([(x, y), (x, y - 26)], fill=(54, 58, 64), width=2); d.line([(x - 7, y - 15), (x + 7, y - 15)], fill=(54, 58, 64)); f = C.MESSING if s % 2 else C.ROT
    if s % 3: d.polygon([(x - 9, y - 26), (x + 8, y - 26), (x + 5, y - 21), (x - 6, y - 21)], fill=f[1], outline=INK); d.line([(x, y - 37), (x, y - 26)], fill=INK); d.polygon([(x + 1, y - 36), (x + 7, y - 28), (x + 1, y - 28)], fill=f[0], outline=INK)
    else: d.polygon([(x - 8, y - 28), (x + 2, y - 31), (x + 9, y - 25), (x + 2, y - 23)], fill=f[1], outline=INK); d.polygon([(x - 8, y - 28), (x - 13, y - 32), (x - 12, y - 24)], fill=f[1], outline=INK)
    d.ellipse([x - 2, y - 40, x + 2, y - 36], fill=C.MESSING[0], outline=INK)


def _altan(im, d, x, y, w, h, s, inhalt=True):
    d.rectangle([x - w // 2 + 8, y - h + 8, x + w // 2 + 8, y + 7], fill=(20, 20, 26, 96)); b = KW.KB and _l("C9A77A", "B08D62", "93724C", "755839", "55402A")
    for i, q in enumerate(range(y - h, y, 5)): d.rectangle([x - w // 2, q, x + w // 2, q + 4], fill=b[1 + (i * 7 + s) % 3 // 2]); d.line([(x - w // 2, q + 4), (x + w // 2, q + 4)], fill=b[4])
    d.rectangle([x - w // 2, y - h, x + w // 2, y], outline=INK); d.rectangle([x - w // 2, y, x + w // 2, y + 5], fill=b[3], outline=INK)
    if inhalt:
        r = N.rnd(s * 5 + 1); q = int(r.integers(0, 4))
        if q == 0: T.kabel(d, x - w // 2 + 3, y - h + 5, x + w // 2 - 3, y - h + 5, 2); [d.rectangle([a, y - h + 6, a + 6, y - h + 14 + a % 3], fill=C.STOFFE[(a + s) % 10], outline=T.dunkel(C.STOFFE[(a + s) % 10], .7)) for a in range(x - w // 2 + 6, x + w // 2 - 9, 9)]
        elif q == 1: d.ellipse([x - 6, y - h // 2 - 7, x + 6, y - h // 2 + 3], fill=(214, 178, 116), outline=INK); [d.rectangle([x + a - 3, y - h // 2 - 5, x + a + 3, y - h // 2 + 1], fill=(150, 104, 62), outline=INK) for a in (-13, 13)]
        elif q == 2: [T.topf(d, a, y - 4, r, blume=None) for a in range(x - w // 2 + 7, x + w // 2 - 4, 11)]
        else: d.line([(x, y - h // 2), (x + 11, y - h // 2 - 10)], fill=C.MESSING[1], width=4); d.line([(x, y - h // 2), (x - 5, y - 3)], fill=INK); d.line([(x, y - h // 2), (x + 5, y - 3)], fill=INK); d.ellipse([x + 9, y - h // 2 - 13, x + 14, y - h // 2 - 8], fill=C.MESSING[0], outline=INK)
    for a in range(x - w // 2, x + w // 2 + 1, 7): d.line([(a, y - 7), (a, y)], fill=C.WEISS[1]); d.line([(a, y - h - 7), (a, y - h)], fill=C.WEISS[1])
    for q in (y - 8, y - h - 8): d.line([(x - w // 2 - 1, q), (x + w // 2 + 1, q)], fill=C.WEISS[0]); d.line([(x - w // 2 - 1, q + 1), (x + w // 2 + 1, q + 1)], fill=INK)
    for a in (x - w // 2, x + w // 2): d.line([(a, y - h - 7), (a, y - 7)], fill=C.WEISS[1])


def z_altan(im, d, x, y, s): _altan(im, d, x, y, 46 + s % 3 * 6, 30 + s % 2 * 6, s)


def z_netz(im, d, x, y, s):
    """Netz zum Trocknen über den First gehängt"""
    f = ((150, 74, 60), (76, 122, 104), (190, 160, 104))[s % 3]; w, h = 40, 34
    for i in range(0, w + h, 5):
        a = max(0, i - h); b = min(w, i); d.line([(x - w // 2 + a, y - h // 2 + i - a), (x - w // 2 + b, y - h // 2 + i - b)], fill=(*f, 235)); d.line([(x + w // 2 - a, y - h // 2 + i - a), (x + w // 2 - b, y - h // 2 + i - b)], fill=(*f, 235))
    d.line([(x - w // 2, y - h // 2), (x + w // 2, y - h // 2)], fill=(222, 206, 160), width=2)
    for i in range(0, w + 1, 8): d.ellipse([x - w // 2 + i - 2, y + h // 2 - 2, x - w // 2 + i + 2, y + h // 2 + 2], fill=(232, 150, 70), outline=INK)


def z_ausguck(im, d, x, y, s):
    """Mast mit Krähennest, Rah und Wimpel auf dem Dach"""
    d.line([(x, y), (x + 34, y + 17)], fill=(20, 20, 26, 90), width=3); d.line([(x, y), (x, y - 84)], fill=INK, width=5); d.line([(x, y), (x, y - 84)], fill=C.HOLZ[1], width=3)
    for q in (-20, 20): d.line([(x, y - 62), (x + q, y + 2)], fill=(70, 58, 44))
    for i in range(1, 7): q = int(20 * i / 7); d.line([(x - q, y - 62 + i * 9), (x + q, y - 62 + i * 9)], fill=(96, 80, 58))
    d.line([(x - 24, y - 50), (x + 24, y - 50)], fill=INK, width=4); d.line([(x - 23, y - 50), (x + 23, y - 50)], fill=C.HOLZ[0], width=2); d.polygon([(x - 9, y - 70), (x + 9, y - 70), (x + 7, y - 59), (x - 7, y - 59)], fill=C.HOLZ[1], outline=INK); d.line([(x - 9, y - 66), (x + 9, y - 66)], fill=C.HOLZ[2])
    d.polygon([(x + 1, y - 84), (x + 20, y - 80), (x + 1, y - 75)], fill=(C.ROT, C.BLAU, C.GELB)[s % 3][1], outline=INK)


KU.ZEUG.update(hf_moewe=z_moewe, hf_wetterfahne=z_wetterfahne, hf_altan=z_altan, hf_netz=z_netz, hf_ausguck=z_ausguck)
KU.MIN_FREI.update(hf_altan=34, hf_netz=24, hf_ausguck=26, hf_moewe=10)


def _gaube(im, x, y, dt, st, s):
    """Gaube an der Traufe, (x, y) = Mitte unten"""
    d = ImageDraw.Draw(im); p = st["ton"]; d.polygon([(x + 10, y - 13), (x + 19, y - 8), (x + 19, y + 3), (x + 10, y + 1)], fill=dt[4]); d.rectangle([x - 9, y - 16, x + 9, y], fill=p[1], outline=INK); d.rectangle([x + 6, y - 15, x + 8, y - 1], fill=p[2])
    d.rectangle([x - 5, y - 14, x + 5, y - 3], fill=C.WEISS[1], outline=p[4]); d.rectangle([x - 3, y - 12, x + 3, y - 5], fill=KU.GLUT[1] if s % 5 == 0 else C.GLAS[2]); d.line([(x, y - 12), (x, y - 5)], fill=C.WEISS[1]); d.line([(x - 3, y - 8), (x + 3, y - 8)], fill=C.WEISS[1])
    d.polygon([(x - 13, y - 14), (x, y - 27), (x + 13, y - 14)], fill=dt[1], outline=INK); d.polygon([(x, y - 25), (x + 11, y - 15), (x, y - 15)], fill=dt[2]); d.line([(x - 13, y - 14), (x, y - 27), (x + 13, y - 14)], fill=(238, 224, 192)); d.line([(x - 13, y - 13), (x + 13, y - 13)], fill=INK)


# ---------------------------------------------------------------- Veredeln
_alt = KU._bau


def _bau(e, sperre):
    s = e.get("stil")
    if not (isinstance(s, dict) and s.get("hafen")): return _alt(e, sperre)
    rec, x0, y0 = _alt({**e, "zeug": False}, sperre)
    if rec["spr"] is not None: _veredle(rec, x0, y0, e, KU.stil(s))
    return rec, x0, y0


KU._bau = _bau                                                                    # greift nur bei stil=dict(hafen=True, …)


def _veredle(rec, x0, y0, e, st):
    a = np.asarray(rec["spr"]).copy(); mask, roof, H = rec["mask"], rec["roof"], rec["H"]; bh, bw = mask.shape; seed = int(e.get("seed", 0)); rng = N.rnd(seed * 7919 + 29); dart = e.get("dach") or "rotziegel"; wall = mask & ~roof; db, _ = KH._laeufe(mask)
    if "polygon" in e:
        fuss = e["polygon"]; mitte, hu, hv, w = KU._lage(fuss)
        if e.get("winkel") is not None and abs(math.cos(math.radians(e["winkel"]) - w)) < 0.71: hu, hv, w = hv, hu, (w + math.pi / 2) % math.pi
        kpts = [(x - x0, y - y0) for x, y in fuss]; dy0 = H / 2
    else: dachpoly, mitte, hu, hv, w, H1 = KU._rechteck(e, int(e["hoehe"]) if e.get("hoehe") else 5 + 30 + (int(e.get("geschosse", 2)) - 1) * st.get("og", KU.OG)); kpts = [(x - x0, y - y0 + H1) for x, y in dachpoly]; dy0 = 0
    # Dachfarbe
    if "dachton" in e: ton = e["dachton"]
    elif st.get("dachton"): ton = st["dachton"]
    else: ton = {"rotziegel": ("rot", "braunrot", "rot", "orange", "braunrot"), "ziegel": ("braunrot",), "schiefer": ("schiefer", "schiefer", "blaugrau", "graubraun")}.get(dart, (None,)); ton = ton[seed % len(ton)]
    dt = DACHTON.get(ton) or KU.D[dart]
    if ton:
        q = a[..., :3].astype(np.int32); code = q[..., 0] << 16 | q[..., 1] << 8 | q[..., 2]
        for alt, neu in zip(KU.D[dart], dt): a[roof & (code == (alt[0] << 16 | alt[1] << 8 | alt[2])), :3] = neu
    U = (np.arange(bw) + (0.5 + x0 - mitte[0]))[None, :] * math.cos(w) + (np.arange(bh) + (0.5 + y0 - mitte[1] + dy0))[:, None] * math.sin(w); V = (np.arange(bh) + (0.5 + y0 - mitte[1] + dy0))[:, None] * math.cos(w) - (np.arange(bw) + (0.5 + x0 - mitte[0]))[None, :] * math.sin(w)
    XX, YY = np.meshgrid(np.arange(bw) + x0 % 4096, np.arange(bh) + y0 % 4096)
    if form_sattel(dart) and dart != "glas":                                      # Flicken, Moos, verwitterte Bahnen
        fl = (N.hash2(np.floor(U / 34).astype(np.int64) + 99, np.floor(V / 28).astype(np.int64) + 99, seed) < .07) & roof; a[fl, :3] = np.clip(a[fl, :3] * (1.12 if seed % 2 else .84), 0, 255).astype(np.uint8)
        f = N.fbm(XX.astype(np.int64), YY.astype(np.int64), 44, seed + 5); m = roof & (f > .60); a[m, :3] = (a[m, :3] * .90).astype(np.uint8)
        if seed % 4 == 0: m = roof & (f < .36) & (N.hash2(XX // 2, YY // 2, seed + 6) < .55); a[m, :3] = (a[m, :3] * .45 + np.array((104, 128, 62)) * .55).astype(np.uint8)
    im = Image.fromarray(a); info = dict(fenster=[], tueren=[], schilder=[], licht=[]); innen = KU._innenabstand(roof); besetzt = np.zeros_like(roof)
    # Fassaden
    ys, xs = np.nonzero(wall); unten = ys + db[ys, xs] - 1; best = np.full(len(ys), 1e9); wahl = np.full(len(ys), -1); kanten = []
    fl = sum(kpts[i][0] * kpts[(i + 1) % len(kpts)][1] - kpts[(i + 1) % len(kpts)][0] * kpts[i][1] for i in range(len(kpts))); sgn = 1 if fl > 0 else -1
    for i in range(len(kpts)):
        (ax, ay), (bx, by) = kpts[i], kpts[(i + 1) % len(kpts)]
        if (ax - bx) * sgn <= 1.5: continue
        if ax > bx: ax, ay, bx, by = bx, by, ax, ay
        xa, xb = int(math.floor(ax)), int(math.ceil(bx)); sl = (by - ay) / max(1e-6, bx - ax); nah = np.abs(ay + sl * (xs - ax) - unten); g = (xs >= xa) & (xs <= xb) & (nah < best) & (nah < (400 if "innen" in e else 90) + abs(sl) * 4)
        best[g] = nah[g]; wahl[g] = len(kanten); kanten.append((i, ax, ay, bx, by, xa, xb, sl))
    tueren = []                                                                   # Türen an einer Hausecke rücken auf die breitere Seite
    for t in e.get("tueren", ()):
        t -= x0; k = [(xb - xa, q) for q, (_, _, ay, _, by, xa, xb, sl) in enumerate(kanten) if xa - 6 <= t <= xb + 6 and abs(ay + sl * (t - kanten[q][1]) - (e.get("tuer_y", ay + y0) - y0)) < 70]
        if k: _, q = max(k); tueren.append((q, int(min(max(t, kanten[q][5] + 23), kanten[q][6] - 23)) - kanten[q][5]))
    a = np.asarray(im).copy()
    for j, (i, ax, ay, bx, by, xa, xb, sl) in enumerate(kanten):
        g = wahl == j
        if not g.any(): continue
        W = xb - xa + 1; ew = math.atan2(by - ay, bx - ax); quer = abs(math.sin(ew - w)) > .8        # Kante quer zum First = Giebelseite
        sp = np.zeros(W, int); tief = np.full(W, -1); np.maximum.at(tief, xs[g] - xa, ys[g] + db[ys[g], xs[g]] - 1); ob = tief - H                      # unterste Dachzeile je Spalte
        hoch = np.zeros(W, int)
        for x in range(W):
            if tief[x] >= 0 and 0 <= ob[x] < bh and roof[ob[x], xa + x]: lauf = roof[max(0, ob[x] - 90):ob[x] + 1, xa + x][::-1]; hoch[x] = len(lauf) if lauf.all() else int(np.argmin(lauf))
        da = np.nonzero(hoch > 0)[0]
        if len(da):                                                               # Lücken von wenigen Spalten (Knick im Fuß) wie die Nachbarspalte
            for x in np.nonzero(hoch == 0)[0]:
                n_ = da[np.argmin(np.abs(da - x))]
                if da[0] < x < da[-1] and abs(n_ - x) < 9: ob[x], hoch[x] = ob[n_], hoch[n_]
        G = 0; art = st.get("giebel") if quer else None
        if art and W >= 64 and abs(sl) < 1.25 and form_sattel(dart) and e.get("form", "sattel") == "sattel" and (hoch > 0).mean() > (.78 if "innen" in e else .93):
            G = int(min(60, W * (.46 if art == "dreieck" else .40), 1.05 * np.sort(hoch)[W // 3])); G = 0 if G < 18 else G
        tu = [t for q, t in tueren if q == j]
        f, fen, lam = front(W, H, G, st, seed * 13 + i * 101 + 1, tu, e.get("schild"), art); l = 1.04 if sl < -.18 else .80 if sl > .35 else .97
        f = f.copy(); f[..., :3] = np.clip(f[..., :3] * l + (np.array((6, 10, 22)) if l < .9 else 0), 0, 255).astype(np.uint8)
        z = G + H - db[ys[g], xs[g]]; a[ys[g], xs[g], :3] = f[z, xs[g] - xa, :3]
        if G:
            for x in range(W):
                if ob[x] < 0 or not hoch[x]: continue
                t = np.arange(min(G, hoch[x])); s_ = f[G - 1 - t, x]; o = s_[:, 3] > 0; yy = ob[x] - t[o]; a[yy, xa + x, :3] = s_[o, :3]; besetzt[yy, xa + x] = True
                q = yy.min() - 1 if len(yy) else 0                                # Schatten des Giebels auf dem Dach dahinter
                for v in range(1, 7):
                    if x + v < W + 5 and 0 <= q + v < bh and xa + x + v < bw and roof[q + v, xa + x + v] and not besetzt[q + v, xa + x + v]: a[q + v, xa + x + v, :3] = (a[q + v, xa + x + v, :3] * .8).astype(np.uint8)
        for q, z_ in ((fen, "fenster"), (lam, "tueren")):
            for fx, fy in q:
                if 0 <= fx < W and tief[fx] >= 0 and mask[min(bh - 1, max(0, tief[fx] - (G + H - 1 - fy))), xa + fx]: info[z_].append((fx + xa - RL, int(tief[fx]) - (G + H - 1 - fy) - RO))
        if not quer and form_sattel(dart) and dart != "glas" and st["typ"] != "schuppen" and W > 60 and abs(sl) < 1.1:      # Gauben in einer Reihe über der Traufe
            b = Image.fromarray(a); n = max(1, W // 74)
            for q in range(n):
                x = int(W * (q + .5) / n); y = int(ob[x]) - 14 - int(8 * abs(sl))
                if rng.random() < .78 and hoch[x] > 48 and innen[y - 10, xa + x] > 17: _gaube(b, xa + x, y, dt, st, seed + q); besetzt[max(0, y - 36):y + 12, max(0, xa + x - 24):xa + x + 28] = True
            a = np.asarray(b).copy()
    # Trauflinie, Umriss
    trauf = wall & np.roll(roof & ~besetzt, 1, 0); a[trauf, :3] = INK; r = mask & ~ndi.binary_erosion(mask); a[r & (a[..., 3] > 0), :3] = INK
    im = Image.fromarray(a); zeug = e.get("zeug", True)
    if zeug is not False:
        frei = np.where(besetzt, 0, np.minimum(innen, ndi.distance_transform_edt(~besetzt))) if besetzt.any() else innen
        im = KU._zeug(im, roof, frei, U, V, hu, hv, w, st if zeug is True else {**st, "zeug": None}, None if zeug is True else zeug, rng, seed, e.get("dichte", 1.6))
    rec["spr"] = im; rec["info"] = info


def form_sattel(dart): return KU.FORM.get(dart, "sattel") == "sattel"
