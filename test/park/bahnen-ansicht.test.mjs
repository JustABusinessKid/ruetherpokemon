// Paket bahnen, was man sieht und liest: Kamera und Ansagen über Kartenwechsel, Zug auf der gemalten Schiene, die echte Schlange, Aussteigen, Kakaowagen, Fotos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KARTEN, ORTE, fakeG, testWelt } from './hilfe.mjs';
import { stelle as stelleUhr } from '../../js/ibiza/uhr.js';
import { REG } from '../../js/ibiza/kern.js';
import { PARK } from '../../js/park/daten.gen.js';
import { fahrt } from '../../js/park/sim/bahnen/index.js';
import { park, schlange } from '../../js/park/simwelt.js';
import * as P from '../../js/park/bahnen/plan.js';
import { vergiss } from '../../js/park/bahnen/lauf.js';
import { zustand } from '../../js/park/bild/bahnen.js';
import { maleWartende, platz, warteplaetze, wegPunkt } from '../../js/park/bahnen/kulisse.js';
import { ANSAGE, FALL, STRECKE } from '../../js/park/bahnen/szenen.js';
import { GAST, RAUS } from '../../js/park/bahnen/worte.js';
import { maleFoto } from '../../js/park/bahnen/foto.js';
import { STAENDE } from '../../js/park/shops/foto.js';

const T0 = Date.UTC(2027, 1, 3, 9, 0), { ALLE, BAHNEN } = P, weitVon = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function an(b, { team = ['christian', 'hildegard'], zeit = '11:00' } = {}) {
  vergiss(); stelleUhr({ zeit }, T0); const T = testWelt({ t: T0, team }), p = ORTE[b.ein[0]].spots.einstieg[0]; T.v = T.view(b.halle, p[0], p[1], team.length); T.vor(1); T.karte = b.halle;
  T.folge = () => { for (const o of T.e.versetzt.splice(0)) { T.v = T.view(o.karte, o.x, o.y, team.length); T.karte = o.karte; } };
  T.schritt = (ms = 250) => { T.e.t += ms; T.welt.takt(ms); }; T.fahre = (sek, bis = () => !T.welt.akt) => { for (let i = 0; i < sek * 4 && !bis(); i++) { T.schritt(); T.folge(); } };
  T.los = () => { T.welt.starteAkt(`${b.id}-fahrt`); T.schritt(); T.F = T.welt.akt.fahrt; T.F.plan = 0; return T.F; }; return T;
}
const mit = f => () => { try { f(); } finally { stelleUhr({ versatz: 0 }); } };

test('Kamera: Auf allen 14 Bahnen bleibt sie am eigenen Fahrzeug, auch über die Kartenwechsel', mit(() => {
  for (const b of ALLE) {
    const T = an(b), F = T.los(); let alt = null, wechsel = 0;
    T.fahre(200, () => {
      if (alt && alt.karte !== T.karte) T.schritt(16); /* erst der erste Takt der neuen Ansicht, dann ihr erstes Bild */ if (!T.welt.akt || F.fertig) return !T.welt.akt; if (!alt && !zustand().kamera) return false; /* Turm, Boote draußen: Die Fahrt beginnt erst auf der Außenkarte */ const p = T.v.ebene.blick(); assert.ok(Number.isFinite(p?.x) && Number.isFinite(p?.y), `${b.x}: Blick bei ${F.sek.toFixed(1)} s`);
      assert.deepEqual([p.x, p.y], [zustand().kamera?.x, zustand().kamera?.y], `${b.x}: die Bahn führt die Kamera, auch während sie auf die nächste Karte wartet (${F.sek.toFixed(1)} s)`); const W = b.art === 'turm' ? [] : P.wagenBei(b, F.sek).filter(w => w.karte === T.karte);
      if (W.length) { const d = Math.min(...W.map(w => weitVon(w, p))); assert.ok(d < 11, `${b.x}: ${d.toFixed(1)} Felder neben dem Zug bei ${F.sek.toFixed(1)} s`); } // 11: Am Hafen kommt sie der Szene entgegen
      if (alt?.karte === T.karte) assert.ok(weitVon(alt, p) < 9, `${b.x}: springt ${weitVon(alt, p).toFixed(1)} Felder bei ${F.sek.toFixed(1)} s`); else if (alt) wechsel++; alt = { ...p, karte: T.karte };
      return false; });
    assert.ok(!T.welt.akt, b.x); if (b.drin[0] > 0 && b.drin[0] < Infinity) assert.ok(wechsel >= 1, `${b.x}: fährt über mehrere Karten`);
  }
}));
test('Kamera: Führt Viktor die Gruppe an und bleibt am Ufer, fährt sie trotzdem mit dem Boot', mit(() => {
  const b = BAHNEN.rafting, T = an(b, { team: ['viktor', 'christian', 'hildegard'] }); T.los(); assert.deepEqual(T.F.wer, ['christian', 'hildegard']); T.fahre(20); const k = zustand().kamera, p = T.v.ebene.blick(); assert.ok(k); assert.deepEqual([p.x, p.y], [k.x, k.y]);
}));
test('Ansagen: Jede steht mindestens zwei Sekunden da, auch wenn gleich danach die Karte wechselt', mit(() => {
  for (const b of ALLE) {
    const T = an(b, { team: ['micha'] }); T.e.gesagt.length = 0; T.los(); const steht = new Map(); let jetzt = null, karte = T.karte;
    T.fahre(200, () => { if (T.karte !== karte) { karte = T.karte; if (!T.e.gesagt.length) jetzt = null; } for (const t of T.e.gesagt.splice(0)) jetzt = t; if (jetzt) steht.set(jetzt, (steht.get(jetzt) || 0) + 250); return !T.welt.akt; });
    for (const t of ANSAGE[b.x]) assert.ok(steht.get(t) >= 2000, `${b.x}: „${t.slice(0, 40)}“ ${steht.get(t) || 0} ms`);
  }
}));
test('Schiene: Züge fahren auf dem gemalten Gleis, nirgends mehr als ein Feld daneben, in Immelmann und Schrauben keins', () => {
  for (const b of ALLE.filter(q => q.art === 'schiene')) { const l = PARK.bahnen.find(q => q.id === b.sim).linie.map(p => [p[0] / 1.28, p[1] / 1.28]); let max = 0, vor = null;
    for (let s = 0; s <= P.dauer(b); s += 0.1) { const W = P.wagenBei(b, s); for (const w of W) { if (w.karte !== 'park') continue; let d = 1e9; for (let i = 1; i < l.length; i++) { const [a, c] = [l[i - 1], l[i]], dx = c[0] - a[0], dy = c[1] - a[1], k = Math.max(0, Math.min(1, ((w.x - a[0]) * dx + (w.y - a[1]) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(a[0] + dx * k - w.x, a[1] + dy * k - w.y)); } max = Math.max(max, d); }
      const w = W[0]; if (vor && vor.karte === w.karte && w.karte === 'park') assert.ok(weitVon(vor, w) < 3, `${b.x}: springt bei ${s.toFixed(1)} s`); vor = w; }
    assert.ok(max < (b.schiene ? 0.4 : 1), `${b.x}: ${max.toFixed(2)} Felder neben der Schiene`); }
});
test('Fahrlinie in den Räumen: Sie trifft jede gemalte Stelle der Strecke; Boote bleiben im Wasser, Barke und Schlitten auf freiem Boden', () => {
  const wo = b => { const l = []; for (let s = 0; s <= P.dauer(b); s += 0.1) for (const w of P.wagenBei(b, s)) if (w.karte === b.halle) l.push(w); return l; };
  for (const [x, fahrt5] of [['inka'], ['familie'], ['schweber'], ['grabkammern', 'grabkammern'], ['wildwasser', 'wildwasserbahn']]) { const b = BAHNEN[x], l = wo(b), S = Object.values(ORTE).filter(o => o.map === b.halle).flatMap(o => o.spots?.strecke || []).filter(q => !fahrt5 || q[4] === fahrt5); assert.ok(S.length >= 5, `${x}: ${S.length} Stellen`);
    for (const q of S) { const d = Math.min(...l.map(w => Math.hypot(w.x - q[0], w.y - q[1]))); assert.ok(d < 0.8, `${x}: Stelle ${q.slice(0, 3).join('/')} liegt ${d.toFixed(2)} Felder neben der Fahrt`); } }
  for (const [x, gut, anteil] of [['grotte', 'W.', 1], ['wildwasser', 'WH', 0.98], ['grabkammern', '.HW', 1], ['nordlicht', '.', 1]]) { const b = BAHNEN[x], R = KARTEN[b.halle].layouts[0].map, l = wo(b), da = l.filter(w => gut.includes(R[Math.floor(w.y)]?.[Math.floor(w.x)])).length; assert.ok(da / l.length >= anteil, `${x}: ${da} von ${l.length}`); }
});
test('Sturz: „Drei Sekunden“ und Pfiff kommen, wenn der Zug über der Kante steht; der Fall ist eine eigene Szene', () => {
  const b = BAHNEN.dive, z = P.szenenZeiten(b), kante = fahrt(b.sim, z[4] + 1); assert.ok(kante.tempo < 1 && kante.ort[2] > 40, `${kante.tempo} km/h, ${kante.ort[2]} m`); assert.ok(z[5] - z[4] > 2.5);
  const pfiff = STRECKE.dive.map(([m, f]) => { let t = null; f(new Proxy({}, { get: (_, k) => (k === 'ton' ? n => { t = n; } : ['x', 'y', 'rx', 'ry'].includes(k) ? 1 : () => {}) })); return [m, t]; }).find(q => q[1] === 'pfeife'); assert.ok(fahrt(b.sim, P.sekBeiMeter(b, pfiff[0])).tempo < 8); assert.ok(Math.abs(P.sekBeiMeter(b, pfiff[0]) - z[4]) < 1.5);
});
test('Leuchtturm: Der Anker geht hoch, solange er davon redet, der Nebel kommt über den Dächern, unten steht er keine vier Sekunden', () => {
  const b = BAHNEN.turm, z = P.szenenZeiten(b), h = s => fahrt(b.sim, s).ort[2]; let steht = 0; for (let s = 0; s < 300; s += 0.5) if (h(s) < 3.2) steht = P.echtzeit(b, s); assert.ok(steht < 4, `${steht} s am Boden`); assert.ok(h(z[1]) > 12); assert.ok(P.fahrzeit(b) > 45);
  const T = 4.2; let s = z[0]; while (P.echtzeit(b, s) < P.echtzeit(b, z[0]) + T) s++; assert.ok(h(s) > 3.5, 'die erste Ansage steht noch, da hebt sie ab');
});
test('Leuchtturm, oben: Die Kamera fliegt eine volle Runde, jede der vier Welten kommt ins Bild, ohne Sprung; bleibt die Gondel stehen, zeigt sie die Gondel', mit(() => {
  const b = BAHNEN.turm, T = an(b); T.los(); const z = P.szenenZeiten(b), sah = new Set(), WO = { hafen: 'hafenbecken', dschungel: 'tempelplatz', polar: 'dorfplatz', maschinen: 'kesselplatz' }; let vor = null, folge = [];
  T.fahre(60, () => { if (!zustand().kamera || T.F.sek < z[2] || T.F.sek > z[3]) return T.F.sek > z[3]; const k = T.v.ebene.blick(), w = 412 / 64 / k.zoom, h = 780 / 64 / k.zoom; if (vor) assert.ok(weitVon(vor, k) < 9, `springt ${weitVon(vor, k).toFixed(1)} Felder bei ${T.F.sek.toFixed(0)} s`); vor = k; // Handy 412 × 780, unten liegt das Blatt
    for (const [x, ort] of Object.entries(WO)) { const r = ORTE[`park.${ort}`].rect, X = (r[0] + r[2] + 1) / 2, Y = (r[1] + r[3] + 1) / 2; if (Math.abs(X - k.x) < w && Y > k.y - h && Y < k.y + h - 4 / k.zoom && !sah.has(x)) { sah.add(x); folge.push(x); } } return false; });
  assert.deepEqual(folge, ['hafen', 'dschungel', 'polar', 'maschinen']); assert.ok(weitVon(vor, { x: 182, y: 192 }) < 14, 'zurück am Turm');
  const S = an(b); S.los(); S.fahre(60, () => S.F.sek > z[2] + 60); assert.ok(weitVon(S.v.ebene.blick(), { x: 182, y: 192 }) > 60); assert.ok(park(S.welt.kontext()).befehl('bahnen', { art: 'notstopp', bahn: 'leuchtturm' }).ok); S.fahre(6, () => S.F.stand === 'steht'); assert.equal(S.F.stand, 'steht'); S.schritt(16); assert.ok(weitVon(S.v.ebene.blick(), { x: 182, y: 192 }) < 14);
}));
test('Raumschilder: Vor der Leinwand des Eisdrachenflugs und vor den Gesichtern am Leuchtturm hängt keins', mit(() => {
  let T = an(BAHNEN.flug); T.los(); assert.ok(!T.v.ebene.blick().ohneSchilder, 'solange die Halle zu sehen ist, schon'); T.fahre(40, () => T.F.sek > 45); assert.ok(T.v.ebene.blick().ohneSchilder); T = an(BAHNEN.turm); T.los(); T.folge(); T.schritt(); assert.ok(T.v.ebene.blick().ohneSchilder);
}));

test('Leinwand: Solange sie steht, liegt der eigene Zug darüber, auch im Tiefflug dicht über dem Boden', mit(() => {
  const T = an(BAHNEN.flug), F = T.los(); let gesichter = 0, tief = 0; T.v.st.objs ||= [];
  for (const sek of [20, 44, 50, 62, 66, 76, 90, 120]) {
    F.sek = sek; T.schritt(16); const k = zustand().kamera, E = zustand().Z.find(q => q.eigen); assert.ok(E && k, `${sek} s`); if (E.W[0].h < 12) tief++;
    gesichter = 0; T.v.faceFrame = () => { gesichter++; }; T.v.ebene.male('ganz-oben', fakeG(), { x0: k.x - 9, y0: k.y - 14, x1: k.x + 9, y1: k.y + 14 }, T.e.t); assert.ok(gesichter >= 2, `${sek} s, ${E.W[0].h.toFixed(1)} m: ${gesichter} Gesichter über der Leinwand`);
  }
  assert.ok(tief >= 1, 'der Test trifft den Tiefflug');
}));

const steheAn = (b, o) => { const T = an(b, o); T.welt.starteAkt(`${b.id}-anstehen`); T.schritt(); T.R = () => T.welt.akt?.reihe; T.wo = () => ({ x: T.welt.stelle?.x, y: T.welt.stelle?.y }); T.zeile = () => REG.aktivitaeten.get(`${b.id}-anstehen`).stand(T.welt.kontext()); return T; };
test('Schlange: Man beginnt hinter so vielen, wie die Simulation zählt, und ist nach ihrer Wartezeit vorn', mit(() => {
  for (const b of [BAHNEN.dive, BAHNEN.mlc, BAHNEN.familie, BAHNEN.grotte, BAHNEN.wildwasser]) {
    const T = an(b), q = schlange(T.welt.kontext(), b.id), T2 = steheAn(b), R = { ...T2.R() }; assert.ok(Math.abs(R.n - Math.max(5, q.wartende)) <= 1, `${b.x}: ${R.n} statt ${q.wartende}`); assert.match(T2.zeile(), new RegExp(`Noch ${R.n} vor dir, rund \\d+ Min\\.`));
    const ab = T2.welt.lage.min; let vor = R.n, i = 0; for (; i < 1200 && T2.welt.akt?.form === 'anstehen'; i++) { T2.schritt(); if (T2.welt.blatt?.art === 'rede' && T2.welt.blatt.knoten?.quelle?.id !== `bahnen-einstieg-${b.x}` && T2.welt.akt) T2.welt.waehle(0); const n = T2.R() && Math.ceil(T2.R().n * T2.R().rest); if (n != null) { assert.ok(n <= vor, `${b.x}: es geht nur vorwärts`); vor = n; } }
    const min = T2.welt.lage.min - ab; assert.ok(!T2.welt.akt, `${b.x}: kommt dran`); assert.ok(min <= R.dauer + 2.5 && min >= Math.min(R.dauer, 2) * 0.6, `${b.x}: ${min.toFixed(1)} Minuten statt ${R.dauer.toFixed(1)}`);
  }
}));
test('Schlange: Die Gruppe geht den Weg der Halle ab, vom Ende bis zum Einstieg, die Gemalten stehen vor ihr und keiner auf ihr', () => {
  for (const b of ALLE) {
    const l = warteplaetze(ORTE, b.x), n = l.findIndex(p => p.karte !== b.halle), hier = n < 0 ? l.length : n, ein = ORTE[b.ein[0]].spots.einstieg, d = p => Math.min(...ein.map(q => Math.hypot(q[0] - p.x, q[1] - p.y))); assert.ok(hier >= 5, `${b.x}: Plätze in der Halle`);
    assert.ok(d(l[0]) < d(l[hier - 1]), `${b.x}: der erste Platz liegt am Einstieg (${d(l[0]).toFixed(1)}), der letzte weiter weg (${d(l[hier - 1]).toFixed(1)})`);
    let vor = null; for (let s = 0; s < hier - 1; s += 0.25) { const p = wegPunkt(b.x, b.halle, s); if (vor) assert.ok(weitVon(vor, p) < 1.6, `${b.x}: Sprung bei Platz ${s}`); vor = p; }
    const g = fakeG(), alles = { x0: 0, y0: 0, x1: 400, y1: 400 }, wir = platz(b.x, b.halle, 3, 3), frei = maleWartende(g, ORTE, b.x, b.halle, alles, 5, 700.5, [], 0, {}), mitUns = maleWartende(g, ORTE, b.x, b.halle, alles, 5, 700.5, [wir], 0, {}); assert.ok(wir.every(Number.isFinite)); assert.ok(mitUns <= frei);
  }
});
test('Schlange: Steht die Bahn, geht es nicht voran, und die Zeile sagt warum; Aufrücken und Tauschen wirken in die richtige Richtung', mit(() => {
  const b = BAHNEN.familie, T = steheAn(b), vor = () => T.R().rest * T.R().n, wahl = (id, wort) => { const q = REG.vorfaelle.find(x => x.id === id).wahl.find(o => o.text.includes(wort)); q.wirkung(T.welt.kontext()); }; for (let i = 0; i < 20; i++) T.schritt();
  let a = vor(); wahl('bahnen-draengler', 'Aufrücken'); assert.ok(Math.abs(a - vor() - 1) < 0.01, 'einer weniger'); a = vor(); wahl('bahnen-mutprobe', 'Tauschen'); assert.ok(Math.abs(vor() - a - 1) < 0.01, 'einer mehr');
  park(T.welt.kontext()).befehl('bahnen', { art: 'notstopp', bahn: b.sim }); for (let i = 0; i < 24; i++) T.schritt(); a = vor(); assert.ok(a > 20); for (let i = 0; i < 100; i++) { T.schritt(); if (T.welt.blatt?.art === 'rede') T.welt.waehle(0); } assert.equal(vor(), a); assert.ok(T.welt.akt, 'niemand wird vorgelassen'); assert.match(T.zeile(), /es geht nicht weiter/);
}));
test('Kakao und Wasser: Ein Wagen geht durch die Schlange, wer ihn hatte, hält einen Becher', mit(() => {
  const b = BAHNEN.familie, T = an(b); T.e.save.ruf['bahnen-schlange'] = -5; T.schritt(); assert.equal(zustand().wagen(b), null); T.welt.punkt(b.id); const i = T.welt.blatt.wahl.findIndex(o => /Kakao/.test(o.text)); assert.ok(i >= 0, T.welt.blatt.text); T.welt.waehle(i); T.welt.zu();
  T.schritt(); const W0 = zustand().wagen(b); assert.ok(W0.da); assert.ok(!W0.becher(3)); T.fahre(7, () => false); const W1 = zustand().wagen(b); assert.ok(W1.s > W0.s, 'er geht nach hinten'); assert.ok(W1.becher(0)); const g = fakeG(); T.v.ebene.male('figuren', g, { x0: 0, y0: 0, x1: 30, y1: 30 }, T.e.t); T.fahre(8, () => false); assert.ok(!zustand().wagen(b).da, 'dann ist er durch'); assert.ok(zustand().wagen(b).becher(3)); T.fahre(25, () => false); assert.equal(zustand().wagen(b), null);
  park(T.welt.kontext()).befehl('bahnen', { art: 'notstopp', bahn: b.sim }); T.fahre(6, () => false); assert.ok(zustand().wagen(b)?.da, 'steht die Bahn, bringt das Personal Wasser');
}));
test('Zum Ausstieg: Im Fahren macht man die Augen zu, im Stehen bleiben die Bügel zu, mit dem Team geht es über den Steg', mit(() => {
  const b = BAHNEN.dive, halt = () => { const T = an(b), F = T.los(); F.sek = F.uhr = 33; F.karte = 'park'; T.v = T.view('park', 172, 286, 2); T.karte = 'park'; F.plan = 0.001; T.e.gesagt.length = 0; T.fahre(40, () => F.stand === 'steht'); return [T, F]; };
  let [T, F] = halt(); T.welt.aktKnopf('ab'); assert.ok(T.welt.akt, 'niemand steigt in 44 Metern ohne Hilfe aus'); assert.ok(T.e.gesagt.some(t => /Bügel bleiben zu/.test(t)), T.e.gesagt.join(' | ')); T.fahre(40, () => F.team); T.welt.waehle(T.welt.blatt.wahl.findIndex(o => /Sitzen/.test(o.text))); T.welt.zu(); T.welt.aktKnopf('ab'); assert.ok(T.welt.akt); assert.ok(T.welt.blatt?.wahl?.some(o => /Über den Steg/.test(o.text)), 'das Team fragt noch einmal');
  T.welt.waehle(T.welt.blatt.wahl.findIndex(o => /Über den Steg/.test(o.text))); T.schritt(); assert.equal(F.stand, 'steg'); T.welt.aktKnopf('ab'); assert.ok(T.welt.akt, 'auf dem Steg geht es nur nach unten');
  T = an(b); T.los(); T.fahre(8); T.e.gesagt.length = 0; T.welt.aktKnopf('ab'); T.folge(); assert.ok(!T.welt.akt); assert.ok(T.e.gesagt.some(t => /Augen zu/.test(t))); assert.equal(T.karte, b.halle);
}));
test('Anzeige: Im Schacht des Sturzes geht die Höhe unter null', mit(() => {
  const b = BAHNEN.dive, T = an(b), F = T.los(), s = P.sekBeiMeter(b, 214); F.sek = F.uhr = s; F.z = fahrt(b.sim, s); F.karte = 'park'; T.v = T.view('park', 172, 286, 2); T.schritt(16); assert.match(REG.aktivitaeten.get(`${b.id}-fahrt`).stand(T.welt.kontext()), /−[1-9] m/);
}));
test('Grabkammern: Bei drei Stundenkilometern schreit keiner, der Spruch zur Szene bleibt stehen', mit(() => {
  const T = an(BAHNEN.grabkammern), F = T.los(), wild = Object.values(FALL).flat(); T.fahre(120, () => { assert.ok(!wild.includes(zustand().spruch?.t), zustand().spruch?.t); return !T.welt.akt; }); assert.ok(F.fertig);
}));
test('Gäste in der Schlange: Jeder antwortet, an jeder Bahn anders; beim Aussteigen hat jede Bahn ihren Satz', mit(() => {
  const saetze = new Set(); for (const b of ALLE) { const T = an(b), hier = new Set(); for (const x of 'abcde') { T.welt.sprich(`bahnen-${b.x}-gast-${x}`); const t = T.welt.blatt?.text; assert.ok(t?.length > 15, `${b.x}: Gast ${x}`); hier.add(t); T.welt.zu(); } assert.equal(hier.size, 5, `${b.x}: ${hier.size} verschiedene`); assert.equal(GAST[b.x].length, 2); hier.forEach(t => saetze.add(t)); }
  assert.ok(saetze.size >= 25, `${saetze.size}`); assert.equal(new Set(ALLE.map(b => RAUS[b.x])).size, 14);
}));
test('Foto: Auf der großen Leinwand ist die Schrift viermal so fein, nicht viermal so grob gezogen', () => {
  const aufruf = (w, h) => { const l = [], g = fakeG(); g.scale = (a, b) => l.push([a, b]); g.measureText = () => ({ width: 10 }); g.createLinearGradient = () => ({ addColorStop() {} }); globalThis.Image ??= class { addEventListener() {} }; maleFoto({ width: w, height: h, getContext: () => g }, 'dive', { wer: ['christian'], sitz: 0, wahl: 0, tag: 1, min: 700, fotos: [{ nr: 0, tempo: 109, h: 2, g: 4.1 }] }); return l[0]; };
  assert.deepEqual(aufruf(768, 576), [4, 4]); assert.deepEqual(aufruf(192, 144), [1, 1]);
});
test('Antippen: An allen 14 Stationen öffnet ein Tipp auf den Einstieg das Gespräch, ein Tipp auf den Fotodruck seins', mit(() => {
  for (const b of ALLE) {
    const T = an(b, { team: ['christian'] }), tipp = (x, y) => { T.welt.zu(); T.v.ebene.tipp(x + 0.5, y + 0.5); for (let i = 0; i < 40 && !T.welt.blatt; i++) T.schritt(); return T.welt.blatt; }, ein = ORTE[b.ein[0]].spots.einstieg[0];
    const B = tipp(ein[0] - 0.5, ein[1] - 0.5); assert.ok(B?.wahl?.some(o => /Hinten anstellen|Was ist das hier/.test(o.text)), `${b.x}: ${B?.text}`);
    const S = STAENDE.find(s => s.b === b.x || s.auch === b.x); assert.equal(!!S, !!b.druck, `${b.x}: ein Stand, genau wenn die Bahn einen verspricht`);
    if (S) { const o = ORTE[S.stelle.ort], f = o.spots[S.stelle.platz][S.stelle.i]; T.v = T.view(o.map, f[0], f[1], 1); T.vor(1); assert.match(tipp(f[0] - 0.5, f[1] - 0.5)?.text || '', /Auf den Bildern seid ihr nicht/, `${b.x}: Fotodruck`); }
  }
}));
