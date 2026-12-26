// Ibiza-Welt, Paket „altstadt“: der Weg hinauf. Pflichtorte, Stufen und Durst, der amtliche und der dumme Weg (jede Zeile der Tabelle), Sammlung „Dalt Vila“.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { TABELLE } from '../../js/ibiza/altstadt/weg.js';
import { TAGS } from '../../js/ibiza/einbruch/finger.js';
import { A, ST, KAT, stadt, punkt, sprich, waehle, kann, texte, zu, geh, zum, laufe, fertig, bis, morgen, gesagt, hatte, tat, steht } from './altstadt-hilfe.mjs';

const DURST = A('durst'), WEGE = A('wege'), DV = A('dalt-vila');
const orte = T => T.welt.kontext().orte, fahndung = T => T.S().werte.fahndung || 0;
// den amtlichen Weg in kleinen Schritten gehen (wie zu Fuß: jede Minute ein Stück höher)
const AMTLICH = [[241, 179], [241, 176], [242, 171], [246, 167], [260, 167], [272, 167], [250, 165], [230, 164], [205, 166], [190, 150], [180, 135], [170, 120], [190, 128], [206, 130], [224, 128], [230, 115], [235, 100]];
const steige = (T, weg = AMTLICH) => { for (const [x, y] of weg) { geh(T, 'stadt', x + 0.5, y + 0.5); T.vor(1); zu(T); } };

test('Wegweiser am Mercat Vell: der amtliche Weg steht danach im Plan, der dumme auf dem Zettel; Viktor fragt nach den Stufen', () => {
  const T = stadt({ zeit: '09:00' }); assert.match(punkt(T, A('wegweiser')).text, /Dalt Vila/); assert.ok(kann(T, /Viktor/));
  waehle(T, /amtlichen Weg/); for (const o of ['portal-taules', 'pati-armes', 'placa-vila', 'kathedralplatz', 'burg']) assert.ok(T.S().kennt.includes(ST(o)), o); assert.equal(T.S().flags['ziel-ort'], ST('portal-taules'));
  punkt(T, A('wegweiser')); assert.match(waehle(T, /dumme Weg/).text, /Kugelschreiber/);
  const O = stadt({ zeit: '09:00', team: ['christian', 'micha'], n: 2 }); punkt(O, A('wegweiser')); assert.ok(!kann(O, /Viktor/), 'ohne Viktor keine Viktor-Frage');
});

test('Je höher, desto müder: Viktor zählt die Stufen, Erholung sinkt, Durst steigt; der Brunnen hilft, eine Bestellung auch', () => {
  const T = stadt({ zeit: '09:00' }); T.welt.stelle({ werte: { erholung: 80, [DURST]: 0 } }); zu(T); geh(T, 'stadt', 241.5, 179.5); T.vor(1);
  const e0 = T.S().werte.erholung; steige(T);
  assert.ok(T.p().heute >= 300, `Stufen: ${T.p().heute}`); assert.ok(T.S().werte.erholung < e0 - 12, 'müder'); assert.ok(T.S().werte[DURST] > 35, `Durst ${T.S().werte[DURST]}`);
  assert.match(gesagt(T), /Viktor: „300\.“/); assert.match(gesagt(T), /Viktor: „\d+ Stufen\. Ohne Geländer/); assert.ok(T.S().buch.some(e => /Viktor hat \d+ Stufen gezählt/.test(JSON.stringify(e))), 'Tagebuch oben');
  T.welt.stelle({ werte: { [DURST]: 80 } }); T.vor(1); assert.ok(K.aktivVon(T.S()).includes(A('durstig')), 'durstig');
  punkt(T, A('brunnen')); waehle(T, /^Trinken/); assert.ok(T.S().werte[DURST] < 30); zu(T); punkt(T, A('brunnen')); waehle(T, /Flasche füllen/); assert.equal(K.hat(T.S(), A('wasser')), 1);
  T.welt.stelle({ werte: { [DURST]: 70 } }); T.S().heute.n.bestellt = (T.S().heute.n.bestellt || 0) + 1; T.vor(1); assert.ok(T.S().werte[DURST] < 45, 'wer bestellt, hat getrunken');
  zu(T); T.welt.benutze?.(A('wasser'));
  const O = stadt({ zeit: '09:00', team: ['christian'], n: 1 }); steige(O); assert.doesNotMatch(gesagt(O), /Viktor/); assert.ok(O.p().heute >= 300);
});

test('Bänke zum Verschnaufen an sieben Orten: Die Aktivität bringt Erholung zurück', () => {
  const T = stadt({ zeit: '11:00' }); T.welt.stelle({ werte: { erholung: 30, [DURST]: 0 } }); zu(T);
  for (const o of ['pati-armes', 'placa-vila', 'sa-carrossa', 'placa-sol', 'rathausplatz', 'kathedralplatz', 'es-revelli']) assert.ok(K.REG.punkte.get(A(`bank-${o}`)), o);
  zum(T, `${A('bank-pati-armes')}#0`); T.welt.punkt(`${A('bank-pati-armes')}#0`); const e = T.S().werte.erholung; fertig(T); assert.ok(T.S().werte.erholung > e + 8, `${e} -> ${T.S().werte.erholung}`); assert.match(gesagt(T), /Die Beine gehören wieder euch/);
});

test('Portal de ses Taules: Zugbrücke ziehen ist eine Tat, Hildegards Handtuch hängt am nächsten Tag noch am Römer, das Wappen ist Wissen', () => {
  const T = stadt({ zeit: '10:00', gib: { handtuch: 1 } }); const n = K.hat(T.S(), 'handtuch');
  punkt(T, A('zugbruecke')); waehle(T, /Kette ziehen/); assert.ok(tat(T, /Zugbrücke/)); zu(T); punkt(T, A('zugbruecke')); assert.ok(!kann(T, /Kette ziehen/), 'einmal am Tag');
  punkt(T, A('statue-0')); assert.ok(kann(T, /Hochklettern/)); waehle(T, /Hildegard: Der friert/); assert.equal(K.hat(T.S(), 'handtuch'), n - 1);
  morgen(T, '10:00'); assert.match(punkt(T, A('statue-0')).text, /Hotelhandtuch/); assert.doesNotMatch(punkt(T, A('statue-1')).text, /Hotelhandtuch/);
  punkt(T, A('statue-0')); waehle(T, /wieder mitnehmen/); assert.equal(K.hat(T.S(), 'handtuch'), n);
  punkt(T, A('wappen')); waehle(T, /entziffern/); assert.ok(T.S().flags[A('wissen-tor')]);
  const F = stadt({ zeit: '10:00', rng: () => 0.95 }); F.welt.stelle({ werte: { erholung: 60 } }); zu(F); punkt(F, A('statue-1')); waehle(F, /Hochklettern/); assert.ok(F.S().werte.erholung < 58 && tat(F, /gefallen/));
});

test('Lieferkarren: nur morgens, bringt ohne Stufen auf die Plaça de Vila, steht in der Akte; bezahlt mit Viktor ist es keine Tat', () => {
  const T = stadt({ zeit: '09:00' }); assert.ok(K.gilt(K.REG.punkte.get(A('karren')).wenn, T.welt.kontext())); punkt(T, A('karren')); waehle(T, /Hinten aufsitzen/); laufe(T, 1); zu(T);
  assert.ok(orte(T).has(ST('placa-vila')), [...orte(T)].join()); assert.ok(tat(T, /Lieferkarren/) && hatte(T, WEGE, A('w-karren'))); T.vor(1); assert.equal(T.p().heute, 0, 'keine Stufe gezählt');
  bis(T, '12:00'); assert.ok(!K.gilt(K.REG.punkte.get(A('karren')).wenn, T.welt.kontext()), 'mittags ist der Karren fort');
  const V = stadt({ zeit: '08:00' }); punkt(V, A('karren')); assert.ok(!kann(V, /bezahlt/)); waehle(V, /Viktor: Fragen/); zu(V); punkt(V, A('karren')); const s = V.e.sats; waehle(V, /bezahlt/); laufe(V, 1); zu(V); assert.equal(V.e.sats, s - 200); assert.ok(orte(V).has(ST('placa-vila')) && !tat(V, /Lieferkarren/));
});

test('Die Mauer hochklettern: gelingt aufs Baluard de Sant Joan, misslingt auf die Rampe', () => {
  const T = stadt({ zeit: '10:00' }); T.welt.stelle({ werte: { erholung: 70 } }); zu(T); punkt(T, A('mauer')); waehle(T, /Hochklettern/); laufe(T, 1); zu(T); T.vor(1);
  assert.ok(orte(T).has(ST('bastion-sant-joan')) && hatte(T, WEGE, A('w-mauer')) && tat(T, /hochgeklettert/)); assert.ok(hatte(T, DV, A('d-sant-joan')), 'Bollwerk gesammelt');
  const F = stadt({ zeit: '10:00', rng: () => 0.95 }); F.welt.stelle({ werte: { erholung: 70 } }); zu(F); punkt(F, A('mauer')); waehle(F, /Hochklettern/); laufe(F, 1); F.vor(1); assert.ok(F.v.u.y > 185 && F.S().werte.erholung < 60 && !hatte(F, WEGE, A('w-mauer')) && !hatte(F, DV, A('d-sant-joan')), 'unten geblieben: Am Fuß der Mauer zählt das Bollwerk nicht');
});

test('Privatgarten: Sitzt Doña Pepita am Fenster, fliegen Töpfe und die Fahndung steigt; in der Siesta sieht es keiner; wer fragen darf, geht legal', () => {
  const T = stadt({ zeit: '10:00' }); assert.equal(steht(T, A('pepita')).ort, ST('carrer-major')); const f = fahndung(T);
  punkt(T, A('gartentor')); waehle(T, /abkürzen/); laufe(T, 1); zu(T); assert.ok(orte(T).has(ST('kathedralplatz')) && fahndung(T) > f && T.S().merk[A('pepita')].garten === 1 && hatte(T, WEGE, A('w-garten'))); assert.match(gesagt(T), /LADRONES/);
  const S = stadt({ zeit: '15:00' }); assert.equal(steht(S, A('pepita')), null); const g = fahndung(S); punkt(S, A('gartentor')); waehle(S, /abkürzen/); laufe(S, 1); zu(S); assert.ok(orte(S).has(ST('kathedralplatz')) && fahndung(S) === g && tat(S, /Garten/), 'in der Akte, aber ungesehen');
  const L = stadt({ zeit: '10:00', rng: () => 0.05 }); sprich(L, A('pepita')); waehle(L, /durch Ihren Garten/); zu(L); const n = L.S().akte.length; assert.match(punkt(L, A('gartentor')).text, /steht offen/); waehle(L, /Durch den Garten/); laufe(L, 1); zu(L); assert.ok(orte(L).has(ST('kathedralplatz')) && L.S().akte.length === n);
});

test('Über die Dächer in die Glockenstube: ohne Turmkarte oben, und die Tür wirft einen nicht wieder hinaus, wenn die Zeit um ist', () => {
  const T = stadt({ zeit: '10:00' }); punkt(T, A('rinne')); waehle(T, /Über die Dächer/); laufe(T, 1); zu(T); T.karte = KAT; T.v = T.view(KAT, 33.5, 11.5, 3); T.welt.takt(16); T.vor(1);
  assert.ok(orte(T).has(`${KAT}.turm`) && hatte(T, WEGE, A('w-dach')) && hatte(T, DV, A('d-turm'))); assert.ok(K.zugang(`${KAT}.turm`, T.welt.kontext()).ok);
  T.welt.tun({ wirkung: { ende: A('im-turm') } }); zu(T); T.vor(2); assert.ok(K.zugang(`${KAT}.turm`, T.welt.kontext()).ok, 'wer drin ist, bleibt drin');
  geh(T, KAT, 13.5, 20.5); T.vor(2); assert.ok(!K.zugang(`${KAT}.turm`, T.welt.kontext()).ok, 'von unten wieder nur mit Karte');
  const M = stadt({ zeit: '10:00', team: ['micha', 'christian'], n: 2, rng: () => 0.9 }); punkt(M, A('rinne')); waehle(M, /Micha: Erst einen Haken/); zu(M); assert.ok(K.aktivVon(M.S()).includes(A('haken')));
});

test('Jede Zeile der Tabelle: amtlich und dumm beschrieben, der dumme Weg ist sammelbar; der Tunnel von Es Soto zählt dazu', () => {
  assert.equal(TABELLE.length, 7); for (const z of TABELLE) assert.ok(z.amtlich.length > 10 && z.daemlich.length > 10 && z.risiko && K.REG.sammlungen.get(WEGE).eintraege.some(e => e.id === A(`w-${z.id}`)), z.id);
  const T = stadt({ zeit: '10:00' }); punkt(T, A('pfad')); waehle(T, /Merken/); assert.ok(T.S().kennt.includes(ST('es-soto'))); punkt(T, A('tunnel')); waehle(T, /Durchtasten/); assert.ok(hatte(T, WEGE, A('w-soto')));
});

test('Sammlung „Dalt Vila“: Bollwerke, Vorwerk, Tore, Burg füllen sich beim Hingehen', () => {
  const T = stadt({ zeit: '10:00' });
  for (const [o, e] of [['bastion-santa-llucia', 'santa-llucia'], ['bastion-sant-joan', 'sant-joan'], ['bastion-sant-pere', 'sant-pere'], ['bastion-sant-jaume', 'sant-jaume'], ['bastion-sant-jordi', 'sant-jordi'], ['bastion-sant-bernat', 'sant-bernat'], ['bastion-santa-tecla', 'santa-tecla'], ['es-revelli', 'es-revelli'], ['portal-taules', 'tor-taules'], ['portal-nou', 'tor-nou'], ['burg', 'burg']]) {
    const s = K.ORTE[ST(o)].spots.treff[0]; geh(T, 'stadt', s[0], s[1]); T.vor(1); zu(T); assert.ok(hatte(T, DV, A(`d-${e}`)), o); }
  assert.equal(Object.keys(T.S().alben[DV]).length, 11); assert.equal(K.REG.sammlungen.get(DV).eintraege.length, 13);
});

test('Nähte: Jede Figur von altstadt und ausflug trägt ein Merkmal, das das Paket einbruch kennt (Taschendiebstahl im Gespräch); der Stein des Dichters beschreibt, was dort gezeichnet ist', () => {
  assert.deepEqual([...K.REG.figuren.values()].filter(f => /^(altstadt|ausflug)-/.test(f.id) && !f.tags?.some(t => TAGS.includes(t))).map(f => f.id), []);
  assert.match(K.REG.punkte.get(A('poet')).rede[0].sagt, /Steinplatte liegt eine Figur aus Stein/, 'bei 158/115.5 liegt eine Grabfigur auf einer Platte');
});
