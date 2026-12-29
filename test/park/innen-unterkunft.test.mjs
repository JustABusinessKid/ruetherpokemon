// Park „Imaginelane“, Stufe 8: versteckte Unterkünfte (tools/park/innen_unterkunft.py, Übergabe docs/park/innen-unterkunft.md).
// Fünf Signature-Unterkünfte, sechs Höhlenkapseln, zwei Reserveräume; Abnahmepunkt 12 des Auftrags: jede Unterkunft hat zwei Türen, eine zum
// Servicegang. Geprüft wird gegen die Karten-JSON (Lage, Raster der Außenkarte und der Servicegänge) und gegen die Tabellen F3 und F4 des Detailbuchs.
// Die Karten park, park-gaenge, park-pyramide und park-polarhalle bauen andere; hier stehen sie als Ersatz aus dem Raster der JSON.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { KARTEN } from '../../js/quest/karten/index.js';
import { ZUSATZ_ORTE as ORTE } from '../../js/ibiza/orte/index.js';
import * as F from '../../js/ibiza/figuren.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const J = JSON.parse(readFileSync(root + 'tools/park/data/imaginelane-karte.json', 'utf8'));
const AUSSEN = J.aussen.raster, GANG = J.innen.servicegaenge.raster, FELD = 1.28;

// Kennung: Name in der JSON, Art, Welt, Preis laut Detailbuch F3/F4, Größe in Feldern, Zugang (Karte, Feld), eigene Bereiche, eigene Stellen (Art: Mindestzahl oder [was, …])
const SOLL = {
  'park-u-maschinenkammer': { json: 'Maschinenkammer', art: 'signature', welt: 'maschinen', preis: 1000, gross: [19, 12], zugang: ['park-gaenge', 161, 314], bereiche: ['bad'], stellen: { aussicht: ['schienen'], geraet: ['wanne', 'ofen', 'zeichentisch', 'dampfpumpe', 'werkbank'] } },
  'park-u-dschungelversteck': { json: 'Dschungelversteck', art: 'signature', welt: 'dschungel', preis: 2000, gross: [22, 14], zugang: ['park', 386, 114], bereiche: ['bad', 'deck'], stellen: { aussicht: ['pyramide'], liege: 1, geraet: ['wanne'] } },
  'park-u-unterwasserkapsel': { json: 'Unterwasserkapsel', art: 'signature', welt: 'hafen', preis: 3000, gross: [20, 12], zugang: ['park', 165, 226], bereiche: ['bad', 'kamin', 'ausguck'], stellen: { aussicht: ['hafenbecken'], feuer: ['kamin'], sitz: 4, geraet: ['wanne', 'steuerrad'] } },
  'park-u-wasserfall': { json: 'Wasserfall', art: 'signature', welt: 'dschungel', preis: 4000, gross: [18, 14], zugang: ['park', 261, 129], bereiche: ['bad', 'wanne', 'feuer'], stellen: { aussicht: ['wasserwand'], feuer: ['feuerschale'], sitz: 4, geraet: ['wanne'] } },
  'park-u-herz-der-pyramide': { json: 'Herz der Pyramide', art: 'signature', welt: 'dschungel', preis: 5000, gross: [24, 14], zugang: ['park-pyramide', 28, 14], bereiche: ['bad', 'salon', 'butler'], stellen: { aussicht: ['schacht'], personal: ['butler'], geraet: ['wanne', 'anrichte'], sitz: 4 } },
  'park-u-untergrundgrotte': { json: 'Untergrundgrotte', art: 'hoehle', welt: 'maschinen', preis: 800, gross: [13, 10], zugang: ['park', 213, 328], bereiche: ['bad', 'ventile'], stellen: { dampf: 2 } },
  'park-u-kanalgrotte': { json: 'Kanalgrotte', art: 'hoehle', welt: 'hafen', preis: 1200, gross: [14, 10], zugang: ['park-gaenge', 210, 144], bereiche: ['bad', 'kai'], stellen: { boot: ['kahn'] } },
  'park-u-wurzelhoehle': { json: 'Wurzelhöhle', art: 'hoehle', welt: 'dschungel', preis: 1000, gross: [14, 11], zugang: ['park', 295, 142], bereiche: ['bad', 'stamm'], stellen: { tisch: 1 } },
  'park-u-wasserfallgrotte': { json: 'Wasserfallgrotte', art: 'hoehle', welt: 'dschungel', preis: 1500, gross: [15, 14], zugang: ['park', 272, 146], bereiche: ['bad', 'scheibe'], stellen: { aussicht: ['wasserfall'], geraet: ['quelle'] } },
  'park-u-grabkammer': { json: 'Grabkammer', art: 'hoehle', welt: 'dschungel', preis: 2500, gross: [15, 14], zugang: ['park-pyramide', 10, 46], bereiche: ['bad', 'beigaben'], stellen: { statue: 2, geraet: ['truhe'] } },
  'park-u-eishoehle': { json: 'Eishöhle', art: 'hoehle', welt: 'polar', preis: 2000, gross: [15, 11], zugang: ['park-polarhalle', 81, 80], bereiche: ['bad', 'station'], stellen: { aussicht: ['polarlicht'], geraet: ['funkgeraet', 'thermoskanne'] } },
  'park-u-reserve-1': { art: 'reserve', welt: 'hafen', gross: [11, 8], lage: [203, 160], zugang: ['park-gaenge', 206, 154], bereiche: ['rohbau'], stellen: { anschluss: ['wasser', 'strom', 'daten', 'luft', 'abwasser'] } },
  'park-u-reserve-2': { art: 'reserve', welt: 'polar', gross: [12, 10], lage: [373, 233], zugang: ['park-gaenge', 379, 230], bereiche: ['rohbau'], stellen: { anschluss: ['kaelte', 'strom', 'wasser', 'abwasser', 'luft'] } },
};
const GEBAEUDE = { 'park-pyramide': 'pyramide', 'park-polarhalle': 'polarhalle' };
const IDS = Object.keys(SOLL), GAESTE = IDS.filter(id => SOLL[id].art !== 'reserve');
const lage = id => SOLL[id].lage || J.unterkuenfte.find(u => u.name === SOLL[id].json).meter.map(v => Math.floor(v / FELD));
const stellen = (id, art) => Object.entries(ORTE).filter(([k]) => k === id || k.startsWith(id + '.')).flatMap(([, O]) => O.spots[art] || []);
const gangfrei = (x, y) => '.dL'.includes(GANG[y]?.[x] ?? '#');
const anWand = (raster, x, y) => [raster[y][x - 1], raster[y][x + 1], raster[y - 1][x], raster[y + 1][x]].includes('#');
// Nächstes begehbares Feld in innen.servicegaenge.raster zur Lage, das an eine Gangwand grenzt: eine Tür braucht eine Wand (bei Gleichstand das nördlichere, dann das westlichere). Ein Feld trägt nur eine Tür:
// Wollen zwei Unterkünfte dasselbe, bekommt es die nähere, die andere das nächste freie.
function gangfelder() {
  const frei = []; for (let y = 0; y < GANG.length; y++) for (let x = 0; x < GANG[y].length; x++) if (gangfrei(x, y) && anWand(GANG, x, y)) frei.push([x, y]);
  const nah = id => { const [lx, ly] = lage(id); return frei.map(([x, y]) => [x, y, (x - lx) ** 2 + (y - ly) ** 2]).sort((a, b) => a[2] - b[2] || a[1] - b[1] || a[0] - b[0]).slice(0, IDS.length + 1); };
  const liste = Object.fromEntries(IDS.map(id => [id, nah(id)])), vergeben = new Map(), aus = {};
  for (const id of [...IDS].sort((a, b) => liste[a][0][2] - liste[b][0][2])) { const p = liste[id].find(q => !vergeben.has(`${q[0]},${q[1]}`)); vergeben.set(`${p[0]},${p[1]}`, id); aus[id] = p; }
  return aus;
}
// Ersatz für die Karten der anderen: genau das Raster der JSON (Türen D, d, L begehbar), Gebäude als freie Fläche in der Größe ihres rechteck
const ersatz = (id, rows, legend = {}) => ({ id: `ibiza-${id}`, name: id, theme: 'ibiza', legend, welt: {}, layouts: [{ gate: [0, 0], map: rows }] });
function nachbarn() {
  const zeichen = i => String.fromCharCode(0x2460 + i); // je Unterkunft eine Tür im Gang, an der der Fluchtweg ankommt
  const gang = GANG.map(z => [...z.replace(/[dL]/g, '.')]), legend = {};
  IDS.forEach((id, i) => { const [x, y] = stellen(id, 'fluchtweg')[0].slice(2); gang[y][x] = zeichen(i); legend[zeichen(i)] = { name: SOLL[id].json || id, enter: id }; });
  const haus = k => { const [x0, y0, x1, y1] = J.aussen.orte[k].rechteck; return Array.from({ length: y1 - y0 + 1 }, () => '.'.repeat(x1 - x0 + 1)); };
  return { park: ersatz('park', AUSSEN.map(z => z.replace(/D/g, '.'))), 'park-gaenge': ersatz('park-gaenge', gang.map(z => z.join('')), legend),
    'park-pyramide': ersatz('park-pyramide', haus('pyramide')), 'park-polarhalle': ersatz('park-polarhalle', haus('polarhalle')) };
}

test('Abnahme 12: fünf Signature-Unterkünfte, sechs Höhlenkapseln, zwei Reserveräume; Namen und Preise wie in JSON und Detailbuch', t => {
  const art = a => IDS.filter(id => ORTE[id]?.tags.includes(a));
  assert.deepEqual([art('signature').length, art('hoehle').length, art('reserve').length], [5, 6, 2]);
  assert.deepEqual([J.unterkuenfte.filter(u => u.art === 'Signature').length, J.unterkuenfte.filter(u => u.art === 'Höhle').length], [5, 6], 'die JSON nennt fünf und sechs');
  for (const id of GAESTE) {
    const u = J.unterkuenfte.find(u => u.name === SOLL[id].json);
    assert.ok(u, `${id}: ${SOLL[id].json} steht nicht in unterkuenfte der JSON`);
    assert.equal(u.preis_eur, SOLL[id].preis, `${id}: Preis`);
    assert.equal(u.art === 'Signature' ? 'signature' : 'hoehle', SOLL[id].art, `${id}: Art`);
    assert.ok(KARTEN[id].name.includes(SOLL[id].json), `${id}: heißt ${KARTEN[id].name}`);
  }
  assert.equal(new Set(J.unterkuenfte.map(u => u.name)).size, GAESTE.length, 'jede Unterkunft der JSON hat genau eine Karte');
  assert.deepEqual(Object.keys(KARTEN).filter(k => k.startsWith('park-u-')).sort(), [...IDS].sort(), 'keine Karte park-u-* zu viel oder zu wenig');
  t.diagnostic(`Messwert: ${art('signature').length} Signature (${GAESTE.filter(id => SOLL[id].art === 'signature').map(id => SOLL[id].preis).join(', ')} Euro), ${art('hoehle').length} Höhlenkapseln (${GAESTE.filter(id => SOLL[id].art === 'hoehle').map(id => SOLL[id].preis).join(', ')} Euro), ${art('reserve').length} Reserveräume`);
});

test('jede Karte lädt, ist klein, gebacken und hat genau zwei Türen: den versteckten Zugang und den Fluchtweg zum Servicegang', t => {
  let mb = 0;
  for (const id of IDS) {
    const m = KARTEN[id], S = SOLL[id], rows = m?.layouts[0].map;
    assert.ok(m && m.id === `ibiza-${id}` && m.theme === 'ibizain', `${id}: Karte fehlt oder trägt die falsche Kennung`);
    assert.deepEqual([rows[0].length, rows.length], S.gross, `${id}: Größe in Feldern`);
    assert.ok(rows[0].length <= 24 && rows.length <= 14, `${id}: klein (höchstens 24 × 14 Felder)`);
    assert.ok(rows.every(z => z.length === rows[0].length), `${id}: kein Rechteck`);
    assert.equal(m.welt.massstab, FELD, `${id}: ein Feld ist 1,28 m wie im ganzen Park`);
    assert.ok(ORTE[id]?.map === id && ORTE[id].kind === 'unterkunft' && ['park', 'versteckt', S.art, S.welt].every(g => ORTE[id].tags.includes(g)), `${id}: Ort der ganzen Karte mit Art und Merkmalen`);
    const T = Object.entries(m.legend);
    assert.equal(T.length, 2, `${id}: genau zwei Türen`);
    assert.equal(m.legend.x?.enter, 'back', `${id}: der Zugang führt zurück an das Feld, von dem man kam`);
    const [, flucht] = T.find(([ch]) => ch !== 'x');
    assert.deepEqual([flucht.enter, flucht.name], ['park-gaenge', 'Fluchtweg · Servicegang'], `${id}: die zweite Tür führt in den Servicegang`);
    assert.equal(stellen(id, 'tuer').length, 2, `${id}: zwei Stellen tuer`);
    assert.deepEqual(stellen(id, 'tuer').map(p => p[2]).sort(), ['back', 'park-gaenge'], `${id}: Ziele der Türen`);
    assert.ok(existsSync(root + m.bake.dir + '/base-0-0-0.webp'), `${id}: gebackenes Bild fehlt`);
    mb += readdirSync(root + m.bake.dir).reduce((s, f) => s + statSync(`${root}${m.bake.dir}/${f}`).size, 0) / 1e6;
  }
  assert.ok(mb < 2, `Bilder der 13 Karten zusammen unter 2 MB (${mb.toFixed(2)})`);
  t.diagnostic(`Messwert: ${IDS.map(id => `${id.slice(7)} ${SOLL[id].gross.join('×')}`).join(', ')}; Bilder zusammen ${mb.toFixed(3)} MB`);
});

test('begehbare Fläche hängt zusammen, beide Türen sind zu Fuß erreichbar, jede Stelle liegt an einem begehbaren Feld', t => {
  const mess = [];
  for (const id of IDS) {
    const m = KARTEN[id], rows = m.layouts[0].map, G = F.gitter(m), [gx, gy] = m.layouts[0].gate, tuer = new Set(Object.keys(m.legend));
    assert.ok(G.frei(gx, gy), `${id}: Startfeld nicht begehbar`);
    const da = new Set([`${gx},${gy}`]), todo = [[gx, gy]];
    while (todo.length) { const [x, y] = todo.pop(); for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (G.frei(a, b) && !da.has(`${a},${b}`)) { da.add(`${a},${b}`); todo.push([a, b]); } }
    let frei = 0;
    rows.forEach((z, y) => [...z].forEach((c, x) => {
      if (!'.,:_=+P'.includes(c) && !tuer.has(c)) return;
      frei++;
      assert.ok(G.frei(x, y) && da.has(`${x},${y}`), `${id}: Feld ${x},${y} (${c}) ist vom Start aus nicht erreichbar`);
    }));
    assert.ok(frei >= 30, `${id}: mindestens 30 begehbare Felder (${frei})`);
    for (const [k, O] of Object.entries(ORTE)) if (O.map === id) for (const [art, liste] of Object.entries(O.spots)) for (const p of liste) // wie pruefeOrt in zusatzkarten.test.mjs
      assert.ok(G.frei(...F.naheFrei(G, p[0], p[1], 1)), `${k}: ${art} bei ${p} liegt nicht an einem begehbaren Feld`);
    mess.push(`${id.slice(7)} ${frei}`);
  }
  t.diagnostic(`Messwert begehbare Felder (mit Türen): ${mess.join(', ')}`);
});

test('versteckter Zugang: welt.tuer zeigt auf sein Feld; auf park ein Wegfeld an einer Wand, in den Gängen ein Gangfeld, sonst ein Feld im Gebäude', () => {
  for (const id of IDS) {
    const [karte, x, y] = SOLL[id].zugang, W = KARTEN[id].welt;
    assert.deepEqual(W.tuer, { karte, at: [x, y] }, `${id}: welt.tuer`);
    assert.deepEqual(stellen(id, 'zugang').map(p => p.slice(2)), [[karte, x, y]], `${id}: Stelle zugang nennt dasselbe Feld`);
    if (karte === 'park') {
      assert.ok('.,_='.includes(AUSSEN[y][x]), `${id}: Zugang ${x},${y} ist außen kein begehbares Feld (${AUSSEN[y][x]})`);
      assert.ok(anWand(AUSSEN, x, y), `${id}: der Zugang grenzt an keine Wand, hinter der er sich verstecken kann`);
    } else if (karte === 'park-gaenge') assert.ok(GANG[y][x] === '.' && anWand(GANG, x, y), `${id}: Zugang ${x},${y} ist kein Feld des Gangnetzes an einer Wand`);
    else { const [x0, y0, x1, y1] = J.aussen.orte[GEBAEUDE[karte]].rechteck; assert.ok(x >= 0 && y >= 0 && x <= x1 - x0 && y <= y1 - y0, `${id}: Zugang ${x},${y} liegt nicht im Gebäude ${karte}`); }
    const [lx, ly] = lage(id), [ax, ay] = GEBAEUDE[karte] ? [x + J.aussen.orte[GEBAEUDE[karte]].rechteck[0], y + J.aussen.orte[GEBAEUDE[karte]].rechteck[1]] : [x, y];
    assert.ok(Math.hypot(ax - lx, ay - ly) * FELD <= 45, `${id}: der Zugang liegt höchstens 45 m von der Unterkunft (${(Math.hypot(ax - lx, ay - ly) * FELD).toFixed(1)} m)`);
  }
});

test('Fluchtweg: kommt am nächsten freien begehbaren Feld des Gangnetzes an einer Gangwand zur Lage an, nie am Feld des Zugangs', t => {
  const mess = [], G = gangfelder();
  assert.equal(new Set(Object.values(G).map(p => `${p[0]},${p[1]}`)).size, IDS.length, 'jeder Fluchtweg hat sein eigenes Gangfeld');
  for (const id of IDS) {
    const [gx, gy] = stellen(id, 'fluchtweg')[0].slice(2), nah = G[id];
    assert.equal(stellen(id, 'fluchtweg').length, 1, `${id}: genau eine Stelle fluchtweg`);
    assert.ok(gangfrei(gx, gy), `${id}: ${gx},${gy} ist kein begehbares Feld des Gangnetzes`);
    assert.deepEqual([gx, gy], nah.slice(0, 2), `${id}: nächstes freies Gangfeld zur Lage ${lage(id)} ist ${nah.slice(0, 2)}`);
    const [zk, zx, zy] = SOLL[id].zugang;
    if (zk === 'park-gaenge') assert.ok(Math.hypot(zx - gx, zy - gy) >= 4, `${id}: Zugang und Fluchtweg liegen im Gang mindestens vier Felder auseinander`);
    mess.push(`${id.slice(7)} ${gx}/${gy} (${(Math.sqrt(nah[2]) * FELD).toFixed(0)} m)`);
  }
  t.diagnostic(`Messwert Gangfeld und Länge des Stichgangs: ${mess.join(', ')}`);
});

test('Bereiche und Stellen: Schlafplatz mit Bett und Morgen, Bad, Zugang, Fluchtweg; Frischluft, Brandmelder, Notlicht und Notruf in jeder Karte', () => {
  const zahl = (id, art) => stellen(id, art).length;
  for (const id of IDS) {
    const S = SOLL[id], gast = S.art !== 'reserve';
    for (const b of ['zugang', 'fluchtweg', ...(gast ? ['schlafplatz'] : []), ...S.bereiche]) {
      const O = ORTE[`${id}.${b}`];
      assert.ok(O && O.teil === id && O.map === id && O.name.startsWith(KARTEN[id].name + ' · '), `${id}: Bereich ${b} fehlt oder heißt nicht nach der Unterkunft`);
    }
    for (const art of ['notruf', 'notlicht', 'frischluft', 'brandmelder']) assert.ok(zahl(id, art) >= 1, `${id}: ${art} fehlt`);
    assert.equal(zahl(id, 'bett'), gast ? 1 : 0, `${id}: Betten`);
    assert.equal(zahl(id, 'morgen'), gast ? 1 : 0, `${id}: das Besondere am Morgen`);
    assert.equal(zahl(id, 'wc'), gast ? 1 : 0, `${id}: WC`);
    if (gast) {
      assert.ok(ORTE[`${id}.schlafplatz`].spots.bett, `${id}: das Bett steht im Bereich schlafplatz`);
      assert.ok(stellen(id, 'geraet').some(p => p[2] === 'waschbecken'), `${id}: Waschbecken`);
      assert.match(stellen(id, 'morgen')[0][2], /^[a-z-]{5,}$/, `${id}: morgen nennt, was es ist`);
    } else assert.deepEqual(Object.keys(ORTE).filter(k => k === id || k.startsWith(id + '.')).flatMap(k => Object.keys(ORTE[k].spots)).filter(a => !['anschluss', 'notruf', 'notlicht', 'frischluft', 'brandmelder', 'tuer', 'zugang', 'fluchtweg'].includes(a)), [], `${id}: leer, nur Anschlüsse und Sicherheitstechnik`);
    for (const [art, soll] of Object.entries(S.stellen)) {
      if (typeof soll === 'number') assert.ok(zahl(id, art) >= soll, `${id}: ${art} ${zahl(id, art)} statt mindestens ${soll}`);
      else for (const was of soll) assert.ok(stellen(id, art).some(p => p[2] === was), `${id}: ${art} ${was} fehlt`);
    }
  }
});

test('Türen und Notruf sind nie verstellt: kein Sitz auf dem Feld vor einer Tür, das Feld unter der Sprechstelle ist frei', () => {
  const feld = p => p.slice(0, 2).map(Math.floor).join();
  for (const id of IDS) {
    const G = F.gitter(KARTEN[id]), sitze = new Set(['sitz', 'liege'].flatMap(a => stellen(id, a)).map(feld));
    for (const art of ['zugang', 'fluchtweg', 'notruf']) for (const p of stellen(id, art)) {
      assert.ok(G.frei(Math.floor(p[0]), Math.floor(p[1])), `${id}: ${art} bei ${feld(p)} ist verstellt`);
      assert.ok(!sitze.has(feld(p)), `${id}: auf dem Feld ${feld(p)} (${art}) steht ein Sitz`);
    }
  }
});

test('Unterwasserkapsel: von beiden Glaswänden gibt es eine Aussicht; Felsentür und Felsspalt sitzen im Fels, nicht in einer Hauswand', () => {
  const A = stellen('park-u-unterwasserkapsel', 'aussicht').map(p => p.slice(0, 2).map(Math.floor));
  assert.ok(A.some(p => p[1] === 3) && A.filter(p => p[0] === 14 && p[1] > 3).length >= 7, `Aussicht an Nord- und Ostwand: ${A.join(' ')}`);
  const haus = Object.keys(J.aussen.gebaeude_eingang).map(k => J.aussen.orte[k]?.rechteck).filter(Boolean);
  for (const id of ['park-u-wasserfall', 'park-u-wasserfallgrotte']) {
    const [, x, y] = SOLL[id].zugang, fest = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].filter(([a, b]) => AUSSEN[b][a] === '#');
    assert.ok(fest.some(([a, b]) => !haus.some(([x0, y0, x1, y1]) => a >= x0 && a <= x1 && b >= y0 && b <= y1)), `${id}: Zugang ${x},${y} grenzt nur an Hauswände`);
  }
});

test('keine Unterkunft gleicht einer anderen: Grundriss, Zugang und Morgen sind je Karte eigen', () => {
  const plan = id => KARTEN[id].layouts[0].map.join('\n');
  for (let i = 0; i < IDS.length; i++) for (let j = i + 1; j < IDS.length; j++) {
    assert.notEqual(plan(IDS[i]), plan(IDS[j]), `${IDS[i]} und ${IDS[j]} haben denselben Grundriss`);
    assert.notDeepEqual(SOLL[IDS[i]].zugang, SOLL[IDS[j]].zugang, `${IDS[i]} und ${IDS[j]} teilen sich den Zugang`);
  }
  assert.equal(new Set(GAESTE.map(id => stellen(id, 'morgen')[0][2])).size, GAESTE.length, 'jeder Morgen ist ein anderer');
});

test('Naht zu den Karten der anderen: Mit park, park-gaenge, park-pyramide und park-polarhalle nach dem Raster der JSON hängt jede Unterkunft am Türnetz', () => {
  const N = nachbarn(), alle = { ...KARTEN, ...N }, netz = F.baueNetz(alle);
  for (const id of IDS) {
    const W = KARTEN[id].welt, Z = alle[W.tuer.karte], G = F.gitter(Z);
    assert.ok(G.frei(...F.naheFrei(G, W.tuer.at[0], W.tuer.at[1])), `${id}: welt.tuer zeigt auf kein begehbares Feld`); // dieselbe Zusicherung wie zusatzkarten.test.mjs (pruefeKarte)
    assert.deepEqual(F.heimTuer(alle, id), { karte: W.tuer.karte, x: W.tuer.at[0], y: W.tuer.at[1] }, `${id}: back führt an den Zugang`);
    const ziele = (netz.kanten[id] || []).map(k => k.zu);
    assert.ok(ziele.includes(W.tuer.karte) && ziele.includes('park-gaenge'), `${id}: Kanten ${ziele} (erwartet: Zugang und Servicegang)`);
    const flucht = netz.kanten[id].filter(k => k.zu === 'park-gaenge').map(k => [k.zx, k.zy]);
    assert.ok(flucht.some(p => p[0] === stellen(id, 'fluchtweg')[0][2] && p[1] === stellen(id, 'fluchtweg')[0][3]), `${id}: der Fluchtweg kommt im Gang an der Tür an, die „${id}“ nennt`);
    assert.ok((netz.kanten[W.tuer.karte] || []).some(k => k.zu === id), `${id}: vom Zugang führt eine Kante herein`);
  }
});
