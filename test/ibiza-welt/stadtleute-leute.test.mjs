// Ibiza-Welt, Paket „stadtleute“: Touristen, Einheimische und Straßenkünstler durch die Laufzeit gespielt. Jede Begegnung lässt etwas zurück
// (Gedächtnis, Ding, Album, Ort auf dem Plan) und wirkt später: im nächsten Gespräch, am nächsten Tag, bei einer anderen Figur.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, hat, traegt } from '../../js/ibiza/index.js';
import { verzerre, N, HOCH } from '../../js/ibiza/stadtleute/karikatur.js';
import { FENSTER } from '../../js/ibiza/stadtleute/einheimische.js';
import STADTKARTE from '../../js/quest/karten/stadt.gen.js';
import { stadt, steht, fig, sprich, waehle, kann, neben, geh, punkt, laufe, fertig, hatte, S, O } from './stadtleute-hilfe.mjs';
import { ohneZufall } from './hilfe.mjs';

ohneZufall();
const merk = (T, id) => T.S().merk[S(id)] || {};

test('Reisegruppe, Paar, Familie, Rucksack, Selfie: jede Art ist da, redet und lässt sich auf etwas ein', () => {
  const T = stadt({ zeit: '10:45', ort: 'placa-vila', team: ['viktor', 'hildegard', 'micha'], sats: 3000, rng: () => 0.1 });
  // Reisegruppe: Leiterin geht mit der Gruppe; Kappe holen, dann mitlaufen; Viktor korrigiert, die Leiterin merkt es sich
  const g = steht(T, S('reisegruppe#0')), l = steht(T, S('reiseleiterin')); assert.ok(g && l && g.ort === l.ort, `Leiterin bei der Gruppe: ${g?.ort} ${l?.ort}`);
  sprich(T, S('reisegruppe#0')); waehle(T, /übrigen Kappe/); assert.equal(hat(T.S(), S('kappe')), 1); T.welt.zu();
  sprich(T, S('reisegruppe#0')); waehle(T, /Hinten anschließen/); assert.ok(hatte(T, 'reisegruppe')); assert.ok(T.S().kennt.includes(O('kathedralplatz')), 'die Orte stehen auf dem Plan'); T.welt.zu(); laufe(T, 12);
  sprich(T, S('reisegruppe#0')); assert.ok(!kann(T, /Hinten anschließen/), 'einmal am Tag'); waehle(T, /Jahreszahl/); T.welt.zu(); assert.equal(merk(T, 'reiseleiterin').viktor, 1);
  // Paar: Micha dreht den Plan; Familie: Kinderwagen tragen gibt einen Luftballon, Hildegard nimmt das Kind
  sprich(T, S('paar#0')); waehle(T, /dreht den Plan/); assert.equal(merk(T, 'paar').gut, 1); assert.ok(hatte(T, 'paar')); T.welt.zu();
  T.welt.stelle({ zeit: '10:50' }); T.welt.takt(16); sprich(T, S('familie#0')); waehle(T, /Kinderwagen die Stufen/); assert.equal(hat(T.S(), S('ballon')), 1); T.welt.zu(); laufe(T, 8);
  assert.equal(steht(T, S('familie-wagen')).ort, steht(T, S('familie#0')).ort, 'der Wagen fährt mit'); sprich(T, S('familie#0')); waehle(T, /nimmt das Kind/); assert.equal(merk(T, 'familie').hilfe, 2); T.welt.zu();
  // Rucksackreisende: Bier gegen Tipp, beim zweiten der Reiseführer; der Reiseführer verrät je Tag einen Ort
  T.welt.tun({ wirkung: { gib: { dosenbier: 2 } } }); T.welt.takt(16); const n0 = T.S().kennt.length;
  sprich(T, S('rucksack#0')); waehle(T, /Dosenbier abgeben/); T.welt.zu(); assert.ok(T.S().kennt.length > n0); sprich(T, S('rucksack#0')); waehle(T, /Dosenbier abgeben/); T.welt.zu(); assert.equal(hat(T.S(), S('reisefuehrer')), 1);
  // Selfie: Foto machen (gut: Trinkgeld), ins Bild laufen merkt sie sich
  const s0 = T.e.sats; sprich(T, S('selfie#0')); waehle(T, /Foto für sie/); assert.equal(T.e.sats, s0 + 100); T.welt.zu(); sprich(T, S('selfie#0')); waehle(T, /durchs Bild/); T.welt.zu(); assert.equal(merk(T, 'selfie').bombe, 1); assert.ok(hatte(T, 'selfie'));
});

test('Paar mit Stadtplan: Wer falsch zeigt, hört es später und kann es mit einem Eis gutmachen', () => {
  const T = stadt({ zeit: '10:45', ort: 'hippiemarkt', team: ['christian'], sats: 1000, rng: () => 0.99 });
  sprich(T, S('paar#0')); waehle(T, /Den Weg erklären/); assert.equal(merk(T, 'paar').falsch, 1); T.welt.zu(); laufe(T, 5);
  assert.match(sprich(T, S('paar-3#0')).text, /Mülltonne mit Aussicht/, 'auch ein anderes Paar weiß es'); waehle(T, /Eis ausgeben/); assert.equal(T.e.sats, 800); assert.equal(merk(T, 'paar').falsch, 0);
});

test('Kreuzfahrer: Aufkleber abstauben, mittags am Terminal das einzige Gratisessen der Stadt; ab halb vier will man euch an Bord bringen', () => {
  const T = stadt({ zeit: '11:30', ort: 'obelisk', team: ['christian', 'ramona'], sats: 500, rng: () => 0.1, ereignis: 'hafen-kreuzfahrt' });
  assert.equal(punkt(T, S('lunchpakete')).art, 'rede'); assert.ok(!kann(T, /Gruppe 7/), 'ohne Aufkleber nichts'); T.welt.zu();
  sprich(T, S('kreuzfahrer#0')); waehle(T, /Aufkleber abstauben/); assert.equal(hat(T.S(), S('aufkleber')), 1); T.welt.zu();
  punkt(T, S('lunchpakete')); waehle(T, /Gruppe 7/); assert.equal(hat(T.S(), S('lunch')), 1); assert.ok(hatte(T, 'lunch')); T.welt.zu(); punkt(T, S('lunchpakete')); assert.ok(!kann(T, /Gruppe 7/), 'einmal am Tag'); waehle(T, /Ramona rechnet/); assert.equal(hat(T.S(), S('lunch')), 2); T.welt.zu();
  const satt = T.S().werte.satt; T.welt.tun({ wirkung: k => REG.dinge.get(S('lunch')).benutzen.wirkung && Object.assign(k, {}) }); T.welt.tun({ wirkung: REG.dinge.get(S('lunch')).benutzen.wirkung }); T.welt.takt(16); assert.ok(T.S().werte.satt > satt);
  const O0 = stadt({ zeit: '11:30', ort: 'faehrterminal' }); O0.welt.punkt(S('lunchpakete')); assert.ok(!O0.welt.blatt, 'ohne Schiff kein Tisch');
});

test('Die Herren auf der Bank: dazusetzen kostet Urlaubszeit und verrät den Lockvogel; Viktor wird Stammgast, am nächsten Tag kennen sie ihn', () => {
  const T = stadt({ zeit: '11:00', ort: 'vara-de-rey', team: ['viktor'], rng: () => 0.1 });
  assert.equal(steht(T, S('bank#0')).ort, O('vara-de-rey')); assert.equal(fig(T, S('bank#2')).def.n, 3);
  const t0 = T.L().min; sprich(T, S('bank#0')); waehle(T, /Dazusetzen/); fertig(T); assert.ok(T.L().min - t0 >= 19, 'zwanzig Urlaubsminuten'); assert.equal(T.P().hut.klar, 1); assert.equal(merk(T, 'bank').gesessen, 1); assert.ok(hatte(T, 'bank')); assert.match(T.e.gesagt.join(' '), /gewinnt bei ihm jedes Mal/);
  sprich(T, S('bank#0')); assert.ok(!kann(T, /Dazusetzen/)); waehle(T, /Viktor diskutiert/); assert.equal(merk(T, 'bank').stamm, 1); T.welt.zu();
  T.welt.stelle({ zeit: '11:00', tag: 'mi' }); T.welt.takt(16); assert.match(sprich(T, S('bank#0')).text, /Philosoph/);
  const R = stadt({ zeit: '11:00', ort: 'vara-de-rey', wetter: 'regen' }); assert.equal(steht(R, S('bank#0')).ort, O('bar-08'), 'bei Regen sitzen sie drinnen');
});

test('Doña Catalina: Ihr Fenster liegt an einer Hauswand in Sa Penya; sie zählt die Besuche, kennt die Akte und den Lockvogel; nachts ist der Laden zu', () => {
  const rows = STADTKARTE.layouts[0].map, [fx, fy] = FENSTER; assert.equal(rows[Math.floor(fy) - 1][Math.floor(fx)], '#', 'über dem Feld ist Wand'); assert.ok('._:=,+'.includes(rows[Math.floor(fy)][Math.floor(fx)]));
  const T = stadt({ zeit: '11:00', ort: 'sa-penya', team: ['hildegard'] });
  assert.match(punkt(T, S('catalina')).text, /nicht von hier/); waehle(T, /Was war heute los/); assert.equal(T.P().hut.klar, 1); T.welt.zu(); assert.ok(hatte(T, 'catalina'));
  T.welt.tun({ wirkung: { tat: { was: 'Handtuch geklaut', schwere: 5, zeuge: false } } }); T.welt.takt(16);
  assert.match(punkt(T, S('catalina')).text, /Ihr wart schon mal da.*Handtuch geklaut/s, 'sie erinnert sich und weiß, was in der Akte steht'); waehle(T, /Hildegard redet/); T.welt.zu(); assert.ok((T.S().flags[S('catalina')] || 0) >= 4);
  T.welt.stelle({ zeit: '15:00' }); T.welt.takt(16); T.welt.punkt(S('catalina')); assert.ok(!T.welt.blatt, 'Siesta: Fenster zu'); punkt(T, S('fensterladen')); assert.match(T.e.gesagt.join(' '), /Fensterladen ist zu/);
});

test('Postbote, Kinder, Tante Pepita, Juanito: Brief nach oben tragen, Ball schießen, Katzen füttern, hinten aufsteigen', () => {
  const T = stadt({ zeit: '09:30', ort: 'vara-de-rey', team: ['micha', 'hildegard'], sats: 1000, rng: () => 0.1 });
  // Brief: Aktivität weg bis zum Kathedralplatz
  sprich(T, S('postbote')); assert.match(waehle(T, /Brief nach oben/).text, /Einschreiben für den Küster/); T.welt.weiter(); assert.equal(T.welt.akt?.id, S('brief')); geh(T, 235, 100); laufe(T, 2); assert.ok(!T.welt.akt, `angekommen: ${T.e.gesagt.slice(-1)}`); T.welt.zu();
  assert.equal(merk(T, 'postbote').getragen, 1); assert.equal(T.e.sats, 1280); assert.ok(hatte(T, 'post'));
  T.welt.stelle({ zeit: '09:30', tag: 'mi' }); T.welt.takt(16); neben(T, S('postbote')); laufe(T, 1); assert.match((T.welt.blasen || []).map(b => b.text).join(' ') + T.e.gesagt.join(' '), /schnellen Beine|Lust\?/, 'er grüßt am nächsten Tag');
  // Pepita: um sieben in Sa Penya, die Katzen warten schon; helfen gibt Futter, Futter macht Katzen zutraulich
  T.welt.stelle({ zeit: '07:20' }); T.welt.takt(16); assert.equal(steht(T, S('pepita')).ort, O('sa-penya')); assert.ok([...Array(14)].filter((_, i) => steht(T, S(`katze#${i}`))?.ort === O('sa-penya')).length >= 6, 'die Katzen sind schon da');
  sprich(T, S('pepita')); waehle(T, /Beim Füttern helfen/); assert.equal(hat(T.S(), S('futter')), 2); T.welt.zu(); laufe(T, 10);
  const kz = [...Array(14)].map((_, i) => S(`katze#${i}`)).find(id => steht(T, id)); sprich(T, kz); waehle(T, /^Füttern/); assert.equal(merk(T, 'katze').satt, 1); assert.ok(hatte(T, 'katze')); T.welt.zu();
  // Kinder: Hildegard füttert alle; ab dann pfeifen sie, wenn einer klaut
  T.welt.stelle({ zeit: '10:30' }); T.welt.takt(16); sprich(T, S('kinder#0')); waehle(T, /Ball zurückschießen/); assert.equal(merk(T, 'kinder').tor, 1); T.welt.zu(); sprich(T, S('kinder#0')); waehle(T, /ob alle gegessen haben/); assert.equal(T.S().einmal[S('kinder-wache')], T.L().tag); T.welt.zu();
  // Juanito: Micha stellt den Vergaser ein, dafür zwei Freifahrten bis vor die Kathedrale
  sprich(T, S('moped')); waehle(T, /Vergaser/); assert.equal(merk(T, 'moped').frei, 2); T.welt.zu(); laufe(T, 15);
  sprich(T, S('moped')); assert.ok(!kann(T, /350 Sats/)); const sats = T.e.sats; waehle(T, /Freifahrt einlösen/); T.welt.takt(16); assert.equal(T.e.sats, sats); assert.equal(merk(T, 'moped').frei, 1);
  assert.ok(T.e.versetzt.some(v => JSON.stringify(v).includes('kathedralplatz')) || T.welt.kontext().orte.has(O('kathedralplatz')) || /kathedral/i.test(JSON.stringify(T.e.versetzt)), `oben abgesetzt: ${JSON.stringify(T.e.versetzt).slice(0, 200)}`); assert.ok(hatte(T, 'moped'));
});

test('Karikatur: verzerrt das Pixelgesicht zur Laufzeit (rein gerechnet, nichts gespeichert außer wer); das Blatt ist ein Ding', () => {
  // ein Gesicht aus Zahlen: Stirn dunkel, Mitte hell, Kinn mittel
  const px = new Uint8ClampedArray(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, v = y < 8 ? 60 : y < 22 ? 220 : 150; px[i] = v; px[i + 1] = v - 20; px[i + 2] = v - 40; px[i + 3] = 255; }
  const a = verzerre(px), b = verzerre(px); assert.equal(a.length, N * HOCH * 4); assert.deepEqual([...a], [...b], 'dasselbe Gesicht, dieselbe Karikatur');
  const breite = y => { let n = 0; for (let x = 0; x < N; x++) if (a[(y * N + x) * 4 + 3]) n++; return n; }; assert.ok(breite(36) > breite(3) + 6, `unten breiter als oben (Birne): ${breite(3)} / ${breite(36)}`);
  const farben = new Set(); for (let i = 0; i < a.length; i += 4) if (a[i + 3]) farben.add(`${a[i]},${a[i + 1]},${a[i + 2]}`); assert.ok(farben.size >= 3 && farben.size <= 6, `wenige Töne und Tusche: ${farben.size}`);
  const T = stadt({ zeit: '11:00', ort: 'vara-de-rey', team: ['viktor', 'hildegard'], sats: 2000, rng: () => 0.1 }), Z = fig(T, S('zeichner'));
  assert.equal(typeof Z.def.male, 'function', 'malt sein Blatt selbst'); const t0 = T.L().min;
  sprich(T, S('zeichner')); assert.equal(Z.def.zeigt ?? null, null, 'noch niemand gezeichnet'); assert.ok(kann(T, /Viktor zeichnen lassen \(600/) && kann(T, /Hildegard zeichnen lassen/) && !kann(T, /Micha zeichnen/), 'nur wer dabei ist');
  waehle(T, /Hildegard handelt/); T.welt.zu(); sprich(T, S('zeichner')); waehle(T, /Viktor zeichnen lassen \(350/); assert.match(T.welt.blatt?.text || T.e.gesagt.join(' '), /Kinn ist eine Unterstellung/); T.welt.zu(); for (let i = 0; i < 80 && T.welt.raffer > 1; i++) laufe(T, 0.5);
  assert.equal(T.e.sats, 1650); assert.equal(hat(T.S(), S('karikatur')), 1); assert.deepEqual(T.P().kari, ['viktor']); assert.ok(hatte(T, 'karikatur')); assert.ok(T.L().min - t0 >= 19, 'zwanzig Minuten stillsitzen');
  assert.ok(!JSON.stringify(T.S()).includes('data:image'), 'im Spielstand steht kein Bild');
  sprich(T, S('zeichner')); assert.deepEqual(Z.def.zeigt, { wer: 'viktor', name: 'Viktor' }, 'das Blatt zeigt den zuletzt Gezeichneten');
});

test('Statue, Gitarre, Trommler, Zopf: Viktor gewinnt das Anstarren, Hildegard singt, getrommelt wird nur zum Sonnenuntergang, der Zopf ist zu sehen', () => {
  const T = stadt({ zeit: '11:00', ort: 'obelisk', team: ['viktor', 'hildegard'], sats: 2000, rng: () => 0.9 });
  sprich(T, S('statue')); waehle(T, /Münze in den Hut/); T.welt.zu(); sprich(T, S('statue')); waehle(T, /Wer zuerst blinzelt/); fertig(T); assert.equal(merk(T, 'statue').besiegt, 1); assert.ok(hatte(T, 'statue-besiegt')); assert.equal(T.e.sats, 2000 - 50 + 120);
  sprich(T, S('statue')); assert.ok(!kann(T, /Wer zuerst blinzelt/)); T.welt.zu();
  // Zopf am Kai
  sprich(T, S('zopf-frau')); waehle(T, /Hildegard handelt/); T.welt.zu(); for (let i = 0; i < 80 && T.welt.raffer > 1; i++) laufe(T, 0.5); assert.ok(traegt(T.S(), S('zopf')), 'der Zopf sitzt'); assert.equal(T.e.sats, 2070 - 250); assert.ok(hatte(T, 'zopf'));
  // abends: Paco am Brunnen, Musik liegt auf dem Platz; Trommler an der Plaça de sa Riba
  assert.equal(steht(T, S('gitarrist')), null); T.welt.stelle({ zeit: '20:00' }); T.welt.takt(16); assert.equal(steht(T, S('gitarrist')).ort, O('placa-parc'));
  sprich(T, S('gitarrist')); waehle(T, /Hildegard singt mit/); assert.equal(merk(T, 'gitarrist').duett, 1); T.welt.zu(); sprich(T, S('gitarrist')); waehle(T, /Lied wünschen/); T.welt.zu(); assert.ok(T.S().zustand?.[S('ohrwurm')] || JSON.stringify(T.S()).includes(S('ohrwurm')), 'Ohrwurm');
  assert.ok(REG.orte.get(O('placa-parc')).klang.some(kl => kl.musik), 'Musik auf dem Platz');
  sprich(T, S('trommler#0')); waehle(T, /Mittrommeln/); fertig(T); assert.equal(merk(T, 'trommler').dabei, 1); assert.ok(hatte(T, 'trommel'));
  T.welt.stelle({ zeit: '20:00', tag: 'mi', wetter: 'regen' }); T.welt.takt(16); for (const id of ['gitarrist', 'trommler#0', 'zeichner', 'statue', 'zopf-frau']) assert.equal(steht(T, S(id)), null, `${id} bei Regen nicht da`);
});
