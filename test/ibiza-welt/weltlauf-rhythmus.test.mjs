// Paket „weltlauf“, Punkt 29: Tagesrhythmus. Jede Phase klingt, sieht und wirkt anders; Größen laufen über Tage; was gestern war, wirkt heute.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { PHASEN } from '../../js/ibiza/uhr.js';
import { clean } from '../../js/ibiza/weltlauf/index.js';
import { erzaehle, wetterbericht, zeitung, programm, rueckblick } from '../../js/ibiza/weltlauf/rhythmus.js';
import { SCHLAGZEILEN, RUECKBLICK } from '../../js/ibiza/weltlauf/texte.js';
import { welt, mein } from './weltlauf-hilfe.mjs';

test('Phasen: jede wird angesagt, der Pool klingt in jeder anders, die Zustände der Tageszeit wechseln', () => {
  const T = welt(), texte = new Set(), klang = new Set(), licht = new Set();
  T.an('pool-palace');
  for (const P of PHASEN) {
    T.e.gesagt.length = 0;
    T.welt.stelle({ zeit: P.von, tag: 'di' }); T.vor(1); T.welt.takt(600);
    const t = T.e.gesagt.filter(Boolean).join(' ');
    assert.match(t, /Halb|Gong|Durchsage|Siesta/, `${P.id}: Ansage`);
    texte.add(t); klang.add(T.welt.kulisse); licht.add(K.aktivVon(T.s()).filter(z => z.startsWith('weltlauf-')).join());
  }
  assert.equal(texte.size, PHASEN.length); assert.ok(klang.size >= 6, `Kulissen am Pool: ${klang.size}`); assert.ok(licht.size >= 5, `Zustände: ${[...licht].join(' | ')}`);
});

test('Umwelt: Mittagshitze treibt die Sonne (nicht mit Hut, nicht im Schatten), Siesta erholt nur im Schatten, abends kühlt es ab', () => {
  // Schatten ist, wo etwas über dem Kopf ist: am Hocker der Poolbar das Dach, mitten auf der Terrasse am Pool nichts
  const lauf = (zeit, ort, x = {}) => { const T = welt(), r = K.ORTE[ort].rect; T.geh('out', ...(ort === 'bossa' ? K.stellen(ort, 'theke')[0] : [r[0] + 20.5, r[1] + 11.5])); T.welt.stelle({ zeit, werte: { sonne: 20, erholung: 40, nass: 0, 'weltlauf-trubel': 40, satt: 50 }, ...x }); if (x.gib) for (const d of Object.keys(x.gib)) T.welt.benutze(d); const a = { ...T.s().werte }; for (let i = 0; i < 6; i++) T.vor(10); return { T, d: g => T.s().werte[g] - a[g] }; };
  const heiss = lauf('13:30', 'pool-palace'), hut = lauf('13:30', 'pool-palace', { gib: { 'weltlauf-piratenhut': 1 } }), schatten = lauf('13:30', 'bossa');
  assert.ok(heiss.T.aktiv('weltlauf-mittagshitze') && !hut.T.aktiv('weltlauf-mittagshitze') && !schatten.T.aktiv('weltlauf-mittagshitze'));
  assert.ok(heiss.d('sonne') > 1.5 * hut.d('sonne'), `${heiss.d('sonne')} gegen ${hut.d('sonne')}`);
  const sonne = lauf('15:10', 'pool-palace'), ruhe = lauf('15:10', 'bossa');
  assert.ok(ruhe.T.aktiv('weltlauf-siesta') && ruhe.d('erholung') > 8 && sonne.d('erholung') < 0, `Schatten ${ruhe.d('erholung')}, Sonne ${sonne.d('erholung')}`);
  assert.ok(ruhe.d('weltlauf-trubel') < sonne.d('weltlauf-trubel'));
  assert.ok(lauf('20:30', 'pool-palace').d('sonne') < -5, 'Abendkühle');
});

test('Stellen mit Uhrzeit: Sonnenaufgang, Sprinkler, Siesta, Sonnenuntergang, Liegen stapeln, Sterne, Nachtbaden, Suppe; jede hinterlässt etwas', () => {
  const T = welt();
  T.an('rettungsturm');
  T.welt.stelle({ zeit: '12:00', tag: 'mi', neu: true }); assert.equal(T.punkt('weltlauf-sonnenaufgang'), null, 'mittags gibt es keinen Sonnenaufgang');
  T.welt.stelle({ zeit: '05:40' }); T.welt.takt(16);
  assert.equal(T.punkt('weltlauf-sonnenaufgang').art, 'akt'); T.welt.aktKnopf('ab');
  const h0 = T.s().werte['weltlauf-stimmung']; T.akt('weltlauf-sonnenaufgang');
  assert.ok(T.s().alben['weltlauf-momente']['weltlauf-m-sonnenaufgang'] != null && T.s().werte['weltlauf-stimmung'] > h0 + 5 && T.s().zust['weltlauf-ausgeruht'] > T.welt.lage.ms);
  T.an('garten-palace'); T.welt.stelle({ zeit: '06:20' }); T.punkt('weltlauf-sprinkler-0');
  assert.ok(T.s().werte.nass >= 30 && T.welt.effekte.some(e => e.art === 'spritzt'));
  T.vor(1); assert.ok(T.welt.effekte.filter(e => e.art === 'spritzt').length >= 5, 'die Sprinkler laufen von selbst');
  T.an('baumplatz'); T.welt.stelle({ zeit: '15:20' }); assert.equal(T.punkt('weltlauf-oliven').art, 'akt'); T.welt.aktKnopf('ab'); T.akt('weltlauf-nickerchen');
  assert.ok(T.s().alben['weltlauf-momente']['weltlauf-m-siesta'] != null);
  T.an('salinen'); T.welt.stelle({ zeit: '19:20' }); assert.equal(T.punkt('weltlauf-abendbank').art, 'akt'); T.welt.aktKnopf('ab'); T.akt('weltlauf-sonnenuntergang');
  T.an('pool-palace'); T.zu('weltlauf-liegenstapeln', 5);
  assert.equal(T.wo('weltlauf-stapler').length, 3); T.sprich('weltlauf-stapler'); T.waehle(/anfassen/); T.w = 0.1;
  const r0 = T.s().ruf.personal || 0; T.welt.weiter(); assert.ok(T.welt.akt); for (let i = 0; i < 40; i++) T.welt.takt(250);
  assert.ok((T.s().ruf.personal || 0) === r0 + 2 && T.s().tasche.dosenbier === 1, 'Ruf und ein Fund unter der dritten Liege');
  assert.match(T.sprich('weltlauf-stapler').text, /Danke fürs Anfassen/);
  T.welt.stelle({ zeit: '18:50' }); T.welt.takt(16); assert.ok(T.v.ebene && mein(K.REG.punkte).some(p => p.id === 'weltlauf-liegenstapel-0' && K.gilt(p.wenn, T.welt.kontext())), 'die Stapel stehen da');
  // nachts: der Wächter schaut weg, wenn er ein Dosenbier bekam
  T.welt.stelle({ zeit: '22:20', wetter: 'schoen' }); T.welt.takt(16);
  assert.match(T.punkt('weltlauf-nachtpool').text, /gesperrt/); assert.ok(!T.welt.blatt.wahl.some(o => /schaut weg/.test(o.text)));
  T.w = 0.99; T.waehle(/^Reinspringen$/); assert.ok(T.s().zaehler.erwischt === 1, 'ohne Bier: Taschenlampe');
  T.sprich('weltlauf-nachtwache'); T.waehle(/Dosenbier/); T.punkt('weltlauf-nachtpool'); T.waehle(/schaut weg/); T.welt.weiter(); for (let i = 0; i < 40; i++) T.welt.takt(250);
  assert.ok(T.s().alben['weltlauf-momente']['weltlauf-m-nachtbaden'] != null, 'nachts geschwommen');
  T.an('strand-mitte'); T.welt.stelle({ zeit: '23:10' }); assert.equal(T.punkt('weltlauf-sterne').art, 'akt'); T.welt.aktKnopf('ab'); T.akt('weltlauf-sterne');
  T.geh('lobby-palace', 16, 30); assert.equal(T.punkt('weltlauf-nachtkueche').art, 'karte');
  assert.equal(Object.keys(T.s().alben['weltlauf-momente']).length, 7);
});

test('Die Nacht: Suppe und Wasser senken den Kater, Postkarte das Heimweh, das Tagebuch zieht Bilanz', () => {
  const kater = suppe => { const T = welt(); T.geh('lobby-palace', 16, 30); T.welt.stelle({ zeit: '23:10', tag: 'mo', werte: { pegel: 90 } }); T.tag1(); if (suppe) { T.punkt('weltlauf-nachtkueche'); T.welt.bestelle('weltlauf-suppe'); T.welt.takt(40_000); } T.morgen(); return T; };
  const ohne = kater(false), mit = kater(true);
  assert.ok(ohne.s().werte.kater > mit.s().werte.kater + 10, `${ohne.s().werte.kater} gegen ${mit.s().werte.kater}`);
  assert.ok(mit.buch(/Suppe von Mitternacht/) && mit.buch(/Bilanz von gestern \(Tag 1 von 7\): eine Bestellung, Pegel bis 90/));
  const T = welt(); T.geh('lobby-palace', 33, 23); T.welt.stelle({ zeit: '10:00', tag: 'mi', werte: { 'weltlauf-heimweh': 90 } });
  assert.ok(T.aktiv('weltlauf-hat-heimweh')); T.punkt('weltlauf-aushang'); assert.match(T.welt.blatt.text, /Heute, Mittwoch: .*Seminar: Denk dich reich.*Piratenabend/); T.waehle(/Postkarte/);
  assert.ok(T.s().werte['weltlauf-heimweh'] < 56 && T.e.sats === 49_850); T.morgen();
  assert.ok(T.s().werte['weltlauf-heimweh'] < 35 && T.buch(/Postkarte ist unterwegs/));
});

test('Der Urlaub hat eine Länge: angekommen am dritten Tag, letzter Tag, danach eine neue Woche; Stimmung bleibt über Nacht', () => {
  const T = welt(); T.an('pool-palace'); T.welt.stelle({ zeit: '09:00', tag: 'mo' }); T.vor(1); T.vor(1); T.tag1(); T.vor(1);
  assert.ok(T.s().flags['weltlauf-tag'] === 1 && T.aktiv('weltlauf-anreise'));
  T.morgen(); assert.ok(!T.aktiv('weltlauf-anreise') && !T.aktiv('weltlauf-angekommen'));
  T.welt.stelle({ werte: { 'weltlauf-stimmung': 80, erholung: 80 } }); assert.ok(T.aktiv('weltlauf-urlaubsmodus'));
  T.morgen(); assert.ok(T.aktiv('weltlauf-angekommen') && T.s().werte['weltlauf-stimmung'] > 70, 'die Stimmung von gestern trägt');
  for (let i = 0; i < 4; i++) T.morgen();
  assert.ok(T.aktiv('weltlauf-letzter-tag') && T.s().flags['weltlauf-tag'] === 7);
  const g = T.s().tasche['weltlauf-gutschein'] || 0; T.morgen();
  assert.ok(T.s().flags['weltlauf-tag'] === 1 || T.p().gestern.includes('weltlauf-fluglotsen')); if (T.s().flags['weltlauf-tag'] === 1) assert.ok(T.buch(/Noch eine Woche/) && T.s().tasche['weltlauf-gutschein'] === g + 1);
});

test('Gestrandet: streiken am letzten Tag die Fluglotsen, bleibt es der letzte Tag', () => {
  const T = welt(); T.geh('lobby-palace', 30, 28); T.zu('weltlauf-fluglotsen'); T.p().tage = 7; T.s().flags['weltlauf-tag'] = 7;
  assert.match(T.sprich('weltlauf-gestrandet').text, /auch nach Hause/);
  T.morgen(); assert.ok(T.s().flags['weltlauf-tag'] === 7 && T.buch(/Noch ein letzter Tag/));
});

test('Reizüberflutung: wo viele sind, steigt der Trubel, eine Gartenbank nimmt ihn', () => {
  const T = welt(); T.zu('weltlauf-feueralarm'); T.an('platz-lobby-west'); T.vor(6);
  T.welt.stelle({ werte: { 'weltlauf-trubel': 80 } }); assert.ok(T.aktiv('weltlauf-reizueberflutet'));
  const a = T.s().werte['weltlauf-trubel']; T.vor(3); assert.ok(T.s().werte['weltlauf-trubel'] > a, 'am Sammelplatz wird es mehr');
  T.geh('out', 77.3, 95.9); T.welt.stelle({ zeit: '15:30' }); T.akt('weltlauf-bank'); assert.ok(T.s().werte['weltlauf-trubel'] < a - 20 && !T.aktiv('weltlauf-reizueberflutet'));
});

test('Nachtruhe: der Nachtwächter hört Betrunkene und bringt sie zur Tür', () => {
  const T = welt({ rng: () => 0.99 }); T.an('pool-palace'); T.zu('weltlauf-nachtruhe', 3); T.welt.stelle({ werte: { pegel: 75 } });
  const [w] = T.wo('weltlauf-nachtwache'); for (const u of T.v.st.units) { u.x = w.x + 1.5; u.y = w.y; }
  for (let i = 0; i < 40 && !T.welt.blatt; i++) T.welt.takt(250);
  assert.match(T.welt.blatt?.text || '', /Nachtruhe/); T.waehle(/summe/);
  assert.ok(T.s().ruf.personal < 0 && T.buch(/zur Tür gebracht/) && Math.hypot(T.v.u.x - 72.5, T.v.u.y - 117.5) < 3, 'vor dem Flügel 3000');
});

test('Zeitung, Wetterbericht, Nachtwächter: erzählen, was wirklich war', () => {
  const T = welt(); T.an('platz-lobby-west'); T.zu('weltlauf-feueralarm'); T.vor(1);
  assert.ok(T.p().heute.includes('weltlauf-feueralarm')); assert.match(rueckblick(T.welt.kontext()), /Toast/);
  T.morgen(); T.geh('lobby-palace', 24, 12);
  assert.ok(T.p().gestern.includes('weltlauf-feueralarm')); T.p().gestern = ['weltlauf-feueralarm']; assert.match(zeitung(T.welt.kontext()), /Bademäntel/); T.e.gesagt.length = 0; T.punkt('weltlauf-zeitung'); assert.ok(T.e.gesagt.some(t => /Playa-Bote/.test(t)));
  assert.match(wetterbericht(T.welt.kontext()), /^Wetter: /); assert.match(programm(T.welt.kontext()), /^Heute, /);
  for (const id of [...mein(K.REG.ereignisse).filter(E => !E.in && !['weltlauf-liegenstapeln', 'weltlauf-nachtruhe', 'weltlauf-shuttle', 'weltlauf-jawort', 'weltlauf-brautstrauss'].includes(E.id)).map(E => E.id)]) assert.ok(SCHLAGZEILEN[id] && RUECKBLICK[id], `${id}: Schlagzeile und Rückblick`);
  for (const t of Object.values(K.REG.themen)) if (t.paket === 'weltlauf') assert.ok(SCHLAGZEILEN[t.id], t.id);
});

test('Das Tagebuch erzählt den Tag nach: je Phase eine Zeile mit Ort, Tat und Befinden', () => {
  const T = welt(); T.geh('lobby-palace', 7, 31); T.welt.stelle({ zeit: '20:05', tag: 'mo' }); for (let i = 0; i < 90; i++) T.vor(1);
  assert.ok(T.buch(/^Showzeit: meist Salinas Lobby Bar/), JSON.stringify(T.s().buch.slice(-4)));
  assert.equal(erzaehle(T.welt.kontext(), 'pool', { wo: { 'pool-palace': 2 }, n: {} }), '', 'zwei Minuten sind keine Geschichte');
});

test('clean: Müll wird zu einem gültigen Teilstand, ein guter bleibt', () => {
  for (const m of [undefined, null, 7, 'x', [], { tage: -3, tag: 'x', heute: 7, wo: { a: 'b' }, n: null, wx: {} }]) { const c = clean(m); assert.deepEqual(clean(c), c); assert.ok(c.tage >= 1 && Array.isArray(c.heute)); }
  const gut = { tage: 9, tag: 5000, heute: ['weltlauf-jga'], gestern: [], jetzt: [], wx: 'klar', wo: { 'pool-palace': 4 }, n: { dosenbier: 1 }, zu: null }; assert.deepEqual(clean(gut), gut);
});
