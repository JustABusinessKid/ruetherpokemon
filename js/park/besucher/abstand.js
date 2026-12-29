// Park-Welt, Paket „besucher“: Abstand. Wer steht, steht für sich: Dreimal in der Sekunde wird nachgesehen, ob zwei Grüppchen, eine Schlange und eine Figur (Personal, Posten, Bekannte …)
// auf denselben Fleck geraten sind. Vorrang hat, wer bleiben muss: Figuren und die Gruppe des Spielers, wer gerade redet oder sitzt, die Schlangen, dann das ältere Grüppchen. Die anderen treten zur Seite.
// Ohne DOM; geprüft in test/park/leute-abstand.test.mjs
import { kreis } from './menge.js';

export const ENG = 0.64;
const zellen = new Map(), key = (x, y) => (Math.floor(x) << 12) | Math.floor(y);
const lege = (x, y, fig = false) => { const k = key(x, y), l = zellen.get(k); if (l) l.push(x, y, fig); else zellen.set(k, [x, y, fig]); };
/** Steht im Umkreis r schon jemand (nurFig: eine Figur oder einer aus der Gruppe)? */
export function eng(x, y, r = ENG, nurFig = false) {
  const X = Math.floor(x), Y = Math.floor(y);
  for (let j = Y - 1; j <= Y + 1; j++) for (let i = X - 1; i <= X + 1; i++) { const l = zellen.get((i << 12) | j); if (l) for (let q = 0; q < l.length; q += 3) if ((!nurFig || l[q + 2]) && Math.abs(l[q] - x) < r && Math.hypot(l[q] - x, l[q + 1] - y) < r) return true; }
  return false;
}
const passt = (g, mx, my, frei) => g.koepfe.every((k, i) => { const [x, y] = kreis(g, i, mx, my); return !eng(x, y) && (!frei || frei(x, y)); });
const legeGruppe = g => { for (const k of g.koepfe) lege(k.x, k.y); };

/**
 * figuren: [{ x, y }], die im Bild stehen oder sitzen · einheiten: die Gruppe des Spielers · frei(x, y) · sofort: gleich hinstellen statt hingehen (neues Bild) · raus(g): Hier ist kein Platz mehr, die Gruppe geht weiter
 */
export function ordne(M, figuren, einheiten, frei, sofort, raus) {
  zellen.clear(); for (const p of figuren) lege(p.x, p.y, true); for (const u of einheiten || []) if (!u.path?.length) lege(u.x, u.y, true);
  const steht = [];
  for (const g of M.gruppen) {
    if (g.z === 'weg' || !g.koepfe.length) continue;
    if (g.z === 'sitzt') { if (!g.fest && g.koepfe.some(k => eng(k.sitz[0], k.sitz[1], 0.45, true))) raus(g); else for (const k of g.koepfe) lege(k.sitz[0], k.sitz[1]); }
    else if (g.halt > M.takt) legeGruppe(g); else if (g.z === 'steht') steht.push(g);
  }
  for (const S of M.schlangen?.values() || M.haus?.reihen || []) { // Wo eine Figur steht, bleibt in der Schlange die Stelle frei
    S.alle ??= S.plaetze; const l = S.alle.filter(p => !eng(p[0], p[1])); S.plaetze = l.length ? l : S.alle.slice(0, 1); S.soll = Math.min(S.soll, S.plaetze.length);
    for (let i = 0; i < S.leute.length; i++) { const p = stelleIn(S, i); lege(p[0], p[1]); if (sofort) { S.leute[i].x = p[0]; S.leute[i].y = p[1]; } }
  }
  steht.sort((a, b) => !!b.fest - !!a.fest || a.nr - b.nr);
  for (const g of steht) {
    if (!passt(g, g.mx, g.my)) {
      let neu = null; for (const hart of [true, false]) for (let r = 0.7; r < 4.3 && !neu; r += 0.7) for (let i = 0; i < 8 && !neu; i++) { const a = g.nr + i * 0.785, x = g.mx + Math.cos(a) * r, y = g.my + Math.sin(a) * r; if (frei(x, y) && frei((x + g.mx) / 2, (y + g.my) / 2) && passt(g, x, y, hart && frei)) neu = [x, y]; }
      if (neu) { [g.mx, g.my] = neu; if (sofort) g.koepfe.forEach((k, i) => { [k.x, k.y] = kreis(g, i, g.mx, g.my, frei); }); } else if (!g.fest) { raus(g); continue; }
    }
    g.koepfe.forEach((k, i) => lege(...kreis(g, i, g.mx, g.my, frei)));
  }
}
/** Stelle des i-ten in einer Schlange. Passt hinten keiner mehr hin, steht er daneben */
export const stelleIn = (S, i) => { const n = S.plaetze.length, p = S.plaetze[Math.min(i, n - 1)], m = i - n + 1; return m > 0 ? [p[0] + ((m - 1) % 3 - 1) * 0.65, p[1] + Math.ceil(m / 3) * 0.65] : p; };
