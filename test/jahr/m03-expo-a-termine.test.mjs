// Rabino Expo, Agent A: Stundenplan der Masterclass. Termine (vorher unsichtbar, im Fenster da, danach weg), Besetzung,
// Belohnungen (4.000 je Mission, Finale 12.000, je Modul ein Coach-Rüther in Episch), Abschluss.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward, questSats } from '../../js/progress.js';

const MONAT = J.monat('m03-expo'), EV = MONAT.a.events[0];
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 0;
  J.setEnv({ getSave: () => s, persist() {}, toast() {}, popup: async () => null, sfx() {}, haptic() {}, xp() {}, open() {}, back() {}, busy: () => false, online: null, pos: () => null });
  return s;
}
const sicht = (save, t) => { at(t); return J.eventVisible(MONAT, EV) ? J.eventView(save, MONAT, EV).chapters.map(c => [c.id, c.missions.map(q => q.id.slice(4))]) : null; };
const OK = { result: 'success', score: 3, alarmFree: false }, PLAN = {
  'm03-lambo': ['2027-03-01', 4000], 'm03-teilnehmer': ['2027-03-01', 4000], 'm03-zypern': ['2027-03-08', 4000], 'm03-paketflut': ['2027-03-08', 4000],
  'm03-bot': ['2027-03-15', 4000], 'm03-insider': ['2027-03-15', 4000], 'm03-kulisse': ['2027-03-22', 4000], 'm03-masterclass': ['2027-03-25', 12_000],
};

test('Masterclass: ein Event mit vier Modulen, acht Missionen, Terminen und Beträgen laut Plan', () => {
  assert.equal(MONAT.a.events.length, 1);
  assert.deepEqual([EV.id, EV.title, EV.face, EV.from, EV.to], ['m03-kurs', 'Masterclass', 'moshe', undefined, undefined], 'Fenster des Events = Fenster des Monats (1.–25.3.)');
  assert.match(EV.intro, /In 4 Wochen zum Millionär.*Gratis-Webinar.*12 Plätze/);
  assert.deepEqual(EV.chapters.map(c => [c.id, c.missions]), [['modul1', ['m03-lambo', 'm03-teilnehmer']], ['modul2', ['m03-zypern', 'm03-paketflut']], ['modul3', ['m03-bot', 'm03-insider']], ['modul4', ['m03-kulisse', 'm03-masterclass']]]);
  assert.deepEqual(EV.chapters.map(c => c.title), ['Modul 1: Der Lambo-Guru', 'Modul 2: Der Dropshipping-Guru', 'Modul 3: Der Trading-Bot-Guru', 'Modul 4: Moshe']);
  assert.deepEqual(Object.fromEntries(Object.entries(EV.missions).map(([id, d]) => [id, [d.from, d.sats]])), PLAN);
  for (const d of Object.values(EV.missions)) assert.equal(new Date(`${d.from}T12:00`).getDay(), d.sats === 12_000 ? 4 : 1, 'Module beginnen montags, das Finale ist am Donnerstag, 25.3.');
  for (const c of EV.chapters) assert.deepEqual(c.reward, { ruether: { rarity: 'episch', skin: 'coach', id: 'random' } }, 'je Modul ein Coach-Rüther in Episch');
  for (const d of Object.values(EV.missions)) assert.ok(!d.needs && !d.to && !d.hq && !d.once && !d.again, 'alles frei: keine Sperre, nichts zu kaufen, nach dem Fenster nichts');
  assert.deepEqual(MONAT.a.abilities, {});
  // Belohnungstabelle der Engine: jeder weitere Erfolg 10 %
  assert.deepEqual([questSats('m03-lambo'), questSats('m03-masterclass')], [{ coin: 0, base: 400, done: 0 }, { coin: 0, base: 1200, done: 0 }]);
});

test('Masterclass: vor dem Termin ist nichts zu sehen, jede Woche kommt ein Modul dazu, das Finale am 25.3., ab Karfreitag bleibt nur seine Nachfrist, am 29.3. ist alles weg', () => {
  const save = fresh();
  assert.equal(sicht(save, '2027-02-28T23:59'), null);
  for (const id of Object.keys(PLAN)) assert.equal(J.missionState(save, MONAT, EV, id), 'hidden');
  assert.deepEqual(sicht(save, '2027-03-01T00:00'), [['modul1', ['lambo', 'teilnehmer']]]);
  assert.deepEqual(J.eventView(save, MONAT, EV).chapters[0].missions.map(q => [q.state, q.sats, q.again]), [['open', 4000, 400], ['open', 4000, 400]]);
  assert.equal(J.eventView(save, MONAT, EV).total, 8);
  assert.deepEqual(sicht(save, '2027-03-07T23:59'), [['modul1', ['lambo', 'teilnehmer']]]);
  assert.deepEqual(sicht(save, '2027-03-08T00:00').map(c => c[0]), ['modul1', 'modul2']);
  assert.deepEqual(sicht(save, '2027-03-14T23:59').map(c => c[0]), ['modul1', 'modul2']);
  assert.deepEqual(sicht(save, '2027-03-15T00:00').map(c => c[0]), ['modul1', 'modul2', 'modul3']);
  assert.deepEqual(sicht(save, '2027-03-22T00:00').at(-1), ['modul4', ['kulisse']], 'das Finale ist noch nirgends zu sehen');
  assert.deepEqual(sicht(save, '2027-03-24T23:59').at(-1), ['modul4', ['kulisse']]);
  assert.deepEqual(sicht(save, '2027-03-25T00:00').at(-1), ['modul4', ['kulisse', 'masterclass']]);
  assert.equal(J.missionState(save, MONAT, EV, 'm03-masterclass'), 'open', 'das Finale braucht keine andere Mission');
  assert.equal(sicht(save, '2027-03-25T23:59').length, 4);
  // Karfreitag beginnt das April-Update: Vom Kurs bleibt drei Tage lang nur das Finale stehen (nach: 3)
  for (const t of ['2027-03-26T00:00', '2027-03-28T23:59']) {
    assert.deepEqual(sicht(save, t), [['modul4', ['masterclass']]], t);
    for (const id of Object.keys(PLAN)) assert.equal(J.missionState(save, MONAT, EV, id), id === 'm03-masterclass' ? 'open' : 'hidden', `${t} ${id}`);
  }
  assert.equal(sicht(save, '2027-03-29T00:00'), null, 'nach der Nachfrist ist das Event weg');
  for (const id of Object.keys(PLAN)) assert.equal(J.missionState(save, MONAT, EV, id), 'hidden');
  assert.deepEqual(EXT.hq().filter(m => m.id.startsWith('m03-')), [], 'nichts bleibt in der Haunebu-Liste');
});

test('Masterclass: Besetzung der Missionen (feste Rollen laut Plan, sonst bis zu drei Rüther)', () => {
  const regel = id => J.teamRule(EV.missions[id]), M = Object.fromEntries(MONAT.a.missions.map(m => [m.id, m]));
  assert.deepEqual(['m03-teilnehmer', 'm03-zypern', 'm03-paketflut', 'm03-insider'].map(id => regel(id).fixed), [['hildegard'], ['micha'], ['ramona'], ['viktor']]);
  for (const id of ['m03-teilnehmer', 'm03-zypern', 'm03-paketflut', 'm03-insider']) assert.equal(M[id].solo, EV.missions[id].solo, `${id}: solo auch an der Mission`);
  assert.deepEqual(regel('m03-bot').fixed, ['micha', 'hildegard'], 'Micha und eine weitere Figur');
  assert.deepEqual([regel('m03-lambo').min, regel('m03-lambo').max, regel('m03-lambo').exclude, regel('m03-lambo').fixed], [1, 3, ['christian'], null], 'Christian steht am Lambo und spielt nicht mit');
  for (const id of ['m03-kulisse', 'm03-masterclass']) assert.deepEqual([regel(id).min, regel(id).max, regel(id).exclude, regel(id).fixed], [1, 3, [], null], `${id}: bis zu 3 Rüther`);
  for (const id of ['m03-lambo', 'm03-bot', 'm03-kulisse', 'm03-masterclass']) assert.equal(M[id].solo, undefined);
  for (const m of MONAT.a.missions) assert.ok(!m.units || m.units <= 3);
});

test('Masterclass: Belohnungen. Scheitern zahlt nichts, der erste Erfolg 4.000 bzw. 12.000, jeder weitere 10 %, je Modul ein epischer Coach-Rüther, am Ende das Zertifikat', () => {
  const save = fresh(), box0 = save.box.length;
  at('2027-03-25T12:00');
  let r = J.finishMission(save, 'm03-lambo', { result: 'fail', score: 0 });
  assert.deepEqual([r.reward.sats, r.first, r.gained, save.sats, !!save.questLog['m03-lambo'].done], [0, false, [], 0, false]);
  r = J.finishMission(save, 'm03-lambo', OK, rng(3));
  assert.deepEqual([r.reward.sats, r.first, save.sats, r.gained], [4000, true, 4000, []], 'ein halbes Modul bringt noch keinen Coach');
  r = J.finishMission(save, 'm03-lambo', OK, rng(3));
  assert.deepEqual([r.reward.sats, r.first, save.sats], [400, false, 4400]);
  r = J.finishMission(save, 'm03-teilnehmer', OK, rng(3));
  assert.deepEqual(r.gained.map(g => g.title), ['Kapitel geschafft: Modul 1: Der Lambo-Guru']);
  assert.equal(save.box.length, box0 + 1);
  const coach = EXT.skins.coach ? 'coach' : undefined; // die Variante legt Agent B an; ohne sie kommt der Rüther ohne Variante
  assert.deepEqual([save.box.at(-1).rarity, save.box.at(-1).skin], ['episch', coach]);
  assert.match(r.gained[0].lines[0], /\(Episch/);
  // die übrigen Module in Reihenfolge; das Finale schließt Modul 4 und das Event ab
  let sats = save.sats;
  for (const id of ['m03-zypern', 'm03-paketflut', 'm03-bot', 'm03-insider', 'm03-kulisse']) { r = J.finishMission(save, id, OK, rng(5)); assert.equal(save.sats - sats, 4000, id); sats = save.sats; }
  assert.equal(save.box.length, box0 + 3);
  assert.equal(J.eventView(save, MONAT, EV).final.got, false);
  r = J.finishMission(save, 'm03-masterclass', OK, rng(7));
  assert.deepEqual([r.reward.sats, save.sats - sats], [12_000, 12_000]);
  assert.deepEqual(r.gained.map(g => [g.title, !!g.final, g.lines.length]), [['Kapitel geschafft: Modul 4: Moshe', false, 1], ['Masterclass: alles geschafft', true, 0]]);
  assert.equal(save.box.length, box0 + 4, 'vier Module, vier Coach-Rüther');
  assert.ok(save.box.slice(-4).every(i => i.rarity === 'episch' && i.skin === coach));
  const v = J.eventView(save, MONAT, EV);
  assert.deepEqual([v.done, v.total, v.final.got, v.final.text, v.chapters.map(c => c.got)], [8, 8, true, 'Zertifikat „Zertifizierter Rabino Coach“', [true, true, true, true]]);
  assert.equal(save.sats, 7 * 4000 + 12_000 + 400);
  // nichts doppelt: noch ein Erfolg im Finale zahlt 1.200 und sonst nichts
  r = J.finishMission(save, 'm03-masterclass', OK, rng(7));
  assert.deepEqual([r.reward.sats, r.gained, save.box.length], [1200, [], box0 + 4]);
  // der Stand übersteht Speichern und Laden; nach dem Fenster bleibt das Erspielte, das Event ist weg
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(back.jahr['m03-expo'].ev, { chap: { modul1: true, modul2: true, modul3: true, modul4: true }, fin: { 'm03-kurs': true } });
  at('2027-04-02T12:00');
  assert.equal(J.eventVisible(MONAT, EV), false);
  assert.ok(Object.keys(PLAN).every(id => back.questLog[id].done), 'B fragt das mit done(mission) ab (Erfolge „Lambo zurückgegeben“, „Bot abgeklemmt“, „Masterclass gesprengt“)');
  setClock(null);
});
