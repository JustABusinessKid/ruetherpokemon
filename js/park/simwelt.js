// Park-Welt: die Brücke zur Simulation (js/park/sim/, Vertrag docs/park/sim.md), eingehängt als Paket „sim“. Sie rechnet die Parkminute aus der Urlaubszeit,
// treibt die Simulation in on.minute, hält ihren Stand in s.pakete.sim und sagt in der Welt, was wichtig ist. Pakete fragen sie über:
//   park(k)            → { lies(modul), befehl(modul, b), z, pruefe() } auf dem Stand dieser Minute (null: keine Simulation, nur in Tests)
//   modus(k)           → 'casual' | 'simulation' · umschalten mit der Wirkung { flag: { 'sim-modus': 'simulation' } }
//   vorfaelle(k)       → die letzten Ereignisse [{ tag, minute, modul, art, ort, schwere, text }], das jüngste zuletzt
//   parkzeit(l, tag0)  → { tag, minute } der Simulation zur Lage l
//   parkuhr, gaeste, dichte, schlange, offen, personal, stoerfaelle, licht, heimwaerts  → was im Bild zu sehen ist, siehe unten „Was die Welt zeigt“
import { hhmm, TAG0, MIN_MS } from '../ibiza/kern.js';
import { tagBeginn } from '../ibiza/uhr.js';
import { PARK } from './daten.gen.js';
import { simulation } from './sim/index.js';
import { ORTE, sichtbar } from './sim/gaeste/index.js';
import { S as GAST, zufrieden } from './sim/gaeste/kern.js';
import { STATIONEN, personal as leute } from './sim/betrieb/index.js';
import { GEWITTER_KM } from './sim/sicherheit/regeln.js';
import { jahr } from './jahreszeit/jahr.js';
import { zeitenNeu } from './oeffnung.js';

const TAG = 1440, SEED = 2027, STUNDE = 60, GROB = 5, MELDE_AB = 3, MERKT = 60;
export const MODUS = 'sim-modus';
/** Führen die Rüthers den Park schon? Bis zum Hebel am Stahltor (Paket einzug, Merker ankunft-schritt) meldet sich der Betrieb nicht bei ihnen */
export const imAmt = k => !k.s.flags['ankunft-schritt'];
export const modus = k => (k.s.flags[MODUS] === 'simulation' ? 'simulation' : 'casual'); // Casual: Der Park führt sich selbst, bis jemand ihn übernimmt

// Ein Urlaubstag geht von 05:30 bis 05:00 (Minuten 330 bis 1740), ein Parktag von 0 bis 24 Uhr: Ab Mitternacht zählt die Simulation schon den nächsten Tag.
// Tag 1 der Simulation ist ein Montag wie dort (1.2.2027): tag0 ist der Montag der Woche, in der die Gruppe zum ersten Mal da ist. Die halbe Stunde von 05:00 bis
// 05:30, in der die Anlieferung kommt, gibt es auf der Weltuhr nicht; beim Tageswechsel (04:59 → 05:30) rechnet schritt() sie mit.
export const parkzeit = (l, tag0) => { const m = Math.floor(l.min); return { tag: l.tag - tag0 + 1 + Math.floor(m / TAG), minute: m % TAG }; };
const wetterVon = ({ regen, gewitter, schnee, gewitterKm }) => ({ sorte: gewitter ? 'gewitter' : regen ? 'regen' : schnee ? 'schnee' : 'sonne', gewitterKm: gewitterKm != null ? Math.round(gewitterKm) : gewitter ? 3 : null }); // es gilt das Wetter der Welt (WELT.wetter)

let bauer = simulation;
export const setSimulation = (f = simulation) => { bauer = f; lebt = null; zeitenNeu(null); }; // Tests: eine andere Simulation (ctx => { z, tick, lies, befehl, pruefe, speichern }), null: keine
// Nachholen (erster Besuch, Schlaf, Pause) in Scheiben: So viele Minutentakte rechnet ein Bild höchstens, ein grober Takt kostet wie vier. Ist die Zeit des Bildes vorher um
// (JE_TAKT ms je Minutentakt), hört es nach dem laufenden Takt auf. Den Rest rechnen die nächsten Bilder (schichten); vor dem Betreten steht die Ladetafel davor, da darf es
// das Vierfache sein (vorlauf). Ohne Bildschirm (Tests) läuft alles auf einmal. Was herauskommt, hängt nicht davon ab, wo geschnitten wird
const JE_TAKT = 2;
let scheibe = typeof document === 'undefined' ? Infinity : 4;
export const setScheibe = (n = Infinity) => { scheibe = n; }; // Tests: mindestens 4, sonst passt kein grober Takt hinein
let lebt = null; // { z: das Paketfach, zu dem sie gehört, S: die laufende Simulation, k: Kontext des letzten Schritts, laut: jetzt Gerechnetes wird auch gesagt, laute: was davon noch zu sagen ist, hinten: es fehlen noch Minuten, dran: in diesem Bild schon gerechnet }
function starte(z) {
  const mit = stand => bauer({ PARK, seed: SEED, stand, get modus() { return modus(lebt.k); }, lies: was => (was === 'wetter' ? wetterVon(lebt.k.l.wetter) : null), melde: e => ereignis(z, e) });
  let S = null;
  if (z.stand) try { S = mit(z.stand); } catch (e) { console.warn('Park-Simulation: Der gespeicherte Stand passt nicht mehr, sie beginnt neu.', e); }
  if (!S) { S = mit(null); z.blitz = false; } // eine neue Zentrale weiß noch nichts von dem Gewitter, das gerade läuft
  // speichern() packt den Stand zusammen. Ein Befehl ändert ihn zwischen zwei Minuten: Er wird gleich neu gepackt, sonst schriebe die App einen halb alten
  return { ...S, befehl(modul, b) { const a = S.befehl(modul, b); z.stand = S.speichern(); merkeSchluss(); return a; } };
}
function ereignis(z, { tag, minute, modul, art, ort, schwere = 1, text = '' }) {
  if (!text) return;
  z.log.push({ tag, minute, modul, art, ort: typeof ort === 'string' ? ort : '', schwere, text }); if (z.log.length > MERKT) z.log.shift();
  if (modul === 'betrieb' && modus(lebt.k) === 'casual') return; // Dienstplan und Lager: Führt Herr Klemm den Park, geht das die Familie nichts an
  if (schwere >= MELDE_AB && lebt.laut) lebt.laute.push({ schwere, text: art === 'sicherheit-eskalation' && ort && ort !== 'Park' && !text.includes(ort) ? `${ort.split(' · ')[0]}: ${text}` : text }); // „Die Fahrgäste werden unruhig.“ Welche?
}
// Das Wichtigste zuerst: Alarm und Räumung stehen vor allem anderen und kommen gleich dran (vorn). Mehr als drei Tafeln zu drei Sätzen liest keiner, der Rest steht im Protokoll.
// Gesagt wird nur in on.minute: Dessen Meldungen zeigt die Welt sicher. Die Minute rechnet oft schon eher ein anderer (eine Tür, eine Bildschicht, ein Befehl), und dessen Kontext wirft sie weg
function sageAn(k) {
  for (const { schwere, text } of lebt?.laute.splice(0).sort((a, b) => b.schwere - a.schwere).slice(0, 9) ?? []) if (imAmt(k)) k.meld.push({ art: 'text', text, ...(schwere > MELDE_AB && { vorn: true }) });
}
const gueltig = z => z && Number.isInteger(z.tag0) && Number.isInteger(z.bis) && z.bis >= 0;
function schritt(k, frei = scheibe) { // bis: die nächste Parkminute, die noch zu rechnen ist (gezählt ab Tag 1, 0 Uhr)
  const { s, l } = k; let z = s.pakete.sim;
  const um = () => { const p = parkzeit(l, z.tag0); return (p.tag - 1) * TAG + p.minute; };
  if (!gueltig(z)) { z = s.pakete.sim = { v: 1, tag0: l.tag - l.wt, bis: 0, blitz: false, stand: null, log: [] }; z.bis = um() - um() % TAG; } // erster Besuch: der heutige Tag ab 0 Uhr
  if (lebt?.z !== z) { lebt = { z, S: null, k, laut: true, laute: [], hinten: false, dran: false }; lebt.S = starte(z); merkeSchluss(); }
  lebt.k = k;
  // Die Module rechnen nur vorwärts, ein Tag zweimal zählte doppelt. Steht die Uhr hinter dem schon Gerechneten, wartet der Park bis zu einer Stunde, bis sie es einholt
  // (das Handy stellt seine Uhr nach). Ist es mehr (Event-Datum zurückgestellt), rückt tag0 um ganze Wochen: Es folgt der nächste Parktag mit diesem Wochentag
  let jetzt = um(); const voraus = z.bis - 1 - jetzt;
  if (voraus > STUNDE) { z.tag0 -= 7 * Math.ceil(voraus / (7 * TAG)); jetzt = um(); } else if (voraus >= 0) { lebt.hinten = false; return lebt.S; }
  const schluss = performance.now() + frei * JE_TAKT; let kosten = 0;
  const rechne = ende => { while (z.bis < ende) { // lange Strecken (Schlaf, erster Besuch) in Schritten von fünf Minuten, die letzte Stunde und den Alltag Minute für Minute
    const ab = z.bis, dt = ab % GROB === 0 && jetzt - ab >= STUNDE + GROB ? GROB : 1;
    if (frei < (dt > 1 ? 4 : 1) || (kosten && performance.now() > schluss)) return;
    frei -= kosten = dt > 1 ? 4 : 1; z.bis += dt; // vor dem Takt: Wirft ein Modul, hängt die Simulation nicht für immer an dieser Minute
    lebt.laut = jetzt - ab < STUNDE; // was im Schlaf geschah, steht im Protokoll und wird nicht durchgesagt
    lebt.S.tick({ tag: Math.floor(ab / TAG) + 1, minute: ab % TAG, dt });
  } };
  if (jetzt - z.bis > TAG) { if (z.stand) rechne(Math.ceil(z.bis / TAG) * TAG); if (!z.stand || z.bis % TAG === 0) z.bis = jetzt - jetzt % TAG; } // länger als einen Tag weg: den angefangenen Tag zu Ende, dann mit dem heutigen um 0 Uhr weiter
  rechne(jetzt); // erst alles Versäumte: Der Ablauf gehört in diese Minute, nicht in die Nacht davor
  // Blitzt es in der Welt, läuft auch der Ablauf der Zentrale; wie lange, sagt ihr die Blitzortung (gewitterKm). Dieselbe Grenze wie bei den Bahnen: Sie sperren, und die Zentrale warnt in derselben Minute
  const km = wetterVon(l.wetter).gewitterKm, blitzt = km != null && km < GEWITTER_KM;
  if (z.bis === jetzt && blitzt !== z.blitz) { z.blitz = blitzt; if (blitzt) lebt.S.befehl('sicherheit', { art: 'ausloesen', ablauf: 'gewitter' }); }
  rechne(jetzt + 1);
  z.stand = lebt.S.speichern(); merkeSchluss(); lebt.hinten = z.bis <= jetzt; lebt.dran = true;
  return lebt.S;
}
// Den Takt gibt nur on.minute. Wer sonst fragt, kommt manchmal mit einer anderen Zeit: „Hat das in einer Stunde noch offen?“ (js/ibiza/wege.js) stellt die Minute
// vor, eine Prüfung in Häppchen (js/ibiza/welt.js pruefePunkte) hat noch die von vorhin. Gerechnet wird darum nur bis zur wirklichen Minute (l.ms) und nie zurück
const wirklich = k => { const min = TAG0 + (k.l.ms - tagBeginn(k.l.tag)) / MIN_MS; return Math.abs(min - k.l.min) > 0.5 ? { ...k, l: { ...k.l, min } } : k; };
export function park(k) {
  if (!bauer) return null;
  const z = k.s.pakete.sim, q = wirklich(k); if (lebt?.z !== z || !gueltig(z)) return schritt(q);
  lebt.k = q; // Wetter und Modus gelten von jetzt, auch wenn die Minute schon gerechnet ist
  const p = parkzeit(q.l, z.tag0); return lebt.hinten /* holt sie gerade nach, gilt der letzte Stand */ || (p.tag - 1) * TAG + p.minute < z.bis ? lebt.S : schritt(q);
}
const nachholen = (k, frei) => { try { schritt(k, frei); } catch (e) { console.warn('Park-Simulation', e); } return !!lebt?.hinten; }; // ein Fehler im Modul hält weder das Betreten noch das Bild an
const merkeSchluss = () => { const L = lebt.S?.lies('leitung'), o = L?.oeffnung; lebt.zu = o?.bis; lebt.auf = o?.von; zeitenNeu(L, lebt.S?.lies('betrieb')); /* die Tagespläne wandern mit: oeffnung.js */ };
/** Wann der Park heute zumacht, in Minuten des Urlaubstags: was in der Leitung steht (Jahresrad, Leitstand), ohne Simulation die Zeit der Jahreszeit. Danach richten sich Laternen, Feuer, Maschine und Nachtschicht; der Spielstand genügt */
export const schluss = s => (lebt && s?.pakete?.sim === lebt.z && lebt.zu) || jahr(s).zeit[1];
/** Wann er aufmacht, genauso gelesen */
export const oeffnet = s => (lebt && s?.pakete?.sim === lebt.z && lebt.auf) || jahr(s).zeit[0];
/** Ist noch Betrieb? Vor dem Schluss und ohne Räumung. Für alles, was nur für Gäste stattfindet (Laternenzug, Spuk) */
export const betrieb = k => k.l.min < schluss(k.s) && !park(k)?.lies('gaeste')?.raeumung;
export const vorfaelle = k => k.s.pakete.sim?.log ?? [];

// ---------- Was die Welt zeigt ----------
// Kleine Fragen der Pakete an die gerechnete Minute, jede mit dem Kontext k. wo ist ein Ort der Karten ('park.kesselhaus', 'park-kesselhaus-og1', 'park-pyramide.tempelsaal'),
// eine Bahn ('bahnen-mlc'), eine Welt ('hafen') oder der Name, den die Simulation sagt ('Volldampf'). Stellen kommen als { karte, x, y } in Feldern zurück.
// Kennt die Simulation etwas nicht oder läuft keine, ist die Antwort null (bei Listen leer).
const FELD = 1.28; // Meter je Feld: Die Simulation rechnet in Metern, die Karten in Feldern
export const BAHNEN = { dive: 'Der Sturz der Maschine', mlc: 'Volldampf', inka: 'Die Rache der Inka', familie: 'Familienachterbahn', schweber: 'Der Dschungel-Schweber', flug: 'Flug über die Arktis', eis: 'Durch das Eis',
  turm: 'Leuchtturm der Winde', rafting: 'Sturmbucht', grotte: 'Die Schmugglergrotte', rundfahrt: 'Hafenrundfahrt', grabkammern: 'Pyramide: Grabkammern', wildwasser: 'Pyramide: Wildwasserbahn', nordlicht: 'Die Legende des Nordlichts' };
const RAEUME = { 'park-pyramide.tempelsaal': 'Tempelsaal', 'park-pyramide.tempelwaechter': 'Der Tempelwächter', 'park-pyramide-ug': 'Tempelbar', 'park-polarhalle.eisbar': 'Eisbar', 'park-polarhalle.eiswand': 'Die Eiswand',
  'park-polarhalle.forschungslager': 'Das Forschungslager', 'park-hafenhotel.hotelbar': 'Hotelbar im Hafenhotel' };
// Räume unten und ihre Verbraucher im Stromnetz, soweit sie dort anders heißen
const UNTEN = { buero: 'buero-des-eigentuemers', wasser: 'wasseraufbereitung', bahnwerkstatt: 'achterbahnwerkstatt', ...Object.fromEntries([1, 2, 3].map(n => [`bereitschaft-${n}`, `bereitschaftsraum-${n}`])),
  ...Object.fromEntries(['maschinen', 'hafen', 'dschungel', 'polar'].map(w => [`ruhe-${w}`, `beruhigungsraum-${w}`])) };
const TORE = ['tor', 'tor-hafen', 'tor-schlucht', 'tor-dschungel', 'tor-eis', 'tor-kohle']; // Reihenfolge der sechs Sektortore in PARK.sicherheit
const PLATZ = { eingang: 'tor', maschinen: 'kesselplatz', hafen: 'hansaplatz', dschungel: 'tempelplatz', polar: 'dorfplatz', betrieb: 'energie' }; // die Laternen einer Welt hängen am Netz ihres Platzes
// Warum ein Fahrgeschäft nicht fährt, je ein Satz: nach dem Grund der Rechenkerne (Anfang des Stichworts), sonst nach dem Status
const WARUM = { 'Vom Parkleiter': 'Der Parkleiter hat hier zugemacht.', Räumung: 'Nach der Räumung wird erst alles geprüft.', Gewitter: 'Bei Gewitter fährt hier nichts. Weiter geht es 30 Minuten nach dem letzten Blitz.', Stromausfall: 'Der Strom ist weg. Ohne Strom fährt hier nichts.',
  'Wasser fehlt': 'Das Wasser ist weg. Ohne Wasser fährt hier nichts.', 'Niemand am': 'Am Einstieg fehlt Personal.', Personal: 'Am Einstieg fehlt Personal.' };
const STEHT = { geschlossen: 'Hier ist gerade zu.', wartung: 'Die Technik macht hier gerade Wartung.', pruefung: 'Erst kommt die Probefahrt, dann geht es los.', bereit: 'Gleich geht es los.', stoerung: 'Hier ist etwas kaputt. Die Technik kümmert sich darum.', stillstand: 'Hier steht alles. Die Technik sieht nach.',
  evakuierung: 'Die Gäste werden gerade herausgeholt.', wettersperre: 'Bei Gewitter fährt hier nichts. Weiter geht es 30 Minuten nach dem letzten Blitz.', fernstopp: 'Die Zentrale hat hier angehalten und sieht nach.', notstopp: 'Jemand hat den Notstopp gedrückt. Die Technik sieht nach.' };
const EINLASS = { tor: 'Das Tor ist zu.', parkleiter: 'Der Einlass ist gestoppt.', voll: 'Der Park ist voll. Eingelassen wird wieder, sobald genug Gäste gegangen sind.' };
const EREIGNIS = { kind: 'kind', bahn: 'stillstand', medizin: 'notfall', gewitter: 'gewitter', strom: 'stromausfall', rohrbruch: 'rohrbruch', kaelte: 'kaelte', gasse: 'gedraenge', raeumung: 'raeumung' }; // Ablauf der Zentrale → Ereignis des Pakets sicherheit
const schlicht = t => t.toLowerCase().replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const WEGE = PARK.wege.map((w, i, l) => { const g = l.filter(x => x.name === w.name); return `weg-${schlicht(w.name)}${g.length > 1 ? `-${g.indexOf(w) + 1}` : ''}`; }); // wie die Orte auf der Karte park: gleiche Namen durchgezählt
const ORT_IN = ORTE.map(o => o.key), STATION_IN = Object.fromEntries(STATIONEN.map(s => [s.id, s.ort])); // in welchem Haus eine Stelle der Gäste, eine Station liegt
const HAEUSER = new Set(Object.values(PARK.orte).map(o => o.name));
const feld = ([x, y], unten) => ({ karte: unten ? 'park-gaenge' : 'park', x: x / FELD, y: y / FELD });
const haus = wo => { const [a, b] = wo.split('.'); return a === 'park' ? b ?? a : a.replace(/^park-/, '').replace(/-(og\d|ug|gondel)$/, ''); }; // Schlüssel in PARK.orte
const FAHRTEN = new Set(Object.values(BAHNEN)), bahnIn = wo => PARK.orte[haus(wo)]?.name.split(' · ').find(n => FAHRTEN.has(n)); // Orte, die heißen wie ihr Fahrgeschäft: Anstehen muss man an der Station, gefragt wird auch hier
const nameVon = wo => BAHNEN[/^bahnen-(.+)/.exec(wo)?.[1]] ?? RAEUME[wo] ?? RAEUME[wo.split('.')[0]] ?? bahnIn(wo) ?? wo;
const frag = (k, modul) => park(k)?.lies(modul) ?? null;
// Was unter einem Namen oder in einem Haus liegt, dazu die Halle nicht, in der man bei Gewitter steht
const stellen = (G, wo) => { const name = nameVon(wo), l = G.orte.filter(o => o.typ !== 'halle'), eins = l.filter(o => o.name === name); if (eins.length) return eins; const h = haus(wo), n = PARK.orte[h]?.name; return n ? l.filter(o => ORT_IN[o.nr] === h) : []; };

/** Uhr des Parks: { tag, minute, zeit: '14:05', wochentag (0 = Montag), auf, zu (Minuten), offen, hinkt (Minuten, die noch nachzurechnen sind) } */
export function parkuhr(k) {
  const L = frag(k, 'leitung'); if (!L?.oeffnung) return null;
  const z = k.s.pakete.sim, um = z.bis - 1, minute = um % TAG, tag = Math.floor(um / TAG) + 1, p = parkzeit(k.l, z.tag0), { von, bis } = L.oeffnung;
  return { tag, minute, zeit: hhmm(minute), wochentag: (tag - 1) % 7, auf: von, zu: bis, offen: minute >= von && minute < bis, hinkt: Math.max(0, (p.tag - 1) * TAG + p.minute - um) };
}
/** Gäste im Bild rund um ein Feld der Karte park: { personen, wartend, dichte, ampel, figuren: [{ art, personen, gruppen, feld, nach, tut, ziel }] } */
export const gaeste = (k, x, y, radius = 14) => (frag(k, 'gaeste') ? sichtbar(park(k).z.m.gaeste, x, y, radius) : null);
/** Wer heute schon heimgeht oder gegangen ist, je Kohorte: [{ art, personen, gewartet (Minuten, Tor und Bahnen), fahrten, uebrig (Euro je Kopf für Essen und Andenken), aufpreis (Punkte Abzug für Preise über der Liste), zufrieden (0 bis 100) }] */
export const heimwaerts = k => (frag(k, 'gaeste') ? park(k).z.m.gaeste.ko : []).filter(q => q.ein >= 0 && (q.tu === -3 || q.s === GAST.WEG)).map(q => ({ art: ['familie', 'paar', 'gruppe'][q.a], personen: q.n, gewartet: Math.round(q.wm), fahrten: q.fz, uebrig: Math.round(q.bu), aufpreis: q.zp, zufrieden: Math.round(zufrieden(q)) }));
/** Wie voll es ist, in einer Welt, auf einem Weg oder Platz, in einem Haus: draußen { personen, dichte (je m²), ampel ('gruen' | 'gelb' | 'rot') }, im Haus { personen, wartend, frei (Plätze, null ohne Tische) } */
export function dichte(k, wo) {
  const G = frag(k, 'gaeste'), h = haus(wo); if (!G) return null;
  const B = G.bereiche[h]; if (B) return { personen: B.personen, dichte: B.dichte, ampel: ['rot', 'gelb'].find(f => G.abschnitte.some(a => a.welt === h && a.ampel === f)) ?? 'gruen' };
  const w = [h, h.replace(/-\d+$/, '')].map(n => WEGE.indexOf(n)).find(i => i >= 0), W = w === undefined ? G.abschnitte.find(a => a.name === wo || (a.art === 'platz' && schlicht(a.name) === h)) : G.wege[w];
  if (W) return { personen: W.personen, dichte: W.dichte, ampel: W.ampel };
  const l = stellen(G, wo); return l.length ? { personen: l.reduce((n, o) => n + o.drin, 0), wartend: l.reduce((n, o) => n + o.schlange, 0), frei: l.some(o => o.frei !== undefined) ? l.reduce((n, o) => n + (o.frei ?? 0), 0) : null } : null;
}
/** Anstehen an einer Bahn, am Eiskiosk, an einem Stand: { wartende, minuten, app (Gäste mit Zeitfenster), proStunde }; wo es Tische gibt, steht niemand an, dort sagt dichte, wie viele Plätze frei sind */
export function schlange(k, wo) {
  const G = frag(k, 'gaeste'), l = G ? stellen(G, wo).filter(q => q.wartezeit !== undefined) : [], o = l[0];
  return l.length === 1 ? { // in Pyramide und Polarhalle stehen mehrere Schlangen: null, bis man sagt, welche
    wartende: o.schlange, minuten: o.wartezeit, app: (o.virtuell ?? 0) + (o.gerufen ?? 0), proStunde: o.proStunde ?? null } : null;
}
/**
 * Offen oder zu, für ein Tor, eine Bahn, einen Betrieb: { offen, grund } (grund: Sätze für den Spieler, leer wenn offen).
 * Ein Tor zwischen den Welten ist offen, wenn es offen steht, das Stahltor (park.tor), wenn dort Gäste eingelassen werden.
 */
export function offen(k, wo) {
  const S = park(k), G = S?.lies('gaeste'); if (!G || !parkuhr(k)) return null;
  const ja = { offen: true, grund: '' }, nein = grund => ({ offen: false, grund }), von = l => `Geöffnet von ${l.join(' und von ')} Uhr.`, spanne = z => `${hhmm(z.von)} bis ${hhmm(z.bis)}`, { oeffnung, betriebe } = S.lies('leitung'), { minute } = parkuhr(k), jetzt = hhmm(minute);
  const t = TORE.indexOf(haus(wo)), T = S.lies('sicherheit').tore.find(x => x.nr === t || x.name === wo), E = G.einlass, leer = G.raeumung && (G.raeumung.laeuft ? 'Der Park wird geräumt.' : 'Der Park ist geräumt. Die Feuerwehr gibt ihn wieder frei.');
  if (T?.nr === 0 && !E.offen) return nein(leer || EINLASS[E.grund] || `Eingelassen wird von ${spanne(E)} Uhr.`);
  if (T) return T.zu ? nein('Das Tor ist zu.') : ja;
  const l = stellen(G, wo), name = l.length === 1 ? l[0].name : nameVon(wo), F = Object.values(S.lies('bahnen').fahrgeschaefte).find(f => f.name === name);
  if (F) {
    if (leer) return nein(leer);
    if (F.status === 'offen') return ja;
    const W = Object.keys(WARUM).find(w => F.grund.startsWith(w)); if (W === 'Vom Parkleiter') return nein(WARUM[W]);
    if (minute < oeffnung.von || minute >= oeffnung.bis) return nein(von([spanne(oeffnung)]));
    return nein(WARUM[W] ?? (F.defekt && F.status !== 'evakuierung' ? `Hier ist etwas kaputt: ${F.defekt}. Die Technik kümmert sich darum.` : STEHT[F.status]));
  }
  const n = l[0]?.name ?? name, B = Object.values(S.lies('betrieb').betriebe).find(b => b.name === n), Z = Object.values(betriebe).find(b => b.name === n), zeiten = B?.zeiten ?? (Z ? [spanne(Z)] : []);
  if (!l.length && !B) return null;
  if (leer) return nein(leer);
  if (l.length ? l.some(o => o.offen) : B.offen) return ja;
  const drin = um => zeiten.some(q => q.slice(0, 5) <= um && um < q.slice(-5)); // die Lage gilt schon für die nächste Minute: Um 13:59 hat zu, was um 14 Uhr schließt
  if (zeiten.length && !(drin(jetzt) && drin(hhmm(minute + 1)))) { const naechste = zeiten.find(q => q.slice(0, 5) > jetzt); return nein(naechste && naechste !== zeiten[0] ? `Pause bis ${naechste.slice(0, 5)} Uhr.` : von(zeiten)); } // Pause: Heute war schon offen, und es geht noch weiter
  return nein(B?.ohneStrom ? 'Kein Strom.' : B?.vonHand ? 'Heute geschlossen.' : B ? 'Gerade ist niemand da.' : 'Hier ist gerade zu.');
}
/** Wer Dienst hat, jeder mit seinem Platz: [{ id, station, name, schicht, welt, kleid, kleidung, status, ort: { karte, x, y } }]; mit wo (Station, Haus, Bahn) nur die von dort */
export function personal(k, wo = null) {
  if (!frag(k, 'betrieb')) return [];
  const st = k.s.pakete.sim.stand; if (gemerkt.stand !== st) gemerkt = { stand: st, leute: leute(park(k).z.m.betrieb).map(({ ort, ebene, ...p }) => ({ ...p, ort: feld(ort, ebene !== 'oben') })) }; // einmal je Minute
  if (!wo) return gemerkt.leute;
  const name = nameVon(wo), h = PARK.orte[haus(wo)] && haus(wo); return gemerkt.leute.filter(p => p.station === wo || p.name === name || (h && STATION_IN[p.station] === h));
}
let gemerkt = { stand: null, leute: [] };
/** Laufende Störfälle: [{ id, ereignis ('sicherheit-kind' …), name, schwere, ort, bei (wo der Schritt gerade spielt), schritt, nr, von, text, wer, rest (Minuten), frage }] */
export const stoerfaelle = k => (frag(k, 'sicherheit')?.ablaeufe ?? []).map(a => {
  const o = q => ({ ...feld([q.x, q.y], q.sektor === 'service' && !HAEUSER.has(q.name)), name: q.name });
  return { id: a.id, ereignis: `sicherheit-${a.art === 'raeumung' && !a.geraeumt ? 'rauchmelder' : EREIGNIS[a.art]}`, name: a.name, schwere: a.schwere, ort: o(a.ort), bei: o(a.schrittOrt ?? a.ort), schritt: a.schritt, nr: a.schrittNr, von: a.schritte, text: a.text, wer: a.wer, rest: a.restMin, frage: a.entscheidung };
});
/** Strom und Licht in einem Haus, einem Raum, auf einem Platz oder in einer Welt: { strom, licht ('an' | 'notlicht' | 'aus') }; draußen brennen die Laternen nur, wenn es dunkel ist */
export function licht(k, wo) {
  const N = frag(k, 'netze'), h = haus(wo), raum = wo.split('.')[1]; if (!N) return null;
  const unten = h === 'gaenge' || h.startsWith('u-'), V = N.verbraucher[h === 'gaenge' ? `raum-${UNTEN[raum] ?? raum}` : unten ? `unterkunft-${h.slice(2)}` : PLATZ[h] ?? h] ?? (unten ? N.verbraucher.gangnetz : null); if (!V) return null; // Flure und Reserveräume hängen am Netz der Gänge
  const draussen = h in PLATZ || /platz$|^tor/.test(h); return { strom: V.strom, licht: draussen ? (V.strom && frag(k, 'betrieb').laternen ? 'an' : 'aus') : V.strom ? 'an' : N.strom.notlicht.an ? 'notlicht' : 'aus' };
}

const zahl = (v, d = 0) => (Number.isFinite(v) ? v : d), wort = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
export default {
  id: 'sim',
  on: { minute: k => { if (!bauer) return; if (!(lebt?.hinten && lebt.z === k.s.pakete.sim)) schritt(k); sageAn(k); } },
  schichten: [{ id: 'sim', takt: c => { if (lebt?.hinten && !lebt.dran) nachholen(c.kx()); if (lebt) lebt.dran = false; } }],
  vorlauf: k => !!bauer && nachholen(k, 4 * scheibe), // die Welt ruft es vor dem Betreten, bis nichts mehr fehlt; durchgesagt wird davon nichts
  // Der Stand der Module gehört der Simulation: Passt er nicht, beginnt sie neu (starte). Geprüft wird hier nur die Hülle
  clean(raw) {
    if (!gueltig(raw)) return null;
    return { v: 1, tag0: raw.tag0, bis: raw.bis, blitz: raw.blitz === true, stand: raw.stand && typeof raw.stand === 'object' && !Array.isArray(raw.stand) ? raw.stand : null,
      log: (Array.isArray(raw.log) ? raw.log : []).filter(e => e && typeof e === 'object' && typeof e.text === 'string').slice(-MERKT).map(e => ({ tag: zahl(e.tag), minute: zahl(e.minute), modul: wort(e.modul, 24), art: wort(e.art, 48), ort: wort(e.ort, 64), schwere: zahl(e.schwere, 1), text: e.text.slice(0, 240) })) };
  },
};
