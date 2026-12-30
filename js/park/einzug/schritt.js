// Park-Welt, Pakete „einzug“ und „lounge“: der rote Faden. Jeder Schritt nennt sich, seinen Ort und das Gespräch, das dort wartet; der Knopf „Weiter: …“ im Kopf der Welt
// (knoepfe in index.js), die goldenen Fußspuren (Merker ziel-ort) und die Zeile unter „Man hört“ lesen alle dieselbe Tabelle.
// Merker: ankunft-schritt 1 bis 8 (solange er steht, halten sich andere Pakete zurück), danach einzug-schritt 1 bis 4 (erste Stunde), am 28.2. einzug-finale.
import { wirke, ortRef, ortDaten, weltDef } from '../../ibiza/kern.js';
import { NICHT_IM_PROGRAMM } from '../../ibiza/wege.js';

export const ALT = 'einzug-nachgeholt', AN = 'ankunft-schritt', ST = 'einzug-schritt', FIN = 'einzug-finale', WELT = 'lounge-erste-welt';
export const parkName = k => (k.s.flags['eigentuemer-umbenannt'] ? 'Rütherland' : 'Imaginelane');
/** Ab dem Festakt heißt der Park überall so. Ortszeile, Plan und Wegweiser fragen WELT.heisst (js/park/index.js), der Rest liest diese beiden Namen: einmal beim Betreten (vorlauf) und einmal, wenn das Tuch fällt */
export function taufe(k) { const name = parkName(k), O = ortDaten('park'), W = weltDef().worte; if (O) O.name = name; if (W) W.ort = name; }
export const schritt = k => +k.s.flags[AN] || 0;
export const stunde = k => (schritt(k) ? 0 : +k.s.flags[ST] || 0);
export const oeffne = (rede, k, mehr = {} /* { gleich: true }: aus einer Antwort heraus, sobald deren Blatt zu ist */) => wirke({ tun: { rede: { gesicht: null, ...rede } /* sonst erbt es das Gesicht des Gesprächs, aus dem man kommt */, frei: true, ...mehr } }, k); // nur, wenn gerade nichts offen ist; unterwegs bei der Ankunft

const L = 'park-lounge', HH = 'park-hafenhotel-og5';
// Vorschau in der Lounge: die vier Nischen, ihre Welt, ihre erste Bahn (Station, Platz des Fahrtleiters und der Gruppe)
export const WELTEN = {
  maschinen: { name: 'Reich der Maschinen', nische: [3, 3], bahn: 'Volldampf', id: 'bahnen-mlc', ort: 'park-turbinenhalle.bahnsteig', chef: ['park-turbinenhalle', 20, 9], at: ['park-turbinenhalle', 19, 10] },
  hafen: { name: 'Hafenstadt', nische: [7, 3], bahn: 'Sturmbucht', vorn: 'das nächste Boot' /* rund, sechs Plätze: keine Reihe */, id: 'bahnen-rafting', ort: 'park-rafting-station.einstieg', chef: ['park-rafting-station', 2, 6], at: ['park-rafting-station', 3, 6] },
  dschungel: { name: 'Dschungelabenteuer', nische: [13, 3], bahn: 'Familienachterbahn', id: 'bahnen-familie', ort: 'park-familien-station.einstieg', chef: ['park-familien-station', 11, 6], at: ['park-familien-station', 12, 7] },
  polar: { name: 'Polarlichterwelt', nische: [17, 3], bahn: 'Flug über die Arktis', id: 'bahnen-flug', ort: 'park-polarhalle.flug-station', chef: ['park-polarhalle', 6, 13], at: ['park-polarhalle', 7, 13] },
};
export const ersteWelt = k => WELTEN[k.s.flags[WELT]] || WELTEN.maschinen;
export const gesehen = k => Object.keys(WELTEN).filter(w => k.s.alben['lounge-welten']?.[`lounge-${w}`] != null);
const naechste = k => WELTEN[Object.keys(WELTEN).find(w => !gesehen(k).includes(w)) || 'maschinen'];

// name: was der Knopf sagt · ort: wohin die Fußspuren führen · at: [Karte, x, y] der Gruppe · szene: Ereignis, das die Figuren dieses Schritts herholt, auch die Familie, die
// nicht in der Gruppe ist (familie.js) · bleibt: so viele Minuten stehen sie danach noch da (Vorgabe 40; in der Lounge gehen sie gleich zum nächsten Schritt mit)
const AUFTAKT = [null,
  { name: 'Das Gewinnlos', ort: `${L}.sitzgruppe-west`, at: [L, 5, 10], szene: 'einzug-los' },
  { name: 'Ziehung am Modell', ort: `${L}.parkmodell`, at: [L, 10, 9], szene: 'einzug-ziehung' },
  { name: k => `Vier Welten ansehen (${gesehen(k).length}/4)`, ort: `${L}.vorschau`, at: k => [L, ...naechste(k).nische], szene: 'einzug-nischen' },
  { name: 'Buchung', ort: `${L}.buchung`, at: [L, 4, 8], szene: 'einzug-buchung' },
  { name: 'Check-in', ort: `${L}.checkin`, at: [L, 15, 9], szene: 'einzug-checkin' },
  { name: 'Transfer zum Park', ort: `${L}.transfer`, at: [L, 9, 10] /* links neben Detlef, nicht vor ihm */, szene: 'einzug-transfer' },
  { name: 'Übergabe am Stahltor', ort: 'park.tor', at: ['park', 280, 392], szene: 'einzug-uebergabe', bleibt: 6 /* von Rost steht gleich auf der Bühne, und die Kamera schaut noch einmal zum Tor */ },
  { name: 'Festakt am Kesselplatz', ort: 'park.kesselplatz', at: ['park', 254, 295] /* auf der Bühne, neben von Rost */, szene: 'einzug-festakt' },
];
const STUNDE = [null,
  { name: 'Eigentümersuite', ort: '@zimmer', at: [HH, 8, 131], szene: 'einzug-suite' },
  { name: 'Leitstand im Büro nebenan', ort: `${HH}.suite-buero`, at: [HH, 10, 144], szene: 'einzug-leitstand' },
  { name: k => `Erste Fahrt: ${ersteWelt(k).bahn}`, ort: k => ersteWelt(k).ort, at: k => ersteWelt(k).at, szene: k => `einzug-bahn-${WELTEN[k.s.flags[WELT]] ? k.s.flags[WELT] : 'maschinen'}` },
  { name: 'Erste Entscheidung', ort: 'park-gaenge.buero', at: ['park-gaenge', 274, 196], szene: 'einzug-buero' },
];
const FINALE = { name: 'Schlüsselübergabe am Stahltor', ort: 'park.tor', at: ['park', 280, 393] /* die Gruppe kommt durchs Tor von oben: Die Letzten stünden sonst in von Rost */, szene: 'einzug-schluss' };
export const LETZTER = AUFTAKT.length - 1;
export const SZENEN = ['einzug-los', 'einzug-ziehung', 'einzug-nischen', 'einzug-buchung', 'einzug-checkin', 'einzug-transfer', 'einzug-uebergabe', 'einzug-festakt', 'einzug-suite', 'einzug-leitstand', ...Object.keys(WELTEN).map(w => `einzug-bahn-${w}`), 'einzug-buero', 'einzug-schluss'];
export const PERSONEN = ['hildegard', 'christian', 'micha', 'viktor', 'ramona', 'moshe'];
export const MIT = p => `einzug-mit-${p}`, FAMILIE = 'einzug-familie', ANKUNFT = 'einzug-ankunft'; // ANKUNFT: vom Los bis zum Festakt (wer dann noch nicht im Park sein soll, fragt danach). MIT: steht als Figur in der Szene (wer in der Gruppe ist, nicht). FAMILIE: Alle sechs gehören gerade der Szene, auch die aus der Gruppe
const KARTE = Object.fromEntries([...SZENEN.map(s => [s, L]), ...[...AUFTAKT, ...STUNDE, FINALE].filter(q => Array.isArray(q?.at) && typeof q.szene === 'string').map(q => [q.szene, q.at[0]]), ...Object.entries(WELTEN).map(([w, W]) => [`einzug-bahn-${w}`, W.at[0]])]); // wo jede Szene spielt
for (const id of [...SZENEN, ANKUNFT, FAMILIE, ...PERSONEN.map(MIT)]) NICHT_IM_PROGRAMM.add(id); // Auftritte, keine Programmpunkte

const REDEN = {};
export const redeZu = (id, quelle) => { REDEN[id] = quelle; }; // die Gespräche hängen sich hier ein: 'an-1' … 'an-8', 'st-1' … 'st-4', 'finale'

const wert = (v, k) => (typeof v === 'function' ? v(k) : v);
/** Der Schritt, der gerade dran ist: { id, name, ort, at, szene, bleibt, rede } | null */
export function aktuell(k) {
  const a = schritt(k), s = stunde(k), id = a ? `an-${a}` : k.s.flags[FIN] ? 'finale' : s ? `st-${s}` : null, Q = a ? AUFTAKT[a] : id === 'finale' ? FINALE : STUNDE[s];
  return Q ? { ...Q, id, name: wert(Q.name, k), ort: wert(Q.ort, k), at: wert(Q.at, k), szene: wert(Q.szene, k), rede: wert(REDEN[id], k) } : null;
}
export const beiSchritt = (k, r = 4) => { const q = aktuell(k); return !!q && k.karte === q.at[0] && (k.stehen?.() || []).some(([x, y]) => Math.hypot(x - q.at[1] - 0.5, y - q.at[2] - 0.5) <= r); };
// Der Knopf: hinlaufen, dort geht das Gespräch von selbst auf. Wer schon da ist, bekommt es gleich. Aus der Lounge und zurück führt kein Fußweg: siehe lounge
export function geh(k) {
  const q = aktuell(k); if (!q) return;
  if (!beiSchritt(k, 1.5)) wirke({ reise: { ort: ortRef(q.ort, k), name: q.name, at: { karte: q.at[0], x: q.at[1] + 0.5, y: q.at[2] + 0.5 } } }, k);
  if (q.rede) oeffne(q.rede, k);
}
// Die Figuren des Schritts sind da, solange er dran ist; danach gehen sie nach ein paar Minuten. Die Familie steht während der Ankunft und am 28.2. nur in der Szene, sonst nur, solange die Gruppe
// auf derselben Karte ist: Wer seinen eigenen Weg geht, trifft sie bei ihrem Tagesablauf (Paket bekannte, das fragt nach FAMILIE). Wer später wieder in die Lounge fährt, hat sie dabei
const zuBesuch = k => k.karte === L && !schritt(k), laeuft = (k, e) => k.s.eigen?.[e]?.tag === k.l.tag && k.s.eigen[e].bis > k.l.min + 1;
function szenen(k, alt = null) {
  const q = zuBesuch(k) ? { szene: 'einzug-nischen', dauer: 60 } : aktuell(k), halte = (e, n = 900) => { if (!laeuft(k, e) || k.s.eigen[e].bis - k.l.min < 30) wirke({ loese: { [e]: n } }, k); };
  if (q) halte(q.szene, q.dauer);
  if (alt?.szene && alt.szene !== q?.szene && laeuft(k, alt.szene)) wirke({ loese: { [alt.szene]: alt.bleibt ?? 40 } }, k);
  const da = schritt(k) || k.s.flags[FIN] || SZENEN.some(s => KARTE[s] === k.karte && laeuft(k, s)), gruppe = (k.alle?.length ? k.alle : k.team).map(MIT);
  for (const e of [ANKUNFT, FAMILIE, ...PERSONEN.map(MIT)]) if (e === ANKUNFT ? schritt(k) : da && !gruppe.includes(e)) halte(e); else if (laeuft(k, e)) wirke({ loeseAus: e }, k);
}
function zeig(k, alt) { const q = aktuell(k); if (q) wirke({ flag: { 'ziel-ort': q.ort } }, k); else delete k.s.flags['ziel-ort']; szenen(k, alt); }
/** Schritt von ist getan, der nächste ist dran. Doppelt gewählt (zwei Blätter offen) zählt nur einmal */
export function weiter(k, von) {
  if (schritt(k) !== von) return false;
  const alt = aktuell(k);
  if (von >= LETZTER) { delete k.s.flags[AN]; k.s.flags[ST] = 1; } else k.s.flags[AN] = von + 1;
  zeig(k, alt); return true;
}
export function weiterStunde(k, von) {
  if (stunde(k) !== von) return false;
  const alt = aktuell(k);
  if (von >= STUNDE.length - 1) { delete k.s.flags[ST]; wirke({ nie: 'einzug-fertig' }, k); } else k.s.flags[ST] = von + 1;
  zeig(k, alt); return true;
}
export function finaleAn(k) { k.s.flags[FIN] = true; zeig(k, null); }
export function finaleAus(k) { const alt = aktuell(k); delete k.s.flags[FIN]; zeig(k, alt); }
export function rundgangAus(k) { const alt = aktuell(k); delete k.s.flags[ST]; wirke({ nie: 'einzug-fertig' }, k); zeig(k, alt); }
/** Jede Minute und an jedem neuen Ort: Figuren nachholen (Mitternacht, neu geladen). Die Glastür der Lounge steht offen: Wer ohne Los hinausläuft, wird zurückgeschickt, wer ohne Bordkarte im Park steht, ist bei der Übergabe */
export function pflege(k) {
  const a = schritt(k), draussen = k.karte && k.karte !== L, nachgeholt = k.s.flags[ALT];
  if (a && a < 3 && draussen) { delete k.s.flags[ALT]; return wirke({ versetze: { karte: L, at: a > 1 ? [10, 9] : [4, 9] }, sagt: nachgeholt ? 'Moment. Der Park gehört euch noch gar nicht. Also von vorn: Flughafen Frankfurt, Lounge, und Ramona hat eine Packung M&Ms.' : 'Detlef hält die Glastür zu. „Ohne Gewinn kein Park.“ Zur Ziehung geht es am Modell.' }, k); }
  if (a && a < 7 && draussen) { const alt = aktuell(k); k.s.flags[AN] = 7; zeig(k, alt); wirke({ sagt: 'Detlef hat vergessen, nach den Bordkarten zu fragen. Er wird schlecht schlafen. Zum Stahltor geht es geradeaus.' }, k); }
  if (a === 7 && k.karte === 'park' && k.s.flags['einzug-tor'] == null && (k.stehen?.() || []).some(([, y]) => y < 388)) return wirke({ versetze: { karte: 'park', at: [280, 392] }, sagt: 'Herr Kolben pfeift. „Hiergeblieben! Erst wird aufgemacht.“ Ihr habt die Seitentür erwischt. Er schließt sie ab.' }, k);
  szenen(k);
}
export const szeneAn = k => szenen(k);
