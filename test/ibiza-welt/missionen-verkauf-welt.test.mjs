// Gruppe „verkauf“ in der Welt: Startbedingungen, Start, Buchung und was danach anders ist. Dazu die Einhängepunkte der Engine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, datei } from './hilfe.mjs';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { ENEMY_TYPES, createQuest, tick } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import G from '../../js/ibiza/missionen/verkauf.js';

const blatt = (T, id) => { T.welt.takt(16); T.welt.tun({ mission: id }); return T.welt.blatt; };

test('Strandverkauf startet nur bei Sonne zwischen 10 und 19 Uhr, wird gebucht und wirkt nach', () => {
  const T = testWelt({ team: ['christian'], rng: () => 0.1 }); T.view('out', 67, 160);
  T.welt.stelle({ zeit: '08:00' }); assert.equal(blatt(T, 'missionen-strandverkauf').ok, false); T.welt.zu();
  T.welt.stelle({ zeit: '12:00', wetter: 'regen' }); const r = blatt(T, 'missionen-strandverkauf'); assert.ok(!r.ok && /Plane/.test(r.text)); T.welt.zu();
  T.welt.stelle({ zeit: '12:00', wetter: 'schoen' }); const b = blatt(T, 'missionen-strandverkauf'); assert.deepEqual([b.ok, b.sats, b.neu], [true, 4000, true]);
  T.welt.missionLos(); assert.equal(T.e.missionen[0].mission, 'iw-strandverkauf');
  T.welt.punkt?.('missionen-reklamation'); assert.notEqual(T.welt.blatt?.name, 'Kunde mit PS3', 'vor dem Erfolg ist keiner da');
  assert.deepEqual(T.welt.missionEnde('missionen-strandverkauf', { result: 'fail' }), { ok: false, erst: false, sats: 0 });
  assert.deepEqual(T.welt.missionEnde('missionen-strandverkauf', { result: 'success' }), { ok: true, erst: true, sats: 4000 });
  const s = T.welt.stand; assert.equal(T.e.sats, 9000); assert.equal(s.ruf.englaender, 3); assert.equal(s.flags?.['missionen-wallets'] ?? s.flag?.['missionen-wallets'], 10);
  assert.ok(s.buch.some(e => /zehn PS3/.test(e.text)));
  T.welt.zu(); T.welt.takt(16); T.welt.punkt('missionen-reklamation'); T.welt.takt(16);
  assert.ok(T.welt.blatt?.wahl?.length === 3, 'der Kunde steht jetzt am Strand');
  const i = T.welt.blatt.wahl.findIndex(o => /Geld zurück/.test(o.text)); T.welt.waehle(i); T.welt.takt(16);
  assert.equal(T.e.sats, 8850); assert.equal(T.welt.stand.tasche['missionen-wallet'], 1);
  T.welt.zu(); T.welt.takt(16); T.welt.benutze('missionen-wallet'); const n = T.e.sats; assert.equal(n, 9200, 'einmal am Tag einschalten (Würfel 0,1)'); T.welt.benutze('missionen-wallet'); assert.equal(T.e.sats, n); assert.equal(T.welt.stand.tasche['missionen-wallet'], 1);
});

test('Unlimited Credits startet zu den Ladenzeiten; danach gehört der Laden Ramona', () => {
  const T = testWelt({ team: ['ramona'] }); T.view('shop', 11, 11);
  T.welt.stelle({ zeit: '06:00' }); assert.equal(blatt(T, 'missionen-credits').ok, false); T.welt.zu();
  T.welt.stelle({ zeit: '15:00', wetter: 'regen' }); assert.equal(blatt(T, 'missionen-credits').ok, true); T.welt.missionLos(); assert.equal(T.e.missionen[0].mission, 'iw-credits');
  assert.deepEqual(T.welt.missionEnde('missionen-credits', { result: 'success' }), { ok: true, erst: true, sats: 4000 });
  assert.equal(T.welt.missionEnde('missionen-credits', { result: 'success' }).sats, 400);
  T.welt.takt(16); const vor = T.e.sats; T.welt.punkt('missionen-inhaberin'); T.welt.takt(16);
  assert.match(T.welt.blatt.text || T.welt.blatt.sagt || '', /Inhaberin/); T.welt.waehle(0); assert.equal(T.e.sats, vor + 120);
  T.welt.zu(); T.welt.punkt('missionen-inhaberin'); T.welt.takt(16); assert.ok(T.welt.blatt.wahl.find(o => /Tageskasse/.test(o.text)).aus, 'Tageskasse nur einmal am Tag');
});

test('Gruppe verkauf: alle Bilder da, Texte ohne Emojis, Kennungen mit iw-', () => {
  for (const m of G.missions) {
    assert.equal(EVENT_BY_ID[m.id], m);
    for (const p of [...Object.values(m.legend), ...Object.values(m.things), m.objective, ...(m.padArt ? [{ art: m.padArt }] : [])].map(D => D.art).concat(m.regie.bilder)) assert.ok(datei(`art/${p}.png`), p);
    assert.ok(!/\p{Extended_Pictographic}/u.test(JSON.stringify(m)), m.id);
  }
  for (const [id, T] of Object.entries(G.enemies)) { assert.ok(id.startsWith('iw-') && ENEMY_TYPES[id] === T); assert.ok(datei(T.face ? `sprites/${T.face}.png` : `art/${T.sprite}.png`), id); }
});

test('Haken mission.regie: jede Stelle wird gefragt, ohne regie passiert nichts', () => {
  const rufe = new Set(), R = (n, v) => (...a) => { rufe.add(n); return typeof v === 'function' ? v(...a) : v; };
  const basis = { id: 'iw-t', theme: 'markt', nofight: true, finish: 'goal', timeMs: null, objective: { type: 'regie', label: 'x' }, texts: { success: '', fail: '' }, legend: { a: { art: 'q-box', name: 'a', ms: 100, quiet: true } }, gate: [1, 1],
    map: ['########', '#P....a#', '#......#', '########'], variants: [{ id: 'v', name: 'v', desc: '', enemies: [{ type: 'kunde', at: [4, 2], dir: 180, patrol: [[4, 2, 0], [5, 2, 0]] }] }] };
  const neu = regie => createQuest({ mission: { ...basis, regie }, variant: 'v', team: [makeFighter(RUETHER_BY_ID.micha)], rng: () => 0.5 });
  let n = 0;
  const st = neu({ start: R('start'), vorab: R('vorab'), schritt: R('schritt'), befehl: R('befehl'), kosten: R('kosten', () => () => 0), weg: R('weg', () => n++ > 0), darf: R('darf'), gegner: R('gegner', false), gestellt: R('gestellt', true), fertig: R('fertig', (s, u, o) => { o.count = 1; return true; }), ziel: R('ziel', s => ({ done: s.objs[0].count, total: 1, min: 1 })) });
  tick(st, 0, [{ type: 'regel', unit: 0 }]); tick(st, 0, [{ type: 'move', unit: 0, to: { x: 3.5, y: 1.5 } }]); assert.equal(st.units[0].path.length, 0, 'weg = false hält an');
  Object.assign(st.enemies[0], { suspicion: 0.99, x: 3.5, y: 1.5, dir: Math.PI }); tick(st, 50);
  tick(st, 0, [{ type: 'interact', unit: 0, obj: 0 }]); for (let i = 0; i < 100 && !st.over; i++) tick(st, 50);
  assert.equal(st.result, 'success'); assert.deepEqual([...rufe].sort(), ['befehl', 'darf', 'fertig', 'gegner', 'gestellt', 'kosten', 'schritt', 'start', 'vorab', 'weg', 'ziel']);
  const ohne = createQuest({ mission: { ...basis, objective: { type: 'do', label: 'x' }, legend: { a: { ...basis.legend.a, goal: true } } }, variant: 'v', team: [makeFighter(RUETHER_BY_ID.micha)], rng: () => 0.5 }); ohne.enemies.length = 0;
  tick(ohne, 0, [{ type: 'regel', unit: 0 }, { type: 'interact', unit: 0, obj: 0 }]); for (let i = 0; i < 100 && !ohne.over; i++) tick(ohne, 50); assert.equal(ohne.result, 'success');
});
