// Fundament 2: echter BTC-Kurs (Variante A). Alles ohne Netz: Der Abruf ist eine Funktion, die Tests ersetzen. Geprüft werden der
// Stand in state.json (js/kurs.js), die GitHub Action (tools/online-sync.mjs), die Sicht des Spiels (kursInfo, api.kurs, z.kurs), alle
// Effekte (js/jahr/btc.js), der Rückfall ohne Online-Welt und bei Ausfall des Tickers, und: Vor dem 1.1.2027 ist nichts davon da.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as J from '../../js/jahr/index.js';
import { BTC, tachionenHp } from '../../js/jahr/btc.js';
import { cleanKurs, holeKurs, kursSchritt, kursFaellig, kursInfo, kursTag, athEvent, KURS_AB, KURS_JEDE_MS, KURS_ALT_MS, KURS_TAGE } from '../../js/kurs.js';
import { runSync, kursUpdate } from '../../tools/online-sync.mjs';
import { emptyState, loadState, merge, toAppState } from '../../js/online-merge.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { ARENA_BY_ID, RUETHERS, RUETHER_BY_ID, BOSSES, pickLine } from '../../js/data.js';
import { emptySaveV3, catchReward, kieserTax, arenaReward } from '../../js/progress.js';
import { makeFighter } from '../../js/battle.js';

const T = s => new Date(s).getTime();
const at = s => setClock(new Date(s));
// Kraken-Antworten als Attrappe: Ticker und Kerzen (Tag, Woche)
function kraken({ eur = 90_000, tage = [], hoch = 100_000, fail = false, calls = [] } = {}) {
  return async url => {
    calls.push(String(url));
    if (fail) return new Response('nö', { status: 503 });
    const u = new URL(url), body = u.pathname.endsWith('/Ticker') ? { error: [], result: { XXBTZEUR: { c: [String(eur), '0.01'] } } }
      : u.searchParams.get('interval') === '1440' ? { error: [], result: { XXBTZEUR: tage.map(([d, c]) => [Date.parse(`${d}T00:00:00Z`) / 1000, '0', '0', '0', String(c), '0', '0', 1]), last: 1 } }
        : { error: [], result: { XXBTZEUR: [[1, '0', String(hoch), '0', '0', '0', '0', 1]], last: 1 } };
    return new Response(JSON.stringify(body));
  };
}
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
function env(save, raw, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: () => {}, back: () => {}, busy: () => false, online: null, pos: () => null, kurs: () => raw, charter: null, fx: { regen: n => log.push(`regen:${n}`), feuerwerk: () => {} }, ...extra });
  return log;
}
// Stand mit Vortag, heute und dem 1.1. zur gestellten Uhr
const stand = (now, { heute, vortag, start = vortag, ath = 200_000, athTag = '' }) => ({ v: 1, t: T(now), eur: heute, days: { [`${kursTag(T(now)).slice(0, 4)}-01-01`]: start, [kursTag(T(now) - 86_400_000)]: vortag, [kursTag(T(now))]: heute }, ath, athTag });

test('Abruf: Ticker ohne Schlüssel, voll = dazu Tageskerzen (Verlauf) und Wochenkerzen (Allzeithoch); jeder Fehler wirft', async () => {
  const calls = [];
  assert.deepEqual(await holeKurs(kraken({ eur: 91_234.56, calls })), { eur: 91_234.56 });
  assert.deepEqual(calls, ['https://api.kraken.com/0/public/Ticker?pair=XBTEUR'], 'ein Abruf, kein Schlüssel');
  const voll = await holeKurs(kraken({ eur: 90_000, tage: [['2026-12-30', 88_000], ['2026-12-31', 89_000]], hoch: 107_000 }), { voll: true });
  assert.deepEqual(voll, { eur: 90_000, tage: { '2026-12-30': 88_000, '2026-12-31': 89_000 }, hoch: 107_000 });
  await assert.rejects(holeKurs(kraken({ fail: true })), /503/);
  await assert.rejects(holeKurs(async () => new Response(JSON.stringify({ error: ['EGeneral:Internal error'], result: {} }))), /EGeneral/);
  await assert.rejects(holeKurs(async () => new Response('<html>')), Error);
  await assert.rejects(holeKurs(async () => new Response(JSON.stringify({ error: [], result: { XXBTZEUR: { c: ['abc'] } } }))), /kein Kurs/);
  await assert.rejects(holeKurs(async () => { throw new Error('offline'); }), /offline/);
});

test('Stand: erster Lauf füllt Verlauf und Allzeithoch ohne Meldung; Tageskurs, neuer Tag, Allzeithoch genau einmal je Tag', () => {
  const t0 = T('2026-12-31T10:00:00Z');
  let r = kursSchritt(null, { eur: 90_000, tage: { '2026-12-29': 87_000, '2026-12-30': 88_000, '2026-12-31': 1 }, hoch: 107_000 }, t0);
  assert.deepEqual(r, { kurs: { v: 1, t: t0, eur: 90_000, days: { '2026-12-29': 87_000, '2026-12-30': 88_000, '2026-12-31': 90_000 }, ath: 107_000, athTag: '' }, ath: false }, 'heute zählt der frische Kurs, nicht die Kerze');
  r = kursSchritt(r.kurs, { eur: 91_000 }, t0 + KURS_JEDE_MS);
  assert.deepEqual([r.kurs.days['2026-12-31'], r.kurs.eur, r.ath], [91_000, 91_000, false], 'derselbe Tag: der letzte Kurs gewinnt');
  r = kursSchritt(r.kurs, { eur: 108_000 }, T('2027-01-02T09:00:00Z'));
  assert.deepEqual([r.ath, r.kurs.ath, r.kurs.athTag, Object.keys(r.kurs.days).at(-1)], [true, 108_000, '2027-01-02', '2027-01-02'], 'über dem alten Hoch: Allzeithoch');
  const again = kursSchritt(r.kurs, { eur: 109_000 }, T('2027-01-02T15:00:00Z'));
  assert.deepEqual([again.ath, again.kurs.ath, again.kurs.athTag], [false, 109_000, '2027-01-02'], 'am selben Tag keine zweite Meldung, das Hoch steigt mit');
  const next = kursSchritt(again.kurs, { eur: 109_500 }, T('2027-01-03T09:00:00Z'));
  assert.equal(next.ath, true, 'am nächsten Tag wieder');
  assert.equal(kursSchritt(next.kurs, { eur: 100_000 }, T('2027-01-04T09:00:00Z')).ath, false);
  assert.deepEqual(kursSchritt(next.kurs, { eur: 'kaputt' }, T('2027-01-04T09:00:00Z')), { kurs: next.kurs, ath: false }, 'kein Kurs: der Stand bleibt');
  // fällig: alle 30 Minuten, beim Tageswechsel sofort; voll, wenn der Vortag fehlt
  assert.deepEqual(kursFaellig(null, t0), { jetzt: true, voll: true });
  assert.deepEqual(kursFaellig(r.kurs, r.kurs.t + KURS_JEDE_MS - 1), { jetzt: false, voll: true }, 'der 1.1. fehlt im Verlauf: beim nächsten Abruf mit Kerzen');
  assert.deepEqual(kursFaellig(next.kurs, next.kurs.t + KURS_JEDE_MS), { jetzt: true, voll: false });
  assert.equal(kursFaellig(next.kurs, T('2027-01-03T23:05:00Z')).jetzt, true, 'neuer Tag (feste Zeit UTC+1)');
  // prüfen beim Laden
  assert.equal(cleanKurs(null), null);
  assert.equal(cleanKurs({ t: 5, eur: 'x' }), null);
  assert.deepEqual(cleanKurs({ t: 5, eur: 10, days: { '2027-01-01': 9, kaputt: 3, '2027-01-02': -1 }, ath: 'x', athTag: 7 }), { v: 1, t: 5, eur: 10, days: { '2027-01-01': 9 }, ath: 10, athTag: '' });
  const viele = Object.fromEntries(Array.from({ length: 500 }, (_, i) => [kursTag(T('2025-06-01T12:00:00Z') + i * 86_400_000), 1000 + i]));
  assert.equal(Object.keys(cleanKurs({ t: 5, eur: 10, days: viele }).days).length, KURS_TAGE, 'der Verlauf ist gedeckelt');
});

test('Sicht des Spiels: Tageskurs, Veränderung zum Vortag, Verlauf je Tag, Stand vom 1.1.; vor dem 1.1.2027 und bei altem Stand nichts', () => {
  const raw = { v: 1, t: T('2027-10-05T08:00:00Z'), eur: 99_000, ath: 120_000, athTag: '',
    days: { '2026-12-31': 79_000, '2027-01-01': 80_000, '2027-10-02': 100_000, '2027-10-03': 110_000, '2027-10-04': 110_000, '2027-10-05': 99_000 } };
  const k = kursInfo(raw, T('2027-10-05T09:00:00Z'));
  assert.deepEqual({ eur: k.eur, tag: k.tag, vortag: k.vortag, change: k.change, gruen: k.gruen, rot: k.rot, rabatt: k.rabatt, ath: k.ath, athEur: k.athEur, start: k.start, seitStart: k.seitStart },
    { eur: 99_000, tag: '2027-10-05', vortag: 110_000, change: -10, gruen: false, rot: true, rabatt: 10, ath: false, athEur: 120_000, start: 80_000, seitStart: 23.75 });
  assert.deepEqual(k.verlauf.slice(-3), [{ tag: '2027-10-03', eur: 110_000, change: 10 }, { tag: '2027-10-04', eur: 110_000, change: 0 }, { tag: '2027-10-05', eur: 99_000, change: -10 }]);
  assert.deepEqual([k.amTag('2027-10-03'), k.amTag('2027-10-01'), k.steigt('2027-10-03'), k.steigt('2027-10-04'), k.steigt('2027-10-05'), k.steigt('2027-10-01'), k.steigt('2026-12-31')], [110_000, null, true, false, false, null, null],
    'Uptober: Stempel für jeden Tag mit steigendem Kurs; ohne Wert kein Urteil');
  assert.equal(kursInfo({ ...raw, days: { ...raw.days, '2027-10-05': 85_000 }, eur: 85_000 }, T('2027-10-05T09:00:00Z')).rabatt, 23, 'Rabatt = Kursverlust des Tages …');
  assert.equal(kursInfo({ ...raw, days: { ...raw.days, '2027-10-05': 50_000 }, eur: 50_000 }, T('2027-10-05T09:00:00Z')).rabatt, 30, '… höchstens 30 %');
  assert.equal(kursInfo({ ...raw, days: { ...raw.days, '2027-10-05': 100_000 }, eur: 100_000 }, T('2027-10-05T09:00:00Z')).rabatt, 0, 'unter 10 % Verlust kein Rabatt');
  // neuer Tag, die Action war noch nicht da: letzter Kurs gegen den letzten Schluss davor
  const morgen = kursInfo(raw, T('2027-10-06T02:00:00Z'));
  assert.deepEqual([morgen.tag, morgen.eur, morgen.vortag, morgen.change], ['2027-10-06', 99_000, 99_000, 0]);
  // Rückfälle
  assert.equal(kursInfo(null, T('2027-10-05T09:00:00Z')), null, 'ohne Online-Welt');
  assert.equal(kursInfo(raw, raw.t + KURS_ALT_MS + 1), null, 'Ticker seit über 36 Stunden ausgefallen');
  assert.ok(kursInfo(raw, raw.t + KURS_ALT_MS - 1), 'bis dahin gilt der letzte Stand');
  assert.equal(kursInfo({ ...raw, t: T('2026-12-31T22:00:00Z'), days: { '2026-12-30': 1, '2026-12-31': 2 } }, T('2026-12-31T22:30:00Z')), null, 'vor dem 1.1.2027 (feste Zeit UTC+1) gibt es im Spiel keinen Kurs');
  assert.ok(kursInfo({ ...raw, t: T('2026-12-31T23:00:00Z'), days: { '2026-12-31': 2, '2027-01-01': 3 } }, T('2026-12-31T23:30:00Z')), 'ab Mitternacht deutscher Zeit schon');
  assert.equal(KURS_AB, '2027-01-01');
});

test('GitHub Action: schreibt den Kurs nach state.json, höchstens alle 30 Minuten; Ticker-Ausfall lässt Stand und Merge unberührt; Allzeithoch = eine Feed-Meldung', async () => {
  const t0 = T('2027-03-01T10:00:00Z');
  let st = emptyState(), n = 0;
  const kurs = eur => async o => { n++; return o.voll ? { eur, tage: { '2027-02-28': 95_000, '2027-01-01': 80_000 }, hoch: 107_000 } : { eur }; };
  let r = await kursUpdate(st, { now: t0, kurs: kurs(96_000) });
  assert.deepEqual([r.kurs, r.state.kurs.eur, r.state.kurs.days['2027-02-28'], r.state.kurs.ath, r.state.events.length], ['neu', 96_000, 95_000, 107_000, 0]);
  assert.equal(st.kurs, undefined, 'der alte Stand wird nicht verändert');
  st = r.state;
  r = await kursUpdate(st, { now: t0 + 5 * 60_000, kurs: kurs(97_000) });
  assert.deepEqual([r.kurs, r.state, n], ['alt', st, 1], 'fünf Minuten später: kein Abruf');
  r = await kursUpdate(st, { now: t0 + KURS_JEDE_MS, kurs: async () => { throw new Error('Ticker antwortet 503'); } });
  assert.deepEqual([r.kurs, r.error, r.state], ['fehler', 'Ticker antwortet 503', st], 'Ausfall: der Stand bleibt, wie er ist');
  r = await kursUpdate(st, { now: t0 + KURS_JEDE_MS, kurs: kurs(108_000) });
  assert.equal(r.kurs, 'ath');
  assert.deepEqual(r.state.events, [{ at: t0 + KURS_JEDE_MS, nickname: 'Bitcoin', kind: 'achievement', text: 'meldet ein neues Allzeithoch: 108.000 €. Sats-Regen für alle!', m: 'ath-2027-03-01' }]);
  const r2 = await kursUpdate(r.state, { now: t0 + 2 * KURS_JEDE_MS, kurs: kurs(109_000) });
  assert.deepEqual([r2.kurs, r2.state.events.length, r2.state.kurs.ath], ['neu', 1, 109_000], 'höher am selben Tag: keine zweite Meldung');
  // vor dem 1.1.2027 sammelt die Action schon, meldet aber nichts
  const vor = await kursUpdate({ ...emptyState(), kurs: { v: 1, t: T('2026-12-30T10:00:00Z'), eur: 90_000, days: { '2026-12-29': 89_000, '2026-12-30': 90_000 }, ath: 100_000, athTag: '' } }, { now: T('2026-12-31T10:00:00Z'), kurs: kurs(101_000) });
  assert.deepEqual([vor.kurs, vor.state.events.length, vor.state.kurs.athTag], ['ath', 0, '2026-12-31']);
  // state.json übersteht Laden, Mergen und die Sicht der App; alte Stände ohne Kurs bleiben ohne
  const back = loadState(JSON.parse(JSON.stringify(r2.state)));
  assert.deepEqual(back, r2.state);
  assert.deepEqual(merge(back, []).kurs, r2.state.kurs, 'der Merge der Nachrichten lässt den Kurs stehen');
  assert.equal('kurs' in loadState({ players: {} }), false);
  assert.equal('kurs' in loadState({ kurs: { eur: 'kaputt' } }), false, 'kaputter Kurs fällt beim Laden weg');
  assert.deepEqual(toAppState(back).feed.map(f => [f.nickname, f.kind]), [['Bitcoin', 'achievement']]);
  // ganzer Lauf über runSync mit Datei: Bus und Ticker als Attrappen, zweiter Lauf ohne neuen Abruf schreibt nichts
  const dir = mkdtempSync(join(tmpdir(), 'kurs-')), statePath = join(dir, 'state.json'), seedPath = join(dir, 'seed.json');
  await writeFile(seedPath, '{}');
  const realFetch = globalThis.fetch;
  globalThis.fetch = async url => (String(url).includes('kraken') ? kraken({ eur: 96_500, tage: [['2027-02-28', 95_000]], hoch: 107_000 })(url) : new Response(''));
  try {
    const { krakenKurs } = await import('../../tools/online-sync.mjs');
    assert.deepEqual(await runSync({ statePath, seedPath, bus: 'https://bus.test', topic: 'ruether-go-test-unit', now: t0, kurs: krakenKurs }), { changed: true, lagMs: 0, kurs: 'neu' });
    const file = JSON.parse(await readFile(statePath, 'utf8'));
    assert.deepEqual([file.kurs.eur, file.kurs.days['2027-03-01'], file.kurs.days['2027-02-28'], file.kurs.ath], [96_500, 96_500, 95_000, 107_000]);
    assert.deepEqual(await runSync({ statePath, seedPath, bus: 'https://bus.test', topic: 'ruether-go-test-unit', now: t0 + 60_000, kurs: krakenKurs }), { changed: false, lagMs: 0, kurs: 'alt' });
    globalThis.fetch = async url => (String(url).includes('kraken') ? new Response('', { status: 500 }) : new Response(''));
    const aus = await runSync({ statePath, seedPath, bus: 'https://bus.test', topic: 'ruether-go-test-unit', now: t0 + KURS_JEDE_MS, kurs: krakenKurs });
    assert.deepEqual([aus.changed, aus.kurs, /500/.test(aus.kursError)], [false, 'fehler', true], 'Ticker weg: nichts geschrieben, kein Absturz');
    assert.deepEqual(await runSync({ statePath, seedPath, bus: 'https://bus.test', topic: 'ruether-go-test-unit', now: t0 + KURS_JEDE_MS }), { changed: false, lagMs: 0 }, 'ohne kurs-Funktion läuft der Sync wie vor dem Jahresplan');
  } finally { globalThis.fetch = realFetch; }
  const src = readFileSync(new URL('../../tools/online-sync.mjs', import.meta.url), 'utf8');
  assert.match(src, /kurs: ohneKurs \? null : krakenKurs/, 'der echte Lauf der Action holt den Kurs');
  assert.equal(/fetch\(|coingecko|kraken/i.test(readFileSync(new URL('../../js/jahr/btc.js', import.meta.url), 'utf8')), false, 'das Spiel ruft nie selbst einen Ticker ab');
  assert.match(readFileSync(new URL('../../js/ticker.js', import.meta.url), 'utf8'), /if \(busy \|\| getKurs\(\) !== undefined\) return;/, 'der Karten-Ticker fragt ab 2027 nicht mehr selbst');
  assert.equal(athEvent({ eur: 123_456.4 }, 5).text.includes('123.456 €'), true);
});

test('Effekte ab 1.1.2027: grüner Tag (Christian stärker, Kieser-Steuer doppelt), roter Tag (Viktor, Crash-Gerücht), ab −10 % Shop-Rabatt, Tachionenbitcoin-HP', () => {
  const save = fresh(), F = id => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level: 5 });
  const wild = { id: 'wild', boss: null }, kieser = ARENA_BY_ID.kieser, nsl = ARENA_BY_ID.neuschwabenland, kern = { hp: 1, reward: 1, power: 1 };
  // grün: +2 %
  at('2027-01-05T12:00'); env(save, stand('2027-01-05T12:00', { heute: 102_000, vortag: 100_000, start: 100_000 }));
  const k = J.kurs();
  assert.deepEqual([k.gruen, k.change, J.apiFor(J.monat('m01-wallstreet')).kurs().eur, J.zeit(J.monat('m01-wallstreet')).kurs.change], [true, 2, 102_000, 2], 'api.kurs() und z.kurs für jeden Monat');
  assert.deepEqual(J.battleMods(save, wild, ['christian', 'viktor']), { ...kern, units: { christian: BTC.christian } });
  assert.deepEqual(J.battleMods(save, wild, ['viktor']), kern, 'ohne Christian im Team ändert sich nichts');
  const mod = J.modTeam([F('christian'), F('viktor')], J.battleMods(save, wild, ['christian', 'viktor']));
  assert.deepEqual([mod[0].power / F('christian').power, mod[1].power / F('viktor').power], [BTC.christian, 1]);
  assert.deepEqual(J.battleMods(save, kieser, ['christian']), { ...kern, units: { christian: BTC.christian }, tax: BTC.steuer }, 'Stefans Übergewinnsteuer: 20 % statt 10 %');
  assert.equal(Math.round(kieserTax(arenaReward(3), ['christian']) * BTC.steuer), Math.round(arenaReward(3) * 0.2));
  assert.deepEqual([EXT.price(), EXT.band(), J.spawnRules().weights], [1, null, null]);
  assert.deepEqual(J.look().news, ['Grüner Tag (+2 %): Christian ist heute stärker.']);
  assert.equal(J.look().ids.includes('m00-kurs'), false, 'der Dauer-Baustein ist kein Monat: nicht in data-jahr, nicht in monate()');
  assert.equal(J.monate().some(m => m.id === 'm00-kurs'), false);
  // rot: −4 %: Viktor häufiger mit Crash-Gerücht, kein Rabatt
  env(save, stand('2027-01-05T12:00', { heute: 96_000, vortag: 100_000, start: 100_000 }));
  assert.deepEqual(J.spawnRules().weights, { viktor: BTC.viktor });
  assert.deepEqual(J.look().news, ['Crash-Gerücht (−4 %): Viktor steht wieder vor der Börse.']);
  const said = new Set(); for (let i = 0; i < 300; i++) said.add(pickLine('viktor', 'appear'));
  assert.ok(said.has('Ich hab da ein Crash-Gerücht gehört.'), 'Viktor erzählt das Gerücht');
  assert.deepEqual([EXT.price(), J.battleMods(save, wild, ['christian'])], [1, kern]);
  // ab −10 %: Shop-Rabatt in Höhe des Verlusts, mit Kopfzeile
  env(save, stand('2027-01-05T12:00', { heute: 88_000, vortag: 100_000, start: 100_000 }));
  assert.equal(EXT.price(), 0.88);
  assert.deepEqual(EXT.band(), { face: 'christian', title: 'Kurs −12 %: Shop −12 %', text: 'Christian kauft den Dip. Du auch?' });
  assert.equal(J.look().news.length, 2);
  // Tachionenbitcoin: HP mit dem Kurs seit dem 1.1., in Grenzen
  assert.equal(J.battleMods(save, nsl, ['micha']).hp, 0.88);
  env(save, stand('2027-01-05T12:00', { heute: 130_000, vortag: 130_000, start: 100_000 }));
  assert.deepEqual(J.battleMods(save, nsl, ['micha']), { ...kern, hp: 1.3 });
  assert.deepEqual(J.modBoss({ btc: 1000, maxBtc: 1000, fast: { damage: 30 }, charged: [{ damage: 140 }] }, J.battleMods(save, nsl, [])).btc, 1300);
  assert.deepEqual([tachionenHp({ eur: 300, start: 100 }), tachionenHp({ eur: 10, start: 100 }), tachionenHp(null)], [BTC.hp[1], BTC.hp[0], 1]);
  assert.equal(BOSSES.tachionen.btc, 1100, 'die Grunddaten bleiben');
  setClock(null);
});

test('Allzeithoch: Sats-Regen genau einmal je Tag; ohne Kurs, bei Ausfall und vor dem 1.1.2027 passiert nichts und der Spielstand bleibt unberührt', () => {
  const save = fresh(), wild = { id: 'wild', boss: null }, kern = { hp: 1, reward: 1, power: 1 };
  // 3.1. und 5.1.2027: der Kurs läuft schon (ab 1.1.), aber noch kein Monat des Jahresplans (m01 beginnt am 7.1.). Nur so gilt
  // „der Spielstand bleibt unberührt, keine Effekte“ für das ganze Spiel und nicht nur für einen herausgefilterten Teil.
  at('2027-01-03T12:00');
  let log = env(save, stand('2027-01-03T12:00', { heute: 130_000, vortag: 120_000, ath: 130_000, athTag: '2027-01-03' }));
  assert.equal(J.kurs().ath, true);
  J.tick();
  assert.deepEqual([save.sats, save.jahr['m00-kurs'].sys, log.filter(x => !x.startsWith('toast'))], [10_000 + BTC.regen, { regen: '2027-01-03' }, ['regen:21', 'save']]);
  assert.match(log.find(x => x.startsWith('toast')), /Allzeithoch! Sats-Regen: \+2\.100 Sats/);
  J.tick(); J.tick();
  assert.equal(save.sats, 10_000 + BTC.regen, 'nur einmal am Tag');
  assert.deepEqual(J.look().news[0], 'Allzeithoch! Sats-Regen für alle.');
  // beschäftigt (Kampf, Quest): der Regen wartet
  const s2 = fresh(); env(s2, stand('2027-01-03T12:00', { heute: 130_000, vortag: 120_000, ath: 130_000, athTag: '2027-01-03' }), { busy: () => true });
  J.tick(); assert.equal(s2.sats, 10_000);
  // Rückfälle: ohne Online-Welt (null), Ticker ausgefallen (Stand zu alt), vor dem 1.1.2027
  for (const [wann, raw, warum] of [
    ['2027-01-03T12:00', null, 'ohne Online-Welt'],
    ['2027-01-05T12:00', stand('2027-01-03T12:00', { heute: 80_000, vortag: 120_000, ath: 130_000, athTag: '2027-01-03' }), 'Ticker ausgefallen'],
    ['2026-12-30T12:00', stand('2026-12-30T12:00', { heute: 80_000, vortag: 120_000, ath: 80_000, athTag: '2026-12-30' }), 'vor dem 1.1.2027'],
  ]) {
    const s = fresh(); at(wann); log = env(s, raw);
    J.tick(); J.emit('catch', { id: 'viktor' });
    assert.deepEqual([J.kurs(), J.apiFor(J.monat('m10-uptober')).kurs(), s.jahr, s.sats, log], [null, null, undefined, 10_000, []], warum);
    assert.deepEqual([EXT.price(), EXT.band(), J.spawnRules(), J.look().news, J.battleMods(s, wild, ['christian']), J.battleMods(s, ARENA_BY_ID.neuschwabenland, ['christian']), J.battleMods(s, ARENA_BY_ID.kieser, ['christian'])],
      [1, null, { skins: [], weights: null, double: false }, [], kern, kern, kern], `${warum}: keine Effekte`);
  }
  setClock(null);
});
