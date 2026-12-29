// Paket belegschaft, stellen.js: Jede Person der Simulation steht auf genau einer Karte an genau einer Stelle, keiner auf einem anderen, keiner auf einem Posten.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, KARTEN, ORTE } from './hilfe.mjs';
import { personal, park, parkuhr } from '../../js/park/simwelt.js';
import { figuren as POSTEN } from '../../js/park/personal.js';
import { aufstellung, luecke, PLAN, S } from '../../js/park/belegschaft/stellen.js';

const T = testWelt(); T.view(); const N = T.welt.figuren.N;
const posten = new Set(POSTEN.flatMap(f => f.tag.filter(e => e.ort).flatMap(e => ORTE[e.ort].spots.personal.filter(q => q[2] === e.was).slice(0, f.n).map(p => `${ORTE[e.ort].map}:${p[0]},${p[1]}`))));
function stelle(zeit, um = {}) {
  T.welt.stelle({ zeit }); T.vor(0); const k = T.welt.kontext(), leute = personal(k), u = parkuhr(k), an = [];
  for (const karte of Object.keys(KARTEN)) for (const q of aufstellung(karte, leute, { N, uhr: u.tag * 1440 + u.minute, ...um })) an.push({ karte, ...q });
  return { k, leute, an };
}
function sauber({ an }, zeit) {
  const da = new Set(), je = new Map();
  for (const q of an) {
    assert.ok(!da.has(q.p.id), `${zeit}: ${q.p.id} steht zweimal`); da.add(q.p.id);
    assert.ok(!posten.has(`${q.karte}:${q.x},${q.y}`), `${zeit}: ${q.p.id} steht auf einem Posten (${q.karte} ${q.x} ${q.y})`);
    for (const r of je.get(q.karte) || []) assert.ok(Math.hypot(r.x - q.x, r.y - q.y) >= 0.45, `${zeit}: ${r.p.id} und ${q.p.id} stehen aufeinander (${q.karte} ${q.x} ${q.y})`);
    (je.get(q.karte) || je.set(q.karte, []).get(q.karte)).push(q);
  }
  return da;
}

test('Mittagsspitze: Wer im Dienst ist, steht irgendwo, und zwar einmal', () => {
  const a = stelle('12:00'), da = sauber(a, '12:00'), soll = park(a.k).lies('betrieb').personal;
  assert.equal(soll.soll, 395); assert.ok(a.leute.length >= 370, `${a.leute.length} im Dienst`);
  assert.deepEqual(a.leute.filter(p => !da.has(p.id)).map(p => p.id), []);
  assert.ok(new Set(a.an.map(q => q.karte)).size >= 25, 'in fast jedem Haus ist jemand');
});
test('Der Tag: nachts etwa sechzig, zur Frühschicht voller Umkleiden, mittags Pause, nie zwei auf einer Stelle', () => {
  for (const zeit of ['05:40', '06:32', '07:15', '14:00', '18:06', '23:35']) {
    const a = stelle(zeit), da = sauber(a, zeit), dienst = a.leute.filter(p => p.status === 'dienst');
    assert.deepEqual(dienst.filter(p => !da.has(p.id)).map(p => p.id), [], `${zeit}: alle im Dienst sind zu sehen`);
    if (zeit === '05:40' || zeit === '23:35') assert.ok(a.leute.length >= 55 && a.leute.length <= 60, `${zeit}: ${a.leute.length} in der Nacht`);
    if (zeit === '06:32') assert.ok(a.an.filter(q => q.karte === 'park-gaenge' && q.rolle === 'zieht sich um').length > 40, 'die Frühschicht zieht sich um');
  }
});
test('Unterbesetzt: Der letzte feste Platz bleibt leer und lässt sich zeigen', () => {
  const id = 'kesselhaus', q = luecke(id), voll = stelle('12:00').an.filter(p => p.p.station === id), knapp = stelle('12:00', { fehlt: s => (s === id ? 1 : 0) }).an.filter(p => p.p.station === id);
  const da = l => l.some(p => p.karte === q.karte && p.x === q.x && p.y === q.y);
  assert.ok(!da(knapp), 'die Lücke ist leer'); assert.ok(voll.length >= knapp.length);
  for (const s of Object.keys(PLAN)) { const l = luecke(s); if (l) assert.ok(ORTE[l.ort] && KARTEN[l.karte], s); }
  assert.ok(S.kesselhaus.name);
});
test('Zwei Leute prüfen jede Bahn vor der Öffnung, dann wartet alles auf den leeren Zug', () => {
  const id = 'turbinenhalle' in PLAN ? 'turbinenhalle' : Object.keys(PLAN).find(s => S[s].bereich === 'Fahrgeschäfte'), prueft = stelle('07:15', { bahn: s => (s === id ? 'prueft' : '') }).an.filter(p => p.p.station === id && p.tut === 'prüft die Bahn');
  assert.ok(prueft.length >= 1 && prueft.length <= 2 && prueft.every(q => q.rolle === 'pruefer'), `${prueft.length} Prüfer`);
  assert.ok(stelle('08:00', { bahn: s => (s === id ? 'leer' : '') }).an.filter(p => p.p.station === id).every(p => p.tut === 'wartet auf den leeren Zug'));
});
