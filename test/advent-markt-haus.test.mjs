import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuest, tick, tileAt, ENEMY_TYPES } from '../js/quest/engine.js';
import { EVENT_BY_ID } from '../js/quest/advent-missions.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';
import { seededRng } from '../js/quests.js';

// v18 Türchen Markt (1, 9, 17) und Haus (7, 14, 24): je Tür ein fester Lösungsweg mit der echten Engine und ein Test, dass das Hindernis greift.
// Die Lösungen warten auf Zustände der Gegner (Blick, Wegpunkt, Takt), nicht auf feste Zeiten: Sie müssen mit jedem Seed gelingen
// (der Seed würfelt, wo Wachen auf ihrer Runde starten, und die Schlenker des Trinkers), ohne ein einziges Mal erwischt zu werden.
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const DEG = 180 / Math.PI;
const degOf = e => ((e.dir * DEG) % 360 + 360) % 360;
const off = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
const at = (o, x, y) => Math.floor(o.x) === x && Math.floor(o.y) === y;

function open(id, seed, team = ['micha']) {
  const m = EVENT_BY_ID[id], L = m.layouts[0];
  const st = createQuest({ mission: m, setup: { layoutId: L.id, variantId: L.variants[0].id, mirror: false, seed }, team: team.map(t => makeFighter(RUETHER_BY_ID[t])), rng: seededRng(seed) });
  const ev = [], who = `${id} (Seed ${seed})`;
  const G = {
    st, ev, u: st.units[0],
    tick(cmds = []) { const e = tick(st, 50, cmds); for (const x of e) { if (x.type === 'talk' || x.type === 'suspicious') x.note = `${st.enemies[x.enemy].type} bei ${x.x.toFixed(1)},${x.y.toFixed(1)} sieht Einheit bei ${st.units[x.unit].x.toFixed(1)},${st.units[x.unit].y.toFixed(1)} nach ${st.time} ms`; ev.push(x); } return e; },
    wait(ms) { for (let t = 0; t < ms && !st.over; t += 50) G.tick(); },
    until(cond, what, max = 60_000) { for (let t = 0; !cond(); t += 50) { if (!(t < max && !st.over)) { const f = ev.filter(e => e.type === 'fail').pop(), s = ev.filter(e => e.note).pop(); assert.fail(`${who} bei ${st.time} ms: ${what}${st.over ? ` (Ende: ${st.reason})` : ''}${f ? `; letzter Fehlschlag: ${f.reason}` : ''}${s ? `; ${s.type}: ${s.note}` : ''}`); } G.tick(); } },
    go(x, y, unit = 0) {
      const u = st.units[unit];
      G.tick([{ type: 'move', unit, to: { x: x + 0.5, y: y + 0.5 } }]);
      G.until(() => !u.path.length && Math.abs(u.x - x - 0.5) < 0.01 && Math.abs(u.y - y - 0.5) < 0.01, `Weg nach ${x},${y} (steht bei ${u.x.toFixed(1)},${u.y.toFixed(1)}${u.held ? ', festgequatscht' : ''})`, 20_000);
    },
    via(...pts) { for (const [x, y] of pts) G.go(x, y); },
    use(x, y, unit = 0) {
      const o = st.objs.find(q => q.x === x && q.y === y), n = o.count;
      G.tick([{ type: 'interact', unit, obj: o.id }]);
      G.until(() => o.count > n, `Objekt bei ${x},${y} benutzen`, 20_000);
    },
    en: (type, k = 0) => st.enemies.filter(e => e.type === type)[k],
    has: (type, f = () => true) => ev.some(e => e.type === type && f(e)),
    // Posten: schaut (fertig gedreht) nach d und bleibt dort noch mindestens left ms
    looks: (e, d, left = 0) => e.state === 'patrol' && Math.round(e.look[e.lookI % e.look.length] * DEG) === d && off(degOf(e), d) < 6 && e.lookAt - st.time >= left,
    // Posten: hat sich gerade nach d entschieden (dreht noch), bleibt mindestens left ms
    turnsTo: (e, d, left = 0) => e.state === 'patrol' && Math.round(e.look[e.lookI % e.look.length] * DEG) === d && e.lookAt - st.time >= left,
    // Streife: steht am Wegpunkt x,y (wartet dort)
    stands: (e, x, y) => e.state === 'patrol' && !e.path.length && at(e, x, y),
    // Streife: unterwegs zum Wegpunkt x,y
    heads: (e, x, y) => { const w = e.patrol[e.wp % e.patrol.length]; return e.state === 'patrol' && w.x === x && w.y === y && (e.path.length > 0 || st.time >= e.waitUntil); },
    home() { // zurück auf die Fußmatte und Schluss
      const p = st.pads[0];
      if (tileAt(st, G.u.x, G.u.y) !== 'P') G.go(p.x, p.y);
      G.tick([{ type: 'extract' }]);
    },
    clean(min = 60_000, max = 170_000) {
      assert.equal(st.result, 'success', `${who}: Ergebnis ${st.result} (${st.reason})`);
      const seen = ev.find(e => e.type === 'talk' || e.type === 'suspicious');
      assert.ok(!seen, `${who}: ${seen?.type === 'talk' ? 'erwischt' : 'misstrauisch'}: ${seen?.note}`);
      assert.equal(st.caught, 0, `${who}: erwischt`);
      assert.ok(st.time >= min && st.time <= max, `${who}: Lösung dauert ${st.time / 1000} s`);
      assert.ok(st.time < st.timeLimit, `${who}: Zeitgrenze`);
      return st.time;
    },
  };
  return G;
}
const report = (id, times) => console.log(`Lösungszeit ${id}: ${Math.min(...times) / 1000}–${Math.max(...times) / 1000} s über ${times.length} Seeds`);

// ---------- Tür 1: Junge, komm mal her! ----------
// Weg: mitten durch die Gasse von Stehtisch zu Stehtisch. Hildegard schaut West, Süd, Ost. Westlich von ihr läuft man, wenn sie nach Osten
// sieht; östlich, wenn sie nach Westen (oder Süden) sieht.
function kommHerTrip(G) {
  const h = G.en('hildegard');
  G.go(5, 6);
  G.until(() => G.turnsTo(h, 0, 2300), 'Hildegard dreht sich nach Osten');
  G.go(10, 7);
  G.until(() => G.looks(h, 180, 1300), 'Hildegard schaut nach Westen');
  G.go(13, 7);
  G.until(() => G.looks(h, 180, 1500) || G.looks(h, 90, 1500), 'Hildegard schaut nicht nach Osten');
  G.go(17, 6);
  G.use(18, 5);
  assert.equal(G.u.thing, 'gluehwein');
  G.until(() => G.looks(h, 180, 1700) || G.looks(h, 90, 1700), 'Rückweg: Hildegard schaut nicht nach Osten');
  G.go(13, 7);
  G.until(() => G.looks(h, 180, 1300), 'Rückweg: Hildegard schaut nach Westen');
  G.go(10, 7);
  G.until(() => G.turnsTo(h, 0, 2300), 'Rückweg: Hildegard dreht sich nach Osten');
  G.go(5, 6);
  G.go(2, 9);
}

test('Tür 1 komm-her: drei Glühwein von Stehtisch zu Stehtisch geholt, nie gesehen', () => {
  const times = SEEDS.map(seed => {
    const G = open('komm-her', seed);
    for (let n = 1; n <= 3; n++) { kommHerTrip(G); assert.equal(G.st.objective.done, n); }
    G.home();
    return G.clean();
  });
  report('komm-her', times);
});

test('Tür 1 komm-her: wer vor Hildegard stehen bleibt, wird festgequatscht und trägt danach die Plätzchentüte', () => {
  for (const seed of SEEDS.slice(0, 4)) {
    const G = open('komm-her', seed), u = G.u;
    G.tick([{ type: 'move', unit: 0, to: { x: 8.5, y: 6.5 } }]);
    G.until(() => u.held, 'Hildegard quatscht fest', 15_000);
    const t = G.ev.find(e => e.type === 'talk');
    assert.equal(G.st.enemies[t.enemy].type, 'hildegard');
    assert.equal(t.ms, 6000);
    assert.equal(t.tag, 'tuete');
    assert.ok(ENEMY_TYPES.hildegard.lines.talk.includes(t.say));
    assert.equal(u.slowK, 0.7);
    assert.equal(G.tick([{ type: 'move', unit: 0, to: { x: 2.5, y: 9.5 } }]).find(e => e.type === 'fail').reason, 'held');
    const t0 = G.st.time;
    G.until(() => !u.held, 'wieder frei', 10_000);
    assert.ok(G.st.time - t0 >= 5900);
    // Start und Glühweinstand liegen außerhalb ihrer Sicht: Wer dort steht, hat Ruhe
    const Q = open('komm-her', seed);
    Q.wait(20_000);
    assert.equal(Q.st.caught, 0);
    assert.ok(!Q.has('suspicious'));
  }
});

// Einheit versetzen (nur für die Hindernis-Tests)
const place = (u, x, y) => Object.assign(u, { x: x + 0.5, y: y + 0.5, path: [], goal: null, intent: null, busy: null, tile: undefined });

// ---------- Tür 9: Hauptgewinn ----------
// Weg: links herum. Vom Stehtisch am Eingang hinter dem Nikolaus her zum Tisch unten links, hinter der Security hoch zum Tisch neben der Bühne,
// dann zweimal in die Trommel greifen, jeweils sobald Ramona vorne links verkauft, und dazwischen zurück auf den Tisch.
function hauptgewinnLinks(G) {
  const r = G.en('ramona'), s = G.en('security'), n = G.en('nikolaus');
  const nikoWeg = () => G.heads(n, 16, 7) && n.x >= 9;
  const secWeg = () => G.heads(s, 2, 9) && s.y >= 5;
  G.go(9, 8);
  G.until(() => nikoWeg() && !G.stands(r, 7, 4) && !G.heads(r, 7, 4), 'Nikolaus geht nach Osten, Ramona verkauft nicht links');
  G.go(4, 8);
  G.until(() => secWeg() && !G.heads(r, 7, 4) && (nikoWeg() || G.stands(n, 16, 7)), 'Security ist vorbei, Ramona schaut nicht her');
  G.go(5, 2);
  for (let k = 1; k <= 2; k++) {
    G.until(() => G.stands(r, 7, 4) && r.waitUntil - G.st.time >= 3000, 'Ramona verkauft vorne links');
    G.use(10, 2);
    assert.equal(G.st.objective.done, k);
    if (k < 2) G.go(5, 2);
  }
  G.go(5, 2);
  G.until(() => secWeg() && nikoWeg() && !G.heads(r, 7, 4), 'Rückweg frei');
  G.go(4, 8);
  G.until(() => nikoWeg() && !G.stands(r, 7, 4) && !G.heads(r, 7, 4), 'Rückweg: Platz frei');
  G.go(9, 8);
  G.home();
}

test('Tür 9 hauptgewinn: links an Security und Nikolaus vorbei, zweimal hinter Ramonas Rücken in die Trommel gegriffen', () => {
  report('hauptgewinn', SEEDS.map(seed => { const G = open('hauptgewinn', seed); hauptgewinnLinks(G); return G.clean(); }));
});

test('Tür 9 hauptgewinn: wer an der Trommel steht, wenn Ramona Nachschub holt, hört „Feierabend!“ und steht 5 s fest', () => {
  for (const seed of SEEDS.slice(0, 4)) {
    const G = open('hauptgewinn', seed), u = G.u, drum = G.st.objs[0];
    place(u, 11, 2);
    G.tick([{ type: 'interact', unit: 0, obj: drum.id }]);
    G.until(() => u.held, 'Ramona erwischt den Griff in die Trommel', 20_000);
    const t = G.ev.find(e => e.type === 'talk');
    assert.equal(G.st.enemies[t.enemy].type, 'ramona');
    assert.equal(t.ms, 5000);
    assert.ok(ENEMY_TYPES.ramona.lines.talk.includes(t.say));
    assert.ok(drum.count < 2, 'nicht fertig geworden');
    assert.equal(u.busy, null);
  }
});

// ---------- Tür 17: Hier Bitcoin ----------
// Weg: Schild 1 (Nordwest), sobald der Budenbesitzer dort losgeht; durch Viktors Gasse nach Osten (am Stehtisch neben ihm warten, bis er
// sich umdreht); Schild 2 (Ost), sobald der Budenbesitzer daran vorbei ist; hinter seinem Rücken Schild 3 (Süd), während er am Eck steht.
const facesEast = e => Math.cos(e.dir) > 0.7;
function hierBitcoin(G) {
  const st = G.st, [a, b] = st.enemies.filter(e => e.type === 'budenmann'), v = G.en('viktor');
  assert.equal(a.opt.resets, true);
  const aLeftNW = () => a.state === 'patrol' && a.y < 3 && a.x >= 6 && facesEast(a);
  const bEast = () => (G.heads(b, 14, 1) && b.x >= 6.5) || G.stands(b, 14, 1);
  G.until(() => a.x > 8 || a.y > 4, 'Budenbesitzer nicht an der Nordwest-Ecke');
  G.go(3, 6);
  G.until(() => aLeftNW() && bEast(), 'Budenbesitzer geht an Schild 1 los, der andere schaut nicht her', 120_000);
  G.go(3, 4);
  G.use(4, 3);
  G.go(4, 5);
  G.until(() => G.turnsTo(v, 0, 2200), 'Viktor dreht sich nach Osten');
  G.go(9, 5);
  G.until(() => G.turnsTo(v, 180, 2000), 'Viktor dreht sich nach Westen');
  G.go(13, 5);
  G.until(() => G.heads(a, 18, 9) && a.y >= 7.4, 'Budenbesitzer ist an Schild 2 vorbei');
  assert.equal(st.objective.done, 1, 'Schild 1 hängt noch');
  G.go(15, 5);
  G.use(15, 4);
  G.via([17, 6], [18, 7]);
  G.until(() => G.stands(a, 18, 9) && facesEast(a), 'Budenbesitzer steht am Südost-Eck und schaut nach Osten');
  assert.equal(st.objective.done, 2, 'Schild 1 und 2 hängen noch');
  G.go(13, 9); // hinter seinem Rücken vorbei
  G.use(12, 8);
  G.tick();
}

test('Tür 17 hier-bitcoin: drei Schilder hängen gleichzeitig, durch Viktors Gasse und immer hinter dem Budenbesitzer her', () => {
  // Die Lösung ist genau eine Runde des Budenbesitzers: Je nachdem, wo er startet, sind es 30 bis 65 s (kürzer geht es in der Engine nicht).
  report('hier-bitcoin', SEEDS.map(seed => { const G = open('hier-bitcoin', seed, ['christian']); hierBitcoin(G); assert.equal(G.st.reason, 'goal'); return G.clean(30_000); }));
});

test('Tür 17 hier-bitcoin: der Budenbesitzer reißt ein Schild wieder ab, und Viktor hält jeden fest, der durch seine Gasse spaziert', () => {
  for (const seed of SEEDS.slice(0, 4)) {
    const G = open('hier-bitcoin', seed, ['christian']), u = G.u, st = G.st;
    u.immuneUntil = 1e9; // hier soll er nur abreißen
    place(u, 3, 4);
    G.use(4, 3);
    assert.equal(st.objective.done, 1);
    place(u, 1, 9);
    G.until(() => st.objective.done === 0, 'Budenbesitzer reißt Schild 1 ab', 60_000);
    const r = G.ev.find(e => e.type === 'reset');
    assert.equal(st.enemies[r.enemy].type, 'budenmann');
    assert.ok(ENEMY_TYPES.budenmann.lines.reset.includes(r.say));
    assert.equal(st.over, false, 'nicht gewonnen, solange eins fehlt');
    // Viktor
    const Q = open('hier-bitcoin', seed, ['christian']);
    place(Q.u, 6, 6);
    Q.until(() => Q.u.held, 'Viktor diskutiert', 8000);
    const t = Q.ev.find(e => e.type === 'talk');
    assert.equal(Q.st.enemies[t.enemy].type, 'viktor');
    assert.equal(t.ms, 6000);
  }
});

// ---------- Tür 7: Mittagsruhe ----------
// Weg: immer dann, wenn Viktor woanders sucht. Stromkabel aus der Flur-Kommode, an der Wand entlang von links an den Fernseher; HDMI-Kabel
// aus der Abstellecke, rechts herum; Controller-Kabel neben dem Sessel (ein einziger Tritt auf eine knarzende Diele), wieder von links.
function mittagsruhe(G) {
  const st = G.st, v = G.en('viktor');
  const sucht = (x, y) => G.heads(v, x, y);
  const nachOsten = () => sucht(13, 7) && v.y < 8 && v.x >= 7 && v.x <= 11; // im Wohnzimmer unterwegs zum Sofa-Ende: Flur und linke Seite sind lange frei
  G.until(nachOsten, 'Viktor sucht im Wohnzimmer');
  G.go(2, 2);
  G.use(1, 1);
  G.via([3, 2], [5, 2], [7, 1], [8, 1]);
  G.use(9, 1);
  G.via([8, 2], [11, 2], [14, 3]); // rechts auf den Sessel am Fenster, bis Viktor aus dem Gang zurück ist
  G.until(() => sucht(7, 7) && v.y < 8 && v.x <= 12, 'Viktor geht vom Sofa-Ende zurück nach Westen');
  G.via([14, 6], [15, 7], [15, 9]);
  G.use(16, 10);
  G.via([15, 7], [12, 4], [11, 2], [10, 1]);
  G.use(9, 1);
  G.until(() => sucht(12, 10), 'Viktor geht in den Gang');
  G.via([10, 2], [6, 2], [6, 4], [7, 4]); // 7,4 ist die eine knarzende Diele
  G.use(8, 4);
  G.via([6, 4], [6, 2], [7, 1], [8, 1]);
  G.use(9, 1);
  assert.equal(st.objective.done, 3);
  G.via([8, 2], [12, 2]);
  G.until(nachOsten, 'Rückweg: Viktor sucht im Wohnzimmer');
  G.via([5, 2], [3, 2], [2, 8]);
  G.home();
}

test('Tür 7 mittagsruhe: drei Kabel eingesteckt, Viktor nie begegnet, nur ein einziges Knarzen', () => {
  report('mittagsruhe', SEEDS.map(seed => {
    const G = open('mittagsruhe', seed);
    mittagsruhe(G);
    assert.equal(G.ev.filter(e => e.type === 'creak').length, 1, 'genau ein Tritt auf eine Diele');
    return G.clean();
  }));
});

test('Tür 7 mittagsruhe: quer über die Dielen füllt jeder Tritt die Weck-Leiste, beim fünften ist Hildegard wach', () => {
  const G = open('mittagsruhe', 1), st = G.st, u = G.u;
  assert.equal(G.en('hildegard').state, 'sleep');
  u.immuneUntil = 1e9; // Viktor soll hier nicht dazwischenkommen
  place(u, 6, 3);
  G.go(11, 3); // 7,3 bis 10,3: vier Dielen
  assert.equal(G.ev.filter(e => e.type === 'creak').length, 4);
  assert.ok(st.wake > 0.8 && st.wake < 1);
  const w = st.wake;
  G.wait(1000);
  assert.ok(st.wake < w && st.wake > 0.8, 'klingt nur langsam ab');
  G.tick([{ type: 'move', unit: 0, to: { x: 10.5, y: 5.5 } }]);
  for (let t = 0; t < 3000 && !st.over; t += 50) G.tick();
  const end = G.ev.find(e => e.type === 'end');
  assert.equal(end.result, 'fail');
  assert.equal(end.reason, 'wake');
  assert.match(end.text, /Ich ruf deine Mutter an/);
  // Wer sich an die Wand hält, kommt ohne Knarzen von der Flurtür an den Fernseher
  const Q = open('mittagsruhe', 1);
  Q.u.immuneUntil = 1e9;
  place(Q.u, 5, 2); Q.u.thing = 'kabel';
  Q.use(9, 1);
  assert.equal(Q.st.wake, 0);
  assert.equal(Q.st.objective.done, 1);
});

// ---------- Tür 14: Geheimzutat ----------
// Takt eines Gegners: wie lange schaut er noch weg (ms, 0 = schaut hin)
const awayLeft = (st, e) => { const k = e.opt.takt, ph = (st.time + (k.offset || 0)) % (k.a + k.b); return e.away && ph >= k.a ? k.a + k.b - ph : 0; };
// Weg: durch den Flur, während Hildegard telefoniert. Erstes Telefonat: Schüssel an der Arbeitsplatte, dann auf den Geschirrwagen. Zweites:
// die Kochinsel, sobald auch Micha auf seine Konsole schaut, dann in die Speisekammer. Die Schüssel unter dem Ofen, während Hildegard
// in den Ofen sieht. Beim dritten Telefonat an der Arbeitsplatte entlang wieder hinaus.
function geheimzutat(G) {
  const st = G.st, h = G.en('hildegard'), m = G.en('micha');
  G.until(() => awayLeft(st, h) >= 9500, 'Hildegard telefoniert');
  assert.ok(at(h, 2, 1), 'sie telefoniert am Telefon');
  G.via([2, 8], [2, 6], [2, 4], [3, 3], [4, 3], [5, 2]);
  G.use(6, 1);
  G.via([5, 4], [6, 5]);
  G.until(() => awayLeft(st, h) >= 10_500, 'Hildegard telefoniert wieder');
  G.via([6, 3], [7, 2], [9, 2]);
  G.until(() => awayLeft(st, m) >= 3700, 'Micha schaut auf die Konsole');
  G.go(9, 3);
  G.use(10, 4);
  G.via([9, 2], [12, 2], [13, 3], [14, 4], [16, 4]);
  G.until(() => G.stands(h, 13, 2), 'Hildegard steht am Ofen');
  G.via([14, 4], [14, 5]);
  G.use(14, 6);
  assert.equal(st.objective.done, 3);
  G.via([14, 4], [16, 4]);
  G.until(() => awayLeft(st, h) >= 9000, 'Hildegard telefoniert zum dritten Mal');
  G.via([14, 4], [13, 2], [12, 1], [7, 1], [6, 2], [5, 2], [4, 3], [3, 3], [2, 4], [2, 8]);
  G.home();
}

test('Tür 14 geheimzutat: drei Schüsseln zwischen Telefonat, Ofen und Michas Konsole', () => {
  report('geheimzutat', SEEDS.map(seed => { const G = open('geheimzutat', seed, ['ramona']); geheimzutat(G); return G.clean(); }));
});

test('Tür 14 geheimzutat: Hildegard telefoniert nur am Telefon; dabei sieht sie nichts, auf dem Weg zum Ofen quatscht sie fest; Micha sieht nur auf, wenn er nicht zockt', () => {
  for (const seed of SEEDS.slice(0, 6)) {
    // der Takt bleibt mit der Runde im Tritt: weggeschaut wird nur am Telefon
    const T = open('geheimzutat', seed, ['ramona']), h0 = T.en('hildegard');
    place(T.u, 16, 1); // Speisekammer: dort sieht keiner hin
    for (let t = 0; t < 120_000; t += 50) { T.tick(); if (h0.away) assert.ok(at(h0, 2, 1), `Seed ${seed}: telefoniert bei ${h0.x.toFixed(1)},${h0.y.toFixed(1)}`); }
    assert.equal(T.st.caught, 0, 'Speisekammer');
    // neben ihr stehen, während sie telefoniert: nichts. Stehen bleiben, bis sie auflegt: festgequatscht.
    const G = open('geheimzutat', seed, ['ramona']), st = G.st, h = G.en('hildegard'), u = G.u;
    G.until(() => awayLeft(st, h) >= 10_000, 'Hildegard telefoniert');
    place(u, 3, 2);
    G.until(() => !h.away, 'Telefonat vorbei', 12_000);
    assert.equal(st.caught, 0, 'beim Telefonieren sieht sie nichts');
    G.until(() => u.held, 'Hildegard legt auf und quatscht fest', 6000);
    const t = G.ev.find(e => e.type === 'talk');
    assert.equal(st.enemies[t.enemy].type, 'hildegard');
    assert.equal(t.ms, 6000);
    // Micha: an der Kochinsel nur sicher, solange er zockt; rühren direkt neben ihm hört er
    const Q = open('geheimzutat', seed, ['ramona']), m = Q.en('micha');
    Q.until(() => awayLeft(Q.st, m) >= 2000 && awayLeft(Q.st, Q.en('hildegard')) >= 8500, 'Micha zockt, Hildegard telefoniert', 200_000);
    place(Q.u, 11, 3);
    Q.until(() => !m.away, 'Micha sieht auf', 6000);
    assert.equal(Q.st.caught, 0, 'solange Micha zockt, sieht er nichts');
    Q.until(() => Q.u.held, 'Micha hält fest', 4000);
    assert.equal(Q.st.enemies[Q.ev.find(e => e.type === 'talk').enemy].type, 'micha');
  }
});

// ---------- Tür 24: Wunschzettel ----------
// Weg: Michas Zettel, während er zockt. Ins Gästezimmer, wenn Viktor nicht nach Westen schaut und Ramona auf dem Balkon raucht; Zettel
// tauschen, hinter der Kommode warten. Hinter Ramonas Rücken über den Balkon zum Schneemann, ins Schlafzimmer, sobald Hildegard zur
// Wäschekammer geht, und über den Balkon wieder zurück.
function wunschzettel(G) {
  const st = G.st, v = G.en('viktor'), m = G.en('micha'), r = G.en('ramona'), h = G.en('hildegard');
  const vNichtWest = left => G.turnsTo(v, 0, left) || (G.turnsTo(v, 270, left) && off(degOf(v), 180) > 75);
  const rRaucht = left => (G.heads(r, 3, 1) && r.y < 2 && r.x <= 7.5) || (G.stands(r, 3, 1) && r.waitUntil - st.time >= left);
  // 1: Micha
  G.via([2, 8], [2, 7], [2, 5]);
  G.until(() => awayLeft(st, m) >= 4800, 'Micha zockt');
  G.go(2, 4);
  G.use(1, 3);
  G.via([2, 5], [2, 7], [5, 7]);
  // 2: Gästezimmer
  G.until(() => vNichtWest(1300) && rRaucht(4500), 'Viktor schaut nicht nach Westen, Ramona raucht');
  G.via([7, 7], [7, 5], [9, 5]);
  G.use(10, 5);
  G.via([8, 5], [7, 4]);
  // 3: Balkon und Schlafzimmer
  G.until(() => G.heads(r, 3, 1) && r.y < 2 && r.x <= 7, 'Ramona geht wieder rauchen');
  G.via([8, 3], [8, 1], [13, 1]);
  G.until(() => G.heads(h, 15, 10) && h.y >= 6.5, 'Hildegard trägt Wäsche in die Kammer');
  G.via([14, 1], [14, 3], [17, 4]);
  G.use(18, 5);
  assert.equal(st.objective.done, 3);
  G.via([14, 3], [14, 1], [13, 1]);
  // zurück
  G.until(() => rRaucht(2500), 'Rückweg: Ramona raucht');
  G.via([8, 1], [8, 3], [7, 4]);
  G.until(() => vNichtWest(1900) && !(G.heads(r, 3, 1) && r.y >= 2), 'Rückweg: Viktor schaut nicht nach Westen');
  G.via([7, 5], [7, 7], [5, 7], [2, 8]);
  G.home();
}

test('Tür 24 wunschzettel: drei Zettel getauscht, über den Balkon ins Schlafzimmer und zurück, von keinem gesehen', () => {
  report('wunschzettel', SEEDS.map(seed => { const G = open('wunschzettel', seed, ['christian']); wunschzettel(G); return G.clean(); }));
});

test('Tür 24 wunschzettel: im Flur kommt keiner an Viktor vorbei (6 s Diskussion); durchs Bad mit seinen zwei Türen geht es hinter seinem Rücken', () => {
  for (const seed of SEEDS.slice(0, 6)) {
    const G = open('wunschzettel', seed, ['christian']), u = G.u;
    place(u, 5, 8);
    G.tick([{ type: 'move', unit: 0, to: { x: 15.5, y: 8.5 } }]);
    G.until(() => u.held, 'Viktor diskutiert', 8000);
    const t = G.ev.find(e => e.type === 'talk');
    assert.equal(G.st.enemies[t.enemy].type, 'viktor');
    assert.equal(t.ms, 6000);
    assert.ok(u.x < 11, 'nicht an ihm vorbeigekommen');
    // der zweite Weg: Bad
    const Q = open('wunschzettel', seed, ['christian']), v = Q.en('viktor'), h = Q.en('hildegard');
    place(Q.u, 5, 8);
    Q.until(() => Q.turnsTo(v, 0, 1500) || (Q.turnsTo(v, 270, 1500) && off(degOf(v), 180) > 75), 'Viktor schaut nicht nach Westen');
    Q.via([8, 8], [8, 10], [12, 10]);
    Q.until(() => (Q.turnsTo(v, 180, 1500) || (Q.turnsTo(v, 270, 1500) && off(degOf(v), 0) > 75)) && Q.heads(h, 17, 4) && h.y < 6, 'Viktor schaut nicht nach Osten, Hildegard ist im Schlafzimmer');
    Q.via([12, 8], [14, 8]);
    assert.equal(Q.st.caught, 0);
    assert.ok(!Q.has('suspicious'), 'ungesehen durchs Bad auf die andere Seite');
  }
});

// ---------- Die zweiten Wege sind gangbar (ungesehen), nicht nur gezeichnet ----------
const unseen = (G, what) => { const s = G.ev.find(e => e.note); assert.ok(!s, `${what}: ${s?.note}`); };

test('Zweite Wege: unten herum zum Glühwein, rechts herum auf die Bühne, durch den Gang zur Abstellecke, über die Terrasse in die Küche', () => {
  for (const seed of SEEDS.slice(0, 6)) {
    // Tür 1: an den Würstchenbuden vorbei, die Lücke queren, wenn Hildegard sich gerade nach Osten dreht
    let G = open('komm-her', seed), h = G.en('hildegard');
    G.go(6, 10);
    G.until(() => G.turnsTo(h, 0, 2400), 'Hildegard dreht sich nach Osten');
    G.via([13, 10], [17, 9], [17, 6]);
    G.use(18, 5);
    G.via([17, 9], [13, 10]);
    G.until(() => G.turnsTo(h, 0, 2400), 'Rückweg: Hildegard dreht sich nach Osten');
    G.via([6, 10], [2, 9]);
    assert.equal(G.st.objective.done, 1);
    unseen(G, `komm-her unten herum (Seed ${seed})`);

    // Tür 9: rechts herum hinter dem Nikolaus her zum Stehtisch rechts der Bühne, dann quer über die Bühne an die linke Seite der Trommel
    G = open('hauptgewinn', seed);
    const r = G.en('ramona'), n = G.en('nikolaus');
    const nWest = () => (G.heads(n, 4, 7) && n.x <= 12) || G.stands(n, 4, 7);
    G.go(10, 8);
    const rLinks = left => G.heads(r, 7, 4) || (G.stands(r, 7, 4) && r.waitUntil - G.st.time >= left);
    G.until(() => ((G.heads(n, 4, 7) && n.x <= 9) || (G.stands(n, 4, 7) && n.waitUntil - G.st.time >= 1900)) && (rLinks(0) || G.heads(r, 10, 3) || G.stands(r, 10, 3)), 'Nikolaus ist links, Ramona schaut nicht nach rechts unten', 150_000);
    G.go(15, 8);
    G.until(() => ((G.heads(n, 4, 7) && n.x <= 11) || G.stands(n, 4, 7) || (G.heads(n, 16, 7) && n.x <= 9)) && rLinks(2300), 'Weg nach oben frei', 150_000);
    G.via([15, 3], [14, 2]);
    G.until(() => G.stands(r, 7, 4) && r.waitUntil - G.st.time >= 3200 && nWest(), 'Ramona verkauft links, Nikolaus ist weit weg');
    G.via([11, 3], [9, 3], [9, 2]);
    G.use(10, 2);
    G.go(5, 2);
    assert.equal(G.st.objective.done, 1);
    unseen(G, `hauptgewinn rechts herum (Seed ${seed})`);

    // Tür 7: durch den hinteren Gang zur Abstellecke, wenn Viktor den Gang gerade verlässt; kostet einen Tritt auf die Schwelle
    G = open('mittagsruhe', seed);
    const v = G.en('viktor');
    G.until(() => G.heads(v, 13, 7) && v.y >= 8.5, 'Viktor verlässt den Gang');
    G.via([3, 9], [5, 9], [8, 10], [10, 10], [15, 9]);
    G.use(16, 10);
    assert.equal(G.u.thing, 'kabel');
    assert.equal(G.ev.filter(e => e.type === 'creak').length, 1);
    unseen(G, `mittagsruhe durch den Gang (Seed ${seed})`);

    // Tür 14: über die Terrasse hinter Viktor her durch die Küchentür, während Hildegard telefoniert
    G = open('geheimzutat', seed, ['ramona']);
    const vt = G.en('viktor'), hi = G.en('hildegard');
    G.go(4, 9);
    G.until(() => G.heads(vt, 14, 9) && vt.x >= 10 && awayLeft(G.st, hi) >= 3000, 'Viktor geht nach Osten, Hildegard telefoniert');
    G.via([8, 8], [8, 6], [6, 5]);
    assert.equal(tileAt(G.st, G.u.x, G.u.y), '~');
    unseen(G, `geheimzutat über die Terrasse (Seed ${seed})`);
  }
});

// ---------- Der Start ist sicher: wer auf der Fußmatte stehen bleibt, wird in 60 s von niemandem bemerkt ----------
test('Start liegt in keinem Sichtkegel (alle sechs Türen, alle Seeds, 60 s)', () => {
  for (const id of ['komm-her', 'hauptgewinn', 'hier-bitcoin', 'mittagsruhe', 'geheimzutat', 'wunschzettel']) for (const seed of SEEDS) {
    const G = open(id, seed, ['christian', 'micha']);
    G.wait(60_000);
    unseen(G, `${id} (Seed ${seed}) am Start`);
    assert.equal(G.st.over, false);
  }
});
