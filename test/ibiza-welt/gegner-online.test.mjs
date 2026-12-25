// Ibiza-Welt, Paket „gegner“: Online-Art ibiza-gegner. Prüfung (Müll, fremder Text), Merge (vertauscht, doppelt, verspätet), Grenzen, Fachgröße.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../js/ibiza/index.js';
import { clean as cleanMsg, extKinds, extSlot, merge, emptyState } from '../../js/online-merge.js';
import { ART, KIND, GRENZE, STUNDE as H, laden, lebt, paar } from '../../js/ibiza/gegner/online.js';
import { VERSTECKE } from '../../js/ibiza/gegner/tafeln.js';

const A = 'a'.repeat(43), B = 'b'.repeat(43), C = 'c'.repeat(43), T0 = Date.UTC(2027, 7, 3, 9, 0);
const players = { [A]: { nickname: 'Adolf', dex: 12 }, [B]: { nickname: 'BTC', dex: 7 }, [C]: { nickname: 'Dritter' } };
const S = T0 / 1000, x0 = { l: 0, m: 0 }, spur = { s: 7, r: 'christian' };
const BRUCH = { a: 'bruch', an: A, ...spur, w: 0, g: 0, u: 1, z: 0, b: '', bo: 0 }, KLAU = { a: 'tasche', was: 'klau', an: A, v: 2, g: 4, u: 1 };
const tu = (f, id, i, d) => { const c = ART.clean({ ...x0, i: S + i, ...d }); assert.ok(c, JSON.stringify(d)); ART.apply(f, { id, t: T0 + i * 1000, d: c }, { players }); return f; };
const beide = () => { const f = {}; tu(f, A, 1, { a: 'da' }); return tu(f, B, 2, { a: 'da' }); };

test('Nur Kennungen und Zahlen kommen durch: Müll, fremder Text und Unbekanntes fallen weg', () => {
  assert.ok(extKinds().includes(KIND));
  const ok = d => ART.clean({ ...x0, i: S, ...d });
  for (const d of [{ a: 'da' }, BRUCH, { a: 'unter', an: A, ...spur, b: 'gegner-loeffel' }, { a: 'meld', an: A, ...spur, g: 3, o: 1 }, { a: 'ueber', an: A, n: 5 }, { a: 'frieden', an: A, j: 1 }, KLAU, { a: 'tasche', was: 'hol', an: A }]) assert.ok(ok(d), JSON.stringify(d));
  const muell = [null, undefined, 7, 'x', [], {}, { a: 'da' }, { a: 'da', i: S, l: -1, m: 0 }, { a: 'da', i: S, l: 0, m: 64 }, { a: 'da', i: 1.5, l: 0, m: 0 }];
  for (const d of muell) assert.equal(ART.clean(d), null, JSON.stringify(d));
  for (const d of [{ a: 'constructor' }, { ...BRUCH, an: 'x' }, { ...BRUCH, an: '__proto__' }, { ...BRUCH, r: '<b>' }, { ...BRUCH, r: 'toString' }, { ...BRUCH, s: 8 }, { ...BRUCH, w: 3 }, { ...BRUCH, u: 0 }, { ...BRUCH, z: 99 }, { ...BRUCH, z: 'Hallo' }, { ...BRUCH, b: 'dosenbier' }, { ...BRUCH, b: 'gibtsnicht' }, { ...BRUCH, bo: 2 },
    { a: 'unter', an: A, ...spur, b: 'gegner-handtasche' }, { a: 'unter', an: A, ...spur, b: 'Text' }, { a: 'meld', an: A, ...spur, g: 6, o: 1 }, { a: 'meld', an: A, ...spur, g: 1 }, { a: 'ueber', an: A, n: 0 }, { a: 'frieden', an: A, j: 3 }, { ...KLAU, g: 5 }, { ...KLAU, v: VERSTECKE.length }, { ...KLAU, u: -1 }, { ...KLAU, was: 'verkaufen' }, { a: 'tasche', was: 'biete', an: A, g: 6 }]) assert.equal(ok(d), null, JSON.stringify(d));
  const c = ok({ ...BRUCH, text: 'frei', name: '<script>', an2: B });
  assert.ok(!('text' in c) && !('name' in c) && !('an2' in c)); for (const v of Object.values(c)) assert.ok(typeof v === 'number' || /^[\w-]{0,48}$/.test(v), `kein freier Text: ${v}`);
});

test('Einbruch, Vergeltung, Zurückholen: Post beim Opfer, Punkte, offene Rechnung; angreifen lässt sich nur, wer mitspielt', () => {
  const leer = {}; tu(leer, B, 1, BRUCH); assert.equal(leer.post, undefined, 'A war nie da');
  const f = beide();
  tu(f, B, 10, { ...BRUCH, g: 2 });
  assert.deepEqual([f.punkte[B], f.weg[A].g, f.offen[A]], [2, 2, { von: B, n: 1 }]); assert.deepEqual([f.post[A][0].a, f.post[A][0].name, f.post[A][0].g], ['bruch', 'BTC', 2]);
  tu(f, B, 11, { ...BRUCH, g: 3 }); assert.equal(f.weg[A].g, 2, 'mehr als ein Ding fehlt nie'); assert.equal(f.post[A][1].g, 0);
  tu(f, A, 12, { ...BRUCH, an: B, g: 2 });
  assert.equal(f.weg[A], undefined, 'zurückgeholt'); assert.equal(f.weg[B], undefined, 'das eigene Ding ist kein Diebstahl'); assert.equal(f.post[B][0].zur, 1);
  assert.equal(f.punkte[A], 3, 'Vergeltung zählt einen Punkt mehr'); assert.equal(f.offen[A].n, 1); assert.equal(f.offen[B], undefined, 'Vergeltung macht keine neue Rechnung');
  tu(f, B, 20, { ...BRUCH, an: B }); assert.equal(f.post[B].length, 1, 'keine Tat gegen sich selbst');
  tu(f, B, 13, { ...BRUCH, g: 4 }); tu(f, A, 12 + 73 * 3600, { a: 'da' }); assert.equal(f.weg?.[A], undefined, 'nach drei echten Tagen kommt Ersatz');
});

test('Melden, überführen, Frieden: Falsches kostet den Melder, Frieden sperrt Angriffe, Bruch kostet zwei Punkte', () => {
  const f = beide(), meld = o => ({ a: 'meld', an: A, ...spur, g: 1, o });
  tu(f, B, 10, meld(0)); assert.deepEqual([f.punkte[B], f.punkte[A], f.offen?.[A]], [-1, 1, undefined]);
  tu(f, B, 11, meld(1)); assert.equal(f.punkte[B], 1);
  tu(f, A, 12, { a: 'ueber', an: B, n: S + 11 }); assert.equal(f.punkte[A], 2); assert.equal(f.post[B].at(-1).a, 'ueber');
  tu(f, A, 13, { a: 'ueber', an: B, n: S + 11 }); tu(f, A, 14, { a: 'ueber', an: B, n: 12345 }); assert.equal(f.punkte[A], 2, 'jede Tat nur einmal, Erfundenes nie');
  tu(f, A, 15, { a: 'frieden', an: B, j: 1 }); tu(f, A, 16, { a: 'frieden', an: B, j: 2 }); assert.equal(f.frieden[paar(A, B)].ja, 0, 'das eigene Angebot nimmt man nicht selbst an');
  tu(f, B, 17, { a: 'frieden', an: A, j: 2 }); assert.equal(f.frieden[paar(A, B)].ja, 1); assert.equal(f.offen[A], undefined, 'Rechnungen vom Tisch');
  const n = f.post[A].length; tu(f, B, 18, BRUCH); tu(f, B, 19, KLAU); assert.ok(f.post[A].length === n && !f.tasche, 'Frieden hält');
  tu(f, B, 20, { a: 'frieden', an: A, j: 0 }); assert.equal(f.punkte[B], -1); tu(f, B, 21, BRUCH); assert.equal(f.post[A].at(-1).a, 'bruch');
});

test('Die Handtasche gibt es einmal: entführen, handeln, zahlen, Falle, Fund, Frist', () => {
  let f = tu(beide(), B, 10, KLAU);
  assert.deepEqual([f.tasche.von, f.tasche.an, f.tasche.m, f.tasche.st], [B, A, 4, 'weg']);
  tu(f, A, 11, { ...KLAU, an: B }); assert.equal(f.tasche.von, B, 'zu spät');
  tu(f, B, 12, { a: 'tasche', was: 'hol', an: A }); assert.ok(!f.tasche.ende, 'ohne Karton nichts zu holen');
  tu(f, A, 13, { a: 'tasche', was: 'biete', an: B, g: 2 }); tu(f, B, 14, { a: 'tasche', was: 'nimm', an: A }); assert.equal(f.tasche.m, 2);
  tu(f, A, 15, { a: 'tasche', was: 'fund', an: B, v: 5 }); assert.ok(!f.tasche.ende, 'falsches Versteck');
  tu(f, C, 16, { a: 'tasche', was: 'zahl', an: B, f: 0 }); assert.equal(f.tasche.st, 'weg', 'Dritte mischen sich nicht ein');
  tu(f, A, 17, { a: 'tasche', was: 'zahl', an: B, f: 1 }); assert.equal(f.tasche.st, 'bezahlt'); assert.ok(!('f' in f.post[B].at(-1)) && !JSON.stringify(f.post[B].at(-1)).includes('falle'), 'die Falle steht nicht in der Post');
  tu(f, B, 18, { a: 'tasche', was: 'platzt', an: A, u: 3 }); assert.deepEqual([f.tasche.st, f.tasche.u, f.tasche.falle], ['weg', 3, undefined]);
  tu(f, A, 19, { a: 'tasche', was: 'zahl', an: B, f: 1 }); tu(f, B, 20, { a: 'tasche', was: 'hol', an: A }); assert.equal(f.tasche.ende, 'falle'); assert.equal(f.punkte[A], 3);
  tu(f, A, 21, { ...KLAU, an: B }); assert.equal(f.tasche.von, B, 'Hildegard hält sie sechs Stunden fest'); tu(f, A, 21 + 6 * 3600, { ...KLAU, an: B }); assert.equal(f.tasche.von, A);
  f = tu(beide(), B, 10, KLAU); tu(f, A, 11, { a: 'tasche', was: 'fund', an: B, v: 2 }); assert.deepEqual([f.tasche.ende, f.punkte[A]], ['fund', 3]);
  f = tu(beide(), B, 10, KLAU); assert.ok(lebt(f.tasche, T0 + 47 * H) && !lebt(f.tasche, T0 + 49 * H)); tu(f, A, 49 * 3600, { a: 'tasche', was: 'zahl', an: B, f: 0 }); assert.equal(f.tasche.st, 'weg', 'nach der Frist passiert nichts mehr');
});

test('Vertauscht, doppelt, verspätet: derselbe Stand; Wiederholungen des Absenders zählen einmal', () => {
  const start = { ...emptyState(), players: structuredClone(players) };
  const msg = (id, i, d, t = T0 + i * 1000) => ({ time: Math.floor(t / 1000), msg: { k: KIND, id, t, d: cleanMsg(KIND, { ...x0, i: S + i, ...d }), sig: 'x'.repeat(40) } });
  const alle = [msg(A, 1, { a: 'da' }), msg(B, 2, { a: 'da' }), msg(B, 3, { ...BRUCH, g: 1 }), msg(A, 4, { a: 'meld', an: B, ...spur, g: 3, o: 1 }), msg(B, 5, KLAU), msg(A, 6, { a: 'tasche', was: 'zahl', an: B, f: 0 }), msg(B, 7, { a: 'tasche', was: 'hol', an: A })];
  const s = merge(start, alle), f = extSlot(s, KIND);
  assert.equal(f.tasche.ende, 'bezahlt'); assert.deepEqual([f.punkte[A], f.punkte[B]], [3, 6]);
  assert.deepEqual(merge(start, [...alle].reverse()), s, 'vertauscht'); assert.deepEqual(merge(start, [...alle, ...alle]), s, 'doppelt'); assert.deepEqual(merge(s, alle), s, 'noch einmal gelesen');
  assert.deepEqual(extSlot(merge(s, [msg(B, 3, { ...BRUCH, g: 1 }, T0 + 60_000)]), KIND).punkte, f.punkte, 'neu gesendet mit neuer Zeit: dieselbe Tat');
  // Taten verschiedener Absender, die sich nicht berühren, dürfen in beliebiger Reihenfolge ankommen
  const g = beide(), h = beide(), eins = [B, 10, { ...BRUCH, u: 2 }], zwei = [C, 11, { a: 'da' }];
  tu(tu(g, ...eins), ...zwei); tu(tu(h, ...zwei), ...eins); assert.deepEqual(g, h);
});

test('Grenzen: Tageslimit je Tat, kurze Postfächer, sechs Leute, kleines Fach; kaputte Fächer werden heil', () => {
  const f = beide(); for (let i = 0; i < 40; i++) tu(f, B, 10 + i, BRUCH);
  assert.equal(f.post[A].length, GRENZE.bruch); assert.equal(f.punkte[B], 2 * GRENZE.bruch);
  tu(f, B, 26 * 3600, BRUCH); assert.equal(f.post[A].length, GRENZE.bruch + 1, 'morgen wieder');
  const viele = {}, leute = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [String.fromCharCode(97 + i).repeat(43), { nickname: 'N'.repeat(16), dex: 151 }])), ids = Object.keys(leute);
  let i = 0; const los = (id, d) => { i++; const c = ART.clean({ l: 999, m: 63, i: S + i * 60, ...d }); assert.ok(c); ART.apply(viele, { id, t: T0 + i * 60_000, d: c }, { players: leute }); };
  for (let r = 0; r < 60; r++) for (const id of r < 5 ? ids : ids.slice(6)) { const an = r < 5 ? ids[(ids.indexOf(id) + 11 - r % 4) % 12] : ids[6 + (ids.indexOf(id) + 1 + r % 5) % 6]; // erst zwölf, dann sechs, die sich reihum bekriegen
    los(id, { a: 'da' }); los(id, { a: 'bruch', an, ...spur, w: 2, g: 5, u: 4, z: 8, b: 'gegner-loeffel', bo: 1 }); los(id, { a: 'tasche', was: 'klau', an, v: 13, g: 6, u: 3 }); }
  assert.ok(Object.keys(viele.wer).length <= 6); assert.ok(Object.keys(viele.post).length >= 4 && JSON.stringify(viele).length < 20_000, `Fach: ${JSON.stringify(viele).length} Zeichen`); for (const l of Object.values(viele.post)) assert.ok(l.length <= 10);
  for (const m of [null, 7, 'x', [], { wer: 7, post: { [A]: 'x', [B]: [{ i: 'x' }, 7] }, tasche: { i: 1 }, weg: { [A]: { g: 99, von: B, t: 1 } }, offen: { x: 1 } }]) assert.deepEqual(laden(m), { wer: {}, n: {}, punkte: {}, post: m?.post ? { [B]: [] } : {}, offen: {}, weg: {}, frieden: {} });
  assert.deepEqual(laden(laden(f)), laden(f)); assert.deepEqual(laden(f).tasche, f.tasche);
});
