// Rabino Expo, Agent B: die Arena „Rabino Expo“. Jeder Guru kämpft mit der echten Engine bis zum Sieg und bis zur Niederlage,
// jede Attacke und jede Rüther-Regel zeigt ihre Wirkung, die Stände öffnen montags, der Boss-Rush nur am 25.3.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import welt from '../../js/jahr/m03-expo/welt.js';
import { STAENDE } from '../../js/jahr/m03-expo/b/plan.js';
import { setClock } from '../../js/clock.js';
import { CONST, RUETHER_BY_ID, BOSSES, ARENA_BY_ID, ARENAS, CORE_ARENAS, levelLabel, bossArt, pickLine } from '../../js/data.js';
import { makeFighter, makeBoss, createBattle, tick, takenK, dealtK } from '../../js/battle.js';
import { emptySaveV3, catchReward, arenaWin } from '../../js/progress.js';
import { satsZeile, bossHitMs } from '../../js/battle-ui.js';
import { datei } from './hilfe.mjs';

const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const F = (id, level = 1, rarity = 'normal') => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity, level });
const GURU = ['m03-guru-lambo', 'm03-guru-dropshipping', 'm03-guru-bot', 'm03-guru-moshe'];
// Boss, der nur diese eine Lade-Attacke kennt (die echten Daten der Attacke), ohne schnelle Treffer dazwischen
const nur = (id, name) => makeBoss({ ...BOSSES[id], fast: { ...BOSSES[id].fast, damage: 0, every: 600_000 }, charged: [BOSSES[id].charged.find(a => a.name === name)] });
const events = (s, ms, input = () => ({})) => { const out = []; for (let t = 0; t < ms && !s.over; t += 50) out.push(...tick(s, 50, input(s))); return out; };
const ausweichen = s => ({ dodge: !!s.enemy.warning && s.enemy.warning.dodgeable && !s.enemy.warning.dodged });
// ein ganzer Kampf wie in der App (js/app.js startBattle): Bosse der Arena mit Patches und Faktoren, Spieler tippt, weicht aus, nutzt Spezial
function kampf(arenaId, level, team, spielt = true, sats = 5000) {
  const a = ARENA_BY_ID[arenaId], [enemy, ...queue] = (a.bosses || [a.boss]).map(id => makeBoss(J.bossDef(id), level));
  const s = createBattle({ team, enemy, queue, rng: rng(7), sats }), seen = [];
  for (let i = 0; i < 20_000 && !s.over; i++) {
    const me = s.team[s.active], sp = me.attacks.findIndex(x => !x.locked && me.energy >= x.cost && !(x.once && me.used[x.name]));
    seen.push(...tick(s, 50, spielt ? { taps: 1, ...ausweichen(s), special: sp >= 0 ? sp : null } : {}));
  }
  return { s, seen };
}
const stark = () => ['christian', 'micha', 'hildegard'].map(id => F(id, 20, 'legendaer'));

test('Die vier Gurus: eingehängt mit Bild, Sprüchen und allen Attacken des Plans', () => {
  assert.deepEqual(Object.keys(welt.bosses), GURU);
  const namen = id => [BOSSES[id].fast.name, ...BOSSES[id].charged.map(a => a.name)];
  assert.deepEqual(namen(GURU[0]), ['Autoschlüssel-Wurf', 'Leasing-Rate', 'Drift', 'Story aus Dubai']);
  assert.deepEqual(namen(GURU[1]), ['Paket aus China', 'Lieferzeit 6–8 Wochen', 'Rückgabe ausgeschlossen', 'Neuer Shop']);
  assert.deepEqual(namen(GURU[2]), ['Signal-Ping', 'Signalgruppe', 'Bot hängt', '1000x Hebel', 'Backtest']);
  assert.deepEqual(namen(GURU[3]), [...[BOSSES.moshe.fast, ...BOSSES.moshe.charged].map(a => a.name), 'Masterclass-Upsell'], 'Moshe: sein bekannter Boss plus die neue Attacke');
  assert.deepEqual([BOSSES[GURU[3]].btc, BOSSES[GURU[3]].fast, bossArt(GURU[3])], [BOSSES.moshe.btc, BOSSES.moshe.fast, 'art/boss-moshe.png']);
  assert.equal(BOSSES.moshe.charged.length, 3, 'Moshes Anzeige bleibt, wie sie war');
  for (const id of GURU) {
    assert.ok(datei(bossArt(id)), `${id}: Bild`);
    for (const k of ['appear', 'fight', 'rage', 'defeat']) assert.ok(pickLine(id, k), `${id}: Spruch ${k}`);
    // jede Animation schlägt in der Warnzeit ein (schnell höchstens 600 ms, Lade-Attacke höchstens 900 ms)
    for (const a of [BOSSES[id].fast, ...BOSSES[id].charged]) { assert.ok(a.fx || a.show, `${a.name}: Animation`); if (a.show) assert.ok(datei(a.show.src || `art/fx-${a.show.prop}.png`), `${a.name}: Bild der Animation`); assert.ok(bossHitMs(a) <= a.warn, `${a.name}: Einschlag ${bossHitMs(a)} in der Warnzeit ${a.warn}`); }
  }
  assert.equal(ARENAS.some(a => a.id.startsWith('m03')) || CORE_ARENAS.some(a => a.id.startsWith('m03')), false, 'die Stände zählen nie für „alle Arenen“');
});

test('Jeder Guru bis zum Sieg (starkes Team, Level 1 und Level 5) und bis zur Niederlage (schwaches Team, das nur zusieht)', () => {
  at('2027-03-25T12:00');
  for (const id of STAENDE) {
    for (const lv of [1, 5]) {
      const { s } = kampf(id, lv, stark());
      assert.deepEqual([s.over, s.won, s.reason], [true, true, 'ko'], `${id} Lv. ${lv}: Sieg`);
    }
    const { s } = kampf(id, 1, [F('viktor')], false);
    assert.deepEqual([s.over, s.won, s.reason], [true, false, 'wiped'], `${id}: Niederlage`);
  }
});

test('Lambo-Guru: Autoschlüssel-Wurf, Leasing-Rate nimmt Sats, Drift betäubt, Story aus Dubai heilt', () => {
  const id = GURU[0];
  const s = createBattle({ team: [F('micha')], enemy: makeBoss(BOSSES[id]) });
  const hit = events(s, 2400).find(e => e.type === 'enemyAttack');
  assert.deepEqual([hit.kind, hit.attack.name, hit.damage], ['fast', 'Autoschlüssel-Wurf', 13]);
  // Leasing-Rate: 8 % vom Konto, höchstens 400, mit eigenem Text; unter 50 Sats nur der Spruch; Ausweichen rettet
  const l = createBattle({ team: [F('micha')], enemy: nur(id, 'Leasing-Rate'), sats: 3000, rng: rng(3) }), ev = events(l, 10_100);
  const lost = ev.find(e => e.type === 'satsLost');
  assert.equal(lost.amount, 240);
  assert.ok(BOSSES[id].charged[0].sats.notes.includes(lost.note));
  assert.equal(l.satsLost, 240);
  assert.equal(events(createBattle({ team: [F('micha')], enemy: nur(id, 'Leasing-Rate'), sats: 9000 }), 10_100).find(e => e.type === 'satsLost').amount, 400, 'Deckel 400');
  assert.deepEqual(events(createBattle({ team: [F('micha')], enemy: nur(id, 'Leasing-Rate'), sats: 40 }), 10_100).find(e => e.type === 'satsLost'), { type: 'satsLost', amount: 0, note: 'Dann eben ein Roller.' });
  assert.equal(events(createBattle({ team: [F('micha')], enemy: nur(id, 'Leasing-Rate'), sats: 3000 }), 10_100, ausweichen).some(e => e.type === 'satsLost'), false);
  // Drift: Treffer und 2,5 s Betäubung
  const d = createBattle({ team: [F('micha')], enemy: nur(id, 'Drift') }), dv = events(d, 10_100);
  assert.equal(dv.find(e => e.type === 'enemyAttack').damage, 22);
  assert.deepEqual(dv.find(e => e.type === 'stun'), { type: 'stun', target: 'me', ms: 2500 });
  assert.ok(tick(d, 50, { taps: 1 }).some(e => e.type === 'stunnedTap'), 'betäubt: Tippen geht nicht');
  // Story aus Dubai: heilt ihn um 55, auch wenn man ausweicht
  const h = createBattle({ team: [F('micha')], enemy: nur(id, 'Story aus Dubai') });
  h.enemy.btc -= 200;
  assert.deepEqual(events(h, 10_100, ausweichen).find(e => e.type === 'heal'), { type: 'heal', target: 'enemy', amount: 55 });
});

test('Lambo-Guru, Rüther-Regeln: Christian fällt drauf rein (+25 % Schaden), Hildegard holt den Jungen einmal aus dem Wagen', () => {
  const s = createBattle({ team: [F('christian'), F('hildegard'), F('micha')], enemy: makeBoss(BOSSES[GURU[0]]) });
  assert.deepEqual(s.team.map(f => takenK(s, f, s.enemy.fast)), [1.25, 1, 1]);
  assert.equal(events(s, 2400).find(e => e.type === 'enemyAttack').damage, Math.floor(13 * 1.25));
  const i = s.team[1].attacks.findIndex(a => a.bonus);
  assert.equal(s.team[1].attacks[i].name, 'Junge, komm mal her!');
  assert.deepEqual(s.team.map(f => f.attacks.some(a => a.bonus)), [false, true, false]);
  assert.ok(tick(s, 50, { switchTo: 1, special: i }).some(e => e.type === 'stun' && e.target === 'enemy' && e.ms === 3000));
  assert.ok(tick(s, 50, { special: i }).some(e => e.type === 'specialDenied'), 'nur einmal je Kampf');
});

test('Dropshipping-Guru: Paket aus China, Lieferzeit 6–8 Wochen (lange Betäubung), Rückgabe ausgeschlossen (Gift), Neuer Shop (Heilung)', () => {
  const id = GURU[1];
  const hit = events(createBattle({ team: [F('christian')], enemy: makeBoss(BOSSES[id]) }), 2200).find(e => e.type === 'enemyAttack');
  assert.deepEqual([hit.attack.name, hit.damage], ['Paket aus China', 12]);
  const stun = events(createBattle({ team: [F('christian')], enemy: nur(id, 'Lieferzeit 6–8 Wochen') }), 10_100).find(e => e.type === 'stun');
  assert.deepEqual(stun, { type: 'stun', target: 'me', ms: 4500 });
  const alle = GURU.flatMap(g => BOSSES[g].charged).filter(a => a.stun).map(a => a.stun);
  assert.equal(Math.max(...alle), 4500, 'die längste Betäubung der Expo');
  // Gift: 5 je Sekunde, 6 Sekunden lang
  const g = createBattle({ team: [F('christian', 20)], enemy: nur(id, 'Rückgabe ausgeschlossen') }), gv = events(g, 17_000);
  assert.deepEqual(gv.find(e => e.type === 'poisoned'), { type: 'poisoned', target: 'me', ms: 6000 });
  assert.deepEqual(gv.filter(e => e.type === 'poison').map(e => e.damage), [5, 5, 5, 5, 5, 5]);
  const h = createBattle({ team: [F('christian')], enemy: nur(id, 'Neuer Shop') });
  h.enemy.btc -= 200;
  assert.equal(events(h, 10_100).find(e => e.type === 'heal').amount, 60);
});

test('Dropshipping-Guru, Rüther-Regeln: Ramona ist gegen „Rückgabe ausgeschlossen“ immun, Micha trifft 30 % härter', () => {
  const r = createBattle({ team: [F('ramona')], enemy: nur(GURU[1], 'Rückgabe ausgeschlossen') }), hp = r.team[0].btc, ev = events(r, 17_000);
  assert.deepEqual([ev.find(e => e.type === 'enemyAttack' && e.kind === 'charged').immune, ev.some(e => e.type === 'poisoned'), r.team[0].btc], [true, false, hp]);
  const s = createBattle({ team: [F('micha'), F('christian')], enemy: makeBoss(BOSSES[GURU[1]]) });
  assert.deepEqual(s.team.map(f => dealtK(s, f)), [1.3, 1]);
  const b = s.enemy.btc; tick(s, 50, { taps: 1 });
  assert.equal(b - s.enemy.btc, Math.floor(CONST.FAST_DAMAGE * 1.3));
});

test('Trading-Bot-Guru: Signal-Ping, Signalgruppe (Gift), Bot hängt (er betäubt sich selbst), 1000x Hebel (trifft auch ihn), Backtest (Heilung)', () => {
  const id = GURU[2];
  const hit = events(createBattle({ team: [F('micha')], enemy: makeBoss(BOSSES[id]) }), 2000).find(e => e.type === 'enemyAttack');
  assert.deepEqual([hit.attack.name, hit.damage], ['Signal-Ping', 11]);
  assert.equal(BOSSES[id].fast.every, Math.min(...GURU.map(g => BOSSES[g].fast.every)), 'der Ping kommt öfter als jede andere schnelle Attacke');
  const gv = events(createBattle({ team: [F('micha', 20)], enemy: nur(id, 'Signalgruppe') }), 18_000);
  assert.deepEqual(gv.find(e => e.type === 'poisoned'), { type: 'poisoned', target: 'me', ms: 7000 });
  assert.equal(gv.filter(e => e.type === 'poison').length, 7);
  // Bot hängt: wirkt immer, auch wenn man ausweicht; solange steht er still
  const b = createBattle({ team: [F('micha')], enemy: nur(id, 'Bot hängt') }), bv = events(b, 10_100, ausweichen);
  assert.deepEqual(bv.find(e => e.type === 'stun'), { type: 'stun', target: 'enemy', ms: 3500 });
  assert.ok(b.enemy.status.stunUntil > b.time);
  // 1000x Hebel: der mit Abstand größte Treffer der Expo, und 45 auf ihn selbst (auch beim Ausweichen)
  const x = createBattle({ team: [F('micha')], enemy: nur(id, '1000x Hebel') }), hp = x.enemy.btc, xv = events(x, 10_200);
  assert.equal(xv.find(e => e.type === 'enemyAttack').damage, 60);
  assert.deepEqual(xv.find(e => e.type === 'selfHit'), { type: 'selfHit', damage: 45 });
  assert.equal(x.enemy.btc, hp - 45);
  assert.equal(Math.max(...GURU.flatMap(g => [BOSSES[g].fast, ...BOSSES[g].charged]).map(a => a.damage)), 60);
  const y = createBattle({ team: [F('micha')], enemy: nur(id, '1000x Hebel') }), yv = events(y, 10_200, ausweichen);
  assert.ok(yv.find(e => e.type === 'enemyAttack').damage < 60 && yv.some(e => e.type === 'selfHit' && e.damage === 45));
  const h = createBattle({ team: [F('micha')], enemy: nur(id, 'Backtest') });
  h.enemy.btc -= 200;
  assert.equal(events(h, 10_100).find(e => e.type === 'heal').amount, 50);
});

test('Trading-Bot-Guru, Rüther-Regeln: Christian lässt den Bot laufen (−20 % eigener Schaden), Viktor streut einmal sein Crash-Gerücht', () => {
  const s = createBattle({ team: [F('christian'), F('viktor')], enemy: makeBoss(BOSSES[GURU[2]]) });
  assert.deepEqual(s.team.map(f => dealtK(s, f)), [0.8, 1]);
  const b = s.enemy.btc; tick(s, 50, { taps: 1 });
  assert.equal(b - s.enemy.btc, Math.floor(CONST.FAST_DAMAGE * 0.8));
  const i = s.team[1].attacks.findIndex(a => a.bonus);
  assert.equal(s.team[1].attacks[i].name, 'Crash-Gerücht');
  assert.ok(tick(s, 50, { switchTo: 1, special: i }).some(e => e.type === 'stun' && e.target === 'enemy' && e.ms === 4000));
});

test('Moshe: Masterclass-Upsell nimmt Sats mit eigenen Kurs-Namen, daneben nimmt weiter der Investment-Code', () => {
  const id = GURU[3], up = BOSSES[id].charged.at(-1);
  const s = createBattle({ team: [F('micha', 20)], enemy: nur(id, 'Masterclass-Upsell'), sats: 4000, rng: rng(5) }), ev = events(s, 21_000).filter(e => e.type === 'satsLost');
  assert.deepEqual(ev.map(e => e.amount), [480, Math.floor(0.12 * (4000 - 480))], '12 % vom Rest, höchstens 600');
  assert.ok(ev.every(e => up.sats.notes.includes(e.note)) && ev[0].note !== ev[1].note, 'je Treffer ein anderer Kurs');
  assert.ok(up.sats.notes.includes('Kurs „Premium“'));
  assert.equal(events(createBattle({ team: [F('micha')], enemy: nur(id, 'Masterclass-Upsell'), sats: 90_000 }), 10_100).find(e => e.type === 'satsLost').amount, 600);
  const { seen } = kampf(STAENDE[3], 1, [F('micha', 20, 'legendaer'), F('ramona', 20, 'legendaer'), F('hildegard', 20, 'legendaer')].map(f => ({ ...f, btc: 5000, maxBtc: 5000, power: 0.2 })), false);
  const namen = new Set(seen.filter(e => e.type === 'enemyAttack').map(e => e.attack.name));
  for (const n of ['Letzte Exemplare!', 'Investment-Code', 'Anruf aus Zypern', 'Telegram-VIP-Gruppe', 'Masterclass-Upsell']) assert.ok(namen.has(n), `${n} kam im Kampf vor`);
});

test('Sats zurück bei Sieg: Leasing-Rate genau das Genommene, Upsell mit 10 % Rendite; die Zeile im Kampf-Overlay nennt, was gebucht wird', () => {
  const A = id => ARENA_BY_ID[id];
  assert.deepEqual(STAENDE.map(id => A(id).refund), [0, undefined, undefined, 0.1]);
  assert.equal(A('m03-rush').refund, 0.1);
  // js/app.js bookArena: zurück = round(lost × (1 + refund)), nur bei refund != null
  assert.equal(satsZeile(A(STAENDE[0]), 240, true), 'Zurückgeholt: +240 Sats');
  assert.equal(satsZeile(A(STAENDE[3]), 1000, true), 'Zurückgeholt: +1.100 Sats (10 % Rendite)');
  assert.equal(satsZeile(A(STAENDE[0]), 240, false), 'Weg: 240 Sats. Ein Sieg hätte sie zurückgeholt.');
  assert.equal(satsZeile({ jahr: 'x' }, 240, true), 'Weg: 240 Sats.', 'Arena ohne refund: nichts kommt zurück, die Zeile verspricht nichts');
  // im echten Kampf nimmt die Leasing-Rate etwas, wenn man nicht ausweicht
  at('2027-03-05T12:00');
  const { s } = kampf(STAENDE[0], 1, stark().map(f => ({ ...f, btc: 4000, maxBtc: 4000, power: 0.3 })), false);
  assert.ok(s.satsLost > 0);
});

test('Stände öffnen montags und bleiben bis zum 25.3., der Boss-Rush steht am 25.3. und drei Tage Nachfrist; vorher und nachher ist nichts da', () => {
  const offen = () => J.arenasNow().filter(a => a.jahr === 'm03-expo').map(a => a.id);
  at('2027-02-28T23:59'); assert.deepEqual(offen(), []);
  at('2027-03-01T00:00'); assert.deepEqual(offen(), STAENDE.slice(0, 1));
  at('2027-03-07T23:59'); assert.deepEqual(offen(), STAENDE.slice(0, 1));
  at('2027-03-08T00:00'); assert.deepEqual(offen(), STAENDE.slice(0, 2));
  at('2027-03-15T08:00'); assert.deepEqual(offen(), STAENDE.slice(0, 3));
  at('2027-03-22T08:00'); assert.deepEqual(offen(), STAENDE);
  at('2027-03-24T23:59'); assert.deepEqual(offen(), STAENDE);
  at('2027-03-25T00:00'); assert.deepEqual(offen(), [...STAENDE, 'm03-rush']);
  at('2027-03-25T23:59'); assert.deepEqual(offen(), [...STAENDE, 'm03-rush']);
  at('2027-03-26T00:00'); assert.deepEqual(offen(), ['m03-rush'], 'die Stände sind zu, der Boss-Rush hat drei Tage Nachfrist (nach: 3)');
  at('2027-03-28T23:59'); assert.deepEqual(offen(), ['m03-rush']);
  at('2027-03-29T00:00'); assert.deepEqual(offen(), []);
  for (const d of ['2027-03-01', '2027-03-08', '2027-03-15', '2027-03-22']) assert.equal(new Date(`${d}T12:00`).getDay(), 1, `${d} ist ein Montag`);
  // virtuell wie Moshes Anzeige: kein Ort, kein Charter, erreichbar über den Event-Screen
  at('2027-03-25T12:00');
  for (const a of J.arenasNow().filter(x => x.jahr === 'm03-expo')) { assert.equal(a.lat, undefined); assert.equal(a.charter, undefined); assert.ok(datei(a.bg)); assert.equal(a.levels.length, 5); }
  assert.deepEqual(J.charterZiele().filter(z => z.monat === 'm03-expo'), []);
  assert.equal(levelLabel(ARENA_BY_ID[STAENDE[0]], 5), 'Lv. 5 · Lambo zurückgegeben');
  assert.equal(levelLabel(ARENA_BY_ID['m03-rush'], 5), 'Lv. 5 · Masterclass gesprengt');
});

test('Boss-Rush: alle vier Gurus nacheinander in einem Kampf, Sieg erst nach Moshe; ein schwaches Team scheitert', () => {
  at('2027-03-25T12:00');
  const rush = ARENA_BY_ID['m03-rush'];
  assert.deepEqual(rush.bosses, GURU);
  const { s, seen } = kampf('m03-rush', 1, stark());
  assert.equal(s.duration, 4 * CONST.BATTLE_DURATION, 'Kampfdauer ist die Summe');
  assert.deepEqual(seen.filter(e => e.type === 'enemyNext').map(e => e.enemy.id), GURU.slice(1));
  assert.deepEqual([s.won, s.reason, s.enemy.id], [true, 'ko', GURU[3]]);
  const lose = kampf('m03-rush', 1, [F('viktor')], false).s;
  assert.deepEqual([lose.won, lose.enemy.id], [false, GURU[0]]);
  // die Regeln wechseln mit dem Gegner: Hildegards Sonderaktion gibt es nur gegen den Lambo-Guru, Viktors nur gegen den Bot
  const r = createBattle({ team: [F('hildegard', 20), F('viktor', 20)], enemy: makeBoss(BOSSES[GURU[0]]), queue: GURU.slice(1).map(id => makeBoss(BOSSES[id])) });
  const bonus = () => r.team.map(f => f.attacks.filter(a => a.bonus).map(a => a.name));
  assert.deepEqual(bonus(), [['Junge, komm mal her!'], []]);
  r.enemy.btc = 1; events(r, 300, () => ({ taps: 1 }));
  assert.deepEqual([r.enemy.id, bonus()], [GURU[1], [[], []]]);
  r.enemy.btc = 1; events(r, 300, () => ({ taps: 1 }));
  assert.deepEqual([r.enemy.id, bonus()], [GURU[2], [[], ['Crash-Gerücht']]]);
});

test('Jeder Guru auf Lv. 5 bringt einmal einen Coach-Rüther in Legendär; der Boss-Rush hat keinen Preis', () => {
  at('2027-03-23T12:00');
  const save = emptySaveV3();
  save.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  catchReward(save, 'micha', 'normal', 1);
  J.setEnv({ getSave: () => save });
  for (const id of STAENDE) {
    const a = ARENA_BY_ID[id], box = save.box.length;
    assert.deepEqual(J.arenaWon(save, a, { level: 3, mastered: false, first: true }), [], 'vor Lv. 5 nichts');
    for (let lv = 1; lv <= 5; lv++) arenaWin(save, id, save.box[0].uid);
    assert.equal(save.arenaMastered[id], true);
    const lines = J.arenaWon(save, a, { level: 5, mastered: true, first: true }, rng(4));
    assert.equal(lines.length, 1);
    assert.match(lines[0], /\(Legendär, Coach\)$/);
    assert.deepEqual([save.box.length, save.box.at(-1).rarity, save.box.at(-1).skin], [box + 1, 'legendaer', 'coach']);
    assert.deepEqual(J.arenaWon(save, a, { level: 5, mastered: true, first: false }), [], 'nur beim ersten Mal');
  }
  assert.equal(ARENA_BY_ID['m03-rush'].prize, undefined);
  setClock(null);
});
