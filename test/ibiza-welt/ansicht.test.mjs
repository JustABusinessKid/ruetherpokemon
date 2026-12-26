// Ibiza-Welt, Korrektur „ansicht“ (26.12.2026): Tipp auf ein Türfeld, Fußmatte nur hinter einer Tür, Ortszeile der Ladetafel, Vorsprung bei der Jagd.
// js/app.js und js/quest/view.js laufen nur im Browser: Was dort ohne DOM auskommt (outsideAt, tafelOrt), holt der Test aus der Quelle und führt es aus.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as K from '../../js/ibiza/index.js';
import { buildingDoors } from '../../js/quest/ibiza-doors.js';
import { KARTEN } from './hilfe.mjs';
import { spiel, ORT } from './lokale-hilfe.mjs';

const lies = p => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8'), APP = lies('js/app.js'), VIEW = lies('js/quest/view.js');
const stueck = (re, was) => { const m = re.exec(APP); assert.ok(m, `js/app.js: ${was}`); return m[0]; };

test('Tipp genau auf ein Türfeld draußen führt durch diese Tür, wie ein Tipp aufs Gebäude (Stadt, Dach, Resort)', () => {
  for (const id of ['stadt', 'dach', 'out']) {
    const M = KARTEN[id], rows = M.layouts[0].map, w = rows[0].length, tiles = rows.flatMap(r => [...r].map(c => (M.legend?.[c] ? '°' : c))), tueren = [];
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (M.legend?.[ch]?.enter) tueren.push({ id: tueren.length, x, y, enter: M.legend[ch].enter }); }));
    if (id !== 'dach') assert.ok(tueren.length >= 6, `${id}: ${tueren.length} Türen`);
    const finde = buildingDoors(tiles, w, rows.length, tueren);
    for (const d of tueren) assert.equal(finde(d.x, d.y), d, `${id}: Tipp auf das Türfeld ${d.x}/${d.y} (${d.enter})`);
    const frei = tiles.findIndex((c, i) => c === '.' && !tueren.some(d => Math.abs(d.x - i % w) + Math.abs(d.y - Math.floor(i / w)) < 2));
    assert.equal(finde(frei % w, Math.floor(frei / w)), undefined, `${id}: Auf freiem Boden läuft man weiter einfach hin`);
  }
  assert.match(VIEW, /bDoor \|\|= buildingDoors\(st\.tiles, st\.w, st\.h, st\.objs\.filter\(hiddenDoor\)\);\s*const o = bDoor\(Math\.floor\(wx\), Math\.floor\(wy\)\);/, 'die Ansicht fragt mit dem getippten Feld und den versteckten Türen');
});

test('Fußmatte: nur hinter einer Tür. Wer auftaucht, aus dem Bus steigt oder versetzt wird, steht an der Stelle, aber ohne Matte', () => {
  const outsideAt = new Function(`${stueck(/function outsideAt\([\s\S]*?\r?\n}\r?\n/, 'outsideAt')}; return outsideAt;`)();
  const m = { id: 'probe', nofight: true, layouts: [{ map: ['#########', '#.......#', '#..WW...#', '#..WW...#', '#.......#', '#########'], gate: [1, 1] }] };
  const tuer = outsideAt(m, 5, 2), lande = outsideAt(m, 5, 2, false);
  assert.equal(tuer.ohneMatte, undefined, 'durch die Tür: Matte');
  assert.equal(lande.ohneMatte, true, 'ohne Tür: keine Matte');
  for (const x of [tuer, lande]) { // die Gruppe steht in beiden Fällen dort (Startfelder P und gate), auf trockenem Boden
    const rows = x.layouts[0].map, [a, b] = x.layouts[0].gate;
    assert.equal(rows.join('').split('P').length - 1, 4); assert.ok(Math.abs(a - 5) <= 1 && Math.abs(b - 2) <= 1, `gate ${a}/${b}`);
    for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) assert.equal(rows[b + q][a + p], 'P');
    assert.equal(m.layouts[0].map[2], '#..WW...#', 'die Karte selbst bleibt, wie sie ist');
  }
  const an = stueck(/async function ibizaAn\([\s\S]*?\r?\n}\r?\n/, 'ibizaAn'), portal = stueck(/async function ibizaPortal\([\s\S]*?\r?\n}\r?\n/, 'ibizaPortal');
  assert.match(an, /outsideAt\([^;]*o\.x, o\.y, false\)/, 'Landung ohne Tür (versetze, Auftauchen, Bus, Aufwachen)');
  assert.equal([...portal.matchAll(/outsideAt\(/g)].length, 3); assert.doesNotMatch(portal, /outsideAt\([^;\n]*?, false\)/, 'durch eine Tür: mit Matte');
  assert.match(VIEW, /!\(mapCv\.baked && st\.mission\.ohneMatte && !st\.mission\.padArt\)\) blitMap\(/, 'die Ansicht malt sie dann nicht (das eigene Bild einer Karte, etwa die Blasen unter Wasser, bleibt)');
});

test('Ladetafel: In der Stadt und ihren Räumen steht „Ibiza-Stadt“ in der Ortszeile, sonst „Playa Rüther“', () => {
  const tafelOrt = new Function(`${stueck(/const tafelOrt = [^\n]*/, 'tafelOrt')}; return tafelOrt;`)();
  for (const id of ['out', ...Object.keys(KARTEN)]) assert.equal(tafelOrt(id), K.fern(id) ? 'Ibiza-Stadt' : 'Playa Rüther', id);
  assert.deepEqual([tafelOrt('stadt'), tafelOrt('stadt-kathedrale'), tafelOrt('lobby-palace'), tafelOrt('dach'), tafelOrt(null), tafelOrt(undefined)], ['Ibiza-Stadt', 'Ibiza-Stadt', 'Playa Rüther', 'Playa Rüther', 'Playa Rüther', 'Playa Rüther']);
  const tafel = stueck(/function ladeTafel\([\s\S]*?\r?\n}\r?\n/, 'ladeTafel');
  assert.match(tafel, /<p class="q-loading-place">\$\{esc\(ort\)\}<\/p>/); assert.doesNotMatch(tafel, /q-loading-place">Playa/, 'keine feste Ortszeile');
  assert.match(APP, /ladeTafel\(raum && raum !== 'stadt' \? m\?\.name \|\| name : 'Draußen', '', tafelOrt\(raum\)\)/, 'Türen: Ort der Zielkarte; auf der Stadtkarte selbst „Draußen“ statt zweimal „Ibiza-Stadt“');
  assert.equal([...APP.matchAll(/tafelOrt\(o\?\.karte\)/g)].length, 2, 'Landung in der Stadt (Bus, Boot, Taxi)');
});

test('Jagd: Wer direkt neben der Gruppe steht, fasst nicht, ehe man tippen kann. Der Wirt am Tisch ruft erst; wer stehen bleibt, den hat er trotzdem', () => {
  const S = spiel({ ort: ORT('03'), platz: 'sitz', zeit: '13:30', sats: 5000 }), tisch = () => S.punkt('lokale-03-tisch#0');
  tisch(); S.waehle(/^Die Karte, bitte/); S.bestelle(/wermut/); S.zu(); tisch(); S.waehle(/Aufstehen und gehen \(der Zettel/); S.waehle(/Rennen!/); S.zu();
  const J = S.T.welt.jagd, h = J.leute[0], u = S.T.v.st.units[0]; assert.equal(h.fig.def.id, 'lokale-wirt-03');
  assert.ok(h.d < 5, `der Wirt steht ${h.d.toFixed(1)} Felder vom Tisch`);
  assert.ok(h.ab >= 1500 && h.ab <= 2500, `er läuft nach ${h.ab} ms los (je näher, desto später, höchstens 2,5 s)`);
  let t = 0; for (; t < 60_000 && S.T.welt.jagd; t += 50) { S.T.e.t += 50; S.T.welt.takt(50); if (t < 2400) assert.ok(S.T.welt.jagd, `nach ${t} ms schon gestellt`); }
  assert.equal(S.T.welt.jagd, null); assert.equal(S.s.zaehler['lokale-gestellt'], 1, 'stehen bleiben hilft nicht'); assert.ok(t < 6000, `gestellt nach ${t} ms`);
  assert.ok(Math.hypot(u.x - h.x, u.y - h.y) < 1.5);
});
