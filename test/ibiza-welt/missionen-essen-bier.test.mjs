// „Nur noch Bier“: Durchlauf je Variante, das leere Fass, alle Hebel (Lockbier, Fußball, Dose), Schlange, Polonaise
import test from 'node:test';
import { assert, spiel, sek } from './missionen-essen-hilfe.mjs';

const E = st => st.enemies.filter(e => e.wie);
function runde(v, seed) {
  const S = spiel('iw-bier', v, seed), { st, u } = S, R = st.regie, h = S.obj('h')[0], offen = () => Object.values(R.L).filter(m => m.n < m.will);
  for (let t = 0; t < 40 && !st.over; t++) {
    const rest = offen().reduce((a, m) => a + m.will - m.n, 0);
    for (let k = 0; k < 12 && !st.over && R.tablett < Math.min(4, rest || 1) && !R.eigenes; k++) S.nutze(h, null, 20_000);
    while (R.tablett && offen().length && !st.over) { const m = offen().sort((a, b) => Math.hypot(a.e.x - u.x, a.e.y - u.y) - Math.hypot(b.e.x - u.x, b.e.y - u.y))[0], n = m.n; S.bis(() => ({ type: 'move', unit: 0, to: { x: m.e.x, y: m.e.y } }), () => m.n > n || !R.tablett, 20_000); }
  }
  return S;
}
for (const v of ['fruehschoppen', 'polonaise']) test(`Nur noch Bier, ${v}: zwanzig Krüge für die Familie, einer für Christian, bevor das Fass leer ist`, () => {
  const out = [];
  for (const seed of [7, 1, 2]) { const { st } = runde(v, seed); assert.equal(st.result, 'success', `Seed ${seed}: ${st.reason}, Fass ${st.regie.fass}`); assert.deepEqual([st.objective.done, st.objective.total], [21, 21]); assert.ok(st.time > 140_000); out.push(`${sek(st)}, Fass ${st.regie.fass}`); }
  console.log(`  ${v}: ${out.join(' / ')}`);
});

test('Bier: ohne Christian trinken die Engländer das Fass allein leer; jeder Krug hat einen Abnehmer', () => {
  for (const v of ['fruehschoppen', 'polonaise']) { const S = spiel('iw-bier', v, 7); S.warte(900_000); assert.deepEqual([S.st.result, S.st.reason], ['fail', 'leer'], v); assert.ok(S.st.time > 240_000 && S.st.time < 600_000, `${v}: ${sek(S.st)}`); }
});

test('Bier: Lockbier zieht alle in der Nähe an, Fußball hält sie an und macht danach alle durstig, eine Dose nimmt einen aus dem Spiel', () => {
  const S = spiel('iw-bier', 'fruehschoppen', 1), { st, u } = S, R = st.regie, l = S.obj('l')[2]; S.warte(9000);
  u.x = l.x + 1.5; u.y = l.y + 0.5; R.tablett = 0; S.nutze(l); assert.equal(R.lock, null, 'ohne Krug kein Lockbier'); R.tablett = 2; S.warte(300); S.nutze(l); assert.ok(R.lock && R.tablett === 1);
  S.warte(5000); assert.ok(E(st).filter(e => Math.hypot(e.x - l.x - 0.5, e.y - l.y - 0.5) < 3).length >= 3, 'Gedränge am Stehtisch');
  const F2 = spiel('iw-bier', 'fruehschoppen', 1), f = F2.obj('f')[0]; F2.warte(20_000); F2.u.x = f.x + 0.5; F2.u.y = f.y + 1.5; F2.nutze(f); const vorher = F2.st.regie.fass, wo = E(F2.st).map(e => `${e.x},${e.y}`).join(); F2.warte(6000); assert.equal(F2.st.regie.fass, vorher, 'keiner zapft'); assert.equal(E(F2.st).map(e => `${e.x},${e.y}`).join(), wo, 'keiner läuft'); F2.warte(12_000); assert.ok(E(F2.st).filter(e => e.wie !== 'trinkt').length >= 5, 'nach dem Tor wollen alle ein neues');
  const D = spiel('iw-bier', 'fruehschoppen', 1), e = E(D.st)[0]; D.u.thing = 'dose'; D.u.x = e.x + 1; D.u.y = e.y; D.warte(200); assert.equal(e.wie, 'satt'); D.warte(60_000); assert.equal(e.wie, 'satt', 'eine Minute Ruhe');
});

test('Bier: Rempler kosten einen Krug, Vordrängeln das Tablett, die Polonaise nimmt Christian mit', () => {
  const S = spiel('iw-bier', 'fruehschoppen', 2), { st, u } = S, R = st.regie, e = E(st)[0]; R.tablett = 3; u.x = 15.5; u.y = 12.5; Object.assign(e, { wie: 'geht', nr: 1, x: 15.7, y: 12.5 }); u.path = [{ x: 16, y: 12 }]; S.takt(); assert.equal(R.tablett, 2);
  const V = spiel('iw-bier', 'fruehschoppen', 2), h = V.obj('h')[0]; V.u.x = 6.5; V.u.y = 4.5; E(V.st).forEach((q, i) => Object.assign(q, { wie: 'geht', nr: i })); V.warte(9000); V.st.meter = 0.95; V.st.regie.tablett = 2; V.nutze(h); assert.equal(V.st.regie.tablett, 0); assert.ok(V.u.held);
  const P = spiel('iw-bier', 'polonaise', 2), K = P.st.regie.kette; assert.equal(K.length, 5); P.warte(15_000); P.warte(30_000, () => K[0].path.length > 7); P.u.x = K[0].x + 0.4; P.u.y = K[0].y; P.st.regie.tablett = 2; P.warte(200, () => !!P.u.held); assert.ok(P.u.held); assert.equal(P.st.regie.tablett, 1); const x0 = P.u.x, y0 = P.u.y; assert.ok(P.warte(2500, () => Math.hypot(P.u.x - x0, P.u.y - y0) > 0.8), 'tanzt mit');
});
