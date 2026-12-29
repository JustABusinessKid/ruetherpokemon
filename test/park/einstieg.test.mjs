// Zweite offene Welt, Arbeitspaket R5 (docs/park/rahmen-entwurf.md, Punkt 3): der Weg hinein, nicht die Welt selbst. Geprüft wird
// der Monat m02-park im Jahresplan (sichtbar nur im Fenster, Charter-Ziel mit welt 'park'), die Wahl der Füllung in
// js/app.js und ihr Laden (test/park/probe/fuellung.mjs steht für js/park/index.js), der Stand unter save.park, das Türziel
// '<karte>:<x>,<y>', der Tipp aufs Gebäude, die Statisten des Resorts, der Debug-Knopf und die Verdrahtung (Service Worker, Testbefehl).
// js/app.js läuft nicht in Node (DOM): Die Tests schneiden die Funktionen aus der Datei und rechnen sie mit Attrappen ihrer Umgebung.
// Diese Datei lädt nie js/ibiza/index.js: Zwei Füllungen vertragen sich nicht in einem Prozess.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import { EXT } from '../../js/ext.js';
import { setClock } from '../../js/clock.js';
import { emptySaveV3, migrate } from '../../js/progress.js';
import { tippWeite, buildingDoors } from '../../js/quest/ibiza-doors.js';
import * as K from '../../js/ibiza/kern.js'; // nur die Laufzeit, keine Füllung

const lies = p => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const APP = lies('js/app.js'), VIEW = lies('js/quest/view.js'), HTML = lies('index.html');
const stueck = (re, was, text = APP) => { const m = re.exec(text); assert.ok(m, `${was} steht nicht mehr so in der Datei`); return m[0]; };
const funktion = name => stueck(new RegExp(`(async )?function ${name}\\([\\s\\S]*?\\r?\\n}\\r?\\n`), name);
const zeile = (anfang, text = APP) => stueck(new RegExp(`${anfang.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^\\n]*`), anfang, text) + '\n'; // mit Zeilenende: Hinter der Zeile kann ein Kommentar stehen
const at = s => setClock(new Date(s));
const PARK = 'm02-park', ZIEL = 'm02-imaginelane';
function fresh() { const s = emptySaveV3(); s.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' }; return s; }
const env = save => J.setEnv({ getSave: () => save, persist() {}, toast() {}, popup: async () => null, sfx() {}, haptic() {}, xp() {}, open() {}, back() {}, busy: () => false, online: null, pos: () => null, kurs: () => null, fx: { regen() {}, feuerwerk() {} } });
// alles, woran das Spiel den Monat zeigen könnte: Banner und Event-Screen (schau), Charter-Ziel, Welt-Ziel, body[data-jahr], Erfolge, Einstiege, Shop, Deko, Varianten, Ticker
const sicht = save => ({ schau: J.schau(save).some(e => e.m.id === PARK), ziel: J.charterZiele().some(z => z.monat === PARK), welt: J.weltZiel()?.welt ?? null, look: J.look().ids.includes(PARK),
  erfolg: EXT.achievements().some(a => a.id.startsWith(PARK)), einstieg: J.sections().some(s => s.monat === PARK), shop: EXT.shop(save).some(i => i.jahr === PARK), deko: J.deco({ lat: 51, lon: 7 }).some(d => d.jahr === PARK),
  variante: J.spawnRules().skins.some(k => k.id === 'parkdirektor') || EXT.dexRows(save).some(r => r.id === 'parkdirektor'), stop: EXT.stop()?.name === 'Popcornwagen', rang: EXT.board().some(f => f({ x: { parkumsatz: 1, parkzuf: 1 } })), sync: !!J.syncFields()?.parkumsatz, ticker: /imaginelane|rütherland|freizeitpark/i.test(J.look().news.join(' ')) });
const NICHTS = { schau: false, ziel: false, welt: null, look: false, erfolg: false, einstieg: false, shop: false, deko: false, variante: false, stop: false, rang: false, sync: false, ticker: false };
const DA = { ...Object.fromEntries(Object.keys(NICHTS).map(k => [k, true])), welt: 'park', sync: false }; // sync: erst mit einem abgeschlossenen Parktag (test/park/monat-februar.test.mjs)

test('Monat: eigene Zeile hinter den Monaten des Plans, Fenster 1. bis 28.2.2027; vorher und nachher zeigt das Spiel nichts von ihm', () => {
  const save = fresh(); env(save);
  const m = J.monat(PARK);
  assert.deepEqual([m.from, m.to, !!m.intern, J.MONATE.includes(m), J.monate().at(-1) === m], ['2027-02-01', '2027-02-28', false, false, true], 'kein Eintrag in MONATE, kein Dauer-Baustein, in monate() der letzte');
  for (const tag of ['2026-12-28T12:00', '2027-01-07T12:00', '2027-01-31T23:59']) { at(tag); assert.deepEqual(sicht(save), NICHTS, tag); }
  for (const tag of ['2027-02-01T00:00', '2027-02-05T12:00', '2027-02-15T12:00', '2027-02-28T23:59']) { at(tag); assert.deepEqual(sicht(save), DA, tag); }
  for (const tag of ['2027-03-01T00:00', '2027-08-05T12:00', '2028-02-05T12:00']) { at(tag); assert.deepEqual(sicht(save), { ...NICHTS, welt: sicht(save).welt }, tag); }
  // Etappen, Erfolge, Stops, Variante, Deko, Shop, Rangliste und Rückblick prüft test/park/monat-februar.test.mjs; keine Arena, keine Missionen, keine Nachfrist
  assert.deepEqual(Object.keys(m.b).sort(), ['achievements', 'banner', 'board', 'charter', 'deco', 'kopf', 'mix', 'name', 'news', 'onDeco', 'online', 'shop', 'skins', 'stops', 'system', 'tage', 'teile', 'wrapped']);
  // der Monat lädt weder die Welt noch Ibiza (tools/online-sync.mjs lädt das Jahr und Ibiza im selben Prozess)
  assert.equal(/\bimport\b/.test(lies('js/jahr/park.js').replace(/\/\/[^\n]*/g, '')), false, 'js/jahr/park.js importiert nichts');
  assert.match(lies('js/jahr/index.js'), /for \(const m of MONATE\) installMonth\(m\);[\s\S]*installMonth\(\{ id: 'm02-park', name: 'Imaginelane', from: '2027-02-01', to: '2027-02-28', b: park \}\);[\s\S]*installMonth\(\{ id: 'm00-kurs'/, 'zwischen der Schleife und dem Kurs');
  setClock(null);
});

test('Charter-Ziel: m02-imaginelane trägt welt „park“ und landet in der Welt; der August bleibt bei welt: true', () => {
  const save = fresh(); env(save);
  at('2027-02-15T12:00');
  const z = J.charterZiele().find(x => x.id === ZIEL);
  assert.deepEqual([z.welt, z.monat, z.name, Number.isFinite(z.lat) && Number.isFinite(z.lon), z.arena], ['park', PARK, 'Imaginelane', true, null]);
  assert.equal(J.weltZiel().id, ZIEL);
  assert.equal(J.weltSperre('einzug-anreise'), null, 'der Monat hält keinen Startpunkt zu');
  at('2027-08-05T12:00');
  assert.deepEqual(J.charterZiele().filter(x => x.welt).map(x => [x.id, x.welt]), [['m08-playa', true]]);
  setClock(null);
});

test('15.2.2027: Im Februar läuft nur der Park (ein Banner, ein Event-Screen, ein Charter-Ziel, seine Stops, seine Variante, sein Shop-Posten; kein anderer Monat)', () => {
  const save = fresh(); env(save);
  at('2027-02-15T12:00');
  const liste = J.schau(save), banner = () => { const m = J.schau(save)[0].m; return m.b.banner(J.zeit(m), J.apiFor(m)); };
  assert.deepEqual(liste.map(c => [c.m.id, c.nach]), [[PARK, false]]);
  assert.deepEqual(banner(), { title: 'Imaginelane', face: 'christian', line: 'Die Charter-Haunebu fliegt in den eigenen Freizeitpark.' });
  assert.deepEqual([liste[0].kopf.title, liste[0].kopf.face, liste[0].ziele.map(x => x.id), liste[0].events, liste[0].arenas, liste[0].sections.map(s => s.id)], ['Imaginelane', 'christian', [ZIEL], [], [], ['rangliste']]);
  assert.deepEqual(J.charterZiele().map(x => [x.id, x.monat, x.welt]), [[ZIEL, PARK, 'park']]);
  assert.deepEqual([J.look().ids, J.look().looks, J.look().news.length > 0, EXT.stop().name, J.spawnRules().skins.map(k => k.id), EXT.shop(save).map(i => i.jahr)], [[PARK], [], true, 'Popcornwagen', ['parkdirektor'], [PARK]]);
  // wer schon dort war, sieht es am Banner und am Kopf; der Stand der Welt kann alles sein
  for (const [park, war] of [[undefined, false], [null, false], ['kaputt', false], [{}, false], [{ einmal: { 'ankunft-da': 1 } }, true], [{ ort: { karte: 'park', x: 1, y: 1 } }, true]]) {
    save.park = park;
    assert.equal(banner().line, war ? 'Der Park läuft. Christian zählt die Drehkreuze.' : 'Die Charter-Haunebu fliegt in den eigenen Freizeitpark.', JSON.stringify(park));
    assert.match(J.schau(save)[0].kopf.text, war ? /^Der Park gehört euch/ : /^Hauptgewinn/);
  }
  setClock(null);
});

test('Name: gewonnen wird „Imaginelane“; hat Christian umgetauft (Merker eigentuemer-umbenannt in save.park), heißen Banner, Kopf, Charter-Ziel und der Monat selbst (Titel des Event-Screens) „Rütherland“', () => {
  const save = fresh(); env(save);
  at('2027-02-15T12:00');
  const namen = () => { const c = J.schau(save)[0]; return [c.m.b.banner(J.zeit(c.m), J.apiFor(c.m)).title, c.kopf.title, J.weltZiel().name, c.m.name]; };
  for (const park of [undefined, null, 'kaputt', { flags: null }, { flags: {} }, { flags: { 'eigentuemer-umbenannt': false } }]) { save.park = park; assert.deepEqual(namen(), Array(4).fill('Imaginelane'), JSON.stringify(park)); }
  save.park = { flags: { 'eigentuemer-umbenannt': true } };
  assert.deepEqual([...namen(), J.weltZiel().id], [...Array(4).fill('Rütherland'), ZIEL]);
  // ohne Spielstand (vor dem Anmelden) gibt es das Ziel auch
  env(null); assert.deepEqual([J.weltZiel().name, J.monat(PARK).name], ['Imaginelane', 'Imaginelane']);
  assert.deepEqual(J.MONATE.filter(m => Object.getOwnPropertyDescriptor(m, 'name').get), [], 'die Monate des Plans behalten ihren festen Namen');
  // die Ortszeile der Ladetafel liest den Namen jedes Mal neu: Umgetauft wird, während man da ist
  assert.match(funktion('weltFlug'), /get ort\(\) \{ return JAHR\.weltZiel\(\)\?\.name \?\? z\.name; \}/);
  const M = wahl(); let heisst = 'Imaginelane';
  M.weltWahl('park', { get ort() { return heisst; } }); assert.equal(M.wort('ort', 'Playa Rüther'), 'Imaginelane');
  heisst = 'Rütherland'; assert.equal(M.wort('ort', 'Playa Rüther'), 'Rütherland');
  setClock(null);
});

test('Der August hört nur auf Ibiza: Ein Besuch der zweiten Welt (Ereignis „welt“ mit welt „park“) fasst seinen Stand nicht an', () => {
  const save = fresh(); env(save);
  at('2027-09-10T12:00'); // der August hat begonnen: Ereignisse erreichen ihn von nun an immer
  J.emit('welt', { rein: true, welt: 'park', alben: [['bahnen-fotos', 'Fahrtfotos', 14]] });
  assert.equal(save.jahr?.['m08-ibiza'], undefined);
  J.emit('welt', { rein: true, welt: 'ibiza', alben: [['entdecken-fotos', 'Fotoalbum', 180]] });
  assert.deepEqual(save.jahr['m08-ibiza'].sys.alben, { 'entdecken-fotos': ['Fotoalbum', 180] });
  J.emit('welt', { rein: false, welt: 'park', alben: [['bahnen-fotos', 'Fahrtfotos', 14]] });
  assert.deepEqual(save.jahr['m08-ibiza'].sys.alben, { 'entdecken-fotos': ['Fotoalbum', 180] });
  assert.match(APP, /const weltMelden = rein => JAHR\.emit\('welt', \{ rein, welt: weltArt, alben: /, 'js/app.js nennt die Welt in der Nutzlast');
  setClock(null);
});

// ---------- js/app.js: Wahl der Füllung ----------
const weltArtVon = new Function(`${zeile('const weltArtVon = ')}; return weltArtVon;`)();
// weltWahl mit seinen drei Variablen und dem Text der Meldung
const wahl = () => { const gesagt = []; return { gesagt, ...new Function('toast', `let weltArt = null, vorab = {}, ibizaLaedt = null, W = { stand: 'ibiza', haupt: 'out' }; ${funktion('weltWahl')}; ${zeile('const wort = ')};
  return { weltWahl, wort, laedt: v => { ibizaLaedt = v; }, art: () => weltArt, geladen: w => { W = w; } };`)(t => gesagt.push(t)) }; };

test('weltArt: Das Charter-Ziel wählt die Füllung (Februar „park“, August „ibiza“); ist die andere schon geladen, heißt es „Seite neu laden“', () => {
  assert.deepEqual([weltArtVon({ welt: 'park' }), weltArtVon({ welt: true }), weltArtVon({}), weltArtVon(null)], ['park', 'ibiza', 'ibiza', 'ibiza']);
  const save = fresh(); env(save);
  for (const [tag, art] of [['2027-02-05T12:00', 'park'], ['2027-02-28T23:59', 'park'], ['2027-08-05T12:00', 'ibiza'], ['2027-09-02T12:00', 'ibiza'], ['2026-12-28T12:00', 'ibiza']]) { at(tag); assert.equal(weltArtVon(J.weltZiel()), art, tag); }
  setClock(null);
  const M = wahl();
  assert.deepEqual([M.weltWahl('park'), M.art(), M.weltWahl('ibiza'), M.art(), M.gesagt], [true, 'park', true, 'ibiza', []], 'solange nichts geladen ist, ist die Wahl frei');
  M.laedt(Promise.resolve());
  assert.deepEqual([M.weltWahl('ibiza'), M.weltWahl('park'), M.art(), M.gesagt.length], [true, false, 'ibiza', 1]);
  assert.match(M.gesagt[0], /Seite neu laden/); assert.doesNotMatch(M.gesagt[0], /park|imagine/i);
  // gesetzt wird sie an drei Stellen: beim Hinfliegen aus dem Ziel, in den Debug-Knöpfen, für den Gast der Lobby aus dem laufenden Monat
  assert.match(funktion('weltFlug'), /if \(!weltWahl\(weltArtVon\(z\), \{[^\n]*\}\) \|\| !\(await weltLaden\(\)\)\) return false;/);
  assert.match(funktion('dbgWelt'), /if \(weltWahl\(art, \{ ort: '' \}\) && \(await weltLaden\(\)\)\) return weltBetreten\(\);/);
  assert.match(APP, /\$\('#dbg-ibiza'\)\.addEventListener\('click', \(\) => dbgWelt\('ibiza'\)\);/);
  assert.match(APP, /\$\('#dbg-stealth'\)\?\.addEventListener\('click', \(\) => dbgWelt\('park'\)\);/);
  assert.match(GAST, /ibizaLaedt \|\| weltWahl\(weltArtVon\(JAHR\.weltZiel\(\)\)\), ibizaBereit\(\)/);
  assert.match(APP, /const ibizaBereit = \(\) => \(ibizaLaedt \|\|= Promise\.all\(\[weltArt === 'park' \? null : import\('\.\/quest\/ibiza\.js'\), questScreenReady\(\)\]\)/);
});

// ---------- js/app.js: Laden der Füllung, mit der Probefüllung an der Stelle von js/park/index.js ----------
// Umgebung der ausgeschnittenen Funktionen: Was in js/app.js Variablen des Moduls sind, sind hier Eigenschaften von U (with).
const geladen = [];
const imp = spec => { geladen.push(spec); return spec === './park/index.js' ? import('./probe/fuellung.mjs') : spec === './ibiza/welt.js' ? import('../../js/ibiza/welt.js') : spec === './ibiza/ui.js' ? Promise.resolve({ createUi: () => ({}) }) : Promise.reject(new Error(`${spec} darf hier nicht laden`)); };
const umgebung = mehr => ({ weltIbiza: null, weltArt: null, W: { stand: 'ibiza', haupt: 'out' }, vorab: {}, ibiza: null, ibizaLaedt: null, weltStarts: null, weltAlben: null, flying: false, questRun: null, questScreen: null,
  persist() {}, eventNow: () => new Date(Date.UTC(2027, 1, 3, 9)), konto: { get: () => 0, add() {}, take() {} }, JAHR: { weltZiel: () => J.weltZiel(), weltSperre: () => null, kurs: () => null }, questScreenReady: async () => {},
  teamInstances: () => [{ id: 'christian' }], toast() {}, sfx: { klang() {}, kulisse() {}, ton() {} }, ibizaMission() {}, online: { ext: () => ({}), sendExt() {}, players: () => [] }, location: { search: '' },
  ladeTafel: () => ({ remove() {} }), tafelOrt: () => '', karteDa: async () => true, weltVerlassen() {}, setTimeout: (f, ms) => { if (ms === 900) f(); return 0; }, clearTimeout() {}, ...mehr });
const baue = (U, teile, namen, lade = imp) => new Function('U', 'imp', `with (U) { ${teile.join('\n').replaceAll("import('", "imp('")}\nreturn { ${namen.join(', ')} }; }`)(U, lade);
const BEREIT = stueck(/const ibizaBereit = [^\n]*\r?\n[^\n]*\r?\n/, 'ibizaBereit');
const GAST = `${stueck(/ladeMission: \(\) => [^\n]*(?=, \/\/ jahr:m08-ibiza)/, 'ladeMission').replace('ladeMission:', 'const ladeMission =')};`; // der Gast der Lobby

test('Laden: Der Gast der Lobby bekommt im Februar die zweite Welt, ohne die Resort-Karten; ihr Stand liegt unter save.park, save.ibiza bleibt, wie es war', async () => {
  const P = await import('./probe/fuellung.mjs');
  const ibizaAlt = { werte: { pegel: 44 }, tasche: { dosenbier: 2 } }, save = { ...fresh(), ibiza: structuredClone(ibizaAlt) };
  env(save); at('2027-02-05T12:00');
  const U = umgebung({ save }), { ibizaBereit, ladeMission } = baue(U, [zeile('const weltArtVon = '), funktion('weltWahl'), BEREIT, GAST, funktion('ibizaWeltLaden')], ['ibizaBereit', 'ladeMission']);
  assert.equal(await ladeMission(), true);
  const welt = U.weltIbiza;
  assert.deepEqual([U.weltArt, [...geladen].sort()], ['park', ['./ibiza/ui.js', './ibiza/welt.js', './park/index.js']], 'weder js/ibiza/index.js noch js/quest/ibiza.js');
  assert.deepEqual([U.W.stand, U.W.haupt, U.W.worte, U.ibiza.outside === P.ZUSATZKARTEN.park, Object.keys(U.ibiza.inside), !!welt], ['park', 'park', { ort: 'Probewelt' }, true, ['park', 'park-gaenge'], true]);
  assert.equal(await ibizaBereit(), welt, 'ein zweiter Aufruf lädt nichts noch einmal'); assert.equal(geladen.length, 3);
  // der Stand entsteht unter save.park, mit dem ersten Tag des Grundpakets der Füllung; save.ibiza fasst die Welt nie an
  assert.equal('park' in save, false);
  const s = welt.stand;
  assert.deepEqual([save.park === s, s.band, s.tasche, Object.keys(s.werte).sort()], [true, 'gold', { generalschluessel: 1 }, ['laune', 'satt']]);
  assert.deepEqual(save.ibiza, ibizaAlt);
  // die Karten der Laufzeit: die der Füllung unter ihren Kennungen, keine Karte „out“
  assert.match(funktion('ibizaWeltLaden'), /karten: \{ \[W\.haupt\]: ibiza\.outside, \.\.\.ibiza\.inside \}/);
  // sieben Stellen in js/app.js lesen oder schreiben den Stand; alle über die geladene Füllung
  assert.equal(APP.split(/\r?\n/).filter(z => z.includes('save[W.stand]')).length, 7);
  assert.equal(/save\.(ibiza|park)\b/.test(APP), false, 'kein fester Schlüssel mehr');
  assert.match(funktion('ibizaWeltLaden'), /park \? import\('\.\/park\/index\.js'\) : import\('\.\/ibiza\/index\.js'\)/);
  assert.equal([...APP.matchAll(/import\('\.\/park\//g)].length, 1); assert.equal(/^import[^\n]*['"]\.\/park\//m.test(APP), false, 'js/app.js lädt js/park nur dynamisch');
  setClock(null);
});

test('Wahl nach einem Fehlschlag: Scheitert „Project Stealth“, lädt der Gast der Lobby danach trotzdem die Welt des laufenden Monats; „Noch mal“ versucht wieder die eigene', async () => {
  env(fresh()); at('2027-08-05T12:00');
  // geht: Füllungen, die laden; ibizaWeltLaden steht hier für den Rest des Wegs und merkt sich, was es laden soll
  const bau = (geht, frage) => {
    const versucht = [], gesagt = [], U = umgebung({ save: {}, toast: t => gesagt.push(t), popup: o => frage(o), console: { warn() {} }, navigator: { onLine: true }, binnen: p => p, esc: t => t, karteVonOrt: () => null,
      ibizaWeltLaden: async () => { versucht.push(U.weltArt); if (!geht.includes(U.weltArt)) throw new Error('lädt nicht'); } });
    return { U, versucht, gesagt, ...baue(U, [zeile('const weltArtVon = '), zeile('const wort = '), funktion('weltWahl'), BEREIT, GAST, funktion('weltLaden')], ['weltWahl', 'weltLaden', 'ladeMission'], async () => ({ default: {}, INTERIORS: {} })) };
  };
  // der gemeldete Fall: Stealth scheitert, „Später“; danach kommt der Gast
  let titel = [], A = bau(['ibiza'], async o => { titel.push(o.title); return 0; });
  assert.deepEqual([A.weltWahl('park', { ort: '' }), await A.weltLaden(), titel], [true, false, ['Das lädt gerade nicht']], 'die Meldung bleibt neutral');
  assert.deepEqual([await A.ladeMission(), A.versucht, A.U.weltArt, A.gesagt], [true, ['park', 'ibiza'], 'ibiza', []]);
  // im Februar umgekehrt: Ibiza scheitert, der Gast lädt die zweite Welt, ohne die Wörter des gescheiterten Einstiegs
  at('2027-02-15T12:00');
  A = bau(['park'], async () => 0); A.weltWahl('ibiza', { ort: '' });
  assert.deepEqual([await A.weltLaden(), await A.ladeMission(), A.versucht, A.U.vorab], [false, true, ['ibiza', 'park'], {}]);
  // was schon geladen ist, wählt der Gast nicht um, und seine Wörter bleiben (die Ortszeile des Charterflugs)
  A = bau(['park'], async () => 0); const worte = { ort: 'Probe' }; A.weltWahl('park', worte);
  assert.deepEqual([await A.weltLaden(), await A.ladeMission(), A.versucht, A.U.vorab === worte], [true, true, ['park'], true]);
  // „Noch mal“, während der Gast dazwischen selbst (vergeblich) geladen hat: wieder die eigene Welt mit ihren Wörtern
  at('2027-08-05T12:00');
  let dran = 0; const geht = [];
  A = bau(geht, async () => { if (dran++) return 0; assert.equal(await A.ladeMission(), false); geht.push('park'); return 1; }); A.weltWahl('park', worte);
  assert.deepEqual([await A.weltLaden(), A.versucht, A.U.weltArt, A.U.vorab === worte], [true, ['park', 'ibiza', 'park'], 'park', true]);
  // … und wenn der Gast seine inzwischen geladen hat: Meldung statt der falschen Welt
  A = bau(['ibiza'], async () => { assert.equal(await A.ladeMission(), true); return 1; }); A.weltWahl('park', worte);
  assert.deepEqual([await A.weltLaden(), A.versucht, A.U.weltArt, A.gesagt.length], [false, ['park', 'ibiza'], 'ibiza', 1]);
  assert.match(A.gesagt[0], /Seite neu laden/);
  setClock(null);
});

test('migrate lässt save.park stehen (js/progress.js reicht Unbekanntes durch); alte Stände bekommen nichts dazu', () => {
  const roh = { werte: { satt: 12 }, tasche: { generalschluessel: 1 }, band: 'gold', pakete: { einzug: { schritt: 2 } } }, ibiza = { werte: { pegel: 44 } };
  assert.deepEqual(migrate({ ...emptySaveV3(), park: roh }).park, roh);
  assert.deepEqual(migrate({ ...emptySaveV3(), park: roh, ibiza }), { ...migrate(emptySaveV3()), park: roh, ibiza });
  assert.equal('park' in migrate(emptySaveV3()), false);
  for (const mist of ['x', 7, [1], null]) assert.deepEqual(migrate({ ...emptySaveV3(), park: mist }).park, mist, 'Kaputtes bleibt stehen, die Welt prüft ihren Teil selbst (cleanStand)');
});

// ---------- js/app.js: Türen ----------
const TUEREN = ['const ZIEL = ', 'const zielAn = ', 'const raumVon = ', 'const ibizaHeim = ', 'const karteVonOrt = ', 'const wort = '];
const nahe = (g, x, y) => Math.abs(g[0] - x) <= 2 && Math.abs(g[1] - y) <= 2; // die Gruppe steht auf dem nächsten freien Platz von 2 × 2 Feldern
const tuerwelt = (U, gestartet) => baue(Object.assign(U, { startIbiza: async m => { gestartet.push(m); }, weltIbiza: { darfDurch: () => true, heimTuer: () => null, tuerAnkunft: () => null, lande() {} } }), [...TUEREN.map(a => zeile(a)), funktion('outsideAt'), funktion('ibizaPortal'), funktion('ibizaAn')], ['ibizaPortal', 'ibizaAn', 'zielAn']);
const lage = (U, gestartet, x, y) => ({ karte: gestartet.at(-1)?.id, da: nahe(gestartet.at(-1).layouts[0].gate, x, y), room: U.ibiza.room, back: U.ibiza.back });

test('Türziel „<karte>:<x>,<y>“: aus der Hauptkarte an eine Stelle der Gänge und von dort an eine Stelle oben; die Hauptkarte heißt, wie die Füllung sagt', async () => {
  const P = await import('./probe/fuellung.mjs'), gestartet = [];
  const U = umgebung({ weltArt: 'park', W: { stand: 'park', haupt: 'park' }, ibiza: { outside: P.ZUSATZKARTEN.park, inside: P.ZUSATZKARTEN, back: null, room: null } });
  const { ibizaPortal, ibizaAn, zielAn } = tuerwelt(U, gestartet);
  assert.deepEqual([zielAn('park-gaenge:3,3')?.slice(1), zielAn('park:8,5')?.slice(1), zielAn('out:8,5'), zielAn('nirgends:1,1'), zielAn('park-gaenge'), zielAn('back')], [['park-gaenge', '3', '3'], ['park', '8', '5'], null, null, null, null]);
  // Landung auf der Hauptkarte: Sie ist „draußen“ (room null), obwohl sie bei den Karten der Füllung steht
  await ibizaAn({ karte: 'park', x: 8, y: 5 });
  assert.deepEqual(lage(U, gestartet, 8, 5), { karte: 'ibiza-park', da: true, room: null, back: null });
  // hinunter: an genau die Stelle, die das Ziel nennt; der Ausgang „back“ führt an die eigene Tür der Karte, sonst an den Haupteingang oben
  await ibizaPortal('park-gaenge:3,3', { x: 8, y: 4 }, 'Abgang');
  assert.deepEqual(lage(U, gestartet, 3, 3), { karte: 'ibiza-park-gaenge', da: true, room: 'park-gaenge', back: { karte: 'park', x: 2, y: 2 } });
  // hinauf an genau diesen Zugang
  await ibizaPortal('park:8,5', { x: 7, y: 4 }, 'Aufgang');
  assert.deepEqual(lage(U, gestartet, 8, 5), { karte: 'ibiza-park', da: true, room: null, back: { karte: 'park', x: 2, y: 2 } });
  // eine Tür mit der bloßen Kennung der Hauptkarte kommt ebenfalls „draußen“ an
  U.ibiza.room = 'park-gaenge';
  await ibizaPortal('park', { x: 7, y: 4 }, 'Aufgang');
  assert.deepEqual([gestartet.at(-1).id, U.ibiza.room], ['ibiza-park', null]);
  // Landung in den Gängen (Rückkehr nach einer Mission, Schlafen): room ist die Karte
  await ibizaAn({ karte: 'park-gaenge', x: 5, y: 3 });
  assert.deepEqual([gestartet.at(-1).id, nahe(gestartet.at(-1).layouts[0].gate, 5, 3), gestartet.at(-1).ohneMatte, U.ibiza.room], ['ibiza-park-gaenge', true, true, 'park-gaenge']);
  assert.equal(U.flying, false);
});

test('Betreten: Hinter der Ladetafel holt die Welt nach, bis nichts mehr fehlt (welt.vorlauf); erst dann steht die Karte da, und solange fliegt man', async () => {
  const P = await import('./probe/fuellung.mjs'), gestartet = [], U = umgebung({ weltArt: 'park', W: { stand: 'park', haupt: 'park' }, ibiza: { outside: P.ZUSATZKARTEN.park, inside: P.ZUSATZKARTEN, back: null, room: null } }), { ibizaAn } = tuerwelt(U, gestartet), ort = { karte: 'park', x: 8, y: 5 };
  Object.assign(U, { setTimeout, clearTimeout }); let fehlt = 7; const bild = []; U.weltIbiza.vorlauf = () => { bild.push([U.flying, gestartet.length]); return --fehlt > 0; };
  await ibizaAn(ort); assert.deepEqual([fehlt, bild.length, gestartet.length, U.flying], [0, 7, 1, false]); assert.ok(bild.every(([fliegt, da]) => fliegt && !da));
  delete U.weltIbiza.vorlauf; await ibizaAn(ort); assert.equal(gestartet.length, 2, 'eine Laufzeit ohne vorlauf geht auch');
});

test('Tür mit der bloßen Kennung einer Karte: In der zweiten Welt nennt die Laufzeit die Gegentür (welt.tuerAnkunft); ohne Antwort gilt dasselbe wie im Resort', async () => {
  const P = await import('./probe/fuellung.mjs');
  const geh = async (weltArt, mehr) => {
    const gestartet = [], gefragt = [], U = umgebung({ weltArt, W: { stand: 'park', haupt: 'park' }, ibiza: { outside: P.ZUSATZKARTEN.park, inside: P.ZUSATZKARTEN, back: null, room: null } });
    const { ibizaPortal } = tuerwelt(U, gestartet);
    U.weltIbiza.tuerAnkunft = (...a) => { gefragt.push(a); return mehr(...a); };
    await ibizaPortal('park-gaenge', { x: 8, y: 4 }, 'Abgang');
    return { gate: gestartet.at(-1).layouts[0].gate, room: U.ibiza.room, back: U.ibiza.back, gefragt };
  };
  const mit = await geh('park', () => ({ karte: 'park-gaenge', x: 7, y: 4 }));
  assert.deepEqual([nahe(mit.gate, 7, 4), mit.room, mit.back, mit.gefragt], [true, 'park-gaenge', { karte: 'park', x: 8, y: 4 }, [['park', { x: 8, y: 4 }, 'park-gaenge']]]);
  const ohne = await geh('park', () => null);
  assert.deepEqual([nahe(ohne.gate, 7, 4), ohne.room], [true, 'park-gaenge'], 'das Ziel park:8,5 der Tür unten liegt keine vier Felder von dieser Tür: heutige Regel');
  assert.deepEqual((await geh('ibiza', () => { throw new Error('auf Ibiza fragt niemand danach'); })).gefragt, []);
});

// Dieselbe Tür an beiden Stellen, die sie auslegen: js/ibiza/figuren.js (Türnetz: dort gehen die Leute und „Hinlaufen“) und js/app.js (die Gruppe geht hindurch)
test('Türziel von Ende zu Ende: Jede Tür führt die Gruppe (js/app.js) auf die Stelle, die das Türnetz der Laufzeit (js/ibiza/figuren.js) kennt, hin und zurück', async () => {
  const tuer = enter => ({ art: 'q-tuerschild', name: 'Tür', enter, quiet: true }), karte = (id, w, h, was, legend, welt, gate = [2, 2]) => ({ id: `ibiza-${id}`, name: id, legend, welt, layouts: [{ id: 'innen', gate, map: Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => was[`${x},${y}`] || (x === 0 || y === 0 || x === w - 1 || y === h - 1 ? '#' : '.')).join('')) }] });
  const KARTEN = { // zwei Zugänge auf dieselbe Karte darunter, von dort zwei Türen mit Feldziel hinauf; ein Haus mit der bloßen Kennung, sein Ausgang „back“; ein Durchgang von den Gängen ins Haus
    park: karte('park', 60, 20, { '10,5': 'a', '40,12': 'b', '25,16': 'h' }, { a: tuer('park-gaenge:5,3'), b: tuer('park-gaenge:30,3'), h: tuer('park-haus') }, { frei: true }),
    'park-gaenge': karte('park-gaenge', 40, 8, { '5,1': 'c', '30,1': 'd', '20,6': 'k' }, { c: tuer('park:10,7'), d: tuer('park:40,14'), k: tuer('park-haus:3,3') }, {}),
    'park-haus': karte('park-haus', 16, 10, { '8,9': 'x', '3,1': 'y' }, { x: tuer('back'), y: tuer('park-gaenge:20,4') }, {}, [8, 7] /* am Hauptausgang, wie bei jeder Innenkarte */),
  };
  const F = await import('../../js/ibiza/figuren.js'), { weltHilfe } = await import('../welt-hilfe.mjs'); await import('./probe/fuellung.mjs');
  const { welt } = weltHilfe({ orte: {}, karten: KARTEN, start: ['park', 2, 2], t: Date.UTC(2027, 1, 3, 9, 0) }).testWelt(), N = F.baueNetz(KARTEN);
  let n = 0;
  for (const [von, m] of Object.entries(KARTEN)) for (const [ch, D] of Object.entries(m.legend)) {
    const y = m.layouts[0].map.findIndex(r => r.includes(ch)), x = m.layouts[0].map[y].indexOf(ch), gestartet = [];
    const U = umgebung({ weltArt: 'park', W: { stand: 'park', haupt: 'park' }, ibiza: { outside: KARTEN.park, inside: KARTEN, back: von === 'park' ? null : welt.heimTuer(von), room: von === 'park' ? null : von } });
    const { ibizaPortal } = tuerwelt(U, gestartet); U.weltIbiza = welt;
    await ibizaPortal(D.enter, { x, y }, 'Tür');
    const zu = D.enter === 'back' ? welt.heimTuer(von).karte : D.enter.split(':')[0], g = gestartet.at(-1)?.layouts[0].gate;
    assert.equal(gestartet.at(-1)?.id, `ibiza-${zu}`, `${von} ${ch}: Karte`); assert.equal(U.ibiza.room, zu === 'park' ? null : zu);
    const kante = N.kanten[von].find(e => e.zu === zu && Math.abs(e.x - x) + Math.abs(e.y - y) <= 2 && nahe(g, e.zx, e.zy));
    assert.ok(kante, `${von} ${ch} (${D.enter}): Die Gruppe steht bei ${g}, das Netz kennt ${JSON.stringify(N.kanten[von].filter(e => e.zu === zu))}`); n++;
    assert.ok(N.kanten[zu].some(e => e.zu === von && Math.abs(e.zx - x) + Math.abs(e.zy - y) <= 2), `${von} ${ch}: Rückweg im Netz`);
  }
  assert.equal(n, 8);
});

test('Türen auf Ibiza wie bisher: hinein, „back“ an die Tür zurück, „out:x,y“ an eine andere Stelle draußen, von Raum zu Raum an die Gegentür', async () => {
  const tuer = enter => ({ art: 'q-tuerschild', name: 'Tür', enter }), karte = (id, map, legend) => ({ id, name: id, legend, layouts: [{ id: 'innen', gate: [1, 1], map }] });
  const feld = (w, h, was = {}) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => was[`${x},${y}`] || (x === 0 || y === 0 || x === w - 1 || y === h - 1 ? '#' : '.')).join(''));
  const out = karte('ibiza-preview', feld(30, 12, { '5,5': 'r' }), { r: tuer('raum') });
  const raum = karte('ibiza-raum', feld(12, 8, { '2,6': 'x', '9,1': 'y', '9,6': 'k', '5,1': 'z' }), { x: tuer('back'), y: tuer('out:20,3'), k: tuer('keller'), z: tuer('out:5,4') });
  const keller = karte('ibiza-keller', feld(10, 6, { '7,4': 'u' }), { u: tuer('raum') });
  const gestartet = [], U = umgebung({ weltArt: 'ibiza', ibiza: { outside: out, inside: { raum, keller }, back: null, room: null } });
  const { ibizaPortal, zielAn } = tuerwelt(U, gestartet);
  assert.deepEqual([zielAn('out:20,3')?.slice(1), zielAn('raum:1,1')?.slice(1), zielAn('raum')], [['out', '20', '3'], ['raum', '1', '1'], null]);
  await ibizaPortal('raum', { x: 5, y: 5 }, 'Raum'); // von draußen: Ankunft an der Tür, die an genau diese Stelle hinausführt (z: out:5,4)
  assert.deepEqual([gestartet.at(-1).id, U.ibiza.room, U.ibiza.back, nahe(gestartet.at(-1).layouts[0].gate, 5, 1)], ['ibiza-raum', 'raum', { karte: 'out', x: 5, y: 5 }, true]);
  await ibizaPortal('keller', { x: 9, y: 6 }, 'Keller'); // von Raum zu Raum: Ankunft an der Gegentür (u führt nach raum)
  assert.deepEqual([gestartet.at(-1).id, U.ibiza.room, nahe(gestartet.at(-1).layouts[0].gate, 7, 4)], ['ibiza-keller', 'keller', true]);
  U.ibiza.room = 'raum'; U.ibiza.back = { karte: 'out', x: 5, y: 5 };
  await ibizaPortal('back', { x: 2, y: 6 }, 'Ausgang');
  assert.deepEqual([gestartet.at(-1).id, U.ibiza.room, nahe(gestartet.at(-1).layouts[0].gate, 5, 5)], ['ibiza-preview', null, true]);
  U.ibiza.room = 'raum';
  await ibizaPortal('out:20,3', { x: 9, y: 1 }, 'Seitentür');
  assert.deepEqual([gestartet.at(-1).id, U.ibiza.room, nahe(gestartet.at(-1).layouts[0].gate, 20, 3), U.ibiza.back], ['ibiza-preview', null, true, { karte: 'out', x: 5, y: 5 }]);
});

test('Abreisen: zurück zum Event-Screen des Monats dieser Welt; aus einem Debug-Einstieg ohne ihren Monat zurück zur Karte', () => {
  const save = { ...fresh(), stats: {} }; env(save);
  const nach = weltArt => { const auf = [], U = umgebung({ save, weltArt, afterChange() {}, weltMelden() {}, konto: { netto: () => 0 }, jahr: { open: id => auf.push(id) }, show: id => auf.push(id) });
    baue(U, [zeile('const weltArtVon = '), funktion('weltVerlassen')], ['weltVerlassen']).weltVerlassen(); return auf; };
  for (const [tag, park, ibiza] of [['2026-12-28T12:00', 'screen-map', 'screen-map'], ['2027-02-15T12:00', PARK, 'screen-map'], ['2027-08-05T12:00', 'screen-map', 'm08-ibiza']]) { at(tag); assert.deepEqual([nach('park'), nach('ibiza')], [[park], [ibiza]], tag); }
  setClock(null);
});

// ---------- Geheimhaltung ----------
test('Debug: Der Knopf heißt genau „Project Stealth“ und steht neben dem Ibiza-Einstieg; index.html und die Ladetafel des Einstiegs nennen den Park nicht', () => {
  assert.match(HTML, /<button id="dbg-ibiza">Ibiza erkunden \(Vorschau August\)<\/button>\r?\n\s*<button id="dbg-stealth">Project Stealth<\/button>/);
  assert.equal(HTML.split(/stealth/i).length - 1, 2, 'nur die Kennung und der Text des Knopfs');
  // die Stylesheets der Pakete stehen als Adresse im Kopf der Seite wie die der Ibiza-Welt, zu sehen ist davon nichts; daneben nennt kein Wort den Park
  assert.equal(/park|imagine/i.test(HTML.replace(/<link rel="stylesheet" href="css\/park\/[\w-]+\.css">/g, '')), false, 'sonst kein Wort davon in index.html');
  // der Debug-Einstieg gibt nur eine leere Ortszeile mit: Auf seiner Ladetafel und in seinen Meldungen steht Neutrales, auch nach dem Laden der Füllung
  const M = wahl(), tafel = () => [M.wort('flug', 'Charter-Haunebu', 'Einen Moment'), M.wort('flug-text', 'Anschnallen. Es geht nach Ibiza.'), M.wort('ort', 'Playa Rüther')];
  M.weltWahl('park', { ort: '' });
  assert.deepEqual(tafel(), ['Einen Moment', '', '']);
  M.geladen({ stand: 'park', haupt: 'park', worte: { ort: 'Probewelt', 'kein-netz': 'Kein Netz in der Probe.' } });
  assert.deepEqual([...tafel(), M.wort('kein-netz', 'Kein Netz auf der Insel.', 'Kein Netz.')], ['Einen Moment', '', '', 'Kein Netz in der Probe.'], 'die Ortszeile bleibt leer; was der Einstieg nicht nennt, kommt von der Füllung');
  M.geladen({ stand: 'ibiza', haupt: 'out' });
  const neutral = [...APP.matchAll(/wort\('[\w-]+', '[^']*', '([^']*)'\)/g)].map(m => m[1]);
  assert.ok(neutral.length >= 5, 'Ladetafel, Meldung ohne Netz, Meldung bei langsamem Netz, Stand, Rückweg');
  for (const t of neutral) assert.doesNotMatch(t, /park|imagine|ibiza|urlaub|insel|haunebu/i, t);
  // im Februar kommen Ort und Flug vom Charter-Ziel; der Gast der Lobby (kein Einstieg) bekommt den Ort der Füllung; Ibiza behält immer seinen Text
  M.weltWahl('park', { ort: 'Imaginelane', flug: 'Charter-Haunebu', 'flug-text': 'Anschnallen.' });
  assert.deepEqual(tafel(), ['Charter-Haunebu', 'Anschnallen.', 'Imaginelane']);
  M.weltWahl('park');
  M.geladen({ stand: 'park', haupt: 'park', worte: { ort: 'Probewelt' } });
  assert.equal(M.wort('ort', 'Playa Rüther'), 'Probewelt');
  M.geladen({ stand: 'ibiza', haupt: 'out' });
  M.weltWahl('ibiza');
  assert.deepEqual([M.wort('ort', 'Ibiza-Stadt'), M.wort('flug', 'Charter-Haunebu', 'Einen Moment')], ['Ibiza-Stadt', 'Charter-Haunebu']);
  assert.match(funktion('ladeTafel'), /ort = wort\('ort', ort\);/);
  // der Name steht in keiner gemeinsamen Datei der App: nur im Monat (js/jahr/park.js, js/jahr/index.js), der erst am 1.2. etwas zeigt
  for (const f of ['js/app.js', 'js/quest/view.js', 'js/quest/ibiza-doors.js', 'js/jahr/kern.js', 'js/jahr/ui.js', 'tools/make_sw.py']) assert.equal(/imaginelane|rütherland|freizeitpark/i.test(lies(f)), false, f);
});

// ---------- js/quest/view.js ----------
test('Ansicht: Tipp aufs Gebäude im Maßstab der Karte (45 Felder bei 2,5 m, im Park 88), Statisten des Resorts nur auf Karten des Resorts, fester Text über wort()', () => {
  assert.deepEqual([tippWeite(2.5), tippWeite(), tippWeite(0), Math.round(tippWeite(1.28) * 100) / 100, tippWeite(1.25)], [45, 45, 45, 87.89, 90]);
  const imResort = new Function(`${zeile('const imResort = ', VIEW)}; return imResort;`)();
  assert.deepEqual(['art/ibiza', 'art/ibiza/in-stadt', 'art/ibiza/in-dach', 'art/park/karte-park', 'art/park/in-park', 'art/ibizax', undefined].map(dir => imResort({ bake: dir && { dir } })), [true, true, true, false, false, false, false]);
  assert.equal(imResort(null), false);
  // die Karten des Resorts fragen wie bisher (die Zeile hält test/ibiza-welt/ansicht.test.mjs fest), jede andere Karte davor mit ihrer Reichweite
  assert.match(VIEW, /if \(!imResort\(st\.mission\)\) bDoor \|\|= buildingDoors\(st\.tiles, st\.w, st\.h, st\.objs\.filter\(hiddenDoor\), tippWeite\(st\.mission\.welt\?\.massstab\)\);\s*bDoor \|\|= buildingDoors\(st\.tiles, st\.w, st\.h, st\.objs\.filter\(hiddenDoor\)\);/);
  assert.match(VIEW, /if \(imResort\(M\) && kartenId\(M\.bake\)\) \{/);
  // ein langes Gebäude mit einer Tür am Ende: 70 Felder weiter reicht der Tipp erst im Maßstab des Parks
  const w = 90, h = 5, rows = ['.'.repeat(w), `.${'#'.repeat(w - 2)}.`, `.${'#'.repeat(w - 2)}.`, '.'.repeat(w), '.'.repeat(w)], tiles = rows.join(''), tuer = { id: 1, x: 3, y: 3 };
  assert.deepEqual([buildingDoors(tiles, w, h, [tuer])(40, 1), buildingDoors(tiles, w, h, [tuer])(73, 1), buildingDoors(tiles, w, h, [tuer], tippWeite(1.28))(73, 1), buildingDoors(tiles, w, h, [tuer], tippWeite(1.28))(88, 1)], [tuer, null, tuer, tuer]);
  assert.equal(buildingDoors(tiles, w, 5, [tuer], tippWeite(2.5))(73, 1), null);
  // getarnte Türen: Der Tipp aufs Gebäude findet sie nicht, und gemalt werden sie auch nicht; es zählt nur ihr eigenes Feld, und das fragt tap vor den Gebäuden
  const V = new Function('wxOut', 'st', 'verschwunden', `${zeile('const tarnTuer = ', VIEW)}\n${zeile('const hiddenDoor = ', VIEW)}\nreturn { tarnTuer, unsichtbar, hiddenDoor };`)(true, { legend: { t: { enter: 'a' }, k: { enter: 'b', getarnt: true }, z: { art: 'z' } } }, () => false);
  assert.deepEqual(['t', 'k', 'z'].map(ch => { const o = { kind: 'obj', ch }; return [V.hiddenDoor(o), V.tarnTuer(o), V.unsichtbar({}, o)]; }), [[true, false, false], [false, true, true], [false, false, false]]);
  const tarn = VIEW.indexOf('const tarn = st.objs.find(o => tarnTuer(o)'); assert.ok(tarn > 0 && tarn < VIEW.indexOf('const o = bDoor(', tarn), 'erst das eigene Feld, dann das Gebäude');
  // „Abreisen?“: Die Weltebene darf Titel und Text stellen; ohne Eintrag bleibt der heutige
  assert.match(VIEW, /title: wort\('abreisen-titel', 'Abreisen\?'\), html: `<p>\$\{esc\(wort\('abreisen-text', 'Der Urlaub wartet hier auf euch\. Beim nächsten Mal geht es an derselben Stelle weiter\.'\)\)\}<\/p>`/);
  const text = welt => new Function('welt', `${zeile('const wort = (k, heute)', VIEW)}; return wort('abreisen-titel', 'Abreisen?');`)(welt); // die Weltebene hat wort immer (js/ibiza/welt.js betritt)
  assert.equal(text({ wort: K.weltWort }), 'Abreisen?');
  K.setWelt({ worte: { 'abreisen-titel': 'Feierabend?' } }); try { assert.equal(text({ wort: K.weltWort }), 'Feierabend?'); } finally { K.setWelt(null); }
});

// ---------- Verdrahtung ----------
test('Verdrahtung: Service Worker nimmt Code, CSS und Paketbilder der zweiten Welt mit, ihre gebackenen Karten nicht; der Testbefehl nennt test/park', () => {
  const mk = lies('tools/make_sw.py');
  for (const m of ["'js/park/**/*.js'", "'css/park/*.css'", "'art/park/**/*.png'"]) assert.ok(mk.includes(m), `tools/make_sw.py: ${m}`);
  assert.ok(mk.includes("if not f.startswith('art/park/karte-')"), 'keine Kartenbilder');
  assert.ok(lies('README.md').includes('node --test "test/*.test.mjs" "test/jahr/*.test.mjs" "test/ibiza-welt/*.test.mjs" "test/park/*.test.mjs"'));
  assert.match(lies('docs/jahr-2027.md'), /`m02-park`, 1\.2\.–28\.2\./);
});

// ---------- Oberfläche des Jahres. Zuletzt, weil die Attrappe ein globales document setzt ----------
test('Banner und Event-Screen: am 31.1. nichts vom Park, am 15.2. sein Banner, sein Kopf und der Charter-Flug, am 1.3. wieder nichts', async () => {
  function fakeEl() {
    const el = { cls: {}, style: {}, dataset: {}, innerHTML: '', textContent: '', kinder: {}, hoerer: {}, kopien: [], danach: null,
      classList: { toggle(k, an) { el.cls[k] = an; }, add(k) { el.cls[k] = true; }, remove(k) { el.cls[k] = false; }, contains: k => !!el.cls[k] },
      querySelector: sel => (el.kinder[sel] ||= fakeEl()), querySelectorAll: () => [], addEventListener(typ, f) { el.hoerer[typ] = f; }, removeAttribute(k) { delete el[k]; },
      cloneNode() { const k = fakeEl(); k.cls = { ...el.cls }; el.kopien.push(k); return k; }, after(k) { el.danach = k; }, click() { el.hoerer.click?.({}); }, appendChild() {}, remove() {} };
    return el;
  }
  const popupEl = fakeEl(); popupEl.cls.hidden = true;
  globalThis.document = { body: fakeEl(), getElementById: id => (id === 'popup' ? popupEl : fakeEl()), querySelector: () => fakeEl(), querySelectorAll: () => [], createElement: () => fakeEl(), addEventListener() {}, hidden: false };
  try {
    const { createJahr } = await import('../../js/jahr/ui.js');
    const save = fresh(), el = fakeEl(), sysEl = fakeEl(), banner = fakeEl(), entry = fakeEl(), geflogen = [];
    let screen = 'screen-map';
    const jahr = createJahr({ el, sysEl, banner, entry, getSave: () => save, persist() {}, toast() {}, sfx: { play() {} }, haptic() {}, show: id => { screen = id; }, current: () => screen, xp() {}, busy: () => false, online: null, pos: () => null,
      onMission() {}, onArena() {}, onCharter: id => geflogen.push(id), changed() {}, kurs: () => null, gebBanner: fakeEl(), gebProfil: fakeEl() });
    const alles = () => [banner, entry, ...banner.kopien, ...entry.kopien].filter(b => !b.cls.hidden).map(b => b.innerHTML).join(' ') + el.kinder['.jahr-scroll'].innerHTML + (document.body.dataset.jahr || '');
    at('2027-01-31T23:59'); jahr.applyLook(); jahr.open();
    assert.doesNotMatch(alles(), /imaginelane|freizeitpark|m02-park/i, 'am 31.1. steht nirgends etwas vom Park');
    at('2027-02-15T12:00'); jahr.applyLook();
    assert.deepEqual([banner.dataset.monat, entry.dataset.monat, banner.cls.hidden, entry.cls.hidden, banner.kopien.length, document.body.dataset.jahr], [PARK, PARK, false, false, 0, PARK]);
    assert.match(banner.innerHTML, /sprites\/christian\.png[\s\S]*<b>Imaginelane<\/b><span>Die Charter-Haunebu fliegt in den eigenen Freizeitpark\.<\/span>/);
    banner.click();
    assert.deepEqual([screen, el.kinder['.jahr-title'].textContent], ['screen-jahr', 'Imaginelane']);
    assert.match(el.kinder['.jahr-scroll'].innerHTML, /<b>Imaginelane<\/b><span class="sub">Hauptgewinn: ein Freizeitpark\.[\s\S]*data-charter="m02-imaginelane">Hinfliegen<\/button>/);
    // umgetauft: der ganze Screen samt Titelzeile, kein alter Name daneben
    save.park = { flags: { 'eigentuemer-umbenannt': true } }; jahr.applyLook(); banner.click();
    assert.equal(el.kinder['.jahr-title'].textContent, 'Rütherland');
    assert.match(alles(), /Rütherland/); assert.doesNotMatch(alles(), /imaginelane(?!">Hinfliegen)/i);
    at('2027-03-01T00:00'); jahr.applyLook();
    assert.doesNotMatch(alles().replace(el.kinder['.jahr-scroll'].innerHTML, ''), /imaginelane|m02-park/i, 'am 1.3. ist der Banner weg');
  } finally { delete globalThis.document; setClock(null); }
});
