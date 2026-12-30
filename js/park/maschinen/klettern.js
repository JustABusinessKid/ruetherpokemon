// Paket „maschinen“, Mini-Fabrik: die Kletterfabrik. Das Netz hinauf, über Decks und Hängebrücken, eine der drei Rutschen hinunter. Die ganze Gruppe klettert hintereinander,
// ihre Gesichter gehen dabei über die gemalten Türme (die Deckschicht der Karte läge sonst darüber). Solange der Hof offen hat, turnen drei Kinder nach der Uhr mit.
import * as F from '../../ibiza/figuren.js';
import { gilt } from '../../ibiza/kern.js';
import { M, finde, wirke } from './hilfe.js';
import { offen } from './takt.js';

const T = 32, TEMPO = { netz: 1.1, deck: 2.2, bruecke: 1.5, rutsche: 4.6 }, ABSTAND = 0.9; // Felder je Sekunde; Sekunden zwischen zweien aus der Gruppe
const HOCH = [[199.9, 349.3], [201.8, 346.4, 'netz'], [202.3, 347.4, 'deck'], [202.3, 349.6, 'deck']];
// w: Wegpunkte [x, y, Art bis hierher] auf den gezeichneten Türmen; ziel, reihe: wo der Erste landet und wohin sich die anderen daneben stellen, immer neben den Gleisen der Loren
export const RUTSCHEN = {
  messing: { name: 'Messingrutsche', art: 'kurz', w: [...HOCH, [205.7, 349.6, 'deck'], [205.8, 347.2, 'deck'], [211.4, 348, 'rutsche']], ziel: [210.6, 349.1], reihe: [-0.7, 0], unten: 'Kurz, aber gründlich.' },
  rot: { name: 'Rote Rutsche', art: 'steil', w: [...HOCH, [205.9, 349.4, 'deck'], [208.8, 350.6, 'bruecke'], [208.5, 353.6, 'deck'], [210.5, 353.9, 'deck'], [211.5, 358.6, 'rutsche']], ziel: [211.5, 359.6], reihe: [0, 0.7], unten: 'Steil genug, dass man oben noch überlegt und unten schon fertig ist.' },
  blau: { name: 'Blaue Rutsche', art: 'lang', w: [...HOCH, [202.7, 350.2, 'deck'], [202.2, 351.6, 'bruecke'], [202.2, 355.4, 'deck'], [204, 354.9, 'deck'], [208.5, 359.4, 'rutsche']], ziel: [207.3, 359.4], reihe: [-0.7, 0], unten: 'Unten steht man auf und tut, als wäre nichts gewesen.' },
};
for (const R of Object.values(RUTSCHEN)) { let t = 0; R.t = R.w.map(([x, y, art], i) => (i ? (t += Math.hypot(x - R.w[i - 1][0], y - R.w[i - 1][1]) / TEMPO[art]) : 0)); R.dauer = t; }
export function bei(R, t) { let i = 1; while (i < R.w.length - 1 && t > R.t[i]) i++; const [ax, ay] = R.w[i - 1], [bx, by, art] = R.w[i], k = Math.max(0, Math.min(1, (t - R.t[i - 1]) / (R.t[i] - R.t[i - 1]))); return { x: ax + (bx - ax) * k, y: ay + (by - ay) * k, art, dx: bx - ax }; }

const glatt = k => gilt({ wetter: ['regen', 'schnee'] }, k);
export let lauf = null; // { r, wer: [ids], hin, seit, t, ab } · nicht gespeichert: Wer neu lädt, steht unten
export const los = (k, r) => { lauf = { r, wer: null, hin: true, seit: 0, t: 0, nass: glatt(k) }; };
function fertig(c) {
  const { r, nass } = lauf, R = RUTSCHEN[r], k = c.kx(), alle = Object.keys(RUTSCHEN), war = alle.every(x => k.s.flags[M(`rutsche-${x}`)]); lauf = null;
  wirke([{ wirkung: { flag: M(`rutsche-${r}`), laune: 4, zaehle: M('gerutscht'), ton: 'win', ...(nass && { nass: 50 }), effekt: nass ? { art: 'spritzt', gruppe: true, n: 10 } : { art: 'steigt', was: 'stern', gruppe: true, n: 4 } } }, { wirkung: finde('rutsche') }], k);
  const voll = !war && alle.every(x => k.s.flags[M(`rutsche-${x}`)]); if (voll) wirke([{ wirkung: finde('rutschen') }], k); if (voll) wirke({ laune: 6, tagebuch: 'Mini-Fabrik: alle drei Rutschen gerutscht. Ein Kind hat uns die Hand gegeben.' }, k);
  c.sag?.(nass ? 'Rekordzeit. Hose hin.' : voll ? 'Alle drei Rutschen. Ein Kind gibt euch die Hand: „Ihr dürft wiederkommen.“' : R.unten, 3200); c.fertig?.(k);
}
function schritt(c, dt) {
  if (!lauf || !c.v) return; const R = RUTSCHEN[lauf.r], [fx, fy] = R.w[0], s = Math.min(dt, 100) / 1000; lauf.seit += s;
  if (!lauf.wer) { lauf.wer = c.v.st.units.filter(u => !u.down && Math.hypot(u.x - fx, u.y - fy) < 14).map(u => u.id); c.v.geh?.(Math.floor(fx), Math.floor(fy)); }
  const l = lauf.wer.map(id => c.v.st.units.find(u => u.id === id)).filter(u => u && !u.down); if (!l.length) { lauf = null; return; }
  if (lauf.hin) { if (l.some(u => Math.hypot(u.x - fx, u.y - fy) > 2.4) && lauf.seit < 9) return; lauf.hin = false; lauf.ab = l.map(u => [u.x, u.y]); }
  lauf.t += s; let da = 0; // jetzt: der Erste, ihm folgt die Kamera
  l.forEach((u, i) => {
    const t = lauf.t - i * ABSTAND, [ax, ay] = lauf.ab[i] || [fx, fy]; u.path = [];
    if (t < 0.5) { const k = Math.max(0, t / 0.5); u.x = ax + (fx - ax) * k; u.y = ay + (fy - ay) * k; if (!i) lauf.jetzt = { x: u.x, y: u.y }; return; }
    const q = bei(R, t - 0.5); if (t - 0.5 >= R.dauer) { da++; u.x = R.ziel[0] + R.reihe[0] * i; u.y = R.ziel[1] + R.reihe[1] * i; if (!i) lauf.jetzt = { x: u.x, y: u.y }; return; }
    u.x = q.x; u.y = q.y; if (!i) lauf.jetzt = q;
    if (q.art === 'rutsche' && !(lauf.ruf ||= {})[u.id]) { lauf.ruf[u.id] = 1; c.effekt?.({ art: 'ruft', karte: 'park', at: [q.x, q.y - 0.9], text: ['Huiii!', 'Platz da!', 'Zu schnell! Zu schnell!', 'Noch mal!', 'Bremse?!'][i % 5], ms: 1500 }); }
  });
  if (da === l.length) fertig(c);
}

// Drei Kinder, jedes auf seiner Rutsche, unten kurz verschnaufen und wieder ans Netz; die Stelle folgt allein aus der Uhr
const KINDER = [['messing', 0, '#E0634C'], ['rot', 0.4, '#3FC1B0'], ['blau', 0.7, '#F2C94C']].map(([r, ab, hemd], i) => ({ r, ab, id: M(`klettert-${i}`), seed: 70 + i * 9, def: { id: M('klettert'), look: { hemd, hose: '#30384A', kurz: true } } }));
export const turnt = (L, s) => (!offen(L, s) || L.wetter?.nass ? [] : KINDER.map(G => { const R = RUTSCHEN[G.r], um = R.dauer * 1.25 + 9, t = ((L.ms / 1000 / um + G.ab) % 1) * um - 2, [zx, zy] = R.ziel, r = R.dauer * 1.25; if (t < 0) return { G, x: R.w[0][0] - 0.6, y: R.w[0][1] + 0.2, dx: 1 }; if (t < r) return { G, ...bei(R, t / 1.25), oben: true, geht: true }; return { G, x: zx, y: zy, dx: -1, weg: Math.min(1, (t - r) / 7) }; }));
const nah = v => v.x1 > 196 && v.x0 < 216 && v.y1 > 342 && v.y0 < 364;
const kind = (g, c, q) => { g.globalAlpha = q.weg == null ? 1 : Math.max(0, 1 - q.weg * 1.4); F.male(g, q.G, { haltung: q.geht ? 'geht' : 'steht', geht: q.geht && q.art !== 'rutsche', dx: q.dx, dy: 0, pi: -1, e: { als: q.art === 'rutsche' || q.weg < 0.5 ? { bewegt: 'jubelt' } : {} } }, q.x * T, q.y * T + 8, c.t, c.v, (c.US || 1) * 0.7); g.globalAlpha = 1; };
export const schicht = {
  id: M('klettern'), karten: ['park'], takt: schritt, geht() { lauf = null; },
  blick: (karte, wer) => (karte === 'park' && lauf?.jetzt && lauf.wer.includes(wer) ? { x: lauf.jetzt.x, y: lauf.jetzt.y + 1 } : null),
  figuren(g, c) { if (nah(c.view)) for (const q of turnt(c.L, c.s)) if (!q.oben) kind(g, c, q); },
  kronen(g, c) {
    if (!nah(c.view)) return; for (const q of turnt(c.L, c.s)) if (q.oben) kind(g, c, q);
    if (!lauf || lauf.hin) return;
    for (const id of [...lauf.wer].reverse()) { const u = c.v.st.units.find(q => q.id === id), src = `sprites/${id}.png`; if (!u) continue; const w = Math.sin(c.t / 90 + u.x) * 1.2; c.v.faceFrame(g, c.v.img(src), Math.round(u.x * T), Math.round(u.y * T + w), 27, u.rarity, { src }); }
  },
};

const auf = k => (offen(k.l, k.s) || (k.l.min >= 1080 && k.l.min < 1200)) && !lauf;
const wahl = r => ({ text: k => `${RUTSCHEN[r].name}, die ${RUTSCHEN[r].art}e${k.s.flags[M(`rutsche-${r}`)] ? ' (schon gerutscht)' : ''}`, wirkung: k => los(k, r) });
export default {
  punkte: [{ id: M('rutsche'), karte: 'park', at: [199, 350], name: 'Kletterfabrik', zeichen: 'machen', wenn: auf, rede: [
    { sagt: k => `${glatt(k) ? 'Alles ist nass. Es wird schneller, und ihr werdet nasser.' : 'Ein Kletternetz, drei Türme, zwei Hängebrücken, drei Rutschen.'} Ein Schild: „Von 3 bis 99“. Welche soll es sein?`, wahl: [wahl('messing'), wahl('rot'), wahl('blau'), { text: 'Zu alt dafür' }] }] }],
};
