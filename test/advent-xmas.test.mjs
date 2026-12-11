import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuest, tick, tileAt, visibleCone } from '../js/quest/engine.js';
import xmas from '../js/quest/advent/xmas.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';
import { seededRng } from '../js/quests.js';

// v18 §4.1/§4.2: die zwei großen Weihnachtsmissionen, mit der echten Engine durchgespielt. Die Spieler sind kleine Skripte:
// „tragen“ (Heiligabend: Wegpunkt für Wegpunkt, nur wenn gerade keiner hinschaut) und „treiben“ (Stille Nacht: drei Seifen
// auslegen, dann zu zweit hinterher). Sie spielen grob, nicht geschickt: Was sie schaffen, schafft ein Mensch mit Pause-Taste auch.
const BY = Object.fromEntries(xmas.map(m => [m.id, m])), H = BY.heiligabend, S = BY.stillenacht;
const SEEDS = [8020, 15939, 23858];
const start = (m, layoutId, variantId, mirror, seed, team = ['christian', 'micha']) =>
  createQuest({ mission: m, setup: { layoutId, variantId, mirror, seed }, team: team.map(id => makeFighter(RUETHER_BY_ID[id])), rng: seededRng(seed * 31 + 5) });
const each = (m, f) => { for (const l of m.layouts) for (const v of l.variants) for (const mirror of [false, true]) f(l, v, mirror, `${m.id}/${l.id}/${v.id}${mirror ? '/gespiegelt' : ''}`); };
const fl = e => [Math.floor(e.x), Math.floor(e.y)];
const place = (o, x, y) => Object.assign(o, { x: x + 0.5, y: y + 0.5, path: [], goal: null, intent: null, busy: null, tile: undefined });

test('Weihnachtsmissionen: zwei Missionen, je zwei Karten, die verlangten Varianten und Bausteine', () => {
  assert.deepEqual(xmas.map(m => m.id), ['heiligabend', 'stillenacht']);
  for (const m of xmas) {
    assert.equal(m.theme, 'haus');
    assert.equal(m.layouts.length, 2);
    assert.ok(m.layouts.every(l => l.variants.length >= 2) && m.layouts.reduce((n, l) => n + l.variants.length, 0) >= 5, `${m.id}: mindestens fünf Varianten, je Karte zwei`);
    assert.equal(m.mirror, undefined, 'große Missionen werden gespiegelt gewürfelt');
    const ids = m.layouts.flatMap(l => l.variants.map(v => v.id));
    assert.equal(new Set(ids).size, ids.length, `${m.id}: Varianten-ids eindeutig`);
    const names = new Set(m.layouts.flatMap(l => l.variants.map(v => v.name)));
    for (const n of m === H ? ['Ruhe vor dem Sturm', 'Verwandtschaft ist da', 'Stromausfall'] : ['Besetzt', 'Eingeschlossen', 'Verstärkung']) assert.ok(names.has(n), `${m.id}: Variante „${n}“`);
    for (const l of m.layouts) { assert.ok(l.map[0].length >= 28 && l.map.length >= 18, `${m.id}/${l.id}: große Karte`); for (const v of l.variants) assert.ok(v.name && v.desc); }
  }
  assert.deepEqual(H.layouts.map(l => l.name), ['Vorderhaus', 'Gartenseite']);
  assert.deepEqual(S.layouts.map(l => l.name), ['Obergeschoss', 'Garten und Gartenhaus']);
  // Dinonuggets nur an Heiligabend, dort im Erfolgstext
  assert.match(H.texts.success, /Dinonuggets/);
  assert.match(H.texts.burnt, /Dinonuggets/);
  assert.doesNotMatch(JSON.stringify(S), /nugget/i);
  // Stille Nacht: Seife, Türen, Giftgas, Zeitgrenze, alle Ausgänge mit eigenem Text
  assert.equal(S.soap, 3);
  assert.ok(S.closable && S.flee.gas && S.timeMs > 0 && S.texts.time && S.texts.half);
  for (const l of S.layouts) for (const v of l.variants) assert.equal(v.enemies.filter(e => e.type === 'viktor' && e.flee).length, 1);
  for (const v of S.layouts.flatMap(l => l.variants).filter(v => v.name === 'Verstärkung')) assert.ok(v.enemies.some(e => e.type === 'bernd' && e.hunts), 'Stefan ist der Typ bernd');
  // Stromausfall: alle sehen halb so weit
  for (const v of H.layouts.flatMap(l => l.variants).filter(v => v.name === 'Stromausfall')) assert.equal(v.over.dark, true);
  for (const v of H.layouts.flatMap(l => l.variants)) assert.equal(v.enemies.filter(e => e.type === 'hildegard' && e.confiscate && e.patrol.length >= 3).length, 1, 'Hildegard pendelt und nimmt Geschenke ab');
});

// ---------- Heiligabend ----------
const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].y > y) !== (p[j].y > y) && x < (p[j].x - p[i].x) * (y - p[i].y) / (p[j].y - p[i].y) + p[i].x) c = !c; return c; };
// Schaut gerade jemand auf diese Kachel? Wer nur abnimmt (confiscate ohne always), zählt nur für Träger; Hildegard spannt jeden ein
const seen = (st, x, y, carrying) => st.enemies.some((e, i) => (carrying || !e.opt.confiscate || e.opt.always) && (Math.hypot(e.x - x - 0.5, e.y - y - 0.5) < 1.2 || inPoly(visibleCone(st, i), x + 0.5, y + 0.5)));

// Wege vom Auto zum Baum (Karten-Koordinaten, ungespiegelt)
const ROUTES = {
  aussen: [[11, 15], [20, 14], [33, 13], [33, 5], [31, 3], [29, 1], [27, 1]], // ums Haus zur Terrassentür, hinter dem Baum ablegen
  kueche: [[11, 15], [2, 14], [2, 12], [3, 8], [3, 5], [7, 3], [9, 3], [18, 3], [21, 1], [27, 1]], // Seitentür, Küche, Esszimmer
  flur: [[11, 15], [9, 14], [9, 12], [13, 10], [16, 10], [18, 9], [20, 9], [22, 7], [27, 3]], // Haustür, Flur, Garderobe
  terrasse: [[4, 21], [5, 20], [8, 19], [10, 12], [13, 9], [15, 8], [15, 6], [14, 3]], // aus der Garage quer durch den Garten
};
// Jede Einheit: Geschenk holen, Wegpunkt für Wegpunkt vor, solange der nächste frei ist (gesehen: einen zurück), ablegen, zurück.
// guard = Index einer Einheit, die nur den Ofen bedient, sobald weniger als 130 s übrig sind.
function carry(st, route, { guard = -1, maxMs = 480_000 } = {}) {
  const X = x => (st.mirror ? st.w - 1 - x : x), walk = (x, y) => '.~DP'.includes(st.tiles[y * st.w + x]);
  const car = st.objs.find(o => o.ch === 'a'), tree = st.objs.find(o => o.ch === 'b'), ov = st.objs.find(o => o.ch === 'o');
  const R = [route[0]].map(([x, y]) => [X(x), y]);
  for (let k = 1; k < route.length; k++) { // verdichten: höchstens 2 Kacheln je Stück
    const [ax, ay] = [X(route[k - 1][0]), route[k - 1][1]], [bx, by] = [X(route[k][0]), route[k][1]], n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) / 2);
    for (let j = 1; j <= n; j++) { const p = [Math.round(ax + (bx - ax) * j / n), Math.round(ay + (by - ay) * j / n)]; if (j === n || walk(p[0], p[1])) R.push(p); }
  }
  const state = st.units.map(() => ({ k: 0, fwd: true, had: false })), stats = { lost: 0, talks: 0, oven: 0 };
  while (!st.over && st.time < maxMs) {
    const cmds = [];
    if (st.time % 200 === 0) st.units.forEach((u, i) => {
      if (u.held || u.busy) return;
      if (i === guard) { if (ov.cdUntil <= st.time && st.oven.until - st.time < 130_000) cmds.push({ type: 'interact', unit: i, obj: ov.id }); return; }
      const s = state[i], [ux, uy] = fl(u), at = k => ux === R[k][0] && uy === R[k][1] && !u.path.length;
      const go = k => cmds.push({ type: 'move', unit: i, to: { x: R[k][0] + 0.5, y: R[k][1] + 0.5 } });
      const free = k => !seen(st, R[k][0], R[k][1], !!u.thing) && (k === 0 || !seen(st, Math.round((R[k][0] + R[k - 1][0]) / 2), Math.round((R[k][1] + R[k - 1][1]) / 2), !!u.thing));
      if (!u.thing && s.k === 0) { s.fwd = true; s.had = false; return cmds.push({ type: 'interact', unit: i, obj: car.id }); }
      if (u.thing) s.fwd = true; else if (s.had && s.fwd) { stats.lost++; s.fwd = false; } // abgenommen: zurück zum Auto
      s.had = !!u.thing;
      if (!at(s.k)) { if (!u.path.length) go(s.k); return; }
      if (!s.fwd) { if (free(s.k - 1)) go(--s.k); return; }
      if (s.k === R.length - 1) { if (u.thing) cmds.push({ type: 'interact', unit: i, obj: tree.id }); else s.fwd = false; return; }
      if (s.k > 0 && seen(st, ux, uy, true) && !seen(st, R[s.k - 1][0], R[s.k - 1][1], true)) return go(--s.k);
      if (free(s.k + 1)) go(++s.k);
    });
    for (const e of tick(st, 50, cmds)) {
      if (e.type === 'talk') stats.talks++;
      if (e.type === 'use' && e.oven) stats.oven++;
      if (e.type === 'use' && e.ch === 'b') state[e.unit].fwd = false;
    }
  }
  return stats;
}

const H_PLAN = { // Variante → Weg, guard = eine dritte Einheit am Ofen
  ruhe: ['aussen', false], verwandtschaft: ['kueche', true], stromausfall: ['flur', true],
  'ruhe-garten': ['terrasse', false], 'verwandtschaft-garten': ['terrasse', true], 'stromausfall-garten': ['terrasse', true],
};
each(H, (l, v, mirror, tag) => test(`Heiligabend ${tag}: drei Geschenke unter den Baum, bevor die Nuggets verbrennen`, () => {
  const [route, guard] = H_PLAN[v.id];
  for (const seed of SEEDS.slice(0, 2)) {
    const st = start(H, l.id, v.id, mirror, seed, guard ? ['christian', 'micha', 'ramona'] : ['christian', 'micha']);
    assert.equal(st.dark, v.name === 'Stromausfall');
    const r = carry(st, ROUTES[route], { guard: guard ? 2 : -1 });
    assert.equal(st.result, 'success', `${tag} Seed ${seed}: ${st.reason} nach ${st.time / 1000} s, ${st.objective.done} Geschenke`);
    assert.equal(st.reason, 'goal');
    assert.equal(st.objective.done, 3);
    // „Ruhe vor dem Sturm“ geht zu zweit ohne den Ofen innerhalb der ersten Uhr; die anderen brauchen höchstens zweimal Runterdrehen
    if (!guard) { assert.equal(r.oven, 0); assert.ok(st.time < H.oven.ms); } else assert.ok(st.time < H.oven.ms + 2 * H.oven.add, `${tag}: ${st.time / 1000} s`);
  }
}));

test('Heiligabend: der Start am Auto liegt in keinem Sichtkegel (alle Varianten, 60 s Runde)', () => each(H, (l, v, mirror, tag) => {
  const st = start(H, l.id, v.id, mirror, SEEDS[0]);
  for (const u of st.units) place(u, -5, -5); // keiner da: die Wachen laufen nur ihre Runde
  for (let t = 0; t < 60_000; t += 50) {
    tick(st, 50);
    if (t % 250 === 0) for (const p of st.pads) assert.ok(!seen(st, p.x, p.y, true), `${tag}: Plattform ${p.x},${p.y} wird nach ${t / 1000} s gesehen`);
  }
}));

test('Heiligabend: Hildegard nimmt das Geschenk ab und lässt tischdecken; auch mit leeren Händen wird man eingespannt (Ofen-Risiko)', () => {
  for (const l of H.layouts) {
    const st = start(H, l.id, l.variants[0].id, false, SEEDS[0]), [a, b] = st.units, h = st.enemies.find(e => e.type === 'hildegard');
    const car = st.objs.find(o => o.ch === 'a'), [hx, hy] = fl(h);
    Object.assign(h, { patrol: [], home: { x: hx, y: hy, wait: 0, dir: 0 }, look: [], dir: 0, path: [], goal: null }); // steht und schaut nach Osten
    for (const e of st.enemies) if (e !== h) e.state = 'ko';
    place(a, hx + 2, hy); place(b, 0, 0);
    let ev = [];
    assert.equal(h.opt.always, true);
    for (let t = 0; t < 5000 && !a.held; t += 50) ev.push(...tick(st, 50));
    const help = ev.find(e => e.type === 'talk');
    assert.ok(help && a.held, 'ohne Geschenk: Tischdecken');
    assert.equal(help.took, null);
    assert.equal(help.ms, 6000);
    assert.match(help.say, /Tisch|Servietten/);
    Object.assign(a, { held: null, immuneUntil: 0 }); Object.assign(h, { state: 'patrol', calmUntil: 0, until: 0 });
    a.thing = 'geschenk'; a.thingFrom = car.id;
    ev = [];
    for (let t = 0; t < 4000 && !a.held; t += 50) ev.push(...tick(st, 50));
    const talk = ev.find(e => e.type === 'talk');
    assert.ok(talk, 'mit Geschenk gesehen');
    assert.equal(talk.took, 'geschenk');
    assert.equal(talk.ms, 6000, 'sechs Sekunden Tischdecken');
    assert.equal(a.thing, null);
    assert.ok(a.held && a.held.until - st.time > 5000);
    assert.equal(st.objective.done, 0);
    // das Geschenk liegt wieder im Auto: gleich das nächste holen geht
    for (let t = 0; t < 7000; t += 50) tick(st, 50);
    assert.equal(a.held, null);
  }
});

test('Heiligabend: Ofen runterdrehen bringt Zeit (nie mehr als eine volle Uhr, mit Sperre), verbrannt = gescheitert', () => {
  const st = start(H, 'vorderhaus', 'ruhe', false, SEEDS[0]), [a] = st.units, ov = st.objs.find(o => o.ch === 'o');
  for (const e of st.enemies) e.state = 'ko';
  assert.equal(st.oven.until, H.oven.ms);
  for (let t = 0; t < 60_000; t += 50) tick(st, 50);
  place(a, ov.x, ov.y + 1);
  const ev = [];
  for (let t = 0; t < 4000; t += 50) ev.push(...tick(st, 50, t ? [] : [{ type: 'interact', unit: 0, obj: ov.id }]));
  assert.equal(ev.find(e => e.type === 'use').oven, H.oven.ms + H.oven.add);
  assert.equal(st.oven.until, H.oven.ms + H.oven.add);
  assert.equal(tick(st, 0, [{ type: 'interact', unit: 0, obj: ov.id }]).find(e => e.type === 'fail').reason, 'wait', 'Sperre nach dem Runterdrehen');
  // gleich am Anfang bringt es nichts: mehr als eine volle Uhr gibt es nie
  const q = start(H, 'gartenseite', 'ruhe-garten', false, SEEDS[0]), o2 = q.objs.find(o => o.ch === 'o');
  for (const e of q.enemies) e.state = 'ko';
  place(q.units[0], o2.x, o2.y + 1);
  for (let t = 0; t < 4000; t += 50) tick(q, 50, t ? [] : [{ type: 'interact', unit: 0, obj: o2.id }]);
  assert.ok(q.oven.until <= q.time + H.oven.ms && q.oven.until < H.oven.ms + 4000);
  // nichts tun: verbrannt, mit eigenem Text; mit einmal Runterdrehen später
  let end = null;
  while (!q.over) end = tick(q, 50).find(e => e.type === 'end') || end;
  assert.equal(q.result, 'fail');
  assert.equal(q.reason, 'burnt');
  assert.equal(end.text, H.texts.burnt);
  assert.ok(q.time > H.oven.ms && q.time < H.oven.ms + 4000);
  while (!st.over) tick(st, 50);
  assert.equal(st.reason, 'burnt');
  assert.equal(st.time, H.oven.ms + H.oven.add);
});

// ---------- Stille Nacht ----------
// Der Plan je Karte: drei Seifen auf drei Durchgänge, dann hat Viktor keinen Rundlauf mehr. Davor je Variante: Tante wegrufen bzw. Schlüssel suchen.
const S_PLAN = {
  obergeschoss: { soap: [[['soap', 29, 19]], [['soap', 8, 19], ['soap', 1, 9]]], bath: [19, 12] },
  garten: { soap: [[['soap', 1, 11], ['soap', 13, 11]], [['soap', 34, 11]]], bath: null },
};
const S_PRE = { besetzt: [['use', 4, 3]], raucherecke: [['use', 26, 1]], eingeschlossen: [['key'], ['unlock', 19, 12]], verschlag: [['key'], ['unlock', 17, 4]] };
const viktor = st => st.enemies.find(e => e.opt.flee), inZ = (st, e) => tileAt(st, e.x, e.y) === 'Z';

// Zwei Einheiten: erst die Schritte aus plan, dann zusammen hinter Viktor her. Bei Giftgas warten sie, wer allein neben ihm stünde
// (der Partner steckt in der Diskussion), hält Abstand. Steht Viktor im Bad, macht Einheit 0 die Tür zu.
function herd(st, plan, bath, maxMs = S.timeMs) {
  const X = x => (st.mirror ? st.w - 1 - x : x), v = viktor(st), q = plan.map(l => l.slice());
  const doorAt = (x, y) => st.doors.find(d => d.x === X(x) && d.y === y), objAt = (x, y) => st.objs.find(o => o.x === X(x) && o.y === y && !o.gone);
  const stats = { soaps: 0, talks: 0, cornered: 0, gas: 0 };
  while (!st.over && st.time < maxMs) {
    const cmds = [];
    if (st.time % 300 === 0) st.units.forEach((u, i) => {
      if (u.held || u.busy) return;
      const t = q[i][0], [ux, uy] = fl(u), [vx, vy] = fl(v), go = (x, y) => cmds.push({ type: 'move', unit: i, to: { x: x + 0.5, y: y + 0.5 } });
      if (t) {
        const [k, x, y] = t;
        if (k === 'soap') { if (ux === X(x) && uy === y && !u.path.length) { cmds.push({ type: 'soap', unit: i }); q[i].shift(); } else go(X(x), y); }
        else if (k === 'unlock') { const d = doorAt(x, y); if (!d.locked) q[i].shift(); else cmds.push({ type: 'door', unit: i, door: d.id }); }
        else if (k === 'use') { const o = objAt(x, y); if (o.count) q[i].shift(); else cmds.push({ type: 'interact', unit: i, obj: o.id }); }
        else if (u.thing === st.mission.key) q[i].shift(); // 'key': die nächste noch nicht durchsuchte Kommode
        else { const o = st.objs.filter(o => o.kind === 'obj' && st.legend[o.ch].kind === 'search' && !o.open).sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0]; cmds.push({ type: 'interact', unit: i, obj: o.id }); }
        return;
      }
      if (q.some(l => l.length)) return; // erst jagen, wenn beide fertig sind
      if (bath && inZ(st, v)) {
        const d = doorAt(bath[0], bath[1]);
        if (ux === d.x && uy === d.y) go(d.x, d.y + (vy > d.y ? -1 : 1)); // nicht in der Tür stehen bleiben
        else if (i === 0) { if (!d.closed) cmds.push({ type: 'door', unit: 0, door: d.id }); }
        else if (Math.hypot(u.x - d.x, u.y - d.y) > 3) go(d.x, d.y);
        return;
      }
      if (st.effects.some(f => f.kind === 'gas' && f.until > st.time) && !inZ(st, v)) return cmds.push({ type: 'stop', unit: i });
      const mate = st.units[1 - i], dv = Math.hypot(u.x - v.x, u.y - v.y), lead = st.units[0];
      if (mate.held) {
        if (dv < 2.8) { const c = []; for (let y = uy - 3; y <= uy + 3; y++) for (let x = ux - 3; x <= ux + 3; x++) if ('.~DP'.includes(tileAt(st, x, y)) && Math.hypot(x + 0.5 - v.x, y + 0.5 - v.y) >= 2.9) c.push([Math.hypot(x - ux, y - uy), x, y]); c.sort((a, b) => a[0] - b[0]); if (c[0]) go(c[0][1], c[0][2]); }
        else if (dv > 3.8) go(vx, vy); else cmds.push({ type: 'stop', unit: i });
      } else if (i && !lead.held && Math.hypot(u.x - lead.x, u.y - lead.y) > 2.5) go(...fl(lead)); // zusammenbleiben
      else go(vx, vy);
    });
    for (const e of tick(st, 50, cmds)) {
      if (e.type === 'soap' && e.placed) stats.soaps++;
      if (e.type === 'talk' && e.enemy === v.i) stats.talks++;
      if (e.type === 'cornered') stats.cornered++;
      if (e.type === 'stink') stats.gas++;
    }
  }
  return stats;
}
const planFor = (l, v) => { const pre = S_PRE[v.id] || [], P = S_PLAN[l.id]; return pre[0]?.[0] === 'key' ? [[...pre], []] : [[...P.soap[0]], [...pre, ...P.soap[1]]]; };

each(S, (l, v, mirror, tag) => test(`Stille Nacht ${tag}: zu zweit mit drei Seifen ins Ziel (drei Seeds)`, () => {
  const key = !!S_PRE[v.id]?.some(s => s[0] === 'key');
  for (const seed of SEEDS) {
    const st = start(S, l.id, v.id, mirror, seed);
    const r = herd(st, planFor(l, v), v.id === 'eingeschlossen' ? [19, 15] : S_PLAN[l.id].bath);
    assert.equal(st.result, 'success', `${tag} Seed ${seed}: ${st.result || 'offen'} (${st.reason}) nach ${st.time / 1000} s`);
    assert.equal(st.reason, 'goal');
    assert.ok(st.fleeDone && inZ(st, viktor(st)));
    assert.ok(st.time < S.timeMs * 0.6, `${tag} Seed ${seed}: ${st.time / 1000} s, mehr als die halbe Zeit Luft muss bleiben`);
    if (!key) assert.equal(r.soaps, 3, 'alle drei Seifen gelegt'); // eingeschlossen: Schlüssel und Tür reichen, er sitzt schon in der Sackgasse
    if (l.id === 'obergeschoss') assert.ok(st.doors.some(d => d.closed), 'Badtür zu');
    if (v.name === 'Verstärkung') assert.ok(st.time < v.enemies.find(e => e.hunts).start, 'fertig, bevor Stefan losläuft');
  }
}));

// Planlos zu zweit hinterherlaufen (keine Seife; nur Tante wegrufen, wo nötig) gegen den Plan, Stefan bleibt draußen.
// Viktor ist schneller als die Rüther (flee.speed): Im Garten fängt ihn planlos niemand, im Obergeschoss dauert es im Schnitt deutlich länger.
test('Stille Nacht: planlos zu zweit ist deutlich schlechter als der Plan mit Seife und Türen', () => {
  assert.ok(S.flee.speed > 3 && S.flee.gas.every[0] >= 20_000, 'schneller als die Rüther, Giftgas nur ab und zu');
  for (const l of S.layouts) for (const v of l.variants) {
    if (S_PRE[v.id]?.some(s => s[0] === 'key')) continue;
    const times = { plan: [], planlos: [] };
    for (const mode of ['plan', 'planlos']) for (const mirror of [false, true]) for (const seed of SEEDS) {
      const st = start(S, l.id, v.id, mirror, seed);
      for (const e of st.enemies) if (e.opt.hunts) e.opt.start = Infinity;
      herd(st, mode === 'plan' ? planFor(l, v) : [[], [...(S_PRE[v.id] || [])]], S_PLAN[l.id].bath);
      times[mode].push(st.result === 'success' ? st.time : S.timeMs);
    }
    const avg = a => a.reduce((s, x) => s + x, 0) / a.length, tag = `${l.id}/${v.id}: Plan ${Math.round(avg(times.plan) / 1000)} s, planlos ${Math.round(avg(times.planlos) / 1000)} s`;
    assert.ok(avg(times.planlos) >= 1.5 * avg(times.plan), tag);
    if (l.id === 'garten') assert.ok(Math.min(...times.planlos) >= 3 * Math.max(...times.plan), `${tag}; im Garten nie auch nur annähernd`);
  }
});

test('Stille Nacht: Viktor geht 120 s lang nicht von selbst ins Ziel (alle Karten und Varianten)', () => each(S, (l, v, mirror, tag) => {
  const st = start(S, l.id, v.id, mirror, SEEDS[0]), vk = viktor(st), home = fl(vk);
  for (let t = 0; t < 120_000 && !st.over; t += 50) { tick(st, 50); assert.ok(!inZ(st, vk), `${tag}: nach ${t / 1000} s im Ziel`); }
  assert.equal(st.fleeDone, false);
  if (v.name !== 'Verstärkung') { assert.equal(st.over, false); assert.deepEqual(fl(vk), home, `${tag}: ohne Verfolger rührt er sich nicht`); }
}));

// Seit flee.speed läuft er einem Einzelnen meist einfach davon; in die Diskussion gerät nur, wer ihm in einer Ecke doch nahe kommt.
test('Stille Nacht: planlos mit einer Einheit hinterherlaufen fängt ihn nicht, es gibt höchstens Diskussionen', () => { let all = 0; each(S, (l, v, mirror, tag) => {
  if (S_PRE[v.id]?.some(s => s[0] === 'key')) return; // eingeschlossen: ohne Schlüssel kommt keiner an ihn heran
  const st = start(S, l.id, v.id, mirror, SEEDS[1]), vk = viktor(st);
  for (const e of st.enemies) if (e.opt.hunts) e.opt.start = Infinity; // Stefan bleibt hier draußen
  let talks = 0;
  for (let t = 0; t < 150_000 && !st.over; t += 50) {
    const ev = tick(st, 50, t % 500 === 0 && !st.units[0].held ? [{ type: 'move', unit: 0, to: { x: vk.x, y: vk.y } }] : []);
    talks += ev.filter(e => e.type === 'talk' && e.enemy === vk.i).length;
    assert.ok(!st.fleeDone && !inZ(st, vk), `${tag}: nach ${t / 1000} s allein ins Ziel getrieben`);
  }
  assert.equal(st.over, false);
  all += talks;
}); assert.ok(all >= 3, `${all} Diskussionen über alle Karten`); });

test('Stille Nacht „Verstärkung“: tut man nichts, holt Stefan ihn zum Kieser (halbes Ergebnis)', () => {
  for (const l of S.layouts) for (const mirror of [false, true]) {
    const v = l.variants.find(x => x.name === 'Verstärkung'), st = start(S, l.id, v.id, mirror, SEEDS[2]);
    let end = null;
    while (!st.over) end = tick(st, 50).find(e => e.type === 'end') || end;
    assert.equal(st.result, 'half');
    assert.equal(st.reason, 'kieser');
    assert.equal(end.summary.kieser, 1);
    assert.equal(end.text, (l.over?.texts || S.texts).half);
    assert.doesNotMatch(end.text, /riech|stink|Geruch/i, 'Stefan redet nie über Viktors Geruch');
    assert.ok(st.time > v.enemies.find(e => e.hunts).start && st.time < S.timeMs);
  }
});

test('Stille Nacht: ohne Zutun ist die Zeit um, mit dem Kaffeetrinken bei offenen Fenstern', () => {
  for (const l of S.layouts) {
    const st = start(S, l.id, l.variants[0].id, false, SEEDS[0]);
    let end = null;
    while (!st.over) end = tick(st, 50).find(e => e.type === 'end') || end;
    assert.equal(st.result, 'fail');
    assert.equal(st.reason, 'time');
    assert.match(end.text, /offenen Fenstern, alle im Mantel/);
  }
});
