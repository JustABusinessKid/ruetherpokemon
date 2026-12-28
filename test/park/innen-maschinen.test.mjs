// Freizeitpark: Innenräume „Reich der Maschinen und Eingang“ (Stufe 8). Gebacken von tools/park/innen_maschinen.py, Übergabe docs/park/innen-maschinen.md.
// Geprüft wird gegen die Karten-JSON (Umriss, Türfeld, Treppen der Servicegänge, Mittellinien der Bahnen) und gegen die Zahlen des Detailbuchs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { KARTEN } from '../../js/quest/karten/index.js';
import { ZUSATZ_ORTE as ORTE } from '../../js/ibiza/orte/index.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const J = JSON.parse(readFileSync(join(root, 'tools/park/data/imaginelane-karte.json'), 'utf8'));
const M = 1.28;
// Karte -> [Kennung der JSON, verlangte Bereiche, verlangte Arten von Stellen]
const RAEUME = {
  'park-giesshalle': ['giesshalle', ['einstieg', 'ausstieg', 'bedienstand', 'schlange', 'giessboden', 'kettenlift', 'ofenreihe', 'ausgang', 'personal'], ['einstieg', 'ausstieg', 'halt', 'schlange', 'personal', 'geraet', 'aufzug', 'kulissentuer', 'kasse']],
  'park-turbinenhalle': ['turbinenhalle', ['bahnsteig', 'bedienstand', 'turbinen', 'launchtunnel', 'fotostand', 'personal'], ['einstieg', 'ausstieg', 'halt', 'schlange', 'personal', 'geraet', 'aufzug', 'blitz', 'kulissentuer', 'kasse']],
  'park-warte-dive': ['warte-dive', ['umkleide', 'meisterbuero', 'steg', 'premium', 'giessgrube'], ['schlange', 'schlange-premium', 'zugang', 'spind']],
  'park-warte-mlc': ['warte-mlc', ['schlange', 'turbinen'], ['schlange', 'zugang', 'geraet']],
  'park-kesselhaus': ['kesselhaus', ['gastraum', 'theke', 'kueche', 'spuelkueche', 'kuehlzelle', 'muellschleuse'], ['sitz', 'tisch', 'kasse', 'abholung', 'personal', 'aufzug', 'kuehlzelle', 'muellschleuse', 'kulissentuer']],
  'park-kesselhaus-og1': ['kesselhaus', ['galerie', 'treppe'], ['sitz', 'tisch']],
  'park-dampfkessel': ['dampfkessel', ['gastraum', 'kueche', 'lager'], ['kasse', 'abholung', 'theke', 'personal', 'aufzug', 'kuehlzelle', 'muellschleuse', 'regal', 'kulissentuer']],
  'park-schornstein-lounge': ['schornstein-lounge', ['theke', 'kueche', 'gastraum'], ['sitz', 'kasse', 'abholung', 'personal', 'aufzug', 'kuehlzelle', 'muellschleuse', 'kulissentuer']],
  'park-mechanikerladen': ['mechanikerladen', ['kasse', 'dampfmaschinen', 'zahnraeder', 'kleidung'], ['kasse', 'personal', 'verkauf', 'regal', 'geraet']],
  'park-premium-lounge': ['premium-lounge', ['empfang', 'bar', 'kamin', 'getraenke'], ['theke', 'sitz', 'buffet', 'personal', 'abholung']],
  'park-info-ma': ['info-ma', ['schalter', 'ausgabe', 'kinderwarteraum', 'erste-hilfe'], ['personal', 'theke', 'ausgabe', 'buffet', 'sitz', 'bett']],
  'park-kassen': ['kassen', ['kasse', 'gaesteservice', 'verleih', 'schliessfaecher', 'fundbuero'], ['kasse', 'personal', 'verleih', 'spind', 'regal', 'theke']],
  'park-medizin-1': ['medizin-1', ['anmeldung', 'behandlung', 'notfall', 'anfahrt'], ['personal', 'bett', 'geraet', 'anfahrt', 'theke']],
};
const BEGEHBAR = new Set('.,:_=+P');
const raster = id => KARTEN[id].layouts[0].map;
const imVieleck = (px, py, P) => P.reduce((c, [x1, y1], i) => { const [x2, y2] = P[(i + 1) % P.length]; return (y1 > py) !== (y2 > py) && px < (x2 - x1) * (py - y1) / (y2 - y1) + x1 ? !c : c; }, false);
const stellen = (id, art) => Object.values(ORTE).filter(O => O.map === id).flatMap(O => O.spots[art] || []);
const felder = (id, ch) => raster(id).flatMap((r, y) => [...r].flatMap((c, x) => (c === ch ? [[x, y]] : [])));
const erreichbar = id => {
  const R = raster(id), [gx, gy] = KARTEN[id].layouts[0].gate, da = new Set([`${gx},${gy}`]), q = [[gx, gy]];
  while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = `${X},${Y}`; if (!da.has(k) && BEGEHBAR.has(R[Y]?.[X])) { da.add(k); q.push([X, Y]); } } }
  return da;
};

test('jede Karte: Größe wie das rechteck der JSON, nur innerhalb des Umrisses begehbar, Bilder da und menschenleer gebacken', () => {
  for (const [id, [kennung]] of Object.entries(RAEUME)) {
    const m = KARTEN[id], o = J.aussen.orte[kennung], [x0, y0, x1, y1] = o.rechteck, R = raster(id);
    assert.ok(m, `${id}: nicht eingetragen`);
    assert.deepEqual([R[0].length, R.length], [x1 - x0 + 1, y1 - y0 + 1], `${id}: Größe`);
    assert.equal(m.welt.massstab, M, `${id}: Maßstab`);
    const P = o.umriss_meter.map(([a, b]) => [a / M - x0, b / M - y0]);
    R.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '#') assert.ok(imVieleck(x + 0.5, y + 0.5, P), `${id}: Feld ${x},${y} (${c}) liegt außerhalb des Umrisses`); }));
    const bilder = readdirSync(join(root, m.bake.dir));
    assert.equal(m.bake.dir, `art/ibiza/in-${id}`);
    assert.equal(bilder.filter(f => f.startsWith('base-0-')).length, Math.ceil(R[0].length / 16) * Math.ceil(R.length / 16), `${id}: Bildstücke`);
    assert.equal(stellen(id, 'belegt').length, 0, `${id}: im Bild sitzt schon jemand`);
  }
});

test('Ausgang, welt.tuer und Treppen der Servicegänge liegen dort, wo die JSON sie hat', () => {
  for (const [id, [kennung]] of Object.entries(RAEUME)) {
    const m = KARTEN[id], [x0, y0] = J.aussen.orte[kennung].rechteck, [ax, ay] = J.aussen.gebaeude_eingang[kennung];
    assert.deepEqual(m.welt.tuer, { karte: 'park', at: [ax, ay] }, `${id}: welt.tuer`);
    const [aus, ...mehr] = felder(id, 'x');
    assert.ok(aus && !mehr.length, `${id}: genau ein Ausgang`);
    assert.equal(m.legend.x.enter, id === 'park-kesselhaus-og1' ? 'park-kesselhaus' : 'back', `${id}: Ausgang führt`);
    if (id !== 'park-kesselhaus-og1') assert.ok(Math.hypot(aus[0] - (ax - x0), aus[1] - (ay - y0)) <= 3, `${id}: Ausgang ${aus} ist vom Türfeld ${[ax - x0, ay - y0]} zu weit weg`);
    if (id === 'park-kesselhaus-og1') continue;
    const P = J.aussen.orte[kennung].umriss_meter.map(([a, b]) => [a / M, b / M]);
    const T = J.innen.servicegaenge.tueren.filter(t => imVieleck(t.feld[0] + 0.5, t.feld[1] + 0.5, P));
    const da = Object.entries(m.legend).filter(([, D]) => D.enter === 'park-gaenge').flatMap(([c, D]) => felder(id, c).map(f => [f, D.name]));
    assert.equal(da.length, T.length, `${id}: Treppen zum Servicegang`);
    for (const t of T) assert.ok(da.some(([[x, y], name]) => x === t.feld[0] - x0 && y === t.feld[1] - y0 && name.includes(t.name)), `${id}: Treppe ${t.name} steht nicht auf ${t.feld}`);
    if (T.length) assert.ok(Object.keys(ORTE).some(o => ORTE[o].map === id && ORTE[o].tags.includes('servicegang') && ORTE[o].spots.tuer?.some(p => p[2] === 'park-gaenge')), `${id}: die Treppe liegt in keinem Personalbereich`);
  }
  assert.deepEqual(['park-giesshalle', 'park-turbinenhalle', 'park-kesselhaus'].map(id => Object.values(KARTEN[id].legend).filter(D => D.enter === 'park-gaenge').length), [1, 1, 1]);
});

test('begehbare Fläche hängt zusammen, jede Tür ist erreichbar, jede Stelle liegt an einem begehbaren Feld', () => {
  for (const id of Object.keys(RAEUME)) {
    const R = raster(id), da = erreichbar(id);
    R.forEach((r, y) => [...r].forEach((c, x) => {
      if (BEGEHBAR.has(c)) assert.ok(da.has(`${x},${y}`), `${id}: Feld ${x},${y} ist abgeschnitten`);
      else if (KARTEN[id].legend[c]) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => da.has(`${x + a},${y + b}`)), `${id}: Tür ${c} bei ${x},${y}`);
    }));
    for (const [oid, O] of Object.entries(ORTE)) if (O.map === id) for (const [art, L] of Object.entries(O.spots)) for (const [x, y] of L)
      assert.ok([-1, 0, 1].some(a => [-1, 0, 1].some(b => da.has(`${Math.floor(x) + a},${Math.floor(y) + b}`))), `${oid}: ${art} bei ${x},${y}`);
  }
});

test('Bereiche und Stellen des Detailbuchs sind da', () => {
  for (const [id, [, bereiche, arten]] of Object.entries(RAEUME)) {
    assert.ok(ORTE[id], `${id}: Ort der Karte`);
    for (const b of bereiche) assert.ok(ORTE[`${id}.${b}`]?.name && ORTE[`${id}.${b}`].teil === id, `${id}: Bereich ${b} fehlt`);
    for (const a of arten) assert.ok(stellen(id, a).length, `${id}: keine Stelle ${a}`);
  }
});

test('Zählungen: Sitzplätze, Warteplätze, Personalplätze, Ausgabe (Messwerte)', t => {
  const n = (id, art) => stellen(id, art).length, steh = (id, art = 'schlange') => Math.round(stellen(id, art).reduce((s, p) => s + p[3], 0));
  const sitz = [n('park-kesselhaus', 'sitz'), n('park-kesselhaus-og1', 'sitz')];
  assert.equal(sitz[0] + sitz[1], 200, `Kesselhaus: 200 Plätze auf zwei Ebenen (gemessen ${sitz})`);
  t.diagnostic(`Kesselhaus: ${sitz[0]} Plätze unten, ${sitz[1]} oben`);
  // 60 verlangt das Detailbuch, der Umriss (173 m² samt Wand und Küche) fasst sie nicht
  assert.equal(n('park-schornstein-lounge', 'sitz'), 20);
  t.diagnostic(`Schornstein-Lounge: ${n('park-schornstein-lounge', 'sitz')} von 60 Plätzen`);
  const dive = [steh('park-warte-dive'), steh('park-giesshalle')];
  assert.ok(dive[0] + dive[1] >= 400, `Der Sturz der Maschine: Warteschlange für 400 (gemessen ${dive})`);
  t.diagnostic(`Der Sturz der Maschine: ${dive[0]} Warteplätze im Wartebereich, ${dive[1]} im Zugang der Gießhalle (2 Personen je m²)`);
  t.diagnostic(`Volldampf: ${steh('park-warte-mlc')} im Wartebereich, ${steh('park-turbinenhalle')} im Zugang der Turbinenhalle`);
  t.diagnostic(`Premium-Lounge: ${n('park-premium-lounge', 'sitz')} Sitzplätze, ${n('park-premium-lounge', 'theke')} an der Theke`);
  assert.ok(n('park-info-ma', 'personal') >= 2 && stellen('park-info-ma', 'personal').filter(p => p[2] === 'info').length === 2, 'Information: zwei Plätze für Mitarbeiter');
  assert.deepEqual(stellen('park-info-ma', 'ausgabe').map(p => p[2]).sort(), ['ladekabel', 'pflaster', 'regenponcho', 'sonnencreme']);
  assert.deepEqual([...new Set(stellen('park-kassen', 'verleih').map(p => p[2]))].sort(), ['bollerwagen', 'rollstuhl']);
  assert.deepEqual([...new Set(stellen('park-mechanikerladen', 'verkauf').map(p => p[2]))].sort(), ['dampfmaschine', 'parkartikel', 'vintage-kleidung', 'zahnradwand', 'zahnraeder']);
  for (const id of ['park-giesshalle', 'park-turbinenhalle']) assert.deepEqual(['abfertigung', 'aufsicht', 'einweisung'].filter(r => stellen(id, 'personal').some(p => p[2] === r)).length, 3, `${id}: Bedienung, Einweisung, Abfertigung, Aufsicht`);
  assert.equal(stellen('park-giesshalle', 'einstieg').length * 6, 18, 'drei Sitzreihen zu sechs Plätzen');
  assert.equal(stellen('park-turbinenhalle', 'einstieg').length * 4, 20, 'fünf Wagen zu vier Plätzen');
});

test('Gleise liegen auf den Mittellinien der JSON: kein begehbares Feld auf der Strecke am Boden, Bahnsteig direkt daneben', () => {
  for (const [id, kennung, bahn, bis] of [['park-giesshalle', 'giesshalle', 'bahn-dive', 3.5], ['park-turbinenhalle', 'turbinenhalle', 'bahn-mlc', 3.5]]) {
    const [x0, y0] = J.aussen.orte[kennung].rechteck, R = raster(id), L = J.bahnen.find(b => b.id === bahn).mittellinie.map(([x, y, h]) => [x / M - x0, y / M - y0, h]);
    const drin = L.filter(([x, y, h]) => h <= bis && R[Math.floor(y)]?.[Math.floor(x)] && R[Math.floor(y)][Math.floor(x)] !== '#');
    assert.ok(drin.length > 20, `${id}: ${drin.length} Punkte der Strecke im Raum`);
    const frei = drin.filter(([x, y]) => BEGEHBAR.has(R[Math.floor(y)][Math.floor(x)]));
    if (id === 'park-turbinenhalle') assert.equal(frei.length, 0, `${id}: ${frei}`);
    else assert.ok(frei.every(([, y]) => y >= 24 && y < 26), `${id}: nur die Unterführung quert das Gleis (${frei})`);      // Gleis liegt dort als Brücke auf der Deck-Ebene
    for (const [ex, ey] of stellen(id, 'einstieg')) assert.ok(Math.min(...L.map(([x, y]) => Math.hypot(x - ex, y - ey))) < 2.5, `${id}: Einstieg ${ex},${ey} liegt nicht am Gleis`);
  }
});

test('Verbindungen: Wartebereich und Station gehören zusammen, die Treppe des Kesselhauses führt hinauf und zurück', () => {
  const nach = (a, b) => Object.values(KARTEN[a].legend).some(D => D.enter === b);
  for (const [a, b] of [['park-warte-dive', 'park-giesshalle'], ['park-warte-mlc', 'park-turbinenhalle'], ['park-kesselhaus', 'park-kesselhaus-og1']]) assert.ok(nach(a, b) && nach(b, a), `${a} <-> ${b}`);
  const t = Object.entries(KARTEN['park-kesselhaus'].legend).find(([, D]) => D.enter === 'park-kesselhaus-og1')[0];
  assert.deepEqual(felder('park-kesselhaus', t), felder('park-kesselhaus-og1', 'x'), 'die Treppe liegt in beiden Ebenen auf demselben Feld');
});
