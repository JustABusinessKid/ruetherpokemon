import { CONST, IMMOBILIEN } from './data.js';
import { fighterStats, arenaScale } from './progress.js';

// Echtzeit-Engine. tick() mutiert den State und liefert Events für die Animationen.

const freshStatus = () => ({ poison: null, stunUntil: 0, weakenedUntil: 0 });

// inst: Exemplar { uid, rarity, level } oder undefined (Normal, Level 1)
export function makeFighter(def, inst) {
  const { btc, power } = fighterStats(def, inst);
  return {
    id: def.id, uid: inst?.uid || null, name: def.name, rarity: inst?.rarity || 'normal', level: inst?.level || 1,
    btc, maxBtc: btc, power, attacks: def.attacks, energy: 0, used: {}, status: freshStatus(),
  };
}

export function makeBoss(def, arenaLevel = 1) {
  const scale = arenaScale(arenaLevel);
  const dmg = n => Math.floor(n * scale);
  const btc = Math.floor(def.btc * scale);
  const absent = def.absent?.level === arenaLevel ? def.absent.ms : 0; // v21: Stefan erscheint auf Lv. 3 erst nach absent ms
  // Jahr 2027: rage = benannte Wut-Phase { name, at, fastEvery, chargedEvery, fast, add: [Lade-Attacken dazu], replace: [statt der alten], heal, art },
  // rules = Rüther-Regeln (siehe ruleK, bonusFor), art = eigenes Bild. Schaden der Wut-Attacken skaliert wie der Rest.
  const sc = a => ({ ...a, damage: dmg(a.damage || 0), ...(a.self && { self: dmg(a.self) }) });
  const rage = def.rage ? { ...def.rage, ...(def.rage.fast && { fast: sc(def.rage.fast) }), ...(def.rage.add && { add: def.rage.add.map(sc) }), ...(def.rage.replace && { replace: def.rage.replace.map(sc) }) } : null;
  return {
    ...(rage && { rageCfg: rage }), ...(def.rules && { rules: def.rules }), ...(def.art && { art: def.art }),
    id: def.id, name: def.name, btc, maxBtc: btc, arenaLevel, rage: false, duration: def.duration, // v8: eigene Kampfdauer (Tachionenbitcoin)
    fast: sc(def.fast),
    charged: def.charged.map(sc),
    chargedIndex: 0, fastEvery: def.fast.every, chargedEvery: CONST.CHARGED_EVERY,
    nextFastAt: def.fast.every + absent, nextChargedAt: CONST.CHARGED_EVERY + absent, warning: null, absentUntil: absent, hasteUntil: 0, hasteEvery: 0,
    shieldUntil: 0, shieldBlock: 0, status: freshStatus(),
  };
}

// sats (v12): Kontostand beim Kampfstart; Moshes Investment-Code (atk.sats) nimmt davon, satsLost zählt mit (Spec v12 §2)
// queue (Jahr 2027): weitere Gegner, die nacheinander in denselben Kampf kommen (Dreigestirn, Rubberts, Boss-Rush); die Kampfdauer
// ist dann die Summe aller Gegner. Fällt einer, kommt nach NEXT_MS der nächste (Events enemyDown, enemyNext); Sieg erst nach dem letzten.
export const NEXT_MS = 1500;
const lasts = e => e.duration || CONST.BATTLE_DURATION;
export function createBattle({ team, enemy, queue = [], rng = Math.random, duration = lasts(enemy) + queue.reduce((n, e) => n + lasts(e), 0), sats = 0 }) {
  const s = {
    team: structuredClone(team), active: 0, enemy: structuredClone(enemy), queue: structuredClone(queue), blackoutUntil: 0, notes: {},
    time: 0, duration, summons: [], enemySummons: [], tapCooldown: 0, over: false, won: null, reason: null, rng,
    sats, satsLost: 0, immobilien: [], strikeUntil: 0, // v21: Stefans Streik sperrt bis dahin die Spezial-Attacken
    // Abwehr: dodgeAt = gemerkter Wisch ohne Warnung (Puffer), dodgeLockUntil = Sperre nach Fehlversuch (dodgeLockQuiet: seitdem
    // nicht mehr gewischt), lastAttackAt/lastWarning = letzter Einschlag und seine Warnung (abwehrbar? ausgewichen?)
    dodgeAt: null, dodgeLockUntil: 0, dodgeLockQuiet: false, dodgeMisses: 0, lastAttackAt: -Infinity, lastWarning: null,
  };
  applyRules(s);
  return s;
}

// ---------- Jahr 2027: Rüther-Regeln eines Bosses (enemy.rules) ----------
// Regel = { ruether, team?, taken?, dealt?, immune?, once? }. Ohne team gilt sie für diesen Rüther selbst (er steht vorn bzw. er
// greift an), mit team: true für das ganze Team, solange er im Team ist. taken = Faktor auf Boss-Schaden, dealt = Faktor auf
// eigenen Schaden, immune = Namen der Boss-Attacken, die ihm nichts tun (true = alle Lade-Attacken), once = einmalige Sonderaktion
// { name, damage, stun, away, heal, weaken, poison, text, fx }: ein zusätzlicher Spezial-Knopf nur für ihn, kostet keine Energie.
// Je Attacke geht auch atk.vs = { viktor: 2 } (Faktor gegen genau diesen Rüther).
const ruleFor = (s, r, me) => (r.team ? s.team.some(f => f.id === r.ruether) : me.id === r.ruether);
export const takenK = (s, me, atk) => (s.enemy.rules || []).reduce((k, r) => (r.taken != null && ruleFor(s, r, me) ? k * r.taken : k), atk?.vs?.[me.id] ?? 1);
export const dealtK = (s, me) => (s.enemy.rules || []).reduce((k, r) => (r.dealt != null && ruleFor(s, r, me) ? k * r.dealt : k), 1);
export const immune = (s, me, atk, kind) => (s.enemy.rules || []).some(r => r.immune && me.id === r.ruether && (r.immune === true ? kind === 'charged' : r.immune.includes(atk.name)));
function applyRules(s) {
  for (const f of s.team) {
    const bonus = (s.enemy.rules || []).filter(r => r.once && r.ruether === f.id).map(r => ({ cost: 0, damage: 0, fx: 'bonus', ...r.once, once: true, bonus: true }));
    f.attacks = [...f.attacks.filter(a => !a.bonus), ...bonus];
  }
}

// Abwehrbar ist, was trifft: Schaden, Gift oder Betäubung. Reine Heilung/Beschwörung wirkt immer („nicht abwehrbar").
export const dodgeable = atk => atk.damage > 0 || !!atk.poison || !!atk.stun || !!atk.drainEnergy || !!atk.strike || !!atk.blackout || !!atk.sats;
export const absent = s => s.time < (s.enemy.absentUntil || 0); // v21: Stefan noch nicht erschienen

const alive = f => f.btc > 0;
const stunned = (f, t) => f.status.stunUntil > t;

function heal(f, n) { const h = Math.max(0, Math.min(n, f.maxBtc - f.btc)); f.btc += h; return h; }
function hurt(f, n) { const d = Math.max(0, Math.min(Math.floor(n), f.btc)); f.btc -= d; return d; }
// Treffer am Boss: ein Schild (atk.shield) hält bis shieldUntil den Anteil shieldBlock ab
const hurtEnemy = (s, n) => hurt(s.enemy, s.enemy.shieldUntil > s.time ? n * (1 - s.enemy.shieldBlock) : n);
function poison(f, p, t) { f.status.poison = { perSec: p.perSec, until: t + p.ms, acc: 0 }; }

// v12: Moshes Investment-Code trifft (weder normal noch perfekt ausgewichen): amount = min(max, floor(pct × Rest)), unter min nur
// „Ratenzahlung". Je Treffer eine andere Immobilie, Reihenfolge per rng, von vorn erst, wenn alle durch sind. Konto und
// Rückzahlung (AD_RENDITE) verbucht app.js; die Engine kennt keinen Spielstand
function loseSats(s, atk, ev) {
  const left = s.sats - s.satsLost, cheap = left < atk.sats.min;
  const amount = cheap ? 0 : Math.min(atk.sats.max, Math.floor(atk.sats.pct * left));
  // Jahr 2027: atk.sats.notes = eigene Texte je Treffer (sonst Moshes Immobilien), atk.sats.cheap = Text unter dem Mindestbetrag
  const own = atk.sats.notes, key = own ? atk.name : null;
  let list = own ? s.notes[key] || [] : s.immobilien;
  if (!cheap && !list.length) { list = (own || IMMOBILIEN).map(x => [s.rng(), x]).sort((a, b) => a[0] - b[0]).map(p => p[1]); if (own) s.notes[key] = list; else s.immobilien = list; }
  s.satsLost += amount;
  ev.push({ type: 'satsLost', amount, note: cheap ? atk.sats.cheap || 'Dann eben Ratenzahlung.' : list.pop() });
}

function stunEnemy(s, ms, ev) {
  const e = s.enemy;
  e.status.stunUntil = s.time + ms;
  e.warning = null;
  e.nextFastAt = Math.max(e.nextFastAt, e.status.stunUntil + CONST.STUN_GRACE);
  e.nextChargedAt = Math.max(e.nextChargedAt, e.status.stunUntil + CONST.STUN_GRACE);
  ev.push({ type: 'stun', target: 'enemy', ms });
}

function applySpecial(s, me, atk, ev) {
  const e = s.enemy;
  const dealt = atk.damage > 0 ? hurtEnemy(s, atk.damage * me.power * dealtK(s, me)) : 0;
  ev.push({ type: 'special', attack: atk, damage: dealt, fighter: me });
  if (atk.away) { // Jahr 2027, Sonderaktion: der Boss ist ms lang weg (wie „nicht erschienen“), seine laufende Attacke verpufft
    e.absentUntil = s.time + atk.away; e.warning = null;
    e.nextFastAt = Math.max(e.nextFastAt, e.absentUntil + e.fastEvery); e.nextChargedAt = Math.max(e.nextChargedAt, e.absentUntil + CONST.STUN_GRACE);
    ev.push({ type: 'away', ms: atk.away });
  }
  if (atk.poison) { poison(e, atk.poison, s.time); ev.push({ type: 'poisoned', target: 'enemy', ms: atk.poison.ms }); }
  if (atk.stun) stunEnemy(s, atk.stun, ev);
  if (atk.weaken) { e.status.weakenedUntil = s.time + atk.weaken; ev.push({ type: 'weaken', ms: atk.weaken }); }
  if (atk.drain && dealt > 0) ev.push({ type: 'heal', target: 'me', amount: heal(me, dealt) });
  if (atk.heal) ev.push({ type: 'heal', target: 'me', amount: heal(me, atk.heal) });
  if (atk.summon) {
    s.summons = atk.summon.map(x => ({ id: x.id, name: x.name, damage: x.damage, power: me.power, nextAt: s.time + CONST.SUMMON_INTERVAL, until: s.time + atk.summonMs }));
    ev.push({ type: 'summoned', names: atk.summon.map(x => x.name), ids: atk.summon.map(x => x.id), ms: atk.summonMs });
  }
}

function resolveEnemyAttack(s, me, ev) {
  const e = s.enemy, w = e.warning, atk = w.attack;
  let factor = 1;
  if (e.status.weakenedUntil > s.time) factor *= CONST.WEAKEN_FACTOR;
  if (w.dodged) factor *= w.perfect ? 0 : CONST.DODGE_FACTOR;
  const imm = immune(s, me, atk, w.kind); // Jahr 2027: dieser Rüther ist gegen die Attacke immun
  const dealt = atk.damage > 0 && !imm ? hurt(me, atk.damage * factor * takenK(s, me, atk)) : 0;
  s.lastAttackAt = s.time; s.lastWarning = w;
  ev.push({ type: 'enemyAttack', kind: w.kind, attack: atk, damage: dealt, dodged: w.dodged, perfect: !!w.perfect, fighter: me, ...(imm && { immune: true }) }); // fighter: KO-Wechsel im selben Schritt steht schon in s.active
  if (!w.dodged && !imm) {
    if (atk.poison) { poison(me, atk.poison, s.time); ev.push({ type: 'poisoned', target: 'me', ms: atk.poison.ms }); }
    if (atk.stun) { me.status.stunUntil = s.time + atk.stun; ev.push({ type: 'stun', target: 'me', ms: atk.stun }); }
    if (atk.sats) loseSats(s, atk, ev);
    if (atk.drainEnergy) { // v21 Umverteilung: Mining-Energie weg, er heilt sich um genau das
      const n = Math.min(me.energy, atk.drainEnergy);
      me.energy -= n;
      ev.push({ type: 'energyDrain', amount: n });
      if (n > 0) ev.push({ type: 'heal', target: 'enemy', amount: heal(e, n) });
    }
    if (atk.strike) { s.strikeUntil = s.time + atk.strike; ev.push({ type: 'strike', ms: atk.strike }); }
    if (atk.blackout) { s.blackoutUntil = s.time + atk.blackout; ev.push({ type: 'blackout', ms: atk.blackout }); } // Bild kurz schwarz
  }
  // Jahr 2027, wirken immer (wie Heilung): Schild, Treffer auf den Boss selbst
  if (atk.shield) { e.shieldUntil = s.time + atk.shield.ms; e.shieldBlock = Math.min(1, Math.max(0, atk.shield.block ?? 0.5)); ev.push({ type: 'shield', ms: atk.shield.ms, block: e.shieldBlock }); }
  if (atk.self) ev.push({ type: 'selfHit', damage: hurt(e, atk.self) });
  if (atk.haste) { e.hasteUntil = s.time + atk.haste.ms; e.hasteEvery = atk.haste.every; } // Bulletproof Coffee: wirkt immer
  if (atk.heal) ev.push({ type: 'heal', target: 'enemy', amount: heal(e, atk.heal) });
  if (atk.summon) { // Gegner-Helfer, Ausweichen hilft nicht
    s.enemySummons = atk.summon.map(x => ({ id: x.id, name: x.name, damage: x.damage, nextAt: s.time + CONST.SUMMON_INTERVAL, until: s.time + atk.summonMs }));
    ev.push({ type: 'enemySummoned', ids: atk.summon.map(x => x.id), names: atk.summon.map(x => x.name), ms: atk.summonMs, ...(atk.summon.some(x => x.art) && { arts: atk.summon.map(x => x.art || null) }) }); // arts (Jahr 2027): eigene Bildpfade der Helfer
  }
  e.warning = null;
  if (w.kind === 'fast') {
    e.nextFastAt = s.time + (e.hasteUntil > s.time ? Math.min(e.fastEvery, e.hasteEvery) : e.fastEvery);
  } else {
    e.nextChargedAt = s.time + e.chargedEvery;
    e.chargedIndex = (e.chargedIndex + 1) % e.charged.length;
    e.nextFastAt = Math.max(e.nextFastAt, s.time + 1000);
  }
  if (atk.selfStun && alive(e)) stunEnemy(s, atk.selfStun, ev); // „Bot hängt“: er betäubt sich selbst
}

function rageStep(s, ev) {
  const e = s.enemy;
  const c = e.rageCfg;
  if (e.rage || !alive(e) || e.btc > (c?.at ?? CONST.RAGE_AT) * e.maxBtc) return;
  e.rage = true;
  e.fastEvery = Math.min(e.fastEvery, c?.fastEvery ?? CONST.RAGE_FAST_EVERY); // v8: schnellere Bosse werden in der Wut nicht langsamer
  e.chargedEvery = Math.min(e.chargedEvery, c?.chargedEvery ?? CONST.RAGE_CHARGED_EVERY);
  e.nextFastAt = s.time + e.fastEvery;
  e.nextChargedAt = Math.min(e.nextChargedAt, s.time + e.chargedEvery);
  if (c) { // benannte Wut-Phase: eigene Attacken, andere schnelle Attacke, Heilung; eine laufende Warnung bleibt
    if (c.fast) e.fast = c.fast;
    if (c.replace) { e.charged = c.replace; e.chargedIndex = 0; }
    if (c.add) { e.chargedIndex = e.charged.length; e.charged = [...e.charged, ...c.add]; } // die neue kommt als Nächstes
    if (c.heal) ev.push({ type: 'heal', target: 'enemy', amount: heal(e, c.heal) });
  }
  ev.push({ type: 'rage', ...(c?.name && { name: c.name }), ...(c?.art && { art: c.art }) });
}

function enemyStep(s, me, ev) {
  const e = s.enemy;
  if (stunned(e, s.time) || absent(s)) return;
  if (!e.warning) {
    const chargedFirst = e.nextChargedAt <= e.nextFastAt;
    const kind = chargedFirst ? 'charged' : 'fast';
    const attack = chargedFirst ? e.charged[e.chargedIndex] : e.fast;
    const dueAt = chargedFirst ? e.nextChargedAt : e.nextFastAt;
    // Mindestabstand zum letzten Einschlag: sonst ginge eine Warnung nahtlos in die nächste über (schnell → Lade 17 ms)
    if (s.time >= dueAt - attack.warn && s.time >= s.lastAttackAt + CONST.ATTACK_GAP) {
      const w = e.warning = { kind, attack, startAt: s.time, firesAt: Math.max(dueAt, s.time + attack.warn), dodged: false, perfect: false, dodgeable: dodgeable(attack) };
      spareLock(s);
      ev.push({ type: 'warn', kind, attack, ms: w.firesAt - s.time, dodgeable: w.dodgeable });
      if (w.dodgeable && s.dodgeAt != null && s.time - s.dodgeAt <= CONST.DODGE_BUFFER) dodgeWarning(s, w, me, ev, true); // gemerkter Wisch
    }
  }
  if (e.warning && s.time >= e.warning.firesAt) resolveEnemyAttack(s, me, ev);
}

// Ausweichen gelingt: im Puffer (buffered) normal, sonst „Perfekt!" in den letzten DODGE_PERFECT ms
function dodgeWarning(s, w, me, ev, buffered = false) {
  const ms = w.firesAt - s.time;
  w.dodged = true;
  w.perfect = !buffered && ms <= CONST.DODGE_PERFECT;
  s.dodgeAt = null; s.dodgeMisses = 0;
  if (w.perfect) me.energy = Math.min(CONST.MAX_ENERGY, me.energy + CONST.PERFECT_ENERGY);
  ev.push({ type: 'dodge', kind: w.kind, perfect: w.perfect, ms });
}

// Ein einzelner Fehlversuch (keiner davor in Folge, seitdem nicht mehr gewischt) sperrt keine abwehrbare Warnung: weder die
// Reaktion auf den nächsten Angriff noch den zweiten Versuch nach einem knapp zu frühen Wisch. Wer in der Sperre weiterwischt
// oder im Takt wischt (Fehlversuche in Folge), bleibt gesperrt
function spareLock(s) {
  const w = s.enemy.warning;
  if (w?.dodgeable && s.dodgeLockQuiet && s.dodgeMisses === 1 && s.time < s.dodgeLockUntil) s.dodgeLockUntil = s.time;
}

// Sperre nach Fehlversuchen: DODGE_LOCK je Fehlversuch in Folge (höchstens 3×). Ruhe (2 × DODGE_LOCK nach der Sperre) oder ein
// gelungenes Ausweichen setzen die Folge zurück; so hilft auch Wischen im Takt (alle 0,7–1,5 s) nicht
const lockMs = s => CONST.DODGE_LOCK * Math.min(3, Math.max(1, s.dodgeMisses));

// Wisch (input.dodge): in der Sperre verlängert er sie; mit abwehrbarer Warnung zählt er sofort (ein zweiter verpufft);
// sonst wird er DODGE_BUFFER ms gemerkt (dodgeStep)
function tryDodge(s, me, ev) {
  const w = s.enemy.warning;
  if (s.time < s.dodgeLockUntil) { s.dodgeLockUntil = s.time + lockMs(s); s.dodgeLockQuiet = false; return; }
  if (s.time >= s.dodgeLockUntil + 2 * CONST.DODGE_LOCK) s.dodgeMisses = 0;
  if (w?.dodgeable) { if (!w.dodged) dodgeWarning(s, w, me, ev); return; }
  s.dodgeAt ??= s.time;
}

// Gemerkter Wisch ohne passende Warnung: Fehlversuch „zu früh" bzw. „zu spät" (bis DODGE_LATE nach einem Einschlag),
// „nicht abwehrbar" während oder kurz nach einer Heilung/Beschwörung; Sperre ab dem Wisch. Der erste Wisch kurz nach einem
// ausgewichenen Einschlag (nervöser Doppelwisch) verpufft still: kein Fehlversuch, keine Sperre
function dodgeStep(s, ev) {
  if (s.dodgeAt == null || s.time - s.dodgeAt <= CONST.DODGE_BUFFER) return;
  const w = s.enemy.warning, lw = s.lastWarning, late = s.dodgeAt - s.lastAttackAt <= CONST.DODGE_LATE, at = s.dodgeAt;
  s.dodgeAt = null;
  if (late && lw.dodged && !lw.spare) { lw.spare = true; return; }
  const reason = (w && !w.dodgeable) || (late && !lw.dodgeable) ? 'immune' : late ? 'late' : 'early';
  s.dodgeMisses++;
  s.dodgeLockUntil = at + lockMs(s); s.dodgeLockQuiet = true;
  spareLock(s);
  ev.push({ type: 'dodgeMiss', reason, lockMs: Math.max(0, s.dodgeLockUntil - s.time) });
}

// Spielzeit bis zur Warnung vor der nächsten Lade-Attacke, mindestens (0, solange sie läuft). Die UI lässt einen
// Gegner-Spruch nur kommen, wenn er bis dahin ausreden kann; sonst ersetzt ihn der Ausruf sofort (Spec v7 §2c).
export function msToChargedWarn(s) {
  const e = s.enemy;
  if (e.warning?.kind === 'charged') return 0;
  return Math.max(0, e.nextChargedAt - e.charged[e.chargedIndex].warn - s.time);
}

// Helfer schlagen alle SUMMON_INTERVAL auf target, abgelaufene fliegen raus
function helperStep(s, list, target, type, ev) {
  for (const su of list) {
    while (su.nextAt <= s.time && su.nextAt <= su.until) {
      ev.push({ type, id: su.id, name: su.name, damage: hurt(target, su.damage * (su.power || 1)) });
      su.nextAt += CONST.SUMMON_INTERVAL;
    }
  }
  return list.filter(su => su.nextAt <= su.until);
}

function poisonStep(s, f, who, ev, dt) {
  const p = f.status.poison;
  if (!p) return;
  p.acc += dt;
  while (p.acc >= 1000 && alive(f)) {
    p.acc -= 1000;
    ev.push({ type: 'poison', target: who, damage: hurt(f, p.perSec) });
  }
  if (s.time >= p.until) f.status.poison = null;
}

// Der nächste Gegner der Reihe tritt an: seine Uhren laufen ab jetzt + NEXT_MS, Helfer und Schild des alten sind weg
function nextEnemy(s, ev) {
  const prev = s.enemy, e = s.enemy = s.queue.shift(), off = s.time + NEXT_MS;
  e.nextFastAt += off; e.nextChargedAt += off;
  if (e.absentUntil) e.absentUntil += off;
  s.enemySummons = []; s.strikeUntil = Math.min(s.strikeUntil, s.time);
  applyRules(s);
  ev.push({ type: 'enemyDown', enemy: prev }, { type: 'enemyNext', enemy: e, left: s.queue.length, ms: NEXT_MS });
}

function finish(s, won, reason, ev) {
  s.over = true; s.won = won; s.reason = reason;
  ev.push(won ? { type: 'win' } : { type: 'lose', reason });
  return ev;
}

// input: { taps?: n, dodge?: bool, special?: index, switchTo?: index }
export function tick(s, dt, input = {}) {
  const ev = [];
  if (s.over) return ev;
  s.time += dt;
  s.tapCooldown = Math.max(0, s.tapCooldown - dt);
  let me = s.team[s.active];

  const sw = input.switchTo;
  if (sw != null && sw !== s.active && s.team[sw] && alive(s.team[sw])) {
    s.active = sw; me = s.team[sw];
    ev.push({ type: 'switch', to: sw, fighter: me });
  }
  const meStunned = stunned(me, s.time);
  for (let i = 0; i < (input.taps || 0); i++) {
    if (meStunned) { ev.push({ type: 'stunnedTap' }); break; }
    if (s.tapCooldown > 0) break;
    if (absent(s)) { s.tapCooldown = CONST.FAST_COOLDOWN; ev.push({ type: 'absentTap' }); break; } // leerer Prüfungstisch: kein Schaden, keine Energie
    const d = hurtEnemy(s, CONST.FAST_DAMAGE * me.power * dealtK(s, me));
    me.energy = Math.min(CONST.MAX_ENERGY, me.energy + CONST.FAST_ENERGY);
    s.tapCooldown = CONST.FAST_COOLDOWN;
    ev.push({ type: 'fast', damage: d });
  }
  if (input.dodge) tryDodge(s, me, ev);
  if (input.special != null) {
    const atk = me.attacks[input.special];
    if (atk && !atk.locked && !meStunned && !absent(s) && s.time >= s.strikeUntil && me.energy >= atk.cost && !(atk.once && me.used[atk.name])) { // Jahr 2027: locked = für einen Zeitraum gesperrt (Grund als Text)
      me.energy -= atk.cost;
      if (atk.once) me.used[atk.name] = true;
      applySpecial(s, me, atk, ev);
    } else {
      ev.push({ type: 'specialDenied', index: input.special });
    }
  }

  s.summons = helperStep(s, s.summons, s.enemy, 'summon', ev);
  if (!absent(s)) rageStep(s, ev); // v21: nicht erschienen = auch keine Wut
  if (alive(s.enemy)) {
    enemyStep(s, me, ev);
    s.enemySummons = helperStep(s, s.enemySummons, me, 'enemySummon', ev); // enemySummonStep
  }
  dodgeStep(s, ev);
  poisonStep(s, me, 'me', ev, dt);
  poisonStep(s, s.enemy, 'enemy', ev, dt);

  if (!alive(s.enemy)) {
    if (!s.queue.length) return finish(s, true, 'ko', ev);
    nextEnemy(s, ev);
  }
  if (!alive(me)) {
    ev.push({ type: 'faint', fighter: me });
    const next = s.team.findIndex(alive);
    if (next === -1) return finish(s, false, 'wiped', ev);
    s.active = next;
    ev.push({ type: 'switch', to: next, fighter: s.team[next] });
  }
  if (s.time >= s.duration) return finish(s, false, 'timeout', ev);
  return ev;
}
