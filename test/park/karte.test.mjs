// Park-Welt „Imaginelane“, Stufe 1 (Daten): die Spielkarte „park“ und ihr Ortsverzeichnis gegen die verbindliche Geometrie
// (tools/park/data/imaginelane-karte.json) und die Tabellen des Auftrags (tools/park/daten.json). Jede Zahl ist gemessen; was der Test
// ausgibt (Zeilen mit #), steht so in docs/park/karte.md. Laufen lassen: node --test test/park/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as K from '../../js/park/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { KARTEN } from '../../js/park/karten/index.js';
import karte from '../../js/park/karten/park.gen.js';
import ORTE from '../../js/park/orte/park.gen.js';

const lies = p => JSON.parse(readFileSync(fileURLToPath(new URL(`../../${p}`, import.meta.url)), 'utf8'));
const J = lies('tools/park/data/imaginelane-karte.json'), D = lies('tools/park/daten.json'), N = lies('tools/park/data/notgassen.json');
const A = J.aussen, R = A.raster, W = A.breite, H = A.hoehe, FELD = D.karte.breite / W, QM = FELD * FELD;
const rows = karte.layouts[0].map, L = karte.legend;
const feld = p => p.map(v => Math.round(v / FELD * 100) / 100); // Meter -> Felder wie tools/park/karte.py
const inPoly = (u, x, y) => { let c = false; for (let i = 0, j = u.length - 1; i < u.length; j = i++) if ((u[i][1] > y) !== (u[j][1] > y) && x < u[i][0] + (y - u[i][1]) * (u[j][0] - u[i][0]) / (u[j][1] - u[i][1])) c = !c; return c; };
const umriss = o => o.umriss_meter.map(feld);
const GEH = new Set('.,:_=+P'), geh = (x, y) => x >= 0 && y >= 0 && x < W && y < H && GEH.has(rows[y][x]); // begehbar ohne Türfelder
const orte = Object.entries(ORTE).filter(([, o]) => o.map === 'park'), art = k => orte.filter(([, o]) => o.kind === k);
const stellen = a => orte.flatMap(([, o]) => o.spots[a] || []);
const GANG = J.innen.servicegaenge.tueren, KULISSE = Object.entries(L).filter(([, E]) => /^Kulissentür /.test(E.name)); // 27 Türen hinunter in die Servicegänge
const raumDer = k => k.startsWith('wc-') ? 'park-wc' : `park-${k}`; // 18 Toiletten, ein Innenraum
const LEUCHTTURM = KARTEN['park-leuchtturm'].welt.tuer.at.join(), VERSTECKT = new Map(Object.entries(KARTEN).filter(([k, m]) => k.startsWith('park-u-') && m.welt.tuer.karte === 'park').map(([k, m]) => [m.welt.tuer.at.join(), k])); // Zugänge auf begehbarem Boden
// dieselben Punkte (Reihenfolge egal). Python rundet 83,125 auf 83,12, JavaScript auf 83,13: ein Hundertstel Feld (13 mm) Spiel
const nahe = (p, q) => Math.abs(p[0] - q[0]) < 0.011 && Math.abs(p[1] - q[1]) < 0.011;
const gleich = (a, b, was = 'Punkte') => { const s = l => [...l].map(p => p.slice(0, 2)).sort((p, q) => p[0] - q[0] || p[1] - q[1]), A = s(a), B = s(b); assert.equal(A.length, B.length, was); A.forEach((p, i) => assert.ok(nahe(p, B[i]), `${was}: ${p} statt ${B[i]}`)); };
const ZONEN = ['maschinen', 'hafen', 'dschungel', 'polar', 'betrieb'], WELTEN = ZONEN.slice(0, 4);
// vom Start aus zu Fuß erreichbar (vier Richtungen, Türfelder zählen nicht als Boden: Dort steht das Türschild)
const da = new Uint8Array(W * H);
{ const q = [karte.layouts[0].gate[1] * W + karte.layouts[0].gate[0]]; da[q[0]] = 1; for (let i = 0; i < q.length; i++) { const x = q[i] % W, y = (q[i] - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (geh(x + dx, y + dy) && !da[(y + dy) * W + x + dx]) { da[(y + dy) * W + x + dx] = 1; q.push((y + dy) * W + x + dx); } } }
const erreicht = (x, y) => x >= 0 && y >= 0 && x < W && y < H && da[y * W + x] === 1;

// Festes, das die Zeichner auf begehbare Felder der JSON stellen (tools/park/data/festes.json), gezählt je Grund. Sebi will nicht über Autos laufen (docs/park/ANNAHMEN.md, pk-karte).
// Ändert ein Zeichner seine Lage: python tools/park/festes.py, die Zahl hier nachziehen und ansehen, was gewandert ist
const FESTES = {
  auto: 9956,         // geparkte Wagen auf den vier Parkplätzen (die Lücke dazwischen bleibt frei)
  insel: 2152,        // Pflanzinseln zwischen den Stellplätzen
  saeule: 167,        // Ladesäulen, Parkscheinautomaten und die Stützen der Solardächer
  einlass: 64,        // Pfeiler, Drehkreuze, Taschentische und Scanner an den drei Eingangsachsen
  gitter: 40,         // Leitgitter vor dem Einlass, Querstangen zwischen den äußeren Torpfeilern und den Häusern
  bus: 54,            // drei Busse am Haltestreifen
  wartehaus: 48,      // drei Wartehäuschen (Gründach und Glaswand)
  turm: 82,           // Klettertürme im Fabrikhof: Grundriss und Deck, dazu Netz und untere Rutschenhälften
  karussell: 38,      // Karussell im Fabrikhof
  wasserspiel: 16,    // Wasserspiel im Fabrikhof
  stahltor: 40,       // Türme des Stahltors, soweit sie auf den Weg reichen
  lok: 9,             // Dampflok an der Drehscheibe
  feuerschale: 7,     // Feuerschalen
  stand: 60,          // 15 Verkaufsstände, je 2 x 2 Felder (K.standplatz())
  tasche: 66          // von Festem eingeschlossen, zu Fuß nicht mehr erreichbar
};
// Gemessen am gezeichneten Körper (tools/park/festes.py, gemessen()): Felder, deren Mitte er im Bild verdeckt und auf denen man trotzdem geht. Nur hier, und nur weil man darunter durchgeht
const UNTER = {
  fabrikhof: [[204, 355], [205, 352], [206, 349], [206, 352], [207, 352]], // zwei Hängebrücken und die obere Hälfte der blauen Rutsche
  torpfeiler: [], einlass: [], stahltor: []
};
const FEST = lies('tools/park/data/festes.json'), festes = new Map(Object.entries(FEST.felder).flatMap(([was, l]) => l.flatMap(([y, a, b]) => Array.from({ length: b - a + 1 }, (_, i) => [`${a + i},${y}`, was]))));

test('Raster: Feld für Feld das Raster der JSON, bis auf Notgassen, Türzeichen, Kulissentüren, Start und gezähltes Festes', t => {
  assert.deepEqual([rows.length, rows[0].length, W, H], [560, 560, 560, 560]);
  assert.ok(rows.every(r => r.length === W));
  assert.ok(Math.abs(FELD - 1.28) < 1e-9 && karte.welt.massstab === FELD, 'ein Feld misst 1,28 m');
  const gasse = new Map(N.gassen.flatMap(g => g.felder.map(([x, y, c]) => [`${x},${y}`, c])));
  const [sx, sy] = A.startfeld, start = new Set([[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => `${sx + a},${sy + b}`));
  const tuer = new Map(A.tueren.map(d => [d.feld.join(), d]));
  const kulisse = new Set(Object.values(karte.gangtueren).map(p => p.join()));
  const anders = [], n = { gasse: 0, tuer: 0, start: 0, gleich: 0, kulisse: 0, boden: 0 }, fest = {};
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = `${x},${y}`, json = R[y][x], spiel = rows[y][x];
    if (gasse.has(k)) { n.gasse++; if (spiel !== (json === 'W' ? '=' : '.') || gasse.get(k) !== json || !'T#W'.includes(json)) anders.push([k, json, spiel, 'Notgasse']); }
    else if (festes.has(k)) { const was = festes.get(k); fest[was] = (fest[was] || 0) + 1; if (spiel !== 'T' || !'.,_='.includes(json)) anders.push([k, json, spiel, was]); }
    else if (json === 'D') { n.tuer++; if (L[spiel]?.name !== tuer.get(k)?.name) anders.push([k, json, spiel, 'Tür']); }
    else if (kulisse.has(k)) { n.kulisse++; if (!/^Kulissentür /.test(L[spiel]?.name) || !'T#'.includes(json)) anders.push([k, json, spiel, 'Kulissentür']); }
    else if (VERSTECKT.has(k)) { n.boden++; if (json !== '.' || L[spiel]?.enter !== VERSTECKT.get(k) || L[spiel].getarnt !== true) anders.push([k, json, spiel, 'versteckter Zugang']); }
    else if (k === LEUCHTTURM) { n.boden++; if (json !== '=' || L[spiel]?.enter !== 'park-leuchtturm' || L[spiel].getarnt) anders.push([k, json, spiel, 'Leuchtturm']); }
    else if (start.has(k)) { n.start++; if (spiel !== 'P' || !'.P'.includes(json)) anders.push([k, json, spiel, 'Start']); }
    else if (spiel === json) n.gleich++; else anders.push([k, json, spiel]);
  }
  assert.deepEqual(anders, [], 'abweichende Felder');
  assert.deepEqual([n.gasse, n.tuer, n.start, n.kulisse, n.boden], [gasse.size, 61, 4, 27, 7]);
  assert.deepEqual(fest, FESTES, 'Festes je Grund');
  assert.deepEqual(FEST.unter, UNTER, 'vom Bild verdeckt und doch begehbar');
  assert.deepEqual(karte.layouts[0].gate, A.startfeld, 'Start am Startfeld der JSON');
  // Zeichen: nur die des Rahmens, dazu je Tür eines der Legende
  const zeichen = new Set(rows.join(''));
  for (const c of zeichen) assert.ok('#WT,_=.P'.includes(c) || L[c], `Zeichen ${c}`);
  t.diagnostic(`Felder gleich der JSON: ${n.gleich} von ${W * H}; Notgassen ${n.gasse}, Türen ${n.tuer}, Kulissentüren ${n.kulisse}, Start ${n.start}; fest geworden ${festes.size}: ${Object.entries(fest).map(e => e.join(' ')).join(', ')}`);
});

// Notausgang 3 und 4 liegen an der Außenwand des Hafenhotels, kein Weg hinein kommt ohne es aus. Nur diese beiden Gassen gehen durch benannte Orte, und nur durch so viele Felder:
const QUER = { 3: { hafenhotel: 47, hafenrundfahrt: 19, Wasser: 2 }, 4: { hafenhotel: 44 } };

test('Notgassen: jede Abweichung steht in tools/park/data/notgassen.json; nie durch Wasser oder ein benanntes Gebäude, außer an Notausgang 3 und 4; 3 Felder breit; jeder Ausgang hat eine innere Gasse', t => {
  assert.equal(N.gassen.length, 10);
  const benannt = Object.entries(A.orte).filter(([, o]) => !['zone', 'platz', 'parken'].includes(o.art)).map(([k, o]) => [k, o.rechteck, umriss(o)]);
  const pflaster = new Set();
  for (const g of N.gassen) {
    const [ax, ay] = g.ausgang, m = J.infrastruktur.notausgaenge[g.nr - 1];
    assert.ok(nahe(g.ausgang, feld(m)), `Ausgang ${g.nr} liegt, wo die JSON ihn nennt`);
    const quer = {};
    for (const [x, y, c] of g.felder) {
      const drin = benannt.filter(([, r, u]) => x >= r[0] - 1 && x <= r[2] + 1 && y >= r[1] - 1 && y <= r[3] + 1 && inPoly(u, x + 0.5, y + 0.5)).map(([k]) => k);
      if (QUER[g.nr]) { if (drin.length || c === 'W') { const k = drin[0] || 'Wasser'; quer[k] = (quer[k] || 0) + 1; } } else { assert.ok(c === 'T' || c === '#', `Gasse ${g.nr}: ${x}/${y} war ${c}`); assert.deepEqual(drin, [], `Gasse ${g.nr}: ${x}/${y} liegt im Umriss`); }
      assert.ok(!pflaster.has(`${x},${y}`), `Feld ${x}/${y} gehört zwei Gassen`); pflaster.add(`${x},${y}`);
    }
    assert.deepEqual(quer, QUER[g.nr] || {}, `Gasse ${g.nr}: Felder in benannten Orten`);
    // 3 Felder breit: jedes Mittelfeld trägt einen begehbaren Block von 3 x 3 Feldern, die Mittelfelder hängen zusammen
    for (const mitte of [g.mitte || [], g.mitte_aussen || []]) mitte.forEach(([x, y], i) => {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) assert.ok(geh(x + dx, y + dy), `Gasse ${g.nr}: ${x + dx}/${y + dy} ist nicht begehbar`);
      if (i) assert.equal(Math.abs(x - mitte[i - 1][0]) + Math.abs(y - mitte[i - 1][1]), 1, `Gasse ${g.nr}: Lücke bei ${x}/${y}`);
    });
    // am Netz: ein vom Start erreichbares Feld höchstens ein Feld neben dem Ausgang
    let nah = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) nah ||= erreicht(Math.floor(ax) + dx, Math.floor(ay) + dy);
    assert.ok(nah, `Notausgang ${g.nr} hängt nicht am begehbaren Netz`);
    const [zx, zy] = g.ziel; assert.ok('.='.includes(R[zy][zx]), `Gasse ${g.nr} endet auf Pflaster der JSON`); assert.deepEqual(g.mitte.at(-1), g.ziel); assert.ok(erreicht(zx, zy), `Gasse ${g.nr} endet am Netz`);
    t.diagnostic(`Notausgang ${g.nr} bei ${m.join('/')} m: Gasse ${g.laenge_m} m bis ${g.ziel_weg} (Feld ${g.ziel.join('/')}), Luftlinie ${g.luftlinie_m} m; Durchlass ${g.laenge_aussen_m} m; ${g.felder.length} Felder ${JSON.stringify(g.vorher)}`);
  }
  t.diagnostic(`Notgassen bis zum nächsten Weg: 10 von 10, zusammen ${N.gassen.reduce((s, g) => s + g.laenge_m, 0).toFixed(1)} m; geänderte Felder ${pflaster.size}`);
  assert.equal(art('notausgang').length, 10);
});

test('Türen: 61 mit den Namen der JSON, jede an ihrem Feld, an ihrem Gebäude, vom Start aus zu Fuß erreichbar; jede führt in ihren Raum, die 18 Toiletten in denselben', t => {
  assert.equal(Object.keys(L).length, 61 + 27 + 7); assert.equal(KULISSE.length, 27); assert.equal(A.tueren.length, 61);
  const G = F.gitter(karte);
  let wc = 0;
  for (const d of A.tueren) {
    const [x, y] = d.feld, ch = rows[y][x], E = L[ch];
    assert.ok(E && E.name === d.name && d.name.length > 3, `Tür ${d.name} bei ${x}/${y}`);
    assert.equal(rows.join('').split(ch).length - 1, 1, `Zeichen ${ch} steht genau einmal`);
    assert.deepEqual(karte.doors[`park-${d.fuehrt_nach}`], [x, y], `Tür park-${d.fuehrt_nach}`);
    assert.ok(A.orte[d.fuehrt_nach], `${d.fuehrt_nach} ist ein Ort der JSON`);
    assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => rows[y + dy][x + dx] === '#'), `${d.name}: grenzt an kein Gebäudefeld (Tipp aufs Gebäude fände die Tür nicht)`);
    assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => erreicht(x + dx, y + dy)), `${d.name}: vom Start nicht erreichbar`);
    assert.ok(G.frei(x, y), 'der Rahmen geht über Türfelder');
    assert.deepEqual(ORTE[`park.${d.fuehrt_nach}`].spots.tuer, [[x + 0.5, y + 0.5, raumDer(d.fuehrt_nach)]], 'Stelle tuer am Ort');
    assert.equal(E.enter, raumDer(d.fuehrt_nach), d.name); assert.ok(KARTEN[E.enter], `${E.enter} gibt es`); wc += E.enter === 'park-wc';
  }
  assert.equal(Object.keys(karte.doors).length, 61);
  assert.equal(wc, 18, 'Toiletten');
});

test('Vor den Türen: ein Paar nebeneinander kommt an jede Tür, jede Kulissentür und durch jede Notgasse; Schlange und Treffpunkt liegen frei, nichts steht unter einem Vordach', t => {
  // Felder, die ein Block von 2 x 2 Feldern vom Start aus überdeckt
  const block = (x, y) => geh(x, y) && geh(x + 1, y) && geh(x, y + 1) && geh(x + 1, y + 1), los = karte.layouts[0].gate, q = [los], war = new Set([los.join()]), zwei = new Set();
  for (const [x, y] of q) { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) zwei.add(`${x + a},${y + b}`); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (block(x + a, y + b) && !war.has(`${x + a},${y + b}`)) { war.add(`${x + a},${y + b}`); q.push([x + a, y + b]); } }
  const an = (x, y) => [-1, 0, 1].some(b => [-1, 0, 1].some(a => zwei.has(`${x + a},${y + b}`))); // auch über Eck: Die Tür der Pyramide liegt schon in der JSON in einer Ecke
  assert.deepEqual(A.tueren.filter(d => !an(...d.feld)).map(d => d.name), [], 'Türen, vor denen nur einer Platz hat');
  assert.deepEqual(Object.entries(karte.gangtueren).filter(([, p]) => !an(...p)).map(([k]) => k), [], 'Kulissentüren, vor denen nur einer Platz hat');
  for (const g of N.gassen) for (const [x, y] of [...g.mitte, ...g.mitte_aussen]) assert.ok(zwei.has(`${x},${y}`), `Notgasse ${g.nr}: ${x}/${y}`);
  // Vordach und Tafel eines Vorbaus hängen über den zwei Feldern nördlich der Tür (tools/park/k_eingang.py). Hinaus geht es nur dort nach Norden, wo kein anderes Feld frei ist
  const FIGUR = ['schlange', 'theke', 'verkauf', 'sitz', 'treff', 'stand'], alle = FIGUR.flatMap(a => stellen(a).map(p => [a, Math.floor(p[0]), Math.floor(p[1])])); let nord = 0;
  for (const d of A.tueren) {
    const [x, y] = d.feld, O = ORTE[`park.${d.fuehrt_nach}`].spots, sued = [[1, 0], [-1, 0], [0, 1]].some(([a, b]) => geh(x + a, y + b));
    if (O.schlange) { const [a, b] = O.schlange[0].map(Math.floor); assert.equal(Math.abs(a - x) + Math.abs(b - y), 1, `${d.name}: Die Schlange beginnt vor der Tür`); if (sued) assert.ok(b >= y, `${d.name}: Der erste Warteplatz liegt unter dem Vordach`); }
    if (sued) assert.deepEqual(alle.filter(([, a, b]) => a === x && (b === y - 1 || b === y - 2)), [], `${d.name}: Stellen unter dem Vordach`); else nord++;
  }
  assert.equal(nord, 3, 'Polarlichterhalle, Kassen, Medizinische Station 1');
  for (const a of ['schlange', 'treff', 'theke', 'verkauf']) for (const p of stellen(a)) assert.ok(erreicht(Math.floor(p[0]), Math.floor(p[1])), `${a} bei ${p} steht in etwas Festem`);
  for (const k of ['fabrikhof', 'mini-fabrik']) { const [x, y] = ORTE[`park.${k}`].spots.treff[0].map(Math.floor); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) assert.ok(erreicht(x + a, y + b), `${k}: Am Treffpunkt hat die Gruppe keinen Platz`); }
  t.diagnostic(`zwei Felder breit erreichbar: ${zwei.size} Felder, 61 Türen, 27 Kulissentüren, 10 Notgassen; ${nord} Türen führen nur nach Norden`);
});

test('Kulissentüren: 27 Gegentüren der Servicegänge, jede ein festes Feld an einem Bauwerk mit Boden davor, vom Start aus erreichbar, kein neuer Durchgang, nicht im Plan', t => {
  const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]]; assert.equal(GANG.length, 27);
  assert.deepEqual(KULISSE.map(([, E]) => E.name), GANG.map(d => `Kulissentür ${d.name}`), 'je Zugang der JSON eine Kulissentür');
  let ecke = 0;
  for (const [ch, E] of KULISSE) {
    const y = rows.findIndex(r => r.includes(ch)), x = rows[y].indexOf(ch); assert.equal(rows.join('').split(ch).length - 1, 1); assert.ok('T#'.includes(R[y][x]), `${E.name}: ${x}/${y} ist in der JSON fest`);
    const g = GANG.find(d => E.name === `Kulissentür ${d.name}`); assert.ok(E.enter === `park-gaenge:${g.feld}` && E.n > 1, 'führt an den Fuß derselben Treppe'); assert.equal(E.getarnt, true);
    assert.ok(D4.some(([a, b]) => rows[y + b][x + a] === '#'), `${E.name}: grenzt an kein Bauwerk`);
    const auf = D4.filter(([a, b]) => erreicht(x + a, y + b)); assert.ok(auf.length >= 1, `${E.name}: vom Start nicht erreichbar`); if (auf.length > 1) ecke++;
    assert.ok(!auf.some(([a, b]) => auf.some(([c, d]) => a === -c && b === -d)), `${E.name}: öffnet einen Durchgang`);
    for (const d of A.tueren) assert.ok(Math.hypot(d.feld[0] - x, d.feld[1] - y) > 4, `${E.name}: zu nah an ${d.name}`);
    const o = orte.find(([, q]) => q.name === E.name); assert.ok(o && o[1].tags.includes('backstage') && !karte.welt.plan.some(p => p[0] === o[0]), `${E.name}: Ort ohne Planeintrag`);
  }
  t.diagnostic(`27 Kulissentüren, davon ${ecke} an einer Ecke mit zwei offenen Seiten`);
});

test('Zu Fuß: alles Begehbare hängt zusammen; Rahmen und Messung sehen dasselbe', t => {
  let frei = 0, hin = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (geh(x, y)) { frei++; hin += da[y * W + x]; }
  assert.equal(hin, frei, 'begehbare Felder ohne Anschluss an den Start');
  const G = F.gitter(karte); let rahmen = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) rahmen += G.frei(x, y);
  assert.equal(rahmen, frei + 61 + 27 + 7, 'F.gitter: dieselben Felder, dazu die 61 Türfelder, die 27 Kulissentüren, der Leuchtturm und sechs versteckte Zugänge');
  t.diagnostic(`begehbar ${frei} Felder (${Math.round(frei * QM)} m²), alle vom Start aus erreichbar`);
});

test('Ortsverzeichnis: die 89 Orte der JSON als park.<kennung> mit Name, Rechteck, Art; fünf Zonen; Plan ohne Verstecktes', t => {
  assert.equal(Object.keys(A.orte).length, 89);
  for (const [k, o] of Object.entries(A.orte)) {
    const O = ORTE[`park.${k}`];
    assert.ok(O && K.ORTE[`park.${k}`] === O, `park.${k} steht im Verzeichnis der Welt`);
    assert.equal(O.name, o.name); assert.deepEqual(O.rect, o.rechteck); assert.equal(O.teil, 'park');
    assert.equal(O.kind, o.art === 'platz' ? 'themenplatz' : o.art);
    assert.ok(O.tags.includes('park') && O.tags.includes(o.art));
    for (const [a, l] of Object.entries(o.stellen || {})) assert.deepEqual(O.spots[a], l, `park.${k}: Stellen ${a} der JSON`);
  }
  assert.deepEqual(art('zone').map(([k]) => k), ZONEN.map(z => `park.${z}`));
  assert.equal(ORTE['park.parkplatz'].spots.parkplatz.length, 3500);
  assert.deepEqual(ORTE.park.rect, [0, 0, W - 1, H - 1]);
  // Bereich je Feld (karte.zonen): dieselbe Antwort wie der Umriss der JSON
  const Z = karte.zonen, kurz = Object.fromEntries(Object.entries(Z.zeichen).map(([c, k]) => [k, c]));
  const zeile = y => Z.rle[y].replace(/(.)(\d+)/g, (_, c, n) => c.repeat(+n));
  assert.equal(Z.rle.length, H);
  for (const y of [100, 200, 300, 380]) { const z = zeile(y); assert.equal(z.length, W); for (let x = 0; x < W; x += 7) { const u = ZONEN.filter(k => inPoly(umriss(A.orte[k]), x + 0.5, y + 0.5)); assert.ok(u.length ? u.some(k => kurz[k] === z[x]) : z[x] === '-', `Bereich bei ${x}/${y}`); } }
  // Plan: nur, was es gibt; keine Unterkunft, nichts vom Betriebshof
  for (const [ort, name, a] of karte.welt.plan) { assert.ok(ORTE[ort] && name && ['haus', 'essen', 'bar', 'baden', 'sport', 'weg'].includes(a), `Plan: ${ort}`); assert.ok(!ORTE[ort].tags.includes('backstage'), `Plan: ${ort} ist Betrieb`); }
  for (const u of J.unterkuenfte) assert.ok(!karte.welt.plan.some(p => p[1] === u.name) && !Object.values(ORTE).some(o => o.name === u.name), `${u.name} ist versteckt: kein Ort, kein Planeintrag`);
  assert.deepEqual([karte.welt.frei, karte.welt.name, karte.welt.hin, karte.welt.zurueck, karte.theme], [true, 'Imaginelane', 'Mit der Charter-Haunebu.', 'Zurück geht es mit der Charter-Haunebu.', 'ibiza']);
  t.diagnostic(`Orte auf der Karte: ${orte.length}; Plan ${karte.welt.plan.length} Einträge`);
});

test('Zählung: 18 Defibrillatoren, 12 Tourniquet-Spender, 10 Notausgänge, 4 Sammelplätze, 6 Sektortore, 2 Serviceeingänge, 15 Stände; 27 Wege, 6 Plätze, 11 Unterkünfte, 18 Toiletten, 4 Infopunkte, 2 Stationen', t => {
  const I = J.infrastruktur;
  gleich(stellen('defibrillator'), I.defibrillatoren.map(feld)); assert.equal(stellen('defibrillator').length, 18);
  gleich(stellen('tourniquet'), I.tourniquetspender.map(feld)); assert.equal(stellen('tourniquet').length, 12);
  gleich(stellen('notausgang'), I.notausgaenge.map(feld)); assert.equal(art('notausgang').length, 10);
  gleich(art('sammelplatz').map(([, o]) => o.spots.treff[0]), I.sammelplaetze.map(p => feld([p.x, p.y]))); assert.equal(art('sammelplatz').length, 4);
  gleich(stellen('sektortor'), I.sektortore.map(p => feld([p.x, p.y]))); assert.equal(stellen('sektortor').length, 6);
  assert.deepEqual(stellen('sektortor').map(p => p[2]).sort(), I.sektortore.map(p => p.n).sort());
  gleich(art('serviceeingang').map(([, o]) => o.spots.tor[0]), I.serviceeingaenge.map(p => feld([p.x, p.y]))); assert.equal(art('serviceeingang').length, 2);
  gleich(stellen('stand'), D.staende.map(feld)); assert.equal(stellen('stand').length, 15);
  assert.equal(art('gasse').length, 27); assert.deepEqual(art('gasse').map(([, o]) => o.name), D.wege.map(w => w.name));
  assert.deepEqual(art('themenplatz').map(([, o]) => o.name).sort(), D.plaetze.map(p => p.name).sort()); assert.equal(art('themenplatz').length, 6);
  const U = stellen('unterkunft'); assert.equal(U.length, 11);
  gleich(U.map(p => p.slice(3)), J.unterkuenfte.map(u => feld(u.meter)), 'wahre Lage der Unterkünfte (Felder 4 und 5 der Stelle)');
  assert.equal(art('wc').length, 18); assert.equal(orte.filter(([, o]) => /^Information /.test(o.name)).length, 4); assert.equal(orte.filter(([, o]) => /^Medizinische Station/.test(o.name)).length, 2);
  // jede dieser Stellen liegt an Boden, den man vom Start aus erreicht
  for (const a of ['defibrillator', 'tourniquet', 'stand', 'sektortor', 'notausgang', 'unterkunft', 'treff', 'schlange', 'theke', 'sitz', 'gecko', 'verkauf', 'aussicht', 'wegpunkt', 'tor', 'parkplatz'])
    for (const p of stellen(a)) { let ok = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) ok ||= erreicht(Math.floor(p[0]) + dx, Math.floor(p[1]) + dy); assert.ok(ok, `${a} bei ${p.slice(0, 2)} liegt nicht an erreichbarem Boden`); }
  const fern = U.map(p => [p[2], +(Math.hypot(p[0] - p[3], p[1] - p[4]) * FELD).toFixed(1)]);
  t.diagnostic(`Unterkünfte: Abstand der Stelle (nächstes begehbares Feld) zur wahren Lage in m: ${fern.map(f => f.join(' ')).join(', ')}`);
  t.diagnostic(`Stellen je Art: ${Object.entries(orte.reduce((n, [, o]) => { for (const [a, l] of Object.entries(o.spots)) n[a] = (n[a] || 0) + l.length; return n; }, {})).map(e => e.join(' ')).join(', ')}`);
});

test('Bauten: kein benanntes Gebäude überschneidet ein anderes; die Mitte jedes der 84 Bauten der Tabellen liegt im Rechteck seines Orts', t => {
  const mitHoehe = Object.entries(A.orte).filter(([, o]) => o.hoehe_m != null), alle = Object.entries(A.orte).filter(([, o]) => o.art !== 'zone');
  assert.equal(mitHoehe.length, 69);
  const felder = new Map(alle.map(([k, o]) => { const u = umriss(o), [x0, y0, x1, y1] = o.rechteck, s = new Set(); for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if (inPoly(u, x + 0.5, y + 0.5)) s.add(y * W + x); return [k, s]; }));
  const schnitt = (a, b) => { let n = 0; for (const f of felder.get(a)) n += felder.get(b).has(f); return n; };
  const hoch = new Set(mitHoehe.map(([k]) => k)), gebaeude = [], anlagen = [];
  for (let i = 0; i < alle.length; i++) for (let j = i + 1; j < alle.length; j++) { const n = schnitt(alle[i][0], alle[j][0]); if (n) (hoch.has(alle[i][0]) && hoch.has(alle[j][0]) ? gebaeude : anlagen).push(`${alle[i][0]} / ${alle[j][0]}: ${n} Felder = ${Math.round(n * QM)} m²`); }
  assert.deepEqual(gebaeude, [], 'Gebäude (Orte mit Höhe) überschneiden sich');
  t.diagnostic(`Gebäude mit Höhe: 69, Überschneidungen untereinander: 0. Flächen und Anlagen ohne Höhe, die sich mit anderem decken: ${anlagen.join('; ')}`);
  // Flächen der Umrisse gegen flaeche_m2 der JSON
  const fl = alle.map(([k, o]) => [k, felder.get(k).size * QM, o.flaeche_m2]);
  const schief = fl.filter(([, ist, soll]) => Math.abs(ist - soll) > Math.max(25, soll * 0.08));
  t.diagnostic(`Fläche im Raster gegen flaeche_m2: größte Abweichungen ${fl.sort((a, b) => Math.abs(b[1] - b[2]) / b[2] - Math.abs(a[1] - a[2]) / a[2]).slice(0, 4).map(([k, i, s]) => `${k} ${Math.round(i)} statt ${s} m²`).join(', ')}`);
  assert.deepEqual(schief.map(e => e[0]), [], 'Umriss und flaeche_m2 der JSON passen nicht zusammen (mehr als 8 % und 25 m²)');
  // die fünf Bereiche: Fläche des Umrisses im Raster gegen die Fläche im Auftrag (daten.json) und in der JSON
  const bereich = ZONEN.map(k => { const o = A.orte[k], u = umriss(o), [x0, y0, x1, y1] = o.rechteck; let n = 0; for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) n += inPoly(u, x + 0.5, y + 0.5); return [o.name, n * QM, o.flaeche_m2, D.bereiche.find(b => b.name === o.name)?.flaeche]; });
  for (const [name, ist, json, auftrag] of bereich) { assert.equal(json, auftrag, `${name}: Fläche in der JSON und im Auftrag`); assert.ok(Math.abs(ist - json) / json < 0.005, `${name}: ${Math.round(ist)} m² im Raster statt ${json} m²`); }
  t.diagnostic(`Bereiche, Fläche im Raster gegen den Auftrag: ${bereich.map(([n, i, s]) => `${n} ${Math.round(i)} statt ${s} m²`).join(', ')}`);
  // 84 Bauten der Tabellen: Mitte im Rechteck des gleichnamigen Orts
  assert.equal(D.bauten.length, 84);
  const nach = new Map(Object.entries(A.orte).map(([k, o]) => [o.name, [k, o]])), neben = [];
  for (const b of D.bauten) {
    const e = nach.get(b.name); assert.ok(e, `kein Ort der JSON heißt „${b.name}“`);
    const [x, y] = feld(b.at), [x0, y0, x1, y1] = e[1].rechteck, d = Math.hypot(Math.max(x0 - x, 0, x - (x1 + 1)), Math.max(y0 - y, 0, y - (y1 + 1))) * FELD;
    if (d > 0) neben.push(`${b.name}: ${d.toFixed(1)} m neben dem Rechteck von park.${e[0]}`);
    if (b.h != null) assert.equal(e[1].hoehe_m, b.h, `${b.name}: Höhe`);
  }
  assert.equal(new Set(D.bauten.map(b => nach.get(b.name)[0])).size, 84, 'jeder Bau hat seinen eigenen Ort');
  t.diagnostic(`Bauten der Tabellen: 84, Mitte im Rechteck des Orts: ${84 - neben.length}${neben.length ? `; daneben: ${neben.join('; ')}` : ''}`);
  assert.deepEqual(neben, []);
});

// Breite quer zur Linie an einem Punkt eines Wegs: Sehne durch die begehbaren Felder, in Feldern
function quer(x, y, nx, ny) {
  if (!geh(Math.floor(x), Math.floor(y))) return 0;
  let b = 0;
  for (const s of [1, -1]) { let l = 0; while (l < 40 && geh(Math.floor(x + s * nx * (l + 0.05)), Math.floor(y + s * ny * (l + 0.05)))) l += 0.05; b += l; }
  return b;
}
test('Pflaster: Fläche der Gassen und Plätze in den vier Welten gegen die 24.600 m² des Auftrags; engste Stelle je benanntem Weg', t => {
  const welt = WELTEN.map(k => umriss(A.orte[k])), jeWelt = Object.fromEntries(WELTEN.map(k => [k, 0]));
  let json = 0, spiel = 0, tueren = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = welt.findIndex(u => inPoly(u, x + 0.5, y + 0.5)); if (i < 0) continue;
    if ('.='.includes(R[y][x])) { json++; jeWelt[WELTEN[i]]++; }
    if ('.='.includes(rows[y][x])) spiel++;
    if (R[y][x] === 'D') tueren++;
  }
  const SOLL = 24600, ist = json * QM, mitGassen = spiel * QM;
  const linie = D.wege.reduce((s, w) => s + w.breite * w.linie.slice(1).reduce((l, p, i) => l + Math.hypot(p[0] - w.linie[i][0], p[1] - w.linie[i][1]), 0), 0), plaetze = D.plaetze.reduce((s, p) => s + p.flaeche, 0);
  t.diagnostic(`Pflaster und Stege in den vier Welten (Raster der JSON): ${json} Felder = ${Math.round(ist)} m², Auftrag ${SOLL} m², Abweichung ${(100 * (ist - SOLL) / SOLL).toFixed(1)} % (${Math.round(ist - SOLL)} m²)`);
  t.diagnostic(`je Welt: ${WELTEN.map(k => `${k} ${Math.round(jeWelt[k] * QM)} m²`).join(', ')}; dazu ${tueren} Türfelder (${Math.round(tueren * QM)} m²); mit Notgassen auf der Spielkarte ${Math.round(mitGassen)} m²`);
  t.diagnostic(`zum Vergleich aus den Tabellen: Wege Länge × Breite ${Math.round(linie)} m² + Plätze ${plaetze} m² = ${Math.round(linie + plaetze)} m² (Kreuzungen und Wege über Plätze doppelt gezählt)`);
  // Spanne: Das Raster kennt nur ganze Felder von 1,64 m². An rund 9 km Wegrand (4,5 km Gassen, beide Seiten) entscheidet je Randfeld die Feldmitte; gemessen
  // weichen die Umrisse der Plätze im Raster höchstens 2,5 % von ihrer Fläche im Auftrag ab (Verteilerplatz), die fünf Bereiche unter 0,2 %. 5 % sind das Doppelte davon.
  assert.ok(Math.abs(ist - SOLL) / SOLL < 0.05, `Pflasterfläche ${Math.round(ist)} m² liegt mehr als 5 % neben ${SOLL} m²`);
  // engste Stelle je Weg: alle 0,25 Felder entlang der Linie die Breite quer dazu. Wo die Linie des Auftrags nicht auf begehbaren Feldern liegt (sie beginnt
  // mitten auf dem Kesselplatz in der Schaltzentrale, sie endet hinter einer Tür im Gebäude), ist dort kein Weg zu messen: Diese Stücke stehen für sich.
  const eng = [], daneben = [], zeilen = [];
  D.wege.forEach((w, wi) => {
    const P = w.linie.map(feld); let min = Infinity, wo = null, lauf = 0, n = 0, aus = 0, strecke = null, luecke = null;
    for (let i = 1; i < P.length; i++) {
      const [ax, ay] = P[i - 1], [bx, by] = P[i], len = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / len, ny = (bx - ax) / len;
      for (let s = 0; s <= len; s += 0.25) {
        const x = ax + (bx - ax) * s / len, y = ay + (by - ay) * s / len, b = quer(x, y, nx, ny) * FELD, m = (lauf + s) * FELD; n++;
        if (b === 0) { aus++; strecke = null; if (!luecke) daneben.push(luecke = { weg: w.name, nr: wi + 1, von: [x, y], m0: m, zeichen: new Set() }); luecke.bis = [x, y]; luecke.m1 = m; luecke.zeichen.add(R[Math.floor(y)][Math.floor(x)]); continue; }
        luecke = null;
        if (b < min) { min = b; wo = [x, y]; }
        if (b < 3.5) { if (!strecke) eng.push(strecke = { weg: w.name, nr: wi + 1, von: [x, y], min: b, m0: m }); strecke.bis = [x, y]; strecke.min = Math.min(strecke.min, b); strecke.m1 = m; } else strecke = null;
      }
      lauf += len;
    }
    zeilen.push({ name: w.name, soll: w.breite, min, wo, aus: aus / n, lang: lauf * FELD });
    assert.ok(aus / n < 0.25, `${w.name}: Die Linie des Auftrags liegt zu ${Math.round(100 * aus / n)} % nicht auf begehbaren Feldern`);
  });
  const f0 = p => p.map(v => v.toFixed(0)).join('/');
  for (const z of zeilen) t.diagnostic(`Weg ${z.name}: ${z.lang.toFixed(0)} m lang, Breite laut Auftrag ${z.soll} m, engste Stelle ${z.min.toFixed(1)} m bei Feld ${f0(z.wo)}`);
  t.diagnostic(`engste Stelle aller 27 Wege: ${Math.min(...zeilen.map(z => z.min)).toFixed(1)} m; Stellen unter 3,5 m: ${eng.length}`);
  for (const e of eng) t.diagnostic(`  unter 3,5 m: ${e.weg} (Weg ${e.nr}): ${e.min.toFixed(1)} m, Laufmeter ${e.m0.toFixed(0)} bis ${e.m1.toFixed(0)}, Feld ${f0(e.von)} bis ${f0(e.bis)}`);
  t.diagnostic(`Stücke, auf denen die Linie des Auftrags nicht auf begehbaren Feldern liegt: ${daneben.length}`);
  for (const e of daneben) t.diagnostic(`  ${e.weg} (Weg ${e.nr}): Laufmeter ${e.m0.toFixed(0)} bis ${e.m1.toFixed(0)}, Feld ${f0(e.von)} bis ${f0(e.bis)}, dort steht ${[...e.zeichen].join(' ')}`);
  assert.equal(zeilen.length, 27);
  assert.deepEqual(eng, [], 'Der Auftrag verlangt: keine Stelle schmaler als 3,5 m');
});

test('Größe: 560 × 560 Felder im Rahmen (Laden, Gitter, Wegsuche quer über die Karte, Speicher) gemessen, ohne Zeitgrenze', t => {
  const r = spawnSync(process.execPath, ['--expose-gc', fileURLToPath(new URL('../../tools/park/groesse.mjs', import.meta.url))], { encoding: 'utf8', timeout: 120_000 });
  assert.equal(r.status, 0, r.stderr);
  const M = JSON.parse(r.stdout.trim().split('\n').at(-1));
  for (const [k, v] of Object.entries(M)) t.diagnostic(`${k}: ${v}`);
  assert.ok(M['Wegsuche Parkplatz Südwest → Hansaplatz: Felder'] > 300, 'die Wegsuche des Rahmens findet quer über die Karte');
});
