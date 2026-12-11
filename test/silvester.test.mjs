// v19 Silvester und Neujahr, App-Seite: Wrapped, Rally und Crash, Stunden-Neujahr, Login-Bonus, Blei, Vorsätze, Böller, Abschluss.
import test from 'node:test';
import assert from 'node:assert/strict';
import { season } from '../js/season.js';
import { ACHIEVEMENTS, RUETHERS, SHOP, CONST } from '../js/data.js';
import { emptySaveV3, migrate, buyItem, summonCost, shopPrice, questResult, EVENT_SATS, QUEST_SATS, partyDex, festDex, dexCount,
  abilityLevel, buyAbility, upgradeAbility, equipAbility, loadoutFor, visiblePool, fuse } from '../js/progress.js';
import { POOLS, EVENT_ABILITIES } from '../js/quest/abilities.js';
import { checkAchievements } from '../js/quests.js';
import * as S from '../js/silvester.js';

const D = (y, m, d, h = 12, min = 0) => new Date(y, m - 1, d, h, min);
const mkSave = () => { const s = emptySaveV3(); s.profile = { nickname: 'Sebi', avatar: 'christian' }; return s; };
const add = (s, id, rarity = 'normal', level = 1, extra = {}) => { const i = { uid: `r${s.nextUid++}`, id, rarity, level, ...extra }; s.box.push(i); return i; };

test('Phase des Event-Screens: Advent bis 24., Weihnachten ab 25., Silvester ab 30., Neujahr im Januar', () => {
  const t = (m, d) => S.eventPhase(D(m === 1 ? 2027 : 2026, m, d)).title;
  assert.deepEqual([t(12, 1), t(12, 24), t(12, 25), t(12, 29), t(12, 30), t(12, 31), t(1, 1), t(1, 6)],
    ['Advent', 'Advent', 'Weihnachten', 'Weihnachten', 'Silvester', 'Silvester', 'Neujahr', 'Neujahr']);
});

test('Wrapped: Lieblings-Rüther nach Anzahl, dann Level, dann Team', () => {
  const s = mkSave();
  assert.equal(S.favourite(s), null);
  add(s, 'viktor', 'normal', 9); add(s, 'micha'); add(s, 'micha', 'selten', 3);
  assert.deepEqual([S.favourite(s).id, S.favourite(s).n, S.favourite(s).level], ['micha', 2, 3]);
  add(s, 'viktor');                                     // 2 gegen 2: höheres Level gewinnt
  assert.equal(S.favourite(s).id, 'viktor');
  const a = add(s, 'ramona', 'normal', 9); add(s, 'ramona'); // 2 gegen 2, Level 9 gegen 9: wer im Team steht
  s.team = [a.uid];
  assert.equal(S.favourite(s).id, 'ramona');
});
test('Wrapped: Karten mit den Jahreszahlen, nur Sats, Spieltage und Fänge je Rüther „seit dem Update“', () => {
  const s = mkSave();
  add(s, 'christian', 'episch', 12); add(s, 'christian');
  Object.assign(s.stats, { catches: 41, arenaWins: 7, stops: 12, fusions: 2, specials: 30, dodges: 9, maxCombo: 11, haunebuWins: 3, haunebuSummons: 4, satsEarned: 54_321, days: 17, c_viktor: 5, c_micha: 9 });
  s.questLog = { keller: { done: true, wins: 4, clean: true }, camping: { done: true, wins: 1, kieser: 2 }, alt: { done: true } };
  s.event.doors = { 1: true, 2: true };
  const w = S.wrappedCards(s), by = Object.fromEntries(w.cards.map(c => [c.id, c]));
  assert.deepEqual([by.catches.value, by.arena.value, by.quests.value, by.haunebu.value, by.stops.value, by.sats.value, by.days.value], [41, 7, 6, 3, 12, 54_321, 17]);
  assert.deepEqual([by.fav.face, by.fav.value, by.top.face, by.top.value], ['christian', 2, 'micha', 9]);
  assert.deepEqual(w.cards.filter(c => c.since).map(c => c.id), ['sats', 'days', 'top']);
  assert.match(by.quests.note, /2× mit Stefan/);
  assert.match(by.stops.note, /2 von 24/);
  assert.equal(w.name, 'Sebi');
  const leer = S.wrappedCards(mkSave());
  assert.ok(!leer.cards.some(c => c.id === 'fav' || c.id === 'top'));
  assert.ok(leer.cards.every(c => Number.isFinite(c.value)));
});
test('Wrapped-Titel: je Spielstil einer, leerer Stand wird eine Hildegard', () => {
  const t = st => { const s = mkSave(); Object.assign(s.stats, st.stats || {}); s.questLog = st.log || {}; return S.wrappedTitle(s).id; };
  assert.equal(t({}), 'hildegard');
  assert.equal(t({ stats: { satsEarned: 80_000, catches: 60 } }), 'christian');
  assert.equal(t({ stats: { catches: 200, satsEarned: 20_000 } }), 'hildegard');
  assert.equal(t({ stats: { specials: 120, catches: 40 } }), 'micha');
  assert.equal(t({ stats: { fusions: 9, sold: 30, catches: 80 } }), 'ramona');
  assert.equal(t({ stats: { catches: 30 }, log: { a: { clean: true }, b: { clean: true }, c: { clean: true } } }), 'viktor');
  assert.match(S.wrappedTitle(mkSave()).title, /^Du bist eine Hildegard$/);
});

test('Santa Rally: +10 % je Tag ab dem 27.12., am 1.1. +60 %; der Aufschlag gilt nur für Zuwachs', () => {
  const pct = (m, d) => S.bonusPct(mkSave(), D(m === 1 ? 2027 : 2026, m, d), season(D(m === 1 ? 2027 : 2026, m, d)));
  assert.deepEqual([pct(12, 26), pct(12, 27), pct(12, 31), pct(1, 1), pct(1, 2)], [0, 10, 50, 60, 0]);
  assert.equal(S.rallyBonus(1000, 30), 300);
  assert.equal(S.rallyBonus(15, 10), 2);
  assert.equal(S.rallyBonus(0, 60), 0);
  assert.equal(S.rallyBonus(-500, 60), 0); // Ausgaben bleiben unberührt
  assert.equal(S.rallyBonus(1000, 0), 0);
});
test('Crash am 2.1.: Shop-Artikel und Haunebu-Beschwörung zum halben Preis, Fähigkeiten und Verlängern nicht; die Szene einmal am Tag', () => {
  const jan2 = season(D(2027, 1, 2)), jan3 = season(D(2027, 1, 3));
  assert.deepEqual([S.shopMult(jan2), S.shopMult(jan3), S.shopMult(season(D(2026, 12, 31)))], [0.5, 1, 1]);
  assert.equal(shopPrice(4999, 0.5), 2500);
  const s = mkSave(); s.sats = 10_000;
  assert.ok(buyItem(s, 'supercoin', 0, S.shopMult(jan2)).ok);
  assert.equal(s.sats, 10_000 - SHOP.find(i => i.id === 'supercoin').cost / 2);
  assert.ok(buyItem(s, 'supercoin', 0).ok);
  assert.equal(s.sats, 9750 - 500);
  assert.deepEqual([summonCost(s, 0.5), summonCost(s)], [2500, 5000]);
  const r = buyItem(s, 'haunebu', 0, 0.5);
  assert.deepEqual([r.cost, s.summonPending, s.sats], [2500, 2500, 6750]);
  assert.equal(summonCost(s, 0.5), 3000); // die nächste: (5000 + 1000) / 2
  s.sats = 500;
  assert.equal(buyItem(s, 'lockmodul', 0, 0.5).ok, true);
  assert.equal(buyItem(mkSave(), 'lockmodul', 0, 0.5).reason, 'sats');
  const before = (s.sats = 5000);
  assert.ok(buyAbility(s, 'viktor', POOLS.viktor[0]).ok);
  assert.equal(before - s.sats, CONST.ABILITY_BUY); // Fähigkeiten kennen den Crash nicht
  assert.equal(S.crashDue(s, D(2027, 1, 2), jan2), true);
  S.markCrash(s, D(2027, 1, 2));
  assert.equal(S.crashDue(s, D(2027, 1, 2, 20), jan2), false);
  assert.equal(S.crashDue(s, D(2027, 1, 3), jan3), false);
});

test('Stunden-Neujahr: aus deutscher Sicht mittags Kiritimati, um 23 Uhr Athen, um Mitternacht das eigene Finale, um 6 Uhr New York', () => {
  const p = (m, d, h, tz = 1) => S.hourNewYear(D(m === 1 ? 2027 : 2026, m, d, h), tz)?.place ?? null;
  assert.deepEqual([p(12, 31, 10), p(12, 31, 11), p(12, 31, 12), p(12, 31, 16), p(12, 31, 23)], [null, 'Kiritimati', 'Samoa', 'Tokio', 'Athen']);
  assert.deepEqual([p(1, 1, 0), p(1, 1, 1), p(1, 1, 6), p(1, 1, 13), p(1, 1, 14)], [null, 'London', 'New York', 'der Bakerinsel', null]);
  assert.equal(p(12, 30, 12), null);
  assert.equal(p(12, 31, 19, -5), 'London');        // aus New York: um 19 Uhr ist London dran
  assert.equal(p(12, 31, 12, 5.5), null);            // halbe Zeitzonen: keine ganze Stunde, kein Ort
  assert.equal(new Set(Object.keys(S.NY_PLACES)).size, 27);
});
test('Stunden-Neujahr: der Sats-Regen kommt je Stunde einmal', () => {
  const s = mkSave();
  const a = S.claimHour(s, D(2026, 12, 31, 16, 0), 1);
  assert.deepEqual([a.place, a.sats, s.sats], ['Tokio', S.HOUR_SATS, S.HOUR_SATS]);
  assert.equal(S.claimHour(s, D(2026, 12, 31, 16, 40), 1), null);
  assert.equal(S.claimHour(s, D(2026, 12, 31, 17, 0), 1).place, 'Peking');
  assert.equal(S.claimHour(s, D(2026, 12, 30, 17, 0), 1), null);
  assert.equal(s.sats, 2 * S.HOUR_SATS);
  assert.equal(S.msToMidnight(D(2026, 12, 31, 23, 59)), 60_000);
  assert.equal(S.msToMidnight(D(2026, 12, 30, 23, 59)), 0);
});
test('Login-Bonus: zwischen 23 und 3 Uhr einmal, Sats-Paket und ein seltener Rüther mit Partyhut in eigener Dex-Zeile', () => {
  const s = mkSave();
  assert.equal(S.loginBonus(s, D(2026, 12, 31, 22, 59), season(D(2026, 12, 31, 22, 59))), null);
  const d = D(2026, 12, 31, 23, 5), b = S.loginBonus(s, d, season(d), () => 0.99);
  const inst = s.box.find(i => i.uid === b.uid);
  assert.deepEqual([inst.rarity, inst.skin, inst.id, b.year], ['selten', 'party', RUETHERS.at(-1).id, 2027]);
  assert.deepEqual([b.sats, s.sats], [2027, 2027]); // genau die Jahreszahl, nichts obendrauf
  assert.deepEqual([partyDex(s), festDex(s), dexCount(s)], [[inst.id], [], 1]);
  const d2 = D(2027, 1, 1, 2, 30);
  assert.equal(S.loginBonus(s, d2, season(d2)), null); // dieselbe Nacht, schon abgeholt
  assert.equal(s.box.length, 1);
  const m = migrate(JSON.parse(JSON.stringify(s)));
  assert.deepEqual([m.box[0].skin, m.party, m.event.ny.bonus], ['party', { [inst.id]: true }, 2027]);
  const next = D(2027, 12, 31, 23, 30);
  assert.ok(S.loginBonus(s, next, season(next))); // nächstes Jahr wieder
});
test('Party-Skin: bleibt nur bei Fusion aus drei Party-Rüthern', () => {
  const s = mkSave();
  for (let i = 0; i < 3; i++) add(s, 'micha', 'normal', 1, { skin: 'party' });
  assert.equal(fuse(s, 'micha', 'normal').inst.skin, 'party');
  const t = mkSave();
  add(t, 'micha', 'normal', 1, { skin: 'party' }); add(t, 'micha', 'normal', 1, { skin: 'fest' }); add(t, 'micha', 'normal', 1, { skin: 'fest' });
  assert.ok(!('skin' in fuse(t, 'micha', 'normal').inst));
});
test('Mitternacht: Finale um 0:00 bis 0:05 Uhr am 1.1., einmal; danach gilt der Erfolg', () => {
  const s = mkSave();
  assert.equal(S.midnightDue(s, D(2026, 12, 31, 23, 59)), false);
  assert.equal(S.midnightDue(s, D(2027, 1, 1, 0, 0)), true);
  assert.equal(S.midnightDue(s, D(2027, 1, 1, 0, 4)), true);
  assert.equal(S.midnightDue(s, D(2027, 1, 1, 0, 5)), true); // Finale bis 2 Uhr nachholbar
  assert.equal(S.midnightDue(s, D(2027, 1, 1, 1, 59)), true);
  assert.equal(S.midnightDue(s, D(2027, 1, 1, 2, 0)), false);
  assert.equal(S.midnightDue(s, D(2027, 1, 2, 0, 0)), false);
  S.markMidnight(s, D(2027, 1, 1, 0, 0));
  assert.equal(S.midnightDue(s, D(2027, 1, 1, 1, 30)), false); // einmal je Jahr
  assert.equal(S.midnightDue(s, D(2028, 1, 1, 0, 2)), true);
});

test('Bleigießen: mindestens 20 Sprüche, vier je Rüther; gleicher Spieler und Tag = gleicher Klumpen', () => {
  assert.ok(S.BLEI.length >= 20);
  for (const r of RUETHERS) assert.equal(S.BLEI.filter(b => b[0] === r.id).length, 4, r.id);
  assert.ok(S.BLEI.some(b => b[1] === 'Viktor wird {J} duschen. Das Blei irrt sich oft.'));
  const s = mkSave(), d = D(2026, 12, 30);
  const a = S.bleiToday(s, d), b = S.bleiToday(s, D(2026, 12, 30, 23));
  assert.deepEqual(a, b);
  assert.ok(!a.line.includes('{J}'));
  const other = S.bleiToday(s, D(2026, 12, 31)), o2 = S.bleiToday({ profile: { nickname: 'Adolf' } }, d);
  assert.ok(JSON.stringify(other.shape) !== JSON.stringify(a.shape) || JSON.stringify(o2.shape) !== JSON.stringify(a.shape));
  for (let seed = 0; seed < 50; seed++) { // jeder Klumpen: 9×9, 14–26 Pixel, zusammenhängend
    let x = seed * 7919 + 1; const rng = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
    const g = S.bleiShape(rng), cells = g.flatMap((row, y) => row.map((v, cx) => (v ? [cx, y] : null))).filter(Boolean);
    assert.equal(g.length, 9);
    assert.ok(cells.length >= 14 && cells.length <= 26, String(cells.length));
    const seen = new Set(['4,4']), todo = [[4, 4]];
    while (todo.length) { const [cx, cy] = todo.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${cx + dx},${cy + dy}`; if (g[cy + dy]?.[cx + dx] && !seen.has(k)) { seen.add(k); todo.push([cx + dx, cy + dy]); } } }
    assert.equal(seen.size, cells.length);
  }
});
test('Bleigießen: einmal am Tag vom 30.12. bis 1.1., gibt für den Tag 5 % auf Sats-Belohnungen (zur Rally dazu)', () => {
  const s = mkSave(), d = D(2026, 12, 30), se = season(d);
  assert.equal(S.castBlei(s, D(2026, 12, 29), season(D(2026, 12, 29))), null);
  assert.equal(S.bonusPct(s, d, se), 40);
  const b = S.castBlei(s, d, se);
  assert.ok(b.line && b.shape && RUETHERS.some(r => r.id === b.r));
  assert.equal(S.castBlei(s, d, se), null);
  assert.equal(S.bleiDone(s, d), true);
  assert.equal(S.bonusPct(s, d, se), 45);
  const d2 = D(2026, 12, 31);
  assert.equal(S.bonusPct(s, d2, season(d2)), 50);
  assert.ok(S.castBlei(s, d2, season(d2)));
  assert.ok(S.castBlei(s, D(2027, 1, 1), season(D(2027, 1, 1))));
  assert.equal(S.castBlei(s, D(2027, 1, 2), season(D(2027, 1, 2))), null);
  assert.equal(Object.keys(migrate(JSON.parse(JSON.stringify(s))).event.ny.blei).length, 3);
});

test('Vorsatz-Drehbuch: 2.1. Viktor, 3.1. Christian, 4.1. Micha, 5.1. Ramona, 6.1. Hildegard; jeder mit Vorsatz, Quest und Szene', () => {
  assert.deepEqual([2, 3, 4, 5, 6].map(d => S.vowOf(D(2027, 1, d)).id), ['viktor', 'christian', 'micha', 'ramona', 'hildegard']);
  assert.equal(S.vowOf(D(2027, 1, 1)), null);
  assert.equal(S.vowOf(D(2027, 1, 7)), null);
  assert.equal(S.vowOf(D(2026, 12, 3)), null);
  for (const v of S.VOWS) { assert.ok(v.vow && v.fail.length >= 3 && v.quest.goal > 0 && v.quest.stat in emptySaveV3().stats, v.id); }
  assert.match(S.VOWS[1].fail.join(' '), /Ich kaufe den Dip/);
});
test('Vorsätze: Verkündung einmal ab dem 1.1.; die Tagesquest zählt ab dem ersten Blick und zahlt einmal', () => {
  const s = mkSave();
  assert.equal(S.vowsToHear(s, D(2026, 12, 31)), false);
  assert.equal(S.vowsToHear(s, D(2027, 1, 3)), true);
  assert.deepEqual(S.hearVows(s, D(2027, 1, 3)), { sats: S.HEAR_SATS });
  assert.equal(S.hearVows(s, D(2027, 1, 4)), null);
  s.stats.catches = 10;
  const d = D(2027, 1, 2);
  assert.deepEqual((({ progress, goal, done, claimed }) => [progress, goal, done, claimed])(S.vowState(s, d)), [0, 2, false, false]);
  assert.equal(S.claimVow(s, d), null);
  s.stats.catches = 11;
  assert.equal(S.vowState(s, d).progress, 1);
  s.stats.catches = 15;
  assert.deepEqual([S.vowState(s, d).progress, S.vowState(s, d).done], [2, true]);
  const before = s.sats, r = S.claimVow(s, d);
  assert.deepEqual([r.sats, r.xp, r.vow.id, s.sats - before], [S.VOW_SATS, S.VOW_XP, 'viktor', S.VOW_SATS]);
  assert.equal(S.claimVow(s, d), null);
  assert.equal(S.vowState(s, d).claimed, true);
  assert.equal(S.vowState(s, D(2027, 1, 1)), null);
  const d3 = D(2027, 1, 3); // neuer Tag, neuer Zähler (Stops), Fortschritt von gestern zählt nicht
  assert.deepEqual([S.vowState(s, d3).vow.id, S.vowState(s, d3).progress], ['christian', 0]);
  const m = migrate(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(m.event.ny.vows[S.dayId(d)], { base: 10, claimed: true });
  assert.equal(m.event.ny.heard, 2027);
});

test('Missionen: To the Moon und Kieser-Neujahrsansturm zahlen je 10.000, quest_all zählt sie nicht', () => {
  assert.deepEqual([EVENT_SATS.moon.base, EVENT_SATS['kieser-neujahr'].base, Object.keys(QUEST_SATS).length], [10_000, 10_000, 7]);
  const s = mkSave();
  assert.equal(questResult(s, 'moon', 'success', 1, false).sats, 10_000);
  assert.equal(questResult(s, 'kieser-neujahr', 'success', 3, true).sats, 10_000);
});
test('Böller: vor „To the Moon“ unsichtbar und nicht zu haben; danach für jeden Rüther gratis auf Stufe 1, Stufen 2 und 3 zum üblichen Preis', () => {
  const s = mkSave(); s.sats = 100_000;
  assert.ok(EVENT_ABILITIES.boeller);
  for (const r of RUETHERS) {
    assert.ok(!visiblePool(s, r.id).includes('boeller'));
    assert.equal(abilityLevel(s, r.id, 'boeller'), 0);
  }
  assert.equal(buyAbility(s, 'viktor', 'boeller').ok, false);
  assert.equal(upgradeAbility(s, 'viktor', 'boeller').ok, false);
  assert.equal(equipAbility(s, 'viktor', 'boeller').ok, false);
  assert.equal(S.unlockBoeller(s), true);
  assert.equal(S.unlockBoeller(s), false);
  assert.equal(s.sats, 100_000); // Stufe 1 kostet nichts
  for (const r of RUETHERS) {
    assert.deepEqual(visiblePool(s, r.id), [...POOLS[r.id], 'boeller']);
    assert.equal(abilityLevel(s, r.id, 'boeller'), 1);
  }
  assert.ok(!visiblePool(s, 'moshe').includes('boeller'));
  assert.equal(buyAbility(s, 'viktor', 'boeller').reason, 'event');
  assert.ok(equipAbility(s, 'viktor', 'boeller').ok);
  assert.deepEqual(loadoutFor(s, 'viktor')[2], { id: 'boeller', level: 1 });
  assert.deepEqual([upgradeAbility(s, 'viktor', 'boeller').cost, upgradeAbility(s, 'viktor', 'boeller').cost], [CONST.ABILITY_UP[2], CONST.ABILITY_UP[3]]);
  assert.equal(upgradeAbility(s, 'viktor', 'boeller').reason, 'max');
  const m = migrate(JSON.parse(JSON.stringify(s)));
  assert.deepEqual([m.event.ny.boeller, loadoutFor(m, 'viktor')[2]], [true, { id: 'boeller', level: 3 }]);
  delete m.event.ny; // ohne Merker gilt er nicht mehr
  assert.equal(loadoutFor(m, 'viktor')[2], null);
});

test('Abschluss: am 6.1. ab 18 Uhr fliegt der Baum einmal raus, am 7.1. ist alles normal', () => {
  const s = mkSave();
  assert.equal(S.treeOutDue(s, D(2027, 1, 6, 17, 59)), false);
  assert.equal(S.treeOutDue(s, D(2027, 1, 6, 18)), true);
  S.markTreeOut(s, D(2027, 1, 6, 18));
  assert.equal(S.treeOutDue(s, D(2027, 1, 6, 22)), false);
  assert.equal(S.treeOutDue(mkSave(), D(2027, 1, 7, 19)), false);
  assert.deepEqual([season(D(2027, 1, 6, 23)).active, season(D(2027, 1, 7)).active, season(D(2027, 1, 7)).look], [true, false, 'normal']);
});
test('Erfolge des Events: Kalender voll, alle vier Missionen, um Mitternacht dabei; die alten Erfolge bleiben, wie sie sind', () => {
  for (const id of ['advent24', 'event4', 'mitternacht']) assert.equal(ACHIEVEMENTS.filter(a => a.id === id).length, 1, id);
  const s = mkSave();
  assert.deepEqual(S.checkEventAchievements(s, ACHIEVEMENTS), []);
  for (let d = 1; d <= 24; d++) s.event.doors[d] = true;
  assert.deepEqual(S.checkEventAchievements(s, ACHIEVEMENTS, 5).map(a => a.id), ['advent24']);
  assert.deepEqual([s.achievements.advent24, s.sats], [5, CONST.ACHIEVEMENT_SATS]);
  assert.deepEqual(S.checkEventAchievements(s, ACHIEVEMENTS), []);
  for (const id of ['heiligabend', 'stillenacht', 'moon']) s.questLog[id] = { done: true };
  assert.deepEqual(S.checkEventAchievements(s, ACHIEVEMENTS), []);
  s.questLog['kieser-neujahr'] = { done: true };
  S.markMidnight(s, D(2027, 1, 1, 0, 0));
  assert.deepEqual(S.checkEventAchievements(s, ACHIEVEMENTS).map(a => a.id), ['event4', 'mitternacht']);
  const t = mkSave(), got = checkAchievements(t).map(a => a.id); // quests.js vergibt die drei nie von sich aus
  assert.ok(!got.some(id => ['advent24', 'event4', 'mitternacht'].includes(id)));
});
test('Spielstand: event.ny wird beim Laden geprüft, alte Stände bleiben ohne das Feld', () => {
  assert.ok(!('ny' in migrate(JSON.parse(JSON.stringify(emptySaveV3()))).event));
  const s = mkSave();
  s.event.ny = { hourly: { a: 1, b: 'x' }, bonus: 'quatsch', midnight: 2027.9, treeOut: -3, crash: 7, blei: { t: { r: 'niemand', i: 'x' }, u: 5 }, vows: { t: { base: -2, claimed: 1 } }, heard: null, boeller: 'ja', wrapped: 2026, fremd: 1 };
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(s))).event.ny, { hourly: { a: true, b: true }, bonus: 0, midnight: 2027, treeOut: 0, crash: '',
    blei: { t: { r: RUETHERS[0].id, i: 0 } }, vows: { t: { base: 0, claimed: true } }, heard: 0, boeller: true, wrapped: 2026 });
});
