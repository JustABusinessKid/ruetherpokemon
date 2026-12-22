// Blackout, Agent B: Arena „Umspannwerk Hagen“ mit dem Boss „Christians Mining-Farm“. Jede Attacke, die Wut, die Rüther-Regel und
// die Dosenbier-Sperre zeigen ihre Wirkung in der echten Kampf-Engine; der Boss kämpft bis zum Sieg und bis zur Niederlage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { CONST, RUETHERS, RUETHER_BY_ID, ARENAS, ARENA_BY_ID, BOSSES, levelLabel, bossArt, pickLine } from '../../js/data.js';
import { emptySaveV3, catchReward, arenaWin } from '../../js/progress.js';
import { makeFighter, makeBoss, createBattle, tick, dodgeable, dealtK } from '../../js/battle.js';
import { datei } from './hilfe.mjs';

const BOSS = 'm11-miningfarm', ARENA = 'm11-umspannwerk', M = J.monat('m11-blackout'), DEF = M.b.bosses[BOSS];
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const F = (id, level = 5, rarity = 'normal') => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity, level });
const atk = name => DEF.charged.find(a => a.name === name);
// Boss mit nur dieser einen Lade-Attacke (und einer schnellen, die nie kommt): so zeigt sich ihre Wirkung allein
const nur = (name, x = {}) => makeBoss({ ...DEF, id: BOSS, fast: { ...DEF.fast, every: 600_000 }, charged: [atk(name)], rage: null, ...x });
const events = (s, ms, input = () => ({})) => { const out = []; for (let t = 0; t < ms && !s.over; t += 50) out.push(...tick(s, 50, input(s))); return out; };
const ausweichen = s => ({ dodge: !!s.enemy.warning && !s.enemy.warning.dodged && s.enemy.warning.firesAt - s.time <= 500 && s.enemy.warning.firesAt - s.time > CONST.DODGE_PERFECT });
function fresh(nickname = 'Adolf') {
  const s = emptySaveV3();
  s.profile = { nickname, avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  return s;
}
const env = (save, extra = {}) => J.setEnv({ getSave: () => save, persist: () => {}, toast: () => {}, popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: () => {}, back: () => {}, busy: () => false, online: null, pos: () => null, kurs: () => null, ...extra });

test('Arena „Umspannwerk Hagen“: vor dem 1.11. unsichtbar, im Blackout per Event-Screen und Charter erreichbar, bleibt dauerhaft', () => {
  env(fresh());
  const da = () => J.arenasNow().some(a => a.id === ARENA);
  at('2027-10-31T23:59'); assert.deepEqual([da(), J.charterZiele().some(z => z.id === ARENA), J.arenenMitOrt().some(a => a.id === ARENA)], [false, false, false]);
  at('2027-11-01T00:00');
  assert.equal(da(), true);
  assert.deepEqual(J.charterZiele().filter(z => z.monat === 'm11-blackout').map(z => [z.id, z.arena, z.lat, z.lon]), [[ARENA, ARENA, 51.3987, 7.5262]], 'Ziel der Charter-Haunebu, kostenlos im Fenster');
  at('2027-11-28T00:00');
  assert.deepEqual([da(), J.charterZiele().some(z => z.id === ARENA), J.arenenMitOrt().some(a => a.id === ARENA)], [true, false, true], 'nach dem Blackout kein Charter mehr, aber die Arena bleibt mit Ort (Ziel der normalen Haunebu)');
  at('2029-06-01T12:00'); assert.equal(da(), true);
  const a = ARENA_BY_ID[ARENA];
  assert.deepEqual({ name: a.name, boss: a.boss, extra: a.extra, bleibt: a.bleibt, charter: a.charter, inKarte: ARENAS.includes(a) }, { name: 'Umspannwerk Hagen', boss: BOSS, extra: true, bleibt: true, charter: true, inKarte: false });
  assert.deepEqual([1, 2, 3, 4, 5].map(l => levelLabel(a, l)), ['Lv. 1 · Testlauf', 'Lv. 2 · Volllast', 'Lv. 3 · Überhitzt', 'Lv. 4 · Netz weg', 'Lv. 5 · Halving']);
  assert.match(a.text, /Nicht mein Baby/);
  assert.ok(datei(a.bg) && datei(bossArt(BOSS)) && datei(DEF.rage.art), 'Kulisse, Boss und Wut-Bild liegen im eigenen Ordner');
  assert.equal(BOSSES[BOSS].name, 'Christians Mining-Farm');
  for (const k of ['appear', 'fight', 'rage', 'defeat']) assert.ok(pickLine(BOSS, k), `Spruch ${k}`);
  assert.equal(pickLine(BOSS, 'appear', () => 0), 'Hashrate läuft aber.');
  setClock(null);
});

test('Boss hat genau die Attacken des Plans: Hashrate, Überhitzung, Kurzschluss, Lüfterorkan, „Block gefunden!“, Wut „Difficulty Adjustment“', () => {
  assert.equal(DEF.fast.name, 'Hashrate');
  assert.deepEqual(DEF.charged.map(a => a.name), ['Überhitzung', 'Kurzschluss', 'Lüfterorkan', 'Block gefunden!']);
  assert.deepEqual([DEF.rage.name, DEF.rage.add.map(a => a.name)], ['Difficulty Adjustment', ['Difficulty Adjustment']]);
  for (const a of [DEF.fast, ...DEF.charged, ...DEF.rage.add]) { if (a.show.src) assert.ok(datei(a.show.src), a.name); else assert.ok(datei(`art/fx-${a.show.prop}.png`), a.name); assert.ok(a.show.ms == null || a.show.ms <= (a === DEF.fast ? 600 : 900), `${a.name}: Animation schlägt in der Warnzeit ein`); }
});

test('Hashrate ist die schnelle Attacke: öfter als bei jedem alten Arena-Boss, 9 Schaden auf Level 1, skaliert mit dem Level', () => {
  assert.ok(Object.values(BOSSES).filter(b => !/^m\d\d-/.test(b.id)).every(b => DEF.fast.every < b.fast.every), 'kürzester Abstand');
  const s = createBattle({ team: [F('hildegard')], enemy: makeBoss(DEF) }), hp = s.team[0].btc;
  const hits = events(s, 9000).filter(e => e.type === 'enemyAttack' && e.kind === 'fast');
  assert.ok(hits.length >= 4, `mindestens vier Treffer in 9 s: ${hits.length}`);
  assert.deepEqual([hits[0].attack.name, hits[0].damage], ['Hashrate', 9]);
  assert.ok(s.team[0].btc <= hp - 36);
  assert.equal(makeBoss(DEF, 5).fast.damage, 18);
});

test('Überhitzung: 18 Schaden und Brand (6 je Sekunde für 6 s); Ausweichen verhindert den Brand', () => {
  const s = createBattle({ team: [F('hildegard', 20)], enemy: nur('Überhitzung') }), hp = s.team[0].btc;
  const ev = events(s, 17_500);
  assert.deepEqual(ev.find(e => e.type === 'enemyAttack').damage, 18);
  assert.deepEqual(ev.find(e => e.type === 'poisoned'), { type: 'poisoned', target: 'me', ms: 6000 });
  const brand = ev.filter(e => e.type === 'poison' && e.target === 'me');
  assert.deepEqual([brand.length, brand[0].damage, hp - s.team[0].btc], [6, 6, 18 + 36]);
  const d = createBattle({ team: [F('hildegard', 20)], enemy: nur('Überhitzung') });
  assert.equal(events(d, 17_500, ausweichen).some(e => e.type === 'poisoned'), false);
});

test('Kurzschluss: 2 s ist das Bild komplett schwarz; wer ausweicht, behält das Bild', () => {
  assert.equal(atk('Kurzschluss').blackout, 2000);
  assert.equal(dodgeable(atk('Kurzschluss')), true);
  const s = createBattle({ team: [F('hildegard')], enemy: nur('Kurzschluss') });
  const e = events(s, 11_000).find(x => x.type === 'blackout');
  assert.equal(e.ms, 2000);
  assert.equal(s.blackoutUntil, 10_000 + 2000);
  const d = createBattle({ team: [F('hildegard')], enemy: nur('Kurzschluss') });
  assert.equal(events(d, 11_000, ausweichen).some(x => x.type === 'blackout'), false);
});

test('Lüfterorkan: der schwerste Treffer (50), Ausweichen lässt nur ein Viertel durch, „Perfekt!“ nichts', () => {
  const o = atk('Lüfterorkan');
  assert.ok([DEF.fast, ...DEF.charged, ...DEF.rage.add].every(a => a.damage <= o.damage));
  const treffer = input => { const s = createBattle({ team: [F('hildegard', 20)], enemy: nur('Lüfterorkan') }); return events(s, 11_000, input).find(e => e.type === 'enemyAttack'); };
  assert.equal(treffer(() => ({})).damage, 50);
  assert.deepEqual([treffer(ausweichen).damage, treffer(ausweichen).dodged], [Math.floor(50 * CONST.DODGE_FACTOR), true]);
  const perfekt = treffer(s => ({ dodge: !!s.enemy.warning && !s.enemy.warning.dodged && s.enemy.warning.firesAt - s.time <= 200 }));
  assert.deepEqual([perfekt.damage, perfekt.perfect], [0, true]);
});

test('„Block gefunden!“ heilt die Farm um 70, auch wenn man ausweicht', () => {
  assert.equal(dodgeable(atk('Block gefunden!')), false, 'nicht abwehrbar');
  const s = createBattle({ team: [F('hildegard')], enemy: nur('Block gefunden!') });
  s.enemy.btc -= 200;
  const vor = s.enemy.btc, e = events(s, 11_000, ausweichen).find(x => x.type === 'heal' && x.target === 'enemy');
  assert.deepEqual([e.amount, s.enemy.btc], [70, vor + 70]);
});

test('Wut „Difficulty Adjustment“ bei halber Energie: Name, rotes Bild, schneller, die neue Attacke kommt zuerst und halbiert 4 s lang jeden Treffer', () => {
  const s = createBattle({ team: [F('hildegard', 20)], enemy: makeBoss(DEF, 2) });
  s.enemy.btc = Math.floor(s.enemy.maxBtc * 0.5) + 1;
  assert.equal(events(s, 100).some(e => e.type === 'rage'), false, 'knapp über der Hälfte noch nicht');
  s.enemy.btc = Math.floor(s.enemy.maxBtc * 0.5);
  const r = events(s, 100).find(e => e.type === 'rage');
  assert.deepEqual(r, { type: 'rage', name: 'Difficulty Adjustment', art: 'art/jahr/m11-blackout/b/boss-miningfarm-wut.png' });
  assert.deepEqual([s.enemy.fastEvery, s.enemy.chargedEvery, s.enemy.charged[s.enemy.chargedIndex].name], [1200, 6500, 'Difficulty Adjustment']);
  assert.equal(s.enemy.charged[s.enemy.chargedIndex].damage, Math.floor(30 * 1.25), 'skaliert mit dem Arena-Level');
  const ev = events(s, 8000), sh = ev.find(e => e.type === 'shield');
  assert.deepEqual({ ms: sh.ms, block: sh.block }, { ms: 4000, block: 0.5 });
  s.tapCooldown = 0;
  const a = s.enemy.btc; s.time = s.enemy.shieldUntil - 300; tick(s, 50, { taps: 1 });
  const halb = a - s.enemy.btc;
  s.time = s.enemy.shieldUntil + 1; s.tapCooldown = 0;
  const b = s.enemy.btc; tick(s, 50, { taps: 1 });
  assert.ok(halb > 0 && (b - s.enemy.btc) >= halb * 2 - 1, `hinter dem Schild die Hälfte: ${halb} gegen ${b - s.enemy.btc}`);
});

test('Rüther-Regel „Nicht mein Baby“: Christian macht halben Schaden (Tippen und Spezial), alle anderen vollen', () => {
  const s = createBattle({ team: [F('christian'), F('micha')], enemy: makeBoss(DEF) });
  assert.deepEqual([dealtK(s, s.team[0]), dealtK(s, s.team[1])], [0.5, 1]);
  const hp = s.enemy.btc; tick(s, 50, { taps: 1 });
  const voll = CONST.FAST_DAMAGE * s.team[0].power;
  assert.equal(hp - s.enemy.btc, Math.floor(voll * 0.5));
  s.team[0].energy = 100; const b = s.enemy.btc; tick(s, 50, { special: 0 }); // Plus 70 Prozent: 40
  assert.equal(b - s.enemy.btc, Math.floor(40 * s.team[0].power * 0.5));
  s.tapCooldown = 0; const c = s.enemy.btc; tick(s, 50, { switchTo: 1, taps: 1 });
  assert.equal(c - s.enemy.btc, Math.floor(CONST.FAST_DAMAGE * s.team[1].power), 'Micha im selben Team trifft voll');
  assert.equal(RUETHER_BY_ID.christian.attacks[0].damage, 40, 'die Grunddaten bleiben');
});

// Ein ganzer Kampf: tippt alle `tap` Takte, zündet Spezial-Attacken, weicht Lade-Attacken mit Wahrscheinlichkeit `c` aus
function kampf(team, level, { tap, c }, seed = 3) {
  const s = createBattle({ team, enemy: makeBoss(J.bossDef(BOSS), level), rng: rng(seed), sats: 5000 }), r = rng(seed + 9), seen = new Set();
  for (let i = 0; !s.over; i++) {
    const w = s.enemy.warning, me = s.team[s.active];
    if (w && w.will == null) w.will = w.kind === 'charged' && r() < c;
    const sp = me.attacks.findIndex(a => me.energy >= a.cost && !(a.once && me.used[a.name]));
    for (const e of tick(s, 50, { taps: i % tap === 0 ? 1 : 0, dodge: !!w && w.dodgeable && !w.dodged && w.will && w.firesAt - s.time <= 450, special: sp >= 0 && i % 10 === 0 ? sp : null })) seen.add(e.type === 'enemyAttack' ? e.attack.name : e.type);
  }
  return { s, seen };
}

test('Kampf bis zum Sieg: ein eingespieltes Team schafft die Farm auf Level 1 und auf Level 5 („Halving“); alle Attacken kommen vor', () => {
  const stark = () => [F('hildegard', 20, 'episch'), F('micha', 20, 'episch'), F('ramona', 20, 'episch')];
  for (const level of [1, 5]) {
    const { s } = kampf(stark(), level, { tap: 6, c: 0.8 });
    assert.deepEqual([s.over, s.won, s.reason, s.enemy.btc], [true, true, 'ko', 0], `Sieg auf Level ${level}`);
  }
  // ein zäher Kampf zeigt alles: jede Attacke, die Wut, Brand, Dunkelheit, Heilung, Schild
  const lang = kampf([F('hildegard', 12), F('micha', 12), F('ramona', 12)].map(f => ({ ...f, btc: 4000, maxBtc: 4000 })), 5, { tap: 14, c: 0 });
  for (const n of ['Hashrate', 'Überhitzung', 'Kurzschluss', 'Lüfterorkan', 'Block gefunden!', 'Difficulty Adjustment', 'rage', 'poisoned', 'blackout', 'heal', 'shield']) assert.ok(lang.seen.has(n), `${n} kam im Kampf vor`);
});

test('Kampf bis zur Niederlage: ein einzelner Anfänger wird besiegt, ein mittleres Team scheitert auf Level 5 an der Zeit', () => {
  const einer = kampf([F('micha', 1)], 1, { tap: 10, c: 0 });
  assert.deepEqual([einer.s.won, einer.s.reason, einer.s.team[0].btc], [false, 'wiped', 0]);
  assert.ok(einer.s.enemy.btc > 0);
  const mittel = kampf([F('hildegard', 10), F('micha', 10), F('ramona', 10)], 5, { tap: 7, c: 0.5 });
  assert.deepEqual([mittel.s.over, mittel.s.won], [true, false]);
  // mit Christian vorn dauert derselbe Kampf länger als ohne ihn (halber Schaden)
  const mit = kampf([F('christian', 10), F('micha', 10), F('ramona', 10)], 1, { tap: 7, c: 0.5 }), ohne = kampf([F('hildegard', 10), F('micha', 10), F('ramona', 10)], 1, { tap: 7, c: 0.5 });
  assert.ok(mit.s.won && ohne.s.won && mit.s.time > ohne.s.time, `mit Christian ${mit.s.time} ms, ohne ${ohne.s.time} ms`);
});

test('Stromrechnung: Christians Dosenbier-Wurf ist nach „Licht an“ am 27.11. gesperrt (Kampf und Quest), am 1. Advent wieder frei', () => {
  const save = fresh(); env(save);
  const wild = { id: 'wild', boss: null }, GRUND = 'Stromrechnung: kein Dosenbier bis zum 1. Advent.';
  at('2027-11-27T10:00');
  const gesperrt = () => [J.sperren(save).kampf['Werfen mit Dosenbier'], J.sperren(save).quest.beer];
  assert.deepEqual(gesperrt(), [undefined, undefined], 'ohne „Licht an“ keine Stromrechnung');
  save.questLog['m11-licht-an'] = { done: true };
  assert.deepEqual(gesperrt(), [GRUND, GRUND]);
  const mods = J.battleMods(save, wild, ['christian']);
  assert.equal(mods.locks['Werfen mit Dosenbier'], GRUND);
  const team = J.modTeam([F('christian')], mods), i = team[0].attacks.findIndex(a => a.name === 'Werfen mit Dosenbier');
  assert.equal(team[0].attacks[i].locked, GRUND, 'der Knopf bleibt sichtbar, mit Grund');
  const s = createBattle({ team, enemy: makeBoss(DEF) }); s.team[0].energy = 100;
  assert.ok(tick(s, 50, { special: i }).some(e => e.type === 'specialDenied'), 'im Kampf geht der Wurf nicht');
  assert.equal(tick(s, 50, { special: 0 }).some(e => e.type === 'specialDenied'), false, 'die anderen Attacken gehen');
  // auch für den Mitspieler: Das Licht ist für beide an (gemeinsamer Stand im System)
  const anderer = fresh('BTC'); env(anderer);
  J.apiFor(M).state.an = true;
  assert.equal(J.sperren(anderer).kampf['Werfen mit Dosenbier'], GRUND);
  env(save);
  at('2027-11-26T23:59'); assert.deepEqual(gesperrt(), [undefined, undefined], 'vor dem Finale nie');
  at('2027-11-27T23:59'); assert.deepEqual(gesperrt(), [GRUND, GRUND]);
  at('2027-11-28T00:00'); assert.deepEqual(gesperrt(), [undefined, undefined], '1. Advent: wieder frei');
  setClock(null);
});

test('Erfolg „Hashrate gedrosselt“: nach dem ersten Sieg über die Farm, auch nach dem Blackout noch', () => {
  const save = fresh(); env(save);
  at('2028-02-10T12:00');
  assert.equal(J.checkAchievements(save, 5).some(a => a.id === 'm11-erfolg-hashrate'), false);
  arenaWin(save, ARENA, save.box[0].uid);
  assert.deepEqual(J.checkAchievements(save, 6).map(a => a.id).filter(id => id.startsWith('m11-')), ['m11-erfolg-hashrate']);
  setClock(null);
});
