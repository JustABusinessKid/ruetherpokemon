// Hagener Summer Splash, Agent B: System „Wasserbomben“. Spielstand, Zeit, Grenzfälle, kaputte Stände; die Online-Art mit signierten
// Nachrichten durch die echte Zusammenführung (js/online-merge.js, tools/online-sync.mjs); zwei Geräte an einer Online-Welt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as J from '../../js/jahr/index.js';
import { setClock, now } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHER_BY_ID, ARENA_BY_ID } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward } from '../../js/progress.js';
import { makeFighter } from '../../js/battle.js';
import { emptyState, loadState, merge, clean, validate, newKeyJwk, signerFromJwk, makeMessage, toAppState, extSlot } from '../../js/online-merge.js';
import { runSync } from '../../tools/online-sync.mjs';
import { tagOf } from '../../js/jahr/muster.js';
import welt from '../../js/jahr/m07-splash/welt.js';
import { ART, bombenArt, clean as cleanSys, werfen, auspacken, antworten, kroenen, wertung, sicht, heute, trocknen, nassFaktoren, ruheAus, genitiv, START, ENDE, PRO_TAG, EIMER, SCHIRME, NASS_MS } from '../../js/jahr/m07-splash/b/bomben.js';
import { html, screen, takt } from '../../js/jahr/m07-splash/b/screen.js';

const M = J.monat('m07-splash');
const at = s => setClock(new Date(s));
const SYNC = { avatar: 'micha', sats: 5, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 9, leader: null };
const warte = () => new Promise(r => setTimeout(r, 250)); // Zusammenführung: Signieren und Mergen brauchen unter Last (voller Testlauf) mehr als die früheren 30 ms

// Eine Online-Welt mit zwei Geräten: Jedes signiert seine Nachrichten selbst, die Welt prüft und führt sie zusammen wie die GitHub Action.
async function zweiGeraete() {
  const world = { state: emptyState(), n: 0, feed: [], msgs: [], an: true };
  async function geraet(nickname, team) {
    const signer = await signerFromJwk(await newKeyJwk()), save = emptySaveV3(), log = [];
    save.profile = { nickname, avatar: 'micha', token: 't' };
    for (const id of team) catchReward(save, id, 'normal', 1);
    let last = 0;
    const post = async (kind, d) => {
      const c = clean(kind, d);
      if (!c || !world.an) return null;
      const t = last = Math.max(+now(), last + 1), msg = await validate(await makeMessage(signer, kind, c, t), t + 1000);
      assert.ok(msg, `signierte Nachricht ${kind} gilt`);
      world.msgs.push(msg);
      world.state = merge(world.state, [{ time: ++world.n, msg }]);
      return {};
    };
    const online = {
      get live() { return world.an; }, sendExt: post, ext: kind => (world.an ? structuredClone(extSlot(world.state, kind) ?? {}) : null), // null = kein Stand geladen (js/online.js ext)
      players: () => Object.entries(world.state.players).map(([id, p]) => ({ id, nickname: p.nickname, avatar: p.avatar, me: id === signer.id, t: p.t })),
      postEvent: (kind, text) => { world.feed.push(`${nickname} ${text}`); },
    };
    await post('sync', { ...SYNC, nickname });
    const use = () => { J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async () => null, sfx: () => {}, haptic: () => {}, busy: () => false, online }); return J.apiFor(M); };
    return { nickname, id: signer.id, signer, save, log, online, use };
  }
  at('2027-07-03T12:00');
  ruheAus(); // Wartezeit aus einem früheren Test aufheben (die Uhr springt hier zurück)
  return { world, a: await geraet('Adolf', ['christian', 'micha']), b: await geraet('BTC', ['hildegard', 'viktor']) };
}

test('Spielstand: frischer Stand, kaputte und bearbeitete Stände werden bereinigt, nichts wirft', () => {
  assert.deepEqual(cleanSys(null), { seit: {}, nass: {}, wurf: [0, 0], antwort: [], log: [], geworfen: 0, treffer: 0, nassGeworden: 0, abgewehrt: 0, krone: 0 });
  const id = 'a'.repeat(43);
  const roh = { seit: { [id]: 5.7, kurz: 9, [`${'b'.repeat(43)}`]: -1 }, nass: { christian: 99, moshe: 5, viktor: 'x', __proto__: 1 }, wurf: [20_000.9, 99], antwort: [{ to: id, a: 'h', r: 'micha', böse: 1 }, { to: id, a: 'x', r: 'micha' }, { to: 'kurz', a: 's', r: 'micha' }, 'x'],
    log: [{ k: 'nass', n: 'B'.repeat(80), r: 'viktor', t: 7 }, { k: 'erfunden', n: 'x', r: 'viktor' }, { k: 'wurf', n: 5, r: 'niemand' }, null], geworfen: -3, treffer: '12', nassGeworden: NaN, abgewehrt: 2.9, krone: 9, fremd: 'weg' };
  const sauber = cleanSys(roh);
  assert.deepEqual(sauber, { seit: { [id]: 5 }, nass: { christian: 99 }, wurf: [20_000, PRO_TAG], antwort: [{ to: id, a: 'h', r: 'micha' }], log: [{ k: 'nass', n: 'B'.repeat(24), r: 'viktor', t: 7 }], geworfen: 0, treffer: 12, nassGeworden: 0, abgewehrt: 2, krone: 2 });
  assert.deepEqual(cleanSys(structuredClone(sauber)), sauber, 'stabil');
  for (const x of ['x', 42, [], { seit: 'x', nass: [], wurf: 'x', antwort: {}, log: 'x' }, { wurf: [] }, { antwort: Array(500).fill({ to: id, a: 'h', r: 'micha' }) }]) assert.doesNotThrow(() => JSON.stringify(cleanSys(x)));
  assert.equal(cleanSys({ antwort: Array(500).fill({ to: id, a: 'h', r: 'micha' }) }).antwort.length, 20);
  // über das echte Laden: ein kaputter Teil legt den Spielstand nicht lahm
  const save = emptySaveV3(); save.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  save.jahr = { 'm07-splash': { sys: { nass: 'viel', wurf: null, log: 5, krone: 'König' }, inv: { bombe: 4.8, schirm: -2 } } };
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(back.jahr['m07-splash'].sys, cleanSys(null));
  assert.deepEqual(back.jahr['m07-splash'].inv, { bombe: 4, schirm: 0 });
  for (const bad of [null, 'x', 5, [], { sys: [] }]) assert.doesNotThrow(() => migrate({ ...JSON.parse(JSON.stringify(save)), jahr: { 'm07-splash': bad } }));
});

test('Bomben nur durch Spielen: je Fang und je Stop eine, der Eimer fasst 6; Schirme nur aus Arenasiegen, höchstens 2; vor und nach dem Juli nichts', async () => {
  const { a } = await zweiGeraete(), api = a.use();
  at('2027-06-30T12:00');
  J.emit('catch', { id: 'viktor', rarity: 'normal' }); J.emit('stop', { id: 's1' }); J.emit('arenaWin', { arena: 'huettenberg', level: 1 });
  assert.equal(a.save.jahr?.['m07-splash'], undefined, 'vor dem 1.7. passiert nichts, der Spielstand bleibt unberührt');
  at('2027-07-01T09:00');
  J.emit('catch', { id: 'viktor', rarity: 'normal' });
  assert.equal(api.inv.get('bombe'), 1);
  assert.match(a.log.at(-1), /^toast:Fang: eine Wasserbombe\. Eimer 1 von 6\.$/);
  J.emit('stop', { id: 's1', name: 'Planschbecken', sats: 5 });
  assert.match(a.log.at(-1), /^toast:Planschbecken: eine Wasserbombe\. Eimer 2 von 6\.$/);
  for (let i = 0; i < 10; i++) J.emit(i % 2 ? 'catch' : 'stop', { id: 'x' });
  assert.equal(api.inv.get('bombe'), EIMER, 'voller Eimer: mehr passt nicht hinein');
  const toasts = a.log.length; J.emit('catch', { id: 'micha' });
  assert.equal(a.log.length, toasts, 'voller Eimer: keine Meldung mehr');
  for (let i = 0; i < 5; i++) J.emit('arenaWin', { arena: 'huettenberg', level: 2, mastered: false, first: false });
  assert.equal(api.inv.get('schirm'), SCHIRME);
  assert.equal(a.log.filter(x => /ein Schirm/.test(x)).length, 2);
  assert.equal(welt.shop, undefined, 'nichts davon ist kaufbar: kein Shop-Eintrag');
  // Material von Agent A (Belohnung give: { bombe, schirm }) landet im selben Inventar, auch über dem Eimerrand
  J.applyReward(a.save, M, { give: { bombe: 2, schirm: 1 }, names: { bombe: 'Wasserbomben', schirm: 'Schirm' } });
  assert.deepEqual([api.inv.get('bombe'), api.inv.get('schirm')], [EIMER + 2, SCHIRME + 1]);
  at('2027-08-01T09:00');
  api.inv.take('bombe', 8); api.inv.take('schirm', 3);
  J.emit('catch', { id: 'viktor' }); J.emit('stop', { id: 's1' }); J.emit('arenaWin', { arena: 'huettenberg', level: 1 });
  assert.deepEqual([api.inv.get('bombe'), api.inv.get('schirm')], [0, 0], 'nach dem 31.7. gibt es nichts mehr');
  setClock(null);
});

test('Werfen: Grenzen (offline, kein Ziel, leerer Eimer, 3 am Tag, nach dem Fenster), Erfolg zieht eine Bombe ab; am nächsten Tag wieder 3', async () => {
  const { world, a, b } = await zweiGeraete(), api = a.use();
  assert.deepEqual(await werfen(api, b.id, 'viktor'), { ok: false, reason: 'leer' });
  api.inv.add('bombe', 5);
  world.an = false;
  assert.deepEqual(await werfen(api, b.id, 'viktor'), { ok: false, reason: 'offline' });
  world.an = true;
  assert.deepEqual(await werfen(api, a.id, 'viktor'), { ok: false, reason: 'ziel' }, 'nicht auf sich selbst');
  assert.deepEqual(await werfen(api, 'x'.repeat(43), 'viktor'), { ok: false, reason: 'ziel' });
  assert.deepEqual(await werfen(api, b.id, 'moshe'), { ok: false, reason: 'ziel' });
  assert.equal(api.inv.get('bombe'), 5, 'Fehlwürfe kosten nichts');
  assert.deepEqual(await werfen(api, b.id, 'viktor'), { ok: true, left: 2 });
  assert.deepEqual([api.inv.get('bombe'), heute(api), api.state.geworfen, api.state.log.at(-1).k, a.log.at(-1)], [4, 1, 1, 'wurf', 'save']);
  assert.deepEqual(extSlot(world.state, ART).box[b.id].map(x => [x.from, x.r, x.a]), [[a.id, 'viktor', undefined]], 'eine Online-Nachricht je Wurf');
  assert.equal(world.msgs.filter(m => m.k === ART).length, 1);
  assert.equal((await werfen(api, b.id, 'hildegard')).ok, true);
  assert.deepEqual(await werfen(api, b.id, 'hildegard'), { ok: true, left: 0 });
  assert.deepEqual(await werfen(api, b.id, 'hildegard'), { ok: false, reason: 'limit' });
  assert.deepEqual([api.inv.get('bombe'), heute(api)], [2, 3]);
  // der eigene Zähler geht verloren (neues Gerät): der Stand der Online-Welt gilt weiter
  api.state.wurf = [0, 0];
  assert.equal(heute(api), 3);
  at('2027-07-04T12:00');
  assert.equal(heute(api), 0);
  assert.equal((await werfen(api, b.id, 'viktor')).ok, true);
  // zwei Würfe zugleich: nur einer geht raus
  const [x, y] = await Promise.all([werfen(api, b.id, 'viktor'), werfen(api, b.id, 'viktor')]);
  assert.deepEqual([x.ok, y], [true, { ok: false, reason: 'moment' }]);
  at('2027-08-01T12:00');
  api.inv.add('bombe', 3);
  assert.deepEqual(await werfen(api, b.id, 'viktor'), { ok: false, reason: 'vorbei' });
  setClock(null);
});

test('Zwei Geräte, Treffer: der getroffene Rüther ist eine Stunde nass (−10 % Stärke), der Feed meldet „Adolf hat BTCs Hildegard erwischt“', async () => {
  const { world, a, b } = await zweiGeraete();
  let api = a.use(); api.inv.add('bombe', 3);
  assert.equal((await werfen(api, b.id, 'hildegard')).ok, true);
  // BTC öffnet das Spiel: die Bombe trifft
  api = b.use();
  const t0 = +now();
  assert.deepEqual(auspacken(api), [{ k: 'nass', von: a.id, r: 'hildegard' }]);
  assert.ok(Math.abs(api.state.nass.hildegard - (t0 + NASS_MS)) < 2000);
  assert.deepEqual([api.state.nassGeworden, api.state.antwort], [1, [{ to: a.id, a: 'h', r: 'hildegard' }]]);
  assert.equal(b.log.find(x => x.startsWith('toast')), 'toast:Adolf hat Hildegard erwischt. Nass: eine Stunde −10 % Stärke.');
  assert.deepEqual(auspacken(api), [], 'jede Bombe wirkt genau einmal');
  // nass im Kampf: nur dieser Rüther, in jeder Arena und im Wildkampf
  const arena = ARENA_BY_ID.huettenberg;
  assert.deepEqual(J.battleMods(b.save, arena, ['hildegard', 'viktor']).units, { hildegard: 0.9 });
  assert.deepEqual(J.battleMods(b.save, { id: 'wild', boss: null }, ['hildegard']).units, { hildegard: 0.9 });
  const F = id => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level: 5 });
  const mod = J.modTeam([F('hildegard'), F('viktor')], J.battleMods(b.save, arena, ['hildegard', 'viktor']));
  assert.ok(Math.abs(mod[0].power / F('hildegard').power - 0.9) < 1e-9 && mod[1].power === F('viktor').power);
  assert.deepEqual(welt.banner(J.zeit(M), api), { title: 'Hagener Summer Splash', face: 'hildegard', line: 'Hildegard ist nass: −10 % Stärke.' });
  // die Antwort geht als zweite Nachricht zurück, Adolf sieht den Treffer und meldet ihn
  assert.equal(await antworten(api), true);
  assert.deepEqual([api.state.antwort, await antworten(api)], [[], false]);
  api = a.use();
  assert.deepEqual(auspacken(api), [{ k: 'treffer', von: b.id, r: 'hildegard' }]);
  assert.equal(api.state.treffer, 1);
  assert.deepEqual(world.feed, ['Adolf hat BTCs Hildegard erwischt']);
  assert.ok(a.log.includes('toast:Treffer! BTCs Hildegard ist nass.'));
  assert.deepEqual(extSlot(world.state, ART).s, { [a.id]: [1, 0, 1] }, 'Wertung: 1 Treffer, 0 am Schirm, 1 Wurf');
  // nach einer Stunde ist sie wieder trocken
  api = b.use();
  at('2027-07-03T12:59:50');
  assert.equal(trocknen(api.state, +now()), false);
  assert.ok(J.battleMods(b.save, arena, ['hildegard']).units);
  at('2027-07-03T13:00:05');
  assert.equal(J.battleMods(b.save, arena, ['hildegard']).units, undefined);
  assert.deepEqual([trocknen(api.state, +now()), api.state.nass], [true, {}]);
  assert.equal(welt.banner(J.zeit(M), api).line, undefined);
  assert.equal(nassFaktoren(null, 1), null);
  assert.equal(nassFaktoren({ nass: 'kaputt' }, 1), null);
  setClock(null);
});

test('Zwei Geräte, Schirm: fängt die nächste Bombe ab, der Werfer wird selbst nass; danach ist der Schirm verbraucht', async () => {
  const { world, a, b } = await zweiGeraete();
  let api = b.use(); api.inv.add('schirm', 1);
  api = a.use(); api.inv.add('bombe', 3);
  await werfen(api, b.id, 'viktor'); await werfen(api, b.id, 'hildegard');
  api = b.use();
  assert.deepEqual(auspacken(api), [{ k: 'abwehr', von: a.id, r: 'viktor' }, { k: 'nass', von: a.id, r: 'hildegard' }], 'der Schirm hält genau eine Bombe ab');
  assert.deepEqual([api.inv.get('schirm'), api.state.abgewehrt, Object.keys(api.state.nass)], [0, 1, ['hildegard']]);
  assert.ok(b.log.includes('toast:Dein Schirm hat Adolfs Wasserbombe abgefangen. Adolf wird selbst nass.'));
  assert.equal(await antworten(api), true); assert.equal(await antworten(api), true);
  api = a.use();
  assert.deepEqual(auspacken(api), [{ k: 'schirm', von: b.id, r: 'christian' }, { k: 'treffer', von: b.id, r: 'hildegard' }], 'nass wird der erste Rüther im eigenen Team');
  assert.deepEqual([Object.keys(api.state.nass), api.state.nassGeworden, api.state.treffer], [['christian'], 1, 1]);
  assert.deepEqual(J.battleMods(a.save, ARENA_BY_ID.huettenberg, ['christian', 'micha']).units, { christian: 0.9 });
  assert.deepEqual(world.feed, ['Adolf ist an BTCs Schirm abgeprallt und selbst nass', 'Adolf hat BTCs Hildegard erwischt']);
  assert.deepEqual(extSlot(world.state, ART).s[a.id], [1, 1, 2]);
  // ohne Team wird trotzdem jemand nass
  a.save.team = [];
  api.state.seit = {};
  assert.equal(auspacken(api)[0].r, 'christian', 'ohne Team der erste aus der Sammlung');
  setClock(null);
});

test('Sekundentakt des Systems: packt aus, antwortet, trocknet und speichert; geht die Antwort nicht raus, wartet sie 30 s und kommt dann', async () => {
  const { world, a, b } = await zweiGeraete();
  let api = a.use(); api.inv.add('bombe', 1);
  await werfen(api, b.id, 'viktor');
  api = b.use();
  ruheAus();
  const sendExt = b.online.sendExt; let versuche = 0;
  b.online.sendExt = async () => { versuche++; return null; };
  J.tick(); await warte();
  assert.deepEqual([Object.keys(api.state.nass), api.state.antwort.length, versuche], [['viktor'], 1, 1]);
  assert.ok(b.log.includes('save'));
  J.tick(); J.tick(); await warte();
  assert.equal(versuche, 1, 'nach einem Fehlschlag 30 s Ruhe, kein Sekundentakt gegen das ntfy-Kontingent');
  b.online.sendExt = sendExt;
  at('2027-07-03T12:00:40');
  J.tick(); await warte();
  assert.equal(api.state.antwort.length, 0);
  assert.deepEqual(extSlot(world.state, ART).s[a.id], [1, 0, 1]);
  at('2027-07-03T13:01:00');
  J.tick();
  assert.deepEqual(api.state.nass, {}, 'nach einer Stunde trocken');
  // ohne Online-Welt läuft der Takt leer durch
  world.an = false;
  assert.doesNotThrow(() => { J.tick(); J.tick(); });
  assert.deepEqual(auspacken(api), []);
  setClock(null);
});

test('Online-Art m07-bombe: signierte Nachrichten durch die echte Zusammenführung. 3 Würfe am Tag, nur im Juli, Antworten nur auf offene Würfe', async () => {
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk()), fremd = await signerFromJwk(await newKeyJwk());
  const t0 = new Date('2027-07-10T12:00:00Z').getTime(), tag = 86_400_000;
  // Prüfung der Nachricht
  assert.deepEqual(clean(ART, { to: sb.id, r: 'viktor', fremd: 1 }), { to: sb.id, r: 'viktor' });
  assert.deepEqual(clean(ART, { to: sb.id, r: 'viktor', a: 'h', x: 2 }), { to: sb.id, a: 'h', r: 'viktor' });
  for (const bad of [{ to: 'kurz', r: 'viktor' }, { to: sb.id, r: 'moshe' }, { to: sb.id }, { to: sb.id, r: 'viktor', a: 'x' }, { r: 'viktor' }, { to: sb.id, r: 'viktor', a: 0 }, { to: sb.id, r: ['viktor'] }]) assert.equal(clean(ART, bad), null, JSON.stringify(bad));
  const N = (s, k, d, t) => makeMessage(s, k, clean(k, d), t);
  const msgs = [
    await N(sa, 'sync', { ...SYNC, nickname: 'Adolf' }, t0 - 5), await N(sb, 'sync', { ...SYNC, nickname: 'BTC' }, t0 - 4),
    await N(sa, ART, { to: sb.id, r: 'christian' }, t0 + 1), await N(sa, ART, { to: sb.id, r: 'viktor' }, t0 + 2), await N(sa, ART, { to: sb.id, r: 'ramona' }, t0 + 3),
    await N(sa, ART, { to: sb.id, r: 'micha' }, t0 + 4),                       // der vierte am selben Tag zählt nicht
    await N(sa, ART, { to: sa.id, r: 'micha' }, t0 + 5),                       // an sich selbst
    await N(sa, ART, { to: fremd.id, r: 'micha' }, t0 + 6),                    // an einen Unbekannten
    await N(sb, ART, { to: sa.id, a: 'h', r: 'christian' }, t0 + 10), await N(sb, ART, { to: sa.id, a: 's', r: 'viktor' }, t0 + 11), await N(sb, ART, { to: sa.id, a: 'h', r: 'ramona' }, t0 + 12),
    await N(sb, ART, { to: sa.id, a: 'h', r: 'micha' }, t0 + 13),              // vierte Antwort ohne offenen Wurf
    await N(sa, ART, { to: sb.id, a: 'h', r: 'micha' }, t0 + 14),              // Antwort, obwohl BTC nie geworfen hat
    await N(sb, ART, { to: sa.id, r: 'hildegard' }, t0 + 20),
    await N(sa, ART, { to: sb.id, r: 'micha' }, t0 + tag + 1),                 // am nächsten Tag wieder
    await N(fremd, ART, { to: sa.id, r: 'micha' }, t0 + 30),                   // Fremde ohne sync kommen nicht hinein
  ];
  for (const m of msgs) assert.ok(await validate(m, t0 + 2 * tag), `signierte Nachricht ${m.k} gilt`);
  assert.equal(await validate({ ...msgs[2], d: { to: sb.id, r: 'hildegard' } }, t0 + 2 * tag), null, 'veränderte Nachricht fällt durch');
  const items = msgs.map((msg, i) => ({ time: 100 + i, msg }));
  const s = merge(emptyState(), items), fach = extSlot(s, ART);
  assert.deepEqual(fach.box[sb.id].map(x => [x.r, x.from === sa.id]), [['christian', true], ['viktor', true], ['ramona', true], ['micha', true]], 'drei am ersten Tag, einer am zweiten');
  assert.deepEqual(fach.box[sa.id].map(x => [x.r, x.a]), [['christian', 'h'], ['viktor', 's'], ['ramona', 'h'], ['hildegard', undefined]]);
  assert.deepEqual(fach.n, { [sa.id]: [tagOf(t0 + tag + 1), 1], [sb.id]: [tagOf(t0), 1] });
  assert.deepEqual(fach.s, { [sa.id]: [2, 1, 4], [sb.id]: [0, 0, 1] }, 'Adolf: 2 Treffer, 1 am Schirm, 4 Würfe');
  assert.deepEqual(fach.p, { [sa.id]: { [sb.id]: [4, 3] }, [sb.id]: { [sa.id]: [1, 0] } });
  assert.equal(fach.box[fremd.id], undefined);
  assert.deepEqual(merge(s, items), s, 'noch einmal mergen ändert nichts');
  assert.deepEqual(merge(merge(emptyState(), items.slice(0, 6)), items), s, 'in zwei Schritten dasselbe');
  assert.deepEqual(loadState(JSON.parse(JSON.stringify(s))), s, 'Speichern und Laden von state.json ändert nichts');
  // Wertung für den Splash-König
  const players = [{ id: sa.id, nickname: 'Adolf', me: true }, { id: sb.id, nickname: 'BTC' }];
  assert.deepEqual(wertung(fach, players).map(r => [r.nickname, r.treffer, r.abgefangen, r.wuerfe, r.fuehrt, r.me]), [['Adolf', 2, 1, 4, true, true], ['BTC', 0, 0, 1, false, false]]);
  assert.deepEqual(wertung(null, players).map(r => r.fuehrt), [false, false], 'ohne Treffer führt niemand');
  // nur im Juli 2027: davor und danach verwirft die Zusammenführung jeden Wurf; eine späte Antwort auf einen Juli-Wurf zählt noch
  const rand = [await N(sa, ART, { to: sb.id, r: 'micha' }, START - 1), await N(sa, ART, { to: sb.id, r: 'micha' }, START), await N(sa, ART, { to: sb.id, r: 'viktor' }, ENDE - 1), await N(sa, ART, { to: sb.id, r: 'ramona' }, ENDE),
    await N(sb, ART, { to: sa.id, a: 'h', r: 'viktor' }, ENDE + 3 * tag)];
  const r = merge(merge(emptyState(), items.slice(0, 2)), rand.map((msg, i) => ({ time: 500 + i, msg })));
  assert.deepEqual(extSlot(r, ART).box[sb.id].map(x => x.t), [START, ENDE - 1]);
  assert.deepEqual(extSlot(r, ART).s[sa.id], [1, 0, 2]);
  assert.equal(START, new Date('2027-06-30T22:00:00Z').getTime());
  assert.equal(ENDE, new Date('2027-07-31T22:00:00Z').getTime());
  // das Postfach hebt je Empfänger die letzten 20 auf, das Fach bleibt klein
  let viel = merge(emptyState(), items.slice(0, 2));
  for (let d = 0; d < 21; d++) for (let i = 0; i < 3; i++) viel = merge(viel, [{ time: 900 + d * 3 + i, msg: await N(sa, ART, { to: sb.id, r: 'micha' }, START + d * tag + i + 1) }]);
  assert.deepEqual([extSlot(viel, ART).box[sb.id].length, extSlot(viel, ART).s[sa.id][2]], [20, 63]);
  assert.ok(JSON.stringify(extSlot(viel, ART)).length < 4000);
  // Müll im Fach und kaputte Einträge im Postfach bringen das Auspacken nicht aus dem Tritt
  assert.doesNotThrow(() => bombenArt.apply({}, { id: sa.id, t: t0, d: { to: sb.id, r: 'micha' } }, { players: { [sb.id]: {} } }));
});

test('Online-Art m07-bombe: die GitHub Action (tools/online-sync.mjs) nimmt sie mit und schreibt das Fach nach state.json', async () => {
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk()), t0 = new Date('2027-07-10T12:00:00Z').getTime();
  const msgs = [await makeMessage(sa, 'sync', clean('sync', { ...SYNC, nickname: 'Adolf' }), t0), await makeMessage(sb, 'sync', clean('sync', { ...SYNC, nickname: 'BTC', x: { splash: 4.9, fremd: 1 } }), t0 + 1),
    await makeMessage(sa, ART, { to: sb.id, r: 'viktor' }, t0 + 2), await makeMessage(sb, ART, { to: sa.id, a: 'h', r: 'viktor' }, t0 + 3)];
  const dir = mkdtempSync(join(tmpdir(), 'm07-')), statePath = join(dir, 'state.json'), seedPath = join(dir, 'seed.json');
  const line = (msg, time) => JSON.stringify({ id: `x${time}`, time, event: 'message', topic: 't', message: JSON.stringify(msg) });
  const realFetch = globalThis.fetch, realNow = Date.now;
  globalThis.fetch = async () => new Response(msgs.map((m, i) => line(m, 1000 + i)).join('\n'));
  Date.now = () => t0 + 60_000; // die Action läuft im Juli 2027 (Nachrichten aus der Zukunft verwirft sie)
  try {
    await writeFile(seedPath, '{}');
    assert.equal((await runSync({ statePath, seedPath, bus: 'https://bus.test', topic: 'ruether-go-test-unit' })).changed, true);
    const file = JSON.parse(await readFile(statePath, 'utf8'));
    assert.deepEqual(file.x[ART].d.s, { [sa.id]: [1, 0, 1] });
    assert.deepEqual(file.x[ART].d.box[sb.id].map(x => x.r), ['viktor']);
    assert.equal((await runSync({ statePath, seedPath, bus: 'https://bus.test', topic: 'ruether-go-test-unit' })).changed, false, 'zweiter Lauf: keine Änderung');
    // das sync-Feld splash steht in der Ranglisten-Zeile, unbekannte Felder nicht
    const row = toAppState(loadState(file), t0 + 60_000, { id: sa.id }).leaderboard.find(p => p.nickname === 'BTC');
    assert.deepEqual(row.x, { splash: 4 });
    assert.equal(welt.board()[0](row), '4 Splash-Treffer');
    assert.equal(welt.board()[0]({ x: { splash: 0 } }), '');
    assert.equal(welt.board()[0]({}), '');
  } finally { globalThis.fetch = realFetch; Date.now = realNow; }
  for (const bad of [-1, 'x', NaN, null, {}]) assert.equal(welt.online.sync.splash(bad), null);
});

test('Splash-König am Monatsende: wer die meisten Treffer hat; Gleichstand krönt beide, ohne Treffer niemanden; der Erfolg hängt an der Krone', async () => {
  const { world, a, b } = await zweiGeraete();
  let api = a.use(); api.inv.add('bombe', 3);
  await werfen(api, b.id, 'viktor'); await werfen(api, b.id, 'hildegard');
  api = b.use(); api.inv.add('bombe', 1);
  auspacken(api); await antworten(api); await antworten(api);
  await werfen(api, a.id, 'micha');
  api = a.use(); auspacken(api); await antworten(api);
  assert.deepEqual(wertung(extSlot(world.state, ART), a.online.players()).map(r => [r.nickname, r.treffer]), [['Adolf', 2], ['BTC', 1]]);
  at('2027-07-31T23:00');
  assert.equal(kroenen(api), false, 'im Fenster gibt es noch keine Krone');
  assert.equal(J.checkAchievements(a.save, 1).some(x => x.id === 'm07-splash-koenig'), false);
  at('2027-08-01T08:00');
  world.an = false;
  assert.equal(kroenen(api), false, 'ohne Stand der Online-Welt wird nicht gewertet');
  world.an = true;
  assert.equal(kroenen(api), true);
  assert.equal(api.state.krone, 2);
  assert.ok(a.log.some(x => x.startsWith('toast:Du bist Splash-König')));
  assert.equal(world.feed.at(-1), 'Adolf ist Splash-König 2027');
  assert.equal(kroenen(api), false, 'nur einmal');
  assert.deepEqual(J.checkAchievements(a.save, 2).filter(x => x.id.startsWith('m07-')).map(x => x.id), ['m07-splash-koenig']);
  api = b.use();
  const feed = world.feed.length;
  assert.equal(kroenen(api), true);
  assert.deepEqual([api.state.krone, world.feed.length, kroenen(api)], [1, feed, false]);
  assert.equal(J.checkAchievements(b.save, 2).some(x => x.id === 'm07-splash-koenig'), false);
  // ein später Treffer (Antwort kommt erst im August an) bringt Gleichstand: die Krone rückt nach
  auspacken(api); await antworten(api);
  assert.deepEqual(extSlot(world.state, ART).s[b.id], [1, 0, 1]);
  world.state.x[ART].d.s[b.id][0] = 2;
  assert.equal(kroenen(api), true);
  assert.equal(api.state.krone, 2);
  // Rückblick: Karte mit den eigenen Treffern
  api = a.use(); auspacken(api);
  const karte = EXT.wrapped(a.save).find(c => c.id === 'm07-treffer');
  assert.deepEqual((({ label, value, unit, note, face }) => ({ label, value, unit, note, face }))(karte), { label: 'Wasserbomben-Treffer', value: 2, unit: 'Treffer', note: 'Splash-König 2027.', face: 'hildegard' });
  // niemand hat getroffen: keine Krone
  const leer = await zweiGeraete();
  at('2027-08-02T08:00');
  api = leer.a.use();
  assert.equal(kroenen(api), true);
  assert.equal(api.state.krone, 1);
  assert.equal(EXT.wrapped(leer.a.save).find(c => c.id === 'm07-treffer').note, 'Selbst nass geworden: 0-mal.');
  setClock(null);
});

test('Screen „Wasserbomben“: Sicht und Markup. Vorrat, Würfe, Ziele mit echten Gesichtern, nasse Rüther, Wertung, Verlauf, Gründe', async () => {
  const { world, a, b } = await zweiGeraete();
  let api = a.use();
  let v = sicht(api);
  assert.deepEqual([v.bomben, v.eimer, v.schirme, v.schirmMax, v.heute, v.proTag, v.darf, v.grund], [0, 6, 0, 2, 0, 3, false, 'Der Eimer ist leer. Bomben gibt es bei Fängen und an Planschbecken.']);
  assert.deepEqual(v.ziele.map(z => z.nickname), ['BTC']);
  assert.deepEqual(v.ruether.map(r => [r.id, r.nass]), [['christian', false], ['hildegard', false], ['micha', false], ['viktor', false], ['ramona', false]]);
  let h = html(v);
  assert.equal((h.match(/class="m07b-wurf"[^>]*disabled/g) || []).length, 5, 'ohne Bombe sind die fünf Ziele gesperrt');
  for (const id of ['christian', 'hildegard', 'micha', 'viktor', 'ramona']) assert.ok(h.includes(`<img src="sprites/${id}.png" alt="">`), `echtes Gesicht von ${id}`);
  assert.ok(h.includes('Auf BTCs Team') && h.includes('0 von 6') && h.includes('Noch hat niemand geworfen.'));
  api.inv.add('bombe', 2);
  v = sicht(api);
  assert.deepEqual([v.darf, v.grund], [true, '']);
  assert.equal((html(v).match(/disabled/g) || []).length, 0);
  await werfen(api, b.id, 'viktor');
  api = b.use(); auspacken(api); await antworten(api);
  v = sicht(api);
  const vik = v.ruether.find(r => r.id === 'viktor');
  assert.deepEqual([vik.nass, vik.bis, vik.spruch], [true, '13:00', 'Nass. Zum ersten Mal seit Jahren.']);
  h = html(v);
  assert.ok(h.includes('m07b-eig nass') && h.includes('nass bis 13:00 · −10 % Stärke') && h.includes('Adolf hat deinen Viktor erwischt.'));
  api = a.use(); auspacken(api);
  v = sicht(api);
  assert.deepEqual(v.log, ['Treffer: BTCs Viktor ist nass.', 'Du wirfst auf BTCs Viktor.']);
  assert.deepEqual(v.wertung.map(r => [r.nickname, r.treffer, r.wuerfe, r.me, r.fuehrt]), [['Adolf', 1, 1, true, true], ['BTC', 0, 0, false, false]]);
  assert.match(html(v), /1\. Adolf<\/b>\s*<span>1 Treffer · 1 Würfe · 0 am Schirm<\/span><em>führt<\/em>/);
  // Gründe, warum gerade nicht geworfen wird
  world.an = false;
  assert.equal(sicht(api).grund, 'Die Online-Welt ist aus. Ohne sie fliegt keine Bombe.');
  assert.deepEqual(sicht(api).ziele, []);
  world.an = true;
  api.state.wurf = [tagOf(+now()), 3];
  assert.equal(sicht(api).grund, 'Drei Würfe am Tag. Morgen wieder.');
  at('2027-08-03T12:00');
  assert.deepEqual([sicht(api).grund, sicht(api).aktiv], ['Der Summer Splash ist vorbei.', false]);
  // Namen und Texte aus der Online-Welt landen nie ungeprüft im Markup
  assert.equal(html({ ...v, ziele: [{ id: 'x', nickname: '<b>Böse</b>', avatar: 'micha' }], wertung: [{ nickname: '<i>x</i>', treffer: 0, wuerfe: 0, abgefangen: 0 }], log: ['<script>'] }).includes('<b>Böse</b>'), false);
  assert.equal(genitiv('Hans'), 'Hans’');
  assert.equal(genitiv('BTC'), 'BTCs');
  // Einstieg im Event-Screen und sync-Feld
  at('2027-07-05T12:00');
  api.state.wurf = [0, 0];
  assert.deepEqual(J.sections().filter(s => s.monat === 'm07-splash'), [{ id: 'bomben', title: 'Wasserbomben', face: 'hildegard', go: 'Werfen', text: 'Eimer 1 von 6 · Schirme 0 von 2 · heute 0 von 3 geworfen', monat: 'm07-splash' }]);
  const opened = []; J.setEnv({ open: id => opened.push(id) });
  J.onSection('m07-splash', 'bomben');
  assert.deepEqual(opened, ['m07-splash']);
  assert.equal(J.syncFields().splash, 1);
  assert.equal(typeof welt.system.screen.mount, 'function');
  assert.equal(welt.system.screen.title, 'Wasserbomben');
  setClock(null);
});

test('Oberfläche ohne Browser: mount, show, Klick auf ein Ziel und der Sekundentakt laufen gegen ein kleines Ersatz-DOM', async () => {
  const { world, a, b } = await zweiGeraete(), api = a.use();
  assert.doesNotThrow(() => takt(api), 'ohne DOM (Node, GitHub Action) tut der Takt nichts');
  const classes = new Set(), added = [];
  const mk = () => { const el = { innerHTML: '', listeners: {}, isConnected: true, offsetParent: {}, style: { props: {}, setProperty(k, v) { this.props[k] = v; } }, addEventListener(t, f) { el.listeners[t] = f; }, remove() { el.removed = true; } }; return el; };
  globalThis.document = { body: { classList: { toggle(c, on) { if (on) classes.add(c); else classes.delete(c); } }, appendChild(el) { added.push(el); } }, createElement: mk };
  try {
    const el = mk(), wurzel = el.firstElementChild = mk();
    screen.mount(el, api);
    assert.equal(el.innerHTML, '<div class="m07b-wb"></div>');
    screen.show(api);
    assert.ok(wurzel.innerHTML.includes('m07b-kopf') && wurzel.innerHTML.includes('Auf BTCs Team'));
    // Klick auf Viktor im Team von BTC: Nachfrage, dann fliegt die Bombe
    api.inv.add('bombe', 2);
    const klick = () => wurzel.listeners.click({ target: { closest: () => ({ disabled: false, dataset: { to: b.id, r: 'viktor' } }) } });
    let frage = null;
    J.setEnv({ popup: async o => { frage = o; return 1; } }); // „Lieber nicht“
    klick(); await warte();
    assert.match(frage.html, /Auf BTCs Viktor\?/);
    assert.deepEqual(frage.buttons.map(x => x.label), ['Werfen', 'Lieber nicht']);
    assert.equal(api.inv.get('bombe'), 2);
    J.setEnv({ popup: async () => 0 });
    klick(); await warte();
    assert.equal(api.inv.get('bombe'), 1);
    assert.ok(a.log.includes('toast:Die Bombe fliegt. Mal sehen, ob BTC einen Schirm hat.'));
    assert.ok(wurzel.innerHTML.includes('1 von 3') && wurzel.innerHTML.includes('Du wirfst auf BTCs Viktor.'), 'der Screen ist nachgezogen');
    wurzel.listeners.click({ target: { closest: () => null } }); // Klick daneben
    // Takt: nasse Rüther stehen am body, der offene Screen zieht nach, ab und zu spritzt Wasser (nur im Fenster)
    api.state.nass = { viktor: +now() + 60_000, micha: +now() - 5 };
    takt(api);
    assert.deepEqual([...classes], ['m07b-nass-viktor']);
    assert.ok(wurzel.innerHTML.includes('m07b-eig nass'));
    for (let i = 0; i < 400; i++) takt(api);
    assert.ok(added.length >= 2 && added.length <= 4, `Spritzer in 400 Sekunden: ${added.length}`);
    assert.equal(added[0].className, 'm07b-spritzer');
    assert.match(added[0].style.props['--x'], /^\d+%$/);
    api.state.nass = {};
    takt(api);
    assert.equal(classes.size, 0, 'trocken: die Klasse fällt ab');
    at('2027-08-02T12:00');
    const n = added.length;
    for (let i = 0; i < 400; i++) takt(api);
    assert.equal(added.length, n, 'nach dem Fenster spritzt nichts mehr');
  } finally { delete globalThis.document; setClock(null); }
  assert.equal(world.msgs.filter(m => m.k === ART).length, 1);
});
