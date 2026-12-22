// Lichterkrieg, Agent B: System „Lichterduell“ (gemeinsames Schmücken über die Online-Welt, Deko nur erspielt, die Rubberts skalieren mit
// der Aktivität, Wertung um 18 Uhr mit Feed, Ergebnis am 23.12., Stromrechnung am 2.1.), Stefan mit Schild und Steuerbescheiden,
// Varianten, Zeitfenster. Geprüft gegen den echten Rahmen (Spielstand, Zeit, Online-Zusammenführung mit signierten Nachrichten).
// Die Uhrzeiten der Tests sind deutsche Zeit (das Duell zählt fest in UTC+1, der Rahmen in Gerätezeit; diese Maschine läuft in Europe/Berlin).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS, ARENA_BY_ID } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward } from '../../js/progress.js';
import { updateSpawns } from '../../js/spawn.js';
import { skinCls } from '../../js/xmas.js';
import { emptyState, loadState, merge, clean as cleanMsg, validate, newKeyJwk, signerFromJwk, makeMessage, extSlot } from '../../js/online-merge.js';
import * as D from '../../js/jahr/m12-lichterkrieg/b/duell.js';
import { ZEIT, ARENA, ORT, haengen, sicht, lage, stefanBei, PROTEST, BESCHEIDE, auftaktHtml, endeHtml, rechnungHtml } from '../../js/jahr/m12-lichterkrieg/b/system.js';
import { html } from '../../js/jahr/m12-lichterkrieg/b/screen.js';
import { datei } from './hilfe.mjs';

const ID = 'm12-lichterkrieg', M = J.monat(ID), P = 'art/jahr/m12-lichterkrieg/b/', MIN = 60_000;
const at = s => setClock(new Date(s));
const cet = s => Date.parse(`${s}:00+01:00`);
const mine = list => list.filter(x => (x.monat || x.jahr) === ID);
const POS = { lat: 51.0003, lon: 7.0012 };
function fresh(nickname = 'Adolf') {
  const s = emptySaveV3();
  s.profile = { nickname, avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async o => { log.push(`popup:${o.title}`); return 0; }, sfx: () => {}, haptic: () => {}, xp: () => {},
    open: id => log.push(`open:${id}`), back: () => {}, busy: () => false, online: null, pos: () => null, kurs: () => null, fx: { regen() {}, feuerwerk: o => log.push(`feuerwerk:${o.n}`) }, ...extra });
  return log;
}
const api = () => J.apiFor(M);
const sys = save => save.jahr?.[ID]?.sys;
// Szenen dieses Monats (im Log stehen auch die anderer Monate, z. B. der Blackout bis zum 27.11.)
const SZENEN = ['popup:Die Rubberts sind da', 'popup:Lichterkrieg gewonnen', 'popup:Die Rubberts sind heller', 'popup:Stromrechnung'];
const szenen = log => log.filter(x => SZENEN.includes(x));
const toasts = (log, wort) => log.filter(x => x.startsWith('toast:') && x.includes(wort));
const still = () => new Promise(r => setTimeout(r, 250)); // die Attrappe der Online-Welt signiert und mergt asynchron
const SYNC = { avatar: 'micha', sats: 5, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 9, leader: null };
// Online-Welt als Attrappe mit der echten Zusammenführung: sendExt prüft, signiert und mergt wie Bus und GitHub Action. w.jetzt ist
// die echte Uhr (Dezember 2027): Sie stempelt die Nachrichten, und das System liest sie über ZEIT.echt.
async function onlineWelt(jetzt) {
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk()), t0 = Date.now() - 60_000, w = { sa, sb, jetzt, gesendet: [], feed: [], geladen: true };
  w.state = merge(emptyState(), [{ time: 1, msg: await makeMessage(sa, 'sync', cleanMsg('sync', { ...SYNC, nickname: 'Adolf' }), t0) }, { time: 2, msg: await makeMessage(sb, 'sync', cleanMsg('sync', { ...SYNC, nickname: 'BTC' }), t0) }]);
  w.bus = async (wer, d, t = w.jetzt, tm = t) => { const msg = await makeMessage(wer, D.ART, d, t), ok = await validate(msg, Math.max(t, tm) + 1); if (ok) w.state = merge(w.state, [{ time: Math.floor(tm / 1000), msg: ok }]); return ok; };
  w.fuer = (me, ok = true) => ({ live: true, postEvent: (kind, text) => w.feed.push(`${w.state.players[me.id].nickname} ${text}`),
    players: () => Object.entries(w.state.players).map(([id, p]) => ({ id, nickname: p.nickname, avatar: p.avatar, me: id === me.id, t: p.t })),
    ext: k => (w.geladen ? structuredClone(extSlot(w.state, k) ?? {}) : null),
    async sendExt(k, d) { w.gesendet.push([k, d]); const c = cleanMsg(k, d); if (!ok || !c) return null; w.jetzt += 1000; return (await w.bus(me, c)) ? {} : null; } });
  ZEIT.echt = () => w.jetzt;
  return w;
}
const offline = () => { ZEIT.echt = () => Date.now(); };
const FACH = extra => ({ sum: { kette: 0, rentier: 0, stern: 0 }, von: {}, tage: {}, ...extra });

test('Zeit: Das Duell läuft vom 1. Advent (28.11.) bis zur Wertung am 23.12. um 18 Uhr, ein Lichtertag endet um 18 Uhr; 26 Wertungen', () => {
  assert.deepEqual([D.START, D.ENDE], [cet('2027-11-28T00:00'), cet('2027-12-23T18:00')]);
  assert.deepEqual([D.ltag(cet('2027-11-28T00:00')), D.ltag(cet('2027-11-28T17:59')), D.ltag(cet('2027-11-28T18:00')), D.ltag(cet('2027-11-29T17:59'))], [D.L0, D.L0, D.L0 + 1, D.L0 + 1]);
  assert.deepEqual([D.ltag(cet('2027-12-23T17:59')), D.L1 - D.L0 + 1, D.datumOf(D.L0), D.datumOf(D.L1), D.datumOf(D.L0 + 4)], [D.L1, 26, '28.11.', '23.12.', '2.12.']);
  assert.deepEqual([D.laeuft(D.START - 1), D.laeuft(D.START), D.laeuft(D.ENDE - 1), D.laeuft(D.ENDE)], [false, true, true, false]);
  assert.deepEqual([M.from, M.to], ['2027-11-28', '2028-01-06'], 'das Fenster des Monats steht in der Registry');
});

test('Die Rubberts legen jeden Tag nach, je aktiver beide Spieler, desto mehr: Grundstock 60, dazu 60 % dessen, was an dem Tag aufgehängt wurde', () => {
  assert.deepEqual([D.nach(0), D.nach(100), D.nach(151), D.nach(500)], [60, 120, 150, 360]);
  assert.deepEqual([0, 49, 50, 149, 150, 299, 300, 499, 500, 9999].map(D.stufe), [1, 1, 2, 2, 3, 3, 4, 4, 5, 5], 'ihre Stufe richtet sich nach der Aktivität des Tages');
  assert.equal(D.STUFEN.length, 5);
  const F = FACH();
  assert.deepEqual(D.stand(F, D.L0 - 1), { tag: D.L0 - 1, h: 0, r: 0, vorn: 'g', heute: 0, nach: 0, stufe: 1 }, 'vor dem 1. Advent steht nichts');
  assert.deepEqual(D.stand(F, D.L0), { tag: D.L0, h: 0, r: 60, vorn: 'r', heute: 0, nach: 60, stufe: 1 }, 'wer nichts tut, liegt nach einem Tag 60 zurück');
  assert.deepEqual([D.stand(F, D.L0 + 9).r, D.ergebnis(F)], [600, { h: 0, r: 26 * 60, sieger: 'r' }]);
  F.tage[D.L0] = 200;
  assert.deepEqual(D.stand(F, D.L0), { tag: D.L0, h: 200, r: 180, vorn: 'h', heute: 200, nach: 180, stufe: 3 });
  assert.deepEqual(D.stand(F, D.L0 + 1), { tag: D.L0 + 1, h: 200, r: 240, vorn: 'r', heute: 0, nach: 60, stufe: 1 }, 'am nächsten Tag legen sie wieder nach');
  // mehr Aktivität = mehr Gegenwehr, aber vorn bleibt, wer mehr als 150 Lichter am Tag schafft
  const jeTag = n => { const X = FACH(); for (let d = D.L0; d <= D.L1; d++) X.tage[d] = n; return D.ergebnis(X); };
  assert.deepEqual([jeTag(100), jeTag(150), jeTag(160), jeTag(400)], [{ h: 2600, r: 3120, sieger: 'r' }, { h: 3900, r: 3900, sieger: 'r' }, { h: 4160, r: 4056, sieger: 'h' }, { h: 10_400, r: 7800, sieger: 'h' }]);
  assert.ok(jeTag(400).r > jeTag(160).r && jeTag(160).r > jeTag(100).r, 'je aktiver die Spieler, desto heller die Rubberts');
  assert.equal(jeTag(150).sieger, 'r', 'Gleichstand reicht nicht: Vorne liegt nur, wer mehr hat');
  // nach dem 23.12. ändert sich nichts mehr; Verlauf: neueste Wertung zuerst
  assert.deepEqual(D.stand(F, D.L1 + 40), D.stand(F, D.L1));
  assert.deepEqual(D.verlauf(F, D.L0 + 2).map(w => [w.tag - D.L0, w.h, w.r]), [[2, 200, 300], [1, 200, 240], [0, 200, 180]]);
  assert.deepEqual([D.verlauf(F, D.L0 - 1), D.verlauf(F, D.L1 + 9, 2).map(w => w.tag)], [[], [D.L1, D.L1 - 1]]);
  assert.deepEqual([0, 1, 499, 500, 1500, 2700, 3899, 3900].map(D.hausStufe), [0, 1, 1, 2, 3, 4, 4, 5], 'Bild des Hauses: sechs Stufen');
});

test('Nachricht und Fach: nur die drei Sorten, gedeckelt je Nachricht; gezählt wird nur im Duell; kaputte Fächer fallen weg', () => {
  assert.deepEqual(D.cleanAkt({ kette: 3, rentier: 1, stern: 2 }), { kette: 3, rentier: 1, stern: 2 });
  assert.deepEqual(D.cleanAkt({ kette: 500, rentier: 41.9, stern: 21, sats: 9, lichter: 1e9 }), { kette: 99, rentier: 40, stern: 20 }, 'Deckel je Nachricht, Fremdes fällt weg');
  for (const x of [null, undefined, 'x', 42, [], {}, { kette: 0 }, { kette: -5 }, { kette: NaN }, { kette: 'viele' }, [1, 2, 3], { __proto__: { kette: 5 } }]) assert.equal(D.cleanAkt(x), null);
  assert.equal(cleanMsg(D.ART, { stern: 1, boese: '<script>' }).stern, 1, 'die Art ist beim Rahmen angemeldet');
  const F = {}, t = cet('2027-12-05T12:00'), d = D.ltag(t);
  D.anwenden(F, { id: 'a', t, d: { kette: 3, stern: 1 } });
  D.anwenden(F, { id: 'b', t: t + 1, d: { rentier: 2 } });
  assert.deepEqual(F, { sum: { kette: 3, stern: 1, rentier: 2 }, von: { a: { kette: 3, stern: 1 }, b: { rentier: 2 } }, tage: { [d]: 30 + 50 + 50 } });
  const vorher = JSON.stringify(F);
  D.anwenden(F, { id: 'a', t: D.START - 1, d: { stern: 20 } });                              // vor dem 1. Advent
  D.anwenden(F, { id: 'a', t: D.ENDE, d: { stern: 20 } });                                   // nach der letzten Wertung
  D.anwenden(F, { id: 'a', t: D.ENDE - 5000, tm: (D.ENDE + D.KARENZ) / 1000, d: { stern: 20 } }); // rückdatiert: der Bus sah sie zu spät
  assert.equal(JSON.stringify(F), vorher, 'außerhalb des Duells zählt nichts');
  D.anwenden(F, { id: 'a', t: D.ENDE - 5000, tm: (D.ENDE + 30_000) / 1000, d: { stern: 1 } }); // kurz vor 18 Uhr gesendet, kurz danach am Bus: zählt
  assert.deepEqual([F.sum.stern, F.tage[D.L1]], [2, 50]);
  const voll = { sum: { kette: 9990 } }; D.anwenden(voll, { id: 'a', t, d: { kette: 99 } });
  assert.deepEqual([voll.sum.kette, voll.von.a.kette, voll.tage[d]], [9999, 9, 90], 'die Summe ist gedeckelt, gezählt wird nur, was noch passt');
  // Laden: nur Bekanntes
  assert.deepEqual(D.ladeFach(null), FACH());
  for (const x of ['x', 5, [], { sum: 'x', von: [], tage: 7 }, { von: { '<b>': { kette: 3 } }, tage: { [D.L0 - 1]: 50, [D.L1 + 1]: 50, x: 9 } }]) assert.deepEqual(D.ladeFach(x), FACH());
  assert.deepEqual(D.ladeFach({ sum: { kette: 3.9, rentier: -1, stern: '2', gold: 5 }, von: { a: { kette: 3 }, leer: { kette: 0 } }, tage: { [D.L0]: 30.5, [D.L0 + 1]: -4 }, fremd: 1 }),
    { sum: { kette: 3, rentier: 0, stern: 2 }, von: { a: { kette: 3, rentier: 0, stern: 0 } }, tage: { [D.L0]: 30 } });
  assert.deepEqual(D.ladeFach(JSON.parse(JSON.stringify(D.ladeFach(F)))), D.ladeFach(F), 'stabil');
  assert.equal(Object.keys(D.ladeFach({ von: Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`p${i}`, { kette: 1 }])) }).von).length, 16);
  assert.deepEqual([D.lichter({ kette: 2, rentier: 1, stern: 1 }), D.zeile({ kette: 1, rentier: 2, stern: 0 })], [95, '1 Lichterkette, 2 Rentiere']);
});

test('Spielstand: system.clean hält kaputte und bearbeitete Stände aus, begrenzt jeden Wert, ein alter Stand läuft weiter', () => {
  const frisch = D.clean(null), null3 = { kette: 0, rentier: 0, stern: 0 };
  assert.deepEqual(frisch, { auftakt: false, netz: false, lager: null3, eigen: null3, faenge: 0, bescheide: 0, lokal: FACH(), gewertet: 0, ende: null, rechnung: null });
  for (const x of [undefined, 'x', 42, [], [1, 2], { a: NaN }, () => 1, { lager: 'x', eigen: [], lokal: 5, ende: 'h', rechnung: 7 }, { ende: { sieger: 'x', h: 5 } }, { ende: [] }]) assert.deepEqual(D.clean(x), frisch);
  const wild = D.clean({ auftakt: 'ja', netz: 1, lager: { kette: 1e9, rentier: -3, stern: 2.9, gold: 7 }, eigen: { kette: 1e9 }, faenge: Infinity, bescheide: 5000, gewertet: 9e9,
    lokal: { sum: { kette: 5 }, tage: { [D.L0]: 50, 3: 9 }, boese: '<script>' }, ende: { h: 1e12, r: -5, sieger: 'h', mehr: 1 }, rechnung: { lichter: 'x', sats: 99.9, bezahlt: -1, boese: 1 }, fremd: { a: 1 } });
  assert.deepEqual(wild, { ...frisch, lager: { kette: 9999, rentier: 0, stern: 2 }, eigen: { kette: 99_999, rentier: 0, stern: 0 }, bescheide: 999, gewertet: D.L1,
    lokal: FACH({ sum: { kette: 5, rentier: 0, stern: 0 }, tage: { [D.L0]: 50 } }), ende: { h: 1e7, r: 0, sieger: 'h' }, rechnung: { lichter: 0, sats: 99, bezahlt: 0 } });
  assert.deepEqual(D.clean(JSON.parse(JSON.stringify(wild))), wild, 'stabil');
  // durch den echten Lader: Müll im Monatsteil legt nichts lahm, der Rest des Spielstands bleibt
  const save = fresh(); env(save); at('2027-12-05T12:00');
  J.tick();
  const raw = JSON.parse(JSON.stringify(save));
  raw.jahr[ID].sys = { lager: { toString: 5 }, lokal: { tage: 'alle' }, ende: 'gewonnen', rechnung: [], gewertet: 'gestern' }; raw.jahr[ID].inv = { deko: 2.9, '<x>': 9 };
  const back = migrate(raw);
  assert.deepEqual([back.jahr[ID].sys, back.jahr[ID].inv, back.sats, back.box.length], [frisch, { deko: 2 }, save.sats, save.box.length]);
  for (const bad of ['x', 5, [], null, { [ID]: 'x' }, { [ID]: { sys: [] } }, { [ID]: { sys: { lokal: { von: [[]] } } } }]) assert.doesNotThrow(() => migrate({ ...raw, jahr: bad }));
  assert.equal('jahr' in migrate(JSON.parse(JSON.stringify(fresh()))), false, 'ein Stand von vor dem Lichterkrieg bleibt, wie er ist');
  setClock(null);
});

test('Zeitfenster: vor dem 1. Advent ist nichts da, am 28.11. ziehen die Rubberts ein, nach dem 6.1. bleiben nur Erfolge (und das Haus der Sieger)', async () => {
  offline();
  const save = fresh(), log = env(save, { pos: () => POS });
  const lage0 = () => ({ einstieg: mine(J.sections()).length, deko: mine(J.deco(POS)).map(d => d.id.replace(/-\d.*/, '')), kette: J.spawnRules().skins.some(k => k.id === 'lichterkette'),
    dex: EXT.dexRows(save).filter(r => ['lichterkette', 'jahr2027'].includes(r.id)).map(r => r.id), erfolge: EXT.achievements().filter(a => a.id.startsWith('m12-')).map(a => a.id),
    look: J.look().ids.includes(ID), ticker: J.look().news.some(n => n.includes('Rubberts')), arena: J.arenasNow().some(a => a.id === ARENA) });
  const NICHTS = { einstieg: 0, deko: [], kette: false, dex: [], erfolge: [], look: false, ticker: false, arena: false };
  const alles = () => { J.tick(); J.emit('stop', { id: 's', lat: 51, lon: 7 }); for (let i = 0; i < 3; i++) J.emit('catch', { id: 'viktor', rarity: 'normal' }); J.emit('arenaWin', { arena: 'worringen', level: 1 }); J.emit('day', { day: 1 }); };
  at('2027-11-27T23:59');
  alles();
  assert.deepEqual(lage0(), NICHTS);
  assert.equal(save.jahr?.[ID], undefined, 'der Spielstand bleibt unberührt');
  assert.deepEqual(J.checkAchievements(Object.assign(fresh(), { arenaMastered: { [ARENA]: true }, questLog: { 'm12-stromkasten': { done: true } } })).filter(a => a.id.startsWith('m12-')), [], 'Erfolge gibt es erst ab dem Start');
  at('2027-11-28T00:00');
  const DREI = ['m12-heller', 'm12-strom-gezapft', 'm12-rentier-platt'];
  assert.deepEqual(lage0(), { einstieg: 1, deko: ['haus-h', 'haus-r', 'stefan-haus', 'stefan'], kette: true, dex: ['lichterkette'], erfolge: DREI, look: true, ticker: true, arena: true });
  assert.equal(save.jahr?.[ID], undefined, 'Anzeigen legen nichts an');
  J.tick(); await still();
  assert.deepEqual([szenen(log), log.filter(x => x.startsWith('open')), sys(save).auftakt], [['popup:Die Rubberts sind da'], [`open:${ID}`], true], 'Einzug der Rubberts beim ersten Öffnen, danach geht es zum Haus');
  J.tick(); await still(); assert.equal(szenen(log).length, 1, 'nur einmal');
  for (const [wer, text] of [['Mutter Rubbert', 'nebenan'], ['Vater Rubbert', '4.000 Lämpchen'], ['Hildegard', 'Junge, komm mal her!'], ['Stefan', 'Lichter sind Klassenkampf.']]) assert.ok(auftaktHtml().includes(`<b>${wer}:</b>`) && auftaktHtml().includes(text), wer);
  assert.match(auftaktHtml(), /sprites\/hildegard\.png/, 'Hildegard mit ihrem echten Gesicht');
  // das Finale ist am 24.12.: sein Erfolg und die Dex-Zeile „Rüther des Jahres“ erscheinen erst dann
  at('2027-12-23T23:59'); assert.deepEqual([lage0().erfolge, lage0().dex], [DREI, ['lichterkette']]);
  at('2027-12-24T00:00'); assert.deepEqual([lage0().erfolge, lage0().dex], [[...DREI, 'm12-teller-los'], ['lichterkette', 'jahr2027']]);
  at('2028-01-06T23:59'); assert.equal(lage0().einstieg, 1);
  at('2028-01-07T00:00');
  assert.deepEqual(lage0(), { ...NICHTS, erfolge: [...DREI, 'm12-teller-los'] }, 'die Rubberts sind ausgezogen, die Erfolge bleiben im Profil');
  // wer im Dezember nie da war, behält auch danach einen unberührten Spielstand
  const fremd = fresh('Spät'), flog = env(fremd, { pos: () => POS });
  for (const tag of ['2028-01-07T12:00', '2028-06-01T18:00', '2029-12-24T18:00']) { at(tag); alles(); J.deco(POS); J.syncFields(); EXT.wrapped(fremd); }
  assert.deepEqual([fremd.jahr?.[ID], fremd.sats, szenen(flog), mine(J.deco(POS))], [undefined, 10_000, [], []]);
  setClock(null);
});

test('Deko gibt es nur fürs Spielen: jeder Stop eine Lichterkette, jeder dritte Fang ein Rentier, jeder Arenasieg ein Stern (Vorgarten: zwei), Kisten aus den Missionen; nichts für Sats', () => {
  offline();
  const save = fresh(), log = env(save);
  at('2027-12-05T12:00'); J.tick();
  const lager = () => ({ ...sys(save).lager });
  J.emit('stop', { id: 's1', lat: 51, lon: 7 });
  assert.deepEqual(lager(), { kette: 1, rentier: 0, stern: 0 });
  J.emit('catch', { id: 'micha', rarity: 'normal' }); J.emit('catch', { id: 'micha', rarity: 'legendaer' });
  assert.deepEqual(lager(), { kette: 1, rentier: 0, stern: 0 }, 'zwei Fänge reichen nicht');
  J.emit('catch', { id: 'viktor', rarity: 'normal' });
  assert.deepEqual(lager(), { kette: 1, rentier: 1, stern: 0 });
  J.emit('arenaWin', { arena: 'worringen', level: 2 });
  J.emit('arenaWin', { arena: ARENA, level: 1 });
  assert.deepEqual(lager(), { kette: 1, rentier: 1, stern: 3 }, 'ein Sieg im Vorgarten Rubbert bringt zwei Sterne');
  assert.equal(toasts(log, 'Für Hildegards Haus').length, 4);
  // Deko-Kisten aus den Missionen (Inventar „deko“ von Agent A)
  api().inv.add('deko', 2); J.tick();
  assert.deepEqual([lager(), api().inv.get('deko'), toasts(log, 'Deko-Kiste').length], [{ kette: 7, rentier: 3, stern: 5 }, 0, 1]);
  // kein Kauf: Der Monat hat keinen Shop-Artikel und keine Preisregel, und die Sats bleiben bei alledem, wie sie waren
  assert.deepEqual([mine(J.shopItems()), M.b.shop, M.b.price, M.b.items, M.b.stops, save.sats], [[], undefined, undefined, undefined, undefined, 10_000]);
  assert.doesNotMatch(readFileSync(new URL('../../js/jahr/m12-lichterkrieg/b/system.js', import.meta.url), 'utf8').replace(/\/\/[^\n]*/g, ''), /sats\.take\([^)]*\)[^;]*lager/, 'nirgends wird Deko gegen Sats getauscht');
  // nach der letzten Wertung und nach dem Fenster kommt nichts mehr dazu
  for (const tag of ['2027-12-23T18:00', '2028-01-03T12:00', '2028-01-07T12:00']) {
    at(tag); const vor = JSON.stringify(lager());
    api().inv.add('deko', 1); J.tick(); J.emit('stop', { id: 's2' }); for (let i = 0; i < 3; i++) J.emit('catch', { id: 'micha' }); J.emit('arenaWin', { arena: ARENA });
    assert.equal(JSON.stringify(lager()), vor, tag);
  }
  setClock(null);
});

test('Aufhängen ohne Online-Welt: das eigene Lager wandert ans Haus, je Nachricht gedeckelt, ein Doppeltipp hängt nicht zweimal auf', async () => {
  offline();
  const save = fresh(); env(save);
  at('2027-12-05T12:00'); J.tick();
  assert.deepEqual(await haengen(api()), { ok: false, grund: 'Du hast nichts zum Aufhängen. Deko gibt es für Fänge, Stops und Arenasiege.' });
  sys(save).lager = { kette: 5, rentier: 1, stern: 1 };
  const [r1, r2] = await Promise.all([haengen(api(), ['kette']), haengen(api(), ['kette'])]);
  assert.deepEqual([r1.ok, r1.lichter, r2.ok], [true, 50, false], 'der zweite Tipp findet nichts mehr');
  assert.deepEqual([sys(save).lager, sys(save).eigen, sys(save).lokal.sum], [{ kette: 0, rentier: 1, stern: 1 }, { kette: 5, rentier: 0, stern: 0 }, { kette: 5, rentier: 0, stern: 0 }]);
  const r3 = await haengen(api());
  assert.deepEqual([r3.ok, r3.lichter, r3.text], [true, 75, 'Aufgehängt: 1 Rentier, 1 Stern. Das sind 75 Lichter mehr an Hildegards Haus.']);
  const d = D.ltag(cet('2027-12-05T12:00'));
  assert.deepEqual(sys(save).lokal, { sum: { kette: 5, rentier: 1, stern: 1 }, von: { ich: { kette: 5, rentier: 1, stern: 1 } }, tage: { [d]: 125 } });
  assert.deepEqual([sicht(api()).jetzt.h, sicht(api()).ich, sicht(api()).da, sicht(api()).offen], [125, 'ich', true, true]);
  sys(save).lager.kette = 150;
  assert.equal((await haengen(api())).lichter, 990);
  assert.deepEqual([sys(save).lager.kette, sys(save).eigen.kette], [51, 104], 'höchstens 99 Ketten je Nachricht, der Rest bleibt im Lager');
  assert.equal((await haengen(api(), ['gold', 'sats'])).ok, false, 'unbekannte Sorten gibt es nicht');
  // nach der letzten Wertung hängt niemand mehr etwas auf
  at('2027-12-23T18:00');
  assert.deepEqual(await haengen(api()), { ok: false, grund: 'Der Lichterkrieg ist entschieden. Es bleibt hängen, was hängt.' });
  assert.equal(sys(save).lager.kette, 51);
  setClock(null);
});

test('Online-Welt: Beide Spieler schmücken dasselbe Haus, mit signierten Nachrichten durch die echte Zusammenführung', async () => {
  const w = await onlineWelt(cet('2027-12-05T12:00')), a = fresh('Adolf'), b = fresh('BTC');
  at('2027-12-05T12:00');
  env(a, { online: w.fuer(w.sa) }); J.tick();
  assert.equal(sys(a).netz, true);
  sys(a).lager = { kette: 4, rentier: 2, stern: 1 };
  assert.deepEqual((({ ok, lichter }) => [ok, lichter])(await haengen(api())), [true, 140]);
  assert.deepEqual([sys(a).lager, sys(a).eigen, sys(a).lokal], [{ kette: 0, rentier: 0, stern: 0 }, { kette: 4, rentier: 2, stern: 1 }, FACH()], 'online liegt nichts im lokalen Fach');
  env(b, { online: w.fuer(w.sb) }); J.tick();
  sys(b).lager = { kette: 10, rentier: 0, stern: 0 };
  assert.equal((await haengen(api())).ok, true);
  const d = D.ltag(w.jetzt), fach = extSlot(w.state, D.ART);
  assert.deepEqual(fach, { sum: { kette: 14, rentier: 2, stern: 1 }, von: { [w.sa.id]: { kette: 4, rentier: 2, stern: 1 }, [w.sb.id]: { kette: 10 } }, tage: { [d]: 240 } });
  assert.deepEqual(w.gesendet, [[D.ART, { kette: 4, rentier: 2, stern: 1 }], [D.ART, { kette: 10 }]], 'eine Nachricht je Aufhängen, nie im Takt');
  // beide sehen denselben Stand, die Rubberts ergeben sich daraus
  const vb = sicht(api()); env(a, { online: w.fuer(w.sa) }); const va = sicht(api());
  assert.deepEqual([va.jetzt, va.ich, vb.ich], [vb.jetzt, w.sa.id, w.sb.id]);
  assert.deepEqual([va.jetzt.h, va.jetzt.heute, va.jetzt.nach, va.jetzt.stufe], [240, 240, 60 + 144, 3]);
  assert.deepEqual(D.rang(va.F, { [w.sa.id]: 'Adolf', [w.sb.id]: 'BTC' }).map(r => [r.name, r.lichter]), [['Adolf', 140], ['BTC', 100]]);
  // state.json übersteht Speichern und Laden; dieselbe Nachricht noch einmal vom Bus zählt nicht doppelt
  assert.deepEqual(extSlot(loadState(JSON.parse(JSON.stringify(w.state))), D.ART), D.ladeFach(fach));
  const noch = await makeMessage(w.sa, D.ART, { kette: 4, rentier: 2, stern: 1 }, w.jetzt - 1000);
  assert.deepEqual(extSlot(merge(w.state, [{ time: 9, msg: await validate(noch, w.jetzt) }]), D.ART), fach, 'jede Nachricht wirkt genau einmal');
  // Müll und Fremde: unsignierter Unsinn kommt nicht durch, Übertreibung wird gedeckelt, Unbekannte zählen nicht
  assert.equal(await validate(await makeMessage(w.sa, D.ART, { kette: 'viele' }, w.jetzt), w.jetzt), null);
  assert.equal(await validate({ ...(await makeMessage(w.sa, D.ART, { stern: 1 }, w.jetzt)), d: { stern: 20 } }, w.jetzt), null, 'nachträglich geändert: Signatur passt nicht');
  w.jetzt += 1000; assert.deepEqual((await w.bus(w.sa, { stern: 1e9 })).d, { stern: 20 });
  const fremd = await signerFromJwk(await newKeyJwk()); w.jetzt += 1000; await w.bus(fremd, { stern: 20 });
  assert.deepEqual(extSlot(w.state, D.ART).sum, { kette: 14, rentier: 2, stern: 21 });
  // nach der letzten Wertung: weder eine späte noch eine rückdatierte Nachricht ändert das Haus
  const vor = JSON.stringify(extSlot(w.state, D.ART));
  await w.bus(w.sb, { stern: 20 }, D.ENDE + 1000);
  await w.bus(w.sb, { stern: 20 }, D.ENDE - 1000, D.ENDE + D.KARENZ + 1000);
  assert.equal(JSON.stringify(extSlot(w.state, D.ART)), vor);
  // Senden scheitert: Die Deko liegt wieder im eigenen Lager
  env(a, { online: w.fuer(w.sa, false) });
  sys(a).lager = { kette: 2, rentier: 0, stern: 0 };
  assert.deepEqual(await haengen(api()), { ok: false, grund: 'Hildegards Haus ist gerade nicht zu erreichen.' });
  assert.deepEqual([sys(a).lager.kette, sys(a).eigen.kette], [2, 4]);
  // der Stand ist noch nicht geladen: nichts geht raus; und wer das Online-Haus kennt, rechnet ohne Netz nie mit einem leeren eigenen
  w.geladen = false; env(a, { online: w.fuer(w.sa) });
  assert.deepEqual([await haengen(api()), lage(api()).text], [{ ok: false, grund: 'Hildegards Haus lädt noch.' }, 'Hildegards Haus lädt noch.']);
  env(a); offline();
  assert.deepEqual([sicht(api()).da, (await haengen(api())).ok, sys(a).lager.kette], [false, false, 2]);
  setClock(null);
});

test('Lichtwertung jeden Abend um 18 Uhr: vorher nichts, ab 18 Uhr genau eine Meldung; wer erst später öffnet, sieht die letzte', async () => {
  offline();
  const save = fresh(), log = env(save), wert = () => toasts(log, 'Lichtwertung').map(x => x.slice(6));
  at('2027-11-28T12:00'); J.tick();
  sys(save).lager = { kette: 20, rentier: 0, stern: 0 }; await haengen(api());
  at('2027-11-28T17:59'); J.tick();
  assert.deepEqual([wert(), sys(save).gewertet], [[], 0], 'vor 18 Uhr wird nicht gewertet');
  at('2027-11-28T18:00'); J.tick(); J.tick();
  assert.deepEqual(wert(), ['Lichtwertung vom 28.11. Hildegards Haus 200 Lichter, die Rubberts 180. Hildegard führt.']);
  assert.equal(sys(save).gewertet, D.L0);
  at('2027-11-29T10:00'); J.tick(); assert.equal(wert().length, 1, 'am nächsten Vormittag nichts Neues');
  at('2027-11-29T18:00'); J.tick();
  assert.equal(wert()[1], 'Lichtwertung vom 29.11. Hildegards Haus 200 Lichter, die Rubberts 240. Die Rubberts führen.');
  // drei Abende verpasst: beim nächsten Öffnen nur die letzte fällige Wertung
  at('2027-12-02T09:00'); J.tick(); J.tick();
  assert.deepEqual([wert().length, wert()[2]], [3, 'Lichtwertung vom 1.12. Hildegards Haus 200 Lichter, die Rubberts 360. Die Rubberts führen.']);
  assert.equal(sys(save).gewertet, D.L0 + 3);
  // Gleichstand
  const g = fresh(), glog = env(g);
  at('2027-11-28T10:00'); J.tick(); sys(g).lager = { kette: 15, rentier: 0, stern: 0 }; await haengen(api());
  at('2027-11-28T18:00'); J.tick();
  assert.match(toasts(glog, 'Lichtwertung')[0], /Hildegards Haus 150 Lichter, die Rubberts 150\. Gleichstand\.$/);
  // die Wertung ist nur ein Zeitpunkt der Auswertung: Niemand muss um 18 Uhr spielen, sie verlangt nichts und vergibt nichts
  assert.deepEqual([save.sats, g.sats], [10_000, 10_000]);
  setClock(null);
});

test('Feed-Meldung zur Wertung: einmal für die ganze Online-Welt (nur ein Gerät sendet), auch wenn der Stand erst nach 18 Uhr geladen ist', async () => {
  const w = await onlineWelt(cet('2027-12-05T12:00')), a = fresh('Adolf'), b = fresh('BTC');
  const erster = w.sa.id < w.sb.id ? [a, w.sa, 'Adolf'] : [b, w.sb, 'BTC'], zweiter = w.sa.id < w.sb.id ? [b, w.sb] : [a, w.sa];
  at('2027-12-05T12:00'); env(a, { online: w.fuer(w.sa) }); J.tick();
  sys(a).lager = { kette: 30, rentier: 0, stern: 0 }; await haengen(api());
  w.feed.length = 0; // (die Meldung vom Vorabend, die beim ersten Öffnen nachgeholt wurde)
  w.jetzt = cet('2027-12-05T18:00'); at('2027-12-05T18:00');
  // der Stand ist um 18 Uhr noch nicht da: keine Wertung ins Blaue
  w.geladen = false; const l1 = env(erster[0], { online: w.fuer(erster[1]) }); J.tick();
  assert.deepEqual([w.feed, toasts(l1, 'Lichtwertung')], [[], []]);
  w.geladen = true; J.tick(); J.tick();
  const R = 7 * 60 + 60 + 180; // sieben Tage Grundstock (28.11. bis 4.12.), dazu der 5.12. mit 300 Lichtern
  assert.deepEqual(w.feed, [`${erster[2]} meldet die Lichtwertung vom 5.12. Hildegards Haus 300 Lichter, die Rubberts ${R}. Die Rubberts führen.`]);
  assert.equal(toasts(l1, 'Lichtwertung vom 5.12.').length, 1);
  // das andere Gerät zeigt die Wertung, meldet sie aber nicht noch einmal
  const l2 = env(zweiter[0], { online: w.fuer(zweiter[1]) }); J.tick(); J.tick();
  assert.deepEqual([w.feed.length, toasts(l2, 'Lichtwertung vom 5.12.').length], [1, 1]);
  // am nächsten Abend die nächste Meldung
  w.jetzt = cet('2027-12-06T18:30'); at('2027-12-06T18:30'); env(erster[0], { online: w.fuer(erster[1]) }); J.tick();
  assert.deepEqual([w.feed.length, w.feed[1].includes('Lichtwertung vom 6.12.')], [2, true]);
  offline(); setClock(null);
});

test('23.12., 18 Uhr: Wer vorne liegt, behält die Deko. Hildegards Haus leuchtet danach das ganze Jahr auf der Karte', async () => {
  offline();
  const sieg = fresh(), log = env(sieg, { pos: () => POS });
  at('2027-12-01T12:00'); J.tick(); await still();
  sys(sieg).lokal.tage = Object.fromEntries(Array.from({ length: 26 }, (_, i) => [D.L0 + i, 160]));
  at('2027-12-23T17:59'); J.tick();
  assert.deepEqual([sys(sieg).ende, lage(api()).done, mine(J.sections())[0].done], [null, false, false]);
  assert.match(lage(api()).text, /^Hildegards Haus liegt \d+ Lichter vorn\.$/);
  at('2027-12-23T18:00'); J.tick(); await still(); J.tick();
  assert.deepEqual(sys(sieg).ende, { h: 4160, r: 4056, sieger: 'h' });
  assert.deepEqual([szenen(log), log.filter(x => x.startsWith('feuerwerk')).length, toasts(log, 'Lichtwertung vom 23.12.').length], [['popup:Die Rubberts sind da', 'popup:Lichterkrieg gewonnen'], 1, 1]);
  assert.deepEqual([lage(api()), mine(J.sections())[0].done], [{ text: 'Gewonnen. Hildegards Haus leuchtet das ganze Jahr.', face: 'hildegard', done: true }, true]);
  assert.match(endeHtml(sys(sieg).ende), /Hildegards Haus 4\.160 Lichter, die Rubberts 4\.056\. Das Haus leuchtet ab jetzt das ganze Jahr auf der Karte\./);
  // bis zum 6.1. stehen beide Häuser mit dem Endstand da, danach nur noch Hildegards
  at('2028-01-06T12:00');
  const beide = mine(J.deco(POS)).filter(d => d.id.startsWith('haus'));
  assert.deepEqual(beide.map(d => [d.id, d.lat, d.lon, d.html]), [['haus-h', ORT.h.lat, ORT.h.lon, `<img class="m12b-haus an" src="${P}haus-h-5.png" alt="">`], ['haus-r', ORT.r.lat, ORT.r.lon, `<img class="m12b-haus an" src="${P}haus-r-5.png" alt="">`]]);
  for (const tag of ['2028-01-07T00:00', '2028-07-15T12:00', '2029-11-30T12:00']) {
    at(tag);
    assert.deepEqual(mine(J.deco(POS)).map(d => [d.id, d.lat, d.lon, d.tap, d.html]), [['haus-h', ORT.h.lat, ORT.h.lon, undefined, `<img class="m12b-haus an" src="${P}haus-h-5.png" alt="">`]], `${tag}: das Haus leuchtet`);
  }
  assert.ok(J.meter(ORT.h, ARENA_BY_ID.huettenberg) < 130 && J.meter(ORT.r, ORT.arena) < 130, 'Hildegards Haus steht an der Hüttenbergstraße, die Arena im Vorgarten der Rubberts');
  // bei Zoom 16 (1 px ≈ 1,49 m in Hagen) deckt sich nichts: Häuser 64 px, Schilder 48 px, Stefan 44 px
  const px = (a, b) => [Math.abs(a.lon - b.lon) * 69_540 / 1.492, Math.abs(a.lat - b.lat) * 111_320 / 1.492], frei = (a, b, w) => { const [x, y] = px(a, b); return x >= w || y >= w; }, hb = ARENA_BY_ID.huettenberg;
  assert.ok(frei(ORT.h, ORT.r, 64) && frei(ORT.h, hb, 56) && frei(ORT.r, hb, 56) && frei(ORT.arena, hb, 48) && frei(ORT.arena, ORT.r, 56) && frei(ORT.stefan, hb, 46) && frei(ORT.stefan, ORT.h, 54), 'Marker liegen nebeneinander, nicht übereinander');
  // verloren: keine bleibende Deko, kein Feuerwerk
  const pech = fresh('BTC'), plog = env(pech, { pos: () => POS });
  at('2027-12-10T12:00'); J.tick(); await still();
  sys(pech).lager = { kette: 50, rentier: 0, stern: 0 }; await haengen(api());
  at('2027-12-23T18:00'); J.tick(); await still();
  assert.deepEqual([sys(pech).ende, szenen(plog).at(-1), plog.filter(x => x.startsWith('feuerwerk'))], [{ h: 500, r: 26 * 60 + 300, sieger: 'r' }, 'popup:Die Rubberts sind heller', []]);
  assert.equal(lage(api()).text, 'Verloren. Die Rubberts waren heller.');
  at('2028-01-07T00:00'); assert.deepEqual(mine(J.deco(POS)), []);
  // im Dezember dabei, aber erst im Februar wieder geöffnet: Das Ergebnis kommt dann
  const spaet = fresh('Spät'), slog = env(spaet, { pos: () => POS });
  at('2027-12-02T12:00'); J.tick(); await still();
  sys(spaet).lokal.tage = { [D.L0]: 9000 };
  at('2028-02-10T12:00'); assert.deepEqual(mine(J.deco(POS)), []);
  J.tick(); await still();
  assert.deepEqual([sys(spaet).ende.sieger, szenen(slog).includes('popup:Lichterkrieg gewonnen'), mine(J.deco(POS)).map(d => d.id)], ['h', true, ['haus-h']]);
  setClock(null);
});

test('Ergebnis online: erst nach der Karenz für den Bus, damit die letzte Lichterkette von 17:59 mitzählt', async () => {
  const w = await onlineWelt(cet('2027-12-23T17:58')), a = fresh('Adolf');
  at('2027-12-23T17:58'); const log = env(a, { online: w.fuer(w.sa) }); J.tick(); await still();
  for (let d = D.L0; d < D.L1; d++) await w.bus(w.sb, { stern: 3 }, cet('2027-11-28T12:00') + (d - D.L0) * 86_400_000); // 150 Lichter an jedem Tag: Gleichstand
  w.jetzt = D.ENDE; at('2027-12-23T18:00'); J.tick(); await still();
  assert.deepEqual([sys(a).ende, sicht(api()).offen], [null, false], 'um 18:00 wird noch gezählt');
  assert.equal(lage(api()).text, 'Die Lichter werden gezählt.');
  await w.bus(w.sa, { stern: 4 }, D.ENDE - 20_000, D.ENDE + 30_000); // um 17:59:40 gesendet, um 18:00:30 am Bus
  w.jetzt = D.ENDE + D.KARENZ; J.tick(); await still();
  assert.deepEqual(sys(a).ende, { h: 25 * 150 + 200, r: 25 * 150 + 180, sieger: 'h' });
  assert.ok(log.includes('popup:Lichterkrieg gewonnen'));
  offline(); setClock(null);
});

test('Stromrechnung am 2.1.: 1 Sat je selbst aufgehängtem Licht, Stefans Steuerbescheide sind absetzbar, höchstens, was auf dem Konto ist; genau einmal', async () => {
  offline();
  assert.deepEqual(D.rechnung({ kette: 100, rentier: 10, stern: 5 }, 3), { lichter: 1500, brutto: 1500, absetzbar: 150, sats: 1350 });
  assert.deepEqual([D.rechnung({ kette: 1 }, 9).sats, D.rechnung({}, 9).sats, D.rechnung({ kette: 200 }, 0).sats, D.rechnung({ kette: 400 }, 0).sats], [0, 0, 2000, 4000], 'je mehr Lichter, desto teurer; nie unter null');
  const mit = (eigen, bescheide = 0, sats = 10_000) => { const s = fresh(); s.sats = sats; const log = env(s); at('2027-12-20T12:00'); J.tick(); Object.assign(sys(s), { eigen: { kette: 0, rentier: 0, stern: 0, ...eigen }, bescheide }); return [s, log]; };
  const [save, log] = mit({ kette: 100, rentier: 10, stern: 5 }, 3);
  at('2028-01-01T23:59'); J.tick(); await still();
  assert.deepEqual([sys(save).rechnung, save.sats, log.includes('popup:Stromrechnung')], [null, 10_000, false], 'vor dem 2.1. weiß niemand davon');
  assert.doesNotMatch(html(api()) + lage(api()).text + JSON.stringify(mine(J.sections())), /Stromrechnung|2\.1\./);
  at('2028-01-02T00:00'); J.tick(); await still(); J.tick(); await still();
  assert.deepEqual([sys(save).rechnung, save.sats, log.filter(x => x === 'popup:Stromrechnung').length], [{ lichter: 1500, sats: 1350, bezahlt: 1350 }, 8650, 1]);
  at('2028-01-03T12:00'); J.tick(); assert.equal(save.sats, 8650, 'genau einmal');
  assert.match(html(api()), /Stromrechnung vom 2\.1\.: 1\.500 Lichter, bezahlt 1\.350 Sats\./);
  const beleg = rechnungHtml({ ...D.rechnung(sys(save).eigen, 3), bezahlt: 1350 }, 3);
  for (const s of ['1.500 Lichter, je 1 Sat', '<b>1.500 Sats</b>', '3 Steuerbescheide von Stefan, abgesetzt', '−150 Sats', '<b>1.350 Sats</b>', 'Lichter sind Klassenkampf.']) assert.ok(beleg.includes(s), s);
  // zu wenig auf dem Konto: Es geht nur weg, was da ist
  const [arm, alog] = mit({ stern: 20 }, 0, 300);
  at('2028-01-02T09:00'); J.tick(); await still();
  assert.deepEqual([sys(arm).rechnung, arm.sats, alog.includes('popup:Stromrechnung')], [{ lichter: 1000, sats: 1000, bezahlt: 300 }, 0, true]);
  // nichts aufgehängt: keine Rechnung, keine Meldung
  const [faul, flog] = mit({});
  at('2028-01-02T09:00'); J.tick(); await still();
  assert.deepEqual([sys(faul).rechnung, faul.sats, flog.includes('popup:Stromrechnung')], [{ lichter: 0, sats: 0, bezahlt: 0 }, 10_000, false]);
  // erst im März wieder geöffnet: Die Rechnung kommt trotzdem, einmal
  const [spaet, slog] = mit({ kette: 30 });
  at('2028-03-15T12:00'); J.tick(); await still(); J.tick();
  assert.deepEqual([spaet.sats, slog.filter(x => x === 'popup:Stromrechnung').length], [9700, 1]);
  // im Dezember nie da gewesen: nichts
  const fremd = fresh('Neu'), nlog = env(fremd);
  at('2028-01-07T12:00'); J.tick(); await still();
  assert.deepEqual([fremd.jahr?.[ID], fremd.sats, szenen(nlog), toasts(nlog, 'Licht')], [undefined, 10_000, [], []]);
  setClock(null);
});

test('Stefan steht mit dem Schild „Lichter sind Klassenkampf“ in der Welt und verteilt Steuerbescheide statt Geschenke; über Viktors Geruch sagt er nichts', () => {
  offline();
  const save = fresh(), log = env(save, { pos: () => POS });
  at('2027-12-05T12:00'); J.tick();
  const stefans = mine(J.deco(POS)).filter(d => d.id.startsWith('stefan'));
  assert.deepEqual(stefans.map(d => [d.tap, d.html]), [[true, `<img class="m12b-stefan" src="${P}deko-stefan.png" alt="">`], [true, `<img class="m12b-stefan" src="${P}deko-stefan.png" alt="">`]]);
  assert.deepEqual([stefans[0].lat, stefans[0].lon], [ORT.stefan.lat, ORT.stefan.lon], 'einer steht zwischen den beiden Häusern');
  // der andere steht in der Nähe des Spielers, an einem festen Platz (er springt nicht mit jedem Schritt mit)
  const s = stefanBei(POS), nah = stefanBei({ lat: POS.lat + 0.0003, lon: POS.lon - 0.0004 });
  assert.deepEqual([s, stefanBei(null), stefanBei({ lat: 'x' })], [nah, null, null]);
  assert.ok(J.meter(POS, s) < 260, `${Math.round(J.meter(POS, s))} m`);
  for (const p of [{ lat: 48.137, lon: 11.575 }, { lat: 50.9413, lon: 6.9583 }, { lat: 51.3440710, lon: 7.4877959 }, { lat: 54.4372, lon: 12.6836 }]) assert.ok(J.meter(p, stefanBei(p)) < 260, 'München, Köln, Hagen, Zingst');
  // Tipp auf Stefan: einmal am Tag ein Steuerbescheid (24 Sats), danach nur Protest
  J.decoTap({ id: s.id, jahr: ID });
  assert.deepEqual([sys(save).bescheide, save.sats], [1, 10_000 - 24]);
  assert.match(toasts(log, 'Steuerbescheid')[0], /^toast:Stefan gibt dir statt eines Geschenks einen Steuerbescheid: Festsetzung der Lichtersteuer\. Rechtsbehelf: keiner\. −24 Sats\.$/);
  J.decoTap({ id: 'stefan-haus', jahr: ID }); J.decoTap({ id: s.id, jahr: ID });
  assert.deepEqual([sys(save).bescheide, save.sats, toasts(log, 'Stefan: „').length], [1, 10_000 - 24, 2]);
  assert.equal(toasts(log, 'Stefan: „')[0], 'toast:Stefan: „Lichter sind Klassenkampf.“');
  at('2027-12-06T12:00'); save.sats = 10; J.decoTap({ id: 'stefan-haus', jahr: ID });
  assert.deepEqual([sys(save).bescheide, save.sats], [2, 0], 'am nächsten Tag der nächste; mehr als da ist, nimmt er nicht');
  assert.match(html(api()), /Steuerbescheide von Stefan: 2\. Statt Geschenken\./);
  // nach der Stromrechnung gibt es nichts mehr abzusetzen: kein Bescheid mehr, nur Protest
  save.sats = 500; at('2028-01-02T12:00'); J.tick(); const nachRechnung = save.sats;
  at('2028-01-03T12:00'); J.decoTap({ id: 'stefan-haus', jahr: ID });
  assert.deepEqual([sys(save).bescheide, save.sats, !!sys(save).rechnung], [2, nachRechnung, true]);
  at('2027-12-06T12:00');
  // Tipp auf die Häuser: Hildegards öffnet das Lichterduell, bei den Rubberts ruft Mutter Rubbert
  J.decoTap({ id: 'haus-h', jahr: ID }); J.decoTap({ id: 'haus-r', jahr: ID });
  assert.deepEqual([log.filter(x => x.startsWith('open')).at(-1), toasts(log, 'Mutter Rubbert: „').length], [`open:${ID}`, 1]);
  // Stefans Texte: das Schild steht drin, Viktors Geruch nirgends (auch nicht in den Sprüchen des Monats)
  const stefan = [...PROTEST, ...BESCHEIDE, ...M.b.mix().stefan.fight, auftaktHtml(), rechnungHtml({ lichter: 1, brutto: 1, absetzbar: 0, sats: 1, bezahlt: 1 }, 0)].join(' ');
  assert.ok(PROTEST[0] === 'Lichter sind Klassenkampf.' && M.b.mix().stefan.fight.includes('Lichter sind Klassenkampf.'));
  assert.doesNotMatch(stefan, /geruch|riech|stink|müffel|duft|dusch|deo|wasch|viktor/i);
  assert.ok(datei(`${P}deko-stefan.png`) && datei(`${P}icon-bescheid.png`));
  setClock(null);
});

test('Varianten: Lichterketten-Rüther mit 25 % der Spawns ab dem 1. Advent als blinkendes Overlay über dem echten Gesicht; „Rüther des Jahres“ nur als Belohnung', () => {
  const save = fresh(); env(save);
  at('2027-11-27T12:00'); assert.deepEqual(J.spawnRules().skins.filter(k => k.id === 'lichterkette'), []);
  at('2027-11-28T12:00'); assert.deepEqual(J.spawnRules().skins, [{ id: 'lichterkette', share: 0.25 }]);
  at('2027-12-24T12:00'); assert.deepEqual(J.spawnRules().skins, [{ id: 'lichterkette', share: 0.25 }], 'der Rüther des Jahres taucht nie wild auf');
  at('2028-01-07T12:00'); assert.deepEqual(J.spawnRules().skins.filter(k => k.id === 'lichterkette'), []);
  // gemessen mit der echten Spawn-Logik
  at('2027-12-05T12:00');
  let seed = 11, n = 0, k = 0; const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 400; i++) for (const s of updateSpawns({ spawns: [], player: { lat: 51, lon: 7 }, arenas: [], ruethers: RUETHERS, now: 1000 + i, rng, skins: J.spawnRules().skins })) { n++; if (s.skin === 'lichterkette') k++; }
  assert.ok(n > 800 && k / n > 0.21 && k / n < 0.29, `Anteil ${(k / n).toFixed(3)} von ${n}`);
  // gefangen trägt das Exemplar die Kette für immer; am Rahmen hängt nur ein Overlay, das Gesicht bleibt das echte
  const r = catchReward(save, 'hildegard', 'selten', 5, 'lichterkette'), inst = save.box.find(i => i.uid === r.uid);
  assert.deepEqual([inst.skin, skinCls(inst)], ['lichterkette', ' x-skin x-lichterkette x-lichterkette-hildegard']);
  at('2029-05-01T12:00'); assert.deepEqual(EXT.dexRows(save).filter(x => x.id === 'lichterkette').map(x => [x.name, x.has]), [['Lichterkette', ['hildegard']]], 'die Dex-Zeile bleibt, sobald eine gefangen ist');
  const css = readFileSync(new URL('../../css/jahr/m12-lichterkrieg-b.css', import.meta.url), 'utf8');
  assert.match(css, /\.x-lichterkette::before \{ background-image: url\(\.\.\/\.\.\/art\/jahr\/m12-lichterkrieg\/b\/skin-lichterkette-a\.png\); animation: m12b-blinken/);
  assert.match(css, /@keyframes m12b-blinken \{ 50% \{ background-image: url\(\.\.\/\.\.\/art\/jahr\/m12-lichterkrieg\/b\/skin-lichterkette-b\.png\); \} \}/, 'zwei Bilder im Wechsel = Blinken');
  assert.match(css, /\.x-jahr2027::before \{ background-image: url\(\.\.\/\.\.\/art\/jahr\/m12-lichterkrieg\/b\/skin-jahr2027\.png\); \}/);
  assert.match(css, /prefers-reduced-motion: reduce[^}]*\{\s*\.x-lichterkette::before/, 'wer keine Bewegung will, bekommt kein Blinken');
  // nur eigene Klassen, die beiden Varianten und die eigene Arena: Die Datei färbt nichts um, was dem Gerüst von 2026 gehört
  for (const l of css.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('@') && !x.startsWith('}'))) for (const sel of l.split('{')[0].split(',')) assert.match(sel.trim(), /^(\.m12b-|\.x-lichterkette|\.x-jahr2027|#screen-battle\[data-arena="m12-vorgarten"\])/, l);
  for (const f of ['skin-lichterkette-a', 'skin-lichterkette-b', 'skin-jahr2027']) assert.ok(datei(`${P}${f}.png`), f);
  // Belohnung des Adventskalenders (Agent A): legendärer „Rüther des Jahres“
  const vor = save.box.length;
  J.applyReward(save, M, { ruether: { rarity: 'legendaer', skin: 'jahr2027', id: 'micha' } }, 'Adventskalender');
  assert.deepEqual([save.box.length, save.box.at(-1).skin, save.box.at(-1).rarity, skinCls(save.box.at(-1))], [vor + 1, 'jahr2027', 'legendaer', ' x-skin x-jahr2027 x-jahr2027-micha']);
  setClock(null);
});

test('Screen „Lichterduell“: beide Häuser mit Stand, was die Rubberts heute nachlegen, eigene Deko mit „Aufhängen“, Beitrag, Wertungen; nichts aus der Zukunft', async () => {
  offline();
  const save = fresh('Ad<b>olf'), log = env(save);
  at('2027-12-05T12:00'); J.tick();
  let h = html(api());
  assert.ok(h.includes(`${P}haus-h-0.png`) && h.includes(`${P}haus-r-1.png`), 'Hildegards Haus ist noch dunkel, bei den Rubberts hängt schon etwas');
  assert.match(h, /<b>Die Rubberts liegen 480 Lichter vorn\.<\/b>/);
  assert.match(h, /Heute aufgehängt: 0 Lichter\. Die Rubberts legen heute 60 nach \(Stufe 1: Eine Kette im Fenster\)\./);
  assert.match(h, /Gezählt wird jeden Abend um 18 Uhr\. Wer am 23\.12\. vorne liegt, gewinnt den Lichterkrieg\./);
  assert.equal((h.match(/data-haengen="[a-z]+" disabled/g) || []).length, 4, 'ohne Deko sind alle vier Knöpfe aus');
  assert.match(h, /Noch hängt nichts an Hildegards Haus\./);
  assert.doesNotMatch(h, /Stromrechnung|Endstand|das ganze Jahr|Steuerbescheid/, 'nichts aus der Zukunft');
  sys(save).lager = { kette: 60, rentier: 1, stern: 0 };
  h = html(api());
  assert.match(h, /<b>60 Lichterketten<\/b>/); assert.match(h, /<b>1 Rentier<\/b>/); assert.match(h, /<b>0 Sterne<\/b>/);
  assert.deepEqual((h.match(/data-haengen="([a-z]+)" disabled/g) || []), ['data-haengen="stern" disabled']);
  await haengen(api());
  h = html(api());
  assert.ok(h.includes(`<div class="m12b-seite"><img class="m12b-haus an" src="${P}haus-h-2.png"`) && h.includes(`<div class="m12b-seite vorn"><img class="m12b-haus an" src="${P}haus-r-2.png"`), 'Hildegards Haus leuchtet, vorn liegen noch die Rubberts');
  assert.match(h, /<b>Die Rubberts liegen 230 Lichter vorn\.<\/b>/);
  assert.match(h, /Heute aufgehängt: 625 Lichter\. Die Rubberts legen heute 435 nach \(Stufe 5: Sichtbar aus dem All\)\./);
  assert.match(h, /<b>Ad&lt;b&gt;olf<\/b><span>625 Lichter<\/span>/, 'Namen werden nie als Markup eingesetzt');
  assert.match(h, /<b>4\.12\.<\/b><span>Hildegard 0 · Rubberts 420<\/span>/);
  // der Rahmen bietet den Einstieg an und öffnet den Screen
  assert.deepEqual(mine(J.sections()).map(s => [s.id, s.title, s.go, s.face]), [['duell', 'Lichterduell', 'Zum Haus', 'hildegard']]);
  J.onSection(ID, 'duell'); assert.equal(log.at(-1), `open:${ID}`);
  assert.deepEqual([M.b.system.screen.title, typeof M.b.system.screen.mount, typeof M.b.system.screen.show], ['Lichterduell', 'function', 'function']);
  assert.deepEqual(M.b.banner(J.zeit(M), api()), { title: 'Lichterkrieg mit den Rubberts', line: 'Die Rubberts liegen 230 Lichter vorn.', face: 'hildegard' });
  // nach dem 23.12.: Endstand, nichts mehr aufzuhängen
  at('2027-12-23T18:00'); J.tick(); await still();
  h = html(api());
  assert.match(h, /Endstand vom 23\.12\.: 625 zu 1\.935\./);
  assert.doesNotMatch(h, /data-haengen|Heute aufgehängt/);
  for (const f of [...D.IDS.map(k => `deko-${k}`), ...[0, 1, 2, 3, 4, 5].flatMap(i => [`haus-h-${i}`, `haus-r-${i}`])]) assert.ok(datei(`${P}${f}.png`), f);
  setClock(null);
});

test('Ein ganzer Dezember zu zweit: Wer jeden Tag spielt und aufhängt, gewinnt knapp; wer nur zuschaut, verliert', async () => {
  offline();
  const lauf = async jeTag => {
    const save = fresh(); env(save);
    at('2027-11-28T09:00'); J.tick();
    for (let i = 0; i < 26; i++) {
      const tag = new Date(2027, 10, 28 + i, 12);
      setClock(tag);
      for (let n = 0; n < jeTag.stops; n++) J.emit('stop', { id: `s${n}` });
      for (let n = 0; n < jeTag.faenge; n++) J.emit('catch', { id: 'micha', rarity: 'normal' });
      for (let n = 0; n < jeTag.siege; n++) J.emit('arenaWin', { arena: 'worringen' });
      J.tick(); await haengen(api());
    }
    at('2027-12-23T18:00'); J.tick();
    return sys(save).ende;
  };
  // zwei Spieler zusammen: 8 Stops, 6 Fänge, 1 Arenasieg am Tag = 80 + 50 + 50 = 180 Lichter
  assert.deepEqual(await lauf({ stops: 8, faenge: 6, siege: 1 }), { h: 26 * 180, r: 26 * (60 + 108), sieger: 'h' });
  assert.deepEqual(await lauf({ stops: 3, faenge: 3, siege: 0 }), { h: 26 * 55, r: 26 * (60 + 33), sieger: 'r' });
  assert.equal((await lauf({ stops: 0, faenge: 0, siege: 0 })).sieger, 'r');
  setClock(null);
});
