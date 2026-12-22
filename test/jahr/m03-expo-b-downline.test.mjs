// Rabino Expo, Agent B: das System „Downline“. Provision je Tag und Woche, Sperre der Exemplare, Warnzeichen, geheimer Zusammenbruch,
// Aussteigen, Spielstand (auch kaputte und alte Stände), Zeit und Grenzfälle. Alles gegen den echten Rahmen (js/jahr/kern.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import welt from '../../js/jahr/m03-expo/welt.js';
import { KOLLAPS, PLAETZE, SATZ, VERSPAETUNG, stufe, modulOf, faktor, satz, faellig, topf, ausblick, lage, clean, rekrutieren, aussteigen, kollabieren } from '../../js/jahr/m03-expo/b/downline.js';
import { downlineHtml } from '../../js/jahr/m03-expo/b/screen.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward } from '../../js/progress.js';

const M = J.monat('m03-expo'), H = 3_600_000, TAG = 86_400_000;
const at = s => setClock(typeof s === 'number' ? new Date(s) : new Date(s));
const K0 = new Date(new Date(KOLLAPS).getFullYear(), 2, new Date(KOLLAPS).getDate()).getTime(); // Beginn des geheimen Tages
function fresh(extra = []) {
  const s = emptySaveV3();
  s.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  for (const [id, rarity] of extra) catchReward(s, id, rarity, 1);
  s.sats = 1000;
  return s;
}
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async o => { log.push(`popup:${o.title}`); return null; }, sfx: () => {}, haptic: () => {}, xp: () => {}, open: id => log.push(`open:${id}`), back: () => {}, busy: () => false,
    online: { live: true, postEvent: (k, t) => log.push(`feed:${t}`), players: () => [], ext: () => null, sendExt: async () => null }, pos: () => null, ...extra });
  return log;
}
const api = () => J.apiFor(M);
const uidOf = (save, rarity, n = 0) => save.box.filter(i => i.rarity === rarity)[n].uid;
const nah = (t, s) => Math.abs(t - J.von(s)) < 5000; // die gestellte Uhr läuft weiter

test('Der geheime Tag: zwischen dem 18. und dem 25.3., tagsüber, fest im Code und damit für alle gleich', () => {
  const d = new Date(KOLLAPS);
  assert.deepEqual([d.getFullYear(), d.getMonth()], [2027, 2]);
  assert.ok(d.getDate() >= 18 && d.getDate() <= 25, `Tag ${d.getDate()}`);
  assert.ok(d.getHours() >= 10 && d.getHours() <= 17 && d.getMinutes() === 0, 'nichts verlangt, nach 21 Uhr zu spielen');
  assert.ok(KOLLAPS >= J.von(M.from) && KOLLAPS < J.bis(M.to), 'im Fenster des Monats');
});

test('Warnzeichen steigen: drei Tage vorher Stufe 1, dann 2, dann 3, danach zusammengebrochen; die Auszahlung kommt je Stufe später', () => {
  assert.deepEqual([K0 - 10 * TAG, K0 - 4 * TAG + 23 * H, K0 - 3 * TAG, K0 - 2 * TAG + 5 * H, K0 - TAG, K0 + H, KOLLAPS - 1, KOLLAPS, KOLLAPS + 30 * TAG].map(stufe), [0, 0, 1, 2, 3, 3, 3, 4, 4]);
  assert.deepEqual(VERSPAETUNG.slice(0, 4), [0, 6, 12, 18]);
  // Provision eines Tages ist am nächsten Morgen fällig, mit der Verspätung jenes Morgens
  assert.equal(faellig(K0 - 9 * TAG), K0 - 8 * TAG);
  assert.equal(faellig(K0 - 4 * TAG), K0 - 3 * TAG + 6 * H);
  assert.equal(faellig(K0 - 3 * TAG), K0 - 2 * TAG + 12 * H);
  assert.equal(faellig(K0 - 2 * TAG), K0 - TAG + 18 * H);
  assert.ok(faellig(K0 - TAG) > KOLLAPS, 'die letzte Auszahlung kommt nie: verspätet bis nach dem Zusammenbruch');
});

test('Provision: täglich, je Woche mal 1,5, seltene Rüther zahlen mehr', () => {
  const t = s => J.von(s);
  assert.deepEqual(['2027-03-01', '2027-03-07T23:59', '2027-03-08', '2027-03-15', '2027-03-22', '2027-03-25T23:00'].map(s => modulOf(t(s))), [0, 0, 1, 2, 3, 3]);
  assert.deepEqual([0, 1, 2, 3].map(w => faktor(t(['2027-03-02', '2027-03-09', '2027-03-16', '2027-03-23'][w]))), [1, 1.5, 2.25, 3.375]);
  assert.deepEqual(SATZ, { normal: 20, selten: 40, episch: 80, legendaer: 160 });
  assert.deepEqual(['normal', 'selten', 'episch', 'legendaer'].map(rarity => satz({ rarity }, t('2027-03-16'))), [45, 90, 180, 360]);
  // ein legendäres Exemplar, rekrutiert am 1.3. um 10 Uhr
  const mit = [{ uid: 'a', id: 'micha', rarity: 'legendaer', seit: t('2027-03-01T10:00') }];
  assert.deepEqual(['2027-03-01T23:59', '2027-03-02T00:00', '2027-03-02T23:59', '2027-03-08T00:00', '2027-03-09T00:00', '2027-03-15T00:00', '2027-03-16T00:00'].map(s => topf(mit, t(s))),
    [0, 160, 160, 7 * 160, 7 * 160 + 240, 7 * 160 + 7 * 240, 7 * 160 + 7 * 240 + 360]);
  // zwei Exemplare, das zweite später: es verdient ab seinem Tag
  const zwei = [...mit, { uid: 'b', id: 'viktor', rarity: 'normal', seit: t('2027-03-03T18:00') }];
  assert.equal(topf(zwei, t('2027-03-05T00:00')), 4 * 160 + 2 * 20);
  assert.deepEqual(ausblick(zwei, t('2027-03-05T09:00')), { heute: 180, offen: 0, um: 0 });
  // Uhr zurückgestellt oder Unsinn: nie negativ, nie NaN
  assert.equal(topf(mit, t('2027-02-01')), 0);
  assert.equal(topf([], t('2027-03-20')), 0);
  assert.equal(topf([{ uid: 'x', id: 'micha', rarity: 'legendaer', seit: t('2026-01-01') }], t('2027-03-02T00:00')), 160, 'vor dem 1.3. verdient niemand');
  assert.equal(topf(mit, t('2027-06-01')), topf(mit, KOLLAPS - 1), 'nach dem Zusammenbruch kommt nichts mehr dazu');
});

test('Verspätete Auszahlung vor dem Zusammenbruch: der Topf wächst später am Tag, der Screen nennt den neuen Termin', () => {
  const save = fresh([['micha', 'legendaer']]); env(save);
  at(K0 - 6 * TAG + 9 * H);
  assert.deepEqual(rekrutieren(api(), uidOf(save, 'legendaer')), { ok: true });
  const mit = api().state.mit, je = satz(mit[0], K0 - 3 * TAG);
  const vor = topf(mit, K0 - 3 * TAG - 1);
  assert.equal(topf(mit, K0 - 3 * TAG + 5 * H), vor, 'Stufe 1: um 5 Uhr noch nichts');
  assert.equal(topf(mit, K0 - 3 * TAG + 6 * H), vor + je, 'ab 6 Uhr da');
  assert.equal(topf(mit, K0 - 2 * TAG + 11 * H), vor + je);
  assert.equal(topf(mit, K0 - 2 * TAG + 12 * H), vor + 2 * je, 'Stufe 2: ab 12 Uhr');
  assert.equal(topf(mit, K0 - TAG + 18 * H), vor + 3 * je, 'Stufe 3: ab 18 Uhr');
  assert.equal(topf(mit, KOLLAPS - 1), vor + 3 * je, 'am Tag selbst kommt nichts mehr an');
  at(K0 - 2 * TAG + 9 * H);
  assert.deepEqual(ausblick(mit, +J.apiFor(M).now()), { heute: je, offen: je, um: K0 - 2 * TAG + 12 * H });
  assert.match(downlineHtml(api()), /Auszahlung von gestern: verspätet\. Neuer Termin 12:00 Uhr\./);
  at(K0 - 8 * TAG + 9 * H);
  assert.doesNotMatch(downlineHtml(api()), /verspätet/);
  setClock(null);
});

test('Rekrutieren: Exemplar aus der Box, gesperrt für Team, Fusion, Verkauf; höchstens zehn; einer bleibt draußen', () => {
  const save = fresh([['micha', 'legendaer'], ['micha', 'episch'], ['viktor', 'selten'], ['viktor', 'selten'], ['ramona', 'selten'], ['christian', 'selten']]), log = env(save);
  at('2027-03-02T10:00');
  const a = api(), leg = uidOf(save, 'legendaer');
  assert.deepEqual(rekrutieren(a, leg), { ok: true });
  assert.deepEqual(a.state.mit.map(m => ({ ...m, seit: nah(m.seit, '2027-03-02T10:00') })), [{ uid: leg, id: 'micha', rarity: 'legendaer', seit: true }]);
  assert.deepEqual([...EXT.locked(save)], [leg], 'gesperrt über den Rahmen: kein Team, kein Verkauf, kein Füttern, keine Fusion (js/app.js)');
  assert.ok(log.includes('save'));
  assert.deepEqual(rekrutieren(a, leg), { ok: false, grund: 'exemplar' }, 'nicht zweimal');
  assert.deepEqual(rekrutieren(a, 'gibtsnicht'), { ok: false, grund: 'exemplar' });
  for (const i of save.box.filter(x => x.uid !== leg).slice(0, 9)) assert.equal(rekrutieren(a, i.uid).ok, true);
  assert.equal(a.state.mit.length, PLAETZE);
  assert.equal(EXT.locked(save).size, 10);
  assert.deepEqual(rekrutieren(a, save.box.at(-1).uid), { ok: false, grund: 'voll' });
  // wer nur noch ein freies Exemplar hat, behält es
  const klein = fresh(); env(klein);
  for (const i of klein.box.slice(0, 4)) assert.equal(rekrutieren(api(), i.uid).ok, true);
  assert.deepEqual(rekrutieren(api(), klein.box[4].uid), { ok: false, grund: 'letzter' });
  // der Screen zeigt die Pyramide mit den echten Gesichtern und die Kandidaten
  env(save);
  const html = downlineHtml(api());
  assert.equal((html.match(/class="m03b-platz"/g) || []).length, 10);
  assert.match(html, /sprites\/micha\.png/);
  assert.match(html, /Aussteigen/);
  assert.doesNotMatch(html, /data-act="wahl"/, 'voll: kein Rekrutieren mehr');
  setClock(null);
});

test('Aussteigen vor dem Zusammenbruch: Provision ausgezahlt, Exemplare frei, Feed-Meldung, Erfolg; danach geht nichts mehr', () => {
  const save = fresh([['micha', 'legendaer'], ['hildegard', 'episch']]), log = env(save);
  at('2027-03-01T08:00');
  rekrutieren(api(), uidOf(save, 'legendaer')); rekrutieren(api(), uidOf(save, 'episch'));
  at('2027-03-10T15:00');
  J.tick();
  assert.equal(api().state.kollaps, null);
  const soll = 7 * (160 + 80) + 2 * (240 + 120);
  assert.equal(topf(api().state.mit, +api().now()), soll);
  assert.deepEqual(J.checkAchievements(save).map(x => x.id), []);
  assert.deepEqual(aussteigen(api()), { ok: true, sats: soll });
  assert.equal(save.sats, 1000 + soll);
  assert.deepEqual({ ...api().state, raus: { ...api().state.raus, t: nah(api().state.raus.t, '2027-03-10T15:00') } }, { mit: [], raus: { t: true, sats: soll, n: 2 }, kollaps: null, flucht: 0 });
  assert.equal(EXT.locked(save).size, 0, 'die Exemplare sind wieder frei');
  assert.deepEqual(log.filter(x => x.startsWith('feed:')), ['feed:ist rechtzeitig ausgestiegen.']);
  assert.deepEqual(J.checkAchievements(save).map(x => x.id), ['m03-ausgestiegen']);
  assert.deepEqual(aussteigen(api()), { ok: false, sats: 0 }, 'nur einmal');
  assert.deepEqual(rekrutieren(api(), save.box[0].uid), { ok: false, grund: 'zu' }, 'wieder einsteigen geht nicht');
  assert.equal(lage(api().state, api().z, +api().now()), 'raus');
  // der Zusammenbruch geht an ihm vorbei
  at(KOLLAPS + H); J.tick();
  assert.deepEqual([api().state.kollaps, save.sats, log.filter(x => x.startsWith('feed:')).length], [null, 1000 + soll + 50, 1], 'nur die 50 Sats des Erfolgs kamen dazu');
  assert.match(downlineHtml(api()), /Du warst rechtzeitig/);
  assert.equal(welt.wrapped({ sys: api().state })[0].value, soll);
  // am selben Tag wieder raus: nichts verdient, keine Meldung, kein Erfolg
  const sofort = fresh(), l2 = env(sofort);
  at('2027-03-04T10:00');
  rekrutieren(api(), sofort.box[0].uid);
  assert.deepEqual(aussteigen(api()), { ok: true, sats: 0 });
  assert.deepEqual([l2.some(x => x.startsWith('feed:')), J.checkAchievements(sofort).length, EXT.locked(sofort).size], [false, 0, 0]);
  setClock(null);
});

test('Zusammenbruch: wer noch drin ist, verliert die angesparte Provision, die Exemplare kommen trotzdem zurück', () => {
  const save = fresh([['micha', 'legendaer']]), log = env(save);
  at('2027-03-01T08:00');
  const leg = uidOf(save, 'legendaer');
  rekrutieren(api(), leg); rekrutieren(api(), save.box[0].uid);
  at(KOLLAPS - 1000); J.tick();
  assert.deepEqual([api().state.kollaps, EXT.locked(save).size], [null, 2], 'eine Sekunde vorher steht noch alles');
  const weg = topf(api().state.mit, KOLLAPS - 1);
  assert.ok(weg > 3000, `angespart: ${weg}`);
  at(KOLLAPS); J.tick();
  assert.deepEqual(api().state, { mit: [], raus: null, kollaps: { t: KOLLAPS, sats: weg, n: 2 }, flucht: 0 });
  assert.equal(save.sats, 1000, 'kein Sat ausgezahlt');
  assert.equal(EXT.locked(save).size, 0);
  assert.ok(save.box.some(i => i.uid === leg), 'das Exemplar ist noch da');
  assert.deepEqual(log.filter(x => x.startsWith('feed:') || x.startsWith('popup:')), ['feed:hat alles verloren.', 'popup:Die Pyramide ist zusammengebrochen']);
  J.tick(); J.tick();
  assert.equal(log.filter(x => x.startsWith('feed:')).length, 1, 'nur einmal');
  assert.deepEqual(aussteigen(api()), { ok: false, sats: 0 });
  assert.deepEqual(rekrutieren(api(), leg), { ok: false, grund: 'zu' });
  assert.deepEqual(J.checkAchievements(save).map(x => x.id), [], 'kein „Rechtzeitig ausgestiegen“');
  assert.match(downlineHtml(api()), /Deine angesparte Provision ist weg/);
  assert.match(welt.wrapped({ sys: api().state })[0].note, /Alles verloren/);
  // kurz vor knapp: eine Sekunde vor dem Zusammenbruch kommt man noch raus
  const knapp = fresh(); env(knapp);
  at('2027-03-01T08:00'); rekrutieren(api(), knapp.box[0].uid);
  at(KOLLAPS - 1000);
  assert.equal(aussteigen(api()).ok, true);
  // wer nie drin war: nichts passiert, die Downline ist zu
  const nie = fresh(), l3 = env(nie);
  at(KOLLAPS + H); J.tick();
  assert.deepEqual([api().state.kollaps, l3.length, lage(api().state, api().z, +api().now())], [null, 0, 'zu']);
  assert.deepEqual(rekrutieren(api(), nie.box[0].uid), { ok: false, grund: 'zu' });
  assert.match(downlineHtml(api()), /Du warst nie drin/);
  setClock(null);
});

test('Lange weg gewesen: der Zusammenbruch holt den Spieler auch Monate später ein, Aussteigen ist dann zu spät', () => {
  const save = fresh(), log = env(save);
  at('2027-03-03T08:00'); rekrutieren(api(), save.box[0].uid);
  const raw = JSON.parse(JSON.stringify(save));
  const back = migrate(raw); env(back, { online: { postEvent: (k, t) => log.push(`feed:${t}`) } });
  assert.deepEqual([...EXT.locked(back)], [back.box[0].uid], 'Sperre übersteht Speichern und Laden');
  at('2027-06-11T19:00');
  assert.deepEqual(aussteigen(api()), { ok: false, sats: 0 });
  J.tick();
  assert.equal(api().state.kollaps.t, KOLLAPS);
  assert.equal(EXT.locked(back).size, 0);
  assert.ok(log.includes('feed:hat alles verloren.'));
  setClock(null);
});

test('Spielstand: kaputte, bearbeitete und alte Stände legen nichts lahm', () => {
  const leer = { mit: [], raus: null, kollaps: null, flucht: 0 };
  for (const bad of [null, undefined, 'x', 7, [], {}, { mit: 'x' }, { mit: [null, 5, {}, { uid: 5 }], raus: 'x', kollaps: [], flucht: 9 }]) assert.deepEqual(clean(bad), leer);
  const t = J.von('2027-03-02T10:00'), m = { uid: 'r1', id: 'micha', rarity: 'legendaer', seit: t };
  assert.deepEqual(clean({ mit: [m, { ...m }, { ...m, uid: 'r2', id: 'erfunden' }, { ...m, uid: 'r3', rarity: 'göttlich' }, { ...m, uid: 'r4', seit: 'gestern' }, { ...m, uid: 'r5', seit: t + 0.7, fremd: 1 }] }).mit,
    [m, { uid: 'r5', id: 'micha', rarity: 'legendaer', seit: t }], 'doppelte, erfundene und unvollständige Mitglieder fallen weg');
  assert.equal(clean({ mit: Array.from({ length: 30 }, (_, i) => ({ ...m, uid: `r${i}` })) }).mit.length, PLAETZE);
  assert.deepEqual(clean({ mit: [m], raus: { t, sats: 99.9, n: 2 }, kollaps: { t, sats: 5, n: 1 } }), { mit: [], raus: { t, sats: 99, n: 2 }, kollaps: null, flucht: 0 }, 'wer raus ist, ist raus');
  assert.deepEqual(clean({ mit: [m], kollaps: { t, sats: -5, n: 'x' }, flucht: 2 }), { mit: [], raus: null, kollaps: { t, sats: 0, n: 0 }, flucht: 2 });
  assert.deepEqual(clean(JSON.parse('{"__proto__": {"mit": [1]}}')), leer);
  // durch das echte Laden: ein bearbeiteter Stand mit erfundener Auszahlung und Sperren auf fremde Exemplare
  const save = fresh(); env(save);
  at('2027-03-02T10:00'); rekrutieren(api(), save.box[0].uid);
  const raw = JSON.parse(JSON.stringify(save));
  raw.jahr['m03-expo'].sys = { mit: [{ uid: 'r1', id: 'micha', rarity: 'legendaer', seit: 'x' }], raus: 5, kollaps: 'x' };
  raw.jahr['m03-expo'].locks = ['r1', 'r1', 77];
  const back = migrate(raw);
  assert.deepEqual(back.jahr['m03-expo'].sys, leer);
  assert.deepEqual(back.jahr['m03-expo'].locks, ['r1']);
  env(back);
  assert.doesNotThrow(() => { J.tick(); downlineHtml(api()); J.sections(); J.checkAchievements(back); });
  // Mitglied, dessen Exemplar es nicht mehr gibt (Stand von Hand bearbeitet): rechnet weiter, Aussteigen räumt auf
  api().state.mit.push({ uid: 'weg', id: 'viktor', rarity: 'normal', seit: J.von('2027-03-02T10:00') });
  at('2027-03-04T10:00');
  assert.doesNotThrow(() => downlineHtml(api()));
  assert.equal(aussteigen(api()).sats, 40);
  assert.equal(EXT.locked(back).size, 0);
  setClock(null);
});

test('Vor dem 1.3. gibt es das System nicht: kein Einstieg, kein Takt, der Spielstand bleibt unberührt', () => {
  const save = fresh(); env(save);
  at('2027-02-28T23:59');
  J.tick(); J.emit('stop', { id: 's', sats: 30 }); J.emit('quest', { id: 'm03-masterclass', result: 'success' });
  assert.equal(save.jahr?.[M.id], undefined);
  assert.deepEqual(J.sections().filter(s => s.monat === 'm03-expo'), []);
  at('2027-03-01T00:00');
  assert.deepEqual(J.sections().filter(s => s.monat === 'm03-expo').map(s => [s.id, s.title]), [['plan', 'Stundenplan'], ['downline', 'Downline'], ['zert', 'Zertifikat']]);
  assert.match(J.sections().find(s => s.id === 'downline').text, /Rekrutiere Rüther/);
  rekrutieren(api(), save.box[0].uid);
  at('2027-03-03T00:00');
  assert.equal(J.sections().find(s => s.id === 'downline').text, '1 in der Downline · Topf 40 Sats');
  // nach dem Fenster sind Stundenplan und Downline weg; das Zertifikat bleibt für die Nachfrist des Finales (26. bis 28.3.) stehen
  for (const t of ['2027-03-26T00:00', '2027-03-28T23:59']) { at(t); assert.deepEqual(J.sections().filter(s => s.monat === 'm03-expo').map(s => s.id), ['zert'], t); }
  at('2027-03-29T00:00');
  assert.deepEqual(J.sections().filter(s => s.monat === 'm03-expo'), [], 'nach der Nachfrist ist der Einstieg weg');
  setClock(null);
});

test('Nur lesen: Takt, sync, Einstiege, Anzeige, Fangchance und Shop legen nichts im Spielstand an, solange der Spieler nichts tut', () => {
  const save = fresh(), log = env(save), S = M.b.system;
  for (const wann of ['2027-03-05T12:00', KOLLAPS + H, '2027-07-15T12:00', '2028-02-01T12:00']) {
    at(wann);
    J.tick(); J.tick();
    J.syncFields(); J.sections(); J.anzeige(); EXT.adText(); EXT.fang(); EXT.shop(save); J.look(); J.deco({ lat: 51, lon: 7 }); J.checkAchievements(save); EXT.wrapped(save);
    J.emit('catch', { id: 'viktor', rarity: 'normal', skin: null }); J.emit('quest', { id: 'rabino', result: 'success' }); J.emit('day', { day: '2027-03-05' });
    assert.equal(save.jahr?.[M.id], undefined, `${wann}: der Spielstand bleibt unberührt`);
    // Meldungen tragen keinen Monat, und andere Monate melden sich über den Rahmen zu Recht (Wasserbombe im Juli, „Stefan ruft“ dauerhaft):
    // Für „der März meldet und speichert nichts“ deshalb dieselben Haken des März allein, mit derselben api
    const n = log.length;
    S.tick(api()); S.tick(api()); S.sync(api()); S.sections(api()); M.b.shop(J.zeit(M), api()); S.on.catch({ id: 'viktor', rarity: 'normal', skin: null }, api()); S.on.quest({ id: 'rabino', result: 'success' }, api());
    assert.deepEqual(log.slice(n), [], `${wann}: der März meldet nichts`);
    assert.equal(save.jahr?.[M.id], undefined, `${wann}: der Spielstand bleibt unberührt`);
  }
  // api.peek (die gemeinsame Form, js/jahr/kern.js): liest den Monatsteil, ohne ihn anzulegen; mit Stand zeigt es Inventar und System
  assert.deepEqual([api().peek(), save.jahr?.['m03-expo']], [null, undefined]);
  at('2027-03-05T12:00');
  api().inv.add('kristall'); rekrutieren(api(), save.box[0].uid);
  assert.deepEqual([api().peek().sys.mit.length, api().peek().inv.kristall], [1, 1]);
  J.setEnv({ getSave: () => null });
  assert.deepEqual([J.anzeige(), EXT.fang()], [null, 0], 'ohne Spielstand (Start der App) nichts');
  setClock(null);
});
