// Alaaf, Agent A: Kapitel- und Event-Struktur des Karnevals. Termine (vorher nirgends sichtbar), Freischaltung, Besetzung, Belohnungen,
// die Fähigkeit Bützchen und die Abschlussbelohnung. Gebucht wird über den echten Rahmen (js/jahr/kern.js); die Durchläufe mit der
// Engine stehen in m02-alaaf-a-durchlauf.test.mjs. Die Ostsee-Kur in Zingst (in den Mai gezogen): m05-zingst-a-termine.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import a, { ARENA_DREIGESTIRN } from '../../js/jahr/m02-alaaf/missionen.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward, questSats, loadoutFor, visiblePool, abilityLevel, equipAbility } from '../../js/progress.js';
import { EVENT_ABILITIES } from '../../js/quest/abilities.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';

const MONAT = J.monat('m02-alaaf'), [KARNEVAL] = a.events;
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
const sicht = (save, ev) => J.eventView(save, MONAT, ev).chapters.flatMap(c => c.missions.map(q => `${q.id}:${q.state}`));
const zustand = (save, ev, id) => J.missionState(save, MONAT, ev, id);
const TERMINE = { 'm02-koelsch': '2027-02-05', 'm02-kamelle': '2027-02-06', 'm02-zoch': '2027-02-08', 'm02-nubbel': '2027-02-09' };
const SATS = { 'm02-koelsch': 4000, 'm02-kamelle': 4000, 'm02-zoch': 12_000, 'm02-nubbel': 4000 };

test('Ein Event: Karneval 1.–10.2. mit vier Missionen, so lang wie der Monat; von der Ostsee-Kur steht hier nichts mehr', () => {
  assert.deepEqual(a.events.map(e => [e.id, e.from, e.to, Object.keys(e.missions)]), [
    ['m02-karneval', '2027-02-01', '2027-02-10', ['m02-koelsch', 'm02-kamelle', 'm02-zoch', 'm02-nubbel']],
  ]);
  assert.deepEqual([MONAT.name, MONAT.from, MONAT.to, a.missions.map(m => m.id)], ['Alaaf', '2027-02-01', '2027-02-10', Object.keys(TERMINE)]);
  assert.deepEqual(Object.fromEntries(a.events.flatMap(e => Object.entries(e.missions).map(([id, d]) => [id, d.from]))), TERMINE, 'Termine laut Plan');
  assert.deepEqual(Object.fromEntries(a.events.flatMap(e => Object.entries(e.missions).map(([id, d]) => [id, d.sats]))), SATS, 'Missionen 4.000, Zoch kapern 12.000');
  for (const ev of a.events) assert.deepEqual(ev.chapters.flatMap(c => c.missions), Object.keys(ev.missions), `${ev.id}: Kapitel in der Reihenfolge der Termine`);
  assert.deepEqual(a.events.map(e => e.chapters.map(c => c.title)), [['Vor dem Zoch', 'Rosenmontag', 'Veilchendienstag']]);
  assert.ok(a.events.every(e => e.chapters.every(c => !c.reward)), 'der Plan nennt keine Kapitel-Belohnungen');
});

test('Termine: vor dem Datum ist eine Mission nirgends zu sehen, danach bis zum Ende ihres Events; nach dem Fenster ist das Event weg', () => {
  const save = fresh(); env(save);
  for (const ev of a.events) for (const id of Object.keys(ev.missions)) save.questLog[id] = { done: true }; // Freischaltung hier ausblenden
  at('2027-01-31T23:59');
  assert.deepEqual([J.eventVisible(MONAT, KARNEVAL), EXT.hq().some(m => m.id.startsWith('m02-'))], [false, false]);
  at('2027-02-04T23:59');
  assert.deepEqual([J.eventVisible(MONAT, KARNEVAL), sicht(save, KARNEVAL)], [true, []], 'Karneval läuft, aber noch keine Mission (das Event zeigt sich erst mit der ersten)');
  const tage = { '2027-02-05T00:00': 1, '2027-02-06T00:00': 2, '2027-02-07T12:00': 2, '2027-02-08T00:00': 3, '2027-02-09T00:00': 4, '2027-02-10T23:59': 4 };
  for (const [t, n] of Object.entries(tage)) { at(t); assert.equal(sicht(save, KARNEVAL).length, n, `Karneval am ${t}: ${n} Missionen`); }
  at('2027-02-11T00:00');
  assert.deepEqual([J.eventVisible(MONAT, KARNEVAL), zustand(save, KARNEVAL, 'm02-nubbel')], [false, 'hidden'], 'Aschermittwoch ist alles vorbei');
  assert.deepEqual([J.schau(save).filter(e => e.m === MONAT), J.zeit(MONAT).aktiv, J.zeit(MONAT).nach], [[], false, false], 'nach dem 10.2. zeigt der Monat nichts mehr, auch keine Nachfrist');
  // jeder Termin liegt in seinem Event, keiner nach 21 Uhr, keiner hängt an einer Uhrzeit
  for (const ev of a.events) for (const d of Object.values(ev.missions)) { assert.ok(J.von(d.from) >= J.von(ev.from) && J.von(d.from) < J.bis(ev.to)); assert.equal(d.from.includes('T'), false); }
  setClock(null);
});

test('Freischaltung: Zoch kapern erst nach Kölsch und Kamelle, der Nubbel erst nach dem Zoch', () => {
  const save = fresh(); env(save);
  at('2027-02-09T12:00');
  assert.deepEqual(sicht(save, KARNEVAL), ['m02-koelsch:open', 'm02-kamelle:open', 'm02-zoch:locked', 'm02-nubbel:locked']);
  assert.equal(J.finishMission(save, 'm02-koelsch', FAIL).first, false);
  assert.equal(zustand(save, KARNEVAL, 'm02-zoch'), 'locked', 'Scheitern schaltet nichts frei');
  J.finishMission(save, 'm02-koelsch', OK);
  assert.equal(zustand(save, KARNEVAL, 'm02-zoch'), 'locked', 'eine von zweien reicht nicht');
  J.finishMission(save, 'm02-kamelle', OK);
  assert.deepEqual(sicht(save, KARNEVAL), ['m02-koelsch:done', 'm02-kamelle:done', 'm02-zoch:open', 'm02-nubbel:locked']);
  J.finishMission(save, 'm02-zoch', OK);
  assert.equal(zustand(save, KARNEVAL, 'm02-nubbel'), 'open');
  assert.ok(KARNEVAL.missions['m02-zoch'].lock && KARNEVAL.missions['m02-nubbel'].lock, 'gesperrte Missionen sagen, was fehlt');
  setClock(null);
});

test('Besetzung: Solo-Missionen, Christian steht auf dem Wagen', () => {
  const regel = id => J.teamRule(J.findMission(id).def);
  assert.deepEqual(['m02-koelsch', 'm02-kamelle'].map(id => regel(id).fixed), [['christian'], ['micha']]);
  for (const id of ['m02-koelsch', 'm02-kamelle']) assert.equal(EVENT_BY_ID[id].solo, J.findMission(id).def.solo, `${id}: Mission und Event nennen denselben Rüther`);
  assert.deepEqual([regel('m02-zoch').min, regel('m02-zoch').max, regel('m02-zoch').exclude, regel('m02-zoch').fixed], [1, 3, ['christian'], null]);
  assert.equal(regel('m02-nubbel').max, 3);
  // wer in jeder Variante als Hindernis dasteht, ist ohnehin gesperrt; für Viktor gibt es beim Zoch eine Variante ohne ihn
  const immer = id => RUETHERS.map(r => r.id).filter(r => EVENT_BY_ID[id].layouts.every(l => l.variants.every(v => v.enemies.some(e => e.type === r))));
  assert.deepEqual([immer('m02-zoch'), immer('m02-koelsch')], [['christian'], ['hildegard']]);
  assert.ok(EVENT_BY_ID['m02-zoch'].layouts[0].variants.some(v => !v.enemies.some(e => e.type === 'viktor')));
  for (const id of ['m02-koelsch', 'm02-kamelle']) assert.ok(!immer(id).includes(EVENT_BY_ID[id].solo), `${id}: der Solo-Rüther steht nicht selbst auf der Karte`);
  assert.ok(!EVENT_BY_ID['m02-kamelle'].layouts[0].variants.some(v => v.enemies.some(e => e.type === 'micha')));
});

test('Belohnungen: einmal 4.000 bzw. 12.000, danach 10 %; Scheitern zahlt nichts', () => {
  const save = fresh(); env(save);
  at('2027-02-09T12:00');
  for (const [id, sats] of Object.entries(SATS)) {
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

test('Bützchen: einmalige Belohnung von Zoch kapern, nur für Hildegard, übersteht Speichern und Laden', () => {
  const save = fresh(); env(save);
  at('2027-02-08T12:00');
  save.questLog = { 'm02-koelsch': { done: true }, 'm02-kamelle': { done: true } };
  const B = EVENT_ABILITIES['m02-buetzchen'];
  assert.deepEqual([B.name, B.as, B.units, B.say, B.jahr, B.texts.length, B.stages.length], ['Bützchen', 'argue', ['hildegard'], 'Bützchen!', 'm02-alaaf', 3, 3]);
  assert.equal(visiblePool(save, 'hildegard').includes('m02-buetzchen'), false, 'vorher nicht');
  const r = J.finishMission(save, 'm02-zoch', OK);
  assert.deepEqual(r.gained.map(g => [g.title, g.lines]), [['Zoch kapern', ['Neue Fähigkeit: Bützchen']]]);
  assert.deepEqual([visiblePool(save, 'hildegard').includes('m02-buetzchen'), visiblePool(save, 'viktor').includes('m02-buetzchen'), abilityLevel(save, 'hildegard', 'm02-buetzchen')], [true, false, 1]);
  assert.equal(equipAbility(save, 'hildegard', 'm02-buetzchen').ok, true);
  assert.deepEqual(loadoutFor(migrate(JSON.parse(JSON.stringify(save))), 'hildegard')[2], { id: 'm02-buetzchen', level: 1 });
  assert.equal(J.finishMission(save, 'm02-zoch', OK).gained.length, 0, 'nur beim ersten Mal');
  setClock(null);
});

test('Karneval komplett: alle vier Missionen UND das Dreigestirn, in beiden Reihenfolgen, genau einmal ein legendärer Jeck nach Wahl', () => {
  const jeck = EXT.skins.jeck ? 'jeck' : undefined; // die Variante legt Agent B an; ohne sie vergibt der Rahmen den Rüther ohne Variante
  const arena = { id: ARENA_DREIGESTIRN, jahr: 'm02-alaaf', name: 'Alter Markt' };
  const alle = save => { for (const id of Object.keys(KARNEVAL.missions)) J.finishMission(save, id, OK); };
  // Zusammenführung: Der Plan (Fassung 4) nennt zwei Belohnungen mit zwei Bedingungen. „Arena Alter Markt: ein legendärer Jeck nach Wahl“
  // vergibt B beim ersten Sieg (js/jahr/m02-alaaf/b/system.js on.arenaWin, Grund „Dreigestirn gestürzt“), „Karneval komplett: alle Missionen
  // und das Dreigestirn“ vergibt A als Abschluss (Grund „Karneval“). Hier zählt der Abschluss; der Preis der Arena liegt daneben.
  const komplett = save => save.jahr?.['m02-alaaf']?.picks.filter(q => q.why === 'Karneval') || [];
  const arenaPreis = save => save.jahr?.['m02-alaaf']?.picks.filter(q => q.why === 'Dreigestirn gestürzt') || [];
  at('2027-02-09T12:00');
  // erst die Missionen, dann die Arena
  let save = fresh(), log = env(save);
  alle(save);
  assert.equal(J.pendingPick(save), null, 'ohne das Dreigestirn gibt es den Jeck noch nicht');
  assert.equal(J.eventView(save, MONAT, KARNEVAL).final.got, false);
  assert.deepEqual(J.arenaWon(save, { ...arena, id: 'm02-andere' }, { level: 1, mastered: false, first: true }), [], 'eine andere Arena zählt nicht');
  assert.equal(J.pendingPick(save), null);
  save.arenaLevels[ARENA_DREIGESTIRN] = 2; // ein Sieg: Level 2
  assert.deepEqual(J.arenaWon(save, arena, { level: 1, mastered: false, first: true }), [], 'die Zeilen der Arena bleiben ihr eigener Preis');
  assert.deepEqual(komplett(save).map(q => [q.rarity, q.skin, q.why]), [['legendaer', jeck, 'Karneval']]);
  assert.deepEqual(arenaPreis(save).map(q => [q.rarity, q.skin]), EXT.skins.jeck ? [['legendaer', 'jeck']] : [], 'der Preis der Arena (B) ist ein zweiter, eigener Jeck');
  const meldung = log.filter(x => /^Karneval/.test(x));
  assert.equal(meldung.length, 1);
  assert.match(meldung[0], /^Karneval: alles geschafft: Ein Rüther nach Wahl \(Legendär/);
  assert.equal(J.eventView(save, MONAT, KARNEVAL).final.got, true);
  J.arenaWon(save, arena, { level: 2, mastered: false, first: true }); J.finishMission(save, 'm02-nubbel', OK);
  assert.deepEqual([komplett(save).length, arenaPreis(save).length], [1, EXT.skins.jeck ? 1 : 0], 'jeder nur einmal');
  // beide Wahlen werden nacheinander eingelöst (die Oberfläche fragt zweimal)
  const insts = [];
  while (J.pendingPick(save)) insts.push(J.claimPick(save, 'm02-alaaf', 'ramona'));
  assert.deepEqual(insts.map(i => [i.id, i.rarity, i.skin]), Array(EXT.skins.jeck ? 2 : 1).fill(['ramona', 'legendaer', jeck]));
  // erst die Arena, dann die letzte Mission
  save = fresh(); log = env(save);
  save.arenaMastered[ARENA_DREIGESTIRN] = true;
  J.arenaWon(save, arena, { level: 5, mastered: true, first: true });
  assert.deepEqual(komplett(save), [], 'ohne die Missionen auch nicht');
  for (const id of ['m02-koelsch', 'm02-kamelle', 'm02-zoch']) assert.equal(J.finishMission(save, id, OK).gained.some(g => g.final), false);
  const r = J.finishMission(save, 'm02-nubbel', OK);
  assert.deepEqual(r.gained.filter(g => g.final).map(g => g.title), ['Karneval: alles geschafft']);
  assert.deepEqual(komplett(save).map(q => q.rarity), ['legendaer']);
  assert.deepEqual(log.filter(x => /^Karneval/.test(x)), [], 'hier meldet es das Ergebnis der Mission');
  // übersteht Speichern und Laden
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual([back.jahr['m02-alaaf'].ev.fin, komplett(back).length], [{ 'm02-karneval': true }, 1]);
  setClock(null);
});

test('Annahmen über den Partner: sobald Agent B geliefert hat, gibt es die Arena des Dreigestirns und die Variante jeck', () => {
  const b = MONAT.b || {};
  assert.equal(ARENA_DREIGESTIRN, 'm02-altermarkt');
  if ((b.arenas || []).length) assert.ok(b.arenas.some(x => x.id === ARENA_DREIGESTIRN), `Agent B nennt die Arena des Dreigestirns anders als ${ARENA_DREIGESTIRN}: Dann gäbe es „Karneval komplett“ nie. Bitte ARENA_DREIGESTIRN in js/jahr/m02-alaaf/missionen.js anpassen.`);
  if ((b.skins || []).length) assert.deepEqual(b.skins.map(x => x.id), ['jeck']);
  // der eigene Code läuft auch mit dem leeren Stub des Partners
  assert.doesNotThrow(() => KARNEVAL.final.wenn({ arena: () => ({ level: 1, mastered: false }) }));
  assert.equal(KARNEVAL.final.wenn({ arena: () => ({ level: 1, mastered: false }) }), false);
  assert.equal(KARNEVAL.final.wenn({ arena: () => ({ level: 2, mastered: false }) }), true);
  assert.equal(KARNEVAL.final.wenn({ arena: () => ({ level: 5, mastered: true }) }), true);
});
