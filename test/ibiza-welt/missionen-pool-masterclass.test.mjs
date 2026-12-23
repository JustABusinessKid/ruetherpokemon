// Ibiza-Welt, Mission „Masterclass Ibiza“: echte Engine, Bot bis zum Erfolg je Variante, Niederlage, Regeln des Gefolges.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../js/ibiza/index.js';
import { createQuest, tick } from '../../js/quest/engine.js';
import { findPath, lineOfSight } from '../../js/quest/path.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { GEFOLGE, LEUTE, LOCKER, gefolgeVon } from '../../js/ibiza/missionen/pool/masterclass.js';

const M = EVENT_BY_ID['iw-masterclass'], T = 50;
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const los = (vi, seed = 7, team = ['christian', 'hildegard', 'micha']) => createQuest({ mission: M, setup: { layoutId: 'kongress', variantId: M.layouts[0].variants[vi].id, mirror: false, seed }, team: team.map(id => makeFighter(RUETHER_BY_ID[id])), rng: rngOf(seed) });
const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), mitte = o => ({ x: o.x + 0.5, y: o.y + 0.5 }), obj = (st, ch) => st.objs.filter(o => o.ch === ch);
const leute = st => st.enemies.filter(e => e.type in GEFOLGE && !e.gone && !e.fg?.da);

function gefahr(st, x, y) {
  const p = { x: x + 0.5, y: y + 0.5 };
  let k = 0;
  for (const e of st.enemies) {
    if (e.type in GEFOLGE || e.away || e.state === 'ko' || e.state === 'talk' || (e.type === 'iw-moshe' && !st.mission.flyer && !st.iw?.voll)) continue;
    const w = d(e, p);
    if (w > 6 || !lineOfSight((a, b) => st.tiles[b * st.w + a] === '#', e.x, e.y, p.x, p.y)) continue;
    if (Math.cos(e.dir - Math.atan2(p.y - e.y, p.x - e.x)) > 0.78 || w < 1.5) k += 12;
  }
  return k;
}
// Der Bot: Jeder holt die nächste Gruppe ab (mit Kuchen oder Bier, wenn sie das braucht) und führt sie in Etappen an den Closern vorbei.
// Vorher sammelt der Letzte im Team die Kugelschreiber ein.
function bot(st) {
  const log = { talk: 0, beraten: 0, neun: 0, zwoelf: 0 }, frei = (x, y) => st.walk.has(st.tiles[y * st.w + x]), plan = st.units.map(() => null);
  while (!st.over && st.time < 900_000) {
    const cmds = [];
    if (st.brought >= LOCKER && !log.neun) log.neun = st.time;
    if (st.iw?.zieht) { // Moshe sucht selbst: Der Nächste läuft vor ihm her, an den übrigen Leuten vorbei und zurück in den Saal; die anderen halten sich fern
      const m = st.enemies.find(e => e.type === 'iw-moshe'), rest = leute(st), kette = rest.filter(e => e.fg.chef === 'moshe').length;
      const u = st.units.filter(x => !x.held).sort((a, b) => d(a, m) - d(b, m))[0];
      if (!(st.time % 200)) for (const x of st.units) {
        if (x.held) continue;
        if (x.thing) { cmds.push({ type: 'throw', unit: x.i, to: { x: x.x, y: x.y } }); continue; }
        if (x !== u) { if (d(x, m) < 9) cmds.push({ type: 'move', unit: x.i, to: { x: x.x < 20 ? 3 : 41, y: 17 } }); continue; }
        const w = d(x, m), ziel = kette + st.brought >= LEUTE || !rest.length ? (x.x < 9 && x.y < 8 ? (m.y > 12 ? { x: 3, y: 9 } : { x: 13, y: 9 }) : { x: 8, y: 6 }) : rest.filter(e => e.fg.chef !== 'moshe').map(e => ({ x: Math.floor(e.fg.heim.x), y: 16 })).sort((a, b) => Math.abs(a.x - x.x) - Math.abs(b.x - x.x))[0] || { x: 8, y: 6 };
        if (w > 5.5) cmds.push({ type: 'move', unit: x.i, to: { x: m.x, y: m.y } });
        else if (w > 4) cmds.push({ type: 'stop', unit: x.i });
        else if (Math.hypot(x.x - ziel.x - 0.5, x.y - ziel.y - 0.5) < 1) cmds.push({ type: 'move', unit: x.i, to: { x: x.x + (m.x < x.x ? 4 : -4), y: 16 } });
        else { // vor ihm her: Feld in Richtung Ziel, aber nicht durch ihn hindurch
          const p = findPath(st.w, st.h, frei, Math.floor(x.x), Math.floor(x.y), ziel.x, ziel.y, 0, (a, b) => Math.max(0, 3 - Math.hypot(a + 0.5 - m.x, b + 0.5 - m.y)) * 12), n = p && p[Math.min(3, p.length - 1)];
          if (n) cmds.push({ type: 'move', unit: x.i, to: { x: n.x, y: n.y } });
        }
      }
      for (const e of tick(st, T, cmds)) if (e.type === 'talk') log.talk++;
      continue;
    }
    if (st.iw?.voll && !log.zwoelf) log.zwoelf = st.time;
    if (st.iw?.voll) { // Saal voll: der Nächste ans Pult, sobald Moshe zur Leinwand schaut
      const u = st.units.filter(x => !x.held).sort((a, b) => d(a, { x: 2, y: 5 }) - d(b, { x: 2, y: 5 }))[0], pult = obj(st, 'm')[0];
      if (u && !(st.time % 250) && !u.busy && !u.intent) cmds.push(d(u, { x: 2.5, y: 8 }) > 2.5 && d(u, mitte(pult)) > 3 ? { type: 'move', unit: u.i, to: { x: 1, y: 8 } } : gefahr(st, 2, 5) < 10 ? { type: 'interact', unit: u.i, obj: pult.id } : { type: 'stop', unit: u.i });
      for (const e of tick(st, T, cmds)) if (e.type === 'talk') log.talk++;
      continue;
    }
    if (!(st.time % 250)) for (const u of st.units) {
      if (u.busy || u.held || u.intent) continue;
      const zug = gefolgeVon(st, u), hier = gefahr(st, Math.floor(u.x), Math.floor(u.y));
      if (u.i === st.units.length - 1 && !zug.length) { const s = st.oven.until - st.time < st.oven.ms - 45_000 && [...obj(st, 's'), ...obj(st, 't')].find(o => !o.count); if (s) { cmds.push({ type: 'interact', unit: u.i, obj: s.id }); continue; } }
      if (!zug.length || (plan[u.i] && leute(st).some(e => e.type === plan[u.i] && e.fg?.chef == null && d(e, u) < 5))) { // Gruppe suchen bzw. einsammeln
        const vergeben = plan.filter((p, i) => p && i !== u.i), offen = leute(st).filter(e => e.fg?.chef == null && !e.fg?.bis && !vergeben.includes(e.type));
        if (!zug.length && !offen.some(e => e.type === plan[u.i])) plan[u.i] = [...offen].sort((a, b) => d(a, u) - d(b, u))[0]?.type || null;
        const brauch = GEFOLGE[plan[u.i]];
        if (!plan[u.i]) { if (u.thing || hier >= 10) cmds.push({ type: 'move', unit: u.i, to: { x: 3, y: 17 } }); continue; }
        if (brauch && u.thing !== brauch) { cmds.push(u.thing ? { type: 'throw', unit: u.i, to: { x: u.x, y: u.y } } : { type: 'interact', unit: u.i, obj: obj(st, brauch === 'bier' ? 'b' : 'k')[0].id }); continue; }
        const e = offen.filter(x => x.type === plan[u.i]).sort((a, b) => d(a, u) - d(b, u))[0];
        if (e) { cmds.push({ type: 'move', unit: u.i, to: { x: e.x, y: e.y } }); continue; }
      }
      if (zug.some(e => d(e, u) > 1.4 * zug.length + 1.2) && hier < 10) { cmds.push({ type: 'stop', unit: u.i }); continue; } // auf den Letzten warten
      const p = findPath(st.w, st.h, frei, Math.floor(u.x), Math.floor(u.y), 8, 6, 0, (x, y) => gefahr(st, x, y));
      const n = p && p[Math.min(2, p.length - 1)];
      if (n && (gefahr(st, n.x, n.y) < 10 || hier >= 10)) cmds.push({ type: 'move', unit: u.i, to: { x: n.x, y: n.y } });
      else cmds.push({ type: 'stop', unit: u.i });
    }
    for (const e of tick(st, T, cmds)) { if (e.type === 'talk') log.talk++; if (e.text === 'Einer wird beraten!') log.beraten++; }
  }
  return log;
}

for (const [vi, V] of M.layouts[0].variants.entries()) for (const n of [3, 2, 1]) test(`Masterclass, ${V.name}: der Bot füllt den Saal mit ${n} Rüthern`, () => {
  const out = [];
  for (const seed of [7, 1, 2, 3]) { const st = los(vi, seed, ['hildegard', 'christian', 'micha'].slice(0, n)), log = bot(st); out.push(`${st.result}/${st.reason} ${Math.round(st.time / 1000)} s, ${st.brought}/13, ${log.talk}× festgequatscht, ${log.beraten}× beraten, letzte drei ${Math.round((log.zwoelf - log.neun) / 1000)} s`); }
  console.log(`  ${V.id}, ${n}: ${out.join(' | ')}`);
  assert.ok(out.filter(t => t.startsWith('success')).length >= 2, out.join(' | ')); // der Bot benutzt weder Gong noch Würfe noch Fähigkeiten
});

const lauf = (st, ms, cmds = []) => { const ev = []; for (let t = 0; t < ms && !st.over; t += T) ev.push(...tick(st, T, t ? [] : cmds)); return ev; };
const stell = (u, x, y) => Object.assign(u, { x: x + 0.5, y: y + 0.5, path: [], goal: null, intent: null, busy: null });
const ohneWachen = st => { for (const e of st.enemies) if (!(e.type in GEFOLGE)) Object.assign(e, { state: 'ko', gone: true }); };
const typ = (st, t) => st.enemies.filter(e => e.type === t && !e.gone);

test('Masterclass: ohne Publikum haben am Ende alle unterschrieben, Kugelschreiber bringen Zeit', () => {
  const st = los(0); lauf(st, 340_000); assert.deepEqual([st.result, st.reason], ['fail', 'burnt']);
  const b = los(0), s = obj(b, 's')[0]; lauf(b, 100_000); const vor = b.oven.until; b.units[0].immuneUntil = 1e9;
  stell(b.units[0], 4, 16); lauf(b, 4000, [{ type: 'interact', unit: 0, obj: s.id }]); assert.equal(b.oven.until - vor, 45_000);
});

test('Masterclass: der Kegelclub folgt jedem, die Damen nur dem Kuchen, die Engländer nur dem Bier', () => {
  const st = los(0), [a, b, c] = st.units; ohneWachen(st);
  stell(a, 18, 12); stell(b, 28, 12); stell(c, 35, 11); lauf(st, 800);
  assert.deepEqual([a, b, c].map(u => gefolgeVon(st, u).length), [3, 0, 0]);
  b.thing = 'kuchen'; c.thing = 'bier'; lauf(st, 800);
  assert.ok(gefolgeVon(st, b).length >= 3 && gefolgeVon(st, c).length >= 2);
  b.thing = null; lauf(st, 2000); assert.equal(gefolgeVon(st, b).length, 0, 'ohne Kuchen bleiben sie stehen');
});

test('Masterclass: im Gänsemarsch durch die Saaltür, jeder zählt; wer den Anschluss verliert, geht heim', () => {
  const st = los(0), u = st.units[0]; ohneWachen(st);
  stell(u, 18, 12); lauf(st, 800);
  const ev = lauf(st, 14_000, [{ type: 'move', unit: 0, to: { x: 8.5, y: 6.5 } }]);
  assert.equal(st.brought, 3); assert.equal(ev.filter(e => e.type === 'bring').length, 3);
  const e = typ(st, 'iw-dame')[0], heim = { ...e.fg.heim }, v = st.units[1]; v.thing = 'kuchen'; stell(v, 28, 12); lauf(st, 800);
  assert.equal(e.fg.chef, 1);
  stell(v, 4, 17); lauf(st, 12_000);
  assert.equal(e.fg.chef, null); assert.deepEqual([Math.floor(e.x), Math.floor(e.y)], [heim.x, heim.y]);
});

test('Masterclass: Closer lassen Leerhändige laufen, greifen sich aber Gefolge und Anführer', () => {
  const st = los(0), u = st.units[0], c = typ(st, 'iw-closer')[0]; ohneWachen(st);
  Object.assign(c, { gone: false, state: 'patrol', x: 24.5, y: 17.5, dir: Math.PI, patrol: [], look: [], path: [], goal: null, home: { x: 24, y: 17, wait: 0, dir: Math.PI } });
  stell(u, 21, 17); lauf(st, 4000); assert.equal(st.caught, 0);
  stell(u, 18, 12); lauf(st, 800); const k = gefolgeVon(st, u)[0]; Object.assign(k, { x: 21.5, y: 17.5, path: [] }); stell(u, 20, 17);
  const ev = lauf(st, 3000); assert.ok(st.caught > 0 || ev.some(e => e.text === 'Einer wird beraten!'));
});

test('Masterclass: erst zwölf Leute, dann die Durchsage; das Mikrofon ist vorher besetzt', () => {
  const st = los(0), u = st.units[0], m = obj(st, 'm')[0]; ohneWachen(st); stell(u, 2, 5);
  assert.ok(lauf(st, 200).length >= 0); assert.ok(tick(st, T, [{ type: 'interact', unit: 0, obj: m.id }]).some(e => e.type === 'fail'));
  st.brought = LEUTE; lauf(st, 200); assert.ok(st.iw.voll && !st.over);
  lauf(st, 6000, [{ type: 'interact', unit: 0, obj: m.id }]);
  assert.deepEqual([st.result, st.reason], ['success', 'goal']);
});

test('Masterclass: Kaffeepause mit Moshe im Foyer und Christian im Saal, beide mit echtem Gesicht; der Reisebus kommt nur beim ersten Mal', () => {
  const st = los(1); assert.ok(st.mission.flyer && typ(st, 'iw-moshe').length === 1 && typ(st, 'christian').length === 1);
  const b = los(0); lauf(b, 1000); assert.equal(typ(b, 'iw-busgast').length, 0); lauf(b, 61_000); assert.equal(typ(b, 'iw-busgast').length, 3);
});

// Schlussteil: neun sitzen, Moshe steht im Foyer, alle anderen Wachen sind weg (außer den genannten)
const schluss = (...bleiben) => {
  const st = los(0), m = typ(st, 'iw-moshe')[0];
  for (const e of st.enemies) if (e !== m && !(e.type in GEFOLGE) && !bleiben.includes(e.type)) Object.assign(e, { state: 'ko', gone: true });
  st.units.forEach((u, i) => stell(u, 40 + i, 5)); st.brought = LOCKER; lauf(st, 100);
  Object.assign(m, { x: 24.5, y: 17.5, path: [], calmUntil: 0 });
  return { st, m };
};
const kette = st => st.enemies.filter(e => e.fg?.chef === 'moshe' && !e.fg.da);

test('Masterclass, Schlussteil: ab neun Leuten zieht Moshe los, vorher nicht; abgehängt kommt er nach, bis er wieder jemanden vor sich hat', () => {
  const v = los(0); v.brought = LOCKER - 1; lauf(v, 500); assert.ok(!v.iw.zieht);
  const { st, m } = schluss(); assert.ok(st.iw.zieht);
  for (const e of st.enemies) if (e.fg) e.gone = true; // ohne Urlauber in Reichweite: Hier geht es nur ums Nachlaufen, mit genug Kette ginge er in den Saal
  const x1 = m.x, y1 = m.y, u0 = st.units[0], w = () => Math.hypot(u0.x - m.x, u0.y - m.y), w0 = w(); lauf(st, 2000); assert.ok(w() < w0 - 1.5, 'niemand in der Nähe: er kommt nach'); lauf(st, 20_000); assert.ok(m.x !== x1 && st.caught >= 1, 'und bleibt nie für immer stehen');
  Object.assign(m, { x: x1, y: y1, path: [], calmUntil: 0, state: 'zieht' }); st.iw.hat = {}; for (const u of st.units) Object.assign(u, { held: null, immuneUntil: 0 }); const x0 = m.x; st.caught = 0;
  stell(st.units[0], 29, 17); lauf(st, 800); assert.ok(m.x > x0 + 1, 'er läuft hinterher');
  lauf(st, 4000); assert.equal(st.caught, 1, 'eingeholt: er lässt unterschreiben');
});

test('Masterclass, Schlussteil: das Megafon holt die Leute ohne Kuchen und Bier, aber nur draußen, und kein Closer greift zu', () => {
  const { st, m } = schluss('iw-closer'), d0 = typ(st, 'iw-dame')[0];
  Object.assign(m, { x: 8.5, y: 13.5 }); Object.assign(d0, { x: 10.5, y: 15.5 }); d0.fg.heim = { x: 10, y: 15 }; tick(st, T, []);
  assert.equal(kette(st).length, 0, 'im Saal ist das Megafon aus');
  Object.assign(m, { x: 28.5, y: 15.5 }); lauf(st, 200); assert.ok(kette(st).filter(e => e.type === 'iw-dame').length >= 3);
  const u = st.units[0]; u.thing = 'kuchen'; const c = typ(st, 'iw-closer')[0];
  stell(u, 33, 17); Object.assign(c, { state: 'patrol', x: 30.5, y: 17.5, dir: 0, path: [], suspicion: 0 });
  assert.ok(!lauf(st, 1500).some(e => e.text === 'Einer wird beraten!')); assert.equal(st.caught, 0);
});

test('Masterclass, Schlussteil: hat Moshe genug an der Kette, bringt er sie von selbst in den Saal, auch wenn jeder Rüther weit weg steht', () => {
  const { st, m } = schluss(), k = st.enemies.filter(e => e.type === 'iw-dame').slice(0, 3);
  Object.assign(m, { x: 24.5, y: 16.5 }); k.forEach((e, i) => Object.assign(e, { x: 25.5 + i, y: 16.5 })); lauf(st, 30_000);
  assert.equal(st.brought, LEUTE); assert.ok(st.iw.voll);
});

test('Masterclass, Schlussteil: die Kette zählt an der Saaltür, bei zwölf geht Moshe zurück auf die Bühne', () => {
  const { st, m } = schluss(), k = st.enemies.filter(e => e.type === 'iw-dame').slice(0, 3);
  Object.assign(m, { x: 12.5, y: 16.5 }); k.forEach((e, i) => Object.assign(e, { x: 13.5 + i, y: 16.5 })); lauf(st, 100);
  assert.equal(kette(st).length, 3);
  stell(st.units[0], 8, 9); Object.assign(m, { x: 8.5, y: 13.5 }); st.units[0].immuneUntil = 1e9; lauf(st, 8000);
  assert.equal(st.brought, LEUTE); assert.ok(st.iw.voll && !st.iw.zieht && m.opt.takt && m.patrol.length === 2);
});
