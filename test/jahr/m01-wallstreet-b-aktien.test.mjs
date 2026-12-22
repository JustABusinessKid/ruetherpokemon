// Rüther GO × Wall Street, Agent B: das System „Rüther-Aktien“. Kurs aus Tag und Stunde, Ticker-Nachrichten, Handel mit 1 % Gebühr,
// Leerverkauf nur bei VIKT, Insider-Brief, Depotwert in der Online-Rangliste (signiert, echte Zusammenführung), Glockenszene am 31.1.,
// Auszahlung zum Schlusskurs, Zeitfenster, kaputte Stände, Erfolge.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { setClock, now } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS } from '../../js/data.js';
import { emptySaveV3, migrate, catchReward } from '../../js/progress.js';
import { emptyState, loadState, merge, clean, validate, newKeyJwk, signerFromJwk, makeMessage, toAppState } from '../../js/online-merge.js';
import * as A from '../../js/jahr/m01-wallstreet/b/aktien.js';
import { depotHtml, handeln, glockeHtml } from '../../js/jahr/m01-wallstreet/b/depot.js';

const M = J.monat('m01-wallstreet'), b = M.b, IDS = ['CHRI', 'HILD', 'MICH', 'VIKT', 'RAMO', 'MOSH'];
const at = s => setClock(new Date(s));
const T = s => new Date(s);
function fresh(sats = 100_000) {
  const s = emptySaveV3();
  s.profile = { nickname: 'Sebi', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = sats;
  return s;
}
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async o => { log.push(`popup:${o.title}`); log.html = o.html; return null; }, sfx: () => {}, haptic: () => {}, xp: () => {}, open: id => log.push(`open:${id}`), back: () => {},
    busy: () => false, online: null, pos: () => null, kurs: () => null, charter: () => false, fx: { regen: n => log.push(`regen:${n}`), feuerwerk: () => {} }, ...extra });
  return log;
}
const api = () => J.apiFor(M);
const sys = save => save.jahr[M.id].sys;

test('Kurs: sechs Titel, fest aus Tag und Stunde gewürfelt (für alle gleich, ohne Netz), wechselt zur vollen Stunde', () => {
  assert.deepEqual(A.TITEL.map(t => t.id), IDS);
  assert.deepEqual(A.TITEL.map(t => t.ruether), ['christian', 'hildegard', 'micha', 'viktor', 'ramona', 'moshe']);
  assert.deepEqual(A.TITEL.filter(t => t.short).map(t => t.id), ['VIKT'], 'leerverkaufen geht nur bei VIKT');
  // dieselbe Stunde, derselbe Kurs; die nächste Stunde ein anderer
  for (const id of IDS) {
    assert.equal(A.kurs(id, T('2027-01-15T10:00')), A.kurs(id, T('2027-01-15T10:59:59')));
    assert.ok(Number.isInteger(A.kurs(id, T('2027-01-15T10:00'))) && A.kurs(id, T('2027-01-15T10:00')) > 0);
  }
  assert.ok(IDS.some(id => A.kurs(id, T('2027-01-15T10:00')) !== A.kurs(id, T('2027-01-15T11:00'))));
  // der Würfel hängt nur an Titel, Tag und Stunde
  assert.equal(A.wuerfel(3, 8, 11), A.wuerfel(3, 8, 11));
  assert.notEqual(A.wuerfel(3, 8, 11), A.wuerfel(3, 8, 12));
  assert.notEqual(A.wuerfel(3, 8, 11), A.wuerfel(2, 8, 11));
  // festgehalten: Diese Kurse dürfen sich nie ändern, sonst sähen zwei Geräte verschiedene Börsen
  assert.deepEqual(IDS.map(id => A.kurs(id, T('2027-01-09T11:30'))), [772, 617, 340, 113, 238, 478]);
  // über den ganzen Monat bleibt jeder Titel in einem spielbaren Band um seinen Startwert
  for (const t of A.TITEL) for (let h = 0; h < 600; h++) { const k = A.kurs(t.id, +T('2027-01-07T00:00') + h * 3_600_000); assert.ok(k > t.basis * 0.5 && k < t.basis * 2.2, `${t.id} Stunde ${h}: ${k}`); }
  // vor dem Start zählt die erste Stunde, nach dem Ende der Schlusskurs (31.1., 23 Uhr)
  for (const id of IDS) { assert.equal(A.kurs(id, T('2026-12-24T18:00')), A.kurs(id, T('2027-01-07T00:30'))); assert.equal(A.kurs(id, T('2027-03-01T12:00')), A.schlusskurs(id)); assert.equal(A.schlusskurs(id), A.kurs(id, T('2027-01-31T23:59'))); }
  assert.deepEqual([A.offen(T('2027-01-06T23:59')), A.offen(T('2027-01-07T00:00')), A.offen(T('2027-01-31T23:59')), A.offen(T('2027-02-01T00:00'))], [false, true, true, false]);
});

test('Ticker-Nachrichten bewegen den Kurs; am Tag einer neuen Mission springt der Kurs ihres Rüthers, am 31.1. alle', () => {
  const texte = A.NEWS.map(A.newsText);
  for (const t of ['Viktor geduscht? VIKT −30 %', 'Christian: Plus 70 Prozent. CHRI +70 %', 'PC Sale macht früher zu. MICH −12 %']) assert.ok(texte.includes(t), t);
  // jede Nachricht verschiebt den Kurs in ihrer Stunde um ihren Prozentsatz (bis auf den kleinen Würfelschritt der Stunde)
  for (const n of A.NEWS) for (const [id, p] of Object.entries(n.kurs)) {
    const t = +J.von(n.am), vola = A.TITEL.find(x => x.id === id).vola, basis = A.TITEL.find(x => x.id === id).basis;
    const vorher = t > J.von(A.START) ? A.kurs(id, t - 3_600_000) : basis, ist = A.kurs(id, t) / vorher, soll = 1 + p / 100;
    assert.ok(ist > soll * (1 - vola - 0.08) && ist < soll * (1 + vola + 0.08), `${A.newsText(n)}: ${vorher} → ${A.kurs(id, t)}`);
  }
  // Missionstage laut Plan (Kapitel am 7., 14., 21., 28.1.): Ramona, Christian und Micha, Viktor und Hildegard, Viktor
  const sprung = tag => A.NEWS.filter(n => n.am === `${tag}T00:00`).flatMap(n => Object.entries(n.kurs));
  assert.deepEqual([sprung('2027-01-07'), sprung('2027-01-14'), sprung('2027-01-21'), sprung('2027-01-28')], [[['RAMO', 25]], [['CHRI', 25], ['MICH', 25]], [['VIKT', 25], ['HILD', 25]], [['VIKT', 25]]]);
  assert.deepEqual(Object.keys(Object.fromEntries(sprung('2027-01-31'))).sort(), [...IDS].sort(), 'Glockenläuten: alle Kurse springen');
  for (const id of IDS) assert.ok(A.kurs(id, T('2027-01-31T00:30')) > A.kurs(id, T('2027-01-30T23:30')) * 1.1, `${id} springt am 31.1.`);
  // der Ticker in der Kopfzeile: Nachrichten der letzten 24 Stunden (neueste zuerst), dann die sechs Kurse
  at('2027-01-09T11:30');
  const zeilen = b.news(J.zeit(M));
  assert.deepEqual(zeilen, ['Viktor geduscht? VIKT −30 %', 'Hildegard: Um sechs wird gegessen. Auch in New York. HILD +8 %', 'CHRI 772 +9,8 % · HILD 617 +9,0 % · MICH 340 +5,3 %', 'VIKT 113 −27,6 % · RAMO 238 −8,8 % · MOSH 478 −24,7 %']);
  assert.deepEqual(J.look().news, zeilen, 'die App zeigt sie neben dem echten BTC-Kurs');
  at('2027-01-09T10:30'); assert.equal(b.news(J.zeit(M)).includes('Viktor geduscht? VIKT −30 %'), false, 'eine Nachricht steht erst ab ihrer Stunde im Ticker');
  assert.equal(A.wechsel('RAMO', T('2027-01-07T00:10')) > 15, true, 'am ersten Tag zählt die Änderung gegen den Startwert');
  // Nachrichten liegen im Fenster, in zeitlicher Reihenfolge, keine nach 21 Uhr
  for (const [i, n] of A.NEWS.entries()) { assert.ok(A.offen(J.von(n.am)), n.am); assert.ok(i === 0 || J.von(n.am) >= J.von(A.NEWS[i - 1].am)); assert.ok(+n.am.slice(11, 13) < 21); }
});

test('Handel: Kauf und Verkauf in Sats mit 1 % Gebühr, höchstens 100 Stück je Titel, nie mehr als das Guthaben', () => {
  const save = fresh(100_000), log = env(save);
  at('2027-01-08T12:00');
  const k = A.kurs('CHRI', now());
  let r = A.kaufen(api(), 'CHRI', 10);
  assert.deepEqual(r, { ok: true, n: 10, wert: 10 * k, geb: Math.ceil(10 * k * 0.01) });
  assert.equal(save.sats, 100_000 - 10 * k - r.geb, 'Kurswert plus 1 % Gebühr');
  assert.deepEqual(sys(save).pos.CHRI, { n: 10, ek: 10 * k + r.geb });
  assert.equal(A.depotwert(sys(save), now()), 10 * k);
  assert.equal(sys(save).hoch, 10 * k);
  // verkaufen: Kurswert minus 1 %, der Rest bleibt mit anteiligem Einstand im Depot
  const vor = save.sats;
  r = A.verkaufen(api(), 'CHRI', 4);
  assert.deepEqual([r.ok, r.n, r.wert, r.geb, save.sats - vor], [true, 4, 4 * k, Math.ceil(4 * k * 0.01), 4 * k - Math.ceil(4 * k * 0.01)]);
  assert.equal(sys(save).pos.CHRI.n, 6);
  assert.ok(r.gewinn < 0 && sys(save).real === r.gewinn, 'sofort wieder verkauft kostet zweimal Gebühr');
  assert.equal(A.gebuehr(1), 1, 'mindestens 1 Sat');
  // Grenzen
  assert.deepEqual(A.verkaufen(api(), 'CHRI', 500).n, 6, 'mehr als da ist: alles');
  assert.deepEqual(A.verkaufen(api(), 'CHRI', 1), { ok: false, reason: 'nichts' });
  assert.equal(A.kaufen(api(), 'VIKT', 500).n, 100, 'höchstens 100 Stück je Titel');
  assert.deepEqual(A.kaufen(api(), 'VIKT', 1), { ok: false, reason: 'limit' });
  save.sats = 50;
  assert.deepEqual(A.kaufen(api(), 'HILD', 1), { ok: false, reason: 'sats' });
  assert.equal(save.sats, 50);
  save.sats = 100_000;
  for (const [id, n] of [['GIBTSNICHT', 1], ['CHRI', 0], ['CHRI', -5], ['CHRI', NaN], ['CHRI', 'x'], ['__proto__', 1]]) assert.equal(A.kaufen(api(), id, n).ok, false, `${id} ${n}`);
  assert.equal(save.sats, 100_000);
  // die Knöpfe des Screens: melden, speichern
  log.length = 0;
  assert.equal(handeln(api(), { act: 'kauf', id: 'MOSH', n: '10' }).ok, true);
  assert.match(log[0], /^toast:10 MOSH gekauft: −[\d.]+ Sats$/);
  assert.equal(log[1], 'save');
  assert.equal(handeln(api(), { act: 'verkauf', id: 'HILD', n: '1' }).ok, false);
  assert.equal(log.at(-1), 'toast:Davon hast du nichts im Depot.');
  assert.equal(handeln(api(), { act: 'unsinn', id: 'HILD', n: '1' }), null);
  // außerhalb des Januars und nach der Auszahlung ist die Börse zu
  at('2027-02-02T12:00'); assert.deepEqual([A.kaufen(api(), 'HILD', 1), A.verkaufen(api(), 'MOSH', 1), A.leerverkaufen(api(), 1), A.eindecken(api(), 1)].map(x => x.reason), ['zu', 'zu', 'zu', 'zu']);
  at('2027-01-20T12:00'); sys(save).aus = true; assert.equal(A.kaufen(api(), 'HILD', 1).reason, 'zu');
});

test('Viktor leerverkaufen: fällt sein Kurs, verdient man; steigt er, verliert man; verdoppelt er sich, ist die Sicherheit weg', () => {
  const save = fresh(100_000), log = env(save);
  // kurz vor „Viktor geduscht? VIKT −30 %“ (9.1., 11 Uhr) leer verkaufen
  at('2027-01-09T10:30');
  const ein = A.kurs('VIKT', now());
  let r = A.leerverkaufen(api(), 20);
  assert.deepEqual(r, { ok: true, n: 20, wert: 20 * ein, geb: Math.ceil(20 * ein * 0.01) });
  assert.equal(save.sats, 100_000 - 20 * ein - r.geb, 'die Sicherheit (Kurswert) und 1 % Gebühr gehen ab');
  assert.deepEqual(sys(save).short, { n: 20, ek: 20 * ein, geb: r.geb });
  assert.equal(A.depotwert(sys(save), now()), 20 * ein, 'die Sicherheit zählt zum Depotwert');
  at('2027-01-09T11:30');
  const aus = A.kurs('VIKT', now());
  assert.ok(aus < ein * 0.8);
  assert.equal(A.depotwert(sys(save), now()), 20 * (2 * ein - aus), 'gefallener Kurs = mehr wert');
  const vor = save.sats;
  r = handeln(api(), { act: 'deck', n: '100' });
  assert.equal(save.sats - vor, 20 * (2 * ein - aus) - r.geb);
  assert.ok(r.gewinn > 0 && save.sats > 100_000, 'unterm Strich Gewinn');
  assert.deepEqual([sys(save).short, sys(save).shortGewinn], [{ n: 0, ek: 0, geb: 0 }, true]);
  assert.match(log.find(x => x.startsWith('toast:Eingedeckt')), /Gegen Viktor gewettet und gewonnen\.$/);
  assert.deepEqual(J.checkAchievements(save, 9).map(a => a.id), ['m01-short'], 'Erfolg „Gegen Viktor gewettet“');
  // andersherum: vor dem Missionstag (21.1., +25 %) leer verkauft = Verlust, kein Erfolg
  const pech = fresh(100_000); env(pech);
  at('2027-01-20T23:30'); A.leerverkaufen(api(), 10);
  at('2027-01-21T00:30'); r = A.eindecken(api(), 10);
  assert.ok(r.gewinn < 0 && pech.sats < 100_000 && !sys(pech).shortGewinn);
  assert.deepEqual(J.checkAchievements(pech, 9), []);
  assert.deepEqual(A.eindecken(api(), 1), { ok: false, reason: 'nichts' });
  // Limit und Guthaben wie beim Kauf
  assert.equal(A.leerverkaufen(api(), 500).n, 100); assert.equal(A.leerverkaufen(api(), 1).reason, 'limit');
  // Margin Call: Einstieg bei der Hälfte des jetzigen Kurses → Sicherheit weg, Position zu, Meldung im Sekundentakt
  const k = A.kurs('VIKT', now());
  sys(pech).short = { n: 10, ek: 5 * k, geb: 3 };
  const real = sys(pech).real, sats = pech.sats, log2 = env(pech);
  J.tick();
  assert.deepEqual([sys(pech).short, sys(pech).real - real, pech.sats], [{ n: 0, ek: 0, geb: 0 }, -(5 * k + 3), sats]);
  assert.match(log2[0], /^toast:Margin Call!/);
  sys(pech).short = { n: 10, ek: 5 * k + 5, geb: 0 };
  assert.equal(A.marginCall(api()), 0, 'knapp darunter bleibt er offen');
  // der Screen bietet den Leerverkauf nur bei VIKT an
  const html = depotHtml(api());
  assert.equal((html.match(/data-act="short"/g) || []).length, 2);
  assert.match(html.slice(html.indexOf('data-titel="VIKT"'), html.indexOf('data-titel="RAMO"')), /data-act="short"[\s\S]*data-act="deck"/);
});

test('Wall-Street-Insider-Brief: Moshes Anzeige im Shop, 2.000 Sats, sagt den Kurs von morgen voraus und liegt in der Hälfte der Fälle falsch', () => {
  const save = fresh(10_000), log = env(save);
  at('2027-01-12T09:00');
  assert.deepEqual(EXT.band(), { face: 'moshe', title: 'Wall-Street-Insider-Brief', text: 'Der Kurs von morgen. Heute schon. Über 1.000 Millionäre lesen mit.' });
  const item = EXT.shop(save)[0];
  assert.deepEqual([item.id, item.name, item.cost, item.off, item.owned, item.jahr], ['m01-brief', 'Wall-Street-Insider-Brief', 2000, '', '', M.id]);
  assert.equal(depotHtml(api()).includes('morgen um 12 Uhr'), false, 'ohne Brief keine Vorhersage');
  assert.deepEqual(J.buyShop(save, 'm01-brief', 1), { ok: true, cost: 2000, text: 'Der Brief liegt in deinem Depot. Danke für Ihren Einkauf.' });
  assert.deepEqual([save.sats, sys(save).brief], [8000, '2027-01-12']);
  assert.deepEqual([EXT.shop(save)[0].off, J.buyShop(save, 'm01-brief', 1).ok, save.sats], ['Gelesen', false, 8000], 'je Tag eine Ausgabe, kein zweites Mal bezahlt');
  // die Ausgabe von heute steht im Depot: alle sechs Titel, Kurs von morgen 12 Uhr
  const tipps = A.briefTipps('2027-01-12'), html = depotHtml(api());
  assert.deepEqual(tipps.map(x => x.id), IDS);
  for (const x of tipps) assert.ok(html.includes(`<b>${x.id}</b> morgen um 12 Uhr: ${A.fmt(x.tipp)} `), x.id);
  for (const x of tipps) { assert.equal(x.echt, A.kurs(x.id, T('2027-01-13T12:00'))); if (x.falsch) assert.notEqual(x.tipp, x.echt); else assert.equal(x.tipp, x.echt); }
  // falsch = gespiegelt um den Kurs von heute Mittag: Die Richtung stimmt dann nicht
  for (const x of tipps.filter(x => x.falsch)) { const heute = A.kurs(x.id, T('2027-01-12T12:00')); assert.equal(Math.sign(x.tipp - heute), -Math.sign(x.echt - heute), x.id); }
  // über den Monat: rund die Hälfte falsch, für jeden Spieler dieselben
  const alle = []; for (let d = 7; d <= 30; d++) alle.push(...A.briefTipps(`2027-01-${String(d).padStart(2, '0')}`));
  const falsch = alle.filter(x => x.falsch).length / alle.length;
  assert.equal(alle.length, 24 * 6);
  assert.ok(falsch > 0.4 && falsch < 0.6, `Anteil falsch: ${falsch}`);
  assert.deepEqual(A.briefTipps('2027-01-12'), tipps);
  // morgen ist die Ausgabe alt, es gibt eine neue; am letzten Tag gibt es kein Morgen mehr
  at('2027-01-13T09:00'); assert.deepEqual([EXT.shop(save)[0].off, depotHtml(api()).includes('morgen um 12 Uhr')], ['', false]);
  at('2027-01-31T09:00'); assert.deepEqual([EXT.shop(save)[0].off, EXT.band(), A.briefTipps('2027-01-31'), J.buyShop(save, 'm01-brief', 1).ok], ['Vergriffen', null, [], false]);
  at('2027-02-01T09:00'); assert.deepEqual(EXT.shop(save).filter(i => i.jahr === M.id), [], 'nach dem Januar nicht mehr im Shop'); // dort steht jetzt der Artikel des Februars
  // an einem Tag mit Kurssturz gehört die Kopfzeile dem Shop-Rabatt des echten BTC-Kurses, der Brief bleibt im Shop
  at('2027-01-12T09:00');
  assert.equal(b.band({ ...J.zeit(M), kurs: { rabatt: 12 } }), null);
  assert.equal(log.filter(x => x.startsWith('popup')).length, 0);
});

test('Depot im Event-Screen: Einstieg, eigener Screen mit Kursen, Ticker, Beständen und Rangliste', () => {
  const save = fresh(50_000), log = env(save, { online: { live: true, players: () => [{ id: 'a', nickname: 'Adolf', me: true }, { id: 'b', nickname: 'BTC', x: { depot: 99_999 } }, { id: 'c', nickname: 'Ohne' }] } });
  at('2027-01-15T12:00');
  assert.deepEqual(J.sections().filter(s => s.monat === M.id), [{ id: 'depot', title: 'Rüther-Aktien', text: 'Depotwert 0 Sats. Sechs Titel, 1 % Gebühr. Viktor kann man leerverkaufen.', go: 'Handeln', face: 'christian', monat: M.id }]);
  J.onSection(M.id, 'depot'); assert.equal(log.at(-1), `open:${M.id}`);
  assert.deepEqual([b.system.screen.title, typeof b.system.screen.mount, typeof b.system.screen.show], ['Rüther-Aktien', 'function', 'function']);
  A.kaufen(api(), 'RAMO', 12);
  const html = depotHtml(api()), wert = 12 * A.kurs('RAMO', now());
  for (const t of A.TITEL) { assert.ok(html.includes(`data-titel="${t.id}"`) && html.includes(`sprites/${t.ruether}.png`), t.id); assert.ok(html.includes(`<b>${A.fmt(A.kurs(t.id, now()))}</b>`), `Kurs ${t.id}`); }
  assert.ok(html.includes(`Im Depot: 12 Stück · Wert ${A.fmt(wert)} Sats`));
  assert.ok(html.includes(`<b>${A.fmt(wert)} Sats</b><small>Depotwert</small>`) && html.includes(`<b>${A.fmt(save.sats)} Sats</b><small>Guthaben</small>`));
  assert.ok(html.includes('Der Hedgefonds fragt, warum die Wallet ein Laufwerk hat. MICH −10 %') === false && html.includes('Hildegard hat den Hot-Dog-Stand im Griff. HILD +6 %'), 'Ticker: Nachrichten bis jetzt');
  assert.match(html, /<ol><li><span>BTC<\/span><span>99\.999 Sats<\/span><\/li><li class="me"><span>Adolf<\/span><span>[\d.]+ Sats<\/span><\/li><\/ol>/, 'Rangliste: nur wer ein Depot gemeldet hat, absteigend');
  assert.equal((html.match(/<button /g) || []).length, 6 * 4 + 3);
  assert.equal(/<script|onclick=/.test(html), false);
  // ohne Guthaben sind die Kaufknöpfe aus, ohne Bestand die Verkaufsknöpfe
  save.sats = 0;
  const arm = depotHtml(api());
  assert.equal((arm.match(/data-act="kauf"[^>]*disabled/g) || []).length, 12);
  assert.equal((arm.match(/data-act="verkauf"[^>]*disabled/g) || []).length, 10);
  // ohne Online-Welt steht nur die eigene Zeile da
  env(save); assert.match(depotHtml(api()), /<ol><li class="me"><span>Sebi<\/span>/);
  // der Screen selbst (mount/show wie der Rahmen sie ruft), mit einem Ersatz für das Element: zeichnet, ein Tipp auf „Kaufen 1“ handelt und zeichnet neu
  save.sats = 20_000;
  const el = { innerHTML: '', scrollTop: 40, offsetParent: {}, addEventListener(typ, f) { this[typ] = f; } }, knopf = { disabled: false, dataset: { act: 'kauf', id: 'HILD', n: '1' } };
  b.system.screen.mount(el, api()); b.system.screen.mount(el, api()); b.system.screen.show(api());   // zweimal einhängen bleibt ein Zuhörer
  assert.deepEqual([el.innerHTML, el.scrollTop], [depotHtml(api()), 40]);
  el.click({ target: { closest: sel => (sel === 'button[data-act]' ? knopf : null) } });
  assert.deepEqual([sys(save).pos.HILD.n, el.innerHTML.includes('Im Depot: 1 Stück')], [1, true]);
  el.click({ target: { closest: () => ({ ...knopf, disabled: true }) } }); el.click({ target: { closest: () => null } });
  assert.equal(sys(save).pos.HILD.n, 1, 'gesperrte Knöpfe und Tipps daneben tun nichts');
  // zur vollen Stunde zeichnet der Sekundentakt den offenen Screen mit den neuen Kursen neu
  at('2027-01-15T15:00'); el.innerHTML = 'alt'; J.tick();
  assert.ok(el.innerHTML.includes('Der Hedgefonds fragt, warum die Wallet ein Laufwerk hat. MICH −10 %'));
  el.innerHTML = 'alt'; J.tick(); assert.equal(el.innerHTML, 'alt', 'aber nur einmal je Stunde');
});

test('Depotwert in der Online-Rangliste: geht als sync-Feld mit der normalen Meldung mit (signiert, durch die echte Zusammenführung)', async () => {
  const save = fresh(100_000); env(save);
  at('2027-01-10T12:00');
  A.kaufen(api(), 'HILD', 10);
  const wert = 10 * A.kurs('HILD', now());
  assert.deepEqual(J.syncFields(), { depot: wert });
  assert.deepEqual(Object.keys(b.online.kinds), [], 'keine eigene Nachrichtenart: schlank');
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk()), t0 = Date.now() - 60_000;
  const SYNC = { nickname: 'Adolf', avatar: 'micha', sats: 5, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 9, leader: null };
  assert.deepEqual(clean('sync', { ...SYNC, x: { depot: wert + 0.7, fremd: 9 } }).x, { depot: wert });
  for (const muell of ['viel', -5, NaN, null, [], {}, Infinity]) assert.equal('x' in clean('sync', { ...SYNC, x: { depot: muell } }), false, `depot ${muell} kommt nicht an`);
  const msgs = [await makeMessage(sa, 'sync', clean('sync', { ...SYNC, x: J.syncFields() }), t0), await makeMessage(sb, 'sync', clean('sync', { ...SYNC, nickname: 'BTC' }), t0 + 1)];
  for (const m of msgs) assert.ok(await validate(m));
  assert.equal(await validate({ ...msgs[0], d: { ...msgs[0].d, x: { depot: 999_999 } } }), null, 'ein nachträglich geändertes Depot fällt durch');
  const s = merge(emptyState(), msgs.map((msg, i) => ({ time: 100 + i, msg })));
  const rang = toAppState(s, Date.now(), { id: sb.id }).leaderboard;
  assert.equal(rang.find(p => p.nickname === 'Adolf').x.depot, wert);
  assert.deepEqual(loadState(JSON.parse(JSON.stringify(s))), s, 'übersteht state.json');
  // die Spalte in der Rangliste
  const spalte = EXT.board().map(f => rang.map(f));
  assert.deepEqual(spalte, [rang.map(p => (p.nickname === 'Adolf' ? `Depot ${A.fmt(wert)} Sats` : ''))]);
  // nach dem Januar meldet niemand mehr ein Depot, die Spalte ist weg
  at('2027-02-03T12:00');
  // (im Februar gibt es die Spalte des Februars, den Kölsch-Zähler: geprüft wird, dass kein Depot mehr gemeldet und keins mehr angezeigt wird, auch nicht das von Adolf)
  assert.deepEqual([J.syncFields()?.depot, EXT.board().flatMap(f => rang.map(f)).filter(s => s.startsWith('Depot'))], [undefined, []]);
});

test('Finale am 31.1.: Glockenszene beim ersten Öffnen (alle fünf mit echtem Gesicht, Viktor läutet), danach nie wieder', () => {
  const save = fresh(), log = env(save);
  at('2027-01-30T23:59'); J.tick();
  assert.equal(log.some(x => x.startsWith('popup')), false);
  at('2027-01-31T08:00');
  let busy = true; env(save, { busy: () => busy, popup: async o => { log.push(`popup:${o.title}`); log.html = o.html; return null; }, persist: () => log.push('save') });
  J.tick(); assert.equal(log.some(x => x.startsWith('popup')), false, 'nie über Kampf, Fang, Quest oder Flug');
  busy = false; J.tick(); J.tick(); J.tick();
  assert.deepEqual(log.filter(x => x.startsWith('popup')), ['popup:Die Glocke']);
  assert.equal(sys(save).glocke, true);
  assert.ok(log.includes('save'));
  for (const id of ['christian', 'hildegard', 'micha', 'viktor', 'ramona']) assert.ok(log.html.includes(`sprites/${id}.png`), `${id} steht auf dem Balkon`);
  assert.match(log.html, /class="m01b-viktor" src="sprites\/viktor\.png"/);
  assert.match(log.html, /m01b-konfetti/);
  assert.equal(log.html, glockeHtml());
  // der gespeicherte Stand merkt es sich
  const back = migrate(JSON.parse(JSON.stringify(save))); env(back, { popup: async o => { log.push(`nochmal:${o.title}`); return null; } });
  J.tick(); assert.equal(log.some(x => x.startsWith('nochmal')), false);
});

test('Börsenschluss: am 31.1. um Mitternacht wird jedes Depot zum Schlusskurs in Sats ausgezahlt, genau einmal, auch wenn man erst später öffnet', () => {
  const save = fresh(200_000), log = env(save);
  at('2027-01-30T12:00');
  A.kaufen(api(), 'CHRI', 20); A.kaufen(api(), 'MOSH', 5); A.leerverkaufen(api(), 10);
  const ek = sys(save).short.ek, vor = save.sats, hoch = sys(save).hoch;
  at('2027-01-31T23:59:59'); sys(save).glocke = true; J.tick(); log.length = 0;
  assert.deepEqual([save.sats, sys(save).aus], [vor, false], 'bis Mitternacht läuft der Handel');
  at('2027-02-01T00:00');
  let busy = true; env(save, { busy: () => busy, persist: () => log.push('save'), popup: async o => { log.push(`popup:${o.title}`); log.html = o.html; return null; }, fx: { regen: n => log.push(`regen:${n}`) } });
  J.tick(); assert.equal(sys(save).aus, false, 'wartet, bis Kampf oder Quest vorbei sind');
  busy = false; J.tick();
  const short = Math.max(0, 2 * ek - 10 * A.schlusskurs('VIKT')), soll = 20 * A.schlusskurs('CHRI') + 5 * A.schlusskurs('MOSH') + short;
  assert.equal(save.sats - vor, soll, 'Schlusskurs, ohne Gebühr');
  assert.deepEqual([sys(save).aus, sys(save).ausSats, sys(save).pos.CHRI, sys(save).pos.MOSH, sys(save).short], [true, soll, { n: 0, ek: 0 }, { n: 0, ek: 0 }, { n: 0, ek: 0, geb: 0 }]);
  assert.deepEqual(log.filter(x => !x.startsWith('toast')), ['save', 'regen:21', 'popup:Börsenschluss']);
  assert.ok(log.html.includes(`<span>20 CHRI</span><span>${A.fmt(20 * A.schlusskurs('CHRI'))} Sats</span>`) && log.html.includes('10 VIKT (leer verkauft)') && log.html.includes(`+${A.fmt(soll)} Sats`));
  J.tick(); J.tick();
  assert.equal(save.sats - vor, soll, 'nur einmal');
  assert.equal(sys(save).hoch >= hoch, true);
  assert.match(depotHtml(api()), /Die Börse ist geschlossen\.[\s\S]*zum Schlusskurs ausgezahlt/);
  // wer erst im März öffnet, bekommt dasselbe; ein leeres Depot schließt still
  const spaet = fresh(50_000); env(spaet);
  at('2027-01-20T12:00'); A.kaufen(api(), 'HILD', 3);
  const s2 = spaet.sats, log3 = env(spaet);
  at('2027-03-15T10:00'); J.tick();
  assert.equal(spaet.sats - s2, 3 * A.schlusskurs('HILD'));
  // wer im Januar da war, aber nichts gekauft hat: die Börse schließt still
  const leer = fresh(1000); env(leer);
  at('2027-01-20T12:00'); J.tick();
  const log4 = env(leer);
  at('2027-03-15T10:00'); J.tick(); J.tick();
  assert.deepEqual([leer.sats, sys(leer).aus, log4], [1000, true, ['save']]);
  // wer im Januar nie da war, hat keinen Stand: Der Sekundentakt fasst den Spielstand nicht an (api.peek in js/jahr/kern.js, die gemeinsame Form von „Stand lesen, ohne ihn anzulegen“)
  const nie = fresh(1000), log5 = env(nie);
  J.tick(); J.tick(); J.emit('catch', { id: 'viktor', rarity: 'normal' }); J.emit('quest', { id: 'm02-zoch', result: 'success', summary: {} });
  assert.deepEqual([nie.jahr?.[M.id], log5, api().peek()], [undefined, [], null]);
  assert.deepEqual([api().peek(), M.id in (nie.jahr || {})], [null, false], 'api.peek liest nur');
  assert.equal(api().state, nie.jahr[M.id].sys); assert.equal(api().peek().sys, nie.jahr[M.id].sys, 'gibt es den Stand, ist es derselbe wie api.state');
  assert.ok(log3.includes('popup:Börsenschluss'));
  // Verkaufserlöse sind keine Belohnung: Läuft gerade ein Sats-Faktor, wird er herausgerechnet (die App legt ihn beim Speichern wieder drauf)
  const dopp = fresh(100_000); env(dopp);
  at('2027-01-20T12:00'); A.kaufen(api(), 'HILD', 10);
  api().sats.faktor(2, 3_600_000, 'Probe');
  const s3 = dopp.sats, r = A.verkaufen(api(), 'HILD', 10);
  assert.equal(dopp.sats - s3, Math.round((r.wert - r.geb) / 2));
});

test('Zeit und Spielstand: vor dem 7.1. bleibt der Stand unberührt; kaputte und bearbeitete Stände legen nichts lahm', () => {
  const save = fresh(), log = env(save);
  at('2027-01-06T23:59');
  J.tick(); J.emit('quest', { id: 'm01-fifth', result: 'success', summary: {} });
  assert.deepEqual([save.jahr?.[M.id], J.syncFields(), EXT.wrapped(save).filter(c => c.id === 'm01-depot'), log], [undefined, undefined, [], []]);
  at('2027-01-07T00:00'); J.tick();
  assert.deepEqual(sys(save), A.clean(null));
  // system.clean: alles, was kein sauberer Stand ist, wird einer
  const sauber = A.clean({ pos: { CHRI: { n: 1e9, ek: -5 }, HILD: { n: 3.9, ek: '1800' }, MICH: 'x', VIKT: { n: -2 }, FREMD: { n: 5 } }, short: { n: 'NaN', ek: 500 }, brief: '<script>', hoch: 1e99, real: '−5', handel: [], shortGewinn: 'ja', glocke: 1, aus: null, ausSats: {} });
  assert.deepEqual(sauber.pos, { CHRI: { n: 100, ek: 0 }, HILD: { n: 3, ek: 1800 }, MICH: { n: 0, ek: 0 }, VIKT: { n: 0, ek: 0 }, RAMO: { n: 0, ek: 0 }, MOSH: { n: 0, ek: 0 } });
  assert.deepEqual([sauber.short, sauber.brief, sauber.hoch, sauber.real, sauber.handel, sauber.shortGewinn, sauber.glocke, sauber.aus, sauber.ausSats], [{ n: 0, ek: 0, geb: 0 }, '', 1e12, 0, 0, false, false, false, 0]);
  assert.deepEqual(A.clean(structuredClone(sauber)), sauber);
  // durch das echte Laden: der kaputte Teil wird frisch, der Rest des Spielstands bleibt, danach läuft alles
  at('2027-01-18T12:00');
  A.kaufen(api(), 'MICH', 7);
  for (const kaputt of ['x', 42, [], null, { pos: 'x', short: [] }, { pos: { MICH: { n: {}, ek: [] } }, short: { n: 1e9, ek: 0, geb: -1 } }]) {
    const raw = JSON.parse(JSON.stringify(save)); raw.jahr[M.id].sys = kaputt;
    const back = migrate(raw); env(back);
    assert.equal(back.sats, save.sats);
    assert.doesNotThrow(() => { J.tick(); depotHtml(api()); J.syncFields(); J.sections(); A.verkaufen(api(), 'MICH', 1); A.eindecken(api(), 5); });
    assert.deepEqual(A.clean(sys(back)), sys(back));
  }
  const gut = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(gut.jahr[M.id].sys.pos.MICH, sys(save).pos.MICH, 'ein sauberer Stand übersteht Speichern und Laden');
  // ein Leerverkauf ohne hinterlegte Sicherheit (bearbeiteter Stand) wird beim nächsten Takt geschlossen und zahlt nichts aus
  const frech = migrate({ ...JSON.parse(JSON.stringify(save)), jahr: { [M.id]: { sys: { short: { n: 100, ek: 0, geb: 0 } } } } }); env(frech);
  const s0 = frech.sats; J.tick();
  assert.deepEqual([frech.sats, sys(frech).short.n], [s0, 0]);
});

test('Erfolge „Die Glocke“ und „Unlimited Credits“, Karte für Rüther Wrapped', () => {
  const save = fresh(100_000); env(save);
  at('2027-01-08T12:00'); J.tick();
  // Fifth Avenue: Christian sperrt die Karte (das kostet Sats: summary.cost, so meldet es die Mission von A) oder gescheitert zählt nicht
  J.emit('quest', { id: 'm01-fifth', result: 'success', first: true, summary: { result: 'success', cost: 400, caught: 1 } });
  J.emit('quest', { id: 'm01-fifth', result: 'fail', first: false, summary: { result: 'fail' } });
  J.emit('quest', { id: 'm01-kontrolle', result: 'success', first: true, summary: { result: 'success' } });
  assert.deepEqual([sys(save).credits, J.checkAchievements(save, 3)], [false, []]);
  J.emit('quest', { id: 'm01-fifth', result: 'success', first: false, summary: { result: 'success', cost: 0, caught: 2 } }); // nur vom Detektiv erwischt: keine Kartensperre
  assert.equal(sys(save).credits, true);
  assert.deepEqual(J.checkAchievements(save, 4).map(a => a.id), ['m01-credits']);
  save.questLog['m01-glocke'] = { done: true };
  assert.deepEqual(J.checkAchievements(save, 5).map(a => [a.id, a.name]), [['m01-glocke', 'Die Glocke']]);
  assert.deepEqual(J.checkAchievements(save, 6), [], 'jeder nur einmal');
  // Wrapped: höchster Depotstand des Januars
  A.kaufen(api(), 'CHRI', 10);
  const hoch = sys(save).hoch;
  assert.ok(hoch > 0);
  at('2027-12-28T12:00');
  assert.deepEqual(EXT.wrapped(save).filter(c => c.id === 'm01-depot'), [{ id: 'm01-depot', label: 'Höchster Depotstand', value: hoch, unit: 'Sats', note: 'Rüther-Aktien an der Wall Street, Januar.', face: 'christian' }]);
  // der Sekundentakt hält den Höchststand nach, auch ohne Handel
  const lang = fresh(100_000), log = env(lang);
  at('2027-01-12T13:30'); A.kaufen(api(), 'CHRI', 10); const h1 = sys(lang).hoch;
  at('2027-01-12T14:30'); J.tick();
  assert.ok(sys(lang).hoch > h1 * 1.4 && log.includes('save'), 'nach „Plus 70 Prozent“ steht das Depot höher');
  setClock(null);
});
