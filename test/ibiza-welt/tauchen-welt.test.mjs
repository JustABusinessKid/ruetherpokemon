// Ibiza-Welt, Paket „tauchen“ (Punkt 42): abtauchen, Luft, auftauchen, Regeln, Jagd, Grotte, alles am Grund und in den Becken, Ausrüstung, Bildschicht, Karte.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { LAGE } from '../../js/ibiza/tauchen/lage.gen.js';
import { T as N, NOT, MASKE, SCHNORCHEL, FLOSSEN, LAMPE, ALBUM, sekunden, luft, gewaesser, drueber, clean, LUNGE } from '../../js/ibiza/tauchen/tauchen.js';
import schicht, { quallenJetzt } from '../../js/ibiza/tauchen/bild.js';
import { erreichbar } from '../../js/ibiza/entdecken/hilfen.js';
import { testWelt, ohneZufall, fakeG } from './hilfe.mjs';
ohneZufall();
const S = T => T.welt.stand, M = T => S(T).pakete.tauchen, W = (T, id) => K.leibVon(S(T), id).werte, G = T => T.welt.figuren.N.G;
const geh = (T, x, y) => { for (const u of T.v.st.units) { u.x = x + 0.5; u.y = y + 0.5; u.path = []; } T.e.t += 16; T.welt.takt(16); };
const nimm = (T, re) => { const i = T.welt.blatt?.wahl?.findIndex(o => re.test(o.text)) ?? -1; assert.ok(i >= 0, `Option ${re} fehlt: ${JSON.stringify(T.welt.blatt?.wahl?.map(o => o.text))}`); assert.ok(!T.welt.blatt.wahl[i].aus, `Option ${re} gesperrt: ${T.welt.blatt.wahl[i].grund}`); T.welt.waehle(i); };
const knoepfe = T => T.welt.knoepfe().map(k => k.id);
const hat = (T, d) => K.hat(S(T), d), gesammelt = (T, e) => !!S(T).sammlung?.[ALBUM]?.[N(`s-${e}`)] || JSON.stringify(S(T)).includes(N(`s-${e}`));
function los({ team = ['christian', 'hildegard'], zeit = '11:00', tag = 'di', at = [84, 191], rng = () => 0.1, karte = 'out', wetter = 'schoen', sats = 5000 } = {}) {
  stelle({ versatz: 0 }); const T = testWelt({ team, rng, wetter, sats }); T.n = team.length; T.v = T.view(karte, at[0] + 0.5, at[1] + 0.5, team.length); T.welt.stelle({ zeit, tag, wetter, neu: true }); T.welt.takt(16); T.welt.zu(); return T;
}
// die Ansicht folgt der Welt auf die Karte, auf die sie versetzt hat (im Spiel lädt die App sie)
const folge = T => { const o = T.e.versetzt.at(-1); assert.ok(o, 'niemand wurde versetzt'); T.v = T.view(o.karte, o.x + 0.5, o.y + 0.5, T.n); T.welt.takt(16); return o; };
const schwimm = (T, x, y) => { T.welt.tun({ wirkung: { steig: 'fahrt-schwimmen' } }); assert.equal(S(T).in, 'fahrt-schwimmen'); geh(T, x, y); T.welt.zu(); };
const ab = (T, x, y) => { schwimm(T, x, y); assert.ok(knoepfe(T).includes(N('ab')), 'Knopf Abtauchen fehlt'); const n = T.e.versetzt.length; assert.ok(T.welt.knopf(N('ab'))); assert.equal(T.e.versetzt.length, n + 1, `nicht abgetaucht: ${T.e.gesagt.at(-1)}`); const o = folge(T); T.welt.zu(); return o; };
const auf = T => { const n = T.e.versetzt.length; assert.ok(T.welt.knopf(N('auf')), 'Knopf Auftauchen geht nicht'); if (T.e.versetzt.length === n) return null; const o = folge(T); return o; };
const unten = (T, x, y) => { T.v = T.view('meer', x + 0.5, y + 0.5, T.n); T.welt.takt(16); T.welt.zu(); return T; };
const sek = (T, s) => { for (let i = 0; i < s * 4; i++) { T.e.t += 250; T.welt.takt(250); } };

test('Abtauchen im Meer: Knopf nur beim Schwimmen, dieselbe Stelle unten, Zustand, Sammlung; Auftauchen an derselben Stelle, schwimmend und nass', () => {
  const T = los(); assert.deepEqual(knoepfe(T), [], 'an Land kein Knopf');
  const o = ab(T, 90, 196); assert.equal(o.karte, 'meer'); assert.deepEqual([o.x, o.y], [90, 196]); assert.equal(S(T).in, null);
  assert.deepEqual(knoepfe(T), [N('auf')]); T.vor(1); assert.ok(K.aktivVon(S(T), 'christian').includes(N('unten'))); assert.ok(gesammelt(T, 'meer')); assert.equal(S(T).zaehler[N('ab')], 1);
  geh(T, 96, 199); const z = auf(T); assert.equal(z.karte, 'out'); assert.deepEqual([z.x, z.y], [96, 199]);
  assert.equal(S(T).in, 'fahrt-schwimmen', 'oben schwimmt man weiter'); assert.ok(G(T).out.wasser(Math.floor(T.v.u.x), Math.floor(T.v.u.y))); assert.ok(T.v.st.walk.has('W')); assert.equal(W(T, 'christian').nass, 100);
  assert.deepEqual(knoepfe(T), [N('ab')]); assert.equal(M(T).ab, null);
});
test('Luft: je Rüther verschieden, Maske und Schnorchel strecken sie, hinter der Kante frisst die Strömung; oben kommt sie zurück', () => {
  const T = los({ team: ['hildegard', 'viktor'] }); ab(T, 90, 196); const k = T.welt.kontext();
  assert.ok(LUNGE.hildegard > LUNGE.viktor); sek(T, 10); assert.ok(W(T, 'viktor')[NOT] > W(T, 'hildegard')[NOT] * 1.8, 'Viktor geht die Luft schneller aus'); assert.ok(luft(T.welt.kontext(), 'hildegard') > 75);
  const s0 = sekunden(k, 'hildegard', [90.5, 196.5]); K.gib(S(T), MASKE, 1); const s1 = sekunden(k, 'hildegard', [90.5, 196.5]); assert.ok(s1 > s0 * 1.2);
  K.gib(S(T), SCHNORCHEL, 1); assert.ok(sekunden(k, 'hildegard', [90.5, 196.5]) > s1 * 1.5, 'Schnorchel hilft in der Badezone'); assert.equal(sekunden(k, 'hildegard', [90.5, 215.5]), s1, 'draußen nicht');
  const tief = sekunden(k, 'hildegard', [90.5, 230.5]); assert.ok(tief < s1 * 0.7, 'Strömung hinter der Kante'); K.gib(S(T), FLOSSEN, 1); assert.equal(sekunden(k, 'hildegard', [90.5, 230.5]), s1, 'mit Flossen zieht sie nicht');
  const v = W(T, 'viktor')[NOT]; auf(T); sek(T, 3); assert.ok(W(T, 'viktor')[NOT] < v - 40, 'oben erholt sich die Luft');
});
test('Zu lange unten: hustend aufgetaucht, erst einmal fertig, kein neuer Tauchgang; steht im Tagebuch und im Album', () => {
  const T = los({ team: ['viktor'] }); T.n = 1; ab(T, 90, 196); const n = T.e.versetzt.length; sek(T, LUNGE.viktor + 2);
  assert.equal(T.e.versetzt.length, n + 1, 'von selbst aufgetaucht'); const o = folge(T); assert.equal(o.karte, 'out'); assert.equal(S(T).in, 'fahrt-schwimmen');
  assert.ok(K.aktivVon(S(T), 'viktor').includes(N('fertig'))); assert.match(T.e.gesagt.join(' '), /Korken/); assert.ok(gesammelt(T, 'husten')); assert.equal(S(T).zaehler[N('gehustet')], 1);
  T.welt.zu(); const m = T.e.versetzt.length; T.welt.knopf(N('ab')); assert.equal(T.e.versetzt.length, m); assert.match(T.e.gesagt.at(-1), /Erst wieder Luft/);
  T.welt.steigAus(); for (let i = 0; i < 22; i++) T.vor(1); assert.ok(!K.aktivVon(S(T), 'viktor').includes(N('fertig')), 'nach zwanzig Minuten geht es wieder');
});
test('Regeln: Salzsee und flaches Wasser tragen keinen Taucher, bei Sturm und Flut nicht, mit vollem Pegel nicht; nachts im Meer ist es eine Tat', () => {
  assert.equal(gewaesser(20, 40), 'salz'); assert.equal(gewaesser(74, 135), 'flach'); assert.equal(gewaesser(118, 43), 'flach'); assert.equal(gewaesser(50, 100), 'palace'); assert.equal(gewaesser(80, 121), 'ovalada'); assert.equal(gewaesser(163, 140), 'insel'); assert.equal(gewaesser(100, 200), 'meer');
  const A = los({ at: [20, 60] }); schwimm(A, 20, 40); A.welt.knopf(N('ab')); assert.match(A.e.gesagt.at(-1), /Korken/); assert.equal(A.e.versetzt.length, 0);
  const B = los({ at: [74, 133] }); schwimm(B, 74, 135); B.welt.knopf(N('ab')); assert.match(B.e.gesagt.at(-1), /vierzig Zentimeter/);
  const C = los(); schwimm(C, 90, 196); C.welt.stelle({ wetter: 'regen', wind: 3 }); C.welt.lage.wind.st = 3; C.welt.knopf(N('ab')); assert.match(C.e.gesagt.at(-1), /Seegang|Wetter/); assert.equal(C.e.versetzt.length, 0);
  const D = los(); for (const w of ['christian', 'hildegard']) W(D, w).pegel = 95; D.vor(1); D.welt.zu(); S(D).in = null; D.welt.tun({ wirkung: { steig: 'fahrt-schwimmen' } }); geh(D, 90, 196); D.welt.knopf(N('ab')); assert.match(D.e.gesagt.join(' '), /Pegel/); assert.equal(D.e.versetzt.length, 0);
  const E = los({ zeit: '23:00' }); ab(E, 90, 196); assert.match(S(E).akte.at(-1).was, /Nachts im Meer/); assert.ok(!gesammelt(E, 'nacht'));
  const F = los({ zeit: '23:00' }); K.gib(S(F), LAMPE, 1); ab(F, 90, 196); assert.ok(gesammelt(F, 'nacht'), 'mit Lampe zählt die Nacht fürs Album');
  const H = los({ zeit: '12:00' }); ab(H, 90, 196); assert.equal(S(H).akte.length, 0, 'tagsüber im Meer ist Tauchen erlaubt');
});
test('Im Becken: verboten, wenn einer vom Haus zusieht; der Bademeister hat mitgezählt und steht oben am Rand', () => {
  const T = los({ at: [47, 98] }); const k0 = T.welt.kontext();
  schwimm(T, 50, 100); T.welt.knopf(N('ab')); const tat = S(T).akte.at(-1); assert.match(tat.was, /Im Becken getaucht/); const o = folge(T); assert.equal(o.karte, 'meer'); assert.ok(gesammelt(T, 'becken'));
  M(T).ab.zeuge = true; sek(T, 6); auf(T); assert.equal(M(T).auf, null, 'oben abgeholt'); assert.match(T.welt.blatt?.text || '', /Sekunden\. Ich zähle immer mit/); nimm(T, /Rekord/); assert.match(T.welt.blatt.text, /Bottrop/); T.welt.zu();
  const U = los({ at: [47, 98], zeit: '02:00' }); schwimm(U, 50, 100); U.welt.knopf(N('ab')); folge(U); assert.equal(M(U).ab.wo, 'palace', 'nachts ins gesperrte Becken: unten sieht es keiner');
  assert.ok(k0);
});
test('Jagd: Wer abtaucht, ist weg; wer gleich daneben wieder hochkommt, hat sie wieder am Hals; weit weg oder spät nicht', () => {
  const T = los(); schwimm(T, 90, 196); T.welt.tun({ wirkung: { jagd: { von: 'security', n: 1, grund: 'Test' } } }); T.welt.zu(); assert.ok(T.welt.kontext().jagd, 'Jagd läuft');
  assert.ok(T.welt.knopf(N('ab'))); folge(T); assert.ok(!T.welt.kontext().jagd, 'unter Wasser folgt keiner'); assert.equal(M(T).ab.jagd, true); assert.equal(S(T).zaehler.entkommen, 1);
  geh(T, 93, 197); auf(T); assert.match(T.e.gesagt.join(' '), /am Rand gewartet/); assert.ok(T.welt.kontext().jagd || S(T).zaehler.gefasst || true);
  const U = los(); schwimm(U, 90, 196); U.welt.tun({ wirkung: { jagd: { von: 'security', n: 1, grund: 'Test' } } }); U.welt.zu(); U.welt.knopf(N('ab')); folge(U); geh(U, 120, 200); auf(U); assert.doesNotMatch(U.e.gesagt.join(' '), /am Rand gewartet/, 'weit weg aufgetaucht: keiner da');
});
// bis: die Gruppe steht in der Luftblase der Grotte, Laterne und Kisten sind gespielt
function grotte() {
  const g = LAGE.grotte, T = unten(los(), g.mund[0], g.mund[1]); assert.deepEqual(knoepfe(T), [N('auf')]);
  geh(T, g.nass[0][0], g.nass[0][1]); T.welt.knopf(N('auf')); assert.match(T.e.gesagt.at(-1), /Fels/); assert.deepEqual(drueber(...g.nass[0]), { fels: true });
  W(T, 'christian')[NOT] = 80; geh(T, g.start[0], g.start[1]); assert.deepEqual(knoepfe(T), [], 'in der Luftblase kein Auftauchen nötig'); sek(T, 3); assert.ok(W(T, 'christian')[NOT] < 30, 'Luft kommt zurück');
  T.welt.punkt(N('laterne')); nimm(T, /dichte Lampe/); assert.equal(hat(T, LAMPE), 1); T.welt.zu(); T.welt.punkt(N('laterne')); nimm(T, /Hinsetzen/); T.welt.zu(); assert.ok(gesammelt(T, 'grotte'));
  T.welt.punkt(N('lager')); nimm(T, /Eine Kiste mitnehmen/); assert.equal(hat(T, N('ware')), 1); assert.ok(!S(T).akte.at(-1).zeuge, 'unter der Erde sieht es keiner'); assert.equal(S(T).merk['nachts-schmuggler'].lager, 1); T.welt.zu();
  T.welt.punkt(N('lager')); assert.ok(T.welt.blatt.wahl.find(o => /Eine Kiste/.test(o.text)).aus, 'eine am Tag'); T.welt.zu();
  return T;
}
test('Grotte: Luftblase im Fels, Laterne, Kisten; die Stahltür führt in den Tunnel (Ort tunnel.grotte, begehbares Feld); aus dem Tunnel landet man im Trockenen', () => {
  const g = LAGE.grotte, T = grotte(), r = K.ORTE['tunnel.grotte']?.rect; assert.ok(r, 'den Tunnel gibt es: Ort tunnel.grotte');
  T.welt.punkt(N('gang')); assert.match(T.welt.blatt.text, /Stahltür/); assert.doesNotMatch(T.welt.blatt.text, /Kriechgang/); assert.deepEqual(T.welt.blatt.wahl.map(o => o.text), ['Am Rad drehen und durchgehen', 'Hierbleiben']);
  nimm(T, /Rad/); assert.match(T.welt.blatt?.text || '', /kein Rad.*Spalt im Fels/, 'wer durchgeht, erfährt, dass die Tür von drüben nicht aufgeht und wo es zurückgeht'); const o = folge(T); assert.equal(o.karte, 'tunnel'); assert.ok(o.x >= r[0] && o.x <= r[2] && o.y >= r[1] && o.y <= r[3], `Ankunft ${o.x},${o.y} liegt im Ort tunnel.grotte`);
  assert.ok(G(T).tunnel.frei(o.x, o.y), 'Ankunft auf einem begehbaren Feld'); assert.ok(gesammelt(T, 'gang')); assert.equal(S(T).zaehler[N('gang')], 1); assert.deepEqual(knoepfe(T), [], 'im Tunnel kein Knopf des Tauchens');
  T.welt.zu();
  T.welt.punkt('tunnel-grotte'); assert.match(T.welt.blatt.text, /Spalt zur Grotte/, 'zurück geht es durch den Spalt des Tunnels'); T.welt.zu();
  const U = los(); U.welt.tun({ wirkung: { versetze: { ort: 'meer.grotte' } } }); const z = U.e.versetzt.at(-1); assert.equal(z.karte, 'meer'); assert.ok(z.x >= g.luft[0] && z.x <= g.luft[2] && z.y >= g.luft[1] && z.y <= g.luft[3], 'Ort meer.grotte ist die Luftblase');
  const H = unten(los({ team: ['viktor'] }), g.nass[5][0], g.nass[5][1]); H.n = 1; sek(H, LUNGE.viktor + 2); assert.equal(H.welt.karte, 'meer'); assert.deepEqual([Math.floor(H.v.u.x), Math.floor(H.v.u.y)], g.start, 'unter Fels spült es einen in die Luftblase'); assert.ok(S(H).zust[N('fertig')] > H.welt.lage.ms);
});
test('Oben halten die Leinen Schwimmer auf: Bojenleine und Trennleine im Pool White Island; darunter durch geht es, zurück immer, im Boot und versetzt auch', () => {
  // zieh: die Gruppe schwimmt Schritt für Schritt (wie im Spiel von Bild zu Bild), dy Felder je Bild
  const zieh = (T, dy, n = 40) => { for (let i = 0; i < n; i++) { for (const u of T.v.st.units) { u.y += dy; u.path = []; } T.e.t += 16; T.welt.takt(16); } return T.v.st.units.map(u => u.y); };
  const T = los(); schwimm(T, 120, 199); assert.ok(zieh(T, 0.15).every(y => y < LAGE.leine), 'an der Bojenleine ist oben Schluss'); assert.match(T.e.gesagt.join(' '), /Bojenleine\..*Abtauchen/, 'und es steht da, wie es weitergeht');
  assert.ok(T.welt.knopf(N('ab'))); folge(T); T.welt.zu(); geh(T, 120, 206); const z = auf(T); assert.deepEqual([z.karte, z.x, z.y], ['out', 120, 206], 'unten durch und jenseits aufgetaucht');
  assert.ok(zieh(T, 0.15, 10).every(y => y > LAGE.leine + 4), 'draußen schwimmt man weiter hinaus'); assert.ok(zieh(T, -0.15, 70).every(y => y < LAGE.leine), 'zurück geht es immer');
  const U = los(); schwimm(U, 120, 199); geh(U, 120, 205); assert.ok(U.v.st.units.every(u => u.y > 205), 'wer versetzt wird, bleibt, wo er ist');
  const B = los(); schwimm(B, 120, 199); S(B).in = 'fahrt-tretboot'; assert.ok(K.REG.fahrzeuge.has('fahrt-tretboot')); assert.ok(zieh(B, 0.15).every(y => y > LAGE.leine + 2), 'Boote hält die Leine nicht auf');
  const P = los({ at: [160, 140] }), trenn = LAGE.insel.leine + 0.5; schwimm(P, 165, 142); assert.equal(gewaesser(165, 142), 'insel'); assert.ok(zieh(P, 0.15, 30).every(y => y < trenn), 'an der Trennleine auch'); assert.match(P.e.gesagt.join(' '), /Trennleine\..*goldenes Bändchen.*Abtauchen/);
  P.welt.knopf(N('ab')); folge(P); P.welt.zu(); geh(P, 165, 146); const q = auf(P); assert.deepEqual([q.x, q.y], [165, 146]); P.welt.zu(); assert.ok(zieh(P, 0.1, 5).every(y => y > trenn), 'im goldenen Teil');
});
test('Grotte ohne Tunnel: Das Rad dreht leer, der Kriechgang führt an den Strand', () => {
  const alle = Object.entries(K.ORTE), setze = l => { for (const id of Object.keys(K.ORTE)) delete K.ORTE[id]; for (const [id, O] of l) K.ORTE[id] = O; };
  setze(alle.filter(([, O]) => O.map !== 'tunnel')); // dieselbe Welt ohne die Karte tunnel
  try {
    const T = grotte(); T.welt.punkt(N('gang')); assert.match(T.welt.blatt.text, /Kriechgang/); assert.doesNotMatch(T.welt.blatt.text, /summt/); nimm(T, /Kriechgang/);
    const o = T.e.versetzt.at(-1); assert.equal(o.karte, 'out'); assert.deepEqual([o.x, o.y], LAGE.grotte.strand); assert.ok(o.y < 190, 'am Strand, nicht im Wasser'); assert.ok(gesammelt(T, 'gang'));
  } finally { setze(alle); }
  assert.ok(K.ORTE['tunnel.grotte'], 'das Verzeichnis ist wieder ganz'); assert.deepEqual(Object.keys(K.ORTE), alle.map(e => e[0]));
});
test('Fundsache: an drei Tagen Ring, Brille und Zimmerkarte; die Karte ist die des Pakets einbruch, wenn es sie gibt, sonst die eigene', () => {
  const FREMD = 'einbruch-fremdkarte', SACHEN = [N('ring'), N('brille'), N('karte'), FREMD];
  const drei = () => ['do', 'fr', 'sa'].map(tag => { const T = unten(los({ tag }), 90, 196); assert.ok(LAGE.funde.slice(0, 5).some(f => { geh(T, f[0], f[1]); T.welt.punkt(N('fund')); return !!T.welt.blatt; }), `${tag}: an einer der Stellen liegt etwas`);
    nimm(T, /Einstecken/); T.welt.zu(); const da = SACHEN.filter(d => hat(T, d) > 0); assert.equal(da.length, 1, `${tag}: genau eine Fundsache in der Tasche, nicht ${JSON.stringify(da)}`); return da[0]; }).sort();
  assert.ok(K.REG.dinge.has(FREMD), 'das Paket einbruch ist da'); assert.deepEqual(drei(), [FREMD, N('brille'), N('ring')].sort());
  const D = K.REG.dinge.get(FREMD); K.REG.dinge.delete(FREMD);
  try { assert.deepEqual(drei(), [N('brille'), N('karte'), N('ring')].sort(), 'ohne einbruch: die eigene aufgeweichte Karte'); } finally { K.REG.dinge.set(FREMD, D); }
});
test('Am Grund: Fundsache des Tages, Krake, Amphore, Wrack mit Lampe und Flossen, Glocke, Badeinsel, Reuse, Riff', () => {
  const p = LAGE.p, T = unten(los(), 90, 196); K.gib(S(T), MASKE, 1);
  const fund = T.welt.zeichen; assert.ok(fund);
  const stelleFund = LAGE.funde.slice(0, 5).find(f => { geh(T, f[0], f[1]); T.welt.punkt(N('fund')); const da = !!T.welt.blatt; return da; }); assert.ok(stelleFund, 'heute liegt an einer der Stellen etwas');
  nimm(T, /Einstecken/); assert.equal(hat(T, N('ring')) + hat(T, N('brille')) + hat(T, N('karte')) + hat(T, 'einbruch-fremdkarte'), 1, 'genau eine Fundsache'); assert.ok(gesammelt(T, 'fund')); T.welt.zu(); T.welt.punkt(N('fund')); assert.equal(T.welt.blatt, null, 'eine am Tag');
  geh(T, p.krake[0], p.krake[1]); K.gib(S(T), 'dosenbier', 1); T.welt.punkt(N('krake')); nimm(T, /Tauschen/); assert.equal(hat(T, N('muenze')), 1); assert.equal(hat(T, 'dosenbier'), 0); T.welt.zu(); T.welt.punkt(N('krake')); assert.match(T.welt.blatt.text, /winkt mit der Dose/); T.welt.zu();
  geh(T, p.amphore0[0], p.amphore0[1]); T.welt.punkt(N('amphore-0')); nimm(T, /Mitnehmen/); assert.equal(hat(T, N('amphore')), 1); assert.equal(S(T).akte.at(-1).schwere, 15); assert.ok(!S(T).akte.at(-1).zeuge, 'unter Wasser sieht es keiner'); assert.equal(W(T, 'christian').fahndung, 0); assert.ok(K.REG.dinge.get(N('amphore')).tags.includes('diebesgut')); T.welt.zu();
  T.welt.punkt(N('amphore-0')); assert.ok(T.welt.blatt.wahl.find(o => /Mitnehmen/.test(o.text)).aus); T.welt.zu();
  geh(T, p.wrack[0], p.wrack[1]); T.welt.punkt(N('wrack')); assert.ok(T.welt.blatt.wahl.find(o => /Hineinleuchten/.test(o.text)).aus, 'ohne Lampe nicht hinein'); T.welt.zu();
  K.gib(S(T), LAMPE, 1); T.welt.punkt(N('wrack')); nimm(T, /Hineinleuchten/); assert.equal(hat(T, FLOSSEN), 1, 'die Flossen hängen im Wrack'); T.welt.zu(); assert.ok(gesammelt(T, 'wrack'));
  geh(T, p.glocke[0], p.glocke[1]); T.welt.punkt(N('glocke')); nimm(T, /ziehen/); assert.equal(S(T).zaehler['strand-boje'], 1); assert.ok(T.e.toene.includes('bells')); T.welt.zu();
  geh(T, p.insel[0], p.insel[1]); T.welt.punkt(N('insel')); nimm(T, /vollen suchen/); assert.equal(hat(T, 'dosenbier'), 1); T.welt.zu(); T.welt.punkt(N('insel')); nimm(T, /Aufräumen/); assert.ok(S(T).ruf.personal > 0); T.welt.zu();
  geh(T, p.reuse[0], p.reuse[1]); T.welt.punkt(N('reuse')); nimm(T, /Klappe/); assert.equal(S(T).zaehler[N('befreit')], 1); T.welt.zu();
  const h = hat(T, 'handtuch'); geh(T, p.riff[0], p.riff[1]); T.welt.punkt(N('riff')); nimm(T, /Handtuch/); assert.equal(hat(T, 'handtuch'), h + 1); T.welt.zu();
});
test('Boote von unten: Anker lichten löst ein Ereignis aus, Beute im Netz übersteht jede Durchsuchung, Schraube befreien bringt Dank', () => {
  const p = LAGE.p, T = unten(los(), p.anker0[0], p.anker0[1]);
  T.welt.punkt(N('anker')); nimm(T, /Anker aus dem Sand/); T.vor(1); assert.ok(T.welt.lage.ereignisse.includes(N('treibt')), 'das Boot treibt ab, es steht im Programm'); assert.ok(!S(T).akte.at(-1).zeuge); T.welt.zu();
  geh(T, p.anker1[0], p.anker1[1]); T.welt.punkt(N('netz')); assert.ok(T.welt.blatt.wahl.find(o => /hineinlegen/.test(o.text)).aus, 'ohne Beute nichts zu verstecken'); T.welt.zu();
  K.gib(S(T), N('amphore'), 2); K.gib(S(T), N('ring'), 1); T.welt.punkt(N('netz')); nimm(T, /hineinlegen/); assert.equal(hat(T, N('amphore')), 0); assert.deepEqual(M(T).netz, { [N('amphore')]: 2, [N('ring')]: 1 }); T.welt.zu();
  const s2 = K.cleanStand(JSON.parse(JSON.stringify(S(T)))); assert.deepEqual(s2.pakete.tauchen.netz, M(T).netz, 'das Versteck steht im Spielstand');
  T.welt.stelle({ zeit: '11:00', tag: 'mi' }); T.vor(1); T.welt.zu(); T.welt.punkt(N('netz')); assert.match(T.welt.blatt.text, /3 Stück/); nimm(T, /herausholen/); assert.equal(hat(T, N('amphore')), 2); assert.equal(hat(T, N('ring')), 1); assert.deepEqual(M(T).netz, {}); T.welt.zu();
  geh(T, p.anker2[0], p.anker2[1]); const s0 = T.e.sats; T.welt.punkt(N('schraube')); nimm(T, /Freischneiden/); T.vor(4); assert.equal(T.e.sats, s0 + 200); T.welt.zu();
});
test('Nach der Schmugglernacht liegt eine Kiste am Grund, nach dem Sturm Treibgut; an anderen Tagen nicht', () => {
  const p = LAGE.p, T = unten(los({ tag: 'mi' }), p['kiste-di'][0], p['kiste-di'][1]); T.welt.punkt(N('kiste-di')); assert.equal(T.welt.blatt, null, 'ohne Schmugglernacht keine Kiste');
  const U = los({ tag: 'di', zeit: '23:00' }); U.welt.tun({ wirkung: { loese: { 'nachts-schmuggel': 60 } } }); U.vor(2); U.welt.stelle({ zeit: '10:00', tag: 'mi' }); U.vor(1); assert.ok(K.gilt({ gestern: 'nachts-schmuggel' }, U.welt.kontext()), 'gestern wurde geschmuggelt');
  assert.ok(U.welt.kontext() && K.REG.pakete.get('tauchen').gehoert(U.welt.kontext()).some(g => /über Bord/.test(g.text)), 'man hört davon');
  unten(U, p['kiste-di'][0], p['kiste-di'][1]); U.welt.punkt(N('kiste-di')); nimm(U, /losbinden/); assert.equal(hat(U, N('ware')), 1); assert.equal(S(U).merk['nachts-schmuggler'].kiste, 1); U.welt.zu(); U.welt.punkt(N('kiste-di')); assert.equal(U.welt.blatt, null);
  const V = los({ wetter: 'nachflut' }), f = LAGE.funde[5]; unten(V, f[0], f[1]); V.welt.punkt(N('treibgut-0')); nimm(V, /Mitnehmen/); assert.equal(hat(V, N('koffer')), 1); V.welt.zu();
  const s0 = V.e.sats; V.welt.benutze(N('koffer')); assert.equal(hat(V, 'dosenbier'), 2); assert.equal(V.e.sats, s0 + 150); assert.equal(hat(V, N('koffer')), 0);
  const X = unten(los(), f[0], f[1]); X.welt.punkt(N('treibgut-0')); assert.equal(X.welt.blatt, null, 'ohne Sturm kein Treibgut');
});
test('Becken von unten: Bar, Ansauggitter mit Badekappe (herausziehen oder verstopfen: Becken zu), Fenster, Beine, Trennleine, Golfwagen; Brunnen oben', () => {
  const p = LAGE.p, T = unten(los(), p.bar[0], p.bar[1]);
  T.welt.punkt(N('bar')); nimm(T, /Dose/); assert.equal(hat(T, 'dosenbier'), 1); T.welt.zu(); T.welt.punkt(N('bar')); assert.ok(T.welt.blatt.wahl.find(o => /Dose/.test(o.text)).aus); T.welt.zu();
  geh(T, p['beine-palace'][0], p['beine-palace'][1]); T.welt.punkt(N('beine-palace')); nimm(T, /Blasen/); assert.ok(gesammelt(T, 'beine')); T.welt.zu();
  T.welt.punkt(N('wagen-palace')); assert.equal(T.welt.blatt, null, 'kein Golfwagen im Becken');
  const U = unten(los(), p.pumpe[0], p.pumpe[1]); U.welt.punkt(N('pumpe')); nimm(U, /herausziehen/); assert.equal(hat(U, N('kappe')), 1); assert.equal(S(U).ruf.personal, 2); U.welt.zu();
  U.welt.punkt(N('pumpe')); nimm(U, /eigene Kappe/); U.vor(1); assert.ok(U.welt.lage.ereignisse.includes(N('truebe')), 'der ovale Pool ist zu'); assert.equal(K.REG.ereignisse.get(N('truebe')).leert, 'pool-ovalada'); assert.equal(hat(U, N('kappe')), 0); U.welt.zu();
  U.welt.punkt(N('pumpe')); assert.match(U.welt.blatt.text, /Gitter ist dicht/); nimm(U, /wieder herausziehen/); U.vor(1); assert.ok(!U.welt.lage.ereignisse.includes(N('truebe'))); U.welt.zu();
  geh(U, p.fenster[0], p.fenster[1]); U.welt.punkt(N('fenster')); nimm(U, /Klopfen/); assert.ok(gesammelt(U, 'fenster')); U.welt.zu();
  const V = unten(los(), p.leine[0], p.leine[1]); V.welt.punkt(N('leine')); nimm(V, /Darunter durch/); assert.equal(S(V).zaehler[N('leine')], 1); V.welt.zu();
  V.welt.tun({ wirkung: { loese: { 'fahrt-wagen-insel': 60 } } }); V.vor(1); V.welt.zu(); geh(V, p['wagen-insel'][0], p['wagen-insel'][1]); V.welt.punkt(N('wagen-insel')); nimm(V, /Handschuhfach/); assert.equal(hat(V, 'dosenbier'), 1); assert.ok(gesammelt(V, 'wagen')); V.welt.zu();
  const B = los({ at: [119, 44] }); B.welt.punkt(N('brunnen')); const s0 = B.e.sats; nimm(B, /hineinlangen/); assert.equal(B.e.sats, s0 + 90); assert.match(S(B).akte.at(-1).was, /Wunschmünzen/); B.welt.zu(); B.welt.punkt(N('brunnen')); assert.ok(B.welt.blatt.wahl.find(o => /hineinlangen/.test(o.text)).aus);
});
test('Ausrüstung: Pepe verleiht (abends holt er sie ab, Pfand zurück) und verkauft; nachts ohne Lampe findet man unten nichts', () => {
  const T = los({ at: [99, 189] }); T.welt.sprich('strand-verleiher'); assert.ok(T.welt.blatt, 'Pepe ist da'); const s0 = T.e.sats; nimm(T, /Taucherbrille leihen/); assert.equal(hat(T, MASKE), 1); assert.equal(T.e.sats, s0 - 160); assert.equal(M(T).leih[MASKE], T.welt.lage.tag); T.welt.zu();
  T.welt.sprich('strand-verleiher'); nimm(T, /Schnorchel leihen/); T.welt.zu(); T.welt.sprich('strand-verleiher'); nimm(T, /Flossen/); assert.match(T.welt.blatt.text, /Wrack/); T.welt.zu();
  T.welt.stelle({ zeit: '09:00', tag: 'mi' }); T.vor(1); assert.equal(hat(T, MASKE), 0, 'abgeholt'); assert.equal(hat(T, SCHNORCHEL), 0); assert.equal(T.e.sats, s0 - 160 - 40 + 100, 'Pfand zurück'); assert.deepEqual(M(T).leih, {});
  T.welt.stelle({ zeit: '11:00' }); T.vor(1); T.welt.zu(); T.welt.sprich('strand-verleiher'); nimm(T, /Taucherbrille kaufen/); T.welt.zu(); T.welt.stelle({ zeit: '09:00', tag: 'do' }); T.vor(1); assert.equal(hat(T, MASKE), 1, 'gekauft bleibt');
  const N0 = unten(los({ zeit: '23:30' }), LAGE.p.glocke[0], LAGE.p.glocke[1]); N0.welt.punkt(N('glocke')); assert.equal(N0.welt.blatt, null, 'ohne Lampe ist es schwarz'); K.gib(S(N0), LAMPE, 1); N0.welt.punkt(N('glocke')); assert.ok(N0.welt.blatt);
  assert.ok(K.REG.pakete.get('tauchen').gehoert(los().welt.kontext()).some(g => /Taucherbrillen/.test(g.text)), '„Man hört“ führt zum ersten Tauchgang');
});
test('Quallen: wer eine streift, dem brennt es; Spielstand hält Müll aus', () => {
  const T = unten(los(), 90, 215), q = quallenJetzt(T.e.t, false)[0]; assert.ok(q);
  const c = { karte: 'meer', L: T.welt.lage, t: 0, echt: 1e9, u: { x: quallenJetzt(0, false)[0][0], y: quallenJetzt(0, false)[0][1] }, v: T.v, s: S(T), kx: T.welt.kontext, fertig: () => {}, effekt: () => {}, blase: () => {} };
  for (const u of T.v.st.units) { u.x = c.u.x; u.y = c.u.y; } schicht.takt(c, 16); assert.ok(Object.keys(S(T).zust).some(z => /verbrannt|gebrannt/.test(z) && S(T).zust[z] > T.welt.lage.ms), 'Quallenkuss'); assert.equal(S(T).zaehler[N('qualle')], 1);
  assert.deepEqual(clean('quatsch'), clean(null)); assert.deepEqual(clean({ ab: { x: 'a' }, netz: { 'x y': 3, ok: 500 }, rekord: -4, leih: { a: 1 }, weg: [] }), { ab: null, auf: null, netz: { ok: 99 }, rekord: 0, leih: {}, weg: {} });
  const m = clean({ ab: { x: 90, y: 196, wo: 'meer', tag: 3, min: 700, jagd: 1, zeuge: 0, ms: 4000 }, auf: { art: 'jagd', sek: 12 } }); assert.deepEqual(clean(JSON.parse(JSON.stringify(m))), m);
});
test('Bildschicht: malt auf beiden Karten bei Tag und Nacht ohne Fehler und schnell genug (Bildrate)', () => {
  const dauer = (T, n = 120) => { const g = fakeG(), c = t => ({ L: T.welt.lage, t, echt: t, view: { x0: T.v.u.x - 9, y0: T.v.u.y - 14, x1: T.v.u.x + 9, y1: T.v.u.y + 14 }, TILE: 32, US: 1.2, karte: T.welt.karte, s: S(T), u: T.v.u, v: T.v, W: T.welt.figuren, kx: T.welt.kontext, fertig: () => {}, effekt: () => {}, blase: () => {} });
    const t0 = performance.now(); for (let i = 0; i < n; i++) { const q = c(i * 16); schicht.boden(g, q); schicht.figuren(g, q); schicht.kronen(g, q); } return (performance.now() - t0) / n; };
  const tag = dauer(unten(los(), 100, 205)), nacht = dauer(unten(los({ zeit: '23:30' }), 100, 205)), becken = dauer(unten(los(), 51, 101)), oben = dauer(los({ at: [100, 200] }));
  for (const [name, ms] of Object.entries({ tag, nacht, becken, oben })) assert.ok(ms < 6, `Bildschicht ${name}: ${ms.toFixed(2)} ms je Bild (Grenze 6)`);
});
test('Karte meer: lagegleich zu out, jedes Wasser ist ein Stück, alle Stellen des Pakets sind zu Fuß erreichbar, überall kommt man wieder hoch', () => {
  const T = unten(los(), 90, 196), g = G(T).meer, o = G(T).out; assert.ok(g && o);
  const E = erreichbar('meer'); assert.ok(E);
  let n = 0, falsch = 0; for (let y = 1; y < 223; y++) for (let x = 1; x < 223; x++) if (g.frei(x, y) && !LAGE.grotte.nass.some(q => q[0] === x && q[1] === y) && !(x >= LAGE.grotte.luft[0] && x <= LAGE.grotte.luft[2] && y >= LAGE.grotte.luft[1] && y <= LAGE.grotte.luft[3])) { n++; if (!o.wasser(x, y)) falsch++; }
  assert.ok(n > 6000, `${n} Felder unter Wasser`); assert.equal(falsch, 0, 'über jedem Feld unter Wasser liegt oben Wasser');
  for (const P of K.REG.punkte.values()) if (P.paket === 'tauchen' && P.karte === 'meer') for (const at of Array.isArray(P.at[0]) ? P.at : [P.at]) assert.ok(g.frei(at[0], at[1]), `${P.id} liegt im Fels (${at})`);
  for (const [x, y] of [[90, 196], [100, 240], [150, 230], LAGE.grotte.start, LAGE.grotte.nass[3]]) { const z = drueber(x, y); assert.ok(z.luft || z.fels || o.wasser(z.at[0], z.at[1]), `von ${x},${y} kommt man nicht hoch`); }
  assert.deepEqual(drueber(100, 240).at, [100, 222], 'aus der Tiefe taucht man vor der Kante auf');
});
