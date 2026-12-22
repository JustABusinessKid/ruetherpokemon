// Rabino Expo, Agent A: je Mission und Variante ein Durchlauf mit der echten Engine bis zum Erfolg, dazu die Kniffe der Missionen.
// Der Bot schleicht nicht: Er arbeitet die Kette stur ab, lässt sich festquatschen, bestehlen und rauswerfen. Das zeigt, dass jede
// Mission auch dann lösbar bleibt (abgenommene Sachen liegen wieder an der Quelle, Speicherpunkte, Schlüsseltür) und gibt eine
// Obergrenze für die Spieldauer. Wer schleicht, ist schneller.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../../js/jahr/index.js';
import { createQuest, tick, questSummary } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';

const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const F = id => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level: 5 });
function start(id, team, seed = 7, vi = 0) {
  const m = EVENT_BY_ID[id], l = m.layouts[0];
  return createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[vi].id, mirror: false, seed }, team: team.map(F), rng: rngOf(seed) });
}
const T = 50, idle = u => !u.busy && !u.intent && !u.path.length && !u.held;
const mid = o => ({ x: o.x + 0.5, y: o.y + 0.5 }), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const count = (log, ev) => { for (const e of ev) log[e.type] = (log[e.type] || 0) + 1; };
// Einen Befehl an Einheit ui so oft geben (höchstens einmal je Sekunde, nur wenn sie nichts tut), bis ok() stimmt
function until(st, ui, cmd, ok, log, maxMs = 600_000) {
  const end = st.time + maxMs;
  let last = -1e9;
  while (!st.over && !ok() && st.time < end) {
    const give = idle(st.units[ui]) && st.time - last >= 1000;
    if (give) last = st.time;
    count(log, tick(st, T, give ? [cmd()] : []));
  }
  return ok() || st.over;
}
const useN = D => D.n ?? ((D.gives && !D.goal) || D.oven ? Infinity : 1);
const use = (ui, o) => () => ({ type: 'interact', unit: ui, obj: o.id });
// Die Sache holen: an der nächsten Quelle, die noch etwas hergibt (Suchgruppen der Reihe nach; Zutaten zuerst)
function fetch(st, ui, thing, log) {
  const u = st.units[ui];
  for (let k = 0; k < 30 && u.thing !== thing && !st.over; k++) {
    const o = st.objs.filter(x => { const D = st.legend[x.ch]; return D?.gives === thing && (D.kind === 'search' ? !x.open || (x.content === 'hit' && !x.count) : x.count < useN(D)); }).sort((a, b) => dist(mid(a), u) - dist(mid(b), u))[0];
    assert.ok(o, `${st.missionId}: keine Quelle mehr für ${thing}`);
    const D = st.legend[o.ch], n0 = o.count, open0 = o.open;
    if (D.needs && !o.free) fetch(st, ui, D.needs, log);
    until(st, ui, use(ui, o), () => u.thing === thing || o.open !== open0 || o.count !== n0, log, 120_000);
  }
  assert.ok(st.over || u.thing === thing, `${st.missionId}: ${thing} nicht bekommen`);
}
// Ein Ziel-Objekt einmal mehr erledigen (holt, was es braucht; fängt von vorn an, wenn unterwegs etwas abgenommen wird)
function goal(st, ui, o, log) {
  const u = st.units[ui], D = st.legend[o.ch], n0 = o.count, missing = () => D.needs && !o.free && u.thing !== D.needs;
  for (let k = 0; k < 60 && o.count <= n0 && !st.over; k++) {
    if (missing()) fetch(st, ui, D.needs, log);
    until(st, ui, use(ui, o), () => o.count > n0 || missing(), log, 120_000);
  }
  assert.ok(st.over || o.count > n0, `${st.missionId}: ${D.name} bei ${st.time} ms nicht geschafft (trägt ${u.thing})`);
}
const objs = (st, ch) => st.objs.filter(o => o.ch === ch);
function unlock(st, ui, log) {
  const d = st.doors.find(x => x.locked), u = st.units[ui];
  for (let k = 0; k < 30 && d.locked && !st.over; k++) {
    fetch(st, ui, st.mission.key, log);
    until(st, ui, () => ({ type: 'door', unit: ui, door: d.id }), () => !d.locked || u.thing !== st.mission.key, log, 120_000);
  }
  assert.ok(!d.locked, `${st.missionId}: Tür bleibt zu`);
}
function toPad(st, ui, ok, log) { const p = st.pads[ui % st.pads.length]; return until(st, ui, () => ({ type: 'move', unit: ui, to: { x: p.x + 0.5, y: p.y + 0.5 } }), ok, log, 120_000); }
const finishUp = st => { for (let t = 0; t < 2000 && !st.over; t += T) tick(st, T, []); };

// Je Mission: Team des Durchlaufs und der Weg des Bots
const WEGE = {
  'm03-lambo': { team: ['hildegard', 'micha', 'ramona'], go(st, log) { const tafel = objs(st, 'i')[0]; for (const ui of [0, 1, 2]) goal(st, ui, tafel, log); } },
  'm03-teilnehmer': { team: ['hildegard'], go(st, log) {
    const u = st.units[0];
    for (let k = 0; k < 60 && st.brought < 4 && !st.over; k++) { const b0 = st.brought; fetch(st, 0, 'teilnehmer', log); toPad(st, 0, () => st.brought > b0 || u.thing !== 'teilnehmer', log); }
  } },
  // alle drei gleichzeitig: so lange reihum kleben, bis Ramona gerade keine gekauft hat
  'm03-zypern': { team: ['micha'], go(st, log) { for (let k = 0; k < 40 && !st.over; k++) for (const o of objs(st, 'p')) if (!o.count && !st.over) goal(st, 0, o, log); } },
  'm03-paketflut': { team: ['ramona'], go(st, log) { for (const o of objs(st, 'r')) goal(st, 0, o, log); } },
  // zu zweit: jeder nimmt das nächste Kabel, das noch steckt und das der andere nicht gerade zieht
  'm03-bot': { team: ['micha', 'hildegard'], go(st, log) {
    const last = [-1e9, -1e9], aim = [null, null];
    while (!st.over && st.time < 900_000) {
      const cmds = [];
      for (const u of st.units) {
        if (!idle(u) || st.time - last[u.i] < 1000) continue;
        const o = objs(st, 'k').filter(x => !x.count && aim[1 - u.i] !== x).sort((a, b) => dist(mid(a), u) - dist(mid(b), u))[0];
        aim[u.i] = o || null;
        if (o) { last[u.i] = st.time; cmds.push({ type: 'interact', unit: u.i, obj: o.id }); }
      }
      count(log, tick(st, T, cmds));
    }
  } },
  'm03-insider': { team: ['viktor'], go(st, log) { unlock(st, 0, log); for (const ch of ['j', 'n', 'h']) goal(st, 0, objs(st, ch)[0], log); } },
  'm03-kulisse': { team: ['christian', 'viktor', 'micha'], go(st, log) { ['s', 'u', 'v'].forEach((ch, ui) => goal(st, ui, objs(st, ch)[0], log)); } },
  'm03-masterclass': { team: ['ramona'], go(st, log) {
    for (const ch of ['v', 'p', 'k', 'b']) goal(st, 0, objs(st, ch)[0], log);
    unlock(st, 0, log);
    goal(st, 0, objs(st, 'm')[0], log);
    assert.ok(toPad(st, 0, () => st.pads.some(p => p.x === Math.floor(st.units[0].x) && p.y === Math.floor(st.units[0].y)), log), 'zurück zur Plattform');
    count(log, tick(st, T, [{ type: 'extract' }]));
  } },
};
function play(id, seed, vi) {
  const st = start(id, WEGE[id].team, seed, vi), log = {};
  WEGE[id].go(st, log);
  finishUp(st);
  return { st, log };
}

for (const id of Object.keys(WEGE)) {
  test(`${id}: beide Varianten führen mit jedem Seed zum Erfolg, auch wenn man sich erwischen lässt`, () => {
    const out = [];
    for (const [seed, vi] of [[7, 0], [1, 0], [2, 0], [7, 1], [1, 1], [2, 1]]) {
      const { st } = play(id, seed, vi), sum = questSummary(st);
      assert.equal(st.result, 'success', `${id} Variante ${vi} Seed ${seed}: ${st.result} ${st.reason} nach ${Math.round(st.time / 1000)} s`);
      assert.equal(sum.objective.done, sum.objective.total);
      out.push(`${Math.round(st.time / 1000)} s (${st.caught}× erwischt${st.thrown ? `, ${st.thrown}× raus` : ''})`);
    }
    console.log(`  ${id}: ${out.join(' / ')}`);
  });
}

test('Start: in den ersten Sekunden sieht niemand die Rüther auf der Plattform (jede Mission, jede Variante, mehrere Seeds)', () => {
  for (const id of Object.keys(WEGE)) for (const vi of [0, 1]) for (const seed of [1, 2, 3, 4, 5]) {
    const st = start(id, WEGE[id].team, seed, vi);
    for (let t = 0; t < 5000; t += T) tick(st, T, []);
    assert.equal(st.caught, 0, `${id} Variante ${vi} Seed ${seed}: am Start erwischt`);
    assert.ok(st.enemies.every(e => e.suspicion === 0), `${id} Variante ${vi} Seed ${seed}: am Start gesehen`);
  }
});

// ---------- die Kniffe der Missionen ----------
const jump = (u, x, y) => Object.assign(u, { x: x + 0.5, y: y + 0.5, tile: -1, path: [], intent: null, goal: null });
const safe = st => { for (const u of st.units) u.immuneUntil = 1e9; };

test('Lambo-Fotoshooting: ein Closer nimmt den Vertrag ab, er liegt wieder im Lambo; beim Blitzlicht schauen die am Podest weg', () => {
  const st = start('m03-lambo', ['hildegard']), u = st.units[0], log = {};
  safe(st);
  fetch(st, 0, 'vertrag', log);
  assert.equal(u.thing, 'vertrag');
  u.immuneUntil = 0;
  const closer = st.enemies.find(e => e.opt.confiscate);
  jump(u, Math.floor(closer.x) + 1, Math.floor(closer.y)); closer.dir = 0;
  const ev = [];
  for (let t = 0; t < 4000 && !ev.some(e => e.type === 'talk'); t += T) ev.push(...tick(st, T, []));
  const talk = ev.find(e => e.type === 'talk');
  assert.deepEqual([talk.took, u.thing], ['vertrag', null]);
  assert.match(talk.say, /unterschreiben|Premium/);
  // Takt: Guru und Fotograf sehen in Phase b (Blitzlicht, ab Sekunde 12) nichts
  const b = start('m03-lambo', ['hildegard']), guru = b.enemies.find(e => e.type === 'm03-lambo-guru'), foto = b.enemies.find(e => e.type === 'm03-crew');
  for (let t = 0; t < 11_000; t += T) tick(b, T, []);
  assert.deepEqual([b.taktB, guru.away, foto.away], [false, false, false]);
  for (let t = 0; t < 2000; t += T) tick(b, T, []);
  assert.deepEqual([b.taktB, guru.away, foto.away], [true, true, true]);
  // Christian steht in beiden Varianten im Weg und redet vom Lambo
  for (const v of EVENT_BY_ID['m03-lambo'].layouts[0].variants) assert.ok(v.enemies.some(e => e.type === 'christian'));
  assert.ok(EVENT_BY_ID['m03-lambo'].lines.christian.talk.includes('Plus 70 Prozent mit Lambo!'));
});

test('Teilnehmer retten: die Uhr läuft bis zur Unterschrift, jeder Abgeholte bringt Zeit; der Closer setzt den Teilnehmer wieder an den Tisch', () => {
  const a = start('m03-teilnehmer', ['hildegard']);
  for (let t = 0; t < 140_000 && !a.over; t += T) tick(a, T, []);
  assert.deepEqual([a.result, a.reason, Math.round(a.time / 1000)], ['fail', 'burnt', 130]);
  const st = start('m03-teilnehmer', ['hildegard']), u = st.units[0], log = {};
  safe(st);
  for (let t = 0; t < 60_000; t += T) tick(st, T, []);
  const until0 = st.oven.until;
  fetch(st, 0, 'teilnehmer', log);
  assert.ok(st.oven.until > until0, 'Abholen bringt Zeit zurück');
  const src = st.objs[u.thingFrom];
  assert.deepEqual([src.count, src.done], [1, true]);
  u.immuneUntil = 0;
  const closer = st.enemies.find(e => e.opt.confiscate);
  jump(u, Math.floor(closer.x) + 1, Math.floor(closer.y)); closer.dir = 0; closer.away = false;
  for (let t = 0; t < 4000 && u.thing; t += T) { closer.away = false; tick(st, T, []); }
  assert.deepEqual([u.thing, src.count, src.done], [null, 0, false], 'der Teilnehmer sitzt wieder am Tisch');
  assert.equal(st.brought, 0);
  // „Junge, komm mal her!“ zieht den Closer zu Hildegard
  const c = start('m03-teilnehmer', ['hildegard']), h = c.units[0], cl = c.enemies.find(e => e.opt.confiscate);
  h.immuneUntil = 1e9; jump(h, Math.floor(cl.x) + 5, Math.floor(cl.y));
  const ev = tick(c, T, [{ type: 'ability', unit: 0, ability: 'junge', target: { enemy: cl.i } }]);
  assert.ok(ev.some(e => e.type === 'ability' && e.ability === 'junge'), JSON.stringify(ev.filter(e => e.type === 'fail')));
  assert.deepEqual([cl.state, cl.task.kind], ['task', 'junge']);
  assert.equal(ev.find(e => e.type === 'task').say, 'Ja, Frau Rüther. Ich leg den Stift weg.');
});

test('Das Lager in Zypern: Ramona kauft eine beklebte Palette weg (zurückgesetzt), das Ziel zählt live', () => {
  const st = start('m03-zypern', ['micha']), log = {};
  safe(st);
  const ramona = st.enemies.find(e => e.type === 'ramona'), nah = objs(st, 'p').sort((a, b) => dist(mid(a), ramona) - dist(mid(b), ramona));
  ramona.calmUntil = 0;
  goal(st, 0, nah[2], log);
  tick(st, T, []);
  assert.equal(st.objective.done, 1);
  // sie kommt auf ihrer Runde an jeder Palette vorbei: irgendwann ist die beklebte wieder weg
  const ev = [];
  for (let t = 0; t < 120_000 && nah[2].count; t += T) ev.push(...tick(st, T, []));
  const reset = ev.find(e => e.type === 'reset');
  assert.ok(reset, 'Ramona setzt die Palette nicht zurück');
  assert.match(reset.say, /Gekauft|kauf ich/);
  tick(st, T, []);
  assert.deepEqual([nah[2].count, st.objective.done, nah[2].free], [0, 0, true], 'das Etikett liegt noch da: neu kleben geht ohne neues Etikett');
  for (const v of EVENT_BY_ID['m03-zypern'].layouts[0].variants) assert.equal(v.enemies.filter(e => e.type === 'ramona' && e.resets === 'p').length, 1);
});

test('Paketflut: die Lichtschranke am Haupttor piept nur, wenn sich jemand bewegt, während sie an ist; das Paket landet wieder am Auto', () => {
  const st = start('m03-paketflut', ['ramona']), u = st.units[0], s = objs(st, 's')[0], log = {};
  safe(st);
  jump(u, 10, 19); // direkt hinter dem Haupttor, im Kreis der Schranke
  const ev = [];
  for (let t = 0; t < 12_000; t += T) ev.push(...tick(st, T, []));
  assert.ok(ev.some(e => e.type === 'zone' && e.on) && !ev.some(e => e.type === 'zoneHit'), 'wer steht, löst nichts aus');
  const ev2 = [];
  for (let t = 0; t < 12_000 && !ev2.some(e => e.type === 'zoneHit'); t += T) ev2.push(...tick(st, T, idle(u) ? [{ type: 'move', unit: 0, to: { x: u.x < 10 ? 11.5 : 8.5, y: 18.5 } }] : []));
  const hit = ev2.find(e => e.type === 'zoneHit');
  assert.deepEqual([hit.obj, hit.text], [s.id, 'PIEP! PIEP!']);
  assert.ok(ev2.some(e => e.type === 'noise' && e.kind === 'sensor'));
  // Lagerarbeiter nimmt das Paket ab
  const b = start('m03-paketflut', ['ramona']), r = b.units[0];
  safe(b); fetch(b, 0, 'paket', log); r.immuneUntil = 0;
  const lag = b.enemies.find(e => e.opt.confiscate);
  jump(r, Math.floor(lag.x) + 1, Math.floor(lag.y)); lag.dir = 0;
  const ev3 = [];
  for (let t = 0; t < 4000 && r.thing; t += T) ev3.push(...tick(b, T, []));
  assert.equal(r.thing, null);
  assert.match(ev3.find(e => e.type === 'talk').say, /Rückgabe ausgeschlossen|Retoure/);
  assert.equal(objs(b, 'r').length, 5);
});

test('Bot abklemmen: Christian steckt ein gezogenes Kabel wieder ein; Hildegards „Junge, komm mal her!“ hält ihn fest', () => {
  const st = start('m03-bot', ['micha', 'hildegard']), log = {};
  safe(st);
  const chr = st.enemies.find(e => e.type === 'christian'), k = objs(st, 'k').sort((a, b) => dist(mid(a), chr) - dist(mid(b), chr))[2];
  goal(st, 0, k, log);
  tick(st, T, []);
  assert.equal(st.objective.done, 1);
  const ev = [];
  for (let t = 0; t < 120_000 && k.count; t += T) ev.push(...tick(st, T, []));
  assert.match(ev.find(e => e.type === 'reset')?.say || '', /plus 70|Eingesteckt/);
  assert.equal(k.count, 0);
  // Junge, komm mal her: Christian kommt und steht 10 s
  const h = st.units[1];
  jump(h, Math.floor(chr.x), Math.floor(chr.y) + 4);
  for (let t = 0; t < 30_000 && chr.state !== 'patrol'; t += T) tick(st, T, []);
  const ev2 = tick(st, T, [{ type: 'ability', unit: 1, ability: 'junge', target: { enemy: chr.i } }]);
  for (let t = 0; t < 3000 && chr.state !== 'task'; t += T) ev2.push(...tick(st, T, []));
  assert.deepEqual([chr.state, chr.task?.kind], ['task', 'junge'], JSON.stringify(ev2.filter(e => e.type === 'fail')));
  assert.equal(ev2.find(e => e.type === 'task').say, 'Ja, Mama. Aber der macht plus 70.');
  // feste Besetzung: Micha und Hildegard, Christian steht in jeder Variante im Raum
  for (const v of EVENT_BY_ID['m03-bot'].layouts[0].variants) assert.equal(v.enemies.filter(e => e.type === 'christian' && e.resets === 'k').length, 1);
});

test('Insider-Tipp: die Lounge-Tür geht nur mit Bändchen auf, durch die Küche geht es ohne; nach dem Gerücht gehen die Handys los', () => {
  const st = start('m03-insider', ['viktor']), u = st.units[0], d = st.doors.find(x => x.locked), log = {};
  safe(st);
  assert.equal(tick(st, T, [{ type: 'door', unit: 0, door: d.id }]).find(e => e.type === 'fail').reason, 'locked');
  // ohne Bändchen durch die Küche zu einem Tablet
  const tab = objs(st, 'n')[0];
  goal(st, 0, tab, log);
  assert.deepEqual([tab.count, d.locked, u.thing], [1, true, null]);
  const ev = [];
  for (let t = 0; t < 4000; t += T) ev.push(...tick(st, T, []));
  const bang = ev.find(e => e.type === 'bang');
  assert.deepEqual([bang.obj, bang.text], [tab.id, 'PLING! PLING! PLING!']);
  // mit Bändchen: Tür auf, Bändchen weg
  unlock(st, 0, log);
  assert.deepEqual([d.locked, u.thing], [false, null]);
});

test('Hinter der Kulisse: jede Stütze fällt mit Krach und lockt die Umstehenden an; Moshe quatscht fest statt zu filmen', () => {
  const st = start('m03-kulisse', ['micha']), log = {};
  safe(st);
  const s = objs(st, 'u')[0];
  goal(st, 0, s, log);
  const ev = [];
  for (let t = 0; t < 3000; t += T) ev.push(...tick(st, T, []));
  assert.equal(ev.find(e => e.type === 'bang').text, 'KRACH!');
  assert.ok(ev.find(e => e.type === 'noise' && e.kind === 'bang').enemies.length > 0, 'niemand kommt nachsehen');
  // Moshe erwischt: Gespräch statt Videoszene (nofight), mit den Sprüchen der Masterclass
  const b = start('m03-kulisse', ['micha']), u = b.units[0], moshe = b.enemies.find(e => e.type === 'moshe');
  jump(u, Math.floor(moshe.x), Math.floor(moshe.y) + 2); moshe.dir = Math.PI / 2; moshe.coffeeAt = 1e9;
  const ev2 = [];
  for (let t = 0; t < 5000 && !ev2.some(e => e.type === 'talk'); t += T) ev2.push(...tick(b, T, []));
  assert.ok(EVENT_BY_ID['m03-kulisse'].lines.moshe.talk.includes(ev2.find(e => e.type === 'talk').say));
  assert.deepEqual([b.paused, b.videos], [null, 0]);
});

test('Finale: die Bühne ist nur über den Aufgang mit Pass erreichbar; nach der Durchsage laufen alle vier Gurus zum Ausgang; drei Verwarnungen werfen zum Speicherpunkt', () => {
  const st = start('m03-masterclass', ['ramona']), u = st.units[0], log = {};
  safe(st);
  assert.equal(tick(st, T, [{ type: 'interact', unit: 0, obj: objs(st, 'm')[0].id }]).find(e => e.type === 'fail').reason, 'path', 'ohne Pass kein Weg auf die Bühne');
  const gurus = st.enemies.filter(e => e.opt.blocker);
  assert.deepEqual(gurus.map(e => e.type).sort(), ['m03-bot-guru', 'm03-drop-guru', 'm03-lambo-guru', 'moshe']);
  goal(st, 0, objs(st, 'b')[0], log);
  assert.equal(u.thing, 'pass');
  assert.ok(st.cp, 'der Beamer ist ein Speicherpunkt');
  unlock(st, 0, log);
  const ev = [];
  const mic = objs(st, 'm')[0];
  until(st, 0, use(0, mic), () => mic.count > 0, log, 120_000);
  assert.equal(mic.count, 1);
  assert.ok(gurus.every(e => e.state === 'task' && e.task.kind === 'leave'), 'alle vier laufen los');
  for (let t = 0; t < 45_000 && !gurus.every(e => e.gone); t += T) tick(st, T, []);
  assert.ok(gurus.every(e => e.gone), 'alle vier sind zum Ausgang hinaus');
  assert.equal(st.over, false, 'das Ziel ist erst mit allen fünf Schritten erfüllt');
  // drei Verwarnungen: zurück zum Speicherpunkt, Erledigtes bleibt
  u.immuneUntil = 0;
  const cp = { ...st.cp }, closer = st.enemies.find(e => e.type === 'm03-crew');
  for (let n = 0; n < 6 && !st.thrown; n++) {
    jump(u, Math.floor(closer.x) + 1, Math.floor(closer.y)); closer.dir = 0; closer.calmUntil = 0; u.immuneUntil = 0;
    const n0 = st.caught;
    for (let t = 0; t < 6000 && st.caught === n0; t += T) tick(st, T, []);
    for (let t = 0; t < 12_000 && u.held; t += T) tick(st, T, []);
  }
  assert.equal(st.thrown, 1);
  assert.ok(Math.hypot(u.x - cp.x, u.y - cp.y) < 0.01, 'nicht am Speicherpunkt');
  assert.deepEqual([objs(st, 'b')[0].count, mic.count], [1, 1]);
});
