// Ibiza-Welt, Bildschicht des Pakets „chaos“: was die Katastrophen anrichten, und die beiden Fahrten, die sich selbst bewegen (Sonnenschirm, Tablett). Schnittstelle: ./index.js
// Alles sind kleine Rechtecke und maleDing im Ausschnitt; was wo liegt, wird einmal je Sekunde geholt (jede), nie je Bild.
import { rnd, hashStr, gilt } from '../kern.js';
import { maleDing } from '../figuren.js';
import { flug, lande, INSEL } from '../chaos/sturm.js';
import { fahrt, boot, treibt, TREIB, NASS, WASSER } from '../chaos/flut.js';
import { STELLEN, fund, lage } from '../chaos/strandgut.js';
import { teil } from '../chaos/stand.js';

const H = hashStr('chaos'), INK = '#14332A', LOBBY = 'lobby-palace', FONTAENE = [52, 102], ZAPF = [47, 118], WALL = [48.5, 113], mod = (a, b) => ((a % b) + b) % b;
const LOSE = [['handtuch', '#3FC1B0'], ['stuhl', '#FFFFFF'], ['teller', '#F0D48A'], ['schirm', '#E0634C'], ['zeitung', '#FFFFFF'], ['tuete', '#F2C94C'], ['ball', '#E0634C'], ['handtuch', '#F2A6C0']];
let F = null, R = null, bootAb = 0, jede = { ab: 0 }, bahnen = null;

function frisch(c) {
  const k = c.kx(), an = id => c.L.ereignisse.includes(id), sturm = an('weltlauf-sandsturm') /* beim Gewitter fliegt kein Hausrat */;
  jede = { ab: c.echt + 1000, s: c.s, karte: c.karte, an, sturm, gut: STELLEN.map((_, i) => fund(k, i)), kommt: sturm ? lage(c.L.tag, 'sturm') : [], hut: teil(k).hut, bau: teil(k).bau, nass: gilt(NASS, k), wasser: gilt(WASSER, k) && !c.L.wetter.flut, treibt: gilt(WASSER, k) };
}
const da = c => { if (c.echt >= jede.ab || jede.s !== c.s || jede.karte !== c.karte) frisch(c); return jede; };
const sieht = (v, x, y, r = 1) => x > v.x0 - r && x < v.x1 + r && y > v.y0 - r && y < v.y1 + r;

export default {
  id: 'chaos',
  geht() { F = R = null; jede = { ab: 0 }; },
  takt(c, dt) {
    const drin = c.s.in;
    if (drin === 'chaos-schirm') F = flug(c, dt, F); else if (F) { const f = F; F = null; if (f.zx != null && c.karte === 'out') lande(c, f); } // losgelassen
    if (drin === 'chaos-tablett') R = fahrt(c, dt, R); else if (R) { teil(c).fahrt.bahn = 0; R = null; } // mittendrin abgestiegen: Die Bahn ist vorbei
    if (drin?.startsWith('chaos-boot-') && c.echt >= bootAb) { bootAb = c.echt + 250; boot(c); }
  },
  boden(g, c) {
    const J = da(c), { TILE, view: v, echt: t } = c, B = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x * TILE), Math.round(y * TILE), Math.round(w * TILE), Math.round(h * TILE)); };
    if (c.karte === LOBBY && J.nass) {
      const G = c.W?.N?.G?.[LOBBY];
      if (!G) return;
      if (bahnen?.G !== G) { bahnen = { G, l: [] }; for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) if (G.frei(x, y)) { const a = x; while (x < G.w && G.frei(x, y)) x++; bahnen.l.push([a, y, x - a]); } } // freie Felder zeilenweise am Stück
      for (const [x, y, n] of bahnen.l) {
        if (y < v.y0 - 1 || y > v.y1 + 1) continue;
        if (J.wasser) { g.globalAlpha = 0.5; B('#3F8EF5', x, y, n, 1); }
        g.globalAlpha = 0.75;
        for (let i = 0; i < n; i++) { const z = rnd(x + i, y, H); if (z < 0.22) B('#FFFFFF', x + i + z * 3 + 0.12 * Math.sin(t / 700 + z * 40), y + rnd(y, x + i, H), 0.1 + z, 0.06); }
      }
      g.globalAlpha = 1; return;
    }
    if (c.karte !== 'out') return;
    if (J.an('chaos-zapfhahn') && sieht(v, ...ZAPF, 3)) for (let i = 0; i < 9; i++) { const r = 0.5 + rnd(i, H, 1) * 1.6, a = rnd(i, H, 2) * 6.3; B(i % 3 ? '#F2C94C' : '#FFFBEA', ZAPF[0] + Math.cos(a) * r, ZAPF[1] + 0.8 + Math.sin(a) * r * 0.5, 0.9, 0.25); }
    if (F && c.u) { g.globalAlpha = 0.3; B(INK, c.u.x - 0.45, c.u.y + 0.4 + Math.min(4, F.h) * 0.45, 0.9, 0.3); g.globalAlpha = 1; } // Schatten: je höher, desto weiter weg
    if (c.s.in !== 'chaos-badeinsel' && sieht(v, ...INSEL, 3)) { const [x, y] = [INSEL[0] + 0.5, INSEL[1] + 0.5 + 0.06 * Math.sin(t / 900)]; B(INK, x - 1.6, y - 0.9, 3.2, 1.9); for (let i = 0; i < 5; i++) B(i % 2 ? '#8A5D36' : '#A9772F', x - 1.5, y - 0.8 + i * 0.34, 3, 0.3); }
  },
  figuren(g, c) {
    const J = da(c), { TILE, US, view: v, echt: t } = c, ding = (form, farbe, x, y, u = 3) => maleDing(g, form, farbe, x * TILE, y * TILE, u * US);
    if (c.karte === LOBBY) {
      if (J.treibt) TREIB.forEach((T, i) => { const [x, y] = treibt(T, t); if (sieht(v, x, y) && c.s.einmal[`chaos-angel-${i}`] !== c.L.tag) ding(T[0], T[1], x + 0.5, y + 0.5 + 0.08 * Math.sin(t / 400 + i), 3); });
      if (J.an('chaos-sprinkler')) { g.fillStyle = '#9fd0ea'; const b = v.x1 - v.x0 + 1, h = v.y1 - v.y0 + 1; for (let i = 0; i < 36; i++) g.fillRect(Math.round((v.x0 + rnd(i, H, 3) * b) * TILE), Math.round((v.y0 + mod(rnd(i, H, 4) * h + t / 90, h)) * TILE), 2, 11); }
      if (J.an('chaos-hitze')) { g.fillStyle = '#FFFDF2'; g.globalAlpha = 0.4; for (let i = 0; i < 14; i++) for (let j = 0; j < 5; j++) g.fillRect(Math.round((v.x0 + rnd(i, H, 5) * (v.x1 - v.x0)) * TILE) + j * 8, Math.round((v.y0 + mod(rnd(i, H, 6) * 20 - t / 1500, v.y1 - v.y0 + 1)) * TILE + Math.sin(t / 170 + j + i) * 4), 8, 3); g.globalAlpha = 1; }
      return;
    }
    if (c.karte !== 'out') return;
    J.gut.forEach((f, i) => { const [x, y] = STELLEN[i]; if (f && sieht(v, x, y)) ding(f.form, f.farbe, x + 0.5, y + 0.5); });
    if (J.an('chaos-zug-3') && sieht(v, ...WALL, 6)) for (let i = 0, n = 11 + J.bau * 2; i < n; i++) ding(i % 4 === 3 ? 'schirm' : 'stuhl', i % 4 === 3 ? '#E0634C' : '#FFFFFF', WALL[0] - 2.5 + (i % 6) + (i > 5 ? 0.4 : 0), WALL[1] - Math.floor(i / 6) * 0.7, 4);
  },
  kronen(g, c) {
    if (c.karte !== 'out') return;
    const J = da(c), { TILE, US, view: v, echt: t, L: { wind } } = c, sek = t / 1000;
    if (J.an('chaos-fontaene') && sieht(v, ...FONTAENE, 6)) {
      const [x, y] = FONTAENE; g.fillStyle = '#9fd0ea'; g.globalAlpha = 0.85; g.fillRect(x * TILE - 7, (y - 3.6) * TILE, 14, 3.6 * TILE); g.fillStyle = '#FFFFFF'; g.fillRect(x * TILE - 3, (y - 3.8) * TILE, 5, 3.6 * TILE);
      for (let i = 0; i < 26; i++) { const q = mod(sek * 0.9 + rnd(i, H, 7), 1), a = (rnd(i, H, 8) - 0.5) * 7; g.fillRect(Math.round((x + a * q) * TILE), Math.round((y - 3.8 + 5 * q * q - 1.2 * q) * TILE), 5, 5); }
      g.globalAlpha = 1;
    }
    if (!J.sturm || !wind) return;
    // Was nachher irgendwo liegt, fliegt vorher dort vorbei: dieselben Dinge (lage). Dazu loses Zeug im Ausschnitt
    J.kommt.forEach((f, i) => { if (!f) return; const q = mod(sek / 7 + i * 0.37, 1) - 1, x = STELLEN[i][0] + wind.x * q * 40, y = STELLEN[i][1] + wind.y * q * 40; if (sieht(v, x, y)) maleDing(g, f.form, f.farbe, x * TILE, (y - 1.2 + 0.4 * Math.sin(sek * 5 + i)) * TILE, 3 * US); });
    const bx = v.x1 - v.x0 + 6, by = v.y1 - v.y0 + 6;
    LOSE.forEach(([form, farbe], i) => { const w = 5 + 5 * rnd(i, H, 9), x = v.x0 - 3 + mod(rnd(i, H, 10) * 97 + wind.x * w * sek - v.x0, bx), y = v.y0 - 3 + mod(rnd(i, H, 11) * 89 + wind.y * w * sek - v.y0, by); maleDing(g, form, farbe, x * TILE, (y + 0.3 * Math.sin(sek * 6 + i)) * TILE, 3 * US); });
  },
};
