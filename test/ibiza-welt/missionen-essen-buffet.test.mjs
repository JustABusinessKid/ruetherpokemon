// „Buffet um sechs“: Durchlauf je Variante mit der echten Engine, die vier Macken, der Nutzen im Gefolge, Fehlschlag, Buchung in der Welt
import test from 'node:test';
import { assert, spiel, sek } from './missionen-essen-hilfe.mjs';

const nah = (S, e, ok, ms = 60_000) => S.bis(() => (Math.hypot(e.x - S.u.x, e.y - S.u.y) > 1.4 ? { type: 'move', unit: 0, to: { x: e.x, y: e.y } } : null), ok, ms);
function runde(variante, seed) {
  const S = spiel('iw-buffet', variante, seed), { st, u } = S, R = st.regie, L = R.L;
  const hol = id => assert.ok(nah(S, L[id].e, () => L[id].wie === 'folgt') || st.over, `${id} kommt nicht mit`);
  const heim = () => { for (let i = 0; i < 40 && !st.over; i++) { const h = Object.keys(L).find(k => L[k].wie === 'haengt'); if (h) { hol(h); continue; } if (!R.zug.length) break; S.lauf(48, 58, 1.5, 4000); if (Math.hypot(u.x - 48.5, u.y - 58.5) < 2.5) S.warte(1500); } };
  S.nutze(S.obj('s')[0]); hol('ramona'); heim();
  S.nutze(S.obj('b')[0]); hol('christian');
  if (variante === 'abend') { hol('viktor'); for (const [x, y] of [[60, 113], [67, 100], [66, 90], [62, 70]]) S.lauf(x, y, 2, 30_000); }
  heim();
  if (variante === 'bus') { hol('viktor'); heim(); }
  S.nutze(S.obj('r')[0]); hol('micha'); heim(); heim();
  return S;
}

for (const v of ['abend', 'bus']) test(`Buffet um sechs, ${v}: der Bot bringt alle vier an den Tisch, bevor der Nachtisch weg ist`, () => {
  const out = [];
  for (const seed of [7, 1, 2]) { const { st } = runde(v, seed); assert.equal(st.result, 'success', `Seed ${seed}: ${st.reason} nach ${sek(st)}`); assert.ok(st.regie.portionen >= 5); assert.ok(st.time > 150_000, 'nicht zu kurz'); out.push(`${sek(st)}, noch ${st.regie.portionen}`); }
  console.log(`  ${v}: ${out.join(' / ')}`);
});

test('Buffet: wer nichts tut, verliert den Nachtisch, und jede Portion hat einen Esser, der sie wegträgt', () => {
  const S = spiel('iw-buffet', 'abend', 7), { st } = S, R = st.regie; let weg = 0, traeger = 0;
  while (!st.over && st.time < 900_000) { const p = R.portionen, vor = new Set(st.enemies.filter(e => e.hat)); S.takt(); if (R.portionen < p) { weg += p - R.portionen; traeger += st.enemies.filter(e => e.hat && !vor.has(e)).length; } }
  assert.deepEqual([st.result, st.reason], ['fail', 'leer']); assert.equal(weg, traeger); assert.ok(st.time > 240_000, 'genug Zeit');
});

test('Buffet: jeder hat seinen Grund: ohne Dose, Router, Schild und Ausredenlassen kommt keiner mit', () => {
  const S = spiel('iw-buffet', 'abend', 1), { st, u } = S, L = st.regie.L;
  const bei = id => { u.x = L[id].e.x + 1; u.y = L[id].e.y; u.path = []; u.immuneUntil = 1e9; };
  for (const id of ['christian', 'micha', 'ramona']) { bei(id); S.warte(3000); assert.equal(L[id].wie, 'sitzt', id); assert.ok(L[id].gefragt); }
  bei('viktor'); S.warte(4000); assert.equal(L.viktor.wie, 'sitzt', 'er ist noch nicht fertig'); S.warte(4500); assert.equal(L.viktor.wie, 'folgt', 'ausgeredet');
  bei('christian'); u.thing = 'dose'; S.warte(300); assert.equal(L.christian.wie, 'folgt'); assert.equal(u.thing, null, 'die Dose hat er');
});

test('Buffet: Macken unterwegs: Christian bleibt mit leerer Dose an der Bar hängen, Viktor betritt kein nasses Feld, Micha bleibt im Netz, Ramona kauft', () => {
  const neu = (id, x, y) => { const S = spiel('iw-buffet', 'abend', 2), m = S.st.regie.L[id]; Object.assign(m, { wie: 'folgt', frei: 0, bis: 0 }); m.e.x = x; m.e.y = y; S.st.regie.zug.push(id); S.u.x = x + 1; S.u.y = y; S.u.immuneUntil = 1e9; return { S, m }; };
  const bar = neu('christian', 51.5, 119.5); bar.S.warte(500); assert.deepEqual([bar.m.wie, bar.m.was], ['haengt', 'Bossa']);
  bar.S.warte(2500); bar.S.u.x = bar.m.e.x + 1; bar.S.u.y = bar.m.e.y; bar.S.warte(1500); assert.equal(bar.m.wie, 'folgt', 'danebenstehen holt ihn zurück'); bar.S.warte(500); assert.equal(bar.m.wie, 'folgt', 'und die Bar hat kurz Pause');
  const voll = neu('christian', 51.5, 119.5); voll.m.bis = 1e9; voll.S.warte(500); assert.equal(voll.m.wie, 'folgt', 'mit voller Dose ist ihm die Bar egal');
  const netz = neu('micha', 60.5, 74.5); netz.S.warte(500); assert.equal(netz.m.was, 'Empfang!');
  const shop = neu('ramona', 60.5, 70.5), v = shop.S.st.enemies.find(e => e.type === 'iw-verkaeufer'); v.x = 62.5; v.y = 68.5; shop.S.warte(300); assert.equal(shop.m.was, 'Kauft ein!');
  const nass = neu('viktor', 64.5, 104.5), { st, u } = nass.S; let imNassen = 0; nass.S.lauf(60, 100, 1.2, 12_000);
  for (let i = 0; i < 160; i++) { nass.S.takt(); if (st.regie.nass[Math.floor(nass.m.e.y) * st.w + Math.floor(nass.m.e.x)]) imNassen++; }
  assert.equal(imNassen, 0); assert.ok(Math.hypot(u.x - nass.m.e.x, u.y - nass.m.e.y) > 1.5 || nass.m.wie === 'haengt', 'Hildegard steht am Becken, Viktor nicht');
});

test('Buffet: Nutzen im Gefolge: Viktor vertreibt Esser ohne Nachtisch, Christian stellt Engländer mit einer Dose ruhig; die Glocke lockt sie weg', () => {
  const S = spiel('iw-buffet', 'abend', 3), { st, u } = S, L = st.regie.L, E = st.enemies.filter(e => e.type.startsWith('iw-englaender'));
  Object.assign(L.christian, { wie: 'folgt', frei: 1e9, bis: 1e9 }); st.regie.zug.push('christian'); u.immuneUntil = 1e9;
  u.x = 60.5; u.y = 72.5; L.christian.e.x = 61.5; L.christian.e.y = 72.5; E[0].x = 62.5; E[0].y = 73.5; E[0].state = 'patrol'; S.warte(300);
  assert.ok(E[0].dose > st.time); const [x, y] = [E[0].x, E[0].y]; S.warte(10_000); assert.ok(Math.hypot(E[0].x - x, E[0].y - y) < 0.1, 'er bleibt stehen und trinkt');
  Object.assign(L.viktor, { wie: 'folgt', frei: 1e9 }); st.regie.zug.push('viktor'); L.viktor.e.x = 60.5; L.viktor.e.y = 73.5; E[1].x = 61.5; E[1].y = 74.5; Object.assign(E[1], { wp: 1, hat: null, state: 'patrol', path: [] }); S.warte(200); assert.equal(E[1].wp % 2, 0, 'dreht um zum Pool');
  const G = spiel('iw-buffet', 'abend', 3), g = G.obj('k')[0]; G.u.immuneUntil = 1e9; G.u.x = g.x + 1.5; G.u.y = g.y + 0.5; G.nutze(g); G.warte(2000);
  assert.ok(G.st.enemies.filter(e => e.type.startsWith('iw-englaender') && e.state === 'distracted').length >= 3, 'alle laufen zur Happy Hour');
});
