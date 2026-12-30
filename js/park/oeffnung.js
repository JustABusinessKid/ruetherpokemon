// Park-Welt: Die Tagespläne wandern mit den Öffnungszeiten. Geschrieben sind alle für den Februar (auf um neun, zu um acht). Stellt das Jahresrad oder die Leitung andere Zeiten ein, streckt der
// Rahmen den Plan jeder Figur, Schlange und jedes Termins mit anker (js/ibiza/kern.js verschoben). Hier steht, wer mitwandert und woran er hängt; die Zeiten selbst kommen von simwelt.js (zeitenNeu)
import { REG, hhmm, verschoben } from '../ibiza/kern.js';

const PLAN = [540, 1200], NACHT = 1440, LADENPLAENE = [], minute = z => z.split(':').reduce((h, m) => h * 60 + +m, 0);
let gilt = null, AUF = PLAN, LADEN = {};
const stempel = () => JSON.stringify([AUF, LADENPLAENE.map(f => f())]);
/** Neue Zeiten aus der Simulation: lies('leitung') für Park und Läden, lies('betrieb') für die Lokale. Neu gebaut wird die Welt nur, wenn sich dadurch ein Plan ändert */
export function zeitenNeu(L, B) {
  gilt ??= stempel(); AUF = L?.oeffnung ? [L.oeffnung.von, L.oeffnung.bis] : PLAN;
  LADEN = { ...Object.fromEntries(Object.entries(L?.betriebe || {}).map(([id, b]) => [id, [[b.von, b.bis]]])), ...Object.fromEntries(Object.entries(B?.betriebe || {}).map(([id, b]) => [id, b.zeiten.map(z => z.split(' bis ').map(minute))])) };
  const neu = stempel(); if (neu !== gilt) { gilt = neu; REG.stand++; }
}
const gewohnt = () => AUF[0] === PLAN[0] && AUF[1] === PLAN[1];
/** Der Plan von neun bis acht auf der heutigen Öffnungszeit; was nach Schluss kommt, rückt bis Mitternacht zusammen. null: Es ist die gewöhnliche */
export const PARKTAG = () => (gewohnt() ? null : [[PLAN[0], AUF[0]], [PLAN[1], AUF[1]], [NACHT, Math.max(NACHT, AUF[1] + 60)]]);
/** Dasselbe, aber der Abend steht: Zur Show um halb acht sind sie da, ob der Park um neun aufgemacht hat oder um zwei */
export const MIT_ABEND = () => (gewohnt() ? null : AUF[0] < 1000 && AUF[1] >= PLAN[1] ? [[PLAN[0], AUF[0]], [1055, 1055], [1185, 1185], [PLAN[1], AUF[1]], [NACHT, Math.max(NACHT, AUF[1] + 60)]] : PARKTAG());
/** Wer im Hotel wohnt: morgens erst, wenn der Park auf ist, der Abend bleibt */
export const HOTELGAST = () => (gewohnt() || AUF[0] >= 1000 ? null : [[PLAN[0], AUF[0]], [1055, 1055]]);
/** Fängt immer gleich an und bleibt bis zum Schluss */
export const BIS_SCHLUSS = () => PARKTAG()?.map((p, i) => (i ? p : [PLAN[0], PLAN[0]])) ?? null;
/** Ein Lokal oder Laden: seine geschriebenen Zeiten Z ([[von, bis], …]) auf denen, die heute gelten */
export const LADENTAG = (id, Z) => { const f = () => { const H = heute(id, Z), l = Z.flatMap((z, i) => z.map((m, j) => [m, H[i]?.[j] ?? H.at(-1)[1]])); return l.every(([a, b]) => a === b) ? null : l; }; LADENPLAENE.push(f); return f; };
/** Was heute gilt, wie es der Rechenkern sagt. Wen er nicht führt (Lounge), der hat auf wie der Park */
export const heute = (id, Z) => (LADEN[id]?.length ? LADEN[id] : Z.map(z => z.map(m => verschoben(m, PARKTAG()))));
/** Die mobilen Stände: zwei Stunden, ab drei Stunden nach dem Öffnen (im Februar von zwölf bis zwei; der Rechenkern besetzt sie immer um zwölf, das gälte im Wintertraum vor dem Öffnen) */
export const mittag = () => [[AUF[0] + 180, AUF[0] + 300]];
export const STANDTAG = () => (AUF[0] === PLAN[0] ? null : [[PLAN[0] + 180, AUF[0] + 180], [PLAN[0] + 300, AUF[0] + 300]]);
/** Welche Minute des geschriebenen Tages ist jetzt? Für alles, was selbst mit festen Uhrzeiten rechnet */
export const planzeit = (min, A = PARKTAG()) => verschoben(min, A?.map(([a, b]) => [b, a]));
/** Umgekehrt: Wann ist die geschriebene Minute heute, auf fünf Minuten? */
export const heutezeit = (min, A = PARKTAG()) => (A ? Math.round(verschoben(min, A) / 5) * 5 : min);
/** Bedingung (wenn): zwischen zwei Minuten des geschriebenen Tages, also von selbst mit den Öffnungszeiten */
export const imBetrieb = (von = PLAN[0], bis = PLAN[1]) => k => { const m = planzeit(k.l.min); return m >= von && m < bis; };
/** Eine Uhrzeit, wie man sie sagt: „neun“, „halb drei“, „Viertel nach acht“, sonst 14:35 */
const WORT = ['zwölf', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf'];
export const uhrwort = min => { const h = Math.floor(min / 60), jetzt = WORT[h % 12], dann = WORT[(h + 1) % 12]; return { 0: jetzt, 15: `Viertel nach ${jetzt}`, 30: `halb ${dann}`, 45: `Viertel vor ${dann}` }[min % 60] || hhmm(min); };

// Wer woran hängt: [Stützpunkte, Kennungen]. Wer fehlt, hat jeden Tag dieselben Zeiten: Hotels, Betriebshof, Gänge, Sicherheit, Nacht, die Familie, die Abendshow und was das Paket jahreszeit selbst plant
const VOR_20_MIN = () => PARKTAG()?.map(([a, b]) => [a - 20, b - 20]) ?? null; // die Trommler gehen zwanzig Minuten vor dem Trommeln los
const HAENGT = [
  [PARKTAG, /^(bahnen|parkapp|shops)-/], [PARKTAG, /^dschungel-(?!doerte|faultier|frosch|flughund|aufzug)/], [VOR_20_MIN, /^dschungel-aufzug$/],
  [PARKTAG, /^polar-(bruna|lauritz|sturla|ylva|edda|nils|frierer-\d|spurenkind|fotografin)$/], [PARKTAG, /^maschinen-(aufsicht|emil|frieda|kind-\d|eltern|mutter|bremser|giesser|fotograf|schmierer)$/], [BIS_SCHLUSS, /^maschinen-(obermaschinist|heizerin)$/],
  [PARKTAG, /^hafenstadt-(petersen|soenke|gesa|kind-\d)$/], [PARKTAG, /^besucher-/], [PARKTAG, /^eigentuemer-(kunde|zahler|sparer)$/],
  [MIT_ABEND, /^bekannte-(stefan|vater|mutter|moshe)$/], [HOTELGAST, /^bekannte-(joerg|maita|jana|finn)$/],
];
const liste = x => (Array.isArray(x) ? x : Object.entries(x || {}).map(([id, v]) => Object.assign(v, { id })));
/** Hängt an Figuren, Schlangen und Termine eines Pakets ihre Stützpunkte; wer selbst welche mitbringt (Lokale), behält sie */
export function haengeAn(p) { for (const x of [...liste(p.figuren), ...liste(p.schlangen), ...liste(p.ereignisse)]) if (!x.anker) { const h = HAENGT.find(([, re]) => re.test(x.id)); if (h) x.anker = h[0]; } }
