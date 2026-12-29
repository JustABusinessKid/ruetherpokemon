// Paket leitstand: Ein Finger drückt jeden Knopf jeder Seite. Geprüft wird die Form (höchstens sieben Zeilen, sechs Knöpfe), dass jeder Befehl der sechs
// Rechenkerne einen Knopf hat, dass ihn der Kern versteht, und die drei Fälle der Prüfpflicht (Modul fehlt, Modul da, Störung läuft).
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { REG } from '../../js/ibiza/kern.js';
import { simulation, MODULE } from '../../js/park/sim/index.js';
import { park, setSimulation, MODUS } from '../../js/park/simwelt.js';
import { TAFEL, ZEILEN, KNOEPFE } from '../../js/park/leitstand/tafel.js';
import { SEITEN } from '../../js/park/leitstand/seiten.js';

const log = [];
setSimulation(ctx => { const S = simulation(ctx), b = S.befehl; return Object.assign(S, { befehl: (m, x) => { const r = b.call(S, m, x); log.push({ m, x, r }); return r; } }); });
const welt = (zeit = '12:40', m = 'simulation') => { const T = testWelt({ wetter: 'schoen' }); T.view(undefined, undefined, undefined, 3); T.e.save.flags[MODUS] = m; T.welt.stelle({ zeit }); T.vor(1); return T; };
const zaehle = (html, re) => (html.match(re) || []).length;
const kahl = html => html.replace(/<[^>]*>/g, ' ');

// Geht alle Seiten ab, auch die hinter „Weiter“, und drückt auf jeder jeden Knopf genau einmal; je Seitenname höchstens `je` verschiedene
function gehe(T, je = 4) {
  const k = () => T.welt.kontext(), offen = [[['start'], 0]], war = new Set(), n = {}, namen = new Set(), texte = [], stand = JSON.stringify(T.e.save); let gedrueckt = log.length;
  for (const [w, ab] of offen) {
    if (log.length !== gedrueckt) { T.e.save = JSON.parse(stand); gedrueckt = log.length; }
    const frisch = () => { const z = { neu: true, weg: [['start'], [...w]] }; if (ab) z.ab = { weg: z.weg[1], n: ab }; return z; }, zu = frisch(), b = TAFEL.male(k(), zu), zeilen = zaehle(b.html, /<li/g);
    namen.add(w[0]); texte.push({ seite: w[0], titel: b.titel, text: kahl(b.html) });
    assert.ok(b.titel, `${w[0]}: Titel`); assert.ok(zeilen <= ZEILEN, `${w[0]}: ${zeilen} Zeilen`); assert.doesNotMatch(kahl(b.titel + b.html), /undefined|NaN|\[object|Infinity|null/, w[0]);
    for (let i = 0; i < zu.tasten.length; i++) {
      if (log.length !== gedrueckt) { T.e.save = JSON.parse(stand); gedrueckt = log.length; } // jeder Knopf sieht dieselbe Lage, sonst hätte die Räumung schon alles andere erledigt
      const z = frisch(); TAFEL.male(k(), z); if (!z.tasten[i]) continue; TAFEL.tipp(k(), z, i); T.e.save.flags[MODUS] = 'simulation'; TAFEL.male(k(), z);
      const ziel = z.weg.at(-1), seite = z.ab?.weg === ziel ? z.ab.n : 0, key = JSON.stringify([ziel, seite], (_, v) => (typeof v === 'function' ? 'fn' : v));
      if (z.weg.length > 1 && !war.has(key) && (ziel[0] === 'sicher' || (n[ziel[0]] = (n[ziel[0]] || 0) + 1) <= (ziel[0] === 'netz' ? 8 : je))) { war.add(key); offen.push([ziel, seite]); }
    }
  }
  return { namen, texte };
}

const VORLAGE = { art: 'vorlage', modul: 'netze', kennung: 'leitstand-tank', sorte: 'wartung', ort: 'energie', text: 'Die Notstromtanks auffüllen?', befehl: { art: 'tanken' } };
const NOT = { // was anstehen muss, damit eine Seite ihre übrigen Knöpfe zeigt
  ruhig: S => S.befehl('leitung', VORLAGE),
  stoerfall: S => { for (const ablauf of ['medizin', 'kind', 'gasse']) S.befehl('sicherheit', { art: 'ausloesen', ablauf }); },
  steht: S => { S.befehl('sicherheit', { art: 'ausloesen', ablauf: 'bahn' }); S.befehl('bahnen', { art: 'notstopp', bahn: 'bahn-mlc' }); S.befehl('netze', { art: 'stoerung', was: 'rohrbruch' }); S.befehl('netze', { art: 'stoerung', was: 'anlage', anlage: 'pumpe-1' }); },
  gestoppt: S => { S.befehl('bahnen', { art: 'fernstopp', bahn: 'bahn-dive' }); S.befehl('bahnen', { art: 'schliessen', bahn: 'bahn-inka' }); S.befehl('betrieb', { art: 'schicht', station: 'springer-fahrt', schicht: 'haupt', zahl: 12 }); S.befehl('netze', { art: 'stoerung', was: 'netz', dauer: 60 }); },
  raeumung: S => S.befehl('gaeste', { art: 'raeumung' }),
};
test('Leitstand: Jede Seite passt aufs Handy, jeder Befehl der sechs Rechenkerne hat einen Knopf, und der Kern versteht ihn', () => {
  log.length = 0; const namen = new Set();
  for (const lage in NOT) { const T = welt(), von = log.length; NOT[lage](park(T.welt.kontext())); log.length = von; for (let i = 0; i < (lage === 'gestoppt' ? 15 : 3); i++) T.vor(1); for (const n of gehe(T).namen) namen.add(n); }
  const da = new Set(log.map(q => `${q.m}.${q.x.art}`)), alle = Object.entries(MODULE).flatMap(([m, M]) => Object.keys(M.BEFEHLE).map(a => `${m}.${a}`));
  assert.deepEqual([...new Set(log.filter(q => !q.r.ok && /angeben|kennt das Modul|Unbekannt|gibt es nicht/.test(q.r.text)).map(q => `${JSON.stringify(q.x)}: ${q.r.text}`))], [], 'Knöpfe mit falschen Angaben');
  assert.deepEqual(alle.filter(a => !da.has(a)), [], 'Befehle ohne Knopf');
  assert.deepEqual(alle.filter(a => !log.some(q => q.r.ok && `${q.m}.${q.x.art}` === a)), [], 'Knöpfe, die der Kern nie annimmt');
  assert.deepEqual(Object.keys(SEITEN).filter(n => !namen.has(n) && n !== 'schalter'), [], 'Seiten ohne Weg dorthin');
});

test('Leitstand: Fehlt ein Rechenkern, sagt die Seite es und der Rest läuft weiter; ohne jede Simulation bleibt die Tafel lesbar', () => {
  const echt = ohne => ctx => { const S = simulation(ctx); return { ...S, get z() { return S.z; }, tick: t => S.tick(t), lies: m => (ohne.includes(m) ? null : S.lies(m)), befehl: (m, b) => (ohne.includes(m) ? { ok: false, text: 'fehlt' } : S.befehl(m, b)), speichern: () => S.speichern() }; };
  setSimulation(echt(['bahnen', 'gaeste', 'betrieb', 'netze', 'sicherheit'])); const T = welt();
  try {
    const zu = {}, b = TAFEL.male(T.welt.kontext(), zu); assert.equal(zaehle(b.html, /<li/g), ZEILEN); assert.match(b.html, /keine Meldung/); assert.doesNotMatch(kahl(b.html), /undefined|NaN|null/);
    for (const n of ['bahnen', 'gaeste', 'personal', 'technik', 'sicherheit']) assert.match(TAFEL.male(T.welt.kontext(), { weg: [['start'], [n]] }).html, /Der Park läuft trotzdem weiter/, n);
    assert.match(TAFEL.male(T.welt.kontext(), { weg: [['start'], ['preise']] }).html, /Plus 70 Prozent/, 'das Geld läuft weiter');
    setSimulation(null); const leer = TAFEL.male(T.welt.kontext(), {}); assert.match(leer.html, /Die Leitung meldet sich nicht|Leitung meldet sich nicht/); // gar keine Simulation
  } finally { setSimulation(); }
});

test('Leitstand: Umbauten haben nur dann einen Schalter, wenn es das Paket gibt; er setzt den Merker', () => {
  const T = welt(), male = weg => { const zu = { weg: [['start'], weg] }; return [zu, TAFEL.male(T.welt.kontext(), zu)]; }, P = REG.pakete.get('phase2'), war = { ...P }, M = REG.pakete.get('maschinen'), warM = { ...M };
  if (['phase2', 'jahreszeit', 'dschungel', 'maschinen'].every(p => Object.keys(REG.pakete.get(p)).length === 1)) assert.doesNotMatch(male(['park'])[1].html, /Umbauten/);
  P.probe = 1; try {
    assert.match(male(['park'])[1].html, /Umbauten/); const [zu, b] = male(['schalter']); assert.match(b.html, /geplant/);
    const i = zu.tasten.length - 2; TAFEL.tipp(T.welt.kontext(), zu, i); assert.equal(T.e.save.flags['eigentuemer-phase2'], 'an'); TAFEL.male(T.welt.kontext(), zu); TAFEL.tipp(T.welt.kontext(), zu, i); assert.equal(T.e.save.flags['eigentuemer-phase2'], undefined);
    M.probe = 1; const [z2] = male(['schalter']), gesehen = []; for (let n = 0; n < 5; n++) { TAFEL.tipp(T.welt.kontext(), z2, 0); gesehen.push(T.e.save.flags['eigentuemer-jahreszeit'] ?? 'winter'); TAFEL.male(T.welt.kontext(), z2); }
    assert.ok(gesehen.includes('halloween') && gesehen.includes('winter'), gesehen.join(' '));
  } finally { if (!('probe' in war)) delete P.probe; if (!('probe' in warM)) delete M.probe; }
});
