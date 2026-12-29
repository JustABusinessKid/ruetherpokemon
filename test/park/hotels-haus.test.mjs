// Park-Welt, Paket „hotels“: Hafenhotel, Bar mit Séparées, Suite und Polarforschungsstation durch die echte Laufzeit
import test from 'node:test';
import assert from 'node:assert/strict';
import { ORTE } from './hilfe.mjs';
import { K, S, PH, frisch, steh, waehle, wahl, punkt, buch, hat, zustand, fertig, bis } from './hotels-hilfe.mjs';
import { setSimulation } from '../../js/park/simwelt.js';
import { BEWOHNT, ZIMMER, belegt, daheim } from '../../js/park/hotels/leute.js';
import { SUITE } from '../../js/park/hotels/gemein.js';
import { GASTGEBER } from '../../js/park/hotels/bar.js';
import * as F from '../../js/ibiza/figuren.js';
import { heute, summe } from '../../js/park/kueche/zettel.js';

const HAUS = 'park-hafenhotel', POLAR = 'park-polarhotel', wert = (T, g) => S(T).werte[g];
const wo = (T, id) => { const f = F.figur(T.welt.figuren, id); return f && F.stand(T.welt.figuren, f, T.welt.lage); };
const zettel = T => heute(T.welt.kontext()).posten.map(p => [p.n, p.e, p.z]);
const sprich = (T, id) => { T.welt.zu(); return T.welt.sprich(id); };
const lauf = (T, sek) => { for (let i = 0; i < sek * 20; i++) T.welt.takt(50); }; // echte Sekunden, in Bildern: So geht die Gruppe ihren Weg
const ohne = (bauer, fn) => { setSimulation(bauer); try { fn(); } finally { setSimulation(); } };

test('Gäste mit Zimmer: nachts im eigenen Bett, vor sieben in der Lobby, tags unterwegs, zur Show auf der Terrasse, um elf wieder oben', () => {
  const T = frisch('05:40', [`${HAUS}.lobby`, 'treff', 0]), id = Object.values(BEWOHNT)[0].id, zimmer = Object.keys(BEWOHNT)[0];
  assert.ok(Object.keys(BEWOHNT).length === 31 && Object.values(BEWOHNT).every(b => b.id));
  const um = z => { T.welt.stelle({ zeit: z }); T.vor(1); return wo(T, id); };
  let p = um('05:45'); assert.ok(p.karte === ORTE[zimmer].map && p.haltung === 'liegt', `${p.karte} ${p.haltung}`); p = um('07:30'); assert.equal(p.karte, HAUS); assert.ok(!um('12:00'), 'mittags im Park');
  p = um('19:35'); assert.equal(p.karte, HAUS); assert.ok(p.y > 142, 'auf der Terrasse'); T.welt.stelle({ zeit: '19:35', wetter: 'regen' }); T.vor(1); assert.equal(wo(T, id).karte, ORTE[zimmer].map, 'bei Regen an der Galerie'); p = um('23:20'); assert.ok(p.karte === ORTE[zimmer].map && p.haltung === 'liegt');
});
test('Bewohnte Zimmer: so viele wie die Leitung belegt, ohne Simulation gut gebucht; hinein kommt man nur in leere', () => {
  let stoerung = false; const T = frisch('12:00', [`${HAUS}.lobby`, 'treff', 0]), zahl = () => ZIMMER.filter(o => o.startsWith(HAUS) && belegt(T.welt.kontext(), o)).length;
  const h = n => () => ({ z: S(T).pakete.sim, tick() {}, lies: m => (m === 'leitung' ? { hotels: { hafenhotel: { zimmer: 150, belegt: n }, polarhotel: { zimmer: 80, belegt: 40 } } } : m === 'sicherheit' && stoerung ? { ablaeufe: [{ id: 1, art: 'vermisst', name: 'Vermisstes Kind', schwere: 1, ort: { x: 200, y: 200, name: 'Kai', sektor: 'hafen' }, schritt: 'suche', schrittNr: 1, schritte: 3, text: '', wer: [], restMin: 9, entscheidung: null }] } : null), befehl() {}, pruefe: () => [], speichern() {} });
  const echt = zahl(); assert.ok(echt >= 30 && echt < 150, `mit Simulation: ${echt}`);
  ohne(null, () => { assert.ok(zahl() >= 118 && zahl() <= 126, `ohne: ${zahl()}`); assert.ok(sprich(T, 'hotels-petersen').text.includes('gut gebucht')); });
  for (const n of [60, 90, 150]) ohne(h(n), () => { assert.ok(Math.abs(zahl() - n) <= 3, `Leitung meldet ${n}: ${zahl()}`); assert.ok(sprich(T, 'hotels-petersen').text.includes(`${n} von 150`)); });
  stoerung = true; ohne(h(90), () => { assert.match(sprich(T, 'hotels-petersen').text, /Vermisstes Kind/); assert.ok(Math.abs(zahl() - 90) <= 3); }); T.welt.zu();
  const zu = ZIMMER.find(o => !BEWOHNT[o] && belegt(T.welt.kontext(), o)), auf = ZIMMER.find(o => !belegt(T.welt.kontext(), o));
  assert.equal(K.zugang(zu, T.welt.kontext()).ok, false); assert.match(K.zugang(zu, T.welt.kontext()).grund, /nicht stören/); assert.ok(K.istDicht(zu) && (!auf || K.zugang(auf, T.welt.kontext()).ok)); assert.ok(K.zugang(SUITE, T.welt.kontext()).ok, 'die eigene Suite immer');
});
test('Klopfen: Wer da ist, will ein Kissen; nachts will er seine Ruhe', async () => {
  const T = frisch('18:40', [`${HAUS}.lobby`, 'treff', 0]), Wege = await import('../../js/ibiza/wege.js');
  const kranker = Object.keys(BEWOHNT).find(o => o.startsWith(HAUS) && BEWOHNT[o].tag.some(e => e.tut === 'ist erkältet')), nr = kranker.split('-').at(-1);
  const klopf = re => { const k = T.welt.kontext(), z = K.zugang(kranker, k), l = Wege.auswege(kranker, z, k), o = l.find(x => re.test(x.text)); assert.ok(o, l.map(x => x.text).join(' | ')); if (o.kostet) K.wirke({ nimm: o.kostet }, k); K.wirke(o.wirkung, k); return o; };
  T.welt.stelle({ zeit: '12:00' }); assert.equal(daheim(T.welt.kontext(), kranker), null); assert.match(klopf(/Klopfen/).sagt, /Keiner da/);
  T.welt.stelle({ zeit: '09:00' }); assert.match(klopf(/Klopfen/).sagt, /Kissen/); assert.equal(PH(T).wunsch.ort, kranker);
  steh(T, [`${HAUS}-og1.waeschekammer`, 'personal', 0]); punkt(T, 'hotels-kissenregal-1'); assert.ok(T.welt.blatt.text.includes(nr)); waehle(T, /nehmen/); assert.ok(hat(T, 'hotels-kissen'));
  const vor = T.e.sats; klopf(/abgeben/); assert.ok(T.e.sats === vor + 250 && !hat(T, 'hotels-kissen') && S(T).ruf.hotel === 5 && PH(T).kissen.orte.includes(kranker));
  assert.match(sprich(T, BEWOHNT[kranker].id).text, /Kissen|Zimmerservice/); T.welt.stelle({ zeit: '23:30' }); klopf(/Klopfen/); assert.ok(S(T).ruf.hotel === 2 && S(T).zaehler['hotels-geweckt'] === 1);
});
test('Personal: jeder steht zu seiner Zeit an seinem Platz, der Page schlägt um Viertel vor elf den Gong', () => {
  const T = frisch('10:00', [`${HAUS}.rezeption`, 'schlange', 0]); T.vor(1);
  for (const [id, karte] of [['petersen', HAUS], ['nielsen', HAUS], ['concierge', HAUS], ['page', HAUS], ['maid-3', `${HAUS}-og3`], ['janosch', `${HAUS}-og5`], ['nordin', POLAR], ['jonte', POLAR], ['gastgeber', POLAR], ['butler', 'park-u-herz-der-pyramide']]) assert.equal(wo(T, `hotels-${id}`)?.karte, karte, id);
  assert.ok(!wo(T, 'hotels-nachtportier') && !wo(T, 'hotels-ragna') && !wo(T, 'hotels-barkeeper'));
  sprich(T, 'hotels-concierge'); waehle(T, /Schirm leihen/); assert.ok(hat(T, 'hotels-schirm')); T.vor(1); T.welt.stelle({ zeit: '22:44' }); for (let i = 0; i < 4; i++) T.vor(1); assert.ok(T.e.gesagt.some(x => x.includes('Der Gong')) && T.e.toene.includes('bells'));
  assert.ok(wo(T, 'hotels-nachtportier') && !wo(T, 'hotels-petersen')); for (const id of K.REG.figuren.keys()) if (id.startsWith('hotels-')) { assert.ok(sprich(T, id)?.text, id); T.welt.zu(); }
});
test('Ein Zettel: Bar je Kopf, Minibar je Stück, Etagenservice je Kopf stehen auf dem Eigentümerzettel; Frau Petersen liest ihn vor und kassiert nichts', () => {
  const T = frisch('18:00', [`${HAUS}.hotelbar`, 'sitz', 0], { sats: 500000 }); T.vor(1); punkt(T, 'kueche-hotelbar-k0'); assert.equal(T.welt.blatt.art, 'karte'); T.welt.zu(); punkt(T, 'hotels-terrasse-karte'); assert.equal(T.welt.blatt.id, 'kueche-hotelbar', 'draußen dieselbe Karte'); const vor = T.e.sats;
  const k = T.welt.kontext(), n = k.team.length; assert.ok(K.serviere('kueche-hotelbar', 'kueche-hb-negroni', k).ok); assert.ok(K.serviere('hotels-minibar', 'hotels-mb-nuesse', k).ok); assert.ok(K.serviere('hotels-minibar', 'hotels-mb-nuesse', k).ok);
  assert.equal(K.serviere('hotels-minibar', 'hotels-mb-nuesse', k).ok, false, 'leer'); assert.ok(K.serviere('hotels-etage', 'hotels-es-suppe', k).ok); assert.equal(T.e.sats, vor, 'nichts einzeln abgebucht');
  assert.deepEqual(zettel(T), [['Lotsenfeuer', 13, n], ['Nüsse', 9, 2], ['Hafensuppe', 14, n]]); assert.equal(summe(k), 18 + 27 * n);
  steh(T, [`${HAUS}.rezeption`, 'schlange', 0]); sprich(T, 'hotels-petersen'); assert.match(T.welt.blatt.text, new RegExp(`Zettel steht bei ${18 + 27 * n} Euro`)); assert.ok(!wahl(T).some(t => /bezahlen/.test(t))); waehle(T, /auf unserem Zettel/); assert.match(T.welt.blatt.text, /Lotsenfeuer \(Hotelbar im Hafenhotel\)/); assert.equal(T.e.sats, vor);
});
test('Bar: vor vier zu, um elf kommt der Barkeeper herüber; mit gutem Ruf bleibt die Liste liegen', () => {
  const karte = z => { const T = frisch(z, [`${HAUS}.hotelbar`, 'sitz', 0]); return K.karte('kueche-hotelbar', T.welt.kontext()).ok; };
  assert.deepEqual(['12:00', '16:30', '22:50', '23:10', '01:00'].map(karte), [false, true, true, false, false]);
  for (const [ruf, re] of [[0, /Sperrstunde/], [20, /Liste/]]) { const T = frisch('22:57', [`${HAUS}.hotelbar`, 'sitz', 4]); S(T).ruf.hotel = ruf; for (let i = 0; i < 6 && T.welt.blatt?.name !== 'Corvin, Barkeeper'; i++) T.vor(1); assert.equal(T.welt.blatt?.name, 'Corvin, Barkeeper'); assert.match(T.welt.blatt.text, re); if (ruf) { waehle(T, /Liste nehmen/); assert.deepEqual(zettel(T), [['Vertrauensliste', 20, 1]]); } else { waehle(T, /Gute Nacht/); assert.ok(S(T).ruf.hotel === 2); } }
});
test('Séparées: Butler an der Kordel, nur auf Einladung; Kapitän, Hochzeitstag und die Architektin mit dem nächsten Zettel', () => {
  const T = frisch('18:10', [`${HAUS}.hotelbar`, 'sitz', 0]), zu = n => K.zugang(`${HAUS}.separee-${n}`, T.welt.kontext()); T.vor(1);
  for (const n of [1, 2, 3]) { assert.equal(zu(n).ok, false); assert.equal(zu(n).wer, `hotels-kordel-${n}`); assert.equal(wo(T, `hotels-kordel-${n}`).karte, HAUS); }
  sprich(T, 'hotels-harms'); waehle(T, /Lotsenfeuer für den Kapitän/); assert.deepEqual(zettel(T), [['Lotsenfeuer', 13, 1]]); assert.ok(zu(1).ok && !zu(2).ok); sprich(T, 'hotels-brandt-1'); waehle(T, /Foto/); assert.ok(zu(2).ok);
  sprich(T, 'hotels-adebar'); assert.match(T.welt.blatt.text, /Schlüsselbrett/); assert.ok(!zu(3).ok); PH(T).da.kanalgrotte = 1; sprich(T, 'hotels-adebar'); waehle(T, /Wir kommen/); assert.ok(zu(3).ok);
  T.welt.stelle({ zeit: '20:30' }); T.vor(1); sprich(T, 'hotels-adebar'); waehle(T, /Zeigen Sie her/); assert.ok(PH(T).sack.maschinenkammer != null && buch(T, /WARTUNG/)); sprich(T, 'hotels-adebar'); assert.match(T.welt.blatt.text, /Eine Serviette/);
  sprich(T, 'hotels-brandt-2'); waehle(T, /Christian/); assert.ok(S(T).zaehler['hotels-brandt'] === 1);
  for (let i = 0; i < 3; i++) { delete S(T).einmal['hotels-harms-abend']; sprich(T, 'hotels-harms'); T.welt.waehle(0); } assert.ok(hat(T, 'hotels-pfeife') === 1 && buch(T, /Lotsenpfeife/)); T.welt.zu(); sprich(T, 'hotels-harms'); assert.match(T.welt.blatt.text, /Eine Geschichte je Abend/);
  T.welt.stelle({ zeit: '23:10' }); assert.ok(!zu(1).ok, 'um elf ist auch dort Schluss');
});
test('Suite: drei Weckzeiten, jede mit eigenem Morgen; umziehen; Zettel am Anfang', () => {
  for (const [re, zeit, z] of [[/um 8/, '08:0', null], [/um 6/, '06:0', 'hotels-fruehwach'], [/bis 10/, '10:0', null]]) { const T = frisch('22:00', [SUITE.replace('zimmer-528', 'suite-schlafraum'), 'bett', 0]), tag = T.welt.lage.tag; T.welt.stelle({ werte: { erholung: 30 } }); punkt(T, 'hotels-suite-bett'); waehle(T, re); T.vor(1); assert.ok(T.welt.lage.tag === tag + 1 && T.welt.lage.zeit.startsWith(zeit) && buch(T, /Eigentümersuite/) && wert(T, 'erholung') > 60, `${zeit} ${T.welt.lage.zeit} ${wert(T, 'erholung')}`); if (z) assert.ok(zustand(T, z)); }
  const kurz = frisch('03:30', [SUITE.replace('zimmer-528', 'suite-schlafraum'), 'bett', 0]); kurz.welt.stelle({ werte: { erholung: 30 } }); punkt(kurz, 'hotels-suite-bett'); waehle(kurz, /um 6/); kurz.vor(1); assert.ok(buch(kurz, /Zu kurz/) && wert(kurz, 'erholung') < 60, `kurz: ${wert(kurz, 'erholung')}`);
  const T = frisch('10:00', [SUITE.replace('zimmer-528', 'suite-schlafraum'), 'bett', 0]); punkt(T, 'hotels-schrank'); waehle(T, /Direktorenjacke/); T.vor(1); assert.ok(zustand(T, 'hotels-direktion') && hat(T, 'hotels-jacke') === T.welt.kontext().team.length); T.welt.zu(); punkt(T, 'hotels-schrank'); waehle(T, /zurückhängen/); assert.equal(hat(T, 'hotels-jacke'), 0);
  T.welt.zu(); punkt(T, 'hotels-suite-zettel'); waehle(T, /Verstanden/); T.welt.zu(); assert.equal(punkt(T, 'hotels-suite-zettel'), null);
});
const kommtHer = (T, id) => { T.vor(1.6); /* acht Sekunden */ const p = wo(T, id); assert.equal(p.karte, T.welt.kontext().karte); assert.ok(Math.hypot(p.x - T.v.u.x, p.y - T.v.u.y) < 2.5, `${id} steht bei der Gruppe: ${p.x}/${p.y}`); };
test('Swantje: füllt die Minibar und lässt etwas da; ist jemand zu Hause, fragt sie; mit Schild kommt sie nicht', () => {
  const T = frisch('10:40', [`${HAUS}.lobby`, 'treff', 0]); PH(T).bar['hotels-mb-nuesse'] = 2; for (let i = 0; i < 14; i++) T.vor(1); assert.ok(PH(T).gemacht === T.welt.lage.tag && !PH(T).bar['hotels-mb-nuesse']); steh(T, [SUITE.replace('zimmer-528', 'suite-schlafraum'), 'bett', 0]); punkt(T, 'hotels-suite-bett'); waehle(T, /Wie nett/); assert.equal(S(T).zaehler['hotels-hupferl'], 1);
  const H = frisch('10:47', [SUITE.replace('zimmer-528', 'suite-wohnraum'), 'treff', 0]); PH(H).bar['hotels-mb-nuesse'] = 2; for (let i = 0; i < 8 && !H.welt.blatt; i++) H.vor(1); assert.equal(H.welt.blatt?.name, 'Swantje, Zimmermädchen'); kommtHer(H, 'hotels-maid-5'); waehle(H, /herein/); assert.equal(PH(H).gemacht, H.welt.lage.tag);
  const N = frisch('10:40', [SUITE.replace('zimmer-528', 'suite-diele'), 'geraet', 1]); punkt(N, 'hotels-suite-schild'); waehle(N, /nicht stören/); N.welt.zu(); for (let i = 0; i < 20; i++) N.vor(1); assert.ok(PH(N).gemacht !== N.welt.lage.tag && !N.welt.blatt);
});
test('Abendshow aus der Suite um halb acht, Klavier nach zehn holt Janosch', () => {
  const T = frisch('18:30', [SUITE.replace('zimmer-528', 'suite-wohnraum'), 'treff', 0]); punkt(T, 'hotels-suite-show'); waehle(T, /Warten bis zur Show/); bis(T, '19:28'); punkt(T, 'hotels-suite-show'); waehle(T, /ansehen/); fertig(T, 'hotels-abendshow'); assert.ok(buch(T, /Abendshow von oben/));
  T.welt.zu(); T.welt.stelle({ zeit: '22:20' }); punkt(T, 'hotels-suite-klavier'); fertig(T, 'hotels-klavier'); T.vor(1); assert.match(T.welt.blatt?.name || '', /Klopfen/); waehle(T, /Deckel zu/);
});
test('Polarstation: Parkas, Funk, Logbuch, Sternführung; ab elf steht Ragna vor dem Gang, der Rest der Halle geht sie nichts an', () => {
  const T = frisch('19:40', [`${POLAR}.ausruestung`, 'schlange', 0]); T.vor(1); sprich(T, 'hotels-jonte'); waehle(T, /leihen/); assert.equal(hat(T, 'hotels-parka'), T.welt.kontext().team.length);
  steh(T, [`${POLAR}.aufenthaltsraum`, 'sitz', 0]); punkt(T, 'hotels-funk'); T.welt.waehle(0); assert.equal(S(T).zaehler['hotels-funk'], 1); T.welt.zu(); punkt(T, 'hotels-funk'); assert.match(T.welt.blatt.text, /Heute hat keiner/); PH(T).abend.eishoehle = 2; T.welt.zu(); punkt(T, 'hotels-funk'); assert.match(T.welt.blatt.text, /AUS DEM EIS/);
  steh(T, [`${POLAR}.kartenraum`, 'sitz', 0]); punkt(T, 'hotels-logbuch'); waehle(T, /Christian schreibt/); assert.ok(buch(T, /Logbuch/)); steh(T, [`${POLAR}-og3.observatorium`, 'sitz', 0]); T.vor(1); sprich(T, 'hotels-sternfuehrer'); waehle(T, /mitmachen/); fertig(T, 'hotels-sterne'); T.vor(1); assert.ok(zustand(T, 'hotels-klar'));
  steh(T, [`${POLAR}.gang`, 'sitz', 3]); assert.ok(K.zugang('park-polarhalle', T.welt.kontext()).ok); T.welt.stelle({ zeit: '23:10' }); T.vor(1); const z = K.zugang('park-polarhalle', T.welt.kontext()); assert.ok(!z.ok && z.wer === 'hotels-ragna' && wo(T, 'hotels-ragna').karte === POLAR);
  assert.equal(T.welt.darfDurch('park-polarhalle'), false); assert.ok(wahl(T).some(t => /Kontrollgang/.test(t))); T.welt.zu(); steh(T, ['park', 440, 250]); assert.ok(!/Gang zur Halle/.test(K.zugang('park-polarhalle', T.welt.kontext()).grund || ''));
});
test('Nach elf ins Hafenhotel: Herr Voss schreibt es auf', () => { const T = frisch('23:20', ['park', 160, 139]); steh(T, [`${HAUS}.lobby`, 'treff', 0]); T.vor(1); T.vor(1); { const p = wo(T, 'hotels-nachtportier'); assert.ok(p.karte === HAUS && Math.hypot(p.x - 36.5, p.y - 62.5) < 6, 'er sitzt an der Tür'); } assert.equal(S(T).zaehler['hotels-spaet'], 1); assert.match(T.welt.blatt.text, /23 Uhr 2\d. Familie Rüther/); waehle(T, /Dienstlich/); assert.equal(S(T).ruf.hotel, 1); T.welt.zu(); steh(T, [`${HAUS}.lobby`, 'treff', 0]); T.vor(1); assert.equal(S(T).zaehler['hotels-spaet'], 1, 'einmal am Tag'); });
test('Kissen: je Zimmer eins am Tag, höchstens drei im Haus, und ein offener Wunsch bleibt offen', async () => {
  const T = frisch('09:00', [`${HAUS}.lobby`, 'treff', 0], { sats: 0 }), Wege = await import('../../js/ibiza/wege.js'), k = () => T.welt.kontext(), KISSEN = { gib: { 'hotels-kissen': 1 } };
  const tipp = (ort, re) => { const o = Wege.auswege(ort, K.zugang(ort, k()), k()).find(x => re.test(x.text)); if (!o) return null; if (o.kostet) K.wirke({ nimm: o.kostet }, k()); K.wirke(o.wirkung, k()); return o.sagt; };
  const da = Object.keys(BEWOHNT).filter(o => daheim(k(), o)); assert.ok(da.length >= 1); const [a] = da;
  for (let i = 0; i < 10; i++) { tipp(a, /Klopfen/); if (!hat(T, 'hotels-kissen')) K.wirke(KISSEN, k()); tipp(a, /abgeben/); }
  assert.equal(T.e.sats, 250, 'zehn Runden, ein Trinkgeld'); assert.equal(S(T).ruf.hotel, 5); assert.match(tipp(a, /Klopfen/), /Schon wieder/);
  PH(T).kissen = { tag: T.welt.lage.tag, orte: ['b', 'c', 'd'] }; assert.match(tipp(a, /Klopfen/), /alles da/); assert.equal(PH(T).wunsch, null);
  PH(T).kissen = { tag: T.welt.lage.tag - 1, orte: [a] }; assert.match(tipp(a, /Klopfen/), /noch ein Kissen/, 'am nächsten Tag wieder'); PH(T).wunsch.ort = Object.keys(BEWOHNT).find(o => o !== a); const w = PH(T).wunsch.ort; assert.match(tipp(a, /Klopfen/), /eilt es nicht/); assert.equal(PH(T).wunsch.ort, w, 'der erste wartet weiter');
});
test('Keine Schleife füllt Werte oder Ruf: Schirm, Klavierwunsch und Pfeife geben einmal am Tag', () => {
  const T = frisch('20:10', [`${HAUS}.hotelbar`, 'sitz', 0]), je = (n, fn) => { const l = []; for (let i = 0; i < n; i++) { T.welt.zu(); T.welt.stelle({ werte: { laune: 30, erholung: 30 } }); const r = S(T).ruf.hotel || 0; fn(); l.push([Math.round(wert(T, 'laune') - 30), Math.round(wert(T, 'erholung') - 30), (S(T).ruf.hotel || 0) - r]); } return l; };
  for (const re of [/Schnelles/, /Trauriges/]) { const l = je(3, () => { sprich(T, 'hotels-pianist'); waehle(T, re); }); assert.ok(l[0].some(Boolean) && l.slice(1).every(q => q.every(v => !v)), `${re}: ${JSON.stringify(l)}`); }
  K.wirke({ gib: { 'hotels-pfeife': 1 } }, T.welt.kontext()); const p = je(3, () => T.welt.benutze('hotels-pfeife')); assert.ok(p[0][0] > 0 && !p[1][0] && !p[2][0], JSON.stringify(p));
  T.welt.stelle({ zeit: '10:00' }); T.vor(1); const s = je(3, () => { sprich(T, 'hotels-concierge'); waehle(T, /Schirm leihen/); T.welt.zu(); sprich(T, 'hotels-concierge'); waehle(T, /Schirm zurück/); }); assert.deepEqual(s.map(q => q[2]), [2, 0, 0]);
});
test('Séparées: Türschild, Butler und Barkeeper sagen, wo der Gastgeber jetzt ist, und der Weg dorthin endet bei ihm', () => {
  const T = frisch('18:10', [`${HAUS}.hotelbar`, 'sitz', 0]), sep = n => `${HAUS}.separee-${n}`, WER = [0, 'hotels-harms', 'hotels-brandt-1', 'hotels-adebar'];
  for (const [zeit, soll] of [['12:00', ['kommt um halb sechs', 'ab sechs', 'kommt gegen sechs']], ['18:10', ['vorn am Tresen', 'im Wandelgang', 'vorn am Tresen']], ['19:50', ['schon drin', 'im Wandelgang', 'vorn am Tresen']], ['20:01', ['schon drin', 'schon drin', 'schon drin']], ['20:30', ['schon drin', 'schon drin', 'schon drin']], ['23:20', ['Sperrstunde', 'Sperrstunde', 'Sperrstunde']]]) {
    T.welt.zu(); T.welt.stelle({ zeit }); T.vor(1); T.welt.zu(); T.vor(1);
    for (const n of [1, 2, 3]) {
      T.welt.zu(); T.welt.stelle({ zeit }); T.vor(1); const z = K.zugang(sep(n), T.welt.kontext()), p = wo(T, WER[n]), re = new RegExp(soll[n - 1]); assert.ok(!z.ok); assert.match(z.grund, re, `${zeit}, Kordel ${n}`); assert.ok(!z.wer || wo(T, z.wer), `${zeit}: ${z.wer} steht wirklich da`);
      if (zeit > '17:30' && zeit < '23:00') { sprich(T, `hotels-kordel-${n}`); assert.match(T.welt.blatt.text, re); if (z.grund.includes('schon drin')) assert.ok(p.x < 8 && p.y > 129 && !wahl(T).some(t => /^Hin/.test(t)), `${zeit}: ${WER[n]} sitzt drin`); }
      if (zeit === '18:10' || (zeit === '19:50' && n > 1)) { steh(T, [HAUS, 8, 135]); T.welt.sprich(`hotels-kordel-${n}`); waehle(T, /^Hin zu/); assert.equal(T.welt.blatt?.art, 'reise');
        const at = GASTGEBER[n].wann.find(([bis]) => zeit < bis)[2].reise.at, F0 = T.welt.figuren; assert.ok(F0.N.G[at.karte].frei(Math.floor(at.x), Math.floor(at.y)), 'freies Feld'); assert.equal(at.karte, p.karte); assert.ok(Math.hypot(at.x - p.x, at.y - p.y) < 3, `${zeit}, ${n}: Ziel ${at.x}/${at.y}, er ist bei ${p.x}/${p.y}`);
        if (at.karte === HAUS) { lauf(T, 12); assert.ok(Math.hypot(T.v.u.x - at.x, T.v.u.y - at.y) < 0.6, `angekommen: ${T.v.u.x}/${T.v.u.y}`); } T.welt.reiseAus?.(); }
    }
    if (zeit === '20:30') { sprich(T, 'hotels-barkeeper'); waehle(T, /Kordeln/); assert.equal(T.welt.blatt.text.match(/schon drin/g).length, 3); assert.ok(!/hier vorn|Tresen sitzt/.test(T.welt.blatt.text)); }
  }
});
test('Sperrstunde: In Bar, Séparées und auf der Terrasse kommt Corvin, und jeder kommt wieder hinaus', () => {
  for (const [ort, at] of [['hotelbar', [10, 133]], ['separee-1', [5, 131]], ['separee-2', [5, 135]], ['separee-3', [5, 139]], ['terrasse', [10, 145]]]) {
    const T = frisch('22:57', [`${HAUS}.hotelbar`, 'sitz', 0]); for (const n of [1, 2, 3]) S(T).einmal[`hotels-einladung-${n}`] = T.welt.lage.tag; steh(T, [HAUS, ...at]); assert.ok(T.welt.kontext().orte.has(`${HAUS}.${ort}`), ort);
    for (let i = 0; i < 6 && T.welt.blatt?.name !== 'Corvin, Barkeeper'; i++) T.vor(1); assert.equal(T.welt.blatt?.name, 'Corvin, Barkeeper', ort); assert.match(T.welt.blatt.text, /Sperrstunde/); const p = wo(T, 'hotels-barkeeper'); assert.equal(p.karte, HAUS);
    waehle(T, /Gute Nacht/); lauf(T, 6); assert.ok(!T.welt.kontext().orte.has(`${HAUS}.${ort}`), `${ort}: auf dem Weg in die Suite`);
  }
});
test('Nachts in die Eishöhle: Hat Jonte Feierabend, hängen die Parkas zum Selbernehmen da; nachts arbeiten vier', () => {
  const T = frisch('22:30', [`${POLAR}.ausruestung`, 'schlange', 0]); T.vor(1); assert.ok(!wo(T, 'hotels-jonte')); punkt(T, 'hotels-parkas-haken'); waehle(T, /für alle nehmen/); assert.equal(hat(T, 'hotels-parka'), T.welt.kontext().team.length); T.welt.zu(); assert.equal(punkt(T, 'hotels-parkas-haken'), null);
  const tags = frisch('12:00', [`${POLAR}.ausruestung`, 'schlange', 0]); assert.equal(punkt(tags, 'hotels-parkas-haken'), null, 'tagsüber verleiht Jonte');
  T.welt.stelle({ zeit: '02:00' }); T.vor(1); assert.deepEqual([...K.REG.figuren.values()].filter(f => f.id.startsWith('hotels-') && f.tags?.includes('personal') && wo(T, f.id)).map(f => f.id).sort(), ['hotels-butler', 'hotels-nachtportier', 'hotels-nachtwaesche', 'hotels-ragna']);
});
test('Klavier nach elf: Janosch schläft, also kommt Herr Voss herauf', () => {
  const T = frisch('23:40', [SUITE.replace('zimmer-528', 'suite-wohnraum'), 'treff', 0]); T.vor(1); T.welt.zu(); punkt(T, 'hotels-suite-klavier'); fertig(T, 'hotels-klavier'); T.vor(1); assert.equal(T.welt.blatt?.name, 'Herr Voss, Nachtportier'); assert.match(T.welt.blatt.text, /noch lange schön/); kommtHer(T, 'hotels-nachtportier'); waehle(T, /Deckel zu/); assert.equal(S(T).ruf.hotel, 0);
});
