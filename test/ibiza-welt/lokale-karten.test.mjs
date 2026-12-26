// Ibiza-Welt, Paket „lokale“: die fünfzehn Lokale und ihre Karten. Jedes ist benannt, hat Wirt, Zeiten und Karte; jede Karte ist zu ihren
// Zeiten durch die Laufzeit bestellbar, jeder Posten wirkt; die Küche der Insel und die vierzig Sorten sind sammelbar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, ORTE, zugang, stellen, minuten, hhmm, aktivVon } from '../../js/ibiza/index.js';
import { stand } from '../../js/ibiza/figuren.js';
import { spiel, ORT } from './lokale-hilfe.mjs';

const NN = Array.from({ length: 15 }, (_, i) => String(i + 1).padStart(2, '0'));
const karten = [...REG.karten.values()].filter(K => K.paket === 'lokale'), posten = new Map(karten.flatMap(K => K.posten.map(p => [p.id, p])));
const TAB = NN.filter(nn => REG.punkte.has(`lokale-${nn}-tisch`)); // Lokale mit Tischen und Zettel
const offenUm = nn => hhmm(minuten(REG.orte.get(ORT(nn)).offen[0][0]) + 30);

test('Fünfzehn Lokale: jede Parzelle hat Namen, Wirt mit Schicht, Karte, Öffnungszeiten, Theke; die mit Terrasse haben Tische', () => {
  const namen = new Set();
  for (const nn of NN) {
    const O = ORTE[ORT(nn)], R = REG.orte.get(ORT(nn)), W = REG.figuren.get(`lokale-wirt-${nn}`), K = REG.karten.get(`lokale-${nn}`);
    assert.ok(O.name && !/^Lokal \d/.test(O.name), `${nn} heißt noch ${O.name}`); namen.add(O.name);
    assert.ok(R.offen?.length && R.zu, `${nn}: Öffnungszeiten und Text, wenn zu`);
    assert.ok(W && W.zeigName && W.rede.length && W.tag.some(e => e.ort === ORT(nn) && e.platz === 'personal'), `${nn}: Wirt steht an seinem Platz`);
    assert.ok(K && K.posten.length >= 6 && K.ruf === 'wirte' && K.bringt?.length, `${nn}: Karte mit Posten, Ruf und Bedienung`);
    assert.ok(REG.punkte.has(`lokale-${nn}-theke`), `${nn}: Theke`);
    assert.equal(!!stellen(ORT(nn), 'sitz').length, TAB.includes(nn) || REG.punkte.has(`lokale-${nn}-platz`), `${nn}: Wo Stühle stehen, kann man sich setzen und bestellen`);
  }
  assert.equal(namen.size, 15); assert.ok(TAB.length >= 10);
  assert.ok(posten.size >= 90, `${posten.size} Posten`);
  for (const p of posten.values()) { const w = [].concat(p.wirkung)[0].wirkung || p.wirkung; assert.ok(Object.keys(w).some(g => REG.groessen.has(g) || g === 'gib'), `${p.id} ändert keine Größe`); assert.ok(p.text && p.sagt, `${p.id}: Text und Satz beim Servieren`); }
  // Preise in Sats, spürbar teurer als im Hotel: kein Hauptgericht unter 600, Wasser kostet (außer bei den Ehrlichen)
  const preise = [...posten.values()].map(p => p.preis ?? p.rechnung({ s: { flags: {} }, l: { min: 800, ereignisse: [] }, team: ['a', 'b'] })).filter(n => n > 0);
  assert.ok(Math.min(...preise) >= 200 && Math.max(...preise) >= 6000);
});

test('Küche der Insel steht auf den Karten: Fisch, Reis, Kräuterlikör, Mandelkuchen, belegtes Brot, Eis', () => {
  const alle = [...posten.values()].map(p => `${p.name} ${p.text}`).join('\n');
  for (const re of [/Bullit de peix/, /Arròs a banda/, /Arròs de matança/, /Hierbas/, /Mandelkuchen/, /Belegtes Brot/, /Flaó/, /Ensaïmada/, /Sofrit pagès/, /Café caleta/]) assert.match(alle, re);
  assert.equal(REG.karten.get('lokale-05').posten.length, 40, 'vierzig Sorten');
  const S = REG.sammlungen.get('lokale-gegessen'); assert.equal(S.name, 'Durch die Stadt gegessen');
  for (const nn of NN) assert.ok(S.eintraege.some(e => e.id === `lokale-in-${nn}`));
  assert.ok(S.eintraege.length >= 30 && S.belohnung.length === 3);
});

test('Jede Karte ist zu ihrer Zeit bestellbar und sonst zu: am Tisch läuft es auf den Zettel, an der Theke wird gleich gezahlt', () => {
  for (const nn of NN) {
    if (nn === '11') continue; // am Imbiss steht man an (lokale-dreh)
    const tab = TAB.includes(nn), S = spiel({ ort: ORT(nn), platz: tab ? 'sitz' : 'theke', zeit: offenUm(nn), tag: 'mi' }), vorher = S.sats, k = S.k();
    assert.ok(zugang(ORT(nn), k).ok, `${nn} ist um ${offenUm(nn)} offen`);
    if (tab) { S.punkt(`lokale-${nn}-tisch#0`); assert.equal(S.blatt?.art, 'rede', `${nn}: Tisch`); S.waehle(/^Die Karte, bitte\.$/); } else S.punkt(`lokale-${nn}-theke`);
    assert.equal(S.blatt?.art, 'karte', `${nn}: Karte offen`); assert.equal(S.blatt.trinkgeld, true, 'Trinkgeld über den Rahmen');
    const q = S.posten().find(p => !p.aus); assert.ok(q, `${nn}: etwas ist zu haben`);
    S.bestelle(new RegExp(`^${q.id}$`));
    if (tab) { assert.equal(S.sats, vorher, `${nn}: am Tisch zahlt man später`); assert.ok(S.summe(nn) >= q.rechnung && q.rechnung > 0 || q.rechnung === 0, `${nn}: steht auf dem Zettel`); assert.equal(S.zettel(nn).at(-1)[0], posten.get(q.id).name); }
    else assert.equal(S.sats, vorher - q.sats, `${nn}: an der Theke sofort`);
    assert.ok(S.s.alben['lokale-gegessen']?.[`lokale-in-${nn}`] != null, `${nn}: zählt für „Durch die Stadt gegessen“`);
    assert.ok(S.s.zaehler[`karte:lokale-${nn === '09' ? '09-turi' : nn}`] >= 1);
    S.um('04:45'); assert.equal(zugang(ORT(nn), S.k()).ok, false, `${nn} ist um Viertel vor fünf zu`);
    S.punkt(tab ? `lokale-${nn}-tisch#0` : `lokale-${nn}-theke`); assert.ok(S.blatt?.art !== 'karte', `${nn}: zu heißt zu`);
  }
});

test('Der Wirt steht zu den Öffnungszeiten an seinem Platz, bringt die Bestellung und ist nach Schluss weg', () => {
  const S = spiel({ ort: ORT('08'), platz: 'sitz', zeit: '13:00', tag: 'do' }), W = S.T.welt.figuren, biel = W.figs.find(f => f.def.id === 'lokale-wirt-08');
  S.laufe(2000); assert.equal(S.T.welt.figuren.figs.includes(biel), true);
  S.sprich('lokale-wirt-08'); assert.match(S.blatt.name, /Biel/); assert.ok(S.opt(/Was empfiehlst du/) && S.opt(/Was ist los in der Stadt/).aus, 'Stadtklatsch nur für Stammgäste'); S.zu();
  S.punkt('lokale-08-tisch#0'); S.waehle(/Die Karte/); S.T.welt.bestelle('lokale-08-menu'); assert.equal(S.blatt.art, 'warte'); S.laufe(1500);
  assert.ok(biel.lokal, 'Biel ist mit dem Tablett unterwegs zum Tisch'); for (let i = 0; i < 200 && S.blatt?.art === 'warte'; i++) S.laufe(250); assert.equal(S.blatt.art, 'karte');
  assert.ok(stand(W, biel, S.T.welt.lage, { n: 0 }), 'mittags da'); S.um('17:30'); assert.equal(stand(S.T.welt.figuren, biel, S.T.welt.lage, { n: 0 }), null, 'zwischen den Schichten weg');
});

test('Vierzig Sorten: jede Kugel wirkt anders, die Sammlung füllt sich, der Ehrenlöffel bringt jeden Tag eine Kugel', () => {
  const E = REG.karten.get('lokale-05').posten, bild = p => JSON.stringify([].concat(p.wirkung)[0].wirkung);
  assert.equal(new Set(E.map(bild)).size, 40, 'keine zwei Sorten wirken gleich');
  const S = spiel({ ort: ORT('05'), platz: 'theke', zeit: '15:00' }); S.punkt('lokale-05-theke');
  for (const p of E.slice(0, 10)) S.bestelle(new RegExp(`^${p.id}$`));
  assert.equal(Object.keys(S.s.alben['lokale-eis']).length, 10); assert.match(S.gesagt, /Zehn Sorten|Vierzig Sorten/);
  assert.ok(S.s.ruf.wirte >= 2, 'Belohnung ab zehn');
  S.sprich('lokale-wirt-05'); S.waehle(/probieren/); S.sprich('lokale-wirt-05'); assert.ok(S.opt(/probieren/).aus, 'ein Löffel am Tag');
  assert.ok(!S.opt(/Ehrenlöffel/)); S.T.welt.stelle({ gib: { 'lokale-ehrenloeffel': 1 } }); S.sprich('lokale-wirt-05'); S.waehle(/Ehrenlöffel/); S.sprich('lokale-wirt-05'); assert.ok(!S.opt(/Ehrenlöffel/), 'eine Kugel am Tag');
  S.punkt('lokale-05-theke'); S.bestelle(/-blau$/); assert.ok(aktivVon(S.s).includes('lokale-blauzunge'), 'blaue Zunge');
});
