"""Skizzen fuer das August-Update (Open World "Playa Rueher" auf Ibiza): Aussenanlage + Innenraeume zum Pruefen durch Sebi.
Grundlage: offizieller Resortplan 2026 (Palladium-Datenblatt S. 4), alter Resortplan, OSM-Grundriss, Datenblaetter, MICE-Grundriss
Kongresszentrum, Beschreibungen (siehe 2026-12-13-ibiza-resort.md). Koordinaten der Aussenkarte = Pixel des Plans 2026 (1063 x 782),
Norden ungefaehr oben links. Innenraeume sind schematisch (keine Grundrisse veroeffentlicht), Masse wo bekannt.
Aufruf: python -X utf8 docs/superpowers/research/ibiza_karten.py  ->  docs/superpowers/research/ibiza-karten/*.png"""
import pathlib
from PIL import Image, ImageDraw, ImageFont

OUT = pathlib.Path(__file__).resolve().parent / "ibiza-karten"
OUT.mkdir(exist_ok=True)
try:
    F = lambda s: ImageFont.truetype("arial.ttf", s)
    F(10)
except OSError:
    F = lambda s: ImageFont.load_default()

SEA, SAND, PARK, LAWN, PAVE = (126, 186, 222), (242, 226, 186), (176, 208, 150), (198, 224, 170), (226, 222, 212)
ROAD, PAL, WI, OTHER, POOL = (250, 250, 250), (232, 120, 150), (244, 206, 92), (240, 178, 150), (110, 190, 235)
INK, RED, BLUE = (40, 40, 48), (200, 40, 40), (30, 90, 170)
K = 2  # Ausgabe-Skalierung
PLAIN = False  # True: ohne Texte, Punkte und Legende (Vorlage fuer die Kachelkarte, tools/ibiza_tiles.py)


def canvas(w, h, bg):
    im = Image.new("RGB", (w * K, h * K), bg)
    return im, ImageDraw.Draw(im)


def S(pts):
    return [(x * K, y * K) for x, y in pts]


def box(d, b, fill, label=None, size=11, outline=INK):
    x0, y0, x1, y1 = b
    d.rectangle(S([(x0, y0), (x1, y1)]), fill=fill, outline=outline, width=K)
    if label:
        text(d, ((x0 + x1) / 2, (y0 + y1) / 2), label, size)


def poly(d, pts, fill, label=None, size=11, at=None, outline=INK):
    d.polygon(S(pts), fill=fill, outline=outline)
    if label:
        c = at or (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))
        text(d, c, label, size)


def text(d, c, s, size=11, fill=INK):
    if PLAIN:
        return
    f = F(size * K)
    lines = s.split("\n")
    hs = [d.textbbox((0, 0), l, font=f) for l in lines]
    tot = sum(b[3] - b[1] + 2 * K for b in hs)
    y = c[1] * K - tot / 2
    for l, b in zip(lines, hs):
        w = b[2] - b[0]
        d.text((c[0] * K - w / 2, y), l, font=f, fill=fill)
        y += b[3] - b[1] + 2 * K


TAGS = []


def tag(d, c, n, color=RED):
    """Punkt mit Beschriftung daneben; gezeichnet erst am Ende (drawtags), damit Gebaeude sie nicht verdecken."""
    TAGS.append((c, n, color))


def drawtags(d):
  if PLAIN:
    return
  for (x, y), n, color in TAGS:
    d.ellipse(S([(x - 6, y - 6), (x + 6, y + 6)]), fill=color, outline=(255, 255, 255), width=K)
    d.text(((x + 9) * K, (y - 7) * K), str(n), font=F(10 * K), fill=color, stroke_width=K, stroke_fill=(255, 255, 255))


# ------------------------------------------------------------------ Aussenanlage
def aussen():
    im, d = canvas(1063, 860, PARK)
    poly(d, [(0, 782), (250, 720), (1063, 520), (1063, 782)], SEA)
    poly(d, [(250, 720), (1063, 520), (1063, 545), (280, 745)], SAND)
    poly(d, [(330, 700), (1063, 470), (1063, 525), (260, 722)], SAND)
    text(d, (120, 650), "Naturpark\nSes Salines", 12)
    # Grundflaechen der Resorts
    poly(d, [(200, 170), (600, 250), (640, 520), (560, 660), (430, 720), (330, 700), (200, 520)], LAWN)
    poly(d, [(660, 240), (1000, 120), (1050, 230), (1000, 470), (880, 500), (700, 500), (650, 330)], LAWN)
    poly(d, [(390, 60), (600, 60), (600, 215), (390, 215)], LAWN)
    # Strassen
    poly(d, [(600, 250), (1063, 40), (1063, 110), (640, 300)], ROAD, "Carretera Platja d'en Bossa", 11, (880, 150))
    poly(d, [(300, 215), (600, 245), (600, 290), (300, 262)], ROAD)
    poly(d, [(560, 120), (600, 120), (612, 250), (575, 250)], ROAD)
    d.ellipse(S([(585, 238), (655, 308)]), fill=ROAD, outline=INK, width=K)
    text(d, (620, 273), "Kreisel\nBus", 9)
    # Parkplaetze
    for b in ((205, 110, 270, 165), (520, 280, 580, 320), (985, 150, 1050, 215)):
        box(d, b, PAVE, "P", 12)
    # ---------- Select Palace (rosa)
    poly(d, [(205, 195), (300, 205), (325, 260), (300, 292), (215, 288)], PAL, "Fluegel 1000\nRezeption\nSalinas · Piacere", 10, (262, 245))
    poly(d, [(205, 292), (262, 292), (262, 330), (205, 330)], OTHER, "La Sal\n+Terrasse", 9)
    poly(d, [(315, 285), (385, 290), (390, 330), (318, 330)], OTHER, "Shop", 9)
    box(d, (308, 345, 345, 372), OTHER, "Xtra\nTime", 8)
    poly(d, [(215, 330), (285, 340), (305, 515), (240, 520)], PAL, "2000", 12)
    box(d, (262, 440, 345, 525), POOL, "B\nPalace\n895 m²", 9)
    tag(d, (300, 540), "Bossa (Poolbar)")
    poly(d, [(375, 425), (425, 420), (430, 590), (380, 595)], PAL, "3000", 12)
    d.ellipse(S([(432, 435), (508, 545)]), fill=POOL, outline=INK, width=K)
    text(d, (470, 490), "D Ovalada\n875 m²", 9)
    d.ellipse(S([(455, 540), (480, 565)]), fill=POOL, outline=INK, width=K)
    text(d, (467, 552), "E", 8)
    tag(d, (505, 575), "Shake It! (Poolbar)")
    poly(d, [(518, 420), (572, 418), (578, 585), (525, 590)], PAL, "4000", 12)
    poly(d, [(392, 605), (440, 598), (448, 690), (400, 695)], PAL, "5000", 11)
    poly(d, [(478, 598), (540, 598), (545, 650), (482, 652)], OTHER, "Portofino\n50 innen/120 aussen", 8)
    tag(d, (462, 615), "Strand", BLUE)
    box(d, (405, 342, 565, 376), OTHER, "K Kongresszentrum 695 m²", 9)
    d.pieslice(S([(400, 245), (520, 365)]), 180, 360, fill=PAVE, outline=INK, width=K)
    text(d, (460, 285), "J The Stage\n(Amphitheater)", 9)
    tag(d, (398, 318), "La Gavina")
    # Bruecke
    d.line(S([(568, 400), (640, 420), (655, 425), (640, 505)]), fill=(120, 90, 60), width=6 * K)
    text(d, (612, 448), "Bruecke S", 9)
    # ---------- Bereich Spa/Kids/Sport (noerdlich)
    poly(d, [(398, 85), (470, 85), (472, 162), (400, 165)], OTHER, "Zentropia\nSpa + Gym", 9)
    poly(d, [(475, 92), (512, 92), (512, 160), (475, 160)], OTHER, "La Doña\nIl Palazzo", 8)
    box(d, (518, 140, 585, 175), OTHER, "Baby/Mini/\nJunior Club", 8)
    d.ellipse(S([(530, 178), (565, 205)]), fill=POOL, outline=INK, width=K)
    text(d, (547, 191), "F Wasserpark", 8)
    tag(d, (575, 210), "Toni Go's Shack")
    for b, l in (((290, 25, 330, 110), "O\nFussball"), ((335, 25, 370, 110), "P\nMulti"), ((375, 20, 420, 110), "N\nTennis")):
        box(d, b, (150, 190, 120), l, 9)
    # ---------- White Island (gelb)
    poly(d, [(690, 245), (850, 200), (870, 260), (712, 310)], WI, "Hauptbau: Rezeption · Savina\nSa Prunera · First, Wine", 9, (780, 262))
    tag(d, (790, 322), "Sa Figuera (Snacks)")
    poly(d, [(845, 205), (905, 190), (915, 300), (860, 305)], WI, "8000\nShop", 10)
    poly(d, [(680, 305), (742, 300), (748, 382), (686, 386)], WI, "7000", 11)
    poly(d, [(885, 318), (950, 312), (955, 402), (890, 405)], WI, "9000", 11)
    poly(d, [(735, 412), (800, 410), (805, 492), (740, 494)], WI, "6000", 11)
    d.ellipse(S([(795, 350), (870, 415)]), fill=POOL, outline=INK, width=K)
    text(d, (832, 382), "C White Island\n630 m²", 8)
    tag(d, (850, 440), "Olivera (Poolbar)")
    tag(d, (880, 475), "Strand", BLUE)
    box(d, (948, 270, 990, 320), (150, 190, 120), "M\nMinigolf", 8)
    box(d, (640, 505, 705, 565), (150, 190, 120), "N Tennis", 9)
    drawtags(d)
    text(d, (900, 545), "Playa d'en Bossa (Strand, Liegen, Haengematten)", 12)
    if PLAIN:
        return im
    # Legende
    box(d, (0, 782, 1063, 860), (250, 248, 240))
    text(d, (531, 800), "Rosa = Select Palace (411 Zi., 4 Pools, Fluegel 1000–5000)   Gelb = White Island (430 Zi., Fluegel 6000–9000)   Orange = geteilte Gebaeude", 11)
    text(d, (531, 822), "Rote Punkte = Bars (Bossa, Shake It!, Gavina, Toni Go's Shack, Olivera, Sa Figuera = Snack)   Blau A = Strandzugang   Pirata's Bar: Lage unbekannt", 11)
    text(d, (531, 844), "Schema nach Resortplan 2026, nicht massstabsgetreu. Bitte pruefen: fehlt etwas, stimmt etwas nicht?", 11, RED)
    im.save(OUT / "01-aussenanlage.png")
    return im


# ------------------------------------------------------------------ Innenraeume (schematisch)
def plan(name, title, w, h, rooms, notes):
    im, d = canvas(w, h + 70, (250, 248, 240))
    text(d, (w / 2, 18), title, 15)
    for r in rooms:
        b, fill, label = r[0], r[1], r[2]
        box(d, (b[0], b[1] + 35, b[2], b[3] + 35), fill, label, r[3] if len(r) > 3 else 10)
    text(d, (w / 2, h + 50), notes, 10, RED)
    im.save(OUT / name)


FLOOR, BAR, KITCH, TERR, WAT, SEAT = (236, 228, 214), (214, 160, 110), (190, 190, 200), (214, 232, 190), POOL, (240, 214, 170)


def innen():
    plan("02-palace-lobby-fluegel-1000.png", "Select Palace · Fluegel 1000 (Lobby, Erdgeschoss)", 620, 330, [
        ((10, 10, 610, 300), FLOOR, None),
        ((20, 20, 230, 140), SEAT, "Lobby / Lounge\nhohe Glasdecke, weisse Sofas,\nblau-weisse Sessel"),
        ((240, 20, 420, 70), BAR, "Rezeption (langer Tresen,\nHolz + schwarzer Granit)"),
        ((240, 80, 420, 140), BAR, "Salinas Lobby Bar\n17–1 Uhr (bis 450 P.)"),
        ((430, 20, 600, 80), SEAT, "Piacere Coffee Corner\n17–1 Uhr"),
        ((430, 90, 600, 140), FLOOR, "Business Corner · PTC-Buero\nPTC Check-in"),
        ((20, 150, 300, 290), SEAT, "La Sal (Buffet, 548 innen)\nShow-Cooking-Stationen\nrunde Tische, Saeulen"),
        ((20, 150, 300, 175), KITCH, "Buffet-Theken / Kueche", 9),
        ((310, 150, 430, 290), TERR, "La-Sal-Terrasse\n200 Plaetze\nBlick Ses Salines"),
        ((440, 150, 600, 220), FLOOR, "Shop (L)"),
        ((440, 230, 520, 290), FLOOR, "WC · Courtesy\nRooms"),
        ((530, 230, 600, 290), KITCH, "Aufzug\n(R)"),
    ], "Schema. Unklar: Ebenen (La Sal evtl. tiefer), genaue Lage Piacere/Shop. Bitte korrigieren.")
    plan("03-white-island-hauptbau.png", "White Island · Hauptbau (Lobby, Erdgeschoss)", 640, 330, [
        ((10, 10, 630, 300), FLOOR, None),
        ((20, 20, 200, 120), BAR, "Rezeption"),
        ((210, 20, 430, 120), SEAT, "Savina Lobby Bar (24 h)\nSport-Ecke mit TV, Snacks\nfuchsia/tuerkise Poufs"),
        ((440, 20, 620, 120), FLOOR, "PTC Sales · Check-in\nWC"),
        ((20, 130, 330, 260), SEAT, "Sa Prunera (Buffet)\nLive-Cooking, gelb-schwarze\nStuehle, dunkle Decke"),
        ((20, 130, 330, 152), KITCH, "Buffet-Theken / Kueche", 9),
        ((340, 130, 470, 260), SEAT, "First, Wine\n(à la carte, abends)"),
        ((480, 130, 620, 200), KITCH, "Uebergang Fluegel\n7000 / 8000 (Aufzug, Shop)"),
        ((20, 265, 470, 298), TERR, "Terrasse ueber Pool C · daneben Sa Figuera (Snacks, open air)", 9),
    ], "Schema. Hauptbau liegt laut Plan an der Strasse, Sa Prunera/First, Wine zur Poolseite.")
    plan("04-spa-restaurants.png", "Spa-Bereich · Zentropia, Gym, La Doña, Il Palazzo", 640, 340, [
        ((10, 10, 630, 310), FLOOR, None),
        ((20, 20, 300, 150), WAT, "Innen-Dynamikpool\nSprudelliegen, Massage-Duesen\n3 Wasserfaelle"),
        ((20, 160, 100, 230), WAT, "Kaltbad\n18 °C", 9),
        ((110, 160, 190, 230), WAT, "Jacuzzi\n34 °C", 9),
        ((200, 160, 300, 230), FLOOR, "Sauna (trocken/\nfeucht) · Dampfbad", 9),
        ((20, 240, 160, 300), SEAT, "Ruhebereich", 9),
        ((170, 240, 300, 300), FLOOR, "Erlebnisdusche\nUmkleiden", 9),
        ((310, 20, 420, 150), WAT, "Aussen-Warm-\nwasserpool", 9),
        ((310, 160, 420, 300), FLOOR, "Gym + Spinning\nTrainingsterrasse", 9),
        ((430, 20, 620, 150), SEAT, "La Doña (mexikanisch)\nSpeisesaal + Terrasse\nmit Kakteen, Bougainvillea"),
        ((430, 160, 620, 300), SEAT, "Il Palazzo (italienisch)\nmit Aussenplaetzen"),
    ], "Spa nur fuer Erwachsene, 11–19 Uhr. Lage der Restaurants im selben Gebaeudekomplex laut Plan.")
    plan("05-xtra-time-sportsbar.png", "Xtra Time Sports Bar (Select Palace, 24 h)", 460, 260, [
        ((10, 10, 450, 230), FLOOR, None),
        ((20, 20, 440, 50), KITCH, "TV-Wand (Flachbildschirme)"),
        ((20, 60, 160, 160), SEAT, "Billard\n(2 Tische)"),
        ((170, 60, 260, 160), SEAT, "Darts"),
        ((270, 60, 440, 160), BAR, "Tresen\n01–07 Uhr nur Bier,\nnur Erwachsene"),
        ((20, 170, 440, 225), TERR, "Aussenplaetze · Raucherbereich"),
    ], "Darts/Billard laut Datenblatt im Resort, Ort hier angenommen.")
    plan("06-kongresszentrum.png", "Kongresszentrum K · 14,60 × 47,50 m (695 m², 3,00–4,35 m hoch)", 700, 200, [
        ((10, 10, 690, 120), FLOOR, None),
        ((10, 10, 290, 120), SEAT, "Es Vedrà\n19,0 m"),
        ((290, 10, 360, 120), SEAT, "Sa\nConillera\n4,8 m", 8),
        ((360, 10, 430, 120), SEAT, "Tagomago\n4,8 m", 8),
        ((430, 10, 497, 120), SEAT, "S'Espal-\nmador\n4,5 m", 8),
        ((497, 10, 690, 120), SEAT, "Formentera\n14,4 m"),
        ((10, 125, 690, 165), TERR, "Oval-Terrasse (300 Plaetze), Tueren an beiden Laengsseiten"),
    ], "Laut MICE-Grundriss. Separat: Raum S'Illa d'es Bosc 6 × 11 m.")
    plan("07-fluegel-und-zimmer.png", "Zimmerfluegel (Muster) und Zimmertypen", 700, 300, [
        ((10, 10, 690, 120), FLOOR, None),
        ((10, 10, 690, 45), SEAT, "Zimmer 33 m² (Deluxe) · Balkon zur Gartenseite", 9),
        ((10, 50, 690, 75), KITCH, "Flur · Aufzug (R) · Treppenhaus · Notausgang", 9),
        ((10, 80, 690, 120), SEAT, "Zimmer 33 m² (Deluxe) · Balkon zur Poolseite / Meerseite", 9),
        ((10, 130, 220, 280), SEAT, "Deluxe 33 m²\nBett, Sofa, Balkon\nPremium-Minibar, Safe"),
        ((230, 130, 460, 280), SEAT, "Superior Poolside 43 m²\nErdgeschoss am Pool\nTerrasse mit Moebeln"),
        ((470, 130, 690, 280), SEAT, "Junior Suite Jacuzzi\nTerrasse mit Whirlpool\nund Haengematte"),
    ], "Etagen je Fluegel unbekannt (Fotos: ca. 3–4). Fluegel 1000–5000 Palace, 6000–9000 White Island.")
    plan("08-theater-kids-portofino.png", "The Stage · Kinderbereich · Portofino", 700, 300, [
        ((10, 10, 230, 260), PAVE, "The Stage\nAmphitheater unter freiem Himmel\nweisse Sitzstufen, runde Buehne\n+ La Gavina Bar (20–24 Uhr)", 9),
        ((240, 10, 460, 260), FLOOR, None),
        ((250, 20, 450, 70), SEAT, "Baby Club (1–3) · Mini Club · Junior Club", 9),
        ((250, 80, 450, 180), WAT, "Wasserpark F\nFisch-Rutsche, Piraten-Thema\nKinderpool E 45 cm", 9),
        ((250, 190, 450, 250), BAR, "Toni Go's Shack (Snack-Bar)", 9),
        ((470, 10, 690, 260), SEAT, "Portofino (am Strandzugang)\nPergola-Dach, Korb-Haengelampen\nFliesenboden, weisse Korbstuehle\nmittags Show-Cooking, abends à la carte\n50 innen / 120 aussen, Meerblick", 9),
    ], "Pirata's Bar (10–18 Uhr) steht im Datenblatt, aber auf keinem Plan: wo war die?")


if __name__ == "__main__":
    aussen()
    innen()
    print(sorted(p.name for p in OUT.glob("*.png")))
