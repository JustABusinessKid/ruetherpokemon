// Notausgang „ibiza:missionen“ (js/quest/flut.js, Stellen in engine.js, view.js, app.js, lobby.js, welt.js): jeder Baustein einzeln an einer
// kleinen Karte, dazu Start aus der Welt, Buchung, Folgen und die Fehlschläge der Gruppe „regen“.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createQuest, tick, canExtract, addEnemyTypes, ENEMY_TYPES } from '../../js/quest/engine.js';
import { tiefe, flutFeld, missionsWetter, helfer, imLee, unsichtbar, wegweiser, runde, strecke, stroeme, hatWasDrin, HOEHE } from '../../js/quest/flut.js';
import { treffer, trefferRadius, blickpunkt, amRand, antippbar } from '../../js/quest/tippen.js';
import { setField, depthAt } from '../../js/quest/ibiza-weather.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { REG } from '../../js/ibiza/index.js';
import { testWelt } from './hilfe.mjs';
import { danach } from '../../js/ibiza/missionen/regen/rueckblick.js';
import regen from '../../js/ibiza/missionen/regen.js';
// js/lobby.js lädt js/ui.js, das beim Laden ein document anfasst
const el = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : el()), apply: () => el(), set: () => true });
globalThis.document ??= el(); globalThis.location ??= { search: '?slot=1' };
const { raceExtra } = await import('../../js/lobby.js');

const T = 50, KARTE = ['####################', '#PP................#', '#PP................#', '#..................#', '#..................#', '####################'];
function kleine(extra = {}, { map = KARTE, team = ['christian', 'micha', 'ramona'], enemies = [] } = {}) {
  const m = { id: 'iw-klein', name: 'k', place: 'p', theme: 'ibizain', timeMs: null, nofight: true, mirror: false, objective: { type: 'do', label: 'x' }, texts: { success: 's', fail: 'f' }, legend: {}, things: {}, units: 5,
    layouts: [{ id: 'l', name: 'l', gate: [1, 1], map, variants: [{ id: 'v', name: 'v', desc: '', enemies }] }], ...extra };
  return createQuest({ mission: m, setup: { layoutId: 'l', variantId: 'v', mirror: false, seed: 1 }, team: team.map(id => makeFighter(RUETHER_BY_ID[id])), rng: () => 0.5, maxUnits: 5 });
}
const lauf = (st, ms, cmds = []) => { const ev = []; for (let t = 0; t < ms; t += T) { ev.push(...tick(st, T, cmds)); cmds = []; } return ev; };
const mit = (z, x, y, ch) => z.map((r, i) => (i === y ? r.slice(0, x) + ch + r.slice(x + 1) : r));

test('Flut: Pegel steigt, Objekte ändern Zufluss und Pegel, Stufen sagen an, voll = gescheitert', () => {
  const F = { hoehe: { grund: 0.2, rau: 0 }, start: 0.1, rate: 0.3, ende: 0.5, stufen: [{ ab: 0.2, text: 'nass', dunkel: true }] };
  const a = kleine({ flut: F, legend: { z: { name: 'z', ms: 200, quiet: true, flut: { rate: -0.3 } }, g: { name: 'g', ms: 200, quiet: true, flut: { sofort: -0.05 } }, q: { name: 'q', goal: true } } }, { map: mit(mit(mit(KARTE, 5, 1, 'z'), 7, 1, 'g'), 18, 4, 'q') });
  lauf(a, 10_000);
  assert.ok(Math.abs(a.flut.pegel - 0.15) < 0.002, `Pegel ${a.flut.pegel}`);
  assert.equal(a.units[0].wade, 0, 'noch trocken');
  const ev = lauf(a, 14_000);
  assert.equal(ev.filter(e => e.type === 'flutStufe').length, 1); assert.equal(a.dark, true);
  assert.ok(a.units[0].wade > 0 && tiefe(a, 5.5, 3.5) > 0);
  lauf(a, 6000, [{ type: 'interact', unit: 0, obj: 0 }]);
  const steht = a.flut.basis; lauf(a, 5000);
  assert.ok(Math.abs(a.flut.basis - steht) < 1e-6, 'Zufluss dicht: Wasser steht');
  lauf(a, 9000, [{ type: 'interact', unit: 0, obj: 1 }]);
  assert.ok(Math.abs(steht - 0.05 - a.flut.basis) < 0.002, 'Gully senkt den Pegel');
  const b = kleine({ flut: F, legend: { q: { name: 'q', goal: true } } }, { map: mit(KARTE, 18, 4, 'q') });
  lauf(b, 90_000);
  assert.deepEqual([b.result, b.reason], ['fail', 'flut']);
});

test('Flut: ohne die Felder ändert sich nichts (Tempo, Ziele, Zustand)', () => {
  const st = kleine({ legend: { q: { name: 'q', goal: true } } }, { map: mit(KARTE, 18, 4, 'q') });
  lauf(st, 1000, [{ type: 'move', unit: 0, to: { x: 10.5, y: 3.5 } }]);
  assert.equal(st.flut, undefined); assert.equal(missionsWetter(st), null);
  assert.ok(Math.abs(Math.hypot(st.units[0].x - 1.5, st.units[0].y - 1.5) - 3) < 1.2, 'drei Felder je Sekunde');
});

test('Flut: Bild und Engine rechnen mit denselben Höhen; fertige Höhen je Feld', () => {
  const reihen = KARTE.map(r => [...r].map(c => (c === '#' ? '#' : HOEHE[10])).join(''));
  const st = kleine({ flut: { hoehe: { x: 0, y: 0, reihen }, start: 0.4 }, legend: { q: { name: 'q', goal: true } } }, { map: mit(KARTE, 18, 4, 'q') });
  tick(st, T, []);
  setField(flutFeld(st, 32));
  assert.ok(Math.abs(depthAt(8.5 * 32, 3.5 * 32, st.flut.pegel) - tiefe(st, 8.5, 3.5)) < 0.01);
  assert.ok(depthAt(8, 8, 0.9) < 0, 'in der Wand steht nie Wasser');
  setField(null);
});

test('Treibgut: treibt nur im Wasser, lässt sich fangen und zuwerfen, geht am Ende verloren, Sperre hält es auf', () => {
  const L = { c: { name: 'c', ms: 200, quiet: true, gives: 'k', n: 1, treibt: { tempo: 1, wege: [[[6, 3], [16, 3]]], ende: 'weg', sperre: 't' } }, w: { name: 'w', ms: 200, needs: 'k', goal: true }, t: { name: 't', ms: 200, quiet: true } };
  const map = mit(mit(mit(KARTE, 6, 3, 'c'), 5, 1, 'w'), 10, 1, 't'), bau = (start, rest) => kleine({ flut: { hoehe: { grund: 0.2, rau: 0 }, start, rest }, legend: L, things: { k: { label: 'k', throw: { range: 4, r: 0.1, ms: 1 } } } }, { map });
  const trocken = bau(0.1); lauf(trocken, 4000);
  assert.equal(trocken.objs.find(o => o.ch === 'c').x, 6);
  const weg = bau(0.4, { ch: 'c', wohin: 'w' }), c = weg.objs.find(o => o.ch === 'c');
  lauf(weg, 5000); assert.ok(c.x > 10 && c.x < 12); assert.equal(weg.tiles[3 * weg.w + 6], '.', 'man läuft darunter durch');
  lauf(weg, 8000); assert.ok(c.verloren && unsichtbar(weg, c)); assert.deepEqual([weg.result, weg.reason], ['fail', 'verlust']);
  const zu = bau(0.4), d = zu.objs.find(o => o.ch === 'c'); zu.objs.find(o => o.ch === 't').done = true;
  lauf(zu, 14_000); assert.ok(!d.verloren && d.x === 16);
  lauf(zu, 12_000, [{ type: 'interact', unit: 0, obj: d.id }]); assert.equal(zu.units[0].thing, 'k'); assert.ok(unsichtbar(zu, d));
  lauf(zu, 3000, [{ type: 'throw', unit: 0, to: { x: 12.5, y: 3.5 } }]); assert.equal(zu.units[0].thing, null); assert.ok(!unsichtbar(zu, d) && Math.abs(d.x - 12) < 5, 'schwimmt wieder');
});

test('Boot: fährt nur im Wasser, mit der Strömung schneller, läuft auf und fährt beim Schwall von selbst weiter', () => {
  const flut = { hoehe: { grund: 0.2, rau: 0, punkte: [[10, 2.5, 6, 0.35]] }, start: 0.4, boot: 0.05, welle: 0.2 };
  const bau = strom => kleine({ flut: { ...flut, strom }, vehicle: { art: 'x', water: true }, takt: { a: 8000, b: 8000 }, objective: { type: 'tore', label: 't', tore: [[15, 1, 15, 4]] } }, { team: ['christian'] });
  const st = bau();
  assert.ok(lauf(st, 6000, [{ type: 'move', unit: 0, to: { x: 17.5, y: 2.5 } }]).some(e => e.type === 'wartet'));
  assert.ok(st.units[0].x < 8, 'die Untiefe hält ihn auf'); assert.equal(st.tor, 0);
  lauf(st, 9000);
  assert.ok(st.units[0].x > 14, `weiter im Schwall (${st.units[0].x})`); assert.equal(st.tor, 1); assert.equal(st.objective.done, 1);
  const zeit = v => { const s = bau([{ r: [1, 1, 18, 4], v }]); tick(s, T, [{ type: 'move', unit: 0, to: { x: 5.5, y: 1.5 } }]); let t = 0; while (s.units[0].x < 5 && t < 9000) { tick(s, T, []); t += T; } return t; };
  assert.ok(zeit([0.5, 0]) < zeit([-0.5, 0]) * 0.6);
});

test('Tore: ein Gegner fährt dieselbe Strecke, gewinnt sonst das Rennen und hält beim Köder an', () => {
  addEnemyTypes({ 'iw-test-boot': ENEMY_TYPES['iw-test-boot'] || { name: 't', sight: 1, angle: 10, speed: 2, hp: 1, dps: 0, sprite: 'q-box', opt: { runner: true }, lines: { koeder: ['Beer!'] } } });
  const bau = () => kleine({ objective: { type: 'tore', label: 't', tore: [[15, 1, 15, 4], [3, 1, 3, 4]], runden: 2 }, things: { bier: { label: 'b', throw: { range: 6, r: 3, ms: 1000 } } } }, { team: ['christian'], enemies: [{ type: 'iw-test-boot', at: [4, 3], tore: true, koeder: 5000 }] });
  const st = bau(); lauf(st, 60_000);
  assert.deepEqual([st.result, st.reason, st.objective.total], ['fail', 'race', 4]);
  const b = bau(); b.units[0].thing = 'bier';
  const ev = lauf(b, 3000, [{ type: 'throw', unit: 0, to: { x: 6.5, y: 3.5 } }]), x = b.enemies[0].x;
  assert.equal(ev.filter(e => e.type === 'koeder').length, 1);
  lauf(b, 1500); assert.equal(b.enemies[0].x, x, 'er fischt');
});

test('Schwere Last: allein langsam, zu mehreren schneller, Helfer bleiben dabei, im Wasser schwimmt sie', () => {
  const things = { k: { label: 'k', last: { r: 2.3, mal: [0.25, 0.5, 0.75], schwimmt: 0.9 } } }, weg = (st, alle) => { st.units[0].thing = 'k'; const x = st.units[0].x; lauf(st, 4000, st.units.slice(0, alle ? 3 : 1).map(u => ({ type: 'move', unit: u.i, to: { x: 15.5, y: 3.5 } }))); return st.units[0].x - x; };
  const allein = kleine({ things }), drei = kleine({ things }), nass = kleine({ things, flut: { hoehe: { grund: 0.1, rau: 0 }, start: 0.3 } });
  for (const st of [allein, nass]) for (const u of st.units.slice(1)) { u.x = 18.5; u.y = 4.5; }
  const a = weg(allein), b = weg(drei, true), c = weg(nass);
  assert.ok(b > a * 1.8, `${b} gegen ${a}`); assert.ok(c > a * 1.5, 'schwimmt'); assert.ok(helfer(drei, drei.units[0]).n >= 2, 'die Helfer laufen nicht voraus');
});

test('Gemeinsam anpacken und Reihenfolge: es geht erst weiter, wenn genug dabeistehen und das Vorige erledigt ist', () => {
  const st = kleine({ legend: { a: { name: 'a', ms: 500, quiet: true, goal: true }, z: { name: 'z', ms: 1000, quiet: true, goal: true, zu: 3, nach: 'a', nachText: 'Erst a.' } } }, { map: mit(mit(KARTE, 5, 1, 'a'), 12, 3, 'z') });
  const [a, z] = ['a', 'z'].map(ch => st.objs.find(o => o.ch === ch));
  assert.equal(tick(st, T, [{ type: 'interact', unit: 0, obj: z.id }]).find(e => e.type === 'fail').text, 'Erst a.');
  lauf(st, 4000, [{ type: 'interact', unit: 0, obj: a.id }]); assert.ok(a.done);
  const ev = lauf(st, 8000, [{ type: 'interact', unit: 0, obj: z.id }]);
  assert.ok(!z.done && ev.filter(e => e.type === 'wartet').length === 1, 'einer allein wartet');
  lauf(st, 8000, [1, 2].map(unit => ({ type: 'move', unit, to: { x: 11.5, y: 4.5 } }))); assert.ok(z.done);
});

test('Halteschalter: offen, solange jemand dransteht; wer im Tor steht, wird nicht eingeklemmt', () => {
  const map = KARTE.map((r, y) => (y > 0 && y < 5 ? r.slice(0, 9) + (y === 2 ? '.' : '#') + r.slice(10) : r)), st = kleine({ legend: { h: { name: 'h', n: 0, tor: { felder: [[9, 2]] } } } }, { map: mit(map, 5, 4, 'h') });
  lauf(st, 200); assert.equal(st.tiles[2 * st.w + 9], '#');
  assert.ok(tick(st, T, [{ type: 'move', unit: 1, to: { x: 14.5, y: 2.5 } }]).some(e => e.type === 'fail'));
  lauf(st, 4000, [{ type: 'move', unit: 0, to: { x: 5.5, y: 3.5 } }]); assert.equal(st.tiles[2 * st.w + 9], '.');
  st.units[1].x = 9.5; st.units[1].y = 2.5; lauf(st, 2000, [{ type: 'move', unit: 0, to: { x: 1.5, y: 1.5 } }]);
  assert.equal(st.tiles[2 * st.w + 9], '.', 'jemand steht drin');
  lauf(st, 2000, [{ type: 'move', unit: 1, to: { x: 14.5, y: 2.5 } }]); assert.equal(st.tiles[2 * st.w + 9], '#'); assert.ok(st.units[1].x > 10);
});

test('Böen schieben, wer frei steht; Windschatten und Last halten', () => {
  const st = kleine({ boeen: { a: 2000, b: 2000, warn: 500, v: [2, 0], lee: 2 }, things: { k: { label: 'k', last: { r: 2, mal: [1] } } } }, { map: mit(KARTE, 9, 3, '#') });
  Object.assign(st.units[0], { x: 5.5, y: 3.5 }); Object.assign(st.units[1], { x: 11.5, y: 3.5 }); Object.assign(st.units[2], { x: 15.5, y: 1.5, thing: 'k' });
  assert.ok(!imLee(st, st.units[0]) && imLee(st, st.units[1]) && imLee(st, st.units[2]));
  const ev = lauf(st, 3000); assert.ok(st.units[0].x > 6.5); assert.equal(st.units[1].x, 11.5); assert.equal(st.units[2].x, 15.5);
  assert.deepEqual(ev.filter(e => e.type === 'boe').map(e => e.art), ['warn', 'an']);
});

test('Haunebu: kommt nach dem Ziel, erst dann geht Abheben; danach ist es windstill und keiner macht mehr etwas rückgängig', () => {
  const st = kleine({ haunebu: { kommt: 3000 }, boeen: { a: 100, b: 100_000, v: [2, 0] }, legend: { q: { name: 'q', ms: 200, quiet: true, goal: true, verschwindet: true } } }, { map: mit(KARTE, 4, 1, 'q'), team: ['christian'], enemies: [{ type: 'iw-brite', at: [16, 4], resets: 'q', resetMax: 1 }] });
  st.boeenAus = true; st.mission.boeen.a = 1e9;
  const ev = lauf(st, 2500, [{ type: 'interact', unit: 0, obj: 0 }]);
  assert.ok(st.haunebu && ev.some(e => e.type === 'haunebu') && unsichtbar(st, st.objs[0]));
  lauf(st, 500, [{ type: 'move', unit: 0, to: { x: 1.5, y: 1.5 } }]); assert.equal(canExtract(st), false, 'noch in der Luft');
  assert.ok(lauf(st, 3000).some(e => e.type === 'gelandet')); assert.equal(st.objs[0].count, 1); assert.equal(canExtract(st), true);
  tick(st, 0, [{ type: 'extract' }]); assert.equal(st.result, 'success');
});

test('Der Koffer: über die Grenze hält er nur, solange jemand mit Eigenem draufsitzt; sonst springt das Kleinste heraus, das reicht', () => {
  const Z = (vol, only) => ({ name: 'z', vol, ms: 100, quiet: true, gives: 'z', n: 1, only, treibt: { nach: [[18, 4]] } }), L = { k: { name: 'k', ms: 100, quiet: true, packt: true, n: 99 }, a: Z(60, 'christian'), b: Z(40, 'micha'), c: Z(20, 'christian'), d: Z(20, 'micha') };
  const map = [[5, 1, 'a'], [5, 4, 'b'], [8, 1, 'c'], [8, 4, 'd'], [12, 3, 'k']].reduce((m, q) => mit(m, ...q), KARTE);
  const st = kleine({ legend: L, things: { z: { label: 'z' } }, objective: { type: 'koffer', label: 'k' }, koffer: { ch: 'k', platz: 100, je: 20, ziel: 140, ruhe: 2000, zu: 1000, stur: { ramona: 'Nein.' } }, finish: 'goal' }, { map });
  const id = ch => st.objs.find(o => o.ch === ch).id, hol = (u, ch) => { let e = lauf(st, 4500, [{ type: 'interact', unit: u, obj: id(ch) }]); return [...e, ...lauf(st, 5500, [{ type: 'interact', unit: u, obj: id('k') }])]; };
  assert.equal(tick(st, T, [{ type: 'interact', unit: 0, obj: id('k') }]).find(e => e.type === 'fail').text, 'Nichts in der Hand, was da rein soll.');
  assert.ok(tick(st, T, [{ type: 'interact', unit: 1, obj: id('a') }]).some(e => e.type === 'fail'), 'fremdes Zeug');
  hol(0, 'a'); assert.equal(st.koffer.voll, 60); hol(1, 'b'); assert.equal(st.koffer.voll, 100);
  assert.ok(hatWasDrin(st, st.units[0]) && !hatWasDrin(st, st.units[2]));
  assert.ok(lauf(st, 6000, [{ type: 'move', unit: 2, to: { x: 13.5, y: 2.5 } }]).some(e => e.type === 'stur' && e.text === 'Nein.'));
  hol(0, 'c'); assert.equal(st.koffer.voll, 120); lauf(st, 5000); assert.equal(st.koffer.voll, 120, 'zwei halten 140 aus'); assert.ok(!st.over && st.objective.done === 120);
  lauf(st, 1500, [0, 1].map(unit => ({ type: 'move', unit, to: { x: 2.5, y: 2.5 + unit } })));
  const ev = lauf(st, 4000), s = ev.find(e => e.type === 'springt'), c = st.objs[id('c')];
  assert.ok(s && st.koffer.voll === 100, 'alle weg: Das Letzte springt heraus'); assert.ok(c.count === 0 && !unsichtbar(st, c) && Math.hypot(c.x - 12, c.y - 3) <= 6);
  hol(0, 'c'); lauf(st, 3000, [{ type: 'interact', unit: 1, obj: id('d') }]); hol(1, 'd'); lauf(st, 6000, [{ type: 'interact', unit: 1, obj: id('k') }]);
  if (!st.over) lauf(st, 12_000, [0, 1].map(unit => ({ type: 'move', unit, to: { x: 11.5 + 2 * unit, y: 3.5 } })));
  assert.deepEqual([st.result, st.koffer.voll, st.objective.done], ['success', 140, 140]);
});

test('Runden: eigene Tore, eigener Wasserstand, eigene Strömung und Hindernisse je Runde; für zwei Spieler gleich', () => {
  const runden = [{ name: 'a', pegel: 0.3, strom: [{ r: [1, 1, 18, 4], v: [0.3, 0] }], tore: [[8, 1, 8, 4], [15, 1, 15, 4]] }, { name: 'b', text: 'andersrum', pegel: 0.5, dunkel: true, strom: [{ r: [1, 1, 18, 4], v: [-0.3, 0] }], tore: [[8, 1, 8, 4]] }];
  const bau = () => kleine({ objective: { type: 'tore', label: 't', runden }, flut: { hoehe: { grund: 0.1, rau: 0 }, start: 0.3 }, legend: { s: { name: 's', n: 0, runden: [1], zone: { r: 1, hold: 500 } } } }, { team: ['christian'], map: mit(KARTE, 10, 4, 's') });
  const fahrt = pause => { const st = bau(), s = st.objs[0]; assert.equal(st.objective.total, 3); assert.equal(runde(st), 0); assert.ok(unsichtbar(st, s)); lauf(st, pause);
    const a = stroeme(st)[0].v[0]; const ev = lauf(st, 9000, [{ type: 'move', unit: 0, to: { x: 16.5, y: 1.5 } }]); assert.equal(st.tor, 2); const R = ev.find(e => e.type === 'runde'); lauf(st, 12_000);
    return { a, b: stroeme(st)[0].v[0], text: R.text, pegel: +st.flut.basis.toFixed(3), dunkel: st.dark, da: !unsichtbar(st, s), n: strecke(st).length }; };
  assert.deepEqual(fahrt(0), { a: 0.3, b: -0.3, text: 'andersrum', pegel: 0.5, dunkel: true, da: true, n: 3 });
  assert.deepEqual(fahrt(7000), fahrt(0), 'wer später kommt, findet dieselbe Runde vor');
  const R = regen.missions.find(m => m.id === 'iw-rafting').objective.runden;
  assert.equal(R.length, 4); assert.equal(new Set(R.map(r => JSON.stringify([r.tore, r.pegel, r.dunkel]))).size, 4);
});

test('Wegweiser: zeigt den Koffer und danach das nächste Ziel, nur wenn die Mission es verlangt', () => {
  const L = { k: { name: 'k', art: 'k', ms: 100, quiet: true, gives: 'kof', n: 1, verschwindet: true }, b: { name: 'b', art: 'b', ms: 100, needs: 'kof', keep: true, goal: true }, l: { name: 'l', art: 'l', ms: 100, needs: 'kof', goal: true, nach: 'b' } };
  const map = mit(mit(mit(KARTE, 5, 1, 'k'), 10, 1, 'b'), 16, 1, 'l'), bau = w => kleine({ wegweiser: w, legend: L, things: { kof: { art: 'kof', last: { mal: [1] } } } }, { map }), st = bau(true), arten = () => wegweiser(st).map(q => q.art);
  assert.deepEqual(wegweiser(bau(false)), []); assert.deepEqual(arten(), ['k']);
  lauf(st, 3000, [{ type: 'interact', unit: 0, obj: 0 }]); assert.deepEqual(arten(), ['kof', 'b']); assert.equal(st.tiles[st.w + 5], '.', 'wo der Koffer stand, kann man gehen');
  lauf(st, 4000, [{ type: 'interact', unit: 0, obj: 1 }]); assert.deepEqual(arten(), ['kof', 'l']);
});

test('Tippen: neben einer Figur zählt das Feld oder das Objekt, auf ihr die Figur, in jedem Maßstab', () => {
  const fig = (x, y, n = 'u') => ({ art: 'unit', ref: n, x, y, vor: 0 });
  for (const f of [6, 8.24, 10, 16, 24, 32, 48]) { // Pixel je Feld: ganze Karte auf dem Handy bis nah heran
    const o = { art: 'obj', ref: 'o', x: 100 + f, y: 100 };
    assert.equal(treffer([fig(100, 100)], 100 + f, 100, f), null, `${f}: freies Feld daneben`);
    assert.equal(treffer([fig(100, 100 - 0.06 * f)], 100, 100 - 0.95 * f, f), null, `${f}: freies Feld darüber, trotz Bildversatz und Rundung`);
    assert.equal(treffer([{ ...fig(100, 100), art: 'enemy' }], 100, 100 + f, f), null, `${f}: freies Feld neben einem Gegner`);
    assert.equal(treffer([fig(100, 100), o], 100 + f, 100, f).ref, 'o', `${f}: Objekt daneben`);
    assert.equal(treffer([fig(100, 100), fig(100 + f, 100, 'v')], 100 + f, 100, f).ref, 'v', `${f}: die richtige von zweien`);
    assert.equal(treffer([fig(100, 100), o], 100, 100, f).ref, 'u', `${f}: genau auf der Figur`);
    assert.equal(treffer([fig(100, 100)], 100 + Math.min(20, f * 2), 100, f, true)?.ref, 'u', `${f}: Doppeltipp wählt mit vollem Daumen`);
    assert.ok(trefferRadius('unit', f, true) >= 22 && trefferRadius('down', f) >= 22, `${f}: Daumenkreis`); assert.ok(trefferRadius('obj', f) >= 12 && (f >= 12 ? trefferRadius('obj', f) <= Math.max(1.05 * f, 22) && trefferRadius('obj', f) < 1.5 * Math.max(f, 15) : true), `${f}: Objekte höchstens gut ein Feld`);
  }
  assert.ok(trefferRadius('unit', 32) >= 22, 'ab Zoom 1 der volle Daumen');
  assert.ok(antippbar({ done: false }, { n: 3 }) && antippbar({ done: false }, {}) && antippbar({}, undefined) && antippbar({}, { n: 0, tor: {} }) && !antippbar({}, { n: 0 }) && !antippbar({ done: true }, {}));
});

test('Kamera: folgt dem Koffer, sonst der Mitte oder der größten Gruppe; am Rand steht der Pfeil', () => {
  const eng = [{ x: 10, y: 10 }, { x: 12, y: 10 }], weit = [...eng, { x: 60, y: 60 }];
  assert.deepEqual(blickpunkt(eng, 6, 10), { x: 11, y: 10 }); assert.deepEqual(blickpunkt(weit, 6, 10), { x: 11, y: 10 }); assert.deepEqual(blickpunkt([...weit, { x: 30, y: 5, traegt: true }], 6, 10), { x: 30, y: 5 });
  assert.equal(amRand(50, 50, 375, 600), null);
  const r = amRand(2000, 300, 375, 600); assert.ok(Math.abs(r.x - 349) < 1 && r.y === 300 && r.w === 0); assert.ok(amRand(-50, 5000, 375, 600).y <= 574);
});

// ---------- Welt ----------
const start = id => REG.starts.get(id), WETTER = w => testWelt({ wetter: w });
test('Startpunkte: nur bei Regen bzw. nach den anderen Missionen, mit Sperrtext; Rennen steht in der Lobby', () => {
  for (const id of ['missionen-landunter', 'missionen-rafting']) {
    const S = start(id), wo = S.ort.split('.')[0];
    for (const [w, ok] of [['schoen', false], ['regen', true], ['flut', true], ['nachflut', true]]) { const X = WETTER(w); X.view(wo, 29, 24); X.welt.tun({ mission: id }); assert.equal(X.welt.blatt.ok, ok, `${id} bei ${w}`); if (!ok) assert.match(X.welt.blatt.text, /Regentag/); }
  }
  const X = WETTER('schoen'); X.view('wing-3000', 3, 14);
  X.welt.tun({ mission: 'missionen-abreise-1' }); assert.equal(X.welt.blatt.ok, false);
  for (const m of start('missionen-abreise-1').wenn.mission) X.welt.stand.missionen[m] = { n: 1, done: true };
  X.welt.tun({ mission: 'missionen-abreise-1' }); assert.equal(X.welt.blatt.ok, true); X.welt.missionLos(); assert.equal(X.e.missionen.at(-1).mission, 'iw-abreise-1');
  assert.ok(raceExtra(new Date('2026-12-22')).some(m => m.id === 'iw-rafting'));
});

test('Buchung und Folgen: Sats, Merker, Ruf, Stiefel, Aushang; Fehlschlag bucht nichts', () => {
  const X = WETTER('regen'); X.view('lobby-palace', 29, 24);
  const s0 = X.e.sats; X.welt.missionEnde('missionen-landunter', { result: 'fail' });
  assert.equal(X.e.sats, s0); assert.ok(!X.welt.stand.flags['missionen-lobby-gerettet']); assert.equal(X.welt.punkt('missionen-dankschild'), null);
  X.welt.missionEnde('missionen-landunter', { result: 'success' });
  assert.equal(X.e.sats, s0 + 4000); assert.equal(X.welt.stand.flags['missionen-lobby-gerettet'], true); assert.equal(X.welt.stand.tasche['missionen-gummistiefel'], 1); assert.ok(X.welt.stand.ruf.familie >= 6);
  X.welt.missionEnde('missionen-landunter', { result: 'success' }); assert.equal(X.e.sats, s0 + 4400, 'Wiederholung zehn Prozent');
  assert.match(X.welt.punkt('missionen-dankschild').text, /zehn Koffer/); X.welt.waehle(0); assert.equal(X.e.sats, s0 + 4900);
});

test('Abreise: Kette der vier Abschnitte, 12.000 Sats am Ende, Rückblick öffnet sich Seite für Seite', () => {
  const kette = []; for (let id = 'missionen-abreise-1'; id; id = start(id).weiter) kette.push(id);
  assert.deepEqual(kette, [1, 2, 3, 4].map(k => `missionen-abreise-${k}`));
  assert.equal(kette.reduce((s, id) => s + start(id).sats, 0), 12_000);
  for (const id of kette.slice(1)) assert.ok(start(id).at && start(id).karte, `${id}: Stelle zum Weitermachen`);
  const X = WETTER('schoen'); X.view('dach-lobby', 12, 20); X.welt.stand.zaehler.bestellt = 7; X.welt.stand.zaehler.erwischt = 2;
  const s0 = X.e.sats; X.welt.missionEnde('missionen-abreise-4', { result: 'success' }); assert.equal(X.e.sats, s0 + 12_000);
  X.e.t += 50; X.welt.takt(50); assert.equal(X.welt.blatt, null, 'nicht gleich nach dem Kartenwechsel'); X.e.t += 8000; X.welt.takt(8000);
  const seiten = []; for (let i = 0; i < 12; i++) { X.e.t += 50; X.welt.takt(50); if (X.welt.blatt) { seiten.push(X.welt.blatt); X.welt.zu(); } }
  assert.deepEqual(seiten.map(b => b.gesicht).filter(Boolean), ['hildegard', 'christian', 'micha', 'ramona', 'viktor']); assert.equal(seiten.length, danach.length);
  assert.match(seiten[0].text, /2 Mal/); assert.match(seiten[1].text, /7 Mal bestellt/);
  assert.equal(X.welt.stand.flags['missionen-abgereist'], true); assert.ok(X.welt.punkt('missionen-album-abreise').wahl.length === danach.length);
});

test('Texte und Verdrahtung: Zahlen in den Texten stimmen, App verbindet Kette, Rennen und Besetzung', () => {
  const M = Object.fromEntries(regen.missions.map(m => [m.id, m]));
  assert.equal(M['iw-landunter'].legend.w.n, 10); assert.match(M['iw-landunter'].hint, /zehn Koffer/);
  assert.equal(M['iw-rafting'].objective.label, 'Vier Runden');
  const vol = Object.values(M['iw-abreise-1'].legend).filter(D => D.only).reduce((s, D) => s + D.vol, 0); assert.ok(vol + 10 >= 168 && vol + 12 <= 170, 'eigenes Zeug und Krug oder Bademantel: genau voll');
  for (const m of regen.missions.slice(2)) assert.deepEqual(m.besetzung, ['christian', 'hildegard', 'micha', 'viktor', 'ramona']);
  const app = readFileSync(new URL('../../js/app.js', import.meta.url), 'utf8');
  for (const s of ['mission.besetzung', 'start.weiter', 'race?.welt', 'weltBuchung(', 'lobbyAusWelt']) assert.ok(app.includes(s), s);
});

test('Leistung: ein Schritt der gefluteten Lobby bleibt weit unter einem Bild', () => {
  const m = regen.missions[0], st = createQuest({ mission: m, setup: { layoutId: 'lobby', variantId: 'eingang', mirror: false, seed: 1 }, team: ['christian', 'micha', 'ramona'].map(id => makeFighter(RUETHER_BY_ID[id])) });
  const t0 = performance.now(); lauf(st, 60_000); const je = (performance.now() - t0) / 1200;
  console.log(`  Lobby: ${je.toFixed(3)} ms je Schritt`); assert.ok(je < 2);
});
