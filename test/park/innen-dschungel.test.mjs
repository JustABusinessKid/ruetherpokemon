// Park-Welt, Stufe 8: Innenräume der Gruppe Dschungelabenteuer (tools/park/innen_dschungel*.py). Geprüft wird gegen die Karten-JSON (Umriss, Türfeld, Treppen)
// und das Detailbuch (Bereiche, Plätze, Küchen). docs/park/innen-dschungel.md
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { KARTEN } from '../../js/quest/karten/index.js';
import { ZUSATZ_ORTE } from '../../js/ibiza/orte/index.js';
import { PARK } from '../../js/park/daten.gen.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const J = JSON.parse(readFileSync(join(root, 'tools/park/data/imaginelane-karte.json'), 'utf8'));
const FELD = 1.28;
const BAU = { 'park-pyramide': 'pyramide', 'park-inka-station': 'inka-station', 'park-familien-station': 'familien-station', 'park-schweber-station': 'schweber-station', 'park-dschungelcamp': 'dschungelcamp',
  'park-expeditionscafe': 'expeditionscafe', 'park-info-ds': 'info-ds', 'park-medizin-2': 'medizin-2' };
const ALLE = [...Object.keys(BAU), 'park-pyramide-ug'];
const raster = id => KARTEN[id].layouts[0].map;
const bau = id => J.aussen.orte[BAU[id] || 'pyramide'];
const orte = id => Object.entries(ZUSATZ_ORTE).filter(([, o]) => o.map === id);
/** alle Stellen einer Art, in der Karte oder nur in einem Bereich */
const stellen = (id, art, bereich) => orte(id).filter(([k]) => !bereich || k === `${id}.${bereich}`).flatMap(([, o]) => o.spots[art] || []);
const drin = (px, py, poly) => { let c = false; for (let i = 0; i < poly.length; i++) { const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length]; if ((y1 > py) !== (y2 > py) && px < ((x2 - x1) * (py - y1)) / (y2 - y1) + x1) c = !c; } return c; };
const imUmriss = (id, x, y) => { const o = bau(id), [x0, y0] = o.rechteck; return drin((x0 + x + 0.5) * FELD - 1e-6, (y0 + y + 0.5) * FELD - 1e-6, o.umriss_meter); };
const felder = (id, f) => raster(id).flatMap((z, y) => [...z].map((c, x) => [x, y, c]).filter(([x, y, c]) => f(c, x, y)));
const tuerfeld = (id, ch) => felder(id, c => c === ch).map(([x, y]) => [x, y])[0];
const begehbar = (id, c) => '.,:_=+P'.includes(c) || !!KARTEN[id].legend[c];

test('alle neun Karten: eingetragen, Größe und Ursprung wie das rechteck der JSON, Maßstab 1,28 m, Ausgang und welt.tuer', () => {
  for (const id of ALLE) {
    const m = KARTEN[id]; assert.ok(m, `${id} fehlt im Verzeichnis`);
    const [x0, y0, x1, y1] = bau(id).rechteck, R = raster(id);
    assert.deepEqual([R[0].length, R.length], [x1 - x0 + 1, y1 - y0 + 1], `${id}: Größe`);
    assert.equal(m.welt.massstab, FELD, id);
    assert.equal(m.legend.x.enter, 'back', `${id}: Ausgang`);
    assert.equal(felder(id, c => c === 'x').length, 1, `${id}: ein Ausgang`);
    assert.ok(m.layouts[0].gate.length === 2 && felder(id, c => c === 'P').length === 4, `${id}: vier Startfelder`);
  }
  for (const [id, k] of Object.entries(BAU)) assert.deepEqual(KARTEN[id].welt.tuer, { karte: 'park', at: J.aussen.gebaeude_eingang[k] }, `${id}: welt.tuer`);
  assert.deepEqual(KARTEN['park-pyramide-ug'].welt.tuer, { karte: 'park-pyramide', at: [17, 36] });
});

test('Ausgang am Türfeld der JSON: die nächste Wand, die an Boden grenzt', () => {
  for (const [id, k] of Object.entries(BAU)) {
    const [tx, ty] = J.aussen.gebaeude_eingang[k], [x0, y0] = bau(id).rechteck, [ax, ay] = tuerfeld(id, 'x'), weit = (x, y) => Math.hypot(x - (tx - x0), y - (ty - y0)), d = weit(ax, ay), R = raster(id);
    const naeher = felder(id, (c, x, y) => c === '#' && imUmriss(id, x, y) && weit(x, y) < d - 0.01 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => '.PH'.includes(R[y + b]?.[x + a] || '#')));
    assert.deepEqual(naeher, [], `${id}: eine Wand an Boden liegt näher am Türfeld ${tx - x0},${ty - y0} als der Ausgang ${ax},${ay}`);
    assert.ok(d <= 2.5, `${id}: Ausgang ${ax},${ay} liegt ${d.toFixed(2)} Felder vom Türfeld ${tx - x0},${ty - y0}`);
  }
});

test('Boden nur im Umriss, begehbare Fläche hängt zusammen', () => {
  for (const id of ALLE) {
    const R = raster(id), frei = felder(id, c => begehbar(id, c));
    for (const [x, y, c] of felder(id, c => c !== '#')) assert.ok(imUmriss(id, x, y), `${id}: ${c} bei ${x},${y} liegt außerhalb des Umrisses`);
    const start = KARTEN[id].layouts[0].gate, seen = new Set([start.join()]), q = [start];
    while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + a},${y + b}`, c = R[y + b]?.[x + a]; if (c && !seen.has(k) && begehbar(id, c)) { seen.add(k); q.push([x + a, y + b]); } } }
    const lose = frei.filter(([x, y]) => !seen.has(`${x},${y}`));
    assert.deepEqual(lose, [], `${id}: nicht erreichbar`);
  }
});

test('Treppen der Servicegänge: genau dort eine Tür nach park-gaenge mit dem Namen der JSON', () => {
  let n = 0;
  for (const [id] of Object.entries(BAU)) {
    const [x0, y0] = bau(id).rechteck;
    const soll = J.innen.servicegaenge.tueren.map(t => [t.feld[0] - x0, t.feld[1] - y0, t.name]).filter(([x, y]) => raster(id)[y]?.[x] !== undefined && imUmriss(id, x, y));
    for (const [x, y, name] of soll) { const D = KARTEN[id].legend[raster(id)[y][x]]; assert.ok(D && D.enter === 'park-gaenge' && D.name === name, `${id}: Treppe ${name} bei ${x},${y}`); n++; }
    assert.equal(felder(id, c => KARTEN[id].legend[c]?.enter === 'park-gaenge').length, soll.length, `${id}: keine weitere Tür in die Gänge`);
    if (soll.length) assert.ok(stellen(id, 'kulissentuer').length, `${id}: Personaltür als Kulisse`);
  }
  assert.equal(n, 4, 'Pyramide, Inka, Familienachterbahn, Dschungelcamp');
});

test('Bilder: jedes Stück liegt auf der Platte, Größe zusammen', t => {
  let mb = 0;
  for (const id of ALLE) {
    const b = KARTEN[id].bake, R = raster(id), dir = join(root, b.dir);
    assert.equal(b.dir, `art/ibiza/in-${id}`);
    for (let y = 0; y * 16 < R.length; y++) for (let x = 0; x * 16 < R[0].length; x++) assert.ok(existsSync(join(dir, `base-0-${x}-${y}.webp`)), `${id}: base-0-${x}-${y}`);
    for (const k of b.top[0]) assert.ok(existsSync(join(dir, `top-0-${k % 100}-${Math.floor(k / 100)}.webp`)), `${id}: top ${k}`);
    mb += readdirSync(dir).reduce((s, f) => s + statSync(join(dir, f)).size, 0) / 1e6;
  }
  t.diagnostic(`${mb.toFixed(2)} MB`);
  assert.ok(mb < 5);
});

const BEREICHE = {
  'park-pyramide': ['vorhalle', 'galerie', 'tempelsaal', 'empfang', 'kueche', 'spuelkueche', 'abholung', 'tempelwaechter', 'regalwand', 'grabkammern', 'fackelgang', 'handwerker', 'waage', 'schatzkammer', 'waechter', 'sandflucht', 'sonnenaufgang',
    'grabkanal', 'grabkanal-einstieg', 'grabkanal-ausstieg', 'bootslift', 'fotodruck', 'personal'],
  'park-pyramide-ug': ['katakomben', 'bar', 'grabnischen', 'abholung'],
  'park-inka-station': ['eingang', 'heiligtum', 'bruecke', 'wartegang', 'einstieg', 'ausstieg', 'fotodruck', 'personal'],
  'park-familien-station': ['wartebereich', 'einstieg', 'ausstieg', 'gleis', 'technik'],
  'park-schweber-station': ['wartebereich', 'einstieg', 'ausstieg', 'antrieb'],
  'park-dschungelcamp': ['eingang', 'grillstation', 'buffet', 'gastraum', 'kueche', 'spuelkueche'],
  'park-expeditionscafe': ['kueche', 'theke', 'gastraum'],
  'park-info-ds': ['information', 'kinderwarteraum', 'erste-hilfe'],
  'park-medizin-2': ['anmeldung', 'bereitschaft', 'behandlung', 'ruheraum'],
};
test('jeder Bereich des Detailbuchs ist ein Ort der Karte, mit Namen', () => {
  for (const id of ALLE) for (const b of BEREICHE[id]) { const o = ZUSATZ_ORTE[`${id}.${b}`]; assert.ok(o && o.map === id && o.teil === id && o.name.length > 3, `${id}.${b}`); }
  assert.deepEqual(Object.keys(BEREICHE).sort(), [...ALLE].sort());
});

test('Pyramide: Räume liegen, wo der Auftrag sie nennt (PARK.innen: Mitte und Maße in Metern)', t => {
  const [x0, y0] = bau('park-pyramide').rechteck, SOLL = { 'Tempelsaal · Fine Dining': ['park-pyramide', ['tempelsaal']], 'Der Tempelwächter · Shop': ['park-pyramide', ['tempelwaechter']],
    'Dark Ride · Grabkammern': ['park-pyramide', ['grabkammern', 'fackelgang', 'schatzkammer', 'waechter']], 'Tempelbar · Katakomben': ['park-pyramide-ug', ['bar', 'grabnischen']] };
  for (const [name, [id, teile]] of Object.entries(SOLL)) {
    const S = PARK.innen.find(r => r.name === name), R = teile.map(b => ZUSATZ_ORTE[`${id}.${b}`].rect);
    const r = [Math.min(...R.map(q => q[0])), Math.min(...R.map(q => q[1])), Math.max(...R.map(q => q[2])) + 1, Math.max(...R.map(q => q[3])) + 1];
    const mitte = [((r[0] + r[2]) / 2 + x0) * FELD, ((r[1] + r[3]) / 2 + y0) * FELD], mass = [(r[2] - r[0]) * FELD, (r[3] - r[1]) * FELD];
    t.diagnostic(`${name}: Mitte ${mitte.map(v => v.toFixed(1))} (soll ${S.at}), innen ${mass.map(v => v.toFixed(1))} m (soll mit Mauern ${S.b} × ${S.t})`);
    assert.ok(Math.hypot(mitte[0] - S.at[0], mitte[1] - S.at[1]) < 4, `${name}: Mitte ${mitte}`);
    assert.ok(Math.abs(mass[0] - S.b) < 5 && Math.abs(mass[1] - S.t) < 5, `${name}: Maße ${mass}`);
  }
});

test('Zählungen: Sitzplätze, Plätze je Zug, Boot und Wagen', t => {
  const sitze = { tempelsaal: stellen('park-pyramide', 'sitz', 'tempelsaal').length, tempelbar: stellen('park-pyramide-ug', 'sitz').length + stellen('park-pyramide-ug', 'theke').length,
    dschungelcamp: stellen('park-dschungelcamp', 'sitz').length, expeditionscafe: stellen('park-expeditionscafe', 'sitz').length };
  t.diagnostic(JSON.stringify(sitze));
  assert.equal(sitze.tempelsaal, 180, 'Tempelsaal: 180 Plätze laut Detailbuch');
  assert.ok(sitze.tempelbar >= 20 && sitze.dschungelcamp >= 24 && sitze.expeditionscafe >= 14);
  // je Reihe eine Stelle: Inka 7 Reihen zu 4 = 28, Forscherzug 5 Loren zu 4 = 20, Grabkammern 5 Reihen (2, 3, 3, 3, 3) = 14, Boot 5 Reihen zu 2 = 10
  assert.equal(stellen('park-inka-station', 'einstieg').length, 7); assert.equal(stellen('park-familien-station', 'einstieg').length, 5);
  assert.equal(stellen('park-pyramide', 'einstieg', 'grabkammern').length, 5); assert.equal(stellen('park-pyramide', 'einstieg', 'grabkanal-einstieg').length, 5);
});

test('Gastbetriebe: Theke, Abholfenster, Warenaufzug, Spülküche, Kühlzelle, Müllschleuse', () => {
  for (const id of ['park-pyramide', 'park-pyramide-ug', 'park-dschungelcamp', 'park-expeditionscafe']) {
    assert.ok(stellen(id, 'aufzug').some(p => p[2] === 'waren'), `${id}: Warenaufzug`);
    assert.ok(stellen(id, 'geraet').some(p => p[2] === 'spuele'), `${id}: Spülküche`);
    for (const art of ['kuehlzelle', 'muell', 'abholung', 'personal', 'schlange']) assert.ok(stellen(id, art).length, `${id}: ${art}`);
    assert.ok(['theke', 'buffet', 'kasse'].some(art => stellen(id, art).length), `${id}: Theke oder Ausgabe`);
  }
  const was = stellen('park-dschungelcamp', 'buffet').map(p => p[2]);
  for (const w of ['spiesse', 'curry', 'fruechte', 'fladen']) assert.ok(was.includes(w), `Dschungelcamp: ${w} (${was})`);
});

test('Pyramide: zwei Eingänge, verborgene Türen zu Suite, Grabkammer und Tempelbar, Rückweg aus den Katakomben', () => {
  const L = KARTEN['park-pyramide'].legend, R = raster('park-pyramide'), nach = e => Object.keys(L).filter(c => L[c].enter === e);
  assert.equal(nach('back').length, 2, 'zwei Eingänge im Erdgeschoss');
  for (const [ziel, x, y] of [['park-u-herz-der-pyramide', 28, 14], ['park-u-grabkammer', 10, 46], ['park-pyramide-ug', 17, 36]]) {
    const [c] = nach(ziel); assert.ok(c, ziel);
    const [tx, ty] = tuerfeld('park-pyramide', c);
    assert.deepEqual([tx, ty], [x, y - 1], `${ziel}: die Tür liegt über dem Feld ${x},${y}`); assert.equal(R[y][x], '.', `${ziel}: Feld davor`);
  }
  const [ux, uy] = tuerfeld('park-pyramide-ug', 'x'), [ox, oy] = tuerfeld('park-pyramide', nach('park-pyramide-ug')[0]);
  assert.ok(ux === ox && Math.abs(uy - oy) <= 3, `Treppe: oben ${ox},${oy}, unten ${ux},${uy}`);
});

test('Station der Inka: der Wartebereich führt über den Graben, durch den der Zug fährt', () => {
  const b = ZUSATZ_ORTE['park-inka-station.bruecke'].rect, R = raster('park-inka-station');
  for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) assert.equal(R[y][x], '.', `Gitterrost ${x},${y}`);
  const [x0, y0] = bau('park-inka-station').rechteck, L = J.bahnen.find(q => q.id === 'bahn-inka').mittellinie.map(([mx, my]) => [mx / FELD - x0, my / FELD - y0]);
  assert.ok(L.some(([x, y], i) => { const [u, v] = L[(i + 1) % L.length]; return Math.min(x, u) <= b[2] + 1 && Math.max(x, u) >= b[0] && y >= b[1] && y < b[3] + 1 && v >= b[1] && v < b[3] + 1; }), 'die Mittellinie bahn-inka läuft unter dem Gitterrost durch');
});

test('Verborgene Türen tragen kein Schild (gross fast null), alle anderen schon', () => {
  const verborgen = ['park-u-herz-der-pyramide', 'park-u-grabkammer', 'park-pyramide-ug'];
  for (const id of ALLE) for (const D of Object.values(KARTEN[id].legend)) {
    if (verborgen.includes(D.enter)) assert.ok(D.gross > 0 && D.gross < 1, `${id}: ${D.name} zeigt ein Türschild (gebaut ohne tools/park/innen_dschungel.py?)`);
    else assert.equal(D.gross, undefined, `${id}: ${D.name}`);
  }
});

test('Stationen: Einstieg und Ausstieg für jede Reihe, die Gondel des Schwebers hängt an einer offenen Kante', () => {
  for (const [id, ein, aus] of [['park-inka-station', 7, 7], ['park-familien-station', 5, 5], ['park-schweber-station', 4, 4]]) {
    assert.equal(stellen(id, 'einstieg', 'einstieg').length, ein, `${id}: Einstieg`); assert.equal(stellen(id, 'ausstieg', 'ausstieg').length, aus, `${id}: Ausstieg`);
  }
  const id = 'park-schweber-station', [x0, y0] = bau(id).rechteck, R = raster(id), L = J.bahnen.find(q => q.id === 'bahn-schweber').mittellinie.map(([mx, my]) => [mx / FELD - x0, my / FELD - y0]);
  const linie = y => { for (let i = 0; i < L.length; i++) { const [a, b] = L[i], [c, d] = L[(i + 1) % L.length]; if (Math.min(b, d) <= y && y <= Math.max(b, d) && a > 5 && a < 20) return a + (c - a) * (y - b) / (d - b); } return NaN; };
  for (const art of ['einstieg', 'ausstieg']) for (const [x, y] of stellen(id, art)) {
    let f = Math.floor(x); assert.ok(begehbar(id, R[Math.floor(y)][f]), `${art} ${x},${y} steht nicht auf dem Deck`);
    while (begehbar(id, R[Math.floor(y)][f + 1])) f++;
    assert.ok(f + 1 >= linie(y) - 0.75, `${art} ${x},${y}: zwischen Deckkante ${f + 1} und Gondel bei ${linie(y).toFixed(2)} steht etwas`);
  }
});

test('Stellen: keine doppelt, Gäste und Personal stehen nicht aufeinander', () => {
  for (const id of ALLE) {
    const S = orte(id).flatMap(([, o]) => Object.entries(o.spots).flatMap(([art, l]) => l.map(([x, y, was]) => ({ art, x, y, was }))));
    const nah = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < 0.6, gast = ['theke', 'kasse', 'buffet', 'abholung'];
    for (const [i, a] of S.entries()) for (const b of S.slice(i + 1)) {
      if (!nah(a, b)) continue;
      const wo = `${id}: ${a.art} ${a.was ?? ''} ${a.x},${a.y} und ${b.art} ${b.was ?? ''} ${b.x},${b.y}`;
      if (a.art === b.art && !['strecke', 'einstieg', 'ausstieg'].includes(a.art)) assert.ok(a.art === 'ausgabe' && a.was !== b.was, `${wo} doppelt`);      // ein Spender, vier Sachen
      assert.ok(!(a.art === 'personal' && gast.includes(b.art)) && !(b.art === 'personal' && gast.includes(a.art)), `${wo} liegen aufeinander`);
    }
  }
});

test('Kinderwarteraum mit Spielzeug und Snacks, Ausstieg der Inka eingerichtet', t => {
  assert.ok(stellen('park-info-ds', 'ausgabe', 'kinderwarteraum').some(p => p[2] === 'snacks')); assert.ok(stellen('park-info-ds', 'geraet', 'kinderwarteraum').length >= 3);
  const [a, b, c, d] = ZUSATZ_ORTE['park-inka-station.ausstieg'].rect, n = felder('park-inka-station', (z, x, y) => z === 'H' && x >= a && x <= c && y >= b && y <= d).length;
  t.diagnostic(`Ausstieg der Inka: ${n} von ${(c - a + 1) * (d - b + 1)} Feldern möbliert`); assert.ok(n >= 14);
});
