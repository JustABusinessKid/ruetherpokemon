// Drei kleine Ergänzungen des Rahmens für das Paket „monat“ (docs/park/monat.md): Der Name auf der Ladetafel folgt dem laufenden Stand (WELT.mitStand),
// ein Erfolg darf ein eigenes Fenster haben (from, to), der Ticker eines Monats bekommt den api.
import { test } from 'node:test';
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
  at('2031-02-28T23:59'); assert.deepEqual([liste(), neu()], [['m95-immer', 'm95-monat', 'm95-ende'], ['m95-monat', 'm95-ende']]);
  at('2031-04-01T12:00'); assert.ok(save.achievements['m95-ende'], 'wer ihn hat, behält ihn'); setClock(null);
});
