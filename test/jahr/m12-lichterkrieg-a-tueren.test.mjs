// Lichterkrieg, Agent A: Adventskalender Jahr 2. 24 Türen, jede eine kleine Weihnachtsmission an einem Ort aus 2027: Aufbau, Karten-
// Prüfung aller Varianten, je Tür und Variante Durchläufe mit der echten Engine bis zum Erfolg, dazu der Kniff einzelner Türen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { tick, ENEMY_TYPES } from '../../js/quest/engine.js';
import { THEMES } from '../../js/quest/draw.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { datei } from './hilfe.mjs';
import { A, KAL, Q, TUEREN, T, start, loese, planFuer, pruefeKarte, ruhigerStart, maleAlles, lauf, objs, setze, allein, typ } from './m12-lichterkrieg-a-hilfe.test.mjs';

const pads = q => q.layouts[0].map.join('').split('P').length - 1;
// Aus welchem Monat der Schauplatz stammt: Kennung des Schauplatzes, sonst diese Tabelle (eigene Schauplätze für Orte, die 2027 nur
// Arena oder offene Welt waren, und die verschneite Mosel aus dem Grundspiel)
const ORT = { 'm12-osterinsel': 'm04', 'm12-jobcenter': 'm05', 'm12-ibiza': 'm08', 'm12-spukfestung': 'm10', mosel: 'm09' };
const monatVon = theme => ORT[theme] || theme.slice(0, 3);

test('Kalender Jahr 2: 24 Türen führen in der Reihenfolge des Jahres an Orte aus 2027 zurück, alle im Plan genannten sind dabei', () => {
  assert.deepEqual(KAL.doors.map(d => d.id), TUEREN);
  assert.deepEqual(A.missions.slice(7).map(q => q.id), TUEREN, 'jede Tür ist eine Mission des Monats');
  assert.equal(new Set(KAL.doors.map(d => d.title)).size, 24);
  const monate = KAL.doors.map(d => monatVon(d.theme));
  assert.deepEqual(monate, ['m01', 'm01', 'm02', 'm02', 'm02', 'm03', 'm03', 'm04', 'm04', 'm04', 'm05', 'm05', 'm06', 'm06', 'm07', 'm07', 'm08', 'm09', 'm09', 'm10', 'm10', 'm10', 'm11', 'm11']);
  assert.deepEqual([...new Set(monate)], ['m01', 'm02', 'm03', 'm04', 'm05', 'm06', 'm07', 'm08', 'm09', 'm10', 'm11'], 'jeder Monat von Januar bis November, auch der August (Ibiza)');
  const orte = KAL.doors.map(d => d.place).join(' | ');
  for (const ort of ['Börse', 'Alter Markt', 'Zingst', 'Rabino Expo', 'Osterinsel', 'Jobcenter', 'Grillplatz', 'Hüttenbergstraße', 'Ibiza', 'Mosel', 'Spukfestung', 'Umspannwerk']) assert.ok(orte.includes(ort), `${ort} fehlt: ${orte}`);
  // Schauplätze anderer Monate werden benutzt, wie sie sind; Gegnertypen kommen aus dem Monat des Orts oder aus dem Grundspiel
  for (const d of KAL.doors) {
    const q = Q[d.id], m = monatVon(d.theme);
    assert.ok(THEMES[d.theme] && q.theme === d.theme && q.place === d.place && q.name === d.title, d.id);
    for (const t of q.layouts[0].variants.flatMap(v => v.enemies.map(e => e.type))) assert.ok(!/^m\d\d-/.test(t) || t.startsWith(`${m}-`) || t.startsWith('m12-'), `${d.id}: ${t} gehört nicht an diesen Ort`);
  }
  assert.deepEqual(KAL.grand, { ruether: { rarity: 'legendaer', skin: 'jahr2027', id: 'random' } }, 'alle 24 = legendärer Rüther des Jahres');
  assert.deepEqual(KAL.ohne, ['heiligabend']);
  assert.match(KAL.grandText, /Rüther des Jahres/);
});

test('Kalender Jahr 2: jede Tür ist eine kleine Mission mit einem Kniff, zwei Varianten, Fundstück, Bildern und einer Empfehlung, die nicht selbst im Weg steht', () => {
  const kniff = q => ['teller', 'takt', 'wake', 'oven', 'meter', 'light', 'vehicle', 'key'].filter(k => q[k]).concat(Object.values(q.legend).flatMap(D => [D.hold && 'hold', D.kind === 'search' && 'suchen', D.clears && 'clears', D.fuse && 'ablenkung', D.zone && 'zone', D.needs && D.gives && 'kette', D.noise && 'laerm'].filter(Boolean)),
    Object.values(q.things || {}).flatMap(D => [D.clink && 'klirren', D.throw && 'werfen'].filter(Boolean)), q.layouts[0].map.some(r => r.includes('i')) ? ['eis'] : [],
    q.layouts[0].variants.flatMap(v => v.enemies.flatMap(e => { const o = { ...ENEMY_TYPES[e.type].opt, ...e }; return [o.confiscate && 'abnehmen', o.resets && 'zuruecksetzen', o.stalks && 'verfolger', o.tag && 'anhaengen', o.cost && 'kosten', o.blocker && 'besetzt', o.sleeps && 'schlaeft', o.takt && 'takt'].filter(Boolean); })));
  const alle = new Set();
  for (const d of KAL.doors) {
    const q = Q[d.id], L = q.layouts[0], leg = Object.values(q.legend);
    assert.ok(q.nofight && q.mirror === false && q.finish === 'goal' && q.timeMs === null && q.layouts.length === 1, `${d.id}: Grundform`);
    assert.ok(L.map[0].length <= 24 && L.map.length <= 25 && pads(q) === 4, `${d.id}: kleine Karte mit 2×2-Start`);
    assert.ok(L.variants.length === 2 && L.variants.every(v => v.name && v.desc.length > 30 && v.enemies.length >= 1 && v.enemies.length <= 4), `${d.id}: zwei Varianten`);
    assert.ok(q.intro.length > 100 && q.hint.length > 80 && q.texts.success.length > 60 && q.texts.fail && q.objective.label, `${d.id}: Texte`);
    assert.equal(leg.filter(D => D.done === 'Angesehen.' && D.say).length, 1, `${d.id}: ein Fundstück mit Spruch`);
    for (const D of [...leg, ...Object.values(q.things || {})]) { assert.ok(datei(`art/${D.art}.png`), `${d.id}: art/${D.art}.png`); if (D.needs) assert.ok(q.things[D.needs], `${d.id}: needs ${D.needs}`); if (D.gives) assert.ok(q.things[D.gives], `${d.id}: gives ${D.gives}`); }
    for (const e of L.variants.flatMap(v => v.enemies)) { const E = ENEMY_TYPES[e.type]; assert.ok(E && datei(E.face ? `sprites/${E.face}.png` : `art/${E.sprite}.png`), `${d.id}: ${e.type}`); }
    if (d.ruether) { assert.ok(RUETHER_BY_ID[d.ruether]); for (const e of L.variants.flatMap(v => v.enemies)) assert.notEqual(ENEMY_TYPES[e.type].face, d.ruether, `${d.id}: ${d.ruether} ist empfohlen und Hindernis`); }
    assert.equal(q.solo || null, d.solo ? d.ruether : null, `${d.id}: solo`);
    const k = kniff(q);
    assert.ok(k.length >= 1, `${d.id}: kein Kniff`);
    for (const x of k) alle.add(x);
  }
  assert.ok(alle.size >= 20, `die Türen nutzen viele verschiedene Bausteine: ${[...alle].join(', ')}`);
  assert.deepEqual(KAL.doors.filter(d => d.solo).map(d => [d.day ?? KAL.doors.indexOf(d) + 1, d.ruether]), [[20, 'christian']]);
  const empf = KAL.doors.map(d => d.ruether).filter(Boolean);
  assert.deepEqual(['christian', 'hildegard', 'micha', 'ramona', 'viktor'].map(r => empf.filter(x => x === r).length), [5, 4, 3, 3, 2], 'Empfehlungen über alle fünf verteilt');
});

test('Kalender Jahr 2: Karten sind dicht, alles ist vom Start erreichbar, am Start steht niemand im Kegel', () => {
  for (const id of TUEREN) Q[id].layouts[0].variants.forEach((V, vi) => { pruefeKarte(Q[id], V, { pads: 4 }); ruhigerStart(id, vi); });
});

test('Schauplätze: die Kachelmaler (eigene und die der anderen Monate) malen jede Karte des Dezembers, ohne zu werfen', () => {
  let eigene = 0;
  for (const q of A.missions) { const st = start(q.id), n = maleAlles(st, THEMES[q.theme]); if (q.theme.startsWith('m12-')) eigene += n; }
  assert.ok(eigene > 500, `eigene Maler liefen ${eigene}-mal`);
  for (const t of Object.keys(A.themes)) assert.ok(A.missions.some(q => q.theme === t), `Schauplatz ${t} wird benutzt`);
  // die Leuchtfiguren der Rubberts stehen auf T-Kacheln der Grundkarte
  const st = start('m12-rentier');
  for (const k of st.layout.lichter) { const [x, y] = k.split(',').map(Number); assert.equal(st.tiles[y * st.w + x], 'T', k); }
  assert.ok(J.monat('m12-lichterkrieg').a.themeBg['m12-nachbarn'] && Object.values(A.themeBg).every(p => datei(p)));
});

for (const id of TUEREN) {
  test(`${id} „${Q[id].name}“ (${Q[id].place}): mit jeder Variante zum Erfolg`, () => {
    const out = [];
    Q[id].layouts[0].variants.forEach((V, vi) => { for (const seed of [7, 2, 11]) {
      const st = start(id, vi, seed); loese(st, planFuer(id, V.id));
      assert.deepEqual([st.result, st.reason], ['success', 'goal'], `${id}/${V.id} Seed ${seed}: ${st.result} ${st.reason} nach ${Math.round(st.time / 1000)} s (${st.objective.done}/${st.objective.total})`);
      out.push(`${Math.round(st.time / 1000)} s`);
    } });
    console.log(`  ${id}: ${out.join(' / ')}`);
  });
}

// ---------- der Kniff einzelner Türen ----------
test('Tür 3 (Alter Markt): der Köbes hängt einen Kranz Kölsch an, der macht langsam, je Rüther einmal', () => {
  const st = start('m12-tuer-03'), u = st.units[0], koebes = st.enemies.find(e => e.type === 'm02-koebes');
  st.enemies.splice(0, st.enemies.length, koebes); koebes.i = 0; Object.assign(koebes, { x: 8.5, y: 6.5, dir: Math.PI, patrol: [] });
  setze(st, u, 5, 6);
  const talk = typ(lauf(st, 3000), 'talk')[0];
  assert.deepEqual([talk.tag, talk.tagLabel, u.slowK], ['kranz', 'Kranz Kölsch', 0.7]);
});

test('Tür 4 (Zingst): Möwen fliegen und nehmen die Kugel ab, sie liegt wieder im Strandkorb', () => {
  const st = start('m12-tuer-04'), u = st.units[0], m = st.enemies[0];
  assert.ok(ENEMY_TYPES['m02-moewe'].flying && m.opt.confiscate);
  st.enemies.splice(1); Object.assign(m, { x: 12.5, y: 2.5, dir: Math.PI, patrol: [] });
  setze(st, u, 9, 2); u.thing = 'kugel'; u.thingFrom = objs(st, 'c')[0].id;
  assert.equal(typ(lauf(st, 4000), 'talk')[0]?.took, 'kugel');
  assert.equal(u.thing, null);
});

test('Tür 5 (Futterkutter): Teller-Mechanik im Kleinen, Viktor nimmt einen mit', () => {
  const st = allein(start('m12-tuer-05', 0, 7, ['viktor'])), v = st.units[0];
  assert.deepEqual([st.objective.type, st.teller.total, Q['m12-tuer-05'].teller.max], ['teller', 3, 7]);
  setze(st, v, 11, 5);
  lauf(st, 800, [{ type: 'interact', unit: 0, obj: objs(st, 't')[0].id }]);
  assert.deepEqual([st.teller.left, v.thing], [2, null]);
});

test('Tür 6 (Rabino Expo): jedes Gespräch mit einem Closer kostet 500 Sats', () => {
  const st = start('m12-tuer-06'), u = st.units[0], c = st.enemies[0];
  st.enemies.splice(1); Object.assign(c, { x: 8.5, y: 9.5, dir: Math.PI, patrol: [] });
  setze(st, u, 5, 9);
  assert.equal(typ(lauf(st, 3000), 'talk')[0].cost, 500);
  assert.equal(st.cost, 500);
});

test('Tür 7 (Limassol): der Käfig ist zu, der Schlüssel liegt in einem von vier Schließfächern, eines klemmt', () => {
  const st = start('m12-tuer-07'), f = objs(st, 'x');
  assert.deepEqual([st.doors.filter(d => d.locked).length, f.length, f.map(o => o.content).sort()], [1, 4, ['empty', 'empty', 'hit', 'trap']]);
  assert.equal(Q['m12-tuer-07'].key, 'schluessel');
});

test('Tür 10 (Viktors Wohnung): am Sockenhaufen steigt die Mief-Leiste, mit Duftbaum ist der Haufen entschärft; voll = gescheitert', () => {
  const st = allein(start('m12-tuer-10')), u = st.units[0], b = objs(st, 'b')[0];
  setze(st, u, 3, 8); lauf(st, 2000);
  assert.ok(st.meter > 0.1 && st.meter < 0.2, `Mief ${st.meter}`);
  u.thing = 'duftbaum'; u.thingFrom = objs(st, 'd')[0].id;
  lauf(st, 2700, [{ type: 'interact', unit: 0, obj: b.id }]);
  const voll = st.meter; lauf(st, 3000);
  assert.ok(b.count === 1 && st.meter < voll, 'Duftbaum hängt, die Leiste fällt wieder');
  const c = allein(start('m12-tuer-10')), w = c.units[0];
  setze(c, w, 3, 8);
  const end = typ(lauf(c, 20_000), 'end')[0];
  assert.deepEqual([end.result, end.reason, end.text], ['fail', 'meter', Q['m12-tuer-10'].texts.meter]);
});

test('Tür 11 (Jobcenter): vier Stationen in fester Folge, jede verlangt das Papier der vorigen', () => {
  const st = allein(start('m12-tuer-11')), u = st.units[0], q = Q['m12-tuer-11'];
  assert.deepEqual(['a', 'b', 'c', 'd'].map(ch => [q.legend[ch].needs || null, q.legend[ch].gives || null]), [[null, 'antrag'], ['antrag', 'stempel'], ['stempel', 'kopie'], ['kopie', null]]);
  setze(st, u, 17, 9);
  assert.match(typ(lauf(st, 300, [{ type: 'interact', unit: 0, obj: objs(st, 'd')[0].id }]), 'fail')[0].text, /dreifach/);
  setze(st, u, 17, 2); u.thing = 'antrag';
  lauf(st, 3300, [{ type: 'interact', unit: 0, obj: objs(st, 'b')[0].id }]);
  assert.equal(u.thing, 'stempel');
});

test('Tür 13 (Grillplatz): solange Vater Rubbert am Grill steht, ist er besetzt; die Essensglocke ruft ihn weg', () => {
  const st = start('m12-tuer-13'), u = st.units[0], g = objs(st, 'g')[0], e = objs(st, 'e')[0];
  st.enemies.splice(1); assert.ok(st.enemies[0].opt.blocker);
  for (const x of st.units) x.immuneUntil = 1e9;
  setze(st, u, 9, 5); u.thing = 'wurst';
  assert.equal(typ(lauf(st, 300, [{ type: 'interact', unit: 0, obj: g.id }]), 'fail')[0].reason, 'occupied');
  setze(st, u, 2, 7);
  lauf(st, 12_000, [{ type: 'interact', unit: 0, obj: e.id }]);
  setze(st, u, 9, 5);
  lauf(st, 3500, [{ type: 'interact', unit: 0, obj: g.id }]);
  assert.equal(g.count, 1, 'die Bratwurst liegt');
});

test('Tür 15 (Hüttenbergstraße): wer im Kreis der Schneekanone stehen bleibt, schneit ein', () => {
  const st = allein(start('m12-tuer-15')), u = st.units[0];
  setze(st, u, 9, 20);
  const end = typ(lauf(st, 30_000), 'end')[0];
  assert.deepEqual([end.result, end.reason, end.text], ['fail', 'meter', Q['m12-tuer-15'].texts.meter]);
  assert.equal(objs(st, '1').length + objs(st, '2').length + objs(st, '3').length + objs(st, '4').length, 4);
});

test('Tür 16 (Hengsteysee): im Tretboot ist das Wasser befahrbar', () => {
  const st = allein(start('m12-tuer-16')), u = st.units[0];
  lauf(st, 6000, [{ type: 'interact', unit: 0, obj: objs(st, 'o')[0].id }]);
  assert.equal(st.tiles[Math.floor(u.y) * st.w + Math.floor(u.x)], 'W');
  assert.equal(objs(st, 'o')[0].count, 1);
});

test('Tür 17 (Ibiza): der Animateur weiß immer, wo man steht, und holt in die Polonaise', () => {
  const st = start('m12-tuer-17'), u = st.units[0];
  assert.ok(st.enemies[0].opt.stalks && ENEMY_TYPES['m12-animateur'].speed > 3);
  const talk = typ(lauf(st, 15_000), 'talk')[0];
  assert.ok(talk && st.enemies[talk.enemy].type === 'm12-animateur' && ENEMY_TYPES['m12-animateur'].lines.talk.includes(talk.say), 'ohne sich zu rühren: erwischt');
  void u;
});

test('Tür 18 (Mosel): der Zuckerhut brennt herunter, Nachlegen bringt Zeit', () => {
  const st = allein(start('m12-tuer-18')), u = st.units[0], z = objs(st, 'z')[0];
  assert.ok(st.winter && st.oven.until === 80_000);
  setze(st, u, 12, 5);
  lauf(st, 30_000); lauf(st, 2500, [{ type: 'interact', unit: 0, obj: z.id }]);
  assert.equal(st.oven.until, 112_000, '40 s dazu, nie über die volle Uhr hinaus');
  const end = typ(lauf(st, 90_000), 'end')[0];
  assert.deepEqual([end.result, end.reason, end.text], ['fail', 'burnt', Q['m12-tuer-18'].texts.burnt]);
});

test('Tür 20 (Hildegards Haus): hinter jeder Tür liegt eine knarzende Diele; wer hin und her läuft, weckt Hildegard', () => {
  const st = start('m12-tuer-20'), u = st.units[0];
  assert.ok(st.dark && st.enemies.some(e => e.type === 'hildegard' && e.state === 'sleep') && u.id === 'christian');
  st.enemies.splice(0, st.enemies.length, st.enemies.find(e => e.type === 'hildegard')); st.enemies[0].i = 0;
  setze(st, u, 8, 8);
  let end = null;
  for (let k = 0; k < 8 && !end; k++) end = typ(lauf(st, 1500, [{ type: 'move', unit: 0, to: { x: k % 2 ? 8.5 : 11.5, y: 8.5 } }]), 'end')[0] || null;
  assert.deepEqual([end?.result, end?.reason, end?.text], ['fail', 'wake', Q['m12-tuer-20'].texts.wake]);
});

test('Tür 21 (Worringen): die Kerze brennt beim Gehen herunter, neue Kerzen laden nach', () => {
  const st = allein(start('m12-tuer-21')), u = st.units[0];
  assert.deepEqual([st.dark, st.light.left], [true, 40_000]);
  lauf(st, 3000); assert.equal(st.light.left, 40_000, 'im Stehen brennt sie nicht');
  lauf(st, 3000, [{ type: 'move', unit: 0, to: { x: 6.5, y: 5.5 } }]);
  assert.ok(st.light.left < 40_000);
  setze(st, u, 8, 5);
  lauf(st, 1500, [{ type: 'interact', unit: 0, obj: objs(st, 'e')[0].id }]);
  assert.equal(st.light.left, 40_000);
});

test('Tür 22 (Spukfestung): jede Eisplatte trägt genau einmal, es gibt zwei Wege über den See', () => {
  const st = allein(start('m12-tuer-22')), u = st.units[0], eis = () => st.tiles.filter(c => c === 'i').length;
  assert.equal(eis(), 12);
  setze(st, u, 8, 2);
  lauf(st, 6000, [{ type: 'move', unit: 0, to: { x: 13.5, y: 4.5 } }]);
  assert.ok(Math.floor(u.x) >= 13, `drüben: ${u.x}`);
  assert.equal(eis(), 6, 'der obere Weg ist weg, der untere steht noch');
  assert.equal(st.tiles[2 * st.w + 9], 'W');
});

test('Tür 24 (Hildegards Keller): Hildegard zieht jeden Stecker, an dem sie vorbeikommt; es zählt nur, was gleichzeitig steckt', () => {
  const st = start('m12-tuer-24'), a = objs(st, 'a')[0];
  for (const x of st.units) x.immuneUntil = 1e9;
  Object.assign(a, { count: 1, done: true, doneAt: 0 });
  const ev = lauf(st, 40_000);
  assert.ok(typ(ev, 'reset').some(e => e.obj === a.id) && a.count === 0);
  assert.ok(Q['m12-tuer-24'].lines.hildegard.reset.includes(typ(ev, 'reset')[0].say));
  assert.equal(st.objective.total, 3);
  void tick; void T;
});
