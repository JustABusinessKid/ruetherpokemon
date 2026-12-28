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
import { emptySaveV3, catchReward, migrate } from '../../js/progress.js';
import { season } from '../../js/season.js';
import { DOORS, doorList, doorState, doorsDone } from '../../js/advent.js';
import { GIFTS, giftState, openGift } from '../../js/bescherung.js';
import { packWichtel, openWichtel, wichtelReady } from '../../js/wichtel.js';
import * as NY from '../../js/silvester.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { MISSIONS, pickSetup } from '../../js/quest/missions.js';
import { soloTeam, finishDoor, GRAND, adventSundays } from '../../js/xmas.js';
import { stunText, chipLabel } from '../../js/battle-ui.js';
import { treffer, antippbar } from '../../js/quest/tippen.js';
import { NEWS } from '../../js/jahr/m01-wallstreet/b/aktien.js';
import { MODUL_MISSIONEN } from '../../js/jahr/m03-expo/b/plan.js';
import { anzahl, N as ALBUM, STUECKE as TROEDEL } from '../../js/jahr/m04-ostern/b/troedel.js';
import { STUECKE } from '../../js/jahr/m06-sommerfest/b/schanze.js';
import { FINALE as M06_FINALE, GEWITTER as M06_GEWITTER } from '../../js/jahr/m06-sommerfest/b/system.js';
import { MOTIVE } from '../../js/jahr/m09-mosel/b/postkarten.js';
import { WERKE, ART as NETZ_ART_B, FINALE as M11_FINALE } from '../../js/jahr/m11-blackout/b/system.js';
import { amNetz, NETZ_ART } from '../../js/jahr/m11-blackout/missionen.js';
import * as M12 from '../../js/jahr/m12-lichterkrieg/b/duell.js';
import { ARENA as M12_ARENA } from '../../js/jahr/m12-lichterkrieg/b/system.js';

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

// Die zehn Monate aus zwei Hälften und die Ostsee-Kur im Mai (m05-zingst, Kennungen mit dem Kürzel m02). Der August (m08-ibiza) hat keine: Seine Missionen stehen in der offenen Welt (js/ibiza/), eigene Tests in
// m08-ibiza-*.test.mjs. Der Dezember (Welle 2) wird geprüft wie die anderen neun; seine 24 Türen stehen laut Fundament (20) im kalender statt in events.
const MONATE = J.MONATE.filter(m => m.id !== 'm08-ibiza');
const missionen = m => (m.a?.missions || []).map(q => q.id);
const termine = m => Object.assign({}, ...(m.a?.events || []).map(ev => Object.fromEntries(Object.entries(ev.missions).map(([id, d]) => [id, d.from || ev.from || m.from]))));
// alle Belohnungen einer A-Hälfte: einmalige der Missionen, Kapitel, Abschluss; im Dezember dazu die Belohnung für alle 24 Türen
const belohnungenA = m => [...(m.a?.events || []).flatMap(ev => [...Object.entries(ev.missions).map(([id, d]) => [id, d.once]), ...(ev.chapters || []).map(c => [`${ev.id}/${c.id}`, c.reward]), [`${ev.id}/final`, ev.final?.reward]]), ['kalender/grand', m.a?.kalender?.grand]].filter(x => x[1]);
const kontext = (m, done) => ({ z: J.zeit(m), done, arena: () => ({ level: 1, mastered: false }), inv: () => 0, sys: null, kurs: null, fach: () => null });

// ====================================================================================================================================
// Teil 1: Verweise zwischen den Hälften, für alle Monate
// ====================================================================================================================================

test('Jeder Monat hat beide Hälften: Missionen mit Event von A (im Dezember dazu die 24 Türen im Kalender), Welt von B', () => {
  const gebaut = MONATE.filter(m => missionen(m).length);
  assert.deepEqual(gebaut.map(m => m.id), ['m01-wallstreet', 'm03-expo', 'm04-ostern', 'm05-zingst', 'm05-mai', 'm06-sommerfest', 'm07-splash', 'm09-mosel', 'm10-uptober', 'm11-blackout', 'm12-lichterkrieg']);
  assert.equal(gebaut.length, MONATE.length, 'kein Monat ist mehr ein leerer Stub');
  for (const m of gebaut) {
    assert.ok((m.a.events || []).length >= 1, `${m.id}: A hat ein Event`);
    assert.ok((m.b.arenas || []).length >= 1 && m.b.system && m.b.wrapped, `${m.id}: B hat Arena, System und Wrapped-Karte`);
    // jede Mission von A steht in genau einem Event oder ist genau eine Tür des Kalenders (sonst wäre sie nicht spielbar); nie beides
    const imEvent = m.a.events.flatMap(ev => Object.keys(ev.missions)), tueren = (m.a.kalender?.doors || []).map(d => d.id);
    assert.deepEqual([...imEvent, ...tueren].sort(), missionen(m).sort(), `${m.id}: Missionen decken sich mit Event-Einträgen und Türen`);
    assert.equal(tueren.length, m.id === 'm12-lichterkrieg' ? 24 : 0, `${m.id}: nur der Dezember hat einen Kalender, mit 24 Türen`);
    for (const ev of m.a.events) for (const c of ev.chapters || []) for (const id of c.missions) assert.ok(ev.missions[id], `${m.id}: Kapitel ${c.id} nennt ${id}`);
  }
});

test('Kennungen: Jede Kennung des Monats, die im Quelltext einer Hälfte steht, gibt es in dieser oder der anderen Hälfte (Missions-ids in welt.js, Arena-ids in missionen.js)', () => {
  for (const m of MONATE) {
    const k = m.kuerzel || m.id.slice(0, 3), a = m.a || {}, b = m.b || {}; // kuerzel: m05-zingst trägt Kennungen mit dem Kürzel m02 (m02-…)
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
  assert.deepEqual([gibt('m04-ostern'), gibt('m06-sommerfest'), gibt('m07-splash'), gibt('m09-mosel'), gibt('m10-uptober'), gibt('m11-blackout'), gibt('m12-lichterkrieg')],
    [['troedel'], ['bauplan', 'material'], ['bombe', 'schirm'], ['postkarte'], ['geisterfalle'], ['batterie'], ['deko']]);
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

test('Termine und Tabellen, die B aus den Missionen von A abgeschrieben hat, stimmen mit A überein (m01, m03, m05, m05-zingst, m06, m09, m10, m11, m12)', () => {
  const T = id => termine(J.monat(id)), ev = (id, e) => J.monat(id).a.events.find(x => x.id === e), name = id => EVENT_BY_ID[id].name;
  // m01: an jedem Missionstag (Kapitel) steht ein Kurssprung um Mitternacht in den Nachrichten der Rüther-Aktien
  const tage01 = [...new Set(Object.values(T('m01-wallstreet')).map(tagOf))].sort();
  assert.deepEqual(tage01, ['2027-01-07', '2027-01-14', '2027-01-21', '2027-01-28']);
  for (const tag of tage01) assert.ok(NEWS.some(n => n.am === `${tag}T00:00`), `m01: kein Kurssprung am Missionstag ${tag}`);
  // m05-zingst: Event, Arena, Variante und Stefan-Ergänzungen tragen kein eigenes Datum, sie laufen im Fenster des Monats bzw. ab seinem Start;
  // die erste Mission von A beginnt mit dem Monat, das Finale an seinem letzten Tag
  const kur = J.monat('m05-zingst'), aKur = T('m05-zingst');
  assert.deepEqual([ev('m05-zingst', 'm02-zingst').from, ev('m05-zingst', 'm02-zingst').to, kur.b.teile, ...kur.b.arenas.map(x => x.from), ...kur.b.skins.map(x => x.teil || x.from), ...kur.b.patches.map(x => x.from)], Array(6).fill(undefined));
  assert.deepEqual([aKur['m02-tisch'], aKur['m02-abschied']], [kur.from, kur.to]);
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
  // m12: Das Lichterduell von B (feste Winterzeit UTC+1) beginnt mit dem Monat und der ersten Mission von A und endet am Vorabend des
  // Finales; die fünf Level der Arena (1. bis 4. Advent, Heiligabend) sind die Tage, an denen A die Advents-Missionen und das Finale bringt
  const m12 = J.monat('m12-lichterkrieg'), a12 = T('m12-lichterkrieg'), cet = s => Date.parse(`${s}:00+01:00`), tt = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  assert.deepEqual([M12.START, M12.ENDE], [cet(`${m12.from}T00:00`), cet('2027-12-23T18:00')]);
  assert.deepEqual([a12['m12-stromkasten'], a12['m12-heiligabend'], M12.ENDE < cet(`${a12['m12-heiligabend']}T00:00`)], [m12.from, '2027-12-24', true]);
  const vorgarten = m12.b.arenas.find(x => x.id === M12_ARENA);
  assert.deepEqual(vorgarten.levels, ['1. Advent', '2. Advent', '3. Advent', '4. Advent', 'Heiligabend']);
  assert.deepEqual(['m12-stromkasten', 'm12-gluehwein', 'm12-rentier', 'm12-tuev', 'm12-heiligabend'].map(id => a12[id]), [...adventSundays(2027).map(tt), '2027-12-24']);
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
globalThis.document ??= { body: fakeEl(), getElementById: () => fakeEl(), querySelector: () => fakeEl(), createElement: () => fakeEl(), addEventListener() {}, hidden: false }; // body: Sekundentakte der Monate (Juli, November) setzen dort Klassen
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

// Baustein „Abschluss mit Zusatzbedingung“ (final.wenn; js/jahr/kern.js finalOk und finalNachArena) an einem eigenen kleinen Monat: Kein Monat
// des Plans nutzt ihn mehr, seit Karneval 2027 gestrichen ist.
const ABSCHLUSS = J.installMonth({ id: 'm96-abschluss', name: 'Abschlussprobe', from: '2031-05-01', to: '2031-05-20',
  a: { missions: [{ id: 'm96-a', name: 'A', place: 'Probe', intro: '' }, { id: 'm96-b', name: 'B', place: 'Probe', intro: '' }],
    events: [{ id: 'm96-fest', title: 'Fest', missions: { 'm96-a': { sats: 1000 }, 'm96-b': { sats: 1000 } },
      final: { reward: { coins: 3 }, wenn: c => { const a = c.arena('m96-platz'); return a.mastered || a.level > 1; } } }] },
  b: { bosses: { 'm96-boss': { name: 'Boss', btc: 10, fast: { name: 'x', damage: 1, every: 1000, warn: 100 }, charged: [] } }, arenas: [{ id: 'm96-platz', name: 'Platz', boss: 'm96-boss' }] } });

test('Abschluss mit Zusatzbedingung (final.wenn): alle Missionen und ein Arenasieg, in jeder Reihenfolge; die Belohnung gibt es genau einmal', () => {
  const [ev] = ABSCHLUSS.a.events, arena = { id: 'm96-platz', jahr: ABSCHLUSS.id, name: 'Platz' };
  const stand = save => [save.jahr?.[ABSCHLUSS.id]?.ev.fin[ev.id] === true, save.items.supercoin || 0];
  const sieg = (save, level) => { save.arenaLevels['m96-platz'] = level + 1; J.arenaWon(save, arena, { level, mastered: false, first: true }); };
  at('2031-05-10T12:00');
  // erst die Arena, dann die Missionen: Die letzte Mission bucht den Abschluss
  let save = fresh(), log = env(save);
  const vorher = save.items.supercoin || 0;
  sieg(save, 1);
  assert.deepEqual(stand(save), [false, vorher], 'der Sieg allein reicht nicht');
  assert.deepEqual(J.finishMission(save, 'm96-a', OK).gained.filter(g => g.final), []);
  assert.deepEqual([J.finishMission(save, 'm96-b', OK).gained.filter(g => g.final).map(g => [g.title, g.lines]), stand(save)], [[['Fest: alles geschafft', ['+3 Super-Münzen']]], [true, vorher + 3]]);
  // erst die Missionen, dann die Arena: Der Sieg bucht den Abschluss und meldet ihn; weitere Siege und Wiederholungen bringen nichts mehr
  save = fresh(); log = env(save);
  for (const id of Object.keys(ev.missions)) assert.deepEqual(J.finishMission(save, id, OK).gained.filter(g => g.final), []);
  assert.deepEqual(stand(save), [false, vorher], 'ohne den Sieg bleibt der Abschluss offen');
  sieg(save, 1);
  assert.deepEqual([stand(save), log.filter(t => /alles geschafft/.test(t))], [[true, vorher + 3], ['Fest: alles geschafft: +3 Super-Münzen']]);
  sieg(save, 2); J.finishMission(save, 'm96-b', OK);
  assert.deepEqual([stand(save), log.filter(t => /alles geschafft/.test(t)).length], [[true, vorher + 3], 1]);
  // ohne wenn bleibt es beim Alten: Der Abschluss der Ostsee-Kur braucht keinen Arenasieg
  assert.equal(J.monat('m05-zingst').a.events[0].final.wenn, undefined);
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

// js/quest/view.js braucht das DOM: pick() kommt aus dem Quelltext und läuft hier mit der echten Trefferrechnung (tippen.js).
test('Tippen in der Quest: Das Ziel, das die Führung zeigt, geht vor die Gesichter, die davor stehen; auf einem Ziel ohne Objekt fängt kein anderer Rüther den Tipp ab', () => {
  const quelltext = read('js/quest/view.js').match(/function pick\(sx, sy, list = null\) \{[\s\S]*?\r?\n  \}\r?\n/)?.[0];
  assert.ok(quelltext, 'pick() in js/quest/view.js');
  const F = 40, baue = new Function('TILE', 'zoom', 'toScreen', 'treffer', 'antippbar', 'upos', 'pos', 'hiddenDoor', 'unsichtbar', 'st', 'sel', `${quelltext}; return pick;`);
  const tipp = ({ ziel, wer = 0, sel = [0], units, objs = [] }, x, y) => {
    const st = { units, objs, enemies: [], doors: [], legend: { t: { name: 'Tisch' } }, mission: {}, regie: ziel === undefined ? undefined : { ziel, wer } };
    return baue(F, 1, (a, b) => ({ x: a, y: b }), treffer, antippbar, u => u, e => e, () => false, () => false, st, sel)(x * F, y * F);
  };
  // Tisch auf Feld 5/5 (Kennung 0 gilt auch), Viktor steht davor: Der Tipp liegt auf seinem Gesicht und auf dem Tisch
  const tisch = { id: 0, kind: 'obj', ch: 't', x: 5, y: 5 }, viktor = { i: 1, x: 5.4, y: 5.2 }, voll = { units: [{ i: 0, x: 1.5, y: 1.5 }, viktor], objs: [tisch] };
  const wen = ziel => tipp({ ...voll, ziel }, 5.5, 5.28)?.ref;
  assert.equal(wen(tisch), tisch, 'gezeigtes Ziel');
  assert.deepEqual([wen(undefined), wen(null), wen({ ...tisch, id: 3 }), wen({ x: 9, y: 9 })], [viktor, viktor, viktor, viktor], 'ohne Führung, ohne Ziel, anderes Ziel: das Gesicht wie bisher');
  assert.equal(tipp({ ...voll, ziel: tisch }, 1.5, 1.45).ref.i, 0, 'wer nicht am Ziel steht, bleibt antippbar');
  // Ladefläche: Ziel ohne Kennung auf Feld 5/5, darauf steht schon einer
  const flaeche = { x: 5, y: 5 }, drauf = { i: 1, x: 5.5, y: 5.5 }, frei = { i: 0, x: 1.5, y: 1.5 };
  const wer = extra => tipp({ ziel: flaeche, units: [frei, drauf], ...extra }, 5.5, 5.45)?.ref.i ?? null;
  assert.equal(wer({}), null, 'der Tipp gilt dem Feld');
  assert.equal(wer({ sel: [2] }), 1, 'der Gemeinte ist nicht gewählt: Der Tipp wählt, wer dort steht');
  assert.equal(wer({ sel: [0, 1] }), 1, 'selbst gewählt: bleibt antippbar');
  assert.equal(wer({ units: [frei, { ...drauf, down: true }] }), 1, 'wer am Boden liegt, lässt sich weiter aufheben');
  assert.equal(wer({ ziel: { x: 7, y: 5 } }), 1, 'zwei Felder neben dem Ziel gilt das Gesicht');
});

// ---------- Dezember (Welle 2): Nähte zwischen Missionen (A), Welt (B), dem Gerüst von 2026 und der Nachfrist ----------
const DEZ = 'm12-lichterkrieg', M12_FINALE = 'm12-heiligabend', M12_SECHS = ['m12-stromkasten', 'm12-plaetzchen', 'm12-gluehwein', 'm12-geschenkeberg', 'm12-rentier', 'm12-tuev'];
const zeilen = (log, wort) => log.filter(t => String(t).includes(wort));

test('m12: Lichter-Deko der Missionen wird im Lichterduell zu Kisten (3 Lichterketten, 1 Rentier, 1 Stern), bis zur letzten Wertung am 23.12., 18 Uhr; danach geht keine Belohnung ins Leere', () => {
  const m = J.monat(DEZ), ev = m.a.events[0], T = termine(m), inv = () => J.apiFor(m).inv.get('deko'), lager = save => ({ ...save.jahr[DEZ].sys.lager });
  // sechs Missionen im Advent je 2 Kisten = 12; jede erscheint vor der letzten Wertung. Das Finale am 24.12. gibt Super-Münzen statt Deko
  const gibt = Object.fromEntries(Object.entries(ev.missions).map(([id, d]) => [id, d.once?.give?.deko || 0]));
  assert.deepEqual(gibt, { ...Object.fromEntries(M12_SECHS.map(id => [id, 2])), [M12_FINALE]: 0 });
  for (const [id, n] of Object.entries(gibt)) assert.equal(n > 0, Date.parse(`${T[id]}T00:00:00+01:00`) < M12.ENDE, `${id}: Deko nur an Missionen, die vor der letzten Wertung erscheinen`);
  assert.deepEqual([ev.missions[M12_FINALE].once, M12.QUELLE.kiste], [{ coins: 4 }, { kette: 3, rentier: 1, stern: 1 }]);
  // im Advent: Die Kisten wandern mit dem Sekundentakt von B aus dem Inventar von A ins Deko-Lager
  at('2027-12-19T12:00');
  let save = fresh(), log = env(save);
  J.tick();
  for (const id of M12_SECHS) J.finishMission(save, id, OK);
  assert.equal(inv(), 12);
  J.tick();
  assert.deepEqual([inv(), lager(save), M12.lichter(lager(save)), zeilen(log, 'Deko-Kiste für Hildegards Haus').length], [0, { kette: 36, rentier: 12, stern: 12 }, 12 * 105, 1]);
  // Finale an Heiligabend: 12.000 Sats, vier Super-Münzen, der Lichterketten-Rüther; keine Deko, die niemand mehr aufhängen kann
  at('2027-12-24T12:00'); J.tick();
  const vorher = [save.sats, save.items.supercoin], r = J.finishMission(save, M12_FINALE, OK);
  assert.deepEqual([save.sats - vorher[0], save.items.supercoin - vorher[1], r.gained[0].lines, inv(), J.pendingPick(save).pick.skin], [12_000, 4, ['+4 Super-Münzen'], 0, 'lichterkette']);
  // eine Mission aus dem Advent, erst nach der letzten Wertung gespielt: Die Kiste wird 1:1 gegen Super-Münzen getauscht, nichts bleibt liegen
  save = fresh(); log = env(save);
  at('2027-12-23T17:59'); J.tick();
  J.finishMission(save, 'm12-stromkasten', OK); J.tick();
  assert.deepEqual([inv(), lager(save)], [0, { kette: 6, rentier: 2, stern: 2 }], 'eine Minute vor der Wertung zählt die Kiste noch');
  for (const [tag, id] of [['2027-12-23T18:00', 'm12-plaetzchen'], ['2027-12-27T12:00', 'm12-rentier'], ['2028-01-06T20:00', 'm12-tuev']]) {
    at(tag);
    const muenzen = save.items.supercoin, tausch = zeilen(log, 'tauscht um: +2 Super-Münzen').length;
    J.finishMission(save, id, OK);
    assert.equal(inv(), 2, `${tag}: A legt die Kisten wie immer ins Inventar`);
    J.tick();
    assert.deepEqual([inv(), save.items.supercoin - muenzen, lager(save), zeilen(log, 'tauscht um: +2 Super-Münzen').length - tausch], [0, 2, { kette: 6, rentier: 2, stern: 2 }, 1], tag);
  }
  setClock(null);
});

test('m12: Varianten lichterkette (Abschluss des Events) und jahr2027 (alle 24 Türen) kommen mit Variante im Spielstand an; die Erfolge von B hängen an den Missionen von A und an der Arena, nicht am Lichterduell', () => {
  const m = J.monat(DEZ), ev = m.a.events[0], T = termine(m);
  assert.deepEqual(m.b.skins.map(s => [s.id, s.share, s.from, s.only]), [['lichterkette', 0.25, undefined, undefined], ['jahr2027', 0, '2027-12-24', undefined]]);
  assert.deepEqual([ev.final.reward.ruether, m.a.kalender.grand.ruether], [{ rarity: 'legendaer', skin: 'lichterkette', id: 'choice' }, { rarity: 'legendaer', skin: 'jahr2027', id: 'random' }]);
  // „Rüther des Jahres“ zeigt sich ab dem Tag, an dem die 24. Tür aufgeht
  assert.deepEqual([season(new Date('2027-12-23T23:59')).doorMax, season(new Date(`${m.b.skins[1].from}T00:00`)).doorMax], [23, 24]);
  const mine = () => EXT.achievements().map(a => a.id).filter(id => id.startsWith('m12-'));
  const DREI = ['m12-heller', 'm12-strom-gezapft', 'm12-rentier-platt'];
  at('2027-11-27T23:59'); assert.deepEqual(mine(), [], 'vor dem 1. Advent kein Erfolg des Dezembers');
  at(`${T['m12-stromkasten']}T00:00`); assert.deepEqual(mine(), DREI);
  at('2027-12-23T23:59'); assert.deepEqual(mine(), DREI, 'der Erfolg des Finales verrät vorher nichts');
  at(`${T[M12_FINALE]}T00:00`); assert.deepEqual(mine(), [...DREI, 'm12-teller-los']);
  // ein Spielstand: alle sieben Missionen, alle 24 Türen
  at('2027-12-24T12:00');
  const save = fresh(); env(save);
  assert.equal(J.kalenderSync(save), true);
  const neu = () => J.checkAchievements(save, 1).map(a => a.id).filter(id => id.startsWith('m12-'));
  assert.deepEqual(neu(), []);
  J.finishMission(save, 'm12-stromkasten', OK); assert.deepEqual(neu(), ['m12-strom-gezapft']);
  J.finishMission(save, 'm12-rentier', OK); assert.deepEqual(neu(), ['m12-rentier-platt']);
  for (const id of M12_SECHS) J.finishMission(save, id, OK);
  assert.deepEqual([neu(), J.pendingPick(save)], [[], null], 'ohne das Finale weder Erfolg noch Rüther');
  J.finishMission(save, M12_FINALE, OK);
  assert.deepEqual([neu(), J.pendingPick(save).pick], [['m12-teller-los'], { rarity: 'legendaer', skin: 'lichterkette', why: ev.title }]);
  const kette = J.claimPick(save, DEZ, 'hildegard'), s24 = season(new Date(2027, 11, 24, 12));
  assert.deepEqual([kette.id, kette.rarity, kette.skin, save.box.at(-1).skin], ['hildegard', 'legendaer', 'lichterkette', 'lichterkette']);
  let grand = null;
  for (let d = 1; d <= 24; d++) grand = finishDoor(save, d, { result: 'success' }, s24).reward.grand;
  assert.deepEqual([doorsDone(save), grand.rarity, grand.skin, save.box.at(-1).uid === grand.uid], [24, 'legendaer', 'jahr2027', true]);
  assert.deepEqual(EXT.dexRows(save).filter(r => ['lichterkette', 'jahr2027'].includes(r.id)).map(r => [r.id, r.has.length]), [['lichterkette', 1], ['jahr2027', 1]], 'beide Varianten stehen im Dex');
  // „Heller als die Rubberts“: Der Plan führt den Erfolg unter der Arena „Vorgarten Rubbert“ (Nummer 4). Er hängt an der gemeisterten Arena;
  // ein gewonnenes Lichterduell allein bringt ihn nicht (dessen Lohn ist das Haus, das auf der Karte bleibt)
  J.apiFor(m).state.ende = { h: 4200, r: 4000, sieger: 'h' };
  assert.deepEqual([neu(), m.b.achievements.find(a => a.id === 'm12-heller').when(save, kontext(m, () => false))], [[], false]);
  save.arenaMastered[M12_ARENA] = true;
  assert.deepEqual(neu(), ['m12-heller']);
  setClock(null);
});

test('m12: Ein Spielstand, der 2026 alles gemacht hat (24 Türen, Bescherung, Wichteln, große Missionen, Silvester), geht durch den Dezember 2027 und den Januar 2028: Kalender, Wichteln, Bescherung und Silvester laufen neu', () => {
  const m = J.monat(DEZ), S = s => season(new Date(s)), d = s => new Date(s), laden = s => migrate(JSON.parse(JSON.stringify(s)));
  let save = fresh('Adolf');
  save.event = { doors: Object.fromEntries(Array.from({ length: 24 }, (_, i) => [i + 1, true])), wichtel: { g: 1, s: 1 },
    gifts: { 24: true, 25: true, 26: { controller: true }, 27: { mult: 1.25, until: 1 }, 28: { deo: true }, 29: { kieser: true, until: 1 }, wichtel: { moshe: true } } };
  Object.assign(NY.ny(save), { bonus: 2027, midnight: 2027, heard: 2027, treeOut: 2027, wrapped: 2026, crash: NY.dayId(d('2027-01-02T12:00')) });
  for (const g of GRAND) save.questLog[g.id] = { done: true, best: 1 };
  save = laden(save); env(save);
  const alt = JSON.stringify(save.event);
  assert.deepEqual([doorsDone(save), GIFTS.every(g => giftState(save, g.day, S('2026-12-30T12:00')) === 'open')], [24, true], 'so sah Weihnachten 2026 am Ende aus');
  // 28. bis 30.11.2027: Der Monat läuft schon (Stromkasten, Lichterduell), der Kalender noch nicht. Die Merker bleiben, wie sie sind
  at('2027-11-28T12:00'); J.tick();
  assert.deepEqual([J.zeit(m).aktiv, J.kalender(), doorList() === DOORS, J.kalenderSync(save), JSON.stringify(save.event)], [true, null, true, false, alt]);
  // 1.12.2027: Der Kalender Jahr 2 von A leert Türen, Bescherung und Wichteln, genau einmal, auch über Speichern und Laden hinweg
  at('2027-12-01T08:00');
  assert.deepEqual([J.kalender().id, J.kalenderSync(save), save.event.doors, save.event.gifts, save.event.wichtel, save.event.kal], [DEZ, true, {}, {}, null, DEZ]);
  save = laden(save); env(save);
  assert.deepEqual([J.kalenderSync(save), doorState(save, 1, S('2027-12-01T08:00')), doorList().map(x => x.id).join() === m.a.kalender.doors.map(x => x.id).join()], [false, 'today', true]);
  // nur der Kalender leert: Weder A noch B ruft api.weihnachtenNeu() (ein zweites Leeren mitten im Dezember nähme geöffnete Türen wieder weg)
  assert.doesNotMatch((quelle(m, 'a') + quelle(m, 'b')).replace(/\/\/[^\n]*/g, ''), /weihnachtenNeu/);
  // Tag für Tag durch den Advent: jede Tür an ihrem Tag, das Lichterduell tickt daneben, die Türen bleiben stehen
  let grand = null;
  for (let tag = 1; tag <= 24; tag++) {
    const wann = `2027-12-${String(tag).padStart(2, '0')}T12:00`, s = S(wann);
    at(wann); J.tick();
    assert.deepEqual([J.kalenderSync(save), doorState(save, tag, s), tag < 24 ? doorState(save, tag + 1, s) : 'locked'], [false, 'today', 'locked'], wann);
    const r = finishDoor(save, tag, { result: 'success' }, s);
    assert.deepEqual([r.ok, r.reward.sats, doorsDone(save)], [true, 2000, tag], wann);
    grand = r.reward.grand;
    if (tag === 19) assert.equal(packWichtel(save, s, 2, 3), false, 'vor dem 20.12. wird nicht gewichtelt');
    if (tag === 21) { assert.equal(packWichtel(save, s, 2, 3), true, 'Wichteln 2027'); assert.deepEqual(save.event.wichtel, { g: 2, s: 3 }); }
    if (tag === 23) assert.deepEqual(GIFTS.map(g => giftState(save, g.day, s)), GIFTS.map(() => 'locked'), 'die Bescherung von 2026 gilt nicht mehr als ausgepackt');
  }
  assert.deepEqual([grand.rarity, grand.skin], ['legendaer', 'jahr2027'], 'alle 24 Türen: der Rüther des Jahres');
  // Bescherung 24. bis 29.12.2027 und das Wichtelgeschenk: jedes genau einmal
  const s24 = S('2027-12-24T12:00');
  assert.ok(wichtelReady(save, s24) && openWichtel(save, s24, [{ id: 'a', nickname: 'BTC', avatar: 'micha', g: 1, s: 2 }, { id: 'b', nickname: 'Adolf', avatar: 'micha', g: 2, s: 3 }], 'b'));
  for (const g of GIFTS) {
    const wann = `2027-12-${g.day}T12:00`;
    at(wann); J.tick();
    assert.deepEqual([giftState(save, g.day, S(wann)), !!openGift(save, g.day, S(wann), { now: +d(wann) }), openGift(save, g.day, S(wann)), J.kalenderSync(save)], ['ready', true, null, false], `Geschenk vom ${g.day}.12.2027`);
  }
  // Silvester 2027 und Neujahr 2028, obwohl die Merker von 2026/27 gesetzt waren
  at('2027-12-31T23:30'); J.tick();
  assert.equal(NY.loginBonus(save, d('2027-12-31T23:30'), S('2027-12-31T23:30')).year, 2028);
  assert.deepEqual([NY.midnightDue(save, d('2028-01-01T00:30')), NY.vowsToHear(save, d('2028-01-01T10:00')), NY.crashDue(save, d('2028-01-02T10:00'), S('2028-01-02T10:00')), NY.treeOutDue(save, d('2028-01-06T18:00'))], [true, true, true, true]);
  // bis zum 6.1. bleibt der Kalender Jahr 2 (Nachspielen), am 7.1. ist er weg; der Stand übersteht Speichern und Laden
  at('2028-01-06T20:00'); J.tick();
  assert.deepEqual([J.kalender().id, J.kalenderSync(save), doorsDone(save), S('2028-01-06T20:00').doorMax], [DEZ, false, 24, 24]);
  at('2028-01-07T09:00'); J.tick();
  assert.deepEqual([J.kalender(), doorList() === DOORS, J.kalenderSync(save), S('2028-01-07T09:00').active, save.event.kal], [null, true, false, false, DEZ]);
  assert.deepEqual(laden(save).event, save.event);
  setClock(null);
});

test('m12: Die großen Missionen von 2026 im Dezember 2027: „Heiligabend bei Hildegard“ weicht dem Finale „Heiligabend bei beiden“; „Stille Nacht“, „To the Moon“ und der Kieser-Ansturm erscheinen an denselben Tagen wie 2026, nichts steht doppelt', () => {
  const m = J.monat(DEZ), ev = m.a.events[0], save = fresh(); env(save);
  assert.deepEqual([m.a.kalender.ohne, GRAND.map(g => g.id)], [['heiligabend'], ['heiligabend', 'stillenacht', 'moon', 'kieser-neujahr']]);
  // dieselbe Auswahl wie der Event-Screen (js/advent-ui.js braucht das DOM; hier steht seine Zeile)
  assert.match(read('js/advent-ui.js'), /const ohne = EXT\.doors\(\)\?\.ohne \|\| \[\];[^\n]*\r?\n\s*const shown = GRAND\.filter\(g => s\[g\.flag\] && !ohne\.includes\(g\.id\)\);/);
  const gross = t => { setClock(t); const s = season(t), ohne = EXT.doors()?.ohne || []; return GRAND.filter(g => s[g.flag] && !ohne.includes(g.id)); };
  const gesehen = new Set();
  for (let i = 0; i < 38; i++) {
    const t27 = new Date(2027, 11, 1 + i, 12), wann = t27.toDateString();
    const g26 = gross(new Date(2026, 11, 1 + i, 12)).map(g => g.id), g27 = gross(t27);
    assert.deepEqual(g27.map(g => g.id), g26.filter(id => id !== 'heiligabend'), `${wann}: wie ein Jahr zuvor, nur ohne „Heiligabend bei Hildegard“`);
    for (const g of g27) gesehen.add(g.id);
    // nichts doppelt: Namen der großen Missionen, der sichtbaren Missionen des Lichterkriegs und der Türen des Tages
    const sicht = J.eventVisible(m, ev) ? J.eventView(save, m, ev).chapters.flatMap(c => c.missions.map(q => EVENT_BY_ID[q.id].name)) : [];
    const namen = [...g27.map(g => g.name), ...sicht, ...(J.kalender() ? doorList().map(x => x.title) : [])];
    assert.equal(new Set(namen).size, namen.length, `${wann}: ${namen.join(' | ')}`);
    assert.equal(namen.filter(n => /^Heiligabend/.test(n)).join(), t27 >= new Date(2027, 11, 24) && t27 < new Date(2028, 0, 7) ? 'Heiligabend bei beiden' : '', wann);
  }
  assert.deepEqual([...gesehen], ['stillenacht', 'moon', 'kieser-neujahr'], 'jede der drei erscheint 2027');
  assert.deepEqual([gross(new Date(2026, 11, 24, 12)).map(g => g.id), gross(new Date(2027, 11, 24, 12)).map(g => g.id), EVENT_BY_ID[M12_FINALE].name], [['heiligabend'], [], 'Heiligabend bei beiden']);
  setClock(null);
});

test('Nachfrist und Dezember: Vom 28. bis 30.11. stehen der Dezember (Stromkasten, Vorgarten Rubbert, Lichterduell) und das November-Finale „Licht an“ nebeneinander; das Dezember-Finale ist vom 24.12. bis 6.1. spielbar und braucht keine Nachfrist', () => {
  const m11 = J.monat('m11-blackout'), m12 = J.monat(DEZ), ev12 = m12.a.events[0], save = fresh(); env(save);
  for (const id of Object.keys(m11.a.events[0].missions)) if (id !== M11_FINALE) save.questLog[id] = { done: true, best: 1 };
  const bild = () => J.schau(save).map(e => [e.m.id, e.nach, e.bis, e.events.flatMap(v => v.chapters.flatMap(c => c.missions.map(q => `${q.id}:${q.state}`))), e.arenas.map(a => a.id), e.sections.map(s => s.id)]);
  const NOV = ['m11-blackout', true, '2027-11-30', [`${M11_FINALE}:open`], [], []], DEZ1 = [DEZ, false, null, ['m12-stromkasten:open'], [M12_ARENA], ['duell']];
  at('2027-11-27T12:00');
  assert.deepEqual(bild().map(e => [e[0], e[1]]), [['m11-blackout', false]], 'am Termin des November-Finales ist vom Dezember nichts zu sehen');
  for (const tag of ['2027-11-28T00:00', '2027-11-29T12:00', '2027-11-30T23:59']) {
    at(tag);
    assert.deepEqual(bild(), [DEZ1, NOV], `${tag}: zwei Einträge, der laufende Monat zuerst`);
    assert.deepEqual([J.look().ids, J.kalender()], [[DEZ], null], `${tag}: Look nur vom Dezember, der Kalender beginnt erst am 1.12.`);
  }
  // beide lassen sich nebeneinander spielen, jeder bucht in seinen Monat, und die Sekundentakte beider Systeme laufen
  at('2027-11-29T12:00'); J.tick();
  const r11 = J.finishMission(save, M11_FINALE, OK), r12 = J.finishMission(save, 'm12-stromkasten', OK);
  assert.deepEqual([r11.m.id, r11.reward.sats, r12.m.id, r12.reward.sats, save.jahr[DEZ].inv.deko], ['m11-blackout', 12_000, DEZ, 4000, 2]);
  J.tick(); J.tick();
  assert.deepEqual([J.apiFor(m12).inv.get('deko'), { ...save.jahr[DEZ].sys.lager }, bild().map(e => e[0])], [0, { kette: 6, rentier: 2, stern: 2 }, [DEZ, 'm11-blackout']]);
  at('2027-12-01T00:00');
  assert.deepEqual(bild().map(e => [e[0], e[1]]), [[DEZ, false]], 'am 1.12. ist die Nachfrist des Novembers vorbei');
  // Dezember: nichts trägt eine Nachfrist. Das Finale bleibt am 24.12. und ist bis zum Ende des Fensters am 6.1. spielbar (14 Tage)
  assert.equal([...Object.values(ev12.missions), ...m12.b.arenas].some(x => 'nach' in x), false);
  assert.deepEqual([ev12.missions[M12_FINALE].from, ev12.missions[M12_FINALE].to, ev12.to, m12.to, (J.bis(m12.to) - J.von(ev12.missions[M12_FINALE].from)) / 86_400_000], ['2027-12-24', undefined, undefined, '2028-01-06', 14]);
  for (const id of M12_SECHS) save.questLog[id] = { done: true, best: 1 };
  for (const [tag, soll] of [['2027-12-23T23:59', 'hidden'], ['2027-12-24T00:00', 'open'], ['2027-12-27T23:59', 'open'], ['2028-01-06T23:59', 'open'], ['2028-01-07T00:00', 'hidden']]) { at(tag); assert.equal(J.missionState(save, m12, ev12, M12_FINALE), soll, tag); }
  assert.deepEqual([J.zeit(m12).nach, bild()], [false, []], 'am 7.1. ist der Dezember ohne Nachfrist weg');
  setClock(null);
});

// ====================================================================================================================================
// Teil 3: Blöcke in gemeinsamen Dateien über das Fundament hinaus
// ====================================================================================================================================

test('Notausgang-Blöcke: die vollständige Liste, jeder geschlossen, keiner nennt einen Monat im Code', () => {
  const DATEIEN = ['js/app.js', 'js/battle-ui.js', 'js/lobby.js', 'js/progress.js', 'js/spawn.js', 'js/quest/engine.js', 'js/quest/view.js', 'js/quest/schritte.js', 'js/jahr/kern.js'];
  const ERWARTET = {
    'js/app.js': ['m04-ostern-b', 'm04-ostern-b', 'm05-mai-b', 'm04-ostern-b', 'm03-expo-b', 'm01-wallstreet-a', 'm05-mai-a', 'm08-ibiza'],
    'js/battle-ui.js': ['zusammenfuehrung', 'm03-expo-b', 'm03-expo-b'],
    'js/lobby.js': ['m05-mai-a', 'm08-ibiza'],
    'js/progress.js': ['m03-expo-b'],
    'js/spawn.js': ['m10-uptober-b'],
    'js/quest/engine.js': ['m04-ostern-a', 'm01-wallstreet-a', 'm06-sommerfest-a'],
    'js/quest/view.js': ['zusammenfuehrung', 'zusammenfuehrung'],
    'js/quest/schritte.js': ['m11-blackout-a', 'm03-expo-a', 'm10-uptober-a', 'm11-blackout-a'],
    'js/jahr/kern.js': ['m08-ibiza', 'm04-ostern-a', 'zusammenfuehrung', 'zusammenfuehrung', 'm01-wallstreet-a', 'm01-wallstreet-a', 'zusammenfuehrung', 'zusammenfuehrung', 'm04-ostern-b', 'm04-ostern-b', 'm08-ibiza', 'm03-expo-b'],
  };
  for (const f of DATEIEN) {
    const s = read(f), auf = [...s.matchAll(/\/\/ >>> jahr:([a-z0-9-]+)/g)].map(x => x[1]), bloecke = s.match(/\/\/ >>> jahr:[a-z0-9-]+[\s\S]*?\/\/ <<</g) || [];
    assert.deepEqual(auf, ERWARTET[f], `${f}: Blöcke in dieser Reihenfolge`);
    assert.equal(bloecke.length, auf.length, `${f}: jeder Block ist geschlossen`);
    for (const b of bloecke) assert.doesNotMatch(b.replace(/\/\/[^\n]*/g, ''), /['"`]m(0[1-9]|1[0-2])-|monat\s*===|\.id\s*===\s*['"]m\d/, `${f}: Block nennt einen Monat im Code\n${b.slice(0, 200)}`);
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
  // Brennende Ziele außerhalb des Bruchs: „Ein Ranger …“ und „5 Bäume“ sind nur die Vorgabe (texts.spotted, objective.unit, fire.art)
  assert.match(mission('m06-sommerfest', 'm06-woche1').texts.spotted, /^Das Feuer ist entdeckt/);
  assert.match(view, /const treeArt = `art\/\$\{st\.mission\.fire\?\.art \|\| 'q-tree'\}\.png`;/);
  assert.match(view, /M\.padArt, M\.fire\?\.art/, 'das Bild der brennenden Ziele wird vorgeladen');
  assert.match(view, /msg\(st\.mission\.texts\?\.spotted \|\| 'Ein Ranger hat/);
  assert.match(screens, /const u = m\.objective\.unit \|\| \(m\.loot === 'q-sack'/);
  // Chip im Kampf: „Immobilien:“ nur bei Moshes Anzeige, in Monats-Arenen „Weg:“
  assert.deepEqual([chipLabel({ id: 'x', jahr: 'm05-zingst' }), chipLabel({ id: 'schanze' }), chipLabel(null)], ['Weg:', 'Immobilien:', 'Immobilien:']);
  // Abschluss ohne Belohnung stand als „Alles geschafft: “ mit leerem Ende im Event-Screen (js/jahr/ui.js braucht das DOM: Funktion aus dem Quelltext)
  const finalLabel = new Function('esc', 'rewardText', `return ${read('js/jahr/ui.js').match(/export const finalLabel = (f => [^\n]+);/)[1]}`)(s => s, () => 'X');
  assert.deepEqual([{ got: false }, { got: true }, { reward: { sats: 1 }, got: false }, { reward: { sats: 1 }, got: true }].map(finalLabel),
    ['Wenn alles geschafft ist', 'Alles geschafft', 'Alles geschafft: X', 'Abschluss-Belohnung abgeholt']);
  // Monate dürfen erst etwas öffnen, wenn der Startbildschirm weg ist (der Screen eines Systems lag unter dem Splash und war danach „gezeigt“)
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

// Browser-Prüfung Juni bis Dezember (m06, m07, m09, m10, m11, m12 und die Nachfrist): Was erst auf dem Bildschirm auffiel und behoben
// ist, bleibt behoben.
const { buildSetup } = await import('../../js/quest/missions.js');
const { giftInfo, controllerDoor, canClaimController, CONTROLLER_DOOR } = await import('../../js/bescherung.js');
const { ARENA_BY_ID: KERN_ARENEN, ARENAS: KERN_ARENA_LISTE } = await import('../../js/data.js');
const { ORT: M12_ORT } = await import('../../js/jahr/m12-lichterkrieg/b/system.js');

test('Browser-Prüfung m06–m12: Leisten, Dunkelheit, Schwebetexte und Festhalte-Texte der Quest', () => {
  const view = read('js/quest/view.js'), quest = read('css/quest.css');
  const mission = (monat, id) => J.monat(monat).a.missions.find(q => q.id === id);
  // Ofen, Zzz, Leiste, Licht und Takt: Die Füllung ist ein <span> und blieb als Inline-Element unsichtbar
  assert.match(quest, /\.q-x \.fill \{ display: block;/);
  // Takt: „Mutter Rubbert stimmt „O Tannenbaum“ an: Pause“ schob die Leiste bei 375 px aus dem Bild. Ab 35 Zeichen kleiner gesetzt;
  // kein Takt-Text des Jahres ist länger, als die kleine Schrift samt „: Pause“ fasst (48 Zeichen)
  assert.match(view, /classList\.toggle\('lang', \(tk\.label \|\| ''\)\.length > 34\)/);
  assert.match(quest, /\.q-takt\.lang b \{ font-size: 10px; letter-spacing: 0; \}/);
  const takte = MONATE.flatMap(m => (m.a?.missions || []).flatMap(q => [q.takt, ...(q.layouts || []).flatMap(l => [l.takt, ...(l.variants || []).map(v => v.takt)])].filter(Boolean).map(r => [q.id, r.label || 'Takt'])));
  assert.ok(takte.some(([id, l]) => id === 'm12-heiligabend' && l.length > 34), 'der Anlass ist noch da');
  assert.deepEqual(takte.filter(([, l]) => `${l}: Pause`.length > 48), []);
  // Dunkle Missionen: Zwei überlappende Lichtkreise löschten sich als ein Pfad mit fill('evenodd') gegenseitig aus
  assert.match(view, /function darkLayer\(\)/);
  assert.match(view, /globalCompositeOperation = 'destination-out'/);
  assert.doesNotMatch(view, /\.fill\('evenodd'\)/);
  // Schwebetexte: breiter als die Ansicht = kleiner, am Rand = ins Bild
  assert.match(view, /if \(tw > vw - 12\) \{ size = Math\.max\(9, Math\.floor\(size \* \(vw - 12\) \/ tw\)\);/);
  assert.match(view, /pixelText\(t\.t, Math\.round\(s\.x\), Math\.round\(y\), t\.color, size\);/);
  // Wer festhält, ohne zu reden, nennt es selbst (vorher überall „Festgequatscht!“)
  assert.match(view, /ENEMY_TYPES\[st\.enemies\[e\.enemy\]\?\.type\]\?\.heldText \|\| st\.mission\.texts\?\.held \|\| 'Festgequatscht!'/);
  const typ = (monat, id) => J.monat(monat).a.enemies[id].heldText;
  assert.deepEqual([typ('m06-sommerfest', 'm06-muecke'), typ('m07-splash', 'm07-kid'), typ('m07-splash', 'm07-schwan'), typ('m07-splash', 'm07-dlrg-boot'), typ('m09-mosel', 'm09-schwan'), typ('m09-mosel', 'm09-dampfer'), typ('m11-blackout', 'm11-hund')],
    ['Gestochen!', 'Getroffen!', 'Angefaucht!', 'Aufgehalten!', 'Angefaucht!', 'Aufgehalten!', 'Gestellt!']);
  // Texte, die aus dem Bruch und aus dem Shop kamen
  assert.match(mission('m06-sommerfest', 'm06-woche1').texts.spotted, /^Das Feuer ist entdeckt\./);
  assert.equal(mission('m06-sommerfest', 'm06-finale').texts.cost, 'Bei Moshe gekauft');
  // fest: Hildegard auf der Rutsche startet immer oben (die Runde wurde gedreht, in der Hälfte der Starts stand sie schon unten)
  const splash = mission('m07-splash', 'm07-splash');
  for (const l of splash.layouts) for (const v of l.variants) {
    const start = new Set(Array.from({ length: 40 }, (_, seed) => { const e = buildSetup(splash, { layoutId: l.id, variantId: v.id, seed }).enemies.find(x => x.type === 'm07-rutscherin'); return `${e.at[0]},${e.at[1]}`; }));
    assert.equal(start.size, 1, `${l.id}/${v.id}: ein Startplatz`);
  }
  assert.match(read('js/quest/missions.js'), /if \(k && !e\.fest\) \{ patrol = rot\(patrol, k\);/);
});

test('Browser-Prüfung m06–m12: Event-Screen, Kampf, Karte und Monats-Screens bei 375 px', () => {
  const app = read('js/app.js');
  // Missionskarten zeigten den ganzen Intro-Text
  assert.match(read('js/jahr/ui.js'), /<span class="sub jahr-kurz">/);
  assert.match(read('css/jahr.css'), /\.jahr-kurz \{[^}]*-webkit-line-clamp: 3/);
  assert.doesNotMatch(read('js/jahr/ui.js'), /geht noch bis \$\{J\.datum\(c\.bis\)\}\.<\/p>/, 'Nachfrist-Hinweis ohne doppelten Punkt');
  // Kampf: Betäubung am eigenen Feld (Wasserstand im Hausanschluss); Arena-Bildschirm und Sieg nennen dieselbe Belohnung
  assert.match(read('js/battle-ui.js'), /classList\.toggle\('me-stunned', f\.status\.stunUntil > t\)/);
  assert.match(read('css/jahr/m07-splash-b.css'), /#screen-battle\[data-arena="m07-hausanschluss"\]\.me-stunned \.fx::before/);
  assert.equal(app.match(/reward: Math\.round\(arenaReward\(level\) \* mods\.reward\)/g).length, 2, 'Arena-Screen (Karte und Event) rechnet den Faktor des Monats ein');
  // Feuerwerk lief über Kampf und Quest weiter
  assert.match(app, /const off = fwOn && \(FW_OFF\.includes\(current\) \|\| document\.hidden\);/);
  assert.match(app, /\$\('#fireworks'\)\.style\.visibility = off \? 'hidden' : '';/);
  // Monats-Screens
  assert.match(read('css/jahr/m09-mosel-b.css'), /\.m09b-wahl \{[^}]*grid-auto-rows: max-content/, 'Motive in der dritten Zeile lagen übereinander');
  assert.match(read('css/jahr/m11-blackout-b.css'), /@media \(max-width: 400px\) \{ \.m11b-qtext b \{ font-size: 14px; \} \}/, '„Taschenlampe“ passt in den Knopf');
  assert.match(read('js/jahr/m10-uptober/b/system.js'), /n > UPTOBER\.ziel \? `\$\{n\} Stempel` : `\$\{n\} von \$\{UPTOBER\.ziel\} Stempeln`/, 'kein „11 von 10“');
  assert.match(read('js/jahr/m07-splash/welt.js'), /const stand = \(n, max\) => \(n > max \? `\$\{n\}` : `\$\{n\} von \$\{max\}`\);/, 'kein „17 von 6“');
});

test('Browser-Prüfung m06–m12: Schilder und Häuser auf der Karte decken sich nicht (Zoom 16)', () => {
  // 1 px ≈ 1,49 m: Arena-Schild 48 px, Haus 64 px. Schilder dürfen sich wie Schanze und Keller versetzt überlappen, aber nie deckungsgleich sein.
  const px = (a, b) => [Math.abs(a.lon - b.lon) * 69_540 / 1.492, Math.abs(a.lat - b.lat) * 111_320 / 1.492];
  const alle = [...KERN_ARENA_LISTE.filter(a => Number.isFinite(a.lat)).map(a => ({ id: a.id, lat: a.lat, lon: a.lon, von: '0000', bis: '9999' })),
    ...MONATE.flatMap(m => (m.b.arenas || []).filter(a => Number.isFinite(a.lat)).map(a => ({ id: a.id, lat: a.lat, lon: a.lon, von: a.from || m.from, bis: a.bleibt ? '9999' : a.to || m.to })))];
  const gleich = [];
  for (let i = 0; i < alle.length; i++) for (let j = i + 1; j < alle.length; j++) {
    const [x, y] = px(alle[i], alle[j]);
    if (alle[i].von <= alle[j].bis && alle[j].von <= alle[i].bis && x < 10 && y < 10) gleich.push(`${alle[i].id} = ${alle[j].id}`);
  }
  assert.deepEqual(gleich, [], 'Grillplatz der Rubberts stand genau auf dem Jobcenter (beide bleiben)');
  const grill = alle.find(a => a.id === 'm06-grillplatz');
  for (const id of ['worringen', 'keller', 'm05-jobcenter']) { const [x, y] = px(grill, alle.find(a => a.id === id)); assert.ok(x >= 48 || y >= 48, `Grillplatz frei von ${id}`); }
  assert.ok(J.meter(grill, KERN_ARENEN.worringen) < 150, 'von der Schanze aus in Reichweite');
  // Hildegards Haus (Dezember, bleibt nach einem Sieg) hing hinter dem Schild von Viktors Wohnung (April, bleibt)
  for (const a of alle.filter(a => a.bis >= '2027-11-28')) for (const k of ['h', 'r']) { const [x, y] = px(M12_ORT[k], a); assert.ok(x >= 56 || y >= 56, `Haus ${k} frei von ${a.id}`); }
});

test('Bescherung: Michas PS3 nennt die Tür des laufenden Kalenders (2026 Tür 19, 2027 Tür 9), und der Bonus hängt an genau dieser Tür', () => {
  const stand = (tueren, controller) => ({ sats: 0, items: { supercoin: 0 }, event: { doors: Object.fromEntries(tueren.map(d => [d, true])), gifts: { 26: { controller } } } });
  at('2026-12-26T12:00');
  assert.deepEqual([controllerDoor(), CONTROLLER_DOOR, DOORS[18].title], [19, 19, 'Der letzte Controller'], '2026 unverändert');
  assert.match(giftInfo(stand([], false), 26).text, /gibt es hinter Tür 19,/);
  assert.match(giftInfo(stand([19], true), 26).text, /hinter Tür 19 geholt/);
  assert.deepEqual([canClaimController(stand([19], false)), canClaimController(stand([9], false))], [true, false]);
  at('2027-12-26T12:00');
  assert.deepEqual([controllerDoor(), doorList()[8].title, doorList()[8].place], [9, 'Die Weihnachts-PS3', 'Bei Micha, PS3-Lager']);
  assert.match(giftInfo(stand([], false), 26).text, /gibt es hinter Tür 9,/);
  assert.match(giftInfo(stand([9], true), 26).text, /hinter Tür 9 geholt/);
  assert.deepEqual([canClaimController(stand([9], false)), canClaimController(stand([19], false))], [true, false], '2027 zählt Tür 9, nicht mehr Tür 19 (Eiswein)');
  const s = { ...stand([9], false), profile: { nickname: 'x' }, abilities: {} };
  delete s.event.gifts[26];
  assert.equal(openGift(s, 26, season(new Date('2027-12-26T12:00')), { now: +new Date('2027-12-26T12:00') })?.sats, 5000, 'mit Tür 9 gibt es am 26.12.2027 die PS3 mit Controller');
  assert.doesNotMatch(read('js/bescherung.js').replace(/\/\/[^\n]*/g, ''), /Tür 19/, 'kein Text nennt die Nummer fest');
  at('2026-12-26T12:00');
});
