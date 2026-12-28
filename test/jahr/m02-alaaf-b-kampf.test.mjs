// Alaaf, Agent B: Arena und Bosse. Jeder Boss kämpft mit der echten Engine bis zum Sieg und bis zur Niederlage, jede Attacke
// und jede Rüther-Regel zeigt ihre Wirkung; dazu Fenster der Arena, Dreigestirn-Preis, Dosenbier-Fasten.
// Die Möwe, die Seebrücke Zingst und die Stefan-Ergänzungen (in den Mai gezogen): m05-zingst-b-kampf.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { RUETHER_BY_ID, RUETHERS, ARENA_BY_ID, BOSSES, ARENAS, levelLabel, bossArt, pickLine } from '../../js/data.js';
import { emptySaveV3, catchReward } from '../../js/progress.js';
import { makeFighter, makeBoss, createBattle, tick, dealtK } from '../../js/battle.js';
import { datei } from './hilfe.mjs';

const M = J.monat('m02-alaaf');
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const F = (id, level = 1) => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level });
const zaeh = (id, level = 1) => ({ ...F(id, level), btc: 5000, maxBtc: 5000 }); // hält alles aus: zum Ansehen einzelner Attacken
const boss = (id, level = 1) => makeBoss(J.bossDef(id), level);
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: id => log.push(`open:${id}`), back: () => log.push('back'), busy: () => false, online: null, pos: () => ({ lat: 51, lon: 7, real: true }), ...extra });
  return log;
}
// rechnet, bis der Boss die Attacke name ausführt; liefert die Ereignisse dieses Schritts (input kann eine Funktion des Stands sein)
function bis(s, name, input = {}, max = 80_000) {
  for (let t = 0; t < max && !s.over; t += 50) { const ev = tick(s, 50, typeof input === 'function' ? input(s) : input); if (ev.some(e => e.type === 'enemyAttack' && e.attack.name === name)) return ev; }
  return null;
}
const lauf = (s, ms, input = {}) => { const out = []; for (let t = 0; t < ms && !s.over; t += 50) out.push(...tick(s, 50, input)); return out; };
const weichAus = s => ({ dodge: !!s.enemy.warning && s.enemy.warning.kind === 'charged' && !s.enemy.warning.dodged });
// ganzer Kampf: stark = Level 20, tippt und weicht aus, schwach = Level 1 und tut nichts
function kampf(ids, stark, level = 1) {
  const [enemy, ...queue] = ids.map(id => boss(id, level));
  const s = createBattle({ team: ['christian', 'hildegard', 'micha'].map(id => F(id, stark ? 20 : 1)), enemy, queue, rng: rng(7), sats: 5000 });
  const seen = [];
  for (let i = 0; i < 12_000 && !s.over; i++) seen.push(...tick(s, 50, stark ? { taps: 1, special: i % 200 === 0 ? 0 : null, dodge: !!s.enemy.warning?.dodgeable && !s.enemy.warning.dodged } : {}));
  return { s, seen };
}

test('Jeder Boss kämpft bis zum Sieg und bis zur Niederlage; das Dreigestirn kommt nacheinander, Sieg erst nach der Jungfrau', () => {
  at('2027-02-12T12:00');
  assert.deepEqual(Object.keys(M.b.bosses), ['m02-prinz', 'm02-bauer', 'm02-jungfrau']);
  for (const id of ['m02-prinz', 'm02-bauer', 'm02-jungfrau']) {
    const w = kampf([id], true), l = kampf([id], false);
    assert.deepEqual([w.s.over, w.s.won], [true, true], `${id}: Sieg`);
    assert.deepEqual([l.s.over, l.s.won], [true, false], `${id}: Niederlage`);
    assert.ok(['wiped', 'timeout'].includes(l.s.reason));
    assert.ok(datei(bossArt(id)), `${id}: Bild`);
    for (const k of ['appear', 'fight', 'rage', 'defeat']) assert.ok(pickLine(id, k), `${id}: Spruch ${k}`);
  }
  const rush = ARENA_BY_ID['m02-altermarkt'].bosses;
  assert.deepEqual(rush, ['m02-prinz', 'm02-bauer', 'm02-jungfrau']);
  const w = kampf(rush, true, 5);
  assert.equal(w.s.won, true, 'Boss-Rush auf Level 5 gewinnbar');
  assert.equal(w.s.duration, 270_000, 'Kampfdauer ist die Summe der drei');
  assert.deepEqual(w.seen.filter(e => e.type === 'enemyDown').map(e => e.enemy.id), ['m02-prinz', 'm02-bauer']);
  assert.deepEqual(w.seen.filter(e => e.type === 'enemyNext').map(e => [e.enemy.id, e.left]), [['m02-bauer', 1], ['m02-jungfrau', 0]]);
  const l = kampf(rush, false);
  assert.deepEqual([l.s.won, l.s.enemy.id], [false, 'm02-prinz'], 'wer nichts tut, kommt nicht am Prinzen vorbei');
});

test('Prinz Moshe I.: Kurs-Verkauf lähmt (Ausweichen rettet, Ramona ist immun), Titel gekauft heilt', () => {
  let s = createBattle({ team: [zaeh('christian')], enemy: boss('m02-prinz') });
  let ev = bis(s, 'Kurs-Verkauf');
  assert.deepEqual(ev.find(e => e.type === 'stun'), { type: 'stun', target: 'me', ms: 2500 });
  assert.ok(s.team[0].status.stunUntil > s.time);
  assert.deepEqual(lauf(s, 300, { taps: 1 }).filter(e => e.type === 'fast'), [], 'gelähmt: Tippen wirkt nicht');
  s.enemy.btc -= 100; const hp = s.enemy.btc;
  ev = bis(s, 'Titel gekauft');
  assert.deepEqual(ev.find(e => e.type === 'heal'), { type: 'heal', target: 'enemy', amount: 40 });
  assert.equal(s.enemy.btc, hp + 40);
  s = createBattle({ team: [zaeh('christian')], enemy: boss('m02-prinz') });
  assert.equal(bis(s, 'Kurs-Verkauf', weichAus).some(e => e.type === 'stun'), false, 'ausgewichen: keine Lähmung');
  s = createBattle({ team: [zaeh('ramona')], enemy: boss('m02-prinz') });
  ev = bis(s, 'Kurs-Verkauf');
  assert.equal(ev.find(e => e.type === 'enemyAttack').immune, true, 'Ramona hat Unlimited Credits');
  assert.deepEqual([ev.some(e => e.type === 'stun'), s.team[0].status.stunUntil], [false, 0]);
  s = createBattle({ team: [zaeh('christian')], enemy: boss('m02-prinz') });
  assert.equal(bis(s, 'Prinzen-Strüßjer').find(e => e.type === 'enemyAttack').damage, 12);
});

test('Bauer Christian: Kamelle-Salve macht die Kamelle 5 Sekunden lang doppelt so schnell, Dreschflegel plus 70 Prozent, Hildegard trifft härter', () => {
  const s = createBattle({ team: [zaeh('christian')], enemy: boss('m02-bauer') });
  // Abstände zwischen zwei Kamelle in ms Spielzeit
  const takt = ms => { const t = []; for (let i = 0; i < ms; i += 50) if (tick(s, 50).some(e => e.type === 'enemyAttack' && e.attack.name === 'Kamelle')) t.push(s.time); return t.slice(1).map((x, i) => x - t[i]); };
  assert.deepEqual(takt(9000), [2300, 2300], 'sonst alle 2,3 s');
  const ev = bis(s, 'Kamelle-Salve');
  assert.equal(ev.find(e => e.type === 'enemyAttack').damage, 18);
  assert.deepEqual([s.enemy.hasteUntil, s.enemy.hasteEvery], [s.time + 6000, 1500]);
  const salve = takt(6000);
  assert.ok(salve.length >= 3 && salve.every(x => x === 1500), `in der Salve alle 1,5 s: ${salve}`);
  const d = createBattle({ team: [zaeh('christian')], enemy: boss('m02-bauer') });
  bis(d, 'Kamelle-Salve', weichAus);
  assert.equal(d.enemy.hasteEvery, 1500, 'die Salve kommt auch, wenn man dem ersten Wurf ausweicht');
  assert.equal(bis(s, 'Dreschflegel plus 70 Prozent').find(e => e.type === 'enemyAttack').damage, 34);
  const h = createBattle({ team: [F('hildegard'), F('christian')], enemy: boss('m02-bauer') });
  assert.deepEqual([dealtK(h, h.team[0]), dealtK(h, h.team[1])], [1.5, 1], '„Junge, du hast genug!“');
  const hp = h.enemy.btc; tick(h, 50, { taps: 1 });
  assert.equal(hp - h.enemy.btc, Math.floor(3 * h.team[0].power * 1.5));
  const p = createBattle({ team: [F('hildegard')], enemy: boss('m02-prinz') });
  assert.equal(dealtK(p, p.team[0]), 1, 'nur gegen den Bauern');
});

test('Jungfrau Viktor: Duftbaum-Giftgas macht auf Dauer Schaden (der eigene Viktor riecht nichts), Blick in den Spiegel heilt', () => {
  let s = createBattle({ team: [zaeh('christian')], enemy: boss('m02-jungfrau') });
  let ev = bis(s, 'Duftbaum-Giftgas');
  assert.deepEqual(ev.find(e => e.type === 'poisoned'), { type: 'poisoned', target: 'me', ms: 8000 });
  const gift = lauf(s, 8500).filter(e => e.type === 'poison' && e.target === 'me');
  assert.deepEqual([gift.length, gift.reduce((n, e) => n + e.damage, 0)], [8, 40], '8 Sekunden lang 5 je Sekunde');
  s.enemy.btc -= 100; const hp = s.enemy.btc;
  ev = bis(s, 'Blick in den Spiegel');
  assert.equal(s.enemy.btc, hp + 40);
  s = createBattle({ team: [zaeh('viktor')], enemy: boss('m02-jungfrau') });
  ev = bis(s, 'Duftbaum-Giftgas');
  assert.equal(ev.find(e => e.type === 'enemyAttack').immune, true);
  assert.equal(s.team[0].status.poison, null);
  assert.equal(bis(createBattle({ team: [zaeh('micha')], enemy: boss('m02-jungfrau') }), 'Zopf-Peitsche').find(e => e.type === 'enemyAttack').damage, 12);
});

test('Arena: Alter Markt nur 4.–10.2., danach hat der Februar keine Arena mehr; Level-Namen, zählt nie für „alle Arenen“', () => {
  const save = fresh(); env(save);
  const da = () => J.arenasNow().filter(a => a.jahr === 'm02-alaaf').map(a => a.id);
  at('2027-01-31T23:59'); assert.deepEqual(da(), []);
  at('2027-02-03T23:59'); assert.deepEqual(da(), []);
  at('2027-02-04T00:00'); assert.deepEqual(da(), ['m02-altermarkt']);
  at('2027-02-10T23:59'); assert.deepEqual(da(), ['m02-altermarkt']);
  assert.deepEqual(J.charterZiele().filter(z => z.monat === 'm02-alaaf'), [], 'zum Alten Markt fliegt kein Charter');
  for (const tag of ['2027-02-11T00:00', '2027-02-15T12:00', '2027-05-12T12:00', '2028-06-01T12:00']) { at(tag); assert.deepEqual([da(), J.arenenMitOrt().filter(a => a.jahr === 'm02-alaaf')], [[], []], tag); }
  assert.deepEqual(M.b.arenas.map(a => a.id), ['m02-altermarkt']);
  const alt = ARENA_BY_ID['m02-altermarkt'];
  assert.deepEqual([alt.extra, ARENAS.includes(alt), alt.lat], [true, false, undefined]);
  assert.equal(levelLabel(alt, 1), 'Lv. 1 · Sessionseröffnung');
  assert.equal(levelLabel(alt, 5), 'Lv. 5 · Nubbelverbrennung');
  assert.ok(datei(alt.bg));
  for (const b of Object.values(M.b.bosses)) for (const atk of [b.fast, ...b.charged]) {
    if (atk.show?.src) assert.ok(datei(atk.show.src), atk.name);
    if (atk.show?.prop) assert.ok(datei(`art/fx-${atk.show.prop}.png`), atk.name);
    assert.ok((atk.show?.ms || 0) <= (atk === b.fast ? 600 : 900), `${atk.name}: Flugdauer passt in die Warnzeit`);
  }
});

test('Dreigestirn gestürzt: der erste Sieg am Alten Markt bringt einen legendären Jeck nach Wahl, genau einmal, und den Erfolg', () => {
  const save = fresh(), log = env(save);
  at('2027-02-05T12:00');
  const alt = ARENA_BY_ID['m02-altermarkt'];
  assert.equal(alt.prize, undefined, 'kein zweiter Preis über die Meisterung');
  assert.deepEqual(J.checkAchievements(save, 1).map(a => a.id), []);
  J.arenaWon(save, ARENA_BY_ID.huettenberg, { level: 1, mastered: false, first: true });
  assert.equal(J.pendingPick(save), null, 'andere Arenen zählen nicht');
  assert.equal(save.jahr, undefined, 'und fassen den Spielstand nicht an');
  J.arenaWon(save, alt, { level: 1, mastered: false, first: true });
  const p = J.pendingPick(save);
  assert.deepEqual({ rarity: p.pick.rarity, skin: p.pick.skin, why: p.pick.why, n: p.options.length }, { rarity: 'legendaer', skin: 'jeck', why: 'Dreigestirn gestürzt', n: 5 });
  assert.ok(log.includes('toast:Dreigestirn gestürzt: ein legendärer Jeck nach Wahl.'));
  J.arenaWon(save, alt, { level: 2, mastered: false, first: true });
  assert.equal(save.jahr['m02-alaaf'].picks.length, 1, 'nur beim ersten Mal');
  const inst = J.claimPick(save, 'm02-alaaf', 'viktor');
  assert.deepEqual({ id: inst.id, rarity: inst.rarity, skin: inst.skin }, { id: 'viktor', rarity: 'legendaer', skin: 'jeck' });
  assert.deepEqual(J.checkAchievements(save, 2).map(a => a.name), ['Dreigestirn gestürzt']);
});

test('Aschermittwoch bis Karsamstag: Christians Dosenbier-Wurf ist gesperrt, im Kampf mit Grund und in der Quest, auch nach dem Fenster des Monats (10.2.)', () => {
  const save = fresh(); env(save);
  const grund = 'Fastenzeit: Christian fastet Dosenbier bis Ostern.';
  at('2027-02-09T23:59'); assert.deepEqual(J.sperren(save), { kampf: {}, quest: {} });
  assert.deepEqual([M.to, M.b.sperren.map(x => [x.from, x.to])], ['2027-02-10', [['2027-02-10', '2027-03-27']]], 'die Sperre trägt eigene Daten und hängt nicht am Fenster des Monats');
  for (const tag of ['2027-02-10T00:00', '2027-02-11T00:00', '2027-02-15T12:00', '2027-03-01T12:00', '2027-03-27T23:59']) { at(tag); assert.deepEqual(J.sperren(save), { kampf: { 'Werfen mit Dosenbier': grund }, quest: { beer: grund } }, tag); }
  const mods = J.battleMods(save, ARENA_BY_ID.huettenberg, ['christian']);
  assert.deepEqual(mods.locks, { 'Werfen mit Dosenbier': grund });
  const team = J.modTeam([F('christian')], mods), i = team[0].attacks.findIndex(a => a.name === 'Werfen mit Dosenbier');
  assert.equal(team[0].attacks[i].locked, grund, 'der Knopf bleibt sichtbar, mit Grund');
  const s = createBattle({ team, enemy: makeBoss(BOSSES.ps3) });
  s.team[0].energy = 100;
  assert.deepEqual(tick(s, 50, { special: i }).map(e => e.type), ['specialDenied']);
  assert.equal(tick(s, 50, { special: 0 }).some(e => e.type === 'special'), true, 'die anderen Attacken gehen');
  at('2027-03-28T00:00'); assert.deepEqual(J.sperren(save), { kampf: {}, quest: {} }, 'Ostersonntag ist das Fasten vorbei');
  setClock(null);
});
