// August 2027 „Playa Rüther“: Fenster und Nachfrist, was wann zu sehen ist, Kopf des Event-Screens, Etappen, Erfolge, Safe, Konto der Welt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import { EXT, skinClass } from '../../js/ext.js';
import { setClock } from '../../js/clock.js';
import { RUETHERS } from '../../js/data.js';
import { emptySaveV3, catchReward, migrate } from '../../js/progress.js';
import { ABENTEUER, ETAPPEN, clean, stand, kopf } from '../../js/jahr/m08-ibiza/urlaub.js';
import { deko } from '../../js/jahr/m08-ibiza/welt.js';
import { pruefeB, datei } from './hilfe.mjs';

const ID = 'm08-ibiza', M = J.monat(ID), POS = { lat: 51.06, lon: 6.87 };
const at = s => setClock(new Date(s));
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
function env(save) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(t), busy: () => false, online: { postEvent: (k, t) => log.push(`feed:${t}`) }, pos: () => POS, kurs: () => null });
  return log;
}
const urlaub = (x = {}) => ({ ort: { karte: 'out', x: 60, y: 60 }, einmal: { 'ankunft-da': 1e9, 'ankunft-fertig': 1e9 }, missionen: {}, alben: {}, buch: [], flags: {}, pakete: { weltlauf: { tage: 3 } }, ...x });
const fertig = (...n) => Object.fromEntries(n.map(a => [`missionen-${a}`, { n: 1, done: true }]));
const funde = n => ({ 'entdecken-fotos': Object.fromEntries(Array.from({ length: n }, (_, i) => [`f${i}`, 1])) });
const eintrag = save => J.schau(save).find(e => e.m.id === ID) || null;

test('Gemeinsame Prüfungen; keine Arena, keine Missionsliste; Bilder und Overlays je Rüther da', () => {
  pruefeB(ID);
  assert.deepEqual([M.b.arenas, M.a.events, M.b.nach, M.from, M.to], [undefined, undefined, 3, '2027-08-01', '2027-08-31']);
  const css = readFileSync(new URL('../../css/jahr/m08-ibiza.css', import.meta.url), 'utf8');
  for (const r of RUETHERS) { assert.ok(datei(`art/jahr/m08-ibiza/skin-${r.id}.png`)); assert.ok(css.includes(`.x-ibiza-${r.id}::before`)); }
  for (const n of ['icon-poolbar', 'icon-wohnrecht', 'deko-liege', 'deko-schirm', 'deko-hut']) assert.ok(datei(`art/jahr/m08-ibiza/${n}.png`), n);
  assert.equal(skinClass('ibiza', 'micha'), ' x-skin x-ibiza x-ibiza-micha');
});

test('Fenster: davor und danach nichts, im August alles, in der Nachfrist nur der Weg in die Welt, neben dem September', () => {
  const save = fresh(); env(save);
  const sicht = () => [!!eintrag(save), J.weltZiel()?.id || null, EXT.shop(save).some(i => i.jahr === ID), EXT.stop()?.name === 'Poolbar', J.spawnRules().skins.some(k => k.id === 'ibiza'), J.deco(POS).some(d => d.jahr === ID), J.look().ids.includes(ID), EXT.dexRows(save).some(r => r.id === 'ibiza'), EXT.achievements().filter(a => a.id.startsWith('m08-')).length];
  const nix = [false, null, false, false, false, false, false, false];
  at('2027-07-31T23:59'); assert.deepEqual(sicht(), [...nix, 0]);
  for (const t of ['2027-08-01T00:00', '2027-08-15T12:00']) { at(t); assert.deepEqual(sicht(), [true, 'm08-playa', true, true, true, true, true, true, 9], t); }
  at('2027-08-31T23:59'); assert.deepEqual(sicht(), [true, 'm08-playa', true, true, true, true, true, true, 10], 'am 31.8. ist „Abgereist“ zu sehen');
  for (const t of ['2027-09-01T00:00', '2027-09-03T23:59']) {
    at(t); assert.deepEqual(sicht(), [true, 'm08-playa', false, false, false, false, false, false, 10], t);
    assert.deepEqual(J.schau(save).map(e => [e.m.id, e.nach, e.bis]), [['m09-mosel', false, null], [ID, true, '2027-09-03']]);
    assert.equal(eintrag(save).kopf.title, 'Abreise');
  }
  at('2027-09-04T00:00'); assert.deepEqual(sicht(), [...nix, 10], 'Erfolge bleiben wie bei jedem Monat');
  assert.deepEqual(J.schau(save).map(e => e.m.id), ['m09-mosel']);
  catchReward(save, 'viktor', 'normal', 6, 'ibiza');
  assert.deepEqual(EXT.dexRows(save).find(r => r.id === 'ibiza').has, ['viktor'], 'die Dex-Zeile bleibt, sobald eine gefangen ist');
  assert.equal(migrate(JSON.parse(JSON.stringify(save))).box.at(-1).skin, 'ibiza');
  setClock(null);
});

test('Kopf des Event-Screens: Urlaubstag, Sammlungen, Neues, Wetter, Heimflug; nennt keine Mission; hält jeden Stand aus', () => {
  at('2027-08-15T20:00');
  const z = J.zeit(M), text = k => JSON.stringify(k), leer = kopf(z, null, null);
  assert.equal(leer.title, 'Einmal alles inklusive');
  assert.deepEqual(leer.zeilen.map(x => x[0]), ['Wetter', 'Heimflug']);
  const w = urlaub({ missionen: fertig('buffet', 'hose'), alben: { ...funde(12), 'gastro-buffet': { a: 1, b: 1, c: 1 } }, buch: [{ tag: 1, min: 1, text: 'Sonnenbrand am Knie.' }] });
  const k = kopf(z, w, { alben: { 'entdecken-fotos': ['Fotoalbum', 180], 'gastro-buffet': ['Buffet-Pass', 15] }, vorher: { funde: 10, abenteuer: 1 }, lohn: { eingecheckt: true } }), zeile = Object.fromEntries(k.zeilen);
  assert.equal(k.title, 'Urlaubstag 3');
  assert.deepEqual([zeile.Erlebt, zeile.Gesammelt, zeile['Am vollsten'], zeile.Neu, zeile.Tagebuch, zeile.Heimflug], ['2 Abenteuer', '15 Entdeckungen in 2 Sammlungen', 'Buffet-Pass, 3 von 15', '1 Abenteuer, 5 Entdeckungen beim letzten Besuch', '„Sonnenbrand am Knie.“', 'Am 31.8.']);
  for (const x of [leer, k]) assert.doesNotMatch(text(x), /Buffet um sechs|Liegen-Krieg|Masterclass|Rafting|Strandverkauf|Unlimited|Nach Hause kommen/, 'keine Missionsliste, kein Finale vor dem Termin');
  at('2027-08-31T09:00'); assert.match(text(kopf(J.zeit(M), w, null)), /Nach Hause kommen/);
  for (const mist of ['x', 7, [], {}, { alben: 'x', missionen: [1], einmal: null, buch: [null], pakete: { weltlauf: { tage: 'x' } } }]) assert.ok(kopf(J.zeit(M), mist, mist).title, String(mist));
  // jede Lage hat einen Satz
  for (const tage of [1, 2, 3, 4, 6, 7, 8, 14, 15, 400]) assert.ok(kopf(z, urlaub({ pakete: { weltlauf: { tage } } }), null).text.length > 20);
  setClock(null);
});

test('Etappen: jede genau einmal, Ibiza-Rüther als Belohnung, legendärer nach Wahl für die Abreise; im Takt, auch nach einem Neustart', () => {
  let save = fresh(), log = env(save); at('2027-08-20T12:00');
  J.tick(); assert.deepEqual([save.jahr?.[ID], log], [undefined, []], 'nie geflogen: der Stand bleibt unberührt');
  save.ibiza = urlaub(); J.tick(); J.tick();
  assert.deepEqual([save.items.supercoin, save.jahr[ID].sys.lohn], [2, { eingecheckt: true }]);
  const box = save.box.length;
  save.ibiza.missionen = fertig('buffet', 'bier', 'sauna'); J.tick(); J.tick();
  assert.deepEqual([save.box.length, save.box.at(-1).skin, save.box.at(-1).rarity], [box + 1, 'ibiza', 'episch']);
  save.ibiza.missionen = fertig(...ABENTEUER, 'abreise-4'); save.ibiza.alben = funde(200); J.tick();
  save = migrate(JSON.parse(JSON.stringify(save))); log = env(save); J.tick(); J.tick();
  assert.deepEqual(Object.keys(save.jahr[ID].sys.lohn).sort(), ETAPPEN.map(e => e.id).sort());
  assert.deepEqual(save.jahr[ID].picks.map(p => [p.rarity, p.skin]), [['episch', 'ibiza'], ['legendaer', 'ibiza']]);
  assert.deepEqual([save.items.supercoin, save.box.length, log], [5, box + 2, []], 'nach dem Laden zahlt nichts doppelt');
  setClock(null);
});

test('Erfolge: die sechs aus dem Plan und vier weitere, am Stand der Welt; kaputter Stand wirft nicht', () => {
  at('2027-09-02T12:00'); env(fresh());
  const da = w => { const s = fresh(); if (w !== undefined) s.ibiza = w; J.checkAchievements(s, 1); return Object.keys(s.achievements).filter(a => a.startsWith('m08-')).sort(); };
  assert.deepEqual(M.b.achievements.map(a => a.name), ['Pünktlich am Buffet', 'Liegen-Profi', 'Lange Hose', 'Ungeduscht in der Sauna', 'Land unter', 'Abgereist', 'Lobby-Cup', 'Einmal alles', 'Diaabend', 'Handtuch-Zoo']);
  for (const w of [undefined, null, 'x', { missionen: 'x', alben: 3 }]) assert.deepEqual(da(w), []);
  assert.deepEqual(da(urlaub({ missionen: fertig('hose-karte', 'hose-flur') })), [], 'zwei von drei Abschnitten sind noch keine lange Hose');
  const n = (p, k) => Object.fromEntries(Array.from({ length: k }, (_, i) => [`${p}${i}`, 1]));
  assert.equal(da(urlaub({ missionen: fertig('buffet', 'liegenkrieg', 'hose', 'sauna', 'landunter', 'rafting', 'abreise-4'), alben: { ...funde(60), 'gastro-buffet': n('b', 15), 'zimmer-tiere': n('t', 10) } })).length, 10);
  setClock(null);
});

test('Shop: Ferienwohnrecht einmal, fester Witz, kein zweiter Kauf', () => {
  const save = fresh(); env(save); at('2027-08-05T12:00');
  assert.equal(J.buyShop(save, 'm08-wohnrecht', 1).ok, true);
  assert.deepEqual([save.sats, save.items.supercoin, J.buyShop(save, 'm08-wohnrecht', 1).ok, EXT.shop(save).find(i => i.id === 'm08-wohnrecht').off], [5001, 1, false, 'Unterschrieben']);
  setClock(null);
});

test('Safe im Zimmer: bleibt im Fenster und in der Nachfrist liegen, danach kommt er einmal per Post, ohne Sats-Faktor', () => {
  const save = fresh(); let log = env(save);
  save.ibiza = urlaub({ flags: { 'zimmer-safe': 2500 } }); save.jahr = { [ID]: { sys: { lohn: { eingecheckt: true } } } };
  for (const t of ['2027-08-20T12:00', '2027-09-03T12:00']) { at(t); J.tick(); assert.deepEqual([save.sats, save.ibiza.flags['zimmer-safe']], [10_000, 2500], t); }
  at('2027-09-04T08:00'); J.tick(); J.tick();
  assert.deepEqual([save.sats, save.ibiza.flags['zimmer-safe'], log.filter(x => /Zimmersafe/.test(x)).length], [12_500, 0, 1]);
  setClock(null);
});

test('Konto der Welt: Kein Sats-Faktor vermehrt etwas, auch nicht im Kreis (Safe, Pfand); Ausgaben nie unter null', () => {
  // dieselbe Rechnung wie persist() in js/app.js: Zuwachs seit „zuletzt gesehen“ mal Faktor (Geburtstag ×2)
  const save = { sats: 1000 }; let seen = 1000;
  const persist = () => { if (save.sats > seen) save.sats += save.sats - seen; seen = save.sats; };
  const K = J.weltKonto(() => save, d => { seen += d; });
  for (let i = 0; i < 50; i++) { K.take(500); persist(); K.add(500); persist(); }
  assert.deepEqual([save.sats, K.netto()], [1000, 0], '50-mal ein- und auszahlen bringt nichts');
  K.add(4000); persist(); assert.deepEqual([save.sats, K.netto(), K.netto()], [5000, 4000, 0]);
  save.sats += 100; persist(); assert.equal(save.sats, 5200, 'alles andere bekommt seinen Faktor wie immer');
  K.take(9999); assert.deepEqual([save.sats, seen, K.netto()], [0, 0, 0]);
  K.add(NaN); K.add(-5); K.take('x'); assert.equal(save.sats, 0);
  assert.match(readFileSync(new URL('../../js/app.js', import.meta.url), 'utf8'), /sats: konto,/);
});

test('Spielstand, Rangliste, Rückblick, Besuch: sauber und stabil', () => {
  const save = fresh(); env(save); at('2027-08-10T12:00');
  save.ibiza = urlaub({ alben: funde(7) });
  J.emit('welt', { rein: true, alben: [['entdecken-fotos', 'Fotoalbum', 180], ['BÖSE', 'x', 1], ['leer', 'x', 0]] });
  assert.deepEqual(save.jahr[ID].sys, { lohn: {}, alben: { 'entdecken-fotos': ['Fotoalbum', 180] }, vorher: { funde: 7, abenteuer: 0 }, funde: 7 });
  assert.deepEqual(clean(save.jahr[ID].sys), save.jahr[ID].sys);
  assert.deepEqual(J.syncFields().playa, 7);
  assert.deepEqual([M.b.online.sync.playa(7), M.b.online.sync.playa(-1), M.b.online.sync.playa('x'), M.b.online.sync.playa(1e9)], [7, null, null, null]);
  assert.equal(EXT.wrapped(save).find(k => k.id === 'm08-funde').value, 7);
  assert.equal(stand('x'), null);
  const d = deko(null, POS); assert.ok(d.length > 2 && d.length <= 25 && new Set(d.map(x => x.id)).size === d.length); assert.deepEqual(deko(null, null), []);
  setClock(null);
});
