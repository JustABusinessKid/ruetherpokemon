// Weinlese an der Mosel, Agent B: System „Postkarten“. Spielstand, Motive aus Missionen und Fängen, Album mit doppelter Wertung,
// eine Karte am Tag, Online-Art mit signierten Nachrichten durch die echte Zusammenführung, kaputte Stände.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as J from '../../js/jahr/index.js';
import welt from '../../js/jahr/m09-mosel/welt.js';
import * as P from '../../js/jahr/m09-mosel/b/postkarten.js';
import { GEO } from '../../js/jahr/m09-mosel/b/karten-geo.js';
import { karteHtml } from '../../js/jahr/m09-mosel/b/screen.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS, RUETHER_BY_ID, SHOP } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward } from '../../js/progress.js';
import { emptyState, loadState, merge, clean, validate, newKeyJwk, signerFromJwk, makeMessage, toAppState, extSlot } from '../../js/online-merge.js';
import { runSync } from '../../tools/online-sync.mjs';

const M = J.monat('m09-mosel'), IDS = RUETHERS.map(r => r.id);
const at = s => setClock(new Date(s));
const datei = p => existsSync(fileURLToPath(new URL(`../../${p}`, import.meta.url)));
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async () => null, sfx: n => log.push(`sfx:${n}`), haptic: () => {}, xp: () => {}, open: id => log.push(`open:${id}`), back: () => {}, busy: () => false, online: null, pos: () => null, ...extra });
  return log;
}
// Online-Welt wie js/online.js sie dem Rahmen gibt: zwei Spieler, das Fach kommt aus einem gemergten Stand
const ICH = 'a'.repeat(43), DU = 'b'.repeat(43);
function online(log, { fach = () => ({}), ok = true, live = true } = {}) {
  return { live, sendExt: async (k, d) => { log.push(`send:${k}:${JSON.stringify(d)}`); return ok ? {} : null; }, ext: k => (k === P.KIND ? fach() : {}), players: () => [{ id: ICH, nickname: 'Adolf', me: true, t: 1 }, { id: DU, nickname: 'BTC', me: false, t: 1 }], postEvent: () => {} };
}
// Fänge, mit denen alle 22 Fang-Motive fällig werden: 14 Tage, je Tag alle fünf und ein sechster, jede Variante, jede Seltenheit
function alleFaenge(st) {
  for (let d = 1; d <= 14; d++) {
    const tag = `2027-09-${String(d).padStart(2, '0')}`;
    IDS.forEach((id, i) => P.fang(st, { id, rarity: d === 1 ? ['selten', 'episch', 'legendaer', 'normal', 'normal'][i] : 'normal', skin: d === 2 ? 'camping' : null }, tag));
    P.fang(st, { id: IDS[d % 5], rarity: 'normal', skin: null }, tag);
  }
}
const MISSIONEN = ['m09-wohnwagen', 'm09-duschpflicht', 'm09-fruehsport', 'm09-kiosk', 'm09-weinlese', 'm09-federweisser', 'm09-kanu', 'm09-flammen'];

test('30 Motive: 8 aus den Missionen des Monats, 22 aus Fängen, jedes mit Bild und echten Gesichtern, keines im Shop', () => {
  assert.equal(P.MOTIVE.length, 30);
  assert.equal(GEO.length, 30);
  assert.equal(new Set(P.MOTIVE.map(x => x.name)).size, 30);
  assert.deepEqual(P.MOTIVE.filter(x => x.mission).map(x => x.mission).sort(), [...MISSIONEN].sort(), 'jede der acht Missionen hat genau ein Motiv (feste Kennungen von Agent A)');
  assert.equal(P.MOTIVE.filter(x => !x.mission && typeof x.when === 'function').length, 22);
  for (const x of P.MOTIVE) {
    assert.ok(datei(x.bild), x.bild);
    assert.ok(x.wie.length > 10 && !x.wie.includes('kauf'), x.name);
    assert.ok(x.gesichter.length >= 1, `${x.name}: mindestens ein Gesicht`);
    for (const g of x.gesichter) { assert.ok(datei(g.src), g.src); assert.ok(g.x >= 0 && g.y >= 0 && g.w > 8 && g.x + g.w <= 100 && g.y + g.w * 1.5 <= 100, `${x.name}: Loch liegt auf der Karte`); }
  }
  // echte Pixel-Gesichter, nie gemalte Rüther: Wer ein Rüther ist, kommt aus sprites/
  const wer = new Set(P.MOTIVE.flatMap(x => x.gesichter.map(g => g.wer)));
  for (const id of IDS) assert.ok(wer.has(id), `${id} ist auf einer Karte`);
  for (const g of P.MOTIVE.flatMap(x => x.gesichter)) assert.equal(g.src, RUETHER_BY_ID[g.wer] ? `sprites/${g.wer}.png` : g.wer === 'stefan' ? 'art/boss-stefan.png' : 'art/jahr/m09-mosel/b/boss-platzwart.png');
  assert.ok(P.MOTIVE.find(x => x.name === 'Viktor im Fluss' && x.mission === 'm09-duschpflicht') && P.MOTIVE.find(x => x.name === 'Christian mit Weinglas') && P.MOTIVE.find(x => x.name === 'Stefan beim Frühsport').gesichter[0].wer === 'stefan', 'die drei Beispiele aus dem Plan');
  assert.match(karteHtml(6), /<img class="m09b-g" src="sprites\/viktor\.png".*<img class="m09b-bild" src="art\/jahr\/m09-mosel\/b\/karte-06\.png" alt="Viktor im Fluss">/, 'das Gesicht liegt hinter dem Motiv');
  // nicht zu kaufen: weder der Monat noch der Shop führt Motive oder Karten
  assert.equal(welt.shop, undefined);
  assert.equal(SHOP.some(i => /karte|motiv/i.test(`${i.id} ${i.name}`)), false);
  // Motive aus Missionen verraten die Mission nicht (vor ihrem Termin ist eine Mission nirgends zu sehen)
  for (const x of P.MOTIVE.filter(q => q.mission)) assert.doesNotMatch(x.wie, /„|Wohnwagen|Dusch|Frühsport|Kiosk|Weinlese|Federweiß|Kanu|Flammen/);
});

test('Spielstand: frisch, stabil, kaputte und bearbeitete Stände legen nichts lahm', () => {
  const leer = P.clean(null);
  assert.deepEqual(leer, { mot: '0'.repeat(30), von: '0'.repeat(30), seiten: '00000', voll: 0, seit: 0, post: [], raus: 0, tag: '', f: { n: 0, je: [0, 0, 0, 0, 0], camp: '00000', sel: '000', tage: [], heute: '00000', fam: 0 } });
  for (const x of [undefined, 'x', 7, [], {}, { f: 'x' }, { f: [] }, { post: 'x' }, { mot: 5, von: null }]) assert.deepEqual(P.clean(x), leer);
  const kaputt = P.clean({ mot: 'x'.repeat(30), von: '1'.repeat(31), seiten: '11111x', voll: 'ja', seit: -5, raus: 2.9, tag: 'gestern',
    post: [null, 'x', { m: 99, r: -1, s: 'a', n: 5, t: 'x' }, { m: 3, r: 2, s: 7, n: '<b>BTC</b>'.repeat(9), t: 12 }],
    f: { n: -4, je: 'x', camp: '1', sel: 7, tage: ['kaputt', '2027-09-01', '2027-09-01', 5], heute: '11111', fam: true } });
  assert.deepEqual({ ...kaputt, post: kaputt.post.length }, { ...leer, raus: 2, post: 2, f: { ...leer.f, tage: ['2027-09-01'], heute: '11111' } });
  assert.deepEqual(kaputt.post[0], { m: 29, r: 0, s: 0, n: '', t: 0 });
  assert.equal(kaputt.post[1].n.length, 24);
  const voll = P.clean({ ...leer, mot: '1'.repeat(30), post: Array.from({ length: 80 }, (_, i) => ({ m: 1, r: 1, s: 1, n: 'BTC', t: i })), f: { ...leer.f, tage: Array.from({ length: 60 }, (_, i) => `2027-${String(1 + (i % 12)).padStart(2, '0')}-${String(1 + (i % 28)).padStart(2, '0')}`) } });
  assert.deepEqual([voll.post.length, voll.post[0].t, voll.f.tage.length], [30, 50, 31], 'Listen bleiben gedeckelt');
  assert.deepEqual(P.clean(JSON.parse(JSON.stringify(voll))), voll);
  // durch den echten Lader: ein kaputter Teil wird frisch, der Rest des Spielstands bleibt
  const save = fresh(); env(save); at('2027-09-05T12:00');
  J.apiFor(M).state.raus = 3;
  const raw = JSON.parse(JSON.stringify(save));
  assert.equal(migrate(JSON.parse(JSON.stringify(raw))).jahr['m09-mosel'].sys.raus, 3);
  for (const bad of ['x', 5, [], null, { mot: {}, f: { je: [1, 'x', null, -3, 2.5] } }]) { raw.jahr['m09-mosel'].sys = bad; const b = migrate(JSON.parse(JSON.stringify(raw))); assert.equal(b.jahr['m09-mosel'].sys.mot, '0'.repeat(30)); assert.equal(b.box.length, save.box.length); }
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(raw))).jahr['m09-mosel'].sys.f.je, [1, 0, 0, 0, 2]);
});

test('Fänge zählen nur im September: Zahl, je Rüther, Camping-Variante, Seltenheit, Tage, alle fünf an einem Tag', () => {
  const save = fresh(); env(save);
  at('2027-08-30T12:00'); J.emit('catch', { id: 'viktor', rarity: 'selten', skin: null });
  assert.equal(save.jahr, undefined, 'vor dem Start läuft nichts');
  at('2027-09-03T10:00');
  const api = J.apiFor(M);
  J.emit('catch', { id: 'viktor', rarity: 'selten', skin: 'camping' }); J.emit('catch', { id: 'viktor', rarity: 'normal', skin: null }); J.emit('catch', { id: 'moshe', rarity: 'normal', skin: null });
  assert.deepEqual(api.state.f, { n: 2, je: [0, 0, 0, 2, 0], camp: '00010', sel: '100', tage: ['2027-09-03'], heute: '00010', fam: 0 });
  at('2027-09-03T23:59'); for (const id of ['christian', 'hildegard', 'micha']) J.emit('catch', { id, rarity: 'normal', skin: null });
  at('2027-09-04T00:00'); J.emit('catch', { id: 'ramona', rarity: 'legendaer', skin: 'fest' });
  assert.deepEqual([api.state.f.fam, api.state.f.tage, api.state.f.heute, api.state.f.sel, api.state.f.camp], [0, ['2027-09-03', '2027-09-04'], '00001', '101', '00010'], 'Mitternacht trennt die Tage: vier am 3., Ramona erst am 4.');
  for (const id of IDS) J.emit('catch', { id, rarity: 'normal', skin: null });
  assert.equal(api.state.f.fam, 1);
  at('2027-10-01T00:00'); const n = api.state.f.n; J.emit('catch', { id: 'viktor', rarity: 'episch', skin: 'camping' });
  assert.deepEqual([api.state.f.n, api.state.f.sel], [n, '101'], 'nach dem Fenster zählt kein Fang mehr');
});

test('Motive aus Fängen und Missionen: jedes kommt genau dann, wenn seine Bedingung erfüllt ist; alle 30 sind erreichbar', () => {
  const save = fresh(), log = env(save); at('2027-09-06T12:00');
  const api = J.apiFor(M), st = api.state, hat = name => st.mot[P.MOTIVE.find(x => x.name === name).i] === '1';
  assert.deepEqual(P.pruefen(api), { neu: [], seiten: [], voll: false });
  assert.equal(log.length, 0, 'ohne Änderung kein Toast, kein Speichern');
  for (let i = 0; i < 4; i++) P.fang(st, { id: 'micha', rarity: 'normal' }, '2027-09-06');
  assert.deepEqual(P.pruefen(api).neu.map(i => P.MOTIVE[i].name), ['Micha am Stromkasten']);
  assert.deepEqual(log, ['toast:Neues Postkarten-Motiv: Micha am Stromkasten', 'save']);
  P.fang(st, { id: 'christian', rarity: 'selten', skin: 'camping' }, '2027-09-06');
  assert.deepEqual(P.pruefen(api).neu.map(i => P.MOTIVE[i].name), ['Christian baut das Vorzelt auf', 'Christian angelt', 'Seltener Stellplatz am Wasser']);
  assert.equal(log.at(-2), 'toast:3 neue Postkarten-Motive');
  assert.deepEqual(P.pruefen(api).neu, [], 'nur einmal');
  // Grenzen der Zähl-Motive
  for (const [n, name] of [[15, 'Stefans Campingkocher'], [30, 'Weinstand am Abend'], [50, 'Der Platzwart'], [80, 'Dauercamper-Parzelle']]) { st.f.n = n - 1; P.pruefen(api); assert.equal(hat(name), false, `${name} noch nicht bei ${n - 1}`); st.f.n = n; P.pruefen(api); assert.equal(hat(name), true, `${name} bei ${n}`); }
  for (const [n, name] of [[3, 'Drei Tage Regen'], [7, 'Eine Woche Mosel'], [14, 'Zwei Wochen Mosel']]) { st.f.tage = Array.from({ length: n - 1 }, (_, i) => `2027-09-${String(i + 1).padStart(2, '0')}`); P.pruefen(api); assert.equal(hat(name), false); st.f.tage.push('2027-09-29'); P.pruefen(api); assert.equal(hat(name), true, name); }
  // Missionen: das Motiv kommt mit dem Erfolg, über das Ereignis der App oder später beim Nachziehen
  assert.equal(hat('Viktor im Fluss'), false);
  save.questLog['m09-duschpflicht'] = { done: true };
  J.emit('quest', { id: 'm09-duschpflicht', result: 'success', first: true, summary: {} }); J.tick();
  assert.equal(hat('Viktor im Fluss'), true);
  save.questLog['m09-kanu'] = { done: false }; P.pruefen(api); assert.equal(hat('Kanutour'), false, 'gescheitert zählt nicht');
  // alle 30: die 22 Fang-Motive mit einer echten Folge von Fängen, die 8 anderen mit den Missionen
  const s2 = fresh(); env(s2); const a2 = J.apiFor(M);
  alleFaenge(a2.state);
  assert.equal(P.pruefen(a2).neu.length, 22);
  assert.equal(P.punkte(a2.state).motive, 22);
  for (const q of MISSIONEN) s2.questLog[q] = { done: true };
  assert.equal(P.pruefen(a2).neu.length, 8);
  assert.equal(a2.state.mot, '1'.repeat(30));
});

test('Album: eigenes Motiv 1 Punkt, vom anderen 2; volle Seiten zahlen einmal, alle fünf bringen den legendären Camping-Rüther nach Wahl', () => {
  const save = fresh(), log = env(save); at('2027-09-20T12:00');
  const api = J.apiFor(M), st = api.state;
  assert.deepEqual(P.punkte(st), { seiten: [0, 0, 0, 0, 0], gesamt: 0, motive: 0, bekommen: 0 });
  st.mot = '111110' + '0'.repeat(24);
  assert.deepEqual([P.punkte(st).seiten[0], P.seiteVoll(st, 0), P.pruefen(api).seiten], [5, false, []], 'fünf eigene reichen nicht');
  st.von = '100000' + '0'.repeat(24);
  assert.deepEqual([P.punkte(st).seiten[0], P.punkte(st).gesamt, P.punkte(st).bekommen], [6, 6, 1], 'dasselbe Motiv vom anderen zählt doppelt (statt einfach)');
  const sats = save.sats;
  assert.deepEqual(P.pruefen(api).seiten, [0]);
  assert.deepEqual([save.sats - sats, st.seiten, log.at(-2)], [3000, '10000', 'toast:Albumseite „Anreise“ ist voll: 3.000 Sats']);
  assert.deepEqual([P.pruefen(api).seiten, save.sats - sats], [[], 3000], 'nur einmal');
  // drei Karten vom anderen füllen eine Seite ohne ein einziges eigenes Motiv
  st.von = st.von.slice(0, 6) + '111000' + '0'.repeat(18);
  const coins = save.items.supercoin || 0;
  assert.deepEqual(P.pruefen(api).seiten, [1]);
  assert.equal((save.items.supercoin || 0) - coins, 2);
  // Seite 3 und 5: Sats; Seite 4: ein epischer Camping-Rüther; danach das Album
  st.mot = '1'.repeat(30);
  const box = save.box.length, s3 = save.sats;
  const r = P.pruefen(api);
  assert.deepEqual([r.seiten, r.voll, save.sats - s3, save.box.length - box], [[2, 3, 4], true, 18_000, 1]);
  assert.deepEqual({ rarity: save.box.at(-1).rarity, skin: save.box.at(-1).skin }, { rarity: 'episch', skin: 'camping' });
  const p = J.pendingPick(save);
  assert.deepEqual({ monat: p.monat, rarity: p.pick.rarity, skin: p.pick.skin, why: p.pick.why }, { monat: 'm09-mosel', rarity: 'legendaer', skin: 'camping', why: 'Postkarten-Album' });
  assert.deepEqual(P.pruefen(api), { neu: [], seiten: [], voll: false });
  assert.equal(J.pendingPick(save) && save.jahr['m09-mosel'].picks.length, 1, 'die Wahl gibt es einmal');
  assert.deepEqual([P.punkte(st).gesamt, P.SEITEN.length * P.JE_SEITE], [30 + 4, 30]);
  assert.equal(J.sections().find(s => s.monat === 'm09-mosel').done, true);
});

test('Blanko-Karte (Inventar „postkarte“ aus den Missionen): klebt ein Fang-Motiv nach Wahl ein, nie ein Missions-Motiv', () => {
  const save = fresh(); env(save); at('2027-09-08T12:00');
  const api = J.apiFor(M), legende = P.MOTIVE.find(x => x.name === 'Legendärer Mondschein').i, kanu = P.MOTIVE.find(x => x.mission === 'm09-kanu').i;
  assert.equal(P.einkleben(api, legende), false, 'ohne Blanko-Karte nichts');
  J.applyReward(save, M, { give: { postkarte: 2 }, names: { postkarte: 'Blanko-Postkarten' } }); // so vergibt Agent A sie
  assert.equal(api.inv.get('postkarte'), 2);
  assert.deepEqual([P.einkleben(api, kanu), P.einkleben(api, 99), api.inv.get('postkarte')], [false, false, 2]);
  assert.deepEqual([P.einkleben(api, legende), api.state.mot[legende], api.inv.get('postkarte')], [true, '1', 1]);
  assert.deepEqual([P.einkleben(api, legende), api.inv.get('postkarte')], [false, 1], 'ein Motiv, das man hat, kostet keine Karte');
});

test('Eine Karte am Tag: Rüther, Motiv und Spruch aus seiner Sammlung; Gründe, wenn es nicht geht; Fehlschlag kostet den Tag nicht', async () => {
  const save = fresh(), log = env(save); at('2027-09-10T12:00');
  const api = J.apiFor(M), st = api.state;
  assert.equal(P.kannSenden(api).grund, 'Du hast noch kein Motiv. Motive gibt es durch Missionen und Fänge.');
  st.mot = '0010000' + '0'.repeat(23);
  assert.equal(P.kannSenden(api).grund, 'Der Briefkasten hängt in der Online-Welt. Gerade ist sie aus.');
  let ok = true;
  J.setEnv({ online: { ...online(log), sendExt: async (k, d) => { log.push(`send:${k}:${JSON.stringify(d)}`); return ok ? {} : null; } } });
  assert.deepEqual(P.kannSenden(api), { ok: true, grund: '' });
  assert.equal((await P.senden(api, { to: DU, m: 5, r: 0, s: 0 })).ok, false, 'nur eigene Motive');
  assert.equal((await P.senden(api, { to: ICH, m: 2, r: 0, s: 0 })).ok, false, 'nicht an sich selbst');
  assert.equal((await P.senden(api, { to: DU, m: 2, r: 0, s: 99 })).ok, false);
  assert.equal(log.some(x => x.startsWith('send')), false);
  ok = false;
  assert.deepEqual(await P.senden(api, { to: DU, m: 2, r: 3, s: 1 }), { ok: false, grund: 'Die Karte kam nicht raus. Versuch es gleich noch mal.' });
  assert.deepEqual([st.tag, st.raus], ['', 0], 'der Tag bleibt frei');
  ok = true;
  const vorher = log.filter(x => x.startsWith('send')).length;
  const [a, b] = await Promise.all([P.senden(api, { to: DU, m: 2, r: 3, s: 1 }), P.senden(api, { to: DU, m: 2, r: 3, s: 1 })]); // Doppeltipp
  assert.deepEqual([a.ok, b.ok, b.grund], [true, false, 'Heute ist schon eine Karte raus. Morgen wieder.']);
  assert.deepEqual(log.filter(x => x.startsWith('send')).slice(vorher), [`send:m09-karte:{"to":"${DU}","m":2,"r":3,"s":1}`], 'genau eine Online-Nachricht');
  assert.deepEqual([st.tag, st.raus], ['2027-09-10', 1]);
  assert.match(J.sections().find(s => s.monat === 'm09-mosel').text, /heute verschickt$/);
  at('2027-09-10T23:59'); assert.equal(P.kannSenden(api).ok, false);
  at('2027-09-11T00:00'); assert.equal(P.kannSenden(api).ok, true, 'am nächsten Tag wieder');
  assert.match(J.sections().find(s => s.monat === 'm09-mosel').text, /heute noch keine Karte verschickt$/);
  at('2027-10-01T00:00'); assert.equal(P.kannSenden(api).grund, 'Die Post an der Mosel hat zu.');
  // der Spruch kommt aus der Sammlung des Rüthers: seine Mosel-Grüße und seine alten Sprüche
  assert.equal(P.spruch(3, 1), 'Ungeschlagene Argumentationslogik: Die Mosel ist auch Wasser.');
  assert.ok(P.sprueche('viktor').includes('Deutsche Bank ist kein Geringverdiener.') && P.sprueche('christian').includes('Plus 70 Prozent. Wie immer.'));
  for (const id of IDS) { const n = P.sprueche(id).length; assert.ok(n >= 8 && n <= P.SPRUCH_MAX, `${id}: ${n} Sprüche`); assert.equal(new Set(P.sprueche(id)).size, n); }
  assert.equal(P.spruch(0, P.sprueche('christian').length), P.spruch(0, 0), 'ein zu großer Index läuft um, statt zu brechen');
});

test('Online-Art m09-karte: signierte Karten durch die echte Zusammenführung, Limit je Tag, nur an andere, der Empfänger packt genau einmal aus', async () => {
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk()), fremd = await signerFromJwk(await newKeyJwk());
  const TAG = 86_400_000, t0 = (Math.floor(Date.now() / TAG) - 3) * TAG + 9 * 3_600_000; // vor drei Tagen, vormittags (Nachrichten aus der Zukunft gelten nicht)
  const SYNC = { nickname: 'Adolf', avatar: 'micha', sats: 5, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 9, leader: null };
  assert.deepEqual([clean(P.KIND, { to: sb.id, m: 6, r: 3, s: 1, fremd: 9 }), clean(P.KIND, { to: sb.id, m: 30, r: 0, s: 0 }), clean(P.KIND, { to: sb.id, m: 1.5, r: 0, s: 0 }), clean(P.KIND, { to: sb.id, m: 1, r: 5, s: 0 }), clean(P.KIND, { to: sb.id, m: 1, r: 0, s: 40 }), clean(P.KIND, { to: 'kurz', m: 1, r: 0, s: 0 }), clean(P.KIND, { to: sb.id, m: '1', r: 0, s: 0 })],
    [{ m: 6, r: 3, s: 1, to: sb.id }, null, null, null, null, null, null]);
  assert.deepEqual([clean('sync', { ...SYNC, x: { m09album: 37, fremd: 1 } }).x, 'x' in clean('sync', { ...SYNC, x: { m09album: 61 } }), 'x' in clean('sync', { ...SYNC, x: { m09album: 2.5 } })], [{ m09album: 37 }, false, false]);
  const K = (s, d, t) => makeMessage(s, P.KIND, clean(P.KIND, d), t);
  const msgs = [
    await makeMessage(sa, 'sync', clean('sync', { ...SYNC, x: { m09album: 12 } }), t0), await makeMessage(sb, 'sync', clean('sync', { ...SYNC, nickname: 'BTC' }), t0),
    await K(sa, { to: sb.id, m: 6, r: 3, s: 1 }, t0 + 1),            // Tag 1
    await K(sa, { to: sb.id, m: 7, r: 0, s: 2 }, t0 + 2),            // zweite am selben Tag: das Fach lässt zwei durch
    await K(sa, { to: sb.id, m: 8, r: 0, s: 3 }, t0 + 3),            // dritte: zu viel
    await K(sa, { to: sa.id, m: 9, r: 0, s: 0 }, t0 + 4),            // an sich selbst
    await K(sb, { to: sa.id, m: 12, r: 2, s: 0 }, t0 + 5),           // Rückpost
    await K(sa, { to: sb.id, m: 6, r: 1, s: 4 }, t0 + TAG),          // Tag 2: dasselbe Motiv noch einmal
    await K(sa, { to: fremd.id, m: 2, r: 0, s: 0 }, t0 + TAG + 1),   // an jemanden, den die Online-Welt nicht kennt
  ];
  for (const m of msgs) assert.ok(await validate(m), `signierte Nachricht ${m.k} gilt`);
  assert.equal(await validate({ ...msgs[2], d: { ...msgs[2].d, m: 29 } }), null, 'eine veränderte Karte fällt durch');
  const items = msgs.map((msg, i) => ({ time: 100 + i, msg }));
  const s = merge(emptyState(), items), fach = extSlot(s, P.KIND);
  assert.deepEqual(fach.box[sb.id].map(x => [x.m, x.r, x.s, x.from]), [[6, 3, 1, sa.id], [7, 0, 2, sa.id], [6, 1, 4, sa.id]]);
  assert.deepEqual(fach.box[sa.id].map(x => x.m), [12]);
  assert.equal(fremd.id in fach.box, false);
  assert.deepEqual(merge(s, items), s, 'noch einmal mergen ändert nichts');
  assert.deepEqual(merge(merge(emptyState(), items.slice(0, 4)), items), s, 'in zwei Schritten dasselbe');
  assert.deepEqual(loadState(JSON.parse(JSON.stringify(s))), s, 'state.json übersteht Speichern und Laden');
  assert.deepEqual(merge(s, [{ time: 999, msg: await K(fremd, { to: sb.id, m: 1, r: 0, s: 0 }, t0 + 9) }]).x, s.x, 'Fremde ohne sync kommen nicht ins Fach');
  assert.equal(toAppState(s, Date.now(), { id: sb.id }).leaderboard.find(p => p.nickname === 'Adolf').x.m09album, 12, 'Albumpunkte stehen in der Rangliste');
  assert.equal(welt.board()[0]({ x: { m09album: 12 } }), 'Album 12');
  assert.equal(welt.board()[0]({}), '');
  // der Empfänger (BTC) packt aus: Motive ins Album (doppelt), Karten in den Posteingang, genau einmal
  const save = fresh(), log = env(save); at('2027-09-11T12:00');
  let stand = fach;
  J.setEnv({ online: { live: true, sendExt: async () => ({}), ext: k => (k === P.KIND ? structuredClone(stand) : {}), players: () => [{ id: sb.id, nickname: 'BTC', me: true, t: 1 }, { id: sa.id, nickname: 'Adolf', me: false, t: 1 }] } });
  const api = J.apiFor(M);
  J.tick();
  assert.deepEqual(api.state.post.map(x => [x.m, x.r, x.s, x.n]), [[6, 3, 1, 'Adolf'], [7, 0, 2, 'Adolf'], [6, 1, 4, 'Adolf']]);
  assert.deepEqual([P.punkte(api.state).bekommen, P.punkte(api.state).seiten[1], api.state.seit], [2, 4, t0 + TAG], 'zweimal dasselbe Motiv zählt einmal');
  assert.ok(log.includes('toast:3 neue Postkarten im Album'));
  const n = log.length; J.tick(); J.tick();
  assert.deepEqual([api.state.post.length, log.length], [3, n], 'nichts doppelt, kein weiterer Toast');
  stand = extSlot(merge(s, [{ time: 500, msg: await K(sa, { to: sb.id, m: 10, r: 4, s: 0 }, t0 + 2 * TAG) }]), P.KIND);
  const sats = save.sats; J.tick();
  assert.deepEqual([api.state.post.length, api.state.post.at(-1).m, log.includes('toast:Postkarte von Adolf: Stefans Campingkocher')], [4, 10, true]);
  assert.deepEqual([api.state.seiten, save.sats - sats], ['01000', 0], 'drei Motive vom anderen füllen die Seite: 2 Super-Münzen');
  assert.deepEqual(J.syncFields(), { m09album: 6 });
  // ohne Stand, ohne eigene Kennung oder offline passiert nichts
  const s3 = fresh(); env(s3, { online: { live: true, ext: () => null, players: () => [] } }); assert.deepEqual(P.empfangen(J.apiFor(M)), []);
  env(s3, { online: { live: false, ext: () => stand, players: () => [{ id: sb.id, nickname: 'BTC', me: true }] } }); assert.deepEqual(P.empfangen(J.apiFor(M)), []);
  assert.equal(J.syncFields(), undefined, 'ohne Punkte kein sync-Feld');
  // die GitHub Action (tools/online-sync.mjs) führt die Karten zusammen
  const dir = mkdtempSync(join(tmpdir(), 'm09-')), statePath = join(dir, 'state.json'), seedPath = join(dir, 'seed.json');
  const line = (msg, time) => JSON.stringify({ id: `x${time}`, time, event: 'message', topic: 't', message: JSON.stringify(msg) });
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(msgs.map((m, i) => line(m, 1000 + i)).join('\n'));
  try {
    await writeFile(seedPath, '{}');
    assert.equal((await runSync({ statePath, seedPath, bus: 'https://bus.test', topic: 'ruether-go-test-unit' })).changed, true);
    const file = JSON.parse(await readFile(statePath, 'utf8'));
    assert.deepEqual(file.x[P.KIND].d.box[sb.id].map(x => x.m), [6, 7, 6]);
    assert.equal((await runSync({ statePath, seedPath, bus: 'https://bus.test', topic: 'ruether-go-test-unit' })).changed, false);
  } finally { globalThis.fetch = realFetch; }
});

test('Screen „Postkarten“: zeichnet Schreiben, Album und Posteingang, Auswahl, Abschicken und Einkleben laufen über die Knöpfe (ohne Browser, mit Ersatz-Element)', async () => {
  const save = fresh(), log = env(save, { popup: async o => { log.push(`popup:${o.title}`); return 0; } }); at('2027-09-10T12:00');
  const api = J.apiFor(M), st = api.state, scr = welt.system.screen;
  const root = { innerHTML: '', addEventListener(t, fn) { this.klick = fn; } }, el = { set innerHTML(v) {}, get firstChild() { return root; } };
  const klick = d => root.klick({ target: { closest: () => ({ dataset: d, disabled: false }) } }), warte = () => new Promise(r => setTimeout(r, 5));
  const n = re => (root.innerHTML.match(re) || []).length;
  scr.mount(el, api); scr.show(api);
  assert.match(root.innerHTML, /Album: 0 Punkte/);
  assert.match(root.innerHTML, /Du hast noch kein Motiv/);
  assert.deepEqual([n(/data-slot="/g), n(/m09b-platz fehlt/g), n(/class="m09b-seite /g), n(/Noch keine Post/g)], [30, 30, 5, 1]);
  assert.doesNotMatch(root.innerHTML, /karte-\d\d\.png/, 'fehlende Motive zeigen kein Bild');
  // zwei eigene Motive, eine Karte vom anderen (Name mit Sonderzeichen), Online-Welt an
  st.mot = '0010001' + '0'.repeat(23); st.von = '0000000000001' + '0'.repeat(17); st.post = [{ m: 12, r: 2, s: 0, n: '<i>BTC', t: 5 }];
  J.setEnv({ online: { ...online(log), players: () => [{ id: ICH, nickname: 'Adolf', me: true }, { id: DU, nickname: '<i>BTC', me: false }] } });
  scr.show(api);
  assert.match(root.innerHTML, /Album: 4 Punkte/);
  assert.match(root.innerHTML, /An &lt;i&gt;BTC schicken/); assert.doesNotMatch(root.innerHTML, /<i>BTC/, 'Namen anderer Spieler werden entschärft');
  assert.deepEqual([n(/data-m="/g), n(/data-r="/g), n(/m09b-platz doppelt/g), n(/<i>×2<\/i>/g), n(/data-post="/g)], [2, 5, 1, 1, 1]);
  assert.match(root.innerHTML, /karte-02\.png/); assert.match(root.innerHTML, /Der Federweiße steigt mir um 70 Prozent in den Kopf\./, 'Vorschau: erstes eigenes Motiv, Christian, sein erster Spruch');
  assert.match(root.innerHTML, /von &lt;i&gt;BTC/);
  klick({ m: '6' }); klick({ r: '3' });
  assert.match(root.innerHTML, /Duschmarken sind was für Geringverdiener\./); assert.match(root.innerHTML, /Grüße von der Mosel, Viktor/);
  klick({ act: 'spruch' });
  assert.match(root.innerHTML, /Ungeschlagene Argumentationslogik: Die Mosel ist auch Wasser\./);
  klick({ act: 'senden' }); await warte();
  assert.ok(log.includes(`send:m09-karte:{"to":"${DU}","m":6,"r":3,"s":1}`) && log.includes('toast:Die Karte ist unterwegs.'));
  assert.match(root.innerHTML, /Heute ist schon eine Karte raus/); assert.doesNotMatch(root.innerHTML, /data-act="senden"/);
  klick({ act: 'senden' }); await warte();
  assert.equal(log.filter(x => x.startsWith('send')).length, 1);
  // Platz antippen: Missions-Motiv verrät nichts, Fang-Motiv nennt den Weg; mit Blanko-Karte einkleben
  const kanu = P.MOTIVE.find(x => x.mission === 'm09-kanu').i, mond = P.MOTIVE.find(x => x.name === 'Legendärer Mondschein').i;
  klick({ slot: String(kanu) }); await warte(); assert.equal(log.at(-1), 'popup:Fehlt noch');
  klick({ slot: String(mond) }); await warte(); assert.equal(log.at(-1), 'popup:Legendärer Mondschein'); assert.equal(st.mot[mond], '0');
  api.inv.add('postkarte');
  klick({ slot: String(mond) }); await warte();
  assert.deepEqual([st.mot[mond], api.inv.get('postkarte'), log.includes('toast:Eingeklebt: Legendärer Mondschein')], ['1', 0, true]);
  assert.match(root.innerHTML, /karte-29\.png/);
  klick({ post: '0' }); await warte(); assert.equal(log.at(-1), 'popup:Micha im Weinberg');
});

test('Einstieg im Event-Screen, Wrapped-Karte, nichts vor dem Start', () => {
  const save = fresh(), log = env(save);
  at('2027-08-31T12:00');
  assert.deepEqual([J.sections().filter(s => s.monat === 'm09-mosel'), EXT.wrapped(save).filter(c => c.id === 'm09-album')], [[], []]);
  J.tick(); assert.equal(save.jahr?.[M.id], undefined); // nur der eigene Teil: Systeme früherer Monate laufen im Takt weiter
  at('2027-09-02T12:00');
  assert.deepEqual(J.sections().filter(s => s.monat === 'm09-mosel'), [{ id: 'karten', title: 'Postkarten', face: 'hildegard', go: 'Album', done: false, text: '0 von 30 Motiven · Album 0 Punkte · heute noch keine Karte verschickt', monat: 'm09-mosel' }]);
  J.onSection('m09-mosel', 'karten'); assert.equal(log.at(-1), 'open:m09-mosel');
  assert.equal(typeof welt.system.screen.mount, 'function'); assert.equal(welt.system.screen.title, 'Postkarten');
  const st = J.apiFor(M).state; st.mot = '11' + '0'.repeat(28); st.von = '0100' + '0'.repeat(26); st.raus = 4;
  at('2027-12-28T12:00');
  assert.deepEqual(EXT.wrapped(save).filter(c => c.id === 'm09-album'), [{ id: 'm09-album', label: 'Postkarten-Album', value: 3, unit: 'Punkte', note: '4 Karten verschickt, 1 Motive bekommen.', face: 'hildegard' }]);
  assert.deepEqual(EXT.wrapped(fresh()).filter(c => c.id === 'm09-album').map(c => c.value), [0], 'auch ohne Stand eine Karte mit 0');
  setClock(null);
});
