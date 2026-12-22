// Lichterkrieg, Agent B: Arena „Vorgarten Rubbert“ mit dem Boss „Vater Rubbert in Lichterkette“. Jede Attacke und die Wut zeigen
// ihre Wirkung in der echten Kampf-Engine; der Boss kämpft bis zum Sieg und bis zur Niederlage; Fenster, Level-Namen, Erfolg.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { CONST, RUETHERS, RUETHER_BY_ID, ARENAS, ARENA_BY_ID, BOSSES, levelLabel, bossArt, pickLine } from '../../js/data.js';
import { emptySaveV3, catchReward, arenaWin, arenaScale } from '../../js/progress.js';
import { makeFighter, makeBoss, createBattle, tick, dodgeable } from '../../js/battle.js';
import { bossHitMs, stunText } from '../../js/battle-ui.js';
import { ORT } from '../../js/jahr/m12-lichterkrieg/b/system.js';
import { datei } from './hilfe.mjs';

const ID = 'm12-lichterkrieg', BOSS = 'm12-vater', ARENA = 'm12-vorgarten', M = J.monat(ID), DEF = M.b.bosses[BOSS], P = 'art/jahr/m12-lichterkrieg/b/';
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const F = (id, level = 5, rarity = 'normal') => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity, level });
const atk = name => DEF.charged.find(a => a.name === name);
// Boss mit nur dieser einen Lade-Attacke (und einer schnellen, die nie kommt): so zeigt sich ihre Wirkung allein. Sie schlägt bei 10 s ein.
const nur = (name, x = {}) => makeBoss({ ...DEF, id: BOSS, fast: { ...DEF.fast, every: 600_000 }, charged: [atk(name)], rage: null, ...x });
const events = (s, ms, input = () => ({})) => { const out = []; for (let t = 0; t < ms && !s.over; t += 50) out.push(...tick(s, 50, input(s)).map(e => ({ ...e, at: s.time }))); return out; };
const ausweichen = s => ({ dodge: !!s.enemy.warning && !s.enemy.warning.dodged && s.enemy.warning.firesAt - s.time <= 500 && s.enemy.warning.firesAt - s.time > CONST.DODGE_PERFECT });
const tipp = s => { s.tapCooldown = 0; const vor = s.enemy.btc, ev = tick(s, 50, { taps: 1 }); return { ev, schaden: vor - s.enemy.btc }; };
function fresh(nickname = 'Adolf') {
  const s = emptySaveV3();
  s.profile = { nickname, avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  return s;
}
const env = (save, extra = {}) => J.setEnv({ getSave: () => save, persist: () => {}, toast: () => {}, popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: () => {}, back: () => {}, busy: () => false, online: null, pos: () => null, kurs: () => null, fx: { regen() {}, feuerwerk() {} }, ...extra });

test('Arena „Vorgarten Rubbert“: vor dem 1. Advent unsichtbar, im Fenster per Event-Screen und Charter erreichbar, nach dem 6.1. sind die Rubberts wieder ausgezogen', () => {
  env(fresh());
  const da = () => [J.arenasNow().some(a => a.id === ARENA), J.charterZiele().some(z => z.id === ARENA), J.arenenMitOrt().some(a => a.id === ARENA)];
  at('2027-11-27T23:59'); assert.deepEqual(da(), [false, false, false]);
  at('2027-11-28T00:00'); assert.deepEqual(da(), [true, true, true]);
  assert.deepEqual(J.charterZiele().filter(z => z.monat === ID).map(z => [z.id, z.arena, z.lat, z.lon]), [[ARENA, ARENA, ORT.arena.lat, ORT.arena.lon]], 'Ziel der Charter-Haunebu: niemand muss nach Hagen');
  at('2028-01-06T23:59'); assert.deepEqual(da(), [true, true, true]);
  at('2028-01-07T00:00'); assert.deepEqual(da(), [false, false, false], '„für den Dezember“: die Arena bleibt nicht');
  const a = ARENA_BY_ID[ARENA], h = ARENA_BY_ID.huettenberg;
  assert.deepEqual({ name: a.name, boss: a.boss, extra: a.extra, bleibt: !!a.bleibt, charter: a.charter, inKarte: ARENAS.includes(a) }, { name: 'Vorgarten Rubbert', boss: BOSS, extra: true, bleibt: false, charter: true, inKarte: false });
  assert.deepEqual([1, 2, 3, 4, 5].map(l => levelLabel(a, l)), ['Lv. 1 · 1. Advent', 'Lv. 2 · 2. Advent', 'Lv. 3 · 3. Advent', 'Lv. 4 · 4. Advent', 'Lv. 5 · Heiligabend']);
  assert.ok(J.meter(a, h) > 20 && J.meter(a, h) < 120, `das Nachbarhaus liegt neben Hildegards Straße: ${Math.round(J.meter(a, h))} m`);
  assert.doesNotMatch(a.address, /\d+,/, 'keine Hausnummer: Die Rubberts wohnen bei niemandem, den es gibt');
  assert.ok(datei(a.bg) && datei(bossArt(BOSS)) && datei(DEF.rage.art), 'Kulisse, Boss und Wut-Bild liegen im eigenen Ordner');
  assert.equal(BOSSES[BOSS].name, 'Vater Rubbert in Lichterkette');
  for (const k of ['appear', 'fight', 'rage', 'defeat']) assert.ok(pickLine(BOSS, k), `Spruch ${k}`);
  setClock(null);
});

test('Boss hat genau die Attacken des Plans: Blinkmodus, Aufblas-Rentier, Stromschlag, Küstenbengel-Gutschein, Sicherung raus; Wut „Synchron zur Musik“', () => {
  assert.deepEqual(DEF.charged.map(a => a.name), ['Blinkmodus', 'Aufblas-Rentier', 'Stromschlag', 'Küstenbengel-Gutschein', 'Sicherung raus']);
  assert.deepEqual([DEF.rage.name, DEF.rage.add.map(a => a.name)], ['Synchron zur Musik', ['Synchron zur Musik']]);
  for (const a of [DEF.fast, ...DEF.charged, ...DEF.rage.add]) {
    assert.ok(datei(a.show.src) && a.show.src.startsWith(P), `${a.name}: eigenes Bild`);
    assert.ok(a.show.ms == null || a.show.ms <= (a === DEF.fast ? 600 : 900), `${a.name}: Animation schlägt in der Warnzeit ein`);
    assert.ok(bossHitMs(a) <= a.warn, `${a.name}: der Einschlag liegt in der Warnung`);
  }
  assert.equal(stunText(atk('Blinkmodus')), 'betäubt', 'die Blendung zeigt nicht Michas Firmware-Balken');
  assert.equal(DEF.rules, undefined, 'der Plan nennt keine Rüther-Regel');
});

test('Kabelsalat ist die schnelle Attacke: 13 Schaden auf Level 1, skaliert mit dem Level', () => {
  const s = createBattle({ team: [F('hildegard')], enemy: makeBoss(DEF) });
  const hits = events(s, 9000).filter(e => e.type === 'enemyAttack' && e.kind === 'fast');
  assert.deepEqual([hits.length, hits[0].attack.name, hits[0].damage, hits[0].at], [3, 'Kabelsalat', 13, 2500]);
  assert.equal(makeBoss(DEF, 5).fast.damage, Math.floor(13 * arenaScale(5)));
});

test('Blinkmodus blendet: 2,5 s ist das Bild weg und die eigenen Treffer gehen daneben (Tippen und Spezial); wer ausweicht, sieht und trifft', () => {
  assert.equal(dodgeable(atk('Blinkmodus')), true);
  const s = createBattle({ team: [F('hildegard', 20)], enemy: nur('Blinkmodus') }), hp = s.team[0].btc;
  const ev = events(s, 10_000);
  assert.deepEqual(ev.find(e => e.type === 'blackout'), { type: 'blackout', ms: 2500, at: 10_000 });
  assert.deepEqual(ev.find(e => e.type === 'stun'), { type: 'stun', target: 'me', ms: 2500, at: 10_000 });
  assert.deepEqual([s.blackoutUntil, s.team[0].status.stunUntil, hp - s.team[0].btc], [12_500, 12_500, 6]);
  // geblendet: Der Tipp landet nicht, die Spezial-Attacke geht nicht raus
  const blind = tipp(s);
  assert.deepEqual([blind.schaden, blind.ev.some(e => e.type === 'stunnedTap'), blind.ev.some(e => e.type === 'fast')], [0, true, false]);
  s.team[0].energy = 100;
  assert.ok(tick(s, 50, { special: 0 }).some(e => e.type === 'specialDenied'));
  events(s, 2400);
  assert.ok(tipp(s).schaden > 0, 'nach 2,5 s trifft man wieder');
  // ausgewichen: kein Blenden, der nächste Tipp sitzt
  const d = createBattle({ team: [F('hildegard', 20)], enemy: nur('Blinkmodus') });
  const dv = events(d, 10_000, ausweichen);
  assert.deepEqual([dv.some(e => e.type === 'blackout'), dv.some(e => e.type === 'stun'), d.blackoutUntil], [false, false, 0]);
  assert.ok(tipp(d).schaden > 0);
});

test('Aufblas-Rentier ist ein Schild: 5 s kommen nur 30 % durch, danach wieder alles; nicht abwehrbar', () => {
  assert.equal(dodgeable(atk('Aufblas-Rentier')), false);
  const s = createBattle({ team: [F('hildegard', 20)], enemy: nur('Aufblas-Rentier') }), voll = Math.floor(CONST.FAST_DAMAGE * s.team[0].power);
  assert.equal(tipp(s).schaden, voll);
  const sh = events(s, 9950, ausweichen).find(e => e.type === 'shield');
  assert.deepEqual({ ms: sh.ms, block: sh.block, at: sh.at }, { ms: 5000, block: 0.7, at: 10_000 });
  const hinter = tipp(s).schaden;
  assert.ok(hinter > 0 && hinter < voll * 0.4, `hinter dem Rentier: ${hinter} statt ${voll}`);
  assert.equal(hinter, Math.floor(CONST.FAST_DAMAGE * s.team[0].power * (1 - 0.7)));
  events(s, 5000);
  assert.equal(tipp(s).schaden, voll, 'die Luft ist raus');
});

test('Stromschlag ist der schwerste Treffer (38); Ausweichen lässt ein Viertel durch, „Perfekt!“ nichts', () => {
  const o = atk('Stromschlag');
  assert.ok([DEF.fast, ...DEF.charged, ...DEF.rage.add].every(a => a.damage <= o.damage));
  const treffer = input => events(createBattle({ team: [F('hildegard', 20)], enemy: nur('Stromschlag') }), 10_000, input).find(e => e.type === 'enemyAttack');
  assert.equal(treffer(() => ({})).damage, 38);
  assert.deepEqual([treffer(ausweichen).damage, treffer(ausweichen).dodged], [Math.floor(38 * CONST.DODGE_FACTOR), true]);
  const perfekt = treffer(s => ({ dodge: !!s.enemy.warning && !s.enemy.warning.dodged && s.enemy.warning.firesAt - s.time <= 200 }));
  assert.deepEqual([perfekt.damage, perfekt.perfect], [0, true]);
  assert.equal(nur('Stromschlag', { id: BOSS }).charged[0].damage, 38);
  assert.equal(makeBoss(DEF, 5).charged[2].damage, Math.floor(38 * arenaScale(5)), 'an Heiligabend doppelt so schwer');
});

test('Küstenbengel-Gutschein ist Gift: 8 Schaden, dann 5 je Sekunde für 6 s; Ausweichen verhindert das Gift', () => {
  const s = createBattle({ team: [F('hildegard', 20)], enemy: nur('Küstenbengel-Gutschein') }), hp = s.team[0].btc;
  const ev = events(s, 17_500);
  assert.equal(ev.find(e => e.type === 'enemyAttack').damage, 8);
  assert.deepEqual(ev.find(e => e.type === 'poisoned'), { type: 'poisoned', target: 'me', ms: 6000, at: 10_000 });
  const gift = ev.filter(e => e.type === 'poison' && e.target === 'me');
  assert.deepEqual([gift.length, gift[0].damage, hp - s.team[0].btc], [6, 5, 8 + 30]);
  const d = createBattle({ team: [F('hildegard', 20)], enemy: nur('Küstenbengel-Gutschein') });
  assert.equal(events(d, 17_500, ausweichen).some(e => e.type === 'poisoned'), false);
  assert.match(atk('Küstenbengel-Gutschein').show.text, /Wir kommen mit/, 'der Witz geht auf die Rubberts, nicht aufs Essen');
});

test('Sicherung raus ist Abwesenheit als Attacke: 4 s trifft ihn nichts, er greift nicht an, es ist dunkel; danach geht es weiter', () => {
  // mit laufender schneller Attacke, damit man sieht, dass sie 4 s lang ausbleibt
  const boss = () => makeBoss({ ...DEF, id: BOSS, charged: [atk('Sicherung raus')], rage: null });
  const s = createBattle({ team: [{ ...F('hildegard', 20), btc: 5000, maxBtc: 5000 }], enemy: boss() });
  const vor = events(s, 12_000), weg = vor.find(e => e.type === 'shield'), T = weg.at;
  assert.deepEqual({ ms: weg.ms, block: weg.block }, { ms: 4000, block: 1 });
  assert.deepEqual(vor.find(e => e.type === 'stun' && e.target === 'enemy'), { type: 'stun', target: 'enemy', ms: 4000, at: T });
  assert.deepEqual(vor.find(e => e.type === 'blackout'), { type: 'blackout', ms: 4000, at: T });
  assert.equal(vor.find(e => e.type === 'enemyAttack' && e.attack.name === 'Sicherung raus').damage, 0);
  // von T bis T + 4 s: kein Angriff, und jeder Tipp geht ins Leere
  const s2 = createBattle({ team: [{ ...F('hildegard', 20), btc: 5000, maxBtc: 5000 }], enemy: boss() });
  events(s2, T);
  const hp = s2.enemy.btc, waehrend = events(s2, 3900, () => ({ taps: 1 }));
  assert.deepEqual([hp - s2.enemy.btc, waehrend.filter(e => e.type === 'enemyAttack').length, waehrend.filter(e => e.type === 'warn').length], [0, 0, 0], 'er ist am Sicherungskasten');
  assert.ok(waehrend.filter(e => e.type === 'fast').length > 10 && waehrend.every(e => e.type !== 'fast' || e.damage === 0), 'die Tipps kommen an, aber da steht keiner');
  const danach = events(s2, 4000, () => ({ taps: 1 }));
  assert.ok(hp - s2.enemy.btc > 0 && danach.some(e => e.type === 'enemyAttack'), 'Sicherung wieder drin: Treffer zählen, er schlägt wieder zu');
  // ausgewichen (Taschenlampe schon an): nicht dunkel, weg ist er trotzdem
  const d = createBattle({ team: [F('hildegard', 20)], enemy: boss() }), dv = events(d, T, ausweichen);
  assert.deepEqual([dv.some(e => e.type === 'blackout'), dv.some(e => e.type === 'shield'), dv.some(e => e.type === 'stun' && e.target === 'enemy')], [false, true, true]);
  // die Verdunkelung von „Sicherung raus“ ist schwarz, die vom Blinkmodus grell: css/jahr/m12-lichterkrieg-b.css
  const css = readFileSync(new URL('../../css/jahr/m12-lichterkrieg-b.css', import.meta.url), 'utf8');
  assert.match(css, /#screen-battle\[data-arena="m12-vorgarten"\]\.jahr-blackout::after \{ background: #FFF3C4;/);
  assert.match(css, /#screen-battle\[data-arena="m12-vorgarten"\]\.jahr-blackout:has\(\.enemy-sprite\.shielded\)::after \{ background: #000;/);
});

test('Wut „Synchron zur Musik“ bei halber Energie: Name, eigenes Bild, schneller, die neue Attacke kommt zuerst und lässt die Kette 6 s im Takt zuschlagen', () => {
  const s = createBattle({ team: [{ ...F('hildegard', 20), btc: 99_999, maxBtc: 99_999 }], enemy: makeBoss(DEF, 2) });
  s.enemy.btc = Math.floor(s.enemy.maxBtc * 0.5) + 1;
  assert.equal(events(s, 100).some(e => e.type === 'rage'), false, 'knapp über der Hälfte noch nicht');
  s.enemy.btc = Math.floor(s.enemy.maxBtc * 0.5);
  const r = events(s, 100).find(e => e.type === 'rage');
  assert.deepEqual({ type: r.type, name: r.name, art: r.art }, { type: 'rage', name: 'Synchron zur Musik', art: `${P}boss-vater-lichterkette-wut.png` });
  assert.deepEqual([s.enemy.fastEvery, s.enemy.chargedEvery, s.enemy.charged[s.enemy.chargedIndex].name], [1800, 6500, 'Synchron zur Musik']);
  assert.equal(s.enemy.charged[s.enemy.chargedIndex].damage, Math.floor(20 * arenaScale(2)), 'skaliert mit dem Arena-Level');
  const hits = events(s, 30_000).filter(e => e.type === 'enemyAttack'), i = hits.findIndex(e => e.attack.name === 'Synchron zur Musik'), T = hits[i].at;
  const takt = hits.filter(e => e.kind === 'fast' && e.at > T && e.at <= T + 6000).map(e => e.at - T);
  assert.deepEqual(takt, [1500, 3000, 4500, 6000], 'vier Schläge im engsten Takt, den der Kampf zulässt');
  const davor = hits.slice(0, i).filter(e => e.kind === 'fast').map(e => e.at);
  assert.ok(davor.length >= 2 && davor[1] - davor[0] === 1800, 'ohne Musik schlägt er in der Wut alle 1,8 s zu');
  const nachher = hits.filter(e => e.kind === 'fast' && e.at > T + 7500).map(e => e.at);
  assert.equal(nachher[1] - nachher[0], 1800, 'nach 6 s wieder wie vorher');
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

test('Kampf bis zum Sieg: ein eingespieltes Team schafft Vater Rubbert am 1. Advent und an Heiligabend; in einem zähen Kampf kommt alles vor', () => {
  const stark = () => [F('hildegard', 20, 'episch'), F('micha', 20, 'episch'), F('ramona', 20, 'episch')];
  for (const level of [1, 5]) {
    const { s } = kampf(stark(), level, { tap: 6, c: 0.8 });
    assert.deepEqual([s.over, s.won, s.reason, s.enemy.btc], [true, true, 'ko', 0], `Sieg auf Level ${level}`);
  }
  const lang = kampf([F('hildegard', 12), F('micha', 12), F('ramona', 12)].map(f => ({ ...f, btc: 4000, maxBtc: 4000 })), 5, { tap: 14, c: 0 });
  for (const n of ['Kabelsalat', 'Blinkmodus', 'Aufblas-Rentier', 'Stromschlag', 'Küstenbengel-Gutschein', 'Sicherung raus', 'Synchron zur Musik', 'rage', 'blackout', 'stun', 'stunnedTap', 'shield', 'poisoned']) assert.ok(lang.seen.has(n), `${n} kam im Kampf vor`);
});

test('Kampf bis zur Niederlage: ein einzelner Anfänger wird besiegt, ein mittleres Team scheitert an Heiligabend an der Zeit', () => {
  const einer = kampf([F('micha', 1)], 1, { tap: 10, c: 0 });
  assert.deepEqual([einer.s.won, einer.s.reason, einer.s.team[0].btc], [false, 'wiped', 0]);
  assert.ok(einer.s.enemy.btc > 0);
  const team = () => [F('hildegard', 10), F('micha', 10), F('ramona', 10)];
  const mittel = kampf(team(), 5, { tap: 7, c: 0.5 });
  assert.deepEqual([mittel.s.over, mittel.s.won, mittel.s.reason], [true, false, 'timeout']);
  assert.equal(kampf(team(), 1, { tap: 7, c: 0.5 }).s.won, true, 'dasselbe Team gewinnt am 1. Advent');
});

test('Erfolg „Heller als die Rubberts“: erst, wenn der Vorgarten auf Heiligabend gemeistert ist; er bleibt auch nach dem Fenster', () => {
  const save = fresh(); env(save);
  at('2027-12-10T12:00');
  const mein = () => J.checkAchievements(save, 5).map(a => a.id).filter(id => id === 'm12-heller');
  for (let level = 1; level <= 5; level++) { assert.deepEqual(mein(), [], `Level ${level} offen`); arenaWin(save, ARENA, save.box[0].uid); }
  assert.deepEqual([save.arenaMastered[ARENA], mein(), save.achievements['m12-heller']], [true, ['m12-heller'], 5]);
  at('2028-03-01T12:00');
  const spaet = fresh(); env(spaet); spaet.arenaMastered[ARENA] = true;
  assert.deepEqual(J.checkAchievements(spaet, 6).map(a => a.id).filter(id => id.startsWith('m12-')), ['m12-heller']);
  setClock(null);
});
