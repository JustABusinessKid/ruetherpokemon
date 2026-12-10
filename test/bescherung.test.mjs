import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GIFTS, GIFT_SATS, CONTROLLER_COINS, SCHOKO_GOOD, SCHOKO_BAD, COFFEE_SPEED, VORTRAG, VORTRAG_MS,
  giftState, openGift, giftInfo, badge, hasPulli, pulliClass, giftSatsMult, questSpeedMult, hasKieserVoucher, canClaimController, claimController,
} from '../js/bescherung.js';
import { packWichtel, openWichtel } from '../js/wichtel.js';
import { season } from '../js/season.js';
import { emptySaveV3, migrate, abilityLevel, loadoutFor, buyAbility, equipAbility } from '../js/progress.js';

const on = (d, m = 12, y = 2026) => season(new Date(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}T12:00`));
const H = 3600_000, T0 = new Date('2026-12-27T12:00').getTime();
const fresh = () => { const s = emptySaveV3(); s.profile = { nickname: 'Adolf', avatar: 'micha' }; return s; };

test('Bescherung: sechs Tage 24.–29., echte Gesichter, Stefan mit seinem Boss-Bild', () => {
  assert.deepEqual(GIFTS.map(g => g.day), [24, 25, 26, 27, 28, 29]);
  assert.deepEqual(GIFTS.map(g => g.face), ['sprites/hildegard.png', 'sprites/christian.png', 'sprites/micha.png', 'sprites/ramona.png', 'sprites/viktor.png', 'art/boss-bernd.png']);
  assert.ok(VORTRAG.join(' ').includes('Plus 70 Prozent'));
  assert.equal(VORTRAG_MS, 10_000);
});

test('Bescherung: gesperrt davor, jeder Tag genau einmal, Nachholen bis zum 29., danach weg', () => {
  const save = fresh();
  for (const s of [on(10), on(23)]) for (const g of GIFTS) {
    assert.equal(giftState(save, g.day, s), 'locked');
    assert.equal(openGift(save, g.day, s), null);
  }
  assert.equal(giftState(save, 24, on(24)), 'ready');
  assert.equal(giftState(save, 25, on(24)), 'locked');
  assert.equal(openGift(save, 25, on(24)), null, 'morgen');
  assert.equal(openGift(save, 23, on(24)), null);
  assert.equal(openGift(save, 30, on(29)), null);
  assert.equal(openGift(save, 'wichtel', on(29)), null);
  assert.equal(badge(save, on(24)), 2, 'Tag 24 und das Wichtelgeschenk');
  assert.ok(openGift(save, 24, on(24)));
  assert.equal(giftState(save, 24, on(24)), 'open');
  assert.equal(openGift(save, 24, on(24)), null, 'genau einmal');
  assert.equal(openGift(save, 24, on(27)), null);
  // am 29. alles Verpasste nachholen
  assert.equal(badge(save, on(29)), 6);
  const sats = save.sats;
  for (const day of [25, 26, 27, 28, 29]) {
    assert.equal(giftState(save, day, on(29)), 'ready');
    const r = openGift(save, day, on(29), { now: T0 });
    assert.ok(r.title && r.text && r.reward, `Tag ${day}`);
    assert.equal(openGift(save, day, on(29), { now: T0 }), null);
  }
  assert.equal(save.sats, sats + GIFT_SATS.christian + GIFT_SATS.ps3);
  assert.equal(badge(save, on(29)), 1, 'nur noch das Wichtelgeschenk');
  // nach dem 29. ist Verpasstes weg, Ausgepacktes bleibt ausgepackt
  const late = fresh();
  for (const s of [on(30), on(2, 1, 2027), on(1, 7, 2027)]) for (const g of GIFTS) {
    assert.equal(giftState(late, g.day, s), 'locked');
    assert.equal(openGift(late, g.day, s), null);
    assert.equal(giftState(save, g.day, s), 'open');
    assert.equal(badge(late, s), 0);
  }
  assert.equal(late.sats, 0);
});

test('Bescherung: Zähler am Einstieg zählt auch Packen und Wichtelgeschenk', () => {
  const save = fresh();
  assert.equal(badge(save, on(19)), 0);
  assert.equal(badge(save, on(20)), 1, 'Päckchen packen');
  packWichtel(save, on(20), 0, 0);
  assert.equal(badge(save, on(21)), 0);
  assert.equal(badge(save, on(25)), 3);
  openWichtel(save, on(25), null, null);
  assert.equal(badge(save, on(25)), 2);
});

test('24. Hildegard: Pulli als Profilrahmen, bleibt nach dem Event', () => {
  const save = fresh();
  assert.equal(hasPulli(save), false);
  assert.equal(pulliClass(save), '');
  assert.equal(hasPulli({}), false);
  const r = openGift(save, 24, on(24));
  assert.deepEqual([r.sats, r.coins], [0, 0]);
  assert.equal(pulliClass(save), ' pulli');
  assert.equal(hasPulli(migrate(JSON.parse(JSON.stringify(save)))), true);
});

test('25. Christian: ordentlich Sats', () => {
  const save = fresh();
  const r = openGift(save, 25, on(25));
  assert.equal(r.sats, 5000);
  assert.equal(save.sats, 5000);
});

test('26. Micha: PS3 ohne Controller klein, mit Tür 19 groß, Bonus auch nachträglich und nur einmal', () => {
  const ohne = fresh();
  assert.equal(canClaimController(ohne), false);
  assert.equal(openGift(ohne, 26, on(26)).title, 'PS3 ohne Controller');
  assert.deepEqual([ohne.sats, ohne.items.supercoin], [GIFT_SATS.ps3, 0]);
  assert.equal(claimController(ohne), null, 'Tür 19 noch nicht geschafft');
  ohne.event.doors[19] = true; // später gespielt (die Türen gehen bis 6.1.)
  assert.equal(canClaimController(ohne), true);
  assert.equal(badge(ohne, on(27)), 5, 'Tage 24, 25, 27, Wichtelgeschenk und der Controller-Bonus');
  const back = migrate(JSON.parse(JSON.stringify(ohne)));
  assert.deepEqual(claimController(back).sats, GIFT_SATS.controller - GIFT_SATS.ps3);
  assert.deepEqual([back.sats, back.items.supercoin], [GIFT_SATS.controller, CONTROLLER_COINS], 'am Ende dasselbe wie mit Controller');
  assert.equal(claimController(back), null);
  assert.equal(giftInfo(back, 26).title, 'PS3 mit Controller');
  // Tür 19 vorher geschafft: gleich der große Bonus, nichts nachzuholen
  const mit = fresh();
  mit.event.doors[19] = true;
  const r = openGift(mit, 26, on(26));
  assert.deepEqual([r.sats, r.coins, r.title], [GIFT_SATS.controller, CONTROLLER_COINS, 'PS3 mit Controller']);
  assert.deepEqual([mit.sats, mit.items.supercoin], [GIFT_SATS.controller, CONTROLLER_COINS]);
  assert.equal(claimController(mit), null);
  // vor dem Geschenk gibt es nichts abzuholen
  const vor = fresh();
  vor.event.doors[19] = true;
  assert.equal(claimController(vor), null);
});

test('27. Ramona: Bonus oder Nachteil aus dem Seed, läuft nach 24 Stunden ab', () => {
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    const save = fresh();
    assert.equal(giftSatsMult(save, T0), 1);
    openGift(save, 27, on(27), { now: T0, seed: i });
    const m = giftSatsMult(save, T0);
    assert.ok(m === SCHOKO_GOOD || m === SCHOKO_BAD);
    seen.add(m);
    const again = fresh();
    openGift(again, 27, on(27), { now: T0, seed: i });
    assert.equal(giftSatsMult(again, T0), m, 'gleicher Seed, gleiches Ergebnis');
    assert.equal(giftSatsMult(save, T0 + 24 * H - 1), m);
    assert.equal(giftSatsMult(save, T0 + 24 * H), 1, 'abgelaufen');
    assert.equal(giftSatsMult(migrate(JSON.parse(JSON.stringify(save))), T0 + H), m);
    assert.match(giftInfo(save, 27).reward, m > 1 ? /\+25 %/ : /−10 %/);
  }
  assert.deepEqual([...seen].sort(), [SCHOKO_BAD, SCHOKO_GOOD], 'beides kommt vor');
  assert.deepEqual([SCHOKO_GOOD, SCHOKO_BAD], [1.25, 0.9]);
  // ohne Seed: Name und Jahr, also je Spieler fest
  const a = fresh(), b = fresh();
  openGift(a, 27, on(27), { now: T0 }); openGift(b, 27, on(29), { now: T0 + 5 * H });
  assert.equal(a.event.gifts[27].mult, b.event.gifts[27].mult);
  // bearbeiteter Spielstand: kein Dauer-Bonus, kein erfundener Faktor
  a.event.gifts[27] = { mult: 1.25, until: T0 + 1000 * H };
  assert.equal(giftSatsMult(a, T0), 1);
  a.event.gifts[27] = { mult: 50, until: T0 + H };
  assert.equal(giftSatsMult(a, T0), 1);
  a.event.gifts[27] = true;
  assert.equal(giftSatsMult(a, T0), 1);
});

test('28. Viktor: Deobombe gratis auf Stufe 1, wer sie hat, bekommt Sats', () => {
  // noch nicht vorhanden, Slot frei: wird ausgerüstet
  const neu = fresh();
  assert.equal(abilityLevel(neu, 'viktor', 'deo'), 0);
  const r = openGift(neu, 28, on(28));
  assert.deepEqual([r.sats, abilityLevel(neu, 'viktor', 'deo'), neu.questAbilities.viktor.slot], [0, 1, 'deo']);
  assert.deepEqual(loadoutFor(neu, 'viktor')[2], { id: 'deo', level: 1 });
  assert.equal(neu.sats, 0);
  const back = migrate(JSON.parse(JSON.stringify(neu)));
  assert.equal(abilityLevel(back, 'viktor', 'deo'), 1, 'übersteht die Spielstand-Prüfung');
  assert.equal(back.questAbilities.viktor.slot, 'deo');
  // andere Pool-Fähigkeit schon im Slot: die bleibt ausgerüstet
  const slot = fresh();
  slot.sats = 5000;
  assert.ok(buyAbility(slot, 'viktor', 'crash').ok);
  openGift(slot, 28, on(28));
  assert.deepEqual([abilityLevel(slot, 'viktor', 'deo'), slot.questAbilities.viktor.slot], [1, 'crash']);
  assert.ok(equipAbility(slot, 'viktor', 'deo').ok);
  // schon gekauft (hier sogar Stufe 2): Stufe bleibt, Sats als Ersatz
  const hat = fresh();
  hat.questAbilities.viktor.levels.deo = 2;
  const e = openGift(hat, 28, on(28));
  assert.deepEqual([e.sats, hat.sats, abilityLevel(hat, 'viktor', 'deo')], [GIFT_SATS.deo, GIFT_SATS.deo, 2]);
  assert.match(e.reward, /Sats/);
  // uralter Spielstand ohne questAbilities
  const alt = fresh();
  delete alt.questAbilities;
  openGift(alt, 28, on(28));
  assert.equal(abilityLevel(alt, 'viktor', 'deo'), 1);
});

test('29. Stefan: Kieser-Gutschein bleibt, Kaffee macht 24 Stunden schneller', () => {
  const save = fresh(), t = T0 + 48 * H;
  assert.equal(questSpeedMult(save, t), 1);
  assert.equal(hasKieserVoucher(save), false);
  openGift(save, 29, on(29), { now: t });
  assert.equal(questSpeedMult(save, t), COFFEE_SPEED);
  assert.equal(questSpeedMult(save, t + 24 * H - 1), COFFEE_SPEED);
  assert.equal(questSpeedMult(save, t + 24 * H), 1);
  assert.equal(COFFEE_SPEED, 1.15);
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.equal(hasKieserVoucher(back), true);
  assert.equal(questSpeedMult(back, t + H), COFFEE_SPEED);
  assert.equal(hasKieserVoucher(back) && questSpeedMult(back, t + 30 * 24 * H), 1, 'Gutschein bleibt für v19, der Kaffee nicht');
  assert.equal(giftSatsMult(save, t), 1, 'Kaffee ändert die Sats nicht');
  assert.equal(questSpeedMult({}, t), 1);
});
