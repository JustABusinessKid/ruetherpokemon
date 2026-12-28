// Ibiza-Welt: wann die Statisten der Kulisse da sind (js/quest/ibiza-leute.js zeichnet sie) und was sie einem zurufen. Ohne DOM.
// Alles folgt aus der Lage (Uhr, Wochentag, Wetter, Ereignis) und dem Seed der Person: beide Spieler sehen dieselben Leute. Örtlich ist nur,
// wessen Platz die Gruppe gerade hat und wie schnell es sich nach einem Schauer wieder füllt.
import * as K from './kern.js';
import { LEUTE, MASKEN, STOFFE } from '../quest/ibiza-leute.gen.js';
import { lies } from '../quest/ibiza-leute.js';

const Z = l => l.map(([z, v]) => [K.minuten(z), v]);
// Auslastung über den Tag, 1 = so voll wie das frühere Bild. Lokale mit Öffnungszeiten füllen und leeren sich zusätzlich an deren Rändern
const KURVE = {
  liege: Z([['06:30', 0], ['08:30', 0.12], ['10:00', 0.6], ['11:00', 1], ['13:00', 0.8], ['14:15', 0.75], ['15:00', 1], ['17:00', 1], ['18:15', 0.5], ['19:15', 0.12], ['20:00', 0]]),
  wasser: Z([['07:00', 0], ['08:00', 0.15], ['10:30', 0.7], ['11:15', 1], ['17:15', 1], ['18:15', 0.35], ['19:15', 0]]),
  weg: Z([['05:30', 0.05], ['07:30', 0.4], ['09:30', 0.9], ['10:30', 1], ['19:30', 1], ['21:30', 0.8], ['23:00', 0.4], ['00:15', 0.08], ['01:30', 0.015], ['05:00', 0.03]]),
  strandweg: Z([['06:30', 0.03], ['09:00', 0.3], ['11:00', 1], ['18:00', 1], ['19:30', 0.4], ['21:00', 0.08], ['22:00', 0]]),
  essen: Z([['05:30', 1], ['00:30', 1]]) /* nach Schluss gilt: zu */,
  bar: Z([['05:30', 0.3], ['10:00', 0.4], ['13:00', 0.6], ['17:00', 0.7], ['19:00', 1], ['23:15', 1], ['00:20', 0.45]]),
  halle: Z([['05:30', 0.05], ['07:30', 0.5], ['10:00', 0.8], ['12:00', 1], ['22:30', 1], ['23:45', 0.4], ['00:20', 0.1], ['01:15', 0.03]]),
  saal: Z([['08:30', 0], ['09:15', 1], ['12:15', 1], ['12:45', 0.15], ['13:45', 0.15], ['14:15', 1], ['17:15', 1], ['18:00', 0.05], ['20:00', 0]]),
  zimmer: Z([['05:30', 1], ['08:00', 0.9], ['10:00', 0.3], ['13:00', 0.2], ['15:30', 0.5], ['18:30', 0.4], ['21:30', 0.4], ['23:00', 1]]),
  dienst: Z([['05:30', 0.5], ['06:30', 1], ['22:30', 1], ['23:45', 0.4], ['01:15', 0.12]]),
};
export function kurve(l, min) { let i = 1; while (i < l.length - 1 && l[i][0] < min) i++; const [a, x] = l[i - 1], [b, y] = l[i], k = Math.max(0, Math.min(1, (min - a) / (b - a))); return x + (y - x) * k; }
const SHOW = { 'strand-einlass': 0.6, 'strand-show': 1, 'strand-minidisco': 0.45 }, STAND = { strandclub: 'essen', restaurant: 'essen', terrasse: 'essen', bar: 'bar', poolbar: 'bar', lobby: 'halle', kongress: 'saal', zimmerfluegel: 'zimmer', zimmer: 'zimmer', personal: 'dienst' };
const klasse = q => {
  if (q.k) return q.k;
  const O = K.ortDaten(q.ort), R = O?.teil ? K.ortDaten(O.teil) : O;
  if (q.art === 'publikum') return (q.k = 'show');
  if (!q.innen) return (q.k = q.art === 'schwimmt' ? 'wasser' : q.art === 'liegt' ? 'liege' : O?.tags.includes('strand') ? 'strandweg' : 'weg');
  return (q.k = STAND[O?.kind] || STAND[R?.kind] || 'halle');
};
const karten = new Map(), platz = new Map();
export function leuteVon(karte) { // dieselben Personen in derselben Reihenfolge wie im Bild
  let l = karten.get(karte);
  if (!l) {
    karten.set(karte, l = lies(karte, LEUTE, MASKEN, STOFFE));
    const schirme = karte === 'out' ? Object.keys(LEUTE.out.orte).flatMap(i => K.stellen(LEUTE.out.orte[i], 'schirm')) : [];
    for (const q of l) { q.innen = karte !== 'out'; q.schirm = q.art === 'liegt' && schirme.some(p => Math.hypot(p[0] - q.px, p[1] - q.py) < 1.1); if (q.platz) platz.set(`${karte}:${q.px},${q.py}`, q); }
  }
  return l;
}
export const KARTEN = Object.keys(LEUTE);

// Regel für die Lage L. offen(ort, minuten) = hat der Ort in so vielen Minuten auf? trocken = Sekunden seit dem letzten Schauer (null = lange her)
export function regel(L, { offen = () => true, besetzt = null, trocken = null, innenNass = false, sprung = 0 } = {}) {
  const w = L.wetter, E = L.ereignisse, show = Math.max(0, ...E.map(id => SHOW[id] || 0)), nass = w.regen || w.flut, alarm = E.includes('weltlauf-feueralarm'), sperre = E.includes('weltlauf-poolsperrung'), sturm = E.includes('weltlauf-sandsturm'), rot = L.wind?.st > 2, geraeumt = E.includes('chaos-g-raeumung') || w.gewitter /* Pfiff vom Turm: Pool und Strand sind leer (chaos/gewitter-welt.js) */, magen = E.includes('weltlauf-magen');
  // >>> ibiza:fahrt  Warum: Liegt ein Golfwagen im Becken, steigen dort alle aus, in jedem Pool (Ereignis mit leert: '<ort>'; gelesen in kommt und treiben)
  const leer = new Set(E.map(id => K.REG.ereignisse.get(id)?.leert).filter(Boolean));
  // <<<
  const auf = new Map(), hat = (ort, d) => { const key = `${ort}|${d}`; let v = auf.get(key); if (v == null) auf.set(key, v = offen(ort, d)); return v; };
  function kommt(q) { // nach Plan, ohne die Frage, ob jemand auf seinem Platz sitzt
    const r = K.rnd(q.seed, 31), k = klasse(q);
    if (!q.innen) {
      if (geraeumt && (k !== 'weg' || /^(strand|pool|kinderpool|wassersport|rettungsturm|wasserpark)/.test(q.ort || ''))) return false;
      if (nass && !(w.regen && !w.flut && q.schirm && r < 0.09)) return false; // die Sturen: Der Schirm hält, also bleibt man liegen
      if (w.nachflut && r > 1 - (w.nach ?? 0)) return false;                        // nach der Flut füllt es sich über Stunden
      if (trocken != null && trocken < 100 && K.rnd(q.seed, 32) * 100 > trocken) return false; // nach dem Schauer nach und nach
      if (w.aufzug && k === 'wasser' && r < 0.5) return false;                      // es zieht zu: die Vorsichtigen steigen aus
      if ((sturm || rot) && K.rnd(q.seed, 33) < (sturm ? 0.95 : 0.75) * (q.ort?.startsWith('strand') ? 1 : 0.5)) return false;
      if (sperre && q.ort === 'pool-palace' && (k === 'wasser' || r < 0.4)) return false;
      if (k === 'wasser' && leer.has(q.ort)) return false;
    } else if (alarm || innenNass) return false;
    if (k === 'show') return !w.nachflut && r < Math.max(show, 0.02);
    if (q.ort) {
      if (q.personal) { if (![q.innen ? -2 : -20, 0, 35] /* drinnen gleich nach Schluss: Wer sich versteckt, ist allein (weltlauf/schluss.js) */.some(d => hat(q.ort, d))) return false; }
      else if (!hat(q.ort, -Math.round(r * 5) * 5) || !hat(q.ort, Math.round(K.rnd(q.seed, 34) * 4) * 5)) return false; // bis 25 Minuten nach dem Öffnen da, bis 20 vor Schluss gegangen
    }
    if (q.personal) return k !== 'saal' || kurve(KURVE.saal, L.min) > 0.5;
    if (q.art === 'baby') return kurve(KURVE.halle, L.min) > 0.5;
    if (magen && k === 'essen' && r < 0.35) return false;
    if (r >= kurve(KURVE[k], L.min + (K.rnd(q.seed, 35) - 0.5) * 24)) return false;
    return k === 'saal' || !pause(q, L);
  }
  const da = w.nachflut ? 1 - (w.nach ?? 0) : 1, treiben = { swim: geraeumt ? 0 : sperre || leer.size ? 0.3 : kurve(KURVE.wasser, L.min) * (w.flut ? 0 : da) * (rot ? 0.2 : 1) /* Sturm, rote Flagge */, walk: Math.max(0.12, kurve(KURVE.weg, L.min)) * (0.4 + 0.6 * da) }; // die bewegte Kulisse (ibiza-life.js) lebt im selben Takt
  return { treiben, sprung, da: q => (besetzt?.has(`${q.px},${q.py}`) && q.platz ? false : kommt(q)), kommt, eilig: q => !q.innen && (nass || sturm), wartet: () => w.regen && !w.flut, jubelt: q => (q.art === 'publikum' && show >= 1) || (q.ort?.startsWith('xtra-time') && E.includes('gastro-tor')), salz: q => besuch(q, L) };
}
// Zwischendurch steht jeder mal auf (45 Minuten Raster, je Person versetzt); wer danach kommt, ist jemand anders
const raster = (q, L) => Math.floor((L.min + K.rnd(q.seed, 36) * 45) / 45);
const pause = (q, L) => K.rnd(q.seed, L.tag, raster(q, L)) < 0.1;
const besuch = (q, L) => 1 + (L.tag % 97) * 40 + raster(q, L);
// Ist der Platz p am Ort gerade von einem Statisten besetzt? (kern.js istGemalt mit Lage)
export function haelt(ort, p, R) { const m = K.ortDaten(ort)?.map; if (!m) return true; leuteVon(m); const q = platz.get(`${m}:${p[0]},${p[1]}`); return !q || R.kommt(q); }

// ---------- Zurufe ----------
const RUFE = {
  stur: ['Der Schirm hält.', 'Das ist nur Niesel.', 'Ich habe für Liege bezahlt.', 'Nass ist auch erholt.'],
  liege: ['Besetzt.', 'Sie stehen in der Sonne.', 'Noch zehn Minuten, dann umdrehen.', 'Pst.', 'Ich schlafe nicht. Ich ruhe die Augen aus.', 'Reihe zwei. Man arbeitet sich hoch.', 'Faktor 50. Wirkt nicht.', 'Seite 14. Seit Montag.'],
  wasser: ['Ist gar nicht kalt!', 'Beckenrand ist auch Sport.', 'Achtung, Gegenverkehr.', 'Bahn frei!', 'Hier ist es wärmer. Fragen Sie nicht.'],
  weg: ['Wo gibt es hier Kaffee?', 'Wir suchen auch noch.', 'Schön hier. Teuer, aber schön.', 'Ist das Buffet schon auf?', 'Nach links. Glaube ich.'],
  strandweg: ['Der Sand ist heiß.', 'Quallen? Heute nicht.', 'Das Wasser ist da vorne.', 'Eine Melone, vier Euro. Vier!'],
  essen: ['Der Fisch ist gut.', 'Nicht den Eiersalat.', 'Wir sind beim dritten Gang.', 'Der Platz ist besetzt. Der auch.', 'Mahlzeit.', 'Nachschlag zählt nicht.'],
  bar: ['Prost.', 'Ist ja alles inklusive.', 'Nur noch einen.', 'Der Barkeeper kennt mich.', 'Hier war es gestern lauter.'],
  halle: ['Wir warten auf das Zimmer.', 'Hier geht das WLAN.', 'Um zwölf ist Auschecken. Um zwölf!', 'Klimaanlage. Herrlich.'],
  saal: ['Pst. Folie 40.', 'Gibt es danach Schnittchen?', 'Ich bin nur wegen der Klimaanlage hier.', 'Er ist noch bei der Einleitung.'],
  zimmer: ['Besetzt!', 'Bitte nicht stören.', 'Falsches Zimmer.'],
  show: ['Hinsetzen da vorne!', 'Gleich kommt der Trick.', 'Gestern war es besser.', 'Pst!'],
  dienst: ['Moment, bitte.', 'Nur für Personal.', 'Sofort. Also gleich.', 'Hinten ist noch mehr.'],
  spaet: ['Letzte Runde.', 'Morgen um sechs. Handtuch.', 'Wir gehen gleich.'], frueh: ['Kaffee. Dann reden.', 'Schon wach?', 'Früh hier. Wegen der Liegen.'], rot: ['Das wird noch braun.', 'Nicht anfassen.'],
};
export const RUFE_ALLE = RUFE;
export function ruf(q, L, rng = Math.random) {
  const k = klasse(q);
  let l = q.personal ? RUFE.dienst : !q.innen && L.wetter.regen ? RUFE.stur : RUFE[k];
  if (!q.personal && q.haut === 5 && !q.salz && rng() < 0.4) l = RUFE.rot;
  else if (!q.personal && q.innen && k !== 'zimmer' && k !== 'saal') { if (L.min > K.minuten('23:15') && rng() < 0.5) l = RUFE.spaet; else if (L.min < K.minuten('07:30') && rng() < 0.6) l = RUFE.frueh; }
  return l[Math.floor(rng() * l.length)];
}
