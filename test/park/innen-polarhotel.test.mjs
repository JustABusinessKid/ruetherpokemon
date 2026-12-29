// Park „Imaginelane“, Stufe 8: Innenräume des Hotels Polarforschungsstation (Erdgeschoss und drei Kabinendecks).
// Geprüft wird gegen tools/park/data/imaginelane-karte.json (rechteck, umriss_meter, Türfeld, Treppe zum Servicegang) und gegen den Vertrag der
// Park-Innenräume (docs/park/innen-polarhotel.md). Bauen: python tools/ibiza/zusatz.py park raum tools/park/innen_polarhotel.py <kennung>.
// Die Karten park, park-gaenge und park-polarhalle bauen andere Pakete: Hier wird nur geprüft, dass die Verweise dorthin stehen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as F from '../../js/ibiza/figuren.js';
import { KARTEN } from '../../js/park/karten/index.js';
import { ZUSATZ_ORTE } from '../../js/park/orte/index.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const PLAN = JSON.parse(readFileSync(root + 'tools/park/data/imaginelane-karte.json', 'utf8'));
const ORT = PLAN.aussen.orte.polarhotel, [X0, Y0, X1, Y1] = ORT.rechteck, W = X1 - X0 + 1, H = Y1 - Y0 + 1, FELD = 1.28;
const EG = 'park-polarhotel', DECKS = [1, 2, 3].map(n => `${EG}-og${n}`), ALLE = [EG, ...DECKS];
const rows = id => KARTEN[id].layouts[0].map;
const orte = id => Object.entries(ZUSATZ_ORTE).filter(([, O]) => O.map === id);
const stellen = (id, art) => orte(id).flatMap(([o, O]) => (O.spots[art] || []).map(p => ({ o, p })));
const tueren = id => { const m = KARTEN[id], out = []; rows(id).forEach((r, y) => [...r].forEach((c, x) => { if (m.legend[c]?.enter) out.push({ x, y, c, enter: m.legend[c].enter, name: m.legend[c].name }); })); return out; };
const tuer = (id, enter) => tueren(id).filter(t => t.enter === enter);
const freie = id => tueren(id).filter(t => t.enter === 'back' || /^park:\d+,\d+$/.test(t.enter)); // Türen ins Freie: im Erdgeschoss der Ausgang des Hauses, sonst Notausgänge auf ihr Feld draußen (kein „back“, siehe Test „Türnetz“)
const O = (id, bereich) => ZUSATZ_ORTE[`${id}.${bereich}`];
const zimmer = id => orte(id).filter(([, o]) => o.kind === 'zimmer');
// umriss_meter in Felder gerastert (Mitte des Feldes im Vieleck), in Feldern des Geschosses
const ecken = ORT.umriss_meter.map(([x, y]) => [x / FELD - X0, y / FELD - Y0]);
const drin = (i, j) => { let c = false; const px = i + 0.5, py = j + 0.5; if (i < 0 || j < 0 || i >= W || j >= H) return false; ecken.forEach(([ax, ay], k) => { const [bx, by] = ecken[(k + 1) % ecken.length]; if ((ay > py) !== (by > py) && px < ax + (py - ay) * (bx - ax) / (by - ay)) c = !c; }); return c; };
const rand = (i, j) => drin(i, j) && ![[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => drin(i + a, j + b));
// Wege: Abstand in Feldern von einer Menge von Startfeldern über begehbare Felder
function weiten(id, start) {
  const G = F.gitter(KARTEN[id]), d = new Map(start.map(([x, y]) => [`${x},${y}`, 0])), q = [...start];
  for (let k = 0; k < q.length; k++) { const [x, y] = q[k], n = d.get(`${x},${y}`); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const s = `${x + a},${y + b}`; if (!d.has(s) && G.frei(x + a, y + b)) { d.set(s, n + 1); q.push([x + a, y + b]); } } }
  return d;
}

test('Karten: alle vier Geschosse laden, sind so groß wie das rechteck der JSON, haben Ausgang und welt.tuer, die Bilder liegen da', t => {
  assert.deepEqual([W, H], [45, 35], 'rechteck der JSON: 411/218 bis 455/252');
  let bytes = 0, stuecke = 0;
  for (const id of ALLE) {
    const m = KARTEN[id];
    assert.ok(m, `${id}: Karte fehlt im Verzeichnis js/park/karten/index.js`);
    assert.equal(m.id, `ibiza-${id}`);
    assert.deepEqual([rows(id)[0].length, rows(id).length], [W, H], `${id}: Größe`);
    assert.ok(rows(id).every(r => r.length === W));
    assert.equal(m.theme, 'ibizain');
    assert.equal(m.legend.x?.enter, id === EG ? 'back' : 'park:409,244', `${id}: Ausgang`); for (const [c, D] of Object.entries(m.legend)) assert.equal(!!D.ohneWeg, /^park:/.test(D.enter), `${id} ${c}: Notausgang ist kein Weg`);
    assert.equal(freie(id).filter(q => q.c === 'x').length, 1, `${id}: genau ein Feld x`);
    assert.deepEqual(m.welt.tuer, { karte: 'park', at: PLAN.aussen.gebaeude_eingang.polarhotel }, `${id}: welt.tuer ist das Türfeld des Hauses`);
    assert.equal(m.welt.massstab, FELD, `${id}: 1,28 m je Feld wie draußen`);
    assert.ok(ZUSATZ_ORTE[id]?.map === id && ZUSATZ_ORTE[id].rect.join() === `0,0,${W - 1},${H - 1}`, `${id}: Ort über die ganze Karte`);
    const dir = root + m.bake.dir;
    assert.equal(m.bake.dir, `art/park/karte-${id}`);
    for (let y = 0; y * 16 < H; y++) for (let x = 0; x * 16 < W; x++) assert.ok(existsSync(`${dir}/base-0-${x}-${y}.webp`), `${id}: Bildstück base-0-${x}-${y}`);
    for (const f of readdirSync(dir)) { bytes += statSync(`${dir}/${f}`).size; stuecke++; }
  }
  t.diagnostic(`Messwert Bilder: ${stuecke} Stücke, ${(bytes / 1e6).toFixed(2)} MB in vier Ordnern`);
  assert.ok(bytes < 4e6, `Bilder zusammen unter 4 MB (gemessen ${(bytes / 1e6).toFixed(2)} MB)`);
  // Ausgang des Erdgeschosses: an der Stelle des Türfelds der JSON, welt.tuer = Türfeld außen
  const ein = PLAN.aussen.gebaeude_eingang.polarhotel, x = tuer(EG, 'back').find(q => q.c === 'x');
  assert.deepEqual([x.x, x.y], [ein[0] - X0, ein[1] - Y0], 'Ausgang deckungsgleich mit dem Türfeld 411/235');
  assert.equal(PLAN.aussen.raster[ein[1]][ein[0]], 'D');
});

test('Umriss: Boden und Möbel liegen im Inneren des gerasterten Umrisses, Außentüren auf seinem Rand, außerhalb ist Wand', t => {
  let innen = 0; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (drin(i, j)) innen++;
  t.diagnostic(`Messwert Umriss: ${innen} Felder = ${(innen * FELD * FELD).toFixed(0)} m² (JSON: ${ORT.flaeche_m2} m²)`);
  assert.ok(Math.abs(innen * FELD * FELD - ORT.flaeche_m2) < 60, 'gerasterte Fläche entspricht flaeche_m2');
  for (const id of ALLE) {
    const m = KARTEN[id], aussen = freie(id);
    rows(id).forEach((r, j) => [...r].forEach((c, i) => {
      if (c === '#') return;
      if (aussen.some(q => q.x === i && q.y === j) || m.legend[c]?.enter === 'park-polarhalle') return assert.ok(rand(i, j), `${id}: Außentür ${i},${j} liegt nicht auf dem Rand des Umrisses`);
      assert.ok(drin(i, j) && !rand(i, j), `${id}: Feld ${i},${j} (${c}) liegt nicht im Inneren des Umrisses`);
    }));
    if (id === EG) continue;
    // gefüllt: Auf den Decks steht im Inneren nirgends ein Mauerblock von 3 × 3 Feldern (vorher waren Spalten 40 bis 42 an der Ostwand massiv)
    const wand = (i, j) => drin(i, j) && !rand(i, j) && rows(id)[j][i] === '#', block = [];
    for (let j = 1; j < H - 3; j++) for (let i = 1; i < W - 3; i++) if ([0, 1, 2].every(b => [0, 1, 2].every(a => wand(i + a, j + b)))) block.push(`${i}/${j}`);
    assert.deepEqual(block, [], `${id}: massive Wand im Umriss`);
  }
});

test('Begehbare Fläche: hängt in jedem Geschoss zusammen, jede Tür ist erreichbar, nichts ist eingeschlossen', t => {
  for (const id of ALLE) {
    const m = KARTEN[id], G = F.gitter(m), [gx, gy] = m.layouts[0].gate, d = weiten(id, [[gx, gy]]);
    let roh = 0, frei = 0; rows(id).forEach((r, y) => [...r].forEach((c, x) => { if ('.,:_=+P'.includes(c) || m.legend[c]) roh++; if (G.frei(x, y)) frei++; }));
    assert.ok(G.frei(gx, gy), `${id}: Startfeld`);
    assert.equal(frei, roh, `${id}: ${roh - frei} begehbare Felder liegen in einer abgeschlossenen Tasche`);
    assert.equal(d.size, frei, `${id}: ${frei - d.size} begehbare Felder sind vom Start aus nicht erreichbar`);
    for (const q of tueren(id)) assert.ok(d.has(`${q.x},${q.y}`), `${id}: Tür ${q.name} bei ${q.x},${q.y} ist nicht erreichbar`);
    t.diagnostic(`Messwert ${id}: ${frei} begehbare Felder = ${(frei * FELD * FELD).toFixed(0)} m²`);
  }
});

// Dieselbe Regel wie pruefeOrt in test/ibiza-welt/zusatzkarten.test.mjs: Dort bricht die Prüfung ab, solange die Karte park fehlt, und käme nie bis hierher
test('Stellen: jede liegt auf der Karte und höchstens ein Feld neben begehbarem Boden; kein leerer Bereich', t => {
  let n = 0;
  for (const id of ALLE) { const G = F.gitter(KARTEN[id]); for (const [o, Or] of orte(id)) for (const [art, liste] of Object.entries(Or.spots)) for (const p of liste) { n++; assert.ok(p[0] >= 0 && p[1] >= 0 && p[0] < W && p[1] < H, `${o}: ${art} ${p}`); assert.ok(G.frei(...F.naheFrei(G, p[0], p[1], 1)), `${o}: ${art} bei ${p} liegt nicht an einem begehbaren Feld`); } }
  t.diagnostic(`Messwert Stellen: ${n}`);
  for (const id of ALLE) for (const [o, Or] of orte(id)) if (o !== id) assert.ok(Object.keys(Or.spots).length, `${o}: leerer Bereich`);
});

test('Erdgeschoss: jeder Bereich des Auftrags ist ein Ort mit seinen Stellen; keine Bar', () => {
  const pflicht = { schleuse: 'halle', empfang: 'empfang', funkbuero: 'personal', gepaeckraum: 'lager', 'wc-vorraum': 'raum', wc: 'wc', kartenraum: 'lounge', treppenhalle: 'halle', aufenthaltsraum: 'lounge', gang: 'gang',
    ausruestung: 'umkleide', waeschelager: 'personal', personalraum: 'personal', personalflur: 'personal', technik: 'personal' };
  for (const [b, art] of Object.entries(pflicht)) { assert.ok(O(EG, b), `Bereich ${b} fehlt`); assert.equal(O(EG, b).kind, art, b); assert.equal(O(EG, b).teil, EG); assert.ok(Object.keys(O(EG, b).spots).length, `${b}: leerer Bereich`); }
  assert.equal(orte(EG).length, Object.keys(pflicht).length + 1);
  const n = (b, art, f = () => true) => (O(EG, b).spots[art] || []).filter(f).length;
  // Empfang als Stationsleitung: Pult mit Personal, Kasse, Schlange, Treffpunkt, Sitzgruppe
  assert.ok(n('empfang', 'theke') >= 4 && n('empfang', 'kasse') >= 1 && n('empfang', 'schlange') === 4 && n('empfang', 'treff') === 1 && n('empfang', 'sitz') >= 4);
  assert.equal(n('empfang', 'personal', p => p[2] === 'rezeption'), 2, 'zwei Plätze hinter dem Pult');
  assert.ok(n('empfang', 'geraet', p => p[2] === 'schlitten') === 1 && n('empfang', 'geraet', p => p[2] === 'eisbohrkern') === 1);
  // Ausrüstungsraum: Ausgabe, Regale, Spinde
  assert.ok(n('ausruestung', 'regal') >= 6 && n('ausruestung', 'spind') >= 1 && n('ausruestung', 'theke') >= 2 && n('ausruestung', 'schlange') === 3 && n('ausruestung', 'personal', p => p[2] === 'ausruestung') === 1);
  assert.deepEqual([...new Set(O(EG, 'ausruestung').spots.regal.map(p => p[2]))].sort(), ['helme', 'lampen', 'parkas', 'schneeschuhe', 'seile', 'ski', 'stiefel']);
  // Aufenthaltsraum mit Karten und Logbüchern
  assert.ok(n('aufenthaltsraum', 'sitz') >= 16 && n('aufenthaltsraum', 'geraet', p => p[2] === 'ofen') === 1 && n('aufenthaltsraum', 'klang', p => p[2] === 'ofen') === 1 && n('aufenthaltsraum', 'funk') === 1);
  assert.equal(orte(EG).filter(([o]) => o !== EG).reduce((a, [, Or]) => a + (Or.spots.sitz || []).length, 0), 64, 'Sitzplätze im Erdgeschoss');
  assert.ok(n('kartenraum', 'karte') === 2 && n('kartenraum', 'logbuch') === 1 && n('kartenraum', 'regal', p => p[2] === 'books') >= 4 && n('kartenraum', 'regal', p => p[2] === 'karten') === 2 && n('kartenraum', 'sitz') >= 8);
  // keine eigene Bar: kein Ort der Art bar, kein Tresen in den Aufenthaltsräumen
  for (const id of ALLE) for (const [o, Or] of orte(id)) assert.ok(!['bar', 'poolbar', 'stadtbar', 'restaurant', 'buffet'].includes(Or.kind) && !Or.tags.includes('bar') && !Or.spots.buffet, `${o}: Das Hotel hat keine Bar und kein Restaurant`);
  assert.ok(!O(EG, 'aufenthaltsraum').spots.theke && !O(EG, 'kartenraum').spots.theke);
  // Personalbereich: gekennzeichnet, mit Plätzen für das Personal
  // Kennzeichen, keine Sperre: nur-personal wertet noch kein Code aus. verboten stünde für „hier passt jemand auf“ (entdecken-ecken.test.mjs verlangt dafür eine Wache)
  for (const b of ['funkbuero', 'waeschelager', 'personalraum', 'personalflur', 'technik']) { assert.ok(!O(EG, b).tags.includes('verboten')); assert.ok(O(EG, b).tags.includes('nur-personal') && O(EG, b).tags.includes('personal'), b); assert.ok(n(b, 'personal') >= 1, `${b}: Platz fürs Personal`); }
  assert.ok(n('technik', 'geraet', p => p[2] === 'waermetauscher') === 1 && n('technik', 'geraet', p => p[2] === 'pumpe') === 1, 'Fernwärme-Übergabe');
  assert.ok(n('wc', 'wc') === 2 && n('wc', 'dusche') === 2 && n('gepaeckraum', 'geraet', p => p[2] === 'kofferbock') >= 3 && n('gepaeckraum', 'geraet', p => p[2] === 'pakete') >= 3);
});

test('Treppe zum Servicegang: Tür genau über dem Zugang „Polarhotel“ der JSON, im Personalbereich hinter der Kulissentür', () => {
  const Z = PLAN.innen.servicegaenge.tueren.find(q => q.name === 'Polarhotel'), [ox, oy] = Z.fuehrt_nach.slice(4).split(',').map(Number);
  assert.deepEqual([ox, oy], Z.feld, 'der Zugang liegt deckungsgleich unter dem Außenfeld');
  const g = tuer(EG, 'park-gaenge');
  assert.equal(g.length, 1);
  assert.deepEqual([g[0].x, g[0].y], [ox - X0, oy - Y0], 'Feld 19/30 = Außenfeld 430/248');
  assert.equal(g[0].name, Z.name, 'die Tür heißt wie in der JSON');
  const P = O(EG, 'personalflur');
  assert.ok(P.spots.tuer.some(p => p[2] === 'park-gaenge'), 'die Tür steht im Ortsverzeichnis beim Personalflur');
  assert.ok(P.spots.aufzug?.some(p => p[2] === 'last'), 'Lastenaufzug neben der Treppe');
  // die Kulissentür: je eine Stelle auf der Gastseite (Gang) und der Personalseite; nur durch sie und das Funkbüro kommt man in den Personalbereich
  assert.equal(O(EG, 'gang').spots.kulissentuer.length, 1); assert.equal(P.spots.kulissentuer.length, 1);
  const [kx, ky] = O(EG, 'gang').spots.kulissentuer[0].map(Math.floor), m = KARTEN[EG], zu = { ...m, layouts: [{ ...m.layouts[0], map: rows(EG).map((r, y) => [...r].map((c, x) => (x === kx && y > ky && y <= ky + 3 ? '#' : c)).join('')) }] };
  const G = F.gitter(zu), d = new Set(['1,17']), q = [[1, 17]];
  for (let k = 0; k < q.length; k++) { const [x, y] = q[k]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const s = `${x + a},${y + b}`; if (!d.has(s) && G.frei(x + a, y + b)) { d.add(s); q.push([x + a, y + b]); } } }
  assert.ok(!d.has(`${g[0].x},${g[0].y + 1}`), 'ohne die Kulissentür ist die Treppe vom Eingang aus nicht zu erreichen');
});

test('Temperierter Gang: führt vom Treppenhaus an die Südwand zur Tür nach park-polarhalle', t => {
  const h = tuer(EG, 'park-polarhalle');
  assert.equal(h.length, 1);
  assert.deepEqual([h[0].x, h[0].y], [34, 33], 'Tür im Feld 34/33 der Südwand (Außenfeld 445/251), dahinter Notgasse 8 und die Halle');
  assert.ok(rand(34, 33));
  const Gg = O(EG, 'gang');
  assert.ok(Gg.spots.tuer.some(p => p[2] === 'park-polarhalle') && Gg.spots.klang?.some(p => p[2] === 'heizung') && Gg.spots.sitz?.length >= 4 && Gg.spots.geraet?.filter(p => p[2] === 'heizung').length >= 2);
  const d = weiten(EG, [[34, 32]]), lang = d.get('16,22');
  t.diagnostic(`Messwert Gang: ${lang} Felder = ${(lang * FELD).toFixed(0)} m von der Treppenhalle bis zur Tür der Halle`);
  assert.ok(lang >= 20 && lang <= 34);
});

test('80 Forscherkabinen: Orte der Art zimmer mit Nummer, Tür am Flur, Koje, Bad, Spind mit Safe, Bullauge, Messgerät und Funk', t => {
  const je = DECKS.map(id => zimmer(id).length), nummern = new Set(); let betten = 0, zweier = 0, etagen = 0;
  t.diagnostic(`Messwert Zimmer: ${je.join(' + ')} = ${je.reduce((a, b) => a + b, 0)} (Auftrag: 80)`);
  assert.deepEqual(je, [28, 28, 24]);
  assert.equal(je.reduce((a, b) => a + b, 0), 80, 'Auftrag und Abnahmepunkt 11: 80 Zimmer');
  assert.equal(zimmer(EG).length, 0);
  DECKS.forEach((id, k) => {
    const G = F.gitter(KARTEN[id]), tuerStellen = stellen(id, 'kabinentuer');
    assert.equal(tuerStellen.length, je[k], `${id}: eine Türstelle je Kabine`);
    for (const [o, Z] of zimmer(id)) {
      const nr = +o.split('.zimmer-')[1], [x0, y0, x1, y1] = Z.rect, B = Z.spots.bett;
      const zwei = Z.tags.includes('zweier'), etage = Z.tags.includes('etagenkoje'); betten += B.length; zweier += zwei; etagen += etage;
      assert.equal(B.length, zwei || etage ? 2 : 1, `${o}: Doppelkoje, zwei Einzelkojen oder Etagenkoje`);
      if (zwei) { // jede Stelle in der Mitte der eigenen Koje, nicht auf der Fuge
        const [a, b] = B.map(q => q[0]).sort((p, q) => p - q);
        assert.ok(b - a === 1 && [a, b].every(v => v % 1 === 0.5), `${o}: Bettstellen ${a} und ${b}`);
      }
      if (etage) assert.ok(B[0][0] === B[1][0] && B[0][2] === 'oben' && B[1][2] === 'unten' && Math.abs(B[1][1] - B[0][1] - 1) < 0.01, `${o}: ein Bett über dem anderen`);
      assert.ok(Z.spots.sitz?.length >= 1, `${o}: Hocker am Pult`);
      assert.ok(Math.floor(nr / 100) === k + 1 && !nummern.has(nr), `${o}: Nummer`); nummern.add(nr);
      assert.ok(Z.name.endsWith(` ${nr}`) && Z.teil === id && Z.tags.includes(`deck-${k + 1}`), o);
      for (const art of ['bett', 'wc', 'dusche', 'safe', 'bullauge']) assert.ok(Z.spots[art]?.length >= 1, `${o}: Stelle ${art} fehlt`);
      assert.ok(Z.spots.geraet.some(p => p[2] === 'messpult') && Z.spots.geraet.some(p => p[2] === 'waschbecken') && Z.spots.geraet.some(p => p[2] === 'spind'), `${o}: Messpult, Waschbecken, Spind`);
      assert.ok(Z.spots.klang.some(p => p[2] === 'funk'), `${o}: Funkgeräusche`);
      // Tür: Stelle im Flur genau vor der Schleuse der Kabine, von dort ist die Kabine zu Fuß erreichbar
      const T = tuerStellen.filter(q => q.p[2] === nr);
      assert.equal(T.length, 1, `${o}: genau eine Türstelle`);
      assert.ok(/\.flur-(nord|sued)$/.test(T[0].o) && Z.tags.includes(T[0].o.split('.')[1]), `${o}: Türstelle liegt im Flur`);
      const [tx, ty] = T[0].p.map(Math.floor);
      assert.ok(tx >= x0 && tx <= x1 && (ty === y1 + 1 || ty === y0 - 1), `${o}: Türstelle ${tx},${ty} liegt nicht vor der Kabine ${Z.rect}`);
      const seen = new Set([`${tx},${ty}`]), q = [[tx, ty]]; let drinnen = 0;
      for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + a, v = y + b; if (u < x0 || u > x1 || v < y0 || v > y1 || seen.has(`${u},${v}`) || !G.frei(u, v)) continue; seen.add(`${u},${v}`); q.push([u, v]); drinnen++; } }
      assert.ok(drinnen >= 8, `${o}: von der Tür aus sind nur ${drinnen} Felder der Kabine begehbar`);
      for (const art of ['bett', 'wc', 'dusche']) { const [bx, by] = Z.spots[art][0]; assert.ok([...seen].some(s => { const [u, v] = s.split(',').map(Number); return Math.max(Math.abs(u + 0.5 - bx), Math.abs(v + 0.5 - by)) <= 1.5; }), `${o}: ${art} liegt nicht an einem Feld, das man von der Tür aus erreicht`); }
    }
  });
  assert.equal(nummern.size, 80);
  t.diagnostic(`Messwert Betten: ${betten}, Zweierkabinen ${zweier}, Etagenkojen ${etagen}`);
  assert.deepEqual([betten, zweier, etagen], [104, 10, 14]);
});

test('Premiumzimmer: 24 Kabinen auf Deck 3 mit Polarlicht-Glasdecke, davon 4 Suiten; darunter keine', () => {
  const alle = DECKS.flatMap(id => zimmer(id)), premium = alle.filter(([, Z]) => Z.tags.includes('premium'));
  assert.equal(premium.length, 24);
  assert.ok(premium.every(([o, Z]) => Z.map === DECKS[2] && Z.tags.includes('glasdecke') && Z.spots.glasdecke?.length === 1));
  assert.ok(alle.filter(([, Z]) => !Z.tags.includes('premium')).every(([, Z]) => !Z.spots.glasdecke && !Z.tags.includes('glasdecke')));
  const suiten = premium.filter(([, Z]) => Z.tags.includes('suite'));
  assert.equal(suiten.length, 4);
  for (const [o, Z] of suiten) assert.ok(Z.rect[2] - Z.rect[0] === 8 && Z.spots.geraet.some(p => p[2] === 'wanne') && Z.spots.geraet.some(p => p[2] === 'ofen') && Z.spots.sitz?.length >= 3, `${o}: doppelt breit, Wanne, Ofen, Sofa`);
});

test('Treppen und Aufzug: Treppen verbinden die Geschosse der Reihe nach, der Aufzug die übrigen; jedes Geschoss ist mit jedem in einem Schritt verbunden', () => {
  const N = F.baueNetz(Object.fromEntries(ALLE.map(id => [id, KARTEN[id]]))), kante = (a, b) => N.kanten[a]?.find(e => e.zu === b);
  ALLE.slice(0, -1).forEach((id, k) => {
    const oben = ALLE[k + 1];
    assert.deepEqual(kante(id, oben), { zu: oben, x: 21, y: 12, zx: 23, zy: 12 }, `${id} hinauf: von der linken Treppe an die rechte des Decks darüber`);
    assert.deepEqual(kante(oben, id), { zu: id, x: 23, y: 12, zx: 21, zy: 12 }, `${oben} hinab`);
    assert.deepEqual(tuer(id, oben).map(q => [q.x, q.y]), [[21, 12], [22, 12]]);
    assert.deepEqual(tuer(oben, id).map(q => [q.x, q.y]), [[23, 12], [24, 12]]);
  });
  // Aufzug: Kabine 1 (Feld 18) fährt Erdgeschoss - Deck 2 und Deck 1 - Deck 3, Kabine 2 (Feld 19) Erdgeschoss - Deck 3; Ankunft an derselben Kabine
  for (const [a, b, x] of [[0, 2, 18], [1, 3, 18], [0, 3, 19]]) for (const [von, nach] of [[a, b], [b, a]]) {
    assert.deepEqual(kante(ALLE[von], ALLE[nach]), { zu: ALLE[nach], x, y: 12, zx: x, zy: 12 }, `Aufzug ${ALLE[von]} nach ${ALLE[nach]}`);
    assert.match(tuer(ALLE[von], ALLE[nach])[0].name, /^Aufzug [12] (zu Deck [1-3]|ins Erdgeschoss)$/);
  }
  for (const a of ALLE) for (const b of ALLE) if (a !== b) assert.ok(kante(a, b), `${a} nach ${b}: keine Tür`);
  const lift = id => stellen(id, 'aufzug').filter(q => q.p[2] !== 'last').map(q => q.p.slice(0, 2).join('/')).sort();
  for (const id of ALLE) assert.deepEqual(lift(id), ['18.5/13.5', '19.5/13.5'], `${id}: zwei Kabinen, überall über denselben Feldern`);
  for (const id of DECKS) assert.ok(O(id, 'deckhalle').spots.aufzug.length === 2 && O(id, 'deckhalle').tags.includes('treppe'));
  // Ostgang zwischen den Fluren, Trockenkammer, Etagenkammer
  for (const id of DECKS) assert.ok(O(id, 'ostgang').kind === 'lounge' && O(id, 'trockenkammer').spots.regal?.length === 1 && O(id, 'etagenkammer').spots.personal?.length === 1 && O(id, 'etagenkammer').spots.geraet.some(p => p[2] === 'putzwagen'), id);
  assert.ok(O(DECKS[0], 'ostgang').spots.funk.length === 2 && O(DECKS[1], 'ostgang').spots.geraet.filter(p => p[2] === 'eisbohrkern').length === 3 && O(DECKS[2], 'ostgang').spots.liege.length === 3 && O(DECKS[2], 'ostgang').spots.glasdecke.length === 1);
  // jedes Deck hat seinen eigenen Raum
  assert.ok(O(DECKS[0], 'funkraum').spots.funk?.length >= 2 && O(DECKS[1], 'messwarte').spots.geraet.some(p => p[2] === 'seismograph') && O(DECKS[2], 'observatorium').spots.geraet.some(p => p[2] === 'teleskop'));
});

// Wege von draußen, aus der Halle und aus den Servicegängen in die Kabinen: durch Empfang, Treppe und Aufzug, nie über eine Fluchttreppe. Fehlt eine Nachbarkarte
// im Branch, steht hier ein Stellvertreter: das Raster der JSON mit der Tür zum Hotel, für Halle und Gänge ein Raum mit einer Tür.
test('Türnetz: Von draußen und aus der Halle führt jeder Weg in eine Kabine durch das Erdgeschoss, und genauso zurück', t => {
  const raum = { legend: { a: { enter: EG }, b: { enter: 'back' } }, layouts: [{ map: ['#a###', '#...#', '#...#', '#b###'], gate: [1, 1] }], welt: {} };
  const [tx, ty] = PLAN.aussen.gebaeude_eingang.polarhotel, park = KARTEN.park || { legend: { h: { enter: EG } }, layouts: [{ map: PLAN.aussen.raster.map((r, y) => (y === ty ? `${r.slice(0, tx)}h${r.slice(tx + 1)}` : r)), gate: [280, 420] }], welt: { hin: 'x' } };
  const halle = KARTEN['park-polarhalle'] || { ...raum, welt: { tuer: { karte: 'park', at: PLAN.aussen.gebaeude_eingang.polarhalle || [406, 258] } } }, gaenge = KARTEN['park-gaenge'] || { ...raum, legend: { a: { enter: EG } } };
  const N = F.baueNetz({ park, 'park-gaenge': gaenge, 'park-polarhalle': halle, ...Object.fromEntries(ALLE.map(id => [id, KARTEN[id]])) }), weg = (a, b) => F.reiseweg({ N }, a, b);
  for (const id of DECKS) for (const e of N.kanten[id]) assert.ok(ALLE.includes(e.zu), `${id}: Kante nach ${e.zu} am Haus vorbei`);
  for (const e of N.kanten.park) assert.ok(!DECKS.includes(e.zu), `park: Kante nach ${e.zu} am Haus vorbei`);
  const vor = { karte: 'park', x: tx - 6, y: ty }, [hx, hy] = halle.layouts[0].map.flatMap((r, y) => [...r].map((c, x) => [x, y, c])).find(q => halle.legend[q[2]]?.enter === EG), drueben = { karte: 'park-polarhalle', x: hx, y: hy };
  DECKS.forEach((id, k) => zimmer(id).forEach(([o, Z]) => {
    const da = { karte: id, x: Z.spots.bett[0][0], y: Z.spots.bett[0][1] };
    for (const [aussen, tuerfeld] of [[vor, '0/17'], [drueben, '34/33']]) {
      const hin = weg(aussen, da), her = weg(da, aussen);
      assert.deepEqual([hin.map(l => l.karte), her.map(l => l.karte)], [[aussen.karte, EG, id], [id, EG, aussen.karte]], `${o}: Weg von ${aussen.karte}`);
      assert.equal(`${hin[1].x0}/${hin[1].y0}`, tuerfeld, `${o}: hinein`); assert.equal(`${her[1].x1}/${her[1].y1}`, tuerfeld, `${o}: hinaus`);
      assert.equal(`${hin[1].x1}/${hin[1].y1}`, ['21/12', '18/12', '19/12'][k], `${o}: Treppe oder Aufzug`);
    }
  }));
  t.diagnostic(`Messwert Türnetz: ${DECKS.flatMap(zimmer).length} Kabinen × 2 Startpunkte × 2 Richtungen, park ${KARTEN.park ? 'aus dem Verzeichnis' : 'als Stellvertreter'}`);
});

// Draußen: Solange die Karte park fehlt, gilt das Raster der JSON, dazu Notgasse 8 der Karte park (Ostwand des Hotels und Streifen zwischen Hotel und Halle)
const gasse8 = (x, y) => (x >= 455 && x <= 457 && y >= 235 && y <= 254) || (y >= 252 && y <= 254 && x >= X0 && x <= 457);
const draussenFrei = (x, y) => (KARTEN.park ? '.,:_=+P'.includes(rows('park')[y][x]) || KARTEN.park.legend[rows('park')[y][x]] : '.,=_PD'.includes(PLAN.aussen.raster[y][x]) || gasse8(x, y));
test('Rettungswege: aus jedem Flur führt eine Tür ins Freie; jede nennt ihr begehbares Feld draußen; Messwert ist der längste Weg bis zur nächsten Tür', t => {
  const zahl = { [EG]: 5 };
  for (const id of ALLE) {
    const aus = freie(id), not = stellen(id, 'notausgang');
    assert.equal(aus.length, zahl[id] || 3, `${id}: Türen ins Freie`);
    assert.equal(not.length, aus.length, `${id}: je Tür eine Stelle`);
    for (const { o, p } of not) {
      const m = /^park:(\d+),(\d+)$/.exec(p[2]);
      assert.ok(m, `${o}: Feld draußen fehlt`);
      const [ax, ay] = [+m[1], +m[2]], i = ax - X0, j = ay - Y0;
      assert.ok(draussenFrei(ax, ay), `${o}: ${ax}/${ay} ist draußen nicht begehbar`);
      assert.ok(!drin(i, j) || (id === EG && ax === X0), `${o}: ${ax}/${ay} liegt noch im Haus`);
      const t0 = aus.find(q => Math.abs(q.x + 0.5 - p[0]) + Math.abs(q.y + 0.5 - p[1]) <= 1.01);
      assert.ok(t0, `${o}: an der Stelle ${p} ist keine Außentür`);
      assert.ok(t0.enter === 'back' || t0.enter === p[2], `${o}: Die Tür führt nach ${t0.enter}`);
      // Tür zu ebener Erde: das Feld liegt direkt davor; Fluchttreppe eines Decks: sie läuft an der Außenwand höchstens acht Felder weit
      assert.ok(Math.abs(i - t0.x) + Math.abs(j - t0.y) <= (id === EG ? 1 : 9), `${o}: das Feld draußen liegt nicht an der Tür`);
    }
    const d = weiten(id, aus.map(q => [q.x, q.y])), weit = Math.max(...d.values());
    t.diagnostic(`Messwert ${id}: ${aus.length} Türen ins Freie, längster Weg zur nächsten ${weit} Felder = ${(weit * FELD).toFixed(0)} m`);
    assert.ok(weit <= 50, `${id}: ${weit} Felder`);
  }
  // jeder Ort der Art gang und jeder Personalflur hat seine eigene Tür
  const flure = ALLE.flatMap(id => orte(id).filter(([, o]) => o.kind === 'gang' || o.tags.includes('gang')));
  t.diagnostic(`Messwert Flure: ${flure.map(([o]) => o).join(', ')}`);
  assert.equal(flure.length, 8);
  for (const [o, F0] of flure) assert.ok(F0.spots.notausgang?.length >= 1 && F0.spots.tuer?.some(p => F0.spots.notausgang.some(q => q[2] === p[2])), `${o}: Tür ins Freie`);
  for (const id of DECKS) for (const f of ['flur-nord', 'flur-sued']) assert.ok(O(id, f).spots.klang?.some(p => p[2] === 'funk'), `${id}.${f}: Funklautsprecher`);
  for (const b of ['schleuse', 'aufenthaltsraum', 'ausruestung']) assert.equal(O(EG, b).spots.notausgang?.length, 1, `Erdgeschoss: ${b}`);
});

test('Übergabe: nennt Zimmerpreis, Zimmerzahl, Premiumzimmer und was erfunden ist', () => {
  const doc = readFileSync(root + 'docs/park/innen-polarhotel.md', 'utf8');
  for (const s of ['340 Euro', '80 ', '24 Premium', 'erfunden', 'kabinentuer', 'park-polarhalle', 'park-gaenge']) assert.ok(doc.includes(s), `docs/park/innen-polarhotel.md nennt „${s}“ nicht`);
});
