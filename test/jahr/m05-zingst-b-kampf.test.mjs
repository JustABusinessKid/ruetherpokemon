// Ostsee-Kur in Zingst (m05-zingst): Arena und Boss. Die Möwe kämpft mit der echten Engine bis zum Sieg und bis zur Niederlage, jede
// Attacke zeigt ihre Wirkung; dazu Fenster der Arena, Charter und die dauerhaften Stefan-Ergänzungen.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { RUETHER_BY_ID, RUETHERS, ARENA_BY_ID, BOSSES, ARENAS, levelLabel, bossArt, pickLine } from '../../js/data.js';
import { emptySaveV3, catchReward } from '../../js/progress.js';
import { makeFighter, makeBoss, createBattle, tick } from '../../js/battle.js';
import { datei } from './hilfe.mjs';

const M = J.monat('m05-zingst');
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const F = (id, level = 1) => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level });
const zaeh = (id, level = 1) => ({ ...F(id, level), btc: 5000, maxBtc: 5000 }); // hält alles aus: zum Ansehen einzelner Attacken
const boss = (id, level = 1) => makeBoss(J.bossDef(id), level);
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: id => log.push(`open:${id}`), back: () => log.push('back'), busy: () => false, online: null, pos: () => ({ lat: 51, lon: 7, real: true }), ...extra });
  return log;
}
// rechnet, bis der Boss die Attacke name ausführt; liefert die Ereignisse dieses Schritts (input kann eine Funktion des Stands sein)
function bis(s, name, input = {}, max = 80_000) {
  for (let t = 0; t < max && !s.over; t += 50) { const ev = tick(s, 50, typeof input === 'function' ? input(s) : input); if (ev.some(e => e.type === 'enemyAttack' && e.attack.name === name)) return ev; }
  return null;
}
const lauf = (s, ms, input = {}) => { const out = []; for (let t = 0; t < ms && !s.over; t += 50) out.push(...tick(s, 50, input)); return out; };
const weichAus = s => ({ dodge: !!s.enemy.warning && s.enemy.warning.kind === 'charged' && !s.enemy.warning.dodged });
// ganzer Kampf: stark = Level 20, tippt und weicht aus, schwach = Level 1 und tut nichts
function kampf(ids, stark, level = 1) {
  const [enemy, ...queue] = ids.map(id => boss(id, level));
  const s = createBattle({ team: ['christian', 'hildegard', 'micha'].map(id => F(id, stark ? 20 : 1)), enemy, queue, rng: rng(7), sats: 5000 });
  const seen = [];
  for (let i = 0; i < 12_000 && !s.over; i++) seen.push(...tick(s, 50, stark ? { taps: 1, special: i % 200 === 0 ? 0 : null, dodge: !!s.enemy.warning?.dodgeable && !s.enemy.warning.dodged } : {}));
  return { s, seen };
}

test('Die Möwe kämpft bis zum Sieg und bis zur Niederlage', () => {
  at('2027-05-12T12:00');
  assert.deepEqual(Object.keys(M.b.bosses), ['m02-moewe']);
  const w = kampf(['m02-moewe'], true), l = kampf(['m02-moewe'], false);
  assert.deepEqual([w.s.over, w.s.won], [true, true], 'Sieg');
  assert.deepEqual([l.s.over, l.s.won], [true, false], 'Niederlage');
  assert.ok(['wiped', 'timeout'].includes(l.s.reason));
  assert.ok(datei(bossArt('m02-moewe')), 'Bild');
  for (const k of ['appear', 'fight', 'rage', 'defeat']) assert.ok(pickLine('m02-moewe', k), `Spruch ${k}`);
});

test('Die Möwe: Sturzflug (härter gegen Viktor), Fischbrötchen-Raub nimmt echte Sats, Schwarm betäubt, Futterkutter-Reste heilen', () => {
  let s = createBattle({ team: [zaeh('christian')], enemy: boss('m02-moewe'), sats: 3000, rng: rng(3) });
  assert.equal(bis(s, 'Sturzflug').find(e => e.type === 'enemyAttack').damage, 14);
  let ev = bis(s, 'Fischbrötchen-Raub');
  const raub = ev.find(e => e.type === 'satsLost');
  assert.equal(raub.amount, 300, '10 % vom Konto');
  assert.ok(BOSSES['m02-moewe'].charged[0].sats.notes.includes(raub.note));
  assert.equal(s.satsLost, 300);
  ev = bis(s, 'Schwarm');
  assert.deepEqual(ev.find(e => e.type === 'stun'), { type: 'stun', target: 'me', ms: 2500 });
  s.enemy.btc -= 200; const hp = s.enemy.btc;
  ev = bis(s, 'Futterkutter-Reste');
  assert.deepEqual([ev.find(e => e.type === 'heal').amount, s.enemy.btc], [50, hp + 50]);
  // Deckel, zu wenig Sats, Ausweichen
  s = createBattle({ team: [zaeh('christian')], enemy: boss('m02-moewe'), sats: 90_000 });
  assert.equal(bis(s, 'Fischbrötchen-Raub').find(e => e.type === 'satsLost').amount, 500, 'höchstens 500');
  s = createBattle({ team: [zaeh('christian')], enemy: boss('m02-moewe'), sats: 40 });
  assert.deepEqual(bis(s, 'Fischbrötchen-Raub').find(e => e.type === 'satsLost'), { type: 'satsLost', amount: 0, note: 'Bei dir ist nichts zu holen. Kreisch.' });
  s = createBattle({ team: [zaeh('christian')], enemy: boss('m02-moewe'), sats: 3000 });
  assert.equal(bis(s, 'Fischbrötchen-Raub', weichAus).some(e => e.type === 'satsLost'), false, 'ausgewichen: nichts geraubt');
  s = createBattle({ team: [zaeh('viktor')], enemy: boss('m02-moewe') });
  assert.equal(bis(s, 'Sturzflug').find(e => e.type === 'enemyAttack').damage, 21, 'die Möwen folgen Viktor');
  // „ein Sieg gibt sie zurück“: die Arena zahlt das Genommene bei Sieg ohne Aufschlag zurück (js/app.js bookArena, arena.refund)
  assert.equal(ARENA_BY_ID['m02-seebruecke'].refund, 0);
  assert.equal(makeBoss(J.bossDef('m02-moewe'), 5).fast.damage, 28, 'Schaden skaliert mit dem Arena-Level');
});

test('Arena: Seebrücke Zingst ab 11.5. und dauerhaft, Charter-Haunebu nur im Fenster der Kur (11.–28.5.), Level-Namen, zählt nie für „alle Arenen“', () => {
  const save = fresh(); env(save);
  const da = () => J.arenasNow().filter(a => a.jahr === 'm05-zingst').map(a => a.id), ziel = () => J.charterZiele().filter(z => z.monat === 'm05-zingst');
  for (const tag of ['2027-02-11T00:00', '2027-02-28T12:00', '2027-05-10T23:59']) { at(tag); assert.deepEqual([da(), ziel(), J.arenasNow().some(a => a.id === 'm02-seebruecke')], [[], [], false], `${tag}: vor der Kur weder Arena noch Charter`); }
  at('2027-05-11T00:00'); assert.deepEqual(da(), ['m02-seebruecke']);
  assert.deepEqual(ziel().map(z => [z.id, z.arena, z.lat, z.lon, z.text]), [['m02-seebruecke', 'm02-seebruecke', 54.4433, 12.6853, 'Stefan hat gebucht: Die Charter-Haunebu fliegt im Mai gratis an die Ostsee.']]);
  at('2027-05-28T23:59'); assert.equal(ziel().length, 1);
  at('2027-05-29T00:00');
  assert.deepEqual([da(), ziel(), J.arenenMitOrt().filter(a => a.jahr === 'm05-zingst').map(a => a.id)], [['m02-seebruecke'], [], ['m02-seebruecke']], 'danach Ziel der normalen Haunebu');
  at('2028-06-01T12:00'); assert.deepEqual(da(), ['m02-seebruecke'], 'bleibt');
  assert.deepEqual(M.b.arenas.map(a => [a.id, a.from, a.bleibt]), [['m02-seebruecke', undefined, true]], 'ohne eigenes Datum: ab dem Start des Monats');
  const see = ARENA_BY_ID['m02-seebruecke'];
  assert.deepEqual([see.extra, ARENAS.includes(see), see.jahr], [true, false, 'm05-zingst']);
  assert.equal(levelLabel(see, 1), 'Lv. 1 · Flaute');
  assert.equal(levelLabel(see, 5), 'Lv. 5 · Möwenfutter');
  assert.ok(datei(see.bg));
  for (const b of Object.values(M.b.bosses)) for (const atk of [b.fast, ...b.charged]) {
    if (atk.show?.src) assert.ok(datei(atk.show.src), atk.name);
    if (atk.show?.prop) assert.ok(datei(`art/fx-${atk.show.prop}.png`), atk.name);
    assert.ok((atk.show?.ms || 0) <= (atk === b.fast ? 600 : 900), `${atk.name}: Flugdauer passt in die Warnzeit`);
  }
});

test('Stefan-Ergänzungen, dauerhaft ab 11.5.: fünfte Lade-Attacke „Empfehlung des Hauses“ (Gift 6 s) in der Kieser-Arena, neue Sprüche', () => {
  const save = fresh(); env(save);
  for (const tag of ['2027-02-11T00:00', '2027-03-15T12:00', '2027-05-10T23:59']) { at(tag); assert.equal(J.bossDef('stefan'), BOSSES.stefan, `${tag}: vor der Kur die Grunddaten`); }
  J.look();
  const alt = new Set(); for (let i = 0; i < 300; i++) alt.add(pickLine('stefan', 'fight'));
  assert.equal(alt.has('Heute Abend Küstenbengel?'), false);
  for (const tag of ['2027-05-11T00:00', '2027-06-15T12:00', '2028-02-01T12:00']) {
    at(tag);
    const d = J.bossDef('stefan');
    assert.deepEqual(d.charged.map(c => c.name), ['Bulletproof Coffee', 'Rechenfehler', 'Umverteilung', 'Streik', 'Empfehlung des Hauses'], tag);
    assert.deepEqual(d.charged[4].poison, { perSec: 4, ms: 6000 });
  }
  assert.equal(BOSSES.stefan.charged.length, 4, 'die Grunddaten bleiben');
  const s = createBattle({ team: [zaeh('micha')], enemy: makeBoss(J.bossDef('stefan'), 1) });
  const ev = bis(s, 'Empfehlung des Hauses');
  assert.deepEqual(ev.find(e => e.type === 'poisoned'), { type: 'poisoned', target: 'me', ms: 6000 });
  const gift = lauf(s, 6500).filter(e => e.type === 'poison' && e.target === 'me').reduce((n, e) => n + e.damage, 0);
  assert.equal(gift, 24, '6 Sekunden lang 4 je Sekunde');
  J.look();
  const neu = new Set(); for (let i = 0; i < 400; i++) neu.add(pickLine('stefan', 'fight'));
  for (const satz of ['Nach dem Training: Futterkutter. Ich lad ein.', 'Die Rubberts haben Geschmack. Ihr nicht.', 'Heute Abend Küstenbengel?', 'In Zingst sitzen wir immer am selben Tisch. Du jetzt auch.']) assert.ok(neu.has(satz), satz);
  assert.ok(neu.has('Das zieh ich dir vom Brutto ab.') || neu.size > 6, 'die alten Sprüche bleiben daneben');
  assert.equal([...neu, ...M.b.patches[0].lines.appear].some(x => /riech|stink|Geruch|duft/i.test(x)), false, 'Stefan sagt nie etwas über Viktors Geruch');
  setClock(null);
});
