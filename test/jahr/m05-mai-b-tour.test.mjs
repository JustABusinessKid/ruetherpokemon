// Mai, Agent B: Bollerwagen-Tour (Spielstand, Zeit, Grenzfälle, kaputte Stände, Online-Art mit signierten Nachrichten durch die echte
// Zusammenführung), Sanktion (Notausgang in js/app.js), Adolfs Geburtstag als Daten des Fundaments, Variante, Deko, Erfolge, Zeitfenster.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS, ARENAS } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward } from '../../js/progress.js';
import { skinCls } from '../../js/xmas.js';
import { emptyState, merge, clean, validate, newKeyJwk, signerFromJwk, makeMessage, extSlot, toAppState } from '../../js/online-merge.js';
import { wocheOf, wochenRang } from '../../js/jahr/muster.js';
import welt from '../../js/jahr/m05-mai/welt.js';
import { clean as cleanSys, meterOf, kmText, naechste, rang, wochen, tourHtml, STUFEN, METER, SENDE_MS, VERMITTELT_MS } from '../../js/jahr/m05-mai/b/tour.js';
import { datei } from './hilfe.mjs';

const MAI = J.monat('m05-mai'), ID = 'm05-mai';
const at = s => setClock(new Date(s));
function fresh(nickname = 'BTC') {
  const s = emptySaveV3();
  s.profile = { nickname, avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: id => log.push(`open:${id}`), back: () => {}, busy: () => false, online: null, pos: () => null, kurs: () => null, ...extra });
  return log;
}
const sys = save => save.jahr?.[ID]?.sys;
const stops = n => { for (let i = 0; i < n; i++) J.emit('stop', { id: `s${i}` }); };
const mein = k => EXT.skins[k.id]?.jahr === ID; // Variante bzw. Dex-Zeile des Mai (an den Monatsgrenzen laufen die der Nachbarmonate)

test('Zeitfenster: vor dem 1.5. nichts, vor Vatertag keine Tour, ab 6.5. zählt sie, nach dem 31.5. steht der Wagen', () => {
  const save = fresh(); env(save);
  at('2027-04-30T22:00');
  J.emit('stop', { id: 's' }); J.emit('catch', { id: 'viktor' }); J.tick();
  assert.equal(save.jahr?.[ID], undefined, 'vor dem Monat bleibt der Spielstand unberührt');
  assert.deepEqual([J.sections().filter(s => s.monat === ID), EXT.achievements().filter(a => a.id.startsWith('m05')), EXT.stop()?.name === 'Bierzelt', J.deco({ lat: 51, lon: 7 }).filter(d => d.jahr === ID), J.spawnRules().skins.filter(mein), EXT.dexRows(save).filter(mein)], [[], [], false, [], [], []]);
  at('2027-05-05T12:00');
  J.emit('stop', { id: 's' }); J.emit('catch', { id: 'viktor' }); J.emit('quest', { id: 'x', result: 'success' });
  assert.equal(meterOf(cleanSys(sys(save))), 0, 'vor Vatertag zählt nichts');
  assert.deepEqual(J.sections().filter(s => s.monat === ID), [], 'und die Tour ist nirgends zu sehen');
  at('2027-05-06T00:00');
  assert.deepEqual(J.sections().filter(s => s.monat === ID).map(s => [s.id, s.title, s.text, s.go, s.face, s.done]), [['tour', 'Bollerwagen-Tour', '0,0 km gezogen · nächste Stufe bei 5 km', 'Ansehen', 'christian', false]]);
  J.emit('stop', { id: 's' });
  assert.equal(meterOf(sys(save)), 1000);
  at('2027-05-31T23:59'); J.emit('catch', { id: 'viktor' });
  assert.equal(meterOf(sys(save)), 1500, 'der letzte Tag gehört dazu');
  at('2027-06-01T00:00'); J.emit('stop', { id: 's' }); J.emit('quest', { id: 'x', result: 'success' });
  assert.equal(meterOf(sys(save)), 1500, 'danach zählt nichts mehr');
  assert.deepEqual(J.sections().filter(s => s.monat === ID), []);
  assert.equal(migrate(JSON.parse(JSON.stringify(save))).jahr[ID].sys.stops, 1, 'der Stand bleibt');
});

test('Was zählt: Stop 1 km, Fang 0,5 km, geschaffte Mission 3 km (auch vom Sofa), gescheiterte nichts', () => {
  const save = fresh(); env(save);
  at('2027-05-10T12:00');
  J.emit('stop', { id: 'a' }); J.emit('catch', { id: 'micha', rarity: 'normal' }); J.emit('quest', { id: 'm05-leergut', result: 'success' }); J.emit('quest', { id: 'm05-leergut', result: 'fail' });
  const s = sys(save);
  assert.deepEqual({ gps: s.gps, stops: s.stops, faenge: s.faenge, missionen: s.missionen, m: meterOf(s) }, { gps: 0, stops: 1, faenge: 1, missionen: 1, m: 4500 });
  assert.deepEqual(METER, { stops: 1000, faenge: 500, missionen: 3000 });
  assert.deepEqual([kmText(4500), kmText(4999), kmText(5000), kmText(0)], ['4,5', '4,9', '5,0', '0,0'], 'abgerundet: 4,99 km sind noch keine 5');
});

test('Echte GPS-Meter: Gehen zählt, Flugmodus und Beamen nicht, keine Sprünge, keine langen Pausen; gespeichert wird im Takt', () => {
  const save = fresh(), log = env(save), echt = Date.now;
  at('2027-05-12T12:00');
  let T = echt.call(Date);
  Date.now = () => T;
  try {
    const geh = (lat, real = true, dt = 60_000) => { T += dt; J.emit('pos', { lat, lon: 7, real }); return sys(save)?.gps ?? 0; };
    assert.equal(geh(51), 0, 'die erste Position ist nur der Startpunkt');
    const a = geh(51.0009);
    assert.ok(a > 98 && a < 102, `100 m in einer Minute: ${a}`);
    assert.equal(geh(51.5, false), a, 'Flugmodus, Beamen, Charter: zählt nicht');
    assert.equal(geh(51.0018), a, 'danach beginnt die Messung neu');
    const b = geh(51.0027);
    assert.ok(b - a > 98 && b - a < 102);
    assert.equal(geh(51.2, true, 10_000), b, 'Sprung über 25 km/h zählt nicht');
    assert.equal(geh(51.2009, true, 11 * 60_000), b, 'Pause über 10 Minuten zählt nicht');
    assert.equal(meterOf(sys(save)), b);
    assert.equal(log.includes('save'), false, 'pos speichert nicht selbst');
    J.tick();
    assert.equal(log.filter(x => x === 'save').length, 1, 'ab 100 m holt der Sekundentakt das Speichern nach');
    J.tick();
    assert.equal(log.filter(x => x === 'save').length, 1);
  } finally { Date.now = echt; }
});

test('Stufen 5, 10 und 20 km: jede einmal, Belohnung sofort gebucht, mit Meldung; Erfolg „20 km Bollerwagen“', () => {
  const feed = [], save = fresh(), log = env(save, { online: { live: false, postEvent: (k, t) => feed.push(t), players: () => [], ext: () => null } });
  at('2027-05-08T12:00');
  assert.deepEqual(STUFEN.map(x => [x.km, x.text]), [[5, '5.000 Sats und 2 Super-Münzen'], [10, 'Ein epischer Vatertags-Rüther'], [20, 'Ein legendärer Vatertags-Rüther nach Wahl']]);
  stops(4);
  assert.deepEqual([sys(save).stufen, naechste(sys(save)).km], [[], 5]);
  const sats = save.sats, coins = save.items.supercoin || 0, box = save.box.length;
  stops(1);
  assert.deepEqual([sys(save).stufen, save.sats - sats, save.items.supercoin - coins, naechste(sys(save)).km], [[5], 5000, 2, 10]);
  assert.ok(log.includes('toast:Bollerwagen-Tour: 5 km! 5.000 Sats und 2 Super-Münzen.') && log.includes('save'));
  stops(5);
  assert.deepEqual([sys(save).stufen, save.box.length, save.box.at(-1).rarity, save.box.at(-1).skin], [[5, 10], box + 1, 'episch', 'vatertag']);
  assert.equal(J.pendingPick(save), null);
  assert.deepEqual(J.checkAchievements(save, 1).map(a => a.id), []);
  for (let i = 0; i < 18; i++) J.emit('catch', { id: 'viktor' });
  J.emit('quest', { id: 'x', result: 'success' }); // 10 + 9 + 3 = 22 km
  const p = J.pendingPick(save);
  assert.deepEqual([sys(save).stufen, p.monat, p.pick, naechste(sys(save))], [[5, 10, 20], ID, { rarity: 'legendaer', skin: 'vatertag', why: 'Bollerwagen-Tour' }, null]);
  assert.deepEqual(feed, ['hat 20 km mit dem Bollerwagen geschafft!']);
  assert.deepEqual(J.checkAchievements(save, 1).map(a => a.id), ['m05-20km']);
  const n = [save.sats, save.box.length, save.jahr[ID].picks.length];
  stops(30);
  assert.deepEqual([save.sats, save.box.length, save.jahr[ID].picks.length], n, 'keine Stufe zweimal');
  assert.equal(J.sections().find(s => s.id === 'tour').done, true);
  // ein geladener Stand gibt nichts noch einmal
  const back = migrate(JSON.parse(JSON.stringify(save))); env(back);
  J.emit('stop', { id: 'z' });
  assert.deepEqual([back.jahr[ID].sys.stufen, back.sats], [[5, 10, 20], save.sats]);
});

test('Spielstand: system.clean hält kaputte und bearbeitete Stände aus', () => {
  const leer = { gps: 0, stops: 0, faenge: 0, missionen: 0, stufen: [], wochen: {}, sent: { w: 0, km: 0, t: 0 }, vermittelt: 0 };
  for (const x of [null, undefined, 'x', 7, [], {}, { gps: 'viel', stops: -3, faenge: NaN, missionen: {}, stufen: 'alle', wochen: [1], sent: 5, vermittelt: 'immer' }]) assert.deepEqual(cleanSys(x), leer);
  assert.deepEqual(cleanSys({ gps: 1234.5678, stops: 2.9, faenge: 1e12, missionen: '3', stufen: [20, 7, 5, 5, 'x'], wochen: { 2990: 1500.4, böse: 9, 2991: -5, '<x>': 1 }, sent: { w: 2990.2, km: 1.26, t: 99 }, vermittelt: 5 }),
    { gps: 1234.6, stops: 2, faenge: 1e6, missionen: 3, stufen: [5, 20], wochen: { 2990: 1500, 2991: 0 }, sent: { w: 2990, km: 1.3, t: 99 }, vermittelt: 5 });
  const viele = cleanSys({ wochen: Object.fromEntries(Array.from({ length: 30 }, (_, i) => [3000 + i, 100])) });
  assert.deepEqual(Object.keys(viele.wochen), ['3022', '3023', '3024', '3025', '3026', '3027', '3028', '3029'], 'höchstens acht Wochen');
  const save = fresh(); save.jahr = { [ID]: { sys: { gps: 'x', stufen: { 5: true }, wochen: 'kaputt' }, inv: 'x', locks: 5 } };
  const back = migrate(JSON.parse(JSON.stringify(save))); env(back);
  at('2027-05-10T12:00');
  assert.doesNotThrow(() => { J.emit('stop', { id: 's' }); J.tick(); J.sections(); tourHtml(J.apiFor(MAI)); });
  assert.equal(meterOf(sys(back)), 1000);
});

test('Wochen-Rangliste: signierte Nachrichten durch die echte Zusammenführung, Wochen ab Montag, der letzte Stand je Spieler zählt', async () => {
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk()), fremd = await signerFromJwk(await newKeyJwk());
  const SYNC = { avatar: 'micha', sats: 5, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 9, leader: null };
  assert.deepEqual([clean('m05-tour', { km: 12.34 }), clean('m05-tour', { km: 0 }), clean('m05-tour', { km: -1 }), clean('m05-tour', { km: 5001 }), clean('m05-tour', { km: '7' }), clean('m05-tour', { km: null }), clean('m05-tour', { m: 3 })],
    [{ km: 12.3 }, { km: 0 }, null, null, null, null, null]);
  const jetzt = Date.now() - 60_000, alt = jetzt - 7 * 86_400_000, w = wocheOf(jetzt);
  assert.equal(wocheOf(alt), w - 1);
  const M = (s, k, d, t) => makeMessage(s, k, clean(k, d), t);
  const msgs = [
    await M(sa, 'sync', { ...SYNC, nickname: 'Adolf' }, alt - 5), await M(sb, 'sync', { ...SYNC, nickname: 'BTC' }, alt - 4),
    await M(sa, 'm05-tour', { km: 12 }, alt), await M(sb, 'm05-tour', { km: 9.5 }, alt + 1),
    await M(sa, 'm05-tour', { km: 3 }, jetzt), await M(sb, 'm05-tour', { km: 4 }, jetzt + 1), await M(sa, 'm05-tour', { km: 6.5 }, jetzt + 2),
    await M(fremd, 'm05-tour', { km: 400 }, jetzt + 3),
    await M(sa, 'sync', { ...SYNC, nickname: 'Adolf', x: { tour: 31.26, fremd: 1 } }, jetzt + 4), await M(sb, 'sync', { ...SYNC, nickname: 'BTC' }, jetzt + 5),
  ];
  for (const m of msgs) assert.ok(await validate(m), `signierte Nachricht ${m.k} gilt`);
  assert.equal(await validate({ ...msgs[4], d: { km: 4999 } }), null, 'eine veränderte Nachricht fällt durch');
  const items = msgs.map((msg, i) => ({ time: 100 + i, msg })), state = merge(emptyState(), items);
  const fach = extSlot(state, 'm05-tour');
  assert.deepEqual(Object.keys(fach).map(Number), [w - 1, w]);
  assert.deepEqual(fach[w], { [sa.id]: { km: 6.5, t: jetzt + 2 }, [sb.id]: { km: 4, t: jetzt + 1 } }, 'Unbekannte ohne sync kommen nicht hinein');
  assert.deepEqual(merge(state, items), state, 'noch einmal zusammenführen ändert nichts');
  const players = Object.entries(state.players).map(([id, p]) => ({ id, nickname: p.nickname, me: id === sb.id }));
  assert.deepEqual(wochenRang(fach, w - 1, 'km', players).map(r => [r.nickname, r.km]), [['Adolf', 12], ['BTC', 9.5]]);
  // sync-Feld: Zeile in der Rangliste
  assert.equal(toAppState(state, Date.now(), { id: sb.id }).leaderboard.find(p => p.nickname === 'Adolf').x.tour, 31.3);
  assert.equal(clean('sync', { ...SYNC, nickname: 'Karl', x: { tour: -4 } }).x, undefined, 'ein unsinniger Wert kommt nicht an');
  at('2027-05-10T12:00');
  assert.equal(welt.board(J.zeit(MAI))[0]({ x: { tour: 31.3 } }), 'Bollerwagen 31,3 km');
  assert.equal(welt.board(J.zeit(MAI))[0]({}), '');
  at('2027-05-03T12:00'); assert.deepEqual(welt.board(J.zeit(MAI)), [], 'vor Vatertag keine Zeile');
  // im Spiel: der eigene Wert kommt frisch aus dem Spielstand, der des anderen aus der Online-Welt
  at('2027-05-10T12:00');
  const save = fresh('BTC'); env(save, { online: { live: true, players: () => players, ext: k => structuredClone(extSlot(state, k) ?? {}), sendExt: async () => ({}) } });
  const api = J.apiFor(MAI);
  api.state.wochen[w] = 7250; api.state.wochen[w - 1] = 9500;
  assert.deepEqual(rang(api, w), [{ name: 'BTC', km: 7.2, me: true }, { name: 'Adolf', km: 6.5, me: false }]);
  assert.deepEqual(rang(api, w - 1), [{ name: 'Adolf', km: 12, me: false }, { name: 'BTC', km: 9.5, me: true }]);
  // ohne Online-Welt steht nur der eigene Wagen da
  env(save);
  assert.deepEqual(rang(J.apiFor(MAI), w), [{ name: 'BTC', km: 7.2, me: true }]);
});

test('Wochen der Tour und Senden: Wochenstand nur bei Änderung, höchstens alle 15 Minuten, neue Woche sofort, nichts ohne Online-Welt', () => {
  const sent = [], online = { live: true, players: () => [], ext: () => ({}), sendExt: (k, d) => { sent.push([k, d]); return Promise.resolve({}); } };
  const save = fresh(); env(save);
  at('2027-05-10T12:00');   // Montag
  stops(3); J.tick();
  assert.deepEqual(sent, [], 'ohne Online-Welt wird nichts gesendet');
  env(save, { online });
  J.tick(); J.tick();
  assert.deepEqual(sent, [['m05-tour', { km: 3 }]]);
  stops(1); J.tick();
  assert.equal(sent.length, 1, 'gebündelt: nicht jede Änderung sofort');
  setClock(new Date(+new Date('2027-05-10T12:00') + SENDE_MS + 1000)); J.tick(); J.tick();
  assert.deepEqual(sent.at(-1), ['m05-tour', { km: 4 }]);
  assert.equal(sent.length, 2);
  at('2027-05-17T09:00');   // nächster Montag
  J.tick();
  assert.equal(sent.length, 2, 'neue Woche ohne Kilometer: nichts zu senden');
  J.emit('catch', { id: 'micha' }); J.tick();
  assert.deepEqual(sent.at(-1), ['m05-tour', { km: 0.5 }]);
  const ws = wochen(J.apiFor(MAI));
  assert.deepEqual(ws.map(x => [x.nr, x.laeuft, x.rang.map(r => r.km)]), [[1, false, [0]], [2, false, [4]], [3, true, [0.5]]], 'Woche 1 ab Vatertag, die laufende zuletzt');
  assert.deepEqual(Object.values(sys(save).wochen), [4000, 500]);
  at('2027-06-05T09:00');
  const nach = wochen(J.apiFor(MAI));
  assert.deepEqual([nach.length, nach.some(x => x.laeuft)], [5, false], 'nach dem 31.5. läuft keine Woche mehr');
  const n = sent.length; J.tick();
  assert.equal(sent.length, n, 'nach der Tour wird nichts mehr gesendet');
});

test('Screen der Tour: Bollerwagen mit den echten Gesichtern, Stufen, Aufschlüsselung, Rangliste; Namen werden maskiert', () => {
  const save = fresh('<b>Adolf'); env(save);
  at('2027-05-10T12:00');
  stops(6); J.emit('catch', { id: 'viktor' });
  const api = J.apiFor(MAI);
  api.inv.add('mms'); api.inv.add('deo');
  const html = tourHtml(api);
  for (const s of ['sprites/christian.png', 'sprites/micha.png', 'art/jahr/m05-mai/b/deko-bollerwagen.png', '<b>6,5 km</b>', 'nächste Stufe bei 10 km', 'Abgeholt', 'noch 3,5 km', 'noch 13,5 km', '6 × 1 km', '1 × 0,5 km', 'Woche 2 (läuft)', '<b>Woche 1</b>',
    'Im Bollerwagen liegt: M&amp;Ms von 2019, ein Deo, ungeöffnet.', 'Ohne Online-Welt steht hier nur dein eigener Wagen.', '&lt;b&gt;Adolf']) assert.ok(html.includes(s), s);
  assert.equal(html.includes('<b>Adolf'), false);
  assert.equal((html.match(/icon-dose\.png/g) || []).length, 6, 'jeder Stop legt eine Dose auf die Ladefläche');
  assert.ok(datei('art/jahr/m05-mai/b/icon-dose.png') && datei('art/jahr/m05-mai/b/deko-bollerwagen.png'));
  // Einstieg und Screen-Vertrag des Rahmens
  const log = env(save); J.onSection(ID, 'tour');
  assert.deepEqual(log, [`open:${ID}`]);
  const el = { innerHTML: '' };
  welt.system.screen.mount(el, api); welt.system.screen.show(J.apiFor(MAI));
  assert.ok(el.innerHTML.includes('m05b-tour'));
  assert.equal(welt.system.screen.title, 'Bollerwagen-Tour');
});

test('Sanktion: Die Wut im Jobcenter sperrt alle Ramonas der Box für 3 Minuten, danach sind sie wieder frei; auch nach dem Mai', () => {
  const save = fresh(), log = env(save);
  catchReward(save, 'ramona', 'episch', 2);
  const ramonas = save.box.filter(i => i.id === 'ramona').map(i => i.uid);
  assert.equal(ramonas.length, 2);
  at('2027-05-02T10:00');
  J.emit('rage', { arena: 'huettenberg', name: '' });
  assert.equal(EXT.locked(save).size, 0, 'andere Arenen sanktionieren nicht');
  J.emit('rage', { arena: 'm05-jobcenter', name: 'Sanktion' });
  assert.deepEqual([...EXT.locked(save)].sort(), [...ramonas].sort());
  assert.ok(Math.abs(sys(save).vermittelt - (+new Date('2027-05-02T10:00') + VERMITTELT_MS)) < 1000);
  assert.equal(VERMITTELT_MS, 180_000);
  assert.deepEqual(log, ['toast:Sanktion! Deine 2 Ramonas gelten 3 Minuten als vermittelt.']);
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual([...EXT.locked(back)].sort(), [...ramonas].sort(), 'übersteht Speichern und Laden');
  at('2027-05-02T10:02:59'); J.tick();
  assert.equal(EXT.locked(save).size, 2);
  at('2027-05-02T10:03:01'); J.tick();
  assert.deepEqual([EXT.locked(save).size, sys(save).vermittelt, log.at(-2), log.at(-1)], [0, 0, 'toast:Ramona ist wieder arbeitslos. Sie darf zurück ins Team.', 'save']);
  // die Arena bleibt: Die Sanktion gilt auch nach dem Mai
  at('2027-08-01T10:00');
  J.emit('rage', { arena: 'm05-jobcenter', name: 'Sanktion' });
  assert.equal(EXT.locked(save).size, 2);
  at('2027-08-01T10:04'); J.tick();
  assert.equal(EXT.locked(save).size, 0);
  // ohne Ramona passiert nichts; ein bearbeiteter Stand mit hängender Sperre wird beim nächsten Takt frei
  const ohne = fresh(); ohne.box = ohne.box.filter(i => i.id !== 'ramona'); const l2 = env(ohne);
  J.emit('rage', { arena: 'm05-jobcenter', name: 'Sanktion' });
  assert.deepEqual([EXT.locked(ohne).size, l2], [0, []]);
  const kaputt = fresh(); kaputt.jahr = { [ID]: { locks: [kaputt.box[0].uid], sys: { vermittelt: 0 } } };
  const k2 = migrate(JSON.parse(JSON.stringify(kaputt))); env(k2);
  assert.equal(EXT.locked(k2).size, 1);
  J.tick();
  assert.equal(EXT.locked(k2).size, 0);
  const ewig = fresh(); ewig.jahr = { [ID]: { locks: [ewig.box[0].uid], sys: { vermittelt: 9e14 } } };
  const e2 = migrate(JSON.parse(JSON.stringify(ewig))); env(e2);
  J.tick();
  assert.deepEqual([EXT.locked(e2).size, sys(e2).vermittelt], [0, 0], 'eine Sanktion bis in alle Ewigkeit gibt es nicht');
  // Notausgang: js/app.js meldet die Wut-Phase eines Arenakampfs als Ereignis 'rage' an die Monats-Systeme
  const app = readFileSync(new URL('../../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /\/\/ >>> jahr:m05-mai-b {2}Warum: [^\n]+\n[^\n]+\n {2}if \(e\.type === 'rage' && fight\?\.arena\) JAHR\.emit\('rage', \{ arena: fight\.arena\.id, name: e\.name \|\| '' \}\);\r?\n {2}\/\/ <<</);
  assert.equal(/m05|jobcenter|ramona/i.test(app.split('// >>> jahr:m05-mai-b')[1].split('// <<<')[0].split('\n').slice(2).join('\n')), false, 'der Block selbst ist allgemein: kein Monat, keine Arena, kein Rüther im Code');
});

test('29.5.: Adolfs Geburtstag als Daten des Fundaments: Szene, fünf Geschenke, Moshes Anzeige, doppelte Sats, Partyhut, jedes Jahr', () => {
  const g = welt.geburtstag;
  assert.deepEqual([g.tag, g.spieler, g.titel, g.anzeige, g.extras.sats], ['05-29', 'Adolf', 'Alles Gute, Adolf!', 'Nur heute: Der Investment-Code als Geburtstagsedition, 2 Geschenke.', 2]);
  assert.deepEqual(g.szene.slice(0, 2), [{ face: 'hildegard', text: 'Junge, komm mal her!' }, { face: 'christian', text: 'Plus 70 Prozent mehr Lebensjahre.' }]);
  assert.deepEqual(new Set(g.szene.map(s => s.face)), new Set(RUETHERS.map(r => r.id)), 'alle Rüther stehen um die Torte');
  const adolf = fresh('Adolf'); env(adolf);
  at('2027-05-28T12:00'); assert.equal(J.geburtstag(adolf), null);
  at('2026-05-29T12:00'); assert.equal(J.geburtstag(adolf), null, 'vor dem Start des Monats nicht');
  at('2027-05-29T09:00');
  assert.deepEqual([J.geburtstag(adolf).ich, J.satsFaktor(adolf).teile, EXT.hut(), EXT.adText(), skinCls(adolf.box[0])], [true, [{ k: 2, text: 'Geburtstag' }], true, g.anzeige, ' x-party']);
  const sats = adolf.sats, coins = adolf.items.supercoin || 0, r = J.gebFeiern(adolf);
  assert.deepEqual(r.geschenke.map(x => [x.von, x.name, x.lines]), [
    ['christian', 'Bitcoin-Zettel', ['+29.050 Sats']],
    ['micha', 'PS3', ['+1 Trödelstück: PS3']],
    ['ramona', 'M&Ms von 2019', ['+2 Super-Münzen', '+1 Tüte M&Ms von 2019']],
    ['hildegard', 'Ein Rüther nach Wahl', ['Ein Rüther nach Wahl (Legendär)']],
    ['viktor', 'Deo, ungeöffnet', ['+1 Super-Münzen', '+1 Deo, ungeöffnet']]]);
  assert.deepEqual([r.titel, r.kerzen, r.schritte.length, r.anzeige, r.feed], ['Alles Gute, Adolf!', 1, 6, g.anzeige, 'hat heute Geburtstag!']);
  // Zusammenführung: Michas PS3 liegt im Inventar des April und wird dort ins Trödelalbum geklebt (test/jahr/naehte.test.mjs); M&Ms und Deo fahren im Bollerwagen mit
  assert.deepEqual([adolf.sats - sats, adolf.items.supercoin - coins, adolf.jahr[ID].inv, adolf.jahr['m04-ostern'].inv, J.pendingPick(adolf).pick], [29_050, 3, { mms: 1, deo: 1 }, { troedel: 1 }, { rarity: 'legendaer', why: 'Geschenk von Hildegard' }]);
  assert.equal(J.gebFeiern(adolf), null, 'einmal im Jahr');
  assert.deepEqual(J.checkAchievements(adolf, 1).map(a => a.id), ['m05-torte']);
  at('2027-05-30T09:00'); assert.deepEqual([J.geburtstag(adolf), EXT.hut(), J.satsFaktor(adolf).k], [null, false, 1]);
  at('2028-05-29T09:00');
  assert.deepEqual([J.geburtstag(adolf).ich, J.geburtstag(adolf).gefeiert, J.zeit(MAI).aktiv], [true, false, false], 'jedes Jahr, auch nach dem Fenster');
  assert.equal(J.gebFeiern(adolf).geschenke.length, 5);
  // BTC ist nicht das Geburtstagskind: keine Szene, kein Hut, aber der Knopf „Gratulieren“
  const btc = fresh('BTC'); env(btc);
  at('2027-05-29T09:00');
  const G = J.geburtstag(btc);
  assert.deepEqual([G.ich, G.g.andere.knopf, G.g.andere.art, J.gebFeiern(btc), EXT.hut(), J.satsFaktor(btc).k], [false, 'Gratulieren', 'geschenk', null, false, 1]);
});

test('Gratulieren: BTC schickt Adolf ein Exemplar aus der eigenen Box, eine signierte Online-Nachricht; Adolf packt aus', async () => {
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk());
  const SYNC = { avatar: 'micha', sats: 5, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 9, leader: null };
  at('2027-05-29T10:00');
  const t0 = Date.now() - 60_000;
  let state = merge(emptyState(), [{ time: 1, msg: await makeMessage(sa, 'sync', clean('sync', { ...SYNC, nickname: 'Adolf' }), t0) }, { time: 2, msg: await makeMessage(sb, 'sync', clean('sync', { ...SYNC, nickname: 'BTC' }), t0) }]);
  let gesendet = 0;
  const netz = me => ({ live: true, players: () => Object.entries(state.players).map(([id, p]) => ({ id, nickname: p.nickname, avatar: p.avatar, me: id === me.id, t: p.t })), ext: k => structuredClone(extSlot(state, k) ?? {}), postEvent: () => {},
    async sendExt(k, d) { const c = clean(k, d); if (!c) return null; const msg = await makeMessage(me, k, c, Date.now()); if (!await validate(msg)) return null; gesendet++; state = merge(state, [{ time: 9, msg }]); return {}; } });
  const btc = fresh('BTC'); env(btc, { online: netz(sb) });
  catchReward(btc, 'micha', 'episch', 5, 'vatertag');
  const gift = btc.box.at(-1); btc.team = btc.team.filter(u => u !== gift.uid);
  const n = btc.box.length, res = await J.gratulieren(gift.uid);
  assert.deepEqual([res.ok, btc.box.length, gesendet, J.geburtstag(btc).gegruesst], [true, n - 1, 1, true], 'eine einzige Online-Nachricht');
  assert.deepEqual(await J.gratulieren(btc.box.at(-1).uid), { ok: false, reason: 'schon' });
  assert.deepEqual(J.checkAchievements(btc, 1).map(a => a.id), ['m05-torte'], 'auch wer gratuliert, bekommt den Erfolg');
  const adolf = fresh('Anders'); env(adolf, { online: netz(sa) });
  assert.equal(J.geburtstag(adolf).ich, true, 'erkannt am Online-Spieler, nicht am Profilnamen');
  const neu = J.grussEmpfangen(adolf);
  assert.deepEqual(neu.map(x => [x.von, x.inst.id, x.inst.rarity, x.inst.skin]), [['BTC', 'micha', 'episch', 'vatertag']], 'Adolf sieht, wer was geschickt hat');
  assert.deepEqual(J.grussEmpfangen(adolf), []);
});

test('Variante „Vatertag“: ab Vatertag ein Fünftel der Spawns, Overlay über dem echten Gesicht, Dex-Zeile bleibt', () => {
  const save = fresh(); env(save);
  at('2027-05-05T12:00'); assert.deepEqual(J.spawnRules().skins, []);
  at('2027-05-06T08:00'); assert.deepEqual(J.spawnRules(), { skins: [{ id: 'vatertag', share: 0.2 }], weights: { christian: 3, micha: 3 }, double: true }, 'Vatertag: Christian und Micha überall');
  at('2027-05-09T08:00'); assert.deepEqual(J.spawnRules(), { skins: [{ id: 'vatertag', share: 0.2 }], weights: { hildegard: 3 }, double: false }, 'Muttertag: Hildegards Tag');
  at('2027-05-30T08:00'); assert.deepEqual(J.spawnRules(), { skins: [{ id: 'vatertag', share: 0.2 }], weights: null, double: false }); // ein gewöhnlicher Tag nach der Ostsee-Kur (11.–28.5., m05-zingst), die ihren Friesennerz danebenstellt
  assert.deepEqual(EXT.dexRows(save).map(r => [r.id, r.name, r.has]), [['vatertag', 'Vatertag', []]]);
  catchReward(save, 'hildegard', 'selten', 5, 'vatertag');
  assert.equal(skinCls(save.box.at(-1)), ' x-skin x-vatertag x-vatertag-hildegard');
  at('2027-06-02T08:00');
  assert.deepEqual([J.spawnRules().skins.filter(mein), EXT.dexRows(save).filter(mein).map(r => [r.id, r.has])], [[], [['vatertag', ['hildegard']]]]);
  assert.equal(migrate(JSON.parse(JSON.stringify(save))).box.at(-1).skin, 'vatertag');
  const css = readFileSync(new URL('../../css/jahr/m05-mai-b.css', import.meta.url), 'utf8');
  assert.match(css, /\.x-vatertag::before \{ background-image: url\(\.\.\/\.\.\/art\/jahr\/m05-mai\/b\/skin-vatertag\.png\); \}/);
  assert.ok(datei('art/jahr/m05-mai/b/skin-vatertag.png'));
  for (const sel of css.match(/^[.#a-z][^{/]*\{/gm)) assert.match(sel, /^(\.m05b-|\.x-vatertag|body\[data-jahr~="m05-mai"\])/, `Selektor ${sel}`);
});

test('Deko: Maibäume an den Arenen den ganzen Mai, Bollerwagen auf der Karte ab Vatertag, Bierzelt-Stops, Banner, Ticker, Sprüche', () => {
  const save = fresh(), log = env(save), pos = { lat: 51.3, lon: 7.4 };
  at('2027-05-02T12:00');
  let d = J.deco(pos);
  assert.deepEqual(d.map(x => x.id), [...ARENAS.filter(a => a.id !== 'keller').map(a => `maibaum-${a.id}`), 'maibaum-m05-jobcenter']);
  for (const x of d) { const a = ARENAS.find(q => `maibaum-${q.id}` === x.id) || J.arenasNow().find(q => q.id === 'm05-jobcenter'); assert.ok(J.meter(x, a) > 5 && J.meter(x, a) < 40, `${x.id} steht neben der Arena`); assert.ok(x.html.includes('deko-maibaum.png') && !x.tap); }
  assert.deepEqual(EXT.stop(), { name: 'Bierzelt', icon: 'art/jahr/m05-mai/b/icon-bierzelt.png', cooling: 'Das Fass wird gerade gewechselt.', say: welt.stops().say });
  assert.ok(datei(EXT.stop().icon) && datei('art/jahr/m05-mai/b/deko-maibaum.png') && EXT.stop().say.length >= 3);
  at('2027-05-06T12:00');
  d = J.deco(pos);
  const wagen = d.find(x => x.id === 'bollerwagen');
  assert.ok(wagen.tap && J.meter(wagen, pos) < 40 && wagen.html.includes('sprites/christian.png') && wagen.html.includes('sprites/micha.png') && wagen.html.includes('deko-bollerwagen.png'), 'Christian und Micha sitzen mit echtem Gesicht drin');
  J.decoTap(wagen);
  assert.deepEqual(log, [`open:${ID}`], 'antippen öffnet die Tour');
  assert.equal(J.deco(null).some(x => x.id === 'bollerwagen'), false, 'ohne Ortung kein Wagen, nichts wirft');
  const zeile = tag => { at(`${tag}T12:00`); const z = J.zeit(MAI); return [welt.banner(z).line, welt.banner(z).face, welt.news(z)[0]]; };
  assert.deepEqual(zeile('2027-05-01'), ['Tag der Arbeit: Ramona hat frei. Wie immer.', 'ramona', 'Tag der Arbeit: Ramona hat frei. Wie immer.']);
  assert.deepEqual(zeile('2027-05-06').slice(0, 2), ['Vatertag: Der Bollerwagen rollt.', 'christian']);
  assert.deepEqual(zeile('2027-05-09').slice(0, 2), ['Muttertag: Hildegard will Frühstück.', 'hildegard']);
  assert.deepEqual(zeile('2027-05-16').slice(0, 2), ['Pfingsten: Bollerwagen-Rennen.', 'christian']);
  assert.deepEqual(zeile('2027-05-29').slice(0, 2), ['Adolf hat Geburtstag.', 'christian']);
  assert.deepEqual(zeile('2027-05-31').slice(0, 2), ['Herrentag: Hildegard will um sechs essen.', 'hildegard']);
  assert.deepEqual(zeile('2027-05-03'), ['Der Maibaum steht. Noch.', 'christian', 'Maibaum-Futures: stabil, solange er steht.']);
  assert.deepEqual(zeile('2027-05-20'), ['Der Bollerwagen will gezogen werden.', 'christian', 'Bollerwagen-Index: plus 70 Prozent.']);
  assert.equal(welt.banner(J.zeit(MAI)).title, 'Bollerwagen & Maibaum');
  const mix = Object.values(welt.mix(J.zeit(MAI))).flatMap(x => Object.values(x).flat());
  assert.ok(mix.includes('Kenn ich schon. Den Vorschlag hatte ich 2019.'));
  assert.equal(mix.some(s => /geruch|stink|riech/i.test(s)), false);
  at('2027-06-01T12:00');
  assert.deepEqual([J.deco(pos).filter(d => d.jahr === ID), EXT.stop()?.name === 'Bierzelt'], [[], false], 'nach dem Mai ist die Deko weg');
});

test('Erfolge: die fünf aus dem Plan, „Arbeitslos aus Überzeugung“ auf Level 5, sichtbar erst ab dem 1.5.; Karte für Rüther Wrapped', () => {
  const save = fresh(); env(save);
  at('2027-04-30T12:00');
  save.questLog['m05-maibaum'] = { done: true };
  assert.deepEqual(J.checkAchievements(save, 1), []);
  at('2027-05-01T12:00');
  assert.deepEqual(EXT.achievements().filter(a => a.id.startsWith('m05')).map(a => [a.id, a.name]), [['m05-maibaum', 'Maibaum geklaut'], ['m05-20km', '20 km Bollerwagen'], ['m05-muttertag', 'Muttertag überlebt'],
    ['m05-leergut', 'Leergut-Profi'], ['m05-rennsieger', 'Bollerwagen-Rennsieger'], ['m05-arbeitslos', 'Arbeitslos aus Überzeugung'], ['m05-torte', 'Torte für Adolf']]);
  assert.deepEqual(J.checkAchievements(save, 1).map(a => a.id), ['m05-maibaum']);
  for (const q of ['m05-muttertag', 'm05-leergut', 'm05-rennen']) save.questLog[q] = { done: true };
  assert.deepEqual(J.checkAchievements(save, 2).map(a => a.id), ['m05-muttertag', 'm05-leergut', 'm05-rennsieger']);
  save.arenaLevels['m05-jobcenter'] = 5;
  assert.deepEqual(J.checkAchievements(save, 3), [], 'Level 5 erreicht reicht nicht, die Sanktion muss besiegt sein');
  save.arenaMastered['m05-jobcenter'] = true;
  at('2027-09-01T12:00');
  assert.deepEqual(J.checkAchievements(save, 4).map(a => a.id), ['m05-arbeitslos'], 'die Arena bleibt, der Erfolg auch');
  assert.deepEqual(J.checkAchievements(save, 5), []);
  // Wrapped: Bestwert des Monats
  assert.deepEqual(EXT.wrapped(save).find(c => c.id === 'm05-tour'), { id: 'm05-tour', label: 'Bollerwagen-Kilometer', value: 0, unit: 'km', note: 'Christian und Micha saßen drin. Gezogen hast du.', face: 'christian' });
  Object.assign(J.apiFor(MAI).state, { gps: 1250, stops: 20, faenge: 3 });
  assert.equal(EXT.wrapped(save).find(c => c.id === 'm05-tour').value, 22.7);
  setClock(null);
});
