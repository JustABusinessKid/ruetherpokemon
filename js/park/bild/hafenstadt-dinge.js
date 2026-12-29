// Park-Welt, Bildschicht „hafenstadt-dinge“: die Funde des Hafenbuchs (../hafenstadt/funde.js), das gefaltete Boot auf dem Kanal und der Blick durchs Fernrohr.
import { gilt } from '../../ibiza/kern.js';
import { sanft } from './leben.js';
import { bogen, stueck, inSicht, punkt, unter } from './hafenstadt.js';
import { KANAL } from '../hafenstadt/fahrrinne.gen.js';
import { FUNDE, FERN, BUCH } from '../hafenstadt/funde.js';
import { truhe } from '../hafenstadt/schatz.js';
import { H } from '../hafenstadt/hilfe.js';

const T = 32, SCHAUT = 6500, Z = { bis: 0, zoom: 0 };
const ALLE = [...FUNDE, truhe];
export const seit = (c, id) => { const t = c.s?.flags?.[H(`t-${id}`)]; return t == null || t > c.L.ms ? Infinity : (c.L.ms - t) / 1000; };
export const papierboot = s => (s < 340 ? punkt(KANAL, 33 + s * 0.55) : null); // die gebastelte Fahrt: von der Kanalbrücke der Ankergasse einmal herum bis ins Becken

export default {
  id: 'hafenstadt-dinge', karten: ['park'],
  takt(c) { if (FERN.neu) { FERN.neu = 0; Z.bis = c.echt + SCHAUT; const v = c.view; Z.zoom = v ? Math.min(1, (v.x1 - v.x0) * (c.v?.zoom || 1) / FERN.breit) : 0; } Z.an = c.echt < Z.bis; },
  blick: karte => (karte === 'park' && Z.an ? { x: FERN.x, y: FERN.y, ...(Z.zoom && { zoom: Z.zoom }) } : null),
  boden(g, c) {
    const v = c.view; if (!v || v.x1 < 128 || v.x0 > 240 || v.y1 < 90 || v.y0 > 250) return;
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
};
