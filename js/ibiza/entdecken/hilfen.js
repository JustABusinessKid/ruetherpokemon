// Ibiza-Welt, Paket „entdecken“: gemeinsame Helfer der Datendateien (Kennungen, Stellen aus dem Ortsverzeichnis, eigener Teil im Spielstand).
// Kein DOM, kein window. Ortsverzeichnis und Karten werden nur gelesen.
import { ORTE } from '../orte.gen.js';
import { gitter } from '../figuren.js';
import AUSSEN, { INTERIORS } from '../../quest/ibiza.js';
import { KARTEN as ZUSATZKARTEN } from '../../quest/karten/index.js'; // Rahmen (Zusatzkarten): erreichbar() kennt auch Stadt, Dach, Tunnel, Meer

export const E = n => `entdecken-${n}`;                       // jede Kennung des Pakets
export const B = n => `ibiza-welt/entdecken/${n}`;            // Bild unter art/
export const KAMERA = E('kamera'), TELE = E('tele'), FOTOS = E('fotos'), FUND = E('fund'), TIERE = E('tiere'), KARTE = E('karte');
export const VERMERK = E('vermerk'), GEDULDET = E('geduldet'), HAUSVERBOT = E('hausverbot'), ABGELENKT = E('abgelenkt'), SCHLUESSEL = E('f-generalschluessel');
export const SARDINE = E('sardine'), BROT = E('brotrest'), FEIGE = E('feige'), STRAUSS = E('strauss');
export const KITTEL = { tag: 'kittel' };
export const und = (...b) => b.flat().filter(Boolean);              // Liste von Bedingungen = alle (ohne Lücken)
export const REGEN = { wetter: ['regen', 'flut'] }, SCHOEN = { wetter: 'schoen' };
// Tagesplan mit Ausweichen: Bei Regen und Flut gilt zu jeder Zeit der Ausweich-Eintrag (ohne Angabe: nicht zu sehen; null: kein Ausweichen)
export const plan = (normal, regen = { weg: true }) => (regen === null ? normal : normal.flatMap(e => (e.weg ? [e] : [{ von: e.von, ...regen, wenn: REGEN }, e])));
export const einmalAm = (key, w) => ({ wenn: { einmal: key }, wirkung: { einmal: key, ...w } }); // Eintrag einer Wirkungsliste: nur einmal je Urlaubstag

// ---------- Stellen ----------
export const stellenVon = (ort, platz, was = null) => (ORTE[ort]?.spots?.[platz] || []).filter(p => was == null || p[2] === was);
const felder = (ort, platz, idx) => { const s = stellenVon(ort, platz); return idx.map(i => s[i % s.length]).filter(Boolean).map(p => [Math.floor(p[0]), Math.floor(p[1])]); };
// mehrere Orte derselben Karte zu einer Liste von Feldern: wo('pool-palace', 'schirm', [3, 17], 'pool-palace', 'liege', [40])
export function wo(...a) { const at = []; for (let i = 0; i < a.length; i += 3) at.push(...felder(a[i], a[i + 1], a[i + 2])); return { karte: ORTE[a[0]].map, at, wechselt: true }; }
// der kleinste Ort des Verzeichnisses, in dem ein Feld liegt
export function ortBei(karte, x, y) {
  let best = null, fl = Infinity;
  for (const [id, O] of Object.entries(ORTE)) { if (O.map !== karte) continue; const [a, b, c, d] = O.rect, f = (c - a + 1) * (d - b + 1); if (x >= a && x < c + 1 && y >= b && y < d + 1 && f < fl) { best = id; fl = f; } }
  return best || (ORTE[karte] ? karte : null);
}
export const ortName = id => ORTE[id]?.name?.split(' · ').pop() || id;

// Zu Fuß erreichbare Felder einer Karte (von einer Tür aus geflutet), Türen selbst ausgenommen: dort liegen die eigenen Punkte
const KARTEN = { out: AUSSEN, ...INTERIORS, ...ZUSATZKARTEN }, netze = new Map(), vergeben = new Set();
export function erreichbar(karte) {
  if (netze.has(karte)) return netze.get(karte);
  const G = gitter(KARTEN[karte]), tuer = KARTEN[karte].legend || {}, start = [];
  if (karte === 'out') start.push([77, 57]); else for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) if (tuer[G.rows[y][x]]?.enter) start.push([x, y]);
  if (!start.length) start.push(KARTEN[karte].layouts[0].gate); // Rahmen (Zusatzkarten): eine Karte ohne Tür beginnt an ihrem Startfeld
  const da = new Uint8Array(G.w * G.h), q = start.slice(0, 1);
  for (const [x, y] of q) da[y * G.w + x] = 1;
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (G.frei(a, b) && !da[b * G.w + a]) { da[b * G.w + a] = 1; q.push([a, b]); } } }
  const N = { G, frei: (x, y) => G.frei(x, y) && da[y * G.w + x] === 1 && !tuer[G.rows[y][x]] };
  netze.set(karte, N);
  return N;
}
// neben(ort, platz, i, was): freies, erreichbares Feld neben der Stelle (ohne platz: möglichst mitten im Ort), das noch kein anderer
// Punkt dieses Pakets hat → { karte, at }. So liegt nie ein eigener Punkt genau auf der Stelle eines anderen Pakets.
export function neben(ort, platz = null, i = 0, was = null) {
  const O = ORTE[ort], N = erreichbar(O.map), s = platz ? stellenVon(ort, platz, was)[i] : [(O.rect[0] + O.rect[2] + 1) / 2, (O.rect[1] + O.rect[3] + 1) / 2];
  if (!s) throw new Error(`entdecken: ${ort} hat keine Stelle ${platz} ${was ?? ''} Nr. ${i}`);
  const kand = [], r = platz ? 7 : Math.max(O.rect[2] - O.rect[0], O.rect[3] - O.rect[1]);
  for (let y = Math.floor(s[1]) - r; y <= s[1] + r; y++) for (let x = Math.floor(s[0]) - r; x <= s[0] + r; x++)
    if (N.frei(x, y) && !vergeben.has(`${O.map}:${x},${y}`)) kand.push([x, y, Math.hypot(x + 0.5 - s[0], y + 0.5 - s[1])]);
  kand.sort((a, b) => a[2] - b[2]);
  const drin = kand.filter(([x, y]) => x >= O.rect[0] && x <= O.rect[2] && y >= O.rect[1] && y <= O.rect[3]); // sonst (Becken ohne Rand) das nächste Feld daneben
  const f = drin.find(k => ortBei(O.map, k[0], k[1]) === ort) || drin[0] || kand[0];
  if (!f) throw new Error(`entdecken: ${ort} hat kein freies Feld`);
  vergeben.add(`${O.map}:${f[0]},${f[1]}`);
  return { karte: O.map, at: [f[0], f[1]], zu: ort }; // zu: zu welchem Ort der Punkt gehört (für die Zählung im Test)
}

// ---------- eigener Teil im Spielstand (k.s.pakete.entdecken) ----------
// fort: wer an der Rezeption sitzt (rezeption.js) · weg: eigene Sachen, die verloren gingen ({ ding: { tag, wo } }) · ziel: Zimmer, in das eine Zimmer-Fundsache gehört ({ ding: nummer })
const KENN = /^[a-z0-9][a-z0-9-]{1,47}$/, gz = (v, a, b) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, Math.floor(v))) : null);
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
export function clean(raw) {
  const r = obj(raw), out = { weg: {}, ziel: {} };
  for (const [wer, f] of Object.entries(obj(r.fort)).slice(0, 8)) if (KENN.test(wer) && gz(f?.tag, -1e7, 1e7) != null && Number.isFinite(f.bis) && ORTE[f.wo]) (out.fort ||= {})[wer] = { tag: gz(f.tag, -1e7, 1e7), bis: f.bis, wo: f.wo };
  for (const [d, v] of Object.entries(obj(r.weg)).slice(0, 12)) { const tag = gz(v?.tag, -1e7, 1e7); if (KENN.test(d) && tag != null && typeof v.wo === 'string' && KENN.test(v.wo)) out.weg[d] = { tag, wo: v.wo === 'strand' ? 'bar' : v.wo }; } // strand: Hüte, die bis zum 28.12.2026 der Wind vom Boot nahm; jemand hat sie an die Poolbar gelegt
  for (const [d, v] of Object.entries(obj(r.ziel)).slice(0, 24)) { const n = gz(v, 2101, 9999); if (KENN.test(d) && n != null) out.ziel[d] = n; }
  return out;
}
export const mein = k => (k.s.pakete.entdecken ||= clean(null));
// Auskünfte, die eine Datei der anderen gibt (fund.js, ecken.js und fotos.js tragen sich ein): spur(k, wer) = wo heute etwas liegt,
// funk(k) = wo das Personal gerade ist, tipp(k, kapitel?) = Hinweis auf ein fehlendes Motiv
export const HINWEISE = { spur: () => '', funk: () => '', tipp: () => '' };
