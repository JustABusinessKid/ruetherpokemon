// Paket belegschaft, bild.js und reden.js: Die Leute der Simulation stehen als Figuren da, gehen durch Türen, reden und merken sich etwas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, KARTEN, ORTE, fakeG } from './hilfe.mjs';
import * as F from '../../js/ibiza/figuren.js';
import { REG, bestelle, gilt } from '../../js/ibiza/kern.js';
import { setSimulation, park, personal } from '../../js/park/simwelt.js';
import { lage, WER, POOL } from '../../js/park/belegschaft/bild.js';
import { lage as auskunft } from '../../js/park/belegschaft/reden.js';
import { clean, mein } from '../../js/park/belegschaft/stand.js';
import { S, stationBei, aufstellung, verstaerkt } from '../../js/park/belegschaft/stellen.js';

function hin(karte, zeit, x, y) {
  const T = testWelt(), g = KARTEN[karte].layouts[0].gate; T.welt.stelle({ zeit }); const v = T.view(karte, x ?? g[0] + 0.5, y ?? g[1] + 0.5); v.st.objs = []; v.st.legend = {};
  T.bild = ms => { T.e.t += ms; const r = { x0: v.u.x - 9, y0: v.u.y - 14, x1: v.u.x + 9, y1: v.u.y + 14 }; for (const e of ['boden', 'figuren']) v.ebene.male(e, fakeG(), r, T.e.t); T.welt.takt(16); };
  T.v = v; T.bild(16); T.bild(16); return T;
}
const wo = (T, a) => F.stand(T.welt.figuren, a.fig, T.welt.lage);
const sprich = (T, a) => { const p = wo(T, a); T.v.u.x = p.x + 1; T.v.u.y = p.y; T.bild(16); T.welt.tipp(p.x, p.y - 0.4); T.bild(16); if (T.welt.blatt?.name !== a.fig.def.name && T.welt.blatt) nimm(T, new RegExp(a.fig.def.name)); return T.welt.blatt; };
const nimm = (T, r) => { const i = T.welt.blatt.wahl.findIndex(o => r.test(o.text)); assert.ok(i >= 0, `${r} fehlt: ${T.welt.blatt.wahl.map(o => o.text)}`); T.welt.waehle(i); return T.welt.blatt?.text || ''; };

test('Mittags im Kesselhaus: Jeder steht an seinem Platz, in der Kleidung seiner Welt, keiner auf einem anderen', () => {
  const T = hin('park-kesselhaus', '12:00'), M = lage(), da = F.sichtbar(T.welt.figuren, T.welt.lage, 'park-kesselhaus', null, { n: 0 }); assert.ok(M.an.size >= 3 && da.length >= 8, `${M.an.size} aus dem Vorrat, ${da.length} Leute`); // die benannten der Küche zählen mit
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
test('Pause in der Kantine: Eine halbe Stunde lang sitzen nie zwei auf einem Stuhl', () => {
  const T = hin('park-kantine', '14:20'); let n = 0;
  for (let i = 0; i < 150; i++) { T.bild(1000); const l = F.sichtbar(T.welt.figuren, T.welt.lage, 'park-kantine', null, { n: 0 }).filter(o => !o.fig.lokal?.leg); n = Math.max(n, l.length);
    l.forEach((a, j) => l.slice(j + 1).forEach(b => assert.ok(Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y) > 0.45, `${T.welt.lage.zeit}: ${a.fig.def.id} auf ${b.fig.def.id} bei ${a.p.x} ${a.p.y}`))); }
  assert.ok(n > 40, `${n} in der Kantine`);
});
test('Kesselhaus: Unten und oben arbeiten verschiedene Leute, beim Treppensteigen wechselt keiner den Platz, und wer einen Namen hat, zählt mit', () => {
  const T = hin('park-kesselhaus', '12:00'), leute = () => new Map([...lage().an.values()].filter(a => a.q.p.station === 'kesselhaus').map(a => [a.q.p.id, `${a.q.ort}`])), auf = karte => { const g = KARTEN[karte].layouts[0].gate, v = T.view(karte, g[0], g[1]); v.st.objs = []; v.st.legend = {}; T.v = v; for (const e of ['boden', 'figuren']) v.ebene.male(e, fakeG(), { x0: 0, y0: 0, x1: 40, y1: 40 }, T.e.t); T.welt.takt(16); };
  const eg = leute(); auf('park-kesselhaus-og1'); const og = leute(); auf('park-kesselhaus'); const wieder = leute();
  assert.ok(eg.size >= 3 && og.size >= 1, `${eg.size} ${og.size}`); for (const p of og.keys()) assert.ok(!eg.has(p), `${p} unten und oben`); for (const p of wieder.keys()) assert.ok(!og.has(p), p);
  const namen = id => T.welt.figuren.figs.filter(f => { const p = !f.def.pool && f.def.tags?.includes('personal') && F.stand(T.welt.figuren, f, T.welt.lage, { n: 0 }); return p && (f.def.station || stationBei(p.karte, p.x, p.y)) === id; }).length, ist = id => park(T.welt.kontext()).lies('betrieb').stationen[id].ist; assert.equal(eg.size + og.size + namen('kesselhaus'), ist('kesselhaus'));
  const V = hin('park-zentrale', '12:00'), vorrat = [...lage().an.values()].filter(a => a.q.p.station === 'verwaltung').length; assert.ok(V && vorrat <= Math.max(0, ist('verwaltung') - namen('verwaltung')), `${vorrat} neben ${namen('verwaltung')} benannten in der Verwaltung`);
});
test('Ines fährt mit: Gespräch, Arbeit am Pult, sie ist solange fort, danach erzählt sie davon', () => {
  const T = hin('park-turbinenhalle', '07:30'), fig = T.welt.figuren.figs.find(f => f.def.id === 'belegschaft-ines'), da = () => F.stand(T.welt.figuren, fig, T.welt.lage); T.welt.stand.tasche.generalschluessel = 1;
  const zu = () => { for (let i = 0; i < 6 && T.welt.blatt; i++) { T.welt.zu(); T.bild(16); } }, kann = r => T.welt.blatt?.wahl?.some(o => r.test(o.text));
  sprich(T, { fig }); assert.ok(kann(/^Fahr\./), T.welt.blatt?.text); nimm(T, /^Fahr\./); T.bild(16); zu(); while (T.welt.lage.ereignisse.includes('belegschaft-ines-faehrt') || !da()) T.bild(1000); // zugemacht, bevor es losging: Sie steht wieder da und fragt nicht noch einmal
  sprich(T, { fig }); assert.ok(!kann(/^Fahr\./)); nimm(T, /^Jetzt aber/); T.welt.weiter(); T.bild(16); assert.equal(T.welt.akt?.id, 'belegschaft-vertretung', 'wir stehen am Pult');
  assert.ok(T.welt.lage.ereignisse.includes('belegschaft-ines-faehrt')); assert.equal(da(), null, 'sie sitzt im Zug'); const ab = T.welt.lage.min;
  for (let i = 0; i < 200 && !T.welt.stand.merk['belegschaft-ines'].vertreten; i++) T.bild(500); assert.equal(T.welt.stand.merk['belegschaft-ines'].vertreten, 1, 'die Schicht am Pult ist zu Ende'); zu();
  while (T.welt.lage.min < ab + 13) T.bild(1000); assert.equal(da()?.karte, 'park-turbinenhalle', 'sie steht wieder am Pult'); sprich(T, { fig }); assert.match(T.welt.blatt.text, /Ich habe geschrien, Chef/);
});
test('Zu wenig Personal in der Kantine: Auf das Essen wartet man wirklich 1,7-mal so lang; auf dem Platz davor steht nichts davon', () => {
  const [x, y] = ORTE['park-kantine.ausgabe'].spots.schlange[0], T = hin('park-kantine', '12:30', x, y), KARTE = 'betriebshof-kantine', knapp = REG.zustaende.get('belegschaft-knapp');
  const warte = () => { for (let i = 0; i < 6; i++) T.bild(1000); const k = { ...T.welt.kontext(), zaehle: () => 0 }, p = REG.karten.get(KARTE).posten.find(q => !q.wenn || gilt(q.wenn, k)); return bestelle(KARTE, p.id, k).warteMs; };
  const vor = warte(); assert.equal(knapp.wenn(T.welt.kontext()), false); const P = park(T.welt.kontext()); for (const schicht of ['frueh', 'haupt']) assert.ok(P.befehl('betrieb', { art: 'schicht', station: 'kantine', schicht, zahl: 0 }).ok);
  for (let i = 0; i < 40; i++) T.bild(1000); const nach = warte(); assert.equal(knapp.wenn(T.welt.kontext()), true); assert.ok(Math.abs(nach / vor - 1.7) < 0.01, `${vor} → ${nach}`);
});
test('Alarmstufe Gelb: Die Sicherheit geht zu zweit Streife, bei Grün wieder einfach; wer dazukommt, steht auf keinem anderen und sagt, warum', () => {
  const T = hin('park', '12:00'), M = () => lage().liste.filter(q => q.p.station.startsWith('sich-')), n = M().length; assert.ok(n >= 8, `${n} auf Streife`);
  const stufe = s => { park(T.welt.kontext()).befehl('sicherheit', { art: 'alarm', stufe: s }); T.e.t += 5000; T.bild(16); T.bild(5000); };
  stufe('gelb'); const l = M(); assert.equal(l.length, 2 * n); assert.equal(new Set(l.map(q => q.p.id)).size, l.length); l.forEach((a, i) => l.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 0.4, `${a.p.id} auf ${b.p.id}`)));
  for (const z of l.filter(q => q.p.zusatz)) { const p = l.find(q => `${q.p.id}9` === z.p.id && !q.p.zusatz), d = Math.hypot(p.x - z.x, p.y - z.y); assert.ok(d < 2.6, `${z.p.id} steht ${d.toFixed(1)} Felder neben ${p.p.id}`); } assert.ok(l.filter(q => q.p.zusatz).length === n);
  // die Station am Zaun sind die zwei Wagen: Zu Fuß geht dort keiner, und mit ihnen sind es so viele, wie die Simulation im Dienst hat
  const dienst = personal(T.welt.kontext()).filter(p => p.station.startsWith('sich-') && p.status === 'dienst'); assert.ok(!l.some(q => q.p.station === 'sich-zaun')); assert.equal(dienst.filter(p => p.station === 'sich-zaun').length, 2, 'zwei mobil am Zaun'); assert.equal(n + 2, dienst.length);
  stufe('gruen'); assert.equal(M().length, n);
  // beim Umschalten springt keiner: dieselbe Minute, einmal Grün, einmal Gelb
  const N = T.welt.figuren.N, leute = personal(T.welt.kontext()), um = { N, uhr: 5000 }, a = aufstellung('park', leute, um), g = aufstellung('park', verstaerkt(leute, 'gelb'), um); for (const q of a) { const r = g.find(o => o.p.id === q.p.id); assert.ok(r && r.x === q.x && r.y === q.y, `${q.p.id} rückt wegen der Verstärkung`); }
});
