import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuest, tick, tileAt } from '../js/quest/engine.js';
import { EVENT_BY_ID } from '../js/quest/advent-missions.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';
import { seededRng } from '../js/quests.js';

// v18 Türchen PC Sale (3, 11, 19) und Mosel (5, 16, 21): jede Tür wird mit der echten Engine durchgespielt.
// Wachen starten je nach Setup-Seed an einem anderen Punkt ihrer Runde (buildSetup), deshalb hat jede Lösung ihren festen Seed.
// Schritt: [abMs, 'go', x, y, einheit?] läuft zur Kachel, [abMs, 'use', x, y, einheit?] benutzt das Objekt auf der Kachel.
// Ein Schritt beginnt frühestens zu seiner Zeit und erst, wenn die Einheit steht. Der Zufall der Engine (rng) darf nichts ändern:
// jede Lösung läuft mit mehreren rng-Seeds und bleibt ungesehen (kein Festquatschen).
const SOL = {
  'alles-raus': { seed: 5, team: ['ramona'], steps: [
    [0,'go',7,10], [2100,'use',8,10], [3300,'go',5,10], [10600,'go',6,10], [11050,'go',6,8], [11950,'go',5,7], [12550,'go',5,6], [13000,'go',4,5],
    [13600,'use',3,4], [17600,'go',4,2], [18650,'go',5,1], [19150,'go',8,1], [20200,'go',8,4], [21250,'go',9,5], [22150,'go',9,6], [22750,'go',9,7],
    [23100,'go',10,7], [23450,'go',11,8], [23950,'go',11,12], [25350,'go',9,12], [26050,'go',9,11], [26400,'use',8,10], [27600,'go',9,12],
    [28050,'go',11,12], [28950,'go',11,10], [29850,'go',12,9], [30450,'go',13,9], [30900,'go',15,7], [32850,'go',16,7], [33300,'go',16,6],
    [33750,'go',17,5], [34350,'go',17,4], [34800,'use',18,5], [38800,'go',17,2], [39500,'go',16,1], [40000,'go',9,1], [42450,'go',9,3],
    [43150,'go',8,4], [44850,'go',8,7], [45900,'go',6,7], [46900,'go',6,10], [47950,'go',7,10], [48300,'use',8,10], [49500,'go',7,11],
    [49950,'go',8,11], [50400,'go',9,12], [51000,'go',11,12], [51950,'go',11,8], [53750,'go',10,8], [54350,'go',9,7], [54950,'go',9,1],
    [57650,'go',10,1], [58100,'use',11,2],
  ] },
  'selbstgebrannt': { seed: 13, team: ['micha'], steps: [
    [0,'go',5,10], [1400,'go',6,11], [1900,'go',8,11], [2600,'go',8,10], [2950,'go',10,8], [3950,'go',11,8], [4300,'go',12,7], [6050,'go',13,7],
    [6400,'go',14,6], [6900,'go',13,5], [8250,'go',12,5], [8600,'use',11,4], [14600,'go',13,5], [14950,'go',13,3], [21650,'go',13,4], [31000,'go',13,3],
    [31600,'go',13,2], [31950,'go',14,2], [34550,'go',14,4], [37500,'go',14,5], [37850,'go',13,5], [39750,'go',12,5], [40100,'use',11,4],
    [46100,'go',8,5], [47500,'go',5,2], [49000,'go',2,2], [50050,'go',2,6], [56100,'go',3,5], [57700,'go',5,5], [58400,'go',6,6], [60300,'go',8,4],
    [61350,'go',9,3], [62000,'go',9,2], [62350,'go',14,2], [66350,'go',14,4], [69300,'go',14,5], [69650,'go',13,5], [71250,'go',12,5],
    [71600,'use',11,4], [77600,'go',12,6], [77950,'go',9,9], [79450,'go',9,10], [79800,'go',8,11], [80300,'go',2,11],
  ] },
  'letzter-controller': { seed: 5, team: ['micha'], steps: [
    [0,'go',21,1], [7000,'go',21,3], [7700,'go',16,3], [15150,'go',16,4], [15750,'go',16,5], [16100,'go',21,5], [17850,'go',21,7], [18550,'go',20,7],
    [18900,'use',19,8],
  ] },
  'letzter-controller#schlange': { seed: 5, team: ['micha'], steps: [
    [0,'go',21,1], [7000,'go',21,3], [7700,'go',15,3], [10200,'go',6,3], [13350,'go',6,4], [13700,'go',5,5], [14200,'go',4,5], [14550,'go',4,7],
    [15250,'go',18,7], [20150,'use',19,8],
  ] },
  'frostschutz': { seed: 5, team: ['viktor'], steps: [
    [0,'go',7,1], [2400,'go',8,2], [2950,'go',9,2], [3350,'go',11,4], [4450,'go',13,4], [5250,'go',14,3], [6900,'use',15,3], [12900,'go',13,4],
    [13450,'go',11,4], [14250,'go',10,3], [14800,'go',6,3], [16400,'go',6,5], [17200,'go',5,5], [17600,'go',5,7], [18400,'go',11,7], [21050,'go',12,8],
    [21600,'go',13,8], [22000,'go',14,9], [22700,'go',16,9], [30550,'go',17,9], [30950,'go',18,10], [31500,'use',19,10], [37500,'go',17,10],
    [37900,'go',16,9], [38700,'go',15,9], [39100,'go',15,8], [39500,'go',14,7], [40250,'go',14,4], [41450,'go',11,4], [42750,'go',10,5],
    [43300,'go',9,5], [44150,'go',4,5], [46150,'go',2,7], [47250,'go',2,9], [48050,'use',2,10], [54050,'go',2,6], [55250,'go',3,5], [56550,'go',6,5],
    [57750,'go',6,3], [58550,'go',3,3], [59750,'go',2,2],
  ] },
  'eisbaden': { seed: 1, team: ['micha', 'christian'], steps: [
    [0,'go',3,5], [700,'go',4,6], [1200,'go',8,6], [2600,'go',8,2], [4000,'go',12,2], [10700,'go',18,2], [12800,'go',19,3], [13300,'go',19,10],
    [15650,'go',2,6,1], [16000,'go',3,7,1], [16500,'go',3,11,1], [17900,'go',4,12,1], [18400,'go',15,12,1], [22250,'go',15,8,1], [23650,'go',17,8,1],
    [24350,'go',20,11,1],
  ] },
  'passwort': { seed: 41, team: ['micha'], steps: [
    [0,'go',6,9], [1750,'go',7,10], [5000,'go',8,10], [5350,'go',9,9], [5850,'go',9,7], [12950,'go',10,7], [13300,'go',10,5], [14000,'go',9,5],
    [23000,'go',8,4], [23500,'go',4,4], [24900,'use',3,3], [30900,'go',7,4], [35500,'go',9,4], [36200,'go',10,3], [36700,'go',11,3], [37800,'go',12,3],
    [38150,'go',13,4], [38650,'go',16,4], [39700,'use',17,3], [49700,'go',16,1], [50750,'go',20,1], [52150,'go',20,4], [55300,'go',20,6],
    [56000,'go',19,7], [56500,'go',17,7], [57200,'go',14,10], [58700,'go',2,10],
  ] },
};

function start(id, { seed = SOL[id].seed, team = SOL[id].team, rng = 1 } = {}) {
  const m = EVENT_BY_ID[id];
  assert.ok(m, `${id} fehlt`);
  return createQuest({ mission: m, setup: { layoutId: m.layouts[0].id, variantId: m.layouts[0].variants[0].id, mirror: false, seed }, team: team.map(t => makeFighter(RUETHER_BY_ID[t])), rng: seededRng(rng) });
}
const idle = u => !u.path.length && !u.busy && !u.intent && !u.held;
function play(st, steps, until = 0) {
  const ev = [], step = cmds => ev.push(...tick(st, 50, cmds));
  for (const [at, kind, x, y, ui = 0] of steps) {
    const u = st.units[ui];
    while (!st.over && (st.time < at || !idle(u))) step([]);
    if (st.over) break;
    step([kind === 'go' ? { type: 'move', unit: ui, to: { x: x + 0.5, y: y + 0.5 } } : { type: 'interact', unit: ui, obj: { x, y } }]);
  }
  while (!st.over && (st.time < until || (!until && st.units.some(u => !idle(u))))) step([]);
  return ev;
}
const has = (ev, type, f = () => true) => ev.some(e => e.type === type && f(e));
const later = (steps, ms) => steps.map(([at, ...r]) => [at + ms, ...r]);

// Lösung durchspielen: Erfolg, ungesehen, Spielzeit im Fenster; mit drei rng-Seeds dieselbe Zeit
function solves(id, { min, max, extract = false }) {
  let time = null;
  for (const rng of [1, 2, 3]) {
    const st = start(id, { rng }), ev = play(st, SOL[id].steps);
    if (extract) { assert.ok(!st.over, `${id}: vorzeitig zu Ende (${st.reason})`); ev.push(...tick(st, 50, [{ type: 'extract' }])); }
    assert.equal(st.result, 'success', `${id} rng ${rng}: ${st.reason}`);
    assert.equal(st.caught, 0, `${id}: gesehen worden`);
    assert.ok(!has(ev, 'suspicious') && !has(ev, 'bark'), `${id}: Wache misstrauisch`);
    assert.ok(st.time >= min && st.time <= max, `${id}: Spielzeit ${st.time} ms außerhalb ${min}–${max}`);
    assert.ok(st.time < st.timeLimit, `${id}: Zeitgrenze`);
    time ??= st.time;
    assert.equal(st.time, time, `${id}: Zufall ändert die Lösung`);
  }
  return time;
}

// ---------- Tür 3: Alles muss raus ----------
test('alles-raus: drei Schilder nacheinander aus dem Karton, das am Kopfregal zuletzt; alle hängen gleichzeitig', () => {
  const t = solves('alles-raus', { min: 60_000, max: 170_000 });
  assert.equal(t, 62_100);
});
test('alles-raus: Schild am Kopfregal zuerst gehängt, der Detektiv nimmt es auf seiner Runde wieder ab', () => {
  const st = start('alles-raus'), sign = st.objs.find(o => o.x === 11 && o.y === 2);
  const ev = play(st, SOL['alles-raus'].steps.slice(0, 2));
  assert.equal(st.units[0].thing, 'schild');
  ev.push(...play(st, [[0, 'use', 11, 2]], 70_000));
  assert.ok(ev.some(e => e.type === 'use' && e.obj === sign.id), 'Schild hing');
  assert.ok(has(ev, 'objective', e => e.done === 1), 'zählte kurz');
  const r = ev.find(e => e.type === 'reset');
  assert.ok(r && r.obj === sign.id, 'wieder abgehängt');
  assert.equal(sign.count, 0);
  assert.equal(st.objective.done, 0);
  assert.equal(st.over, false);
});

// ---------- Tür 11: Selbstgebrannt ----------
test('selbstgebrannt: je Runde des Chefs ein Rohling, dazwischen in Deckung, dann raus', () => {
  const t = solves('selbstgebrannt', { min: 60_000, max: 170_000, extract: true });
  assert.equal(t, 82_300);
});
test('selbstgebrannt: wer am PC stehen bleibt, bis der Chef herumkommt, verliert den Rohling', () => {
  const st = start('selbstgebrannt'), pc = st.objs.find(o => o.ch === 'b');
  const ev = play(st, [[0, 'use', 11, 4], [0, 'use', 11, 4], [0, 'use', 11, 4]], 45_000);
  assert.ok(has(ev, 'talk'), 'festgequatscht');
  assert.ok(has(ev, 'interactCancel', e => e.reason === 'erwischt' || e.reason === 'entdeckt'), 'Brennen abgebrochen');
  assert.ok(pc.count < 3, 'nicht alle drei geschafft');
});

// ---------- Tür 19: Der letzte Controller ----------
// Ohne Zutun sind die Trollkids nach 24,9 s am Regal (Start nach 15 s, der Kassen-Detektiv hält sie einmal 3 s auf).
test('letzter-controller: Lösung durch die Lücke im Absperrband gewinnt vor den Trollkids', () => {
  const t = solves('letzter-controller', { min: 15_000, max: 170_000 });
  assert.equal(t, 19_900);
});
test('letzter-controller: zweiter Weg, die ganze Schlange ohne Lücken, gewinnt knapp', () => {
  const st = start('letzter-controller'), ev = play(st, SOL['letzter-controller#schlange'].steps);
  assert.equal(st.result, 'success');
  assert.equal(st.caught, 0);
  assert.equal(st.time, 21_150);
  assert.ok(has(ev, 'runnerHeld'), 'die Kinder waren schon unterwegs und wurden aufgehalten');
});
test('letzter-controller: Trödeln verliert das Rennen; der Kassen-Detektiv hält auch die Kinder auf', () => {
  const idle0 = start('letzter-controller'), ev0 = play(idle0, [], 60_000);
  assert.equal(idle0.result, 'fail');
  assert.equal(idle0.reason, 'race');
  assert.equal(idle0.time, 24_900);
  assert.ok(has(ev0, 'runnerHeld', e => idle0.enemies[e.by].type === 'detektiv'), 'Detektiv hält die Kinder auf');
  assert.equal(ev0.find(e => e.type === 'end').text, EVENT_BY_ID['letzter-controller'].texts.race);
  for (const key of ['letzter-controller', 'letzter-controller#schlange']) {
    const st = start('letzter-controller');
    play(st, later(SOL[key].steps, 5500));
    assert.equal(st.result, 'fail', key);
    assert.equal(st.reason, 'race', key);
  }
});
test('letzter-controller: in der ersten Lücke steht Micha und quatscht fest', () => {
  const st = start('letzter-controller');
  const ev = play(st, [[0, 'go', 13, 1], [0, 'go', 13, 3]], 12_000);
  const t = ev.find(e => e.type === 'talk');
  assert.ok(t, 'festgequatscht');
  assert.equal(st.enemies[t.enemy].type, 'micha');
});

// ---------- Tür 5: Frostschutz ----------
test('frostschutz: drei Heizlüfter ausstecken und zurück auf die Fußmatte', () => {
  const t = solves('frostschutz', { min: 60_000, max: 170_000, extract: true });
  assert.equal(t, 60_300);
});
test('frostschutz: der Dackel bellt, und ist der Platzwart in Hörweite, kommt er nachsehen', () => {
  // Wer sich an der Zeltwiese in den Weg des Dackels stellt, wird verbellt. Je nach Startlage ist der Platzwart nah genug (6 Felder).
  let barks = 0, lured = 0;
  for (const seed of [0, 1, 2, 3, 5, 7, 8, 9]) {
    const st = start('frostschutz', { seed });
    const dog = st.enemies.find(e => e.type === 'dackel'), wart = st.enemies.find(e => e.type === 'platzwart');
    const ev = play(st, [[0, 'go', 4, 3], [0, 'go', 6, 5], [0, 'go', 17, 10]], 40_000);
    const b = ev.find(e => e.type === 'bark');
    if (!b) continue;
    barks++;
    assert.equal(b.enemy, dog.i);
    if (b.enemies.includes(wart.i)) lured++;
  }
  assert.ok(barks >= 6, `Dackel bellt (${barks} von 8 Lagen)`);
  assert.ok(lured >= 1, `Platzwart kommt (${lured} von 8 Lagen)`);
});

// ---------- Tür 16: Eisbaden ----------
test('eisbaden: zwei Einheiten auf zwei getrennten Wegen, hinter Stefans Rücken und unten herum', () => {
  const t = solves('eisbaden', { min: 20_000, max: 170_000 });
  assert.equal(t, 25_100);
});
test('eisbaden: jede Platte bricht hinter der Einheit; der kürzeste Weg nimmt der zweiten die Platten weg', () => {
  const st = start('eisbaden');
  // Einheit 1 tippt einfach den Parkplatz an: kürzester Weg über die Mitte, an Stefans Eisloch vorbei
  const ev = play(st, [[0, 'go', 19, 10, 0]], 60_000);
  assert.equal(tileAt(st, st.units[0].x, st.units[0].y), 'Z');
  assert.ok(ev.filter(e => e.type === 'iceBreak').length >= 10, 'Platten gebrochen');
  for (const [x, y] of [[5, 6], [10, 7], [16, 8]]) assert.equal(tileAt(st, x, y), 'W', `Platte ${x},${y} ist Wasser`);
  // die zweite kommt nicht mehr hinüber
  const f = tick(st, 50, [{ type: 'move', unit: 1, to: { x: 20.5, y: 11.5 } }]).find(e => e.type === 'fail');
  assert.ok(f && f.reason === 'path', 'kein Weg mehr');
  assert.equal(st.over, false);
});
test('eisbaden: Stefan am Steg quatscht fest, wer vor seinem Eisloch übers Eis läuft', () => {
  const st = start('eisbaden');
  st.enemies[0].coffeeAt = Infinity; // ohne Kaffeepause, sonst hängt es am Zufall
  const ev = play(st, [[0, 'go', 19, 10, 0]], 60_000);
  const t = ev.find(e => e.type === 'talk');
  assert.ok(t && st.enemies[t.enemy].type === 'bernd', 'Stefan hält auf');
  assert.match(t.say, /Kieser|Bulletproof/);
});

// ---------- Tür 21: Passwort ----------
test('passwort: Zettel abschreiben, am Dackel vorbei zum Router und zurück', () => {
  const t = solves('passwort', { min: 60_000, max: 170_000, extract: true });
  assert.equal(t, 62_700);
});
test('passwort: ohne Passwort kein Neustart; der Dackel im Flur bellt', () => {
  const st = start('passwort');
  const f = tick(st, 0, [{ type: 'interact', unit: 0, obj: { x: 17, y: 3 } }]).find(e => e.type === 'fail');
  assert.equal(f.reason, 'needs');
  const ev = play(st, [[0, 'go', 10, 7], [0, 'go', 10, 4], [0, 'go', 13, 4]], 30_000);
  const b = ev.find(e => e.type === 'bark');
  assert.ok(b && st.enemies[b.enemy].type === 'dackel', 'Dackel bellt');
  assert.ok(st.caught >= 1);
});
