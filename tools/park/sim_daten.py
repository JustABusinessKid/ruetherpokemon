# Park-Welt: schreibt js/park/daten.gen.js, die gemeinsamen Daten für Simulation und Pakete (ohne Raster; das steht in der Spielkarte).
# Quelle: tools/park/data/imaginelane-karte.json (verbindlich für Lage und Maße) und tools/park/daten.json (Tabellen des Auftrags).
#   python tools/park/sim_daten.py
import json, pathlib

HIER = pathlib.Path(__file__).parent
K = json.loads((HIER / 'data' / 'imaginelane-karte.json').read_text(encoding='utf-8'))
T = json.loads((HIER / 'daten.json').read_text(encoding='utf-8'))
A, G, I = K['aussen'], K['innen']['servicegaenge'], K['infrastruktur']
r1 = lambda p: [round(v, 1) for v in p]

orte = {}
for k, o in A['orte'].items():
    orte[k] = dict(name=o['name'], art=o['art'], bereich=o['bereich'], rect=o['rechteck'], umriss=[r1(p) for p in o['umriss_meter']], flaeche=o['flaeche_m2'],
                   **({'hoehe': o['hoehe_m']} if o.get('hoehe_m') else {}), **({'info': o['info']} if o.get('info') else {}),
                   **({'tuer': A['gebaeude_eingang'][k]} if k in A['gebaeude_eingang'] else {}))
d = dict(
    karte=dict(feld=1.28, breite=A['breite'], hoehe=A['hoehe'], start=A['startfeld'], meter=716.8),
    orte=orte,
    tueren=[dict(feld=t['feld'], name=t['name'], ort=t['fuehrt_nach']) for t in A['tueren']],
    bahnen=[dict(id=b['id'], name=b['name'], laenge=b['laenge_m'], hoehe=b['hoehe_m'], inHalle=b['in_halle'], linie=[r1(p) for p in b['mittellinie']]) for b in K['bahnen']],
    wasserfahrten=[dict(name=s['name'], linie=s['linie']) for s in T['strecken'] if len(s['linie'][0]) == 2],
    wasser=T['wasser'], wege=T['wege'], plaetze=T['plaetze'], bereiche=[dict(name=b['name'], flaeche=b['flaeche'], umriss=b['umriss']) for b in T['bereiche']],
    bauten=T['bauten'], innen=T['innen'], phase2=T['phase2'], staende=T['staende'],
    gaenge=dict(stuecke=T['gaenge'], start=G['startfeld'],
                tueren=[dict(art='lift' if t['zeichen'] == 'L' else 'treppe', feld=t['feld'], name=t['name'], oben=[int(v) for v in t['fuehrt_nach'].split(':')[1].split(',')], wegAbZentrale=t.get('weg_ab_zentrale_m')) for t in G['tueren']],
                raeume=[dict(name=r['name'], umriss=[r1(p) for p in r['umriss_meter']]) for r in G['orte'].values()]),
    leitungen=[dict(name=l['n'], farbe=l['c'], linie=[r1(p) for p in l['p']]) for l in I['versorgungsleitungen']],
    sicherheit=dict(sektortore=[dict(name=t['n'], at=r1([t['x'], t['y']])) for t in I['sektortore']], notausgaenge=[r1(p) for p in I['notausgaenge']],
                    sammelplaetze=[dict(name=t['n'], at=r1([t['x'], t['y']])) for t in I['sammelplaetze']], serviceeingaenge=[dict(name=t['n'], at=r1([t['x'], t['y']])) for t in I['serviceeingaenge']],
                    defibrillatoren=[r1(p) for p in I['defibrillatoren']], tourniquets=[r1(p) for p in I['tourniquetspender']]),
    unterkuenfte=[dict(name=u['name'], art=u['art'], preis=u['preis_eur'], at=r1(u['meter']), text=next((x['text'] for x in T['unterkuenfte'] if x['name'].startswith(u['name']) or u['name'] in x['name']), '')) for u in K['unterkuenfte']],
    tabellen=T['tabellen'],
)
ziel = HIER.parent.parent / 'js' / 'park' / 'daten.gen.js'
ziel.parent.mkdir(parents=True, exist_ok=True)
kopf = ('// Erzeugt von tools/park/sim_daten.py aus tools/park/data/imaginelane-karte.json und tools/park/daten.json. Nicht von Hand ändern.\n'
        '// Meter: x nach Osten, y nach Süden, Ursprung Nordwestecke. Felder: Meter / 1,28. Bahnen: Mittellinie [x, y, Höhe] in Metern.\n')
ziel.write_text(kopf + 'export const PARK = ' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\nexport default PARK;\n', encoding='utf-8', newline='\n')
print(ziel, ziel.stat().st_size, 'Bytes;', len(orte), 'Orte,', len(d['bahnen']), 'Bahnen,', len(d['gaenge']['tueren']), 'Gangtüren,', len(d['unterkuenfte']), 'Unterkünfte')
