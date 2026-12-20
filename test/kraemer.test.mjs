import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIDEQUESTS, LINES, PATTERNS, SLOT_TIMES, DAYS, TROST_SATS, LOG_MAX, BURNED_MAX, kraemer, calendar, book, advance, lineOf, slotText, entry, eventText, questPct, openQuests, kraemerFree } from '../js/kraemer.js';
import { seededRng } from '../js/quests.js';
import { emptySaveV3, migrate } from '../js/progress.js';

const T0 = new Date(2026, 11, 20, 14, 0).getTime(), HOUR = 3600_000;
const fresh = () => ({ ...emptySaveV3(), profile: { nickname: 'Test' } });
const free = (save, now) => calendar(save, now).flatMap(d => d.slots).filter(s => !s.quest && !s.own);
// alle Sidequests als erledigt markieren (und danach zurück): Missionen gibt es noch keine
function allDone(save, fn) {
  for (const q of SIDEQUESTS) { q.mission = `m-${q.id}`; save.questLog[q.mission] = { done: true }; }
  try { fn(); } finally { for (const q of SIDEQUESTS) q.mission = null; }
}

test('Krämers: Daten stimmen (Sidequests eindeutig und ohne Mission, jeder Ablauf endet mit Absage, kein Slot nach 21 Uhr)', () => {
  assert.equal(new Set(SIDEQUESTS.map(q => q.id)).size, SIDEQUESTS.length);
  assert.ok(SIDEQUESTS.every(q => q.name && q.inf && q.note && q.mission === null));
  assert.ok(PATTERNS.every(p => p.at(-1) === 'cancel' && p.filter(k => k === 'cancel').length === 1));
  assert.ok(PATTERNS.flat().every(k => k === 'hope' || LINES[k]));
  assert.ok(SLOT_TIMES.every(([h]) => h >= 9 && h < 21));
});

test('Krämers: Kalender hat 14 Tage ab morgen mit je 5 Slots, ist stabil und teils belegt', () => {
  const save = fresh(), cal = calendar(save, T0);
  assert.equal(cal.length, DAYS);
  assert.ok(cal.every(d => d.slots.length === SLOT_TIMES.length));
  assert.equal(new Date(cal[0].slots[0].at).getDate(), 21);
  assert.equal(new Date(cal[0].slots[0].at).getHours(), 10);
  assert.deepEqual(calendar(save, T0 + HOUR), cal);
  const all = cal.flatMap(d => d.slots), busy = all.filter(s => s.quest);
  assert.ok(busy.length > all.length / 3 && busy.length < all.length);
  assert.ok(busy.every(s => SIDEQUESTS.some(q => q.id === s.quest)));
});

test('Krämers: die erste Buchung wird bestätigt, verschoben und abgesagt; dafür gibt es das Trostpflaster', () => {
  const save = fresh(), at = free(save, T0)[0].at;
  assert.deepEqual(book(save, at, T0, seededRng(7)), { ok: true });
  assert.equal(kraemer(save).cur.st, 'asked');
  assert.equal(entry(save, T0).line, `Angefragt: ${slotText(at, T0)}`);
  assert.deepEqual(advance(save, T0 + 1000), []);
  assert.deepEqual(advance(save, T0 + 10_000).map(e => e.k), ['confirm']);
  assert.equal(kraemer(save).cur.st, 'ok');
  const ev = advance(save, T0 + HOUR);
  assert.deepEqual(ev.map(e => e.k), ['move', 'cancel']);
  assert.ok(ev[0].to > at && ev[1].at === ev[0].to);
  const k = kraemer(save);
  assert.equal(k.cur, null);
  assert.deepEqual(k.stats, { req: 1, moved: 1, cancelled: 1 });
  assert.equal(k.n, 1);
  assert.equal(save.sats, TROST_SATS);
  assert.deepEqual(k.log.map(e => e.k), ['cancel', 'move', 'confirm']);
  assert.equal(entry(save, T0 + HOUR).news, 3);
  // der verbrauchte Slot ist jetzt von der Sidequest belegt, die als Grund genannt wurde
  const slot = calendar(save, T0 + HOUR).flatMap(d => d.slots).find(s => s.at === at);
  assert.equal(slot.quest, ev[0].q);
  assert.equal(book(save, at, T0 + HOUR).reason, 'belegt');
});

test('Krämers: solange Sidequests offen sind, endet jede Buchung in höchstens einer Stunde mit einer Absage', () => {
  const save = fresh(), rng = seededRng(42), seen = new Set();
  let now = T0;
  for (let i = 0; i < 300; i++) {
    const slots = free(save, now);
    assert.ok(slots.length > 0, `Runde ${i}: kein freier Slot`);
    assert.ok(book(save, slots[Math.floor(rng() * slots.length)].at, now, rng).ok);
    assert.equal(book(save, slots[0].at, now, rng).reason, 'laeuft');
    assert.ok(kraemer(save).cur.steps.every((s, j, a) => !j || s.t > a[j - 1].t));
    now += HOUR;
    const ev = advance(save, now);
    assert.equal(ev.at(-1).k, 'cancel');
    assert.equal(kraemer(save).cur, null);
    for (const e of ev) { seen.add(e.k); assert.ok(!/[{}]|undefined|NaN/.test(lineOf(e, now)), lineOf(e, now)); assert.ok(eventText(e)); }
  }
  assert.deepEqual([...seen].sort(), ['cancel', 'confirm', 'counter', 'move', 'wait']);
  const k = kraemer(save);
  assert.equal(k.stats.cancelled, 300);
  assert.equal(save.sats, 300 * TROST_SATS);
  assert.equal(k.log.length, LOG_MAX);
  assert.equal(k.burned.length, BURNED_MAX);
  assert.ok(!kraemerFree(save) && openQuests(save).length === SIDEQUESTS.length);
});

test('Krämers: Buchen geht nur auf freie Slots des Kalenders', () => {
  const save = fresh(), all = calendar(save, T0).flatMap(d => d.slots), busy = all.find(s => s.quest);
  assert.deepEqual(book(save, busy.at, T0), { ok: false, reason: 'belegt', quest: busy.quest });
  assert.equal(book(save, T0 + 5 * HOUR, T0).reason, 'unbekannt');
  assert.equal(book(save, all[0].at + 60_000, T0).reason, 'unbekannt');
  assert.equal(kraemer(save).cur, null);
  assert.equal(kraemer(save).stats.req, 0);
});

test('Krämers: sind alle Sidequests erledigt, wird der Termin bestätigt und bleibt stehen', () => {
  const save = fresh();
  allDone(save, () => {
    assert.ok(kraemerFree(save));
    assert.ok(calendar(save, T0).flatMap(d => d.slots).every(s => !s.quest));
    const at = free(save, T0)[3].at;
    assert.ok(book(save, at, T0, seededRng(3)).ok);
    assert.deepEqual(advance(save, T0 + HOUR).map(e => e.k), ['fix']);
    assert.deepEqual(advance(save, T0 + 30 * 24 * HOUR), []);
    assert.equal(kraemer(save).cur.st, 'ok');
    assert.equal(kraemer(save).cur.at, at);
    assert.equal(save.sats, 0);
    assert.ok(SIDEQUESTS.every(q => questPct(save, q, T0) === 100));
  });
  // läuft schon eine Buchung, wenn die letzte Sidequest fällt, wird aus der geplanten Absage eine Zusage
  const b = fresh();
  book(b, free(b, T0)[0].at, T0, seededRng(5));
  advance(b, T0 + 10_000);
  allDone(b, () => {
    assert.deepEqual(advance(b, T0 + HOUR), []);
    assert.equal(kraemer(b).cur.st, 'ok');
  });
});

test('Krämers: kaputte Stände werden geflickt, eine Buchung ohne Schritte wird abgesagt, der Stand übersteht die Migration', () => {
  for (const bad of [null, 5, 'x', [], { log: 7, burned: null, stats: 'a', cur: { at: 'x' }, n: -3 }]) {
    const save = { ...fresh(), kraemer: bad }, k = kraemer(save);
    assert.deepEqual([k.n, k.cur, k.log.length, k.stats.req], [0, null, 0, 0]);
    assert.equal(calendar(save, T0).length, DAYS);
  }
  const save = fresh(), at = free(save, T0)[0].at;
  save.kraemer = { cur: { at, steps: [] } };
  assert.deepEqual(advance(save, T0).map(e => e.k), ['cancel']);
  save.kraemer.cur = { at, steps: [{ t: T0, k: 'move', q: 'tuev', to: 'bald' }] };
  assert.deepEqual(advance(save, T0).map(e => e.k), ['cancel']);
  const a = fresh();
  book(a, free(a, T0)[0].at, T0, seededRng(9));
  advance(a, T0 + 10_000);
  const back = migrate(JSON.parse(JSON.stringify(a)));
  assert.deepEqual(back.kraemer, a.kraemer);
  assert.equal(advance(back, T0 + HOUR).at(-1).k, 'cancel');
});

test('Krämers: Texte', () => {
  assert.equal(slotText(new Date(2026, 11, 26, 15, 0).getTime(), T0), 'Sa., 26.12., 15:00 Uhr');
  assert.equal(slotText(new Date(2031, 1, 3, 6, 40).getTime(), T0), 'Mo., 03.02.2031, 06:40 Uhr');
  assert.equal(lineOf({ k: 'cancel', v: 0, q: 'tuev', at: T0 }, T0), 'Wir müssen leider absagen. An dem Tag müssen wir das Auto zum TÜV bringen. Das lässt sich nicht verschieben.');
  assert.equal(lineOf({ k: 'move', v: 2, q: 'training', at: T0, to: new Date(2026, 11, 26, 15, 0).getTime() }, T0), 'Wir müssen schieben, weil wir da zum Training müssen. Sa., 26.12., 15:00 Uhr passt dir bestimmt auch.');
  assert.match(lineOf({ k: 'cancel', v: 0, q: 'gibtsnicht', at: T0 }, T0), /müssen wir noch was erledigen/);
  assert.ok(Object.values(LINES).flat().every(l => !/Sidequest|Grund:/.test(l)));
  assert.match(entry(fresh(), T0).line, /Such dir einfach einen Termin aus/);
  for (const [k, list] of Object.entries(LINES)) for (let v = 0; v < list.length; v++) assert.ok(!/[{}]/.test(lineOf({ k, v, q: 'kueche', at: T0, to: T0 + HOUR }, T0)));
  const save = fresh(), p = SIDEQUESTS.map(q => questPct(save, q, T0));
  assert.ok(p.every(n => n >= 4 && n < 100) && new Set(p).size > 4);
});
