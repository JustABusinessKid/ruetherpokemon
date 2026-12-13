"""Ibiza-Vorschau (Debug „Ibiza erkunden"): rechnet die Skizze der Aussenanlage (docs/superpowers/research/ibiza_karten.py,
Koordinaten = Pixel des Resortplans 2026) in eine Quest-Kachelkarte um und schreibt js/quest/ibiza.js.
1 Kachel = STEP Plan-Pixel (etwa 5 m). Gebaeude = Wand, Pools/Meer = Wasser, Naturpark = Hecke, Rest begehbar, Palmen verstreut.
Aufruf: python -X utf8 tools/ibiza_tiles.py"""
import json, pathlib, random, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "docs/superpowers/research"))
import ibiza_karten as K

STEP = 9
K.PLAIN = True
im = K.aussen().convert("RGB")
W, H = 1063 // STEP, 782 // STEP
near = lambda c, ref: sum(abs(a - b) for a, b in zip(c, ref)) < 30
SOLID = [K.PAL, K.WI, K.OTHER]
rng = random.Random(7)
rows = []
for ty in range(H):
    row = []
    for tx in range(W):
        if tx in (0, W - 1) or ty in (0, H - 1):
            row.append("#"); continue
        c = im.getpixel(((tx * STEP + STEP // 2) * K.K, (ty * STEP + STEP // 2) * K.K))
        if any(near(c, r) for r in SOLID): ch = "#"
        elif near(c, K.POOL) or near(c, K.SEA): ch = "W"
        elif near(c, K.PARK): ch = "T" if rng.random() < 0.55 else "."
        elif near(c, K.LAWN): ch = "T" if rng.random() < 0.04 else "."
        else: ch = "."
        row.append(ch)
    rows.append(row)
T = lambda x, y: (round(x / STEP), round(y / STEP))
# Start am Kreisel (2x2), Ziel Z am Strand vor dem Hotelpool White Island
sx, sy = T(620, 272)
for dx in (0, 1):
    for dy in (0, 1):
        rows[sy + dy][sx + dx] = "P"
zx, zy = T(905, 515)
rows[zy][zx] = "Z"
# Eingaenge: ein Feld Boden vor jedem Gebaeude bleibt frei (Palmen dort entfernen)
for y in range(1, H - 1):
    for x in range(1, W - 1):
        if rows[y][x] == "T" and any(rows[y + dy][x + dx] in "PZ" for dx in (-1, 0, 1) for dy in (-1, 0, 1)):
            rows[y][x] = "."
LABELS = [
    (262, 225, "Lobby Palace · Salinas · Piacere"), (233, 300, "La Sal"), (352, 300, "Shop"), (326, 358, "Xtra Time"),
    (250, 420, "Fluegel 2000"), (303, 482, "Pool Palace"), (335, 543, "Bossa"), (400, 505, "Fluegel 3000"), (470, 490, "Ovalada"),
    (505, 578, "Shake It!"), (545, 505, "Fluegel 4000"), (420, 650, "Fluegel 5000"), (510, 625, "Portofino"),
    (460, 300, "The Stage"), (405, 320, "La Gavina"), (485, 359, "Kongresszentrum"), (610, 455, "Bruecke"),
    (435, 125, "Zentropia Spa"), (493, 125, "La Doña · Il Palazzo"), (550, 158, "Kids Club"), (550, 192, "Wasserpark"),
    (590, 210, "Toni Go's Shack"), (350, 65, "Sportplaetze"), (620, 240, "Kreisel"),
    (780, 250, "Lobby White Island · Savina"), (785, 300, "Sa Prunera · First, Wine"), (790, 322, "Sa Figuera"),
    (873, 255, "Fluegel 8000"), (712, 340, "Fluegel 7000"), (920, 360, "Fluegel 9000"), (770, 452, "Fluegel 6000"),
    (832, 382, "Pool White Island"), (860, 440, "Olivera"), (968, 295, "Minigolf"), (672, 532, "Tennis"),
    (880, 560, "Playa d'en Bossa"), (150, 640, "Naturpark Ses Salines"),
]
mission = {
    "id": "ibiza-preview", "name": "Playa Rüther (Vorschau)", "place": "Ibiza, Playa d'en Bossa", "theme": "zypern",
    "timeMs": None, "nofight": True, "mirror": False, "solo": None,
    "objective": {"type": "reach", "label": "Erkunden"},
    "intro": "Vorschau der Resort-Karte fürs August-Update. Lauf frei herum, Gebäude sind noch Blöcke.",
    "hint": "Tippen = hinlaufen, zwei Finger = zoomen, Karte-Knopf = Übersicht.",
    "texts": {"success": "Fertig erkundet.", "fail": "Vorschau beendet."},
    "labels": [[round(x / STEP, 1), round(y / STEP, 1), t] for x, y, t in LABELS],
    "layouts": [{"id": "resort", "name": "Resort (Skizze)", "gate": [sx, sy], "map": ["".join(r) for r in rows],
                 "variants": [{"id": "leer", "name": "Leer", "desc": "Ohne Gäste", "enemies": []}]}],
}
js = ("// Erzeugt von tools/ibiza_tiles.py aus der Resort-Skizze (docs/superpowers/research/ibiza_karten.py). Nicht von Hand ändern.\n"
      "// Debug „Ibiza erkunden“: freie Vorschau der Open-World-Karte fürs August-Update, ohne Gegner, ohne Belohnung.\n"
      f"export default {json.dumps(mission, ensure_ascii=False)};\n")
(ROOT / "js/quest/ibiza.js").write_text(js, encoding="utf-8")
print(W, "x", H, "Kacheln, Start", (sx, sy), "Ziel", (zx, zy))
