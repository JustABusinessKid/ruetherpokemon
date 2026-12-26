// Ibiza-Welt, Paket „lokale“: El Bastió Daurat (stadt.lokal-07) und sein Innenraum stadt-lokal. Reservierung und Kleiderregel an der Tür, das Menü
// drinnen, der Koch als Wache der Küche, das Küchenfenster als Weg hinaus, der Weinkeller. Am Ende der ganze Weg des Pakets durch die Laufzeit.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, ORTE, zugang, aktivVon, leibVon, hat, stellen } from '../../js/ibiza/index.js';
import { stand } from '../../js/ibiza/figuren.js';
import { KARTEN, kleide } from './hilfe.mjs';
import { spiel, ORT } from './lokale-hilfe.mjs';

const RAUM = 'stadt-lokal', GAST = `${RAUM}.gastraum`, KUECHE = `${RAUM}.kueche`, KELLER = `${RAUM}.keller`;
const tuer = S => { S.zu(); const ok = S.T.welt.darfDurch(RAUM), t = S.blatt?.text || ''; S.zu(); return [ok, t]; };
const innen = S => S.punkt('lokale-07-innen-tisch#4');
const warteAufBlatt = (S, ms = 8000) => { for (let t = 0; t < ms && !S.blatt; t += 250) S.laufe(250); return S.blatt; };
// drinnen am Tisch vier, in langer Hose, mit Reservierung
function drin(o = {}) { const S = spiel({ ort: ORT('07'), platz: 'treff', zeit: '15:30', ...o }); kleide(S.T, 'zimmer-hose'); S.sprich('lokale-wirt-07'); S.waehle(/reservieren/); S.um(o.um || '21:00'); assert.equal(tuer(S)[0], true); S.geh(GAST, 'tisch', 4); return S; }

test('Der Innenraum ist gebaut: Gastraum mit neun Tischen, Küche, Toilette, Weinkeller; der Ausgang führt zurück an die Tür auf der Stadtkarte', () => {
  const M = KARTEN[RAUM], rows = M.layouts[0].map; assert.equal(rows.length, 17); assert.equal(rows[0].length, 26); assert.equal(M.welt.name, 'El Bastió Daurat');
  assert.equal(Object.values(M.legend).filter(l => l.enter === 'back').length, 1); assert.deepEqual(KARTEN.stadt.doors[RAUM], [278, 172]);
  assert.equal(stellen(GAST, 'tisch').length, 9); assert.equal(stellen(GAST, 'sitz').length, 36); assert.equal(stellen(KUECHE, 'fenster').length, 1); assert.ok(stellen(`${RAUM}.wc`, 'wc').length && stellen(KELLER, 'regal').length);
  for (const z of ['gastraum', 'kueche', 'wc', 'keller']) assert.ok(ORTE[`${RAUM}.${z}`].tags.includes('stadt'));
  assert.equal(ORTE[ORT('07')].name, 'El Bastió Daurat');
});

test('An der Tür: abends nur mit Reservierung und langer Hose, mittags ohne Reservierung; Gesuchte und Zechpreller bleiben draußen', () => {
  const S = spiel({ ort: ORT('07'), platz: 'treff', zeit: '21:00' });
  let [ok, t] = tuer(S); assert.equal(ok, false); assert.match(t, /Haben die Herrschaften reserviert/);
  // nach fünf ist ausgebucht: Ein Schein im Buch hilft
  let b = S.sprich('lokale-wirt-07'); assert.ok(!S.opt(/reservieren$/)); b = S.waehle(/Einen Tisch für heute Abend/); assert.match(b.text, /ausgebucht\. Seit März/); const v = S.sats; b = S.waehle(/Einen Schein ins Buch legen/); assert.equal(S.sats, v - 600); assert.match(b.text, /Tisch vier ist frei geworden/);
  [ok, t] = tuer(S); assert.equal(ok, false); assert.match(t, /Mit kurzen Hosen bis zur Tür/);
  kleide(S.T, 'zimmer-hose'); assert.equal(tuer(S)[0], true); S.T.welt.heute(); assert.ok(S.blatt.gehoert.some(g => /Tisch im Bastió Daurat/.test(g.text))); S.zu();
  S.T.welt.stelle({ werte: { fahndung: 50 } }); S.laufe(400, 100); [ok, t] = tuer(S); assert.equal(ok, false); assert.match(t, /Zeichnung\. Sie sieht dir ähnlich/); S.T.welt.stelle({ werte: { fahndung: 0 } }); S.laufe(400, 100);
  S.T.welt.stelle({ flag: { 'lokale-verbot-07': true } }); [ok, t] = tuer(S); assert.equal(ok, false); assert.match(t, /Hausverbot im Bastió Daurat/);
  // am nächsten Tag gilt die Reservierung nicht mehr; mittags geht es ohne, vormittags reserviert man einfach
  const M = spiel({ ort: ORT('07'), platz: 'treff', zeit: '13:30' }); kleide(M.T, 'zimmer-hose'); assert.equal(tuer(M)[0], true, 'mittags ohne Reservierung');
  M.um('21:00'); assert.equal(tuer(M)[0], false); M.morgen('15:00'); M.geh(ORT('07'), 'treff'); M.sprich('lokale-wirt-07'); b = M.waehle(/Einen Tisch für heute Abend reservieren/); assert.match(b.text, /Er trägt es ein, mit Füller/); M.um('21:00'); assert.equal(tuer(M)[0], true);
  M.um('18:00'); assert.equal(zugang(RAUM, M.k()).ok, false, 'zwischen Mittag und Abend zu');
});

test('Drinnen: das Menü dauert, macht „fein gegessen“ und steht mit 6.500 Sats auf dem Zettel; Kellner bedienen, die Terrasse hat nur die kleine Karte', () => {
  const S = drin(); S.laufe(1500); assert.equal(S.T.welt.karte, RAUM);
  const W = S.T.welt.figuren, kellner = W.figs.filter(f => f.def.id === 'lokale-kellner-07'); assert.equal(kellner.length, 2); for (const f of kellner) assert.equal(stand(W, f, S.T.welt.lage, { n: 0 })?.karte, RAUM);
  innen(S); S.waehle(/^Die Karte/); assert.equal(S.posten().length, 10); const t0 = S.min; S.bestelle(/-menu$/); S.laufe(8000); S.zu();
  assert.ok(S.min - t0 >= 75, `${S.min - t0} Minuten`); assert.ok(aktivVon(S.s).includes('lokale-fein')); assert.deepEqual(S.zettel('07'), [['Menü, sieben Gänge', 6500]]);
  assert.ok(S.s.alben['lokale-gegessen']['lokale-in-07'] != null);
  // die Terrasse draußen: dieselbe Rechnung, aber ohne Menü
  S.geh(ORT('07'), 'sitz'); S.punkt('lokale-07-tisch#0'); S.waehle(/^Die Karte/); assert.equal(S.posten().length, 6); assert.ok(!S.posten().some(p => /menu/.test(p.id))); S.zu();
  S.punkt('lokale-07-tisch#0'); assert.match(S.blatt.text, /Auf dem Zettel: 6\.500 Sats/);
});

test('Die Küche: Der Koch erwischt jeden Gast, außer er ist abgelenkt oder raucht um halb im Keller; durch die Glaswand sieht man, wann', () => {
  const S = drin(); S.geh(KUECHE, 'fenster'); let b = warteAufBlatt(S); assert.equal(b?.name, 'Chef Ignasi'); assert.match(b.text, /Kochlöffel wie eine Waffe/); assert.equal(S.s.zaehler['lokale-kueche-erwischt'], 1);
  S.waehle(/Schon gut, ich gehe/); S.laufe(500); const u = S.T.v.st.units[0], d = stellen(GAST, 'durchblick')[0]; assert.ok(Math.hypot(u.x - d[0], u.y - d[1]) < 1.5, 'zurück im Gastraum vor der Glaswand');
  // Blick durch die Glaswand: jetzt kocht er, um halb ist der Herd allein
  b = S.punkt('lokale-durchblick'); assert.match(b.text, /Chef Ignasi kocht.*Pause: immer um halb/); assert.equal(S.flag('lokale-wissen-fenster'), true); S.zu();
  const H = drin({ um: '21:34' }); H.laufe(2000); b = H.punkt('lokale-durchblick'); assert.match(b.text, /Der Herd ist allein/); H.zu();
  const koch = H.T.welt.figuren.figs.find(f => f.def.id === 'lokale-koch'), wo = stand(H.T.welt.figuren, koch, H.T.welt.lage, { n: 0 }); assert.ok(wo.y >= ORTE[KELLER].rect[1] && wo.x >= ORTE[KELLER].rect[0], `er ist im Keller (${wo.x.toFixed(1)}, ${wo.y.toFixed(1)})`);
  H.geh(KUECHE, 'fenster'); assert.equal(warteAufBlatt(H, 6000), null, 'um halb sieht einen keiner'); assert.equal(H.s.zaehler['lokale-kueche-erwischt'] || 0, 0);
  H.geh(KELLER, 'regal'); b = warteAufBlatt(H); assert.equal(b?.name, 'Chef Ignasi', 'im Keller steht er dann allerdings selbst');
  // Ablenkung: Der flambierte Kaffee holt ihn aus der Küche
  const A = drin(); innen(A); A.waehle(/^Die Karte/); A.bestelle(/-caleta$/); A.zu(); assert.ok(aktivVon(A.s).includes('lokale-ablenkung')); A.geh(KUECHE, 'fenster'); assert.equal(warteAufBlatt(A, 4000), null, 'solange er zusieht, ist die Küche frei');
});

test('Zeche prellen im feinen Lokal: durch das Küchenfenster ohne Zeugen und ohne Jagd, aber mit Hausverbot; vorn hinaus rennen zwei Kellner hinterher', () => {
  const S = drin({ um: '21:15' }); innen(S); S.waehle(/^Die Karte/); S.bestelle(/-glas$/); S.zu(); S.um('21:34'); S.laufe(2000);
  let b = innen(S); S.waehle(/Aufstehen und gehen \(der Zettel/); assert.match(S.blatt.text, /Hinten hat die Küche ein Fenster zur Gasse/); S.zu();
  S.geh(KUECHE, 'fenster'); b = S.punkt('lokale-fenster'); assert.match(b.text, /Auf dem Zettel am Tisch stehen 900 Sats/); const f0 = leibVon(S.s, 'viktor').werte.fahndung; b = S.waehle(/Hinausklettern, ohne zu zahlen/); S.laufe(500);
  assert.deepEqual(S.T.e.versetzt.at(-1).karte, 'stadt'); const O = ORTE['stadt.bastion-sant-joan'].rect, at = S.T.e.versetzt.at(-1); assert.ok(at.x >= O[0] && at.x <= O[2] && at.y >= O[1] && at.y <= O[3], 'draußen auf dem Bollwerk Sant Joan');
  assert.equal(S.T.welt.jagd, null); assert.equal(S.s.akte.at(-1).was, 'Zeche geprellt (El Bastió Daurat)'); assert.equal(S.s.akte.at(-1).zeuge, null); assert.equal(leibVon(S.s, 'viktor').werte.fahndung, f0, 'keiner hat es gesehen');
  assert.equal(S.flag('lokale-verbot-07'), true); assert.equal(S.flag('lokale-schuld-07'), 900); assert.ok(S.s.alben['lokale-gegessen']['lokale-g-fenster'] != null, 'geheimer Eintrag'); assert.equal(S.s.zaehler['lokale-fenster'], 1);
  // vorn hinaus: zwei Kellner; mitten in der Jagd ist das Fenster der Ausweg
  const V = drin(); innen(V); V.waehle(/^Die Karte/); V.bestelle(/-glas$/); V.zu(); innen(V); V.waehle(/Aufstehen und gehen \(der Zettel/); V.waehle(/Vorn hinaus\. Rennen!/); V.zu();
  assert.ok(V.T.welt.jagd); assert.ok(V.T.welt.jagd.leute.length >= 1 && V.T.welt.jagd.leute.every(h => h.fig.def.tags.includes('lokale-kellner'))); assert.ok(V.s.akte.at(-1).zeuge, 'vorn hinaus sieht es jeder');
  V.geh(KUECHE, 'fenster'); b = V.punkt('lokale-fenster'); assert.match(b.text, /Ein Fuß auf den Herd/); V.waehle(/Hinaus!/); V.laufe(500); assert.equal(V.T.welt.jagd, null, 'abgehängt'); assert.equal(V.T.e.versetzt.at(-1).karte, 'stadt');
});

test('Weinkeller und Toilette: eine staubige Flasche am Tag (Diebesgut für Micha, steht in der Akte); an der Toilettentür steht der Hinweis', () => {
  const S = drin({ um: '21:45' }); S.geh(KELLER, 'regal'); let b = S.punkt('lokale-regal'); S.waehle(/Eine staubige Flasche mitnehmen/); assert.equal(hat(S.s, 'lokale-flasche'), 1);
  const D = REG.dinge.get('lokale-flasche'); assert.ok(D.tags.includes('diebesgut') && D.hehler >= 1000); assert.match(S.s.akte.at(-1).was, /Flasche aus dem Weinkeller/);
  S.punkt('lokale-regal'); assert.ok(S.opt(/staubige Flasche/).aus); S.zu();
  S.geh(`${RAUM}.wc`, 'wc'); b = S.punkt('lokale-wc'); assert.match(b.text, /Der Koch raucht um halb\. Fenster!/); assert.equal(S.flag('lokale-wissen-fenster'), true); S.waehle(/Frisch machen/);
  const p0 = leibVon(S.s, S.s.wer).werte.pegel; S.T.welt.benutze('lokale-flasche'); S.laufe(2000); assert.ok(leibVon(S.s, S.s.wer).werte.pegel > p0);
});

// ---------- der ganze Weg des Pakets ----------
test('Ganzer Weg: hungrig am Hafen ankommen, vom Schlepper gefangen, Rechnung mit Gedeck, Trinkgeld, reservieren, fein essen, durchs Küchenfenster, Hausverbot und Sühne', () => {
  const S = spiel({ ort: 'stadt.anleger', zeit: '12:10', rng: () => 0.5, sats: 30_000 }); S.T.welt.stelle({ werte: { satt: 8 } }); S.laufe(9000);
  // 1. Ankommen: „Man hört“ nennt ein offenes Lokal; am Kai fängt Tolo die Hungrigen
  S.T.welt.heute(); assert.ok(S.blatt.gehoert.some(g => /Noch nicht probiert: /.test(g.text))); S.zu();
  S.geh(ORT('01'), 'schlange'); for (const u of S.T.v.st.units) u.y += 5; S.T.welt.takt(16); for (let t = 0; t < 8000 && !S.blatt; t += 250) S.laufe(250);
  assert.equal(S.blatt?.name, 'Tolo'); S.waehle(/Viktor fragt, ob es Stühle gibt/); S.laufe(500); assert.deepEqual(S.zettel('01'), [['Platzgebühr', 200]]);
  // 2. Essen von der Bildkarte, die Rechnung kennt Dinge, die keiner bestellt hat; Viktor streicht sie, bezahlt wird mit „stimmt so“
  S.punkt('lokale-01-tisch#0'); S.waehle(/^Die Karte/); S.bestelle(/fischplatte/); S.zu(); const satt = leibVon(S.s, S.s.wer).werte.satt; assert.ok(satt > 20);
  S.punkt('lokale-01-tisch#0'); let b = S.waehle(/Rechnung, bitte/); assert.match(b.text, /Gedeck 750/); S.waehle(/Viktor verlangt den Preisaushang/); assert.equal(S.summe('01'), 200 + 190 + 2400);
  S.punkt('lokale-01-tisch#0'); S.waehle(/Rechnung, bitte/); const v = S.sats; b = S.waehle(/stimmt so/); assert.equal(S.sats, v - Math.round(2790 * 1.2)); assert.equal(S.flag('lokale-stamm-01'), 1); assert.equal(S.s.ruf.wirte, 3);
  // 3. Nachmittags an der Plaça de Vila reservieren, abends in langer Hose hinein
  S.geh(ORT('07'), 'treff'); S.um('15:30'); S.sprich('lokale-wirt-07'); S.waehle(/reservieren/); kleide(S.T, 'zimmer-hose'); S.um('21:05'); assert.equal(tuer(S)[0], true);
  S.geh(GAST, 'tisch', 4); innen(S); S.waehle(/^Die Karte/); S.bestelle(/-bullit$/); S.laufe(6000); S.zu(); assert.ok(S.s.alben['lokale-gegessen']['lokale-g-bullit'] != null);
  // 4. Um halb durch das Küchenfenster: draußen auf dem Bollwerk, ohne Jagd, mit Hausverbot
  S.um('22:34'); S.laufe(2000); S.geh(KUECHE, 'fenster'); assert.equal(S.blatt, null, 'der Koch ist im Keller'); S.punkt('lokale-fenster'); S.waehle(/Hinausklettern, ohne zu zahlen/); S.laufe(500); assert.equal(S.T.e.versetzt.at(-1).karte, 'stadt'); assert.equal(S.flag('lokale-schuld-07'), 3900);
  // 5. Folgen am nächsten Urlaubstag: Don Anselm kennt einen, die Tür bleibt zu, „Man hört“ sagt, was hilft; nach der Sühne geht es wieder
  S.morgen('13:30'); S.geh(ORT('07'), 'treff'); let [ok, t] = tuer(S); assert.equal(ok, false); assert.match(t, /Hausverbot/);
  S.T.welt.heute(); assert.ok(S.blatt.gehoert.some(g => /Hausverbot im El Bastió Daurat/.test(g.text))); S.zu();
  b = S.sprich('lokale-wirt-07'); assert.match(b.text, /Durchgestrichen\. Mit Lineal/); const v2 = S.sats; S.waehle(/Schuld begleichen und entschuldigen \(7\.800 Sats\)/); assert.equal(S.sats, v2 - 7800);
  [ok] = tuer(S); assert.equal(ok, true, 'mittags, in langer Hose, wieder willkommen'); assert.ok(Object.keys(S.s.alben['lokale-gegessen']).length >= 4);
});
