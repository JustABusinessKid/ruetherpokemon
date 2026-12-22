// Ibiza-Welt: das Probe-Paket (test/ibiza-welt/probe/paket.js) benutzt jeden Baustein einmal, durch die Laufzeit der Welt hindurch.
// Es liegt nur im Test-Ordner und wird hier eingehängt: Für nichts davon musste eine gemeinsame Datei geändert werden.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { setWetter, stelle } from '../../js/ibiza/uhr.js';
import { clean as cleanMsg, extKinds } from '../../js/online-merge.js';
import { createQuest, tick } from '../../js/quest/engine.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { makeFighter } from '../../js/battle.js';
import { pruefePaket, pruefeNaehte, testWelt, fakeG } from './hilfe.mjs';
import probe from './probe/paket.js';

K.installiere(probe);
const frisch = (x = {}) => { stelle({ versatz: 0 }); const T = testWelt(x); return T; };

test('Probe-Paket besteht die Pflichtprüfungen des Rahmens', () => { pruefePaket('probe', { ohneDateien: true }); pruefeNaehte(); });

test('Welt starten: Startausstattung, Uhr und Ort in der Anzeige, Stand wird gesichert', () => {
  const T = frisch(), v = T.view('out', 55, 48);
  assert.ok(v.ebene && T.welt.stand.tasche.handtuch === 1 && T.welt.stand.tasche['probe-hut'] === 1, 'erstes: einmalige Ausstattung');
  T.welt.stelle({ zeit: '08:00', tag: 'mo' });
  T.welt.takt(600);
  const h = T.welt.hud();
  assert.deepEqual([h.zeit, h.tag, h.phase, h.wetter, h.ort, h.band], ['08:00', 'Montag', 'Frühstück', 'Sonne', 'Vor dem La Sal', 'blau']);
  v.ebene.verlaesst();
  assert.deepEqual(T.welt.stand.ort, { karte: 'out', x: 55, y: 48 });
  const T2 = frisch(); T2.e.save = JSON.parse(JSON.stringify(T.e.save)); T2.view('out', 55, 48);
  assert.equal(T2.welt.stand.tasche['probe-hut'], 1, 'kein zweites Mal'); assert.equal(K.hat(T2.welt.stand, 'handtuch'), 1);
});

test('Figur antippen: hinlaufen, Gespräch, Dosenbier geben, Folge für später; die Ebene zeichnet ohne Fehler', () => {
  const T = frisch(), v = T.view('out', 52, 50);
  T.welt.stelle({ zeit: '06:00', gib: { dosenbier: 1 } });
  T.welt.takt(16);
  const g = fakeG(), sicht = { x0: 40, y0: 40, x1: 70, y1: 60 };
  for (const e of ['boden', 'figuren', 'oben']) v.ebene.male(e, g, sicht, 1000);
  v.ebene.schirm(g, 360, 640);
  assert.equal(v.ebene.tipp(55.5, 47.2), true, 'Tipp auf Hildegard');
  assert.ok(v.ging.length === 1 && T.welt.blatt === null, 'die Reisegruppe läuft erst hin');
  T.welt.takt(16);
  assert.ok(T.welt.blatt?.art === 'rede' && T.welt.blatt.name === 'Hildegard' && T.welt.blatt.gesicht === 'hildegard', 'nah genug: das Gespräch ist offen');
  assert.match(T.welt.blatt.text, /Viertel vor sechs/);
  T.welt.weiter();
  assert.equal(T.welt.blatt, null);
  T.welt.stelle({ zeit: '09:00' });
  const b = T.welt.sprich('probe-hildegard');
  assert.equal(b.wahl[0].text, 'Dosenbier geben');
  T.welt.waehle(0);
  assert.equal(T.welt.blatt.text, 'Na gut. Aber nur eins.');
  T.welt.weiter();
  assert.match(T.welt.sprich('probe-hildegard').text, /Du schon wieder/);
  T.welt.zu();
  assert.equal(v.ebene.tipp(20, 20), false, 'Tipp ins Leere: normaler Laufbefehl');
});

test('Karte bestellen mit Wartezeit, Zustand danach, Tasche und Kleidung, Tagebuch und Album', () => {
  const T = frisch({ rng: () => 0.9 }), v = T.view('lobby-palace', 6, 31);
  T.welt.stelle({ zeit: '20:10' }); T.welt.takt(16);
  assert.equal(T.welt.punkt('probe-bar').art, 'karte');
  T.welt.bestelle('probe-zuckerbombe');
  assert.equal(T.welt.blatt.art, 'warte');
  T.welt.takt(40_000);
  assert.ok(T.welt.blatt.art === 'karte' && T.welt.stand.werte.pegel > 20, 'serviert');
  T.welt.bestelle('probe-schirmchen'); T.welt.takt(40_000); T.welt.bestelle('probe-zuckerbombe'); T.welt.takt(40_000);
  T.welt.takt(16);
  assert.ok(K.aktivVon(T.welt.stand).includes('betrunken') && K.aktivVon(T.welt.stand).includes('probe-zuckerschock'));
  assert.ok(v.st.speedMult !== 1, 'der Zustand ändert das Tempo der Reisegruppe');
  T.welt.zu();
  const daneben = v.ebene.tipp(30, 30);
  assert.ok(daneben && daneben !== true && (daneben.x !== 30 || daneben.y !== 30), 'betrunken tippt man daneben');
  T.welt.tasche();
  assert.deepEqual(T.welt.blatt.dinge.map(d => [d.id, d.an]).sort(), [['handtuch', false], ['probe-hut', false], ['zimmerkarte', false]]);
  T.welt.benutze('probe-hut');
  assert.ok(K.traegt(T.welt.stand, { tag: 'sonnenschutz' }) && T.welt.blatt.dinge.find(d => d.id === 'probe-hut').an);
  v.ebene.male('oben', fakeG(), { x0: 0, y0: 0, x1: 40, y1: 40 }, 0);
  T.welt.buch();
  assert.ok(T.welt.blatt.heute.some(e => /Probe-Cocktailkarte: Zuckerbombe/.test(e.text)) && T.welt.blatt.werte.length === 8 && T.welt.blatt.zust.length >= 2);
  T.welt.album();
  assert.deepEqual(T.welt.blatt.liste.map(a => [a.id, a.n, a.von]), [['probe-cocktails', 2, 3], ['probe-fotos', 0, 2]]);
  T.welt.album('probe-fotos');
  assert.deepEqual(T.welt.blatt.eintraege.map(e => [e.name, e.text]), [['Pool im Regen', 'Nur bei Regen.'], ['???', 'Ganz früh.']]);
});

test('Sammeln nach Ort, Uhrzeit und Wetter; Fundstück an wechselnder Stelle; Laden', () => {
  const T = frisch(), v = T.view('out', 52, 105);
  T.welt.stelle({ zeit: '12:00' }); T.welt.takt(1100);
  T.welt.punkt('probe-motiv-regen');
  assert.equal(T.welt.stand.alben['probe-fotos'], undefined, 'bei Sonne kein Regen-Motiv');
  T.welt.stelle({ wetter: 'regen' }); T.welt.takt(1100);
  assert.equal(v.ebene.tipp(52.5, 105.5), true);
  assert.ok(T.welt.stand.alben['probe-fotos']['probe-regenpool'] != null, 'Motiv nur bei Regen');
  T.welt.stelle({ wetter: 'schoen', zeit: '06:00' }); T.welt.takt(1100);
  T.welt.punkt('probe-motiv-frueh');
  assert.ok(T.welt.stand.lohn['probe-fotos:0'] && T.e.sats === 5500, 'Album voll: Belohnung');
  const vor = K.hat(T.welt.stand, 'dosenbier');
  T.welt.punkt('probe-fund'); assert.equal(K.hat(T.welt.stand, 'dosenbier'), vor + 1);
  T.welt.punkt('probe-fund'); assert.equal(K.hat(T.welt.stand, 'dosenbier'), vor + 1, 'heute nichts mehr');
  // Laden: lange Hose kaufen, sie wird getragen, abends kommt man damit ins La Sal
  T.welt.punkt('probe-laden'); T.welt.waehle(0);
  assert.ok(T.e.sats === 4700 && K.traegt(T.welt.stand, { tag: 'lange-hose' }));
  T.welt.stelle({ zeit: '19:00' });
  assert.equal(T.welt.darfDurch('la-sal'), true);
  assert.equal(T.welt.darfDurch('xtra-time'), false, 'ohne goldenes Bändchen');
  assert.equal(T.welt.darfDurch('back'), true);
});

test('Nebenbei: bleiben, anstehen mit Vordrängeln, schmuggeln an Wächtern vorbei, Liege reservieren und teilen', () => {
  const T = frisch(), v = T.view('lobby-palace', 10, 20);
  T.welt.stelle({ zeit: '11:00' }); T.welt.takt(16);
  const e0 = T.welt.stand.werte.erholung;
  T.welt.punkt('probe-sauna');
  assert.equal(T.welt.blatt.art, 'akt');
  for (let i = 0; i < 6; i++) T.welt.takt(1000);
  assert.ok(!T.welt.akt && T.welt.stand.werte.erholung > e0 + 15 && K.aktivVon(T.welt.stand).includes('probe-sauna'), 'eine halbe Urlaubsstunde in fünf Sekunden, Zustand danach');
  T.welt.punkt('probe-sauna'); v.u.x = 30; v.u.y = 28; T.welt.takt(500);
  assert.ok(!T.welt.akt, 'weggegangen: abgebrochen');
  // anstehen vor dem La Sal, vordrängeln geht schief (Würfel 0,5 gegen 0,2), dann ist man dran: die Karte geht auf
  const A = frisch(), va = A.view('out', 54, 49);
  A.welt.stelle({ zeit: '08:00' }); A.welt.takt(16);
  A.welt.punkt('probe-schlange');
  assert.equal(A.welt.blatt.art, 'akt');
  A.welt.aktKnopf('vor');
  assert.equal(A.welt.stand.ruf.personal, -2);
  for (let i = 0; i < 40 && A.welt.akt; i++) A.welt.takt(1000);
  assert.equal(A.welt.blatt?.art, 'karte', 'dran: Buffet');
  // schmuggeln: Brötchen aus dem La Sal zum Pool; steht Personal daneben, ist alles weg
  const S = frisch(), vs = S.view('la-sal', 9, 9);
  S.welt.stelle({ zeit: '08:00' }); S.welt.takt(16);
  S.welt.punkt('probe-schmuggel');
  assert.equal(K.hat(S.welt.stand, 'probe-brot'), 3);
  S.welt.takt(500); assert.ok(S.welt.akt, 'unterwegs');
  vs.ebene.verlaesst(); const vo = S.view('out', 54, 106); S.welt.takt(500);
  assert.ok(!S.welt.akt && S.welt.stand.ruf.familie === 3 && K.hat(S.welt.stand, 'probe-brot') === 3, 'am Pool angekommen');
  const E = frisch(), ve = E.view('out', 54, 49);
  E.welt.stelle({ zeit: '06:45' }); E.welt.takt(16); // das Personal dreht seine Runde vor dem La Sal
  E.welt.tun({ aktivitaet: 'probe-schmuggeln' });
  let erwischt = false;
  for (let i = 0; i < 400 && !erwischt; i++) { E.e.t += 5000; E.welt.takt(100); erwischt = !E.welt.akt; }
  assert.ok(erwischt && K.hat(E.welt.stand, 'probe-brot') === 0 && E.welt.stand.ruf.personal === -3, 'erwischt');
  // Liege: mit Handtuch reservieren, geht an den anderen Spieler (Online-Art); Hildegards Liege ist besetzt
  const L = frisch(), vl = L.view('out', 55, 106);
  L.welt.stelle({ zeit: '12:00' }); L.welt.takt(16);
  L.welt.tun({ platz: ['probe-liege', 0] });
  assert.ok(!L.welt.blatt.frei && /Hildegard/.test(L.welt.blatt.text), 'Liege 0: Hildegard liegt da');
  L.welt.tun({ platz: ['probe-liege', 3] });
  assert.ok(L.welt.blatt.frei); L.welt.platzKnopf();
  assert.ok(K.hat(L.welt.stand, 'handtuch') === 0 && L.e.gesendet[0][0] === 'ibiza-probe-liege' && L.e.gesendet[0][1].p === 'pool-palace:liege:3');
  L.welt.tun({ platz: ['probe-liege', 4] }); L.welt.platzKnopf();
  assert.ok(L.e.gesagt.includes('Ohne Handtuch keine Liege.'));
  vl.ebene.male('boden', fakeG(), { x0: 40, y0: 95, x1: 70, y1: 115 }, 0);
  // der andere Spieler hat Liege 5
  const O = frisch({ online: { fach: () => ({ 'pool-palace:liege:5': { id: 'btc', name: 'BTC', bis: 9e15 } }), send() {}, ich: () => 'adolf' } }); O.view('out', 55, 106);
  O.welt.stelle({ zeit: '12:00' }); O.welt.tun({ platz: ['probe-liege', 5] });
  assert.equal(O.welt.blatt.text, 'Belegt von BTC.');
});

test('Online-Art für geteilte Plätze: angemeldet, lehnt Müll ab, wer zuerst kommt, hat die Liege', () => {
  assert.ok(extKinds().includes('ibiza-probe-liege'));
  assert.equal(cleanMsg('ibiza-probe-liege', { p: 'la-sal:sitz:1', bis: 5 }), null, 'nur erlaubte Orte');
  assert.deepEqual(cleanMsg('ibiza-probe-liege', { p: 'pool-palace:liege:3', bis: 5000.7, x: 1 }), { p: 'pool-palace:liege:3', bis: 5000 });
  const art = K.REG.arten.get('ibiza-probe-liege'), fach = {}, sp = { players: { a: { nickname: 'Adolf' }, b: { nickname: 'BTC' } } };
  art.apply(fach, { id: 'a', t: 1000, d: { p: 'pool-palace:liege:3', bis: 9000 } }, sp);
  art.apply(fach, { id: 'b', t: 2000, d: { p: 'pool-palace:liege:3', bis: 99_000 } }, sp);
  assert.deepEqual(fach, { 'pool-palace:liege:3': { id: 'a', name: 'Adolf', bis: 9000 } });
  art.apply(fach, { id: 'b', t: 9500, d: { p: 'pool-palace:liege:3', bis: 99_000 } }, sp);
  assert.equal(fach['pool-palace:liege:3'].id, 'b', 'abgelaufen: der andere bekommt sie');
  art.apply(fach, { id: 'b', t: 9600, d: { p: 'pool-palace:liege:3', bis: 0 } }, sp);
  assert.deepEqual(fach, {}, 'freigegeben');
});

test('Missions-Startpunkt: Markierung am Ort, Start aus der Welt, Mission läuft in der Quest-Engine, Buchung, Stelle gemerkt', () => {
  const T = frisch(), v = T.view('lobby-palace', 29, 23);
  T.welt.stelle({ zeit: '23:30' }); T.welt.takt(1100);
  T.welt.tun({ mission: 'probe-klingel' });
  assert.ok(!T.welt.blatt.ok && T.welt.blatt.text === 'Nachts klingelt hier keiner.');
  T.welt.zu();
  T.welt.stelle({ zeit: '10:00' }); T.welt.takt(1100);
  assert.equal(v.ebene.tipp(29.5, 22.5), true, 'Tipp auf die Markierung an der Rezeption');
  assert.deepEqual([T.welt.blatt.art, T.welt.blatt.name, T.welt.blatt.sats, T.welt.blatt.neu], ['mission', 'Die Klingel', 1000, true]);
  T.welt.missionLos();
  assert.equal(T.e.missionen[0].mission, 'iw-probe-klingel');
  assert.deepEqual(T.welt.stand.ort, { karte: 'lobby-palace', x: 29, y: 23 }, 'Rückweg: dieselbe Stelle');
  // die Mission selbst: echte Engine bis zum Erfolg
  const st = createQuest({ mission: EVENT_BY_ID['iw-probe-klingel'], team: [makeFighter(RUETHER_BY_ID.christian, { uid: 't', id: 'christian', rarity: 'normal', level: 5 })], rng: () => 0.5 });
  tick(st, 0, [{ type: 'interact', unit: 0, obj: st.objs.find(o => st.legend[o.ch]?.goal).id }]);
  for (let i = 0; i < 400 && !st.over; i++) tick(st, 50);
  assert.equal(st.over?.result ?? st.result, 'success');
  assert.deepEqual(T.welt.missionEnde('probe-klingel', { result: 'success' }), { ok: true, erst: true, sats: 1000 });
  assert.deepEqual(T.welt.missionEnde('probe-klingel', { result: 'success' }), { ok: true, erst: false, sats: 100 });
  assert.deepEqual(T.welt.missionEnde('probe-klingel', { result: 'fail' }), { ok: false, erst: false, sats: 0 });
  assert.ok(T.e.sats === 6100 && T.welt.stand.missionen['probe-klingel'].n === 2 && T.welt.stand.ruf.personal === 2 && T.welt.stand.buch.some(e => /Mission geschafft: Die Klingel/.test(e.text)));
});

test('Weltlauf: Ereignis und Themenabend werden angesagt und stehen im Tagebuch; neuer Tag; Spruch der eigenen Rüther; Haken des Pakets', () => {
  const T = frisch({ team: ['micha', 'viktor'], rng: () => 0.01 }), v = T.view('out', 55, 48);
  T.welt.stelle({ zeit: '13:58', tag: 'mo' }); T.welt.takt(16);
  T.vor(4);
  assert.ok(T.e.gesagt.includes('Feueralarm! Alle in die Lobby.') && T.welt.stand.buch.some(e => /Probealarm/.test(e.text)));
  T.welt.stelle({ zeit: '18:29' }); T.welt.takt(16); T.vor(2);
  assert.ok(T.e.gesagt.includes('Heute Abend: alles in Weiß.') && T.welt.hud().thema === 'Probe in Weiß');
  T.welt.stelle({ werte: { 'probe-zucker': 90, satt: 60, erholung: 50, laune: 60, sonne: 10, nass: 0, kater: 0, pegel: 0 } }); // nur der Zuckerschock ist aktiv
  for (let i = 0; i < 80; i++) T.welt.takt(1000);
  assert.ok(T.e.gesagt.includes('Ich seh Farben, die die PS3 nicht kann.'), 'Micha kommentiert den Zuckerschock');
  const tag = T.welt.lage.tag;
  T.welt.stelle({ zeit: '06:00' }); T.welt.takt(16);
  assert.equal(T.welt.lage.tag, tag + 1);
  assert.ok(T.e.gesagt.some(x => /Ein neuer Urlaubstag/.test(x)) && T.welt.stand.buch.some(e => e.text === 'Die Nacht war zappelig.'));
  v.ebene.verlaesst(); T.view('la-sal', 10, 12); T.welt.takt(16);
  assert.equal(T.welt.stand.pakete.probe.besuche, 1, 'on.ort');
});
