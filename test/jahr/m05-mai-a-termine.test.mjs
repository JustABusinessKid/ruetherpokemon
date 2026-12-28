// Mai 2027, Agent A: Termine, Freischaltung und Belohnungen des Events „Bollerwagen & Maibaum“, dazu das Bollerwagen-Rennen im
// vorhandenen Quest-Rennen der Lobby (Notausgang in js/lobby.js, Buchung über finishMission wie in js/app.js endTogetherQuest).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import a from '../../js/jahr/m05-mai/missionen.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS } from '../../js/data.js';
import { emptySaveV3, catchReward, questSats } from '../../js/progress.js';
import { MISSIONS, pickSetup } from '../../js/quest/missions.js';
import { raceWinner, RACE } from '../../js/quest/race.js';

// Ersatz-DOM wie in test/lobby.test.mjs: ui.js greift beim Laden zu
const fakeEl = () => ({ classList: { toggle() {}, add() {}, remove() {}, contains: () => false }, style: {}, dataset: {}, children: [], querySelector: () => fakeEl(), querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, appendChild() {}, remove() {}, setAttribute() {}, focus() {} });
globalThis.document ??= { getElementById: () => fakeEl(), querySelector: () => fakeEl(), createElement: () => fakeEl(), addEventListener() {}, hidden: false };
globalThis.location ??= { search: '' };
const { raceExtra, cleanStart } = await import('../../js/lobby.js');

const MAI = J.monat('m05-mai'), EV = a.events[0];
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 0;
  J.setEnv({ getSave: () => s, persist() {}, toast() {}, popup: async () => null, sfx() {}, haptic() {}, xp() {}, open() {}, back() {}, busy: () => false, online: null, pos: () => ({ lat: 51, lon: 7, real: true }) });
  return s;
}
const sicht = save => J.eventView(save, MAI, EV).chapters.flatMap(c => c.missions.map(q => `${q.id.slice(4)}:${q.state}`));
const ok = { result: 'success', score: 1, alarmFree: false };

test('Mai A: ein Event mit vier Kapiteln, jede Mission genau einmal, Kennungen laut Tabelle „Feste Kennungen“', () => {
  assert.equal(a.events.length, 1);
  assert.deepEqual([EV.id, EV.title, EV.from, EV.to], ['m05-tour', 'Bollerwagen & Maibaum', undefined, undefined], 'Fenster des Events = Fenster des Monats');
  assert.deepEqual([MAI.from, MAI.to], ['2027-05-01', '2027-05-31']);
  assert.deepEqual(Object.keys(EV.missions), ['m05-maibaum', 'm05-kundgebung', 'm05-panne', 'm05-muttertag', 'm05-rennen', 'm05-leergut', 'm05-herrentag']);
  assert.deepEqual(EV.chapters.map(c => [c.id, c.title, c.missions]), [
    ['k1', 'Tag der Arbeit', ['m05-maibaum', 'm05-kundgebung']], ['k2', 'Vatertag und Muttertag', ['m05-panne', 'm05-muttertag']],
    ['k3', 'Pfingsten', ['m05-rennen', 'm05-leergut']], ['k4', 'Herrentag', ['m05-herrentag']]]);
  // Termine laut Plan: 1.5. Tag der Arbeit, 9.5. Muttertag, 16.5. Pfingsten, 31.5. Finale; Panne (Vatertag 6.5.) und Leergut (22.5.) eigene Entscheidung
  assert.deepEqual(Object.values(EV.missions).map(d => d.from), ['2027-05-01', '2027-05-01', '2027-05-06', '2027-05-09', '2027-05-16', '2027-05-22', '2027-05-31']);
  assert.deepEqual(Object.values(EV.missions).map(d => d.sats), [4000, 4000, 4000, 4000, 4000, 4000, 12_000]);
  for (const id of Object.keys(EV.missions)) assert.deepEqual(questSats(id), { coin: 0, base: EV.missions[id].sats / 10, done: 0 }, `${id}: Wiederholung zahlt 10 %`);
  assert.deepEqual(a.abilities, {}, 'der Mai-Plan nennt keine Event-Fähigkeit');
  assert.equal(a.kalender, undefined);
});

test('Mai A: vor dem 1.5. ist nichts zu sehen, jede Mission erscheint an ihrem Termin, nach dem 31.5. bleibt nur die Nachfrist des Finales, am 4.6. ist das Event weg', () => {
  const save = fresh();
  at('2027-04-30T23:59');
  assert.deepEqual([J.zeit(MAI).aktiv, J.eventVisible(MAI, EV), sicht(save)], [false, false, []]);
  for (const id of Object.keys(EV.missions)) assert.equal(J.missionState(save, MAI, EV, id), 'hidden', id);
  at('2027-05-01T00:00');
  assert.deepEqual([J.zeit(MAI).aktiv, J.eventVisible(MAI, EV)], [true, true]);
  assert.deepEqual(sicht(save), ['maibaum:open', 'kundgebung:open']);
  at('2027-05-05T23:59'); assert.deepEqual(sicht(save), ['maibaum:open', 'kundgebung:open']);
  at('2027-05-06T00:00'); assert.deepEqual(sicht(save), ['maibaum:open', 'kundgebung:open', 'panne:open'], 'Vatertag');
  at('2027-05-08T23:59'); assert.equal(J.missionState(save, MAI, EV, 'm05-muttertag'), 'hidden');
  at('2027-05-09T08:00'); assert.deepEqual(sicht(save).slice(2), ['panne:open', 'muttertag:open'], 'Muttertag');
  at('2027-05-15T23:59'); assert.equal(J.missionState(save, MAI, EV, 'm05-rennen'), 'hidden');
  at('2027-05-16T00:00'); assert.equal(J.missionState(save, MAI, EV, 'm05-rennen'), 'locked', 'Pfingsten: das Rennen ist da, aber der Wagen ist noch kaputt');
  at('2027-05-21T23:59'); assert.equal(J.missionState(save, MAI, EV, 'm05-leergut'), 'hidden');
  at('2027-05-22T00:00'); assert.equal(J.missionState(save, MAI, EV, 'm05-leergut'), 'locked');
  at('2027-05-30T23:59'); assert.equal(J.missionState(save, MAI, EV, 'm05-herrentag'), 'hidden');
  at('2027-05-31T00:00');
  assert.deepEqual(sicht(save), ['maibaum:open', 'kundgebung:open', 'panne:open', 'muttertag:open', 'rennen:locked', 'leergut:locked', 'herrentag:locked']);
  at('2027-05-31T23:59'); assert.equal(J.eventVisible(MAI, EV), true, 'der 31.5. gehört ganz dazu');
  // Nachfrist des Finales (nach: 3). Ohne die Panne ist der Herrentag gesperrt, und was gesperrt ist, zeigt die Nachfrist nicht
  at('2027-06-01T00:00');
  assert.deepEqual([J.zeit(MAI).aktiv, J.zeit(MAI).vorbei, J.zeit(MAI).nach, J.eventVisible(MAI, EV), sicht(save)], [false, true, true, true, []]);
  save.questLog['m05-panne'] = { done: true };
  for (const t of ['2027-06-01T00:00', '2027-06-03T23:59']) { at(t); assert.deepEqual(sicht(save), ['herrentag:open'], t); }
  at('2027-06-04T00:00');
  assert.deepEqual([J.zeit(MAI).aktiv, J.zeit(MAI).vorbei, J.zeit(MAI).nach, J.eventVisible(MAI, EV), sicht(save)], [false, true, false, false, []]);
});

test('Mai A: Freischaltung. Rennen, Leergut und Herrentag gibt es erst, wenn der Bollerwagen wieder rollt (Panne)', () => {
  const save = fresh();
  at('2027-05-31T12:00');
  const karte = id => J.eventView(save, MAI, EV).chapters.flatMap(c => c.missions).find(q => q.id === id);
  for (const id of ['m05-rennen', 'm05-leergut', 'm05-herrentag']) {
    assert.deepEqual(EV.missions[id].needs, ['m05-panne'], id);
    assert.deepEqual([karte(id).state, karte(id).lock], ['locked', 'Erst muss der Bollerwagen wieder rollen: „Die Bollerwagen-Panne“.'], id);
  }
  for (const id of ['m05-maibaum', 'm05-kundgebung', 'm05-panne', 'm05-muttertag']) assert.equal(EV.missions[id].needs, undefined, `${id} ist frei`);
  // gescheitert schaltet nichts frei, geschafft schon
  J.finishMission(save, 'm05-panne', { result: 'fail', score: 0 });
  assert.equal(karte('m05-rennen').state, 'locked');
  J.finishMission(save, 'm05-panne', ok);
  assert.deepEqual(['m05-panne', 'm05-rennen', 'm05-leergut', 'm05-herrentag'].map(id => karte(id).state), ['done', 'open', 'open', 'open']);
});

test('Mai A: Besetzung je Mission (Team-Regel des Event-Screens)', () => {
  const regel = id => J.teamRule(EV.missions[id]);
  assert.deepEqual(regel('m05-maibaum'), { min: 1, max: 3, exclude: [], fixed: null, hint: '' });
  assert.deepEqual(regel('m05-kundgebung'), { min: 2, max: 3, exclude: ['ramona'], fixed: null, hint: 'Mindestens zwei. Ramona steht schon auf der Demo.' });
  assert.deepEqual(regel('m05-panne').fixed, ['micha']);
  assert.deepEqual(regel('m05-muttertag').fixed, ['christian', 'micha', 'ramona', 'viktor'], 'alle bringen Hildegard etwas, Hildegard selbst schläft');
  assert.deepEqual([regel('m05-rennen').exclude, regel('m05-rennen').max], [['hildegard'], 3]);
  assert.deepEqual(regel('m05-leergut').fixed, ['christian']);
  assert.deepEqual(regel('m05-herrentag').fixed, ['christian', 'micha', 'viktor']);
  // Karten im Event-Screen: Gesicht und Text
  at('2027-05-31T12:00');
  const karten = J.eventView(fresh(), MAI, EV).chapters.flatMap(c => c.missions);
  assert.deepEqual(karten.map(q => q.face), [null, 'viktor', 'micha', 'hildegard', 'micha', 'christian', 'hildegard']);
  assert.ok(karten.every(q => q.text.length > 20 && q.text.length < 160 && q.name && q.place));
});

test('Mai A: Belohnungen. 4.000 je Mission, 12.000 fürs Finale, danach 10 %; Kapitel und Abschluss genau einmal', () => {
  const save = fresh(), mitVariante = !!EXT.skins.vatertag; // die Variante legt Agent B an; fehlt sie noch, kommt der Rüther ohne Variante
  at('2027-05-31T12:00');
  const spiel = (id, sum = ok) => J.finishMission(save, id, sum, rng(5));
  // Jede geschaffte Mission zählt bei Agent B 3 km der Bollerwagen-Tour (js/jahr/m05-mai/b/tour.js STUFEN). Deren Stufen kommen obendrauf und
  // sind hier herausgerechnet: 5 km = 5.000 Sats und 2 Super-Münzen, 10 km = ein epischer Rüther, 20 km = ein Rüther nach Wahl.
  const tour = () => { const st = save.jahr?.[MAI.id]?.sys?.stufen || []; return { sats: st.includes(5) ? 5000 : 0, coins: st.includes(5) ? 2 : 0, box: st.includes(10) ? 1 : 0, wahl: st.includes(20) ? 1 : 0 }; };
  // scheitern zahlt nichts
  let r = spiel('m05-maibaum', { result: 'fail', score: 0 });
  assert.deepEqual([r.reward.sats, r.first, r.gained, save.sats], [0, false, [], 0]);
  // Kapitel 1: zwei Missionen, dann 2 Super-Münzen
  r = spiel('m05-maibaum');
  assert.deepEqual([r.reward.sats, r.first, r.gained.length, save.sats], [4000, true, 0, 4000]);
  const coins = (save.items.supercoin || 0) - tour().coins;
  r = spiel('m05-kundgebung');
  assert.deepEqual([r.reward.sats, r.gained.map(g => [g.title, g.lines])], [4000, [['Kapitel geschafft: Tag der Arbeit', ['+2 Super-Münzen']]]]);
  assert.equal(save.items.supercoin - tour().coins, coins + 2);
  // Wiederholung: 400, kein zweites Kapitel
  r = spiel('m05-maibaum');
  assert.deepEqual([r.reward.sats, r.first, r.gained.length, save.sats - tour().sats], [400, false, 0, 8400]);
  // Kapitel 2: epischer Rüther, zufällig, als Vatertags-Variante
  const box = save.box.length - tour().box;
  spiel('m05-panne');
  r = spiel('m05-muttertag');
  assert.deepEqual(r.gained.map(g => g.title), ['Kapitel geschafft: Vatertag und Muttertag']);
  assert.equal(save.box.length - tour().box, box + 1);
  assert.deepEqual([save.box.at(-1).rarity, save.box.at(-1).skin || null], ['episch', mitVariante ? 'vatertag' : null]);
  // Kapitel 3: 5.000 Sats
  spiel('m05-rennen');
  const s3 = save.sats;
  r = spiel('m05-leergut');
  assert.deepEqual([r.gained.map(g => [g.title, g.lines]), save.sats - s3], [[['Kapitel geschafft: Pfingsten', ['+5.000 Sats']]], 9000]);
  // Finale: 12.000, dazu der Abschluss: ein legendärer Rüther nach Wahl
  // die Wahl der 20-km-Stufe gehört der Tour: einlösen, damit pendingPick nur noch die Wahl des Events zeigt
  if (tour().wahl) { assert.equal(J.pendingPick(save).pick.why, 'Bollerwagen-Tour'); assert.ok(J.claimPick(save, 'm05-mai', 'viktor')); }
  assert.equal(J.pendingPick(save), null);
  const s4 = save.sats;
  r = spiel('m05-herrentag');
  assert.deepEqual([r.reward.sats, save.sats - s4, r.gained.map(g => g.title), r.gained[0].final], [12_000, 12_000, ['Bollerwagen & Maibaum: alles geschafft'], true]);
  const wahl = J.pendingPick(save);
  assert.deepEqual([wahl.monat, wahl.pick.rarity, wahl.pick.skin || null, wahl.options.length], ['m05-mai', 'legendaer', mitVariante ? 'vatertag' : null, mitVariante && EXT.skins.vatertag.only ? EXT.skins.vatertag.only.length : 5]);
  assert.ok(J.claimPick(save, 'm05-mai', 'hildegard'));
  assert.deepEqual([save.box.at(-1).id, save.box.at(-1).rarity, J.pendingPick(save)], ['hildegard', 'legendaer', null]);
  // alles zusammen: 6 × 4.000 + 12.000 + 5.000 (Kapitel 3) + 400 (eine Wiederholung)
  assert.equal(save.sats - tour().sats, 6 * 4000 + 12_000 + 5000 + 400);
  // noch einmal das Finale: 1.200, keine zweite Abschlussbelohnung
  r = spiel('m05-herrentag');
  assert.deepEqual([r.reward.sats, r.gained.length, J.pendingPick(save)], [1200, 0, null]);
  const v = J.eventView(save, MAI, EV);
  assert.deepEqual([v.done, v.total, v.final.got, v.chapters.map(c => c.got)], [7, 7, true, [true, true, true, false]]);
  // die Kennungen, die Agent B in done() nennen darf, stehen im Spielstand
  for (const id of Object.keys(EV.missions)) assert.equal(save.questLog[id].done, true, id);
});

test('Mai A: das Bollerwagen-Rennen steht vom 16.5. bis 31.5. im Quest-Rennen der Lobby (zwei Spieler, dieselbe Strecke), sonst nie', () => {
  const m = a.missions.find(q => q.id === 'm05-rennen');
  const ids = () => raceExtra().map(q => q.id);
  at('2027-05-15T23:59'); assert.deepEqual(ids(), [], 'vor Pfingsten kennt die Lobby das Rennen nicht');
  at('2027-05-16T00:00'); assert.deepEqual(ids(), ['m05-rennen']);
  at('2027-05-31T23:59'); assert.deepEqual(ids(), ['m05-rennen']);
  at('2027-06-01T00:00'); assert.deepEqual(ids(), [], 'nach dem Mai nicht mehr');
  assert.ok(!MISSIONS.some(q => q.id === 'm05-rennen'), 'die Haunebu-Quests bleiben, wie sie sind');
  // Start des Hosts beim Gast: im Zeitraum gültig, im Koop und außerhalb nicht; beide spielen dieselbe Karte (setup) mit demselben Seed
  const pick = id => ({ uid: `u-${id}`, id, rarity: 'selten', level: 5, loadout: null });
  const setup = pickSetup(m, () => 0.7);
  const msg = { t: 'start', mode: 'race', missionId: 'm05-rennen', setup, seed: 4711, teams: { host: [pick('christian'), pick('micha')], guest: [pick('viktor')] }, names: { host: { name: 'Adolf', avatar: 'christian' }, guest: { name: 'BTC', avatar: 'viktor' } } };
  at('2027-05-16T15:00');
  const g = cleanStart(msg);
  assert.equal(g.mission, m);
  assert.deepEqual([g.setup.layoutId, g.setup.variantId, g.setup.mirror, g.seed], ['deich', setup.variantId, false, 4711]);
  assert.equal(cleanStart({ ...msg, mode: 'coop' }), null, 'nie im Koop');
  assert.equal(cleanStart({ ...msg, setup: { ...setup, variantId: 'nope' } }), null);
  at('2027-05-15T15:00'); assert.equal(cleanStart(msg), null);
  at('2027-06-02T15:00'); assert.equal(cleanStart(msg), null);
  // Wertung des vorhandenen Modus: mehr Ziele (Stempel, Ziellinie) gewinnt, bei Gleichstand der Erfolg, dann die kürzere Zeit
  assert.equal(raceWinner({ result: 'fail', score: 3, timeMs: 60_000 }, { result: 'fail', score: 2, timeMs: 50_000 }), 'a');
  assert.equal(raceWinner({ result: 'success', score: 4, timeMs: 41_000 }, { result: 'success', score: 4, timeMs: 44_000 }), 'a');
  assert.ok(RACE.WIN_SATS > 0);
  // Buchung im Rennen wie im Event (js/app.js endTogetherQuest ruft finishMission): der erste Erfolg zählt voll und fürs Kapitel
  const save = fresh();
  at('2027-05-16T15:00');
  J.finishMission(save, 'm05-leergut', ok);
  const r = J.finishMission(save, 'm05-rennen', { result: 'success', score: 4, timeMs: 41_000 });
  assert.deepEqual([r.reward.sats, r.first, r.gained.map(x => x.title)], [4000, true, ['Kapitel geschafft: Pfingsten']]);
});
