// Ibiza-Welt, Paket „dach“: gemeinsame Helfer (Felder der Karte, eigener Teil im Spielstand, Fallen, Aussicht beim Springen).
import { wirke, gilt } from '../kern.js';
import { aussicht } from '../fahrt/klettern.js';
import KARTE from '../../quest/karten/dach.gen.js';
import { PLAN } from './plan.gen.js';

export { PLAN };
export const D = n => `dach-${n}`, BILD = n => `ibiza-welt/dach/${n}`, UEBER = D('ueber');
export const ROWS = KARTE.layouts[0].map, B = ROWS[0].length;
export const feld = (x, y) => ROWS[Math.floor(y)]?.[Math.floor(x)] || 'H';   // '.' Kies und Bahnen · ':' Blech · ',' Ziegel am Rand · '_' Terrasse · '=' Steg · 'H' nichts zum Stehen
const RAND = new Set(PLAN.rand);
export const amRand = (x, y) => RAND.has(Math.floor(x) + Math.floor(y) * B);
export const fuehrt = k => (k.fuer?.length ? k.fuer : k.team?.length ? k.team : [k.s.wer]);
export const mitViktor = k => fuehrt(k).includes('viktor');
export const oben = k => k.karte === 'dach';
export const wo = k => { const p = k.stehen?.()[0]; return p ? [Math.floor(p[0]), Math.floor(p[1])] : null; };
export const nacht = k => k.l.min < 380 || k.l.min > 1212;                   // vor 06:20 und nach 20:12 ist es oben dunkel
export const sturm = k => gilt({ eins: [{ wind: 3 }, { wetter: 'gewitter' }] }, k); // nicht das ganze Ereignis chaos-sturm: Beim Aufzug steht die Luft
export const nass = k => !!(k.l.wetter?.regen || k.l.wetter?.flut);
// Bereich (Dach), auf dem ein Feld liegt
export const dachBei = (x, y) => Object.entries(PLAN.daecher).filter(([, d]) => x >= d.rect[0] && x <= d.rect[2] && y >= d.rect[1] && y <= d.rect[3]).sort((a, b) => a[1].felder - b[1].felder)[0]?.[0] || null;

// ---------- eigener Teil im Spielstand (k.s.pakete.dach) ----------
// sucht: an diesem Aufgang wartet die Security bis zu dieser Minute (man ist ihr dort aufs Dach entwischt) · keil: Dachhaustüren, die heute von außen aufgehen · schrift: Tag, an dem ein Buchstabe gelockert wurde
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), zahl = (v, a, b) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, Math.floor(v))) : null);
const KENN = /^[a-z0-9][a-z0-9-]{1,39}$/, TAG = [-1e7, 1e7];
export function clean(raw) {
  const r = obj(raw), s = obj(r.sucht), out = { sucht: null, keil: {}, schrift: zahl(r.schrift, ...TAG) };
  if (typeof s.id === 'string' && KENN.test(s.id) && zahl(s.tag, ...TAG) != null) out.sucht = { id: s.id, tag: zahl(s.tag, ...TAG), bis: zahl(s.bis, 0, 2000) ?? 0 };
  for (const [id, t] of Object.entries(obj(r.keil)).slice(0, 8)) if (KENN.test(id) && zahl(t, ...TAG) != null) out.keil[id] = zahl(t, ...TAG);
  return out;
}
export const mein = k => (k.s.pakete.dach ||= clean(null));

// ---------- Springen und Fallen ----------
// Jeder Rüther springt anders. Viktor springt nicht (das regeln die Stellen selbst).
const JE = { micha: 0.08, christian: 0, ramona: -0.04, hildegard: -0.1, viktor: -0.3 };
export const chance = (k, weite = 0) => Math.max(0.05, Math.min(0.95, aussicht(k, weite) + (JE[fuehrt(k)[0]] ?? 0) - (nacht(k) ? 0.15 : 0) - (gilt({ wind: 2 }, k) ? 0.12 : 0)));
export const wort = p => (p > 0.75 ? 'sieht machbar aus' : p > 0.55 ? 'gewagt' : p > 0.35 ? 'sehr gewagt' : 'eigentlich nein');
const LANDUNG = {
  viktor: 'Viktor landet zuerst. Der Busch gibt nach und sagt nichts mehr dazu.', hildegard: 'Hildegard landet im Oleander, die Handtasche oben. „Nichts passiert. Die Brötchen sind heil.“',
  christian: 'Christian landet auf den Füßen und rechnet sofort aus, was das gekostet hätte.', micha: 'Micha rollt ab. „Hab ich aus einem Spiel.“ Er steht im Blumenbeet.', ramona: 'Ramona landet im Busch und fragt, ob es dafür Meilen gibt.',
};
// Slapstick, keiner verletzt sich: Man landet unten, wo man gefallen ist, am Fuß des nächsten Aufgangs. (Der eigene Aufgang des Dachs kann weit weg sein:
// Das Haupthaus hat nur die Steigleiter im bewachten Lieferhof, vom Seil an seinem Südende sind das 110 Meter.)
export function faellt(k, bereich, text = '') {
  const p = wo(k), alle = Object.values(PLAN.auf), weit = x => Math.hypot(x.boden[0] - p[0], x.boden[1] - p[1]);
  const a = (p && alle.reduce((m, x) => (weit(x) < weit(m) ? x : m))) || alle.find(x => x.bereich === bereich) || alle[0];
  wirke({ zaehle: D('gefallen'), laune: -2, erholung: -5, ton: 'hit', zustand: { 'fahrt-blaetter': 60 }, versetze: { karte: 'out', at: a.boden }, sagt: `${text}${LANDUNG[fuehrt(k)[0]] || 'Unten ist ein Busch. Jetzt ist er flacher.'}`,
    tagebuch: 'Vom Dach gefallen. Weich gelandet, hart aufgestanden.', tun: { wirkung: { effekt: { art: 'bebt', gruppe: true, ms: 300 } } } }, k);
}
