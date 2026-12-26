// Ibiza-Welt, Paket „fahrt“: Klettern über Balkone, Lüftung, Wäscherutsche, die Tabelle offiziell/dämlich Zeile für Zeile und die Flucht von Anfang bis Ende
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { ORTE } from '../../js/ibiza/orte.gen.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { FLUEGEL, aussicht } from '../../js/ibiza/fahrt/klettern.js';
import { GITTER, KREUZUNG, HOERT } from '../../js/ibiza/fahrt/schacht.js';
import { TABELLE } from '../../js/ibiza/fahrt/wege.js';
import { erreichbar } from '../../js/ibiza/entdecken/hilfen.js';
import { testWelt, ohneZufall } from './hilfe.mjs';
ohneZufall();
const S = T => T.welt.stand, M = T => S(T).pakete.fahrt, W = (T, id) => K.leibVon(S(T), id).werte, ICH = 'christian';
const geh = (T, x, y) => { for (const u of T.v.st.units) { u.x = x + 0.5; u.y = y + 0.5; } T.e.t += 16; T.welt.takt(16); };
const nimm = (T, re) => { const i = T.welt.blatt?.wahl?.findIndex(o => re.test(o.text)) ?? -1; assert.ok(i >= 0, `Option ${re} fehlt: ${JSON.stringify(T.welt.blatt?.wahl?.map(o => o.text))}`); assert.ok(!T.welt.blatt.wahl[i].aus, `Option ${re} gesperrt: ${T.welt.blatt.wahl[i].grund}`); T.welt.waehle(i); };
function los({ team = [ICH, 'hildegard'], zeit = '12:00', karte = 'out', at = [70, 121], rng = () => 0.1, tag = 'di' } = {}) { stelle({ versatz: 0 }); const T = testWelt({ team, rng }); T.v = T.view(karte, at[0] + 0.5, at[1] + 0.5, team.length); T.welt.stelle({ zeit, tag, neu: true }); T.welt.takt(16); T.welt.zu(); return T; }
// Nach versetze lädt im Spiel die App die Karte: hier von Hand
const an = T => { const o = T.e.versetzt.at(-1); T.v = T.view(o.karte, o.x + 0.5, o.y + 0.5, 2); T.e.t += 16; T.welt.takt(16); return o; };
const jagd = T => { T.welt.tun({ wirkung: { jagd: { grund: 'Test' } } }); assert.ok(T.welt.jagd); }, hatWeg = (T, id) => S(T).alben['fahrt-wege']?.[`fahrt-w-${id}`] != null, flucht = (T, id) => S(T).alben['fahrt-flucht']?.[`fahrt-f-${id}`] != null;

test('Ohne Karte ins eigene Zimmer: Regenrinne am Flügel 3000 hinauf auf den eigenen Balkon', () => {
  const T = los(); S(T).flags.zimmer = 'wing-3000.zimmer-3102'; delete S(T).tasche.zimmerkarte; T.welt.punkt('fahrt-hoch-3000'); assert.match(T.welt.blatt.text, /3102, eurer/); nimm(T, /Hochklettern/); assert.equal(an(T).karte, 'wing-3000'); assert.ok(S(T).flags['zimmer-drin']); assert.ok(hatWeg(T, 'zimmer') && !hatWeg(T, 'fremd')); assert.equal(K.hat(S(T), 'zimmerkarte'), 0); T.vor(1); assert.equal(T.v.u.y > 23, true, 'steht auf dem Balkon');
});
test('Jeder Flügel ist von außen zu erklettern, und vom ersten bis zum letzten Balkon kommt man am Geländer entlang', () => {
  for (const f of FLUEGEL) { const T = los({ at: f.at, zeit: '12:00' }); T.welt.punkt(`fahrt-hoch-${f.nr}`); nimm(T, /Hochklettern/); const o = an(T); assert.equal(o.karte, `wing-${f.nr}`); let z = f.zimmer.find(n => M(T).balkon[n]); const l = z === f.zimmer[0] ? f.zimmer : [...f.zimmer].reverse(); assert.equal(z, l[0]);
    for (const n of l.slice(1)) { T.welt.zu(); T.welt.punkt(`fahrt-balkon-${z}`); nimm(T, new RegExp(`Hinüber zu ${n}`)); assert.ok(M(T).balkon[n], `${z} → ${n}`); z = n; const p = K.REG.punkte.get(`fahrt-balkon-${z}`); assert.deepEqual([Math.floor(T.v.u.x), Math.floor(T.v.u.y)], p.at, `steht wirklich auf ${z}`); } T.welt.zu(); T.welt.punkt(`fahrt-balkon-${z}`); nimm(T, /Hinunter/); assert.equal(an(T).karte, 'out'); assert.ok(hatWeg(T, 'fremd')); }
});
test('Aussicht: weit, Viktor, Pegel, nass und satt machen es schwerer', () => {
  const T = los(), k = T.welt.kontext(), a = aussicht(k, 0); assert.ok(aussicht(k, 2) < a); assert.ok(aussicht({ ...k, team: ['viktor'], fuer: ['viktor'] }, 0) < a); for (const w of [ICH, 'hildegard']) W(T, w).pegel = 72; T.vor(1); assert.ok(aussicht(T.welt.kontext(), 0) < a - 0.2);
});
test('Es misslingt: Busch, Pool (am Flügel 3000) oder ein bewohnter Balkon; der Bewohner sagt etwas und erkennt einen am nächsten Tag', () => {
  const f = FLUEGEL.find(x => x.nr === 3000), fall = (art, zeit = '10:00') => { let r = [0.99]; const T = los({ karte: 'wing-3000', at: [3, 24], zeit, rng: () => r.shift() ?? 0.1 }); T.welt.punkt('fahrt-balkon-3102'); r = [0.99, art]; nimm(T, /Hinüber/); return T; };
  const B = fall(0.1); assert.equal(B.e.versetzt.at(-1).karte, 'out'); assert.ok(S(B).zust['fahrt-blaetter']); const P = fall(0.5); assert.deepEqual([P.e.versetzt.at(-1).x, P.e.versetzt.at(-1).y], f.pool); assert.equal(W(P, ICH).nass, 100);
  const N = fall(0.9); assert.ok(M(N).balkon[f.wohnt]); assert.equal(N.welt.blatt.name, f.name); assert.equal(N.welt.blatt.text, f.erst); nimm(N, /Falscher Balkon/); N.welt.zu(); assert.equal(S(N).merk['fahrt-bewohner-3000'].hoeflich, 1);
  N.welt.stelle({ zeit: '12:30', tag: 'mi' }); N.vor(1); N.welt.sprich('fahrt-bewohner-3000'); assert.equal(N.welt.blatt.text.includes(f.tags), true);
});
test('Fremdes Zimmer: hineinschauen ist frei, mitnehmen ist Einbruch mit 25, hinaus geht es durch die Tür', () => {
  const T = los({ karte: 'wing-2000', at: [3, 24] }); T.welt.punkt('fahrt-balkon-2102'); nimm(T, /Ins Zimmer/); assert.equal(S(T).akte.length, 0); nimm(T, /Bademantel/); assert.equal(K.hat(S(T), 'fahrt-bademantel'), 1); assert.equal(S(T).akte.at(-1).schwere, 25); assert.ok(K.REG.dinge.get('fahrt-bademantel').tags.includes('diebesgut')); T.welt.tun({ wirkung: { jagd: false } }); T.welt.zu();
  T.welt.punkt('fahrt-balkon-2102'); nimm(T, /Ins Zimmer/); const o = T.welt.blatt.wahl.find(x => /Bademantel/.test(x.text)); assert.ok(o.aus); nimm(T, /durch die Tür/); assert.ok(T.v.u.y < 16, 'im Flur');
});
test('Bewohner sitzen auf einem Balkon, auf dem man stehen kann, und liegen mittags am Pool', () => {
  const T = los({ zeit: '10:00' }), w = id => F.stand(T.welt.figuren, T.welt.figuren.figs.find(x => x.def.id === id), T.welt.lage); for (const f of FLUEGEL) { const p = w(`fahrt-bewohner-${f.nr}`); assert.equal(p.karte, `wing-${f.nr}`); assert.ok(p.y > 23.5, `${f.nr}: ${p.y}`); }
  T.welt.stelle({ zeit: '13:00' }); T.vor(1); for (const f of FLUEGEL) assert.equal(w(`fahrt-bewohner-${f.nr}`).karte, 'out');
});
test('Lüftung: mindestens acht Gitter an echten, begehbaren Orten, alle miteinander verbunden; jede Kreuzung führt überall hin', () => {
  assert.ok(GITTER.length >= 8); const T = los(), G = T.welt.figuren.N.G; for (const g of GITTER) assert.ok(G[g.karte].frei(...g.at), g.id); assert.ok(new Set(GITTER.map(g => g.karte)).size >= 7);
  const da = new Set(['mitte']), q = ['mitte']; while (q.length) { const x = KREUZUNG[q.pop()]; for (const n of [...(x?.ab || []), ...(x?.zu || [])]) if (!da.has(n)) { da.add(n); q.push(n); } } for (const g of GITTER) assert.ok(da.has(g.id), g.id); assert.equal(da.size, GITTER.length + Object.keys(KREUZUNG).length);
});
const schacht = (T, von, nach) => { // kriecht vom Gitter von zum Gitter nach, nur nach dem, was dasteht
  const G = GITTER.find(g => g.id === nach), kreuz = id => Object.keys(KREUZUNG).find(x => KREUZUNG[x].ab.includes(id)), R = { mitte: /wo es zieht/, west: /wo es warm/, ost: /wo es tropft/ };
  T.welt.punkt(`fahrt-gitter-${von}`); nimm(T, /Hineinkriechen/); const a = kreuz(von), b = kreuz(nach); if (a !== b) { if (a !== 'mitte' && b !== 'mitte') nimm(T, R.mitte); nimm(T, R[b]); } nimm(T, new RegExp(S(T).flags[`fahrt-g-${nach}`] ? G.name : G.zeichen)); assert.match(T.welt.blatt.name, new RegExp(G.name.split(',')[0]));
};
test('Im Schacht: nach Geruch und Geräusch wählen, lauschen (echte Hinweise), woanders hinaus; Staub bis zum nächsten Wasser', () => {
  const T = los({ karte: 'lobby-palace', at: [29, 5], rng: () => 0.95 }); schacht(T, 'lobby', 'spa'); nimm(T, /Lauschen/); assert.ok(T.welt.blatt.text.length > 40); nimm(T, /hinunter/); assert.equal(an(T).karte, 'spa'); assert.ok(hatWeg(T, 'spa')); assert.ok(S(T).zust['fahrt-staubig']); W(T, ICH).nass = 60; W(T, 'hildegard').nass = 60; T.vor(1); assert.ok(!K.aktivVon(S(T), ICH).includes('fahrt-staubig'));
  const k = T.welt.kontext(); K.wirke({ tat: { was: 'Testtat', zeuge: false } }, k); assert.match(HOERT.akte(k), /Testtat/); assert.match(HOERT.essen(k), /Abendessen|Mittagessen/); for (const h of Object.values(HOERT)) assert.ok(h(k).length > 10);
  assert.match(HOERT.funk(k), /Montse|Ortega|Carmen/);
});
test('Zu satt oder Viktor: Man bleibt stecken und kommt immer wieder heraus, spätestens durch die Decke', () => {
  const T = los({ team: ['viktor', ICH], karte: 'lobby-palace', at: [29, 5], rng: () => 0.2 }); T.welt.punkt('fahrt-gitter-lobby'); nimm(T, /Hineinkriechen/); assert.equal(T.welt.blatt.name, 'Steckt fest'); assert.match(T.welt.blatt.text, /Viktor/); nimm(T, /ziehen lassen/); assert.equal(T.welt.blatt.name, 'Lüftungsschacht');
  let r = 0.01; const D = los({ team: [ICH], karte: 'lobby-palace', at: [29, 5], rng: () => r }); W(D, ICH).satt = 92; D.vor(1); D.welt.punkt('fahrt-gitter-lobby'); nimm(D, /Hineinkriechen/); assert.equal(D.welt.blatt.name, 'Steckt fest'); r = 0.99; nimm(D, /Luft anhalten/); nimm(D, /Luft anhalten/); nimm(D, /Warten/); assert.ok(D.e.versetzt.length || D.e.gesagt.some(t => /Deckenplatte/.test(t))); assert.ok(W(D, ICH).satt < 92);
});
// Jeder dämliche Weg der Tabelle, von der Stelle aus gespielt, an der man ihn findet
const DAEMLICH = {
  zimmer: () => { const T = los(); S(T).flags.zimmer = 'wing-3000.zimmer-3102'; T.welt.punkt('fahrt-hoch-3000'); nimm(T, /Hochklettern/); return T; }, fremd: () => { const T = los({ at: [48, 87] }); T.welt.punkt('fahrt-hoch-2000'); nimm(T, /Hochklettern/); return T; },
  personal: () => { const T = los({ karte: 'wing-3000', at: [22, 14] }); T.welt.punkt('fahrt-rutsche-3000'); nimm(T, /^Rutschen/); assert.equal(an(T).karte, 'personal'); return T; }, waesche: () => { const T = los({ karte: 'personal', at: [17, 6], zeit: '13:20' }); T.welt.punkt('fzg:fahrt-waeschewagen'); nimm(T, /Hineinsetzen/); return T; },
  wine: () => { const T = los({ at: [157, 127], zeit: '20:00' }); T.welt.punkt('fahrt-ranken'); nimm(T, /Hinauf/); assert.equal(an(T).karte, 'first-wine'); return T; }, nassau: () => { const T = los({ at: [194, 191] }); T.welt.punkt('fahrt-brandung'); nimm(T, /Hineinspringen/); T.welt.steigAus(); T.welt.zu(); geh(T, 195, 183); T.welt.punkt('fahrt-schiffbruch'); nimm(T, /gekentert/); assert.equal(an(T).karte, 'nassau'); return T; },
  insel: () => { const T = los({ at: [75, 122] }); T.welt.punkt('fahrt-rein-ovalada'); nimm(T, /Hineinspringen/); geh(T, 82, 124); T.welt.punkt('fahrt-insel'); return T; }, pool: () => { const T = los({ at: [90, 62] }); T.welt.punkt('fzg:fahrt-golfwagen'); nimm(T, /Kurzschließen/); T.welt.zu(); geh(T, 44, 98); T.welt.punkt('fahrt-rampe-palace'); nimm(T, /Geradeaus/); return T; },
  boot: () => { const T = los({ at: [107, 190] }); T.welt.punkt('fzg:fahrt-tretboot'); nimm(T, /Rutschen Sie/); return T; },
  ...Object.fromEntries(GITTER.filter(g => g.weg).map(g => [g.weg, () => { const T = los({ karte: 'lobby-palace', at: [29, 5], rng: () => 0.95 }); schacht(T, 'lobby', g.id); nimm(T, /hinunter/); if (g.karte !== 'lobby-palace') assert.equal(an(T).karte, g.karte); return T; }])),
};
test('Tabelle offiziell/dämlich: mindestens zwölf Ziele, jeder dämliche Weg geht wirklich, sein Zettel hängt vor Ort und steht danach im Tagebuch', () => {
  assert.ok(TABELLE.length >= 12); const doku = readFileSync(new URL('../../docs/ibiza/fahrt.md', import.meta.url), 'utf8');
  for (const z of TABELLE) { for (const f of ['offiziell', 'daemlich', 'risiko', 'reiz', 'kritzel']) assert.ok(z[f], `${z.id}: ${f}`); assert.ok(DAEMLICH[z.id], `${z.id}: ungeprüft`); assert.ok(hatWeg(DAEMLICH[z.id](), z.id), `${z.id}: Weg nicht gutgeschrieben`); assert.ok(doku.includes(`| ${z.ziel} |`), `${z.id} steht in der Doku`);
    const p = K.REG.punkte.get(`fahrt-zettel-${z.id}`), T = los({ karte: p.karte, at: p.at }); T.welt.punkt(p.id); assert.match(T.welt.blatt.text, /Filzstift/); nimm(T, /Merken/); assert.ok(JSON.stringify(S(T).buch).includes(z.ziel), `${z.id}: Tagebuch`); }
});
test('Jede Stelle ist zu Fuß zu erreichen (Balkone: vom Geländer aus), und vom Rand wie aus dem Wasser antippbar', () => {
  for (const p of K.REG.punkte.values()) if (p.id.startsWith('fahrt-') && !p.id.startsWith('fahrt-balkon-')) { const O = p.ort && ORTE[p.ort], [x, y] = p.at ? [p.at[0] + 0.5, p.at[1] + 0.5] : O.spots[p.platz][p.i || 0], G = erreichbar(p.karte || O.map), nah = (a, b, r) => { for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) { const m = Math.floor(a) + u, n = Math.floor(b) + v; if (G.frei(m, n) && Math.hypot(m + 0.5 - a, n + 0.5 - b) <= r) return true; } return false; };
    assert.ok(nah(x, y, 2.3) || (p.vor && nah(...p.vor, 1)), `${p.id} ${x}/${y}`); }
  for (const f of FLUEGEL) for (const z of f.zimmer) { const p = K.REG.punkte.get(`fahrt-balkon-${z}`); assert.equal(erreichbar(p.karte).G.rows[p.at[1]][p.at[0]], '.', `${p.id}: man steht darauf`); }
  const T = los({ at: [75, 122] }); T.v.ebene.tipp(82.5, 125.5); for (let i = 0; i < 10; i++) { T.e.t += 50; T.welt.takt(50); } assert.match(T.welt.blatt?.text || '', /Hinschwimmen|mitten im ovalen Pool/); T.welt.zu();
});
test('In der Jagd: Rinne, Gitter, Rutsche und Gestrüpp hängen die Security ab, und die Sammlung merkt sich, womit', () => {
  const A = los(); jagd(A); A.welt.punkt('fahrt-hoch-3000'); nimm(A, /Hochklettern/); assert.equal(A.welt.jagd, null); assert.ok(flucht(A, 'balkon')); const B = los({ karte: 'lobby-palace', at: [29, 5], rng: () => 0.95 }); jagd(B); B.welt.punkt('fahrt-gitter-lobby'); assert.match(B.welt.blatt.text, /angelehnt/); nimm(B, /Hineinkriechen/); assert.equal(B.welt.jagd, null); assert.ok(flucht(B, 'schacht')); assert.equal(B.welt.blatt.name, 'Lüftungsschacht');
  for (const p of K.REG.punkte.values()) if (/^fahrt-(hoch|balkon|gitter|rutsche|rein|rampe|insel|ranken)/.test(p.id)) assert.ok(p.jagd, `${p.id} ist in der Jagd antippbar`); for (const id of ['fahrt-golfwagen', 'fahrt-tretboot', 'fahrt-roller', 'fahrt-waeschewagen']) assert.ok(K.REG.fahrzeuge.get(id).jagd);
});
test('Von Anfang bis Ende: Golfwagen klauen, verfolgt in den Pool, hinüberschwimmen, Rinne hinauf, nach Hause; am Ende stimmen Akte, Sammlung und Welt', () => {
  const T = los({ team: [ICH, 'micha'], at: [90, 62], zeit: '15:00' }); S(T).flags.zimmer = 'wing-3000.zimmer-3102'; T.welt.punkt('fzg:fahrt-golfwagen'); nimm(T, /Kurzschließen/); T.welt.zu(); if (!T.welt.jagd) jagd(T); for (let i = 0; i < 20; i++) { T.e.t += 50; T.welt.takt(50); } assert.equal(S(T).in, 'fahrt-golfwagen');
  geh(T, 76, 121); T.welt.punkt('fahrt-rampe-ovalada'); nimm(T, /Geradeaus/); assert.equal(S(T).in, 'fahrt-schwimmen'); T.welt.zu(); if (!T.welt.jagd) jagd(T); for (let i = 0; i < 900 && T.welt.jagd; i++) { T.e.t += 50; T.welt.takt(50); } assert.equal(T.welt.jagd, null, 'im Wasser kommt keiner nach'); assert.ok(flucht(T, 'wasser') || flucht(T, 'wagen')); T.welt.zu();
  geh(T, 77, 121); assert.ok(T.welt.steigAus()); geh(T, 70, 121); T.welt.punkt('fahrt-hoch-3000'); nimm(T, /Hochklettern/); an(T); assert.ok(S(T).flags['zimmer-drin']); assert.deepEqual(['zimmer', 'pool'].map(id => hatWeg(T, id)), [true, true]); assert.ok(S(T).akte.some(a => /geklaut/.test(a.was)) && S(T).akte.some(a => /versenkt/.test(a.was)));
  const c = K.cleanStand(JSON.parse(JSON.stringify(S(T)))); assert.deepEqual(c.pakete.fahrt, M(T)); assert.equal(c.pakete.fahrt.pool.wo, 'ovalada'); assert.equal(ORTE['pool-ovalada'].map, 'out');
});

test('Balkon, „Ins Zimmer schauen“: Ob drinnen jemand ist, sagt die Belegung des Pakets einbruch; was man sieht, passt zu dem, der dort wohnt', async () => {
  const { bewohner, daheim, ZIMMER } = await import('../../js/ibiza/einbruch/bewohner.js');
  const auf = (z, zeit) => { const p = K.REG.punkte.get(`fahrt-balkon-${z}`), T = los({ karte: p.karte, at: p.at, zeit }); T.welt.punkt(`fahrt-balkon-${z}`); return T; }, schaut = T => T.welt.blatt.wahl.find(o => /Ins Zimmer schauen/.test(o.text));
  // 3104, Herr Dombrowski: vormittags am Pool, um 13:30 auf dem Zimmer
  const leer = auf(3104, '11:00'); assert.equal(daheim(bewohner(3104), leer.welt.kontext()), false); assert.ok(schaut(leer)); nimm(leer, /Ins Zimmer schauen/); assert.match(leer.welt.blatt.text, /Es ist keiner da\.$/);
  const voll = auf(3104, '13:30'); assert.equal(daheim(bewohner(3104), voll.welt.kontext()), true); assert.ok(!schaut(voll), 'Herr Dombrowski ist auf dem Zimmer: Hineinschauen und „Es ist keiner da“ gibt es nicht');
  // jeder Balkon zu sechs Tageszeiten: Die Wahl steht genau dann da, wenn das Zimmer laut einbruch leer ist
  const balkone = FLUEGEL.flatMap(f => f.zimmer).filter(z => ZIMMER.includes(z)), wahl = z => K.REG.punkte.get(`fahrt-balkon-${z}`).rede[0].wahl.find(o => o.text === 'Ins Zimmer schauen'); assert.ok(balkone.length >= 35, `${balkone.length} Balkone`);
  for (const zeit of ['08:00', '10:00', '12:00', '15:00', '18:00', '21:00']) { const T = los({ zeit }), k = T.welt.kontext(); for (const z of balkone) assert.equal(K.gilt(wahl(z).wenn, k), !daheim(bewohner(z), k), `${z} um ${zeit}`); }
  // die Beschreibung widerspricht dem Bewohner nicht: Zettel an Heinz nur bei Rentnern, sortierte Socken nur bei Frühaufstehern, das Hochzeitskleid nur bei den Frischvermählten
  const T = los(), k = T.welt.kontext();
  for (const z of balkone) { const B = bewohner(z), r = K.REG.punkte.get(`fahrt-balkon-${z}`).rede.find(q => q.id === 'drin'), t = r.sagt(k); assert.match(t, / Es ist keiner da\.$/); assert.ok(typeof r.wahl[0].text(k) === 'string' && typeof r.wahl[0].sagt(k) === 'string');
    if (/Heinz/.test(t)) assert.equal(B.art, 'rentner', `${z} ${B.name}: ${t}`); if (/Socken/.test(t)) assert.equal(B.art, 'sportler', `${z} ${B.name}: ${t}`); if (/Hochzeitskleid/.test(t)) assert.equal(B.fig, 'entdecken-okafor', `${z} ${B.name}: ${t}`);
    assert.doesNotMatch(t, /Auf dem Bett/, `${z}: Was auf dem Bett liegt, beschreibt das Paket einbruch`); }
});
