// Ibiza-Welt: echte Verfolgungsjagd (verfolgung.js), Fahndung je Rüther, selbst ausgelöste Ereignisse, freie Fahrzeuge (steig, Schwimmen, Luft)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { testWelt, ohneZufall } from './hilfe.mjs';
ohneZufall();
const probe = { gefasst: [], entkommen: [] };
K.installPaket({ id: 'vf', on: { gefasst: (k, x) => probe.gefasst.push({ wen: x.wen, grund: x.grund, fuer: k.fuer }), entkommen: (k, x) => probe.entkommen.push(x.grund) },
  ereignisse: [{ id: 'vf-krach', name: 'Krach', chance: 0, dauer: 30, text: 'Krach!', wenn: { tag: 'mo' } }],
  punkte: [{ id: 'vf-wagen', at: [58.5, 64.5], jagd: true, name: 'Putzwagen', tun: { wirkung: { hindernis: { r: 1.5, halt: 3 } } } }],
  fahrzeuge: { 'vf-caddy': { name: 'Golfwagen', ort: 'vorfahrt-palace', at: [60, 64], tempo: 1.8, zeichne: { form: 'caddy' } }, 'vf-schwimmen': { name: 'Schwimmen', auf: 'wasser', at: [55, 105], schwimmt: true, tempo: 0.7, zeichne: { form: 'keins' } }, 'vf-schirm': { name: 'Schirm', auf: 'luft', at: [60, 64], tempo: 1.4, weg: true, zeichne: { form: 'schirm' } } } });
const S = T => T.welt.stand, laufe = (T, ms, fn) => { for (let t = 0; t < ms && T.welt.jagd; t += 50) { fn?.(t); T.e.t += 50; T.welt.takt(50); } };
function los(x = {}, { ort = ['out', 60, 64, 2], zeit = '15:00', team = ['christian', 'viktor'] } = {}) {
  stelle({ versatz: 0 }); probe.gefasst.length = probe.entkommen.length = 0;
  const T = testWelt({ team, rng: () => 0.4 }); T.v = T.view(...ort); T.welt.stelle({ zeit, tag: 'di' }); T.welt.takt(16); T.welt.zu();
  K.wirke({ jagd: { grund: 'Test', ...x } }, T.k = T.welt.kontext()); T.welt.tun({ wirkung: { jagd: { grund: 'Test', ...x } } }); return T;
}

test('Wer stehen bleibt, wird gefasst: Security läuft wirklich über die Karte heran, durch keine Wand, und der Haken nennt, wen es trifft', () => {
  const T = los(), G = T.welt.figuren.N.G.out; assert.ok(T.welt.jagd); let vorher = null, frei = true;
  laufe(T, 60_000, () => { for (const h of T.welt.jagd.leute) if (h.da) { if (!G.frei(h.x, h.y)) frei = false; if (vorher) assert.ok(Math.hypot(h.x - vorher[0], h.y - vorher[1]) < 0.4, 'kein Sprung'); vorher = [h.x, h.y]; } });
  assert.ok(frei); assert.equal(T.welt.jagd, null); assert.deepEqual(probe.gefasst.map(x => [x.wen, x.grund, x.fuer]), [[['christian', 'viktor'], 'Test', ['christian', 'viktor']]]); assert.equal(S(T).zaehler.gefasst, 1);
  T.welt.zu(); for (let t = 0; t < 9000; t += 250) { T.e.t += 250; T.welt.takt(250); } assert.ok(T.welt.figuren.figs.every(f => !f.lokal), 'danach geht die Security in ihren Plan zurück');
});
test('Wer schneller läuft und außer Sicht kommt, ist nach acht Sekunden entkommen; im Gespräch steht die Jagd still', () => {
  const T = los({ entkommen: { fahndung: 12 } }); laufe(T, 2000);
  T.welt.sprich('gaeste-poolboy'); assert.ok(T.welt.blatt); const t0 = T.welt.jagd.t; laufe(T, 500); assert.equal(T.welt.jagd.t, t0); T.welt.zu();
  for (const u of T.v.st.units) { u.x = 60; u.y = 190; } laufe(T, 30_000); assert.equal(probe.entkommen.length, 1); assert.equal(probe.gefasst.length, 0);
  assert.equal(K.leibVon(S(T), 'viktor').werte.fahndung, 12);
});
test('Versteckt sieht einen keiner, bis man läuft; ein umgekippter Wagen hält Verfolger auf; antippen lässt sich nur, was hilft', () => {
  const T = los(); laufe(T, 1500); K.wirke({ zustand: { versteckt: 60 } }, T.welt.kontext()); T.welt.takt(16); const ich = T.v.st.units[0];
  for (const h of T.welt.jagd.leute) { h.sah = false; } laufe(T, 400); assert.ok(!T.welt.jagd || !T.welt.jagd.sicht); ich.path = [{ x: 1, y: 1 }]; T.welt.takt(16); assert.ok(!K.aktivVon(S(T), 'christian').includes('versteckt') && K.aktivVon(S(T), 'viktor').includes('versteckt'));
  const W = los(); laufe(W, 1000); const h = W.welt.jagd.leute[0]; h.da = true; h.x = 57; h.y = 64.5; h.ab = 0; W.welt.punkt('vf-wagen'); laufe(W, 900); assert.ok(h.pech > 0, 'liegt im Eimer'); const x = h.x; laufe(W, 500); assert.equal(h.x, x);
  assert.equal(W.welt.kontext().jagd, true); assert.equal(W.welt.hud().jagd.n, W.welt.jagd.leute.length); W.welt.starteAkt('weltlauf-bank'); assert.equal(W.welt.akt, null); assert.ok(W.e.gesagt.some(t => /rennt einer/.test(t)));
});
const WEIT = ['wing-5000', 8, 8, 2]; // dort steht keine Security: Es kommt nur Verstärkung
test('Solange die Verstärkung unterwegs ist, nennt die Anzeige keinen Abstand aus dem Nichts, sondern sagt, dass einer kommt', () => {
  const T = los({ n: 2 }, { ort: WEIT }); assert.ok(T.welt.jagd.leute.length && T.welt.jagd.leute.every(h => !h.da), 'noch keiner da');
  laufe(T, 2000); const h = T.welt.hud().jagd; assert.equal(h.kommt, true); assert.ok(h.m < 100, `${h.m} m`);
  laufe(T, 3000); const d = T.welt.hud().jagd; assert.equal(d.kommt, false); assert.ok(d.m < 100);
});
test('Die acht Sekunden „ungesehen“ zählen erst, wenn der Erste da ist und sucht', () => {
  const T = los({}, { ort: WEIT }), ab = T.welt.jagd.leute[0].ab, us = T.v.st.units; assert.ok(ab >= 3000);
  K.wirke({ zustand: { versteckt: 60 } }, T.welt.kontext()); for (const u of us) u.path = [];
  laufe(T, ab - 200); assert.equal(T.welt.hud().jagd.rest, 8, 'vor der Ankunft läuft nichts ab');
  laufe(T, 7500); assert.ok(T.welt.jagd, 'sieben Sekunden nach der Ankunft noch nicht entkommen'); laufe(T, 1500); assert.equal(T.welt.jagd, null); assert.equal(probe.entkommen.length, 1);
});
test('Durch die Tür: Wer nah dran war, kommt nach; wer weit weg war, nicht', () => {
  const T = los({ n: 2 }); laufe(T, 6000); if (!T.welt.jagd) return assert.fail('schon vorbei'); const [a, ...rest] = T.welt.jagd.leute; a.da = true; a.d = 4; for (const h of rest) h.d = 40;
  T.v = T.view('lobby-palace', 25, 12, 2); assert.equal(T.welt.jagd.leute.length, 1); const h = T.welt.jagd.leute[0]; assert.equal(h.da, false); for (const u of T.v.st.units) { u.x = 27.5; u.y = 9.5; } laufe(T, 3500); assert.ok(probe.gefasst.length || h.da);
  for (const sah of [true, false]) { const U = los({ n: 1 }); laufe(U, 1500); const g = U.welt.jagd.leute[0]; g.da = true; g.d = 9; g.sah = sah; U.v = U.view('lobby-palace', 25, 12, 2); assert.equal(U.welt.jagd.leute.length, +sah, 'wer einen nicht hineingehen sah, kommt nicht nach'); }
});
test('Im Wasser kommt keiner heran, im Golfwagen fährt die Security hinterher, mit dem Schirm fliegt man über alles', () => {
  const T = los({}, { ort: ['out', 55, 98, 2] }); laufe(T, 1200); const G = T.welt.figuren.N.G.out; let w = null; for (let y = 95; y < 115 && !w; y++) for (let x = 45; x < 70; x++) if (G.wasser(x, y) && G.wasser(x + 1, y)) { w = [x, y]; break; } assert.ok(w);
  for (const u of T.v.st.units) { u.x = w[0] + 0.5; u.y = w[1] - 1.5; } assert.equal(T.v.ebene.tipp(w[0] + 0.5, w[1] + 0.5), true); assert.ok(K.REG.fahrzeuge.get(S(T).in)?.schwimmt); /* irgendeins mit schwimmt: das Paket fahrt bringt sein eigenes mit */ assert.ok(T.v.ebene.haltung(T.v.st.units[0]).nass);
  laufe(T, 40_000); assert.equal(probe.gefasst.length, 0); assert.equal(probe.entkommen.length, 1); T.welt.steigAus(); assert.equal(S(T).in, null); assert.deepEqual(S(T).fzg, {});
  const C = los(); C.welt.tun({ wirkung: { steig: 'vf-caddy' } }); assert.equal(S(C).in, 'vf-caddy'); laufe(C, 3000); assert.ok(probe.gefasst.length || C.welt.jagd);
  const L = los(); L.welt.tun({ wirkung: { steig: 'vf-schirm' } }); assert.ok(L.v.st.walk.has('#')); for (const u of L.v.st.units) { u.x = 100; u.y = 60; } L.welt.tun({ wirkung: { steig: false } }); assert.equal(S(L).in, null); assert.ok(L.welt.figuren.N.G.out.frei(L.v.st.units[0].x, L.v.st.units[0].y));
});
test('Fahndung hat jeder für sich, vergeht langsam und macht Wachen aufmerksamer; Festnahme geht auch ohne Jagd', () => {
  const T = los(); T.welt.stelle({}); const k = T.welt.kontext(); k.fuer = ['viktor']; K.wirke({ fahndung: 50 }, k); T.vor(1);
  assert.ok(K.aktivVon(S(T), 'viktor').includes('gesucht') && !K.aktivVon(S(T), 'christian').includes('gesucht')); assert.ok(K.als(S(T), 'viktor', () => K.blickVon(S(T))) > 1.2);
  const vor = K.leibVon(S(T), 'viktor').werte.fahndung; T.vor(180); assert.ok(K.leibVon(S(T), 'viktor').werte.fahndung < vor);
  probe.gefasst.length = 0; T.welt.tun({ wirkung: { festnahme: 'Razzia' } }); assert.equal(probe.gefasst[0].grund, 'Razzia'); assert.equal(T.welt.jagd, null);
});
test('Eine Tat steht in der Akte; nur wenn einer vom Haus zusieht, steigt die Fahndung', () => {
  const T = los(); T.welt.stelle({}); const k = T.welt.kontext(); K.wirke({ tat: { was: 'Handtuch geklaut', zeuge: false } }, k); assert.deepEqual([S(T).akte.length, S(T).akte[0].zeuge, K.leibVon(S(T), 'christian').werte.fahndung], [1, null, 0]);
  k.zeuge = () => ({ id: 'gaeste-security' }); K.wirke({ tat: { was: 'Golfwagen geklaut', schwere: 20 } }, k); assert.equal(K.leibVon(S(T), 'christian').werte.fahndung, 20); assert.ok(k.meld.some(m => /gesehen/.test(m.text)));
  const c = K.cleanStand(JSON.parse(JSON.stringify(S(T)))); assert.deepEqual(c.akte, S(T).akte); assert.deepEqual(K.cleanStand({ akte: [1, { was: 3 }, null] }).akte, []);
});
test('Ein Ereignis selbst auslösen: Es läuft sofort, wird angesagt, endet von selbst oder auf Befehl, steht nicht im Programm und bleibt gespeichert', () => {
  const T = los(); T.welt.zu(); T.e.gesagt.length = 0; T.welt.tun({ wirkung: { loese: 'vf-krach' } }); T.vor(1); assert.ok(T.welt.lage.ereignisse.includes('vf-krach') && T.e.gesagt.some(t => /Krach!/.test(t)));
  const c = K.cleanStand(JSON.parse(JSON.stringify(S(T)))); assert.deepEqual(c.eigen, S(T).eigen); T.vor(31); assert.ok(!T.welt.lage.ereignisse.includes('vf-krach'));
  T.welt.tun({ wirkung: { loese: { 'vf-krach': 100 } } }); T.vor(5); assert.ok(T.welt.lage.ereignisse.includes('vf-krach')); T.welt.tun({ wirkung: { loeseAus: 'vf-krach' } }); T.vor(1); assert.ok(!T.welt.lage.ereignisse.includes('vf-krach'));
  const N = testWelt(); N.view('out', 60, 64); N.vor(1); assert.ok(!N.welt.lage.ereignisse.includes('vf-krach'), 'nur in dieser Welt');
});
