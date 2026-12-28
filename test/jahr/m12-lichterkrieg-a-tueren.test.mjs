// Lichterkrieg, Agent A: Adventskalender Jahr 2. 24 Türen, jede eine kleine Weihnachtsmission an einem Ort aus 2027: Aufbau, Karten-
// Prüfung aller Varianten, je Tür und Variante Durchläufe mit der echten Engine bis zum Erfolg, dazu der Kniff einzelner Türen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { tick, ENEMY_TYPES } from '../../js/quest/engine.js';
import { THEMES } from '../../js/quest/draw.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { datei } from './hilfe.mjs';
import { spieleNachAnzeige } from '../anzeige.mjs';
import { A, KAL, Q, TUEREN, T, mid, start, pruefeKarte, ruhigerStart, maleAlles, lauf, objs, setze, allein, typ } from './m12-lichterkrieg-a-hilfe.test.mjs';

const pads = q => q.layouts[0].map.join('').split('P').length - 1;
// Aus welchem Monat der Schauplatz stammt: Kennung des Schauplatzes, sonst diese Tabelle (eigene Schauplätze für Orte, die 2027 nur
// Arena oder offene Welt waren, und die verschneite Mosel aus dem Grundspiel)
const ORT = { 'm12-osterinsel': 'm04', 'm12-jobcenter': 'm05', 'm12-ibiza': 'm08', 'm12-spukfestung': 'm10', mosel: 'm09',
  'm12-grillplatz': 'm06', 'm12-schanze': 'm06', 'm12-rodelbahn': 'm07', 'm12-weinberg': 'm09' };
const monatVon = theme => ORT[theme] || theme.slice(0, 3);

test('Kalender Jahr 2: 24 Türen führen in der Reihenfolge des Jahres an Orte aus 2027 zurück, alle im Plan genannten sind dabei', () => {
  assert.deepEqual(KAL.doors.map(d => d.id), TUEREN);
  assert.deepEqual(A.missions.slice(7).map(q => q.id), TUEREN, 'jede Tür ist eine Mission des Monats');
  assert.equal(new Set(KAL.doors.map(d => d.title)).size, 24);
  const monate = KAL.doors.map(d => monatVon(d.theme));
  assert.deepEqual(monate, ['m01', 'm01', 'm02', 'm02', 'm02', 'm03', 'm03', 'm04', 'm04', 'm04', 'm05', 'm05', 'm06', 'm06', 'm07', 'm07', 'm08', 'm09', 'm09', 'm10', 'm10', 'm10', 'm11', 'm11']);
  assert.deepEqual([...new Set(monate)], ['m01', 'm02', 'm03', 'm04', 'm05', 'm06', 'm07', 'm08', 'm09', 'm10', 'm11'], 'jeder Monat des Plans von Januar bis November, auch der August (Ibiza); m02 ist das Kürzel der Ostsee-Kur (Türen 3 bis 5)');
  assert.deepEqual(KAL.doors.slice(2, 5).map(d => d.theme), ['m02-kurpark', 'm02-strand', 'm02-lokal'], 'die drei Schauplätze der Kur, jeder einmal');
  // „Alter Markt“ stand im Plan: Karneval 2027 ist gestrichen, Tür 3 führt stattdessen in den Kurpark von Zingst
  const orte = KAL.doors.map(d => d.place).join(' | ');
  for (const ort of ['Börse', 'Zingst', 'Rabino Expo', 'Osterinsel', 'Jobcenter', 'Grillplatz', 'Hüttenbergstraße', 'Ibiza', 'Mosel', 'Spukfestung', 'Umspannwerk']) assert.ok(orte.includes(ort), `${ort} fehlt: ${orte}`);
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

test('Kalender Jahr 2: jede Tür ist eine kleine Mission mit kurzem Briefing, einem Kniff, zwei Varianten, Fundstück, Bildern und einer Empfehlung, die nicht selbst im Weg steht', () => {
  const kniff = q => ['teller', 'takt', 'wake', 'oven', 'meter', 'light', 'vehicle', 'key'].filter(k => q[k]).concat(Object.values(q.legend).flatMap(D => [D.hold && 'hold', D.kind === 'search' && 'suchen', D.clears && 'clears', D.fuse && 'ablenkung', D.zone && 'zone', D.needs && D.gives && 'kette', D.noise && 'laerm'].filter(Boolean)),
    Object.values(q.things || {}).flatMap(D => [D.clink && 'klirren', D.throw && 'werfen'].filter(Boolean)), q.layouts[0].map.some(r => r.includes('i')) ? ['eis'] : [],
    q.layouts[0].variants.flatMap(v => v.enemies.flatMap(e => { const o = { ...ENEMY_TYPES[e.type].opt, ...e }; return [o.confiscate && 'abnehmen', o.resets && 'zuruecksetzen', o.stalks && 'verfolger', o.tag && 'anhaengen', o.cost && 'kosten', o.blocker && 'besetzt', o.sleeps && 'schlaeft', o.takt && 'takt'].filter(Boolean); })));
  const alle = new Set();
  for (const d of KAL.doors) {
    const q = Q[d.id], L = q.layouts[0], leg = Object.values(q.legend);
    assert.ok(q.nofight && q.mirror === false && q.finish === 'goal' && q.timeMs === null && q.layouts.length === 1, `${d.id}: Grundform`);
    assert.ok(L.map[0].length <= 16 && L.map.length <= 25 && L.map.length > L.map[0].length && pads(q) === 4, `${d.id}: kleine Karte im Hochformat mit 2×2-Start`);
    assert.ok(L.variants.length === 2 && L.variants.every(v => v.name && v.desc.length > 30 && v.enemies.length >= 1 && v.enemies.length <= 4), `${d.id}: zwei Varianten`);
    assert.ok(q.intro.length > 60 && q.intro.length <= 200 && q.intro.split(/[.!?] /).length <= 4 && q.hint.length <= 95 && q.hint.split('. ').length === 1, `${d.id}: Briefing kurz (${q.intro.length}/${q.hint.length})`);
    assert.ok(q.texts.success.length > 60 && q.texts.fail && q.objective.label, `${d.id}: Texte`);
    assert.ok(q.regie.zweizeilig && Array.isArray(q.tipps) && q.tipps.every(t => t.id.startsWith(d.id) && t.sagt.length <= 170 && (t.wann || t.nurListe)), `${d.id}: führt Schritt für Schritt, Regeln erst im Spiel`);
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

// ---------- verständlich: Ein Spieler ohne Vorwissen tut nur, was oben steht und wohin die Spur zeigt ----------
// Von Hand macht er nur, was der Schirm sagt: loslassen, wenn „Weg da!“ blinkt, die Gittertür antippen, den Schneeball auf die markierte Stelle werfen
const hand = (st, z) => {
  const u = st.units[st.regie.wer], b = st.units.find(x => x.busy?.hold && x.busy.ready);
  if (b) return { type: 'move', unit: b.i, to: mid(st.pads[0]) };
  if (u.intent) return null;
  if (z?.tuer != null) return { type: 'door', unit: u.i, door: z.tuer };
  return z?.wurf ? { type: 'throw', unit: u.i, to: mid(z) } : null;
};
// Obergrenzen je Tür: [Sekunden, erwischt]. Der Spieler wartet nie auf eine Lücke, er läuft einfach los.
const GRENZE = { default: [65, 4], 4: [100, 3], 3: [75, 6], 8: [75, 6], 17: [50, 6], 18: [65, 6], 19: [90, 4] };
TUEREN.forEach((id, i) => {
  test(`${id} „${Q[id].name}“ (${Q[id].place}): nur nach der Anzeige zu schaffen, jede Variante, allein, zu zweit und zu dritt`, () => {
    const m = Q[id], [maxS, maxE] = GRENZE[i + 1] || GRENZE.default, out = [];
    m.layouts[0].variants.forEach((V, variante) => { for (const team of m.solo ? [[m.solo]] : [['christian', 'hildegard'], ['micha'], ['christian', 'hildegard', 'micha']]) for (const seed of [1, 7, 11]) {
      const { st, auftraege } = spieleNachAnzeige(m, { variante, seed, team, tu: hand, max: 300_000 }), wo = `${id}/${V.id} ${team} Seed ${seed}`, s = Math.round(st.time / 1000);
      assert.deepEqual([st.result, st.reason], ['success', 'goal'], `${wo}: ${st.result} ${st.reason} nach ${s} s, ${auftraege.join(' > ')}`);
      assert.ok(s <= maxS && st.caught <= maxE, `${wo}: ${s} s, ${st.caught}-mal erwischt`);
      for (const a of auftraege) assert.ok(a.length <= 42 && !/undefined|null/.test(a), `${wo}: „${a}“`);
      assert.ok(auftraege.length >= 2, `${wo}: die Anzeige geht mit`);
      out.push(`${s}/${st.caught}`);
    } });
    console.log(`  ${id}: ${out.join(' ')}`);
  });
});

test('Kein Ziel liegt unter den Knöpfen +, − und Spur (rechte Spalte, oben): dort trifft der Finger den Knopf', () => {
  for (const id of TUEREN) { const st = start(id), W = st.w; if (W === 12) assert.deepEqual(st.objs.filter(o => o.x === W - 2 && o.y <= 4).map(o => `${id} ${o.ch}`), []); }
});

test('Tür 18 (Campingplatz): die Spur bleibt bei einem Vorzelt, bis der Becher dort steht, und springt nicht hin und her', () => {
  for (const variante of [0, 1]) {
    const { auftraege } = spieleNachAnzeige(Q['m12-tuer-18'], { variante, team: ['christian', 'hildegard'], tu: hand }), l = auftraege.map(a => a.split(':')[0]);
    assert.ok(l.every((a, i) => a !== 'Bringen' || l[i + 1] !== 'Bringen') && !auftraege.includes('Bringen: Kessel'), auftraege.join(' > '));
  }
});

test('Türen 13, 14, 15 und 19: Orte aus dem Sommer, aber es ist Dezember: Schnee', () => {
  for (const n of [13, 14, 15, 19]) {
    const q = Q[TUEREN[n - 1]], t = THEMES[q.theme], hell = c => [1, 3, 5].reduce((a, i) => a + parseInt(c.slice(i, i + 2), 16), 0) / 3;
    assert.ok(q.winter && q.theme.startsWith('m12-') && hell(t.f1) > 170 && parseInt(t.f1.slice(5), 16) >= parseInt(t.f1.slice(3, 5), 16), `${q.id}: Boden ${t.f1}`);
  }
  for (const t of ['m06-schanze', 'm06-abend', 'm07-strasse', 'm09-camp']) assert.notEqual(THEMES[t].f1, '#eef3f8', `${t} bleibt Sommer`);
});

// ---------- der Kniff einzelner Türen ----------
test('Tür 3 (Zingst, Kurpark): der Kurdirektor drückt einem die Kurordnung in die Hand, die macht langsam, je Rüther einmal', () => {
  const st = start('m12-tuer-03'), u = st.units[0], direktor = st.enemies.find(e => e.type === 'm02-kurdirektor');
  st.enemies.splice(0, st.enemies.length, direktor); direktor.i = 0; Object.assign(direktor, { x: 8.5, y: 12.5, dir: Math.PI, patrol: [] });
  setze(st, u, 5, 12);
  const talk = typ(lauf(st, 3000), 'talk')[0];
  assert.deepEqual([talk.tag, talk.tagLabel, u.slowK], ['kurordnung', 'Kurordnung, drei Ordner', 0.7]);
});

test('Tür 4 (Zingst): Möwen fliegen und nehmen die Kugel ab, sie liegt wieder im Strandkorb', () => {
  const st = start('m12-tuer-04'), u = st.units[0], m = st.enemies[0];
  assert.ok(ENEMY_TYPES['m02-moewe'].flying && m.opt.confiscate);
  st.enemies.splice(1); Object.assign(m, { x: 9.5, y: 6.5, dir: Math.PI, patrol: [], home: { x: 9.5, y: 6.5, dir: Math.PI } });
  setze(st, u, 6, 6); u.thing = 'kugel'; u.thingFrom = objs(st, 'c')[0].id;
  assert.equal(typ(lauf(st, 4000), 'talk')[0]?.took, 'kugel');
  assert.equal(u.thing, null);
});

test('Tür 5 (Futterkutter): Teller-Mechanik im Kleinen, Viktor nimmt einen mit', () => {
  const st = allein(start('m12-tuer-05', 0, 7, ['viktor'])), v = st.units[0];
  assert.deepEqual([st.objective.type, st.teller.total, Q['m12-tuer-05'].teller.max], ['teller', 3, 9]);
  setze(st, v, 4, 11);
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
  setze(st, u, 8, 18); lauf(st, 2000);
  assert.ok(st.meter > 0.1 && st.meter < 0.2, `Mief ${st.meter}`);
  u.thing = 'duftbaum'; u.thingFrom = objs(st, 'd')[0].id;
  lauf(st, 2700, [{ type: 'interact', unit: 0, obj: b.id }]);
  const voll = st.meter; lauf(st, 3000);
  assert.ok(b.count === 1 && st.meter < voll, 'Duftbaum hängt, die Leiste fällt wieder');
  const c = allein(start('m12-tuer-10')), w = c.units[0];
  setze(c, w, 8, 18);
  const end = typ(lauf(c, 20_000), 'end')[0];
  assert.deepEqual([end.result, end.reason, end.text], ['fail', 'meter', Q['m12-tuer-10'].texts.meter]);
});

test('Tür 11 (Jobcenter): vier Stationen in fester Folge, jede verlangt das Papier der vorigen', () => {
  const st = allein(start('m12-tuer-11')), u = st.units[0], q = Q['m12-tuer-11'];
  assert.deepEqual(['a', 'b', 'c', 'd'].map(ch => [q.legend[ch].needs || null, q.legend[ch].gives || null]), [[null, 'antrag'], ['antrag', 'stempel'], ['stempel', 'kopie'], ['kopie', null]]);
  setze(st, u, 10, 4);
  assert.match(typ(lauf(st, 300, [{ type: 'interact', unit: 0, obj: objs(st, 'd')[0].id }]), 'fail')[0].text, /dreifach/);
  setze(st, u, 1, 4); u.thing = 'antrag';
  lauf(st, 3300, [{ type: 'interact', unit: 0, obj: objs(st, 'b')[0].id }]);
  assert.equal(u.thing, 'stempel');
});

test('Tür 13 (Grillplatz): solange Vater Rubbert am Grill steht, ist er besetzt; die Essensglocke ruft ihn weg', () => {
  const st = start('m12-tuer-13'), u = st.units[0], g = objs(st, 'g')[0], e = objs(st, 'e')[0];
  st.enemies.splice(1); assert.ok(st.enemies[0].opt.blocker);
  for (const x of st.units) x.immuneUntil = 1e9;
  setze(st, u, 5, 12); u.thing = 'wurst';
  assert.equal(typ(lauf(st, 300, [{ type: 'interact', unit: 0, obj: g.id }]), 'fail')[0].reason, 'occupied');
  setze(st, u, 7, 19);
  lauf(st, 12_000, [{ type: 'interact', unit: 0, obj: e.id }]);
  setze(st, u, 5, 12);
  lauf(st, 3500, [{ type: 'interact', unit: 0, obj: g.id }]);
  assert.equal(g.count, 1, 'die Bratwurst liegt');
});

test('Tür 15 (Hüttenbergstraße): wer im Kreis der Schneekanone stehen bleibt, schneit ein', () => {
  const st = allein(start('m12-tuer-15')), u = st.units[0];
  setze(st, u, 6, 20);
  const end = typ(lauf(st, 80_000), 'end')[0];
  assert.deepEqual([end.result, end.reason, end.text], ['fail', 'meter', Q['m12-tuer-15'].texts.meter]);
  assert.equal(objs(st, '1').length + objs(st, '2').length + objs(st, '3').length + objs(st, '4').length, 4);
});

test('Tür 16 (Hengsteysee): im Tretboot ist das Wasser befahrbar', () => {
  const st = allein(start('m12-tuer-16')), u = st.units[0];
  lauf(st, 6000, [{ type: 'interact', unit: 0, obj: objs(st, 'o').at(-1).id }]);
  assert.equal(st.tiles[Math.floor(u.y) * st.w + Math.floor(u.x)], 'W');
  assert.equal(objs(st, 'o').at(-1).count, 1);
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
  setze(st, u, 5, 9);
  lauf(st, 30_000); lauf(st, 2500, [{ type: 'interact', unit: 0, obj: z.id }]);
  assert.equal(st.oven.until, 112_000, '40 s dazu, nie über die volle Uhr hinaus');
  const end = typ(lauf(st, 90_000), 'end')[0];
  assert.deepEqual([end.result, end.reason, end.text], ['fail', 'burnt', Q['m12-tuer-18'].texts.burnt]);
});

test('Tür 20 (Hildegards Haus): hinter jeder Tür liegt eine knarzende Diele; wer hin und her läuft, weckt Hildegard', () => {
  const st = start('m12-tuer-20'), u = st.units[0];
  assert.ok(st.dark && st.enemies.some(e => e.type === 'hildegard' && e.state === 'sleep') && u.id === 'christian');
  st.enemies.splice(0, st.enemies.length, st.enemies.find(e => e.type === 'hildegard')); st.enemies[0].i = 0;
  setze(st, u, 8, 13);
  let end = null;
  for (let k = 0; k < 8 && !end; k++) end = typ(lauf(st, 1500, [{ type: 'move', unit: 0, to: { x: 8.5, y: k % 2 ? 13.5 : 10.5 } }]), 'end')[0] || null;
  assert.deepEqual([end?.result, end?.reason, end?.text], ['fail', 'wake', Q['m12-tuer-20'].texts.wake]);
});

test('Tür 21 (Worringen): die Kerze brennt beim Gehen herunter, neue Kerzen laden nach', () => {
  const st = allein(start('m12-tuer-21')), u = st.units[0];
  assert.deepEqual([st.dark, st.light.left], [true, 40_000]);
  lauf(st, 3000); assert.equal(st.light.left, 40_000, 'im Stehen brennt sie nicht');
  lauf(st, 3000, [{ type: 'move', unit: 0, to: { x: 5.5, y: 15.5 } }]);
  assert.ok(st.light.left < 40_000);
  setze(st, u, 5, 13);
  lauf(st, 1500, [{ type: 'interact', unit: 0, obj: objs(st, 'e')[1].id }]);
  assert.equal(st.light.left, 40_000);
});

test('Tür 12 (Maibaum): solange jemand am Baum steht, schickt die Anzeige zur Glocke und lässt abwarten, nicht in die Wachen hinein', () => {
  const m = Q['m12-tuer-12'], { auftraege, ereignisse } = spieleNachAnzeige(m, { team: ['christian'], tu: hand });
  assert.deepEqual(auftraege.map(a => a.split(':')[0]), ['Lichterkette holen', 'Wachen weglocken', 'Abwarten, bis alle zur Glocke laufen', 'Umwickeln', 'Geschafft!']);
  assert.ok(!ereignisse.talk);
});

test('Tür 22 (Spukfestung): Kerze, übers Eis, Zettel zurück; jede Platte trägt einmal und friert wieder zu, niemand sitzt fest', () => {
  const st = allein(start('m12-tuer-22')), u = st.units[0], eis = () => st.tiles.filter(c => c === 'i').length;
  assert.equal(eis(), 12);
  lauf(st, 200, [{ type: 'interact', unit: 0, obj: objs(st, 'b')[0].id }]);
  assert.equal(st.objective.done, 0, 'mit einem Tipp ist nichts gewonnen');
  setze(st, u, 3, 13); u.intent = null;
  lauf(st, 5000, [{ type: 'move', unit: 0, to: { x: 3.5, y: 7.5 } }]);
  assert.ok(Math.floor(u.y) <= 8, `drüben: ${u.y}`);
  assert.equal(eis(), 6, 'ein Weg ist weg, der andere steht noch');
  lauf(st, 16_000);
  assert.equal(eis(), 12, 'nach 15 s ist alles wieder zu');
  assert.ok(!st.over);
});

test('Tür 23 (Umspannwerk): die Anzeige sagt drehen, dann loslassen; wer hört, bekommt keinen Knall', () => {
  const { auftraege, ereignisse } = spieleNachAnzeige(Q['m12-tuer-23'], { team: ['micha'], tu: hand });
  assert.ok(auftraege.some(a => a.startsWith('Drehen')) && auftraege.some(a => a.startsWith('Jetzt loslassen')) && !ereignisse.bang);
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
