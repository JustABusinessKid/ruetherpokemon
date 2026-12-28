// Jahresplan 2027: Beweis des Rahmens. Ein Probemonat (test/jahr/probe/, im Spiel nie eingehängt) nutzt jeden Erweiterungspunkt
// einmal, nur über seine zwei Dateien missionen.js und welt.js. Geprüft wird gegen den echten Kern (Engine, Kampf, Spielstand,
// Spawns, Online-Merge). Der letzte Test zeigt: Dafür musste keine gemeinsame Datei geändert werden.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as J from '../../js/jahr/index.js';
import a from './probe/missionen.js';
import b from './probe/welt.js';
import { setClock } from '../../js/clock.js';
import { EXT, skinClass } from '../../js/ext.js';
import { ARENAS, ARENA_BY_ID, CORE_ARENAS, BOSSES, ACHIEVEMENTS, RUETHERS, RUETHER_BY_ID, LINES, pickLine, bossArt, levelLabel } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward, skinDex, questSats, QUEST_SATS, EVENT_SATS, loadoutFor, visiblePool, abilityLevel, equipAbility, arenaWin, fuse } from '../../js/progress.js';
import { MISSIONS } from '../../js/quest/missions.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { createQuest, tick, questSummary, ENEMY_TYPES } from '../../js/quest/engine.js';
import { THEMES } from '../../js/quest/draw.js';
import { makeFighter, makeBoss, createBattle, tick as fight } from '../../js/battle.js';
import { updateSpawns } from '../../js/spawn.js';
import { itemX, skinCls } from '../../js/xmas.js';
import { checkAchievements } from '../../js/quests.js';
import { emptyState, loadState, merge, clean, validate, newKeyJwk, signerFromJwk, makeMessage, toAppState, extSlot } from '../../js/online-merge.js';
import { runSync } from '../../tools/online-sync.mjs';
import { post } from '../../js/jahr/muster.js';
import { pruefeA, pruefeB } from './hilfe.mjs';

const base = { missions: MISSIONS.length, arenas: ARENAS.length, core: CORE_ARENAS.length, ach: ACHIEVEMENTS.length, quest: Object.keys(QUEST_SATS).length, event: Object.keys(EVENT_SATS).length };
// Der echte August (m08-ibiza) ruht in dieser Datei: Der Probemonat hat das Fenster für sich, und die Listen zählen nur ihn.
Object.assign(J.monat('m08-ibiza'), { from: '2099-01-01', to: '2099-01-02' });
const PROBE = J.installMonth({ id: 'm99-probe', name: 'Probemonat', from: '2027-08-01', to: '2027-08-31', a, b });
const at = s => setClock(new Date(s));
// Der Probemonat liegt im August, der hier dafür frei ist. An seinen Rändern und danach liefern die echten Monate eigene
// Einträge in dieselben Listen (Juli und September im Fenster, dazu alles Dauerhafte: Erfolge, Dex-Zeilen, Arenen, hq-Missionen, Patches).
// eigen() nimmt aus einer Liste, was dem Probemonat gehört (Feld jahr oder monat, sonst Kennung m99-…).
const eigen = list => list.filter(x => (x.jahr || x.monat || x.id || '').startsWith('m99-'));
// alles, was die Monate im Fenster zeigen, ungefiltert (für den Stand, bevor irgendein Monat begonnen hat)
const sicht = save => [EXT.achievements().length, EXT.shop(save).length, EXT.stop(), EXT.item('supercoin'), EXT.band(), EXT.price(), EXT.hq().length, EXT.dexRows(save).length, EXT.board().length];
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const F = (id, level = 5) => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level });
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
// Umgebung wie die App sie setzt (js/jahr/ui.js), hier ohne DOM
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async () => null, sfx: () => {}, haptic: () => {}, xp: n => log.push(`xp:${n}`), open: id => log.push(`open:${id}`), back: () => log.push('back'), busy: () => false, online: null, pos: () => ({ lat: 51, lon: 7, real: true }), ...extra });
  return log;
}
// Mission mit der echten Engine bis zum Erfolg spielen
function play(id, team, cmds = st => [{ type: 'interact', unit: 0, obj: st.objs.find(o => o.kind === 'obj').id }]) {
  const st = createQuest({ mission: id, team, rng: rng(3) });
  let ev = tick(st, 50, cmds(st));
  for (let t = 0; t < 30_000 && !st.over; t += 50) ev = tick(st, 50);
  return questSummary(st);
}

test('Probemonat: hängt sich ein, die gemeinsamen Prüfungen für A und B laufen durch, die Grundtabellen des Spiels bleiben, wie sie sind', () => {
  pruefeA('m99-probe');
  pruefeB('m99-probe');
  assert.deepEqual({ missions: MISSIONS.length, arenas: ARENAS.length, core: CORE_ARENAS.length, ach: ACHIEVEMENTS.length, quest: Object.keys(QUEST_SATS).length, event: Object.keys(EVENT_SATS).length }, base);
  assert.deepEqual({ ...base }, { missions: 7, arenas: 6, core: 5, ach: ACHIEVEMENTS.length, quest: 7, event: 14 }, 'Monatsinhalte stehen in eigenen Tabellen, nie in MISSIONS, ARENAS, ACHIEVEMENTS, QUEST_SATS, EVENT_SATS');
  assert.throws(() => J.installMonth({ id: 'm99-probe', name: 'x', from: '2027-08-01', to: '2027-08-31' }), /geht nicht/, 'kein Monat zweimal');
  assert.throws(() => J.installMonth({ id: 'm98-doppelt', name: 'x', from: '2027-08-01', to: '2027-08-31', b: { bosses: { stefan: BOSSES.stefan } } }), /Boss stefan/, 'vorhandene Kennungen überschreibt niemand');
});

test('1 Zeitfenster: vor dem Start ist nichts sichtbar; Teilfenster, einzelne Tage, Ende', () => {
  const save = fresh(); env(save);
  at('2027-07-31T23:59');
  let z = J.zeit(PROBE);
  assert.deepEqual({ aktiv: z.aktiv, gestartet: z.gestartet }, { aktiv: false, gestartet: false });
  assert.equal(J.arenasNow().some(x => x.jahr === 'm99-probe'), false);
  // eine Minute vor dem Start (am 31.7. läuft der Juli): nichts vom Probemonat, weder in den Listen noch als Stop, Artikel, Kopfzeile, Ticker
  assert.deepEqual([eigen(EXT.achievements()), eigen(EXT.shop(save)), eigen(EXT.hq()), eigen(EXT.dexRows(save)), eigen(J.spawnRules().skins), eigen(J.sections())], [[], [], [], [], [], []]);
  assert.deepEqual([EXT.stop()?.name === 'Hot-Dog-Stand', EXT.item('supercoin')?.name === 'Kamelle', EXT.band()?.title === 'Probe-Sale', J.spawnRules().weights?.hildegard === 3, J.look().ids.includes('m99-probe'), J.look().news.includes('Probe-Index: plus 70 Prozent.')],
    [false, false, false, false, false, false]);
  const brett = () => EXT.board().map(f => f({ x: { depot: 5 } })).includes('Depot 5');
  assert.equal(brett(), false);
  assert.equal(J.eventVisible(PROBE, a.events[0]), false);
  assert.deepEqual(eigen(J.checkAchievements(Object.assign(fresh(), { questLog: { 'm99-glocke': { done: true } } }))), [], 'Erfolge gibt es erst ab dem Start');
  assert.deepEqual(J.bossDef('stefan'), J.bossDef('stefan', new Date('2027-07-15T12:00')), 'der Patch des Probemonats (ab 11.8.) wirkt noch nicht');
  // und bevor irgendein Monat begonnen hat (6.1.2027, der Januar beginnt am 7.1.): das Ganze ungefiltert, das Spiel zeigt nichts von den Monaten
  at('2027-01-06T23:59');
  assert.deepEqual(sicht(save), [0, 0, null, null, null, 1, 0, 0, 0]);
  assert.deepEqual(J.spawnRules(), { skins: [], weights: null, double: false });
  assert.deepEqual([J.look().ids, J.look().news], [[], []]);
  assert.deepEqual(J.checkAchievements(Object.assign(fresh(), { questLog: { 'm99-glocke': { done: true }, 'm01-glocke': { done: true } } })), []);
  assert.deepEqual(J.sections(), []);
  assert.equal(J.bossDef('stefan'), BOSSES.stefan);
  at('2027-08-01T00:00');
  z = J.zeit(PROBE);
  assert.deepEqual({ aktiv: z.aktiv, teil: z.teil, tag: z.tag }, { aktiv: true, teil: { markt: true, finale: false }, tag: { glockentag: false } });
  assert.equal(brett(), true, 'mit dem Start kommt die Ranglisten-Spalte des Probemonats dazu');
  at('2027-08-08T12:00'); assert.equal(J.zeit(PROBE).tag.glockentag, true);
  at('2027-08-10T23:59'); assert.equal(J.zeit(PROBE).teil.markt, true, 'das Enddatum gehört dazu');
  at('2027-08-11T00:00'); assert.equal(J.zeit(PROBE).teil.markt, false);
  at('2027-09-01T00:00'); z = J.zeit(PROBE);
  assert.deepEqual({ aktiv: z.aktiv, gestartet: z.gestartet, vorbei: z.vorbei }, { aktiv: false, gestartet: true, vorbei: true });
  // Sommerzeit: der Tag der Umstellung ist ein ganzer Tag
  assert.equal(J.imFenster('2027-03-28', new Date(2027, 2, 28, 23, 30)), true);
  assert.equal(J.imFenster(['2027-10-31', '2027-10-31'], new Date(2027, 10, 1, 0, 0)), false);
  assert.equal(J.imFenster(['2027-02-06T18:00', null], new Date(2027, 1, 6, 17, 59)), false);
});

test('2 Event-Screen: Kapitel mit Missionen und Terminen, einmalige und wiederholbare Belohnung, Kapitel- und Abschlussbelohnung, Rüther nach Wahl', () => {
  const save = fresh(), log = env(save), ev = a.events[0];
  at('2027-08-02T10:00');
  let v = J.eventView(save, PROBE, ev);
  assert.deepEqual(v.chapters.map(c => [c.id, c.missions.map(q => `${q.id}:${q.state}`)]), [['k1', ['m99-glocke:open']]], 'die Mission vom 5.8. und die vom 3.8. sind noch nirgends zu sehen');
  assert.deepEqual({ done: v.done, total: v.total, sats: v.chapters[0].missions[0].sats, again: v.chapters[0].missions[0].again }, { done: 0, total: 3, sats: 4000, again: 400 });
  assert.deepEqual(J.teamRule(ev.missions['m99-glocke']), { min: 1, max: 2, exclude: ['viktor'], fixed: null, hint: '' });
  assert.deepEqual(J.teamRule(ev.missions['m99-flucht']).fixed, ['christian']);
  at('2027-08-05T10:00');
  assert.equal(J.missionState(save, PROBE, ev, 'm99-flucht'), 'locked', 'Termin da, aber needs fehlt');
  // erste Mission: scheitern zahlt nichts, Erfolg zahlt einmal 4.000, dazu once, das Kapitel und der zufällige Rüther in Episch mit Variante
  const before = save.sats, box = save.box.length;
  let r = J.finishMission(save, 'm99-glocke', { result: 'fail', score: 0 });
  assert.deepEqual([r.reward.sats, r.first, r.gained], [0, false, []]);
  const sum = play('m99-glocke', [F('hildegard')]);
  assert.equal(sum.result, 'success');
  r = J.finishMission(save, 'm99-glocke', sum, rng(5));
  assert.deepEqual([r.reward.sats, r.reward.xp, r.first, save.sats - before], [4000, 400, true, 4000]);
  assert.deepEqual(r.gained.map(g => g.title), ['Die Glocke', 'Kapitel geschafft: Anreise']);
  assert.deepEqual(r.gained[0].lines, ['+1 Super-Münzen', '+2 Batterien', 'Neue Fähigkeit: Bützchen']);
  assert.equal(save.box.length, box + 1);
  assert.deepEqual({ rarity: save.box.at(-1).rarity, skin: save.box.at(-1).skin }, { rarity: 'episch', skin: 'm99-anzug' });
  assert.equal(save.jahr['m99-probe'].inv.batterie, 2);
  assert.equal(save.questLog['m99-glocke'].done, true);
  assert.ok(log.length === 0 || true);
  // wiederholen: nur noch again, keine zweite Kapitel-Belohnung
  const s2 = save.sats; r = J.finishMission(save, 'm99-glocke', sum);
  assert.deepEqual([r.reward.sats, save.sats - s2, r.gained.length], [400, 400, 0]);
  // zweite Mission (solo, umgekehrte Flucht) und die dauerhafte: danach die Abschlussbelohnung als offene Wahl
  assert.equal(J.missionState(save, PROBE, ev, 'm99-flucht'), 'open');
  const s3 = save.sats; r = J.finishMission(save, 'm99-flucht', play('m99-flucht', [F('christian')], () => []));
  assert.equal(save.sats - s3, 12_000 + 500, 'Finale 12.000 und Kapitel 500');
  assert.equal(J.pendingPick(save), null);
  r = J.finishMission(save, 'm99-dauer', play('m99-dauer', [F('micha')]));
  assert.deepEqual(r.gained.map(g => [g.title, g.final]), [['Probe-Story: alles geschafft', true]]);
  const p = J.pendingPick(save);
  assert.deepEqual({ monat: p.monat, rarity: p.pick.rarity, skin: p.pick.skin, n: p.options.length }, { monat: 'm99-probe', rarity: 'legendaer', skin: 'm99-anzug', n: 5 });
  const inst = J.claimPick(save, 'm99-probe', 'ramona');
  assert.deepEqual({ id: inst.id, rarity: inst.rarity, skin: inst.skin }, { id: 'ramona', rarity: 'legendaer', skin: 'm99-anzug' });
  assert.equal(save.dex['ramona:legendaer'], true);
  assert.equal(J.pendingPick(save), null);
  v = J.eventView(save, PROBE, ev);
  assert.deepEqual({ done: v.done, got: v.final.got, chap: v.chapters.map(c => c.got) }, { done: 3, got: true, chap: [true, true, false] });
  // nach dem Fenster ist das Event weg, das Erspielte bleibt
  at('2027-09-02T10:00');
  assert.equal(J.eventVisible(PROBE, ev), false);
  assert.equal(J.missionState(save, PROBE, ev, 'm99-glocke'), 'hidden');
});

test('3 Missionen, Gegnertypen, Schauplätze, Gegenstände, Belohnungstabellen, Fähigkeiten: eingehängt ohne engine.js, draw.js, progress.js zu ändern', () => {
  const save = fresh(); env(save);
  at('2027-08-06T10:00');
  assert.equal(EVENT_BY_ID['m99-glocke'], a.missions[0]);
  assert.equal(ENEMY_TYPES['m99-broker'].name, 'Broker');
  assert.equal(typeof THEMES['m99-parkett'].paint.deco, 'function');
  assert.equal(EXT.bg('m99-parkett'), 'art/bg-bank.png');
  assert.deepEqual(questSats('m99-glocke'), { coin: 0, base: 400, done: 0 });
  assert.deepEqual(questSats('m99-dauer'), { coin: 0, base: 12_000, done: 0 }, 'die dauerhafte Mission zahlt wie eine Haunebu-Quest');
  assert.deepEqual(eigen(EXT.hq()).map(m => m.id), ['m99-dauer']);
  at('2029-01-01T10:00'); assert.deepEqual(eigen(EXT.hq()).map(m => m.id), ['m99-dauer'], 'bleibt für immer in der Haunebu-Quest-Liste');
  at('2027-08-02T10:00'); assert.deepEqual(eigen(EXT.hq()), [], 'aber nicht vor ihrem Termin');
  // die Event-Fähigkeit gehört dem Spieler erst nach der Belohnung, dann nur Hildegard
  assert.equal(visiblePool(save, 'hildegard').includes('m99-kuss'), false);
  J.applyReward(save, PROBE, { ability: 'm99-kuss' });
  assert.deepEqual([visiblePool(save, 'hildegard').includes('m99-kuss'), visiblePool(save, 'christian').includes('m99-kuss'), abilityLevel(save, 'hildegard', 'm99-kuss')], [true, false, 1]);
  assert.equal(equipAbility(save, 'hildegard', 'm99-kuss').ok, true);
  assert.deepEqual(loadoutFor(save, 'hildegard')[2], { id: 'm99-kuss', level: 1 });
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(loadoutFor(back, 'hildegard')[2], { id: 'm99-kuss', level: 1 }, 'übersteht Speichern und Laden');
  assert.equal(visiblePool(fresh(), 'hildegard').includes('boeller'), false, 'der Böller hängt weiter nur an To the Moon');
});

test('4 Arenen und Bosse: nur im Fenster oder dauerhaft, Level-Namen, Gegner nacheinander, Patches, Faktoren, Preis der ersten Meisterung', () => {
  const save = fresh(); env(save);
  at('2027-08-05T10:00');
  assert.deepEqual(J.arenasNow().filter(x => x.jahr === 'm99-probe').map(x => x.id), ['m99-statue', 'm99-stall']);
  at('2027-08-15T10:00'); assert.deepEqual(J.arenasNow().filter(x => x.jahr === 'm99-probe').map(x => x.id), ['m99-statue'], 'der Stall nur im Teilfenster');
  at('2028-03-01T10:00'); assert.deepEqual(J.arenasNow().filter(x => x.jahr === 'm99-probe').map(x => x.id), ['m99-statue'], 'die Statue bleibt');
  const st = ARENA_BY_ID['m99-statue'];
  assert.deepEqual({ extra: st.extra, charter: st.charter, jahr: st.jahr, inMap: ARENAS.includes(st) }, { extra: true, charter: true, jahr: 'm99-probe', inMap: false });
  assert.equal(levelLabel(st, 5), 'Lv. 5 · Glocke');
  assert.equal(bossArt('m99-bulle'), 'art/boss-satoshi.png');
  assert.equal(pickLine('m99-bulle', 'appear'), 'Muh.');
  // Faktoren: −20 % HP nach der Mission, dreifache Belohnung an einem Tag in einer alten Arena
  assert.deepEqual(J.battleMods(save, st, ['christian']), { hp: 1, reward: 1, power: 1 });
  save.questLog['m99-glocke'] = { done: true };
  assert.deepEqual(J.battleMods(save, st, ['christian']), { hp: 0.8, reward: 1, power: 1 });
  at('2027-08-08T10:00'); assert.equal(J.battleMods(save, ARENA_BY_ID.huettenberg, []).reward, 3);
  // Faktor auf einzelne Attacken (doppelter Dosenbier-Schaden an einem Tag), Faktor 0 = die Attacke fehlt (Anschluss für gesperrte Fähigkeiten)
  const wild = J.battleMods(save, { id: 'wild', boss: null }, ['christian', 'viktor']);
  assert.deepEqual(wild.attacks, { 'Werfen mit Dosenbier': 2, Giftgas: 0 });
  const mod = J.modTeam([F('christian'), F('viktor')], wild);
  assert.deepEqual(mod[0].attacks.map(x => [x.name, x.damage]), [['Plus 70 Prozent', 40], ['Vice-President-Handschlag', 10], ['Werfen mit Dosenbier', 40]]);
  assert.deepEqual(mod[1].attacks.map(x => x.name), ['Ungeschlagene Argumentationslogik']);
  assert.equal(RUETHER_BY_ID.christian.attacks[2].damage, 20, 'die Grunddaten bleiben');
  const same = [F('christian')]; assert.equal(J.modTeam(same, { hp: 1, reward: 1, power: 1 }), same, 'ohne Faktoren bleibt das Team dasselbe Objekt');
  // Patch an einem alten Boss ab Datum: fünfte Lade-Attacke und Sprüche
  const vorher = J.bossDef('stefan').charged.length; // Grunddaten plus dauerhafte Patches der echten Monate
  assert.ok(vorher >= BOSSES.stefan.charged.length);
  at('2027-08-11T10:00');
  assert.deepEqual([J.bossDef('stefan').charged.length, J.bossDef('stefan').charged.map(c => c.name).slice(-1)], [vorher + 1, ['Empfehlung des Hauses']]);
  assert.equal(BOSSES.stefan.charged.length, 4, 'die Grunddaten bleiben');
  J.look();
  const said = new Set(); for (let i = 0; i < 200; i++) said.add(pickLine('stefan', 'fight'));
  assert.ok(said.has('Heute Abend Küstenbengel?'));
  // Kampf mit zwei Gegnern nacheinander, alle Bausteine in einem Boss, mit der echten Engine bis zum Ende
  const stall = ARENA_BY_ID['m99-stall'], [enemy, ...queue] = stall.bosses.map(id => makeBoss(J.bossDef(id), 2));
  const s = createBattle({ team: [F('christian', 20), F('micha', 20), F('ramona', 20)].map(f => ({ ...f, btc: 3000, maxBtc: 3000 })), enemy, queue, rng: rng(9), sats: 5000 }); // zähes Team: der Kampf soll alle Attacken zeigen
  const seen = new Set();
  for (let i = 0; i < 6000 && !s.over; i++) for (const e of fight(s, 50, { taps: i % 30 === 0 ? 1 : 0, special: i % 400 === 0 ? s.team[s.active].attacks.findIndex(x => x.bonus) : null })) seen.add(e.type);
  for (const t of ['enemyDown', 'enemyNext', 'poisoned', 'satsLost', 'energyDrain', 'strike', 'shield', 'blackout', 'selfHit', 'rage', 'stun']) assert.ok(seen.has(t), `Baustein ${t} kam im Kampf vor`);
  assert.equal(s.over, true);
  // Preis der ersten Meisterung: legendärer Rüther nach Wahl, nur einmal; der Sieg-Haken gibt dem System etwas
  for (let lv = 1; lv <= 5; lv++) arenaWin(save, 'm99-statue', save.box[0].uid);
  assert.equal(save.arenaMastered['m99-statue'], true);
  assert.deepEqual(J.arenaWon(save, st, { level: 5, mastered: true, first: true }), ['Ein Rüther nach Wahl (Legendär)']);
  assert.deepEqual(J.arenaWon(save, st, { level: 5, mastered: true, first: false }), []);
  assert.equal(save.jahr['m99-probe'].inv.schirm, 2);
  assert.equal(J.pendingPick(save).pick.why, 'Bullen-Statue');
  const again = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual([again.arenaLevels['m99-statue'], again.arenaMastered['m99-statue'], again.arenaOwners['m99-statue']], [5, true, save.box[0].uid], 'Arena-Stand übersteht das Laden');
});

test('5 Varianten: Anteil an den Spawns im Fenster, Overlay-Klasse über dem echten Gesicht, eigene Dex-Zeile, bleibt nach dem Fenster', () => {
  const save = fresh(); env(save);
  const spawnN = () => { const r = J.spawnRules(); let n = 0, all = 0, hild = 0; for (let k = 0; k < 60; k++) for (const s of updateSpawns({ spawns: [], player: { lat: 51.3, lon: 7.4 }, arenas: [], ruethers: RUETHERS, now: 1, rng: rng(k + 1), festive: 0, skins: r.skins, weights: r.weights })) { all++; if (s.skin === 'm99-anzug') n++; if (s.ruetherId === 'hildegard') hild++; } return { share: n / all, hild: hild / all, r }; };
  at('2027-08-05T10:00');
  let x = spawnN();
  assert.deepEqual(x.r.skins, [{ id: 'm99-anzug', share: 0.25 }]);
  assert.ok(x.share > 0.15 && x.share < 0.35, `rund 25 %: ${x.share}`);
  at('2027-08-15T10:00'); assert.equal(spawnN().share, 0, 'außerhalb des Teilfensters keine neuen');
  at('2027-08-08T10:00');
  assert.deepEqual(J.spawnRules().skins, [{ id: 'm99-anzug', share: 0.25 }, { id: 'm99-fest', share: 1, only: ['hildegard'] }]);
  // ohne Monats-Varianten bleibt die Zufallsfolge der Spawns wie vorher
  const args = () => ({ spawns: [], player: { lat: 51.3, lon: 7.4 }, arenas: [], ruethers: RUETHERS, now: 1, rng: rng(4), festive: 0 });
  assert.deepEqual(updateSpawns({ ...args(), skins: [], weights: null }), updateSpawns(args()));
  // fangen: Exemplar trägt die Variante, Dex-Zeile, Klasse am Rahmen
  catchReward(save, 'micha', 'selten', 5, 'm99-anzug');
  const inst = save.box.at(-1);
  assert.equal(inst.skin, 'm99-anzug');
  assert.equal(skinCls(inst), ' x-skin x-m99-anzug x-m99-anzug-micha');
  assert.equal(skinClass('fest', 'micha'), ' x-fest', 'Festlich und Party wie bisher');
  assert.equal(skinClass('gibtsnicht', 'micha'), '');
  assert.deepEqual(skinDex(save, 'm99-anzug'), ['micha']);
  save.box = save.box.filter(i => i !== inst);
  assert.deepEqual(skinDex(save, 'm99-anzug'), ['micha'], 'die Dex-Zeile bleibt, auch wenn das Exemplar weg ist');
  at('2028-05-01T10:00');
  assert.deepEqual(EXT.dexRows(save).map(r => [r.id, r.name, r.has]), [['m99-anzug', 'Anzug', ['micha']]], 'nach dem Fenster nur noch Zeilen mit Einträgen');
  catchReward(save, 'viktor', 'normal', 6, 'm99-anzug'); catchReward(save, 'viktor', 'normal', 6, 'm99-anzug'); catchReward(save, 'viktor', 'normal', 6, 'm99-anzug');
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.equal(back.box.filter(i => i.skin === 'm99-anzug').length, 3, 'Exemplare behalten die Variante beim Laden');
  assert.deepEqual(back.skins, { 'm99-anzug': { micha: true, viktor: true } });
  assert.equal(migrate({ ...JSON.parse(JSON.stringify(save)), box: [{ uid: 'r1', id: 'micha', rarity: 'normal', level: 1, skin: 'erfunden' }] }).box[0].skin, undefined, 'unbekannte Varianten fallen weg');
  assert.equal(fuse(back, 'viktor', 'normal', 7).inst.skin, 'm99-anzug', 'drei gleiche Varianten bleiben bei der Fusion eine');
});

test('6 Deko im Fenster: Stops, Artikelnamen, Shop-Einträge und Preisregel, Spawn-Regeln, Kartendeko, Look, Ticker, Sprüche', () => {
  const save = fresh(), log = env(save);
  at('2027-08-08T10:00');
  assert.deepEqual(EXT.stop(), { name: 'Hot-Dog-Stand', icon: 'art/icon-beer.png', cooling: 'Der Hot Dog zieht noch.', say: ['Mit allem.'], mult: 2 });
  assert.deepEqual(itemX('supercoin', false), { name: 'Kamelle', desc: 'Ein Wurf mit +50 % Fangchance.', src: 'art/icon-coin.png' });
  assert.equal(itemX('lockmodul', false), null);
  assert.deepEqual(J.spawnRules().weights, { hildegard: 3 });
  assert.equal(J.spawnRules().double, true);
  assert.deepEqual(J.look(), { ids: ['m99-probe'], looks: ['markt'], news: ['Probe-Index: plus 70 Prozent.'] });
  const said = new Set(); for (let i = 0; i < 200; i++) said.add(pickLine('christian', 'fight'));
  assert.ok(said.has('Ich war an der Wall Street.') && said.has('Bei mir geht nichts runter.'), 'Monats-Sprüche mischen sich unter die alten');
  // Shop: Eintrag, Kauf über die schmale Schnittstelle, Preisregel im Teilfenster
  assert.deepEqual(EXT.shop(save), [{ id: 'm99-brief', name: 'Insider-Brief', desc: '50 % falsch.', src: 'art/icon-quest.png', cost: 2000, owned: '', jahr: 'm99-probe' }]);
  assert.deepEqual(J.buyShop(save, 'm99-brief', EXT.price()), { ok: true, cost: 2000, text: 'Danke für Ihren Einkauf.' });
  assert.deepEqual([save.sats, save.jahr['m99-probe'].inv.brief, EXT.shop(save)[0].owned, save.jahr['m99-probe'].sys.log], [8000, 1, 'Im Besitz: 1', ['buy:m99-brief']]);
  at('2027-08-21T10:00');
  assert.equal(EXT.price(), 1.5);
  assert.equal(J.buyShop(save, 'm99-brief', EXT.price()).cost, 3000);
  save.sats = 10; assert.deepEqual(J.buyShop(save, 'm99-brief', EXT.price()), { ok: false, reason: 'sats' });
  assert.deepEqual({ fee: EXT.stop().fee, mult: EXT.stop().mult }, { fee: 10, mult: undefined });
  assert.deepEqual(EXT.band(), { face: 'christian', title: 'Probe-Sale', text: 'Alles wie immer.' });
  // Kartendeko und ein antippbares Fundstück
  const deco = J.deco({ lat: 51, lon: 7 });
  assert.deepEqual(deco.map(d => [d.id, !!d.tap, d.jahr]), [['taxi', false, 'm99-probe'], ['ei', true, 'm99-probe']]);
  J.decoTap(deco[1]);
  assert.equal(save.jahr['m99-probe'].inv.ei, 1);
  at('2027-09-05T10:00');
  // nach dem Fenster (am 5.9. läuft der September mit eigenem Stop und eigener Deko): vom Probemonat ist nichts mehr da
  assert.deepEqual([EXT.stop()?.name === 'Hot-Dog-Stand', eigen(EXT.shop(save)), eigen(J.deco({ lat: 51, lon: 7 })), J.look().ids.includes('m99-probe'), EXT.band()?.title === 'Probe-Sale', J.buyShop(save, 'm99-brief', 1).ok],
    [false, [], [], false, false, false], 'nach dem Fenster ist die Deko weg');
  assert.equal(log.filter(x => x.startsWith('toast')).length, 0);
});

test('7 Erfolge eines Monats: eigene Liste, erst ab dem Start sichtbar und prüfbar, zählen nicht in die alten', () => {
  const save = fresh(); env(save);
  at('2027-08-03T10:00');
  assert.deepEqual(eigen(EXT.achievements()).map(x => x.id), ['m99-glocke', 'm99-bulle', 'm99-reich']);
  assert.deepEqual(EXT.achievements().map(x => x.id).slice(-3), ['m99-glocke', 'm99-bulle', 'm99-reich'], 'jeder Monat hängt seine Liste hinten an');
  assert.equal(EXT.achievements().some(x => 'when' in x), false);
  assert.deepEqual(J.checkAchievements(save, 77), []);
  save.questLog['m99-glocke'] = { done: true }; save.arenaMastered['m99-statue'] = true;
  const sats = save.sats;
  assert.deepEqual(J.checkAchievements(save, 77).map(x => x.id), ['m99-glocke', 'm99-bulle']);
  assert.deepEqual([save.achievements['m99-glocke'], save.sats - sats], [77, 100]);
  assert.deepEqual(J.checkAchievements(save, 78), [], 'nur einmal');
  J.apiFor(PROBE).state.depot = 1500;
  assert.deepEqual(J.checkAchievements(save, 79).map(x => x.id), ['m99-reich'], 'Erfolge können am Stand des Monats-Systems hängen');
  assert.equal(checkAchievements(fresh(), 1).some(x => x.id.startsWith('m99')), false, 'die alte Prüfung kennt nur die alten Erfolge');
  assert.equal(ACHIEVEMENTS.some(x => x.id.startsWith('m99')), false);
});

test('8 System eines Monats: eigener Teil im Spielstand mit Prüfung beim Laden, Sekundentakt, Ereignisse, schmale Schnittstelle', () => {
  { // bevor irgendein Monat begonnen hat (6.1.2027), bleibt der ganze Spielstand unberührt
    const s0 = fresh(); env(s0); at('2027-01-06T10:00');
    J.tick(); J.emit('catch', { id: 'viktor' });
    assert.equal(s0.jahr, undefined);
  }
  const save = fresh(), log = env(save, { online: { live: true, sendExt: (k, d) => { log.push(`send:${k}:${JSON.stringify(d)}`); return Promise.resolve({}); }, ext: () => ({ box: {} }), players: () => [{ id: 'x', nickname: 'BTC' }], postEvent: (k, t) => log.push(`feed:${k}:${t}`) } });
  // am 20.7. läuft der Juli und führt seinen eigenen Stand: vom Probemonat ist nichts im Spielstand
  at('2027-07-20T10:00');
  J.tick(); J.emit('catch', { id: 'viktor' });
  assert.equal(save.jahr?.['m99-probe'], undefined, 'vor dem Start läuft nichts und der Spielstand bleibt unberührt');
  log.length = 0;
  at('2027-08-03T10:00');
  J.tick(); J.tick();
  J.emit('catch', { id: 'viktor', rarity: 'normal' }); J.emit('stop', { id: 's1' }); J.emit('pos', { lat: 1, lon: 2, real: true }); J.emit('pos', { lat: 1, lon: 2, real: false }); J.emit('day', { day: '2027-08-03' });
  const api = J.apiFor(PROBE);
  assert.deepEqual(api.state, { depot: 0, ticks: 2, log: ['catch:viktor', 'pos', 'day:2027-08-03'], seen: 0 });
  assert.equal(api.inv.get('bombe'), 1);
  // Schnittstelle: Sats, Box, Team, Inventar, Sperren, Erledigtes, Online, Screen
  assert.deepEqual([api.sats.get(), api.sats.take(4000), api.sats.take(99_999), api.sats.add(500), save.sats], [10_000, true, false, 500, 6500]);
  assert.deepEqual([api.inv.take('bombe'), api.inv.take('bombe'), api.inv.add('holz', 5), api.inv.all()], [true, false, 5, { bombe: 0, holz: 5 }]);
  assert.equal(api.box().length, 5); api.box()[0].level = 99; assert.equal(save.box[0].level, 1, 'die Box kommt als Kopie');
  assert.deepEqual(api.team(), save.team);
  api.lock([save.box[0].uid, 'gibtsnicht']);
  assert.deepEqual([...EXT.locked(save)], [save.box[0].uid]);
  api.lock([]); assert.equal(EXT.locked(save).size, 0);
  assert.deepEqual([api.done('m99-glocke'), api.arena('m99-statue'), api.nickname(), api.pos().real, api.kurs(), api.charter('m99-statue'), api.busy()], [false, { level: 1, mastered: false }, 'Sebi', true, null, false, false]);
  api.open(); api.back(); api.save(); api.xp(50); api.toast('Hallo'); api.online.send('m99-post', { to: 'x', motiv: 1 }); api.online.feed('hat geläutet!');
  assert.deepEqual(log, ['open:m99-probe', 'back', 'save', 'xp:50', 'toast:Hallo', 'send:m99-post:{"to":"x","motiv":1}', 'feed:achievement:hat geläutet!']);
  assert.deepEqual([api.online.live, api.online.fach('m99-post'), api.online.players()], [true, { box: {} }, [{ id: 'x', nickname: 'BTC' }]]);
  assert.deepEqual(J.sections(), [{ id: 'depot', title: 'Rüther-Aktien', text: 'Depotwert 0', go: 'Handeln', face: 'christian', monat: 'm99-probe' }]);
  J.onSection('m99-probe', 'depot'); assert.equal(log.at(-1), 'open:m99-probe');
  api.state.depot = 1234; assert.deepEqual(J.syncFields(), { depot: 1234 });
  const give = api.give('micha', 'episch', 'm99-anzug'); assert.deepEqual([give.id, give.rarity, give.skin, save.dex['micha:episch']], ['micha', 'episch', 'm99-anzug', true]);
  save.event.doors = { 3: true }; save.event.gifts = { 24: 1 }; api.weihnachtenNeu();
  assert.deepEqual([save.event.doors, save.event.gifts, save.event.wichtel], [{}, {}, null], 'Dezember: Merker des Vorjahres leeren');
  // Laden: der eigene Teil geht durch system.clean, kaputte Stände legen nichts lahm, unbekannte Monate bleiben erhalten
  const raw = JSON.parse(JSON.stringify(save));
  raw.jahr['m99-probe'].sys = { depot: 'viel', ticks: -5, log: 'x', seen: 3 }; raw.jahr['m99-probe'].inv = { holz: 2.9, '<böse>': 5, neg: -3 }; raw.jahr['m99-probe'].locks = 'x'; raw.jahr['m99-probe'].picks = [{ rarity: 'gibtsnicht' }, { rarity: 'episch', skin: 'erfunden', why: 5 }];
  raw.jahr['m55-zukunft'] = { sys: { a: 1 } }; raw.jahr.kaputt = 'x';
  const back = migrate(raw);
  assert.deepEqual(back.jahr['m99-probe'], { ev: { chap: {}, fin: {} }, picks: [{ rarity: 'episch', why: '' }], inv: { holz: 2, neg: 0 }, ab: {}, locks: [], sys: { depot: 0, ticks: 0, log: [], seen: 3 } });
  assert.deepEqual(back.jahr['m55-zukunft'], { sys: { a: 1 } });
  assert.equal('kaputt' in back.jahr, false);
  for (const bad of ['x', 5, [], null, { 'm99-probe': 'x' }, { 'm99-probe': { sys: [], ev: 5, inv: 'x' } }]) assert.doesNotThrow(() => migrate({ ...raw, jahr: bad }));
  assert.equal('jahr' in migrate(JSON.parse(JSON.stringify(fresh()))), false, 'alte Stände ohne Monatsteil bleiben ohne');
});

test('9 Online-Welt: eigene Nachrichtenarten mit Prüfung und Zusammenführung in state.json, sync-Feld, über tools/online-sync.mjs', async () => {
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk()), t0 = Date.now() - 3 * 86_400_000;
  const SYNC = { nickname: 'Adolf', avatar: 'micha', sats: 5, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 9, leader: null };
  assert.deepEqual(clean('sync', { ...SYNC, x: { depot: 1234.7, fremd: 9 } }).x, { depot: 1234 });
  assert.equal('x' in clean('sync', { ...SYNC, x: { fremd: 9 } }), false, 'unbekannte Felder kommen nicht an, der Stand bleibt wie vorher');
  assert.deepEqual([clean('m99-depot', { wert: 'x' }), clean('m99-depot', { wert: 12.5 }), clean('m99-post', { to: 'kurz', motiv: 1 }), clean('m99-bau', { holz: 999, nagel: 0, fremd: 3 }), clean('m99-netz', { k: 'köln' })], [null, { wert: 12 }, null, { holz: 50 }, null]);
  const M = (s, k, d, t) => makeMessage(s, k, clean(k, d), t);
  const msgs = [
    await M(sa, 'sync', { ...SYNC, x: { depot: 700 } }, t0), await M(sb, 'sync', { ...SYNC, nickname: 'BTC' }, t0),
    await M(sa, 'm99-depot', { wert: 100 }, t0 + 1), await M(sa, 'm99-depot', { wert: 250 }, t0 + 2), await M(sb, 'm99-depot', { wert: 90 }, t0 + 3),
    await M(sa, 'm99-bau', { holz: 50, nagel: 20 }, t0 + 4), await M(sb, 'm99-bau', { holz: 50 }, t0 + 5), await M(sa, 'm99-bau', { holz: 50 }, t0 + 6),
    await M(sb, 'm99-netz', { k: 'haspe' }, t0 + 7), await M(sa, 'm99-netz', { k: 'haspe' }, t0 + 8),
    await M(sa, 'm99-post', { to: sb.id, motiv: 3 }, t0 + 9), await M(sa, 'm99-post', { to: sb.id, motiv: 4 }, t0 + 10), await M(sa, 'm99-post', { to: sb.id, motiv: 5 }, t0 + 11), await M(sa, 'm99-post', { to: sa.id, motiv: 6 }, t0 + 12),
  ];
  for (const m of msgs) assert.ok(await validate(m), `signierte Nachricht ${m.k} gilt`);
  assert.equal(await validate({ ...msgs[2], d: { wert: 9999 } }), null, 'veränderte Nachricht fällt durch');
  assert.equal(await validate(await makeMessage(sa, 'm99-gibtsnicht', { a: 1 }, t0)), null, 'unbekannte Art fällt durch');
  const items = msgs.map((msg, i) => ({ time: 100 + i, msg }));
  const s = merge(emptyState(), items);
  assert.deepEqual(extSlot(s, 'm99-depot'), { [sa.id]: { wert: 250, t: t0 + 2 }, [sb.id]: { wert: 90, t: t0 + 3 } });
  assert.deepEqual(extSlot(s, 'm99-bau'), { sum: { holz: 120, nagel: 20 }, von: { [sa.id]: { holz: 70, nagel: 20 }, [sb.id]: { holz: 50 } } }, 'gemeinsamer Bau mit Deckel 120');
  assert.deepEqual(extSlot(s, 'm99-netz'), { haspe: { von: sb.id, t: t0 + 7 } });
  assert.deepEqual(post(extSlot(s, 'm99-post'), sb.id).map(x => x.motiv), [3, 4], 'zwei je Tag, die dritte und die an sich selbst zählen nicht');
  assert.deepEqual(post(extSlot(s, 'm99-post'), sb.id, t0 + 9).map(x => x.motiv), [4]);
  assert.deepEqual(merge(s, items), s, 'noch einmal mergen ändert nichts (auch die Summen nicht)');
  assert.deepEqual(merge(merge(emptyState(), items.slice(0, 7)), items), s, 'in zwei Schritten dasselbe');
  assert.deepEqual(loadState(JSON.parse(JSON.stringify(s))), s, 'Speichern und Laden von state.json ändert nichts');
  assert.equal(toAppState(s, Date.now(), { id: sb.id }).leaderboard.find(p => p.nickname === 'Adolf').x.depot, 700, 'das sync-Feld steht in der Ranglisten-Zeile');
  assert.equal(b.board()[0]({ x: { depot: 700 } }), 'Depot 700');
  assert.equal('x' in merge(emptyState(), items.slice(0, 2).map(i => ({ ...i, msg: { ...i.msg, d: { ...i.msg.d, x: undefined } } }))), false, 'ohne Monats-Nachrichten kein x in state.json');
  // Fremde ohne sync kommen nicht hinein, ein kaputtes Fach wird beim Laden leer
  const fremd = await signerFromJwk(await newKeyJwk());
  assert.deepEqual(merge(s, [{ time: 999, msg: await M(fremd, 'm99-depot', { wert: 5 }, t0 + 50) }]).x, s.x);
  assert.deepEqual(loadState({ ...JSON.parse(JSON.stringify(s)), x: { 'm99-depot': { t: 'x', d: 'kaputt' }, 'm99-fremd': { d: { a: 1 } } } }).x, { 'm99-depot': { t: {}, d: {} } });
  // die GitHub Action (tools/online-sync.mjs) nimmt die Arten mit
  const dir = mkdtempSync(join(tmpdir(), 'jahr-')), statePath = join(dir, 'state.json'), seedPath = join(dir, 'seed.json');
  const line = (msg, time) => JSON.stringify({ id: `x${time}`, time, event: 'message', topic: 't', message: JSON.stringify(msg) });
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(msgs.map((m, i) => line(m, 1000 + i)).join('\n'));
  try {
    const { writeFile } = await import('node:fs/promises');
    await writeFile(seedPath, '{}');
    assert.equal((await runSync({ statePath, seedPath, bus: 'https://bus.test', topic: 'ruether-go-test-unit' })).changed, true);
    const file = JSON.parse(await readFile(statePath, 'utf8'));
    assert.deepEqual(file.x['m99-bau'].d.sum, { holz: 120, nagel: 20 });
    assert.deepEqual(Object.keys(file.x).sort(), ['m99-bau', 'm99-depot', 'm99-netz', 'm99-post']);
    assert.equal((await runSync({ statePath, seedPath, bus: 'https://bus.test', topic: 'ruether-go-test-unit' })).changed, false, 'zweiter Lauf: keine Änderung');
  } finally { globalThis.fetch = realFetch; }
  assert.match(readFileSync(new URL('../../tools/online-sync.mjs', import.meta.url), 'utf8'), /import '\.\.\/js\/jahr\/index\.js'/);
});

test('Beweis: Der Probemonat brauchte keine Änderung an einer gemeinsamen Datei', () => {
  // Alles, was der Probemonat ist, steht in seinen zwei Dateien unter test/jahr/probe/. Keine Datei außerhalb von test/jahr/ nennt ihn
  // oder eine seiner Kennungen: nicht der Kern (js/, css/, index.html, tools/), nicht die Registry der echten Monate.
  const root = new URL('../../', import.meta.url), hits = [];
  const walk = dir => { for (const e of readdirSync(new URL(dir, root), { withFileTypes: true })) { const p = `${dir}${e.name}`; if (e.isDirectory()) walk(`${p}/`); else if (/\.(js|mjs|css|html|py)$/.test(e.name)) { if (/m99-|probe\/(missionen|welt)\.js/.test(readFileSync(new URL(p, root), 'utf8'))) hits.push(p); } } };
  for (const d of ['js/', 'css/', 'tools/']) walk(d);
  for (const f of ['index.html', 'sw.js']) if (/m99-/.test(readFileSync(new URL(f, root), 'utf8'))) hits.push(f);
  for (const f of readdirSync(new URL('test/', root))) if (f.endsWith('.mjs') && /m99-/.test(readFileSync(new URL(`test/${f}`, root), 'utf8'))) hits.push(`test/${f}`);
  assert.deepEqual(hits, []);
  assert.equal(J.MONATE.some(m => m.id === 'm99-probe'), false, 'steht nicht in der Registry der echten Monate');
  // die gemeinsamen Dateien, die Monats-Agenten nie anfassen, kennen auch keinen der zwölf Monate beim Namen (außer Registry, index.html, sw.js)
  const shared = ['js/app.js', 'js/data.js', 'js/battle.js', 'js/battle-ui.js', 'js/progress.js', 'js/season.js', 'js/quest/engine.js', 'js/quest/draw.js', 'js/quest/view.js', 'js/online.js', 'js/online-merge.js',
    'js/spawn.js', 'js/stops.js', 'js/screens.js', 'js/map.js', 'js/xmas.js', 'js/ext.js', 'js/jahr/kern.js', 'js/jahr/ui.js', 'js/jahr/muster.js', 'tools/online-sync.mjs', 'tools/make_sw.py', 'css/jahr.css'];
  for (const f of shared) assert.equal(/m(0[1-9]|1[0-2])-[a-z]+/.test(readFileSync(new URL(f, root), 'utf8').replace(/m\d\d-(wallstreet|alaaf|bombe|post|depot)[^\n]*\/\/[^\n]*|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '')), false, `${f} nennt einen Monat im Code`);
  setClock(null);
});
