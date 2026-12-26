// Paket „chaos“, Punkt 22: Sturm und Schirmflug, Tablett und Boote in der Lobby, Strandgut. Gespielt wird über die Laufzeit; geflogen und gerutscht wird Bild für Bild.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle, ereignisseAm } from '../../js/ibiza/uhr.js';
import { setzeWind, windTag } from '../../js/ibiza/wind.js';
import { landeplatz, trag, TAFEL } from '../../js/ibiza/chaos/sturm.js';
import { BAHN, TREIB, treibt } from '../../js/ibiza/chaos/flut.js';
import { STELLEN, FUNDE, lage } from '../../js/ibiza/chaos/strandgut.js';
import schicht from '../../js/ibiza/bild/chaos.js';
import { testWelt, ohneZufall, fakeG } from './hilfe.mjs';

ohneZufall();
const welt = (karte, x, y, { zeit = '13:00', tag = 'do', team = ['christian'], rng = () => 0.4, wetter = 'schoen' } = {}) => { stelle({ versatz: 0 }); const T = testWelt({ team, rng, wetter }); T.v = T.view(karte, x, y, team.length); T.welt.stelle({ zeit, tag }); T.welt.takt(16); T.welt.zu(); return T; };
const P = T => T.welt.stand.pakete.chaos, an = (T, id) => T.welt.lage.ereignisse.includes(id), vor = (T, n) => { for (let i = 0; i < n; i++) T.vor(1); }, u = T => T.v.st.units[0], stell = (T, x, y) => { T.v.st.units.forEach(q => { q.x = x + 0.5; q.y = y + 0.5; }); T.welt.takt(16); };
const nimm = (T, re) => { const w = T.welt.blatt?.wahl || [], i = w.findIndex(o => re.test(o.text)); assert.ok(i >= 0 && !w[i].aus, `${re}: ${T.welt.blatt?.text} → ${w.map(o => o.text + (o.aus ? ` [${o.grund}]` : ''))}`); T.welt.waehle(i); T.welt.takt(16); return T.welt.blatt?.text || ''; };
const tipp = (T, id, re) => { T.welt.zu(); T.welt.punkt(id); assert.ok(T.welt.blatt, `${id} öffnet nichts`); return re ? nimm(T, re) : T.welt.blatt.text; };
const bild = (T, fzg, bei = () => false) => { let n = 0; for (; T.welt.stand.in === fzg && n < 1500; n++) { T.e.t += 33; T.welt.takt(33); if (bei()) T.welt.steigAus(); } T.welt.takt(16); return n * 0.033; };
const windig = (r, fn) => { setzeWind({ art: 3, r }); try { fn(); } finally { setzeWind(null); } };

test('Der Sturm steht zweimal die Woche im Programm, wird beim Frühstück angesagt, bläst ohne Regen und legt sich mit keinem anderen Programmpunkt an', () => {
  for (let w = 0; w < 4; w++) assert.equal([0, 1, 2, 3, 4, 5, 6].filter(d => ereignisseAm(20000 + 7 * w + d).some(({ E }) => E.id === 'chaos-sturm')).length, 2);
  const T = welt('out', 57, 110, { zeit: '06:55' }); T.vor(10); assert.ok(T.e.gesagt.some(x => /Sturmwarnung/.test(x)));
  T.welt.stelle({ zeit: '13:00', tag: 'do' }); T.vor(1); assert.ok(an(T, 'chaos-sturm') && T.welt.lage.wind.st === 3 && !T.welt.lage.wetter.regen); assert.ok(T.welt.lage.wind.st === 3 && K.zugang('pool-palace', T.welt.kontext()).ok, 'hingehen darf man');
  for (let t = 20000; t < 20028; t++) { const l = ereignisseAm(t), S = l.find(({ E }) => E.id === 'chaos-sturm'); if (S) for (const { E, z } of l) if (E.chance == null && !E.in && E.id !== 'chaos-sturm' && !K.fern(K.ORTE[E.ort]?.map) /* was in der Stadt läuft, steht nicht im Programm der Anlage */ && z.von >= S.z.von && z.von < S.z.bis) assert.fail(`${E.id} beginnt im Sturm`); }
  T.welt.stelle({ zeit: '14:30', tag: 'do' }); T.vor(1); assert.ok(!an(T, 'chaos-sturm') && T.welt.lage.wind.st < 3);
});
test('Schirmflug: Ohne Wind hebt nichts ab und es steht da, wann; mit Wind trägt er in Windrichtung, Viktor kürzer, die Weite steht an der Tafel', () => {
  setzeWind({ art: 0, r: 0 }); const S = welt('out', 57, 110, { tag: 'di' }); assert.match(tipp(S, 'chaos-schirm-pool'), /nächste angesagte Sturm: morgen|nächste angesagte Sturm: \w+ ab 12:45/); assert.ok(!S.welt.blatt.wahl?.length); setzeWind(null);
  const weit = {};
  for (const wer of ['christian', 'viktor']) windig(0, () => { const T = welt('out', 92, 91, { team: [wer], tag: 'di' }); tipp(T, 'chaos-schirm-buehne', /Sofort/); assert.equal(T.welt.stand.in, 'chaos-schirm'); const [x] = [u(T).x], s = bild(T, 'chaos-schirm'); assert.ok(s > 3 && s < 30, `${s} s in der Luft`); assert.equal(T.welt.stand.in, null); assert.ok(u(T).x > x + 15, 'nach Osten'); assert.ok(T.welt.figuren.N.G.out.frei(Math.floor(u(T).x), Math.floor(u(T).y))); weit[wer] = P(T).rekord.schirm.wert; assert.match(tipp(T, 'chaos-flugtafel'), new RegExp(`\\(ihr\\): ${weit[wer]} m`)); });
  assert.ok(weit.viktor < weit.christian * 0.75 && weit.viktor > 10, JSON.stringify(weit));
  const k = t => ({ team: t }); assert.ok(trag(k(['ramona'])) > trag(k(['christian'])) && trag(k(['christian', 'viktor'])) > trag(k(['viktor']))); assert.ok(TAFEL.every(([, m], i) => !i || m < TAFEL[i - 1][1]));
});
test('Loslassen im richtigen Moment: Dach, fremder Balkon, Hof hinter der Mauer, Badeinsel, und von überall kommt man wieder weg', () => {
  const flieg = (wo, x, y, r, felder) => { let R; windig(r, () => { const T = welt('out', x, y, { tag: 'di' }); tipp(T, `chaos-schirm-${wo}`, /abwarten/); bild(T, 'chaos-schirm', () => Math.hypot(u(T).x - x, u(T).y - y) > felder); R = T; }); return R; };
  const D = flieg('pool', 57, 110, 6, 50); assert.equal(D.e.versetzt.at(-1).karte, 'dach-lobby'); assert.ok(D.welt.stand.alben['chaos-landungen']['chaos-l-dach'] != null);
  const B = flieg('buehne', 92, 91, 3, 20), taten = B.welt.stand.akte; assert.match(B.e.versetzt.at(-1).karte, /^wing-/); assert.match(taten.at(-1).was, /Balkon/);
  const H = flieg('buehne', 92, 91, 7, 55); assert.ok(u(H).x > 118 && u(H).y < 57); assert.ok(H.welt.stand.alben['chaos-landungen']['chaos-l-hof'] != null);
  const I = flieg('strand', 96, 181, 2, 25); assert.equal(I.welt.stand.in, 'chaos-badeinsel'); const sats = I.e.sats; tipp(I, 'chaos-inselkiste', /mitnehmen/); assert.equal(I.e.sats, sats + 900); u(I).y = 191; assert.ok(I.welt.steigAus()); assert.ok(I.welt.figuren.N.G.out.frei(Math.floor(u(I).x), Math.floor(u(I).y)), 'zurück am Strand');
  const G = I.welt.figuren.N.G.out; assert.equal(landeplatz(G, 50, 102).art, 'pool'); assert.equal(landeplatz(G, 110, 215).art, 'meer');
});
test('Der Sturm nimmt Hüte wirklich mit: weg vom Kopf, danach beim Strandgut zu finden, sonst am nächsten Morgen zurück', () => {
  const T = welt('out', 60, 125, { rng: () => 0.01 }), s = T.welt.stand; K.gib(s, 'zimmer-strohhut', 1); K.trage(s, 'zimmer-strohhut'); vor(T, 3);
  assert.ok(!s.tasche['zimmer-strohhut'] && P(T).hut.length === 1); assert.ok(T.e.gesagt.some(x => /MEIN HUT/.test(x)));
  const F = structuredClone(s), i = P(T).hut[0].i; vor(T, 90); assert.ok(!an(T, 'chaos-sturm')); stell(T, ...STELLEN[i]); tipp(T, `chaos-hutstelle-${i}`, /Aufheben/); assert.equal(s.tasche['zimmer-strohhut'], 1); assert.equal(P(T).hut.length, 0);
  assert.equal(F.pakete.chaos.hut.length, 1); P(T).hut = F.pakete.chaos.hut; K.nimm(s, 'zimmer-strohhut', 1); T.welt.stelle({ zeit: '09:00', tag: 'fr' }); T.vor(1); assert.equal(s.tasche['zimmer-strohhut'], 1);
});
test('Tablett: besorgen, Bahn, Trick und Landung wählen, rutschen, Noten der Rentner, Rekord; ohne nassen Boden bleibt es ein Tablett', () => {
  const W = welt('lobby-palace', 5, 30, { zeit: '14:01', tag: 'mo' }); T14(W);
  for (const [name, tu] of [['Wischtag', T => T.welt.stelle({ zeit: '14:01', tag: 'mo' })], ['Sprinkler', T => T.welt.tun({ wirkung: { loese: 'chaos-sprinkler' } })], ['Flut', T => T.welt.stelle({ wetter: 'flut' })]]) { const T = welt('lobby-palace', 5, 30, { tag: 'di' }); assert.equal(T.welt.kontext().k, undefined); tu(T); T.vor(1); assert.ok(K.gilt(K.REG.fahrzeuge.get('chaos-tablett').wenn[0], T.welt.kontext()), name); }
  const X = welt('lobby-palace', 5, 30, { tag: 'di' }); X.welt.stelle({ gib: { 'chaos-serviertablett': 1 } }); assert.equal(X.welt.steigEin('chaos-tablett'), false);
});
function T14(T) {
  vor(T, 18); assert.match(tipp(T, 'chaos-bahn-1'), /Es fehlt ein Tablett/); tipp(T, 'chaos-tabletts', /fragen/); assert.equal(T.welt.stand.tasche['chaos-serviertablett'], 1);
  const jury = T.welt.figuren.figs.filter(f => f.def.tags?.includes('rentner') && f.c?.e?.vorrang); assert.ok(jury.length >= 8 && jury.every(f => f.c.e.karte === 'lobby-palace'), `${jury.length} Rentner am Rand`);
  BAHN.forEach((B, i) => {
    stell(T, 5, 30); tipp(T, `chaos-bahn-${i + 1}`, /Sitzen/); const vorher = T.e.gesagt.length; nimm(T, /auslaufen$/); assert.equal(T.welt.stand.in, 'chaos-tablett'); const s = bild(T, 'chaos-tablett'); assert.ok(s > 2 && s < 15, `${B.name}: ${s} s`);
    const [x, y] = B.weg.at(-1); assert.ok(Math.hypot(u(T).x - x - 0.5, u(T).y - y - 0.5) < 2, `${B.name} endet am Ziel`); assert.match(T.e.gesagt.slice(vorher).join(), /Noten: [\d,]+ · [\d,]+ · [\d,]+/); assert.equal(P(T).fahrt.bahn, 0);
  });
  assert.ok(P(T).rekord.tablett.wert > 5); assert.equal(T.welt.stand.zaehler['chaos-tablett'], 3); assert.equal(Object.keys(T.welt.stand.alben['chaos-landungen']).length, 3);
}
test('Boot aus Möbeln: nur bei Wasser, macht Hohes erreichbar, angelt Treibgut, sinkt irgendwann', () => {
  const T = welt('lobby-palace', 29, 31, { zeit: '11:00', tag: 'di', team: ['christian', 'viktor'] }); assert.equal(T.welt.kontext().s.in, null); T.welt.tun({ wirkung: { loese: 'chaos-rohrbruch' } }); T.vor(1);
  assert.match(tipp(T, 'chaos-leuchter'), /Zu hoch/); tipp(T, 'chaos-werft', /Blumenkübel/); nimm(T, /schon/); assert.equal(T.welt.stand.in, 'chaos-boot-kuebel');
  tipp(T, 'chaos-leuchter', /Glastropfen/); assert.equal(T.welt.stand.tasche['chaos-glastropfen'], 1); T.welt.zu();
  const [x, y] = TREIB[3][2]; stell(T, x, y); assert.deepEqual(treibt(TREIB[3], 0), [x, y]); for (let i = 0; i < 200 && !T.welt.stand.zaehler['chaos-geangelt']; i++) { T.e.t += 300; T.welt.takt(300); } assert.ok(T.welt.stand.zaehler['chaos-geangelt'] >= 1, 'was auf seiner Runde vorbeitreibt, wird geangelt');
  vor(T, 16); assert.equal(T.welt.stand.in, null); assert.equal(T.welt.stand.zaehler['chaos-gesunken'], 1);
  const S = welt('lobby-palace', 29, 31, { zeit: '11:00', tag: 'di' }); S.welt.tun({ wirkung: { loese: 'chaos-rohrbruch' } }); S.vor(1); tipp(S, 'chaos-werft', /Zweisitzer/); nimm(S, /schon/); S.welt.tun({ wirkung: { loeseAus: ['chaos-rohrbruch'] } }); vor(S, 2); assert.equal(S.welt.stand.in, null, 'ohne Wasser aufgelaufen');
});
test('Strandgut: über zwanzig Dinge, je Tag und Anlass andere, nach Sturm und nach Flut, nie doppelt', () => {
  assert.ok(FUNDE.length >= 20 && new Set(FUNDE.map(f => f.id)).size === FUNDE.length); const s = lage(100, 'sturm').map(f => f?.id), f = lage(100, 'flut').map(x => x?.id);
  assert.deepEqual(lage(100, 'sturm').map(x => x?.id), s); assert.notDeepEqual(s, f); assert.notDeepEqual(lage(101, 'sturm').map(x => x?.id), s); const da = s.filter(Boolean); assert.ok(da.length === new Set(da).size && da.length >= 7 && da.length < 12);
  const alle = new Set(); for (let t = 0; t < 120; t++) for (const a of ['sturm', 'flut']) for (const x of lage(t, a)) if (x) { alle.add(x.id); assert.ok(x.wo.includes(a === 'flut' ? 'f' : 's')); } assert.equal(alle.size, FUNDE.length, 'jedes Ding kommt irgendwann');
});
test('Nach dem Sturm: aufheben, bevor die anderen es tun; was die finden, ist weg, lässt sich aber abkaufen', () => {
  const T = welt('out', 100, 180, { zeit: '14:10' }); vor(T, 8); assert.ok(an(T, 'chaos-strandgut') && !an(T, 'chaos-sturm')); const g = P(T).gut, l = lage(g.tag, 'sturm'), mitte = [5, 6, 4, 7].find(i => l[i]); assert.equal(g.art, 'sturm');
  stell(T, ...STELLEN[mitte]); assert.ok(tipp(T, `chaos-gut-${mitte}`).startsWith(l[mitte].name)); nimm(T, /mitnehmen|Einstecken/); assert.ok(g.meins.includes(mitte)); assert.equal(T.welt.stand.zaehler['chaos-gefunden'], 1);
  vor(T, 26); const S = T.welt.figuren.figs.find(f => f.def.id === 'chaos-sonntag'); assert.ok(S.c?.e?.vorrang || S.c?.e?.ort, 'Herr Sonntag ist unterwegs'); assert.ok(g.weg.length >= 3, 'die anderen sammeln mit'); const ihr = g.weg.find(i => !g.meins.includes(i) && l[i]); assert.ok(ihr != null);
  stell(T, ...STELLEN[2]); const sats = T.e.sats; T.welt.zu(); T.welt.sprich('chaos-sonntag'); nimm(T, /abkaufen/); assert.equal(T.e.sats < sats, true); assert.ok(g.meins.includes(ihr)); vor(T, 60); assert.ok(g.weg.length === 12, `nach gut einer Stunde ist alles weg (${g.weg})`);
});
test('Finderlohn oder behalten: Der Besitzer sucht, zahlt, handelt, wird belogen; das Ding ist Diebesgut mit Hehlerpreis', () => {
  for (const f of FUNDE.filter(x => x.beute)) {
    const D = K.REG.dinge.get(f.beute.ding), fig = K.REG.figuren.get(f.beute.figur); assert.ok(D.tags.includes('diebesgut') && D.hehler > 0 && fig, f.id);
    const T = welt('out', 60, 120, { tag: 'di', zeit: '12:00' }); T.welt.stelle({ gib: { [f.beute.ding]: 1 } }); T.welt.zu(); T.welt.sprich(fig.id); const sats = T.e.sats; nimm(T, /zurückgeben/); assert.equal(T.e.sats, sats + f.beute.lohn, f.id); assert.ok(!T.welt.stand.tasche[f.beute.ding]);
  }
  const f = FUNDE.find(x => x.id === 'pfeife'), T = welt('out', 60, 120, { tag: 'di', rng: () => 0.99 }); T.welt.stelle({ gib: { 'chaos-pfeife': 1 } }); T.welt.sprich(f.beute.figur); nimm(T, /Nie gesehen/); assert.equal(T.welt.stand.merk[f.beute.figur]['chaos-pfeife'], 1); T.welt.zu(); const sats = T.e.sats; T.welt.sprich(f.beute.figur); nimm(T, /zurückgeben/); assert.equal(T.e.sats, sats + Math.round(f.beute.lohn * 0.6), 'wer lügt, bekommt weniger');
});
test('Nach einer Flut liegt anderes da, und wer den Sturm verpasst hat, findet sein Strandgut trotzdem', () => {
  const T = welt('out', 100, 180, { zeit: '11:00', tag: 'di', wetter: 'flut' }); vor(T, 2); T.welt.stelle({ wetter: 'nachflut' }); vor(T, 2); assert.equal(P(T).gut.art, 'flut'); assert.ok(an(T, 'chaos-strandgut'));
  const V = welt('out', 100, 180, { zeit: '15:00' }); vor(V, 2); assert.ok(an(V, 'chaos-strandgut') && P(V).gut.art === 'sturm');
});
test('„Man hört“ sagt den nächsten Schritt mit Ort, und jeder Eintrag der Sammlungen ist im Paket wirklich zu bekommen', async () => {
  const T = welt('out', 60, 120); const h = K.REG.pakete.get('chaos').gehoert(T.welt.kontext()); assert.ok(h.some(x => /Schirmständer/.test(x.text) && x.ort)); assert.ok(h.every(x => x.text && (!x.ort || K.ORTE[x.ort])));
  const { readFileSync } = await import('node:fs'), code = ['hebel', 'kette', 'sturm', 'flut', 'strandgut'].map(f => readFileSync(new URL(`../../js/ibiza/chaos/${f}.js`, import.meta.url), 'utf8')).join('');
  for (const e of [...K.REG.sammlungen.get('chaos-momente').eintraege, ...K.REG.sammlungen.get('chaos-landungen').eintraege.filter(x => x.id.startsWith('chaos-l-'))]) assert.ok(code.includes(`'${e.id}'`), `${e.id} wird nirgends gesammelt`);
});
test('Bildschicht: wirft nie, auch ohne Ansicht, und bleibt klein', () => {
  const T = welt('out', 57, 110), zaehl = () => { let n = 0; return { get n() { return n; }, fillRect() { n++; } }; };
  for (const [karte, view, ev] of [['out', { x0: 40, y0: 92, x1: 64, y1: 124 }, ['chaos-fontaene', 'chaos-zapfhahn', 'chaos-strandgut', 'chaos-aufstand']], ['lobby-palace', { x0: 0, y0: 4, x1: 24, y1: 36 }, ['chaos-rohrbruch', 'chaos-sprinkler', 'chaos-hitze']]]) {
    T.welt.tun({ wirkung: { loese: Object.fromEntries(ev.map(e => [e, 120])) } }); T.vor(1); T.vor(38); const c = { L: T.welt.lage, t: 5e5, echt: 5e5 + (karte === 'out' ? 0 : 5e3), view, TILE: 32, US: 1.7, karte, s: T.welt.stand, u: u(T), W: T.welt.figuren, kx: () => T.welt.kontext() }, g = zaehl();
    schicht.geht(); const a = performance.now(); for (let i = 0; i < 100; i++) for (const m of ['boden', 'figuren', 'kronen']) schicht[m](g, { ...c, t: c.t + i * 16, echt: c.echt + i * 16 }); const ms = (performance.now() - a) / 100; console.log(`# chaos ${karte}: ${ms.toFixed(2)} ms, ${Math.round(g.n / 100)} Rechtecke je Bild`); assert.ok(g.n / 100 < 700 && ms < 4, `${g.n / 100} Rechtecke, ${ms} ms`);
  }
  for (const m of ['boden', 'figuren', 'kronen']) schicht[m](fakeG(), { L: T.welt.lage, W: null, t: 0, echt: 1e9, view: { x0: 0, y0: 0, x1: 20, y1: 20 }, TILE: 32, US: 1, karte: 'out', s: T.welt.stand, kx: () => T.welt.kontext() });
  schicht.takt({ s: { in: null }, echt: 0 }, 16); windTag(1);
});
