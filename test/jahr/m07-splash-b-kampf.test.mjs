// Hagener Summer Splash, Agent B: Arena „Hüttenbergstraße, Hausanschluss“ mit dem Boss „Der Wasserzähler“.
// Jede Attacke, die Wut und die Rüther-Regel mit der echten Kampf-Engine; Kampf bis zum Sieg und bis zur Niederlage.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { CONST, RUETHER_BY_ID, ARENA_BY_ID, ARENAS, CORE_ARENAS, BOSSES, LINES, levelLabel, bossArt } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward, arenaWin } from '../../js/progress.js';
import { makeFighter, makeBoss, createBattle, tick, dodgeable, takenK } from '../../js/battle.js';

const BOSS = 'm07-zaehler', ARENA = 'm07-hausanschluss';
const at = s => setClock(new Date(s));
const seeded = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const F = (id, level = 1, rarity = 'normal') => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity, level });
const def = () => BOSSES[BOSS];
// Boss mit nur einer Lade-Attacke und ruhender schneller Attacke: so zeigt sich die Wirkung genau dieser Attacke
const nur = name => ({ ...def(), fast: { ...def().fast, every: 600_000 }, charged: [def().charged.find(a => a.name === name)], rage: undefined });
const events = (s, ms, input = {}) => { const out = []; for (let t = 0; t < ms && !s.over; t += 50) out.push(...tick(s, 50, input)); return out; };
function until(s, type, input = {}, max = 60_000) {
  for (let t = 0; t < max && !s.over; t += 50) { const e = tick(s, 50, input).find(x => x.type === type); if (e) return e; }
  return null;
}
// spielen wie ein Mensch: tippen, Lade-Attacken ausweichen, Spezial bei voller Energie
function spiele(s, { dodge = true, jeden = 1 } = {}) {
  const seen = new Set();
  for (let i = 0; i < 4000 && !s.over; i++) {
    const w = s.enemy.warning, me = s.team[s.active];
    const input = { taps: i % jeden ? 0 : 1, dodge: dodge && !!w && w.dodgeable && !w.dodged && w.firesAt - s.time <= 150, special: me.energy >= 100 ? me.attacks.findIndex(a => a.cost === 100) : null };
    for (const e of tick(s, 50, input)) seen.add(e.type === 'enemyAttack' ? `hit:${e.attack.name}` : e.type);
  }
  return seen;
}

test('Boss und Arena laut Plan: Name, alle fünf Attacken, Wut, Regel, fünf Level-Namen, Bilder', () => {
  const d = def(), a = ARENA_BY_ID[ARENA];
  assert.equal(d.name, 'Der Wasserzähler');
  assert.equal(d.fast.name, 'Zähler dreht');
  assert.deepEqual(d.charged.map(x => x.name), ['Nachzahlung', 'Rohrbruch', 'Kalk', 'Hildegard zahlt das Wasser']);
  assert.equal(d.rage.name, 'Jahresabrechnung');
  assert.deepEqual(d.rules, [{ ruether: 'viktor', taken: 0.5 }]);
  assert.equal(a.name, 'Hüttenbergstraße, Hausanschluss');
  assert.deepEqual(a.levels, ['Abschlag', 'Nachzahlung', 'Mahnung', 'Sperrandrohung', 'Wasser abgestellt']);
  assert.deepEqual([1, 2, 3, 4, 5].map(l => levelLabel(a, l)), ['Lv. 1 · Abschlag', 'Lv. 2 · Nachzahlung', 'Lv. 3 · Mahnung', 'Lv. 4 · Sperrandrohung', 'Lv. 5 · Wasser abgestellt']);
  assert.equal(bossArt(BOSS), 'art/jahr/m07-splash/b/boss-zaehler.png');
  assert.deepEqual([a.boss, a.bleibt, a.charter, a.extra, a.jahr, a.refund], [BOSS, true, true, true, 'm07-splash', 0]);
  assert.equal(ARENAS.includes(a) || CORE_ARENAS.includes(a), false, 'zählt nie für „alle Arenen“');
  for (const k of ['appear', 'fight', 'rage', 'defeat']) assert.ok(LINES[BOSS][k].length >= 2, `Sprüche ${k}`);
  assert.ok(LINES[BOSS].fight.some(l => /Hildegard/.test(l)) && LINES[BOSS].fight.some(l => /Viktor/.test(l)) && LINES[BOSS].fight.some(l => /Christian/.test(l)), 'Rüther-Bezug in den Sprüchen');
  // der Hausanschluss steht neben der alten Arena Hüttenbergstraße, nicht auf ihr
  const alt = ARENA_BY_ID.huettenberg, m = J.meter(alt, a);
  assert.ok(m > 20 && m < 60, `Abstand zum Schild der Hüttenbergstraße: ${Math.round(m)} m`);
});

test('schnell „Zähler dreht“: trifft alle 2,4 s mit 14, skaliert mit dem Arena-Level', () => {
  const s = createBattle({ team: [F('christian', 10)], enemy: makeBoss(def()), rng: seeded(1) });
  const e = until(s, 'enemyAttack');
  assert.deepEqual({ kind: e.kind, name: e.attack.name, damage: e.damage }, { kind: 'fast', name: 'Zähler dreht', damage: 14 });
  assert.equal(s.enemy.fastEvery, 2400);
  assert.equal(makeBoss(def(), 5).fast.damage > 14, true);
});

test('Lade „Nachzahlung“: nimmt echte Sats (10 %, höchstens 500) mit eigenen Buchungstexten; unter 50 nur Ratenzahlung; Ausweichen rettet; ein Sieg gibt alles zurück', () => {
  const s = createBattle({ team: [F('christian', 30)], enemy: makeBoss(nur('Nachzahlung')), rng: seeded(2), sats: 3000 });
  const a = until(s, 'satsLost'), b = until(s, 'satsLost');
  assert.deepEqual([a.amount, b.amount], [300, 270]);
  assert.ok(def().charged[0].sats.notes.includes(a.note) && def().charged[0].sats.notes.includes(b.note) && a.note !== b.note, 'je Treffer ein anderer Buchungstext');
  assert.equal(s.satsLost, 570);
  const reich = createBattle({ team: [F('christian', 30)], enemy: makeBoss(nur('Nachzahlung')), rng: seeded(2), sats: 90_000 });
  assert.equal(until(reich, 'satsLost').amount, 500, 'Deckel 500');
  const arm = createBattle({ team: [F('christian', 30)], enemy: makeBoss(nur('Nachzahlung')), rng: seeded(2), sats: 40 });
  assert.deepEqual((({ amount, note }) => ({ amount, note }))(until(arm, 'satsLost')), { amount: 0, note: 'Dann eben Ratenzahlung beim Wasserwerk.' });
  assert.equal(dodgeable(def().charged[0]), true);
  const flink = createBattle({ team: [F('christian', 30)], enemy: makeBoss(nur('Nachzahlung')), rng: seeded(2), sats: 3000 });
  let lost = false;
  for (let t = 0; t < 25_000; t += 50) { const w = flink.enemy.warning; lost ||= tick(flink, 50, { dodge: !!w && !w.dodged }).some(e => e.type === 'satsLost'); }
  assert.equal(lost, false, 'wer ausweicht, zahlt nicht');
  // „ein Sieg gibt sie zurück“: die App bucht bei Sieg round(lost × (1 + arena.refund)) zurück (js/app.js bookArena)
  const arena = ARENA_BY_ID[ARENA];
  assert.equal(arena.refund != null && Math.round(s.satsLost * (1 + arena.refund)), 570);
});

test('Lade „Rohrbruch“: Schaden und 2,2 s Betäubung (die Bühne steht so lange unter Wasser); Ausweichen rettet vor der Betäubung', () => {
  const s = createBattle({ team: [F('christian', 30)], enemy: makeBoss(nur('Rohrbruch')), rng: seeded(3) });
  const hp = s.team[0].btc, ev = events(s, 11_000);
  const hit = ev.find(e => e.type === 'enemyAttack'), st = ev.find(e => e.type === 'stun');
  assert.deepEqual({ name: hit.attack.name, damage: hit.damage }, { name: 'Rohrbruch', damage: 20 });
  assert.deepEqual({ target: st.target, ms: st.ms }, { target: 'me', ms: 2200 });
  assert.equal(s.team[0].btc, hp - 20);
  assert.ok(s.team[0].status.stunUntil > s.time - 1000);
  assert.ok(tick(createBattleStunned(), 50, { taps: 1 }).some(e => e.type === 'stunnedTap'), 'betäubt: Tippen geht nicht');
  const d = createBattle({ team: [F('christian', 30)], enemy: makeBoss(nur('Rohrbruch')), rng: seeded(3) });
  let stun = false;
  for (let t = 0; t < 25_000; t += 50) { const w = d.enemy.warning; stun ||= tick(d, 50, { dodge: !!w && !w.dodged }).some(e => e.type === 'stun'); }
  assert.equal(stun, false);
  assert.equal(def().charged[1].show.text, 'Land unter!');
});
function createBattleStunned() {
  const s = createBattle({ team: [F('christian', 30)], enemy: makeBoss(nur('Rohrbruch')), rng: seeded(3) });
  until(s, 'stun');
  return s;
}

test('Lade „Kalk“: Gift, 4 je Sekunde über 6 Sekunden', () => {
  const s = createBattle({ team: [F('christian', 30)], enemy: makeBoss(nur('Kalk')), rng: seeded(4) });
  const p = until(s, 'poisoned');
  assert.deepEqual({ target: p.target, ms: p.ms }, { target: 'me', ms: 6000 });
  const gift = events(s, 6500).filter(e => e.type === 'poison' && e.target === 'me');
  assert.deepEqual([gift.length, gift.reduce((n, e) => n + e.damage, 0)], [6, 24]);
});

test('Lade „Hildegard zahlt das Wasser“: heilt den Zähler um 50, nicht abwehrbar (wie „Hildegard zahlt den Strom“ der Bitcoin-Heizung)', () => {
  const atk = def().charged[3];
  assert.equal(dodgeable(atk), false);
  assert.equal(atk.heal, BOSSES.heizung.charged.find(a => a.name === 'Hildegard zahlt den Strom').heal);
  const s = createBattle({ team: [F('christian', 30)], enemy: makeBoss(nur('Hildegard zahlt das Wasser')), rng: seeded(5) });
  s.enemy.btc -= 200;
  const hp = s.enemy.btc, h = until(s, 'heal', { dodge: true });
  assert.deepEqual({ target: h.target, amount: h.amount }, { target: 'enemy', amount: 50 });
  assert.equal(s.enemy.btc, hp + 50);
});

test('Wut „Jahresabrechnung“: ab 50 % kommen alle Attacken schneller, keine neue Attacke', () => {
  const s = createBattle({ team: [F('christian', 30)], enemy: makeBoss(def(), 2), rng: seeded(6) });
  assert.deepEqual([s.enemy.fastEvery, s.enemy.chargedEvery], [2400, CONST.CHARGED_EVERY]);
  s.enemy.btc = Math.floor(s.enemy.maxBtc * 0.5);
  const r = events(s, 100).find(e => e.type === 'rage');
  assert.equal(r.name, 'Jahresabrechnung');
  assert.deepEqual([s.enemy.fastEvery, s.enemy.chargedEvery], [1500, 5500]);
  assert.ok(1500 < CONST.RAGE_FAST_EVERY && 5500 < CONST.RAGE_CHARGED_EVERY, 'schneller als die gewöhnliche Wut');
  assert.deepEqual(s.enemy.charged.map(a => a.name), def().charged.map(a => a.name));
  // in der Wut fallen in derselben Zeit mehr schnelle Treffer
  const zaehle = wut => { const b = createBattle({ team: [{ ...F('christian', 30), btc: 99_999, maxBtc: 99_999 }], enemy: makeBoss({ ...def(), charged: [def().charged[3]] }), rng: seeded(7) }); if (wut) b.enemy.btc = Math.floor(b.enemy.maxBtc * 0.4); return events(b, 30_000).filter(e => e.type === 'enemyAttack' && e.kind === 'fast').length; };
  assert.ok(zaehle(true) > zaehle(false), `Wut ${zaehle(true)} gegen ${zaehle(false)} schnelle Treffer in 30 s`);
});

test('Rüther-Regel: Viktor nimmt nur halben Schaden (der Zähler kennt ihn), die anderen den vollen, auch mit Viktor im Team', () => {
  const v = createBattle({ team: [F('viktor', 10)], enemy: makeBoss(def()), rng: seeded(8) });
  assert.equal(takenK(v, v.team[0], v.enemy.fast), 0.5);
  assert.equal(until(v, 'enemyAttack').damage, 7);
  const c = createBattle({ team: [F('christian', 10), F('viktor', 10)], enemy: makeBoss(def()), rng: seeded(8) });
  assert.equal(takenK(c, c.team[0], c.enemy.fast), 1);
  assert.equal(takenK(c, c.team[1], c.enemy.fast), 0.5);
  assert.equal(until(c, 'enemyAttack').damage, 14);
  const rohr = createBattle({ team: [F('viktor', 30)], enemy: makeBoss(nur('Rohrbruch')), rng: seeded(8) });
  assert.equal(until(rohr, 'enemyAttack').damage, 10, 'auch Lade-Attacken halb');
});

test('Kampf bis zum Sieg (auf Level 1 und Level 5) und bis zur Niederlage, alle Attacken kommen vor', () => {
  const stark = () => ['christian', 'hildegard', 'micha'].map(id => F(id, CONST.LEVEL_MAX, 'legendaer'));
  for (const level of [1, 5]) {
    const s = createBattle({ team: stark(), enemy: makeBoss(J.bossDef(BOSS), level), rng: seeded(10 + level), sats: 5000 });
    spiele(s);
    assert.deepEqual([s.over, s.won, s.reason], [true, true, 'ko'], `Sieg auf Level ${level}`);
  }
  // zähes Team, das langsam tippt und nie ausweicht: der Kampf dauert und zeigt jede Attacke und die Wut
  const z = createBattle({ team: ['christian', 'hildegard', 'micha'].map(id => ({ ...F(id, 1), btc: 9000, maxBtc: 9000 })), enemy: makeBoss(J.bossDef(BOSS), 3), rng: seeded(21), sats: 5000 });
  const seen = spiele(z, { dodge: false, jeden: 12 });
  for (const t of ['hit:Zähler dreht', 'hit:Nachzahlung', 'hit:Rohrbruch', 'hit:Kalk', 'hit:Hildegard zahlt das Wasser', 'satsLost', 'stun', 'poisoned', 'heal', 'rage']) assert.ok(seen.has(t), `${t} kam im Kampf vor`);
  assert.equal(z.over, true);
  // schwaches Team: Niederlage
  const l = createBattle({ team: [F('ramona', 1)], enemy: makeBoss(J.bossDef(BOSS), 1), rng: seeded(22), sats: 5000 });
  spiele(l, { dodge: false });
  assert.deepEqual([l.over, l.won], [true, false]);
  assert.ok(['wiped', 'timeout'].includes(l.reason));
  const l5 = createBattle({ team: ['christian', 'viktor'].map(id => F(id, 5)), enemy: makeBoss(J.bossDef(BOSS), 5), rng: seeded(23), sats: 5000 });
  spiele(l5, { dodge: false });
  assert.deepEqual([l5.won, l5.reason], [false, 'wiped']);
});

test('Zeitfenster der Arena: vor dem 1.7. unsichtbar, im Juli da und Ziel der Charter-Haunebu, danach bleibt sie (ohne Charter)', () => {
  const ids = () => J.arenasNow().map(a => a.id), ziel = () => J.charterZiele().find(z => z.id === ARENA);
  at('2027-06-30T23:59');
  assert.deepEqual([ids().includes(ARENA), ziel()], [false, undefined]);
  at('2027-07-01T00:00');
  assert.equal(ids().includes(ARENA), true);
  assert.deepEqual((({ id, arena, monat, lat, lon }) => ({ id, arena, monat, lat, lon }))(ziel()), { id: ARENA, arena: ARENA, monat: 'm07-splash', lat: 51.3438464, lon: 7.4880115 });
  assert.match(ziel().text, /Charter-Haunebu gratis nach Hagen/);
  at('2027-07-31T23:59'); assert.ok(ziel());
  at('2027-08-01T00:00');
  assert.deepEqual([ids().includes(ARENA), ziel()], [true, undefined], 'bleibt, aber kein Charter mehr');
  assert.ok(J.arenenMitOrt().some(a => a.id === ARENA), 'danach Ziel der normalen Haunebu und Schild auf der Karte');
  at('2029-03-01T12:00'); assert.equal(ids().includes(ARENA), true);
  setClock(null);
});

test('Erfolg „Hildegard zahlt“: erst mit der Meisterung (Level 5 besiegt); der Arena-Stand übersteht das Laden', () => {
  at('2027-07-12T12:00');
  const save = emptySaveV3();
  save.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  catchReward(save, 'hildegard', 'normal', 1);
  J.setEnv({ getSave: () => save, persist: () => {}, toast: () => {}, online: null });
  for (let lv = 1; lv <= 4; lv++) arenaWin(save, ARENA, save.box[0].uid);
  assert.equal(J.checkAchievements(save, 1).some(a => a.id === 'm07-hildegard-zahlt'), false);
  arenaWin(save, ARENA, save.box[0].uid);
  assert.equal(save.arenaMastered[ARENA], true);
  assert.deepEqual(J.checkAchievements(save, 2).map(a => a.id), ['m07-hildegard-zahlt']);
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual([back.arenaLevels[ARENA], back.arenaMastered[ARENA], back.arenaOwners[ARENA], back.achievements['m07-hildegard-zahlt']], [5, true, save.box[0].uid, 2]);
  setClock(null);
});
