// Park-Welt: der Rahmen als Ganzes (docs/park/rahmen-entwurf.md Punkt 9 „Prüfung des Parks“): Füllung und Exportform, Trennung von der Ibiza-Welt, Tageslauf,
// Spielstand, Weltregeln, Grundpaket. Die Prüfung je Paket steht in den Stub-Tests (pruefePaket), die der Karten in karten.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { pruefePaket, pruefeNaehte, testWelt, datei, ORTE, KARTEN, MARKEN } from './hilfe.mjs';
import * as PARK from '../../js/park/index.js';
import * as K from '../../js/ibiza/kern.js';
import * as U from '../../js/ibiza/uhr.js';
import * as Wege from '../../js/ibiza/wege.js';
import { SCHICHTEN } from '../../js/ibiza/bild/index.js';
import { erklaert } from '../../js/ibiza/zustand.js';
import { planVon, lerne } from '../../js/ibiza/wege.js';
import { migrate, emptySaveV3 } from '../../js/progress.js';

const root = new URL('../../', import.meta.url), lies = p => readFileSync(new URL(p, root), 'utf8');
const ordner = p => readdirSync(new URL(p, root), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
const INHALT = ['einzug', 'eigentuemer', 'bahnen', 'sicherheit', 'besucher', 'belegschaft', 'gaenge', 'maschinen', 'hafenstadt', 'dschungel', 'polar', 'betriebshof', 'kueche', 'shops', 'hotels', 'leitstand', 'parkapp', 'jahreszeit', 'phase2', 'lounge', 'bekannte', 'nacht'];
const IDS = ['basis', 'sim', ...INHALT];
const IBIZA = ordner('js/ibiza/').filter(p => p !== 'bild' && p !== 'orte'); // Paketordner der Ibiza-Welt; bild und orte gehören zum Rahmen

test('Füllung: Exportform, Reihenfolge der Pakete, je Paket Code, CSS, Übergabe und Stub-Test, verlinkt und im Service Worker', () => {
  for (const n of ['WELT', 'PAKETE', 'ORTE', 'ZUSATZKARTEN', 'FREI', ...Object.keys(K)]) assert.ok(n in PARK, `Export ${n}`);
  assert.deepEqual(PARK.PAKETE.map(p => p.id), IDS); assert.deepEqual([...K.REG.pakete.keys()], IDS); assert.deepEqual(PARK.FREI, {});
  assert.equal(K.weltDef(), PARK.WELT); assert.equal(PARK.WELT.stand, 'park'); assert.equal(PARK.WELT.haupt, 'park');
  assert.equal(SCHICHTEN.length, PARK.PAKETE.flatMap(p => p.schichten || []).length, 'keine Bildschicht des Resorts');
  const html = lies('index.html'), sw = lies('sw.js');
  for (const p of INHALT) {
    for (const f of [`js/park/${p}/index.js`, `css/park/${p}.css`, `docs/park/${p}.md`, `test/park/${p}-stub.test.mjs`]) assert.ok(datei(f), `${f} fehlt`);
    const at = html.indexOf(`href="css/park/${p}.css"`); assert.ok(at > html.indexOf('css/ibiza/kern.css') && at < html.indexOf('css/small.css'), `index.html lädt css/park/${p}.css nach dem Rahmen und vor small.css`);
    assert.ok(sw.includes(`'js/park/${p}/index.js'`) && sw.includes(`'css/park/${p}.css'`), `sw.js nimmt Paket ${p} mit (python tools/make_sw.py)`);
  }
  assert.ok(datei('docs/park/welt.md'));
});

test('Trennung: Kein Paketname gleicht einem der Ibiza-Welt; js/jahr/park.js und js/park/ laden weder ihre Füllung noch ein Paket von ihr', () => {
  assert.ok(IBIZA.length >= 30); assert.deepEqual(INHALT.filter(p => IBIZA.includes(p)), []);
  const dateien = ['js/jahr/park.js', ...readdirSync(new URL('js/park/', root), { recursive: true }).map(f => `js/park/${f.replaceAll('\\', '/')}`).filter(f => f.endsWith('.js'))];
  assert.ok(dateien.length > INHALT.length);
  for (const f of dateien) for (const [, ziel] of lies(f).matchAll(/(?:\bfrom|\bimport)\s*\(?\s*['"`](\.[^'"`]+)['"`]/g)) {
    const p = new URL(ziel, new URL(f, root)).pathname.slice(root.pathname.length);
    assert.ok(p !== 'js/ibiza/index.js' && !IBIZA.some(i => p.startsWith(`js/ibiza/${i}/`)), `${f} lädt ${p}`);
  }
});

test('Beide Füllungen in einem Prozess: Die zweite wirft, in jeder Reihenfolge', async () => {
  await assert.rejects(import('../../js/ibiza/index.js'), /basis/);
  const [i, p] = ['js/ibiza/index.js', 'js/park/index.js'].map(f => pathToFileURL(fileURLToPath(new URL(f, root))).href);
  const aus = execFileSync(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify(i)}); await import(${JSON.stringify(p)}).then(() => console.log('geladen'), e => console.log('wirft', e.message))`], { encoding: 'utf8' });
  assert.match(aus, /^wirft .*basis/);
});

// Ein Tag in der Testwelt: Leiste, alle Blätter und Meldungen werden mitgelesen
const LESEN = ['heute', 'plan', 'tasche', 'buch', 'album', 'umschauen', 'mehr', 'zustaende'];
function tageslauf(o = {}) {
  const T = testWelt({ wetter: null, ...o }), texte = new Set(), war = new WeakSet(), lese = x => { if (typeof x === 'string') texte.add(x); else if (x && typeof x === 'object' && !war.has(x)) { war.add(x); for (const n in x) lese(x[n]); } }; // war: Die Figur hinter einem Eintrag von „Umschauen“ verweist im Kreis
  T.view(undefined, undefined, undefined, 3); T.welt.stelle({ zeit: '05:30' });
  for (let i = 0; i < 288; i++) { T.vor(5); lese(T.welt.hud()); if (i % 12 === 0) for (const f of LESEN) { T.welt[f](); lese(T.welt.blatt); T.welt.zu(); } }
  lese(T.e.gesagt); return { T, texte: [...texte] };
}

test('Tageslauf: save.park.pakete enthält nur Park-Pakete, der Stand übersteht Speichern, migrate und Laden', () => {
  const { T } = tageslauf(), save = JSON.parse(JSON.stringify(T.e.save)), fremd = Object.keys(save.pakete).filter(p => !IDS.includes(p));
  assert.deepEqual(fremd, []);
  const alles = migrate({ ...emptySaveV3(), park: save, ibiza: { werte: { pegel: 44 } } }); assert.deepEqual(alles.park, save); assert.deepEqual(alles.ibiza, { werte: { pegel: 44 } }, 'der andere Stand bleibt, wie er war');
  const wieder = K.cleanStand(JSON.parse(JSON.stringify(alles.park)));
  assert.deepEqual([wieder.flags.zimmer, wieder.tasche.generalschluessel, wieder.band], ['park-hafenhotel-og5.zimmer-528', 1, 'gold']);
  assert.deepEqual(Object.keys(wieder.pakete).filter(p => !IDS.includes(p)), []);
  assert.ok(!('park' in migrate(emptySaveV3())), 'alte Stände bekommen nichts dazu');
  for (const mist of ['x', 7, [1], null, { werte: 'kaputt', pakete: 3 }]) assert.doesNotThrow(() => K.cleanStand(migrate({ ...emptySaveV3(), park: mist }).park));
});

test('Tageslauf: Nichts spricht vom Hotelurlaub, bei Sonne wie bei Regen', () => {
  const FREMD = /ibiza|playa|urlaub(?!sreif)|bändchen|\bpool|lobby|la sal|strand|all-inclusive|rezeption|buffet|hochwasser|animat|resort/i;
  for (const wetter of ['schoen', 'regen']) { const { texte } = tageslauf({ wetter }); assert.ok(texte.length > 300, `${texte.length} Texte gelesen`); assert.deepEqual(texte.filter(t => FREMD.test(t) || MARKEN.test(t)), [], wetter); }
});

test('Marken: pruefePaket weist Freizeitparks, Filmreihen, Bahnhersteller, Getränke und Funkgeräte ab, Wörter des Parks nicht', () => {
  const P = K.REG.pakete.get('kueche'), mit = text => { P.probetext = text; try { pruefePaket('kueche', { ohneDateien: true }); } finally { delete P.probetext; } };
  for (const m of ['Phantasialand', 'Europa-Park', 'Disneyland', 'Heide Park', 'Star Wars', 'Jurassic Park', 'Indiana Jones', 'Intamin', 'Vekoma', 'Mack Rides', 'B&M', 'Coca-Cola', 'Warsteiner', 'Gaffel Kölsch', 'Beck’s', 'Motorola', 'Kenwood']) assert.throws(() => mit(`Das hier ist ${m}.`), /Markennamen/, m);
  for (const w of ['Hansaplatz', 'Freizeitpark', 'Parkplan', 'Gaffelsegel', 'Beckenrand', 'Ein Kölsch vom Fass', 'Funkgerät', 'M&Ms', 'Imaginelane', 'Rütherland']) assert.doesNotThrow(() => mit(w), w);
});

test('Plan: Die Hauptkarte zeigt auch ohne welt.hin ihren eigenen Plan; planEbenen(karte, k) bekommt park, oben, in den Gängen und in Räumen', () => {
  const P = K.REG.pakete.get('gaenge'), gefragt = [], { hin, zurueck, ...ohne } = KARTEN.park.welt;
  P.planEbenen = karte => { gefragt.push(karte); return karte === 'park' ? [{ id: 'gaenge-probe', name: 'Probe', farbe: '#3FC1B0', linien: [[[1, 1], [5, 1]]], punkte: [] }] : []; };
  try {
    for (const welt of [ohne, { ...ohne, hin: 'Mit der Charter-Haunebu.', zurueck: 'Mit der Charter-Haunebu.' }]) for (const karte of ['park', 'park-gaenge', 'park-hafenhotel-og5']) {
      const T = testWelt({ karten: { park: { ...KARTEN.park, welt } } }), [x, y] = KARTEN[karte].layouts[0].gate; T.view(karte, x, y); T.vor(1); T.welt.plan(); const b = T.welt.blatt;
      assert.deepEqual([b.art, b.ebenen?.map(e => e.id).filter(id => id.startsWith('gaenge')) /* Namen, Maße und Wege hat der Plan immer (Paket leitstand) */, b.titel, b.b], ['plan', ['gaenge-probe'], KARTEN.park.welt.name || KARTEN.park.name, KARTEN.park.layouts[0].map[0].length], karte); assert.equal(b.orte.length + b.rest, KARTEN.park.welt.plan.length, `${karte}: die Planorte der Hauptkarte`);
    }
  } finally { delete P.planEbenen; }
  assert.deepEqual([...new Set(gefragt)], ['park']);
});

test('Umtaufe: Ortsschild, Plan und Wegweiser nennen den neuen Namen, sobald der Merker steht; andere Orte bleiben', () => {
  const T = testWelt(), [x, y] = KARTEN.park.layouts[0].gate, namen = () => { T.vor(1); T.welt.plan(); const b = T.welt.blatt.titel; T.welt.zu(); return [T.welt.hud().ort, b, Wege.nameVon('park', T.e.save)]; };
  T.view('park', x, y); const [ort, plan, weg] = namen(); assert.deepEqual([plan, weg], ['Imaginelane', 'Imaginelane']); assert.ok(ort);
  T.view('park', 280, 420); assert.equal(namen()[0], 'Imaginelane', 'zwischen den Orten steht der Name des Parks');
  T.e.save.flags['eigentuemer-umbenannt'] = true; assert.deepEqual(namen(), ['Rütherland', 'Rütherland', 'Rütherland']);
  T.view('park', x, y); assert.equal(namen()[0], ort === 'Imaginelane' ? 'Rütherland' : ort); assert.equal(Wege.nameVon('park.tor', T.e.save), ORTE['park.tor'].name);
});

test('Plan auf deckungsgleicher Karte: In den Servicegängen zeigt er, wo die Gruppe wirklich steht, und misst von dort', () => {
  assert.equal(PARK.WELT.deckungsgleich['park-gaenge'], 'park'); const b = ([x, y], karte = 'park-gaenge') => { const T = testWelt(); T.view(karte, x, y, 3); lerne(T.welt.stand, planVon('park').map(p => p.ort)); T.welt.plan(); return T.welt.blatt; };
  const a = b([208, 325]), c = b([392, 233]); for (const [p, x, y] of [[a, 208, 325], [c, 392, 233]]) { assert.ok(p.leute.length && p.leute.every(q => Math.hypot(q.x - x, q.y - y) < 4), JSON.stringify(p.leute)); }
  const m = (p, ort) => p.orte.find(o => o.ort === ort)?.m, ort = a.orte.find(o => c.orte.some(q => q.ort === o.ort && Math.abs(q.m - o.m) > 100)); assert.ok(ort, 'die Entfernungen hängen vom Standort ab'); const o = b([208, 325], 'park'); assert.ok(Math.abs(m(o, ort.ort) - m(a, ort.ort)) <= 20, 'unten so weit wie oben');
});

test('Fahrzeug in einer Nische: Mit reich ist es von weiter weg zu erreichen, ohne bleibt es bei 2,3 Feldern', () => {
  const T = testWelt(), v = T.view('park-gaenge', 300, 154, 1), u = v.st.units[0], auf = reich => { T.welt.zu(); const F = { id: 'probe-kart', name: 'Probe', karte: 'park-gaenge', at: [Math.floor(u.x) + 3, Math.floor(u.y)], auf: 'land', tempo: 1, zeichne: { form: 'keins' }, reich, tun: { rede: { id: 'probe', name: 'Probe', rede: [{ sagt: 'Da.' }] } } }; K.REG.fahrzeuge.set(F.id, F); K.REG.stand++; try { v.geh = () => {}; T.e.t += 1100; T.welt.takt(1100); for (let i = 0; i < 9; i++) { T.e.t += 16; T.welt.takt(16); } /* die Punkte werden in Häppchen je Bild geprüft, das Fahrzeug steht am Ende der Liste */ T.welt.tipp(F.at[0] + 0.5, F.at[1] + 0.5); T.welt.takt(50); return T.welt.blatt?.name; } finally { K.REG.fahrzeuge.delete(F.id); K.REG.stand++; } };
  assert.equal(auf(), undefined); assert.equal(auf(4), 'Probe');
});

test('Haken vorTuer: Ein Paket hält eine offene Tür auf und lässt sie später gehen; zu bleibt zu, ungefragt', () => {
  const P = K.REG.pakete.get('kueche'), gefragt = [], T = testWelt(); T.view(); let durch = 0; const nochmal = () => { durch++; };
  P.vorTuer = (k, x) => { gefragt.push([!!k.s, x.ziel, typeof x.nochmal]); return gefragt.length > 1; };
  try {
    assert.equal(T.welt.darfDurch('park-kantine', { nochmal }), false, 'aufgehalten'); assert.equal(durch, 0); assert.notEqual(T.welt.darfDurch('park-kantine', { nochmal }), false, 'beim zweiten Mal frei');
    assert.deepEqual(gefragt, [[true, 'park-kantine', 'function'], [true, 'park-kantine', 'function']]);
    delete T.welt.stand.tasche.generalschluessel; if (K.REG.orte.get('park-gaenge')?.zugang) { assert.equal(T.welt.darfDurch('park-gaenge', { nochmal }), false); assert.equal(gefragt.length, 2, 'verschlossene Türen fragen keinen'); }
  } finally { delete P.vorTuer; }
});

test('Weltregeln: Phasen wie in uhr.js, keine Mahlzeiten, Wetter ohne Hochwasser an jedem Tag des Februars', () => {
  assert.deepEqual(Object.keys(PARK.WELT.phasen).sort(), U.PHASEN.map(p => p.id).sort()); assert.deepEqual(PARK.WELT.mahlzeiten, []);
  U.setWetter(null); let regen = 0; // nach Plan, nicht das Wetter, das ein Test davor festgehalten hat
  for (let t = Date.UTC(2027, 1, 1); t < Date.UTC(2027, 2, 1); t += 120_000) { const w = PARK.WELT.wetter(t); assert.equal(w.level, 0); assert.ok(w.rain >= 0 && w.rain <= 1); regen += w.rain > 0.3; const u = U.lage(t, t).wetter; assert.ok(!u.flut && !u.nachflut); }
  assert.ok(regen > 0, 'im Februar regnet es auch');
});

test('Grundpaket: Pflichtprüfungen, Verweise zwischen den Paketen; die Eigentümersuite ist ein Zimmer, zu dem der Merker führt', () => {
  pruefePaket('basis', { ohneDateien: true }); pruefeNaehte();
  assert.deepEqual([...K.REG.groessen.keys()].slice(0, 6), ['satt', 'pegel', 'laune', 'nass', 'kater', 'erholung']);
  for (const id of ['hungrig', 'pappsatt', 'angeheitert', 'betrunken', 'voll', 'erholt', 'urlaubsreif', 'gutdrauf', 'mies', 'nass', 'verkatert']) assert.ok(K.REG.zustaende.has(id), id);
  for (const [id, Z] of K.REG.zustaende) assert.equal(erklaert(id), Z.erklaert || erklaert(id), `${id}: der eigene Satz geht dem aus js/ibiza/zustand.js vor`);
  assert.notEqual(K.REG.zustaende.get('hungrig').erklaert, undefined); assert.ok(erklaert('betrunken'), 'ohne eigenen gilt der gemeinsame');
  for (const id of ['sonne', 'fahndung']) assert.ok(!K.REG.groessen.has(id), `${id} gibt es im Park nicht`);
  const T = testWelt(); T.view(); const s = T.welt.stand;
  assert.deepEqual([s.flags.zimmer, s.tasche, s.band, s.einmal['start:basis'] != null], ['park-hafenhotel-og5.zimmer-528', { generalschluessel: 1 }, 'gold', true]);
  assert.equal(ORTE[s.flags.zimmer]?.kind, 'zimmer', 'der Ort im Merker zimmer');
});
