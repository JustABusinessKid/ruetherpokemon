// Paket bahnen, was man sieht und liest: Kamera und Ansagen über Kartenwechsel, Zug auf der gemalten Schiene, die echte Schlange, Aussteigen, Kakaowagen, Fotos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KARTEN, ORTE, fakeG, testWelt } from './hilfe.mjs';
import { setWetter, stelle as stelleUhr } from '../../js/ibiza/uhr.js';
import { REG } from '../../js/ibiza/kern.js';
import { PARK } from '../../js/park/daten.gen.js';
import { fahrt } from '../../js/park/sim/bahnen/index.js';
import { park, schlange } from '../../js/park/simwelt.js';
import * as P from '../../js/park/bahnen/plan.js';
import { fahre, neueFahrt, vergiss } from '../../js/park/bahnen/lauf.js';
import { ausblick, voraus, weltUnten, zustand } from '../../js/park/bild/bahnen.js';
import { LATTEN, gemessen, maleWartende, platz, warteplaetze, wegPunkt } from '../../js/park/bahnen/kulisse.js';
import { ANSAGE, FALL, SPRUCH, STRECKE } from '../../js/park/bahnen/szenen.js';
import { GAST, RAUS } from '../../js/park/bahnen/worte.js';
import { gText, maleFoto } from '../../js/park/bahnen/foto.js';
import { stuecke, stufeFuer } from '../../js/quest/boden.js';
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
test('Messlatten: Jede Bahn mit Mindestgröße hat eine neben der Schlange, gemessen wird richtig, und das Personal nennt die Zahl', mit(() => {
  assert.deepEqual(Object.keys(LATTEN).sort(), ALLE.filter(b => b.groesse !== 'keine').map(b => b.x).sort());
  for (const b of ALLE) {
    const T = an(b); T.welt.sprich(`bahnen-${b.x}-personal`); T.welt.waehle(T.welt.blatt.wahl.findIndex(o => /Was erwartet uns|Was ist das hier/.test(o.text))); assert.match(T.welt.blatt.text, b.groesse === 'keine' ? /Mit darf jeder/ : new RegExp(`ab ${b.groesse}`), b.x); if (!LATTEN[b.x]) continue;
    const ab = parseInt(b.groesse, 10), [x, y, gemalt] = LATTEN[b.x], M = Array.from({ length: 60 }, (_, i) => gemessen(b.x, ab, i * 12_000)); assert.ok(M.every(m => m.passt === m.cm >= ab)); assert.ok(M.some(m => m.passt) && M.some(m => !m.passt), `${b.x}: immer dasselbe Ergebnis`);
    if (gemalt) assert.ok(Object.values(ORTE).some(o => o.map === b.halle && (o.spots?.geraet || []).some(p => p[2] === 'messlatte' && weitVon({ x: p[0], y: p[1] }, { x, y }) < 0.5)), `${b.x}: der gemalte Pfosten`);
    else assert.ok(warteplaetze(ORTE, b.x).filter(p => p.karte === b.halle).every(p => weitVon(p, { x, y }) > 0.9), `${b.x}: Die Latte steht in der Schlange`);
  }
}));
test('Vorladen: Auf der Fahrt wird das Kartenstück des Wagens geholt, bevor er dort ist, und jedes nur einmal', () => {
  const b = ALLE.find(q => q.x === 'mlc'), F = neueFahrt(b, ['christian']), url = [], S = KARTEN.park.bake.chunk / 32; F.sek = 60; voraus({ v: { zoom: 1 } }, F, u => url.push(u));
  const w = P.wagenBei(b, 63)[0]; assert.equal(w.karte, 'park'); assert.ok(url.some(u => u.includes(`/base-0-${Math.floor(w.x / S)}-${Math.floor(w.y / S)}.webp`)), url.join(' ')); assert.equal(new Set(url).size, url.length); assert.ok(url.length < 40, `${url.length} Stücke auf einmal`);
});
test('Leuchtturm: Oben zieht der Blick einmal über alle vier Welten, ohne Sprung, und am Fuß ist die Kamera wieder am Turm', mit(() => {
  const T = an(BAHNEN.turm), F = T.los(), unten = new Set(); let alt = null;
  T.fahre(200, () => { const p = T.v.ebene.blick(); if (!p) return !T.welt.akt; if (alt && T.karte === 'park') assert.ok(weitVon(p, alt) < 9, `springt um ${weitVon(p, alt).toFixed(1)} bei ${F.sek.toFixed(0)} s`); alt = T.karte === 'park' ? { ...p } : null; if (F.z.ort[2] > 57.9) unten.add(weltUnten(p.x, p.y)); else if (F.z.ort[2] < 20 && alt) assert.ok(Math.abs(p.x - 182) < 3); return false; });
  assert.equal(unten.size, 4, [...unten].join(', '));
}));

// Ein Bild in der Reihenfolge der Ansicht malen → { gesichter, namen }: was nach dem letzten Vorhang noch kommt, und wie viele Gesichter darunter verschwinden
function bild(T, w = 412, h = 780) {
  const v = T.v, p = v.ebene.blick(), z = v.zoom = p?.zoom || 1, m = p || v.st.units[0], B = { gesichter: 0, darunter: 0, namen: [], vorhang: false }; v.st.objs ||= [];
  v.label = (x, y, t) => B.namen.push(t); v.faceFrame = (g, im, x, y, gr, r, o) => { if (gr > 22 /* kleiner sind die Figuren der Welt, die man durchs Fenster sieht */ && v.st.units.some(u => o?.src === `sprites/${u.id}.png`)) B.gesichter++; }; v.ohneNamen = () => { B.vorhang = true; B.darunter += B.gesichter; B.gesichter = 0; B.namen = []; };
  const view = { x0: m.x - w / z / 64, x1: m.x + w / z / 64, y0: m.y - h / z / 64, y1: m.y + h / z / 64 }; for (const e of ['boden', 'figuren', 'oben', 'ganz-oben']) v.ebene.male(e, fakeG(), view, T.e.t); return B;
}
const EIGEN = new Set([SPRUCH, { FALL }].flatMap(o => JSON.stringify(o).match(/"(?:[^"\\]|\\.)*"/g).map(s => JSON.parse(s))));
test('Vorhang: Vor Leinwand, Schacht, Fenster und im Dunkeln stehen alle Gesichter obenauf, und kein fremder Name, keine Messlatte, keine Blase schwebt davor', mit(() => {
  const da = {}; for (const x of ['flug', 'eis', 'wildwasser', 'turm', 'mlc']) {
    const T = an(BAHNEN[x]), F = T.los(), gleich = T.folge; let laedt = 0, v0 = null; T.folge(); T.folge = () => { if (T.e.versetzt.length && ++laedt % 4) return; gleich(); }; /* die nächste Karte braucht eine Sekunde */ T.fahre(170, () => {
      if (!T.welt.akt || F.fertig) return true; if (v0 !== T.v) { v0 = T.v; return false; } /* eben erst drüben: erst der Takt, dann das Bild */ const zu = F.zu, B = bild(T); assert.equal(B.vorhang, !!zu, `${x} ${F.sek.toFixed(1)}`); if (!zu) return false; da[x] = Math.max(da[x] || 0, zu); if (zu === 3) { assert.deepEqual([B.darunter, B.gesichter, B.namen], [0, 0, []]); return false; } assert.ok(x !== 'wildwasser' || zustand().Z.find(q => q.eigen).W[0].karte === T.karte, 'Schacht ohne Boot');
      for (const n of B.namen) assert.ok(EIGEN.has(n) || (x === 'turm' && /^Unter euch: /.test(n)), `${x} ${F.sek.toFixed(1)}: „${n}“ schwebt davor`);
      if (zu === 2) { assert.equal(B.darunter, 0, `${x} ${F.sek.toFixed(1)}: ein Gesicht liegt unter dem Vorhang`); assert.ok(B.gesichter >= 2, `${x} ${F.sek.toFixed(1)}: ${B.gesichter} von 2 Gesichtern`); }
      return false; }); }
  assert.deepEqual(da, { flug: 2, eis: 1, wildwasser: 3 /* bis die Karte draußen steht, blendet das Licht */, turm: 2, mlc: 1 });
}));
test('Aus der Höhe hört man keinen reden: Spitze der Pyramide und Leuchtturm zeigen weder Blasen noch Schilder', mit(() => {
  let T = an(BAHNEN.wildwasser), F = T.los(), n = 0; T.fahre(120, () => { if (F.szene === 4 && T.karte === 'park') { const p = T.v.ebene.blick(); if (p && F.karte === 'park' && p.zoom < 0.3) { n++; assert.ok(p.ohneBlasen && p.ohneSchilder); } } return F.szene > 4; }); assert.ok(n > 3, `${n}`);
  T = an(BAHNEN.turm); F = T.los(); T.folge(); n = 0; T.fahre(60, () => { const p = T.v.ebene.blick(); if (p && F.z.ort[2] > 50) { n++; assert.ok(p.ohneBlasen && p.ohneSchilder); } return F.z.ort[2] > 57.9 && ausblick(F) === 1; }); assert.ok(n > 3);
}));
test('Leuchtturm: Jede der vier Welten füllt das Fenster mindestens sechs Sekunden, und „Unter euch“ nennt die, die man sieht', () => {
  for (const k of ['maschinen', 'hafen', 'dschungel', 'polar']) { const o = PARK.orte[k], n = o.umriss.length; assert.equal(weltUnten(o.umriss.reduce((s, p) => s + p[0], 0) / n / 1.28, o.umriss.reduce((s, p) => s + p[1], 0) / n / 1.28), o.name); }
  const T = an(BAHNEN.turm), F = T.los(), sek = {}; let vor = null, wechsel = 0; T.fahre(200, () => { const p = T.v.ebene.blick(); if (!p) return !T.welt.akt; if (ausblick(F) > 0.9) { const w = weltUnten(p.x, p.y); sek[w] = (sek[w] || 0) + 0.25; if (w !== vor) { wechsel++; vor = w; } } return false; });
  assert.equal(Object.keys(sek).length, 4); assert.ok(Object.values(sek).every(s => s >= 6), JSON.stringify(sek)); assert.equal(wechsel, 5, 'der Name springt nicht hin und her');
});
test('Vorladen: Beim Rundblick des Leuchtturms ist jedes Kartenstück mindestens eine Sekunde vorher bestellt, nie mehr als 24 auf einmal', mit(() => {
  const Bild = globalThis.Image, wann = new Map(), dpr = globalThis.devicePixelRatio; let T, jetzt = 0; try {
    globalThis.devicePixelRatio = 2; globalThis.Image = class { set src(u) { if (/karte-park\//.test(u) && !wann.has(u)) wann.set(u, jetzt); } };
    T = an(BAHNEN.turm); const F = T.los(), b = KARTEN.park.bake; T.folge(); let n = 0, knapp = Infinity; T.fahre(200, () => {
      const war = wann.size, p = T.v.ebene.blick(); jetzt = T.e.t; if (!p) return !T.welt.akt; T.v.zoom = p.zoom; assert.ok(wann.size - war <= 24); if (ausblick(F) < 0.95) return false;
      const L = stufeFuer(b, p.zoom * 2), w = 412 / p.zoom / 2, h = 780 / p.zoom / 2, v = { x0: p.x * 32 - w, x1: p.x * 32 + w, y0: p.y * 32 - h, y1: p.y * 32 + h }; assert.equal(L, 1, 'halb so viele Stücke');
      for (const e of ['base', 'top']) for (const [x, y] of stuecke(b, e, L, { w: 560 * 32, h: 560 * 32 }, v)) { const t = wann.get(`${b.dir}/${e}-${L}-${x}-${y}.webp?v=${b.v}`); assert.ok(t != null, `${e} ${x}/${y} fehlt bei ${F.sek.toFixed(0)} s`); knapp = Math.min(knapp, T.e.t - t); n++; } return false; });
    assert.ok(n > 500); assert.ok(knapp >= 1000, `${knapp} ms`);
  } finally { globalThis.Image = Bild; globalThis.devicePixelRatio = dpr; }
}));
test('Anzeige: Auf allen 14 Bahnen stehen Tempo, Höhe und g-Kraft da, mit echtem Minus; Boote, Gondeln und Turm zeigen nie „0 km/h“, solange sie sich bewegen', mit(() => {
  let minus = 0; for (const b of ALLE) {
    const T = an(b, { team: ['christian'] }), F = T.los(), stand = REG.aktivitaeten.get(`${b.id}-fahrt`).stand; T.folge(); T.fahre(170, () => {
      if (!T.welt.akt || F.fertig) return true; const s = stand(T.welt.kontext()); if (F.stand === 'faehrt') { assert.match(s, /^\d+ km\/h · −?\d+ m · −?\d,\d g$/, `${b.x}: ${s}`); if (/−\d,\d g/.test(s)) minus++; if (b.raffer && F.sek > 0 && F.z.tempo > 0.05) assert.ok(!s.startsWith('0 '), `${b.x} ${F.sek.toFixed(0)}: ${s}`); } return false; }); assert.ok(F.fertig, b.x);
    for (const f of F.fotos) assert.ok(!b.raffer || f.tempo >= 1, `${b.x}: Foto mit ${f.tempo} km/h`);
  }
  assert.ok(minus > 0, 'es gibt Stellen mit weniger als null'); assert.equal(gText(-0.4), '−0,4 g'); assert.equal(gText(-0.02), '0,0 g');
}));
test('Leuchtturm im Regen: In der geschlossenen Gondel wird keiner nass, im Zug des Sturzes schon', mit(() => {
  const nass = b => { const T = an(b, { zeit: '19:20' }); setWetter('regen'); T.vor(1); const F = T.los(); T.folge(); T.e.save.werte.nass = 0; let n = 0; T.fahre(50, () => { if (T.karte === 'park' && !F.fertig) n = Math.max(n, ...F.wer.map(id => T.welt.kontext().s.werte.nass || 0)); return !T.welt.akt; }); return n; };
  try { assert.equal(nass(BAHNEN.turm), 0); assert.ok(nass(BAHNEN.dive) > 0, 'im offenen Zug schon'); } finally { setWetter(null); }
}));
test('Sprüche: Keiner ruft auf einer Fahrt zweimal dasselbe', mit(() => {
  for (const x of ['inka', 'dive', 'mlc']) { const T = an(BAHNEN[x], { team: ['christian'] }), F = T.los(), l = []; let alt = null; T.fahre(120, () => { const s = zustand().spruch; if (s && s !== alt) { alt = s; l.push(s.t); } return F.fertig; }); assert.ok(l.length >= 2, x); assert.equal(new Set(l).size, l.length, `${x}: ${l.join(' | ')}`); }
}));
test('Kartenwechsel: Schon das erste Bild draußen zeigt die Bahn, nicht die Stelle, an der die Gruppe abgesetzt ist', mit(() => {
  let n = 0; for (const b of ALLE.filter(b => b.halle !== 'park' && b.drin)) { const T = an(b), F = T.los(); let v0 = T.v; T.fahre(170, () => {
    if (!T.welt.akt || F.fertig) return true; if (v0 === T.v) return false; v0 = T.v; if (T.karte !== 'park') return false;
    const p = T.v.ebene.blick(); assert.ok(p, b.x); n++; T.schritt(20); const q = T.v.ebene.blick(); assert.ok(weitVon(p, q) < 4, `${b.x}: ${weitVon(p, q).toFixed(1)} Felder Sprung`); return true; }); }
  assert.ok(n >= 3, `${n} Bahnen geprüft`);
}));
test('Kartenwechsel: Verfällt er, weil gerade eine andere Karte lädt, bittet die Fahrt nach vier Sekunden noch einmal darum und hängt nicht fest', () => {
  const F = neueFahrt(BAHNEN.turm, ['christian']), wuensche = () => F.post.filter(p => p.art === 'karte').length; fahre(F, 3000, { karte: 'park-leuchtturm' }); assert.equal(wuensche(), 1); fahre(F, 3000, { karte: 'park-leuchtturm' }); assert.equal(wuensche(), 2); assert.equal(F.sek, 0);
  fahre(F, 3000, { karte: 'park' }); assert.ok(F.sek > 0); assert.equal(wuensche(), 2);
});
test('Ansagen: „45 Meter“ am Sturz ist der Lift, die Anzeige über der Kante liegt darunter; oben auf der Pyramide verspricht keiner den ganzen Park', () => {
  const b = BAHNEN.dive; let h = 0; for (let s = 0; s < P.szenenZeiten(b)[4]; s += 0.25) h = Math.max(h, fahrt(b.sim, s).ort[2]); assert.equal(Math.round(h), 45); assert.match(ANSAGE.dive[4], /^Der 45-Meter-Lift liegt hinter euch\./); assert.doesNotMatch(ANSAGE.wildwasser[3], /ganzen Park/);
});
