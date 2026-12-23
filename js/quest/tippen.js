// >>> ibiza:missionen  Warum: Treffen und Sehen in der Quest-Ansicht als reine Rechnung (mit Test, ohne DOM). Weit herausgezoomt fing der Kreis
// von 22 px um eine Figur Tipps ab, die zwei Felder daneben lagen; bei „Alle“ mit weit verstreuten Rüthers stand die Kamera in der leeren Mitte.
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

// Trefferfläche in Bildschirmpixeln, f = Pixel je Feld. Liegende behalten den Daumenkreis von 22 px, Objekte auch, solange er nicht über das Nachbarfeld
// hinausreicht (weit herausgezoomt waren 22 px zweieinhalb Felder: dann gut ein Feld, mindestens 12 px). Figuren gelten nur so weit,
// wie sie stehen (0,7 Feld, sehr klein bis 0,85 Feld): Ein Feld daneben ist das Feld. Ab 32 px je Feld (Zoom 1) ist alles wie zuvor. Weit herausgezoomt
// wählt dafür ein Doppeltipp mit dem vollen Daumenkreis (doppelt = true), und wie immer die Gesichter in der Leiste.
export function trefferRadius(art, f, doppelt = false) {
  if (art === 'unit' || art === 'enemy') return Math.max(0.7 * f, doppelt ? 22 : Math.min(8, 0.85 * f));
  if (art === 'obj' || art === 'door') return Math.max(0.6 * f, Math.min(22, Math.max(12, 1.05 * f)));
  return Math.max(22, 0.6 * f);
}
// Kulisse (n: 0) und fertig Benutztes fängt keine Tipps mehr ab: Dort zählt das Feld. Halteschalter (tor) bleiben antippbar.
export const antippbar = (o, D) => !D || !!D.tor || (D.n !== 0 && !o.done);
// Endet die Spur (regie.ziel) auf einer Figur, oder steht dort gerade eine, gilt der Tipp auf sie dem Ziel: Früher ging nur ihr Name auf, und keiner lief los
export const amZiel = (st, e) => { const z = st.regie?.ziel; return !!z && z.id == null && dist(e.x, e.y, z.x + 0.5, z.y + 0.5) < 0.8; };
// liste: [{ art, ref, x, y, vor }] in Bildschirmpixeln, vor = Vorrang (px; negativ = Nachrang). Der nächste Treffer oder null.
export function treffer(liste, sx, sy, f, doppelt = false) {
  let best = null;
  for (const q of liste) {
    const d = dist(q.x, q.y, sx, sy), wert = d - (q.vor || 0);
    if (d <= trefferRadius(q.art, f, doppelt) && (!best || wert < best.d)) best = { kind: q.art, ref: q.ref, d: wert };
  }
  return best;
}
// Wohin schaut die Kamera? punkte = gewählte Rüthers { x, y, traegt } in Feldern, hw/hh = halbe Ansicht in Feldern. Wer die schwere Last trägt,
// geht vor. Passen alle ins Bild, gilt ihre Mitte, sonst die Mitte der größten Gruppe.
export function blickpunkt(punkte, hw, hh) {
  const last = punkte.find(p => p.traegt);
  if (last) return { x: last.x, y: last.y };
  const mitte = l => ({ x: l.reduce((s, p) => s + p.x, 0) / l.length, y: l.reduce((s, p) => s + p.y, 0) / l.length });
  const weit = k => Math.max(...punkte.map(p => p[k])) - Math.min(...punkte.map(p => p[k]));
  if (weit('x') <= 1.7 * hw && weit('y') <= 1.7 * hh) return mitte(punkte);
  let best = [];
  for (const p of punkte) { const nah = punkte.filter(q => dist(p.x, p.y, q.x, q.y) <= Math.min(hw, hh) * 0.8); if (nah.length > best.length) best = nah; }
  return mitte(best);
}
// Punkt außerhalb des Bilds → Stelle am Rand und Richtung, null = im Bild. oben = Höhe, die Knöpfe oben frei halten
export function amRand(x, y, vw, vh, r = 26) {
  if (x >= 0 && y >= 0 && x <= vw && y <= vh) return null;
  const cx = vw / 2, cy = vh / 2, dx = x - cx, dy = y - cy, k = Math.min((cx - r) / Math.max(1e-6, Math.abs(dx)), (cy - r) / Math.max(1e-6, Math.abs(dy)));
  const X = cx + dx * k, Y = cy + dy * k;
  return { x: X, y: X > vw - 90 && Y < 170 ? 170 : Y, w: Math.atan2(dy, dx) }; // rechts oben liegen Zoom und „Karte“: Dort war der Pfeil verdeckt
}
// <<<
