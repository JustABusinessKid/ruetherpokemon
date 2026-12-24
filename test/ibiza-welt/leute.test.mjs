// Ibiza-Welt: die Statisten der Kulisse (js/quest/ibiza-leute.js zeichnet, js/ibiza/leute.js sagt, wer da ist) und der Regen draußen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { testWelt, KARTEN } from './hilfe.mjs';
import { ORTE } from '../../js/ibiza/orte.gen.js';
import * as K from '../../js/ibiza/kern.js';
import { lage, stelle, setWetter, wetter } from '../../js/ibiza/uhr.js';
import * as Leute from '../../js/ibiza/leute.js';
import * as F from '../../js/ibiza/figuren.js';
import * as D from '../../js/quest/ibiza-leute.gen.js';
import { createLeute, lies, maleBild, poseVon, kartenId, fluchtfeld } from '../../js/quest/ibiza-leute.js';
import { lifeDraw } from '../../js/quest/ibiza-life.js';
import ibiza, { INTERIORS } from '../../js/quest/ibiza.js';

K.setOrte(ORTE);
const T0 = Date.UTC(2027, 7, 3, 10, 0), alleKarten = { out: ibiza, ...INTERIORS };
const um = (zeit, w = 'schoen', tag = 'mi') => { stelle({ versatz: 0 }); setWetter(w); stelle({ zeit, tag }, T0); return lage(T0, T0); };
const offen = L => (ort, d) => K.offen(ort, K.kontext(K.cleanStand({}), { ...L, min: Math.max(K.TAG0, Math.min(K.TAG1 - 0.1, L.min + d)) }, {}));
const regel = (L, x = {}) => Leute.regel(L, { offen: offen(L), ...x });
const da = (karte, L, f = () => true, x = {}) => { const R = regel(L, x); return Leute.leuteVon(karte).filter(q => f(q) && R.da(q)).length; };
const imOrt = o => q => q.ort === o || q.ort?.startsWith(`${o}.`);
const rows = m => m.layouts[0].map;

test('Statisten: Jeder belegte Platz des Verzeichnisses hat genau eine Person, keine Karte hat noch eine gemalte Menschen-Ebene', () => {
  assert.ok(Object.values(D.LEUTE).reduce((n, l) => n + l.p.length, 0) > 2900);
  const plaetze = new Map();
  for (const k of Leute.KARTEN) for (const q of Leute.leuteVon(k)) if (q.platz && q.platz !== 'personal') { const key = `${k}:${q.px},${q.py}`; assert.ok(!plaetze.has(key), `${key} doppelt`); plaetze.set(key, q); }
  for (const [id, o] of Object.entries(ORTE)) for (const p of o.spots.belegt || []) {
    if ((o.spots.parkplatz || []).some(q => q[0] === p[0] && q[1] === p[1])) continue; // Autos bleiben gebacken
    assert.ok(plaetze.has(`${o.map}:${p[0]},${p[1]}`), `${id} ${p}: im Verzeichnis belegt, aber niemand da`);
  }
  for (const m of Object.values(alleKarten)) { assert.ok(!m.bake.ppl); assert.ok(kartenId(m.bake) in alleKarten, m.id); }
});

test('Statisten: volle Lokale zur Essenszeit, leer außerhalb der Öffnungszeit; nachts liegt niemand am Pool; im Theater sitzt man nur zur Show', () => {
  const satt = da('la-sal', um('19:20'), q => !q.personal), alle = Leute.leuteVon('la-sal').filter(q => !q.personal).length;
  assert.ok(satt > alle * 0.8, `La Sal um 19:20: ${satt} von ${alle}`);
  assert.equal(da('la-sal', um('11:30')), 0, 'mittags zu: niemand, auch keine Köche');
  assert.ok(da('la-sal', um('06:35'), q => q.personal) > 0 && da('la-sal', um('06:35'), q => !q.personal) === 0, 'vor dem Öffnen steht schon das Personal');
  assert.equal(da('dona-palazzo', um('14:00')), 0); assert.ok(da('dona-palazzo', um('20:30')) > 70);
  const pool = q => q.art === 'liegt' && q.ort === 'pool-palace', P = Leute.leuteVon('out').filter(pool).length;
  assert.ok(da('out', um('11:30'), pool) > P * 0.8 && da('out', um('22:30'), pool) === 0 && da('out', um('06:00'), pool) === 0);
  assert.equal(da('out', um('22:30'), q => q.art === 'schwimmt'), 0);
  const publikum = q => q.art === 'publikum', N = Leute.leuteVon('out').filter(publikum).length;
  assert.ok(N > 200); assert.ok(da('out', um('20:45'), publikum) > N * 0.8, 'Show'); assert.ok(da('out', um('15:00'), publikum) < N * 0.05, 'nachmittags fast leer');
  setWetter('schoen');
});

test('Statisten: Regen und Flut leeren draußen alles bis auf ein paar Sture unterm Schirm; danach füllt es sich nach und nach; Feueralarm leert die Häuser', () => {
  const liegt = q => q.art === 'liegt', trocken = da('out', um('11:30'), () => true), regen = Leute.leuteVon('out').filter(q => regel(um('11:30', 'regen')).da(q));
  assert.ok(trocken > 1200); assert.ok(regen.length > 5 && regen.length < 80 && regen.every(q => q.schirm && liegt(q)), `${regen.length} Sture`);
  assert.equal(da('out', um('23:00', 'regen')), 0, 'nachts liegt auch im Regen keiner');
  assert.equal(da('out', um('11:30', 'flut')), 0, 'bei Flut sitzt, liegt und schwimmt niemand');
  const L = um('11:30'), n = [0, 25, 50, 75, 100].map(s => da('out', L, () => true, { trocken: s }));
  for (let i = 1; i < n.length; i++) assert.ok(n[i] > n[i - 1] + 100, `nach und nach: ${n}`);
  const nach = um('11:30', 'nachflut'); assert.ok(da('out', nach) < trocken * 0.4, 'nach der Flut dauert es');
  const alarm = { ...um('13:30'), ereignisse: ['weltlauf-feueralarm'] }; assert.equal(da('la-sal', alarm), 0);
  assert.equal(da('lobby-palace', um('13:30'), () => true, { innenNass: true }), 0, 'steht die Lobby unter Wasser, sitzt dort niemand');
  setWetter('schoen');
});

test('istGemalt mit Lage: Der Platz gehört dem Statisten nur, solange er da ist; die Gruppe kann sich setzen, und er kommt nicht auf ihren Schoß', () => {
  const T = testWelt(), p = ORTE['pool-palace'].spots.belegt[0], i = K.stellen('pool-palace', 'liege').findIndex(q => q[0] === p[0] && q[1] === p[1]);
  assert.ok(i >= 0 && K.istGemalt('pool-palace', p), 'ohne Lage gilt er immer (Platzvergabe der Figuren)');
  const an = z => { stelle({ versatz: 0 }); T.welt.stelle({ zeit: z, wetter: 'schoen' }); return K.istGemalt('pool-palace', p, { gast: (o, q) => Leute.haelt(o, q, regel(T.welt.lage)) }); };
  assert.ok(!an('06:05'), 'morgens ist die Liege frei');
  let belegt = 0; for (const z of ['11:05', '11:30', '15:30', '16:15']) if (an(z)) belegt++; assert.ok(belegt >= 2, 'zur Poolzeit liegt er dort');
  const q = Leute.leuteVon('out').find(x => x.px === p[0] && x.py === p[1]); assert.ok(!regel(um('11:30'), { besetzt: { has: k => k === `${p[0]},${p[1]}` } }).da(q), 'hat jemand den Platz, bleibt er weg');
  // durch die Laufzeit: früh am Tag ist die belegte Liege eine Stelle zum Reservieren, danach gehört sie der Gruppe
  T.view('out', Math.floor(p[0]), Math.floor(p[1])); T.welt.stelle({ zeit: '06:05', wetter: 'schoen' });
  const k = T.welt.kontext?.() || null;
  if (k) assert.equal(K.platzStand('liegen-liege', i, k).wer, null);
  T.welt.stelle({ neu: true });
});

test('Statisten im Bild: Wer geht, läuft zur Tür, statt zu verschwinden; wer außerhalb war, ist einfach weg; bei Regen drängen sie sich unter das Bardach', () => {
  const tueren = Object.entries(ibiza.legend).filter(([, d]) => d.enter).map(([c]) => { const y = rows(ibiza).findIndex(r => r.includes(c)); return [rows(ibiza)[y].indexOf(c), y]; });
  const M = createLeute('out', D, rows(ibiza), tueren), gez = [], g = { imageSmoothingEnabled: false, set fillStyle(c) { this.c = c; }, fillRect() { gez.push(this.c); }, drawImage() {} }, v = { x0: 40, y0: 90, x1: 60, y1: 120 };
  let weg = false; const R = { da: () => !weg, eilig: () => true, wartet: () => weg };
  for (let t = 0; t < 1000; t += 16) M.male(g, v, 1, t, R);
  const vorher = M.nahe(50, 105, 12).length; assert.ok(vorher > 20 && M.laufend === 0);
  weg = true; for (let t = 1000; t < 4000; t += 16) M.male(g, v, 1, t, R);
  assert.ok(M.laufend > 5, 'sie laufen');
  { // Herauszoomen, während sie laufen: neue Stücke, dieselben Leute
    const Z = createLeute('out', D, rows(ibiza), tueren); let raus = false; const Q = { sprung: 3, da: () => !raus, eilig: () => true, wartet: () => raus };
    for (let t = 0; t < 1000; t += 16) Z.male(g, v, 1, t, Q);
    raus = true; for (let t = 1000; t < 3500; t += 16) Z.male(g, v, 1, t, Q);
    const n = Z.laufend; for (let t = 3500; t < 3560; t += 16) Z.male(g, v, 0.5, t, Q); assert.ok(n > 5 && Z.laufend >= n - 1, `beim Zoomen verschwindet niemand: ${n} → ${Z.laufend}`);
  } assert.ok(gez.includes('#3F8EF5'));
  for (let t = 4000; t < 40_000; t += 16) M.male(g, v, 1, t, R);
  assert.equal(M.nahe(50, 105, 12).length, 0, 'alle Plätze leer'); assert.ok(M.laufend > 3, 'ein paar stehen unter dem Dach der Bossa');
  weg = false; for (let t = 40_000; t < 80_000; t += 16) M.male(g, v, 1, t, R);
  assert.equal(M.laufend, 0); assert.equal(M.nahe(50, 105, 12).length, vorher, 'alle wieder da');
  weg = true; M.male(g, { x0: 150, y0: 170, x1: 170, y1: 185 }, 1, 90_000, R); assert.equal(M.laufend, 0, 'frisch ins Bild gekommen: kein Auszug, sie waren schon fort');
  const feld = fluchtfeld(['.....', '.###.', '.....'], [[0, 0]]); assert.equal(feld.weit[2 * 5 + 4], 6);
});

test('Betreten und Zeitsprung: Niemand läuft hinaus, der zu dieser Zeit gar nicht da wäre', () => {
  // Sebis Handy, Nassau Sa 11:01: Das erste Bild entstand ohne Regel, alle saßen da und liefen dann gemeinsam zur Tür
  const quelle = readFileSync(new URL('../../js/quest/view.js', import.meta.url), 'utf8'), erst = quelle.indexOf("leute.male(vor.getContext('2d')");
  assert.ok(erst > quelle.indexOf('welt = world?.betritt(st, weltApi)') && /leute\.male\(vor\.getContext\('2d'\).*welt\?\.gaeste\?\.\(\)/.test(quelle), 'das erste Bild kennt die Regel der Welt');
  const T = testWelt(), W = T.welt, g = { fillRect() {}, drawImage() {} }, bild = { x0: 0, y0: 0, x1: 200, y1: 200 };
  W.stelle({ tag: 'sa', zeit: '11:01', wetter: 'schoen' });
  const v = T.view('nassau'), M = createLeute('nassau', D, rows(INTERIORS.nassau), [[10, 1]]); let t = 0;
  const lauf = ms => { let n = 0; for (const e = t + ms; t < e; t += 100) { M.male(g, bild, 1, t, v.ebene.gaeste()); n = Math.max(n, M.laufend); } return n; }, sitzen = () => M.leute.filter(q => q.st === 'da' && !q.personal).length;
  assert.equal(lauf(3000), 0, 'beim Betreten geht niemand');
  const frueh = sitzen(), vorher = v.ebene.gaeste().sprung; W.stelle({ zeit: '20:30' }); assert.ok(v.ebene.gaeste().sprung > vorher); assert.equal(lauf(3000), 0, 'nach dem Zeitsprung sitzen alle schon');
  const voll = sitzen(); assert.ok(voll > frueh + 20, `${frueh} → ${voll}`);
  W.stelle({ zeit: '11:01' }); assert.equal(lauf(3000), 0, 'zurück ebenso'); assert.ok(sitzen() < voll - 20);
  const n = v.ebene.gaeste().sprung; T.vor(1); assert.equal(v.ebene.gaeste().sprung, n, 'im Lauf der Uhr kommen und gehen sie zu Fuß');
  W.stelle({ neu: true }); setWetter('schoen');
});

test('Zurück aus Mission oder Hintergrund: Es ist, wie es um diese Zeit sein soll; niemand holt etwas nach', () => {
  const T = testWelt(), W = T.welt, sitzen = v => Leute.leuteVon('out').filter(q => q.art === 'liegt' && q.ort === 'pool-palace' && v.ebene.gaeste().da(q)).length;
  W.stelle({ tag: 'mi', zeit: '11:00', wetter: 'regen' }); let v = T.view('out', 47, 111); assert.ok(sitzen(v) < 20);
  v.ebene.verlaesst(); setWetter('schoen'); T.e.t += 8 * 60_000; v = T.view('out', 47, 111); // acht Minuten später, längst trocken
  const soll = Leute.leuteVon('out').filter(q => q.art === 'liegt' && q.ort === 'pool-palace' && regel(W.lage).da(q)).length;
  assert.ok(soll > 40 && sitzen(v) >= soll - 5, `der Pool trocknet nicht erst ab der Rückkehr: ${sitzen(v)} statt ${soll}`);
  // benannte Figuren: Es regnet seit Minuten, also ist keiner mehr am Rennen
  v.ebene.verlaesst(); setWetter('regen'); T.e.t += 5 * 60_000; v = T.view('out', 47, 111);
  assert.equal(W.figuren.figs.filter(f => f.c?.eilt).length, 0);
  for (const wetter of ['flut', 'nachflut']) { setWetter(wetter); W.stelle({ zeit: '13:00' }); assert.ok(v.ebene.gaeste().treiben.swim < 0.3, `${wetter}: niemand schwimmt im Hochwasser`); }
  // Der Wasserstand gehört zur Regel: Läuft die Karte trocken, gilt sie gleich neu
  setWetter('schoen'); const N = T.view('nassau'); let pegel = 0.6; N.pegel = () => pegel; W.stelle({ zeit: '20:30' });
  const q = () => Leute.leuteVon('nassau').filter(x => N.ebene.gaeste().da(x)).length; assert.equal(q(), 0); pegel = 0; assert.ok(q() > 40);
  W.stelle({ neu: true }); setWetter('schoen');
});

test('Aussehen: Jede Person hat in jeder Haltung ein Bild mit deckenden Punkten; Haltungen wechseln, sind aber meistens ruhig', () => {
  for (const k of Object.keys(D.LEUTE)) for (const q of lies(k, D.LEUTE, D.MASKEN, D.STOFFE)) { q.innen = k !== 'out'; const B = maleBild(q); assert.ok(q.maske || B.d.some((v, i) => i % 4 === 3 && v === 255), `${k} ${q.i} ${q.art} unsichtbar`); }
  const q = Leute.leuteVon('la-sal').find(x => !x.personal), posen = new Set(); let still = 0;
  for (let t = 0; t < 600_000; t += 2600) { const p = poseVon(q, t); posen.add(p); if (!p) still++; }
  assert.ok(posen.size >= 4 && still > 140, `${[...posen]} ${still}`);
});

test('Zurufe: kurz, passen in die Blase; zu jeder Zeit und jedem Wetter hat jede Sorte einen', () => {
  for (const l of Object.values(Leute.RUFE_ALLE)) for (const t of l) assert.ok(t.length <= 60, t);
  for (const w of ['schoen', 'regen']) for (const z of ['06:00', '12:00', '23:40']) { const L = um(z, w); for (const k of Leute.KARTEN) assert.ok(Leute.ruf(Leute.leuteVon(k)[0], L)); }
  const T = testWelt(), q = Leute.leuteVon('out').find(x => x.ort === 'pool-palace' && x.art === 'liegt'), v = T.view('out', 47, 111);
  assert.ok(v, 'die Welt läuft auch ohne Statisten in der Ansicht'); assert.ok(q);
  // Antippen: Er ruft etwas herüber, die Gruppe bleibt stehen; ein Tipp daneben läuft weiter
  let wach = 0; v.rt = () => 0; v.leute = () => ({ treffer: (x, y, r) => { const d = Math.hypot(x - q.px, y - q.py); return d < r ? { q, d } : null; }, wach: () => { wach++; }, nahe: () => [q] });
  T.welt.stelle({ zeit: '11:30' }); const vor = T.welt.blasen.length;
  const u = v.u; u.x = q.px + 3; u.y = q.py + 3;
  assert.equal(v.ebene.tipp(q.px, q.py), true); assert.ok(wach === 1 && T.welt.blasen.length === vor + 1 && T.welt.blasen.at(-1).fig === q);
  setWetter('schoen');
});

test('Regen draußen: Es bleibt voll genug (Bossa, Pool, Strand), jemand schwimmt und wird herausgepfiffen, bei Gewitter und Flut nicht; niemand kommt dazu', () => {
  const T = testWelt(), W = T.welt.figuren || F.baue(KARTEN, ORTE);
  const stehen = L => { for (const f of W.figs) f.c = null; return W.figs.map(f => ({ f, p: F.stand(W, f, L, { n: 0 }) })).filter(x => x.p); };
  const aus = (l, o) => l.filter(x => x.p.karte === 'out' && (!o || x.p.e?.ort?.startsWith(o)));
  for (const z of ['12:45', '15:30']) {
    const s = stehen(um(z)), r = stehen(um(z, 'regen')), f = stehen(um(z, 'flut'));
    assert.ok(aus(r).length >= 80 && aus(r, 'bossa').length >= 10 && aus(r, 'pool-palace').length >= 8 && aus(r, 'strand').length >= 8, `${z} Regen: ${aus(r).length}, Bossa ${aus(r, 'bossa').length}, Pool ${aus(r, 'pool-palace').length}, Strand ${aus(r, 'strand').length}`);
    assert.ok(aus(f, 'bossa').length >= 5 && aus(f).filter(x => x.f.def.id.startsWith('gaeste-')).every(x => ['steht', 'geht'].includes(x.p.haltung)), `${z} Flut`);
    assert.ok(r.length <= s.length + 40, `${r.length} statt ${s.length}`);
  }
  const nass = (z, w) => aus(stehen(um(z, w))).filter(x => x.p.haltung === 'schwimmt' && x.f.def.tags?.includes('gast')).length;
  assert.ok(nass('10:58', 'regen') >= 1, 'erst recht schwimmen'); assert.ok(nass('11:14', 'regen') < 2 && aus(stehen(um('11:14', 'regen')), 'pool-palace').some(x => /herausgepfiffen/.test(x.p.e.tut)), 'herausgepfiffen'); assert.equal(nass('10:58', 'flut'), 0);
  assert.ok(aus(stehen(um('11:14', 'regen')), 'pool-palace').some(x => x.f.def.id === 'gaeste-rettung'), 'der Rettungsschwimmer steht am Becken');
  const L = um('10:58', 'regen'), G = { ...L, wetter: { ...L.wetter, gewitter: true } }; assert.equal(aus(stehen(G)).filter(x => x.p.haltung === 'schwimmt' && x.f.def.tags?.includes('gast')).length, 0, 'bei Gewitter nie');
  setWetter('schoen'); assert.ok(!wetter().gewitter);
});

test('Bewegte Kulisse: Schwimmer und Spaziergänger folgen der Tageszeit, nachts ist das Becken leer; ohne Welt (Missionen) bleiben alle', () => {
  const zahl = los => { let n = 0; const g = new Proxy({}, { get: (_, p) => (p === 'fillStyle' ? '' : () => { n++; }), set: () => true }); lifeDraw(g, { movers: ibiza.life.movers.filter(m => m.k === 'swim') }, { x0: 0, y0: 0, x1: 224, y1: 224 }, 5000, null, los); return n; };
  const tag = regel(um('11:30')).treiben, nacht = regel(um('21:31')).treiben, nach = regel(um('11:30', 'nachflut')).treiben;
  assert.ok(zahl(tag) === zahl(null) && zahl(null) > 0 && zahl(nacht) === 0); assert.ok(nach.swim < 0.5 && nacht.walk > 0.1);
  setWetter('schoen');
});
