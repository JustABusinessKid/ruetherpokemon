// Fundament 2: die gemeinsamen Mechaniken des Jahresplans 2027, bewiesen am Probemonat (test/jahr/probe/, im Spiel nie eingehängt):
// Charter-Haunebu, Geburtstags-System, Sperre und Stärkung einzelner Fähigkeiten, Faktor auf Sats-Belohnungen, dunkle Karte mit
// Lichtkegel, Boss-Werte aus dem Stand des Monats, Feuerwerk und Vollbild-Clip als Haken, Adventskalender Jahr 2, echte GPS-Meter,
// Wochen-Rangliste, tägliche Wertung mit einer Feed-Meldung. (BTC-Kurs: kurs.test.mjs; Teller, fünf Rüther, Skalierung: teller.test.mjs.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import a from './probe/missionen.js';
import b from './probe/welt.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { ARENA_BY_ID, RUETHERS, RUETHER_BY_ID, CONST } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward, startCharter, activeBeam, startBeam, extendHaunebu, endBeam, CHARTER_MS } from '../../js/progress.js';
import { makeFighter, makeBoss, createBattle, tick as fight } from '../../js/battle.js';
import { DOORS, doorList, doorState, completeDoor, doorsDone } from '../../js/advent.js';
import { finishDoor, skinCls } from '../../js/xmas.js';
import { season } from '../../js/season.js';
import { emptyState, merge, clean, validate, newKeyJwk, signerFromJwk, makeMessage, extSlot, toAppState } from '../../js/online-merge.js';
import { wocheOf, wochenRang } from '../../js/jahr/muster.js';
import { wrappedCards } from '../../js/silvester.js';
import { readFileSync } from 'node:fs';

// Der echte August (m08-ibiza) ruht in dieser Datei: Der Probemonat hat das Fenster für sich, und die Listen zählen nur ihn.
Object.assign(J.monat('m08-ibiza'), { from: '2099-01-01', to: '2099-01-02' });
const PROBE = J.monat('m99-probe') || J.installMonth({ id: 'm99-probe', name: 'Probemonat', from: '2027-08-01', to: '2027-08-31', a, b });
const at = s => setClock(new Date(s));
// Der Probemonat liegt im August, der hier dafür frei ist. An seinen Rändern (31.7., September) liefern Juli und September
// eigene Ziele und Karten: Dort zählt nur, was der Probemonat selbst beiträgt.
const ziele = () => J.charterZiele().filter(z => z.monat === 'm99-probe');
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const F = (id, level = 5) => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level });
function fresh(nickname = 'Sebi') {
  const s = emptySaveV3();
  s.profile = { nickname, avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: () => {}, back: () => {}, busy: () => false, online: null, pos: () => null, kurs: () => null,
    charter: id => { log.push(`charter:${id}`); return true; }, fx: { regen: n => log.push(`regen:${n}`), feuerwerk: o => log.push(`fw:${o.farben}`) }, ...extra });
  return log;
}

test('Charter-Haunebu: Ziele eines Monats nur in dessen Fenster, kostenloser Flug ohne Haunebu-Fenster, dauerhafte Arenen danach als Haunebu-Ziele', () => {
  const save = fresh(), log = env(save);
  at('2027-07-31T12:00'); assert.deepEqual([ziele(), J.arenenMitOrt().filter(x => x.jahr === 'm99-probe')], [[], []], 'vor dem Start gibt es kein Ziel und kein Schild');
  at('2027-08-05T12:00');
  assert.deepEqual(J.charterZiele(), [{ id: 'm99-statue', name: 'Bullen-Statue', lat: 40.7056, lon: -74.0134, text: 'Ohne Hinfahren.', arena: 'm99-statue', monat: 'm99-probe' }], 'Arena mit charter: true');
  at('2027-08-21T12:00');
  assert.deepEqual(J.charterZiele().map(z => [z.id, z.arena, z.lat, z.name]), [['m99-statue', 'm99-statue', 40.7056, 'Bullen-Statue'], ['m99-hagen', 'huettenberg', ARENA_BY_ID.huettenberg.lat, 'Hagen, Schanzenfest']], 'eigenes Ziel im Teilfenster, Ort von einer vorhandenen Arena');
  assert.deepEqual(J.arenenMitOrt().filter(x => x.jahr === 'm99-probe').map(x => x.id), ['m99-statue'], 'der Stall hat keinen Ort');
  assert.equal(J.apiFor(PROBE).charter('m99-statue'), true); assert.deepEqual(log, ['charter:m99-statue'], 'api.charter(id) startet den Flug');
  // der Flug selbst: ohne Haunebu-Fenster, mit eigenem Ende, Verlängern der Haunebu ändert ihn nicht, übersteht Speichern und Laden
  const t = 1_000_000, ziel = J.charterZiele()[0];
  assert.equal(startBeam(save, 'm99-statue', t).ok, false, 'die normale Haunebu gehört dem Spieler gerade nicht');
  assert.deepEqual(startCharter(save, ziel, t, { lat: 51, lon: 7 }), { ok: true, until: t + CHARTER_MS });
  assert.deepEqual(save.beam, { arenaId: 'm99-statue', until: t + CHARTER_MS, from: { lat: 51, lon: 7 }, charter: { name: 'Bullen-Statue', lat: 40.7056, lon: -74.0134, arena: 'm99-statue' } });
  assert.deepEqual([!!activeBeam(save, t + 1), !!activeBeam(save, t + CHARTER_MS + 1), save.sats], [true, false, 10_000], 'kostet nichts und endet von selbst');
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(save))).beam, save.beam);
  assert.equal(migrate({ ...JSON.parse(JSON.stringify(save)), beam: { arenaId: 'x', until: 5, charter: { lat: 'kaputt' } } }).beam, null, 'kaputtes Ziel fällt beim Laden weg');
  save.haunebuUntil = t + 60_000; extendHaunebu(save, t);
  assert.equal(save.beam.until, t + CHARTER_MS, 'das Haunebu-Fenster verlängert keinen Charter-Flug');
  assert.equal(startCharter(save, { id: 'x' }, t).ok, false);
  endBeam(save);
  // nach dem Fenster: kein Charter mehr, die dauerhafte Arena bleibt mit Schild und ist normales Haunebu-Ziel
  at('2027-09-10T12:00');
  assert.deepEqual([ziele(), J.arenenMitOrt().filter(x => x.jahr === 'm99-probe').map(x => x.id)], [[], ['m99-statue']]);
  save.haunebuUntil = Date.now() + 60_000;
  assert.equal(startBeam(save, 'm99-statue', Date.now()).ok, true, 'Flug mit der normalen Haunebu');
  setClock(null);
});

test('Geburtstag: erkannt am Online-Spieler, Geschenke je Rüther als Daten, einmal im Jahr, jedes Jahr; doppelte Sats, Partyhut, Anzeige, Extras', () => {
  const save = fresh('Sebi'), log = env(save);
  at('2027-08-25T12:00'); assert.equal(J.geburtstag(save), null);
  assert.deepEqual([J.satsFaktor(save), EXT.hut(), EXT.adText(), J.syncFields(), EXT.board().length], [{ k: 1, teile: [] }, false, null, { depot: 0 }, 1], 'am Tag davor ist nichts zu sehen');
  at('2027-07-26T12:00'); assert.equal(J.geburtstag(save), null, 'vor dem Start des Monats auch am richtigen Tag nicht');
  at('2027-08-26T09:00');
  let G = J.geburtstag(save);
  assert.deepEqual([G.ich, G.gefeiert, G.jahr, G.g.spieler], [true, false, 2027, 'Sebi']);
  assert.deepEqual(J.satsFaktor(save), { k: 2, teile: [{ k: 2, text: 'Geburtstag' }] }, 'doppelte Sats den ganzen Tag');
  assert.deepEqual([EXT.hut(), skinCls(save.box[0]), skinCls({ id: 'micha', skin: 'fest' }), EXT.adText(), J.syncFields().hut], [true, ' x-party', ' x-fest', 'Nur heute: Der Investment-Code als Geburtstagsedition.', true], 'Partyhut an den eigenen Rüthern, Moshes Anzeige');
  assert.equal(EXT.board().at(-1)({ x: { hut: true } }), 'hat heute Geburtstag');
  // die Szene: Geschenke werden gebucht, Christians Geschenk rechnet mit dem Kurs (hier ohne Kurs: Grundbetrag)
  const sats = save.sats, r = J.gebFeiern(save, undefined, rng(4));
  assert.deepEqual({ titel: r.titel, kerzen: r.kerzen, schritte: r.schritte.length, anzeige: r.anzeige, feed: r.feed }, { titel: 'Alles Gute, Sebi!', kerzen: 21, schritte: 2, anzeige: 'Nur heute: Der Investment-Code als Geburtstagsedition.', feed: 'hat heute Geburtstag!' });
  assert.deepEqual(r.geschenke.map(g => [g.von, g.name, g.lines]), [['christian', 'Kursgeschenk', ['+1.000 Sats']], ['micha', 'PS3-Netzteil', ['+1 Trödelstück']], ['hildegard', 'Ein Rüther nach Wahl', ['Ein Rüther nach Wahl (Legendär)']]]);
  assert.deepEqual([save.sats - sats, save.jahr['m99-probe'].inv.troedel, J.pendingPick(save).pick.why, save.jahr.basis.geb], [1000, 1, 'Geschenk von Hildegard', { 'm99-probe': 2027 }]);
  assert.equal(J.gebFeiern(save), null, 'die Szene läuft nur einmal');
  assert.deepEqual([J.geburtstag(save).gefeiert, J.satsFaktor(save).k], [true, 2], 'die doppelten Sats bleiben den ganzen Tag');
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(back.jahr.basis, save.jahr.basis, 'übersteht Speichern und Laden');
  assert.doesNotThrow(() => migrate({ ...JSON.parse(JSON.stringify(save)), jahr: { basis: { fx: 'x', geb: [1], gruss: 'x', mal: 5 } } }));
  // mit Kurs: +25 % seit dem 1.1. = 1.250 Sats
  const s2 = fresh('Sebi'); env(s2, { kurs: () => ({ v: 1, t: +new Date('2027-08-26T08:00'), eur: 100_000, days: { '2027-01-01': 80_000, '2027-08-25': 99_000, '2027-08-26': 100_000 }, ath: 200_000, athTag: '' }) });
  assert.deepEqual(J.gebFeiern(s2).geschenke[0].lines, ['+1.250 Sats']);
  // nächstes Jahr wieder, obwohl das Fenster des Monats längst vorbei ist
  at('2028-08-26T09:00'); env(save);
  G = J.geburtstag(save);
  assert.deepEqual([G.ich, G.gefeiert, J.zeit(PROBE).aktiv], [true, false, false]);
  assert.equal(J.gebFeiern(save).geschenke.length, 3);
  at('2028-08-27T09:00'); assert.deepEqual([J.geburtstag(save), J.satsFaktor(save).k, EXT.hut()], [null, 1, false]);
  assert.equal(log.length, 0);
  setClock(null);
});

test('Geburtstag für den anderen Spieler: Feed und Knopf, Geschenk aus der eigenen Box als eine Online-Nachricht, das Geburtstagskind packt aus', async () => {
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk()), sc = await signerFromJwk(await newKeyJwk());
  const SYNC = { avatar: 'micha', sats: 5, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 9, leader: null };
  at('2027-08-26T10:00');
  const t0 = Date.now() - 60_000;
  let state = merge(emptyState(), [{ time: 1, msg: await makeMessage(sa, 'sync', clean('sync', { ...SYNC, nickname: 'Sebi', x: { hut: true } }), t0) }, { time: 2, msg: await makeMessage(sb, 'sync', clean('sync', { ...SYNC, nickname: 'BTC' }), t0) }, { time: 3, msg: await makeMessage(sc, 'sync', clean('sync', { ...SYNC, nickname: 'Karl' }), t0) }]);
  assert.equal(toAppState(state).leaderboard.find(p => p.nickname === 'Sebi').x.hut, true, 'der Partyhut steht in der Ranglisten-Zeile');
  // Online-Welt als Attrappe: sendExt signiert und mergt wie der Bus
  const welt = me => ({ live: true, players: () => Object.entries(state.players).map(([id, p]) => ({ id, nickname: p.nickname, avatar: p.avatar, me: id === me.id, t: p.t })), ext: k => structuredClone(extSlot(state, k) ?? {}),
    async sendExt(k, d) { const c = clean(k, d); if (!c) return null; const msg = await makeMessage(me, k, c, Date.now()); if (!await validate(msg)) return null; state = merge(state, [{ time: 9, msg }]); return {}; }, postEvent: () => {} });
  // BTC (der andere): erkannt am Online-Namen, nicht am Profil
  const btc = fresh('Sebi'); btc.profile.nickname = 'Sebi'; // selbst wenn das Profil lokal so hieße: online ist dieses Gerät „BTC“
  env(btc, { online: welt(sb) });
  let G = J.geburtstag(btc);
  assert.deepEqual([G.ich, G.gegruesst, G.g.andere.knopf], [false, false, 'Gratulieren']);
  assert.deepEqual([J.satsFaktor(btc).k, EXT.hut(), J.gebFeiern(btc)], [1, false, null], 'keine doppelten Sats, kein Hut, keine Szene für den anderen');
  catchReward(btc, 'micha', 'episch', 5, 'm99-anzug'); const gift = btc.box.at(-1); gift.level = 7; btc.team = btc.team.filter(u => u !== gift.uid);
  assert.deepEqual(await J.gratulieren(btc.box[0].uid), { ok: false, reason: 'exemplar' }, 'kein Exemplar aus dem Team');
  const n = btc.box.length, res = await J.gratulieren(gift.uid);
  assert.deepEqual([res.ok, res.inst.uid, btc.box.length, btc.box.includes(gift), J.geburtstag(btc).gegruesst], [true, gift.uid, n - 1, false, true]);
  assert.deepEqual(await J.gratulieren(btc.box.at(-1).uid), { ok: false, reason: 'schon' }, 'einmal am Tag');
  assert.deepEqual(extSlot(state, 'jahr-gruss').box[sa.id].map(x => [x.a, x.r, x.s, x.l, x.v, x.from]), [['g', 'micha', 'episch', 7, 'm99-anzug', sb.id]], 'eine Nachricht im Stand');
  // Sebi (Geburtstagskind) packt aus, genau einmal
  const sebi = fresh('Anders'); env(sebi, { online: welt(sa) });
  assert.equal(J.geburtstag(sebi).ich, true, 'online heißt dieses Gerät Sebi');
  const box = sebi.box.length, neu = J.grussEmpfangen(sebi);
  assert.deepEqual(neu.map(x => [x.von, x.kerze, x.inst.id, x.inst.rarity, x.inst.level, x.inst.skin]), [['BTC', false, 'micha', 'episch', 7, 'm99-anzug']]);
  assert.deepEqual([sebi.box.length, sebi.dex['micha:episch'], J.grussEmpfangen(sebi)], [box + 1, true, []]);
  // noch kein Online-Stand: unbekannt, also weder Szene noch Knopf
  const neuling = fresh('Sebi'); env(neuling, { online: { live: true, players: () => [], ext: () => null } });
  assert.deepEqual([J.geburtstag(neuling).ich, J.gebFeiern(neuling), (await J.gratulieren('r1')).reason], [null, null, 'kein']);
  // Müll und Fremdes
  assert.deepEqual([clean('jahr-gruss', { to: sa.id, a: 'g', r: 'gibtsnicht', s: 'episch' }), clean('jahr-gruss', { to: sa.id, a: 'x' }), clean('jahr-gruss', { to: 'kurz', a: 'k' }), clean('jahr-gruss', { to: sa.id, a: 'g', r: 'micha', s: 'episch', l: 999, v: 'erfunden' })],
    [null, null, null, { a: 'g', r: 'micha', s: 'episch', l: CONST.LEVEL_MAX, to: sa.id }]);
  // Kerze statt Geschenk (November): gleiche Nachrichtenart, nichts verlässt die Box
  const g0 = b.geburtstag.andere; b.geburtstag.andere = { ...g0, art: 'kerze', knopf: 'Kerze anzünden' };
  try {
    at('2028-08-26T10:00');
    const kerze = fresh('x'); env(kerze, { online: welt(sc) }); // ein dritter Spieler: BTC hat an diesem (echten) Tag schon gratuliert
    const m = kerze.box.length, rk = await J.gratulieren();
    assert.deepEqual([rk.ok, rk.kerze, kerze.box.length], [true, true, m]);
    env(sebi, { online: welt(sa) });
    assert.deepEqual(J.grussEmpfangen(sebi).map(x => [x.von, x.kerze, x.inst]), [['Karl', true, null]]);
  } finally { b.geburtstag.andere = g0; }
  setClock(null);
});

test('Sperre einzelner Fähigkeiten für einen Zeitraum mit Grund, im Kampf; Gegenstück: doppelter Schaden für einen Tag', () => {
  const save = fresh(); env(save);
  const wild = { id: 'wild', boss: null }, team = [F('christian'), F('hildegard'), F('viktor')];
  at('2027-08-26T23:59'); assert.deepEqual([J.sperren(save), J.staerken(save), J.battleMods(save, wild, ['christian'])], [{ kampf: {}, quest: {} }, {}, { hp: 1, reward: 1, power: 1 }]);
  at('2027-08-27T10:00');
  assert.deepEqual(J.sperren(save), { kampf: { 'Werfen mit Dosenbier': 'Fastenzeit: kein Dosenbier bis zum 3.9.' }, quest: { beer: 'Fastenzeit: kein Dosenbier bis zum 3.9.' } });
  const mods = J.battleMods(save, wild, ['christian', 'hildegard', 'viktor']);
  assert.deepEqual(mods.locks, { 'Werfen mit Dosenbier': 'Fastenzeit: kein Dosenbier bis zum 3.9.' });
  const mod = J.modTeam(team, mods);
  assert.deepEqual(mod[0].attacks.map(x => [x.name, x.locked || null]), [['Plus 70 Prozent', null], ['Vice-President-Handschlag', null], ['Werfen mit Dosenbier', 'Fastenzeit: kein Dosenbier bis zum 3.9.']], 'die Attacke bleibt sichtbar, mit Grund');
  assert.equal(RUETHER_BY_ID.christian.attacks[2].locked, undefined, 'die Grunddaten bleiben');
  // der echte Kampf lehnt die gesperrte Attacke ab, die anderen gehen
  const s = createBattle({ team: mod.map(f => ({ ...f, energy: 100 })), enemy: makeBoss(J.bossDef('ps3'), 1), rng: rng(2) });
  assert.deepEqual(fight(s, 50, { special: 2 }).map(e => e.type), ['specialDenied']);
  assert.equal(s.team[0].energy, 100);
  assert.ok(fight(s, 50, { special: 1 }).some(e => e.type === 'special'));
  // Bedingung (wenn): erst nach der Mission
  assert.equal(J.sperren(save).kampf.Giftgas, undefined);
  save.questLog['m99-flucht'] = { done: true };
  assert.equal(J.sperren(save).kampf.Giftgas, 'Nur nach dem Finale.');
  // über das Fenster des Monats hinaus (bis 3.9.), danach wieder frei
  at('2027-09-03T22:00'); assert.equal(J.sperren(save).quest.beer, 'Fastenzeit: kein Dosenbier bis zum 3.9.');
  assert.equal(J.zeit(PROBE).aktiv, false);
  at('2027-09-04T00:00'); assert.deepEqual(J.sperren(save), { kampf: {}, quest: {} });
  // Stärkung: einen Tag lang doppelter Schaden einer Attacke
  at('2027-08-30T10:00');
  assert.deepEqual(J.staerken(save), { 'Handtaschen-Hieb': { k: 2, grund: 'Fastenbrechen' } });
  const m2 = J.battleMods(save, wild, ['hildegard']);
  assert.deepEqual([m2.attacks, J.modTeam(team, m2)[1].attacks.map(x => x.damage)], [{ 'Handtaschen-Hieb': 2 }, [0, 40]]);
  at('2027-08-31T00:00'); assert.deepEqual(J.staerken(save), {});
  setClock(null);
});

test('Faktor auf Sats-Belohnungen: auf Zeit im Spielstand (nass = 1 Stunde −10 %) und als Haken im Fenster', () => {
  const save = fresh(); env(save);
  at('2027-08-12T10:00');
  const api = J.apiFor(PROBE);
  assert.deepEqual(api.sats.faktoren(), { k: 1, teile: [] });
  assert.equal(save.jahr, undefined, 'Lesen legt nichts an');
  api.sats.faktor(0.9, 3_600_000, 'Nass');
  const until = +new Date('2027-08-12T11:00');
  assert.deepEqual(JSON.parse(JSON.stringify(J.satsFaktor(save))), { k: 0.9, teile: [{ k: 0.9, text: 'Nass', until: Date.now() + 3_600_000 - (Date.now() + 3_600_000 - J.satsFaktor(save).teile[0].until) }] });
  assert.ok(Math.abs(save.jahr.basis.fx[0].until - until) < 2000);
  api.sats.faktor(0.9, 3_600_000, 'Nass'); assert.equal(save.jahr.basis.fx.length, 1, 'dieselbe Wirkung stapelt nicht, sie beginnt neu');
  api.sats.faktor(1.5, 60_000, 'Schirm', 'schirm');
  assert.equal(Math.round(J.satsFaktor(save).k * 1000), 1350, 'mehrere Faktoren multiplizieren sich');
  at('2027-08-12T10:02'); assert.equal(J.satsFaktor(save).k, 0.9);
  at('2027-08-12T11:01'); assert.deepEqual(J.satsFaktor(save), { k: 1, teile: [] }, 'nach einer Stunde vorbei');
  api.sats.faktor(0.5, 60_000, 'x'); api.sats.faktor(1, 0); assert.equal(J.satsFaktor(save).k, 1, 'aufheben');
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(save))).jahr.basis.fx, save.jahr.basis.fx);
  // Haken im Fenster (welt.js sats)
  at('2027-08-27T10:00'); assert.deepEqual(J.satsFaktor(save), { k: 0.9, teile: [{ k: 0.9, text: 'Nass' }] });
  at('2027-09-27T10:00'); assert.equal(J.satsFaktor(save).k, 1);
  setClock(null);
});

test('Dunkle Karte mit Lichtkegel: Radius und Farbe als Wert des Monats, Lichtinseln, sichtbar nur im Licht; Geburtstags-Extra doppelter Radius', () => {
  const save = fresh('Anders'); env(save);
  at('2027-08-27T10:00'); assert.equal(J.dunkel(), null);
  at('2027-08-28T10:00');
  let d = J.dunkel();
  assert.deepEqual(d, { farbe: '#9B4DFF', augen: true, wolke: ['viktor'], text: 'Zu dunkel. Geh näher ran.', r: 60, inseln: [{ lat: 51.001, lon: 7, r: 30 }], monat: 'm99-probe' });
  J.apiFor(PROBE).inv.add('batterie', 2);
  assert.equal(J.dunkel().r, 100, 'der Radius kommt aus dem Stand des Monats');
  d = J.dunkel();
  const pos = { lat: 51, lon: 7 }, m = n => ({ lat: 51, lon: 7 + n / 69_900 }); // n Meter östlich
  assert.ok(Math.abs(J.meter(pos, m(100)) - 100) < 2);
  assert.deepEqual([J.imLicht(d, pos, m(90)), J.imLicht(d, pos, m(120)), J.imLicht(d, pos, { lat: 51.001, lon: 7.0003 }), J.imLicht(d, null, m(10)), J.imLicht(d, null, { lat: 51.001, lon: 7 }), J.imLicht(null, null, m(999))],
    [true, false, true, false, true, true], 'im Kegel, außerhalb, in der Lichtinsel, ohne Ortung nur die Inseln, ohne Dunkel alles');
  at('2027-08-29T00:00'); assert.equal(J.dunkel(), null);
  // Extra des Geburtstags: doppelter Lichtradius für das Geburtstagskind
  const g0 = b.geburtstag.tag; b.geburtstag.tag = '08-28';
  try { at('2027-08-28T10:00'); const kid = fresh('Sebi'); env(kid); assert.equal(J.dunkel().r, 120); env(save); assert.equal(J.dunkel().r, 100); } finally { b.geburtstag.tag = g0; }
  setClock(null);
});

test('Boss-Werte aus dem Stand des Monats, Feuerwerk mit Farben, Vollbild-Clip im Takt, Gebühren und Aufpreise als Ereignis', () => {
  const save = fresh(), log = env(save);
  // Boss-Schaden und HP als Faktoren (welt.js battle → { hp, dmg })
  const boss = makeBoss(J.bossDef('m99-bulle'), 2), hart = J.modBoss(structuredClone(boss), { hp: 1.5, reward: 1, power: 1, dmg: 2 });
  assert.deepEqual([hart.btc, hart.maxBtc, hart.fast.damage / boss.fast.damage, hart.charged.map(c => c.damage), hart.rageCfg.add[0].damage / boss.rageCfg.add[0].damage], [Math.round(boss.btc * 1.5), Math.round(boss.btc * 1.5), 2, boss.charged.map(c => c.damage * 2), 2]);
  assert.deepEqual(J.modBoss(structuredClone(boss), { hp: 1, reward: 1, power: 1 }), boss);
  const old = b.battle; b.battle = ctx => ({ ...old(ctx), ...(ctx.arena.id === 'm99-stall' && { dmg: 1 + (ctx.save.jahr?.['m99-probe']?.sys?.depot || 0) / 1000 }) });
  try {
    at('2027-08-05T10:00');
    assert.deepEqual(J.battleMods(save, ARENA_BY_ID['m99-stall'], []), { hp: 1, reward: 1, power: 1 });
    J.apiFor(PROBE).state.depot = 500;
    assert.deepEqual(J.battleMods(save, ARENA_BY_ID['m99-stall'], []), { hp: 1, reward: 1, power: 1, dmg: 1.5 }, 'steigende Schwierigkeit aus dem System-Stand');
  } finally { b.battle = old; }
  // Feuerwerk: Dauerbetrieb im Fenster mit Farben, einmalige Show über die Schnittstelle
  at('2027-08-29T23:00'); assert.equal(J.feuerwerk(), null);
  at('2027-08-30T12:00'); assert.deepEqual(J.feuerwerk(), { farben: [4, 6] });
  J.apiFor(PROBE).fx.feuerwerk({ farben: [4, 6], n: 5 }); J.apiFor(PROBE).fx.regen(12);
  assert.deepEqual(log, ['fw:4,6', 'regen:12']);
  // Clip: alle 2 Minuten, Überspringen ab 20 s (die Oberfläche zählt, hier die Regel)
  at('2027-08-28T12:00'); assert.equal(J.clip(), null);
  at('2027-08-29T12:00');
  const c = J.clip();
  assert.deepEqual(c, { skipAb: 20_000, videos: 'moshe', titel: 'Probe-Clip', text: '', jede: 120_000, monat: 'm99-probe' });
  assert.deepEqual([J.clipFaellig(c, 1000, 1000 + 119_999), J.clipFaellig(c, 1000, 1000 + 120_000), J.clipFaellig(null, 0, 1e9)], [false, true, false]);
  // Aufpreise: das Kauf-Ereignis nennt Preis und Grundpreis (Aprilscherz: Differenz um Mitternacht zurück)
  at('2027-08-21T10:00');
  const bought = [], on = b.system.on.buy; b.system.on.buy = e => bought.push(e);
  try { J.buyShop(save, 'm99-brief', EXT.price()); } finally { b.system.on.buy = on; }
  assert.deepEqual(bought, [{ id: 'm99-brief', cost: 3000, base: 2000 }]);
  setClock(null);
});

test('Adventskalender Jahr 2: 24 Türen eines Monats ersetzen die des Vorjahrs im selben Screen; das Gerüst beginnt neu; alle 24 = Belohnung des Monats', () => {
  const save = fresh(); env(save);
  const dez = season(new Date(2027, 11, 24, 12));
  at('2027-08-25T12:00');
  assert.deepEqual([J.kalender(), EXT.doors(), doorList()], [null, null, DOORS], 'vorher gilt der Kalender von 2026');
  save.event.doors = { 1: true, 2: true }; save.event.gifts = { 24: { x: 1 } }; save.event.wichtel = { g: 1 };
  assert.equal(J.kalenderSync(save), false);
  at('2027-08-26T12:00');
  const k = J.kalender();
  assert.deepEqual([k.id, k.doors.length, k.doors[0], k.doors[23].day, k.grandText, k.ohne], ['m99-probe', 24, { place: 'Probe', theme: '', ruether: null, solo: false, id: 'm99-tuer-01', title: 'Probe-Tür 1', day: 1 }, 24, 'Die letzte Tür: der Rüther des Jahres.', ['heiligabend']]);
  assert.deepEqual(doorList().map(d => d.id).slice(0, 2), ['m99-tuer-01', 'm99-tuer-02']);
  assert.equal(doorList().some(d => DOORS.some(o => o.id === d.id)), false, 'keine Tür des Vorjahrs mehr');
  // einmal: Merker des Vorjahrs leer (Türen, Bescherung, Wichteln), dann nie wieder
  assert.equal(J.kalenderSync(save), true);
  assert.deepEqual(save.event, { doors: {}, gifts: {}, wichtel: null, kal: 'm99-probe' });
  save.event.doors[1] = true;
  assert.deepEqual([J.kalenderSync(save), save.event.doors, migrate(JSON.parse(JSON.stringify(save))).event.kal], [false, { 1: true }, 'm99-probe']);
  // Türen wie gehabt (Zustand, Belohnung je Tür); alle 24: die Belohnung des Monats statt des Festlichen
  assert.deepEqual([doorState(save, 1, dez), doorState(save, 2, dez), doorsDone(save)], ['done', 'open', 1]);
  for (let d = 2; d <= 23; d++) assert.equal(completeDoor(save, d, dez).grand, null);
  const n = save.box.length, res = finishDoor(save, 24, { result: 'success' }, dez, rng(2));
  assert.deepEqual([res.ok, res.reward.grand.id, res.reward.grand.rarity, res.reward.grand.skin, save.box.length, save.festive.micha], [true, 'micha', 'legendaer', 'm99-anzug', n + 1, undefined]);
  // jede Tür ist eine spielbare Mission des Monats
  for (const d of doorList()) assert.equal(J.missionFor(save, d.id).id, d.id);
  // nach dem Fenster des Monats gilt wieder die alte Liste
  at('2027-09-02T12:00'); assert.deepEqual([J.kalender(), doorList()], [null, DOORS]);
  assert.throws(() => J.installMonth({ id: 'm97-kal', name: 'x', from: '2027-08-01', to: '2027-08-31', a: { kalender: { doors: [{ id: 'x', title: 'x' }] } } }), /24 Türen/);
  setClock(null);
});

test('Echte GPS-Meter ohne Flugmodus und Sprünge, Wochen-Rangliste zweier Spieler, tägliche Wertung zu fester Uhrzeit mit einer Feed-Meldung, einmal am Tag', async () => {
  const save = fresh(), feed = [], log = env(save, { online: { live: true, players: () => [{ id: 'a', me: true, t: Date.now() }, { id: 'b', t: Date.now() }], ext: () => ({}), postEvent: (k, t) => feed.push(t) } });
  at('2027-08-12T12:00');
  const api = J.apiFor(PROBE), p = n => ({ lat: 51, lon: 7 + n / 69_900, real: true }), t0 = 1_000_000;
  // Bollerwagen-Tour: 100 m in einer Minute zählen, Flugmodus (real: false) nie, 2 km in einer Minute (Auto, Beamen) nie, Pause über 10 Minuten nie
  assert.equal(api.weg(p(0), { t: t0 }), 0, 'der erste Punkt ist nur der Anfang');
  assert.ok(Math.abs(api.weg(p(100), { t: t0 + 60_000 }) - 100) < 2);
  assert.equal(api.weg({ ...p(200), real: false }, { t: t0 + 120_000 }), 0, 'Flugmodus zählt nicht …');
  assert.equal(api.weg(p(300), { t: t0 + 180_000 }), 0, '… und unterbricht die Strecke');
  assert.ok(api.weg(p(380), { t: t0 + 240_000 }) > 70);
  assert.equal(api.weg(p(2380), { t: t0 + 300_000 }), 0, 'Sprung');
  assert.equal(api.weg(p(2400), { t: t0 + 300_000 + 700_000 }), 0, 'lange Pause');
  assert.ok(Math.abs(api.weg(p(2500), { t: t0 + 300_000 + 760_000, maxKmh: 10 }) - 100) < 2);
  // Wochen-Rangliste (Muster jeWoche): Adolf gegen BTC, je Woche der letzte Wert, alte Wochen fallen raus
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk()), mo = Date.UTC(2027, 7, 9, 10), SYNC = { avatar: 'micha', sats: 5, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 9, leader: null };
  const M = async (s, k, d, t) => ({ time: 1, msg: await makeMessage(s, k, clean(k, d), t) });
  const st = merge(emptyState(), [await M(sa, 'sync', { ...SYNC, nickname: 'Adolf' }, mo - 10), await M(sb, 'sync', { ...SYNC, nickname: 'BTC' }, mo - 9),
    await M(sa, 'm99-woche', { km: 3 }, mo), await M(sa, 'm99-woche', { km: 7 }, mo + 86_400_000), await M(sb, 'm99-woche', { km: 12 }, mo + 2 * 86_400_000),
    await M(sa, 'm99-woche', { km: 2 }, mo + 7 * 86_400_000), await M(sb, 'm99-woche', { km: 1 }, mo + 14 * 86_400_000)]);
  const fach = extSlot(st, 'm99-woche'), w = wocheOf(mo), players = Object.entries(st.players).map(([id, x]) => ({ id, nickname: x.nickname }));
  assert.deepEqual(Object.keys(fach).map(Number), [w + 1, w + 2], 'nur die letzten zwei Wochen bleiben');
  assert.deepEqual(wochenRang(fach, w + 1, 'km', players).map(r => [r.nickname, r.km]), [['Adolf', 2]]);
  assert.deepEqual(wochenRang({ [w]: { [sa.id]: { km: 7 }, [sb.id]: { km: 12 } } }, w, 'km', players).map(r => [r.nickname, r.km]), [['BTC', 12], ['Adolf', 7]]);
  assert.deepEqual([wocheOf(Date.UTC(2027, 7, 15, 22, 59)), wocheOf(Date.UTC(2027, 7, 15, 23, 0))], [w, w + 1], 'Wochenwechsel Montag 0 Uhr (feste Zeit UTC+1)');
  assert.equal(clean('m99-woche', { km: 'x' }), null);
  // tägliche Wertung um 18 Uhr: einmal am Tag, mit einer Feed-Meldung vom Sprecher der Online-Welt
  at('2027-08-12T17:59'); J.tick(); assert.deepEqual([api.state.log, feed], [[], []]);
  at('2027-08-12T18:00'); J.tick(); J.tick();
  assert.deepEqual([api.state.log, feed], [['wertung:2027-08-12'], ['Lichtwertung: die Probe führt.']]);
  at('2027-08-13T09:00'); J.tick(); assert.equal(api.state.log.length, 1, 'am nächsten Tag erst wieder ab 18 Uhr');
  at('2027-08-13T20:30'); J.tick(); assert.deepEqual([api.state.log, feed.length], [['wertung:2027-08-12', 'wertung:2027-08-13'], 2]);
  // der andere Spieler ist Sprecher (kleinere Kennung, in den letzten 36 Stunden da): dieses Gerät wertet, sendet aber nichts
  const s2 = fresh(), feed2 = []; env(s2, { online: { live: true, players: () => [{ id: 'z', me: true, t: Date.now() }, { id: 'b', t: Date.now() }], ext: () => ({}), postEvent: (k, t) => feed2.push(t) } });
  at('2027-08-14T18:30'); J.tick();
  assert.deepEqual([J.apiFor(PROBE).state.log, feed2, J.sprecher()], [['wertung:2027-08-14'], [], false]);
  env(s2, { online: { live: true, players: () => [{ id: 'z', me: true, t: Date.now() }, { id: 'b', t: Date.now() - 40 * 3600_000 }], ext: () => ({}), postEvent: () => {} } });
  assert.equal(J.sprecher(), true, 'ist der andere seit 36 Stunden weg, übernimmt dieses Gerät');
  // einmal am Tag als Baustein (Geschenk, Postkarte, Wasserbombe)
  env(save); at('2027-08-15T10:00');
  assert.deepEqual([api.einmalAmTag('karte'), api.einmalAmTag('karte'), api.einmalAmTag('bombe')], [true, false, true]);
  at('2027-08-16T10:00'); assert.equal(api.einmalAmTag('karte'), true);
  assert.equal(log.filter(x => x.startsWith('toast')).length, 0);
  setClock(null);
});

test('Rüther Wrapped mit Karten der Monate, Deko, die nach dem Fenster bleibt, Stop-Ereignis mit Ort, gemeinsamer Bau mit Zeitpunkt (Pflege und Verfall)', async () => {
  const save = fresh(); env(save);
  // Die echten Monate liefern eigene Karten und eigene bleibende Deko (zwischen dem 31.7. und dem 28.12. beginnen vier weitere):
  // gezählt wird, was der Probemonat beiträgt, und dass die Karten des Grundspiels dabei bleiben, wie sie sind.
  const probe = list => list.filter(c => (c.jahr || c.id).startsWith('m99-')), grund = list => list.filter(c => !/^m\d\d-/.test(c.id)).map(c => c.id);
  at('2027-07-31T12:00'); const vor = wrappedCards(save).cards;
  assert.deepEqual(probe(vor), [], 'vor dem Start keine Karte');
  at('2027-12-28T12:00');
  J.apiFor(PROBE).state.depot = 4321;
  const cards = wrappedCards(save).cards;
  assert.deepEqual([probe(cards), cards.at(-1).id, grund(cards)], [[{ id: 'm99-depot', label: 'Höchster Depotstand', value: 4321, unit: 'Sats', note: 'Probe-Index: plus 70 Prozent.', face: 'christian' }], 'm99-depot', grund(vor)],
    'genau eine Karte mehr, hinter denen des Grundspiels');
  // Deko nach dem Fenster: nur wenn der Monat sie dauerhaft macht (hier: Lichter im Inventar)
  assert.deepEqual(probe(J.deco({ lat: 51, lon: 7 })), []);
  J.apiFor(PROBE).inv.add('lichter');
  assert.deepEqual(probe(J.deco({ lat: 51, lon: 7 })).map(d => [d.id, d.jahr]), [['haus', 'm99-probe']]);
  at('2027-08-05T12:00'); assert.equal(J.deco({ lat: 51, lon: 7 }).some(d => d.id === 'haus'), false, 'im Fenster gilt deco');
  // Stop-Ereignis trägt Gebühr und Ort (Kerze am Stop = Lichtinsel)
  const got = [], on = b.system.on.stop; b.system.on.stop = e => got.push(e);
  try { J.emit('stop', { id: 's1', name: 'Kiosk', sats: 20, superCoin: false, fee: 10, lat: 51.1, lon: 7.1 }); } finally { b.system.on.stop = on; }
  assert.deepEqual(got, [{ id: 's1', name: 'Kiosk', sats: 20, superCoin: false, fee: 10, lat: 51.1, lon: 7.1 }]);
  // gemeinsamer Bau mit Zeitpunkt des letzten Beitrags je Feld
  const sa = await signerFromJwk(await newKeyJwk()), t0 = Date.now() - 5000, SYNC = { nickname: 'Adolf', avatar: 'micha', sats: 5, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 9, leader: null };
  const st = merge(emptyState(), [{ time: 1, msg: await makeMessage(sa, 'sync', clean('sync', SYNC), t0) }, { time: 2, msg: await makeMessage(sa, 'm99-pflege', clean('m99-pflege', { holz: 30 }), t0 + 1) }, { time: 3, msg: await makeMessage(sa, 'm99-pflege', clean('m99-pflege', { holz: 20 }), t0 + 2) }]);
  assert.deepEqual(extSlot(st, 'm99-pflege'), { sum: { holz: 50 }, von: { [sa.id]: { holz: 50 } }, zeit: { holz: t0 + 2 } });
  setClock(null);
});

test('Die gemeinsamen Dateien des Fundaments 2 nennen keinen Monat beim Namen und laufen ohne DOM; die Anleitung beschreibt jeden Baustein', () => {
  const read = f => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
  for (const f of ['js/kurs.js', 'js/jahr/btc.js', 'js/jahr/figuren.js', 'js/jahr/feier.js', 'js/ticker.js', 'js/advent.js', 'js/advent-ui.js', 'js/fireworks.js', 'js/progress.js'])
    assert.equal(/m(0[1-79]|1[0-2])-[a-z]+/.test(read(f).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '')), false, `${f} nennt einen Monat im Code`);
  assert.equal(/^import /m.test(read('js/kurs.js')), false, 'js/kurs.js ist rein und ohne Importe (läuft im Spiel und in der Action)');
  const doc = read('docs/jahr-2027.md');
  for (const wort of ['api.kurs()', 'steigt(', 'seitStart', 'charter: z =>', 'geburtstag: {', "art: 'kerze'", 'mutter-rubbert', "type: 'teller'", 'ablage: true', 'mitnehmen', 'units: 5', 'scale: c =>', 'sperren: [', 'staerken: [',
    'api.sats.faktor(', 'dunkel: (z, api)', 'feuerwerk: z =>', 'clip: z =>', 'kalender: {', 'jeWoche(', 'api.weg(e)', 'taeglich: {', 'feedEinmal(', 'einmalAmTag(', 'wrapped: c =>', 'dekoBleibt:', 'zeit: true', 'docs/jahr/<monat>-plan.md', 'js/jahr/figuren.js'])
    assert.ok(doc.includes(wort), `docs/jahr-2027.md beschreibt ${wort}`);
});

test('Vor ihrem Datum ist keine der neuen Mechaniken sichtbar; ohne Monate verhält sich der Kern wie vorher', () => {
  const save = fresh(); env(save);
  // eine Stunde vor dem Start des Probemonats: von ihm ist nichts da (am 31.7. läuft der Juli mit eigenem Charter-Ziel und eigenem Stand)
  at('2027-07-31T23:00');
  assert.deepEqual([ziele(), J.dunkel(), J.clip(), J.feuerwerk(), J.kalender(), J.geburtstag(save), J.sperren(save), J.staerken(save), J.satsFaktor(save), EXT.doors(), EXT.hut(), EXT.adText()],
    [[], null, null, null, null, null, { kampf: {}, quest: {} }, {}, { k: 1, teile: [] }, null, false, null]);
  J.tick();
  assert.equal(save.jahr?.['m99-probe'], undefined, 'der Spielstand bleibt unberührt');
  // und bevor irgendein Monat begonnen hat (3.1.2027, der Januar beginnt am 7.1.), gilt dasselbe für das ganze Spiel, ungefiltert
  const s0 = fresh(); env(s0);
  at('2027-01-03T23:00');
  assert.deepEqual([J.charterZiele(), J.dunkel(), J.clip(), J.feuerwerk(), J.kalender(), J.geburtstag(s0), J.sperren(s0), J.staerken(s0), J.satsFaktor(s0), EXT.hut(), EXT.adText()],
    [[], null, null, null, null, null, { kampf: {}, quest: {} }, {}, { k: 1, teile: [] }, false, null]);
  J.tick();
  assert.equal(s0.jahr, undefined, 'der Spielstand bleibt unberührt');
  // das laufende Weihnachts-/Neujahrs-Event 2026 und der Kalender 2026: unverändert
  at('2026-12-24T12:00');
  assert.deepEqual([J.kalender(), doorList(), J.kalenderSync(save), 'kal' in save.event, J.kurs(), J.satsFaktor(save).k, J.arenenMitOrt().length], [null, DOORS, false, false, null, 1, 0]);
  at('2027-01-06T12:00'); assert.deepEqual([doorList(), J.kalender()], [DOORS, null]);
  setClock(null);
});
