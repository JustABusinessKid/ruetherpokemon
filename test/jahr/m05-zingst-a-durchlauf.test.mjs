// Ostsee-Kur in Zingst (m05-zingst): je Mission, Karte und Variante ein Durchlauf mit der echten Engine bis zum Erfolg, dazu die Mechaniken, an
// denen die Missionen hängen (Abnehmen, Zeitablauf, Zurücksetzen, Verfolger, Nachschlag).
// Der Bot schleicht nicht: Er arbeitet das Ziel stur ab und lässt sich festquatschen, bestehlen und rauswerfen. Das beweist, dass jede
// Mission lösbar bleibt, egal wie oft man erwischt wird, und liefert eine Obergrenze für die Spieldauer. Nur wo Erwischtwerden die
// Mission kippen kann (Teller: Nachschlag bis max), nutzt er das Zeitfenster der Mission wie ein Spieler.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monat } from '../../js/jahr/index.js';
import { createQuest, tick, questSummary } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';

const a = monat('m05-zingst').a, M = Object.fromEntries(a.missions.map(m => [m.id, m]));
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const DEBUG = process.env.M02_DEBUG || '', NUR = process.env.M02_NUR || '', SEEDS = (process.env.M02_SEEDS || '7,1,2').split(',').map(Number); // Fehlersuche: M02_NUR=m02-tisch (oder mechanik) M02_DEBUG=1 M02_SEEDS=3,4,5
const T = 50, idle = u => !u.busy && !u.intent && !u.path.length && !u.held && !u.down;
const F = id => makeFighter(RUETHER_BY_ID[id]);
function start(id, { layout = 0, variant = 0, mirror = false, seed = 7, team } = {}) {
  const m = M[id], l = m.layouts[layout];
  return createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[variant].id, mirror, seed }, team: team.map(F), rng: rngOf(seed), maxUnits: m.units || 3 });
}
const use = o => o && { type: 'interact', obj: o.id };
const zurPlattform = st => ({ type: 'move', to: { x: st.spots[0].x + 0.5, y: st.spots[0].y + 0.5 } });
const objs = (st, chars) => st.objs.filter(o => o.kind === 'obj' && chars.includes(o.ch));
const dist = (p, q) => Math.hypot(p.x - (q.x + (Number.isInteger(q.x) ? 0.5 : 0)), p.y - (q.y + (Number.isInteger(q.y) ? 0.5 : 0)));
// Spielt mit Einheit 0: entscheide(st, u) liefert den nächsten Befehl, sobald sie nichts zu tun hat oder ihr etwas abgenommen wurde;
// sofort(st, u) darf jederzeit dazwischen. Trägt sie etwas, das klirrt (Kölschkranz, Kasse), läuft sie in Etappen wie ein Spieler.
function spiele(st, entscheide, { maxMs = 900_000, sofort = null } = {}) {
  const log = {}, u = st.units[0];
  let last = -1e9, trug = null;
  while (!st.over && st.time < maxMs) {
    const cmds = [], frei = !u.held && !u.down, eil = sofort && frei ? sofort(st, u) : null, klirrt = u.thing && st.things[u.thing]?.clink;
    if (klirrt && frei && u.path.length && u.clink > 0.7) cmds.push({ unit: 0, type: 'stop' });
    else if (eil) cmds.push({ unit: 0, ...eil });
    else if (frei && ((idle(u) && st.time - last >= 500 && !(klirrt && u.clink > 0.05)) || u.thing !== trug)) { trug = u.thing; const c = entscheide(st, u); if (c) { cmds.push({ unit: 0, ...c }); last = st.time; } }
    for (const e of tick(st, T, cmds)) { log[e.type] = (log[e.type] || 0) + 1; if (DEBUG && ['talk', 'thrown', 'use', 'bring', 'reset', 'ignite', 'doused', 'fireSpread', 'bang', 'runnerHeld', 'ability', 'fail', 'noise'].includes(e.type)) console.log(`${String(Math.round(st.time / 100) / 10).padStart(6)} s ${e.type} ${e.enemy != null ? st.enemies[e.enemy].type : ''} ${e.ch || ''} ${e.took || ''} ${e.reason || ''} ${e.kind || ''} ${e.text || ''} @${u.x.toFixed(1)},${u.y.toFixed(1)}`); }
  }
  return log;
}
const zeile = (st, extra = '') => `${Math.round(st.time / 1000)} s (${st.caught}× erwischt${st.thrown ? `, ${st.thrown}× raus` : ''}${extra})`;

// ---------- die Spielweisen des Bots ----------
const BOT = {
  // Teller: vom Wartepunkt aus nur zugreifen, wenn die Rubberts nachbestellen; dann zur nächsten freien Ablage
  'm02-tisch': { team: ['micha'], spiel: teller },
  'm02-abschied': { team: ['micha'], spiel: teller },
  // Handtücher holen, dann Korb für Korb; was Mutter Rubbert überdeckt, noch einmal
  'm02-strandkorb': { team: ['hildegard'], spiel: (st, u) => (u.thing ? use(objs(st, 'k').filter(o => !o.count).sort((p, q) => dist(u, p) - dist(u, q))[0]) : use(objs(st, 'h')[0])) },
  // ein Brötchen nach dem anderen; kommt eine Verfolgerin in Reichweite, bleibt sie mit Argumentationslogik sprachlos zurück
  'm02-fischbroetchen': { team: ['viktor'], spiel: (st, u) => use(objs(st, u.thing ? 'm' : 'r')[0]),
    sofort: (st, u) => { const e = st.enemies.find(x => x.opt.stalks && x.state === 'stalk' && st.time >= (x.opt.start || 0) && Math.hypot(x.x - u.x, x.y - u.y) < 2.8); return e && !(u.cd.argue > st.time) ? { type: 'ability', ability: 'argue', target: { enemy: e.i } } : null; } },
  // Schlüssel aus der Garderobe, Kurverwaltung aufschließen, Kasse zum Auto
  'm02-kurkonzert': { team: ['christian', 'micha'], spiel: (st, u) => {
    if (u.thing === 'kasse') return zurPlattform(st);
    const tuer = st.doors.find(d => d.locked);
    if (tuer) return u.thing === 'schluessel' ? { type: 'door', door: tuer.id } : use(objs(st, 'j').find(o => !o.open || (o.content === 'hit' && !o.count)));
    return use(objs(st, 'c')[0]);
  } },
};
// Teller-Bot: ohne Teller wartet er in der nächsten Deckung (~) nahe am Tisch, die kein Rubbert berührt, und greift erst zu, wenn das
// Zeitfenster beginnt. Mit Teller: die nächste Ablage, die gerade etwas nimmt.
function teller(st, u) {
  const laeufer = st.enemies.filter(e => !e.opt.takt && !e.gone), nah = (p, r) => laeufer.some(e => Math.hypot(e.x - p.x - 0.5, e.y - p.y - 0.5) < r); // Kellner und Co.: hinschauen wie ein Spieler
  if (u.thing) { const frei = objs(st, 'brme').filter(o => o.count < (st.legend[o.ch].n ?? 1) && o.cdUntil <= st.time).sort((p, q) => dist(u, p) - dist(u, q)); return use(frei.find(o => !nah(o, 4)) || frei[0]); }
  const tk = st.mission.takt, phase = st.time % (tk.a + tk.b), t = objs(st, 't').sort((p, q) => dist(u, p) - dist(u, q))[0], rub = st.enemies.filter(e => e.opt.takt);
  const deckung = [];
  for (let i = 0; i < st.tiles.length; i++) if (st.tiles[i] === '~') { const p = { x: i % st.w + 0.5, y: Math.floor(i / st.w) + 0.5 }, d = Math.hypot(p.x - t.x - 0.5, p.y - t.y - 0.5); if (d >= 2.5 && d <= 7 && rub.every(e => Math.hypot(e.x - p.x, e.y - p.y) > 1.6)) deckung.push(p); }
  // lieber die ruhige Seite: Deckung, an der keine Runde vorbeiführt
  const laut = p => (laeufer.some(e => [e.home, ...e.patrol].some(q => Math.hypot(q.x + 0.5 - p.x, q.y + 0.5 - p.y) < 3.5)) ? 100 : 0);
  const w = deckung.sort((p, q) => laut(p) + Math.hypot(p.x - u.x, p.y - u.y) - laut(q) - Math.hypot(q.x - u.x, q.y - u.y))[0];
  assert.ok(w, 'Deckung nahe am Tisch der Rubberts');
  if (Math.hypot(u.x - w.x, u.y - w.y) > 0.6) return { type: 'move', to: { x: w.x, y: w.y } };
  return phase >= tk.a && phase < tk.a + 1200 && !nah(t, 4.5) ? use(t) : null;
}

// ---------- Durchläufe ----------
for (const m of a.missions.filter(q => !NUR || q.id === NUR)) {
  test(`${m.id}: jede Karte und Variante führt mit jedem Seed zum Erfolg`, () => {
    const B = BOT[m.id], out = [], fehler = [];
    m.layouts.forEach((l, li) => l.variants.forEach((v, vi) => {
      for (const [seed, mirror] of SEEDS.map((s, i) => [s, i % 3 === 2 && m.mirror !== false])) {
        const team = typeof B.team === 'function' ? B.team(vi) : B.team;
        assert.ok(!v.enemies.some(e => team.includes(e.type)), `${m.id}/${v.id}: das Test-Team steht nicht selbst auf der Karte`);
        const st = start(m.id, { layout: li, variant: vi, mirror, seed, team });
        spiele(st, B.spiel, { sofort: B.sofort });
        if (st.result !== 'success' || st.objective.done !== st.objective.total || (m.timeMs && st.time >= m.timeMs)) fehler.push(`${l.id}/${v.id} Seed ${seed}${mirror ? ' gespiegelt' : ''}: ${st.result} ${st.reason} nach ${Math.round(st.time / 1000)} s, ${st.caught}× erwischt, Ziel ${st.objective.done}/${st.objective.total}, trägt ${st.units[0].thing}, steht bei ${st.units[0].x.toFixed(1)},${st.units[0].y.toFixed(1)}`);
        out.push(`${v.id}${mirror ? '*' : ''} ${zeile(st, st.teller ? `, ${st.teller.more}× Nachschlag` : '')}`);
      }
    }));
    console.log(`  ${m.id}: ${out.join(' / ')}`);
    assert.deepEqual(fehler, [], `${m.id}: nicht jeder Durchlauf endet mit Erfolg`);
  });
}

// ---------- die Mechaniken, an denen die Missionen hängen ----------
const stelle = (st, u, x, y) => Object.assign(u, { x: x + 0.5, y: y + 0.5, path: [], goal: null, intent: null, busy: null, held: null, tile: y * st.w + x });
const posten = (e, x, y, deg) => Object.assign(e, { x: x + 0.5, y: y + 0.5, dir: deg * Math.PI / 180, path: [], goal: null, patrol: [], look: [], wp: 0, waitUntil: 0, home: { x, y, wait: 0, dir: deg * Math.PI / 180 }, state: e.base || 'patrol', suspicion: 0 });
const nur = (st, ...typen) => { for (const e of st.enemies) if (!typen.includes(e.type)) e.state = 'ko'; return st.enemies.filter(e => e.state !== 'ko'); };
const lauf = (st, ms, cmds = []) => { const ev = []; for (let t = 0; t < ms && !st.over; t += T) ev.push(...tick(st, T, t === 0 ? cmds : [])); return ev; };
const bis = (st, ok, ms = 120_000, cmds = []) => { const ev = []; for (let t = 0; t < ms && !st.over && !ok(ev); t += T) ev.push(...tick(st, T, t === 0 ? cmds : [])); return ev; };
const typ = (ev, t) => ev.filter(e => e.type === t);
const obj = (st, ch, k = 0) => st.objs.filter(o => o.ch === ch)[k];

test('Ein Tisch für die Rubberts: gesehen = Nachschlag mit eigenem Spruch, nach je zwei Portionen haben die Rubberts genug, zu viele Teller gibt es nicht; beim Nachbestellen schauen die Rubberts weg; Viktor nimmt einen mit', { skip: !!NUR && NUR !== 'mechanik' }, () => {
  const st = start('m02-tisch', { team: ['micha'] }), u = st.units[0], tisch = obj(st, 't');
  assert.deepEqual([st.objective.type, st.teller.total, M['m02-tisch'].teller.max], ['teller', 4, undefined]);
  nur(st, 'mutter-rubbert', 'vater-rubbert', 'stefan');
  // Fenster: solange nachbestellt wird, kann man direkt vor ihnen stehen
  bis(st, () => st.taktB, 30_000);
  stelle(st, u, 16, 12);
  const e1 = lauf(st, 2000, [{ type: 'interact', unit: 0, obj: tisch.id }]);
  assert.deepEqual([st.caught, u.thing, typ(e1, 'use')[0]?.gives], [0, 'teller', 'teller']);
  // danach sehen sie ihn mit dem Teller: Nachschlag, bis alle drei genug haben
  const ev = bis(st, () => false, 200_000);
  const talks = typ(ev, 'talk');
  assert.deepEqual([talks[0].more, talks[0].tellerTotal, talks[0].strikes], [1, 5, 0]);
  const sprueche = Object.values(M['m02-tisch'].lines).flatMap(l => l.nachschlag || []);
  for (const t of talks) assert.ok(sprueche.includes(t.say), `eigener Nachschlag-Spruch: ${t.say}`);
  assert.ok(talks.length >= 2 && talks.length <= 6 && st.teller.total === 4 + talks.length, `${talks.length} Portionen Nachschlag`);
  assert.equal(st.over, false, 'die Mission wird länger, nicht verloren');
  // Viktor nimmt einen Teller mit, auf beiden Karten
  for (const layout of [0, 1]) {
    const b = start('m02-tisch', { team: ['viktor'], layout }), v = b.units[0], t = obj(b, 't');
    nur(b);
    stelle(b, v, t.x, t.y + 1);
    const use1 = typ(lauf(b, 1000, [{ type: 'interact', unit: 0, obj: t.id }]), 'use')[0];
    assert.deepEqual([use1.gives, use1.text, b.teller.left, v.thing], [null, 'Viktor nimmt einen mit. Für später, sagt er.', 3, null]);
  }
  // Ablagen je Karte: Reling nur am Futterkutter, Sandeimer nur am Küstenbengel
  const zeichen = layout => [...new Set(start('m02-tisch', { team: ['micha'], layout }).objs.map(o => o.ch))].sort().join('');
  assert.deepEqual([zeichen(0), zeichen(1)], ['bmrt', 'bemt']);
});

test('Strandkorb-Krieg: ein Stapel Handtücher reicht für alle Körbe, Mutter Rubbert legt ihres drüber, Vater Rubbert kommt um Punkt sieben', { skip: !!NUR && NUR !== 'mechanik' }, () => {
  const st = start('m02-strandkorb', { team: ['hildegard'] }), u = st.units[0], korb = st.objs.find(o => o.ch === 'k' && o.x === 10);
  const mutter = nur(st, 'mutter-rubbert')[0];
  posten(mutter, 30, 16, 0);
  stelle(st, u, 10, 8);
  assert.equal(tick(st, T, [{ type: 'interact', unit: 0, obj: korb.id }]).find(e => e.type === 'fail')?.reason, 'needs');
  u.thing = 'handtuch';
  lauf(st, 3500, [{ type: 'interact', unit: 0, obj: korb.id }]);
  assert.deepEqual([korb.count, st.objective.done, st.objective.total, u.thing], [1, 1, 4, 'handtuch'], 'der Stapel bleibt in der Hand');
  stelle(st, u, 36, 21); u.thing = null; // weg vom Strand
  posten(mutter, 11, 8, 180);
  const reset = typ(bis(st, ev => typ(ev, 'reset').length, 20_000), 'reset')[0];
  assert.ok(reset, 'Mutter Rubbert legt ihr Handtuch drüber');
  assert.ok(M['m02-strandkorb'].lines['mutter-rubbert'].reset.includes(reset.say));
  assert.deepEqual([korb.count, st.objective.done], [0, 0], 'zählt live');
  // jede Runde von Mutter Rubbert führt an allen vier Körben vorbei
  for (const v of M['m02-strandkorb'].layouts[0].variants) {
    const m = v.enemies.find(e => e.type === 'mutter-rubbert'), koerbe = st.objs.filter(o => o.ch === 'k');
    assert.equal(m.resets, 'k');
    for (const k of koerbe) assert.ok(m.patrol.some(p => Math.hypot(p[0] - k.x, p[1] - k.y) <= 1.6), `${v.id}: Runde führt an Korb ${k.x},${k.y} vorbei`);
  }
  // Punkt sieben: Die Uhr oben zeigt, wie lange es noch geht; kurz vorher kommt Vater Rubbert
  const b = start('m02-strandkorb', { team: ['hildegard'], variant: 1 }), vater = b.enemies.find(e => e.type === 'vater-rubbert');
  assert.deepEqual([vater.state, vater.opt.start, b.timeLimit], ['run', 205_000, 210_000]);
  const end = typ(lauf(b, 215_000), 'end')[0];
  assert.deepEqual([end.result, end.reason, b.time], ['fail', 'time', 210_000]);
  assert.match(end.text, /Punkt sieben\. Vater Rubbert sitzt im Korb/);
  // Mutter Rubbert hat zwei Handtücher dabei, dann ist Schluss
  const c = start('m02-strandkorb', { team: ['hildegard'] }), k0 = c.objs.find(o => o.ch === 'k' && o.x === 10), m2 = nur(c, 'mutter-rubbert')[0];
  stelle(c, c.units[0], 36, 21);
  for (let n = 0; n < 2; n++) { k0.count = 1; k0.done = true; posten(m2, 11, 8, 180); bis(c, ev => typ(ev, 'reset').length, 20_000); }
  assert.equal(m2.opt.resets, null);
});

test('Fischbrötchen-Flucht: die Möwe findet Viktor ohne Sicht und holt sich das Brötchen; hinter geschlossener Kabinentür kommt sie nicht ran; ein geworfenes Brötchen lockt Posten weg', { skip: !!NUR && NUR !== 'mechanik' }, () => {
  const st = start('m02-fischbroetchen', { team: ['viktor'] }), u = st.units[0], tuete = obj(st, 'r');
  const jaegerin = st.enemies.find(e => e.opt.stalks);
  for (const e of st.enemies) if (e !== jaegerin) e.state = 'ko';
  assert.deepEqual([jaegerin.type, jaegerin.state, st.enemies.filter(e => e.opt.stalks).length], ['m02-moewe', 'stalk', 1], 'genau eine Verfolgerin');
  for (const v of M['m02-fischbroetchen'].layouts[0].variants) assert.equal(v.enemies.filter(e => e.stalks).length, 1, `${v.id}: eine Verfolgerin (zwei lassen niemanden mehr los)`);
  stelle(st, u, 4, 10);
  lauf(st, 2000, [{ type: 'interact', unit: 0, obj: tuete.id }]);
  assert.equal(u.thing, 'broetchen');
  stelle(st, u, 21, 9); // in der Umkleidekabine, hinter Wänden
  const talk = typ(bis(st, ev => typ(ev, 'talk').length, 60_000), 'talk')[0];
  assert.deepEqual([talk.took, u.thing, st.objective.done], ['broetchen', null, 0], 'abgenommen, liegt wieder bei den Rubberts');
  assert.match(talk.say, /schnapp/);
  // Türen zu: sie kommt nicht mehr hinein
  const b = start('m02-fischbroetchen', { team: ['viktor'] }), v = b.units[0], j2 = b.enemies.find(e => e.opt.stalks);
  for (const e of b.enemies) if (e !== j2) e.state = 'ko';
  const tueren = b.doors.filter(d => d.y === 10 && (d.x === 18 || d.x === 24));
  assert.equal(tueren.length, 2);
  stelle(b, v, 19, 10);
  lauf(b, 300, [{ type: 'door', unit: 0, door: tueren[0].id }]);
  stelle(b, v, 23, 10);
  lauf(b, 300, [{ type: 'door', unit: 0, door: tueren[1].id }]);
  assert.deepEqual(tueren.map(d => d.closed), [true, true]);
  lauf(b, 45_000);
  assert.equal(b.caught, 0, 'beide Türen zu: die Möwe wartet draußen');
  // Köder: Möwen auf Posten gehen dem geworfenen Brötchen nach
  const c = start('m02-fischbroetchen', { team: ['viktor'] }), w = c.units[0];
  const postenMoewe = c.enemies.find(e => e.type === 'm02-moewe' && !e.opt.stalks);
  for (const e of c.enemies) if (e !== postenMoewe) e.state = 'ko';
  posten(postenMoewe, 30, 12, 180); stelle(c, w, 36, 12); w.thing = 'broetchen';
  const wurf = lauf(c, 3000, [{ type: 'throw', unit: 0, to: { x: 33.5, y: 8.5 } }]);
  assert.equal(typ(wurf, 'throw')[0]?.text, 'Platsch. Krah!');
  assert.deepEqual([w.thing, postenMoewe.state], [null, 'distracted']);
  assert.equal(M['m02-fischbroetchen'].solo, 'viktor');
});

test('Kurkonzert: die Rubberts klatschen falsch (aufmerksam genau dann, wenn alle anderen zur Bühne schauen); Christian öffnet die Kurverwaltung auch ohne Schlüssel; der Kurdirektor nimmt die Kasse wieder mit', { skip: !!NUR && NUR !== 'mechanik' }, () => {
  for (const variant of [0, 1]) {
    const st = start('m02-kurkonzert', { team: ['christian', 'micha'], variant }), tk = st.mission.takt;
    const gast = st.enemies.find(e => e.type === 'm02-kurgast' && e.opt.takt === true), rub = st.enemies.filter(e => ['mutter-rubbert', 'vater-rubbert'].includes(e.type));
    assert.equal(rub.length, 2);
    let gleich = 0;
    for (let t = 0; t < 2 * (tk.a + tk.b); t += T) { tick(st, T); for (const r of rub) if (r.away === gast.away) gleich++; }
    assert.equal(gleich, 0, `Variante ${variant}: die Rubberts schauen immer genau andersherum als das Publikum`);
    for (const r of rub) assert.ok(r.y < gast.y, 'erste Reihe');
  }
  const st = start('m02-kurkonzert', { team: ['christian', 'micha'] }), u = st.units[0], tuer = st.doors.find(d => d.locked), kasse = obj(st, 'c');
  assert.deepEqual(st.units.map(x => x.id), ['christian', 'micha']);
  const direktor = nur(st, 'm02-kurdirektor')[0];
  posten(direktor, 30, 5, 180);
  stelle(st, u, 32, 14);
  lauf(st, 2500, [{ type: 'ability', unit: 0, ability: 'plus70', target: { door: tuer.id } }]);
  assert.equal(tuer.locked, false, 'Plus 70 Prozent');
  stelle(st, u, 40, 11);
  lauf(st, 5500, [{ type: 'interact', unit: 0, obj: kasse.id }]);
  assert.deepEqual([u.thing, kasse.count], ['kasse', 1]);
  posten(direktor, 37, 11, 0);
  const talk = typ(bis(st, ev => typ(ev, 'talk').length, 10_000), 'talk')[0];
  assert.deepEqual([talk.took, u.thing, kasse.count], ['kasse', null, 0]);
  assert.match(talk.say, /Kurverwaltung/);
  // der Schlüssel aus der Garderobe lässt sich nach dem Abnehmen wieder holen (sonst wäre die Tür für Micha allein für immer zu)
  assert.equal(M['m02-kurkonzert'].legend.j.n, 1);
});

test('Das Abschiedsessen: vier Rüther, zwei Tische aus einem Topf, Hildegard gibt Nachschlag wie die Rubberts', { skip: !!NUR && NUR !== 'mechanik' }, () => {
  const st = start('m02-abschied', { team: ['christian', 'micha', 'viktor', 'ramona'] });
  assert.equal(st.units.length, 4);
  assert.deepEqual([st.teller.total, st.objs.filter(o => o.ch === 't').length, M['m02-abschied'].teller.max, M['m02-abschied'].teller.mitnehmen.viktor], [8, 2, undefined, 2]);
  for (const v of M['m02-abschied'].layouts[0].variants) assert.deepEqual(['hildegard', 'm02-kellner', 'mutter-rubbert', 'stefan', 'vater-rubbert'].map(t => v.enemies.filter(e => e.type === t).length), [1, 2, 1, 1, 1], `${v.id}: alle Rubberts, beide Kellner und Hildegard`);
  const hilde = nur(st, 'hildegard')[0], u = st.units[0], [links, rechts] = st.objs.filter(o => o.ch === 't').sort((p, q) => p.x - q.x);
  posten(hilde, 30, 5, 270);
  stelle(st, u, links.x, links.y + 1);
  lauf(st, 800, [{ type: 'interact', unit: 0, obj: links.id }]);
  stelle(st, st.units[1], rechts.x, rechts.y + 1);
  lauf(st, 800, [{ type: 'interact', unit: 1, obj: rechts.id }]);
  assert.deepEqual([u.thing, st.units[1].thing, st.teller.left], ['teller', 'teller', 8], 'in der Hand ist noch nicht weg');
  stelle(st, u, 30, 9); posten(hilde, 30, 5, 90);
  const talk = typ(bis(st, ev => typ(ev, 'talk').length, 10_000), 'talk')[0];
  assert.deepEqual([talk.more, st.teller.total], [1, 9]);
  assert.match(talk.say, /Junge, iss auf|Noch einen Teller für den Jungen/);
  assert.match(M['m02-abschied'].texts.success, /Satt geworden \(gelogen\)/);
});
