// Park-Simulation, Modul bahnen: Strecken, Fahrphysik, Lichtraum und Stützen (Abnahmepunkte 5, 6 und 8).
// Die Tests rechnen selbst nach (Beschleunigung aus dem Weg, Lichtraum gegen das Raster) und nennen den Messwert.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PARK } from '../../js/park/daten.gen.js';
import { STRECKEN } from '../../js/park/sim/bahnen/strecken.gen.js';
import { STUETZEN, LICHTRAUM } from '../../js/park/sim/bahnen/stuetzen.gen.js';
import { LINIEN } from '../../js/park/sim/bahnen/linien.gen.js';
import { kurve } from '../../js/park/sim/bahnen/kurve.js';
import { profil, GRENZE, G } from '../../js/park/sim/bahnen/physik.js';
import { profilVon, fahrt, stationen, FAHRGESCHAEFTE } from '../../js/park/sim/bahnen/fahrt.js';

const lies = (n) => JSON.parse(fs.readFileSync(new URL('../../tools/park/' + n, import.meta.url), 'utf8'));
const BAHNEN = Object.keys(STRECKEN), r2 = (x) => Math.round(x * 100) / 100, F = 1.28;

test('alle sieben Schienenbahnen sind da, PARK bleibt unberührt, jede Änderung ist gemeldet', (t) => {
  assert.deepEqual(BAHNEN, PARK.bahnen.map((b) => b.id));
  const A = lies('sim_bahnen_aenderungen.json');
  for (const b of PARK.bahnen) {
    assert.equal(b.linie.length, 250);
    const S = STRECKEN[b.id].punkte, gemeldet = new Map(A.bahnen[b.id].map((a) => [a[0], a])); let groesste = 0;
    b.linie.forEach((p, i) => {
      const a = gemeldet.get(i);
      if (!a) return assert.ok(Math.hypot(...p.map((v, k) => v - S[i][k])) < 0.001, `${b.id} Punkt ${i} ist verschoben, aber nicht gemeldet`);
      assert.deepEqual(a[1], p); assert.deepEqual(a[2], S[i]); assert.ok(A.gruende[a[3]]?.length > 10); groesste = Math.max(groesste, Math.hypot(...p.map((v, k) => v - S[i][k])));
    });
    t.diagnostic(`${b.name}: ${gemeldet.size} von 250 Punkten verschoben, größte Verschiebung ${r2(groesste)} m`);
  }
});

test('Kurven sind geschlossen, die Krümmung läuft stetig, der mitgeführte Rahmen springt nicht', (t) => {
  for (const id of BAHNEN) {
    const { K } = profilVon(id), P = profilVon(id), m = K.m; let knick = 0, sprung = 0, dreh = 0;
    for (let q = 0; q < m; q++) {
      const p = (q + 1) % m, d = Math.hypot(K.x[p] - K.x[q], K.y[p] - K.y[q], K.z[p] - K.z[q]);
      assert.ok(d > 0.9 * K.ds && d < 1.001 * K.ds, `${id}: Schritt ${q} ist ${d} m lang`); // auch der Schluss von m−1 auf 0
      knick = Math.max(knick, Math.acos(Math.min(1, K.tx[p] * K.tx[q] + K.ty[p] * K.ty[q] + K.tz[p] * K.tz[q])));
      sprung = Math.max(sprung, Math.hypot(K.kx[p] - K.kx[q], K.ky[p] - K.ky[q], K.kz[p] - K.kz[q]));
      dreh = Math.max(dreh, Math.acos(Math.min(1, P.ox[p] * P.ox[q] + P.oy[p] * P.oy[q] + P.oz[p] * P.oz[q])));
      assert.ok(Math.abs(P.ox[q] * K.tx[q] + P.oy[q] * K.ty[q] + P.oz[q] * K.tz[q]) < 1e-6, `${id}: „oben“ steht nicht senkrecht auf der Fahrtrichtung`);
    }
    t.diagnostic(`${STRECKEN[id].name}: Länge ${r2(K.L)} m; je ${r2(K.ds)} m höchstens ${r2(knick * 180 / Math.PI)}° Richtung, ${r2(sprung * 1000) / 1000} 1/m Krümmung, ${r2(dreh * 180 / Math.PI)}° Rollen`);
    // Kein Sprung: Bei viermal feinerer Abtastung werden auch die größten Schritte von Krümmung und Rollen etwa viermal kleiner
    const f = profil(STRECKEN[id], kurve(STRECKEN[id].punkte, 0.125)); let fein = 0, kf = 0;
    for (let q = 0; q < f.m; q++) { const p = (q + 1) % f.m; kf = Math.max(kf, Math.hypot(f.K.kx[p] - f.K.kx[q], f.K.ky[p] - f.K.ky[q], f.K.kz[p] - f.K.kz[q])); fein = Math.max(fein, Math.acos(Math.min(1, f.ox[p] * f.ox[q] + f.oy[p] * f.oy[q] + f.oz[p] * f.oz[q]))); }
    assert.ok(kf < sprung / 3 + 0.002, `${id}: Krümmung springt um ${sprung}, fein abgetastet um ${kf}`);
    assert.ok(dreh < 0.45 && fein < dreh / 3 + 0.002, `${id}: Der Sitz springt um ${dreh} rad, fein abgetastet um ${fein} rad`);
  }
});

test('Abnahme 5: jede Bahn fährt die volle Runde, alle Wagen bleiben in den Grenzwerten', (t) => {
  for (const id of BAHNEN) {
    const P = profilVon(id), S = STRECKEN[id], M = P.max;
    assert.equal(P.steht, -1, `${id}: Der Zug bleibt bei Schritt ${P.steht} stehen`);
    assert.ok(P.zeit > 30 && P.zeit < 600); assert.ok(id === 'bahn-schweber' || P.v[P.m] === 0, `${id}: Der Zug hält nicht in der Station`);
    t.diagnostic(`${S.name}: ${r2(P.zeit)} s, ${r2(M.tempo * 3.6)} km/h, vertikal +${r2(M.hoch)} / ${r2(M.tief)} g, quer ${r2(M.quer)} g, längs ${r2(M.laengs)} / ${r2(M.bremse)} g, Inversionen ${P.inversionen}`);
    assert.ok(M.hoch <= GRENZE.hoch, `${id}: ${M.hoch} g`); assert.ok(M.tief >= GRENZE.tief, `${id}: ${M.tief} g`); assert.ok(M.quer <= GRENZE.quer, `${id}: ${M.quer} g quer`);
    assert.ok(Math.abs(M.hoch - S.mess.gHoch) < 0.02 && Math.abs(M.tempo * 3.6 - S.mess.tempoKmh) < 0.1, 'Messwerte in strecken.gen.js passen zur Rechnung im Spiel');
  }
});

test('g-Werte unabhängig nachgerechnet: Beschleunigung aus dem Weg der einzelnen Wagen', (t) => {
  for (const id of ['bahn-dive', 'bahn-mlc', 'bahn-inka', 'bahn-flug']) {
    const W = STRECKEN[id].wagen, T = profilVon(id).zeit, h = 0.1; let hoch = -9, tief = 9, quer = 0, tempo = 0;
    for (const w of [0, W >> 1, W - 1]) for (let s = 1; s < T - 1; s += 0.05) {
      const a = fahrt(id, s - h, w).ort, b = fahrt(id, s, w), c = fahrt(id, s + h, w).ort, f = [0, 1, 2].map((k) => (a[k] - 2 * b.ort[k] + c[k]) / (h * h) + (k === 2 ? G : 0));
      const o = b.oben, v = b.richtung, q = [v[1] * o[2] - v[2] * o[1], v[2] * o[0] - v[0] * o[2], v[0] * o[1] - v[1] * o[0]], auf = (e) => (f[0] * e[0] + f[1] * e[1] + f[2] * e[2]) / G;
      hoch = Math.max(hoch, auf(o)); tief = Math.min(tief, auf(o)); quer = Math.max(quer, Math.abs(auf(q))); tempo = Math.max(tempo, Math.hypot(...[0, 1, 2].map((k) => c[k] - a[k])) / (2 * h) * 3.6);
    }
    t.diagnostic(`${STRECKEN[id].name}: aus dem Weg +${r2(hoch)} / ${r2(tief)} / quer ${r2(quer)} g, ${r2(tempo)} km/h; aus der Kurve +${STRECKEN[id].mess.gHoch} / ${STRECKEN[id].mess.gTief} / quer ${STRECKEN[id].mess.gQuer} g`);
    assert.ok(hoch <= GRENZE.hoch + 0.1 && tief >= GRENZE.tief - 0.1 && quer <= GRENZE.quer + 0.1, `${id}: ${hoch} / ${tief} / ${quer}`);
    assert.ok(Math.abs(tempo - STRECKEN[id].mess.tempoKmh) < 3);
  }
});

test('Höchsttempo, Höhe und Länge gegen den Auftrag (Messwerte)', (t) => {
  for (const id of BAHNEN) { const { soll, mess, name } = STRECKEN[id]; for (const [k, ist, e] of [['tempo', mess.tempoKmh, 'km/h'], ['hoehe', mess.hoehe, 'm'], ['laenge', mess.laenge, 'm']]) if (soll[k]) { t.diagnostic(`${name}: ${k} ${ist} ${e}, Auftrag ${soll[k]}`); assert.ok(Math.abs(ist / soll[k] - 1) < 0.03, `${name}: ${k} ${ist} statt ${soll[k]}`); } }
  assert.equal(STRECKEN['bahn-inka'].mess.inversionen, 4); assert.equal(STRECKEN['bahn-eis'].mess.inversionen, 0); assert.equal(STRECKEN['bahn-familie'].mess.inversionen, 0);
});

test('Abschnitte: Sturz der Maschine und Volldampf wie im Auftrag', (t) => {
  const D = profilVon('bahn-dive'), h = D.halte[0], P = profilVon('bahn-mlc'), a = STRECKEN['bahn-mlc'].abschnitte.filter((x) => x.art === 'launch');
  assert.equal(D.halte.length, 1); assert.equal(h.dauer, 3); assert.ok(D.K.z[(D.q0 + h.i) % D.m] > 43);
  let steil = 1; for (let q = 0; q < D.m; q++) steil = Math.min(steil, D.K.tz[q]);
  t.diagnostic(`Sturz der Maschine: 3 s Halt auf ${r2(D.K.z[(D.q0 + h.i) % D.m])} m, steilste Stelle ${r2(Math.asin(-steil) * 180 / Math.PI)}°, Schacht ${r2(-STRECKEN['bahn-dive'].mess.tiefe)} m tief`);
  assert.ok(steil < -0.99, 'der Sturz ist nicht senkrecht'); assert.ok(STRECKEN['bahn-dive'].mess.tiefe <= -5);
  const tempoBei = (s) => P.v[(((Math.round(s / P.ds) - P.q0) % P.m) + P.m) % P.m] * 3.6;
  t.diagnostic(`Volldampf: erster Launch ${r2(tempoBei(a[0].von))} auf ${r2(tempoBei(a[0].bis))} km/h (Auftrag 0 auf 72), zweiter ${r2(tempoBei(a[1].von))} auf ${r2(tempoBei(a[1].bis))} km/h (Auftrag 45 auf 97)`);
  assert.equal(tempoBei(a[0].von), 0); assert.ok(Math.abs(tempoBei(a[0].bis) - 72) < 0.5); assert.ok(Math.abs(tempoBei(a[1].von) - 45) < 0.5); assert.ok(Math.abs(tempoBei(a[1].bis) - 97) < 0.5);
});

const K = lies('data/imaginelane-karte.json'), R = K.aussen.raster, zeichen = (x, y) => (R[Math.floor(y / F)] || '')[Math.floor(x / F)] || '#';
const drin = (x, y, V) => { let c = false; for (let i = 0, j = V.length - 1; i < V.length; j = i++) if ((V[i][1] > y) !== (V[j][1] > y) && x < (V[j][0] - V[i][0]) * (y - V[i][1]) / (V[j][1] - V[i][1]) + V[i][0]) c = !c; return c; };
// Gebäude, durch die die Bahn laut Auftrag fährt
const DURCH = { 'bahn-dive': ['giesshalle'], 'bahn-mlc': ['turbinenhalle'], 'bahn-inka': ['inka-station'], 'bahn-familie': ['familien-station'], 'bahn-schweber': ['schweber-station'], 'bahn-flug': ['polarhalle'], 'bahn-eis': ['polarhalle'] };

test('Abnahme 6: Lichtraum 2,5 m, 5 m Durchgang über begehbaren Feldern, Strecken 5 m auseinander', (t) => {
  const bau = Object.entries(PARK.orte).filter(([, o]) => o.hoehe), alle = [];
  for (const id of BAHNEN) { const { K: C } = profilVon(id); for (let q = 0; q < C.m; q += 2) alle.push([id, q * C.ds, C.x[q], C.y[q], C.z[q], C.L]); }
  const v = []; let frei = Infinity, abstand = Infinity;
  for (const [id, s, x, y, z] of alle) {
    const eigen = DURCH[id].map((k) => PARK.orte[k]), innen = eigen.some((o) => drin(x, y, o.umriss));
    for (let w = 0; w < 24; w++) for (const r of [0, 1.2, 2.4]) { // Punkte im Lichtraum: Kreis von 2,5 m um die Schienenmitte
      const px = x + r * Math.cos(w * Math.PI / 12), py = y + r * Math.sin(w * Math.PI / 12), unten = z - Math.sqrt(6.25 - r * r);
      if (!innen && '.,=_DP'.includes(zeichen(px, py))) { frei = Math.min(frei, z - 2.5); if (z - 2.5 < 5) v.push(`${id} ${r2(s)} m: Durchgang ${r2(z - 2.5)} m über Feld ${Math.floor(px / F)}/${Math.floor(py / F)}`); }
      for (const [k, o] of bau) if (!DURCH[id].includes(k) && unten < o.hoehe - 0.05 && Math.abs(o.umriss[0][0] - px) < 160 && drin(px, py, o.umriss)) v.push(`${id} ${r2(s)} m: ${o.name} im Lichtraum`);
    }
    if (innen && DURCH[id][0] === 'polarhalle' && z + 2.5 > 24.05) v.push(`${id} ${r2(s)} m: Hallendach`);
  }
  for (let i = 0; i < alle.length; i++) for (let j = i + 1; j < alle.length; j++) { const a = alle[i], b = alle[j], dx = a[2] - b[2]; if (dx > 5 || dx < -5) continue; if (a[0] === b[0] && Math.min(Math.abs(a[1] - b[1]), a[5] - Math.abs(a[1] - b[1])) < 20) continue; abstand = Math.min(abstand, Math.hypot(dx, a[3] - b[3], a[4] - b[4])); }
  t.diagnostic(`${alle.length} Stellen geprüft: kleinster Durchgang ${r2(frei)} m, kleinster Abstand zweier Schienenmitten ${r2(abstand)} m, Verstöße ${v.length}`);
  t.diagnostic('Ausnahmen (Fahrt durch das eigene Gebäude): ' + Object.entries(LICHTRAUM.bahnen).map(([id, e]) => `${id} ${e.ausnahmen.map((a) => `${a.vonMeter}–${a.bisMeter} m`).join(', ') || 'keine'}`).join('; '));
  assert.deepEqual([...new Set(v)].slice(0, 20), []); assert.ok(abstand >= 4.95, `Strecken nur ${abstand} m auseinander`);
});

test('Abnahme 6: keine Stütze auf Wegen, in fremden Gebäuden oder im Wasser', (t) => {
  let n = 0, innen = 0; const v = [];
  for (const id of BAHNEN) for (const [x, y, h, fx, fy] of STUETZEN[id]) {
    n++; const c = zeichen(fx, fy), eigen = DURCH[id].some((k) => drin(fx, fy, PARK.orte[k].umriss)), fremd = Object.entries(PARK.orte).find(([k, o]) => o.hoehe && !DURCH[id].includes(k) && drin(fx, fy, o.umriss));
    if (eigen) innen++; if ('.,=_DPW'.includes(c) && !eigen) v.push(`${id} ${fx}/${fy} steht auf „${c}“`); if (fremd) v.push(`${id} ${fx}/${fy} steht in ${fremd[1].name}`); if (!eigen && c === '#') v.push(`${id} ${fx}/${fy} steht in einer Kulisse`);
    assert.ok(h > 0 && Math.hypot(x - fx, y - fy) <= 12.1);
  }
  t.diagnostic(`${n} Stützen, davon ${innen} im eigenen Fahrgebäude; größte Stützweite ${Math.max(...BAHNEN.map((id) => LICHTRAUM.bahnen[id].groessteWeite))} m`);
  for (const id of BAHNEN) for (const l of LICHTRAUM.bahnen[id].luecken) t.diagnostic(`${id}: ${l.weite} m ohne Stütze ab Meter ${l.vonMeter}, Feld ${l.feld.join('/')}: ${l.grund}`);
  assert.deepEqual(v, []);
});

// Was auf der Karte zu sehen ist: Der Maler setzt eigene Stützen (tools/park/render.py, v_dschungel_dinge.py), nicht die der Simulation. Neu ausgeben: python tools/park/wetterkarte.py stuetzen
test('Abnahme 6: auch die gemalten Stützen stehen mit keinem Fuß auf Wegen und Türen, in fremden Gebäuden oder im Wasser', (t) => {
  const M = lies('data/stuetzen.json'), v = [], zahl = {}; let n = 0, fuesse = 0, groesste = 0;
  assert.deepEqual(Object.keys(M).sort(), PARK.bahnen.filter((b) => !DURCH[b.id].includes('polarhalle')).map((b) => b.id).sort());
  for (const [id, l] of Object.entries(M)) for (const [x, y, h, F_] of l) {
    n++; zahl[id] = (zahl[id] || 0) + 1; assert.equal(F_.length, id === 'bahn-schweber' ? 1 : 2);
    for (const [fx, fy] of F_) { fuesse++; const c = R[Math.floor(fy)][Math.floor(fx)]; if ('.,:=_+DPW'.includes(c)) v.push(`${id} ${fx}/${fy} steht auf „${c}“`); const o = Object.entries(PARK.orte).find(([k, o]) => o.hoehe && !DURCH[id].includes(k) && drin(fx * F, fy * F, o.umriss)); if (o) v.push(`${id} ${fx}/${fy} steht in ${o[1].name}`); }
    const P = PARK.bahnen.find((b) => b.id === id).linie.map((p) => [p[0], p[1], 0]), nah = Math.min(...P.map((p, i) => zurStrecke([x * F, y * F, 0], P[i ? i - 1 : P.length - 1], p))); groesste = Math.max(groesste, nah); if (nah > 0.5) /* gemalt ist die Linie des Auftrags, ohne die gemeldeten Verschiebungen */ v.push(`${id} ${x}/${y} trägt nichts, das Gleis ist ${r2(nah)} m weit weg`);
  }
  t.diagnostic(`${n} gemalte Stützen mit ${fuesse} Füßen (${Object.entries(zahl).map(([id, k]) => `${id} ${k}`).join(', ')}): ${v.length} Verstöße, höchstens ${r2(groesste)} m neben dem gemalten Gleis`);
  assert.ok(n >= 155); assert.deepEqual(v, []);
});

// Abstand eines Orts zur Strecke a–b
const zurStrecke = (p, a, b) => { const v = b.map((x, k) => x - a[k]), l = v.reduce((s, x) => s + x * x, 0), t = l ? Math.max(0, Math.min(1, v.reduce((s, x, k) => s + (p[k] - a[k]) * x, 0) / l)) : 0; return Math.hypot(...p.map((x, k) => x - a[k] - t * v[k])); };

test('Abnahme 6: Säule und Ausleger jeder Stütze halten 2,5 m Abstand zu allen Gleisen und Fahrspuren, auch in den Hallen', (t) => {
  const gleise = BAHNEN.map((id) => { const { K: C } = profilVon(id); return [id, C.L, Array.from({ length: C.m }, (_, q) => [C.x[q], C.y[q], C.z[q]])]; }), spuren = Object.entries(LINIEN).filter(([, l]) => l.punkte).map(([id, l]) => [id, 0, l.punkte]);
  const v = []; let n = 0; const kleinste = {};
  for (const id of BAHNEN) for (const [x, y, h, fx, fy] of STUETZEN[id]) {
    n++; const eigen = gleise.find((g) => g[0] === id), ds = eigen[1] / eigen[2].length; let bei = 0, d0 = Infinity; eigen[2].forEach((p, q) => { const d = Math.hypot(p[0] - x, p[1] - y, p[2] - h); if (d < d0) { d0 = d; bei = q * ds; } });
    for (const [o, L, P] of [...gleise, ...spuren]) P.forEach((p, q) => {
      if (Math.abs(p[0] - fx) > 15 || Math.abs(p[1] - fy) > 15) return; if (o === id) { const s = Math.abs(q * ds - bei); if (Math.min(s, L - s) < 7) return; } // das getragene Stück selbst
      const d = Math.min(zurStrecke(p, [fx, fy, 0], [fx, fy, h]), zurStrecke(p, [fx, fy, h], [x, y, h])); if (d < (kleinste[id]?.[0] ?? Infinity)) kleinste[id] = [r2(d), o]; if (d < 2.5) v.push(`${id} ${fx}/${fy}: ${r2(d)} m neben ${o} bei ${p.map(r2).join('/')}`);
    });
    for (const r of PARK.innen) if (DURCH[id].includes('polarhalle') && Math.abs(fx - r.at[0]) < r.b / 2 - 0.1 && Math.abs(fy - r.at[1]) < r.t / 2 - 0.1) v.push(`${id} ${fx}/${fy} steht im Raum ${r.name}`);
  }
  t.diagnostic(`${n} Stützen, kleinster Abstand zu einem anderen Gleis oder einer Fahrspur: ${Object.entries(kleinste).map(([id, [d, o]]) => `${id} ${d} m (${o})`).join(', ')}; Verstöße ${new Set(v.map((x) => x.split(':')[0])).size}`);
  assert.deepEqual(v.slice(0, 12), []);
});

test('Die Übergabe nennt die gemessenen Werte: Tempo und g-Werte je Bahn und Boot', () => {
  const text = fs.readFileSync(new URL('../../docs/park/sim-bahnen.md', import.meta.url), 'utf8'), wert = (s) => parseFloat(s.replace('−', '-').replace(',', '.')), falsch = [];
  for (const f of Object.values(FAHRGESCHAEFTE)) {
    const zeile = text.split(/\r?\n/).find((z) => z.startsWith(`| ${f.name} |`) && /\| \+\d,\d+ \/ [+−]|\| \+?1,0 \|/.test(z)); if (!zeile) { falsch.push(`${f.name}: keine Zeile mit g-Werten`); continue; }
    const g = zeile.match(/\+(\d,\d+) \/ ([+−]\d,\d+)/);
    if (g ? Math.abs(wert(g[1]) - f.mess.gHoch) > 0.0051 || Math.abs(wert(g[2]) - f.mess.gTief) > 0.0051 : Math.abs(f.mess.gHoch - 1) > 0.05 || Math.abs(f.mess.gTief - 1) > 0.05) falsch.push(`${f.name}: ${g?.[0] ?? '1,0'} statt +${f.mess.gHoch} / ${f.mess.gTief}`);
  }
  assert.deepEqual(falsch, []);
});

test('Abnahme 8: alle Boote, Themenwagen, Gondeln und der Turm fahren ihre Runde', (t) => {
  for (const id of [...Object.keys(LINIEN), 'bahn-schweber']) {
    const f = FAHRGESCHAEFTE[id], a = fahrt(id, 0), e = fahrt(id, 1e9), szenen = new Set(); let tief = 9, hoch = -9, weit = 0, vor = a.ort;
    const fein = a.dauer < 200 ? 0.05 : 0.5; // die Wildwasserbahn hat ihre Spitzen in Zehntelsekunden
    for (let s = 0; s <= a.dauer; s += fein) { const z = fahrt(id, s); szenen.add(z.szene.nr); hoch = Math.max(hoch, z.g.vertikal); tief = Math.min(tief, z.g.vertikal); weit = Math.max(weit, Math.hypot(...z.ort.map((v, k) => v - vor[k]))); vor = z.ort; assert.ok(z.ort.every(Number.isFinite) && z.tempo >= 0); }
    t.diagnostic(`${f.name}: ${r2(a.dauer)} s, ${f.mess.laenge} m, ${f.mess.tempoKmh} km/h, +${r2(hoch)} / ${r2(tief)} g, ${szenen.size} von ${stationen(id).length} Szenen`);
    assert.ok(Math.hypot(...a.ort.map((v, k) => v - e.ort[k])) < 1, `${id}: Runde nicht geschlossen`); assert.equal(szenen.size, stationen(id).length); assert.ok(hoch < GRENZE.hoch && tief > GRENZE.tief); assert.ok(Math.abs(hoch - f.mess.gHoch) < 0.03 && Math.abs(tief - f.mess.gTief) < 0.03, `${id}: ${r2(hoch)} / ${r2(tief)} g gemessen, ${f.mess.gHoch} / ${f.mess.gTief} in der Datei`); assert.ok(weit < 13, `${id}: springt ${weit} m`);
  }
});

test('Bootslinien: Sturmbucht und Rundfahrt liegen im Wasser, Themenfahrten in ihrem Gebäude, der Bootslift hebt senkrecht', (t) => {
  for (const id of ['sturmbucht', 'hafenrundfahrt']) { const P = LINIEN[id].punkte, land = P.filter((p) => !'W='.includes(zeichen(p[0], p[1]))).length; t.diagnostic(`${id}: ${P.length} Punkte, ${P.filter((p) => zeichen(p[0], p[1]) === '=').length} unter Brücken, ${land} auf Ufer- oder Baufeldern`); assert.ok(land / P.length <= 0.02); }
  assert.ok(Math.abs(LINIEN.sturmbucht.laenge - 192) < 2 && Math.abs(LINIEN.hafenrundfahrt.kanal - 319) < 4);
  for (const [id, ort] of [['schmugglergrotte', 'schmugglergrotte'], ['pyramide-grabkammern', 'pyramide'], ['nordlicht', 'polarhalle']]) assert.ok(LINIEN[id].punkte.every((p) => drin(p[0], p[1], PARK.orte[ort].umriss)), id);
  // Strömung folgt dem Gefälle: je steiler, desto schneller
  const S = LINIEN.sturmbucht.abschnitte.filter((a) => a.art === 'strom').sort((a, b) => a.gefaelle - b.gefaelle); for (let i = 1; i < S.length; i++) assert.ok(S[i].tempo >= S[i - 1].tempo);
  const W = LINIEN['pyramide-wildwasser'], hub = W.abschnitte.findIndex((a) => a.art === 'hub'), orte = []; for (let s = 0; s < fahrt('pyramide-wildwasser', 0).dauer; s += 0.25) { const z = fahrt('pyramide-wildwasser', s); if (z.abschnitt === W.abschnitte[hub].name) orte.push(z.ort); }
  const hoch = Math.max(...orte.map((o) => o[2])) - Math.min(...orte.map((o) => o[2])), seit = Math.max(...orte.map((o) => Math.hypot(o[0] - orte[0][0], o[1] - orte[0][1])));
  t.diagnostic(`Bootslift: ${r2(hoch)} m Hub, ${r2(seit)} m seitlich`); assert.ok(hoch > 20 && seit < 0.5);
});
