// Rüther GO × Wall Street, Agent B: die drei Arenen in New York (jede Attacke, die Christian-Regel, Sieg und Niederlage mit der echten
// Kampf-Engine), Zeitfenster, Charter-Haunebu, Wall-Street-Rüther, Hot-Dog-Stände, Taxis, Ticker, Sprüche, Erfolg „Wolf gezähmt“.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT, skinClass } from '../../js/ext.js';
import { CONST, ARENAS, ARENA_BY_ID, BOSSES, RUETHERS, RUETHER_BY_ID, LINES, levelLabel, bossArt, pickLine } from '../../js/data.js';
import { emptySaveV3, catchReward, arenaWin, skinDex } from '../../js/progress.js';
import { makeFighter, makeBoss, createBattle, tick as fight, takenK, dodgeable } from '../../js/battle.js';
import { updateSpawns } from '../../js/spawn.js';
import { skinCls } from '../../js/xmas.js';

const M = J.monat('m01-wallstreet'), b = M.b;
const root = new URL('../../', import.meta.url), gibt = p => existsSync(fileURLToPath(new URL(p, root)));
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const F = (id, level = 5, rarity = 'normal') => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity, level });
const BOSS = ['m01-bulle', 'm01-wolf', 'm01-leerverkaeufer'], ARENEN = ['m01-statue', 'm01-parkett', 'm01-turm'];
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async o => { log.push(`popup:${o.title}`); return null; }, sfx: () => {}, haptic: () => {}, xp: () => {}, open: id => log.push(`open:${id}`), back: () => {},
    busy: () => false, online: null, pos: () => ({ lat: 51, lon: 7, real: true }), kurs: () => null, charter: id => { log.push(`charter:${id}`); return true; }, fx: { regen: () => {}, feuerwerk: () => {} }, ...extra });
  return log;
}
// Kampf ohne Eingaben bis zum ersten Einschlag der Attacke name: der Kampf in diesem Augenblick, der Treffer, die Ereignisse des Schritts
// fehlt = so viel Lebensenergie fehlt dem Boss vorher (Heilungen heilen nur, was fehlt)
function treffer(bossId, name, me = 'micha', fehlt = 0) {
  const s = createBattle({ team: [{ ...F(me, 20), btc: 5000, maxBtc: 5000 }], enemy: makeBoss(J.bossDef(bossId), 1), rng: rng(3), duration: 600_000 });
  s.enemy.btc -= fehlt;
  for (let t = 0; t < 120_000 && !s.over; t += 50) {
    const vor = s.team[0].btc, ev = fight(s, 50), hit = ev.find(e => e.type === 'enemyAttack' && e.attack.name === name);
    if (hit) return { s, hit, ev, vor };
  }
  return null;
}
const weiter = (s, ms, input = {}) => { const out = []; for (let t = 0; t < ms; t += 50) out.push(...fight(s, 50, input)); return out; };
// ganzer Kampf: spiel = tippen, kurz vor dem Einschlag ausweichen, Spezial-Attacken zünden
function kampf(bossId, level, team, spiel) {
  const s = createBattle({ team, enemy: makeBoss(J.bossDef(bossId), level), rng: rng(7), sats: 5000 }), seen = new Set();
  for (let i = 0; i < 4000 && !s.over; i++) {
    const w = s.enemy.warning, me = s.team[s.active], sp = me.attacks.findIndex(a => a.cost <= me.energy && !(a.once && me.used[a.name]));
    const input = spiel ? { taps: 1, dodge: !!w && w.dodgeable && !w.dodged && w.firesAt - s.time <= 250, special: sp >= 0 ? sp : null } : {};
    for (const e of fight(s, 50, input)) seen.add(e.type === 'enemyAttack' ? `atk:${e.attack.name}` : e.type);
  }
  return { s, seen };
}

test('Zeitfenster: vor dem 7.1. ist nichts da; im Januar drei Arenen über Event-Screen und Charter-Haunebu; danach bleiben sie als Haunebu-Ziele', () => {
  const save = fresh(); env(save);
  at('2027-01-06T23:59');
  assert.deepEqual([J.arenasNow().filter(a => a.jahr === M.id), J.charterZiele(), J.arenenMitOrt().filter(a => a.jahr === M.id), EXT.stop(), EXT.shop(save), J.deco({ lat: 51, lon: 7 }), J.sections()], [[], [], [], null, [], [], []]);
  assert.deepEqual([J.spawnRules().skins, J.look().ids.includes(M.id), J.look().news, EXT.achievements().filter(a => a.id.startsWith('m01-')), EXT.dexRows(save).filter(r => r.id === 'wallstreet'), EXT.board().length], [[], false, [], [], [], 0]);
  at('2027-01-07T00:00');
  assert.deepEqual(J.arenasNow().filter(a => a.jahr === M.id).map(a => a.id), ARENEN);
  assert.deepEqual(J.charterZiele().map(z => [z.id, z.arena, z.monat]), ARENEN.map(id => [id, id, M.id]), 'im Januar fliegt die Charter-Haunebu gratis zu allen drei');
  for (const z of J.charterZiele()) assert.ok(z.lat > 40.6 && z.lat < 40.9 && z.lon > -74.1 && z.lon < -73.9, `${z.name} liegt in New York`);
  assert.equal(J.apiFor(M).charter('m01-parkett'), true);
  at('2027-01-31T23:59');
  assert.equal(J.charterZiele().length, 3);
  at('2027-02-01T00:00');
  assert.deepEqual(J.charterZiele().filter(z => z.monat === M.id), [], 'nach dem Januar kein Charter mehr');
  assert.deepEqual(J.arenasNow().filter(a => a.jahr === M.id).map(a => a.id), ARENEN, 'die Arenen bleiben');
  assert.deepEqual(J.arenenMitOrt().filter(a => a.jahr === M.id).map(a => a.id), ARENEN, 'und sind Ziele der normalen Haunebu');
  at('2028-06-01T12:00'); assert.equal(J.arenasNow().filter(a => a.jahr === M.id).length, 3);
});

test('Arenen: 5 Level mit Namen, eigene Kulisse und Boss-Bild, zählen nicht für „alle Arenen“, Sprüche mit Rüther-Bezug', () => {
  const namen = { 'm01-statue': ['Bullen-Statue', 'Der Bulle', 'Allzeithoch'], 'm01-parkett': ['Börsenparkett', 'Der Wolf vom Parkett', 'Der Wolf persönlich'], 'm01-turm': ['Hedgefonds-Turm', 'Der Leerverkäufer', 'Dachterrasse'] };
  for (const id of ARENEN) {
    const a = ARENA_BY_ID[id];
    assert.deepEqual([a.name, BOSSES[a.boss].name, a.levels.length, a.extra, a.bleibt, a.charter, ARENAS.includes(a)], [namen[id][0], namen[id][1], 5, true, true, true, false]);
    assert.equal(levelLabel(a, 5), `Lv. 5 · ${namen[id][2]}`);
    assert.ok(gibt(a.bg) && gibt(bossArt(a.boss)));
    for (const kind of ['appear', 'fight', 'rage', 'defeat']) assert.ok(LINES[a.boss][kind].length, `${a.boss} ${kind}`);
    assert.match(Object.values(LINES[a.boss]).flat().join(' '), /Christian|Viktor|Hildegard|Micha|Ramona|PS3|70 Prozent/, `${a.boss}: Rüther-Bezug`);
  }
  assert.equal(levelLabel(ARENA_BY_ID['m01-parkett'], 3), 'Lv. 3 · Vice President');
  // Animationen aus Daten: schnelle Attacke höchstens 600 ms, Lade-Attacke höchstens 900 ms (sonst schlägt sie nach der Warnung ein)
  for (const id of BOSS) { const d = BOSSES[id]; assert.ok(d.fast.show.ms <= 600); for (const c of d.charged) if (c.show) assert.ok(c.show.ms <= 900 && gibt(c.show.src), c.name); }
});

test('Der Bulle: Hornstoß, Stampede (Betäubung), Bullenmarkt (Heilung), Rotes Tuch (Gift)', () => {
  const d = BOSSES['m01-bulle'];
  assert.deepEqual([d.fast.name, ...d.charged.map(c => c.name)], ['Hornstoß', 'Stampede', 'Bullenmarkt', 'Rotes Tuch']);
  let x = treffer('m01-bulle', 'Hornstoß');
  assert.deepEqual([x.hit.kind, x.hit.damage, x.vor - x.s.team[0].btc], ['fast', 16, 16]);
  x = treffer('m01-bulle', 'Stampede');
  assert.equal(x.hit.damage, 24);
  assert.deepEqual(x.ev.find(e => e.type === 'stun'), { type: 'stun', target: 'me', ms: 2000 });
  assert.ok(weiter(x.s, 50, { taps: 1 }).some(e => e.type === 'stunnedTap'), 'betäubt: Tippen geht nicht');
  assert.deepEqual(treffer('m01-bulle', 'Bullenmarkt', 'micha', 200).ev.find(e => e.type === 'heal'), { type: 'heal', target: 'enemy', amount: 50 });
  assert.equal(dodgeable(d.charged[1]), false, 'Heilung ist nicht abwehrbar');
  x = treffer('m01-bulle', 'Rotes Tuch');
  assert.deepEqual(x.ev.find(e => e.type === 'poisoned'), { type: 'poisoned', target: 'me', ms: 6000 });
  assert.deepEqual(weiter(x.s, 7000).filter(e => e.type === 'poison' && e.target === 'me').map(e => e.damage), [5, 5, 5, 5, 5, 5], 'Gift: 6 s lang 5 je Sekunde');
});

test('Der Wolf vom Parkett: Verkaufszettel, Penny-Stocks (Gift), Telefon-Pitch („am Telefon“), Champagnerdusche (Heilung)', () => {
  const d = BOSSES['m01-wolf'];
  assert.deepEqual([d.fast.name, ...d.charged.map(c => c.name)], ['Verkaufszettel', 'Penny-Stocks', 'Telefon-Pitch', 'Champagnerdusche']);
  let x = treffer('m01-wolf', 'Verkaufszettel');
  assert.deepEqual([x.hit.kind, x.hit.damage], ['fast', 15]);
  x = treffer('m01-wolf', 'Penny-Stocks');
  assert.deepEqual(x.ev.find(e => e.type === 'poisoned'), { type: 'poisoned', target: 'me', ms: 6000 });
  assert.deepEqual(weiter(x.s, 7000).filter(e => e.type === 'poison' && e.target === 'me').map(e => e.damage), [4, 4, 4, 4, 4, 4]);
  x = treffer('m01-wolf', 'Telefon-Pitch');
  assert.deepEqual(x.ev.find(e => e.type === 'stun'), { type: 'stun', target: 'me', ms: 2500 });
  assert.equal(d.charged[1].fx, 'phone', 'die Kampf-Ansicht zeigt bei fx phone „am Telefon“ statt „betäubt“ (js/battle-ui.js STUN_TEXT)');
  assert.match(readFileSync(new URL('js/battle-ui.js', root), 'utf8'), /STUN_TEXT = \{[^}]*phone: 'am Telefon'/);
  assert.deepEqual(treffer('m01-wolf', 'Champagnerdusche', 'micha', 300).ev.find(e => e.type === 'heal'), { type: 'heal', target: 'enemy', amount: 55 });
});

test('Der Leerverkäufer: Short-Order, Margin Call (großer Treffer), Insider-Info (Betäubung), Bailout (Heilung); gegen Christian doppelter Schaden', () => {
  const d = BOSSES['m01-leerverkaeufer'];
  assert.deepEqual([d.fast.name, ...d.charged.map(c => c.name)], ['Short-Order', 'Margin Call', 'Insider-Info', 'Bailout']);
  assert.equal(treffer('m01-leerverkaeufer', 'Short-Order').hit.damage, 17);
  const mc = treffer('m01-leerverkaeufer', 'Margin Call');
  assert.equal(mc.hit.damage, 48);
  assert.ok(BOSS.flatMap(id => [BOSSES[id].fast, ...BOSSES[id].charged]).every(a => a.damage <= 48), 'der größte Treffer aller drei Bosse');
  const x = treffer('m01-leerverkaeufer', 'Insider-Info');
  assert.deepEqual(x.ev.find(e => e.type === 'stun'), { type: 'stun', target: 'me', ms: 2200 });
  assert.deepEqual(treffer('m01-leerverkaeufer', 'Bailout', 'micha', 300).ev.find(e => e.type === 'heal'), { type: 'heal', target: 'enemy', amount: 60 });
  // „Christian geshortet“: jede seiner Attacken trifft Christian doppelt, die anderen normal; steht Christian hinten, gilt es nicht
  for (const name of ['Short-Order', 'Margin Call', 'Insider-Info']) {
    const normal = treffer('m01-leerverkaeufer', name, 'micha').hit.damage, chr = treffer('m01-leerverkaeufer', name, 'christian').hit.damage;
    assert.equal(chr, normal * 2, `${name} gegen Christian`);
  }
  const duo = createBattle({ team: [F('micha'), F('christian')], enemy: makeBoss(J.bossDef('m01-leerverkaeufer'), 1) });
  assert.deepEqual([takenK(duo, duo.team[0]), takenK(duo, duo.team[1])], [1, 2]);
  for (const id of ['m01-bulle', 'm01-wolf']) assert.equal(takenK(createBattle({ team: [F('christian')], enemy: makeBoss(J.bossDef(id), 1) }), F('christian')), 1, `${id} hat keine Christian-Regel`);
});

test('Ausweichen rettet vor Betäubung und Gift; Schaden und HP wachsen mit dem Arena-Level', () => {
  for (const [id, name, art] of [['m01-bulle', 'Stampede', 'stun'], ['m01-bulle', 'Rotes Tuch', 'poisoned'], ['m01-wolf', 'Penny-Stocks', 'poisoned'], ['m01-wolf', 'Telefon-Pitch', 'stun'], ['m01-leerverkaeufer', 'Insider-Info', 'stun']]) {
    const s = createBattle({ team: [{ ...F('micha', 20), btc: 5000, maxBtc: 5000 }], enemy: makeBoss(J.bossDef(id), 1), rng: rng(3), duration: 600_000 });
    let kam = false, traf = false;
    for (let t = 0; t < 60_000 && !kam; t += 50) {
      const w = s.enemy.warning, ev = fight(s, 50, { dodge: !!w && w.attack.name === name && !w.dodged });
      kam = ev.some(e => e.type === 'enemyAttack' && e.attack.name === name && e.dodged); traf ||= ev.some(e => e.type === art && e.target === 'me');
    }
    assert.deepEqual([kam, traf], [true, false], `${name} ausgewichen: kein ${art}`);
  }
  for (const id of BOSS) {
    const l1 = makeBoss(BOSSES[id], 1), l5 = makeBoss(BOSSES[id], 5);
    assert.deepEqual([l5.btc, l5.fast.damage], [l1.btc * 2, l1.fast.damage * 2], `${id} auf Lv. 5 doppelt so stark`);
  }
  assert.deepEqual(BOSS.map(id => BOSSES[id].btc), [560, 680, 760]);
});

test('Jeder Boss kämpft bis zum Sieg (auf Lv. 1 und Lv. 5) und bis zur Niederlage; im Kampf kommt jede seiner Attacken vor', () => {
  const stark = () => ['christian', 'micha', 'ramona'].map(id => F(id, 20, 'legendaer'));
  for (const id of BOSS) {
    const d = BOSSES[id];
    for (const level of [1, 5]) {
      const { s } = kampf(id, level, stark(), true);
      assert.deepEqual([s.over, s.won, s.reason], [true, true, 'ko'], `${id} Lv. ${level}: ein starkes Team gewinnt`);
    }
    // schwaches Team, das nur zusieht: verliert; dabei zeigt der Boss alle Attacken
    const { s, seen } = kampf(id, 3, [{ ...F('viktor', 1), btc: 900, maxBtc: 900 }], false);
    assert.deepEqual([s.over, s.won], [true, false], `${id}: Niederlage`);
    for (const a of [d.fast, ...d.charged]) assert.ok(seen.has(`atk:${a.name}`), `${id}: ${a.name} kam vor`);
    // Wut-Phase bei halber Lebensenergie
    const w = kampf(id, 1, [F('micha', 12), F('hildegard', 12), F('ramona', 12)], true);
    assert.ok(w.seen.has('rage'), `${id}: Wut-Phase`);
  }
  // wer nie ausweicht, verliert auf Lv. 5 auch mit einem ordentlichen Team gegen den Leerverkäufer: kein Selbstläufer
  const s = createBattle({ team: ['christian', 'hildegard', 'viktor'].map(id => F(id, 8, 'selten')), enemy: makeBoss(J.bossDef('m01-leerverkaeufer'), 5), rng: rng(5) });
  for (let i = 0; i < 4000 && !s.over; i++) fight(s, 50, { taps: 1 });
  assert.equal(s.won, false);
});

test('Erfolg „Wolf gezähmt“: erst wenn alle drei Arenen in New York gemeistert sind; die erste Meisterung bleibt ohne Sonderpreis', () => {
  const save = fresh(); env(save);
  at('2027-01-20T12:00');
  assert.deepEqual(EXT.achievements().filter(a => a.id.startsWith('m01-')).map(a => [a.id, a.name]), [['m01-glocke', 'Die Glocke'], ['m01-wolf', 'Wolf gezähmt'], ['m01-short', 'Gegen Viktor gewettet'], ['m01-credits', 'Unlimited Credits']]);
  for (const id of ARENEN.slice(0, 2)) for (let lv = 1; lv <= CONST.ARENA_LEVELS; lv++) arenaWin(save, id, save.box[0].uid);
  assert.deepEqual(J.checkAchievements(save, 5).map(a => a.id), []);
  for (let lv = 1; lv <= 4; lv++) arenaWin(save, 'm01-turm', save.box[0].uid);
  assert.deepEqual([save.arenaLevels['m01-turm'], J.checkAchievements(save, 6).length], [5, 0], 'Lv. 5 erreicht, aber noch nicht besiegt');
  arenaWin(save, 'm01-turm', save.box[0].uid);
  assert.deepEqual(J.checkAchievements(save, 7).map(a => a.id), ['m01-wolf']);
  assert.deepEqual(J.arenaWon(save, ARENA_BY_ID['m01-turm'], { level: 5, mastered: true, first: true }), []);
  at('2027-09-01T12:00');
  const spaet = fresh(); env(spaet);
  for (const id of ARENEN) for (let lv = 1; lv <= CONST.ARENA_LEVELS; lv++) arenaWin(spaet, id, spaet.box[0].uid);
  assert.deepEqual(J.checkAchievements(spaet, 8).map(a => a.id), ['m01-wolf'], 'auch nach dem Januar noch zu holen');
});

test('Wall-Street-Rüther: 25 % der Spawns im Januar, Overlay-Klasse über dem echten Gesicht, eigene Dex-Zeile, bleibt nach dem Fenster', () => {
  const save = fresh(); env(save);
  const anteil = () => { const R = J.spawnRules(); let n = 0, all = 0; for (let k = 0; k < 80; k++) for (const s of updateSpawns({ spawns: [], player: { lat: 51.3, lon: 7.4 }, arenas: [], ruethers: RUETHERS, now: 1, rng: rng(k + 1), festive: 0, skins: R.skins, weights: R.weights })) { all++; if (s.skin === 'wallstreet') n++; } return n / all; };
  at('2027-01-10T12:00');
  assert.deepEqual(J.spawnRules().skins, [{ id: 'wallstreet', share: 0.25 }]);
  const a = anteil();
  assert.ok(a > 0.18 && a < 0.32, `rund 25 %: ${a}`);
  assert.deepEqual(EXT.dexRows(save).filter(r => r.id === 'wallstreet').map(r => [r.name, r.has]), [['Wall Street', []]], 'eigene Dex-Zeile im Fenster');
  catchReward(save, 'viktor', 'episch', 5, 'wallstreet');
  assert.deepEqual([save.box.at(-1).skin, skinCls(save.box.at(-1)), skinDex(save, 'wallstreet')], ['wallstreet', ' x-skin x-wallstreet x-wallstreet-viktor', ['viktor']]);
  assert.equal(skinClass('wallstreet', 'ramona'), ' x-skin x-wallstreet x-wallstreet-ramona', 'alle fünf können Wall-Street-Rüther sein');
  // Kapitel-Belohnung von A: ein Wall-Street-Rüther in Episch
  assert.deepEqual(J.applyReward(save, M, { ruether: { rarity: 'episch', skin: 'wallstreet', id: 'micha' } }), ['Onkel Micha (Episch, Wall Street)']);
  at('2027-02-01T12:00');
  assert.equal(anteil(), 0, 'nach dem Januar keine neuen');
  assert.deepEqual(EXT.dexRows(save).filter(r => r.id === 'wallstreet').map(r => r.has), [['micha', 'viktor']], 'die Dex-Zeile bleibt');
  // das Overlay ersetzt nie das Gesicht: Die CSS legt nur das Bild über den Rahmen und schiebt es unter das Kinn
  const css = readFileSync(new URL('css/jahr/m01-wallstreet-b.css', root), 'utf8');
  assert.match(css, /\.x-wallstreet::before \{ background-image: url\(\.\.\/\.\.\/art\/jahr\/m01-wallstreet\/b\/skin-wallstreet\.png\); \}/);
  assert.ok(gibt('art/jahr/m01-wallstreet/b/skin-wallstreet.png'));
});

test('Deko im Januar: Hot-Dog-Stände statt Dosenbier-Stops, gelbe Taxis auf der Karte, Banner „New York“, Sprüche; danach wieder weg', () => {
  const save = fresh(); env(save);
  at('2027-01-12T10:00');
  const stop = EXT.stop();
  assert.deepEqual([stop.name, stop.cooling, gibt(stop.icon), stop.say.length >= 5, stop.fee, stop.mult], ['Hot-Dog-Stand', 'Die Würstchen ziehen noch.', true, true, undefined, undefined]);
  const taxis = J.deco({ lat: 51.3440, lon: 7.4877 });
  assert.deepEqual(taxis.map(d => [d.id, !!d.tap, d.jahr, /taxi\.png/.test(d.html)]), [0, 1, 2, 3].map(i => [`m01-taxi${i}`, false, M.id, true]));
  for (const d of taxis) assert.ok(J.meter({ lat: 51.3440, lon: 7.4877 }, d) < 700, 'in Sichtweite');
  assert.deepEqual(J.deco({ lat: 51.3441, lon: 7.4879 }).map(d => [d.lat, d.lon]), taxis.map(d => [d.lat, d.lon]), 'ein paar Schritte weiter stehen sie am selben Platz');
  assert.deepEqual([J.deco(null), b.deco(J.zeit(M), { lat: NaN, lon: 7 })], [[], []]);
  assert.ok(gibt('art/jahr/m01-wallstreet/b/taxi.png') && gibt('art/jahr/m01-wallstreet/b/fackel.png'));
  assert.deepEqual(b.banner(J.zeit(M)), { title: 'New York', face: 'viktor' });
  const said = new Set(); J.look(); for (let i = 0; i < 300; i++) said.add(pickLine('viktor', 'appear'));
  assert.ok(said.has('Diesmal geh ich rein. Nicht nur davor.') && said.has('Deutsche Bank ist kein Geringverdiener.'), 'New-York-Sprüche mischen sich unter die alten');
  at('2027-01-31T09:00');
  assert.equal(b.banner(J.zeit(M)).line, 'Heute läutet Viktor die Glocke.');
  at('2027-02-01T00:00');
  // ab dem 1.2. läuft der Februar mit Kölsch-Buden und eigener Deko: weg sein muss, was dem Januar gehört
  assert.deepEqual([EXT.stop()?.name === 'Hot-Dog-Stand', J.deco({ lat: 51, lon: 7 }).filter(d => d.jahr === M.id), J.look().ids.includes(M.id)], [false, [], false]);
  J.look(); const danach = new Set(); for (let i = 0; i < 300; i++) danach.add(pickLine('viktor', 'appear'));
  assert.equal(danach.has('Diesmal geh ich rein. Nicht nur davor.'), false);
  // eigene CSS: Fackel an der Haunebu, Matsch auf der Karte, nur eigene Klassen
  const css = readFileSync(new URL('css/jahr/m01-wallstreet-b.css', root), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(css, /body\[data-jahr~="m01-wallstreet"\] \.haunebu-fab::after[^{]*\{[^}]*fackel\.png/);
  assert.match(css, /body\[data-jahr~="m01-wallstreet"\] \.map-wrap::after/);
  for (const sel of css.replace(/@(media|keyframes)[^{]*\{/g, '').match(/[^{}]+(?=\{)/g).flatMap(s => s.split(',')).map(s => s.trim()).filter(s => s && !/^(\d|from|to)/.test(s)))
    assert.match(sel, /^(\.m01b-|\.x-wallstreet|body\[data-jahr~="m01-wallstreet"\] )/, `CSS-Regel ${sel}`);
  setClock(null);
});
