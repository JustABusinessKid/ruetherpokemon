// Ibiza-Welt: Für wen? Kleidung und Körper gehören einem: Tasche, Befinden, Zeichen am Gesicht, Türen und was es für den Träger nach sich zieht.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { drang, notBild } from '../../js/ibiza/kleider.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { testWelt, ohneZufall } from './hilfe.mjs';

ohneZufall();
const { REG } = K, HUT = 'zimmer-strohhut', STULLE = 'familie-stulle';
function spiel({ zeit = '12:30', karte = 'out', x = 60, y = 60, gib = {}, ...opt } = {}) {
  stelle({ versatz: 0 });
  const T = testWelt({ rng: () => 0.01, ...opt });
  T.v = T.view(karte, x, y, 3); T.welt.stelle({ zeit, tag: 'di', wetter: 'schoen', gib }); T.welt.takt(16);
  T.s = () => T.welt.stand; for (const b of Object.values(T.s().leib)) b.werte.sonne = 10; T.welt.takt(16); T.an = p => K.leibVon(T.s(), p).an; T.w = p => K.leibVon(T.s(), p).werte;
  T.ding = id => T.welt.blatt.dinge.find(d => d.id === id);
  T.waehle = re => { const b = T.welt.blatt, i = b?.wahl?.findIndex(o => re.test(o.text)) ?? -1; assert.ok(i >= 0, `${re} fehlt: „${b?.text}“ [${b?.wahl?.map(o => o.text).join(' | ')}]`); T.welt.waehle(i); };
  return T;
}
const [CH, HI, VI] = ['christian', 'hildegard', 'viktor'];

test('Tasche: Ein Hut, drei Köpfe. Antippen fragt „Für wen?“, der Gesteuerte steht vorn, ein zweiter bekommt ihn vom ersten, wer weg ist, behält ihn', () => {
  const T = spiel({ gib: { [HUT]: 1 } });
  T.welt.tasche(); assert.ok(T.ding(HUT).wen && !T.ding(HUT).leute, 'zu, bis man es antippt');
  T.welt.tasche(HUT); assert.deepEqual(T.ding(HUT).leute.map(l => [l.id, l.tut]), [[CH, 'anziehen'], [HI, 'anziehen'], [VI, 'anziehen']]); assert.equal(T.ding(HUT).alle, null, 'für alle reicht einer nicht');
  T.welt.benutze(HUT, VI); assert.deepEqual([T.an(VI).kopf, T.an(CH).kopf], [HUT, undefined]); assert.deepEqual(T.ding(HUT).traeger, [VI]); assert.equal(T.ding(HUT).leute[0].tut, 'bekommt es');
  T.welt.benutze(HUT, HI); assert.deepEqual([T.an(VI).kopf, T.an(HI).kopf], [undefined, HUT]);
  T.welt.benutze(HUT, HI); assert.equal(T.an(HI).kopf, undefined, 'noch einmal: ausziehen');
  T.welt.benutze(HUT, VI); T.welt.zu(); T.welt.waehleWer(2); T.welt.waehleWer(0); T.e.gesagt.length = 0; T.welt.benutze(HUT, CH);
  assert.equal(T.an(VI).kopf, HUT); assert.ok(T.e.gesagt.some(t => /Viktor/.test(t)), T.e.gesagt.join('|'));
  const E = spiel({ gib: { [HUT]: 1 }, team: [CH] }); E.welt.tasche(HUT); assert.ok(!E.ding(HUT).wen, 'allein fragt keiner');
});

test('Essen, Creme, Handtuch: trifft nur den, der es bekommt; „alle“ braucht je eins oder teilt; eine Tube reicht für alle; ohne Angabe der Gesteuerte', () => {
  const T = spiel({ gib: { [STULLE]: 4, 'zimmer-sonnencreme': 2 } }), voll = () => [CH, HI, VI].map(p => Math.round(T.w(p).satt)), a = voll();
  T.welt.benutze(STULLE, VI); assert.deepEqual(voll(), [a[0], a[1], a[2] + 25]); assert.equal(K.hat(T.s(), STULLE), 3);
  T.welt.benutze(STULLE); assert.deepEqual(voll(), [a[0] + 25, a[1], a[2] + 25]);
  T.welt.stelle({ gib: { [STULLE]: 1 } }); T.welt.benutze(STULLE, 'alle'); assert.equal(K.hat(T.s(), STULLE), 0, 'jedem eine'); assert.equal(voll()[1], a[1] + 25);
  T.welt.stelle({ gib: { [STULLE]: 1 }, werte: { satt: 10 } }); for (const p of [CH, HI, VI]) T.w(p).satt = 10; T.welt.benutze(STULLE, 'alle'); assert.deepEqual(voll(), [18, 18, 18], 'eine für drei');
  T.welt.benutze('zimmer-sonnencreme', HI); T.welt.takt(16); const creme = p => K.aktivVon(T.s(), p).includes('strand-eingecremt'); assert.deepEqual([CH, HI, VI].map(creme), [false, true, false]);
  T.welt.tasche('zimmer-sonnencreme'); assert.equal(T.ding('zimmer-sonnencreme').leute.find(l => l.id === HI).tut, 'hat schon');
  T.welt.benutze('zimmer-sonnencreme', 'alle'); T.welt.takt(16); assert.ok([CH, HI, VI].every(creme) && !K.hat(T.s(), 'zimmer-sonnencreme'));
  T.w(VI).nass = 80; T.w(CH).nass = 80; T.welt.benutze('handtuch', VI); assert.ok(T.w(VI).nass < 5 && T.w(CH).nass > 70 && K.hat(T.s(), 'handtuch'));
});

test('Zeichen am Gesicht und Befinden: höchstens das Dringendste dieser Person, was hilft, steht daneben; Gemeinsames einmal', () => {
  const T = spiel({ gib: { [STULLE]: 1 } }), not = () => T.welt.hud().leute.map(l => l.not);
  T.welt.takt(16); assert.deepEqual(not(), [null, null, null], 'ohne Not kein Zeichen');
  T.w(VI).satt = 5; T.w(HI).nass = 90; T.s().werte.laune = 5; T.welt.takt(16); assert.deepEqual(not(), [null, null, 'hungrig'], 'nass zählt draußen nicht, schlechte Laune haben alle');
  assert.equal(drang(T.s(), HI), 'nass', 'unter einem Dach schon'); assert.match(notBild('hungrig'), /^<svg.*rect/); assert.ok(notBild('gibtsnicht').includes('rect'));
  T.welt.zustaende(VI); const b = T.welt.blatt; assert.deepEqual([b.wer, b.liste[0].id, b.leute.length], [VI, 'hungrig', 3]); assert.ok(b.gemein.liste.some(z => z.id === 'mies') && !b.liste.some(z => z.id === 'mies'));
  assert.deepEqual(b.liste[0].hilft.map(d => d.id), [STULLE]); T.welt.benutze(STULLE, VI); T.welt.takt(16); T.welt.zustaende(VI); assert.ok(T.w(VI).satt >= 30 && !T.welt.blatt.liste.some(z => z.id === 'hungrig'));
});

test('Türen: Ist nur Hildegard nass, trocknet ein Tipp genau sie ab; im Schrank zieht sich auch einer allein um; im Laden bekommt jeder seinen Hut', () => {
  const T = spiel({ zeit: '13:20', x: 54, y: 48 }); T.w(HI).nass = 90; T.w(VI).nass = 20; T.welt.takt(16);
  assert.equal(T.welt.darfDurch('la-sal'), false); assert.match(T.welt.blatt.text, /Gemeint: Hildegard/); T.waehle(/^Abtrocknen \(Hildegard\)/); assert.ok(T.w(HI).nass < 10 && T.w(VI).nass > 15 && T.w(CH).nass < 1); T.welt.zu(); T.welt.takt(16); assert.equal(T.welt.darfDurch('la-sal'), true);
  T.welt.stelle({ gib: { 'zimmer-badehose': 3 } }); const k = T.welt.kontext(), Q = REG.punkte.get('zimmer-schrank'); let n = K.rede(Q, k); const tipp = re => { const r = K.waehle(n, n.wahl.find(o => re.test(o.text)).i, k); n = r.weiter; return r; };
  tipp(/Nur einer/); tipp(/^Viktor/); assert.match(n.sagt, /^Viktor/); assert.match(tipp(/Badesachen/).sagt, /Badehose/); assert.deepEqual([T.an(CH).beine, T.an(VI).beine], [undefined, 'zimmer-badehose']);
  T.s().tasche[HUT] = 2; const w = REG.karten.get('zimmer-huete').posten.find(p => p.id === 'zimmer-w-strohhut'); assert.ok(K.gilt(w.wenn, k)); T.s().tasche[HUT] = 3; assert.ok(!K.gilt(w.wenn, k), 'jedem einer, mehr nicht');
});

test('Kittel, Bademantel, Hut: Angesprochen wird der Träger, auch wenn man Christian steuert; helfen, ablegen, verkaufen trifft ihn', () => {
  const T = spiel({ karte: 'la-sal', x: 20, y: 14, gib: { 'zimmer-kittel': 1, 'zimmer-bademantel': 1, [HUT]: 1 } }), rede = id => { const k = T.welt.kontext(), R = REG.wachen.get(id); assert.ok(K.gilt(R.wenn, k), id); const n = K.rede({ id: 'x', rede: R.folge.rede, ohneMerk: true }, k); return { n, tipp: re => K.waehle(n, n.wahl.find(o => re.test(o.text)).i, k) }; };
  assert.ok(!K.gilt(REG.wachen.get('zimmer-kittel-wasser').wenn, T.welt.kontext()), 'ohne Kittel fragt keiner');
  T.welt.benutze('zimmer-kittel', VI); const a = rede('zimmer-kittel-wasser'); assert.match(a.n.sagt, /Viktor/); const sats = T.e.sats; assert.match(a.tipp(/helfen/).sagt, /Tisch neun/); assert.ok(T.e.sats > sats && T.s().zaehler['zimmer-ausgeholfen'] === 1);
  rede('zimmer-kittel-wasser').tipp(/zieht den Kittel aus/); assert.equal(T.an(VI).oben, undefined);
  T.welt.benutze('zimmer-bademantel', HI); const b = rede('zimmer-bademantel-tisch'); assert.match(b.n.sagt, /Hildegard/); b.tipp(/legt den Bademantel ab/); assert.equal(T.an(HI).oben, undefined);
  const O = spiel({ gib: { [HUT]: 1 } }); O.welt.benutze(HUT, HI); const k = O.welt.kontext(), H = REG.wachen.get('zimmer-hut-handel'); assert.ok(K.gilt(H.wenn, k)); const n = K.rede({ id: 'x', rede: H.folge.rede, ohneMerk: true }, k), vor = O.e.sats; K.waehle(n, 0, k); assert.ok(O.e.sats > vor && !K.hat(O.s(), HUT) && !O.an(HI).kopf);
});

test('Im Spiel: Der Kellner ruft den Kollegen im Kittel, der Tipp öffnet das Gespräch über ihn; ohne Kittel ruft er nicht', () => {
  for (const [id, W] of REG.wachen) if (W.nebenbei && id !== 'zimmer-kittel-wasser') REG.wachen.set(id, { ...W, wenn: () => false });
  REG.stand++;
  const lauf = wer => {
    const T = spiel({ zeit: '13:20', karte: 'la-sal', x: 20, y: 14, gib: { 'zimmer-kittel': 1 } }); if (wer) T.welt.benutze('zimmer-kittel', wer);
    for (let i = 0; i < 400 && !T.welt.anliegen; i++) { const f = T.welt.figuren.figs.find(q => q.def.tags?.includes('kellner') && F.stand(T.welt.figuren, q, T.welt.lage, { n: 1 })?.karte === 'la-sal'), p = f && F.stand(T.welt.figuren, f, T.welt.lage, { n: 1 }); if (p) { T.v.u.x = p.x + 0.9; T.v.u.y = p.y + 0.4; } T.e.t += 250; T.welt.takt(250); }
    return T;
  };
  const T = lauf(VI); assert.ok(T.welt.anliegen, 'er ruft'); assert.ok(T.welt.blasen.some(b => /Tisch neun/.test(b.text))); assert.equal(T.s().heute.n['zimmer-kittel-gerufen'], 1);
  assert.ok(!lauf(null).welt.anliegen);
});

test('Wer ohne Hut in der Sonne war, hört es abends: nur der, einmal, mit Quark; am nächsten Tag mit Hut gibt es Lob', () => {
  const T = spiel({ gib: { [HUT]: 1 } }), minute = REG.pakete.get('zimmer').on.minute, bei = (zeit, tag = 0) => { const k = T.welt.kontext(); k.l = { ...k.l, tag: k.l.tag + tag, min: K.minuten(zeit) }; minute(k); return k.meld.filter(q => q.was === 'sprich').map(q => q.v); };
  T.s().heute.n = {}; T.w(CH).sonne = 70; T.w(VI).sonne = 70; K.als(T.s(), CH, () => K.trage(T.s(), HUT)); assert.deepEqual(bei('15:00'), []);
  const vor = T.w(VI).sonne, [r, ...mehr] = bei('19:30'); assert.ok(!mehr.length); assert.deepEqual([r.wer, /Viktor/.test(r.sagt), /Christian/.test(r.sagt), /Tasche/.test(r.sagt)], [HI, true, false, true]); assert.ok(T.w(VI).sonne < vor - 8 && T.w(CH).sonne > 60);
  assert.deepEqual(bei('19:40'), [], 'einmal reicht'); assert.ok(r.sagt.length <= 60);
  T.s().heute.n = {}; K.als(T.s(), VI, () => K.trage(T.s(), HUT)); T.w(CH).sonne = 10; assert.match(bei('12:00', 1)[0].sagt, /Viktor mit Hut/); assert.deepEqual([...bei('12:05', 1), ...bei('19:30', 1)], [], 'Versprechen gehalten, erledigt');
});

test('Not-Zeichen: Ein zweiter Tipp auf den, den man schon steuert, sagt, was es heißt; ohne Not holt er nur die Kamera zurück', () => {
  const T = spiel(); T.welt.waehleWer(1); T.welt.zu(); T.welt.waehleWer(1); assert.equal(T.welt.blatt, null);
  T.w(HI).satt = 3; T.welt.takt(16); T.welt.waehleWer(1); assert.deepEqual([T.welt.blatt?.art, T.welt.blatt?.wer], ['zustaende', HI]);
});

test('Auswahl: oben, was geht, darunter, was gerade nicht geht, ganz unten das Verabschieden', () => {
  const T = spiel(), stufe = o => (o.geht ? 2 : o.aus && !o.ruf ? 1 : 0); let n = 0;
  for (const id of REG.figuren.keys()) { const b = T.welt.sprich(id); if (b?.art !== 'rede') continue; const l = b.wahl.map(stufe); assert.deepEqual(l, [...l].sort(), `${id}: ${b.wahl.map(o => o.text).join(' | ')}`); if (l.includes(2) && l.includes(0)) n++; T.welt.zu(); }
  assert.ok(n > 5, `${n} Gespräche mit Verabschieden`);
});
