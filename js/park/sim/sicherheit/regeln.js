// Park-Simulation, Modul sicherheit: feste Regeln. Zahlen aus Auftrag und Detailbuch stehen mit Fundstelle da,
// Zahlen aus PARK werden dort gelesen, alles Übrige ist Annahme (docs/park/sim-sicherheit.md).
import { feldMeter, sektorVon, mitte, ortAn } from './geo.js';

export const STUFEN = ['gruen', 'gelb', 'rot'];
export const STUFE_TEXT = {
  gruen: 'Grün: Normalbetrieb',
  gelb: 'Gelb: erhöhte Aufmerksamkeit, doppelte Besetzung, Polizei informiert',
  rot: 'Rot: Notfall, Polizei alarmiert, Bahnen gestoppt, Evakuierung startet',
};
export const POLIZEI = { gruen: 'keine', gelb: 'informiert', rot: 'alarmiert' };

export const TOR_ZU_SEK = 8;                 // Auftrag 11: Sektortore schließen in 8 Sekunden
export const EVAK_MIN = { 'Der Sturz der Maschine': 8, 'Flug über die Arktis': 12 };   // Auftrag 11: Zeitziele
export const EVAK_SONST_MIN = 6;             // Auftrag 11: alle anderen
export const GEWITTER_KM = 20;               // Auftrag 11, Detailbuch I
export const GEWITTER_RUHE_MIN = 30;         // Detailbuch I [V]: Freigabe nach 30 Minuten ohne Blitz
export const GENERATOR_SEK = 15;             // Detailbuch I [V]
export const ROHR_REPARATUR_MIN = 90;        // Detailbuch I
export const HALLE_GRAD = 13;                // Auftrag 7, Detailbuch I
export const DICHTE_GELB = 2, DICHTE_ROT = 4;   // Auftrag 16
export const RAEUMUNG_ZIEL_MIN = 25;         // Detailbuch I
export const RAEUMUNG_HOECHSTENS_MIN = 90;   // Annahme: länger wartet die Zentrale nicht auf die Zählung aus gaeste, dann geht das Team die Welten ab
export const SANI_ZIEL_SEK = 180, BEREIT_ZIEL_SEK = 60;   // Auftrag 11
export const BESUCHER_TAG = 8500;            // Detailbuch J: Hauptsaison
export const OEFFNUNG = { auf: 540, zu: 1200, maschinenZu: 1320, hotelZu: 1380 };   // sim.md: 9 bis 20 Uhr, 22 Uhr, 23 Uhr. auf und zu sind die Vorgabe: Hat der Parkleiter andere Zeiten gesetzt (leitung), gilt z.oeffnung
export const DIENST = { von: 390, bis: 1320 };   // Auftrag 13, Detailbuch H: Tagdienst von 6:30 (Früh) bis 22:00 Uhr (Spät). Nachts bleiben Sicherheit, Bereitschaft und Zentrale
export const FRUEHSTUECK = 420;              // Auftrag 13: 7:00 Uhr öffnen die Cafés, die Hotelgäste gehen durch die Tore zwischen den Welten
export const RUNDGANG = 510;                 // Auftrag 13: 8:30 Uhr geht der Betriebsleiter den Park ab, eine halbe Stunde vor der Öffnung
export const NOTFALL_HOEHER = 4;             // Auftrag 11: vier im Evakuierungsteam sind höher qualifiziert
export const ZAUN_M = 2.8;                   // Auftrag 11

// Annahmen des Moduls, je an einer Stelle zu ändern.
export const FRIST_FAKTOR = 1;               // streckt alle Fristen des Parkleiters
export const REAKTION_MIN = 1;               // Casual: so lange braucht die Zentrale für eine Entscheidung
export const STUFEN_BIS_NOTLOESUNG = 3;      // nach der dritten Frist entscheidet die Schichtleitung der Zentrale selbst
export const PLAN = {
  von: 560, bis: 1140,                       // Störfälle beginnen zwischen 9:20 und 19:00 Uhr
  hoechstens: 4,                             // je Parktag
  abstandMin: 40,                            // zwischen zwei Anfängen
  gewitterTageJe28: 4,
  // erwartete Fälle je Tag bei mittlerem Verschleiß; technik: wächst mit dem Verschleiß aus bahnen oder netze
  rate: { kind: 0.6, gasse: 0.4, medizin: 0.35, bahn: 0.3, rohrbruch: 0.05, kaelte: 0.05, strom: 0.02 },
  technik: { bahn: 'bahnen', rohrbruch: 'netze', kaelte: 'netze', strom: 'netze' },
  // so lange bleibt nach einem schweren Fall kein zweiter schwerer im Plan
  reserveMin: { bahn: 45, medizin: 40, gewitter: 120, strom: 80, raeumung: 100 },
  verschleissMittel: 1 / 3,
};
export const GEHEN = { helfer: 2.5, trage: 1.2, kind: 0.9, raeumung: 1.0 };   // m/s
// Evakuierung einer Bahn ab der Anordnung: Anfahrt des Teams, dann die Gäste nacheinander aus den Bügeln (je Helferpaar), der letzte geht über Steg und Treppe.
export const EVAKUIERUNG = { gastSek: 15, liegendSek: 30, stegM: 30, stegMs: 0.7, treppeMs: 0.25 };   // liegend: der Flying Coaster; stegM bis zur nächsten Treppe; treppeMs: Höhenmeter je Sekunde
export const ABLASS = { nachSek: 60, ms: 0.5 };   // Notablass der Gondel am Leuchtturm: Beginn und Tempo wie NOT.nach und NOT.turm in bahnen/fahrt.js
export const AUFTRAG_MIN = 60;               // so lange bleibt ein geschicktes Team vor Ort, wenn der Befehl nichts anderes sagt
export const GRENZEN = { ausMin: [1, 240], dichte: [DICHTE_ROT, 10], minuten: [5, 480] };   // was ein Befehl höchstens verlangen kann: Netz 4 Stunden weg (Batteriepuffer, Detailbuch G5), 10 Personen je m² stehen Schulter an Schulter
/** Feste Durchsagen. Sie nennen niemanden und sind die einzigen, die hinausgehen, solange ein Kind vermisst wird. */
export const DURCHSAGEN = {
  show: 'Die Abendshow beginnt um 19:30 Uhr.',
  schluss: 'Der Park schließt um 20 Uhr. Wir wünschen einen guten Heimweg.',
  wetter: 'Das Wetter wird schlechter. Bitte gehen Sie in die Hallen und Restaurants.',
  ponchos: 'An den Informationspunkten gibt es kostenlose Regenponchos.',
};
export const AUSGANG = { notgasseM: 3, torM: 9, proMeterSek: 1.3 };            // Auftrag 11: Notgassen 3 m; Tor wie die Dampfgasse; Personen je Meter und Sekunde

export const stunde = (m) => (m % 60 ? uhr(m) : String(m / 60));   // im Satz: „um 20 Uhr“, „um 17:30 Uhr“
export const uhr = (minute) => { const m = ((Math.round(minute) % 1440) + 1440) % 1440; return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };

// Zufall: fester Generator aus Seed und Schlüsseln. Zieht nicht aus ctx.rng, damit die Schrittweite und andere Module nichts verschieben.
export function streu(...teile) {
  let h = 2166136261;
  for (const c of teile.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function zufall(...teile) {
  let a = streu(...teile);
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const aus = (r, liste) => liste[Math.min(liste.length - 1, Math.floor(r() * liste.length))];
export const zwischen = (r, a, b) => a + Math.floor(r() * (b - a + 1));

const merk = new WeakMap();
/** Einmal je PARK gerechnet. */
function einmal(PARK, name, f) {
  let m = merk.get(PARK);
  if (!m) merk.set(PARK, m = {});
  return m[name] ??= f();
}

/** Personal der Sicherheit aus der Tabelle H des Detailbuchs. */
export function personal(PARK) {
  return einmal(PARK, 'personal', () => {
    const H = PARK.tabellen.detailbuch.find((t) => t.ueber.startsWith('H.')).zeilen;
    const z = (n) => H.find((r) => r[0].startsWith(n));
    const posten = Object.fromEntries(z('Standardsicherheit')[1].split(', ').map((s) => { const [n, wo] = s.split(' '); return [wo.toLowerCase(), +n]; }));
    return {
      zentrale: { staerke: +z('Sicherheitszentrale')[2], rollen: z('Sicherheitszentrale')[1].split(', ') },
      bereitschaft: z('Bereitschaftsteam')[1].match(/\d+/g).map(Number),
      standard: posten,
      praeventionJeWelt: +z('Präventionsteam')[1].match(/\d+/)[0],
      notfall: +z('Notfall')[2],
      sanitaeterJeStation: +z('Sanitäter')[1].match(/\d+/)[0],
    };
  });
}

// Fahrgeschäfte: Ort im Park, Kennung der Schienenbahn, draußen oder drinnen. Namen und Plätze stehen in der Tabelle C1.
const BAHN = {
  'Der Sturz der Maschine': ['giesshalle', 'bahn-dive'], 'Volldampf': ['turbinenhalle', 'bahn-mlc'],
  'Leuchtturm der Winde': ['leuchtturm', null, true, 'Die Gondel'], 'Sturmbucht': ['rafting-station', null, true, 'Ein Boot'],
  'Die Schmugglergrotte': ['schmugglergrotte', null, false, 'Ein Boot'], 'Hafenrundfahrt': ['kontorhaus', null, true, 'Ein Boot'],
  'Die Rache der Inka': ['inka-station', 'bahn-inka'], 'Familienachterbahn': ['familien-station', 'bahn-familie'],
  'Pyramide: Grabkammern': ['pyramide', null, false, 'Ein Wagen'], 'Pyramide: Wildwasserbahn': ['pyramide', null, true, 'Ein Boot'],
  'Der Dschungel-Schweber': ['schweber-station', 'bahn-schweber', null, 'Eine Gondel'], 'Flug über die Arktis': ['polarhalle', 'bahn-flug'],
  'Durch das Eis': ['polarhalle', 'bahn-eis'], 'Die Legende des Nordlichts': ['polarhalle', null, false, 'Ein Wagen'],
};
// Wo eine Einheit stehen bleiben kann, mit der Höhe über Grund: Schienenbahnen aus ihrer Strecke, Turm und Bootslift aus der Höhe des Baus, alles andere fährt am Boden.
const STELLEN = ['kurz vor der Station', 'auf halber Strecke', 'an der höchsten Stelle'];
function stellen(name, schiene, hoehe) {
  if (schiene) { const l = schiene.linie, h = [l[l.length - 1][2], l[l.length >> 1][2], Math.max(...l.map((p) => p[2]))]; return STELLEN.map((n, i) => ({ name: n, hoehe: h[i] })); }
  if (name === 'Leuchtturm der Winde') return [{ name: 'kurz über dem Einstieg', hoehe: 0 }, { name: 'auf halber Höhe', hoehe: hoehe / 2 }, { name: 'ganz oben', hoehe }];
  return [...STELLEN.slice(0, 2).map((n) => ({ name: n, hoehe: 0 })), ...(name === 'Pyramide: Wildwasserbahn' ? [{ name: 'oben im Bootslift', hoehe }] : [])];
}
const ortPunkt = (PARK, o) => (o.tuer ? feldMeter(PARK, o.tuer) : mitte(o.umriss));
export function fahrgeschaefte(PARK) {
  return einmal(PARK, 'bahnen', () => PARK.tabellen.detailbuch.find((t) => t.ueber.startsWith('C1')).zeilen.map((r) => {
    const [ortKey, id, draussen, einheit = 'Ein Zug'] = BAHN[r[0]], schiene = PARK.bahnen.find((b) => b.id === id), p = ortPunkt(PARK, PARK.orte[ortKey]);
    return { name: r[0], id, einheit, plaetze: parseInt(r[1], 10), aussen: schiene ? !schiene.inHalle : draussen, evakMin: EVAK_MIN[r[0]] ?? EVAK_SONST_MIN, stellen: stellen(r[0], schiene, PARK.orte[ortKey].hoehe), ort: ortAn(PARK, p[0], p[1], PARK.orte[ortKey].name) };
  }));
}

/** Feste Punkte der Sicherheit: Infopunkte je Welt, Stationen, Räume, Landeplatz. */
export function punkte(PARK) {
  return einmal(PARK, 'punkte', () => {
    const an = (k) => { const o = PARK.orte[k], p = ortPunkt(PARK, o); return ortAn(PARK, p[0], p[1], o.name); };
    const info = {};
    for (const [k, o] of Object.entries(PARK.orte)) if (k.startsWith('info-')) { const p = ortPunkt(PARK, o); info[sektorVon(PARK, p[0], p[1])] = an(k); }
    const raum = (n) => { const r = PARK.gaenge.raeume.find((x) => x.name.startsWith(n)), p = mitte(r.umriss); return { name: r.name, x: Math.round(p[0]), y: Math.round(p[1]), sektor: 'service' }; };
    return {
      info, stationen: [an('medizin-1'), an('medizin-2')], landeplatz: an('heli'), sanitaet: an('sanitaet'), energie: an('energie'),
      sammel: { name: PARK.sicherheit.sammelplaetze.map((s) => s.name).join(', '), x: Math.round(PARK.sicherheit.sammelplaetze[3].at[0]), y: Math.round(PARK.sicherheit.sammelplaetze[3].at[1]), sektor: 'umland' },
      zentrale: raum('Sicherheitszentrale'), bereitschaft: [1, 2, 3].map((n) => raum('Bereitschaftsraum ' + n)),
      weltMitte: Object.fromEntries(['maschinen', 'hafen', 'dschungel', 'polar', 'betrieb'].map((w) => { const p = mitte(PARK.orte[w].umriss); return [w === 'betrieb' ? 'service' : w, { name: PARK.orte[w].name, x: Math.round(p[0]), y: Math.round(p[1]), sektor: w === 'betrieb' ? 'service' : w }]; })),
    };
  });
}

/** Zählungen für Abnahmepunkt 18, aus PARK gezählt. */
export function zaehlung(PARK) {
  const orte = Object.entries(PARK.orte);
  return { ...einmal(PARK, 'zaehlung', () => ({
    defibrillatoren: PARK.sicherheit.defibrillatoren.length,
    tourniquets: PARK.sicherheit.tourniquets.length,
    toiletten: orte.filter(([, o]) => o.art === 'wc').length,
    infopunkte: orte.filter(([k]) => k.startsWith('info-')).length,
    stationen: orte.filter(([k]) => k.startsWith('medizin-')).length,
  })) };
}

/** Gäste im Park zur Parkminute, wenn das Modul gaeste fehlt: Anstieg bis 13 Uhr, Abfluss ab 17 Uhr. */
export function gaesteVorgabe(minute) {
  const m = ((minute % 1440) + 1440) % 1440, st = [[540, 0], [780, 0.85], [1020, 0.85], [1200, 0.3], [1230, 0]];
  if (m <= st[0][0] || m >= st[st.length - 1][0]) return 0;
  for (let i = 0; i + 1 < st.length; i++) if (m <= st[i + 1][0]) return Math.round(BESUCHER_TAG * (st[i][1] + (st[i + 1][1] - st[i][1]) * (m - st[i][0]) / (st[i + 1][0] - st[i][0])));
  return 0;
}
