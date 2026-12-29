// Park-App: Seiten, Zeitfenster, Einlass, Chat. Mit laufender Simulation, ohne sie und bei einer stehenden Bahn
import test from 'node:test';
import assert from 'node:assert/strict';
import { los } from './parkapp-hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import { setSimulation, park, stoerfaelle } from '../../js/park/simwelt.js';
import { BAHNEN, LOKALE, clean, bahnLage, uhr } from '../../js/park/parkapp/daten.js';
import { NAMEN, zeichen, code } from '../../js/park/parkapp/zeichen.js';
import { heute, VORRAT } from '../../js/park/parkapp/chat.js';

const SEITEN = ['start', 'zeiten', 'bahn', 'tickets', 'essen', 'lokal', 'tisch', 'schatz', 'fotos', 'foto', 'chat', 'rechnung'];
test('Jede Seite zeichnet sich, mit Simulation, ohne sie und nachts', () => {
  for (const [name, mit, zeit] of [['mit', 1, '11:00'], ['ohne', 0, '11:00'], ['nachts', 1, '03:00'], ['früh', 1, '06:00']]) {
    if (!mit) setSimulation(null);
    const T = los({ zeit });
    for (const s of SEITEN) { const h = T.app(s); assert.equal(T.welt.blatt.seite, s, `${name}: ${s}`); assert.match(h, /pw-parkapp-kopf/); }
    for (const b of BAHNEN) T.app('bahn', { bahn: b.id }); for (const l of LOKALE) T.app('lokal', { lokal: l.id });
    if (!mit) setSimulation();
  }
  for (const n of NAMEN) assert.match(zeichen(n), /<svg/); assert.match(code('x'), /<rect/);
});
test('Live-Wartezeiten: 14 Bahnen, Zahlen aus der Simulation, sortierbar', () => {
  const T = los({ zeit: '13:00' }); T.app('zeiten'); const z = T.welt.blatt.zeilen;
  assert.equal(z.length, 14); assert.ok(z.filter(q => q.offen && q.min != null).length >= 8, JSON.stringify(z.map(q => [q.id, q.offen, q.min])));
  T.tu('nach', 'kurz'); const s = T.welt.blatt.zeilen.filter(q => q.offen && q.min != null).map(q => q.min); assert.deepEqual(s, [...s].sort((a, b) => a - b)); T.bild();
  T.tu('bahn', 'inka'); assert.equal(T.welt.blatt.titel, 'Die Rache der Inka'); assert.ok(T.welt.blatt.slots.length); assert.equal(T.welt.blatt.min, z.find(q => q.id === 'inka').min, 'dieselbe Zahl wie in der Liste'); T.bild();
});
test('Zeitfenster: buchen, Nachricht zehn Minuten vorher, goldene Spur, am App-Einlass einlösen', () => {
  const T = los(); T.app('bahn', { bahn: 'inka' }); const um = T.welt.blatt.slots[1].um; T.tu('fenster', um);
  assert.equal(T.st().fenster.length, 1); assert.equal(T.welt.blatt.fenster.um, uhr(um)); assert.match(T.bild(), /Euer Zeitfenster/);
  T.welt.zu(); assert.equal(T.welt.stand.flags['ziel-ort'], undefined);
  T.vor(um - 11 - T.welt.lage.min); assert.ok(!T.e.gesagt.some(t => /euer Zeitfenster beginnt/.test(t))); T.vor(2);
  assert.ok(T.e.gesagt.some(t => /Inka, euer Zeitfenster beginnt um/.test(t)), T.e.gesagt.join(' | ')); assert.equal(T.welt.stand.flags['ziel-ort'], 'park-inka-station.eingang');
  T.hin('park-inka-station.eingang'); let b = T.rede('parkapp-einlass-inka'); assert.match(b.text, /um .* Uhr dran/, 'zu früh');
  T.vor(um + 2 - T.welt.lage.min); b = T.rede('parkapp-einlass-inka'); assert.match(b.text, /alles grün/); T.sag('Einsteigen'); T.welt.weiter?.();
  assert.equal(T.st().fenster.length, 0); assert.equal(T.welt.stand.zaehler['parkapp-eingeloest'], 1); assert.ok(T.welt.akt || T.welt.stand.zaehler['akt:parkapp-inka-fahrt'], 'die Fahrt läuft');
});
test('Zeitfenster: höchstens drei, abgeben, verfallen; steht die Bahn, rückt es mit und wird nach 20 Minuten neu vergeben', () => {
  const T = los(); for (const [i, id] of ['dive', 'mlc', 'turm', 'inka'].entries()) { T.app('bahn', { bahn: id }); const p = T.welt.blatt.slots; if (i < 3) T.tu('fenster', p[5].um); else { assert.equal(T.welt.blatt.voll, true); T.tu('fenster', p[5]?.um ?? 800); } }
  assert.equal(T.st().fenster.length, 3); T.app('bahn', { bahn: 'turm' }); T.tu('storno', `f${T.st().fenster.find(f => f.bahn === 'turm').nr}`); assert.equal(T.st().fenster.length, 2);
  const T2 = los(); T2.app('bahn', { bahn: 'eis' }); const um = T2.welt.blatt.slots[0].um; T2.tu('fenster', um); T2.welt.zu(); T2.vor(um + 17 - T2.welt.lage.min);
  assert.equal(T2.st().fenster.length, 0); assert.ok(T2.e.gesagt.some(t => /verfallen/.test(t))); assert.ok(T2.st().chat.length);
});
test('Stehende Bahn: der Einlass sagt es, das Fenster wandert zu einer anderen', () => {
  const T = los(), k = () => T.welt.kontext(); T.app('bahn', { bahn: 'inka' }); const um = T.welt.blatt.slots[0].um; T.tu('fenster', um); T.welt.zu(); T.vor(um - 9 - T.welt.lage.min);
  const b = BAHNEN.find(q => q.id === 'inka'); assert.ok(bahnLage(k(), b).offen);
  K.installPaket({ id: 'stoppprobe', ereignisse: [{ id: 'stoppprobe-stopp-inka', name: 'Stopp', um: uhr(T.welt.lage.min), dauer: 40 }] }); T.vor(1);
  assert.equal(bahnLage(k(), b).offen, false); assert.ok(T.e.gesagt.some(t => /rückt mit/.test(t))); assert.equal(T.st().fenster[0].bahn, 'inka'); for (let i = 0; i < 24; i++) T.vor(1);
  assert.equal(T.st().fenster.length, 1); assert.notEqual(T.st().fenster[0].bahn, 'inka'); assert.ok(T.e.gesagt.some(t => /steht noch immer. Ihr habt jetzt/.test(t)));
});
test('Störfälle der Simulation: jede Seite steht, der Parkfunk meldet jeden einmal im Chat, die geschlossene Bahn nennt ihren Grund', () => {
  for (const ablauf of ['kind', 'bahn', 'medizin', 'gewitter', 'strom', 'rohrbruch', 'kaelte', 'gasse', 'raeumung']) {
    const T = los({ zeit: '13:00' }), k = () => T.welt.kontext(); assert.ok(park(k()).befehl('sicherheit', { art: 'ausloesen', ablauf }).ok, ablauf); for (let i = 0; i < 4; i++) T.vor(1);
    assert.ok(stoerfaelle(k()).length, ablauf); const funk = () => T.st().chat.filter(c => c.wer === 'park').length; assert.ok(funk() >= 1, `${ablauf}: kein Funk`); const n = funk(), l = stoerfaelle(k()).length; T.vor(1); assert.ok(funk() - n <= Math.max(0, stoerfaelle(k()).length - l), `${ablauf}: doppelt gemeldet`);
    for (const s of SEITEN) T.app(s); T.app('bahn', { bahn: 'mlc' }); T.app('lokal', { lokal: 'kesselhaus' });
  }
  const T = los({ zeit: '13:00' }); T.app('bahn', { bahn: 'mlc' }); T.tu('fenster', T.welt.blatt.slots[0].um); assert.ok(park(T.welt.kontext()).befehl('bahnen', { art: 'schliessen', bahn: 'Volldampf' }).ok); for (let i = 0; i < 40; i++) T.vor(1);
  assert.match(T.app('bahn', { bahn: 'mlc' }), /pw-parkapp-voll/); assert.ok(T.e.gesagt.some(t => /Volldampf steht gerade/.test(t))); assert.ok(!T.st().fenster.some(f => f.bahn === 'mlc')); assert.match(T.rede('parkapp-einlass-mlc').text, /App/);
});
test('Familienchat: Fragen des Tages kommen, sind für beide gleich, Antworten wirken, ungelesen zählt', () => {
  assert.deepEqual(heute(17), heute(17)); assert.notDeepEqual(heute(17).map(x => x.q.id), heute(18).map(x => x.q.id));
  for (const q of VORRAT) for (const o of q.wahl) { assert.ok(o.dann[0] && o.dann[1]); K.pruefeWirkung?.(o.wirkung); }
  const T = los({ zeit: '09:00' }); T.vor(1); for (let i = 0; i < 600 && T.st().chat.filter(c => c.wahl).length < 3; i++) T.vor(1);
  assert.ok(T.st().neu > 0); const f = T.st().chat.findLast(c => c.wahl); T.app('chat'); assert.equal(T.st().neu, 0, 'gelesen');
  const vor = T.st().chat.length; T.tu('antwort', `${f.nr}:0`); assert.equal(T.st().chat.length, vor + 2); assert.equal(T.st().chat.at(-2).wer, 'ich'); T.tu('antwort', `${f.nr}:0`); assert.equal(T.st().chat.length, vor + 2, 'zweimal antworten geht nicht'); T.bild();
});
test('Alle Antworten im Chat wirken, auch die mit Essen', () => {
  for (const q of VORRAT) for (const [i] of q.wahl.entries()) { const T = los({ zeit: '11:40' }); T.st().chat.push({ nr: 900, wer: q.wer, text: 'x', tag: T.welt.lage.tag, min: 700, foto: 0, wahl: q.id }); T.app('chat'); T.tu('antwort', `900:${i}`); assert.equal(T.st().chat.at(-1).text, q.wahl[i].dann[1], q.id); if (q.id === 'essen' && i === 1) { assert.equal(T.st().best.length, 1, 'Hildegard hat bestellt'); assert.equal(T.st().rechnung.length, 0, 'auf ihre Kosten'); } }
});
test('Stand: Unsinn wird geputzt, Gutes bleibt', () => {
  assert.deepEqual(clean(undefined), clean({})); const T = los(); T.app('bahn', { bahn: 'inka' }); T.tu('fenster', T.welt.blatt.slots[2].um); const s = JSON.parse(JSON.stringify(T.st()));
  assert.deepEqual(clean(s), s); assert.deepEqual(clean(clean(s)), clean(s));
  const m = clean({ fenster: [{ bahn: 'nix' }, 5, null], best: 'x', tisch: { lokal: 'kesselhaus' }, karte: { art: 'gold' }, chat: [{ wer: 'fremd', text: '<b>' }], neu: -4, flug: { karte: 3 } }); assert.deepEqual(m, clean({}));
});
