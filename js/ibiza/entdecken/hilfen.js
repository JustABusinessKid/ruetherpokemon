// Ibiza-Welt, Paket „entdecken“: gemeinsame Helfer der Datendateien (Kennungen, Stellen aus dem Ortsverzeichnis, eigener Teil im Spielstand).
// Kein DOM, kein window. Das Ortsverzeichnis wird nur gelesen.
import { ORTE } from '../orte.gen.js';

export const E = n => `entdecken-${n}`;                       // jede Kennung des Pakets
export const B = n => `ibiza-welt/entdecken/${n}`;            // Bild unter art/
export const KAMERA = E('kamera'), FOTOS = E('fotos'), FUND = E('fund'), TIERE = E('tiere');
export const KITTEL = { tag: 'kittel' };
export const arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
export const und = (...b) => b.filter(Boolean);              // Liste von Bedingungen = alle (ohne Lücken)
export const heuteGetan = key => ({ nicht: { einmal: key } }); // „heute schon geschehen“ (einmal allein heißt: noch nicht)

// Felder aus Stellen des Verzeichnisses: [[x, y], …] für Punkte mit at (wechselt), dazu die Karte des Orts
export const stellenVon = (ort, platz, was = null) => (ORTE[ort]?.spots?.[platz] || []).filter(p => was == null || p[2] === was);
export const felder = (ort, platz, idx = null, was = null) => { const s = stellenVon(ort, platz, was); return (idx || s.map((_, i) => i)).map(i => s[i % s.length]).filter(Boolean).map(p => [Math.floor(p[0]), Math.floor(p[1])]); };
export const karteVon = ort => ORTE[ort]?.map || 'out';
// mehrere Orte derselben Karte zu einer Liste von Feldern: wo('pool-palace', 'schirm', [3, 17], 'pool-palace', 'liege', [40])
export function wo(...a) { const at = []; for (let i = 0; i < a.length; i += 3) at.push(...felder(a[i], a[i + 1], a[i + 2])); return { karte: karteVon(a[0]), at, wechselt: true }; }
// der kleinste Ort des Verzeichnisses, in dem ein Feld liegt
export function ortBei(karte, x, y) {
  let best = null, fl = Infinity;
  for (const [id, O] of Object.entries(ORTE)) { if (O.map !== karte || O.kind === 'zimmer') continue; const [a, b, c, d] = O.rect, f = (c - a + 1) * (d - b + 1); if (x >= a && x < c + 1 && y >= b && y < d + 1 && f < fl) { best = id; fl = f; } }
  return best || (ORTE[karte] ? karte : null);
}
export const ortName = id => ORTE[id]?.name?.split(' · ').pop() || id;

// ---------- eigener Teil im Spielstand (k.s.pakete.entdecken) ----------
// weg: eigene Sachen, die verloren gingen ({ ding: { tag, wo } }) · ziel: Zimmer, in das eine Zimmer-Fundsache gehört ({ ding: nummer })
const KENN = /^[a-z0-9][a-z0-9-]{1,47}$/, gz = (v, a, b) => (Number.isFinite(+v) ? Math.max(a, Math.min(b, Math.floor(+v))) : null);
export function clean(raw) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}, out = { weg: {}, ziel: {} };
  for (const [d, v] of Object.entries(r.weg && typeof r.weg === 'object' && !Array.isArray(r.weg) ? r.weg : {}).slice(0, 12)) { const tag = gz(v?.tag, -1e7, 1e7); if (KENN.test(d) && tag != null && typeof v.wo === 'string' && KENN.test(v.wo)) out.weg[d] = { tag, wo: v.wo }; }
  for (const [d, v] of Object.entries(r.ziel && typeof r.ziel === 'object' && !Array.isArray(r.ziel) ? r.ziel : {}).slice(0, 24)) { const n = gz(v, 2101, 9216); if (KENN.test(d) && n != null) out.ziel[d] = n; }
  return out;
}
export const mein = k => (k.s.pakete.entdecken ||= clean(null));
// Auskünfte, die eine Datei der anderen gibt (fund.js, ecken.js und fotos.js tragen sich ein): spur(k) = wo heute etwas liegt,
// funk(k) = wo das Personal gerade ist, tipp(k, kapitel?) = Hinweis auf ein fehlendes Motiv
export const HINWEISE = { spur: null, funk: null, tipp: null };
// Wache, die nur anspricht (Besitzer fragt, Figur posiert): Sie zählt nicht als „erwischt“. Der Rahmen hat gerade gezählt; das nimmt es zurück.
export const nichtErwischt = k => { for (const m of [k.s.zaehler, k.s.heute.n]) if (m.erwischt > 0) m.erwischt--; };
