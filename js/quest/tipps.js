// Regeln erst, wenn man sie braucht (ohne DOM). Eine Mission mit tipps bekommt ein kurzes Briefing (Geschichte, eine Aufgabe); jede Regel steht im Spiel
// zum ersten Mal da, wenn sie dran ist, einmal je Spieler, und danach jederzeit unter „Pause“. Ohne tipps ändert sich an einer Mission nichts.
//   tipps: [{ id, sagt: 'Text', wann: Auslöser, variante: 'id' (nur dort), an: Stelle (sonst dort, wo der Auslöser war), nurListe: true (steht nur unter „Pause“) }]
// Auslöser, alle genannten müssen gelten: ab: ms Spielzeit · nah: 'ox' (näher als r = 3.5 Felder an einem dieser Objekte, das noch etwas tut) · gegner: 'typ' | [typen]
//   (näher als r = 6) · hand: 'sache' | true (trägt sie) · getan: 'o' (benutzt, n-mal) · ziel: n (Zähler oben) · leiste: 0.2 (mission.meter) · erwischt: n · rest: ms auf der Uhr ·
//   nach: '<tipp>' (frühestens danach) · wenn: st => bool | {x, y} (was sich nur aus dem Zustand der Mission ergibt)
const arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const MITTE = o => ({ x: o.x + 0.5, y: o.y + 0.5 });
export const tippsVon = st => (st.mission.tipps || []).filter(t => !t.variante || arr(t.variante).includes(st.variantId));
// → Stelle { x, y } | true (gilt, ohne eigene Stelle) | null
export function trifft(st, w = {}, gesehen = null) {
  const us = st.units.filter(u => !u.down);
  let ort = true;
  const nahe = (l, r) => { let best = null; for (const u of us) for (const q of l) { const d = Math.hypot(u.x - q.x, u.y - q.y); if (d <= r && (!best || d < best.d)) best = { d, x: q.x, y: q.y }; } return best && { x: best.x, y: best.y }; };
  if (w.ab != null && st.time < w.ab) return null;
  if (w.nach && !gesehen?.has(w.nach)) return null;
  if (w.ziel != null && st.objective.done < w.ziel) return null;
  if (w.leiste != null && !(st.meter >= w.leiste)) return null;
  if (w.erwischt != null && st.caught < w.erwischt) return null;
  if (w.rest != null && !(st.timeLimit != null && st.timeLimit - st.time <= w.rest)) return null;
  if (w.hand) { const u = us.find(q => q.thing && (w.hand === true || arr(w.hand).includes(q.thing))); if (!u) return null; ort = { x: u.x, y: u.y }; }
  if (w.getan) { const o = st.objs.find(q => w.getan.includes(q.ch) && (q.count || 0) >= (w.n ?? 1)); if (!o) return null; ort = MITTE(o); }
  if (w.nah) { const p = nahe(st.objs.filter(o => o.ch && w.nah.includes(o.ch) && !o.done).map(MITTE), w.r ?? 3.5); if (!p) return null; ort = p; }
  if (w.gegner) { const p = nahe(st.enemies.filter(e => arr(w.gegner).includes(e.type) && !e.gone && e.state !== 'ko'), w.r ?? 6); if (!p) return null; ort = p; }
  if (w.wenn) { const x = w.wenn(st); if (!x) return null; if (x.x != null) ort = { x: x.x, y: x.y }; }
  return ort;
}
// Die nächste Regel, die jetzt dran ist: { tipp, ort } | null
export function faellig(st, gesehen) {
  for (const t of tippsVon(st)) if (!t.nurListe && !gesehen.has(t.id)) { const o = trifft(st, t.wann, gesehen); if (o) return { tipp: t, ort: t.an ? { x: t.an[0] + 0.5, y: t.an[1] + 0.5 } : o === true ? null : o }; }
  return null;
}
export const lesezeit = t => Math.max(4500, Math.min(10_000, 1500 + t.length * 60)); // so lange bleibt eine Regel stehen (ms)
