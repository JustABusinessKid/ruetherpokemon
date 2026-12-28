"""Hafenstadt, Böden und Wasser: Füller für k_grund.neu (Weltpixel, feste Palette, nahtfest).
    hf_gasse   Rechteckpflaster der Gassen, warm, mit Rinne am Rand      hf_kai    große helle Quader ums Becken       hf_hof    dunkles, vermoostes Hofpflaster
    hf_hansa   roter Backsteinplatz mit heller Einfassung        
    hf_wasser  Becken und Kanäle: Tiefe, Lichtnetze, warme Spiegel am Ufer            hf_wild   Rafting-Kanal: Schaum am Ufer, Strömungsbahnen"""
import numpy as np
import k_boden as KB, k_grund as KG_

N, B, _l, L = KB.N, KB.B, KG_._l, KB._leiter
GASSE = _l("DCC69A", "CDB487", "BBA074", "A3885F", "7E6747", "5E4C36"); KAI = _l("EFE0BC", "E2D0A6", "D3BE92", "BDA67B", "98835E", "75633F"); HOF = _l("8E7F68", "7D6F5B", "6B5F4E", "594E41", "443B32", "332C26")
HANSA = _l("C9694A", "B4573C", "9C4831", "843B29", "642C20", "4A2018"); HAFEN = _l("9FDCE2", "66BCCB", "42A2B8", "2F8BA6", "247693", "1C627F", "164F6A", "103C53"); WILD = _l("FFFFFF", "E4F8FA", "B4E8EE", "7FD3E0", "51BCD0", "34A3BE", "2589A8", "1B6F8E")


def _quader(X, Y, s, bw, bh, stufen, spreiz=.5):
    """Läuferverband mit wechselnden Steinlängen -> (Stufe 0..4, Fuge)"""
    r = Y // bh; off = (N.hash2(r, 0, s + 1) * bw).astype(np.int64); u = X + off; c = u // bw; lx = u % bw; cut = (bw * (.35 + .3 * N.hash2(c, r, s + 2))).astype(np.int64); teil = (N.hash2(c, r, s + 3) < spreiz); rechts = teil & (lx >= cut)
    t = N.hash2(c * 2 + rechts, r, s + 4); i = np.ones(X.shape, np.int64); i[t > .62] = 0; i[t < .30] = 2; i[t < .08] = 3; ly = Y % bh; fuge = (ly == 0) | (lx == 0) | (teil & (lx == cut)); hell = ((ly == 1) | (lx == 1) | (teil & (lx == cut + 1))) & ~fuge
    i[hell & (i > 0)] -= 1; i[(ly == bh - 1) & (i < 3)] += 1; v = N.fbm(X, Y, 80, s + 5); chk = (X + Y) % 2 == 0; i[(v < .33) & chk & (i < 3)] += 1; i[(v > .68) & chk & (i > 0)] -= 1; i[N.hash2(X, Y, s + 6) < .015] += 1; return np.clip(i, 0, 4), fuge


def _f_gasse(X, Y, s, k):
    i, f = _quader(X, Y, s + 500, 24, 12, 4); i[k.rand < 5] = np.minimum(4, i[k.rand < 5] + 1); c = L(GASSE, i); c[f] = GASSE[4]; m = (k.rand >= 9) & (k.rand < 13); c[m] = GASSE[4]; c[m & (N.hash2(X // 9, Y // 9, s + 507) < .5)] = GASSE[3]          # Rinne
    h = N.fbm(X, Y, 34, s + 508); mo = f & (k.rand < 26) & (h > .60); c[mo] = B.MOOS[2]; c[mo & (N.hash2(X, Y, s + 509) < .3)] = B.MOOS[1]; return c


def _f_kai(X, Y, s, k):
    i, f = _quader(X, Y, s + 520, 48, 20, 4, .35); c = L(KAI, i); c[f] = KAI[4]; m = k.rand < 20; j = np.where(N.hash2(X // 22, Y // 22, s + 527) > .5, 0, 1); c[m & (k.rand >= 7)] = L(KAI, j + 1)[m & (k.rand >= 7)]; c[m & (((X + Y) % 22 == 0) | (k.rand >= 19)) & (k.rand >= 7)] = KAI[4]          # Randreihe
    b = (k.rand >= 46) & (k.rand < 54); u = N.hash2((X + Y) // 16, (X - Y) // 16, s + 529); c[b] = np.array(((196, 168, 126), (184, 154, 114), (206, 180, 138)), np.uint8)[(u * 3).astype(np.int64)][b]; c[(b & (((X + Y) % 16 == 0) | ((X - Y) % 16 == 0))) | ((k.rand >= 45) & (k.rand < 46)) | ((k.rand >= 54) & (k.rand < 55))] = (152, 124, 88)          # Zierband aus Klinkern, alles unter 60: weiter reicht der Bodenrand des Gerüsts nicht
    na = N.fbm(X, Y, 46, s + 528) > .69; c[na] = (c[na] * .88).astype(np.uint8); return c


def _f_hof(X, Y, s, k):
    i, f = _quader(X, Y, s + 540, 22, 11, 4); c = L(HOF, np.clip(i + (N.fbm(X, Y, 40, s + 546) < .4), 0, 4)); c[f] = HOF[5]; mo = (N.fbm(X, Y, 30, s + 547) > .60) & (N.hash2(X // 2, Y // 2, s + 548) < .55); c[mo] = (98, 116, 62); c[mo & (N.hash2(X, Y, s + 549) < .4)] = (76, 94, 50); return c


def _f_hansa(X, Y, s, k):
    i, f = _quader(X, Y, s + 560, 20, 9, 4); c = L(HANSA, i); c[f] = HANSA[4]; r = k.rand; m = r < 34; j, g = _quader(X, Y, s + 570, 36, 17, 4, .3); q = L(KAI, j); q[g] = KAI[4]; c[m] = q[m]; c[(r >= 32) & (r < 35)] = KAI[4]; c[(r >= 48) & (r < 56)] = KAI[1]; c[((r >= 47) & (r < 48)) | ((r >= 56) & (r < 57))] = KAI[4]; return c          # alles unter 60: weiter reicht der Bodenrand des Gerüsts nicht


def _netzlinien(X, Y, s):
    """Lichtnetz auf dem Wasser: geschwungene, dünne Linien"""
    wx = X + ((N.fbm(X, Y, 90, s + 1) - .5) * 60).astype(np.int64); wy = Y + ((N.fbm(X, Y, 90, s + 2) - .5) * 60).astype(np.int64); v = N.fbm(wx, wy, 230, s + 3, 2); return (np.abs(v - .52) < .0045) | (np.abs(v - .40) < .0035)


def _f_wasser(X, Y, s, k):
    d = k.tiefe + (N.fbm(X, Y, 60, s + 601) - .5) * 14; chk = (X + Y) % 2 == 0; i = np.full(X.shape, 2, np.int64)
    for g, v in ((14, 3), (48, 4), (120, 5)): i[(d > g) | ((d > g - 3) & chk)] = v
    gr = N.fbm(X, Y, 260, s + 602, 2); i[(i == 5) & (gr < .40)] = 4; i[(i == 5) & ((gr > .60) | ((gr > .58) & chk))] = 6; sch = k.schatten; KB._wellen(X, Y, s, i, sch); li = _netzlinien(X, Y, s + 610) & (d > 20) & ~sch; i[li & (N.hash2(X // 3, Y // 3, s + 611) < .85)] = np.maximum(1, i[li & (N.hash2(X // 3, Y // 3, s + 611) < .85)] - 2)
    i[sch] += 1; c = L(HAFEN, np.clip(i, 0, 7)); e = (d < 3) & (N.hash2(X // 2, Y, s + 612) < .5); c[e] = HAFEN[0]
    w = (N.hash2(X // 40, Y // 90, s + 613) < .22) & (k.tiefe > 9) & (k.tiefe < 52) & (Y % 4 < 2) & (N.hash2(X // 5, Y // 4, s + 614) < .26) & (np.abs(X % 40 - 20) < 13); c[w] = (196, 176, 122); c[w & (N.hash2(X, Y // 4, s + 615) < .3)] = (240, 214, 146); return c          # Laternen und Fenster spiegeln sich


def _f_wild(X, Y, s, k):
    t = k.tiefe; d = t + (N.fbm(X, Y, 26, s + 651) - .5) * 12; chk = (X + Y) % 2 == 0; i = np.full(X.shape, 1, np.int64)
    for g, v in ((7, 2), (17, 3), (31, 4), (47, 5), (66, 6)): i[(d > g) | ((d > g - 3) & chk)] = v
    st = (np.floor(d / 5).astype(np.int64)); z = N.fbm(X, Y, 38, s + 652, 2); m = (st % 3 == 0) & (z > .55) & (d > 9); i[m] -= 2; i[(st % 4 == 2) & (z < .42) & (d > 9)] += 1             # Bahnen laufen mit dem Ufer
    c = L(WILD, np.clip(i, 0, 7)); f = N.fbm(X, Y, 15, s + 653, 2); sch = ((d < 6) & (f > .36)) | ((d < 13) & (f > .60)) | ((N.fbm(X, Y, 120, s + 654) > .60) & (f > .66) & (d > 13)) | ((np.abs(f - .5) < .012) & (z > .5) & (d < 44)); c[sch] = WILD[0]; c[sch & (N.hash2(X // 2, Y // 2, s + 655) < .22)] = WILD[2]; return c


for _n, _f, _a in (("hf_gasse", _f_gasse, "hart"), ("hf_kai", _f_kai, "hart"), ("hf_hof", _f_hof, "hart"), ("hf_hansa", _f_hansa, "hart"), ("hf_wasser", _f_wasser, "nass"), ("hf_wild", _f_wild, "nass")): KG_.neu(_n, _f, _a)
