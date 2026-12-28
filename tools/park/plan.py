# Park-Welt: zeichnet tools/park/daten.json als Lageplan (Prüfbild, nicht fürs Spiel).
#   python tools/park/plan.py <ziel.png> [<draufsicht-als-vorlage>]      mit Vorlage: Plan halb durchsichtig über dem Bild
import json, math, pathlib, sys
from PIL import Image, ImageDraw

D = json.loads(pathlib.Path(__file__).with_name('daten.json').read_text(encoding='utf-8'))
S = 2000 / 716.8                                              # Pixel je Meter (wie die Draufsicht des Auftraggebers)
px = lambda p: (p[0] * S, p[1] * S)
FARBE = {'Reich der Maschinen': (150, 80, 50), 'Hafenstadt des 19. Jahrhunderts': (60, 110, 170), 'Dschungelabenteuer': (60, 140, 70),
         'Polarlichterwelt': (170, 200, 235), 'Betriebshof': (130, 130, 130)}


def zeichne(ziel, vorlage=None):
    grund = Image.open(vorlage).convert('RGBA').resize((2000, 2000)) if vorlage else Image.new('RGBA', (2000, 2000), (238, 232, 214, 255))
    lage = Image.new('RGBA', grund.size, (0, 0, 0, 0))
    z = ImageDraw.Draw(lage)
    a = 70 if vorlage else 150
    for b in D['bereiche']: z.polygon([px(p) for p in b['umriss']], fill=FARBE[b['name']] + (a,), outline=(20, 20, 20, 255))
    z.polygon([px(p) for p in D['phase2']['umriss']], outline=(120, 60, 160, 255))
    for w in D['wasser']:
        pts = [px(p) for p in w['linie']]
        if w['name'] == 'Hafenbecken': z.polygon(pts, fill=(40, 120, 200, 200))
        else: z.line(pts, fill=(40, 120, 200, 230), width=round(6 * S), joint='curve')
    for w in D['wege']: z.line([px(p) for p in w['linie']], fill=(240, 210, 150, 220), width=max(2, round(w['breite'] * S)), joint='curve')
    for b in D['bauten']:
        x, y = b['at']; bb, tt = b['b'] / 2, b['t'] / 2
        z.rectangle([px((x - bb, y - tt)), px((x + bb, y + tt))], outline=(0, 0, 0, 255), fill=(255, 255, 255, 60) if b['h'] else None, width=2)
    for r in D['innen']:
        x, y = r['at']; bb, tt = r['b'] / 2, r['t'] / 2
        z.rectangle([px((x - bb, y - tt)), px((x + bb, y + tt))], outline=(200, 0, 200, 255), width=1)
    for g in D['gaenge']: z.line([px(g[0]), px(g[1])], fill=(255, 0, 0, 200), width=round(4 * S))
    for r in D['raeume_unten']:
        x, y = r['at']; bb, tt = r['b'] / 2, r['t'] / 2
        z.rectangle([px((x - bb, y - tt)), px((x + bb, y + tt))], outline=(255, 0, 0, 255), width=2)
    for s in D['strecken']: z.line([px(p) for p in s['linie']] + [px(s['linie'][0])], fill=(255, 235, 0, 255), width=3)
    kreis = lambda p, r, f: z.ellipse([px((p[0] - r, p[1] - r)), px((p[0] + r, p[1] + r))], fill=f, outline=(0, 0, 0, 255))
    for p in D['notausgaenge']: kreis(p, 3, (0, 220, 0, 255))
    for p in D['defibrillatoren']: kreis(p, 1.6, (255, 60, 60, 255))
    for p in D['tourniquets']: kreis(p, 1.2, (255, 160, 0, 255))
    for p in D['staende']: kreis(p, 1.4, (255, 255, 255, 255))
    for p in D['gang_zugaenge'] + D['fahrzeuglifte']: kreis(p['at'], 1.8, (0, 0, 0, 255))
    for p in D['sektortore']: kreis(p['at'], 2.4, (160, 0, 200, 255))
    for u in D['unterkuenfte']: kreis(u['at'], 2, (0, 230, 230, 255))
    Image.alpha_composite(grund, lage).convert('RGB').save(ziel)


def masse():
    """Kennzahlen zum Abgleich mit dem Auftrag."""
    lang = lambda l: sum(math.dist(l[i][:2], l[i + 1][:2]) for i in range(len(l) - 1))
    flaeche = lambda u: abs(sum(u[i][0] * u[(i + 1) % len(u)][1] - u[(i + 1) % len(u)][0] * u[i][1] for i in range(len(u)))) / 2
    print('Ganglänge:', round(sum(lang(g) for g in D['gaenge'])), 'm (Auftrag: 2203)')
    for b in D['bereiche']: print(' ', b['name'], round(flaeche(b['umriss'])), 'm² gerechnet,', b['flaeche'], 'laut Auftrag')
    print('Wegfläche (Länge × Breite):', round(sum(lang(w['linie']) * w['breite'] for w in D['wege'])), 'm² + Plätze', sum(p['flaeche'] for p in D['plaetze']), 'm² (Auftrag: 24600 zusammen)')
    for s in D['strecken']:
        l = s['linie'] + [s['linie'][0]]
        print(' ', s['name'], round(sum(math.dist(l[i], l[i + 1]) for i in range(len(l) - 1))), 'm Polygonzug')


if __name__ == '__main__':
    zeichne(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
    masse()
