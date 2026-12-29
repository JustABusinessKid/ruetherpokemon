// Alaaf, Agent A: je Mission, Karte und Variante ein Durchlauf mit der echten Engine bis zum Erfolg, dazu die Mechaniken, an
// denen die Missionen hängen (Abnehmen, Zeitablauf, Löschen). Die Missionen der Ostsee-Kur: m05-zingst-a-durchlauf.test.mjs.
// Der Bot schleicht nicht: Er arbeitet das Ziel stur ab und lässt sich festquatschen, bestehlen und rauswerfen. Das beweist, dass jede
// Mission lösbar bleibt, egal wie oft man erwischt wird, und liefert eine Obergrenze für die Spieldauer.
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
};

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
