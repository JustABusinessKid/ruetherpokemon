# Park-Welt: liest den Auftrag (Markdown, liegt außerhalb des Repos) und schreibt die Geometrie als tools/park/daten.json.
# Nichts wird abgetippt: Jede Koordinate kommt per Muster aus dem Text. Am Ende prüft das Skript die erwarteten Anzahlen.
#   python tools/park/quelle.py <prompt-3d-gesamtpark.md> <imaginelane-detailbuch.md>
# Koordinaten: Meter, x nach Osten, y nach Süden, Ursprung Nordwestecke, Karte 716,8 × 716,8 m.
import json, pathlib, re, sys

P = r'-?\d+(?:\.\d+)?/-?\d+(?:\.\d+)?(?:/-?\d+(?:\.\d+)?)?'
KETTE = rf'{P}(?:\s*→\s*{P})+'
num = lambda s: float(s) if '.' in s else int(s)
pt = lambda s: [num(v) for v in s.strip().split('/')]
kette = lambda s: [pt(p) for p in re.split(r'\s*→\s*', s.strip())]
zahl = lambda s: int(s.replace('.', ''))                      # „51.622“ → 51622 (deutsche Tausenderpunkte)


def kapitel(text):
    """{nr: (titel, text)} der Kapitel „# 4. REICH DER MASCHINEN“."""
    out, teile = {}, re.split(r'^# (\d+)\. (.+)$', text, flags=re.M)
    for i in range(1, len(teile), 3):
        out[int(teile[i])] = (teile[i + 1].strip(), teile[i + 2])
    return out


def tabellen(text):
    """Alle Markdown-Tabellen: [{ueber, kopf, zeilen}] mit der letzten Überschrift davor."""
    out, ueber, kopf, zeilen = [], '', None, []
    def zu():
        nonlocal kopf, zeilen
        if kopf: out.append(dict(ueber=ueber, kopf=kopf, zeilen=zeilen))
        kopf, zeilen = None, []
    for z in text.splitlines():
        if z.startswith('#'):
            zu(); ueber = z.lstrip('#').strip(); continue
        if z.startswith('|'):
            zellen = [c.strip() for c in z.strip().strip('|').split('|')]
            if kopf is None: kopf = zellen
            elif not all(re.fullmatch(r':?-+:?', c) for c in zellen): zeilen.append(zellen)
        else: zu()
    zu()
    return out


def bauten(t, welt):
    """Zeilen „| Name | 325/512 | 15 × 11 | 6.0 | Zweck |“."""
    out = []
    for m in re.finditer(rf'^\| (.+?) \| ({P}) \| ([\d.]+) × ([\d.]+) \| ([\d.]+|–) \| (.*?) \|$', t, flags=re.M):
        out.append(dict(name=m[1], welt=welt, at=pt(m[2]), b=num(m[3]), t=num(m[4]), h=None if m[5] == '–' else num(m[5]), zweck=m[6]))
    return out


def punkte(s):
    """„Name 12/34; Name 56/78“ → [{name, at}]; Einträge ohne Namen bekommen name ''."""
    out = []
    for teil in s.split(';'):
        m = re.search(rf'^(.*?)\s*({P})\.?\s*$', teil.strip())
        if m: out.append(dict(name=m[1].strip(), at=pt(m[2])))
    return out


def lies(prompt, detail):
    K = kapitel(prompt)
    d = dict(karte=dict(breite=716.8, hoehe=716.8, einheit='m', ursprung='Nordwestecke, x nach Osten, y nach Süden'))

    # ---- 2 Gesamtanlage
    t = K[2][1]
    d['bereiche'] = [dict(name=m[1], flaeche=zahl(m[2]), umriss=kette(m[3])) for m in re.finditer(rf'^- \*\*(.+?)\*\* \(([\d.]+) m²\), Umriss: ({KETTE})', t, flags=re.M)]
    d['plaetze'] = [dict(name=m[1].strip(), flaeche=zahl(m[2])) for m in re.finditer(r'([^;:*]+?) ([\d.]+) m²(?:;|$)', re.search(r'\*\*Plätze:\*\*(.*)', t)[1])]
    d['wege'] = [dict(name=m[1], breite=num(m[2]), linie=kette(m[3])) for m in re.finditer(rf'^\| (.+?) \| ([\d.]+) \| ({KETTE}) \|$', t, flags=re.M)]

    # ---- 3 bis 7, 10: Bauten je Welt
    WELT = {3: 'eingang', 4: 'maschinen', 5: 'hafen', 6: 'dschungel', 7: 'polar', 10: 'betriebshof'}
    d['bauten'] = [b for nr, w in WELT.items() for b in bauten(K[nr][1], w)]

    # ---- Bahnen und Boote: „Verlauf …: Kette“, benannt nach dem letzten Fettdruck davor
    d['strecken'] = []
    for nr in (4, 5, 6, 7):
        t = K[nr][1]
        for m in re.finditer(rf'Verlauf[^:\n]*:\s*({KETTE})', t):
            fett = re.findall(r'\*\*(.+?)\*\*', t[:m.start()])[-1].rstrip(':')
            d['strecken'].append(dict(name=fett, welt=WELT[nr], linie=kette(m[1])))

    # ---- 5 Wasser
    d['wasser'] = [dict(name=m[1], linie=kette(m[2])) for m in re.finditer(rf'(Hafenbecken|Kanal Ost|Kanal West):\s*({KETTE})', K[5][1])]

    # ---- 7 Innenaufteilung (Halle und Pyramide)
    s = re.search(r'\*\*Innenaufteilung[^*]*\*\*(.*)', K[7][1])[1]
    d['innen'] = [dict(name=m[1].strip(), at=pt(m[2]), b=num(m[3]), t=num(m[4])) for m in re.finditer(rf'([^;]+?) ({P}) \(([\d.]+) × ([\d.]+) m\)', s)]

    # ---- 8 Unterkünfte
    t = K[8][1]
    lage = {p['name']: p['at'] for p in punkte(re.search(r'\*\*Lage:\*\*(.*)', t)[1])}
    d['unterkuenfte'] = []
    art = None
    for z in t.splitlines():
        if z.startswith('**Fünf Signature'): art = 'signature'
        elif z.startswith('**Höhlenkapseln'): art = 'kapsel'
        m = re.match(r'^- (.+?), ([\d.]+) Euro: (.*)$', z)
        if m and art:
            kurz = next((k for k in lage if m[1].startswith(k) or k.startswith(m[1]) or k in m[1]), None)
            d['unterkuenfte'].append(dict(name=m[1], art=art, preis=zahl(m[2]), text=m[3], at=lage.get(kurz)))
    d['unterkunft_lagen'] = lage

    # ---- 9 Servicegänge
    t = K[9][1]
    s = re.search(r'\*\*Verlauf \(Teilstücke\):\*\*(.*)', t)[1]
    d['gaenge'] = [[pt(m[1]), pt(m[2])] for m in re.finditer(rf'({P})–({P})', s)]
    d['gang_zugaenge'] = punkte(re.search(r'\*\*Zugänge:\*\*(.*)', t)[1])
    d['fahrzeuglifte'] = punkte(re.search(r'\*\*Fahrzeuglifte:\*\*(.*)', t)[1])
    d['raeume_unten'] = [dict(name=m[1], at=pt(m[2]), b=num(m[3]), t=num(m[4])) for m in re.finditer(rf'^\| (.+?) \| ({P}) \| ([\d.]+) × ([\d.]+) \|$', t, flags=re.M)]

    # ---- 10 Leitungstrassen
    s = re.search(r'\*\*Leitungstrassen:\*\*(.*)', K[10][1])[1]
    d['leitungen'], name = [], None
    for teil in s.split(';'):
        m = re.match(rf'\s*(.*?):\s*({KETTE})\s*$', teil.strip(), flags=re.S)
        if not m: continue
        kopf = m[1]
        if not kopf.startswith('Fortsetzung'): name = kopf.split(':')[0].strip()
        d['leitungen'].append(dict(name=name, linie=kette(m[2])))

    # ---- 11 Sicherheit, Medizin, Rettung
    t = K[11][1]
    d['sektortore'] = punkte(re.search(r'Kein Gast darf je eingeschlossen sein\.\*\* Lage:(.*)', t)[1])
    d['notausgaenge'] = [p['at'] for p in punkte(re.search(r'Zehn Notausgänge bei (.*?)\. Verbinde', t)[1])]
    d['sammelplaetze'] = punkte(re.search(r'^- (Sammelplatz West.*)$', t, flags=re.M)[1])
    d['serviceeingaenge'] = punkte(re.search(r'^- (Serviceeingang Ost.*)$', t, flags=re.M)[1])
    d['defibrillatoren'] = [p['at'] for p in punkte(re.search(r'18 Defibrillatoren:(.*)', t)[1])]
    d['tourniquets'] = [p['at'] for p in punkte(re.search(r'12 Tourniquet-Spender:(.*)', t)[1])]

    # ---- 12 mobile Stände, 14 Phase 2
    d['staende'] = [p['at'] for p in punkte(re.search(r'\*\*15 mobile Stände\*\*[^:]*:(.*)', K[12][1])[1])]
    m = re.search(rf'Fläche ([\d.]+) m² bei ({KETTE})', K[14][1])
    d['phase2'] = dict(flaeche=zahl(m[1]), umriss=kette(m[2]))

    # ---- Tabellen beider Dokumente als Rohdaten (Fahrdaten, Gastronomie, Shops, Unterkünfte, Personal, Jahr …)
    d['tabellen'] = dict(auftrag=tabellen(prompt), detailbuch=tabellen(detail))
    return d


SOLL = dict(bereiche=5, plaetze=6, wege=27, strecken=8, wasser=3, innen=8, unterkuenfte=11, gang_zugaenge=23, fahrzeuglifte=4, raeume_unten=20,
            sektortore=6, notausgaenge=10, sammelplaetze=4, serviceeingaenge=2, defibrillatoren=18, tourniquets=12, staende=15)

if __name__ == '__main__':
    prompt, detail = (pathlib.Path(a).read_text(encoding='utf-8') for a in sys.argv[1:3])
    d = lies(prompt, detail)
    fehler = [f'{k}: {len(d[k])} statt {n}' for k, n in SOLL.items() if len(d[k]) != n]
    je_welt = {}
    for b in d['bauten']: je_welt[b['welt']] = je_welt.get(b['welt'], 0) + 1
    ziel = pathlib.Path(__file__).with_name('daten.json')
    ziel.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('Bauten je Welt:', je_welt, 'zusammen', len(d['bauten']))
    print('Gangstücke:', len(d['gaenge']), '| Leitungen:', [(l['name'][:28], len(l['linie'])) for l in d['leitungen']])
    print('Strecken:', [(s['name'], len(s['linie']), len(s['linie'][0])) for s in d['strecken']])
    print('Unterkünfte ohne Lage:', [u['name'] for u in d['unterkuenfte'] if not u['at']])
    print('Tabellen:', len(d['tabellen']['auftrag']), 'im Auftrag,', len(d['tabellen']['detailbuch']), 'im Detailbuch')
    print('FEHLER: ' + '; '.join(fehler) if fehler else 'Anzahlen stimmen.')
    sys.exit(1 if fehler else 0)
