// Ibiza-Welt: Zusatzkarten (Karten außerhalb von js/quest/ibiza.js: Stadt, Dach, Tunnel, Meer, einzelne Räume). docs/ibiza-welt.md „Zusatzkarten: so geht es“.
// Oben: jede eingetragene Zusatzkarte und ihre Orte werden geprüft (das läuft für alle Pakete mit). Unten: der Rahmen an vier Probekarten, die nur hier
// angemeldet sind (test/ibiza-welt/probe/karten.js), Punkt für Punkt des Auftrags.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import * as Wege from '../../js/ibiza/wege.js';
import { lichtquellen, lichtFuer } from '../../js/ibiza/licht.js';
import { stelle, setWetter } from '../../js/ibiza/uhr.js';
import { buildingDoors } from '../../js/quest/ibiza-doors.js';
import { KARTEN as ZUSATZ } from '../../js/quest/karten/index.js';
import { ZUSATZ_ORTE } from '../../js/ibiza/orte/index.js';
import { testWelt, KARTEN, HOTEL, datei } from './hilfe.mjs';
import { PROBE_KARTEN, PROBE_ORTE, BUDE_TUER, meldeProbe } from './probe/karten.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const ALLE = { ...KARTEN, ...meldeProbe() };
const frisch = (x = {}) => { stelle({ versatz: 0 }); return testWelt({ karten: PROBE_KARTEN, ...x }); };
const gesagt = T => T.e.gesagt.join(' | ');

// ---------- Prüfung einer Zusatzkarte und ihrer Orte (gilt für alles, was in den Verzeichnissen steht) ----------
function pruefeKarte(id, m, karten, orte) {
  assert.match(id, /^[a-z0-9][a-z0-9-]{1,31}$/, `${id}: Kennung`);
  assert.ok(!HOTEL[id], `${id}: so heißt schon eine Karte des Resorts`);
  assert.equal(m.id, `ibiza-${id}`, `${id}: id der Mission muss ibiza-${id} sein (daran erkennt die Welt ihre Karten)`);
  assert.ok(m.name && ['ibiza', 'ibizain'].includes(m.theme) && m.nofight === true && m.timeMs === null && m.objective?.type === 'reach', `${id}: name, theme (ibiza | ibizain), nofight, timeMs, objective wie in INTERIORS`);
  const rows = m.layouts?.[0]?.map, w = rows?.[0]?.length;
  assert.ok(Array.isArray(rows) && rows.length > 2 && w > 2 && rows.every(r => typeof r === 'string' && r.length === w), `${id}: layouts[0].map ist kein Rechteck`);
  assert.ok(w <= 1000 && rows.length <= 1000, `${id}: höchstens 1000 × 1000 Felder (bake.top zählt y * 100 + x in Stücken)`);
  const G = F.gitter(m), [gx, gy] = m.layouts[0].gate;
  assert.ok(G.frei(gx, gy), `${id}: gate ${gx},${gy} ist nicht begehbar`);
  assert.ok(rows.some(r => r.includes('P')), `${id}: kein Startfeld P`);
  const W = m.welt;
  assert.ok(W && typeof W === 'object', `${id}: welt fehlt (Eigenschaften der Zusatzkarte, mindestens {})`);
  for (const k of Object.keys(W)) assert.ok(['frei', 'massstab', 'name', 'hin', 'zurueck', 'tuer', 'plan'].includes(k), `${id}: welt.${k} kennt der Rahmen nicht`);
  if (W.massstab != null) assert.ok(W.massstab > 0 && W.massstab < 50, `${id}: welt.massstab`);
  for (const k of ['name', 'hin', 'zurueck']) if (W[k] != null) assert.ok(typeof W[k] === 'string' && W[k].length > 2, `${id}: welt.${k}`);
  if (W.tuer) { const Z = karten[W.tuer.karte || 'out']; assert.ok(Z && F.gitter(Z).frei(...F.naheFrei(F.gitter(Z), W.tuer.at[0], W.tuer.at[1])), `${id}: welt.tuer zeigt auf kein begehbares Feld`); }
  for (const [ort, name] of W.plan || []) assert.ok(orte[ort] && name, `${id}: welt.plan nennt ${ort}, den Ort gibt es nicht`);
  for (const [ch, D] of Object.entries(m.legend || {})) {
    assert.equal(ch.length, 1, `${id}: Legende ${ch}`);
    if (!D.enter) continue;
    assert.ok(rows.some(r => r.includes(ch)), `${id}: Tür ${ch} steht nicht auf der Karte`);
    if (D.enter === 'back') assert.ok(F.heimTuer(karten, id), `${id}: Ausgang 'back' führt nirgends hin (keine Tür einer anderen Karte führt herein, und welt.tuer fehlt)`);
    else if (/^out:\d+,\d+$/.test(D.enter)) { const [x, y] = D.enter.slice(4).split(',').map(Number); assert.ok(F.gitter(karten.out).frei(...F.naheFrei(F.gitter(karten.out), x, y)), `${id}: ${D.enter} ist draußen nicht begehbar`); }
    else assert.ok(karten[D.enter] && D.enter !== id, `${id}: Tür ${ch} führt nach ${D.enter}, die Karte gibt es nicht`);
  }
  if (m.bake) { assert.match(m.bake.dir, /^art\/ibiza\/in-[a-z0-9-]+$/, `${id}: bake.dir`); assert.ok(datei(`${m.bake.dir}/base-${m.bake.levels - 1}-0-0.webp`), `${id}: gebackenes Bild ${m.bake.dir}/base-${m.bake.levels - 1}-0-0.webp fehlt`); }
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
      const [px, py] = art === 'bildschirm' ? [p[5], p[6]] : p, f = F.naheFrei(G, px, py, 1); // Möbel sind nicht begehbar, der Platz davor schon (höchstens ein Feld daneben, wie im Resort)
      assert.ok(G.frei(f[0], f[1]), `${id}: ${art} bei ${p} liegt nicht an einem begehbaren Feld`);
    }
  }
}

test('Verzeichnisse: jede Zusatzkarte ist eine gültige Karte der Welt, ihre Orte stehen in ORTE und liegen auf ihr', () => {
  for (const [id, m] of Object.entries(ZUSATZ)) pruefeKarte(id, m, KARTEN, K.ORTE);
  for (const [id, O] of Object.entries(ZUSATZ_ORTE)) {
    assert.ok(ZUSATZ[O.map], `${id}: Zusatzorte liegen auf Zusatzkarten, nicht auf ${O.map}`);
    assert.equal(K.ORTE[id], O, `${id}: steht nicht in ORTE (oder ein Ort des Resorts heißt genauso)`);
    pruefeOrt(id, O, KARTEN, K.ORTE);
  }
  assert.ok(K.ORTE['lobby-palace'] && K.ORTE['pool-palace'], 'die Orte des Resorts sind weiter da');
  assert.equal(K.ZUSATZKARTEN, ZUSATZ, 'js/ibiza/index.js reicht die Zusatzkarten weiter (js/app.js legt sie zu den Innenkarten)');
  // Die Prüfung selbst greift: die Probekarten bestehen sie, kaputte Karten nicht
  for (const [id, m] of Object.entries(PROBE_KARTEN)) pruefeKarte(id, m, ALLE, K.ORTE);
  for (const [id, O] of Object.entries(PROBE_ORTE)) pruefeOrt(id, O, ALLE, K.ORTE);
  const P = PROBE_KARTEN['probe-haus'];
  assert.throws(() => pruefeKarte('probe-haus', { ...P, id: 'probe-haus' }, ALLE, K.ORTE), /ibiza-probe-haus/);
  assert.throws(() => pruefeKarte('probe-haus', { ...P, welt: undefined }, ALLE, K.ORTE), /welt fehlt/);
  assert.throws(() => pruefeKarte('probe-haus', { ...P, legend: { ...P.legend, k: { ...P.legend.k, enter: 'gibt-es-nicht' } } }, ALLE, K.ORTE), /gibt es nicht/);
  assert.throws(() => pruefeKarte('probe-bude', { ...PROBE_KARTEN['probe-bude'], welt: {} }, { ...ALLE, 'probe-bude': { ...PROBE_KARTEN['probe-bude'], welt: {} } }, K.ORTE), /führt nirgends hin/);
  assert.throws(() => pruefeOrt('x', { ...PROBE_ORTE['probe-insel.platz'], spots: { sitz: [[4.5, 3.5]] } }, ALLE, K.ORTE), /begehbaren Feld/);
  // Der Service Worker nimmt Karten und Orte mit (die gebackenen Bilder unter art/ibiza/ bleiben draußen)
  const sw = readFileSync(join(root, 'tools/make_sw.py'), 'utf8');
  assert.ok(sw.includes("'js/quest/karten/*.js'") && /'js\/ibiza\/\*\*\/\*\.js'|'js\/ibiza\/orte\/\*\.js'/.test(sw) && !/'art\/ibiza\/\*\*/.test(sw), 'tools/make_sw.py: Muster für js/quest/karten/*.js und js/ibiza/orte/*.js');
});

test('Testwelt, Spielstand, Debug: eine Zusatzkarte betreten, dort gemerkt werden und wieder dort landen', () => {
  const T = frisch(), v0 = T.view('out', 88, 57);
  assert.ok(v0.ebene, 'draußen');
  // Debug und Wirkung versetze: auf eine andere Karte lädt die App (env.versetze), die Welt merkt sich die Landung
  assert.ok(T.welt.versetze({ karte: 'probe-insel', at: [12, 8] }));
  assert.deepEqual(T.e.versetzt.at(-1), { karte: 'probe-insel', x: 12, y: 8 });
  assert.deepEqual(T.welt.stand.ort, { karte: 'probe-insel', x: 12, y: 8 }, 'schon gespeichert: Wer jetzt neu lädt, landet dort');
  const v = T.view('probe-insel', 3, 3); // die Ansicht setzt irgendwo ab, die Welt stellt die Gruppe an die Landung
  assert.ok(v.ebene, 'die Welt kennt die Karte');
  assert.deepEqual([v.u.x, v.u.y], [12.5, 8.5]);
  assert.equal(T.welt.karte, 'probe-insel');
  assert.equal(T.welt.hud().ort, 'Probeplatz', 'der kleinste Ort, in dem man steht');
  assert.ok(T.welt.kontext().orte.has('probe-insel') && T.welt.kontext().orte.has('probe-insel.platz'));
  v.geh(25.5, 2.5); T.welt.takt(600);
  assert.equal(T.welt.hud().ort, 'Probeinsel');
  T.welt.sichern();
  assert.deepEqual(T.welt.stand.ort, { karte: 'probe-insel', x: 25, y: 2 });
  // derselbe Stand in einer neuen Welt (Neustart): Der Ort übersteht das Aufräumen und führt wieder auf die Karte
  const T2 = frisch(); T2.e.save = JSON.parse(JSON.stringify(T.e.save));
  assert.deepEqual(T2.welt.stand.ort, { karte: 'probe-insel', x: 25, y: 2 });
  assert.equal(T2.welt.anreise(), null, 'kein erster Besuch mehr: Es geht an der gemerkten Stelle weiter');
  assert.ok(T2.view('probe-insel', 25.5, 2.5).ebene);
  // Stelle über einen Ort der Zusatzkarte
  assert.ok(T2.welt.versetze({ ort: 'probe-haus' }));
  assert.equal(T2.e.versetzt.at(-1).karte, 'probe-haus');
  assert.equal(T.view('keine-karte', 1, 1).ebene, null, 'unbekannte Karten sind keine Karten der Welt');
});

test('Karten ohne Tür nach draußen: kein Weg im Türnetz, das Blatt sagt welt.hin der Zielkarte und welt.zurueck der eigenen', () => {
  const N = F.baueNetz(ALLE), nach = a => { const vor = new Set([a]), q = [a]; while (q.length) for (const e of N.kanten[q.shift()] || []) if (!vor.has(e.zu)) { vor.add(e.zu); q.push(e.zu); } return vor; };
  assert.deepEqual([...nach('probe-insel')].sort(), ['probe-haus', 'probe-insel', 'probe-keller'], 'die Insel hängt nur an ihren eigenen Räumen');
  assert.ok(!nach('out').has('probe-insel') && !nach('out').has('probe-keller') && nach('out').has('probe-bude') && nach('probe-bude').has('lobby-palace'), 'das Resort kennt die Bude, nicht die Insel');
  const T = frisch(), v = T.view('out', 88, 57);
  assert.deepEqual(F.reiseweg(T.welt.figuren, { karte: 'out', x: 88, y: 57 }, { karte: 'probe-insel', x: 12, y: 8 }), []);
  for (const ziel of ['probe-insel.platz', 'probe-insel', 'probe-keller']) { // Ort der Insel, die ganze Karte, ein Raum hinter ihr
    T.e.gesagt.length = 0;
    assert.equal(T.welt.reiseNach(ziel), false, ziel);
    assert.match(gesagt(T), /Zur Probeinsel fährt nur das Probeboot vom Strand\./, ziel);
    assert.equal(T.welt.reise, null);
  }
  T.welt.versetze({ karte: 'probe-keller', at: [3, 2] }); const k = T.view('probe-keller', 3, 2);
  T.e.gesagt.length = 0;
  assert.equal(T.welt.reiseNach('pool-palace'), false);
  assert.match(gesagt(T), /Zurück ins Hotel fährt nur das Probeboot\./, 'aus dem Keller der Insel: Die Karte vor der Tür weiß, wie es zurückgeht');
  T.e.gesagt.length = 0;
  assert.equal(T.welt.reiseNach('probe-bude'), false);
  assert.match(gesagt(T), /Zurück ins Hotel/);
  assert.ok(k.ebene);
  // innerhalb der Insel geht man zu Fuß, auch durch ihre Türen
  assert.equal(T.welt.reiseNach('probe-insel.platz'), true);
  assert.deepEqual(T.welt.reise.legs.map(l => l.karte), ['probe-keller', 'probe-haus', 'probe-insel']);
});

test('Figuren mit Planeintrag auf einer Karte ohne Tür nach draußen stehen dort, ohne den Weg zu laufen', () => {
  K.installiere({ id: 'probeinsel', figuren: [{ id: 'probeinsel-faehrmann', name: 'Fährmann', look: { hemd: '#3F8EF5' },
    tag: [{ von: '05:30', ort: 'vorfahrt-palace', platz: 'treff' }, { von: '10:00', ort: 'probe-insel.platz', platz: 'treff' }, { von: '14:00', ort: 'probe-keller' }, { von: '16:00', ort: 'vorfahrt-palace', platz: 'treff' }] }] });
  const T = frisch(); T.view('out', 88, 57);
  const W = T.welt.figuren, f = F.figur(W, 'probeinsel-faehrmann'), um = z => { T.welt.stelle({ zeit: z, tag: 'di' }); T.welt.takt(16); return F.stand(W, f, T.welt.lage); };
  assert.equal(um('09:00').karte, 'out');
  const p = um('10:30');
  assert.equal(p.karte, 'probe-insel'); assert.deepEqual([p.x, p.y], [12.5, 9.5]);
  assert.ok(!p.geht, 'er steht, er läuft nicht');
  assert.equal(um('14:30').karte, 'probe-keller', 'auf der Insel selbst gibt es Wege, ankommen tut er trotzdem');
  assert.equal(um('16:30').karte, 'out');
  // sichtbar ist er nur auf seiner Karte
  T.welt.stelle({ zeit: '10:30', tag: 'di' }); T.welt.takt(16);
  assert.ok(F.sichtbar(W, T.welt.lage, 'probe-insel', { x0: 0, y0: 0, x1: 28, y1: 12 }, { n: 9 }).some(o => o.fig === f));
  assert.ok(!F.sichtbar(W, T.welt.lage, 'out', { x0: 60, y0: 40, x1: 110, y1: 80 }, { n: 9 }).some(o => o.fig === f));
});

test('Türen zwischen Zusatzkarten: enter führt hinein, der Ausgang zurück an die Tür; Tipp aufs Gebäude findet die Tür', () => {
  assert.deepEqual(F.heimTuer(ALLE, 'probe-haus'), { karte: 'probe-insel', x: 5, y: 5 }, 'back: die Tür der Insel, die ins Haus führt');
  assert.deepEqual(F.heimTuer(ALLE, 'probe-bude'), { karte: 'out', x: BUDE_TUER[0], y: BUDE_TUER[1] }, 'back: welt.tuer');
  assert.equal(F.heimTuer(ALLE, 'probe-insel'), null, 'die Insel hat keinen Ausgang');
  assert.deepEqual(F.heimTuer(ALLE, 'shop'), { karte: 'out', x: HOTEL.out.doors.shop[0], y: HOTEL.out.doors.shop[1] }, 'im Resort wie bisher: die Außentür');
  const N = F.baueNetz(ALLE), kante = (a, b) => N.kanten[a]?.find(e => e.zu === b);
  assert.deepEqual(kante('probe-insel', 'probe-haus'), { zu: 'probe-haus', x: 5, y: 5, zx: 4, zy: 6 }, 'hinein: von der Tür der Insel an den Ausgang des Hauses');
  assert.deepEqual(kante('probe-haus', 'probe-insel'), { zu: 'probe-insel', x: 4, y: 6, zx: 5, zy: 5 }, 'hinaus: zurück an dieselbe Tür');
  assert.deepEqual(kante('probe-haus', 'probe-keller'), { zu: 'probe-keller', x: 9, y: 2, zx: 0, zy: 1 });
  assert.deepEqual(kante('probe-keller', 'probe-haus'), { zu: 'probe-haus', x: 0, y: 1, zx: 9, zy: 2 });
  assert.ok(kante('out', 'probe-bude') && kante('probe-bude', 'out'));
  // Die Gruppe läuft den Weg über drei Karten: An jeder Tür lädt die App die nächste Karte, und zwar hinter der Tür
  const T = frisch(); T.view('out', 88, 57); T.welt.versetze({ karte: 'probe-insel', at: [20, 8] }); let v = T.view('probe-insel', 20, 8);
  assert.equal(T.welt.reiseNach('probe-keller'), true);
  const karten = ['probe-insel'];
  for (let i = 0; i < 4000 && T.welt.reise; i++) { T.e.t += 100; T.welt.takt(100); const z = T.e.versetzt.at(-1); if (z.karte !== karten.at(-1)) { karten.push(z.karte); v = T.view(z.karte, z.x + 0.5, z.y + 0.5); } }
  assert.deepEqual(karten, ['probe-insel', 'probe-haus', 'probe-keller']);
  assert.equal(T.welt.reise, null, 'angekommen');
  assert.equal(T.welt.karte, 'probe-keller'); assert.ok(v.ebene);
  // vom Resort in die Bude und zurück (hängt über welt.tuer am Türnetz)
  T.welt.versetze({ karte: 'out', at: [80, 57] }); T.view('out', 80, 57);
  assert.equal(T.welt.reiseNach('probe-bude'), true);
  assert.deepEqual(T.welt.reise.legs.map(l => l.karte), ['out', 'probe-bude']);
  // Außenkarte (theme 'ibiza'): Türen sind unsichtbar, der Tipp aufs Haus findet die nächste Tür
  const m = PROBE_KARTEN['probe-insel'], rows = m.layouts[0].map, w = rows[0].length, tiles = rows.flatMap(r => [...r].map(c => (m.legend[c] ? '°' : c)));
  const finde = buildingDoors(tiles, w, rows.length, [{ id: 7, x: 5, y: 5, ch: 'h' }]);
  assert.equal(finde(4, 3)?.id, 7, 'Tipp mitten aufs Probehaus');
  assert.equal(finde(20, 9), undefined, 'Tipp auf den Platz: einfach hinlaufen');
});

test('Eigenschaften je Karte: frei verhält sich wie draußen, massstab und name ersetzen die festen Werte, Pakete benennen Orte', () => {
  const T = frisch(); T.view('out', 88, 57);
  assert.ok(K.aussen('out') && K.aussen('probe-insel') && !K.aussen('probe-haus') && !K.aussen('lobby-palace') && !K.aussen('dach-lobby'));
  assert.deepEqual(['out', 'lobby-palace', 'probe-insel', 'probe-haus', 'probe-keller'].map(K.massstab), [2.5, 1.2, 2, 1, 1.2]);
  assert.deepEqual(['out', 'lobby-palace', 'probe-insel', 'probe-haus'].map(K.kartenName), ['Playa Rüther', '', 'Probeinsel', 'Probehaus']); // Korrektur 26.12.2026: ohne welt.name heißt eine Zusatzkarte wie ihre Karte (vorher leer: Souvenir Imperio hatte keinen Ortsnamen)
  T.welt.stelle({ zeit: '13:00', tag: 'di' });
  T.welt.versetze({ karte: 'probe-insel', at: [12, 8] }); const v = T.view('probe-insel', 12, 8);
  assert.ok(K.gilt({ draussen: true }, T.welt.kontext()), 'Bedingung draussen');
  assert.equal(v.ebene.frei(), true, 'die Ansicht zeigt Himmel und Regen');
  const sonne0 = T.welt.stand.werte.sonne; T.vor(30);
  assert.ok(T.welt.stand.werte.sonne > sonne0, `mittags brennt die Sonne auch hier (${sonne0} → ${T.welt.stand.werte.sonne})`);
  setWetter('regen'); T.welt.takt(16); const nass0 = T.welt.stand.werte.nass; T.vor(10);
  assert.ok(T.welt.stand.werte.nass > nass0, 'im Regen wird man nass');
  setWetter('schoen');
  // Tag und Nacht: draußen wird es dunkel, Laternen und Wandlampen kommen aus den Orten und Mauern der Karte
  T.welt.stelle({ zeit: '23:30' }); T.welt.takt(16);
  const nacht = v.ebene.lichtJetzt();
  assert.ok(nacht.dunkel > 0.5 && !nacht.drin, 'Nacht auf der Insel');
  const rows = PROBE_KARTEN['probe-insel'].layouts[0].map, Q = lichtquellen('probe-insel', rows[0].length, rows.length, (x, y) => rows[y][x]);
  assert.ok(Q.lampen.some(l => Math.abs(l[0] - 14.8) < 0.01 && Math.abs(l[1] - 6.2) < 0.01), 'die Laterne des Platzes (Stelle gecko)');
  assert.equal(Q.becken.size, 8, 'der Teich leuchtet wie ein Becken');
  assert.deepEqual(lichtquellen('probe-haus', 10, 7, () => '.').lampen, []);
  T.welt.versetze({ karte: 'probe-haus', at: [3, 4] }); const h = T.view('probe-haus', 3, 4);
  assert.ok(h.ebene.lichtJetzt().drin && h.ebene.lichtJetzt().dunkel === 0 && !h.ebene.frei() && !K.gilt({ draussen: true }, T.welt.kontext()), 'im Haus ist drinnen');
  assert.deepEqual(lichtFuer(1410, { draussen: true }).dunkel, nacht.dunkel);
  // Ein Paket benennt eine Parzelle: Der Name gilt im Verzeichnis, in der Anzeige und auf dem Plan
  assert.equal(K.ORTE['probe-insel.laden-01'].name, 'Laden 1');
  K.installiere({ id: 'probeladen', orte: { 'probe-insel.laden-01': { name: 'Keramik am Probeplatz', tags: ['souvenir'] } } });
  assert.equal(K.ORTE['probe-insel.laden-01'].name, 'Keramik am Probeplatz');
  assert.equal(Wege.nameVon('probe-insel.laden-01', T.welt.stand), 'Keramik am Probeplatz');
  T.welt.versetze({ karte: 'probe-insel', at: [22, 8] }); T.view('probe-insel', 22, 8);
  assert.equal(T.welt.hud().ort, 'Keramik am Probeplatz');
  assert.throws(() => K.installiere({ id: 'probeladen2', orte: { 'probe-insel.laden-01': { name: 'Anders' } } }), /heißt schon/);
});

test('Hotelplan: auf einer Karte ohne Tür nach draußen zeigt das Blatt deren eigenen Plan, im Resort bleibt alles beim Alten', () => {
  const T = frisch(), v0 = T.view('out', 88, 57);
  T.welt.plan();
  const hotel = T.welt.blatt;
  assert.ok(hotel.art === 'plan' && hotel.titel === undefined && hotel.b === 224 && hotel.h === undefined && hotel.bilder === HOTEL.out.bake && hotel.leute.length === 1);
  assert.ok(!Wege.PLAN.some(p => p.ort.startsWith('probe-')) && !hotel.orte.some(o => o.ort.startsWith('probe-')), 'der Hotelplan kennt die Insel nicht');
  T.welt.zu(); assert.ok(v0.ebene);
  T.welt.versetze({ karte: 'probe-insel', at: [12, 8] }); const v = T.view('probe-insel', 12, 8);
  T.welt.plan();
  let b = T.welt.blatt;
  assert.ok(b.art === 'plan' && b.titel === 'Probeinsel' && b.b === 28 && b.h === 12, 'Titel und Maße der Insel');
  assert.deepEqual(b.orte.map(o => o.ort), ['probe-insel.platz'], 'nur, was man kennt: Auf dem Platz steht man gerade');
  assert.equal(b.rest, 2);
  assert.deepEqual(b.leute.map(l => [l.x, l.y]), [[12.5, 8.5]]);
  assert.ok(!b.orte.some(o => o.ort === 'lobby-palace'));
  // Wirkung kennt und Hingehen füllen den Plan; die Entfernung rechnet mit dem Maßstab der Karte
  K.wirke({ kennt: ['probe-haus'] }, T.welt.kontext());
  T.welt.plan('probe-haus'); b = T.welt.blatt;
  const haus = b.orte.find(o => o.ort === 'probe-haus');
  assert.deepEqual([haus.x, haus.y, haus.name, b.wahl], [5.5, 5.5, 'Probehaus', 'probe-haus'], 'ein Raum steht mit seiner Tür auf dem Plan');
  assert.equal(haus.m, Math.round(Math.hypot(5.5 - 12.5, 5.5 - 8.5) * 2 / 10) * 10);
  T.welt.zu();
  assert.equal(T.welt.reiseNach('probe-haus'), true, 'Hinlaufen geht auf der Insel');
  T.welt.reiseAus();
  // im Haus: Der Plan zeigt die Insel, die Gruppe steht an der Haustür
  T.welt.versetze({ karte: 'probe-haus', at: [3, 4] }); T.view('probe-haus', 3, 4);
  T.welt.plan(); b = T.welt.blatt;
  assert.ok(b.titel === 'Probeinsel' && b.leute.length === 1 && b.leute[0].x === 5 && b.leute[0].y === 5);
  assert.ok(v.ebene);
});

test('Einzelsteuerung auf einer Zusatzkarte: Trupps gehen getrennt, und keiner hängt, wenn es keinen Weg gibt', () => {
  const T = frisch(); T.view('out', 88, 57); T.welt.versetze({ karte: 'probe-insel', at: [12, 8] });
  const v = T.view('probe-insel', 12, 8, 3);
  assert.deepEqual(T.welt.trupps.map(t => t.ids), [[0, 1, 2]]);
  v.ebene.waehleWer(1); T.welt.takt(16);
  assert.deepEqual(T.welt.trupps.map(t => [...t.ids].sort()).sort(), [[0, 2], [1]], 'Hildegard geht allein');
  assert.deepEqual(T.welt.ich.ids, [1]);
  assert.equal(T.welt.reiseNach('probe-insel.laden-01'), true, 'allein über die Insel');
  for (let i = 0; i < 600 && T.welt.reise; i++) { T.e.t += 100; T.welt.takt(100); }
  assert.ok(Math.hypot(v.st.units[1].x - 22.5, v.st.units[1].y - 8.5) < 3 && Math.hypot(v.st.units[0].x - 12.5, v.st.units[0].y - 8.5) < 2, 'sie ist am Laden, die anderen stehen noch am Platz');
  T.e.gesagt.length = 0;
  assert.equal(T.welt.reiseNach('pool-palace'), false);
  assert.match(gesagt(T), /Zurück ins Hotel fährt nur das Probeboot\./);
  v.ebene.waehleWer(0); T.welt.takt(16);
  assert.deepEqual(T.welt.ich.ids, [0], 'wer aus einer Gruppe gewählt wird, geht ab jetzt allein: drei Trupps');
  // die Karte wechselt: Dann sind alle wieder beisammen (eine Karte für alle, wie im Resort)
  T.welt.versetze({ karte: 'probe-haus', at: [3, 4], sauber: true }); T.view('probe-haus', 3, 4, 3);
  assert.deepEqual(T.welt.trupps.map(t => t.ids.length), [3]);
});

test('Werkzeug tools/ibiza/zusatz.py: schreibt Karte, Orte und Verzeichniszeilen; baut einen Raum des Raumbaukastens, auch 120 × 80 Felder', { skip: spawnSync('python', ['--version']).status !== 0 && 'kein Python' }, async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'zusatz-'));
  try {
    const r = spawnSync('python', [join(root, 'tools/ibiza/zusatz.py'), 'selbsttest', tmp], { encoding: 'utf8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' }, timeout: 240_000 });
    assert.equal(r.status, 0, `zusatz.py selbsttest: ${r.stderr || r.stdout}`);
    const lade = async p => (await import(pathToFileURL(join(tmp, p)).href));
    const { KARTEN: Kn } = await lade('js/quest/karten/index.js'), { ZUSATZ_ORTE: On } = await lade('js/ibiza/orte/index.js');
    assert.deepEqual(Object.keys(Kn).sort(), ['probe-daten', 'probe-gross', 'probe-raum'], 'drei Karten, je eine Zeile im Verzeichnis');
    const idx = readFileSync(join(tmp, 'js/quest/karten/index.js'), 'utf8'), idxO = readFileSync(join(tmp, 'js/ibiza/orte/index.js'), 'utf8');
    for (const id of Object.keys(Kn)) { assert.equal(idx.split('\n').filter(z => z.includes(`./${id}.gen.js`)).length, 1, `${id}: genau eine Importzeile`); assert.equal(idx.split('\n').filter(z => z.trim().startsWith(`'${id}':`)).length, 1, `${id}: genau eine Eintragszeile`); assert.equal(idxO.split('\n').filter(z => z.includes(`./${id}.gen.js`)).length, 1); }
    assert.ok(idx.startsWith(readFileSync(join(root, 'js/quest/karten/index.js'), 'utf8').replace(/\r\n/g, '\n') /* Git unter Windows checkt mit CRLF aus */.split('\nexport const')[0].split('\nimport ')[0]), 'der Kopf des Verzeichnisses bleibt stehen');
    const alle = { ...HOTEL, ...Kn }, orte = { ...K.ORTE, ...On };
    const pruefe = id => { const m = Kn[id]; pruefeKarte(id, { ...m, bake: undefined }, alle, orte); for (const [o, O] of Object.entries(On)) if (O.map === id) pruefeOrt(o, O, alle, orte); return m; };
    // (a) aus Python-Daten
    const d = pruefe('probe-daten');
    assert.deepEqual(d.welt, { frei: true, massstab: 2, name: 'Probedaten', hin: 'Nur im Test.' });
    assert.deepEqual(On['probe-daten.platz'].spots.treff, [[3.5, 3.5]]);
    // (b) ein Raum des Raumbaukastens: Bilder, Karte, Bereiche und Plätze wie im Resort abgeleitet
    const m = pruefe('probe-raum');
    assert.equal(m.bake.dir, 'art/ibiza/in-probe-raum'); assert.equal(m.theme, 'ibizain'); assert.equal(m.legend.x.enter, 'back');
    assert.deepEqual(m.welt, { tuer: { karte: 'out', at: [88, 57] }, massstab: 0.75 });
    for (let L = 0; L < m.bake.levels; L++) assert.ok(existsSync(join(tmp, m.bake.dir, `base-${L}-0-0.webp`)), `Bildstück der Stufe ${L}`);
    assert.ok(On['probe-raum'].kind === 'fitness' && On['probe-raum'].tags.includes('sport'), 'Art und Merkmale des Raums aus dem Modul (ART)');
    assert.ok(On['probe-raum.cardio']?.teil === 'probe-raum' && On['probe-raum.cardio'].spots.geraet?.length, 'Bereiche (zone) und Plätze (Möbel)');
    assert.ok(Object.values(On).filter(O => O.map === 'probe-raum').some(O => O.spots.tuer?.some(p => p[2] === 'back')), 'die Tür steht im Verzeichnis');
    // groß wie der Tunnel
    const g = pruefe('probe-gross'), rows = g.layouts[0].map;
    assert.deepEqual([rows[0].length, rows.length], [120, 80]);
    assert.ok(g.bake.levels >= 2, 'große Karten bekommen gröbere Stufen (die Ansicht lädt sonst alle Stücke auf einmal)');
    const S = (g.bake.chunk << (g.bake.levels - 1)) / 32;
    for (let y = 0; y * S < 80; y++) for (let x = 0; x * S < 120; x++) assert.ok(existsSync(join(tmp, g.bake.dir, `base-${g.bake.levels - 1}-${x}-${y}.webp`)), `gröbste Stufe ${x},${y} (js/app.js karteDa lädt sie vor dem Betreten)`);
    assert.ok(existsSync(join(tmp, g.bake.dir, 'base-0-7-4.webp')) && !existsSync(join(tmp, g.bake.dir, 'base-0-8-0.webp')), '8 × 5 Stücke der vollen Stufe');
    // Das Resort bleibt unberührt
    assert.ok(!existsSync(join(tmp, 'js/quest/ibiza.js')) && !existsSync(join(tmp, 'js/ibiza/orte.gen.js')));
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});
