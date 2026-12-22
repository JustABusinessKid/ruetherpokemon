// Mai, Agent B: Arena „Jobcenter Worringen“ und ihr Boss „Die Sachbearbeiterin“ mit der echten Kampf-Engine (js/battle.js).
// Jede Attacke, die Wut „Sanktion“ und jede Rüther-Regel hat einen Test, der ihre Wirkung zeigt; dazu Sieg und Niederlage.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { CONST, RUETHER_BY_ID, ARENA_BY_ID, BOSSES, LINES, levelLabel, bossArt } from '../../js/data.js';
import { arenaScale } from '../../js/progress.js';
import { makeFighter, makeBoss, createBattle, tick, dodgeable } from '../../js/battle.js';
import { datei } from './hilfe.mjs';

const ARENA = 'm05-jobcenter', BOSS = 'm05-sachbearbeiterin';
const at = s => setClock(new Date(s));
const F = (id, level = 1, rarity = 'normal') => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity, level });
const zaeh = f => ({ ...f, btc: 5000, maxBtc: 5000 });   // hält alles aus: der Test soll die Attacke sehen, nicht den K. o.
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const kampf = (team, { level = 1, sats = 5000, lade = 0 } = {}) => { const s = createBattle({ team, enemy: makeBoss(J.bossDef(BOSS), level), rng: rng(7), sats }); s.enemy.chargedIndex = lade; return s; };
const events = (s, ms, input = {}) => { const out = []; for (let t = 0; t < ms && !s.over; t += 50) out.push(...tick(s, 50, typeof input === 'function' ? input(s) : input)); return out; };
const treffer = (s, name, input) => { for (let t = 0; t < 60_000 && !s.over; t += 50) { const ev = tick(s, 50, typeof input === 'function' ? input(s) : input || {}); if (ev.some(e => e.type === 'enemyAttack' && e.attack.name === name)) return ev; } return null; };
const LADE = { termin: 0, kuerzung: 1, nummer: 2, massnahme: 3 };

test('Arena: ab 1.5. da und vorher nirgends, bleibt nach dem Mai, Level-Namen als Aktenzeichen, Kulisse, Charter-Ziel nur im Fenster', () => {
  at('2027-04-30T23:59');
  assert.equal(J.arenasNow().some(a => a.id === ARENA), false);
  assert.deepEqual(J.charterZiele().filter(z => z.monat === 'm05-mai'), []);
  at('2027-05-01T00:00');
  const a = J.arenasNow().find(x => x.id === ARENA);
  assert.deepEqual({ name: a.name, boss: a.boss, extra: a.extra, bleibt: a.bleibt, refund: a.refund }, { name: 'Jobcenter Worringen', boss: BOSS, extra: true, bleibt: true, refund: 0 });
  assert.deepEqual([1, 2, 3, 4, 5].map(l => levelLabel(a, l)), ['Lv. 1 · Erstgespräch', 'Lv. 2 · Eingliederungsvereinbarung', 'Lv. 3 · Vermittlungsvorschlag', 'Lv. 4 · Anhörung', 'Lv. 5 · Sanktion']);
  assert.ok(datei(a.bg) && datei(bossArt(BOSS)) && datei(BOSSES[BOSS].rage.art));
  // ausgedachter Ort neben der Rütherschanze (wie der Keller): Schild auf der Karte, Charter-Haunebu, nie Pflicht hinzugehen
  assert.ok(J.meter(a, ARENA_BY_ID.worringen) < 60 && J.meter(a, ARENA_BY_ID.keller) > 20);
  assert.deepEqual(J.charterZiele().map(z => [z.id, z.arena]), [[ARENA, ARENA]]);
  assert.ok(J.arenenMitOrt().includes(a));
  at('2027-06-01T12:00');
  assert.ok(J.arenasNow().includes(a), 'bleibt danach');
  assert.deepEqual(J.charterZiele().filter(z => z.monat === 'm05-mai'), [], 'Charter nur im Fenster, danach normale Haunebu');
  assert.ok(J.arenenMitOrt().includes(a));
});

test('Sprüche der Sachbearbeiterin: die vier aus dem Plan, dazu Auftritt, Wut und Niederlage', () => {
  const l = LINES[BOSS], alle = Object.values(l).flat();
  for (const s of ['Frau Rüther, Sie waren seit 2019 nicht da.', 'Unlimited Credits ist kein Beruf.', 'GAP ist keine Weiterbildung.', 'Der Termin war gestern. Um 8.']) assert.ok(l.fight.includes(s), s);
  assert.ok(l.appear.length && l.rage.length && l.defeat.length);
  assert.equal(alle.some(s => /geruch|stink|riech/i.test(s)), false);
});

test('Vermittlungsvorschlag (schnell): ein Brief trifft Christian, Ramona ist immun, auch in der Wut', () => {
  const def = BOSSES[BOSS];
  assert.deepEqual({ name: def.fast.name, src: def.fast.show.src, ok: datei(def.fast.show.src) }, { name: 'Vermittlungsvorschlag', src: 'art/jahr/m05-mai/b/fx-brief.png', ok: true });
  const c = kampf([zaeh(F('christian'))]), hc = c.team[0].btc;
  const e = treffer(c, 'Vermittlungsvorschlag').find(x => x.type === 'enemyAttack');
  assert.deepEqual([e.kind, e.damage, hc - c.team[0].btc], ['fast', 14, 14]);
  const r = kampf([zaeh(F('ramona'))]), hr = r.team[0].btc;
  const i = treffer(r, 'Vermittlungsvorschlag').find(x => x.type === 'enemyAttack');
  assert.deepEqual([i.immune, i.damage, r.team[0].btc], [true, 0, hr], '„Kenn ich schon“');
  r.enemy.btc = Math.floor(r.enemy.maxBtc / 2); events(r, 100);
  assert.equal(r.enemy.rage, true);
  const w = treffer(r, 'Vermittlungsvorschlag').find(x => x.type === 'enemyAttack');
  assert.deepEqual([w.immune, w.damage, w.attack.damage], [true, 0, 19], 'der härtere Brief der Wut tut ihr auch nichts');
  // gegen die Lade-Attacken ist sie nicht immun
  const t = kampf([zaeh(F('ramona'))], { lade: LADE.termin });
  assert.ok(treffer(t, 'Termin um 8 Uhr').some(x => x.type === 'stun' && x.target === 'me'));
});

test('Termin um 8 Uhr: Betäubung („Sie haben einen Termin!“), Ausweichen rettet', () => {
  const a = BOSSES[BOSS].charged[LADE.termin];
  assert.deepEqual([a.name, a.stun, a.show.text, dodgeable(a)], ['Termin um 8 Uhr', 2500, 'Sie haben einen Termin!', true]);
  const s = kampf([zaeh(F('christian'))], { lade: LADE.termin });
  const ev = treffer(s, 'Termin um 8 Uhr');
  assert.deepEqual(ev.find(x => x.type === 'stun'), { type: 'stun', target: 'me', ms: 2500 });
  assert.equal(s.team[0].status.stunUntil, s.time + 2500);
  assert.ok(events(s, 300, { taps: 1 }).some(x => x.type === 'stunnedTap'), 'betäubt: Tippen geht nicht');
  const d = kampf([zaeh(F('christian'))], { lade: LADE.termin });
  const aus = treffer(d, 'Termin um 8 Uhr', x => ({ dodge: x.enemy.warning?.kind === 'charged' && !x.enemy.warning.dodged }));
  assert.equal(aus.some(x => x.type === 'stun'), false);
});

test('Leistungskürzung: nimmt echte Sats wie der Investment-Code, eigene Bescheide, unter dem Mindestbetrag nichts; ein Sieg gibt sie zurück', () => {
  const a = BOSSES[BOSS].charged[LADE.kuerzung];
  assert.deepEqual({ name: a.name, pct: a.sats.pct, max: a.sats.max, min: a.sats.min }, { name: 'Leistungskürzung', pct: 0.1, max: 500, min: 50 });
  const s = kampf([zaeh(F('christian'))], { lade: LADE.kuerzung, sats: 3000 });
  const e = treffer(s, 'Leistungskürzung').find(x => x.type === 'satsLost');
  assert.equal(e.amount, 300);
  assert.ok(a.sats.notes.includes(e.note));
  assert.equal(s.satsLost, 300);
  const reich = kampf([zaeh(F('christian'))], { lade: LADE.kuerzung, sats: 900_000 });
  assert.equal(treffer(reich, 'Leistungskürzung').find(x => x.type === 'satsLost').amount, 500, 'höchstens 500 je Treffer');
  const arm = kampf([zaeh(F('christian'))], { lade: LADE.kuerzung, sats: 30 });
  assert.deepEqual(treffer(arm, 'Leistungskürzung').find(x => x.type === 'satsLost'), { type: 'satsLost', amount: 0, note: 'Bei Ihnen ist nichts mehr zu kürzen.' });
  const weg = kampf([zaeh(F('christian'))], { lade: LADE.kuerzung, sats: 3000 });
  assert.equal(treffer(weg, 'Leistungskürzung', x => ({ dodge: x.enemy.warning?.kind === 'charged' && !x.enemy.warning.dodged })).some(x => x.type === 'satsLost'), false, 'Ausweichen rettet die Sats');
  // Rückgabe: die App bucht bei Sieg round(verloren × (1 + refund)), refund 0 = genau das Genommene (js/app.js bookArena)
  assert.equal(Math.round(300 * (1 + ARENA_BY_ID[ARENA].refund)), 300);
});

test('Bitte ziehen Sie eine Nummer: sie trinkt Kaffee und heilt sich, nicht abwehrbar', () => {
  const a = BOSSES[BOSS].charged[LADE.nummer];
  assert.deepEqual([a.name, a.heal, a.damage, dodgeable(a), a.show.path], ['Bitte ziehen Sie eine Nummer', 50, 0, false, 'rise-at-enemy']);
  const s = kampf([zaeh(F('christian'))], { lade: LADE.nummer });
  s.enemy.btc -= 200;
  const vor = s.enemy.btc, ev = treffer(s, 'Bitte ziehen Sie eine Nummer', { dodge: true });
  assert.deepEqual(ev.find(x => x.type === 'heal'), { type: 'heal', target: 'enemy', amount: 50 });
  assert.equal(s.enemy.btc, vor + 50);
});

test('Maßnahme: Gift, Bewerbungstraining über 6 Sekunden', () => {
  const a = BOSSES[BOSS].charged[LADE.massnahme];
  assert.deepEqual([a.name, a.poison], ['Maßnahme', { perSec: 5, ms: 6000 }]);
  const s = kampf([zaeh(F('ramona'))], { lade: LADE.massnahme });   // Ramona: der Brief stört die Rechnung nicht
  const ev = treffer(s, 'Maßnahme');
  assert.deepEqual(ev.find(x => x.type === 'poisoned'), { type: 'poisoned', target: 'me', ms: 6000 });
  const gift = events(s, 6500).filter(x => x.type === 'poison' && x.target === 'me');
  assert.deepEqual([gift.length, gift.reduce((n, x) => n + x.damage, 0)], [6, 30]);
  assert.equal(s.team[0].status.poison, null);
});

test('Wut „Sanktion“: ab der Hälfte schneller und härter, eigenes Bild, die Sanktion kommt als nächste Lade-Attacke', () => {
  const s = kampf([zaeh(F('christian'))], { level: 3 }), k = arenaScale(3);
  assert.deepEqual([s.enemy.fastEvery, s.enemy.fast.damage], [2400, Math.floor(14 * k)]);
  s.enemy.btc = Math.floor(s.enemy.maxBtc * 0.5) + 1;
  assert.equal(events(s, 100).some(x => x.type === 'rage'), false);
  s.enemy.btc = Math.floor(s.enemy.maxBtc * 0.5);
  assert.deepEqual(events(s, 100).find(x => x.type === 'rage'), { type: 'rage', name: 'Sanktion', art: 'art/jahr/m05-mai/b/boss-sachbearbeiterin-wut.png' });
  assert.deepEqual([s.enemy.fastEvery, s.enemy.chargedEvery, s.enemy.fast.damage], [1600, 7000, Math.floor(19 * k)], 'schneller und härter');
  assert.deepEqual([s.enemy.charged.length, s.enemy.charged[s.enemy.chargedIndex].name, s.enemy.charged[s.enemy.chargedIndex].damage], [5, 'Sanktion', Math.floor(40 * k)]);
  const hp = s.team[0].btc, ev = treffer(s, 'Sanktion');
  assert.equal(ev.find(x => x.type === 'enemyAttack' && x.attack.name === 'Sanktion').damage, Math.floor(40 * k));
  assert.ok(hp - s.team[0].btc >= Math.floor(40 * k));
  // schneller: in 10 s der Wut kommen mehr Briefe als in 10 s davor
  const ruhig = kampf([zaeh(F('christian'))]), wild = kampf([zaeh(F('christian'))]);
  wild.enemy.btc = Math.floor(wild.enemy.maxBtc * 0.5);
  const briefe = x => events(x, 10_000).filter(e => e.type === 'enemyAttack' && e.kind === 'fast').length;
  assert.ok(briefe(wild) > briefe(ruhig));
});

test('Ramona: „Feierabend!“ beendet den Abschnitt sofort, sie ist 6 s weg und kommt gebremst zurück; einmal je Kampf, nur Ramona', () => {
  const s = kampf([zaeh(F('ramona')), zaeh(F('micha'))]);
  const i = s.team[0].attacks.findIndex(a => a.name === 'Feierabend!');
  assert.deepEqual({ ...s.team[0].attacks[i] }, { cost: 0, damage: 0, fx: 'bonus', name: 'Feierabend!', away: 6000, weaken: 21_000, text: 'Sie geht um 16 Uhr', once: true, bonus: true });
  assert.equal(s.team[1].attacks.some(a => a.bonus), false, 'Micha hat keinen Sonderknopf');
  // mitten in ihre Warnung hinein: die laufende Attacke verpufft
  let ev = [];
  for (let t = 0; t < 5000 && !s.enemy.warning; t += 50) tick(s, 50);
  assert.ok(s.enemy.warning);
  ev = tick(s, 50, { special: i });
  assert.deepEqual(ev.find(x => x.type === 'away'), { type: 'away', ms: 6000 });
  assert.equal(s.enemy.warning, null);
  const hp = s.team[0].btc, boss = s.enemy.btc;
  ev = events(s, 5900, { taps: 1 });
  assert.equal(ev.some(x => x.type === 'enemyAttack' || x.type === 'warn'), false, 'sie ist um 16 Uhr gegangen');
  assert.ok(ev.some(x => x.type === 'absentTap'));
  assert.deepEqual([s.team[0].btc, s.enemy.btc], [hp, boss], 'leerer Schreibtisch: niemand trifft');
  // zurück: Brief mit gebremster Wut (WEAKEN_FACTOR), gegen Micha messbar
  tick(s, 50, { switchTo: 1 });
  const e = treffer(s, 'Vermittlungsvorschlag').find(x => x.type === 'enemyAttack');
  assert.equal(e.damage, Math.floor(14 * CONST.WEAKEN_FACTOR));
  assert.ok(s.enemy.status.weakenedUntil > s.time);
  tick(s, 50, { switchTo: 0 });
  assert.ok(tick(s, 50, { special: i }).some(x => x.type === 'specialDenied'), 'einmal je Kampf');
  // in der Wut genutzt: die Sanktion in der Warnung verpufft
  const w = kampf([zaeh(F('ramona'))]);
  w.enemy.btc = Math.floor(w.enemy.maxBtc * 0.5);
  for (let t = 0; t < 12_000 && w.enemy.warning?.attack.name !== 'Sanktion'; t += 50) tick(w, 50);
  assert.equal(w.enemy.warning.attack.name, 'Sanktion');
  const vor = w.team[0].btc;
  tick(w, 50, { special: w.team[0].attacks.findIndex(a => a.name === 'Feierabend!') });
  events(w, 5900);
  assert.equal(w.team[0].btc, vor);
});

test('Christian: erklärt ihr Bitcoin, 3 Sekunden Betäubung, einmal je Kampf', () => {
  const s = kampf([zaeh(F('christian'))]);
  const i = s.team[0].attacks.findIndex(a => a.name === 'Bitcoin erklären');
  assert.deepEqual([s.team[0].attacks[i].stun, s.team[0].attacks[i].cost, s.team[0].attacks[i].once], [3000, 0, true]);
  const ev = tick(s, 50, { special: i });
  assert.deepEqual(ev.find(x => x.type === 'stun'), { type: 'stun', target: 'enemy', ms: 3000 });
  assert.equal(events(s, 2900).some(x => x.type === 'enemyAttack' || x.type === 'warn'), false);
  assert.ok(tick(s, 50, { special: i }).some(x => x.type === 'specialDenied'));
  assert.equal(kampf([zaeh(F('hildegard'))]).team[0].attacks.some(a => a.bonus), false);
});

test('Kampf bis zum Sieg (Level 1 und Level 5) und bis zur Niederlage, mit der echten Engine', () => {
  const gut = s => { const w = s.enemy.warning, me = s.team[s.active]; return { taps: 1, dodge: !!w && w.dodgeable && !w.dodged && w.firesAt - s.time <= 300, special: me.energy >= 100 ? 0 : null }; };
  for (const level of [1, 5]) {
    const s = kampf(['christian', 'ramona', 'micha'].map(id => F(id, 40, 'legendaer')), { level }), seen = new Set();
    for (const e of events(s, 200_000, gut)) seen.add(e.type === 'enemyAttack' ? e.attack.name : e.type);
    assert.deepEqual([s.over, s.won, s.reason], [true, true, 'ko'], `Sieg auf Level ${level}`);
    assert.ok(seen.has('rage') && seen.has('Vermittlungsvorschlag'), `Level ${level}: Wut und Briefe kamen vor`);
  }
  // Niederlage: ein Rüther auf Level 1, der nur tippt
  const l = kampf([F('viktor')]);
  events(l, 200_000, { taps: 1 });
  assert.deepEqual([l.over, l.won], [true, false]);
  assert.ok(['wiped', 'timeout'].includes(l.reason));
  // Niederlage auf Zeit: zähes Team, das nie angreift
  const z = kampf([zaeh(zaeh(F('ramona')))]);
  z.team[0].btc = z.team[0].maxBtc = 1e6;
  events(z, 200_000);
  assert.deepEqual([z.over, z.won, z.reason], [true, false, 'timeout']);
  setClock(null);
});
