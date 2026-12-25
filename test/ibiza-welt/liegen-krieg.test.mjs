// Ibiza-Welt, Paket „liegen“, Punkt 25: der Liegen-Krieg, durch die Laufzeit der Welt gespielt. Die Figuren sind Testfiguren mit den Kennungen
// und Tags von familie und gaeste (dort noch Stubs); sie stehen nur in dieser Datei.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle, setWetter } from '../../js/ibiza/uhr.js';
import * as F from '../../js/ibiza/figuren.js';
import { PLAETZE, LIEGEN_ORTE, BEOB, aktId, ertrag, frist, liegeInfo } from '../../js/ibiza/liegen/liegen.js';
import { clean } from '../../js/ibiza/liegen/index.js';
import { testWelt, fakeG } from './hilfe.mjs';
import { schattenVon } from '../../js/ibiza/strand/haut.js';

const { REG } = K, WEG = { von: '05:30', weg: true };
REG.figuren.clear();
for (const f of [
  { id: 'gaeste-englaender', name: 'Engländer', n: 6, tags: ['englaender'], look: { hemd: '#FFFFFF' }, tag: [WEG, { von: '06:00', ort: 'pool-palace', platz: 'liege', reihe: 1, legt: { form: 'handtuch', bis: '18:00', name: 'Handtuch mit Löwe', nimm: { wirkung: { gib: { handtuch: 1 } }, sagt: 'Eingesteckt.' } } }, { von: '06:30', weg: true }, { von: '13:00', ort: 'pool-palace', platz: 'liege', reihe: 1 }, { von: '18:00', weg: true }] },
  { id: 'familie-maita', name: 'Maita', gesicht: 'maita', tags: ['familie', 'kraemer'], tag: [WEG, { von: '07:00', ort: 'pool-ovalada', platz: 'liege', reihe: 1, legt: { form: 'handtuch', farbe: '#F28FB0', bis: '18:00', name: 'Maitas Handtuch' } }, { von: '07:30', weg: true }, { von: '13:00', ort: 'pool-ovalada', platz: 'liege', reihe: 1 }, { von: '18:00', weg: true }] },
  { id: 'gaeste-poolboy', name: 'Poolboy', tags: ['personal', 'poolboy'], look: { hemd: '#3FC1B0' }, tag: [WEG, { von: '08:00', ort: 'pool-palace' }, { von: '21:00', weg: true }] },
]) REG.figuren.set(f.id, { ...f, paket: 'familie' });
REG.stand++;

const welt = (x = {}, karte = 'out', px = 55, py = 105, n = 1) => { stelle({ versatz: 0 }); const T = testWelt({ rng: () => 0.1, ...x }); T.v = T.view(karte, px, py, n); return T; };
const vor = (T, min) => { for (let i = 0; i < min; i++) T.vor(1); };
const lauf = (T, sek) => { for (let i = 0; i < sek * 5; i++) { T.e.t += 200; T.welt.takt(200); } };
const optionen = T => T.welt.blatt.wahl.map(o => o.text);
const waehle = (T, re) => { const i = T.welt.blatt.wahl.findIndex(o => re.test(o.text)), o = T.welt.blatt.wahl[i]; assert.ok(o, `Option ${re} fehlt in: ${optionen(T).join(' | ')}`); assert.ok(!o.aus, `${o.text}: ${o.grund}`); T.welt.waehle(i); return T.welt.blatt?.text || ''; };
const zu = T => { if (T.welt.blatt) T.welt.zu(); };
const hin = (T, ort) => { const r = K.ORTE[ort].rect, f = F.naheFrei(T.welt.figuren.N.G.out, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 12); T.v.u.x = f[0] + 0.5; T.v.u.y = f[1] + 0.5; T.welt.takt(16); };
const S = T => T.welt.stand, gesagt = T => T.e.gesagt.join('\n'), buch = T => S(T).buch.map(b => b.text).join('\n');
const frei = (T, ort, platz = 'liege', ok = () => true) => { const k = T.welt.kontext(); return K.stellen(ort, platz).findIndex((s, i) => ok(s, i) && !K.platzStand(aktId(ort, platz), i, k).wer); };
const tuch = (T, ort, id) => { const k = T.welt.kontext(); return K.stellen(ort, 'liege').findIndex((s, i) => { const st = K.platzStand(aktId(ort, 'liege'), i, k); return st.nurDing && st.figur.id === id; }); };
const punkt = (T, ort, i, platz = 'liege') => { const b = T.welt.punkt(`liegen-m-${platz}-${ort.replace('.', '-')}#${i}`); assert.equal(b?.art, 'rede', `Menü an ${ort} ${platz} ${i}`); return b; };
const nimm = (T, ort, i, platz = 'liege') => { T.welt.tun({ platz: [aktId(ort, platz), i] }); T.welt.platzKnopf(); };

test('Jeder Ort mit Liegen, Tagesbetten und Handtuchplätzen: reservieren kostet, das Menü öffnet, einpacken gibt zurück', () => {
  assert.ok(PLAETZE.length >= 21 && LIEGEN_ORTE.length >= 16);
  for (const O of Object.keys(K.ORTE).filter(o => ['pool', 'strand', 'poolbar'].includes(K.ORTE[o].kind) && K.ORTE[o].teil !== 'spa')) for (const platz of ['liege', 'tagesbett']) if (K.ORTE[o1(O)].spots[platz]?.length) assert.ok(PLAETZE.some(p => p[0] === O && p[1] === platz), `${O}: ${platz} ist nicht dabei`);
  for (const [ort, platz, lage] of PLAETZE) {
    const map = K.ORTE[ort].map, r = K.ORTE[ort].rect, T = welt({}, map, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2);
    T.welt.stelle({ zeit: '12:00' });
    K.nimm(S(T), 'handtuch', K.hat(S(T), 'handtuch')); T.e.sats = 100;
    const i = frei(T, ort, platz);
    assert.ok(i >= 0, `${ort} ${platz}: etwas ist frei`);
    nimm(T, ort, i, platz);
    assert.ok(!S(T).plaetze[`${ort}:${platz}:${i}`] && /Handtuch|Sats|Bettkarte/.test(gesagt(T)), `${ort} ${platz}: ohne Mittel keine Liege`);
    T.e.sats = 5000; T.welt.stelle({ gib: { handtuch: 1, 'liegen-bettkarte': 1 } });
    const zahlt = lage === 'club' ? 'sats' : lage === 'bett' ? 'liegen-bettkarte' : 'handtuch';
    nimm(T, ort, i, platz);
    assert.ok(S(T).plaetze[`${ort}:${platz}:${i}`], `${ort} ${platz} reserviert`);
    if (zahlt === 'sats') assert.equal(T.e.sats, 4100); else assert.equal(K.hat(S(T), zahlt), 0);
    assert.match(punkt(T, ort, i, platz).text, /Reserviert bis 16:00/);
    waehle(T, /einpacken/); zu(T);
    assert.ok(!S(T).plaetze[`${ort}:${platz}:${i}`]); if (zahlt !== 'sats') assert.equal(K.hat(S(T), zahlt), 1, 'kommt zurück');
  }
});
const o1 = o => o;

test('Engländer: um sechs liegen die Handtücher, wegräumen kostet Ruf, mittags steht der Besitzer da, am nächsten Morgen kommt die Rache', () => {
  const T = welt();
  T.welt.stelle({ zeit: '10:00' }); T.welt.takt(16);
  const i = tuch(T, 'pool-palace', 'gaeste-englaender');
  assert.ok(i >= 0 && K.stellen('pool-palace', 'liege')[i][2] === 1, 'erste Reihe, nur ein Handtuch');
  T.welt.tun({ platz: ['liegen-liege', i] }); assert.equal(T.welt.blatt.frei, false, 'einfach reservieren geht nicht'); zu(T);
  assert.match(punkt(T, 'pool-palace', i).text, /Handtuch mit Löwe.*erste Reihe/);
  waehle(T, /Wegräumen/); zu(T); T.welt.takt(16);
  assert.ok(S(T).plaetze[`pool-palace:liege:${i}`] > T.welt.lage.ms, 'gehört jetzt der Gruppe');
  assert.equal(S(T).ruf.englaender, -4); assert.equal(S(T).merk['gaeste-englaender'].liege, 1); assert.ok(S(T).pakete.liegen.lg[`pool-palace:liege:${i}`], 'die Hausordnung läuft auch hier');
  assert.ok(T.e.gesendet.some(([a, d]) => a === 'ibiza-liege' && d.bis > 0), 'auch der andere Spieler sieht sie belegt');
  T.welt.stelle({ zeit: '13:40' }); // der Besitzer will liegen, die Gruppe liegt schon
  const sp = K.stellen('pool-palace', 'liege')[i]; T.v.u.x = sp[0] + 1; T.v.u.y = sp[1] + 1;
  const g = fakeG(); T.v.ebene.male('figuren', g, { x0: 36, y0: 88, x1: 66, y1: 116 }, 0);
  lauf(T, 3);
  assert.ok(T.welt.blasen.some(b => /six/.test(b.text)), 'er sagt es ungefragt');
  T.welt.sprich('gaeste-englaender'); assert.match(waehle(T, /Wegen der Liege/), /my sunbed/); zu(T);
  // Nacht, nächster Morgen
  T.welt.stelle({ gib: { handtuch: 3 } });
  T.welt.effekt({ art: 'blende', gruppe: true }); T.welt.tun({ wirkung: { schlafe: true } });
  assert.equal(S(T).flags['liegen-rache'], 'englaender'); assert.match(buch(T), /beim letzten Bier etwas beschlossen/);
  T.welt.stelle({ zeit: '08:00' }); hin(T, 'pool-palace');
  const j = frei(T, 'pool-palace', 'liege', s => s[2] === 1), n = K.hat(S(T), 'handtuch');
  nimm(T, 'pool-palace', j); T.v.u.x = 60; T.v.u.y = 50; vor(T, 6);
  assert.ok(!S(T).plaetze[`pool-palace:liege:${j}`] && !S(T).flags['liegen-rache'], 'Platsch'); assert.match(gesagt(T), /Platsch/); assert.equal(S(T).flags['liegen-abgabe'], 1); assert.equal(K.hat(S(T), 'handtuch'), n - 1);
});

test('Handtuch-Frieden: ein Dosenbier räumt Rache und Gedächtnis ab; frech antworten bestellt die Rache', () => {
  const mach = () => { const T = welt(); T.welt.stelle({ zeit: '10:00', gib: { dosenbier: 1 } }); T.welt.takt(16); punkt(T, 'pool-palace', tuch(T, 'pool-palace', 'gaeste-englaender')); waehle(T, /Wegräumen/); zu(T); T.welt.stelle({ zeit: '13:40' }); T.welt.sprich('gaeste-englaender'); waehle(T, /Wegen der Liege/); return T; };
  const A = mach(); waehle(A, /Dosenbier/); zu(A);
  assert.ok(S(A).ruf.englaender === 1 && S(A).merk['gaeste-englaender'].liege === 0 && !S(A).flags['liegen-rache'] && !K.hat(S(A), 'dosenbier'));
  A.welt.sprich('gaeste-englaender'); assert.ok(!optionen(A).some(t => /Wegen der Liege/.test(t)), 'kein Thema mehr');
  const B = mach(); waehle(B, /zuerst liegt/); zu(B); assert.equal(S(B).flags['liegen-rache'], 'englaender'); assert.equal(S(B).ruf.englaender, -6);
});

test('Tauschen, verstecken, melden, einstecken: jedes mit eigener Folge, und jedes kann schiefgehen', () => {
  const mach = (rng = 0.1, zeit = '10:00') => { const T = welt({ rng: () => rng }); T.welt.stelle({ zeit }); T.welt.takt(16); T.i = tuch(T, 'pool-palace', 'gaeste-englaender'); punkt(T, 'pool-palace', T.i); return T; };
  const weg = T => { T.welt.takt(16); return !K.platzStand('liegen-liege', T.i, T.welt.kontext()).wer; };
  const m = T => S(T).merk['gaeste-englaender'] || {};
  let T = mach(); waehle(T, /tauschen/); zu(T); assert.ok(weg(T) && m(T).getauscht === 1 && S(T).ruf.englaender === -1);
  T = mach(); waehle(T, /verstecken/); zu(T); assert.ok(weg(T) && m(T).versteckt === 1 && !S(T).ruf.englaender, 'keiner weiß, wer es war');
  T = mach(); waehle(T, /melden/); zu(T); assert.ok(weg(T) && m(T).gemeldet === 1 && S(T).flags['liegen-abt-poolboy'] === 1);
  T = mach(); waehle(T, /Einstecken/); zu(T); assert.ok(weg(T) && K.hat(S(T), 'handtuch') === 2);
  T = mach(0.95); waehle(T, /verstecken/); zu(T); assert.ok(!weg(T) && m(T).gesehen === 1 && S(T).ruf.englaender === -3 && S(T).zaehler.daneben === 1);
  T = mach(0.95); waehle(T, /tauschen/); zu(T); assert.ok(!weg(T) && S(T).ruf.englaender === -2);
  T = mach(0.95); waehle(T, /Wegräumen/); zu(T); assert.ok(!weg(T) && S(T).ruf.englaender === -2 && !S(T).plaetze[`pool-palace:liege:${T.i}`]);
  T = mach(0.95); waehle(T, /melden/); zu(T); assert.ok(weg(T) && S(T).zaehler.daneben === 1, 'geräumt, aber alle haben es gesehen');
  T = mach(0.1, '07:30'); const o = T.welt.blatt.wahl.find(x => /melden/.test(x.text)); assert.ok(o.aus && /zwei Stunden/.test(o.grund), 'die Hausordnung gilt erst nach zwei Stunden');
});

test('Krämers: eine von Maitas Liegen nehmen kostet Ansehen und wird am nächsten Tag an der Rezeption erzählt; die Taschenliege gleicht es aus', () => {
  const mach = () => { const T = welt({}, 'out', 82, 121); T.welt.stelle({ zeit: '10:00' }); T.welt.takt(16); const i = tuch(T, 'pool-ovalada', 'familie-maita'); assert.ok(i >= 0); punkt(T, 'pool-ovalada', i); waehle(T, /Wegräumen/); zu(T); return T; };
  const T = mach();
  assert.equal(S(T).ruf.kraemer, -5); assert.equal(S(T).merk['familie-maita'].liege, 1);
  T.welt.stelle({ gib: { handtuch: 1 } }); T.welt.tun({ wirkung: { schlafe: true } });
  assert.ok(S(T).flags['liegen-rache-kra']); T.v.u.x = 60; T.v.u.y = 50; T.welt.takt(16); hin(T, 'pool-ovalada');
  assert.match(gesagt(T), /Maita hat an der Rezeption erwähnt/); assert.ok(S(T).flags['liegen-funk'] <= -2, 'es spricht sich herum');
  const A = mach(); A.welt.stelle({ zeit: '13:30' }); A.welt.sprich('familie-maita'); waehle(A, /vier Liegen/); waehle(A, /Taschen eine Liege/); zu(A);
  assert.ok(S(A).ruf.kraemer === 0 && A.e.sats === 4600 && S(A).merk['familie-maita'].liege === 0);
  A.welt.tun({ wirkung: { schlafe: true } }); hin(A, 'pool-ovalada');
  assert.ok(!/an der Rezeption erwähnt/.test(gesagt(A)) || S(A).flags['liegen-rache-kra'] == null);
});

test('Hausordnung für die Gruppe: ohne Gast fliegt das Handtuch nach der Frist, mit Ruf später; abholen an der Ausgabe, mit Pfand für Unbeliebte', () => {
  const probiere = (ruf, min) => { const T = welt(); T.welt.stelle({ zeit: '11:00' }); hin(T, 'pool-palace'); S(T).ruf.personal = ruf; const i = frei(T, 'pool-palace', 'liege', s => s[2] !== 1); nimm(T, 'pool-palace', i); vor(T, 1); T.v.u.x = 60; T.v.u.y = 50; vor(T, min); return [T, !!S(T).plaetze[`pool-palace:liege:${i}`]]; };
  assert.equal(probiere(0, 80)[1], true); const [T, da] = probiere(0, 95); assert.equal(da, false, 'neutral: 90 Minuten');
  assert.equal(probiere(-20, 50)[1], false, 'verrufen: 45 Minuten'); assert.equal(probiere(20, 140)[1], true, 'Stammgast: 150 Minuten');
  const nah = welt(); nah.welt.stelle({ zeit: '11:00' }); hin(nah, 'pool-palace'); nimm(nah, 'pool-palace', frei(nah, 'pool-palace')); vor(nah, 130); assert.equal(Object.keys(S(nah).plaetze).length, 1, 'wer da bleibt, behält sie');
  assert.equal(S(T).flags['liegen-abgabe'], 1); assert.equal(S(T).zaehler['liegen-abgeraeumt'], 1); assert.match(buch(T), /Hausordnung/);
  assert.match(T.welt.punkt('liegen-ausgabe-palace').text, /liegt ein Handtuch mit deiner Zimmernummer/);
  waehle(T, /Abholen/); zu(T); assert.ok(K.hat(S(T), 'handtuch') === 1 && !S(T).flags['liegen-abgabe']);
  const [U] = probiere(-20, 50); U.welt.takt(16); U.welt.punkt('liegen-ausgabe-palace'); waehle(U, /Pfand 200/); zu(U); assert.equal(U.e.sats, 4800);
});

test('Hausordnung für alle: die Liegenkontrolle räumt fremde Handtücher ohne Gast ab, der Poolboy sagt Freunden vorher, wann', () => {
  const T = welt(); hin(T, 'pool-palace');
  T.welt.stelle({ ereignis: 'liegen-kontrolle' });
  assert.ok(tuch(T, 'pool-palace', 'gaeste-englaender') >= 0);
  vor(T, 2);
  assert.ok(T.welt.lage.ereignisse.includes('liegen-kontrolle'));
  assert.equal(tuch(T, 'pool-palace', 'gaeste-englaender'), -1, 'alle weg'); assert.match(buch(T), /Liegenkontrolle: \d+ Handtücher/);
  T.welt.stelle({ zeit: '06:30' }); T.welt.punkt('liegen-ausgabe-palace'); assert.ok(T.welt.blatt.wahl.find(o => /Kontrolle/.test(o.text)).aus); zu(T);
  S(T).ruf.personal = 6; T.welt.takt(16); T.welt.punkt('liegen-ausgabe-palace'); assert.match(waehle(T, /Kontrolle/), /Heute/);
});

test('Erste Reihe ist umkämpft: sind die Engländer sauer, verliert man die unbewachte Liege an sie', () => {
  const T = welt({ rng: () => 0.01 }); T.welt.stelle({ zeit: '10:30' }); hin(T, 'pool-palace'); S(T).ruf.englaender = -8;
  const i = frei(T, 'pool-palace', 'liege', s => s[2] === 1); nimm(T, 'pool-palace', i); vor(T, 1); T.v.u.x = 60; T.v.u.y = 50; vor(T, 30);
  assert.ok(!S(T).plaetze[`pool-palace:liege:${i}`] && S(T).zaehler['liegen-geschnappt'] === 1 && S(T).merk['gaeste-englaender'].klau === 1 && !K.hat(S(T), 'handtuch'));
});

test('Liegen ist eine Urlaubshandlung: jede Art wirkt anders, je nach Schirm, Uhrzeit, Lage, Wetter und Ereignis; die Gruppe liegt sichtbar', () => {
  const T = welt({}, 'out', 55, 105, 3); T.welt.stelle({ zeit: '12:30', gib: { 'zimmer-sonnencreme': 1 }, werte: { sonne: 10 } }); hin(T, 'pool-palace');
  const mit = frei(T, 'pool-palace', 'liege', (s, i) => liegeInfo(`pool-palace:liege:${i}`).schirm), ohne = frei(T, 'pool-palace', 'liege', (s, i) => !liegeInfo(`pool-palace:liege:${i}`).schirm && !schattenVon(T.welt.lage, s[0], s[1])); // auch kein Baum
  assert.ok(mit >= 0 && ohne >= 0);
  nimm(T, 'pool-palace', mit); punkt(T, 'pool-palace', mit); assert.match(T.welt.blatt.text, /mit Schirm/);
  waehle(T, /Sonne legen/); assert.equal(T.welt.pose?.art, 'liegt'); assert.equal(new Set(T.v.st.units.map(u => `${u.x},${u.y}`)).size, 3, 'jeder auf seiner eigenen Liege'); assert.ok(T.v.st.units.every(u => K.stellen('pool-palace', 'liege').some(s => s[0] === u.x && s[1] === u.y) && Math.hypot(u.x - T.v.u.x, u.y - T.v.u.y) < 6)); assert.equal(T.welt.akt.id, 'liegen-sonnen');
  const vorher = S(T).werte.sonne; lauf(T, 8); assert.ok(!T.welt.akt && S(T).werte.sonne > vorher + 20 && S(T).pakete.liegen.jetzt === '');
  for (const [re, akt] of [[/Schatten/, 'liegen-schatten'], [/Dösen/, 'liegen-doesen'], [/Lesen/, 'liegen-lesen'], [/Leute beobachten/, 'liegen-gucken']]) { T.welt.takt(1100); punkt(T, 'pool-palace', mit); waehle(T, re); assert.equal(T.welt.akt.id, akt); lauf(T, 11); assert.equal(T.welt.akt, null); assert.equal(S(T).zaehler[`akt:${akt}`], 1); }
  assert.equal(Object.keys(S(T).alben['liegen-beobachtet']).length, 1, 'etwas gesehen');
  // abbrechen und weggehen
  T.welt.takt(1100); punkt(T, 'pool-palace', mit); waehle(T, /Dösen/); T.welt.aktKnopf('ab'); assert.equal(S(T).pakete.liegen.jetzt, '');
  // der Ertrag im Vergleich
  const e = (was, x, key) => { const W = welt(); W.welt.stelle({ zeit: '12:30', wetter: 'schoen', ...x, werte: { sonne: 20, erholung: 20, laune: 50, nass: 0 } }); const k = W.welt.kontext(); S(W).pakete.liegen.jetzt = key; const a = { ...S(W).werte }; ertrag(k, was); return Object.fromEntries(['sonne', 'erholung', 'laune', 'nass'].map(g => [g, Math.round(S(W).werte[g] - a[g])])); };
  const PM = `pool-palace:liege:${mit}`, PO = `pool-palace:liege:${ohne}`, SPA = 'zentropia-garten:liege:3', KI = 'kinderpool-palace:liege:2', TB = 'pool-palace:tagesbett:0';
  assert.ok(e('doesen', {}, PO).sonne > 15 && e('doesen', {}, PM).sonne === 0, 'ohne Schirm eingeschlafen: das rächt sich');
  assert.ok(e('sonnen', {}, PO).sonne > e('sonnen', { zeit: '10:30' }, PO).sonne, 'mittags brennt es');
  assert.ok(e('doesen', {}, SPA).erholung > e('doesen', {}, KI).erholung + 10, 'Ruhe im Zentropia, Arschbomben am Kinderpool');
  assert.ok(e('doesen', { zeit: '15:30' }, TB).erholung > e('doesen', { zeit: '11:00' }, TB).erholung, 'Siesta');
  assert.ok(e('schatten', { wetter: 'regen' }, PM).nass > 0 && e('lesen', { wetter: 'nachflut' }, PM).nass > 0);
  setWetter('schoen');
});

test('Eincremen hält die Sonne ab; im Regen liegt nur, wer einen Schirm hat; ohne Creme sagt das Menü, wo es sie gibt', () => {
  if (!REG.dinge.has('zimmer-sonnencreme')) REG.dinge.set('zimmer-sonnencreme', { id: 'zimmer-sonnencreme', name: 'Sonnencreme', stapel: 3 }); // Ding des Pakets zimmer
  const sonne = creme => { const T = welt(); T.welt.stelle({ zeit: '12:30', gib: { 'zimmer-sonnencreme': 1 }, werte: { sonne: 10 } }); hin(T, 'pool-palace'); const i = frei(T, 'pool-palace', 'liege'); nimm(T, 'pool-palace', i); punkt(T, 'pool-palace', i); if (creme) waehle(T, /Eincremen/); assert.ok(optionen(T).some(o => /Sonne legen/.test(o)), 'zurück im Menü'); T.welt.takt(16); waehle(T, /Sonne legen/); lauf(T, 8); return S(T).werte.sonne; };
  assert.ok(sonne(true) < sonne(false) - 15);
  const R = welt(); R.welt.stelle({ zeit: '12:30' }); hin(R, 'pool-palace'); const mit = frei(R, 'pool-palace', 'liege', (s, i) => liegeInfo(`pool-palace:liege:${i}`).schirm), ohne = frei(R, 'pool-palace', 'liege', (s, i) => !liegeInfo(`pool-palace:liege:${i}`).schirm);
  R.welt.stelle({ wetter: 'regen', gib: { handtuch: 2 } }); nimm(R, 'pool-palace', mit); nimm(R, 'pool-palace', ohne);
  const d = () => R.welt.blatt.wahl.find(o => /Dösen/.test(o.text));
  punkt(R, 'pool-palace', ohne); assert.ok(d().aus && /Schirm/.test(d().grund)); assert.ok(R.welt.blatt.wahl.find(o => /Eincremen/.test(o.text)).aus); zu(R); punkt(R, 'pool-palace', mit); assert.ok(!d().aus); zu(R);
  R.welt.stelle({ wetter: 'flut' }); assert.match(punkt(R, 'pool-palace', mit).text, /treibt/);
  setWetter('schoen');
});

test('Liegenservice: der Kellner kommt an die Liege; dazu die Karte der nächsten Bar, die auch dort für die Sammlung zählt', () => {
  for (const [id, X] of [...REG.karten]) if (X.art === 'bar') REG.karten.delete(id);
  REG.sammlungen.set('gastro-cocktails', { id: 'gastro-cocktails', name: 'Cocktailkarte', belohnung: [], paket: 'gastro', eintraege: [{ id: 'gastro-test', name: 'Test' }] });
  REG.karten.set('gastro-t', { id: 'gastro-t', paket: 'gastro', name: 'Poolbar', ort: 'bossa', ai: true, art: 'bar', sammlung: 'gastro-cocktails', posten: [{ id: 'gastro-test', name: 'Blauer Schirm', text: 'Blau.', wirkung: { pegel: 20 } }] });
  const T = welt(); T.welt.stelle({ zeit: '12:00' }); hin(T, 'pool-palace'); const i = frei(T, 'pool-palace', 'liege'); nimm(T, 'pool-palace', i); punkt(T, 'pool-palace', i); waehle(T, /Liegenservice/);
  assert.equal(T.welt.blatt.id, 'liegen-service'); assert.equal(T.welt.pose?.art, 'liegt', 'bestellt wird im Liegen');
  assert.ok(T.welt.blatt.posten.length === 8 && T.welt.blatt.posten.at(-1).text.includes('Poolbar'));
  T.welt.bestelle('liegen-von-gastro-test'); assert.equal(T.welt.blatt.art, 'warte'); lauf(T, 32);
  assert.ok(S(T).werte.pegel > 10 && S(T).alben['gastro-cocktails']['gastro-test'] != null && S(T).zaehler['karte:liegen-service'] === 1);
  for (const [p, g] of [['wasser', 'laune'], ['spiess', 'satt'], ['sandwich', 'satt'], ['tuch', 'erholung'], ['eiskaffee', 'laune']]) { S(T).werte[g] = 20; T.welt.bestelle(`liegen-s-${p}`); lauf(T, 32); assert.ok(S(T).werte[g] > 20.5, p); }
  T.welt.bestelle('liegen-s-dose'); lauf(T, 32); assert.equal(K.hat(S(T), 'dosenbier'), 1);
  assert.ok(T.welt.blatt.posten.find(q => q.id === 'liegen-s-frisch').aus, 'wenden nur für Stammgäste'); S(T).ruf.personal = 20; T.welt.takt(16); T.welt.bestelle('liegen-s-frisch'); lauf(T, 32); assert.match(buch(T), /Wenden lassen/);
  zu(T); T.v.u.x = 60; T.v.u.y = 50; vor(T, 2); assert.equal(S(T).pakete.liegen.jetzt, '', 'weggegangen');
  REG.karten.delete('gastro-t');
});

test('Handtuchausgabe und Wäscherei: eins pro Zimmer, mehr mit Ruf oder unter der Hand, Bettkarte nur für Freunde, Liegen rücken hilft', () => {
  const T = welt({}, 'out', 55, 114); T.welt.stelle({ zeit: '18:30' }); const auf = () => { T.welt.takt(1100); zu(T); return T.welt.punkt('liegen-ausgabe-palace'); }, o = re => T.welt.blatt.wahl.find(x => re.test(x.text));
  auf(); assert.ok(o(/Ein Handtuch, bitte/).aus && o(/Bettkarte/).aus && o(/Vorn noch/).aus); waehle(T, /unter der Hand/); assert.ok(K.hat(S(T), 'handtuch') === 2 && T.e.sats === 4700 && S(T).flags['liegen-abt-poolboy'] === 2);
  auf(); waehle(T, /Liegenrücken/); assert.equal(T.welt.akt.id, 'liegen-ruecken'); lauf(T, 9); assert.ok(S(T).flags['liegen-abt-poolboy'] === 5 && S(T).zaehler.nett === 1); auf(); assert.ok(o(/Liegenrücken/).aus, 'einmal am Tag');
  S(T).ruf.personal = 16; auf(); waehle(T, /Ein Handtuch, bitte/); assert.equal(K.hat(S(T), 'handtuch'), 3);
  auf(); waehle(T, /Bettkarte/); assert.ok(K.hat(S(T), 'liegen-bettkarte') === 1 && S(T).alben['liegen-haus']['liegen-post-bettkarte'] != null);
  hin(T, 'pool-palace'); T.welt.stelle({ zeit: '11:00' }); auf(); waehle(T, /Vorn noch/); zu(T); const key = Object.keys(S(T).plaetze)[0]; assert.equal(liegeInfo(key).reihe, 1); assert.ok(S(T).alben['liegen-haus']['liegen-post-reihe'] != null);
  const W = welt({}, 'personal', 24, 5); W.welt.punkt('liegen-waescheregal'); waehle(W, /Eins mitnehmen/); zu(W); assert.equal(K.hat(S(W), 'handtuch'), 2);
  const X = welt({ rng: () => 0.9 }, 'personal', 24, 5); X.welt.punkt('liegen-waescheregal'); waehle(X, /Eins mitnehmen/); zu(X); assert.ok(K.hat(S(X), 'handtuch') === 1 && S(X).flags['liegen-abt-putzkolonne'] === -2);
  X.welt.punkt('liegen-waescheregal'); waehle(X, /riechen/); zu(X);
  for (const id of ['liegen-ausgabe-island', 'liegen-ausgabe-strand']) { const p = REG.punkte.get(id), Y = welt({}, 'out', p.at[0], p.at[1]); assert.match(Y.welt.punkt(id).text, /Handtuchausgabe/); }
  assert.match(welt({}, 'spa', 8, 20).welt.punkt('liegen-ausgabe-spa').text, /Handtuchausgabe/);
});

test('„Leider reserviert“: Unbeliebte finden Schilder auf der ersten Reihe; Trinkgeld oder Frechheit räumt sie weg', () => {
  const mach = (rng = 0.1) => { const T = welt({ rng: () => rng }); T.welt.stelle({ zeit: '12:00' }); hin(T, 'pool-palace'); T.i = frei(T, 'pool-palace', 'liege', s => s[2] === 1); T.p = `liegen-schild-pool-palace#${T.i}`; return T; };
  const N = mach(); assert.equal(N.welt.punkt(N.p), null, 'normale Gäste sehen kein Schild');
  const T = mach(); S(T).ruf.personal = -8; T.welt.takt(1100); assert.match(T.welt.punkt(T.p).text, /Reserviert/); waehle(T, /200 Sats/); zu(T); T.welt.takt(1100); assert.equal(T.welt.punkt(T.p), null, 'alle Schilder weg');
  const U = mach(0.95); S(U).ruf.personal = -8; U.welt.takt(1100); U.welt.punkt(U.p); waehle(U, /umdrehen/); zu(U); assert.equal(S(U).zaehler.daneben, 1);
});

test('Von der Liege aus: jede der Beobachtungen ist zu machen; die Belohnungen kommen', () => {
  const T = welt(); T.welt.stelle({ zeit: '12:00' });
  for (const b of BEOB) { // jede unter ihrer eigenen Bedingung, mit allen früheren schon im Album
    const w = b.wenn, ort = w.ort?.startsWith('kind:') ? 'pool-palace' : w.ort?.startsWith('tag:strandclub') ? 'strand-tanit' : w.ort?.startsWith('tag:') ? 'strand-palace' : w.ort || 'pool-palace', id = b.wirkung.sammle['liegen-beobachtet'];
    const k = T.welt.kontext({ orte: new Set([ort]) });
    k.l = { ...k.l, min: K.minuten(w.zeit?.[0] || '12:00') + 1, wetter: { schoen: !w.wetter || w.wetter === 'schoen', [w.wetter || 'schoen']: true }, ereignisse: w.ereignis ? [w.ereignis] : [] };
    assert.ok(K.gilt(w, k), `${id} tritt ein`);
    for (let n = 0; n < 20 && S(T).alben['liegen-beobachtet']?.[id] == null; n++) K.wirke(REG.aktivitaeten.get('liegen-gucken').ende, k);
    assert.ok(S(T).alben['liegen-beobachtet'][id] != null, `${id} kommt ins Album`);
  }
  assert.equal(Object.keys(S(T).alben['liegen-beobachtet']).length, REG.sammlungen.get('liegen-beobachtet').eintraege.length); assert.equal(T.e.sats, 5000 + 600 + 1000 + 2000);
});

test('Bilder: eigenes Handtuch, Frist, Stammgast, Regen haben je ein eigenes Bild; Spielstand hält Müll aus und bleibt stabil', () => {
  const T = welt(); T.welt.stelle({ zeit: '12:00' }); hin(T, 'pool-palace'); const i = frei(T, 'pool-palace', 'liege'); nimm(T, 'pool-palace', i);
  const zeigt = art => { T.welt.takt(1100); const k = T.welt.kontext(), p = REG.punkte.get(`liegen-t-${art}-liege-pool-palace`); k.f = { ...p, nr: i }; return K.gilt(p.wenn, k); };
  assert.ok(zeigt('meins') && !zeigt('flausch') && !zeigt('nass') && !zeigt('frist'));
  S(T).ruf.personal = 20; assert.ok(zeigt('flausch') && !zeigt('meins')); S(T).ruf.personal = 0;
  T.welt.stelle({ wetter: 'regen' }); assert.ok(zeigt('nass')); T.welt.stelle({ wetter: 'schoen' });
  T.v.u.x = 60; T.v.u.y = 50; vor(T, Math.round(frist(T.welt.kontext())) - 10); assert.ok(zeigt('frist'));
  const c = clean({ lg: { 'pool-palace:liege:1': 5, boese: 1, 'pool-palace:liege:9999': 3 }, jetzt: 'x', auf: { tag: 1, mahl: 'constructor' }, lager: [['liegen-butter', 3, 1], ['dosenbier', 3, 1], null], zk: { daneben: -4 }, st: 99, tratsch: ['daneben', 'x'] });
  assert.deepEqual([Object.keys(c.lg), c.jetzt, c.auf, c.lager, c.zk.daneben, c.st, c.tratsch], [['pool-palace:liege:1'], '', null, [['liegen-butter', 3, 1]], 0, 3, ['daneben']]);
  assert.deepEqual(clean(structuredClone(S(T).pakete.liegen)), S(T).pakete.liegen, 'ein echter Stand übersteht das Laden unverändert');
});
