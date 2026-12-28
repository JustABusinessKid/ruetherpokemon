// Termin mit Krämers: Buchungssystem. Krämers haben fast nie Zeit und machen lieber belanglose Sidequests. Jede Buchung wird
// bestätigt, umgebucht, auf die Warteliste gesetzt und am Ende abgesagt. Nach 10, 15, 20 und 25 Anfragen kommt statt der normalen
// Absage eine Nachricht, die eine Mission freischaltet (MISSIONS, gespielt in js/quest/kraemer-missions.js). Sind alle freigeschalteten geschafft
// und 35 Anfragen erreicht, bleibt der Termin stehen und das Finale „Das Treffen“ lässt sich spielen (FINALE).
// Oben reine Logik (getestet, ohne DOM), unten der Screen. Optik in css/kraemer.css (Klassen kr-*).
// Spielstand save.kraemer = { n, cur, log, burned, stats, seen }:
//   n      Zahl der abgesagten Buchungen (mischt den Kalender neu)
//   cur    laufende Buchung { at, first, t0, st, moves, steps: [{ t, k, v, q?, to? }] } oder null; st: asked | ok | move | counter | wait
//   log    Verlauf, neueste zuerst: [{ t, k, v, at, q?, to?, m? }], k: confirm | fix | move | counter | wait | cancel | mission (m = Index) | met
//   burned [{ at, q }], neueste zuerst, höchstens BURNED_MAX: Slots, die Krämers zuletzt für eine Sidequest gebraucht haben
//   stats  { req, moved, cancelled }, seen: Zeit des letzten Blicks in den Verlauf
//   unlocked Zahl der freigeschalteten Missionen (0–4), met Zahl der Treffen, metReq Anfragen-Stand beim letzten Treffen
import { hashStr } from './quests.js';
import { RUETHER_BY_ID } from './data.js';
import { EVENT_SATS } from './progress.js';

const SEC = 1000, MIN = 60_000, DAY = 86_400_000;
export const TROST_SATS = 21;                                     // Trostpflaster je Absage
export const SLOT_TIMES = [[10, 0], [12, 30], [15, 0], [17, 30], [19, 0]];
export const DAYS = 14, BUSY_PCT = 68, LOG_MAX = 40, BURNED_MAX = 6; // BURNED_MAX klein halten: sonst läuft der Kalender voll
const ODD_TIMES = [[6, 40], [7, 15], [11, 11], [13, 37], [16, 55], [20, 15]]; // Uhrzeiten, auf die Krämers umbuchen

// Krämers Sidequests = die Ausreden ohne Mission. name: Titel in der Liste, inf: passt hinter „wir müssen …“ (so stehen sie in den
// Nachrichten). Reihenfolge egal, ids nicht ändern (stehen im Spielstand).
export const SIDEQUESTS = [
  { id: 'tuev', name: 'Auto zum TÜV bringen', inf: 'das Auto zum TÜV bringen', note: 'Die Plakette ist seit März abgelaufen' },
  { id: 'umzug', name: 'Beim Umzug helfen', inf: 'Bekannten beim Umzug helfen', note: 'Vierter Stock, kein Aufzug, 60 Kartons' },
  { id: 'kueche', name: 'Die neue Küche planen', inf: 'im Möbelhaus die neue Küche planen', note: 'Dritter Termin, die Arbeitsplatte steht noch nicht fest' },
  { id: 'handwerker', name: 'Auf den Handwerker warten', inf: 'auf den Handwerker warten', note: 'Er kommt zwischen 7 und 17 Uhr' },
  { id: 'steuer', name: 'Die Steuererklärung machen', inf: 'die Steuererklärung machen', note: 'Die Frist ist schon zweimal verlängert' },
  { id: 'garten', name: 'Den Garten winterfest machen', inf: 'den Garten winterfest machen', note: 'Die Hecke vom Nachbarn hängt rüber' },
  { id: 'familienfeier', name: 'Familienfeier', inf: 'zu einer Familienfeier', note: 'Runder Geburtstag, Anwesenheit ist Pflicht' },
  { id: 'streichen', name: 'Das Wohnzimmer streichen', inf: 'das Wohnzimmer streichen', note: 'Offen ist noch: Eierschale oder Altweiß' },
  { id: 'autohaus', name: 'Ein neues Auto aussuchen', inf: 'im Autohaus ein neues Auto aussuchen', note: 'Probefahrt Nummer sieben' },
  { id: 'urlaub', name: 'Den Sommerurlaub buchen', inf: 'den Sommerurlaub buchen', note: 'Der Frühbucherrabatt endet heute' },
  { id: 'keller', name: 'Den Keller entrümpeln', inf: 'den Keller entrümpeln', note: 'Der Sperrmüll kommt morgens um sechs' },
  { id: 'reifen', name: 'Winterreifen aufziehen lassen', inf: 'die Winterreifen aufziehen lassen', note: 'Die Werkstatt hatte nur diesen einen Termin' },
  { id: 'schrank', name: 'Den Kleiderschrank aufbauen', inf: 'den neuen Kleiderschrank aufbauen', note: 'Es sind drei Schrauben übrig' },
  { id: 'arbeit', name: 'Länger arbeiten', inf: 'länger arbeiten', note: 'Quartalsabschluss, wie jeden Monat' },
  { id: 'strassenfest', name: 'Das Straßenfest vorbereiten', inf: 'das Straßenfest vorbereiten', note: 'Eingeteilt für Nudelsalat und Bierbänke' },
  { id: 'training', name: 'Zum Training', inf: 'zum Training', note: 'Wer fehlt, zahlt in die Mannschaftskasse' },
];
const QUEST_BY_ID = Object.fromEntries(SIDEQUESTS.map(q => [q.id, q]));
// Die Missionen: at = ab so vielen Anfragen ersetzt msg die nächste Absage und schaltet die Mission frei (eine je Absage, der Reihe nach).
// id = Mission in js/quest/kraemer-missions.js (Belohnung EVENT_SATS, geschafft = save.questLog[id].done), ruether spielt sie solo.
export const MISSIONS = [
  { id: 'kr-apotheke', at: 10, ruether: 'christian', name: 'Notdienst in der Apotheke', msg: 'Wir würden ja wirklich gern. Aber Jörg hat an dem Tag Notdienst, und ohne ihn läuft die Apotheke nicht. Wenn den jemand anders übernehmen würde …' },
  { id: 'kr-termin', at: 15, ruether: 'ramona', name: 'Maitas Termin', msg: 'Maita hat an dem Tag ihren Termin. Der ist seit Monaten ausgebucht, den kann man nicht einfach verlegen.' },
  { id: 'kr-resort', at: 20, ruether: 'micha', name: 'Das Resort', msg: 'Da sind wir schon im Resort. Fünf Sterne, alles inklusive, das kann man nicht stornieren.' },
  { id: 'kr-gaeste', at: 25, ruether: 'hildegard', name: 'Die besseren Gäste', msg: 'An dem Abend haben wir Gäste. Wichtige Gäste. Am Tisch ist leider kein Platz mehr.' },
  // Fünf weitere (Sebi, 2026-12-28: „noch mehr Krämer-Missionen, paar sind mit allen 4 schon durch“). Die Schwellen hat Claude gesetzt: die erste vor dem ersten Treffen, die anderen danach
  { id: 'kr-kueche', at: 30, ruether: 'micha', name: 'Die neue Küche', msg: 'An dem Tag kommt die neue Küche. Kochinsel, vier Meter. Da müssen wir dabei sein, sonst bauen die das falsch auf.' },
  { id: 'kr-vortrag', at: 40, ruether: 'christian', name: 'Jörgs Vortrag', msg: 'Da hält Jörg seinen Vortrag beim Gewerbeverein: „Die Apotheke der Zukunft“. Zwei Stunden, mit Fragerunde. Da können wir schlecht fehlen.' },
  { id: 'kr-wagen', at: 45, ruether: 'ramona', name: 'Der neue Wagen', msg: 'Da holen wir den neuen Wagen ab. Mit Einweisung, das zieht sich. Den kann man ja nicht einfach stehen lassen.' },
  { id: 'kr-wellness', at: 50, ruether: 'viktor', name: 'Das Wellness-Wochenende', msg: 'Das Wochenende sind wir im Wellnesshotel. Der Gutschein verfällt sonst, und der war nicht billig.' },
  { id: 'kr-pruefung', at: 55, ruether: 'christian', name: 'Die Prüfung', msg: 'An dem Tag besichtigt die Kammer die Apotheke. Jörg muss da sein, er will dem Prüfer alles zeigen. Jede Schublade.' },
];
export const ERSTE = 4; // so viele Missionen müssen freigeschaltet sein, bevor Krämers überhaupt Zeit haben
// Das Finale: ab so vielen Anfragen (seit dem letzten Treffen) und mit allen freigeschalteten Missionen (mindestens den ersten vier, ERSTE) bleibt eine Buchung stehen
export const FINALE = { id: 'kr-treffen', at: 35, ruether: 'viktor', name: 'Das Treffen', msg: 'Na gut. Eine Stunde. Aber wir müssen danach direkt los.' };

// Was Krämers schreiben. {q} = Sidequest als Grundform hinter „wir müssen“ (inf), {to} = neuer Termin, {at} = Termin.
// Nur hinten anhängen (v im Verlauf ist ein Index).
export const LINES = {
  confirm: [
    'Passt! Ist fest eingetragen. Diesmal wirklich.',
    'Super, wir freuen uns! Steht im Kalender. Mit Bleistift.',
    'Bestätigt. Da kommt uns garantiert nichts dazwischen.',
    'Perfekt. {at} halten wir uns komplett frei.',
  ],
  fix: [FINALE.msg],
  move: [
    'Kleine Änderung: An dem Tag müssen wir {q}. Wir haben dich auf {to} umgebucht.',
    'Da kam was dazwischen, wir müssen {q}. Neuer Termin ist {to}. Ist schon eingetragen.',
    'Wir müssen schieben, weil wir da {q} müssen. {to} passt dir bestimmt auch.',
    'Wir schieben auf {to}. Vorher müssen wir noch {q}.',
  ],
  wait: [
    'Du stehst auf der Warteliste. Erst müssen wir {q}, dann bist du dran.',
    'Fast! Wir müssen nur noch {q}. Du bist Nachrücker.',
  ],
  counter: [
    'Gegenvorschlag: {to}. Vorher ist alles dicht, wir müssen ja noch {q}.',
    'Wie wäre {to}? Wir müssen erst {q}, und das zieht sich.',
  ],
  cancel: [
    'Wir müssen leider absagen. An dem Tag müssen wir {q}. Das lässt sich nicht verschieben.',
    'Sorry, wird nix. Wir müssen {q}, und das dauert länger als gedacht.',
    'Abgesagt, tut uns leid! Wir müssen doch noch {q}. Such dir einfach was Neues aus, wir sind flexibel!',
    'Kurzfristig kam was rein: Wir müssen {q}. Wir melden uns!',
    'Das schaffen wir doch nicht. Wir müssen erst {q}, das geht gerade vor.',
  ],
};
export const STATUS = { asked: 'Angefragt', ok: 'Bestätigt', move: 'Verschoben', counter: 'Gegenvorschlag', wait: 'Warteliste' };
const KIND = { confirm: 'Bestätigt', fix: 'Termin steht', move: 'Verschoben', counter: 'Gegenvorschlag', wait: 'Warteliste', cancel: 'Abgesagt', mission: 'Abgesagt', met: 'Treffen' };
// Abläufe einer Buchung. 'hope' ist kein Schritt, sondern eine lange Pause (man glaubt kurz dran). Der erste Ablauf gilt für die erste Buchung.
export const PATTERNS = [
  ['confirm', 'move', 'cancel'],
  ['cancel'],
  ['confirm', 'move', 'move', 'move', 'cancel'],
  ['wait', 'confirm', 'cancel'],
  ['confirm', 'counter', 'cancel'],
  ['confirm', 'hope', 'cancel'],
  ['move', 'cancel'],
  ['wait', 'cancel'],
];

const nat = v => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
// Spielstand-Teil holen und dabei flicken (alte, importierte oder von Hand bearbeitete Stände)
export function kraemer(save) {
  const k = save.kraemer && typeof save.kraemer === 'object' ? save.kraemer : (save.kraemer = {});
  k.n = nat(k.n); k.seen = nat(k.seen); k.unlocked = Math.min(MISSIONS.length, nat(k.unlocked)); k.met = nat(k.met); k.metReq = nat(k.metReq);
  if (!Array.isArray(k.log)) k.log = [];
  k.burned = Array.isArray(k.burned) ? k.burned.filter(b => b && Number.isFinite(b.at)).slice(0, BURNED_MAX) : [];
  k.stats = { req: nat(k.stats?.req), moved: nat(k.stats?.moved), cancelled: nat(k.stats?.cancelled) };
  if (!k.cur || !Number.isFinite(k.cur.at) || !Array.isArray(k.cur.steps)) k.cur = null;
  return k;
}

export const missionDone = (save, id) => !!save.questLog?.[id]?.done;
export const unlockedMissions = save => MISSIONS.slice(0, kraemer(save).unlocked);
// Krämers haben Zeit: die ersten vier Missionen freigeschaltet, jede freigeschaltete geschafft, dazu FINALE.at Anfragen seit dem letzten Treffen.
// Was noch nicht freigeschaltet ist, hält das Treffen nicht auf: Wer mit vier (oder fünf) Missionen bei 35 Anfragen ist, bekommt es wie bisher
export function kraemerFree(save) {
  const k = kraemer(save);
  return k.unlocked >= ERSTE && unlockedMissions(save).every(m => missionDone(save, m.id)) && k.stats.req >= k.metReq + FINALE.at;
}
export const openQuests = save => (kraemerFree(save) ? [] : SIDEQUESTS); // Ausreden: alle, bis Krämers Zeit haben
export const finaleReady = save => kraemer(save).cur?.st === 'ok' && kraemerFree(save);

const busy = (at, n, pool) => { const h = hashStr(`kr:${at}:${n}`); return h % 100 < BUSY_PCT ? pool[(h >>> 8) % pool.length].id : null; };
// Die nächsten DAYS Tage ab morgen: [{ t, slots: [{ at, own, quest }] }]. quest = id der Sidequest, die den Slot belegt, sonst null (frei).
export function calendar(save, now) {
  const k = kraemer(save), pool = openQuests(save), d0 = new Date(now);
  d0.setHours(0, 0, 0, 0);
  return Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(d0);
    d.setDate(d.getDate() + i + 1);
    return {
      t: d.getTime(),
      slots: SLOT_TIMES.map(([h, m]) => {
        const at = new Date(d).setHours(h, m, 0, 0), own = k.cur?.at === at, b = k.burned.find(x => x.at === at)?.q;
        return { at, own, quest: own || !pool.length ? null : pool.some(q => q.id === b) ? b : busy(at, k.n, pool) };
      }),
    };
  });
}

const later = (from, days, [h, m]) => { const d = new Date(from); d.setDate(d.getDate() + days); return d.setHours(h, m, 0, 0); };
function script(save, at, now, rng) {
  const k = kraemer(save), pool = openQuests(save);
  const int = (a, b) => a + Math.floor(rng() * (b - a + 1)), pick = a => a[Math.floor(rng() * a.length)];
  let t = now + int(4, 9) * SEC, cur = at;
  if (!pool.length) return [{ t, k: 'fix', v: 0 }];
  const steps = [];
  for (const kind of k.n ? pick(PATTERNS) : PATTERNS[0]) {
    if (kind === 'hope') { t += int(8, 25) * MIN; continue; }
    const s = { t, k: kind, v: int(0, 99) };
    if (kind !== 'confirm') s.q = pick(pool).id;
    if (kind === 'move') s.to = cur = later(cur, int(2, 30), pick(ODD_TIMES));       // immer weiter nach hinten
    if (kind === 'counter') s.to = cur = later(now, 365 * int(3, 6) + int(0, 300), pick(ODD_TIMES)); // in ein paar Jahren
    steps.push(s);
    t += int(30, 150) * SEC;
  }
  return steps;
}

// Termin anfragen: { ok } oder { ok: false, reason: 'laeuft' | 'belegt' | 'unbekannt', quest? }. Immer nur eine Buchung zugleich.
export function book(save, at, now, rng = Math.random) {
  const k = kraemer(save);
  if (k.cur) return { ok: false, reason: 'laeuft' };
  const slot = calendar(save, now).flatMap(d => d.slots).find(s => s.at === at);
  if (!slot || at <= now) return { ok: false, reason: 'unbekannt' };
  if (slot.quest) return { ok: false, reason: 'belegt', quest: slot.quest };
  k.stats.req++; // vor dem Ablauf: die Anfrage, mit der die Schwelle fällt, ist schon die, die stehen bleibt
  k.cur = { at, first: at, t0: now, st: 'asked', moves: 0, steps: script(save, at, now, rng) };
  return { ok: true };
}

// Fällige Schritte der laufenden Buchung anwenden (auch nachgeholt nach einer Pause). Liefert die neuen Verlaufseinträge, älteste zuerst.
// Solange Krämers keine Zeit haben (kraemerFree), endet jede Buchung mit einer Absage; sonst wird sie bestätigt und bleibt stehen.
// Ist die nächste Mission fällig (MISSIONS[k.unlocked].at Anfragen), wird aus der Absage deren Nachricht (k: 'mission').
export function advance(save, now) {
  const k = kraemer(save), out = [];
  if (!k.cur) return out;
  const pool = openQuests(save);
  if (!pool.length) k.cur.steps = k.cur.st === 'ok' ? [] : [{ t: now, k: 'fix', v: 0 }];
  else if (!k.cur.steps.length) k.cur.steps = [{ t: now, k: 'cancel', v: 0, q: pool[0].id }];
  while (k.cur?.steps[0]?.t <= now) {
    const c = k.cur, s = c.steps.shift();
    if ((s.k === 'move' || s.k === 'counter') && !(s.to > now)) s.k = 'cancel';
    const e = { t: s.t, k: s.k, v: nat(s.v), at: c.at, ...(s.q && { q: s.q }) };
    if (s.k === 'move' || s.k === 'counter') {
      e.to = s.to; k.burned.unshift({ at: c.at, q: s.q }); c.at = s.to; c.moves = nat(c.moves) + 1; c.st = s.k; k.stats.moved++;
    } else if (s.k === 'cancel') {
      k.burned.unshift({ at: c.at, q: s.q }); k.cur = null; k.n++; k.stats.cancelled++;
      const m = MISSIONS[k.unlocked];
      if (m && k.stats.req >= m.at) { e.k = 'mission'; e.m = k.unlocked++; }
      save.sats = nat(save.sats) + TROST_SATS;
    } else c.st = s.k === 'wait' ? 'wait' : 'ok';
    k.log.unshift(e);
    out.push(e);
  }
  if (k.log.length > LOG_MAX) k.log.length = LOG_MAX;
  k.burned.length = Math.min(k.burned.length, BURNED_MAX);
  return out;
}

// Das Finale ist gewonnen: Das Treffen zählt, der Termin ist weg, und bis zum nächsten braucht es wieder FINALE.at Anfragen
export function meet(save, now) {
  const k = kraemer(save);
  if (!finaleReady(save)) return false;
  k.log.unshift({ t: now, k: 'met', v: 0, at: k.cur.at });
  k.cur = null; k.n++; k.met++; k.metReq = k.stats.req;
  return true;
}

const WD = ['So.', 'Mo.', 'Di.', 'Mi.', 'Do.', 'Fr.', 'Sa.'], p2 = n => String(n).padStart(2, '0');
// „Sa., 26.12., 15:00 Uhr“; liegt der Termin weit weg, mit Jahr
export function slotText(at, now = Date.now()) {
  const d = new Date(at);
  return `${WD[d.getDay()]}, ${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${Math.abs(at - now) > 300 * DAY ? d.getFullYear() : ''}, ${p2(d.getHours())}:${p2(d.getMinutes())} Uhr`;
}
export const questName = id => QUEST_BY_ID[id]?.name || 'Krämers haben zu tun'; // unbekannte id: Stand aus einer älteren Liste
// Text eines Verlaufseintrags
export function lineOf(e, now = Date.now()) {
  if (e.k === 'mission') return MISSIONS[e.m]?.msg || LINES.cancel[0].replace('{q}', 'noch was erledigen');
  if (e.k === 'met') return 'Das war schön. Das müssen wir unbedingt bald wiederholen. Wir melden uns!';
  const list = LINES[e.k] || LINES.cancel;
  return list[nat(e.v) % list.length].replace('{q}', QUEST_BY_ID[e.q]?.inf || 'noch was erledigen').replace('{to}', slotText(e.to, now)).replace('{at}', slotText(e.at, now));
}
// Kurzfassung für Toasts
export const eventText = e => ({ confirm: 'Krämers haben den Termin bestätigt.', fix: 'Krämers haben Zeit. Der Termin steht.', move: 'Krämers haben den Termin verschoben.',
  counter: 'Krämers machen einen Gegenvorschlag.', wait: 'Krämers setzen dich auf die Warteliste.', cancel: `Krämers haben abgesagt. Trostpflaster: +${TROST_SATS} Sats.`, mission: 'Krämers haben abgesagt. Diesmal lässt sich dagegen etwas tun.' }[e.k] || '');
// Einstieg im Quests-Tab: { line, news } (news = ungelesene Einträge im Verlauf)
export function entry(save, now) {
  const k = kraemer(save), c = k.cur, todo = unlockedMissions(save).find(m => !missionDone(save, m.id));
  return {
    line: finaleReady(save) ? 'Der Termin steht. Das Treffen kann beginnen.' : c ? `${STATUS[c.st] || STATUS.asked}: ${slotText(c.at, now)}`
      : todo ? `Mission offen: ${todo.name}` : k.log.length ? `Abgesagt (${k.stats.cancelled}×). Such dir einen neuen Termin aus.` : 'Krämers: „Such dir einfach einen Termin aus!“',
    news: k.log.filter(e => e.t > k.seen).length,
  };
}
// Fortschritt einer Sidequest in Prozent: wechselt täglich und geht auch mal zurück, fertig wird keine
export const questPct = (q, now) => 4 + hashStr(`${q.id}:${Math.floor(now / DAY)}`) % 88;

// =====================================================================
// Screen. createKraemer({ el, getSave, persist, toast, popup, sfx, haptic, now, onExit, onMission }) -> { show(), onEvents(list) }
//   onMission(id): Mission bzw. Finale starten (app.js).
//   el: leere <section class="screen">, das Markup baut das Modul selbst. getSave()/persist(): Spielstand lesen/speichern (app.js).
//   toast/popup aus js/ui.js, sfx/haptic aus js/audio.js (optional), now(): ms. onExit(): Zurück-Knopf.
//   show(): vor dem Anzeigen aufrufen. onEvents(list): app.js meldet neue Einträge aus advance(), solange der Screen offen ist.
// =====================================================================
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const MON = ['JAN', 'FEB', 'MÄR', 'APR', 'MAI', 'JUN', 'JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DEZ'];
// Kalenderblatt aus Pixeln; ohne Termin ein Fragezeichen
export const sheet = at => { const d = at ? new Date(at) : null; return `<span class="kr-sheet"><i>${d ? MON[d.getMonth()] : '···'}</i><b>${d ? d.getDate() : '?'}</b></span>`; };
const FACE = '<img class="kr-face" src="sprites/maita.png" alt="">', say = text => `<p class="kr-say">${FACE}${esc(text)}</p>`;
const hm = at => { const d = new Date(at); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };

const HTML = `
<header class="topbar wood"><button class="back">‹ Zurück</button><h2>Termin mit Krämers</h2></header>
<div class="kr-scroll">
  <div class="kr-status panel"></div>
  <h3 class="section-title kr-mtitle hidden">Missionen <span class="kr-mcount"></span></h3>
  <div class="kr-missions"></div>
  <h3 class="section-title">Termin aussuchen <span class="kr-free"></span></h3>
  <div class="kr-cal panel thin"></div>
  <h3 class="section-title">Krämers Sidequests <span class="kr-qcount"></span></h3>
  <div class="kr-quests"></div>
  <h3 class="section-title">Verlauf</h3>
  <div class="kr-stats panel thin"></div>
  <div class="kr-log"></div>
</div>`;

export function createKraemer({ el, getSave, persist, toast = () => {}, popup, sfx = null, haptic = () => {}, now = () => Date.now(), onExit, onMission }) {
  el.classList.add('kr-screen');
  el.innerHTML = HTML;
  const $ = q => el.querySelector(q);
  const play = n => sfx?.play?.(n);

  function renderStatus(fresh) {
    const save = getSave(), t = now(), k = kraemer(save), c = k.cur, last = k.log[0], box = $('.kr-status');
    if (c) {
      const said = last && last.t >= c.t0 ? say(lineOf(last, t)) : `<p class="kr-say kr-typing">${FACE}Krämers tippen<i>.</i><i>.</i><i>.</i></p>`;
      box.innerHTML = `<div class="kr-slot">${sheet(c.at)}<div class="kr-when">`
        + (c.moves ? `<s>${esc(slotText(c.first, t))}</s>` : '')
        + `<b>${esc(slotText(c.at, t))}</b><span class="kr-chip ${c.st}${fresh ? ' pop' : ''}">${STATUS[c.st] || STATUS.asked}${c.moves > 1 ? ` (${c.moves}×)` : ''}</span></div></div>`
        + `${said}<button class="kr-storno">Termin stornieren</button>`;
    } else if (last) {
      box.innerHTML = `<div class="kr-slot">${sheet(0)}<div class="kr-when"><s>${esc(slotText(last.at, t))}</s><span class="kr-stamp${last.k === 'met' ? ' ok' : ''}${fresh ? ' pop' : ''}">${last.k === 'met' ? 'Getroffen' : 'Abgesagt'}</span></div></div>`
        + say(lineOf(last, t)) + (last.k === 'met' ? '<p class="sub">Das Treffen hat stattgefunden. Für das nächste brauchen Krämers wieder etwas Anlauf.</p>'
          : `<p class="sub">Trostpflaster: +${TROST_SATS} Sats.${last.k === 'mission' ? ' Unter „Missionen“ lässt sich gegen diesen Grund etwas tun.' : ' Such dir unten einfach einen neuen Termin aus.'}</p>`);
    } else {
      box.innerHTML = `<div class="kr-slot">${sheet(0)}<div class="kr-when"><b>Noch kein Termin</b></div></div>`
        + say('Wir müssen uns unbedingt mal wieder sehen! Such dir einfach einen Termin aus, wir sind total flexibel.');
    }
  }
  // Freigeschaltete Missionen (neueste oben), dazu das Finale, sobald der Termin steht
  function renderMissions() {
    const save = getSave(), list = unlockedMissions(save), fin = finaleReady(save);
    const card = (m, big) => {
      const done = missionDone(save, m.id), r = RUETHER_BY_ID[m.ruether];
      return `<div class="kr-m panel thin${done ? ' done' : ''}${big ? ' big' : ''}"><span class="frame r-normal"><img src="sprites/${m.ruether}.png" alt=""></span>`
        + `<span class="kr-mtext"><b>${esc(m.name)}</b><span class="sub">Solo: ${esc(r?.name || m.ruether)} · ${(EVENT_SATS[m.id]?.base || 0).toLocaleString('de-DE')} Sats${done ? ' · geschafft' : ''}</span></span>`
        + `<button class="kr-go${done ? '' : ' primary'}" data-id="${m.id}">${done ? 'Nochmal' : 'Starten'}</button></div>`;
    };
    $('.kr-mtitle').classList.toggle('hidden', !list.length && !fin);
    $('.kr-mcount').textContent = list.length ? `${list.filter(m => missionDone(save, m.id)).length}/${list.length} geschafft` : ''; // gezählt wird, was freigeschaltet ist: Wie viele noch kommen, verrät die Zahl nicht
    $('.kr-missions').innerHTML = (fin ? card(FINALE, true) : '') + [...list].reverse().map(m => card(m, false)).join('');
  }
  function renderCal() {
    const save = getSave(), t = now(), days = calendar(save, t);
    $('.kr-free').textContent = `${days.reduce((n, d) => n + d.slots.filter(s => !s.quest && !s.own).length, 0)} frei`;
    $('.kr-cal').innerHTML = days.map(d => {
      const day = new Date(d.t);
      return `<div class="kr-day"><span class="kr-date"><b>${WD[day.getDay()]}</b>${p2(day.getDate())}.${p2(day.getMonth() + 1)}.</span>`
        + d.slots.map(s => `<button class="kr-s ${s.own ? 'own' : s.quest ? 'busy' : 'free'}" data-at="${s.at}"${s.quest ? ` data-q="${s.quest}"` : ''} aria-label="${esc(`${slotText(s.at, t)}, ${s.own ? 'dein Termin' : s.quest ? 'belegt' : 'frei'}`)}">${hm(s.at)}</button>`).join('')
        + '</div>';
    }).join('');
  }
  function renderQuests() {
    const t = now();
    $('.kr-qcount').textContent = `0/${SIDEQUESTS.length} erledigt`;
    $('.kr-quests').innerHTML = SIDEQUESTS.map(q => {
      const pct = questPct(q, t);
      return `<div class="kr-q panel thin"><div class="kr-qhead"><b>${esc(q.name)}</b><span class="kr-chip wait">Läuft</span></div>`
        + `<div class="bar q-bar"><div class="fill" style="width:${pct}%"></div></div><span class="sub">${esc(`${q.note} · ${pct} %`)}</span></div>`;
    }).join('');
  }
  function renderLog() {
    const save = getSave(), t = now(), k = kraemer(save);
    $('.kr-stats').innerHTML = [[k.stats.req, 'Anfragen'], [k.stats.moved, 'Verschoben'], [k.stats.cancelled, 'Absagen'], [k.met, 'Treffen']].map(([n, l]) => `<span><b>${n}</b>${l}</span>`).join('');
    $('.kr-log').innerHTML = k.log.length ? k.log.map(e => {
      const d = new Date(e.t);
      return `<div class="kr-msg ${e.k}"><span class="kr-meta"><span class="kr-chip ${e.k}">${KIND[e.k] || KIND.cancel}</span>${p2(d.getDate())}.${p2(d.getMonth() + 1)}. ${hm(e.t)}</span><p>${esc(lineOf(e, t))}</p></div>`;
    }).join('') : '<p class="hint">Noch nichts passiert. Das ändert sich mit der ersten Anfrage.</p>';
  }
  function render(fresh = false) {
    renderStatus(fresh); renderMissions(); renderCal(); renderQuests(); renderLog();
    const k = kraemer(getSave());
    if (k.log[0] && k.seen < k.log[0].t) { k.seen = k.log[0].t; persist(); } // Verlauf gilt als gelesen
  }

  $('.back').addEventListener('click', () => { play('click'); onExit?.(); });
  $('.kr-missions').addEventListener('click', e => { const b = e.target.closest('.kr-go'); if (b) { play('click'); onMission?.(b.dataset.id); } });
  $('.kr-status').addEventListener('click', e => {
    if (e.target.closest('.kr-storno')) { play('warn'); toast('Stornieren können nur Krämers.'); }
  });
  $('.kr-cal').addEventListener('click', async e => {
    const b = e.target.closest('.kr-s');
    if (!b) return;
    const save = getSave(), at = +b.dataset.at;
    if (b.classList.contains('own')) return toast('Das ist dein Termin. Noch.');
    if (b.dataset.q) { play('tap'); return toast(`Belegt: ${questName(b.dataset.q)}`); }
    if (kraemer(save).cur) return toast('Ein Termin nach dem anderen. Krämers kommen sonst durcheinander.');
    play('click');
    const i = await popup({ title: 'Termin anfragen', html: `<p>${esc(slotText(at, now()))}</p><p class="sub">Krämers müssen den Termin noch bestätigen.</p>`, buttons: [{ label: 'Lieber nicht' }, { label: 'Anfragen', primary: true }] });
    if (i !== 1) return;
    const res = book(getSave(), at, now());
    if (!res.ok) return toast(res.reason === 'belegt' ? `Zu spät: ${questName(res.quest)}` : res.reason === 'laeuft' ? 'Du hast schon einen Termin angefragt.' : 'Den Termin gibt es nicht mehr.');
    play('coin'); haptic(30);
    persist();
    render();
    $('.kr-scroll').scrollTop = 0;
  });

  return {
    show() { render(); $('.kr-scroll').scrollTop = 0; },
    onEvents(list) {
      const e = list.at(-1);
      if (!e) return;
      const bad = e.k === 'cancel' || e.k === 'mission';
      play(bad ? 'lose' : e.k === 'confirm' || e.k === 'fix' ? 'quest' : 'warn');
      haptic(bad ? [80, 40, 80] : 30);
      render(true);
    },
  };
}
