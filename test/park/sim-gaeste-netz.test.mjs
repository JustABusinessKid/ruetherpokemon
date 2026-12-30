// Park-Simulation, Modul gaeste: das Wegenetz aus dem Raster der Karte. Abnahmepunkt 3 (messen) und Abnahmepunkt 20 (jeder Abschnitt).
// Messwerte stehen als Diagnose in der Ausgabe von node --test; nichts ist auf ein Soll hingebogen. Was erreicht ist, muss so bleiben: Dafür stehen die Vergleiche.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PARK } from '../../js/park/daten.gen.js';
import { baue } from '../../tools/park/sim_gaeste.mjs';
import { NETZ, torPruefung } from '../../js/park/sim/gaeste/index.js';
import { A, K, NACH, VORP } from '../../js/park/sim/gaeste/netz.js';

const M = NETZ.messung;

test('netz.gen.js ist der Stand des Werkzeugs tools/park/sim_gaeste.mjs', async () => {
  assert.deepEqual(JSON.parse(JSON.stringify(await baue())), JSON.parse(JSON.stringify(NETZ)));
});

test('Netz: Abschnitte mit Fläche, Breite, Länge, Welt und Nachbarn; alles hängt zusammen', t => {
  for (const a of A) { assert.ok(a.fl > 0 && a.l > 0 && a.b > 0 && a.eng > 0, a.n); assert.ok(NETZ.welten.includes(a.welt), a.n); assert.ok(a.pu.length > 0, a.n); }
  const gesehen = new Set([0]), st = [0]; while (st.length) for (const [n] of NACH[st.pop()]) if (!gesehen.has(n)) { gesehen.add(n); st.push(n); }
  assert.equal(gesehen.size, A.length, 'jeder Abschnitt ist vom Kesselplatz aus erreichbar');
  for (const k of K) assert.ok(k[2] >= 2.4, `Kante ${A[k[0]].n} – ${A[k[1]].n} ist ${k[2]} m breit`);
  assert.equal(A.filter(a => a.art === 'platz').length, PARK.plaetze.length);
  assert.deepEqual(A.filter(a => a.art === 'platz').map(a => a.n).sort(), PARK.plaetze.map(p => p.name).sort());
  const wege = new Set(A.flatMap(a => a.wg.map(w => w[0])));
  const ohne = PARK.wege.map((w, i) => i).filter(i => !wege.has(i));
  for (const i of ohne) assert.ok(A[NETZ.wegMitte[i]], PARK.wege[i].name);
  t.diagnostic(`${A.length} Abschnitte (${A.filter(a => a.art === 'gasse').length} Teilstücke der ${PARK.wege.length} Wege, ${PARK.plaetze.length} Plätze, Vorplatz, ${NETZ.notgassen.length} Notgassen), ${K.length} Kanten`);
  t.diagnostic(`Wege ohne eigene Fläche (liegen ganz auf einem Platz): ${ohne.map(i => `${PARK.wege[i].name} auf ${A[NETZ.wegMitte[i]].n}`).join(', ') || 'keine'}`);
});

test('Netz: Türen aller Orte, zehn Notausgänge, vier Sammelplätze, sechs Sektortore', t => {
  const gaesteTueren = PARK.tueren.filter(tuer => PARK.orte[tuer.ort].art !== 'betrieb');
  for (const tuer of gaesteTueren) assert.ok(A[NETZ.tueren[tuer.ort]], `Tür ${tuer.name} liegt an einem Abschnitt`);
  assert.equal(Object.keys(NETZ.tueren).length, gaesteTueren.length);
  assert.equal(NETZ.ausgaenge.filter(a => a.art === 'not').length, PARK.sicherheit.notausgaenge.length);
  assert.equal(NETZ.ausgaenge.length, 11, 'zehn Notausgänge und das Stahltor');
  assert.equal(NETZ.sammelplaetze.length, PARK.sicherheit.sammelplaetze.length);
  for (const a of NETZ.ausgaenge) assert.ok(NETZ.sammelplaetze[a.sammel], a.name);
  assert.equal(NETZ.tore.length, PARK.sicherheit.sektortore.length);
  NETZ.tore.forEach((tor, i) => { assert.equal(tor.welten.length, 2, `${tor.name} trennt zwei Sektoren`); assert.ok(K.some(k => k[5] === i), `${tor.name} liegt auf einer Kante`); });
  assert.deepEqual(M.lecks, [], 'kein Sektor hängt ohne Tor an einem anderen');
  assert.deepEqual(M.ohneTor, [], 'jede Kante zwischen zwei Welten gehört zu einem Tor');
  for (const w of NETZ.welten.slice(1)) assert.ok(NETZ.tore.filter(tor => tor.welten.includes(w)).length >= 2, `${w} hat mindestens zwei Zugänge`);
  assert.equal(NETZ.staende.length, PARK.staende.length);
  t.diagnostic(`${gaesteTueren.length} Türen im Gästenetz, ${PARK.tueren.length - gaesteTueren.length} Türen des Betriebshofs liegen außerhalb`);
  t.diagnostic(`Notgassen ${M.notgassen}: ` + NETZ.notgassen.map(g => `${g.nr}: ${g.laenge} m an ${A[g.an].n}${g.haus ? ' (auch ' + g.haus + ')' : ''}`).join('; '));
  t.diagnostic('Sektortore: ' + M.tore.map(tor => `${tor.name} ${tor.breite} m`).join('; '));
});

test('Abnahmepunkt 3 (Messung): Gassen und Plätze höchstens 2,5 % unter 24.600 m², kein Weg und kein Durchgang unter 3,5 m', t => {
  const f = M.flaeche, summe = A.filter(a => a.welt !== 'eingang' && a.art !== 'notgasse').reduce((s, a) => s + a.fl, 0);
  assert.ok(Math.abs(summe - f.ist) < 1, 'Summe der Abschnitte ist die gemessene Fläche');
  assert.ok(Math.abs(f.felder * M.feld * M.feld - f.ist) < 1, 'Fläche ist Felder mal 1,28 m mal 1,28 m');
  assert.equal(M.wege.length, PARK.wege.length);
  for (const w of M.wege) assert.ok(w.eng >= 3.5 && w.mittel >= w.eng - 0.01, `${w.name}: engste Stelle ${w.eng} m`);
  assert.deepEqual(M.stellen, [], 'kein Durchgang unter 3,5 m');
  assert.ok(f.ist >= f.soll * 0.975, `${f.ist} m² sind mehr als 2,5 % unter ${f.soll} m²`); // die 24.600 m² selbst gibt das verbindliche Raster nicht her: STAND.md, Abnahmepunkt 3, bleibt offen
  // Drei Zahlen, ein Pflaster. Diese hier zählt Türfelder mit und trennt an den Sektortoren (24.091 m²). Dieselben Felder in den Umrissen der vier Welten nachgezählt sind 24.353 m²: Was dazwischenliegt, gehört
  // hier zum Vorplatz vor dem Stahltor. karte.test.mjs zählt ohne Türfelder in den Umrissen der Karte statt denen des Auftrags (24.158 m²).
  const R = JSON.parse(readFileSync(new URL('../../tools/park/data/imaginelane-karte.json', import.meta.url), 'utf8')).aussen.raster, drin = (x, y, V) => { let c = false; for (let i = 0, j = V.length - 1; i < V.length; j = i++) if ((V[i][1] > y) !== (V[j][1] > y) && x < (V[j][0] - V[i][0]) * (y - V[i][1]) / (V[j][1] - V[i][1]) + V[i][0]) c = !c; return c; };
  let gezaehlt = 0; R.forEach((zeile, y) => [...zeile].forEach((c, x) => { if ('.=D'.includes(c) && PARK.bereiche.slice(0, 4).some(b => drin((x + .5) * M.feld, (y + .5) * M.feld, b.umriss))) gezaehlt++; }));
  const umriss = Object.values(f.nachUmriss).reduce((s, v) => s + v, 0); assert.ok(Math.abs(gezaehlt * M.feld ** 2 - umriss) < 1, `nachgezählt ${gezaehlt} Felder, im Netz ${umriss} m²`);
  assert.ok(umriss >= f.ist && umriss - f.ist <= f.vorplatz, 'der Rest liegt vor dem Stahltor');
  t.diagnostic(`Fläche Gassen und Plätze in den vier Welten: ${f.ist} m², Soll ${f.soll} m² (${(f.ist / f.soll * 100).toFixed(1)} %): ${Math.abs(f.ist - f.soll) <= f.soll * 0.005 ? 'erreicht' : 'nicht erreicht, es fehlen ' + (f.soll - f.ist).toFixed(0) + ' m²'}`);
  t.diagnostic(`je Welt hinter den Toren: ${JSON.stringify(f.welten)}; nach den Umrissen des Auftrags: ${JSON.stringify(f.nachUmriss)} = ${Object.values(f.nachUmriss).reduce((s, v) => s + v, 0).toFixed(0)} m²; Vorplatz ${f.vorplatz} m²`);
  t.diagnostic('Plätze, Pflaster im Umriss: ' + f.plaetze.map(p => `${p.name} ${p.ist} m² (Soll ${p.soll})`).join('; '));
  for (const w of M.wege) t.diagnostic(`${w.name}: Soll ${w.soll} m, lichte Breite im Mittel ${w.mittel} m, engste Stelle ${w.eng} m bei ${w.engBei.join('/')}`);
  const engster = M.wege.reduce((b, w) => w.eng < b.eng ? w : b);
  t.diagnostic(`engste Stelle aller Wege: ${engster.eng} m (${engster.name}); ${M.raster}`);
  t.diagnostic(`Durchgänge unter 3,5 m: ${M.stellen.length}${M.stellen.length ? ': ' + M.stellen.map(s => `${s.breite} m bei ${s.bei.join('/')} (${s.abschnitt})`).join('; ') : ' (keine Stelle schmaler als 3,5 m: erreicht)'}`);
  t.diagnostic(`dazu ${M.nischen} Nischen am Rand mit ${M.nischenFelder} Feldern (Sackfelder, kein Durchgang) und ${M.tuerFelder} Türfelder`);
});

test('Abnahmepunkt 20: Bei geschlossenen Sektortoren bleibt jeder Abschnitt mit einem Ausgang verbunden', t => {
  const p = torPruefung();
  assert.equal(p.abschnitte, A.length);
  assert.deepEqual(p.mitFluchttueren, [], 'durch die Fluchttüren erreicht jeder Abschnitt einen Ausgang');
  // Jeder Abschnitt einzeln, ohne ein Tor zu durchqueren: Suche vom Abschnitt zu einem Ausgang im eigenen Sektor
  const aus = new Set(NETZ.ausgaenge.map(a => a.ab)), ohne = [];
  A.forEach((a, start) => { const gesehen = new Set([start]), st = [start]; let gefunden = aus.has(start);
    while (st.length && !gefunden) for (const [n, k] of NACH[st.pop()]) { if (K[k][5] >= 0 || gesehen.has(n)) continue; if (aus.has(n)) { gefunden = true; break; } gesehen.add(n); st.push(n); }
    if (!gefunden) ohne.push(a.n); });
  assert.deepEqual(ohne, p.streng, 'beide Rechenwege nennen dieselben Abschnitte');
  assert.ok(A[VORP].welt === 'eingang');
  t.diagnostic(`${A.length} Abschnitte geprüft. Mit Fluchttüren ohne Ausgang: ${p.mitFluchttueren.length}. Ganz ohne ein Tor zu durchqueren ohne Ausgang: ${ohne.length}${ohne.length ? ' (' + ohne.join(', ') + ')' : ''}`);
  t.diagnostic('Ausgänge je Sektor: ' + Object.entries(p.ausgaengeJeWelt).map(([w, l]) => `${w}: ${l.join(', ')}`).join('; '));
});
