import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { WICHTEL_GIFTS, WICHTEL_LINES, MOSHE_GIFT, wichtelGiver, packWichtel, wichtelPacked, openWichtel, wichtelView, wichtelReady } from '../js/wichtel.js';
import { WICHTEL, wichtelYear, wichtelList, clean, validate, merge, loadState, emptyState, toAppState, newKeyJwk, signerFromJwk, makeMessage } from '../js/online-merge.js';
import { createOnline } from '../js/online.js';
import { runSync } from '../tools/online-sync.mjs';
import { season } from '../js/season.js';
import { emptySaveV3, migrate } from '../js/progress.js';

const signer = async () => signerFromJwk(await newKeyJwk());
const SYNC = { nickname: 'Adolf', avatar: 'micha', sats: 500, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 90, leader: null };
const at = (d, h = 12) => Date.UTC(2026, 11, d, h); // UTC; die Runde läuft 19.12. 23 Uhr bis 23.12. 23 Uhr UTC (= 20.–23.12. deutscher Zeit)
const on = d => season(new Date(`2026-12-${d}T12:00`));
const P = (id, g = 0, s = 0) => ({ id, nickname: `N${id}`, avatar: 'viktor', g, s });
const bus = (msg, t = msg.t) => ({ time: Math.floor(t / 1000), msg });

test('Wichteln: Listen passen zum Nachrichtenformat, jedes Geschenk belohnt anders', () => {
  assert.equal(WICHTEL_GIFTS.length, WICHTEL.gifts);
  assert.equal(WICHTEL_LINES.length, WICHTEL.lines);
  assert.equal(new Set(WICHTEL_GIFTS.map(g => `${g.sats}:${g.coins}`)).size, WICHTEL_GIFTS.length);
  assert.ok(WICHTEL_GIFTS.every(g => g.sats + g.coins > 0) && MOSHE_GIFT.sats > 0);
});

test('Wichteln: gleiche Zuteilung egal in welcher Reihenfolge, Ring ohne Selbstgeschenk, zwei tauschen', () => {
  for (let n = 2; n <= 6; n++) {
    const list = ['m', 'b', 'Z', 'a', '_x', '9'].slice(0, n).map((id, i) => P(id, i % 3, i));
    const giver = Object.fromEntries(list.map(p => [p.id, wichtelGiver(list, p.id).id]));
    for (const shuffled of [[...list].reverse(), [...list.slice(1), list[0]], [...list].sort(() => 0.5 - Math.random())]) {
      assert.deepEqual(Object.fromEntries(list.map(p => [p.id, wichtelGiver(shuffled, p.id).id])), giver);
    }
    assert.ok(list.every(p => giver[p.id] !== p.id), 'niemand beschenkt sich selbst');
    assert.equal(new Set(Object.values(giver)).size, n, 'jeder schenkt genau einmal');
  }
  const two = [P('b', 1, 2), P('a', 2, 3)];
  assert.equal(wichtelGiver(two, 'a').id, 'b');
  assert.equal(wichtelGiver(two, 'b').id, 'a');
  // Ring: sortiert a, b, c; jeder beschenkt den Nächsten
  const three = [P('c'), P('a'), P('b')];
  assert.deepEqual(['a', 'b', 'c'].map(id => wichtelGiver(three, id).id), ['c', 'a', 'b']);
  // doppelte und kaputte Einträge zählen nicht mit
  assert.equal(wichtelGiver([P('a'), P('a'), P('b', 7), null, { id: 5, g: 0, s: 0 }], 'a'), null);
});

test('Wichteln: allein, niemand, nicht dabei oder keine Liste: Moshe wichtelt', () => {
  assert.equal(wichtelGiver([P('a')], 'a'), null);
  assert.equal(wichtelGiver([], 'a'), null);
  assert.equal(wichtelGiver(null, 'a'), null);
  assert.equal(wichtelGiver([P('a'), P('b')], 'c'), null);
  assert.equal(wichtelGiver([P('a'), P('b')], null), null);
  const save = emptySaveV3();
  const r = openWichtel(save, on(24), null, null);
  assert.equal(r.moshe, true);
  assert.equal(r.face, 'sprites/moshe.png');
  assert.equal(save.sats, MOSHE_GIFT.sats);
  assert.deepEqual(save.event.gifts.wichtel, { moshe: true });
});

test('Wichteln: packen nur 20.–23.12., auspacken nur während der Bescherung und genau einmal', () => {
  const save = emptySaveV3();
  assert.equal(packWichtel(save, on(19), 0, 0), false);
  assert.equal(packWichtel(save, on(24), 0, 0), false);
  assert.equal(packWichtel(save, on(20), 3, 0), false, 'unbekanntes Geschenk');
  assert.equal(packWichtel(save, on(20), 0, 8), false, 'unbekannter Spruch');
  assert.equal(wichtelPacked(save), null);
  assert.equal(packWichtel(save, on(20), 0, 7), true);
  assert.equal(packWichtel(save, on(23), 2, 1), true, 'neu packen');
  assert.deepEqual(wichtelPacked(save), { g: 2, s: 1 });
  const list = [{ id: 'ich', nickname: 'Adolf', avatar: 'micha', g: 2, s: 1 }, { id: 'du', nickname: 'BTC', avatar: 'christian', g: 1, s: 4 }];
  assert.equal(openWichtel(save, on(23), list, 'ich'), null, 'vor dem 24.');
  assert.equal(wichtelReady(save, on(23)), false);
  assert.equal(wichtelReady(save, on(24)), true);
  const r = openWichtel(save, on(26), list, 'ich'); // nachholen geht
  assert.deepEqual([r.moshe, r.name, r.face, r.gift.id, r.line], [false, 'BTC', 'sprites/christian.png', 'mms', WICHTEL_LINES[4]]);
  assert.equal(save.sats, WICHTEL_GIFTS[1].sats);
  assert.equal(save.items.supercoin, WICHTEL_GIFTS[1].coins);
  assert.equal(openWichtel(save, on(26), list, 'ich'), null, 'genau einmal');
  assert.equal(save.sats, WICHTEL_GIFTS[1].sats);
  // übersteht Speichern und Laden; ein verbastelter Eintrag zeigt Moshe statt abzustürzen
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.equal(wichtelView(back).name, 'BTC');
  assert.deepEqual(wichtelPacked(back), { g: 2, s: 1 });
  back.event.gifts.wichtel = { from: 'x', avatar: '../boese', g: 99, s: 0 };
  assert.equal(wichtelView(back).moshe, true);
  back.event.gifts.wichtel = { from: 'x', avatar: '../boese', g: 0, s: 0 };
  assert.equal(wichtelView(back).face, 'sprites/unknown.png');
  assert.equal(openWichtel(emptySaveV3(), on(30), list, 'ich'), null, 'nach dem 29. weg');
});

test('Wichtel-Nachricht: nur bekannte Indizes, ungültige fliegen raus (auch korrekt signiert)', async () => {
  assert.deepEqual(clean('wichtel', { g: 2, s: 7, text: 'Freitext' }), { g: 2, s: 7 });
  for (const d of [{ g: 3, s: 0 }, { g: 0, s: 8 }, { g: -1, s: 0 }, { g: 1.5, s: 0 }, { g: '1', s: 0 }, { g: 0 }, {}, null, 'x']) assert.equal(clean('wichtel', d), null, JSON.stringify(d));
  const a = await signer(), now = at(21);
  const ok = await makeMessage(a, 'wichtel', { g: 1, s: 2 }, now);
  assert.deepEqual((await validate(ok, now)).d, { g: 1, s: 2 });
  assert.equal(await validate({ ...ok, d: { g: 2, s: 2 } }, now), null, 'd verändert');
  assert.equal(await validate(await makeMessage(a, 'wichtel', { g: 9, s: 2 }, now), now), null);
  assert.equal(await validate(await makeMessage(a, 'wichtel', { g: 1 }, now), now), null);
  // Zeitraum: fest in deutscher Zeit, unabhängig von der Zeitzone des Geräts
  assert.deepEqual([at(19, 22), at(19, 23), at(21), at(23, 22), at(23, 23), Date.UTC(2027, 0, 2)].map(wichtelYear), [0, 2026, 2026, 2026, 0, 0]);
  assert.equal(wichtelYear(Date.UTC(2027, 11, 21)), 2027);
});

test('Wichtel-Merge: ein Eintrag je Schlüssel, der letzte bis Ende 23.12. gewinnt, idempotent, nur bekannte Spieler', async () => {
  const a = await signer(), b = await signer(), c = await signer();
  const w = (s, g, line, t) => makeMessage(s, 'wichtel', { g, s: line }, t);
  const msgs = [
    await makeMessage(a, 'sync', clean('sync', SYNC), at(20)),
    await makeMessage(b, 'sync', clean('sync', { ...SYNC, nickname: 'BTC', avatar: 'christian' }), at(20)),
    await w(a, 0, 0, at(20, 13)),
    await w(a, 2, 5, at(22)),       // neu gepackt: gewinnt
    await w(a, 1, 1, at(21)),       // älter: ignoriert
    await w(b, 1, 3, at(23, 22)),
    await w(b, 0, 0, at(24, 1)),    // zu spät
    await w(c, 0, 0, at(21)),       // kein sync: unbekannt
    await w(a, 1, 1, at(19, 12)),   // zu früh
  ];
  const s = merge(emptyState(), msgs.map(m => bus(m)));
  assert.deepEqual(s.wichtel, { [a.id]: { g: 2, s: 5, t: at(22) }, [b.id]: { g: 1, s: 3, t: at(23, 22) } });
  assert.deepEqual(merge(s, msgs.map(m => bus(m))), s, 'Snapshot und Bus überlappen');
  assert.deepEqual(merge(emptyState(), [...msgs].reverse().map(m => bus(m))), s, 'Reihenfolge auf dem Bus egal');
  // rückdatiert: t im Zeitraum, aber erst am 25. auf dem Bus (ntfy-Zeit) → ändert nichts mehr
  const late = merge(s, [bus(await w(a, 0, 0, at(23, 20)), at(25))]);
  assert.deepEqual(late.wichtel, s.wichtel);
  // eigene, gerade gesendete Nachricht (ohne Bus-Zeit) zählt sofort
  assert.equal(merge(s, [{ msg: await w(b, 2, 2, at(23, 22) + 1) }]).wichtel[b.id].g, 2);
  // Teilnehmer mit Name und Gesicht; die Runde eines anderen Jahres zählt nicht
  const list = wichtelList(s, 2026);
  assert.deepEqual(list.find(p => p.id === a.id), { id: a.id, nickname: 'Adolf', avatar: 'micha', g: 2, s: 5 });
  assert.equal(list.length, 2);
  assert.deepEqual(wichtelList(s, 2027), []);
  assert.equal(wichtelGiver(list, a.id).nickname, 'BTC');
  assert.equal(wichtelGiver(list, b.id).nickname, 'Adolf');
  // die Form für app.js bleibt, wie sie war
  assert.deepEqual(Object.keys(toAppState(s)).sort(), ['arenas', 'feed', 'leaderboard', 'nameTaken', 'now', 'ok', 'online']);
});

test('Wichtel-Merge: alte state.json ohne das Feld, kaputte Einträge, Strick-Rahmen im sync', async () => {
  const seed = JSON.parse(await readFile(new URL('../online/state.seed.json', import.meta.url), 'utf8'));
  assert.equal('wichtel' in seed, false);
  assert.deepEqual(loadState(seed).wichtel, {});
  assert.deepEqual(wichtelList(loadState(seed), 2026), []);
  assert.deepEqual(wichtelList({ players: {} }, 2026), [], 'Stand eines alten Clients');
  const a = await signer();
  const s = merge(loadState(seed), [bus(await makeMessage(a, 'sync', clean('sync', SYNC), at(20))), bus(await makeMessage(a, 'wichtel', { g: 1, s: 1 }, at(21)))]);
  const raw = JSON.parse(JSON.stringify(s));
  assert.deepEqual(loadState(raw).wichtel, s.wichtel, 'übersteht Schreiben und Lesen');
  raw.wichtel = { ...raw.wichtel, fremd: { g: 0, s: 0, t: at(21) }, __proto__: { g: 0, s: 0, t: at(21) }, [Object.keys(seed.players)[0]]: 'kaputt' };
  raw.wichtel[a.id] = { g: 1, s: 1, t: at(21), extra: 'weg' };
  assert.deepEqual(loadState(raw).wichtel, { [a.id]: { g: 1, s: 1, t: at(21) } });
  assert.deepEqual(loadState({ ...raw, wichtel: { [a.id]: { g: 5, s: 1, t: at(21) } } }).wichtel, {});
  assert.deepEqual(loadState({ ...raw, wichtel: { [a.id]: { g: 1, s: 1, t: at(28) } } }).wichtel, {}, 'außerhalb des Zeitraums');
  assert.deepEqual(loadState({ ...raw, wichtel: 'x' }).wichtel, {});
  // Pulli: nur wenn gesetzt, sonst bleibt der sync Byte für Byte wie früher
  assert.equal('pulli' in clean('sync', SYNC), false);
  assert.equal('pulli' in clean('sync', { ...SYNC, pulli: 'ja' }), false);
  const p = merge(s, [bus(await makeMessage(a, 'sync', clean('sync', { ...SYNC, pulli: true }), at(24)))]);
  const row = toAppState(loadState(JSON.parse(JSON.stringify(p))), at(24)).leaderboard.find(x => x.nickname === 'Adolf');
  assert.equal(row.pulli, true);
  assert.equal(toAppState(s, at(24)).leaderboard.some(x => 'pulli' in x), false);
});

// ---------- Client und Action mit gemocktem Netz (nie das echte Topic) ----------
const store = new Map();
globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
const CFG = { topic: 'ruether-go-test-wichtel', bus: 'https://bus.test', snapshotUrl: null };
function fakeBus(msgs = []) {
  const calls = [];
  globalThis.fetch = async (url, opts = {}) => {
    assert.ok(String(url).startsWith('https://bus.test/ruether-go-test-wichtel'), 'nur das Test-Topic');
    calls.push(opts.method || 'GET');
    if (opts.method === 'POST') { msgs.push(JSON.parse(opts.body)); return new Response('{}'); }
    return new Response(msgs.map((m, i) => JSON.stringify({ id: `x${i}`, time: Math.floor(m.t / 1000), event: 'message', message: JSON.stringify(m) })).join('\n'));
  };
  return { msgs, calls };
}

test('Wichtel-Client und Action: senden (erst sync), Liste lesen, state.json der Action enthält die Teilnehmer', async () => {
  mock.timers.enable({ apis: ['Date'], now: at(21) });
  try {
    const { msgs, calls } = fakeBus();
    const off = createOnline({ config: null, getPayload: () => SYNC });
    assert.equal(off.live, false);
    assert.equal(await off.sendWichtel(1, 4), null);
    assert.equal(off.wichtel, null, 'lokal: keine Liste, also Moshe');
    assert.equal(calls.length, 0);

    const o = createOnline({ config: CFG, getPayload: () => SYNC });
    assert.equal(o.live, true);
    assert.equal(o.wichtel, null, 'noch nichts geladen');
    assert.equal(await o.sendWichtel(3, 0), null, 'ungültig: nichts gesendet');
    assert.ok(await o.sendWichtel(1, 4));
    assert.deepEqual(msgs.map(m => m.k), ['sync', 'wichtel']);
    for (const m of msgs) assert.ok(await validate(m));
    assert.deepEqual(o.wichtel, [{ id: o.id, nickname: 'Adolf', avatar: 'micha', g: 1, s: 4 }]);
    assert.equal(wichtelGiver(o.wichtel, o.id), null, 'allein: Moshe');
    // zweiter Spieler (anderes Gerät) packt auch
    const b = await signer();
    msgs.push(await makeMessage(b, 'sync', clean('sync', { ...SYNC, nickname: 'BTC', avatar: 'christian' })), await makeMessage(b, 'wichtel', { g: 2, s: 6 }));
    mock.timers.tick(6000); // Poll-Drossel
    await o.fetchState();
    assert.deepEqual(wichtelGiver(o.wichtel, o.id), { id: b.id, nickname: 'BTC', avatar: 'christian', g: 2, s: 6 });
    // die GitHub Action merged denselben Bus in state.json
    const statePath = join(await mkdtemp(join(tmpdir(), 'rgo-wichtel-')), 'state.json');
    assert.equal((await runSync({ statePath, bus: CFG.bus, topic: CFG.topic })).changed, true);
    const st = JSON.parse(await readFile(statePath, 'utf8'));
    assert.deepEqual(Object.keys(st.wichtel).sort(), [o.id, b.id].sort());
    assert.deepEqual([st.wichtel[b.id].g, st.wichtel[b.id].s], [2, 6]);
    assert.equal((await runSync({ statePath, bus: CFG.bus, topic: CFG.topic })).changed, false, 'idempotent');
    assert.deepEqual(wichtelList(loadState(st), 2026).length, 2);
  } finally { mock.timers.reset(); }
});
