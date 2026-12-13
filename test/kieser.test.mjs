import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeFighter, makeBoss, createBattle, tick, absent } from '../js/battle.js';
import { RUETHER_BY_ID, BOSSES, ARENAS, CORE_ARENAS, ARENA_BY_ID, LINES, ACHIEVEMENTS, levelLabel } from '../js/data.js';
import { emptySaveV3, migrate, questsUnlocked, questResult, arenaWin, kieserWin, kieserTax, breitMult, BREIT_MS, KIESER_CREDIT_MAX } from '../js/progress.js';
import { checkAchievements } from '../js/quests.js';
import { bossHitMs } from '../js/battle-ui.js';

// v21: Arena Kieser-Studio, Boss Stefan (Kampf wie immer, eigene Attacken, Lv. 3 „Nicht erschienen", Vorturnen, „breit", Steuer)
const F = id => makeFighter(RUETHER_BY_ID[id]);
const B = (level = 1, team = [F('christian')]) => createBattle({ team, enemy: makeBoss(BOSSES.stefan, level), rng: () => 0.5 });
const run = (s, ms, input = {}) => { const ev = []; for (let t = 0; t < ms && !s.over; t += 50) ev.push(...tick(s, 50, t === 0 ? input : {})); return ev; };
const has = (ev, type) => ev.some(e => e.type === type);
// Stefans nächste Lade-Attacke auf atk stellen und sofort fällig machen
function charge(s, name) {
  const e = s.enemy;
  e.chargedIndex = e.charged.findIndex(c => c.name === name);
  e.nextChargedAt = s.time + 1300; e.nextFastAt = s.time + 99_999;
}

test('v21: Kieser ist eine echte Arena, zählt aber nicht für „alle Arenen" (Haunebu-Quests bleiben offen)', () => {
  const k = ARENA_BY_ID.kieser;
  assert.ok(ARENAS.includes(k) && !CORE_ARENAS.includes(k));
  assert.equal(k.boss, 'stefan');
  assert.equal(CORE_ARENAS.length, 5);
  const s = emptySaveV3();
  for (const a of CORE_ARENAS) s.arenaMastered[a.id] = true;
  assert.ok(questsUnlocked(s), 'ohne Kieser-Sieg frei');
  assert.equal(levelLabel(k, 3), 'Lv. 3 · Nicht erschienen · 100 kg');
  assert.equal(levelLabel(ARENA_BY_ID.pcsale, 2), 'Lv. 2');
  assert.equal(k.levels.length, 5);
});

test('v21: Lv. 3 „Nicht erschienen": 5 s kein Stefan, Tipps ins Leere, keine Spezial, kein Angriff; danach normal', () => {
  const s = B(3);
  s.team[0].energy = 100;
  assert.ok(absent(s));
  let ev = run(s, 4900, { taps: 1, special: 1 });
  assert.equal(s.enemy.btc, s.enemy.maxBtc);
  assert.ok(has(ev, 'absentTap') && has(ev, 'specialDenied'));
  assert.ok(!has(ev, 'warn') && !has(ev, 'enemyAttack'));
  run(s, 200);
  assert.ok(!absent(s));
  ev = tick(s, 16, { taps: 1 });
  assert.ok(has(ev, 'fast'));
  assert.ok(s.enemy.btc < s.enemy.maxBtc);
  assert.ok(!absent(B(2)) && !absent(B(4)), 'nur Lv. 3');
});

test('v21: Streik sperrt die Spezial-Attacken 5 s, Ausweichen verhindert ihn', () => {
  const s = B();
  charge(s, 'Streik');
  let ev = run(s, 1400);
  assert.ok(has(ev, 'strike'));
  s.team[0].energy = 100;
  ev = tick(s, 16, { special: 1 });
  assert.ok(has(ev, 'specialDenied'));
  s.time = s.strikeUntil;
  ev = tick(s, 16, { special: 1 });
  assert.ok(has(ev, 'special'));
  const d = B();
  charge(d, 'Streik');
  run(d, 200); run(d, 700, { dodge: true });
  run(d, 600);
  assert.equal(d.strikeUntil, 0, 'ausgewichen: kein Streik');
});

test('v21: Umverteilung nimmt Mining-Energie und heilt Stefan um genau das', () => {
  const s = B();
  s.team[0].energy = 30;
  s.enemy.btc = s.enemy.maxBtc - 100;
  charge(s, 'Umverteilung');
  const ev = run(s, 1400);
  assert.equal(s.team[0].energy, 0);
  assert.equal(ev.find(e => e.type === 'energyDrain').amount, 30);
  assert.equal(s.enemy.btc, s.enemy.maxBtc - 70);
});

test('v21: Bulletproof Coffee heilt und macht die schnelle Attacke 6 s lang schneller; Rechenfehler trifft echt', () => {
  const s = B();
  s.enemy.btc -= 100;
  charge(s, 'Bulletproof Coffee');
  run(s, 1400);
  assert.ok(s.enemy.hasteUntil > s.time);
  assert.equal(s.enemy.btc, s.enemy.maxBtc - 55);
  s.enemy.nextFastAt = s.time; s.enemy.nextChargedAt = s.time + 99_999;
  run(s, 900);
  assert.ok(s.enemy.nextFastAt - s.time <= 1500, 'nächster Steuerbescheid im Kaffee-Takt');
  const r = B(), hp = r.team[0].btc;
  charge(r, 'Rechenfehler');
  const ev = run(r, 1400);
  assert.ok(ev.find(e => e.type === 'enemyAttack').attack.fake);
  assert.equal(r.team[0].btc, hp - BOSSES.stefan.charged.find(c => c.fake).damage);
});

test('v21: Stefans Angriffe schlagen innerhalb der Warnzeit ein, Sprüche ohne Viktors Geruch', () => {
  const all = [BOSSES.stefan.fast, ...BOSSES.stefan.charged];
  for (const a of all) assert.ok(bossHitMs(a) <= a.warn, a.name);
  const lines = Object.values(LINES.stefan).flat();
  assert.ok(lines.length >= 10);
  for (const l of lines) assert.doesNotMatch(l, /stink|riech|geruch|dusch|viktor/i, l);
});

test('v21: Kieser-Sieg: vorgeturnt (höchstens 3) und einmal am Tag „breit"; Steuer nur mit Christian', () => {
  const s = emptySaveV3(), now = 1_000_000;
  let r = kieserWin(s, now, '2026-12-13');
  assert.deepEqual([r.credit, r.credits, r.breit], [true, 1, true]);
  assert.equal(breitMult(s, now + BREIT_MS - 1), 1.2);
  assert.equal(breitMult(s, now + BREIT_MS), 1);
  r = kieserWin(s, now + 5000, '2026-12-13');
  assert.equal(r.breit, false, 'zweiter Sieg am selben Tag');
  kieserWin(s, now, '2026-12-14'); kieserWin(s, now, '2026-12-14');
  assert.equal(s.kieser.credit, KIESER_CREDIT_MAX);
  assert.equal(kieserWin(s, now, '2026-12-14').credit, false);
  assert.equal(kieserTax(450, ['viktor', 'christian']), 45);
  assert.equal(kieserTax(450, ['viktor']), 0);
});

test('v21: vorgeturnte Trainings kosten in „Nie wieder duschen" nichts, zählen aber für den Stammkunden', () => {
  const s = emptySaveV3();
  s.kieser = { credit: 1, breitUntil: 0, breitDay: '' };
  const r = questResult(s, 'camping', 'success', 3, false, { kieser: 2 });
  assert.equal(r.prepaid, 1);
  assert.equal(r.sats, 11_000, '12.000 − 1 × 1.000');
  assert.equal(s.kieser.credit, 0);
  assert.equal(s.questLog.camping.kieser, 2);
  const t = emptySaveV3();
  assert.equal(questResult(t, 'camping', 'success', 3, false, { kieser: 2 }).sats, 10_000);
});

test('v21: Spielstand behält save.kieser, Meistern gibt den Erfolg Steuerfach-Absolvent', () => {
  const s = emptySaveV3();
  kieserWin(s, 5, '2026-12-13');
  const m = migrate(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(m.kieser, s.kieser);
  assert.equal(migrate({ ...emptySaveV3(), kieser: { credit: 99, breitUntil: 'x' } }).kieser.credit, KIESER_CREDIT_MAX);
  s.arenaLevels.kieser = 5;
  arenaWin(s, 'kieser', null);
  assert.ok(s.arenaMastered.kieser);
  assert.ok(ACHIEVEMENTS.some(a => a.id === 'steuerfach'));
  assert.ok(checkAchievements(s).some(a => a.id === 'steuerfach'));
  assert.ok(!questsUnlocked(s));
});

test('v21: kein „Was ist neu" mehr, Grafiken vorhanden', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /Neu in Rüther GO/);
  assert.doesNotMatch(app, /const NEWS =/);
  for (const f of ['boss-stefan', 'bg-kieser-arena', 'fx-coffee', 'fx-rechner', 'fx-schild', 'fx-tisch']) readFileSync(new URL(`../art/${f}.png`, import.meta.url));
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.ok(sw.includes("'art/bg-kieser-arena.png'"), 'im Precache');
});
