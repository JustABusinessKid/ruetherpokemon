// Park-Simulation, Modul betrieb: rechnet aus den beiden Rastern der Karte die Wege des Personals und schreibt js/park/sim/betrieb/wege.gen.js.
// Oben: vom Ausgang jedes Zugangs über begehbare Felder zur Tür der Station. Unten: von jedem Raum zum nächsten Knoten des Gangnetzes.
//   node tools/park/sim_betrieb.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { PARK } from '../../js/park/daten.gen.js';
import { STATIONEN, RAUM, innerhalb } from '../../js/park/sim/betrieb/stationen.js';
import { KNOTEN, ZUGAENGE, route, FUSS, ZUGANG_MIN, laenge } from '../../js/park/sim/betrieb/gaenge.js';

const hier = new URL('.', import.meta.url);
const K = JSON.parse(readFileSync(new URL('data/imaginelane-karte.json', hier), 'utf8'));
const N = K.aussen.breite, F = PARK.karte.feld, W2 = Math.SQRT2;
const feld = p => [Math.min(N - 1, Math.max(0, Math.floor(p[0] / F))), Math.min(N - 1, Math.max(0, Math.floor(p[1] / F)))];
const meter = c => [Math.round((c % N + 0.5) * F * 10) / 10, Math.round((Math.floor(c / N) + 0.5) * F * 10) / 10];

// Raster → Kosten je Feld (0 = fest). Oben kostet Rasen das Dreifache und Asphalt das Anderthalbfache: Personal bleibt auf dem Pflaster.
function netz(raster, kosten) {
  const k = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) k[y * N + x] = kosten[raster[y][x]] || 0;
  return k;
}
const OBEN = netz(K.aussen.raster, { '.': 1, '=': 1, D: 1, P: 1, _: 1.5, ',': 3 });
const UNTEN = netz(K.innen.servicegaenge.raster, { '.': 1, d: 1, L: 1 });

function naechstesFreie(k, [fx, fy]) {
  for (let r = 0; r < N; r++) {
    let best = -1, d = Infinity;
    for (let y = fy - r; y <= fy + r; y++) for (let x = fx - r; x <= fx + r; x++) {
      if (x < 0 || y < 0 || x >= N || y >= N || Math.max(Math.abs(x - fx), Math.abs(y - fy)) !== r || !k[y * N + x]) continue;
      const e = Math.hypot(x - fx, y - fy); if (e < d) { d = e; best = y * N + x; }
    }
    if (best >= 0) return best;
  }
  throw new Error('kein begehbares Feld');
}

// Kürzeste Wege über acht Nachbarn (schräg nur, wenn beide Kanten frei sind). Halde aus zwei Feldern.
function wege(k, start) {
  const dist = new Float64Array(N * N).fill(Infinity), vor = new Int32Array(N * N).fill(-1), hd = [], hi = [];
  const rein = (d, i) => { let n = hd.length; hd.push(d); hi.push(i); while (n > 0) { const p = (n - 1) >> 1; if (hd[p] <= d) break; hd[n] = hd[p]; hi[n] = hi[p]; n = p; } hd[n] = d; hi[n] = i; };
  const raus = () => { const d = hd[0], i = hi[0], ld = hd.pop(), li = hi.pop(), l = hd.length; if (l) { let n = 0; for (;;) { let c = 2 * n + 1; if (c >= l) break; if (c + 1 < l && hd[c + 1] < hd[c]) c++; if (hd[c] >= ld) break; hd[n] = hd[c]; hi[n] = hi[c]; n = c; } hd[n] = ld; hi[n] = li; } return [d, i]; };
  dist[start] = 0; rein(0, start);
  while (hd.length) {
    const [d, c] = raus(); if (d > dist[c]) continue;
    const x = c % N, y = (c - x) / N;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
      const n = ny * N + nx; if (!k[n] || (dx && dy && (!k[y * N + nx] || !k[ny * N + x]))) continue;
      const e = d + k[n] * (dx && dy ? W2 : 1);
      if (e < dist[n]) { dist[n] = e; vor[n] = c; rein(e, n); }
    }
  }
  return { dist, vor };
}

// Weg zurückverfolgen und auf die Knickpunkte kürzen: Ein Stück wird gerade gezogen, wenn die Luftlinie nur über Felder führt, die nicht teurer sind als der Weg.
function linie(k, w, ziel) {
  const zellen = []; for (let c = ziel; c >= 0; c = w.vor[c]) zellen.unshift(c);
  const sicht = (a, b, grenze) => {
    const ax = a % N, ay = (a - ax) / N, bx = b % N, by = (b - bx) / N, n = Math.ceil(Math.hypot(bx - ax, by - ay) * 4);
    for (let i = 1; i < n; i++) { const c = Math.round(ay + (by - ay) * i / n) * N + Math.round(ax + (bx - ax) * i / n); if (!k[c] || k[c] > grenze) return false; }
    return true;
  };
  const erg = [zellen[0]];
  for (let i = 0; i < zellen.length - 1;) {
    let j = i + 1, grenze = Math.max(k[zellen[i]], k[zellen[j]]);
    while (j + 1 < zellen.length) { const g = Math.max(grenze, k[zellen[j + 1]]); if (!sicht(zellen[i], zellen[j + 1], g)) break; grenze = g; j++; }
    erg.push(zellen[j]); i = j;
  }
  return erg.map(meter);
}

// --- Unten: Räume an das Gangnetz hängen --------------------------------------------------------------------------------
const knotenZelle = KNOTEN.map(p => naechstesFreie(UNTEN, feld(p)));
const RAEUME = {};
for (const r of PARK.gaenge.raeume) {
  const at = RAUM(r.name).at, start = naechstesFreie(UNTEN, feld(at)), w = wege(UNTEN, start);
  let knoten = -1; knotenZelle.forEach((c, i) => { if (w.dist[c] < Infinity && (knoten < 0 || w.dist[c] < w.dist[knotenZelle[knoten]])) knoten = i; });
  if (knoten < 0) throw new Error('Raum hängt nicht am Gangnetz: ' + r.name);
  const weg = linie(UNTEN, w, knotenZelle[knoten]);
  RAEUME[r.name] = { knoten, weg, m: Math.round(laenge(weg)) };
}
const umkleide = RAEUME[RAUM('Umkleiden').name];

// --- Oben: von jedem Zugang zu jeder Station ----------------------------------------------------------------------------
const ausgang = PARK.gaenge.tueren.map(t => naechstesFreie(OBEN, t.oben)), lauf = ausgang.map(c => wege(OBEN, c));
const WEGE = {}, PLATZ = {}, ohne = [];
// Stationen im Freien: bis zu 16 begehbare Felder um den Ort, gut zwei Felder auseinander, damit das Personal nicht in Mauern steht.
function felderUm(mitte) {
  const mx = mitte % N, my = (mitte - mx) / N, kandidaten = [], wahl = [];
  for (let y = my - 10; y <= my + 10; y++) for (let x = mx - 10; x <= mx + 10; x++) if (x >= 0 && y >= 0 && x < N && y < N && OBEN[y * N + x] && OBEN[y * N + x] < 3) kandidaten.push([Math.hypot(x - mx, y - my), x, y]);
  for (const [, x, y] of kandidaten.sort((a, b) => a[0] - b[0] || a[2] - b[2] || a[1] - b[1])) { if (wahl.length < 16 && wahl.every(q => Math.hypot(q[0] - x, q[1] - y) >= 2.2)) wahl.push([x, y]); }
  return wahl.length ? wahl.map(([x, y]) => meter(y * N + x)) : [meter(mitte)];
}
for (const s of STATIONEN) {
  if (s.raum) continue;
  const ziel = s.tuer ? s.tuer[1] * N + s.tuer[0] : naechstesFreie(OBEN, feld(s.at)), haus = s.ort && PARK.orte[s.ort].tuer && PARK.orte[s.ort].umriss;
  const wahl = PARK.gaenge.tueren.map((t, i) => {
    const unten = route(umkleide.knoten, ZUGAENGE[i].knoten), imHaus = !!haus && innerhalb(ZUGAENGE[i].at, haus);   // der Zugang kommt im Haus der Station herauf
    const m = imHaus ? 0 : lauf[i].dist[ziel] * F;
    return { i, imHaus, min: unten.min + ZUGANG_MIN + m / FUSS };
  }).filter(w => w.min < Infinity).sort((a, b) => a.min - b.min).slice(0, 2);
  if (!wahl.length) { ohne.push(s.id); continue; }
  if (!s.tuer) PLATZ[s.id] = felderUm(ziel);
  WEGE[s.id] = wahl.map(w => { const oben = w.imHaus ? [] : linie(OBEN, lauf[w.i], ziel); return { zugang: w.i, oben, m: Math.round(laenge(oben.length ? oben : [[0, 0]])) }; });
}
if (ohne.length) throw new Error('Stationen ohne Weg: ' + ohne.join(', '));

// --- Rundgang des Betriebsleiters um 8:30 Uhr: Rundweg im Uhrzeigersinn (Auftrag Kapitel 2) -------------------------------------
const halt = ['tor', 'kesselplatz', 'tor-hafen', 'hansaplatz', 'tor-dschungel', 'tempelplatz', 'tor-eis', 'dorfplatz', 'tor-kohle', 'kesselplatz'].map(k => { const r = PARK.orte[k].rect; return naechstesFreie(OBEN, [(r[0] + r[2]) >> 1, (r[1] + r[3]) >> 1]); });
let rundgang = [];
for (let i = 1; i < halt.length; i++) { const w = wege(OBEN, halt[i - 1]); if (w.dist[halt[i]] === Infinity) throw new Error('Rundgang reißt ab bei Halt ' + i); rundgang = rundgang.concat(linie(OBEN, w, halt[i]).slice(i > 1 ? 1 : 0)); }

const ziel = new URL('../../js/park/sim/betrieb/wege.gen.js', hier), j = v => JSON.stringify(v);
writeFileSync(ziel, '// Erzeugt von tools/park/sim_betrieb.mjs aus tools/park/data/imaginelane-karte.json. Nicht von Hand ändern.\n'
  + '// Meter wie in PARK. ZUGANG_OBEN: Ausgang jedes Zugangs oben (Reihenfolge wie PARK.gaenge.tueren). RAEUME: Raum unten → Knoten im Gangnetz und Stichweg.\n'
  + '// WEGE: Station → die zwei schnellsten Zugänge mit dem Fußweg oben bis zur Tür (leer = der Zugang liegt im Haus). PLATZ: begehbare Felder der Stationen im Freien.\n'
  + '// RUNDGANG: Weg des Betriebsleiters.\n'
  + `export const ZUGANG_OBEN = ${j(ausgang.map(meter))};\nexport const RAEUME = ${j(RAEUME)};\nexport const WEGE = ${j(WEGE)};\nexport const PLATZ = ${j(PLATZ)};\nexport const RUNDGANG = ${j({ weg: rundgang, m: Math.round(laenge(rundgang)) })};\n`);
const alle = Object.values(WEGE);
console.log(`${ziel.pathname}: ${Object.keys(RAEUME).length} Räume, ${alle.length} Stationen oben, längster Fußweg ${Math.max(...alle.map(w => w[0].m))} m, Rundgang ${Math.round(laenge(rundgang))} m`);
