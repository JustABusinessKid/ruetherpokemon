// Ibiza-Welt, Paket „fahrt“: Golfwagen (kurzschließen, fahren, Akku, Mitfahrer, zurückgeben, Pool und Bergung) und die Gäste, die zur Seite springen
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import * as Leute from '../../js/ibiza/leute.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { WAGEN, POOLS, IDS } from '../../js/ibiza/fahrt/golfwagen.js';
import { testWelt, ohneZufall, fakeG } from './hilfe.mjs';
ohneZufall();
const S = T => T.welt.stand, M = T => S(T).pakete.fahrt, W0 = WAGEN[0];
export const geh = (T, x, y) => { for (const u of T.v.st.units) { u.x = x + 0.5; u.y = y + 0.5; } T.e.t += 16; T.welt.takt(16); };
export const nimm = (T, re) => { const i = T.welt.blatt?.wahl?.findIndex(o => re.test(o.text)) ?? -1; assert.ok(i >= 0, `Option ${re} fehlt: ${JSON.stringify(T.welt.blatt?.wahl?.map(o => o.text))}`); assert.ok(!T.welt.blatt.wahl[i].aus, `Option ${re} gesperrt: ${T.welt.blatt.wahl[i].grund}`); T.welt.waehle(i); };
function los({ team = ['micha', 'christian'], zeit = '10:00', at = W0.at, rng = () => 0.1, karte = 'out' } = {}) { stelle({ versatz: 0 }); const T = testWelt({ team, rng }); T.v = T.view(karte, at[0] + 0.5, at[1] + 1.5, 2); T.welt.stelle({ zeit, tag: 'di', neu: true }); T.welt.takt(16); T.welt.zu(); return T; }
const steht = (T, id) => T.welt.punkt(`fzg:${id}`);

test('Vier Wagen stehen an echten, erreichbaren Stellen und lassen sich ansprechen', () => {
  for (const w of WAGEN) { const T = los({ at: w.at }); steht(T, w.id); assert.equal(T.welt.blatt?.art, 'rede', w.id); assert.ok(T.welt.blatt.wahl.some(o => /Kurzschließen/.test(o.text))); }
});
test('Kurzschließen: Technik entscheidet, die Tat steht mit 20 in der Akte, gesehen gibt es eine Jagd', () => {
  const T = los(); steht(T, W0.id); const o = T.welt.blatt.wahl.find(x => /Kurzschließen/.test(x.text)); assert.match(o.klein, /Micha/);
  nimm(T, /Kurzschließen/); assert.equal(S(T).in, W0.id); assert.equal(S(T).akte.at(-1).schwere, 20); assert.equal(!!S(T).akte.at(-1).zeuge, !!T.welt.jagd, 'Zeuge = Jagd');
  const P = los({ rng: () => 0.99 }); steht(P, W0.id); nimm(P, /Kurzschließen/); assert.equal(S(P).in, null, 'misslungen: kein Wagen');
});
test('Fahrer weglocken: Danach steckt der Schlüssel, bis er zurück ist; am nächsten Tag hat er es sich gemerkt', () => {
  const T = los(); T.welt.sprich('fahrt-tono'); nimm(T, /Telefon für Sie/); assert.ok(K.REG.ereignisse.has('fahrt-tono-weg')); T.vor(1); assert.ok(T.welt.lage.ereignisse.includes('fahrt-tono-weg')); T.welt.zu();
  steht(T, W0.id); nimm(T, /Schlüssel steckt/); assert.equal(S(T).in, W0.id); assert.equal(M(T).wagen[W0.id].wie, 'schluessel');
  T.vor(40); assert.equal(S(T).merk['fahrt-tono'].geklaut, T.welt.lage.tag, 'vermisst gemeldet'); T.welt.stelle({ zeit: '09:00', tag: 'mi' }); T.vor(1); T.welt.sprich('fahrt-tono'); assert.match(T.welt.blatt.text, /Kette|Zentimeter/); assert.ok(S(T).merk['fahrt-tono'].misstrauen);
});
test('Akku: fällt mit jeder Minute, leer steht der Wagen; anzapfen bringt 40 Prozent', () => {
  const T = los(); steht(T, W0.id); nimm(T, /Kurzschließen/); T.welt.zu(); for (let i = 0; i < 36; i++) T.vor(1);
  assert.equal(M(T).wagen[W0.id].akku, 0); assert.equal(S(T).in, null); assert.ok(T.e.gesagt.some(t => /Akku ist leer/.test(t)));
  steht(T, W0.id); assert.match(T.welt.blatt.text, /Akku ist leer/); nimm(T, /Lichterkette/); assert.equal(M(T).wagen[W0.id].akku, 40); T.welt.zu(); steht(T, W0.id); nimm(T, /Einsteigen/); assert.equal(S(T).in, W0.id);
});
test('Zurückstellen senkt die Fahndung und bringt ihn an seinen Platz; geliehen (Ansehen) ist es keine Tat', () => {
  const T = los(); steht(T, W0.id); nimm(T, /Kurzschließen/); T.welt.zu(); K.als(S(T), 'micha', () => { S(T).werte.fahndung = 30; }); steht(T, W0.id); nimm(T, /Zurückstellen/); T.welt.takt(16);
  assert.equal(S(T).in, null); assert.equal(S(T).fzg[W0.id], undefined); assert.equal(M(T).wagen[W0.id].auf, null); assert.ok(K.leibVon(S(T), 'micha').werte.fahndung < 30);
  const L = los(); S(L).ruf.personal = 20; L.welt.sprich('fahrt-tono'); nimm(L, /mal selbst/); assert.equal(S(L).in, W0.id); assert.equal(S(L).akte.length, 0);
});
test('Mitfahrer: steigt ein, fährt sichtbar mit, zahlt am Ziel und deckt einen am nächsten Tag', () => {
  const T = los(); steht(T, W0.id); nimm(T, /Kurzschließen/); T.welt.zu(); T.welt.sprich('fahrt-adler'); nimm(T, /Einsteigen/); assert.equal(S(T).flags['fahrt-gast'], 'fahrt-adler');
  const z = K.REG.fahrzeuge.get(W0.id).zeichne.find(e => K.gilt(e.wenn, T.welt.kontext())); assert.match(z.bild, /gast/); T.welt.zu(); const vor = T.e.sats; geh(T, 157, 140); T.vor(1);
  assert.equal(S(T).flags['fahrt-gast'], undefined); assert.equal(T.e.sats, vor + 80); K.als(S(T), 'micha', () => { S(T).werte.fahndung = 40; }); T.welt.stelle({ zeit: '11:00', tag: 'mi' }); T.vor(1); T.welt.sprich('fahrt-adler'); assert.match(T.welt.blatt.text, /Schnurrbart/);
});
test('Hupe: Wer herumsteht, springt wirklich zur Seite und kehrt danach in seinen Plan zurück; viele Sprünge geben ein Schild', () => {
  const T = los(); steht(T, W0.id); nimm(T, /Kurzschließen/); T.welt.zu(); steht(T, W0.id); nimm(T, /Hupen/); T.welt.zu(); for (let i = 0; i < 6; i++) { T.e.t += 50; T.welt.takt(50); }
  const weg = T.welt.figuren.figs.filter(f => f.lokal); assert.ok(weg.length, 'mindestens Toño weicht aus'); assert.ok(M(T).spruenge > 0); for (let i = 0; i < 30; i++) { T.e.t += 250; T.welt.takt(250); } assert.ok(weg.every(f => !f.lokal || T.welt.jagd));
  M(T).spruenge = 9; T.welt.stelle({ zeit: '09:00', tag: 'mi' }); T.vor(1); assert.equal(S(T).flags['fahrt-tempo'], 9); geh(T, 86, 64); T.welt.punkt('fahrt-tempo'); assert.match(T.welt.blatt.text, /9 Gäste/);
});
test('In den Pool, von Anfang bis Schild: Alle raus, der Wagen liegt am nächsten Morgen noch da, Bergung mit Zuschauern, „Kein Parkplatz“', () => {
  for (const [wo, P] of Object.entries(POOLS)) {
    const T = los(); steht(T, W0.id); nimm(T, /Kurzschließen/); T.welt.zu(); if (T.welt.jagd) { geh(T, 5, 5); T.welt.tun({ wirkung: { jagd: false } }); } geh(T, ...P.rampe); T.welt.punkt(`fahrt-rampe-${wo}`); nimm(T, /Geradeaus/);
    assert.equal(S(T).in, 'fahrt-schwimmen', 'die Gruppe schwimmt'); assert.equal(M(T).pool.wo, wo); const f = S(T).fzg[W0.id]; assert.equal(f.art, 'pool'); assert.ok(T.welt.figuren.N.G.out.wasser(Math.floor(f.x), Math.floor(f.y)), 'er liegt im Wasser');
    assert.match(K.REG.fahrzeuge.get(W0.id).zeichne.find(e => K.gilt(e.wenn, T.welt.kontext())).bild, /nass/); T.vor(1); assert.ok(T.welt.lage.ereignisse.includes(`fahrt-wagen-${wo}`)); assert.equal(K.REG.ereignisse.get(`fahrt-wagen-${wo}`).leert, P.ort);
    assert.ok(T.e.gesagt.some(t => /umparken/.test(t))); T.welt.tun({ wirkung: { jagd: false, steig: false } }); K.wirke({ fahndung: -100 }, T.welt.kontext());
    T.welt.stelle({ zeit: '08:00', tag: 'mi' }); T.vor(1); assert.equal(M(T).pool.stufe, 1); assert.equal(S(T).fzg[W0.id].art, 'pool', 'liegt am Morgen noch da'); geh(T, ...P.rampe); T.welt.sprich('fahrt-ratlos'); assert.match(T.welt.blatt.text, /halb elf/); T.welt.zu();
    T.welt.stelle({ zeit: '10:29' }); T.vor(2); T.vor(1); assert.ok(T.welt.lage.ereignisse.includes(`fahrt-bergung-${wo}`)); T.welt.sprich('fahrt-ratlos'); assert.match(T.welt.blatt.text, /Drei Mann/); nimm(T, /Mitziehen/); T.welt.zu(); assert.ok(S(T).flags['fahrt-geborgen']); T.v.ebene.male?.('figuren', fakeG(), { x0: P.rampe[0] - 10, y0: P.rampe[1] - 10, x1: P.rampe[0] + 10, y1: P.rampe[1] + 10 }, 0);
    T.welt.stelle({ zeit: '12:10' }); T.vor(1); T.vor(1); assert.equal(M(T).pool, null); assert.equal(S(T).fzg[W0.id], undefined); assert.ok(S(T).flags[`fahrt-schild-${wo}`]); geh(T, ...P.schild); T.welt.punkt(`fahrt-parkschild-${wo}`); assert.match(T.welt.blatt.text, /Kein Parkplatz.*Danke fürs Ziehen/s);
    assert.ok(!T.welt.lage.ereignisse.some(e => /^fahrt-(wagen|bergung)/.test(e)), 'das Becken ist wieder frei'); assert.deepEqual(Object.keys(S(T).alben['fahrt-wege']), ['fahrt-w-pool']);
  }
});
test('Der Wagen im Becken leert das Wasser auch von gemalten Gästen; wer tagelang wegbleibt, findet nur noch das Schild; der Stand übersteht das Speichern', () => {
  const T = los(); steht(T, W0.id); nimm(T, /Kurzschließen/); T.welt.zu(); geh(T, ...POOLS.palace.rampe); T.welt.tun({ wirkung: { jagd: false } }); T.welt.punkt('fahrt-rampe-palace'); nimm(T, /Geradeaus/);
  const c = K.cleanStand(JSON.parse(JSON.stringify(S(T)))); assert.deepEqual(c.pakete.fahrt, M(T)); assert.equal(c.fzg[W0.id].bis, S(T).fzg[W0.id].bis);
  T.welt.stelle({ zeit: '09:00', tag: 'fr' }); T.vor(1); assert.equal(M(T).pool, null); assert.ok(S(T).flags['fahrt-schild-palace']); assert.equal(IDS.length, 4);
});
test('Alle Schwimmer raus: gemalte Gäste bleiben draußen, Figuren im Becken steigen aus und warten am Rand', () => {
  K.installPaket({ id: 'fw', figuren: [{ id: 'fw-schwimmer', name: 'Schwimmer', look: {}, tag: [{ von: '05:30', ort: 'pool-ovalada', im: 'wasser' }] }] });
  const T = los({ at: [75, 121] }), fig = T.welt.figuren.figs.find(f => f.def.id === 'fw-schwimmer'), q = Leute.leuteVon('out').filter(x => x.ort === 'pool-ovalada' && x.art === 'schwimmt'), da = () => q.filter(x => Leute.regel(T.welt.lage).da(x)).length;
  assert.equal(F.stand(T.welt.figuren, fig, T.welt.lage).haltung, 'schwimmt'); const vor = da(); T.welt.tun({ wirkung: { loese: 'fahrt-wagen-ovalada' } }); for (let i = 0; i < 40; i++) { T.e.t += 250; T.welt.takt(250); }
  assert.equal(da(), 0, `vorher ${vor}`); assert.ok(fig.lokal); const p = F.stand(T.welt.figuren, fig, T.welt.lage); assert.ok(!T.welt.figuren.N.G.out.wasser(Math.floor(p.x), Math.floor(p.y)), 'steht am Rand');
  T.e.t += 60_000; T.welt.takt(16); for (const f of T.welt.figuren.figs.filter(x => ['fahrt-ratlos', 'fahrt-gaffer'].includes(x.def.id))) { const s = F.stand(T.welt.figuren, f, T.welt.lage); assert.ok(Math.hypot(s.x - 76.5, s.y - 121.5) < 6, `${f.id} steht davor: ${s.x}/${s.y}`); }
  assert.ok(!T.welt.figuren.figs.some(f => /^fahrt-(ratlos|gaffer)/.test(f.def.id) && f.plan.some(E => E.platz === 'liege')), 'keiner nimmt an gewöhnlichen Tagen eine Liege weg');
  T.welt.tun({ wirkung: { loeseAus: 'fahrt-wagen-ovalada' } }); for (let i = 0; i < 10; i++) { T.e.t += 250; T.welt.takt(250); } assert.ok(!fig.lokal, 'danach wieder nach Plan');
});
