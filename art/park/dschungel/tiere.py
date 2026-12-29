"""Park-Welt, Paket dschungel: die Figuren der Figurentechnik (alle 64 × 64, PIL-Pixelart ohne Bildmodell) und ein paar Dinge.
Aufruf im Hauptordner: python art/park/dschungel/tiere.py [Übersicht.png]. Kontur: 1 Punkt dunkles Flaschengrün wie in art/README.md."""
import os, sys, math
from PIL import Image, ImageDraw
HIER = os.path.dirname(os.path.abspath(__file__)); RAND = (18, 42, 34, 255)
hexe = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
class B:
    def __init__(s): s.im = Image.new('RGBA', (64, 64)); s.d = ImageDraw.Draw(s.im)
    def o(s, x0, y0, x1, y1, c): s.d.ellipse([x0, y0, x1, y1], fill=hexe(c)); return s
    def r(s, x0, y0, x1, y1, c): s.d.rectangle([x0, y0, x1, y1], fill=hexe(c)); return s
    def p(s, pts, c): s.d.polygon(pts, fill=hexe(c)); return s
    def l(s, pts, c, w=3):
        s.d.line(pts, fill=hexe(c), width=w)
        if w > 2:
            for x, y in pts: s.d.ellipse([x - w // 2, y - w // 2, x - w // 2 + w - 1, y - w // 2 + w - 1], fill=hexe(c))
        return s
    def t(s, pts, c):
        for x, y in pts: s.im.putpixel((x, y), hexe(c))
        return s
    def auge(s, x, y, c='#F2C94C'): return s.r(x, y, x + 3, y + 3, c).r(x + 1, y + 1, x + 2, y + 2, '#16181C').t([(x + 2, y + 1)], '#FFFFFF')
    def schatten(s, f=.8): # unten rechts dunkler, links oben heller: jede Fläche bekommt Rundung
        a = s.im.load(); q = s.im.copy(); b = q.load()
        for y in range(64):
            for x in range(64):
                if a[x, y][3] and (x + 2 > 63 or y + 2 > 63 or not a[min(63, x + 2), min(63, y + 2)][3]): b[x, y] = tuple(int(v * f) for v in a[x, y][:3]) + (255,)
                elif a[x, y][3] and (x < 2 or y < 2 or not a[max(0, x - 2), max(0, y - 2)][3]): b[x, y] = tuple(min(255, int(v * 1.14 + 8)) for v in a[x, y][:3]) + (255,)
        s.im = q; s.d = ImageDraw.Draw(q); return s
    def fertig(s, name):
        a = s.im.load(); q = Image.new('RGBA', (64, 64)); b = q.load()
        for y in range(64):
            for x in range(64):
                if a[x, y][3]: b[x, y] = a[x, y]
                elif any(0 <= x + i < 64 and 0 <= y + j < 64 and a[x + i, y + j][3] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))): b[x, y] = RAND
        q.save(os.path.join(HIER, name + '.png'), optimize=True); return q

def tukan():
    s = B(); s.l([(14, 60), (50, 60)], '#7A5230', 5)
    s.p([(20, 40), (30, 38), (24, 62), (17, 62)], '#1F2228').o(18, 14, 42, 52, '#23262E').o(24, 6, 44, 28, '#23262E').o(29, 13, 43, 33, '#F7F1DC').o(30, 25, 41, 33, '#F2C94C')
    s.p([(40, 9), (52, 8), (61, 14), (62, 23), (57, 21), (41, 21)], '#F28C28').p([(41, 16), (58, 17), (61, 23), (55, 21), (41, 21)], '#D8362B').r(57, 15, 61, 21, '#23262E').schatten().auge(35, 13, '#4FB6E8').r(27, 51, 30, 58, '#4A6FA5').r(33, 51, 36, 58, '#4A6FA5')
    return s.fertig('tukan')
def affe(dose=False):
    s = B(); s.l([(18, 46), (8, 44), (6, 32), (12, 24), (17, 28)], '#5B3A24', 4).o(17, 28, 45, 60, '#6B4529').o(22, 36, 40, 58, '#C79A6B').o(17, 6, 46, 33, '#4B2F1D').o(12, 14, 21, 25, '#C79A6B').o(42, 14, 51, 25, '#C79A6B').o(21, 11, 42, 32, '#EFD3AC').o(24, 22, 39, 33, '#F7E4C6')
    s.l([(21, 38), (13, 48), (20, 54)], '#5B3A24', 5)
    if dose: s.l([(42, 38), (52, 32), (53, 22)], '#5B3A24', 5)
    else: s.l([(42, 38), (50, 46), (44, 54)], '#5B3A24', 5)
    s.o(16, 54, 29, 62, '#4B2F1D').o(33, 54, 46, 62, '#4B2F1D').schatten().auge(25, 16, '#FFFFFF').auge(34, 16, '#FFFFFF').r(30, 24, 33, 25, '#3A2417').l([(27, 28), (31, 30), (36, 28)], '#7A3B2B', 1)
    if dose: s.r(48, 8, 57, 23, '#D9DEE4').r(48, 12, 57, 18, '#2F6B4F').r(50, 6, 55, 8, '#A9B2BC')
    return s.fertig('affe-dose' if dose else 'affe')
def katze(wach=False):
    s = B(); s.l([(12, 54), (5, 48), (4, 38), (9, 33)], '#1B1D26', 4).o(10, 34, 44, 60, '#20232E').o(26, 26, 46, 60, '#20232E').r(29, 46, 34, 61, '#262A37').r(39, 46, 44, 61, '#262A37').o(26, 8, 54, 34, '#20232E').p([(27, 16), (28, 3), (37, 10)], '#20232E').p([(53, 16), (52, 3), (43, 10)], '#20232E').p([(30, 12), (30, 7), (34, 10)], '#6B4B6E').p([(50, 12), (50, 7), (46, 10)], '#6B4B6E')
    s.schatten(.7).r(27, 34, 47, 37, '#D9A441').r(35, 37, 39, 41, '#3FC1B0'); f = '#FFE36A' if wach else '#6E7C3A'
    s.o(31, 17, 38, 23, f).o(43, 17, 50, 23, f).r(34, 17, 35, 23, '#0E1014').r(46, 17, 47, 23, '#0E1014').p([(39, 25), (42, 25), (40, 27)], '#E08A9A')
    if wach: s.t([(32, 18), (44, 18)], '#FFFFFF')
    return s.fertig('katze-wach' if wach else 'katze')
def faultier():
    s = B(); s.r(0, 6, 63, 11, '#7A5230').r(0, 6, 63, 7, '#9A6D42')
    s.l([(16, 30), (14, 18), (16, 8)], '#9A8160', 6).l([(48, 30), (50, 18), (48, 8)], '#9A8160', 6).l([(26, 44), (28, 26), (26, 9)], '#8A7354', 6).l([(40, 44), (38, 26), (40, 9)], '#8A7354', 6)
    s.o(12, 24, 52, 56, '#A98F6B').o(18, 34, 46, 58, '#8FA05F').o(20, 30, 44, 54, '#A98F6B').o(21, 34, 45, 58, '#E9D8B4').p([(22, 45), (31, 42), (31, 48), (24, 51)], '#5B4632').p([(44, 45), (35, 42), (35, 48), (42, 51)], '#5B4632').schatten().r(27, 44, 29, 46, '#16181C').r(37, 44, 39, 46, '#16181C').t([(28, 44), (38, 44)], '#FFFFFF').r(31, 49, 35, 51, '#3A2A1E').l([(28, 53), (33, 55), (38, 53)], '#5B4632', 1)
    for x in (14, 18, 46, 50): s.r(x - 1, 4, x, 9, '#F4E8C8')
    return s.fertig('faultier')
def python():
    s = B(); s.r(26, 0, 37, 63, '#7A5230').r(26, 0, 29, 63, '#93663F')
    for i, y in enumerate((50, 38, 26)): s.l([(17, y), (32, y + 5), (47, y - 1)], '#4E8F3A', 9)
    s.l([(47, 25), (50, 16), (42, 11)], '#4E8F3A', 8).o(30, 5, 46, 17, '#5FA646').schatten()
    for y in (50, 38, 26):
        for x in (20, 28, 36, 43): s.r(x, y + 1, x + 3, y + 4, '#D9C24A').r(x + 1, y + 2, x + 2, y + 3, '#2F5A24')
    s.auge(36, 7, '#F28C28').l([(30, 13), (24, 15), (21, 13)], '#D8362B', 1).l([(24, 15), (21, 18)], '#D8362B', 1)
    return s.fertig('python')
def frosch():
    s = B(); s.o(6, 48, 58, 62, '#3E6E3A').o(10, 34, 26, 56, '#2C62C8').o(38, 34, 54, 56, '#2C62C8').o(14, 24, 50, 56, '#2F7BE0').o(14, 14, 28, 30, '#2F7BE0').o(36, 14, 50, 30, '#2F7BE0').o(20, 38, 44, 56, '#F2C94C').l([(18, 50), (12, 58)], '#1C3F8C', 5).l([(46, 50), (52, 58)], '#1C3F8C', 5).schatten()
    for x, y in ((20, 32), (30, 28), (42, 33), (25, 40), (39, 41), (12, 42), (49, 43)): s.o(x, y, x + 3, y + 3, '#101A38')
    s.auge(19, 19).auge(41, 19).l([(23, 36), (32, 39), (41, 36)], '#101A38', 1)
    return s.fertig('frosch')
def ameisen():
    s = B(); blatt = ['#5FBF4A', '#E8557A', '#F2C94C', '#7CD05E', '#4FB6E8']
    for i in range(5):
        x, y = 3 + i * 12, 44 - i * 7 + (i % 2) * 2
        s.o(x, y + 6, x + 4, y + 10, '#8A3A22').o(x + 4, y + 5, x + 7, y + 9, '#8A3A22').o(x + 7, y + 4, x + 11, y + 8, '#A3482C').p([(x + 1, y + 3), (x + 8, y - 8), (x + 13, y + 1)], blatt[i])
        for k in (1, 5, 8): s.l([(x + k, y + 9), (x + k - 1, y + 13)], '#5B2416', 1)
    return s.fertig('ameisen')
def leguan():
    s = B(); s.o(2, 48, 60, 63, '#8C8779').o(6, 46, 54, 58, '#A39E8E').l([(14, 44), (6, 40), (3, 30), (9, 24)], '#5C8F3E', 4).o(12, 32, 46, 50, '#6BA548').o(38, 22, 60, 38, '#7DB956').l([(20, 46), (14, 52)], '#4E7D34', 4).l([(38, 46), (44, 52)], '#4E7D34', 4).p([(46, 36), (54, 37), (48, 46)], '#D98A3A').schatten()
    for x in range(12, 46, 5): s.p([(x, 34 - (x > 18) * 1), (x + 2, 26), (x + 5, 34)], '#E0B040')
    s.auge(50, 26, '#F28C28').l([(47, 34), (58, 33)], '#35571F', 1)
    return s.fertig('leguan')
def papagei():
    s = B(); s.r(29, 44, 33, 63, '#7A5230').r(14, 47, 50, 51, '#93663F').p([(24, 42), (34, 42), (30, 63), (25, 63)], '#2C62C8').o(18, 14, 40, 50, '#D8362B').o(22, 4, 44, 26, '#D8362B').p([(19, 22), (28, 22), (30, 48), (20, 44)], '#2C62C8').p([(20, 22), (28, 22), (28, 30), (20, 30)], '#F2C94C').o(33, 9, 43, 20, '#F7F1DC').p([(41, 10), (50, 13), (49, 24), (44, 19)], '#2B2B30').schatten().auge(36, 12, '#F2C94C').r(24, 48, 26, 52, '#4A4A50').r(31, 48, 33, 52, '#4A4A50')
    return s.fertig('papagei')
def flughund():
    s = B(); s.r(0, 2, 63, 7, '#7A5230').r(28, 5, 30, 14, '#5B4632').r(34, 5, 36, 14, '#5B4632')
    s.p([(32, 12), (14, 20), (10, 40), (18, 52), (32, 46), (46, 52), (54, 40), (50, 20)], '#3E2F45').p([(32, 14), (26, 20), (24, 44), (32, 48), (40, 44), (38, 20)], '#6E4A32').l([(16, 22), (18, 50)], '#2A2030', 1).l([(48, 22), (46, 50)], '#2A2030', 1).o(22, 40, 42, 60, '#A8683A').p([(23, 54), (20, 62), (29, 59)], '#5B3524').p([(41, 54), (44, 62), (35, 59)], '#5B3524').schatten().auge(26, 48, '#F2C94C').auge(35, 48, '#F2C94C').r(31, 43, 33, 45, '#16181C')
    return s.fertig('flughund')
def krokodil(auf=False):
    s = B(); s.o(0, 40, 63, 58, '#2C7F86').o(6, 36, 40, 52, '#4F7F3C')
    for x in range(8, 34, 6): s.p([(x, 40), (x + 3, 33), (x + 6, 40)], '#3D6530')
    if auf: s.p([(34, 40), (40, 18), (60, 6), (62, 12), (46, 34)], '#4F7F3C').p([(34, 42), (62, 44), (62, 50), (36, 52)], '#4F7F3C').p([(40, 38), (46, 34), (58, 14), (60, 44), (42, 45)], '#C5485A')
    else: s.p([(32, 38), (61, 42), (62, 50), (34, 52)], '#5B8F45').o(30, 28, 42, 42, '#5B8F45')
    s.schatten()
    if auf:
        for i in range(5): s.p([(44 + i * 4, 44), (46 + i * 4, 38), (48 + i * 4, 44)], '#F7F1DC')
        for i in range(4): s.p([(46 + i * 4, 31 - i * 6), (51 + i * 4, 33 - i * 6), (49 + i * 4, 27 - i * 6)], '#F7F1DC')
        s.auge(37, 20)
    else:
        s.auge(34, 31); s.o(56, 40, 60, 43, '#35571F')
        for i in range(5): s.p([(40 + i * 5, 47), (42 + i * 5, 51), (44 + i * 5, 47)], '#F7F1DC')
    s.r(0, 52, 63, 54, '#6FC4C9').r(4, 57, 58, 57, '#6FC4C9')
    return s.fertig('krokodil-auf' if auf else 'krokodil')
def kolibri():
    s = B(); s.p([(6, 56), (18, 40), (24, 46)], '#1D7A5A').p([(30, 30), (16, 4), (40, 18)], '#9ADBD0').p([(34, 30), (44, 2), (44, 26)], '#C9F0E8').o(18, 24, 40, 48, '#26A07A').o(32, 16, 48, 32, '#1F8C6A').p([(34, 28), (46, 28), (42, 40), (32, 42)], '#E8557A').l([(47, 23), (62, 18)], '#28282F', 2).schatten().auge(40, 20, '#FFFFFF')
    return s.fertig('kolibri')
def spatz():
    s = B(); s.p([(6, 44), (22, 38), (20, 48)], '#5B4632').o(16, 26, 46, 54, '#B08A62').o(22, 36, 44, 55, '#E3D3B8').p([(16, 34), (32, 30), (28, 48), (14, 44)], '#7A5638').o(30, 14, 52, 36, '#9A6D48').o(36, 22, 50, 35, '#EADCC4').r(38, 30, 46, 35, '#3A2E28').p([(50, 23), (58, 26), (50, 29)], '#4A4238').schatten().auge(43, 20, '#9A6D48').l([(28, 53), (27, 61)], '#A8683A', 2).l([(36, 53), (37, 61)], '#A8683A', 2)
    return s.fertig('spatz')
def kind():
    s = B(); s.r(24, 50, 29, 60, '#3F6FB5').r(34, 50, 39, 60, '#3F6FB5').r(22, 59, 30, 62, '#D8362B').r(33, 59, 41, 62, '#D8362B').r(21, 36, 42, 51, '#F2994A').r(17, 37, 21, 48, '#F2C79E').r(42, 37, 46, 48, '#F2C79E').o(18, 14, 45, 40, '#F2C79E').p([(16, 24), (20, 11), (32, 7), (44, 11), (47, 24), (40, 19), (24, 19)], '#8A5A2B').o(12, 14, 51, 22, '#E9D09A').o(20, 6, 43, 19, '#E9D09A').r(20, 14, 43, 16, '#2F6B4F').schatten().r(25, 27, 27, 30, '#28282F').r(36, 27, 38, 30, '#28282F').l([(28, 34), (32, 36), (36, 34)], '#B4553F', 1).r(43, 42, 53, 50, '#4A4A50').o(46, 43, 51, 48, '#9ADBD0')
    return s.fertig('kind')
def trommel():
    s = B(); s.p([(14, 14), (50, 14), (44, 44), (48, 60), (16, 60), (20, 44)], '#8A5D36').o(12, 6, 52, 22, '#F4E8C8').o(16, 9, 48, 19, '#E3CFA2').schatten()
    for i in range(6): s.l([(14 + i * 6, 20), (20 + i * 5, 42)], '#D8362B' if i % 2 else '#F2C94C', 2)
    s.r(20, 42, 44, 46, '#2F6B4F').t([(24, 44), (30, 44), (36, 44), (41, 44)], '#F2C94C')
    return s.fertig('trommel')
def buch():
    s = B(); s.p([(10, 12), (48, 6), (54, 50), (16, 58)], '#7A4A2A').p([(14, 56), (54, 50), (55, 55), (17, 61)], '#F4E8C8').schatten().p([(18, 18), (44, 14), (46, 28), (20, 32)], '#D9A441').o(26, 16, 38, 29, '#F2C94C').r(30, 20, 34, 25, '#7A4A2A').l([(50, 26), (58, 28)], '#D8362B', 3).l([(16, 40), (47, 35)], '#93663F', 2)
    return s.fertig('buch')
def kalebasse(voll=False):
    s = B(); s.o(14, 26, 50, 61, '#C9843A').o(22, 8, 42, 34, '#D9984A').r(28, 3, 36, 10, '#7A5230').l([(22, 30), (42, 30)], '#D8362B', 3).schatten().o(20, 34, 30, 46, '#E8B56C')
    if voll: s.p([(46, 6), (52, 16), (46, 21), (40, 16)], '#4FB6E8').t([(45, 14), (45, 15)], '#FFFFFF')
    return s.fertig('kalebasse-voll' if voll else 'kalebasse')
def palme():
    s = B(); s.p([(29, 62), (28, 30), (36, 30), (38, 62)], '#8A6A44')
    for y in range(34, 62, 6): s.l([(29, y), (37, y)], '#6A4E30', 1)
    for a, b in (((32, 28), (6, 34)), ((32, 26), (10, 12)), ((32, 26), (30, 3)), ((32, 26), (54, 12)), ((32, 28), (58, 34))):
        mx, my = (a[0] + b[0]) // 2, (a[1] + b[1]) // 2 - 7; s.l([a, (mx, my), b], '#3E8F4E', 6).l([a, (mx, my), b], '#5FB468', 2)
    s.schatten().r(26, 34, 40, 40, '#D8362B').r(26, 36, 40, 37, '#F4E8C8').r(38, 40, 43, 54, '#D8362B').r(38, 44, 43, 45, '#F4E8C8').r(38, 50, 43, 51, '#F4E8C8')
    for x, y in ((12, 30), (20, 12), (48, 11), (52, 29), (31, 8)): s.r(x, y, x + 2, y + 1, '#EAF6FF')
    return s.fertig('palme')
def zahnrad():
    s = B()
    for i in range(12):
        w = i / 12 * math.tau; x, y = 32 + math.cos(w) * 25, 34 + math.sin(w) * 25; s.o(x - 5, y - 5, x + 5, y + 5, '#8A5A36')
    s.o(8, 10, 56, 58, '#A06A3E').o(20, 22, 44, 46, '#6E4526').o(26, 28, 38, 40, '#2A2220').schatten()
    for x, y, r in ((8, 40, 12), (22, 48, 12), (40, 46, 13), (4, 28, 8), (46, 12, 8)): s.o(x, y, x + r + 6, y + r, '#4E8F3A').o(x + 3, y + 1, x + r, y + r // 2, '#6FB04E')
    return s.fertig('zahnrad')
def nest():
    s = B(); s.o(4, 28, 60, 60, '#7A5632').o(12, 28, 52, 46, '#4B3420')
    for x, f in ((14, '#EFE3C4'), (27, '#D9E8E4'), (39, '#EFE3C4')): s.o(x, 20, x + 13, 40, f)
    s.schatten()
    for i in range(11): s.l([(6 + i * 5, 42 + (i * 7) % 5), (12 + i * 5, 52 - (i * 5) % 9)], '#A8804C' if i % 2 else '#5B3E22', 2)
    s.o(29, 25, 38, 34, '#F7F1DC').l([(33, 29), (33, 26)], '#28282F', 1).l([(33, 29), (36, 30)], '#28282F', 1)
    return s.fertig('nest')
if __name__ == '__main__':
    l = [tukan(), affe(), affe(True), katze(), katze(True), faultier(), python(), frosch(), ameisen(), leguan(), papagei(), flughund(), krokodil(), krokodil(True), kolibri(), spatz(), kind(), trommel(), buch(), kalebasse(), kalebasse(True), palme(), zahnrad(), nest()]
    if len(sys.argv) > 1:
        M = Image.new('RGBA', (7 * 200, math.ceil(len(l) / 7) * 200), (96, 128, 84, 255))
        for i, q in enumerate(l): q = q.resize((192, 192), Image.NEAREST); M.alpha_composite(q, ((i % 7) * 200 + 4, (i // 7) * 200 + 4))
        M.save(sys.argv[1])
    print(len(l), 'Bilder')
