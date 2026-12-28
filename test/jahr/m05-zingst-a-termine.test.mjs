// Ostsee-Kur in Zingst (m05-zingst): Kapitel- und Event-Struktur. Termine (vorher nirgends sichtbar), Freischaltung, Besetzung,
// Belohnungen, die dauerhafte Mission in der Haunebu-Quest-Liste und die Abschlussbelohnung. Gebucht wird über den echten Rahmen
// (js/jahr/kern.js); die Durchläufe mit der Engine stehen in m05-zingst-a-durchlauf.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import a from '../../js/jahr/m05-zingst/missionen.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward, questSats } from '../../js/progress.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';

const MONAT = J.monat('m05-zingst'), [ZINGST] = a.events;
const at = s => setClock(new Date(s));
const OK = { result: 'success', score: 1, alarmFree: true }, FAIL = { result: 'fail', score: 0 };
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 0;
  return s;
}
function env(save) { const log = []; J.setEnv({ getSave: () => save, persist: () => {}, toast: t => log.push(t), popup: async () => null, online: null }); return log; }
// Im Mai zieht jede geschaffte Mission den Bollerwagen 3 km weiter (js/jahr/m05-mai/b/tour.js on.quest), auch die der Kur. Der Lohn der
// Etappen (Sats, Rüther) gehört nicht zur Kur: Hier gelten sie als schon abgeholt, damit die Buchungen der Kur für sich stehen.
const ohneTour = () => { J.apiFor(J.monat('m05-mai')).state.stufen = [5, 10, 20]; };
const sicht = (save, ev) => J.eventView(save, MONAT, ev).chapters.flatMap(c => c.missions.map(q => `${q.id}:${q.state}`));
const zustand = (save, ev, id) => J.missionState(save, MONAT, ev, id);
const TERMINE = { 'm02-tisch': '2027-05-11', 'm02-strandkorb': '2027-05-15', 'm02-fischbroetchen': '2027-05-19', 'm02-kurkonzert': '2027-05-23', 'm02-abschied': '2027-05-28' };
const SATS = { 'm02-tisch': 4000, 'm02-strandkorb': 4000, 'm02-fischbroetchen': 4000, 'm02-kurkonzert': 4000, 'm02-abschied': 12_000 };

test('Ein Event: Ostsee-Kur in Zingst mit fünf Missionen im Fenster des Monats (11.–28.5.), das Finale mit drei Tagen Nachfrist', () => {
  assert.deepEqual([MONAT.name, MONAT.from, MONAT.to], ['Ostsee-Kur in Zingst', '2027-05-11', '2027-05-28']);
  assert.deepEqual(a.events.map(e => [e.id, e.title, e.from, e.to, Object.keys(e.missions)]), [
    ['m02-zingst', 'Ostsee-Kur in Zingst', undefined, undefined, ['m02-tisch', 'm02-strandkorb', 'm02-fischbroetchen', 'm02-kurkonzert', 'm02-abschied']],
  ], 'ohne eigenes Fenster: Das Event läuft, solange der Monat läuft');
  assert.equal(ZINGST.intro, 'Nach dem Vatertag braucht die Familie Erholung, und Stefan hat schon alles gebucht. Mit seinen Eltern.');
  assert.ok(J.von(MONAT.from) > J.von(J.monat('m05-mai').b.tage.vatertag), 'der Vatertag (6.5.) liegt vor der Kur');
  assert.deepEqual(Object.fromEntries(Object.entries(ZINGST.missions).map(([id, d]) => [id, d.from])), TERMINE, 'Termine: 11., 15., 19., 23. und 28.5.');
  assert.deepEqual(Object.fromEntries(Object.entries(ZINGST.missions).map(([id, d]) => [id, d.sats])), SATS, 'Missionen 4.000, Das Abschiedsessen 12.000');
  assert.deepEqual(Object.entries(ZINGST.missions).filter(([, d]) => d.nach).map(([id, d]) => [id, d.nach]), [['m02-abschied', 3]]);
  assert.deepEqual(ZINGST.chapters.flatMap(c => c.missions), Object.keys(ZINGST.missions), 'Kapitel in der Reihenfolge der Termine');
  assert.deepEqual(ZINGST.chapters.map(c => c.title), ['Anreise', 'Kurbetrieb', 'Abreise']);
  assert.ok(ZINGST.chapters.every(c => !c.reward), 'der Plan nennt keine Kapitel-Belohnungen');
  assert.deepEqual(a.missions.map(m => m.id), Object.keys(TERMINE));
});

test('Termine: vor dem Datum ist eine Mission nirgends zu sehen, danach bis zum Ende des Events; das Finale bleibt drei Tage länger, dann ist das Event weg', () => {
  const save = fresh(); env(save);
  for (const id of Object.keys(ZINGST.missions)) save.questLog[id] = { done: true }; // Freischaltung hier ausblenden
  // im Februar, wo die Kur im ersten Plan lag, und am Vorabend: nichts
  for (const t of ['2027-02-11T12:00', '2027-02-28T12:00', '2027-05-10T23:59']) {
    at(t);
    assert.deepEqual([J.eventVisible(MONAT, ZINGST), Object.keys(ZINGST.missions).map(id => zustand(save, ZINGST, id)), EXT.hq().some(m => m.id === 'm02-tisch')], [false, Array(5).fill('hidden'), false], t);
  }
  const kur = { '2027-05-11T00:00': 1, '2027-05-14T23:59': 1, '2027-05-15T00:00': 2, '2027-05-19T00:00': 3, '2027-05-23T00:00': 4, '2027-05-27T23:59': 4, '2027-05-28T00:00': 5, '2027-05-28T23:59': 5 };
  for (const [t, n] of Object.entries(kur)) { at(t); assert.equal(sicht(save, ZINGST).length, n, `Zingst am ${t}: ${n} Missionen`); }
  // Nachfrist des Finales (nach: 3): Vom 29. bis zum 31.5. steht vom Event nur noch das Abschiedsessen, am 1.6. ist das Event weg
  for (const t of ['2027-05-29T00:00', '2027-05-31T23:59']) { at(t); assert.deepEqual([J.eventVisible(MONAT, ZINGST), sicht(save, ZINGST)], [true, ['m02-abschied:done']], t); }
  at('2027-06-01T00:00');
  assert.deepEqual([J.eventVisible(MONAT, ZINGST), zustand(save, ZINGST, 'm02-abschied')], [false, 'hidden']);
  // jeder Termin liegt im Fenster, keiner hängt an einer Uhrzeit
  for (const d of Object.values(ZINGST.missions)) { assert.ok(J.von(d.from) >= J.von(MONAT.from) && J.von(d.from) < J.bis(MONAT.to)); assert.equal(d.from.includes('T'), false); }
  setClock(null);
});

test('Freischaltung: das Abschiedsessen erst nach der ganzen Kur', () => {
  const save = fresh(); env(save);
  at('2027-05-28T12:00');
  assert.deepEqual(sicht(save, ZINGST), ['m02-tisch:open', 'm02-strandkorb:open', 'm02-fischbroetchen:open', 'm02-kurkonzert:open', 'm02-abschied:locked']);
  assert.equal(J.finishMission(save, 'm02-tisch', FAIL).first, false);
  for (const id of ['m02-tisch', 'm02-strandkorb', 'm02-fischbroetchen']) J.finishMission(save, id, OK);
  assert.equal(zustand(save, ZINGST, 'm02-abschied'), 'locked', 'drei von vieren reichen nicht');
  J.finishMission(save, 'm02-kurkonzert', OK);
  assert.equal(zustand(save, ZINGST, 'm02-abschied'), 'open');
  assert.ok(ZINGST.missions['m02-abschied'].lock, 'die gesperrte Mission sagt, was fehlt');
  setClock(null);
});

test('Besetzung: Solo-Missionen, das feste Duo, Hildegard sitzt am Tisch', () => {
  const regel = id => J.teamRule(J.findMission(id).def);
  assert.deepEqual(['m02-strandkorb', 'm02-fischbroetchen'].map(id => regel(id).fixed), [['hildegard'], ['viktor']]);
  for (const id of ['m02-strandkorb', 'm02-fischbroetchen']) assert.equal(EVENT_BY_ID[id].solo, J.findMission(id).def.solo, `${id}: Mission und Event nennen denselben Rüther`);
  assert.deepEqual(regel('m02-kurkonzert').fixed, ['christian', 'micha']);
  assert.deepEqual([regel('m02-abschied').max, regel('m02-abschied').exclude, EVENT_BY_ID['m02-abschied'].units], [4, ['hildegard'], 4]);
  assert.deepEqual([regel('m02-tisch').max, EVENT_BY_ID['m02-tisch'].units], [3, undefined], 'die dauerhafte Mission spielt mit höchstens drei');
  // wer in jeder Variante als Hindernis dasteht, ist ohnehin gesperrt
  const immer = id => RUETHERS.map(r => r.id).filter(r => EVENT_BY_ID[id].layouts.every(l => l.variants.every(v => v.enemies.some(e => e.type === r))));
  assert.deepEqual([immer('m02-abschied'), immer('m02-tisch')], [['hildegard'], []]);
  assert.equal(J.findMission('m02-abschied').m, MONAT, 'die Missionen gehören dem Monat m05-zingst');
});

test('Belohnungen: einmal 4.000 bzw. 12.000, danach 10 %; Scheitern zahlt nichts', () => {
  const save = fresh(); env(save);
  at('2027-05-28T12:00'); ohneTour();
  for (const [id, sats] of Object.entries(SATS)) {
    if (id === 'm02-tisch') continue;
    save.questLog = Object.fromEntries(Object.keys(SATS).filter(q => q !== id).map(q => [q, { done: true }])); // alles andere frei
    assert.deepEqual(questSats(id), { coin: 0, base: sats / 10, done: 0 });
    let vorher = save.sats;
    assert.equal(J.finishMission(save, id, FAIL).reward.sats, 0);
    const r = J.finishMission(save, id, OK);
    assert.deepEqual([r.reward.sats, r.first, save.sats - vorher], [sats, true, sats], `${id}: erster Erfolg`);
    vorher = save.sats;
    assert.deepEqual([J.finishMission(save, id, OK).reward.sats, save.sats - vorher], [sats / 10, sats / 10], `${id}: jeder weitere`);
  }
  setClock(null);
});

test('Ein Tisch für die Rubberts bleibt: ab 11.5. in der Haunebu-Quest-Liste, für immer, und zahlt dort jedes Mal 4.000', () => {
  const save = fresh(); env(save);
  const inListe = () => EXT.hq().some(m => m.id === 'm02-tisch');
  at('2027-05-10T23:59'); assert.equal(inListe(), false);
  at('2027-05-11T00:00'); assert.equal(inListe(), true);
  at('2027-06-15T12:00'); assert.equal(inListe(), true, 'nach dem Fenster des Monats');
  at('2029-08-01T12:00'); assert.equal(inListe(), true, 'dauerhaft');
  assert.deepEqual(EXT.hq().filter(m => m.id.startsWith('m02-')).map(m => m.id), ['m02-tisch'], 'nur diese eine');
  assert.deepEqual(questSats('m02-tisch'), { coin: 0, base: 4000, done: 0 });
  at('2027-05-12T12:00'); ohneTour();
  for (let k = 0; k < 3; k++) assert.equal(J.finishMission(save, 'm02-tisch', OK).reward.sats, 4000);
  assert.equal(save.sats, 12_000);
  const q = EVENT_BY_ID['m02-tisch'];
  assert.ok(q.lat > 54.3 && q.lat < 54.5 && q.lon > 12.6 && q.lon < 12.8, 'Ziel des Haunebu-Flugs: Zingst');
  assert.ok(q.place && q.objective.label && q.theme && q.timeMs === null, 'Felder für die Kachel in der Quest-Liste');
  assert.equal(migrate(JSON.parse(JSON.stringify(save))).questLog['m02-tisch'].wins, 3);
  setClock(null);
});

test('Zingst komplett: alle fünf Missionen, ein legendärer Ostsee-Rüther nach Wahl, gebucht im Stand von m05-zingst', () => {
  const save = fresh(); env(save);
  at('2027-05-28T12:00'); ohneTour();
  for (const id of ['m02-tisch', 'm02-strandkorb', 'm02-fischbroetchen', 'm02-kurkonzert']) assert.equal(J.finishMission(save, id, OK).gained.length, 0);
  const r = J.finishMission(save, 'm02-abschied', OK);
  assert.deepEqual(r.gained.map(g => [g.title, g.final]), [['Ostsee-Kur in Zingst: alles geschafft', true]]);
  const p = J.pendingPick(save);
  assert.deepEqual([p.monat, p.pick.rarity, p.pick.skin, p.options.length], ['m05-zingst', 'legendaer', 'ostsee', 5]);
  assert.equal(save.sats, 4 * 4000 + 12_000);
  assert.deepEqual(J.eventView(save, MONAT, ZINGST).final, { text: 'Zingst komplett: alle fünf Missionen.', reward: { ruether: { rarity: 'legendaer', skin: 'ostsee', id: 'choice' } }, got: true });
  assert.equal(ZINGST.final.wenn, undefined, 'ohne Zusatzbedingung: Zingst komplett = alle fünf Missionen');
  const inst = J.claimPick(save, 'm05-zingst', 'hildegard');
  assert.deepEqual([inst.id, inst.rarity, inst.skin], ['hildegard', 'legendaer', 'ostsee']);
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual([back.jahr['m05-zingst'].ev.fin, back.jahr['m02-alaaf']], [{ 'm02-zingst': true }, undefined], 'übersteht Speichern und Laden; im Stand des Februars steht nichts');
  assert.deepEqual(MONAT.b.skins.map(x => x.id), ['ostsee'], 'die Variante der Belohnung legt derselbe Monat an');
  setClock(null);
});
