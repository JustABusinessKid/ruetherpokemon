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
import { kursInfo } from '../kurs.js';
import { distance } from '../geo.js';
import { postfach, post } from './muster.js';

// ---------- Zeit ----------
// Daten als 'JJJJ-MM-TT' oder 'JJJJ-MM-TTThh:mm' in Ortszeit. von = Beginn; bis = Ende (ohne Uhrzeit: Ende dieses Tages, also inklusive).
const parts = s => { const [d, t = ''] = String(s).split('T'), [y, m, day] = d.split('-').map(Number), [h = 0, mi = 0] = t ? t.split(':').map(Number) : []; return { y, m, day, h, mi, time: !!t }; };
export const von = s => { const p = parts(s); return new Date(p.y, p.m - 1, p.day, p.h, p.mi).getTime(); };
export const bis = s => { const p = parts(s); return p.time ? von(s) : new Date(p.y, p.m - 1, p.day + 1).getTime(); };
// f = [von, bis] (eins davon darf fehlen = offen) oder ein einzelner Tag als Text
export const imFenster = (f, t = now()) => { const [a, b] = typeof f === 'string' ? [f, f] : f || []; return (!a || +t >= von(a)) && (!b || +t < bis(b)); };
export const datum = s => { const p = parts(s); return `${p.day}.${p.m}.`; };
// bis(s), n Tage später: Ende einer Nachfrist
const spaeter = (s, n) => { const p = parts(s); return new Date(p.y, p.m - 1, p.day + (p.time ? 0 : 1) + n, p.h, p.mi).getTime(); };

// ---------- Registry ----------
const MONTHS = new Map(), THEME_BG = {}, HQ = [], KEY = /^[\w-]{1,48}$/;
// intern: true = Dauer-Baustein des Fundaments (BTC-Kurs, js/jahr/btc.js): läuft über dieselben Haken, ist aber kein Monat des Plans
const alle = () => [...MONTHS.values()];
export const monate = () => alle().filter(m => !m.intern);
export const monat = id => MONTHS.get(id) || null;
const aktive = (t = now()) => alle().filter(m => imFenster([m.from, m.to], t));
const gestartete = (t = now()) => alle().filter(m => +t >= von(m.from));
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const obj = v => (plain(v) ? v : {});
const nat = n => (Number.isFinite(+n) ? Math.max(0, Math.floor(+n)) : 0);
const fail = (m, text) => { throw new Error(`Jahr ${m.id}: ${text}`); };

// Zeit-Info eines Monats für seine Haken: aktiv (im Fenster), gestartet, vorbei, teil[name], tag[name] (aus welt.js teile/tage),
// nach (Monat vorbei, aber eine Mission oder Arena von ihm steht noch in der Nachfrist; erst beim Lesen berechnet)
export function zeit(m, t = now()) {
  const b = m.b || {}, teil = {}, tag = {};
  for (const [k, f] of Object.entries(b.teile || {})) teil[k] = imFenster(f, t);
  for (const [k, d] of Object.entries(b.tage || {})) tag[k] = imFenster(d, t);
  // kurs: echter BTC-Kurs (js/kurs.js kursInfo) oder null, erst beim Lesen berechnet
  return { id: m.id, now: new Date(+t), aktiv: imFenster([m.from, m.to], t), gestartet: +t >= von(m.from), vorbei: +t >= bis(m.to), teil, tag, get kurs() { return kurs(t); }, get nach() { return nachfrist(m, t) > 0; } };
}
// Fenster eines Bausteins (Arena, Variante): teil = Name aus welt.js teile, sonst from/to, sonst das Fenster des Monats
const fensterOf = (m, x) => (x.teil ? m.b.teile?.[x.teil] || fail(m, `Teilfenster ${x.teil} fehlt`) : [x.from || m.from, x.to || m.to]);

// ---------- Nachfrist ----------
// nach: n an einer Event-Mission (missionen.js events[].missions[id]) oder an einer Arena (welt.js arenas[]): Nach dem Ende ihres
// Fensters bleibt sie noch n Tage spielbar, auch über das Ende ihres Events und ihres Monats hinaus. Der Termin (from) ändert sich nicht.
// In der Nachfrist bleibt nur der Einstieg zu ihr stehen (schau: eigener Banner, eigener Event-Screen); alle anderen Haken des Monats
// (Deko, Stops, Spawns, Shop, Look, Sprüche) hängen weiter am Fenster des Monats und sind aus.
// fristEnde: Ende der Nachfrist eines Fensters als Zeitpunkt (0 = es gibt keine). lauf: 0 = außerhalb, 1 = im Fenster, 2 = in der Nachfrist
const fristEnde = (f, nach) => { const b = typeof f === 'string' ? f : f?.[1]; return b && nat(nach) ? spaeter(b, nat(nach)) : 0; };
const lauf = (f, nach, t = now()) => (imFenster(f, t) ? 1 : +t < fristEnde(f, nach) && +t >= bis(typeof f === 'string' ? f : f[1]) ? 2 : 0);
const missionFenster = (m, ev, d) => [d.from || ev.from || m.from, d.to || ev.to || m.to];
// Monat vorbei und etwas von ihm steht noch in der Nachfrist: deren Ende als Zeitpunkt (das späteste), sonst 0
function nachfrist(m, t = now()) {
  if (+t < bis(m.to)) return 0;
  let ende = 0;
  const merk = (f, n) => { if (lauf(f, n, t) === 2) ende = Math.max(ende, fristEnde(f, n)); };
  for (const ev of m.a?.events || []) for (const d of Object.values(ev.missions)) merk(missionFenster(m, ev, d), d.nach);
  for (const a of m.b?.arenas || []) merk(fensterOf(m, a), a.nach);
  // >>> jahr:m08-ibiza  Warum: Im August hängt das Finale nicht an einer Event-Mission, sondern an der offenen Welt. nach: n am Monat selbst
  // (welt.js) lässt nach seinem Fenster n Tage lang stehen, was nach: true trägt (Charter-Ziel, Einstieg) und den Kopf.
  merk([m.from, m.to], m.b?.nach);
  // <<<
  return ende;
}

// m = { id, name, from, to, a (missionen.js), b (welt.js) }. Wirft bei doppelten Kennungen oder fehlenden Pflichtfeldern:
// lieber beim Start (und im Test) scheitern als im Spiel still etwas überschreiben.
// welt.js name(api) → Text: Der Name wechselt mit dem Spielstand (Februar: Der Ort wird umgetauft). Jede Stelle, die m.name liest (Titel des
// Event-Screens, Banner, Belohnungen), nennt dann den aktuellen; ohne Text gilt der feste.
export function installMonth(m) {
  if (!/^m\d\d-[a-z0-9]+$/.test(m?.id || '') || MONTHS.has(m.id)) throw new Error(`Jahr: Monat ${m?.id} geht nicht`);
  if (!(bis(m.to) > von(m.from))) fail(m, 'Fenster fehlt');
  const a = m.a || {}, b = m.b || {}, fest = m.name;
  if (b.name) Object.defineProperty(m, 'name', { get: () => safe(m, 'name', () => b.name(apiFor(m))) || fest });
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
      // >>> jahr:m04-ostern-a  Warum: „je mehr brennt, desto mehr Sats“ (Osterfeuer XXL) braucht Sats je Punkt (coin) auch bei einer
      // Mission, die nicht dauerhaft in der Haunebu-Liste bleibt. table galt bisher nur mit hq; ohne table bleibt alles, wie es war.
      EXT.questSats[id] = d.hq ? d.table || { coin: 0, base: nat(d.sats), done: 0 } : d.table || { coin: 0, base: againOf(d), done: 0 };
      // <<<
      if (d.hq) HQ.push({ m, ev, id, d });
    }
  }
  if (a.kalender) { // Adventskalender Jahr 2: 24 Türen, jede eine Mission aus missions
    const k = a.kalender;
    if (!Array.isArray(k.doors) || k.doors.length !== 24 || k.doors.some(d => !d?.id || !d.title || !(a.missions || []).some(q => q.id === d.id))) fail(m, 'Kalender braucht 24 Türen { id, title }, jede mit Mission in missions');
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
  if (b.geburtstag && !(/^\d\d-\d\d$/.test(b.geburtstag.tag || '') && typeof b.geburtstag.spieler === 'string' && b.geburtstag.spieler.length >= 2)) fail(m, 'geburtstag braucht tag (MM-TT) und spieler');
  for (const x of [...(b.sperren || []), ...(b.staerken || [])]) if (!x.grund || !(Array.isArray(x.kampf) || Array.isArray(x.quest))) fail(m, 'sperren/staerken brauchen grund und kampf oder quest');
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
  for (const [k, v] of Object.entries(obj(raw))) if (k === BASIS) out[k] = cleanBasis(v); else if (MONTHS.has(k)) out[k] = cleanMonth(MONTHS.get(k), v); else if (KEY.test(k) && plain(v)) out[k] = v;
  return out;
}
// save.jahr.basis: Stand der gemeinsamen Mechaniken (Fundament 2), gehört keinem Monat:
// fx: [{ id, k, until, text }] Sats-Faktoren auf Zeit, geb: { monat: Jahr } gefeierte Geburtstage, gruss: bis zu diesem Zeitpunkt sind
// Grüße des anderen Spielers ausgepackt, mal: { schlüssel: Tag } „einmal am Tag“-Merker
const BASIS = 'basis', MAL = /^[\w:-]{1,64}$/;
function cleanBasis(raw) {
  const r = obj(raw), zeit0 = v => (Number.isFinite(+v) && +v > 0 ? +v : 0);
  return {
    fx: (Array.isArray(r.fx) ? r.fx : []).filter(f => plain(f) && MAL.test(f.id || '') && Number.isFinite(f.k) && f.k >= 0 && f.k <= 10 && zeit0(f.until)).slice(-12)
      .map(f => ({ id: f.id, k: f.k, until: zeit0(f.until), text: typeof f.text === 'string' ? f.text.slice(0, 40) : '' })),
    geb: Object.fromEntries(Object.entries(obj(r.geb)).filter(([k, v]) => KEY.test(k) && nat(v)).slice(-20).map(([k, v]) => [k, nat(v)])),
    gruss: zeit0(r.gruss),
    mal: Object.fromEntries(Object.entries(obj(r.mal)).filter(([k, v]) => MAL.test(k) && typeof v === 'string' && v.length <= 10).slice(-80)),
  };
}
const basis = save => ((save.jahr ||= {})[BASIS] ||= cleanBasis(null));
const basisPeek = save => save?.jahr?.[BASIS] || null;
const tagKey = (t = now()) => { const d = new Date(+t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// true genau einmal je Tag und Schlüssel (danach false bis morgen)
function einmal(save, key, t = now()) { const b = basis(save), tag = tagKey(t); if (!MAL.test(key) || b.mal[key] === tag) return false; b.mal[key] = tag; return true; }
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
  // >>> jahr:zusammenfuehrung  Warum: Material, das ins Inventar eines anderen Monats gehört (Mai-Geburtstag: Michas PS3 ist ein Stück fürs
  // Trödelalbum des April). give: { '<monat>:<name>': n } legt es dort ab, wenn es diesen Monat gibt und er begonnen hat; sonst liegt es
  // unter <name> im eigenen Inventar. Namen ohne Doppelpunkt gehen wie bisher ins eigene Inventar. names nennt den Schlüssel, wie er in give steht.
  for (const [key, n] of Object.entries(rw.give || {})) {
    const [a, b] = key.split(':'), fremd = b != null && MONTHS.has(a) && zeit(MONTHS.get(a)).gestartet, inv = fremd ? monthSave(save, a).inv : j.inv, k = b ?? a;
    if (KEY.test(k)) { inv[k] = nat(inv[k]) + nat(n); out.push(`+${nat(n)} ${rw.names?.[key] || k}`); }
  }
  // <<<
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
//           team: { min, max, only, exclude, fixed: [rüther …], hint }, recommend, needs: [Missions-ids], lock: 'Text', once: Belohnung, face, text, hq,
//           nach: n (Nachfrist: nach dem Ende des Fensters noch n Tage spielbar, siehe oben) }
const againOf = d => nat(d.again ?? Math.round(nat(d.sats) * 0.1));
const doneQ = (save, id) => !!save?.questLog?.[id]?.done;
// im eigenen Fenster, danach noch so lange, wie eine seiner Missionen in der Nachfrist steht
export const eventVisible = (m, ev, t = now()) => imFenster([ev.from || m.from, ev.to || m.to], t) || Object.values(ev.missions).some(d => d.nach && lauf(missionFenster(m, ev, d), d.nach, t) === 2);
// 'hidden' (Datum noch nicht da oder vorbei: gar nicht anzeigen) | 'locked' (needs fehlt) | 'open' | 'done' (nochmal spielbar)
// In der Nachfrist zeigt sich eine Mission nur, wenn sie startbar ist: Was ihr fehlt, lässt sich dann nicht mehr nachholen (zu = 'hidden').
export function missionState(save, m, ev, id, t = now()) {
  const d = ev.missions[id], L = d ? lauf(missionFenster(m, ev, d), d.nach, t) : 0, zu = L === 2 ? 'hidden' : 'locked';
  if (!L) return 'hidden';
  if ((d.needs || []).some(q => !doneQ(save, q))) return zu;
  // >>> jahr:zusammenfuehrung  Warum: Eine Mission, deren Freischaltung nicht (nur) an eigenen Missionen hängt, sondern am Stand des Monats
  // (November: „Licht an“ öffnet, wenn alle sieben Stadtteile am Netz sind, egal welcher der beiden Spieler das Werk geschafft hat).
  // Def.wenn(c) mit dem Lese-Kontext, wie final.wenn: falsch = sichtbar gesperrt mit lock. Ohne wenn bleibt alles, wie es war.
  if (d.wenn && !safe(m, 'mission.wenn', () => d.wenn(ctxOf(save, m, t)))) return zu;
  // <<<
  return doneQ(save, id) ? 'done' : 'open';
}
const chapterDone = (save, ev, c) => c.missions.every(id => doneQ(save, id));
export function eventView(save, m, ev, t = now()) {
  const j = peek(save, m.id), ids = Object.keys(ev.missions), card = id => {
    const d = ev.missions[id], q = EVENT_BY_ID[id];
    return { id, name: q.name, place: q.place || '', text: d.text || q.intro || '', face: d.face || d.solo || d.recommend || null, state: missionState(save, m, ev, id, t), from: d.from || null,
      bis: lauf(missionFenster(m, ev, d), d.nach, t) === 2 ? tagKey(fristEnde(missionFenster(m, ev, d), d.nach) - 1) : null, // Nachfrist: letzter Tag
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
  // >>> jahr:m01-wallstreet-a  Warum: „Christian + 1“ = ein Rüther ist gesetzt, der Rest wird gewählt. fixed kennt nur die feste Besetzung
  // ohne Wahl, only keine Pflicht. team.lead: [rüther …] sind immer dabei (stärkstes eigenes Exemplar, sonst Leih-Exemplar, wie bei solo);
  // min/max zählen das ganze Team, die Team-Wahl zeigt nur den Rest. Ohne lead bleibt die Regel, wie sie war.
  const lead = !def.solo && !t.fixed && Array.isArray(t.lead) ? t.lead.filter(id => all.includes(id)) : [];
  if (lead.length) return { min: Math.max(0, (t.min ?? 1) - lead.length), max: Math.max(0, (t.max ?? CONST.TEAM_SIZE) - lead.length), exclude: [...new Set([...lead, ...(t.exclude || []), ...(t.only ? all.filter(id => !t.only.includes(id)) : [])])], fixed: null, hint: t.hint || '', lead };
  // <<<
  return { min: t.min ?? 1, max: t.max ?? CONST.TEAM_SIZE, exclude: [...new Set([...(t.exclude || []), ...(t.only ? all.filter(id => !t.only.includes(id)) : [])])], fixed: def.solo ? [def.solo] : t.fixed || null, hint: t.hint || '' };
}
// >>> jahr:m01-wallstreet-a  (Zusammenführung: aus js/app.js onStart hierher gezogen, damit es einen Test hat, test/jahr/naehte.test.mjs)
// Team einer Monats-Mission beim Start: erst die gesetzten Rüther (team.lead; solo(rüther) → [Exemplar] = stärkstes eigenes, sonst
// Leih-Exemplar), dann die in der Team-Wahl Gewählten. Ohne lead sind es genau die Gewählten.
export const teamMitLead = (def, gewaehlt, solo) => [...(teamRule(def).lead || []).flatMap(solo), ...gewaehlt];
// <<<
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
  if (ev.final && !j.ev.fin[ev.id] && Object.keys(ev.missions).every(q => doneQ(save, q)) && finalOk(save, m, ev)) { // final.wenn: finalOk, siehe unten
    j.ev.fin[ev.id] = true;
    gained.push({ title: `${ev.title || m.name}: alles geschafft`, lines: applyReward(save, m, ev.final.reward, ev.title || m.name, rng), final: true });
  }
  emit('quest', { id, result: summary.result, first: !!reward?.firstDone, summary });
  return { reward, gained, first: !!reward?.firstDone, m, ev, def };
}
// >>> jahr:zusammenfuehrung  Warum: Ein Abschluss kann mehr verlangen als alle Missionen, zum Beispiel einen Sieg in einer Arena. Ein Event
// kann dafür seiner Abschlussbelohnung eine Zusatzbedingung geben: final.wenn(c) mit dem Lese-Kontext (c.arena(id), c.done(id), c.inv(name) …).
// Ohne wenn bleibt alles wie bisher. Wird die Bedingung erst nach der letzten Mission wahr (Arenasieg), bucht finalNachArena die Belohnung.
const finalOk = (save, m, ev) => !ev.final?.wenn || !!safe(m, 'final.wenn', () => ev.final.wenn(ctxOf(save, m)));
export function finalNachArena(save, m, rng = Math.random) {
  const out = [];
  for (const ev of m?.a?.events || []) {
    if (!ev.final?.wenn || peek(save, m.id)?.ev.fin[ev.id] || !Object.keys(ev.missions).every(q => doneQ(save, q)) || !finalOk(save, m, ev)) continue;
    monthSave(save, m.id).ev.fin[ev.id] = true;
    out.push({ title: `${ev.title || m.name}: alles geschafft`, lines: applyReward(save, m, ev.final.reward, ev.title || m.name, rng), final: true });
  }
  return out;
}
// <<<

// ---------- Arenen und Bosse (welt.js arenas, bosses, patches, battle) ----------
// Arena = { id, name, address, boss | bosses: [ids nacheinander], levels, levelUnit, bg (Bildpfad), teil | from/to, bleibt (dauerhaft ab
// from bzw. Monatsstart), charter (Fundament 2: Ziel der Charter-Haunebu; dann lat/lon), prize (Belohnung bei der ersten Meisterung),
// refund (Faktor: im Kampf genommene Sats gibt es bei Sieg mal 1 + refund zurück), text, nach: n (Nachfrist in Tagen, wie bei Missionen) }
export const arenaVisible = (m, a, t = now()) => (a.bleibt ? +t >= von(a.from || m.from) : lauf(fensterOf(m, a), a.nach, t) > 0);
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
// Fundament 2: dazu dmg (Faktor auf den Schaden des Bosses), tax (Faktor auf Stefans Übergewinnsteuer in der Kieser-Arena), units =
// { rüther: Faktor } (Stärke nur dieses Rüthers), locks = { 'Attacke': Grund } (gesperrt, bleibt mit Grund sichtbar: welt.js sperren),
// Stärkungen aus welt.js staerken. Die Zusatzfelder stehen nur im Ergebnis, wenn sie etwas ändern.
export function battleMods(save, arena, team = [], t = now()) {
  const k = { hp: 1, reward: 1, power: 1, dmg: 1, tax: 1 }, attacks = {}, units = {};
  const mul = (o, src) => { for (const [name, f] of Object.entries(src || {})) if (Number.isFinite(f) && f >= 0) o[name] = (o[name] ?? 1) * f; };
  for (const m of gestartete(t)) {
    const r = safe(m, 'battle', () => m.b?.battle?.({ z: zeit(m, t), arena, boss: arena.boss, team, done: id => doneQ(save, id), save }));
    for (const f of Object.keys(k)) if (Number.isFinite(r?.[f]) && r[f] > 0) k[f] *= r[f];
    mul(attacks, r?.attacks); mul(units, r?.units);
  }
  for (const [name, x] of Object.entries(staerken(save, t))) attacks[name] = (attacks[name] ?? 1) * x.k;
  const locks = sperren(save, t).kampf, has = o => Object.keys(o).length > 0;
  return { hp: k.hp, reward: k.reward, power: k.power, ...(has(attacks) && { attacks }), ...(has(units) && { units }), ...(has(locks) && { locks }), ...(k.dmg !== 1 && { dmg: k.dmg }), ...(k.tax !== 1 && { tax: k.tax }) };
}
// Faktoren auf ein Kampf-Team anwenden (Kämpfer aus makeFighter): Stärke, Schaden einzelner Attacken, gesperrte Attacken (Faktor 0)
export function modTeam(team, mods) {
  if (mods.power === 1 && !mods.attacks && !mods.units && !mods.locks) return team;
  const A = mods.attacks || {}, L = mods.locks || {};
  const atk = a => { const x = A[a.name] != null && a.damage ? { ...a, damage: Math.round(a.damage * A[a.name]) } : a; return L[a.name] ? { ...x, locked: L[a.name] } : x; };
  return team.map(f => ({ ...f, power: f.power * mods.power * (mods.units?.[f.id] ?? 1), ...((mods.attacks || mods.locks) && { attacks: f.attacks.filter(a => A[a.name] !== 0).map(atk) }) }));
}
// Faktoren auf einen Boss anwenden (Gegner aus makeBoss): HP und Schaden seiner Attacken (auch der Wut-Phase)
export function modBoss(e, mods) {
  const d = mods.dmg ?? 1, sc = a => (a && d !== 1 ? { ...a, damage: Math.round((a.damage || 0) * d) } : a);
  if (mods.hp !== 1) e.btc = e.maxBtc = Math.max(1, Math.round(e.btc * mods.hp));
  if (d !== 1) { e.fast = sc(e.fast); e.charged = e.charged.map(sc); if (e.rageCfg) e.rageCfg = { ...e.rageCfg, ...(e.rageCfg.fast && { fast: sc(e.rageCfg.fast) }), ...(e.rageCfg.add && { add: e.rageCfg.add.map(sc) }), ...(e.rageCfg.replace && { replace: e.rageCfg.replace.map(sc) }) }; }
  return e;
}
// Nach einem Arenasieg: Preis der ersten Meisterung, Haken arenaWin. Rückgabe: Zeilen für die Anzeige
export function arenaWon(save, arena, { level, mastered, first }, rng = Math.random) {
  const m = MONTHS.get(arena.jahr), lines = m && arena.prize && mastered && first ? applyReward(save, m, arena.prize, arena.name, rng) : [];
  emit('arenaWin', { arena: arena.id, level, mastered, first });
  // >>> jahr:zusammenfuehrung  Warum: Abschlussbelohnung eines Events, deren Zusatzbedingung (final.wenn) dieser Sieg erfüllt hat; eigene Meldung
  for (const g of finalNachArena(save, m, rng)) env.toast?.(`${g.title}${g.lines.length ? `: ${g.lines.join(', ')}` : ''}`, { icon: 'star', kind: 'achievement' });
  // <<<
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
  return { ids: ms.filter(m => !m.intern).map(m => m.id), looks: ms.map(m => hook(m, 'look')).filter(Boolean), news: ms.flatMap(m => hook(m, 'news', apiFor(m)) || []) };
}
export const stopRules = () => firstOf('stops');
// deco im Fenster; dekoBleibt(z, pos, api) auch nach dem Fenster (z. B. das geschmückte Haus, wenn der Monat es dauerhaft macht)
export const deco = pos => [...aktive().flatMap(m => (hook(m, 'deco', pos, apiFor(m)) || []).map(d => ({ ...d, jahr: m.id }))),
  ...gestartete().flatMap(m => (m.b?.dekoBleibt ? hook(m, 'dekoBleibt', pos, apiFor(m)) || [] : []).map(d => ({ ...d, jahr: m.id })))];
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
  emit('buy', { id, cost, base: nat(item.cost) }); // base = Preis ohne Preisregel
  return { ok: true, cost, text: r.text || '' };
}

// >>> jahr:m04-ostern-b  Warum: Die Preisregel eines Monats (welt.js price) erreicht nur den Shop. Der Aprilscherz verteuert laut Plan auch
// Power-Ups und Fähigkeiten (Kauf, Upgrade) um 50 % und zahlt um Mitternacht alles zurück. aufpreis() zieht nach einem solchen Kauf den
// Anteil der Preisregel über 1 nach (höchstens, was da ist) und meldet ihn als Kauf (on.buy mit base = Preis ohne Aufschlag).
// Ohne Preisregel über 1 passiert nichts, auch kein Ereignis. Rückgabe: der Aufpreis in Sats. Aufrufer: js/app.js (onPowerUp, abilityPaid).
export function aufpreis(save, id, base) {
  const k = EXT.price(), b = nat(base), auf = k > 1 ? Math.min(nat(save.sats), Math.ceil(b * (k - 1))) : 0;
  if (auf > 0) { save.sats -= auf; emit('buy', { id, cost: b + auf, base: b }); }
  return auf;
}
// <<<

// Lese-Kontext eines Monats (Erfolge, Sperren, Skalierung, Geschenke): { z, done(mission), arena(id), inv(name), sys, kurs, fach(art) }
const ctxOf = (save, m, t = now()) => ({ z: zeit(m, t), done: id => doneQ(save, id), arena: id => ({ level: save.arenaLevels[id] || 1, mastered: !!save.arenaMastered[id] }),
  inv: k => nat(peek(save, m.id)?.inv[k]), sys: peek(save, m.id)?.sys || null, get kurs() { return kurs(t); }, fach: kind => env.online?.ext?.(kind) ?? null });

// ---------- Erfolge (welt.js achievements: { id, name, desc, icon, when(save, ctx) }) ----------
// Geprüft, sobald der Monat begonnen hat (auch nach seinem Fenster: dauerhafte Arenen); vorher sind sie nirgends sichtbar.
// from/to: eigenes Fenster eines Erfolgs. Davor und danach steht er nicht in der Liste und wird nicht vergeben; wer ihn hat, behält ihn.
// Ausnahme: api.erfolge() vergibt die eines Monats auch nach ihrem to (spaet), für etwas, das im Fenster begann und erst danach abgerechnet wird.
const erfolge = (m, t = now(), spaet = false) => (m.b?.achievements || []).filter(a => imFenster([a.from, spaet ? null : a.to], t));
function vergib(save, m, stamp, t, spaet) {
  const fresh = [];
  for (const a of erfolge(m, t, spaet)) {
    if (save.achievements[a.id]) continue;
    if (safe(m, `Erfolg ${a.id}`, () => a.when?.(save, ctxOf(save, m, t)))) { save.achievements[a.id] = stamp; save.sats += CONST.ACHIEVEMENT_SATS; fresh.push(a); }
  }
  return fresh;
}
export const checkAchievements = (save, stamp = Date.now(), t = now()) => gestartete(t).flatMap(m => vergib(save, m, stamp, t));

// ---------- System eines Monats (welt.js system) ----------
// env = Umgebung der App (js/jahr/ui.js setzt sie; Tests geben eine eigene): { getSave, persist, toast, popup, sfx, haptic, xp, open,
// back, busy, online, pos, kurs (roher Stand aus state.json), charter(id), fx: { regen, feuerwerk } }. Monate bekommen nie den Spielstand selbst, nur diese schmale Schnittstelle.
let env = { getSave: () => null };
export function setEnv(e) { env = { ...env, ...e }; }
export function apiFor(m) {
  const S = () => env.getSave(), mine = () => monthSave(S(), m.id);
  return {
    id: m.id, now, get z() { return zeit(m); },
    get state() { const j = mine(); return (j.sys ??= cleanSys(m, null) ?? {}); }, // eigener Teil im Spielstand (system.clean)
    save: () => env.persist?.(),
    sats: { get: () => nat(S().sats), add(n) { S().sats = nat(S().sats) + nat(n); return nat(n); }, take(n) { if (nat(S().sats) < nat(n)) return false; S().sats -= nat(n); return true; },
      // Faktor auf alle Sats-Belohnungen für ms Millisekunden (0,9 = −10 %; k 1 oder ms 0 = aufheben). name unterscheidet mehrere eines Monats
      faktor(k, ms, text = '', name = '') { const b = basis(S()), id = `${m.id}:${name}`, t = +now(); b.fx = b.fx.filter(f => f.id !== id && f.until > t); if (Number.isFinite(k) && k >= 0 && k !== 1 && ms > 0 && MAL.test(id)) b.fx.push({ id, k, until: t + ms, text: String(text).slice(0, 40) }); },
      faktoren: () => satsFaktor(S()) },
    coins: { get: () => nat(S().items.supercoin), add(n) { S().items.supercoin = nat(S().items.supercoin) + nat(n); } },
    box: () => S().box.map(i => ({ ...i })), team: () => [...S().team],
    give: (id, rarity = 'legendaer', skin = null) => grantRuether(S(), id, rarity, skin, Date.now()),
    pick: (rarity = 'legendaer', skin = null, why = '') => { applyReward(S(), m, { ruether: { rarity, skin, id: 'choice' } }, why); }, // „Rüther nach Wahl“, die Oberfläche fragt
    lock(uids) { const own = new Set(S().box.map(i => i.uid)); mine().locks = [...new Set(uids)].filter(u => own.has(u)); }, // Exemplare sperren ([] = alle frei)
    inv: { get: k => nat(mine().inv[k]), add(k, n = 1) { const j = mine(); if (KEY.test(k)) j.inv[k] = nat(j.inv[k]) + nat(n); return nat(j.inv[k]); }, take(k, n = 1) { const j = mine(); if (nat(j.inv[k]) < nat(n)) return false; j.inv[k] -= nat(n); return true; }, all: () => ({ ...mine().inv }) },
    done: id => doneQ(S(), id), arena: id => ({ level: S().arenaLevels[id] || 1, mastered: !!S().arenaMastered[id] }), stats: () => ({ ...S().stats }),
    nickname: () => S().profile?.nickname || '',
    erfolge() { for (const a of vergib(S(), m, Date.now(), now(), true)) { env.sfx?.('quest'); env.toast?.(`Erfolg: ${a.name} (+${CONST.ACHIEVEMENT_SATS} Sats)`, { icon: a.icon, kind: 'achievement' }); } }, // jetzt prüfen und melden, auch nach ihrem to
    xp: n => env.xp?.(n), toast: (...a) => env.toast?.(...a), popup: o => env.popup?.(o) ?? Promise.resolve(null), sfx: n => env.sfx?.(n), haptic: p => env.haptic?.(p),
    open: () => env.open?.(m.id), back: () => env.back?.(), busy: () => !!env.busy?.(), pos: () => env.pos?.() ?? null,
    online: { get live() { return !!env.online?.live; }, send: (kind, d) => env.online?.sendExt?.(kind, d) ?? Promise.resolve(null), fach: kind => env.online?.ext?.(kind) ?? null,
      players: () => env.online?.players?.() ?? [], feed: (text, kind = 'achievement') => env.online?.postEvent?.(kind, text),
      // eine Feed-Meldung je Tag und Schlüssel für die ganze Online-Welt: nur der „Sprecher“ sendet (siehe sprecher()). true = gesendet
      feedEinmal(key, text) { if (!einmal(S(), `${m.id}:feed:${key}`) || !sprecher()) return false; env.online?.postEvent?.('achievement', text); return true; } },
    // nur Dezember 2027 („Gerüst 2026 läuft wieder“): Merker des Vorjahres leeren, damit Kalender, Bescherung und Wichteln neu beginnen
    weihnachtenNeu() { const e = (S().event ||= {}); e.doors = {}; e.gifts = {}; e.wichtel = null; },
    kurs: () => kurs(),                        // echter BTC-Kurs (js/kurs.js kursInfo) oder null
    charter: id => env.charter?.(id) ?? false, // Charter-Haunebu: kostenloser Flug zu einem Ziel aus charterZiele() (true = gestartet)
    einmalAmTag: key => einmal(S(), `${m.id}:${key}`), // true genau einmal je Tag (Geschenk, Postkarte, Wertung)
    // echte Meter seit der letzten Position (für on.pos): zählt nur echtes GPS, keine Sprünge (schneller als maxKmh) und keine Pausen über 10 Minuten
    weg(e, { maxKmh = 25, t = Date.now() } = {}) {
      const last = WEG.get(m.id);
      if (!e?.real || !Number.isFinite(e.lat) || !Number.isFinite(e.lon)) { WEG.delete(m.id); return 0; }
      WEG.set(m.id, { lat: e.lat, lon: e.lon, t });
      if (!last || t <= last.t || t - last.t > 600_000) return 0;
      const d = distance(last, e);
      return d / ((t - last.t) / 3_600_000) / 1000 > maxKmh ? 0 : d;
    },
    fx: { regen: (n = 18) => env.fx?.regen?.(n), feuerwerk: o => env.fx?.feuerwerk?.(o) }, // Sats-Regen über der Karte, Feuerwerk { farben: [Palette 0–8], n }
    // >>> jahr:m04-ostern-b  Warum: tick, sync und dekoBleibt laufen ab Monatsstart für immer, und api.state/api.inv legen den Monatsteil im
    // Spielstand an. peek() liest ihn, ohne ihn anzulegen (null = noch nichts da): so prüft ein Monat im Takt, ob etwas aussteht (Rückzahlung,
    // Fundstücke), ohne jeden Spielstand anzufassen, der mit dem Monat nie zu tun hatte. Nur lesen: { sys, inv } sind Kopien bzw. der Stand selbst.
    // Beim Zusammenführen die eine Form für „Stand lesen, ohne ihn anzulegen“: api.stand (m01-B) und lesen(monat) (m03-B) sind darin aufgegangen.
    peek: () => { const j = peek(S(), m.id); return j ? { sys: j.sys, inv: { ...j.inv } } : null; },
    // <<<
    ibiza: () => S().ibiza ?? null, // jahr:m08-ibiza: Stand der offenen Welt (kann fehlen oder kaputt sein), nur lesen
    park: () => S()?.park ?? null,  // Stand der zweiten offenen Welt (Februar, js/jahr/park.js), genauso: kann fehlen oder kaputt sein, nur lesen
  };
}
// Ereignisse der App an die Systeme aller begonnenen Monate: system.on = { catch, stop, arenaWin, quest, buy, pos, day }(e, api)
export function emit(name, e) { if (env.getSave()) for (const m of gestartete()) safe(m, `on.${name}`, () => m.b?.system?.on?.[name]?.(e, apiFor(m))); }
export function tick() {
  if (!env.getSave()) return;
  for (const m of gestartete()) {
    safe(m, 'tick', () => m.b?.system?.tick?.(apiFor(m)));
    // tägliche Wertung zu fester Uhrzeit: system.taeglich = { um: 'hh:mm', lauf(api, tag) }, einmal je Tag ab dieser Uhrzeit
    const T = m.b?.system?.taeglich, d = now();
    if (T?.lauf && `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` >= (T.um || '00:00') && einmal(env.getSave(), `${m.id}:taeglich`, d)) safe(m, 'taeglich', () => T.lauf(apiFor(m), tagKey(d)));
  }
}
// Einstiege der Systeme im Event-Screen: [{ monat, id, title, text, go, face, done, disabled, nach }]. Im Fenster des Monats alle;
// in der Nachfrist nur die mit nach: true (was am Finale hängt, z. B. ein Zertifikat).
export const sections = () => alle().flatMap(m => { const z = zeit(m); return z.aktiv || z.nach ? (safe(m, 'sections', () => m.b?.system?.sections?.(apiFor(m))) || []).filter(s => z.aktiv || s.nach).map(s => ({ ...s, monat: m.id })) : []; });
// Was Banner und Event-Screen zeigen, je Monat ein Eintrag: { m, nach, bis, events, arenas, sections, ziele }. Läuft der Monat, ist es
// alles Sichtbare von ihm. Ist er vorbei, bleibt nur, was in der Nachfrist steht (nach: true, bis = ihr letzter Tag 'JJJJ-MM-TT'):
// startbare Missionen, Arenen mit nach, Einstiege mit nach: true. So stehen an einer Monatsgrenze zwei Einträge nebeneinander, jeder mit
// eigenem Banner und eigenem Screen; der laufende Monat zuerst.
export function schau(save) {
  const out = [];
  for (const m of monate()) {
    const z = zeit(m), ende = z.aktiv ? 0 : nachfrist(m);
    if (!z.aktiv && !ende) continue;
    const events = (m.a?.events || []).filter(ev => eventVisible(m, ev)).map(ev => eventView(save, m, ev)).filter(v => v.chapters.length);
    const arenas = (m.b?.arenas || []).filter(a => (z.aktiv ? arenaVisible(m, a) : lauf(fensterOf(m, a), a.nach) === 2)).map(a => ARENA_BY_ID[a.id]);
    const sec = sections().filter(s => s.monat === m.id), ziele = charterZiele().filter(x => x.monat === m.id);
    // jahr:m08-ibiza: kopf(z, api) → { face, title, text, zeilen: [[Name, Text]], lohn: [{ text, got }] } | null erzählt statt einer Missionsliste, wo man steht
    const kopf = m.b?.kopf ? safe(m, 'kopf', () => m.b.kopf(z, apiFor(m))) : null;
    if (events.length || arenas.length || sec.length || ziele.length) out.push({ m, nach: !z.aktiv, bis: ende ? tagKey(ende - 1) : null, events, arenas, sections: sec, ziele, ...(kopf && { kopf }) });
  }
  return out.sort((a, b) => a.nach - b.nach);
}
export const onSection = (monatId, id) => { const m = MONTHS.get(monatId); if (m) safe(m, 'onSection', () => m.b?.system?.onSection?.(id, apiFor(m))); };
// sync-Felder für die Online-Welt (welt.js system.sync(api) → { feld: wert }), nur angemeldete Felder kommen an
export function syncFields() {
  const out = {};
  if (env.getSave()) for (const m of gestartete()) Object.assign(out, safe(m, 'sync', () => m.b?.system?.sync?.(apiFor(m))));
  if (geburtstag(env.getSave())?.ich) out.hut = true; // Partyhut am Geburtstag, für die Rangliste des anderen Spielers
  return Object.keys(out).length ? out : undefined;
}

// ====================== Fundament 2: gemeinsame Mechaniken (Datenformen und Beispiele: docs/jahr-2027.md) ======================
const WEG = new Map(); // api.weg: letzte echte Position je Monat (nur im Speicher)
const gleich = (a, b) => typeof a === 'string' && typeof b === 'string' && a.trim().toLocaleLowerCase('de') === b.trim().toLocaleLowerCase('de');

// ---------- BTC-Kurs ----------
// env.kurs() liefert den rohen Stand aus state.json (js/online.js kurs()); kursInfo macht daraus die Sicht des Spiels. Je Minute gemerkt.
let kursMerk = { raw: undefined, min: -1, info: null };
export function kurs(t = now()) {
  const raw = env.kurs?.() ?? null, min = Math.floor(+t / 60_000);
  if (kursMerk.raw !== raw || kursMerk.min !== min) kursMerk = { raw, min, info: kursInfo(raw, +t) };
  return kursMerk.info;
}

// ---------- Faktor auf Sats-Belohnungen ----------
// Quellen: api.sats.faktor(k, ms, text) (auf Zeit, im Spielstand), welt.js sats(z, api) → Zahl | { k, text } (im Fenster), Geburtstag.
// Die App wendet ihn an einer Stelle an (js/app.js persist: Zuwachs zwischen zwei Speicherungen, wie die Santa Rally).
export function satsFaktor(save, t = now()) {
  const teile = [];
  for (const f of basisPeek(save)?.fx || []) if (f.until > +t && f.k !== 1) teile.push({ k: f.k, text: f.text, until: f.until });
  for (const m of aktive(t)) {
    const r = safe(m, 'sats', () => m.b?.sats?.(zeit(m, t), apiFor(m))), k = typeof r === 'number' ? r : r?.k;
    if (Number.isFinite(k) && k >= 0 && k !== 1) teile.push({ k, text: r?.text || m.name });
  }
  const G = geburtstag(save, t);
  if (G?.ich) teile.push({ k: G.g.extras?.sats ?? 2, text: 'Geburtstag' });
  return { k: teile.reduce((a, x) => a * x.k, 1), teile };
}

// ---------- Fähigkeiten sperren und stärken ----------
// welt.js sperren: [{ kampf: ['Werfen mit Dosenbier'], quest: ['beer'], from, to, grund, wenn(c) }], staerken: [{ kampf: [...], faktor: 2,
// from, to, grund, wenn(c) }]. Eigene Daten from/to (auch über das Fenster des Monats hinaus), wenn = Bedingung mit dem Lese-Kontext.
const gilt = (save, m, x, t) => imFenster([x.from || m.from, x.to || m.to], t) && (!x.wenn || !!safe(m, 'wenn', () => x.wenn(ctxOf(save, m, t))));
export function sperren(save, t = now()) {
  const kampf = {}, quest = {};
  for (const m of gestartete(t)) for (const x of m.b?.sperren || []) {
    if (!gilt(save, m, x, t)) continue;
    for (const n of x.kampf || []) kampf[n] ||= x.grund;
    for (const n of x.quest || []) quest[n] ||= x.grund;
  }
  return { kampf, quest };
}
export function staerken(save, t = now()) {
  const out = {};
  for (const m of gestartete(t)) for (const x of m.b?.staerken || []) {
    if (!(x.faktor > 0) || !gilt(save, m, x, t)) continue;
    for (const n of x.kampf || []) out[n] = { k: (out[n]?.k ?? 1) * x.faktor, grund: x.grund };
  }
  return out;
}

// ---------- Missionen, die aus dem Stand des Monats skalieren ----------
// events[].missions[id].scale(c) → { over: { Missionsfelder }, enemies: [zusätzliche Gegner in jeder Variante], variants: [nur diese ids] }
// c = Lese-Kontext. Die App startet die Mission über missionFor(); ohne scale ist es die Mission selbst.
export function missionFor(save, id, t = now()) {
  const q = EVENT_BY_ID[id], hit = findMission(id);
  const s = hit?.def.scale ? safe(hit.m, 'scale', () => hit.def.scale(ctxOf(save, hit.m, t))) : null;
  if (!q || !plain(s)) return q || null;
  const layouts = q.layouts.map(l => ({ ...l, variants: (Array.isArray(s.variants) ? l.variants.filter(v => s.variants.includes(v.id)) : l.variants)
    .map(v => (Array.isArray(s.enemies) ? { ...v, enemies: [...v.enemies, ...s.enemies] } : v)) })).filter(l => l.variants.length);
  return { ...q, ...obj(s.over), layouts: layouts.length ? layouts : q.layouts };
}

// ---------- Charter-Haunebu ----------
// Ziele im Fenster eines Monats, Flug kostenlos: Arenen mit charter: true (lat, lon) und welt.js charter(z, api) → [{ id, name, lat, lon,
// text, arena }] (arena = vorhandene Arena als Ziel, z. B. 'huettenberg'; dann dürfen lat/lon fehlen).
export function charterZiele(t = now()) {
  const out = [], ok = n => Number.isFinite(n);
  for (const m of alle()) {
    const an = imFenster([m.from, m.to], t);
    if (!an && !(m.b?.nach && nachfrist(m, t))) continue; // jahr:m08-ibiza: Ziele mit nach: true fliegt sie auch in der Nachfrist des Monats an
    if (an) for (const a of m.b?.arenas || []) if (a.charter && ok(a.lat) && ok(a.lon) && arenaVisible(m, a, t)) out.push({ id: a.id, name: a.name, lat: a.lat, lon: a.lon, text: a.text || '', arena: a.id, monat: m.id });
    for (const z of safe(m, 'charter', () => m.b?.charter?.(zeit(m, t), apiFor(m))) || []) {
      const a = z?.arena ? ARENA_BY_ID[z.arena] : null, lat = z?.lat ?? a?.lat, lon = z?.lon ?? a?.lon;
      if ((an || z?.nach) && KEY.test(z?.id || '') && ok(lat) && ok(lon)) out.push({ id: z.id, name: z.name || a?.name || m.name, lat, lon, text: z.text || '', arena: a ? a.id : null, monat: m.id, ...(z.welt && { welt: z.welt }) }); // welt: landet in der offenen Welt (true = Ibiza, 'park' = die zweite Welt, js/app.js weltArtVon)
    }
  }
  return out;
}
// >>> jahr:m08-ibiza  Warum: Der August spielt in der offenen Welt (js/ibiza/). Der Kern sagt nur, ob sie gerade offen ist (ein Charter-Ziel mit
// welt: true), und was ein Monat an ihren Startpunkten zuhält: welt.js weltSperre(z, start) → Text | null. Außerhalb eines solchen Monats
// (Debug-Einstieg) sperrt niemand etwas.
export const weltZiel = (t = now()) => charterZiele(t).find(z => z.welt) || null;
export function weltSperre(start, t = now()) {
  const m = MONTHS.get(weltZiel(t)?.monat), r = m?.b?.weltSperre ? safe(m, 'weltSperre', () => m.b.weltSperre(zeit(m, t), String(start))) : null;
  return typeof r === 'string' ? r : null;
}
// Konto der Welt: Einnahmen und Ausgaben zählen im normalen Spielstand, aber nie mit einem Sats-Faktor (Geburtstag, Santa Rally): Die Welt
// zahlt auch Pfand und den Safe zurück, mit Faktor ×2 wäre jedes Ein- und Auszahlen Gewinn. save() = Spielstand, seh(d) = der Merker „zuletzt
// gesehen“ der App geht mit. netto() = verdient seit dem letzten Aufruf, für die Statistik (nie unter 0).
export function weltKonto(save, seh) {
  let netto = 0;
  const um = d => { const s = save(), neu = Math.max(0, nat(s.sats) + d), e = neu - nat(s.sats); s.sats = neu; netto += e; seh(e); };
  return { get: () => save().sats, add: n => um(nat(n)), take: n => um(-nat(n)), netto() { const n = Math.max(0, netto); netto = 0; return n; } };
}
// <<<
// Monats-Arenen mit Ort: Marker auf der Karte und Ziele der normalen Haunebu (dauerhafte Arenen auch nach dem Fenster)
export const arenenMitOrt = (t = now()) => arenasNow(t).filter(a => Number.isFinite(a.lat) && Number.isFinite(a.lon));

// ---------- Dunkle Karte mit Lichtkegel ----------
// welt.js dunkel(z, api) → { r (Meter um den Spieler), farbe, inseln: [{ lat, lon, r }], augen (Rüther im Dunkeln als Augenpaar),
// wolke: [Rüther als grüne Wolke], text (Hinweis beim Tippen ins Dunkle) } | null. Am Geburtstag gilt extras.licht als Faktor auf r.
export function dunkel(t = now()) {
  for (const m of aktive(t)) {
    const d = safe(m, 'dunkel', () => m.b?.dunkel?.(zeit(m, t), apiFor(m)));
    if (!d || !(d.r > 0)) continue;
    const G = env.getSave() ? geburtstag(env.getSave(), t) : null;
    return { farbe: '#F2C94C', augen: true, wolke: [], text: 'Zu dunkel. Geh näher ran.', ...d, inseln: (d.inseln || []).filter(i => Number.isFinite(i?.lat) && Number.isFinite(i.lon) && i.r > 0), r: d.r * (G?.ich ? G.g.extras?.licht ?? 1 : 1), monat: m.id };
  }
  return null;
}
// Liegt p im Licht? pos = Spieler (null = keine Ortung: nur die Inseln leuchten)
export const imLicht = (d, pos, p) => !d || (!!pos && distance(pos, p) <= d.r) || d.inseln.some(i => distance(i, p) <= i.r);
export const meter = distance; // Meter zwischen zwei Punkten { lat, lon }

// ---------- Vollbild-Clip im Takt, Feuerwerk im Fenster ----------
// welt.js clip(z) → { jede: ms, skipAb: ms, videos: 'moshe' | [Pfade], titel, text } | null; feuerwerk(z) → { farben: [Palette 0–8] } | null
export function clip(t = now()) {
  for (const m of aktive(t)) { const c = safe(m, 'clip', () => m.b?.clip?.(zeit(m, t))); if (c && c.jede > 0) return { skipAb: 20_000, videos: 'moshe', titel: '', text: '', ...c, monat: m.id }; }
  return null;
}
export const clipFaellig = (c, last, t = Date.now()) => !!c && t - last >= c.jede;
export function feuerwerk(t = now()) {
  for (const m of aktive(t)) { const f = safe(m, 'feuerwerk', () => m.b?.feuerwerk?.(zeit(m, t))); if (f) return { farben: Array.isArray(f.farben) ? f.farben.filter(c => Number.isInteger(c) && c >= 0 && c <= 8) : [] }; }
  return null;
}

// ---------- Geburtstag eines Spielers (jedes Jahr) ----------
// welt.js geburtstag = { tag: 'MM-TT', spieler: 'Adolf', titel, szene: [{ face, text }], geschenke: [{ von, name, text, reward | (c) => reward }],
//   anzeige: 'Text für Moshes Anzeige', kerzen: 21, extras: { sats: 2, licht: 2 }, andere: { feed, knopf, art: 'geschenk' | 'kerze', text, dank } }
// Gilt ab dem Start des Monats jedes Jahr an diesem Tag, auch nach dem Fenster. Erkannt am Online-Spieler: der Name, unter dem dieses
// Gerät in der Online-Welt steht (ohne Online-Welt der Name im Profil). ich: true (Geburtstagskind), false (der andere), null (noch unbekannt).
const mmtt = t => { const d = new Date(+t); return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const meinName = save => (env.online?.live ? env.online.players?.().find(p => p.me)?.nickname ?? null : save?.profile?.nickname ?? null);
export function geburtstag(save, t = now()) {
  if (!save?.profile) return null;
  for (const m of gestartete(t)) {
    const g = m.b?.geburtstag;
    if (!g || g.tag !== mmtt(t)) continue;
    const name = meinName(save), jahr = new Date(+t).getFullYear();
    return { m, g, jahr, ich: name == null ? null : gleich(name, g.spieler), gefeiert: basisPeek(save)?.geb[m.id] === jahr, gegruesst: basisPeek(save)?.mal[`${m.id}:gruss`] === tagKey(t) };
  }
  return null;
}
// Geburtstagskind öffnet das Spiel: Geschenke buchen (einmal je Jahr). Rückgabe für die Szene:
// { titel, kerzen, schritte: [{ face, text }], geschenke: [{ von, name, text, lines }], anzeige, feed } oder null
export function gebFeiern(save, t = now(), rng = Math.random) {
  const G = geburtstag(save, t);
  if (!G?.ich || G.gefeiert) return null;
  const { m, g } = G, c = ctxOf(save, m, t);
  basis(save).geb[m.id] = G.jahr;
  const geschenke = (g.geschenke || []).map(x => {
    const rw = typeof x.reward === 'function' ? safe(m, 'Geschenk', () => x.reward(c)) : x.reward;
    return { von: x.von, name: x.name || '', text: x.text || '', lines: applyReward(save, m, rw, `Geschenk von ${RUETHER_BY_ID[x.von]?.name || x.name || 'der Familie'}`, rng) };
  });
  return { titel: g.titel || `Alles Gute, ${g.spieler}!`, kerzen: nat(g.kerzen) || 1, schritte: g.szene || [], geschenke, anzeige: g.anzeige || '', feed: g.andere?.feed || 'hat heute Geburtstag!' };
}
// Grüße an den anderen Spieler: eine Nachrichtenart des Rahmens ('jahr-gruss', Muster postfach, höchstens einer je Absender und Tag).
// { to, a: 'g', r, s, l, v } = Geschenk aus der eigenen Box (Rüther, Seltenheit, Level, Variante), { to, a: 'k' } = Kerze.
const cleanGruss = d => (d?.a === 'k' ? { a: 'k' } : d?.a === 'g' && Object.hasOwn(RUETHER_BY_ID, d.r) && Object.hasOwn(RARITY_BY_ID, d.s)
  ? { a: 'g', r: d.r, s: d.s, l: Math.min(CONST.LEVEL_MAX, Math.max(1, nat(d.l))), ...(typeof d.v === 'string' && (Object.hasOwn(EXT.skins, d.v) || d.v === 'fest' || d.v === 'party') && { v: d.v }) } : null);
registerKind('jahr-gruss', postfach(cleanGruss, { max: 20, proTag: 1 }));
registerSyncField('hut', v => (v === true ? true : null));
// Der andere Spieler gratuliert: uid = Exemplar aus der eigenen Box (bei art 'kerze' egal). Eine Online-Nachricht.
// { ok, reason: 'kein' | 'schon' | 'offline' | 'exemplar', kerze, inst }
export async function gratulieren(uid = null, t = now()) {
  let save = env.getSave();
  const G = geburtstag(save, t);
  if (!G || G.ich !== false) return { ok: false, reason: 'kein' };
  if (G.gegruesst) return { ok: false, reason: 'schon' };
  const to = env.online?.players?.().find(p => !p.me && gleich(p.nickname, G.g.spieler))?.id, kerze = G.g.andere?.art === 'kerze';
  if (!to) return { ok: false, reason: 'offline' };
  const pick = sv => sv.box.find(i => i.uid === uid && !sv.team.includes(i.uid) && !EXT.locked(sv).has(i.uid));
  let inst = kerze ? null : pick(save);
  if (!kerze && !inst) return { ok: false, reason: 'exemplar' };
  const sent = await env.online.sendExt?.('jahr-gruss', kerze ? { to, a: 'k' } : { to, a: 'g', r: inst.id, s: inst.rarity, l: inst.level, ...(inst.skin && { v: inst.skin }) });
  if (!sent) return { ok: false, reason: 'offline' };
  save = env.getSave(); // der Spielstand kann inzwischen aus einem anderen Tab übernommen sein
  if (!kerze) { inst = pick(save); if (inst) save.box = save.box.filter(i => i !== inst); }
  basis(save).mal[`${G.m.id}:gruss`] = tagKey(t);
  return { ok: true, kerze, inst };
}
// Grüße auspacken, die seit dem letzten Mal für mich angekommen sind: [{ von, kerze, inst }]. Geschenke landen in der Box.
export function grussEmpfangen(save) {
  const fach = env.online?.ext?.('jahr-gruss'), ps = env.online?.players?.() || [], me = ps.find(p => p.me)?.id;
  if (!fach || !me || !save?.profile) return [];
  const neu = post(fach, me, basisPeek(save)?.gruss || 0);
  if (!neu.length) return [];
  basis(save).gruss = Math.max(...neu.map(x => x.t));
  return neu.map(x => {
    const inst = x.a === 'g' ? grantRuether(save, x.r, x.s, x.v || null, Date.now()) : null;
    if (inst) inst.level = Math.min(CONST.LEVEL_MAX, Math.max(1, nat(x.l)));
    return { von: ps.find(p => p.id === x.from)?.nickname || 'Jemand', kerze: x.a === 'k', inst };
  });
}
// Sprecher der Online-Welt: Von allen Spielern, die in den letzten 36 Stunden da waren, sendet nur der mit der kleinsten Kennung
// gemeinsame Feed-Meldungen (tägliche Wertung): so steht sie einmal im Feed, nicht einmal je Gerät. Ohne Online-Welt: ich.
export function sprecher(t = Date.now()) {
  const ps = (env.online?.players?.() || []).filter(p => p.me || t - p.t < 36 * 3600_000).sort((a, b) => (a.id < b.id ? -1 : 1));
  return !ps.length || !!ps[0].me;
}

// ---------- Adventskalender Jahr 2 ----------
// missionen.js kalender = { doors: [24 × { id (Mission), title, place, theme, ruether, solo }], from: 'JJJJ-12-01' (Vorgabe: 1.12. im Jahr
// des Monatsstarts), grand: { ruether: { rarity, skin, id } } (alle 24), grandText, ohne: [ids der alten großen Missionen, die nicht
// wieder erscheinen], controller: Nummer der Tür, die Michas Geschenk in der Bescherung aufwertet (js/bescherung.js controllerDoor;
// ohne Angabe Tür 19 wie 2026) }. Solange der Monat läuft, ersetzen diese Türen die des Vorjahrs im selben Screen (js/advent.js doorList);
// kalenderSync leert beim ersten Mal die Merker des Vorjahrs (Türen, Bescherung, Wichteln), damit das Gerüst neu beginnt.
export function kalender(t = now()) {
  for (const m of aktive(t)) {
    const k = m.a?.kalender;
    if (!k || +t < von(k.from || `${m.from.slice(0, 4)}-12-01`)) continue;
    return { id: m.id, doors: k.doors.map((d, i) => ({ place: '', theme: '', ruether: null, solo: false, ...d, day: i + 1 })), grandText: k.grandText || '', ohne: k.ohne || [], controller: k.controller || null,
      grand: (save, rng = Math.random) => { const before = save.box.length; applyReward(save, m, k.grand || { ruether: { rarity: 'legendaer', id: 'random' } }, 'Adventskalender', rng); return save.box.length > before ? save.box.at(-1) : null; } };
  }
  return null;
}
export function kalenderSync(save, t = now()) {
  const k = kalender(t), e = save && (save.event ||= {});
  if (!k || !e || e.kal === k.id) return false;
  Object.assign(e, { doors: {}, gifts: {}, wichtel: null, kal: k.id });
  return true;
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
  achievements: () => gestartete().flatMap(m => erfolge(m).map(({ when, from, to, ...a }) => a)),
  // Zusatz je Ranglisten-Zeile; an einem Geburtstag dazu der Partyhut des Geburtstagskinds (sync-Feld hut)
  board: () => [...aktive().flatMap(m => hook(m, 'board') || []), ...(gestartete().some(m => m.b?.geburtstag?.tag === mmtt(now())) ? [row => (row.x?.hut ? 'hat heute Geburtstag' : '')] : [])],
  dexRows: save => Object.values(EXT.skins).map(k => ({ id: k.id, name: k.name, only: k.only || null, has: skinDex(save, k.id) })).filter(r => r.has.length || skinAktiv(EXT.skins[r.id])),
  bg: theme => THEME_BG[theme] || null,
  hq: () => HQ.filter(h => +now() >= von(h.d.from || h.ev.from || h.m.from)).map(h => EVENT_BY_ID[h.id]),
  locked: save => new Set(Object.values(save?.jahr || {}).flatMap(v => (Array.isArray(v?.locks) ? v.locks : []))),
  // Fundament 2
  doors: () => kalender(),
  // Rüther Wrapped: Karten der Monate (welt.js wrapped(c) → [{ id, label, value, unit, note, face }]), sobald der Monat begonnen hat
  wrapped: save => gestartete().flatMap(m => (m.b?.wrapped ? safe(m, 'wrapped', () => m.b.wrapped(ctxOf(save, m))) || [] : []))
    .filter(c => plain(c) && typeof c.label === 'string' && Number.isFinite(c.value)).slice(0, 24).map(c => ({ ...c, id: `${c.id || c.label}` })),
  hut: () => !!(env.getSave() && geburtstag(env.getSave())?.ich),
  adText: () => { const G = env.getSave() ? geburtstag(env.getSave()) : null; return G?.ich && G.g.anzeige ? G.g.anzeige : null; },
});

// >>> jahr:m03-expo-b  Warum: Dem März fehlten zwei Haken, die es als Baustein nicht gab. Beide allgemein und als Daten:
// (1) Zuschlag auf die Fangchance (Erfolgs-Mindset-Kristall, +1 %): Die Fangchance (progress.js catchChanceV3) kannte keinen Haken.
//     welt.js fang(z, c) → Zuschlag (0.01 = +1 %), gilt ab Monatsstart, je Monat höchstens 0,25. c = Lese-Kontext.
// (2) Moshes Anzeige im Fenster eines Monats: eigener Text und eine kürzere Pause bis zum nächsten Fenster („taucht doppelt so oft
//     auf“); EXT.adText kannte nur den Geburtstag, die Pause gar nichts.
//     welt.js anzeige(z, c) → { text, pause } | null: text = Unterzeile der Anzeige, pause = Faktor (0 < pause ≤ 1) auf die Pause bis
//     zum nächsten Fenster (js/app.js adTick). Gilt ab Monatsstart (der Monat entscheidet über z, wie lange); der Geburtstag geht vor.
// Den eigenen Stand liest ein System, ohne ihn anzulegen, über api.peek() (Block jahr:m04-ostern-b in apiFor).
export const fangBonus = () => (env.getSave() ? gestartete().reduce((n, m) => { const k = m.b?.fang ? safe(m, 'fang', () => m.b.fang(zeit(m), ctxOf(env.getSave(), m))) : 0; return n + (Number.isFinite(k) && k > 0 ? Math.min(k, 0.25) : 0); }, 0) : 0);
export function anzeige() {
  if (env.getSave()) for (const m of gestartete()) {
    const a = m.b?.anzeige ? safe(m, 'anzeige', () => m.b.anzeige(zeit(m), ctxOf(env.getSave(), m))) : null;
    if (plain(a)) return { text: typeof a.text === 'string' ? a.text.slice(0, 120) : '', pause: a.pause > 0 && a.pause <= 1 ? a.pause : 1 };
  }
  return null;
}
// ad = Ergebnis von nextWindow (js/ad.js), alt = das Fenster davor: Hat nextWindow gerade die nächste Pause gewürfelt, wird sie gekürzt
export function anzeigePause(ad, alt, jetzt) { if (ad && ad !== alt && ad.next > jetzt) ad.next = jetzt + Math.round((ad.next - jetzt) * (anzeige()?.pause ?? 1)); return ad; }
{ const geburtstagsText = EXT.adText; Object.assign(EXT, { fang: fangBonus, adText: () => geburtstagsText() || anzeige()?.text || null }); }
// <<<
