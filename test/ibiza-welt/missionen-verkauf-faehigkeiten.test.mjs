// Quest-Fähigkeiten in den beiden Missionen: jede von Micha und Ramona (dazu der Böller) auf jeder Stufe tut etwas, und keine hält
// einen Gegenspieler länger fest, als sie abklingt.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../js/ibiza/index.js';
import { createQuest, tick, abilitiesFor, FIXED, POOLS } from '../../js/quest/engine.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { seeded } from '../../js/quest/missions.js';

const T = 50;
const start = (id, variantId, wer, ability, level) => { const M = EVENT_BY_ID[id]; return createQuest({ mission: M, setup: { layoutId: M.layouts[0].id, variantId, mirror: false, seed: 5 }, team: [{ ...makeFighter(RUETHER_BY_ID[wer]), loadout: [{ id: ability, level }] }], rng: seeded(3) }); };
const FALL = { strand: ['iw-strandverkauf', 'mittag', 'micha', 'iw-streife', [70, 187]], laden: ['iw-credits', 'vormittag', 'ramona', 'iw-verkaeuferin', [12, 9]] };
// Fähigkeit auf den Gegenspieler richten, der daneben steht
function wirf(st, a, e) {
  const u = st.units[0], at = { x: e.x, y: e.y }, z = { x: u.x, y: u.y + 1 };
  const cmd = { enemy: { target: { enemy: e.i } }, vaultOrDrone: { target: { enemy: e.i } }, point: { target: at }, self: { target: {} }, pointDir: { target: at, dir: 'v' }, pointThenPoint: { target: at, target2: z }, teammatePoint: { target: { x: e.x + Math.cos(e.dir) * 2, y: e.y + Math.sin(e.dir) * 2 }, target2: { x: e.x + Math.cos(e.dir) * 5, y: e.y + Math.sin(e.dir) * 5 }, face: 0 } }[a.target];
  return tick(st, 0, [{ type: 'ability', unit: 0, ability: a.id, ...cmd }]);
}
for (const [name, [id, v, wer, gegner, [x, y]]] of Object.entries(FALL)) test(`Fähigkeiten von ${wer} in ${id}: wirken auf jeder Stufe und schalten niemanden dauerhaft aus`, () => {
  for (const ab of [...FIXED[wer], ...POOLS[wer], 'boeller']) for (const level of [1, 2, 3]) {
    const st = start(id, v, wer, ab, level), u = st.units[0], e = st.enemies.find(q => q.type === gegner); st.enemies = [Object.assign(e, { i: 0 })];
    Object.assign(u, { x: x + 0.5, y: y + 0.5, immuneUntil: 1e9 }); Object.assign(e, { x: x + 1.5, y: y + 0.5, dir: Math.PI, patrol: [], home: { x: x + 1, y, wait: 0, dir: Math.PI }, path: [] }); if (st.zug) st.zug.spur = [{ x: u.x, y: u.y }];
    const a = abilitiesFor(u, st)[0], log = wirf(st, a, e), wo = `${ab} Stufe ${level}`;
    assert.ok(!log.some(q => q.type === 'fail'), `${wo}: ${log.find(q => q.type === 'fail')?.text}`);
    assert.ok(log.some(q => q.type === 'ability' || q.was === 'umbau'), `${wo}: tut nichts`);
    assert.ok(u.cd[ab] > st.time || a.charges, `${wo}: ohne Abklingzeit`);
    if (ab === 'wallet') { assert.equal(u.stapel, level === 3 ? 2 : 1); assert.equal(st.hv.lager, 18 - u.stapel); continue; }
    // 90 s lang sofort wieder einsetzen, sobald es geht: Der Gegenspieler muss mindestens ein Drittel der Zeit im Dienst sein, aber spürbar gestört
    let dienst = 0, n = 0;
    for (let t = 0; t < 90_000; t += T) {
      if (!(u.cd[ab] > st.time) && e.state === 'patrol' && !a.charges) { Object.assign(u, { x: Math.floor(e.x) + 0.5, y: Math.floor(e.y) + 1.5, path: [], intent: null }); wirf(st, a, e); }
      tick(st, T); n++; if (['patrol', 'suspicious', 'investigate'].includes(e.state)) dienst++;
    }
    if (a.charges) assert.ok(e.gone, `${wo}: kündigt nicht`);
    else { if (ab !== 'firewall') assert.ok(dienst < n * 0.97, `${wo}: ${gegner} merkt nichts davon`); assert.ok(dienst > n / 3, `${wo}: ${gegner} nur ${Math.round(100 * dienst / n)} % im Dienst`); }
  }
});
test('Fähigkeiten: Die Werte der Mission gelten auch in der Anzeige, andere Missionen behalten ihre', () => {
  const st = start('iw-credits', 'bus', 'ramona', 'credits', 3), a = abilitiesFor(st.units[0], st)[0];
  assert.equal(a.ms, 12_000); assert.equal(abilitiesFor(st.units[0])[0].ms, 40_000);
});
