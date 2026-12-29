// Paket „weltlauf“, Punkt 32: Regen, Flut und danach. Die Leute fliehen nach innen, das Programm zieht um, Orte werden nass, rutschig, gesperrt;
// Treibgut, Aufräumen mit Ruf und Lohn am nächsten Morgen, Dinge, die es nur dann gibt.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { offenePost } from '../../js/ibiza/weltlauf/index.js';
import { welt } from './weltlauf-hilfe.mjs';
import { ohneZufall } from './hilfe.mjs';
ohneZufall('weltlauf'); // hier geht es ums Wetter: Stromausfall und Alarm prüft weltlauf-ereignisse

const wetter = (T, w) => { T.e.gesagt.length = 0; T.welt.stelle({ wetter: w }); T.vor(1); };
const sicht = (T, re) => [...K.REG.punkte.values()].filter(p => re.test(p.id) && K.gilt(p.wenn, T.welt.kontext())).length;

test('Regen: Durchsage, die Badegäste fliehen vom Pool in die Lobby, das Xtra Time füllt sich, Eimer und Kartenrunde stehen da', () => {
  const T = welt(); T.an('pool-palace'); T.welt.stelle({ zeit: '14:00', tag: 'mi' }); T.vor(1); const vorher = T.wo('weltlauf-badegast'); assert.ok(vorher.filter(p => p.karte === 'out').length === 12);
  wetter(T, 'regen'); assert.ok(T.e.gesagt.some(t => /Programm zieht in die Salinas-Halle/.test(t)) && T.welt.effekte.some(e => e.art === 'ruft' && e.text === 'REIN!')); assert.ok(!T.welt.effekte.some(e => e.art === 'fliegt'), 'nichts fliegt');
  T.vor(1); assert.ok(T.wo('weltlauf-badegast').some(p => p.karte === 'out'), 'sie sind erst unterwegs'); T.vor(30);
  assert.ok(T.wo('weltlauf-badegast').every(p => p.karte === 'lobby-palace') && T.wo('weltlauf-regengast').every(p => ['xtra-time', 'lobby-palace'].includes(p.karte)));
  assert.ok(K.gilt({ andrang: { ort: 'lobby-palace', ab: 20 } }, T.welt.kontext()), 'innen ist es voll'); assert.ok(T.wo('weltlauf-kartenspieler').length === 4 && sicht(T, /weltlauf-eimer/) === 3 && sicht(T, /weltlauf-nass/) >= 8);
  T.w = 0.1; T.geh('lobby-palace', 26, 12); T.sprich('weltlauf-kartenspieler'); T.waehle(/Mitspielen/); assert.equal(T.e.sats, 50_300);
  wetter(T, 'schoen'); assert.ok(T.e.gesagt.some(t => /Sonne ist wieder da|dampft/.test(t))); T.vor(30); assert.ok(T.wo('weltlauf-badegast').every(p => p.karte === 'out'), 'und wieder hinaus');
});

test('Die Stimmung kippt oder wird gut: Lagerkoller im Gedränge, gemütlich im Zimmer, Regentanz draußen', () => {
  const T = welt({ wetter: 'regen' }); T.geh('lobby-palace', 12, 20); T.welt.stelle({ zeit: '14:00', werte: { 'weltlauf-trubel': 70 } }); assert.ok(T.aktiv('weltlauf-lagerkoller'));
  T.geh('wing-3000', 2, 23); T.welt.stelle({ werte: { 'weltlauf-trubel': 20, erholung: 40 } }); assert.ok(T.aktiv('weltlauf-regengemuetlich')); const e = T.s().werte.erholung; T.vor(30); assert.ok(T.s().werte.erholung > e);
  T.geh('out', 59, 65); const s = T.s().werte['weltlauf-stimmung']; assert.equal(T.punkt('weltlauf-regentanz').art, 'akt'); T.welt.aktKnopf('ab'); T.akt('weltlauf-regentanz'); assert.ok(T.s().werte['weltlauf-stimmung'] >= s + 8 && T.s().werte.nass > 40);
});

test('Flut: Sandsackkette, Sandsäcke, Zentropia und Fitnessraum zu, Lobby rutschig, Matratzenfahrt, Sandsack schleppen', () => {
  const T = welt(); T.geh('out', 60, 64); T.welt.stelle({ zeit: '14:00' }); wetter(T, 'flut'); assert.ok(T.e.gesagt.some(t => /in der Lobby/.test(t))); T.vor(3);
  assert.equal(T.wo('weltlauf-sackkette').length, 7); assert.ok(new Set(T.wo('weltlauf-sackkette').map(p => Math.round(p.y * 2))).size === 1, 'in einer Reihe'); assert.ok(sicht(T, /weltlauf-sack-/) === 9);
  for (const o of ['spa', 'gym', 'kinderpool-palace', 'spielplatz']) assert.equal(K.zugang(o, T.welt.kontext()).ok, false, o);
  assert.ok(T.welt.steigEin('weltlauf-matratze')); T.welt.takt(16); assert.ok(T.v.st.speedMult > 1 && T.s().in === 'weltlauf-matratze'); T.welt.steigAus(); assert.ok(T.s().werte.nass > 0 && T.s().alben['weltlauf-momente']['weltlauf-m-matratze'] != null);
  T.punkt('weltlauf-sandsackstapel'); assert.equal(T.welt.akt.id, 'weltlauf-sandsack'); T.geh('lobby-palace', 28, 28); T.welt.takt(300); assert.equal(T.s().ruf.personal, 2); T.welt.takt(16); assert.ok(T.aktiv('weltlauf-rutschig'));
  assert.equal(T.punkt('weltlauf-flutbar-innen').art, 'karte'); T.w = 0.01; const n = T.s().zaehler['weltlauf-ausgerutscht'] || 0; T.vor(1); assert.equal(T.s().zaehler['weltlauf-ausgerutscht'], n + 1, 'ausgerutscht');
});

test('Wer im gesperrten Bereich steht, wenn das Wasser kommt, wird hinausgewinkt; wer davor steht, kommt nicht hinein', () => {
  for (const [o, x, y] of [['spielplatz', 141, 62], ['kinderpool-palace', 71, 133]]) { const T = welt(); T.geh('out', x, y); T.welt.stelle({ zeit: '14:00' }); T.vor(1); assert.ok(T.welt.kontext().orte.has(o)); wetter(T, 'flut'); T.vor(1); assert.ok(!T.welt.kontext().orte.has(o), o); const v = { ...T.v.u }; T.v.u.x = x; T.v.u.y = y; T.welt.takt(16); T.welt.takt(16); assert.ok(!T.welt.kontext().orte.has(o) && Math.hypot(T.v.u.x - v.x, T.v.u.y - v.y) < 2, `${o} bleibt zu`); }
});

test('Nach der Flut: Liegen im Pool, Schlamm, Pfützen, Putzkolonne mit Besen, Beschwerden, Fotografen, ein Flamingo; der Pool sieht anders aus als sonst', () => {
  const T = welt(); T.geh('out', 60, 64); T.welt.stelle({ zeit: '14:00' }); const trocken = sicht(T, /weltlauf-(lache|schlamm|liegeimpool|gut|sack|sperre|pfuetze)/); wetter(T, 'flut'); wetter(T, 'nachflut'); assert.ok(T.e.gesagt.some(t => /Freiwillige bitte zu Eusebio/.test(t))); T.vor(30);
  assert.equal(trocken, 0); assert.ok(sicht(T, /weltlauf-(lache|schlamm|liegeimpool|gut|sack|sperre|pfuetze)/) >= 40);
  assert.ok(T.wo('weltlauf-schieber').length === 6 && T.wo('weltlauf-schieber').every(p => p.p.e.als.hand === 'besen')); assert.equal(T.wo('weltlauf-beschwerde').length, 5); assert.equal(T.wo('weltlauf-katastrophentourist').length, 5); assert.ok(T.wo('weltlauf-badegast').every(p => p.tut === 'fotografiert die Schäden'));
  T.sprich('weltlauf-flamingo'); T.waehle(/Foto/); assert.ok(T.s().alben['weltlauf-momente']['weltlauf-m-flamingo'] != null); T.w = 0.1; T.geh('lobby-palace', 31, 24); T.sprich('weltlauf-beschwerde'); T.waehle(/Mitbeschweren/); assert.ok(T.e.sats === 50_600 && T.s().ruf.personal === -3);
});

test('Treibgut: jeden Tag woanders, in die Tasche, zurück an Herrn Pohlmann gegen Sats', () => {
  const T = welt(); T.geh('out', 60, 64); T.welt.stelle({ zeit: '14:00', wetter: 'nachflut' }); T.vor(1);
  for (const g of ['ente', 'flipflop', 'flaschenpost', 'schwimmfluegel']) { T.punkt(`weltlauf-gut-${g}`); assert.equal(T.s().tasche[`weltlauf-${g}`], 1, g); T.welt.zu(); assert.equal(T.welt.punkt(`weltlauf-gut-${g}`), null); }
  assert.match(T.sprich('weltlauf-sucher').text, /in der Tasche/); T.waehle(/Flaschenpost/); T.sprich('weltlauf-sucher'); T.waehle(/Badeente/); assert.ok(T.e.sats === 50_400 && !T.s().tasche['weltlauf-ente'] && T.s().merk['weltlauf-sucher'].zurueck === 2);
});

test('Aufräumen: drei Mal helfen, Eusebio dankt, am Morgen ein goldenes Bändchen, das um Mitternacht verfällt; Gummistiefel gegen Rutschen', () => {
  const T = welt({ wetter: 'nachflut' }); T.w = 0.9; T.geh('lobby-palace', 30, 29); T.welt.stelle({ zeit: '14:00' }); T.vor(1); assert.ok(T.aktiv('weltlauf-rutschig'));
  T.sprich('weltlauf-paco'); T.waehle(/Gummistiefel/); T.welt.takt(16); assert.ok(!T.aktiv('weltlauf-rutschig'), 'zwei linke, aber sie halten');
  assert.equal(T.punkt('weltlauf-schieberstelle').art, 'akt'); T.welt.aktKnopf('ab'); T.akt('weltlauf-wischen'); T.sprich('weltlauf-paco'); T.waehle(/Was fehlt noch/); assert.match(T.welt.blatt.text, /Noch zwei Sachen/);
  T.geh('out', 62, 97); assert.equal(T.punkt('weltlauf-treibliege').art, 'akt'); T.welt.aktKnopf('ab'); T.akt('weltlauf-bergen'); T.geh('out', 82, 135); assert.equal(K.zugang('kinderpool-palace', T.welt.kontext()).ok, false); T.punkt('weltlauf-schaufel-0'); T.welt.aktKnopf('ab'); T.akt('weltlauf-schaufeln-0'); assert.equal(K.zugang('kinderpool-palace', T.welt.kontext()).ok, true, 'selbst freigeschaufelt');
  const r = T.s().ruf.personal; assert.ok(r >= 6); assert.match(T.sprich('weltlauf-paco').text, /Dreimal angepackt/); assert.ok(T.s().ruf.personal === r + 5);
  T.morgen(); assert.equal(T.s().band, 'blau'); T.geh('lobby-palace', 32, 23); assert.ok(offenePost(T.welt.kontext()).some(b => b.id === 'aufgeraeumt')); while (T.s().band !== 'gold') { T.punkt('weltlauf-postfach'); } assert.equal(T.s().band, 'gold'); T.morgen(); assert.ok(T.s().band === 'blau' && T.buch(/nur geliehen/));
  const U = welt({ wetter: 'nachflut' }); U.geh('lobby-palace', 32, 23); U.vor(1); U.s().flags['weltlauf-g-aufgeraeumt'] = true; U.s().band = 'gold'; assert.match(U.punkt('weltlauf-postfach').text, /Gold habt ihr schon/); U.morgen(); assert.equal(U.s().band, 'gold', 'eigenes Gold bleibt');
});

test('Bei jedem Wetter hat die Lobby ihre eigene Kulisse', () => { const k = new Set(); for (const w of ['schoen', 'regen', 'flut']) { const T = welt({ wetter: w }); T.geh('lobby-palace', 30, 28); T.welt.stelle({ zeit: '14:00' }); T.welt.takt(600); k.add(T.welt.kulisse); } assert.equal(k.size, 3); });
