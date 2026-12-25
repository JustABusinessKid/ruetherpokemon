// Ibiza-Welt, Paket „markt“: Beute, Micha und seine Kiste, Goldbändchen, durch die Laufzeit gespielt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, ORTE } from '../../js/ibiza/index.js';
import { clean } from '../../js/ibiza/markt/stand.js';
import { BEUTE } from '../../js/ibiza/markt/beute.js';
import { gesucht, nachfrage, preis, ware, GRUPPEN, verkaufe, ankauf } from '../../js/ibiza/markt/handel.js';
import { guete, strenge } from '../../js/ibiza/markt/gold.js';
import { spiel } from './markt-hilfe.mjs';

test('Stand: überlebt Unsinn, ist stabil und beschränkt', () => {
  for (const r of [null, 5, 'x', [], { buch: 'x', miete: { lage: { 3: 7, a: {} }, kasse: '1e9' }, dave: { st: 'König', w: {} }, gold: [], kiste: { 'BÖSE': 3, ok: '4' }, hand: {} }]) { const a = clean(r); assert.deepEqual(clean(structuredClone(a)), a); assert.deepEqual(JSON.parse(JSON.stringify(a)), a); }
  const a = clean({ buch: Array(99).fill({ text: 'x'.repeat(500), sats: 1 }), kiste: { ok: 4 }, dave: { st: 'krieg', bis: 9 } });
  assert.ok(a.buch.length === 30 && a.buch[0].text.length === 90 && a.kiste.ok === 4 && a.dave.st === 'krieg');
});

test('Zwanzig Dinge an verschiedenen Orten: eingesteckt fehlt es sichtbar, der Zettel hängt, morgen steht es wieder da', () => {
  assert.ok(BEUTE.length >= 15 && new Set(BEUTE.map(B => B.karte)).size >= 5 && new Set(BEUTE.map(B => B.gruppe)).size === 7);
  for (const B of BEUTE) {
    const S = spiel({ karte: B.karte, x: B.at[0], y: B.at[1] + 1 });
    assert.match(S.punkt(B.ding).text, /schaut/, `${B.id}: sagt, ob einer hersieht`);
    S.waehle(/einstecken$/); assert.equal(S.s.tasche[B.ding], 1, B.id); S.zu(); S.T.vor(1);
    assert.equal(S.punkt(B.ding), null, `${B.id} ist weg`); assert.match(S.punkt(`${B.ding}-luecke`).text, /Hier war|zurückstellen/i);
    assert.ok(S.s.tasche['markt-kassenbuch'] === 1 && /Micha/.test(S.gesagt), 'wer kauft das: steht da');
    if (B === BEUTE[0]) { S.waehle(/Zurückstellen/); assert.ok(!S.s.tasche[B.ding]); S.zu(); assert.ok(S.punkt(B.ding), 'steht wieder'); S.waehle(/einstecken$/); S.morgen(); assert.ok(S.punkt(B.ding), 'am nächsten Tag ersetzt'); }
  }
});

test('Das Haus merkt es: nach dem dritten Mal liegt der Aschenbecher an der Kette, drei Tage lang', () => {
  const S = spiel({ x: 58, y: 64 }), D = 'markt-aschenbecher';
  for (let i = 0; i < 3; i++) { S.punkt(D); S.waehle(/einstecken$/); S.zu(); assert.match(S.punkt(`${D}-luecke`).text, [/Hier war/, /schon wieder/, /Kette/][i]); S.s.tasche[D] = 0; S.morgen(); S.geh(58, 64); }
  assert.match(S.punkt(D).text, /angekettet/); assert.ok(!S.opt(/einstecken/)); S.waehle(/Schloss aufmachen/); assert.equal(S.s.tasche[D], 1, 'mit Technik geht es doch');
  for (let i = 0; i < 4; i++) S.morgen(); S.geh(58, 64); assert.doesNotMatch(S.punkt(D).text, /angekettet/);
});

test('Zeugen zählen: gesehen kommt die Tat in die Akte, Sperriges sieht man und das Haus fragt nach', () => {
  const S = spiel({ x: 56, y: 115, zeit: '10:00' }); S.punkt('markt-tuchberg'); S.waehle(/einstecken$/); S.zu();
  assert.equal(S.s.trage?.hand ?? S.s.leib?.[S.s.wer]?.trage?.hand ?? 'markt-tuchberg', 'markt-tuchberg');
  const W = REG.wachen.get('markt-sperrig'), rede = W.folge.rede[0]; assert.ok(W.wenn(S.k()));
  S.T.welt.tun({ rede: { id: 'x', name: 'x', rede: W.folge.rede } }); assert.match(S.blatt.text, /Handtuchberg/); S.waehle(/Zurückgeben/);
  assert.ok(!S.s.tasche['markt-tuchberg'] && !W.wenn(S.k())); S.zu(); assert.ok(S.punkt('markt-tuchberg'), 'steht wieder da'); assert.equal(rede.wahl.length, 3);
});

test('Preis: je Tag gleich für alle, gesucht zahlt mehr, Ereignisse schieben, zu viel vom Gleichen drückt, alles nachlesbar', () => {
  const S = spiel(), k = S.k(), tag = S.T.welt.lage.tag;
  assert.ok(new Set(Array.from({ length: 30 }, (_, i) => gesucht(tag + i))).size >= 5, 'wechselt'); assert.equal(gesucht(tag), gesucht(tag)); assert.equal(nachfrage(tag, gesucht(tag)), 1.8);
  for (const g of Object.keys(GRUPPEN)) assert.ok(nachfrage(tag, g) >= 0.65 && nachfrage(tag, g) <= 1.8);
  const l0 = k.l, ohne = preis(k, 'markt-duschkopf'); k.l = { ...l0, ereignisse: ['weltlauf-stromausfall'] }; const strom = preis(k, 'markt-duschkopf'); k.l = { ...l0, ereignisse: [], gestern: ['weltlauf-stromausfall'] }; const danach = preis(k, 'markt-duschkopf');
  assert.ok(strom > danach && danach > ohne, `${strom} > ${danach} > ${ohne}`); k.l = l0;
  S.T.welt.stelle({ gib: { 'markt-eiszange': 3 } }); const eins = preis(k, 'markt-eiszange'), summe = verkaufe(S.k(), 'markt-eiszange', 3); assert.ok(summe < 3 * eins && summe > eins && preis(S.k(), 'markt-eiszange') < eins * 0.5);
  const heute = preis(S.k(), 'markt-eiszange') / nachfrage(tag, 'metall'); S.morgen(); assert.ok(preis(S.k(), 'markt-eiszange') / nachfrage(tag + 1, 'metall') > heute, 'über Nacht erholt es sich');
  S.geh(51, 123); assert.match(S.punkt('markt-aushang').text, new RegExp(`gesucht: ${GRUPPEN[gesucht(S.T.welt.lage.tag)]}`));
  REG.dinge.set('test-klau', { id: 'test-klau', name: 'Test', tags: ['diebesgut'] }); assert.deepEqual(ware('test-klau'), ['kram', 15], 'fremdes Diebesgut ohne Preis'); REG.dinge.delete('test-klau');
  assert.ok(ware('gastro-goldgabel')[1] === 90 && !ware('zimmerkarte'));
});

test('Micha kauft: verhandeln, Christian hat eine Meinung, Sats fließen, das Kassenbuch schreibt mit, die Stufen bringen etwas', () => {
  const S = spiel({ zeit: '10:00' }); S.T.welt.stelle({ gib: { 'markt-klingel': 1 } }); const vorher = S.T.e.sats;
  S.sprich('familie-micha'); S.waehle(/Ich hätte da etwas/); const p0 = preis(S.k(), 'markt-klingel'); S.waehle(/Rezeptionsklingel: /); assert.match(S.blatt.text, /Christian: „/);
  S.waehle(/^Handeln/); const p1 = preis(S.k(), 'markt-klingel'); assert.ok(p1 > p0 * 1.2); S.waehle(/Abgemacht/); assert.equal(S.T.e.sats, vorher + p1); assert.ok(S.p.heute === p1 && S.p.buch.at(-1).sats === p1);
  const kiste = () => preis(S.k(), 'markt-kissen', true) / preis(S.k(), 'markt-kissen', false);
  assert.ok(kiste() < 0.8); S.sprich('familie-micha'); assert.match(S.waehle(/Was suchst du/).text, /nur Leuten, die er kennt/);
  S.p.gesamt = 2000; assert.equal(kiste(), 1, 'Stammkunde: volle Kiste'); S.sprich('familie-micha'); assert.match(S.waehle(/Was suchst du/).text, /Morgen suche ich/);
  const q = guete(S.k()).q, w = preis(S.k(), 'markt-kissen'); S.p.gesamt = 5000; assert.ok(guete(S.k()).q >= q + 10 && preis(S.k(), 'markt-kissen') > w, 'Geschäftsfreund: Etiketten und zehn Prozent');
  S.sprich('familie-christian'); S.waehle(/Schwarzmarkt/); const rat = S.p.rat; assert.ok(rat.tag === S.T.welt.lage.tag + 1 && GRUPPEN[rat.g]); S.morgen('10:00'); S.sprich('familie-christian'); assert.match(S.waehle(/Schwarzmarkt/).text, /Was habe ich gesagt|gesunde Korrektur/);
});

test('Die Kiste: verkauft immer, versteckt Ware; spielt Micha selbst mit, zahlt er dort voll und lässt mit sich handeln', () => {
  const S = spiel({ x: 49, y: 123, zeit: '02:30' }); S.T.welt.stelle({ gib: { 'markt-klingel': 1, 'markt-kugel': 1 } });
  S.punkt('markt-kiste'); S.waehle(/Heiße Ware verstecken/); assert.ok(!S.s.tasche['markt-klingel'] && S.p.kiste['markt-klingel'] === 1);
  S.punkt('markt-kiste'); S.waehle(/herausholen/); assert.ok(S.s.tasche['markt-klingel'] === 1 && !Object.keys(S.p.kiste).length);
  S.punkt('markt-kiste'); S.waehle(/Etwas verkaufen/); S.waehle(/Hotelbeute auf einmal/); assert.ok(S.p.heute > 0 && !S.s.tasche['markt-kugel'] && S.T.e.sats === 1000 + S.p.heute); S.s.tasche.handtuch = 0; S.punkt('markt-kiste'); assert.match(S.opt(/Etwas verkaufen/).grund, /nichts/);
  const M = spiel({ x: 49, y: 123, team: ['micha', 'hildegard'] }); M.T.welt.stelle({ gib: { 'markt-klingel': 1 } }); assert.match(M.punkt('markt-kiste').text, /Micha steht vor seiner eigenen Kiste/);
  assert.equal(preis(M.k(), 'markt-klingel', true), preis(M.k(), 'markt-klingel')); M.waehle(/Etwas verkaufen/); M.waehle(/klingel/); M.waehle(/^Handeln/); M.waehle(/Abgemacht/); assert.ok(M.p.heute > 0);
  for (const e of ankauf(true)) for (const o of e.wahl) assert.ok(o.text);
});

const material = S => { S.geh(8, 16, 'la-sal'); S.punkt('markt-folie'); S.waehle(/Taler/); S.geh(19, 8, 'kids'); S.punkt('markt-rohling'); S.waehle(/Für ein Kind/); S.geh(9, 20, 'spa'); S.punkt('markt-lack'); S.waehle(/Kaufen/); };
const Z = ORTE['wing-3000.zimmer-3102'], heim = S => S.geh(Z.rect[0] + 1, Z.rect[1] + 1, Z.map);
test('Goldbändchen in Serie: Material von drei Orten, am Zimmertisch gefertigt; Kunst, Pegel, Helfer und Stempel machen die Güte', () => {
  const S = spiel(); heim(S); assert.match(S.punkt('markt-werkbank').text, /La Sal.*Mini-Club.*Spa/, 'sagt, was fehlt und wo'); assert.ok(S.opt(/fertigen/).aus);
  material(S); assert.equal(S.punkt('markt-lack').wahl.length, 0, 'eine Flasche am Tag'); heim(S); S.punkt('markt-werkbank'); S.waehle(/fertigen/); S.akt(); S.T.vor(1);
  assert.ok(S.s.tasche['markt-goldband'] === 3 && !S.s.tasche['markt-folie'] && !S.s.tasche['markt-lack'] && S.p.gold.q > 40);
  const k = S.k(), q = guete(k); S.s.leib[q.wer].werte.pegel = 80; const blau = guete(S.k()); assert.ok(blau.q < q.q, 'Pegel oder ein schlechterer Bastler'); S.s.leib[q.wer].werte.pegel = 0;
  assert.ok(guete({ ...S.k(), team: [q.wer] }).q < q.q, 'Helfer'); S.T.welt.stelle({ gib: { 'markt-stempel': 1 } }); assert.ok(guete(S.k()).q > q.q, 'Stempel');
});

test('Schlechtes Gold: im Wasser löst sich die Farbe, der Pool wird golden und man trägt wieder das alte Bändchen; gutes hält', () => {
  for (const [q, hält] of [[40, false], [90, true]]) {
    const S = spiel({ zeit: '13:00' }); S.T.welt.stelle({ gib: { 'markt-goldband': 1 } }); S.p.gold.q = q; S.T.welt.benutze('markt-goldband'); assert.equal(S.s.band, 'gold');
    S.T.welt.tun({ wirkung: { zustand: { nass: 30 } } }); S.vor(3); assert.equal(S.s.band, hält ? 'gold' : 'blau'); assert.equal(S.T.welt.lage.ereignisse.includes('markt-goldpool'), !hält);
    if (!hält) assert.match(S.punkt('markt-goldwasser').text, /golden/); else assert.equal(S.punkt('markt-goldwasser'), null);
  }
});

test('Je mehr im Umlauf, desto strenger: Verkauf an Engländer, Preis fällt, Kontrolle, schwimmende Käufer', () => {
  const S = spiel({ zeit: '11:00', x: 60, y: 100 }); S.T.welt.stelle({ gib: { 'markt-goldband': 9 } }); S.p.gold.q = 50; const s0 = strenge(S.k()), p0 = preis(S.k(), 'markt-goldband'), W = REG.wachen.get('markt-bandkontrolle');
  S.sprich('gaeste-englaender#0'); S.waehle(/Goldbändchen, fast echt \(200/); assert.equal(S.T.e.sats, 1200); S.sprich('gaeste-englaender#1'); S.waehle(/fast echt/); assert.ok(strenge(S.k()) > s0 && preis(S.k(), 'markt-goldband') < p0 && S.p.gold.mies === 2);
  S.p.gold.q = 42; S.T.welt.benutze('markt-goldband'); assert.ok(W.wenn(S.k()), 'bei Umlauf 2 fällt Güte 42 auf'); S.T.welt.tun({ rede: { id: 'x', name: 'x', rede: W.folge.rede } }); S.waehle(/Abgeben/); assert.equal(S.s.band, 'blau');
  S.bis('12:30'); S.vor(2); assert.ok(S.T.welt.lage.ereignisse.includes('markt-goldpool') && S.p.gold.mies === 0 && S.p.gold.um < 1, S.gesagt);
});
