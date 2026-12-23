// „Lange Hose Pflicht“, drei Abschnitte: sauberer Weg je Variante (Suche), Kniffe, Fehlschläge
import test from 'node:test';
import { assert, spiel, suche, sek } from './missionen-essen-hilfe.mjs';
import { findPath } from '../../js/quest/path.js';
import { radius } from '../../js/ibiza/missionen/essen/trocken.js';

const zu = (x, y, r = 1.2) => S => { const ok = S.lauf(x, y, r, 14_000); S.warte(3000, () => !S.u.path.length); S.warte(400); return ok; };
const nimm = ch => S => S.nutze(S.obj(ch).sort((a, b) => Math.hypot(a.x - S.u.x, a.y - S.u.y) - Math.hypot(b.x - S.u.x, b.y - S.u.y))[0], null, 14_000);
const WEGE = {
  nord: [zu(30, 35), zu(38, 36), zu(43, 34), zu(45, 34), zu(49, 35), nimm('t'), zu(59, 23), nimm('h'), zu(59, 23), zu(54, 34), zu(45, 34), zu(38, 36), zu(30, 35), zu(28, 37, 0.5)],
  geburtstag: [zu(24, 33), zu(20, 36), zu(12, 32), nimm('t'), nimm('h'), zu(9, 12), zu(8, 23), zu(9, 27), zu(12, 32), zu(20, 36), zu(24, 33), zu(28, 37, 0.5)],
};
for (const v of Object.keys(WEGE)) test(`Die Karte, ${v}: von Stuhl zu Stuhl zur Handtasche und zurück, ohne ein einziges Mal aufzufallen`, () => {
  const r = suche('iw-hose-karte', v, 1, WEGE[v]);
  assert.ok(r, 'es gibt einen sauberen Weg'); assert.equal(r.S.st.result, 'success'); assert.equal(r.S.st.regie.raus, 0); console.log(`  ${v}: ${sek(r.S.st)}, Pausen ${r.plan.map(x => x / 1000).join(' ')}`);
});

test('Die Karte: Beine zählen: im Sitzen, mit Tischtuch (nur kurz) und mit Speisekarte (nur im Stehen) sieht keiner etwas, sonst ist Viktor erwischt; fünfmal ist Hausverbot', () => {
  const S = spiel('iw-hose-karte', 'nord', 1), { st, u } = S, R = st.regie, k = st.enemies.find(e => e.type === 'iw-kellner');
  const vor = () => { Object.assign(k, { x: u.x + 2, y: u.y, dir: Math.PI, path: [], state: 'patrol', suspicion: 0, calmUntil: 0, waitUntil: st.time + 9000, waitDir: Math.PI }); };
  u.x = 30.5; u.y = 36.5; u.immuneUntil = 0; S.warte(700); assert.ok(R.platz, 'setzt sich auf den Hocker'); vor(); k.y = u.y; S.warte(3000); assert.equal(st.caught, 0);
  for (const [thing, extra] of [['tuch', { tuch: 9000 }], ['karte', {}]]) { u.x = 33.5; u.y = 37.5; u.path = []; R.platz = null; u.thing = thing; Object.assign(R, extra); S.warte(100); vor(); S.warte(2500); assert.equal(st.caught, 0, thing); }
  u.thing = 'tuch'; R.tuch = 1500; S.lauf(26, 37, 1, 4000); assert.equal(u.thing, null, 'das Tuch rutscht beim Gehen');
  for (let i = 1; i <= 5; i++) { S.warte(8000, () => !u.held && u.immuneUntil < st.time + 100); u.immuneUntil = 0; for (let n = 0; n < 200 && R.raus < i && !st.over; n++) { u.x = 33.5; u.y = 37.5; u.path = [{ x: 33, y: 37 }]; R.platz = null; vor(); S.takt(); } if (!st.over) assert.equal(R.raus, i); }
  assert.deepEqual([st.result, st.reason], ['fail', 'haus']);
});

test('Die Karte: wer erwischt wird, sitzt auf dem nächsten Stuhl und behält seinen Weg; mit der Karte knotet Hildegard das Tuch, dann stört sich keiner mehr; wer zu lange sitzt, wird bedient', () => {
  const S = spiel('iw-hose-karte', 'nord', 2), { st, u } = S, R = st.regie, h = S.obj('h')[0], k = st.enemies.find(e => e.type === 'iw-kellner');
  const vor = n => { for (let i = 0; i < n && !R.raus; i++) { u.path = [{ x: Math.floor(u.x), y: Math.floor(u.y) }]; R.platz = null; Object.assign(k, { x: u.x + 1.5, y: u.y, dir: Math.PI, state: 'patrol', calmUntil: 0 }); S.takt(); } };
  Object.assign(u, { x: 45.5, y: 34.5, immuneUntil: 0 }); vor(200); assert.equal(R.raus, 1); S.warte(6000); assert.ok(R.platz && Math.hypot(u.x - 45.5, u.y - 34.5) < 5, 'sitzt gleich nebenan, nicht vor der Tür'); assert.equal(st.over, false);
  R.raus = 0; Object.assign(u, { x: 66.5, y: 26.5, immuneUntil: 1e9 }); R.platz = null; S.nutze(h); assert.ok(R.karte && h.done && u.thing === 'tuch'); u.immuneUntil = 0; vor(200); assert.deepEqual([R.raus, R.karte, st.objective.done], [0, true, 1], 'mit Knoten sieht keiner Beine');
  const B = spiel('iw-hose-karte', 'nord', 2); B.u.x = 42.5; B.u.y = 35.5; B.u.immuneUntil = 0; B.warte(600); assert.ok(B.st.regie.platz); B.warte(19_000); assert.equal(B.st.regie.raus, 0, 'zwanzig Sekunden Ruhe'); B.warte(20_000, () => B.st.regie.raus > 0); assert.equal(B.st.regie.raus, 1, 'der Kellner nimmt die Bestellung auf');
});

const wagen = (S, R, u) => { const w = R.wagen.filter(q => q.folge.length && !q.schiebt && Math.abs(S.st.enemies[q.e].y - 14.5) > 2.5).sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0]; return w && Math.hypot(w.x - u.x, w.y - u.y) > 1.4 ? { type: 'move', unit: 0, to: { x: w.x, y: 15 } } : null; };
for (const v of ['eine', 'zwei']) test(`Die Wäsche, ${v}: aufschließen, Schrank, am unbewachten Wagen wühlen, mit der Hose hinaus`, () => {
  const S = spiel('iw-hose-flur', v, 1), { st, u } = S, R = st.regie, d = st.doors[0];
  assert.equal(u.thing, 'karte'); assert.ok(S.bis(() => ({ type: 'door', unit: 0, door: d.id }), () => !d.locked));
  S.nutze(S.obj('w')[0]); assert.ok(R.weiss); for (let i = 0; i < 6 && !st.over; i++) { S.bis(() => wagen(S, R, u), () => u.thing === 'hose', 400_000); assert.equal(u.thing, 'hose'); S.bis(() => ({ type: 'move', unit: 0, to: { x: 21, y: 24 } }), () => u.thing !== 'hose', 60_000); } // die Etagendame nimmt sie ihm vielleicht wieder ab
  assert.equal(st.result, 'success', `${st.reason}`); assert.ok(R.versucht >= (v === 'zwei' ? 4 : 3), 'die Hose liegt nie obenauf und nie im zuerst durchwühlten Wagen'); console.log(`  ${v}: ${sek(st)}, ${R.versucht} Säcke`);
});

test('Die Wäsche: Viktor darf auf dem Flur sein, aber nicht am Wagen; Erwischt heißt Hose zurück, viermal heißt Dusche', () => {
  const S = spiel('iw-hose-flur', 'eine', 1), { st, u } = S, R = st.regie, p = st.enemies.find(e => e.type === 'iw-putzkraft'), w = R.wagen[0];
  R.weiss = true; u.thing = null; w.x = 21; Object.assign(u, { x: 24.5, y: 13.5 }); for (let i = 0; i < 80; i++) { Object.assign(p, { x: 20, y: 13.5, dir: 0, state: 'patrol' }); S.takt(); } assert.equal(st.caught, 0, 'Gast auf dem Flur');
  const n = w.folge.length; u.thing = 'hose';
  for (let i = 1; i <= 4; i++) { S.warte(12_000, () => !u.held); for (let k = 0; k < 240 && R.erwischt < i && !st.over; k++) { Object.assign(p, { x: u.x - 2, y: u.y, dir: 0, state: p.state === 'talk' ? 'talk' : 'patrol', calmUntil: 0 }); if (u.immuneUntil > st.time) u.immuneUntil = 0; if (!u.thing) u.thing = 'leggings'; S.takt(); } if (i === 1) assert.ok(w.folge.includes('hose') && w.folge.length >= n, 'zurück im Sack'); }
  assert.deepEqual([st.result, st.reason], ['fail', 'dusche']);
});

// Teil 3: läuft einen der drei Wege, hält vor taktenden Sprengern und der Straßenreinigung, lüftet, föhnt, stellt sich den Kellnern in den Blick
const ROUTEN = {
  klinkerweg: [['x'], [82, 97], [81, 92], [84, 84], [92, 77], [101, 70], [103, 58], ['y'], [112, 55], [116, 49]],
  spa: [['x'], [82, 97], [81, 92], ['f', 87], [90, 74], [96, 60], [101, 50], [108, 48], [116, 49]],
  parkplatz: [['s'], [96, 111], [113, 109], [113, 101], [112, 92], ['s'], [116, 77], [121, 76], ['f', 120], [124, 69], [120, 65], [112, 61], [103, 58], ['y'], [112, 55], [116, 49]],
};
function heimweg(v, seed, route) {
  let zuletzt = -1e9; const gib = c => (S.st.time - zuletzt < 300 ? [] : (zuletzt = S.st.time, [c])); // nicht öfter tippen als ein Mensch
  const S = spiel('iw-hose-trocken', v, seed), { st, u } = S, R = st.regie, D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const Z = st.objs.filter(o => st.legend[o.ch].zone?.a).map(o => ({ o, x: o.x + 0.5, y: o.y + 0.5, ...st.legend[o.ch].zone })), naechst = (ch, x) => S.obj(ch).filter(q => x == null || q.x === x).sort((a, b) => D(a, u) - D(b, u))[0];
  const luft = () => { if (st.time >= R.duft && st.enemies.some(e => /kind|engl/.test(e.type) && !e.satt && st.time > e.cd && st.time >= e.flucht && D(e, u) < Math.min(radius(st), 4.5))) R.lueften = true; };
  const geh = (x, y, r = 1.2) => {
    const ende = st.time + 40_000; let p = [], ab = 0;
    while (!st.over && st.time < ende && Math.hypot(u.x - x - 0.5, u.y - y - 0.5) > r) {
      luft(); if (st.time >= ab) { ab = st.time + 400; p = findPath(st.w, st.h, (a, b) => st.walk.has(st.tiles[b * st.w + a]), Math.floor(u.x), Math.floor(u.y), x, y, 0) || []; }
      const vor = Z.find(q => !q.o.done && D(q, u) >= q.r + 0.1 && p.slice(0, 3).some(n => Math.hypot(n.x + 0.5 - q.x, n.y + 0.5 - q.y) < q.r + 0.1)), ph = vor ? (st.time + vor.offset) % (vor.a + vor.b) : 0, w = R.wagen;
      const wagen = !w.steht && D(w, u) > 3.3 && p.slice(0, 4).some(n => Math.hypot(n.x + 0.5 - w.x, n.y + 0.5 - w.y) < 5.5);
      S.takt((vor && ph > vor.a - 2600) || wagen ? (u.path.length ? [{ type: 'stop', unit: 0 }] : []) : !u.path.length && !u.held && !u.busy ? gib({ type: 'move', unit: 0, to: { x, y } }) : []);
    }
  };
  const foehn = () => { const f = naechst('f'); geh(f.x, f.y, 2); S.nutze(f, null, 20_000); };
  for (const [a, b] of ROUTEN[route]) { if (st.over) break; if (typeof a === 'string') { const o = naechst(a, b); geh(o.x, o.y, 2); S.nutze(o, null, 15_000); } else geh(a, b); if (st.meter > 0.6 && D(naechst('f'), u) < 16) foehn(); }
  const an = st.time;
  for (let i = 0; i < 6000 && !st.over; i++) {
    luft(); if (st.meter > (R.check === 4 ? 0.33 : 0.45)) { foehn(); continue; }
    const k = R.phase === 'auftritt' && st.enemies.find(e => e.type === 'iw-kellner' && !e.ja), z = k && { x: k.x + Math.cos(k.dir) * 1.7, y: k.y + Math.sin(k.dir) * 1.7 };
    S.takt(!k || k.schau > 0 ? [] : D(u, z) > 1.4 && !u.held ? (u.path.length ? [] : gib({ type: 'move', unit: 0, to: z })) : u.path.length ? [{ type: 'stop', unit: 0 }] : []);
  }
  return { S, st, R, an };
}
for (const v of ['rasen', 'kinder']) test(`Trocken bleiben, ${v}: mehrere Wege führen zum Il Palazzo und durch den Auftritt`, () => {
  const out = [];
  for (const route of ['klinkerweg', 'spa', 'parkplatz']) { const { st, R, an } = heimweg(v, 1, route); assert.equal(st.result, 'success', `${route}: ${st.reason}, durch ${R.durch}`); assert.deepEqual([st.objective.done, R.ja, R.check], [5, 3, 5]); assert.ok(st.time > 90_000, 'kein Spaziergang'); out.push(`${route} ${sek(st)} (an ${Math.round(an / 1000)} s, durch ${R.durch})`); }
  console.log(`  ${v}: ${out.join(' / ')}`);
});

test('Trocken bleiben, kinder: der Klinkerweg geht mit jedem Seed; beim Auftritt steht niemand in jemandem, zufriedene Kinder gehen an den Rand', () => {
  for (const seed of [2, 5, 8]) { const { st, R } = heimweg('kinder', seed, 'klinkerweg'); assert.equal(st.result, 'success', `Seed ${seed}: ${st.reason}, durch ${R.durch}`); assert.ok(R.durch <= 1); }
  const S = spiel('iw-hose-trocken', 'kinder', 1), { st, u } = S; Object.assign(u, { x: 116.5, y: 52.5, immuneUntil: 1e9 }); S.warte(200); const kinder = st.enemies.filter(e => e.type === 'iw-kind').slice(0, 4);
  kinder.forEach((e, i) => Object.assign(e, { x: 115.5 + i * 0.1, y: 54.5, cd: 1e9, satt: i < 2, path: [], patrol: [{ x: 115, y: 54, wait: 1e9 }], ziel: 0 })); S.warte(9000);
  for (const [i, a] of kinder.slice(2).entries()) for (const b of kinder.slice(3 + i)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 0.8, 'zwei Kinder übereinander'); assert.ok(kinder.slice(0, 2).every(e => e.y > 56 && e.x < 113), 'zufrieden heißt: am Rand');
});

test('Trocken bleiben: stur geradeaus ist die Hose dreimal durch; Trödeln schließt die Küche', () => {
  const S = spiel('iw-hose-trocken', 'rasen', 1); let raus = 0; for (let i = 0; i < 9000 && !S.st.over; i++) { S.takt(!S.u.path.length && !S.u.held ? [{ type: 'move', unit: 0, to: { x: 80, y: 97 } }] : []); raus = Math.max(raus, S.st.regie.durch); }
  assert.deepEqual([S.st.result, S.st.reason, raus], ['fail', 'meter', 3]);
  const Z = spiel('iw-hose-trocken', 'rasen', 1); Z.st.enemies.length = 0; Z.warte(500_000); assert.deepEqual([Z.st.result, Z.st.reason], ['fail', 'time']);
});

test('Trocken bleiben, Mittel gegen Wasser: Haupthahn, Gärtner, Schirm, Händetrockner, Eis und Dose', () => {
  const S = spiel('iw-hose-trocken', 'rasen', 1), { st, u } = S, R = st.regie, x = S.obj('x')[0], g = st.enemies.find(e => e.type === 'iw-gaertner'), spr = S.obj('3')[0]; st.enemies.splice(0, st.enemies.length, g);
  const in3 = () => Object.assign(u, { x: spr.x + 1.5, y: spr.y + 0.5, path: [], goal: null }); in3(); S.warte(1000); assert.ok(st.meter > 0.15, 'Dauerbetrieb macht nass');
  Object.assign(u, { x: x.x - 0.5, y: x.y + 0.5 }); S.nutze(x); assert.ok(R.zu.x && S.obj('1').every(o => o.done) && !S.obj('4')[0].done, 'nur der eigene Kreis ist zu'); in3(); const m = st.meter; S.warte(1500); assert.ok(st.meter <= m, 'kein Wasser');
  assert.ok(S.warte(90_000, () => !R.zu.x), 'der Gärtner dreht wieder auf'); assert.equal(x.done, false, 'der Hahn lässt sich wieder zudrehen');
  u.thing = 'schirm'; R.schirm = 0.75; st.meter = 0; in3(); S.warte(2500); assert.equal(st.meter, 0, 'der Schirm hält'); S.warte(3000); assert.ok(!u.thing && st.meter > 0, 'aber nicht ewig');
  const f = S.obj('f')[0]; st.meter = 0.9; Object.assign(u, { x: f.x + 0.5, y: f.y + 1.5 }); S.nutze(f); assert.ok(st.meter < 0.45); assert.ok(Math.hypot(R.cp.x - u.x, R.cp.y - u.y) < 0.1, 'Speicherpunkt');
  for (const [typ, thing] of [['iw-kind', 'eis'], ['iw-englaender', 'dose']]) { const K = spiel('iw-hose-trocken', 'kinder', 1), e = K.st.enemies.find(q => q.type.startsWith(typ)); K.st.enemies.splice(0, K.st.enemies.length, e); Object.assign(K.u, { x: 100.5, y: 80.5, thing }); Object.assign(e, { x: 102.5, y: 80.5 }); K.warte(3000, () => e.satt); assert.ok(e.satt && !K.u.thing && K.st.meter < 0.01, typ); }
});

test('Trocken bleiben, Lüften: vertreibt Kinder und Engländer, reicht mit nasser Hose weniger weit, lockt die Frau vom Spa; mit Abklingzeit', () => {
  const S = spiel('iw-hose-trocken', 'kinder', 1), { st, u } = S, R = st.regie, kind = st.enemies.find(e => e.type === 'iw-kind'), spa = st.enemies.find(e => e.type === 'iw-spadame'); st.enemies.splice(0, st.enemies.length, kind, spa);
  const stell = () => { Object.assign(u, { x: 98.5, y: 76.5, path: [], held: null }); Object.assign(kind, { x: 102.5, y: 77.5, flucht: 0, cd: 1e9 }); Object.assign(spa, { x: 98.5, y: 62.5, cd: 0 }); };
  st.meter = 0.9; assert.ok(radius(st) < 3); stell(); R.lueften = true; S.takt(); assert.equal(kind.flucht, 0, 'zu nass, reicht nicht bis zu ihm');
  st.meter = 0; stell(); R.lueften = true; S.takt(); assert.equal(kind.flucht, 0, 'Abklingzeit'); R.duft = 0; R.faehrte = 0; stell(); S.warte(300); assert.ok(!spa.jagt, 'aus der Ferne riecht sie nichts');
  R.lueften = true; S.takt(); assert.ok(kind.flucht > st.time); const d = Math.hypot(kind.x - u.x, kind.y - u.y); S.warte(3000); assert.ok(Math.hypot(kind.x - u.x, kind.y - u.y) > d + 2, 'läuft weg'); assert.ok(spa.jagt, 'die Frau vom Spa hat die Spur');
  st.meter = 0; assert.ok(S.warte(20_000, () => st.meter > 0.2), 'und braust ihn ab');
  const p = m => m.regie.tipp; S.st.regie.knopf = { x: 40, y: 500 }; assert.equal(p(st.mission)(45, 505, st), true); assert.equal(R.lueften, true, 'der Knopf lüftet'); R.zeiger = [{ x: 200, y: 60, zu: { x: 117, y: 49, genau: true } }]; assert.equal(p(st.mission)(200, 60, st), null, 'daneben tippt niemand auf Lüften');
});

test('Der Auftritt: Kellner müssen die trockene Hose im Stehen sehen, nasse zählt nicht, Überzeugte fangen Kinder ab, der Oberkellner prüft fünfmal', () => {
  const S = spiel('iw-hose-trocken', 'rasen', 1), { st, u } = S, R = st.regie, K = st.enemies.filter(e => e.type === 'iw-kellner'); st.enemies.splice(0, st.enemies.length, ...K); K.forEach((e, i) => { e.i = i; });
  Object.assign(u, { x: 113.5, y: 53.5 }); S.warte(200); assert.equal(R.phase, 'auftritt');
  const vor = (e, m) => { const y = e === K[2] ? -2 : 2; Object.assign(e, { dir: y < 0 ? -Math.PI / 2 : Math.PI / 2, path: [], goal: null, waitUntil: st.time + 60_000, waitDir: null }); st.meter = m; Object.assign(u, { x: e.x, y: e.y + y, path: [] }); };
  vor(K[0], 0.7); S.warte(5000); assert.ok(!K[0].ja, 'nass überzeugt niemanden'); vor(K[0], 0); S.warte(4500); assert.ok(K[0].ja && st.objective.done === 1 + R.ja);
  for (const e of K.slice(1)) { vor(e, 0); S.warte(4500); } assert.equal(R.ja, 3); assert.equal(R.phase, 'ober'); assert.ok(st.enemies.filter(e => e.type === 'iw-kind').length === 2, 'der erste Sturm');
  Object.assign(u, { x: 117.5, y: 49.5 }); S.warte(25_000, () => K.some(e => e.hilft)); assert.ok(K.some(e => e.hilft), 'ein Kellner fängt ab');
  for (let i = 0; i < 1400 && !st.over; i++) { st.meter = 0; for (const e of st.enemies) if (e.type === 'iw-kind') e.satt = true; S.takt(); } assert.equal(st.result, 'success'); assert.equal(R.check, 5);
});

test('Die Karte zeigt im Bild, was zählt: im Kegel mit nackten Beinen rot mit Bermuda in der Gedankenblase, mit Deckung grün, beim Erwischen Bermuda gegen Hose', async () => {
  const { fakeG } = await import('./hilfe.mjs'), S = spiel('iw-hose-karte', 'nord', 1), { st, u } = S, k = st.enemies.find(e => e.type === 'iw-kellner'), nichts = () => {};
  const male = () => { const bilder = [], farben = [], g = fakeG(), G = new Proxy(g, { set(t, a, v) { if (a === 'fillStyle' || a === 'strokeStyle') farben.push(v); t[a] = v; return true; } }); const V = { g: G, TILE: 32, img: x => x, sprite: x => bilder.push(x), bar: nichts, label: nichts, pos: e => e, upos: q => q, rt: 1, gt: 1, feld: { x0: 0, y0: 0, x1: 1, y1: 1 } }; for (const e of ['figuren', 'oben']) st.mission.regie.male(e, st, V); return { bilder: bilder.map(b => b.split('/').pop()), farben }; };
  st.enemies.splice(0, st.enemies.length, k, st.enemies.find(e => e.type === 'hildegard')); k.i = 0; Object.assign(u, { x: 33.5, y: 37.5, immuneUntil: 1e9 }); Object.assign(k, { x: 36.5, y: 37.5, dir: Math.PI, path: [], waitUntil: 1e9 }); st.regie.deckung = null;
  let b = male(); assert.ok(b.bilder.includes('beine-kurz.png') && b.bilder.includes('bermuda.png'), 'an den Beinen und in der Blase'); assert.ok(b.farben.includes('#E0634C'));
  st.regie.deckung = 'karte'; b = male(); assert.ok(b.bilder.includes('speisekarte.png') && b.farben.includes('#5BB55A') && !b.farben.includes('#E0634C'));
  st.regie.deckung = null; k.dir = 0; b = male(); assert.ok(b.bilder.includes('beine-kurz.png') && !b.bilder.includes('bermuda.png'), 'schaut keiner, keine Blase');
  u.held = { until: 1e9, by: 0, beine: true }; b = male(); assert.ok(b.bilder.includes('hose.png'), 'Erwischt: das nicht, das ja');
});
