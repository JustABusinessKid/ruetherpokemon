// Ibiza-Welt, Paket „gegner“: gemeinsame Helfer. Wer ist der Gegner, was steht im Fach, Ausgang für eigene Nachrichten. Ohne DOM.
import { ORTE } from '../orte.gen.js';
import { REG, wirke, hat, hashStr } from '../kern.js';
import { KIND, STUNDE, GRENZE, ANGRIFF, ART, gegnerArt, laden, lebt, paar } from './online.js';
import { RUETHER, GRUENDE, istBeute } from './tafeln.js';
import { tagOf } from '../../jahr/muster.js';

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), ganz = v => Math.max(0, Math.floor(+v) || 0);
export const P = k => k.s.pakete.gegner;                                   // eigener Teil im Spielstand
export const jetzt = k => k.env?.now?.() ?? k.l.ms - (k.l.vor || 0);        // echte Zeit: geteilte Fristen (die Weltuhr kann vorgehen)
export const uhr = (k, plus = 0) => k.l.tag * 2000 + Math.floor(k.l.min + plus); // Urlaubstag und Minute als eine Zahl (nur vergleichen)
export const sag = (k, text) => { if (!text) return; const i = k.meld.findIndex(m => m.art !== 'text'); k.meld.splice(i < 0 ? k.meld.length : i, 0, { art: 'text', text }); }; // Sätze vor „+1 Dosenbier“
export const buch = (k, text) => wirke({ tagebuch: text }, k);
export const FEIND_ZIMMER = 'gegner-zimmer';

// ---------- Spielstand ----------
// los: Fehde begonnen · seit: erster Urlaubstag · ab: Ausgang (Nachrichten, die noch nicht im Fach stehen) · post: je Absender die letzte gelesene Nachricht · faelle: was mir angetan wurde
// fund: untergeschobene Dinge · drin: laufender Einbruch · besuch: Security unterwegs · weiss: gesehenes Kerbholz des Gegners · tasche: mein Teil der laufenden Entführung
// solo: Fach gegen den Ersatzgegner · ki: sein nächster Zug
const FALL = { i: 0, von: '', name: '', a: '', st: 'neu', s: 0, p: 0, g: 0, u: 0, z: 0, b: '', bo: 0, w: 0, o: 0, r: '', t: 0, falsch: -1 };
export function clean(raw) {
  const r = plain(raw) ? raw : {}, liste = (v, n) => (Array.isArray(v) ? v.filter(plain).slice(-n) : []), D = r.drin, T = r.tasche;
  return {
    los: !!r.los, seit: ganz(r.seit), lief: ganz(r.lief),
    ab: liste(r.ab, 12).filter(e => Number.isFinite(e.t) && ART.clean(e.d)).map(e => ({ t: e.t, d: ART.clean(e.d), n: ganz(e.n), um: ganz(e.um) })),
    post: Object.fromEntries(Object.entries(plain(r.post) ? r.post : {}).filter(([, v]) => Number.isFinite(v)).slice(-8)),
    faelle: liste(r.faelle, 8).map(f => Object.fromEntries(Object.entries(FALL).map(([key, v]) => [key, typeof f[key] === typeof v ? f[key] : v]))),
    fund: liste(r.fund, 4).filter(f => istBeute(f.d)).map(f => ({ d: f.d, bo: f.bo ? 1 : 0, i: ganz(f.i), tag: ganz(f.tag), auf: !!f.auf })),
    fremd: Array.isArray(r.fremd) ? r.fremd.filter(d => istBeute(d)).slice(0, 6) : [],
    drin: plain(D) && Number.isFinite(D.bis) ? { bis: D.bis, w: ganz(D.w) % 3, g: ganz(D.g), u: ganz(D.u), z: ganz(D.z), b: istBeute(D.b) ? D.b : '', bo: D.bo ? 1 : 0, s: ganz(D.s) & 7, r: RUETHER.includes(D.r) ? D.r : RUETHER[0], raum: ORTE[D.raum] ? D.raum : '' } : null,
    besuch: plain(r.besuch) ? { g: Number.isInteger(r.besuch.g) && GRUENDE[r.besuch.g] ? r.besuch.g : -1, o: r.besuch.o ? 1 : 0, i: ganz(r.besuch.i), ab: ganz(r.besuch.ab) } : null,
    weiss: plain(r.weiss) ? { id: String(r.weiss.id || '').slice(0, 43), m: ganz(r.weiss.m) & 63 } : { id: '', m: 0 },
    tasche: plain(T) && Number.isFinite(T.i) ? { i: T.i, taeter: !!T.taeter, bier: Math.min(6, ganz(T.bier)), h: ganz(T.h) & 7, such: ganz(T.such), geschaut: !!T.geschaut } : null,
    solo: laden(r.solo), ki: { ab: ganz(r.ki?.ab), n: ganz(r.ki?.n) },
  };
}

// ---------- Der Gegner: der andere Spieler, sonst Krämers ----------
export const ICH = 'solo-ich'.padEnd(43, '-'), KRAEMER = 'solo-kraemer'.padEnd(43, '-');
export const SOLO = gegnerArt({ frist: 2 * STUNDE, pause: STUNDE / 4, ersatz: 3 * STUNDE, grenze: Object.fromEntries(Object.keys(GRENZE).map(a => [a, 40])) }); // gegen den Rechner läuft alles in einer Sitzung ab
const SOLO_LEUTE = { [ICH]: { nickname: 'Du' }, [KRAEMER]: { nickname: 'Krämers' } }, WEG = 14 * 24 * STUNDE; // zwei Wochen Funkstille: Krämers übernehmen
export const ZIMMER = Object.keys(ORTE).filter(id => { const O = ORTE[id]; return O.kind === 'zimmer' && !id.startsWith('wing-3000') && ['bett', 'safe', 'minibar', 'sitz', 'balkon', 'dusche', 'geraet'].every(p => O.spots[p]) && !O.tags.includes('jacuzzi'); }).sort();
export const zimmerVon = id => ZIMMER[hashStr(id) % ZIMMER.length];        // gleich auf beiden Geräten; das eigene ist für einen selbst immer 3102
export const nrVon = raum => String(raum).slice(-4), fluegelVon = raum => `${nrVon(raum)[0]}000`;

const cache = new WeakMap();
export const neu = k => cache.delete(P(k));
export function feind(k) { // { solo, netz, ich, fach, id, name, l, m, dex, zimmer }; höchstens zwei Sekunden alt
  const p = P(k), c = cache.get(p), jetztMs = k.l.ms;
  if (c && c.on === k.env?.online && Math.abs(jetztMs - c.ms) < 2000) return c.F;
  const on = k.env?.online, ich = on?.ich?.() || null, roh = ich && ich.length === 43 ? on.fach?.(KIND) : null, t = jetzt(k);
  let F = null;
  if (roh) {
    const fach = laden(roh);
    // Was noch unterwegs ist, gilt hier schon: Sonst wäre die eigene Tat für ein paar Sekunden nicht geschehen
    for (const e of p.ab) if (e.d.i > (fach.wer[ich]?.i || 0)) ART.apply(fach, { id: ich, t: e.t, d: e.d }, { players: Object.fromEntries([...Object.entries(fach.wer).map(([id, w]) => [id, { nickname: w.name, dex: w.dex }]), [ich, { nickname: fach.wer[ich]?.name || '', dex: fach.wer[ich]?.dex || 0 }]]) });
    const er = Object.entries(fach.wer).filter(([id, w]) => id !== ich && t - w.t < WEG).sort((a, b) => b[1].t - a[1].t)[0];
    if (er) F = { solo: false, netz: true, ich, fach, id: er[0], ...er[1], zimmer: zimmerVon(er[0]) };
  }
  F ||= { solo: true, netz: !!roh, ich: ICH, fach: p.solo, id: KRAEMER, l: 12, m: 33, dex: 0, ...p.solo.wer[KRAEMER], name: 'Krämers', zimmer: zimmerVon(KRAEMER) };
  cache.set(p, { ms: jetztMs, on, F });
  return F;
}
export const vz = (F, ein, viele) => (F.solo ? viele : ein);               // Krämers sind viele: „BTC hat“, „Krämers haben“
export const werHat = F => `${F.name} ${vz(F, 'hat', 'haben')}`;
export const punkte = (F, id) => F.fach.punkte?.[id] || 0;
export const rechnung = F => (F.fach.offen?.[F.ich]?.von === F.id ? F.fach.offen[F.ich].n : 0); // so oft hat er zugeschlagen, ohne dass etwas zurückkam
export const frieden = (k, F = feind(k)) => { const f = F.fach.frieden?.[paar(F.ich, F.id)]; return f && jetzt(k) < f.bis ? f : null; };
export const ruhe = (k, F) => !!frieden(k, F)?.ja;
export const tasche = (k, F = feind(k)) => { const T = F.fach.tasche; return lebt(T, jetzt(k)) ? T : null; };
export const heuteNoch = (k, a, F = feind(k)) => { const n = F.fach.n?.[F.ich]; return Math.max(0, (F.solo ? 40 : GRENZE[a]) - (n?.tag === tagOf(jetzt(k)) ? n[a] || 0 : 0)); };
export const fehlt = (k, F = feind(k)) => { const w = F.fach.weg?.[F.ich]; return w && jetzt(k) < w.t + (F.solo ? 3 : 72) * STUNDE ? w : null; };
// Warum ein Angriff gerade nicht geht ('' = geht)
export const sperre = (k, a) => { const F = feind(k); return ruhe(k, F) ? `Mit ${F.name} ist Waffenstillstand. Kündigen kann man ihn im Fehdeheft.` : !heuteNoch(k, a, F) ? 'Das reicht für heute. Morgen ist auch noch ein echter Tag.' : ''; };
export const beute = k => Object.keys(k.s.tasche).filter(d => istBeute(d) && d !== 'gegner-handtasche' && hat(k.s, d) > 0);
export const dingName = d => REG.dinge.get(d)?.name || 'etwas Fremdes';
export const anfuehrer = k => (RUETHER.includes(k.s.wer) ? k.s.wer : k.team.find(p => RUETHER.includes(p)) || RUETHER[0]);

// ---------- Was ich selbst auf dem Kerbholz habe (die letzten drei Urlaubstage): daran misst sich, ob eine Meldung über mich stimmt ----------
export const liegen = k => Object.keys(k.s.plaetze || {}).filter(key => key.includes(':liege:')).length;
export function kerbholz(k) {
  let m = liegen(k) > 1 || (k.s.zaehler['liegen-verloren'] || 0) > 0 ? 32 : 0;
  for (const T of k.s.akte || []) if (k.l.tag - T.tag <= 3) m |= T.schwere >= 40 ? 16 : T.schwere >= 25 ? 8 : T.schwere >= 20 ? 4 : T.schwere >= 10 ? 2 : 1;
  return m;
}

// ---------- Ausgang ----------
// Eine Nachricht nach der anderen: Die nächste geht erst raus, wenn die vorige im Fach steht. Kommt sie nicht an (kein Netz), wird sie wiederholt.
const NOCHMAL = 90_000, MAL = 6;
export function sende(k, d) {
  const F = feind(k), p = P(k), t = jetzt(k), zuletzt = Math.max(F.fach.wer?.[F.ich]?.i || 0, p.lief, ...p.ab.map(e => e.d.i));
  const x = { ...d, ...(d.a !== 'da' && { an: F.id }), l: Math.min(999, liegen(k)), m: kerbholz(k), i: Math.max(Math.floor(t / 1000), zuletzt + 1) }, c = (F.solo ? SOLO : ART).clean(x);
  if (!c) return 0;
  p.los = true; p.lief = c.i;
  if (F.solo) { p.solo.wer[KRAEMER] ||= { name: 'Krämers', dex: 0, l: 12, m: 33, i: 1, t }; SOLO.apply(p.solo, { id: ICH, t, d: c }, { players: SOLO_LEUTE }); p.ki.ab = Math.min(p.ki.ab || Infinity, uhr(k, ANGRIFF.includes(c.a) ? 300 : 45)); /* darauf antworten sie bald */ } else { p.ab.push({ t, d: c, n: 0, um: 0 }); ausgang(k); }
  neu(k);
  return c.i;
}
export function ausgang(k) {
  const p = P(k), on = k.env?.online, ich = on?.ich?.(), roh = p.ab.length && ich ? on.fach?.(KIND) : null, t = jetzt(k);
  if (!roh) return;
  const da = roh.wer?.[ich]?.i || 0;
  p.ab = p.ab.filter(e => e.d.i > da);
  const e = p.ab[0];
  if (!e || t - e.um < NOCHMAL) return;
  if (e.n >= MAL) { p.ab.shift(); neu(k); return sag(k, 'Funkloch. Was du dem anderen angetan hast, ist nie angekommen.'); }
  e.n++; e.um = t; on.send(KIND, e.d);
}
export function soloZug(k, d) { // Krämers sind dran: dieselbe Art, eigenes Fach
  const p = P(k), t = jetzt(k), W = p.solo.wer[KRAEMER], c = SOLO.clean({ ...d, an: ICH, l: 12, m: 33, i: Math.max(Math.floor(t / 1000), (W?.i || 0) + 1) });
  if (!c) return false;
  p.solo.wer[ICH] ||= { name: 'Du', dex: 0, l: 0, m: 0, i: 0, t };
  SOLO.apply(p.solo, { id: KRAEMER, t, d: c }, { players: SOLO_LEUTE }); neu(k);
  return true;
}
export { ANGRIFF };
