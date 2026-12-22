// Sommerfest auf der Schanze, Agent B: System „Schanzen-Ausbau“ v2. Rechnung (schanze.js), Spielstand und Ereignisse (system.js),
// Online-Welt mit signierten Nachrichten durch die echte Zusammenführung, Zeitfenster, Grenzfälle und kaputte Stände.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS } from '../../js/data.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { emptySaveV3, catchReward, migrate } from '../../js/progress.js';
import { emptyState, loadState, merge, clean, validate, newKeyJwk, signerFromJwk, makeMessage, toAppState, extSlot } from '../../js/online-merge.js';
import { runSync } from '../../tools/online-sync.mjs';
import * as B from '../../js/jahr/m06-sommerfest/b/schanze.js';
import * as SYS from '../../js/jahr/m06-sommerfest/b/system.js';
import { html } from '../../js/jahr/m06-sommerfest/b/screen.js';

const M = J.monat('m06-sommerfest'), H = 3_600_000, TAG = 24 * H;
const at = s => setClock(new Date(s));
const gleich = () => new Promise(r => setImmediate(r)); // gesendete Aktionen (Pflege) fertig werden lassen
const bis = async f => { for (let i = 0; i < 400 && !f(); i++) await new Promise(r => setTimeout(r, 5)); };
const eben = (t, api) => Math.abs(t - +api.now()) < 5000; // die Test-Uhr läuft weiter
function fresh() {
  const s = emptySaveV3();
  s.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => log.push('save'), toast: t => log.push(`toast:${t}`), popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: id => log.push(`open:${id}`), back: () => {}, busy: () => false,
    online: null, pos: () => null, fx: { feuerwerk: o => log.push(`feuerwerk:${o.n}`), regen: () => {} }, ...extra });
  return log;
}
const api = () => J.apiFor(M);
const fertig = (save, ...ids) => { for (const id of ids) save.questLog[id] = { done: true }; };
const alles = n => Object.fromEntries(Object.keys(B.MATERIAL).map(k => [k, n]));
// Fach, in dem die genannten Stücke auf ihrer Stufe stehen (frisch gepflegt zum Zeitpunkt t)
const fach = (stufen, t, lager = {}) => ({ lager, st: Object.fromEntries(Object.entries(stufen).map(([s, lv]) => [s, { lv, top: lv, t }])), von: {} });

test('Vor dem 1.6.: kein Einstieg, kein Material, der Spielstand bleibt unberührt; nach dem 30.6. sammelt niemand mehr', async () => {
  const save = fresh(); env(save);
  at('2027-05-31T23:00');
  J.emit('stop', { id: 's' }); J.emit('catch', { id: 'hildegard', rarity: 'legendaer' }); J.tick();
  assert.equal(save.jahr?.['m06-sommerfest'], undefined);
  assert.deepEqual(J.sections().filter(s => s.monat === 'm06-sommerfest'), []);
  at('2027-06-01T00:00');
  assert.deepEqual(J.sections().filter(s => s.monat === 'm06-sommerfest').map(s => [s.id, s.title, s.go]), [['schanze', 'Schanzen-Ausbau', 'Zur Schanze']]);
  J.onSection('m06-sommerfest', 'schanze');
  at('2027-07-01T00:00');
  const vorher = JSON.stringify(api().state);
  J.emit('stop', { id: 's' }); J.emit('catch', { id: 'hildegard', rarity: 'normal' }); J.emit('arenaWin', { arena: 'm06-grillplatz' }); J.tick(); await gleich();
  assert.equal(JSON.stringify(api().state), vorher, 'nach dem Fest ist die Schanze fertig');
  assert.deepEqual([J.sections().filter(s => s.monat === 'm06-sommerfest').length, J.syncFields()], [0, undefined]);
});

test('Material gibt es nur durch Spielen: Stops, Fänge, Arenasiege. Nie an einen Ort oder eine Uhrzeit gebunden, nichts für Sats', () => {
  const sammeln = zeit => {
    const save = fresh(); env(save); at(zeit);
    J.emit('stop', { id: 's1', lat: 0, lon: 0 });
    J.emit('catch', { id: 'hildegard', rarity: 'normal' }); J.emit('catch', { id: 'micha', rarity: 'selten' }); J.emit('catch', { id: 'viktor', rarity: 'normal' });
    J.emit('catch', { id: 'christian', rarity: 'selten' }); J.emit('catch', { id: 'ramona', rarity: 'normal' });
    J.emit('arenaWin', { arena: 'huettenberg', level: 1 }); J.emit('arenaWin', { arena: 'm06-grillplatz', level: 1 });
    J.emit('pos', { lat: 51.06, lon: 6.87, real: true }); J.emit('pos', { lat: 1, lon: 1, real: false });
    return [api().state.lager, save];
  };
  const [frueh] = sammeln('2027-06-02T03:15'), [spaet, save] = sammeln('2027-06-02T22:40');
  assert.deepEqual(frueh, { dosen: 1, holz: 2, ps3: 3, birne: 8, flicken: 2, kohle: 7 });
  assert.deepEqual(spaet, frueh, 'gleiche Ausbeute zu jeder Uhrzeit, der Ort spielt keine Rolle');
  // Jedes Material hat mindestens eine Quelle, die ohne Hingehen geht (Stops und Fänge um einen herum, der Grillplatz über den Event-Screen)
  for (const k of Object.keys(B.MATERIAL)) assert.ok(k in B.QUELLE.stop || Object.values(B.QUELLE.fang).includes(k) || k in B.QUELLE.arena, k);
  for (const m of Object.values(B.MATERIAL)) assert.doesNotMatch(m.woher, /Uhr|abends|nachts|Park|Bruch|hinlaufen|vor Ort/);
  // Nichts davon gibt es für Sats: kein Shop-Eintrag, und auch zehn Millionen Sats bauen nichts
  assert.deepEqual(EXT.shop(save).filter(i => i.jahr === 'm06-sommerfest'), []);
  assert.equal(M.b.shop, undefined);
});

test('Nichts für Sats: Wer reich ist, baut trotzdem nur mit Material; Bauen kostet keine Sats', async () => {
  const save = fresh(); env(save); at('2027-06-03T12:00');
  fertig(save, 'm06-woche1'); save.sats = 10_000_000;
  assert.deepEqual(await SYS.bauen(api(), 'grill'), { ok: false, grund: 'Dafür fehlt Material.' });
  api().state.lager = { kohle: 5, dosen: 3, holz: 2 };
  const r = await SYS.bauen(api(), 'grill');
  assert.deepEqual([r.ok, r.stufe, r.text, save.sats], [true, 1, 'Grill: Stufe 1, Dreibein.', 10_000_000]);
  assert.deepEqual([api().state.lager, api().state.lokal.st.grill.lv, api().state.lokal.lager], [{}, 1, {}]);
  // Abliefern ohne Bauen: höchstens 200 je Material in einer Nachricht, der Rest bleibt bei mir und geht beim nächsten Mal mit
  api().state.lager = { dosen: 450, holz: 3 };
  assert.equal(await SYS.abliefern(api()), true);
  assert.deepEqual([api().state.lager, api().state.lokal.lager, api().state.beitrag, api().state.lokal.von], [{ dosen: 250 }, { dosen: 200, holz: 3 }, 10 + 203, { ich: 10 + 203 }]);
});

test('Seltene Teile nur von epischen und legendären Fängen: immer das nächste, das der Schanze fehlt, nie für Stücke aus der Zukunft', () => {
  const save = fresh(), log = env(save); at('2027-06-02T12:00');
  J.emit('catch', { id: 'ramona', rarity: 'normal' }); J.emit('catch', { id: 'ramona', rarity: 'selten' });
  assert.deepEqual(api().state.lager, {}, 'normal und selten bringen kein seltenes Teil');
  J.emit('catch', { id: 'ramona', rarity: 'episch' });
  assert.deepEqual(api().state.lager, { pavillon2: 1 });
  assert.ok(log.includes('toast:Für die Schanze: Seltenes Teil: Zeltheringe von der Mosel'));
  J.emit('catch', { id: 'viktor', rarity: 'legendaer' });
  assert.deepEqual(api().state.lager, { flicken: 6, pavillon2: 1, grill2: 1 });
  J.emit('catch', { id: 'ramona', rarity: 'episch' }); J.emit('catch', { id: 'ramona', rarity: 'episch' }); J.emit('catch', { id: 'ramona', rarity: 'episch' });
  assert.deepEqual(Object.keys(api().state.lager).sort(), ['flicken', 'grill2', 'grill3', 'pavillon2', 'pavillon3'], 'am 2.6. gibt es nur Pavillon und Grill: der fünfte epische Fang bringt kein Teil');
  at('2027-06-08T12:00'); fertig(save, 'm06-woche2');
  J.emit('catch', { id: 'ramona', rarity: 'episch' });
  assert.equal(api().state.lager.becken2, 1, 'ab dem 8.6. auch Teile für Planschbecken und DJ-Pult');
  assert.equal(B.TEILE.dj3.name, 'PS3 Phat mit Originalverpackung');
  assert.equal(Object.keys(B.TEILE).length, 12);
  assert.equal(B.naechstesTeil(fach(Object.fromEntries(B.IDS.map(s => [s, 3])), 0)), null, 'steht alles, fehlt keines');
  // eigene Baupläne zuerst
  assert.equal(B.naechstesTeil(fach({}, 0), {}, ['dj']), 'dj2');
  assert.equal(B.naechstesTeil(fach({}, 0, { dj2: 1 }), { pavillon2: 1 }, ['dj']), 'grill2', 'was schon auf der Schanze oder im eigenen Lager liegt, kommt nicht doppelt');
});

test('Bauplan: Ein Stück ist erst baubar, wenn die passende Wochen-Mission geschafft ist; vor ihrem Termin ist es nirgends zu sehen', async () => {
  const save = fresh(); env(save); at('2027-06-02T12:00');
  api().state.lager = alles(200);
  let h = html(api());
  for (const n of ['Pavillon', 'Grill', 'Der Bauplan fehlt: erst „Grillkohle“ schaffen.']) assert.ok(h.includes(n), n);
  for (const n of ['Planschbecken', 'DJ-Pult', 'Bierwagen', 'Lichterkette', 'Mückenabwehr', 'Die Rubberts kommen']) assert.ok(!h.includes(n), `${n} ist am 2.6. noch nicht zu sehen`);
  assert.equal(h.match(/data-bau=/g).length, 2);
  assert.equal(/data-bau="grill" disabled/.test(h), true, 'ohne Bauplan kein Knopf zum Drücken');
  assert.deepEqual(await SYS.bauen(api(), 'grill'), { ok: false, grund: 'Der Bauplan fehlt: erst „Grillkohle“ schaffen.' });
  assert.deepEqual(await SYS.bauen(api(), 'becken'), { ok: false, grund: '' }, 'das Planschbecken gibt es am 2.6. noch gar nicht');
  assert.deepEqual(await SYS.bauen(api(), 'gibtsnicht'), { ok: false, grund: '' });
  fertig(save, 'm06-woche1');
  assert.equal(/data-bau="grill" >Bauen/.test(html(api())), true);
  assert.equal((await SYS.bauen(api(), 'grill')).ok, true);
  assert.equal((await SYS.bauen(api(), 'pavillon')).ok, true, 'Grillkohle bringt auch den Bauplan für den Pavillon');
  // Termine der vier Wochen-Missionen
  const sichtbar = tag => { at(tag); return B.IDS.filter(s => B.sichtbar(s, api().now())); };
  assert.deepEqual(sichtbar('2027-06-07T23:59'), ['pavillon', 'grill']);
  assert.deepEqual(sichtbar('2027-06-08T00:00'), ['pavillon', 'grill', 'becken', 'dj']);
  assert.deepEqual(sichtbar('2027-06-15T00:00'), ['pavillon', 'grill', 'becken', 'dj', 'bierwagen']);
  assert.deepEqual(sichtbar('2027-06-22T00:00'), B.IDS);
  assert.deepEqual(B.IDS.map(s => B.STUECKE[s].mission), ['m06-woche1', 'm06-woche1', 'm06-woche2', 'm06-woche2', 'm06-woche3', 'm06-woche4']);
  assert.equal((await SYS.bauen(api(), 'becken')).grund, 'Der Bauplan fehlt: erst „Das Planschbecken“ schaffen.');
  fertig(save, 'm06-woche2', 'm06-woche3', 'm06-woche4');
  assert.deepEqual([B.stufe(SYS.sicht(api()).S, 'grill'), B.stufe(SYS.sicht(api()).S, 'pavillon')], [0, 0], 'seit dem 2.6. hat sich keiner gekümmert: verfallen');
  for (const s of B.IDS) assert.equal((await SYS.bauen(api(), s)).ok, true, s);
  h = html(api());
  assert.equal(h.match(/class="m06b-st /g).length, 5); assert.ok(h.includes('m06b-kette lv1'), 'alles, was steht, ist in der Kulisse zu sehen');
});

test('Drei Stufen je Stück: Stufe 2 und 3 brauchen deutlich mehr Material und je ein seltenes Teil', () => {
  for (const s of B.IDS) {
    const menge = lv => Object.entries(B.kosten(s, lv)).filter(([k]) => B.MATERIAL[k]).reduce((n, [, v]) => n + v, 0);
    assert.ok(menge(2) >= 2 * menge(1) && menge(3) >= 2 * menge(2), `${s}: ${menge(1)}, ${menge(2)}, ${menge(3)}`);
    assert.deepEqual([1, 2, 3].map(lv => Object.keys(B.kosten(s, lv)).filter(k => B.TEILE[k])), [[], [`${s}2`], [`${s}3`]]);
    assert.equal(B.STUECKE[s].stufen.length, 3);
    assert.deepEqual([B.kosten(s, 0), B.kosten(s, 4)], [null, null]);
  }
  assert.deepEqual(B.kosten('dj', 3), { ps3: 25, birne: 15, dosen: 10, dj3: 1 }, 'DJ-Pult Stufe 3 braucht die PS3 Phat mit Originalverpackung');
  const F = { lager: alles(500) }, bau = t => B.anwenden(F, { id: 'a', t, d: { b: 'dj' } });
  bau(1000); bau(2000);
  assert.equal(F.st.dj.lv, 1, 'ohne das seltene Teil geht es nicht auf Stufe 2');
  B.anwenden(F, { id: 'a', t: 3000, d: { m: { dj2: 1 }, b: 'dj' } }); bau(4000);
  assert.equal(F.st.dj.lv, 2);
  B.anwenden(F, { id: 'a', t: 5000, d: { m: { dj3: 1 }, b: 'dj' } });
  assert.deepEqual([F.st.dj, F.lager.ps3, F.lager.dj3], [{ lv: 3, top: 3, t: 5000 }, 500 - 5 - 12 - 25, undefined]);
  bau(6000);
  assert.equal(F.st.dj.lv, 3, 'mehr als drei Stufen gibt es nicht');
});

test('Verfall: Ohne Pflege fällt ein Stück eine Stufe zurück; das Planschbecken verliert schneller Luft; das seltene Teil bleibt eingebaut', () => {
  const t0 = 1_000_000_000_000, F = fach({ grill: 2, becken: 3 }, t0, alles(100));
  assert.deepEqual([B.stufe(B.stand(F, t0 + 3 * TAG - 1), 'grill'), B.stufe(B.stand(F, t0 + 3 * TAG), 'grill'), B.stufe(B.stand(F, t0 + 6 * TAG), 'grill'), B.stufe(B.stand(F, t0 + 60 * TAG), 'grill')], [2, 1, 0, 0]);
  assert.deepEqual([1, 2, 4, 6].map(d => B.stufe(B.stand(F, t0 + d * TAG), 'becken')), [3, 2, 1, 0], 'das Planschbecken fällt alle zwei Tage');
  assert.deepEqual(F.st.grill, { lv: 2, top: 2, t: t0 }, 'stand() ändert das Fach nicht');
  // Zustand und Fälligkeit: unter 75 % ist Pflege dran
  const S = B.stand(F, t0 + 13 * H);
  assert.deepEqual([B.faellig(S, 'becken', t0 + 13 * H), B.faellig(S, 'grill', t0 + 13 * H), Math.round(B.zustand(S, 'becken', t0 + 12 * H) * 100)], [true, false, 75]);
  assert.equal(B.pflegefall(S, t0 + 13 * H), 'becken');
  assert.deepEqual([B.pflegefall(S, t0 + 13 * H, 'fang'), B.pflegefall(S, t0 + 13 * H, 'stop', new Set(['becken']))], [null, null]);
  // Pflege wirkt nur, wenn sie fällig ist, und zählt dann als Beitrag
  B.anwenden(F, { id: 'a', t: t0 + H, d: { p: 'becken' } });
  assert.deepEqual([F.st.becken.t, F.von], [t0, {}], 'zu früh gepflegt: nichts');
  B.anwenden(F, { id: 'a', t: t0 + 13 * H, d: { p: 'becken' } });
  assert.deepEqual([F.st.becken.t, F.von], [t0 + 13 * H, { a: 3 }]);
  B.anwenden(F, { id: 'a', t: t0 + 14 * H, d: { p: 'dj' } });
  assert.deepEqual(F.von, { a: 3 }, 'was nicht steht, kann keiner pflegen');
  // nach dem Verfall wieder aufbauen: Material ja, das seltene Teil nicht noch einmal
  B.anwenden(F, { id: 'a', t: t0 + 3 * TAG, d: { b: 'grill' } });
  assert.deepEqual([F.st.grill, B.kosten('grill', 2, 2)], [{ lv: 2, top: 2, t: t0 + 3 * TAG }, { kohle: 12, dosen: 8, holz: 5 }]);
  // eine ältere Nachricht nach einer neueren macht den Verfall nicht rückgängig
  const G = fach({ grill: 1 }, t0);
  B.anwenden(G, { id: 'b', t: t0 + 4 * TAG, d: { m: { dosen: 1 } } });
  B.anwenden(G, { id: 'a', t: t0 + TAG, d: { p: 'grill' } });
  assert.equal(G.st.grill.lv, 0);
});

test('Pflege im Spiel: Jede Pflege kostet eine kleine Spielhandlung (Stop drehen oder Rüther fangen), je Handlung ein Stück', async () => {
  const save = fresh(), log = env(save); at('2027-06-10T10:00');
  const t0 = +api().now();
  api().state.lokal = fach({ grill: 1, pavillon: 1, becken: 1 }, t0);
  assert.equal(SYS.sorge(api()), null);
  assert.equal(M.b.banner(J.zeit(M), api()), null, 'solange alles gepflegt ist, bleibt das Banner beim Event');
  at('2027-06-11T06:00'); // 20 Stunden später: Becken (12 h), Grill und Pavillon (18 h) sind fällig
  assert.deepEqual(SYS.sorge(api()), { stueck: 'becken', text: 'Das Planschbecken verliert Luft.', face: 'micha' });
  assert.deepEqual(M.b.banner(J.zeit(M), api()), { title: 'Sommerfest auf der Schanze', line: 'Das Planschbecken verliert Luft.', face: 'micha' });
  assert.equal(J.sections()[0].text, 'Das Planschbecken verliert Luft.');
  assert.ok(html(api()).includes('Dreh einen Stop.') && html(api()).includes('sprites/viktor.png'), 'Viktor sitzt mit echtem Gesicht im Pavillon');
  J.emit('stop', { id: 's1' }); await gleich();
  assert.ok(log.includes('toast:Planschbecken aufgepumpt.'));
  assert.ok(eben(api().state.lokal.st.becken.t, api()));
  assert.equal(api().state.lager.dosen, 1, 'der Stop bringt trotzdem seine Dose');
  J.emit('stop', { id: 's2' }); await gleich();
  assert.deepEqual([api().state.lokal.st.grill.t, api().state.lokal.st.pavillon.t], [t0, t0], 'Grill und Pavillon pflegt kein Stop');
  J.emit('catch', { id: 'ramona', rarity: 'normal' }); await gleich();
  const st = api().state.lokal.st;
  assert.equal([st.grill.t, st.pavillon.t].filter(t => eben(t, api())).length, 1, 'ein Fang pflegt genau ein Stück');
  J.emit('catch', { id: 'ramona', rarity: 'normal' }); await gleich();
  assert.deepEqual([eben(st.grill.t, api()), eben(st.pavillon.t, api())], [true, true]);
  assert.equal(SYS.sorge(api()), null);
  assert.equal(api().state.beitrag, 9, 'drei Pflegen zu je 3 Punkten');
  J.emit('catch', { id: 'ramona', rarity: 'normal' }); await gleich();
  assert.equal(api().state.beitrag, 9, 'ohne fälliges Stück keine Pflege');
  // Kümmert sich keiner: nach drei Tagen fällt der Grill eine Stufe zurück, das Becken nach zwei
  at('2027-06-13T07:00'); assert.deepEqual([B.stufe(SYS.sicht(api()).S, 'becken'), B.stufe(SYS.sicht(api()).S, 'grill')], [0, 1]);
  at('2027-06-14T07:00'); assert.equal(B.stufe(SYS.sicht(api()).S, 'grill'), 0);
  assert.equal(html(api()).includes('Noch steht hier nur Wiese.'), true);
});

test('Passive Sats: nur für Stücke ab Stufe 2, einmal am Tag', () => {
  const save = fresh(), log = env(save); at('2027-06-12T09:00');
  assert.deepEqual([B.passiv(fach({ grill: 1, dj: 1 }, 0)), B.passiv(fach({ grill: 2 }, 0)), B.passiv(fach({ grill: 3, dj: 2, becken: 1 }, 0)), B.passiv(fach(Object.fromEntries(B.IDS.map(s => [s, 3])), 0))], [0, 40, 140, 600]);
  api().state.lokal = fach({ grill: 1, pavillon: 1 }, +api().now());
  J.tick();
  assert.equal(save.sats, 10_000, 'Stufe 1 wirft nichts ab');
  api().state.lokal = fach({ grill: 2, pavillon: 1 }, +api().now());
  J.tick(); J.tick();
  assert.equal(save.sats, 10_040);
  assert.equal(log.filter(x => x === 'toast:Die Schanze wirft etwas ab: +40 Sats.').length, 1);
  at('2027-06-13T09:00'); J.tick();
  assert.equal(save.sats, 10_080, 'am nächsten Tag wieder');
});

test('Finale: Die Belohnung skaliert mit der gemeinsamen Schanze, das Feuerwerk wird länger; einmal je Spieler', () => {
  assert.deepEqual(B.finale(fach({}, 0)), { stufen: 0, sats: 0, coins: 0, raketen: 8 });
  assert.deepEqual(B.finale(fach({ grill: 3, dj: 2, becken: 2 }, 0)), { stufen: 7, sats: 7000, coins: 1, raketen: 22 });
  assert.deepEqual(B.finale(fach(Object.fromEntries(B.IDS.map(s => [s, 3])), 0)), { stufen: 18, sats: 18_000, coins: 6, raketen: 40 });
  const save = fresh(), log = env(save); at('2027-06-30T18:00');
  api().state.lokal = fach({ grill: 3, dj: 2, becken: 2 }, +api().now());
  J.emit('quest', { id: 'm06-finale', result: 'fail', first: false });
  J.emit('quest', { id: 'm06-woche1', result: 'success', first: true });
  assert.deepEqual([save.sats, log.filter(x => x.startsWith('feuerwerk')).length], [10_000, 0]);
  fertig(save, 'm06-finale');
  J.emit('quest', { id: 'm06-finale', result: 'success', first: true });
  assert.deepEqual([save.sats, save.items.supercoin || 0, api().state.finale], [17_000, 1, true]);
  assert.deepEqual(log.filter(x => x.startsWith('feuerwerk')), ['feuerwerk:22']);
  assert.ok(log.includes('toast:Zum Fest standen 7 von 18 Stufen: +7.000 Sats, +1 Super-Münzen.'));
  J.emit('quest', { id: 'm06-finale', result: 'success', first: false }); J.tick();
  assert.equal(save.sats, 17_000 + 180, 'kein zweiter Bonus (nur die passiven Sats des Tages)');
  assert.equal(log.filter(x => x.startsWith('feuerwerk')).length, 2, 'das Feuerwerk gibt es jedes Mal');
});

test('Materialkisten aus den Missionen (Inventar „material“) landen im eigenen Lager', () => {
  const save = fresh(), log = env(save); at('2027-06-05T12:00');
  api().inv.add('material', 2);
  J.tick();
  assert.deepEqual([api().state.lager, api().inv.get('material')], [alles(6), 0]);
  assert.ok(log.some(x => x.startsWith('toast:Materialkiste: +6 Dosen')) && log.includes('save'));
});

test('Erfolge: Grillmeister (Grill auf Stufe 3), Schönste Schanze (alles auf Stufe 3), dazu die Missionen; alle sechs Namen des Plans', () => {
  const save = fresh(); env(save); at('2027-06-20T12:00');
  assert.deepEqual(EXT.achievements().filter(a => a.id.startsWith('m06-')).map(a => a.name), ['Grillmeister', 'Schönste Schanze', 'Fischplatte entsorgt', 'Viktor, endlich nützlich', 'Sommerfest gerettet', 'Den Rubberts den Platz weggenommen']);
  const neu = () => J.checkAchievements(save, 1).map(a => a.id);
  assert.deepEqual(neu(), []);
  api().state.lokal = fach({ grill: 3, dj: 2 }, +api().now()); J.tick();
  assert.deepEqual([neu(), api().state.best.grill, api().state.hoch, api().state.stufen], [['m06-grillmeister'], 3, 5, 5]);
  api().state.lokal = fach(Object.fromEntries(B.IDS.map(s => [s, 3])), +api().now()); J.tick();
  assert.deepEqual(neu(), ['m06-schoenste-schanze']);
  api().state.lokal = fach({}, 0); J.tick();
  assert.deepEqual([api().state.voll, api().state.hoch, api().state.stufen], [true, 18, 0], 'der Bestwert bleibt, auch wenn die Schanze verfällt');
  fertig(save, 'm06-woche3'); assert.deepEqual(neu(), ['m06-fischplatte']);
  fertig(save, 'm06-woche4'); assert.deepEqual(neu(), ['m06-viktor-nuetzlich']);
  fertig(save, 'm06-gewitter'); assert.deepEqual(neu(), ['m06-sommerfest-gerettet']);
  // Rüther Wrapped: eine Karte mit dem eigenen Beitrag
  api().state.beitrag = 321;
  assert.deepEqual(EXT.wrapped(save).filter(c => c.id === 'm06-schanze'), [{ id: 'm06-schanze', label: 'Zur Schanze beigetragen', value: 321, unit: 'Punkte', face: 'hildegard', note: 'Schönste Schanze. Alles auf Stufe 3.' }]);
});

test('Kennungen von Agent A: Sobald seine Missionen da sind, gibt es jede, die B nennt', () => {
  const genannt = [...new Set(B.IDS.map(s => B.STUECKE[s].mission)), SYS.FINALE, SYS.GEWITTER];
  assert.deepEqual(genannt, ['m06-woche1', 'm06-woche2', 'm06-woche3', 'm06-woche4', 'm06-finale', 'm06-gewitter']);
  if ((M.a?.missions || []).length) for (const id of genannt) assert.ok(EVENT_BY_ID[id], `Mission ${id} fehlt bei Agent A`);
});

test('Spielstand: frische, alte, bearbeitete und kaputte Stände', () => {
  const frisch = SYS.clean(null);
  assert.deepEqual(frisch, { lager: {}, lokal: { lager: {}, st: {}, von: {} }, beitrag: 0, stufen: 0, hoch: 0, best: { pavillon: 0, grill: 0, becken: 0, dj: 0, bierwagen: 0, lichterkette: 0 }, voll: false, finale: false });
  const kaputt = { lager: { dosen: 5.9, holz: -3, 'böse<': 9, kohle: 'x', dj3: 1e12 }, lokal: { lager: { dosen: 1e9, fremd: 3 }, st: { grill: { lv: 99, top: -1, t: 'x' }, erfunden: { lv: 2 }, dj: 'x', becken: { lv: 0, top: 0 } }, von: { 'a b': 5, ok: 7.7, neg: -2 } },
    beitrag: 'viel', stufen: -4, hoch: 1e9, best: { grill: 7, erfunden: 3 }, voll: 'ja', finale: 1 };
  assert.deepEqual(SYS.clean(kaputt), { lager: { dosen: 5, dj3: 9999 }, lokal: { lager: { dosen: 999 }, st: { grill: { lv: 3, top: 3, t: 0 } }, von: { ok: 7 } }, beitrag: 0, stufen: 0, hoch: 18,
    best: { pavillon: 0, grill: 3, becken: 0, dj: 0, bierwagen: 0, lichterkette: 0 }, voll: false, finale: false });
  for (const x of [null, undefined, 'x', 42, [], { lokal: [] }, { lokal: { st: [], lager: 'x', von: 5 } }, { lager: [1, 2] }, { best: 'x' }]) assert.deepEqual(SYS.clean(SYS.clean(x)), SYS.clean(x));
  // Speichern und Laden über den echten Weg
  const save = fresh(); env(save); at('2027-06-10T12:00');
  api().state.lager = { dosen: 4, grill2: 1 }; api().state.lokal = fach({ grill: 2 }, 123, { holz: 7 }); api().state.beitrag = 12;
  const back = migrate(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(back.jahr['m06-sommerfest'].sys, save.jahr['m06-sommerfest'].sys);
  const raw = JSON.parse(JSON.stringify(save)); raw.jahr['m06-sommerfest'].sys = kaputt;
  assert.deepEqual(migrate(raw).jahr['m06-sommerfest'].sys.lokal.st, { grill: { lv: 3, top: 3, t: 0 } });
  for (const bad of ['x', 5, [], null, { lokal: 'x' }]) { const r = JSON.parse(JSON.stringify(save)); r.jahr['m06-sommerfest'].sys = bad; assert.doesNotThrow(() => migrate(r)); }
  assert.equal('jahr' in migrate(JSON.parse(JSON.stringify(fresh()))), false, 'alte Stände ohne Juni bleiben, wie sie sind');
  // Das Lager läuft nicht über, auch das gemeinsame nicht
  const F = {}; for (let i = 0; i < 8; i++) B.anwenden(F, { id: 'a', t: i + 1, d: { m: { dosen: 200 } } });
  assert.deepEqual([F.lager.dosen, F.von.a], [999, 999], 'Deckel 999, Punkte nur für das, was ankam');
});

// ---------- Online-Welt ----------
const SYNC = { nickname: 'Adolf', avatar: 'micha', sats: 5, dex: 4, trophies: 2, mastered: 1, level: 3, xp: 9, leader: null };

test('Online: eine gemeinsame Schanze für beide. Signierte Nachrichten durch die echte Zusammenführung', async () => {
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk()), t0 = Date.now() - 5 * TAG;
  // Müll wird abgelehnt, Mengen gedeckelt, Unbekanntes fällt weg
  assert.deepEqual([clean('m06-bau', { m: { dosen: 'x' } }), clean('m06-bau', { b: 'haus' }), clean('m06-bau', { p: 5 }), clean('m06-bau', { m: { sats: 5000 } }), clean('m06-bau', {})], [null, null, null, null, null]);
  assert.deepEqual(clean('m06-bau', { m: { dosen: 5000, holz: 2.9, dj3: 9, fremd: 1 }, b: 'grill', p: 'becken', x: 1 }), { m: { dosen: 200, holz: 2, dj3: 2 }, b: 'grill', p: 'becken' });
  const Msg = (s, k, d, t) => makeMessage(s, k, clean(k, d), t);
  const msgs = [
    await Msg(sa, 'sync', SYNC, t0), await Msg(sb, 'sync', { ...SYNC, nickname: 'BTC' }, t0),
    await Msg(sa, 'm06-bau', { m: { kohle: 5, dosen: 3 } }, t0 + 1000),                 // Adolf liefert
    await Msg(sb, 'm06-bau', { b: 'grill' }, t0 + 2000),                                // BTC will bauen: das Holz fehlt noch
    await Msg(sb, 'm06-bau', { m: { holz: 40, dosen: 20, kohle: 12, grill2: 1 }, b: 'grill' }, t0 + 3000),   // BTC liefert und baut Stufe 1
    await Msg(sa, 'm06-bau', { b: 'grill' }, t0 + 4000),                                // Adolf baut mit dem gemeinsamen Material Stufe 2
    await Msg(sa, 'm06-bau', { p: 'grill' }, t0 + 4000 + 20 * H),                       // Adolf pflegt
    await Msg(sb, 'm06-bau', { p: 'grill' }, t0 + 4000 + 21 * H),                       // BTC kommt zu spät: schon gepflegt
  ];
  for (const m of msgs) assert.ok(await validate(m), `signierte Nachricht ${m.k} gilt`);
  assert.equal(await validate({ ...msgs[2], d: { m: { kohle: 200 } } }), null, 'veränderte Nachricht fällt durch');
  const items = msgs.map((msg, i) => ({ time: 100 + i, msg }));
  const s = merge(emptyState(), items), F = extSlot(s, 'm06-bau');
  assert.deepEqual(F.st, { grill: { lv: 2, top: 2, t: t0 + 4000 + 20 * H } });
  assert.deepEqual(F.lager, { dosen: 23 - 3 - 8, holz: 40 - 2 - 5 }, 'eine Zahl je Material: gebaut wird aus dem gemeinsamen Lager');
  assert.deepEqual(F.von, { [sa.id]: 8 + 3, [sb.id]: 72 + 10 }, 'Beitrag je Spieler: Material 1, seltenes Teil 10, Pflege 3');
  assert.deepEqual(B.rang(F, { [sa.id]: 'Adolf', [sb.id]: 'BTC' }).map(r => [r.name, r.punkte, r.titel]), [['BTC', 82, 'Bauleiter'], ['Adolf', 11, 'Handlanger']]);
  // idempotent, egal in wie vielen Schritten; Speichern und Laden von state.json ändert nichts
  assert.deepEqual(merge(s, items), s);
  assert.deepEqual(merge(merge(emptyState(), items.slice(0, 5)), items), s);
  assert.deepEqual(loadState(JSON.parse(JSON.stringify(s))), s);
  assert.ok(JSON.stringify(F).length < 500, 'das Fach bleibt klein');
  // Verfall läuft über die Zeit der Nachrichten: drei Tage ohne Pflege, dann meldet sich BTC wieder
  const spaet = merge(s, [{ time: 200, msg: await Msg(sb, 'm06-bau', { m: { dosen: 1 } }, t0 + 4000 + 20 * H + 3 * TAG) }]);
  assert.equal(extSlot(spaet, 'm06-bau').st.grill.lv, 1);
  assert.equal(B.stufe(B.stand(F, t0 + 4000 + 20 * H + 3 * TAG), 'grill'), 1, 'der Client sieht dasselbe schon vorher aus Stand und Zeit');
  // Fremde ohne sync kommen nicht hinein; ein kaputtes Fach wird beim Laden bereinigt
  const fremd = await signerFromJwk(await newKeyJwk());
  assert.deepEqual(merge(s, [{ time: 999, msg: await Msg(fremd, 'm06-bau', { m: { dosen: 200 } }, t0 + 9000) }]).x, s.x);
  assert.deepEqual(loadState({ ...JSON.parse(JSON.stringify(s)), x: { 'm06-bau': { t: 'x', d: { lager: { dosen: 'viel', böse: 1 }, st: { grill: { lv: 9 } }, von: 'x' } } } }).x, { 'm06-bau': { t: {}, d: { lager: {}, st: { grill: { lv: 3, top: 3, t: 0 } }, von: {} } } });
  // Titel als sync-Feld in der Rangliste
  assert.deepEqual(clean('sync', { ...SYNC, x: { m06titel: 1, fremd: 2 } }).x, { m06titel: 1 });
  assert.equal('x' in clean('sync', { ...SYNC, x: { m06titel: 7 } }), false);
  const mitTitel = merge(s, [{ time: 300, msg: await Msg(sb, 'sync', { ...SYNC, nickname: 'BTC', x: { m06titel: 1 } }, t0 + 5 * TAG - 1000) }]);
  const zeile = toAppState(mitTitel, Date.now(), { id: sa.id }).leaderboard.find(p => p.nickname === 'BTC');
  setClock(new Date('2027-06-10T12:00'));
  assert.deepEqual(EXT.board().map(f => f(zeile)).filter(Boolean), ['Bauleiter']);
  assert.deepEqual(EXT.board().map(f => f({ x: { m06titel: 2 } })).filter(Boolean), ['Handlanger']);
  assert.deepEqual(EXT.board().map(f => f({})).filter(Boolean), []);
  // Gleichstand: kein Bauleiter. Einer allein: Bauleiter.
  assert.deepEqual(B.rang({ von: { a: 5, b: 5 } }).map(r => r.titel), ['Handlanger', 'Handlanger']);
  assert.deepEqual(B.rang({ von: { a: 5 } }).map(r => r.titel), ['Bauleiter']);
  assert.deepEqual(B.rang({ von: {} }), []);
  // die GitHub Action (tools/online-sync.mjs) führt die Art zusammen
  const dir = mkdtempSync(join(tmpdir(), 'm06-')), statePath = join(dir, 'state.json'), seedPath = join(dir, 'seed.json');
  const line = (msg, time) => JSON.stringify({ id: `x${time}`, time, event: 'message', topic: 't', message: JSON.stringify(msg) });
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(msgs.map((m, i) => line(m, 1000 + i)).join('\n'));
  try {
    await writeFile(seedPath, '{}');
    assert.equal((await runSync({ statePath, seedPath, bus: 'https://bus.test', topic: 'ruether-go-test-unit' })).changed, true);
    assert.deepEqual(JSON.parse(await readFile(statePath, 'utf8')).x['m06-bau'].d, F);
    assert.equal((await runSync({ statePath, seedPath, bus: 'https://bus.test', topic: 'ruether-go-test-unit' })).changed, false);
  } finally { globalThis.fetch = realFetch; }
});

test('Online im Spiel: abliefern, mit dem Material des anderen bauen, Pflege, Titel; kommt nichts an, bleibt das Material bei mir', async () => {
  const sa = await signerFromJwk(await newKeyJwk()), sb = await signerFromJwk(await newKeyJwk()), jetzt = Date.now();
  let welt = merge(emptyState(), [{ msg: await makeMessage(sa, 'sync', SYNC, jetzt - 9000) }, { msg: await makeMessage(sb, 'sync', { ...SYNC, nickname: '<b>BTC</b>' }, jetzt - 9000) }]);
  let geladen = false, netz = true, n = 0;
  const online = { live: true, ext: k => (geladen ? structuredClone(extSlot(welt, k) ?? {}) : null), players: () => Object.entries(welt.players).map(([id, p]) => ({ id, nickname: p.nickname, me: id === sa.id, t: p.t })),
    sendExt: async (k, d) => { const c = netz && clean(k, d); if (!c) return null; welt = merge(welt, [{ msg: await makeMessage(sa, k, c, Date.now() + ++n) }]); return {}; }, postEvent: () => {} };
  const save = fresh(), log = env(save, { online }); at('2027-06-16T12:00');
  fertig(save, 'm06-woche1');
  J.emit('stop', { id: 's' }); J.emit('catch', { id: 'christian', rarity: 'legendaer' }); // 1 Dose, 6 Kohle, seltenes Teil pavillon2
  assert.deepEqual(api().state.lager, { dosen: 1, kohle: 6, pavillon2: 1 });
  // noch kein Stand geladen: nichts geht verloren
  assert.deepEqual(await SYS.bauen(api(), 'grill'), { ok: false, grund: 'Die Schanze lädt noch.' });
  assert.ok(html(api()).includes('Die Schanze lädt noch.'));
  geladen = true;
  // kein Netz: das Material bleibt im eigenen Lager
  netz = false;
  assert.equal(await SYS.abliefern(api()), false);
  assert.deepEqual([api().state.lager, api().state.beitrag], [{ dosen: 1, kohle: 6, pavillon2: 1 }, 0]);
  netz = true;
  assert.equal(await SYS.abliefern(api()), true);
  assert.deepEqual([api().state.lager, api().state.beitrag, extSlot(welt, 'm06-bau').lager], [{}, 17, { dosen: 1, kohle: 6, pavillon2: 1 }]);
  assert.equal(await SYS.abliefern(api()), false, 'leeres Lager: nichts zu senden');
  assert.deepEqual(SYS.sync(api()), { m06titel: 1 }, 'allein vorn: Bauleiter');
  // BTC liefert mehr: Jetzt reicht es für den Grill, und BTC ist Bauleiter
  welt = merge(welt, [{ msg: await makeMessage(sb, 'm06-bau', clean('m06-bau', { m: { dosen: 30, holz: 30 } }), Date.now() + 50) }]);
  assert.deepEqual([SYS.sync(api()), J.syncFields()], [{ m06titel: 2 }, { m06titel: 2 }]);
  const r = await SYS.bauen(api(), 'grill');
  assert.deepEqual([r.ok, r.stufe, extSlot(welt, 'm06-bau').st.grill.lv], [true, 1, 1]);
  const h = html(api());
  assert.ok(h.includes('&lt;b&gt;BTC&lt;/b&gt;') && !h.includes('<b>BTC</b>'), 'Spielernamen werden entschärft');
  assert.ok(h.includes('Bauleiter') && h.includes('Handlanger') && h.includes('Zeltheringe von der Mosel'));
  // Pflege geht als Nachricht raus, sobald sie fällig ist
  welt.x['m06-bau'].d.st.grill.t = Date.now() - 20 * H;
  J.emit('catch', { id: 'ramona', rarity: 'normal' }); await bis(() => log.includes('toast:Rost geschrubbt.'));
  assert.ok(log.includes('toast:Rost geschrubbt.'));
  assert.ok(Date.now() - extSlot(welt, 'm06-bau').st.grill.t < 5000);
  assert.equal(api().state.beitrag, 20);
  setClock(null);
});
