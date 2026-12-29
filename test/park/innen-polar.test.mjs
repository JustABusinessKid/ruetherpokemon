// Freizeitpark: Innenräume der Polarlichterwelt (Stufe 8). Gebacken von tools/park/innen_polar.py und innen_polar_halle.py, Übergabe docs/park/innen-polar.md.
// Geprüft wird gegen die Karten-JSON (rechteck, Umriss, Türfeld, Treppen der Servicegänge, Mittellinien der Bahnen), gegen die Innenaufteilung des Auftrags
// (PARK.innen) und gegen die Zahlen des Detailbuchs. Messwerte stehen als Diagnose in der Ausgabe.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { KARTEN } from '../../js/park/karten/index.js';
import { ZUSATZ_ORTE as ORTE } from '../../js/park/orte/index.js';
import { PARK } from '../../js/park/daten.gen.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const J = JSON.parse(readFileSync(join(root, 'tools/park/data/imaginelane-karte.json'), 'utf8'));
const M = 1.28, HALLE = 'park-polarhalle', REST = 'park-forschungsstation', LAGER = ['kuehlzelle', 'muellschleuse', 'aufzug', 'personal'], KUECHE = [...LAGER, 'abholung'];
// Karte -> [Kennung der JSON, verlangte Bereiche, verlangte Arten von Stellen]
const RAEUME = {
  [HALLE]: ['polarhalle', ['spalte', 'lichtung', 'hotelgang', 'flug-station', 'flug-warte', 'flug-ausgang', 'flug-packeis', 'flug-eisbaeren', 'flug-gletscher', 'flug-polarnacht', 'flug-nordlicht',
    'legende', 'legende-warte', 'legende-einstieg', 'legende-ausgang', 'legende-personal', 'eisbar', 'eisbar-einlass', 'eisbar-lager', 'eisbar-kuehlzelle', 'eisbar-spuelkueche', 'eiswand', 'forschungslager',
    'station-bohrkern', 'station-funk', 'station-polarlicht', 'station-spuren', 'eis-station', 'eis-warte', 'eis-ausgang', 'eis-gletscher', 'fahrzeuglift'],
  [...KUECHE, 'einstieg', 'ausstieg', 'einlass', 'schlange', 'geraet', 'mitmachen', 'umhang', 'theke', 'kasse', 'sitz', 'buehne', 'fahrlinie', 'kulissentuer', 'verkauf', 'waerme', 'treff', 'luke']],
  'park-arktisches-cafe': ['arktisches-cafe', ['lounge', 'theke', 'kueche', 'spuelkueche', 'kuehlzelle'], [...KUECHE, 'theke', 'kasse', 'sitz', 'tisch', 'aussicht', 'schlange']],
  'park-arktisstation': ['arktisstation', ['kasse', 'kleidung', 'souvenirs', 'fotos', 'lager'], ['kasse', 'verkauf', 'regal', 'personal']],
  'park-polarimbiss': ['polarimbiss', ['gastraum', 'kueche', 'spuelkueche', 'kuehlzelle', 'personal'], [...KUECHE, 'theke', 'kasse', 'sitz', 'schlange', 'kulissentuer', 'waerme']],
  [REST]: ['forschungsstation', ['gastraum', 'ausgabe'], ['abholung', 'speiseaufzug', 'personal', 'theke', 'kasse', 'sitz', 'tisch', 'schlange']],
  [`${REST}-ug`]: ['forschungsstation', ['kueche', 'spuelkueche', 'kuehlzelle'], [...LAGER, 'speiseaufzug', 'geraet']],
  [`${REST}-og1`]: ['forschungsstation', ['messe'], ['sitz', 'tisch', 'buffet', 'personal']],
  [`${REST}-og2`]: ['forschungsstation', ['observatorium'], ['sitz', 'tisch', 'aussicht', 'personal']],
  'park-info-po': ['info-po', ['info', 'kinderwarteraum', 'erste-hilfe', 'kinderwagen'], ['theke', 'personal', 'gratis', 'sitz', 'liege', 'geraet', 'regal', 'snacks', 'kinderwagen', 'bildschirm']],
};
const OBEN = { [`${REST}-og1`]: REST, [`${REST}-og2`]: `${REST}-og1`, [`${REST}-ug`]: REST };        // Geschoss -> Geschoss, aus dem man kommt
const BEGEHBAR = new Set('.,:_=+P');
const raster = id => KARTEN[id].layouts[0].map;
const ursprung = id => J.aussen.orte[RAEUME[id][0]].rechteck;
const imVieleck = (px, py, P) => P.reduce((c, [x1, y1], i) => { const [x2, y2] = P[(i + 1) % P.length]; return (y1 > py) !== (y2 > py) && px < (x2 - x1) * (py - y1) / (y2 - y1) + x1 ? !c : c; }, false);
const stellen = (id, art) => Object.values(ORTE).filter(O => O.map === id).flatMap(O => O.spots[art] || []);
const imBereich = (id, b, art) => { const [x0, y0, x1, y1] = ORTE[`${id}.${b}`].rect; return stellen(id, art).filter(([x, y]) => x >= x0 && x < x1 + 1 && y >= y0 && y < y1 + 1); };
const felder = (id, ch) => raster(id).flatMap((r, y) => [...r].flatMap((c, x) => (c === ch ? [[x, y]] : [])));
const tuerNach = (id, ziel) => Object.entries(KARTEN[id].legend).filter(([, D]) => D.enter === ziel).flatMap(([c, D]) => felder(id, c).map(f => [...f, D.name]));
const erreichbar = (id, sperre = () => false) => {
  const R = raster(id), [gx, gy] = KARTEN[id].layouts[0].gate, da = new Set([`${gx},${gy}`]), q = [[gx, gy]];
  while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = `${X},${Y}`; if (!da.has(k) && BEGEHBAR.has(R[Y]?.[X]) && !sperre(X, Y)) { da.add(k); q.push([X, Y]); } } }
  return da;
};
const feld = ([x, y]) => [Math.floor(x), Math.floor(y)];
const frei = (id, x, y) => BEGEHBAR.has(raster(id)[y]?.[x]);
const freiIn = (id, b) => { const [x0, y0, x1, y1] = ORTE[`${id}.${b}`].rect, L = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (frei(id, x, y)) L.push([x, y]); return L; };
const flaeche = (id, b) => { const [x0, y0, x1, y1] = ORTE[`${id}.${b}`].rect, R = raster(id); let n = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) n += BEGEHBAR.has(R[y][x]); return n * M * M; };

test('jede Karte lädt: Größe wie das rechteck der JSON, begehbar nur im Umriss, Maßstab, Bilder da, niemand eingebacken', t => {
  for (const [id, [kennung]] of Object.entries(RAEUME)) {
    const m = KARTEN[id]; assert.ok(m, `${id}: nicht eingetragen`);
    const o = J.aussen.orte[kennung], [x0, y0, x1, y1] = o.rechteck, R = raster(id), P = o.umriss_meter.map(([a, b]) => [a / M - x0, b / M - y0]);
    assert.deepEqual([R[0].length, R.length], [x1 - x0 + 1, y1 - y0 + 1], `${id}: Größe`);
    assert.equal(m.welt.massstab, M, `${id}: Maßstab`);
    // Ein Feld gehört zum Gebäude, wenn mindestens die Hälfte im Umriss liegt; Türfelder der JSON und der Treppenkopf am Imbiss (dort steht die Treppe der JSON) dürfen daneben liegen
    const drin = (x, y) => { let n = 0; for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) n += imVieleck(x + (a + 0.5) / 6, y + (b + 0.5) / 6, P); return n >= 18; };
    const draussen = R.flatMap((r, y) => [...r].flatMap((c, x) => (c !== '#' && !m.legend[c] && !drin(x, y) ? [[x, y]] : [])));
    assert.deepEqual(draussen, id === 'park-polarimbiss' ? [[9, 6]] : [], `${id}: begehbare Felder oder Möbel außerhalb des Umrisses`);
    assert.equal(m.bake.dir, `art/park/karte-${id}`);
    const bilder = readdirSync(join(root, m.bake.dir));
    assert.equal(bilder.filter(f => f.startsWith('base-0-')).length, Math.ceil(R[0].length / 16) * Math.ceil(R.length / 16), `${id}: Bildstücke`);
    assert.equal(stellen(id, 'belegt').length, 0, `${id}: im Bild sitzt schon jemand`);
    t.diagnostic(`${id}: ${R[0].length} x ${R.length} Felder, ${R.reduce((n, r) => n + [...r].filter(c => BEGEHBAR.has(c)).length, 0)} begehbar`);
  }
});

test('Ausgang und welt.tuer am Türfeld der JSON; Treppen und Lift der Servicegänge auf ihrem umgerechneten Feld hinter einer Kulissentür', () => {
  for (const id of Object.keys(RAEUME)) {
    const m = KARTEN[id], [x0, y0] = ursprung(id), [ax, ay] = J.aussen.gebaeude_eingang[RAEUME[id][0]], aus = felder(id, 'x');
    assert.equal(aus.length, 1, `${id}: genau ein Ausgang`);
    if (OBEN[id]) { assert.equal(m.legend.x.enter, OBEN[id]); assert.equal(m.welt.tuer, undefined); assert.equal(tuerNach(id, 'park-gaenge').length, 0); continue; }
    assert.equal(m.legend.x.enter, 'back');
    assert.deepEqual(aus[0], [ax - x0, ay - y0], `${id}: Ausgang liegt nicht auf dem Türfeld der JSON`);
    assert.deepEqual(m.welt.tuer, { karte: 'park', at: [ax, ay] }, `${id}: welt.tuer`);
    const [, , x1, y1] = ursprung(id), soll = J.innen.servicegaenge.tueren.filter(({ feld: [x, y] }) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
    assert.deepEqual(tuerNach(id, 'park-gaenge').sort(), soll.map(s => [s.feld[0] - x0, s.feld[1] - y0, s.name]).sort(), `${id}: Türen zu park-gaenge`);
    for (const s of soll) {
      const x = s.feld[0] - x0 + 0.5, y = s.feld[1] - y0 + 0.5;
      const O = Object.values(ORTE).find(o => o.map === id && o.tags.includes('servicegang') && x >= o.rect[0] && x < o.rect[2] + 1 && y >= o.rect[1] && y < o.rect[3] + 1);
      assert.ok(O?.spots.tuer?.some(p => p[2] === 'park-gaenge') && O.spots.kulissentuer?.length, `${id}: ${s.name} liegt nicht in einem Personalbereich mit Kulissentür`);
    }
  }
  assert.deepEqual([HALLE, 'park-polarimbiss'].map(id => tuerNach(id, 'park-gaenge').length), [2, 1]);
});

test('begehbare Fläche hängt zusammen, jede Tür ist erreichbar, jede Stelle liegt an einem begehbaren Feld', () => {
  for (const id of Object.keys(RAEUME)) {
    const R = raster(id), da = erreichbar(id), ab = [];
    R.forEach((r, y) => [...r].forEach((c, x) => {
      if (BEGEHBAR.has(c)) { if (!da.has(`${x},${y}`)) ab.push([x, y]); }
      else if (KARTEN[id].legend[c]) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => da.has(`${x + a},${y + b}`)), `${id}: Tür ${c} bei ${x},${y}`);
    }));
    assert.deepEqual(ab, [], `${id}: abgeschnittene Felder`);
    for (const [oid, O] of Object.entries(ORTE)) if (O.map === id) for (const [art, L] of Object.entries(O.spots)) for (const [x, y] of L)
      assert.ok([-1, 0, 1].some(a => [-1, 0, 1].some(b => da.has(`${Math.floor(x) + a},${Math.floor(y) + b}`))), `${oid}: ${art} bei ${x},${y}`);
  }
});

test('Schlangen laufen Feld für Feld über freien Boden, über keinem Möbel hängt ein Heizstrahler, kein Sitz steht im Gang', t => {
  for (const id of Object.keys(RAEUME)) {
    for (const [oid, O] of Object.entries(ORTE)) if (O.map === id && O.spots.schlange) {
      const L = O.spots.schlange.map(feld);
      L.forEach(([x, y], i) => { assert.ok(frei(id, x, y), `${oid}: Schlange steht bei ${x},${y} auf keinem freien Feld`); if (i) assert.ok(Math.hypot(x - L[i - 1][0], y - L[i - 1][1]) <= 4, `${oid}: Schlange springt von ${L[i - 1]} nach ${x},${y}`); });
    }
    for (const p of stellen(id, 'waerme')) { const [x, y] = feld(p); assert.notEqual(raster(id)[y - 1][x], 'H', `${id}: Heizstrahler ${x},${y} hängt vor einem Möbel`); }
  }
  for (const id of Object.keys(RAEUME).filter(i => i.startsWith(REST) || i === 'park-polarimbiss')) {
    const S = stellen(id, 'sitz'); if (!S.length) continue;
    assert.equal(S.filter(p => frei(id, ...feld(p))).length, 0, `${id}: Sitzplätze auf dem Gang`);
    const eng = Math.min(...S.flatMap((p, i) => S.slice(0, i).map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))));
    assert.ok(eng >= 0.48, `${id}: Sitze stehen ${eng.toFixed(2)} Felder auseinander`);
    t.diagnostic(`${id}: ${S.length} Sitzplätze, keiner im Gang, engster Abstand ${(eng * M).toFixed(2)} m, ${raster(id).reduce((n, r) => n + [...r].filter(c => BEGEHBAR.has(c)).length, 0)} freie Felder`);
  }
});

test('Küchen: Kühlzelle und Spülküche sind begehbare Räume, die Kühlzelle hat genau eine Tür, die Müllschleuse liegt in der Küche', t => {
  for (const [id, kueche, tuer] of [['park-arktisches-cafe', 'kueche', [4, 5]], ['park-polarimbiss', 'kueche', [4, 3]], [`${REST}-ug`, 'kueche', [9, 9]], [HALLE, 'eisbar-lager', [81, 31]]]) {
    const vor = id === HALLE ? 'eisbar-' : '', k = freiIn(id, `${vor}kuehlzelle`).filter(f => f.join() !== tuer.join()), s = freiIn(id, `${vor}spuelkueche`);
    assert.ok(k.length >= 2 && s.length >= 2, `${id}: Kühlzelle ${k.length}, Spülküche ${s.length} freie Felder`);
    const zu = erreichbar(id, (x, y) => x === tuer[0] && y === tuer[1]);
    assert.ok(k.every(f => !zu.has(f.join())), `${id}: Die Kühlzelle ist nicht nur durch ihre Tür zu erreichen`);
    assert.ok(k.every(f => erreichbar(id).has(f.join())), `${id}: Kühlzelle nicht erreichbar`);
    const [a, b, c, d] = ORTE[`${id}.${kueche}`].rect;
    for (const p of stellen(id, 'muellschleuse')) assert.ok(p[0] >= a && p[0] < c + 1 && p[1] >= b && p[1] < d + 1, `${id}: Müllschleuse außerhalb der Küche`);
    assert.ok(imBereich(id, `${vor}spuelkueche`, 'geraet').some(p => p[2] === 'spuele'), `${id}: Spülküche ohne Spüle`);
    t.diagnostic(`${id}: Kühlzelle ${k.length} freie Felder (${(k.length * M * M).toFixed(1)} m²), Spülküche ${s.length} (${(s.length * M * M).toFixed(1)} m²)`);
  }
});

test('Bereiche und Stellen des Detailbuchs sind da', () => {
  for (const [id, [, bereiche, arten]] of Object.entries(RAEUME)) {
    assert.ok(ORTE[id], `${id}: Ort der Karte`);
    for (const b of bereiche) assert.ok(ORTE[`${id}.${b}`]?.name && ORTE[`${id}.${b}`].teil === id, `${id}: Bereich ${b} fehlt`);
    for (const a of arten) assert.ok(stellen(id, a).length, `${id}: keine Stelle ${a}`);
  }
});

test('Halle: die vier Kästen der Innenaufteilung liegen, wo der Auftrag sie hat, und sind bis auf ihre Eingänge abgegrenzt', t => {
  const [x0, y0] = ursprung(HALLE), R = raster(HALLE);
  for (const [name, ort, zu] of [['Eiswand · Kletterpark', 'eiswand', true], ['Forschungslager', 'forschungslager', false], ['Eisbar', 'eisbar', true], ['Die Legende des Nordlichts · Dark Ride', 'legende', true]]) {
    const k = PARK.innen.find(i => i.name === name), [a, b, c, d] = ORTE[`${HALLE}.${ort}`].rect;
    const soll = [(k.at[0] - k.b / 2) / M - x0, (k.at[1] - k.t / 2) / M - y0, (k.at[0] + k.b / 2) / M - x0, (k.at[1] + k.t / 2) / M - y0];
    [a, b, c + 1, d + 1].forEach((v, i) => assert.ok(Math.abs(v - soll[i]) <= 0.5 + 1e-9, `${name}: Kante ${i} bei ${v}, Auftrag ${soll[i].toFixed(2)}`));
    t.diagnostic(`${name}: ${((c - a + 1) * M).toFixed(1)} x ${((d - b + 1) * M).toFixed(1)} m (Auftrag ${k.b} x ${k.t} m)`);
    if (!zu) continue;
    let offen = 0; for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) if ((x === a || x === c || y === b || y === d) && BEGEHBAR.has(R[y][x])) offen++;
    assert.ok(offen >= 1 && offen <= 5, `${name}: ${offen} offene Randfelder`);
  }
});

test('Halle: Bahnen auf den Mittellinien der JSON (bis 3 m festes Gleis, darüber Deck-Ebene über begehbarem Eis), Bahnsteige direkt daran', t => {
  const [x0, y0] = ursprung(HALLE), R = raster(HALLE), da = erreichbar(HALLE);
  for (const [bid, ort] of [['bahn-eis', 'eis-station'], ['bahn-flug', 'flug-station']]) {
    const L = J.bahnen.find(b => b.id === bid).mittellinie.map(([x, y, h]) => [x / M - x0, y / M - y0, h]);
    for (const [x, y] of L) assert.ok(R[Math.floor(y)]?.[Math.floor(x)], `${bid}: ${x},${y} liegt außerhalb der Halle`);
    const unten = L.filter(p => p[2] <= 3), oben = L.filter(p => p[2] > 3), frei = p => BEGEHBAR.has(R[Math.floor(p[1])][Math.floor(p[0])]);
    assert.equal(unten.filter(frei).length, 0, `${bid}: auf dem Gleis am Boden kann man laufen`);
    const drunter = oben.filter(p => da.has(`${Math.floor(p[0])},${Math.floor(p[1])}`)).length;
    assert.ok(drunter > oben.length / 2, `${bid}: unter der hohen Strecke ist kaum etwas begehbar`);
    const [a, b, c, d] = ORTE[`${HALLE}.${ort}`].rect, ein = stellen(HALLE, 'einstieg').filter(p => p[2] === bid);
    assert.ok(ein.length >= 4 && ein.every(([x, y]) => x >= a && x < c + 1 && y >= b && y < d + 1), `${bid}: Einstieg liegt in der Station`);
    for (const [x, y] of ein) assert.ok(Math.min(...L.map(p => Math.hypot(p[0] - x, p[1] - y))) < 2.5, `${bid}: Einstieg ${x},${y} liegt nicht am Gleis`);
    t.diagnostic(`${bid}: ${unten.length} Punkte am Boden, ${oben.length} auf der Deck-Ebene, davon ${drunter} über begehbarem Boden`);
  }
  assert.ok(KARTEN[HALLE].bake.top[0].length > 10, 'die Deck-Ebene hat Bilder');
});

test('Halle: „Durch das Eis“ hat Einlass und Ausgang getrennt, beide ohne Weg über das Gleis; jeder Ausgang führt an einem Stand vorbei', t => {
  const [x0, y0] = ursprung(HALLE), H = new Map(), L = J.bahnen.find(b => b.id === 'bahn-eis').mittellinie.map(([x, y, h]) => [x / M - x0, y / M - y0, h]);
  L.forEach((p, i) => { const q = L[(i + 1) % L.length]; for (let k = 0; k <= 16; k++) { const f = feld([p[0] + (q[0] - p[0]) * k / 16, p[1] + (q[1] - p[1]) * k / 16]).join(), h = p[2] + (q[2] - p[2]) * k / 16; H.set(f, Math.min(H.get(f) ?? 99, h)); } });
  const ein = stellen(HALLE, 'einstieg').filter(p => p[2] === 'bahn-eis').map(feld), aus = stellen(HALLE, 'ausstieg').filter(p => p[2] === 'bahn-eis').map(feld), an = (da, F) => F.every(f => da.has(f.join()));
  const ohneUnterfuehrung = erreichbar(HALLE, (x, y) => (H.get(`${x},${y}`) ?? 99) <= 7.2);
  assert.ok(an(ohneUnterfuehrung, ein) && an(ohneUnterfuehrung, freiIn(HALLE, 'eis-warte')), 'Wartebereich und Einstieg hängen an einem Weg unter der Strecke');
  assert.ok(aus.every(f => !ohneUnterfuehrung.has(f.join())), 'Ausstieg liegt nicht in der Schleife');
  const S = stellen(HALLE, 'einlass').map(feld).find(([x, y]) => y === 80), ohneSchranke = erreichbar(HALLE, (x, y) => y === 80 && x >= 4 && x <= 5);
  assert.ok(S && an(ohneSchranke, aus), 'Der Ausgang führt durch den Einlass');
  const weg = [...H].filter(([f, h]) => { const [x, y] = f.split(',').map(Number); return h > 3 && y === 76 && x >= 20 && x <= 25 && frei(HALLE, x, y); });
  assert.ok(weg.length >= 1 && weg.every(([, h]) => h > 3));
  t.diagnostic(`Durch das Eis: Einlass ${S}, Ausgang unter der Strecke bei ${weg.map(([f, h]) => `${f} (${h.toFixed(1)} m)`).join(', ')}`);
  for (const b of ['flug-ausgang', 'legende-ausgang', 'eis-ausgang']) assert.ok(imBereich(HALLE, b, 'verkauf').length + imBereich(HALLE, b, 'kasse').length >= 2, `${b}: kein Stand am Ausgang`);
  const vorbei = erreichbar(HALLE, (x, y) => (x >= 41 && x <= 44 && y >= 15 && y <= 17) || (y === 18 && x >= 39 && x <= 40));
  assert.ok(erreichbar(HALLE).has('39,17') && !vorbei.has('39,17'), 'Vom Ausgang der Legende kommt man am Stand vorbei, ohne ihn zu passieren');
});

test('Halle: In der Themenfahrt sieht man die Szenen in der Reihenfolge des Detailbuchs', t => {
  const R = raster(HALLE), L = stellen(HALLE, 'fahrlinie').sort((a, b) => a[2] - b[2]), B = Object.fromEntries(stellen(HALLE, 'buehne').map(p => [p[2], p]));
  const sicht = ([ax, ay], [bx, by]) => { const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 12); for (let k = 0; k <= n; k++) if (R[Math.floor(ay + (by - ay) * k / n)][Math.floor(ax + (bx - ax) * k / n)] === '#') return false; return true; };
  const folge = [];
  L.forEach(([x, y], i) => { const [u, v] = L[(i + 1) % L.length], n = Math.abs(u - x) + Math.abs(v - y);
    for (let k = 0; k <= n; k++) { const p = [x + (u - x) * k / n, y + (v - y) * k / n];
      for (const [s, b] of Object.entries(B)) if (!folge.includes(s) && Math.hypot(b[0] - p[0], b[1] - p[1]) <= 9 && sicht(p, b)) folge.push(s); } });
  assert.deepEqual(folge, [1, 2, 3, 4, 5, 6].map(n => `szene-${n}`));
  t.diagnostic(`Szenen in Fahrtrichtung: ${folge.join(', ')}`);
});

test('Halle: Themenfahrt mit geschlossener Fahrlinie und sechs Szenen, vier Mitmachstationen, Kletterpark, Eisbar', t => {
  const R = raster(HALLE), L = stellen(HALLE, 'fahrlinie').sort((a, b) => a[2] - b[2]);
  assert.equal(L.length, 5);
  L.forEach(([x, y], i) => { const [u, v] = L[(i + 1) % L.length]; assert.ok(x === u || y === v, 'Fahrlinie läuft gerade');
    for (let k = 0, n = Math.abs(u - x) + Math.abs(v - y); k <= n; k++) assert.ok(BEGEHBAR.has(R[Math.floor(y + (v - y) * k / n)][Math.floor(x + (u - x) * k / n)]), `Fahrlinie bei ${x},${y} ist verstellt`); });
  const szenen = Object.values(ORTE).filter(O => O.map === HALLE && O.kind === 'szene');
  assert.deepEqual(szenen.map(O => O.name.split(': ')[1]), ['Dorf im Schnee', 'Großmutter erzählt am Feuer', 'Der Fuchs schlägt Funken', 'Reiter am Himmel', 'Forscher erklären die Sonne', 'Finale unter dem Licht']);
  assert.deepEqual(stellen(HALLE, 'buehne').map(p => p[2]).sort(), [1, 2, 3, 4, 5, 6].map(n => `szene-${n}`));
  const mach = stellen(HALLE, 'mitmachen').map(p => p[2]);
  assert.ok(mach.includes('bohrkern') && mach.includes('funk') && mach.includes('polarlicht') && mach.filter(m => m.startsWith('spur-')).length === 4, `Mitmachstationen: ${mach}`);
  const kletter = imBereich(HALLE, 'eiswand', 'geraet').map(p => p[2]), n = a => kletter.filter(k => k === a).length;
  assert.ok(n('haengebruecke') / 2 === 6 && n('rutsche') === 3 && n('kletterwand') >= 4 && n('kletternetz') === 3, `Eiswand: ${kletter}`);
  for (const p of stellen(HALLE, 'geraet').filter(p => p[2] === 'haengebruecke')) assert.equal(R[Math.floor(p[1])][Math.floor(p[0])], '#', `Hängebrücke endet bei ${p} auf keinem Turm`);
  for (const p of stellen(HALLE, 'geraet').filter(p => p[2] === 'rutsche')) { // das Möbelstück der Rutsche stößt mit einer ganzen Feldkante an einen Turm
    const [x, y] = feld(p), F = [[x, y]]; for (const [a, b] of [[-1, 0], [0, -1]]) for (let k = 1; R[y + b * k][x + a * k] === 'H'; k++) F.push([x + a * k, y + b * k]);
    assert.ok(F.some(([u, v]) => R[v][u - 1] === '#' || R[v][u + 1] === '#'), `Rutsche ${p} hängt an keinem Turm`);
  }
  const [hx, hy] = ursprung(HALLE), flug = J.bahnen.find(b => b.id === 'bahn-flug').mittellinie.map(([x, y]) => [x / M - hx, y / M - hy]);
  const abstand = ([x, y]) => Math.min(...flug.map((a, i) => { const b = flug[(i + 1) % flug.length], u = b[0] - a[0], v = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v || 1))); return Math.hypot(a[0] + u * k - x, a[1] + v * k - y); }));
  for (const p of [...imBereich(HALLE, 'eisbar', 'sitz'), ...imBereich(HALLE, 'eisbar', 'geraet').filter(p => p[2] === 'eisskulptur')]) assert.ok(abstand(p) > 0.75, `Eisbar: ${p} liegt unter der Strecke des Flugs`);
  const bar = imBereich(HALLE, 'eisbar', 'sitz').length;
  assert.equal(bar, 21); assert.equal(stellen(HALLE, 'umhang').length, 4);
  t.diagnostic(`Eiswand: ${n('haengebruecke') / 2} Hängebrücken, ${n('rutsche')} Rutschen, ${n('kletternetz')} Netze, ${n('iglu')} Iglus; Eisbar: ${bar} Sitzplätze (20 an Tischen, der Eisthron)`);
});

test('Zählungen: Wartebereich für 400, Sitzplätze der Betriebe, zwei Mitarbeiter je Infopunkt (Messwerte)', t => {
  const m2 = flaeche(HALLE, 'flug-warte'), eis = flaeche(HALLE, 'eis-warte'), leg = flaeche(HALLE, 'legende-warte');
  assert.ok(400 / m2 <= 1.5, `Flug über die Arktis: ${m2.toFixed(0)} m² freie Wartefläche, 400 Personen stehen zu dicht (höchstens 1,5 je m²)`);
  assert.ok(imBereich(HALLE, 'flug-warte', 'waerme').length >= 8 && imBereich(HALLE, 'eis-warte', 'waerme').length >= 3 && imBereich(HALLE, 'legende-warte', 'waerme').length >= 2, 'Wartebereiche sind beheizt');
  for (const [b, L] of [['flug-warte', ['seekarte', 'logbuch', 'messgeraet', 'funkgeraet', 'seismograf']], ['legende-warte', ['wandkarte', 'logbuch', 'messgeraet', 'seismograf']], ['eis-warte', ['wandkarte', 'seekarte', 'logbuch', 'messgeraet', 'funkgeraet', 'seismograf']]]) {
    const was = new Set(imBereich(HALLE, b, 'geraet').map(p => p[2])); for (const g of L) assert.ok(was.has(g), `${b} ohne ${g}`);
  }
  t.diagnostic(`Flug über die Arktis: ${m2.toFixed(0)} m² freie Wartefläche, bei 400 Personen ${(400 / m2).toFixed(2)} je m²; Durch das Eis ${eis.toFixed(0)} m², Die Legende des Nordlichts ${leg.toFixed(0)} m²`);
  const sitz = id => stellen(id, 'sitz').length, rest = [REST, `${REST}-og1`, `${REST}-og2`].map(sitz);
  assert.deepEqual(rest, [42, 62, 56], 'Forschungsstation: Plätze je Ebene'); assert.equal(rest.reduce((a, b) => a + b), 160, 'Forschungsstation: 160 Plätze (Detailbuch D)');
  t.diagnostic(`Restaurant Forschungsstation: ${rest.join(' + ')} = ${rest.reduce((a, b) => a + b)} Plätze`);
  assert.equal(sitz('park-polarimbiss'), 8); assert.equal(sitz('park-arktisches-cafe'), 17);
  t.diagnostic(`Polarimbiss: ${sitz('park-polarimbiss')} Sitzplätze; Arktisches Café: ${sitz('park-arktisches-cafe')}`);
  assert.equal(stellen('park-info-po', 'personal').filter(p => p[2] === 'info').length, 2);
  for (const bahn of ['flug-station', 'eis-station']) assert.ok(imBereich(HALLE, bahn, 'personal').length >= 2, `${bahn}: Personal`);
  const rollen = new Set(stellen(HALLE, 'personal').map(p => p[2])); for (const r of ['bedienung', 'einweisung', 'abfertigung', 'aufsicht']) assert.ok(rollen.has(r), `Personalplatz ${r}`);
});

test('Infopunkt und Shop: Kinderwarteraum als eigener Raum mit Spielzeug, Snacks und freiem Bildschirm, Kinderwagenparkplatz; Fotowände frei zugänglich', t => {
  const id = 'park-info-po', raum = freiIn(id, 'kinderwarteraum').filter(f => f.join() !== '6,7'), zu = erreichbar(id, (x, y) => x === 6 && y === 7);
  assert.ok(raum.length >= 5 && raum.every(f => !zu.has(f.join())), 'Der Kinderwarteraum hat außer der Tür 6/7 noch eine Öffnung');
  assert.equal(stellen(id, 'snacks').length, 1); assert.equal(stellen(id, 'kinderwagen').length, 3);
  const was = new Set(imBereich(id, 'kinderwarteraum', 'geraet').map(p => p[2])); assert.ok(was.has('spielecke') && was.has('basteltisch'), [...was].join());
  for (const p of stellen(id, 'bildschirm')) assert.ok(frei(id, ...feld([p[5], p[6]])), 'Vor dem Bildschirm steht ein Möbel');
  t.diagnostic(`Kinderwarteraum: ${raum.length} freie Felder (${(raum.length * M * M).toFixed(1)} m²), 3 Kinderwagenplätze`);
  const fotos = stellen('park-arktisstation', 'regal').filter(p => p[2] === 'polarlichtfotos'); assert.equal(fotos.length, 3);
  for (const p of fotos) assert.ok(frei('park-arktisstation', ...feld(p)), `Fotowand ${p} ist verstellt`);
});

test('Verbindungen: Hotelgang, Treppen im Restaurant auf demselben Feld, Luke der Eishöhle begehbar', t => {
  const [x0, y0] = ursprung(HALLE), hotel = tuerNach(HALLE, 'park-polarhotel');
  assert.deepEqual(hotel.map(h => h.slice(0, 2)), [[82, 0]]);
  t.diagnostic(`Tür zum Hotel: Feld ${hotel[0][0]}/${hotel[0][1]} der Halle, außen ${x0 + hotel[0][0]}/${y0 + hotel[0][1]}`);
  for (const [o, u] of Object.entries(OBEN)) assert.deepEqual(tuerNach(u, o).map(f => f.slice(0, 2)), felder(o, 'x'), `${u} <-> ${o}: die Treppe liegt auf beiden Ebenen auf demselben Feld`);
  const u = J.unterkuenfte.find(n => n.name === 'Eishöhle').meter, [lx, ly] = stellen(HALLE, 'luke')[0];
  const da = erreichbar(HALLE), luke = KARTEN[HALLE].legend[raster(HALLE)[Math.floor(ly)][Math.floor(lx)]];
  assert.ok(luke?.enter === 'park-u-eishoehle' && luke.getarnt === true, 'die Luke führt in die Eishöhle');
  assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => da.has(`${Math.floor(lx) + a},${Math.floor(ly) + b}`)) && Math.hypot(lx - (u[0] / M - x0), ly - (u[1] / M - y0)) < 6, `Luke ${lx},${ly} liegt nicht über der Eishöhle`);
});
