// Punkt 17: Strand. Verkäufer mit Runde, Handeln, Nutzen und Reinfall, Streife; Michas Stand (kaufen, helfen, verpfeifen); Boote mieten,
// fahren, zurückgeben, zu spät, kentern, Orte nur vom Wasser aus; Flagge, Schwimmen, Quallen, Volleyball, Sandburg, Muscheln, Strandclubs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { ereignisZeiten } from '../../js/ibiza/uhr.js';
import { setzeWind } from '../../js/ibiza/wind.js';
import strand from '../../js/ibiza/strand/index.js';
import { frisch, laufe, micha, waehle } from './strand-hilfe.mjs';
import { ohneZufall } from './hilfe.mjs';
ohneZufall('weltlauf'); // gewöhnliche Tage: Stromausfall, Alarm und Streik prüft weltlauf selbst

const HAENDLER = ['brillenmann', 'tuchfrau', 'obstmann', 'masseurin', 'zopffrau', 'luftmann'].map(x => `strand-${x}`);
const wo = (T, id) => { const p = F.stand(T.welt.figuren, F.figur(T.welt.figuren, id), T.welt.lage); return p && { ort: p.e?.ort, x: p.x, y: p.y, geht: !!p.geht, tut: p.e?.tut, karte: p.karte, e: p.e }; };
const album = (T, a) => Object.keys(T.welt.stand.alben[a] || {}), aktiv = T => K.aktivVon(T.welt.stand);
const ruhig = (T, zeit, tag) => { for (let i = 0; i < 40; i++) { T.welt.stelle({ zeit, tag }); if (!T.welt.lage.ereignisse.some(e => ['strand-streife', 'strand-quallen'].includes(e))) return; T.welt.stelle({ zeit: '04:50' }); T.vor(20); } throw new Error('kein ruhiger Tag'); };

test('Verkäufer ziehen ihre Runde über die Verkaufsstellen des ganzen Strands; bei Regen verkauft einer Schirme an der Vorfahrt, die anderen sind weg', () => {
  const T = frisch(); T.view('out', 60, 190); T.welt.stelle({ zeit: '10:00', tag: 'mo' });
  const orte = Object.fromEntries(HAENDLER.map(h => [h, new Set()]));
  for (let i = 0; i < 47; i++) { T.vor(10); for (const h of HAENDLER) { const p = wo(T, h); if (p && !p.geht) orte[h].add(p.ort); } }
  for (const h of HAENDLER) assert.ok(orte[h].size >= 4, `${h}: ${[...orte[h]]}`);
  T.welt.stelle({ zeit: '19:00' }); laufe(T, 10); assert.ok(HAENDLER.every(h => !wo(T, h)), 'abends ist Schluss');
  const R = frisch({ wetter: 'regen' }); R.view('out', 60, 60); R.welt.stelle({ zeit: '12:00', tag: 'mo' }); R.vor(5);
  assert.deepEqual(HAENDLER.filter(h => wo(R, h)), ['strand-brillenmann']); assert.equal(wo(R, 'strand-brillenmann').ort, 'vorfahrt-palace');
  assert.ok(R.welt.sprich('strand-brillenmann').wahl.some(o => /^Regenschirm/.test(o.text)));
});

test('Handeln: voller Preis, halber, Weggehen-Trick; zu dreist beleidigt ihn bis zum Dosenbier; die Brille hat Nutzen und zerfällt nachts; Umtausch', () => {
  let u = 0; const T = frisch({ rng: () => u }); T.view('out', 60, 190); T.welt.stelle({ zeit: '10:30', tag: 'mo' }); T.vor(1);
  const zu = () => T.welt.zu(), R = 'strand-brillenmann';
  let s0 = T.e.sats; T.welt.sprich(R); waehle(T, 'Designerbrille'); waehle(T, 'Kaufen'); zu(); assert.equal(s0 - T.e.sats, 400);
  assert.ok(K.traegt(T.welt.stand, { tag: 'sonnenbrille' }), 'aufgesetzt: gilt überall als Sonnenbrille'); assert.deepEqual(album(T, 'strand-basar'), ['strand-b-brille']);
  s0 = T.e.sats; T.welt.sprich(R); waehle(T, 'Taucheruhr'); waehle(T, 'Die Hälfte!'); waehle(T, 'Nehmen'); zu(); assert.equal(s0 - T.e.sats, 450, 'halber Preis');
  s0 = T.e.sats; T.welt.sprich('strand-luftmann'); waehle(T, 'Luftmatratze'); waehle(T, 'Kopf schütteln'); waehle(T, 'Nehmen'); zu(); assert.equal(s0 - T.e.sats, 150, 'er läuft hinterher');
  for (let i = 0; i < 2; i++) { u = 0; T.welt.sprich('strand-tuchfrau'); waehle(T, 'Wickeltuch'); waehle(T, 'Die Hälfte!'); u = 0.99; waehle(T, 'Noch weniger'); zu(); }
  assert.match(T.welt.sprich('strand-tuchfrau').text, /Für dich heute nicht/); T.welt.stand.tasche.dosenbier = 1; zu(); T.welt.sprich('strand-tuchfrau'); waehle(T, 'Dosenbier'); zu(); assert.ok(!/heute nicht/.test(T.welt.sprich('strand-tuchfrau').text)); zu();
  for (let i = 0; i < 14 && !T.welt.stand.tasche['strand-brille-kaputt']; i++) { T.welt.stelle({ zeit: '04:50' }); T.vor(20); } // nach ein paar Nächten zerfällt sie
  assert.equal(T.welt.stand.tasche['strand-brille-kaputt'], 1); T.welt.stelle({ zeit: '10:30' }); T.vor(1); u = 0;
  assert.match(T.welt.sprich(R).text, /Monokel/); waehle(T, 'Umtausch'); zu(); assert.ok(T.welt.stand.tasche['strand-brille'] === 1 && !T.welt.stand.tasche['strand-brille-kaputt']);
});

test('Ware wirkt weiter: Wickeltuch gilt als lange Hose und färbt nass ab, Zöpfe halten Tage und fallen dann aus, Melone kann von gestern sein, Aloe hilft', () => {
  let u = 0; const T = frisch({ rng: () => u, sats: 20000 }); T.view('out', 60, 190); T.welt.stelle({ zeit: '10:30', tag: 'mo' }); T.vor(1);
  const kauf = (h, w) => { T.welt.sprich(h); waehle(T, w); waehle(T, 'Kaufen'); T.welt.zu(); T.welt.takt(16); };
  kauf('strand-tuchfrau', 'Wickeltuch'); assert.ok(K.traegt(T.welt.stand, { tag: 'lange-hose' }), 'öffnet jede Tür mit Dresscode');
  T.welt.stelle({ werte: { nass: 90 } }); assert.ok(aktiv(T).includes('strand-abgefaerbt')); assert.match(T.welt.sprich('strand-tuchfrau').text, /Blaue Beine/); T.welt.zu(); T.welt.stelle({ werte: { nass: 0 } });
  kauf('strand-zopffrau', 'Zöpfe'); assert.ok(aktiv(T).includes('strand-zoepfe'));
  for (let i = 0; i < 2; i++) { T.welt.stelle({ zeit: '04:50' }); T.vor(20); } assert.ok(aktiv(T).includes('strand-zoepfe'), 'am dritten Tag noch da');
  T.welt.stelle({ zeit: '04:50' }); T.vor(20); assert.ok(!aktiv(T).includes('strand-zoepfe'), 'danach ausgefallen');
  T.welt.stelle({ zeit: '10:30' }); T.vor(1); kauf('strand-obstmann', 'Melone'); assert.ok(aktiv(T).includes('strand-magen'), 'die war von gestern');
  T.welt.stelle({ werte: { sonne: 95 } }); T.welt.takt(16); kauf('strand-masseurin', 'Aloe'); assert.ok(T.welt.stand.werte.sonne < 65);
  T.welt.sprich('strand-masseurin'); waehle(T, 'Rückenmassage'); waehle(T, 'Kaufen'); T.welt.weiter(); assert.equal(T.welt.pose?.art, 'liegt'); laufe(T, 9); assert.ok(aktiv(T).includes('strand-geschmeidig'));
});

test('Streife: die Verkäufer liegen unter Handtüchern, die Streife geht die Stellen ab; decken macht Freunde bei allen, verpfeifen verdirbt es', () => {
  const T = frisch({ rng: () => 0 }); T.view('out', 88, 180); T.welt.stelle({ ereignis: 'strand-streife' }); T.vor(12);
  assert.ok(T.e.gesagt.some(x => /alle Handtücher/.test(x)));
  assert.ok(HAENDLER.every(h => { const p = wo(T, h); return p.e.als?.form === 'handtuch' && ['volleyball', 'strand-beachouse', 'strand-tanit'].includes(p.ort); }), 'nur Handtücher zu sehen');
  assert.equal(wo(T, 'strand-streifengang').tut, 'geht Streife');
  T.welt.sprich('strand-obstmann'); waehle(T, 'Dazulegen'); T.welt.zu();
  T.vor(40); assert.ok(T.welt.sprich('strand-zopffrau').wahl.some(o => /Freundschaftspreis/.test(o.text)), 'auch die anderen wissen es'); T.welt.zu();
  const V = frisch({ rng: () => 0 }); V.view('out', 88, 180); V.welt.stelle({ ereignis: 'strand-streife' }); V.vor(12); V.welt.sprich('strand-luftmann'); waehle(V, 'Der Streife winken'); V.welt.zu(); V.vor(40);
  assert.match(V.welt.sprich('strand-luftmann').text, /heute nicht/);
});

test('Michas Stand liegt neben Micha, Kundschaft steht an; kaufen füllt den Katalog, Standdienst bringt Sats, die gute Ware gibt es nur für Helfer', () => {
  micha();
  const T = frisch({ rng: () => 0 }), v = T.view('out', 43, 194); ruhig(T, '15:35', 'mo'); T.vor(2);
  const p = K.stellen('strand-palace', 'handtuch').find((_, i) => T.welt.kontext().besetzt('strand-palace', 'handtuch', i)?.id === 'familie-micha');
  T.welt.takt(1100); const b = T.welt.punkt('strand-michas-stand'); assert.ok(b && b.gesicht === 'micha' && /PC Sale/.test(b.text));
  const at = K.REG.punkte.get('strand-michas-stand').at; assert.ok(p && Math.hypot(at[0] + 0.5 - p[0], at[1] + 0.5 - p[1]) < 1.3, 'direkt neben ihm');
  assert.ok(T.welt.figuren.figs.some(f => f.def.id === 'strand-kundschaft' && wo(T, f.id)?.tut === 'steht bei Micha an'), 'Kundschaft steht an');
  waehle(T, 'Zeig, was du hast'); if (T.welt.blatt?.dann) T.welt.weiter(); assert.equal(T.welt.blatt.art, 'karte'); assert.ok(T.welt.blatt.posten.find(q => q.id === 'strand-m-unterm').aus, 'die unterm Handtuch gibt es nicht für jeden');
  const s0 = T.e.sats; T.welt.bestelle('strand-m-schanze'); T.welt.takt(40_000); assert.equal(s0 - T.e.sats, 300); assert.ok(album(T, 'strand-katalog').includes('strand-m-schanze') && T.welt.stand.merk['familie-hildegard'].video === 1); T.welt.zu();
  v.u.x = 43.5; v.u.y = 194.5; T.welt.takt(16); const s1 = T.e.sats; T.welt.punkt('strand-michas-stand'); waehle(T, 'Ich pass'); if (T.welt.blatt?.dann) T.welt.weiter(); laufe(T, 12); assert.equal(T.e.sats - s1, 250, 'Standdienst');
  T.welt.stand.merk['familie-micha'].gedeckt = 1; T.welt.punkt('strand-michas-stand'); assert.match(T.welt.blatt.text, /immer was unterm Handtuch/); waehle(T, 'Zeig'); if (T.welt.blatt?.dann) T.welt.weiter(); assert.ok(!T.welt.blatt.posten.find(q => q.id === 'strand-m-unterm').aus);
});

test('Nachschub: Karton von der Strandzufahrt an der Security vorbei; erwischt ist er weg', () => {
  micha();
  const T = frisch({ rng: () => 0 }), v = T.view('out', 43, 194); ruhig(T, '15:20', 'di'); T.vor(1); T.welt.takt(1100);
  T.welt.punkt('strand-michas-stand'); waehle(T, 'Kann ich helfen'); T.welt.zu(); v.u.x = 117.5; v.u.y = 133.5; T.welt.takt(1100);
  T.welt.punkt('strand-karton'); waehle(T, 'Zum Strand tragen'); if (T.welt.blatt?.dann) T.welt.weiter(); assert.equal(T.welt.akt.form, 'weg'); T.welt.takt(16);
  assert.ok(v.st.speedMult < 0.95, 'der Karton ist schwer'); const s0 = T.e.sats; v.u.x = 50.5; v.u.y = 185.5; T.welt.takt(16); T.welt.takt(16);
  assert.ok(T.e.sats === s0 + 400 && T.welt.stand.merk['familie-micha'].geholfen === 1 && T.welt.stand.ruf.familie >= 4);
  const E = frisch(), e = E.view('out', 117, 133); ruhig(E, '15:20', 'di'); E.vor(1); E.welt.tun({ aktivitaet: 'strand-nachschub' }); const w = wo(E, 'strand-streifengang'); e.u.x = w.x + 1; e.u.y = w.y + 1; E.welt.takt(16); E.welt.takt(16);
  assert.ok(E.welt.stand.zaehler['akt:strand-nachschub'] == null && E.welt.stand.ruf.personal === -4 && !E.welt.akt);
});

test('Verpfeifen: Sats und Ruf, der Stand ist heute zu, morgen ist Micha sauer, bis man es gutmacht; bei der Streife decken bringt ihn auf die eigene Seite', () => {
  micha();
  const T = frisch({ rng: () => 0 }); T.view('out', 43, 194); ruhig(T, '15:30', 'mi'); T.vor(2); T.welt.takt(1100); const s0 = T.e.sats;
  T.welt.sprich('strand-streifengang'); waehle(T, 'Der da'); T.welt.zu(); T.welt.takt(1100);
  assert.ok(T.e.sats === s0 + 300 && T.welt.stand.ruf.familie === -8 && T.welt.stand.merk['familie-micha'].verpfiffen === 1); assert.equal(T.welt.punkt('strand-michas-stand'), null, 'der Stand ist zu');
  T.welt.stelle({ zeit: '04:50' }); T.vor(20); ruhig(T, '15:30', 'fr'); T.vor(2); T.welt.takt(1100);
  assert.match(T.welt.punkt('strand-michas-stand').text, /Wer|wusste|Einer/); T.welt.stand.tasche.dosenbier = 2; T.welt.zu(); T.welt.punkt('strand-michas-stand'); waehle(T, 'Zwei Dosenbier'); T.welt.zu();
  assert.match(T.welt.punkt('strand-michas-stand').text, /PC Sale|Stammkunde/); T.welt.zu();
  const S = frisch({ rng: () => 0 }), Ev = K.REG.ereignisse.get('strand-streife'); S.view('out', 43, 194); let da = false;
  for (let i = 0; i < 60 && !da; i++) { S.welt.stelle({ ereignis: 'strand-streife' }); S.vor(2); da = S.welt.lage.min > 905 && S.welt.lage.min < 1010; } assert.ok(da && ereignisZeiten(Ev, S.welt.lage.tag).length, 'Streife am Nachmittag');
  S.welt.takt(1100); assert.match(S.welt.punkt('strand-micha-streife').text, /Tu so, als wär ich Hildegard/); waehle(S, 'Davorstellen'); assert.ok(S.welt.stand.tasche['strand-scheibe'] === 1 && S.welt.stand.merk['familie-micha'].gedeckt === 1);
});

const mieten = (T, art, pfand) => { T.welt.sprich('strand-verleiher'); waehle(T, art); waehle(T, pfand); T.welt.zu(); };
test('Tretboot: ohne Miete angekettet; mieten mit Pfand, einsteigen, fahren, pünktlich zurück, Pfand; auf dem Wasser verbrennt man schneller', () => {
  const T = frisch({ rng: () => 0.9 }), v = T.view('out', 99, 189, 3); ruhig(T, '11:05', 'mo'); T.vor(1);
  T.welt.tun({ fahrzeug: 'strand-tretboot' }); assert.ok(!T.welt.blatt.ok && /Pepe/.test(T.welt.blatt.text)); assert.equal(T.welt.steigEin(), false); T.welt.zu();
  mieten(T, 'Tretboot', '200 Sats Pfand'); assert.equal(T.e.sats, 4600);
  T.welt.tun({ fahrzeug: 'strand-tretboot' }); assert.ok(T.welt.blatt.ok && /Minuten auf der Uhr/.test(T.welt.blatt.text)); assert.equal(T.welt.steigEin(), true); T.welt.takt(16);
  assert.ok(T.welt.stand.in === 'strand-tretboot' && [...v.st.walk].join('') === 'W', 'nur Wasser ist befahrbar'); assert.ok(v.st.units.every(q => q.x === v.u.x));
  const sonne = T.welt.stand.werte.sonne; v.u.x = 100.5; v.u.y = 210.5; T.vor(20); const land = frisch(), l = land.view('out', 100, 189); ruhig(land, '11:05', 'mo'); land.vor(1); const s2 = land.welt.stand.werte.sonne; land.vor(20);
  assert.ok(T.welt.stand.werte.sonne - sonne > (land.welt.stand.werte.sonne - s2) * 1.6 && l, 'das Wasser spiegelt');
  assert.equal(T.welt.steigAus(), false, 'mitten auf dem Meer steigt man nicht aus');
  v.u.x = 99.5; v.u.y = 192.5; T.welt.takt(16); assert.equal(T.welt.steigAus(), true); T.welt.takt(16);
  assert.ok(T.welt.stand.in === null && T.e.sats === 4800 && !T.welt.stand.flags['strand-boot'] && T.welt.stand.merk['strand-verleiher'].puenktlich === 1, 'zurück an der Station: Pfand zurück');
});

test('Zu spät zurück kostet; gar nicht zurück wird abgeschleppt; Zimmerkarte als Pfand ist dann weg; Pepe merkt es sich', () => {
  const T = frisch({ rng: () => 0.9 }), v = T.view('out', 99, 189); ruhig(T, '09:10', 'di'); T.vor(1); mieten(T, 'Tretboot', '200 Sats Pfand'); T.welt.steigEin('strand-tretboot'); v.u.x = 100.5; v.u.y = 200.5;
  T.vor(52); assert.ok(T.e.gesagt.some(x => /Noch zehn Minuten/.test(x)) && T.e.toene.includes('pfeifen')); T.vor(25); v.u.x = 99.5; v.u.y = 192.5; T.welt.takt(16); const s0 = T.e.sats; T.welt.steigAus();
  assert.equal(T.e.sats, s0 + 200 - 120); assert.equal(T.welt.stand.merk['strand-verleiher'].spaet, 1); assert.match(T.welt.sprich('strand-verleiher').text, /Heute mit Uhr/); T.welt.zu();
  const A = frisch({ rng: () => 0.9 }), a = A.view('out', 99, 189); ruhig(A, '09:10', 'di'); A.vor(1); mieten(A, 'Tretboot', 'Zimmerkarte'); assert.ok(!A.welt.stand.tasche.zimmerkarte); A.welt.steigEin('strand-tretboot'); a.u.x = 60.5; a.u.y = 212.5;
  A.vor(60); A.vor(30); A.vor(30); A.vor(2);
  assert.ok(A.welt.stand.zaehler['strand-abgeschleppt'] === 1 && A.welt.stand.in === null && A.welt.figuren.N.G.out.frei(a.u.x, a.u.y) && !A.welt.stand.tasche.zimmerkarte && !A.welt.stand.fzg['strand-tretboot'], 'an Land gesetzt, Karte weg, Boot an der Station');
});

test('Kentern: die Welle vom Bananenboot wirft um, die Gruppe liegt nass am Strand, das Boot treibt, Pepe will eine Lösung; Bergen stellt es zurück', () => {
  const T = frisch({ rng: () => 0.2 }), v = T.view('out', 99, 189); let z = 0; do { T.welt.stelle({ ereignis: 'strand-bananenboot' }); } while (T.welt.lage.min > 1000 && z++ < 5);
  T.welt.stelle({ zeit: '11:30' }); T.vor(1); mieten(T, 'Kajak', '200 Sats'); assert.equal(T.welt.steigEin('strand-kajak'), true); v.u.x = 110.5; v.u.y = 205.5; T.welt.takt(16);
  T.vor(22); const L = T.welt.stand;
  assert.ok(L.zaehler['strand-gekentert'] === 1 && L.in === null && L.werte.nass > 60 && T.welt.figuren.N.G.out.frei(v.u.x, v.u.y), 'an den Strand gespült'); T.vor(2);
  assert.ok(L.flags['strand-boot-weg'] === 'kajak' && L.fzg['strand-kajak'] && !L.flags['strand-boot'] && album(T, 'strand-logbuch').includes('strand-l-gekentert'));
  assert.match(T.welt.sprich('strand-verleiher').text, /Kiel oben/); waehle(T, 'Hinschwimmen'); T.welt.zu(); assert.ok(!L.flags['strand-boot-weg'] && !L.fzg['strand-kajak']);
});

test('Nur vom Wasser aus: Badeinsel mit Gavin, Boje, Fischer, Riff, Sandbank, ganz weit draußen, Flaschenpost mit Schatz am Oststrand; dafür gibt es die Kapitänsmütze', () => {
  let u = 0; const T = frisch({ rng: () => u }), v = T.view('out', 99, 189); T.welt.stelle({ zeit: '10:00', tag: 'mo', gib: { dosenbier: 3 } }); T.vor(1);
  assert.equal(T.welt.punkt('strand-see-insel'), null, 'vom Land aus nur zu sehen'); mieten(T, 'Tretboot', '200 Sats Pfand'); T.welt.steigEin('strand-tretboot');
  const G = T.welt.figuren.N.G.out, hin = id => { const P = K.REG.punkte.get(id), a = Array.isArray(P.at[0]) ? P.at[Math.floor(K.rnd(T.welt.lage.tag, K.hashStr(id)) * P.at.length)] : P.at; assert.ok(G.wasser(a[0], a[1]), `${id} liegt im Wasser`); v.u.x = a[0] + 0.5; v.u.y = a[1] + 0.5; T.welt.takt(16); const b = T.welt.punkt(id); assert.ok(b, id); return b; };
  hin('strand-see-insel'); waehle(T, 'Ein Dosenbier als Visum'); T.welt.zu(); assert.match(hin('strand-see-insel').text, /Botschafter/); waehle(T, 'Anlegen'); if (T.welt.blatt?.dann) T.welt.weiter(); assert.equal(T.welt.pose.art, 'liegt'); laufe(T, 10); assert.equal(T.welt.stand.in, 'strand-tretboot', 'danach sitzt man wieder im Boot');
  hin('strand-see-boje'); waehle(T, 'Läuten'); T.welt.zu(); hin('strand-see-fischer'); waehle(T, 'Dosenbier gegen Fisch'); T.welt.zu(); hin('strand-see-sandbank'); waehle(T, 'Muscheln'); T.welt.zu(); hin('strand-see-kueste'); waehle(T, 'Aufs Hotel'); T.welt.zu();
  assert.ok(T.welt.stand.tasche['strand-muetze'] === 1, 'fünf Einträge: Mütze'); hin('strand-see-riff'); waehle(T, 'Reinspringen'); if (T.welt.blatt?.dann) T.welt.weiter(); laufe(T, 8); hin('strand-see-post'); waehle(T, 'Zettel umdrehen'); T.welt.zu();
  v.u.x = 99.5; v.u.y = 192.5; T.welt.takt(16); T.welt.steigAus(); T.welt.takt(1100); const s0 = T.e.sats; T.welt.punkt('strand-kreuz'); waehle(T, 'Tief graben'); T.welt.zu(); assert.equal(T.e.sats, s0 + 700 + 1500, 'der Schatz und die Belohnung fürs volle Logbuch');
  assert.equal(album(T, 'strand-logbuch').length, 8); T.welt.benutze('strand-muetze'); T.welt.sprich('strand-verleiher'); waehle(T, 'Tretboot'); assert.ok(T.welt.blatt.wahl.some(o => /ich bin Kapitän/.test(o.text)));
  // der Fisch ist im Beachouse ein Bett wert
  T.welt.zu(); T.welt.sprich('strand-gastgeber-beachouse'); v.u.x = 110.5; v.u.y = 175.5; T.welt.takt(16); T.welt.sprich('strand-gastgeber-beachouse'); waehle(T, 'Bett gegen Fisch'); T.welt.weiter(); laufe(T, 10); assert.ok(aktiv(T).includes('strand-clubgefuehl'));
});

test('Luftmatratze treibt ab; Regen auf dem Wasser wirft um', () => {
  setzeWind({ art: 1, r: 0 }); // leichter Wind aus Westen
  const T = frisch({ rng: () => 0.01 }), v = T.view('out', 57, 196); ruhig(T, '12:30', 'mo'); T.welt.stelle({ gib: { 'strand-matratze': 1 } }); T.vor(1); assert.equal(T.welt.steigEin('strand-luftmatratze'), true); T.vor(3); T.vor(1);
  assert.ok(T.welt.stand.zaehler['strand-abgetrieben'] === 1 && v.u.x > 170, 'aufgewacht am Oststrand'); setzeWind(null);
  const R = frisch({ rng: () => 0.05 }), r = R.view('out', 99, 189); ruhig(R, '12:30', 'mo'); R.vor(1); mieten(R, 'Tretboot', '200 Sats'); R.welt.steigEin('strand-tretboot'); r.u.x = 100.5; r.u.y = 205.5; R.welt.stelle({ wetter: 'regen' }); R.vor(1); R.vor(1); R.vor(1);
  assert.ok(R.welt.stand.zaehler['strand-gekentert'] === 1 && R.welt.stand.in === null);
});

test('Flagge folgt dem Wetter; Rot trägt einen zum Turm; Schwimmen dreimal gibt das Seepferdchen; Quallen brennen, Essig hilft', () => {
  const fl = T => ['gruen', 'gelb', 'rot'].filter(f => K.gilt(K.REG.punkte.get(`strand-flagge-${f}`).wenn, T.welt.kontext()));
  for (const w of ['schoen', 'regen', 'flut', 'nachflut', 'aufzug']) { const T = frisch({ wetter: w }); T.view('out', 128, 184); for (let i = 0; i < 8; i++) { T.vor(1410); assert.equal(fl(T).length, 1, `${w}: genau eine Flagge`); } assert.deepEqual(w === 'regen' || w === 'flut' ? fl(T) : [], w === 'regen' || w === 'flut' ? ['rot'] : []); }
  const R = frisch({ wetter: 'regen', rng: () => 0.99 }), r = R.view('out', 50, 196); R.welt.stelle({ zeit: '12:00', tag: 'mo' }); R.vor(1); R.welt.punkt('strand-bad-palace'); waehle(R, 'Trotzdem rein'); assert.ok(Math.hypot(r.u.x - 125, r.u.y - 184) < 3 && R.welt.stand.merk['strand-retter'].gerettet === 1); R.welt.zu(); assert.match(R.welt.sprich('strand-retter').text, /Gerettet habe ich dich 1/);
  const T = frisch({ rng: () => 0.99 }), v = T.view('out', 81, 190); ruhig(T, '12:00', 'mo'); T.vor(1); v.u.x = 81.5; v.u.y = 191.5;
  for (let i = 0; i < 3; i++) { T.welt.punkt('strand-bad-mitte'); waehle(T, 'Schwimmen'); if (T.welt.blatt?.dann) T.welt.weiter(); assert.equal(T.welt.pose.art, 'schwimmt'); laufe(T, 8); }
  assert.ok(T.welt.stand.werte.nass > 60); T.welt.sprich('strand-retter'); waehle(T, 'Das Seepferdchen'); T.welt.zu(); assert.ok(album(T, 'strand-urkunden').includes('strand-u-seepferdchen'));
  const Q = frisch({ rng: () => 0 }), q = Q.view('out', 81, 190); Q.welt.stelle({ ereignis: 'strand-quallen' }); Q.vor(2); q.u.x = 81.5; q.u.y = 191.5; Q.welt.punkt('strand-bad-mitte'); waehle(Q, 'Schwimmen'); if (Q.welt.blatt?.dann) Q.welt.weiter(); laufe(Q, 8); assert.ok(aktiv(Q).includes('strand-verbrannt'));
  Q.welt.sprich('strand-retter'); waehle(Q, 'Essig'); Q.welt.zu(); Q.welt.takt(16); assert.ok(!aktiv(Q).includes('strand-verbrannt'));
});

test('Beachvolleyball: drei Ballwechsel, üben hilft, Sieg gibt die Urkunde, Niederlage ein Bier', () => {
  const spiel = (u, vor) => { const T = frisch({ rng: () => u }); T.view('out', 88, 181); T.welt.stelle({ ereignis: 'strand-volleyball' }); vor?.(T); T.vor(4); assert.ok(T.welt.figuren.figs.filter(f => f.def.tags?.includes('strand-spieler') && wo(T, f.id)?.ort === 'volleyball').length === 7);
    T.welt.punkt('strand-netz'); waehle(T, 'Mitspielen'); waehle(T, 'Von oben'); waehle(T, 'Hechten'); waehle(T, 'Schmettern'); const t = T.welt.blatt.text; T.welt.zu(); return [T, t]; };
  const [A, a] = spiel(0); assert.match(a, /3 von 3/); assert.ok(album(A, 'strand-urkunden').includes('strand-u-volleyball')); assert.match(A.welt.punkt('strand-netz').text, /heute schon gespielt/);
  const [B, b] = spiel(0.99); assert.match(b, /Null Punkte/); assert.equal(B.welt.stand.tasche.dosenbier, 1);
  const [, c] = spiel(0.6, T => { T.welt.stand.zust['strand-eingespielt'] = T.welt.lage.ms + 1e7; }); assert.match(c, /3 von 3|2 von 3/, 'eingespielt trifft man, was sonst danebengeht'); assert.match(spiel(0.6)[1], /Null/);
});

test('Sandburg wächst in Stufen, freitags gewinnt die geschmückte; nachts ist sie weg; Muscheln liegen täglich woanders', () => {
  const T = frisch({ rng: () => 0.5 }), v = T.view('out', 84, 188); T.welt.stelle({ zeit: '12:10', tag: 'fr', gib: { 'strand-muschel': 2 } }); T.vor(1); v.u.x = 84.5; v.u.y = 188.5;
  const bild = () => { T.welt.takt(1100); return ['1', '2', '3'].filter(n => K.gilt(K.REG.punkte.get(`strand-burg-${n}`).wenn, T.welt.kontext())); };
  assert.deepEqual(bild(), []); for (const n of ['1', '2', '3']) { T.welt.punkt('strand-burg'); waehle(T, n === '1' ? 'Eine Burg bauen' : 'Weiterbauen'); if (T.welt.blatt?.dann) T.welt.weiter(); laufe(T, 8); assert.deepEqual(bild(), [n]); }
  T.welt.punkt('strand-burg'); waehle(T, 'Mit Muscheln'); T.welt.zu(); T.welt.stelle({ zeit: '16:10' }); T.vor(1); assert.match(T.welt.punkt('strand-burg').text, /Die Jury ist da/); waehle(T, 'Die Burg vorstellen'); T.welt.zu(); assert.ok(album(T, 'strand-urkunden').includes('strand-u-burg'));
  T.welt.stelle({ zeit: '04:50' }); T.vor(20); assert.deepEqual(bild(), []); assert.ok(T.welt.stand.buch.some(e => /Sandburg hat das Meer geholt/.test(e.text)));
  const orte = new Set(); for (let i = 0; i < 12; i++) { T.vor(1410); const P = K.REG.punkte.get('strand-muschel-0'); orte.add(P.at[Math.floor(K.rnd(T.welt.lage.tag, K.hashStr(P.id)) * 3)].join()); } assert.ok(orte.size >= 2);
});

test('Jedes Ereignis des Pakets findet statt, hat Zeiten in vier Wochen und wird angesagt (Augenblicke über ihren Text oder ihre Wirkung)', () => {
  for (const E of strand.ereignisse) {
    let n = 0; for (let tag = 7000; tag < 7028; tag++) n += ereignisZeiten(E, tag).length; assert.ok(n > 0, E.id); assert.ok(E.text, `${E.id} wird angesagt`);
    const T = frisch(); T.view('out', 95, 178); T.welt.stelle({ ereignis: E.id }); T.e.gesagt.length = 0; T.vor(2); assert.ok(T.welt.lage.ereignisse.includes(E.id), E.id); assert.ok(T.e.gesagt.some(x => (E.dach ? /^Heute im (Theater|Seminar)/.test(x) : x === E.text)), `${E.id}: ${T.e.gesagt}`); // am Strand (wege.js hoertMan); Sammelkennungen sagt der Eintrag des Tages an
    for (const d of E.darin || []) assert.ok(d.text || d.wirkung, d.id);
  }
});
