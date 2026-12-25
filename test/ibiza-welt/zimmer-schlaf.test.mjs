// Ibiza-Welt, Paket „zimmer“: Müdigkeit, die Nacht und das Einnicken (js/ibiza/zimmer/schlaf.js) durch die Laufzeit der Welt.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle, ereignisZeiten } from '../../js/ibiza/uhr.js';
import { testWelt, ohneZufall } from './hilfe.mjs';
ohneZufall('weltlauf', 'liegen', 'gaeste');

const MUEDE = 'zimmer-muede', MANGEL = 'zimmer-schlafmangel', NICK = 'zimmer-eingenickt';
const S = T => T.welt.stand, wert = (T, g, wer = 'christian') => K.leibVon(S(T), wer).werte[g], hat = (T, id, wer = 'christian') => K.aktivVon(S(T), wer).includes(id), buch = (T, re) => S(T).buch.some(e => e.tag === T.welt.lage.tag && re.test(e.text));
const frisch = (zeit, x = {}, ort = [30, 185], n = 1) => { stelle({ versatz: 0 }); const T = testWelt({ team: ['christian', 'viktor'], ...x }); T.v = T.view('out', ...ort, n); T.welt.stelle({ zeit }); return T; };
const waehle = (T, re) => { const i = T.welt.blatt?.wahl?.findIndex(o => re.test(o.text)); assert.ok(i >= 0 && !T.welt.blatt.wahl[i].aus, `${re}: ${T.welt.blatt?.wahl?.map(o => o.text)}`); T.welt.waehle(i); };
const bis = (T, zeit) => { const z = K.minuten(zeit), d = T.welt.lage.tag; while (T.welt.lage.min < z && T.welt.lage.tag === d) T.vor(5); };
const nachts = (T, id) => { T.welt.zu(); assert.ok(T.welt.punkt(id), id); waehle(T, /Hier schlafen/); };
const abschnitt = (T, sek) => { for (let i = 0; i < sek * 10; i++) { T.e.t += 100; T.welt.takt(100); } };

test('Wer um zehn ins Bett geht, merkt den ganzen Tag nichts von Müdigkeit; Mitternacht reicht nicht', () => {
  const T = frisch('22:00'); T.v = T.view('wing-3000', 3.5, 21.5); const tag = T.welt.lage.tag;
  T.welt.punkt('zimmer-bett'); waehle(T, /Schlafen bis morgen/); assert.equal(T.welt.lage.tag, tag + 1); assert.deepEqual([S(T).pakete.zimmer.nacht.art, wert(T, MUEDE), hat(T, MANGEL)], ['bett', 0, false]);
  while (T.welt.lage.min < K.minuten('22:30')) { T.vor(10); assert.ok(!hat(T, MUEDE), T.welt.lage.zeit); }
  const F = frisch('20:30'); F.v = F.view('wing-3000', 3.5, 21.5); F.welt.punkt('zimmer-bett'); waehle(F, /Schlafen bis morgen/); F.vor(1); assert.ok(hat(F, 'weltlauf-ausgeruht') && S(F).alben['zimmer-naechte']['zimmer-n-frueh'] != null, 'früh im Bett hilft'); assert.ok(!hat(T, 'weltlauf-ausgeruht'));
  const nacht = von => { const s = K.cleanStand({}), k = { ...K.kontext(s, { ...T.welt.lage, tag: 11, min: 330 }), team: ['christian'], alle: ['christian'], rng: () => 0.5 }; s.pakete.zimmer = K.REG.pakete.get('zimmer').clean({ nacht: { tag: 10, art: 'bett', von } }); K.tageswechsel(s, k, 1); return s; };
  assert.ok(nacht(1320).pakete.zimmer.nacht.muede === 0 && nacht(1320).werte.erholung === 85);
});
test('Nacht im Sand: Man wacht dort auf, paniert, vor allen anderen, schlechter erholt und mit Traum; am Nachmittag fallen die Augen zu, Kaffee verschiebt es kürzer', () => {
  const T = frisch('22:00'); T.welt.stelle({ werte: { erholung: 30 } }); const tag = T.welt.lage.tag, [x, y] = [T.v.u.x, T.v.u.y];
  K.schreibe(S(T), T.welt.lage, 'Christian und Viktor: Sardinen gezählt.');
  nachts(T, 'zimmer-sandbett-palace'); assert.deepEqual([T.welt.lage.tag, T.welt.lage.zeit, T.v.u.x, T.v.u.y], [tag + 1, '05:30', x, y], 'dort aufgewacht'); T.vor(1);
  assert.ok(hat(T, 'strand-paniert') && hat(T, 'zimmer-vorallen') && hat(T, MANGEL) && buch(T, /Im Sand geschlafen/) && buch(T, /Sardinen|Möwen|raum/), 'Sand, Vorteil, Mangel, Texte'); assert.ok(!buch(T, /raum.*Viktor:/), 'der Traum beginnt nicht mit den Namen aus dem Tagebuch'); assert.ok(S(T).alben['zimmer-naechte']['zimmer-n-strand'] != null);
  assert.ok(S(T).werte.erholung < 62, `weniger als die 70 im Bett: ${S(T).werte.erholung}`);
  bis(T, '09:00'); assert.ok(!hat(T, 'zimmer-vorallen') && !hat(T, MUEDE)); bis(T, '16:30'); assert.ok(hat(T, MUEDE), `${wert(T, MUEDE)}`);
  const kaffee = () => { T.welt.stelle({ werte: { 'gastro-koffein': 40 } }); T.vor(2); assert.ok(!hat(T, MUEDE), 'Kaffee verschiebt'); let n = 0; while (!hat(T, MUEDE) && n < 300) { T.vor(5); n += 5; } return n; };
  const kurz = kaffee(); K.beende(T.welt.kontext(), MANGEL); assert.ok(kurz > 30 && kaffee() > kurz * 1.4, `mit Schlafmangel ${kurz} Minuten`);
});
test('Auf der eigenen Liege übernachtet: Sie gehört einem bis zehn; das Sofa in der Halle geht erst spät', () => {
  const T = frisch('21:40'), O = K.ORTE['pool-palace'], [a, b] = O.spots.liege[0]; T.v = T.view('out', a, b); T.welt.stelle({ gib: { handtuch: 1 } }); const key = 'pool-palace:liege:0';
  S(T).plaetze[key] = T.welt.lage.ms + 60 * K.MIN_MS; T.welt.takt(1100); nachts(T, 'liegen-m-liege-pool-palace#0'); bis(T, '09:50'); assert.ok(S(T).plaetze[key] > T.welt.lage.ms && S(T).alben['zimmer-naechte']['zimmer-n-liege'] != null); bis(T, '10:10'); assert.ok(!(S(T).plaetze[key] > T.welt.lage.ms));
  T.v = T.view('lobby-palace', 27.5, 9.5); T.welt.punkt('zimmer-sofa'); assert.ok(T.welt.blatt.wahl.find(o => /Hier schlafen/.test(o.text)).aus);
});
test('Durchgemacht hat nur, wer wirklich bis zum Morgen wach war; wer erst um Mitternacht dazukommt, startet wie immer', () => {
  const T = frisch('22:00'), tag = T.welt.lage.tag; while (T.welt.lage.tag === tag) T.vor(1);
  assert.equal(S(T).pakete.zimmer.nacht?.art, 'durch'); assert.ok(T.e.gesagt.some(t => /durchgemacht/.test(t)), 'Viertel vor zwölf sagt es einer'); assert.ok(hat(T, MANGEL) && S(T).alben['zimmer-naechte']['zimmer-n-durch'] != null && T.welt.blatt?.name === 'Durchgemacht'); T.welt.zu(); bis(T, '12:00'); assert.ok(hat(T, MUEDE));
  const N = frisch('04:45'); N.vor(5); const t2 = N.welt.lage.tag; while (N.welt.lage.tag === t2) N.vor(1); N.vor(2); assert.ok(S(N).pakete.zimmer.nacht == null && !hat(N, MANGEL) && wert(N, MUEDE) < 1);
});
test('Müde eingenickt: Die Uhr läuft weiter, die Sonne und der gemerkte Programmpunkt auch; wecken geht sofort, ein Streich auch; ausgeschlafen passiert das nie', () => {
  const lieg = muede => { const T = frisch('11:00', { rng: () => 0.1 }, [30, 185], 2); T.welt.stelle({ werte: { [MUEDE]: muede, sonne: 0, satt: 60 } }); T.welt.starteAkt('liegen-sonnen'); assert.ok(T.welt.akt); return T; };
  const A = lieg(10); while (A.welt.akt) abschnitt(A, 0.1); assert.ok(A.welt.lage.min < 725 && !hat(A, NICK), 'ausgeschlafen: 60 Minuten sind 60 Minuten');
  const T = lieg(80); while (!T.welt.akt.nick) abschnitt(T, 0.1); T.welt.takt(16);
  const E = [...K.REG.ereignisse.values()].find(e => ereignisZeiten(e, T.welt.lage.tag).some(z => z.von > T.welt.lage.min && z.von < T.welt.lage.min + 30)); assert.ok(E); S(T).einmal[`merken:${E.id}`] = T.welt.lage.tag;
  const neu = testWelt({ team: ['christian', 'viktor'], t: T.e.t }); neu.e.save = JSON.parse(JSON.stringify(S(T))); neu.v = neu.view('out', 30, 185, 2); neu.welt.takt(16); neu.vor(1); neu.vor(1); assert.ok(!hat(neu, NICK) && !hat(neu, NICK, 'viktor') && hat(T, NICK), 'neu geladen: Es schläft keiner, den man nicht wecken kann');
  assert.ok(hat(T, NICK) && hat(T, NICK, 'viktor') && T.welt.blatt.nick && !T.welt.blatt.streich, 'beide schlafen, keiner für Streiche übrig'); assert.ok(T.welt.hud().leute.every(l => l.schl), 'Zeichen am Gesicht');
  while (T.welt.akt) abschnitt(T, 0.1); T.welt.takt(16); assert.ok(T.welt.lage.min > 750 && !hat(T, NICK) && wert(T, 'sonne') > wert(A, 'sonne') + 5 && wert(T, MUEDE) < 60, JSON.stringify([T.welt.lage.zeit, wert(T, 'sonne'), wert(A, 'sonne'), wert(T, MUEDE)])); assert.ok(buch(T, /verschlafen/) && !S(T).einmal[`merken:${E.id}`]);
  // einer schläft, den anderen steuert man: hin, Bart, wecken
  const B = frisch('11:00', { rng: () => 0.1 }, [30, 185], 2); for (const [wer, n] of [['christian', 0], ['viktor', 85]]) K.als(S(B), wer, () => { S(B).werte[MUEDE] = n; }); B.welt.starteAkt('liegen-sonnen'); while (!B.welt.akt.nick) abschnitt(B, 0.1);
  B.welt.takt(16); assert.deepEqual(B.welt.akt.nick.wer, ['viktor']); B.welt.waehleWer(0); assert.equal(B.welt.akt, null); assert.ok(B.welt.hud().leute[1].schl && !B.welt.hud().leute[0].schl); B.welt.waehleWer(1); assert.ok(B.welt.blatt.nick && B.welt.blatt.streich);
  B.welt.aktKnopf('streich'); waehle(B, /Zahnpasta/); B.vor(1); assert.ok(hat(B, 'zimmer-zahnpasta', 'viktor') && !hat(B, 'zimmer-zahnpasta')); B.welt.weiter(); assert.ok(!B.welt.blatt.streich, 'einer reicht'); B.welt.aktKnopf('ab'); assert.equal(B.welt.akt, null); B.vor(1); assert.ok(!B.welt.hud().leute[1].schl && !hat(B, NICK, 'viktor'));
  // zugedeckt statt bemalt: Die Sonne kommt nicht durch, und hinterher ist das Handtuch weg
  const C = frisch('11:00', { rng: () => 0.1 }, [30, 185], 2); K.als(S(C), 'viktor', () => { S(C).werte[MUEDE] = 85; }); C.welt.starteAkt('liegen-sonnen'); while (!C.welt.akt.nick) abschnitt(C, 0.1); C.welt.aktKnopf('streich'); waehle(C, /Handtuch/); C.vor(1); assert.ok(hat(C, 'zimmer-zugedeckt', 'viktor')); C.welt.weiter(); while (C.welt.akt) abschnitt(C, 0.1); assert.ok(buch(C, /Handtuch hat die Sonne abgehalten/)); C.vor(1); assert.ok(!hat(C, 'zimmer-zugedeckt', 'viktor'));
});
test('Keiner schlafwandelt: Wer aufsteht, gerufen, hinausgebeten oder neu geladen wird, ist wach, und am Tagesende schläft niemand über den Tag hinweg', () => {
  const lieg = (zeit = '11:00', wer = ['christian', 'viktor']) => { const T = frisch(zeit, { rng: () => 0.1 }, [30, 185], 2); T.welt.stelle({ werte: { satt: 60 } }); for (const id of wer) K.als(S(T), id, () => { S(T).werte[MUEDE] = 85; }); T.welt.starteAkt('liegen-sonnen'); while (T.welt.akt && !T.welt.akt.nick) abschnitt(T, 0.1); T.welt.takt(16); return T; };
  const A = lieg(); A.welt.waehleWer(0); A.vor(0.1); assert.ok(!hat(A, NICK) && hat(A, NICK, 'viktor'), 'angetippt: nur er wacht auf'); assert.deepEqual(A.welt.trupps.map(t => t.akt?.nick?.wer).filter(Boolean), [['viktor']]); A.welt.sammle(); A.vor(0.1); assert.ok(!hat(A, NICK, 'viktor') && buch(A, /Viktor: eingenickt, eine Minute/)); assert.equal(S(A).zaehler['akt:liegen-sonnen'], 1, 'die Zeit auf der Liege war schon um: kein Abbruch');
  const B = lieg('11:00', ['christian']); B.welt.waehleWer(0); B.vor(0.1); assert.ok(!hat(B, NICK)); for (let i = 0; i < 20; i++) B.vor(0.1); assert.ok(B.welt.trupps.every(t => !t.akt?.nick), 'danach nickt der andere nicht auch noch ein');
  const C = lieg(); C.welt.versetze({ karte: 'out', at: [60, 120], sauber: true }); C.vor(0.1); assert.ok(!hat(C, NICK) && !hat(C, NICK, 'viktor') && !C.welt.akt);
  const D = frisch('11:00'); K.wirke({ zustand: { [NICK]: 60 } }, D.welt.kontext()); D.vor(0.1); assert.ok(hat(D, NICK)); D.vor(1); D.vor(1); assert.ok(!hat(D, NICK), 'geladen: Es läuft keine Aktivität mehr, also sind die Augen auf');
  const E = lieg('03:00'); assert.ok(E.welt.akt.nick); const tag = E.welt.lage.tag; while (E.welt.akt) abschnitt(E, 0.1); assert.equal(E.welt.lage.tag, tag); assert.equal(lieg('03:40').welt.akt, null, 'zu spät für ein Nickerchen');
  const F = frisch('22:00'), t0 = F.welt.lage.tag; while (F.welt.lage.min < 1735) F.vor(1); F.welt.tasche(); while (F.welt.lage.tag === t0) F.vor(1); assert.equal(F.welt.blatt.art, 'tasche'); F.welt.zu(); F.vor(0.1); assert.equal(F.welt.blatt?.name, 'Durchgemacht', 'das Morgenblatt wartet, bis die Tasche zu ist');
});
test('Der Spielstand hält Müll in der Nacht aus und bleibt beim Säubern gleich', () => {
  const c = K.REG.pakete.get('zimmer').clean, gut = c({ nacht: { tag: 5.5, art: 'strand', von: 1400, ruhe: 900, muede: 'x' } }); assert.deepEqual(gut.nacht, { tag: 5, art: 'strand', von: 1400, ruhe: 60, muede: 0 }); assert.deepEqual(c(gut), gut);
  for (const n of [7, null, { art: 'toString', tag: 3 }, { art: 'bett' }]) assert.equal('nacht' in c({ nacht: n }), false);
});
