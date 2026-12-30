// Stationen, Schichten, Kleidung, Betriebe und Artikel des Parks. Alle Kopfzahlen kommen aus PARK.tabellen (Detailbuch H und D);
// hier stehen nur die Zuordnung zu Orten und die Annahmen, die das Detailbuch offen lässt (docs/park/sim-betrieb.md).
import { PARK } from '../../daten.gen.js';

const F = PARK.karte.feld;
const zeilen = k => PARK.tabellen.detailbuch.find(t => t.ueber.startsWith(k)).zeilen;
const ganz = s => +String(s).replace(/\D/g, '');

// Schichten (Detailbuch H): Minuten des Tages, die Nacht endet am Folgetag um 7:00.
export const SCHICHTEN = [
  { id: 'frueh', name: 'Früh', von: 390, bis: 900 },
  { id: 'haupt', name: 'Haupt', von: 540, bis: 1080 },
  { id: 'spaet', name: 'Spät', von: 780, bis: 1320 },
  { id: 'nacht', name: 'Nacht', von: 1320, bis: 1860 },
];
export const SCHICHT_NR = { frueh: 0, haupt: 1, spaet: 2, nacht: 3 };
// Nachts bleiben 60 Personen (Detailbuch H, dritter Punkt unter der Tabelle; steht nicht in PARK.tabellen).
export const NACHT = { 'Standardsicherheit': 20, 'Bereitschaftsteam': 10, 'Sicherheitszentrale': 5, 'Reinigung': 20, 'Technik': 1, 'Hotels': 4 };
// Pause: eine halbe Stunde je Schicht, Beginn in Minuten nach Schichtbeginn und Zahl der Halbstunden-Plätze (eigene Annahme).
// Früh pausiert ab 14 Uhr in der Überlappung mit der Spätschicht, niemand in der Mittagsspitze von 12 bis 14 Uhr.
export const PAUSE = [{ ab: 450, plaetze: 2 }, { ab: 300, plaetze: 6 }, { ab: 180, plaetze: 6 }, { ab: 180, plaetze: 6 }];
export const PAUSE_MIN = 30;
export const TOR_AUF = 540, TOR_ZU = 1200;   // Öffnung 9 bis 20 Uhr (Auftrag Kapitel 13, Sommerzeiten nach Annahme P1): die Vorgabe. Was der Parkleiter gesetzt hat, steht in z.oeffnung (aus leitung)

// Detailbuch H als Nachschlagetabelle: Bereich → { text, zahl }.
export const H = Object.fromEntries(zeilen('H.').map(([b, a, n]) => [b.replace(/\*/g, ''), { text: a, zahl: ganz(n) }]));
// Nachschlagen mit einem Schlüssel von außen: nur eigene Einträge, nichts Geerbtes.
export const hole = (tafel, k) => typeof k === 'string' && Object.hasOwn(tafel, k) ? tafel[k] : null;
// Zahl mit Einzahl oder Mehrzahl.
export const mz = (n, ein, mehr) => `${n} ${n === 1 ? ein : mehr}`;
const aus = (bereich, re) => { const m = re.exec(H[bereich].text); if (!m) throw new Error(`Detailbuch H, ${bereich}: ${re} steht nicht in „${H[bereich].text}“`); return +m[1]; };

// Verteilt eine Summe nach Gewichten auf ganze Köpfe (größter Rest zuerst).
export function teile(summe, gewichte) {
  const g = gewichte.reduce((a, b) => a + b, 0), roh = gewichte.map(w => summe * w / g), erg = roh.map(Math.floor);
  roh.map((r, i) => [r - erg[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, summe - erg.reduce((a, b) => a + b, 0)).forEach(([, i]) => erg[i]++);
  return erg;
}

const eins = v => Math.round(v * 10) / 10;
const mitte = r => [eins((r[0] + r[2] + 1) / 2 * F), eins((r[1] + r[3] + 1) / 2 * F)];
const schwer = u => [eins(u.reduce((s, p) => s + p[0], 0) / u.length), eins(u.reduce((s, p) => s + p[1], 0) / u.length)];
export function innerhalb(p, u) {
  let drin = false;
  for (let i = 0, j = u.length - 1; i < u.length; j = i++) if ((u[i][1] > p[1]) !== (u[j][1] > p[1]) && p[0] < (u[j][0] - u[i][0]) * (p[1] - u[i][1]) / (u[j][1] - u[i][1]) + u[i][0]) drin = !drin;
  return drin;
}
export const weltBei = p => Object.keys(PARK.orte).find(k => PARK.orte[k].art === 'zone' && innerhalb(p, PARK.orte[k].umriss)) || 'eingang';
export const RAUM = k => { const r = PARK.gaenge.raeume.find(x => x.name.startsWith(k)); if (!r) throw new Error('Raum unten fehlt: ' + k); return { name: r.name, at: schwer(r.umriss) }; };

// Ort einer Station: { o: Schlüssel in PARK.orte, i: Name in PARK.innen } oben, { r: Raum unten } im Gang, oder [x, y] in Metern.
function ortVon(ref) {
  if (Array.isArray(ref)) return { at: ref.map(eins) };
  if (ref.r) { const r = RAUM(ref.r); return { at: r.at, raum: r.name }; }
  const o = PARK.orte[ref.o], i = ref.i && PARK.innen.find(x => x.name.includes(ref.i));
  if (!o || (ref.i && !i)) throw new Error('Ort fehlt in PARK: ' + JSON.stringify(ref));
  const bau = PARK.bauten.find(b => b.name === o.name);   // Mitte aus den Tabellen des Auftrags; das Rechteck der Karte umschließt schräge Bauten nur
  return { at: (ref.at || (i ? i.at : bau ? bau.at : mitte(o.rect))).map(eins), ort: ref.o, ...(o.tuer ? { tuer: o.tuer } : {}) };
}

// Muster der Schichten je Station: [Früh, Haupt, Spät, Nacht] aus der Kopfzahl p zur Mittagsspitze (eigene Annahme; Früh + Haupt = p).
const WECHSEL = p => [p, 0, p, 0];                                            // Früh und Spät lösen sich ab
const RUND = p => [p, 0, p, p];                                               // rund um die Uhr
const TAG = p => [0, p, 0, 0];
const MORGEN = p => [p, 0, 0, 0];
const MISCH = p => [Math.ceil(p / 2), Math.floor(p / 2), Math.ceil(p / 2), 0];
const ABEND = p => [0, p, 2 * p, 0];                                          // mittags Vorbereitung, abends volle Mannschaft
const TOR = k => p => [Math.ceil(p / 2), Math.floor(p / 2), k, 0];            // vor der Öffnung am Platz: Die Frühschicht öffnet, Haupt verstärkt, k Köpfe bis zum Abend

export const KLEIDUNG = {   // Detailbuch G3; „arbeit“ und „buero“ sind eigene Annahmen für Bereiche ohne Angabe
  maschinen: 'Weste, Schiebermütze, Lederschürze', hafen: 'Streifenhemd, Wollmütze, Tuch', dschungel: 'Leinen, Forscherhut', polar: 'Strickpullover, Expeditionsjacke',
  dienst: 'Dienstkleidung Sicherheit', medizin: 'Dienstkleidung Medizin', zivil: 'Zivil', arbeit: 'Arbeitskleidung', buero: 'Bürokleidung',
};
const KLEID = { 'Standardsicherheit': 'dienst', 'Sicherheitszentrale': 'dienst', 'Bereitschaftsteam': 'zivil', 'Präventionsteam in Zivil': 'zivil', 'Sanitäter': 'medizin',
  'Notfall- und Evakuierungsteam': 'medizin', 'Technik': 'arbeit', 'Kantine, Lager, Wäscherei': 'arbeit', 'Leitung und Verwaltung': 'buero' };
// Kleidung einer Person: Bereitschaft trägt nur tagsüber Zivil (Auftrag Kapitel 11), der Eingang gehört zur Industriestadt.
export const kleidVon = (s, schicht) => s.bereich === 'Bereitschaftsteam' && schicht === 3 ? 'dienst' : KLEID[s.bereich] || (KLEIDUNG[s.welt] ? s.welt : s.welt === 'eingang' ? 'maschinen' : 'arbeit');
export const AUS_DER_AUSGABE = k => k !== 'zivil' && k !== 'buero';   // diese Kleidung kommt aus der Kostümausgabe und geht in die Wäscherei

export const STATIONEN = [];
const dazu = (id, name, bereich, welt, ref, muster, p, mehr) => STATIONEN.push({ id, name, bereich, welt, ...ortVon(ref), soll: muster(p), plaetze: p, ...mehr });
const WELTEN = ['maschinen', 'hafen', 'dschungel', 'polar'];
const GROSS = { maschinen: 'Maschinen', hafen: 'Hafen', dschungel: 'Dschungel', polar: 'Polar' };
const PLATZ = { maschinen: 'kesselplatz', hafen: 'hansaplatz', dschungel: 'tempelplatz', polar: 'dorfplatz' }, INFO = { maschinen: 'info-ma', hafen: 'info-ha', dschungel: 'info-ds', polar: 'info-po' };

// --- Fahrgeschäfte -------------------------------------------------------------------------------------------------
const FG = 'Fahrgeschäfte', mitDurchsatz = new Set(zeilen('C1.').map(z => z[0])), start = id => PARK.bahnen.find(b => b.id === id).linie[0].slice(0, 2);
for (const [wort, liste] of [
  ['Achterbahnen', [['dive', 'Der Sturz der Maschine', 'maschinen', { o: 'giesshalle' }], ['volldampf', 'Volldampf', 'maschinen', { o: 'turbinenhalle' }], ['inka', 'Die Rache der Inka', 'dschungel', { o: 'inka-station' }],
    ['familie', 'Familienachterbahn', 'dschungel', { o: 'familien-station' }], ['arktis', 'Flug über die Arktis', 'polar', { o: 'polarhalle', at: start('bahn-flug') }], ['eis', 'Durch das Eis', 'polar', { o: 'polarhalle', at: start('bahn-eis') }]]],
  ['Wasserbahnen', [['sturmbucht', 'Sturmbucht', 'hafen', { o: 'rafting-station' }], ['wildwasser', 'Pyramide: Wildwasserbahn', 'dschungel', { o: 'pyramide' }]]],
  ['Dark Rides', [['schmuggler', 'Die Schmugglergrotte', 'hafen', { o: 'schmugglergrotte' }], ['grabkammern', 'Pyramide: Grabkammern', 'dschungel', { o: 'pyramide', i: 'Grabkammern' }], ['nordlicht', 'Die Legende des Nordlichts', 'polar', { o: 'polarhalle', i: 'Legende des Nordlichts' }]]],
  ['Schweber', [['leuchtturm', 'Leuchtturm der Winde', 'hafen', { o: 'leuchtturm' }], ['rundfahrt', 'Hafenrundfahrt', 'hafen', { o: 'kontorhaus' }], ['schweber', 'Der Dschungel-Schweber', 'dschungel', { o: 'schweber-station' }]]],
  ['Tempelpfad', [['minifabrik', 'Mini-Fabrik', 'maschinen', { o: 'mini-fabrik' }], ['eiswand', 'Die Eiswand', 'polar', { o: 'polarhalle', i: 'Eiswand' }], ['tempelpfad', 'Der vergessene Tempel', 'dschungel', { o: 'tempelpfad' }]]],
]) {
  const je = aus(FG, new RegExp(wort + ' × (\\d+)')), anzahl = new RegExp('(\\d+) ' + wort).exec(H[FG].text);
  if (anzahl && +anzahl[1] !== liste.length) throw new Error(`Detailbuch H nennt ${anzahl[1]} ${wort}, zugeordnet sind ${liste.length}`);
  for (const [id, name, welt, ref] of liste) dazu(id, name, FG, welt, ref, WECHSEL, je, { bahn: mitDurchsatz.has(name) });
}
dazu('forschungslager', 'Das Forschungslager', FG, 'polar', { o: 'polarhalle', i: 'Forschungslager' }, WECHSEL, aus(FG, /Forschungslager (\d+)/));
dazu('springer-fahrt', 'Springer Fahrgeschäfte', FG, 'betrieb', { r: 'Umkleiden' }, MISCH, aus(FG, /(\d+) Springer/), { springer: true });

// --- Gastronomie: die 17 Betriebe aus Detailbuch D -------------------------------------------------------------------
const GA = 'Restaurants, Bars, Cafés';
// Betrieb → [Kennung, Ort, Gewicht]: Das Gewicht teilt die Köpfe der Welt auf ihre Betriebe und den Umsatz auf die Betriebe (eigene Annahme).
// Letzte Zahlen je Betrieb: Gewicht für die Köpfe und, wo es abweicht, für die Ware. Das zweite folgt den Bestellungen aus gaeste (Verbund, docs/park/sim-bund.md):
// Kesselhaus, Tempelsaal und Eisbar waren sonst jeden Abend leer, Schornstein-Lounge, Dschungelcamp und Forschungsstation blieben auf ihrer Ware sitzen.
const ZUORDNUNG = {
  'Kesselhaus': ['kesselhaus', { o: 'kesselhaus' }, 11, 13], 'Der Dampfkessel': ['dampfkessel', { o: 'dampfkessel' }, 7], 'Schornstein-Lounge': ['schornstein', { o: 'schornstein-lounge' }, 4, 2],
  'Die Kohlen-Lore': ['kohlenlore', { o: 'kesselplatz' }, 2], 'Hafenkneipe': ['hafenkneipe', { o: 'hafenkneipe' }, 10], 'Kapitänskajüte': ['kajuete', { o: 'kapitaenskajuete' }, 4, 6],
  'Markthalle am Kai': ['markthalle', { o: 'markthalle' }, 13], 'Eiskiosk am Leuchtturm': ['eiskiosk', { o: 'eiskiosk' }, 5], 'Tempelsaal': ['tempelsaal', { o: 'pyramide', i: 'Tempelsaal' }, 5, 8],
  'Dschungelcamp': ['dschungelcamp', { o: 'dschungelcamp' }, 14, 11], 'Tempelbar': ['tempelbar', { o: 'pyramide', i: 'Tempelbar' }, 2], 'Expeditionscafé': ['expeditionscafe', { o: 'expeditionscafe' }, 9],
  'Forschungsstation': ['forschungsstation', { o: 'forschungsstation' }, 10, 8], 'Eisbar': ['eisbar', { o: 'polarhalle', i: 'Eisbar' }, 3, 7], 'Polarimbiss und Forscherlunch': ['polarimbiss', { o: 'polarimbiss' }, 6, 4],
  'Arktisches Café': ['arktiscafe', { o: 'arktisches-cafe' }, 4], 'Hotelbar im Hafenhotel': ['hotelbar', { o: 'hafenhotel' }, 6],
};
// Letzte Bestellung je Welt (Minuten): Maschinen 2 Stunden nach Parkschluss (Auftrag), Hafen und Polar bis zum Ende der Spätschicht für Hotelgäste, Dschungel mit dem Park.
const SCHLUSS = { maschinen: TOR_ZU + 120, hafen: 1320, polar: 1320, dschungel: TOR_ZU };
// Öffnungszeiten aus der Spalte „Zeiten und Besonderheit“; was dort nur „abends“ oder nichts steht, füllen die Regeln hier (eigene Annahme).
function zeitenVon(text, welt, name) {
  let m;
  if ((m = /(\d+) bis (\d+) Uhr/.exec(text))) return [[m[1] * 60, m[2] * 60]];
  if (/mobile/.test(text)) return [[720, 840]];                                       // Auftrag Kapitel 12: 12 bis 14 Uhr
  if (/mittags und abends/.test(text)) return [[690, 870], [1020, SCHLUSS[welt]]];
  if (/abends(?! nur)/.test(text)) return [[1020, SCHLUSS[welt]]];
  if ((m = /ab (\d+) Uhr/.exec(text))) return [[m[1] * 60, TOR_ZU]];
  if ((m = /bis (\d+) Stunden nach Parkschluss/.exec(text))) return [[660, TOR_ZU + m[1] * 60]];
  return [[TOR_AUF, /bar|kneipe/i.test(name) || /abends nur/.test(text) ? SCHLUSS[welt] : TOR_ZU]];
}
const KEINE_WARE = /^(Barbereich|Grillstation)$/;   // Raumangaben in der Spalte „Angebot“: Orte im Betrieb, kein Artikel mit Bestand
const kennung = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const BETRIEBE = zeilen('D.').map(([name, weltName, angebot, text]) => {
  const z = ZUORDNUNG[name];
  if (!z) throw new Error('Betrieb aus Detailbuch D ohne Zuordnung: ' + name);
  const welt = kennung(weltName), karte = (angebot.includes(',') ? angebot.split(', ') : angebot.split(' und ')).map(a => a.replace(/^dazu /, '')).filter(a => !KEINE_WARE.test(a));
  return { id: z[0], name, welt, karte, text, zeiten: zeitenVon(text, welt, name), ref: z[1], gewicht: z[2], ware: z[3] ?? z[2], edel: /Einladung|Dresscode/.test(text), zusatz: z[0] === 'dampfkessel' };   // Zusatzbestand: Detailbuch D, letzter Punkt unter der Tabelle
});
for (const w of WELTEN) {
  const b = BETRIEBE.filter(x => x.welt === w && x.id !== 'hotelbar'), koepfe = teile(aus(GA, new RegExp(GROSS[w] + ' (\\d+)')), b.map(x => x.gewicht));
  b.forEach((x, i) => dazu(x.id, x.name, GA, w, x.ref, x.zeiten.every(t => t[1] <= 720) ? MORGEN : x.zeiten[0][0] >= 1020 ? ABEND : MISCH, koepfe[i], { betrieb: x.id }));
}
{ const x = BETRIEBE.find(b => b.id === 'hotelbar'); dazu(x.id, x.name, GA, 'hafen', x.ref, MISCH, aus(GA, /Hotelbar (\d+)/), { betrieb: x.id }); }

// --- Mobile Stände, Shops ---------------------------------------------------------------------------------------------
{ const MS = 'Mobile Stände', n = aus(MS, /(\d+) ×/), je = aus(MS, /× (\d+)/);
  if (n !== PARK.staende.length) throw new Error(`Detailbuch H nennt ${n} mobile Stände, PARK.staende hat ${PARK.staende.length}`);
  PARK.staende.forEach((p, i) => { const w = weltBei(p); dazu('stand-' + (i + 1), (w === 'maschinen' ? 'Die Kohlen-Lore, Wagen ' : 'Mobiler Stand ') + (i + 1), MS, w, p, TAG, je, { stand: true }); }); }
{ const SH = 'Shops', je = aus(SH, /× (\d+)/), liste = [['mechanikerladen', 'Mechanikerladen', 'maschinen', { o: 'mechanikerladen' }], ['schiffskammer', 'Die Schiffskammer', 'hafen', { o: 'schiffskammer' }],
    ['tempelwaechter', 'Der Tempelwächter', 'dschungel', { o: 'pyramide', i: 'Tempelwächter' }], ['arktisstation', 'Die Arktisstation', 'polar', { o: 'arktisstation' }]];
  if (aus(SH, /(\d+) ×/) !== liste.length) throw new Error('Detailbuch H: Zahl der Shops passt nicht');
  for (const [id, name, welt, ref] of liste) dazu(id, name, SH, welt, ref, TOR(2), je);
  dazu('springer-shop', 'Springer Shops', SH, 'betrieb', { r: 'Umkleiden' }, TAG, aus(SH, /(\d+) Springer/), { springer: true }); }

// --- Sicherheit, Prävention, Zentrale, Bereitschaft, Reinigung, Medizin --------------------------------------------------
{ const SI = 'Standardsicherheit';
  dazu('sich-eingang', 'Sicherheit Eingang', SI, 'eingang', { o: 'tor' }, RUND, aus(SI, /(\d+) Eingang/));
  for (const w of WELTEN) dazu('sich-' + w, 'Sicherheit ' + GROSS[w], SI, w, { o: PLATZ[w] }, RUND, aus(SI, new RegExp('(\\d+) ' + GROSS[w])));
  dazu('sich-zaun', 'Sicherheit Zaun, mobil', SI, 'betrieb', PARK.sicherheit.serviceeingaenge[0].at, RUND, aus(SI, /(\d+) Zaun/)); }
for (const w of WELTEN) dazu('praev-' + w, 'Prävention ' + GROSS[w], 'Präventionsteam in Zivil', w, { o: INFO[w] }, WECHSEL, aus('Präventionsteam in Zivil', /(\d+) je Welt/));
dazu('zentrale', 'Sicherheitszentrale', 'Sicherheitszentrale', 'betrieb', { r: 'Sicherheitszentrale' }, RUND, H['Sicherheitszentrale'].zahl);
H['Bereitschaftsteam'].text.match(/\d+/g).forEach((n, i) => dazu('bereit-' + (i + 1), 'Bereitschaftsraum ' + (i + 1), 'Bereitschaftsteam', 'betrieb', { r: 'Bereitschaftsraum ' + (i + 1) }, RUND, +n));
for (const w of WELTEN) dazu('rein-' + w, 'Reinigung ' + GROSS[w], 'Reinigung', w, { o: PLATZ[w] }, RUND, aus('Reinigung', /(\d+) je Welt/));
dazu('rein-plaetze', 'Reinigung Plätze und Eingang', 'Reinigung', 'eingang', { o: 'tor' }, RUND, aus('Reinigung', /(\d+) Plätze/));
dazu('notfall', 'Notfall- und Evakuierungsteam', 'Notfall- und Evakuierungsteam', 'betrieb', { o: 'sanitaet' }, WECHSEL, H['Notfall- und Evakuierungsteam'].zahl);
for (const n of [1, 2]) dazu('sani-' + n, 'Sanitäter Station ' + n, 'Sanitäter', n === 1 ? 'eingang' : 'dschungel', { o: 'medizin-' + n }, WECHSEL, aus('Sanitäter', /je Station (\d+)/));

// --- Eingang, Technik, Hotels, Leitung, Kantine -------------------------------------------------------------------------
{ const EI = 'Eingang und Information', info = aus(EI, /(\d+) an vier Infopunkten/) / 4;
  dazu('einlass', 'Einlass am Stahltor', EI, 'eingang', { o: 'tor' }, TOR(4), aus(EI, /(\d+) Einlass/));
  for (const w of WELTEN) dazu('info-' + w, 'Information ' + GROSS[w], EI, w, { o: INFO[w] }, TOR(info), info); }
{ const t = teile(H['Technik'].zahl, [6, 3, 4, 2]);   // Bahnen, Wasser, Gebäude und Energie, IT und Steuerung (Auftrag Kapitel 10); Gewichte eigene Annahme
  dazu('tech-bahnen', 'Technik Bahnen', 'Technik', 'betrieb', { r: 'Achterbahnwerkstatt' }, MISCH, t[0]);
  dazu('tech-wasser', 'Technik Wasser', 'Technik', 'betrieb', { r: 'Wasseraufbereitung' }, MISCH, t[1]);
  dazu('tech-gebaeude', 'Technik Gebäude und Energie', 'Technik', 'betrieb', { o: 'werkstatt' }, MISCH, t[2]);
  dazu('tech-it', 'Technik IT und Steuerung', 'Technik', 'betrieb', { r: 'Serverraum' }, MISCH, t[3]); }
{ const zimmer = ['hafenhotel', 'polarhotel'].map(k => +/(\d+) Zimmer/.exec(PARK.orte[k].info)[1]), tags = teile(H['Hotels'].zahl, zimmer), nachts = teile(NACHT['Hotels'], zimmer);
  dazu('hotel-hafen', 'Hafenhotel', 'Hotels', 'hafen', { o: 'hafenhotel' }, MISCH, tags[0]);
  dazu('hotel-polar', 'Hotel Polarforschungsstation', 'Hotels', 'polar', { o: 'polarhotel' }, MISCH, tags[1]);
  STATIONEN.at(-2).soll[3] = nachts[0]; STATIONEN.at(-1).soll[3] = nachts[1]; }
{ const LV = 'Leitung und Verwaltung';
  dazu('direktion', 'Direktion', LV, 'betrieb', { o: 'zentrale' }, TAG, aus(LV, /(\d+) Direktion/));
  dazu('bereichsleitung', 'Bereichsleitungen', LV, 'betrieb', { o: 'zentrale' }, MISCH, aus(LV, /(\d+) Bereichsleitungen/));   // der Betriebsleiter vom Dienst kommt aus dieser Station
  dazu('verwaltung', 'Verwaltung', LV, 'betrieb', { o: 'zentrale' }, TAG, aus(LV, /(\d+) Verwaltung/)); }
{ const t = teile(H['Kantine, Lager, Wäscherei'].zahl, [5, 4, 3]);   // Gewichte eigene Annahme
  dazu('kantine', 'Mitarbeiterkantine', 'Kantine, Lager, Wäscherei', 'betrieb', { o: 'kantine' }, MISCH, t[0]);
  dazu('lager', 'Zentrallager', 'Kantine, Lager, Wäscherei', 'betrieb', { r: 'Zentrallager' }, MISCH, t[1]);
  dazu('waescherei', 'Wäscherei und Kostümfundus', 'Kantine, Lager, Wäscherei', 'betrieb', { o: 'energie' }, MISCH, t[2]); }
dazu('rampe', 'Rampe zum Zentrallager', 'Kantine, Lager, Wäscherei', 'betrieb', { o: 'lager' }, () => [0, 0, 0, 0], 0);   // keine eigenen Köpfe: Zwei Personen kommen für die Anlieferung aus Lager oder Reinigung (ware.js)
STATIONEN.find(s => s.id === 'tech-gebaeude').soll[3] = NACHT['Technik'];   // einer nachts in Bereitschaft (Auftrag Kapitel 10)

export const NR = Object.fromEntries(STATIONEN.map((s, i) => [s.id, i]));
export const BEREICHE = Object.keys(H).filter(b => b !== 'Zusammen');
export const KOEPFE = STATIONEN.reduce((n, s) => n + s.soll[0] + s.soll[1] + s.soll[2] + s.soll[3], 0);

// Abgleich der Stationen mit dem Detailbuch: je Bereich die Köpfe zur Mittagsspitze (Früh + Haupt), zusammen 395, nachts 60. Leer = stimmt.
export function tabellenFehler() {
  const f = [], mittag = b => STATIONEN.filter(s => s.bereich === b).reduce((n, s) => n + s.plaetze, 0), nacht = b => STATIONEN.filter(s => s.bereich === b).reduce((n, s) => n + s.soll[3], 0);
  for (const b of BEREICHE) {
    if (mittag(b) !== H[b].zahl) f.push(`${b}: ${mittag(b)} Köpfe zur Mittagsspitze statt ${H[b].zahl}`);
    if (nacht(b) !== (NACHT[b] || 0)) f.push(`${b}: ${nacht(b)} Köpfe nachts statt ${NACHT[b] || 0}`);
  }
  for (const s of STATIONEN) if (s.soll[0] + s.soll[1] !== s.plaetze) f.push(`${s.name}: Früh und Haupt ergeben ${s.soll[0] + s.soll[1]} statt ${s.plaetze}`);
  const alle = STATIONEN.reduce((n, s) => n + s.plaetze, 0);
  if (alle !== H['Zusammen'].zahl) f.push(`Zusammen ${alle} statt ${H['Zusammen'].zahl}`);
  return f;
}

// --- Artikel: die Karte jedes Betriebs, dazu Kantinenessen und Reinigungsmittel ---------------------------------------------
export const GAESTE_VORGABE = 10000, EURO_GASTRO = 24;   // Auftrag Kapitel 2 und Detailbuch J (Ausgaben pro Gast), gilt, wenn das Modul gaeste fehlt
export const LAGERTAGE = { kuehl: 2, getraenke: 7, trocken: 14, reinigung: 28, tk: 7 };   // Auftrag Kapitel 9; Tiefkühl steht dort nicht (eigene Annahme: wie Getränke)
export const LAGERNAME = { kuehl: 'Kühl', tk: 'Tiefkühl', trocken: 'Trocken', getraenke: 'Getränke', reinigung: 'Reinigungsmittel' };
export const RESERVE = 0.1, ZUSATZ = 0.25;               // Reserve je Betriebstag und Zusatzbestand des Dampfkessels (eigene Annahme)
const BEREICH = [['getraenke', /Getränk|Bier|Cocktail|Kaffee|Schokolade|Spirituos/i], ['tk', /^Eis$/], ['trocken', /Süßes|Gebäck|Kuchen|Waffeln|Snacks|Datteln|Ahornglasur/]];
const PREIS = { getraenke: 6, tk: 4, trocken: 5, kuehl: 13 }, EDEL = 2.5;   // Euro je Portion (eigene Annahme, rechnet Umsatz in Portionen um)
// Hunger über den Tag: Gewicht je Minute (eigene Annahme), verteilt den Tagesumsatz eines Betriebs auf seine offenen Minuten.
export const hunger = m => m < TOR_AUF ? 0.3 : m < 690 ? 1 : m < 870 ? 3 : m < 1080 ? 1 : m < TOR_ZU ? 2 : 0.5;
export const offenNachPlan = (b, m) => b.zeiten.some(([von, bis]) => m >= von && m < bis);

// Leistung der Küchen (eigene Annahme): Die volle Mannschaft nach Schichtplan schafft in jeder Minute das Anderthalbfache des Plans, so weit wie die Gästezahl
// den Verbrauch höchstens hebt. Daraus folgt je Betrieb eine feste Zahl Portionen je Kopf und Minute; fehlen Köpfe, verkauft er weniger.
export const GAESTE_MAX = 1.5;
const imDienst = (s, m) => s.soll.reduce((n, k, x) => n + (m >= SCHICHTEN[x].von + 15 && m < SCHICHTEN[x].bis ? k : 0), 0);

export const ARTIKEL = [];
{ const summe = BETRIEBE.reduce((n, b) => n + b.ware, 0);
  for (const b of BETRIEBE) {
    b.station = NR[b.id]; b.artikel = [];
    b.anteil = b.ware / summe;                                                        // Anteil am Gastronomie-Umsatz des Tages
    b.hunger = 0; for (let m = 0; m < 1440; m++) if (offenNachPlan(b, m)) b.hunger += hunger(m);
    for (const name of b.karte) {
      const kat = (BEREICH.find(([, re]) => re.test(name)) || ['kuehl'])[0], preis = PREIS[kat] * (b.edel ? EDEL : 1);
      const plan = GAESTE_VORGABE * EURO_GASTRO * b.anteil / b.karte.length / preis, ziel = plan * (1 + RESERVE) * (b.zusatz ? 1 + ZUSATZ : 1);
      b.artikel.push(ARTIKEL.length);
      ARTIKEL.push({ id: b.id + ':' + kennung(name), name, betrieb: b.id, welt: b.welt, kat, preis, plan, ziel, hoechst: ziel * LAGERTAGE[kat], melde: ziel * LAGERTAGE[kat] / 2 });
    }
  }
  for (const b of BETRIEBE) {
    b.plan = b.artikel.reduce((n, i) => n + ARTIKEL[i].plan, 0); b.jeKopf = 0;        // Portionen am Tag, Portionen je Kopf und Minute
    for (let m = 0; m < 1440; m++) { const k = imDienst(STATIONEN[b.station], m); if (k && offenNachPlan(b, m)) b.jeKopf = Math.max(b.jeKopf, GAESTE_MAX * b.plan * hunger(m) / b.hunger / k); }
  }
  const fest = (id, name, kat, plan) => ARTIKEL.push({ id, name, betrieb: null, welt: 'betrieb', kat, preis: 0, plan, ziel: plan * (1 + RESERVE), hoechst: plan * (1 + RESERVE) * LAGERTAGE[kat], melde: plan * (1 + RESERVE) * LAGERTAGE[kat] / 2, direkt: true });
  fest('kantine:essen', 'Kantinenessen', 'kuehl', KOEPFE);          // ein Essen je Kopf und Schicht, kostenlos (Auftrag Kapitel 10)
  fest('reinigung:mittel', 'Reinigungsmittel', 'reinigung', 60);    // Einheiten je Tag (eigene Annahme: 0,05 je Toilettenreinigung, Rest Wege und Nacht)
}
export const ARTIKEL_NR = Object.fromEntries(ARTIKEL.map((a, i) => [a.id, i]));
const zone = name => Object.keys(PARK.orte).find(k => PARK.orte[k].art === 'zone' && PARK.orte[k].bereich === name);
export const TOILETTEN = Object.entries(PARK.orte).filter(([, o]) => o.art === 'wc').map(([id, o]) => ({ id, name: o.name, welt: zone(o.bereich), at: mitte(o.rect) }));
export const WELTEN_ALLE = WELTEN, WELT_KURZ = GROSS;   // Namen wie bei den Teillagern des Auftrags: Maschinen, Hafen, Dschungel, Polar
