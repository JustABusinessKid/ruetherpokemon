// Blackout, Agent B: System „Netz zurück“ mit dunkler Karte, Lichtquellen, Batterien, gemeinsamem Fortschritt über die Online-Welt,
// „Licht an“, Geburtstag am 3.11., Deko, Erfolgen. Geprüft gegen den echten Rahmen (Spielstand, Zeit, Online-Zusammenführung).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS, pickLine } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward } from '../../js/progress.js';
import { updateSpawns } from '../../js/spawn.js';
import { skinCls } from '../../js/xmas.js';
import { emptyState, loadState, merge, clean as cleanMsg, validate, newKeyJwk, signerFromJwk, makeMessage, extSlot } from '../../js/online-merge.js';
import welt, { kursgeschenk, WUERFEL } from '../../js/jahr/m11-blackout/welt.js';
import { clean, LICHT, WERKE, NETZ, stufe, radius, lichtTick, waehle, beiSieg, dekoUm, sichtbar } from '../../js/jahr/m11-blackout/b/system.js';
import { html, quellen, auftaktHtml, rechnungHtml } from '../../js/jahr/m11-blackout/b/ansicht.js';
import { readFileSync } from 'node:fs';
import { datei } from './hilfe.mjs';

const ID = 'm11-blackout', M = J.monat(ID), Q = LICHT.quellen, MIN = 60_000;
const at = s => setClock(new Date(s));
const mine = list => list.filter(x => (x.monat || x.jahr) === ID);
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
    open: id => log.push(`open:${id}`), back: () => {}, busy: () => false, online: null, pos: () => null, kurs: () => null, ...extra });
  return log;
}
const api = () => J.apiFor(M);
const tasche = (o = {}) => ({ o, get: k => o[k] || 0, add(k, n = 1) { o[k] = (o[k] || 0) + n; return o[k]; }, take(k, n = 1) { if ((o[k] || 0) < n) return false; o[k] -= n; return true; } });
const still = () => new Promise(r => setTimeout(r, 250)); // die Attrappe der Online-Welt signiert und mergt asynchron (Zusammenführung: 30 ms reichten im vollen Testlauf unter Last nicht immer)
const SYNC = { avatar: 'micha', sats: 5, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 9, leader: null };
// Online-Welt als Attrappe mit der echten Zusammenführung: sendExt prüft, signiert und mergt wie Bus und GitHub Action
async function onlineWelt() {
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk()), t0 = Date.now() - 60_000, w = { sa, sb, gesendet: [] };
  w.state = merge(emptyState(), [{ time: 1, msg: await makeMessage(sa, 'sync', cleanMsg('sync', { ...SYNC, nickname: 'Adolf' }), t0) }, { time: 2, msg: await makeMessage(sb, 'sync', cleanMsg('sync', { ...SYNC, nickname: 'BTC' }), t0) }]);
  w.fuer = (me, ok = true) => ({ live: true, postEvent: () => {}, players: () => Object.entries(w.state.players).map(([id, p]) => ({ id, nickname: p.nickname, avatar: p.avatar, me: id === me.id, t: p.t })),
    ext: k => structuredClone(extSlot(w.state, k) ?? {}),
    async sendExt(k, d) { w.gesendet.push([k, d]); const c = cleanMsg(k, d); if (!ok || !c) return null; const msg = await makeMessage(me, k, c, Date.now()); if (!await validate(msg)) return null; w.state = merge(w.state, [{ time: 9, msg }]); return {}; } });
  return w;
}

test('Spielstand: system.clean hält kaputte und bearbeitete Stände aus, begrenzt jeden Wert, ein alter Stand läuft weiter', () => {
  const frisch = clean(null);
  assert.deepEqual(frisch, { t: 0, auftakt: false, quelle: 'handy', akku: 20 * MIN, lampe: 0, grube: 0, kerzen: [], netz: {}, gesendet: {}, an: false, anTag: '', gefeiert: false, ruether: false, ohne: false, gerochen: false,
    verbraucht: 0, stops: 0, faenge: 0, siege: 0, kerzenN: 0 });
  for (const x of [undefined, 'x', 42, [], [1, 2], { a: NaN }, () => 1, { kerzen: 'x', netz: [], gesendet: 5 }, { kerzen: [null, 5, {}, { lat: 'x' }] }]) assert.deepEqual(clean(x), frisch);
  const wild = clean({ t: -5, auftakt: 'ja', quelle: 'sonne', akku: 9e12, lampe: -3, grube: 'voll', an: 1, anTag: '<script>', ruether: 'true', verbraucht: -2, stops: 3.9, faenge: Infinity, siege: null, kerzenN: '7',
    kerzen: [{ lat: 51, lon: 7, bis: 99.7 }, { lat: 91, lon: 7, bis: 5 }, { lat: 51, lon: 181, bis: 5 }, { lat: 51, lon: 7, bis: -1 }, { lat: NaN, lon: 7, bis: 5 }, { lat: 51, lon: 7, bis: 5, boese: '<script>' }],
    netz: { mitte: true, haspe: 'ja', mars: true, licht: true, __proto__: { boele: true } }, gesendet: { mitte: 5, mars: 9, haspe: -1, licht: 7.5 }, fremd: { a: 1 } });
  assert.deepEqual(wild, { ...frisch, akku: 20 * MIN, stops: 3, kerzen: [{ lat: 51, lon: 7, bis: 99 }, { lat: 51, lon: 7, bis: 5 }], netz: { mitte: true }, gesendet: { mitte: 5, licht: 7 } });
  assert.equal(clean({ kerzen: Array.from({ length: 200 }, (_, i) => ({ lat: 51, lon: 7 + i / 1000, bis: 10 })) }).kerzen.length, LICHT.kerze.max, 'die Kerzenliste ist gedeckelt');
  assert.deepEqual(clean(JSON.parse(JSON.stringify(wild))), wild, 'stabil');
  // durch den echten Lader: Müll im Monatsteil legt nichts lahm, der Rest des Spielstands bleibt
  const save = fresh(); env(save); at('2027-11-05T12:00');
  J.tick();
  const raw = JSON.parse(JSON.stringify(save));
  raw.jahr[ID].sys = { quelle: { toString: 5 }, akku: 'voll', kerzen: { length: 3 }, netz: 'alle', an: 'true' }; raw.jahr[ID].inv = { batterie: 2.9, grubenlampe: -4, '<x>': 9 };
  const back = migrate(raw);
  assert.deepEqual(back.jahr[ID].sys, frisch);
  assert.deepEqual(back.jahr[ID].inv, { batterie: 2, grubenlampe: 0 });
  for (const bad of ['x', 5, [], null, { [ID]: 'x' }, { [ID]: { sys: [] } }, { [ID]: { sys: { kerzen: [[]] } } }]) assert.doesNotThrow(() => migrate({ ...raw, jahr: bad }));
  assert.equal('jahr' in migrate(JSON.parse(JSON.stringify(fresh()))), false, 'ein Stand von vor dem Blackout bleibt, wie er ist');
  setClock(null);
});

test('Zeitfenster: vor dem 1.11. ist nichts da, um 0:00 wird es dunkel, nach dem 27.11. ist die Karte hell und nur Bleibendes bleibt', () => {
  const save = fresh(), log = env(save, { pos: () => ({ lat: 51.36, lon: 7.47, real: true }) }), pos = { lat: 51.36, lon: 7.47 };
  const sicht = () => ({ dunkel: J.dunkel()?.monat === ID, stop: EXT.stop()?.name === 'Kerzenstand', shop: EXT.shop(save).some(i => i.id === 'm11-powerbank'), erfolge: EXT.achievements().filter(a => a.id.startsWith('m11-')).length,
    einstieg: mine(J.sections()).length, deko: mine(J.deco(pos)).length > 0, stirnlampe: J.spawnRules().skins.some(k => k.id === 'stirnlampe'), dex: EXT.dexRows(save).filter(r => ['stirnlampe', 'grubenlampe'].includes(r.id)).map(r => r.id),
    look: J.look().ids.includes(ID), ticker: J.look().news.some(n => n.includes('Hashrate')) });
  at('2027-10-31T23:59');
  J.tick(); J.emit('stop', { id: 's', lat: 51, lon: 7 }); J.emit('catch', { id: 'viktor' }); J.emit('arenaWin', { arena: 'worringen' });
  assert.deepEqual(sicht(), { dunkel: false, stop: false, shop: false, erfolge: 0, einstieg: 0, deko: false, stirnlampe: false, dex: [], look: false, ticker: false });
  assert.equal(save.jahr?.[ID], undefined, 'der Spielstand bleibt unberührt');
  assert.deepEqual(J.checkAchievements(Object.assign(fresh(), { jahr: { [ID]: { sys: { auftakt: true, an: true, gerochen: true, ohne: true } } } })).filter(a => a.id.startsWith('m11-')), [], 'Erfolge gibt es erst ab dem Start');
  at('2027-11-01T00:00');
  assert.deepEqual(sicht(), { dunkel: true, stop: true, shop: true, erfolge: 5, einstieg: 1, deko: true, stirnlampe: true, dex: ['stirnlampe'], look: true, ticker: true });
  J.tick();
  assert.deepEqual([log.filter(x => x.startsWith('popup')), api().state.auftakt], [['popup:Blackout'], true], 'Auftakt-Szene beim ersten Öffnen');
  J.tick(); assert.equal(log.filter(x => x.startsWith('popup')).length, 1, 'nur einmal');
  at('2027-11-21T00:00'); assert.deepEqual(sicht().dex, ['stirnlampe', 'grubenlampe'], 'die Dex-Zeile der Grubenlampe erst, wenn das siebte Werk offen ist');
  at('2027-11-27T23:59'); assert.equal(sicht().dunkel, true, 'ohne „Licht an“ bleibt es bis zum letzten Tag dunkel');
  at('2027-11-28T00:00');
  const vorher = JSON.stringify(api().state);
  J.tick(); J.emit('stop', { id: 's', lat: 51, lon: 7 }); J.emit('catch', { id: 'viktor' }); J.emit('arenaWin', { arena: 'worringen' });
  assert.deepEqual(sicht(), { dunkel: false, stop: false, shop: false, erfolge: 5, einstieg: 0, deko: false, stirnlampe: false, dex: [], look: false, ticker: false }, 'Erfolge bleiben sichtbar, alles andere ist weg');
  assert.equal(JSON.stringify(api().state), vorher, 'nach dem Fenster ändert sich der Stand nicht mehr');
  setClock(null);
});

test('Lichtquellen (Logik): Handy-Licht leert den Akku in 20 Minuten und lädt nur, wenn es aus ist; Taschenlampe braucht Batterien; leer heißt fast blind', () => {
  const s = clean(null), inv = tasche();
  let t = 1_000_000;
  const lauf = (ms, schritt = 1000) => { const leer = []; for (let i = 0; i < ms / schritt; i++) { t += schritt; const r = lichtTick(s, t, inv); if (r) leer.push(r); } return leer; };
  lichtTick(s, t, inv);
  assert.deepEqual([s.akku, radius(s)], [Q.handy.voll, 38], 'der erste Takt setzt nur die Uhr');
  assert.deepEqual(lauf(10 * MIN), []);
  assert.equal(s.akku, 10 * MIN);
  assert.deepEqual(lauf(10 * MIN), ['leer'], 'genau eine Meldung, wenn der Akku leer wird');
  assert.deepEqual([s.akku, radius(s), lauf(5 * MIN)], [0, LICHT.blind, []], 'leer: fast blind, und am Licht lädt das Handy nicht');
  assert.deepEqual(waehle(s, 'aus', inv), { ok: true, text: 'Licht aus. Das Handy lädt.' });
  lauf(30 * MIN); assert.ok(Math.abs(s.akku - 10 * MIN) < 2000, `halb voll nach 30 Minuten: ${s.akku}`);
  lauf(40 * MIN); assert.equal(s.akku, Q.handy.voll, 'voll nach 60 Minuten, nicht mehr');
  // Pause (Kampf, Quest, App zu): zählt nie als Leuchtzeit, höchstens 5 s je Takt
  waehle(s, 'handy', inv); s.akku = 10 * MIN; t += 30 * MIN; lichtTick(s, t, inv);
  assert.equal(s.akku, Math.floor(10 * MIN - 5000 + (30 * MIN - 5000) / 3));
  // Taschenlampe: ohne Batterie geht sie nicht an, mit Batterie 12 Minuten je Stück, die nächste legt sich von selbst ein
  assert.deepEqual([waehle(s, 'lampe', inv).ok, s.quelle, s.verbraucht], [false, 'handy', 0]);
  inv.add('batterie', 2);
  assert.deepEqual([waehle(s, 'lampe', inv), s.quelle, s.lampe, inv.get('batterie'), s.verbraucht, radius(s)], [{ ok: true, text: 'Taschenlampe an.' }, 'lampe', 12 * MIN, 1, 1, 95]);
  assert.deepEqual([lauf(12 * MIN), inv.get('batterie'), s.verbraucht, s.lampe], [[], 0, 2, 12 * MIN], 'die erste ist leer: die zweite Batterie legt sich im selben Takt ein');
  assert.deepEqual([lauf(12 * MIN), radius(s), s.verbraucht], [['leer'], LICHT.blind, 2], 'keine Batterie mehr: fast blind');
  waehle(s, 'aus', inv); waehle(s, 'lampe', inv); assert.equal(s.quelle, 'aus', 'ohne Batterie bleibt die Wahl, wie sie war');
  // Grubenlampe: weitester Schein, 30 Minuten je Lampe, zählt nicht als Batterie
  inv.add('grubenlampe');
  assert.deepEqual([waehle(s, 'grube', inv).ok, radius(s), s.grube, inv.get('grubenlampe'), s.verbraucht], [true, 130, 30 * MIN, 0, 2]);
  assert.deepEqual([lauf(30 * MIN), radius(s)], [['leer'], LICHT.blind]);
  assert.deepEqual(waehle(s, 'sonne', inv), { ok: false, text: '' });
  // jeder Stadtteil am Netz: +9 m, für jede Quelle und auch ohne Licht
  s.netz = { mitte: true, haspe: true };
  assert.deepEqual([stufe(s), radius(s)], [2, LICHT.blind + 18]);
  waehle(s, 'handy', inv); assert.equal(radius(s), 38 + 18);
  assert.ok(LICHT.blind < Q.handy.r && Q.handy.r < Q.lampe.r && Q.lampe.r < Q.grube.r, 'kleiner Radius, großer Radius, Grubenlampe am weitesten');
});

test('Dunkle Karte: Lichtkegel aus Quelle und Stufe, Kerzen an Stops als Lichtinseln für 1 Stunde, Augen und Viktors grüne Wolke', () => {
  const save = fresh(), log = env(save);
  at('2027-11-05T12:00');
  J.tick();
  let d = J.dunkel();
  assert.deepEqual(d, { farbe: '#F2C94C', augen: true, wolke: ['viktor'], text: 'Zu dunkel. Mach Licht oder geh näher ran.', r: 38, inseln: [], monat: ID });
  assert.deepEqual([J.imLicht(d, { lat: 51, lon: 7 }, { lat: 51.0003, lon: 7 }), J.imLicht(d, { lat: 51, lon: 7 }, { lat: 51.0005, lon: 7 })], [true, false], '33 m sind im Licht, 55 m nicht');
  // Stop gedreht: Kerze an, Lichtinsel 45 m für eine Stunde
  J.emit('stop', { id: 's1', name: 'Kiosk', sats: 20, lat: 51.002, lon: 7.001 });
  assert.equal(log.at(-1), 'toast:Die Kerze brennt eine Stunde.');
  d = J.dunkel();
  assert.deepEqual(d.inseln, [{ lat: 51.002, lon: 7.001, r: 45 }]);
  assert.equal(J.imLicht(d, null, { lat: 51.0022, lon: 7.001 }), true, 'auch ohne Ortung leuchtet die Insel');
  J.emit('stop', { id: 's1', name: 'Kiosk', sats: 20, lat: 51.002, lon: 7.001 });
  assert.deepEqual([J.dunkel().inseln.length, api().state.kerzenN], [1, 2], 'derselbe Stop brennt nur einmal');
  at('2027-11-05T12:59'); assert.equal(J.dunkel().inseln.length, 1);
  at('2027-11-05T13:01'); assert.equal(J.dunkel().inseln.length, 0, 'nach einer Stunde ist die Kerze aus');
  J.tick(); assert.deepEqual(api().state.kerzen, [], 'und aus dem Stand geräumt');
  J.emit('stop', { id: 's2', name: 'ohne Ort' }); assert.equal(api().state.kerzen.length, 0, 'ein Stop ohne Koordinaten wirft nichts um');
  // Quelle und Stufe gehen in den Radius ein
  api().state.netz = { mitte: true, haspe: true, boele: true };
  assert.equal(J.dunkel().r, 38 + 27);
  api().state.quelle = 'aus'; assert.equal(J.dunkel().r, LICHT.blind + 27);
  // Kerzen hinter den dunklen Fenstern (Deko) leuchten als kleine Inseln, sobald die Ortung da ist
  env(save, { pos: () => ({ lat: 51.36, lon: 7.47, real: true }) });
  const fenster = dekoUm({ lat: 51.36, lon: 7.47 }).filter(x => x.art === 'fenster');
  assert.ok(fenster.length > 0);
  assert.deepEqual(J.dunkel().inseln, fenster.map(f => ({ lat: f.lat, lon: f.lon, r: LICHT.fenster })));
  setClock(null);
});

test('Batterien gibt es nur durch Spielen (jeder 2. Stop, jeder 3. Fang), Grubenlampen nur aus Arenasiegen; kaufen kann man kein Licht', () => {
  const save = fresh(), log = env(save);
  at('2027-11-06T15:00'); J.tick();
  const inv = () => api().inv.all();
  for (let i = 0; i < 5; i++) J.emit('stop', { id: `s${i}`, lat: 51 + i / 100, lon: 7 });
  assert.equal(api().inv.get('batterie'), 2, 'fünf Stops: zwei Batterien');
  assert.equal(log.filter(x => x === 'toast:Die Kerze brennt eine Stunde. Dazu eine Batterie.').length, 2);
  for (let i = 0; i < 7; i++) J.emit('catch', { id: 'micha', rarity: 'normal' });
  assert.equal(api().inv.get('batterie'), 4, 'sieben Fänge: zwei weitere');
  // Arenasieg: selten (20 %), spätestens beim siebten Sieg ohne
  WUERFEL.rng = () => 0.99;
  try {
    for (let i = 0; i < 6; i++) J.emit('arenaWin', { arena: 'worringen', level: 1 });
    assert.equal(api().inv.get('grubenlampe'), 0);
    J.emit('arenaWin', { arena: 'm11-umspannwerk', level: 1 });
    assert.deepEqual([api().inv.get('grubenlampe'), api().state.siege, log.at(-1)], [1, 0, 'toast:Eine Grubenlampe! Brennt 30 Minuten und leuchtet am weitesten.']);
    WUERFEL.rng = () => 0.19; J.emit('arenaWin', { arena: 'kieser', level: 2 }); assert.equal(api().inv.get('grubenlampe'), 2);
    WUERFEL.rng = () => 0.2; J.emit('arenaWin', { arena: 'kieser', level: 2 }); assert.equal(api().inv.get('grubenlampe'), 2, 'genau 20 %');
  } finally { WUERFEL.rng = Math.random; }
  const n = Array.from({ length: 4000 }, (_, i) => i).filter(i => beiSieg(clean(null), tasche(), () => (i * 0.61803) % 1)).length;
  assert.ok(n > 700 && n < 900, `rund ein Fünftel: ${n}`);
  // Moshes Powerbank: 4.999 Sats, leer. Kein Licht, keine Batterie, kein Akku
  const p = EXT.shop(save).find(i => i.id === 'm11-powerbank');
  assert.deepEqual([p.cost, p.owned, datei(p.src)], [4999, '', true]);
  const vor = { r: J.dunkel().r, akku: api().state.akku, inv: inv(), sats: save.sats };
  assert.deepEqual(J.buyShop(save, 'm11-powerbank', 1), { ok: true, cost: 4999, text: 'Die Powerbank ist leer. Aufladen ist nicht im Preis enthalten.' });
  assert.deepEqual([save.sats, J.dunkel().r, api().state.akku, inv()], [vor.sats - 4999, vor.r, vor.akku, { ...vor.inv, powerbank: 1 }]);
  assert.equal(EXT.shop(save).find(i => i.id === 'm11-powerbank').owned, 'Im Besitz: 1, leer');
  assert.equal(mine(EXT.shop(save)).some(i => /batterie|taschenlampe|grubenlampe|kerze/i.test(i.id + i.name)), false, 'Licht steht nicht im Shop');
  save.sats = 100; assert.deepEqual(J.buyShop(save, 'm11-powerbank', 1), { ok: false, reason: 'sats' });
  // im Spiel verbrauchen: Taschenlampe an, der Sekundentakt brennt die Batterie herunter und meldet „leer“
  api().state.quelle = 'lampe'; api().state.lampe = 1500;
  for (const k of Object.keys(inv())) if (k === 'batterie') api().inv.take('batterie', 4);
  at('2027-11-06T15:00:01'); J.tick(); at('2027-11-06T15:00:02'); J.tick(); at('2027-11-06T15:00:04'); J.tick();
  assert.deepEqual([api().state.lampe, J.dunkel().r, log.filter(x => x === 'toast:Taschenlampe leer. Du siehst fast nichts mehr.').length], [0, LICHT.blind, 1]);
  setClock(null);
});

test('Online-Art m11-netz: signierte Nachrichten durch die echte Zusammenführung, Müll und fremde Merker fallen durch, jede wirkt einmal', async () => {
  const w = await onlineWelt(), { sa, sb } = w, t0 = Date.now() - 30_000;
  assert.deepEqual(NETZ, ['mitte', 'haspe', 'hohenlimburg', 'boele', 'eilpe', 'wehringhausen', 'worringen', 'licht']);
  assert.deepEqual([cleanMsg('m11-netz', { k: 'haspe', fremd: 1 }), cleanMsg('m11-netz', { k: 'köln' }), cleanMsg('m11-netz', { k: ['haspe'] }), cleanMsg('m11-netz', 'haspe'), cleanMsg('m11-netz', { k: 'licht' })], [{ k: 'haspe' }, null, null, null, { k: 'licht' }]);
  const N = (s, k, t) => makeMessage(s, 'm11-netz', cleanMsg('m11-netz', { k }), t);
  const msgs = [await N(sa, 'mitte', t0 + 1), await N(sb, 'haspe', t0 + 2), await N(sa, 'haspe', t0 + 3), await N(sb, 'licht', t0 + 4)];
  for (const m of msgs) assert.ok(await validate(m));
  assert.equal(await validate({ ...msgs[0], d: { k: 'worringen' } }), null, 'veränderte Nachricht fällt durch');
  const items = msgs.map((msg, i) => ({ time: 100 + i, msg })), s = merge(w.state, items);
  assert.deepEqual(extSlot(s, 'm11-netz'), { mitte: { von: sa.id, t: t0 + 1 }, haspe: { von: sb.id, t: t0 + 2 }, licht: { von: sb.id, t: t0 + 4 } }, 'wer zuerst schaltet, steht drin');
  assert.deepEqual(merge(s, items), s, 'noch einmal mergen ändert nichts');
  assert.deepEqual(merge(merge(w.state, items.slice(0, 2)), items), s, 'in zwei Schritten dasselbe');
  assert.deepEqual(loadState(JSON.parse(JSON.stringify(s))), s, 'Speichern und Laden von state.json ändert nichts');
  const fremd = await signerFromJwk(await newKeyJwk());
  assert.deepEqual(merge(s, [{ time: 999, msg: await N(fremd, 'boele', t0 + 9) }]).x, s.x, 'Fremde ohne sync schalten nichts');
});

test('Netz zurück: Schafft ein Spieler ein Werk, ist der Stadtteil für beide am Netz; Radius und Farbe steigen; alle sieben bringen den legendären Grubenlampen-Rüther', async () => {
  const w = await onlineWelt(), adolf = fresh('Adolf'), btc = fresh('BTC');
  at('2027-11-22T12:00');
  let log = env(adolf, { online: w.fuer(w.sa) });
  J.tick();
  assert.deepEqual([stufe(api().state), J.dunkel().r, w.gesendet], [0, 38, []]);
  // Adolf schafft Hagen Mitte (Mission von A): der Takt meldet es genau einmal an die Online-Welt
  adolf.questLog['m11-werk-mitte'] = { done: true };
  J.tick(); await still(); J.tick(); J.tick();
  assert.deepEqual([api().state.netz, J.dunkel().r, w.gesendet], [{ mitte: true }, 47, [['m11-netz', { k: 'mitte' }]]]);
  assert.ok(log.includes('toast:Hagen Mitte ist wieder am Netz. Es wird heller.'));
  assert.equal(extSlot(w.state, 'm11-netz').mitte.von, w.sa.id);
  // BTC hat die Mission nie gespielt und sieht den Stadtteil trotzdem am Netz
  log = env(btc, { online: w.fuer(w.sb) });
  J.tick();
  assert.deepEqual([api().state.netz, J.dunkel().r, btc.questLog['m11-werk-mitte']], [{ mitte: true }, 47, undefined]);
  assert.ok(log.includes('toast:Hagen Mitte ist wieder am Netz (Adolf). Es wird heller.'));
  assert.equal(w.gesendet.length, 1, 'wer nur zusieht, sendet nichts');
  // BTC schafft fünf weitere, Adolf das siebte: für beide sind es sieben
  for (const k of ['haspe', 'hohenlimburg', 'boele', 'eilpe', 'wehringhausen']) { btc.questLog[`m11-werk-${k}`] = { done: true }; J.tick(); await still(); }
  assert.deepEqual([stufe(api().state), J.dunkel().r, J.pendingPick(btc)], [6, 38 + 54, null]);
  log = env(adolf, { online: w.fuer(w.sa) });
  J.tick();
  assert.equal(stufe(api().state), 6);
  adolf.questLog['m11-werk-worringen'] = { done: true };
  J.tick(); await still();
  assert.deepEqual([stufe(api().state), J.dunkel().r, api().state.an], [7, 38 + 63, false], 'sieben Stufen, aber dunkel bleibt es bis zum Hauptschalter');
  let p = J.pendingPick(adolf);
  assert.deepEqual({ monat: p.monat, rarity: p.pick.rarity, skin: p.pick.skin, why: p.pick.why, n: p.options.length }, { monat: ID, rarity: 'legendaer', skin: 'grubenlampe', why: 'Alle sieben Stadtteile am Netz', n: 5 });
  const inst = J.claimPick(adolf, ID, 'hildegard');
  assert.deepEqual([inst.rarity, inst.skin, skinCls(inst)], ['legendaer', 'grubenlampe', ' x-skin x-grubenlampe x-grubenlampe-hildegard']);
  J.tick(); J.tick(); assert.equal(J.pendingPick(adolf), null, 'nur einmal');
  env(btc, { online: w.fuer(w.sb) }); J.tick();
  p = J.pendingPick(btc);
  assert.deepEqual([stufe(api().state), p.pick.skin], [7, 'grubenlampe'], 'auch der Mitspieler bekommt seinen');
  assert.deepEqual(Object.keys(extSlot(w.state, 'm11-netz')).sort(), ['boele', 'eilpe', 'haspe', 'hohenlimburg', 'mitte', 'wehringhausen', 'worringen']);
  assert.equal(w.gesendet.length, 7, 'je Werk genau eine Nachricht');
  // wer schon einen Grubenlampen-Rüther hat (Belohnung aus dem Event), bekommt keinen zweiten
  const hat = fresh('Adolf'); env(hat, { online: w.fuer(w.sa) });
  catchReward(hat, 'micha', 'legendaer', 1, 'grubenlampe');
  J.tick(); J.tick();
  assert.deepEqual([stufe(api().state), api().state.ruether, J.pendingPick(hat)], [7, true, null]);
  setClock(null);
});

test('Netz zurück ohne Online-Welt und mit hängendem Netz: allein spielbar, nichts wird doppelt oder im Sekundentakt gesendet', async () => {
  const solo = fresh(); let log = env(solo);
  at('2027-11-10T12:00');
  solo.questLog['m11-werk-mitte'] = { done: true }; solo.questLog['m11-werk-haspe'] = { done: true };
  J.tick(); J.tick();
  assert.deepEqual([api().state.netz, api().state.gesendet, J.dunkel().r], [{ mitte: true, haspe: true }, {}, 38 + 18], 'lokal ist die Online-Welt aus: Der eigene Fortschritt zählt trotzdem');
  // Senden schlägt fehl: nächster Versuch für dieselbe Meldung erst nach 30 Minuten, je Takt höchstens eine Nachricht
  const w = await onlineWelt(), haengt = fresh(); log = env(haengt, { online: w.fuer(w.sa, false) });
  haengt.questLog['m11-werk-mitte'] = { done: true }; haengt.questLog['m11-werk-haspe'] = { done: true };
  J.tick(); assert.deepEqual(w.gesendet.map(x => x[1].k), ['mitte']);
  J.tick(); assert.deepEqual(w.gesendet.map(x => x[1].k), ['mitte', 'haspe']);
  for (let i = 0; i < 20; i++) J.tick();
  assert.equal(w.gesendet.length, 2);
  at('2027-11-10T12:29'); J.tick(); assert.equal(w.gesendet.length, 2);
  at('2027-11-10T12:31'); J.tick(); J.tick(); J.tick();
  assert.deepEqual(w.gesendet.map(x => x[1].k), ['mitte', 'haspe', 'mitte', 'haspe']);
  assert.ok(log.filter(x => x === 'save').length < 12, 'gespeichert wird bei Änderungen, nicht jede Sekunde');
  setClock(null);
});

test('Licht an am 27.11.: Hauptschalter umgelegt, die Karte ist für beide hell, Szene mit Stromrechnung einmal, danach kein Verbrauch mehr', async () => {
  const w = await onlineWelt(), adolf = fresh('Adolf'), btc = fresh('BTC');
  at('2027-11-27T18:00');
  let log = env(adolf, { online: w.fuer(w.sa) });
  for (const x of WERKE) adolf.questLog[x.mission] = { done: true };
  for (let i = 0; i < 8; i++) { J.tick(); await still(); }
  assert.deepEqual([stufe(api().state), api().state.an, J.dunkel().monat], [7, false, ID]);
  adolf.questLog['m11-licht-an'] = { done: true };
  J.tick(); await still();
  assert.deepEqual([api().state.an, api().state.gefeiert, J.dunkel(), log.filter(x => x.startsWith('popup'))], [true, true, null, ['popup:Blackout', 'popup:Licht an']]);
  assert.deepEqual(w.gesendet.at(-1), ['m11-netz', { k: 'licht' }]);
  J.tick(); J.tick(); assert.equal(log.filter(x => x === 'popup:Licht an').length, 1, 'die Szene läuft einmal');
  assert.deepEqual([mine(J.deco({ lat: 51.36, lon: 7.47 })), mine(J.sections())[0].done, mine(J.sections())[0].text], [[], true, 'Das Licht ist wieder an.']);
  // danach: kein Akku-Verbrauch, keine Batterien, keine Kerzen mehr
  const akku = api().state.akku;
  at('2027-11-27T18:10'); J.tick(); J.emit('stop', { id: 's', lat: 51, lon: 7 }); J.emit('stop', { id: 's', lat: 51, lon: 7 }); J.emit('catch', { id: 'viktor' });
  assert.deepEqual([api().state.akku, api().state.kerzen, api().inv.get('batterie'), api().state.gerochen], [akku, [], 0, false]);
  // der Mitspieler: hell, sobald der gemeinsame Stand da ist, mit derselben Szene und derselben Dosenbier-Sperre
  log = env(btc, { online: w.fuer(w.sb) });
  J.tick();
  assert.deepEqual([api().state.an, J.dunkel(), log.filter(x => x.startsWith('popup')), J.sperren(btc).kampf['Werfen mit Dosenbier']], [true, null, ['popup:Licht an'], 'Stromrechnung: kein Dosenbier bis zum 1. Advent.']);
  assert.equal(api().state.auftakt, false, 'wer erst nach „Licht an“ kommt, hat den Blackout nicht erlebt');
  assert.match(rechnungHtml(), /Stromrechnung/); assert.match(rechnungHtml(), /Plus 70 Prozent/); assert.match(rechnungHtml(), /bis zum 1\. Advent gesperrt/);
  assert.match(auftaktHtml(), /Hashrate läuft aber\./);
  for (const h of [auftaktHtml(), rechnungHtml()]) for (const [, src] of h.matchAll(/src="([^"]+)"/g)) assert.ok(datei(src), `${src} fehlt`);
  assert.equal(auftaktHtml().match(/sprites\/\w+\.png/g).length, 5, 'alle fünf Rüther mit echtem Gesicht');
  setClock(null);
});

test('Erfolge: Licht aus, Im Dunkeln gerochen, Ohne Batterie durch, Licht an (Hashrate gedrosselt: Arena-Test)', () => {
  const ids = save => J.checkAchievements(save, 7).map(a => a.id).filter(id => id.startsWith('m11-'));
  assert.deepEqual(welt.achievements.map(a => a.name), ['Licht aus', 'Im Dunkeln gerochen', 'Hashrate gedrosselt', 'Ohne Batterie durch', 'Licht an']);
  const save = fresh(); env(save);
  at('2027-11-02T12:00');
  assert.deepEqual(ids(save), []);
  J.tick(); assert.deepEqual(ids(save), ['m11-erfolg-licht-aus']);
  J.emit('catch', { id: 'hildegard', rarity: 'normal' }); assert.deepEqual(ids(save), []);
  J.emit('catch', { id: 'viktor', rarity: 'normal' }); assert.deepEqual(ids(save), ['m11-erfolg-gerochen']);
  // Licht an ohne eigenes Werk: „Licht an“, aber nicht „Ohne Batterie durch“ (Zuschauen zählt nicht)
  save.questLog['m11-licht-an'] = { done: true }; J.tick();
  assert.deepEqual(ids(save), ['m11-erfolg-licht-an']);
  assert.deepEqual(ids(save), [], 'jeder nur einmal');
  // mit eigenem Werk und ohne eine einzige Batterie: beide
  const ohne = fresh(); env(ohne); J.tick();
  ohne.questLog['m11-werk-haspe'] = { done: true }; ohne.questLog['m11-licht-an'] = { done: true }; J.tick();
  assert.deepEqual(ids(ohne), ['m11-erfolg-licht-aus', 'm11-erfolg-ohne-batterie', 'm11-erfolg-licht-an']);
  // wer einmal eine Batterie eingelegt hat, bekommt ihn nicht
  const mit = fresh(); env(mit); J.tick();
  api().inv.add('batterie'); assert.equal(waehle(api().state, 'lampe', api().inv).ok, true);
  mit.questLog['m11-werk-haspe'] = { done: true }; mit.questLog['m11-licht-an'] = { done: true }; J.tick();
  assert.deepEqual(ids(mit), ['m11-erfolg-licht-aus', 'm11-erfolg-licht-an']);
  for (const a of welt.achievements) assert.equal(/sieben|7|Umspannwerk|27\./.test(a.desc), false, `${a.name}: der Text verrät nichts von später`);
  setClock(null);
});

test('3.11., Geburtstag von BTC: Szene mit 21 Kerzen, alle Geschenke, doppelte Sats, Partyhut, doppelter Lichtradius, Moshes Masterclass; jedes Jahr', () => {
  const btc = fresh('BTC'); env(btc);
  at('2026-11-03T10:00'); assert.equal(J.geburtstag(btc), null, 'vor dem Blackout noch nicht');
  at('2027-11-02T23:59'); assert.equal(J.geburtstag(btc), null);
  at('2027-11-03T10:00');
  const G = J.geburtstag(btc);
  assert.deepEqual([G.m.id, G.ich, G.gefeiert, G.g.spieler], [ID, true, false, 'BTC']);
  assert.deepEqual([J.satsFaktor(btc).k, EXT.hut(), skinCls(btc.box[0])], [2, true, ' x-party'], 'doppelte Sats und Partyhut den ganzen Tag');
  J.tick();
  assert.equal(J.dunkel().r, 76, 'doppelter Lichtradius für das Geburtstagskind');
  const sats = btc.sats, coins = btc.items.supercoin || 0, r = J.gebFeiern(btc);
  assert.deepEqual({ titel: r.titel, kerzen: r.kerzen, feed: r.feed }, { titel: 'Alles Gute, BTC!', kerzen: 21, feed: 'hat heute Geburtstag! Block 03-11 bestätigt.' });
  assert.deepEqual(r.schritte.map(s => [s.face, s.text]).slice(0, 1).concat([r.schritte.at(-1)].map(s => [s.face, s.text])), [['christian', 'Block 03-11 bestätigt.'], ['christian', '21 Kerzen. Weil 21 Millionen.']]);
  assert.deepEqual(r.geschenke.map(g => [g.von, g.name, g.lines]), [
    ['christian', 'Kursgeschenk', ['+21.000 Sats']],
    ['micha', 'Alte Mining-Grafikkarte', ['+1 alte Mining-Grafikkarte']],
    ['ramona', 'Gutschein', ['+3 Super-Münzen']],
    ['hildegard', 'Ein legendärer Rüther nach Wahl', ['Ein Rüther nach Wahl (Legendär)']],
    ['viktor', 'Wunderbaum, schon offen', ['+1 Wunderbaum, schon offen']],
  ]);
  assert.match(r.geschenke[2].text, /Credits/);
  assert.match(r.anzeige, /Geburtstags-Masterclass/); assert.equal(EXT.adText(), r.anzeige, 'Moshes Upsell: letzter Schritt der Szene und seine Anzeige');
  assert.deepEqual([btc.sats - sats, btc.items.supercoin - coins, api().inv.get('grafikkarte'), api().inv.get('wunderbaum'), J.pendingPick(btc).pick.rarity, J.pendingPick(btc).pick.why], [21_000, 3, 1, 1, 'legendaer', 'Geschenk von Hildegard']);
  assert.equal(J.gebFeiern(btc), null, 'einmal im Jahr');
  // die Geschenke liegen in der Tasche des eigenen Screens
  assert.match(html(api()), /Alte Mining-Grafikkarte/); assert.match(html(api()), /Wunderbaum, schon offen/);
  // Kursgeschenk nach echter BTC-Änderung seit dem 1.1.
  assert.deepEqual([kursgeschenk(null), kursgeschenk({ seitStart: 25 }), kursgeschenk({ seitStart: -40 }), kursgeschenk({ seitStart: -99 }), kursgeschenk({ seitStart: 900 }), kursgeschenk({ seitStart: NaN })], [21_000, 26_250, 12_600, 2100, 63_000, 21_000]);
  const mitKurs = fresh('BTC'); env(mitKurs, { kurs: () => ({ v: 1, t: +new Date('2027-11-03T08:00'), eur: 100_000, days: { '2027-01-01': 80_000, '2027-11-02': 99_000, '2027-11-03': 100_000 }, ath: 200_000, athTag: '' }) });
  assert.deepEqual(J.gebFeiern(mitKurs).geschenke[0].lines, ['+26.250 Sats'], '+25 % seit dem 1.1.');
  // der Tag danach, und nächstes Jahr wieder (das Fenster des Monats ist dann längst vorbei, die Karte hell)
  env(btc);
  at('2027-11-04T00:00'); assert.deepEqual([J.geburtstag(btc), J.satsFaktor(btc).k, EXT.hut()], [null, 1, false]);
  at('2028-11-03T09:00');
  assert.deepEqual([J.geburtstag(btc).ich, J.geburtstag(btc).gefeiert, J.dunkel()?.monat === ID, J.gebFeiern(btc).geschenke.length], [true, false, false, 5]);
  setClock(null);
});

test('3.11. für Adolf: Knopf „Kerze anzünden“ schickt eine Nachricht, nichts verlässt die Box, BTC sieht die Kerze; kein doppelter Radius', async () => {
  const w = await onlineWelt(), adolf = fresh('Adolf'), btc = fresh('BTC');
  at('2027-11-03T12:00');
  env(adolf, { online: w.fuer(w.sa) });
  const G = J.geburtstag(adolf);
  assert.deepEqual([G.ich, G.g.andere.knopf, G.g.andere.art, J.satsFaktor(adolf).k, EXT.hut(), J.gebFeiern(adolf)], [false, 'Kerze anzünden', 'kerze', 1, false, null]);
  J.tick(); assert.equal(J.dunkel().r, 38);
  const n = adolf.box.length, res = await J.gratulieren();
  assert.deepEqual([res.ok, res.kerze, adolf.box.length, J.geburtstag(adolf).gegruesst], [true, true, n, true]);
  assert.deepEqual((await J.gratulieren()).reason, 'schon');
  assert.deepEqual(extSlot(w.state, 'jahr-gruss').box[w.sb.id].map(x => [x.a, x.from]), [['k', w.sa.id]]);
  env(btc, { online: w.fuer(w.sb) });
  assert.equal(J.geburtstag(btc).ich, true);
  assert.deepEqual(J.grussEmpfangen(btc).map(x => [x.von, x.kerze, x.inst]), [['Adolf', true, null]]);
  setClock(null);
});

test('Varianten: Stirnlampe mit 25 % der Spawns im Blackout, Overlay-Klasse über dem echten Gesicht; Grubenlampe nur als Belohnung', () => {
  const save = fresh(); env(save);
  const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const anteil = () => { const r = J.spawnRules(); let n = 0, g = 0, all = 0; for (let k = 0; k < 80; k++) for (const s of updateSpawns({ spawns: [], player: { lat: 51.3, lon: 7.4 }, arenas: [], ruethers: RUETHERS, now: 1, rng: rng(k + 1), festive: 0, skins: r.skins, weights: r.weights })) { all++; if (s.skin === 'stirnlampe') n++; if (s.skin === 'grubenlampe') g++; } return [n / all, g]; };
  at('2027-11-10T12:00');
  assert.deepEqual(J.spawnRules().skins.filter(k => EXT.skins[k.id].jahr === ID), [{ id: 'stirnlampe', share: 0.25 }]);
  const [a, g] = anteil();
  assert.ok(a > 0.17 && a < 0.33, `rund 25 %: ${a}`); assert.equal(g, 0, 'eine Grubenlampe taucht nie wild auf');
  at('2027-11-28T12:00'); assert.equal(J.spawnRules().skins.some(k => k.id === 'stirnlampe'), false);
  catchReward(save, 'viktor', 'selten', 5, 'stirnlampe');
  assert.deepEqual([save.box.at(-1).skin, skinCls(save.box.at(-1))], ['stirnlampe', ' x-skin x-stirnlampe x-stirnlampe-viktor']);
  assert.deepEqual(EXT.dexRows(save).filter(r => r.id === 'stirnlampe').map(r => [r.name, r.has]), [['Stirnlampe', ['viktor']]], 'die Dex-Zeile bleibt nach dem Fenster');
  assert.equal(migrate(JSON.parse(JSON.stringify(save))).box.at(-1).skin, 'stirnlampe');
  for (const k of ['stirnlampe', 'grubenlampe']) assert.ok(datei(`art/jahr/m11-blackout/b/skin-${k}.png`));
  setClock(null);
});

test('Deko: Kerzenstände statt Dosenbier-Stops, dunkle Fenster mit Kerze und brummende Notstromaggregate an festen Plätzen, Sprüche, Ticker', () => {
  const save = fresh(), log = env(save);
  at('2027-11-08T12:00');
  const st = EXT.stop();
  assert.deepEqual([st.name, st.cooling, datei(st.icon), st.say.length, st.mult, st.fee], ['Kerzenstand', 'Die Kerze brennt noch. Komm später wieder.', true, 3, undefined, undefined]);
  const pos = { lat: 51.36, lon: 7.47 }, deko = mine(J.deco(pos));
  assert.deepEqual(dekoUm(pos), dekoUm(pos));
  const platz = Object.fromEntries(dekoUm(pos).map(d => [d.id, d])), weiter = dekoUm({ lat: 51.3612, lon: 7.4722 }), gleich = weiter.filter(d => platz[d.id]);
  assert.ok(gleich.length >= 3 && gleich.every(d => d.lat === platz[d.id].lat && d.lon === platz[d.id].lon), '200 m weiter stehen dieselben Fenster am selben Platz');
  assert.deepEqual([dekoUm(null), dekoUm({ lat: NaN, lon: 7 })], [[], []]);
  let fenster = 0, aggregat = 0;
  for (let i = 0; i < 30; i++) for (const d of dekoUm({ lat: 50.9 + i * 0.013, lon: 6.9 + i * 0.017 })) { if (d.art === 'fenster') fenster++; else aggregat++; assert.ok(J.meter(d, { lat: 50.9 + i * 0.013, lon: 6.9 + i * 0.017 }) < 700); }
  assert.ok(fenster > 100 && aggregat > 30 && fenster > aggregat, `überall, wo gespielt wird: ${fenster} Fenster, ${aggregat} Aggregate`);
  assert.ok(deko.length > 0 && deko.every(d => /^(fenster|aggregat)-/.test(d.id) && datei(d.html.match(/src="([^"]+)"/)[1])));
  assert.ok(deko.filter(d => d.tap).every(d => d.id.startsWith('aggregat')) && deko.filter(d => !d.tap).every(d => d.id.startsWith('fenster')));
  const agg = mine(J.deco({ lat: 51.0, lon: 6.9 })).concat(deko).find(d => d.tap);
  J.decoTap(agg); assert.match(log.at(-1), /^toast:Brrrrrrr\./, 'das Aggregat brummt');
  // Sprüche mischen sich unter die alten; Stefan redet nie über Viktors Geruch, Moshe-Witze gehen auf den Shop
  J.look();
  const said = new Set(); for (let i = 0; i < 300; i++) said.add(pickLine('christian', 'appear', () => i / 300));
  assert.ok(said.has('Hashrate läuft aber.') && said.has('Plus 70 Prozent. Wie immer.'));
  const mix = welt.mix();
  assert.deepEqual(Object.keys(mix).sort(), ['christian', 'hildegard', 'micha', 'moshe', 'ramona', 'stefan', 'viktor']);
  assert.equal(/viktor|riech|geruch|stink|duft|mief/i.test(JSON.stringify(mix.stefan)), false);
  assert.match(mix.ramona.appear[0], /M&Ms von 2019/);
  assert.ok(J.look().news.includes('Christian: „Hashrate läuft aber.“'));
  at('2027-11-03T12:00'); assert.ok(J.look().news.includes('Block 03-11 bestätigt.'));
  setClock(null);
});

test('Screen „Netz zurück“: zeigt nur, was schon da ist (kein Werk vor seinem Termin), Lichtquellen mit Stand, Einstieg im Event-Screen', () => {
  const save = fresh(), log = env(save);
  at('2027-11-02T12:00'); J.tick();
  let h = html(api());
  assert.match(h, /Ganz Hagen ist dunkel/);
  assert.equal(WERKE.some(x => h.includes(x.name)), false, 'vor dem 3.11. steht kein Stadtteil im Screen');
  assert.equal(/Umspannwerke/.test(h) && /Noch ist alles dunkel/.test(h), true);
  assert.deepEqual(WERKE.map(x => x.ab), ['2027-11-03', '2027-11-06', '2027-11-09', '2027-11-12', '2027-11-15', '2027-11-18', '2027-11-21'], 'ab dem 3.11. alle 3 Tage eins');
  assert.deepEqual(mine(J.sections()), [{ id: 'netz', title: 'Netz zurück', face: 'christian', go: 'Öffnen', done: false, text: 'Alles dunkel · Handy-Licht, 38 m', monat: ID }]);
  J.onSection(ID, 'netz'); assert.equal(log.at(-1), `open:${ID}`);
  assert.equal(typeof welt.system.screen.mount, 'function'); assert.equal(welt.system.screen.title, 'Netz zurück');
  at('2027-11-07T12:00');
  assert.deepEqual(WERKE.filter(x => sichtbar(x, api().state, +new Date('2027-11-07T12:00'))).map(x => x.k), ['mitte', 'haspe']);
  save.questLog['m11-werk-mitte'] = { done: true }; api().inv.add('batterie', 3); J.tick();
  h = html(api());
  assert.match(h, /1 Stadtteil am Netz/); assert.match(h, /Hagen Mitte<\/b><span class="sub">Am Netz, geschaltet von dir/); assert.match(h, /Haspe<\/b><span class="sub">Dunkel\. Infiltration: Viktor allein\./);
  assert.equal(h.includes('Hohenlimburg') || h.includes('Worringen'), false);
  assert.equal((h.match(/class="m11b-balken">(.*?)<\/div>/)[1].match(/<i /g) || []).length, 2, 'der Balken zeigt nur die offenen Werke');
  assert.deepEqual(quellen(api().state, api()).map(q => [q.id, q.r, q.text, q.aktiv, !!q.leer]), [
    ['aus', LICHT.blind + 9, 'Fast blind. Das Handy lädt.', false, false], ['handy', 47, 'Akku 100 %', true, false], ['lampe', 104, '3 Batterien', false, false], ['grube', 139, '0 Lampen', false, true]]);
  assert.equal((h.match(/data-quelle="/g) || []).length, 4);
  for (const [, src] of h.matchAll(/src="([^"]+)"/g)) assert.ok(datei(src), `${src} fehlt`);
  // ein Werk, das der Mitspieler vor dem eigenen Termin-Wissen geschaltet hat, steht trotzdem da; nach „Licht an“ gibt es keine Lichtknöpfe mehr
  api().state.netz.worringen = true; assert.match(html(api()), /Worringen, Schanze/);
  api().state.an = true; h = html(api());
  assert.match(h, /Das Licht ist wieder an/); assert.equal(h.includes('data-quelle'), false);
  assert.deepEqual(mine(J.sections())[0].done, true);
  setClock(null);
});

test('Banner und Rüther Wrapped: Stand des Monats als Text und als Karten', () => {
  const save = fresh(); env(save);
  at('2027-11-12T12:00'); J.tick();
  assert.deepEqual(welt.banner(J.zeit(M), api()), { title: 'Blackout', face: 'christian', line: 'Ganz Hagen ist dunkel. Hashrate läuft aber.' });
  save.questLog['m11-werk-mitte'] = { done: true }; save.questLog['m11-werk-boele'] = { done: true }; J.tick();
  J.emit('stop', { id: 's', lat: 51, lon: 7 }); api().state.verbraucht = 4;
  assert.equal(welt.banner(J.zeit(M), api()).line, '2 Stadtteile am Netz · Licht 56 m');
  assert.deepEqual(EXT.wrapped(save).filter(c => c.id.startsWith('m11-')), [
    { id: 'm11-netz', label: 'Umspannwerke selbst ans Netz gebracht', value: 2, unit: 'von 7', note: 'Hashrate läuft aber.', face: 'christian' },
    { id: 'm11-kerzen', label: 'Kerzen im Blackout angezündet', value: 1, unit: 'Kerzen', note: 'Batterien verbraucht: 4', face: 'hildegard' }]);
  api().state.an = true; assert.equal(welt.banner(J.zeit(M), api()).line, 'Das Licht ist wieder an.');
  at('2027-12-28T12:00'); assert.equal(EXT.wrapped(save).filter(c => c.id.startsWith('m11-')).length, 2, 'im Wrapped Ende Dezember dabei');
  assert.deepEqual(EXT.wrapped(fresh()).filter(c => c.id.startsWith('m11-')), [], 'wer nicht gespielt hat, bekommt keine Null-Karte');
  setClock(null);
});

test('Screen im Betrieb (ohne Browser, mit Attrappe): Knöpfe schalten die Lichtquelle, der Sekundentakt lässt den offenen Screen mitlaufen', () => {
  const save = fresh(), log = env(save);
  at('2027-11-09T20:00'); J.tick();
  const el = { innerHTML: '', isConnected: true, offsetParent: {}, klick: null, addEventListener(typ, f) { if (typ === 'click') this.klick = f; } };
  const tippe = q => el.klick({ target: { closest: sel => (sel === '[data-quelle]' ? { dataset: { quelle: q } } : null) } });
  welt.system.screen.mount(el, api()); welt.system.screen.show(api());
  assert.match(el.innerHTML, /class="m11b-quelle aktiv" data-quelle="handy" aria-pressed="true"/);
  tippe('lampe');
  assert.deepEqual([api().state.quelle, log.at(-2)], ['handy', 'toast:Keine Batterie. Batterien gibt es nur für Fänge, Stops und Missionen.']);
  api().inv.add('batterie');
  tippe('lampe');
  assert.deepEqual([api().state.quelle, api().inv.get('batterie'), log.at(-2), log.at(-1)], ['lampe', 0, 'toast:Taschenlampe an.', 'save']);
  assert.match(el.innerHTML, /class="m11b-quelle aktiv" data-quelle="lampe"/); assert.match(el.innerHTML, /eingelegt: noch 12:00/);
  assert.equal(J.dunkel().r, 95);
  el.klick({ target: { closest: () => null } }); assert.equal(api().state.quelle, 'lampe', 'ein Tipp daneben ändert nichts');
  at('2027-11-09T20:00:03'); J.tick();
  assert.match(el.innerHTML, /eingelegt: noch 11:5\d/, 'die Restzeit läuft im offenen Screen mit');
  tippe('aus'); assert.deepEqual([api().state.quelle, J.dunkel().r], ['aus', LICHT.blind]);
  el.isConnected = false; tippe('handy'); at('2027-11-09T20:05'); J.tick();
  assert.equal(api().state.quelle, 'handy');
  setClock(null);
});

test('Merker für die eigene CSS: body[data-m11b] trägt die Farbstufe 0 bis 7, nach dem Hauptschalter „an“, nach dem Fenster nichts mehr', () => {
  const save = fresh(); env(save);
  globalThis.document = { body: { dataset: {} } };
  try {
    const merker = () => globalThis.document.body.dataset.m11b;
    at('2027-11-20T12:00');
    api().state.auftakt = true; // die Szene ist schon gelaufen
    J.dunkel(); assert.equal(merker(), '0');
    save.questLog['m11-werk-mitte'] = { done: true }; save.questLog['m11-werk-eilpe'] = { done: true }; save.questLog['m11-werk-boele'] = { done: true };
    J.tick(); assert.equal(merker(), '3');
    api().state.an = true; api().state.gefeiert = true;
    assert.equal(J.dunkel(), null); assert.equal(merker(), 'an', 'auch wenn es hell ist, bleibt der Merker gesetzt (Kampf nicht mehr dunkel)');
    at('2027-11-28T00:00'); J.tick(); assert.equal(merker(), undefined);
  } finally { delete globalThis.document; }
  const css = readFileSync(new URL('../../css/jahr/m11-blackout-b.css', import.meta.url), 'utf8');
  for (let i = 1; i <= 7; i++) assert.ok(css.includes(`[data-m11b="${i}"] .leaflet-tile-pane`), `Farbstufe ${i}`);
  assert.ok(css.includes('[data-m11b="an"] .leaflet-tile-pane') && css.includes(':not([data-m11b="an"]) #screen-battle .stage .enemy-sprite:not(.windup):not(.hit)') && css.includes('.enemy-sprite.windup'), 'Farb-Rückkehr und Kampf im Dunkeln hängen am Merker');
  for (const [, pfad] of css.matchAll(/url\(\.\.\/\.\.\/([^)]+)\)/g)) assert.ok(datei(pfad), `${pfad} fehlt`);
  setClock(null);
});
