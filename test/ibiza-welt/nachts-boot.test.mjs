// Ibiza-Welt, Paket „nachts“, Punkt 3: das Boot ohne Licht. Zusehen, tragen, bestellen, mitfahren, klauen (Jagd), verpfeifen, jeweils mit dem Tag danach.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WT, REG, ORTE, hat } from '../../js/ibiza/index.js';
import { nacht, geh, punkt, sprich, waehle, laufe, fertig, steht, hatte, N } from './nachts-hilfe.mjs';
import { inhalt, INHALT } from '../../js/ibiza/nachts/schmuggel.js';

const TI = N('schmuggler'), FR = N('fracht'), KI = N('kiste'), v = T => T.S().merk[TI]?.v || 0;
const gehoert = T => REG.pakete.get('nachts').gehoert(T.welt.kontext()).map(z => z.text);
const boot = x => nacht({ tag: 'di', zeit: '01:45', ...x });
const morgen = (T, zeit, tage = 1) => T.welt.stelle({ zeit, tag: WT[(T.L().wt + tage) % 7] });

test('Das Boot kommt an drei Tagen an drei Strände, nur trocken; die Uhr sagt es nicht durch, der Ort schon', () => {
  for (const [tag, ort] of [['di', 'strand-ost'], ['do', 'strand-palace'], ['so', 'strand-mitte']]) { const T = boot({ tag }); assert.equal(steht(T, TI).ort, ort); assert.ok(steht(T, N('traeger'))); assert.ok(!T.e.gesagt.some(t => /Boot ohne Licht$/.test(t)), 'keine Durchsage'); }
  assert.equal(steht(boot({ tag: 'mi' }), TI), null); assert.equal(steht(boot({ wetter: 'regen' }), TI), null);
  const T = boot(), p = steht(T, TI); geh(T, 'out', p.x, p.y); T.vor(1); assert.ok(T.e.gesagt.some(t => /Ein Motor, ganz leise/.test(t)));
  assert.ok(new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => inhalt({ l: { tag: 9000 + i } }).id)).size >= 4, 'jede Nacht etwas anderes'); assert.equal(INHALT.length, 5);
});

test('Zusehen, tragen, bestellen, mitfahren: Vertrauen wächst über Nächte, am Morgen steht die Kiste im Flur', () => {
  const T = boot(), S = T.S; punkt(T, N('kisten-di')); waehle(T, /zusehen/); fertig(T); assert.equal(v(T), 1); assert.ok(hatte(T, FR, N('f-gesehen')));
  sprich(T, TI); assert.ok(T.welt.blatt.wahl.some(o => /bestellen/.test(o.text) && o.aus && /ab Vertrauen 3/.test(o.grund))); const s0 = T.e.sats; waehle(T, /Beim Tragen/); assert.equal(T.welt.akt.id, N('tragen')); geh(T, 'out', ...mitte('zufahrt-strand')); laufe(T, 2); assert.ok(!T.welt.akt, 'angekommen'); T.welt.zu();
  assert.equal(v(T), 3); assert.equal(hat(S(), KI), 1); assert.ok(T.e.sats >= s0 + 700);
  T.welt.stelle({ zeit: '02:20' }); sprich(T, TI); waehle(T, /bestellen/); waehle(T, /^Hummus/); T.welt.zu(); morgen(T, '08:00'); assert.ok(gehoert(T).some(t => /Bestellung ist da/.test(t)) && gehoert(T).some(t => /3 von 6/.test(t)), 'steht unter „Man hört“'); assert.match(punkt(T, N('lieferung')).text, /vor eurer Tür/); waehle(T, /Aufmachen/); assert.equal(hat(S(), N('hummus')), 1); assert.ok(hatte(T, FR, N('f-lieferung')));
  const h = T.e.sats; T.welt.stelle({ zeit: '16:00' }); if (!steht(T, 'familie-moshe')) T.welt.stelle({ zeit: '11:00' }); sprich(T, 'familie-moshe'); waehle(T, /Zwölf Gläser/); assert.ok(T.e.sats >= h + 1400, 'Moshe zahlt');
  S().merk[TI].v = 6; T.welt.stelle({ zeit: '01:50', tag: 'do' }); sprich(T, TI); waehle(T, /mitfahren/); fertig(T); assert.ok(hatte(T, FR, N('f-boot'))); assert.ok(T.welt.kontext().orte.has('rettungsturm'), 'am Turm abgesetzt');
  T.welt.stelle({ zeit: '11:00', tag: 'fr' }); assert.match(sprich(T, TI).text, /zwinkert/);
});
const mitte = id => { const [a, b, c, d] = ORTE[id].rect; return [(a + c) / 2, (b + d) / 2]; };

test('Kiste klauen: Jagd; gefasst = Kiste weg und nass, entkommen = Kiste bleibt; Tito merkt es sich, Brötchen versöhnen', () => {
  const T = boot(), S = T.S; punkt(T, N('kisten-di')); waehle(T, /mitnehmen/); T.welt.zu(); assert.ok(T.welt.jagd, 'Jagd läuft'); assert.equal(hat(S(), KI), 1); assert.ok(S().akte.length);
  for (let i = 0; i < 120 && T.welt.jagd; i++) laufe(T, 1); assert.ok(!T.welt.jagd); assert.equal(hat(S(), KI), 0, 'stehen geblieben: gefasst'); assert.ok(S().leib?.christian?.werte.nass > 40 || S().werte.nass > 40);
  const E = boot(); punkt(E, N('kisten-di')); waehle(E, /mitnehmen/); E.welt.zu(); laufe(E, 1); geh(E, 'out', 30, 60); for (let i = 0; i < 60 && E.welt.jagd; i++) laufe(E, 1); assert.ok(!E.welt.jagd); assert.equal(hat(E.S(), KI), 1, 'entkommen'); assert.ok(hatte(E, FR, N('f-geklaut')));
  E.welt.stelle({ zeit: '02:10' }); assert.match(sprich(E, TI).text, /enttäuscht/); assert.ok(gehoert(E).some(t => /800 Sats oder ein Nachtbrötchen/.test(t))); E.welt.stelle({ gib: { [N('broetchen')]: 1 } }); E.welt.zu(); sprich(E, TI); waehle(E, /Warme Brötchen/); assert.equal(v(E), 1); assert.equal(E.S().merk[TI].beklaut, 0);
});

test('Verpfeifen: Boot weg, Finderlohn, am Morgen Leberwurst am Buffet, Tito kennt einen nicht mehr', () => {
  const T = boot(), s0 = T.e.sats; const wer = steht(T, 'gaeste-security-nacht') ? 'gaeste-security-nacht' : 'weltlauf-nachtwache'; sprich(T, wer); waehle(T, /Boot ohne Licht/); T.vor(2);
  assert.ok(!T.L().ereignisse.includes(N('schmuggel')), 'abgefahren'); assert.equal(steht(T, TI), null); assert.ok(T.e.sats >= s0 + 800); morgen(T, '08:00'); assert.match(punkt(T, N('razzia-buffet')).text, /Leberwurst/); T.welt.stelle({ zeit: '11:00' }); assert.match(sprich(T, TI).text, /Taschenlampe/);
});

test('Die Kiste passt in den Handel: Diebesgut, Hehlerpreis, Inhalt für Familie, Kinderpool und Garten', () => {
  assert.ok(REG.dinge.get(KI).tags.includes('diebesgut') && REG.dinge.get(KI).hehler > 0);
  const T = nacht({ zeit: '12:00' }), S = T.S; T.welt.stelle({ gib: { [N('leberwurst')]: 1, [N('ente')]: 5, [N('zwerg')]: 1 } }); const r = S().ruf.familie || 0; sprich(T, 'familie-hildegard'); waehle(T, /Grobe Leberwurst/); assert.ok(S().ruf.familie > r);
  punkt(T, N('enten')); waehle(T, /aussetzen/); T.welt.zu(); assert.equal(hat(S(), N('ente')), 0); assert.match(punkt(T, N('enten')).text, /gelb/); punkt(T, N('zwerg')); waehle(T, /hinstellen/); T.welt.zu(); assert.match(punkt(T, N('zwerg-da')).name, /Manfred/);
});
