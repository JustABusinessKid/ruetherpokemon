"""Die Innenraeume der Ibiza-Welt (1 Feld = 1,25 m), nach docs/superpowers/research/2026-12-15-ibiza-optik.md.
build() -> {id: (Name, Room)}; export.py backt die Bilder, game.py schreibt die Spieldaten."""
import noise as N, pal as P, sprites as SP
import inkit as K
from inkit import Room

CREAM = (244, 238, 224); TEALC = (96, 168, 172); WOODT = (226, 196, 150)


def lobby_palace():
    r = Room(30, 18, "stone", wall=(248, 240, 222), trim=(226, 208, 170), name="Lobby Select Palace")
    r.floor("wood", 19, 2, 28, 16)
    for x in range(6, 16, 2): K.picture(r, x, "panel", w=1.8)
    K.counter(r, 6, 3, 16, 4.2, front=(232, 218, 190), topc=(250, 244, 230), staff=3, items="paper", led=(255, 226, 150))
    r.label(11, 2.2, "Rezeption")
    K.rug(r, 4, 8, 13, 13)
    K.sofa(r, 4.5, 8.5, 3, CREAM, (70, 120, 190)); K.sofa(r, 9.5, 8.5, 3, CREAM, (70, 120, 190)); K.sofa(r, 4.5, 12, 3, CREAM, (250, 250, 250), face="n"); K.sofa(r, 9.5, 12, 3, CREAM, (70, 120, 190), face="n")
    K.table(r, 8.5, 10.8, seats=0, top=(250, 250, 246), guests=0)
    for x, y in ((2, 3), (17, 3), (2, 15), (14, 15), (2, 9)): K.plant(r, x, y)
    # Salinas Lobby Bar: Insel aus dunkelgruenen Fliesen
    K.counter(r, 21, 4, 27, 5.2, front=(30, 86, 66), topc=(236, 230, 214), stools="s", staff=2, stoolc=(250, 250, 246))
    K.shelf(r, 21, 27, "bottles"); r.label(24, 2.2, "Salinas Lobby Bar")
    K.tables(r, 21, 8.5, 27, 10.5, 3, 2.4, seats=2, top=(236, 224, 200), chairc=CREAM, guests=0.5)
    # Piacere Coffee Corner
    K.counter(r, 21, 13, 26, 14.1, front=(30, 86, 66), topc=(236, 230, 214), staff=1, items="cake")
    r.label(23.5, 12.3, "Piacere Coffee Corner")
    for x in (21.5, 23.5, 25.5): K.lamp(r, x, 12.6, "disc", (120, 180, 110))
    for x, y in ((8.5, 6.5), (8.5, 14), (24, 7.2)): K.lamp(r, x, y, "disc")
    K.picture(r, 18.2, "sign", w=2.2); r.label(19.3, 2.2, "LA SAL")
    K.stand(r, 9, 6.4, 2); K.stand(r, 13, 6.3, 1); K.stand(r, 16.5, 10, 1, "staff")
    return r.exit(15)


def savina():
    r = Room(28, 18, "stone", wall=(248, 240, 222), trim=(226, 208, 170), name="Lobby White Island")
    # der „Baum“: Saule mit orange-hoelzernen Rippen, die in die Decke auffaechern
    K.column(r, 13, 8, (214, 140, 70)); K.column(r, 14, 8, (214, 140, 70))
    def tree(d, im):
        import math
        cx, cy = 14 * K.T, 8.5 * K.T
        for i in range(22):
            t = i * math.tau / 22
            d.line([(cx, cy), (cx + math.cos(t) * 150, cy + math.sin(t) * 110)], fill=(226, 150, 76, 150), width=3)
        for rr in (40, 80, 120): d.ellipse([cx - rr * 1.3, cy - rr, cx + rr * 1.3, cy + rr], outline=(200, 120, 56, 120), width=2)
    r.t(tree)
    for x, y in ((11.5, 7), (15.5, 7), (11.5, 10), (15.5, 10), (13.5, 11)): K.armchair(r, x, y, (64, 190, 186))
    K.counter(r, 3, 3, 11, 4.2, front=(232, 218, 190), topc=(250, 244, 230), staff=2, items="paper"); r.label(7, 2.2, "Rezeption White Island")
    K.counter(r, 17, 4, 25, 5.2, front=(170, 120, 74), topc=(214, 210, 200), stools="s", staff=2, stoolc=(226, 196, 150))
    K.shelf(r, 17, 23, "bottles"); K.picture(r, 23.3, "tv"); K.picture(r, 25, "tv"); r.label(21, 2.2, "Savina Lobby Bar · 24 h")
    K.tables(r, 18, 8.5, 25, 13.5, 3.2, 2.5, seats=2, top=(236, 224, 200), chairc=(64, 190, 186), guests=0.5)
    K.sofa(r, 3, 8, 3, CREAM, (240, 90, 150)); K.sofa(r, 3, 12, 3, CREAM, (64, 190, 186), face="n"); K.table(r, 4.5, 10.6, seats=0, guests=0)
    r.label(4.5, 7.3, "Sports Corner")
    for x, y in ((1.5, 3), (26, 14), (1.5, 15), (12, 15)): K.plant(r, x, y)
    K.stand(r, 6, 6.2, 2); K.stand(r, 20, 15.5, 2)
    return r.exit(14)


def buffet_hall(name, floor, wall, chairs, lampk, view, counters, terrace):
    r = Room(34, 22, floor, wall=wall, trim=(210, 200, 180), name=name)
    for x in range(2, 32, 6): K.window(r, x, x + 4.6, view)
    # Buffetinseln und Show-Cooking
    for i, x in enumerate((4, 12, 20)):
        K.buffet(r, x, 4, x + 6, 5.3, topc=counters[0], front=counters[1], chef=(i == 1))
    K.buffet(r, 27.5, 4, 31.5, 5.3, topc=counters[0], front=counters[1], chef=True)
    r.label(7, 3.3, "Buffet"); r.label(15, 3.3, "Show-Cooking"); r.label(29.5, 3.3, "Grill")
    K.buffet(r, 14, 8.5, 20, 9.6, topc=counters[0], front=counters[1]); r.label(17, 7.9, "Salat · Dessert")
    K.tables(r, 3, 9, 11, 19, 2.8, 2.6, seats=4, shape="square", top=WOODT, chairc=chairs[0], guests=0.55)
    K.tables(r, 23, 9, 31, 19, 2.8, 2.6, seats=4, shape="square", top=WOODT, chairc=chairs[1], guests=0.55)
    K.tables(r, 14.5, 12.5, 20, 19, 2.8, 2.6, seats=4, shape="round", top=WOODT, chairc=chairs[0], guests=0.5)
    for x in range(4, 32, 5):
        for y in (7, 12.5, 17.5): K.lamp(r, x, y, lampk, (236, 150, 70) if lampk == "disc" and name == "Sa Prunera" else (250, 250, 246))
    for x, y in ((1.5, 20), (32, 20)): K.plant(r, x, y)
    K.stand(r, 8, 7, 3); K.stand(r, 22, 7.2, 2); K.stand(r, 12, 8, 1, "staff")
    r.label(17, 20.6, terrace)
    return r.exit(17)


def la_sal():
    return buffet_hall("La Sal", "wood", (250, 248, 242), ((96, 168, 172), (120, 190, 200)), "disc", "pond", ((250, 246, 236), (226, 208, 176)), "Terrasse · Blick auf die Salinen")


def sa_prunera():
    r = buffet_hall("Sa Prunera", "grey", (92, 94, 100), ((236, 200, 70), (70, 72, 80)), "disc", "pool", ((34, 34, 40), (60, 62, 70)), "Terrasse über dem Pool")
    for x, y in ((12, 11), (21.5, 11), (12, 16), (21.5, 16)): K.column(r, x, y, (150, 152, 158))
    return r


def portofino():
    r = Room(24, 16, "bw", wall=(232, 224, 206), trim=(120, 90, 60), name="Portofino")
    for x in range(2, 22, 5): K.window(r, x, x + 4, "sea")
    K.buffet(r, 3, 4, 10, 5.2, topc=(60, 44, 34), front=(96, 70, 50), chef=True); r.label(6.5, 3.3, "Show-Cooking (mittags)")
    K.counter(r, 15, 4, 21, 5.1, front=(96, 70, 50), topc=(60, 44, 34), stools="s", staff=1); K.shelf(r, 15, 21, "wine")
    K.column(r, 12, 8, (150, 140, 124)); K.column(r, 12, 9, (150, 140, 124))
    K.tables(r, 3, 8.5, 10, 13.5, 2.9, 2.5, seats=4, shape="square", top=(150, 110, 70), chairc=(44, 44, 50), guests=0.6)
    K.tables(r, 15, 8.5, 21, 13.5, 2.9, 2.5, seats=4, shape="square", top=(150, 110, 70), chairc=(44, 44, 50), guests=0.6)
    for x in (5, 10, 14.5, 19):
        for y in (7.5, 12): K.lamp(r, x, y, "rattan")
    for x in range(1, 23, 3): K.lamp(r, x, 2.6, "beam", 2)
    K.plant(r, 1.5, 14); K.plant(r, 21.5, 14)
    return r.exit(12)


def la_dona():
    r = Room(20, 14, "darkwood", wall=(214, 150, 96), trim=(96, 60, 40), name="La Doña")
    K.picture(r, 3, "mural", w=8); K.picture(r, 13, "mural", w=5)
    K.counter(r, 14, 4, 18, 5.1, front=(110, 60, 40), topc=(60, 40, 30), staff=1); r.label(16, 3.3, "Bar · Tequila")
    K.tables(r, 3, 5.5, 11, 11.5, 2.8, 2.6, seats=4, shape="square", cloth=(232, 96, 150), chairc=(120, 74, 44), guests=0.6)
    K.tables(r, 15, 8, 17.5, 11.5, 2.6, 2.6, seats=2, shape="round", cloth=(232, 96, 150), chairc=(120, 74, 44), guests=0.6)
    for x in (4, 9, 15):
        for y in (4.5, 9.5): K.lamp(r, x, y, "lantern")
    for y in (4, 8, 12): K.lamp(r, 1, y, "beam", 18)
    for x, y in ((1.5, 3), (12.5, 3), (1.5, 12), (18, 12)): K.plant(r, x, y, "cactus")
    for y in (5, 8, 11): K.column(r, 13, y, (96, 62, 40))
    K.stand(r, 13.8, 6.7, 1, "staff")
    return r.exit(10)


def il_palazzo():
    r = Room(20, 14, "stone", wall=(250, 246, 236), trim=(232, 224, 204), name="Il Palazzo")
    K.picture(r, 8.5, "mirror", w=3)
    for x in (2, 5, 13, 16): K.window(r, x, x + 2.2, "garden")
    def oven(d, im):
        a, b = 15.5 * K.T, 3.2 * K.T
        d.rounded_rectangle([a, b, a + 80, b + 44], 14, fill=(196, 110, 80), outline=P.INK)
        d.pieslice([a + 22, b + 12, a + 58, b + 60], 180, 360, fill=(30, 20, 18), outline=P.INK)
        for i in range(4): d.rectangle([a + 30 + i * 6, b + 30 - (i % 2) * 5, a + 33 + i * 6, b + 36], fill=[P.ORANGE, P.YELLOW][i % 2])
    r.b(oven); r.block(15.5, 3, 18, 4.6); r.label(16.8, 2.6, "Pizzaofen")
    r.b(lambda d, im: K.person(d, 15 * K.T, 5.8 * K.T, 77, "chef"))
    K.tables(r, 3, 5.5, 12, 11.5, 2.9, 2.8, seats=4, shape="round", cloth=(255, 255, 255), chairc=(214, 196, 160), guests=0.6, big=True)
    K.tables(r, 15.5, 8, 17.5, 11.5, 2.6, 3, seats=2, shape="round", cloth=(255, 255, 255), chairc=(214, 196, 160), guests=0.6)
    for x in (4.5, 10, 15.5):
        for y in (5, 10): K.lamp(r, x, y, "chandelier")
    for x, y in ((1.5, 5), (1.5, 9), (13.5, 5), (13.5, 9)): K.column(r, x, y)
    K.stand(r, 7, 13.2, 1, "staff")
    return r.exit(10)


def first_wine():
    r = Room(18, 13, "terra", wall=(240, 232, 214), trim=(150, 110, 70), name="First, Wine")
    K.shelf(r, 2, 9, "wine"); K.shelf(r, 10, 16, "wine"); r.label(9, 3.2, "Weinwand")
    K.counter(r, 6, 4, 12, 5.0, front=(120, 84, 56), topc=(226, 196, 150), staff=1)
    K.tables(r, 3, 6.8, 15, 10.5, 3, 2.4, seats=2, shape="round", cloth=(255, 255, 255), chairc=(190, 150, 96), guests=0.65)
    def lights(d, im):
        for y in (6, 9.4):
            for i in range(34):
                x = 1.2 * K.T + i * 15; yy = y * K.T + (i % 4 in (1, 2)) * 3
                d.ellipse([x - 2, yy - 2, x + 2, yy + 2], fill=(255, 236, 160, 240))
            d.line([(1.2 * K.T, y * K.T), (17 * K.T, y * K.T)], fill=(60, 50, 40, 160))
    r.t(lights)
    for x, y in ((1.3, 5.5), (16, 5.5), (1.3, 11), (16, 11)): K.plant(r, x, y)
    return r.exit(9)


def xtra_time():
    r = Room(24, 16, "wood", wall=(150, 70, 56), trim=(96, 44, 36), name="Xtra Time Sports Bar")
    r.floor("teal", 17, 2, 22, 2)
    for x in (2, 4.4, 6.8, 9.2, 11.6): K.picture(r, x, "tv", w=2)
    K.picture(r, 14.4, "dart"); K.picture(r, 15.4, "dart"); r.label(15.3, 3.3, "Darts")
    K.counter(r, 17, 4, 22, 5.2, front=(104, 64, 36), topc=(60, 44, 34), stools="s", staff=2, stoolc=(120, 40, 50))
    K.shelf(r, 17, 22, "bottles"); r.label(19.5, 3.3, "Tresen · 24 h")
    K.counter(r, 17.5, 10, 22, 11, front=(60, 62, 70), topc=(200, 204, 208), items="food"); r.label(19.7, 9.4, "Burger · Wings · Nachos")
    K.pooltable(r, 3, 5); K.pooltable(r, 8, 5); r.label(6.5, 4.4, "Billard")
    for x in (3, 5.2, 9, 11.2): K.armchair(r, x, 9.5, (120, 40, 50) if int(x) % 2 else (40, 110, 80))
    K.sofa(r, 2, 12.5, 5, (40, 110, 80), (236, 200, 70), face="n")
    K.tables(r, 4, 11.2, 12, 11.2, 4, 3, seats=0, shape="square", top=(150, 110, 70), guests=0)
    K.tables(r, 10, 13.2, 15, 13.2, 2.8, 3, seats=2, shape="square", top=(150, 110, 70), chairc=(120, 40, 50), guests=0.6)
    for x in (4, 9, 14, 19.5):
        for y in (7.5, 12.5): K.lamp(r, x, y, "cone")
    for y in (4, 9, 14): K.lamp(r, 1, y, "beam", 22)
    K.stand(r, 6, 7.6, 2); K.stand(r, 11, 7.6, 1); K.stand(r, 15, 7, 2)
    return r.exit(12)


def spa():
    r = Room(30, 20, "grey", wall=(250, 250, 248), trim=(190, 192, 196), name="Zentropia Spa")
    for x in range(2, 16, 5): K.window(r, x, x + 4, "garden")
    K.water(r, 3, 4.5, 15, 8); r.label(9, 3.6, "Dynamikpool · Schwallduschen")
    r.b(lambda d, im: [d.arc([x * K.T - 4, 4 * K.T - 6, x * K.T + 14, 4 * K.T + 16], 180, 320, fill=(200, 206, 214), width=3) for x in (5, 8, 11, 14)])
    K.water(r, 3, 11, 6, 13.5, (150, 226, 246)); r.label(4.5, 10.3, "Kaltbad 18 °C")
    K.water(r, 8, 11, 11.5, 13.5, (90, 150, 240)); r.label(9.7, 10.3, "Jacuzzi 34 °C")
    r.frame(14, 10, 19, 15, gaps=[(16, 15)]); r.floor("darkwood", 15, 11, 18, 14); r.label(16.5, 12.8, "Sauna")
    K.counter(r, 15, 11, 18, 12, front=(150, 110, 70), topc=(190, 150, 100), items="none")
    r.frame(21, 10, 26, 15, gaps=[(23, 15)]); r.floor("teal", 22, 11, 25, 14); r.label(23.5, 12.8, "Dampfbad")
    for i in range(5): K.lounger(r, 18 + i * 2, 5.2, 40 + i, occ=i % 2 == 0)
    r.label(22, 4, "Ruhebereich")
    for x in (5, 9, 13, 19, 24): K.lamp(r, x, 9.2, "cloud")
    for x, y in ((1.5, 3), (16.5, 3), (1.5, 15), (27.5, 3)): K.plant(r, x, y, "cactus")
    # Gym
    r.wall(1, 15, 28, 15, gaps=[(6, 15), (7, 15), (16, 15), (23, 15)])
    r.floor("darkwood", 1, 16, 28, 18)
    for i, x in enumerate(range(2, 12, 2)): K.gym(r, x, 16.2, 0 if i < 3 else 1)
    for i, x in enumerate(range(20, 28, 2)): K.gym(r, x, 16.2, 2)
    r.label(5, 15.5, "Gym")
    K.counter(r, 12.5, 16.2, 15, 17.2, front=(232, 218, 190), topc=(250, 244, 230), staff=1, items="paper"); r.label(13.7, 15.5, "Empfang")
    return r.exit(17)


def kongress():
    r = Room(40, 18, "wood", wall=(226, 150, 86), trim=(170, 104, 56), name="Kongresszentrum")
    r.floor("carpet", 1, 13, 38, 16)
    names = [("Es Vedrà", 1, 16), ("Sa Conillera", 17, 23), ("Tagomago", 24, 30), ("S'Espalmador", 31, 38)]
    for i, (n, a, b) in enumerate(names):
        if i: r.wall(a - 1, 2, a - 1, 12)
        r.label((a + b) / 2 + 0.5, 3.2, n)
    r.wall(1, 12, 38, 12, gaps=[(8, 12), (9, 12), (20, 12), (27, 12), (34, 12)])
    # Es Vedrà: Stuhlreihen vor der Leinwand, schwarze Vorhaenge
    K.picture(r, 5, "tv", w=7)
    r.b(lambda d, im: (d.rectangle([1 * K.T, 2 * K.T, 2 * K.T - 8, 12 * K.T], fill=(26, 26, 30)), d.rectangle([15 * K.T + 8, 2 * K.T, 16 * K.T, 12 * K.T], fill=(26, 26, 30))))
    def rows(d, im):
        for y in range(5, 11):
            for x in range(3, 15):
                if x in (8, 9): continue
                px, py = x * K.T + 16, y * K.T + 16
                K.chair(d, px, py, (226, 210, 180), "s")
                if N.hash2(x, y, 44) < 0.45: K.person(d, px, py + 8, x * 31 + y, sit=True)
        K.person(d, 6 * K.T, 4.2 * K.T, 5, "staff")
        d.rectangle([7 * K.T, 3.6 * K.T, 8 * K.T, 4.4 * K.T], fill=(150, 110, 70), outline=P.INK)
    r.b(rows); r.block(3, 5, 8, 11, "~"); r.block(10, 5, 15, 11, "~")
    for a, b in ((17, 23), (24, 30), (31, 38)):           # U-Form
        K.counter(r, a + 1, 5, b - 0.2, 6, front=(214, 198, 168), topc=(236, 224, 200), items="paper")
        K.counter(r, a + 1, 6, a + 2, 10, front=(214, 198, 168), topc=(236, 224, 200), items="paper")
        K.counter(r, b - 1.2, 6, b - 0.2, 10, front=(214, 198, 168), topc=(236, 224, 200), items="paper")
        K.picture(r, (a + b) / 2 - 0.6, "tv", w=2)
        K.stand(r, (a + b) / 2, 8.6, 1)
    K.counter(r, 26, 14, 33, 15, front=(214, 198, 168), topc=(250, 250, 250), items="food"); r.label(29.5, 13.4, "Kaffeepause")
    r.label(12, 15, "Foyer · Masterclass heute 18 Uhr")
    for x in (3, 37): K.plant(r, x, 15.6)
    K.stand(r, 14, 15.6, 3); K.stand(r, 22, 15.2, 2)
    return r.exit(19)


def shop():
    r = Room(16, 12, "stone", wall=(250, 246, 236), trim=(214, 200, 170), name="Shop")
    K.shelf(r, 1.5, 9.5, "goods"); r.label(5.5, 3.2, "Boutique · Souvenirs")
    K.counter(r, 11, 3.5, 14.5, 4.6, front=(226, 208, 176), topc=(250, 246, 236), staff=1, items="paper"); r.label(12.7, 2.9, "Kasse")
    for y in (5, 7.2): K.rack(r, 2, y, 3); K.rack(r, 6.5, y, 3)
    K.rack(r, 11, 7.2, 3)
    def floats(d, im):
        for i, c in enumerate((P.PINK, P.YELLOW, P.TEAL, P.RED)):
            x, y = (11.2 + i * 1.0) * K.T, 9.6 * K.T
            d.ellipse([x - 13, y - 9, x + 13, y + 9], fill=c, outline=P.INK); d.ellipse([x - 5, y - 3, x + 5, y + 3], fill=(238, 229, 208))
    r.b(floats); r.block(10.5, 9, 15, 10.2); r.label(12.7, 8.7, "Schwimmreifen")
    K.stand(r, 5, 9.6, 1); K.stand(r, 9, 6.6, 1)
    return r.exit(8)


def wing():
    r = Room(40, 12, "carpet", wall=(250, 248, 242), trim=(226, 214, 190), name="Hotelflügel")
    r.floor("wood", 1, 2, 38, 5)
    r.wall(1, 6, 38, 6, gaps=[(x, 6) for x in range(4, 38, 6)])
    for i, x in enumerate(range(1, 38, 6)):
        if i: r.wall(x, 2, x, 5)
        if x + 5 < 39:
            K.bed(r, x + 1.3, 2.6); K.picture(r, x + 1.2, "sea", w=2)
            K.window(r, x + 3.6, x + 5.6, "pool")
            r.b(lambda d, im, x=x: (d.ellipse([(x + 4.2) * K.T, 4.2 * K.T, (x + 5) * K.T, 5 * K.T], fill=(250, 250, 250), outline=P.INK), K.chair(d, (x + 5.3) * K.T, 4.6 * K.T, (40, 40, 46), "e")))
            r.b(lambda d, im, x=x, i=i: (d.rectangle([(x + 3) * K.T + 6, 6 * K.T - 2, (x + 4) * K.T - 6, 6 * K.T + 6], fill=(150, 110, 70), outline=P.INK),))
            r.label(x + 3.5, 7.2, f"{2101 + i}")
    r.b(lambda d, im: (d.rectangle([18 * K.T, 9.4 * K.T, 21 * K.T, 11 * K.T], fill=(170, 174, 180), outline=P.INK), d.line([(19.5 * K.T, 9.4 * K.T), (19.5 * K.T, 11 * K.T)], fill=P.INK)))
    r.block(18, 9.4, 21, 11); r.label(19.5, 9, "Aufzug")
    for x in (3, 12, 27, 36): K.plant(r, x, 9.6)
    def trolley(d, im):
        a, b = 30 * K.T, 8.4 * K.T
        d.rectangle([a, b, a + 40, b + 22], fill=(200, 204, 208), outline=P.INK)
        for i, c in enumerate((P.WH0, P.TEAL, P.WH0)): d.rectangle([a + 4 + i * 12, b + 4, a + 13 + i * 12, b + 12], fill=c, outline=(150, 150, 150))
        K.person(d, a + 52, b + 26, 9, "staff")
    r.b(trolley); r.block(30, 8.4, 31.4, 9.2); r.label(31, 8, "Zimmerservice")
    for x in range(4, 38, 6): K.lamp(r, x, 8.6, "disc")
    return r.exit(15)


def build():
    return {
        "lobby-palace": lobby_palace(), "savina": savina(), "la-sal": la_sal(), "sa-prunera": sa_prunera(), "portofino": portofino(),
        "la-dona": la_dona(), "il-palazzo": il_palazzo(), "first-wine": first_wine(), "xtra-time": xtra_time(), "spa": spa(),
        "kongress": kongress(), "shop": shop(), "wing": wing(),
    }
