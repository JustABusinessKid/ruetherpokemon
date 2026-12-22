// Fundament 2: Teller-Mechanik der Quest-Engine, Mission mit allen fünf Rüthern, Mission aus dem Stand des Monats skaliert, gesperrte
// Fähigkeiten in der Quest. Bewiesen an der Mission „Ein Tisch für die Probe“ des Probemonats (test/jahr/probe/missionen.js), mit der
// echten Engine bis zum Erfolg. Die Wachen sind die gemeinsamen Figuren Stefan, Mutter und Vater Rubbert (js/jahr/figuren.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import a from './probe/missionen.js';
import b from './probe/welt.js';
import { setClock } from '../../js/clock.js';
import { RUETHERS, RUETHER_BY_ID, BOSSES, LINES, bossArt } from '../../js/data.js';
import { emptySaveV3, catchReward, loadoutFor } from '../../js/progress.js';
import { createQuest, tick, questSummary, maxUnitsOf, ENEMY_TYPES } from '../../js/quest/engine.js';
import { makeFighter, makeBoss, createBattle, tick as fight } from '../../js/battle.js';
import { GEGNER, BOSSE, SPRUECHE, BILD } from '../../js/jahr/figuren.js';
import { datei } from './hilfe.mjs';

// Der echte August (m08-ibiza) ruht in dieser Datei: Der Probemonat hat das Fenster für sich, und die Listen zählen nur ihn.
Object.assign(J.monat('m08-ibiza'), { from: '2099-01-01', to: '2099-01-02' });
const PROBE = J.monat('m99-probe') || J.installMonth({ id: 'm99-probe', name: 'Probemonat', from: '2027-08-01', to: '2027-08-31', a, b });
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const F = (id, level = 5) => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level });
const start = (team, variantId = 'ruhig', extra = {}) => createQuest({ mission: 'm99-tisch', setup: { layoutId: 'lokal', variantId, mirror: false, seed: 3 }, team: team.map(id => F(id)), rng: rng(3), ...extra });
// Einheit benutzt das Objekt mit diesem Karten-Zeichen und läuft dafür hin: liefert das Ereignis (use oder fail)
function tu(st, unit, ch) {
  const o = st.objs.find(x => x.ch === ch);
  let ev = tick(st, 50, [{ type: 'interact', unit, obj: o.id }]);
  for (let t = 0; t < 30_000; t += 50) {
    const hit = ev.find(e => (e.type === 'use' || e.type === 'fail') && e.unit === unit);
    tu.last = ev; // die Ereignisse dieses Schritts (das Ende der Mission kommt im selben Schritt wie der letzte Teller)
    if (hit || st.over) return hit || ev.find(e => e.type === 'end');
    ev = tick(st, 50);
  }
  throw new Error(`Zeit um: ${ch}`);
}
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  return s;
}

test('Gemeinsame Figuren: Stefan, Mutter und Vater Rubbert als Gegnertypen und Bosse, mit gezeichneten Bildern und Sprüchen', () => {
  for (const id of ['stefan', 'mutter-rubbert', 'vater-rubbert']) {
    const T = ENEMY_TYPES[id];
    assert.equal(T, GEGNER[id]);
    assert.ok(datei(`art/${T.sprite}.png`), `art/${T.sprite}.png`);
    assert.ok(T.opt.talks > 0 && T.lines.talk.length >= 3 && T.lines.sus.length && T.lines.calm.length, `${id} quatscht fest und hat Sprüche`);
  }
  for (const id of ['vater-rubbert', 'mutter-rubbert']) {
    assert.equal(BOSSES[id], BOSSE[id]);
    assert.ok(datei(bossArt(id)), bossArt(id));
    assert.deepEqual(Object.keys(LINES[id]).sort(), ['appear', 'defeat', 'fight', 'rage']);
  }
  assert.deepEqual([BOSSES['vater-rubbert'].charged.map(c => c.name), BOSSES['mutter-rubbert'].charged.map(c => c.name)], [['Fischplatte vom Futterkutter', 'Nachschlag'], ['Kartoffelsalat', 'Reserviert!']]);
  for (const p of [BILD.vater, BILD.mutter, BILD.stefan, ...['teller', 'kuebel', 'moewe', 'reling', 'qVater', 'qMutter', 'qStefan'].map(k => `art/${BILD[k]}.png`)]) assert.ok(datei(p), p);
  // Ton: nie Viktors Geruch bei Stefan, nichts über Sauberkeit oder Qualität echter Restaurants
  const stefan = JSON.stringify([GEGNER.stefan.lines, SPRUECHE.stefan]), alle = JSON.stringify([GEGNER, SPRUECHE]);
  assert.equal(/viktor|riech|stink|geruch|duft|müff/i.test(stefan.replace('Das riecht nach Privateigentum', '')), false, 'Stefan sagt nichts über Viktors Geruch');
  assert.equal(/dreck|schmutz|hygien|verdorben|schimmel|ekl|kakerlak|gammel|salmonell|gesundheitsamt/i.test(alle), false, 'keine Behauptung über echte Restaurants');
  // Grillplatz der Rubberts: drei Gegner nacheinander in einem Kampf, mit der echten Engine bis zum Ende
  const [enemy, ...queue] = ['vater-rubbert', 'mutter-rubbert', 'stefan'].map(id => makeBoss(J.bossDef(id), 1));
  const s = createBattle({ team: ['christian', 'micha', 'ramona'].map(id => ({ ...F(id, 20), btc: 4000, maxBtc: 4000 })), enemy, queue, rng: rng(9), sats: 5000 }), seen = new Set();
  for (let i = 0; i < 9000 && !s.over; i++) for (const e of fight(s, 50, { taps: i % 6 === 0 ? 1 : 0, special: i % 300 === 0 ? 0 : null })) seen.add(e.type);
  assert.deepEqual([s.over, s.won, seen.has('enemyNext'), seen.has('strike'), seen.has('poisoned'), seen.has('stun')], [true, true, true, true, true, true]);
});

test('Teller-Mechanik: Teller vom Tisch an Blumenkübel, Möwe und Reling loswerden; Plätze, Pause und Vorrat kommen aus den Daten', () => {
  const st = start(['christian', 'micha']);
  assert.deepEqual([st.objective.type, st.objective.done, st.objective.total, st.teller], ['teller', 0, 3, { left: 3, total: 3, more: 0, taken: {} }]);
  let e = tu(st, 0, 't');
  assert.deepEqual([e.type, e.gives, st.units[0].thing], ['use', 'teller', 'teller']);
  assert.equal(tu(st, 0, 't').reason, 'hands', 'ein Teller je Rüther');
  e = tu(st, 0, 'b');
  assert.deepEqual([e.type, e.text, e.teller, st.units[0].thing], ['use', 'Im Kübel.', 2, null]);
  assert.deepEqual([st.objective.done, st.objective.total, st.objective.min], [1, 3, 3]);
  assert.equal(tu(st, 0, 'b').reason, 'needs', 'ohne Teller geht am Kübel nichts');
  tu(st, 0, 't'); tu(st, 1, 't');
  assert.equal(st.teller.left, 2, 'in der Hand ist noch nicht weg');
  tu(st, 0, 'b');
  assert.equal(tu(st, 1, 'b').reason, 'done', 'der Kübel fasst zwei');
  assert.equal(tu(st, 0, 't').reason, 'noPlate', 'der letzte Teller ist schon unterwegs');
  e = tu(st, 1, 'm');
  assert.deepEqual([e.type, e.text, e.teller], ['use', 'Die Möwe nimmt ihn.', 0]);
  const end = tu.last.find(x => x.type === 'end');
  assert.deepEqual([end.result, end.reason, end.text], ['success', 'goal', 'Satt geworden (gelogen).']);
  const sum = questSummary(st);
  assert.deepEqual([sum.result, sum.score, sum.objective, sum.teller, sum.alarmFree], ['success', 3, { done: 3, total: 3, min: 3 }, { total: 3, more: 0 }, true]);
  // die Möwe braucht eine Pause, die Reling nimmt beliebig viele
  const s2 = start(['christian', 'micha']);
  tu(s2, 0, 't'); tu(s2, 1, 't'); tu(s2, 0, 'm');
  assert.equal(tu(s2, 1, 'm').reason, 'wait', 'die Möwe frisst noch');
  assert.equal(tu(s2, 1, 'r').text, 'Platsch.');
  tu(s2, 0, 't'); assert.equal(tu(s2, 0, 'r').teller, 0);
  // Buchung über den Rahmen: 12.000 beim ersten Erfolg
  const save = fresh(); J.setEnv({ getSave: () => save });
  setClock(new Date('2027-08-13T10:00'));
  assert.equal(J.missionState(save, PROBE, a.events[1], 'm99-tisch'), 'open');
  assert.deepEqual([J.finishMission(save, 'm99-tisch', sum).reward.sats, save.questLog['m99-tisch'].done], [12_000, true]);
  setClock(null);
});

test('Viktor nimmt mit: Wer in teller.mitnehmen steht, lässt so viele Teller direkt am Tisch verschwinden', () => {
  const st = start(['viktor', 'micha']);
  let e = tu(st, 0, 't');
  assert.deepEqual([e.type, e.gives, e.text, e.teller, st.units[0].thing, st.teller.taken], ['use', null, 'Viktor nimmt einen mit.', 2, null, { viktor: 1 }]);
  e = tu(st, 0, 't');
  assert.deepEqual([e.gives, st.units[0].thing, st.teller.left], ['teller', 'teller', 2], 'der zweite ist ein ganz normaler Teller');
  assert.equal(tu(st, 1, 't').gives, 'teller', 'Micha kann nichts mitnehmen');
});

test('Gesehen werden = Nachschlag: ein Teller mehr statt Verwarnung; über teller.max ist die Mission gescheitert', () => {
  const st = start(['christian'], 'voll');
  // Mutter Rubbert schaut auf den Tisch: Christian läuft hin und bleibt stehen
  const seen = [];
  let ev = tick(st, 50, [{ type: 'interact', unit: 0, obj: st.objs.find(o => o.ch === 't').id }]);
  for (let t = 0; t < 200_000; t += 50) { for (const e of ev) if (e.type === 'talk' || e.type === 'end') seen.push(e); if (st.over) break; ev = tick(st, 50); }
  const talks = seen.filter(e => e.type === 'talk');
  assert.deepEqual(talks[0] && [talks[0].more, talks[0].tellerTotal, talks[0].tellerLeft, talks[0].strikes, talks[0].say], [1, 4, 4, 0, 'Du hast ja gar nichts mehr! Nachschlag!'], 'eigener Spruch der Mission, kein Leben weg');
  assert.equal(st.units[0].down, false);
  assert.deepEqual([talks.length, st.teller.total, st.teller.more], [4, 7, 4], 'jedes Erwischtwerden legt einen Teller nach');
  const end = seen.at(-1);
  assert.deepEqual([end.type, end.result, end.reason, end.text], ['end', 'fail', 'teller', 'Der Tisch biegt sich. Mehr geht nicht. Noch ein Gang.']);
  assert.deepEqual(questSummary(st).teller, { total: 7, more: 4 });
  // ohne max wächst das Ziel einfach weiter (Mission ohne Obergrenze)
  const M = { ...a.missions.find(q => q.id === 'm99-tisch'), teller: { n: 2, thing: 'teller' } };
  const s2 = createQuest({ mission: M, setup: { layoutId: 'lokal', variantId: 'voll', mirror: false, seed: 3 }, team: [F('christian')], rng: rng(3) });
  tick(s2, 50, [{ type: 'interact', unit: 0, obj: s2.objs.find(o => o.ch === 't').id }]);
  for (let t = 0; t < 120_000 && !s2.over; t += 50) tick(s2, 50);
  assert.deepEqual([s2.over, s2.teller.total > 6], [false, true]);
});

test('Mission mit allen fünf Rüthern: mission.units hebt die Grenze von drei auf', () => {
  const alle = RUETHERS.map(r => r.id);
  assert.deepEqual(start(alle, 'ruhig', { maxUnits: 5 }).units.map(u => u.id), alle);
  assert.deepEqual(start(alle).units.map(u => u.id), alle.slice(0, 3), 'ohne Angabe bleibt es bei drei');
  const st = start(alle, 'ruhig', { maxUnits: 5 });
  assert.equal(new Set(st.units.map(u => `${Math.floor(u.x)},${Math.floor(u.y)}`)).size, 5, 'jeder hat seinen eigenen Platz auf der Plattform');
  for (let i = 0; i < 100; i++) tick(st, 50);
  assert.equal(st.over, false);
  // die Ansicht reicht mission.units durch, der Rahmen erlaubt die Team-Wahl bis fünf
  // (der alte Ausdruck „Math.max(1, m?.units | 0) || 3“ ergab ohne units 1: Im Browser lief jede Mission ohne units mit einem einzigen Rüther)
  assert.match(readFileSync(new URL('../../js/quest/view.js', import.meta.url), 'utf8'), /maxUnits: coop \? COOP\.MAX_UNITS : maxUnitsOf\(m\)/);
  assert.deepEqual([undefined, {}, { units: 0 }, { units: 1 }, { units: 4 }, { units: 5 }, { units: 9 }].map(maxUnitsOf), [3, 3, 3, 1, 4, 5, 5]);
  assert.deepEqual(J.teamRule(a.events[1].missions['m99-tisch']), { min: 1, max: 5, exclude: [], fixed: null, hint: '' });
  assert.equal(a.missions.find(q => q.id === 'm99-tisch').units, 5);
});

test('Skalierung: Die Mission wird aus dem Stand des Monats gebaut (mehr Teller, andere Variante, zusätzliche Wache)', () => {
  const save = fresh(); J.setEnv({ getSave: () => save });
  setClock(new Date('2027-08-13T10:00'));
  const basis = J.missionFor(save, 'm99-tisch');
  assert.equal(basis, a.missions.find(q => q.id === 'm99-tisch'), 'ohne Anlass ist es die Mission selbst');
  J.apiFor(PROBE).inv.add('batterie', 2);
  const hart = J.missionFor(save, 'm99-tisch');
  assert.deepEqual([hart.id, hart.teller.n, hart.layouts[0].variants.map(v => v.id), hart.layouts[0].variants[0].enemies.map(e => e.type)], ['m99-tisch', 4, ['voll'], ['mutter-rubbert', 'vater-rubbert', 'stefan']]);
  assert.equal(basis.layouts[0].variants.length, 2, 'die Daten der Mission bleiben, wie sie sind');
  const st = createQuest({ mission: hart, team: [F('christian')], rng: rng(2) });
  assert.deepEqual([st.missionId, st.variantId, st.teller.total, st.enemies.length], ['m99-tisch', 'voll', 4, 3]);
  assert.equal(J.missionFor(save, 'm99-glocke'), a.missions[0]);
  assert.equal(J.missionFor(save, 'gibtsnicht'), null);
  setClock(null);
});

test('Gesperrte Fähigkeit in der Quest: Befehl scheitert mit dem Grund, alles andere geht weiter', () => {
  const save = fresh(); J.setEnv({ getSave: () => save });
  setClock(new Date('2027-08-28T10:00'));
  const locked = J.sperren(save).quest;
  assert.deepEqual(locked, { beer: 'Fastenzeit: kein Dosenbier bis zum 3.9.' });
  const st = createQuest({ mission: 'm99-tisch', setup: { layoutId: 'lokal', variantId: 'ruhig', mirror: false, seed: 3 }, team: [{ ...F('christian'), loadout: loadoutFor(save, 'christian') }], rng: rng(3), locked });
  let ev = tick(st, 50, [{ type: 'ability', unit: 0, ability: 'beer', target: { x: 5.5, y: 3.5 } }]);
  assert.deepEqual(ev.filter(e => e.type === 'fail').map(e => [e.reason, e.text, e.ability]), [['locked', 'Fastenzeit: kein Dosenbier bis zum 3.9.', 'beer']]);
  assert.equal(st.units[0].cd.beer, undefined, 'keine Abklingzeit verbraucht');
  ev = tick(st, 50, [{ type: 'ability', unit: 0, ability: 'plus70', target: { door: 0 } }]);
  assert.equal(ev.some(e => e.reason === 'locked'), false, 'die anderen Fähigkeiten sind frei');
  const frei = createQuest({ mission: 'm99-tisch', setup: { layoutId: 'lokal', variantId: 'ruhig', mirror: false, seed: 3 }, team: [F('christian')], rng: rng(3) });
  assert.equal(tick(frei, 50, [{ type: 'ability', unit: 0, ability: 'beer', target: { x: 5.5, y: 3.5 } }]).some(e => e.type === 'fail'), false, 'ohne Sperre fliegt die Dose');
  setClock(null);
});
