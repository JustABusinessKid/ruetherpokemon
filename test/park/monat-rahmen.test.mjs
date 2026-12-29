// Kleine Ergänzungen des Rahmens für das Paket „monat“ (docs/park/monat.md): Der Name auf der Ladetafel folgt dem laufenden Stand (WELT.mitStand),
// ein Erfolg darf ein eigenes Fenster haben (from, to; api.erfolge vergibt auch danach), der Ticker eines Monats bekommt den api, Belohnungen verdrängen sich
// in den Meldungen nicht (js/ui.js toast), die Zusatzzeile der großen Rangliste bricht um.
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { testWelt } from './hilfe.mjs';
import { WELT } from '../../js/park/index.js';
import * as K from '../../js/ibiza/kern.js';
import * as J from '../../js/jahr/index.js';
import { EXT } from '../../js/ext.js';
import { setClock } from '../../js/clock.js';
import { emptySaveV3 } from '../../js/progress.js';

const APP = readFileSync(new URL('../../js/app.js', import.meta.url), 'utf8');

test('Ladetafel: Wer ohne Charterflug kommt (Raumcode), liest den Ort aus WELT.worte; er heißt „Rütherland“, sobald der eigene Stand den Merker trägt', () => {
  // js/app.js kopiert WELT flach (W = { …, ...I.WELT }) und liest W.worte.ort bei jeder Tafel neu
  assert.match(APP, /W = \{ stand: 'park', haupt: 'park', \.\.\.I\.WELT \};/); assert.match(APP, /vorab\[k\] \?\? W\.worte\?\.\[k\] \?\? neutral/);
  const W = { stand: 'park', haupt: 'park', ...WELT };
  assert.equal(W.worte.ort, 'Imaginelane', 'bevor es eine Welt gibt');
  const T = testWelt(), s = T.welt.stand;
  assert.equal(W.worte.ort, 'Imaginelane');
  s.flags['eigentuemer-umbenannt'] = true;
  assert.deepEqual([W.worte.ort, K.weltWort('ort')], ['Rütherland', 'Rütherland'], 'gilt sofort, ohne neu zu laden');
  // ein Paket darf das Wort beim Umtaufen auch setzen: Es bleibt beim Stand
  WELT.worte.ort = 'Irgendwas'; assert.equal(W.worte.ort, 'Rütherland');
  delete s.flags['eigentuemer-umbenannt']; assert.equal(W.worte.ort, 'Imaginelane');
  for (const roh of [undefined, null, 'kaputt', {}, { flags: null }, { flags: 7 }]) { WELT.mitStand(() => roh); assert.equal(W.worte.ort, 'Imaginelane', JSON.stringify(roh)); }
});

test('mitStand: createWelt ruft ihn einmal mit dem Leser des Spielstands; eine Welt ohne ihn (Ibiza) läuft wie bisher', () => {
  const vorher = K.weltDef(), rufe = [];
  try {
    K.setWelt({ ...WELT, mitStand: lies => rufe.push(lies) }); const T = testWelt(); assert.equal(rufe.length, 1); const s = T.welt.stand; assert.equal(rufe[0](), s);
    const { mitStand, ...ohne } = WELT; K.setWelt(ohne); assert.ok(testWelt().welt.stand);
  } finally { K.setWelt(vorher); }
});

test('Monat: Ein Erfolg mit from/to steht nur in seinem Fenster in der Liste und wird nur dort vergeben; der Ticker bekommt den api; ohne from/to bleibt es dabei, dass er für immer gilt', () => {
  let api = null; const save = { ...emptySaveV3(), park: { probe: 1 } }, ab = new Set(), at = t => setClock(new Date(t));
  const when = () => true; J.installMonth({ id: 'm95-rahmen', name: 'Rahmenprobe', from: '2031-02-01', to: '2031-02-28', b: { news: (z, a) => { api = a; return [`Probe ${a?.park?.()?.probe}`]; },
    achievements: [{ id: 'm95-immer', name: 'Immer', desc: 'x', icon: 'star', when }, { id: 'm95-monat', name: 'Monat', desc: 'x', icon: 'star', to: '2031-02-28', when }, { id: 'm95-ende', name: 'Ende', desc: 'x', icon: 'star', from: '2031-02-28', to: '2031-02-28', when }] } });
  J.setEnv({ getSave: () => save, persist() {}, toast() {}, busy: () => false, online: null, pos: () => null, kurs: () => null });
  const liste = () => EXT.achievements().map(a => a.id).filter(a => a.startsWith('m95')), neu = () => J.checkAchievements(save, 1).map(a => a.id).filter(a => a.startsWith('m95'));
  at('2031-01-31T23:59'); assert.deepEqual([liste(), neu()], [[], []]);
  at('2031-02-01T00:00'); assert.deepEqual(liste(), ['m95-immer', 'm95-monat']); assert.ok(EXT.achievements().every(a => !('from' in a) && !('to' in a) && !('when' in a)));
  assert.ok(J.look().news.includes('Probe 1')); assert.equal(typeof api.toast, 'function');
  at('2031-03-01T00:00'); assert.deepEqual([liste(), neu()], [['m95-immer'], ['m95-immer']], 'nach dem Fenster vergibt er nichts mehr');
  const spaet = { ...emptySaveV3(), achievements: {} }, log = []; J.setEnv({ getSave: () => spaet, toast: (t, o) => log.push([t, o.icon, o.kind]) }); J.apiFor(J.monat('m95-rahmen')).erfolge(); J.apiFor(J.monat('m95-rahmen')).erfolge();
  assert.deepEqual([Object.keys(spaet.achievements), log.map(l => l[0]), log[0].slice(1), liste()], [['m95-immer', 'm95-monat', 'm95-ende'], ['Immer', 'Monat', 'Ende'].map(n => `Erfolg: ${n} (+50 Sats)`), ['star', 'achievement'], ['m95-immer']], 'api.erfolge vergibt und meldet auch nach dem to, jeden einmal, und nur die des eigenen Monats');
  at('2031-02-20T12:00'); spaet.achievements = {}; J.apiFor(J.monat('m95-rahmen')).erfolge(); assert.deepEqual(Object.keys(spaet.achievements), ['m95-immer', 'm95-monat'], 'vor dem from auch so nicht'); J.setEnv({ getSave: () => save, toast() {} });
  at('2031-02-28T23:59'); assert.deepEqual([liste(), neu()], [['m95-immer', 'm95-monat', 'm95-ende'], ['m95-monat', 'm95-ende']]);
  at('2031-04-01T12:00'); assert.ok(save.achievements['m95-ende'], 'wer ihn hat, behält ihn'); setClock(null);
});

test('Meldungen: Sieben Belohnungen auf einmal kommen alle dran, der Reihe nach, höchstens drei zugleich; ein Hinweis weicht, aber verdrängt keine', async () => {
  const box = { children: [], appendChild(t) { this.children.push(t); t.remove = () => { this.children = this.children.filter(x => x !== t); }; } };
  const neu = () => { const cls = new Set(); return { set className(v) { v.split(' ').forEach(c => cls.add(c)); }, classList: { add: c => cls.add(c), contains: c => cls.has(c) }, innerHTML: '' }; };
  globalThis.document = { getElementById: id => (id === 'toasts' ? box : null), createElement: neu };
  try {
    const { toast } = await import('../../js/ui.js'); mock.timers.enable({ apis: ['setTimeout'] });
    const warte = ms => { while (ms--) mock.timers.tick(1); }; // in Schritten: Eine Uhr in einer Uhr zählt sonst erst ab dem Ende des Sprungs
    const da = () => box.children.map(t => />([^<]*)<\/span>$/.exec(t.innerHTML)[1]), lohn = t => toast(t, { icon: 'star', kind: 'achievement' });
    for (const t of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) lohn(t); assert.deepEqual(da(), ['a', 'b', 'c']);
    toast('x'); toast('y'); assert.deepEqual(da(), ['a', 'b', 'c', 'y'], 'ein Hinweis steht sofort da, der nächste löst ihn ab');
    warte(2199); assert.deepEqual(da(), ['a', 'b', 'c', 'y'], 'jede steht ihre volle Zeit'); warte(251); assert.deepEqual(da(), ['d', 'e', 'f']);
    warte(2450); assert.deepEqual(da(), ['g']); warte(2450); assert.deepEqual(da(), []);
    for (const t of ['1', '2', '3', '4']) toast(t, { kind: 'sats' }); assert.deepEqual(da(), ['2', '3', '4'], 'ohne Belohnung wie bisher: Die älteste geht'); lohn('L'); assert.deepEqual(da(), ['3', '4', 'L']);
    warte(5000); assert.deepEqual(da(), []);
  } finally { mock.timers.reset(); delete globalThis.document; }
});

test('Große Rangliste: Die Zusatzzeile der Monate bricht um, statt am Rand abgeschnitten zu werden', () => {
  const css = readFileSync(new URL('../../css/app.css', import.meta.url), 'utf8'), zeile = css.indexOf('.lb-row .lsub {'), zusatz = css.indexOf('.lb-row .jahr-lsub { white-space: normal; }');
  assert.ok(zeile > 0 && zusatz > zeile, 'gleich stark, also muss sie dahinter stehen'); assert.match(readFileSync(new URL('../../js/screens.js', import.meta.url), 'utf8'), /class="lsub jahr-lsub"/);
});
