// Ostsee-Kur in Zingst (m05-zingst): der Umzug aus dem Februar in den Mai. Die Kur ist ein eigener Eintrag der Registry, läuft vom 11. bis
// zum 28.5. neben dem Mai (m05-mai) und steht davor; im Februar läuft kein Monat des Plans mehr, und die Kur braucht von dort keine Datei.
// Geprüft: wessen Stops gelten, dass im Februar nichts von ihr übrig ist, dass im Mai alles da ist, und dass Missionen beider Monate am
// selben Tag nebeneinander startbar sind.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS, ARENA_BY_ID, BOSSES } from '../../js/data.js';
import { emptySaveV3, catchReward } from '../../js/progress.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { ENEMY_TYPES } from '../../js/quest/engine.js';
import { THEMES } from '../../js/quest/draw.js';
import { meterOf } from '../../js/jahr/m05-mai/b/tour.js';

const KUR = J.monat('m05-zingst'), MAI = J.monat('m05-mai'), POS = { lat: 51, lon: 7 };
const MISSIONEN = ['m02-tisch', 'm02-strandkorb', 'm02-fischbroetchen', 'm02-kurkonzert', 'm02-abschied'], [ZINGST] = KUR.a.events;
const at = s => setClock(new Date(s));
const OK = { result: 'success', score: 1, alarmFree: true };
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 0;
  return s;
}
function env(save) { const log = []; J.setEnv({ getSave: () => save, persist: () => {}, toast: t => log.push(t), popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: () => {}, back: () => {}, busy: () => false, online: null, pos: () => POS }); return log; }
const karten = e => (e ? e.events.flatMap(v => v.chapters.flatMap(c => c.missions)) : []);

test('Registry: m05-zingst steht vor m05-mai, sein Fenster (11.–28.5.) liegt im Mai; im Februar steht kein Monat mehr in der Registry', () => {
  const ids = J.MONATE.map(m => m.id);
  assert.equal(ids.indexOf('m05-zingst') + 1, ids.indexOf('m05-mai'), 'direkt vor dem Mai');
  assert.deepEqual([KUR.name, KUR.from, KUR.to, KUR.kuerzel], ['Ostsee-Kur in Zingst', '2027-05-11', '2027-05-28', 'm02']);
  assert.ok(J.von(KUR.from) > J.von(MAI.from) && J.bis(KUR.to) < J.bis(MAI.to), 'ganz im Fenster des Mai');
  assert.deepEqual(J.MONATE.filter(m => m.id.startsWith('m02') || J.von(m.from) < J.bis('2027-02-28') && J.bis(m.to) > J.von('2027-02-01')), [], 'kein Monat mit dem Kürzel m02, keiner mit einem Fenster im Februar');
  // die Kennungen mit dem Kürzel m02 sind geblieben und gehören der Kur
  assert.deepEqual([KUR.a.missions.map(m => m.id), KUR.a.events.map(e => e.id), Object.keys(KUR.b.bosses), KUR.b.arenas.map(a => a.id), KUR.b.skins.map(k => k.id), KUR.b.achievements.map(a => a.id)],
    [MISSIONEN, ['m02-zingst'], ['m02-moewe'], ['m02-seebruecke'], ['ostsee'], ['m02-strandkorbkoenig', 'm02-satt', 'm02-moewenfutter']]);
  assert.deepEqual([ARENA_BY_ID['m02-seebruecke'].jahr, EXT.skins.ostsee.jahr, J.findMission('m02-tisch').m.id, Object.keys(KUR.a.abilities || {})], ['m05-zingst', 'm05-zingst', 'm05-zingst', []]);
  // nichts unter js/jahr/m05-zingst/ oder in der CSS der Kur verweist noch auf einen anderen Monatsordner als die geteilte Führung des Januars
  const dateien = d => readdirSync(new URL(`../../${d}`, import.meta.url), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? dateien(`${d}/${e.name}`) : [`${d}/${e.name}`]));
  const fremd = [...dateien('js/jahr/m05-zingst'), 'css/jahr/m05-zingst.css'].flatMap(f => [...readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8').matchAll(/\b(m\d\d-[a-z]+)\//g)].map(x => x[1])).filter(id => id !== 'm05-zingst');
  assert.deepEqual([...new Set(fremd)], ['m01-wallstreet'], 'die Kur braucht keinen Februar-Ordner');
});

test('Stop-Regel: Im Fenster der Kur gelten ihre Fischbuden vor dem Bierzelt des Mai; davor und danach gilt das Bierzelt', () => {
  const save = fresh(); env(save);
  const stop = t => { at(t); return J.stopRules()?.name ?? null; };
  assert.deepEqual(['2027-05-05T12:00', '2027-05-12T12:00', '2027-05-29T12:00'].map(stop), ['Bierzelt', 'Fischbude', 'Bierzelt']);
  // an den Rändern, auf die Minute
  assert.deepEqual(['2027-05-10T23:59', '2027-05-11T00:00', '2027-05-28T23:59', '2027-05-29T00:00'].map(stop), ['Bierzelt', 'Fischbude', 'Fischbude', 'Bierzelt']);
  at('2027-05-12T12:00');
  assert.deepEqual([EXT.stop().name, EXT.stop().icon, MAI.b.stops(J.zeit(MAI)).name], ['Fischbude', 'art/jahr/m05-zingst/b/icon-fischbude.png', 'Bierzelt'], 'der Mai liefert weiter sein Bierzelt, der erste Monat der Registry gewinnt');
  setClock(null);
});

test('12.2.2027: Von der Ostsee-Kur ist im Februar nichts mehr da (kein Event, keine Arena, keine Variante, kein Look)', () => {
  const save = fresh(); env(save);
  for (const id of MISSIONEN) save.questLog[id] = { done: true }; // selbst mit Stand: nichts
  for (const tag of ['2027-02-11T00:00', '2027-02-12T12:00', '2027-02-28T23:59', '2027-03-02T12:00']) {
    at(tag);
    const L = J.look();
    assert.deepEqual([J.schau(save).filter(e => e.m === KUR), J.eventVisible(KUR, ZINGST), MISSIONEN.map(id => J.missionState(save, KUR, ZINGST, id)), EXT.hq().filter(q => MISSIONEN.includes(q.id))],
      [[], false, Array(5).fill('hidden'), []], `${tag}: kein Event, keine Mission, auch nicht in der Haunebu-Quest-Liste`);
    assert.deepEqual([J.arenasNow().filter(a => a.id === 'm02-seebruecke'), J.arenenMitOrt().filter(a => a.id === 'm02-seebruecke'), J.charterZiele().filter(z => z.id === 'm02-seebruecke')], [[], [], []], `${tag}: keine Arena, kein Charter`);
    assert.deepEqual([J.spawnRules().skins.filter(k => k.id === 'ostsee'), EXT.dexRows(save).filter(r => r.id === 'ostsee')], [[], []], `${tag}: keine Variante`);
    assert.deepEqual([L.ids.filter(id => id === 'm05-zingst'), L.looks.filter(l => l === 'ostsee'), L.news.filter(n => KUR.b.news().includes(n))], [[], [], []], `${tag}: kein Look, kein Ticker`);
    assert.deepEqual([J.stopRules()?.name === 'Fischbude', J.deco(POS).filter(d => d.jahr === 'm05-zingst' || /moewe/.test(d.id)), J.sections().filter(s => s.monat === 'm05-zingst')], [false, [], []], `${tag}: keine Fischbude, keine Möwen`);
    assert.deepEqual([J.bossDef('stefan'), EXT.achievements().filter(a => KUR.b.achievements.some(x => x.id === a.id)), J.checkAchievements(save, 1).filter(a => KUR.b.achievements.some(x => x.id === a.id))], [BOSSES.stefan, [], []], `${tag}: keine Stefan-Ergänzung, keine Erfolge`);
    J.emit('quest', { id: 'camping', result: 'success', first: false, summary: {} }); J.tick();
    assert.equal(save.jahr?.['m05-zingst'], undefined, `${tag}: Stefan ruft nicht, der Stand der Kur bleibt unberührt`);
  }
  setClock(null);
});

test('12.5.2027: Alles von der Ostsee-Kur ist da (Event, Arena mit Charter, Variante, Look, Fischbuden, Möwen, Ticker, Sprüche, Stefan-Ergänzungen)', () => {
  const save = fresh(); env(save);
  at('2027-05-12T12:00');
  const e = J.schau(save).find(x => x.m === KUR), L = J.look();
  assert.deepEqual([e.nach, e.events.map(v => [v.id, v.title, v.intro, v.total]), karten(e).map(q => `${q.id}:${q.state}`), e.arenas.map(a => a.id), e.ziele.map(z => z.id)],
    [false, [['m02-zingst', 'Ostsee-Kur in Zingst', 'Nach dem Vatertag braucht die Familie Erholung, und Stefan hat schon alles gebucht. Mit seinen Eltern.', 5]], ['m02-tisch:open'], ['m02-seebruecke'], ['m02-seebruecke']]);
  assert.deepEqual([J.eventVisible(KUR, ZINGST), EXT.hq().filter(q => q.id === 'm02-tisch').length, J.arenasNow().some(a => a.id === 'm02-seebruecke'), J.arenenMitOrt().some(a => a.id === 'm02-seebruecke')], [true, 1, true, true]);
  assert.deepEqual([J.spawnRules().skins.find(k => k.id === 'ostsee'), EXT.dexRows(save).filter(r => r.id === 'ostsee').length], [{ id: 'ostsee', share: 0.25 }, 1]);
  assert.deepEqual([L.ids, L.looks, KUR.b.news().every(n => L.news.includes(n))], [['m05-zingst', 'm05-mai'], ['ostsee'], true]);
  assert.deepEqual([J.stopRules().name, J.deco(POS).filter(d => d.jahr === 'm05-zingst').length], ['Fischbude', 3]);
  assert.deepEqual([J.bossDef('stefan').charged.at(-1).name, EXT.achievements().filter(a => KUR.b.achievements.some(x => x.id === a.id)).length], ['Empfehlung des Hauses', 3]);
  assert.equal(J.lineMix().viktor.appear.includes('Die Möwen mögen mich.'), true);
  assert.deepEqual([J.sperren(save), J.staerken(save)], [{ kampf: {}, quest: {} }, {}], 'in der Kur ist nichts gesperrt und nichts gestärkt');
  // jedes Bild, das die Daten der Kur nennen, liegt in ihrem eigenen Ordner oder gehört dem Grundspiel, keins einem anderen Monat
  assert.deepEqual([...new Set([...JSON.stringify([KUR.a, KUR.b, KUR.b.stops(J.zeit(KUR)), J.deco(POS).filter(d => d.jahr === 'm05-zingst')]).matchAll(/jahr\/(m\d\d-[a-z]+)\//g)].map(x => x[1]))], ['m05-zingst']);
  // alle fünf Missionen an ihren Terminen: 11., 15., 19., 23., 28.5.
  for (const [tag, n] of [['2027-05-11', 1], ['2027-05-15', 2], ['2027-05-19', 3], ['2027-05-23', 4], ['2027-05-28', 5]]) { at(`${tag}T00:00`); assert.equal(karten(J.schau(save).find(x => x.m === KUR)).length, n, tag); }
  // jede Mission lässt sich laden, mit Gegnertypen und Schauplatz der Kur
  for (const id of MISSIONEN) { const q = J.missionFor(save, id); assert.ok(q === EVENT_BY_ID[id] && THEMES[q.theme] && q.layouts.every(l => l.variants.every(v => v.enemies.every(x => ENEMY_TYPES[x.type]))), id); }
  setClock(null);
});

test('Mai und Kur nebeneinander: am selben Tag sind Missionen beider startbar, jede bucht in den Stand ihres Monats; die Nachfrist der Kur (29.–31.5.) steht hinter dem Mai', () => {
  const save = fresh(); env(save);
  at('2027-05-15T12:00');
  const liste = J.schau(save);
  assert.deepEqual(liste.map(e => [e.m.id, e.nach]), [['m05-zingst', false], ['m05-mai', false]], 'zwei Einträge, jeder mit eigenem Banner und Event-Screen; die Kur zuerst');
  const offen = e => karten(e).filter(q => q.state === 'open').map(q => q.id);
  assert.deepEqual(offen(liste[0]), ['m02-tisch', 'm02-strandkorb']);
  assert.deepEqual(offen(liste[1]), ['m05-maibaum', 'm05-kundgebung', 'm05-panne', 'm05-muttertag']);
  // startbar heißt für js/app.js openJahrMission: gefunden, Zustand open oder done, Mission lädt
  for (const [id, m] of [['m02-strandkorb', KUR], ['m05-maibaum', MAI]]) {
    const hit = J.findMission(id);
    assert.deepEqual([hit.m, J.missionState(save, hit.m, hit.ev, id), J.missionFor(save, id)?.id, J.teamRule(hit.def).min >= 0], [m, 'open', id, true], id);
  }
  const a = J.finishMission(save, 'm02-strandkorb', OK), b = J.finishMission(save, 'm05-maibaum', OK);
  assert.deepEqual([a.m.id, a.first, a.reward.sats, b.m.id, b.first, b.reward.sats], ['m05-zingst', true, 4000, 'm05-mai', true, 4000]);
  assert.deepEqual([save.questLog['m02-strandkorb'].done, save.questLog['m05-maibaum'].done, Object.keys(save.jahr).filter(k => k.startsWith('m05-')).sort()], [true, true, ['m05-mai', 'm05-zingst']]);
  assert.deepEqual(J.schau(save).map(e => offen(e).length), [1, 3], 'danach stehen beide weiter da, je eine Mission weniger offen');
  // Wechselwirkung, die der Mai so will: Jede geschaffte Mission zieht den Bollerwagen 3 km weiter, auch eine der Kur
  assert.equal(meterOf(save.jahr['m05-mai'].sys), 2 * 3000);
  // Banner des Mai und der Kur stehen nebeneinander, jeder mit eigenem Titel
  assert.deepEqual([KUR.b.banner(J.zeit(KUR)).title, MAI.b.banner(J.zeit(MAI)).title], ['Ostsee-Kur in Zingst', 'Bollerwagen & Maibaum']);
  // Nachfrist des Abschiedsessens: läuft noch im Mai, der Mai steht dann vorn
  for (const id of MISSIONEN.slice(0, 4)) save.questLog[id] = { done: true, best: 1 };
  at('2027-05-30T12:00');
  const nach = J.schau(save);
  assert.deepEqual(nach.map(e => [e.m.id, e.nach, e.bis]), [['m05-mai', false, null], ['m05-zingst', true, '2027-05-31']]);
  assert.deepEqual([karten(nach[1]).map(q => [q.id, q.state, q.bis]), nach[1].arenas, nach[1].ziele, KUR.vorbei], [[['m02-abschied', 'open', '2027-05-31']], [], [], 'Die Kur ist vorbei.']);
  at('2027-06-01T00:00');
  assert.equal(J.schau(save).some(e => e.m === KUR), false, 'am 1.6. ist die Kur weg');
  setClock(null);
});
