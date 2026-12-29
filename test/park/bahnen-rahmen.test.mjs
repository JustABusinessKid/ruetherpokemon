// Ergänzungen des Rahmens für die Fahrgeschäfte: aktivitaet.quer (überlebt den Kartenwechsel), aktivitaet.weit (sagt selbst, wie weit sie ist),
// aktivitaet.abKnopf und darfAb, eintrag.male, schlange.platz, unit.versteckt, blick().zoom und ohneSchilder. Gebaut für das Paket bahnen, benutzbar für jedes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fakeG, testWelt } from './hilfe.mjs';
import { figur, stand as figurStand } from '../../js/ibiza/figuren.js';
import { installPaket } from '../../js/ibiza/kern.js';

let weit = 0, bekam = 0, darf = true;
installPaket({ id: 'bahnprobe',
  aktivitaeten: [
    { id: 'bahnprobe-fahrt', name: 'Probefahrt', form: 'dauer', min: 1, sek: 5, quer: true, abKnopf: 'Zum Ausstieg', darfAb: k => { if (!darf) k.meld.push({ art: 'text', text: 'Der Bügel bleibt zu.' }); return darf; }, haltung: 'schwimmt', weit: (k, ms) => { bekam += ms; return weit; }, ende: { flag: 'bahnprobe-da' } },
    { id: 'bahnprobe-ruhe', name: 'Ruhe', form: 'dauer', min: 1, sek: 5, haltung: 'sitzt', ende: { flag: 'bahnprobe-ruhe' } },
    { id: 'bahnprobe-anstehen', name: 'Anstehen', form: 'anstehen', schlange: 'bahnprobe-reihe', min: 3 },
  ],
  figuren: [0, 1, 2].map(i => ({ id: `bahnprobe-gast-${i}`, name: 'Gast', look: { kurz: false }, tag: [{ von: '05:30', schlange: 'bahnprobe-reihe', tut: 'steht an' }] })),
  schlangen: { 'bahnprobe-reihe': { kopf: { karte: 'park-giesshalle', at: [14.5, 33.5] }, richtung: [1, 0], ab: ['23:00', '23:30'], takt: 3, laenge: 12, platz: (i, gast) => [30 + i - gast, 34.5] } },
  sammlungen: [{ id: 'bahnprobe-album', name: 'Probealbum', eintraege: [{ id: 'eins', name: 'Eins', male: (cv, k) => { cv.wer = Object.keys(k.s.alben['bahnprobe-album']); } }, { id: 'zwei', name: 'Zwei', male: () => {} }] }] });

test('weit: Die Aktivität ist fertig, wenn sie es sagt, nicht wenn die Uhr es sagt', () => {
  const T = testWelt(); T.view('park', 280, 420, 2); weit = 0.4; bekam = 0;
  T.welt.starteAkt('bahnprobe-fahrt');
  assert.equal(T.welt.blatt.form, 'fahrt'); assert.equal(T.welt.blatt.ab, 'Zum Ausstieg');
  for (let i = 0; i < 5; i++) { T.e.t += 5000; T.welt.takt(16); }
  assert.ok(bekam >= 25_000, `bekommt die vergangene Zeit (${bekam} ms)`);
  assert.ok(T.welt.akt, 'steht noch nach der fünffachen Zeit'); assert.ok(!T.e.save.flags['bahnprobe-da']);
  weit = 1; T.vor(0.1);
  assert.ok(!T.welt.akt); assert.ok(T.e.save.flags['bahnprobe-da']);
});
test('quer: Die Fahrt geht auf der nächsten Karte weiter, alles andere endet dort', () => {
  const T = testWelt(); T.view('park', 280, 420, 2); weit = 0.4;
  T.welt.starteAkt('bahnprobe-fahrt'); const lauf = T.welt.akt;
  bekam = 0; T.view('park-giesshalle', 20, 30, 2);
  assert.equal(T.welt.akt, lauf); assert.equal(T.welt.blatt?.art, 'akt', 'ihr Blatt ist wieder offen');
  assert.equal(T.welt.blatt.form, 'fahrt'); T.vor(0.5); assert.ok(bekam > 0, 'und drüben läuft ihre Zeit weiter'); assert.equal(T.welt.akt, lauf);
  weit = 1; T.vor(0.1); assert.ok(T.e.save.flags['bahnprobe-da']);
  T.welt.starteAkt('bahnprobe-ruhe'); assert.ok(T.welt.akt);
  T.view('park', 280, 420, 2); assert.ok(!T.welt.akt); assert.ok(!T.e.save.flags['bahnprobe-ruhe']);
});
test('eintrag.male: Das Album reicht den Maler nur für Eingeklebtes weiter', () => {
  const T = testWelt(); T.view('park', 280, 420, 1);
  T.welt.tun({ wirkung: { sammle: { 'bahnprobe-album': 'eins' } } }); T.welt.album('bahnprobe-album');
  const [a, b] = T.welt.blatt.eintraege, cv = {};
  assert.equal(b.male, null); a.male(cv); assert.deepEqual(cv.wer, ['eins']);
});
test('unit.versteckt: Wen eine Bildschicht selbst zeichnet, den malt der Rahmen nicht noch einmal', () => {
  const T = testWelt(), v = T.view('park', 280, 420, 3); let n = 0;
  const g = Object.assign(fakeG(), { save: () => { n++; } }), male = () => { n = 0; v.ebene.male('oben', g, { x0: 270, y0: 410, x1: 290, y1: 430 }, 0); return n; }, alle = male();
  v.st.units[1].versteckt = true; assert.equal(male(), alle - alle / 3);
});
test('quer: Ein Tipp auf ein anderes Gesicht reißt die Fahrt nicht auseinander, eine Reise beginnt erst danach; wer allein unterwegs ist, kommt vorher dazu', () => {
  const T = testWelt(); T.view('park', 280, 420, 3); weit = 0.4;
  T.welt.waehleWer(1); assert.ok(T.e.gesagt.some(t => /geht jetzt allein los/.test(t)), 'vor der Fahrt geht das');
  T.welt.starteAkt('bahnprobe-fahrt'); const lauf = T.welt.akt; assert.ok(lauf, 'die Fahrt beginnt'); assert.equal(T.welt.kontext().gerade().length, 1, 'mit allen zusammen');
  for (const i of [0, 1, 2]) { T.welt.waehleWer(i); assert.equal(T.welt.akt, lauf); assert.equal(T.welt.blatt.form, 'fahrt'); assert.equal(T.welt.kontext().gerade().length, 1); }
  assert.ok(T.e.gesagt.some(t => /Erst ankommen/.test(t)));
  T.welt.tun({ geh: 'park-giesshalle' }); assert.equal(T.welt.akt, lauf);
  weit = 1; T.vor(0.1); assert.ok(T.e.save.flags['bahnprobe-da']); T.welt.waehleWer(1); assert.equal(T.welt.kontext().gerade().length, 2, 'danach geht wieder jeder seinen Weg');
});
test('darfAb: Solange die Aktivität Nein sagt, beendet ihr Knopf sie nicht und sie sagt, warum', () => {
  const T = testWelt(); T.view('park', 280, 420, 2); weit = 0.4; darf = false; T.welt.starteAkt('bahnprobe-fahrt');
  T.welt.aktKnopf('ab'); assert.ok(T.welt.akt); assert.ok(T.e.gesagt.includes('Der Bügel bleibt zu.')); darf = true; T.welt.aktKnopf('ab'); assert.ok(!T.welt.akt);
});
test('schlange.platz: Steht die Gruppe an, sagt die Schlange selbst, wo sie und ihre Nachbarn stehen; vorher und nachher gelten die Plätze am Kopf', () => {
  const T = testWelt(), v = T.view('park-giesshalle', 20, 30, 1); T.vor(1); const wo = () => [0, 1, 2].map(i => figurStand(T.welt.figuren, figur(T.welt.figuren, `bahnprobe-gast-${i}`), T.welt.lage)).map(p => [Math.round(p.x * 10) / 10, p.y]), vorher = wo();
  assert.ok(vorher.every(p => p[0] < 20), JSON.stringify(vorher));
  T.welt.starteAkt('bahnprobe-anstehen'); T.vor(1); assert.equal(T.welt.akt.vorne, 3); const u = v.st.units[0]; assert.deepEqual([u.x, u.y], [30, 34.5], 'genau dort'); assert.deepEqual(wo(), [[27, 34.5], [28, 34.5], [29, 34.5]], 'die drei davor stehen auch davor');
  T.welt.aktKnopf('ab'); T.vor(1); assert.deepEqual(wo(), vorher);
});
// js/quest/view.js läuft nur im Browser: Was hier zählt, holt der Test aus der Quelle und führt es aus (wie test/ibiza-welt/ansicht.test.mjs)
const VIEW = readFileSync(new URL('../../js/quest/view.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n'), hol = re => { const m = re.exec(VIEW); assert.ok(m, String(re)); return m[0]; }, lauf = (quelle, env) => new Function('env', `with (env) { ${quelle} }`)(env);
test('blick().zoom: Die Ansicht zieht auf, solange die Bildschicht es will, und geht danach auf den eigenen Ausschnitt zurück', () => {
  let q = { x: 50, y: 50, zoom: 0.5 }; const env = { follow: true, sel: [0], welt: { blick: () => q }, blickpunkt: () => ({ x: 50, y: 50 }), pos: u => u, traegtLast: () => null, st: { units: [{ x: 50, y: 50 }], w: 400, h: 400 }, vw: 412, vh: 780, zoom: 1.2, vorZoom: 0, TILE: 32, frameDt: 16, cam: { x: 1600, y: 1600 }, clamp: (v, a, b) => Math.max(a, Math.min(b, v)) };
  const kamera = hol(/function camera\(\) \{[\s\S]*?\n  \}\n/), n = k => { for (let i = 0; i < k; i++) lauf(`${kamera} camera();`, env); };
  n(20); assert.ok(env.zoom < 1.2 && env.zoom > 0.5, 'weich, nicht auf einen Schlag'); n(300); assert.ok(Math.abs(env.zoom - 0.5) < 0.01); q = null; n(400); assert.equal(env.zoom, 1.2); assert.equal(env.vorZoom, 0);
});
test('unit.versteckt und blick().ohneSchilder: die Ansicht zeichnet weder die Figur noch die Raumnamen', () => {
  const da = [], env = { st: { units: [{ i: 0, versteckt: true }, { i: 1 }], mission: { labels: [[1, 2, 'Eisbar']] } }, upos: u => { da.push(u.i); throw new Error('halt'); } };
  assert.throws(() => lauf(`${hol(/function drawUnits\(\) \{[\s\S]*?\n  \}\n/)} drawUnits();`, env), /halt/); assert.deepEqual(da, [1]);
  const schilder = blick => { const l = []; lauf(hol(/if \(zoom >= 0\.45[^\n]*?PAPER, 12\);/), { zoom: 1, st: env.st, welt: { blick: () => blick }, TILE: 32, PAPER: '', label: (x, y, t) => l.push(t) }); return l; };
  assert.deepEqual(schilder(null), ['Eisbar']); assert.deepEqual(schilder({ x: 1, y: 1 }), ['Eisbar']); assert.deepEqual(schilder({ x: 1, y: 1, ohneSchilder: true }), []);
});
