// Park-Simulation, Modul gaeste: alles, wo Gäste anstehen oder sich aufhalten (Fahrgeschäfte, Gastronomie, Shops, Toiletten, Hotels).
// Plätze, Abfahrten, Sitzplätze und Zimmer kommen aus PARK (Auftrag und Detailbuch). Was dort fehlt, steht hier als Annahme.
import { PARK } from '../../daten.gen.js';
import { NETZ, WELT } from './netz.js';

// hallenAnteil: Teil der Grundfläche einer Halle, auf dem bei Gewitter Gäste stehen (eine Person je m²); hallenDauer: Minuten, bis sie wieder nach draußen sehen.
// Annahmen G8 an einer Stelle: Quadratmeter je Sitzplatz, je Kunde im Shop und je Person in den Toiletten; Sitzplätze der Hotelbar; Gäste je Minute an einer Theke und an einem Stand; Minuten im Shop, auf der Toilette, im Hotel, in der Lounge, am Infopunkt; Plätze am Infopunkt.
export const ANNAHMEN_ORTE = { sitzflaeche: 2.5, shopflaeche: 3, wcflaeche: 1.5, hotelbar: 40, theke: 3, stand: 1.5, shopDauer: 12, wcDauer: 4, hotelDauer: 60, loungeDauer: 25, infoDauer: 6, infoPlaetze: 30, hallenAnteil: 1 / 3, hallenDauer: 10 }, N = ANNAHMEN_ORTE;
const zeilen = (gruppe, anfang) => PARK.tabellen[gruppe].find(t => t.ueber.startsWith(anfang)).zeilen;
const zahl = s => parseInt(String(s).replace(/\./g, ''), 10) || 0;
const abVon = key => NETZ.tueren[key] ?? NETZ.nah[key];
const notgasse = key => NETZ.notgassen.find(g => g.haus === key)?.ab ?? -1;

// Fahrgeschäfte mit Durchsatz: Name wie in Detailbuch C1, Ort der Karte, Kennung für das Modul bahnen.
// Annahmen G7: Fahrzeit in Minuten mit Ein- und Aussteigen, Reiz für Familie, Paar, Gruppe.
const FAHRTEN = [
  ['Der Sturz der Maschine', 'warte-dive', 'bahn-dive', 3, [0.4, 1.0, 1.3]],
  ['Volldampf', 'warte-mlc', 'bahn-mlc', 3, [0.7, 1.0, 1.2]],
  ['Leuchtturm der Winde', 'leuchtturm', 'leuchtturm', 8, [1.0, 1.0, 0.6]],
  ['Sturmbucht', 'rafting-station', 'sturmbucht', 10, [1.1, 0.9, 1.0]],
  ['Die Schmugglergrotte', 'schmugglergrotte', 'schmugglergrotte', 8, [1.2, 0.9, 0.7]],
  ['Hafenrundfahrt', 'kontorhaus', 'hafenrundfahrt', 12, [1.1, 1.0, 0.5]],
  ['Die Rache der Inka', 'inka-station', 'bahn-inka', 3, [0.4, 1.0, 1.3]],
  ['Familienachterbahn', 'familien-station', 'bahn-familie', 2, [1.4, 0.6, 0.6]],
  ['Pyramide: Grabkammern', 'pyramide', 'grabkammern', 7, [1.1, 1.0, 0.8]],
  ['Pyramide: Wildwasserbahn', 'pyramide', 'wildwasserbahn', 6, [1.0, 1.0, 1.1]],
  ['Der Dschungel-Schweber', 'schweber-station', 'bahn-schweber', 5, [1.1, 1.0, 0.6]],
  ['Flug über die Arktis', 'polarhalle', 'bahn-flug', 3, [0.4, 1.0, 1.3]],
  ['Durch das Eis', 'polarhalle', 'bahn-eis', 2, [0.9, 1.0, 1.1]],
  ['Die Legende des Nordlichts', 'polarhalle', 'legende', 7, [1.2, 0.9, 0.6]],
];
// Ohne Durchsatz (Detailbuch C1), in der Halle: Plätze und Dauer sind Annahmen G7. Mini-Fabrik und Tempelpfad liegen im Freien und zählen als Platz und Weg.
const FREI = [['Die Eiswand', 'polarhalle', 120, 20, [1.2, 0.5, 1.0]], ['Das Forschungslager', 'polarhalle', 80, 15, [1.2, 0.6, 0.4]]];
// Gastronomie: Anfang des Namens in Detailbuch D, Ort, Kennung für das Modul betrieb, Art, offen von bis (Minuten des Tages, aus den Zeiten in D; wo D nichts nennt, Parkzeit).
const GASTRO = [
  ['Kesselhaus', 'kesselhaus', 'kesselhaus', 'tisch', 660, 1320], ['Der Dampfkessel', 'dampfkessel', 'dampfkessel', 'imbiss', 600, 1320],
  ['Schornstein-Lounge', 'schornstein-lounge', 'schornstein', 'cafe', 420, 660, { nurHotelBis: 540 }],
  ['Hafenkneipe', 'hafenkneipe', 'hafenkneipe', 'tisch', 660, 1200], ['Kapitänskajüte', 'kapitaenskajuete', 'kajuete', 'tisch', 1020, 1380],
  ['Markthalle am Kai', 'markthalle', 'markthalle', 'imbiss', 600, 1200], ['Eiskiosk', 'eiskiosk', 'eiskiosk', 'theke', 540, 1200],
  ['Tempelsaal', 'pyramide', 'tempelsaal', 'tisch', 1020, 1200], ['Dschungelcamp', 'dschungelcamp', 'dschungelcamp', 'tisch', 690, 1200, { pause: [870, 1020] }],
  ['Tempelbar', 'pyramide', 'tempelbar', 'bar', 1020, 1200], ['Expeditionscafé', 'expeditionscafe', 'expeditionscafe', 'cafe', 420, 1200],
  ['Forschungsstation', 'forschungsstation', 'forschungsstation', 'tisch', 660, 1380, { nurHotelAb: 1020 }], ['Eisbar', 'polarhalle', 'eisbar', 'bar', 720, 1380],
  ['Polarimbiss', 'polarimbiss', 'polarimbiss', 'imbiss', 600, 1200], ['Arktisches Café', 'arktisches-cafe', 'arktiscafe', 'cafe', 420, 1200],
  ['Hotelbar', 'hafenhotel', 'hotelbar', 'bar', 1020, 1380, { nurHotelBis: 1440 }],
];
// Annahmen G8 je Art: Dauer in Minuten, Anteil am Ausgangswert Gastronomie je Person, Minuten Sättigung.
export const GASTRO_ART = { tisch: [40, 0.7, 240], imbiss: [20, 0.5, 240], cafe: [20, 0.3, 100], bar: [30, 0.4, 60], theke: [0, 0.2, 60], stand: [0, 0.25, 90] };
const SHOPS = [['Mechanikerladen', 'mechanikerladen'], ['Die Schiffskammer', 'schiffskammer'], ['Der Tempelwächter', 'pyramide'], ['Die Arktisstation', 'arktisstation']];

export const ORTE = [];
const dazu = o => { o.i = ORTE.length; o.welt = WELT[o.ab]; o.flucht = o.haus ? notgasse(o.haus) : -1; ORTE.push(o); return o; };
const flaeche = (key, name) => { const innen = PARK.innen.find(r => r.name.includes(name)); return innen ? innen.b * innen.t : PARK.orte[key].flaeche; };

const c1 = zeilen('detailbuch', 'C1');
for (const [name, key, id, dauer, reiz] of FAHRTEN) {
  const z = c1.find(r => r[0] === name);                             // [Attraktion, Plätze je Einheit, Abstand, Gäste pro Stunde, Mindestgröße]
  dazu({ name, typ: 'fahrt', key, id, ab: abVon(key), haus: key === 'polarhalle' ? key : null, plaetze: zahl(z[1]), abstand: zahl(z[2]), proStunde: zahl(z[3]), mind: zahl(z[4]), dauer, reiz, von: 540, bis: 1200 });
}
for (const [name, key, kap, dauer, reiz] of FREI) dazu({ name, typ: 'frei', key, ab: abVon(key), haus: key, kap, dauer, reiz, von: 540, bis: 1200 });
const d = zeilen('detailbuch', 'D.');
for (const [name, key, kueche, art, von, bis, mehr] of GASTRO) {
  const z = d.find(r => r[0].startsWith(name)), sitze = /(\d+)\s*(?:Außen)?[Pp]lätze/.exec(z[3]) || /(\d+)\s*Plätze/.exec(PARK.orte[key].info || '');
  const kap = sitze ? zahl(sitze[1]) : key === 'hafenhotel' ? N.hotelbar : Math.round(flaeche(key, name) / N.sitzflaeche);   // ohne Angabe: Annahme G8
  dazu({ name: z[0], typ: art === 'theke' ? 'theke' : 'gastro', art, kueche, key, ab: abVon(key), haus: PARK.orte[key].art === 'hotel' || key === 'polarhalle' ? key : null, kap, rate: N.theke, dauer: GASTRO_ART[art][0], von, bis, ...mehr });
}
for (const [name, key] of SHOPS) dazu({ name, typ: 'shop', key, ab: abVon(key), haus: null, kap: Math.round(flaeche(key, name.replace(/^(Der|Die) /, '')) / N.shopflaeche), dauer: N.shopDauer, von: 540, bis: 1200 });
for (const [key, o] of Object.entries(PARK.orte)) {
  if (o.art === 'wc') dazu({ name: o.name, typ: 'wc', key, ab: abVon(key), haus: null, kap: Math.round(o.flaeche / N.wcflaeche), dauer: N.wcDauer, von: 0, bis: 1440 });   // 3 m² je Platz, von einer Kohorte geht die Hälfte zugleich
  if (o.art === 'hotel') dazu({ name: o.name, typ: 'hotel', key, ab: abVon(key), haus: key, zimmer: zahl(/(\d+) Zimmer/.exec(o.info)[1]), kap: 9999, dauer: N.hotelDauer, von: 0, bis: 1440 });
  if (key === 'premium-lounge') dazu({ name: o.name, typ: 'lounge', key, ab: abVon(key), haus: null, kap: Math.round(o.flaeche / N.sitzflaeche), dauer: N.loungeDauer, von: 540, bis: 1200 });
  if (key.startsWith('info-')) dazu({ name: o.name, typ: 'info', key, ab: abVon(key), haus: null, kap: N.infoPlaetze, dauer: N.infoDauer, von: 540, bis: 1200 });
}
export const STAND0 = ORTE.length;                                   // die 15 mobilen Stände: Lage im Zustand (versetzbar), offen 12 bis 14 Uhr
NETZ.staende.forEach((ab, n) => dazu({ name: `Mobiler Stand ${n + 1}`, typ: 'stand', art: 'stand', kueche: NETZ.abschnitte[ab].welt === 'maschinen' ? 'kohlenlore' : null, key: null, ab, haus: null, kap: 0, rate: N.stand, dauer: 0, von: 720, bis: 840 }));

// Schutz vor dem Gewitter: Vorräume und Wartehallen der fünf großen Hallen. Betreten nur, solange die Durchsage der Zentrale gilt (Befehl schutz).
for (const key of ['giesshalle', 'turbinenhalle', 'schmugglergrotte', 'pyramide', 'polarhalle']) dazu({ name: 'Schutz: ' + PARK.orte[key].name, typ: 'halle', key, ab: abVon(key), haus: key, kap: Math.round(PARK.orte[key].flaeche * N.hallenAnteil), dauer: N.hallenDauer, von: 0, bis: 1440 });

export const NO = ORTE.length;
export const nachTyp = typ => ORTE.filter(o => o.typ === typ);
export const FAHRT = nachTyp('fahrt'), FREIE = nachTyp('frei'), ESSEN = ORTE.filter(o => o.typ === 'gastro' || o.typ === 'theke' || o.typ === 'stand'), LAEDEN = nachTyp('shop'), WCS = nachTyp('wc'), HOTELS = nachTyp('hotel'), INFOS = nachTyp('info'), HALLEN = nachTyp('halle');
export const LOUNGE = ORTE.find(o => o.typ === 'lounge');
export const SCHLANGE = o => o.typ === 'fahrt' || o.typ === 'theke' || o.typ === 'stand';   // Orte mit Warteschlange nach Durchsatz

// Lage des Moduls bahnen lesen, ohne seinen Aufbau zu kennen: Eintrag je Fahrgeschäft unter Kennung oder Name.
const glatt = s => String(s).toLowerCase().replace(/[^a-zäöüß]/g, '');
const STEHT = /still|stopp|stoer|stör|sperr|evak|ausfall|ausser|außer|geschlossen|wartung|defekt/;
export function bahnWert(lage, o) {
  if (!lage) return null;
  const quelle = lage.fahrgeschaefte || lage.bahnen || lage.anlagen || lage;
  let e = null;
  if (Array.isArray(quelle)) e = quelle.find(x => x && (x.id === o.id || glatt(x.name || '') === glatt(o.name)));
  else if (quelle && typeof quelle === 'object') e = quelle[o.id] || quelle[o.name] || quelle[o.id.replace('bahn-', '')] || Object.values(quelle).find(x => x && typeof x === 'object' && (x.id === o.id || glatt(x.name || '') === glatt(o.name)));
  if (!e || typeof e !== 'object') return null;
  const steht = typeof e.status === 'string' && STEHT.test(e.status.toLowerCase()) || e.proStunde === 0;
  return { proStunde: steht ? 0 : (e.proStunde > 0 ? e.proStunde : o.proStunde), steht, zu: e.status === 'geschlossen' || e.status === 'wartung' };   // zu: mit Absicht, hier fährt heute so bald nichts
}
