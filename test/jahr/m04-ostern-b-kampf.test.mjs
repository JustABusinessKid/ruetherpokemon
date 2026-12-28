// Ostern und Frühjahrsputz, Agent B: die zwei Arenen und ihre Bosse mit der echten Kampf-Engine.
// Osterinsel mit „Der Ur-Moai“, Viktors Wohnung mit „Der Mief“: jede Attacke, die Wut, die Rüther-Regeln, Sieg und Niederlage,
// dazu Christians Osterfrühschoppen (doppelter Dosenbier-Schaden am Ostersonntag) und der Mief nach „Lüften bei Viktor“.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { CONST, ARENAS, ARENA_BY_ID, BOSSES, RUETHER_BY_ID, RUETHERS, levelLabel, bossArt, pickLine, LINES } from '../../js/data.js';
import { emptySaveV3, catchReward } from '../../js/progress.js';
import { makeFighter, makeBoss, createBattle, tick, dodgeable, dealtK } from '../../js/battle.js';

const M = J.monat('m04-ostern'), W = M.b;
const at = s => setClock(new Date(s));
const F = (id, level = 1, rarity = 'normal') => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity, level });
const zaeh = f => ({ ...f, btc: 5000, maxBtc: 5000 }); // hält lange durch: der Test soll die Attacke sehen, nicht den K. o.
const nur = (id, i) => makeBoss({ ...BOSSES[id], charged: [BOSSES[id].charged[i]] }); // Boss mit nur dieser einen Lade-Attacke
function until(s, type, input = {}, max = 60_000) {
  for (let t = 0; t < max && !s.over; t += 50) { const e = tick(s, 50, input).find(x => x.type === type); if (e) return e; }
  return null;
}
const events = (s, ms, input = () => ({})) => { const out = []; for (let t = 0; t < ms && !s.over; t += 50) out.push(...tick(s, 50, input(s))); return out; };
const ausweichen = s => ({ dodge: !!s.enemy.warning?.dodgeable && !s.enemy.warning.dodged && s.enemy.warning.firesAt - s.time <= 200 });
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  return s;
}
// ein ganzer Kampf: tippt, weicht aus (wenn dodge), setzt Spezial-Attacken ein, sobald die Energie reicht (wenn spezial)
function kampf(bossId, team, { level = 1, dodge = true, taps = 1, spezial = true } = {}) {
  const s = createBattle({ team, enemy: makeBoss(J.bossDef(bossId), level), rng: () => 0.5 });
  while (!s.over) {
    const me = s.team[s.active], sp = spezial ? me.attacks.findIndex(a => a.damage > 0 && me.energy >= a.cost) : -1;
    tick(s, 50, { taps, ...(dodge && ausweichen(s)), special: sp >= 0 ? sp : null });
  }
  return s;
}

test('Arenen: Osterinsel ab Karfreitag und dauerhaft als Haunebu-Ziel, Gratis-Charter nur zu Ostern; Viktors Wohnung ab dem Frühjahrsputz und dauerhaft', () => {
  const mine = () => J.arenasNow().filter(a => a.jahr === 'm04-ostern').map(a => a.id);
  at('2027-03-25T23:59');
  assert.deepEqual([mine(), J.charterZiele(), J.arenenMitOrt().filter(a => a.jahr === 'm04-ostern')], [[], [], []], 'vor Karfreitag ist nichts da');
  at('2027-03-26T00:00');
  assert.deepEqual(mine(), ['m04-osterinsel'], 'Viktors Wohnung gibt es vor dem 6.4. nicht, auch nicht gesperrt');
  assert.deepEqual(J.charterZiele().map(z => [z.id, z.arena, z.lat, z.lon]), [['m04-osterflug', 'm04-osterinsel', -27.1258, -109.2769]], 'zu Ostern fliegt die Charter-Haunebu gratis');
  at('2027-04-05T23:59'); assert.equal(J.charterZiele().length, 1, 'Ostermontag-Woche bis 5.4. einschließlich');
  at('2027-04-06T00:00');
  assert.deepEqual([mine(), J.charterZiele()], [['m04-osterinsel', 'm04-wohnung'], []], 'ab dem 6.4.: Viktors Wohnung da, Charter vorbei');
  at('2027-06-15T12:00');
  assert.deepEqual(mine(), ['m04-osterinsel', 'm04-wohnung'], 'beide Arenen bleiben nach dem Fenster');
  assert.deepEqual(J.arenenMitOrt().filter(a => a.jahr === 'm04-ostern').map(a => a.id), ['m04-osterinsel', 'm04-wohnung'], 'mit Ort: Schild auf der Karte und Ziel der normalen Haunebu');
  const o = ARENA_BY_ID['m04-osterinsel'], w = ARENA_BY_ID['m04-wohnung'];
  assert.deepEqual([o.extra, w.extra, ARENAS.includes(o), ARENAS.includes(w), o.charter, o.boss, w.boss], [true, true, false, false, undefined, 'm04-moai', 'm04-mief']);
  assert.equal(levelLabel(o, 5), 'Lv. 5 · Herrscherin seit 1.000 Jahren');
  assert.equal(levelLabel(w, 4), 'Lv. 4 · Bad (unbenutzt)');
  assert.deepEqual([bossArt('m04-moai'), bossArt('m04-mief')], ['art/jahr/m04-ostern/b/boss-moai.png', 'art/jahr/m04-ostern/b/boss-mief.png']);
  assert.deepEqual([BOSSES['m04-moai'].name, BOSSES['m04-mief'].name], ['Der Ur-Moai', 'Der Mief']);
  assert.equal(BOSSES.schokohase || BOSSES['m04-schokohase'] || BOSSES['m04-putzroboter'], undefined, 'Schokohase und Putzroboter sind abgelehnt');
  setClock(null);
});

test('Ur-Moai: Steinblick trifft schnell, „Junge, komm mal her“ betäubt (Ausweichen rettet), Hildegard hört ihren eigenen Spruch nicht', () => {
  const B = BOSSES['m04-moai'];
  assert.deepEqual(B.charged.map(a => a.name), ['Junge, komm mal her', 'Familientreffen der Köpfe', 'Sonntagsbraten']);
  let s = createBattle({ team: [zaeh(F('christian'))], enemy: makeBoss(B) });
  let e = until(s, 'enemyAttack');
  assert.deepEqual([e.kind, e.attack.name, e.damage, s.time], ['fast', 'Steinblick', 16, 2400]);
  s = createBattle({ team: [zaeh(F('christian'))], enemy: nur('m04-moai', 0) });
  e = until(s, 'stun');
  assert.deepEqual([e.target, e.ms, s.team[0].status.stunUntil - s.time], ['me', 2500, 2500]);
  assert.deepEqual(tick(s, 50, { taps: 1 }).map(x => x.type), ['stunnedTap'], 'herangezogen: betäubt kann der Rüther nicht tippen');
  // ausgewichen: keine Betäubung
  s = createBattle({ team: [zaeh(F('christian'))], enemy: nur('m04-moai', 0) });
  assert.equal(events(s, 14_000, ausweichen).some(x => x.type === 'stun'), false);
  // Rüther-Regel: Hildegard ist gegen die Attacke immun, gegen den Steinblick nicht
  s = createBattle({ team: [zaeh(F('hildegard'))], enemy: nur('m04-moai', 0) });
  const ev = events(s, 14_000);
  const junge = ev.find(x => x.type === 'enemyAttack' && x.kind === 'charged');
  assert.deepEqual([junge.attack.name, junge.damage, junge.immune, ev.some(x => x.type === 'stun')], ['Junge, komm mal her', 0, true, false]);
  assert.ok(ev.some(x => x.type === 'enemyAttack' && x.kind === 'fast' && x.damage === 16));
});

test('Ur-Moai: „Familientreffen der Köpfe“ gräbt Christian- und Micha-Moai aus, sie schlagen 10 s mit; Sonntagsbraten heilt', () => {
  let s = createBattle({ team: [zaeh(F('ramona'))], enemy: nur('m04-moai', 1) });
  const e = until(s, 'enemySummoned');
  assert.deepEqual(e.names, ['Christian-Moai', 'Micha-Moai']);
  assert.deepEqual(e.arts, ['art/jahr/m04-ostern/b/boss-moai-christian.png', 'art/jahr/m04-ostern/b/boss-moai-micha.png'], 'eigene Bilder: die echten Gesichter in Stein');
  assert.equal(dodgeable(BOSSES['m04-moai'].charged[1]), false, 'nicht abwehrbar, wie Hildegards eigenes Familientreffen');
  const hits = events(s, 9_950).filter(x => x.type === 'enemySummon'); // bis kurz vor der nächsten Lade-Attacke (die riefe sie neu)
  assert.deepEqual([hits.length, hits.every(h => h.damage === 4), new Set(hits.map(h => h.name)).size], [18, true, 2], 'zwei Köpfe, jede Sekunde ein Schlag mit 4');
  s = createBattle({ team: [zaeh(F('ramona'))], enemy: nur('m04-moai', 2) });
  s.enemy.btc -= 200;
  const h = until(s, 'heal');
  assert.deepEqual([h.target, h.amount, s.enemy.btc], ['enemy', 55, 700 - 200 + 55]);
});

test('Ur-Moai: in der Wut reißt der Stein, das Bild wechselt auf das echte Gesicht, er wird schneller', () => {
  const s = createBattle({ team: [zaeh(F('micha'))], enemy: makeBoss(J.bossDef('m04-moai')) });
  s.enemy.btc = Math.floor(s.enemy.maxBtc * 0.5);
  const r = events(s, 100).find(x => x.type === 'rage');
  assert.deepEqual({ name: r.name, art: r.art }, { name: 'Der Stein reißt', art: 'art/jahr/m04-ostern/b/boss-moai-wut.png' });
  assert.deepEqual([s.enemy.rage, s.enemy.fastEvery, s.enemy.chargedEvery], [true, CONST.RAGE_FAST_EVERY, CONST.RAGE_CHARGED_EVERY]);
  assert.equal(pickLine('m04-moai', 'rage'), 'Jetzt reißt mir aber der Stein!');
});

test('Ur-Moai: Kampf bis zum Sieg und bis zur Niederlage, auf Level 1 und Level 5', () => {
  const stark = () => [F('christian', 20, 'legendaer'), F('micha', 20, 'legendaer'), F('ramona', 20, 'legendaer')];
  let s = kampf('m04-moai', stark());
  assert.deepEqual([s.won, s.reason], [true, 'ko']);
  s = kampf('m04-moai', stark(), { level: 5 });
  assert.deepEqual([s.over, s.won], [true, true], 'auch Level 5 ist mit einem starken Team zu schaffen');
  s = kampf('m04-moai', [F('ramona')], { dodge: false, spezial: false });
  assert.deepEqual([s.won, s.reason], [false, 'wiped']);
  s = kampf('m04-moai', [F('christian', 5), F('hildegard', 5), F('micha', 5)], { level: 5, dodge: false, spezial: false });
  assert.equal(s.won, false, 'Level 5 ohne Ausweichen mit einem schwachen Team geht verloren');
});

test('Der Mief: Sockenstapel, „Atme ruhig tief ein“ vergiftet, Argumentationslogik betäubt, die Deobombe heilt ihn', () => {
  const B = BOSSES['m04-mief'];
  assert.deepEqual(B.charged.map(a => a.name), ['Atme ruhig tief ein', 'Ungeschlagene Argumentationslogik', 'Deobombe']);
  let s = createBattle({ team: [zaeh(F('christian'))], enemy: makeBoss(B) });
  let e = until(s, 'enemyAttack');
  assert.deepEqual([e.kind, e.attack.name, e.damage, s.time], ['fast', 'Sockenstapel', 13, 2300]);
  // Gift: 5 je Sekunde, 7 Sekunden
  s = createBattle({ team: [zaeh(F('christian'))], enemy: nur('m04-mief', 0) });
  e = until(s, 'poisoned');
  assert.deepEqual([e.target, e.ms], ['me', 7000]);
  const gift = events(s, 7_100).filter(x => x.type === 'poison');
  assert.deepEqual([gift.length, gift.every(x => x.damage === 5)], [7, true]);
  // Betäubung mit Viktors Spruch: Der Name der Lade-Attacke ist der Ausruf im Kampf
  s = createBattle({ team: [zaeh(F('christian'))], enemy: nur('m04-mief', 1) });
  e = until(s, 'stun');
  assert.deepEqual([e.target, e.ms], ['me', 3000]);
  assert.ok(LINES.viktor.fight.includes(`${B.charged[1].name}.`), 'der Ausruf ist Viktors eigener Spruch');
  assert.ok(LINES['m04-mief'].fight.includes('Deutsche Bank ist kein Geringverdiener.'));
  // Deobombe: Heilung, wirkt immer
  s = createBattle({ team: [zaeh(F('christian'))], enemy: nur('m04-mief', 2) });
  s.enemy.btc -= 300;
  e = until(s, 'heal', ausweichen(s));
  assert.deepEqual([e.target, e.amount, dodgeable(B.charged[2])], ['enemy', 50, false]);
});

test('Der Mief: Viktor macht gegen ihn halben Schaden; wer bei Viktor gelüftet hat, kämpft gegen 20 % weniger HP', () => {
  const tap = id => { const s = createBattle({ team: [F(id, 10)], enemy: makeBoss(BOSSES['m04-mief']) }), hp = s.enemy.btc; tick(s, 50, { taps: 1 }); return [hp - s.enemy.btc, dealtK(s, s.team[0])]; };
  const tapMoai = id => { const s = createBattle({ team: [F(id, 10)], enemy: makeBoss(BOSSES['m04-moai']) }), hp = s.enemy.btc; tick(s, 50, { taps: 1 }); return hp - s.enemy.btc; };
  const voll = Math.floor(CONST.FAST_DAMAGE * F('viktor', 10).power);
  assert.deepEqual(tap('viktor'), [Math.floor(CONST.FAST_DAMAGE * F('viktor', 10).power * 0.5), 0.5]);
  assert.equal(tapMoai('viktor'), voll, 'nur gegen den Mief');
  assert.equal(tap('christian')[1], 1, 'die anderen schlagen normal zu');
  // Giftgas von Viktor: auch die Spezial-Attacke nur halb
  const s = createBattle({ team: [F('viktor', 10)], enemy: makeBoss(BOSSES['m04-mief']) });
  s.team[0].energy = 100;
  const sp = tick(s, 50, { special: 0 }).find(x => x.type === 'special');
  assert.equal(sp.damage, Math.floor(10 * F('viktor', 10).power * 0.5));
  // −20 % HP nach „Lüften bei Viktor“ (Mission von A), nur in dieser Arena
  const save = fresh(), w = ARENA_BY_ID['m04-wohnung'];
  at('2027-04-21T12:00');
  assert.deepEqual(J.battleMods(save, w, ['christian']), { hp: 1, reward: 1, power: 1 });
  save.questLog['m04-lueften'] = { done: true };
  assert.deepEqual(J.battleMods(save, w, ['christian']), { hp: 0.8, reward: 1, power: 1 });
  assert.deepEqual(J.battleMods(save, ARENA_BY_ID['m04-osterinsel'], ['christian']), { hp: 1, reward: 1, power: 1 });
  const e = J.modBoss(makeBoss(J.bossDef('m04-mief'), 1), J.battleMods(save, w, []));
  assert.deepEqual([e.btc, e.maxBtc], [448, 448], '560 × 0,8');
  at('2028-02-01T12:00'); assert.equal(J.battleMods(save, w, []).hp, 0.8, 'gilt auch nach dem Fenster weiter');
  setClock(null);
});

test('Der Mief: Kampf bis zum Sieg und bis zur Niederlage, auf Level 1 und Level 5', () => {
  const stark = () => [F('christian', 20, 'legendaer'), F('hildegard', 20, 'legendaer'), F('micha', 20, 'legendaer')];
  let s = kampf('m04-mief', stark());
  assert.deepEqual([s.won, s.reason], [true, 'ko']);
  s = kampf('m04-mief', stark(), { level: 5 });
  assert.equal(s.won, true);
  s = kampf('m04-mief', [F('ramona')], { dodge: false, spezial: false });
  assert.deepEqual([s.won, s.reason], [false, 'wiped'], 'allein, ohne Ausweichen und ohne Spezial-Attacken: der Mief gewinnt');
  s = kampf('m04-mief', [F('christian', 5), F('hildegard', 5), F('ramona', 5)], { level: 5, dodge: false, spezial: false });
  assert.equal(s.won, false);
  s = kampf('m04-mief', [F('viktor', 10)], { level: 5, dodge: false, spezial: false });
  assert.equal(s.won, false, 'Viktor allein kommt mit halbem Schaden nicht durch');
});

test('Requisiten der Attacken schlagen innerhalb der Warnzeit ein; Sprüche ohne verbotene Themen', () => {
  for (const id of ['m04-moai', 'm04-mief']) {
    const B = BOSSES[id];
    assert.ok(B.fast.show.ms <= 600, `${id}: schnelle Attacke höchstens 600 ms`);
    for (const a of B.charged) if (a.show) assert.ok(a.show.ms <= 900 && ['arc-to-me', 'drop-on-me', 'crash-at-me', 'rise-at-enemy'].includes(a.show.path), `${id}: ${a.name}`);
    for (const k of ['appear', 'fight', 'rage', 'defeat']) assert.ok(LINES[id][k].length, `${id}: Sprüche ${k}`);
  }
  // Heilung steigt beim Boss auf, alles andere fliegt auf mich
  assert.deepEqual([BOSSES['m04-moai'].charged[2].show.path, BOSSES['m04-mief'].charged[2].show.path], ['rise-at-enemy', 'rise-at-enemy']);
  assert.equal(/stefan|hitler|jud|jüd/i.test(JSON.stringify(W.lines)), false);
});

test('Christians Osterfrühschoppen: am Ostersonntag macht „Werfen mit Dosenbier“ 24 Stunden doppelten Schaden, überall', () => {
  const save = fresh(), wild = { id: 'wild', boss: null };
  at('2027-03-27T23:59'); assert.equal(J.battleMods(save, wild, ['christian']).attacks, undefined, 'Karsamstag noch nicht');
  at('2027-03-28T00:00');
  assert.deepEqual(J.battleMods(save, wild, ['christian']).attacks, { 'Werfen mit Dosenbier': 2 });
  assert.deepEqual(J.staerken(save), { 'Werfen mit Dosenbier': { k: 2, grund: 'Osterfrühschoppen' } });
  assert.deepEqual(J.battleMods(save, ARENA_BY_ID.huettenberg, ['christian']).attacks, { 'Werfen mit Dosenbier': 2 }, 'auch in den alten Arenen');
  const [c] = J.modTeam([F('christian')], J.battleMods(save, ARENA_BY_ID['m04-osterinsel'], ['christian']));
  assert.deepEqual(c.attacks.map(a => [a.name, a.damage]), [['Plus 70 Prozent', 40], ['Vice-President-Handschlag', 10], ['Werfen mit Dosenbier', 40]]);
  // im Kampf: der Wurf trifft doppelt so hart
  const wurf = team => { const s = createBattle({ team, enemy: makeBoss(BOSSES['m04-moai']) }); s.team[0].energy = 100; return tick(s, 50, { special: 2 }).find(x => x.type === 'special').damage; };
  assert.equal(wurf([c]), 2 * wurf([F('christian')]));
  at('2027-03-28T23:59'); assert.equal(J.battleMods(save, wild, ['christian']).attacks['Werfen mit Dosenbier'], 2);
  at('2027-03-29T00:00'); assert.equal(J.battleMods(save, wild, ['christian']).attacks, undefined, 'Ostermontag ist es vorbei');
  assert.equal(RUETHER_BY_ID.christian.attacks[2].damage, 20, 'die Grunddaten bleiben');
  setClock(null);
});
