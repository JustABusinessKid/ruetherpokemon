// Sommerfest auf der Schanze, Agent B: Arena „Grillplatz der Rubberts“. Jeder der drei Gegner kämpft bis zum Sieg und bis zur
// Niederlage, jede Attacke zeigt ihre Wirkung, die Wut-Phase mischt, die Arena bleibt nach dem Juni.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { ARENAS, ARENA_BY_ID, BOSSES, LINES, RUETHERS, RUETHER_BY_ID, levelLabel, bossArt, pickLine } from '../../js/data.js';
import { emptySaveV3, catchReward, arenaWin, migrate } from '../../js/progress.js';
import { makeFighter, makeBoss, createBattle, tick } from '../../js/battle.js';
import { datei } from './hilfe.mjs';

const M = J.monat('m06-sommerfest'), ARENA = ARENA_BY_ID['m06-grillplatz'], IDS = ['m06-vater', 'm06-mutter', 'm06-stefan'];
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const F = (id, level = 1) => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level });
const stark = () => [F('christian', 20), F('micha', 20), F('hildegard', 20)].map(f => ({ ...f, btc: 4000, maxBtc: 4000 }));
const boss = (id, level = 1) => makeBoss(J.bossDef(id), level);
// bis zur nächsten Attacke mit diesem Namen rechnen (ohne Ausweichen): alle Ereignisse dieses Schritts
function bisAttacke(s, name, max = 120_000) {
  for (let t = 0; t < max && !s.over; t += 50) { const ev = tick(s, 50); if (ev.some(e => e.type === 'enemyAttack' && e.attack.name === name)) return ev; }
  return null;
}
const lauf = (s, ms, input = {}) => { const out = []; for (let t = 0; t < ms && !s.over; t += 50) out.push(...tick(s, 50, input)); return out; };
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  return s;
}

test('Arena: vor dem 1.6. nirgends zu sehen, im Juni über Event-Screen und Charter-Haunebu erreichbar, danach bleibt sie', () => {
  J.setEnv({ getSave: () => fresh() });
  at('2027-05-31T23:59');
  assert.equal(J.arenasNow().some(a => a.id === 'm06-grillplatz'), false);
  assert.equal(J.charterZiele().some(z => z.monat === 'm06-sommerfest'), false);
  assert.equal(EXT.achievements().some(a => a.id.startsWith('m06-')), false);
  at('2027-06-01T00:00');
  assert.deepEqual(J.arenasNow().filter(a => a.jahr === 'm06-sommerfest').map(a => a.id), ['m06-grillplatz']);
  assert.deepEqual(J.charterZiele().filter(z => z.monat === 'm06-sommerfest').map(z => [z.id, z.arena]), [['m06-grillplatz', 'm06-grillplatz']], 'ohne Hinfahren: Charter fliegt gratis');
  at('2027-07-15T12:00');
  assert.equal(J.arenasNow().some(a => a.id === 'm06-grillplatz'), true, 'die Arena bleibt');
  assert.equal(J.arenenMitOrt().some(a => a.id === 'm06-grillplatz'), true, 'und ist danach Ziel der normalen Haunebu');
  assert.equal(J.charterZiele().some(z => z.monat === 'm06-sommerfest'), false, 'Charter nur im Fenster');
  assert.deepEqual({ extra: ARENA.extra, inMap: ARENAS.includes(ARENA) }, { extra: true, inMap: false }, 'zählt nie für „alle Arenen“');
  assert.ok(Math.abs(ARENA.lat - ARENA_BY_ID.worringen.lat) < 0.001 && Math.abs(ARENA.lon - ARENA_BY_ID.worringen.lon) < 0.001, 'steht auf der Schanze');
  assert.ok(ARENA.lat !== ARENA_BY_ID.worringen.lat && ARENA.lat !== ARENA_BY_ID.keller.lat, 'aber nicht auf einem anderen Schild');
});

test('Arena: drei Gegner nacheinander, Level-Namen von „Vorspeise“ bis „Nachtisch beim Küstenbengel“, Bilder des Fundaments', () => {
  assert.deepEqual(ARENA.bosses, IDS);
  assert.deepEqual(IDS.map(id => BOSSES[id].name), ['Vater Rubbert', 'Mutter Rubbert', 'Stefan']);
  assert.equal(ARENA.levels.length, 5);
  assert.equal(levelLabel(ARENA, 1), 'Lv. 1 · Vorspeise');
  assert.equal(levelLabel(ARENA, 5), 'Lv. 5 · Nachtisch beim Küstenbengel');
  assert.deepEqual(IDS.map(bossArt), ['art/boss-vater-rubbert.png', 'art/boss-mutter-rubbert.png', 'art/boss-stefan.png']);
  assert.deepEqual(IDS.map(id => [BOSSES[id].fast.name, BOSSES[id].charged.map(a => a.name)]), [
    ['Grillzange', ['Fischplatte vom Futterkutter', 'Nachschlag']],
    ['Handtuch drauf', ['Kartoffelsalat', 'Reserviert!']],
    ['Steuerbescheid', ['Bulletproof Coffee', 'Empfehlung des Hauses']],
  ], 'genau die Attacken des Plans');
  assert.ok(datei(ARENA.bg) && datei(BOSSES['m06-vater'].rage.art));
  assert.ok(pickLine('m06-vater', 'appear') && pickLine('m06-mutter', 'fight') && pickLine('m06-stefan', 'rage'));
});

test('Jeder Gegner kämpft bis zum Sieg und bis zur Niederlage', () => {
  for (const id of IDS) {
    const win = createBattle({ team: stark(), enemy: boss(id), rng: rng(3) });
    const ev = lauf(win, 200_000, { taps: 1 });
    assert.deepEqual([id, win.over, win.won], [id, true, true]);
    assert.ok(ev.some(e => e.type === 'win'));
    const lose = createBattle({ team: [F('ramona')], enemy: boss(id, 5), rng: rng(4) });
    const ev2 = lauf(lose, 200_000);
    assert.deepEqual([id, lose.over, lose.won], [id, true, false]);
    assert.ok(ev2.some(e => e.type === 'lose'));
  }
});

test('Der ganze Kampf: Vater, dann Mutter, dann Stefan; Sieg erst nach dem letzten, Dauer ist die Summe; ohne Gegenwehr verloren', () => {
  const reihe = lv => ARENA.bosses.map(id => boss(id, lv));
  const [enemy, ...queue] = reihe(1);
  const s = createBattle({ team: stark(), enemy, queue, rng: rng(7), sats: 5000 });
  assert.equal(s.duration, 3 * 90_000);
  const ev = lauf(s, 300_000, { taps: 1 });
  assert.deepEqual(ev.filter(e => e.type === 'enemyDown').map(e => e.enemy.id), ['m06-vater', 'm06-mutter']);
  assert.deepEqual(ev.filter(e => e.type === 'enemyNext').map(e => e.enemy.id), ['m06-mutter', 'm06-stefan']);
  assert.deepEqual([s.won, s.enemy.id, ev.at(-1).type], [true, 'm06-stefan', 'win'], 'gewonnen ist erst, wenn Stefan fällt');
  const [e5, ...q5] = reihe(5);
  const l = createBattle({ team: [F('christian'), F('viktor'), F('ramona')], enemy: e5, queue: q5, rng: rng(8) });
  lauf(l, 300_000);
  assert.deepEqual([l.over, l.won, l.enemy.id], [true, false, 'm06-vater'], 'Level 5 ohne Tippen: schon am Vater gescheitert');
});

test('Vater Rubbert: Grillzange trifft, „Fischplatte vom Futterkutter“ vergiftet, „Nachschlag“ betäubt (du musst aufessen)', () => {
  const s = createBattle({ team: [F('christian', 20)], enemy: boss('m06-vater'), rng: rng(2) });
  const hp = s.team[0].btc, zange = bisAttacke(s, 'Grillzange').find(e => e.type === 'enemyAttack');
  assert.deepEqual([zange.kind, zange.damage, s.team[0].btc], ['fast', 14, hp - 14]);
  const platte = bisAttacke(s, 'Fischplatte vom Futterkutter');
  assert.ok(platte.some(e => e.type === 'poisoned' && e.target === 'me' && e.ms === 6000));
  const vorher = s.team[0].btc; s.enemy.nextFastAt = s.enemy.nextChargedAt = s.time + 60_000; lauf(s, 3000);
  assert.ok(s.team[0].btc < vorher, 'das Gift wirkt weiter, auch ohne neue Attacke');
  s.enemy.nextChargedAt = s.time + 100;
  const nach = bisAttacke(s, 'Nachschlag');
  assert.ok(nach.some(e => e.type === 'stun' && e.target === 'me' && e.ms === 2200));
  assert.ok(s.team[0].status.stunUntil > s.time);
});

test('Mutter Rubbert: Handtuch drauf trifft, „Kartoffelsalat“ heilt sie, „Reserviert!“ sperrt die Spezial-Knöpfe 5 Sekunden', () => {
  const s = createBattle({ team: [F('christian', 20)], enemy: boss('m06-mutter'), rng: rng(2) });
  const tuch = bisAttacke(s, 'Handtuch drauf').find(e => e.type === 'enemyAttack');
  assert.deepEqual([tuch.kind, tuch.damage], ['fast', 12]);
  s.enemy.btc -= 100;
  const vor = s.enemy.btc, salat = bisAttacke(s, 'Kartoffelsalat');
  assert.ok(salat.some(e => e.type === 'heal' && e.target === 'enemy' && e.amount === 45));
  assert.equal(s.enemy.btc, vor + 45);
  const res = bisAttacke(s, 'Reserviert!');
  assert.ok(res.some(e => e.type === 'strike' && e.ms === 5000));
  assert.equal(s.strikeUntil, s.time + 5000);
  s.team[0].energy = 100;
  assert.ok(tick(s, 50, { special: 0 }).some(e => e.type === 'specialDenied'), 'gesperrt');
  s.time = s.strikeUntil + 1; s.team[0].status.stunUntil = 0;
  assert.ok(tick(s, 50, { special: 0 }).some(e => e.type === 'special'), 'nach 5 Sekunden wieder frei');
});

test('Stefan: Steuerbescheid trifft, „Bulletproof Coffee“ heilt und macht ihn schneller, „Empfehlung des Hauses“ vergiftet 6 Sekunden; hier ohne Rechenfehler, Umverteilung, Streik und ohne Fehlen auf Level 3', () => {
  const s = createBattle({ team: [F('hildegard', 20)], enemy: boss('m06-stefan'), rng: rng(2) });
  const b = bisAttacke(s, 'Steuerbescheid').find(e => e.type === 'enemyAttack');
  assert.deepEqual([b.kind, b.damage], ['fast', 15]);
  s.enemy.btc -= 100;
  const vor = s.enemy.btc, kaffee = bisAttacke(s, 'Bulletproof Coffee');
  assert.ok(kaffee.some(e => e.type === 'heal' && e.target === 'enemy' && e.amount === 45));
  assert.equal(s.enemy.btc, vor + 45);
  assert.deepEqual([s.enemy.hasteUntil > s.time, s.enemy.hasteEvery], [true, 1500]);
  const emp = bisAttacke(s, 'Empfehlung des Hauses');
  assert.ok(emp.some(e => e.type === 'poisoned' && e.target === 'me' && e.ms === 6000));
  assert.equal(boss('m06-stefan', 3).absentUntil, 0, 'am Grillplatz erscheint er');
  assert.equal(BOSSES.stefan.charged.length, 4, 'der Kieser-Stefan bleibt, wie er ist');
});

test('Wut: alle drei sitzen am Tisch und bestellen nach. Eigenes Bild, schneller, die Attacken der anderen mischen sich dazu', () => {
  const alle = { 'm06-vater': ['Fischplatte vom Futterkutter', 'Nachschlag'], 'm06-mutter': ['Kartoffelsalat', 'Reserviert!'], 'm06-stefan': ['Bulletproof Coffee', 'Empfehlung des Hauses'] };
  for (const id of IDS) {
    const s = createBattle({ team: stark(), enemy: boss(id, 2), rng: rng(5) });
    assert.deepEqual([s.enemy.fastEvery, s.enemy.chargedEvery], [BOSSES[id].fast.every, 10_000]);
    s.enemy.btc = Math.floor(s.enemy.maxBtc * 0.5);
    const r = lauf(s, 100).find(e => e.type === 'rage');
    assert.deepEqual(r, { type: 'rage', name: 'Alle bestellen nach', art: 'art/jahr/m06-sommerfest/b/boss-tisch.png' });
    assert.deepEqual([s.enemy.fastEvery, s.enemy.chargedEvery], [1500, 5500], 'schneller');
    assert.deepEqual(s.enemy.charged.map(a => a.name).sort(), Object.values(alle).flat().sort(), 'gemischt: alle sechs Lade-Attacken');
    assert.ok(!alle[id].includes(s.enemy.charged[s.enemy.chargedIndex].name), 'als Nächstes kommt eine Attacke der anderen');
    // in der Wut wirklich gemischt: binnen 40 s kommen Attacken von mindestens zwei Figuren
    s.enemy.btc = s.enemy.maxBtc = 1e9;
    const namen = new Set(lauf(s, 40_000).filter(e => e.type === 'enemyAttack' && e.kind === 'charged').map(e => e.attack.name));
    assert.ok(Object.values(alle).filter(l => l.some(n => namen.has(n))).length >= 2, `${id}: ${[...namen].join(', ')}`);
  }
});

test('Erfolg „Den Rubberts den Platz weggenommen“ auf Level 5; der Stand der Arena übersteht das Laden', () => {
  const save = fresh(); J.setEnv({ getSave: () => save });
  at('2027-06-12T12:00');
  for (let lv = 1; lv <= 4; lv++) arenaWin(save, 'm06-grillplatz', save.box[0].uid);
  assert.equal(J.checkAchievements(save, 5).some(a => a.id === 'm06-platz-weggenommen'), false);
  arenaWin(save, 'm06-grillplatz', save.box[0].uid);
  assert.equal(save.arenaMastered['m06-grillplatz'], true);
  assert.deepEqual(J.checkAchievements(save, 6).filter(a => a.id.includes('platz')).map(a => a.name), ['Den Rubberts den Platz weggenommen']);
  at('2027-09-01T12:00');
  const spaet = fresh(); for (let lv = 1; lv <= 5; lv++) arenaWin(spaet, 'm06-grillplatz', spaet.box[0].uid);
  assert.equal(J.checkAchievements(spaet, 7).some(a => a.id === 'm06-platz-weggenommen'), true, 'auch nach dem Juni noch zu holen');
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual([back.arenaLevels['m06-grillplatz'], back.arenaMastered['m06-grillplatz']], [5, true]);
});

test('Sprüche: Stefan sagt nie etwas über Viktors Geruch, niemand etwas über Sauberkeit oder Qualität echter Restaurants', () => {
  const texte = [...IDS.flatMap(id => Object.values(LINES[id]).flat()), ...Object.values(M.b.mix()).flatMap(l => Object.values(l).flat()), ...M.b.stops().say];
  for (const t of Object.values(LINES['m06-stefan']).flat()) assert.doesNotMatch(t, /viktor|riech|stink|geruch|duft|deo/i, t);
  for (const t of texte) assert.doesNotMatch(t, /dreck|schmutz|hygien|verdorben|gammel|ekel|widerlich|salmonell/i, t);
  setClock(null);
});
