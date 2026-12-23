// Weinlese an der Mosel, Agent A: Durchläufe mit der echten Engine. Je Mission und Variante spielt ein Bot bis zum Erfolg, mit
// mehreren Seeds. Die Bots schleichen nicht: Sie arbeiten ihre Aufgabe ab und lassen sich erwischen, verwarnen und zurückwerfen.
// Das zeigt, dass jede Mission auch dann lösbar bleibt, und liefert eine Obergrenze für die Spieldauer. Dazu je Mission Tests für
// ihre besondere Mechanik (Zeltschaden, Duschen im Takt, Trinkpause, Misstrauen, Abnehmen, toter Winkel, Rennen, Countdown).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../../js/jahr/index.js';
import { createQuest, tick } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';

const T = 50;
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const TEAM = { 'm09-fruehsport': ['hildegard', 'micha'], 'm09-weinlese': ['christian', 'micha'], 'm09-kanu': ['micha'], 'm09-flammen': ['christian', 'hildegard'] };
function start(id, vi = 0, seed = 7, ids = null) {
  const m = EVENT_BY_ID[id], l = m.layouts[0];
  const team = (ids || (m.solo ? [m.solo] : TEAM[id])).map(r => makeFighter(RUETHER_BY_ID[r], { uid: r, id: r, rarity: 'normal', level: 5 }));
  return createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[vi].id, mirror: false, seed }, team, rng: rngOf(seed), maxUnits: m.units || 3 });
}
const step = (st, log, cmds = []) => { for (const e of tick(st, T, cmds)) log[e.type] = (log[e.type] || 0) + 1; };
const idle = u => !u.busy && !u.intent && !u.path.length && !u.held;
const objs = (st, ch) => st.objs.filter(o => o.ch === ch);
const at = (u, x, y) => Math.floor(u.x) === x && Math.floor(u.y) === y && !u.path.length;
const use = (o, unit = 0) => ({ type: 'interact', unit, obj: o.id });
const go = (x, y, unit = 0) => ({ type: 'move', unit, to: { x: x + 0.5, y: y + 0.5 } });
// Einen Befehl so oft geben (höchstens einmal je Sekunde, nur wenn die Einheit nichts tut), bis ok() stimmt
function until(st, log, cmd, ok, { unit = 0, maxMs = 600_000 } = {}) {
  const end = st.time + maxMs, u = st.units[unit];
  let last = -1e9;
  while (!st.over && !ok() && st.time < end) {
    const give = idle(u) && st.time - last >= 1000, c = give ? cmd() : null;
    if (give) last = st.time;
    step(st, log, c ? [c] : []);
  }
  return ok() || st.over;
}
const wait = (st, log, ok, maxMs = 120_000) => { const end = st.time + maxMs; while (!st.over && !ok() && st.time < end) step(st, log); return ok(); };
// Objekt mit Zeichen ch benutzen, bis es zählt bzw. die Einheit die Sache trägt; Suchgruppen der Reihe nach öffnen
function doCh(st, log, ch, unit = 0) {
  const D = st.legend[ch], u = st.units[unit];
  if (D.kind === 'search') { for (const o of objs(st, ch)) { if (u.thing === D.gives || st.over) break; until(st, log, () => use(o, unit), () => o.open, { unit }); } return u.thing === D.gives; }
  for (const o of objs(st, ch)) until(st, log, () => use(o, unit), () => (D.gives ? u.thing === D.gives : o.count > 0), { unit });
  return true;
}

const BOTS = {
  // Wohnwagen: fährt die Strecke über sichere Wegpunkte (Mitte der Wege, Schikanen in zwei Zügen); nach einem Rauswurf beginnt der
  // Abschnitt am Speicherpunkt neu. Hildegard und die Camper dürfen ihn erwischen.
  'm09-wohnwagen'(st, log, vi) {
    const SCH = [[14, 4], [15, 5], [16, 4], [17, 3], [18, 3], [19, 4], [22, 4]]; // Schikane im oberen Querweg von West nach Ost
    const segs = vi === 0 ? [
      { way: [[8, 22], [10, 22], [10, 4], [3, 4]], m: [1, 4] },
      { way: [[10, 4], ...SCH, [22, 13], [27, 13], [28, 12], [29, 13], [37, 13], [38, 14], [39, 13], [40, 13]], m: [42, 13] },
      { way: [[39, 13], [38, 14], [37, 13], [33, 13], [33, 22], [38, 22], [39, 21], [40, 22]], m: [42, 22] },
    ] : [
      { way: [[8, 22], [10, 22], [10, 13], [6, 13], [5, 14], [4, 13], [3, 13]], m: [1, 13] },
      { way: [[4, 13], [5, 14], [6, 13], [10, 13], [10, 4], ...SCH, [40, 4]], m: [42, 4] },
      { way: [[33, 4], [33, 22], [28, 22], [27, 23], [26, 22], [22, 22], [22, 24]], m: [22, 25] },
    ];
    const u = st.units[0];
    for (const s of segs) {
      const o = st.objs.find(q => q.ch === 'm' && q.x === s.m[0] && q.y === s.m[1]);
      for (let tries = 0; tries < 30 && !st.over && !o.count; tries++) {
        const thrown = st.thrown;
        for (const [x, y] of s.way) { until(st, log, () => go(x, y), () => at(u, x, y) || st.thrown > thrown); if (st.thrown > thrown || st.over) break; }
        if (st.thrown === thrown) until(st, log, () => use(o), () => o.count > 0 || st.thrown > thrown);
      }
    }
  },
  // Duschpflicht: Handtuch, Wasserhahn, vor dem Duschraum warten, bis die Duschen ausgehen, Automat, Schranke, Wohnwagen
  'm09-duschpflicht'(st, log) {
    const u = st.units[0], dusche = objs(st, 'd')[0], door = st.doors.find(d => d.locked);
    for (let tries = 0; tries < 40 && !st.over; tries++) {
      if (!door.locked) { until(st, log, () => go(60, 37), () => st.over, { maxMs: 90_000 }); continue; }
      if (u.thing === 'marke') { until(st, log, () => ({ type: 'door', unit: 0, door: door.id }), () => !door.locked || u.thing !== 'marke', { maxMs: 90_000 }); continue; }
      if (!u.thing) doCh(st, log, 'h');
      if (u.thing === 'handtuch') doCh(st, log, 'w');
      if (u.thing !== 'nass') continue;
      const thrown = st.thrown;
      until(st, log, () => go(29, 16), () => at(u, 29, 16) || st.thrown > thrown);
      let was = dusche.zoneOn;
      wait(st, log, () => { const off = was && !dusche.zoneOn; was = dusche.zoneOn; return off && idle(u); });
      until(st, log, () => go(33, 24), () => at(u, 33, 24) || st.thrown > thrown, { maxMs: 30_000 });
      if (st.thrown === thrown) until(st, log, () => use(objs(st, 'a')[0]), () => u.thing === 'marke' || st.thrown > thrown, { maxMs: 60_000 });
    }
  },
  // Frühsport: in zwei Etappen nach vorn, immer wenn Stefan gerade zu trinken beginnt (erst hinter die Hantelbänke, dann hinter
  // die Zeltreihe); dort Schlafsäcke vom Stapel ins Familienzelt tragen, bis drei drin sind
  'm09-fruehsport'(st, log) {
    const tile = (v, y) => Math.floor(v.y) === y && !v.path.length, stapel = objs(st, 'p')[0], zelt = objs(st, 'z')[0], last = st.units.map(() => -1e9);
    const stefan = typ(st, 'stefan'), pause = () => { let was = stefan.away; wait(st, log, () => { const on = !was && stefan.away; was = stefan.away; return on && st.units.every(v => !v.held); }); };
    while (!st.over && st.time < 600_000) {
      if (st.units.some(v => v.y > 3)) { // jemand steht noch (oder wieder) auf der Wiese
        st.units.forEach((v, i) => { if (v.y > 9 && !tile(v, 13)) until(st, log, () => go(14 + i, 13, i), () => tile(v, 13) || v.held, { unit: i, maxMs: 20_000 }); });
        pause();
        step(st, log, st.units.map((v, i) => (v.y > 9 ? go(14 + i, 8, i) : v.y > 3 ? go(14 + i, 2, i) : null)).filter(Boolean));
        wait(st, log, () => st.units.every(idle), 15_000);
        continue;
      }
      const cmds = [];
      st.units.forEach((v, i) => { if (!idle(v) || st.time - last[i] < 1000) return; last[i] = st.time; cmds.push(use(v.thing ? zelt : stapel, i)); });
      step(st, log, cmds);
    }
  },
  // Kiosk: Wagen holen, Regale leerkaufen (die am Mittelgang zuletzt), zahlen; Trinkgeld, wenn die Uhr knapp wird
  'm09-kiosk'(st, log) {
    const u = st.units[0], wagen = objs(st, 'e')[0], glas = objs(st, 't')[0], kasse = objs(st, 'k')[0];
    const order = ['a', 'g', 'f', 'c', 'b'];
    for (let n = 0; n < 400 && !st.over; n++) {
      if (st.oven.until - st.time < 60_000 && glas.cdUntil <= st.time) { const c = glas.count; until(st, log, () => use(glas), () => glas.count > c, { maxMs: 30_000 }); continue; }
      if (u.thing !== 'wagen') { until(st, log, () => use(wagen), () => u.thing === 'wagen', { maxMs: 30_000 }); continue; }
      const todo = order.map(ch => objs(st, ch)[0]).find(o => !o.count) || kasse;
      until(st, log, () => use(todo), () => todo.count > 0, { maxMs: 30_000 });
    }
  },
  // Weinlese: beide tragen abwechselnd Kisten vom nächsten reifen Stock zum Bollerwagen
  'm09-weinlese'(st, log) {
    const pad = st.pads[4], last = [-1e9, -1e9];
    const stock = i => st.objs.filter(o => o.ch === 'r' && !o.count).sort((a, b) => Math.hypot(a.x - st.units[i].x, a.y - st.units[i].y) - Math.hypot(b.x - st.units[i].x, b.y - st.units[i].y))[i] || st.objs.find(o => o.ch === 'r' && !o.count);
    while (!st.over && st.time < 900_000) {
      const cmds = [];
      st.units.forEach((u, i) => {
        if (!idle(u) || st.time - last[i] < 1000) return;
        last[i] = st.time;
        if (u.thing) cmds.push(go(pad.x, pad.y, i)); else { const o = stock(i); if (o) cmds.push(use(o, i)); }
      });
      step(st, log, cmds);
    }
  },
  // Federweißer: Glas holen, zapfen, von vorn. Hildegard nimmt Gläser ab und verwarnt; der Bot holt einfach das nächste.
  'm09-federweisser'(st, log) {
    const u = st.units[0], fass = objs(st, 'f')[0];
    const glas = () => objs(st, 'g').sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0];
    for (let n = 0; n < 300 && !st.over; n++) {
      if (u.thing !== 'glas') { until(st, log, () => use(glas()), () => u.thing === 'glas', { maxMs: 40_000 }); continue; }
      const c = fass.count;
      if (fass.cdUntil > st.time) wait(st, log, () => fass.cdUntil <= st.time, 10_000);
      until(st, log, () => use(fass), () => fass.count > c || u.thing !== 'glas', { maxMs: 40_000 });
    }
  },
  // Kanutour: die Bojen in Fahrtrichtung, dann das Ziel
  'm09-kanu'(st, log) {
    const bojen = objs(st, 'b').sort((a, b) => a.x - b.x);
    for (const o of [...bojen, objs(st, 'z')[0]]) until(st, log, () => use(o), () => o.count > 0, { maxMs: 120_000 });
  },
  // Finale: Schlüssel suchen, Kabel, Vorzelt, ankuppeln; für die Stützen die Feuerwerker mit den Knallfröschen weglocken.
  // Die zweite Einheit hält am Zündpult die Uhr an.
  'm09-flammen'(st, log) {
    const u = st.units[0], pult = objs(st, 'u')[0], frosch = objs(st, 'q')[0], last = { t: -1e9 };
    const uhr = () => { // Einheit 1 kümmert sich nebenbei um die Sicherung
      const v = st.units[1];
      if (!v || !idle(v) || st.time - last.t < 1000 || pult.cdUntil > st.time || st.oven.until - st.time > 150_000) return [];
      last.t = st.time; return [use(pult, 1)];
    };
    const till = (cmd, ok, maxMs = 60_000) => { const end = st.time + maxMs; let l = -1e9; while (!st.over && !ok() && st.time < end) { const g = idle(u) && st.time - l >= 1000; if (g) l = st.time; step(st, log, [...(g ? [cmd()] : []), ...uhr()].filter(Boolean)); } };
    for (let n = 0; n < 200 && !st.over; n++) {
      const open = ch => objs(st, ch).filter(o => !o.count);
      if (open('x').length && u.thing !== 'schluessel') { for (const o of objs(st, 's')) { if (u.thing === 'schluessel' || st.over) break; if (!o.open) till(() => use(o), () => o.open); } continue; }
      const next = ['x', 'e', 'v'].map(ch => open(ch)[0]).find(Boolean);
      if (next) { till(() => use(next), () => next.count > 0); continue; }
      const k = open('k');
      if (!k.length) break;
      if (frosch.cdUntil <= st.time) { const c = frosch.count; till(() => use(frosch), () => frosch.count > c, 40_000); const b = log.bang || 0; till(() => null, () => (log.bang || 0) > b, 6000); }
      for (const o of k) till(() => use(o), () => o.count > 0, 25_000);
    }
  },
};

const IDS = Object.keys(BOTS);
const put = (st, u, x, y) => Object.assign(u, { x: x + 0.5, y: y + 0.5, tile: y * st.w + x, path: [], goal: null, intent: null, busy: null });
const run = (st, log, ms) => { const end = st.time + ms; while (!st.over && st.time < end) step(st, log); };
const typ = (st, t) => st.enemies.find(e => e.type === t);

for (const id of IDS) {
  test(`${id}: der Bot schafft jede Variante mit jedem Seed, auch wenn er sich erwischen lässt`, () => {
    const out = [];
    for (let vi = 0; vi < EVENT_BY_ID[id].layouts[0].variants.length; vi++) for (const seed of [7, 1, 2]) {
      const st = start(id, vi, seed), log = {};
      BOTS[id](st, log, vi);
      assert.equal(st.result, 'success', `${id} Variante ${vi} Seed ${seed}: ${st.result} ${st.reason} nach ${Math.round(st.time / 1000)} s`);
      assert.ok(st.objective.done >= st.objective.min);
      if (id === 'm09-wohnwagen') assert.equal(st.meter, 0, 'die Strecke über die Wegmitte reißt kein Zelt ab');
      out.push(`${Math.round(st.time / 1000)} s (${st.caught}× erwischt${st.thrown ? `, ${st.thrown}× zurück` : ''})`);
    }
    console.log(`  ${id}: ${out.join(' / ')}`);
  });
}

// ---------- 1 Wohnwagen einparken ----------
test('Wohnwagen: das Gespann ist langsamer als zu Fuß; wer an den Zelten entlangfährt, füllt „Zeltschaden“ bis zum Scheitern, die Wegmitte ist sicher', () => {
  const a = start('m09-wohnwagen'), u = a.units[0], log = {};
  put(a, u, 1, 3);                                    // Reihe 3 liegt direkt unter den Zelten der Reihe 2
  step(a, log, [go(8, 3)]);
  const x0 = u.x; run(a, log, 1000);
  assert.ok(Math.abs((u.x - x0) - 3 * 0.8) < 0.3, `Tempo ${(u.x - x0).toFixed(2)} Kacheln/s statt 2,4`);
  run(a, log, 6000);
  assert.ok(a.meter < 0.5 && !a.over, `wer ein Feld am Zelt antippt, fährt bis dahin durch die Wegmitte und reißt höchstens eins (${a.meter})`);
  put(a, u, 1, 3); u.path = [2, 3, 4, 5, 6, 7, 8].map(x => ({ x, y: 3 }));   // stur an den Schnüren entlang
  run(a, log, 6000);
  assert.deepEqual([a.result, a.reason], ['fail', 'meter']);
  assert.ok(log.zoneHit >= 2, 'RATSCH!');
  const b = start('m09-wohnwagen'), v = b.units[0], lb = {};
  put(b, v, 1, 4);
  step(b, lb, [go(8, 4)]); run(b, lb, 5000);
  assert.deepEqual([b.meter, b.over, Math.floor(v.x)], [0, false, 8], 'eine Reihe weiter passiert nichts');
});

test('Wohnwagen: Hildegard läuft hinterher, hält mit Anweisungen auf und bricht das Einparken ab; danach lässt sie ihn eine Weile, niemand wirft zurück', () => {
  const st = start('m09-wohnwagen'), u = st.units[0], log = {}, hilde = typ(st, 'hildegard');
  run(st, log, 19_500);
  assert.deepEqual([Math.floor(hilde.x), log.talk || 0], [7, 0], 'bis 20 s steht sie an der Schranke');
  const m = objs(st, 'm')[0];
  put(st, u, 2, 4);                                  // steht an der ersten Markierung
  Object.assign(hilde, { x: 7.5, y: 4.5, path: [] }); // und Hildegard ist schon fast da
  until(st, log, () => use(m), () => log.talk >= 1, { maxMs: 20_000 });
  assert.deepEqual([log.interactCancel, m.count, u.held?.by], [1, 0, hilde.i], 'erwischt beim Einparken: von vorn');
  wait(st, log, () => !u.held, 10_000);
  until(st, log, () => use(m), () => m.count > 0, { maxMs: 12_000 });
  assert.deepEqual([m.count, log.talk, st.thrown], [1, 1, 0], 'danach hat er Ruhe und schafft die Markierung');
  run(st, log, 60_000);
  assert.ok(log.talk >= 3, 'dann ist sie wieder da');
  assert.deepEqual([st.thrown, st.over], [0, false]);
});

// ---------- 2 Duschpflicht ----------
test('Duschpflicht: im Duschraum laufen die Duschen im Takt, wer darunter stehen bleibt, ist nass und hat verloren; draußen bleibt Viktor trocken', () => {
  const st = start('m09-duschpflicht'), u = st.units[0], log = {}, d = objs(st, 'd')[0];
  run(st, log, 1000);
  assert.ok(!d.zoneOn, 'erst 6 s aus');
  put(st, u, 28, 22); u.immuneUntil = 1e9;
  run(st, log, 4500); assert.equal(st.meter, 0, 'solange sie aus sind, passiert nichts');
  run(st, log, 4000);
  assert.ok(st.meter > 0.7 && !st.over, `ein Schauer ist noch nicht das Ende (${st.meter})`);
  run(st, log, 9000);
  assert.deepEqual([st.result, st.reason], ['fail', 'meter'], 'der zweite schon');
  const tr = start('m09-duschpflicht'), lt = {};
  run(tr, lt, 20_000);
  assert.deepEqual([tr.meter, tr.over], [0, false]);
});

test('Duschpflicht: die Schranke bleibt ohne Marke zu; die Kette Handtuch, Wasserhahn, Automat gibt die Marke', () => {
  const st = start('m09-duschpflicht'), u = st.units[0], log = {}, door = st.doors.find(x => x.locked);
  assert.deepEqual([door.x, door.y], [40, 22]);
  const ev = tick(st, 50, [{ type: 'door', unit: 0, door: door.id }]);
  assert.equal(ev.find(e => e.type === 'fail')?.reason, 'locked');
  u.immuneUntil = 1e9;
  assert.equal(tick(st, 50, [use(objs(st, 'w')[0])]).find(e => e.type === 'fail')?.reason, 'needs', 'der Wasserhahn braucht das Handtuch');
  assert.ok(doCh(st, log, 'h')); assert.equal(u.thing, 'handtuch');
  doCh(st, log, 'w'); assert.equal(u.thing, 'nass');
  put(st, u, 35, 24);
  doCh(st, log, 'a'); assert.equal(u.thing, 'marke');
  put(st, u, 39, 22);
  until(st, log, () => ({ type: 'door', unit: 0, door: door.id }), () => !door.locked, { maxMs: 10_000 });
  assert.deepEqual([door.locked, u.thing], [false, null], 'die Marke steckt in der Schranke');
});

// ---------- 3 Stefans Frühsport ----------
test('Frühsport: wer losläuft, während Stefan hinschaut, wird erwischt und verliert Zeit, aber niemand stellt ihn zurück', () => {
  const st = start('m09-fruehsport', 0, 7, ['micha']), u = st.units[0], log = {};
  put(st, u, 15, 9);
  step(st, log, [go(15, 6)]); run(st, log, 3000);
  assert.ok(log.talk >= 1, 'direkt vor Stefan');
  run(st, log, 60_000);
  assert.deepEqual([st.thrown, st.over], [0, false]);
  assert.ok(u.y < 10, 'er bleibt, wo er war');
});

test('Frühsport: drei Schlafsäcke müssen vom Stapel an Stefans Zelt ins Familienzelt, jeder trägt einen', () => {
  const st = start('m09-fruehsport', 0, 7, ['micha']), u = st.units[0], log = {}, stapel = objs(st, 'p')[0], zelt = objs(st, 'z')[0];
  for (const e of st.enemies) e.calmUntil = 1e9;
  assert.equal(st.objective.total, 3);
  put(st, u, 14, 2);
  assert.equal(tick(st, 50, [use(zelt)]).find(e => e.type === 'fail')?.reason, 'needs');
  for (let n = 1; n <= 3 && !st.over; n++) {
    until(st, log, () => use(stapel), () => u.thing === 'schlafsack', { maxMs: 20_000 });
    until(st, log, () => use(zelt), () => zelt.count === n, { maxMs: 20_000 });
    assert.equal(st.objective.done, n);
  }
  assert.deepEqual([st.result, st.reason], ['success', 'goal']);
});

test('Frühsport: die Trinkpause reicht nur für eine Etappe; hinter den Hantelbänken sieht Stefan einen nicht; der Campingkocher lockt ihn von der Wiese', () => {
  const q = EVENT_BY_ID['m09-fruehsport'];
  for (const V of q.layouts[0].variants) {
    const { b } = V.enemies.find(e => e.type === 'stefan').takt;
    assert.ok(b / 1000 * 3 < 13 - 2, 'in einer Pause schafft man es nicht von der letzten Reihe bis ins Zelt');
    assert.ok((b - 900) / 1000 * 2.6 >= 6, 'auch Viktor schafft eine Etappe (6 Kacheln), selbst wenn er erst nach einer knappen Sekunde losläuft');
  }
  const st = start('m09-fruehsport', 0, 7, ['micha']), u = st.units[0], log = {}, stefan = typ(st, 'stefan');
  put(st, u, 15, 8);
  run(st, log, 4900);                                 // eine ganze Phase lang hinschauen
  assert.equal(log.talk || 0, 0, 'hinter der Bank bleibt er ungesehen');
  const vorn = start('m09-fruehsport', 0, 7, ['micha']), lv = {};
  put(vorn, vorn.units[0], 15, 6);                    // vor der Bank, direkt vor Stefan
  run(vorn, lv, 1500);
  assert.ok(lv.talk >= 1, 'vor der Bank sieht er ihn');
  const k = start('m09-fruehsport', 0, 7, ['micha']), v = k.units[0], lk = {}, st2 = typ(k, 'stefan'), kocher = objs(k, 'c')[0];
  put(k, v, 2, 2); v.immuneUntil = 1e9;
  until(k, lk, () => use(kocher), () => kocher.count === 1, { maxMs: 10_000 });
  const d0 = Math.hypot(st2.x - 2.5, st2.y - 1.5);
  run(k, lk, 9000);
  assert.equal(lk.bang, 1);
  assert.ok(Math.hypot(st2.x - 2.5, st2.y - 1.5) < d0 - 5, 'Stefan kommt zum Kocher');
  assert.equal(stefan.type, 'stefan');
});

// ---------- 4 Kiosk ----------
test('Kiosk: das Misstrauen läuft ab (200 s), Trinkgeld bringt Zeit zurück; die Aushilfe füllt die Regale am Mittelgang wieder auf', () => {
  const idleSt = start('m09-kiosk'), l0 = {};
  run(idleSt, l0, 230_000);
  assert.deepEqual([idleSt.result, idleSt.reason], ['fail', 'burnt']);
  assert.ok(Math.abs(idleSt.time - 200_000) < 100);
  const st = start('m09-kiosk'), u = st.units[0], log = {}, glas = objs(st, 't')[0];
  run(st, log, 60_000);
  put(st, u, 25, 11); u.immuneUntil = 1e9;
  const vorher = st.oven.until;
  until(st, log, () => use(glas), () => glas.count === 1, { maxMs: 10_000 });
  assert.equal(st.oven.until, vorher + 35_000);
  assert.ok(glas.cdUntil > st.time, 'nicht sofort noch einmal');
  // Regale: b und c stehen am Mittelgang, a nicht
  const [a, b, c] = ['a', 'b', 'c'].map(ch => objs(st, ch)[0]);
  for (const o of [a, b, c]) Object.assign(o, { count: 1, done: true, doneAt: st.time });
  put(st, u, 2, 20);
  run(st, log, 60_000);
  assert.ok(log.reset >= 2, 'die Aushilfe füllt auf');
  assert.deepEqual([a.count, b.count, c.count], [1, 0, 0]);
  // ohne Wagen geht nichts, der Wagen quietscht
  assert.equal(tick(st, 50, [use(a)]).some(e => e.type === 'fail'), true);
  assert.ok(EVENT_BY_ID['m09-kiosk'].things.wagen.clink.r > 0);
});

// ---------- 5 Weinlese ----------
test('Weinlese: der Winzer nimmt die Kiste ab und die Trauben hängen wieder am Stock (nichts geht verloren); sechs Kisten zählen erst am Bollerwagen', () => {
  const st = start('m09-weinlese'), u = st.units[0], log = {}, stock = st.objs.find(o => o.ch === 'r' && o.x === 8 && o.y === 21), winzer = typ(st, 'm09-winzer');
  st.units[1].immuneUntil = 1e9;
  until(st, log, () => use(stock), () => u.thing === 'trauben', { maxMs: 60_000 });
  assert.deepEqual([u.thing, stock.count, st.brought], ['trauben', 1, 0]);
  assert.equal(tick(st, 50, [use(st.objs.find(o => o.ch === 'r' && o.x === 16))]).find(e => e.type === 'fail')?.reason, 'hands', 'jeder trägt nur eine Kiste');
  put(st, u, Math.floor(winzer.x), Math.floor(winzer.y)); u.immuneUntil = 0;   // läuft dem Winzer direkt in die Arme
  const ev = []; for (let t = 0; t < 8000 && !ev.some(e => e.type === 'talk'); t += 50) ev.push(...tick(st, 50));
  const talk = ev.find(e => e.type === 'talk');
  assert.equal(talk.took, 'trauben');
  assert.deepEqual([u.thing, stock.count, stock.done], [null, 0, false], 'die Trauben hängen wieder');
  assert.equal(st.objs.filter(o => o.ch === 'r').length, 10, 'zehn reife Stöcke für sechs Kisten');
});

// ---------- 6 Federweißer ----------
test('Federweißer: hinter dem Fass ist der tote Winkel, davor sieht Hildegard jedes Glas und nimmt es ab; wenn sie tratscht, sieht sie nichts', () => {
  const tote = start('m09-federweisser'), u = tote.units[0], log = {}, fass = objs(tote, 'f')[0], hilde = typ(tote, 'hildegard');
  for (const e of tote.enemies) if (e !== hilde) e.calmUntil = 1e9;         // nur Hildegard zählt hier
  put(tote, u, 16, 8); u.thing = 'glas';
  const ev = []; for (let t = 0; t < 7900; t += 50) ev.push(...tick(tote, 50, t === 0 ? [use(fass)] : []));
  assert.equal(ev.some(e => e.type === 'talk'), false, 'in der ganzen Wach-Phase nicht gesehen');
  assert.equal(fass.count, 1, 'gezapft');
  assert.ok(fass.cdUntil > 3000, 'das Fass schäumt nach');
  const vorn = start('m09-federweisser'), v = vorn.units[0], h2 = typ(vorn, 'hildegard');
  for (const e of vorn.enemies) if (e !== h2) e.calmUntil = 1e9;
  put(vorn, v, 16, 11); v.thing = 'glas';
  const e2 = []; for (let t = 0; t < 4000 && !e2.some(e => e.type === 'talk'); t += 50) e2.push(...tick(vorn, 50));
  assert.equal(e2.find(e => e.type === 'talk')?.took, 'glas');
  assert.equal(v.thing, null);
  run(vorn, {}, 30_000);
  assert.deepEqual([vorn.thrown, vorn.over], [0, false], 'das Glas ist weg, mehr nicht');
  // Tratsch-Phase: 8 s wach, 6 s abgelenkt
  const tr = start('m09-federweisser'), w = tr.units[0], h3 = typ(tr, 'hildegard'), lt = {};
  for (const e of tr.enemies) if (e !== h3) e.calmUntil = 1e9;
  put(tr, w, 1, 1); run(tr, lt, 8200);
  assert.equal(h3.away, true);
  put(tr, w, 16, 11); w.thing = 'glas'; run(tr, lt, 3000);
  assert.equal(lt.talk || 0, 0, 'beim Tratschen merkt sie nichts');
});

// ---------- 7 Kanutour ----------
test('Kanutour: das Kanu fährt auf dem Wasser und ist schnell; wer nicht paddelt, verliert gegen Stefan; Angler halten auch ihn auf; der Strudel hält fest', () => {
  const st = start('m09-kanu'), u = st.units[0], log = {};
  step(st, log, [go(12, 12)]);
  const x0 = u.x; run(st, log, 1000);
  assert.ok(Math.abs((u.x - x0) - 3 * 1.4) < 0.4, `Tempo ${(u.x - x0).toFixed(2)} statt 4,2`);
  run(st, log, 100_000);
  assert.deepEqual([st.result, st.reason], ['fail', 'race']);
  assert.ok(st.time > 46_000 && st.time < 60_000, `Stefan braucht ${Math.round(st.time / 1000)} s`);
  assert.ok(log.runnerHeld >= 1, 'auch Stefan wird aufgehalten');
  const s2 = start('m09-kanu'), v = s2.units[0], l2 = {}, strudel = objs(s2, 's')[0];
  put(s2, v, strudel.x + 1, strudel.y);
  run(s2, l2, 3600);
  assert.ok(l2.zoneHit >= 1 && v.held, 'im Strudel');
  // zwei Gegner in der Regatta
  assert.equal(start('m09-kanu', 1).enemies.filter(e => e.opt.runner).length, 2);
});

test('Kanutour: als Rennen tauglich: gleiche Karte und gleicher Ablauf bei gleichem Seed, die Punktzahl zählt Bojen', () => {
  const a = start('m09-kanu', 0, 5), b = start('m09-kanu', 0, 5), la = {}, lb = {};
  BOTS['m09-kanu'](a, la); BOTS['m09-kanu'](b, lb);
  assert.deepEqual([a.result, a.time, a.objective.done], [b.result, b.time, b.objective.done]);
  assert.equal(a.objective.total, 6, 'fünf Bojen und das Ziel');
});

// ---------- 8 Mosel in Flammen ----------
test('Mosel in Flammen: der Countdown läuft ab (240 s, kurz vor zehn 200 s); die Sicherung am Zündpult bringt 30 s; der Feuerwerker kurbelt Stützen wieder herunter', () => {
  for (const [vi, ms] of [[0, 240_000], [1, 200_000]]) {
    const st = start('m09-flammen', vi), log = {};
    run(st, log, 300_000);
    assert.deepEqual([st.result, st.reason, Math.round(st.time / 1000)], ['fail', 'burnt', ms / 1000]);
  }
  const st = start('m09-flammen'), u = st.units[0], log = {}, pult = objs(st, 'u')[0], [k1, k2] = objs(st, 'k');
  for (const x of st.units) x.immuneUntil = 1e9;
  run(st, log, 60_000);
  put(st, u, 29, 31);
  const vorher = st.oven.until;
  until(st, log, () => use(pult), () => pult.count === 1, { maxMs: 10_000 });
  assert.equal(st.oven.until, vorher + 30_000);
  for (const o of [k1, k2]) Object.assign(o, { count: 1, done: true, doneAt: st.time });
  put(st, u, 50, 14);
  run(st, log, 40_000);
  assert.ok(log.reset >= 2);
  assert.deepEqual([k1.count, k2.count], [0, 0]);
});

test('Mosel in Flammen: die Knallfrösche locken die Feuerwerker vom Wohnwagen weg; das Auto lässt sich nur mit Schlüssel ankuppeln', () => {
  const st = start('m09-flammen'), u = st.units[0], log = {}, kiste = objs(st, 'q')[0], x = objs(st, 'x')[0];
  for (const v of st.units) v.immuneUntil = 1e9;
  const fw = st.enemies.filter(e => e.type === 'm09-feuerwerker').slice(0, 2), d0 = fw.map(e => Math.hypot(e.x - kiste.x, e.y - kiste.y));
  assert.equal(tick(st, 50, [use(x)]).find(e => e.type === 'fail')?.reason, 'needs');
  put(st, u, kiste.x, kiste.y - 1);
  until(st, log, () => use(kiste), () => kiste.count === 1, { maxMs: 10_000 });
  run(st, log, 9000);
  assert.equal(log.bang, 1);
  fw.forEach((e, i) => assert.ok(Math.hypot(e.x - kiste.x, e.y - kiste.y) < d0[i] - 4, 'kommt zur Kiste'));
});
