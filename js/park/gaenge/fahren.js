// Fahren unter der Erde: Karts, Transporter, Reinigungsmaschinen und das Kart der Gruppe folgen denselben Regeln. Rechtsverkehr, 45 km/h auf Geraden, 20 an Kreuzung und
// Knick, Schritttempo an Zugängen; Vorrang haben Rettung, Sicherheit, Technik, Ware, Reinigung, bei gleichem Rang gilt rechts vor links. Gerechnet wird in Feldern und
// Sekunden, ohne Bild und ohne Welt (test/park/gaenge-fahren.test.mjs).
import { feld, stelle, VOLL } from './netz.js';

export const RANG = { rettung: 0, sicherheit: 1, technik: 2, ware: 3, reinigung: 4 };
export const ARTEN = { // Länge und Breite in Feldern, Spitze in Feldern je Sekunde
  kart: { l: 1.9, b: 1.05, v: VOLL }, transporter: { l: 3, b: 1.25, v: feld(30) }, kehr: { l: 1.9, b: 1.15, v: feld(8) }, rettung: { l: 2.4, b: 1.15, v: VOLL },
};
export const RECHTS = 0.8, AN = 2.5 / 1.28, BREMST = 2.5 / 1.28, NOT = 6 / 1.28; // Spur rechts der Mitte; Anfahren und Bremsen 2,5 m/s², Vollbremsung 6 m/s²
const RAND = 2, SICHT = 13, GEDULD = 3.5; // Felder von der Mitte der Kreuzung bis zu ihrer Haltlinie, so weit schaut einer nach anderen, so lange lässt er vor (Sekunden)
export const neu = (art, klasse, w, x = {}) => ({ art, klasse, weg: w, s: 0, v: 0, quer: RECHTS, gas: false, bremse: false, wartet: 0, spur: null, dahinter: 0, ...x, ...setz({ weg: w, s: 0, quer: RECHTS, ...x }) });
function setz(f) { const p = stelle(f.weg, f.s, f.quer); return { x: p.x, y: p.y, w: p.w }; }
const naechste = (f, art) => f.weg.marken.find(m => m.art === art && m.s > f.s - 0.2);
// Muss f an dieser Kreuzung den anderen vorlassen?
export function vorrang(f, o) { // true: o fährt zuerst
  if (RANG[f.klasse] !== RANG[o.klasse]) return RANG[o.klasse] < RANG[f.klasse];
  const quer = -Math.sin(f.w) * Math.cos(o.w) + Math.cos(f.w) * Math.sin(o.w); // Fahrtrichtung des anderen auf meiner rechten Achse: negativ = er kommt von rechts
  return quer < -0.35;
}
/**
 * Ein Schritt eines Fahrzeugs. um: { andere: [Fahrzeug …], zu: nr => true (Brandtor im Weg), leute: [[x, y] …], weste: Warnweste, man sieht sie von Weitem }
 * → Liste dessen, was dabei geschah: 'da', 'quietscht', 'hupt', 'rempelt', { schritt: Zugang } (zu schnell vorbei), { tor: nr } (steht davor), 'vorbei' (überholt)
 */
export function schritt(f, dt, um = {}) {
  const A = ARTEN[f.art], aus = [], v0 = f.v, dx = Math.cos(f.w), dy = Math.sin(f.w), rest = f.weg.len - f.s; let grenze = f.vmax ?? A.v, hart = false;
  const vor = (d, v = 0, a = BREMST) => { const g = Math.sqrt(v * v + 2 * a * Math.max(0, d)); if (g < grenze) grenze = g; };
  if (!f.gas) for (const m of f.weg.marken) if (m.s > f.s - 1 && m.v < VOLL) vor(m.s - f.s - 0.6, m.v); // Schilder gelten, solange keiner das Gas durchdrückt
  vor(rest);
  for (const m of f.weg.marken) if (m.art === 'tor' && m.s > f.s - 0.3 && um.zu?.(m.nr)) { const d = m.s - f.s - A.l / 2 - 0.5; vor(d); if (d < 0.6 && v0 < 0.4) aus.push({ tor: m.nr }); break; }
  // Wer meiner Spur im Weg ist, auch hinter der Kurve: Ich sehe so weit voraus, wie ich zum Anhalten brauche. Stehen zwei voreinander fest, kriecht nach sechs Sekunden einer vorbei
  let vorne = null, gegen = null; const weit = Math.min(12, v0 * v0 / (2 * BREMST) + 2.5); if (f.fest > 0) { f.fest -= dt; grenze = Math.min(grenze, 1); } else if (f.still > 6 && f.wegen?.still > 6) f.fest = 3; f.wegen = null;
  for (const o of um.andere || []) {
    const rx = o.x - f.x, ry = o.y - f.y; if (o === f || Math.hypot(rx, ry) > SICHT + 6) continue;
    const laengs = rx * dx + ry * dy, seit = -rx * dy + ry * dx, O = ARTEN[o.art], gleich = dx * Math.cos(o.w) + dy * Math.sin(o.w);
    if (gleich > 0.3 && laengs > -(A.l + O.l) / 2 - 1 && laengs < 7 && Math.abs(seit) < 2.2 && (laengs > 0 || f.spur === 'links')) vorne = laengs > 0 ? o : vorne || { neben: true };
    if (gleich < -0.3 && laengs > 0 && laengs < SICHT + 4) gegen = o;
    if (Math.hypot(rx, ry) > weit + 4 || f.fest > 0) continue;
    if (beruehrt(f, o)) { if (laengs > 0.2 || (laengs > -0.2 && (f.nr || 0) > (o.nr || 0))) { grenze = Math.min(grenze, o.v * 0.6); f.wegen = o; } continue; } // schon zu dicht: Der hintere lässt sich zurückfallen
    for (let l = 0.4; l <= weit; l += 0.6) { const q = stelle(f.weg, f.s + l, f.quer); if (!beruehrt({ art: f.art, ...q }, o, 0.12)) continue; const mit = Math.cos(o.w - q.w); f.wegen = o; vor(l - 0.8, mit > 0.3 ? o.v * mit : 0, f.gas || mit < -0.3 ? NOT : BREMST); if (mit < -0.3 && v0 > 1 && o.quer < 0) aus.push('hupt'); /* da kommt einer auf der falschen Seite */ break; }
  }
  // Fußgänger auf der Spur: anhalten, zweimal hupen; nach vier Sekunden schiebt er sich durch ('schiebt': Die Welt lässt die Leute zur Seite gehen)
  let fuss = false; if (!(f.um > 0)) for (const [x, y] of um.leute || []) { const rx = x - f.x, ry = y - f.y, l = rx * dx + ry * dy; if (l > 0 && l < (um.weste ? 16 : 11) && Math.abs(-rx * dy + ry * dx) < A.b / 2 + 0.35) { fuss = true; hart ||= !um.weste; vor(l - A.l / 2 - (um.weste ? 1.8 : 0.9), 0, um.weste ? BREMST : NOT); } }
  if (fuss && v0 < 0.3) { const t = f.steht || 0; f.steht = t + dt; for (const h of [0.8, 2.6]) if (t < h && f.steht >= h) aus.push('hupt'); if (f.steht > 4) { f.um = 4; f.steht = 0; aus.push('schiebt'); } } else if (!fuss && v0 > 1.5) f.steht = 0;
  if (f.um > 0) { f.um -= dt; grenze = Math.min(grenze, 1.4); }
  const links = f.gas && vorne && (vorne.neben || vorne.v < v0 + 1) && !(gegen && f.spur !== 'links');
  if (links && f.spur !== 'links') f.spur = 'links'; else if (f.spur === 'links' && !links) { f.spur = null; aus.push('vorbei'); }
  const quer = f.spur === 'links' ? -RECHTS : RECHTS; f.quer += Math.max(-2.2 * dt, Math.min(2.2 * dt, quer - f.quer));
  // Kreuzung: Wer drin ist, fährt aus. Sonst Vorrang nach Klasse, dann rechts vor links. Wer lange genug gewartet hat, darf (sonst stünden vier an vier Armen ewig)
  const K = naechste(f, 'kreuzung'), d = K && K.s - f.s - RAND - A.l / 2;
  if (K && !f.gas && d > -0.4 && d < SICHT) {
    let muss = false, kann = false;
    for (const o of um.andere || []) {
      const c = Math.cos(o.w - f.w), m = o !== f && Math.abs(c) < 0.85 && o.weg.marken.find(q => q.art === 'kreuzung' && q.knoten === K.knoten), l = m && m.s - o.s, hin = RAND + ARTEN[o.art].l / 2; if (!m || l < -hin) continue;
      if (l < hin - 0.25) muss = true; else if (l - hin < (RANG[o.klasse] < RANG[f.klasse] ? SICHT : 6) && !(o.v < 0.2 && l - hin > 1) && vorrang(f, o)) kann = true;
    }
    if (muss || (kann && f.wartet < GEDULD + (f.nr || 0) % 5 * 0.4)) { vor(d); if (v0 < 0.3) f.wartet += dt; } else if (!kann) f.wartet = 0;
  }
  if (f.bremse) { grenze = 0; hart = true; }
  if (v0 > grenze) { const a = hart || v0 * v0 - grenze * grenze > 2 * BREMST * 1.5 ? NOT : BREMST * 1.15; f.v = Math.max(grenze, v0 - a * dt); if (a === NOT && v0 > 2.5) aus.push('quietscht'); }
  else f.v = Math.min(grenze, v0 + AN * dt);
  f.still = f.v < 0.1 ? (f.still || 0) + dt : 0;
  const s0 = f.s; f.s = Math.min(f.weg.len, f.s + f.v * dt); Object.assign(f, setz(f));
  for (const m of f.weg.marken) if (m.art === 'zugang' && m.s > s0 && m.s <= f.s && f.v > feld(16)) aus.push({ schritt: m.name });
  if (f.eigen) for (const o of um.andere || []) if (o !== f && f.v > 1.5 && beruehrt(f, o)) { aus.push('rempelt'); f.v = 0; o.v = 0; f.s = Math.max(0, f.s - 0.5); Object.assign(f, setz(f)); break; }
  if (f.weg.len - f.s < 0.15) { f.v = 0; aus.push('da'); }
  return aus;
}
// Zwei Fahrzeuge als Rechtecke in der Achse des ersten; schräg zueinander zählt das schmalere Maß
export function beruehrt(f, o, luft = -0.15) {
  const A = ARTEN[f.art], O = ARTEN[o.art], c = Math.cos(f.w), s = Math.sin(f.w), rx = o.x - f.x, ry = o.y - f.y, k = Math.abs(Math.cos(o.w - f.w)), ol = O.l * k + O.b * (1 - k), ob = O.b * k + O.l * (1 - k);
  return Math.abs(rx * c + ry * s) < (A.l + ol) / 2 + luft && Math.abs(-rx * s + ry * c) < (A.b + ob) / 2 + luft;
}
/** So lang wird die Spur einer Vollbremsung aus v (Felder) */
export const bremsweg = v => v * v / (2 * NOT);
