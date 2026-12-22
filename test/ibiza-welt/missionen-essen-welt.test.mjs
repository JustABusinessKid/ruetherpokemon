// Missionsgruppe „essen“ in der Welt: Startbedingungen, Start, Buchung, Merker, die Kette der drei Abschnitte, Folge für die Welt
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { missionOffen, kontext, gilt, REG } from '../../js/ibiza/index.js';
import { stelle, lage } from '../../js/ibiza/uhr.js';
import essen from '../../js/ibiza/missionen/essen.js';

const neu = (zeit, wetter = 'schoen') => { const T = testWelt({ wetter, team: ['christian', 'hildegard', 'viktor'] }); T.view('out', 60, 60); stelle({ zeit }, T.e.t); T.welt.takt(16); return T; };
const offen = (T, id) => missionOffen(id, kontext(T.welt.stand, lage(T.e.t)));
const sieg = { result: 'success' };

test('Startbedingungen: Buffet ab 16 Uhr und trocken, Bier zwischen 1 und 7, Hose ab 18 Uhr; sonst sagt die Sperre, warum', () => {
  for (const [id, ja, nein] of [['missionen-buffet', '17:00', '10:00'], ['missionen-bier', '06:00', '12:00'], ['missionen-hose-karte', '19:00', '12:00']]) {
    assert.ok(offen(neu(ja), id).ok, `${id} um ${ja}`); const zu = offen(neu(nein), id); assert.equal(zu.ok, false, `${id} um ${nein}`); assert.ok(zu.grund.length > 20);
  }
  assert.equal(offen(neu('17:00', 'regen'), 'missionen-buffet').ok, false, 'bei Regen steht kein Nachtisch draußen');
});

test('Start aus der Welt: Antippen öffnet das Blatt, Los startet die Mission mit ihrem Rüther', () => {
  const T = neu('17:00'); T.welt.tun({ mission: 'missionen-buffet' }); assert.equal(T.welt.blatt.art, 'mission'); assert.ok(T.welt.blatt.ok);
  T.welt.missionLos(); assert.equal(T.e.missionen[0].mission, 'iw-buffet');
});

test('Die Hose ist eine Kette: jeder Abschnitt öffnet den nächsten, bucht 1.000 + 1.000 + 2.000 und stellt die Gruppe an dessen Anfang', () => {
  const T = neu('19:00'), ids = ['missionen-hose-karte', 'missionen-hose-flur', 'missionen-hose'], sats = T.e.sats;
  assert.equal(offen(T, ids[1]).ok, false); assert.equal(offen(T, ids[2]).ok, false);
  T.view('out', 60, 60).ebene.verlaesst(); // wie im Spiel: Während der Mission ist keine Welt im Bild
  T.welt.missionEnde(ids[0], sieg); assert.equal(T.e.versetzt.at(-1).karte, 'wing-3000'); assert.ok(offen(T, ids[1]).ok);
  T.welt.missionEnde(ids[1], sieg); assert.equal(T.e.versetzt.at(-1).karte, 'out'); assert.ok(Math.hypot(T.e.versetzt.at(-1).x - 74, T.e.versetzt.at(-1).y - 117) < 3);
  T.welt.missionEnde(ids[2], sieg); const z = T.e.versetzt.at(-1); assert.ok(z.x > 110 && z.y < 62, `steht am Il Palazzo (${z.x}, ${z.y})`);
  assert.equal(T.e.sats - sats, 4000); assert.ok(T.welt.stand.flags['missionen-hose']); assert.ok(T.welt.stand.ruf.personal > 0);
});

test('Buchung: erster Erfolg 4.000, danach 400, Fehlschlag nichts; Merker, Ruf und Tagebuch bleiben in der Welt', () => {
  for (const [id, kreis] of [['missionen-buffet', 'familie'], ['missionen-bier', 'englaender']]) {
    const T = neu('17:00'), s0 = T.e.sats;
    assert.equal(T.welt.missionEnde(id, { result: 'fail' }).ok, false); assert.equal(T.e.sats, s0); assert.ok(!T.welt.stand.flags[id]);
    T.welt.missionEnde(id, sieg); assert.equal(T.e.sats - s0, 4000); T.welt.missionEnde(id, sieg); assert.equal(T.e.sats - s0, 4400);
    assert.equal(T.welt.stand.flags[id], true); assert.ok(T.welt.stand.ruf[kreis] > 0);
    assert.ok(JSON.stringify(T.welt.stand).includes(REG.starts.get(id).tagebuch), 'steht im Tagebuch');
  }
});

test('Die Welt reagiert danach: Platte, Aushang und Krug gibt es erst nach der Mission, sie wirken einmal am Tag', () => {
  const T = neu('17:00'), sprich = id => { T.welt.zu(); T.welt.punkt(id); };
  for (const [id, flag] of [['missionen-nachtischplatte', 'missionen-buffet'], ['missionen-kniefoto', 'missionen-hose'], ['missionen-stammkrug', 'missionen-bier']]) {
    const p = essen.punkte.find(q => q.id === id), k = () => kontext(T.welt.stand, lage(T.e.t));
    T.welt.stand.flags = {}; assert.equal(gilt(p.wenn, k()), false, `${id} vorher`); T.welt.stand.flags = { [flag]: true, 'missionen-hose-karte': true }; assert.equal(gilt(p.wenn, k()), true, `${id} nachher`);
    if (id === 'missionen-stammkrug') T.view('xtra-time', 5.5, 7.5);
    const laune = T.welt.stand.werte.laune; sprich(id); assert.ok(T.welt.stand.werte.laune > laune, `${id} wirkt`); const l2 = T.welt.stand.werte.laune; sprich(id); assert.ok(T.welt.stand.werte.laune <= l2 + 0.01, `${id} wirkt nur einmal am Tag`);
  }
  assert.ok(T.welt.stand.tasche.dosenbier >= 1, 'eine Dose für unterwegs');
});
