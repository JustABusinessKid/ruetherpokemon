// Park-Welt: Innenräume der Hafenstadt (tools/park/innen_hafen*.py, docs/park/innen-hafen.md).
// Geprüft wird gegen die Karten-JSON (tools/park/data/imaginelane-karte.json) und gegen die Zahlen aus Auftrag und Detailbuch.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { KARTEN } from '../../js/quest/karten/index.js';
import { ZUSATZ_ORTE as ORTE } from '../../js/ibiza/orte/index.js';

const wurzel = new URL('../../', import.meta.url);
const lies = p => readFileSync(new URL(p, wurzel), 'utf8').replace(/\r/g, '');
const { aussen: AUSSEN, innen } = JSON.parse(lies('tools/park/data/imaginelane-karte.json'));
const TREPPEN = innen.servicegaenge.tueren, FELD = 1.28, LEUCHTTURM = [182, 209]; // für den Leuchtturm nennt die JSON kein Türfeld: erstes Stegfeld am Turmfuß
const HAEUSER = { schmugglergrotte: [], kapitaenskajuete: ['-og1'], markthalle: [], hafenkneipe: [], schiffskammer: [], kontorhaus: [], 'rafting-station': [], eiskiosk: [], 'info-ha': ['-og1'], leuchtturm: ['-gondel', '-og1'] };
const ALLE = Object.entries(HAEUSER).flatMap(([k, og]) => ['', ...og].map(g => [`park-${k}${g}`, k, g]));

const reihen = id => KARTEN[id].layouts[0].map;
const zelle = (id, x, y) => reihen(id)[y]?.[x];
const boden = (id, x, y) => '.P'.includes(zelle(id, x, y) || '#');
const felder = (id, ja) => reihen(id).flatMap((r, y) => [...r].flatMap((c, x) => (ja(c, x, y) ? [[x, y]] : [])));
const tueren = id => Object.fromEntries(Object.entries(KARTEN[id].legend).map(([z, D]) => [D.enter, { name: D.name, felder: felder(id, c => c === z) }]));
const stellen = (id, art, merkmal) => Object.values(ORTE).filter(o => o.map === id).flatMap(o => o.spots[art] || []).filter(p => merkmal == null || p[2] === merkmal);
const NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// Türen sind Enden, keine Durchgänge: Wer durch eine Tür geht, ist auf einer anderen Karte
function flut(id, sperre = []) {
  const zu = new Set(sperre.map(p => p.join())), start = KARTEN[id].layouts[0].gate, da = new Set([start.join()]), q = [start];
  for (let p; (p = q.pop());) for (const [a, b] of NB) { const n = [p[0] + a, p[1] + b], k = n.join(); if (!da.has(k) && !zu.has(k) && boden(id, ...n)) { da.add(k); q.push(n); } }
  return da;
}
const anteil = (k, i, j, S = 8) => { // Anteil des Feldes, der im umriss_meter liegt
  const { umriss_meter: U, rechteck: [x0, y0] } = AUSSEN.orte[k]; let n = 0;
  for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) {
    const px = (x0 + i + (a + 0.5) / S) * FELD, py = (y0 + j + (b + 0.5) / S) * FELD; let c = false;
    U.forEach(([x1, y1], q) => { const [x2, y2] = U[(q + 1) % U.length]; if ((y1 > py) !== (y2 > py) && px < (x2 - x1) * (py - y1) / (y2 - y1) + x1) c = !c; });
    n += c;
  }
  return n / S / S;
};

test('Vierzehn Karten sind eingetragen, gebacken, haben Ausgang und welt.tuer', () => {
  assert.equal(ALLE.length, 14);
  for (const [id, k, g] of ALLE) {
    const m = KARTEN[id]; assert.ok(m, `${id} fehlt in js/quest/karten/index.js`);
    assert.equal(m.legend.x.enter, g ? `park-${k}` : 'back', `${id}: Ziel des Ausgangs`);
    assert.equal(felder(id, c => c === 'x').length, 1, `${id}: genau ein Ausgang`);
    assert.deepEqual(m.welt.tuer, { karte: 'park', at: k === 'leuchtturm' ? LEUCHTTURM : AUSSEN.gebaeude_eingang[k] }, `${id}: welt.tuer`);
    assert.equal(m.welt.massstab, FELD, id); assert.equal(m.bake.dir, `art/ibiza/in-${id}`);
    const R = reihen(id);
    for (let y = 0; y * 16 < R.length; y++) for (let x = 0; x * 16 < R[0].length; x++) assert.ok(existsSync(new URL(`${m.bake.dir}/base-0-${x}-${y}.webp`, wurzel)), `${id}: Bildstück ${x}-${y} fehlt`);
    if (g) assert.ok(tueren(`park-${k}`)[id], `${id}: Im Erdgeschoss fehlt die Tür hierher`);
  }
  assert.equal(AUSSEN.gebaeude_eingang.leuchtturm, undefined); assert.equal(AUSSEN.raster[LEUCHTTURM[1]][LEUCHTTURM[0]], '=');
});

test('Deckungsgleich mit der Karten-JSON: Größe, Umriss, Türfeld', t => {
  for (const [id, k, g] of ALLE) {
    const [x0, y0, x1, y1] = AUSSEN.orte[k].rechteck, R = reihen(id);
    assert.deepEqual([R[0].length, R.length], [x1 - x0 + 1, y1 - y0 + 1], `${id}: Größe des rechteck`);
    assert.deepEqual(felder(id, (c, x, y) => c !== '#' && anteil(k, x, y) < 0.5), [], `${id}: Felder außerhalb des Umrisses`);
    if (g || k === 'leuchtturm') continue;
    const [ax, ay] = tueren(id).back.felder[0], [tx, ty] = AUSSEN.gebaeude_eingang[k], weit = Math.max(Math.abs(ax + x0 - tx), Math.abs(ay + y0 - ty));
    assert.ok(weit <= (k === 'schmugglergrotte' ? 4 : 1), `${id}: Ausgang ${weit} Felder neben dem Türfeld`); // Grotte: Im Raster der JSON stehen vier Felder Kulissenfront vor dem Umriss
    t.diagnostic(`${id} ${R[0].length} x ${R.length} Felder, Ausgang ${ax},${ay}, Türfeld im Raum ${tx - x0},${ty - y0}`);
  }
});

test('Begehbare Fläche hängt zusammen, an jede Tür und jede Stelle kommt man heran', () => {
  for (const [id] of ALLE) {
    const da = flut(id);
    assert.deepEqual(felder(id, c => '.P'.includes(c)).filter(p => !da.has(p.join())), [], `${id}: abgeschnittene Felder`);
    for (const { name, felder: F } of Object.values(tueren(id))) for (const [x, y] of F) assert.ok(NB.some(([a, b]) => da.has([x + a, y + b].join())), `${id}: Tür ${name} ohne Zugang`);
    for (const art of ['schlange', 'einstieg', 'ausstieg', 'abholung', 'verkauf', 'szene']) for (const [x, y] of stellen(id, art)) assert.ok(da.has([Math.floor(x), Math.floor(y)].join()), `${id}: ${art} ${x},${y} steht nicht auf freiem Boden`);
  }
});

test('Treppe zu den Servicegängen: genau auf dem Feld der JSON, mit deren Namen, nur durch die Kulissentür', t => {
  const mit = [];
  for (const k of Object.keys(HAEUSER)) {
    const id = `park-${k}`, [x0, y0] = AUSSEN.orte[k].rechteck, S = TREPPEN.filter(({ feld: [x, y] }) => anteil(k, x - x0, y - y0) >= 0.5), T = tueren(id)['park-gaenge'];
    if (!S.length) { assert.equal(T, undefined, `${id}: Treppe, die die JSON nicht kennt`); continue; }
    const [x, y] = S[0].feld; mit.push(k);
    assert.deepEqual(T, { name: S[0].name, felder: [[x - x0, y - y0]] }, id);
    const zugang = sperre => { const da = flut(id, sperre); return NB.some(([a, b]) => da.has([x - x0 + a, y - y0 + b].join())); };
    const kulisse = stellen(id, 'kulissentuer').map(p => [Math.floor(p[0]), Math.floor(p[1])]);
    assert.ok(kulisse.length && zugang([]) && !zugang(kulisse), `${id}: Die Treppe liegt nicht hinter der Kulissentür`);
    t.diagnostic(`${id}: Treppe ${x - x0},${y - y0}, Kulissentür ${kulisse.join(' und ')}`);
  }
  assert.deepEqual(mit, ['schmugglergrotte', 'markthalle']);
});

test('Bereiche des Detailbuchs sind Orte mit Namen', () => {
  const soll = {
    'park-schmugglergrotte': 'wartebereich einstieg ausstieg szene-1 szene-2 szene-3 szene-4 szene-5 szene-6 szene-7 wartungssteg technik', 'park-kapitaenskajuete': 'gastraum austernbar kueche spuelkueche abholfenster aufzug',
    'park-kapitaenskajuete-og1': 'dachrestaurant aufzug', 'park-markthalle': 'staende stehtische abholung kueche spuelkueche', 'park-hafenkneipe': 'bar gastraum kueche spuelkueche abholfenster', 'park-schiffskammer': 'regale kasse schaustuecke',
    'park-kontorhaus': 'kontor wartebereich anleger', 'park-rafting-station': 'einstieg wartebereich trockner', 'park-eiskiosk': 'ausgabe kueche kanalkuehlung abholfenster', 'park-info-ha': 'info schatzsuche erste-hilfe',
    'park-info-ha-og1': 'kinderwarteraum', 'park-leuchtturm': 'wartebereich einstieg treppe', 'park-leuchtturm-gondel': 'gondel sprachrohr', 'park-leuchtturm-og1': 'leuchtfeuer ausguck',
  };
  assert.deepEqual(Object.keys(soll).sort(), ALLE.map(a => a[0]).sort());
  for (const [id, l] of Object.entries(soll)) for (const b of l.split(' ')) assert.ok(ORTE[`${id}.${b}`]?.name && ORTE[`${id}.${b}`].teil === id, `${id}.${b} fehlt`);
});

test('Gastronomie: jede Küche mit Warenaufzug, Spüle, Kühlzelle, Müllschleuse und Abholfenster, dazu Theke und Sitzplätze', t => {
  const sitze = { 'park-kapitaenskajuete': 19, 'park-hafenkneipe': 28, 'park-markthalle': 12, 'park-eiskiosk': 2 };
  for (const [id, n] of Object.entries(sitze)) {
    for (const art of ['aufzug', 'spuele', 'kuehlzelle', 'muellschleuse', 'abholung', 'theke']) assert.ok(stellen(id, art).length, `${id}: ${art} fehlt`);
    assert.ok(stellen(id, 'aufzug', 'warenaufzug').length, `${id}: Warenaufzug`);
    assert.equal(stellen(id, 'sitz').length, n, `${id}: Sitzplätze`);
    t.diagnostic(`${id}: ${n} Sitzplätze, ${stellen(id, 'theke').length} Plätze an der Theke`);
  }
  assert.equal(new Set(stellen('park-markthalle', 'verkauf').map(p => p[2])).size, 5, 'fünf Stände mit eigener Ware');
  assert.equal(KARTEN['park-kapitaenskajuete-og1'].welt.frei, true, 'das Dachrestaurant liegt unter freiem Himmel');
  assert.equal(stellen('park-kapitaenskajuete-og1', 'sitz').length, 12);
  assert.ok(stellen('park-kapitaenskajuete', 'einlass').length, 'Kordel vor dem Aufzug (nur auf Einladung)');
  assert.ok(stellen('park-eiskiosk', 'geraet', 'kanalkuehlung').length, 'Kühlung im Kanalwasser');
});

test('Stationen, Information, Shop: Plätze und Ausstattung nach Detailbuch', t => {
  const boot = id => stellen(id, 'boot').map(p => p.slice(2));
  assert.equal(stellen('park-leuchtturm-gondel', 'sitz').length, 40, 'Gondel mit 40 Plätzen');
  assert.deepEqual(boot('park-kontorhaus'), [['hafenrundfahrt', 16]]); assert.deepEqual(boot('park-rafting-station'), [['rundboot', 6]]); assert.deepEqual(boot('park-schmugglergrotte'), [['schmugglerboot', 8]]);
  for (const [id, cm] of [['park-rafting-station', 120], ['park-leuchtturm', 100]]) assert.equal(stellen(id, 'geraet', 'messlatte')[0]?.[3], cm, `${id}: Mindestgröße`);
  for (const id of ['park-kontorhaus', 'park-rafting-station', 'park-schmugglergrotte', 'park-leuchtturm']) assert.ok(stellen(id, 'einstieg').length === 1 && stellen(id, 'schlange').length >= 9, `${id}: Einstieg und Schlange`);
  assert.ok(stellen('park-rafting-station', 'geraet', 'trockner').length && stellen('park-leuchtturm-gondel', 'sprachrohr').length && stellen('park-leuchtturm-og1', 'leuchtfeuer').length);
  assert.equal(stellen('park-info-ha', 'personal', 'info').length, 2, 'zwei Mitarbeiter');
  assert.deepEqual(stellen('park-info-ha', 'gratis').map(p => p[2]).sort(), ['ladekabel', 'pflaster', 'regenponcho', 'sonnencreme']);
  assert.ok(stellen('park-info-ha', 'schatzsuche').length && stellen('park-info-ha', 'liege').length);
  assert.deepEqual([...new Set(stellen('park-schiffskammer', 'verkauf').map(p => p[2]))].sort(), ['modellschiffe', 'muetzen', 'seekarten']);
  t.diagnostic(`Gondel ${stellen('park-leuchtturm-gondel', 'sitz').length} Plätze, Boote 16, 6 und 8, Schlangen ${['kontorhaus', 'rafting-station', 'schmugglergrotte', 'leuchtturm'].map(k => stellen(`park-${k}`, 'schlange').length)}`);
});

test('Schmugglergrotte: Die Fahrlinie der Übergabe ist ein Rundkurs auf dem Wasser, an dem die sieben Szenen der Reihe nach liegen', t => {
  const id = 'park-schmugglergrotte', doc = lies('docs/park/innen-hafen.md');
  const L = doc.split('```fahrlinie\n')[1].split('```')[0].trim().split(/\s+/).map(p => p.split(',').map(Number));
  const bruecke = new Set(stellen(id, 'bruecke').map(p => [Math.floor(p[0]), Math.floor(p[1])].join()));
  assert.equal(new Set(L.map(String)).size, L.length, 'kein Feld doppelt');
  L.forEach(([x, y], i) => {
    const [a, b] = L[(i + 1) % L.length]; assert.equal(Math.abs(a - x) + Math.abs(b - y), 1, `Sprung nach ${x},${y}`);
    for (const [dx, dy] of [[0, 0], ...NB]) assert.ok(zelle(id, x + dx, y + dy) === 'W' || bruecke.has([x + dx, y + dy].join()), `Kanal um ${x},${y} nicht drei Felder breit: ${x + dx},${y + dy}`);
  });
  const nah = ([x, y], [a, b]) => Math.hypot(x + 0.5 - a, y + 0.5 - b);
  assert.ok(nah(L[0], stellen(id, 'einstieg')[0]) < 2.1, 'das erste Feld liegt am Einstieg');
  const halte = [...doc.matchAll(/^\| (\d) \| [^|]+\| `szene-\d` \([^)]+\) \| (\d+) \((\d+),(\d+)\) \|/gm)].map(m => m.slice(1).map(Number));
  assert.deepEqual(halte.map(h => h[0]), [1, 2, 3, 4, 5, 6, 7]);
  halte.forEach(([nr, i, x, y], q) => {
    assert.deepEqual(L[i], [x, y], `Szene ${nr}: Halt`); if (q) assert.ok(i > halte[q - 1][1], `Szene ${nr} kommt nach Szene ${nr - 1}`);
    const [x0, y0, x1, y1] = ORTE[`${id}.szene-${nr}`].rect; assert.ok(x >= x0 && x <= x1 && y >= y0 && y <= y1, `Szene ${nr}: Halt liegt nicht im Bereich`);
  });
  const aus = L.findIndex(p => nah(p, stellen(id, 'ausstieg')[0]) < 2.1); assert.ok(aus > halte[6][1], 'der Ausstieg kommt nach Szene 7');
  assert.equal(stellen(id, 'schiff').length, 2, 'Schiff gegen Zollboot'); assert.ok(stellen(id, 'effekt', 'fontaene').length >= 4 && stellen(id, 'schatz').length === 1 && stellen(id, 'effekt', 'felsspalt').length === 1);
  t.diagnostic(`Fahrlinie ${L.length} Felder = ${Math.round(L.length * FELD)} m, ${felder(id, c => c === 'W').length} Wasserfelder, ${stellen(id, 'figur').length} Figuren`);
});
