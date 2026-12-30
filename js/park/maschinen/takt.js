// Paket „maschinen“: das Uhrwerk des Reichs der Maschinen. Nur Rechnung, kein Bild und kein Zustand: Alles folgt aus Tag, Uhr und Merkern, darum sehen beide
// Spieler dasselbe, und Bildschicht (../bild/maschinen.js), Texte und Regeln fragen dieselben Zahlen.
import { rnd, hashStr } from '../../ibiza/kern.js';
import { STOSS } from '../bild/leben.js';
import { jahr } from '../jahreszeit/jahr.js';
import { schluss } from '../simwelt.js';
import { LORE, SCHEIBE } from './gleise.gen.js';

export const M = x => `maschinen-${x}`;
export const H = hashStr('maschinen');
export const HIER = { x: null, y: null }; // Feld der Gruppe auf der Karte park, von der Bildschicht geführt (null: keine Ansicht)
export const fernVon = (x, y) => (HIER.x == null ? null : Math.hypot(HIER.x - x, HIER.y - y));
export const absMin = L => L.tag * 1440 + L.min; // fortlaufende Urlaubsminute, für Merker „läuft bis“
const klemm = v => Math.max(0, Math.min(1, v));
export const uhr = m => { const q = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(q / 60)).padStart(2, '0')}:${String(q % 60).padStart(2, '0')}`; };

// ---------- Jahreszeit (Merker des Pakets eigentuemer, hier nur gelesen) ----------
export const spuk = s => jahr(s).id === 'halloween';
export { schluss };
export const AUF = 540;
export const offen = (L, s) => L.min >= AUF && L.min < schluss(s);
export const spukt = (L, s) => spuk(s) && L.min >= 1080 && L.min < schluss(s) && !L.ereignisse?.includes('sicherheit-raeumung'); // ab 18 Uhr tritt die Nachtschicht an

// ---------- Schwungrad, Kolben, Druck ----------
export const UMLAUF = 1.7; // Parkminuten je Umdrehung, gut acht Sekunden
const ANHEIZEN = 480, FAHRT = 525, AUSLAUF = 30;
export function fahrt(min, bis = 1200) { return min < ANHEIZEN ? 0 : min < FAHRT ? (min - ANHEIZEN) / (FAHRT - ANHEIZEN) : min < bis ? 1 : klemm(1 - (min - bis) / AUSLAUF); } // 0..1: ab 8 Uhr läuft das Rad an, nach Schluss aus
export function drehung(min, bis = 1200) { // Umdrehungen seit dem Anheizen: die Fläche unter fahrt(), darum ruckt beim An- und Auslaufen nichts
  const a = FAHRT - ANHEIZEN, w = (x, l) => x - x * x / (2 * l);
  let u = min <= ANHEIZEN ? 0 : min < FAHRT ? (min - ANHEIZEN) ** 2 / (2 * a) : a / 2 + Math.min(min, bis) - FAHRT;
  if (min > bis) u += w(Math.min(min - bis, AUSLAUF), AUSLAUF);
  return u / UMLAUF;
}
const zuletzt = (L, s) => { const a = absMin(L), r = a - (L.min % STOSS), x = s?.flags?.[M('stoss')]; return x != null && x <= a && x > r ? x : r; }; // Beginn des letzten Stoßes, von selbst oder von Hand
export function druck(L, s) { // 0..1 am großen Druckmesser; ab ROT darf man ziehen
  const v = fahrt(L.min, schluss(s)), z = zuletzt(L, s), a = absMin(L) - z, bis = absMin(L) - (L.min % STOSS) + STOSS - z;
  const heiss = (s?.flags?.[M('geheizt')] ?? 0) > absMin(L) ? 2 : 1; // frisch nachgelegt: Der Druck steigt doppelt so schnell
  const x = s?.flags?.[M('stoss')], von = x < z && z - x < 1.4 ? 1 - 0.85 * (z - x) / 1.4 : 1; // eben erst von Hand gezogen: Der nächste Stoß fängt da an, wo der Druck steht
  return Math.max(0.03, v * (a < 1.4 ? von - (von - 0.15) * a / 1.4 : 0.15 + 0.85 * Math.min(1, heiss * (a - 1.4) / Math.max(0.1, bis - 1.4))));
}
export const naechsterStoss = L => (Math.floor(L.min / STOSS) + 1) * STOSS;
export const ROT = 0.7, bar = p => (p * 12).toFixed(1).replace('.', ',');
export function handstoss(L, s) { const a = absMin(L) - (s?.flags?.[M('stoss')] ?? -1e9); return a >= 0 && a < 1.8 ? a / 1.8 : null; } // 0..1, solange der von Hand gezogene Stoß steht
export const schwung = (L, s) => { const a = absMin(L) - (s?.flags?.[M('stoss')] ?? -1e9); return a >= 0 && a < 8 ? 6 * (1 - (1 - a / 8) ** 2) : 0; }; // danach dreht das Rad acht Minuten schneller: genau sechs Umdrehungen mehr, am Ende steht es, wo es stünde
export const winkel = (L, s) => (drehung(L.min, schluss(s)) + schwung(L, s)) * 2 * Math.PI;
// Kurbeltrieb: Kurbel R, Pleuel P, die Kolbenachse liegt HOCH über der Radmitte → Zapfen und Kreuzkopf (Punkte ab Radmitte)
export const R = 42, P = 182, HOCH = 62;
export function kurbel(w) { const x = R * Math.cos(w), y = R * Math.sin(w), kx = x + Math.sqrt(P * P - (y + HOCH) ** 2); return { x, y, kx, ky: -HOCH, w: Math.atan2(-HOCH - y, kx - x) }; }
// Zwei Räder greifen: Rad b (zb Zähne) steht in Richtung al vom Rad a (za Zähne, Winkel wa); Zahn trifft Lücke
export const greift = (al, wa, za, zb) => al + Math.PI - (0.5 - (al - wa) * za / (2 * Math.PI)) * 2 * Math.PI / zb;
export const totpunkt = w => { const q = kurbel(w).kx; return (q - (Math.sqrt((P - R) ** 2 - HOCH * HOCH))) / (Math.sqrt((P + R) ** 2 - HOCH * HOCH) - Math.sqrt((P - R) ** 2 - HOCH * HOCH)); }; // 0 = Kolben ganz links, 1 = ganz rechts

// ---------- Abstich in der Gießhalle: jede halbe Stunde fünf Minuten ----------
export const abstich = L => { const m = L.min % 30; return L.min >= AUF && L.min < 1200 && m >= 15 && m < 20 ? (m - 15) / 5 : null; };
export const naechsterAbstich = L => { const n = Math.floor((L.min - 15) / 30 + 1) * 30 + 15; return n < AUF ? AUF + 15 : n >= 1200 ? null : n; };

// ---------- Mini-Fabrik: drei Räder, jedes läuft nach ----------
export const RAEDER = [ // Stelle, Halbmesser, was daran hängt
  { n: 1, x: 192.5, y: 353.5, r: 60, bild: 'platte-messing', name: 'Pumpenrad', treibt: 'die Pumpe' },
  { n: 2, x: 197.5, y: 358.5, r: 46, bild: 'platte-kupfer', name: 'Karussellrad', treibt: 'das Karussell' },
  { n: 3, x: 208.5, y: 362.5, r: 56, bild: 'platte-eisen', name: 'Blasebalgrad', treibt: 'den Blasebalg' }];
export const NACHLAUF = 6; // Parkminuten: dreißig Sekunden, so lange hat man für die anderen beiden
export const rad = (L, s, n) => Math.max(0, (s?.flags?.[M(`rad-${n}`)] ?? 0) - absMin(L)); // so viele Minuten läuft es noch
export const alleDrei = (L, s) => RAEDER.every(r => rad(L, s, r.n) > 0);
export const kinderFahren = (L, s) => L.min >= 550 && L.min < 1140 && (Math.floor(L.min / 4) % 2 === 0 || rad(L, s, 2) > 0); // Lorenkarussell: vier Minuten Fahrt, vier Minuten ein- und aussteigen; am Kupferrad gedreht, fährt es weiter
// Drei Rutschen: at = hier tippt man, von/nach = gemalte Rutschbahn (Felder), aus = hier steht man auf, weg = dahin rennen die Kinder zurück
export const RUTSCHEN = [
  { id: 'rutsche', name: 'Blaue Rutsche', at: [203, 356], von: [204.3, 354.8], nach: [208.6, 359.2], aus: [209, 360], weg: [203.6, 357] },
  { id: 'rutsche-messing', name: 'Messingrutsche', at: [207, 349], von: [206.2, 347], nach: [211.4, 348.1], aus: [212, 348], weg: [210.8, 350.3] },
  { id: 'rutsche-rot', name: 'Rote Rutsche', at: [209, 355], von: [210.7, 354.6], nach: [211.5, 358.4], aus: [212, 359], weg: [209.4, 355.1] }];
export const RUTSCHT = { r: null, neu: false }; // wer gerade rutscht: Die Regel (fabrik.js) meldet es, die Bildschicht lässt die Gesichter hinuntergleiten
export const STANZT = 3; // so lange braucht die Fabrik für eine Marke
export const stanzt = (L, s) => { const a = absMin(L) - (s?.flags?.[M('fabrik')] ?? -1e9); return a >= 0 && a < STANZT ? a / STANZT : null; };

// ---------- Kohlen-Lore: Fahrplan im Stundentakt auf den gemalten Gleisen ----------
const STRECKE = LORE; // vom Kesselplatz über die Drehscheibe zum Stahltor
export const HALTE = [{ name: 'Kesselplatz', nr: 0 }, { name: 'Verteilerplatz, Drehscheibe', nr: SCHEIBE }, { name: 'Stahltor', nr: STRECKE.length - 1 }].map(h => ({ ...h, x: STRECKE[h.nr][0], y: STRECKE[h.nr][1] }));
const LANG = STRECKE.reduce((l, p, i) => [...l, i ? l[i - 1] + Math.hypot(p[0] - STRECKE[i - 1][0], p[1] - STRECKE[i - 1][1]) : 0], []);
const TAKT = [[0, 10, 0, 0], [10, 18, 0, 1], [18, 24, 1, 1], [24, 30, 1, 2], [30, 40, 2, 2], [40, 46, 2, 1], [46, 52, 1, 1], [52, 60, 1, 0]]; // Minute der Stunde von, bis, von Halt, nach Halt
export const LORE_VON = 600, loreBis = s => (spuk(s) ? 1380 : 1080); // zehn bis achtzehn Uhr; zu Halloween verkauft sie bis zum Ende der Nachtschicht
export const WENDE = 0.6; // Parkminuten, so lange hüllt sie sich beim Wenden an den Endhalten in Dampf
export function lore(L, s = null) { // { x, y, dx, dy, halt (0..2 | null), faehrt, offen, wende: 0..1 | null }
  const auf = L.min >= LORE_VON && L.min < loreBis(s), m = auf ? L.min % 60 : 0, [a, b, von, nach] = TAKT.find(t => m >= t[0] && m < t[1]);
  const s0 = LANG[HALTE[von].nr], s1 = LANG[HALTE[nach].nr], q = klemm((m - a) / (b - a)), weit = s0 + (s1 - s0) * q * q * (3 - 2 * q); // fährt weich an und bremst
  const mitte = (a + b) / 2, ende = von === nach && von !== 1, w = (m - mitte + WENDE) / (2 * WENDE); // an den Endhalten dreht sie in der Mitte der Haltezeit um
  let i = 1; while (i < LANG.length - 1 && LANG[i] < weit) i++;
  const p = STRECKE[i - 1], z = STRECKE[i], f = klemm((weit - LANG[i - 1]) / (LANG[i] - LANG[i - 1])), r = ende ? (m < mitte ? 1 : -1) * (von ? 1 : -1) : von === nach ? (m < 30 ? 1 : -1) : Math.sign(nach - von);
  return { x: p[0] + (z[0] - p[0]) * f, y: p[1] + (z[1] - p[1]) * f, dx: (z[0] - p[0]) * r, dy: (z[1] - p[1]) * r, halt: von === nach ? von : null, faehrt: von !== nach, offen: auf, wende: auf && ende && w > 0 && w < 1 ? w : null };
}
export function loreAn(L, halt, s = null) { // nächste Ankunft an diesem Halt: Minute des Tages, jetzt = sie steht da, null = heute nicht mehr
  if (lore(L, s).offen && lore(L, s).halt === halt) return L.min;
  for (let h = Math.max(LORE_VON, Math.floor(L.min / 60) * 60); h < loreBis(s); h += 60) for (const [a, , von, nach] of TAKT) if (von === nach && von === halt && h + a > L.min) return h + a;
  return null;
}
export function vorbei(x, y) { // zu welchen Minuten der Stunde sie an dieser Stelle des Gleises vorbeikommt: hin und zurück
  const l = []; let war = 1e9, faellt = false;
  for (let i = 0, m = 0; i < 1200; m = ++i / 20) { /* fein genug: Sie schafft fast zehn Felder je Minute */ const q = lore({ min: LORE_VON + m }), d = Math.hypot(q.x - x, q.y - y); if (d > war && faellt && war < 1) l.push(m); if (d !== war) faellt = d < war; war = d; }
  return l;
}
export const abfahrt = L => { const m = L.min % 60; return Math.floor(L.min / 60) * 60 + TAKT.find(t => m >= t[0] && m < t[1])[1]; };

// ---------- Stellen, die zu Funden gehören und die ../bild/maschinen.js malt ----------
export const davor = ([x, y]) => [x, y + 1]; // Das Zeichen zum Antippen liegt ein Feld vor dem Ding, sonst verdeckt es, was man antippen soll
export const VENTILE = [[259, 291], [259, 285], [260, 279], [257, 276], [256, 272]]; // die Ventilorgel: vom Kesselplatz aus die Gasse hinauf, an der Hauswand
export const KERBE = [273.79, 344.5], ROHRPOST = [257, 366], GITTER = [175, 284], SPIND = [206, 303], KALTROHR = [261, 282]; // Kerbe: auf der rechten Schiene, dahinter die Weiche
export const KREIDE = { ventil: [259, 283], walzwerk: [207, 303], tor: [271, 389] };

// ---------- Vier Bodenräder, die Herr Fettig schmieren lässt: Wer eines ölt, sieht es den Rest des Tages laufen ----------
export const OELSTELLEN = [{ n: 1, x: 252, y: 352.6, bild: 'platte-kupfer', k: 42 / 46 }, { n: 2, x: 279, y: 352.6, bild: 'platte-messing', k: 48 / 60 }, { n: 3, x: 281.6, y: 377.4, bild: 'platte-kupfer', k: 36 / 46 }, { n: 4, x: 246.6, y: 363.5, bild: 'platte-eisen', k: 34 / 56 }];
export const geoelt = (L, s, n) => s?.flags?.[M(`oel-${n}`)] === L.tag;

// ---------- Kinderwagenparkplatz: sechs Buchten vor der Information ----------
export const BUCHTEN = [[247.6, 350.7], [248.7, 350.2], [249.8, 349.7], [250.9, 349.2], [252.0, 348.7], [253.1, 348.2]];
export const BLAU = 1, SUCHE = M('wagen-weg'); // Der blaue gehört der Mutter. Er steht nie zufällig da, nur in Bucht eins, wenn ihn jemand zurückgebracht hat, und nur, bis sie geht
export function wagen(L, i, s = null) { // Farbe 1..4 | 0. Einer bleibt nach Schluss stehen: der vergessene
  const vergessen = Math.floor(rnd(L.tag, 5, H) * 6);
  if (L.min < 560) return 0;
  if (i === 0 && L.min < 1190) return s?.flags?.[M('wagen-da')] === L.tag && L.ereignisse?.includes(SUCHE) ? BLAU : 0; // sonst bleibt Bucht eins frei
  const k = Math.floor((L.min - 560 + i * 31) / 95), da = rnd(L.tag * 9 + i, k, H) < (L.min < 660 || L.min > 1080 ? 0.5 : 0.8);
  return L.min >= 1190 ? (i === vergessen ? 2 + Math.floor(rnd(L.tag, 6, H) * 3) : 0) : da ? 2 + Math.floor(rnd(L.tag * 9 + i, k + 40, H) * 3) : 0;
}
export const BUCHT_FREI = BUCHTEN[0];

// ---------- Stahltor: morgens auf, abends zu; vor den Rüthers öffnet es immer ----------
export const TOR = { x: 279.5, y: 387, sek: 6 };
/** Stahltor. Vor der Übergabe (Paket einzug: ankunft-schritt) bleibt es zu, auch wenn die Gruppe davorsteht, bis jemand den Hebel umlegt (einzug-tor, Weltzeit in ms). Danach steht es zur Parkzeit offen und geht nachts auf, wenn einer kommt */
export const torHaelt = s => !!s.flags['ankunft-schritt'] && s.flags['einzug-tor'] == null;
export const torSoll = (s, auf, nah) => (!torHaelt(s) && (auf || nah) ? 1 : 0);
export const torHebel = (s, ms) => { const d = ms - (s.flags['einzug-tor'] ?? Infinity); return d >= 0 && d < TOR.sek * 1000; }; // Hebel umgelegt: Die sieben Räder laufen, auch am 28.2., wenn das Tor schon offen steht
