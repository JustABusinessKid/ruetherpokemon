// Weinlese an der Mosel, Agent A: Karten-Prüfung aller Missionen und Varianten, Aufbau der Missionen (Wege, Ablenkung, Fundstücke,
// Speicherpunkte) und das Event: Termine, Freischaltung, Besetzung, Belohnungen. Durchläufe: m09-mosel-a-durchlauf.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { RUETHERS, RUETHER_BY_ID } from '../../js/data.js';
import { EXT } from '../../js/ext.js';
import { emptySaveV3, catchReward, visiblePool, equipAbility, loadoutFor, questSats } from '../../js/progress.js';
import { createQuest, tick, ENEMY_TYPES, abilityTargets } from '../../js/quest/engine.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { makeFighter } from '../../js/battle.js';
import { MISSIONS } from '../../js/quest/missions.js';
import { ZELTWIESE } from '../../js/jahr/m09-mosel/a/wiese.js';

const M = J.monat('m09-mosel'), A = M.a, EV = A.events[0];
const IDS = ['m09-wohnwagen', 'm09-duschpflicht', 'm09-fruehsport', 'm09-kiosk', 'm09-weinlese', 'm09-federweisser', 'm09-kanu', 'm09-flammen'];
const Q = Object.fromEntries(A.missions.map(q => [q.id, q]));
const at = s => setClock(new Date(s));
const rng = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const legendOf = (q, V) => ({ ...q.legend, ...q.layouts[0].legend, ...(V.over?.legend || {}) });
// Fundstück = Objekt nur mit Spruch: zählt nicht zum Ziel, gibt nichts, lenkt nicht ab
const fund = D => D.say && !D.goal && !D.gives && !D.needs && !D.fuse && !D.kind && !D.zone && !D.oven;
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 0;
  return s;
}
const env = save => J.setEnv({ getSave: () => save, persist: () => {}, toast: () => {}, popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: () => {}, back: () => {}, busy: () => false, online: null, pos: () => ({ lat: 51, lon: 7, real: true }) });
const ok = { result: 'success', score: 1, alarmFree: true };

test('m09 A: die acht Missionen des Plans mit den festen Kennungen, Texten, Bildern und je zwei Varianten', () => {
  assert.deepEqual(A.missions.map(q => q.id), IDS);
  assert.deepEqual(Object.keys(EV.missions), IDS, 'jede Mission steht im Event');
  for (const q of A.missions) {
    assert.equal(EVENT_BY_ID[q.id], q);
    assert.ok(q.nofight && q.timeMs === null && q.finish === 'goal' && q.mirror === false, `${q.id}: Event-Mission ohne Kampf, Ende mit dem Ziel`);
    assert.ok(q.intro.length > 80 && q.hint.length > 80 && q.texts.success.length > 60 && q.texts.fail, `${q.id}: Texte`);
    assert.equal(q.layouts.length, 1);
    assert.ok(q.layouts[0].variants.length >= 2, `${q.id}: mindestens zwei Varianten`);
    for (const V of q.layouts[0].variants) {
      assert.ok(V.name && V.desc.length > 60, `${q.id}/${V.id}: Beschreibung`);
      assert.ok(V.enemies.length >= 6, `${q.id}/${V.id}: genug los (${V.enemies.length})`);
      const L = legendOf(q, V);
      for (const [ch, D] of Object.entries(L)) {
        assert.ok(D.name, `${q.id}: Objekt ${ch} ohne Namen`);
        if (D.needs) assert.ok(q.things[D.needs] && Object.values(L).some(X => X.gives === D.needs), `${q.id}: ${ch} braucht ${D.needs}, aber nichts gibt es her`);
        if (D.gives) assert.ok(q.things[D.gives], `${q.id}: ${ch} gibt ${D.gives}, steht nicht in things`);
      }
      for (const e of V.enemies) { const T = ENEMY_TYPES[e.type]; assert.ok(existsSync(T.face ? `sprites/${T.face}.png` : `art/${T.sprite}.png`), `${e.type}: Bild`); }
      // Spaß-Kriterien: Ablenkung oder Zeitfenster, Fundstücke mit Spruch
      const takt = !!(V.over?.takt || q.takt) || V.enemies.some(e => e.takt) || Object.values(L).some(D => D.zone?.a);
      assert.ok(Object.values(L).some(D => D.fuse) || takt, `${q.id}/${V.id}: weder Ablenkung noch Zeitfenster`);
      assert.ok(Object.values(L).filter(fund).length >= 2, `${q.id}: zwei Fundstücke mit Spruch`);
    }
    if (q.padArt) assert.ok(existsSync(`art/${q.padArt}.png`), `${q.id}: padArt`);
    if (q.vehicle) assert.ok(existsSync(`art/${q.vehicle.art}.png`), `${q.id}: Fahrzeug`);
    if (q.objective.art) assert.ok(existsSync(`art/${q.objective.art}.png`), `${q.id}: Ziel-Symbol`);
    if (q.key) assert.ok(q.things[q.key] && q.layouts[0].map.some(r => r.includes('L')), `${q.id}: Schlüssel und Tür`);
  }
  // große Karten und Karten mit Verwarnungen haben Speicherpunkte
  for (const id of ['m09-wohnwagen', 'm09-duschpflicht', 'm09-flammen']) assert.ok(Q[id].strikes >= 3 && [...Q[id].layouts[0].map.join('')].filter(c => Q[id].legend[c]?.cp).length >= 3, `${id}: Verwarnungen und Speicherpunkte`);
  assert.deepEqual(IDS.map(id => `${Q[id].layouts[0].map[0].length}x${Q[id].layouts[0].map.length}`), ['44x30', '64x48', '30x22', '36x24', '46x32', '36x24', '84x26', '56x36']);
  // Besetzung laut Plan: zwei ausdrückliche Solo-Missionen (Viktor, Ramona), Christian fährt und trinkt allein, Christian und Micha lesen
  assert.deepEqual(IDS.map(id => Q[id].solo || null), ['christian', 'viktor', null, 'ramona', null, 'christian', null, null]);
  // Stefan ist der Nachbar: in jeder Mission und Variante dabei, als Figur aus dem Fundament bzw. im Kanu
  for (const id of IDS) for (const V of Q[id].layouts[0].variants) assert.ok(V.enemies.some(e => e.type === 'stefan' || e.type === 'm09-kanu-stefan'), `${id}/${V.id}: Stefan fehlt`);
});

test('m09 A: Stefan redet nie über Viktors Geruch, Texte ohne Emojis', () => {
  const texte = [];
  const walk = v => { if (typeof v === 'string') texte.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(A.missions.map(q => [q.name, q.intro, q.hint, q.texts, q.lines, q.legend, q.layouts.map(l => l.variants.map(v => [v.name, v.desc]))]));
  walk(A.enemies); walk(A.events.map(e => [e.title, e.intro, e.final.text, Object.values(e.missions).map(d => [d.lock, d.team?.hint])])); walk(A.abilities);
  assert.ok(texte.length > 300);
  for (const t of texte) assert.doesNotMatch(t, /\p{Extended_Pictographic}/u, t);
  const stefan = [];
  for (const q of A.missions) stefan.push(...Object.values(q.lines?.stefan || {}).flat());
  for (const s of [...stefan, ...Object.values(A.enemies['m09-kanu-stefan'].lines).flat()]) assert.doesNotMatch(s, /riech|stink|Geruch|müffel|Deo|wasch/i, s);
  assert.ok(stefan.length >= 24 && IDS.filter(id => id !== 'm09-kanu').every(id => Q[id].lines.stefan.talk.length >= 3), 'Stefan hat in jeder Mission eigene Sprüche');
  assert.ok(stefan.some(s => /Bulletproof Coffee/.test(s)) && stefan.some(s => /Kieser/.test(s)));
});

test('m09 A: Karten sind dicht, alle Objekte, Standorte und Ziele sind vom Start erreichbar (jede Variante)', () => {
  for (const q of A.missions) for (const V of q.layouts[0].variants) {
    const L = q.layouts[0], rows = L.map.map(r => r.split('')), h = rows.length, w = rows[0].length, cell = (x, y) => rows[y]?.[x], leg = legendOf(q, V), tag = `${q.id}/${V.id}`;
    for (const [x, y, ch] of V.patch || []) rows[y][x] = ch;
    const walk = (x, y, zu = 'L') => { const c = cell(x, y); return c != null && !'#T'.includes(c) && !zu.includes(c) && (c !== 'W' || !!q.vehicle?.water) && !leg[c]; };
    assert.ok(rows.every(r => r.length === w && r[0] === '#' && r[w - 1] === '#') && rows[0].every(c => c === '#') && rows[h - 1].every(c => c === '#'), `${tag}: Rand`);
    const pads = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = cell(x, y);
      assert.ok('#.DLPWT~Z'.includes(c) || leg[c], `${tag}: Zeichen ${c} bei ${x},${y}`);
      if (c === 'P') pads.push([x, y]);
      if (c === 'D' || c === 'L') assert.ok((walk(x, y - 1) && walk(x, y + 1)) || (walk(x - 1, y) && walk(x + 1, y)), `${tag}: Tür ${x},${y} führt nirgends hin`);
    }
    assert.equal(pads.length, 9, `${tag}: Startfläche 3×3`);
    const flood = zu => { const seen = new Set([pads[0].join()]), todo = [pads[0]]; while (todo.length) { const [x, y] = todo.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && walk(x + dx, y + dy, zu)) { seen.add(k); todo.push([x + dx, y + dy]); } } } return seen; };
    const seen = flood('');
    assert.ok(seen.has(L.gate.join()), `${tag}: gate`);
    for (const ch of Object.keys(leg)) assert.ok(rows.some(r => r.includes(ch)), `${tag}: ${ch} fehlt auf der Karte`);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (leg[cell(x, y)]) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)), `${tag}: ${cell(x, y)} ${x},${y} unerreichbar`);
      if (cell(x, y) === 'Z') assert.ok(seen.has(`${x},${y}`), `${tag}: Ziel ${x},${y} unerreichbar`);
    }
    for (const e of V.enemies) for (const p of [e.at, ...(e.patrol || []), ...(e.to ? [e.to] : [])]) assert.ok(seen.has(`${p[0]},${p[1]}`), `${tag}: ${e.type} steht auf ${p[0]},${p[1]} (${cell(p[0], p[1])})`);
    if (q.objective.type === 'reach') assert.ok(rows.some(r => r.includes('Z')), `${tag}: Zielbereich`);
    if (q.id === 'm09-duschpflicht') { // zweiter Weg: auch mit geschlossener Schranke kommt man (außen herum) zum Wohnwagen
      const ohne = flood('L');
      assert.ok(ohne.has('60,37'), `${tag}: ohne Marke kein Weg`);
      assert.equal(cell(40, 22), 'L', `${tag}: die Schranke steht im Zaun hinter dem Duschhaus`);
      for (let y = 11; y <= 40; y++) assert.ok('TL'.includes(cell(40, y)), `${tag}: Lücke im Zaun bei ${y}`);
    }
    // Wer am Start stehen bleibt, wird in den ersten 5 s von niemandem gesehen
    const team = (q.solo ? [q.solo] : ['christian', 'micha']).map(id => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level: 5 }));
    const st = createQuest({ mission: q, setup: { layoutId: L.id, variantId: V.id, mirror: false, seed: 7 }, team, rng: rng(7) });
    const ev = []; for (let t = 0; t < 5000 && !st.over; t += 50) ev.push(...tick(st, 50));
    assert.deepEqual(ev.filter(e => e.type === 'talk' || e.type === 'suspicious').map(e => `${e.type} von ${st.enemies[e.enemy].type}`), [], `${tag}: am Start gesehen`);
    assert.equal(st.over, false);
  }
});

test('m09 A: der Schauplatz ist der Campingplatz aus „Nie wieder duschen“ (Duschpflicht spielt auf derselben Karte)', () => {
  const alt = MISSIONS.find(m => m.id === 'camping').layouts.find(l => l.id === 'zeltwiese').map;
  assert.deepEqual(ZELTWIESE, alt, 'die kopierte Zeltwiese ist die aus missions.js');
  const neu = Q['m09-duschpflicht'].layouts[0].map;
  let same = 0; for (let y = 0; y < 48; y++) for (let x = 0; x < 64; x++) if (neu[y][x] === alt[y][x]) same++;
  assert.ok(same / (64 * 48) > 0.95, `nur umgebaut, nicht neu: ${(same / 30.72).toFixed(1)} % gleich`);
  assert.equal(Q['m09-duschpflicht'].place, MISSIONS.find(m => m.id === 'camping').place);
  for (const q of A.missions) assert.ok(/Mosel|Camping/.test(q.place), `${q.id}: ${q.place}`);
  assert.deepEqual(Object.keys(A.themes).sort(), ['m09-abend', 'm09-camp', 'm09-fluss', 'm09-kiosk']);
  for (const t of Object.keys(A.themes)) assert.equal(EXT.bg(t), 'art/bg-mosel.png');
});

test('m09 A: Termine: vor dem 1.9. ist nichts zu sehen, jede Mission erscheint an ihrem Tag, nach dem 30.9. ist das Event weg', () => {
  const save = fresh(); env(save);
  const sichtbar = () => J.eventView(save, M, EV).chapters.flatMap(c => c.missions.map(q => q.id));
  at('2027-08-31T23:59');
  assert.equal(J.eventVisible(M, EV), false);
  assert.ok(IDS.every(id => J.missionState(save, M, EV, id) === 'hidden'));
  const tage = { 'm09-wohnwagen': '2027-09-01', 'm09-duschpflicht': '2027-09-04', 'm09-fruehsport': '2027-09-08', 'm09-kiosk': '2027-09-11', 'm09-weinlese': '2027-09-15', 'm09-federweisser': '2027-09-18', 'm09-kanu': '2027-09-22', 'm09-flammen': '2027-09-25' };
  assert.deepEqual(Object.fromEntries(IDS.map(id => [id, EV.missions[id].from])), tage);
  IDS.forEach((id, i) => {
    at(`${tage[id]}T00:00`);
    assert.deepEqual(sichtbar(), IDS.slice(0, i + 1), `am ${tage[id]}`);
    if (i) { at(new Date(new Date(`${tage[id]}T00:00`).getTime() - 60_000)); assert.deepEqual(sichtbar(), IDS.slice(0, i), `eine Minute vor ${tage[id]}`); }
  });
  // Mittwoch und Samstag im Wechsel, das Finale am letzten Samstag, spielbar bis Monatsende
  assert.deepEqual(IDS.map(id => new Date(`${tage[id]}T12:00`).getDay()), [3, 6, 3, 6, 3, 6, 3, 6]);
  at('2027-09-30T23:59'); assert.equal(sichtbar().length, 8);
  at('2027-10-01T00:00');
  assert.equal(J.eventVisible(M, EV), false);
  assert.ok(IDS.every(id => J.missionState(save, M, EV, id) === 'hidden'));
  setClock(null);
});

test('m09 A: Kapitel, Besetzung, Freischaltung des Finales und Belohnungen (4.000 je Mission, Finale 12.000, Postkarten, Camping-Rüther)', () => {
  const save = fresh(); env(save);
  at('2027-09-26T12:00');
  assert.deepEqual(EV.chapters.map(c => [c.title, c.missions]), [['Anreise', IDS.slice(0, 2)], ['Platzleben', IDS.slice(2, 4)], ['Weinlese', IDS.slice(4, 6)], ['Auf dem Fluss', IDS.slice(6, 8)]]);
  assert.deepEqual(IDS.map(id => EV.missions[id].sats), [4000, 4000, 4000, 4000, 4000, 4000, 4000, 12_000]);
  assert.deepEqual(IDS.map(id => J.teamRule(EV.missions[id]).fixed), [['christian'], ['viktor'], null, ['ramona'], ['christian', 'micha'], ['christian'], null, null]);
  assert.deepEqual([J.teamRule(EV.missions['m09-fruehsport']).max, J.teamRule(EV.missions['m09-kanu']).max, J.teamRule(EV.missions['m09-flammen']).max], [3, 2, 3]);
  for (const id of IDS) assert.deepEqual(questSats(id), { coin: 0, base: EV.missions[id].sats / 10, done: 0 }, `${id}: Wiederholung zahlt 10 %`);
  // das Finale ist sichtbar, aber gesperrt, bis der Wohnwagen steht
  assert.equal(J.missionState(save, M, EV, 'm09-flammen'), 'locked');
  assert.match(EV.missions['m09-flammen'].lock, /Wohnwagen/);
  // Scheitern zahlt nichts und schaltet nichts frei
  let r = J.finishMission(save, 'm09-wohnwagen', { result: 'fail', score: 0 });
  assert.deepEqual([r.reward.sats, r.first, save.sats], [0, false, 0]);
  // erste Mission: 4.000 Sats und eine Blanko-Postkarte, das Finale geht auf
  r = J.finishMission(save, 'm09-wohnwagen', ok, rng(3));
  assert.deepEqual([r.reward.sats, r.first, save.sats, save.jahr['m09-mosel'].inv.postkarte], [4000, true, 4000, 1]);
  assert.deepEqual(r.gained.map(g => [g.title, g.lines]), [['Wohnwagen einparken', ['+1 Blanko-Postkarte']]]);
  assert.equal(J.missionState(save, M, EV, 'm09-flammen'), 'open');
  r = J.finishMission(save, 'm09-wohnwagen', ok);
  assert.deepEqual([r.reward.sats, r.gained.length, save.jahr['m09-mosel'].inv.postkarte], [400, 0, 1], 'noch einmal: 10 %, keine zweite Postkarte');
  // Kapitel 1 geschafft: ein epischer Camping-Rüther (die Variante legt Agent B an; ohne sie kommt er ohne Variante)
  const box = save.box.length;
  r = J.finishMission(save, 'm09-duschpflicht', ok, rng(5));
  assert.deepEqual(r.gained.map(g => g.title), ['Duschpflicht', 'Kapitel geschafft: Anreise']);
  assert.equal(save.box.length, box + 1);
  assert.equal(save.box.at(-1).rarity, 'episch');
  assert.ok([undefined, 'camping'].includes(save.box.at(-1).skin));
  // Kapitel 2: 3.000 Sats und eine Blanko-Postkarte
  J.finishMission(save, 'm09-fruehsport', ok);
  const s0 = save.sats; r = J.finishMission(save, 'm09-kiosk', ok);
  assert.equal(save.sats - s0, 4000 + 3000);
  assert.deepEqual(r.gained.at(-1).lines, ['+3.000 Sats', '+1 Blanko-Postkarte']);
  // Federweißer bringt Christians Event-Fähigkeit
  assert.equal(visiblePool(save, 'christian').includes('m09-schoppen'), false);
  J.finishMission(save, 'm09-weinlese', ok);
  r = J.finishMission(save, 'm09-federweisser', ok, rng(8));
  assert.deepEqual(r.gained[0].lines, ['+1 Blanko-Postkarte', 'Neue Fähigkeit: Ein Schoppen Federweißer']);
  assert.deepEqual([visiblePool(save, 'christian').includes('m09-schoppen'), visiblePool(save, 'micha').includes('m09-schoppen')], [true, false]);
  assert.equal(equipAbility(save, 'christian', 'm09-schoppen').ok, true);
  assert.deepEqual(loadoutFor(save, 'christian')[2], { id: 'm09-schoppen', level: 1 });
  // Finale: 12.000, zwei Blanko-Postkarten, Kapitel 4 (zwei Super-Münzen, eine Blanko-Postkarte) und der legendäre Camping-Rüther nach Wahl
  J.finishMission(save, 'm09-kanu', ok);
  assert.equal(J.pendingPick(save), null);
  const s1 = save.sats, coins = save.items.supercoin || 0;
  r = J.finishMission(save, 'm09-flammen', ok, rng(9));
  assert.equal(save.sats - s1, 12_000);
  assert.deepEqual(r.gained.map(g => [g.title, !!g.final]), [['Mosel in Flammen', false], ['Kapitel geschafft: Auf dem Fluss', false], ['Weinlese an der Mosel: alles geschafft', true]]);
  assert.equal((save.items.supercoin || 0) - coins, 2);
  assert.equal(save.jahr['m09-mosel'].inv.postkarte, 7 * 1 + 2 + 1 + 1, '11 Blanko-Postkarten aus Missionen und Kapiteln: die Hälfte der 22 Fang-Motive von B, Fänge bleiben nötig (test/jahr/naehte.test.mjs)');
  const p = J.pendingPick(save);
  assert.deepEqual({ monat: p.monat, rarity: p.pick.rarity, n: p.options.length }, { monat: 'm09-mosel', rarity: 'legendaer', n: 5 });
  const inst = J.claimPick(save, 'm09-mosel', 'viktor');
  assert.deepEqual([inst.id, inst.rarity], ['viktor', 'legendaer']);
  const v = J.eventView(save, M, EV);
  assert.deepEqual({ done: v.done, total: v.total, final: v.final.got, chap: v.chapters.map(c => c.got) }, { done: 8, total: 8, final: true, chap: [true, true, true, true] });
  // nach dem Fenster bleibt das Erspielte
  at('2027-10-05T12:00');
  assert.equal(save.questLog['m09-flammen'].done, true);
  assert.equal(save.jahr['m09-mosel'].inv.postkarte, 11);
  setClock(null);
});

test('m09 A: Event-Fähigkeit „Ein Schoppen Federweißer“ wirkt in einer Mission (wie Viktors Argumentationslogik), nur bei Christian', () => {
  const lo = id => [{ id: 'plus70', level: 1 }, { id: 'beer', level: 1 }, { id, level: 1 }];
  const F = (id, loadout) => ({ ...makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level: 5 }), loadout });
  const q = Q['m09-federweisser'], setup = { layoutId: 'weinstand', variantId: 'nachmittag', mirror: false, seed: 7 };
  const st = createQuest({ mission: q, setup, team: [F('christian', lo('m09-schoppen'))], rng: rng(7) });
  assert.deepEqual(st.units[0].abilities.map(a => a.id), ['plus70', 'beer', 'm09-schoppen']);
  const u = st.units[0], koenigin = st.enemies.find(e => e.type === 'm09-weinkoenigin');
  Object.assign(u, { x: koenigin.x - 2, y: koenigin.y, tile: Math.floor(koenigin.y) * st.w + Math.floor(koenigin.x - 2) }); u.immuneUntil = 1e9;
  assert.ok(abilityTargets(st, 0, 'm09-schoppen').some(t => t.enemy === koenigin.i || t === koenigin.i || t.i === koenigin.i), 'die Weinkönigin ist in Reichweite');
  const ev = tick(st, 50, [{ type: 'ability', unit: 0, ability: 'm09-schoppen', target: { enemy: koenigin.i } }]);
  for (let t = 0; t < 2000; t += 50) ev.push(...tick(st, 50));
  const a = ev.find(e => e.type === 'ability');
  assert.deepEqual({ as: a.as, name: a.name, say: a.say, ms: a.ms }, { as: 'argue', name: 'Ein Schoppen Federweißer', say: 'Probier mal. Der gärt noch.', ms: 7000 });
  assert.equal(koenigin.state, 'stunned');
  const m = createQuest({ mission: Q['m09-weinlese'], setup: { layoutId: 'weinberg', variantId: 'vormittag', mirror: false, seed: 7 }, team: [F('micha', [{ id: 'm09-schoppen', level: 1 }])], rng: rng(7) });
  assert.equal(m.units[0].abilities.some(x => x.id === 'm09-schoppen'), false, 'Micha kann sie nicht führen');
});
