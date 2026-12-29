// Paket sicherheit: das Drehbuch. Aus einem Störfall (lage.js) wird, wer wo steht, was dort liegt und was dort fährt, Schritt für Schritt nach Detailbuch I.
// Alles rein gerechnet: kein Bild, kein Zustand. buehne.js stellt die Figuren, bild.js malt Dinge und Fahrzeuge.
//   szene(f, S) → { leute: [{ rolle, key, karte, x, y, tut, als, haltung, tempo, … }], dinge: [{ form, key, karte, x, y, … }], fahrten: [{ form, key, karte, x, y, seit, … }] }
// S = { um (Parkminute mit Bruchteil), nach (Minuten seit dem Ende, sonst null), hilfe, frei(o, r) → nächste begehbare Stelle, null: keine }
import { PARK } from '../daten.gen.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { fahrgeschaefte, punkte } from '../sim/sicherheit/regeln.js';
import { ABLAEUFE } from '../sim/sicherheit/ablaeufe.js';
import { FELD } from './lage.js';
import { haltestelle, haengtSelbst } from '../bahnen/lauf.js';

export const RENNT = 5.5, GEHT = 2.4, KIND = 1.9, FAEHRT = 13, SCHRITT = 7; // Felder je echter Sekunde
const feld = ([x, y]) => ({ karte: 'park', x: x / FELD, y: y / FELD }), von = o => ({ karte: 'park', x: o.x / FELD, y: o.y / FELD }), um = (o, dx, dy) => ({ ...o, x: o.x + dx, y: o.y + dy });
const spot = (ort, platz, i = 0) => { const O = ORTE[ort], p = O?.spots[platz]?.[i]; return p ? { karte: O.map, x: p[0], y: p[1] } : null; };
// Häuser haben ihren Ort in der Mitte. Zu sehen ist etwas vor der Tür
const HAEUSER = Object.values(ORTE).filter(O => O.map === 'park' && O.spots?.tuer);
const davorMerk = new Map();
export function davor(o) {
  if (o.karte !== 'park') return o;
  const key = `${o.x},${o.y}`; if (davorMerk.has(key)) return davorMerk.get(key);
  const H = HAEUSER.filter(O => o.x >= O.rect[0] - 1 && o.x <= O.rect[2] + 2 && o.y >= O.rect[1] - 1 && o.y <= O.rect[3] + 2).sort((a, b) => (a.rect[2] - a.rect[0]) * (a.rect[3] - a.rect[1]) - (b.rect[2] - b.rect[0]) * (b.rect[3] - b.rect[1]))[0], t = H?.spots.treff?.[0] ?? H?.spots.tuer[0], r = t ? { ...o, x: t[0], y: t[1] } : o;
  if (davorMerk.size > 200) davorMerk.clear(); davorMerk.set(key, r); return r;
}
export const PLAETZE = ['kesselplatz', 'hansaplatz', 'tempelplatz', 'dorfplatz'].map(n => spot(`park.${n}`, 'treff'));
export const HALLEN = ['kesselhaus', 'markthalle', 'pyramide', 'polarhalle'].map(n => spot(`park.${n}`, 'treff'));
export const SAMMEL = PARK.sicherheit.sammelplaetze.map(s => feld(s.at));
export const TOR = spot('park.tor', 'treff'), HELI = spot('park.heli', 'treff'), ENERGIE = spot('park.energie', 'treff'), WACHE = spot('park.sanitaet', 'treff');
const P0 = punkte(PARK), STATIONEN = P0.stationen.map(s => ({ ...davor(von(s)), name: s.name }));
const BAHNEN = new Map(fahrgeschaefte(PARK).map(b => [b.name, { ...b, station: davor(von(b.ort)) }])), LINIEN = new Map(PARK.bahnen.map(b => [b.id, b.linie]));
/** Wo eine Einheit steht: auf der echten Strecke. Ohne Strecke (Boote, Pyramide, Halle) vor der Station. */
export function haltAn(name, nr = 0) {
  const B = BAHNEN.get(name), L = LINIEN.get(B?.id), s = B?.stellen[nr]?.name || ''; if (!B) return null;
  if (!L || !B.aussen) return B.station;
  const i = /höchsten/.test(s) ? L.reduce((b, p, j) => (p[2] > L[b][2] ? j : b), 0) : Math.floor(L.length * (/halber/.test(s) ? 0.5 : 0.95));
  return feld(L[i]);
}
export const stationVon = name => BAHNEN.get(name)?.station ?? null;
const naechste = (l, o) => l.reduce((b, p, i) => (Math.hypot(p.x - o.x, p.y - o.y) < Math.hypot(l[b].x - o.x, l[b].y - o.y) ? i : b), 0);
// Richtung eines Wegs oder Gangs an einer Stelle, Länge 1
function amWeg(linie, o) {
  let best = null; for (let i = 1; i < linie.length; i++) { const [a, b] = [linie[i - 1], linie[i]].map(p => [p[0] / FELD, p[1] / FELD]), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = Math.max(0, Math.min(1, ((o.x - a[0]) * (b[0] - a[0]) + (o.y - a[1]) * (b[1] - a[1])) / l / l)), d = Math.hypot(a[0] + (b[0] - a[0]) * t - o.x, a[1] + (b[1] - a[1]) * t - o.y); if (!best || d < best.d) best = { d, r: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; }
  return best;
}
const richtung = (linie, o) => amWeg(linie, o)?.r ?? [1, 0];
const gangRichtung = o => PARK.gaenge.stuecke.map(s => amWeg(s, o)).reduce((b, q) => (q.d < b.d ? q : b)).r;
const entlang = (o, [rx, ry], vor, quer = 0) => ({ ...o, x: o.x + rx * vor - ry * quer, y: o.y + ry * vor + rx * quer });
/** Je Sektortor die beiden Seiten vor dem Bau, der darübersteht, und die Richtung des Wegs hindurch: Unter dem Dach sähe die Absperrung keiner. */
export const TORE = PARK.sicherheit.sektortore.map(t => {
  const o = feld(t.at), bau = PARK.bauten.reduce((b, q) => (Math.hypot(q.at[0] - t.at[0], q.at[1] - t.at[1]) < Math.hypot(b.at[0] - t.at[0], b.at[1] - t.at[1]) ? q : b)), d = (bau.name === 'Klimaschleuse' ? bau.b : bau.t) / 2 / FELD + 3.2; // die Schleuse geht man der Länge nach
  const nah = w => Math.min(...w.linie.map(p => Math.hypot(p[0] - t.at[0], p[1] - t.at[1]))), r = richtung(PARK.wege.reduce((b, w) => (nah(w) < nah(b) ? w : b)).linie, o);
  return { r, seiten: [entlang(o, r, -d), entlang(o, r, d)] };
});
export const quer = (o, r, wie) => entlang(o, r, 0, wie);
/**
 * Wo ein Störfall gerade zu sehen ist: dorthin führt „Wir kommen hin“, und dort schaut die Drohne nach. Der Ort der Simulation ist oft der, von dem aus gelenkt wird (Zentrale, Infopunkt).
 * nah: { x, y }, wo die Familie ist: Spielt es an mehreren Stellen zugleich, gilt die nächste; wer zu weit weg ist, um beim Kind noch jemanden anzutreffen, geht zum Infopunkt, dorthin kommt es.
 */
export function schauplatz(f, nah = null) {
  const ist = (...l) => l.includes(f.schritt), am = l => l[naechste(l, nah ?? f.ort)], K = f.d?.fund && davor(von(f.d.fund));
  switch (f.art) {
    case 'kind': return K && ist('kamera', 'schicken', 'hin') && !(nah && Math.hypot(K.x - nah.x, K.y - nah.y) / 12.5 /* Felder je Parkminute, mit Umwegen */ > (f.rest ?? 1) + { kamera: 4, schicken: 3, hin: 0 }[f.schritt]) ? K : davor(f.ort);
    case 'medizin': return ist('luftrettung', 'landung') ? um(HELI, 0, 10) : davor(ist('station') ? f.bei ?? f.ort : f.ort);
    case 'gewitter': return ist('warnung', 'schliessen', 'beobachten', 'raeumen') ? am(PLAETZE) : ist('freigabe', 'anlauf', 'abschluss') ? am((f.d.aussen ?? []).map(stationVon).filter(Boolean)) ?? am(HALLEN) : am(HALLEN);
    case 'strom': return ist('rest', 'abschluss') ? ENERGIE : am(PLAETZE);
    case 'raeumung': return f.d.geraeumt && !ist('abschluss') ? am(SAMMEL) : f.d.befohlen ? TOR : davor(f.ort);
    case 'bahn': return stationVon(f.d.bahn) ?? davor(f.ort);
    default: return f.ort; // Gasse, Rohrbruch, Kälteanlage: genau dort
  }
}
const DECKE = { hand: 'handtuch', handFarbe: '#B4543C' }, TEE = { hand: 'glas', handFarbe: '#C98A3C' }, HANDY = { hand: 'handy' }, BRETT = { hand: 'klemmbrett' }, LAMPE = { hand: 'lampe' };

export const GAESTE = new Set(['gast', 'neugier', 'patient', 'mutter', 'vater', 'kind', 'kindbild', 'kindzwei']);
const SZENEN = {
  // 1. Verlorenes Kind: Kamera, dann jemand in Zivil, nie eine Durchsage
  kind({ f, F, ist, war, halb, nach, hilfe }) {
    const I = davor(f.ort), K = f.d.fund ? davor(von(f.d.fund)) : um(I, 40, 0), da = nach != null || ist('abschluss') || (ist('zusammen') && halb), wer = { bereitschaft: 'bereit', standard: 'dienst' }[f.wahl.schicken] ?? 'zivil', weint = f.wahl.schicken === 'standard' && ist('hin');
    F('mutter', 'mutter', um(I, 0, 1), da ? 'hält ihr Kind ganz fest' : war('schicken') ? 'hat gehört, dass es gefunden ist, und glaubt es noch nicht' : 'sieht in jede Richtung zugleich', { als: { bewegt: da ? null : 'wippt' } });
    F('vater', 'vater', um(I, 1.2, 1.5), da ? 'sagt nichts und putzt sich die Nase' : 'beschreibt zum dritten Mal die rote Jacke', { als: da ? {} : HANDY });
    F('info', 'info', um(I, -1.4, 0.4), da ? 'streicht die Suchmeldung durch' : 'gibt die Beschreibung leise an die Zentrale', { als: BRETT });
    if (ist('zusammen', 'abschluss') || nach != null) {
      const o = { tempo: KIND, marke: da ? 'da' : 'los', nah: da ? 12 : 0, start: K };
      F('kind', 'kind', um(I, 0.6, 1.2), da ? 'erzählt alles auf einmal' : 'läuft an der Hand mit', { ...o, als: { bewegt: da ? 'jubelt' : null } });
      if (nach == null || nach < 3) F(wer, 'helfer', um(I, -0.6, 2), da ? 'geht zwei Schritte zurück und lächelt' : 'geht so langsam wie das Kind', { ...o, leiter: true });
      return;
    }
    if (war('kamera')) F('kind', 'kind', K, weint ? 'weint, weil jemand in Uniform kommt' : hilfe ? 'zeigt euch einen Stein, den es gefunden hat' : ist('hin') ? 'hört zu' : 'steht ganz still und schaut allen Leuten auf die Knie', { als: { bewegt: weint ? 'wippt' : null } });
    if (ist('hin')) {
      F(wer, 'helfer', um(K, 1, 0.2), 'kniet sich hin, damit die Augen auf einer Höhe sind', { tempo: RENNT, haltung: 'sitzt', leiter: true });
      if (wer === 'dienst') { F('dienst', 'zweiter', um(K, 1.8, 0.8), 'nimmt die Kappe ab. Zu spät'); F('zivil', 'retterin', um(K, -1, 0.3), 'schiebt die Uniformen sanft beiseite', { tempo: RENNT }); }
    }
  },

  // 2. Bahnstillstand: Technik, Wasser für die Wartenden, Neustart oder Treppe
  bahn({ f, F, D, V, ist, war, nach, t, hilfe, frei }) {
    const St = stationVon(f.d.bahn) ?? davor(f.ort), H = haltAn(f.d.bahn, f.d.stelleNr) ?? St, T = frei((war('technik') && f.d.anBord && haltestelle(f.d.bahn, H, f.id)) || H, 12) ?? St, raus = f.d.evakuiert || war('evakuierung'), wasser = f.wahl.wasser === 'ja', ende = nach != null;
    F('info', 'bedienung', um(St, -1.2, 0.4), ende ? 'schreibt neue Zeitfenster aus' : ist('halt', 'durchsage') ? 'spricht ins Mikrofon: Bleiben Sie sitzen, wir sehen Sie' : 'hält den Hörer am Ohr und nickt', { als: BRETT, leiter: !ende });
    if (!ende || !raus) for (let i = 0; i < 5; i++) F('gast', `wartet${i}`, um(St, 1.4 + i * 0.95, 0.8 + (i % 2) * 0.5), wasser ? 'trinkt Wasser aus dem Zusatzbestand' : war('wasser') ? 'schaut auf die Uhr, dann auf die Bahn, dann auf euch' : 'wartet und schaut nach oben', { als: wasser ? { hand: 'glas', handFarbe: '#9fd0ea' } : i % 2 ? HANDY : {} });
    if (wasser) D('wasserkisten', 'kisten', um(St, -3.2, 1.4));
    if (war('technik')) {
      V('kart', 'kart', um(T, 2.6, 1.2), { seit: f.start + 1, tempo: FAEHRT });
      F('technik', 't0', um(T, -0.4, 0.7), ende && raus ? 'schraubt weiter, bis es stimmt' : 'leuchtet die Schiene ab', { tempo: RENNT, als: LAMPE, leiter: !raus }); F('technik', 't1', um(T, 0.8, 1), ist('neustart') ? 'zählt laut von drei herunter' : 'liest Zahlen von einem Kästchen ab', { tempo: RENNT, als: BRETT });
      D('werkzeug', 'werkzeug', um(T, 0.2, 1.7));
    }
    if (raus && !ist('neustart')) {
      const team = !haengtSelbst(f.d.bahn); // sitzt die Gruppe selbst im Zug, sind Steg und Team des Pakets bahnen schon da
      if (team && (!ende || nach < 6)) D('treppe', 'treppe', um(T, -2.6, 0.6)); else if (team) D('absperrung', 'zu', um(T, -2, 1.6));
      if (team) for (let i = 0; i < 4; i++) F('evak', `e${i}`, um(T, [-4.6, -1.4, -3.4, 0.2][i], [1.6, 0.4, 2.2, 1.8][i]), ['nimmt jeden an der Hand, der unten ankommt', 'öffnet Bügel für Bügel von Hand', 'zählt mit: Keiner bleibt sitzen', 'sagt jedem denselben Satz: Eine Stufe nach der anderen'][i], { tempo: RENNT, leiter: i === 0, weg: ende && nach > 6 });
      if (!ende) for (let i = 0; i < 6; i++) F('gast', `raus${i}`, um(St, -2 + i * 0.9, 2.4), hilfe ? 'hat eine Decke um und einen Tee in der Hand' : 'geht über Steg und Treppe hinunter', { strom: um(T, -4, 1.6), folge: i, als: hilfe ? TEE : DECKE });
      else for (let i = 0; i < 5; i++) F('gast', `raus${i}`, um(St, -2 + i, 2.4), ['erzählt es schon am Telefon, mit doppelter Höhe', 'lacht zu laut', 'will gleich noch einmal', 'trinkt den Tee in einem Zug', 'umarmt die Treppe'][i], { als: i ? TEE : HANDY });
      D('decken', 'decken', um(St, -3.4, 3)); D('absperrung', 'sperre', um(St, -0.2, 0.2));
    }
    if (ist('zeitfenster') || (ende && !raus)) F('gast', 'app', um(St, 6.4, 1.2), 'hat ein neues Zeitfenster auf dem Handy', { als: HANDY });
  },

  // 3. Medizinischer Notfall. Kein Blut, kein Witz über den Patienten: Zu sehen ist, wie viele Leute gleichzeitig das Richtige tun
  medizin({ f, F, D, V, ist, war, halb, nach, t, hilfe, um: m }) {
    const herz = f.d.befund === 'kritisch', noch = herz && !war('versorgung'); // Herzstillstand: Bis der Defibrillator geschockt hat, wird gedrückt
    const P = f.ort.karte === 'park' ? davor(f.ort) : f.ort, S1 = STATIONEN.find(s => s.name === f.mess?.station) ?? STATIONEN[naechste(STATIONEN, P)], ende = nach != null, weg = f.d.weg ?? f.wahl.transport, wagenDa = (f.mess?.nawSek ?? 150) / 60;
    const naw = ist('notarzt') || ist('luftrettung'), fort = ende || war('landung') || war('betreuung') || ist('station') || (ist('notarzt') && t > wagenDa + 4) || (ist('luftrettung') && t > wagenDa + 4), zuHeli = weg === 'luftrettung';
    if (!fort) { if (war('sanitaeter')) V('trage', 'liege', P, { steht: true }); F('patient', 'patient', um(P, 0.72, 0.12), noch ? 'bewegt sich nicht. Die um ihn herum schon' : war('sanitaeter') ? 'wird versorgt. Der Brustkorb hebt und senkt sich' : 'liegt da und atmet', { haltung: 'liegt' }); } // figuren.js legt den Körper links neben die Stelle
    if (!ende || nach < 4) F('info', 'helfer', noch ? um(P, -0.1, -0.45) : um(P, -1.6, 0.4), noch ? 'drückt fest und schnell auf den Brustkorb und zählt laut mit' : war('sanitaeter') ? 'hat das Richtige getan und merkt es erst jetzt' : 'hilft, bis Hilfe da ist: ansprechen, Atem prüfen, dableiben', { haltung: war('sanitaeter') && !noch ? 'steht' : 'sitzt', tempo: RENNT });
    if (ist('ersthelfer', 'sanitaeter', 'versorgung')) { F('dienst', 'defi', um(P, -2.6, 1.1), `hat Defibrillator Nr. ${f.mess?.defiNr ?? 1} geholt. ${!herz ? 'Er bleibt zu, zum Glück' : noch ? 'Er ist offen und sagt, was zu tun ist' : 'Er hat geschockt, das Herz schlägt wieder'}`, { tempo: RENNT, als: { hand: 'koffer', handFarbe: '#3CA050' } }); D('werkzeug', 'koffer', um(P, -0.5, 1.5)); }
    const sani = war('ersthelfer') && !fort;
    if (sani) { F('sani', 's0', um(P, noch ? 1 : 0.3, -0.7), noch ? 'löst beim Drücken ab, ohne Pause dazwischen' : 'misst, spricht, misst', { tempo: RENNT, haltung: ist('ersthelfer', 'sanitaeter') ? 'steht' : 'sitzt', leiter: true }); F('sani', 's1', um(P, 1.4, 0.2), 'hält die Hand und sagt, was als Nächstes kommt', { tempo: RENNT }); }
    if (sani) D('sichtschutz', 'schutz', um(P, 0, -1.6));
    // Wer dazugehört, steht nie allein daneben
    const mit = f.d.begleitung, B = ende || ist('betreuung', 'abschluss') ? um(P, 1.6, 1.4) : um(P, 2.1, 0.9);
    if (mit === 'mit Partner') F('vater', 'partner', B, war('betreuung') || ende ? 'bekommt ein Taxi, einen Tee und eine Telefonnummer' : 'lässt die andere Hand nicht los', { als: ende ? TEE : {} });
    if (mit === 'mit zwei Kindern') { F('kind', 'k0', B, hilfe ? 'baut mit euch einen Turm aus Bechern' : 'schaut nicht hin, weil jemand mit ihm redet'); F('kindzwei', 'k1', um(B, 0.8, 0.3), hilfe ? 'hat den Turm umgeworfen und lacht' : 'fragt, ob das ein richtiger Krankenwagen ist'); }
    if (mit !== 'allein' && (sani || war('betreuung') || ende)) F('zivil', 'betreut', um(B, 0.5, 1), mit === 'mit Partner' ? 'bleibt dabei und organisiert die Fahrt' : 'kniet bei den Kindern und bleibt, bis die Oma da ist', { haltung: 'sitzt', tempo: RENNT });
    if (mit === 'allein' && (war('betreuung') || ende)) F('zivil', 'betreut', um(P, 0.6, 0.6), 'telefoniert die Angehörigen durch, bis jemand abnimmt', { als: HANDY });
    if (sani) for (let i = 0; i < 3; i++) F('neugier', `n${i}`, um(P, 4.6 + i * 0.8, 1.6 + (i % 2) * 0.7), hilfe ? 'geht weiter. Es gibt hier nichts zu sehen' : 'bleibt stehen, obwohl es hier nichts zu gucken gibt', { weg: hilfe || naw, als: hilfe ? {} : HANDY });
    if (ist('station')) { const o = { seit: f.seit, tempo: GEHT, marke: halb ? 'an' : 'ab', nah: halb ? 14 : 0, halb: (t + (f.rest ?? 0)) / 2, start: P }; V('trage-voll', 'trage', S1, o); F('sani', 's0', um(S1, -0.9, 0.5), 'schiebt und schaut nur auf den Patienten', { ...o, leiter: true }); F('sani', 's1', um(S1, 0.9, 0.5), 'geht nebenher und redet weiter', o); }
    if (naw) {
      const ab = wagenDa + 4; V('notarzt', 'naw', um(P, 4.4, -0.6), { seit: f.seit, an: f.seit + wagenDa, tempo: SCHRITT, blau: true, kommt: TOR, geht: t > ab ? (zuHeli ? HELI : TOR) : null, gehtSeit: f.seit + ab });
      if (t > wagenDa && t < ab) { F('notarzt', 'arzt', um(P, 0.5, 1.1), 'fragt drei Dinge und weiß Bescheid', { tempo: RENNT, start: um(P, 3, 0.4) }); }
      F('dienst', 'gasse', um(P, 5.4, -1.4), 'macht dem Wagen eine Gasse frei', { als: { bewegt: 'winkt' } });
    }
    const d = f.d.landung == null ? -9 : m - f.d.landung; // Minuten seit der Landung
    if (zuHeli && (ist('luftrettung', 'landung') || (d > -9 && d < 8))) {
      V('feuerwehr', 'lf', um(HELI, 9, -6), { seit: f.seit, tempo: FAEHRT, blau: true, kommt: WACHE });
      F('feuer', 'f0', um(HELI, -7, 2), 'hält den Landeplatz frei', { tempo: RENNT, leiter: true }); F('feuer', 'f1', um(HELI, 6.5, 4), d < 0 ? 'weist mit beiden Armen ein' : 'duckt sich unter dem Wind der Rotoren', { tempo: RENNT, als: { bewegt: d < 0 ? 'winkt' : null } });
      D('strahler', 'l0', um(HELI, -5, -5)); D('strahler', 'l1', um(HELI, 5, -5)); D('absperrung', 'a0', um(HELI, 0, 8));
      if (d < 4 && (ist('landung') || d > 0)) V('notarzt', 'naw2', um(HELI, 7.4, -1.4), { steht: true, blau: true });
      if (d > 0.4 && d < 4) { F('notarzt', 'arzt', um(HELI, 2.4, 1.6), 'übergibt in vier Sätzen', { als: BRETT }); F('sani', 's0', um(HELI, 3.6, 2), 'schiebt die Trage bis unter die Tür'); V('trage-voll', 'trage', um(HELI, 3.4, 0.6), { steht: true }); }
      if (f.d.landung != null) V('heli', 'heli', HELI, { landung: f.d.landung, ab: f.d.landung + 5 });
    }
  },

  // 4. Schweres Gewitter: Bahnen zu, alle unter Dach
  gewitter({ f, F, D, ist, war, nach, hilfe }) {
    const ruhig = nach != null || war('freigabe') || ist('freigabe', 'anlauf'), zu = f.wahl.schliessen === 'schliessen' || war('raeumen');
    PLAETZE.forEach((p, i) => {
      const H = HALLEN[i], q = `p${i}`;
      if (ist('warnung', 'schliessen', 'beobachten', 'raeumen')) {
        for (let j = 0; j < 4; j++) F('gast', `${q}g${j}`, um(p, -2 + j * 1.5, 1 + (j % 2)), ist('beobachten') ? 'zählt die Sekunden zwischen Blitz und Donner' : ['zeigt nach oben', 'filmt eine Wolke', 'zieht die Kapuze fest', 'fragt, ob das noch vorbeizieht'][j], { als: j === 1 ? HANDY : j === 3 ? { hand: 'schirm' } : {} });
        F('dienst', `${q}d`, um(p, 0.4, -1), 'schaut auf die Blitzortung und dann nach oben', { als: HANDY, leiter: true });
      } else if (ist('leiten')) {
        F('dienst', `${q}d`, um(p, -1, 0.4), 'zeigt mit beiden Armen zur Halle', { als: { bewegt: 'winkt' }, leiter: true }); F('zivil', `${q}z`, um(H, 1.6, 1.4), 'hält die Tür auf', {});
        for (let j = 0; j < 5; j++) F('gast', `${q}g${j}`, H, hilfe ? 'läuft euch nach ins Trockene' : 'rennt ins Trockene', { strom: um(p, -2 + j * 0.7, 2), folge: j, tempo: RENNT * 0.8, als: j % 3 === 0 ? { hand: 'schirm' } : {} });
      } else if (!ruhig) { for (let j = 0; j < 4; j++) F('gast', `${q}g${j}`, um(H, -1.6 + j * 1.1, 0.8), ['wartet unter dem Vordach', 'wringt die Mütze aus', 'hört dem Donner zu wie einem Lied', 'hat einen Poncho geschenkt bekommen'][j]); F('zivil', `${q}z`, um(H, 3, 1.2), 'verteilt Ponchos. Umsonst', { als: DECKE, leiter: true }); D('decken', `${q}k`, um(H, 4, 1.4)); }
    });
    for (const [i, name] of (f.d.aussen ?? []).entries()) {
      const St = stationVon(name); if (!St || !zu) continue;
      if (!ruhig) { D('absperrung', `b${i}`, um(St, 0, 0.6)); F('info', `b${i}`, um(St, 1.6, 0.9), 'sagt jedem denselben Satz: Dreißig Minuten nach dem letzten Blitz', {}); }
      else if (nach == null || nach < 5) F('info', `b${i}`, um(St, 0.4, 0.8), 'wischt Sitze trocken, einen nach dem anderen', { als: { hand: 'handtuch', handFarbe: '#9fd0ea' } });
    }
  },

  // 5. Stromausfall: Generator, Reihenfolge, hängende Züge
  strom({ f, F, D, V, ist, war, nach, hilfe, frei }) {
    const da = nach != null || war('rest') || ist('rest', 'abschluss'), E = ENERGIE;
    F('technik', 'g0', um(E, 0.4, 1), da ? 'schaltet die Generatoren ab und hört die Stille' : f.wahl.reihenfolge === 'alles' && ist('lastabwurf') ? 'drückt die Sicherung wieder hinein und sagt nichts dazu' : 'steht am Generator und hört, ob er rund läuft', { tempo: RENNT, als: LAMPE, leiter: true }); F('technik', 'g1', um(E, 1.8, 1.4), 'ruft Zahlen vom Trafo herüber', { tempo: RENNT, als: BRETT });
    if (!da) { D('pumpe', 'gen', um(E, 3.2, 0.4), { rauch: 0.5, wackelt: true }); D('strahler', 'licht', um(E, -0.8, 1.8), { an: true }); }
    PLAETZE.forEach((p, i) => { if (da) return; F('dienst', `d${i}`, um(p, 0, -0.6), 'steht mit der Lampe da, wo es am dunkelsten ist', { als: LAMPE, leiter: true }); for (let j = 0; j < 3; j++) F('gast', `p${i}g${j}`, um(p, -1.6 + j * 1.5, 1.2), ['leuchtet mit dem Handy', 'sucht den Lichtschalter für einen ganzen Park', hilfe ? 'geht dem Licht nach, das ihr tragt' : 'bleibt stehen, bis es wieder hell wird'][j], { als: HANDY }); });
    for (const [i, z] of (f.d.haengt ?? []).entries()) {
      const T = haltAn(z.bahn, z.stelle), St = stationVon(z.bahn); if (!T || !St) continue; const A = frei(T, 12) ?? St;
      if (f.wahl.zuege === 'evakuieren' && (ist('evakuierung') || (war('evakuierung') && !da))) { D('treppe', `tr${i}`, um(A, -2.6, 0.6)); F('evak', `ev${i}`, um(A, -4, 1.8), 'holt einen nach dem anderen herunter', { tempo: RENNT, als: LAMPE, leiter: true }); for (let j = 0; j < 4; j++) F('gast', `z${i}g${j}`, um(St, j, 2), 'geht mit einer Decke um die Schultern zur Station', { strom: um(A, -4, 1.4), folge: j, als: DECKE }); }
      else if (!da) { F('info', `r${i}`, um(A, 0, 1), f.wahl.zuege === 'warten' ? 'reicht Decken hinauf und redet über das Wetter' : 'ruft hinauf: Bügel zu lassen, wir sind da', { als: f.wahl.zuege === 'warten' ? DECKE : LAMPE }); if (f.wahl.zuege === 'warten') D('decken', `k${i}`, um(A, 1.4, 1.2)); }
    }
    if (nach != null && nach < 8) F('gast', 'jubel', um(PLAETZE[0], 0, 1), 'klatscht für eine Glühbirne', { als: { bewegt: 'jubelt' } });
  },

  // 6. Rohrbruch, unten im Gang
  rohrbruch({ f, F, D, V, ist, war, nach, t, hilfe, um: m }) {
    const P = f.ort, st = PARK.gaenge.stuecke[f.d.stueck], r = st ? richtung(st, P) : [1, 0], zu = f.wahl.sperren === 'sperren' || war('wann'), trocken = nach != null || ist('freigabe', 'abschluss'), alt = m - f.start, still = war('ventile') && !ist('ventile');
    const gross = trocken ? 0.8 : ist('reparatur', 'warten') ? Math.max(1.4, 4 - (m - f.seit) * (hilfe ? 0.25 : 0.08)) : Math.min(5, 1.2 + alt * 0.9) * (hilfe ? 0.7 : 1);
    D('wasser', 'pfuetze', P, { r: gross, richtung: r }); if (!still && !trocken && !(hilfe && ist('ventile'))) D('strahl', 'strahl', entlang(P, r, 0, -1.6));
    if (!trocken) D('warnlicht', 'warn', entlang(P, r, -2, -1.8));
    F('technik', 't0', entlang(P, r, -1.4, 0.6), ist('sensor', 'ventile') ? 'dreht am Schieber, mit beiden Füßen im Wasser' : ist('reparatur') ? 'setzt das neue Rohr an' : ist('warten') ? 'zieht die Schelle noch einmal nach' : trocken ? 'legt das Ohr an das neue Rohr' : 'misst, wie hoch es steht', { tempo: RENNT, leiter: true }); F('technik', 't1', entlang(P, r, 1.4, 0.7), ist('reparatur') ? 'reicht Schrauben und zählt sie' : 'hält die Lampe', { tempo: RENNT, als: LAMPE });
    if (ist('reparatur')) { F('technik', 't2', entlang(P, r, 2.6, -0.3), 'steht an der Pumpe'); D('pumpe', 'pumpe', entlang(P, r, 3.6, 0.5), { wackelt: true }); D('strahler', 'licht', entlang(P, r, -3.2, 0.9), { an: true }); if (m - f.seit < 60) D('rohr', 'rohr', entlang(P, r, 0.2, -0.7), { richtung: r }); }
    if (war('sperren') && zu && nach == null) for (const s of [-1, 1]) { D('absperrung', `a${s}`, entlang(P, r, s * 6.5)); D('umleitung', `u${s}`, entlang(P, r, s * 7.6, 1)); }
    if (f.wahl.sperren === 'offen' && !ist('warten', 'reparatur') && nach == null) { V('kart', 'panne', entlang(P, r, 2, 0.2), { seit: f.seit, tempo: FAEHRT, nass: true }); F('info', 'fahrer', entlang(P, r, 3.4, 0.9), 'schiebt ein Elektrokart durchs Wasser und sagt dabei wenig'); }
    if (nach != null) { D('luefter', 'l0', entlang(P, r, -3, 0.8)); D('luefter', 'l1', entlang(P, r, 3, 0.8)); }
  },

  // 7. Ausfall einer Kälteanlage: unten steht eine Maschine, oben darf keiner etwas merken
  kaelte({ f, F, D, ist, war, nach, hilfe }) {
    const alle = ORTE['park-gaenge.kaeltezentrale'].spots.geraet.filter(g => g[2] === 'kaeltemaschine'), xs = [...new Set(alle.map(g => g[0]))], nr = f.d.anlage === 'B' ? 1 : 0, teil = n => alle.filter(g => g[0] === xs[n]), mein = teil(nr).map(([x, y]) => ({ karte: 'park-gaenge', x, y })), dort = teil(1 - nr).map(([x, y]) => ({ karte: 'park-gaenge', x, y })), A = mein[1], laeuft = nach != null || ist('probelauf', 'abschluss');
    F('technik', 't0', um(A, -0.8, 2), laeuft ? 'legt die Hand auf die Maschine wie auf ein Pferd' : ist('reparatur') ? 'hebt den alten Verdichter heraus' : ist('warten') ? 'schreibt auf, was die Nacht bringen muss' : 'horcht an der Anlage. Sie sagt nichts', { tempo: RENNT, leiter: true }); F('technik', 't1', um(A, 0.8, 2.1), ist('reparatur') ? 'hat den neuen Verdichter im Arm' : 'liest die andere Anlage ab', { tempo: RENNT, als: BRETT });
    if (laeuft) for (const [i, o] of mein.entries()) D('frost', `f${i}`, um(o, 0.6, -0.4), { stark: 0.7 }); else { D('warnlicht', 'warn', um(mein[0], 1.6, -1)); D('werkzeug', 'w', um(A, -1.8, 1.8)); if (ist('reparatur')) D('strahler', 'licht', um(A, 2, 1.8), { an: true }); }
    for (const [i, o] of dort.entries()) D('frost', `d${i}`, um(o, 0.6, -0.4), { stark: laeuft ? 0.7 : 1.5 });
    const H = spot('park-polarhalle.lichtung', 'treff') ?? spot('park-polarhalle.eis-warte', 'treff') ?? { karte: 'park-polarhalle', x: 40, y: 12 }, grad = f.mess?.halleGrad ?? 13, warm = !laeuft && (grad > 13 || ist('doppelt', 'warten'));
    F('info', 'halle', H, `hält ein Thermometer in die Luft: ${String(grad).replace('.', ',')} Grad`, { als: BRETT }); if (warm && !hilfe) for (let i = 0; i < 4; i++) D('tropfen', `t${i}`, um(H, -3 + i * 2, -1.5), { i }); if (warm) D('luefter', 'hl', um(H, 2.4, 0.4), { an: true });
  },

  // 8. Überfüllte Gasse: umlenken, Zufluss sperren, abfließen lassen
  gasse({ f, F, D, ist, war, nach, t, hilfe }) {
    const P = f.ort, W = PARK.wege[f.d.weg], r = W ? richtung(W.linie, P) : [1, 0], voll = ist('messung', 'umleiten', 'gedraenge', 'lenken'), dauer = 12;
    const rest = nach != null || ist('aufheben') ? 2 : voll ? 15 : Math.max(2, Math.round(15 * (1 - t / dauer * (hilfe ? 1.5 : 1))));
    for (let i = 0; i < 15; i++) if (i < rest) F('gast', `g${i}`, entlang(P, r, ((i % 5) - 2) * 0.95 + (Math.floor(i / 5) % 2) * 0.4, (Math.floor(i / 5) - 1) * 0.95), voll ? ['steht', 'steht auch', 'hält die Tasche vor den Bauch', 'fragt, warum es nicht weitergeht', 'hat sein Eis über dem Kopf in Sicherheit gebracht'][i % 5] : 'kommt wieder vorwärts', { als: voll ? (i % 5 === 4 ? { hand: 'eis' } : i % 4 === 0 ? { bewegt: 'wippt' } : {}) : {}, eng: true });
      else if (i < rest + 4) F('gast', `g${i}`, entlang(P, r, i % 2 ? 26 : -26), 'geht den Umweg und ist schneller', { weg: true });
    if (ist('lenken', 'abfluss', 'aufheben') || (nach != null && nach < 3)) for (const s of [-1, 1]) {
      F('dienst', `d${s}`, entlang(P, r, s * 5.4, 0.6), 'winkt mit dem ganzen Arm: hier herum', { tempo: RENNT, als: { bewegt: 'winkt' }, leiter: true }); F('zivil', `z${s}`, entlang(P, r, s * 4.6, -0.8), 'sagt leise: Zwei Schritte zurück, dann geht es', { tempo: RENNT }); D('umleitung', `u${s}`, entlang(P, r, s * 6.2, -0.6), { links: s > 0 }); D('absperrung', `a${s}`, entlang(P, r, s * 6, 0.4));
    }
    if (ist('messung', 'umleiten')) F('zivil', 'mitte', entlang(P, r, 3.4, 0), 'zählt Köpfe und gibt die Zahl leise durch', { als: HANDY, leiter: true });
    if (ist('gedraenge')) F('zivil', 'mitte', entlang(P, r, 3.4, 0), 'macht mit beiden Armen eine Lücke', { leiter: true });
  },

  // 9. Räumung: nachsehen, Rot, alle hinaus, zählen, wieder herein
  raeumung({ f, F, D, V, ist, war, nach, t, hilfe, frei }) {
    const P = f.d.befohlen ? um(TOR, -8, 3) : davor(f.ort), ende = nach != null, burger = /Kesselhaus/.test(f.ort.name), echt = f.d.echt !== false && !f.d.befohlen, rot = f.d.geraeumt, auf = ende || ist('abschluss'), brennt = echt && !auf && !war('leer');
    if (!auf && !f.d.befohlen) D('rauch', 'rauch', um(f.ort, 0.2, -1.9), { stark: brennt ? (war('erkundung') ? 1.6 : 0.8) : ist('kontrolle', 'leer', 'danach') || !echt ? 0.3 : 0.8, warm: brennt && war('erkundung') });
    if (!f.d.befohlen && (!ende || nach < 4)) F('info', 'koch', um(P, 2, 1.2), auf ? 'geht nachsehen, was von der Küche übrig ist' : 'steht vor der Tür und zählt die Kollegen: alle da', { als: { bewegt: null } });
    if (war('erkundung') && !war('rot') || ist('rot')) { F('bereit', 'b0', um(P, -0.6, 0.8), war('entwarnung') ? (burger ? 'hält etwas Schwarzes hoch, das einmal ein Burger war' : 'kommt heraus und schüttelt den Kopf: nur Dampf') : 'geht mit Maske hinein und kommt wieder heraus', { tempo: RENNT, leiter: true, als: war('entwarnung') && burger ? { hand: 'teller', handFarbe: '#28282F' } : {} }); F('bereit', 'b1', um(P, 0.8, 1.2), 'meldet, was er sieht, und nur das', { tempo: RENNT }); V('kart', 'kart', um(P, -3, 2), { seit: f.start + 1, tempo: FAEHRT }); }
    // „Nur diese Welt“: lage.js schließt die Tore dieser Welt, buehne.js stellt an jedes geschlossene Tor Absperrung und Posten
    if (!rot && !(ende && f.d.geraeumt)) return;
    const hinaus = ist('rot', 'raeumung'), leer = war('kontrolle') && !auf;
    if (!ende || nach < 6) { V('feuerwehr', 'lf', um(P, -4, 3.2), { seit: f.d.rotAb ?? f.seit, tempo: FAEHRT, blau: !auf, kommt: f.d.befohlen ? um(TOR, 0, 60) : TOR }); F('feuer', 'f0', um(P, -1, 1.4), auf ? 'rollt den Schlauch auf' : brennt ? 'geht hinein, als wäre es ein Büro' : f.d.befohlen ? 'fragt, wo es brennt. Nirgends, sagen alle' : 'lüftet und misst noch einmal nach', { tempo: RENNT, leiter: true }); F('feuer', 'f1', um(P, 0.4, 2), 'hält das Funkgerät und wiederholt jeden Satz', { tempo: RENNT }); if (!f.d.befohlen) D('luefter', 'l', um(P, 1.2, 0.2), { an: true }); V('polizei', 'pol', um(TOR, 4, 5), { seit: f.d.rotAb ?? f.seit, tempo: FAEHRT, blau: !auf, kommt: um(TOR, 0, 60) }); F('polizei', 'p0', um(TOR, 2, 3), 'hält die Straße frei', { tempo: RENNT }); }
    PLAETZE.forEach((p, i) => {
      if (hinaus) { F(i % 2 ? 'zivil' : 'dienst', `w${i}`, um(p, 0, -1), 'geht rückwärts vor allen her und redet ruhig', { als: { bewegt: 'winkt' }, leiter: true }); const Z = [TOR, SAMMEL[0], SAMMEL[1], SAMMEL[2]][i], l = Math.hypot(Z.x - p.x, Z.y - p.y) || 1, z = frei(um(p, (Z.x - p.x) / l * 26, (Z.y - p.y) / l * 26), 12) ?? Z; for (let j = 0; j < 6; j++) F('gast', `w${i}g${j}`, z, ['geht. Rennen ist nicht nötig', 'hat das Getränk mitgenommen', 'trägt zwei Jacken und ein Kind, das nicht seins ist', 'zählt die eigenen Leute', 'fragt, ob das zum Programm gehört', 'schließt sich an'][j], { strom: um(p, (j % 3) - 1, 1 + (j % 2)), folge: j }); }
      else if (leer && ist('kontrolle')) { F('evak', `w${i}`, um(p, 0, 0), 'schaut hinter jede Bank. Dann in jede Toilette', { tempo: RENNT, leiter: true }); F('evak', `v${i}`, um(p, 2.4, 1), 'ruft: Ist hier noch jemand? Es ruft nichts zurück', { tempo: RENNT }); }
    });
    if (war('raeumung') && !auf) SAMMEL.forEach((p, i) => {
      D('pavillon', `z${i}`, um(p, -3.4, 0.4)); F('evak', `s${i}`, um(p, -0.6, 0), hilfe ? 'schreibt eure Zahl ab und unterstreicht sie' : 'zählt, verzählt sich, zählt neu', { als: BRETT, leiter: true });
      const n = ist('raeumung') ? Math.min(9, 2 + Math.floor(t * 1.4)) : 9; for (let j = 0; j < n; j++) F('gast', `s${i}g${j}`, um(p, -1.6 + (j % 5) * 1.05, 1.6 + Math.floor(j / 5) * 1.1), ['wartet', 'macht ein Foto vom leeren Park', 'teilt Kekse', 'ruft zu Hause an, bevor es zu Hause anruft', 'lernt die Leute aus der Schlange kennen'][j % 5], { als: j % 5 === 1 || j % 5 === 3 ? HANDY : hilfe ? TEE : {} });
    });
    if (auf) for (let j = 0; j < 7; j++) F('gast', `h${j}`, um(PLAETZE[0], (j % 4) - 1, 2), 'rennt zurück in den Park, als wäre nichts gewesen', { strom: um(TOR, (j % 4) - 1, 2), folge: j, tempo: RENNT * 0.8 });
  },
};

/** Ein laufender Fall (nach: null) oder einer, der eben vorbei ist (nach: Minuten seit dem Ende). */
export function szene(f, S) {
  const leute = [], dinge = [], fahrten = [], ids = ABLAEUFE[f.art].schritte.map(s => s.id), n = ids.indexOf(f.schritt), t = Math.max(0, S.um - (f.seit ?? S.um)), id = f.id, frei = S.frei ?? (o => o);
  const gewesen = new Set((f.verlauf ?? []).map(v => v.id));
  const F = (rolle, key, o, tut, x = {}) => leute.push({ rolle, key: `${id}:${key}`, fall: id, karte: o.karte, x: o.x, y: o.y, tut, ...x });
  const D = (form, key, o, x = {}) => dinge.push({ form, key: `${id}:${key}`, karte: o.karte, x: o.x, y: o.y, ...x });
  const V = (form, key, o, x = {}) => fahrten.push({ form, key: `${id}:${key}`, karte: o.karte, x: o.x, y: o.y, ...x });
  const nach = S.nach ?? null, schritt = f.schritt;
  // ist: der laufende Schritt · war: Dieser Schritt hat schon begonnen (auch wenn er noch läuft)
  SZENEN[f.art]({ f, F, D, V, t, um: S.um, nach, hilfe: !!S.hilfe, frei, ist: (...l) => nach == null && l.includes(schritt), war: s => (nach != null ? (gewesen.size ? gewesen.has(s) : true) : gewesen.has(s) || (gewesen.size === 0 && ids.indexOf(s) <= n)), halb: f.rest != null && t > 0 && t >= f.rest });
  if (nach == null && !leute.some(q => q.leiter)) { const q = leute.find(q => !GAESTE.has(q.rolle)); if (q) q.leiter = true; } // wer die offene Frage stellt: immer jemand vom Personal
  return { leute, dinge, fahrten };
}

// ---------- Am Tag danach ----------
// Was die Entscheidung von gestern heute gekostet oder gebracht hat, steht von 9 bis 18 Uhr am Ort: Leute, die etwas zu erzählen haben, und was liegen geblieben ist.
// [Rolle, Versatz, was er tut, was er sagt, Haltung und Hand] · dinge: [Form, Versatz]
const gut = a => a.urteil === 'sauber';
// Was die Simulation am Tag danach verlangt (folge in ablaeufe.js: doppelte Besetzung, Überstunden, verdorbene Ware, neues Eis), gibt es nur nach „verschleppt“. Nach „holprig“ wird nur geredet
const spaet = a => a.urteil === 'verschleppt', NOTIZ = { als: BRETT };
const aufsicht = satz => ['aufsicht', [1.8, 1], 'fordert doppelte Besetzung', `Bis zwölf Uhr doppelt besetzt. ${satz}`, NOTIZ];
const TAGDANACH = {
  kind: a => (a.wahl.schicken === 'standard' ? { leute: [['kind', [0, 1], 'versteckt sich, sobald eine Uniform vorbeikommt', 'Die mit den Kappen sollen mich nicht mehr finden. Ich finde mich jetzt selbst.'], ['mutter', [1, 0.6], 'erklärt, dass Uniformen auch nett sein können', 'Sie haben es gut gemeint. Beim nächsten Mal bitte jemand ohne Funkgerät und Gürtel.']] }
    : gut(a) ? { leute: [['kindbild', [0, 1], 'hat ein Bild gemalt', a.hilfe ? 'Das seid ihr. Ihr habt drei Beine, weil mir der Stift ausgerutscht ist.' : 'Das ist die Frau, die mich gefunden hat. Sie hatte gar keine Uniform. Sie war einfach da.'], ['mutter', [1, 0.6], 'bringt Kuchen für die Information', 'Kein Lautsprecher, kein Aufruhr. Ich wusste gar nicht, dass es so leise gehen kann.']] }
      : { leute: [['vater', [0, 0.8], 'füllt einen Beschwerdezettel aus', 'Es stand zu lange allein. Ich schreibe das auf. Zwei Seiten hat der Zettel, ich brauche drei.', { als: { hand: 'klemmbrett' } }], ['mutter', [1.2, 0.8], 'hält das Kind an einer Leine aus zwei Händen', 'Es geht ihm gut. Mir geht es morgen wieder gut.'], ['kind', [1.8, 1.2], 'will Karussell fahren', 'Ich war gar nicht weg. Ihr wart weg.']] }),
  bahn: a => (a.wahl.weiter === 'evakuierung' || a.d.evakuiert ? { leute: [['technik', [0, 0.8], spaet(a) ? 'hat hier übernachtet und trinkt den dritten Kaffee' : 'geht die Strecke noch einmal zu Fuß ab', spaet(a) ? 'Sechzehn Überstunden. Die Schraube war so klein. Ich zeige sie Ihnen. Ich habe sie noch.' : gut(a) ? 'Alle heil herunter, keiner hat gedrängelt. Heute laufe ich jeden Meter ab, dann fährt sie.' : a.wahl.weiter === 'neustart' ? 'Erst wollte sie nicht anspringen, dann mussten alle über die Treppe. Heute laufe ich jeden Meter ab, dann fährt sie.' : 'Es hat gedauert, bis einer gesagt hat, was passieren soll. Heute laufe ich jeden Meter ab, dann fährt sie.', { als: { hand: spaet(a) ? 'krug' : 'klemmbrett' } }], ['gast', [1.6, 1.2], 'will genau diese Bahn noch einmal', a.wahl.wasser === 'nein' ? 'Lange gewartet, ohne einen Schluck Wasser. Und wissen Sie was? Ich bin wieder da. Mit eigener Flasche.' : 'Ich bin gestern über die Treppe heruntergekommen. Das war der beste Teil.']], dinge: [['aushang', [-1.6, 0.8]], ['werkzeug', [0.8, 1.2]]] }
    : { leute: [['gast', [0, 1], 'steht als Erster an', a.wahl.wasser === 'nein' ? 'Gestern standen wir hier trocken. Heute habe ich Wasser dabei und eine Meinung.' : 'Sie stand, sie bekam einen Schubs, sie fuhr. So starte ich morgens auch.'], ['info', [1.4, 0.8], 'sagt jedem ungefragt, dass alles geprüft ist', 'Heute Morgen lief sie leer, Runde um Runde. Uns ist schwindlig. Vom Zusehen.']] }),
  medizin: a => { // Der Hubschrauber, wo ein Wagen gereicht hätte, kostet keine Zeit. Zu wenig bestellt oder zu spät entschieden kostet fünf Minuten
    const wer = a.d.begleitung === 'mit Partner' ? 'vater' : 'mutter', zuViel = !gut(a) && !spaet(a) && a.wahl.transport === 'luftrettung' && a.d.befund !== 'kritisch', BLUMEN = { als: { hand: 'blumen', handFarbe: '#E5543C' } }, ZEITUNG = { als: { hand: 'zeitung' } };
    if (zuViel) return { leute: [[wer, [0, 0.8], 'wartet auf jemanden von der Leitung', 'Es ist gut ausgegangen. Ein Wagen hätte gereicht, sagen die Ärzte. Lieber so herum als andersherum. Danke.', BLUMEN], ['presse', [2, 1.2], 'schreibt mit', 'Eine Zeitung. Meine Frage: Musste es gleich der Hubschrauber sein? Solange er hier stand, stand er nirgends sonst.', ZEITUNG]] };
    if (!gut(a)) return { leute: [[wer, [0, 0.8], 'wartet auf jemanden von der Leitung', 'Es ist gut ausgegangen. Aber es waren fünf Minuten zu viel. Das wollte ich sagen, und jetzt habe ich es gesagt.', BLUMEN], ['presse', [2, 1.2], 'schreibt mit', 'Eine Zeitung. Welche, ist egal, wir schreiben alle dasselbe: Hat die Leitung gezögert?', ZEITUNG]] };
    return { leute: [[wer, [0, 0.8], 'wartet auf jemanden von der Leitung', { station: 'Zwei Stunden Station, ein Pflaster, ein Tee. Heute Abend geht es wieder nach Hause. Danke. Mehr wollte ich nicht sagen.', notarzt: 'Aus dem Krankenhaus darf ich etwas ausrichten: Es geht aufwärts, und das Essen ist schlechter als hier.', luftrettung: 'Die Ärzte sagen, der Hubschrauber war die richtige Entscheidung. Ich sage das jetzt jedem, der hier arbeitet.' }[a.wahl.transport] ?? 'Es geht aufwärts. Danke.', BLUMEN],
      ['sani', [1.6, 1], 'füllt den Koffer auf', a.hilfe ? 'Sie haben gestern Platz gemacht. Das ist mehr, als die meisten schaffen.' : 'Unter drei Minuten von der Meldung bis zur Hand am Puls. Dafür laufen wir jeden Morgen.']] };
  },
  gewitter: a => ({ platz: true, ...(gut(a) ? { leute: [['gast', [0, 1], 'trägt noch den Poncho von gestern', 'Den gab es umsonst. Ich ziehe ihn nicht mehr aus.', { als: { hand: 'handtuch', handFarbe: '#F2C94C' } }], ['dienst', [1.6, 0.6], 'hängt Ponchos zum Trocknen auf', 'Zu, bevor der erste Tropfen fiel. So steht es im Buch, und so war es ausnahmsweise auch.']], dinge: [['decken', [2.6, 1]]] }
    : spaet(a) ? { leute: [aufsicht('Sie haben gewartet, als es blitzte. Ich zähle mit.'), ['dienst', [0, 1], 'steht hier, weil die Aufsicht es will', 'Doppelte Besetzung. Der eine passt auf, der andere passt auf den einen auf.'], ['dienst', [0.9, 1.2], 'steht daneben', 'Ich bin der andere.']], dinge: [['aushang', [-1.4, 0.8]]] }
      : { leute: [['gast', [0, 1], 'schreibt eine Bewertung', 'Ich saß noch in der Bahn, als es blitzte. Das kommt da jetzt hinein. Mit drei Ausrufezeichen.', { als: HANDY }], ['dienst', [1.6, 0.6], 'schaut heute öfter nach oben', 'Zu lange gewartet. Passiert ist nichts. Heute schaue ich schon bei der ersten Wolke.']], dinge: [['decken', [2.6, 1]]] }) }),
  strom: a => {
    const falsch = a.wahl.reihenfolge === 'bahnen' || a.wahl.reihenfolge === 'alles', satz = spaet(a) ? 'Zu lange auf Batterie. Das Licht kam wieder, die Kühlung kam zu spät. Hinten stehen die Kisten, schauen Sie nicht hinein.' : { bahnen: 'Zuerst die Züge, hieß es. Die Generatoren tragen keine Züge. Sechs Minuten später waren wir wieder beim Plan.', alles: 'Alles zugleich, das waren vier Sekunden Licht. Danach acht Minuten keins. Ich habe die vier genossen.' }[a.wahl.reihenfolge] ?? 'Erst Medizin, Kälte, Hotels. Kein Eis geschmolzen, kein Gast gefroren. Die Bahnen haben gewartet, die können das.';
    return { energie: true, leute: [['technik', [0.4, 1], 'streichelt den Trafo', satz, NOTIZ],
      ...(spaet(a) ? [['koch', [3, 1.2], 'sortiert aus, was warm geworden ist', 'Die Frischware von einem ganzen Tag. Der Kaviar war zum Glück nie da.']] : falsch ? [['koch', [3, 1.2], 'misst jede Kiste einzeln nach', 'Die Kühlung kam später dran als geplant. Ich messe jede Kiste. Bis jetzt ist alles kalt, am meisten ich.']]
        : gut(a) ? [] : [['gast', [3, 1.2], 'saß gestern im stehenden Zug', a.wahl.zuege === 'warten' ? 'Wir haben oben gewartet, bis der Strom wiederkam. Mit Decke. Ich kenne jetzt jede Schraube beim Vornamen.' : 'Erst ging das Licht aus, dann hat lange keiner etwas gesagt. Ich rege mich nicht auf. Ich schreibe es nur auf.']])], dinge: spaet(a) || falsch ? [['ware', [4.2, 1.2]]] : [] };
  },
  rohrbruch: a => ({ leute: [['technik', [0, 0.8], a.wahl.wann === 'nachts' ? 'hat Ringe unter den Augen und ein neues Rohr' : 'kontrolliert die Schweißnaht', a.wahl.wann === 'nachts' ? 'Nach Parkschluss angefangen, anderthalb Stunden. Abends ist es hier unten sehr still. Bis das Wasser kommt.' : 'Anderthalb Stunden, ein Rohr, trocken. Es ist das blankste Stück im ganzen Gang.', { als: { hand: 'klemmbrett' } }], ...(a.wahl.sperren === 'offen' ? [['info', [2, 1], 'trocknet Batterien', 'Ein Kart war zu nass zum Fahren. Es fährt wieder. Es quietscht jetzt nur in Kurven und auf Geraden.']] : [])], dinge: [['luefter', [-1.6, 0.6]], ...(a.wahl.sperren === 'offen' ? [['pumpe', [3.2, 0.8]]] : [['rohr', [1.6, 1.4]]])] }),
  kaelte: a => ({ leute: [['technik', [0, 2.2], a.wahl.auftrag === 'nachts' ? 'gähnt in die kalte Luft' : 'poliert den neuen Verdichter', spaet(a) ? 'Sie läuft. Die Eisbar bekommt neues Eis, das alte ist jetzt Trinkwasser.' : a.d.warm ? 'Erst stand die eine, dann auch die andere. Siebzehn Grad in der Halle. Die Eisbar hatte zu, der Eisbär aus Gips hat geschwitzt.'
    : a.wahl.auftrag === 'nachts' ? 'Bis Parkschluss hing alles an einer Maschine. Ich habe neben ihr gestanden. Wir duzen uns jetzt.' : 'Beide laufen. Dreizehn Grad in der Halle, minus fünf in der Bar. Der Eisbär aus Gips friert auch.']], dinge: [['werkzeug', [1.4, 2]]] }),
  gasse: a => (a.wahl.umleiten === 'abwarten' ? { leute: [['gast', [0, 0.8], 'misst die Gasse mit den Armen aus', 'Hier stand ich gestern zwanzig Minuten. Ich kenne jetzt vier Leute und einen Regenschirm von sehr nah.'], ['dienst', [1.6, 0.8], 'steht jetzt immer hier', 'Heute zähle ich mit. Ab vierzig rufe ich an, nicht erst ab vierhundert.', { als: { hand: 'klemmbrett' } }]] }
    : { leute: [['gast', [0, 0.8], 'nimmt freiwillig den Umweg', a.hilfe ? 'Sie haben mir gestern den Weg gezeigt. Der Umweg ist schöner. Sagen Sie es keinem.' : 'Der Umweg ist schöner. Sagen Sie es keinem.']], dinge: [['umleitung', [1.6, 0.4]]] }),
  raeumung: a => (a.d.geraeumt && a.wahl.ausloesen === 'bereich' ? { leute: [['feuer', [0, 1], 'schaut sich die Stelle noch einmal bei Tag an', 'Erst nur diese Welt zugemacht. Vier Minuten später stand der Rauch nebenan. Dann doch alle hinaus. Beim nächsten Mal gleich.'], spaet(a) ? aufsicht('Vier Minuten sind bei Rauch viel.') : ['gast', [1.8, 1], 'schreibt eine Bewertung', 'Ich stand am Tor, da kam der Rauch herüber. Vier Minuten später durften wir auch gehen. Das steht jetzt da drin.', { als: HANDY }]], dinge: [['luefter', [-1.4, 0.8]], ['ware', [-3.8, 1.8]]] }
    : a.d.geraeumt ? { leute: [['feuer', [0, 1], 'bringt den Bericht vorbei', a.hilfe ? 'Vier Sammelplätze, vier Zahlen, alle richtig. Eine davon war von Ihnen.' : 'Der ganze Park draußen, keiner gerannt. Das zeigen wir jetzt in der Schulung.', NOTIZ], gut(a) ? ['gast', [1.6, 1.2], 'hat gestern neue Leute kennengelernt', 'Sammelplatz Süd, zweite Reihe. Wir treffen uns heute wieder. Freiwillig.'] : spaet(a) ? aufsicht('Es hat zu lange gedauert, bis jemand etwas gesagt hat.') : ['gast', [1.8, 1], 'schreibt eine Bewertung', a.d.echt === false ? 'Alle hinaus, und gebrannt hat nichts. Mein Platz in der Schlange war weg. Das schreibe ich.' : 'Erst hieß es warten, dann hieß es gehen. Genau so schreibe ich es.', { als: HANDY }]], dinge: [['luefter', [-1.4, 0.8]]] }
    : { leute: [['koch', [0, 1], 'hat die Abluft jetzt an', /Kesselhaus/.test(a.ort.name) ? 'Es waren Burger. Es riecht noch nach Fehler, aber es brennt nichts.' : 'Es war nur Dampf. Der Melder ist neu, der alte hat nichts falsch gemacht.'], ...(spaet(a) ? [aufsicht('Der Melder stand an, und keiner sah nach.')] : [])], dinge: [['aushang', [1.6, 0.8]]] }),
};
export function nachtag(a) {
  const T = TAGDANACH[a.art](a), o = T.platz ? PLAETZE[naechste(PLAETZE, a.ort)] : T.energie ? ENERGIE : a.art === 'kaelte' ? { karte: 'park-gaenge', x: 379.8, y: 304 } : a.art === 'bahn' && a.d.bahn ? stationVon(a.d.bahn) : davor(a.ort), id = `g${a.id}`;
  const r = a.art === 'rohrbruch' && gangRichtung(o), hin = ([dx, dy]) => (r ? entlang(o, r, dx, dy - 0.8) : um(o, dx, dy)); // unten im Gang der Länge nach, sonst läge es in der Wand
  return { leute: T.leute.map(([rolle, d, tut, satz, x], i) => { const p = hin(d); return { rolle, key: `${id}:${i}`, fall: id, karte: p.karte, x: p.x, y: p.y, tut, satz, ...x }; }), dinge: (T.dinge ?? []).map(([form, d], i) => { const p = hin(d); return { form, key: `${id}:d${i}`, karte: p.karte, x: p.x, y: p.y, ...(form === 'rohr' && { richtung: r }) }; }), fahrten: [] };
}
