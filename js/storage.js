import { migrate, emptySaveV3 } from './progress.js';
// v11 Zwei-Fenster-Test (Spec Mehrspieler §8): ?slot=N (eine Ziffer) gibt dem Fenster einen eigenen Spielstand ruether-go-N
const slot = globalThis.location ? new URLSearchParams(globalThis.location.search).get('slot') : null;
const SUFFIX = /^\d$/.test(slot || '') ? `-${slot}` : '';
export const KEY = `ruether-go${SUFFIX}`;
// Sicherungen (v20), alle im selben localStorage wie der Spielstand:
// - BACKUP: der Stand vor Zurücksetzen, Löschen, Einfügen oder Zurückholen (Zurückholen tauscht, ist also umkehrbar)
// - DAILY:  der Stand vom Ende des letzten Spieltags, einmal am Tag beim ersten Speichern genommen
// - RESCUE: ein Stand, der sich nicht lesen ließ (kaputtes JSON, unbekannte Version). Früher war er beim nächsten Speichern weg.
const BACKUP = `ruether-go${SUFFIX}-backup`, DAILY = `ruether-go${SUFFIX}-daily`, DAILY_DAY = `ruether-go${SUFFIX}-daily-day`, RESCUE = `ruether-go${SUFFIX}-rescue`;
const KNOWN_VERSIONS = [1, 2, 3];

export const emptySave = emptySaveV3;

// Rohtext, den dieser Tab zuletzt gelesen oder geschrieben hat. Weicht localStorage ab, hat ein anderer Tab gespeichert.
let known = null;
const raw = () => localStorage.getItem(KEY);
const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
const del = k => { try { localStorage.removeItem(k); } catch { /* egal */ } };
const parse = t => { try { return JSON.parse(t); } catch { return null; } };
const hasProfile = t => { const d = parse(t); return !!(d && typeof d === 'object' && d.profile && typeof d.profile.nickname === 'string'); };
const dayOf = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function load() {
  try {
    known = raw();
    if (!known) return emptySaveV3();
    const d = parse(known);
    let s = null;
    try { s = d ? migrate(d) : null; } catch { s = null; }
    // Nicht lesbar oder aus einer unbekannten Version: den Rohtext aufheben, bevor das nächste Speichern ihn überschreibt
    const lost = !s || (Number.isFinite(d?.version) && !KNOWN_VERSIONS.includes(d.version)) || (hasProfile(known) && !s.profile);
    if (lost && !get(RESCUE)) set(RESCUE, known);
    return s || emptySaveV3();
  } catch {
    return emptySaveV3();
  }
}

// Hat ein anderer Tab (oder die App im zweiten Fenster) seit unserem letzten load/save gespeichert oder zurückgesetzt?
export function changed() {
  try { return raw() !== known; } catch { return false; }
}

// Einmal am Tag: der bisherige Stand (Ende des letzten Spieltags) wird zur Tagessicherung
function daily(now) {
  const day = dayOf(now), prev = get(KEY);
  if (get(DAILY_DAY) === day || !prev || !hasProfile(prev)) return;
  if (set(DAILY, prev)) set(DAILY_DAY, day);
}

// true = gespeichert, false = localStorage gesperrt/voll
export function save(data, now = new Date()) {
  try {
    const s = JSON.stringify(data);
    daily(now);
    try { localStorage.setItem(KEY, s); } catch { // voll: erst die Tagessicherung opfern, nie den Spielstand
      del(DAILY); del(DAILY_DAY);
      localStorage.setItem(KEY, s);
    }
    known = s;
    return true;
  } catch { return false; }
}

// Aktuellen Stand als Sicherung ablegen (vor Einfügen eines anderen Stands)
export function backupNow() {
  const cur = get(KEY);
  return !!(cur && hasProfile(cur) && set(BACKUP, cur));
}

// backup: alten Stand unter BACKUP aufheben (Zurücksetzen aus dem Fehler-Splash oder dem Profil)
export function clear(backup = false) {
  try {
    if (backup && raw()) localStorage.setItem(BACKUP, raw());
    localStorage.removeItem(KEY);
    known = null;
  } catch { /* egal */ }
}

// Vorhandene Sicherungen mit Kurzinfo für die Auswahl: [{ id, label, nickname, sats, level, day }]
const LABEL = { backup: 'Vor dem letzten Zurücksetzen oder Einfügen', daily: 'Tagessicherung', rescue: 'Nicht lesbarer Stand' };
const KEYS = { backup: BACKUP, daily: DAILY, rescue: RESCUE };
export function backups() {
  const out = [];
  for (const id of ['backup', 'daily', 'rescue']) {
    const t = get(KEYS[id]);
    if (!t) continue;
    const d = parse(t);
    if (id !== 'rescue' && !d) continue;
    out.push({ id, label: LABEL[id], nickname: d?.profile?.nickname || '', sats: Number(d?.sats) || 0, level: Number(d?.trainerLevel) || 1, day: id === 'daily' ? get(DAILY_DAY) || '' : '' });
  }
  return out;
}
export function hasBackup() { return backups().length > 0; }

// Sicherung zurückholen. Der bisherige Stand wird dabei selbst zur Sicherung (BACKUP), das Zurückholen lässt sich also umkehren.
export function restore(id = 'backup') {
  try {
    const key = KEYS[id];
    const b = key && localStorage.getItem(key);
    if (!b) return false;
    const d = JSON.parse(b);
    if (!d || typeof d !== 'object' || !KNOWN_VERSIONS.includes(d.version)) return false;
    const cur = raw();
    localStorage.setItem(KEY, b);
    if (cur && hasProfile(cur)) localStorage.setItem(BACKUP, cur); else if (id === 'backup') localStorage.removeItem(BACKUP);
    known = null;
    return true;
  } catch { return false; }
}
// Rohtext einer Sicherung (z. B. den nicht lesbaren Stand zum Kopieren)
export const backupText = id => get(KEYS[id]);
