// Ibiza-Welt, Paket „hafen“: die Fischer. Einlaufen um halb sieben, Verkauf bis zehn, jeden Tag ein anderer Fang (hafen-fang, das Ding für die Lokale), Netze flicken,
// erzählen, im Boot schlafen und im Morgengrauen mit hinaus; über Nacht wird der Fang zu Fisch von gestern, den nur Katzen und Möwen wollen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, WT, hat } from '../../js/ibiza/index.js';
import { fangHeute, FAENGE } from '../../js/ibiza/hafen/fischer.js';
import { hafen, zu, laufe, fertig, steht, sprich, punkt, waehle, kann, stelleZeit, morgen, hatte, texte, gesagt, H } from './hafen-hilfe.mjs';

const MATEU = H('mateu'), FANG = H('fang'), ALT = H('fisch-gestern');

test('Tagesablauf: um halb sechs auf See, halb sieben einlaufen und sortieren, sieben bis zehn Verkauf, dann Netze, Erzählen, Siesta; sonntags bleibt das Boot drin', () => {
  const T = hafen({ zeit: '05:45', tag: 'mo' }), tut = zeit => { stelleZeit(T, zeit); return steht(T, MATEU)?.tut ?? null; };
  assert.equal(tut('05:45'), null); assert.equal(tut('06:35'), 'sortiert den Fang'); assert.equal(steht(T, H('biel')).tut, 'sortiert den Fang'); assert.equal(tut('07:30'), 'verkauft den Fang'); assert.ok(T.L().ereignisse.includes(H('fischmarkt')));
  assert.equal(tut('10:30'), 'flickt Netze'); assert.equal(tut('13:30'), 'erzählt'); assert.equal(tut('15:30'), null); assert.equal(tut('17:30'), 'macht das Boot klar');
  assert.equal(steht(T, H('kaikatze')).ort, 'stadt.fischerkai', 'die Katzen warten auf die Boote');
  stelleZeit(T, '07:30', 'so'); assert.equal(steht(T, MATEU).tut, 'hat Sonntag'); assert.equal(steht(T, H('biel')), null); assert.ok(!T.L().ereignisse.includes(H('fischmarkt'))); assert.match(sprich(T, MATEU).text, /Sonntags fischt der liebe Gott/); assert.ok(!texte(T).some(t => /kaufen/.test(t)));
});

test('Fang des Tages: je Wochentag ein anderer, mit Preis; am Kreuzfahrttag teurer; Hildegard feilscht; nach zehn ist Schluss', () => {
  assert.equal(new Set(Object.values(FAENGE).filter(Boolean).map(f => f[0])).size, 6);
  for (const tag of ['mo', 'di', 'do', 'fr']) { const T = hafen({ zeit: '07:30', tag, team: ['christian'] }), s0 = T.e.sats; assert.equal(fangHeute(T.k()), FAENGE[tag][0]); assert.match(sprich(T, MATEU).text, new RegExp(FAENGE[tag][0])); waehle(T, /kaufen/); zu(T); assert.equal(T.e.sats, s0 - FAENGE[tag][1]); assert.equal(hat(T.S(), FANG), 1); assert.ok(hatte(T, 'fang')); }
  const K = hafen({ zeit: '09:30', tag: 'sa', team: ['christian'] }), k0 = K.e.sats; assert.ok(K.L().ereignisse.includes(H('kreuzfahrt'))); sprich(K, H('biel')); waehle(K, /Langusten kaufen \(Kreuzfahrtpreis\)/); assert.equal(K.e.sats, k0 - 1650);
  const Hi = hafen({ zeit: '07:30', tag: 'do', rng: () => 0.01 }), h0 = Hi.e.sats; sprich(Hi, MATEU); waehle(Hi, /Hildegard feilscht/); zu(Hi); assert.equal(Hi.e.sats, h0 - 275, 'die Hälfte'); assert.equal(hat(Hi.S(), FANG), 1); assert.equal(hat(Hi.S(), ALT), 1, 'zwei Sardinen für die Katzen');
  sprich(Hi, MATEU); assert.ok(!texte(Hi).some(t => /feilscht/.test(t)), 'einmal am Tag'); zu(Hi);
  stelleZeit(Hi, '10:30'); sprich(Hi, MATEU); assert.ok(!texte(Hi).some(t => /kaufen/.test(t)), 'um zehn ist die Kiste leer');
  assert.ok(REG.dinge.get(FANG).tags.includes('fang'), 'Merkmal für die Lokale');
});

test('Über Nacht wird der Fang zu Fisch von gestern; Katzen kommen her, Hildegard füttert sie und die Möwen', () => {
  const T = hafen({ zeit: '07:30', tag: 'mo' }); sprich(T, MATEU); waehle(T, /kaufen/); zu(T); assert.equal(hat(T.S(), FANG), 1);
  stelleZeit(T, '22:00'); assert.equal(hat(T.S(), FANG), 1, 'am selben Tag noch frisch'); T.vor(8 * 60); T.vor(2); assert.equal(T.L().wt, WT.indexOf('di'), 'ein Tag weiter'); assert.equal(hat(T.S(), FANG), 0); assert.equal(hat(T.S(), ALT), 1);
  stelleZeit(T, '06:00'); sprich(T, H('kaikatze')); waehle(T, /Hildegard füttert die Katzen/); zu(T); assert.equal(hat(T.S(), ALT), 0); assert.ok(hatte(T, 'katzen')); assert.ok(T.S().merk[H('kaikatze')].gefuettert);
  T.welt.tun({ wirkung: { gib: { [ALT]: 1 } } }); zu(T); stelleZeit(T, '10:30'); sprich(T, H('moewe')); waehle(T, /Hildegard füttert die Möwen/); zu(T); assert.ok(hatte(T, 'moewen')); assert.ok(T.S().akte.some(a => /Möwen/.test(a.was)), 'Füttern ist verboten');
});

test('Netze flicken (vormittags, einmal am Tag), Seemannsgarn, dann im Boot schlafen und im Morgengrauen mit hinaus: zwei Fische und ein Eintrag', () => {
  const T = hafen({ zeit: '10:30', tag: 'mo' }); sprich(T, MATEU); waehle(T, /Erzähl was/); zu(T); sprich(T, MATEU); waehle(T, /Beim Flicken helfen/); assert.equal(T.welt.akt?.id, H('netze')); fertig(T);
  assert.equal(T.S().merk[MATEU].hilfe, 1); assert.ok(hatte(T, 'netze')); assert.ok((T.S().ruf.hafen || 0) >= 3);
  stelleZeit(T, '11:45'); sprich(T, MATEU); assert.ok(texte(T).some(t => /Flicken helfen.*\[aus\]/.test(t)), 'heute ist geflickt'); waehle(T, /Erzähl was/); zu(T); sprich(T, MATEU); waehle(T, /Erzähl was/); zu(T); assert.ok(hatte(T, 'garn'), 'dreimal zugehört');
  stelleZeit(T, '17:30'); sprich(T, MATEU); assert.ok(texte(T).some(t => /Im Boot schlafen.*\[aus\]/.test(t)), 'einmal helfen reicht nicht'); zu(T);
  const durch = () => [T.S().alben['ausflug-album']?.['ausflug-s-durch'], T.S().zust['ausflug-gestrandet'], T.S().flags['ausflug-morgen'], T.S().buch.find(e => /Um fünf noch in der Stadt/.test(e.text)), T.e.gesagt.find(t => /Halb sechs am Hafen/.test(t))].filter(x => x != null);
  morgen(T, '10:30'); laufe(T, 6); assert.deepEqual(durch(), [], 'die Uhr sprang über den Tageswechsel (Seite war zu): Das ist nicht durchgemacht (Paket ausflug)');
  sprich(T, MATEU); waehle(T, /Beim Flicken helfen/); fertig(T); assert.equal(T.S().merk[MATEU].hilfe, 2);
  stelleZeit(T, '17:30'); const tag = T.L().tag; sprich(T, MATEU); waehle(T, /Im Boot schlafen/); zu(T); laufe(T, 2);
  assert.equal(T.L().tag, tag + 1, 'geschlafen'); assert.ok(T.L().min < 345, `halb sechs: ${T.L().zeit}`); assert.ok(T.S().flags[H('an-bord')]); assert.equal(T.e.versetzt.length, 0, 'man wacht am Kai auf, nicht im Hotel');
  laufe(T, 6); assert.deepEqual(durch(), [], 'wer im Boot geschlafen hat, hat nicht durchgemacht und ist nicht gestrandet (Paket ausflug)');
  assert.ok(REG.pakete.get('hafen').gehoert(T.k()).some(z => /Leinen los/.test(z.text)), 'steht unter „Man hört“');
  punkt(T, H('fischerboot')); waehle(T, /Leinen los/); assert.equal(T.welt.akt?.id, H('ausfahrt')); fertig(T);
  assert.equal(hat(T.S(), FANG), 2); assert.ok(hatte(T, 'ausfahrt')); assert.ok(!T.S().flags[H('an-bord')]); assert.match(gesagt(T), /Viktor hing die ganze Fahrt über der Bordwand/); assert.ok(T.L().min >= 380 && T.L().min < 420, `zurück gegen halb sieben: ${T.L().zeit}`);
  const t0 = T.L().tag; morgen(T, '08:00'); assert.equal(T.L().tag, t0 + 1); assert.equal(hat(T.S(), ALT), 2, 'auch dieser Fang hält nur einen Tag');
});

test('Der Fang vom Fischerkai ist der Fisch, den Pep im Sa Barca Vella kocht (Merkmal hafen-fang des Pakets lokale); Fisch von gestern nimmt er nicht', () => {
  const T = hafen({ zeit: '07:30', tag: 'do', team: ['christian'] });
  // Was der Fischer, das Ding und „Man hört“ versprechen, ist das, was geht: Nur Pep brät den Fang (300 Sats fürs Feuer), kein Lokal zahlt dafür
  for (const t of [sprich(T, MATEU).text, REG.dinge.get(FANG).text, REG.pakete.get('hafen').gehoert(T.k()).find(z => /Fang des Tages/.test(z.text)).text]) { assert.match(t, /Pep in der Sa Barca Vella brät ihn/, t); assert.doesNotMatch(t, /Die Lokale|zahlen dafür/, t); }
  waehle(T, /Dorade kaufen/); zu(T); assert.equal(hat(T.S(), FANG), 1);
  stelleZeit(T, '13:00'); sprich(T, 'lokale-wirt-14'); assert.ok(kann(T, /Ich habe Fisch dabei/), `Pep nimmt den Fang: ${texte(T)}`); assert.match(waehle(T, /Ich habe Fisch dabei/).text, /Fang des Tages\. Von heute\. Gut\./); laufe(T, 5); zu(T);
  assert.equal(hat(T.S(), FANG), 0, 'der Fisch liegt auf dem Teller');
  const G = hafen({ zeit: '13:00', tag: 'fr', team: ['christian'] }); G.welt.stelle({ gib: { [ALT]: 1 } }); sprich(G, 'lokale-wirt-14'); assert.ok(!kann(G, /Ich habe Fisch dabei/), 'Fisch von gestern nimmt kein Lokal');
});
