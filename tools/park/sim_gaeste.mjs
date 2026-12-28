// Park-Welt, Modul gaeste: baut das Wegenetz der Gäste aus dem Raster der Karte und misst Abnahmepunkt 3.
//   node tools/park/sim_gaeste.mjs            schreibt js/park/sim/gaeste/netz.gen.js und nennt die Messwerte
// Quelle: tools/park/data/imaginelane-karte.json (Raster 560 x 560 Felder zu 1,28 m) und js/park/daten.gen.js (PARK).
// Notgassen: Mittellinien aus tools/park/data/notgassen.json (Karte park); solange die Datei fehlt, aus dem Auszug tools/park/sim_gaeste_notgassen.json.
// Wo die Karte keine innere Gasse hat oder die Gasse nicht am Gästeweg endet, wird der Rest gerechnet (Annahme G1).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const ZIEL = path.join(HIER, '..', '..', 'js', 'park', 'sim', 'gaeste', 'netz.gen.js');
const WELTEN = ['eingang', 'maschinen', 'hafen', 'dschungel', 'polar'];
const PLAETZE = [   // Platz des Auftrags -> Umriss; der Verteilerplatz hat keinen Ort in der Karte (Annahme G2: Rechteck in Feldern)
  ['Kesselplatz', 'kesselplatz', 'maschinen'], ['Fabrikhof', 'mini-fabrik', 'maschinen'], ['Tempelplatz', 'tempelplatz', 'dschungel'],
  ['Dorfplatz', 'dorfplatz', 'polar'], ['Hansaplatz', 'hansaplatz', 'hafen'], ['Verteilerplatz', [239, 352, 291, 384], 'maschinen'],
];
const STUECK_MAX = 40;        // längstes Teilstück eines Wegs in Metern
const GASSE_BREITE = 3;       // Notgasse laut Auftrag Kapitel 11
const MIN_BREITE = 3.5;       // Abnahmepunkt 3
const MIN_FLAECHE = 150;      // kleinere Teilstücke gehen im Nachbarn auf (eine Kohorte soll keinen Abschnitt allein füllen)
const RM = 5;                 // Messfenster der Wegbreite in Feldern (misst bis 12,8 m)

const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
const inPoly = (px, py, poly) => { let c = false; for (let i = 0, k = poly.length - 1; i < poly.length; k = i++) { const [xi, yi] = poly[i], [xk, yk] = poly[k]; if ((yi > py) !== (yk > py) && px < (xk - xi) * (py - yi) / (yk - yi) + xi) c = !c; } return c; };

export async function baue(notgassenDatei) {
  const K = JSON.parse(fs.readFileSync(path.join(HIER, 'data', 'imaginelane-karte.json'), 'utf8'));
  const { PARK } = await import(pathToFileURL(path.join(HIER, '..', '..', 'js', 'park', 'daten.gen.js')).href);
  const R = K.aussen.raster, W = K.aussen.breite, H = K.aussen.hoehe, F = PARK.karte.feld, N = W * H;
  const NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const N8 = [...NB, [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const drin = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  // Innerhalb des Zauns ist nur Pflaster begehbar (. = D P); Rasen und Asphalt (, _) liegen draußen.
  const pflaster = (x, y) => drin(x, y) && '.=DP'.includes(R[y][x]);
  const feld = p => [Math.floor(p[0] / F), Math.floor(p[1] / F)];

  // 1. Zusammenhängendes Gästepflaster ab dem Stahltor
  const tore = PARK.sicherheit.sektortore, t0 = feld(tore[0].at);
  const haupt = new Uint8Array(N);
  { const st = [t0]; haupt[t0[1] * W + t0[0]] = 1; while (st.length) { const [a, b] = st.pop(); for (const [dx, dy] of NB) { const c = a + dx, d = b + dy; if (pflaster(c, d) && !haupt[d * W + c]) { haupt[d * W + c] = 1; st.push([c, d]); } } } }
  const hp = (x, y) => drin(x, y) && haupt[y * W + x] === 1;
  const naechstesFeld = (fx, fy, ok = hp) => { let b = null, bd = 1e9; for (let r = 0; r < 80 && (!b || r <= Math.sqrt(bd) + 1); r++) for (let y = fy - r; y <= fy + r; y++) for (let x = fx - r; x <= fx + r; x++) { if (Math.max(Math.abs(x - fx), Math.abs(y - fy)) !== r || !ok(x, y)) continue; const d = (x - fx) ** 2 + (y - fy) ** 2; if (d < bd) { bd = d; b = [x, y]; } } return b; };

  // 2. Sektortore: Schnitt quer über den Weg an der Stelle des Tors
  const wege = PARK.wege;
  const fuss = p => { let b = null; wege.forEach((w, wi) => { for (let i = 0; i + 1 < w.linie.length; i++) { const [ax, ay] = w.linie[i], [bx, by] = w.linie[i + 1], l2 = (bx - ax) ** 2 + (by - ay) ** 2; const t = Math.max(0, Math.min(1, ((p[0] - ax) * (bx - ax) + (p[1] - ay) * (by - ay)) / l2)); const q = [ax + t * (bx - ax), ay + t * (by - ay)], d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (!b || d < b.d) b = { d, wi, i, t, q, r: [(bx - ax) / Math.sqrt(l2), (by - ay) / Math.sqrt(l2)] }; } }); return b; };
  const torz = new Int8Array(N).fill(-1);
  const torInfo = tore.map((t, ti) => {
    const f = fuss(t.at), m = naechstesFeld(...feld(f.q)); let felder = 0;
    for (const s of [1, -1]) for (let k = 0; k < 60; k++) { const x = Math.floor(m[0] + .5 + s * k * .25 * -f.r[1]), y = Math.floor(m[1] + .5 + s * k * .25 * f.r[0]); if (!hp(x, y)) break; if (torz[y * W + x] < 0) { torz[y * W + x] = ti; felder++; } }
    return { name: t.name, fuss: f, m, felder };
  });

  // 3. Sektoren: Flutung ab den Plätzen, Tore sperren. Trifft eine Flutung einen fremden Sektor, trennt ein Tor nicht (Leck).
  const sek = new Int8Array(N).fill(-1), lecks = [];
  const mitteVon = key => { const u = PARK.orte[key].umriss; return naechstesFeld(...feld([u.reduce((s, p) => s + p[0], 0) / u.length, u.reduce((s, p) => s + p[1], 0) / u.length])); };
  const saat = [naechstesFeld(torInfo[0].m[0], torInfo[0].m[1] + 5, (x, y) => hp(x, y) && torz[y * W + x] < 0 && y > torInfo[0].m[1] + 2), mitteVon('kesselplatz'), mitteVon('hansaplatz'), mitteVon('tempelplatz'), mitteVon('dorfplatz')];
  saat.forEach(([sx, sy], s) => { if (sek[sy * W + sx] >= 0) { lecks.push(`${WELTEN[s]} hängt ohne Tor an ${WELTEN[sek[sy * W + sx]]}`); return; } const st = [[sx, sy]]; sek[sy * W + sx] = s; while (st.length) { const [a, b] = st.pop(); for (const [dx, dy] of NB) { const c = a + dx, d = b + dy, i = d * W + c; if (hp(c, d) && sek[i] < 0 && torz[i] < 0) { sek[i] = s; st.push([c, d]); } } } });
  torInfo.forEach((t, ti) => { const s = new Set(); for (let i = 0; i < N; i++) if (torz[i] === ti) for (const [dx, dy] of NB) { const j = i + dy * W + dx; if (haupt[j] && torz[j] < 0 && sek[j] >= 0) s.add(sek[j]); } t.welten = [...s].sort(); for (let i = 0; i < N; i++) if (torz[i] === ti) sek[i] = t.welten[0] ?? 1; });
  let ohneSektor = 0; for (let i = 0; i < N; i++) if (haupt[i] && sek[i] < 0) ohneSektor++;

  // 4. Lichte Breite je Feld: Durchmesser der größten Kreisscheibe im Pflaster, die das Feld überdeckt (Messraster halbe Felder)
  const frei = (x, y) => drin(x, y) && '.=DP'.includes(R[y][x]);
  const HW = 2 * W + 1, rad = new Float32Array(HW * (2 * H + 1)).fill(-1);
  const radius = (hx, hy) => { const i = hy * HW + hx; if (rad[i] >= 0) return rad[i]; const qx = hx / 2, qy = hy / 2; let r = RM; for (let cy = Math.floor(qy) - RM; cy <= Math.floor(qy) + RM; cy++) for (let cx = Math.floor(qx) - RM; cx <= Math.floor(qx) + RM; cx++) { if (frei(cx, cy)) continue; const dx = Math.max(cx - qx, 0, qx - cx - 1), dy = Math.max(cy - qy, 0, qy - cy - 1), d = Math.hypot(dx, dy); if (d < r) r = d; } return (rad[i] = r); };
  const breite = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!haupt[y * W + x]) continue; const cx = 2 * x + 1, cy = 2 * y + 1; let b = 0; for (let hy = cy - 2 * RM; hy <= cy + 2 * RM; hy++) for (let hx = cx - 2 * RM; hx <= cx + 2 * RM; hx++) { if (hx < 0 || hy < 0 || hx >= HW || hy > 2 * H) continue; const d = Math.hypot(hx - cx, hy - cy) / 2; if (d > RM) continue; const r = radius(hx, hy); if (r > b / 2 && d <= r + 1e-6) b = 2 * r; } breite[y * W + x] = b * F; }

  // 5. Abschnitte: Plätze, Teilstücke der 27 Wege, Vorplatz; jedes Feld geht an den Abschnitt mit dem kürzesten Fußweg
  const ab = new Int16Array(N).fill(-1), A = [], warteschlange = [], platzFl = [];
  PLAETZE.forEach(([name, wo, welt], pi) => {
    const id = A.length, in_ = Array.isArray(wo) ? (x, y) => x >= wo[0] && x <= wo[2] && y >= wo[1] && y <= wo[3] : (x, y) => inPoly((x + .5) * F, (y + .5) * F, PARK.orte[wo].umriss);
    const rect = Array.isArray(wo) ? wo : PARK.orte[wo].rect; let n = 0;
    for (let y = rect[1] - 1; y <= rect[3] + 1; y++) for (let x = rect[0] - 1; x <= rect[2] + 1; x++) { const i = y * W + x; if (hp(x, y) && ab[i] < 0 && sek[i] === WELTEN.indexOf(welt) && in_(x, y)) { ab[i] = id; warteschlange.push(i); n++; } }
    A.push({ n: name, art: 'platz', w: -1, p: pi, welt }); platzFl.push(r1(n * F * F));
  });
  const stuecke = [];
  wege.forEach((w, wi) => { let nr = 0; for (let i = 0; i + 1 < w.linie.length; i++) {
    const a = w.linie[i], b = w.linie[i + 1], schnitte = [0, 1];
    torInfo.forEach(t => { if (t.fuss.wi === wi && t.fuss.i === i && t.fuss.t > .02 && t.fuss.t < .98) schnitte.push(t.fuss.t); }); schnitte.sort((p, q) => p - q);
    for (let s = 0; s + 1 < schnitte.length; s++) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) * (schnitte[s + 1] - schnitte[s]), teile = Math.ceil(l / STUECK_MAX);
      for (let k = 0; k < teile; k++) { const u = schnitte[s] + (schnitte[s + 1] - schnitte[s]) * k / teile, v = schnitte[s] + (schnitte[s + 1] - schnitte[s]) * (k + 1) / teile; stuecke.push({ wi, nr: ++nr, von: [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])], bis: [a[0] + v * (b[0] - a[0]), a[1] + v * (b[1] - a[1])] }); } }
  } });
  const wegMess = wege.map(w => ({ name: w.name, soll: w.breite, eng: 99, engBei: null, proben: 0, summe: 0, luecken: 0, laenge: 0 }));
  for (const s of stuecke) {
    const l = Math.hypot(s.bis[0] - s.von[0], s.bis[1] - s.von[1]), schritte = Math.max(1, Math.round(l / (F * .4))), felder = []; let welt = -1, eng = 99, auf = 0;
    for (let k = 0; k <= schritte; k++) { const px = (s.von[0] + (s.bis[0] - s.von[0]) * k / schritte) / F, py = (s.von[1] + (s.bis[1] - s.von[1]) * k / schritte) / F; let c = [Math.floor(px), Math.floor(py)];
      if (!hp(c[0], c[1])) { c = naechstesFeld(c[0], c[1]); if (!c || Math.hypot(c[0] + .5 - px, c[1] + .5 - py) > 2.5) { wegMess[s.wi].luecken++; continue; } }
      const i = c[1] * W + c[0]; auf++; if (R[c[1]][c[0]] === 'D') continue;      // Türfeld am Ende eines Zugangs: Tür, keine Wegstelle
      wegMess[s.wi].proben++; wegMess[s.wi].summe += breite[i];
      if (breite[i] < wegMess[s.wi].eng) { wegMess[s.wi].eng = breite[i]; wegMess[s.wi].engBei = [r1((c[0] + .5) * F), r1((c[1] + .5) * F)]; }
      if (sek[i] === 0) continue;                       // vor dem Tor: Vorplatz
      if (breite[i] < eng) eng = breite[i];
      if (ab[i] >= 0) continue;                         // Platz oder schon vergeben
      if (welt < 0) welt = sek[i]; if (sek[i] !== welt) continue;
      felder.push(i);
    }
    wegMess[s.wi].laenge += l;
    if (!felder.length) continue;
    const id = A.length; for (const i of felder) { ab[i] = id; warteschlange.push(i); }
    A.push({ n: `${wege[s.wi].name} ${s.nr}`, art: 'gasse', w: s.wi, p: -1, welt: WELTEN[welt], l: r1(l * auf / (schritte + 1)), eng: r1(eng) });
  }
  for (let k = 0; k < warteschlange.length; k++) { const i = warteschlange[k], x = i % W, y = (i - x) / W; for (const [dx, dy] of NB) { const c = x + dx, d = y + dy, j = d * W + c; if (hp(c, d) && ab[j] < 0 && sek[j] === sek[i] && sek[j] !== 0) { ab[j] = ab[i]; warteschlange.push(j); } } }
  const VOR = A.length; A.push({ n: 'Vorplatz · Wartezone', art: 'vorplatz', w: -1, p: -1, welt: 'eingang' });
  let verwaist = 0; for (let i = 0; i < N; i++) if (haupt[i] && ab[i] < 0) { if (sek[i] === 0) ab[i] = VOR; else verwaist++; }
  const urWeg = new Int8Array(N).fill(-1); for (let i = 0; i < N; i++) if (ab[i] >= 0) urWeg[i] = A[ab[i]].w;      // welchem Weg ein Feld vor dem Zusammenlegen gehörte
  // Kleine Teilstücke aufgehen lassen: zuerst im Nachbarn desselben Wegs, sonst in dem mit der längsten gemeinsamen Grenze (gleiche Welt)
  for (;;) { const fl = A.map(() => 0); for (let i = 0; i < N; i++) if (ab[i] >= 0) fl[ab[i]]++;
    let klein = -1; A.forEach((a, id) => { if (a.art === 'gasse' && !a.weg && fl[id] * F * F < MIN_FLAECHE && (klein < 0 || fl[id] < fl[klein])) klein = id; }); if (klein < 0) break;
    const nachbar = new Map(); for (let i = 0; i < N; i++) if (ab[i] === klein) for (const [dx, dy] of NB) { const j = i + dy * W + dx; if (ab[j] >= 0 && ab[j] !== klein && sek[j] === sek[i] && ab[j] !== VOR) nachbar.set(ab[j], (nachbar.get(ab[j]) || 0) + 1); }
    const gleich = id => A[id].w === A[klein].w ? 1 : 0, ziel = [...nachbar].sort((p, q) => gleich(q[0]) - gleich(p[0]) || q[1] - p[1] || p[0] - q[0])[0]; if (!ziel) { A[klein].weg = 1; continue; }
    const z = A[ziel[0]]; if (z.w === A[klein].w) z.l = r1(z.l + A[klein].l); z.eng = Math.min(z.eng ?? 99, A[klein].eng); z.teile = (z.teile || 1) + 1; A[klein].weg = 2;
    for (let i = 0; i < N; i++) if (ab[i] === klein) ab[i] = ziel[0]; }
  { const neu = A.map(() => -1); let n = 0; A.forEach((a, id) => { if (a.weg !== 2) neu[id] = n++; }); for (let i = 0; i < N; i++) if (ab[i] >= 0) ab[i] = neu[ab[i]]; for (let id = A.length - 1; id >= 0; id--) if (A[id].weg === 2) A.splice(id, 1); }
  const VORP = A.findIndex(a => a.art === 'vorplatz');
  const zellen = A.map(() => []); for (let i = 0; i < N; i++) if (ab[i] >= 0) zellen[ab[i]].push(i);
  A.forEach((a, id) => { const z = zellen[id]; a.fl = r1(z.length * F * F); a.m = [r1(z.reduce((s, i) => s + i % W, 0) / z.length + .5), r1(z.reduce((s, i) => s + Math.floor(i / W), 0) / z.length + .5)];
    const jeder = Math.max(1, Math.ceil(z.length / 12)); a.pu = z.filter((_, k) => k % jeder === Math.floor(jeder / 2)).map(i => [i % W, Math.floor(i / W)]);
    if (a.art !== 'gasse') { a.l = r1(Math.sqrt(a.fl)); a.eng = r1(Math.max(...z.map(i => breite[i]))); }
    const wg = new Map(); for (const i of z) if (urWeg[i] >= 0) wg.set(urWeg[i], (wg.get(urWeg[i]) || 0) + 1); a.wg = [...wg].sort((p, q) => p[0] - q[0]).map(([w, n]) => [w, r1(n * F * F)]);
    a.b = r1(Math.max(a.eng, Math.min(a.fl / a.l, Math.sqrt(a.fl)))); delete a.weg; delete a.teile; });

  // 6. Kanten: Nachbarn mit der Breite der gemeinsamen Grenze; wechselt die Welt, gehört die Kante zu einem Sektortor
  const grenze = new Map();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (ab[i] < 0) continue; for (const [dx, dy] of [[1, 0], [0, 1]]) { const j = i + dy * W + dx; if (!drin(x + dx, y + dy) || ab[j] < 0 || ab[j] === ab[i]) continue; const a = Math.min(ab[i], ab[j]), b = Math.max(ab[i], ab[j]), k = a * 4096 + b; if (!grenze.has(k)) grenze.set(k, [new Set(), new Set()]); grenze.get(k)[ab[i] === a ? 0 : 1].add(i); grenze.get(k)[ab[i] === a ? 1 : 0].add(j); } }
  const kanten = [], ohneTor = [], grenzFeld = [];      // grenzFeld: Pflasterfeld in der Mitte jeder Grenze
  for (const [k, [sa, sb]] of [...grenze].sort((p, q) => p[0] - q[0])) { const a = Math.floor(k / 4096), b = k % 4096, alle = [...sa, ...sb], mx = alle.reduce((s, i) => s + i % W, 0) / alle.length + .5, my = alle.reduce((s, i) => s + Math.floor(i / W), 0) / alle.length + .5; let tor = -1;
    if (A[a].welt !== A[b].welt) { let bd = 1e9; torInfo.forEach((t, ti) => { const d = Math.hypot(t.m[0] - mx, t.m[1] - my) * F; if (d < bd) { bd = d; tor = ti; } }); if (bd > 20) ohneTor.push(`${A[a].n} – ${A[b].n} (${r1(bd)} m vom nächsten Tor)`); }
    kanten.push([a, b, tor >= 0 ? r1(torInfo[tor].felder * F) : r1(Math.min(A[a].eng, A[b].eng)), r1(mx), r1(my), tor]);
    grenzFeld.push(alle.reduce((x, i) => Math.hypot(i % W + .5 - mx, Math.floor(i / W) + .5 - my) < Math.hypot(x % W + .5 - mx, Math.floor(x / W) + .5 - my) ? i : x)); }

  // 7. Türen der Orte, Orte ohne Tür, mobile Stände
  const tueren = {}, nah = {};
  for (const t of PARK.tueren) if (ab[t.feld[1] * W + t.feld[0]] >= 0) tueren[t.ort] = ab[t.feld[1] * W + t.feld[0]];
  const imPark = (x, y) => hp(x, y) && sek[y * W + x] > 0;
  for (const [key, o] of Object.entries(PARK.orte)) if (!(key in tueren) && !['zone', 'parken', 'betrieb'].includes(o.art) && o.bereich !== 'Vorplatz') { const c = naechstesFeld(Math.round((o.rect[0] + o.rect[2]) / 2), Math.round((o.rect[1] + o.rect[3]) / 2), imPark); if (c) nah[key] = ab[c[1] * W + c[0]]; }
  const staende = PARK.staende.map(p => { const c = naechstesFeld(...feld(p), imPark); return ab[c[1] * W + c[0]]; });
  const wegMitte = wege.map(w => { const l = w.linie, i = Math.floor((l.length - 1) / 2), c = naechstesFeld(...feld([(l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2]), imPark); return ab[c[1] * W + c[0]]; });

  // 8. Notgassen: je Notausgang der günstigste Anschluss ans Gästepflaster zwischen den Kulissen (Annahme G1)
  const bauArt = new Map();   // benannte Bauten: Hotels lassen einen Durchgang zu, alle anderen nicht
  for (const o of Object.values(PARK.orte)) { if (['zone', 'platz', 'parken', 'wasser'].includes(o.art)) continue; for (let y = o.rect[1]; y <= o.rect[3]; y++) for (let x = o.rect[0]; x <= o.rect[2]; x++) if (R[y][x] === '#' && inPoly((x + .5) * F, (y + .5) * F, o.umriss)) bauArt.set(y * W + x, o.art); }
  const kosten = (x, y) => { const i = y * W + x, ch = R[y][x]; if (haupt[i]) return sek[i] > 0 ? 1 : 1e6; if (ch === 'T') return 1; if (ch === '#') { const b = bauArt.get(i); return !b || b === 'hotel' ? 2 : 1e6; } return ch === 'W' ? 4 : 1; };
  const datei = notgassenDatei || [path.join(HIER, 'data', 'notgassen.json'), path.join(HIER, 'sim_gaeste_notgassen.json')].find(f => fs.existsSync(f));
  const karte = JSON.parse(fs.readFileSync(datei, 'utf8')).gassen.sort((a, b) => a.nr - b.nr).map(g => g.mitte.flatMap((c, i, l) => { if (!i) return [c]; const v = l[i - 1], n = Math.max(Math.abs(c[0] - v[0]), Math.abs(c[1] - v[1])); return Array.from({ length: n }, (_, k) => [v[0] + (c[0] - v[0]) * (k + 1) / n, v[1] + (c[1] - v[1]) * (k + 1) / n]); }));   // Eckpunkte zu Feldern auffüllen
  const suche = ([sx, sy]) => {      // günstigster Weg von einem Feld zum nächsten Gästepflaster (Dijkstra über das Raster)
    const dist = new Float64Array(N).fill(Infinity), vor = new Int32Array(N).fill(-1), halde = [[0, sy * W + sx]]; dist[sy * W + sx] = 0; let ziel = -1;
    while (halde.length) { let bi = 0; for (let i = 1; i < halde.length; i++) if (halde[i][0] < halde[bi][0]) bi = i; const [d, i] = halde[bi]; halde[bi] = halde[halde.length - 1]; halde.pop(); if (d > dist[i]) continue; const x = i % W, y = (i - x) / W; if (imPark(x, y)) { ziel = i; break; }
      for (const [dx, dy] of NB) { const c = x + dx, e = y + dy; if (!drin(c, e)) continue; const j = e * W + c, nd = d + kosten(c, e); if (nd < dist[j]) { dist[j] = nd; vor[j] = i; halde.push([nd, j]); } } }
    const pfad = []; for (let c = ziel; c >= 0; c = vor[c]) pfad.push([c % W, Math.floor(c / W)]); return pfad.reverse(); };
  const erstesPflaster = [];
  const notgassen = PARK.sicherheit.notausgaenge.map((p, n) => {
    let pfad = karte[n]; const ende = pfad[pfad.length - 1], quelle = !ende ? 'gerechnet' : imPark(...ende) ? 'karte' : 'karte und gerechnet';
    if (quelle !== 'karte') pfad = [...pfad.slice(0, -1), ...suche(ende || feld(p))];
    const erstes = pfad.findIndex(c => imPark(...c)); pfad = pfad.slice(0, erstes + 1);      // die Gasse endet am ersten Feld des Gästepflasters
    erstesPflaster.push(pfad[pfad.length - 1]);
    const an = pfad[pfad.length - 1], gang = pfad.slice(0, -1), laenge = r1(gang.length * F), zeichen = gang.map(([x, y]) => R[y][x]).join('');
    let haus = null; for (const [key, o] of Object.entries(PARK.orte)) if ((o.art === 'hotel' || key === 'polarhalle') && gang.some(([x, y]) => x >= o.rect[0] - 8 && x <= o.rect[2] + 8 && y >= o.rect[1] - 8 && y <= o.rect[3] + 8 && (o.art !== 'hotel' || [...bauArt].some(([i, a]) => a === 'hotel' && Math.hypot(i % W - x, Math.floor(i / W) - y) <= 3 && inPoly((i % W + .5) * F, (Math.floor(i / W) + .5) * F, o.umriss))))) haus = key;
    const id = A.length, mitte = gang[Math.floor(gang.length / 2)], jeder = Math.max(1, Math.ceil(gang.length / 12));
    A.push({ n: `Notgasse ${n + 1}`, art: 'notgasse', w: -1, p: -1, wg: [], welt: WELTEN[sek[an[1] * W + an[0]]], fl: r1(laenge * GASSE_BREITE), l: laenge, b: GASSE_BREITE, eng: GASSE_BREITE, m: [mitte[0] + .5, mitte[1] + .5], pu: gang.filter((_, k) => k % jeder === 0) });
    kanten.push([ab[an[1] * W + an[0]], id, GASSE_BREITE, an[0] + .5, an[1] + .5, -1]);
    return { nr: n + 1, quelle, ab: id, an: ab[an[1] * W + an[0]], haus, laenge, durch: { pflanzung: (zeichen.match(/T/g) || []).length, kulisse: (zeichen.match(/#/g) || []).length, wasser: (zeichen.match(/W/g) || []).length, sonst: (zeichen.match(/[^T#W]/g) || []).length }, felder: gang };
  });
  // 9. Laufwege für die Ansicht: je Abschnitt von Grenze zu Grenze und von Grenze zur Mitte als Streckenzug, der auf dem Pflaster bleibt
  const pfade = [], mitteFeld = A.map((a, id) => a.art === 'notgasse' ? -1 : zellen[id].reduce((b, i) => Math.hypot(i % W + .5 - a.m[0], Math.floor(i / W) + .5 - a.m[1]) < Math.hypot(b % W + .5 - a.m[0], Math.floor(b / W) + .5 - a.m[1]) ? i : b));
  const sicht = (i, j) => { const x0 = i % W + .5, y0 = Math.floor(i / W) + .5, dx = j % W + .5 - x0, dy = Math.floor(j / W) + .5 - y0, l = Math.hypot(dx, dy), n = Math.ceil(l * 10); for (const q of [-.2, 0, .2]) for (let k = 0; k <= n; k++) if (!hp(Math.floor(x0 + dx * k / n - dy / l * q), Math.floor(y0 + dy * k / n + dx / l * q))) return false; return true; };
  const laufweg = (id, von, nach) => {      // kürzester Weg im Abschnitt (acht Nachbarn, keine Ecken schneiden), dann auf Sichtlinien gekürzt
    const ok = j => ab[j] === id || j === von || j === nach, dist = new Map([[von, 0]]), vor = new Map(), offen = new Set([von]), fertig = new Set();
    while (offen.size) { let i = -1; for (const j of offen) if (i < 0 || dist.get(j) < dist.get(i)) i = j; offen.delete(i); fertig.add(i); if (i === nach) break;
      for (const [dx, dy] of N8) { const j = i + dy * W + dx; if (!ok(j) || fertig.has(j) || dx && dy && !(ok(i + dx) && ok(i + dy * W))) continue; const d = dist.get(i) + Math.hypot(dx, dy); if (!(dist.get(j) <= d)) { dist.set(j, d); vor.set(j, i); offen.add(j); } } }
    if (!fertig.has(nach)) return null; const weg = []; for (let i = nach; i !== undefined; i = vor.get(i)) weg.push(i); weg.reverse();
    const kurz = [weg[0]]; for (let i = 0; i < weg.length - 1;) { let j = weg.length - 1; while (j > i + 1 && !sicht(weg[i], weg[j])) j--; kurz.push(weg[j]); i = j; } return kurz.flatMap(i => [i % W, Math.floor(i / W)]); };
  let ohnePfad = 0;
  A.forEach((a, id) => { if (a.art === 'notgasse') { const g = notgassen.find(g => g.ab === id), k = kanten.findIndex(k => k[1] === id), l = [...g.felder, erstesPflaster[g.nr - 1]].reverse(), kurz = [l[0]];
      for (let i = 0; i < l.length - 1;) { let j = l.length - 1; const gerade = j => { const [ax, ay] = l[i], [bx, by] = l[j], n = Math.hypot(bx - ax, by - ay); return l.slice(i, j).every(([x, y]) => Math.abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / n <= .8); }; while (j > i + 1 && !gerade(j)) j--; kurz.push(l[j]); i = j; } pfade.push([id, k, -1, ...kurz.flat().map(r1)]); return; }
    const eigene = kanten.map((k, i) => i).filter(i => kanten[i][0] === id || kanten[i][1] === id).filter(i => i < grenzFeld.length);
    eigene.forEach((k, n) => { for (const ziel of [-1, ...eigene.slice(n + 1)]) { const p = laufweg(id, grenzFeld[k], ziel < 0 ? mitteFeld[id] : grenzFeld[ziel]); if (p) pfade.push([id, k, ziel, ...p]); else ohnePfad++; } }); });
  const sammel = PARK.sicherheit.sammelplaetze.map(s => ({ name: s.name, at: [r1(s.at[0] / F), r1(s.at[1] / F)] }));
  const naechsterSammel = c => sammel.reduce((b, s, i) => Math.hypot(s.at[0] - c[0], s.at[1] - c[1]) < Math.hypot(sammel[b].at[0] - c[0], sammel[b].at[1] - c[1]) ? i : b, 0);
  const torKante = kanten.find(k => k[5] === 0);
  const ausgaenge = [{ name: 'Stahltor', art: 'tor', ab: VORP, at: torInfo[0].m, sammel: naechsterSammel(torInfo[0].m), breite: torKante ? torKante[2] : 0 },
    ...notgassen.map(g => ({ name: `Notausgang ${g.nr}`, art: 'not', ab: g.ab, at: g.felder[0], sammel: naechsterSammel(g.felder[0]), breite: GASSE_BREITE }))];

  // 10. Messung Abnahmepunkt 3: Fläche der Gassen und Plätze in den vier Welten, engste Stelle je Weg, alle Stellen unter 3,5 m
  const flWelt = {}; for (const w of WELTEN.slice(1)) flWelt[w] = r1(A.filter(a => a.welt === w && a.art !== 'notgasse').reduce((s, a) => s + a.fl, 0));
  const nachUmriss = {}; PARK.bereiche.slice(0, 4).forEach((b, bi) => { let n = 0; for (let i = 0; i < N; i++) if (haupt[i] && inPoly((i % W + .5) * F, (Math.floor(i / W) + .5) * F, b.umriss)) n++; nachUmriss[WELTEN[bi + 1]] = r1(n * F * F); });
  const schmal = i => haupt[i] && sek[i] > 0 && breite[i] < MIN_BREITE && R[Math.floor(i / W)][i % W] !== 'D', gruppe = new Int32Array(N).fill(-1), stellen = []; let nischen = 0, nischenFelder = 0;
  for (let s = 0; s < N; s++) { if (!schmal(s) || gruppe[s] >= 0) continue; const cl = [s], st = [s]; gruppe[s] = s; while (st.length) { const i = st.pop(); for (const [dx, dy] of N8) { const j = i + dy * W + dx; if (schmal(j) && gruppe[j] < 0) { gruppe[j] = s; st.push(j); cl.push(j); } } }
    const kontakt = new Set(); for (const i of cl) for (const [dx, dy] of NB) { const j = i + dy * W + dx; if (haupt[j] && !schmal(j) && R[Math.floor(j / W)][j % W] !== 'D') kontakt.add(j); }
    let fronten = 0; const gesehen = new Set(); for (const k of kontakt) { if (gesehen.has(k)) continue; fronten++; const q = [k]; gesehen.add(k); while (q.length) { const i = q.pop(); for (const [dx, dy] of N8) { const j = i + dy * W + dx; if (kontakt.has(j) && !gesehen.has(j)) { gesehen.add(j); q.push(j); } } } }
    if (fronten < 2) { nischen++; nischenFelder += cl.length; continue; }
    const eng = cl.reduce((b, i) => breite[i] < breite[b] ? i : b, cl[0]);
    stellen.push({ breite: r2(breite[eng]), felder: cl.length, bei: [r1((eng % W + .5) * F), r1((Math.floor(eng / W) + .5) * F)], abschnitt: A[ab[eng]].n }); }
  stellen.sort((a, b) => a.breite - b.breite || b.felder - a.felder);
  let pflasterFelder = 0, tuerFelder = 0; for (let i = 0; i < N; i++) if (haupt[i] && sek[i] > 0) { pflasterFelder++; if (R[Math.floor(i / W)][i % W] === 'D') tuerFelder++; }
  const messung = {
    feld: F, raster: 'Breiten im Raster 1,28 m: zwei Felder sind 2,56 m, drei Felder 3,84 m',
    flaeche: { soll: 24600, ist: r1(Object.values(flWelt).reduce((s, v) => s + v, 0)), welten: flWelt, nachUmriss, felder: pflasterFelder, vorplatz: A[VORP].fl,
      plaetze: PLAETZE.map(([name], pi) => ({ name, soll: PARK.plaetze.find(p => p.name === name).flaeche, ist: platzFl[pi], abschnitt: A[pi].fl })) },
    wege: wegMess.map(w => ({ name: w.name, soll: w.soll, mittel: r1(w.summe / Math.max(w.proben, 1)), eng: r2(w.eng), engBei: w.engBei, laenge: r1(w.laenge), luecken: w.luecken })),
    stellen, nischen, nischenFelder, tuerFelder,
    tore: torInfo.map((t, ti) => ({ name: t.name, breite: r1(t.felder * F), versatz: r1(t.fuss.d), welten: t.welten.map(w => WELTEN[w]), kanten: kanten.filter(k => k[5] === ti).length })),
    lecks, ohneTor, ohneSektor, verwaist, ohnePfad,
    notgassen: ['karte', 'karte und gerechnet', 'gerechnet'].map(q => `${q}: ${notgassen.filter(g => g.quelle === q).map(g => g.nr).join(', ') || 'keine'}`).join('; '),
  };
  for (const a of A) { delete a.p; if (a.w < 0) delete a.w; }
  return { v: 1, feld: F, welten: WELTEN, abschnitte: A, kanten, tueren, nah, staende, wegMitte,
    tore: torInfo.map((t, ti) => ({ name: t.name, at: [t.m[0] + .5, t.m[1] + .5], breite: r1(t.felder * F), welten: t.welten.map(w => WELTEN[w]) })),
    ausgaenge, sammelplaetze: sammel, notgassen, pfade, messung };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const n = await baue(), m = n.messung;
  const zeilen = ['// Erzeugt von tools/park/sim_gaeste.mjs aus tools/park/data/imaginelane-karte.json und js/park/daten.gen.js. Nicht von Hand ändern.',
    '// Wegenetz der Gäste: Abschnitte (fl m², l m, b mittlere Breite, eng engste Stelle, m Mitte und pu Punkte in Feldern), Kanten [a, b, Breite m, x, y der Grenze, Tor], pfade [Abschnitt, Kante, Kante oder -1 (Mitte; Notgasse: Ausgang), x, y, x, y, …] in Feldern.',
    'export const NETZ = ' + JSON.stringify(n) + ';', 'export default NETZ;', ''];
  fs.mkdirSync(path.dirname(ZIEL), { recursive: true }); fs.writeFileSync(ZIEL, zeilen.join('\n'), 'utf8');
  console.log(ZIEL, fs.statSync(ZIEL).size, 'Bytes;', n.abschnitte.length, 'Abschnitte,', n.kanten.length, 'Kanten,', Object.keys(n.tueren).length, 'Türen,', n.ausgaenge.length, 'Ausgänge');
  console.log(`Fläche Gassen und Plätze: ${m.flaeche.ist} m² (Soll ${m.flaeche.soll}, ${r1(m.flaeche.ist / m.flaeche.soll * 100)} %), nach Umriss ${JSON.stringify(m.flaeche.nachUmriss)}, je Welt ${JSON.stringify(m.flaeche.welten)}, Vorplatz ${m.flaeche.vorplatz}`);
  console.log('Plätze, Pflaster im Umriss:', m.flaeche.plaetze.map(p => `${p.name} ${p.ist} (Soll ${p.soll}, als Abschnitt ${p.abschnitt})`).join('; '));
  for (const w of m.wege) console.log(`  ${w.name}: Soll ${w.soll} m, lichte Breite im Mittel ${w.mittel} m, engste Stelle ${w.eng} m bei ${w.engBei}, ${w.laenge} m lang${w.luecken ? ', Lücken ' + w.luecken : ''}`);
  console.log(`Durchgänge unter ${MIN_BREITE} m: ${m.stellen.length}`, m.stellen.map(s => `${s.breite} m bei ${s.bei} (${s.abschnitt}, ${s.felder} Felder)`).join('; '));
  console.log(`Nischen unter ${MIN_BREITE} m (Sackfelder am Rand): ${m.nischen} mit ${m.nischenFelder} Feldern; Türfelder ${m.tuerFelder}`);
  console.log('Tore:', m.tore.map(t => `${t.name} ${t.breite} m, ${t.welten.join('|')}, ${t.kanten} Kanten, Versatz ${t.versatz} m`).join('; '));
  console.log('Lecks:', m.lecks, 'Weltgrenze ohne Tor:', m.ohneTor, 'ohne Sektor:', m.ohneSektor, 'verwaist:', m.verwaist, 'Laufwege:', n.pfade.length, 'ohne Laufweg:', m.ohnePfad);
  for (const g of n.notgassen) console.log(`  Notgasse ${g.nr} (${g.quelle}): ${g.laenge} m an ${n.abschnitte[g.an].n} (${n.abschnitte[g.ab].welt}), ${JSON.stringify(g.durch)}${g.haus ? ', dient auch ' + g.haus : ''}`);
}
