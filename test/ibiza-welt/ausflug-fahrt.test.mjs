// Ibiza-Welt, Paket „ausflug“: hin und zurück mit Bus, Boot und Taxi, Fahrplan, Schlange, Kontrolleur, wer im Hotel bleibt, letzter Bus, Nachtbus, durchgemacht,
// Polizei, Faltplan. Am Ende der ganze Weg in einem Stück.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, hat, cleanStand, minuten } from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import * as P from '../../js/ibiza/ausflug/plan.js';
import { welt, punkt, waehle, kann, folge, laufe, hatte, dabei, stell, geh, A } from './ausflug-hilfe.mjs';

const text = T => T.welt.blatt?.text || '', gesagt = (T, re) => T.e.gesagt.some(x => re.test(x));
const bisFahrer = T => { for (let i = 0; i < 500 && T.welt.blatt?.name !== 'Busfahrer'; i++) laufe(T, 1); assert.equal(T.welt.blatt?.name, 'Busfahrer', `dran: ${T.L().zeit} ${T.e.gesagt.slice(-2)}`); };
const trupps = T => T.welt.trupps.map(t => t.ids.join('') + (t.fort ? 'F' : '')).sort().join('|');
const min = T => Math.floor(T.L().min);

test('Fahrplan: Bus alle 30 Minuten von 08:30 bis 23:30, zurück bis 00:10, Boot stündlich 10:00 bis 19:00, zurück bis 19:30; Flut nimmt den Bus, Regen das Boot', () => {
  assert.deepEqual([P.FAHRT.bus.hin.length, P.FAHRT.bus.hin[0], P.FAHRT.bus.hin.at(-1), P.FAHRT.bus.zurueck.at(-1)], [31, minuten('08:30'), minuten('23:30'), minuten('00:10')]);
  assert.deepEqual([P.FAHRT.boot.hin.length, P.FAHRT.boot.hin[0], P.FAHRT.boot.hin.at(-1), P.FAHRT.boot.zurueck.at(-1)], [10, minuten('10:00'), minuten('19:00'), minuten('19:30')]);
  assert.deepEqual([P.FAHRT.bus.min, P.FAHRT.boot.min, P.FAHRT.taxi.min], [25, 35, 12]);
  assert.equal(P.naechste('bus', 'hin', minuten('10:01')), minuten('10:30')); assert.equal(P.naechste('bus', 'zurueck', minuten('00:11')), null); assert.equal(P.naechste('boot', 'zurueck', minuten('19:31')), null);
  assert.ok(P.steht('bus', 'hin', minuten('10:25')) && !P.steht('bus', 'hin', minuten('10:10')));
  const R = welt({ zeit: '11:00', wetter: 'regen' }); assert.match(punkt(R, A('boot')).text, /Bei Regen kein Boot/); waehle(R, /Zum Bus/); assert.equal(R.S().flags['ziel-ort'], 'kreisel'); R.welt.zu(); assert.match(punkt(R, A('halt')).text, /Fahrplan am Kreisel/);
  const Fl = welt({ zeit: '11:00', wetter: 'flut' }); assert.match(punkt(Fl, A('halt')).text, /kein Busverkehr/); Fl.welt.zu(); assert.match(punkt(Fl, A('taxi')).text, /900 Sats/);
  const N = welt({ zeit: '23:45' }); assert.match(punkt(N, A('halt')).text, /letzte Bus in die Stadt/); N.welt.zu(); assert.match(punkt(N, A('boot')).text, /letzte Boot in die Stadt/);
});

test('Taxi: jederzeit, 900 Sats, zwölf Minuten, der Fahrer redet; beim ersten Mal Orientierung, Faltplan und Spur zum Hafen; Trinkgeld macht die nächste Fahrt billiger, nachts kostet es doppelt', () => {
  const T = welt({ zeit: '10:40' }), t0 = min(T); assert.match(punkt(T, A('taxi')).text, /Stadt\? 900 Sats, 12 Minuten/);
  waehle(T, /Einsteigen \(900/); assert.equal(T.welt.blatt.name, 'Im Taxi'); assert.equal(T.e.sats, 4100); assert.ok(kann(T, /Christian/) && kann(T, /Viktor/), 'jeder Rüther an Bord hat seine Option');
  waehle(T, /Trinkgeld/); assert.equal(T.e.sats, 4000); const o = folge(T); assert.equal(o.karte, 'stadt'); assert.ok(T.welt.kontext().orte.has('stadt.taxistand'));
  laufe(T, 4); assert.ok(min(T) >= t0 + 12, `die Fahrt hat zwölf Urlaubsminuten gekostet: ${T.L().zeit}`);
  assert.equal(hat(T.S(), A('faltplan')), 1); assert.equal(T.S().flags['ziel-ort'], 'stadt.obelisk'); assert.ok(gesagt(T, /goldene Spur führt zum Obelisken/)); assert.ok(hatte(T, 'taxi') && hatte(T, 'v-west')); assert.ok(T.S().kennt.includes('stadt.bushalt'));
  assert.ok(T.S().zust[A('unterwegs')] || T.welt.hud().zustaende?.some?.(z => z.id === A('unterwegs')) || gesagt(T, /Bändchen gilt hier nichts/), 'die Regel der Stadt wird gesagt');
  assert.match(punkt(T, A('s-taxi')).text, /Hotel\? 750 Sats.*vergesse kein Trinkgeld/); waehle(T, /Einsteigen \(750/); waehle(T, /Zuhören|Schlafen/); assert.equal(folge(T).karte, 'out'); assert.ok(T.welt.kontext().orte.has('vorfahrt-palace')); assert.equal(T.e.sats, 3250);
  T.welt.stelle({ zeit: '01:30' }); T.welt.zu(); assert.match(punkt(T, A('taxi')).text, /1650 Sats.*Nachts doppelt/); T.e.sats = 100; T.welt.zu(); punkt(T, A('taxi')); assert.ok(!kann(T, /Einsteigen/), 'ohne Geld kein Taxi');
});

test('Bus: Automat, Schlange, Fahrer, Szene unterwegs, Ankunft am Hafen; wer nicht am Halt in der Gruppe steht, bleibt im Hotel und ist drüben nicht dabei', () => {
  const T = welt({ zeit: '10:40' }); T.welt.waehleWer(0); assert.equal(trupps(T), '0|12'); stell(T, A('halt')); T.welt.punkt(A('halt')); assert.match(text(T), /Nächster Bus: 11:00/);
  waehle(T, /Fahrschein ziehen/); assert.equal(hat(T.S(), A('fahrschein')), 1); assert.equal(T.e.sats, 4880); waehle(T, /Anstellen \(Abfahrt 11:00\)/); assert.equal(T.welt.akt?.id, A('anstehen'));
  bisFahrer(T); assert.ok(min(T) >= minuten('10:52') && min(T) <= minuten('11:01'), `der Bus steht ab acht Minuten vor der Abfahrt da: ${T.L().zeit}`);
  waehle(T, /Fahrschein abgeben/); assert.equal(hat(T.S(), A('fahrschein')), 0); assert.equal(T.welt.blatt.name, 'Im Bus'); assert.deepEqual(T.m().daheim.wer, ['hildegard', 'viktor']);
  T.welt.waehle(0); T.welt.takt(16); assert.equal(folge(T).karte, 'stadt'); assert.ok(T.welt.kontext().orte.has('stadt.bushalt')); assert.deepEqual(dabei(T), ['christian']); assert.equal(trupps(T), '0|12F'); assert.ok(hatte(T, 'bus') && hatte(T, 'allein'));
  assert.ok(T.v.st.units[1].x < 0 && T.v.st.units[2].x < 0, 'die Daheimgebliebenen stehen nicht in der Stadt'); assert.ok(!T.welt.kontext().team.includes('viktor'));
  T.welt.waehleWer(2); assert.match(text(T), /Hildegard und Viktor sind im Hotel geblieben/); const r = T.S().ruf.familie || 0; waehle(T, /Anrufen/); assert.ok((T.S().ruf.familie || 0) > r); T.welt.zu();
  // zwei Stunden später zurück: Schlange am Hafen, Tageskarte, Bus zum Kreisel; die anderen stehen wieder da und haben etwas erlebt
  T.welt.stelle({ zeit: '13:20' }); T.welt.zu(); const satt = T.S().leib.hildegard.werte.satt; stell(T, A('s-halt')); T.welt.punkt(A('s-halt')); assert.match(text(T), /Fahrplan am Hafen.*letzter Bus 00:10/);
  waehle(T, /Tageskarte ziehen/); assert.ok(P.karteGilt(T.welt.kontext())); waehle(T, /nstellen/); assert.equal(T.welt.akt?.id, A('anstehen-stadt')); bisFahrer(T); assert.ok(!kann(T, /Beim Fahrer lösen/)); waehle(T, /Tageskarte zeigen/);
  T.welt.waehle(0); T.welt.takt(16); assert.equal(folge(T).karte, 'out'); assert.ok(T.welt.kontext().orte.has('kreisel')); laufe(T, 2);
  assert.equal(trupps(T), '012'); assert.deepEqual(dabei(T), ['christian', 'hildegard', 'viktor']); assert.ok(gesagt(T, /Hildegard und Viktor: Waren im Hotel/)); assert.ok(gesagt(T, /Buffet|Betten/), 'Hildegard sagt, was sie gemacht hat');
  assert.notEqual(T.S().leib.hildegard.werte.satt, satt, 'und hat es auch gemacht'); laufe(T, 80); assert.equal(T.m().daheim, undefined);
});

test('Schwarzfahren: steht in der Akte; kommt der Kontrolleur, hilft Zahlen, Reden oder nichts; mit Fahrschein gibt es einen Stempel', () => {
  let r = 0.2; const los = (zeigen, wurf = 0.2) => { r = 0.2; const T = welt({ zeit: '10:53', rng: () => r }); punkt(T, A('halt')); waehle(T, /anstellen|Anstellen/); bisFahrer(T); r = wurf; waehle(T, zeigen); return T; };
  let T = los(/Hinten einsteigen/); assert.equal(T.S().akte.at(-1).was, 'Schwarzgefahren'); assert.equal(T.S().akte.at(-1).zeuge, null); assert.match(text(T), /Ihr habt keinen/);
  waehle(T, /Zahlen \(600/); assert.equal(T.e.sats, 4400); assert.equal(folge(T).karte, 'stadt'); assert.ok(!hatte(T, 'schwarz'));
  T = los(/Hinten einsteigen/); r = 0.99; waehle(T, /Viktor/); assert.equal(T.e.sats, 3800, 'doppeltes Entgelt'); assert.equal(T.S().akte.at(-1).was, 'Beim Schwarzfahren erwischt'); assert.ok(T.S().akte.at(-1).zeuge); assert.ok(T.S().leib.christian.werte.fahndung > 0, 'das ist eine Tat mit Zeugen'); assert.equal(folge(T).karte, 'stadt');
  T = los(/Hinten einsteigen/); r = 0.01; waehle(T, /Hildegard/); assert.equal(T.e.sats, 5000); folge(T); assert.ok(hatte(T, 'schwarz'));
  T = los(/Beim Fahrer lösen \(150/); assert.match(text(T), /Fahrscheine, bitte/); waehle(T, /Vorzeigen/); folge(T); assert.ok(hatte(T, 'kontrolle')); assert.equal(T.e.sats, 4850);
  T = los(/Hinten einsteigen/, 0.6); assert.doesNotMatch(text(T), /Fahrscheine/); T.welt.waehle(0); T.welt.takt(16); folge(T); assert.ok(hatte(T, 'schwarz'), 'ohne Kontrolle durchgekommen');
});

test('Boot: stündlich, 450 Sats, 35 Minuten mit Hafeneinfahrt; Viktor muss überredet werden oder bleibt am Strand zurück; bei Regen fährt es nicht zurück', () => {
  const T = welt({ zeit: '10:20' }); assert.match(punkt(T, A('boot')).text, /Nächstes Boot: 11:00/); assert.ok(!kann(T, /An Bord/)); waehle(T, /Warten, bis das Boot anlegt/); for (let i = 0; i < 300 && min(T) < minuten('10:52'); i++) laufe(T, 1);
  T.welt.zu(); assert.match(punkt(T, A('boot')).text, /Das Boot liegt da/); assert.ok(!kann(T, /^An Bord gehen/), 'mit Viktor geht es nicht einfach so'); assert.ok(kann(T, /Viktor überreden/));
  const t0 = min(T); waehle(T, /Ohne Viktor an Bord/); assert.equal(T.e.sats, 4550); assert.equal(T.welt.blatt.name, 'Auf dem Boot'); assert.match(text(T), /Mole/); assert.deepEqual(T.m().daheim.wer, ['viktor']); assert.ok(!kann(T, /Viktor/));
  waehle(T, /Hildegard: die Möwen/); const o = folge(T); assert.equal(o.karte, 'stadt'); assert.ok(T.welt.kontext().orte.has('stadt.anleger')); assert.deepEqual(dabei(T), ['christian', 'hildegard']); assert.ok(hatte(T, 'boot') && hatte(T, 'einfahrt') && hatte(T, 'v-hafen'));
  laufe(T, 8); assert.ok(min(T) >= t0 + 35, T.L().zeit);
  T.welt.stelle({ zeit: '14:25', wetter: 'regen' }); T.welt.zu(); assert.match(punkt(T, A('s-boot')).text, /Bei Regen kein Boot/); waehle(T, /Zum Bus/); assert.equal(T.S().flags['ziel-ort'], 'stadt.bushalt');
  T.welt.stelle({ zeit: '14:25', wetter: 'schoen' }); T.welt.zu(); assert.match(punkt(T, A('s-boot')).text, /letztes Boot 19:30.*Das Boot liegt da/); waehle(T, /An Bord gehen/); T.welt.waehle(0); T.welt.takt(16); assert.equal(folge(T).karte, 'out'); assert.ok(T.welt.kontext().orte.has('wassersport')); laufe(T, 2); assert.deepEqual(dabei(T), ['christian', 'hildegard', 'viktor']);
  const V = welt({ zeit: '10:55', rng: () => 0.01 }); punkt(V, A('boot')); waehle(V, /Viktor überreden/); assert.equal(V.welt.blatt.name, 'Auf dem Boot'); assert.equal(V.m().daheim, undefined);
  const L = welt({ zeit: '19:40', karte: 'stadt', x: 257.5, y: 295.5 }); assert.match(punkt(L, A('s-boot')).text, /letzte Boot zum Hotel ist um 19:30 gefahren/);
});

test('Abends in der Stadt: der letzte Bus wird angesagt; verpasst heißt Nachtbus um halb drei, Taxi zum doppelten Preis oder durchmachen; um fünf wacht man mit Folgen auf', () => {
  const E = REG.ereignisse.get(A('letzter-bus')); assert.deepEqual([E.um, E.dauer, E.ort], ['23:40', 30, 'stadt.bushalt']);
  const T = welt({ zeit: '23:36', karte: 'stadt', x: 300, y: 292 }); for (let i = 0; i < 60 && !gesagt(T, /fährt der letzte Bus zum Hotel/); i++) laufe(T, 1); assert.ok(gesagt(T, /um 00:10, fährt der letzte Bus zum Hotel/), `${T.L().zeit} ${T.e.gesagt.slice(-3)}`);
  assert.match(punkt(T, A('s-halt')).text, /Das ist der letzte/); T.welt.zu(); assert.ok(T.welt.figuren.figs.filter(f => f.def.id === A('heimfahrer')).length === 5);
  T.welt.stelle({ zeit: '00:20', werte: { satt: 90 } }); T.welt.zu(); assert.match(punkt(T, A('s-halt')).text, /Der letzte Bus ist um 00:10 gefahren.*Nachtbus/); assert.ok(hatte(T, 'verpasst')); T.welt.zu(); assert.match(punkt(T, A('s-taxi')).text, /1800 Sats.*Nachts doppelt/); T.welt.zu();
  punkt(T, A('s-halt')); waehle(T, /Auf den Nachtbus warten/); for (let i = 0; i < 400 && min(T) < minuten('02:22'); i++) laufe(T, 1); assert.ok(min(T) >= minuten('02:22') && min(T) < minuten('02:36'), T.L().zeit);
  T.welt.zu(); assert.match(punkt(T, A('s-halt')).text, /Der Nachtbus steht da/); waehle(T, /Beim Fahrer lösen \(200/); assert.equal(T.welt.blatt.name, 'Im Nachtbus'); T.welt.waehle(0); T.welt.takt(16); assert.equal(folge(T).karte, 'out'); assert.ok(hatte(T, 'nachtbus'));
  // durchgemacht
  const D = welt({ zeit: '03:10', karte: 'stadt', x: 300, y: 292 }); assert.match(punkt(D, A('s-halt')).text, /Auch der Nachtbus ist durch/); waehle(D, /Durchmachen/); D.welt.zu(); const tag = D.L().tag;
  for (let i = 0; i < 300 && D.L().tag === tag; i++) laufe(D, 5); assert.equal(D.L().tag, tag + 1); laufe(D, 6); // der Satz zum Morgen kommt eine Urlaubsminute nach dem Tageswechsel (eigene Meldung)
  assert.ok(hatte(D, 'durch')); assert.ok(D.S().zust[A('gestrandet')] > D.L().ms); assert.ok(D.S().buch.some(e => /Um fünf noch in der Stadt/.test(JSON.stringify(e)))); assert.ok(gesagt(D, /erste Bus zum Hotel fährt um 06:10/));
  D.welt.stelle({ zeit: '06:05' }); D.welt.zu(); assert.match(punkt(D, A('s-halt')).text, /Der Bus steht da, Abfahrt 06:10/);
});

test('In der Stadt gefasst: ein Satz, eine Fahrt im Streifenwagen, dann macht die Fahndung im Vernehmungszimmer weiter', () => {
  const T = welt({ zeit: '16:00', karte: 'stadt', x: 300, y: 292 }), t0 = min(T); T.welt.tun({ wirkung: { festnahme: 'Zeche geprellt' } }); T.welt.takt(16);
  assert.ok(gesagt(T, /Die Streife fährt euch ins Hotel zurück/)); const o = T.e.versetzt.at(-1); assert.equal(o?.karte, 'personal', 'fahndung versetzt ins Vernehmungszimmer'); assert.ok(hatte(T, 'streife')); assert.ok(T.S().pakete.fahndung.haft);
  folge(T); laufe(T, 4); assert.ok(min(T) >= t0 + 15, T.L().zeit); assert.ok(T.S().buch.some(e => /im Streifenwagen zurück/.test(JSON.stringify(e))));
  const H = welt({ zeit: '16:00' }); H.welt.tun({ wirkung: { festnahme: 'Test' } }); H.welt.takt(16); assert.ok(!gesagt(H, /Streife fährt/), 'im Hotel kein Streifenwagen');
});

test('Faltplan: nennt die Orte der Stadt und legt die Spur; im Hotel nutzlos. „Man hört“ und die Rezeption weisen auf den Ausflug hin, bis man einmal dort war; drüben steht der Rückweg unter „Heute“', () => {
  const T = welt({ zeit: '11:00' }); T.welt.heute(); let g = T.welt.blatt.gehoert.filter(x => x.id.startsWith('ausflug')); assert.equal(g.length, 1); assert.match(g[0].text, /Bus nach Ibiza-Stadt/); assert.equal(g[0].ort, 'kreisel'); assert.match(g[0].wann, /11:00/); T.welt.zu();
  const W0 = T.welt.figuren, rez = W0.figs.find(q => q.def.id === 'gaeste-rezeption'), p = F.stand(W0, rez, T.L()); geh(T, p.karte, p.x + 1, p.y); T.welt.sprich(rez.id); assert.match(waehle(T, /Kommt man von hier in die Stadt/).text, /Bus vom Kreisel.*Boot vom Strand.*Taxi von der Vorfahrt.*Bändchen nicht/);
  assert.equal(T.S().flags['ziel-ort'], 'kreisel'); assert.ok(['kreisel', 'wassersport', 'vorfahrt-palace'].every(o => T.S().kennt.includes(o))); T.welt.zu(); geh(T, 'out', 136, 100);
  T.welt.stelle({ gib: { [A('faltplan')]: 1 } }); T.welt.benutze(A('faltplan')); assert.notEqual(T.welt.blatt?.name, 'Faltplan'); assert.ok(gesagt(T, /Im Hotel zeigt er nur/)); T.welt.zu();
  const S = welt({ zeit: '11:00', karte: 'stadt', x: 257.5, y: 295.5 }); assert.equal(hat(S.S(), A('faltplan')), 1, 'auch wer anders hinkam, bekommt ihn'); S.welt.zu(); S.welt.benutze(A('faltplan')); assert.equal(S.welt.blatt?.name, 'Faltplan');
  waehle(S, /Kathedrale/); assert.equal(S.S().flags['ziel-ort'], 'stadt.kathedralplatz'); assert.ok(['stadt.burg', 'stadt.portal-taules', 'stadt.mercat-vell'].every(o => S.S().kennt.includes(o)));
  S.welt.zu(); S.welt.heute(); g = S.welt.blatt.gehoert.filter(x => x.id.startsWith('ausflug')); assert.deepEqual(g.map(x => x.ort), ['stadt.bushalt', 'stadt.anleger', 'stadt.taxistand']); assert.match(g[0].wann, /letzter 00:10/); assert.match(g[1].wann, /letztes 19:30/);
  S.welt.zu(); S.welt.stelle({ zeit: '11:00', flag: {} }); const W = welt({ zeit: '11:00' }); W.S().einmal[A('war-da')] = 1e9; W.welt.heute(); assert.equal(W.welt.blatt.gehoert.filter(x => x.id.startsWith('ausflug')).length, 0);
});

test('Fahrgäste stehen vor der Abfahrt wirklich in der Schlange; kaputte Stände werden gültig', () => {
  const T = welt({ zeit: '09:51' }), W = T.welt.figuren, da = W.figs.filter(f => f.def.id === A('fahrgast')).map(f => F.stand(W, f, T.L())).filter(Boolean); assert.ok(da.length >= 3 && da.every(p => p.karte === 'out' && Math.hypot(p.x - 133.2, p.y - 107.2) < 14), JSON.stringify(da.map(p => [p.x, p.y])));
  const Fl = welt({ zeit: '09:55', wetter: 'flut' }); assert.equal(Fl.welt.figuren.figs.filter(f => f.def.id === A('fahrgast')).map(f => F.stand(Fl.welt.figuren, f, Fl.L())).filter(Boolean).length, 0, 'bei Flut wartet keiner');
  for (const mist of [null, 7, 'x', [1], { fahrt: 5, daheim: { wer: 'alle' } }, { fahrt: { art: 'rakete', nach: 'mond' }, daheim: { wer: ['viktor', 'dave', 'viktor'], ort: 'mond', da: 'ja' } }]) { const s = cleanStand({ pakete: { ausflug: mist } }).pakete.ausflug; assert.ok(!s.fahrt); assert.ok(!s.daheim || (s.daheim.wer.join() === 'viktor' && s.daheim.ort === 'lobby-palace' && s.daheim.da === 0)); assert.deepEqual(cleanStand({ pakete: { ausflug: s } }).pakete.ausflug, s); }
});

test('Gespräch unterwegs weggetippt: Die Gruppe kommt nach ein paar Minuten trotzdem an', () => {
  const T = welt({ zeit: '10:40' }); punkt(T, A('taxi')); waehle(T, /Einsteigen/); assert.equal(T.welt.blatt.name, 'Im Taxi'); T.welt.zu(); assert.ok(T.m().fahrt); laufe(T, 25);
  assert.equal(folge(T).karte, 'stadt'); assert.ok(!T.m().fahrt && hatte(T, 'taxi'));
});

// Der ganze Weg in einem Stück: Hotel → Bus → Hafen → Faltplan → zu Fuß durch zwei Viertel → letzter Bus verpasst → Taxi → Hotel, die Daheimgebliebene erzählt
test('Der ganze Weg: mit dem Bus hin, durch die Stadt, den letzten Bus verpasst, mit dem Taxi heim', () => {
  const T = welt({ zeit: '20:50', sats: 6000 }); T.welt.waehleWer(0); assert.equal(trupps(T), '0|12'); // Christian fährt allein, Hildegard und Viktor bleiben
  stell(T, A('halt')); T.welt.punkt(A('halt')); waehle(T, /nstellen/); bisFahrer(T); waehle(T, /Beim Fahrer lösen/); T.welt.waehle(0); T.welt.takt(16); assert.equal(folge(T).karte, 'stadt'); assert.deepEqual(dabei(T), ['christian']);
  laufe(T, 8); assert.ok(min(T) >= minuten('21:17')); T.welt.benutze(A('faltplan')); waehle(T, /Portal de ses Taules/); assert.equal(T.S().flags['ziel-ort'], 'stadt.portal-taules'); T.welt.zu();
  for (const [x, y] of [[236, 291], [242, 204], [241, 179]]) { for (const i of T.welt.ich.ids) Object.assign(T.v.st.units[i], { x: x + 0.5, y: y + 0.5 }); laufe(T, 1); }
  assert.ok(hatte(T, 'v-hafen') && hatte(T, 'v-tor') && hatte(T, 'v-west')); assert.ok(T.welt.kontext().orte.has('stadt.portal-taules'), 'am Tor angekommen');
  T.welt.stelle({ zeit: '00:25' }); T.welt.zu(); stell(T, A('s-halt')); T.welt.punkt(A('s-halt')); assert.match(text(T), /Der letzte Bus ist um 00:10 gefahren/); waehle(T, /Zum Taxistand/); assert.equal(T.S().flags['ziel-ort'], 'stadt.taxistand'); T.welt.zu();
  stell(T, A('s-taxi')); T.welt.punkt(A('s-taxi')); waehle(T, /Einsteigen \(1800/); T.welt.waehle(0); T.welt.takt(16); assert.equal(folge(T).karte, 'out'); laufe(T, 3);
  assert.equal(trupps(T), '012'); assert.ok(hatte(T, 'bus') && hatte(T, 'taxi') && hatte(T, 'verpasst') && hatte(T, 'allein')); assert.equal(T.e.sats, 6000 - 150 - 1800 + 300, 'sechs Einträge: Belohnung'); assert.equal(hat(T.S(), A('fahrschein')), 2); assert.ok(T.S().zaehler[A('hin')] === 1 && T.S().zaehler[A('zurueck')] === 1);
  assert.ok(T.S().buch.some(e => /Mit dem Bus nach Ibiza-Stadt/.test(JSON.stringify(e))) && T.S().buch.some(e => /Mit dem Taxi zurück ins Hotel/.test(JSON.stringify(e))));
});
