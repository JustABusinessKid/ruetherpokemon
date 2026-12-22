// „Lange Hose Pflicht“, drei Abschnitte: sauberer Weg je Variante (Suche), Kniffe, Fehlschläge
import test from 'node:test';
import { assert, spiel, suche, sek } from './missionen-essen-hilfe.mjs';
import { findPath } from '../../js/quest/path.js';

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

test('Die Karte: Beine zählen: im Sitzen, mit Tischtuch (nur kurz) und mit Speisekarte (nur im Stehen) sieht keiner etwas, sonst fliegt Viktor raus; fünfmal ist Hausverbot', () => {
  const S = spiel('iw-hose-karte', 'nord', 1), { st, u } = S, R = st.regie, k = st.enemies.find(e => e.type === 'iw-kellner');
  const vor = () => { Object.assign(k, { x: u.x + 2, y: u.y, dir: Math.PI, path: [], state: 'patrol', suspicion: 0, calmUntil: 0, waitUntil: st.time + 9000, waitDir: Math.PI }); };
  u.x = 30.5; u.y = 36.5; u.immuneUntil = 0; S.warte(700); assert.ok(R.platz, 'setzt sich auf den Hocker'); vor(); k.y = u.y; S.warte(3000); assert.equal(st.caught, 0);
  for (const [thing, extra] of [['tuch', { tuch: 9000 }], ['karte', {}]]) { u.x = 33.5; u.y = 37.5; u.path = []; R.platz = null; u.thing = thing; Object.assign(R, extra); S.warte(100); vor(); S.warte(2500); assert.equal(st.caught, 0, thing); }
  u.thing = 'tuch'; R.tuch = 1500; S.lauf(26, 37, 1, 4000); assert.equal(u.thing, null, 'das Tuch rutscht beim Gehen');
  for (let i = 1; i <= 5; i++) { S.warte(8000, () => !u.held && u.immuneUntil < st.time + 100); u.immuneUntil = 0; for (let n = 0; n < 200 && R.raus < i && !st.over; n++) { u.x = 33.5; u.y = 37.5; u.path = [{ x: 33, y: 37 }]; R.platz = null; vor(); S.takt(); } if (!st.over) assert.equal(R.raus, i); }
  assert.deepEqual([st.result, st.reason], ['fail', 'haus']);
});

test('Die Karte: wer mit der Zimmerkarte erwischt wird, muss sie noch einmal holen; wer zu lange sitzt, wird bedient', () => {
  const S = spiel('iw-hose-karte', 'nord', 2), { st, u } = S, R = st.regie, h = S.obj('h')[0], k = st.enemies.find(e => e.type === 'iw-kellner');
  u.x = 66.5; u.y = 26.5; u.immuneUntil = 1e9; S.nutze(h); assert.ok(R.karte && h.done); u.immuneUntil = 0; R.platz = null;
  for (let n = 0; n < 200 && !R.raus; n++) { u.path = [{ x: Math.floor(u.x), y: Math.floor(u.y) }]; Object.assign(k, { x: u.x + 1.5, y: u.y, dir: Math.PI, state: 'patrol', calmUntil: 0 }); S.takt(); }
  assert.deepEqual([R.karte, h.done, st.objective.done], [false, false, 0]); S.warte(4000); assert.ok(Math.hypot(u.x - 28.5, u.y - 37.5) < 1.5, 'steht wieder vor der Tür');
  const B = spiel('iw-hose-karte', 'nord', 2); B.u.x = 42.5; B.u.y = 35.5; B.u.immuneUntil = 0; B.warte(600); assert.ok(B.st.regie.platz); B.warte(20_000, () => B.st.regie.raus > 0); assert.equal(B.st.regie.raus, 1, 'der Kellner nimmt die Bestellung auf');
});

const wagen = (S, R, u) => { const w = R.wagen.filter(q => q.folge.length && !q.schiebt && Math.abs(S.st.enemies[q.e].y - 14.5) > 2.5).sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0]; return w && Math.hypot(w.x - u.x, w.y - u.y) > 1.4 ? { type: 'move', unit: 0, to: { x: w.x, y: 15 } } : null; };
for (const v of ['eine', 'zwei']) test(`Die Wäsche, ${v}: aufschließen, Schrank, am unbewachten Wagen wühlen, mit der Hose hinaus`, () => {
  const S = spiel('iw-hose-flur', v, 1), { st, u } = S, R = st.regie, d = st.doors[0];
  assert.equal(u.thing, 'karte'); assert.ok(S.bis(() => ({ type: 'door', unit: 0, door: d.id }), () => !d.locked));
  S.nutze(S.obj('w')[0]); assert.ok(R.weiss); S.bis(() => wagen(S, R, u), () => u.thing === 'hose', 400_000); assert.equal(u.thing, 'hose'); S.bis(() => ({ type: 'move', unit: 0, to: { x: 21, y: 24 } }), () => false, 60_000);
  assert.equal(st.result, 'success', `${st.reason}`); assert.ok(R.versucht >= 2, 'die Hose liegt nie zuoberst'); console.log(`  ${v}: ${sek(st)}, ${R.versucht} Säcke`);
});

test('Die Wäsche: Viktor darf auf dem Flur sein, aber nicht am Wagen; Erwischt heißt Hose zurück, viermal heißt Dusche', () => {
  const S = spiel('iw-hose-flur', 'eine', 1), { st, u } = S, R = st.regie, p = st.enemies.find(e => e.type === 'iw-putzkraft'), w = R.wagen[0];
  R.weiss = true; u.thing = null; w.x = 21; Object.assign(u, { x: 24.5, y: 13.5 }); for (let i = 0; i < 80; i++) { Object.assign(p, { x: 20, y: 13.5, dir: 0, state: 'patrol' }); S.takt(); } assert.equal(st.caught, 0, 'Gast auf dem Flur');
  const n = w.folge.length; u.thing = 'hose';
  for (let i = 1; i <= 4; i++) { S.warte(12_000, () => !u.held); for (let k = 0; k < 240 && R.erwischt < i && !st.over; k++) { Object.assign(p, { x: u.x - 2, y: u.y, dir: 0, state: p.state === 'talk' ? 'talk' : 'patrol', calmUntil: 0 }); if (u.immuneUntil > st.time) u.immuneUntil = 0; if (!u.thing) u.thing = 'leggings'; S.takt(); } if (i === 1) assert.ok(w.folge.includes('hose') && w.folge.length >= n, 'zurück im Sack'); }
  assert.deepEqual([st.result, st.reason], ['fail', 'dusche']);
});

// geht den Weg entlang und hält vor jedem Sprengerkreis, bis der gerade ausgegangen ist
function trocken(v, seed, mit) {
  const S = spiel('iw-hose-trocken', v, seed), { st, u } = S; if (mit) S.nutze(S.obj(mit)[0]);
  const Z = st.objs.filter(o => st.legend[o.ch].zone).map(o => ({ x: o.x + 0.5, y: o.y + 0.5, ...st.legend[o.ch].zone }));
  while (!st.over) {
    const drin = q => Math.hypot(q.x - u.x, q.y - u.y) < q.r + 0.1, p = findPath(st.w, st.h, (a, b) => st.walk.has(st.tiles[b * st.w + a]), Math.floor(u.x), Math.floor(u.y), 117, 52, 0) || [];
    const vor = Z.find(q => !drin(q) && p.slice(0, 2).some(n => Math.hypot(n.x + 0.5 - q.x, n.y + 0.5 - q.y) < q.r + 0.1)), ph = vor ? (st.time + (vor.offset || 0)) % (vor.a + vor.b) : 0;
    S.takt(vor && ph > vor.a - 2600 ? (u.path.length ? [{ type: 'stop', unit: 0 }] : []) : !u.path.length && !u.held && !u.busy ? [{ type: 'move', unit: 0, to: { x: 117, y: 52 } }] : []);
  }
  return S;
}
for (const v of ['rasen', 'kinder']) test(`Trocken bleiben, ${v}: wer die Sprenger abwartet, kommt trocken genug an`, () => {
  const { st } = trocken(v, 1); assert.equal(st.result, 'success', `${st.reason} ${st.meter}`); assert.ok(st.time < 150_000); console.log(`  ${v}: ${sek(st)}, nass ${st.meter.toFixed(2)}`);
});
test('Trocken bleiben: stur geradeaus ist die Hose durch; Trödeln schließt die Küche; Eis und Dose machen Freunde, der Händetrockner hilft', () => {
  const S = spiel('iw-hose-trocken', 'rasen', 1); S.bis(() => ({ type: 'move', unit: 0, to: { x: 117, y: 52 } }), () => false, 190_000); assert.deepEqual([S.st.result, S.st.reason], ['fail', 'meter']);
  const Z = spiel('iw-hose-trocken', 'rasen', 1); Z.warte(210_000); assert.deepEqual([Z.st.result, Z.st.reason], ['fail', 'time']);
  const K = spiel('iw-hose-trocken', 'kinder', 1), kind = K.st.enemies.find(e => e.type === 'iw-kind'); Object.assign(K.u, { x: 100.5, y: 80.5, thing: 'eis' }); kind.x = 102.5; kind.y = 80.5; K.warte(1500, () => kind.satt); assert.ok(kind.satt && K.u.thing === null && K.st.meter < 0.01);
  const E = K.st.enemies.find(e => e.type.startsWith('iw-englaender')); K.u.thing = null; Object.assign(E, { x: K.u.x + 2, y: K.u.y }); K.warte(3000, () => K.st.meter > 0.2); assert.ok(K.st.meter > 0.2, 'umarmt mit vollem Krug');
  K.st.meter = 0.9; const f = K.obj('f')[0]; Object.assign(K.u, { x: f.x + 1.5, y: f.y + 0.5, held: null }); K.st.enemies.length = 0; K.nutze(f); assert.ok(K.st.meter < 0.45);
});
