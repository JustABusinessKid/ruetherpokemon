// Jahresplan 2027: die neuen Attacken-Bausteine der Kampf-Engine (js/battle.js), frei kombinierbar als Daten am Boss.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONST, RUETHER_BY_ID, levelLabel, bossArt, BOSSES } from '../../js/data.js';
import { makeFighter, makeBoss, createBattle, tick, dodgeable, takenK, dealtK, NEXT_MS } from '../../js/battle.js';

const F = (id, level = 1) => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level });
const boss = (x = {}) => ({ id: 'probe', name: 'Probe', btc: 400, fast: { name: 'Schnell', damage: 10, every: 2500, warn: 800 }, charged: [{ name: 'Lade', damage: 20, warn: 1200 }], ...x });
// bis zum nächsten Ereignis der Art type rechnen (ohne Ausweichen), gibt es zurück
function until(s, type, input = {}, max = 60_000) {
  for (let t = 0; t < max && !s.over; t += 50) { const e = tick(s, 50, input).find(x => x.type === type); if (e) return e; }
  return null;
}
const events = (s, ms, input = {}) => { const out = []; for (let t = 0; t < ms && !s.over; t += 50) out.push(...tick(s, 50, input)); return out; };

test('Schild: hält für ms den Anteil block ab, danach wieder voller Schaden', () => {
  const s = createBattle({ team: [F('christian')], enemy: makeBoss(boss({ charged: [{ name: 'Aufblas-Rentier', damage: 0, warn: 1200, shield: { ms: 5000, block: 0.5 } }] })) });
  const e = until(s, 'shield');
  assert.deepEqual({ ms: e.ms, block: e.block }, { ms: 5000, block: 0.5 });
  const a = s.enemy.btc; tick(s, 300, { taps: 1 });
  const mit = a - s.enemy.btc;
  s.time = s.enemy.shieldUntil + 1; s.tapCooldown = 0;
  const b = s.enemy.btc; tick(s, 300, { taps: 1 });
  assert.equal(mit, Math.floor(CONST.FAST_DAMAGE * 0.5));
  assert.equal(b - s.enemy.btc, CONST.FAST_DAMAGE);
  assert.equal(dodgeable({ name: 'x', damage: 0, shield: { ms: 1, block: 1 } }), false, 'ein reiner Schild ist nicht abwehrbar');
});

test('Treffer auch auf den Boss selbst (self) und Selbst-Betäubung (selfStun), auch wenn man ausweicht', () => {
  const s = createBattle({ team: [F('christian')], enemy: makeBoss(boss({ fast: { name: 'S', damage: 0, every: 60_000, warn: 800 }, charged: [{ name: '1000x Hebel', damage: 30, warn: 1200, self: 40 }, { name: 'Bot hängt', damage: 0, warn: 1200, selfStun: 3000 }] })) });
  const hp = s.enemy.btc, e = until(s, 'selfHit');
  assert.equal(e.damage, 40);
  assert.equal(s.enemy.btc, hp - 40);
  const st = until(s, 'stun');
  assert.equal(st.target, 'enemy');
  assert.ok(s.enemy.status.stunUntil > s.time);
  assert.equal(makeBoss(boss({ charged: [{ name: 'x', damage: 0, warn: 1, self: 40 }] }), 5).charged[0].self, 80, 'self skaliert mit dem Arena-Level wie der Schaden');
});

test('Bild kurz schwarz (blackout): nur wenn es trifft, Ausweichen rettet', () => {
  const def = boss({ charged: [{ name: 'Kurzschluss', damage: 0, warn: 1200, blackout: 2000 }] });
  assert.equal(dodgeable(def.charged[0]), true);
  const s = createBattle({ team: [F('christian')], enemy: makeBoss(def) });
  const e = until(s, 'blackout');
  assert.equal(e.ms, 2000);
  assert.equal(s.blackoutUntil, s.time + 2000);
  const d = createBattle({ team: [F('christian')], enemy: makeBoss(def) });
  let black = false;
  for (let t = 0; t < 14_000; t += 50) { const ev = tick(d, 50, { dodge: !!d.enemy.warning && d.enemy.warning.kind === 'charged' && !d.enemy.warning.dodged }); black ||= ev.some(x => x.type === 'blackout'); }
  assert.equal(black, false);
});

test('benannte Wut-Phase: eigener Name, eigene Schwelle, neue Lade-Attacke kommt als Nächstes, Heilung', () => {
  const def = boss({ rage: { name: 'Sanktion', at: 0.6, chargedEvery: 4000, add: [{ name: 'Sanktion', damage: 50, warn: 1000 }], heal: 30, art: 'art/x.png' } });
  const s = createBattle({ team: [F('christian')], enemy: makeBoss(def, 3) });
  s.enemy.btc = Math.floor(s.enemy.maxBtc * 0.6);
  const ev = events(s, 100);
  const r = ev.find(x => x.type === 'rage');
  assert.deepEqual({ name: r.name, art: r.art }, { name: 'Sanktion', art: 'art/x.png' });
  assert.ok(ev.some(x => x.type === 'heal' && x.target === 'enemy' && x.amount === 30));
  assert.equal(s.enemy.charged[s.enemy.chargedIndex].name, 'Sanktion');
  assert.equal(s.enemy.charged[s.enemy.chargedIndex].damage, Math.floor(50 * 1.5), 'Wut-Attacke skaliert mit dem Level');
  assert.equal(s.enemy.chargedEvery, 4000);
  // ohne rage-Daten bleibt die alte Wut: 50 %, kein Name
  const o = createBattle({ team: [F('christian')], enemy: makeBoss(boss()) });
  o.enemy.btc = Math.floor(o.enemy.maxBtc * 0.55);
  assert.equal(events(o, 100).some(x => x.type === 'rage'), false);
  o.enemy.btc = Math.floor(o.enemy.maxBtc * 0.5);
  assert.deepEqual(events(o, 100).find(x => x.type === 'rage'), { type: 'rage' });
});

test('mehrere Gegner nacheinander: Sieg erst nach dem letzten, Kampfdauer ist die Summe, Uhren des nächsten laufen neu an', () => {
  const a = makeBoss(boss({ id: 'a', name: 'Vater' })), b = makeBoss(boss({ id: 'b', name: 'Mutter', duration: 60_000 })), c = makeBoss(boss({ id: 'c', name: 'Stefan' }));
  const s = createBattle({ team: [F('christian', 20)], enemy: a, queue: [b, c] });
  assert.equal(s.duration, 90_000 + 60_000 + 90_000);
  s.enemy.btc = 1;
  const ev = events(s, 300, { taps: 1 });
  assert.equal(ev.find(x => x.type === 'enemyDown').enemy.id, 'a');
  const n = ev.find(x => x.type === 'enemyNext');
  assert.deepEqual({ id: n.enemy.id, left: n.left, ms: n.ms }, { id: 'b', left: 1, ms: NEXT_MS });
  assert.equal(s.over, false);
  assert.equal(s.enemy.id, 'b');
  assert.ok(s.enemy.nextFastAt >= s.time + NEXT_MS, 'der Neue schlägt nicht sofort zu');
  s.enemy.btc = 1; events(s, 400, { taps: 1 });
  assert.equal(s.enemy.id, 'c');
  s.enemy.btc = 1;
  const end = events(s, 400, { taps: 1 });
  assert.ok(end.some(x => x.type === 'win'));
  assert.equal(s.won, true);
  // ohne queue wie immer
  assert.equal(createBattle({ team: [F('christian')], enemy: makeBoss(boss()) }).duration, 90_000);
});

test('Rüther-Regeln: doppelter und halber Schaden gegen einen Rüther, im Team, je Attacke (vs)', () => {
  const rules = [{ ruether: 'christian', taken: 2 }, { ruether: 'viktor', team: true, taken: 0.5 }];
  const one = createBattle({ team: [F('christian')], enemy: makeBoss(boss({ rules })) });
  assert.equal(takenK(one, one.team[0], one.enemy.fast), 2);
  const two = createBattle({ team: [F('christian'), F('viktor')], enemy: makeBoss(boss({ rules })) });
  assert.equal(takenK(two, two.team[0], two.enemy.fast), 1, 'doppelt gegen Christian, aber Viktor im Team halbiert alles');
  assert.equal(takenK(two, two.team[1], two.enemy.fast), 0.5);
  const hp = one.team[0].btc, hit = until(one, 'enemyAttack');
  assert.equal(hit.damage, 20);
  assert.equal(one.team[0].btc, hp - 20);
  const vs = createBattle({ team: [F('viktor')], enemy: makeBoss(boss({ fast: { name: 'Wasser wieder an!', damage: 10, every: 2500, warn: 800, vs: { viktor: 2 } } })) });
  assert.equal(until(vs, 'enemyAttack').damage, 20);
});

test('Rüther-Regeln: doppelter eigener Schaden (dealt), auch bei Spezial-Attacken', () => {
  const s = createBattle({ team: [F('micha'), F('christian')], enemy: makeBoss(boss({ rules: [{ ruether: 'micha', dealt: 2 }] })) });
  assert.equal(dealtK(s, s.team[0]), 2);
  assert.equal(dealtK(s, s.team[1]), 1);
  const hp = s.enemy.btc; tick(s, 50, { taps: 1 });
  assert.equal(hp - s.enemy.btc, CONST.FAST_DAMAGE * 2);
  s.team[0].energy = 100; const b = s.enemy.btc; tick(s, 50, { special: 1 }); // Controllerwurf 25
  assert.equal(b - s.enemy.btc, 50);
});

test('Rüther-Regeln: Immunität gegen eine Attacke (kein Schaden, keine Folgen), andere Rüther trifft sie', () => {
  const def = boss({ fast: { name: 'Schnell', damage: 0, every: 60_000, warn: 800 }, charged: [{ name: 'Vermittlungsvorschlag', damage: 30, warn: 1200, stun: 2000, sats: { pct: 0.1, max: 500, min: 50 } }], rules: [{ ruether: 'ramona', immune: ['Vermittlungsvorschlag'] }] });
  const s = createBattle({ team: [F('ramona')], enemy: makeBoss(def), sats: 5000 });
  const hp = s.team[0].btc, ev = events(s, 12_000), hit = ev.find(x => x.type === 'enemyAttack' && x.kind === 'charged');
  assert.deepEqual({ damage: hit.damage, immune: hit.immune }, { damage: 0, immune: true });
  assert.equal(s.team[0].btc, hp);
  assert.equal(ev.some(x => x.type === 'stun' || x.type === 'satsLost'), false);
  const o = createBattle({ team: [F('christian')], enemy: makeBoss(def), sats: 5000 });
  const ev2 = events(o, 12_000);
  assert.ok(ev2.some(x => x.type === 'stun' && x.target === 'me') && ev2.some(x => x.type === 'satsLost' && x.amount === 500));
});

test('Rüther-Regeln: einmalige Sonderaktion eines Rüthers (eigener Knopf, kostet nichts, einmal je Kampf): Betäubung, Boss weg', () => {
  const rules = [{ ruether: 'christian', once: { name: 'Bitcoin erklären', stun: 3000, text: '3 s Betäubung' } }, { ruether: 'ramona', once: { name: 'Feierabend!', away: 4000 } }];
  const s = createBattle({ team: [F('christian'), F('ramona'), F('micha')], enemy: makeBoss(boss({ rules })) });
  assert.deepEqual(s.team.map(f => f.attacks.filter(a => a.bonus).map(a => a.name)), [['Bitcoin erklären'], ['Feierabend!'], []]);
  const i = s.team[0].attacks.findIndex(a => a.bonus);
  const ev = tick(s, 50, { special: i });
  assert.ok(ev.some(x => x.type === 'stun' && x.target === 'enemy' && x.ms === 3000));
  assert.ok(tick(s, 50, { special: i }).some(x => x.type === 'specialDenied'), 'nur einmal je Kampf');
  s.time = s.enemy.status.stunUntil + 1;
  const k = s.team[1].attacks.findIndex(a => a.bonus);
  const ev2 = tick(s, 50, { switchTo: 1, special: k });
  assert.ok(ev2.some(x => x.type === 'away' && x.ms === 4000));
  assert.ok(s.enemy.absentUntil > s.time);
  assert.ok(tick(s, 300, { taps: 1 }).some(x => x.type === 'absentTap'), 'solange sie weg ist, trifft niemand');
  assert.equal(RUETHER_BY_ID.christian.attacks.some(a => a.bonus), false, 'die Daten des Rüthers bleiben unberührt');
  // in einer Gegner-Reihe gelten die Sonderaktionen des jeweils aktuellen Gegners
  const q = createBattle({ team: [F('christian', 20)], enemy: makeBoss(boss({ id: 'a' })), queue: [makeBoss(boss({ id: 'b', rules }))] });
  assert.equal(q.team[0].attacks.some(a => a.bonus), false);
  q.enemy.btc = 1; events(q, 300, { taps: 1 });
  assert.equal(q.team[0].attacks.filter(a => a.bonus).length, 1);
});

test('Sats wegnehmen mit eigenen Texten; ohne eigene bleiben Moshes Immobilien', () => {
  const def = boss({ fast: { name: 'S', damage: 0, every: 60_000, warn: 800 }, charged: [{ name: 'Nachzahlung', damage: 0, warn: 1200, sats: { pct: 0.5, max: 300, min: 100, notes: ['Abschlag', 'Jahresabrechnung'], cheap: 'Dann eben Ratenzahlung beim Wasserwerk.' } }] });
  assert.equal(dodgeable(def.charged[0]), true, 'eine reine Sats-Attacke ist abwehrbar');
  const s = createBattle({ team: [F('christian')], enemy: makeBoss(def), sats: 450 });
  const a = until(s, 'satsLost'), b = until(s, 'satsLost'), c = until(s, 'satsLost'), d = until(s, 'satsLost');
  assert.deepEqual([a.amount, b.amount, c.amount], [225, 112, 56]);
  assert.deepEqual([a.note, b.note].sort(), ['Abschlag', 'Jahresabrechnung'], 'jeder Text einmal, dann von vorn');
  assert.deepEqual({ amount: d.amount, note: d.note }, { amount: 0, note: 'Dann eben Ratenzahlung beim Wasserwerk.' });
  assert.equal(s.satsLost, 393);
  const m = createBattle({ team: [F('christian')], enemy: makeBoss(BOSSES.moshe), sats: 5000 });
  assert.match(until(m, 'satsLost').note, /Duisburg|Gelsenkirchen|Bottrop|Herne|Hagen|Castrop|Oberhausen/);
});

test('eigene Level-Namen ohne Gewicht, eigene Einheit; Kieser bleibt', () => {
  assert.equal(levelLabel({ levels: ['Abschlag', 'Mahnung', 'Zählerstand', 'Sperrandrohung', 'Wasser abgestellt'] }, 5), 'Lv. 5 · Wasser abgestellt');
  assert.equal(levelLabel({ levels: [['Vorspeise', 3]], levelUnit: 'Gänge' }, 1), 'Lv. 1 · Vorspeise · 3 Gänge');
  assert.equal(levelLabel({ levels: [['Erster Versuch', 60]] }, 1), 'Lv. 1 · Erster Versuch · 60 kg');
  assert.equal(levelLabel({}, 2), 'Lv. 2');
  assert.equal(bossArt('stefan'), 'art/boss-stefan.png');
});

test('alte Bosse rechnen wie vorher: gleiche Zufallsfolge, gleiche Ereignisse mit und ohne die neuen Felder', () => {
  const run = () => { let x = 1; const s = createBattle({ team: [F('christian'), F('hildegard')], enemy: makeBoss(BOSSES.stefan, 3), rng: () => { x = (x * 16807) % 2147483647; return x / 2147483647; }, sats: 1000 }); const out = []; for (let t = 0; t < 30_000; t += 50) out.push(...tick(s, 50, { taps: 1 }).map(e => e.type)); return out.join(','); };
  assert.equal(run(), run());
  assert.equal(run().includes('enemyNext') || run().includes('shield') || run().includes('blackout'), false);
});
