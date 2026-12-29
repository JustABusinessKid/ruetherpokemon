// Ergänzungen des Rahmens für die Fahrgeschäfte: aktivitaet.quer (überlebt den Kartenwechsel), aktivitaet.weit (sagt selbst, wie weit sie ist),
// aktivitaet.abKnopf und eintrag.male. Gebaut für das Paket bahnen, benutzbar für jedes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeG, testWelt } from './hilfe.mjs';
import { installPaket } from '../../js/ibiza/kern.js';

let weit = 0, bekam = 0;
installPaket({ id: 'bahnprobe',
  aktivitaeten: [
    { id: 'bahnprobe-fahrt', name: 'Probefahrt', form: 'dauer', min: 1, sek: 5, quer: true, abKnopf: 'Zum Ausstieg', haltung: 'schwimmt', weit: (k, ms) => { bekam += ms; return weit; }, ende: { flag: 'bahnprobe-da' } },
    { id: 'bahnprobe-ruhe', name: 'Ruhe', form: 'dauer', min: 1, sek: 5, haltung: 'sitzt', ende: { flag: 'bahnprobe-ruhe' } },
  ],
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
  T.view('park-giesshalle', 20, 30, 2);
  assert.equal(T.welt.akt, lauf); assert.equal(T.welt.blatt?.art, 'akt', 'ihr Blatt ist wieder offen');
  assert.equal(T.welt.betritt ? 'da' : 'fehlt', 'da');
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
