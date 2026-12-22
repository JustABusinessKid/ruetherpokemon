// v18 Weihnachten, App-Seite: Adventssonntage, Anteil Festlicher Rüther, Skin bei Fang/Fusion/Verkauf, Leih-Exemplar,
// Türchen-Abschluss, Belohnung der Weihnachtsmissionen, Glühwein, Event-Uhr, Sprüche, Schnee-Deckel, Melodien.
import test from 'node:test';
import assert from 'node:assert/strict';
import { season } from '../js/season.js';
import { now, setClock, seasonNow, clockFromUrl } from '../js/clock.js';
import { adventSundays, candles, festShare, FEST_SHARE, strongest, loanInst, soloTeam, teamRule, finishDoor, gluehwein, itemName, itemX } from '../js/xmas.js';
import { emptySaveV3, migrate, catchReward, fuse, sell, sellDuplicates, pickFood, festDex, questResult, QUEST_SATS, EVENT_SATS, dexCount } from '../js/progress.js';
import { updateSpawns, lureWave } from '../js/spawn.js';
import { RUETHERS, ARENAS, LINES, XLINES, pickLine, setFestiveLines, CONST } from '../js/data.js';
import { DOOR_SATS, DOOR_XP, doorsDone } from '../js/advent.js';
import { flakeCount, SNOW_MAX, createSnow } from '../js/snow.js';
import { MELODIES } from '../js/audio.js';
import { pxSvg, treeHtml, kranzHtml, ballSlot } from '../js/xmas-art.js';

const D = (y, m, d, h = 12) => new Date(y, m - 1, d, h);
const md = d => `${d.getDate()}.${d.getMonth() + 1}.`;
const seq = (...xs) => { let i = 0; return () => xs[i++ % xs.length]; };

test('Adventssonntage: 2026 sind es 29.11., 6., 13. und 20.12.; Heiligabend am Sonntag ist selbst der 4. Advent', () => {
  assert.deepEqual(adventSundays(2026).map(md), ['29.11.', '6.12.', '13.12.', '20.12.']);
  assert.deepEqual(adventSundays(2023).map(md), ['3.12.', '10.12.', '17.12.', '24.12.']); // 24.12.2023 war ein Sonntag
  assert.deepEqual(adventSundays(2022).map(md), ['27.11.', '4.12.', '11.12.', '18.12.']);
  for (let y = 2024; y < 2040; y++) for (const s of adventSundays(y)) assert.equal(s.getDay(), 0);
});
test('Kerzen: eine je vergangenem Adventssonntag, im Januar brennen alle vier', () => {
  assert.equal(candles(D(2026, 11, 28)), 0);
  assert.equal(candles(D(2026, 11, 29, 0)), 1);
  assert.equal(candles(D(2026, 12, 5, 23)), 1);
  assert.equal(candles(D(2026, 12, 6)), 2);
  assert.equal(candles(D(2026, 12, 19)), 3);
  assert.equal(candles(D(2026, 12, 20)), 4);
  assert.equal(candles(D(2027, 1, 3)), 4);
});

test('Event-Uhr: setClock verschiebt now() und seasonNow(), ?date gilt nur mit ?debug=1', () => {
  setClock(D(2026, 12, 24, 18));
  assert.equal(now().getDate(), 24);
  assert.equal(seasonNow().look, 'fest');
  setClock(null);
  assert.ok(Math.abs(now() - Date.now()) < 50);
  assert.equal(clockFromUrl('?date=2026-07-01T10:00'), null);
  assert.ok(Math.abs(now() - Date.now()) < 50);
  assert.equal(clockFromUrl('?debug=1&date=quatsch'), null);
  assert.ok(clockFromUrl('?debug=1&date=2026-07-01T10:00'));
  assert.equal(seasonNow().look, 'normal');
  setClock(null);
});

test('Festliche: Anteil nur im Zeitraum, vom 24. bis 29.12. doppelt', () => {
  assert.equal(festShare(season(D(2026, 11, 30))), 0);
  assert.equal(festShare(season(D(2026, 12, 10))), FEST_SHARE);
  assert.equal(festShare(season(D(2026, 12, 24))), FEST_SHARE * 2);
  assert.equal(festShare(season(D(2026, 12, 29))), FEST_SHARE * 2);
  assert.equal(festShare(season(D(2026, 12, 30))), 0);
  assert.equal(festShare(season(D(2027, 1, 2))), 0);
});
test('Fest-Spawns: ohne festive würfelt nichts dazu (gleiche Zufallsfolge), mit festive trägt der Anteil die Mütze', () => {
  const player = { lat: 51.36, lon: 7.47 }, base = { spawns: [], player, arenas: ARENAS, ruethers: RUETHERS, now: 1000 };
  const mk = () => { let s = 42; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; };
  const plain = updateSpawns({ ...base, rng: mk() }), zero = updateSpawns({ ...base, rng: mk(), festive: 0 });
  assert.deepEqual(plain, zero);
  assert.ok(plain.every(s => !('skin' in s)));
  assert.ok(updateSpawns({ ...base, rng: mk(), festive: 1 }).every(s => s.skin === 'fest'));
  assert.ok(lureWave({ ...base, rng: mk(), festive: 1 }).every(s => s.skin === 'fest' && s.lure));
  assert.ok(lureWave({ ...base, rng: mk() }).every(s => !('skin' in s)));
  let fest = 0, all = 0;
  const rng = mk();
  for (let i = 0; i < 300; i++) for (const s of updateSpawns({ ...base, now: i, rng, festive: 0.24 })) { all++; if (s.skin) fest++; }
  assert.ok(fest / all > 0.17 && fest / all < 0.31, `Anteil ${fest / all}`);
});

test('Festlicher Fang: Skin am Exemplar, eigene Dex-Zeile außerhalb der 20, überlebt das Laden', () => {
  const s = emptySaveV3();
  catchReward(s, 'viktor', 'selten', 1, 'fest');
  catchReward(s, 'micha', 'normal', 1);
  catchReward(s, 'micha', 'normal', 1, 'quatsch');
  assert.equal(s.box[0].skin, 'fest');
  assert.ok(!('skin' in s.box[1]) && !('skin' in s.box[2]));
  assert.deepEqual(festDex(s), ['viktor']);
  assert.equal(dexCount(s), 2); // viktor:selten und micha:normal, die Festlich-Zeile zählt nicht mit
  s.box[1].skin = 'hut';
  s.festive.niemand = true;
  const m = migrate(JSON.parse(JSON.stringify(s)));
  assert.equal(m.box[0].skin, 'fest');
  assert.ok(!('skin' in m.box[1]));
  assert.deepEqual(m.festive, { viktor: true });
  assert.deepEqual(migrate({ version: 3, box: [] }).festive, {});
});
test('Fusion: Skin bleibt nur aus drei Festlichen; gemischt gehen erst die ohne Skin drauf', () => {
  const mk = skins => { const s = emptySaveV3(); skins.forEach((k, i) => s.box.push({ uid: `r${i + 1}`, id: 'ramona', rarity: 'normal', level: i + 1, ...(k && { skin: 'fest' }) })); s.nextUid = 20; return s; };
  let s = mk([1, 1, 1]);
  assert.equal(fuse(s, 'ramona', 'normal').inst.skin, 'fest');
  s = mk([1, 1, 0]);
  assert.ok(!('skin' in fuse(s, 'ramona', 'normal').inst));
  s = mk([1, 1, 1, 0, 0, 0]); // Festliche haben die niedrigsten Level, trotzdem werden die drei normalen verbraucht
  let r = fuse(s, 'ramona', 'normal');
  assert.ok(r.used.every(i => !i.skin) && !r.inst.skin);
  assert.equal(s.box.filter(i => i.skin === 'fest').length, 3);
  s = mk([0, 1, 1, 1]); // nur einer ohne: dann die drei Festlichen
  r = fuse(s, 'ramona', 'normal');
  assert.ok(r.used.every(i => i.skin === 'fest'));
  assert.equal(r.inst.skin, 'fest');
});
test('Verkaufen und Füttern: Festliche gehen nie automatisch weg, einzeln verkaufen geht, die Dex-Zeile bleibt', () => {
  const s = emptySaveV3();
  catchReward(s, 'christian', 'normal', 1);
  catchReward(s, 'christian', 'normal', 1, 'fest');
  catchReward(s, 'christian', 'normal', 1, 'fest');
  s.team = [];
  assert.equal(pickFood(s, s.box[0].uid), null);
  assert.equal(sellDuplicates(s, 'christian').count, 0);
  assert.equal(s.box.length, 3);
  assert.ok(sell(s, s.box[1].uid).ok);
  assert.ok(sell(s, s.box[1].uid).ok);
  assert.deepEqual(festDex(s), ['christian']);
});

test('Leih-Exemplar: solo nimmt das stärkste eigene, sonst Level 1 normal, nie in der Box', () => {
  const s = emptySaveV3();
  assert.deepEqual(soloTeam(s, 'christian'), [{ uid: 'leih-christian', id: 'christian', rarity: 'normal', level: 1, loan: true }]);
  assert.equal(s.box.length, 0);
  s.box.push({ uid: 'r1', id: 'christian', rarity: 'normal', level: 9 }, { uid: 'r2', id: 'christian', rarity: 'episch', level: 3 }, { uid: 'r3', id: 'micha', rarity: 'legendaer', level: 20 });
  assert.equal(strongest(s, 'christian').uid, 'r2'); // 1,35 × 1,08 schlägt 1,0 × 1,32
  assert.equal(soloTeam(s, 'christian')[0].uid, 'r2');
  assert.equal(strongest(s, 'viktor'), null);
  assert.ok(loanInst('viktor').loan);
});
test('Team-Regeln: Türchen 1–2, große Missionen 1–3, Stille Nacht 2–3 ohne Viktor', () => {
  assert.deepEqual(teamRule({ kind: 'door' }), { min: 1, max: 2, exclude: [] });
  assert.deepEqual(teamRule({ kind: 'grand', id: 'heiligabend' }), { min: 1, max: 3, exclude: [] });
  assert.deepEqual(teamRule({ kind: 'grand', id: 'stillenacht' }), { min: 2, max: 3, exclude: ['viktor'] });
});

test('Türchen-Abschluss: Erfolg belohnt einmal, Wiederholung nicht, Scheitern nie; summary.cost geht ab, nie unter 0', () => {
  const s = emptySaveV3(), dec10 = season(D(2026, 12, 10));
  s.sats = 300;
  let r = finishDoor(s, 3, { result: 'fail', cost: 100 }, dec10);
  assert.deepEqual([r.ok, r.reward, r.repeat, r.cost, s.sats, doorsDone(s)], [false, null, false, 100, 200, 0]);
  r = finishDoor(s, 3, { result: 'success', cost: 5000 }, dec10); // mehr war nicht da
  assert.equal(r.cost, 200);
  assert.deepEqual([r.reward.sats, r.reward.xp, s.sats], [DOOR_SATS, DOOR_XP, DOOR_SATS]);
  r = finishDoor(s, 3, { result: 'success' }, dec10);
  assert.deepEqual([r.ok, r.reward, r.repeat, s.sats], [true, null, true, DOOR_SATS]);
  r = finishDoor(s, 11, { result: 'success' }, dec10); // Tür 11 geht erst morgen auf
  assert.deepEqual([r.reward, doorsDone(s)], [null, 1]);
  r = finishDoor(s, 6, { result: 'success', cost: 'quatsch' }, dec10);
  assert.deepEqual([r.cost, r.reward.coins, s.items.supercoin], [0, 3, 3]);
  assert.equal(finishDoor(s, 4, undefined, dec10).ok, false);
});
test('Türchen-Abschluss: die 24. Tür bringt den Festlichen Legendären in Box und Festlich-Zeile', () => {
  const s = emptySaveV3(), jan = season(D(2027, 1, 2));
  let last = null;
  for (let d = 1; d <= 24; d++) last = finishDoor(s, d, { result: 'success' }, jan, () => 0.99);
  const g = last.reward.grand;
  assert.deepEqual([g.rarity, g.skin, g.level], ['legendaer', 'fest', 1]);
  assert.ok(s.box.includes(g));
  assert.deepEqual(festDex(s), [g.id]);
  assert.equal(s.sats, 24 * DOOR_SATS);
});

test('Weihnachtsmissionen: 12.000 Sats, „halb“ = halbe Belohnung und Kieser-Zähler, cost geht ab; quest_all zählt sie nicht', () => {
  assert.ok(!('heiligabend' in QUEST_SATS) && !('stillenacht' in QUEST_SATS));
  assert.equal(Object.keys(QUEST_SATS).length, 7);
  assert.deepEqual(Object.keys(EVENT_SATS).filter(k => !k.startsWith('kr-')), ['heiligabend', 'stillenacht', 'moon', 'kieser-neujahr']); // kr-*: Termin mit Krämers (test/kraemer.test.mjs) // v19: je 10.000
  const s = emptySaveV3();
  let r = questResult(s, 'heiligabend', 'success', 3, true);
  assert.deepEqual([r.sats, r.xp, r.firstDone, s.sats], [12_000, CONST.QUEST_XP, true, 12_000]);
  assert.ok(!('cost' in r) && !('half' in r));
  r = questResult(s, 'stillenacht', 'halb', 1, false, { cost: 500 });
  assert.deepEqual([r.sats, r.half, r.cost, s.sats, s.questLog.stillenacht.kieser, s.questLog.stillenacht.done], [6000, true, 500, 17_500, 1, true]);
  r = questResult(s, 'stillenacht', 'halb', 1, false, { kieser: 1 }); // die Engine zählt selbst mit: nicht doppelt
  assert.equal(s.questLog.stillenacht.kieser, 2);
  r = questResult(s, 'stillenacht', 'fail', 0, false, { cost: 99_999 });
  assert.deepEqual([r.sats, r.cost, s.sats], [0, 23_500, 0]);
  assert.equal(questResult(s, 'komm-her', 'success'), null); // Türchen laufen über finishDoor
});

test('Glühwein: der dritte in einer Stunde lässt die Karte schwanken, danach zählt es neu', () => {
  const h = 3_600_000;
  let g = gluehwein([], 0);
  assert.deepEqual(g, { times: [0], sway: false });
  g = gluehwein(g.times, 1000);
  assert.equal(g.sway, false);
  g = gluehwein(g.times, 2000);
  assert.deepEqual(g, { times: [], sway: true });
  g = gluehwein([0, 1000], h + 500); // der erste ist über eine Stunde her
  assert.deepEqual(g, { times: [1000, h + 500], sway: false });
});

test('Shop im Event: Plätzchenduft und Schoko-Goldtaler, sonst die alten Namen', () => {
  assert.equal(itemName('lockmodul', true), 'Plätzchenduft');
  assert.equal(itemName('supercoin', true), 'Schoko-Goldtaler');
  assert.equal(itemName('lockmodul', false), 'Lockmodul');
  assert.equal(itemName('supercoin', false), 'Super-Münze');
  assert.equal(itemName('haunebu', true), 'Haunebu-Reichsflugscheibe');
  assert.equal(itemX('supercoin', false), null);
});

test('Weihnachtssprüche: je Rüther und Boss fünf, nur im Event beigemischt, Hitlers Spruch wörtlich und sicher in der Wutphase', () => {
  const bosses = ['satoshi', 'schanze', 'ps3', 'heizung', 'tachionen', 'hitler', 'moshe'];
  for (const id of [...RUETHERS.map(r => r.id), ...bosses]) {
    const n = Object.entries(XLINES[id]).filter(([k]) => k !== 'rage').reduce((s, [, l]) => s + l.length, 0);
    assert.equal(n, 5, id);
  }
  const all = JSON.stringify(XLINES);
  assert.ok(!/nugget/i.test(all));
  assert.ok(XLINES.hitler.fight.includes('Wollt ihr die TOTALE Weihnachten?'));
  setFestiveLines(false);
  for (let i = 0; i < 40; i++) assert.ok(LINES.christian.appear.includes(pickLine('christian', 'appear', seq(i / 40))));
  assert.equal(pickLine('hitler', 'rage'), '');
  setFestiveLines(true);
  assert.equal(pickLine('christian', 'appear', () => 0.99), XLINES.christian.appear.at(-1));
  assert.equal(pickLine('hitler', 'rage'), 'Wollt ihr die TOTALE Weihnachten?');
  assert.equal(pickLine('moshe', 'rage'), LINES.moshe.rage[0]); // ohne eigenen Weihnachtsspruch bleibt der alte
  setFestiveLines(false);
});

test('Schnee: Flocken gedeckelt, schwache Geräte die Hälfte; die Flocken bleiben im Bild', () => {
  assert.equal(flakeCount(360, 640), 42);
  assert.equal(flakeCount(1920, 1080), SNOW_MAX);
  assert.equal(flakeCount(1920, 1080, true), SNOW_MAX / 2);
  const snow = createSnow({ clientWidth: 300, clientHeight: 500 }, { rng: seq(0.1, 0.7, 0.4, 0.9, 0.2) });
  snow.resize();
  assert.equal(snow.flakes.length, flakeCount(300, 500));
  assert.deepEqual([...new Set(snow.flakes.map(f => f.l))].sort(), [0, 1, 2]); // drei Tiefenebenen
  for (let i = 0; i < 2000; i++) snow.step(0.05);
  assert.ok(snow.flakes.every(f => f.x >= -8 && f.x <= 308 && f.y >= -8 && f.y <= 508));
});

test('Melodien: Stille Nacht und O Tannenbaum als Notenfolgen in ganzen Takten', () => {
  const units = m => m.reduce((s, [, n]) => s + n, 0);
  assert.equal(units(MELODIES.stillenacht) % 6, 0);          // 6/8, Einheit Achtel
  assert.equal((units(MELODIES.tannenbaum) - 4) % 12, 0);    // 3/4 mit Auftakt, Einheit Sechzehntel
  assert.deepEqual(MELODIES.stillenacht.slice(0, 4).map(n => n[0]), ['G4', 'A4', 'G4', 'E4']);
});

test('Grafik-Bausteine: Reihen werden Rechtecke, der Baum hat 24 Plätze, jede Tür ihren eigenen', () => {
  assert.equal((pxSvg(['OO.', '.RR']).match(/<rect/g) || []).length, 2);
  assert.equal(new Set(Array.from({ length: 24 }, (_, i) => ballSlot(i + 1))).size, 24);
  const html = treeHtml({ 1: true, 7: true });
  assert.equal((html.match(/x-ball/g) || []).length, 24);
  assert.equal((html.match(/x-ball c\d on/g) || []).length, 2);
  assert.ok(!html.includes(' star') && treeHtml(Object.fromEntries(Array.from({ length: 24 }, (_, i) => [i + 1, true]))).includes('x-tree star'));
  assert.ok(treeHtml({}, { lights: true }).includes(' lit'));
  assert.equal((kranzHtml(3).match(/x-kerze lit/g) || []).length, 3);
});
