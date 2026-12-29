// Fahren unter der Erde: Karts, Transporter, Reinigungsmaschinen und das Kart der Gruppe folgen denselben Regeln. Rechtsverkehr, 45 km/h auf Geraden, 20 an Kreuzung und
// Knick, Schritttempo an Zugängen; Vorrang haben Rettung, Sicherheit, Technik, Ware, Reinigung, bei gleichem Rang gilt rechts vor links. Gerechnet wird in Feldern und
// Sekunden, ohne Bild und ohne Welt (test/park/gaenge-fahren.test.mjs).
import { feld, stelle, KNOTEN, HALT, VOLL } from './netz.js';

export const RANG = { rettung: 0, sicherheit: 1, technik: 2, ware: 3, reinigung: 4 };
export const ARTEN = { // Länge und Breite in Feldern, Spitze in Feldern je Sekunde
  kart: { l: 1.9, b: 1.05, v: VOLL }, transporter: { l: 3, b: 1.25, v: feld(30) }, kehr: { l: 1.9, b: 1.15, v: feld(8) }, rettung: { l: 2.4, b: 1.15, v: VOLL },
};
export const RECHTS = 0.8, AN = 2.5 / 1.28, BREMST = 2.5 / 1.28, NOT = 6 / 1.28; // Spur rechts der Mitte; Anfahren und Bremsen 2,5 m/s², Vollbremsung 6 m/s²
const SICHT = 13, GEDULD = 3.5, SCHULD = 1.5; // so weit schaut einer nach anderen (Felder), so lange lässt er vor; so lange nach dem Gas gilt ein Zusammenstoß noch als selbst verschuldet (Sekunden)
export const neu = (art, klasse, w, x = {}) => ({ art, klasse, weg: w, s: 0, v: 0, quer: RECHTS, gas: false, bremse: false, wartet: 0, spur: null, dahinter: 0, ...x, ...setz({ weg: w, s: 0, quer: RECHTS, ...x }) });
const lage = (f, s) => f.lage?.(s) ?? stelle(f.weg, s, f.quer); // lage: das Kart der Gruppe rollt erst aus seiner Bucht (kart.js)
function setz(f) { const p = lage(f, f.s); return { x: p.x, y: p.y, w: p.w }; }
// Beide geradeaus auf derselben Straße, hintereinander oder einander entgegen: Das geht zugleich
const passt = (K, M, r) => !!M && K.gerade && M.gerade && ((K.von === M.von && K.nach === M.nach && K.s > r && M.s > r) || (K.von === M.nach && K.nach === M.von));
// Muss f an dieser Kreuzung den anderen vorlassen?
export function vorrang(f, o) { // true: o fährt zuerst
  if (RANG[f.klasse] !== RANG[o.klasse]) return RANG[o.klasse] < RANG[f.klasse];
  const quer = -Math.sin(f.w) * Math.cos(o.w) + Math.cos(f.w) * Math.sin(o.w); // Fahrtrichtung des anderen auf meiner rechten Achse: negativ = er kommt von rechts
  return quer < -0.35;
}
const klemmt = f => { let o = f.wegen; if (o.eigen && !o.faehrt) return true; for (let n = 0; o && n < 9; n++, o = o.wegen) if (o === f) return true; return false; };
/**
 * Ein Schritt eines Fahrzeugs. um: { andere: [Fahrzeug …], zu: nr => true (Brandtor im Weg), leute: [[x, y] …], weste: Warnweste, man sieht sie von Weitem }
 * → Liste dessen, was dabei geschah: 'da', 'quietscht', 'hupt', 'rempelt' (selbst schuld), 'gestreift' (der andere), { schritt: Zugang } (zu schnell vorbei), { tor: nr } (steht davor), 'vorbei' (überholt)
 */
export function schritt(f, dt, um = {}) {
  const A = ARTEN[f.art], aus = [], v0 = f.v, dx = Math.cos(f.w), dy = Math.sin(f.w), rest = f.weg.len - f.s; let grenze = f.vmax ?? A.v, hart = false;
  // Zusammenstoß des Karts der Gruppe, dort, wo es zu sehen ist. Ohne Gas hält es nur die Spur: Dann war es der andere, er wartet ('gestreift')
  if (f.eigen) { f.schuld = f.gas ? SCHULD : Math.max(0, (f.schuld || 0) - dt); if (v0 > 1.5 && !(f.fest > 0)) for (const o of um.andere || []) if (o !== f && (o.x - f.x) * dx + (o.y - f.y) * dy > -1 && beruehrt(f, o)) { f.v = o.v = 0; if (f.schuld > 0) f.s = Math.max(0, f.s - 0.5); Object.assign(f, setz(f)); return [f.schuld > 0 ? 'rempelt' : 'gestreift']; } }
  const vor = (d, v = 0, a = BREMST) => { const g = Math.sqrt(v * v + 2 * a * Math.max(0, d)); if (g < grenze) grenze = g; };
  if (!f.gas) for (const m of f.weg.marken) if (m.s > f.s - 1 && m.v < VOLL) vor(m.s - f.s - 0.6, m.v); // Schilder gelten, solange keiner das Gas durchdrückt
  vor(rest);
  for (const m of f.weg.marken) if (m.art === 'tor' && m.s > f.s - 0.3 && um.zu?.(m.nr)) { const d = m.s - f.s - A.l / 2 - 0.5; vor(d); if (d < 0.6 && v0 < 0.4) aus.push({ tor: m.nr }); break; }
  // Wer meiner Spur im Weg ist, auch hinter der Kurve: Ich sehe so weit voraus, wie ich zum Anhalten brauche. Warten sie im Kreis aufeinander, oder steht das Kart der Gruppe im Weg, kriecht nach sechs Sekunden einer vorbei; wer nur in der Schlange steht, wartet
  let vorne = null, gegen = null; const weit = Math.min(12, v0 * v0 / (2 * BREMST) + 2.5); if (f.fest > 0) { f.fest -= dt; grenze = Math.min(grenze, 1); } else if (f.still > 6 && f.wegen?.still > 6 && klemmt(f)) { f.fest = 3; if (f.wegen.eigen && !f.wegen.faehrt) f.an = f.wegen; } f.wegen = null;
  if (f.an) { const o = f.an; if (o.faehrt || (o.x - f.x) * dx + (o.y - f.y) * dy < -(A.l + ARTEN[o.art].l) / 2 - 0.4) f.an = null; } // links am stehenden Kart der Gruppe vorbei
  for (const o of um.andere || []) {
    const rx = o.x - f.x, ry = o.y - f.y; if (o === f || Math.hypot(rx, ry) > SICHT + 6) continue;
    const laengs = rx * dx + ry * dy, seit = -rx * dy + ry * dx, O = ARTEN[o.art], gleich = dx * Math.cos(o.w) + dy * Math.sin(o.w);
    if (gleich > 0.3 && laengs > -(A.l + O.l) / 2 - 1 && laengs < 7 && Math.abs(seit) < 2.2 && (laengs > 0 || f.spur === 'links')) vorne = laengs > 0 ? o : vorne || { neben: true };
    if (gleich < -0.3 && laengs > 0 && laengs < SICHT + 4) gegen = o;
    if (Math.hypot(rx, ry) > weit + 4 || f.fest > 0) continue;
    if (beruehrt(f, o)) { if (laengs > 0.2 || (laengs > -0.2 && (f.nr || 0) > (o.nr || 0))) { grenze = Math.min(grenze, o.v * 0.6); f.wegen = o; } continue; } // schon zu dicht: Der hintere lässt sich zurückfallen
    for (let l = 0.4; l <= weit; l += 0.6) { const q = lage(f, f.s + l); if (!beruehrt({ art: f.art, ...q }, o, 0.12)) continue; const mit = Math.cos(o.w - q.w); f.wegen = o; vor(l - 0.8, mit > 0.3 ? o.v * mit * (l < 0.8 ? 0.6 : 1) : 0, f.gas || mit < -0.3 ? NOT : BREMST); if (mit < -0.3 && v0 > 1 && o.quer < 0) aus.push('hupt'); /* da kommt einer auf der falschen Seite */ break; }
  }
  // Fußgänger auf der Spur: anhalten, zweimal hupen; nach vier Sekunden schiebt er sich durch ('schiebt': Die Welt lässt die Leute zur Seite gehen)
  let fuss = false; if (!(f.um > 0)) for (const [x, y] of um.leute || []) { const rx = x - f.x, ry = y - f.y, l = rx * dx + ry * dy; if (l > 0 && l < (um.weste ? 16 : 11) && Math.abs(-rx * dy + ry * dx) < A.b / 2 + 0.35) { fuss = true; hart ||= !um.weste; vor(l - A.l / 2 - (um.weste ? 1.8 : 0.9), 0, um.weste ? BREMST : NOT); } }
  if (fuss && v0 < 0.3) { const t = f.steht || 0; f.steht = t + dt; for (const h of [0.8, 2.6]) if (t < h && f.steht >= h) aus.push('hupt'); if (f.steht > 4) { f.um = 4; f.steht = 0; aus.push('schiebt'); } } else if (!fuss && v0 > 1.5) f.steht = 0;
  if (f.um > 0) { f.um -= dt; grenze = Math.min(grenze, 1.4); }
  const links = f.an || f.gas && vorne && (vorne.neben || vorne.v < v0 + 1) && !(gegen && f.spur !== 'links');
  if (links && f.spur !== 'links') f.spur = 'links'; else if (f.spur === 'links' && !links) { f.spur = null; aus.push('vorbei'); }
  const quer = f.spur === 'links' ? -RECHTS : RECHTS; f.quer += Math.max(-2.2 * dt, Math.min(2.2 * dt, quer - f.quer));
  // Kreuzung und scharfer Knick: Es ist immer nur einer drin (f.hat). Wer hineinwill, nimmt sie sich, sobald er sonst bremsen müsste; ist sie vergeben, hält er an der Linie. Wollen zwei zugleich, gilt
  // Vorrang nach Klasse, dann rechts vor links. Wer lange genug gewartet hat, darf (sonst stünden vier an vier Armen ewig). Mit Gas fragt keiner: Dann warten die anderen
  const E = f.weg.eng || []; f.hat = (f.hat || []).filter(m => E.includes(m) && f.s < m.s + HALT[m.knoten] + A.l / 2 && !(f.still > 1 && f.s < m.s - HALT[m.knoten] - A.l / 2)); // steht er noch davor, gibt er sie wieder her
  for (const K of E) {
    const r = HALT[K.knoten], d = K.s - f.s - r - A.l / 2; if (f.hat.includes(K) || f.s > K.s + r) continue; if (d > v0 * v0 / (2 * (f.gas ? NOT : BREMST)) + 1.5) break;
    let muss = v0 < 1 && !!f.wegen && !f.gas, kann = false; // hinter einem, der steht, nimmt er sie nicht
    if (!f.gas && !(f.fest > 0)) for (const o of um.andere || []) {
      if (o === f) continue;
      const O = ARTEN[o.art], M = o.weg?.eng?.find(q => q.knoten === K.knoten && o.s < q.s + r + O.l / 2); if (passt(K, M, r)) continue;
      const l = M ? M.s - o.s - r - O.l / 2 : 99, drin = Math.hypot(o.x - KNOTEN[K.knoten][0], o.y - KNOTEN[K.knoten][1]) < r + O.l / 2 - 0.4;
      if (!(o.still > 8) && (drin || (M && o.hat?.includes(M)))) { muss = true; f.wegen ||= o; } else if (l < Math.max(RANG[o.klasse] < RANG[f.klasse] ? SICHT : 6, o.v * o.v / (2 * BREMST) + 3) && !(o.v < 0.2 && l > 1) && vorrang(f, o)) kann = true;
    }
    if (muss || (kann && f.wartet < GEDULD + (f.nr || 0) % 5 * 0.4)) { vor(d); if (v0 < 0.3) f.wartet += dt; break; }
    f.wartet = f.still = 0; f.hat.push(K);
  }
  // Aus der Bucht oder zum Wenden quer über den Gang: erst, wenn keiner angefahren kommt
  if (f.lage && f.s < 0.3 && v0 < 1 && !f.gas && Math.hypot(...f.ab) > 0.6 && (um.andere || []).some(o => { const ox = f.x - o.x, oy = f.y - o.y, l = ox * Math.cos(o.w) + oy * Math.sin(o.w); return o !== f && o.v > 0.5 && l > -2 && l < 4 + o.v * 2.2 && Math.abs(ox * Math.sin(o.w) - oy * Math.cos(o.w)) < 3; })) { grenze = 0; f.wartet += dt; }
  if (f.bremse) { grenze = 0; hart = true; }
  if (v0 > grenze) { const a = hart || v0 * v0 - grenze * grenze > 2 * BREMST * 1.5 ? NOT : BREMST * 1.15; f.v = Math.max(grenze, v0 - a * dt); if (a === NOT && v0 > 2.5) aus.push('quietscht'); }
  else f.v = Math.min(grenze, v0 + AN * dt);
  f.still = f.v < 0.1 ? (f.still || 0) + dt : 0;
  const s0 = f.s; f.s = Math.min(f.weg.len, f.s + f.v * dt); Object.assign(f, setz(f));
  for (const m of f.weg.marken) if (m.art === 'zugang' && m.s > s0 && m.s <= f.s && f.v > feld(16)) aus.push({ schritt: m.name });
  if (f.weg.len - f.s < 0.15) { f.v = 0; aus.push('da'); }
  return aus;
}
// Berühren sich zwei Fahrzeuge? Zwei gedrehte Rechtecke: Sie tun es nicht, sobald eine ihrer vier Achsen sie trennt
export function beruehrt(f, o, luft = -0.15) {
  const A = ARTEN[f.art], O = ARTEN[o.art], rx = o.x - f.x, ry = o.y - f.y, c = Math.abs(Math.cos(o.w - f.w)), s = Math.abs(Math.sin(o.w - f.w));
  const frei = (w, P, Q) => Math.abs(rx * Math.cos(w) + ry * Math.sin(w)) >= (P.l + Q.l * c + Q.b * s) / 2 + luft || Math.abs(ry * Math.cos(w) - rx * Math.sin(w)) >= (P.b + Q.b * c + Q.l * s) / 2 + luft;
  return !frei(f.w, A, O) && !frei(o.w, O, A);
}
/** So lang wird die Spur einer Vollbremsung aus v (Felder) */
export const bremsweg = v => v * v / (2 * NOT);
