// Lichterkrieg, Agent A: die sieben Missionen des Monats. Karten-Prüfung aller Varianten, je Mission und Variante Durchläufe mit der
// echten Engine bis zum Erfolg (Bot und Starthilfe: m12-lichterkrieg-a-hilfe.test.mjs), dazu die Regeln jeder Mission einzeln.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tick, ENEMY_TYPES } from '../../js/quest/engine.js';
import { THEMES } from '../../js/quest/draw.js';
import { datei } from './hilfe.mjs';
import { A, EV, Q, MISSIONEN, FINALE, ALLE, T, besetzung, start, loese, planFuer, pruefeKarte, ruhigerStart, lauf, objs, setze, allein, typ } from './m12-lichterkrieg-a-hilfe.test.mjs';

const SIEBEN = [...MISSIONEN, FINALE], legende = q => Object.values(q.legend);
const gegner = q => q.layouts[0].variants.flatMap(v => v.enemies.map(e => e.type));
const STEFAN = /^(stefan$|m12-stefan-)/, GERUCH = /riech|Geruch|stink|dusch|Duft|müffel|Mief|Deo/i;

test('Lichterkrieg A: sieben Missionen laut Plan, mit Schauplatz, Texten, Bildern, zwei Varianten und der Besetzung aus dem Plan', () => {
  assert.deepEqual(A.missions.slice(0, 7).map(q => q.id).sort(), SIEBEN.slice().sort());
  assert.deepEqual(Object.keys(EV.missions), ['m12-stromkasten', 'm12-plaetzchen', 'm12-gluehwein', 'm12-geschenkeberg', 'm12-rentier', 'm12-tuev', 'm12-heiligabend'], 'Reihenfolge des Plans');
  assert.deepEqual(SIEBEN.map(id => Q[id].name), ['Stromkasten', 'Plätzchenschmuggel', 'Glühwein gegen Bitcoin', 'Ramonas Geschenkeberg', 'Das Aufblas-Rentier', 'Der Lichter-TÜV', 'Heiligabend bei beiden']);
  for (const id of SIEBEN) {
    const q = Q[id];
    assert.ok(THEMES[q.theme], `${id}: Schauplatz`);
    assert.ok(q.nofight && q.timeMs === null && q.finish === 'goal' && q.mirror === false, `${id}: Grundform`);
    assert.ok(q.intro.length > 100 && q.hint.length > 90 && q.regie && q.tipps.length >= 3 && q.texts.success.length > 80 && q.texts.fail, `${id}: Texte`);
    assert.equal(q.layouts.length, 1);
    assert.ok(q.layouts[0].variants.length >= 2 && q.layouts[0].variants.every(v => v.name && v.desc.length > 60), `${id}: mindestens zwei Varianten mit Beschreibung`);
    for (const D of [...legende(q), ...Object.values(q.things || {})]) { assert.ok(datei(`art/${D.art}.png`), `${id}: art/${D.art}.png`); if (D.needs) assert.ok(q.things[D.needs], `${id}: needs ${D.needs}`); if (D.gives) assert.ok(q.things[D.gives], `${id}: gives ${D.gives}`); }
    for (const t of gegner(q)) { const E = ENEMY_TYPES[t]; assert.ok(E, t); assert.ok(datei(E.face ? `sprites/${E.face}.png` : `art/${E.sprite}.png`), `${t}: Bild`); }
    // Spaß-Regeln des Auftrags: eine Ablenkung, zwei Fundstücke mit Spruch, große Karte, Erwischtwerden wirft nie zurück
    assert.equal(legende(q).filter(D => D.fuse && !D.goal).length, 1, `${id}: eine Ablenkung`);
    assert.equal(legende(q).filter(D => D.done === 'Angesehen.' && D.say).length, 2, `${id}: zwei Fundstücke mit Spruch`);
    assert.ok(q.layouts[0].map.length >= 24 && q.layouts[0].map[0].length >= 40, `${id}: große Karte`);
    assert.ok(!q.strikes && !q.texts.thrown && !legende(q).some(D => D.cp), `${id}: kein Rückwurf`);
    // Rüther, die als Hindernis auf der Karte stehen, spielen nicht mit
    q.layouts[0].variants.forEach((V, vi) => { const team = besetzung(id, vi); for (const e of V.enemies) assert.ok(!team.includes(ENEMY_TYPES[e.type].face), `${id}/${V.id}: ${e.type} ist Hindernis und im Team`); });
    assert.equal(q.solo || null, EV.missions[id].solo || null, `${id}: solo an Mission und Event gleich`);
  }
  assert.deepEqual(SIEBEN.map(id => besetzung(id)), [['micha', 'christian'], ['viktor'], ['christian', 'viktor', 'micha'], ['ramona'], ['viktor'], ['christian', 'hildegard', 'viktor'], ALLE]);
  assert.deepEqual([Q[FINALE].units, EV.missions[FINALE].team.max, Q[FINALE].objective.type, Q[FINALE].teller.n, Q[FINALE].teller.max], [5, 5, 'teller', 10, 18], 'Finale: alle fünf, Teller-Mechanik');
  assert.deepEqual(SIEBEN.map(id => `${Q[id].layouts[0].map[0].length}x${Q[id].layouts[0].map.length}`), ['48x30', '48x30', '40x24', '48x30', '48x30', '48x30', '48x30']);
});

test('Lichterkrieg A: Stefan steht in genau drei Missionen als Hindernis (Schild, Lichter-TÜV, Steuerbescheide) und sagt nie etwas über Viktors Geruch', () => {
  assert.deepEqual(SIEBEN.filter(id => gegner(Q[id]).some(t => STEFAN.test(t))), ['m12-stromkasten', 'm12-tuev', 'm12-heiligabend']);
  assert.deepEqual(SIEBEN.map(id => [...new Set(gegner(Q[id]).filter(t => STEFAN.test(t)))].join()).filter(Boolean), ['m12-stefan-schild', 'm12-stefan-tuev', 'm12-stefan-bescheid']);
  for (const id of ['m12-stromkasten', 'm12-tuev', 'm12-heiligabend']) for (const V of Q[id].layouts[0].variants) assert.ok(V.enemies.some(e => STEFAN.test(e.type)), `${id}/${V.id}: Stefan in jeder Variante`);
  assert.match(A.enemies['m12-stefan-schild'].lines.talk.join(' '), /Lichter sind Klassenkampf/);
  assert.match(A.enemies['m12-stefan-bescheid'].lines.talk.join(' '), /Steuerbescheide/);
  assert.equal(A.enemies['m12-stefan-tuev'].opt.resets, true, 'der Prüfer legt still');
  for (const t of Object.keys(A.enemies).filter(k => STEFAN.test(k))) { assert.ok(A.enemies[t].special && datei(`art/${A.enemies[t].sprite}.png`)); for (const s of Object.values(A.enemies[t].lines).flat()) assert.doesNotMatch(s, GERUCH, `${t}: ${s}`); }
  for (const q of A.missions) for (const [t, L] of Object.entries(q.lines || {})) if (STEFAN.test(t)) for (const s of Object.values(L).flat()) assert.doesNotMatch(s, GERUCH, `${q.id}: ${s}`);
  // die Türen des Kalenders kommen ohne Stefan aus
  assert.deepEqual(A.missions.slice(7).filter(q => gegner(q).some(t => /stefan/.test(t))).map(q => q.id), []);
});

test('Lichterkrieg A: Karten sind dicht, Türen führen durch, alles ist vom Start erreichbar, und am Start steht niemand im Kegel', () => {
  for (const id of SIEBEN) Q[id].layouts[0].variants.forEach((V, vi) => { pruefeKarte(Q[id], V); ruhigerStart(id, vi); });
});

for (const id of SIEBEN) {
  test(`${id}: mit jeder Variante zum Erfolg, auch wenn man sich erwischen lässt`, () => {
    const out = [];
    Q[id].layouts[0].variants.forEach((V, vi) => { for (const seed of [7, 2, 11]) {
      const st = start(id, vi, seed), log = loese(st, planFuer(id, V.id));
      assert.equal(st.result, 'success', `${id}/${V.id} Seed ${seed}: ${st.result} ${st.reason} nach ${Math.round(st.time / 1000)} s (${st.objective.done}/${st.objective.total})`);
      assert.equal(st.reason, 'goal');
      out.push(`${V.id} ${Math.round(st.time / 1000)} s (${st.caught}× erwischt${st.thrown ? `, ${st.thrown}× zurück` : ''}${st.teller ? `, +${st.teller.more} Teller` : ''}${log.bang ? `, ${log.bang}× Knall` : ''}${log.reset ? `, ${log.reset}× zurückgesetzt` : ''})`);
    } });
    console.log(`  ${id}: ${out.join(' / ')}`);
  });
}

// ---------- Regeln der einzelnen Missionen ----------
test('Stromkasten: Kabeltrommel nötig, der Kasten hängt hinter der Gittertür (Vierkant)', () => {
  const st = allein(start('m12-stromkasten')), [mi] = st.units, s = objs(st, 's')[0], a = objs(st, 'a')[0], tuer = st.doors.find(d => d.locked);
  assert.ok(tuer && Q['m12-stromkasten'].key === 'vierkant' && st.objective.total === 3);
  setze(st, mi, 32, 15);
  assert.match(typ(lauf(st, 500, [{ type: 'interact', unit: 0, obj: a.id }]), 'fail')[0].text, /Kabeltrommel/);
  mi.thing = 'kabel'; mi.thingFrom = objs(st, 'k')[0].id;
  const ev = lauf(st, 5000, [{ type: 'interact', unit: 0, obj: a.id }]);
  assert.ok(typ(ev, 'use').some(e => e.ch === 'a') && mi.thing === null && st.objective.done === 1);
  // Gittertür: mit dem Vierkant geht sie auf
  setze(st, mi, 23, 6); mi.thing = 'vierkant';
  lauf(st, 3000, [{ type: 'door', unit: 0, door: tuer.id }]);
  assert.equal(tuer.locked, false);
  mi.thing = 'kabel';
  lauf(st, 9000, [{ type: 'interact', unit: 0, obj: s.id }]);
  assert.equal(s.count, 1);
  assert.ok(Q['m12-stromkasten'].things.kabel.clink, 'die Trommel rattert beim Rennen');
});

test('Plätzchenschmuggel: Mutter Rubbert tauscht die Dose gegen Fischplatte (sie steht wieder bei Hildegard); ohne Dose beachtet sie Viktor nicht', () => {
  const mit = start('m12-plaetzchen'), v = mit.units[0], mutter = mit.enemies.find(e => e.type === 'mutter-rubbert');
  assert.ok(mutter.opt.confiscate && !mutter.opt.always);
  mit.enemies.splice(0, mit.enemies.length, mutter); mutter.i = 0;
  Object.assign(mutter, { x: 41.5, y: 5.5, dir: Math.PI, patrol: [] });
  setze(mit, v, 38, 5); v.thing = 'dose'; v.thingFrom = objs(mit, 'p')[0].id;
  const talk = typ(lauf(mit, 4000), 'talk')[0];
  assert.ok(talk && talk.took === 'dose' && v.thing === null, 'abgenommen');
  assert.ok(Q['m12-plaetzchen'].lines['mutter-rubbert'].take.includes(talk.say) && /Fisch|Matjes|Futterkutter/.test(talk.say), talk.say);
  const ohne = start('m12-plaetzchen'), w = ohne.units[0], m2 = ohne.enemies.find(e => e.type === 'mutter-rubbert');
  ohne.enemies.splice(0, ohne.enemies.length, m2); m2.i = 0;
  Object.assign(m2, { x: 41.5, y: 5.5, dir: Math.PI, patrol: [] });
  setze(ohne, w, 38, 5);
  assert.equal(typ(lauf(ohne, 6000), 'talk').length, 0, 'leere Hände: kein Gespräch');
  assert.deepEqual(['a', 'b', 'c'].map(ch => Q['m12-plaetzchen'].legend[ch].needs), ['dose', 'dose', 'dose']);
});

test('Glühwein gegen Bitcoin: Zahlung abwarten und loslassen zählt; zu lange hingehalten = doppelt bezahlt, zählt nicht, der Becher bleibt', () => {
  const st = allein(start('m12-gluehwein')), u = st.units[0], a = objs(st, 'a')[0], g = objs(st, 'g')[0];
  assert.equal(u.id, 'christian', 'Christian ist gesetzt');
  setze(st, u, 11, 10); u.thing = 'gluehwein'; u.thingFrom = g.id;
  const knall = lauf(st, 11_000, [{ type: 'interact', unit: 0, obj: a.id }]);
  assert.ok(typ(knall, 'holdReady').length === 1 && typ(knall, 'bang')[0].text.startsWith('DOPPELT BEZAHLT'));
  assert.deepEqual([a.count, u.thing, st.objective.done], [0, 'gluehwein', 0]);
  u.thing = 'gluehwein'; u.thingFrom = g.id;
  lauf(st, 3700, [{ type: 'interact', unit: 0, obj: a.id }]);
  const ok = lauf(st, 200, [{ type: 'stop', unit: 0 }]);
  assert.ok(typ(ok, 'use').some(e => e.ch === 'a' && e.text === 'Zahlung bestätigt.'));
  assert.deepEqual([a.count, st.objective.done], [1, 1]);
  assert.ok(ENEMY_TYPES.ordnungsamt.opt.confiscate, 'das Ordnungsamt nimmt Becher ab');
});

test('Ramonas Geschenkeberg: sechs Verstecke für je ein Paket, Hildegard nimmt Pakete ab, die anderen quatschen nur fest', () => {
  const q = Q['m12-geschenkeberg'], st = allein(start('m12-geschenkeberg')), u = st.units[0], a = objs(st, 'a')[0];
  assert.deepEqual([u.id, st.objective.total, 'abcdes'.split('').every(ch => q.legend[ch].needs === 'paket' && q.legend[ch].goal)], ['ramona', 6, true]);
  setze(st, u, 3, 12); u.thing = 'paket'; u.thingFrom = objs(st, 'p')[0].id;
  lauf(st, 3500, [{ type: 'interact', unit: 0, obj: a.id }]);
  assert.deepEqual([a.count, u.thing], [1, null]);
  u.thing = 'paket';
  assert.equal(typ(lauf(st, 300, [{ type: 'interact', unit: 0, obj: a.id }]), 'fail')[0].reason, 'done', 'in jedes Versteck passt genau eines');
  for (const V of q.layouts[0].variants) { assert.deepEqual(V.enemies.filter(e => e.confiscate).map(e => e.type), ['hildegard']); assert.deepEqual(V.enemies.map(e => e.type).sort(), ['christian', 'hildegard', 'micha', 'viktor']); }
});

test('Das Aufblas-Rentier: drei Stiche mit der Stricknadel (sie bleibt), zu tief = Knall; Vater Rubbert flickt und pumpt wieder auf', () => {
  const st = allein(start('m12-rentier')), u = st.units[0], r = objs(st, 'r')[0];
  assert.ok(st.dark && st.objective.total === 4, 'Nacht; drei Kammern und das Gebläse');
  setze(st, u, 37, 19);
  assert.match(typ(lauf(st, 300, [{ type: 'interact', unit: 0, obj: r.id }]), 'fail')[0].text, /Stricknadel/);
  u.thing = 'nadel'; u.thingFrom = objs(st, 'n')[0].id;
  for (let k = 1; k <= 3; k++) { lauf(st, 3700, [{ type: 'interact', unit: 0, obj: r.id }]); lauf(st, 200, [{ type: 'stop', unit: 0 }]); assert.deepEqual([r.count, u.thing], [k, 'nadel']); }
  // zu tief
  const b = allein(start('m12-rentier')), v = b.units[0], rb = objs(b, 'r')[0];
  setze(b, v, 37, 19); v.thing = 'nadel';
  assert.match(typ(lauf(b, 10_500, [{ type: 'interact', unit: 0, obj: rb.id }]), 'bang')[0].text, /PENG/);
  assert.deepEqual([rb.count, v.thing], [0, 'nadel'], 'zählt nicht, die Nadel bleibt');
  // Variante „Synchron zur Musik“: 45 s nach dem letzten Stich geht Vater Rubbert hin und pumpt alles wieder auf
  const c = start('m12-rentier', 1), rc = objs(c, 'r')[0], vater = c.enemies.find(e => e.type === 'm12-vater-licht');
  assert.deepEqual([vater.opt.resets, vater.opt.resetAfter, vater.opt.resetMax], ['r', 45_000, 1]);
  Object.assign(rc, { count: 3, done: true, doneAt: 0 });
  assert.equal(typ(lauf(c, 44_000), 'reset').length, 0, 'vorher bleibt er sitzen');
  const ev = lauf(c, 16_000);
  assert.ok(typ(ev, 'reset').some(e => e.obj === rc.id) && rc.count === 0, 'das Rentier steht wieder');
  assert.ok(A.enemies['m12-vater-licht'].lines.reset.includes(typ(ev, 'reset')[0].say));
});

test('Der Lichter-TÜV: Plaketten aus Stefans Koffer, Rauchmelder mit Testknopf; wo Stefan vorbeikommt, reißt er fremde Plaketten ab', () => {
  const q = Q['m12-tuev'], st = allein(start('m12-tuev')), u = st.units[0], a = objs(st, 'a')[0], m = objs(st, 'm')[0];
  assert.deepEqual([st.objective.total, q.legend.p.gives, 'abc'.split('').every(ch => q.legend[ch].needs === 'plakette'), q.legend.d.needs, q.legend.e.quiet], [6, 'plakette', true, 'loescher', true]);
  setze(st, u, 9, 3);
  assert.match(typ(lauf(st, 10_000, [{ type: 'interact', unit: 0, obj: m.id }]), 'bang')[0].text, /PIEEEEP/);
  assert.equal(m.count, 0);
  // Erstprüfung: Stefans Runde führt am Gartenzaun vorbei
  const b = start('m12-tuev', 0), za = objs(b, 'a')[0], zc = objs(b, 'c')[0];
  for (const o of [za, zc]) Object.assign(o, { count: 1, done: true, doneAt: 0 });
  for (const x of b.units) x.immuneUntil = 1e9;
  const ev = lauf(b, 90_000);
  assert.ok(typ(ev, 'reset').some(e => e.obj === za.id) && za.count === 0, 'Plakette am Zaun ist wieder ab');
  assert.equal(zc.count, 1, 'drinnen am Baum kommt er in dieser Variante nicht vorbei');
  assert.ok(A.enemies['m12-stefan-tuev'].lines.reset.includes(typ(ev, 'reset')[0].say));
  assert.equal(q.layouts[0].variants[1].enemies[0].resetAfter, 60_000, 'Nachprüfung: nach einer Minute geht er von selbst hin');
  for (const V of q.layouts[0].variants) assert.equal(V.enemies[0].resetMax, 2, 'höchstens zweimal');
  void a;
});

test('Heiligabend bei beiden: Teller verschwinden in Ablageorten, gesehen werden heißt Nachschlag, über 18 ist Schluss; Viktor steckt zwei ein, Ramona einen', () => {
  const q = Q[FINALE];
  assert.deepEqual(q.teller.mitnehmen, { viktor: 2, ramona: 1 });
  assert.deepEqual(Object.entries(q.legend).filter(([, D]) => D.ablage).map(([ch, D]) => `${ch}:${D.n}${D.cd ? '/' + D.cd / 1000 : ''}`), ['s:2', 'b:99', 'o:3/6', 'c:99/14', 'g:2', 'r:2', 'w:99']);
  // Viktor allein, niemand schaut: zwei Teller verschwinden am Tisch, der dritte bleibt in der Hand und geht in den Schneemann
  const st = allein(start(FINALE, 0, 7, ['viktor'])), v = st.units[0], t = objs(st, 't')[0], s = objs(st, 's')[0];
  assert.deepEqual([st.objective.type, st.teller.total, objs(st, 't').length], ['teller', 10, 8]);
  setze(st, v, 20, 18);
  for (const left of [9, 8]) { const ev = lauf(st, 800, [{ type: 'interact', unit: 0, obj: t.id }]); assert.deepEqual([st.teller.left, v.thing, typ(ev, 'use')[0].text], [left, null, q.teller.mitText]); }
  lauf(st, 800, [{ type: 'interact', unit: 0, obj: t.id }]);
  assert.deepEqual([st.teller.left, v.thing], [8, 'teller'], 'in der Hand ist noch nicht weg');
  setze(st, v, 8, 19);
  assert.equal(typ(lauf(st, 1000, [{ type: 'interact', unit: 0, obj: s.id }]), 'use')[0].text, 'Im Bauch.');
  assert.deepEqual([st.teller.left, v.thing, st.objective.done, st.objective.total], [7, null, 3, 10]);
  // gesehen: Nachschlag mit Spruch, kein Leben, keine Verwarnung
  const b = start(FINALE, 0, 7, ['micha']), mi = b.units[0], mutter = b.enemies.find(e => e.type === 'mutter-rubbert');
  setze(b, mi, 21, 18);
  const talk = typ(lauf(b, 3000), 'talk')[0];
  assert.ok(talk && talk.more === 1 && b.teller.total === 11 && talk.strikes === 0, 'Nachschlag');
  assert.ok(Object.values(q.lines).flatMap(l => l.nachschlag || []).concat(A.enemies['m12-vater-licht'].lines.nachschlag, A.enemies['m12-stefan-bescheid'].lines.nachschlag).includes(talk.say), talk.say);
  // während sie singt (Phase b des Takts), sieht sie nichts
  const c = start(FINALE, 0, 7, ['micha']), mc = c.units[0];
  c.enemies.splice(0, c.enemies.length, c.enemies.find(e => e.type === 'mutter-rubbert')); c.enemies[0].i = 0;
  setze(c, mc, 2, 27); lauf(c, 9200); setze(c, mc, 21, 18);
  assert.equal(typ(lauf(c, 4000), 'talk').length, 0, '„O Tannenbaum“: vier Sekunden freie Bahn');
  // über 18: gescheitert
  b.teller.total = 18; b.teller.left = 17; mi.immuneUntil = 0; mi.held = null; Object.assign(mutter, { calmUntil: 0, state: 'patrol', suspicion: 0 });
  setze(b, mi, 21, 18);
  let end = null;
  for (let k = 0; k < 400 && !end; k++) end = typ(tick(b, T, []), 'end')[0] || null;
  assert.deepEqual([end?.result, end?.reason, end?.text], ['fail', 'teller', q.texts.teller]);
});
