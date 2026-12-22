// Uptober und Halloween, Agent B: eigene Tests gegen den echten Kern (Rahmen, Kampf-Engine, Spawns, Spielstand, Online-Merge).
// Uptober-Stempel mit dem echten Kurs, Rückkehr des Tachionenbitcoin, Schanzenfest am 28.10., Spukfestung mit dem Wallet-Gespenst,
// Geisterjagd, Kostüme, Deko, Feuerwerk, Erfolge, sync-Felder. Dazu der Notausgang-Block in js/spawn.js (Spawn-Regel „überall“).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import welt, { TACHIONEN } from '../../js/jahr/m10-uptober/welt.js';
import { clean, geisterUm, tagStand, karteHtml, jagdHtml, screen, stempelZahl, GEISTER, FALLE, FALLEN_AM_TAG, TAKT, UPTOBER } from '../../js/jahr/m10-uptober/b/system.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { CONST, ARENAS, ARENA_BY_ID, BOSSES, RUETHERS, RUETHER_BY_ID, pickLine, levelLabel, bossArt } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward, skinDex } from '../../js/progress.js';
import { makeFighter, makeBoss, createBattle, tick, dealtK } from '../../js/battle.js';
import { updateSpawns, lureWave } from '../../js/spawn.js';
import { skinCls } from '../../js/xmas.js';
import { kursTag } from '../../js/kurs.js';
import { distance } from '../../js/geo.js';
import { emptyState, merge, clean as cleanMsg, validate, newKeyJwk, signerFromJwk, makeMessage, toAppState } from '../../js/online-merge.js';

const M = J.monat('m10-uptober'), ID = 'm10-uptober';
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const F = (id, level = 1, rarity = 'normal') => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity, level });
const HAGEN = { lat: ARENA_BY_ID.huettenberg.lat, lon: ARENA_BY_ID.huettenberg.lon }, FERN = { lat: 48.137, lon: 11.575 }; // München: weit weg von jeder Arena
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
// Umgebung wie die App sie setzt (js/jahr/ui.js), ohne DOM. raw = roher Kursstand aus state.json
function env(save, raw = null, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async () => null, sfx: n => log.push(`sfx:${n}`), haptic: () => {}, xp: n => log.push(`xp:${n}`),
    open: id => log.push(`open:${id}`), back: () => {}, busy: () => false, online: null, pos: () => HAGEN, kurs: () => raw, charter: id => { log.push(`charter:${id}`); return true; },
    fx: { regen: n => log.push(`regen:${n}`), feuerwerk: o => log.push(`fw:${o.farben}:${o.n}`) }, ...extra });
  return log;
}
const online = log => ({ live: true, players: () => [{ id: 'a', nickname: 'Sebi', me: true, t: Date.now() }, { id: 'b', nickname: 'Adolf', t: Date.now() }], postEvent: (k, t) => log.push(`feed:${t}`), ext: () => null, sendExt: async () => ({}) });
// Kursstand zur gestellten Uhr: tage = { 'JJJJ-MM-TT': Schlusskurs }, der letzte Eintrag ist „heute“
const kurs = (now, tage) => ({ v: 1, t: new Date(now).getTime(), eur: Object.values(tage).at(-1), days: { '2027-01-01': 80_000, ...tage }, ath: 500_000, athTag: '' });
const okt = (von, werte) => Object.fromEntries(werte.map((v, i) => [`2027-10-${String(von + i).padStart(2, '0')}`, v]));
const api = () => J.apiFor(M);
const sys = save => save.jahr[ID].sys;
const meine = list => list.filter(x => ['festtag', 'rakete', 'halloween', 'geist'].includes(x.id));
// An den Monatsgrenzen liefern die Nachbarn (30.9. September, 1.11. November): dort zählt nur der eigene Anteil.
// meins = Einträge dieses Monats (Deko trägt jahr, Einstiege und Charter-Ziele tragen monat); meinStop = der Stop, wenn er einer der beiden des Oktobers ist
const meins = list => list.filter(x => (x.jahr ?? x.monat) === ID);
const meinStop = () => { const s = EXT.stop(); return ['Süßigkeiten-Station', 'Schanzenfest-Stand'].includes(s?.name) ? s : null; };

test('Zeitfenster: vor dem 1.10. ist nichts da; Uptober 1.–24.10., Halloween erst ab 25.10., Schanzenfest nur am 28.10., danach bleibt nur die Arena', () => {
  const save = fresh(); env(save);
  at('2027-09-30T23:59');
  assert.deepEqual([J.arenasNow().some(a => a.jahr === ID), EXT.achievements().some(a => a.id.startsWith('m10-')), meine(J.spawnRules().skins).length, meins(J.sections()).length, meins(J.charterZiele()).length, J.look().ids.includes(ID), meine(EXT.dexRows(save)).length, meinStop(), meins(J.deco(HAGEN)).length, J.feuerwerk()],
    [false, false, 0, 0, 0, false, 0, null, 0, null]);
  J.tick(); J.emit('arenaWin', { arena: 'neuschwabenland', level: 1 });
  assert.equal(save.jahr?.[ID], undefined, 'vor dem Start läuft nichts, der eigene Teil im Spielstand bleibt unberührt');

  at('2027-10-01T00:00');
  assert.deepEqual([J.look().ids.includes(ID), J.look().looks], [true, ['uptober']]);
  assert.deepEqual(J.zeit(M).teil, { uptober: true, halloween: false });
  assert.deepEqual(J.sections().map(s => s.id), ['uptober', 'tachionen'], 'von der Geisterjagd ist nichts zu sehen');
  assert.deepEqual(J.arenasNow().filter(a => a.jahr === ID), [], 'die Spukfestung kommt erst am 25.10.');
  assert.deepEqual(meine(EXT.dexRows(save)).map(r => r.id), ['rakete'], 'keine Dex-Zeile für Kostüme oder Geister');
  assert.deepEqual([meine(J.spawnRules().skins), EXT.stop(), J.deco(HAGEN), J.feuerwerk()], [[], null, [], null]);
  assert.deepEqual(J.charterZiele().map(z => [z.id, z.arena, z.lat]), [['m10-neuschwabenland', 'neuschwabenland', -72]]);
  assert.ok(J.look().news.some(n => n.includes('Uptober')) && !J.look().news.some(n => /Spuk|Geist|Schanzenfest/.test(n)));
  assert.equal(/Geist|Halloween|Spuk/.test(karteHtml(api())), false);
  assert.deepEqual(welt.banner(J.zeit(M)), { title: 'Uptober', face: 'christian' });

  at('2027-10-24T23:59'); assert.deepEqual(J.zeit(M).teil, { uptober: true, halloween: false }, 'der 24.10. gehört noch zum Uptober');
  at('2027-10-25T00:00');
  assert.deepEqual([J.zeit(M).teil, J.look().looks], [{ uptober: false, halloween: true }, ['halloween']]);
  assert.deepEqual(J.arenasNow().filter(a => a.jahr === ID).map(a => a.id), ['m10-spukfestung']);
  assert.deepEqual(J.sections().map(s => s.id), ['geister', 'uptober'], 'die Rückkehr des Tachionenbitcoin ist vorbei');
  assert.deepEqual(meine(J.spawnRules().skins), [{ id: 'halloween', share: 0.3 }]);
  assert.deepEqual(meine(EXT.dexRows(save)).map(r => r.id), ['halloween', 'geist']);
  assert.equal(EXT.stop().name, 'Süßigkeiten-Station');
  assert.deepEqual(J.charterZiele().map(z => z.id), ['m10-spukfestung']);
  assert.deepEqual(J.deco(HAGEN).map(d => !!d.tap), [true, true, false, false, false], 'zwei Geister, drei Fledermäuse');
  assert.equal(welt.banner(J.zeit(M)).title, 'Halloween');

  at('2027-10-27T23:59'); assert.deepEqual([J.zeit(M).tag.schanzenfest, EXT.stop().name, J.spawnRules().weights], [false, 'Süßigkeiten-Station', null]);
  at('2027-10-28T12:00');
  assert.deepEqual(J.look().looks, ['halloween schanzenfest']);
  assert.deepEqual({ name: EXT.stop().name, mult: EXT.stop().mult }, { name: 'Schanzenfest-Stand', mult: 2 });
  assert.deepEqual(J.spawnRules().weights, { hildegard: 4, ueberall: ['hildegard'] });
  assert.deepEqual(meine(J.spawnRules().skins), [{ id: 'festtag', share: 1, only: ['hildegard'] }, { id: 'halloween', share: 0.3 }], 'Festtag steht vor dem Kostüm');
  assert.deepEqual(J.charterZiele().map(z => [z.id, z.arena, z.lat]), [['m10-spukfestung', 'm10-spukfestung', -71.95], ['m10-hagen', 'huettenberg', HAGEN.lat]]);
  assert.deepEqual(welt.banner(J.zeit(M)), { title: 'Schanzenfest', line: 'Heute in Hagen: Arena dreifach, Stände doppelt, Haunebu gratis.', face: 'hildegard' });
  assert.ok(J.look().news.every(n => n.includes('Schanzenfest')));
  at('2027-10-29T00:00'); assert.deepEqual([J.zeit(M).tag.schanzenfest, EXT.stop().name, J.spawnRules().weights, J.charterZiele().map(z => z.id)], [false, 'Süßigkeiten-Station', null, ['m10-spukfestung']]);

  at('2027-10-30T23:00'); assert.equal(J.feuerwerk(), null);
  at('2027-10-31T12:00'); assert.deepEqual(J.feuerwerk(), { farben: [4, 6] }, 'Dauerfeuerwerk in Grün und Lila nur am 31.10.');

  at('2027-11-01T00:00');
  assert.deepEqual([J.zeit(M).aktiv, meinStop(), meins(J.deco(HAGEN)), meine(J.spawnRules().skins), J.charterZiele().filter(z => z.monat === ID), J.feuerwerk(), J.sections().filter(s => s.monat === ID)], [false, null, [], [], [], null, []]);
  assert.deepEqual(J.arenasNow().filter(a => a.jahr === ID).map(a => a.id), ['m10-spukfestung'], 'die Spukfestung bleibt');
  assert.deepEqual(J.arenenMitOrt().filter(a => a.jahr === ID).map(a => a.id), ['m10-spukfestung'], 'und ist danach ein Ziel der normalen Haunebu');
  assert.equal(meine(EXT.dexRows(save)).length, 0, 'Dex-Zeilen ohne Eintrag verschwinden');
  assert.ok(EXT.achievements().some(a => a.id === 'm10-backup'), 'Erfolge bleiben sichtbar');
  setClock(null);
});

test('Uptober-Stempel: jeder abgeschlossene Tag vom 1. bis 24.10. mit steigendem echten Kurs; heute zählt erst nach Tagesschluss; nichts doppelt', () => {
  const save = fresh();
  // 30.9.: 100, 1.10.: rauf, 2.10.: runter, 3.10.: rauf, 4.10.: fehlt (Ticker aus), 5.10.: rauf (gegen den 3.), 6.10. = heute, bisher rauf
  const tage = { '2027-09-30': 100_000, ...okt(1, [101_000, 100_500, 105_000]), ...okt(5, [106_000, 110_000]) };
  at('2027-10-06T12:00');
  let log = env(save, kurs('2027-10-06T12:00', tage));
  assert.equal(kursTag(new Date('2027-10-06T12:00')), '2027-10-06');
  J.tick();
  assert.deepEqual(sys(save).stempel, { '2027-10-01': true, '2027-10-03': true, '2027-10-05': true });
  assert.deepEqual([sys(save).bis, sys(save).rakete], ['2027-10-06', false]);
  assert.deepEqual(log, ['sfx:coin', 'toast:Uptober-Stempel: 3 von 10', 'save']);
  J.tick(); J.tick();
  assert.equal(log.length, 3, 'derselbe Kurstag wird nicht noch einmal gestempelt, gespeichert oder gemeldet');
  const s = sys(save), k = api().kurs();
  assert.deepEqual(['01', '02', '04', '06', '07'].map(d => tagStand(s, k, `2027-10-${d}`, k.tag)), ['up', 'down', 'leer', 'heute', 'offen']);
  const html = karteHtml(api());
  assert.deepEqual([html.match(/m10b-tag /g).length, html.match(/s-up/g).length, html.match(/s-down/g).length, html.match(/s-heute/g).length, html.match(/s-offen/g).length], [24, 3, 1, 1, 18]);
  assert.match(html, /3 von 10 Stempeln/); assert.match(html, /Heute bisher \+3,8 %/); assert.match(html, /sprites\/christian\.png/);
  // nächster Tag: der 6. hat grün geschlossen
  at('2027-10-07T09:00');
  log = env(save, kurs('2027-10-07T09:00', { ...tage, '2027-10-07': 109_000 }));
  J.tick();
  assert.deepEqual([stempelZahl(sys(save)), sys(save).stempel['2027-10-06'], sys(save).bis], [4, true, '2027-10-07']);
  // ohne Kurs (offline, Ticker ausgefallen): nichts passiert, der Stand bleibt
  at('2027-10-08T09:00');
  log = env(save, null);
  J.tick();
  assert.deepEqual([log, stempelZahl(sys(save)), sys(save).bis], [[], 4, '2027-10-07']);
  assert.match(karteHtml(api()), /kein Kurs an/);
  // ein veralteter Stand (älter als 36 Stunden) zählt wie kein Kurs
  at('2027-10-10T09:00'); env(save, kurs('2027-10-07T09:00', tage)); J.tick();
  assert.equal(sys(save).bis, '2027-10-07');
  setClock(null);
});

test('Uptober: 10 Stempel geben einmal den legendären Christian mit Raketen-Overlay, mit Feed-Meldung; verpasste Tage und der Rest nach dem 24.10. werden nachgetragen', () => {
  const save = fresh(), steigend = okt(1, Array.from({ length: 12 }, (_, i) => 100_000 + i * 500));
  at('2027-10-10T12:00');
  let log = env(save, kurs('2027-10-10T12:00', { '2027-09-30': 99_000, ...okt(1, Object.values(steigend).slice(0, 10)) }));
  log.push = log.push.bind(log); J.setEnv({ online: online(log) });
  J.tick();
  assert.deepEqual([stempelZahl(sys(save)), sys(save).rakete, save.box.length], [9, false, 5], 'neun abgeschlossene grüne Tage: noch keine Rakete');
  at('2027-10-11T12:00');
  log = env(save, kurs('2027-10-11T12:00', { '2027-09-30': 99_000, ...okt(1, Object.values(steigend).slice(0, 11)) }));
  J.setEnv({ online: online(log) });
  J.tick();
  const inst = save.box.at(-1);
  assert.deepEqual({ id: inst.id, rarity: inst.rarity, skin: inst.skin }, { id: 'christian', rarity: 'legendaer', skin: 'rakete' });
  assert.deepEqual([stempelZahl(sys(save)), sys(save).rakete, save.box.length, skinDex(save, 'rakete'), skinCls(inst)], [10, true, 6, ['christian'], ' x-skin x-rakete x-rakete-christian']);
  assert.ok(log.includes('regen:21') && log.includes('sfx:levelup') && log.some(x => x.startsWith('toast:Uptober geschafft')));
  assert.deepEqual(log.filter(x => x.startsWith('feed:')), ['feed:hat 10 Uptober-Stempel und den legendären Raketen-Christian!']);
  assert.match(karteHtml(api()), /Abgeholt: Christian \(Legendär\) mit Rakete/); assert.match(karteHtml(api()), /x-rakete-christian/);
  at('2027-10-12T12:00'); env(save, kurs('2027-10-12T12:00', { '2027-09-30': 99_000, ...steigend })); J.tick();
  assert.deepEqual([stempelZahl(sys(save)), save.box.length], [11, 6], 'die Belohnung gibt es nur einmal');
  assert.deepEqual(J.checkAchievements(save, 1).map(a => a.id).filter(i => i === 'm10-uptober'), ['m10-uptober']);

  // Wer erst im November öffnet, bekommt alle Stempel nachgetragen; Tage ab dem 25.10. zählen nie
  const spaet = fresh(), ganz = { '2027-09-30': 90_000, ...okt(1, Array.from({ length: 31 }, (_, i) => 100_000 + (i % 2 ? -1 : 1) * 400 + i * 100)), '2027-11-01': 120_000, '2027-11-02': 121_000 };
  at('2027-11-02T12:00'); env(spaet, kurs('2027-11-02T12:00', ganz)); J.tick();
  const st = Object.keys(sys(spaet).stempel);
  assert.ok(st.every(d => d >= UPTOBER.from && d <= UPTOBER.to), 'nur Tage vom 1. bis 24.10.');
  assert.deepEqual([st.length, sys(spaet).rakete, spaet.box.at(-1).skin], [12, true, 'rakete'], 'der 1.10. und jeder zweite Tag bis zum 23.');
  assert.match(karteHtml(api()), /Der Uptober ist vorbei/);
  setClock(null);
});

test('Spielstand: system.clean hält kaputte und bearbeitete Stände aus, der Stand übersteht Speichern und Laden', () => {
  assert.deepEqual(clean(null), { stempel: {}, bis: '', rakete: false, geister: { christian: 0, hildegard: 0, micha: 0, viktor: 0, ramona: 0 }, weg: [], meister: false, fallen: { tag: '', n: 0 }, tachionen: false, fest: false });
  const roh = { stempel: { '2027-10-04': true, '2027-10-25': true, '2027-10-03': 'ja', '2027-09-30': true, böse: true, '2027-10-01': true }, bis: 5, rakete: 'ja', geister: { christian: 2.9, micha: -3, viktor: NaN, fremd: 9, hildegard: 1e9 },
    weg: ['12:0', 'x', 7, '99999999999:1', '5:7', '8:1'], meister: 1, fallen: { tag: 'gestern', n: 99 }, tachionen: true, fest: null, extra: { a: 1 } };
  assert.deepEqual(clean(roh), { stempel: { '2027-10-01': true, '2027-10-04': true }, bis: '', rakete: false, geister: { christian: 2, hildegard: 999, micha: 0, viktor: 0, ramona: 0 }, weg: ['12:0', '8:1'], meister: false, fallen: { tag: '', n: FALLEN_AM_TAG }, tachionen: true, fest: false });
  for (const x of ['x', 7, [], [1, 2], { stempel: [] }, { geister: 'alle', weg: {}, fallen: [] }, { stempel: null, fallen: null }]) assert.deepEqual(clean(clean(x)), clean(x));
  assert.equal(clean({ weg: Array.from({ length: 50 }, (_, i) => `${i}:0`) }).weg.length, 12);
  // durch den echten Spielstand: speichern, bearbeiten, laden
  const save = fresh(); env(save);
  at('2027-10-26T12:00');
  api().state.geister.micha = 2; api().state.stempel['2027-10-02'] = true; api().inv.add(FALLE, 3);
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual([back.jahr[ID].sys.geister.micha, back.jahr[ID].sys.stempel, back.jahr[ID].inv[FALLE]], [2, { '2027-10-02': true }, 3]);
  const kaputt = JSON.parse(JSON.stringify(save)); kaputt.jahr[ID].sys = 'kaputt'; kaputt.jahr[ID].inv = { [FALLE]: -5 };
  assert.deepEqual([migrate(kaputt).jahr[ID].sys, migrate(kaputt).jahr[ID].inv[FALLE]], [clean(null), 0]);
  for (const bad of [null, 5, [], { stempel: 'x', geister: [] }]) { const k2 = JSON.parse(JSON.stringify(save)); k2.jahr[ID].sys = bad; assert.doesNotThrow(() => migrate(k2)); }
  setClock(null);
});

test('Rückkehr des Tachionenbitcoin: nur im Uptober mehr HP und doppelte Belohnung, kommt zum Kurs-Faktor dazu; Sieg zählt für den Erfolg', () => {
  const save = fresh(), nsl = ARENA_BY_ID.neuschwabenland;
  at('2027-10-10T12:00'); env(save);
  assert.deepEqual(TACHIONEN, { hp: 1.3, reward: 2 });
  let m = J.battleMods(save, nsl, ['christian']);
  assert.deepEqual([m.hp, m.reward], [1.3, 2]);
  assert.equal(J.modBoss(makeBoss(J.bossDef('tachionen'), 1), m).maxBtc, Math.round(BOSSES.tachionen.btc * 1.3));
  assert.deepEqual([J.battleMods(save, ARENA_BY_ID.pcsale, []).hp, J.battleMods(save, ARENA_BY_ID.pcsale, []).reward], [1, 1], 'andere Arenen bleiben');
  // mit Kurs: +25 % seit dem 1.1. macht aus 1,3 genau 1,625
  env(save, kurs('2027-10-10T12:00', { '2027-10-09': 99_000, '2027-10-10': 100_000 }));
  assert.equal(Math.round(J.battleMods(save, nsl, []).hp * 1000), 1625);
  const said = new Set(); J.look(); for (let i = 0; i < 300; i++) said.add(pickLine('tachionen', 'appear'));
  assert.ok(said.has('Ich bin zurück. Ich war nur schon früher da.') && said.has('Ich war schon da, bevor du kamst.'), 'eigene Sprüche mischen sich unter die alten');
  // Sieg im Uptober
  env(save);
  assert.equal(J.checkAchievements(save, 1).some(a => a.id === 'm10-lichtschnell'), false);
  J.emit('arenaWin', { arena: 'pcsale', level: 1 }); assert.equal(sys(save).tachionen, false);
  J.emit('arenaWin', { arena: 'neuschwabenland', level: 1 }); assert.equal(sys(save).tachionen, true);
  assert.equal(J.sections().find(s => s.id === 'tachionen').done, true);
  assert.ok(J.checkAchievements(save, 1).some(a => a.id === 'm10-lichtschnell'));
  // ab dem 25.10. wieder wie immer, und ein Sieg dann zählt nicht
  const spaet = fresh(); at('2027-10-25T12:00'); env(spaet);
  m = J.battleMods(spaet, nsl, []); assert.deepEqual([m.hp, m.reward], [1, 1]);
  J.emit('arenaWin', { arena: 'neuschwabenland', level: 1 }); assert.equal(sys(spaet).tachionen, false);
  const mix = new Set(); J.look(); for (let i = 0; i < 200; i++) mix.add(pickLine('tachionen', 'appear'));
  assert.equal(mix.has('Uptober war bei mir im September.'), false);
  setClock(null);
});

// Spieler für ganze Kämpfe: tippt, weicht mit Wahrscheinlichkeit p aus, zündet jede Spezial-Attacke, sobald die Energie reicht
function kampf(team, boss, level, { p = 0.6, seed = 1, mods = { hp: 1, reward: 1, power: 1 }, sats = 5000 } = {}) {
  const r = rng(seed), s = createBattle({ team, enemy: J.modBoss(makeBoss(J.bossDef(boss), level), mods), rng: rng(seed + 7), sats }), seen = new Set(), ev = [];
  let last = null, will = false;
  for (let i = 0; i < 8000 && !s.over; i++) {
    const w = s.enemy.warning, me = s.team[s.active];
    if (w && w !== last) { last = w; will = r() < p; }
    const sp = me.attacks.findIndex(a => me.energy >= a.cost && !(a.once && me.used[a.name]));
    for (const e of tick(s, 50, { taps: 1, dodge: !!(w && will && !w.dodged && s.time >= w.at - 250), special: sp >= 0 ? sp : null })) { seen.add(e.type); ev.push(e); }
  }
  return { s, seen, ev };
}
const stark = () => [F('micha', 20, 'episch'), F('christian', 20, 'episch'), F('viktor', 20, 'episch')];
const schwach = () => [F('christian'), F('hildegard'), F('ramona')];

test('Tachionenbitcoin im Uptober bleibt schlagbar: Level 5 mit dem höchsten Kurs-Faktor (zusammen × 1,95) bis zum Sieg, ein schwaches Team verliert', () => {
  at('2027-10-10T12:00');
  const sieg = kampf(stark(), 'tachionen', 5, { mods: { hp: TACHIONEN.hp * 1.5, reward: 2, power: 1 } });
  assert.deepEqual([sieg.s.over, sieg.s.won], [true, true]);
  assert.equal(kampf(schwach(), 'tachionen', 1, { mods: { hp: TACHIONEN.hp, reward: 2, power: 1 } }).s.won, false);
  setClock(null);
});

test('Schanzenfest am 28.10.: Arena Hüttenbergstraße zahlt dreifach, Sieg zählt für den Erfolg, Feed-Meldung einmal, Gratis-Flug nach Hagen', () => {
  const save = fresh(), hb = ARENA_BY_ID.huettenberg;
  at('2027-10-27T12:00'); let log = env(save);
  assert.equal(J.battleMods(save, hb, []).reward, 1);
  J.emit('arenaWin', { arena: 'huettenberg', level: 1 }); assert.equal(sys(save).fest, false);
  at('2027-10-28T08:00');
  assert.equal(J.battleMods(save, hb, []).reward, 3);
  assert.equal(J.battleMods(save, ARENA_BY_ID.pcsale, []).reward, 1, 'nur die Hüttenbergstraße');
  // ohne Online-Welt keine Meldung, und der Merker für den Tag bleibt frei
  J.tick(); assert.equal(log.some(x => x.startsWith('feed:')), false);
  log = env(save); J.setEnv({ online: online(log) });
  J.tick(); J.tick(); J.tick();
  assert.deepEqual(log.filter(x => x.startsWith('feed:')), ['feed:ruft das Schanzenfest aus: Hüttenbergstraße dreifach, Stände doppelt, Haunebu nach Hagen gratis!'], 'genau einmal');
  assert.equal(api().charter('m10-hagen'), true); assert.ok(log.includes('charter:m10-hagen'));
  J.emit('arenaWin', { arena: 'huettenberg', level: 2 });
  assert.equal(sys(save).fest, true);
  assert.ok(J.checkAchievements(save, 1).some(a => a.id === 'm10-schanzenfest'));
  const said = new Set(); J.look(); for (let i = 0; i < 300; i++) said.add(pickLine('hildegard', 'appear'));
  assert.ok(said.has('Schanzenfest! Alle auf die Hüttenbergstraße!'));
  at('2027-10-29T08:00'); assert.equal(J.battleMods(save, hb, []).reward, 1);
  // wer nicht der Sprecher der Online-Welt ist, sendet nicht
  const zwei = fresh(); at('2027-10-28T09:00'); const l2 = env(zwei);
  J.setEnv({ online: { ...online(l2), players: () => [{ id: 'a', nickname: 'Adolf', t: Date.now() }, { id: 'b', nickname: 'Sebi', me: true, t: Date.now() }] } });
  J.tick(); assert.equal(l2.some(x => x.startsWith('feed:')), false);
  setClock(null);
});

test('Schanzenfest: Hildegard taucht überall auf und häufiger, immer mit Festtags-Overlay und eigener Dex-Zeile; Notausgang js/spawn.js ändert sonst nichts', () => {
  const save = fresh(); env(save);
  const lauf = (player, sr) => { const out = []; for (let k = 1; k <= 60; k++) out.push(...updateSpawns({ spawns: [], player, arenas: ARENAS, ruethers: RUETHERS, now: 1, rng: rng(k), festive: 0, skins: sr.skins, weights: sr.weights })); return out; };
  const anteil = (list, f) => list.filter(f).length / list.length;
  at('2027-10-27T12:00');
  const vortag = lauf(FERN, J.spawnRules());
  assert.equal(anteil(vortag, s => s.ruetherId === 'hildegard'), 0, 'sonst gibt es Hildegard nur um die Hüttenbergstraße');
  at('2027-10-28T12:00');
  const fest = lauf(FERN, J.spawnRules()), hild = fest.filter(s => s.ruetherId === 'hildegard');
  assert.ok(anteil(fest, s => s.ruetherId === 'hildegard') > 0.5, `Hildegard überall und häufiger: ${anteil(fest, s => s.ruetherId === 'hildegard')}`);
  assert.ok(hild.length > 50 && hild.every(s => s.skin === 'festtag'), 'jede Hildegard trägt Festtag');
  assert.ok(fest.filter(s => s.ruetherId !== 'hildegard').every(s => s.skin !== 'festtag'), 'sonst niemand');
  assert.ok(fest.some(s => s.ruetherId === 'christian') && fest.some(s => s.ruetherId === 'viktor'), 'die anderen gibt es weiter');
  assert.ok(lureWave({ player: FERN, ruethers: RUETHERS, arenas: ARENAS, now: 1, rng: rng(5), skins: J.spawnRules().skins, weights: J.spawnRules().weights }).some(s => s.ruetherId === 'hildegard'), 'auch in der Lockmodul-Welle');
  assert.ok(anteil(lauf(HAGEN, J.spawnRules()), s => s.ruetherId === 'hildegard') > 0.5, 'in Hagen auch');
  // fangen: Overlay-Klasse über dem echten Gesicht, Dex-Zeile nur mit Hildegard, bleibt nach dem Tag
  catchReward(save, 'hildegard', 'selten', 3, 'festtag');
  assert.equal(skinCls(save.box.at(-1)), ' x-skin x-festtag x-festtag-hildegard');
  assert.deepEqual(meine(EXT.dexRows(save)).find(r => r.id === 'festtag'), { id: 'festtag', name: 'Festtag', only: ['hildegard'], has: ['hildegard'] });
  at('2027-10-29T12:00');
  assert.ok(meine(EXT.dexRows(save)).some(r => r.id === 'festtag'), 'die Zeile bleibt, sobald eine gefangen ist');
  assert.equal(meine(EXT.dexRows(fresh())).some(r => r.id === 'festtag'), false, 'ohne Fang ist sie am nächsten Tag wieder weg');
  assert.equal(anteil(lauf(FERN, J.spawnRules()), s => s.ruetherId === 'hildegard'), 0, 'und Hildegard ist wieder nur in Hagen');
  // Notausgang-Block: ohne weights.ueberall ist alles wie vorher, auch mit Gewicht für einen ortsgebundenen Rüther
  const args = () => ({ spawns: [], player: FERN, arenas: ARENAS, ruethers: RUETHERS, now: 1, rng: rng(4), festive: 0 });
  assert.deepEqual(updateSpawns({ ...args(), weights: null }), updateSpawns(args()));
  assert.equal(updateSpawns({ ...args(), weights: { hildegard: 9 } }).some(s => s.ruetherId === 'hildegard'), false, 'ein Gewicht allein holt niemanden aus seiner Zone');
  assert.deepEqual(updateSpawns({ ...args(), weights: { ueberall: [] } }), updateSpawns(args()));
  assert.deepEqual(updateSpawns({ ...args(), weights: { ueberall: 'hildegard' } }), updateSpawns(args()), 'kaputtes Feld zählt nicht');
  assert.ok(lauf(FERN, { skins: [], weights: { ueberall: ['micha'] } }).some(s => s.ruetherId === 'micha'), 'allgemein: gilt für jeden ortsgebundenen Rüther');
  assert.ok(lauf(HAGEN, { skins: [], weights: null }).some(s => s.ruetherId === 'hildegard'), 'in ihrer Zone taucht sie auf wie immer');
  setClock(null);
});

// ---------- Arena „Spukfestung Neuschwabenland“, Boss „Das Wallet-Gespenst“ ----------
const G = (team, { level = 1, sats = 5000, seed = 3 } = {}) => createBattle({ team, enemy: makeBoss(J.bossDef('m10-gespenst'), level), rng: rng(seed), sats });
// die nächste Lade-Attacke auf name stellen und gleich fällig machen, die schnelle Attacke solange aussetzen
function lade(s, name) { const e = s.enemy; e.chargedIndex = e.charged.findIndex(c => c.name === name); assert.ok(e.chargedIndex >= 0, name); e.nextChargedAt = s.time + 100; e.nextFastAt = s.time + 99_999; }
const bis = (s, type, input = () => ({}), max = 20_000) => { for (let t = 0; t < max && !s.over; t += 50) { const e = tick(s, 50, input(s)).find(x => x.type === type); if (e) return e; } return null; };
const ausweichen = s => ({ dodge: !!s.enemy.warning && !s.enemy.warning.dodged });

test('Spukfestung: Arena ab 25.10. und dauerhaft, per Charter erreichbar, fünf Level-Namen, Kulisse, Sprüche, genommene Sats kommen bei Sieg zurück', () => {
  const a = ARENA_BY_ID['m10-spukfestung'];
  assert.deepEqual({ boss: a.boss, extra: a.extra, bleibt: a.bleibt, charter: a.charter, from: a.from, refund: a.refund, jahr: a.jahr }, { boss: 'm10-gespenst', extra: true, bleibt: true, charter: true, from: '2027-10-25', refund: 0, jahr: ID });
  assert.equal(ARENAS.includes(a), false, 'zählt nicht für „alle Arenen“');
  assert.deepEqual([1, 2, 3, 4, 5].map(l => levelLabel(a, l)), ['Lv. 1 · Passwort vergessen', 'Lv. 2 · PIN dreimal falsch', 'Lv. 3 · Seed-Phrase verlegt', 'Lv. 4 · Festplatte formatiert', 'Lv. 5 · Coins für immer weg']);
  assert.ok(distance(a, ARENA_BY_ID.neuschwabenland) > 5000, 'eigenes Schild, nicht auf dem der alten Festung');
  assert.equal(bossArt('m10-gespenst'), 'art/jahr/m10-uptober/b/boss-gespenst.png');
  assert.equal(BOSSES['m10-gespenst'].name, 'Das Wallet-Gespenst');
  assert.deepEqual(BOSSES['m10-gespenst'].charged.map(c => c.name), ['Seed-Phrase vergessen', 'Wallet leer', 'Spukkurs', 'Backup gefunden']);
  for (const art of ['appear', 'fight', 'rage', 'defeat']) assert.ok(pickLine('m10-gespenst', art), art);
  assert.ok(a.refund != null, 'js/app.js bookArena zahlt bei Sieg genau das Genommene zurück (Faktor 1 + 0)');
});

test('Wallet-Gespenst: jede Attacke zeigt ihre Wirkung (Betäubung, echte Sats, Gift, Heilung), Ausweichen rettet, Wut bei 50 %', () => {
  // schnelle Attacke
  let s = G([F('christian')]);
  let e = bis(s, 'enemyAttack');
  assert.deepEqual({ kind: e.kind, name: e.attack.name, damage: e.damage }, { kind: 'fast', name: 'Schlüsselrasseln', damage: 15 });
  // Seed-Phrase vergessen: Betäubung
  s = G([F('christian')]); lade(s, 'Seed-Phrase vergessen');
  e = bis(s, 'stun');
  assert.deepEqual({ target: e.target, ms: e.ms }, { target: 'me', ms: 2500 });
  assert.ok(s.team[0].status.stunUntil > s.time);
  assert.equal(tick(s, 50, { taps: 1 }).some(x => x.type === 'tap'), false, 'betäubt: kein Treffer');
  // Wallet leer: nimmt echte Sats, je Treffer ein anderer Verlust, Deckel 600, unter 50 nur ein Spruch
  s = G([F('hildegard', 20, 'legendaer')], { sats: 5000 }); lade(s, 'Wallet leer');
  const a1 = bis(s, 'satsLost'); lade(s, 'Wallet leer'); const a2 = bis(s, 'satsLost');
  assert.deepEqual([a1.amount, a2.amount, s.satsLost], [500, 450, 950]);
  const notes = BOSSES['m10-gespenst'].charged[1].sats.notes;
  assert.ok(notes.includes(a1.note) && notes.includes(a2.note) && a1.note !== a2.note);
  s = G([F('christian')], { sats: 90_000 }); lade(s, 'Wallet leer'); assert.equal(bis(s, 'satsLost').amount, 600);
  s = G([F('christian')], { sats: 30 }); lade(s, 'Wallet leer');
  assert.deepEqual((({ amount, note }) => ({ amount, note }))(bis(s, 'satsLost')), { amount: 0, note: 'Da war schon vorher nichts drauf.' });
  s = G([F('christian')], { sats: 5000 }); lade(s, 'Wallet leer');
  assert.equal(bis(s, 'satsLost', ausweichen, 4000), null, 'ausgewichen: das Konto bleibt');
  assert.equal(s.satsLost, 0);
  // Spukkurs: Gift über Zeit
  s = G([F('hildegard', 20, 'legendaer')]); lade(s, 'Spukkurs');
  e = bis(s, 'poisoned');
  assert.deepEqual({ target: e.target, ms: e.ms }, { target: 'me', ms: 6000 });
  const hp = s.team[0].btc; s.enemy.nextChargedAt = s.time + 99_999;
  for (let t = 0; t < 6500; t += 50) tick(s, 50);
  assert.ok(hp - s.team[0].btc >= 28 && hp - s.team[0].btc <= 32, `rund 30 Giftschaden: ${hp - s.team[0].btc}`);
  // Backup gefunden: Heilung, wirkt immer (auch wenn man ausweicht)
  s = G([F('christian')]); s.enemy.btc = 300; lade(s, 'Backup gefunden');
  e = bis(s, 'heal', ausweichen);
  assert.deepEqual({ target: e.target, amount: e.amount }, { target: 'enemy', amount: 55 });
  assert.equal(s.enemy.btc, 355);
  // Wut bei halbem Leben
  s = G([F('christian')]); s.enemy.btc = Math.floor(s.enemy.maxBtc * 0.5);
  assert.ok(bis(s, 'rage', () => ({}), 500));
  // Schaden skaliert mit dem Arena-Level
  assert.deepEqual([makeBoss(J.bossDef('m10-gespenst'), 1).btc, makeBoss(J.bossDef('m10-gespenst'), 5).btc > 720, makeBoss(J.bossDef('m10-gespenst'), 5).fast.damage > 15], [720, true, true]);
});

test('Wallet-Gespenst: Micha macht doppelten Schaden („Ich hab das Backup!“), die anderen nicht', () => {
  const s = G([F('micha'), F('christian')]);
  assert.deepEqual([dealtK(s, s.team[0]), dealtK(s, s.team[1])], [2, 1]);
  let hp = s.enemy.btc; tick(s, 50, { taps: 1 });
  assert.equal(hp - s.enemy.btc, CONST.FAST_DAMAGE * 2);
  s.team[0].energy = 100; hp = s.enemy.btc; tick(s, 50, { special: 1 }); // Controllerwurf 25
  assert.equal(hp - s.enemy.btc, 50);
  const o = G([F('christian')]); hp = o.enemy.btc; tick(o, 50, { taps: 1 });
  assert.equal(hp - o.enemy.btc, CONST.FAST_DAMAGE);
  // mit Micha fällt das Gespenst deutlich schneller
  const mit = kampf([F('micha', 10, 'selten')], 'm10-gespenst', 1, { p: 1 }), ohne = kampf([F('christian', 10, 'selten')], 'm10-gespenst', 1, { p: 1 });
  assert.ok(mit.s.won && mit.s.time < ohne.s.time * 0.75, `mit Micha ${mit.s.time} ms, ohne ${ohne.s.time} ms`);
});

test('Wallet-Gespenst: ganzer Kampf bis zum Sieg (alle fünf Level) und bis zur Niederlage, alle Attacken kommen vor', () => {
  for (const level of [1, 2, 3, 4, 5]) {
    const k = kampf(stark(), 'm10-gespenst', level, { seed: level });
    assert.deepEqual([k.s.over, k.s.won], [true, true], `Sieg auf Level ${level}`);
  }
  // Niederlage: schwaches Team auf Level 5 (k. o. oder Zeit um)
  const n = kampf(schwach(), 'm10-gespenst', 5, { p: 0.2 });
  assert.deepEqual([n.s.over, n.s.won], [true, false]);
  // langer Kampf mit zähem Team: jede Attacke und jede Wirkung kommt vor
  const zaeh = [F('hildegard', 20, 'legendaer'), F('ramona', 20, 'legendaer'), F('viktor', 20, 'legendaer')].map(f => ({ ...f, btc: 4000, maxBtc: 4000, power: 0.5 }));
  const l = kampf(zaeh, 'm10-gespenst', 2, { p: 0.15, seed: 9 });
  for (const t of ['enemyAttack', 'stun', 'satsLost', 'poisoned', 'heal', 'rage']) assert.ok(l.seen.has(t), `Wirkung ${t} kam im Kampf vor`);
  const namen = new Set(l.ev.filter(e => e.type === 'enemyAttack').map(e => e.attack.name));
  for (const n2 of ['Schlüsselrasseln', 'Seed-Phrase vergessen', 'Wallet leer', 'Spukkurs']) assert.ok(namen.has(n2), `Attacke ${n2} kam vor`);
  assert.ok(l.s.satsLost > 0 && l.s.satsLost <= 5000);
});

test('Geisterfallen aus Arenasiegen: nur in der Halloween-Woche, Spukfestung zwei, sonst eine, höchstens vier am Tag; aus Missionen über das Inventar', () => {
  const save = fresh(); let log = env(save);
  at('2027-10-24T20:00');
  J.arenaWon(save, ARENA_BY_ID.pcsale, { level: 1, mastered: false, first: false });
  assert.equal(api().inv.get(FALLE), 0, 'vor dem 25.10. gibt es keine Fallen');
  at('2027-10-25T10:00');
  J.arenaWon(save, ARENA_BY_ID['m10-spukfestung'], { level: 1, mastered: false, first: false }); assert.equal(api().inv.get(FALLE), 2);
  J.arenaWon(save, ARENA_BY_ID.pcsale, { level: 1, mastered: false, first: false }); assert.equal(api().inv.get(FALLE), 3);
  J.arenaWon(save, ARENA_BY_ID['m10-spukfestung'], { level: 2, mastered: false, first: false }); assert.equal(api().inv.get(FALLE), 4, 'die vierte, dann ist Schluss');
  J.arenaWon(save, ARENA_BY_ID.kieser, { level: 1, mastered: false, first: false }); assert.equal(api().inv.get(FALLE), 4);
  assert.deepEqual(log.filter(x => x.startsWith('toast:+')), ['toast:+2 Geisterfallen', 'toast:+1 Geisterfalle', 'toast:+1 Geisterfalle']);
  at('2027-10-26T10:00');
  J.arenaWon(save, ARENA_BY_ID.pcsale, { level: 1, mastered: false, first: false }); assert.equal(api().inv.get(FALLE), 5, 'am nächsten Tag wieder');
  // Belohnung einer Mission von Agent A (give) landet im selben Inventar
  assert.deepEqual(J.applyReward(save, M, { give: { geisterfalle: 2 }, names: { geisterfalle: 'Geisterfallen' } }), ['+2 Geisterfallen']);
  assert.equal(api().inv.get(FALLE), 7);
  assert.equal(welt.shop, undefined, 'im Shop gibt es keine');
  at('2027-11-01T10:00');
  J.arenaWon(save, ARENA_BY_ID['m10-spukfestung'], { level: 3, mastered: false, first: false }); assert.equal(api().inv.get(FALLE), 7, 'nach dem 31.10. keine mehr');
  // Meisterung zählt für den Erfolg „Backup gefunden“
  assert.equal(J.checkAchievements(save, 1).some(a => a.id === 'm10-backup'), false);
  save.arenaMastered['m10-spukfestung'] = true;
  assert.ok(J.checkAchievements(save, 1).some(a => a.id === 'm10-backup'));
  log = null; setClock(null);
});

test('Geisterjagd: Erscheinungen sind fest am Ort und am Takt, in der Nähe, mit dem echten Gesicht; nie vor dem 25.10. und nie nach dem 31.10.', () => {
  const t0 = new Date('2027-10-26T12:00').getTime(), a = geisterUm(HAGEN, t0), b = geisterUm({ lat: HAGEN.lat + 0.0001, lon: HAGEN.lon - 0.0001 }, t0 + 60_000);
  assert.equal(a.length, 2);
  assert.notEqual(a[0].geist, a[1].geist, 'zwei verschiedene Geister');
  assert.ok(a.every(g => GEISTER.includes(g.geist) && distance(HAGEN, g) < 220), 'höchstens rund 200 m entfernt: nichts verlangt einen Weg');
  assert.deepEqual(b.map(g => [g.key, g.lat, g.lon]), a.map(g => [g.key, g.lat, g.lon]), 'ein paar Schritte und eine Minute später stehen sie am selben Fleck');
  assert.notDeepEqual(geisterUm(HAGEN, t0 + TAKT).map(g => g.key), a.map(g => g.key), 'im nächsten Takt spuken neue');
  const erste = new Set(); for (let i = 0; i < 5; i++) erste.add(geisterUm(HAGEN, t0 + i * TAKT)[0].geist);
  assert.equal(erste.size, 5, 'in fünf Takten kommt jeder der fünf einmal');
  assert.deepEqual(geisterUm(HAGEN, t0, [a[0].key]).map(g => g.key), [a[1].key], 'gefangene Erscheinungen fehlen');
  assert.deepEqual([geisterUm(null, t0), geisterUm({ lat: NaN, lon: 1 }, t0), geisterUm({}, t0)], [[], [], []]);
  assert.ok(geisterUm(FERN, t0).every(g => distance(FERN, g) < 220) && geisterUm({ lat: -71.95, lon: 5.6 }, t0).length === 2, 'überall, auch in der Antarktis');
  const save = fresh(); env(save);
  at('2027-10-24T23:59'); assert.deepEqual(J.deco(HAGEN), []);
  at('2027-10-26T12:00');
  const deko = J.deco(HAGEN).filter(d => d.geist);
  assert.deepEqual(deko.map(d => [d.tap, d.cls, d.jahr, d.html]), a.map(g => [true, 'm10b-geist', ID, `<img src="sprites/${g.geist}.png" alt="">`]));
  assert.deepEqual(J.deco(null), [], 'ohne Ortung keine Deko');
  at('2027-11-01T00:00'); assert.deepEqual(meins(J.deco(HAGEN)), []); // ab 1.11. steht die Deko des Novembers
  setClock(null);
});

test('Geisterjagd: fangen nur mit Geisterfalle, jede Erscheinung einmal, der Geist landet mit Variante „Geist“ in der Sammlung; alle fünf = legendärer Geister-Rüther nach Wahl', () => {
  const save = fresh(); let log = env(save);
  J.setEnv({ online: online(log) });
  at('2027-10-26T12:00');
  let d = J.deco(HAGEN).find(x => x.geist);
  // ohne Falle: nichts passiert außer dem Hinweis
  J.decoTap(d);
  assert.deepEqual([save.box.length, sys(save).geister[d.geist], log.at(-1)], [5, 0, 'toast:Deine Hand geht durch ihn durch. Ohne Geisterfalle fängst du keinen Geist.']);
  // mit Falle
  api().inv.add(FALLE, 1);
  J.decoTap(d);
  const inst = save.box.at(-1);
  assert.deepEqual({ id: inst.id, rarity: inst.rarity, skin: inst.skin }, { id: d.geist, rarity: 'selten', skin: 'geist' });
  assert.deepEqual([api().inv.get(FALLE), sys(save).geister[d.geist], sys(save).weg, skinCls(inst)], [0, 1, [d.key], ` x-skin x-geist x-geist-${d.geist}`]);
  assert.ok(log.includes('xp:40') && log.some(x => x.includes('Noch 4 von 5.')) && log.includes('save'));
  assert.equal(J.deco(HAGEN).some(x => x.key === d.key), false, 'die Erscheinung ist weg');
  // dieselbe Erscheinung noch einmal antippen (alter Marker): kostet nichts, gibt nichts
  api().inv.add(FALLE, 1); J.decoTap(d);
  assert.deepEqual([api().inv.get(FALLE), save.box.length, sys(save).geister[d.geist]], [1, 6, 1]);
  // gefälschte Marker
  for (const bad of [{ geist: 'moshe', key: '5:0' }, { geist: 'micha', key: 'x' }, { geist: 'micha' }, {}]) J.decoTap({ ...bad, jahr: ID });
  assert.deepEqual([api().inv.get(FALLE), save.box.length], [1, 6]);
  // ein Doppelter zählt nicht als neuer Geist
  at(new Date('2027-10-26T12:00').getTime() + 5 * TAKT);
  const nochmal = J.deco(HAGEN).find(x => x.geist === d.geist);
  assert.ok(nochmal, 'nach fünf Takten spukt derselbe wieder'); J.decoTap(nochmal);
  assert.deepEqual([sys(save).geister[d.geist], save.box.length, log.filter(x => x.includes('Noch 4 von 5.')).length], [2, 7, 2]);
  // die übrigen vier, Takt für Takt
  api().inv.add(FALLE, 4);
  for (let i = 6; i < 40 && GEISTER.some(g => !sys(save).geister[g]); i++) {
    at(new Date('2027-10-26T12:00').getTime() + i * TAKT);
    const neu = J.deco(HAGEN).find(x => x.geist && !sys(save).geister[x.geist]);
    if (neu) J.decoTap(neu);
  }
  assert.deepEqual(GEISTER.map(g => sys(save).geister[g] > 0), [true, true, true, true, true]);
  assert.deepEqual([sys(save).meister, api().inv.get(FALLE), skinDex(save, 'geist').length], [true, 0, 5]);
  assert.deepEqual(log.filter(x => x.startsWith('feed:')), ['feed:hat alle fünf Geister-Rüther gefangen!']);
  const p = J.pendingPick(save);
  assert.deepEqual({ monat: p.monat, rarity: p.pick.rarity, skin: p.pick.skin, why: p.pick.why, n: p.options.length }, { monat: ID, rarity: 'legendaer', skin: 'geist', why: 'Geisterjagd', n: 5 });
  const leg = J.claimPick(save, ID, 'viktor');
  assert.deepEqual({ id: leg.id, rarity: leg.rarity, skin: leg.skin }, { id: 'viktor', rarity: 'legendaer', skin: 'geist' });
  assert.ok(J.checkAchievements(save, 1).some(a => a.id === 'm10-geisterjaeger'));
  // weiter jagen geht, die große Belohnung gibt es nur einmal
  api().inv.add(FALLE, 1); at(new Date('2027-10-27T12:00').getTime()); J.decoTap(J.deco(HAGEN).find(x => x.geist));
  assert.deepEqual([J.pendingPick(save), log.filter(x => x.startsWith('feed:')).length], [null, 1]);
  // Jagdbuch
  const html = jagdHtml(api());
  assert.equal(html.match(/x-geist-/g).length, 5); assert.match(html, /Abgeholt: legendärer Geister-Rüther/); assert.match(html, /0 Geisterfallen/);
  for (const g of GEISTER) assert.ok(html.includes(`sprites/${g}.png`), 'echte Gesichter im Jagdbuch');
  // nach dem 31.10. fängt niemand mehr
  at('2027-11-01T08:00'); api().inv.add(FALLE, 1); const n = save.box.length;
  J.decoTap({ ...d, key: '999:0', jahr: ID });
  assert.deepEqual([save.box.length, api().inv.get(FALLE)], [n, 1]);
  log = null; setClock(null);
});

test('Kostüme: Anteil an den Spawns nur 25.–31.10., je Rüther ein eigenes Overlay über dem echten Gesicht, Viktor geht als er selbst; Rakete und Geist spawnen nie', () => {
  const save = fresh(); env(save);
  const lauf = () => { const r = J.spawnRules(), out = []; for (let k = 1; k <= 80; k++) out.push(...updateSpawns({ spawns: [], player: FERN, arenas: ARENAS, ruethers: RUETHERS, now: 1, rng: rng(k), festive: 0, skins: r.skins, weights: r.weights })); return out; };
  at('2027-10-24T12:00'); assert.equal(lauf().some(s => s.skin), false, 'vor dem 25.10. kein Kostüm');
  at('2027-10-26T12:00');
  const sp = lauf(), teil = sp.filter(s => s.skin === 'halloween').length / sp.length;
  assert.ok(teil > 0.2 && teil < 0.4, `rund 30 %: ${teil}`);
  assert.ok(sp.every(s => !s.skin || s.skin === 'halloween'), 'Rakete und Geist kommen nie als Spawn');
  at('2027-11-01T12:00'); assert.equal(lauf().some(s => meine([{ id: s.skin }]).length > 0), false, 'danach keine neuen (Varianten des Novembers zählen hier nicht)');
  at('2027-10-26T12:00');
  for (const r of RUETHERS) catchReward(save, r.id, 'normal', 1, 'halloween');
  assert.deepEqual(save.box.slice(-5).map(i => skinCls(i)), RUETHERS.map(r => ` x-skin x-halloween x-halloween-${r.id}`));
  assert.deepEqual(meine(EXT.dexRows(save)).find(r => r.id === 'halloween'), { id: 'halloween', name: 'Halloween-Kostüm', only: null, has: RUETHERS.map(r => r.id) });
  at('2028-03-01T12:00'); assert.deepEqual(meine(EXT.dexRows(save)).map(r => r.id), ['halloween'], 'die Zeile bleibt');
  assert.equal(migrate(JSON.parse(JSON.stringify(save))).box.filter(i => i.skin === 'halloween').length, 5, 'Exemplare behalten das Kostüm beim Laden');
  // die eigene CSS: je Rüther ein Bild, für Viktor keins; nirgends wird ein Gesicht ersetzt oder ausgeblendet
  const css = readFileSync(new URL('../../css/jahr/m10-uptober-b.css', import.meta.url), 'utf8');
  for (const [r, bild] of Object.entries({ hildegard: 'skin-hexe', christian: 'skin-vampir', micha: 'skin-frankenstein', ramona: 'skin-mumie' })) assert.match(css, new RegExp(`\\.x-halloween-${r}::before \\{ background-image: url\\(\\.\\./\\.\\./art/jahr/m10-uptober/b/${bild}\\.png\\)`));
  assert.equal(/x-halloween-viktor/.test(css.replace(/\/\*[\s\S]*?\*\//g, '')), false, 'Viktor: kein Overlay');
  for (const v of ['rakete', 'festtag', 'geist']) assert.match(css, new RegExp(`\\.x-${v}::before \\{ background-image: url\\(\\.\\./\\.\\./art/jahr/m10-uptober/b/skin-${v}\\.png\\)`));
  assert.equal(/sprites\/|display: none|visibility: hidden/.test(css), false);
  for (const sel of css.replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{}]+(?=\{)/g).flatMap(x => x.split(',')).map(x => x.trim()).filter(x => x && !x.startsWith('@') && !/^(from|to|\d+%)/.test(x)))
    assert.ok(/^\.m10b-|^\.x-(rakete|festtag|halloween|geist)|^\.frame\.x-geist|^\.jahr-deco\.m10b-|^body\[data-jahr~="m10-uptober"\]/.test(sel), `CSS-Regel gehört dem Monat: ${sel}`);
  setClock(null);
});

test('Halloween-Deko: Süßigkeiten-Stationen statt Dosenbier-Stops, Sprüche im Kostüm, Feuerwerk in Grün und Lila nach dem Finale am 31.10.', () => {
  const save = fresh(), log = env(save);
  at('2027-10-26T12:00');
  assert.deepEqual({ name: EXT.stop().name, icon: EXT.stop().icon, mult: EXT.stop().mult }, { name: 'Süßigkeiten-Station', icon: 'art/jahr/m10-uptober/b/icon-suesses.png', mult: undefined });
  const said = new Set(); J.look(); for (let i = 0; i < 300; i++) said.add(pickLine('viktor', 'appear'));
  assert.ok(said.has('Ich bin verkleidet. Als Viktor.') && said.has('Deutsche Bank ist kein Geringverdiener.'));
  const fled = J.deco(HAGEN).filter(d => !d.geist);
  assert.deepEqual(fled.map(d => [d.tap, d.html, d.cls.startsWith('m10b-bat')]), [[undefined, '<i></i>', true], [undefined, '<i></i>', true], [undefined, '<i></i>', true]]);
  at('2027-10-31T20:00');
  J.emit('quest', { id: 'm10-party', result: 'fail', first: false, summary: {} });
  J.emit('quest', { id: 'm10-suesses', result: 'success', first: true, summary: {} });
  assert.equal(log.some(x => x.startsWith('fw:')), false);
  J.emit('quest', { id: 'm10-party', result: 'success', first: true, summary: {} });
  assert.deepEqual(log.filter(x => x.startsWith('fw:')), ['fw:4,6:12']);
  setClock(null);
});

test('Einstiege und Screen: Stempelkarte und Jagdbuch, Titel nach Einstieg, nichts aus der Zukunft', () => {
  const save = fresh(), log = env(save);
  const el = { firstChild: { innerHTML: '' }, set innerHTML(v) { this.html = v; } };
  at('2027-10-10T12:00');
  assert.deepEqual(J.sections().map(s => [s.id, s.go, s.done]), [['uptober', 'Stempelkarte', false], ['tachionen', 'Hinfliegen', false]]);
  J.onSection(ID, 'tachionen'); assert.deepEqual(log, ['charter:m10-neuschwabenland'], 'der Einstieg fliegt gratis nach Neuschwabenland');
  J.onSection(ID, 'uptober'); assert.equal(log.at(-1), `open:${ID}`);
  screen.mount(el, api()); screen.show(api());
  assert.equal(el.html, '<div class="m10b-screen"></div>');
  assert.equal(screen.title, 'Uptober');
  assert.match(el.firstChild.innerHTML, /m10b-karte/); assert.equal(/Geist/.test(el.firstChild.innerHTML), false);
  at('2027-10-26T12:00');
  api().inv.add(FALLE, 2);
  assert.deepEqual(J.sections().map(s => [s.id, s.text]), [['geister', '0 von 5 Geistern · 2 Geisterfallen. Die Geister spuken auf der Karte.'], ['uptober', '0 von 10 Stempeln. Der Uptober ist abgerechnet.']]);
  J.onSection(ID, 'geister'); screen.show(api());
  assert.equal(screen.title, 'Geisterjagd');
  assert.ok(el.firstChild.innerHTML.indexOf('m10b-jagd') < el.firstChild.innerHTML.indexOf('m10b-karte'), 'das Jagdbuch steht oben');
  assert.equal(el.firstChild.innerHTML.match(/m10b-g fehlt/g).length, 5);
  assert.match(el.firstChild.innerHTML, /2 Geisterfallen/);
  setClock(null);
});

test('Online-Welt: sync-Felder für die Rangliste gehen als signierte Nachricht durch die echte Zusammenführung, Müll kommt nicht an', async () => {
  const SYNC = { nickname: 'Adolf', avatar: 'micha', sats: 5, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 9, leader: null };
  assert.deepEqual(cleanMsg('sync', { ...SYNC, x: { m10stempel: 7.9, m10geister: 9, fremd: 1 } }).x, { m10stempel: 7, m10geister: 5 });
  assert.deepEqual(cleanMsg('sync', { ...SYNC, x: { m10stempel: 99, m10geister: 0 } }).x, { m10stempel: 24, m10geister: 0 });
  for (const bad of [-1, 'x', '7', null, true, NaN, {}, [3, 4]]) assert.equal('x' in cleanMsg('sync', { ...SYNC, x: { m10stempel: bad, m10geister: bad } }), false, `Müll ${JSON.stringify(bad)}`);
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk()), t0 = Date.now() - 86_400_000;
  const N = (s, d, t) => makeMessage(s, 'sync', cleanMsg('sync', d), t);
  const msgs = [await N(sa, { ...SYNC, x: { m10stempel: 3 } }, t0), await N(sb, { ...SYNC, nickname: 'BTC', x: { m10stempel: 11, m10geister: 4 } }, t0 + 1), await N(sa, { ...SYNC, x: { m10stempel: 8, m10geister: 2 } }, t0 + 2)];
  for (const m of msgs) assert.ok(await validate(m));
  assert.equal(await validate({ ...msgs[0], d: { ...msgs[0].d, x: { m10stempel: 24 } } }), null, 'veränderte Nachricht fällt durch');
  const items = msgs.map((msg, i) => ({ time: 100 + i, msg })), st = merge(emptyState(), items);
  const rang = toAppState(st, Date.now(), { id: sb.id }).leaderboard;
  assert.deepEqual([rang.find(p => p.nickname === 'Adolf').x, rang.find(p => p.nickname === 'BTC').x], [{ m10stempel: 8, m10geister: 2 }, { m10stempel: 11, m10geister: 4 }], 'je Spieler der neueste Stand');
  assert.deepEqual(merge(st, items), st, 'noch einmal mergen ändert nichts');
  // Zusatz in der Ranglisten-Zeile: im Uptober die Stempel, in der Halloween-Woche die Geister
  at('2027-10-10T12:00'); assert.deepEqual(EXT.board().map(f => f({ x: { m10stempel: 8, m10geister: 2 } })).filter(Boolean), ['8 Uptober-Stempel']);
  assert.deepEqual(EXT.board().map(f => f({})).filter(Boolean), []);
  at('2027-10-26T12:00'); assert.deepEqual(EXT.board().map(f => f({ x: { m10stempel: 8, m10geister: 2 } })).filter(Boolean), ['2 von 5 Geistern']);
  // was das eigene Gerät sendet
  const save = fresh(); env(save);
  at('2027-10-10T12:00'); api().state.stempel['2027-10-02'] = true;
  assert.deepEqual([J.syncFields().m10stempel, 'm10geister' in J.syncFields()], [1, false]);
  at('2027-10-26T12:00'); api().state.geister.micha = 1; assert.deepEqual([J.syncFields().m10stempel, J.syncFields().m10geister], [1, 1]);
  at('2027-11-02T12:00'); assert.equal('m10stempel' in (J.syncFields() || {}), false, 'nach dem Fenster wird nichts mehr gesendet');
  setClock(null);
});

test('Erfolge und Rüther Wrapped: sichtbar ab 1.10., jede Bedingung, Karten mit dem Stand des Monats', () => {
  const save = fresh(); env(save);
  at('2027-10-01T08:00');
  assert.deepEqual(EXT.achievements().filter(a => a.id.startsWith('m10-')).map(a => a.id), ['m10-uptober', 'm10-hodl', 'm10-lichtschnell', 'm10-schanzenfest', 'm10-suesses', 'm10-suppe', 'm10-geisterjaeger', 'm10-backup']);
  assert.deepEqual(J.checkAchievements(save, 5).filter(a => a.id.startsWith('m10-')), [], 'ohne Stand des Systems ist nichts erfüllt und nichts wirft');
  assert.deepEqual(EXT.wrapped(save).filter(c => c.id.startsWith('m10-')), [], 'ohne Stempel und Geister keine leere Karte');
  save.questLog['m10-hodl'] = { done: true }; save.questLog['m10-suesses'] = { done: true }; save.questLog['m10-hexenkueche'] = { done: true };
  assert.deepEqual(J.checkAchievements(save, 5).map(a => a.id), ['m10-hodl', 'm10-suesses', 'm10-suppe']);
  const s = api().state;
  for (let i = 1; i <= 10; i++) s.stempel[`2027-10-${String(i).padStart(2, '0')}`] = true;
  for (const g of GEISTER) s.geister[g] = 2;
  assert.deepEqual(J.checkAchievements(save, 6).map(a => a.id), ['m10-uptober', 'm10-geisterjaeger']);
  assert.deepEqual(J.checkAchievements(save, 7), [], 'jeder nur einmal');
  assert.deepEqual(EXT.wrapped(save).filter(c => c.id.startsWith('m10-')).map(c => [c.label, c.value, c.face]), [['Uptober-Stempel', 10, 'christian'], ['Geister gefangen', 10, 'viktor']]);
  at('2027-09-30T08:00'); assert.deepEqual([EXT.achievements().some(a => a.id.startsWith('m10-')), EXT.wrapped(save).some(c => c.id.startsWith('m10-'))], [false, false]);
  setClock(null);
});

test('Projektregeln: keine Emojis in den Texten, Stefan kommt in dieser Hälfte nicht vor, der Shop bleibt ohne Monatsartikel', () => {
  const quelle = ['../../js/jahr/m10-uptober/welt.js', '../../js/jahr/m10-uptober/b/system.js'].map(f => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
  assert.equal(/\p{Extended_Pictographic}/u.test(quelle.replace(/[‹›„“”–−·×]/g, '')), false);
  assert.equal(/Stefan/.test(quelle), false);
  assert.equal(/new Date\(\)|Date\.now\(\)|\bwindow\b|\bdocument\b/.test(quelle), false, 'Zeit nur über die Event-Uhr, kein DOM auf oberster Ebene');
  at('2027-10-26T12:00'); const save = fresh(); env(save);
  assert.deepEqual([EXT.shop(save).filter(i => i.jahr === ID), EXT.price()], [[], 1]);
  setClock(null);
});
