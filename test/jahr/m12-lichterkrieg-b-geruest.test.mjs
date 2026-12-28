// Lichterkrieg, Agent B: Das Gerüst von 2026 (Schnee und Deko über season(), Glühwein-Buden, Wichteln, Bescherung, Silvester, Neujahr)
// läuft im Dezember 2027 und Januar 2028 wieder und verträgt sich mit dem Monat, ohne umgebaut zu sein. Dazu Rüther Wrapped 2027:
// die Karten aller Monate, das Ergebnis des Lichterduells und der höchste Depotstand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock, seasonNow } from '../../js/clock.js';
import { season } from '../../js/season.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward } from '../../js/progress.js';
import { updateSpawns } from '../../js/spawn.js';
import { festShare, gluehwein, itemName, candles, adventSundays } from '../../js/xmas.js';
import { wichtelYear } from '../../js/online-merge.js';
import { packWichtel, openWichtel, wichtelReady } from '../../js/wichtel.js';
import { GIFTS, giftState, openGift } from '../../js/bescherung.js';
import { doorList, DOORS } from '../../js/advent.js';
import * as NY from '../../js/silvester.js';
import * as D from '../../js/jahr/m12-lichterkrieg/b/duell.js';
import { haengen, ZEIT } from '../../js/jahr/m12-lichterkrieg/b/system.js';

const ID = 'm12-lichterkrieg', M = J.monat(ID);
const at = s => setClock(new Date(s));
const S = s => season(new Date(s));
function fresh(nickname = 'Adolf') {
  const s = emptySaveV3();
  s.profile = { nickname, avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => {}, toast: t => log.push(`toast:${t}`), popup: async o => { log.push(`popup:${o.title}`); return null; }, sfx: () => {}, haptic: () => {}, xp: () => {},
    open: () => {}, back: () => {}, busy: () => false, online: null, pos: () => null, kurs: () => null, fx: { regen() {}, feuerwerk() {} }, ...extra });
  return log;
}
const api = () => J.apiFor(M);
ZEIT.echt = () => Date.now();

test('season() gilt jedes Jahr: Advent, Wichteln, Bescherung, Wrapped, Silvester, Neujahr laufen im Dezember 2027 und Januar 2028 wie im Vorjahr', () => {
  // 28. bis 30.11.: Die Rubberts sind schon da, das Gerüst beginnt wie immer am 1.12.
  for (const tag of ['2027-11-28T12:00', '2027-11-30T23:59']) assert.deepEqual([S(tag).active, S(tag).look, S(tag).doorMax, J.zeit(M, new Date(tag)).aktiv], [false, 'normal', 0, true]);
  const bild = s => ({ look: s.look, tuer: s.doorMax, wichteln: s.wichteln, xmas: s.xmas, gift: s.giftDay, wrapped: s.wrapped, rally: s.rallyPct, crash: s.crash, silvester: s.silvester, feuerwerk: s.fireworks, blei: s.blei, vows: s.vows, kieser: s.kieser });
  const X = { wichteln: false, xmas: false, gift: 0, wrapped: false, rally: 0, crash: false, silvester: false, feuerwerk: false, blei: false, vows: false, kieser: false };
  assert.deepEqual(bild(S('2027-12-01T08:00')), { ...X, look: 'advent', tuer: 1 });
  assert.deepEqual(bild(S('2027-12-20T12:00')), { ...X, look: 'advent', tuer: 20, wichteln: true });
  assert.deepEqual(bild(S('2027-12-23T18:00')), { ...X, look: 'advent', tuer: 23, wichteln: true }, 'der Abend der letzten Lichtwertung ist der letzte Wichteltag');
  assert.deepEqual(bild(S('2027-12-24T18:00')), { ...X, look: 'fest', tuer: 24, xmas: true, gift: 24 });
  assert.deepEqual(bild(S('2027-12-28T12:00')), { ...X, look: 'fest', tuer: 24, xmas: true, gift: 28, wrapped: true, rally: 20 });
  assert.deepEqual(bild(S('2027-12-31T23:30')), { ...X, look: 'silvester', tuer: 24, wrapped: true, rally: 50, silvester: true, feuerwerk: true, blei: true });
  assert.deepEqual(bild(S('2028-01-01T01:00')), { ...X, look: 'silvester', tuer: 24, rally: 60, feuerwerk: true, blei: true, vows: true });
  assert.deepEqual(bild(S('2028-01-02T12:00')), { ...X, look: 'silvester', tuer: 24, crash: true, vows: true, kieser: true }, 'der Tag der Stromrechnung ist auch der Tag des Crashs');
  assert.deepEqual([S('2028-01-06T20:00').active, S('2028-01-07T00:00').active, J.zeit(M, new Date('2028-01-06T20:00')).aktiv, J.zeit(M, new Date('2028-01-07T00:00')).aktiv], [true, false, true, false], 'Gerüst und Monat enden zusammen am 6.1.');
  // Tag für Tag dieselben Schalter wie ein Jahr zuvor (nur die Jahreszahl fürs Feuerwerk zählt weiter)
  for (let i = 0; i < 37; i++) {
    const alt = new Date(2026, 11, 1 + i, 19), neu = new Date(2027, 11, 1 + i, 19);
    assert.deepEqual({ ...season(neu), newYear: 0 }, { ...season(alt), newYear: 0 }, neu.toDateString());
    assert.equal(season(neu).newYear, season(alt).newYear + 1);
  }
  assert.deepEqual(adventSundays(2027).map(d => `${d.getDate()}.${d.getMonth() + 1}.`), ['28.11.', '5.12.', '12.12.', '19.12.'], 'der 1. Advent 2027 ist der 28.11.: Start des Monats');
  assert.deepEqual([candles(new Date('2027-11-28T12:00')), candles(new Date('2027-12-19T12:00'))], [1, 4]);
  at('2027-12-10T12:00'); assert.equal(seasonNow().look, 'advent', 'die Event-Uhr des Spiels liefert dasselbe');
  setClock(null);
});

test('Der Monat tauscht nichts, was dem Gerüst gehört: Glühwein-Buden, Shop-Namen, Preise, Feuerwerk und Karte bleiben, wie sie im Dezember sind', () => {
  const save = fresh(); env(save);
  save.questLog['m11-licht-an'] = { done: true };
  for (let t = J.von(M.from) + 12 * 3_600_000; t < J.bis(M.to); t += 86_400_000) {
    setClock(new Date(t));
    const wann = new Date(t).toDateString();
    assert.equal(EXT.stop(), null, `${wann}: Stops behalten Bild und Sprüche (im Dezember die Glühwein-Bude)`);
    assert.deepEqual([EXT.item('supercoin'), EXT.item('lockmodul'), EXT.band(), EXT.price()], [null, null, null, 1], `${wann}: Shop`);
    assert.deepEqual([J.clip(), J.dunkel(), J.feuerwerk(), J.satsFaktor(save).k], [null, null, null, 1], `${wann}: kein Clip, keine dunkle Karte, kein eigenes Feuerwerk, kein Sats-Faktor`);
    assert.deepEqual(J.sperren(save), { kampf: {}, quest: {} }, `${wann}: nichts gesperrt (die Dosenbier-Sperre des Blackouts endet mit dem 1. Advent)`);
    assert.deepEqual(J.look().ids, [ID], `${wann}: nur dieser Monat läuft`);
  }
  // die Namen des Gerüsts kommen durch: Schoko-Goldtaler und Plätzchenduft im Dezember, sonst die normalen
  assert.deepEqual([itemName('supercoin', true), itemName('lockmodul', true), itemName('supercoin', false)], ['Schoko-Goldtaler', 'Plätzchenduft', 'Super-Münze']);
  assert.deepEqual(gluehwein([1000, 2000], 3000), { times: [], sway: true }, 'der dritte Glühwein in einer Stunde schwankt wie 2026');
  // am 2.1. halbiert der Crash die Shop-Preise; der Monat rechnet nicht dazwischen
  assert.deepEqual([NY.shopMult(S('2028-01-02T12:00')), NY.shopMult(S('2028-01-03T12:00'))], [0.5, 1]);
  setClock(null);
});

test('Spawns im Dezember 2027: Festliche Rüther des Gerüsts und Lichterketten-Rüther des Monats nebeneinander', () => {
  env(fresh());
  at('2027-12-10T12:00');
  const zaehle = tag => {
    at(tag);
    let seed = 5, n = 0; const z = { fest: 0, lichterkette: 0 }, rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 500; i++) for (const s of updateSpawns({ spawns: [], player: { lat: 51, lon: 7 }, arenas: [], ruethers: RUETHERS, now: 1000 + i, rng, festive: festShare(seasonNow()), skins: J.spawnRules().skins })) { n++; if (s.skin) z[s.skin]++; }
    return { fest: z.fest / n, kette: z.lichterkette / n, andere: Object.keys(z).length };
  };
  const advent = zaehle('2027-12-10T12:00'), fest = zaehle('2027-12-26T12:00'), vorher = zaehle('2027-11-29T12:00'), januar = zaehle('2028-01-03T12:00');
  assert.ok(Math.abs(advent.fest - 0.12) < 0.03 && Math.abs(advent.kette - 0.22) < 0.04, `Advent: ${JSON.stringify(advent)}`);
  assert.ok(Math.abs(fest.fest - 0.24) < 0.04 && Math.abs(fest.kette - 0.19) < 0.04, `24. bis 29.12., Festliche doppelt: ${JSON.stringify(fest)}`);
  assert.ok(vorher.fest === 0 && Math.abs(vorher.kette - 0.25) < 0.04 && januar.fest === 0 && Math.abs(januar.kette - 0.25) < 0.04, 'vor dem 1.12. und im Januar nur Lichterketten');
  assert.equal(advent.andere, 2);
  setClock(null);
});

test('Wichteln und Bescherung 2027: laufen mit geleerten Merkern neu, der Stand des Lichterduells stört sie nicht und sie ihn nicht', async () => {
  const save = fresh(), log = env(save);
  // Merker aus 2026: Kalender, Bescherung und Wichteln sind dort erledigt
  save.event = { ...save.event, doors: { 1: true, 24: true }, gifts: { 24: { t: 1 }, wichtel: { moshe: true } }, wichtel: { g: 1, s: 1 } };
  at('2027-12-05T12:00'); J.tick();
  api().state.lager = { kette: 3, rentier: 0, stern: 0 }; await haengen(api());
  assert.deepEqual(save.event.doors, { 1: true, 24: true }, 'der Monat fasst die Merker des Gerüsts nie an');
  assert.equal(giftState(save, 24, S('2027-12-24T12:00')), 'open', 'ohne Leeren gälte die Bescherung von 2026 als ausgepackt');
  // Zusammenführung: Der Adventskalender Jahr 2 von Agent A ist da. Der Rahmen leert die Merker mit ihm (kalenderSync: js/app.js ruft es
  // beim Laden und einmal je Tag), genau einmal; diese Hälfte ruft api.weihnachtenNeu() nicht selbst (test/jahr/naehte.test.mjs).
  assert.deepEqual([J.kalender().id, doorList() === DOORS, J.kalenderSync(save), J.kalenderSync(save)], [ID, false, true, false], 'der Kalender Jahr 2 leert die Merker von 2026, einmal');
  assert.deepEqual([save.event.doors, save.event.gifts, save.event.wichtel, save.event.kal], [{}, {}, null, ID]);
  const duell = JSON.stringify(save.jahr[ID]);
  // Wichteln 20. bis 23.12.2027 (feste deutsche Zeit, wie die Wertung des Lichterduells)
  assert.deepEqual([wichtelYear(Date.UTC(2027, 11, 19, 22, 59)), wichtelYear(Date.UTC(2027, 11, 19, 23)), wichtelYear(Date.UTC(2027, 11, 23, 22, 59)), wichtelYear(Date.UTC(2027, 11, 23, 23))], [0, 2027, 2027, 0]);
  assert.equal(packWichtel(save, S('2027-12-19T12:00'), 0, 0), false);
  assert.equal(packWichtel(save, S('2027-12-21T12:00'), 2, 3), true);
  assert.deepEqual(save.event.wichtel, { g: 2, s: 3 });
  // Bescherung 24. bis 29.12.2027: jeder Tag genau einmal, das Wichtelgeschenk dazu
  assert.deepEqual([giftState(save, 24, S('2027-12-23T23:00')), giftState(save, 24, S('2027-12-24T08:00')), giftState(save, 25, S('2027-12-24T08:00'))], ['locked', 'ready', 'locked']);
  assert.ok(wichtelReady(save, S('2027-12-24T08:00')) && openWichtel(save, S('2027-12-24T08:00'), [{ id: 'a', nickname: 'BTC', avatar: 'micha', g: 1, s: 2 }, { id: 'b', nickname: 'Adolf', avatar: 'micha', g: 2, s: 3 }], 'b'));
  for (const g of GIFTS) {
    const s = S(`2027-12-${g.day}T12:00`);
    assert.ok(openGift(save, g.day, s, { now: new Date(`2027-12-${g.day}T12:00`).getTime() }), `Geschenk vom ${g.day}.12.2027`);
    assert.equal(openGift(save, g.day, s), null, 'genau einmal');
  }
  assert.equal(giftState(save, 29, S('2027-12-30T12:00')), 'open');
  assert.equal(JSON.stringify(save.jahr[ID]), duell, 'der Stand des Lichterduells bleibt dabei, wie er war');
  // und umgekehrt: Wertungen, Ergebnis und Stromrechnung lassen save.event in Ruhe
  const ev = JSON.stringify(save.event);
  for (const tag of ['2027-12-22T18:00', '2027-12-23T18:00', '2027-12-31T23:30', '2028-01-02T09:00', '2028-01-06T19:00', '2028-01-07T09:00']) { at(tag); J.tick(); J.emit('stop', { id: 's' }); J.emit('day', { day: 1 }); }
  await new Promise(r => setTimeout(r, 50));
  assert.equal(JSON.stringify(save.event), ev);
  assert.ok(log.includes('popup:Die Rubberts sind heller') && log.includes('popup:Stromrechnung'), 'Ergebnis und Stromrechnung kamen trotzdem');
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(save))).event.gifts, save.event.gifts, 'der Spielstand lädt mit beidem');
  setClock(null);
});

test('Silvester 2027 und Neujahr 2028: Login-Bonus, Mitternacht, Vorsätze, Crash und der Baum am 6.1. feuern wieder, obwohl die Merker von 2026/27 gesetzt sind', () => {
  const save = fresh(); env(save);
  const d = s => new Date(s);
  Object.assign(NY.ny(save), { bonus: 2027, midnight: 2027, heard: 2027, treeOut: 2027, wrapped: 2026, crash: NY.dayId(d('2027-01-02T12:00')), hourly: { '2027:9': true }, blei: { [NY.dayId(d('2026-12-31T12:00'))]: { r: 'micha', i: 0 } } });
  at('2027-12-31T23:30');
  const bonus = NY.loginBonus(save, d('2027-12-31T23:30'), S('2027-12-31T23:30'));
  assert.deepEqual([bonus.year, bonus.sats, NY.loginBonus(save, d('2027-12-31T23:40'), S('2027-12-31T23:40'))], [2028, 2028, null]);
  assert.equal(NY.partyYear(d('2027-12-31T23:30')), 2028);
  assert.ok(NY.msToMidnight(d('2027-12-31T23:30')) === 30 * 60_000);
  assert.ok(NY.claimHour(save, d('2027-12-31T16:00'), 1), 'Neujahr anderswo, jede volle Stunde');
  assert.ok(NY.castBlei(save, d('2027-12-31T20:00'), S('2027-12-31T20:00')), 'Bleigießen');
  assert.equal(NY.bleiToday(save, d('2027-12-31T20:00')).line.includes('2027'), false, 'die Sprüche nennen das neue Jahr, nicht das alte');
  assert.deepEqual([NY.midnightDue(save, d('2028-01-01T00:30')), NY.midnightDue(save, d('2028-01-01T02:30'))], [true, false]);
  NY.markMidnight(save, d('2028-01-01T00:30')); assert.equal(NY.midnightDue(save, d('2028-01-01T00:40')), false);
  assert.deepEqual([NY.vowsToHear(save, d('2028-01-01T10:00')), !!NY.hearVows(save, d('2028-01-01T10:00')), NY.vowsToHear(save, d('2028-01-02T10:00'))], [true, true, false]);
  assert.equal(NY.vowState(save, d('2028-01-02T10:00')).vow.id, 'viktor');
  assert.deepEqual([NY.crashDue(save, d('2028-01-02T10:00'), S('2028-01-02T10:00')), NY.crashDue(save, d('2028-01-03T10:00'), S('2028-01-03T10:00'))], [true, false]);
  assert.deepEqual([NY.treeOutDue(save, d('2028-01-06T17:59')), NY.treeOutDue(save, d('2028-01-06T18:00'))], [false, true]);
  assert.deepEqual(NY.eventPhase(d('2027-12-10T12:00')).id, 'advent');
  assert.deepEqual([NY.eventPhase(d('2027-12-26T12:00')).id, NY.eventPhase(d('2027-12-31T12:00')).id, NY.eventPhase(d('2028-01-03T12:00')).id], ['weihnachten', 'silvester', 'neujahr']);
  setClock(null);
});

test('Rüther Wrapped 2027 (27. bis 31.12.): das ganze Jahr mit den Bestwerten der Monats-Events, dem Ergebnis des Lichterduells und dem höchsten Depotstand', async () => {
  assert.deepEqual(['2027-12-26T23:59', '2027-12-27T00:00', '2027-12-31T23:59', '2028-01-01T00:00'].map(t => S(t).wrapped), [false, true, true, false]);
  // jeder Monat des Jahres liefert seine Karte(n)
  for (const m of J.MONATE) assert.equal(typeof m.b.wrapped, 'function', `${m.id}: wrapped`);
  // ein gespieltes Jahr: Januar-Depot, dazu ein gewonnener Lichterkrieg mit eigenem Anteil
  let save = fresh();
  save.jahr = { 'm01-wallstreet': { sys: { hoch: 43_210 } }, [ID]: { sys: { auftakt: true, eigen: { kette: 120, rentier: 30, stern: 12 }, ende: { h: 4160, r: 4056, sieger: 'h' } } } };
  save = migrate(JSON.parse(JSON.stringify(save)));
  env(save);
  at('2027-12-28T12:00');
  const karten = EXT.wrapped(save), je = id => karten.filter(k => k.id.startsWith(id.slice(0, 3)));
  for (const k of karten) assert.ok(/^m(0[1-9]|1[0-2])-/.test(k.id) && typeof k.label === 'string' && Number.isFinite(k.value), `${k.id}: Karte mit Zahl`);
  // gezählt je Kürzel (m05-zingst und m05-mai teilen sich m05; die Kur liefert keine Karte, ihre Kennungen tragen das Kürzel m02)
  assert.ok(karten.length <= 24 && karten.length === [...new Set(J.MONATE.map(m => m.id.slice(0, 3)))].reduce((n, k) => n + je(k).length, 0), 'keine Karte fällt hinten herunter');
  assert.deepEqual(karten.find(k => k.id === 'm01-depot')?.label, 'Höchster Depotstand');
  assert.equal(karten.find(k => k.id === 'm01-depot').value, 43_210);
  assert.deepEqual(je(ID), [
    { id: 'm12-duell', label: 'Lichterduell gegen die Rubberts', value: 4160, unit: 'Lichter', face: 'hildegard', note: 'Gewonnen. Die Rubberts kamen auf 4.056. Hildegards Haus leuchtet das ganze Jahr.' },
    { id: 'm12-lichter', label: 'Selbst an Hildegards Haus gehängt', value: 1200 + 750 + 600, unit: 'Lichter', face: 'christian', note: '120 Lichterketten, 30 Rentiere, 12 Sterne.' },
  ]);
  for (const id of ['m02-alaaf', 'm04-ostern', 'm05-mai', 'm06-sommerfest', 'm07-splash', 'm08-ibiza', 'm09-mosel']) assert.ok(je(id).length >= 1, `${id}: Bestwert des Monats-Events`);
  // im Wrapped des Spiels: die alten Karten zuerst, dann die des Jahres; 2026 gesehen heißt nicht 2027 gesehen
  const W = NY.wrappedCards(save), ids = W.cards.map(c => c.id);
  assert.deepEqual(ids.slice(0, 3), ['catches', 'fav', 'arena']);
  assert.ok(ids.indexOf('m01-depot') > ids.indexOf('days') && ids.at(-2) === 'm12-duell' && ids.at(-1) === 'm12-lichter', 'der Dezember steht am Ende des Jahres');
  NY.ny(save).wrapped = 2026;
  assert.notEqual(NY.ny(save).wrapped, new Date('2027-12-28T12:00').getFullYear(), 'das Wrapped 2027 gilt als noch nicht gesehen');
  // verloren, und nichts selbst aufgehängt
  const pech = fresh(); pech.jahr = { [ID]: { sys: { ende: { h: 500, r: 1860, sieger: 'r' } } } }; env(pech);
  assert.deepEqual(EXT.wrapped(migrate(JSON.parse(JSON.stringify(pech)))).filter(k => k.id.startsWith('m12-')).map(k => [k.id, k.value, k.note]), [['m12-duell', 500, 'Verloren. Die Rubberts kamen auf 1.860.']]);
  // nie dabei gewesen oder vor der Entscheidung: keine Karte, die etwas verrät
  const neu = fresh(); env(neu);
  assert.deepEqual(EXT.wrapped(neu).filter(k => k.id.startsWith('m12-')), []);
  at('2027-12-20T12:00'); J.tick();
  assert.deepEqual(EXT.wrapped(neu).filter(k => k.id.startsWith('m12-')), [], 'vor dem 23.12. steht kein Ergebnis da');
  at('2027-11-27T12:00'); assert.deepEqual(EXT.wrapped(save).filter(k => k.id.startsWith('m12-')), [], 'und vor dem 1. Advent gar nichts vom Dezember');
  setClock(null);
});
