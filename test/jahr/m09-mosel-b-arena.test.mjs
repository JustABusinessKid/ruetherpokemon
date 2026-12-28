// Weinlese an der Mosel, Agent B: Arena „Campingplatz Mosel“ mit dem Platzwart, Charter, Camping-Variante, Deko, Erfolge, Zeitfenster.
// Geprüft wird gegen den echten Kern (Kampf-Engine, Rahmen, Spawns, Spielstand).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as J from '../../js/jahr/index.js';
import welt, { STEFAN, deko } from '../../js/jahr/m09-mosel/welt.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { CONST, ARENAS, ARENA_BY_ID, BOSSES, RUETHERS, RUETHER_BY_ID, LINES, pickLine, bossArt, levelLabel } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward, skinDex, arenaWin } from '../../js/progress.js';
import { makeFighter, makeBoss, createBattle, tick as fight, dodgeable } from '../../js/battle.js';
import { updateSpawns } from '../../js/spawn.js';
import { skinCls } from '../../js/xmas.js';

const M = J.monat('m09-mosel'), ID = 'm09-campingplatz', BOSS = 'm09-platzwart';
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const F = (id, level = 1) => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level });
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
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: id => log.push(`open:${id}`), back: () => {}, busy: () => false, online: null, pos: () => ({ lat: 51.36, lon: 7.47, real: true }), ...extra });
  return log;
}
// Kampf gegen den Platzwart, bis das nächste Ereignis der Art type kommt (ohne Ausweichen)
const kampf = (team, { level = 1, sats = 5000 } = {}) => createBattle({ team, enemy: makeBoss(J.bossDef(BOSS), level), rng: rng(4), sats });
const Z = id => ({ ...F(id, 30), btc: 5000, maxBtc: 5000 }); // zäh: hält durch, bis jede Attacke einmal dran war
function bis(s, type, pred = () => true, input = {}, max = 90_000) {
  for (let t = 0; t < max && !s.over; t += 50) { const e = fight(s, 50, typeof input === 'function' ? input(s) : input).find(x => x.type === type && pred(x)); if (e) return e; }
  return null;
}
const treffer = (s, name, input) => bis(s, 'enemyAttack', e => e.attack.name === name, input);

test('Zeitfenster: vor dem 1.9. ist nichts vom Monat da; im September alles; danach bleibt nur, was bleiben soll', () => {
  const save = fresh(); env(save);
  // Stefan: nur der eigene Anteil des Septembers (die Ostsee-Kur erweitert ihn seit dem 11.5. dauerhaft): Attacken, Regeln oder Sprüche aus den Patches dieses Monats
  const P = M.b.patches.filter(p => p.boss === 'stefan'), stefanMeins = () => { const d = J.bossDef('stefan'); return P.some(p => (p.fast && d.fast === p.fast) || (p.charged || []).some(c => d.charged.includes(c)) || (p.rules || []).some(r => (d.rules || []).includes(r))); };
  const mine = () => ({
    arena: J.arenasNow().some(x => x.id === ID), charter: J.charterZiele().some(z => z.id === ID), ort: J.arenenMitOrt().some(x => x.id === ID),
    erfolge: EXT.achievements().filter(x => x.id.startsWith('m09-')).length, stop: EXT.stop()?.name === 'Weinstand', skin: J.spawnRules().skins.some(k => k.id === 'camping'),
    dex: EXT.dexRows(save).some(r => r.id === 'camping'), system: J.sections().some(s => s.monat === 'm09-mosel'), deko: J.deco({ lat: 51.36, lon: 7.47 }).some(d => d.jahr === 'm09-mosel'),
    news: J.look().news.some(n => n.includes('Federweißer')), stefan: stefanMeins() || !!J.lineMix()?.stefan?.fight?.includes(STEFAN[0]), board: EXT.board().some(f => f({ x: { m09album: 7 } }) === 'Album 7'),
  });
  const nichts = { arena: false, charter: false, ort: false, erfolge: 0, stop: false, skin: false, dex: false, system: false, deko: false, news: false, stefan: false, board: false };
  at('2027-08-31T23:59');
  assert.deepEqual(mine(), nichts);
  assert.deepEqual(J.checkAchievements(Object.assign(fresh(), { questLog: { 'm09-wohnwagen': { done: true } } })).filter(a => a.id.startsWith('m09-')), [], 'kein Erfolg vor dem Start');
  at('2027-09-01T00:00');
  assert.deepEqual(mine(), { arena: true, charter: true, ort: true, erfolge: 6, stop: true, skin: true, dex: true, system: true, deko: true, news: true, stefan: true, board: true });
  at('2027-09-30T23:59');
  assert.deepEqual(mine().stop && mine().charter && mine().skin && mine().system, true, 'der 30.9. gehört dazu');
  at('2027-10-01T00:00');
  assert.deepEqual(mine(), { ...nichts, arena: true, ort: true, erfolge: 6 }, 'die Arena bleibt (ohne Charter, als Ziel der normalen Haunebu), die Erfolge bleiben sichtbar, der Rest ist weg');
  at('2029-03-01T12:00');
  assert.equal(mine().arena, true, 'auch Jahre später');
});

test('Arena „Campingplatz Mosel“: Boss, fünf Level von „Anmeldung“ bis „Platzverweis“, Kulisse, Charter-Ziel, zählt nie für „alle Arenen“', () => {
  at('2027-09-05T12:00');
  const a = ARENA_BY_ID[ID];
  assert.deepEqual({ name: a.name, boss: a.boss, extra: a.extra, bleibt: a.bleibt, charter: a.charter, refund: a.refund, jahr: a.jahr, inMap: ARENAS.includes(a) },
    { name: 'Campingplatz Mosel', boss: BOSS, extra: true, bleibt: true, charter: true, refund: 0, jahr: 'm09-mosel', inMap: false });
  assert.deepEqual([1, 2, 3, 4, 5].map(l => levelLabel(a, l)), ['Lv. 1 · Anmeldung', 'Lv. 2 · Kurtaxe', 'Lv. 3 · Mittagsruhe', 'Lv. 4 · Abmahnung', 'Lv. 5 · Platzverweis']);
  assert.equal(BOSSES[BOSS].name, 'Der Platzwart');
  assert.equal(bossArt(BOSS), 'art/jahr/m09-mosel/b/boss-platzwart.png');
  assert.ok(datei(a.bg) && datei(bossArt(BOSS)));
  const z = J.charterZiele().find(x => x.id === ID);
  assert.deepEqual({ arena: z.arena, monat: z.monat, lat: z.lat, lon: z.lon }, { arena: ID, monat: 'm09-mosel', lat: a.lat, lon: a.lon }, 'die Charter-Haunebu fliegt gratis hin');
  assert.ok(a.lat > 49.5 && a.lat < 50.5 && a.lon > 6.3 && a.lon < 7.7, 'der Platz liegt an der Mosel');
  for (const k of ['appear', 'fight', 'rage', 'defeat']) assert.ok(LINES[BOSS][k].includes(pickLine(BOSS, k)), `Spruch ${k}`);
  assert.ok(LINES[BOSS].fight.some(l => /Anschlüsse zugedreht/.test(l)) && LINES[BOSS].rage.some(l => /ohne Wasser/.test(l)), 'er hat Viktors Wasser-Sabotage nie vergessen');
});

test('Der Platzwart: genau die fünf Attacken des Plans, in dieser Reihenfolge, jede mit eigener Animation', () => {
  const d = BOSSES[BOSS];
  assert.equal(d.fast.name, 'Platzordnung');
  assert.deepEqual(d.charged.map(c => c.name), ['Wasser wieder an!', 'Ruhezeit', 'Stellplatzgebühr', 'Weinprobe']);
  for (const atk of [d.fast, ...d.charged]) { assert.ok(datei(atk.show.src), atk.name); assert.ok(atk.show.ms <= (atk === d.fast ? 600 : 900), `${atk.name}: Flugdauer passt zur Warnung`); }
  assert.deepEqual(d.charged.map(dodgeable), [true, true, true, false], 'der Weinprobe weicht man nicht aus, allem anderen schon');
});

test('Platzordnung: schnelle Attacke, Schaden skaliert mit dem Arena-Level', () => {
  const s = kampf([F('christian')]), e = bis(s, 'enemyAttack');
  assert.deepEqual({ kind: e.kind, name: e.attack.name, damage: e.damage }, { kind: 'fast', name: 'Platzordnung', damage: 14 });
  assert.equal(s.time, BOSSES[BOSS].fast.every, 'kommt alle 2,4 s');
  assert.ok(makeBoss(J.bossDef(BOSS), 5).fast.damage > 14 && makeBoss(J.bossDef(BOSS), 5).maxBtc > makeBoss(J.bossDef(BOSS), 1).maxBtc);
});

test('Wasser wieder an!: großer Treffer, gegen Viktor doppelt, aber nur wenn er selbst vorn steht', () => {
  const c = treffer(kampf([Z('christian')]), 'Wasser wieder an!'), v = treffer(kampf([Z('viktor')]), 'Wasser wieder an!');
  assert.deepEqual([c.kind, c.damage, v.damage], ['charged', 30, 60]);
  assert.ok(c.damage > 2 * BOSSES[BOSS].fast.damage, 'deutlich größer als die schnelle Attacke');
  assert.equal(treffer(kampf([Z('christian'), Z('viktor')]), 'Wasser wieder an!').damage, 30, 'Viktor im Team, Christian vorn: einfacher Treffer');
  assert.equal(treffer(kampf([Z('viktor')], { level: 5 }), 'Wasser wieder an!').damage, 2 * makeBoss(J.bossDef(BOSS), 5).charged[0].damage, 'auch auf Level 5 doppelt');
  const d = treffer(kampf([Z('viktor')]), 'Wasser wieder an!', s => { const w = s.enemy.warning; return { dodge: !!w && w.kind === 'charged' && !w.dodged }; });
  assert.deepEqual([d.dodged, d.damage], [true, Math.floor(60 * CONST.DODGE_FACTOR)], 'Ausweichen hilft auch Viktor');
});

test('Ruhezeit: betäubt den Rüther 3 s (kein Tippen, kein Spezial), Ausweichen rettet', () => {
  const s = kampf([Z('micha')]);
  const e = bis(s, 'stun', x => x.target === 'me');
  assert.equal(e.ms, 3000);
  const hp = s.enemy.btc, ev = fight(s, 50, { taps: 1, special: 0 });
  assert.ok(ev.some(x => x.type === 'stunnedTap') && ev.some(x => x.type === 'specialDenied'));
  assert.equal(s.enemy.btc, hp, 'betäubt macht er keinen Schaden');
  const d = kampf([Z('micha')]);
  let stun = false, ruhe = false;
  for (let t = 0; t < 40_000 && !ruhe; t += 50) { const w = d.enemy.warning; for (const x of fight(d, 50, { dodge: !!w && w.kind === 'charged' && !w.dodged })) { if (x.type === 'stun' && x.target === 'me') stun = true; if (x.type === 'enemyAttack' && x.attack.name === 'Ruhezeit') ruhe = true; } }
  assert.deepEqual([ruhe, stun], [true, false]);
});

test('Stellplatzgebühr: nimmt echte Sats (10 %, höchstens 500), nennt den Posten; ein Sieg gibt sie genau zurück', () => {
  const s = kampf([Z('hildegard')], { sats: 3000 });
  const e = bis(s, 'satsLost');
  assert.equal(e.amount, 300);
  assert.ok(BOSSES[BOSS].charged[2].sats.notes.includes(e.note), e.note);
  assert.equal(s.satsLost, 300);
  assert.equal(bis(kampf([Z('hildegard')], { sats: 90_000 }), 'satsLost').amount, 500, 'Deckel');
  const arm = bis(kampf([Z('hildegard')], { sats: 30 }), 'satsLost');
  assert.deepEqual([arm.amount, arm.note], [0, 'Dann schreib ich es an.']);
  // Rückgabe bucht js/app.js bei einem Sieg: Math.round(genommen × (1 + arena.refund)); refund 0 = genau das Genommene
  assert.equal(Math.round(s.satsLost * (1 + ARENA_BY_ID[ID].refund)), 300);
  // wer ausweicht, zahlt nicht
  const d = kampf([Z('hildegard')], { sats: 3000 });
  for (let t = 0; t < 60_000 && !d.over; t += 50) { const w = d.enemy.warning; fight(d, 50, { dodge: !!w && w.kind === 'charged' && !w.dodged }); }
  assert.equal(d.satsLost, 0);
});

test('Weinprobe: heilt den Platzwart um 50, höchstens bis voll', () => {
  const s = kampf([Z('christian')]);
  s.enemy.btc -= 200;
  const e = bis(s, 'heal', x => x.target === 'enemy');
  assert.equal(e.amount, 50);
  const voll = kampf([Z('christian')]);
  assert.equal(bis(voll, 'heal', x => x.target === 'enemy').amount, 0);
});

test('Kampf mit der echten Engine: bis zum Sieg und bis zur Niederlage, auf jedem Level; Wut bei halber Kraft', () => {
  for (const level of [1, 3, 5]) {
    const stark = [F('christian', 40), F('hildegard', 40), F('micha', 40)].map(f => ({ ...f, rarity: 'legendaer', power: f.power * 2, btc: f.btc * 3, maxBtc: f.maxBtc * 3 }));
    const s = kampf(stark, { level }), seen = new Set();
    for (let i = 0; i < 6000 && !s.over; i++) { const w = s.enemy.warning; for (const e of fight(s, 50, { taps: 1, dodge: !!w && w.dodgeable && !w.dodged && w.firesAt - s.time <= 200, special: i % 200 === 0 ? 0 : null })) seen.add(e.type); }
    assert.deepEqual([s.over, s.won, s.reason], [true, true, 'ko'], `Sieg auf Level ${level}`);
    assert.ok(seen.has('rage'), 'Wut-Phase');
    const schwach = kampf([F('viktor', 1)], { level });
    for (let i = 0; i < 6000 && !schwach.over; i++) fight(schwach, 50, { taps: i % 40 === 0 ? 1 : 0 });
    assert.deepEqual([schwach.over, schwach.won], [true, false], `Niederlage auf Level ${level}`);
  }
  // ohne Gegenwehr kommen alle fünf Attacken an die Reihe
  const s = kampf([F('christian', 60), F('micha', 60), F('ramona', 60)].map(f => ({ ...f, btc: 5000, maxBtc: 5000 })));
  const names = new Set();
  for (let i = 0; i < 1400 && !s.over; i++) for (const e of fight(s, 50)) if (e.type === 'enemyAttack') names.add(e.attack.name);
  assert.deepEqual([...names].sort(), ['Platzordnung', 'Ruhezeit', 'Stellplatzgebühr', 'Wasser wieder an!', 'Weinprobe']);
});

test('Erfolge: Eingeparkt, Duschverweigerer, Frühsport geschwänzt, Federweißer, Kanu-König, Dauercamper', () => {
  const save = fresh(); env(save);
  at('2027-09-12T12:00');
  const neu = () => J.checkAchievements(save, 5).filter(a => a.id.startsWith('m09-')).map(a => a.name);
  assert.deepEqual(welt.achievements.map(a => a.name), ['Eingeparkt', 'Duschverweigerer', 'Frühsport geschwänzt', 'Federweißer', 'Kanu-König', 'Dauercamper']);
  assert.deepEqual(neu(), []);
  for (const [mission, name] of [['m09-wohnwagen', 'Eingeparkt'], ['m09-duschpflicht', 'Duschverweigerer'], ['m09-fruehsport', 'Frühsport geschwänzt'], ['m09-federweisser', 'Federweißer'], ['m09-kanu', 'Kanu-König']]) {
    save.questLog[mission] = { done: true };
    assert.deepEqual(neu(), [name]);
  }
  for (let lv = 1; lv <= CONST.ARENA_LEVELS; lv++) { assert.deepEqual(neu(), []); arenaWin(save, ID, save.box[0].uid); }
  assert.equal(save.arenaMastered[ID], true);
  assert.deepEqual(neu(), ['Dauercamper']);
  assert.deepEqual(neu(), [], 'jeder nur einmal');
  at('2027-11-02T12:00');
  const spaet = fresh(); env(spaet); spaet.arenaMastered[ID] = true;
  assert.deepEqual(J.checkAchievements(spaet, 6).filter(a => a.id.startsWith('m09-')).map(a => a.name), ['Dauercamper'], 'die Arena bleibt, der Erfolg geht auch nach dem September');
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual([back.arenaLevels[ID], back.arenaMastered[ID]], [5, true], 'der Arena-Stand übersteht das Laden');
});

test('Camping-Rüther: rund ein Fünftel der Spawns im September, Overlay-Klasse über dem echten Gesicht, eigene Dex-Zeile, bleibt', () => {
  const save = fresh(); env(save);
  const anteil = () => { const r = J.spawnRules(); let n = 0, all = 0; for (let k = 0; k < 80; k++) for (const s of updateSpawns({ spawns: [], player: { lat: 51.3, lon: 7.4 }, arenas: [], ruethers: RUETHERS, now: 1, rng: rng(k + 1), festive: 0, skins: r.skins, weights: r.weights })) { all++; if (s.skin === 'camping') n++; } return n / all; };
  at('2027-09-10T12:00');
  assert.deepEqual(J.spawnRules().skins.find(k => k.id === 'camping'), { id: 'camping', share: 0.2 });
  const a = anteil();
  assert.ok(a > 0.12 && a < 0.28, `rund 20 %: ${a}`);
  at('2027-10-02T12:00'); assert.equal(anteil(), 0);
  at('2027-09-10T12:00');
  catchReward(save, 'viktor', 'selten', 5, 'camping');
  const inst = save.box.at(-1);
  assert.equal(inst.skin, 'camping');
  assert.equal(skinCls(inst), ' x-skin x-camping x-camping-viktor');
  assert.deepEqual(skinDex(save, 'camping'), ['viktor']);
  assert.deepEqual(EXT.dexRows(save).find(r => r.id === 'camping'), { id: 'camping', name: 'Camping', only: null, has: ['viktor'] });
  at('2028-02-01T12:00');
  assert.deepEqual(EXT.dexRows(save).find(r => r.id === 'camping')?.has, ['viktor'], 'die Dex-Zeile bleibt nach dem Fenster');
  assert.equal(migrate(JSON.parse(JSON.stringify(save))).box.at(-1).skin, 'camping', 'das Exemplar behält die Variante');
  assert.ok(datei('art/jahr/m09-mosel/b/skin-camping.png'));
});

test('Deko: Weinstände statt Dosenbier-Stops, Mücken, Herbstlaub wird mehr, der Platz an der Mosel mit Stefans Campingkocher', () => {
  const save = fresh(), log = env(save);
  at('2027-09-03T12:00');
  const stop = EXT.stop();
  assert.deepEqual({ name: stop.name, icon: stop.icon, cooling: stop.cooling }, { name: 'Weinstand', icon: 'art/jahr/m09-mosel/b/icon-weinstand.png', cooling: 'Der Federweiße gärt noch.' });
  assert.ok(datei(stop.icon) && stop.say.length >= 2 && stop.fee == null && stop.mult == null, 'nur die Optik wechselt, keine Gebühr');
  const pos = { lat: 51.36, lon: 7.47 }, mine = p => J.deco(p).filter(d => d.jahr === 'm09-mosel');
  const d1 = mine(pos);
  assert.deepEqual(mine(pos), d1, 'gleiche Stelle, gleiche Deko');
  assert.deepEqual(mine({ lat: pos.lat + 0.0001, lon: pos.lon }).map(d => d.id), d1.map(d => d.id), 'die Deko steht im Gelände und wandert nicht mit dem Spieler');
  assert.equal(new Set(d1.map(d => d.id)).size, d1.length);
  for (const d of d1) { assert.ok(Number.isFinite(d.lat) && Number.isFinite(d.lon)); assert.ok(datei(/src="([^"]+)"/.exec(d.html)[1]), d.html); }
  // über viele Stellen gezählt: Mücken gibt es immer, das Laub wird im Lauf des Monats mehr
  const zaehl = tag => { let m = 0, l = 0; for (let i = 0; i < 40; i++) for (const d of deko({ now: new Date(2027, 8, tag, 12) }, { lat: 51 + i * 0.013, lon: 7 + i * 0.017 })) { if (d.id.startsWith('m09-muecken')) m++; if (d.id.startsWith('m09-laub')) l++; } return { m, l }; };
  const a = zaehl(1), b = zaehl(30);
  assert.ok(a.m > 50 && a.m === b.m && a.l > 20 && b.l > a.l * 2, JSON.stringify([a, b]));
  assert.ok(d1.every(d => d.id === 'm09-kocher' ? d.tap : !d.tap), 'antippen kann man nur den Kocher');
  // der Platz: Zelte und Wohnwagen um die Arena, Stefans Kocher daneben; ohne Ortung steht nur der Platz
  const platz = mine(null);
  assert.deepEqual(platz.map(d => d.id), ['m09-lager-0', 'm09-lager-1', 'm09-lager-2', 'm09-lager-3', 'm09-lager-4', 'm09-lager-5', 'm09-kocher']);
  assert.ok(platz.every(d => J.meter(d, ARENA_BY_ID[ID]) < 150), 'alles in Sichtweite des Arena-Schilds');
  J.decoTap(platz.at(-1));
  assert.match(log.at(-1), /^toast:Stefan: „.+“$/);
  assert.ok(STEFAN.some(l => log.at(-1).includes(l)));
  J.decoTap(platz[0]); assert.equal(log.filter(x => x.startsWith('toast')).length, 1, 'ein Zelt sagt nichts');
  // Zelte und Wohnwagen an den Markern der Rüther kommen aus der eigenen CSS
  assert.ok(datei('art/jahr/m09-mosel/b/deko-zelt.png') && datei('art/jahr/m09-mosel/b/deko-wohnwagen.png') && datei('art/jahr/m09-mosel/b/deko-muecken.png') && datei('art/jahr/m09-mosel/b/deko-laub.png'));
});

test('Sprüche: Mosel-Sprüche der Rüther und Stefans Camping-Sprüche nur im September; Stefan sagt nie etwas über Viktors Geruch', () => {
  at('2027-09-15T12:00'); J.look();
  const hoer = (id, kind) => { const s = new Set(); for (let i = 0; i < 400; i++) s.add(pickLine(id, kind)); return s; };
  assert.ok(hoer('christian', 'fight').has('Der Federweiße steigt mir um 70 Prozent in den Kopf.') && hoer('christian', 'fight').has('Bei mir geht nichts runter.'), 'gemischt unter die alten');
  for (const r of RUETHERS) assert.equal(J.lineMix()[r.id].fight.length >= 3, true, r.id);
  const st = hoer('stefan', 'fight');
  for (const l of STEFAN) assert.ok(st.has(l), l);
  // Vergleich mit dem Stand direkt vor dem Start (die Ostsee-Kur hat Stefan seit dem 11.5. dauerhaft eine fünfte Lade-Attacke gegeben)
  const vorher = J.bossDef('stefan', new Date('2027-08-31T23:59')), jetzt = J.bossDef('stefan');
  assert.deepEqual([jetzt.fast, jetzt.charged, jetzt.rules], [vorher.fast, vorher.charged, vorher.rules], 'an Stefans Attacken ändert der September nichts');
  for (const l of [...STEFAN, ...Object.values(LINES[BOSS]).flat()]) assert.doesNotMatch(l, /riech|geruch|stink|duft|deo|müffel|nase/i, l);
  assert.ok(STEFAN.some(l => /Bulletproof Coffee/.test(l)) && STEFAN.some(l => /Campingkocher/.test(l)));
  at('2027-10-03T12:00'); J.look();
  assert.equal(hoer('stefan', 'fight').has(STEFAN[0]), false);
  assert.equal(hoer('christian', 'fight').has('Der Federweiße steigt mir um 70 Prozent in den Kopf.'), false);
  setClock(null);
});
