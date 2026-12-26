// Ibiza-Welt: Stadtplan von Ibiza-Stadt (Karte `stadt`, Orte `stadt.*`; docs/ibiza/stadt-plan.md, erzeugt von tools/stadt/game.py).
// Hält fest, was der Plan zusagt: Lage gegen OpenStreetMap (nicht gespiegelt, Hafen unten, Burg oben), alle Pflichtorte und Parzellen mit ihren
// Plätzen, sieben Viertel, sechs Türen, Wege von jeder Ankunft zu jedem Ort (auch zu dritt nebeneinander), die Stadtmauer nur an den Toren offen.
// Wer das Feldraster ändert (tools/stadt/plan.py, scene.py, game.py), lässt danach diese Datei laufen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { buildingDoors } from '../../js/quest/ibiza-doors.js';
import { ZUSATZ_ORTE } from '../../js/ibiza/orte/index.js';
import { testWelt, KARTEN } from './hilfe.mjs';

const M = KARTEN.stadt, ROWS = M.layouts[0].map, W = ROWS[0].length, H = ROWS.length, G = F.gitter(M);
const ORTE = Object.fromEntries(Object.entries(ZUSATZ_ORTE).filter(([id, o]) => o.map === 'stadt' && id !== 'stadt'));
const ort = n => { const o = ORTE[`stadt.${n}`]; assert.ok(o, `Ort stadt.${n} fehlt`); return o; };
const feld = p => [Math.floor(p[0]), Math.floor(p[1])], treff = n => feld(ort(n).spots.treff[0]);
const PFLICHT = ('bushalt taxistand anleger kai-west kai-ost yachtsteg-1 yachtsteg-2 yachtsteg-3 faehrterminal obelisk fischerkai mole hippiemarkt placa-riba mercat-vell '
  + 'placa-constitucio sa-penya vara-de-rey placa-parc portal-taules pati-armes placa-vila placa-sol sant-domingo rathausplatz carrer-major kathedralplatz burg '
  + 'portal-nou mauergang bastion-santa-llucia bastion-sant-joan bastion-sant-pere bastion-sant-jaume bastion-sant-jordi bastion-sant-bernat bastion-santa-tecla').split(' ');
const TUEREN = ['stadt-kathedrale', 'stadt-museum', 'stadt-yacht', 'stadt-club', 'stadt-laden', 'stadt-lokal'];
const VIERTEL = ['hafen', 'marina', 'penya', 'west', 'tor', 'oben', 'mauer'];
const ANKUNFT = ['anleger', 'bushalt', 'taxistand'];
// innerhalb der Stadtmauer (ohne Tor nicht zu erreichen)
const DRIN = ('pati-armes placa-vila sa-carrossa placa-sol sant-domingo rathausplatz carrer-major kathedralplatz burg mauergang bastion-santa-llucia bastion-sant-joan bastion-sant-pere '
  + 'bastion-sant-jaume bastion-sant-jordi bastion-sant-bernat bastion-santa-tecla es-revelli laden-17 lokal-07 lokal-08 lokal-09 lokal-15 bar-06 bar-07 bar-10').split(' ');
const MOLE = [0, 290, 75, 389]; // dort bleibt die Mauer in der Mitte ganz: Der Streifen zur See ist nur schräg 2 Felder breit (tools/stadt/game.py KEIN_AUFWEITEN)

// Breitensuche über vier Nachbarn (die Wegsuche des Spiels schneidet keine Ecken) → Schritte je Feld, -1 = nicht erreicht
function bfs(ok, sx, sy) {
  const d = new Int32Array(W * H).fill(-1);
  if (!ok(sx, sy)) return d;
  d[sy * W + sx] = 0;
  const q = [sy * W + sx];
  for (let i = 0; i < q.length; i++) { const j = q[i], x = j % W, y = (j / W) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < W && Y < H && d[Y * W + X] < 0 && ok(X, Y)) { d[Y * W + X] = d[j] + 1; q.push(Y * W + X); } } }
  return d;
}
const frei = (x, y) => G.frei(x, y), block = ok => (x, y) => ok(x, y) && ok(x + 1, y) && ok(x, y + 1) && ok(x + 1, y + 1);
const an = (d, [x, y]) => d[y * W + x];
// Felder, die ein 2 × 2-Block vom Start aus überstreicht: dort gehen drei Figuren nebeneinander
function fett(ok, [sx, sy]) { const d = bfs(block(ok), sx, sy), f = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) if (d[i] >= 0) f[i] = f[i + 1] = f[i + W] = f[i + W + 1] = 1; return f; }
const halt = n => F.naheFrei(G, ...ort(n).spots.halt[0], 3);
const rle = z => { let s = ''; for (const m of z.matchAll(/(\D)(\d+)/g)) s += m[1].repeat(+m[2]); return s; };
const ohneTore = nur => (x, y) => frei(x, y) && !M.tore.some(t => t.id !== nur && x >= t.zu[0] && x <= t.zu[2] && y >= t.zu[1] && y <= t.zu[3]);

test('Karte: lädt als Zusatzkarte unter freiem Himmel, groß genug, die Welt betritt sie und weiß, wie man hin- und zurückkommt', () => {
  assert.ok(W >= 300 && H >= 260, `mindestens 300 × 260 Felder, ist ${W} × ${H}`);
  assert.deepEqual([M.id, M.theme, M.welt.frei, M.welt.massstab, M.welt.name], ['ibiza-stadt', 'ibiza', true, 2, 'Ibiza-Stadt']);
  assert.ok(K.aussen('stadt') && K.massstab('stadt') === 2 && K.kartenName('stadt') === 'Ibiza-Stadt');
  const [gx, gy] = M.layouts[0].gate;
  assert.ok([[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => ROWS[gy + b][gx + a] === 'P'), 'Start: 2 × 2 Felder P');
  assert.ok(Math.hypot(gx - treff('obelisk')[0], gy - treff('obelisk')[1]) < 12, 'Start am Kai beim Obelisken');
  stelle({ versatz: 0 });
  const T = testWelt(), v0 = T.view('out', 88, 57);
  assert.ok(v0.ebene);
  assert.equal(T.welt.reiseNach('stadt.anleger'), false, 'zu Fuß kommt man nicht in die Stadt');
  assert.ok(T.e.gesagt.join(' ').includes(M.welt.hin), 'das Blatt sagt, womit man hinkommt');
  assert.ok(T.welt.versetze({ ort: 'stadt.anleger' }));
  const z = T.e.versetzt.at(-1);
  assert.equal(z.karte, 'stadt');
  const v = T.view('stadt', z.x + 0.5, z.y + 0.5);
  assert.ok(v.ebene && v.ebene.frei(), 'Himmel, Tageslicht und Regen wie draußen');
  assert.equal(T.welt.karte, 'stadt');
  assert.ok(T.welt.kontext().orte.has('stadt') && T.welt.kontext().orte.has('stadt.anleger'), 'Bedingungen sehen den Ort und die ganze Stadt');
  assert.ok(K.gilt({ draussen: true }, T.welt.kontext()) && K.gilt({ raum: 'stadt' }, T.welt.kontext()), 'draussen und raum: stadt');
  T.e.gesagt.length = 0;
  assert.equal(T.welt.reiseNach('pool-palace'), false);
  assert.ok(T.e.gesagt.join(' ').includes(M.welt.zurueck), 'und wie es zurückgeht');
  // eigener Plan: Titel, Maße, und was man kennt
  T.welt.plan();
  assert.ok(T.welt.blatt.art === 'plan' && T.welt.blatt.titel === 'Ibiza-Stadt' && T.welt.blatt.b === W && T.welt.blatt.h === H);
  assert.ok(T.welt.blatt.orte.some(o => o.ort === 'stadt.anleger') && T.welt.blatt.rest > 80, 'der Anleger ist bekannt, der Rest wartet');
  for (const [o] of M.welt.plan) assert.ok(K.ORTE[o], `welt.plan nennt ${o}`);
  for (const id of Object.keys(ORTE)) assert.ok(M.welt.plan.some(p => p[0] === id), `${id} steht nicht im Plan der Stadt`);
  T.welt.zu();
  // zu Fuß durch die Stadt: Die Wegsuche des Spiels findet vom Anleger zum Mercat Vell und bis zur Burg
  assert.equal(T.welt.reiseNach('stadt.mercat-vell'), true);
  assert.deepEqual(T.welt.reise.legs.map(l => l.karte), ['stadt']);
  T.welt.reiseAus();
  const leg = F.reiseweg(T.welt.figuren, { karte: 'stadt', x: z.x, y: z.y }, { karte: 'stadt', x: treff('burg')[0], y: treff('burg')[1] });
  assert.equal(leg.length, 1);
  const w = F.wegVon(T.welt.figuren, leg[0]), ende = w.pts.at(-1);
  assert.ok(Math.hypot(ende[0] - 0.5 - treff('burg')[0], ende[1] - 0.5 - treff('burg')[1]) < 1.5 && w.len > 250 && w.len < 700, `Weg zur Burg: ${Math.round(w.len)} Felder`);
  assert.ok(w.pts.every(p => G.frei(p[0], p[1])), 'der Weg bleibt auf begehbaren Feldern');
});

test('Lage: Passpunkte aus OpenStreetMap liegen in ihren Orten; nichts ist gespiegelt oder vertauscht; Hafen unten, Burg oben', () => {
  // unabhängig von tools/stadt/frame.py nachgerechnet: Ursprung 38.908 N, 1.4365 O; Bildschirm-rechts zeigt nach Peilung 284°, unten nach 14°
  const osm = JSON.parse(readFileSync(new URL('../../docs/superpowers/research/stadt-osm.json', import.meta.url), 'utf8')).elements;
  const lage = (typ, nr) => { const e = osm.find(q => q.type === typ && q.id === nr); assert.ok(e, `OSM ${typ} ${nr}`); if (typ === 'node') return [e.lat, e.lon]; const la = e.geometry.map(p => p.lat), lo = e.geometry.map(p => p.lon); return [(Math.min(...la) + Math.max(...la)) / 2, (Math.min(...lo) + Math.max(...lo)) / 2]; };
  const rad = g => g * Math.PI / 180;
  const inFeld = ([lat, lon]) => { const e = (lon - 1.4365) * 111320 * Math.cos(rad(38.908)), n = (lat - 38.908) * 111320; return [(e * Math.sin(rad(284)) + n * Math.cos(rad(284)) + 490) / 2, (e * Math.sin(rad(14)) + n * Math.cos(rad(14)) + 320) / 2]; };
  const PASS = { 'bastion-santa-llucia': ['node', 3320901430], 'bastion-sant-joan': ['node', 3320900959], 'bastion-sant-pere': ['node', 3320905031], 'bastion-sant-jaume': ['node', 3320906701],
    'bastion-sant-jordi': ['node', 3320900244], 'bastion-sant-bernat': ['node', 3320904610], 'bastion-santa-tecla': ['node', 3782047525], 'es-revelli': ['node', 3320905161],
    burg: ['way', 607136377], kathedralplatz: ['way', 322862991], 'placa-vila': ['way', 375394778], 'placa-sol': ['way', 375396579], 'sa-penya': ['way', 374848257], 'placa-riba': ['way', 158379567],
    obelisk: ['way', 803664356], 'sant-domingo': ['way', 322866354], 'placa-parc': ['way', 1287431489], peixateria: ['way', 322870524], 'mercat-vell': ['way', 374849949], 'vara-de-rey': ['way', 607139457],
    hippiemarkt: ['way', 374932097], faehrterminal: ['way', 1549870924] };
  const pos = {};
  for (const [n, [typ, nr]] of Object.entries(PASS)) {
    const [x, y] = pos[n] = inFeld(lage(typ, nr)), [x0, y0, x1, y1] = ort(n).rect;
    const d = Math.hypot(Math.max(x0 - x, 0, x - (x1 + 1)), Math.max(y0 - y, 0, y - (y1 + 1)));
    assert.ok(d <= 3, `stadt.${n}: OSM ${typ} ${nr} liegt bei Feld ${x.toFixed(1)}/${y.toFixed(1)}, ${(d * 2).toFixed(0)} m neben dem Ort ${ort(n).rect}`);
  }
  // die Tür der Kathedrale liegt an der Kathedrale, das Portal de ses Taules am Knoten, den Weg und Mauer in OSM teilen (über dem Mercat Vell)
  const kat = inFeld(lage('way', 173542977)), tk = M.doors['stadt-kathedrale'];
  assert.ok(Math.hypot(tk[0] - kat[0], tk[1] - kat[1]) < 14, 'Tür an der Catedral d’Eivissa');
  const mitte = n => { const r = ort(n).rect; return [(r[0] + r[2] + 1) / 2, (r[1] + r[3] + 1) / 2]; }, x = n => mitte(n)[0], y = n => mitte(n)[1];
  // von unten nach oben: Fähre und Hafen, Obelisk, Mercat Vell, Tor, Plaça de Vila, Kathedrale, Burg
  const hoch = ['faehrterminal', 'obelisk', 'hippiemarkt', 'mercat-vell', 'portal-taules', 'pati-armes', 'kathedralplatz', 'burg', 'bastion-sant-jordi'];
  for (let i = 1; i < hoch.length; i++) assert.ok(y(hoch[i]) < y(hoch[i - 1]), `${hoch[i]} liegt über ${hoch[i - 1]}`);
  // Osten links, Westen rechts (vom Hafen aus gesehen): Mole, Sa Penya, Santa Llúcia | Portal de ses Taules | Sant Joan, Vara de Rey, Sant Pere, Bushalt
  const quer = ['mole', 'placa-riba', 'bastion-santa-llucia', 'sa-penya', 'portal-taules', 'bastion-sant-joan', 'placa-sol', 'vara-de-rey', 'bastion-sant-pere'];
  for (let i = 1; i < quer.length; i++) assert.ok(x(quer[i]) > x(quer[i - 1]), `${quer[i]} liegt rechts von ${quer[i - 1]}`);
  assert.ok(x('burg') > x('kathedralplatz') && y('burg') < y('kathedralplatz'), 'die Burg steht oberhalb und rechts (südwestlich) der Kathedrale');
  assert.ok(x('bastion-sant-bernat') < x('bastion-sant-jordi') && x('bastion-sant-jordi') < x('bastion-sant-jaume') && x('bastion-santa-tecla') < x('bastion-sant-bernat'), 'Südseite von links nach rechts: Santa Tecla, Sant Bernat, Sant Jordi, Sant Jaume');
  assert.ok(y('portal-nou') < y('bastion-sant-pere') + 12 && x('portal-nou') > x('placa-sol'), 'Portal Nou neben Sant Pere im Westen');
  assert.ok(x('bushalt') > x('anleger') && x('taxistand') > x('anleger') && x('fischerkai') < x('kai-ost') && x('kai-ost') < x('kai-west'), 'Ankunft im Westen, Fischerkai und Mole im Osten');
  // Wasser unten, die Höhe steigt zur Burg
  const wasser = (x0, y0, x1, y1) => { let n = 0; for (let b = y0; b < y1; b++) for (let a = x0; a < x1; a++) if (ROWS[b][a] === 'W') n++; return n / ((y1 - y0) * (x1 - x0)); };
  assert.ok(wasser(90, 310, 300, H - 1) > 0.8 && wasser(150, 60, W - 1, 240) === 0, `das Hafenbecken liegt unten (${wasser(90, 310, 300, H - 1).toFixed(2)}), in und um Dalt Vila gibt es kein Wasser (${wasser(150, 60, W - 1, 240)})`);
  const stufen = M.stufen.rle.map(rle), stufe = ([a, b]) => { const c = stufen[b][a]; return c >= 'a' ? c.charCodeAt(0) - 97 : c.charCodeAt(0) - 65 + 26; };
  assert.ok(stufen.length === H && stufen.every(z => z.length === W), 'Höhenstufen je Feld');
  const hs = ['anleger', 'mercat-vell', 'pati-armes', 'placa-sol', 'rathausplatz', 'kathedralplatz'].map(n => stufe(treff(n)) * M.stufen.meter);
  assert.ok(hs.every((h, i) => i === 0 || h >= hs[i - 1]) && hs[0] <= 3 && hs.at(-1) >= 60, `Höhen in Metern vom Anleger zur Kathedrale: ${hs}`);
  assert.ok(stufe(treff('burg')) * M.stufen.meter >= 70);
});

test('Vollständigkeit: Pflichtorte, mindestens 16 Läden, 12 Lokale, 8 Bars mit ihren Plätzen, sieben Viertel ohne Lücke', () => {
  for (const n of PFLICHT) ort(n);
  const art = k => Object.entries(ORTE).filter(([, o]) => o.kind === k);
  assert.ok(art('laden').length >= 16 && art('lokal').length >= 12 && art('stadtbar').length >= 8, `Läden ${art('laden').length}, Lokale ${art('lokal').length}, Bars ${art('stadtbar').length}`);
  for (let i = 1; i <= 16; i++) ort(`laden-${String(i).padStart(2, '0')}`);
  for (let i = 1; i <= 12; i++) ort(`lokal-${String(i).padStart(2, '0')}`);
  for (let i = 1; i <= 8; i++) ort(`bar-0${i}`);
  for (const [id, o] of [...art('laden'), ...art('lokal'), ...art('stadtbar')]) {
    const decke = o.tags.includes('decke'), soll = decke ? ['verkauf', 'personal', 'schlange', 'treff'] : ['tuer', 'personal', 'theke', 'schlange', 'treff', ...(o.kind === 'laden' ? ['verkauf'] : [])];
    for (const k of soll) assert.ok(o.spots[k]?.length, `${id}: Platz ${k} fehlt`);
    assert.ok(o.tags.length >= 3 && o.tags[0] === 'stadt' && /^viertel-/.test(o.tags[1]), `${id}: Merkmale stadt, viertel-<name>, Art`);
    assert.ok(o.name && !/^(Laden|Lokal|Bar) \d+$/.test(o.name), `${id}: trägt noch den Platzhalternamen „${o.name}“ (das Paket benennt die Parzelle)`);
    if (!decke) { const [tx, ty] = feld(o.spots.tuer[0]); assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => G.wand(tx + a, ty + b) || M.legend[ROWS[ty + b][tx + a]]), `${id}: Die Tür steht nicht an einer Hauswand`); }
  }
  assert.ok(art('lokal').filter(([, o]) => o.spots.sitz?.length >= 4).length >= 8 && art('stadtbar').filter(([, o]) => o.spots.sitz?.length).length >= 4, 'Terrassen');
  // jeder Ort: auf der Karte, Teil der Stadt, Treffpunkt begehbar, alle Plätze an einem begehbaren Feld
  for (const [id, o] of Object.entries(ORTE)) {
    assert.ok(o.teil === 'stadt' && o.spots.treff?.length === 1 && G.frei(...o.spots.treff[0]), `${id}: teil und begehbarer Treffpunkt`);
    for (const [k, l] of Object.entries(o.spots)) for (const p of l) assert.ok(G.frei(...F.naheFrei(G, p[0], p[1], 1)), `${id}: ${k} bei ${p} liegt nicht an einem begehbaren Feld`);
  }
  // Viertel: jedes Feld gehört zu genau einem der sieben, jedes ist da, die Merkmale der Orte stimmen mit dem Feld überein
  assert.deepEqual(Object.values(M.viertel.zeichen), VIERTEL);
  const vz = M.viertel.rle.map(rle), name = c => M.viertel.zeichen[c], n = Object.fromEntries(VIERTEL.map(v => [v, 0]));
  assert.ok(vz.length === H && vz.every(z => z.length === W), 'Viertel je Feld: jede Zeile deckt die ganze Breite');
  for (const z of vz) for (const c of z) { assert.ok(name(c), `unbekanntes Viertel ${c}`); n[name(c)]++; }
  assert.equal(Object.values(n).reduce((a, b) => a + b), W * H);
  for (const v of VIERTEL) assert.ok(n[v] > 3000, `Viertel ${v}: ${n[v]} Felder`);
  for (const [id, o] of Object.entries(ORTE)) { const [tx, ty] = feld(o.spots.treff[0]), v = o.tags.find(t => t.startsWith('viertel-')); assert.ok(v, `${id}: Merkmal viertel-<name>`); if (!['stadt.placa-riba'].includes(id)) assert.ok(VIERTEL.includes(v.slice(8)), id); if (['laden', 'lokal', 'stadtbar'].includes(o.kind)) assert.equal(v, `viertel-${name(vz[ty][tx])}`, `${id}: Merkmal und Feld`); }
  const SOLL = { hafen: 'anleger kai-west kai-ost faehrterminal obelisk mole fischerkai yachtsteg-1 yachtsteg-2 yachtsteg-3', marina: 'hippiemarkt placa-riba', penya: 'sa-penya', west: 'bushalt taxistand vara-de-rey placa-parc',
    tor: 'mercat-vell placa-constitucio portal-taules pati-armes placa-vila placa-sol sant-domingo rathausplatz bastion-santa-llucia', oben: 'carrer-major kathedralplatz burg bastion-santa-tecla bastion-sant-bernat',
    mauer: 'portal-nou mauergang bastion-sant-joan bastion-sant-pere bastion-sant-jaume bastion-sant-jordi' };
  for (const [v, l] of Object.entries(SOLL)) for (const o of l.split(' ')) assert.ok(ort(o).tags.includes(`viertel-${v}`), `stadt.${o} gehört ins Viertel ${v}, hat ${ort(o).tags}`);
  // in jedem Viertel außer der Mauer gibt es etwas zu kaufen, zu essen oder zu trinken
  for (const v of VIERTEL.filter(q => q !== 'mauer')) assert.ok(Object.values(ORTE).some(o => ['laden', 'lokal', 'stadtbar'].includes(o.kind) && o.tags.includes(`viertel-${v}`)), `Viertel ${v} ohne Parzelle`);
});

test('Begehbarkeit: vom Anleger, vom Bushalt und vom Taxistand zu jedem Ort, jeder Parzelle, jeder Tür und bis zur Burg; keine Insel; Gassen 2 Felder breit', () => {
  for (let i = 0; i < W; i++) assert.ok(!G.frei(i, 0) && !G.frei(i, H - 1)); for (let j = 0; j < H; j++) assert.ok(!G.frei(0, j) && !G.frei(W - 1, j), 'der Rand ist fest');
  let begehbar = 0, tasche = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (G.feld(x, y)) begehbar++; else if ('.,:_=+P'.includes(ROWS[y][x])) tasche++; }
  assert.equal(tasche, 0, 'kein begehbares Feld fällt als Tasche weg (Flecken unter 30 Feldern gelten im Spiel als zu)');
  assert.ok(begehbar > 40000, `begehbar: ${begehbar} Felder`);
  for (const von of ANKUNFT) {
    const s = halt(von), d = bfs(frei, ...s);
    assert.ok(G.frei(...s) && Math.hypot(s[0] + 0.5 - ort(von).spots.halt[0][0], s[1] + 0.5 - ort(von).spots.halt[0][1]) <= 3, `${von}: Halt begehbar`);
    let insel = 0; for (let i = 0; i < W * H; i++) if (G.feld(i % W, (i / W) | 0) && d[i] < 0) insel++;
    assert.equal(insel, 0, `von ${von} aus: ${insel} begehbare Felder ohne Anschluss`);
    for (const [id, o] of Object.entries(ORTE)) {
      assert.ok(an(d, feld(o.spots.treff[0])) >= 0, `von ${von} kein Weg nach ${id}`);
      for (const p of o.spots.tuer || []) assert.ok(an(d, feld(p)) >= 0, `von ${von} kein Weg vor die Tür von ${id}`);
    }
    for (const z of TUEREN) assert.ok(an(d, M.doors[z]) >= 0, `von ${von} kein Weg zur Tür ${z}`);
    assert.ok(an(d, treff('burg')) > 300 && an(d, treff('burg')) < 700, `${von} → Burg: ${an(d, treff('burg'))} Felder`);
  }
  // zu dritt nebeneinander: Ein 2 × 2-Block kommt vom Start zu jedem Ort und vor jede Tür; 1 Feld breit bleiben nur Reste
  const f = fett(frei, M.layouts[0].gate), nah = ([x, y]) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => f[(y + b) * W + x + a]);
  for (const [id, o] of Object.entries(ORTE)) {
    assert.ok(nah(feld(o.spots.treff[0])), `${id}: Der Treffpunkt ist nur über eine 1 Feld breite Stelle zu erreichen`);
    for (const p of o.spots.tuer || []) assert.ok(nah(feld(p)), `${id}: vor der Tür ist es nur 1 Feld breit`);
  }
  let schmal = 0, mole = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (G.feld(x, y) && !f[y * W + x] && !M.legend[ROWS[y][x]]) { if (x >= MOLE[0] && x <= MOLE[2] && y >= MOLE[1] && y <= MOLE[3]) mole++; else schmal++; }
  assert.ok(schmal <= 80, `${schmal} Felder außerhalb der Mole sind nur 1 Feld breit angebunden (zwischen zwei Mauern erlaubt, mehr nicht)`);
  assert.ok(mole <= 220, `Mole: ${mole} Felder auf dem Streifen zur See`);
  assert.ok((begehbar - schmal - mole) / begehbar > 0.99, 'über 99 % der begehbaren Felder gehen zu dritt nebeneinander');
});

test('Stadtmauer: ohne Tore kommt niemand hinein, durch jedes der fünf Tore allein schon; der amtliche Weg geht zu dritt bis zur Burg', () => {
  assert.deepEqual(M.tore.map(t => t.id), ['portal-taules', 'portal-nou', 'tunnel-sant-joan', 'tunnel-catedral', 'tunnel-ajuntament']);
  const s = M.layouts[0].gate, zu = bfs(ohneTore(null), ...s);
  const drin = Object.entries(ORTE).filter(([, o]) => an(zu, feld(o.spots.treff[0])) < 0).map(([id]) => id.slice(6)).sort();
  assert.deepEqual(drin, [...DRIN].sort(), 'mit geschlossenen Toren ist genau Dalt Vila abgeschnitten: Kein Weg führt sonst durch die Mauer');
  for (const n of ['portal-taules', 'portal-nou', 'es-soto', 'mercat-vell', 'placa-parc']) assert.ok(an(zu, treff(n)) >= 0, `${n} liegt vor der Mauer`);
  for (const t of M.tore) {
    const [x0, y0, x1, y1] = t.zu; let offen = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (G.frei(x, y)) offen++;
    assert.ok(offen >= 4, `${t.id}: Durchgang mindestens 2 Felder breit`);
    const d = bfs(ohneTore(t.id), ...s);
    for (const n of DRIN) assert.ok(an(d, treff(n)) >= 0, `nur ${t.id} offen: kein Weg nach ${n}`);
  }
  // der amtliche Weg: nur das Portal de ses Taules, drei nebeneinander
  const f = fett(ohneTore('portal-taules'), s), nah = ([x, y]) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => f[(y + b) * W + x + a]);
  for (const n of ['portal-taules', 'pati-armes', 'placa-vila', 'sa-carrossa', 'rathausplatz', 'carrer-major', 'kathedralplatz', 'burg', 'bastion-santa-llucia']) assert.ok(nah(treff(n)), `amtlicher Weg: ${n} nicht zu dritt erreichbar`);
  // die Tore stehen an ihren Orten
  for (const [tor, o] of [['portal-taules', 'portal-taules'], ['portal-nou', 'portal-nou'], ['tunnel-catedral', 'bastion-sant-bernat'], ['tunnel-ajuntament', 'es-revelli'], ['tunnel-sant-joan', 'bastion-sant-joan']]) {
    const z = M.tore.find(t => t.id === tor).zu, r = ort(o).rect;
    assert.ok(z[2] >= r[0] - 4 && z[0] <= r[2] + 4 && z[3] >= r[1] - 4 && z[1] <= r[3] + 4, `${tor} liegt nicht bei stadt.${o}`);
  }
});

test('Türen: sechs Innenräume, jede Tür an ihrem Ort, am Gebäude, erreichbar, und der Raum führt zurück an die Tür', () => {
  const tueren = Object.entries(M.legend).filter(([, D]) => D.enter);
  assert.deepEqual(tueren.map(([, D]) => D.enter).sort(), [...TUEREN].sort());
  assert.deepEqual(Object.keys(M.doors).sort(), [...TUEREN].sort());
  const WO = { 'stadt-kathedrale': 'kathedralplatz', 'stadt-museum': 'bastion-sant-jaume', 'stadt-yacht': 'yachtsteg-2', 'stadt-club': 'bar-04', 'stadt-laden': 'laden-11', 'stadt-lokal': 'lokal-07' };
  const tiles = ROWS.flatMap(r => [...r].map(c => (M.legend[c] ? '°' : c))), liste = tueren.map(([ch, D]) => ({ id: D.enter, x: M.doors[D.enter][0], y: M.doors[D.enter][1], ch }));
  const finde = buildingDoors(tiles, W, H, liste), N = F.baueNetz(KARTEN);
  for (const [ch, D] of tueren) {
    const [x, y] = M.doors[D.enter], o = ort(WO[D.enter]);
    assert.equal(ROWS[y][x], ch, `${D.enter}: Türfeld`);
    assert.equal(ROWS.join('').split(ch).length, 2, `${D.enter}: genau ein Türfeld`);
    const davor = o.spots.tuer.find(p => p[2] === D.enter);
    assert.ok(davor && Math.abs(Math.floor(davor[0]) - x) + Math.abs(Math.floor(davor[1]) - y) === 1 && G.frei(davor[0], davor[1]), `${D.enter}: Stelle tuer vor dem Türfeld am Ort stadt.${WO[D.enter]}`);
    const wand = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).find(([a, b]) => ROWS[b][a] === '#');
    assert.ok(wand, `${D.enter}: Die Tür grenzt an kein festes Feld ihres Gebäudes`);
    assert.equal(finde(...wand)?.id, D.enter, `${D.enter}: Ein Tipp aufs Gebäude findet die Tür`);
    assert.ok(KARTEN[D.enter], `${D.enter}: Die Karte gibt es (anfangs als Platzhalter aus tools/stadt/platzhalter.py)`);
    assert.deepEqual(F.heimTuer(KARTEN, D.enter), { karte: 'stadt', x, y }, `${D.enter}: Der Ausgang führt zurück an die Tür`);
    assert.ok(N.kanten.stadt.some(e => e.zu === D.enter && e.x === x && e.y === y) && N.kanten[D.enter].some(e => e.zu === 'stadt' && e.zx === x && e.zy === y), `${D.enter}: Türnetz in beide Richtungen`);
  }
  assert.ok(ort('kathedralplatz').spots.tuer && ort('sant-domingo').spots.tuer && ort('faehrterminal').spots.tuer);
  // das Resort hängt nicht am Türnetz der Stadt
  const nach = a => { const vor = new Set([a]), q = [a]; while (q.length) for (const e of N.kanten[q.shift()] || []) if (!vor.has(e.zu)) { vor.add(e.zu); q.push(e.zu); } return vor; };
  assert.deepEqual([...nach('stadt')].sort(), ['stadt', ...TUEREN].sort());
  assert.ok(!nach('out').has('stadt'));
});

// Abnahme vom 26.12.2026: der Plan gegen die fertig gezeichnete Karte (tools/stadt/plan.py, game.py FEST_DAZU, orte.py)
test('Abnahme: Wer ohne Platz an einen Ort versetzt wird, steht auf einem begehbaren Feld des Orts', () => {
  // der Rahmen stellt in die Mitte des Rechtecks und sucht 8 Felder weit (figuren.js stelleVon, welt.js begehbar); um die Mitte der Burg lag nur Dach
  for (const [id, o] of Object.entries(ORTE)) {
    const s = F.stelleVon({ ort: id }, ZUSATZ_ORTE), [x, y] = F.naheFrei(G, s.x, s.y, 8), [x0, y0, x1, y1] = o.rect;
    assert.ok(G.frei(x + 0.5, y + 0.5), `${id}: um die Mitte des Rechtecks (${Math.floor(s.x)}/${Math.floor(s.y)}) liegt in 8 Feldern kein begehbares Feld`);
    assert.ok(x >= x0 && x <= x1 && y >= y0 && y <= y1 && !M.legend[ROWS[y][x]], `${id}: Die Landung ${x}/${y} liegt außerhalb des Orts oder auf einem Türfeld`);
  }
  const T = testWelt(), v = T.view('stadt', ...M.layouts[0].gate.map(q => q + 0.5));
  assert.ok(T.welt.versetze({ ort: 'stadt.burg' }));
  assert.ok(G.frei(v.u.x, v.u.y) && T.welt.kontext().orte.has('stadt.burg'), `versetze({ ort: 'stadt.burg' }) stellt auf ein festes Feld (${v.u.x}/${v.u.y})`);
  const sb = ort('bastion-sant-bernat').rect; // die Landung liegt nicht im kleineren Rechteck des Bollwerks daneben, sonst nennt die Anzeige den Ort „Baluard de Sant Bernat“
  assert.ok(!(v.u.x >= sb[0] && v.u.x < sb[2] + 1 && v.u.y >= sb[1] && v.u.y < sb[3] + 1), `versetze({ ort: 'stadt.burg' }) landet auf Sant Bernat (${v.u.x}/${v.u.y})`);
});

test('Abnahme: Liegeplätze am Wasser, Verkauf nicht auf der Treppe, Schlange nicht auf dem Asphalt, Denkmäler versperren ihre Felder', () => {
  const amWasser = (p, r) => { const [x, y] = feld(p); for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (G.wasser(x + a + 0.5, y + b + 0.5)) return true; return false; };
  for (const [id, o] of Object.entries(ORTE)) for (const p of o.spots.liegeplatz || []) assert.ok(amWasser(p, 3), `${id}: Liegeplatz ${p} liegt an Land (kein Wasser in 3 Feldern)`);
  // Fischerkai: die Llauts liegen an der Kaikante im Osten (Felder 88–93 / 282–291); die Treppe zur Mole deckt 71–73 / 275–283
  const fk = ort('fischerkai');
  for (const was of [9, 10]) assert.ok(fk.spots.liegeplatz.some(p => p[2] === was), `Fischerkai: Liegeplatz für das ${was}-Meter-Boot (Paket hafen)`);
  for (const p of fk.spots.verkauf) { const [x, y] = feld(p); assert.ok(!(x >= 71 && x <= 73 && y >= 275 && y <= 283), `Fischerkai: Verkauf ${p} steht auf der Treppe zur Mole`); }
  for (const k of Object.keys(fk.spots)) for (const p of fk.spots[k]) assert.ok(p[0] >= fk.rect[0] && p[0] < fk.rect[2] + 1 && p[1] >= fk.rect[1] && p[1] < fk.rect[3] + 1, `Fischerkai: ${k} ${p} liegt außerhalb des Orts`);
  // Lokal 11 (Imbiss an der Avinguda): Schlange und Treffpunkt auf dem Gehsteig, nicht auf der Fahrbahn
  for (const k of ['schlange', 'treff']) { const [x, y] = feld(ort('lokal-11').spots[k][0]); assert.notEqual(ROWS[y][x], '_', `lokal-11: ${k} steht auf dem Asphalt`); }
  // Grabfigur am Rathausplatz, Beet um das Denkmal an der Vara de Rey (5 × 4 Felder), untere Stufen des Obelisken: gezeichnet, also nicht begehbar
  const zu = [[157, 115], [158, 115], [235, 296], [236, 296]];
  for (let x = 373; x <= 377; x++) for (let y = 199; y <= 202; y++) zu.push([x, y]);
  for (const [x, y] of zu) assert.ok(!G.frei(x + 0.5, y + 0.5), `Feld ${x}/${y} unter einem Denkmal ist begehbar`);
  // ringsum bleibt frei: Die Bänke am Obelisken und am Denkmal sind erreichbar
  for (const n of ['obelisk', 'vara-de-rey', 'rathausplatz']) for (const p of [...ort(n).spots.sitz.slice(0, 4), ...ort(n).spots.denkmal]) assert.ok(G.frei(...F.naheFrei(G, p[0], p[1], 1)), `${n}: ${p} ist zugestellt`);
});

// Korrekturrunde nach der Abnahme (26.12.2026): Plan gegen Zeichnung, zweiter Durchgang mit Backen (docs/ibiza/stadt.md „Korrekturrunde“)
test('Korrektur: Händler und Schalter stehen vor einer gezeichneten Fassade, Tische und Wartende auf Pflaster', () => {
  // Läden 4 und 6, Fährterminal: Das Haus steht über dem Türfeld (nur dort zeigt die Karte eine Front zum Betrachter), das Personal im Eingang darüber
  for (const n of ['laden-04', 'laden-06', 'faehrterminal']) {
    const s = ort(n).spots, [x, y] = feld(s.tuer[0]);
    assert.equal(ROWS[y - 1][x], '#', `${n}: über dem Türfeld ${x}/${y} steht kein Haus`);
    assert.ok(Math.floor(s.personal[0][0]) === x && Math.floor(s.personal[0][1]) === y - 1, `${n}: Personal ${s.personal[0]} steht nicht im Eingang über der Tür`);
  }
  assert.ok(ort('faehrterminal').spots.tuer[0][1] > 330, 'Fährterminal: Die Tür liegt an der Südfassade');
  // Lokal 12, Lokal 13, Bushalt: gezeichnet ist Pflaster, das Feldzeichen folgt der Zeichnung (tools/stadt/game.py PFLASTER); Lokal 11 steht am Gehsteig
  for (const n of ['lokal-11', 'lokal-12', 'lokal-13', 'bushalt']) for (const [k, ps] of Object.entries(ort(n).spots)) for (const p of ps) { const [x, y] = feld(p); if (k !== 'personal') assert.notEqual(ROWS[y][x], '_', `${n}: ${k} ${p} liegt auf der Fahrbahn`); }
  for (const p of ZUSATZ_ORTE.stadt.spots.sitz) { const [x, y] = feld(p); assert.notEqual(ROWS[y][x], '_', `lose Bank ${p} steht auf der Fahrbahn`); }
});
test('Korrektur: Was fest gezeichnet ist, ist gesperrt: Rumpf der Yacht, Sockel des Obelisken, Grabfigur, Standbild an Sa Carrossa', () => {
  for (let y = 337; y <= 351; y++) for (let x = 302; x <= 305; x++) assert.equal(ROWS[y][x], '#', `Rumpf der Yacht bei ${x}/${y}`);
  for (let y = 352; y <= 355; y++) for (const x of [303, 304]) assert.equal(ROWS[y][x], '#', `Bug der Yacht bei ${x}/${y}`);
  assert.ok(G.wasser(301.5, 345.5) && G.wasser(306.5, 345.5) && G.frei(303.5, 335.5), 'neben dem Rumpf ist Wasser, die Gangway bleibt begehbar');
  for (const [x, y] of [[234, 294], [237, 294], [234, 295], [237, 295], [233, 296], [234, 296], [237, 296], [238, 296]]) assert.ok(!G.frei(x + 0.5, y + 0.5), `Sockel des Obelisken bei ${x}/${y} ist begehbar`);
  for (const [x, y] of [[233, 295], [238, 295], [236, 297], [236, 293]]) assert.ok(G.frei(x + 0.5, y + 0.5), `Bank am Obelisken bei ${x}/${y} ist zugestellt`);
  for (const [x, y] of [[157, 115], [158, 115]]) assert.ok(!G.frei(x + 0.5, y + 0.5), `Grabfigur am Rathausplatz bei ${x}/${y} ist begehbar`);
  const d = ort('sa-carrossa').spots.denkmal[0]; assert.equal(ROWS[Math.floor(d[1]) + 1][Math.floor(d[0])], '#', `Sa Carrossa: Stelle denkmal ${d} liegt nicht am Sockel des Standbilds`);
  const ob = ort('obelisk').spots.denkmal[0]; assert.ok(!G.frei(ob[0], ob[1]) && G.frei(ob[0], ob[1] + 1), `Obelisk: Stelle denkmal ${ob} liegt nicht vorn an der untersten Stufe`);
});
test('Korrektur: Wo Fähre und Kreuzfahrtschiff anlegen (Paket hafen), liegt kein gebackenes Schiff und kein Land', async () => {
  const { default: L } = await import('../../js/ibiza/stadt/licht.gen.js'), src = readFileSync(new URL('../../js/ibiza/hafen/bild.js', import.meta.url), 'utf8');
  const [px, py, bx, by] = src.match(/PIER = \[(\d+), (\d+)\], BUG = \[(\d+), (\d+)\]/).slice(1).map(Number);
  // Fähre: 34 × 9 Felder ab PIER - 16 · Kreuzfahrtschiff: Bug bei BUG, Rumpf 26 Felder breit ab BUG + 22 bis zum Kartenrand (js/ibiza/hafen/bild.js boden)
  const zonen = [['Fähre', px - 16, py, px + 18, py + 9], ['Kreuzfahrtschiff', bx - 13, by + 2, bx + 13, H]];
  for (const [x, y, lang, lage] of L.boote) {
    const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][lage];
    for (const t of [0, 0.5, 1]) { const fx = (x + dx * lang * t) / 32, fy = (y + dy * lang * t) / 32; for (const [n, x0, y0, x1, y1] of zonen) assert.ok(!(fx > x0 && fx < x1 && fy > y0 && fy < y1), `${n}: Ein gebackenes Boot liegt bei ${fx.toFixed(1)}/${fy.toFixed(1)} am Liegeplatz`); }
  }
  for (let y = by + 22; y < H - 1; y++) for (let x = bx - 13; x < bx + 13; x++) assert.equal(ROWS[y][x], 'W', `Kreuzfahrtschiff: Der Rumpf deckt Land bei ${x}/${y}`);
  for (let y = py; y < py + 9; y++) for (let x = px - 16; x < px + 18; x++) assert.equal(ROWS[y][x], 'W', `Fähre: Der Rumpf deckt Land bei ${x}/${y}`);
});
