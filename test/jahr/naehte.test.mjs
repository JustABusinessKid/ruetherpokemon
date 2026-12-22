// Nähte zwischen den zwei Hälften jedes Monats (A: missionen.js, B: welt.js) und zwischen den Monaten, nach dem Zusammenführen.
// Teil 1 prüft für alle Monate maschinell, dass jede Kennung, die eine Hälfte von der anderen erwartet, dort wirklich existiert:
// Missions-ids, Varianten in Belohnungen, Inventar-Namen, Termine, an denen etwas von einer Mission abhängt.
// Teil 2 prüft die Stellen, an denen beim Zusammenführen zwei Lösungen zu einer wurden oder eine Naht geschlossen wurde.
// Teil 3 hält fest, welche Blöcke in gemeinsamen Dateien über das Fundament hinausgehen, und dass sie keinen Monat beim Namen nennen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import * as J from '../../js/jahr/index.js';
import { setClock } from '../../js/clock.js';
import { EXT } from '../../js/ext.js';
import { RUETHERS, RUETHER_BY_ID } from '../../js/data.js';
import { emptySaveV3, catchReward } from '../../js/progress.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { MISSIONS, pickSetup } from '../../js/quest/missions.js';
import { soloTeam } from '../../js/xmas.js';
import { stunText, chipLabel } from '../../js/battle-ui.js';
import { NEWS } from '../../js/jahr/m01-wallstreet/b/aktien.js';
import { ARENA_DREIGESTIRN } from '../../js/jahr/m02-alaaf/missionen.js';
import { MODUL_MISSIONEN } from '../../js/jahr/m03-expo/b/plan.js';
import { anzahl, N as ALBUM, STUECKE as TROEDEL } from '../../js/jahr/m04-ostern/b/troedel.js';
import { STUECKE } from '../../js/jahr/m06-sommerfest/b/schanze.js';
import { FINALE as M06_FINALE, GEWITTER as M06_GEWITTER } from '../../js/jahr/m06-sommerfest/b/system.js';
import { MOTIVE } from '../../js/jahr/m09-mosel/b/postkarten.js';
import { WERKE, ART as NETZ_ART_B, FINALE as M11_FINALE } from '../../js/jahr/m11-blackout/b/system.js';
import { amNetz, NETZ_ART } from '../../js/jahr/m11-blackout/missionen.js';

const read = f => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const has = f => existsSync(new URL(`../../${f}`, import.meta.url));
const walk = d => (has(d) ? readdirSync(new URL(`../../${d}`, import.meta.url), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(`${d}/${e.name}`) : e.name.endsWith('.js') ? [`${d}/${e.name}`] : [])) : []);
const quelle = (m, seite) => [`js/jahr/${m.id}/${seite === 'a' ? 'missionen' : 'welt'}.js`, ...walk(`js/jahr/${m.id}/${seite}`)].map(read).join('\n');
const at = s => setClock(new Date(s));
const tagOf = s => String(s).slice(0, 10);
function fresh(nickname = 'Sebi') {
  const s = emptySaveV3();
  s.profile = { nickname, avatar: 'micha', token: 't' };
  for (const r of RUETHERS) catchReward(s, r.id, 'normal', 1);
  s.sats = 10_000;
  return s;
}
function env(save, extra = {}) {
  const log = [];
  J.setEnv({ getSave: () => save, persist: () => {}, toast: t => log.push(t), popup: async () => null, sfx: () => {}, haptic: () => {}, xp: () => {}, open: () => {}, back: () => {}, busy: () => false, online: null, pos: () => ({ lat: 51, lon: 7, real: true }), kurs: () => null, fx: { regen() {}, feuerwerk() {} }, ...extra });
  return log;
}
const OK = { result: 'success', reason: 'goal', score: 1, alarmFree: false };

// Die zehn gebauten Monate (der Dezember folgt in Welle 2 und ist hier noch der leere Stub: Für ihn laufen die Prüfungen leer durch)
const MONATE = J.MONATE;
const missionen = m => (m.a?.missions || []).map(q => q.id);
const termine = m => Object.assign({}, ...(m.a?.events || []).map(ev => Object.fromEntries(Object.entries(ev.missions).map(([id, d]) => [id, d.from || ev.from || m.from]))));
// alle Belohnungen einer A-Hälfte: einmalige der Missionen, Kapitel, Abschluss
const belohnungenA = m => (m.a?.events || []).flatMap(ev => [...Object.entries(ev.missions).map(([id, d]) => [id, d.once]), ...(ev.chapters || []).map(c => [`${ev.id}/${c.id}`, c.reward]), [`${ev.id}/final`, ev.final?.reward]]).filter(x => x[1]);
const kontext = (m, done) => ({ z: J.zeit(m), done, arena: () => ({ level: 1, mastered: false }), inv: () => 0, sys: null, kurs: null, fach: () => null });

// ====================================================================================================================================
// Teil 1: Verweise zwischen den Hälften, für alle Monate
// ====================================================================================================================================

test('Jeder Monat hat beide Hälften: Missionen mit Event von A, Welt von B (der Dezember kommt in Welle 2)', () => {
  const gebaut = MONATE.filter(m => missionen(m).length);
  assert.deepEqual(gebaut.map(m => m.id), ['m01-wallstreet', 'm02-alaaf', 'm03-expo', 'm04-ostern', 'm05-mai', 'm06-sommerfest', 'm07-splash', 'm09-mosel', 'm10-uptober', 'm11-blackout']);
  for (const m of gebaut) {
    assert.ok((m.a.events || []).length >= 1, `${m.id}: A hat ein Event`);
    assert.ok((m.b.arenas || []).length >= 1 && m.b.system && m.b.wrapped, `${m.id}: B hat Arena, System und Wrapped-Karte`);
    // jede Mission von A steht in genau einem Event (sonst wäre sie nicht spielbar)
    const imEvent = m.a.events.flatMap(ev => Object.keys(ev.missions));
    assert.deepEqual([...imEvent].sort(), missionen(m).sort(), `${m.id}: Missionen und Event-Einträge decken sich`);
    for (const ev of m.a.events) for (const c of ev.chapters || []) for (const id of c.missions) assert.ok(ev.missions[id], `${m.id}: Kapitel ${c.id} nennt ${id}`);
  }
});

test('Kennungen: Jede Kennung des Monats, die im Quelltext einer Hälfte steht, gibt es in dieser oder der anderen Hälfte (Missions-ids in welt.js, Arena-ids in missionen.js)', () => {
  for (const m of MONATE) {
    const k = m.id.slice(0, 3), a = m.a || {}, b = m.b || {};
    // was es wirklich gibt: Missionen, Events, Gegnertypen, Schauplätze, Fähigkeiten (A); Arenen, Bosse, Online-Arten (B)
    const idsA = new Set([...missionen(m), ...Object.keys(a.enemies || {}), ...Object.keys(a.themes || {}), ...Object.keys(a.abilities || {}), ...(a.events || []).map(e => e.id)]);
    const idsB = new Set([...(b.arenas || []).map(x => x.id), ...Object.keys(b.bosses || {}), ...Object.keys(b.online?.kinds || {})]);
    for (const seite of ['a', 'b']) {
      const s = quelle(m, seite);
      const genannt = [...new Set([...s.matchAll(new RegExp(`(['"\`])(${k}-[a-z0-9-]+)\\1`, 'g'))].map(x => x[2]))];
      // eine Kennung, die diese Hälfte selbst anlegt (id: '…', Schlüssel '…': oder Konstante), ist kein Verweis
      const eigen = id => new RegExp(`\\b(id|kind|ART|KIND)\\s*[:=]\\s*['"\`]${id}['"\`]`).test(s) || new RegExp(`['"\`]${id}['"\`]\\s*:`).test(s);
      const offen = genannt.filter(id => id !== m.id && !id.endsWith('-') && !idsA.has(id) && !idsB.has(id) && !eigen(id));
      assert.deepEqual(offen, [], `${m.id} Hälfte ${seite.toUpperCase()}: unbekannte Kennung(en) ${offen.join(', ')}`);
    }
    // jede Mission, nach der B mit done('…') fragt, gibt es bei A
    for (const [, id] of quelle(m, 'b').matchAll(/\bdone\(\s*['"]([^'"]+)['"]\s*\)/g)) assert.ok(missionen(m).includes(id), `${m.id}: welt.js fragt done('${id}'), die Mission gibt es nicht`);
    // dasselbe zur Laufzeit: jeder Erfolg, jede Sperre mit Bedingung fragt nur nach vorhandenen Missionen
    at(`${m.to}T12:00`);
    const gefragt = [], c = kontext(m, id => (gefragt.push(id), false));
    for (const e of b.achievements || []) { try { EXT.achievements().find(x => x.id === e.id); e.when?.(fresh(), c); } catch { /* braucht einen Stand: zählt nur, wonach gefragt wurde */ } }
    for (const sp of b.sperren || []) { try { sp.wenn?.(c); } catch { /* s. o. */ } }
    for (const id of gefragt) assert.ok(missionen(m).includes(id) || EVENT_BY_ID[id] || MISSIONS.some(q => q.id === id), `${m.id}: Bedingung fragt nach ${id}`);
  }
  setClock(null);
});

test('Varianten: Jede Variante in einer Belohnung von A legt B im selben Monat an; ein fest genannter Rüther darf sie tragen', () => {
  for (const m of MONATE) {
    const skins = new Map((m.b?.skins || []).map(s => [s.id, s]));
    for (const [wo, rw] of belohnungenA(m)) {
      const r = rw.ruether;
      if (!r?.skin) continue;
      assert.ok(skins.has(r.skin), `${m.id} ${wo}: Variante ${r.skin} fehlt in welt.js skins`);
      assert.equal(EXT.skins[r.skin]?.jahr, m.id, `${m.id} ${wo}: Variante ${r.skin} gehört dem Monat`);
      const only = skins.get(r.skin).only;
      if (only && RUETHER_BY_ID[r.id]) assert.ok(only.includes(r.id), `${m.id} ${wo}: ${r.id} darf ${r.skin} nicht tragen`);
    }
    // und jede Fähigkeit in einer Belohnung gibt es
    for (const [wo, rw] of belohnungenA(m)) if (rw.ability) assert.ok(m.a.abilities?.[rw.ability], `${m.id} ${wo}: Fähigkeit ${rw.ability}`);
  }
});

test('Inventar: Was A ins Inventar legt, liest jemand; was B aus dem Inventar nimmt, legt jemand hinein', () => {
  for (const m of MONATE) {
    const A = quelle(m, 'a'), B = quelle(m, 'b');
    const gibtA = new Set(belohnungenA(m).flatMap(([, rw]) => Object.keys(rw.give || {})));
    for (const k of gibtA) {
      const liestB = new RegExp(`['"\`]${k}['"\`]`).test(B), liestA = new RegExp(`\\binv\\(\\s*['"]${k}['"]\\s*\\)`).test(A);
      assert.ok(liestB || liestA, `${m.id}: A vergibt „${k}“, aber weder welt.js noch eine Skalierung von A kennt es`);
    }
    // B liest oder verbraucht: inv.get('x'), inv.take('x'), c.inv('x')
    const nimmt = new Set([...B.matchAll(/\binv\.(?:get|take)\(\s*['"]([\w-]+)['"]/g), ...B.matchAll(/\bc\.inv\(\s*['"]([\w-]+)['"]/g)].map(x => x[1]));
    const fremd = MONATE.flatMap(o => [...quelle(o, 'b').matchAll(new RegExp(`['"]${m.id}:([\\w-]+)['"]`, 'g'))].map(x => x[1])); // Geschenke anderer Monate: give: { '<monat>:<name>': n }
    for (const k of nimmt) {
      const legt = gibtA.has(k) || fremd.includes(k) || new RegExp(`\\binv\\.add\\(\\s*['"]${k}['"]`).test(B) || new RegExp(`give:\\s*\\{[^}]*\\b${k}\\b`).test(B);
      assert.ok(legt, `${m.id}: welt.js liest „${k}“ aus dem Inventar, aber niemand legt es hinein`);
    }
  }
  // die Namen aus der Tabelle „Feste Kennungen“, soweit A sie vergibt
  const gibt = id => [...new Set(belohnungenA(J.monat(id)).flatMap(([, rw]) => Object.keys(rw.give || {})))].sort();
  assert.deepEqual([gibt('m04-ostern'), gibt('m06-sommerfest'), gibt('m07-splash'), gibt('m09-mosel'), gibt('m10-uptober'), gibt('m11-blackout')],
    [['troedel'], ['bauplan', 'material'], ['bombe', 'schirm'], ['postkarte'], ['geisterfalle'], ['batterie']]);
});

test('Termine: Ein Erfolg, der an einer Mission hängt und erst später sichtbar wird, erscheint genau am Termin dieser Mission', () => {
  for (const m of MONATE.filter(x => missionen(x).length)) {
    const T = termine(m), [y, mo, d0] = m.from.split('-').map(Number), ende = new Date(`${m.to}T12:00`), erster = {};
    for (let t = new Date(y, mo - 1, d0, 12); t <= ende; t.setDate(t.getDate() + 1)) {
      setClock(new Date(t));
      const tag = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
      for (const e of m.b.achievements || []) erster[e.id] ??= tag;
    }
    at(`${m.to}T12:00`);
    for (const e of m.b.achievements || []) {
      const gefragt = []; try { e.when(fresh(), kontext(m, id => (gefragt.push(id), false))); } catch { /* braucht einen Stand */ }
      const meine = gefragt.filter(id => T[id]);
      if (!meine.length || erster[e.id] === m.from) continue; // ab Monatsstart sichtbar: Regel des Fundaments
      const frueh = meine.map(id => tagOf(T[id])).sort()[0];
      assert.equal(erster[e.id], frueh, `${m.id}: Erfolg ${e.id} erscheint am ${erster[e.id]}, die Mission ${meine.join(', ')} am ${frueh}`);
    }
  }
  setClock(null);
});

test('Termine und Tabellen, die B aus den Missionen von A abgeschrieben hat, stimmen mit A überein (m01, m02, m03, m05, m06, m09, m10, m11)', () => {
  const T = id => termine(J.monat(id)), ev = (id, e) => J.monat(id).a.events.find(x => x.id === e), name = id => EVENT_BY_ID[id].name;
  // m01: an jedem Missionstag (Kapitel) steht ein Kurssprung um Mitternacht in den Nachrichten der Rüther-Aktien
  const tage01 = [...new Set(Object.values(T('m01-wallstreet')).map(tagOf))].sort();
  assert.deepEqual(tage01, ['2027-01-07', '2027-01-14', '2027-01-21', '2027-01-28']);
  for (const tag of tage01) assert.ok(NEWS.some(n => n.am === `${tag}T00:00`), `m01: kein Kurssprung am Missionstag ${tag}`);
  // m02: Arena des Dreigestirns, Teilfenster und Tage
  const m02 = J.monat('m02-alaaf'), alter = m02.b.arenas.find(x => x.id === ARENA_DREIGESTIRN);
  assert.ok(alter, 'm02: A erwartet die Arena des Dreigestirns unter dieser Kennung');
  assert.deepEqual([m02.b.teile[alter.teil][1], m02.b.teile.zingst, m02.b.tage.rosenmontag], [ev('m02-alaaf', 'm02-karneval').to, [ev('m02-alaaf', 'm02-zingst').from, ev('m02-alaaf', 'm02-zingst').to], T('m02-alaaf')['m02-zoch']]);
  // m03: ein Modul bei B = ein Kapitel bei A
  assert.deepEqual(MODUL_MISSIONEN, ev('m03-expo', 'm03-kurs').chapters.map(c => c.missions));
  assert.deepEqual(Object.values(J.monat('m03-expo').b.teile).map(f => f[0]), ev('m03-expo', 'm03-kurs').chapters.map(c => c.missions.map(id => T('m03-expo')[id]).sort()[0]), 'm03: jedes Modul beginnt mit seiner ersten Mission');
  // m05: die Tage von B sind die Termine der Missionen von A
  const t05 = J.monat('m05-mai').b.tage, a05 = T('m05-mai');
  assert.deepEqual([t05.tagderarbeit, t05.vatertag, t05.muttertag, t05.pfingsten, t05.herrentag], [a05['m05-maibaum'], a05['m05-panne'], a05['m05-muttertag'], a05['m05-rennen'], a05['m05-herrentag']]);
  // m06: jedes Stück der Schanze hängt an der Wochen-Mission, deren Belohnung es beim Namen nennt, mit ihrem Termin und ihrem Namen
  const a06 = T('m06-sommerfest'), once06 = ev('m06-sommerfest', 'm06-sommerfest').missions;
  for (const [k, s] of Object.entries(STUECKE)) {
    assert.deepEqual([s.ab, s.auftrag], [a06[s.mission], name(s.mission)], `m06: Stück ${k}`);
    assert.ok(once06[s.mission].once.names.bauplan.includes(s.name), `m06: der Bauplan von ${s.mission} nennt „${s.name}“`);
  }
  assert.deepEqual(Object.values(once06).reduce((n, d) => n + (d.once?.give?.bauplan || 0), 0), Object.keys(STUECKE).length, 'm06: so viele Baupläne wie Stücke');
  assert.ok(a06[M06_FINALE] && a06[M06_GEWITTER], 'm06: Finale und Gewitter heißen bei A wie bei B');
  // m09: acht Missions-Motive, je Mission eins
  assert.deepEqual(MOTIVE.filter(x => x.mission).map(x => x.mission).sort(), missionen(J.monat('m09-mosel')).sort());
  // m10: die zwei Events von A sind die zwei Teilfenster von B
  const m10 = J.monat('m10-uptober');
  assert.deepEqual([m10.b.teile.uptober, m10.b.teile.halloween], [[ev('m10-uptober', 'm10-uptober').from, ev('m10-uptober', 'm10-uptober').to], [ev('m10-uptober', 'm10-halloween').from, ev('m10-uptober', 'm10-halloween').to]]);
  // m11: sieben Werke in derselben Reihenfolge, mit denselben Terminen; der Merker im Netz ist die Kennung ohne Vorsatz
  const a11 = T('m11-blackout');
  assert.deepEqual(WERKE.map(w => w.mission), ev('m11-blackout', 'm11-blackout').chapters[0].missions);
  for (const w of WERKE) assert.deepEqual([w.ab, w.k], [a11[w.mission], w.mission.replace('m11-werk-', '')], `m11: ${w.mission}`);
  assert.deepEqual([NETZ_ART, M11_FINALE in a11], [NETZ_ART_B, true]);
});

// ====================================================================================================================================
// Teil 2: geschlossene Nähte und zusammengelegte Lösungen
// ====================================================================================================================================

test('Stand lesen, ohne ihn anzulegen: eine Form (api.peek); api.stand und lesen() gibt es nicht mehr', () => {
  const kern = read('js/jahr/kern.js');
  assert.equal(J.lesen, undefined);
  for (const m of MONATE) {
    const save = fresh(); env(save); at(`${m.to}T12:00`);
    const api = J.apiFor(m);
    assert.deepEqual(['stand' in api, api.peek(), save.jahr?.[m.id]], [false, null, undefined], `${m.id}: peek legt nichts an`);
    api.inv.add('probe', 2);
    assert.deepEqual([api.peek().inv, api.peek().sys === save.jahr[m.id].sys], [{ probe: 2 }, true]);
  }
  assert.equal(kern.match(/peek: \(\) =>/g).length, 1);
  for (const m of MONATE) assert.doesNotMatch(quelle(m, 'b').replace(/\/\/[^\n]*/g, ''), /\bapi\.stand\b|\blesen\(/, `${m.id}: nutzt die eine Form`);
  setClock(null);
});

// Lobby ohne DOM laden (wie test/lobby.test.mjs: die Datei greift beim Laden auf document und location zu)
function fakeEl() {
  const kids = new Map();
  return { classList: { toggle() {}, add() {}, remove() {}, contains: () => false }, style: {}, dataset: {}, children: [], firstChild: null,
    querySelector: sel => (kids.has(sel) ? kids.get(sel) : kids.set(sel, fakeEl()).get(sel)), querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, appendChild() {}, remove() {}, setAttribute() {}, focus() {} };
}
globalThis.document ??= { getElementById: () => fakeEl(), querySelector: () => fakeEl(), createElement: () => fakeEl(), addEventListener() {}, hidden: false };
globalThis.location ??= { search: '?slot=1' };
const { cleanStart, raceExtra } = await import('../../js/lobby.js');

test('Quest-Rennen zweier Spieler mit Event-Missionen: eine Form (race: { from, to }) für Bollerwagen-Rennen, Tretboot-Rennen und Kanutour', () => {
  const RENNEN = { 'm05-rennen': ['2027-05-16', '2027-05-31'], 'm07-tretboot': ['2027-07-25', '2027-07-31'], 'm09-kanu': ['2027-09-22', '2027-09-30'] };
  assert.deepEqual(Object.values(EVENT_BY_ID).filter(q => q?.race).map(q => q.id).sort(), Object.keys(RENNEN), 'genau diese drei stehen im Quest-Rennen');
  assert.equal([...Object.values(EVENT_BY_ID), ...MISSIONS].some(q => q && 'lobby' in q), false, 'die zweite Form (lobby: [von, bis]) gibt es nicht mehr');
  const pick = id => ({ uid: `u-${id}`, id, rarity: 'selten', level: 5, loadout: null }), tag = (s, d) => { const [y, m, t] = s.split('-').map(Number); return new Date(y, m - 1, t + d, 12); };
  for (const [id, [von, bis]] of Object.entries(RENNEN)) {
    const q = EVENT_BY_ID[id], hit = J.findMission(id), monat = hit.m;
    assert.deepEqual(q.race, { from: von, to: bis }, id);
    assert.deepEqual([von, bis], [tagOf(hit.def.from), hit.ev.to || monat.to], `${id}: vom Termin der Mission bis zum Ende ihres Events`);
    const msg = mode => ({ t: 'start', mode, missionId: id, setup: pickSetup(q, () => 0.3), seed: 5, teams: { host: [pick('christian')], guest: [pick('viktor')] }, names: { host: { name: 'Adolf', avatar: 'micha' }, guest: { name: 'BTC', avatar: 'christian' } } });
    for (const [wann, da] of [[tag(von, -1), false], [tag(von, 0), true], [tag(bis, 0), true], [tag(bis, 1), false]]) {
      setClock(wann);
      assert.deepEqual(raceExtra().map(x => x.id), da ? [id] : [], `${id} am ${wann.toDateString()}`);
      assert.equal(cleanStart(msg('race'))?.mission?.id ?? null, da ? id : null, `${id}: Start beim Gast am ${wann.toDateString()}`);
      assert.equal(cleanStart(msg('coop')), null, `${id}: nie im Koop`);
    }
    // gebucht wird im Rennen wie im Event-Screen: der erste Erfolg zahlt voll und zählt für Kapitel und Abschluss
    setClock(tag(von, 0));
    const save = fresh(); env(save);
    for (const n of hit.def.needs || []) J.finishMission(save, n, OK);
    const s0 = save.sats, r = J.finishMission(save, id, { ...OK, timeMs: 40_000 });
    assert.deepEqual([r.first, save.sats - s0 >= hit.def.sats, save.questLog[id].done], [true, true, true], `${id}: Erstbelohnung`);
  }
  const app = read('js/app.js'), lobby = read('js/lobby.js');
  assert.match(app, /function endTogetherQuest[\s\S]{0,700}const jr = JAHR\.finishMission\(save, t\.mission\.id, summary\);[\s\S]{0,400}const reward = jr \? jr\.reward : questResult\(/);
  assert.equal(lobby.match(/export const raceExtra/g).length, 1);
  assert.doesNotMatch(lobby.replace(/\/\/[^\n]*/g, ''), /m\d\d-|lobbyTag|\.lobby\b/, 'die Lobby nennt keinen Monat und kennt nur race');
  setClock(null);
});

test('m01: „Unlimited Credits“ hängt an der Kartensperre, wie A sie meldet (summary.cost), nicht an jedem Erwischtwerden', () => {
  const m = J.monat('m01-wallstreet'), fifth = EVENT_BY_ID['m01-fifth'];
  const wachen = fifth.layouts.flatMap(l => l.variants).flatMap(v => v.enemies);
  assert.ok(wachen.some(e => e.type === 'christian' && e.cost > 0) && wachen.every(e => (e.type === 'christian') === !!e.cost), 'nur Christian sperrt die Karte, und nur das kostet Sats');
  at('2027-01-08T12:00');
  const save = fresh(); env(save); J.tick();
  const sys = () => save.jahr[m.id].sys;
  J.emit('quest', { id: 'm01-fifth', result: 'success', first: true, summary: { result: 'success', cost: 400, caught: 1 } });
  assert.equal(!!sys().credits, false, 'mit Kartensperre nicht');
  J.emit('quest', { id: 'm01-fifth', result: 'fail', first: false, summary: { result: 'fail' } });
  assert.equal(!!sys().credits, false, 'gescheitert nicht');
  J.emit('quest', { id: 'm01-fifth', result: 'success', first: false, summary: { result: 'success', cost: 0, caught: 3 } });
  assert.equal(sys().credits, true, 'vom Detektiv erwischt ist keine Kartensperre');
  assert.deepEqual(J.checkAchievements(save, 1).map(x => x.id), ['m01-credits']);
  setClock(null);
});

test('m02: Der Plan nennt zwei legendäre Jecken (Preis der Arena, „Karneval komplett“); beide gibt es genau einmal, in jeder Reihenfolge', () => {
  const m = J.monat('m02-alaaf'), ev = m.a.events.find(e => e.id === 'm02-karneval'), arena = { id: ARENA_DREIGESTIRN, jahr: m.id, name: 'Alter Markt' };
  const gruende = save => (save.jahr?.[m.id]?.picks || []).map(p => `${p.why}:${p.rarity}:${p.skin}`).sort();
  at('2027-02-09T12:00');
  // erst die Arena, dann die Missionen
  let save = fresh(); env(save);
  save.arenaLevels[ARENA_DREIGESTIRN] = 2; J.arenaWon(save, arena, { level: 1, mastered: false, first: true });
  assert.deepEqual(gruende(save), ['Dreigestirn gestürzt:legendaer:jeck']);
  for (const id of Object.keys(ev.missions)) J.finishMission(save, id, OK);
  assert.deepEqual(gruende(save), ['Dreigestirn gestürzt:legendaer:jeck', 'Karneval:legendaer:jeck']);
  // erst die Missionen, dann die Arena; weitere Siege und Wiederholungen bringen nichts mehr
  save = fresh(); env(save);
  for (const id of Object.keys(ev.missions)) J.finishMission(save, id, OK);
  assert.deepEqual(gruende(save), []);
  save.arenaLevels[ARENA_DREIGESTIRN] = 2; J.arenaWon(save, arena, { level: 1, mastered: false, first: true });
  J.arenaWon(save, arena, { level: 2, mastered: false, first: true }); J.finishMission(save, 'm02-nubbel', OK);
  assert.deepEqual(gruende(save), ['Dreigestirn gestürzt:legendaer:jeck', 'Karneval:legendaer:jeck']);
  setClock(null);
});

test('m04 und m05: Trödelstücke der Missionen und Michas PS3 vom Mai-Geburtstag landen im Trödelalbum', () => {
  const m04 = J.monat('m04-ostern'), m05 = J.monat('m05-mai');
  // zwölf Stücke aus den sieben Missionen, das Album hat 24: die andere Hälfte kommt von den Sperrmüllhaufen (B)
  const ausMissionen = belohnungenA(m04).reduce((n, [, rw]) => n + (rw.give?.troedel || 0), 0);
  assert.deepEqual([ausMissionen, ALBUM], [12, 24]);
  at('2027-04-28T12:00');
  let save = fresh(); env(save);
  for (const ev of m04.a.events) for (const id of Object.keys(ev.missions)) J.finishMission(save, id, OK);
  assert.equal(save.jahr[m04.id].inv.troedel, 12);
  J.tick();
  assert.deepEqual([save.jahr[m04.id].inv.troedel, anzahl(save.jahr[m04.id].sys)], [0, 12], 'der Sekundentakt von B klebt sie ein');
  // Mai-Geburtstag: das Geschenk von Micha geht ins Inventar des April und von dort ins Album, auch nach dem April-Fenster
  save = fresh('Adolf'); const log = env(save);
  at('2027-05-29T09:00');
  const feier = J.gebFeiern(save);
  assert.deepEqual(feier.geschenke.find(g => g.von === 'micha').lines, ['+1 Trödelstück: PS3']);
  assert.deepEqual([save.jahr[m04.id].inv, save.jahr[m05.id].inv.troedel], [{ troedel: 1 }, undefined]);
  J.tick();
  assert.deepEqual([save.jahr[m04.id].inv.troedel, anzahl(save.jahr[m04.id].sys)], [0, 1]);
  assert.ok(log.some(t => /^Trödel: /.test(t)), 'mit Meldung, welches Stück es geworden ist');
  // der Baustein dahinter (js/jahr/kern.js applyReward): '<monat>:<name>' legt ins Inventar eines anderen, begonnenen Monats; sonst ins eigene
  save = fresh(); env(save);
  assert.deepEqual(J.applyReward(save, m05, { give: { 'm04-ostern:troedel': 2, 'm77-gibtsnicht:kram': 3, eigen: 1, '<böse>': 5 }, names: { 'm04-ostern:troedel': 'Trödel' } }), ['+2 Trödel', '+3 kram', '+1 eigen']);
  assert.deepEqual([save.jahr[m04.id].inv, save.jahr[m05.id].inv], [{ troedel: 2 }, { kram: 3, eigen: 1 }]);
  at('2027-03-20T12:00'); // vor Karfreitag gibt es das Album noch nicht: nichts landet vor dem Start im Inventar des April
  save = fresh(); env(save);
  J.applyReward(save, m05, { give: { 'm04-ostern:troedel': 1 } });
  assert.deepEqual([save.jahr[m04.id], save.jahr[m05.id].inv], [undefined, { troedel: 1 }]);
  setClock(null);
});

test('m09: Blanko-Postkarten aus den Missionen decken höchstens die Hälfte der Fang-Motive; ohne Fänge wird das Album nicht voll', () => {
  const m = J.monat('m09-mosel');
  const blanko = belohnungenA(m).reduce((n, [, rw]) => n + (rw.give?.postkarte || 0), 0), fang = MOTIVE.filter(x => !x.mission).length;
  assert.deepEqual([blanko, fang, MOTIVE.length], [11, 22, 30]);
  assert.ok(blanko * 2 <= fang, 'mindestens die Hälfte der Fang-Motive bleibt dem Fangen');
  // alle Missionen geschafft, alle Blanko-Karten eingeklebt: es fehlen elf Motive
  at('2027-09-29T12:00');
  const save = fresh(); env(save);
  for (const id of Object.keys(m.a.events[0].missions)) J.finishMission(save, id, OK);
  assert.equal(save.jahr[m.id].inv.postkarte, 11);
  assert.ok(belohnungenA(m).every(([, rw]) => !rw.give?.postkarte || /^Blanko-Postkarten?$/.test(rw.names.postkarte)), 'A nennt sie, wie B sie deutet');
  setClock(null);
});

test('m11: „Licht an“ öffnet, wenn alle sieben Stadtteile am Netz sind (eigene Werke, gemeinsamer Stand von B oder Online-Fach); der Grubenlampen-Rüther kommt genau einmal', () => {
  const m = J.monat('m11-blackout'), ev = m.a.events[0], zu = save => J.missionState(save, m, ev, M11_FINALE);
  const picks = save => (save.jahr?.[m.id]?.picks || []).filter(p => p.skin === 'grubenlampe');
  assert.equal(ev.missions[M11_FINALE].wenn, amNetz);
  assert.equal(ev.chapters.some(c => c.reward?.ruether?.skin === 'grubenlampe') || !!ev.final, false, 'A vergibt ihn nicht (noch einmal)');
  at('2027-11-27T12:00');
  // (1) ohne Online-Welt: die eigenen sieben Werke
  let save = fresh(); env(save);
  assert.equal(zu(save), 'locked');
  WERKE.forEach((w, i) => { J.finishMission(save, w.mission, OK); assert.equal(zu(save), i === 6 ? 'open' : 'locked', `nach ${i + 1} eigenen Werken`); });
  assert.deepEqual(picks(save), [], 'die Mission selbst vergibt ihn nicht');
  J.tick(); J.tick(); J.tick();
  assert.deepEqual(picks(save).map(p => [p.rarity, p.why]), [['legendaer', 'Alle sieben Stadtteile am Netz']], 'B vergibt ihn, einmal');
  // (2) der andere Spieler hat vier Werke geschafft (Online-Fach), ich drei: offen für beide
  const fach = Object.fromEntries(WERKE.slice(0, 4).map(w => [w.k, { von: 'btc', t: 1 }]));
  const online = { live: false, ext: kind => (kind === NETZ_ART_B ? fach : null), players: () => [{ id: 'btc', nickname: 'BTC' }], sendExt: () => Promise.resolve({}), postEvent() {} };
  save = fresh(); env(save, { online });
  for (const w of WERKE.slice(4, 6)) J.finishMission(save, w.mission, OK);
  assert.equal(zu(save), 'locked', 'sechs von sieben');
  J.finishMission(save, WERKE[6].mission, OK);
  assert.equal(zu(save), 'open');
  J.tick(); J.tick();
  assert.deepEqual([Object.keys(save.jahr[m.id].sys.netz).length, picks(save).length], [7, 1]);
  // (3) danach ohne Verbindung: der gemeinsame Stand steht im Spielstand (sys.netz von B), das Finale bleibt offen
  env(save);
  assert.equal(zu(save), 'open');
  // (4) alle sieben vom anderen Spieler: offen, ohne eine eigene Mission
  save = fresh(); env(save, { online: { ...online, ext: kind => (kind === NETZ_ART_B ? Object.fromEntries(WERKE.map(w => [w.k, { von: 'btc', t: 1 }])) : null) } });
  assert.equal(zu(save), 'open');
  J.tick(); J.tick();
  assert.equal(picks(save).length, 1, 'auch dann gibt es den Rüther, einmal');
  // Batterien: A vergibt sie, B verbraucht sie, A liest sie für die Taschenlampe in den Missionen
  const batt = belohnungenA(m).reduce((n, [, rw]) => n + (rw.give?.batterie || 0), 0);
  assert.equal(batt, 12);
  save = fresh(); env(save);
  const ohne = J.missionFor(save, 'm11-werk-mitte').light;
  J.apiFor(m).inv.add('batterie', 1);
  assert.notDeepEqual(J.missionFor(save, 'm11-werk-mitte').light, ohne, 'mit Batterie im Inventar des Monats spielt die Mission mit der Taschenlampe');
  setClock(null);
});

test('Bausteine der Zusammenführung im Kern: Mission mit wenn(c), gesetzte Rüther beim Start (team.lead), Betäubung mit eigener Animation', () => {
  // Mission mit Zusatzbedingung: ohne wenn wie bisher (alle anderen Missionen haben keins)
  const mitWenn = MONATE.flatMap(m => (m.a?.events || []).flatMap(ev => Object.entries(ev.missions).filter(([, d]) => d.wenn).map(([id]) => id)));
  assert.deepEqual(mitWenn, [M11_FINALE]);
  // team.lead: die Gesetzten stehen vorn, stärkstes eigenes Exemplar, sonst Leih-Exemplar; die Team-Wahl zeigt sie nicht und zählt sie mit
  const m01 = J.monat('m01-wallstreet'), def = m01.a.events[0].missions['m01-meeting'];
  assert.deepEqual(def.team.lead, ['christian']);
  const save = fresh(), stark = { uid: 'c-stark', id: 'christian', rarity: 'legendaer', level: 30, caughtAt: 1 }, micha = save.box.find(i => i.id === 'micha');
  save.box.push(stark);
  const solo = r => soloTeam(save, r);
  assert.deepEqual(J.teamMitLead(def, [micha], solo).map(i => i.uid), ['c-stark', micha.uid]);
  assert.deepEqual(J.teamMitLead(def, [], solo).map(i => i.uid), ['c-stark'], 'allein mit dem Gesetzten geht auch (min zählt das ganze Team)');
  save.box = save.box.filter(i => i.id !== 'christian');
  const leih = J.teamMitLead(def, [micha], solo);
  assert.deepEqual([leih.length, leih[0].id, save.box.some(i => i.uid === leih[0].uid)], [2, 'christian', false], 'ohne eigenen Christian ein Leih-Exemplar');
  const regel = J.teamRule(def);
  assert.deepEqual([regel.lead, regel.min, regel.max, regel.exclude.includes('christian'), regel.fixed], [['christian'], 0, 1, true, null]);
  const ohneLead = m01.a.events[0].missions['m01-fifth'];
  assert.deepEqual(J.teamMitLead(ohneLead, [micha], solo), [micha], 'ohne lead genau die Gewählten');
  assert.match(read('js/app.js'), /onStart\(id, uids\) \{[^\n]*JAHR\.teamMitLead\(eventPick\.def, insts, r => soloTeam\(save, r\)\)/, 'die Team-Wahl startet damit');
  // Betäubung: bekannte fx behalten ihren Text, Attacken mit show zeigen „betäubt“, nur der Rest (Michas Firmware-Update) den PS3-Balken
  assert.deepEqual([stunText({ fx: 'wild' }), stunText({ fx: 'phone' }), stunText({ fx: 'firmware' }), stunText({ show: { src: 'x' } }), stunText({}), stunText(null)], ['sprachlos', 'am Telefon', null, 'betäubt', null, null]);
  const betaeuber = MONATE.flatMap(m => Object.values(m.b?.bosses || {})).flatMap(b => [b.fast, ...(b.charged || []), ...(b.rage?.add || []), ...(b.rage?.replace || [])]).filter(a => a?.stun);
  assert.ok(betaeuber.length >= 10);
  for (const a of betaeuber) assert.ok(stunText(a), `„${a.name}“ betäubt mit eigenem Text, nicht mit dem PS3-Balken`);
});

// ====================================================================================================================================
// Teil 3: Blöcke in gemeinsamen Dateien über das Fundament hinaus
// ====================================================================================================================================

test('Notausgang-Blöcke: die vollständige Liste, jeder geschlossen, keiner nennt einen Monat im Code', () => {
  const DATEIEN = ['js/app.js', 'js/battle-ui.js', 'js/lobby.js', 'js/progress.js', 'js/spawn.js', 'js/quest/engine.js', 'js/quest/view.js', 'js/jahr/kern.js'];
  const ERWARTET = {
    'js/app.js': ['m04-ostern-b', 'm04-ostern-b', 'm05-mai-b', 'm04-ostern-b', 'm03-expo-b', 'm01-wallstreet-a', 'm05-mai-a'],
    'js/battle-ui.js': ['zusammenfuehrung', 'm03-expo-b', 'm03-expo-b'],
    'js/lobby.js': ['m05-mai-a'],
    'js/progress.js': ['m03-expo-b'],
    'js/spawn.js': ['m10-uptober-b'],
    'js/quest/engine.js': ['m04-ostern-a', 'm01-wallstreet-a', 'm06-sommerfest-a'],
    'js/quest/view.js': ['m02-alaaf-a'],
    'js/jahr/kern.js': ['m04-ostern-a', 'zusammenfuehrung', 'zusammenfuehrung', 'm01-wallstreet-a', 'm01-wallstreet-a', 'm02-alaaf-a', 'm02-alaaf-a', 'm04-ostern-b', 'm04-ostern-b', 'm03-expo-b'],
  };
  for (const f of DATEIEN) {
    const s = read(f), auf = [...s.matchAll(/\/\/ >>> jahr:([a-z0-9-]+)/g)].map(x => x[1]), bloecke = s.match(/\/\/ >>> jahr:[a-z0-9-]+[\s\S]*?\/\/ <<</g) || [];
    assert.deepEqual(auf, ERWARTET[f], `${f}: Blöcke in dieser Reihenfolge`);
    assert.equal(bloecke.length, auf.length, `${f}: jeder Block ist geschlossen`);
    for (const b of bloecke) assert.doesNotMatch(b.replace(/\/\/[^\n]*/g, ''), /['"`]m(0[1-79]|1[0-2])-|monat\s*===|\.id\s*===\s*['"]m\d/, `${f}: Block nennt einen Monat im Code\n${b.slice(0, 200)}`);
  }
  // js/app.js braucht das DOM und läuft nicht im Test: Jeder Block dort ist eine Zeile, die eine getestete Funktion des Kerns ruft.
  // Geprüft wird, dass sie dasteht, und dass Kauf-Haken sich nicht doppelt auswirken (jeder Kaufweg meldet genau einmal).
  const app = read('js/app.js'), code = app.replace(/\/\/[^\n]*/g, '');
  assert.equal(code.match(/JAHR\.emit\('buy'/g).length, 2, 'emit(buy): einmal für Shop-Artikel, einmal für die Haunebu');
  assert.equal(code.match(/function buyHaunebu\(\) \{[\s\S]*?\n\}/)[0].match(/JAHR\.emit\('buy', \{ id: 'haunebu'/g).length, 1, 'in buyHaunebu genau einmal');
  assert.equal(code.match(/onBuy\(id\) \{[\s\S]*?if \(id === 'haunebu'\) return buyHaunebu\(\);/)?.[0].includes("JAHR.emit('buy'"), false, 'die Haunebu verlässt onBuy vor dem emit der Shop-Artikel');
  assert.deepEqual(code.match(/JAHR\.aufpreis\(save, [^)]*\)/g), ["JAHR.aufpreis(save, 'powerup', res.cost)", 'JAHR.aufpreis(save, `ability:${aid}`, res.cost)'], 'Aufpreis: Power-Up und Fähigkeit, je einmal');
  assert.match(code, /if \(e\.type === 'rage' && fight\?\.arena\) JAHR\.emit\('rage', \{ arena: fight\.arena\.id, name: e\.name \|\| '' \}\);/);
  assert.match(code, /const ad = nextWindow\(save\.ad, now\);\s*JAHR\.anzeigePause\(ad, save\.ad, now\);/);
  // außerhalb dieser Dateien hat kein Monat eine gemeinsame Datei markiert
  const sonst = ['js/data.js', 'js/battle.js', 'js/season.js', 'js/clock.js', 'js/stops.js', 'js/screens.js', 'js/map.js', 'js/xmas.js', 'js/ext.js', 'js/online.js', 'js/online-merge.js', 'js/kurs.js', 'js/ticker.js', 'js/quest/draw.js', 'js/quest/missions.js',
    'js/jahr/ui.js', 'js/jahr/muster.js', 'js/jahr/btc.js', 'js/jahr/figuren.js', 'js/jahr/feier.js', 'js/jahr/index.js', 'index.html', 'tools/make_sw.py', 'tools/online-sync.mjs', 'css/jahr.css'];
  for (const f of sonst) assert.doesNotMatch(read(f), />>> jahr:/, f);
});

// Browser-Prüfung Januar bis Mai: Was erst auf dem Bildschirm auffiel und im Rahmen behoben ist, bleibt behoben.
test('Browser-Prüfung m01–m05: Texte, Einheiten und Layout-Regeln des Rahmens', () => {
  const mission = (monat, id) => J.monat(monat).a.missions.find(q => q.id === id);
  // Ergebnis-Screen: Die Zeile für abgezogene Sats hieß überall „Upgrade gekauft“ (Kartensperre an der Fifth Avenue, Wolf an der Glocke)
  assert.deepEqual([mission('m01-wallstreet', 'm01-fifth').texts.cost, mission('m01-wallstreet', 'm01-glocke').texts.cost], ['Karte gesperrt', 'Penny-Stocks vom Wolf']);
  const screens = read('js/screens.js'), view = read('js/quest/view.js');
  assert.equal(screens.match(/esc\(mission\.texts\?\.cost \|\| 'Upgrade gekauft'\)/g).length, 2, 'beide Ergebnis-Zeilen');
  // Nubbel: „Ein Ranger …“ und „5 Bäume“ kamen aus dem Bruch
  const nubbel = mission('m02-alaaf', 'm02-nubbel');
  assert.match(nubbel.texts.spotted, /^Die Brandwache /);
  assert.deepEqual(nubbel.objective.unit, ['Nubbel', 'Nubbel']);
  assert.match(view, /msg\(st\.mission\.texts\?\.spotted \|\| 'Ein Ranger hat/);
  assert.match(screens, /const u = m\.objective\.unit \|\| \(m\.loot === 'q-sack'/);
  // Chip im Kampf: „Immobilien:“ nur bei Moshes Anzeige, in Monats-Arenen „Weg:“
  assert.deepEqual([chipLabel({ id: 'x', jahr: 'm02-alaaf' }), chipLabel({ id: 'schanze' }), chipLabel(null)], ['Weg:', 'Immobilien:', 'Immobilien:']);
  // Abschluss ohne Belohnung stand als „Alles geschafft: “ mit leerem Ende im Event-Screen (js/jahr/ui.js braucht das DOM: Funktion aus dem Quelltext)
  const finalLabel = new Function('esc', 'rewardText', `return ${read('js/jahr/ui.js').match(/export const finalLabel = (f => [^\n]+);/)[1]}`)(s => s, () => 'X');
  assert.deepEqual([{ got: false }, { got: true }, { reward: { sats: 1 }, got: false }, { reward: { sats: 1 }, got: true }].map(finalLabel),
    ['Wenn alles geschafft ist', 'Alles geschafft', 'Alles geschafft: X', 'Abschluss-Belohnung abgeholt']);
  // Monate dürfen erst etwas öffnen, wenn der Startbildschirm weg ist (Kater-Screen lag unter dem Splash und war danach „gezeigt“)
  const app = read('js/app.js');
  assert.match(app, /busy: \(\) => !jahrStarted \|\| flying/);
  assert.match(app, /show\('screen-map'\);[^\n]*\n\s*jahrStarted = true;/);
  // Layout bei 375 px
  const jahr = read('css/jahr.css'), quest = read('css/quest.css');
  assert.match(jahr, /\.shop-band \{ position: relative; \}/, 'Shop-Schild hängt am Band, nicht am Bildschirm');
  assert.match(jahr, /#screen-jahr \.topbar h2, #screen-jahr-sys \.topbar h2 \{[^}]*-webkit-line-clamp: 2/, 'lange Monatsnamen: zwei Zeilen');
  assert.match(jahr, /\.dex-skins \{[^}]*gap: 24px/, 'Varianten im Dex: Overlays ragen über den Rahmen');
  assert.match(jahr, /\.dex-skin-row \{[^}]*minmax\(70px, 1\.25fr\)/, 'Name der Variante bricht nicht mitten im Wort');
  assert.match(jahr, /\.q-screen\.four /, 'vier Rüther und drei Fähigkeiten in einer Zeile');
  assert.match(view, /classList\.toggle\('four', st\.units\.length === 4\)/);
  assert.match(quest, /\.q-x \{ flex-wrap: wrap;/, 'Erwischt und Takt nebeneinander liefen aus dem Bild');
  assert.match(quest, /\.q-por:has\(\+ \.q-por\) \.q-carry\.txt \{ max-width: 54px; \}/, 'Trage-Namen mehrerer Rüther liegen nicht übereinander');
  assert.match(view, /classList\.toggle\('txt', !u\.item && !!u\.thing\)/);
  assert.match(read('css/jahr/m01-wallstreet-b.css'), /\.x-wallstreet \{ --skin-inset: -4% -12% -8%; \}/, 'Sakko bleibt im Rahmen der Sammlung');
  const m04 = read('css/jahr/m04-ostern-b.css');
  // Trödelalbum: Die Namensspalte fasst bei 375 px elf Zeichen. Längere Wörter tragen ein weiches Trennzeichen (Teil samt Trennstrich ≤ 11),
  // sonst bricht die Zeile mitten in der Silbe oder das Komma rutscht allein nach unten.
  const teile = name => name.split(/\s+/).flatMap(w => w.replace(/[\u00AD]/g, '-\u00AD').replace(/-(?!\u00AD|$)/g, '-\u00AD').split('\u00AD'));
  assert.deepEqual(TROEDEL.filter(s => teile(s.name).some(w => w.length > 11)).map(s => s.name), []);
  assert.deepEqual(teile('Fenster\u00ADputzmittel, nie'), ['Fenster-', 'putzmittel,', 'nie']);
  assert.match(m04, /\.m04b-liste \{[^}]*text-align: left/);
  // Zertifikat (Canvas 720×960): Titelzeile im Papier, Fußzeile auf dem dunklen Rand
  const zert = read('js/jahr/m03-expo/b/screen.js');
  assert.match(zert, /'Zertifizierter Rabino Coach', W \/ 2, 626, `700 42px /);
  assert.match(zert, /Berechtigt zu nichts', W \/ 2, 946,/);
});
