// Blackout, Agent A: Termine, Freischaltung und Belohnungen des Events, dazu die Regeln der Missionen auf den echten Karten
// (Regler mit Überlast, Wachen fliehen vor dem Geruch, Kameras hacken, Hunde, Bewegungsmelder, Stefan dreht runter, Abnehmen, Uhr im Finale).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { tick, questSummary } from '../../js/quest/engine.js';
import { THEMES } from '../../js/quest/draw.js';
import { RUETHERS } from '../../js/data.js';
import { emptySaveV3, catchReward, migrate } from '../../js/progress.js';
import { EXT } from '../../js/ext.js';
import { M, A, EV, Q, WERKE, NEBEN, FINALE, ALLE, start, loese, objs, T, mid, PLAN } from './m11-blackout-a-hilfe.test.mjs';

const at = s => setClock(new Date(s));
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  J.setEnv({ getSave: () => s, persist() {}, toast() {}, popup: async () => null, sfx() {}, haptic() {}, xp() {}, open() {}, back() {}, busy: () => false, online: null, pos: () => ({ lat: 51, lon: 7, real: true }) });
  return s;
}
const OK = { result: 'success', reason: 'goal', score: 1, alarmFree: false };
const sichtbar = save => J.eventView(save, M, EV).chapters.flatMap(c => c.missions.map(q => q.id));
// Einheit neben ein Objekt stellen (auf ein begehbares Nachbarfeld), unangreifbar wie im Krämer-Test
function neben(st, u, o, frei = true) {
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
    const x = o.x + dx, y = o.y + dy, ch = st.tiles[y * st.w + x];
    if ('.~DP'.includes(ch)) { Object.assign(u, { x: x + 0.5, y: y + 0.5, tile: y * st.w + x, path: [], goal: null, intent: null, busy: null, held: null }); if (frei) u.immuneUntil = 1e9; return; }
  }
  throw new Error('kein Platz neben dem Objekt');
}
const lauf = (st, ms, cmds = []) => { const ev = []; for (let t = 0; t < ms && !st.over; t += T) ev.push(...tick(st, T, t === 0 ? cmds : [])); return ev; };
const hat = (ev, type, f = () => true) => ev.some(e => e.type === type && f(e));
const use = (u, o) => ({ type: 'interact', unit: u.i, obj: o.id });

// ---------- Termine, Freischaltung, Belohnungen ----------
test('Termine: vor dem 1.11. ist nichts da, die Werke öffnen ab dem 3.11. alle drei Tage, das Finale am 27.11., ab dem 28.11. bleibt nur seine Nachfrist, am 1.12. ist das Event weg', () => {
  const save = fresh();
  at('2027-10-31T23:59');
  assert.equal(J.eventVisible(M, EV), false);
  assert.deepEqual(EV.id, 'm11-blackout');
  assert.ok(A.missions.every(q => J.missionState(save, M, EV, q.id) === 'hidden'));
  const plan = [
    ['2027-11-01T00:00', ['m11-kerzen']], ['2027-11-02T23:59', []],
    ['2027-11-03T00:00', ['m11-werk-mitte']], ['2027-11-05T12:00', ['m11-farm']], ['2027-11-06T00:00', ['m11-werk-haspe']],
    ['2027-11-09T00:00', ['m11-werk-hohenlimburg']], ['2027-11-10T12:00', ['m11-aggregat']], ['2027-11-12T00:00', ['m11-werk-boele']],
    ['2027-11-14T12:00', ['m11-mms']], ['2027-11-15T00:00', ['m11-werk-eilpe']], ['2027-11-18T00:00', ['m11-werk-wehringhausen']],
    ['2027-11-20T12:00', ['m11-kommune']], ['2027-11-21T00:00', ['m11-werk-worringen']], ['2027-11-26T23:59', []], ['2027-11-27T00:00', [FINALE]],
  ];
  const da = new Set();
  for (const [wann, neu] of plan) {
    at(wann);
    for (const id of neu) da.add(id);
    assert.deepEqual(sichtbar(save).sort(), [...da].sort(), `am ${wann}`);
  }
  assert.equal(da.size, 13);
  // die Werke genau im Drei-Tage-Takt ab dem 3.11., in der Reihenfolge des Plans
  assert.deepEqual(WERKE.map(id => EV.missions[id].from), ['03', '06', '09', '12', '15', '18', '21'].map(d => `2027-11-${d}`));
  assert.equal(EV.missions[FINALE].from, '2027-11-27');
  // Kapitel: was noch keine sichtbare Mission hat, steht nicht da (das Finale-Kapitel erst am 27.)
  at('2027-11-01T10:00'); assert.deepEqual(J.eventView(save, M, EV).chapters.map(c => c.id), ['zuhause']);
  at('2027-11-04T10:00'); assert.deepEqual(J.eventView(save, M, EV).chapters.map(c => c.id), ['netz', 'zuhause']);
  at('2027-11-27T10:00'); assert.deepEqual(J.eventView(save, M, EV).chapters.map(c => c.id), ['netz', 'zuhause', 'lichtan']);
  // Nachfrist des Finales (nach: 3): Vom 28. bis zum 30.11. steht nur noch „Licht an“ da, und nur wenn alle sieben Werke laufen
  at('2027-11-28T00:00');
  assert.deepEqual([J.eventVisible(M, EV), sichtbar(save)], [true, []], 'ohne das Netz bleibt das Finale zu: Die Nachfrist zeigt nichts');
  for (const id of WERKE) save.questLog[id] = { done: true };
  for (const t of ['2027-11-28T00:00', '2027-11-30T23:59']) { at(t); assert.deepEqual([J.eventVisible(M, EV), sichtbar(save)], [true, [FINALE]], t); }
  at('2027-12-01T00:00');
  assert.equal(J.eventVisible(M, EV), false);
  assert.ok(A.missions.every(q => J.missionState(save, M, EV, q.id) === 'hidden'));
  setClock(null);
});

test('Besetzung im Event-Screen: Duos und Solos fest, Worringen alle fünf, Kerzenkommune und Finale mit Wahl', () => {
  const fest = id => J.teamRule(EV.missions[id]).fixed;
  assert.deepEqual(WERKE.map(fest), [['christian', 'micha'], ['viktor'], ['hildegard', 'ramona'], ['micha'], ['christian', 'viktor'], ['ramona'], ALLE]);
  assert.deepEqual(NEBEN.slice(0, 4).map(fest), [['viktor'], ['christian'], ['micha'], ['ramona']]);
  assert.deepEqual(J.teamRule(EV.missions['m11-kommune']), { min: 1, max: 3, exclude: [], fixed: null, hint: '' });
  assert.deepEqual(J.teamRule(EV.missions[FINALE]), { min: 1, max: 5, exclude: [], fixed: null, hint: '' });
  // Worringen und das Finale starten wirklich mit fünf Einheiten
  assert.equal(start('m11-werk-worringen').units.length, 5);
  assert.deepEqual(start(FINALE).units.map(u => u.id), ALLE);
  assert.equal(start(FINALE, 0, 7, ['hildegard']).units.length, 1);
});

test('Belohnungen: je Mission 4.000 Sats, Finale 12.000, Nebenmissionen bringen Batterien; den Grubenlampen-Rüther für alle sieben Stadtteile vergibt B (eine Stelle)', () => {
  const save = fresh();
  at('2027-11-27T12:00');
  const view = J.eventView(save, M, EV), karten = Object.fromEntries(view.chapters.flatMap(c => c.missions).map(q => [q.id, q]));
  for (const id of [...WERKE, ...NEBEN]) assert.deepEqual([karten[id].sats, karten[id].again], [4000, 400], id);
  assert.deepEqual([karten[FINALE].sats, karten[FINALE].again, karten[FINALE].state, karten[FINALE].lock], [12_000, 1200, 'locked', 'Erst müssen alle sieben Umspannwerke wieder laufen.']);
  // Zusammenführung: gesperrt über wenn(c) = alle sieben Stadtteile am Netz (eigene Werke oder gemeinsamer Stand von B), nicht mehr über needs
  assert.deepEqual([EV.missions[FINALE].needs, typeof EV.missions[FINALE].wenn], [undefined, 'function']);
  // gescheitert zahlt nichts
  let s0 = save.sats, r = J.finishMission(save, 'm11-kerzen', { result: 'fail', reason: 'abort', score: 0 });
  assert.deepEqual([r.reward.sats, save.sats - s0, r.gained], [0, 0, []]);
  // Nebenmissionen: 4.000 und einmalig Batterien ins Inventar des Monats
  const batt = { 'm11-kerzen': 2, 'm11-farm': 2, 'm11-aggregat': 3, 'm11-mms': 2, 'm11-kommune': 3 };
  let summe = 0;
  for (const id of NEBEN) {
    s0 = save.sats; r = J.finishMission(save, id, OK);
    summe += batt[id];
    assert.deepEqual([r.first, save.sats - s0, r.gained.map(g => g.lines)], [true, 4000, [[`+${batt[id]} Batterien`]]], id);
    assert.equal(save.jahr['m11-blackout'].inv.batterie, summe);
    s0 = save.sats; r = J.finishMission(save, id, OK);
    assert.deepEqual([save.sats - s0, r.gained, save.jahr['m11-blackout'].inv.batterie], [400, [], summe], `${id}: beim zweiten Mal nur 10 %, keine Batterien`);
  }
  assert.equal(summe, 12);
  assert.equal(J.missionState(save, M, EV, FINALE), 'locked', 'Nebenmissionen schalten das Finale nicht frei');
  // Werke: 4.000 je Werk; das siebte öffnet das Finale. Der legendäre Grubenlampen-Rüther kommt nicht von hier: Ihn vergibt B, sobald alle
  // sieben Stadtteile am Netz sind (js/jahr/m11-blackout/welt.js system.tick; geprüft in test/jahr/naehte.test.mjs).
  WERKE.forEach((id, k) => {
    s0 = save.sats; r = J.finishMission(save, id, OK);
    assert.equal(save.sats - s0, 4000, id);
    assert.equal(J.missionState(save, M, EV, FINALE), k === 6 ? 'open' : 'locked', `nach ${k + 1} Werken`);
    assert.deepEqual(r.gained, []); assert.equal(J.pendingPick(save), null);
  });
  assert.equal(EV.chapters[0].reward, undefined, 'keine zweite Vergabe als Kapitel-Belohnung');
  // Finale: 12.000, danach ist alles erledigt; es gibt keine weitere Abschlussbelohnung über den Plan hinaus
  s0 = save.sats; r = J.finishMission(save, FINALE, OK);
  assert.deepEqual([save.sats - s0, r.gained], [12_000, []]);
  assert.equal(EV.final, undefined);
  assert.equal(J.eventView(save, M, EV).done, 13);
  // B fragt das Geschaffte über c.done ab; der Stand übersteht Speichern und Laden
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.ok([...WERKE, FINALE].every(id => back.questLog[id].done));
  assert.equal(back.jahr['m11-blackout'].inv.batterie, 12);
  setClock(null);
});

test('Licht: alle Missionen sind dunkel; mit Batterien im Inventar spielt man mit der Taschenlampe, Batterien auf der Karte laden nach', () => {
  const save = fresh();
  at('2027-11-10T12:00');
  for (const q of A.missions) {
    assert.equal(typeof EV.missions[q.id].scale, 'function', q.id);
    assert.equal(J.missionFor(save, q.id), q, `${q.id}: ohne Batterien die Mission, wie sie ist`);
  }
  const ohne = start('m11-werk-mitte');
  assert.deepEqual([ohne.dark, ohne.light.r, ohne.light.left, ohne.mission.light.label], [true, 4.2, 150_000, 'Handy-Akku']);
  J.applyReward(save, M, { give: { batterie: 1 } });
  const hell = J.missionFor(save, 'm11-werk-mitte');
  assert.deepEqual([hell.light.label, hell.light.r, hell.id, hell.layouts.length], ['Taschenlampe', 5.8, 'm11-werk-mitte', 1]);
  const mit = start('m11-werk-mitte', 0, 7, undefined, hell);
  assert.deepEqual([mit.light.r, mit.light.left], [5.8, 260_000]);
  // der Akku läuft nur beim Gehen; leer = kleiner Kreis; Batterien laden nach
  lauf(ohne, 3000);
  assert.equal(ohne.light.left, 150_000);
  const u = ohne.units[0], e = objs(ohne, 'e')[0];
  ohne.light.left = 500;
  neben(ohne, u, objs(ohne, 'a')[0]);
  assert.ok(hat(lauf(ohne, 2000, [{ type: 'move', unit: 0, to: { x: u.x + 3, y: u.y + 3 } }]), 'lightOut'));
  neben(ohne, u, e);
  const ev = lauf(ohne, 3000, [use(u, e)]);
  assert.ok(hat(ev, 'use', x => x.light === 90_000));
  assert.deepEqual(questSummary(ohne).light, { left: 90_000, used: 1 });
  setClock(null);
});

// ---------- Regeln auf den Karten ----------
test('Regler auf Sollwert: rechtzeitig loslassen zählt; zu lange gedreht = Überlast, Wachen kommen, der Regler zählt nicht', () => {
  const st = start('m11-werk-mitte'), u = st.units[0], a = objs(st, 'a')[0];
  neben(st, u, a);
  let ev = lauf(st, 5200, [use(u, a)]);
  assert.ok(hat(ev, 'holdReady', e => e.over === 3000), 'nach 5 s steht die Nadel im grünen Feld');
  assert.equal(a.count, 0, 'zählt erst beim Loslassen');
  ev = lauf(st, 4000);
  const knall = ev.find(e => e.type === 'bang');
  assert.equal(knall?.text, 'ÜBERLAST!');
  assert.ok(hat(ev, 'noise', e => e.kind === 'bang' && e.r === 9));
  assert.deepEqual([a.count, st.objective.done], [0, 0]);
  // zweiter Versuch: stoppen, sobald es fertig ist
  lauf(st, 5200, [use(u, a)]);
  ev = lauf(st, 200, [{ type: 'stop', unit: 0 }]);
  assert.ok(hat(ev, 'use', e => e.ch === 'a' && e.text === 'Auf Sollwert!'));
  assert.deepEqual([a.count, st.objective.done, st.objective.total], [1, 1, 3]);
  // beliebig oft erwischt: Niemand fliegt raus, der Regler bleibt auf Sollwert, jedes Gespräch dauert höchstens 3,5 s
  const b = start('m11-werk-mitte'), v = b.units[0], ra = objs(b, 'a')[0];
  neben(b, v, ra, false);
  lauf(b, 5200, [use(v, ra)]); lauf(b, 200, [{ type: 'stop', unit: 0 }]);
  const posten = b.enemies.find(e => e.type === 'm11-wache' && !e.patrol.length);
  for (let n = 0; n < 400 && b.caught < 5; n++) { if (!v.held && v.immuneUntil <= b.time) Object.assign(v, { x: posten.x + Math.cos(posten.dir) * 1.2, y: posten.y + Math.sin(posten.dir) * 1.2, path: [] }); lauf(b, 500); }
  assert.deepEqual([b.caught >= 5, b.thrown, ra.count], [true, 0, 1]);
  assert.ok(b.enemies.every(e => e.opt.talks <= 3500));
});

test('Haspe: Regler sind besetzt, bis die Lüftung läuft; dann verlassen alle Wachen mit blocker das Werk, Schnupfen und Kanalbau bleiben', () => {
  for (const vi of [0, 1]) {
    const st = start('m11-werk-haspe', vi), u = st.units[0], a = objs(st, 'a')[0], l = objs(st, 'l')[0];
    assert.equal(st.enemies.filter(e => e.opt.blocker).length, 5);
    neben(st, u, a);
    let ev = lauf(st, 500, [use(u, a)]);
    assert.ok(hat(ev, 'fail', e => e.reason === 'occupied'), 'am Regler steht ein Wachmann');
    neben(st, u, l);
    ev = lauf(st, 6000, [use(u, l)]);
    assert.ok(hat(ev, 'use', e => e.ch === 'l'));
    assert.equal(ev.filter(e => e.say === 'Was ist DAS denn? Ich mach Pause. Draußen!').length, 5, 'alle fünf fliehen vor dem Geruch');
    lauf(st, 45_000);
    assert.deepEqual(st.enemies.filter(e => !e.gone).map(e => e.type).sort(), ['m11-monteur', 'm11-wache'], 'es bleiben der mit Schnupfen und der Monteur');
    assert.ok(st.enemies.find(e => !e.gone && e.type === 'm11-wache').lines.talk.some(s => /Hatschi/.test(s)));
    neben(st, u, a);
    lauf(st, 5700, [use(u, a)]); lauf(st, 200, [{ type: 'stop', unit: 0 }]);
    assert.equal(a.count, 1, 'jetzt ist der Regler frei');
  }
});

test('Hohenlimburg: ein Hund, der jemanden wittert, bellt und lockt die Wachen in Hörweite an', () => {
  const st = start('m11-werk-hohenlimburg'), u = st.units[0], hund = st.enemies.find(e => e.type === 'm11-hund');
  assert.equal(st.enemies.filter(e => e.type === 'm11-hund').length, 2);
  const wache = st.enemies.find(e => e.type === 'm11-wache');
  Object.assign(wache, { x: hund.x - 3, y: hund.y, path: [], patrol: [], home: { x: Math.floor(hund.x - 3), y: Math.floor(hund.y), wait: 0, dir: Math.PI } , dir: Math.PI });
  Object.assign(u, { x: hund.x + Math.cos(hund.dir) * 2, y: hund.y + Math.sin(hund.dir) * 2, path: [] });
  const ev = lauf(st, 3000);
  const bell = ev.find(e => e.type === 'bark');
  assert.ok(bell, 'der Hund bellt');
  assert.ok(bell.enemies.includes(wache.i), 'die Wache daneben kommt nachsehen');
  assert.ok(hat(ev, 'talk', e => e.enemy === hund.i && e.ms === 3000), 'der Hund stellt den Rüther');
});

test('Boele: Kameras lassen sich nur mit dem PS3-Controller hacken; gehackt bleibt der Scheinwerfer aus, ungehackt lockt er die Wachen an; Bewegungsmelder melden nur Bewegung', () => {
  const st = start('m11-werk-boele'), u = st.units[0], cams = [...objs(st, 'v'), ...objs(st, 'w')];
  assert.equal(cams.length, 5);
  assert.equal(objs(st, 'x').filter(o => o.content === 'hit').length, 1, 'der Controller liegt in genau einem Spind');
  const cam = objs(st, 'v')[0];
  neben(st, u, cam);
  let ev = lauf(st, 500, [use(u, cam)]);
  assert.ok(hat(ev, 'fail', e => e.reason === 'needs' && /PS3-Controller/.test(e.text)));
  // im Lichtfleck stehen, wenn er angeht: die Kamera meldet
  ev = lauf(st, 9000);
  assert.ok(hat(ev, 'zone', e => e.obj === cam.id && e.on));
  assert.ok(hat(ev, 'zoneHit', e => e.obj === cam.id && e.text === 'KAMERA! BILD AN DIE WACHE!'));
  assert.ok(hat(ev, 'noise', e => e.kind === 'sensor' && e.r === 11));
  // mit Controller hacken
  u.thing = 'controller';
  while (cam.zoneOn) lauf(st, 100);
  ev = lauf(st, 3500, [use(u, cam)]);
  assert.ok(hat(ev, 'use', e => e.obj === cam.id && e.text === 'Gehackt. Zeigt jetzt die Wiederholung von gestern.'));
  assert.equal(u.thing, 'controller', 'der Controller bleibt in der Hand');
  ev = lauf(st, 12_000);
  assert.equal(cam.zoneOn, false);
  assert.equal(hat(ev, 'zoneHit', e => e.obj === cam.id), false, 'gehackt meldet sie nichts mehr');
  // Bewegungsmelder: stehen bleiben, solange er leuchtet
  const b = start('m11-werk-boele'), v = b.units[0], m = objs(b, 'm')[0];
  neben(b, v, m);
  assert.equal(hat(lauf(b, 12_000), 'zoneHit', e => e.obj === m.id), false, 'wer still steht, wird nicht gemeldet');
  while (!m.zoneOn) lauf(b, 100);
  ev = lauf(b, 1500, [{ type: 'move', unit: 0, to: { x: v.x + 2, y: v.y } }]);
  assert.ok(hat(ev, 'zoneHit', e => e.obj === m.id && e.text === 'PIEP! BEWEGUNG!'));
});

test('Eilpe: Stefan dreht auf seiner Runde den Regler der Trafohalle wieder runter, die anderen lässt er stehen', () => {
  const st = start('m11-werk-eilpe'), stefan = st.enemies.find(e => e.type === 'stefan');
  for (const u of st.units) u.immuneUntil = 1e9;
  for (const ch of 'ac') Object.assign(objs(st, ch)[0], { count: 1, done: true, doneAt: 0 });
  const ev = lauf(st, 60_000);
  const r = ev.filter(e => e.type === 'reset');
  assert.ok(r.length >= 1 && r.every(e => e.enemy === stefan.i && e.obj === objs(st, 'c')[0].id), 'nur der Regler an seinem Weg');
  assert.ok(Q['m11-werk-eilpe'].lines.stefan.reset.includes(r[0].say));
  assert.deepEqual('abc'.split('').map(ch => objs(st, ch)[0].count), [1, 0, 0], 'der im Schalthaus Nord steht noch');
});

test('Wehringhausen und Worringen: Stefan geht von selbst zu jedem Regler, der zu lange auf Sollwert steht (90 s, in Worringen 60 s), den Abgang zur Schanze lässt er', () => {
  const w = start('m11-werk-wehringhausen'), a = objs(w, 'a')[0];
  w.units[0].immuneUntil = 1e9;
  Object.assign(a, { count: 1, done: true, doneAt: 0 });
  assert.equal(hat(lauf(w, 88_000), 'reset'), false, 'vor Ablauf der Uhr nicht');
  assert.ok(hat(lauf(w, 60_000), 'reset', e => e.obj === a.id), 'danach geht er hin, egal wo der Regler steht');
  const st = start('m11-werk-worringen'), z = objs(st, 'z')[0];
  for (const u of st.units) u.immuneUntil = 1e9;
  Object.assign(z, { count: 1, done: true, doneAt: 0 });
  Object.assign(objs(st, 'b')[0], { count: 1, done: true, doneAt: 0 });
  const ev = lauf(st, 110_000);
  assert.ok(hat(ev, 'reset', e => e.obj === objs(st, 'b')[0].id));
  assert.equal(z.count, 1, 'der Abgang zur Schanze bleibt');
  assert.deepEqual([st.objective.total, Q['m11-werk-worringen'].legend.z.goal], [4, true], 'drei Regler und die Schanze');
});

test('Nebenmissionen: Ramona nimmt das Netzteil ab (es liegt wieder im Stapel), Hildegard die M&Ms, Stefan die Sicherung; Christian und das Plenum schauen im Takt weg', () => {
  for (const [id, wer, ding, ch] of [['m11-aggregat', 'ramona', 'netzteil', 'p'], ['m11-mms', 'hildegard', 'mms', 'u'], ['m11-kommune', 'stefan', 'sicherung', 'x']]) {
    const st = start(id), u = st.units[0], dieb = st.enemies.find(e => e.type === wer), quelle = objs(st, ch).find(o => o.content === 'hit');
    assert.ok(dieb.opt.confiscate, `${id}: ${wer} nimmt ab`);
    neben(st, u, quelle, false);
    lauf(st, 3000, [use(u, quelle)]);
    assert.equal(u.thing, ding, `${id}: gefunden`);
    Object.assign(dieb, { state: 'patrol', away: false, calmUntil: 0 }); dieb.opt.takt = null;
    Object.assign(u, { x: dieb.x + Math.cos(dieb.dir) * 1.2, y: dieb.y + Math.sin(dieb.dir) * 1.2, path: [], immuneUntil: 0 });
    const ev = lauf(st, 4000);
    const t = ev.find(e => e.type === 'talk');
    assert.equal(t?.took, ding, `${id}: abgenommen`);
    assert.ok(Q[id].lines[wer].take.includes(t.say), `${id}: eigener Spruch`);
    assert.deepEqual([u.thing, quelle.count, quelle.open], [null, 0, true], `${id}: liegt wieder an seinem Platz`);
    // nach dem Gespräch lässt sich die Sache dort wieder holen
    lauf(st, 8000); u.immuneUntil = 1e9;
    neben(st, u, quelle);
    lauf(st, 3000, [use(u, quelle)]);
    assert.equal(u.thing, ding, `${id}: wieder geholt`);
  }
  // Ramona beachtet Micha mit leeren Händen nicht, Hildegard spannt auch Leute mit leeren Händen ein
  assert.ok(!start('m11-aggregat').enemies.find(e => e.type === 'ramona').opt.always);
  assert.ok(start('m11-mms').enemies.find(e => e.type === 'hildegard').opt.always);
  // Takt: Christian prüft die Hashrate, das Plenum stimmt ab
  const k = start('m11-kerzen'), chr = k.enemies.find(e => e.type === 'christian');
  lauf(k, 5000); assert.equal(chr.away, false);
  lauf(k, 6000); assert.equal(chr.away, true, 'in den letzten 6 von 16 s schaut er auf die Hashrate');
  const s = start('m11-kommune');
  lauf(s, 15_000);
  assert.equal(s.enemies.filter(e => e.type === 'm11-kommunarde' && e.away).length, 6, 'das Plenum stimmt ab, alle sechs schauen zur Mitte');
});

test('Die Farm retten: die Kabeltrommel reicht für alle drei Stränge, Hildegard zieht den Stecker an ihrem Weg wieder, aber höchstens zweimal', () => {
  const st = start('m11-farm'), u = st.units[0], r = objs(st, 'r')[0], q = objs(st, 'q')[0], hilde = st.enemies.find(e => e.type === 'hildegard');
  neben(st, u, r);
  assert.ok(hat(lauf(st, 500, [use(u, r)]), 'fail', e => e.reason === 'needs' && /Verlängerungskabel/.test(e.text)));
  neben(st, u, q); lauf(st, 2500, [use(u, q)]);
  assert.equal(u.thing, 'kabel');
  Object.assign(r, { count: 1, done: true, doneAt: 0 });
  const ev = lauf(st, 60_000);
  assert.ok(hat(ev, 'reset', e => e.enemy === hilde.i && e.obj === r.id && Q['m11-farm'].lines.hildegard.reset.includes(e.say)));
  assert.deepEqual([hilde.opt.resets, hilde.opt.resetMax], ['r', 2]);
  const t = objs(st, 't')[0]; u.immuneUntil = 1e9;
  neben(st, u, t); lauf(st, 6000, [use(u, t)]);
  assert.deepEqual([t.count, u.thing], [1, 'kabel'], 'einmal holen reicht');
});

test('Finale: die Last der Farm läuft hoch (ohne Lastabwurf nach 210 s Überlast), der Hauptschalter ist abgeschlossen und von Stefan besetzt, die Durchsage lockt ihn weg', () => {
  // nichts tun = gescheitert, mit eigenem Text
  const leer = start(FINALE);
  for (const u of leer.units) u.immuneUntil = 1e9;
  const ende = lauf(leer, 220_000).find(e => e.type === 'end');
  assert.deepEqual({ result: ende.result, reason: ende.reason, text: ende.text }, { result: 'fail', reason: 'burnt', text: Q[FINALE].texts.burnt });
  assert.ok(leer.time >= 210_000 && leer.time < 211_000);
  // Lastabwurf bringt eine Minute zurück (nie über 210 s hinaus) und ist danach 25 s gesperrt
  const st = start(FINALE), u = st.units[0], o = objs(st, 'o')[0], h = objs(st, 'h')[0], stefan = st.enemies.find(e => e.type === 'stefan');
  for (const x of st.units) x.immuneUntil = 1e9;
  lauf(st, 100_000);
  neben(st, u, o);
  let ev = lauf(st, 3000, [use(u, o)]);
  assert.ok(hat(ev, 'use', e => e.ch === 'o' && e.oven === 270_000), `Uhr von 210 auf 270 s: ${st.oven.until}`);
  assert.ok(hat(lauf(st, 500, [use(u, o)]), 'fail', e => e.reason === 'wait'));
  // Schalthaus: abgeschlossen, ohne Schlüssel kein Weg; Stefan sitzt am Hauptschalter
  assert.equal(st.doors.filter(d => d.locked).length, 1);
  assert.ok(hat(lauf(st, 500, [use(u, objs(st, 'g')[0])]), 'fail', e => e.reason === 'path'), 'ins Schalthaus führt nur die verschlossene Tür');
  assert.ok(stefan.opt.blocker && Math.hypot(stefan.x - h.x - 0.5, stefan.y - h.y - 0.5) <= 1.6);
  Object.assign(stefan, { calmUntil: 1e9 });
  neben(st, u, h);
  assert.ok(hat(lauf(st, 500, [use(u, h)]), 'fail', e => e.reason === 'occupied'));
  // Durchsage: Stefan geht zum Tor
  const d = objs(st, 'd')[0];
  neben(st, u, d);
  ev = lauf(st, 4000, [use(u, d)]);
  assert.ok(ev.some(e => e.say === 'Gratis Bulletproof Coffee am Tor? Bin unterwegs.'));
  neben(st, u, h);
  lauf(st, 3000);
  ev = lauf(st, 9000, [use(u, h)]);
  assert.ok(hat(ev, 'use', e => e.ch === 'h' && e.text === 'LICHT AN!'));
  assert.deepEqual([st.objective.done, st.objective.total], [1, 4]);
  // allein geht es auch (Team 1 bis 5): Schlüssel, Tür, Durchsage, drei Abgänge, Hauptschalter, zwischendurch Lastabwurf
  for (const [vi, seed] of [[0, 7], [1, 3]]) {
    const solo = start(FINALE, vi, seed, ['hildegard']), log = loese(solo, PLAN[FINALE]);
    assert.equal(solo.result, 'success', `allein, Variante ${vi}: ${solo.result} ${solo.reason} nach ${Math.round(solo.time / 1000)} s`);
    assert.equal(solo.doors.some(d => d.locked), false, 'mit dem Schlüssel aufgeschlossen');
    console.log(`  ${FINALE} allein: ${Math.round(solo.time / 1000)} s (${solo.caught}× erwischt, ${solo.thrown}× zurück, ${log.use} Aktionen)`);
  }
});

test('Schauplätze: drei eigene mit gelben Taschenlampenkegeln und eigenem Kachelmaler (Trafo, Mining-Rig, Kerzen), der in seiner Kachel bleibt', () => {
  assert.deepEqual(Object.keys(A.themes), ['m11-werk', 'm11-keller', 'm11-haus']);
  assert.deepEqual(new Set(A.missions.map(q => q.theme)), new Set(Object.keys(A.themes)));
  for (const [id, t] of Object.entries(A.themes)) {
    assert.equal(THEMES[id], t);
    assert.deepEqual([t.cone, t.coneK > 1], ['#F2C94C', true], `${id}: Kegel`);
    assert.ok(!t.lamp && !t.lights, `${id}: im Blackout brennt keine Laterne und keine Lichterkette`);
    const n = [];
    const K = { px: (g, c, x, y, w = 1, h = 1) => { assert.match(c, /^#[0-9a-fA-F]{6}$/); assert.ok(x >= 0 && y >= 0 && x + w <= 16 && y + h <= 16, `${id}: ${x},${y} ${w}×${h} ragt über die Kachel`); n.push(c); }, hash: () => 0.5 };
    assert.notEqual(t.paint.deco(null, t, {}, 3, 4, K), false);
    assert.ok(n.length >= 8, `${id}: malt etwas`);
    assert.ok(A.themeBg[id]);
  }
  // jede Karte nutzt ihre Deko wirklich
  for (const q of A.missions) if (q.id !== 'm11-aggregat') assert.ok(q.layouts[0].map.some(r => r.includes('T')), `${q.id}: Deko auf der Karte`); // Michas Garage hat keine Rigs
});
