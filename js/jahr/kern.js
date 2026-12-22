// Jahresplan 2027: der Monats-Rahmen. Rein, ohne DOM (test/jahr/*.test.mjs). Ein Monat ist ein Ordner js/jahr/<id>/ mit zwei
// Einstiegsdateien: missionen.js (Agent A) und welt.js (Agent B). installMonth() hängt beide über feste Erweiterungspunkte ins Spiel:
// in die Tabellen des Kerns (Bosse, Arenen, Gegnertypen, Schauplätze, Missionen, Fähigkeiten) und in die Haken aus js/ext.js.
// Der Kern importiert nie etwas aus js/jahr/: Wer die Monate braucht (js/app.js, tools/online-sync.mjs, Tests), lädt js/jahr/index.js.
// Datenformen und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Monats-Agenten fassen diese Datei nie an.
import { CONST, ARENA_BY_ID, BOSSES, LINES, RUETHERS, RUETHER_BY_ID, RARITY_BY_ID, setLineMix } from '../data.js';
import { EXT } from '../ext.js';
import { now } from '../clock.js';
import { addEnemyTypes } from '../quest/engine.js';
import { THEMES } from '../quest/draw.js';
import { MISSION_BY_ID } from '../quest/missions.js';
import { EVENT_BY_ID } from '../quest/advent-missions.js';
import { EVENT_ABILITIES } from '../quest/abilities.js';
import { registerKind, registerSyncField } from '../online-merge.js';
import { questResult, grantRuether, skinDex } from '../progress.js';

// ---------- Zeit ----------
// Daten als 'JJJJ-MM-TT' oder 'JJJJ-MM-TTThh:mm' in Ortszeit. von = Beginn; bis = Ende (ohne Uhrzeit: Ende dieses Tages, also inklusive).
const parts = s => { const [d, t = ''] = String(s).split('T'), [y, m, day] = d.split('-').map(Number), [h = 0, mi = 0] = t ? t.split(':').map(Number) : []; return { y, m, day, h, mi, time: !!t }; };
export const von = s => { const p = parts(s); return new Date(p.y, p.m - 1, p.day, p.h, p.mi).getTime(); };
export const bis = s => { const p = parts(s); return p.time ? von(s) : new Date(p.y, p.m - 1, p.day + 1).getTime(); };
// f = [von, bis] (eins davon darf fehlen = offen) oder ein einzelner Tag als Text
export const imFenster = (f, t = now()) => { const [a, b] = typeof f === 'string' ? [f, f] : f || []; return (!a || +t >= von(a)) && (!b || +t < bis(b)); };
export const datum = s => { const p = parts(s); return `${p.day}.${p.m}.`; };

// ---------- Registry ----------
const MONTHS = new Map(), THEME_BG = {}, HQ = [], KEY = /^[\w-]{1,48}$/;
export const monate = () => [...MONTHS.values()];
export const monat = id => MONTHS.get(id) || null;
const aktive = (t = now()) => monate().filter(m => imFenster([m.from, m.to], t));
const gestartete = (t = now()) => monate().filter(m => +t >= von(m.from));
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const obj = v => (plain(v) ? v : {});
const nat = n => (Number.isFinite(+n) ? Math.max(0, Math.floor(+n)) : 0);
const fail = (m, text) => { throw new Error(`Jahr ${m.id}: ${text}`); };

// Zeit-Info eines Monats für seine Haken: aktiv (im Fenster), gestartet, vorbei, teil[name], tag[name] (aus welt.js teile/tage)
export function zeit(m, t = now()) {
  const b = m.b || {}, teil = {}, tag = {};
  for (const [k, f] of Object.entries(b.teile || {})) teil[k] = imFenster(f, t);
  for (const [k, d] of Object.entries(b.tage || {})) tag[k] = imFenster(d, t);
  return { id: m.id, now: new Date(+t), aktiv: imFenster([m.from, m.to], t), gestartet: +t >= von(m.from), vorbei: +t >= bis(m.to), teil, tag };
}
// Fenster eines Bausteins (Arena, Variante): teil = Name aus welt.js teile, sonst from/to, sonst das Fenster des Monats
const fensterOf = (m, x) => (x.teil ? m.b.teile?.[x.teil] || fail(m, `Teilfenster ${x.teil} fehlt`) : [x.from || m.from, x.to || m.to]);

// m = { id, name, from, to, a (missionen.js), b (welt.js) }. Wirft bei doppelten Kennungen oder fehlenden Pflichtfeldern:
// lieber beim Start (und im Test) scheitern als im Spiel still etwas überschreiben.
export function installMonth(m) {
  if (!/^m\d\d-[a-z0-9]+$/.test(m?.id || '') || MONTHS.has(m.id)) throw new Error(`Jahr: Monat ${m?.id} geht nicht`);
  if (!(bis(m.to) > von(m.from))) fail(m, 'Fenster fehlt');
  const a = m.a || {}, b = m.b || {};
  // ----- A: Missionen -----
  addEnemyTypes(a.enemies);
  for (const [id, t] of Object.entries(a.themes || {})) { if (THEMES[id] && THEMES[id] !== t) fail(m, `Schauplatz ${id} gibt es schon`); THEMES[id] = t; }
  Object.assign(THEME_BG, a.themeBg);
  for (const q of a.missions || []) {
    if (!q?.id || MISSION_BY_ID[q.id] || (EVENT_BY_ID[q.id] && EVENT_BY_ID[q.id] !== q)) fail(m, `Mission ${q?.id} gibt es schon`);
    EVENT_BY_ID[q.id] = q;
  }
  for (const [id, x] of Object.entries(a.abilities || {})) {
    if (EVENT_ABILITIES[id] || !x.stages?.length || !Array.isArray(x.units)) fail(m, `Fähigkeit ${id} geht nicht`);
    EVENT_ABILITIES[id] = { id, unit: null, kind: 'event', event: true, target: x.stages[0].target, texts: [], ...x, icon: `art/${x.icon}.png`, jahr: m.id };
  }
  for (const ev of a.events || []) {
    if (!ev.id || !plain(ev.missions)) fail(m, 'Event ohne id oder missions');
    for (const [id, d] of Object.entries(ev.missions)) {
      if (!EVENT_BY_ID[id]) fail(m, `Event ${ev.id}: Mission ${id} fehlt in missions`);
      if (EXT.questSats[id]) fail(m, `Mission ${id} steht in zwei Events`);
      // Tabelle für questResult: bezahlt wird je Erfolg again, der Rest von sats kommt einmalig mit dem ersten Erfolg (finishMission).
      // hq = bleibt dauerhaft in der Haunebu-Quest-Liste und zahlt wie die alten Haunebu-Quests jedes Mal voll (table überschreibt).
      EXT.questSats[id] = d.hq ? d.table || { coin: 0, base: nat(d.sats), done: 0 } : { coin: 0, base: againOf(d), done: 0 };
      if (d.hq) HQ.push({ m, ev, id, d });
    }
  }
  // ----- B: Welt -----
  for (const [id, d] of Object.entries(b.bosses || {})) {
    if (BOSSES[id] || !d.fast || !Array.isArray(d.charged) || !(d.btc > 0)) fail(m, `Boss ${id} geht nicht`);
    BOSSES[id] = { ...d, id };
  }
  for (const [id, l] of Object.entries(b.lines || {})) { if (LINES[id]) fail(m, `Sprüche für ${id} gibt es schon (vorhandene Figuren über mix oder patches)`); LINES[id] = l; }
  for (const x of b.arenas || []) {
    const ids = x.bosses || [x.boss];
    if (!x.id || ARENA_BY_ID[x.id] || !x.name || !ids.length || ids.some(id => !BOSSES[id])) fail(m, `Arena ${x?.id} geht nicht`);
    fensterOf(m, x);
    ARENA_BY_ID[x.id] = { extra: true, address: m.name, ...x, boss: ids[0], jahr: m.id }; // extra: zählt nie für „alle Arenen“
  }
  for (const k of b.skins || []) {
    if (!KEY.test(k.id || '') || EXT.skins[k.id] || ['fest', 'party'].includes(k.id) || !k.name) fail(m, `Variante ${k?.id} geht nicht`);
    fensterOf(m, k);
    EXT.skins[k.id] = { ...k, jahr: m.id };
  }
  for (const [name, def] of Object.entries(b.online?.kinds || {})) registerKind(name, def);
  for (const [name, f] of Object.entries(b.online?.sync || {})) registerSyncField(name, f);
  MONTHS.set(m.id, m);
  return m;
}

// ---------- Spielstand: save.jahr[<monat>] ----------
// { ev: { chap: { kapitel: true }, fin: { event: true } }, picks: [{ rarity, skin, why }] (offene „Rüther nach Wahl“), inv: { name: n }
// (Material, Batterien …: Belohnungen von A, verbraucht von B), ab: { fähigkeit: true }, locks: [uid] (gesperrte Exemplare),
// sys: Teil des Monats-Systems (welt.js system.clean prüft ihn beim Laden) }
const flags = o => Object.fromEntries(Object.keys(obj(o)).filter(k => KEY.test(k)).slice(0, 200).map(k => [k, true]));
function cleanSys(m, raw) {
  const c = m?.b?.system?.clean;
  if (!c) return plain(raw) ? raw : null;
  try { return c(raw ?? null); } catch { try { return c(null); } catch { return null; } } // kaputter Teil: frisch statt Absturz
}
function cleanMonth(m, raw) {
  const r = obj(raw);
  return {
    ev: { chap: flags(obj(r.ev).chap), fin: flags(obj(r.ev).fin) },
    picks: (Array.isArray(r.picks) ? r.picks : []).filter(p => plain(p) && Object.hasOwn(RARITY_BY_ID, p.rarity)).slice(0, 20)
      .map(p => ({ rarity: p.rarity, ...(typeof p.skin === 'string' && Object.hasOwn(EXT.skins, p.skin) && { skin: p.skin }), why: typeof p.why === 'string' ? p.why.slice(0, 80) : '' })),
    inv: Object.fromEntries(Object.entries(obj(r.inv)).filter(([k]) => KEY.test(k)).slice(0, 100).map(([k, v]) => [k, nat(v)])),
    ab: Object.fromEntries(Object.keys(obj(r.ab)).filter(k => EVENT_ABILITIES[k]?.jahr).map(k => [k, true])),
    locks: [...new Set((Array.isArray(r.locks) ? r.locks : []).filter(u => typeof u === 'string'))].slice(0, 500),
    sys: cleanSys(m, r.sys),
  };
}
// Unbekannte Schlüssel (Monat in diesem Stand der App nicht eingehängt) bleiben als Objekte erhalten, damit nichts verloren geht
export function cleanJahr(raw) {
  const out = {};
  for (const [k, v] of Object.entries(obj(raw))) if (MONTHS.has(k)) out[k] = cleanMonth(MONTHS.get(k), v); else if (KEY.test(k) && plain(v)) out[k] = v;
  return out;
}
export function monthSave(save, id) { const j = (save.jahr ||= {}); return (j[id] ||= cleanMonth(MONTHS.get(id), null)); }
const peek = (save, id) => save?.jahr?.[id] || null; // nur lesen, legt nichts an

// ---------- Belohnungen ----------
// rw = { sats, coins (Super-Münzen), give: { name: n } (Material ins Monats-Inventar), ability: 'id' (Event-Fähigkeit),
//        ruether: { rarity, skin, id: 'choice' | 'random' | '<rüther>' } }. Liefert die Zeilen für die Anzeige.
export function applyReward(save, m, rw, why = '', rng = Math.random) {
  const out = [], j = monthSave(save, m.id), fmt = n => n.toLocaleString('de-DE');
  if (!rw) return out;
  if (rw.sats) { save.sats += nat(rw.sats); out.push(`+${fmt(nat(rw.sats))} Sats`); }
  if (rw.coins) { save.items.supercoin = nat(save.items.supercoin) + nat(rw.coins); out.push(`+${nat(rw.coins)} Super-Münzen`); }
  for (const [k, n] of Object.entries(rw.give || {})) if (KEY.test(k)) { j.inv[k] = nat(j.inv[k]) + nat(n); out.push(`+${nat(n)} ${rw.names?.[k] || k}`); }
  if (rw.ability && EVENT_ABILITIES[rw.ability]?.jahr) { j.ab[rw.ability] = true; out.push(`Neue Fähigkeit: ${EVENT_ABILITIES[rw.ability].name}`); }
  const r = rw.ruether;
  if (r) {
    const rarity = Object.hasOwn(RARITY_BY_ID, r.rarity) ? r.rarity : 'legendaer', skin = Object.hasOwn(EXT.skins, r.skin || '') ? r.skin : null;
    const name = `${RARITY_BY_ID[rarity].name}${skin ? `, ${EXT.skins[skin].name}` : ''}`;
    if (r.id === 'choice' || !r.id) { j.picks.push({ rarity, ...(skin && { skin }), why }); out.push(`Ein Rüther nach Wahl (${name})`); }
    else {
      const pool = RUETHERS.filter(x => !EXT.skins[skin]?.only || EXT.skins[skin].only.includes(x.id));
      const id = r.id === 'random' ? pool[Math.floor(rng() * pool.length) % pool.length].id : r.id;
      if (grantRuether(save, id, rarity, skin, Date.now())) out.push(`${RUETHER_BY_ID[id].name} (${name})`);
    }
  }
  return out;
}
// Offener „Rüther nach Wahl“: { monat, pick: { rarity, skin, why }, options: [Rüther-ids] } oder null; claimPick löst ihn ein
export function pendingPick(save) {
  for (const [id, v] of Object.entries(save?.jahr || {})) {
    const p = MONTHS.has(id) && v?.picks?.[0];
    if (p) return { monat: id, pick: p, options: RUETHERS.filter(x => !EXT.skins[p.skin]?.only || EXT.skins[p.skin].only.includes(x.id)).map(x => x.id) };
  }
  return null;
}
export function claimPick(save, monatId, ruetherId) {
  const j = peek(save, monatId), p = j?.picks?.[0];
  if (!p || !RUETHER_BY_ID[ruetherId]) return null;
  j.picks.shift();
  return grantRuether(save, ruetherId, p.rarity, p.skin || null, Date.now());
}

// ---------- Events: Kapitel mit Missionen (missionen.js events) ----------
// Event = { id, title, intro, face, from, to, chapters: [{ id, title, text, missions: [ids], reward }], missions: { id: Def }, final: { text, reward } }
// Def   = { from, to, sats (einmalig beim ersten Erfolg, enthält again), again (jeder weitere Erfolg, Vorgabe 10 %), solo: 'rüther',
//           team: { min, max, only, exclude, fixed: [rüther …], hint }, recommend, needs: [Missions-ids], lock: 'Text', once: Belohnung, face, text, hq }
const againOf = d => nat(d.again ?? Math.round(nat(d.sats) * 0.1));
const doneQ = (save, id) => !!save?.questLog?.[id]?.done;
export const eventVisible = (m, ev, t = now()) => imFenster([ev.from || m.from, ev.to || m.to], t);
// 'hidden' (Datum noch nicht da oder vorbei: gar nicht anzeigen) | 'locked' (needs fehlt) | 'open' | 'done' (nochmal spielbar)
export function missionState(save, m, ev, id, t = now()) {
  const d = ev.missions[id];
  if (!d || !imFenster([d.from || ev.from || m.from, d.to || ev.to || m.to], t)) return 'hidden';
  if ((d.needs || []).some(q => !doneQ(save, q))) return 'locked';
  return doneQ(save, id) ? 'done' : 'open';
}
const chapterDone = (save, ev, c) => c.missions.every(id => doneQ(save, id));
export function eventView(save, m, ev, t = now()) {
  const j = peek(save, m.id), ids = Object.keys(ev.missions), card = id => {
    const d = ev.missions[id], q = EVENT_BY_ID[id];
    return { id, name: q.name, place: q.place || '', text: d.text || q.intro || '', face: d.face || d.solo || d.recommend || null, state: missionState(save, m, ev, id, t), from: d.from || null,
      sats: nat(d.sats), again: d.hq ? nat(d.sats) : againOf(d), solo: d.solo || null, lock: d.lock || '', log: save.questLog?.[id] || null };
  };
  const listed = new Set((ev.chapters || []).flatMap(c => c.missions));
  const chapters = [...(ev.chapters || []), ...(ids.some(id => !listed.has(id)) ? [{ id: '_rest', title: '', missions: ids.filter(id => !listed.has(id)) }] : [])]
    .map(c => ({ id: c.id, title: c.title || '', text: c.text || '', reward: c.reward || null, got: !!j?.ev.chap[c.id], done: chapterDone(save, ev, c), missions: c.missions.map(card).filter(x => x.state !== 'hidden') }))
    .filter(c => c.missions.length);
  return { id: ev.id, title: ev.title || m.name, intro: ev.intro || '', face: ev.face || null, chapters, done: ids.filter(id => doneQ(save, id)).length, total: ids.length,
    final: ev.final ? { text: ev.final.text || '', reward: ev.final.reward || null, got: !!j?.ev.fin[ev.id] } : null };
}
// Wo eine Mission steht: { m, ev, def } oder null
export function findMission(id) {
  for (const m of monate()) for (const ev of m.a?.events || []) if (ev.missions[id]) return { m, ev, def: ev.missions[id] };
  return null;
}
// Team-Regel für die Team-Wahl (wie xmas.js teamRule): fixed = feste Besetzung ohne Wahl, only/exclude schränken ein
export function teamRule(def) {
  const t = def.team || {}, all = RUETHERS.map(r => r.id);
  return { min: t.min ?? 1, max: t.max ?? CONST.TEAM_SIZE, exclude: [...new Set([...(t.exclude || []), ...(t.only ? all.filter(id => !t.only.includes(id)) : [])])], fixed: def.solo ? [def.solo] : t.fixed || null, hint: t.hint || '' };
}
// Mission geschafft oder gescheitert: bucht über questResult (Tabelle EXT.questSats: again je Erfolg, Trostgeld, Strafe, Bestwert,
// save.questLog), dazu einmalig der Rest von sats und once, dann Kapitel- und Abschlussbelohnung. XP gibt der Aufrufer (reward.xp).
// Rückgabe { reward (wie questResult), gained: [{ title, lines }] (für Toasts/Ergebnis), first }.
export function finishMission(save, id, summary, rng = Math.random) {
  const hit = findMission(id);
  if (!hit) return null;
  const { m, ev, def } = hit, j = monthSave(save, m.id), gained = [];
  const reward = questResult(save, id, summary.result, summary.score, summary.alarmFree, { kieser: summary.kieser, fine: summary.fine, cost: summary.cost });
  if (reward?.firstDone && !def.hq) {
    const bonus = Math.max(0, nat(def.sats) - againOf(def));
    save.sats += bonus; reward.sats += bonus;
    const lines = applyReward(save, m, def.once, EVENT_BY_ID[id].name, rng);
    if (lines.length) gained.push({ title: EVENT_BY_ID[id].name, lines });
  }
  for (const c of ev.chapters || []) {
    if (!c.reward || j.ev.chap[c.id] || !c.missions.includes(id) || !chapterDone(save, ev, c)) continue;
    j.ev.chap[c.id] = true;
    gained.push({ title: `Kapitel geschafft${c.title ? `: ${c.title}` : ''}`, lines: applyReward(save, m, c.reward, c.title || ev.title || m.name, rng) });
  }
  if (ev.final && !j.ev.fin[ev.id] && Object.keys(ev.missions).every(q => doneQ(save, q))) {
    j.ev.fin[ev.id] = true;
    gained.push({ title: `${ev.title || m.name}: alles geschafft`, lines: applyReward(save, m, ev.final.reward, ev.title || m.name, rng), final: true });
  }
  emit('quest', { id, result: summary.result, first: !!reward?.firstDone, summary });
  return { reward, gained, first: !!reward?.firstDone, m, ev, def };
}

// ---------- Arenen und Bosse (welt.js arenas, bosses, patches, battle) ----------
// Arena = { id, name, address, boss | bosses: [ids nacheinander], levels, levelUnit, bg (Bildpfad), teil | from/to, bleibt (dauerhaft ab
// from bzw. Monatsstart), charter (Fundament 2: Ziel der Charter-Haunebu; dann lat/lon), prize (Belohnung bei der ersten Meisterung),
// refund (Faktor: im Kampf genommene Sats gibt es bei Sieg mal 1 + refund zurück), text }
export const arenaVisible = (m, a, t = now()) => (a.bleibt ? +t >= von(a.from || m.from) : imFenster(fensterOf(m, a), t));
export const arenasNow = (t = now()) => monate().flatMap(m => (m.b?.arenas || []).filter(a => arenaVisible(m, a, t)).map(a => ARENA_BY_ID[a.id]));
// Boss mit den laufenden Patches: patches = [{ boss, from, to, charged: [dazu], fast, rules: [dazu], lines }] erweitert vorhandene Bosse
export function bossDef(id, t = now()) {
  let d = BOSSES[id];
  for (const m of gestartete(t)) for (const p of m.b?.patches || []) {
    if (p.boss !== id || !imFenster([p.from || m.from, p.to], t)) continue;
    d = { ...d, ...(p.fast && { fast: p.fast }), ...(p.charged && { charged: [...d.charged, ...p.charged] }), ...(p.rules && { rules: [...(d.rules || []), ...p.rules] }) };
  }
  return d;
}
// Faktoren für einen Kampf aus allen begonnenen Monaten: battle(ctx) → { hp, reward, power, attacks } (fehlende = 1).
// attacks = { 'Name der Spezial-Attacke': Faktor } auf den Schaden einer Attacke des eigenen Teams (0 = die Attacke fehlt in diesem Kampf).
// ctx = { z, arena, boss, team: [Rüther-ids], done(missionsId), save (nur lesen) }; arena.id ist im Wildkampf 'wild', gegen Hitler 'haunebu'
// (dort zählen nur power und attacks).
export function battleMods(save, arena, team = [], t = now()) {
  const k = { hp: 1, reward: 1, power: 1 }, attacks = {};
  for (const m of gestartete(t)) {
    const r = safe(m, 'battle', () => m.b?.battle?.({ z: zeit(m, t), arena, boss: arena.boss, team, done: id => doneQ(save, id), save }));
    for (const f of Object.keys(k)) if (Number.isFinite(r?.[f]) && r[f] > 0) k[f] *= r[f];
    for (const [name, f] of Object.entries(r?.attacks || {})) if (Number.isFinite(f) && f >= 0) attacks[name] = (attacks[name] ?? 1) * f;
  }
  return Object.keys(attacks).length ? { ...k, attacks } : k;
}
// Faktoren auf ein Kampf-Team anwenden (Kämpfer aus makeFighter): Stärke, Schaden einzelner Attacken, gesperrte Attacken (Faktor 0)
export function modTeam(team, mods) {
  if (mods.power === 1 && !mods.attacks) return team;
  return team.map(f => ({ ...f, power: f.power * mods.power, ...(mods.attacks && { attacks: f.attacks.filter(a => mods.attacks[a.name] !== 0).map(a => (mods.attacks[a.name] != null && a.damage ? { ...a, damage: Math.round(a.damage * mods.attacks[a.name]) } : a)) }) }));
}
// Nach einem Arenasieg: Preis der ersten Meisterung, Haken arenaWin. Rückgabe: Zeilen für die Anzeige
export function arenaWon(save, arena, { level, mastered, first }, rng = Math.random) {
  const m = MONTHS.get(arena.jahr), lines = m && arena.prize && mastered && first ? applyReward(save, m, arena.prize, arena.name, rng) : [];
  emit('arenaWin', { arena: arena.id, level, mastered, first });
  return lines;
}

// ---------- Haken der Welt (welt.js), nur im Fenster ----------
function safe(m, name, fn) { try { return fn() ?? null; } catch (e) { console.warn(`Jahr ${m.id}: ${name}`, e); return null; } }
const hook = (m, name, ...args) => safe(m, name, () => m.b?.[name]?.(zeit(m), ...args));
const firstOf = (name, ...args) => { for (const m of aktive()) { const r = hook(m, name, ...args); if (r) return r; } return null; };
const skinAktiv = (k, t = now()) => { const m = MONTHS.get(k.jahr); return !!m && imFenster(fensterOf(m, k), t); };
// Spawn-Regeln: Varianten im Fenster [{ id, share, only }], weights { rüther: n }, double (mehr Spawns wie in der Rüther-Stunde)
export function spawnRules(t = now()) {
  const skins = Object.values(EXT.skins).filter(k => k.share > 0 && skinAktiv(k, t)).map(k => ({ id: k.id, share: k.share, ...(k.only && { only: k.only }) }));
  const out = { skins, weights: null, double: false };
  for (const m of aktive(t)) { const r = safe(m, 'spawn', () => m.b?.spawn?.(zeit(m, t))); if (r?.weights) out.weights = { ...out.weights, ...r.weights }; if (r?.double) out.double = true; }
  return out;
}
// Sprüche der laufenden Monate (mix) und der Patches; die App reicht sie an data.js setLineMix
export function lineMix(t = now()) {
  const out = {}, add = l => { for (const [id, kinds] of Object.entries(l || {})) for (const [k, list] of Object.entries(kinds)) ((out[id] ||= {})[k] ||= []).push(...list); };
  for (const m of aktive(t)) add(safe(m, 'mix', () => m.b?.mix?.(zeit(m, t))));
  for (const m of gestartete(t)) for (const p of m.b?.patches || []) if (p.lines && imFenster([p.from || m.from, p.to], t)) add({ [p.boss]: p.lines });
  return Object.keys(out).length ? out : null;
}
// Alles, was die App beim Look-Wechsel braucht: data-jahr am body (ids der laufenden Monate und ihr look), Sprüche, Ticker
export function look(t = now()) {
  const ms = aktive(t), mix = lineMix(t);
  setLineMix(mix);
  return { ids: ms.map(m => m.id), looks: ms.map(m => hook(m, 'look')).filter(Boolean), news: ms.flatMap(m => hook(m, 'news') || []) };
}
export const stopRules = () => firstOf('stops');
export const deco = pos => aktive().flatMap(m => (hook(m, 'deco', pos, apiFor(m)) || []).map(d => ({ ...d, jahr: m.id })));
export const decoTap = d => { const m = MONTHS.get(d.jahr); if (m) safe(m, 'onDeco', () => m.b?.onDeco?.(d, apiFor(m))); };
export const shopItems = () => aktive().flatMap(m => (hook(m, 'shop', apiFor(m)) || []).map(i => ({ ...i, jahr: m.id })));
// Kauf eines Monats-Artikels: Preis (mit Preisregel, außer fixed) abziehen, dann buy(api) des Monats. { ok, reason }
export function buyShop(save, id, mult = 1) {
  const item = shopItems().find(i => i.id === id), m = item && MONTHS.get(item.jahr);
  if (!item || item.off) return { ok: false, reason: 'unbekannt' };
  const cost = item.fixed ? nat(item.cost) : Math.ceil(nat(item.cost) * mult);
  if (save.sats < cost) return { ok: false, reason: 'sats' };
  save.sats -= cost;
  const r = safe(m, 'shop.buy', () => item.buy?.(apiFor(m))) || {};
  if (r.ok === false) { save.sats += cost; return { ok: false, reason: r.reason || 'nein' }; }
  emit('buy', { id, cost });
  return { ok: true, cost, text: r.text || '' };
}

// ---------- Erfolge (welt.js achievements: { id, name, desc, icon, when(save, ctx) }) ----------
// Geprüft, sobald der Monat begonnen hat (auch nach seinem Fenster: dauerhafte Arenen); vorher sind sie nirgends sichtbar.
export function checkAchievements(save, stamp = Date.now(), t = now()) {
  const fresh = [];
  for (const m of gestartete(t)) for (const a of m.b?.achievements || []) {
    if (save.achievements[a.id]) continue;
    const ctx = { z: zeit(m, t), done: id => doneQ(save, id), arena: id => ({ level: save.arenaLevels[id] || 1, mastered: !!save.arenaMastered[id] }), inv: k => nat(peek(save, m.id)?.inv[k]), sys: peek(save, m.id)?.sys || null };
    if (safe(m, `Erfolg ${a.id}`, () => a.when?.(save, ctx))) { save.achievements[a.id] = stamp; save.sats += CONST.ACHIEVEMENT_SATS; fresh.push(a); }
  }
  return fresh;
}

// ---------- System eines Monats (welt.js system) ----------
// env = Umgebung der App (js/jahr/ui.js setzt sie; Tests geben eine eigene): { getSave, persist, toast, popup, sfx, haptic, xp, open,
// back, busy, online, pos, kurs, charter }. Monate bekommen nie den Spielstand selbst, nur diese schmale Schnittstelle.
let env = { getSave: () => null };
export function setEnv(e) { env = { ...env, ...e }; }
export function apiFor(m) {
  const S = () => env.getSave(), mine = () => monthSave(S(), m.id);
  return {
    id: m.id, now, get z() { return zeit(m); },
    get state() { const j = mine(); return (j.sys ??= cleanSys(m, null) ?? {}); }, // eigener Teil im Spielstand (system.clean)
    save: () => env.persist?.(),
    sats: { get: () => nat(S().sats), add(n) { S().sats = nat(S().sats) + nat(n); return nat(n); }, take(n) { if (nat(S().sats) < nat(n)) return false; S().sats -= nat(n); return true; } },
    coins: { get: () => nat(S().items.supercoin), add(n) { S().items.supercoin = nat(S().items.supercoin) + nat(n); } },
    box: () => S().box.map(i => ({ ...i })), team: () => [...S().team],
    give: (id, rarity = 'legendaer', skin = null) => grantRuether(S(), id, rarity, skin, Date.now()),
    pick: (rarity = 'legendaer', skin = null, why = '') => { applyReward(S(), m, { ruether: { rarity, skin, id: 'choice' } }, why); }, // „Rüther nach Wahl“, die Oberfläche fragt
    lock(uids) { const own = new Set(S().box.map(i => i.uid)); mine().locks = [...new Set(uids)].filter(u => own.has(u)); }, // Exemplare sperren ([] = alle frei)
    inv: { get: k => nat(mine().inv[k]), add(k, n = 1) { const j = mine(); if (KEY.test(k)) j.inv[k] = nat(j.inv[k]) + nat(n); return nat(j.inv[k]); }, take(k, n = 1) { const j = mine(); if (nat(j.inv[k]) < nat(n)) return false; j.inv[k] -= nat(n); return true; }, all: () => ({ ...mine().inv }) },
    done: id => doneQ(S(), id), arena: id => ({ level: S().arenaLevels[id] || 1, mastered: !!S().arenaMastered[id] }), stats: () => ({ ...S().stats }),
    nickname: () => S().profile?.nickname || '',
    xp: n => env.xp?.(n), toast: (...a) => env.toast?.(...a), popup: o => env.popup?.(o) ?? Promise.resolve(null), sfx: n => env.sfx?.(n), haptic: p => env.haptic?.(p),
    open: () => env.open?.(m.id), back: () => env.back?.(), busy: () => !!env.busy?.(), pos: () => env.pos?.() ?? null,
    online: { get live() { return !!env.online?.live; }, send: (kind, d) => env.online?.sendExt?.(kind, d) ?? Promise.resolve(null), fach: kind => env.online?.ext?.(kind) ?? null,
      players: () => env.online?.players?.() ?? [], feed: (text, kind = 'achievement') => env.online?.postEvent?.(kind, text) },
    // nur Dezember 2027 („Gerüst 2026 läuft wieder“): Merker des Vorjahres leeren, damit Kalender, Bescherung und Wichteln neu beginnen
    weihnachtenNeu() { const e = (S().event ||= {}); e.doors = {}; e.gifts = {}; e.wichtel = null; },
    kurs: () => env.kurs?.() ?? null,          // Anschluss Fundament 2: BTC-Kurs aus state.json
    charter: id => env.charter?.(id) ?? false, // Anschluss Fundament 2: Charter-Haunebu zu einer Arena mit charter: true
  };
}
// Ereignisse der App an die Systeme aller begonnenen Monate: system.on = { catch, stop, arenaWin, quest, buy, pos, day }(e, api)
export function emit(name, e) { if (env.getSave()) for (const m of gestartete()) safe(m, `on.${name}`, () => m.b?.system?.on?.[name]?.(e, apiFor(m))); }
export function tick() { if (env.getSave()) for (const m of gestartete()) safe(m, 'tick', () => m.b?.system?.tick?.(apiFor(m))); }
// Einstiege der Systeme im Event-Screen: [{ monat, id, title, text, go, face, done, disabled }]
export const sections = () => aktive().flatMap(m => (safe(m, 'sections', () => m.b?.system?.sections?.(apiFor(m))) || []).map(s => ({ ...s, monat: m.id })));
export const onSection = (monatId, id) => { const m = MONTHS.get(monatId); if (m) safe(m, 'onSection', () => m.b?.system?.onSection?.(id, apiFor(m))); };
// sync-Felder für die Online-Welt (welt.js system.sync(api) → { feld: wert }), nur angemeldete Felder kommen an
export function syncFields() {
  const out = {};
  if (env.getSave()) for (const m of gestartete()) Object.assign(out, safe(m, 'sync', () => m.b?.system?.sync?.(apiFor(m))));
  return Object.keys(out).length ? out : undefined;
}

// ---------- Haken in js/ext.js setzen (einmal, beim Laden dieses Moduls) ----------
Object.assign(EXT, {
  save: cleanJahr,
  abilities: save => Object.values(save?.jahr || {}).flatMap(v => Object.keys(v?.ab || {})),
  item: id => { for (const m of aktive()) { const x = hook(m, 'items')?.[id]; if (x) return x; } return null; },
  stop: stopRules,
  shop: () => shopItems().map(({ buy, ...i }) => i),
  price: () => aktive().reduce((k, m) => { const p = hook(m, 'price'); return Number.isFinite(p) && p > 0 ? k * p : k; }, 1),
  band: () => firstOf('band'),
  achievements: () => gestartete().flatMap(m => (m.b?.achievements || []).map(({ when, ...a }) => a)),
  board: () => aktive().flatMap(m => hook(m, 'board') || []),
  dexRows: save => Object.values(EXT.skins).map(k => ({ id: k.id, name: k.name, only: k.only || null, has: skinDex(save, k.id) })).filter(r => r.has.length || skinAktiv(EXT.skins[r.id])),
  bg: theme => THEME_BG[theme] || null,
  hq: () => HQ.filter(h => +now() >= von(h.d.from || h.ev.from || h.m.from)).map(h => EVENT_BY_ID[h.id]),
  locked: save => new Set(Object.values(save?.jahr || {}).flatMap(v => (Array.isArray(v?.locks) ? v.locks : []))),
});
