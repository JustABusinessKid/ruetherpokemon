// Ostsee-Kur in Zingst (m05-zingst): das System. Spielstand (auch kaputte Stände) und „Stefan ruft: Heute Abend Küstenbengel?“,
// dauerhaft ab dem Start der Kur.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { RUETHERS } from '../../js/data.js';
import { emptySaveV3, catchReward, migrate } from '../../js/progress.js';
import { clean, RUF } from '../../js/jahr/m05-zingst/b/system.js';

const M = J.monat('m05-zingst');
const at = s => setClock(new Date(s));
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
// Umgebung wie die App sie setzt; antwort = was das nächste Popup liefert (Index des Knopfs)
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async o => { log.push(`popup:${o.title}`, `html:${o.html || ''}`); return log.antwort ?? null; }, sfx: n => log.push(`sfx:${n}`), haptic: () => {}, xp: () => {},
    open: id => log.push(`open:${id}`), back: () => log.push('back'), busy: () => false, online: null, pos: () => ({ lat: 51, lon: 7, real: true }), ...extra });
  return log;
}
const sys = save => save.jahr?.['m05-zingst']?.sys;
const ruhe = () => new Promise(r => setTimeout(r, 0));

test('Spielstand: frischer Stand, Grenzen, kaputte und bearbeitete Stände, übersteht Speichern und Laden', () => {
  const leer = { rufZ: 0, zusagen: 0 };
  for (const x of [null, undefined, 'x', 5, [], {}, { rufZ: 'oft', zusagen: NaN }]) assert.deepEqual(clean(x), leer);
  assert.deepEqual(clean({ rufZ: 7.9, zusagen: 1e9, koelsch: 4, fremd: 1 }), { rufZ: 7, zusagen: 1e6 });
  const save = fresh(); env(save);
  at('2027-05-12T12:00');
  J.emit('quest', { id: 'camping', result: 'success', first: false, summary: {} });
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual([back.jahr['m05-zingst'].sys, back.jahr['m02-alaaf']], [{ rufZ: 1, zusagen: 0 }, undefined], 'der Zähler liegt im Stand von m05-zingst');
  const kaputt = JSON.parse(JSON.stringify(save));
  kaputt.jahr['m05-zingst'].sys = { rufZ: [], zusagen: -3 };
  assert.deepEqual(migrate(kaputt).jahr['m05-zingst'].sys, leer);
  for (const bad of ['x', 7, [], null]) assert.doesNotThrow(() => migrate({ ...JSON.parse(JSON.stringify(save)), jahr: { 'm05-zingst': { sys: bad } } }));
  assert.deepEqual([M.b.system.sections, M.b.system.screen], [undefined, undefined], 'kein Einstieg im Event-Screen, kein eigener Screen');
  setClock(null);
});

test('Stefan ruft „Heute Abend Küstenbengel?“: ab 11.5. dauerhaft nach jeder dritten Mission, höchstens einmal am Tag; Ja bringt Sats, Nein nichts', async () => {
  const save = fresh(), log = env(save);
  // Im Mai zieht jede geschaffte Mission den Bollerwagen 3 km weiter (m05-mai b/tour.js); dessen Etappenlohn gilt hier als schon abgeholt
  J.apiFor(J.monat('m05-mai')).state.stufen = [5, 10, 20];
  const mission = () => J.emit('quest', { id: 'camping', result: 'success', first: false, summary: {} });
  for (const tag of ['2027-02-11T10:00', '2027-02-20T10:00', '2027-05-10T20:00']) { at(tag); mission(); mission(); mission(); J.tick(); }
  assert.deepEqual([log.filter(x => x.startsWith('popup')), sys(save)?.rufZ, save.jahr?.['m02-alaaf']], [[], undefined, undefined], 'vor der Ostsee-Kur ruft er nicht, auch nicht im Februar');
  at('2027-05-11T10:00'); mission(); mission(); J.tick();
  assert.deepEqual(log.filter(x => x.startsWith('popup')), []);
  mission(); log.antwort = 0; J.tick(); await ruhe();
  assert.deepEqual(log.filter(x => x.startsWith('popup')), ['popup:Stefan ruft']);
  assert.match(log.find(x => x.startsWith('html:')), /class="m05z-szene"><img src="art\/boss-stefan\.png" alt=""><p>„Heute Abend Küstenbengel\? Die Rubberts haben schon reserviert\.“<\/p>/);
  assert.deepEqual([save.sats, sys(save).zusagen, sys(save).rufZ], [10_000 + RUF.sats, 1, 3]);
  assert.ok(log.some(x => x.startsWith('toast:Stefan: „Stark.')));
  J.tick(); await ruhe();
  assert.equal(log.filter(x => x === 'popup:Stefan ruft').length, 1, 'fragt nur einmal');
  mission(); mission(); mission(); J.tick(); await ruhe();
  assert.equal(log.filter(x => x === 'popup:Stefan ruft').length, 1, 'am selben Tag nicht noch einmal');
  at('2028-07-01T10:00'); mission(); mission(); mission(); log.antwort = 1; J.tick(); await ruhe();
  assert.equal(log.filter(x => x === 'popup:Stefan ruft').length, 2, 'bleibt dauerhaft');
  assert.deepEqual([save.sats, sys(save).zusagen], [10_000 + RUF.sats, 1], 'abgelehnt: nichts');
  assert.equal(log.at(-2), 'toast:Stefan: „Schade. Dann nehm ich deine Portion mit.“');
  assert.equal(RUF.jede, 3);
  setClock(null);
});
