// Jahresplan 2027: gemeinsame Prüfungen für die Monate. Jeder Monat ruft pruefeA (Agent A) bzw. pruefeB (Agent B) in seinem Stub-Test;
// die eigenen Tests des Monats kommen in weitere Dateien test/jahr/<monat>-<a|b>-*.test.mjs. Monats-Agenten ändern diese Datei nie.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { monat, von, bis, imFenster } from '../../js/jahr/index.js';
import { RUETHERS, RUETHER_BY_ID, BOSSES, ARENA_BY_ID, RARITY_BY_ID } from '../../js/data.js';
import { EXT } from '../../js/ext.js';
import { createQuest, tick, ENEMY_TYPES, abilityDef } from '../../js/quest/engine.js';
import { THEMES } from '../../js/quest/draw.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { makeFighter, makeBoss, createBattle, tick as fight } from '../../js/battle.js';
import { clean as cleanMsg } from '../../js/online-merge.js';

const root = new URL('../../', import.meta.url);
export const datei = p => existsSync(fileURLToPath(new URL(p, root)));
// 'm01'. Ein Monat mit kuerzel in der Registry trägt die Kennungen eines anderen (m05-zingst: m02; die Kur stand im ersten Plan im Februar)
export const kurz = id => monat(id)?.kuerzel || id.split('-')[0];
const bild = (name, was) => assert.ok(datei(`art/${name}.png`), `${was}: art/${name}.png fehlt`);
const pfad = (p, was) => assert.ok(datei(p), `${was}: ${p} fehlt`);
const imMonat = (m, d, was) => assert.ok(von(d) >= von(m.from) && von(d) < bis(m.to), `${was}: ${d} liegt außerhalb ${m.from} bis ${m.to}`);
const seeded = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
export const team = (ids = ['christian', 'hildegard', 'micha']) => ids.map((id, i) => makeFighter(RUETHER_BY_ID[id], { uid: `t${i}`, id, rarity: 'normal', level: 5 }));
const belohnung = (rw, was) => {
  if (!rw) return;
  for (const k of ['sats', 'coins']) if (rw[k] != null) assert.ok(Number.isInteger(rw[k]) && rw[k] > 0, `${was}: ${k}`);
  if (rw.ruether) { assert.ok(RARITY_BY_ID[rw.ruether.rarity], `${was}: Seltenheit`); assert.ok(['choice', 'random', undefined].includes(rw.ruether.id) || RUETHER_BY_ID[rw.ruether.id], `${was}: Rüther`); }
};

// ---------- Agent A: Missionen ----------
export function pruefeA(id) {
  const m = monat(id), a = m.a, k = kurz(id);
  assert.ok(m && a, `${id} ist eingehängt`);
  for (const [t, T] of Object.entries(a.enemies || {})) {
    assert.ok(t.startsWith(`${k}-`), `Gegnertyp ${t}: Kennung beginnt mit ${k}-`);
    assert.equal(ENEMY_TYPES[t], T, `Gegnertyp ${t} eingehängt`);
    if (T.sprite) bild(T.sprite, `Gegnertyp ${t}`); else assert.ok(RUETHER_BY_ID[T.face], `Gegnertyp ${t}: face ist ein Rüther`);
  }
  for (const t of Object.keys(a.themes || {})) { assert.ok(t.startsWith(`${k}-`), `Schauplatz ${t}: Kennung beginnt mit ${k}-`); assert.equal(THEMES[t], a.themes[t]); }
  for (const [t, p] of Object.entries(a.themeBg || {})) pfad(p, `Kulisse ${t}`);
  const inEvent = new Set([...(a.events || []).flatMap(ev => Object.keys(ev.missions)), ...(a.kalender?.doors || []).map(d => d.id)]); // Fundament 2: Türen des Kalenders zählen wie ein Event
  for (const q of a.missions || []) {
    assert.ok(q.id.startsWith(`${k}-`), `Mission ${q.id}: Kennung beginnt mit ${k}-`);
    assert.equal(EVENT_BY_ID[q.id], q, `Mission ${q.id} eingehängt`);
    assert.ok(inEvent.has(q.id), `Mission ${q.id} steht in keinem Event (events[].missions) und ist keine Tür des Kalenders`);
    assert.ok(THEMES[q.theme], `Mission ${q.id}: Schauplatz ${q.theme} unbekannt`);
    assert.ok(q.name && q.objective?.label && q.texts?.success && q.texts?.fail && q.layouts?.length, `Mission ${q.id}: name, objective, texts, layouts`);
    for (const D of [...Object.values(q.legend || {}), ...q.layouts.flatMap(l => Object.values(l.legend || {})), ...Object.values(q.things || {})]) if (D.art) bild(D.art, `Mission ${q.id}`);
    for (const l of q.layouts) {
      assert.ok(l.map.every(r => r.length === l.map[0].length), `Mission ${q.id}/${l.id}: Zeilen gleich lang`);
      for (const v of l.variants) {
        for (const e of v.enemies) assert.ok(ENEMY_TYPES[e.type], `Mission ${q.id}/${v.id}: Gegnertyp ${e.type} unbekannt`);
        // startet und rechnet 5 s mit der echten Engine
        const st = createQuest({ mission: q, setup: { layoutId: l.id, variantId: v.id, mirror: false, seed: 7 }, team: team(q.solo ? [q.solo] : q.units > 3 ? RUETHERS.map(r => r.id).slice(0, q.units) : undefined), rng: seeded(7), maxUnits: q.units || 3 });
        for (let i = 0; i < 100 && !st.over; i++) tick(st, 50);
      }
    }
  }
  if (a.kalender) { // Fundament 2: Adventskalender Jahr 2
    assert.equal(a.kalender.doors.length, 24, 'Kalender: 24 Türen');
    for (const d of a.kalender.doors) { assert.ok(EVENT_BY_ID[d.id] && d.title, `Kalender: Tür ${d.id} braucht Mission und title`); if (d.ruether) assert.ok(RUETHER_BY_ID[d.ruether], `Kalender: Tür ${d.id} ruether`); }
    belohnung(a.kalender.grand, 'Kalender grand');
  }
  for (const ev of a.events || []) {
    assert.ok(ev.id.startsWith(`${k}-`), `Event ${ev.id}: Kennung beginnt mit ${k}-`);
    const listed = (ev.chapters || []).flatMap(c => c.missions);
    assert.equal(new Set(listed).size, listed.length, `Event ${ev.id}: eine Mission steht in zwei Kapiteln`);
    for (const c of ev.chapters || []) { assert.ok(c.id, `Event ${ev.id}: Kapitel ohne id`); for (const q of c.missions) assert.ok(ev.missions[q], `Event ${ev.id}: Kapitel ${c.id} nennt ${q}, steht aber nicht in missions`); belohnung(c.reward, `Kapitel ${c.id}`); }
    belohnung(ev.final?.reward, `Event ${ev.id} Abschluss`);
    for (const [q, d] of Object.entries(ev.missions)) {
      assert.ok(Number.isInteger(d.sats) && d.sats > 0, `Mission ${q}: sats`);
      if (d.from) imMonat(m, d.from, `Mission ${q}`);
      if (d.solo) assert.ok(RUETHER_BY_ID[d.solo], `Mission ${q}: solo`);
      for (const r of [...(d.team?.fixed || []), ...(d.team?.only || []), ...(d.team?.exclude || [])]) assert.ok(RUETHER_BY_ID[r], `Mission ${q}: Team ${r}`);
      for (const n of d.needs || []) assert.ok(EVENT_BY_ID[n], `Mission ${q}: needs ${n} unbekannt`);
      belohnung(d.once, `Mission ${q} once`);
      assert.ok(EXT.questSats[q], `Mission ${q}: Belohnungstabelle`);
    }
  }
}

// ---------- Agent B: Welt ----------
const MUELL = [null, undefined, 'x', 42, [], {}, { a: NaN }, { sys: 'x' }, JSON.parse('{"__proto__": {"a": 1}}')];
export function pruefeB(id) {
  const m = monat(id), b = m.b, k = kurz(id);
  assert.ok(m && b, `${id} ist eingehängt`);
  for (const [n, f] of Object.entries(b.teile || {})) { imMonat(m, f[0], `Teilfenster ${n}`); imMonat(m, f[1], `Teilfenster ${n}`); assert.ok(bis(f[1]) > von(f[0]), `Teilfenster ${n}`); }
  for (const [n, d] of Object.entries(b.tage || {})) imMonat(m, d, `Tag ${n}`);
  for (const [bid, d] of Object.entries(b.bosses || {})) {
    assert.ok(bid.startsWith(`${k}-`), `Boss ${bid}: Kennung beginnt mit ${k}-`);
    pfad(d.art || `art/boss-${bid}.png`, `Boss ${bid}`);
    for (const atk of [d.fast, ...d.charged, ...(d.rage?.add || []), ...(d.rage?.replace || [])]) {
      assert.ok(atk.name && atk.warn > 0 && Number.isFinite(atk.damage), `Boss ${bid}: Attacke ${atk?.name} braucht name, warn, damage`);
      if (atk.show?.src) pfad(atk.show.src, `Boss ${bid}, ${atk.name}`);
    }
    for (const r of d.rules || []) assert.ok(RUETHER_BY_ID[r.ruether], `Boss ${bid}: Regel für unbekannten Rüther ${r.ruether}`);
    // 60 s Kampf mit der echten Engine, mit Tippen: wirft nicht, HP bleiben Zahlen
    const s = createBattle({ team: team(), enemy: makeBoss(BOSSES[bid], 3), rng: seeded(3), sats: 5000 });
    for (let i = 0; i < 1200 && !s.over; i++) fight(s, 50, { taps: 1, dodge: i % 37 === 0, special: i % 90 === 0 ? 0 : null });
    assert.ok(Number.isFinite(s.enemy.btc) && s.team.every(f => Number.isFinite(f.btc)), `Boss ${bid}: Kampf rechnet`);
  }
  for (const x of b.arenas || []) {
    assert.ok(x.id.startsWith(`${k}-`), `Arena ${x.id}: Kennung beginnt mit ${k}-`);
    assert.equal(ARENA_BY_ID[x.id].jahr, id);
    assert.ok(x.bg?.includes('/'), `Arena ${x.id}: bg (Bildpfad der Kulisse) fehlt`); pfad(x.bg, `Arena ${x.id}`);
    if (x.levels) assert.equal(x.levels.length, 5, `Arena ${x.id}: fünf Level-Namen`);
    if (x.charter) assert.ok(Number.isFinite(x.lat) && Number.isFinite(x.lon), `Arena ${x.id}: Charter-Ziel braucht lat/lon`);
    belohnung(x.prize, `Arena ${x.id} Preis`);
  }
  for (const p of b.patches || []) { assert.ok(BOSSES[p.boss], `Patch: Boss ${p.boss} unbekannt`); if (p.from) imMonat(m, p.from, `Patch ${p.boss}`); }
  for (const s of b.skins || []) {
    assert.ok(s.share >= 0 && s.share <= 1, `Variante ${s.id}: share zwischen 0 und 1`);
    for (const r of s.only || []) assert.ok(RUETHER_BY_ID[r], `Variante ${s.id}: only ${r}`);
    assert.equal(EXT.skins[s.id].jahr, id);
  }
  const ids = (b.achievements || []).map(a => a.id);
  assert.equal(new Set(ids).size, ids.length, 'Erfolge: doppelte Kennung');
  for (const a of b.achievements || []) assert.ok(a.id.startsWith(`${k}-`) && a.name && a.desc && typeof a.when === 'function', `Erfolg ${a.id}: Kennung ${k}-…, name, desc, when`);
  // Fundament 2: Geburtstag, Sperren und Stärkungen als Daten
  if (b.geburtstag) { const g = b.geburtstag; assert.match(g.tag, /^\d\d-\d\d$/, 'geburtstag.tag MM-TT'); assert.ok(g.spieler && Array.isArray(g.geschenke || []), 'geburtstag: spieler, geschenke'); for (const x of g.geschenke || []) { assert.ok(x.von && (x.text || x.name), 'Geschenk: von und text'); if (typeof x.reward !== 'function') belohnung(x.reward, `Geschenk von ${x.von}`); } }
  for (const x of [...(b.sperren || []), ...(b.staerken || [])]) { assert.ok(x.grund, 'Sperre/Stärkung braucht grund'); for (const n of x.kampf || []) assert.ok(RUETHERS.some(r => r.attacks.some(q => q.name === n)), `Sperre/Stärkung: Attacke ${n} unbekannt`); for (const n of x.quest || []) assert.ok(abilityDef(n), `Sperre: Fähigkeit ${n} unbekannt`); }
  const sys = b.system;
  if (sys?.clean) {
    const frisch = sys.clean(null);
    assert.ok(frisch && typeof frisch === 'object' && !Array.isArray(frisch), 'system.clean(null) liefert ein Objekt');
    assert.deepEqual(sys.clean(structuredClone(frisch)), frisch, 'system.clean ist stabil (ein bereinigter Stand bleibt, wie er ist)');
    for (const x of MUELL) assert.doesNotThrow(() => JSON.stringify(sys.clean(x)), 'system.clean hält kaputte Stände aus');
  }
  if (sys?.screen) assert.equal(typeof sys.screen.mount, 'function', 'system.screen.mount');
  for (const [n, K] of Object.entries(b.online?.kinds || {})) {
    assert.ok(n.startsWith(`${k}-`), `Online-Art ${n}: Kennung beginnt mit ${k}-`);
    for (const x of MUELL) assert.equal(cleanMsg(n, x), null, `Online-Art ${n}: Müll wird abgelehnt`);
    assert.equal(typeof K.apply, 'function');
  }
  // Haken, die im Fenster laufen: mit der Zeit-Info jedes Tages einmal aufrufen, nichts wirft
  for (let t = von(m.from); t < bis(m.to); t += 86_400_000) {
    const z = { id, now: new Date(t + 43_200_000), aktiv: true, gestartet: true, vorbei: false, teil: Object.fromEntries(Object.entries(b.teile || {}).map(([n, f]) => [n, imFenster(f, t + 43_200_000)])), tag: Object.fromEntries(Object.entries(b.tage || {}).map(([n, d]) => [n, imFenster(d, t + 43_200_000)])) };
    for (const h of ['look', 'stops', 'items', 'price', 'band', 'spawn', 'news', 'mix', 'board', 'charter', 'clip', 'feuerwerk']) assert.doesNotThrow(() => b[h]?.(z), `${h} am ${z.now.toLocaleDateString('de-DE')}`);
  }
}
export { RUETHERS };
