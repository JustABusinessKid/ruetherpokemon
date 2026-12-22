// Ibiza-Welt, Paket „liegen“, Punkt 25 zwischen den beiden Spielern: Online-Art ibiza-liege (Merge) und zwei Welten, die sich ein Fach teilen.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { clean as cleanMsg, extKinds, extSlot, merge, emptyState } from '../../js/online-merge.js';
import { liegeArt, notizen } from '../../js/ibiza/liegen/online.js';
import { testWelt } from './hilfe.mjs';

K.REG.figuren.clear(); K.REG.stand++; // nur die Liegen, keine Figuren
const ART = K.REG.arten.get('ibiza-liege'), H = 3600_000, T0 = Date.UTC(2027, 7, 3, 9, 0), A = 'adolf', B = 'btc', players = { adolf: { nickname: 'Adolf' }, btc: { nickname: 'BTC' } };
const L1 = 'pool-palace:liege:0', L2 = 'pool-palace:liege:1';
const tu = (fach, id, t, d) => { const c = ART.clean(d); if (c) ART.apply(fach, { id, t, d: c }, { players }); return c; };

test('ibiza-liege ist im gemeinsamen Merge angemeldet; Müll wird abgelehnt', () => {
  assert.ok(extKinds().includes('ibiza-liege'));
  const gut = [{ p: L1, bis: T0 }, { p: L1, bis: 0 }, { p: L1, tat: 'frei' }, { p: L1, tat: 'weg', bis: T0 }, { p: L1, tat: 'neben', n: L2, bis: T0 }, { p: 'strand-ost:handtuch:7', bis: T0 }, { p: 'spa.ruheraum:liege:2', bis: T0 }];
  for (const d of gut) assert.ok(ART.clean(d), JSON.stringify(d));
  const muell = [null, undefined, 7, 'x', [], {}, { p: L1 }, { p: L1, bis: 'morgen' }, { p: L1, bis: NaN }, { p: L1, bis: -1 }, { p: L1, bis: Infinity }, { p: 'post', bis: T0 }, { p: 'n', bis: T0 }, { p: '__proto__', bis: T0 }, { p: 'la-sal:liege:1', bis: T0 },
    { p: 'pool-palace:sitz:1', bis: T0 }, { p: 'pool-palace:liege:1234', bis: T0 }, { p: `${L1} `, bis: T0 }, { p: L1, tat: 'sprengen', bis: T0 }, { p: L1, tat: 'weg' }, { p: L1, tat: 'weg', bis: 0 }, { p: L1, tat: 'neben', bis: T0 }, { p: L1, tat: 'neben', n: L1, bis: T0 }, { p: L1, tat: 'neben', n: 'post', bis: T0 }];
  for (const d of muell) assert.equal(ART.clean(d), null, JSON.stringify(d));
  assert.deepEqual(Object.keys(ART.clean({ p: L1, bis: T0, boese: '<script>', name: 'x' })).sort(), ['bis', 'p'], 'Unbekanntes fällt weg');
});

test('Merge: wer zuerst kommt, hat die Liege; verlängern, freigeben, ablaufen; nie länger als sechs Stunden', () => {
  const f = {};
  tu(f, A, T0, { p: L1, bis: T0 + H });
  assert.deepEqual(f[L1], { id: A, name: 'Adolf', bis: T0 + H });
  tu(f, B, T0 + 1, { p: L1, bis: T0 + 2 * H });
  assert.equal(f[L1].id, A, 'gehört noch Adolf');
  tu(f, B, T0 + 2, { p: L1, bis: 0 });
  assert.equal(f[L1].id, A, 'freigeben kann nur der Besitzer');
  tu(f, A, T0 + 3, { p: L1, bis: T0 + 99 * H });
  assert.equal(f[L1].bis, T0 + 3 + 6 * H, 'Deckel');
  tu(f, A, T0 + 4, { p: L1, bis: 0 });
  assert.equal(f[L1], undefined);
  tu(f, A, T0 + 5, { p: L1, bis: T0 + H });
  tu(f, B, T0 + 2 * H, { p: L1, bis: T0 + 3 * H });
  assert.equal(f[L1].id, B, 'abgelaufen: der Nächste darf');
});

test('Merge: „Liege frei!“, wegnehmen und danebenlegen ändern das Fach und hinterlassen dem Besitzer je eine Notiz', () => {
  const f = {};
  tu(f, A, T0, { p: L1, bis: T0 + H });
  tu(f, B, T0 + 1, { p: L1, tat: 'frei' });
  assert.equal(f[L1], undefined);
  tu(f, B, T0 + 2, { p: L1, tat: 'frei' });
  assert.equal(f.post[A].length, 1, 'auf eine freie Liege ruft es sich ohne Folgen');
  tu(f, A, T0 + 3, { p: L1, tat: 'weg', bis: T0 + H }); assert.equal(f[L1], undefined, 'wegnehmen geht nur, wo etwas liegt');
  tu(f, A, T0 + 4, { p: L1, bis: T0 + H });
  tu(f, A, T0 + 5, { p: L1, tat: 'frei' }); assert.equal(f[L1].id, A, 'keine Tat gegen sich selbst');
  tu(f, B, T0 + 6, { p: L1, tat: 'neben', n: L2, bis: T0 + H });
  assert.deepEqual([f[L1].id, f[L2].id], [A, B], 'Nachbarn');
  tu(f, B, T0 + 7, { p: L1, tat: 'weg', bis: T0 + H });
  assert.equal(f[L1].id, B);
  assert.deepEqual(notizen(f, A).map(n => [n.tat, n.name, n.p]), [['frei', 'BTC', L1], ['neben', 'BTC', L1], ['weg', 'BTC', L1]]);
  assert.deepEqual(notizen(f, A, T0 + 6).map(n => n.tat), ['weg'], 'nur Neues'); assert.deepEqual(notizen(f, B), []); assert.deepEqual(notizen(null, A), []);
  tu(f, B, T0 + 5 * H, { p: L2, bis: 0 });
  assert.ok(f.post[A] && f.n[B] && !f[L1], 'Aufräumen nimmt Abgelaufenes mit, nicht Post und Zähler');
});

test('Merge: höchstens zwölf Taten am Tag, höchstens zwölf Notizen; mit kleineren Grenzen geprüft', () => {
  const art = liegeArt({ orte: ['pool-palace'], post: 3, proTag: 4 }), f = {};
  for (let i = 0; i < 9; i++) { art.apply(f, { id: A, t: T0 + i * 10, d: { p: L1, bis: T0 + H } }, { players }); art.apply(f, { id: B, t: T0 + i * 10 + 1, d: { p: L1, tat: 'frei' } }, { players }); }
  assert.equal(f.post[A].length, 3); assert.equal(f.n[B][1], 4);
  assert.equal(f[L1].id, A, 'nach der vierten Tat bleibt das Handtuch liegen');
  art.apply(f, { id: A, t: T0 + 25 * H, d: { p: L1, bis: T0 + 26 * H } }, { players }); art.apply(f, { id: B, t: T0 + 25 * H + 1, d: { p: L1, tat: 'frei' } }, { players });
  assert.equal(f[L1], undefined, 'am nächsten Tag geht es wieder');
});

test('Durch den echten Merge des Spiels: Reihenfolge der Nachrichten egal, doppelt gelesen ändert nichts, das Fach bleibt klein', () => {
  const start = { ...emptyState(), players: structuredClone(players) };
  const msg = (id, t, d) => ({ time: Math.floor(t / 1000), msg: { k: 'ibiza-liege', id, t, d: cleanMsg('ibiza-liege', d), sig: 'x'.repeat(40) } });
  const alle = [msg(A, T0, { p: L1, bis: T0 + H }), msg(B, T0 + 1000, { p: L1, tat: 'neben', n: L2, bis: T0 + H }), msg(B, T0 + 2000, { p: L1, tat: 'weg', bis: T0 + H }), msg(A, T0 + 3000, { p: L2, tat: 'frei' })];
  const s = merge(start, alle), fach = extSlot(s, 'ibiza-liege');
  assert.equal(fach[L1].id, B); assert.equal(fach[L2], undefined); assert.equal(fach.post[A].length, 2); assert.equal(fach.post[B].length, 1);
  assert.deepEqual(merge(start, [...alle].reverse()), s); assert.deepEqual(merge(s, alle), s);
  const orte = K.stellen('strand-nassau', 'liege').length, voll = Array.from({ length: orte }, (_, i) => msg(A, T0 + 10_000 + i, { p: `strand-nassau:liege:${i}`, bis: T0 + H }));
  assert.ok(JSON.stringify(extSlot(merge(s, voll), 'ibiza-liege')).length <= 20_000, 'auch 355 Reservierungen sprengen das Fach nicht');
  assert.equal(cleanMsg('ibiza-liege', { p: 'x' }), null);
});

// ---------- Zwei Welten an einem Fach ----------
function zwei() {
  stelle({ versatz: 0 });
  const fach = {}, uhr = { t: T0 }, raus = [];
  const online = id => ({ fach: () => structuredClone(fach), ich: () => id, send: (art, d) => { raus.push([id, art, d]); assert.equal(art, 'ibiza-liege'); const c = ART.clean(d); assert.ok(c, `die Welt sendet nur Gültiges: ${JSON.stringify(d)}`); ART.apply(fach, { id, t: uhr.t, d: c }, { players }); } });
  const mach = id => { const T = testWelt({ online: online(id), rng: () => 0.1 }); T.v = T.view('out', 55, 100, 1); T.welt.stelle({ zeit: '11:00', gib: { handtuch: 2 } }); return T; };
  const a = mach(A); const b = mach(B);
  // beide Welten laufen mit derselben echten Uhr
  const vor = min => { for (let i = 0; i < min; i++) { a.e.t += 5000; b.e.t += 5000; uhr.t = a.e.t; a.welt.takt(5000); b.welt.takt(5000); } };
  uhr.t = a.e.t; vor(1);
  return { a, b, fach, raus, vor };
}
const waehle = (T, re) => { const i = T.welt.blatt.wahl.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `Option ${re} in ${T.welt.blatt.wahl.map(o => o.text)}`); assert.ok(!T.welt.blatt.wahl[i].aus, T.welt.blatt.wahl[i].grund); T.welt.waehle(i); };
const freie = T => { const k = T.welt.kontext(), l = K.stellen('pool-palace', 'liege'); return l.findIndex((s, i) => s[2] === 1 && !K.platzStand('liegen-liege', i, k).wer && l.some((q, j) => j !== i && Math.hypot(q[0] - s[0], q[1] - s[1]) < 3 && !K.platzStand('liegen-liege', j, k).wer)); };
const reserviere = (T, i) => { T.welt.punkt(`platz:liegen-liege:${i}`); assert.equal(T.welt.blatt.art, 'platz'); T.welt.platzKnopf(); assert.ok(T.welt.stand.plaetze[`pool-palace:liege:${i}`]); };
const letzte = T => T.e.gesagt.join('\n');

test('Zwei Spieler: reserviert ist für den anderen belegt; „Liege frei!“ kommt mit Namen an, das Handtuch liegt an der Ausgabe', () => {
  const { a, b, fach, vor } = zwei(), i = freie(a), key = `pool-palace:liege:${i}`;
  reserviere(a, i); vor(1);
  assert.equal(fach[key].id, A);
  assert.equal(K.platzStand('liegen-liege', i, b.welt.kontext()).name, 'Adolf', 'B sieht, wem sie gehört');
  assert.ok(b.welt.punkt(`liegen-m-liege-pool-palace#${i}`).text.includes('Adolf'));
  waehle(b, /Liege frei/);
  assert.match(b.welt.blatt.text, /Liege frei!/); b.welt.weiter();
  vor(1);
  assert.ok(!a.welt.stand.plaetze[key], 'A hat sie verloren'); assert.equal(a.welt.stand.flags['liegen-abgabe'], 1, 'das Handtuch wartet an der Ausgabe');
  assert.match(letzte(a), /BTC hat dein Handtuch am Pool Palace abgeräumt/); assert.equal(a.welt.stand.zaehler['liegen-verloren'], 1);
  vor(2); assert.equal(a.welt.stand.zaehler['liegen-verloren'], 1, 'jede Nachricht wirkt einmal');
  reserviere(b, i); vor(1); assert.equal(fach[key].id, B, 'jetzt gehört sie B');
});

test('Zwei Spieler: wegnehmen und danebenlegen, mit Folgen auf beiden Seiten; freigeben räumt das Fach', () => {
  const { a, b, fach, raus, vor } = zwei(), i = freie(a), key = `pool-palace:liege:${i}`;
  reserviere(a, i); vor(1);
  const laune = a.welt.stand.werte.laune;
  b.welt.punkt(`liegen-m-liege-pool-palace#${i}`); waehle(b, /danebenlegen/); b.welt.weiter(); vor(1);
  const nb = Object.keys(b.welt.stand.plaetze)[0];
  assert.ok(nb && nb !== key && fach[nb].id === B && fach[key].id === A, 'zwei Handtücher nebeneinander');
  vor(1);
  assert.ok(K.aktivVon(a.welt.stand).includes('liegen-nachbar') && K.aktivVon(b.welt.stand).includes('liegen-nachbar') && a.welt.stand.werte.laune > laune, 'beide haben etwas davon');
  b.welt.punkt(`liegen-m-liege-pool-palace#${i}`); waehle(b, /Wegnehmen/); b.welt.weiter(); vor(1);
  assert.equal(fach[key].id, B); assert.ok(!a.welt.stand.plaetze[key] && a.welt.stand.flags['liegen-abgabe'] === 1); assert.match(letzte(a), /BTC hat deine Liege am Pool Palace genommen/);
  b.welt.punkt(`liegen-m-liege-pool-palace#${i}`); waehle(b, /einpacken/); b.welt.weiter(); vor(1);
  assert.equal(fach[key], undefined, 'freigegeben, auch für den anderen');
  assert.ok(raus.length <= 6, `sparsam mit Nachrichten: ${raus.length}`);
});
