// August 2027: der Einstieg in die offene Welt. Sperre der Abreise am Startpunkt, Rennen zu zweit von beiden Seiten der Lobby, Kartenbilder,
// die vor der Landung da sein müssen, Verdrahtung in js/app.js (braucht das DOM und läuft hier nicht).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

// Kleines Ersatz-DOM wie in test/lobby.test.mjs
const fakeEl = () => {
  const cls = new Set(), kids = new Map(), hoerer = {};
  const e = { innerHTML: '', textContent: '', value: '', disabled: false, dataset: {}, style: {}, scrollTop: 0, children: [],
    classList: { add: c => cls.add(c), remove: c => cls.delete(c), toggle: (c, on) => { const v = on ?? !cls.has(c); if (v) cls.add(c); else cls.delete(c); return v; }, contains: c => cls.has(c) },
    querySelector: s => { if (!kids.has(s)) kids.set(s, fakeEl()); return kids.get(s); }, querySelectorAll: () => [], addEventListener: (t, f) => { (hoerer[t] ||= []).push(f); }, setAttribute() {}, appendChild() {}, append() {}, remove() {},
    klick(c, data = {}) { const b = { disabled: false, dataset: data, classList: { contains: x => x === c } }; for (const f of hoerer.click || []) f({ target: { closest: () => b } }); } };
  return e;
};
globalThis.document = { createElement: () => fakeEl(), getElementById: () => fakeEl(), querySelector: () => fakeEl(), querySelectorAll: () => [], addEventListener() {}, body: fakeEl(), hidden: false };
globalThis.location = { search: '?slot=1' };
const { createLobby } = await import('../../js/lobby.js');
const { EVENT_BY_ID } = await import('../../js/quest/advent-missions.js');
const I = await import('../../js/ibiza/index.js');
const J = await import('../../js/jahr/index.js');
const { setClock } = await import('../../js/clock.js');
const { lage } = await import('../../js/ibiza/uhr.js');
const { default: OUT, INTERIORS } = await import('../../js/quest/ibiza.js');

const at = s => setClock(new Date(s));
const app = readFileSync(new URL('../../js/app.js', import.meta.url), 'utf8');

test('Abreise: im August bis zum 30. zu und sagt, wann es heimgeht; ab 31.8. gelten ihre eigenen Bedingungen; außerhalb des Monats (Debug) ohne Datum', () => {
  const s = I.cleanStand(null), k = zu => I.kontext(s, lage(Date.UTC(2027, 7, 3, 9)), { env: { zu } }), offen = () => I.missionOffen('missionen-abreise-1', k(id => J.weltSperre(id)));
  const vorher = I.REG.starts.get('missionen-abreise-1').wenn.mission;
  at('2027-08-30T23:59'); assert.deepEqual([offen().ok, offen().grund], [false, 'Nach Hause geht es am 31.8. Bis dahin bleibt der Koffer unter dem Bett.']);
  for (const m of vorher) s.missionen[m] = { n: 1, done: true };
  assert.equal(offen().ok, false, 'auch wenn alles andere geschafft ist');
  for (let n = 2; n <= 4; n++) assert.ok(J.weltSperre(`missionen-abreise-${n}`));
  assert.equal(J.weltSperre('missionen-buffet'), null);
  for (const t of ['2027-08-31T00:00', '2027-09-03T23:59', '2026-12-22T12:00', '2027-09-10T12:00']) { at(t); assert.equal(offen().ok, true, t); }
  s.missionen = {}; at('2027-08-31T12:00'); assert.match(offen().grund, /Koffer bleibt noch leer/);
  // Hildegard schickt erst dann zum Packen, wenn man packen darf
  const H = I.REG.figuren.get('familie-hildegard'), nah = I.mitAnhang(H).nah.filter(n => /Zimmer 3102/.test(n.sagt));
  assert.equal(nah.length, 1);
  for (const m of vorher) s.missionen[m] = { n: 1, done: true };
  at('2027-08-30T12:00'); assert.equal(I.gilt(nah[0].wenn, k(id => J.weltSperre(id))), false);
  at('2027-08-31T12:00'); assert.equal(I.gilt(nah[0].wenn, k(id => J.weltSperre(id))), true);
  setClock(null);
});

test('Kartenbilder: Die gröbste Stufe, auf die der Einstieg wartet, gibt es für die Außenkarte, jeden Raum und jede Mission der Welt', () => {
  const missionen = [...I.REG.starts.values()].map(s => EVENT_BY_ID[s.mission]);
  for (const m of [OUT, ...Object.values(INTERIORS), ...Object.values(I.FREI), ...missionen]) {
    const b = m.bake; if (!b) continue;
    const rows = (m.layouts || OUT.layouts)[0].map, L = b.levels - 1, S = (b.chunk << L) / 32;
    if (!m.layouts) { assert.ok(existsSync(new URL(`../../${b.dir}/base-${L}-0-0.webp`, import.meta.url)), b.dir); continue; }
    for (let y = 0; y * S < rows.length; y++) for (let x = 0; x * S < rows[0].length; x++) assert.ok(existsSync(new URL(`../../${b.dir}/base-${L}-${x}-${y}.webp`, import.meta.url)), `${m.id}: ${b.dir}/base-${L}-${x}-${y}`);
  }
});

test('Rennen zu zweit über den lokalen Weg: Gastgeber kommt aus der Welt, der Gast über das Profil und lädt sie nach; beide starten dieselbe Strecke', async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const until = async (f, was) => { for (let i = 0; i < 200 && !f(); i++) await sleep(20); assert.ok(f(), was); };
  const box = ['christian', 'viktor'].map((id, i) => ({ uid: `u${i}`, id, rarity: 'normal', level: 3 }));
  const saveOf = nick => ({ profile: { nickname: nick, avatar: 'viktor' }, box, team: box.map(i => i.uid), trainerLevel: 1, seen: {} });
  // Die Welt des Gasts ist noch nicht geladen: Ihre Mission fehlt in EVENT_BY_ID. Beide Lobbys teilen sich im Test ein Modul, deshalb ist
  // sie weg, bis ladeMission sie zurückgibt; der Gastgeber hat seine Wahl schon.
  const rafting = EVENT_BY_ID['iw-rafting'], h = fakeEl(), g = fakeEl(), los = {}; let geladen = 0;
  const host = createLobby({ el: h, getSave: () => saveOf('Adolf'), persist() {}, onExit() {}, onStart: x => { los.host = x; } });
  const gast = createLobby({ el: g, getSave: () => saveOf('BTC'), persist() {}, onExit() {}, onStart: x => { los.gast = x; }, ladeMission: async () => { geladen++; await sleep(60); EVENT_BY_ID['iw-rafting'] = rafting; return true; } });
  const liste = el => el.querySelector('.mp-missions').innerHTML;
  try {
    host.open({ mode: 'race', missionId: 'iw-rafting' }); gast.open();
    h.klick('mp-host'); await sleep(30);
    delete EVENT_BY_ID['iw-rafting'];
    g.klick('mp-join');
    await until(() => geladen === 1, 'der Gast lädt die Welt');
    await until(() => /mp-mission on" data-id="iw-rafting"/.test(liste(g)), 'dann steht das Rennen bei ihm');
    await until(() => !g.querySelector('.mp-ready').disabled && !h.querySelector('.mp-ready').disabled, 'beide Teams gelten (Christian solo)');
    h.klick('mp-ready'); g.klick('mp-ready');
    await until(() => !h.querySelector('.mp-go').disabled, 'Gastgeber darf starten');
    h.klick('mp-go');
    await until(() => los.host && los.gast, 'beide starten');
    assert.deepEqual([los.host.mission.id, los.gast.mission.id, los.gast.seed, los.gast.setup], ['iw-rafting', 'iw-rafting', los.host.seed, los.host.setup]);
    assert.equal(geladen, 1);
  } finally { EVENT_BY_ID['iw-rafting'] = rafting; h.klick('mp-leave'); g.klick('mp-leave'); await sleep(40); }
  // über das Profil gibt es kein Missionsmenü der Welt, auch wenn sie geladen ist
  const p = fakeEl(), solo = createLobby({ el: p, getSave: () => saveOf('Adolf'), persist() {}, onExit() {} }), q = fakeEl(), zwei = createLobby({ el: q, getSave: () => saveOf('BTC'), persist() {}, onExit() {} });
  try {
    solo.open(); zwei.open(); p.klick('mp-host'); await sleep(30); q.klick('mp-join');
    await until(() => /Code \d/.test(p.querySelector('.mp-code-text').textContent) && p.querySelector('.mp-their-title').textContent === 'Team von BTC', 'verbunden');
    p.klick('mp-mode', { mode: 'race' }); await sleep(40);
    assert.match(liste(p), /data-id="/); assert.doesNotMatch(liste(p), /iw-/);
  } finally { p.klick('mp-leave'); q.klick('mp-leave'); await sleep(40); }
});

test('Verdrahtung: Die Welt lädt nur beim Hinfliegen (oder für den Gast), mit Anzeige und Meldung; zurück geht es zum Event-Screen', () => {
  const code = app.replace(/\/\/[^\n]*/g, '');
  assert.match(code, /if \(z\.welt\) return weltFlug\(z\);/);
  assert.match(code, /if \(ev\.kind === 'preview'\) return weltVerlassen\(\);/);
  assert.match(code, /if \(z\) jahr\.open\(z\.monat\); else show\('screen-map'\);/);
  assert.equal(code.match(/ibizaBereit\(\)/g).length, 2, 'in weltLaden und für den Gast der Lobby');
  assert.match(code, /ladeMission: \(\) => \(JAHR\.weltZiel\(\) \?/);
  for (const s of ['Kein Internet.', 'Noch mal', 'Das Netz ist langsam. Es lädt noch.', 'Kein Netz. Die Tür klemmt.']) assert.ok(app.includes(s), s);
  assert.equal((code.match(/await karteDa\(/g) || []).length, 4, 'vor der Landung, an jeder Tür, bei jeder Rückkehr und vor jeder Mission');
  // Werkzeuge der Entwickler-Vorschau gibt es nur mit ?debug=1
  assert.match(readFileSync(new URL('../../js/ibiza/ui.js', import.meta.url), 'utf8'), /globalThis\.__welt \? '<button data-a="test"/);
});
