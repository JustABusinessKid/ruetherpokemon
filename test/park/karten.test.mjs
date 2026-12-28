// Park-Welt: Karten und Orte in js/park/karten/ und js/park/orte/ (docs/park/karten-umzug.md; docs/park/rahmen-entwurf.md Punkt 4).
// Oben: dieselben Prüfungen, die test/ibiza-welt/zusatzkarten.test.mjs (pruefeKarte, pruefeOrt) für jede Zusatzkarte der Ibiza-Welt macht, gegen jede
// eingetragene Karte des Parks. Was im Park anders gilt, steht mit „Park:“ an der Zeile. Unten: die Werkzeuge, die diese Verzeichnisse füllen
// (tools/ibiza/zusatz.py mit der Park-Ablage, tools/park/umzug.py), je an Probekarten in einem leeren Ordner. Läuft mit leeren Verzeichnissen grün.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, appendFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import * as F from '../../js/ibiza/figuren.js';
import { KARTEN } from '../../js/park/karten/index.js';
import { ZUSATZ_ORTE as ORTE } from '../../js/park/orte/index.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const lies = (p, wurzel = root) => readFileSync(join(wurzel, p), 'utf8').replace(/\r\n/g, '\n'); // Git unter Windows checkt mit CRLF aus

// ---------- Prüfung einer Karte und ihrer Orte (gilt für alles, was in den Verzeichnissen steht) ----------
function pruefeKarte(id, m, karten, orte, wurzel = root) {
  assert.match(id, /^[a-z0-9][a-z0-9-]{1,31}$/, `${id}: Kennung`);
  assert.match(id, /^park(-[a-z0-9-]+)?$/, `${id}: Karten des Parks heißen park oder park-<ziel>`); // Park: So gleicht keine einer Karte der Ibiza-Welt (dort: nicht der Name einer Karte des Resorts)
  assert.equal(m.id, `ibiza-${id}`, `${id}: id der Mission muss ibiza-${id} sein (daran erkennt die Welt ihre Karten)`);
  assert.ok(m.name && ['ibiza', 'ibizain'].includes(m.theme) && m.nofight === true && m.timeMs === null && m.objective?.type === 'reach', `${id}: name, theme (ibiza | ibizain), nofight, timeMs, objective wie in INTERIORS`);
  const rows = m.layouts?.[0]?.map, w = rows?.[0]?.length;
  assert.ok(Array.isArray(rows) && rows.length > 2 && w > 2 && rows.every(r => typeof r === 'string' && r.length === w), `${id}: layouts[0].map ist kein Rechteck`);
  assert.ok(w <= 1000 && rows.length <= 1000, `${id}: höchstens 1000 × 1000 Felder (bake.top zählt y * 100 + x in Stücken)`);
  const G = F.gitter(m), [gx, gy] = m.layouts[0].gate;
  assert.ok(G.frei(gx, gy), `${id}: gate ${gx},${gy} ist nicht begehbar`);
  assert.ok(rows.some(r => r.includes('P')), `${id}: kein Startfeld P`);
  const W = m.welt;
  assert.ok(W && typeof W === 'object', `${id}: welt fehlt (Eigenschaften der Karte)`);
  for (const k of Object.keys(W)) assert.ok(['frei', 'massstab', 'name', 'hin', 'zurueck', 'tuer', 'plan'].includes(k), `${id}: welt.${k} kennt der Rahmen nicht`);
  assert.ok(typeof W.name === 'string' && m.place === W.name, `${id}: welt.name ist im Park Pflicht und steht als place an der Mission (ohne welt.name setzt zusatz.py „Playa Rüther“)`); // Park: Pflicht
  if (W.massstab != null) assert.ok(W.massstab > 0 && W.massstab < 50, `${id}: welt.massstab`);
  for (const k of ['name', 'hin', 'zurueck']) if (W[k] != null) assert.ok(typeof W[k] === 'string' && W[k].length > 2, `${id}: welt.${k}`);
  if (W.tuer) { const Z = karten[W.tuer.karte]; assert.ok(Z && F.gitter(Z).frei(...F.naheFrei(F.gitter(Z), W.tuer.at[0], W.tuer.at[1])), `${id}: welt.tuer zeigt auf kein begehbares Feld einer Karte des Parks (welt.tuer.karte ist hier Pflicht)`); } // Park: keine Vorgabe 'out'
  for (const [ort, name] of W.plan || []) assert.ok(orte[ort] && name, `${id}: welt.plan nennt ${ort}, den Ort gibt es nicht`);
  for (const [ch, D] of Object.entries(m.legend || {})) {
    assert.equal(ch.length, 1, `${id}: Legende ${ch}`);
    if (!D.enter) continue;
    assert.ok(rows.some(r => r.includes(ch)), `${id}: Tür ${ch} steht nicht auf der Karte`);
    const feld = /^([a-z0-9][a-z0-9-]*):(\d+),(\d+)$/.exec(D.enter); // Park: '<karte>:<x>,<y>' (Türziele in docs/park/rahmen-entwurf.md) statt 'out:<x>,<y>'; die Karte 'out' gibt es hier nicht
    if (D.enter === 'back') assert.ok(F.heimTuer(karten, id), `${id}: Ausgang 'back' führt nirgends hin (keine Tür einer anderen Karte führt herein, und welt.tuer fehlt)`);
    else if (feld) { const Z = karten[feld[1]]; assert.ok(Z && F.gitter(Z).frei(...F.naheFrei(F.gitter(Z), +feld[2], +feld[3])), `${id}: ${D.enter} ist kein begehbares Feld einer Karte des Parks`); }
    else assert.ok(karten[D.enter] && D.enter !== id, `${id}: Tür ${ch} führt nach ${D.enter}, die Karte gibt es nicht`);
  }
  if (m.bake) { // Park: Bildordner art/park/karte-<id> (nicht „in-<id>“: Daran erkennt js/quest/ibiza-leute.js die Karten mit Statisten des Resorts)
    assert.equal(m.bake.dir, `art/park/karte-${id}`, `${id}: bake.dir`);
    assert.ok(existsSync(join(wurzel, m.bake.dir, `base-${m.bake.levels - 1}-0-0.webp`)), `${id}: gebackenes Bild ${m.bake.dir}/base-${m.bake.levels - 1}-0-0.webp fehlt`);
  }
  assert.ok(orte[id]?.map === id, `${id}: Im Ortsverzeichnis fehlt der Ort über die ganze Karte (Kennung = Kennung der Karte)`);
  assert.deepEqual(orte[id].rect, [0, 0, w - 1, rows.length - 1], `${id}: Der Ort der Karte deckt sie nicht ganz`);
}
function pruefeOrt(id, O, karten, orte) {
  const m = karten[O.map];
  assert.ok(m, `${id}: Karte ${O.map} gibt es nicht`);
  assert.ok(O.name && typeof O.kind === 'string' && Array.isArray(O.tags) && O.spots && typeof O.spots === 'object', `${id}: name, kind, tags, spots`);
  const G = F.gitter(m), [x0, y0, x1, y1] = O.rect;
  assert.ok([x0, y0, x1, y1].every(Number.isInteger) && x0 >= 0 && y0 >= 0 && x1 >= x0 && y1 >= y0 && x1 < G.w && y1 < G.h, `${id}: Rechteck ${O.rect} liegt nicht auf der Karte`);
  if (O.teil) assert.ok(orte[O.teil]?.map === O.map, `${id}: teil ${O.teil} ist kein Ort derselben Karte`);
  for (const [art, liste] of Object.entries(O.spots)) {
    assert.ok(Array.isArray(liste) && liste.length, `${id}: leere Liste ${art}`);
    for (const p of liste) {
      assert.ok(Number.isFinite(p[0]) && Number.isFinite(p[1]) && p[0] >= 0 && p[1] >= 0 && p[0] < G.w && p[1] < G.h, `${id}: ${art} ${p} außerhalb`);
      const [px, py] = art === 'bildschirm' ? [p[5], p[6]] : p, f = F.naheFrei(G, px, py, 1); // Möbel sind nicht begehbar, der Platz davor schon (höchstens ein Feld daneben)
      assert.ok(G.frei(f[0], f[1]), `${id}: ${art} bei ${p} liegt nicht an einem begehbaren Feld`);
    }
  }
}
// Form der Verzeichnisse unter einer Wurzel: je Karte eine Importzeile und eine Eintragszeile, jede gen-Datei ist eingetragen, keine Karte steht zugleich bei der Ibiza-Welt
function pruefeForm(karten, wurzel = root) {
  const ids = Object.keys(karten).sort();
  for (const [dir, eintrag] of [['js/park/karten', id => `'${id}':`], ['js/park/orte', id => `...o_${id.replace(/[^a-z0-9]/g, '_')},`]]) {
    const zeilen = lies(`${dir}/index.js`, wurzel).split('\n');
    assert.deepEqual(readdirSync(join(wurzel, dir)).filter(f => f.endsWith('.gen.js')).map(f => f.slice(0, -'.gen.js'.length)).sort(), ids, `${dir}: Die gen-Dateien und die Zeilen des Verzeichnisses nennen nicht dieselben Karten`);
    for (const id of ids) {
      assert.equal(zeilen.filter(z => z.includes(`'./${id}.gen.js'`)).length, 1, `${dir}/index.js: ${id} braucht genau eine Importzeile`);
      assert.equal(zeilen.filter(z => z.trim().startsWith(eintrag(id))).length, 1, `${dir}/index.js: ${id} braucht genau eine Eintragszeile`);
    }
  }
  for (const f of ['js/quest/karten/index.js', 'js/ibiza/orte/index.js']) if (existsSync(join(wurzel, f))) for (const id of ids) assert.ok(!lies(f, wurzel).includes(`'./${id}.gen.js'`), `${id} steht auch in ${f} (nach dem Umzug auf die alte Art neu geschrieben): python tools/park/umzug.py ${id}`);
}
// Alles, was in den beiden Verzeichnissen steht (die des Spiels oder die eines Probeordners)
function pruefeAlle(karten, orte, wurzel = root) {
  for (const [id, m] of Object.entries(karten)) pruefeKarte(id, m, karten, orte, wurzel);
  for (const [id, O] of Object.entries(orte)) pruefeOrt(id, O, karten, orte);
  pruefeForm(karten, wurzel);
}

// ---------- Probekarten: nur hier, in keinem Verzeichnis ----------
const tuer = (name, enter) => ({ art: 'q-tuerschild', name, ms: 150, n: 1e9, cd: 600, enter, quiet: true });
const karte = (id, name, theme, rows, legend, welt) => ({ id: `ibiza-${id}`, name, place: welt.name, theme, timeMs: null, nofight: true, mirror: false, zoom: 1, objective: { type: 'reach', label: 'Erkunden' }, intro: '', hint: '',
  texts: { success: '', fail: 'Vorschau beendet.' }, legend, labels: [], welt,
  layouts: [{ id: 'innen', name, gate: (y => [rows[y].indexOf('P'), y])(rows.findIndex(r => r.includes('P'))), map: rows, variants: [{ id: 'sommer', name: 'Sommertag', desc: '', enemies: [] }] }] });
const PROBE = {
  park: karte('park', 'Probepark', 'ibiza', ['############', '#....####..#', '#....####..#', '#.....g....#', '#..........#', '#.PP.......#', '#.PP.......#', '############'],
    { g: tuer('Abgang', 'park-gaenge') }, { frei: true, massstab: 1.28, name: 'Probepark', plan: [['park.platz', 'Probeplatz', 'weg']] }),
  'park-gaenge': karte('park-gaenge', 'Probegang', 'ibizain', ['########', '#x....n#', '#..PP..#', '#..PP..#', '########'],
    { x: tuer('Aufgang', 'back'), n: tuer('Notausgang', 'park:9,4') }, { name: 'Probepark' }),
};
const ort = (name, map, rect, kind, mehr = {}) => ({ name, map, rect, kind, tags: [], spots: {}, ...mehr });
const PROBE_ORTE = { park: ort('Probepark', 'park', [0, 0, 11, 7], 'karte'), 'park-gaenge': ort('Probegang', 'park-gaenge', [0, 0, 7, 4], 'karte'),
  'park.platz': ort('Probeplatz', 'park', [1, 4, 10, 6], 'platz', { teil: 'park', spots: { treff: [[5.5, 5.5]] } }) };

test('Verzeichnisse: jede Karte des Parks ist eine gültige Karte, ihre Orte liegen auf ihr, js/park/karten/ und js/park/orte/ stimmen überein', () => {
  pruefeAlle(KARTEN, ORTE);
  for (const f of ['js/park/karten/index.js', 'js/park/orte/index.js']) assert.match(lies('.gitattributes'), new RegExp(`^${f} merge=union$`, 'm'), `.gitattributes: ${f} merge=union (beim Zusammenführen bleiben die Zeilen aller Branches stehen)`);
  for (const f of ['js/park/karten/index.js', 'js/park/orte/index.js']) assert.match(lies(f), /^export const \w+ = \{\n(?:  \/\/.*\n){3}/m, `${f}: Die drei Zeilen hinter der Klammer halten Import- und Eintragszeilen auseinander, sonst verdoppelt merge=union am fast leeren Verzeichnis „export const“`);
  // Die Prüfung selbst greift: Die Probekarten bestehen sie, kaputte Karten nicht
  for (const [id, m] of Object.entries(PROBE)) pruefeKarte(id, m, PROBE, PROBE_ORTE);
  for (const [id, O] of Object.entries(PROBE_ORTE)) pruefeOrt(id, O, PROBE, PROBE_ORTE);
  const P = PROBE.park, G = PROBE['park-gaenge'], kaputt = (id, m, wie) => assert.throws(() => pruefeKarte(id, m, { ...PROBE, [id]: m }, PROBE_ORTE), wie);
  kaputt('park', { ...P, id: 'park' }, /ibiza-park/);
  kaputt('park', { ...P, welt: undefined }, /welt fehlt/);
  kaputt('park', { ...P, welt: { frei: true } }, /welt\.name ist im Park Pflicht/);
  kaputt('park', { ...P, place: 'Playa Rüther' }, /welt\.name ist im Park Pflicht/);
  kaputt('park', { ...P, legend: { g: tuer('Abgang', 'gibt-es-nicht') } }, /gibt es nicht/);
  kaputt('park', { ...P, bake: { dir: 'art/ibiza/in-park', levels: 1 } }, /bake\.dir/);
  kaputt('park', { ...P, bake: { dir: 'art/park/karte-park', levels: 99 } }, /gebackenes Bild/);
  kaputt('park-gaenge', { ...G, legend: { ...G.legend, n: tuer('Notausgang', 'out:88,57') } }, /kein begehbares Feld einer Karte des Parks/);
  kaputt('park-gaenge', { ...G, legend: { ...G.legend, n: tuer('Notausgang', 'park:500,500') } }, /kein begehbares Feld/); // naheFrei sucht sechs Felder weit, wie in der Ibiza-Welt
  kaputt('park-gaenge', { ...G, welt: { name: 'Probepark', tuer: { at: [9, 4] } } }, /welt\.tuer/);
  assert.throws(() => pruefeKarte('park-gaenge', { ...G, legend: { x: G.legend.x } }, { 'park-gaenge': G }, PROBE_ORTE), /führt nirgends hin/);
  assert.throws(() => pruefeKarte('stadt', { ...P, id: 'ibiza-stadt' }, { stadt: P }, { stadt: PROBE_ORTE.park }), /park oder park-<ziel>/);
  assert.throws(() => pruefeKarte('park', P, PROBE, { ...PROBE_ORTE, park: { ...PROBE_ORTE.park, rect: [0, 0, 5, 5] } }), /deckt sie nicht ganz/);
  assert.throws(() => pruefeOrt('x', { ...PROBE_ORTE['park.platz'], spots: { sitz: [[6.5, 1.5]] } }, PROBE, PROBE_ORTE), /begehbaren Feld/);
  assert.throws(() => pruefeOrt('x', { ...PROBE_ORTE['park.platz'], map: 'out' }, PROBE, PROBE_ORTE), /Karte out gibt es nicht/);
});

// ---------- Werkzeuge ----------
const python = { skip: spawnSync('python', ['--version']).status !== 0 && 'kein Python' };
const lade = (wurzel, p) => import(pathToFileURL(join(wurzel, p)).href);
function werkzeug(name, args, pruefe) {
  return async () => {
    const tmp = mkdtempSync(join(tmpdir(), `${name}-`));
    try {
      const r = spawnSync('python', [...args, tmp], { encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' }, timeout: 240_000 });
      assert.equal(r.status, 0, `${args.join(' ')}: ${r.stderr || r.stdout}`);
      await pruefe(tmp, r.stdout);
    } finally { rmSync(tmp, { recursive: true, force: true }); }
  };
}
const leer = text => text.split('\n').filter(z => !/^import |^  (?:'|\.\.\.)/.test(z)).join('\n'); // ein Verzeichnis ohne seine Import- und Eintragszeilen

test('Werkzeug tools/ibiza/zusatz.py mit der Park-Ablage: schreibt Karte, Orte, Verzeichniszeilen und Bilder in die Verzeichnisse des Parks, nichts in die der Ibiza-Welt', python,
  werkzeug('park-zusatz', [join(root, 'tools/ibiza/zusatz.py'), 'park', 'selbsttest'], async tmp => {
    const { KARTEN: Kn } = await lade(tmp, 'js/park/karten/index.js'), { ZUSATZ_ORTE: On } = await lade(tmp, 'js/park/orte/index.js');
    assert.deepEqual(Object.keys(Kn).sort(), ['park-probe', 'park-raum'], 'zwei Karten: eine aus Daten, ein Raum des Raumbaukastens');
    pruefeAlle(Kn, On, tmp);
    assert.deepEqual([Kn['park-probe'].bake.dir, Kn['park-raum'].bake.dir, Kn['park-probe'].place, Kn['park-raum'].place], ['art/park/karte-park-probe', 'art/park/karte-park-raum', 'Probepark', 'Probepark']);
    assert.ok(On['park-raum.cardio']?.teil === 'park-raum' && On['park-raum.cardio'].spots.geraet?.length, 'Bereiche und Plätze des Raums wie in der Ibiza-Welt abgeleitet');
    for (const f of ['js/park/karten/index.js', 'js/park/orte/index.js']) assert.equal(leer(lies(f, tmp)), leer(lies(f)), `${f}: Das Werkzeug legt dasselbe leere Verzeichnis an, das im Repo steht`);
    for (const d of ['js/quest', 'js/ibiza', 'art/ibiza']) assert.ok(!existsSync(join(tmp, d)), `${d} bleibt unberührt`);
  }));

test('Werkzeug tools/park/umzug.py: zieht Karten vom alten Ort um, Probelauf und zweiter Aufruf ändern nichts, das Ergebnis gleicht dem direkt im Park Geschriebenen', python,
  werkzeug('park-umzug', [join(root, 'tools/park/umzug.py'), 'selbsttest'], async (tmp, aus) => {
    assert.match(aus, /Selbsttest in Ordnung/); // die Schritte selbst (Probelauf, eine Kennung, alle, zweiter Aufruf, Byte-Vergleich, Abbruch ohne welt.name) prüft der Selbsttest
    const A = join(tmp, 'alt'), { KARTEN: Kn } = await lade(A, 'js/park/karten/index.js'), { ZUSATZ_ORTE: On } = await lade(A, 'js/park/orte/index.js');
    assert.deepEqual(Object.keys(Kn).sort(), ['park', 'park-gaenge']);
    pruefeAlle(Kn, On, A); // die umgezogenen Karten bestehen, was oben für jede Karte des Parks gilt (Bildordner, Türen zueinander, Orte)
    assert.deepEqual(On['park.platz'].spots.treff, [[5.5, 5.5]]);
    const { KARTEN: Ki } = await lade(A, 'js/quest/karten/index.js'), { ZUSATZ_ORTE: Oi } = await lade(A, 'js/ibiza/orte/index.js');
    assert.deepEqual([Object.keys(Ki), Object.keys(Oi)], [['stadt-probe'], ['stadt-probe']], 'in den Verzeichnissen der Ibiza-Welt steht nur noch deren eigene Karte');
    assert.equal(Ki['stadt-probe'].bake.dir, 'art/ibiza/in-stadt-probe');
    assert.deepEqual(readdirSync(join(A, 'art/ibiza')), ['in-stadt-probe']);
    assert.deepEqual(readdirSync(join(A, 'art/park')).sort(), ['karte-park', 'karte-park-gaenge']);
    // Die Formprüfung greift: eine Karte, die wieder im Verzeichnis der Ibiza-Welt steht, und eine gen-Datei ohne Zeile fallen auf
    appendFileSync(join(A, 'js/quest/karten/index.js'), "// import k_park from './park.gen.js';\n");
    assert.throws(() => pruefeForm(Kn, A), /park steht auch in js\/quest\/karten\/index\.js/);
    assert.throws(() => pruefeForm({ park: Kn.park }, A), /nennen nicht dieselben Karten/);
  }));
