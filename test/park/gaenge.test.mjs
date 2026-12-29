// Park-Welt „Imaginelane“, Stufe 2 (Karte): die Ebene der Servicegänge „park-gaenge“ gegen die JSON (innen.servicegaenge) und die Tabellen des Auftrags
// (daten.json: gaenge, raeume_unten), dazu die 27 Kulissentüren auf „park“. Jede Zahl ist gemessen; Zeilen mit # stehen so in docs/park/gaenge.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as F from '../../js/ibiza/figuren.js';

const pfad = p => fileURLToPath(new URL(`../../${p}`, import.meta.url)), lies = p => JSON.parse(readFileSync(pfad(p), 'utf8'));
// Karten und Orte ziehen mit dem Rahmen der zweiten Welt um (tools/park/umzug.py): neuer Ort zuerst
const lade = async (neu, alt) => (await import(new URL(`../../${existsSync(pfad(neu)) ? neu : alt}`, import.meta.url))).default;
const karteVon = id => lade(`js/park/karten/${id}.gen.js`), orteVon = id => lade(`js/park/orte/${id}.gen.js`);
const [unten, oben, ORTE, OBEN] = await Promise.all([karteVon('park-gaenge'), karteVon('park'), orteVon('park-gaenge'), orteVon('park')]);
const J = lies('tools/park/data/imaginelane-karte.json'), D = lies('tools/park/daten.json'), LTG = lies('tools/park/data/leitungen.json');
const S = J.innen.servicegaenge, R = S.raster, W = 560, H = 560, FELD = D.karte.breite / W;
const rows = unten.layouts[0].map, L = unten.legend, dort = oben.layouts[0].map, LO = oben.legend, G = F.gitter(unten), GO = F.gitter(oben);
const DICHT = [[1, 0], [-1, 0], [0, 1], [0, -1]], zahl = (n, k = 1) => n.toFixed(k).replace('.', ',');
const orte = Object.entries(ORTE), art = k => orte.filter(([, o]) => o.kind === k), wo = (m, ch) => { for (let y = 0; y < m.length; y++) { const x = m[y].indexOf(ch); if (x >= 0) return [x, y]; } return null; };
const inPoly = (u, x, y) => { let c = false; for (let i = 0, j = u.length - 1; i < u.length; j = i++) if ((u[i][1] > y) !== (u[j][1] > y) && x < u[i][0] + (y - u[i][1]) * (u[j][0] - u[i][0]) / (u[j][1] - u[i][1])) c = !c; return c; };
// Entfernungen in Feldern von einem Startfeld über das Raster (acht Richtungen, keine Ecken geschnitten)
function entfernung(frei, [sx, sy]) {
  const d = new Float64Array(W * H).fill(Infinity), eimer = [[sy * W + sx]]; d[sy * W + sx] = 0;
  for (let e = 0; e < eimer.length; e++) for (const i of eimer[e] || []) {
    if (Math.floor(d[i] * 2) !== e) continue;
    const x = i % W, y = (i - x) / W;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if ((!dx && !dy) || !frei(x + dx, y + dy) || (dx && dy && (!frei(x + dx, y) || !frei(x, y + dy)))) continue;
      const j = (y + dy) * W + x + dx, n = d[i] + Math.hypot(dx, dy);
      if (n < d[j] - 1e-9) { d[j] = n; (eimer[Math.floor(n * 2)] ||= []).push(j); }
    }
  }
  return d;
}
const zentrale = S.tueren.find(t => t.name === 'Sicherheitszentrale').feld, WEIT = entfernung(G.frei, zentrale);

// Die 649 Felder, die in der JSON frei und auf der Spielkarte fest sind: je Raum [Möbel H, Wasser W, Beton #, was dort steht]. Durch ein Möbel läuft man nicht; kein Feld wurde zusätzlich begehbar.
// Ändert sich die Einrichtung (tools/park/gaenge_raeume.py), die Zahl hier nachziehen
const FEST_JE_RAUM = {
  sicherheitszentrale: [37, 0, 9, 'Glaswand zum Gang, Lagewand mit der Betonwand dahinter, drei Pulte, Funkanlage, Batterien'],
  buero: [33, 0, 0, 'Glaswand zum Gang, Chefschreibtisch, zwei Sessel, Parkmodell, Tresor'],
  'bereitschaft-1': [29, 0, 0, 'zwei Karts, Ladesäulen, Sofa, Tisch, Küche, Regal, Feldbett'],
  'bereitschaft-2': [19, 0, 0, 'zwei Karts, Ladesäulen, Sofa, Tisch, Küche, Regal, Feldbett'],
  'bereitschaft-3': [21, 0, 0, 'zwei Karts, Ladesäulen, Sofa, Tisch, Küche, Regal, zwei Feldbetten'],
  zentrallager: [109, 0, 22, 'Regale, Paletten, Stapler, Rollenbahn, Geländer an der Rampe; zwei Kühlraumwände aus Beton mit Tor'],
  'teillager-maschinen': [27, 0, 0, 'vier Regale, Rollwagen, Paletten, Kühlschränke'],
  'teillager-hafen': [17, 0, 0, 'vier Regale, Rollwagen, Palette'],
  'teillager-dschungel': [27, 0, 0, 'vier Regale, Rollwagen, Paletten, Kühlschränke'],
  'teillager-polar': [21, 0, 0, 'vier Regale, Rollwagen, Palette'],
  kaeltezentrale: [44, 0, 8, 'vier Kältesätze, vier Wärmetauscher, Kältemittel, Prüfbuch; Brandwand zwischen den zwei Anlagen'],
  wasser: [38, 30, 0, 'vier Filterkessel, Rohrsatz, drei Pumpen, Labor, Schaltschränke; Zisterne mit 6 x 5 Feldern Wasser'],
  umkleiden: [36, 0, 0, 'vier Duschen, zwei Spindreihen, Bänke, Kostümstangen, Ausgabe, Küche, Tisch'],
  'kart-depot': [27, 0, 0, 'Karts, zwei Transporter, Kehrmaschine, Ladesäulen, Schrankreihe'],
  bahnwerkstatt: [36, 0, 0, 'Zug auf der Hebebühne, Werkbank, Radprüfstand, Ersatzräder, Kiste, Prüfbuch'],
  'ruhe-maschinen': [18, 0, 0, 'Sofa, Sessel, Aquarium, Stehlampe, Ruhekorb, Pflanze'],
  'ruhe-hafen': [15, 0, 0, 'Sofa, Sessel, Aquarium, Stehlampe, Ruhekorb, Pflanze'],
  'ruhe-dschungel': [16, 0, 0, 'Sofa, Sessel, Aquarium, Stehlampe, Ruhekorb, Pflanze'],
  'ruhe-polar': [10, 0, 0, 'Sofa, Sessel, Aquarium, Stehlampe, Ruhekorb, Pflanze']
};

// Unterkünfte: Zugang (welt.tuer) und Fluchtweg (Stelle fluchtweg, dort steht das Feld im Gang) nennt jede Karte selbst; hier unten steht an beiden eine getarnte Tür
const { KARTEN } = await import('../../js/park/karten/index.js'), { ZUSATZ_ORTE } = await import('../../js/park/orte/index.js');
const VERSTECKT = new Map(Object.keys(KARTEN).filter(k => k.startsWith('park-u-')).flatMap(k => { const [, , x, y] = Object.values(ZUSATZ_ORTE).find(o => o.map === k && o.spots?.fluchtweg).spots.fluchtweg[0], z = KARTEN[k].welt.tuer; return [[`${x},${y}`, { k, flucht: true }], ...(z.karte === 'park-gaenge' ? [[z.at.join(), { k }]] : [])]; }));

test('Raster: deckungsgleich mit der JSON, kein Feld ist zusätzlich begehbar; fest geworden sind nur die 649 gezählten Felder in Räumen', t => {
  assert.deepEqual([rows.length, rows[0].length, unten.welt.massstab], [H, W, FELD]);
  const tuer = new Map(S.tueren.map(d => [d.feld.join(), d])), n = { '.': 0, H: 0, W: 0, '#': 0, tuer: 0, versteckt: 0 }, falsch = [], je = {};
  const raum = art0 => orte.filter(([, o]) => o.teil === 'park-gaenge' && art0.includes(o.kind)).map(([k, o]) => ({ k: k.slice('park-gaenge.'.length), r: o.rect })), R20 = raum(['zentrale', 'buero', 'technik', 'bereitschaft', 'lager', 'umkleide', 'depot', 'werkstatt', 'ruheraum']);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const a = R[y][x], b = rows[y][x];
    if (a === '#') { if (b !== '#') falsch.push([x, y, a, b]); continue; }
    if (a === 'd' || a === 'L') { n.tuer++; if (!L[b] || !tuer.has(`${x},${y}`)) falsch.push([x, y, a, b]); continue; }
    if (VERSTECKT.has(`${x},${y}`)) { n.versteckt++; if (a !== '.' || L[b]?.getarnt !== true) falsch.push([x, y, a, b]); continue; }
    if (b === '.' || b === 'P') { n['.']++; continue; }
    const q = R20.filter(({ r }) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]).sort((p, z) => (p.r[2] - p.r[0]) * (p.r[3] - p.r[1]) - (z.r[2] - z.r[0]) * (z.r[3] - z.r[1]))[0];
    if (!'HW#'.includes(b) || !q) falsch.push([x, y, a, b]); else { n[b]++; (je[q.k] ||= [0, 0, 0])['HW#'.indexOf(b)]++; }
  }
  assert.deepEqual(falsch, [], 'abweichende Felder');
  assert.deepEqual([n.tuer, n.versteckt], [27, 17]);
  assert.deepEqual(je, Object.fromEntries(Object.entries(FEST_JE_RAUM).map(([k, v]) => [k, v.slice(0, 3)])), 'feste Felder je Raum');
  assert.deepEqual([n.H, n.W, n['#'], n.H + n.W + n['#']], [580, 30, 39, 649]);
  t.diagnostic(`begehbar ${n['.']} von ${n['.'] + n.H + n.W + n['#']} freien Feldern der JSON; Möbel ${n.H}, Zisterne ${n.W}, Trennwände aus Beton ${n['#']}; 27 Türfelder`);
});

test('Gangnetz zusammenhängend: jedes begehbare Feld ist von der Sicherheitszentrale aus zu Fuß erreichbar; der Rahmen sieht dasselbe', t => {
  let frei = 0; const weg = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const b = '.P'.includes(rows[y][x]) || !!L[rows[y][x]]; assert.equal(G.frei(x, y), b, `F.gitter bei ${x}/${y}`); if (b) { frei++; if (WEIT[y * W + x] === Infinity) weg.push([x, y]); } }
  assert.deepEqual(weg, [], 'abgeschnittene Felder');
  const [gx, gy] = unten.layouts[0].gate; assert.ok([[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => rows[gy + b][gx + a] === 'P'), 'Start 2 x 2 Felder');
  assert.ok(Math.hypot(gx - S.startfeld[0], gy - S.startfeld[1]) < 4, 'Start neben dem Startfeld der JSON');
  t.diagnostic(`${frei} begehbare Felder (${Math.round(frei * FELD * FELD)} m²), alle erreichbar; Start ${gx}/${gy}`);
});

test('Türen: 23 Zugänge und 4 Lifte gehören zu einer Kulissentür der Außenkarte; steht die Treppe in einem Gebäude mit Innenraum, führt sie auf ihr Feld in diesem Raum und von dort an denselben Zugang zurück', t => {
  const TREPPE = Object.entries(L).filter(([, E]) => E.feld); assert.equal(TREPPE.length, 27); assert.equal(Object.keys(L).length, 27 + 17); assert.deepEqual([S.tueren.filter(d => d.zeichen === 'd').length, S.tueren.filter(d => d.zeichen === 'L').length], [23, 4]);
  const vomStart = entfernung(GO.frei, oben.layouts[0].gate), gegen = Object.entries(LO).filter(([, E]) => /^Kulissentür /.test(E.name)), nah = [], ziele = new Set(); let innen = 0;
  assert.equal(gegen.length, 27);
  for (const d of S.tueren) {
    const [x, y] = d.feld, E = L[rows[y][x]]; assert.ok(E && E.name.endsWith(d.name), `Tür ${d.name} bei ${x}/${y}`);
    const [a, b] = E.feld, K = LO[dort[b][a]]; ziele.add(`${a},${b}`);
    assert.ok(K && K.name === `Kulissentür ${d.name}` && K.enter === `park-gaenge:${x},${y}` && K.getarnt === true, `${d.name}: oben bei ${a}/${b} steht die Kulissentür`);
    assert.ok(GO.frei(a, b) && vomStart[b * W + a] < Infinity, `${d.name}: ${a}/${b} ist oben begehbar und vom Haupteingang aus erreichbar`);
    assert.ok(DICHT.some(([p, q]) => dort[b + q][a + p] === '#'), `${d.name}: die Kulissentür sitzt an einem Bauwerk`); assert.ok(DICHT.some(([p, q]) => '.,_='.includes(dort[b + q][a + p])), `${d.name}: davor ist Boden`);
    // Hinauf: auf das Feld der Treppe im Gebäude, sonst vor die Kulissentür. Der Raum nennt seine Treppe wie die JSON den Zugang und bloß „park-gaenge“ als Ziel
    const raum = Object.entries(KARTEN).filter(([k]) => k !== 'park' && !k.startsWith('park-u-') && k !== 'park-gaenge').flatMap(([k, m]) => Object.entries(m.legend).filter(([, D]) => D.enter?.split(':')[0] === 'park-gaenge' && (D.name === d.name || D.name.endsWith(`· ${d.name}`))).map(([c]) => { const q = m.layouts[0].map.findIndex(r => r.includes(c)); return { k, x: m.layouts[0].map[q].indexOf(c), y: q }; }));
    assert.ok(raum.length <= 1, `${d.name}: eine Treppe, nicht ${raum.length}`); if (raum.length) innen++;
    const Z = raum[0] || { k: 'park', x: a, y: b }; assert.equal(E.enter, `${Z.k}:${Z.x},${Z.y}`, 'python tools/park/gaenge.py daten');
    // Hinunter: die Tür der Gegenkarte, deren Feld dem eigenen am nächsten liegt, höchstens 4 Felder (js/ibiza/figuren.js tuerAnkunft). Sie muss eindeutig sein
    const paare = TREPPE.map(([ch, T]) => [Math.abs(T.feld[0] - a) + Math.abs(T.feld[1] - b), ch]).filter(p => p[0] <= 4); assert.deepEqual(paare, [[0, rows[y][x]]], `${d.name}: genau ein Zugang passt zu dieser Kulissentür`);
    { const M = { ...KARTEN, park: oben, 'park-gaenge': unten }; assert.deepEqual(F.tuerAnkunft(M, 'park-gaenge', { x, y }, E.enter), { karte: Z.k, x: Z.x, y: Z.y }); if (raum.length) assert.deepEqual(F.tuerAnkunft(M, Z.k, { x: Z.x, y: Z.y }, 'park-gaenge'), { karte: 'park-gaenge', x, y }, `${d.name}: aus dem Raum hinunter an dieselbe Treppe`); assert.deepEqual(F.tuerAnkunft(M, 'park', { x: a, y: b }, K.enter), { karte: 'park-gaenge', x, y }); }
    nah.push([Math.hypot(a - +d.fuehrt_nach.slice(4).split(',')[0], b - +d.fuehrt_nach.split(',')[1]) * FELD, d.name]);
  }
  assert.equal(ziele.size, 27); assert.equal(innen, 19, 'Treppen in Gebäuden');
  for (const [f, { k, flucht }] of VERSTECKT) { const [x, y] = f.split(',').map(Number), E = L[rows[y][x]]; assert.ok(E?.getarnt === true && (flucht ? E.enter.startsWith(`${k}:`) : E.enter === k), `${f}: ${k}`); }
  nah.sort((p, q) => p[0] - q[0]);
  t.diagnostic(`Kulissentür bis zum Feld genau über dem Zugang: ${zahl(nah[0][0])} bis ${zahl(nah.at(-1)[0])} m (${nah.at(-1)[1]}), Median ${zahl(nah[13][0])} m`);
  const N = F.baueNetz({ out: { layouts: [{ map: ['..', '..'] }], legend: {} }, park: oben, 'park-gaenge': unten }); // Türnetz der Figuren
  assert.ok(N.kanten['park-gaenge']?.length >= 27 && N.kanten.park?.length >= 27, 'das Türnetz des Rahmens verbindet beide Karten in beide Richtungen');
});

test('Wege: von der Sicherheitszentrale zu jedem Zugang so weit, wie die JSON sagt', t => {
  const schief = [];
  for (const d of S.tueren) { const m = WEIT[d.feld[1] * W + d.feld[0]] * FELD; schief.push([m - d.weg_ab_zentrale_m, d.name, m, d.weg_ab_zentrale_m]); }
  schief.sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
  for (const [, n, m, soll] of schief) assert.ok(Math.abs(m - soll) <= Math.max(6, soll * 0.1), `${n}: ${m.toFixed(0)} m statt ${soll} m`);
  t.diagnostic(`größte Abweichungen: ${schief.slice(0, 4).map(([, n, m, s]) => `${n} ${m.toFixed(0)} statt ${s} m`).join(', ')}`);
});

test('Länge: das Gangnetz misst 2.203 m, jedes Teilstück des Auftrags ist auf ganzer Länge begehbar', t => {
  let soll = 0, ist = 0;
  for (const [a, b] of D.gaenge) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l * 4); soll += l;
    for (let i = 0; i < n; i++) { const x = (a[0] + (b[0] - a[0]) * (i + 0.5) / n) / FELD, y = (a[1] + (b[1] - a[1]) * (i + 0.5) / n) / FELD; if (G.frei(...F.naheFrei(G, x, y, 1)) && (G.frei(x, y) || DICHT.some(([p, q]) => G.frei(x + p, y + q)))) ist += l / n; }
  }
  assert.ok(Math.abs(soll - 2203) < 1.5, `Teilstücke des Auftrags: ${soll}`); assert.ok(Math.abs(ist - 2203) / 2203 < 0.005, `begehbar ${ist}`);
  const orteLang = unten.netz.gaenge.reduce((s, g) => s + g.linie.slice(1).reduce((q, p, i) => q + Math.hypot(p[0] - g.linie[i][0], p[1] - g.linie[i][1]) * FELD, 0), 0); assert.ok(Math.abs(orteLang - 2203) / 2203 < 0.01, `Gangabschnitte zusammen ${orteLang}`);
  t.diagnostic(`Gangnetz ${zahl(ist)} m begehbar von ${zahl(soll)} m (Auftrag 2.203 m); Gangabschnitte ${unten.netz.gaenge.length}, zusammen ${zahl(orteLang)} m`);
});

const RAUM = ['sicherheitszentrale', 'bereitschaft-1', 'buero', 'serverraum', 'bereitschaft-2', 'bereitschaft-3', 'zentrallager', 'teillager-maschinen', 'teillager-hafen', 'teillager-dschungel', 'teillager-polar', 'kaeltezentrale', 'wasser', 'umkleiden', 'kart-depot',
  'bahnwerkstatt', 'ruhe-maschinen', 'ruhe-hafen', 'ruhe-dschungel', 'ruhe-polar']; // Reihenfolge der Tabelle „Räume unten“
const MUSS = { sicherheitszentrale: ['personal', 'bildschirm', 'sitz'], buero: ['personal', 'sitz', 'leitstand'], serverraum: ['geraet', 'personal'], 'bereitschaft-1': ['personal', 'sitz', 'geraet', 'spind'], 'bereitschaft-2': ['personal', 'sitz', 'geraet', 'spind'], 'bereitschaft-3': ['personal', 'sitz', 'geraet', 'spind'],
  zentrallager: ['regal', 'geraet', 'personal', 'rampe'], kaeltezentrale: ['geraet', 'personal'], wasser: ['geraet', 'personal', 'messwerte'], umkleiden: ['spind', 'dusche', 'theke', 'geraet', 'sitz'], 'kart-depot': ['geraet', 'personal'], bahnwerkstatt: ['geraet', 'personal', 'regal'] };
test('Räume: alle 20 der Tabelle liegen, wo die JSON sie hat, sind erreichbar und eingerichtet', t => {
  assert.equal(D.raeume_unten.length, 20); const lage = [];
  D.raeume_unten.forEach((r, i) => {
    const o = ORTE[`park-gaenge.${RAUM[i]}`], j = Object.values(S.orte).find((_, k) => Object.keys(S.orte)[k] === r.name) || S.orte[r.name];
    assert.ok(o && o.name === r.name && j, `${r.name}: Ort park-gaenge.${RAUM[i]} mit dem Namen der JSON`);
    const u = j.umriss_meter.map(p => p.map(v => v / FELD)), [x0, y0, x1, y1] = o.rect; let in_ = 0, um = 0, frei = 0, fest = 0;
    for (let y = y0 - 4; y <= y1 + 4; y++) for (let x = x0 - 4; x <= x1 + 4; x++) { const p = inPoly(u, x + 0.5, y + 0.5), q = x >= x0 && x <= x1 && y >= y0 && y <= y1; const j0 = p && R[y][x] !== '#'; in_ += j0 && q; um += j0 || q; if (q) { frei += G.frei(x, y); fest += 'HW'.includes(rows[y][x]); } }
    const ab = Math.hypot((x0 + x1 + 1) / 2 - r.at[0] / FELD, (y0 + y1 + 1) / 2 - r.at[1] / FELD) * FELD; lage.push([ab, r.name, in_ / um]);
    assert.ok(ab < 1.3 && in_ / um > 0.85, `${r.name}: Mitte ${ab.toFixed(2)} m daneben, Deckung ${(in_ / um).toFixed(2)}`);
    assert.ok(frei >= 8 && (RAUM[i] === 'serverraum' || fest >= 6), `${r.name}: ${frei} begehbare Felder, ${fest} mit Möbeln`);
    const arten = Object.keys(o.spots), n = Object.values(o.spots).reduce((s, l) => s + l.length, 0); assert.ok(n >= 4, `${r.name}: nur ${n} Stellen`);
    for (const a of MUSS[RAUM[i]] || (RAUM[i].startsWith('ruhe') ? ['sitz', 'geraet', 'personal'] : ['regal', 'geraet', 'personal'])) assert.ok(arten.includes(a), `${r.name}: keine Stelle ${a} (${arten})`);
    // jede Stelle: ein begehbares, erreichbares Feld höchstens ein Feld daneben
    for (const [a, l] of Object.entries(o.spots)) for (const p of l) { const [x, y] = a === 'bildschirm' ? [p[5], p[6]] : p; let ok = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) ok ||= G.frei(Math.floor(x) + dx, Math.floor(y) + dy); assert.ok(ok, `${r.name}: ${a} ${p}`); }
  });
  const was = (k, w) => (ORTE[`park-gaenge.${k}`].spots.geraet || []).filter(p => p[2] === w).length, rollen = k => ORTE[`park-gaenge.${k}`].spots.personal.map(p => p[2]);
  // Auftrag Kapitel 9 und 11, Detailbuch G5: was in den Räumen stehen muss
  assert.deepEqual(rollen('sicherheitszentrale').sort(), ['attraktionen', 'eingaenge', 'funk', 'kamera', 'schichtleitung'], 'fünf Plätze je Schicht'); assert.equal(ORTE['park-gaenge.sicherheitszentrale'].spots.bildschirm[0][2], 'lagewand');
  for (const [k, n] of [['bereitschaft-1', 4], ['bereitschaft-2', 3], ['bereitschaft-3', 3]]) { assert.equal(was(k, 'kart'), 2, `${k}: zwei Karts`); assert.ok(rollen(k).length >= n, `${k}: ${n} Kräfte`); }
  assert.ok(was('serverraum', 'serverschrank') && was('serverraum', 'batterie') && was('serverraum', 'umluftkuehler') && was('serverraum', 'loeschgas'), 'Serverraum: Racks, Batteriepuffer, eigene Kühlung, Gaslöschanlage');
  assert.equal(was('kaeltezentrale', 'kaeltemaschine'), 4); assert.ok(was('kaeltezentrale', 'waermetauscher') >= 2); assert.ok(was('wasser', 'filter') >= 3 && was('wasser', 'pumpe') >= 2 && was('wasser', 'zisterne') && was('wasser', 'labor'));
  const ware = new Set(ORTE['park-gaenge.zentrallager'].spots.regal.map(p => p[2])); for (const w of ['frost', 'kuehl', 'trocken', 'getraenke', 'reinigung']) assert.ok(ware.has(w), `Zentrallager: ${w}`); assert.equal(rollen('zentrallager').filter(r => r === 'warenannahme').length, 2, 'zwei Personen an der Warenannahme');
  for (const w of ['maschinen', 'hafen', 'dschungel', 'polar']) assert.ok(was('umkleiden', `kostueme-${w}`), `Kostüme ${w}`); assert.ok(was('kart-depot', 'kart') >= 4 && was('kart-depot', 'ladestation') >= 4 && was('bahnwerkstatt', 'zug-hebebuehne') && was('bahnwerkstatt', 'radpruefstand') && was('bahnwerkstatt', 'pruefbuch'));
  lage.sort((a, b) => b[0] - a[0]); t.diagnostic(`Mitte der Räume gegen die Tabelle: höchstens ${zahl(lage[0][0], 2)} m daneben (${lage[0][1]}); kleinste Deckung mit den freien Feldern der JSON im Umriss ${zahl(Math.min(...lage.map(l => l[2])) * 100, 0)} %`);
  t.diagnostic(`Stellen je Art: ${Object.entries(orte.reduce((n, [, o]) => { for (const [a, l] of Object.entries(o.spots)) n[a] = (n[a] || 0) + l.length; return n; }, {})).sort((a, b) => b[1] - a[1]).map(e => e.join(' ')).join(', ')}`);
});

test('Ortsverzeichnis: 23 Zugänge, 4 Lifte, Gangabschnitte je Welt; die Anzeige nennt den Gang, in dem man steht', t => {
  assert.equal(art('zugang').length, 23); assert.equal(art('fahrzeuglift').length, 4); assert.deepEqual(ORTE['park-gaenge'].rect, [0, 0, W - 1, H - 1]);
  for (const d of S.tueren) { const o = [...art('zugang'), ...art('fahrzeuglift')].find(([, q]) => q.spots.tuer?.[0][0] === d.feld[0] + 0.5 && q.spots.tuer[0][1] === d.feld[1] + 0.5); assert.ok(o && o[1].name.endsWith(d.name), `Zugang ${d.name}`); assert.ok(d.zeichen === 'L' ? o[1].spots.lift[0][2] === 8 : o[1].spots.treppe && o[1].spots.aufzug, `${d.name}: Treppe und Aufzug bzw. Lift mit 8 Sekunden Hub`); }
  for (const w of ['maschinen', 'hafen', 'dschungel', 'polar', 'betrieb']) assert.ok(art('gang').some(([, o]) => o.tags.includes(w)), `Gang unter ${w}`);
  for (const [k, o] of orte) if (o.teil) assert.ok(ORTE[o.teil], `${k}: teil ${o.teil}`);
  for (const [k, name] of unten.welt.plan) assert.ok(ORTE[k] && name, `Plan: ${k}`);
  // der kleinste Ort je begehbarem Gangfeld gegen den nächsten Gangabschnitt
  const flaeche = r => (r[2] - r[0] + 1) * (r[3] - r[1] + 1), anzeige = orte.filter(([, o]) => !['brandabschnitt', 'leitung'].includes(o.kind)).sort((a, b) => flaeche(a[1].rect) - flaeche(b[1].rect)); let gut = 0, alle = 0;
  const ab = (l, x, y) => Math.min(...l.slice(1).map((b, i) => { const a = l[i], dx = b[0] - a[0], dy = b[1] - a[1], t0 = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - t0 * dx, y - a[1] - t0 * dy); }));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!G.frei(x, y)) continue; const o = anzeige.find(([, q]) => x >= q.rect[0] && x <= q.rect[2] && y >= q.rect[1] && y <= q.rect[3]); if (!o || !['gang', 'gangstueck'].includes(o[1].kind)) { assert.ok(o, `${x}/${y} ohne Ort`); if (o[0] !== 'park-gaenge') continue; }
    alle++; const g = unten.netz.gaenge.reduce((m, q) => { const e = ab(q.linie, x + 0.5, y + 0.5); return e < m[0] ? [e, q] : m; }, [9e9])[1]; gut += g.name === o[1].name; }
  assert.ok(gut / alle > 0.9, `nur ${gut} von ${alle} Gangfeldern tragen den richtigen Namen`);
  t.diagnostic(`Orte ${orte.length}: Räume 20, Zugänge 23, Lifte 4, Kreuzungen ${art('kreuzung').length}, Gangabschnitte ${art('gang').length} mit ${art('gangstueck').length} Stücken, Brandabschnitte ${art('brandabschnitt').length}, Leitungen ${art('leitung').length}; Name des Gangs stimmt auf ${zahl(gut / alle * 100)} % der Gangfelder`);
});

test('Brandabschnitte: die Tore trennen das Netz in genau diese Abschnitte; jeder hat einen Zugang oder zwei Tore', t => {
  const B = unten.brandabschnitte, zeile = y => B.rle[y].replace(/(.)(\d+)/g, (_, c, n) => c.repeat(+n)), Z = Array.from({ length: H }, (_, y) => zeile(y)); let ohne = [];
  assert.equal(B.rle.length, H); assert.ok(Z.every(z => z.length === W)); const tore = unten.netz.tore; assert.ok(tore.length >= 10);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) assert.equal(Z[y][x] === '-', R[y][x] === '#', `${x}/${y}: jedes freie Feld gehört zu einem Abschnitt`);
  // benachbarte Felder verschiedener Abschnitte gibt es nur an einem Tor
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) { const a = Z[y][x], b = Z[y + dy][x + dx]; if (a !== '-' && b !== '-' && a !== b) assert.ok(tore.some(q => Math.hypot(q.at[0] - x - 0.5, q.at[1] - y - 0.5) < 4.2), `offener Übergang ${a}/${b} bei ${x}/${y} ohne Tor`); }
  for (const [c, nr] of Object.entries(B.zeichen)) { const zu = S.tueren.filter(d => Z[d.feld[1]][d.feld[0]] === c).length, o = ORTE[`park-gaenge.brandabschnitt-${String(nr).padStart(2, '0')}`]; assert.ok(o && (zu || o.spots.tor.length >= 2), `Abschnitt ${nr}: kein Ausweg`); if (!zu) ohne.push(nr); }
  for (const q of tore) assert.ok(G.frei(...F.naheFrei(G, ...q.at, 1)), `${q.id} steht im Gang`);
  t.diagnostic(`${tore.length} Tore, ${Object.keys(B.zeichen).length} Brandabschnitte; ohne eigene Treppe: ${ohne.join(', ') || 'keiner'}`);
});

test('Leitungstrassen: vier Netze des Auftrags in Feldern, jede Linie im Gang; dieselben im Missionsobjekt', t => {
  const V = J.infrastruktur.versorgungsleitungen; assert.deepEqual(LTG.leitungen.map(l => l.kennung), ['fernwaerme', 'wasserkreislauf', 'stromring', 'datenring']); assert.equal(LTG.leitungen.reduce((n, l) => n + l.linien.length, 0), V.length);
  for (const v of V) assert.ok(LTG.leitungen.some(l => l.farbe === v.c && l.linien.some(z => z.length === v.p.length && z.every((p, i) => Math.hypot(p[0] - v.p[i][0] / FELD, p[1] - v.p[i][1] / FELD) < 0.02))), `Linie ${v.n || 'Fortsetzung'} ab ${v.p[0]}`);
  for (const l of LTG.leitungen) for (const z of l.linien) for (let i = 1; i < z.length; i++) for (let s = 0; s <= 1; s += 0.05) { const x = z[i - 1][0] + (z[i][0] - z[i - 1][0]) * s, y = z[i - 1][1] + (z[i][1] - z[i - 1][1]) * s; assert.ok(R[Math.floor(y)][Math.floor(x)] !== '#' || DICHT.some(([a, b]) => R[Math.floor(y) + b][Math.floor(x) + a] !== '#'), `${l.name} verlässt den Gang bei ${x}/${y}`); }
  assert.deepEqual(unten.netz.leitungen.map(l => [l.kennung, l.linien]), LTG.leitungen.map(l => [l.kennung, l.linien])); assert.equal(art('leitung').length, 4);
  t.diagnostic(LTG.leitungen.map(l => `${l.name} ${zahl(l.laenge_m, 0)} m`).join(', '));
});

test('Bilder: alle Stufen gebacken, im eigenen Ordner', t => {
  const b = unten.bake; assert.ok(b && b.levels === 5 && b.chunk === 512, 'bake'); let n = 0;
  for (let l = 0; l < b.levels; l++) { const s = Math.ceil(W * 32 / (1 << l) / 512); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { assert.ok(existsSync(pfad(`${b.dir}/base-${l}-${x}-${y}.webp`)), `base-${l}-${x}-${y}`); n++; } for (const i of b.top[l]) { assert.ok(existsSync(pfad(`${b.dir}/top-${l}-${i % 100}-${Math.floor(i / 100)}.webp`)), `top ${l} ${i}`); n++; } }
  t.diagnostic(`${n} Bildstücke unter ${b.dir}`);
});

test('Verstecke: Jede getarnte Tür einer Unterkunft zeigt ein Bild, das neben ihr auf festem Feld steht oder als Luke auf ihr liegt; der Tipp darauf meint die Tür', async t => {
  const { default: basis } = await import('../../js/park/basis.js'), S = basis.schichten.find(s => s.id === 'verstecke'), view = readFileSync(pfad('js/quest/view.js'), 'utf8');
  const aufTarn = new Function(`${view.match(/const aufTarn = .*/)[0]}; return aufTarn;`)(), GEMALT = ['park-u-herz-der-pyramide', 'park-u-grabkammer']; // Steinwand und Regal gehören zum gemalten Raum
  const LUKEN = ['lager', 'bootsluke', 'eisluke'], art = {}, tuer = {}; let n = 0;
  for (const [k, m] of Object.entries(KARTEN)) {
    const R = m.layouts[0].map, frei = F.gitter(m), st = { legend: m.legend, objs: [] };
    for (const [y, z] of R.entries()) for (const [x, ch] of [...z].entries()) if (m.legend[ch]?.getarnt && m.legend[ch].enter.startsWith('park-u-')) st.objs.push({ id: `${x},${y}`, ch, x, y, D: m.legend[ch] });
    for (const o of st.objs) {
      const { D, x, y } = o, flucht = D.enter.includes(':'), raum = D.enter.split(':')[0], wo = `${k} ${x}/${y} „${D.name}“`; n++; tuer[flucht ? `${raum}:` : raum] = [k, o];
      if (!D.bild) { assert.ok(GEMALT.includes(raum) && !flucht, `${wo}: nichts zu sehen`); continue; }
      const [name, bx, by] = D.bild; (art[name] ||= []).push(raum); assert.ok(existsSync(pfad(`art/park/basis/versteck-${name}.webp`)), `${wo}: ${name}`);
      if (LUKEN.includes(name)) assert.deepEqual([bx, by], [x, y], wo); else assert.ok(Math.abs(bx - x) + Math.abs(by - y) === 1 && !frei.frei(bx, by), `${wo}: ${name} steht im Weg`);
      assert.ok(aufTarn(o, D, x + 0.5, y + 0.5) && aufTarn(o, D, bx + 0.5, by + 0.5) && !aufTarn(o, D, x + 2.6, y + 2.6), `${wo}: Tipp`);
      for (const p of st.objs) if (p !== o) assert.ok(!aufTarn(p, p.D, bx + 0.5, by + 0.5) && !aufTarn(p, p.D, x + 0.5, y + 0.5), `${wo}: der Tipp trifft auch ${p.D.name}`);
      const gemalt = []; S.boden({ drawImage: (im, ...r) => gemalt.push([im, ...r]) }, { v: { st, img: s => s }, view: { x0: x - 3, y0: y - 3, x1: x + 3, y1: y + 3 }, TILE: 32 });
      assert.ok(gemalt.some(g => g.join() === [`art/park/basis/versteck-${name}.webp`, (bx - 0.5) * 32, (by - 1) * 32, 64, 96].join()), `${wo}: wird gemalt`);
    }
  }
  assert.equal(n, 26, '13 Zugänge und 13 Fluchttüren');
  // je Zugang das Versteck aus dem Auftrag (daten.json), jede Fluchttür mit ihrem Zeichen
  assert.deepEqual(Object.fromEntries(Object.entries(art).map(([a, l]) => [a, a === 'flucht' ? l.length : l.sort().map(r => r.slice(7)).join()])), { flucht: 13, wartung: 'maschinenkammer', lager: 'unterwasserkapsel', felsentuer: 'wasserfall', werkzeugschrank: 'untergrundgrotte', bootsluke: 'kanalgrotte',
    felsspalt: 'wasserfallgrotte', eisluke: 'eishoehle', bau: 'reserve-1,reserve-2', wurzelgang: 'wurzelhoehle', ruine: 'dschungelversteck' });
  // gemalte Öffnung im Stamm des Kunstbaums, gemaltes Baumhaus mit Leiter: Auch der Tipp dorthin findet die Tür, und auf keinem dieser Felder läuft jemand
  for (const [raum, l] of [['park-u-wurzelhoehle', [[292.4, 145.6], [292.6, 146.6]]], ['park-u-dschungelversteck', [[383, 117], [384.6, 120.4]]]]) for (const [x, y] of l) { const [, o] = tuer[raum]; assert.ok(aufTarn(o, o.D, x, y), `${raum} ${x}/${y}`); assert.ok(!GO.frei(Math.floor(x), Math.floor(y)), `${x}/${y} ist fest`); }
  t.diagnostic(`${n} getarnte Türen, ${Object.keys(art).length} Bilder`);
});
