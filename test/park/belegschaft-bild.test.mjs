// Paket belegschaft, bild.js und reden.js: Die Leute der Simulation stehen als Figuren da, gehen durch Türen, reden und merken sich etwas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, KARTEN, fakeG } from './hilfe.mjs';
import * as F from '../../js/ibiza/figuren.js';
import { REG } from '../../js/ibiza/kern.js';
import { setSimulation, park } from '../../js/park/simwelt.js';
import { lage, WER, POOL } from '../../js/park/belegschaft/bild.js';
import { lage as auskunft } from '../../js/park/belegschaft/reden.js';
import { clean, mein } from '../../js/park/belegschaft/stand.js';
import { S } from '../../js/park/belegschaft/stellen.js';

function hin(karte, zeit, x, y) {
  const T = testWelt(), g = KARTEN[karte].layouts[0].gate; T.welt.stelle({ zeit }); const v = T.view(karte, x ?? g[0] + 0.5, y ?? g[1] + 0.5); v.st.objs = []; v.st.legend = {};
  T.bild = ms => { T.e.t += ms; const r = { x0: v.u.x - 9, y0: v.u.y - 14, x1: v.u.x + 9, y1: v.u.y + 14 }; for (const e of ['boden', 'figuren']) v.ebene.male(e, fakeG(), r, T.e.t); T.welt.takt(16); };
  T.v = v; T.bild(16); T.bild(16); return T;
}
const wo = (T, a) => F.stand(T.welt.figuren, a.fig, T.welt.lage);
const sprich = (T, a) => { const p = wo(T, a); T.v.u.x = p.x + 1; T.v.u.y = p.y; T.bild(16); T.welt.tipp(p.x, p.y - 0.4); T.bild(16); if (T.welt.blatt?.name !== a.fig.def.name && T.welt.blatt) nimm(T, new RegExp(a.fig.def.name)); return T.welt.blatt; };
const nimm = (T, r) => { const i = T.welt.blatt.wahl.findIndex(o => r.test(o.text)); assert.ok(i >= 0, `${r} fehlt: ${T.welt.blatt.wahl.map(o => o.text)}`); T.welt.waehle(i); return T.welt.blatt?.text || ''; };

test('Mittags im Kesselhaus: Jeder steht an seinem Platz, in der Kleidung seiner Welt, keiner auf einem anderen', () => {
  const T = hin('park-kesselhaus', '12:00'), M = lage(); assert.ok(M.an.size >= 6, `${M.an.size} Leute`);
  const da = F.sichtbar(T.welt.figuren, T.welt.lage, 'park-kesselhaus', null, { n: 0 });
  for (const a of M.an.values()) { const p = wo(T, a); assert.ok(Math.hypot(p.x - a.q.x, p.y - a.q.y) < 0.6); assert.ok(a.e.als.teile.length > 3); assert.ok(/^\S+ \S+$/.test(a.fig.def.name)); }
  da.forEach((a, i) => da.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y) > 0.4, `${a.fig.def.id} und ${b.fig.def.id} stehen aufeinander`)));
  assert.equal(M.an.size + M.geher.length + M.frei.length, POOL);
});
test('Frühschicht: Um halb sieben sind die Umkleiden voll, dann gehen alle hinaus', () => {
  const T = hin('park-gaenge', '06:33', 358.5, 380.5), M = lage(); assert.ok(M.an.size > 60, `${M.an.size} in den Umkleiden`);
  assert.ok([...M.an.values()].some(a => a.q.rolle === 'zieht sich um' && a.q.p.kleid !== 'zivil'));
  let ging = 0; for (let i = 0; i < 90; i++) { T.bild(400); ging = Math.max(ging, M.geher.length); }
  assert.ok(ging > 10, `${ging} gehen zur Tür`); assert.equal(lage().an.size + lage().geher.length + lage().frei.length, POOL);
});
test('Ein Gespräch: Name, Auskunft aus der Simulation, Lob einmal am Tag je Station, und beim nächsten Mal kennt man sich', () => {
  const T = hin('park-kesselhaus', '12:00'), a = [...lage().an.values()].find(q => q.q.p.status === 'dienst' && q.q.fest), k = T.welt.kontext(), b = sprich(T, a);
  assert.equal(b?.name, a.fig.def.name); const p = WER.get(a.fig.def.id);
  assert.match(nimm(T, /Wie läuft/), /Essen heute|zu\./);
  const vor = T.welt.stand.ruf.personal || 0; nimm(T, /Gute Arbeit/); assert.equal(T.welt.stand.ruf.personal, vor + 1); assert.equal(mein(k).lob[p.station], T.welt.lage.tag);
  assert.ok(!T.welt.blatt.wahl.some(o => /Gute Arbeit/.test(o.text)), 'das zweite Lob am selben Tag zählt nicht');
  assert.ok(nimm(T, /wer bist du/i).includes(p.ganz)); assert.ok(mein(k).kennt[p.id] != null); T.welt.zu();
  T.bild(300); assert.ok(a.fig.lokal, 'nach dem Gespräch arbeitet er weiter');
});
test('Jede Station kann sagen, was bei ihr los ist, zu jeder Tageszeit', () => {
  const T = testWelt(); T.view();
  for (const zeit of ['07:10', '12:00', '19:40', '23:40']) { T.welt.stelle({ zeit }); T.vor(0); const k = T.welt.kontext(); for (const id of Object.keys(S)) { const t = auskunft(k, id); assert.ok(t && !/undefined|NaN|null|\.\.|  /.test(t), `${zeit} ${id}: ${t}`); } }
});
test('Ein Tag im Park: keine Figur geht verloren, keine bleibt nach dem Kartenwechsel stehen', () => {
  const T = hin('park', '08:55', 280.5, 400.5); for (let i = 0; i < 200; i++) { T.v.u.y -= 0.6; T.bild(300); const M = lage(); assert.equal(M.an.size + M.geher.length + M.frei.length, POOL); }
  T.view('park-kantine', ...KARTEN['park-kantine'].layouts[0].gate); T.welt.takt(16);
  assert.equal(F.sichtbar(T.welt.figuren, T.welt.lage, 'park', null, { n: 0 }).filter(o => o.fig.def.pool).length, 0);
});
test('Ohne Simulation steht einfach keiner da; ein kaputter Stand wird geputzt', () => {
  setSimulation(null); try { const T = hin('park-kesselhaus', '12:00'); assert.equal(lage().an.size, 0); assert.equal(park(T.welt.kontext()), null); } finally { setSimulation(); }
  assert.deepEqual(clean({ lob: { kesselhaus: 3, quatsch: 4, dive: 'x' }, kennt: { 'kesselhaus:frueh:1': 2, '<b>': 1 }, hilfe: 7 }), { lob: { kesselhaus: 3 }, hilfe: {}, kennt: { 'kesselhaus:frueh:1': 2 }, knapp: {}, tag: -1 });
  assert.ok(REG.figuren.has('belegschaft-p0'));
});
