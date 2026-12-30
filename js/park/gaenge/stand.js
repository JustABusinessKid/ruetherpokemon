// Servicegänge: das Fach des Pakets im Spielstand (s.pakete.gaenge) und die Fragen an die Simulation, die mehrere Dateien des Pakets stellen
import { hat, wirke } from '../../ibiza/kern.js';
import { park } from '../simwelt.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { TORE, FELD } from './netz.js';

const TAGE = 90, LOG = 1000; // ponytail: Obergrenze nur, damit ein kaputter Spielstand nicht wächst (rund 70 kB); im Urlaub von 28 Tagen wären das 35 Türen am Tag
export const leer = () => ({ log: [], tore: {}, akku: {}, rempler: { tag: 0, n: 0 }, sperre: false, unten: false, fahrschule: false, schnell: 0, zu: {}, leser: -1 });
export const fach = s => (s.pakete.gaenge ||= leer());
export const jetzt = l => l.tag * 1440 + Math.floor(l.min); // Urlaubsminuten, fortlaufend
const zahl = (v, a, b, d = 0) => (Number.isFinite(v) && v >= a && v <= b ? v : d), wort = v => (typeof v === 'string' ? v.slice(0, 60) : ''), paare = (o, f) => Object.fromEntries(Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {}).slice(0, 40).map(([k, v]) => [k.slice(0, 40), f(v)]).filter(([, v]) => v != null));
export function clean(raw) {
  const r = raw && typeof raw === 'object' ? raw : {}, e = r.rempler && typeof r.rempler === 'object' ? r.rempler : {};
  return { log: (Array.isArray(r.log) ? r.log : []).filter(x => x && typeof x === 'object' && x.wo).slice(-LOG).map(x => ({ tag: zahl(x.tag, 0, 1e6), min: zahl(x.min, 0, 1800), wo: wort(x.wo), wer: wort(x.wer) })),
    tore: paare(r.tore, v => (Number.isFinite(v) && v > 0 && v < 1e9 ? v : null)), akku: paare(r.akku, v => (v && typeof v === 'object' ? { p: zahl(v.p, 0, 100, 100), ab: zahl(v.ab, 0, 1e9) } : null)),
    rempler: { tag: zahl(e.tag, 0, 1e6), n: zahl(e.n, 0, 99) }, sperre: r.sperre === true, unten: r.unten === true, fahrschule: r.fahrschule === true, schnell: zahl(r.schnell, 0, 1e6), leser: zahl(r.leser, 0, 1e6, -1), /* Tag, an dem ihr den kaputten Leser selbst wieder hinbekommen habt */ zu: paare(r.zu, v => (Number.isFinite(v) && v > 0 && v < 1e9 ? v : null)) };
}
/** Das Protokoll der letzten neunzig Tage; was älter ist, löscht sich dabei */
export const protokollVon = (s, l) => { const z = fach(s); return (z.log = z.log.filter(x => l.tag - x.tag < TAGE)); };
/** Durchgang am Kartenleser */
export function buche(s, l, wo, womit = 'Karte 0001') { const z = fach(s), a = z.log.at(-1); if (a?.wo === wo && a.tag === l.tag && l.min - a.min < 3) return; z.log.push({ tag: l.tag, min: Math.floor(l.min), wo, wer: `${womit}, Eigentümer` }); z.log = protokollVon(s, l).slice(-LOG); }

// Röntgenblick: durch den Boden in die Gänge sehen, für den, der schon unten war und den Generalschlüssel hat
const ROENTGEN = 'eigentuemer-roentgen';
export const roentgen = { kann: k => k.karte === 'park' && !k.s.in && fach(k.s).unten && hat(k.s, 'generalschluessel'), schalte: k => { const an = k.s.flags[ROENTGEN]; wirke(an ? { flagWeg: ROENTGEN } : { flag: { [ROENTGEN]: true }, ...(k.s.einmal['nie:gaenge-roentgen'] == null && { nie: 'gaenge-roentgen', sagt: 'Durch den Boden gesehen: Gänge, Räume, Rohre und was unten fährt. Rot blinkt, was kaputt ist.' }) }, k); } };

export const lies = (k, modul) => { try { return park(k)?.lies(modul) ?? null; } catch { return null; } }; // null: keine Simulation oder ihr Modul fehlt
// Ein Leitungsstück heißt im Rechenkern nach seinen Enden in Metern ('408/249-448/206'). Für Menschen: der Gang, in dem es liegt
const GAENGE = Object.entries(ORTE).filter(([id]) => id.startsWith('park-gaenge.gang-')).map(([id, o]) => ({ id, name: o.name, x: (o.rect[0] + o.rect[2] + 1) / 2, y: (o.rect[1] + o.rect[3] + 1) / 2 }));
export function stelleVon(kante) { const [a, b, c, d] = String(kante).split(/[/-]/).map(m => m / FELD), at = [(a + c) / 2, (b + d) / 2], weit = g => Math.hypot(g.x - at[0], g.y - at[1]), g = GAENGE.reduce((p, q) => (weit(q) < weit(p) ? q : p)); return { at, id: g.id, name: g.name }; }
export const klartext = t => (t || '').replace(/\d+\/\d+-\d+\/\d+/g, s => stelleVon(s).name);
/** Befehl an einen Rechenkern, die Antwort liegt danach in k.antwort (sagt: k => k.antwort) */
export function befehl(k, modul, b) { let a = null; try { a = park(k)?.befehl(modul, b); } catch { /* Modul fehlt */ } k.antwort = klartext(a?.text) || 'Der Schirm bleibt schwarz. Keine Verbindung.'; return !!a?.ok; }

// ---------- Brandtore ----------
// Löschgas im Serverraum schließt die Tore rundherum; Alarmstufe Rot alle 17; die Probe nur eines, für sechs Parkminuten
const SERVER = [268, 178], RUND = TORE.map(t => [t.nr, Math.hypot(t.at[0] - SERVER[0], t.at[1] - SERVER[1])]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(x => x[0]);
export const PROBE = 6;
/** Warum dieses Tor gerade zu ist: 'Alarmstufe Rot' | 'Löschgas im Serverraum' | 'Probe' | '' (offen) */
export function torGrund(k, nr) {
  if (lies(k, 'sicherheit')?.alarmstufe === 'rot') return 'Alarmstufe Rot';
  if (lies(k, 'netze')?.daten?.gesperrt > 0 && RUND.includes(nr)) return 'Löschgas im Serverraum';
  return fach(k.s).tore[nr] > jetzt(k.l) ? 'Probe' : '';
}
/** Gangstücke, auf denen nichts fährt: Rohrbruch (netze), Sperre der Zentrale (sicherheit), Sperre des Betriebs */
export const gesperrt = k => [...new Set([...(lies(k, 'netze')?.gaengeGesperrt || []), ...(lies(k, 'sicherheit')?.gaengeGesperrt || []), ...(lies(k, 'betrieb')?.verkehr?.gesperrt || []).map(x => (typeof x === 'number' ? x : x?.stueck ?? x?.nr))].filter(Number.isInteger))];

// ---------- Tafeln ----------
/** Ein Schirm oder Gerät als Gespräch: Text und Wahl werden bei jedem Öffnen neu gelesen. ohne: was dasteht, wenn die Simulation nichts sagt */
export const tafel = (text, wahl = [], mehr = []) => [{ id: 'an', sagt: text, wahl: [...wahl, { text: 'Zumachen.' }] }, ...mehr];
export const sagt = k => k.antwort || '';
/** Wahlpunkt, der einem Rechenkern etwas befiehlt und dessen Antwort zeigt */
export const schalter = (text, modul, b, wenn = null, mehr = {}) => ({ text, ...(wenn && { wenn }), wirkung: k => { const ok = befehl(k, modul, typeof b === 'function' ? b(k) : b); if (ok && mehr.wirkung) wirke(mehr.wirkung, k); }, sagt, ...(mehr.weiter && { weiter: mehr.weiter }) });
export const viele = (n, eins, mehr) => `${zahlText(n)} ${Math.round(n) === 1 ? eins : mehr}`; // „1 Lieferung“, „3 Lieferungen“
export const zahlText = (n, stellen = 0) => (Number.isFinite(n) ? n.toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen }) : '–');
