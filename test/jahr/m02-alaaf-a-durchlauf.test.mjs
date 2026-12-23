// Alaaf & Ahoi, Agent A: je Mission, Karte und Variante ein Durchlauf mit der echten Engine bis zum Erfolg, dazu die Mechaniken, an
// denen die Missionen hängen (Abnehmen, Zeitablauf, Zurücksetzen, Verfolger, Löschen, Nachschlag, Wettlauf).
// Der Bot schleicht nicht: Er arbeitet das Ziel stur ab und lässt sich festquatschen, bestehlen und rauswerfen. Das beweist, dass jede
// Mission lösbar bleibt, egal wie oft man erwischt wird, und liefert eine Obergrenze für die Spieldauer. Nur wo Erwischtwerden die
// Mission kippen kann (Teller: Nachschlag bis max), nutzt er das Zeitfenster der Mission wie ein Spieler.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { monat } from '../../js/jahr/index.js';
import { createQuest, tick, questSummary } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';

const a = monat('m02-alaaf').a, M = Object.fromEntries(a.missions.map(m => [m.id, m]));
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const DEBUG = process.env.M02_DEBUG || '', NUR = process.env.M02_NUR || '', SEEDS = (process.env.M02_SEEDS || '7,1,2').split(',').map(Number); // Fehlersuche: M02_NUR=m02-koelsch (oder mechanik) M02_DEBUG=1 M02_SEEDS=3,4,5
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
  // drei Kränze, jeder von seiner Zapfstelle, zum Bollerwagen
  'm02-koelsch': { team: ['christian'], spiel: (st, u) => (u.thing ? zurPlattform(st) : use(objs(st, 'abc').find(o => !o.count))) },
  // Kartons durchsuchen, jeden Treffer einzeln zum Kombi
  'm02-kamelle': { team: ['micha'], spiel: (st, u) => (u.thing ? zurPlattform(st) : use(objs(st, 'k').find(o => !o.open || (o.content === 'hit' && !o.count)))) },
  // Schlüssel suchen, Wagentür aufschließen, drei Säcke und die Zugmaschine
  'm02-zoch': { team: v => (v ? ['viktor'] : ['hildegard']), spiel: (st, u) => {
    const tuer = st.doors.find(d => d.locked);
    if (tuer) return u.thing === 'schluessel' ? { type: 'door', door: tuer.id } : use(objs(st, 's').find(o => !o.open || (o.content === 'hit' && !o.count)));
    return use(objs(st, 'klmt').find(o => !o.count));
  } },
  // erst die Kirchenglocke (lockt die Brandwache weg, alle 45 s wieder), dann den nächsten Nubbel anzünden; was gelöscht wird, wieder anstecken
  'm02-nubbel': { team: ['micha'], spiel: (st, u) => {
    const g = objs(st, 'g')[0];
    if (g.cdUntil <= st.time && !g.bangAt && st.time - (st.botGlocke ?? -1e9) > 45_000) { if (dist(u, g) < 2) st.botGlocke = st.time; return use(g); }
    return use([...st.objs].filter(o => o.kind === 'tree' && !o.done).sort((p, q) => dist(u, p) - dist(u, q))[0]);
  } },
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

test('Kölsch-Nachschub: Hildegard nimmt den Kranz ab („Junge, du hast genug!“), er steht wieder an der Zapfstelle; Köbes sehen nur, wer einen Kranz trägt; der Kranz klirrt beim Rennen', { skip: !!NUR && NUR !== 'mechanik' }, () => {
  const st = start('m02-koelsch', { team: ['christian'] }), u = st.units[0], theke = obj(st, 'a');
  const [hilde] = nur(st, 'hildegard');
  posten(hilde, 22, 4, 0); // schaut weg
  stelle(st, u, 19, 3);
  bis(st, () => u.thing === 'kranz', 10_000, [{ type: 'interact', unit: 0, obj: theke.id }]);
  assert.deepEqual([u.thing, theke.count], ['kranz', 1]);
  assert.equal(tick(st, T, [{ type: 'interact', unit: 0, obj: obj(st, 'b').id }]).find(e => e.type === 'fail')?.reason, 'hands', 'ein Kranz je Gang');
  posten(hilde, 22, 3, 180);
  const talk = typ(bis(st, ev => typ(ev, 'talk').length, 10_000), 'talk')[0];
  assert.deepEqual([talk.took, u.thing, theke.count, theke.done], ['kranz', null, 0, false], 'abgenommen, die Theke gibt wieder einen her');
  assert.match(talk.say, /Junge, du hast genug|Elf Kölsch/);
  // Köbes mit Kranz-Blick: leere Hände interessieren ihn nicht
  const b = start('m02-koelsch', { team: ['christian'] }), v = b.units[0], koebes = nur(b, 'm02-koebes')[0];
  for (const e of b.enemies) if (e !== koebes) e.state = 'ko';
  posten(koebes, 22, 22, 180); stelle(b, v, 18, 22);
  lauf(b, 6000);
  assert.equal(b.caught, 0, 'ohne Kranz nur ein Gast');
  v.thing = 'kranz';
  const t2 = typ(bis(b, ev => typ(ev, 'talk').length, 10_000), 'talk')[0];
  assert.equal(t2.took, 'kranz');
  assert.match(t2.say, /Kranz|Kränze/);
  // Klirren: wer mit Kranz länger als 1,8 s am Stück läuft, macht Lärm
  const c = start('m02-koelsch', { team: ['christian'] }), w = c.units[0];
  nur(c); stelle(c, w, 6, 22); w.thing = 'kranz';
  assert.equal(typ(lauf(c, 6000, [{ type: 'move', unit: 0, to: { x: 30.5, y: 22.5 } }]), 'noise').some(e => e.kind === 'clink'), true);
  assert.equal(M['m02-koelsch'].solo, 'christian');
});

test('Kamelle-Lager: vier Treffer und zwei Fallen in neun Kartons; um Punkt sechs schließt Ramona ab', { skip: !!NUR && NUR !== 'mechanik' }, () => {
  for (const seed of [1, 2, 3]) {
    const st = start('m02-kamelle', { team: ['micha'], seed }), n = k => st.objs.filter(o => o.ch === 'k' && o.content === k).length;
    assert.deepEqual([n('hit'), n('trap'), n('empty')], [4, 2, 3]);
  }
  const st = start('m02-kamelle', { team: ['micha'] });
  nur(st);
  const end = typ(lauf(st, 301_000), 'end')[0];
  assert.deepEqual([end.result, end.reason, st.time], ['fail', 'time', 300_000]);
  assert.match(end.text, /Achtzehn Uhr\. Ramona dreht den Schlüssel um/);
  assert.equal(M['m02-kamelle'].theme, 'pcsale', 'spielt im PC Sale');
});

test('Zoch kapern: Wagentür nur mit Schlüssel; die Menge sieht nichts, solange Kamelle fliegen; Viktors Giftgas räumt eine Schneise; niemand wird zurückgeworfen, der Prinz gibt nach zweimal auf', { skip: !!NUR && NUR !== 'mechanik' }, () => {
  const st = start('m02-zoch', { team: ['hildegard'] }), u = st.units[0], tuer = st.doors.find(d => d.locked);
  nur(st);
  stelle(st, u, 28, 13);
  assert.equal(tick(st, T, [{ type: 'door', unit: 0, door: tuer.id }]).find(e => e.type === 'fail')?.reason, 'locked');
  u.thing = 'schluessel';
  assert.ok(typ(lauf(st, 500, [{ type: 'door', unit: 0, door: tuer.id }]), 'doorToggle')[0]?.unlocked);
  assert.deepEqual([tuer.locked, u.thing], [false, null]);
  // auf dem Wagen stehen Prinz Moshe, Bauer Christian und Jungfrau Viktor; mit Viktor im Team gibt es die Variante ohne Jungfrau
  const [mit, ohne] = M['m02-zoch'].layouts[0].variants.map(v => v.enemies.filter(e => ['moshe', 'christian', 'viktor'].includes(e.type)).map(e => e.type));
  assert.deepEqual([mit, ohne], [['moshe', 'christian', 'viktor'], ['moshe', 'christian']]);
  const W = M['m02-zoch'].layouts[0].wagen;
  for (const v of M['m02-zoch'].layouts[0].variants) for (const e of v.enemies.filter(x => ['moshe', 'christian', 'viktor'].includes(x.type))) assert.ok(e.at[0] > W[0] && e.at[0] < W[2] && e.at[1] > W[1] && e.at[1] < W[3], `${e.type} steht auf dem Wagen`);
  // Menge: in der Ruhephase quatscht ein Jeck jeden fest, der vor ihm durchs Gitter will; fliegen Kamelle, schaut er weg
  const b = start('m02-zoch', { team: ['hildegard'] }), v = b.units[0];
  nur(b, 'm02-jeck');
  bis(b, () => b.taktB, 30_000);
  stelle(b, v, 30, 20);
  lauf(b, 4000);
  assert.equal(b.caught, 0, 'Kamelle fliegen: niemand schaut');
  bis(b, () => !b.taktB, 30_000);
  assert.ok(typ(bis(b, ev => typ(ev, 'talk').length, 8000), 'talk').length, 'ohne Kamelle sieht die Menge jeden');
  // Giftgas: die Jecken in der Wolke husten und sehen nichts
  const c = start('m02-zoch', { team: ['viktor'], variant: 1 }), w = c.units[0];
  nur(c, 'm02-jeck');
  stelle(c, w, 30, 24);
  const ev = lauf(c, 3000, [{ type: 'ability', unit: 0, ability: 'gas', target: { x: 30.5, y: 22.5 } }]);
  assert.ok(typ(ev, 'ability').some(e => e.ability === 'gas'));
  const hustet = c.enemies.filter(e => e.state === 'stunned' && e.reason === 'gas').map(e => `${Math.floor(e.x)},${Math.floor(e.y)}`);
  assert.deepEqual(hustet, ['30,22'], 'der Jeck in der Lücke hustet');
  const vorher = c.caught;
  lauf(c, 2500, [{ type: 'move', unit: 0, to: { x: 30.5, y: 20.5 } }]);
  assert.deepEqual([c.caught, Math.floor(w.y)], [vorher, 20], 'durch die Schneise auf den Zugweg');
  // Der Prinz quatscht zweimal fest, dann hat er genug; niemand wird zurückgeworfen
  const d = start('m02-zoch', { team: ['hildegard'] }), x = d.units[0], moshe = nur(d, 'moshe')[0];
  posten(moshe, 26, 17, 0); stelle(d, x, 30, 17);
  const raus = bis(d, () => moshe.opt.blind, 120_000);
  assert.deepEqual([typ(raus, 'talk').length, typ(raus, 'thrown').length, d.thrown], [2, 0, 0]);
  assert.match(typ(raus, 'regie')[0].msg, /Kamelle-Code ist ausverkauft/);
  lauf(d, 20_000);
  assert.equal(d.caught, 2, 'danach geht er seiner Wege');
});

test('Nubbelverbrennung: die Nubbel auf dem Platz stecken sich an, Dosenbier beschleunigt, die Brandwache löscht wieder; gemalt wird der Nubbel statt eines Baums', { skip: !!NUR && NUR !== 'mechanik' }, () => {
  const st = start('m02-nubbel', { team: ['christian'] }), u = st.units[0], baeume = st.objs.filter(o => o.kind === 'tree');
  assert.equal(baeume.length, 5);
  nur(st);
  const platz = baeume.find(o => o.x === 21 && o.y === 13);
  stelle(st, u, 20, 13);
  let ev = lauf(st, 13_500, [{ type: 'interact', unit: 0, obj: platz.id }]);
  assert.equal(typ(ev, 'ignite').length, 1);
  assert.equal(typ(ev, 'fireSpread').length, 2, 'nach 9 s brennen die zwei Nachbarn');
  assert.deepEqual([st.objective.done, st.objective.total], [3, 5]);
  // Dosenbier neben dem ersten brennenden Nubbel: 9 s × 0,4
  const b = start('m02-nubbel', { team: ['christian'] }), v = b.units[0];
  nur(b); stelle(b, v, 20, 13);
  lauf(b, 3200, [{ type: 'interact', unit: 0, obj: b.objs.find(o => o.kind === 'tree' && o.x === 21 && o.y === 13).id }]);
  ev = lauf(b, 5000, [{ type: 'ability', unit: 0, ability: 'beer', target: { x: 20.5, y: 14.5 } }]);
  assert.ok(typ(ev, 'fireBoost').length && typ(ev, 'fireSpread').length, 'mit Dosenbier springt das Feuer nach unter 4 s über');
  // Brandwache: bemerkt das Feuer, läuft hin, löscht; das Ziel zählt live
  const c = start('m02-nubbel', { team: ['micha'] }), w = c.units[0], kneipe = c.objs.find(o => o.kind === 'tree' && o.x === 12);
  const wache = nur(c, 'm02-feuerwehr')[0];
  for (const e of c.enemies) if (e !== wache) e.state = 'ko';
  posten(wache, 18, 8, 0); stelle(c, w, 12, 8);
  lauf(c, 3200, [{ type: 'interact', unit: 0, obj: kneipe.id }]);
  assert.equal(c.objective.done, 1);
  stelle(c, w, 2, 25);
  ev = bis(c, e2 => typ(e2, 'doused').length, 40_000);
  assert.ok(typ(ev, 'fireSpotted').length && typ(ev, 'doused').length);
  assert.match(typ(ev, 'fireSpotted')[0].say, /FEUER|Nubbel brennt zu früh/);
  assert.deepEqual([kneipe.done, c.objective.done], [false, 0]);
  // Notausgang js/quest/view.js: das Bild der brennenden Ziele kommt aus mission.fire.art und wird vorgeladen
  const view = readFileSync(new URL('../../js/quest/view.js', import.meta.url), 'utf8');
  assert.match(view, /const treeArt = `art\/\$\{st\.mission\.fire\?\.art \|\| 'q-tree'\}\.png`;/);
  assert.match(view, /M\.padArt, M\.fire\?\.art/);
  assert.equal(M['m02-nubbel'].fire.art, 'jahr/m02-alaaf/a/q-nubbel');
  assert.ok(existsSync(new URL('../../art/jahr/m02-alaaf/a/q-nubbel.png', import.meta.url)));
});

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

test('Bützchen: Hildegards neue Fähigkeit lässt eine Wache 6 s verdattert stehen (Stufe 2: 9 s), niemand sonst kann sie führen', { skip: !!NUR && NUR !== 'mechanik' }, () => {
  const mit = (id, level) => ({ ...F(id), loadout: [...F(id).loadout || [], { id: 'm02-buetzchen', level }] });
  for (const [level, ms] of [[1, 6000], [2, 9000]]) {
    const m = M['m02-zoch'], l = m.layouts[0];
    const st = createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[0].id, mirror: false, seed: 7 }, team: [{ ...F('hildegard'), loadout: [{ id: 'family', level: 1 }, { id: 'junge', level: 1 }, { id: 'm02-buetzchen', level }] }], rng: rngOf(7) });
    const u = st.units[0], ordner = nur(st, 'm02-ordner')[0];
    for (const e of st.enemies) if (e !== ordner) e.state = 'ko';
    assert.deepEqual(u.abilities.map(x => x.id), ['family', 'junge', 'm02-buetzchen']);
    posten(ordner, 12, 29, 0); stelle(st, u, 9, 29);
    const ab = typ(lauf(st, 1000, [{ type: 'ability', unit: 0, ability: 'm02-buetzchen', target: { enemy: ordner.i } }]), 'ability')[0];
    assert.deepEqual([ab.name, ab.say, ab.as, ab.ms, ordner.state], ['Bützchen', 'Bützchen!', 'argue', ms, 'stunned']);
    lauf(st, ms - 1500);
    assert.equal(st.caught, 0, 'solange er verdattert ist, kommt Hildegard vorbei');
  }
  const st = createQuest({ mission: M['m02-zoch'], team: [mit('micha', 1)], rng: rngOf(1) });
  assert.equal(st.units[0].abilities.some(x => x.id === 'm02-buetzchen'), false);
});
