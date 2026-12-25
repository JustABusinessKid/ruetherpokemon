// Punkt 16: Kongresszentrum. Moshes Seminar nach Wochenplan mit Zuhörern, Reinplatzen und allen Ausgängen (mitmachen, stören, fragen,
// Buffet, Bühne, unterschreiben) mit Folgen für Sats, Merker, Ruf und das, was Moshe in der Lobby sagt; die anderen Säle und ihre Wache.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import strand from '../../js/ibiza/strand/index.js';
import { frisch, laufe, waehle } from './strand-hilfe.mjs';
import { ohneZufall } from './hilfe.mjs';
ohneZufall('weltlauf'); // ein Feueralarm unterbräche das Seminar

const { REG } = K, SAAL = 'kongress.es-vedra', album = (T, a) => Object.keys(T.welt.stand.alben[a] || {});
const zuhoerer = T => T.welt.figuren.figs.filter(f => f.def.id === 'strand-zuhoerer' && (p => p && !p.geht && p.e.ort === SAAL && p.haltung === 'sitzt')(F.stand(T.welt.figuren, f, T.welt.lage))).length;
// familie-moshe gehört dem Paket „familie“: Solange es ihn nicht gibt, steht ein Stellvertreter in der Lobby
function moshe() { if (REG.figuren.has('familie-moshe')) return false; REG.figuren.set('familie-moshe', { id: 'familie-moshe', name: 'Moshe', gesicht: 'moshe', tags: ['verkaeufer'], paket: 'test', tag: [{ von: '05:30', ort: 'lobby-palace.sitzgruppe', platz: 'sitz' }] }); REG.stand++; return true; }

test('Wochenplan: montags bis samstags zwei Seminare mit eigenem Thema, sonntags keins; der Saal füllt und leert sich, Leinwand, Ton, Ansage', () => {
  const themen = new Set();
  for (const tag of ['mo', 'di', 'mi', 'do', 'fr', 'sa']) {
    const T = frisch(); T.view('kongress', 8, 14, 3);
    for (const [zeit, um] of [['10:29', 'vormittags'], ['15:29', 'nachmittags']]) {
      T.e.gesagt.length = 0; T.welt.stelle({ zeit, tag }); T.vor(2);
      assert.ok(T.welt.lage.ereignisse.includes('strand-seminar') && T.welt.lage.ereignisse.includes(`strand-thema-${tag}`), `${tag} ${um}`);
      const a = T.e.gesagt.find(x => /^Heute im Seminar/.test(x)); assert.ok(a, 'angesagt'); themen.add(a);
      T.vor(12); assert.equal(zuhoerer(T), 28, 'alle Zuhörer sitzen');
    }
    assert.match(T.welt.punkt('strand-pult').text, /./); assert.equal(T.welt.blatt.gesicht, 'moshe', 'Moshe spricht mit seinem echten Gesicht'); T.welt.zu();
    T.welt.stelle({ zeit: '17:50' }); T.vor(2); assert.equal(zuhoerer(T), 0, 'danach ist der Saal leer');
  }
  assert.equal(themen.size, 6, 'sechs verschiedene Themen');
  const S = frisch(); S.view('kongress', 8, 8); S.welt.stelle({ zeit: '10:45', tag: 'so' }); S.vor(5);
  assert.ok(!S.welt.lage.ereignisse.includes('strand-seminar') && zuhoerer(S) === 0 && S.welt.punkt('strand-pult') === null);
});

test('Reinplatzen: alle Köpfe drehen sich, Moshe merkt es sich; hinsetzen, zuhören, motiviert hinaus; auf die Bühne gezerrt', () => {
  const T = frisch({ rng: () => 0 }), v = T.view('kongress', 20, 15);
  T.welt.stelle({ zeit: '10:40', tag: 'di' }); T.vor(5); T.e.gesagt.length = 0;
  v.u.x = 8.5; v.u.y = 9.5; T.welt.takt(16);
  assert.ok(T.e.gesagt.some(x => /Achtundzwanzig Köpfe/.test(x)) && T.welt.stand.merk['familie-moshe'].geplatzt === 1 && T.welt.effekte.some(e => e.text === 'Ein Spätentschlossener!'));
  T.welt.punkt('strand-pult'); waehle(T, 'Hinsetzen'); if (T.welt.blatt?.dann) T.welt.weiter(); assert.equal(T.welt.pose.art, 'sitzt');
  const durch = X => { for (let i = 0; i < 80 && X.welt.akt; i++) { laufe(X, 2); if (X.welt.blatt?.art === 'rede') { if (X.welt.blatt.wahl.length) X.welt.waehle(X.welt.blatt.wahl.findIndex(o => !o.aus)); if (X.welt.blatt?.art === 'rede' && !X.welt.blatt.wahl.length) X.welt.weiter(); } } }; durch(T);
  assert.ok(K.aktivVon(T.welt.stand).includes('strand-motiviert') && album(T, 'strand-programmheft').includes('strand-p-seminar-di') && T.welt.stand.merk['familie-moshe'].gehoert === 1);
  // wer sitzt, wird nach vorn gewinkt (Szene in der Aktivität); wer nur im Saal steht, bleibt unbehelligt
  assert.ok(T.welt.stand.zaehler['strand-gezerrt'] === 1 && T.welt.stand.merk['familie-moshe'].buehne === 1);
  const G = frisch({ rng: () => 0 }), g = G.view('kongress', 8, 9); G.welt.stelle({ zeit: '11:22', tag: 'di' }); g.u.x = 8.5; g.u.y = 9.5; G.vor(2); assert.ok(!G.welt.stand.zaehler['strand-gezerrt'] && g.u.x === 8.5);
});

test('Stören: es klappt oder zwei Saaldiener bringen einen hinaus; in der Lobby spricht Moshe einen darauf an, einmal', () => {
  const weg = moshe();
  const T = frisch({ rng: () => 0.99 }), v = T.view('kongress', 8, 9); T.welt.stelle({ zeit: '10:45', tag: 'mi' }); v.u.x = 8.5; v.u.y = 9.5; T.vor(2);
  T.welt.punkt('strand-pult'); assert.match(waehle(T, 'Stören'), /Zwei Saaldiener/);
  assert.ok(v.u.y > 12 && T.welt.stand.ruf.personal < 0, 'im Foyer abgesetzt'); T.welt.zu();
  const L = frisch(); L.e.save = JSON.parse(JSON.stringify(T.e.save)); const l = L.view('lobby-palace', 20, 20); L.welt.stelle({ zeit: '14:00', tag: 'do' }); L.vor(1);
  const p = F.stand(L.welt.figuren, F.figur(L.welt.figuren, 'familie-moshe'), L.welt.lage); assert.ok(p.karte === 'lobby-palace');
  l.u.x = p.x + 1.5; l.u.y = p.y + 1; laufe(L, 3); assert.ok(!L.welt.blatt && !L.welt.anliegen, 'nicht gleich nach dem Kartenwechsel'); for (let i = 0; i < 20 && !L.welt.anliegen; i++) { const q = F.stand(L.welt.figuren, F.figur(L.welt.figuren, 'familie-moshe'), L.welt.lage); l.u.x = q.x + 1.5; l.u.y = q.y + 1; laufe(L, 1); }
  assert.ok(!L.welt.blatt && L.welt.blasen.some(b => /Wir kennen uns/.test(b.text)), 'er ruft, ein Blatt geht nicht auf'); L.welt.antworten();
  assert.ok(L.welt.blatt?.art === 'rede' && /Zwischenruf/.test(L.welt.blatt.text), `Moshe in der Lobby: ${L.welt.blatt?.text}`);
  assert.equal(L.welt.stand.zaehler.erwischt || 0, 0, 'angesprochen ist nicht erwischt'); waehle(L, 'Nie im Leben'); L.welt.zu(); laufe(L, 50);
  assert.equal(L.welt.blatt, null, 'einmal am Tag'); assert.equal(L.welt.stand.merk['familie-moshe'].stoerer, 0);
  if (weg) { REG.figuren.delete('familie-moshe'); REG.stand++; }
});

test('Unterschreiben in drei Stufen: Sats, Gebühr jede Nacht, Gold-Bändchen; kündigen gibt es zurück; unter Hypnose unterschreibt man von allein', () => {
  const T = frisch({ sats: 20000 }), v = T.view('kongress', 30, 15); T.welt.stelle({ zeit: '14:00', tag: 'mo' }); T.vor(2);
  const k = t => { T.welt.sprich('strand-assistent'); const x = waehle(T, t); T.welt.zu(); return x; };
  k('Bronze'); k('Auf Silber'); k('Auf Gold');
  assert.deepEqual([T.e.sats, T.welt.stand.flags['strand-stufe'], T.welt.stand.band], [14500, 3, 'gold'], '6.000 Sats bezahlt, 500 für die dritte Urkunde');
  T.welt.stelle({ zeit: '04:50' }); T.vor(20);
  assert.equal(T.e.sats, 14300, 'Verwaltungsgebühr über Nacht'); assert.ok(T.welt.stand.buch.some(e => /Verwaltungsgebühr/.test(e.text)));
  T.welt.stelle({ zeit: '14:00' }); T.vor(1); k('Sofort kündigen');
  assert.deepEqual([T.welt.stand.flags['strand-stufe'], T.welt.stand.band, T.e.sats], [0, 'blau', 14000], 'gekündigt: das geliehene Bändchen ist weg');
  assert.deepEqual(album(T, 'strand-urkunden').sort(), ['strand-u-aussteiger', 'strand-u-bronze', 'strand-u-gold', 'strand-u-silber']);
  T.welt.stelle({ zeit: '04:50' }); T.vor(20); assert.equal(T.e.sats, 14000, 'keine Gebühr mehr');
  const H = frisch(); H.view('kongress', 30, 15); H.welt.stelle({ zeit: '14:00', tag: 'di' }); H.welt.stand.zust['strand-hypnotisiert'] = H.welt.lage.ms + 1e6; H.vor(1); H.welt.sprich('strand-assistent');
  assert.ok(/Sie nicken ja schon/.test(H.welt.blatt.text) && H.welt.stand.flags['strand-stufe'] === 1 && v);
});

test('Buffet plündern: stärkt, nach dem vierten Mal steht Kevin da; mit Namensschild lässt er einen in Ruhe', () => {
  const lauf = schild => { const T = frisch({ rng: () => 0.99 }), v = T.view('kongress', 30, 15); T.welt.stelle({ zeit: '14:00', tag: 'do', gib: schild ? { 'strand-namensschild': 1 } : {}, werte: { kater: 50, satt: 20 } }); T.vor(2);
    for (const p of ['kaffee#0', 'obst#0', 'kaffee#0', 'saft#0']) T.welt.punkt(`strand-buffet-${p}`);
    assert.ok(T.welt.stand.werte.kater < 30 && T.welt.stand.werte.satt > 28);
    const a = F.stand(T.welt.figuren, F.figur(T.welt.figuren, 'strand-assistent'), T.welt.lage); v.u.x = a.x + 2; v.u.y = a.y + 1; laufe(T, 4); return T; };
  const T = lauf(false); assert.match(T.welt.blatt?.text || '', /Vier Mal am Buffet/); const s0 = T.e.sats; waehle(T, 'Ich wollte nur Kaffee'); assert.equal(T.e.sats, s0 - 150);
  assert.equal(lauf(true).welt.blatt, null);
});

test('Die anderen Säle: Tagung, Hochzeit, Dart haben Leute und Programm; der Saaldiener stellt Fremde, mit Schild, Kleid, Bier oder Trinkgeld nicht; der leere Saal hat das Flipchart', () => {
  const steh = (ort, tag, zeit, x = {}) => { const T = frisch({ rng: () => 0.99 }), v = T.view('kongress', 20, 15); T.welt.stelle({ zeit, tag, ...x }); T.vor(1);
    const O = K.ORTE[ort], d = F.figur(T.welt.figuren, 'strand-saaldiener');
    for (let i = 0; i < 120; i++) { const p = F.stand(T.welt.figuren, d, T.welt.lage); if (p.e.ort === ort && !p.geht) { const G = T.welt.figuren.N.G.kongress, f = F.naheFrei(G, p.x + 1, p.y + 1); v.u.x = f[0] + 0.5; v.u.y = f[1] + 0.5; if (v.u.x >= O.rect[0] && v.u.x < O.rect[2] + 1 && v.u.y >= O.rect[1] && v.u.y < O.rect[3] + 1) break; } T.vor(1); }
    laufe(T, 4); return T; };
  assert.match(steh('kongress.sa-conillera', 'mi', '10:00').welt.blatt?.text || '', /Ihr Namensschild/);
  assert.equal(steh('kongress.sa-conillera', 'mi', '10:00', { gib: { 'strand-namensschild': 1 } }).welt.blatt, null);
  assert.match(steh('kongress.tagomago', 'sa', '12:00').welt.blatt?.text || '', /Braut oder Bräutigam/);
  assert.equal(steh('kongress.tagomago', 'sa', '12:00', { gib: { 'strand-muschelkette': 1 } }).welt.blatt, null);
  const D = steh('kongress.s-espalmador', 'mo', '14:20', { gib: { dosenbier: 2 } }); assert.match(D.welt.blatt?.text || '', /Dartverbands/); waehle(D, 'Bier für die Runde'); assert.equal(D.welt.stand.ruf.englaender, 3);
  const T = frisch({ rng: () => 0 }); T.view('kongress', 38, 8); T.welt.stelle({ zeit: '12:00', tag: 'sa' }); T.vor(2);
  T.welt.punkt('strand-flipchart'); waehle(T, 'Blatt'); T.welt.zu(); T.vor(1); assert.match(T.welt.punkt('strand-flipchart').text, /ist leer/, 'das Blatt fehlt danach für immer'); T.welt.zu();
  // das Beweisstück hilft beim Aussteigen-Rat, Stören, Fragen und Kündigen
  const c = strand.punkte.find(p => p.id === 'strand-pult').rede.at(-1).wahl.find(o => o.text === 'Stören').chance, mit = K.chance(c, T.welt.kontext()); K.nimm(T.welt.stand, 'strand-flipchartblatt'); assert.ok(mit > K.chance(c, T.welt.kontext()));
});
