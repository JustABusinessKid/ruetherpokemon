// Ibiza-Welt: der Rahmen als Ganzes (Verdrahtung, Sichtbarkeit, Spielstand im Grundspiel, Nähte zwischen den Paketen, Notausgang-Blöcke)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { REG, PAKETE, ORTE, cleanStand } from '../../js/ibiza/index.js';
import { migrate, emptySaveV3 } from '../../js/progress.js';
import { sfx } from '../../js/audio.js';
import { pruefePaket, pruefeNaehte, datei } from './hilfe.mjs';

const lies = p => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const NAMEN = ['familie', 'gaeste', 'gastro', 'zimmer', 'entdecken', 'strand', 'weltlauf', 'liegen', 'fahndung', 'coup', 'markt', 'rollen', 'fahrt', 'gegner', 'nachts', 'chaos', 'missionen'];
const RUNDE2 = ['stadt', 'ausflug', 'laeden', 'lokale', 'nachtleben', 'altstadt', 'hafen', 'stadtleute', 'einbruch', 'wetten', 'dach', 'tunnel', 'tauchen']; // Runde vom 26.12.2026 (Ibiza-Stadt, Dach, Tunnel, Tauchen, Einbruch, Wetten)
const VOR_ANKUNFT = ['lokale', 'hafen', 'einbruch', 'dach', 'tunnel']; // diese fünf stehen in PAKETE vor ankunft, die übrigen der Runde hängen nach der Schleife

test('Die siebzehn Pakete und das Grundpaket sind fest verdrahtet: Code, CSS, Übergabe, Grafikordner, Stub-Test', () => {
  assert.deepEqual(PAKETE.map(p => p.id), ['basis', ...NAMEN.slice(0, -1), ...VOR_ANKUNFT, 'ankunft', NAMEN.at(-1)]);
  for (const p of RUNDE2) assert.ok(REG.pakete.has(p), `Paket ${p} ist eingehängt`); // ankunft vor missionen (erster Tag, Bedienung) hat weder eigenes CSS noch Grafik noch Übergabe
  const html = lies('index.html'), sw = lies('sw.js'), mk = lies('tools/make_sw.py');
  assert.ok(html.includes('href="css/ibiza/kern.css"') && sw.includes("'css/ibiza/kern.css'") && sw.includes("'js/ibiza/kern.js'") && sw.includes("'js/ibiza/orte.gen.js'"));
  for (const p of [...NAMEN, ...RUNDE2]) {
    for (const f of [`js/ibiza/${p}/index.js`, `css/ibiza/${p}.css`, `docs/ibiza/${p}.md`, p === 'stadt' ? 'art/ibiza/in-stadt' /* die Grafik des Pakets stadt ist die gebackene Karte */ : `art/ibiza-welt/${p}`, `test/ibiza-welt/${p}-stub.test.mjs`]) assert.ok(datei(f), `${f} fehlt`);
    assert.ok(html.includes(`href="css/ibiza/${p}.css"`), `index.html lädt css/ibiza/${p}.css`);
    assert.ok(sw.includes(`'js/ibiza/${p}/index.js'`) && sw.includes(`'css/ibiza/${p}.css'`), `sw.js nimmt Paket ${p} mit (python tools/make_sw.py)`);
  }
  for (const m of ["'css/ibiza/*.css'", "'js/ibiza/**/*.js'", "'art/ibiza-welt/**/*.png'"]) assert.ok(mk.includes(m), `tools/make_sw.py: ${m}`);
  assert.ok(lies('tools/online-sync.mjs').includes("import '../js/ibiza/index.js'"), 'die GitHub Action kennt die Online-Arten der Welt');
  assert.ok(datei('docs/ibiza-welt.md'));
});

test('Die Welt lädt erst beim Hinfliegen (August, Debug-Einstieg): sonst holt sie im normalen Spiel nichts', () => {
  const app = lies('js/app.js'), html = lies('index.html');
  assert.ok(!/^import[^\n]*['"]\.\/ibiza\//m.test(app), 'js/app.js lädt js/ibiza nur dynamisch');
  assert.equal([...app.matchAll(/import\('\.\/ibiza\//g)].length, 3);
  assert.ok(app.indexOf("import('./ibiza/index.js')") > app.indexOf('async function ibizaWeltLaden'), 'nur in ibizaWeltLaden');
  assert.equal([...app.matchAll(/ibizaWeltLaden\(\)/g)].length, 2, 'ein Aufruf (in ibizaBereit) und die Funktion selbst');
  assert.ok(/const ibizaBereit = [\s\S]{0,300}ibizaWeltLaden\(\)/.test(app));
  assert.ok(/\$\('#dbg-ibiza'\)\.addEventListener[\s\S]{0,400}weltLaden\(\)/.test(app), 'der Debug-Einstieg nimmt denselben Weg');
  for (const f of ['js/quest/view.js', 'js/quest/engine.js', 'js/progress.js', 'js/audio.js', 'js/screens.js', 'js/map.js']) assert.ok(!/from '[^']*ibiza\/(kern|welt|ui|index|uhr|figuren)/.test(lies(f)), `${f} hängt nicht an js/ibiza`);
  assert.ok(!/iw-|screen-ibiza/.test(html), 'kein Markup der Welt in index.html (die Oberfläche entsteht erst in der Bühne)');
});

test('Spielstand im Grundspiel: save.ibiza bleibt beim Laden erhalten (js/progress.js reicht Unbekanntes durch), die Welt prüft ihren Teil selbst', () => {
  const roh = { werte: { pegel: 44 }, tasche: { dosenbier: 2 } };
  assert.deepEqual(migrate({ ...emptySaveV3(), ibiza: roh }).ibiza, roh);
  assert.ok(!('ibiza' in migrate(emptySaveV3())), 'alte Stände bekommen nichts dazu');
  const s = cleanStand(migrate({ ...emptySaveV3(), ibiza: roh }).ibiza);
  assert.deepEqual([s.werte.pegel, s.tasche.dosenbier, s.band], [44, 2, 'blau']);
  for (const mist of ['x', 7, [1], null, { werte: 'kaputt' }]) assert.equal(cleanStand(migrate({ ...emptySaveV3(), ibiza: mist }).ibiza).band, 'blau', 'Kaputtes legt weder das Spiel noch die Welt lahm');
});

test('Grundpaket besteht die Pflichtprüfungen; Verweise zwischen den Paketen stimmen; Klangfarbe wirft ohne Audio nicht', () => {
  pruefePaket('basis', { ohneDateien: true });
  pruefeNaehte();
  assert.ok(REG.groessen.size >= 7 && REG.zustaende.size >= 13 && Object.keys(ORTE).length >= 8);
  assert.doesNotThrow(() => { sfx.klang({ dumpf: 0.8 }); sfx.klang({ dumpf: 0 }); });
});

// Wer über den Notausgang eine gemeinsame Datei ändert, trägt seinen Block hier ein (Datei: Anzahl der Blöcke „>>> ibiza:<paket>“).
test('Notausgang-Blöcke in gemeinsamen Dateien: vollständige Liste', () => {
  const erwartet = { // eine Zeile je Datei, damit Branches sich beim Zusammenführen nicht in die Quere kommen
    'js/app.js': { welt: 2, missionen: 2 },
    'js/lobby.js': { missionen: 1 },
    'js/quest/engine.js': { missionen: 5 },
    'js/quest/flut.js': { missionen: 1 },
    'js/quest/tippen.js': { missionen: 1 },
    'js/quest/view.js': { welt: 3, zimmer: 1, missionen: 10 },
    'js/audio.js': { welt: 2 },
    'js/quest/ibiza-weather.js': { welt: 1 },
    'js/ibiza/kern.js': { weltlauf: 1, liegen: 2, gegner: 2, rollen: 1, coup: 1, chaos: 2, tauchen: 1 },
    'js/ibiza/figuren.js': { gaeste: 3, familie: 1, liegen: 1, chaos: 2 },
    'js/ibiza/ui.js': { liegen: 1, weltlauf: 1, fahndung: 1, lokale: 1, tauchen: 1 },
    'js/ibiza/welt.js': { familie: 1, gastro: 2, zimmer: 1, liegen: 1, missionen: 4, entdecken: 2, fahrt: 3, ausflug: 2, tauchen: 1 },
    'test/ibiza-welt/langlauf.test.mjs': { coup: 1, nachts: 1 },
    'js/ibiza/verfolgung.js': { fahrt: 2 },
    'js/ibiza/leute.js': { fahrt: 1 },
    'js/ibiza/wind.js': { chaos: 1 },
    'js/ibiza/uhr.js': { chaos: 1 },
    'js/ibiza/wege.js': { nachts: 2 },
  };
  const dateien = ['js', 'js/quest', 'js/jahr', 'js/net', 'js/ibiza', 'css', 'css/ibiza', 'tools', 'test/ibiza-welt', 'test/ibiza-welt/probe'].flatMap(d => readdirSync(new URL(`../../${d}`, import.meta.url)).filter(f => /\.(js|mjs|css|py)$/.test(f)).map(f => `${d}/${f}`));
  const gefunden = {};
  for (const f of dateien) for (const m of lies(f).matchAll(/>>> ibiza:([a-z]+)/g)) ((gefunden[f] ||= {})[m[1]] = (gefunden[f][m[1]] || 0) + 1);
  assert.deepEqual(gefunden, erwartet);
  for (const f of Object.keys(gefunden)) { const t = lies(f); assert.equal([...t.matchAll(/>>> ibiza:/g)].length, [...t.matchAll(/\/\/ <<<|\/\* <<< \*\//g)].length - [...t.matchAll(/>>> jahr:/g)].length, `${f}: jeder Block ist geschlossen`); }
});
