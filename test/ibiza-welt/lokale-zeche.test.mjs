// Ibiza-Welt, Paket „lokale“: Zettel, Rechnung, Trinkgeld, Stammgast, Zeche prellen. Alles durch die Laufzeit; nach jeder Handlung ist der Stand
// anders und wirkt später (zweiter Besuch, anderer Wirt, nächster Urlaubstag).
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, zugang, aktivVon, leibVon } from '../../js/ibiza/index.js';
import { spiel, ORT } from './lokale-hilfe.mjs';

const tisch = (S, nn) => S.punkt(`lokale-${nn}-tisch#0`);
const iss = (S, nn, re) => { tisch(S, nn); S.waehle(/^Die Karte, bitte/); const q = S.bestelle(re); S.zu(); return q; };
const rechnung = (S, nn) => { tisch(S, nn); return S.waehle(/^Die Rechnung, bitte/); };

test('Rechnung und Trinkgeld: zahlen leert den Zettel; zweimal „stimmt so“ macht zum Stammgast (guter Tisch, einer aufs Haus, billiger, Stadtklatsch)', () => {
  const S = spiel({ ort: ORT('03'), platz: 'sitz', zeit: '13:30' });
  iss(S, '03', /tortilla/); assert.deepEqual(S.zettel('03'), [['Tortilla am Spieß', 300]]);
  let b = rechnung(S, '03'); assert.match(b.text, /Iñaki: „Tortilla am Spieß 300\. Macht 300 Sats\.“/);
  const vor = S.sats; S.waehle(/^Zahlen \(300 Sats\)/); assert.equal(S.sats, vor - 300); assert.deepEqual(S.zettel('03'), []); assert.equal(S.flag('lokale-besuch-03'), 1); assert.equal(S.s.zaehler['lokale-bezahlt'], 1);
  // der Knopf „Trinkgeld“ des Rahmens geht an die Wirte der Stadt
  tisch(S, '03'); S.waehle(/^Die Karte/); S.T.welt.trinkgeld(100); assert.equal(S.s.ruf.wirte, 1); S.zu();
  iss(S, '03', /wermut/); rechnung(S, '03'); b = S.waehle(/stimmt so/); assert.equal(S.flag('lokale-stamm-03'), 1); assert.doesNotMatch(b.text, /einen Tisch/);
  S.sprich('lokale-wirt-03'); assert.ok(S.opt(/Was ist los in der Stadt/).aus, 'noch kein Stammgast'); S.zu();
  const pegel = () => leibVon(S.s, S.s.wer).werte.pegel;
  iss(S, '03', /tortilla/); rechnung(S, '03'); const p0 = pegel(); b = S.waehle(/stimmt so/);
  assert.equal(S.flag('lokale-stamm-03'), 2); assert.match(b.text, /Ab jetzt hast du hier einen Tisch/); assert.match(b.text, /aufs Haus/); assert.ok(pegel() > p0, 'der Kräuterlikör aufs Haus wirkt'); assert.equal(S.s.zaehler['lokale-aufs-haus'], 1);
  assert.ok(S.s.ruf.wirte >= 7);
  // Folgen: der gute Tisch, 15 Prozent billiger, der Wirt erzählt
  b = tisch(S, '03'); assert.match(b.text, /Der gute Tisch ist frei/); S.waehle(/^Die Karte/); S.laufe(300, 100);
  assert.ok(aktivVon(S.s).includes('lokale-stammtisch')); assert.equal(S.posten().find(p => /tortilla/.test(p.id)).rechnung, 260); S.zu();
  S.sprich('lokale-wirt-03'); b = S.waehle(/Was ist los in der Stadt/); assert.match(b.text, /Iñaki beugt sich vor/); assert.equal(S.s.zaehler['lokale-klatsch'], 1);
  // am nächsten Urlaubstag gibt es wieder einen aufs Haus
  S.morgen('13:30'); iss(S, '03', /gilda/); rechnung(S, '03'); b = S.waehle(/^Zahlen \(/); assert.match(b.text, /aufs Haus/); assert.equal(S.s.zaehler['lokale-aufs-haus'], 2);
});

test('Touristenfalle am Kai: Bildkarte, Gedeck, Brot und Meerblick stehen erst auf der Rechnung; jeder Rüther hat seinen Zug dagegen', () => {
  const K01 = REG.karten.get('lokale-01'); assert.ok(K01.posten.every(p => /foto-/.test(p.bild)), 'jeder Posten mit Foto');
  const S = spiel({ ort: ORT('01'), platz: 'sitz', zeit: '13:00' });
  iss(S, '01', /wasser/); assert.deepEqual(S.zettel('01').map(p => p[0]), ['Gedeck', 'Brot und Oliven', 'Meerblick', 'Rundung', 'Wasser, still']); assert.equal(S.summe('01'), 750 + 320 + 280 + 190 + 450);
  let b = rechnung(S, '01'); assert.match(b.text, /Gedeck 750, Brot und Oliven 320, Meerblick 280/);
  b = S.waehle(/Viktor verlangt den Preisaushang/); assert.match(b.text, /1\.350 Sats verschwinden/); assert.deepEqual(S.zettel('01').map(p => p[0]), ['Rundung', 'Wasser, still']);
  rechnung(S, '01'); assert.ok(!S.opt(/Viktor verlangt/), 'einmal am Tag'); b = S.waehle(/Hildegard feilscht/); assert.equal(S.summe('01'), 640 - 60, 'zehn Prozent weg');
  rechnung(S, '01'); const vor = S.sats; S.waehle(/Christian gibt Trinkgeld nach Formel/); assert.equal(S.sats, vor - Math.round(580 * 1.07)); assert.equal(S.flag('lokale-stamm-01'), undefined, 'sieben Prozent machen keinen Stammgast'); assert.equal(S.s.ruf.wirte, 1);
  // Ramona rechnet nach und findet die „Rundung“; Micha repariert das Kartengerät
  const R = spiel({ ort: ORT('01'), platz: 'sitz', zeit: '13:00', team: ['ramona', 'micha', 'viktor'] });
  iss(R, '01', /bier/); rechnung(R, '01'); b = R.waehle(/Ramona rechnet nach/); assert.match(b.text, /190 Sats „Rundung“ sind weg/); assert.ok(!R.zettel('01').some(p => p[0] === 'Rundung'));
  rechnung(R, '01'); const s0 = R.summe('01'); b = R.waehle(/Micha repariert das Kartengerät/); assert.ok(R.summe('01') < s0 * 0.87, 'fünfzehn Prozent Nachlass'); assert.equal(R.flag('lokale-stamm-01'), 1);
  // die Diskussion über das Gedeck: mit Ausdauer geht der Meerblick weg
  rechnung(R, '01'); b = R.waehle(/Über das Gedeck diskutieren/); assert.ok(!R.zettel('01').some(p => p[0] === 'Meerblick')); assert.match(b.text, /streicht er den Meerblick/);
});

test('Die Rüthers am Tisch bestellen jeder auf seine Art; es wird serviert und läuft auf den Zettel', () => {
  const S = spiel({ ort: ORT('08'), platz: 'sitz', zeit: '13:30' });
  tisch(S, '08'); let b = S.waehle(/Hildegard bestellen lassen/); assert.match(b.text, /Hier kostet das Wasser Geld/); assert.deepEqual(S.zettel('08').at(-1), ['Bier mit Zitrone', 380], 'das Billigste'); assert.equal(S.s.tasche['liegen-broetchen'], 1, 'das Brot steckt sie ein');
  tisch(S, '08'); b = S.waehle(/Viktor bestellen lassen/); assert.match(b.text, /Ich stehe heute nicht mehr auf|ich stehe heute nicht mehr auf/); assert.equal(S.zettel('08').at(-1)[0], 'Menü des Tages', 'das Größte');
  tisch(S, '08'); b = S.waehle(/Christian bestellen lassen/); assert.match(b.text, /beste Rendite/); assert.equal(S.zettel('08').length, 3);
  assert.ok(S.s.zaehler['lokale-bestellt-hildegard'] && S.s.zaehler['lokale-bestellt-viktor'] && S.s.zaehler['lokale-bestellt-christian'] && S.s.zaehler['karte:lokale-08'] === 3);
  const R = spiel({ ort: ORT('08'), platz: 'sitz', zeit: '20:30', team: ['micha', 'ramona'] });
  tisch(R, '08'); b = R.waehle(/Micha bestellen lassen/); assert.match(b.text, /Ich nehm die Sieben/); tisch(R, '08'); b = R.waehle(/Ramona bestellen lassen/); assert.match(b.text, /Nachbartisch/); assert.equal(R.zettel('08').at(-1)[0], 'Bauernsalat mit Trockenfisch', 'das Zweitteuerste (abends ohne Menü)');
  assert.ok(!R.opt?.(/Hildegard bestellen/));
});

test('Zu wenig Geld: Der Zettel wird abgespült, das kostet eine Stunde und Kraft', () => {
  const S = spiel({ ort: ORT('14'), platz: 'sitz', zeit: '13:00', sats: 100 });
  iss(S, '14', /gerret/); rechnung(S, '14'); assert.ok(S.opt(/^Zahlen \(700/).aus); const t0 = S.min;
  const b = S.waehle(/Ich habe nicht genug dabei/); assert.match(b.text, /Spüle/); S.laufe(1000); S.zu(); S.laufe(8000);
  assert.deepEqual(S.zettel('14'), []); assert.ok(S.min - t0 >= 55, `${S.min - t0} Minuten`); assert.ok(S.s.buch.some(z => /Zeche abgespült/.test(z.text))); assert.equal(S.s.zaehler['lokale-abwasch'], 1); assert.equal(S.sats, 100);
});

test('Zeche prellen: Tat mit Zeuge, der Wirt rennt hinterher; wer entkommt, hat Hausverbot und eine Schuld, die sich beim Wirt begleichen lässt', () => {
  const S = spiel({ ort: ORT('02'), platz: 'sitz', zeit: '13:30' });
  iss(S, '02', /banda/); tisch(S, '02'); let b = S.waehle(/Aufstehen und gehen \(der Zettel/); assert.match(b.text, /3\.200 Sats/);
  const f0 = leibVon(S.s, 'viktor').werte.fahndung; S.waehle(/Rennen!/); S.zu();
  assert.deepEqual(S.zettel('02'), []); const T = S.s.akte.at(-1); assert.equal(T.was, 'Zeche geprellt (Arròs a Banda)'); assert.ok(T.zeuge); assert.equal(T.schwere, 15);
  assert.ok(leibVon(S.s, 'viktor').werte.fahndung >= f0 + 15, 'gesehen: die Fahndung steigt'); assert.equal(S.flag('lokale-verbot-02'), true); assert.equal(S.flag('lokale-schuld-02'), 3200); assert.equal(S.flag('lokale-geprellt'), 1); assert.equal(S.s.ruf.wirte, -6);
  assert.deepEqual(S.T.welt.jagd.leute.map(h => h.fig.def.id), ['lokale-wirt-02'], 'Señora Catalina rennt selbst'); assert.equal(S.T.welt.jagd.x.grund, 'Zechprellerei');
  // weglaufen: um die Ecke und weit weg
  for (const u of S.T.v.st.units) { u.x = 40.5; u.y = 342.5; u.path = []; } for (let t = 0; t < 40_000 && S.T.welt.jagd; t += 50) { S.T.e.t += 50; S.T.welt.takt(50); }
  assert.equal(S.T.welt.jagd, null); assert.equal(S.s.zaehler['lokale-entwischt'], 1); assert.equal(S.s.zaehler.gefasst || 0, 0);
  // Folge: Hausverbot am Tisch, an der Karte, beim Wirt; „Man hört“ sagt, was hilft
  S.geh(ORT('02'), 'sitz'); b = tisch(S, '02'); assert.match(b.text, /Für dich ist hier zu/); assert.ok(S.opt(/Schuld begleichen und entschuldigen \(6\.400 Sats\)/)); S.zu();
  assert.equal(zugang(ORT('02'), S.k()).ok, false); assert.match(zugang(ORT('02'), S.k()).grund, /Hausverbot/);
  S.T.welt.heute(); assert.ok(S.blatt.gehoert.some(g => /Hausverbot im Arròs a Banda/.test(g.text))); S.zu();
  S.morgen('13:30'); S.geh(ORT('02'), 'sitz'); assert.equal(S.flag('lokale-verbot-02'), true, 'auch am nächsten Tag');
  const vor = S.sats; S.sprich('lokale-wirt-02'); b = S.waehle(/Schuld begleichen/); assert.equal(S.sats, vor - 6400); assert.equal(S.flag('lokale-verbot-02'), undefined); assert.equal(S.flag('lokale-schuld-02'), undefined);
  tisch(S, '02'); assert.ok(S.opt(/^Die Karte, bitte/), 'man darf wieder');
});

test('Wer stehen bleibt, wird gestellt: Der Wirt nimmt das Doppelte; danach ist man der Polizei übergeben (Haken on.gefasst)', () => {
  const S = spiel({ ort: ORT('03'), platz: 'sitz', zeit: '13:30', sats: 5000 });
  iss(S, '03', /wermut/); tisch(S, '03'); S.waehle(/Aufstehen und gehen \(der Zettel/); S.waehle(/Rennen!/); S.zu();
  for (let t = 0; t < 60_000 && S.T.welt.jagd; t += 50) { S.T.e.t += 50; S.T.welt.takt(50); }
  assert.equal(S.T.welt.jagd, null); assert.equal(S.s.zaehler['lokale-gestellt'], 1); assert.equal(S.sats, 5000 - 760); assert.equal(S.s.zaehler.gefasst, 1);
  assert.equal(S.flag('lokale-schuld-03'), undefined, 'doppelt bezahlt'); assert.equal(S.flag('lokale-verbot-03'), true, 'das Hausverbot bleibt, bis man sich entschuldigt');
});

test('Wiederholung: Nach der zweiten geprellten Zeche hängt ein Zettel im Fenster, und jeder Wirt nimmt Risikozuschlag', () => {
  const S = spiel({ ort: ORT('03'), platz: 'sitz', zeit: '13:30' });
  const prelle = nn => { S.geh(ORT(nn), 'sitz'); iss(S, nn, /./); tisch(S, nn); S.waehle(/Aufstehen und gehen \(der Zettel/); S.waehle(/Rennen!/); S.zu(); for (const u of S.T.v.st.units) { u.x = 40.5; u.y = 342.5; u.path = []; } for (let t = 0; t < 40_000 && S.T.welt.jagd; t += 50) { S.T.e.t += 50; S.T.welt.takt(50); } assert.equal(S.T.welt.jagd, null); };
  prelle('03'); S.geh(ORT('03'), 'tuer'); assert.equal(S.punkt('lokale-03-zettel'), null, 'nach einem Mal hängt noch nichts');
  S.geh(ORT('08'), 'sitz'); tisch(S, '08'); S.waehle(/^Die Karte/); assert.equal(S.posten().find(p => /kroketten/.test(p.id)).rechnung, 520); S.zu();
  prelle('02'); assert.equal(S.flag('lokale-geprellt'), 2); assert.ok(S.s.buch.some(z => /In den Fenstern der Lokale hängt jetzt ein Zettel/.test(z.text)));
  S.geh(ORT('03'), 'tuer'); const b = S.punkt('lokale-03-zettel'); assert.match(b.text, /Diese Gäste zahlen nicht.*Christian, Hildegard, Viktor/);
  S.geh(ORT('08'), 'sitz'); tisch(S, '08'); S.waehle(/^Die Karte/); assert.equal(S.posten().find(p => /kroketten/.test(p.id)).rechnung, 680, 'dreißig Prozent Risikozuschlag bei einem Wirt, der nichts damit zu tun hat'); S.zu();
  S.geh(ORT('03'), 'tuer'); S.punkt('lokale-03-zettel'); S.waehle(/Abreißen/); assert.equal(S.s.akte.at(-1).was, 'Aushang abgerissen'); assert.equal(S.punkt('lokale-03-zettel'), null, 'heute weg');
  S.morgen('13:30'); S.geh(ORT('03'), 'tuer'); assert.ok(S.punkt('lokale-03-zettel'), 'morgen hängt ein neuer');
});
