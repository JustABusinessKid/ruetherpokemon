// Paket „bekannte“: Moshes VIP-Paket, das es nicht gibt (js/park/bekannte/fuehrung.js, leute.js): Die Käufer stehen da, laufen mit, und was man ihnen erzählt, hat Folgen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spiel, K } from './bekannte-hilfe.mjs';
import { setSimulation } from '../../js/park/simwelt.js';
import { HALTE, KAEUFER, clean } from '../../js/park/bekannte/fuehrung.js';

const HALT = Object.fromEntries(HALTE.map(h => [h.id, h])), kurz = id => id.slice(9);
// durch die ganze Führung: nimmt je Halt die Antwort, die re trifft
function fuehre(T, re) {
  for (let i = 0; i < 4; i++) {
    const h = HALT[T.z().ziele[T.z().n]], [x0, y0, x1, y1] = K.weltDef && ORT(h.ort);
    T.geh('park-gaenge', (x0 + x1 + 1) / 2, (y0 + y1 + 1) / 2);
    assert.match(T.text(), new RegExp(h.frage.slice(0, 12)), `am Halt ${h.id} fragt jemand`);
    const o = T.welt.blatt.wahl.findIndex(q => re.test(q.text) || re.test(h.wahl.find(w => w.text === q.text)?.chance ? 'WURF' : 'WAHR')); T.welt.waehle(o);
    assert.equal(T.z().n, i + 1);
  }
}
import { ORTE } from './hilfe.mjs';
const ORT = id => ORTE[id].rect;

test('Ein Verkaufstag: erst stehen die vier bei Moshe, ab halb elf vor der Felswand; das Schild oben sagt, was zu tun ist', () => {
  const T = spiel({ zeit: '09:15', x: 268, y: 366 });
  assert.equal(T.z().phase, 'kauft'); assert.equal(T.z().wer.length, 4);
  for (const id of T.z().wer) { const p = T.fig(kurz(id)); assert.ok(p && p.karte === 'park' && Math.hypot(p.x - 265.5, p.y - 363.5) < 9, `${id} steht bei Moshe`); assert.match(T.sprich(kurz(id)), /Diamant/); }
  assert.match(T.sprich('moshe'), /Diamant|Gefühl|Tor/); T.wahl(/Was ist im/); assert.match(T.text(), /Modul eins/);
  T.zeit('10:28'); T.geh('park', 288, 196); for (let i = 0; i < 6; i++) { T.vor(1); T.lauf(600); }
  assert.equal(T.e.gesagt.filter(t => /Felswand/.test(t)).length, 1, 'einmal gesagt'); T.zeit('10:40'); T.geh('park', 288, 196);
  assert.equal(T.z().phase, 'wartet'); assert.ok(T.zustaende().includes('bekannte-wartet'));
  for (const id of T.z().wer) { const p = T.fig(kurz(id)); assert.ok(p && p.karte === 'park' && Math.hypot(p.x - 287, p.y - 191.5) < 4, `${id} steht vor dem Felsen`); }
});
test('Die ganze Führung: vier Halte, die Gruppe läuft im Gänsemarsch mit, oben gibt es Trinkgeld und die Entscheidung über Moshes Geschäft', () => {
  const T = spiel({ zeit: '11:00', team: ['christian', 'hildegard', 'micha', 'ramona', 'viktor'] }), sats = T.e.sats;
  assert.match(T.sprich(kurz(T.z().wer[0])), /Führung/); T.wahl(/Mir nach/); assert.match(T.text(), /Endlich/); T.wahl(/geh vor/);
  assert.equal(T.z().phase, 'laeuft'); assert.equal(T.s().flags['ziel-ort'], HALT[T.z().ziele[0]].ort); T.lauf();
  assert.ok(T.zustaende().some(q => q === `bekannte-halt-${T.z().ziele[0]}`), T.zustaende().join());
  T.welt.zu(); for (let i = 0; i < 60; i++) { T.v.u.x -= 0.15; T.lauf(50); }
  const x = T.z().wer.map(id => T.fig(kurz(id)).x); for (let i = 1; i < 4; i++) assert.ok(x[i] - x[i - 1] > 0.5 && x[i] - x[i - 1] < 1.5, `Gänsemarsch: ${x}`); assert.ok(x[0] > T.v.u.x + 0.5);
  T.wuerfel(0); fuehre(T, /^(Viktor|Christian|Hildegard|Ramona|Micha),/);
  assert.equal(T.z().stimmung, 100); assert.equal(T.fig(kurz(T.z().wer[0])).karte, 'park-gaenge', 'sie sind unten dabei');
  T.lauf(); assert.ok(T.zustaende().includes('bekannte-halt-ende')); assert.equal(T.s().flags['ziel-ort'], 'park.tempelplatz');
  T.geh('park', 315, 182); assert.match(T.text(), /das Beste/); assert.equal(T.e.sats, sats + 480); assert.ok(T.album('fuehrung')); assert.equal(T.z().phase, 'fertig');
  T.wahl(/Moshe, kommst/); assert.match(T.text(), /Vier zufriedene Leute/); T.wahl(/Halbe-halbe/); assert.equal(T.z().anteil, 'halb'); assert.equal(T.e.sats, sats + 730);
  T.nacht('09:15'); assert.equal(T.z().phase, 'kauft', 'am nächsten Tag verkauft er wieder'); assert.equal(T.z().klage, 0);
  assert.equal(T.fig('moshe').e.tut, 'verkauft am Verteilerplatz das Paket Diamant'); assert.match(T.sprich('moshe'), /Diamant|Gefühl|hinter dem Tor/);
});
test('Schlecht geführt: kein Trinkgeld, am nächsten Tag stehen zwei am Informationspunkt; Geld zurück, abwimmeln, nachholen oder ein Stern', () => {
  const pech = () => { const T = spiel({ zeit: '11:00', r: 0.99 }); T.sprich(kurz(T.z().wer[0])); T.wahl(/Mir nach/); T.wahl(/geh vor/); fuehre(T, /WURF/); assert.equal(T.z().stimmung, 0); const vor = T.e.sats; T.geh('park', 315, 182); assert.match(T.text(), /Bewertung/); assert.equal(T.e.sats, vor);
    T.wahl(/Schönen Tag/); T.nacht('10:15'); T.geh('park', 337, 197); assert.equal(T.z().klage, T.welt.lage.tag); assert.ok(T.zustaende().includes('bekannte-klage')); assert.equal(T.z().kommen.length, 2);
    for (const id of T.z().kommen) { const p = T.fig(kurz(id)); assert.ok(p && Math.hypot(p.x - 338.5, p.y - 193.5) < 1.5, `${id} beschwert sich`); } assert.match(T.sprich(kurz(T.z().kommen[0])), /ein Lüfter/); return T; };
  let T = pech(); const sats = T.e.sats; T.wahl(/Hier ist Ihr Geld/); assert.equal(T.e.sats, sats - 240); assert.equal(T.z().klage, 0); assert.match(T.sprich('moshe'), /zurückgezahlt/);
  T = pech(); assert.match(T.wahl(/Das zahlt Moshe/), /das zahlen Sie/); assert.ok(T.z().klage); T.sprich(kurz(T.z().kommen[0])); T.wuerfel(0); assert.match(T.wahl(/Das zahlt Moshe/), /Er hat gezahlt! Sofort!/); assert.equal(T.z().klage, 0);
  T = pech(); T.wahl(/Führung jetzt/); assert.equal(T.z().phase, 'laeuft'); assert.equal(T.z().stimmung, 38);
  T = pech(); const ruf = T.s().ruf.gaeste; T.zeit('14:05'); T.lauf(6000); assert.equal(T.z().klage, 0); assert.equal(T.s().ruf.gaeste, ruf - 4); assert.ok(T.buch(/Ein Stern/));
});
test('Ehrlich sein geht immer: Die vier holen ihr Geld, Moshe merkt es sich; und wer keinen holt, hat am nächsten Tag den Ärger', () => {
  const T = spiel({ zeit: '11:00' }); T.sprich(kurz(T.z().wer[2])); T.wahl(/gibt es nicht/); assert.equal(T.z().phase, 'abgesagt'); assert.ok(T.album('ehrlich')); assert.match(T.sprich(kurz(T.z().wer[2])), /Erst das Geld/); assert.match(T.sprich('moshe'), /Wahrheit/); T.zeit('12:00'); assert.match(T.sprich(kurz(T.z().wer[2])), /Pommes/); T.sprich('moshe');
  T.wahl(/über dein Geschäft/.test(T.welt.blatt.wahl.map(o => o.text).join()) ? /über dein Geschäft/ : /Was ist im/); T.nacht(); assert.equal(T.z().klage, 0); assert.equal(T.z().phase, '');
  T.nacht(); assert.equal(T.z().phase, 'kauft', 'zwei Tage später wieder');
  const V = spiel({ zeit: '11:00' }); V.zeit('17:01'); V.lauf(6000); assert.equal(V.z().phase, 'verpasst'); assert.ok(V.gesagt(/angeklopft/)); V.nacht('10:30'); assert.ok(V.z().klage); assert.match(V.sprich(kurz(V.z().kommen[0])), /Felsen/);
  const N = spiel({ zeit: '11:00' }); N.nacht('10:30'); assert.ok(N.z().klage, 'auch wer den Tag verschläft, hat sie am nächsten Morgen'); assert.equal(N.z().phase === 'laeuft', false);
});
test('Moshes Geschäft: offiziell meldet der Kasse acht Plätze (mit Simulation), ohne Simulation läuft es auch; Schluss heißt eine Woche Ruhe, dann firmiert er um', () => {
  const befehle = [];
  const probe = () => ({ tick() {}, lies: m => (m === 'leitung' ? { preise: { vip: 260, erwachsene: 80 }, listenpreise: { vip: 200, erwachsene: 59 } } : null), befehl: (m, b) => { befehle.push([m, b]); return { ok: true }; }, speichern: () => ({}) });
  const entscheide = re => { const T = spiel({ zeit: '11:00', karte: 'park', x: 315, y: 182 }); T.sprich('moshe'); T.wahl(/Was ist im/); T.zeit('17:05'); T.lauf(6000); T.nacht('11:00'); T.sprich('moshe'); T.wahl(/über dein Geschäft/); T.wahl(re); return T; };
  try {
    setSimulation(probe); let T = entscheide(/offiziell/i); assert.equal(T.z().anteil, 'offiziell'); assert.deepEqual(befehle.at(-1), ['leitung', { art: 'kontingent', was: 'vip', wert: 8 }]); T.sprich('moshe'); T.wahl(/Was ist im/); assert.match(T.text(), /was draufsteht/);
    const P = spiel({ zeit: '11:00' }); P.sprich('moshe'); assert.match(P.wahl(/Was ist im/), /260 Euro/);
    setSimulation(null); befehle.length = 0; T = entscheide(/offiziell/i); assert.equal(T.z().anteil, 'offiziell'); assert.equal(befehle.length, 0);
  } finally { setSimulation(null); }
  const T = entscheide(/Schluss/); const tag = T.welt.lage.tag; for (let i = 0; i < 6; i++) { T.nacht(); assert.equal(T.z().phase, '', `Ruhe am ${i + 1}. Tag danach`); }
  T.nacht(); assert.equal(T.welt.lage.tag, tag + 7); assert.equal(T.z().phase, 'kauft'); assert.match(T.sprich('moshe'), /Premium-Moment/);
});
test('Stand: kaputte Spielstände werden heil, ein heiler bleibt gleich; jedes Versprechen hat Leute, auch wenn einer davon sich gerade beschwert', () => {
  for (const raw of [null, 7, 'x', [], { phase: 'laeuft' }, { ziele: ['gibtsnicht', 'ki', 'ki'], wer: [{}], n: 99, stimmung: -4, naechste: NaN, fuehrt: {} }]) { const z = clean(raw); assert.deepEqual(clean(z), z); assert.equal(z.phase, ''); }
  const T = spiel({ zeit: '11:00' }); assert.deepEqual(clean(T.z()), T.z());
  for (const h of HALTE) assert.ok(KAEUFER.some(q => q.will === h.id), h.id); assert.ok(HALTE.filter(h => KAEUFER.filter(q => q.will === h.id).length > 1).length >= 3, 'unter vier Käufern sind immer zwei mit Vertreter');
  assert.ok(HALTE.every(h => h.wahl.length === 3));
});
