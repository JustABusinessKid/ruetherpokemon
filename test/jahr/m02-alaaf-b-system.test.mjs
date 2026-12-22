// Alaaf & Ahoi, Agent B: das System „Die Session“. Spielstand (auch kaputte Stände), Kölschkranz, Krawatten-Minispiel, Büttenrede,
// Aschermittwoch, „Stefan ruft“, Moshes Kamelle-Code, Kölsch-Zähler in der Online-Welt über signierte Nachrichten und die echte Zusammenführung.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS } from '../../js/data.js';
import { emptySaveV3, catchReward, migrate } from '../../js/progress.js';
import { emptyState, loadState, merge, clean as cleanMsg, validate, newKeyJwk, signerFromJwk, makeMessage, toAppState } from '../../js/online-merge.js';
import { clean, koelsch, KRANZ, RUF, FISCH_SATS, CODE, BUETT } from '../../js/jahr/m02-alaaf/b/system.js';
import { KRAWATTE, periode, zone, pendel, wer, neuesSpiel, schnipp, uhr, lohn } from '../../js/jahr/m02-alaaf/b/krawatte.js';

const M = J.monat('m02-alaaf');
const at = s => setClock(new Date(s));
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
// Umgebung wie die App sie setzt; antwort = was das nächste Popup liefert (Index des Knopfs)
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async o => { log.push(`popup:${o.title}`); return log.antwort ?? null; }, sfx: n => log.push(`sfx:${n}`), haptic: () => {}, xp: () => {},
    open: id => log.push(`open:${id}`), back: () => log.push('back'), busy: () => false, online: null, pos: () => ({ lat: 51, lon: 7, real: true }), ...extra });
  return log;
}
const sys = save => save.jahr?.['m02-alaaf']?.sys;
const ruhe = () => new Promise(r => setTimeout(r, 0));

test('Spielstand: frischer Stand, Grenzen, kaputte und bearbeitete Stände, übersteht Speichern und Laden', () => {
  const leer = { koelsch: 0, kranz: 0, kranzAt: 0, kraenze: 0, krawatte: 0, buette: false, kater: false, fisch: false, sturz: false, rufZ: 0, zusagen: 0 };
  for (const x of [null, undefined, 'x', 5, [], {}, { koelsch: 'viel', kranz: NaN, buette: 'ja', sturz: 1 }]) assert.deepEqual(clean(x), leer);
  assert.deepEqual(clean({ koelsch: 1e9, kranz: 99, kranzAt: -5, kraenze: 3.9, krawatte: 50, buette: true, kater: true, fisch: true, sturz: true, rufZ: 7, zusagen: 2, fremd: 1 }),
    { koelsch: 99_999, kranz: 10, kranzAt: 0, kraenze: 3, krawatte: 11, buette: true, kater: true, fisch: true, sturz: true, rufZ: 7, zusagen: 2 });
  const save = fresh(); env(save);
  at('2027-02-02T12:00');
  J.emit('stop', { id: 's1' }); J.emit('stop', { id: 's2' });
  const back = migrate(JSON.parse(JSON.stringify(save)));
  const { kranzAt, ...rest } = back.jahr['m02-alaaf'].sys;
  assert.deepEqual({ ...rest, kranzAt: 0 }, { ...leer, koelsch: 2, kranz: 2 });
  assert.ok(Math.abs(kranzAt - new Date('2027-02-02T12:00')) < 5000, 'Zeitpunkt des letzten Kölsch (die Event-Uhr läuft weiter)');
  const kaputt = JSON.parse(JSON.stringify(save));
  kaputt.jahr['m02-alaaf'].sys = { koelsch: [], kranz: -3, sturz: 'ja' };
  assert.deepEqual(migrate(kaputt).jahr['m02-alaaf'].sys, leer);
  for (const bad of ['x', 7, [], null]) assert.doesNotThrow(() => migrate({ ...JSON.parse(JSON.stringify(save)), jahr: { 'm02-alaaf': { sys: bad } } }));
});

test('Kölschkranz: jedes weitere Kölsch bringt mehr Sats, ab dem fünften wackelt die Karte, das elfte leert den Kranz, nach einer Stunde räumt der Köbes ab', () => {
  const st = clean(null), t0 = 1_000_000;
  const kranz = Array.from({ length: 11 }, (_, i) => koelsch(st, t0 + i * 300_000));
  assert.deepEqual(kranz.map(k => k.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  assert.deepEqual(kranz.map(k => k.bonus), [0, 11, 22, 33, 44, 55, 66, 77, 88, 99, 110]);
  assert.deepEqual(kranz.map(k => k.wackelt), [false, false, false, false, true, true, true, true, true, true, true]);
  assert.deepEqual(kranz.map(k => k.voll), [...Array(10).fill(false), true]);
  assert.deepEqual({ koelsch: st.koelsch, kranz: st.kranz, kraenze: st.kraenze }, { koelsch: 11, kranz: 0, kraenze: 1 });
  koelsch(st, t0); koelsch(st, t0 + 1000);
  assert.equal(koelsch(st, t0 + 1000 + KRANZ.ms).n, 3, 'genau eine Stunde Pause geht noch');
  assert.deepEqual(koelsch(st, t0 + 2000 + 2 * KRANZ.ms), { n: 1, bonus: 0, wackelt: false, voll: false }, 'länger: neuer Kranz');
  assert.deepEqual({ koelsch: st.koelsch, kranz: st.kranz, kraenze: st.kraenze }, { koelsch: 15, kranz: 1, kraenze: 1 });
});

test('Kölsch-Bude im Spiel: nur im Karneval, Sats und Strüßjer kommen an, danach zählt kein Stop mehr', () => {
  const save = fresh(), log = env(save);
  at('2027-01-31T20:00'); J.emit('stop', { id: 'a' });
  assert.equal(save.jahr, undefined, 'vor dem 1.2. passiert nichts');
  at('2027-02-01T10:00');
  const coins = save.items.supercoin || 0;
  for (let i = 0; i < 11; i++) { at(`2027-02-01T10:${String(i * 5).padStart(2, '0')}`); J.emit('stop', { id: `s${i}` }); }
  assert.equal(save.sats, 10_000 + 605, '0 + 11 + 22 + … + 110');
  assert.equal(save.items.supercoin, coins + 1, 'voller Kranz: ein Strüßjer');
  assert.deepEqual({ koelsch: sys(save).koelsch, kranz: sys(save).kranz, kraenze: sys(save).kraenze }, { koelsch: 11, kranz: 0, kraenze: 1 });
  assert.deepEqual(log.filter(x => x.startsWith('toast')).slice(0, 2), ['toast:Der Köbes stellt dir ein Kölsch hin. Ungefragt.', 'toast:Der Köbes stellt nach: 2. Kölsch, +11 Sats.']);
  assert.equal(log.at(-1), 'toast:Kranz leer! Das elfte Kölsch: +110 Sats und ein Strüßjer.');
  for (const tag of ['2027-02-10T10:00', '2027-02-15T10:00', '2027-03-05T10:00']) { at(tag); J.emit('stop', { id: 'x' }); }
  assert.deepEqual([sys(save).koelsch, save.sats], [11, 10_605], 'Aschermittwoch, Ostsee, danach: keine Kölsch-Bude');
  assert.deepEqual(J.syncFields(), { koelsch: 11 });
});

test('Krawatten abschneiden: Pendel und Zone werden je Krawatte knapper, Treffer in der Mitte, elf Krawatten, drei Fehlschnitte, 45 Sekunden, Lohn nur über dem Bestwert', () => {
  assert.deepEqual([periode(0), periode(5), periode(10), periode(40)], [1800, 1400, 1000, 1000]);
  assert.ok(zone(0) > zone(5) && zone(5) > zone(10) && zone(10) >= 0.26);
  assert.deepEqual([pendel(0, 0), Math.round(pendel(0, 450) * 100), Math.round(pendel(0, 1350) * 100)], [0, 100, -100]);
  // alle elf: immer genau im Durchgang durch die Mitte (halbe Periode), Hildegard und Ramona wechseln sich ab
  let s = neuesSpiel(), t = 0; const dran = [];
  while (!s.over) { t += periode(s.ab) / 2; const k = s.ab; t = Math.ceil(t / (periode(k) / 2)) * (periode(k) / 2); dran.push(schnipp(s, t)); }
  assert.deepEqual({ ab: s.ab, fehl: s.fehl, grund: s.grund, n: dran.length }, { ab: 11, fehl: 0, grund: 'alle', n: 11 });
  assert.ok(dran.every(r => r.hit) && t < KRAWATTE.ms, `elf Krawatten gehen in die Zeit: ${t} ms`);
  assert.deepEqual(dran.map(r => r.wer).slice(0, 4), ['hildegard', 'ramona', 'hildegard', 'ramona']);
  assert.equal(schnipp(s, t + 10), null, 'danach ist Schluss');
  // drei Fehlschnitte am Umkehrpunkt: die Scheren sind stumpf
  s = neuesSpiel();
  assert.deepEqual([schnipp(s, 450), schnipp(s, 450), schnipp(s, 1350)].map(r => r.hit), [false, false, false]);
  assert.deepEqual({ ab: s.ab, fehl: s.fehl, over: s.over, grund: s.grund }, { ab: 0, fehl: 3, over: true, grund: 'stumpf' });
  // Rand der Zone
  s = neuesSpiel();
  const rand = Math.asin(zone(0)) / (2 * Math.PI) * periode(0);
  assert.deepEqual([schnipp(s, rand - 5).hit, wer(s)], [true, 'ramona']);
  assert.equal(schnipp(s, Math.asin(zone(1)) / (2 * Math.PI) * periode(1) + 25).hit, false, 'knapp daneben');
  // Zeit
  s = neuesSpiel(); schnipp(s, 0);
  assert.deepEqual([uhr(s, KRAWATTE.ms - 1), uhr(s, KRAWATTE.ms), s.grund, schnipp(s, KRAWATTE.ms + 5)], [false, true, 'zeit', null]);
  assert.deepEqual([lohn(0, 4), lohn(4, 4), lohn(4, 3), lohn(4, 11), lohn(0, 11)], [444, 0, 0, 777, 1221]);
});

test('Einstiege im Event-Screen nach Datum: Kölschkranz ab 1.2., Krawatten ab Weiberfastnacht, Büttenrede ab der Sitzung, Aschermittwoch, danach nichts', () => {
  const save = fresh(); env(save);
  const ids = () => J.sections().filter(s => s.monat === 'm02-alaaf').map(s => s.id);
  at('2027-01-31T23:59'); assert.deepEqual(ids(), []);
  at('2027-02-01T00:00'); assert.deepEqual(ids(), ['kranz']);
  at('2027-02-03T23:59'); assert.deepEqual(ids(), ['kranz']);
  at('2027-02-04T00:00'); assert.deepEqual(ids(), ['kranz', 'krawatte']);
  at('2027-02-06T00:00'); assert.deepEqual(ids(), ['kranz', 'krawatte', 'buette']);
  at('2027-02-09T23:59'); assert.deepEqual(ids(), ['kranz', 'krawatte', 'buette']);
  at('2027-02-10T00:00'); assert.deepEqual(ids(), ['kater']);
  at('2027-02-11T00:00'); assert.deepEqual(ids(), []);
  at('2027-02-05T12:00');
  const log = env(save);
  J.onSection('m02-alaaf', 'krawatte');
  assert.deepEqual(log, ['open:m02-alaaf'], 'das Minispiel läuft im Screen des Systems');
  J.onSection('m02-alaaf', 'kranz');
  assert.equal(log.at(-1), 'popup:Kölschkranz');
  J.apiFor(M).state.krawatte = 11;
  assert.deepEqual(J.sections().find(s => s.id === 'krawatte'), { id: 'krawatte', title: 'Weiberfastnacht: Krawatten abschneiden', face: 'hildegard', go: 'Schnippeln', done: true, text: 'Bestwert: 11 von 11 Krawatten.', monat: 'm02-alaaf' });
  assert.equal(typeof M.b.system.screen.mount, 'function');
});

// Attrappe eines DOM-Elements: gerade genug, damit mount/show und die Klick-Handler des Screens durchlaufen (ohne Browser)
function attrappe() {
  const e = { kinder: {}, hidden: false, textContent: '', offsetWidth: 0, dataset: {}, html: '', horcht: {}, style: { transform: '', setProperty() {} }, classList: { add() {}, remove() {}, toggle() {} },
    set innerHTML(v) { this.html = v; }, get innerHTML() { return this.html; }, get firstChild() { return this.querySelector('erstes'); }, get lastChild() { return this.querySelector('letztes'); },
    querySelector(q) { return (this.kinder[q] ||= attrappe()); }, querySelectorAll: () => [], addEventListener(t, f) { this.horcht[t] = f; } };
  return e;
}

test('Screen des Systems (mit DOM-Attrappe): Krawatten-Spiel von „Los“ bis zur Auszahlung, an Aschermittwoch Kater-Bildschirm und Fischessen', () => {
  const save = fresh(), log = env(save), api = J.apiFor(M), scr = M.b.system.screen, el = attrappe();
  globalThis.requestAnimationFrame = () => 0; globalThis.cancelAnimationFrame = () => {};
  at('2027-02-04T12:00');
  scr.mount(el, api); scr.show(api);
  const kw = el.firstChild, kater = el.lastChild, go = kw.querySelector('.m02b-kw-go'), klick = () => go.horcht.click();
  assert.deepEqual([kw.hidden, kater.hidden, go.textContent], [false, true, 'Los']);
  assert.match(kw.html, /sprites\/christian\.png[\s\S]*sprites\/hildegard\.png[\s\S]*sprites\/ramona\.png/, 'die echten Gesichter');
  klick();
  assert.equal(go.textContent, 'Schnipp!');
  for (let i = 0; i < KRAWATTE.n; i++) klick(); // sofort nach dem Start hängt die Krawatte in der Mitte: elf Treffer
  assert.deepEqual([sys(save).krawatte, save.sats, go.textContent], [11, 10_000 + 1221, 'Nochmal']);
  assert.ok(log.includes('toast:Weiberfastnacht: 11 Krawatten, +1.221 Sats'));
  klick(); for (let i = 0; i < KRAWATTE.n; i++) klick();
  assert.equal(save.sats, 11_221, 'Wiederholen zahlt nichts mehr');
  at('2027-02-10T12:00');
  scr.show(api);
  assert.deepEqual([kw.hidden, kater.hidden], [true, false]);
  assert.match(kater.html, /Aschermittwoch[\s\S]*Kein Dosenbier bis Ostern[\s\S]*Zum Fischessen/);
  for (const id of ['christian', 'hildegard', 'micha', 'viktor', 'ramona']) assert.ok(kater.html.includes(`sprites/${id}.png`), id);
  const tipp = () => kater.horcht.click({ target: { closest: () => true } });
  kater.horcht.click({ target: { closest: () => null } });
  assert.equal(sys(save).fisch, false, 'daneben getippt');
  tipp();
  assert.deepEqual([sys(save).fisch, save.sats], [true, 11_221 + FISCH_SATS]);
  assert.match(kater.html, /Hering[\s\S]*Zurück/);
  tipp();
  assert.deepEqual([save.sats, log.at(-1)], [11_721, 'back'], 'das Fischessen gibt es einmal, danach geht es zurück');
  delete globalThis.requestAnimationFrame; delete globalThis.cancelAnimationFrame;
});

test('Sitzung: die Büttenrede ist nur ein Gag mit Tusch, keine Wertung, keine Belohnung', async () => {
  const save = fresh(), log = env(save);
  at('2027-02-06T19:00');
  assert.equal(J.sections().find(s => s.id === 'buette').done, false);
  const sats = save.sats;
  J.onSection('m02-alaaf', 'buette');
  for (let i = 0; i < 20; i++) await ruhe();
  assert.equal(log.filter(x => x === 'popup:Büttenrede').length, BUETT.length + 1);
  assert.equal(log.filter(x => x === 'sfx:win').length, BUETT.length, 'nach jeder Pointe ein Tusch');
  assert.deepEqual([sys(save).buette, save.sats, J.sections().find(s => s.id === 'buette').done], [true, sats, true]);
  assert.equal(BUETT.some(t => /Stefan/.test(t)), false);
});

test('Aschermittwoch: der Kater-Bildschirm öffnet sich genau einmal; der Stand bleibt unberührt, solange nichts zu tun ist', () => {
  const save = fresh(), log = env(save);
  at('2027-02-09T23:59'); J.tick();
  assert.deepEqual([log, save.jahr], [[], undefined]);
  at('2027-02-10T08:00'); J.tick(); J.tick();
  assert.deepEqual(log, ['save', 'open:m02-alaaf']);
  assert.deepEqual([sys(save).kater, sys(save).fisch], [true, false]);
  assert.equal(FISCH_SATS, 500);
  assert.equal(J.sections().find(s => s.id === 'kater').go, 'Zum Fischessen');
  const spaeter = fresh(); env(spaeter);
  for (const tag of ['2027-02-11T08:00', '2027-06-01T08:00', '2028-02-10T08:00']) { at(tag); J.tick(); }
  assert.equal(spaeter.jahr?.['m02-alaaf'], undefined, 'nach dem Aschermittwoch 2027 kommt kein Kater mehr');
});

test('Stefan ruft „Heute Abend Küstenbengel?“: ab 11.2. dauerhaft nach jeder dritten Mission, höchstens einmal am Tag; Ja bringt Sats, Nein nichts', async () => {
  const save = fresh(), log = env(save);
  const mission = () => J.emit('quest', { id: 'camping', result: 'success', first: false, summary: {} });
  at('2027-02-09T20:00'); mission(); mission(); mission(); J.tick();
  assert.deepEqual([log.filter(x => x.startsWith('popup')), sys(save)?.rufZ], [[], undefined], 'vor der Ostsee-Kur ruft er nicht');
  at('2027-02-11T10:00'); mission(); mission(); J.tick();
  assert.deepEqual(log.filter(x => x.startsWith('popup')), []);
  mission(); log.antwort = 0; J.tick(); await ruhe();
  assert.deepEqual(log.filter(x => x.startsWith('popup')), ['popup:Stefan ruft']);
  assert.deepEqual([save.sats, sys(save).zusagen, sys(save).rufZ], [10_000 + RUF.sats, 1, 3]);
  assert.ok(log.some(x => x.startsWith('toast:Stefan: „Stark.')));
  J.tick(); await ruhe();
  assert.equal(log.filter(x => x === 'popup:Stefan ruft').length, 1, 'fragt nur einmal');
  mission(); mission(); mission(); J.tick(); await ruhe();
  assert.equal(log.filter(x => x === 'popup:Stefan ruft').length, 1, 'am selben Tag nicht noch einmal');
  at('2028-07-01T10:00'); mission(); mission(); mission(); log.antwort = 1; J.tick(); await ruhe();
  assert.equal(log.filter(x => x === 'popup:Stefan ruft').length, 2, 'bleibt dauerhaft');
  assert.deepEqual([save.sats, sys(save).zusagen], [10_000 + RUF.sats, 1], 'abgelehnt: nichts');
  assert.equal(log.at(-2), 'toast:Stefan: „Schade. Dann nehm ich deine Portion mit.“');
});

test('Moshe verkauft „Der Kamelle-Code“: im Shop und als Händler auf der Karte, kostet Sats, bringt nichts, nur einmal, nur im Karneval', async () => {
  const save = fresh(), log = env(save);
  at('2027-01-31T12:00'); assert.deepEqual(EXT.shop(save).filter(i => i.jahr === M.id), []); // am 31.1. steht noch der Artikel des Januars im Shop
  at('2027-02-03T12:00');
  const item = EXT.shop(save)[0];
  assert.deepEqual({ id: item.id, name: item.name, cost: item.cost, owned: item.owned, off: item.off }, { id: 'm02-kamellecode', name: 'Der Kamelle-Code', cost: 1111, owned: '', off: undefined });
  assert.deepEqual(EXT.band(), { face: 'moshe', title: 'Der Kamelle-Code', text: 'Nur in dieser Session: Moshes Karnevals-Kurs. Nur noch elf Plätze.' });
  const vorher = JSON.stringify([save.box, save.items, save.team]);
  assert.deepEqual(J.buyShop(save, CODE.id, 1), { ok: true, cost: 1111, text: 'Danke für Ihren Einkauf. Modul 1 startet am 11.11. Alle anderen auch.' });
  assert.deepEqual([save.sats, save.jahr['m02-alaaf'].inv.kamellecode, JSON.stringify([save.box, save.items, save.team])], [8889, 1, vorher], 'bringt nichts');
  assert.deepEqual([EXT.shop(save)[0].off, EXT.shop(save)[0].owned], ['Gebucht', 'Gebucht. Modul 1 startet am 11.11.']);
  assert.equal(J.buyShop(save, CODE.id, 1).ok, false, 'nur einmal');
  // der Händler auf der Karte
  const karte = fresh(), klog = env(karte);
  const moshe = () => J.deco({ lat: 51, lon: 7 }).find(d => d.id === 'm02-moshe');
  assert.deepEqual([moshe().tap, moshe().jahr], [true, 'm02-alaaf']);
  klog.antwort = 1; J.decoTap(moshe()); await ruhe();
  assert.equal(karte.sats, 10_000, 'kein Interesse: nichts');
  klog.antwort = 0; karte.sats = 500; J.decoTap(moshe()); await ruhe();
  assert.deepEqual([karte.sats, karte.jahr['m02-alaaf'].inv.kamellecode], [500, undefined], 'zu wenig Sats');
  karte.sats = 2000; J.decoTap(moshe()); await ruhe();
  assert.deepEqual([karte.sats, karte.jahr['m02-alaaf'].inv.kamellecode], [889, 1]);
  J.decoTap(moshe()); await ruhe();
  assert.deepEqual([karte.sats, klog.filter(x => x === 'popup:Der Kamelle-Code').length], [889, 3], 'wer gebucht hat, wird nicht noch einmal gefragt');
  at('2027-02-10T12:00'); assert.deepEqual([EXT.shop(save), EXT.band(), J.deco({ lat: 51, lon: 7 })], [[], null, []]);
  setClock(null);
});

test('Online-Welt: der Kölsch-Zähler reist als sync-Feld über signierte Nachrichten durch die echte Zusammenführung in die Rangliste', async () => {
  const SYNC = { nickname: 'Adolf', avatar: 'micha', sats: 5, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 9, leader: null };
  assert.deepEqual(cleanMsg('sync', { ...SYNC, x: { koelsch: 12.7, fremd: 9 } }).x, { koelsch: 12 });
  for (const bad of [0, -3, 'viel', null, NaN, {}]) assert.equal('x' in cleanMsg('sync', { ...SYNC, x: { koelsch: bad } }), false, `Müll ${JSON.stringify(bad)} kommt nicht an`);
  assert.deepEqual(cleanMsg('sync', { ...SYNC, x: { koelsch: 1e12 } }).x, { koelsch: 99_999 });
  assert.deepEqual(Object.keys(M.b.online.kinds), [], 'der Februar braucht keine eigene Nachrichtenart: kein zusätzliches ntfy-Kontingent');
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk()), t0 = Date.now() - 86_400_000;
  const msg = (s, d, t) => makeMessage(s, 'sync', cleanMsg('sync', d), t);
  const msgs = [await msg(sa, { ...SYNC, x: { koelsch: 7 } }, t0), await msg(sb, { ...SYNC, nickname: 'BTC' }, t0 + 1), await msg(sa, { ...SYNC, x: { koelsch: 23 } }, t0 + 2)];
  for (const m of msgs) assert.ok(await validate(m));
  assert.equal(await validate({ ...msgs[2], d: { ...msgs[2].d, x: { koelsch: 999 } } }), null, 'veränderte Nachricht fällt durch');
  const items = msgs.map((m, i) => ({ time: 100 + i, msg: m }));
  const s = merge(emptyState(), items);
  const rang = toAppState(s, Date.now(), { id: sb.id }).leaderboard;
  assert.equal(rang.find(p => p.nickname === 'Adolf').x.koelsch, 23, 'der neuere Stand gewinnt');
  assert.equal(rang.find(p => p.nickname === 'BTC').x, undefined);
  assert.deepEqual(merge(s, items), s, 'noch einmal zusammenführen ändert nichts');
  assert.deepEqual(loadState(JSON.parse(JSON.stringify(s))), s);
  at('2027-02-05T12:00');
  const zeile = EXT.board().map(f => f(rang.find(p => p.nickname === 'Adolf'))).filter(Boolean);
  assert.deepEqual(zeile, ['23 Kölsch']);
  assert.deepEqual(EXT.board().map(f => f({ x: {} })).filter(Boolean), []);
  const save = fresh(); env(save);
  assert.equal(J.syncFields(), undefined, 'ohne Kölsch kein Feld');
  setClock(null);
});
