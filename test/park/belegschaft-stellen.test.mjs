// Paket belegschaft, stellen.js: Jede Person der Simulation steht auf genau einer Karte an genau einer Stelle, keiner auf einem anderen, keiner auf einem Posten.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, KARTEN, ORTE } from './hilfe.mjs';
import { personal, park, parkuhr } from '../../js/park/simwelt.js';
import { figuren as POSTEN } from '../../js/park/personal.js';
import * as F from '../../js/ibiza/figuren.js';
import { aufstellung, luecke, runde, PLAN, S } from '../../js/park/belegschaft/stellen.js';

const T = testWelt(); T.view(); const N = T.welt.figuren.N;
const posten = new Set(POSTEN.flatMap(f => f.tag.filter(e => e.ort).flatMap(e => ORTE[e.ort].spots.personal.filter(q => q[2] === e.was).slice(0, f.n).map(p => `${ORTE[e.ort].map}:${p[0]},${p[1]}`))));
function stelle(zeit, um = {}) {
  T.welt.stelle({ zeit }); T.vor(0); const k = T.welt.kontext(), leute = personal(k), u = parkuhr(k), an = [];
  for (const karte of Object.keys(KARTEN)) for (const q of aufstellung(karte, leute, { N, uhr: u.tag * 1440 + u.minute, ...um })) an.push({ karte, ...q });
  return { k, leute, an };
}
// Die zwei der Station „sich-zaun“ gehen nicht: Sie sitzen in den Patrouillenwagen (sicherheit/streife.js, Test „Zwei Wagen fahren Tag und Nacht“)
const zuFuss = (l, zeit) => { const w = l.filter(p => p.station === 'sich-zaun' && p.status === 'dienst'); assert.ok(w.length >= 1 && w.length <= 4, `${zeit}: ${w.length} am Zaun`); return l.filter(p => !w.includes(p)); }; // spät einer, zur Übergabe vier
function sauber({ an }, zeit) {
  assert.ok(!an.some(q => q.p.station === 'sich-zaun' && q.p.status === 'dienst'), `${zeit}: Zaunstreife zu Fuß`);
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
  assert.deepEqual(zuFuss(a.leute, '12:00').filter(p => !da.has(p.id)).map(p => p.id), []);
  assert.ok(new Set(a.an.map(q => q.karte)).size >= 25, 'in fast jedem Haus ist jemand');
});
test('Der Tag: nachts etwa sechzig, zur Frühschicht voller Umkleiden, mittags Pause, nie zwei auf einer Stelle', () => {
  for (const zeit of ['05:40', '06:32', '07:15', '14:00', '18:06', '23:35']) {
    const a = stelle(zeit), da = sauber(a, zeit), dienst = a.leute.filter(p => p.status === 'dienst');
    assert.deepEqual(zuFuss(dienst, zeit).filter(p => !da.has(p.id)).map(p => p.id), [], `${zeit}: alle im Dienst sind zu sehen`);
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
test('Mit den benannten Leuten: Wer arbeitet oder Pause in den Gängen macht, ist genau einmal zu sehen, auch in Häusern mit zwei Stockwerken', () => {
  const W = T.welt.figuren, alt = new Map(), nam = W.figs.filter(f => f.def.station);
  for (const zeit of ['07:20', '08:40', '09:20', '12:00', '13:20', '16:30', '23:35', '02:00']) {
    T.welt.stelle({ zeit }); T.vor(0); const L = T.welt.lage, da = nam.filter(f => F.stand(W, f, L, { n: 0 })), andere = new Map(), auf = m => andere.get(m) || andere.set(m, F.sichtbar(W, L, m, null, { n: 0 }).filter(o => !o.fig.def.pool).map(o => o.p)).get(m);
    const a = stelle(zeit, { alt, besetzt: (x, y, m) => auf(m).some(p => Math.hypot(p.x - x, p.y - y) < 0.5), benannt: id => da.filter(f => f.def.station === id).length }), wer = new Set();
    for (const q of a.an) { assert.ok(!wer.has(q.p.id), `${zeit}: ${q.p.id} steht zweimal`); wer.add(q.p.id); for (const p of auf(q.karte)) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= 0.45, `${zeit}: ${q.p.id} steht auf einer benannten Figur (${q.karte} ${q.x} ${q.y})`); }
    const soll = a.leute.filter(p => p.status === 'dienst' || (p.status === 'pause' && p.ort.karte === 'park-gaenge')), fehlt = {}; for (const p of soll) if (!wer.has(p.id)) fehlt[p.station] = (fehlt[p.station] || 0) + 1;
    const rundgang = new Set(a.leute.filter(p => p.status === 'rundgang').map(p => p.station)); // das ist Kallmeyer selbst
    for (const s of Object.keys(PLAN)) assert.equal(fehlt[s] || 0, Math.min(soll.filter(p => p.station === s).length, da.filter(f => f.def.station === s).length - rundgang.has(s)), `${zeit}: ${s}`);
  }
});
test('Umkleiden: Keiner steht auf Spind, Ständer oder Theke; in der Kantine wartet man auf freiem Boden vor der Ausgabe', () => {
  const G = N.G['park-gaenge'], U = ORTE['park-gaenge.umkleiden'], drin = q => q.x >= U.rect[0] && q.x < U.rect[2] + 1 && q.y >= U.rect[1] && q.y < U.rect[3] + 1; let n = 0, warten = 0;
  for (const zeit of ['06:32', '06:36', '15:05', '18:08', '22:05']) for (const q of stelle(zeit).an) if (q.karte === 'park-gaenge' && drin(q) && !q.fest && !U.spots.spind.some(p => p[0] === q.x && p[1] === q.y)) { n++; assert.ok(G.frei(q.x, q.y) && (Math.floor(q.y) === U.rect[3] || G.frei(q.x, q.y + 1)), `${zeit}: ${q.p.id} steht auf Möbeln (${q.x} ${q.y})`); }
  for (const zeit of ['14:22', '14:30', '14:40', '18:12']) for (const q of stelle(zeit).an) if (q.rolle === 'ansteht') { warten++; assert.ok(N.G['park-kantine'].frei(q.x, q.y), `${zeit}: ${q.x} ${q.y}`); }
  assert.ok(n > 200 && warten >= 4, `${n} ${warten}`);
});
test('Stellt ein anderes Paket eigene Figuren auf unsere Plätze, rücken wir daneben, und keiner fehlt', () => {
  const an = ['notfall', 'kesselhaus', 'schmuggler'].flatMap(s => [...PLAN[s].fest, ...runde(s, N)].slice(0, PLAN[s].fest.length + 6)), auf = (x, y, m) => an.some(p => p.karte === m && Math.hypot(p.x - x, p.y - y) < 0.5);
  for (const zeit of ['12:00', '13:20']) { const a = stelle(zeit, { besetzt: auf }), da = sauber(a, zeit); assert.deepEqual(zuFuss(a.leute, zeit).filter(p => p.status === 'dienst' && !da.has(p.id)).map(p => p.id), [], zeit); for (const q of a.an) assert.ok(!auf(q.x, q.y, q.karte), `${zeit}: ${q.p.id} steht auf einer fremden Figur (${q.karte} ${q.x} ${q.y})`); }
});
