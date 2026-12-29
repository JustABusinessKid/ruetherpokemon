// Paket gaenge: Fahrbahn, Fahrregeln und Verkehr (js/park/gaenge/{netz,fahren,verkehr}.js), ohne Bild und ohne Welt
import test from 'node:test';
import assert from 'node:assert/strict';
import { KARTEN } from './hilfe.mjs';
import { gitter } from '../../js/ibiza/figuren.js';
import * as N from '../../js/park/gaenge/netz.js';
import { neu, schritt, bremsweg, beruehrt, RECHTS, ARTEN } from '../../js/park/gaenge/fahren.js';
import { verkehr, menge, mischung } from '../../js/park/gaenge/verkehr.js';

const DT = 1 / 30, depot = [377.5, 363], zentrale = [262, 188];
// Kreuzung mit vier Armen: jeder Arm als Weg über den Knoten hinweg
const K = N.KREUZUNGEN.find(q => N.GRAD[q.nr] === 4), arme = N.KANTEN.filter(k => k.a === K.nr || k.b === K.nr).map(k => N.KNOTEN[k.a === K.nr ? k.b : k.a]);
const richtung = p => Math.atan2(p[1] - K.at[1], p[0] - K.at[0]);
const ueber = (a, b) => N.weg(a, b), stelleVor = (w, d) => w.marken.find(m => m.art === 'kreuzung' && m.knoten === K.nr).s - d;
function lauf(autos, sek, um = {}) { const log = []; for (let t = 0; t < sek; t += DT) for (const f of autos) for (const was of schritt(f, DT, { andere: autos, ...um })) log.push([t, f, was]); return log; }

test('Netz: Jeder Zugang ist mit jedem verbunden, 17 Tore und die Kreuzungen liegen am Weg', () => {
  for (const a of N.ZUGAENGE) for (const b of N.ZUGAENGE) if (a !== b) assert.ok(N.weg(a.at, b.at), `${a.name} → ${b.name}`);
  assert.equal(N.TORE.length, 17); assert.equal(N.ZUGAENGE.filter(z => z.lift).length, 4);
  const w = N.weg(depot, zentrale); assert.ok(w.marken.some(m => m.art === 'tor') && w.marken.some(m => m.art === 'kreuzung') && w.marken.some(m => m.art === 'zugang'));
  const um = N.weg(depot, zentrale, [N.TORE[w.marken.find(m => m.art === 'tor').nr].kante]); assert.ok(!um || um.len > w.len, 'ein gesperrtes Gangstück heißt Umweg');
});
test('Rechtsverkehr: Die Spur liegt rechts der Mitte, auf begehbarem Boden', () => {
  const w = N.weg([350, 372], [340, 371.5]) , p = N.stelle(w, 5, RECHTS), m = N.punkt(w, 5); // fährt nach Westen
  assert.ok(p.y < m[1] - 0.5, 'nach Westen ist rechts oben');
  const G = gitter(KARTEN['park-gaenge']); let zu = 0, n = 0;
  for (const k of N.KANTEN) { const v = N.weg(N.KNOTEN[k.a], N.KNOTEN[k.b]); for (let s = 1; s < v.len; s += 1) { const q = N.stelle(v, s, RECHTS); n++; if (!G.frei(Math.floor(q.x), Math.floor(q.y))) zu++; } }
  assert.ok(zu / n < 0.02, `${zu} von ${n} Stellen der Spur sind verstellt`);
});
test('Tempo: 45 auf der Geraden, 20 an der Kreuzung, Schritttempo am Zugang; mit Gas gilt nichts davon', () => {
  const w = N.weg(depot, zentrale), f = neu('kart', 'technik', w); let spitze = 0, da = 0;
  for (let t = 0; t < 200 && !da; t += DT) { const e = schritt(f, DT); if (e.includes('da')) da = t; spitze = Math.max(spitze, f.v); for (const m of w.marken) if (Math.abs(m.s - f.s) < 0.25 && m.art !== 'tor') assert.ok(N.kmh(f.v) <= N.kmh(m.v) + 2.5, `${m.art} mit ${N.kmh(f.v).toFixed(0)} km/h`); assert.ok(!e.some(x => x.schritt)); }
  assert.ok(da > 30 && da < 80, `Ankunft nach ${da.toFixed(0)} s`); assert.ok(Math.abs(N.kmh(spitze) - 45) < 1);
  const g = neu('kart', 'technik', w, { gas: true }), log = []; let da2 = 0; for (let t = 0; t < 200 && !da2; t += DT) { const e = schritt(g, DT); log.push(...e); if (e.includes('da')) da2 = t; }
  assert.ok(da2 < da - 6, 'mit Gas ist man früher da'); assert.ok(log.some(x => x.schritt), 'und zu schnell an einem Zugang vorbei');
});
test('Bremse: aus 45 km/h steht das Kart nach gut zehn Feldern und quietscht dabei', () => {
  const f = neu('kart', 'technik', N.weg(depot, zentrale), { gas: true }); while (N.kmh(f.v) < 44.9) schritt(f, DT);
  const s = f.s, v = f.v; f.bremse = true; let quietscht = false; while (f.v > 0) quietscht = schritt(f, DT).includes('quietscht') || quietscht;
  assert.ok(quietscht); assert.ok(Math.abs(f.s - s - bremsweg(v)) < 0.5, `${(f.s - s).toFixed(1)} Felder`);
});
test('Rechts vor links: Wer von rechts kommt, fährt zuerst; die Rettung fährt immer zuerst; keiner steht ewig', () => {
  let geprueft = 0;
  for (const a of arme) for (const b of arme) {
    const quer = Math.sin(richtung(b) - richtung(a)); if (a === b || Math.abs(quer) < 0.7) continue; // b liegt quer zu a
    const gegen = p => arme.filter(q => q !== p).sort((x, y) => Math.cos(richtung(x) - richtung(p)) - Math.cos(richtung(y) - richtung(p)))[0];
    const wa = ueber(a, gegen(a)), wb = ueber(b, gegen(b)), los = (ka, kb) => { const A = neu('kart', ka, wa, { s: stelleVor(wa, 11), v: 4 }), B = neu('kart', kb, wb, { s: stelleVor(wb, 11), v: 4 }), sa = stelleVor(wa, 0), sb = stelleVor(wb, 0); let erst = null, zwei = null;
      for (let t = 0; t < 25 && !zwei; t += DT) { for (const f of [A, B]) schritt(f, DT, { andere: [A, B] }); assert.ok(!beruehrt(A, B), 'sie stoßen nicht zusammen'); const da = [A.s > sa && 'a', B.s > sb && 'b'].filter(Boolean); if (da.length === 1) erst ||= da[0]; if (da.length === 2) zwei = true; }
      assert.ok(zwei, 'beide kommen durch'); return erst; };
    // a fährt auf den Knoten zu; rechts davon liegt der Arm, dessen Richtung (Bildschirm: y nach unten) ein Viertel gegen den Uhrzeigersinn von a liegt
    assert.equal(los('technik', 'technik'), quer < 0 ? 'b' : 'a'); assert.equal(los('ware', 'rettung'), 'b'); assert.equal(los('technik', 'ware'), 'a'); geprueft++;
  }
  assert.ok(geprueft >= 4);
});
test('Gegenverkehr: Kart und Transporter fahren aneinander vorbei; ohne Gas wird nie überholt, mit Gas links vorbei', () => {
  const hin = N.weg(N.KNOTEN[33], N.KNOTEN[32]), her = N.weg(N.KNOTEN[32], N.KNOTEN[33]), a = neu('kart', 'technik', hin), b = neu('transporter', 'ware', her);
  for (let t = 0; t < 12; t += DT) { schritt(a, DT, { andere: [a, b] }); schritt(b, DT, { andere: [a, b] }); assert.ok(!beruehrt(a, b)); }
  assert.ok(a.s > 25 && b.s > 20, 'beide sind durch');
  const lang = N.weg(N.KNOTEN[41], N.KNOTEN[42]), kehr = neu('kehr', 'reinigung', lang, { s: 12 }), k = neu('kart', 'technik', lang); let log = lauf([kehr, k], 12); assert.ok(k.s < kehr.s, 'bleibt dahinter'); assert.ok(!log.some(x => x[2] === 'rempelt'));
  const kehr2 = neu('kehr', 'reinigung', lang, { s: 12 }), g = neu('kart', 'technik', lang, { gas: true }); log = lauf([kehr2, g], 8); assert.ok(g.s > kehr2.s && log.some(x => x[2] === 'vorbei'), 'mit Gas vorbei'); assert.ok(g.quer > 0, 'und wieder rechts');
});
test('Brandtor zu: Das Kart hält davor. Fußgänger: Der Fahrer hält, hupt und fährt nach einer Weile vorbei', () => {
  const w = N.weg(depot, zentrale), T = w.marken.find(m => m.art === 'tor'), f = neu('kart', 'technik', w), log = lauf([f], 40, { zu: nr => nr === T.nr });
  assert.ok(f.v < 0.2 && T.s - f.s > 1 && T.s - f.s < 3, `steht ${(T.s - f.s).toFixed(1)} Felder davor`); assert.ok(log.some(x => x[2].tor === T.nr));
  lauf([f], 3); assert.ok(f.s > T.s, 'ist es offen, geht es weiter');
  const h = neu('transporter', 'ware', w), p = N.stelle(w, 30, RECHTS), l2 = lauf([h], 25, { leute: [[p.x, p.y]] });
  assert.equal(l2.filter(x => x[2] === 'hupt').length, 2); assert.ok(h.s > 32, 'er kommt vorbei');
});
test('Verkehr: Rund um die Gruppe ist etwas unterwegs, keiner fährt in einen anderen, bei Einsatz kommt die Rettung', () => {
  let i = 0; const wuerfel = () => { i = (i * 1103515245 + 12345) & 0x7fffffff; return i / 0x7fffffff; };
  for (const p of [[300, 154], [240, 330], [393, 300]]) {
    const V = verkehr(wuerfel), um = { p, min: 660, leute: [p] }, arten = new Set(); let nah = 0, rums = 0, rettung = false;
    for (let t = 0; t < 240; t += DT) { for (const e of V.takt(DT, { ...um, einsatz: t > 120 })) if (e.was === 'rempelt') rums++; for (const f of V.autos) { arten.add(f.art); if (Math.hypot(f.x - p[0], f.y - p[1]) < 9) nah++; if (f.klasse === 'rettung') rettung = true; } assert.ok(V.autos.length <= menge(660) + 1); }
    assert.ok(nah > 30, 'es kommt jemand vorbei'); assert.equal(rums, 0); assert.ok(rettung, 'bei Einsatz fährt die Rettung'); assert.ok(arten.size >= 2);
  }
  assert.ok(mischung(0).reinigung > (mischung(720).reinigung || 0), 'nachts fahren die Reinigungsmaschinen'); assert.ok(mischung(360).ware >= 6);
  assert.ok(ARTEN.kehr.v < ARTEN.transporter.v);
});
