// Hagener Summer Splash, Agent A: Termine, Freischaltung und Belohnungen des Events (gegen den echten Rahmen js/jahr/kern.js), dazu das
// Tretboot-Rennen als Quest-Rennen der Lobby (Notausgang-Blöcke in js/lobby.js und js/app.js, siehe docs/jahr/m07-splash-a.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS, RUETHER_BY_ID } from '../../js/data.js';
import { emptySaveV3, catchReward, questSats, migrate } from '../../js/progress.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { MISSIONS, pickSetup } from '../../js/quest/missions.js';
import { createQuest, tick, questSummary } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { raceWinner } from '../../js/quest/race.js';

const MON = J.monat('m07-splash'), A = MON.a, EV = A.events[0];
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 0;
  return s;
}
const env = save => J.setEnv({ getSave: () => save, persist() {}, toast() {}, popup: async () => null, sfx() {}, haptic() {}, xp() {}, open() {}, back() {}, busy: () => false, online: null, pos: () => ({ lat: 51, lon: 7, real: true }) });
const OK = { result: 'success', score: 0 };
const sichtbar = save => J.eventView(save, MON, EV).chapters.flatMap(c => c.missions.map(q => `${q.id}:${q.state}`));
const TERMINE = [['m07-rutsche', '2027-07-01'], ['m07-sale', '2027-07-05'], ['m07-nass', '2027-07-10'], ['m07-bierdusche', '2027-07-15'], ['m07-aqua', '2027-07-20'], ['m07-tretboot', '2027-07-25'], ['m07-splash', '2027-07-31']];

test('m07 Event: ein Event mit vier Kapiteln und den sieben Missionen des Plans, Termine wie abgenommen', () => {
  assert.equal(A.events.length, 1);
  assert.deepEqual([EV.id, EV.title, EV.face], ['m07-fest', 'Hagener Summer Splash', 'hildegard']);
  assert.deepEqual(Object.entries(EV.missions).map(([id, d]) => [id, d.from]), TERMINE);
  assert.deepEqual(EV.chapters.map(c => [c.id, c.missions]), [['aufbau', ['m07-rutsche', 'm07-sale']], ['hagen', ['m07-nass', 'm07-bierdusche']], ['see', ['m07-aqua', 'm07-tretboot']], ['eroeffnung', ['m07-splash']]]);
  assert.deepEqual(A.missions.map(q => q.name), ['Die Rutsche', 'Wasserpistolen-Sale', 'Nicht nass werden', 'Die Bierdusche', 'Aqua-Kieser', 'Tretboot-Rennen', 'Der große Splash']);
  // alle in Hagen, keine verlangt einen echten Ort oder eine Uhrzeit: keine Koordinaten, keine Dauer-Mission, Termine ohne Uhrzeit
  for (const q of A.missions) { assert.match(q.place, /Hagen|Hüttenberg|Hengsteysee/); assert.ok(q.lat == null && q.lon == null); }
  for (const d of Object.values(EV.missions)) assert.ok(!d.hq && /^2027-07-\d\d$/.test(d.from) && !d.to);
  // Besetzung: Hildegard und Micha fest, Micha, Viktor und Christian solo, am See freie Wahl, im Boot einer, im Finale bis zu vier ohne Hildegard
  const regel = id => J.teamRule(EV.missions[id]);
  assert.deepEqual(regel('m07-rutsche').fixed, ['hildegard', 'micha']);
  assert.deepEqual(['m07-sale', 'm07-nass', 'm07-bierdusche'].map(id => [regel(id).fixed, EVENT_BY_ID[id].solo]), [[['micha'], 'micha'], [['viktor'], 'viktor'], [['christian'], 'christian']]);
  assert.deepEqual([regel('m07-aqua').min, regel('m07-aqua').max, regel('m07-aqua').fixed], [1, 3, null]);
  assert.deepEqual([regel('m07-tretboot').max, EVENT_BY_ID['m07-tretboot'].units], [1, 1]);
  assert.deepEqual([regel('m07-splash').max, regel('m07-splash').exclude, EVENT_BY_ID['m07-splash'].units], [4, ['hildegard'], 4]);
  for (const id of ['m07-rutsche', 'm07-aqua', 'm07-splash']) assert.equal(EVENT_BY_ID[id].solo, undefined);
});

test('m07 Event: vor dem 1.7. ist nichts sichtbar, jede Mission erscheint an ihrem Termin, nach dem 31.7. bleibt nur die Nachfrist des Finales, am 4.8. ist das Event weg und das Erspielte bleibt', () => {
  const save = fresh(); env(save);
  at('2027-06-30T23:59');
  assert.equal(J.eventVisible(MON, EV), false);
  assert.deepEqual(TERMINE.map(([id]) => J.missionState(save, MON, EV, id)), Array(7).fill('hidden'));
  assert.deepEqual(EXT.hq().filter(q => q.id.startsWith('m07-')), [], 'nichts vom Juli in der Haunebu-Liste');
  TERMINE.forEach(([id, tag], i) => {
    at(`${tag}T00:00`);
    assert.equal(J.eventVisible(MON, EV), true);
    const ids = sichtbar(save).map(s => s.split(':')[0]);
    assert.deepEqual(ids, TERMINE.slice(0, i + 1).map(t => t[0]), `am ${tag} sichtbar`);
    if (i < 6) { const [next, nt] = TERMINE[i + 1]; setClock(new Date(+new Date(`${nt}T00:00`) - 60_000)); assert.equal(J.missionState(save, MON, EV, next), 'hidden', `${next} ist am Vorabend noch nirgends zu sehen`); }
  });
  at('2027-07-31T23:59');
  assert.equal(J.missionState(save, MON, EV, 'm07-splash'), 'locked');
  J.finishMission(save, 'm07-rutsche', OK);
  assert.equal(J.missionState(save, MON, EV, 'm07-splash'), 'open');
  // Nachfrist des Finales (nach: 3): Vom 1. bis zum 3.8. steht nur noch „Der große Splash“ da
  for (const t of ['2027-08-01T00:00', '2027-08-03T23:59']) { at(t); assert.deepEqual([J.eventVisible(MON, EV), sichtbar(save)], [true, ['m07-splash:open']], t); }
  at('2027-08-04T00:00');
  assert.equal(J.eventVisible(MON, EV), false);
  assert.deepEqual(TERMINE.map(([id]) => J.missionState(save, MON, EV, id)), Array(7).fill('hidden'));
  assert.equal(save.questLog['m07-rutsche'].done, true);
  assert.equal(save.jahr['m07-splash'].inv.bombe, 3);
  assert.equal(migrate(JSON.parse(JSON.stringify(save))).jahr['m07-splash'].inv.bombe, 3, 'übersteht Speichern und Laden');
});

test('m07 Event: das Finale ist gesperrt, bis die Rutsche liegt; sonst hängt keine Mission an einer anderen', () => {
  const save = fresh(); env(save);
  at('2027-07-31T12:00');
  assert.deepEqual(sichtbar(save), ['m07-rutsche:open', 'm07-sale:open', 'm07-nass:open', 'm07-bierdusche:open', 'm07-aqua:open', 'm07-tretboot:open', 'm07-splash:locked']);
  assert.deepEqual(Object.entries(EV.missions).filter(([, d]) => d.needs).map(([id, d]) => [id, d.needs]), [['m07-splash', ['m07-rutsche']]]);
  assert.match(EV.missions['m07-splash'].lock, /Die Rutsche/);
  J.finishMission(save, 'm07-rutsche', { result: 'fail', score: 0 });
  assert.equal(J.missionState(save, MON, EV, 'm07-splash'), 'locked', 'Scheitern schaltet nichts frei');
  J.finishMission(save, 'm07-rutsche', OK);
  assert.deepEqual(sichtbar(save).filter(s => /rutsche|splash/.test(s)), ['m07-rutsche:done', 'm07-splash:open']);
});

test('m07 Event: Belohnungen je Mission (einmalig und fürs Wiederholen), Material für die Wasserbomben, Kapitel, Abschluss', () => {
  const save = fresh(); env(save);
  at('2027-07-31T12:00');
  const view = J.eventView(save, MON, EV);
  assert.deepEqual(view.chapters.flatMap(c => c.missions.map(q => [q.sats, q.again])), [...Array(6).fill([4000, 400]), [12_000, 1200]]);
  assert.deepEqual(TERMINE.map(([id]) => questSats(id)), [...Array(6).fill({ coin: 0, base: 400, done: 0 }), { coin: 0, base: 1200, done: 0 }]);
  const inv = () => ({ ...save.jahr?.['m07-splash']?.inv });
  const spiele = id => { const s0 = save.sats, r = J.finishMission(save, id, OK, rng(5)); return { sats: save.sats - s0, first: r.first, titel: r.gained.map(g => g.title), zeilen: r.gained.flatMap(g => g.lines), r }; };
  // Kapitel 1: Aufbau
  let x = spiele('m07-rutsche');
  assert.deepEqual([x.sats, x.first, x.titel, x.zeilen], [4000, true, ['Die Rutsche'], ['+3 Wasserbomben']]);
  assert.deepEqual(spiele('m07-rutsche').sats, 400, 'Wiederholen zahlt 10 %');
  assert.deepEqual(inv(), { bombe: 3 }, 'einmalige Belohnung nur einmal');
  const box = save.box.length;
  x = spiele('m07-sale');
  assert.deepEqual([x.sats, x.titel], [4000, ['Wasserpistolen-Sale', 'Kapitel geschafft: Aufbau']]);
  assert.equal(save.box.length, box + 1, 'Kapitel 1: ein epischer Rüther');
  assert.equal(save.box.at(-1).rarity, 'episch');
  assert.ok([undefined, 'splash'].includes(save.box.at(-1).skin), 'mit der Splash-Variante, sobald Agent B sie angelegt hat');
  // Kapitel 2: Ganz Hagen wird nass
  x = spiele('m07-nass');
  assert.deepEqual([x.sats, x.zeilen], [4000, ['+1 Schirme']]);
  const coins = save.items?.supercoin || 0;
  x = spiele('m07-bierdusche');
  assert.deepEqual([x.sats, x.titel], [4000, ['Die Bierdusche', 'Kapitel geschafft: Ganz Hagen wird nass']]);
  assert.deepEqual(inv(), { bombe: 9, schirm: 2 });
  assert.ok(x.zeilen.includes('+2 Super-Münzen') && (save.items?.supercoin || 0) >= coins, 'Kapitel 2: zwei Super-Münzen und ein Schirm');
  // Kapitel 3: Am Hengsteysee
  x = spiele('m07-aqua');
  assert.deepEqual([x.sats, x.zeilen], [4000, ['+1 Schirme']]);
  x = spiele('m07-tretboot');
  assert.deepEqual([x.sats, x.titel], [4000, ['Tretboot-Rennen', 'Kapitel geschafft: Am Hengsteysee']]);
  assert.deepEqual(inv(), { bombe: 17, schirm: 3 });
  assert.equal(J.pendingPick(save), null);
  // Finale und Abschluss: legendärer Rüther nach Wahl
  x = spiele('m07-splash');
  assert.deepEqual([x.sats, x.titel], [12_000, ['Hagener Summer Splash: alles geschafft']]);
  assert.equal(x.r.gained.at(-1).final, true);
  const p = J.pendingPick(save);
  assert.deepEqual({ monat: p.monat, rarity: p.pick.rarity, n: p.options.length }, { monat: 'm07-splash', rarity: 'legendaer', n: 5 });
  const inst = J.claimPick(save, 'm07-splash', 'hildegard');
  assert.deepEqual([inst.id, inst.rarity], ['hildegard', 'legendaer']);
  assert.equal(save.sats, 6 * 4000 + 12_000 + 400);
  const v2 = J.eventView(save, MON, EV);
  assert.deepEqual({ done: v2.done, total: v2.total, fin: v2.final.got, chap: v2.chapters.map(c => c.got) }, { done: 7, total: 7, fin: true, chap: [true, true, true, false] });
  assert.equal(spiele('m07-splash').sats, 1200);
  assert.equal(J.pendingPick(save), null, 'der Abschluss kommt nur einmal');
  // Belohnungen nennen nur die Variante und das Material aus der Tabelle „Feste Kennungen“
  const text = JSON.stringify(EV);
  assert.deepEqual([...new Set(text.match(/"skin":"[^"]+"/g))], ['"skin":"splash"']);
  assert.deepEqual([...new Set((text.match(/"give":\{"[a-z]+"/g) || []).map(s => s.slice(9, -1)))].sort(), ['bombe', 'schirm']);
});

test('m07 Event: ein Durchlauf mit der echten Engine wird über den Rahmen verbucht (Sale, Micha solo)', () => {
  const save = fresh(); env(save);
  at('2027-07-05T10:00');
  const m = EVENT_BY_ID['m07-sale'], l = m.layouts[0];
  const st = createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[0].id, mirror: false, seed: 7 }, team: [makeFighter(RUETHER_BY_ID.micha)], rng: rng(3) });
  const idle = u => !u.busy && !u.intent && !u.path.length && !u.held, kunden = ['a', 'b', 'c', 'd', 'e'].map(c => st.objs.find(o => o.ch === c)), lager = st.objs.filter(o => o.ch === 'l');
  let last = -1e9;
  while (!st.over && st.time < 600_000) {
    const u = st.units[0], cmds = [], o = kunden.find(k => !k.count);
    if (o && idle(u) && st.time - last >= 1000) { last = st.time; cmds.push({ type: 'interact', unit: 0, obj: (u.thing === 'karton' ? o : lager.slice().sort((p, q) => Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y))[0]).id }); }
    tick(st, 50, cmds);
  }
  const sum = questSummary(st);
  assert.equal(sum.result, 'success');
  const r = J.finishMission(save, 'm07-sale', sum);
  assert.deepEqual([r.first, r.reward.sats, save.sats, save.questLog['m07-sale'].done, save.jahr['m07-splash'].inv.bombe], [true, 4000, 4000, true, 3]);
});

// ---------- Tretboot-Rennen als Quest-Rennen (Notausgang in js/lobby.js und js/app.js) ----------
function fakeEl() {
  const kids = new Map();
  return { classList: { toggle() {}, add() {}, remove() {}, contains: () => false }, style: {}, dataset: {}, children: [], firstChild: null,
    querySelector: sel => (kids.has(sel) ? kids.get(sel) : kids.set(sel, fakeEl()).get(sel)), querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, appendChild() {}, remove() {}, setAttribute() {}, focus() {} };
}
globalThis.document ??= { getElementById: () => fakeEl(), querySelector: () => fakeEl(), createElement: () => fakeEl(), addEventListener() {}, hidden: false };
globalThis.location ??= { search: '?slot=1' };
const { cleanStart, raceExtra } = await import('../../js/lobby.js');

test('m07 Tretboot-Rennen: steht vom 25.7. bis 31.7. in der Rennen-Liste der Lobby, vorher und danach nirgends, nie im Koop', () => {
  const boot = EVENT_BY_ID['m07-tretboot'], pick = id => ({ uid: `u-${id}`, id, rarity: 'selten', level: 5, loadout: null });
  assert.deepEqual(boot.race, { from: '2027-07-25', to: '2027-07-31' }, 'Zeitraum = Termin der Mission bis Monatsende');
  assert.equal(boot.race.from, EV.missions['m07-tretboot'].from);
  const startMsg = (mode = 'race') => ({ t: 'start', mode, missionId: 'm07-tretboot', setup: pickSetup(boot, () => 0.3), seed: 5, teams: { host: [pick('christian')], guest: [pick('viktor')] }, names: { host: { name: 'Adolf', avatar: 'micha' }, guest: { name: 'BTC', avatar: 'christian' } } });
  for (const [zeit, da] of [['2027-07-24T23:59', false], ['2027-07-25T00:00', true], ['2027-07-28T15:00', true], ['2027-07-31T23:59', true], ['2027-08-01T00:00', false], ['2026-12-22T12:00', false], ['2028-07-26T12:00', false]]) {
    at(zeit);
    assert.deepEqual(raceExtra().map(m => m.id), da ? ['m07-tretboot'] : [], `Liste am ${zeit}`);
    const g = cleanStart(startMsg());
    assert.equal(g?.mission?.id ?? null, da ? 'm07-tretboot' : null, `Start am ${zeit}`);
    assert.equal(cleanStart(startMsg('coop')), null, 'kein Koop mit Event-Missionen');
  }
  at('2027-07-26T12:00');
  const g = cleanStart(startMsg());
  assert.deepEqual([g.mode, g.setup.layoutId, g.setup.mirror, g.names.host.name, g.names.guest.name], ['race', 'see', false, 'Adolf', 'BTC']);
  assert.equal(cleanStart({ ...startMsg(), setup: { layoutId: 'see', variantId: 'gibtsnicht' } }), null);
  assert.equal(cleanStart({ ...startMsg(), missionId: 'm07-nass' }), null, 'andere Monats-Missionen bleiben draußen');
  // die Haunebu-Missionen stehen weiter wie vorher in der Liste; keine alte Mission trägt das Feld
  assert.equal(MISSIONS.some(m => m.race), false);
  assert.equal(cleanStart({ ...startMsg(), missionId: 'camping', setup: pickSetup(MISSIONS.find(m => m.id === 'camping'), () => 0.5) }).mission.id, 'camping');
  assert.deepEqual(Object.values(EVENT_BY_ID).filter(m => m.race).map(m => m.id).filter(id => id.startsWith('m07')), ['m07-tretboot']);
});

test('m07 Tretboot-Rennen: beide fahren dieselbe Strecke, wer schneller alle Bojen hat, gewinnt; gebucht wird wie im Event-Screen', () => {
  at('2027-07-26T12:00');
  const boot = EVENT_BY_ID['m07-tretboot'], setup = { layoutId: 'see', variantId: 'flaute', mirror: false, seed: 9 };
  const fahre = (wer, pause) => {
    const st = createQuest({ mission: boot, setup, team: [makeFighter(RUETHER_BY_ID[wer])], rng: rng(9), maxUnits: boot.units });
    const idle = u => !u.busy && !u.intent && !u.path.length && !u.held, bojen = st.objs.filter(o => o.ch === 'o'); let last = -1e9;
    while (!st.over && st.time < 400_000) {
      const u = st.units[0], frei = bojen.filter(o => !o.count), cmds = [];
      if (frei.length && idle(u) && st.time - last >= pause) { last = st.time; cmds.push({ type: 'interact', unit: 0, obj: frei.sort((p, q) => Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y))[0].id }); }
      tick(st, 50, cmds);
    }
    return questSummary(st);
  };
  const adolf = fahre('christian', 300), btc = fahre('christian', 5000);
  console.log(`  Rennen: Adolf ${Math.round(adolf.timeMs / 1000)} s, BTC ${Math.round(btc.timeMs / 1000)} s (${btc.result})`);
  assert.deepEqual([adolf.result, btc.result], ['success', 'success']);
  assert.ok(adolf.timeMs < btc.timeMs);
  assert.equal(raceWinner(adolf, btc), 'a', 'gleiche Punkte, beide im Ziel: die kürzere Zeit gewinnt');
  assert.equal(raceWinner(adolf, { result: 'fail', score: adolf.score, timeMs: 1 }), 'a', 'wer Stefan vorlässt, verliert auch gegen den anderen Spieler');
  // Buchung: js/app.js endTogetherQuest ruft für Monats-Missionen finishMission (Erstbelohnung, Kapitel), nicht questResult allein
  const save = fresh(); env(save);
  assert.ok(J.findMission('m07-tretboot') && !J.findMission('camping'));
  const r = J.finishMission(save, 'm07-tretboot', adolf);
  assert.deepEqual([r.first, r.reward.sats, save.jahr['m07-splash'].inv.bombe], [true, 4000, 3]);
  const app = readFileSync(new URL('../../js/app.js', import.meta.url), 'utf8'), lobby = readFileSync(new URL('../../js/lobby.js', import.meta.url), 'utf8');
  assert.match(app, /\/\/ >>> jahr:m05-mai-a[\s\S]*?JAHR\.finishMission\(save, t\.mission\.id, summary\);[\s\S]*?\/\/ <<</);
  assert.match(lobby, /\/\/ >>> jahr:m05-mai-a[\s\S]*?export const raceExtra[\s\S]*?\/\/ <<</);
  assert.doesNotMatch(lobby.replace(/\/\/[^\n]*/g, ''), /m07|tretboot/i, 'der Block ist allgemein: kein Monat im Code der Lobby');
  setClock(null);
});
