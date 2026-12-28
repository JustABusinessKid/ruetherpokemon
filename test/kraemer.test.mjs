import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIDEQUESTS, MISSIONS, FINALE, LINES, PATTERNS, SLOT_TIMES, DAYS, TROST_SATS, LOG_MAX, BURNED_MAX, kraemer, calendar, book, advance, meet, lineOf, slotText, entry, eventText, questPct,
  openQuests, kraemerFree, finaleReady, unlockedMissions, missionDone } from '../js/kraemer.js';
import { seededRng } from '../js/quests.js';
import { emptySaveV3, migrate, questResult, EVENT_SATS } from '../js/progress.js';

const T0 = new Date(2026, 11, 20, 14, 0).getTime(), HOUR = 3600_000;
const fresh = () => ({ ...emptySaveV3(), profile: { nickname: 'Test' } });
const free = (save, now) => calendar(save, now).flatMap(d => d.slots).filter(s => !s.quest && !s.own);
// n Buchungen nacheinander bis zur Absage durchlaufen lassen; liefert alle Verlaufseinträge
function rounds(save, n, t, rng = seededRng(42)) {
  const out = [];
  for (let i = 0; i < n; i++) { assert.ok(book(save, free(save, t.v)[0].at, t.v, rng).ok); t.v += HOUR; out.push(...advance(save, t.v)); }
  return out;
}

test('Krämers: Daten stimmen (Sidequests eindeutig, jeder Ablauf endet mit Absage, kein Slot nach 21 Uhr, Schwellen 10/15/20/25/35)', () => {
  assert.equal(new Set(SIDEQUESTS.map(q => q.id)).size, SIDEQUESTS.length);
  assert.ok(SIDEQUESTS.every(q => q.name && q.inf && q.note));
  assert.ok(PATTERNS.every(p => p.at(-1) === 'cancel' && p.filter(k => k === 'cancel').length === 1));
  assert.ok(PATTERNS.flat().every(k => k === 'hope' || LINES[k]));
  assert.ok(SLOT_TIMES.every(([h]) => h >= 9 && h < 21));
  assert.deepEqual(MISSIONS.map(m => m.at), [10, 15, 20, 25, 30, 40, 45, 50, 55]);
  assert.equal(FINALE.at, 35);
  assert.deepEqual([...MISSIONS, FINALE].map(m => m.ruether), ['christian', 'ramona', 'micha', 'hildegard', 'micha', 'christian', 'ramona', 'viktor', 'christian', 'viktor']);
  assert.ok([...MISSIONS, FINALE].every(m => EVENT_SATS[m.id] && m.msg && m.name));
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
  assert.equal(finaleReady(save), false);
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
  const slot = calendar(save, T0 + HOUR).flatMap(d => d.slots).find(s => s.at === at);
  assert.equal(slot.quest, ev[0].q);
  assert.equal(book(save, at, T0 + HOUR).reason, 'belegt');
});

test('Krämers: jede Buchung endet in höchstens einer Stunde mit einer Absage; nach 10, 15, 20, 25, 30, 40, 45, 50 und 55 Anfragen schaltet die Absage eine Mission frei', () => {
  const save = fresh(), rng = seededRng(42), seen = new Set(), unlockAt = [];
  let now = T0;
  for (let i = 1; i <= 300; i++) {
    const slots = free(save, now);
    assert.ok(slots.length > 0, `Runde ${i}: kein freier Slot`);
    assert.ok(book(save, slots[Math.floor(rng() * slots.length)].at, now, rng).ok);
    assert.equal(book(save, slots[0].at, now, rng).reason, 'laeuft');
    assert.ok(kraemer(save).cur.steps.every((s, j, a) => !j || s.t > a[j - 1].t));
    now += HOUR;
    const ev = advance(save, now), last = ev.at(-1);
    assert.ok(last.k === 'cancel' || last.k === 'mission', `Runde ${i}: ${last.k}`);
    if (last.k === 'mission') { unlockAt.push(i); assert.equal(lineOf(last, now), MISSIONS[last.m].msg); assert.match(entry(save, now).line, /^Mission offen: /); }
    assert.equal(kraemer(save).cur, null);
    for (const e of ev) { seen.add(e.k); assert.ok(!/[{}]|undefined|NaN/.test(lineOf(e, now)), lineOf(e, now)); assert.ok(eventText(e)); }
  }
  assert.deepEqual(unlockAt, [10, 15, 20, 25, 30, 40, 45, 50, 55]);
  assert.deepEqual([...seen].sort(), ['cancel', 'confirm', 'counter', 'mission', 'move', 'wait']);
  const k = kraemer(save);
  assert.equal(k.stats.cancelled, 300);
  assert.equal(save.sats, 300 * TROST_SATS);
  assert.equal(k.log.length, LOG_MAX);
  assert.equal(k.burned.length, BURNED_MAX);
  assert.deepEqual(unlockedMissions(save).map(m => m.id), MISSIONS.map(m => m.id));
  assert.ok(!kraemerFree(save) && openQuests(save).length === SIDEQUESTS.length, 'ohne geschaffte Missionen bleibt es bei Absagen, auch nach 300 Anfragen');
});

test('Krämers: wer beim Update schon über mehreren Schwellen liegt, bekommt die Missionen nacheinander, eine je Absage', () => {
  const save = fresh(), t = { v: T0 };
  save.kraemer = { stats: { req: 22, moved: 30, cancelled: 22 }, n: 22 };
  const kinds = rounds(save, 5, t).filter(e => e.k === 'mission' || e.k === 'cancel').map(e => (e.k === 'mission' ? e.m : '-'));
  assert.deepEqual(kinds, [0, 1, 2, 3, '-']); // 23. bis 25. Anfrage: Missionen 1–3 nachgeholt, die 26. bringt die vierte (Schwelle 25), danach normal
  assert.equal(kraemer(save).stats.req, 27);
});

test('Krämers: Buchen geht nur auf freie Slots des Kalenders', () => {
  const save = fresh(), all = calendar(save, T0).flatMap(d => d.slots), busy = all.find(s => s.quest);
  assert.deepEqual(book(save, busy.at, T0), { ok: false, reason: 'belegt', quest: busy.quest });
  assert.equal(book(save, T0 + 5 * HOUR, T0).reason, 'unbekannt');
  assert.equal(book(save, all[0].at + 60_000, T0).reason, 'unbekannt');
  assert.equal(kraemer(save).cur, null);
  assert.equal(kraemer(save).stats.req, 0);
});

test('Krämers: mit allen freigeschalteten Missionen bleibt die 35. Anfrage stehen, das Finale zählt als Treffen, danach braucht es wieder 35 und die Missionen, die inzwischen dazukamen', () => {
  const save = fresh(), t = { v: T0 };
  rounds(save, 29, t);
  assert.equal(kraemer(save).unlocked, 4);
  for (const m of MISSIONS.slice(0, 3)) questResult(save, m.id, 'success');
  rounds(save, 3, t);
  assert.equal(kraemer(save).unlocked, 5, 'die 30. Anfrage bringt die fünfte Mission');
  assert.equal(kraemerFree(save), false, 'drei von fünf reichen nicht');
  questResult(save, MISSIONS[3].id, 'success');
  assert.equal(kraemerFree(save), false, 'die fünfte ist freigeschaltet und noch offen');
  questResult(save, MISSIONS[4].id, 'success');
  assert.ok(unlockedMissions(save).every(m => missionDone(save, m.id)) && !missionDone(save, MISSIONS[5].id), 'was noch nicht freigeschaltet ist, hält das Treffen nicht auf');
  rounds(save, 2, t);
  assert.equal(kraemer(save).stats.req, 34);
  assert.equal(kraemerFree(save), false, 'erst ab 35 Anfragen');
  assert.equal(meet(save, t.v), false);
  // die 35. Anfrage
  const at = free(save, t.v)[0].at;
  assert.ok(book(save, at, t.v, seededRng(3)).ok);
  assert.ok(kraemerFree(save));
  const ev = advance(save, t.v + HOUR);
  assert.deepEqual(ev.map(e => e.k), ['fix']);
  assert.equal(lineOf(ev[0], t.v), FINALE.msg);
  assert.deepEqual(advance(save, t.v + 30 * 24 * HOUR), []);
  assert.equal(kraemer(save).cur.at, at);
  assert.ok(finaleReady(save));
  assert.match(entry(save, t.v).line, /Der Termin steht/);
  assert.ok(calendar(save, t.v).flatMap(d => d.slots).every(s => !s.quest));
  const sats = save.sats;
  assert.equal(meet(save, t.v + 2 * HOUR), true);
  const k = kraemer(save);
  assert.deepEqual([k.cur, k.met, k.metReq, k.log[0].k], [null, 1, 35, 'met']);
  assert.equal(save.sats, sats);
  assert.equal(kraemerFree(save), false);
  t.v += 3 * HOUR;
  const danach = rounds(save, 34, t);
  assert.ok(danach.every(e => e.k !== 'fix')); assert.deepEqual(danach.filter(e => e.k === 'mission').map(e => e.m), [5, 6, 7, 8], 'bis zur 69. Anfrage kommen die übrigen vier Missionen');
  assert.equal(kraemerFree(save), false);
  book(save, free(save, t.v)[0].at, t.v, seededRng(5));
  assert.deepEqual(advance(save, t.v + HOUR).map(e => e.k).filter(k => k === 'fix'), [], 'die 70. Anfrage bleibt nicht stehen, solange vier Missionen offen sind');
  for (const m of MISSIONS.slice(5)) questResult(save, m.id, 'success');
  t.v += 2 * HOUR; book(save, free(save, t.v)[0].at, t.v, seededRng(5));
  assert.deepEqual(advance(save, t.v + HOUR).map(e => e.k), ['fix']);
});

test('Krämers: fällt die letzte Mission, während eine Buchung läuft, wird aus der geplanten Absage eine Zusage', () => {
  const save = fresh(), t = { v: T0 };
  rounds(save, 36, t);
  assert.equal(kraemer(save).unlocked, 5);
  for (const m of MISSIONS.slice(0, 4)) questResult(save, m.id, 'success');
  book(save, free(save, t.v)[0].at, t.v, seededRng(5));
  advance(save, t.v + 10_000);
  questResult(save, MISSIONS[4].id, 'success');
  advance(save, t.v + HOUR);
  assert.equal(kraemer(save).cur.st, 'ok');
  assert.ok(finaleReady(save));
});

test('Krämers: kaputte Stände werden geflickt, eine Buchung ohne Schritte wird abgesagt, der Stand übersteht die Migration', () => {
  for (const bad of [null, 5, 'x', [], { log: 7, burned: null, stats: 'a', cur: { at: 'x' }, n: -3, unlocked: 99 }]) {
    const save = { ...fresh(), kraemer: bad }, k = kraemer(save);
    assert.deepEqual([k.n, k.cur, k.log.length, k.stats.req, k.met], [0, null, 0, 0, 0]);
    assert.ok(k.unlocked <= MISSIONS.length);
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
  assert.match(lineOf({ k: 'mission', m: 0, at: T0 }, T0), /Notdienst/);
  assert.match(lineOf({ k: 'met', at: T0 }, T0), /Wir melden uns/);
  assert.ok(Object.values(LINES).flat().every(l => !/Sidequest|Grund:/.test(l)));
  assert.match(entry(fresh(), T0).line, /Such dir einfach einen Termin aus/);
  for (const [k, list] of Object.entries(LINES)) for (let v = 0; v < list.length; v++) assert.ok(!/[{}]/.test(lineOf({ k, v, q: 'kueche', at: T0, to: T0 + HOUR }, T0)));
  const p = SIDEQUESTS.map(q => questPct(q, T0));
  assert.ok(p.every(n => n >= 4 && n < 100) && new Set(p).size > 4);
});
