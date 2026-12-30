// Park-Welt, Bildschicht „hafenstadt-dinge“: die Funde des Hafenbuchs (../hafenstadt/funde.js), die gesuchte Seite des Logbuchs (auch drinnen), das gefaltete Boot auf dem Kanal und der Blick durchs Fernrohr.
import { gilt } from '../../ibiza/kern.js';
import { sanft } from './leben.js';
import { bogen, stueck, inSicht, punkt, unter } from './hafenstadt.js';
import { KANAL } from '../hafenstadt/fahrrinne.gen.js';
import { FUNDE, FERN, BUCH } from '../hafenstadt/funde.js';
import { truhe, SEITEN, LOG } from '../hafenstadt/schatz.js';
import { H } from '../hafenstadt/hilfe.js';

const T = 32, SCHAUT = 6500, ZIEHT = 500, Z = { bis: 0, zoom: 0, z0: 0, an: 0, u: null };
const ALLE = [...FUNDE, truhe];
export const seit = (c, id) => { const t = c.s?.flags?.[H(`t-${id}`)]; return t == null || t > c.L.ms ? Infinity : (c.L.ms - t) / 1000; };
export const papierboot = s => (s < 340 ? punkt(KANAL, 33 + s * 0.55) : null); // die gebastelte Fahrt: von der Kanalbrücke der Ankergasse einmal herum bis ins Becken

// Das Blatt, das gerade gesucht wird: klemmt da, wo die goldene Spur endet, flattert ein wenig und glitzert alle zwei Sekunden
function blatt(g, c) {
  const S = SEITEN[(c.s?.flags?.[LOG] | 0) - 1], v = c.view; if (!S || S.karte !== c.karte || !v || !inSicht(v, ...S.at)) return;
  const im = bogen(c), t = sanft() ? 0 : c.echt, x = S.at[0] + 0.5, y = S.at[1] + 0.9 - (S.hoch || 0); if (!im) return;
  stueck(g, im, 'seite', x, y, { fuss: true, gross: 1.15, dreh: 0.1 * Math.sin(t / 420) }); if (t % 2000 > 420) return;
  g.fillStyle = '#FFF6CC'; for (const [a, b, w, h] of [[-1, -7, 3, 15], [-7, -1, 15, 3]]) g.fillRect(Math.round((x + 0.32) * T) + a, Math.round((y - 0.86) * T) + b, w, h);
}

export default {
  id: 'hafenstadt-dinge', karten: ['park', ...new Set(SEITEN.map(S => S.karte).filter(k => k !== 'park'))],
  takt(c) { // an: 1 = durchs Rohr schauen, 2 = eine halbe Sekunde zurück zur Gruppe, mit dem Ausschnitt von vorher
    if (FERN.neu) { FERN.neu = 0; const v = c.view; if (!Z.an || !Z.z0) Z.z0 = c.v?.zoom || 0; Z.bis = c.echt + SCHAUT; Z.zoom = v ? Math.min(1, (v.x1 - v.x0) * (c.v?.zoom || 1) / FERN.breit) : 0; }
    Z.an = c.echt < Z.bis ? 1 : c.echt < Z.bis + ZIEHT ? 2 : 0; Z.u = c.u;
  },
  blick: karte => (karte !== 'park' || !Z.an || (Z.an === 2 && !Z.u) ? null : Z.an === 1 ? { x: FERN.x, y: FERN.y, ...(Z.zoom && { zoom: Z.zoom }) } : { x: Z.u.x, y: Z.u.y, ...(Z.z0 && { zoom: Z.z0 }) }),
  boden(g, c) {
    blatt(g, c); if (c.karte !== 'park') return;
    const v = c.view; if (!v || v.x1 < 128 || v.x0 > 240 || v.y1 < 90 || v.y0 > 270) return;
    const im = bogen(c); if (!im) return;
    const { L, s } = c, t = sanft() ? 0 : c.echt, a0 = g.globalAlpha;
    const q = seit(c, 'papierboot'), b = papierboot(q); if (b && inSicht(v, b[0], b[1])) { g.save(); unter(g, v); stueck(g, im, 'papierboot', b[0] - Math.sin(b[2]) * 0.6, b[1] + Math.cos(b[2]) * 0.6, { dreh: 0.12 * Math.sin(t / 600), flip: Math.cos(b[2]) < 0 }); g.restore(); }
    for (const F of ALLE) {
      const [x, y] = F.at; if (!inSicht(v, x, y, 14) || !gilt(F.wenn, { l: L, s })) continue;
      F.bild({ g, t, L, s, X: Math.round((x + 0.5) * T), Y: Math.round((y + 0.9) * T), hat: s.alben?.[BUCH]?.[H(`e-${F.id}`)] != null, heute: s.einmal?.[H(F.id)] === L.tag, seit: seit(c, F.id), sag: text => c.blase?.({ x: x + 0.5, y: y - 0.6 }, text),
        mal: (name, dx, dy, o = {}) => { if (inSicht(v, x + dx, y + dy, 3)) stueck(g, im, name, x + 0.5 + dx, y + 0.9 + dy, { ...o, fuss: !o.frei }); } });
    }
    g.globalAlpha = a0;
  },
  kronen(g, c) { // das Rohr: außen schwarz, innen rund, ein Messingring
    const v = c.view; if (Z.an !== 1 || !v) return; const x = FERN.x * T, y = FERN.y * T, r = Math.min(v.x1 - v.x0, v.y1 - v.y0) * T * 0.47;
    g.fillStyle = '#0B0D14'; g.beginPath(); g.rect((v.x0 - 2) * T, (v.y0 - 2) * T, (v.x1 - v.x0 + 4) * T, (v.y1 - v.y0 + 4) * T); g.arc(x, y, r, 0, 7); g.fill('evenodd');
    g.strokeStyle = '#C9A046'; g.lineWidth = r * 0.04; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  },
};
