// Park-Welt: Innenräume Betriebshof, Toiletten, Flughafen-Lounge (tools/park/innen_betrieb.py, docs/park/innen-betrieb.md).
// Geprüft wird gegen die Karten-JSON (tools/park/data/imaginelane-karte.json) und gegen die Zahlen aus Auftrag und Detailbuch.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { KARTEN } from '../../js/park/karten/index.js';
import { ZUSATZ_ORTE as ORTE } from '../../js/park/orte/index.js';
import { gitter, naheFrei } from '../../js/ibiza/figuren.js';

const wurzel = new URL('../../', import.meta.url);
const JSONKARTE = JSON.parse(readFileSync(new URL('tools/park/data/imaginelane-karte.json', wurzel), 'utf8'));
const AUSSEN = JSONKARTE.aussen, TREPPEN = JSONKARTE.innen.servicegaenge.tueren, FELD = 1.28;
const HAEUSER = { zentrale: ['-og1', '-og2'], kantine: [], werkstatt: [], sanitaet: [], lager: [], energie: [] };
const ALLE = ['park-wc', 'park-lounge', ...Object.entries(HAEUSER).flatMap(([k, og]) => ['', ...og].map(g => `park-${k}${g}`))];
const reihen = id => KARTEN[id].layouts[0].map;
const frei = id => { const R = reihen(id), L = KARTEN[id].legend; return (x, y) => { const c = R[y]?.[x]; return c != null && ('.P'.includes(c) || !!L[c]); }; };
const felder = (id, ja) => reihen(id).flatMap((r, y) => [...r].flatMap((c, x) => (ja(c, x, y) ? [[x, y]] : [])));
const tueren = id => Object.fromEntries(Object.entries(KARTEN[id].legend).map(([c, D]) => [D.enter, { name: D.name, felder: felder(id, q => q === c) }]));
const stellen = (id, art, merkmal) => Object.entries(ORTE).filter(([o, O]) => o === id || O.teil === id).flatMap(([, O]) => O.spots[art] || []).filter(p => merkmal == null || p[2] === merkmal);
function flut(id, start, gesperrt = () => false) {
  const ok = frei(id), vor = new Set([start.join()]), q = [start];
  while (q.length) { const [x, y] = q.shift(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [x + a, y + b]; if (!vor.has(n.join()) && ok(...n) && !gesperrt(...n)) { vor.add(n.join()); q.push(n); } } }
  return vor;
}
const messwert = (t, ...x) => t.diagnostic(x.join(' '));

test('Zehn Karten sind eingetragen, gebacken und haben einen Ausgang', () => {
  assert.equal(ALLE.length, 10);
  for (const id of ALLE) {
    const m = KARTEN[id]; assert.ok(m, `${id} fehlt in js/park/karten/index.js`);
    assert.equal(tueren(id)[m.legend.x.enter].felder.length, 1, `${id}: genau ein Ausgang`);
    assert.ok(m.welt.tuer?.karte && m.welt.tuer.at.length === 2, `${id}: welt.tuer fehlt`);
    assert.equal(m.welt.massstab, FELD, id); assert.equal(m.bake.dir, `art/park/karte-${id}`);
    const R = reihen(id);
    for (let y = 0; y * 16 < R.length; y++) for (let x = 0; x * 16 < R[0].length; x++) assert.ok(existsSync(new URL(`${m.bake.dir}/base-0-${x}-${y}.webp`, wurzel)), `${id}: Bildstück ${x}-${y} fehlt`);
    assert.ok(ORTE[id] && Object.values(ORTE).filter(o => o.teil === id).length >= 3, `${id}: Bereiche fehlen`);
  }
});

test('Deckungsgleich mit der Karten-JSON: Größe, Umriss, Türfeld, Treppe zum Servicegang', t => {
  for (const [k, og] of Object.entries(HAEUSER)) {
    const [x0, y0, x1, y1] = AUSSEN.orte[k].rechteck, [tx, ty] = AUSSEN.gebaeude_eingang[k];
    for (const id of ['', ...og].map(g => `park-${k}${g}`)) {
      const R = reihen(id); assert.deepEqual([R[0].length, R.length], [x1 - x0 + 1, y1 - y0 + 1], `${id}: Größe des rechteck`);
      const ok = frei(id), aus = felder(id, (c, x, y) => ok(x, y) && !'#D'.includes(AUSSEN.raster[y0 + y][x0 + x]));
      assert.deepEqual(aus, [], `${id}: begehbar außerhalb des Umrisses`);
    }
    const id = `park-${k}`, T = tueren(id), [ax, ay] = T.back.felder[0], weit = Math.max(Math.abs(ax + x0 - tx), Math.abs(ay + y0 - ty));
    assert.deepEqual(KARTEN[id].welt.tuer, { karte: 'park', at: [tx, ty] }, id);
    assert.ok(weit <= (k === 'energie' ? 2 : 0), `${id}: Ausgang ${weit} Felder neben dem Türfeld`); // Nordostecke: Der Baukasten kennt keine Tür in der obersten Zeile
    const S = TREPPEN.filter(({ feld: [x, y] }) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
    assert.equal(S.length, k === 'werkstatt' ? 0 : 1, `${id}: Treppen der JSON im Umriss`);
    for (const s of S) { assert.deepEqual(T['park-gaenge'].felder, [[s.feld[0] - x0, s.feld[1] - y0]], `${id}: Treppe zum Servicegang`); assert.equal(T['park-gaenge'].name, s.name); }
    messwert(t, id, `${x1 - x0 + 1} x ${y1 - y0 + 1} Felder, Ausgang ${ax},${ay}, Treppe ${S.map(s => [s.feld[0] - x0, s.feld[1] - y0]).join() || 'keine in der JSON'}`);
  }
});

test('Begehbare Fläche hängt zusammen, Geschosse der Verwaltung sind in beide Richtungen verbunden', t => {
  for (const id of ALLE) {
    const ok = frei(id), alle = felder(id, (c, x, y) => ok(x, y)), da = flut(id, KARTEN[id].layouts[0].gate);
    assert.deepEqual(alle.filter(p => !da.has(p.join())), [], `${id}: abgeschnittene Felder`);
    for (const art of ['personal', 'schlange', 'ansehen', 'aufzug', 'tor', 'abholung', 'treff']) for (const [x, y] of stellen(id, art)) {
      const f = [Math.floor(x), Math.floor(y)]; // hinter einem Tresen steht das Personal auf dem Feld des Tresens (wie im Resort): dann zählt das Feld davor oder dahinter
      assert.ok(ok(...f) || (art === 'personal' && (ok(f[0], f[1] - 1) || ok(f[0], f[1] + 1))), `${id}: ${art} ${x},${y} steht nicht auf freiem Boden`);
    }
    const G = gitter(KARTEN[id]), O = Object.entries(ORTE).filter(([, o]) => o.map === id); // wie zusatzkarten.test.mjs: jede Stelle liegt höchstens ein Feld neben freiem Boden
    for (const [oid, o] of O) for (const [art, liste] of Object.entries(o.spots)) for (const p of liste) assert.ok(G.frei(...naheFrei(G, ...(art === 'bildschirm' ? [p[5], p[6]] : p.slice(0, 2)), 1)), `${oid}: ${art} ${p} ist nicht erreichbar`);
    messwert(t, id, `${alle.length} begehbare Felder, ${O.reduce((n, [, o]) => n + Object.values(o.spots).flat().length, 0)} Stellen`);
  }
  assert.ok(tueren('park-zentrale')['park-zentrale-og1'] && tueren('park-zentrale-og1')['park-zentrale'] && tueren('park-zentrale-og1')['park-zentrale-og2'] && tueren('park-zentrale-og2')['park-zentrale-og1']);
  assert.equal(KARTEN['park-zentrale-og2'].welt.frei, true, 'das Dach liegt unter freiem Himmel');
});

test('Die Treppe zum Servicegang liegt hinter einer Kulissentür: Ohne diese Tür führt vom Ausgang kein Weg hin', t => {
  for (const k of Object.keys(HAEUSER)) {
    const id = `park-${k}`, g = tueren(id)['park-gaenge'];
    if (!g) { assert.equal(k, 'werkstatt'); continue; }
    const zu = stellen(id, 'kulissentuer').map(([x, y]) => [Math.floor(x), Math.floor(y)].join());
    assert.equal(zu.length, 1, `${id}: eine Kulissentür`);
    const ohne = flut(id, KARTEN[id].layouts[0].gate, (x, y) => zu.includes([x, y].join()));
    assert.ok(!ohne.has(g.felder[0].join()), `${id}: die Treppe ist offen erreichbar`);
    messwert(t, id, `Kulissentür ${zu[0]} vor der Treppe ${g.felder[0]}`);
  }
});

test('Nichts steht im Weg: Stühle der Kantine und des Besprechungsraums auf freiem Boden, vor jedem Rolltor und Aufzug ist frei', () => {
  for (const [id, n] of [['park-kantine', 64], ['park-zentrale-og1', 8]]) {
    const ok = frei(id), S = stellen(id, 'sitz'); assert.equal(S.length, n, id);
    assert.deepEqual(S.filter(([x, y]) => !ok(Math.floor(x), Math.floor(y))), [], `${id}: verstellte Stühle`);
  }
  for (const id of ['park-lager', 'park-werkstatt']) for (const [x, y, was] of stellen(id, 'tor')) for (const u of [x - 1, x, x + 1]) assert.ok(frei(id)(Math.floor(u), Math.floor(y)), `${id}: vor dem Tor ${was} steht etwas (${u},${y})`);
  for (const id of ['park-zentrale', 'park-kantine', 'park-lager']) for (const [x, y, was] of stellen(id, 'aufzug')) assert.ok(frei(id)(Math.floor(x), Math.floor(y)), `${id}: vor dem Aufzug ${was} steht etwas`);
});

test('Bereiche aus Auftrag und Detailbuch sind eigene Orte mit ihren Stellen', () => {
  const soll = {
    'park-zentrale': { empfang: 'personal theke tuer', personal: 'personal geraet', buchhaltung: 'personal geraet safe', treppenhaus: 'aufzug tuer', flur: 'spind sitz' },
    'park-zentrale-og1': { direktion: 'personal', marketing: 'personal', it: 'personal geraet', besprechung: 'dashboard sitz tisch', bereichsleitung: 'personal tuer', treppenhaus: 'tuer' },
    'park-zentrale-og2': { drohnenstation: 'drohne personal', photovoltaik: 'geraet', klimatechnik: 'geraet' },
    'park-kantine': { kueche: 'aufzug geraet personal', kuehlzelle: 'geraet regal', spuelkueche: 'geraet rueckgabe personal', muellschleuse: 'wertstoff tuer', ausgabe: 'buffet schlange', abholfenster: 'abholung', gastraum: 'sitz tisch rueckgabe tuer' },
    'park-werkstatt': { schreinerei: 'geraet personal regal', malerei: 'geraet personal', schlosserei: 'geraet personal', animatronik: 'animatronik personal', kulissen: 'kulissenteil tor' },
    'park-sanitaet': { behandlung: 'behandlung geraet personal', bereitschaft: 'bett spind sitz bildschirm', fahrzeughalle: 'fahrzeug einstieg tor tuer', zugang: 'tuer' },
    'park-lager': { rampe: 'tor palette', warenannahme: 'personal geraet', pforte: 'personal tuer', kuehlschleuse: 'palette', aufzuege: 'aufzug tuer', muellpresse: 'geraet', leergut: 'palette', wertstoffe: 'wertstoff' },
    'park-energie': { trafostation: 'geraet', schaltanlage: 'geraet personal', 'generator-1': 'geraet', 'generator-2': 'geraet', tank: 'geraet', zugang: 'tuer', waescherei: 'geraet personal', kontrolle: 'geraet personal regal', kostuemfundus: 'kostueme personal' },
    'park-wc': { damen: 'wc', herren: 'wc', barrierefrei: 'wc geraet', wickelraum: 'wickeltisch', vorraum: 'schild schlange tuer', putzecke: 'personal' },
    'park-lounge': { vorschau: 'ansehen', 'nische-maschinen': 'modell', 'nische-hafen': 'modell', 'nische-dschungel': 'modell', 'nische-polar': 'modell', buchung: 'personal theke', checkin: 'personal schlange', transfer: 'personal treff tuer', erfrischung: 'buffet' },
  };
  for (const [id, B] of Object.entries(soll)) for (const [b, arten] of Object.entries(B)) {
    const O = ORTE[`${id}.${b}`]; assert.ok(O && O.teil === id && O.name, `${id}.${b} fehlt`);
    for (const a of arten.split(' ')) assert.ok(O.spots[a]?.length, `${id}.${b}: Stelle ${a} fehlt`);
  }
});

test('Zählungen aus Auftrag und Detailbuch', t => {
  const z = (soll, was, ist) => { messwert(t, was, ist); assert.equal(ist, soll, was); };
  z(2, 'Drohnen auf dem Verwaltungsdach', stellen('park-zentrale-og2', 'drohne').length);
  z(3, 'Plätze der Parkdirektion (Detailbuch H: 3 Direktion)', ORTE['park-zentrale-og1.direktion'].spots.personal.length);
  z(4, 'Plätze der Bereichsleitungen (Detailbuch H: 4)', ORTE['park-zentrale-og1.bereichsleitung'].spots.personal.length);
  z(1, 'Qualitäts-Dashboard im Besprechungsraum', stellen('park-zentrale-og1', 'dashboard').length);
  const buero = ['park-zentrale.personal', 'park-zentrale.buchhaltung', 'park-zentrale.empfang', 'park-zentrale-og1.marketing', 'park-zentrale-og1.it'].reduce((n, o) => n + ORTE[o].spots.personal.length, 0);
  z(18, 'Plätze der Verwaltung (Detailbuch H: 18)', buero);
  z(64, 'Sitzplätze der Kantine (keine Zahl im Detailbuch)', stellen('park-kantine', 'sitz').length);
  z(4, 'Gewerke der Werkstatt mit Platz (Schreiner, Maler, Schlosser, Animatronik)', new Set(stellen('park-werkstatt', 'personal').map(p => p[2])).size);
  assert.deepEqual(new Set(ORTE['park-werkstatt.kulissen'].spots.kulissenteil.map(p => p[2])), new Set(['maschinen', 'hafen', 'dschungel', 'polar']), 'je Welt ein Kulissenteil in Arbeit');
  assert.deepEqual(stellen('park-sanitaet', 'fahrzeug').map(p => p[2]).sort(), ['loeschfahrzeug', 'notarztwagen']);
  z(2, 'Prüfplätze der Warenannahme (Detailbuch G1: zwei Personen)', ORTE['park-lager.warenannahme'].spots.personal.length);
  z(2, 'Aufzüge zum Zentrallager', stellen('park-lager', 'aufzug').length);
  z(2, 'Notstromgeneratoren', ['generator-1', 'generator-2'].flatMap(g => stellen('park-energie', 'geraet', g)).length);
  const [a, b] = [ORTE['park-energie.generator-1'].rect, ORTE['park-energie.generator-2'].rect], im = ([p, q, r, s], x, y) => x >= p && x <= r && y >= q && y <= s;
  const vonA = flut('park-energie', [a[0] + 1, a[1]], (x, y) => y < a[1]); // ohne den Weg durch die Brandschutztür kommt man nicht von einem Generator zum anderen
  assert.ok(vonA.size > 0 && ![...vonA].some(p => im(b, ...p.split(',').map(Number))), 'die Generatoren stehen in getrennten Räumen');
  assert.equal(stellen('park-energie', 'geraet', 'tank').length, 1);
  assert.deepEqual(stellen('park-energie', 'kostueme').map(p => p[2]).sort(), ['dschungel', 'hafen', 'maschinen', 'polar']);
});

test('Toiletten: eine Karte für alle 18 Anlagen der JSON', t => {
  const wc = Object.keys(AUSSEN.orte).filter(k => k.startsWith('wc-'));
  assert.equal(wc.length, 18);
  for (const k of wc) { const [x, y] = AUSSEN.gebaeude_eingang[k]; assert.equal(AUSSEN.raster[y][x], 'D', `${k}: Türfeld ${x},${y}`); }
  assert.equal(KARTEN['park-wc'].legend.x.enter, 'back', 'hinaus geht es dorthin, woher man kam');
  assert.ok(wc.some(k => AUSSEN.gebaeude_eingang[k].join() === KARTEN['park-wc'].welt.tuer.at.join()));
  // ein Leuchtkasten mit leerer Scheibe, dazu je Welt ein Schild als Bild: Welches hängt, entscheidet die Tür, durch die man kam
  const S = stellen('park-wc', 'schild'); assert.equal(S.length, 1); assert.equal(S[0].length, 5, 'Standplatz, Art, Mitte der Scheibe');
  for (const w of ['maschinen', 'hafen', 'dschungel', 'polar']) assert.ok(existsSync(new URL(`art/park/karte-park-wc/schild-${w}.webp`, wurzel)), `Schild ${w} fehlt`);
  const uebergabe = readFileSync(new URL('docs/park/innen-betrieb.md', wurzel), 'utf8');
  for (const k of wc) assert.ok(uebergabe.includes(`| \`${k}\` |`) && uebergabe.includes(AUSSEN.gebaeude_eingang[k].join(', ')), `docs/park/innen-betrieb.md nennt ${k} nicht`);
  messwert(t, 'Toilettenanlagen der JSON', wc.length, '· Toiletten in der Karte', stellen('park-wc', 'wc').length);
});

test('Flughafen-Lounge: 300 m², vier Nischen, Buchung, Check-in, Ausgang auf das Startfeld des Parks', t => {
  const flaeche = felder('park-lounge', c => c !== '#' && c !== 'x').length * FELD * FELD;
  messwert(t, 'Fläche der Lounge', flaeche.toFixed(1), 'm²');
  assert.ok(Math.abs(flaeche - 300) < 3);
  assert.deepEqual(KARTEN['park-lounge'].welt.tuer, { karte: 'park', at: AUSSEN.startfeld });
  assert.deepEqual(AUSSEN.startfeld, [280, 420]);
  assert.equal(KARTEN['park-lounge'].legend.x.name, 'Transfer zum Park');
  assert.deepEqual(stellen('park-lounge', 'ansehen').map(p => p[2]).filter(Boolean).sort(), ['dschungel', 'hafen', 'maschinen', 'polar']);
});
