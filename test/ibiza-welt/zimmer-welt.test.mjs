// Ibiza-Welt, Paket „zimmer“: die Pflichten aus docs/ibiza-welt.md durch die Laufzeit der Welt. Jeder Test belegt Folgen: etwas ist danach
// anders und wirkt später (nächstes Gespräch, nächster Urlaubstag, andere Stelle).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle, setWetter, ereignisZeiten } from '../../js/ibiza/uhr.js';
import * as F from '../../js/ibiza/figuren.js';
import { testWelt, fakeG, ohneZufall, kleide } from './hilfe.mjs';
import { TIERE, tierFuer, WOCHE } from '../../js/ibiza/zimmer/tiere.js';
import { putzZeit, verliereKarte } from '../../js/ibiza/zimmer/zuhause.js';
import { showers } from '../../js/quest/ibiza-weather.js';
import { wetterbericht } from '../../js/ibiza/zimmer/auskunft.js';
ohneZufall('weltlauf'); // gewöhnliche Tage: Stromausfall, Alarm und Streik prüft weltlauf selbst

const P = K.REG.pakete.get('zimmer');
const frisch = (x = {}) => { stelle({ versatz: 0 }); return testWelt({ sats: 20000, team: ['christian', 'hildegard'], ...x }); };
const laufe = (T, sek, schritt = 100) => { for (let i = 0; i < sek * 1000 / schritt; i++) { T.e.t += schritt; T.welt.takt(schritt); } };
// Die Gruppe steht an diesem Ort (auf dem nächsten freien Feld), auf seiner Karte
function hin(T, ort, n = 1) { const id = ort[0] === '@' ? T.welt.stand.flags[ort.slice(1)] : ort, O = K.ORTE[id], v = T.view(O.map, 1, 1, n), G = T.welt.figuren.N.G[O.map], [x, y] = F.naheFrei(G, (O.rect[0] + O.rect[2]) / 2, (O.rect[1] + O.rect[3]) / 2, 9); for (const u of v.st.units) { u.x = x + 0.5; u.y = y + 0.5; } T.welt.takt(16); return v; }
const waehle = (T, re) => { const b = T.welt.blatt, i = b?.wahl?.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `Option ${re} in: ${b?.wahl?.map(o => o.text).join(' | ')}`); assert.ok(!b.wahl[i].aus, `Option ${re} ist gesperrt: ${b.wahl[i].grund}`); T.welt.waehle(i); return T.welt.blatt?.text || ''; };
const kann = (T, re) => !!T.welt.blatt?.wahl?.some(o => re.test(o.text) && !o.aus);
const punkt = (T, id) => { T.welt.zu(); const b = T.welt.punkt(id); assert.ok(b, `Punkt ${id} ist da`); return b; };
const kaufe = (T, karte, posten) => { T.welt.zu(); T.welt.oeffneKarte(karte); assert.equal(T.welt.blatt?.art, 'karte', `Karte ${karte}: ${T.e.gesagt.at(-1)}`); T.welt.bestelle(posten); assert.ok(T.welt.warte, `${posten}: ${T.e.gesagt.at(-1)}`); laufe(T, 31); T.welt.zu(); };
const fertig = T => { for (let i = 0; i < 400 && T.welt.akt; i++) laufe(T, 0.1); assert.equal(T.welt.akt, null); };
const schlafe = T => { hin(T, '@zimmer'); T.welt.stelle({ zeit: '22:00' }); punkt(T, 'zimmer-bett'); waehle(T, /Schlafen bis morgen/); };
const S = T => T.welt.stand;
const male = v => { const bilder = [], g = fakeG(); v.img = src => { bilder.push(src); return { width: 64 }; }; for (const e of ['boden', 'figuren', 'oben']) v.ebene.male(e, g, { x0: 0, y0: 0, x1: 224, y1: 224 }, 1000); return bilder; };

// Ein kleines Restaurant mit Dresscode, wie es das Paket gastro an seine Türen hängt (nur in diesem Test eingehängt)
K.installiere({ id: 'zprobe', orte: { 'dona-palazzo': { zugang: [{ wenn: { eins: [{ zeit: ['05:30', '17:00'] }, { traegt: { tag: 'lange-hose' } }] }, sonst: 'Abends nur mit langer Hose.' }] } } });

test('Kleidung: im Laden kaufen, anziehen, an der Figur sehen; die lange Hose öffnet die Tür mit Dresscode, die Verkäuferin reagiert, Umtausch am selben Tag', () => {
  const T = frisch();
  hin(T, 'shop.mode'); T.welt.stelle({ zeit: '18:30' });
  assert.equal(T.welt.darfDurch('dona-palazzo'), false, 'ohne Hose bleibt die Tür zu');
  const sats = T.e.sats;
  kaufe(T, 'zimmer-mode', 'zimmer-w-hose');
  assert.equal(T.e.sats, sats - 800); assert.equal(K.hat(S(T), 'zimmer-hose'), 1); assert.ok(S(T).alben['zimmer-garderobe']['zimmer-hose'] != null, 'Garderobe');
  assert.equal(T.welt.darfDurch('dona-palazzo'), false, 'in der Tasche zählt sie nicht');
  T.welt.benutze('zimmer-hose'); assert.equal(T.welt.darfDurch('dona-palazzo'), false, 'die anderen haben noch keine'); kleide(T, 'zimmer-hose');
  assert.equal(T.welt.darfDurch('dona-palazzo'), true, 'angezogen kommt man hinein');
  // jedes Kleidungsstück ist zu bekommen, anzuziehen und wird gezeichnet
  const v = hin(T, 'shop.mode', 2);
  for (const [id, D] of Object.entries(P.dinge)) if (D.platz) { K.gib(S(T), id); K.trage(S(T), id); assert.equal(S(T).an[D.platz], id); if (D.zeichne.bild) assert.ok(male(v).includes(`art/${D.zeichne.bild}.png`), `${id} ist an der Figur zu sehen`); else male(v); K.lege(S(T), D.platz); }
  // Umtausch
  const T2 = frisch(); hin(T2, 'shop.kasse'); T2.welt.stelle({ zeit: '12:00' }); kaufe(T2, 'zimmer-huete', 'zimmer-w-strohhut');
  T2.welt.sprich('zimmer-verkauf'); const vor = T2.e.sats; waehle(T2, /Umtauschen: Strohhut/);
  assert.equal(T2.e.sats, vor + 420); assert.equal(K.hat(S(T2), 'zimmer-strohhut'), 0);
  // am nächsten Tag geht kein Umtausch mehr
  kaufe(T2, 'zimmer-huete', 'zimmer-w-strohhut'); T2.welt.stelle({ zeit: '05:40' }); T2.welt.stelle({ zeit: '12:00' }); T2.welt.sprich('zimmer-verkauf'); assert.ok(!kann(T2, /Umtauschen: /)); T2.welt.zu();
  // peinliches Shirt: Sprechblase der Verkäuferin
  T2.welt.stelle({ gib: { 'zimmer-shirt-70': 1 } }); T2.welt.benutze('zimmer-shirt-70');
  laufe(T2, 2); const u = T2.view('shop', 15.5, 10.5); void u; laufe(T2, 2);
  assert.ok(T2.welt.blasen.some(b => b.fig.def.id === 'zimmer-verkauf'), 'sie sagt etwas dazu');
});

test('Sonnenschutz wirkt: Hut und Creme bremsen, Öl treibt; Wasser wäscht die Creme ab; Feilschen gibt Geld zurück; Auslage wechselt täglich', () => {
  const sonne = x => { const T = frisch(); T.view('out', 60, 60); T.welt.stelle({ zeit: '12:00', gib: x.gib, werte: { sonne: 10 } }); for (const id of x.tu || []) T.welt.benutze(id); T.vor(60); return S(T).werte.sonne; };
  const nackt = sonne({}), hut = sonne({ gib: { 'zimmer-strohhut': 1 }, tu: ['zimmer-strohhut'] }), creme = sonne({ gib: { 'zimmer-sonnencreme': 1 }, tu: ['zimmer-sonnencreme'] }), oel = sonne({ gib: { 'zimmer-sonnenoel': 1 }, tu: ['zimmer-sonnenoel'] });
  assert.ok(creme < hut && hut < nackt && nackt < oel, `${creme} < ${hut} < ${nackt} < ${oel}`);
  const T = frisch({ rng: () => 0.01 }); hin(T, 'shop.kasse'); T.welt.stelle({ zeit: '12:00', gib: { 'zimmer-sonnencreme': 1 } }); T.welt.benutze('zimmer-sonnencreme');
  T.welt.sprich('zimmer-verkauf'); waehle(T, /noch was am Preis/); T.welt.zu(); laufe(T, 1);
  const vor = T.e.sats; kaufe(T, 'zimmer-huete', 'zimmer-w-kappe'); assert.equal(T.e.sats, vor - 400 + 80, 'zwanzig Prozent zurück');
  hin(T, 'spa.beckenhalle'); T.welt.tun({ aktivitaet: 'zimmer-bahnen' }); fertig(T); assert.ok(!S(T).zust['strand-eingecremt'], 'abgewaschen');
  const T2 = frisch(), texte = new Set(); hin(T2, 'lobby-palace.rueckwand');
  for (let i = 0; i < 6; i++) { T2.welt.stelle({ zeit: '10:00' }); texte.add(punkt(T2, 'zimmer-p-auslage').text); T2.welt.zu(); T2.welt.stelle({ zeit: '05:35' }); }
  assert.ok(texte.size >= 3, 'die Auslage wechselt');
  hin(T2, 'lobby-palace.rueckwand'); punkt(T2, 'zimmer-p-auslage'); waehle(T2, /Kaufen/); assert.equal(Object.keys(S(T2).alben['zimmer-garderobe']).length, 1);
});

test('Umziehen: im Zimmer und in der Umkleide unbemerkt, in der Lobby mit Publikum; die Rezeption erwähnt es', () => {
  const T = frisch(); hin(T, '@zimmer'); T.welt.stelle({ zeit: '12:00', gib: { 'zimmer-hemd': 1, 'zimmer-hose': 1, 'zimmer-badehose': 1 } });
  punkt(T, 'zimmer-schrank'); waehle(T, /Für den Abend/); assert.deepEqual([S(T).an.oben, S(T).an.beine], ['zimmer-hemd', 'zimmer-hose']); T.welt.zu();
  T.vor(2); assert.ok(!S(T).zaehler['zimmer-oeffentlich']);
  assert.ok(K.aktivVon(S(T)).includes('zimmer-schick'), 'schick');
  hin(T, 'lobby-palace.rezeption'); T.vor(2); T.welt.benutze('zimmer-hemd'); T.vor(2);
  assert.equal(S(T).zaehler['zimmer-oeffentlich'], 1);
  assert.match(punkt(T, 'zimmer-p-rezeption').text, /Umkleiden haben wir/); T.welt.zu();
  assert.doesNotMatch(punkt(T, 'zimmer-p-rezeption').text, /Umkleiden haben wir/); T.welt.zu();
  // einlagern: weg aus der Tasche, bleibt im Schrank
  hin(T, '@zimmer'); punkt(T, 'zimmer-schrank'); waehle(T, /einlagern/); waehle(T, /Badehose in den Schrank/); T.welt.zu();
  assert.equal(K.hat(S(T), 'zimmer-badehose'), 0); assert.equal(S(T).pakete.zimmer.schrank['zimmer-badehose'], 1);
  punkt(T, 'zimmer-schrank'); waehle(T, /Alles aus dem Schrank/); assert.equal(K.hat(S(T), 'zimmer-badehose'), 1);
});

test('Bändchen: Gold kaufen, erschleichen (gilt bis Mitternacht), im Rausch verlieren, ersetzen', () => {
  const T = frisch({ rng: () => 0.01 }); hin(T, 'savina.rezeption'); T.welt.stelle({ zeit: '12:00' });
  punkt(T, 'zimmer-p-rezeption-wi'); waehle(T, /Bändchen/); waehle(T, /Visitenkarte/);
  assert.equal(S(T).band, 'gold'); T.welt.zu(); T.vor(1); assert.ok(K.aktivVon(S(T)).includes('zimmer-vip'));
  schlafe(T); assert.equal(S(T).band, 'blau', 'am nächsten Tag ist es wieder blau');
  hin(T, 'savina.rezeption'); T.welt.stelle({ zeit: '12:00' }); punkt(T, 'zimmer-p-rezeption-wi'); waehle(T, /Bändchen/); const vor = T.e.sats; waehle(T, /Gold kaufen/); T.welt.zu();
  assert.deepEqual([S(T).band, T.e.sats], ['gold', vor - 6000]);
  schlafe(T); assert.equal(S(T).band, 'gold', 'gekauftes Gold bleibt');
  // volltrunken durch die Phasen: irgendwann ist es weg
  let n = 0; while (S(T).band !== 'ohne' && n++ < 200) { T.welt.stelle({ werte: { pegel: 95 } }); P.on.phase(T.welt.kontext({ l: { ...T.welt.lage, tag: T.welt.lage.tag + n } })); }
  assert.equal(S(T).band, 'ohne'); T.welt.stelle({ zeit: '12:00', werte: { pegel: 0 } });
  hin(T, 'savina.rezeption'); assert.match(punkt(T, 'zimmer-p-rezeption-wi').text, /Handgelenk|Zimmerkarte/); waehle(T, /Bändchen/); waehle(T, /goldenes \(1\.200/); assert.equal(S(T).band, 'gold');
});

test('Zimmerkarte verloren: Die Tür bleibt zu, Ersatz kostet und dauert, die alte liegt im Fundbüro und bringt die Gebühr zurück', () => {
  const T = frisch(); T.view('wing-3000', 3.5, 15.5); T.welt.stelle({ zeit: '12:00' });
  const u = T.view('wing-3000', 3.5, 15.5).u; T.welt.takt(16);
  u.y = 17.5; T.welt.takt(16); assert.equal(u.y, 17.5, 'mit Karte kommt man hinein');
  u.y = 15.5; T.welt.takt(16); verliereKarte(T.welt.kontext());
  assert.equal(K.hat(S(T), 'zimmerkarte'), 0);
  u.y = 17.5; T.welt.takt(16); assert.equal(u.y, 15.5, 'ohne Karte steht man wieder davor'); assert.match(T.e.gesagt.join(' '), /Ohne Zimmerkarte/);
  hin(T, 'savina.rezeption'); punkt(T, 'zimmer-p-rezeption-wi'); waehle(T, /Zimmerkarte ist weg/); const vor = T.e.sats; waehle(T, /Neue Karte bestellen/); T.welt.zu(); assert.equal(T.e.sats, vor - 300);
  T.vor(10); punkt(T, 'zimmer-p-rezeption-wi'); assert.ok(!kann(T, /abholen/)); assert.match(waehle(T, /fertig\?/), /Noch \d+ Minuten/); T.welt.zu();
  T.vor(11); assert.match(T.e.gesagt.join(' '), /neue Zimmerkarte ist fertig/); punkt(T, 'zimmer-p-rezeption-wi'); waehle(T, /abholen/); T.welt.zu(); assert.equal(K.hat(S(T), 'zimmerkarte'), 1);
  T.vor(60); hin(T, 'personal.fundbuero'); T.welt.punkt('zimmer-p-fundkarte'); assert.equal(K.hat(S(T), 'zimmer-altekarte'), 1, 'die alte ist gesperrt');
  hin(T, 'savina.rezeption'); punkt(T, 'zimmer-p-rezeption-wi'); const v2 = T.e.sats; waehle(T, /Alte Zimmerkarte/); assert.equal(T.e.sats, v2 + 300);
  // selbst aus dem Fundbüro geholt, bevor eine neue bestellt ist: Sie geht noch
  T.welt.zu(); verliereKarte(T.welt.kontext()); T.vor(30); hin(T, 'personal.fundbuero'); assert.equal(T.welt.punkt('zimmer-p-fundkarte'), null, 'noch nicht abgegeben'); T.vor(40); T.welt.punkt('zimmer-p-fundkarte'); assert.equal(K.hat(S(T), 'zimmerkarte'), 1); assert.equal(K.hat(S(T), 'zimmer-altekarte'), 0);
  // Betrunken verliert man sie von selbst, mit Kartenhülle nie
  const verliert = huelle => { const X = frisch(); hin(X, 'pool-palace'); X.welt.stelle({ werte: { pegel: 95 }, gib: huelle ? { 'zimmer-kartenhuelle': 1 } : {} }); for (let i = 0; i < 60; i++) { X.welt.stelle({ werte: { pegel: 95 } }); P.on.phase(X.welt.kontext({ l: { ...X.welt.lage, tag: X.welt.lage.tag + i } })); } return !K.hat(S(X), 'zimmerkarte'); };
  assert.deepEqual([verliert(false), verliert(true)], [true, false]);
  // ein befreundeter Engländer bringt sie zurück
  const Y = frisch(); Y.view('out', 60, 60); verliereKarte(Y.welt.kontext()); S(Y).ruf.englaender = 10; Y.vor(130); P.on.phase(Y.welt.kontext()); assert.equal(K.hat(S(Y), 'zimmerkarte'), 1);
});

test('Karte im Safe eingeschlossen: Man kommt noch durchs Zimmer und hinaus, aber nicht wieder hinein; der Page schließt auf', () => {
  const T = frisch(), v = hin(T, '@zimmer'); T.welt.stelle({ zeit: '12:00' });
  punkt(T, 'zimmer-safe'); waehle(T, /^2019$/); waehle(T, /Zimmerkarte einschließen/); T.welt.zu();
  v.u.x = 3.5; v.u.y = 19.5; T.welt.takt(16); v.u.y = 22.5; T.welt.takt(16); assert.equal(v.u.y, 22.5, 'drinnen bewegt man sich frei');
  v.u.y = 15.5; T.welt.takt(16); v.u.y = 17.5; T.welt.takt(16); assert.equal(v.u.y, 15.5, 'draußen bleibt draußen');
  hin(T, 'savina.rezeption'); punkt(T, 'zimmer-p-rezeption-wi'); waehle(T, /im Safe/); assert.equal(T.e.versetzt.at(-1).karte, 'wing-3000');
  const o = T.e.versetzt.at(-1), w = T.view('wing-3000', o.x + 0.5, o.y + 0.5); T.welt.takt(16); T.welt.takt(16); assert.ok(T.welt.kontext().orte.has('wing-3000.zimmer-3102') && w.u.x === o.x + 0.5, 'man steht im Zimmer');
});

test('Rezeption: Die Schlange füllt sich zu Stoßzeiten, wird bedient und leert sich; Anstehen führt an den Tresen, White Island ist leer', () => {
  const T = frisch(), v = hin(T, 'lobby-palace.rezeption'); T.welt.stelle({ zeit: '09:41' });
  const inReihe = () => { const W = T.welt.figuren; return W.figs.filter(f => f.def.id === 'zimmer-abreise').filter(f => { const p = F.stand(W, f, T.welt.lage); return p?.e?.schlange && !p.geht; }).length; };
  T.vor(1); const start = inReihe(); T.welt.stelle({ zeit: '10:12' }); const mitte = inReihe(); T.welt.stelle({ zeit: '11:15' }); const ende = inReihe();
  assert.ok(mitte > start && mitte >= 3 && ende === 0, `${start} → ${mitte} → ${ende}`);
  T.welt.stelle({ zeit: '05:40' }); T.welt.stelle({ zeit: '10:00' });
  assert.match(punkt(T, 'zimmer-p-rezeption').text, /Stoßzeit/); waehle(T, /Anstellen/); T.welt.weiter();
  if (!T.welt.akt) assert.fail('steht an');
  assert.equal(T.welt.pose?.art, 'steht'); laufe(T, 400, 250); assert.equal(T.welt.akt, null, 'dran'); assert.equal(T.welt.blatt?.art, 'rede'); assert.ok(kann(T, /beschweren/)); T.welt.zu();
  void v; T.welt.stelle({ zeit: '05:40' }); T.welt.stelle({ zeit: '10:00' });
  assert.match((punkt(T, 'zimmer-p-rezeption'), waehle(T, /White Island/)), /Aufzug fährt quer/); assert.equal(T.e.versetzt.at(-1).karte, 'savina');
  hin(T, 'savina.rezeption'); punkt(T, 'zimmer-p-rezeption-wi'); assert.ok(kann(T, /Auskunft/));
  // Reisebus ohne Reihe: eigene Aktivität
  hin(T, 'lobby-palace.rezeption'); T.welt.tun({ aktivitaet: 'zimmer-busschlange' }); laufe(T, 60, 250); assert.equal(T.welt.blatt?.name, 'Rezeption');
});

test('Beschwerden: Mit Beleg klappt es, das Haus zahlt; ohne Beleg wird man zum Nörgler, und die nächste Begrüßung klingt anders', () => {
  const T = frisch({ rng: () => 0.5 }); hin(T, 'savina.rezeption'); T.welt.stelle({ zeit: '14:00', flag: { 'zimmer-laerm': T.welt.lage.tag } });
  S(T).flags['zimmer-laerm'] = T.welt.lage.tag;
  punkt(T, 'zimmer-p-rezeption-wi'); waehle(T, /beschweren/); assert.match(waehle(T, /bis vier gesungen/), /Was darf es sein/); waehle(T, /goldenes Bändchen/); T.welt.zu();
  assert.equal(S(T).band, 'gold'); assert.ok(S(T).alben['zimmer-beschwerden']['zimmer-b-laerm'] != null); assert.ok(S(T).flags['zimmer-ruhe'], 'nächste Nacht ist Ruhe');
  const ruf = S(T).ruf.personal || 0; punkt(T, 'zimmer-p-rezeption-wi'); waehle(T, /beschweren/); assert.ok(!kann(T, /bis vier gesungen/), 'jede Beschwerde einmal am Tag'); waehle(T, /Prospekt war Sonne/); T.welt.zu();
  assert.equal(S(T).ruf.personal, ruf - 2); T.vor(1); assert.match(punkt(T, 'zimmer-p-rezeption-wi').text, /Formular/); waehle(T, /beschweren/); waehle(T, /hinauslehnt/); T.welt.zu();
  punkt(T, 'zimmer-p-rezeption-wi'); assert.ok(!kann(T, /beschweren/), 'dreimal am Tag, dann ist das Formular leer');
  // Zimmer nicht gemacht: Die Putzkolonne kommt wirklich
  const T2 = frisch({ rng: () => 0.1 }); hin(T2, 'savina.rezeption'); T2.welt.stelle({ zeit: '10:00', flag: { 'zimmer-ordnung': 20 } }); punkt(T2, 'zimmer-p-rezeption-wi'); waehle(T2, /beschweren/); waehle(T2, /wie gestern/); assert.ok(S(T2).flags['zimmer-ordnung'] >= 75);
});

test('Schlafen beendet den Tag: Weckruf, Late Checkout, Verschlafen, Lärm von nebenan, Postkarte und Rechnung wirken am nächsten Morgen', () => {
  const T = frisch(); hin(T, '@zimmer'); T.welt.stelle({ zeit: '12:00', werte: { erholung: 20 } });
  punkt(T, 'zimmer-bett'); assert.ok(!kann(T, /Schlafen bis morgen/), 'mittags noch nicht'); waehle(T, /Mittagsschlaf/); const e0 = S(T).werte.erholung; fertig(T); assert.ok(S(T).werte.erholung > e0 + 20);
  punkt(T, 'zimmer-telefon'); waehle(T, /Weckruf/); waehle(T, /06:45/); T.welt.zu();
  const tag = T.welt.lage.tag; schlafe(T); assert.deepEqual([T.welt.lage.tag, T.welt.lage.zeit], [tag + 1, '06:45']); assert.ok(S(T).buch.some(b => b.tag === tag + 1), 'das Tagebuch erzählt den Morgen');
  assert.ok(S(T).flags['zimmer-ordnung'] < 95, 'das Bett ist zerwühlt');
  hin(T, 'savina.rezeption'); T.welt.stelle({ zeit: '12:00' }); punkt(T, 'zimmer-p-rezeption-wi'); waehle(T, /um das Zimmer/); waehle(T, /Late Checkout/); T.welt.zu(); schlafe(T); assert.equal(T.welt.lage.zeit, '10:00'); assert.ok(!S(T).flags['zimmer-late'], 'gilt einmal');
  hin(T, 'savina.rezeption'); T.welt.stelle({ zeit: '12:00' }); punkt(T, 'zimmer-p-rezeption-wi'); waehle(T, /um das Zimmer/); waehle(T, /Weckruf abbestellen/); T.welt.zu();
  T.welt.stelle({ werte: { pegel: 75 } }); schlafe(T); assert.equal(T.welt.lage.zeit, '09:15', 'mit Pegel und ohne Weckruf verschläft man');
  // Postkarte: schreiben, abgeben, am nächsten Tag freut sich jemand
  T.welt.stelle({ zeit: '12:00', gib: { 'zimmer-postkarte': 1 }, werte: { pegel: 0 } }); hin(T, '@zimmer'); punkt(T, 'zimmer-balkontisch'); waehle(T, /Postkarte schreiben/); waehle(T, /Krämers/); T.welt.zu();
  hin(T, 'savina.rezeption'); punkt(T, 'zimmer-p-rezeption-wi'); waehle(T, /Postkarte abgeben/); T.welt.zu(); assert.ok(!S(T).ruf.kraemer); schlafe(T); assert.equal(S(T).ruf.kraemer, 2);
  // offene Rechnung: Umschlag unter der Tür
  const ruf = S(T).ruf.personal || 0; T.welt.stelle({ flag: { 'zimmer-rechnung': 3500 } }); schlafe(T); assert.ok((S(T).ruf.personal || 0) < ruf); hin(T, '@zimmer'); T.welt.stelle({ zeit: '12:00' }); T.welt.oeffneKarte('zimmer-service'); assert.ok(T.welt.blatt.posten.filter(p => p.sats).every(p => p.aus), 'kein Zimmerservice ohne Bezahlung');
  // Lärm: mit Ohrstöpseln schläft man besser
  const naechte = stoepsel => { const X = frisch(); if (stoepsel) X.welt.stelle({ gib: { 'zimmer-ohrstoepsel': 1 } }); let n = 0; for (let i = 0; i < 12; i++) { schlafe(X); n += S(X).flags['zimmer-laerm'] === X.welt.lage.tag; } return n; };
  assert.ok(naechte(false) > 0 && naechte(true) === 0);
});

test('Zimmer: Minibar leert sich und wird aufgefüllt, Rechnung; Safe mit Code schützt vor dem Filmriss; dreimal falsch sperrt ihn', () => {
  const T = frisch(); hin(T, '@zimmer'); T.welt.stelle({ zeit: '09:00' });
  kaufe(T, 'zimmer-minibar', 'zimmer-mb-bier'); kaufe(T, 'zimmer-minibar', 'zimmer-mb-bier'); assert.deepEqual([K.hat(S(T), 'dosenbier'), S(T).flags['zimmer-rechnung']], [2, 500]);
  T.welt.oeffneKarte('zimmer-minibar'); assert.ok(T.welt.blatt.posten.find(p => p.id === 'zimmer-mb-bier').aus, 'leer'); T.welt.zu();
  hin(T, 'lobby-palace'); T.welt.stelle({ zeit: '12:10' }); T.vor(1); hin(T, '@zimmer'); T.welt.oeffneKarte('zimmer-minibar'); assert.ok(!T.welt.blatt.posten.find(p => p.id === 'zimmer-mb-bier').aus, 'nach der Putzkolonne ist sie voll'); T.welt.zu();
  hin(T, 'savina.rezeption'); punkt(T, 'zimmer-p-rezeption-wi'); waehle(T, /um das Zimmer/); const v = T.e.sats; waehle(T, /Rechnung bezahlen/); T.welt.zu(); assert.equal(T.e.sats, v - 500); assert.ok(!S(T).flags['zimmer-rechnung']);
  // Safe
  hin(T, '@zimmer'); punkt(T, 'zimmer-safe'); waehle(T, /^4711$/); waehle(T, /2\.000 Sats einlegen/); T.welt.zu(); assert.equal(S(T).flags['zimmer-safe'], 2000);
  T.welt.stelle({ gib: { 'zimmer-schneekugel': 1 } }); punkt(T, 'zimmer-safe'); waehle(T, /^4711$/); waehle(T, /Wertsachen/); T.welt.zu(); assert.equal(K.hat(S(T), 'zimmer-schneekugel'), 0);
  const draussen = T.e.sats; T.welt.stelle({ werte: { pegel: 95 } }); schlafe(T); assert.ok(T.e.sats < draussen, 'Filmriss: eine Runde für alle'); assert.deepEqual([S(T).flags['zimmer-safe'], S(T).pakete.zimmer.safe['zimmer-schneekugel']], [2000, 1], 'im Safe liegt alles noch da');
  T.welt.stelle({ zeit: '12:00', werte: { pegel: 0 } });
  for (let i = 0; i < 3; i++) { punkt(T, 'zimmer-safe'); waehle(T, /^0815$/); T.welt.zu(); }
  punkt(T, 'zimmer-safe'); assert.match(T.welt.blatt.text, /gesperrt/); T.welt.zu();
  hin(T, 'savina.rezeption'); punkt(T, 'zimmer-p-rezeption-wi'); waehle(T, /Safe ist gesperrt/); waehle(T, /Haustechnik/); T.welt.zu(); hin(T, '@zimmer'); assert.match(punkt(T, 'zimmer-safe').text, /2000 Sats/, 'der Inhalt ist noch da'); waehle(T, /^1234$/); const w = T.e.sats; waehle(T, /Alle Sats/); assert.equal(T.e.sats, w + 2000);
});

test('Balkon: Aussicht je Wetter und Tageszeit, Handtuch trocknet und kommt gefaltet zurück; bei Sturm liegt es im Beet', () => {
  const T = frisch(); hin(T, '@zimmer'); T.welt.stelle({ zeit: '12:00' }); const texte = new Set();
  for (const [zeit, wetter] of [['06:00', 'schoen'], ['12:00', 'schoen'], ['16:00', 'schoen'], ['19:00', 'schoen'], ['22:00', 'schoen'], ['12:00', 'regen'], ['12:00', 'flut'], ['12:00', 'nachflut']]) { T.welt.stelle({ zeit, wetter }); texte.add(punkt(T, 'zimmer-balkon').text.replace(/Am Pool.*/, '')); T.welt.zu(); }
  assert.equal(texte.size, 8);
  T.welt.stelle({ zeit: '09:00', wetter: 'schoen' }); punkt(T, 'zimmer-balkon'); waehle(T, /Handtuch über/); T.welt.zu(); assert.equal(K.hat(S(T), 'handtuch'), 0); assert.ok(male(hin(T, '@zimmer')) && T.welt.punkt('zimmer-tuch-haengt') === null);
  hin(T, 'lobby-palace'); T.welt.stelle({ zeit: '12:10' }); T.vor(1); hin(T, '@zimmer'); punkt(T, 'zimmer-waschbecken'); waehle(T, /Frisches Handtuch/); T.welt.zu(); assert.equal(K.hat(S(T), 'handtuch'), 1);
  let weg = false; for (let i = 0; i < 12 && !weg; i++) { T.welt.stelle({ zeit: '06:00', wetter: 'schoen', flag: { 'zimmer-tuch-balkon': true } }); T.welt.stelle({ wetter: 'regen' }); T.vor(2); weg = !!S(T).flags['zimmer-tuch-unten']; T.welt.stelle({ zeit: '05:35' }); }
  assert.ok(weg, 'der Wind holt es'); T.welt.stelle({ wetter: 'schoen' }); T.view('out', 73, 118); const n = K.hat(S(T), 'handtuch'); T.welt.punkt('zimmer-tuch-unten'); assert.equal(K.hat(S(T), 'handtuch'), n + 1);
  setWetter('schoen');
});

test('Die Putzkolonne: Trinkgeld macht Ordnung, Ruf und Schokotaler; „Bitte nicht stören“ hält sie draußen, und das Zimmer verkommt sichtbar', () => {
  const T = frisch(); hin(T, '@zimmer'); T.welt.stelle({ zeit: '09:00', flag: { 'zimmer-ordnung': 25 } });
  T.vor(1); assert.ok(K.aktivVon(S(T)).includes('zimmer-chaos')); let b = male(hin(T, '@zimmer')); for (const z of ['haufen', 'tuete', 'koffer']) assert.ok(b.some(x => x.endsWith(`z-${z}.png`)), z);
  punkt(T, 'zimmer-bett'); for (let i = 0; i < 3; i++) { waehle(T, /Trinkgeld aufs Kissen/); punkt(T, 'zimmer-bett'); } T.welt.zu();
  hin(T, 'lobby-palace'); T.welt.stelle({ zeit: '12:10' }); T.vor(1); assert.ok(S(T).ruf.personal >= 3 && S(T).ruf.personal < 5); assert.ok(S(T).flags['zimmer-ordnung'] >= 90 && S(T).flags['zimmer-hupferl']);
  b = male(hin(T, '@zimmer')); assert.ok(!b.some(x => x.endsWith('z-haufen.png'))); punkt(T, 'zimmer-bett'); waehle(T, /Schokotaler/); T.welt.zu();
  punkt(T, 'zimmer-schild'); waehle(T, /hinhängen/); T.welt.zu(); hin(T, 'lobby-palace'); const tier = S(T).flags['zimmer-tier'];
  for (let i = 0; i < 3; i++) { T.welt.stelle({ zeit: '05:35' }); T.vor(1); T.welt.stelle({ zeit: '12:10' }); T.vor(1); }
  assert.equal(S(T).flags['zimmer-tier'], tier, 'kein neues Tier'); assert.equal(S(T).flags['zimmer-dnd-tage'], 3); hin(T, 'savina.rezeption'); assert.match(punkt(T, 'zimmer-p-rezeption-wi').text, /Wette laufen/);
  // im Zimmer klopft es erst, dann putzen sie um einen herum
  const T2 = frisch(); hin(T2, '@zimmer'); T2.welt.stelle({ zeit: '05:35' }); const um = putzZeit(T2.welt.lage.tag); T2.welt.stelle({ zeit: K.hhmm(um + 2) }); T2.vor(1); assert.match(T2.e.gesagt.join(' '), /Housekeeping/); T2.vor(62); assert.match(T2.e.gesagt.join(' '), /putzt um dich herum/);
});

test('Handtuch-Tiere: jeden Urlaubstag ein anderes, alle zwanzig sind unter ihrer Bedingung zu bekommen, Zerlegen hat Folgen, die Sammlung belohnt', () => {
  const T = frisch(), folge = []; hin(T, 'lobby-palace');
  for (let i = 0; i < 15; i++) { T.welt.stelle({ zeit: '05:35' }); T.vor(1); T.welt.stelle({ zeit: '12:10' }); T.vor(1); folge.push(S(T).flags['zimmer-tier']); }
  folge.forEach((t, i) => assert.ok(t && (!i || t !== folge[i - 1]), `Tag ${i}: ${folge[i - 1]} → ${t}`)); assert.ok(new Set(folge).size >= 7, folge.join(', '));
  // jedes Tier: es gibt einen Tag und eine Lage, in der es liegt; sein Hinweis stimmt
  const lagen = { affe: { tip: 200 }, herz: { tip: 300 }, pfau: { tip: 500 }, krake: { ruf: 6 }, dino: { ruf: 16 }, fledermaus: { flag: 'dnd-war' }, ente: { nass: true }, schwein: { ohne: 3 }, cool: { schrank: 'zimmer-sonnenbrille' }, brite: { schrank: 'dosenbier' }, rolle: { flag: 'tier-zorn' } };
  for (const Tier of TIERE) {
    const X = lagen[Tier.id] || {}; let da = false;
    for (let tag = 0; tag < 60 && !da; tag++) {
      const s = K.cleanStand({ pakete: { zimmer: { schrank: X.schrank ? { [X.schrank]: 1 } : {} } } }); s.ruf.personal = X.ruf || 0; if (X.tip) s.flags['zimmer-tip'] = X.tip; if (X.ohne) s.flags['zimmer-ohne-tip'] = X.ohne; if (X.flag) s.flags[`zimmer-${X.flag}`] = 1;
      da = tierFuer({ s, l: { tag, wt: tag % 7, wetter: { nass: !!X.nass } } }) === Tier.id;
    }
    assert.ok(da, `${Tier.name} liegt nie auf dem Bett`);
    hin(T, '@zimmer'); T.welt.stelle({ zeit: '09:00', flag: { 'zimmer-tier': Tier.id } }); const v = hin(T, '@zimmer'); assert.ok(male(v).includes(`art/${Tier.bild}.png`), `${Tier.id} ist zu sehen`);
    punkt(T, `zimmer-tier-${Tier.id}`); waehle(T, /Fotografieren/); T.welt.zu();
  }
  assert.equal(WOCHE.length, 7); assert.equal(K.albumStand(S(T), 'zimmer-tiere').n, 20); assert.equal(K.hat(S(T), 'zimmer-bademantel'), 1, 'Ehren-Falter');
  // zerlegt: Handtuch, Ärger, am nächsten Tag die beleidigte Rolle
  const ruf = S(T).ruf.personal, h = K.hat(S(T), 'handtuch'); T.welt.stelle({ flag: { 'zimmer-tier': 'hase' } }); S(T).tasche.handtuch = 1; void h; punkt(T, 'zimmer-tier-hase'); waehle(T, /Zerlegen/); T.welt.zu();
  assert.deepEqual([K.hat(S(T), 'handtuch'), S(T).ruf.personal, S(T).merk['gaeste-putzkolonne'].tier], [2, ruf - 2, 1]); hin(T, 'lobby-palace'); T.welt.stelle({ zeit: '05:35' }); T.vor(1); T.welt.stelle({ zeit: '12:10' }); T.vor(1); assert.equal(S(T).flags['zimmer-tier'], 'rolle');
});

test('Zentropia: Viktor kommt ohne Dusche nicht in die Sauna; das Drama vor der Dusche; danach geht es, aber nur, wenn er selbst dabei war', () => {
  const team = ['viktor', 'christian'], T = frisch({ team, rng: () => 0.99 }), v = T.view('spa', 26.5, 11.5), u = v.u; T.welt.stelle({ zeit: '12:00' }); T.welt.takt(16);
  const rein = () => { u.x = 25.5; u.y = 11.5; T.welt.takt(16); u.x = 29.5; u.y = 11.5; T.welt.takt(16); return u.x === 29.5; };
  assert.equal(rein(), false); assert.match(T.e.gesagt.join(' '), /Viktor kommt erst rein, wenn er geduscht hat/);
  T.welt.zu(); const w = hin(T, 'spa.umkleide', 2); punkt(T, 'zimmer-p-dusche#0'); assert.match(T.welt.blatt.text, /Viktor/); const laune = S(T).werte.laune; waehle(T, /vorrechnen/); T.welt.zu(); assert.ok(S(T).werte.laune < laune); assert.equal(S(T).flags['zimmer-viktor-nein'], 1); assert.equal(T.welt.akt, null);
  punkt(T, 'zimmer-p-dusche#0'); waehle(T, /reinschieben/); T.welt.zu(); assert.ok(S(T).werte.nass > 30, 'alle nass, nur er nicht');
  punkt(T, 'zimmer-p-dusche#0'); waehle(T, /Hildegard anrufen/); T.welt.weiter(); assert.ok(T.welt.akt, 'er geht'); fertig(T); assert.equal(S(T).zaehler['zimmer-viktor-dusche'], 1); assert.ok(S(T).zust['zimmer-geduscht'] > T.welt.lage.ms);
  void w; const x = T.view('spa', 25.5, 11.5); T.welt.takt(16); x.u.x = 29.5; T.welt.takt(16); assert.equal(x.u.x, 29.5, 'frisch geduscht kommt er hinein');
  // ohne Handtuch und in langer Hose bleibt die Sauna zu
  x.u.x = 25.5; T.welt.takt(16); T.welt.stelle({ gib: { 'zimmer-hose': 1 } }); T.welt.benutze('zimmer-hose'); x.u.x = 29.5; T.welt.takt(16); assert.equal(x.u.x, 25.5); T.welt.benutze('zimmer-hose'); K.nimm(S(T), 'handtuch', K.hat(S(T), 'handtuch')); x.u.x = 29.5; T.welt.takt(16); assert.equal(x.u.x, 25.5);
  // Dusche ohne Viktor zählt für ihn nicht
  const wer = ['christian'], T2 = frisch({ team: wer }); hin(T2, 'spa.umkleide'); T2.welt.stelle({ zeit: '12:00' }); punkt(T2, 'zimmer-p-dusche#1'); waehle(T2, /Duschen/); fertig(T2); T2.vor(1); assert.ok(S(T2).zust['zimmer-geduscht']); wer.push('viktor'); T2.vor(1); assert.ok(!S(T2).zust['zimmer-geduscht']);
});

test('Zentropia: Die Reihenfolge zählt. Duschen, schwitzen, abkühlen, ruhen macht tiefenentspannt; wer sie verwechselt, merkt es', () => {
  const T = frisch(); hin(T, 'spa.umkleide'); T.welt.stelle({ zeit: '12:00', werte: { erholung: 20 } });
  const mach = (ort, akt) => { hin(T, ort); T.welt.tun({ aktivitaet: akt }); assert.ok(T.welt.akt, `${akt}: ${T.e.gesagt.at(-1)}`); fertig(T); laufe(T, 0.2); };
  const an = z => K.aktivVon(S(T)).includes(z);
  T.welt.tun({ aktivitaet: 'zimmer-duschen' }); fertig(T); mach('spa.sauna', 'zimmer-sauna'); assert.ok(an('zimmer-aufgeheizt')); mach('spa.tauchbecken', 'zimmer-tauchen'); assert.ok(an('zimmer-abgekuehlt') && !an('zimmer-aufgeheizt')); mach('spa.ruheraum', 'zimmer-ruhen'); assert.ok(an('zimmer-tiefenentspannt') && !an('zimmer-abgekuehlt')); const gut = S(T).werte.erholung; assert.equal(S(T).zaehler['zimmer-saunagang'], 1);
  const X = frisch(); hin(X, 'spa.umkleide'); X.welt.stelle({ zeit: '12:00', werte: { erholung: 20 } }); X.welt.tun({ aktivitaet: 'zimmer-duschen' }); fertig(X); for (const [o, a] of [['spa.sauna', 'zimmer-sauna'], ['spa.sauna', 'zimmer-sauna'], ['spa.ruheraum', 'zimmer-ruhen']]) { hin(X, o); X.welt.tun({ aktivitaet: a }); fertig(X); laufe(X, 0.2); }
  assert.ok(K.aktivVon(S(X)).includes('zimmer-kreislauf')); assert.ok(S(X).werte.erholung < gut, `${S(X).werte.erholung} < ${gut}`); hin(X, 'spa.ruheraum'); kaufe(X, 'zimmer-teebar', 'zimmer-tee'); assert.ok(!S(X).zust['zimmer-kreislauf'], 'Tee hilft');
  // Straßenkleidung im Nassbereich: Der Saunameister kommt
  const Y = frisch(); Y.view('spa', 24.5, 15.5); Y.welt.stelle({ zeit: '12:00', gib: { 'zimmer-hose': 1 } }); Y.welt.benutze('zimmer-hose'); { const p = F.stand(Y.welt.figuren, F.figur(Y.welt.figuren, 'zimmer-saunameister'), Y.welt.lage); Y.view('spa', p.x, p.y + 1); } laufe(Y, 6); assert.equal(S(Y).zaehler['wache:zimmer-saunaregeln'], 1); assert.match(Y.welt.blatt?.text || '', /Straßenkleidung/); waehle(Y, /ziehe mich um/); Y.welt.zu();
  hin(Y, 'spa.umkleide'); punkt(Y, 'zimmer-p-spind#0'); waehle(Y, /Für das Spa/); Y.welt.zu(); assert.ok(!S(Y).an.beine); punkt(Y, 'zimmer-p-spind#0'); waehle(Y, /wieder anziehen/); assert.equal(S(Y).an.beine, 'zimmer-hose');
});

test('Anwendungen: Termin buchen, warten, geduscht erscheinen; jede wirkt anders; wer nicht kommt, zahlt trotzdem und wartet länger', () => {
  const T = frisch(); hin(T, 'spa.empfang'); T.welt.stelle({ zeit: '12:00', werte: { sonne: 80, erholung: 30 } }); const v = T.e.sats;
  T.welt.sprich('zimmer-empfang'); assert.match(waehle(T, /After-Sun-Packung buchen/), /Behandlungsraum 2/); T.welt.zu(); assert.equal(T.e.sats, v - 1200); const um = S(T).flags['zimmer-termin-um']; assert.ok(um > T.welt.lage.min + 10);
  hin(T, 'spa.behandlung-2'); assert.match(punkt(T, 'zimmer-p-liege-2').text, /Dein Termin ist um/); T.welt.zu(); T.welt.stelle({ zeit: K.hhmm(um) }); assert.match(punkt(T, 'zimmer-p-liege-2').text, /Erst duschen/); T.welt.zu();
  T.welt.tun({ aktivitaet: 'zimmer-duschen' }); fertig(T); hin(T, 'spa.behandlung-2'); punkt(T, 'zimmer-p-liege-2'); waehle(T, /Hinlegen/); fertig(T); assert.ok(S(T).werte.sonne < 45, 'der Sonnenbrand ist weg'); assert.ok(!S(T).flags['zimmer-termin-was']);
  const wirkt = ['massage', 'steine', 'gurke', 'kur'].map(a => JSON.stringify(P.aktivitaeten[`zimmer-a-${a}`].wirkt)); assert.equal(new Set(wirkt).size, 4);
  hin(T, 'spa.empfang'); T.welt.stelle({ zeit: '14:00' }); T.welt.sprich('zimmer-empfang'); waehle(T, /Massage buchen/); T.welt.zu(); const u2 = S(T).flags['zimmer-termin-um'], ruf = S(T).ruf.personal || 0; T.welt.stelle({ zeit: K.hhmm(u2 + 40) }); T.vor(1); assert.match(T.e.gesagt.join(' '), /Termin verpasst/); assert.equal(S(T).flags['zimmer-noshow'], 1); assert.equal(S(T).ruf.personal, ruf - 2);
  hin(T, 'spa.empfang'); T.welt.sprich('zimmer-empfang'); assert.match(T.welt.blatt.text, /Termine bucht und dann nicht kommt/);
});

test('Fitnessraum: Training macht fit und verschwitzt; zweimal Hanteln gibt am nächsten Tag Muskelkater, Dehnen hilft; der Aufguss und der Kurs sind Ereignisse', () => {
  const T = frisch({ rng: () => 0.01 }); hin(T, 'gym'); T.welt.stelle({ zeit: '12:00' });
  punkt(T, 'zimmer-p-laufband#0'); fertig(T); T.vor(1); assert.ok(K.aktivVon(S(T)).includes('zimmer-fit') && K.wahrnehmung(S(T)).tempo > 1);
  S(T).merk['familie-stefan'] = { ...S(T).merk['familie-stefan'], n: 1 }; punkt(T, 'zimmer-p-hantelbank#0'); waehle(T, /Stefans Methode/); T.welt.weiter(); fertig(T); assert.equal(S(T).merk['familie-stefan'].training, 2);
  schlafe(T); T.vor(1); assert.ok(K.aktivVon(S(T)).includes('zimmer-muskelkater')); T.welt.stelle({ zeit: '09:00' }); hin(T, 'gym.freihanteln'); T.welt.tun({ aktivitaet: 'zimmer-dehnen' }); fertig(T); T.vor(1); assert.ok(!K.aktivVon(S(T)).includes('zimmer-muskelkater'));
  assert.deepEqual(ereignisZeiten(K.REG.ereignisse.get('zimmer-aufguss'), 5).map(z => z.von), [660, 900, 1110]);
  hin(T, 'spa.umkleide'); T.welt.stelle({ zeit: '10:50' }); T.welt.tun({ aktivitaet: 'zimmer-duschen' }); fertig(T); T.welt.stelle({ zeit: '11:01' }); hin(T, 'spa.sauna'); T.welt.tun({ aktivitaet: 'zimmer-sauna' }); fertig(T); assert.ok(S(T).alben['zimmer-spa']['zimmer-s-aufguss'] != null);
  T.welt.stelle({ zeit: '17:31' }); hin(T, 'spa.spinning'); T.welt.tun({ aktivitaet: 'zimmer-spinning' }); fertig(T); assert.ok(S(T).alben['zimmer-spa']['zimmer-s-kurs'] != null);
});

test('Flure und Aufzug: fremde Türen bleiben zu, hinter manchen hört man etwas (alle zwölf Geräusche sind zu finden), der Aufzug fährt', () => {
  const T = frisch(), v = T.view('wing-3000', 7.5, 14.5); T.welt.stelle({ zeit: '12:00' }); T.welt.takt(16); v.u.y = 17.5; T.welt.takt(16); assert.equal(v.u.y, 14.5); assert.match(T.e.gesagt.join(' '), /nicht dein Zimmer/);
  for (let i = 0; i < 40 && K.albumStand(S(T), 'zimmer-flurfunk').n < 12; i++) { T.welt.stelle({ zeit: ['08:00', '12:00', '14:00', '16:00', '19:00', '21:00', '23:00'][i % 7] }); for (let n = 0; n < 16; n++) { punkt(T, `zimmer-tuer-3000#${n}`); T.welt.zu(); } }
  assert.equal(K.albumStand(S(T), 'zimmer-flurfunk').n, 12);
  punkt(T, 'zimmer-aufzug-3000'); waehle(T, /Lobby/); assert.equal(T.e.versetzt.at(-1).karte, 'lobby-palace');
});

test('Jeder Punkt lässt sich in der Welt öffnen, jede Figur ist da und spricht, der Gepäckwagen fährt; alles zeichnet ohne Fehler', () => {
  const T = frisch(); T.view('out', 60, 60);
  T.welt.stelle({ zeit: '12:00', flag: { 'zimmer-karte-weg': 1, 'zimmer-tuch-unten': 1, 'zimmer-tuch-balkon': 1 } });
  S(T).pakete.zimmer.stoff = { 'zimmer-hemd': { n: 80, o: 'leine' }, 'zimmer-hose': { o: 'paket' }, 'zimmer-schuhe': { o: 'beet' } }; // stoff.js: Leine, Paket und Beet sind nur mit Wäsche da
  for (const p of P.punkte) {
    if (p.passiv) continue;
    const ort = p.ort || p.karte, id = p.jede ? `${p.id}#0` : p.id;
    if (/^zimmer-tier-/.test(p.id)) T.welt.stelle({ flag: { 'zimmer-tier': p.id.slice(12) } });
    if (ort === 'out') T.view('out', 73, 118); else hin(T, ort);
    if (p.wenn?.zeit) T.welt.stelle({ zeit: p.wenn.zeit[0] }); // der Schlafplatz im Sand ist erst abends da
    const n = T.e.gesagt.length, vor = JSON.stringify(S(T)); T.welt.zu(); T.welt.punkt(id);
    assert.ok(T.welt.blatt || T.welt.akt || T.e.gesagt.length > n || JSON.stringify(S(T)) !== vor, `Punkt ${id} tut nichts`);
    if (T.welt.akt) T.welt.aktKnopf('ab'); T.welt.zu();
  }
  for (const f of P.figuren) { const e = f.tag.find(x => !x.weg), ort = e.ort || e.runde?.[0] || 'lobby-palace.rezeption'; hin(T, ort); T.welt.stelle({ zeit: K.hhmm(K.minuten(e.von) + 15) }); const b = T.welt.sprich(f.id); assert.ok(b?.art === 'rede' && b.text.length > 3, f.id); male(hin(T, ort, 2)); T.welt.zu(); assert.ok(f.nah?.length && f.rede?.length, f.id); }
  const v = hin(T, 'lobby-palace.eingang'); T.welt.stelle({ zeit: '12:30' }); assert.equal(T.welt.steigEin('zimmer-gepaeckwagen'), true); assert.ok(v.st.speedMult > 1 || (T.welt.takt(16), v.st.speedMult > 1)); assert.equal(T.welt.steigAus(), true); assert.equal(S(T).zaehler['zimmer-wagenfahrt'], 1);
});

test('Wetterkanal: Der nächste Guss stimmt mit dem Schauerplan der Welt überein; der Spielstand des Pakets hält Müll aus', () => {
  const tag = 20000, d = new Date(Date.UTC(2024, 9, 4)), plan = showers(tag);
  if (plan.length) { const real = plan[0].at - 30 * 60_000 + tag * 86_400_000 + d.getTimezoneOffset() * 60_000; if (plan[0].at > 30 * 60_000) assert.match(wetterbericht({ l: { ms: real, vor: 0, wetter: {} } }), /etwa 6 Urlaubsstunden/); }
  const c = P.clean({ schrank: { 'zimmer-hose': 2, quatsch: 3, 'zimmer-hemd': 'x' }, safe: 7, spind: { beine: 'zimmer-hose', nase: 'zimmer-hose' }, bar: { 'zimmer-mb-bier': 99 }, tag: 'x' });
  assert.deepEqual(c, { schrank: { 'zimmer-hose': 2 }, safe: {}, spind: { '*': { beine: 'zimmer-hose' } }, an: {}, bar: { 'zimmer-mb-bier': 9 }, tag: -1 });
});

test('Notausgang (welt.js anFigur, view.js geist): Kleidung, Sonnenbrand und Bändchen stehen für die Ansicht einzeln bereit, damit das durchscheinende Gesicht sie nicht zudeckt', async () => {
  const { readFileSync } = await import('node:fs'), T = frisch(), v = hin(T, '@zimmer'), bilder = []; T.welt.stelle({ gib: { 'zimmer-sombrero': 1 }, werte: { sonne: 90 } }); T.welt.takt(16);
  v.img = src => { bilder.push(src); return { width: 64 }; };
  const zeichne = () => { let n = 0; const g = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => { n++; }), set: (t, k, x) => { t[k] = x; return true; } }); v.ebene.anFigur(g, v.u, 0); return n; };
  const nackt = zeichne(); assert.ok(nackt > 0 && !bilder.length, 'Sonnenbrand und Bändchen'); T.welt.benutze('zimmer-sombrero'); assert.equal(zeichne(), nackt + 1); assert.ok(bilder.includes('art/ibiza-welt/zimmer/k-sombrero.png'));
  assert.match(readFileSync(new URL('../../js/quest/view.js', import.meta.url), 'utf8'), /if \(welt\?\.anFigur\) geist\(u\); else faceFrame/, 'ohne Weltebene bleibt alles beim Alten');
});
