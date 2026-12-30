// Park-Paket „bahnen“: wer und was an der Strecke lebt (Detailbuch C6, C9, C10), was die Halle beim Eisdrachenflug an die Wände wirft (C12), und wer in den Hallen ansteht.
// Alles gezeichnet; nichts davon steht im Weg. Bewegung kommt aus der Uhr der Bildschicht. leute(karte) ist ohne DOM lesbar (Tests).
import { ortDaten, rnd } from '../../ibiza/kern.js';
import { male as maleFigur } from '../../ibiza/figuren.js';
import { fahrt } from '../sim/bahnen/index.js';
import { lage } from './plan.js';

const T = 32, INK = '#1E2A22', klemm = (v, a = 0, z = 1) => Math.max(a, Math.min(z, v));
const PIRAT = { hemd: '#B03B2B', hose: '#2B3440', hut: 'kappe', kurz: false }, ZOLL = { hemd: '#2F4F8F', hose: '#1F2C44', hut: 'kappe', kurz: false }, SCHMUGGLER = { hemd: '#6A4A2A', hose: '#2B2A28', hut: 'kappe', kurz: false }, MATROSE = { hemd: '#E8E2D0', hose: '#2F4F8F', hut: 'kappe', kurz: false };
// Holzkanonen auf den Dächern und am Ufer der Sturmbucht, wie sie im Bild der Karte stehen: oben: mit Pirat
export const KANONEN = [[122.5, 225.4, 1], [109.8, 221, 1], [138.1, 232.7, 1], [112.4, 235.4, 1], [123.3, 247.7, 1], [146.6, 251.4, 1], [134.4, 259.3, 1], [152.8, 239.2, 1], [121.7, 222.5], [138.9, 226.7], [112.3, 231], [120.3, 238.2], [145.8, 242.7], [111.9, 249.6], [153.2, 246.6], [138.7, 259.7], [120.2, 262]];
export const naechsteKanone = (x, y) => KANONEN.reduce((a, b) => (Math.hypot(b[0] - x, b[1] - y) < Math.hypot(a[0] - x, a[1] - y) ? b : a));
// { x, y: Füße in Feldern, look, bewegt: was sie immer tut, nah: was sie tut, wenn ein Boot vorbeikommt, ruf: was sie dann ruft, r: ab wann nah (Felder), laeuft: pendelt so viele Felder, was: Requisit }
const L = {
  park: [
    ...KANONEN.filter(k => k[2]).map(([x, y]) => ({ x: x - 1.1, y: y + 0.5, look: PIRAT, nah: 'jubelt', ruf: ['Feuer!', 'Wasser marsch!', 'Volltreffer!'], r: 7.5 })),
    { x: 122.3, y: 202.9, look: { ...MATROSE, hand: 'besen' }, bewegt: 'wippt', was: 'hammer', ruf: ['Klopf!'], r: 6 }, { x: 125.1, y: 203, look: { ...SCHMUGGLER, hut: null }, bewegt: 'wippt', was: 'hammer', takt: 1.35 }, { x: 145, y: 206.4, look: { ...MATROSE, hemd: '#3F6FB5' }, bewegt: 'wippt', was: 'hammer', takt: 0.8, ruf: ['Werg, mehr Werg!'], r: 5 },
    { x: 124.8, y: 179.2, look: { hemd: '#E8E2D0', hose: '#2F6F78', hut: 'stroh', kurz: false, hand: 'schild', handFarbe: '#3F6FB5' }, nah: 'winkt', was: 'fische', ruf: ['FRISCHER FISCH!', 'Dorsch! Heringe!', 'Gestern schwamm der noch!'], r: 7 }, { x: 128, y: 180.6, look: { hemd: '#7A4FA0', hose: '#2B3440', hut: null, kurz: false, hand: 'eimer' }, laeuft: 0.8 },
    { x: 154.3, y: 125.3, look: { hemd: '#C8503C', haar: '#C99A4A', hut: null, kurz: false }, nah: 'winkt', was: 'fenster', ruf: ['Ahoi! Du da!', 'Ist er mitgefahren?'], r: 8 },
    { x: 133.2, y: 144.4, look: { hemd: '#2B3440', haar: '#8C8C8C', hut: null, brille: true, kurz: false, hand: 'buch' }, was: 'fenster', feder: true, ruf: ['Stillhalten! Ich zeichne.'], r: 6 },
    { x: 128.4, y: 200.2, look: { ...MATROSE, hand: 'kamera' }, nah: 'jubelt', was: 'fernrohr', ruf: ['DA BLÄST ER!'], r: 7 }, { x: 144.8, y: 208.5, was: 'wal' },
    { x: 206.6, y: 195.4, look: { ...ZOLL, hemd: '#B03B2B', hand: 'ring', handFarbe: '#F2C94C' }, bewegt: 'wippt', was: 'noten', r: 9 }, { x: 207.6, y: 196.2, look: { ...ZOLL, hemd: '#B03B2B', hand: 'eimer', handFarbe: '#E8E2D0' }, bewegt: 'wippt', takt: 1.3 }, { x: 206.4, y: 197, look: { ...ZOLL, hemd: '#B03B2B', hand: 'schirm', handFarbe: '#C99A3A' }, bewegt: 'wippt', takt: 0.8 }, { x: 207.7, y: 197.8, look: { ...ZOLL, hemd: '#B03B2B', hand: 'ring', handFarbe: '#F2C94C' }, bewegt: 'tanzt', ruf: ['Und eins, zwei …'], r: 8 },
  ],
  'park-schmugglergrotte': [
    { x: 10.4, y: 24.2, look: { ...MATROSE, hand: 'lampe' }, nah: 'winkt', r: 5 }, { x: 9.6, y: 28.2, look: { ...SCHMUGGLER, hand: 'lampe' }, ruf: ['Wer da? Ach, ihr.'], r: 5 }, { x: 8.6, y: 33.2, look: SCHMUGGLER, nah: 'winkt', r: 5 },
    { x: 8.4, y: 38.2, look: { ...SCHMUGGLER, hand: 'krug' }, bewegt: 'tanzt', was: 'noten', ruf: ['Hol ho, ein Fass voll Rum'], r: 8 }, { x: 11.2, y: 39.9, look: { ...SCHMUGGLER, hemd: '#2F6B4F', hand: 'krug' }, bewegt: 'tanzt', takt: 0.9 }, { x: 18.5, y: 37.2, look: { ...SCHMUGGLER, hemd: '#7A4FA0' }, bewegt: 'tanzt', was: 'noten', takt: 1.1, ruf: ['… zwei Fass voll Rum!'], r: 7 }, { x: 11.5, y: 44, look: { ...SCHMUGGLER, hemd: '#C99A3A', hand: 'koffer', handFarbe: '#B03B2B' }, bewegt: 'wippt', was: 'noten' },
    { x: 26, y: 44.3, look: { ...SCHMUGGLER, hand: 'brief' }, nah: 'jubelt', ruf: ['Du hast ein Ass im Stiefel!'], r: 7 }, { x: 28, y: 44.4, look: { ...SCHMUGGLER, hemd: '#2F6F78', hand: 'brief' }, nah: 'jubelt', dx: -1 }, { x: 29.7, y: 44.8, look: { ...SCHMUGGLER, hemd: '#4A4A50' }, nah: 'winkt', dx: -1, ruf: ['Psst. Da liegt er.'], r: 5 },
    { x: 34.7, y: 30.2, look: ZOLL, nah: 'jubelt', ruf: ['ZOLL! Keiner rührt sich!'], r: 8 }, { x: 35.8, y: 30.4, look: { ...ZOLL, hand: 'lampe' }, nah: 'winkt' }, { x: 33.8, y: 31.4, look: { ...ZOLL, hand: 'lampe' }, laeuft: 0.7 }, { x: 41.7, y: 31.2, look: { ...SCHMUGGLER, hand: 'tasche', handFarbe: '#F2C94C' }, laeuft: 1.6, eilig: true, ruf: ['Ich wohne hier nur!'], r: 6 },
    { x: 39.7, y: 9.8, look: PIRAT, nah: 'jubelt', ruf: ['Breitseite!'], r: 9 }, { x: 41.4, y: 9.9, look: SCHMUGGLER, nah: 'winkt' }, { x: 43.3, y: 9.8, look: { ...PIRAT, hemd: '#7A4FA0' }, nah: 'jubelt' }, { x: 43.5, y: 14.4, look: ZOLL, nah: 'jubelt', ruf: ['Im Namen des Zolls!'], r: 9 }, { x: 44.1, y: 15.4, look: { ...ZOLL, hand: 'lampe' }, nah: 'winkt' },
  ],
};
for (const [karte, l] of Object.entries(L)) l.forEach((q, i) => { q.fig = q.look && { id: `bahnen-kulisse-${karte}#${i}`, def: { id: 'bahnen-kulisse', look: q.look }, seed: 60 + i * 37 }; });
export const leute = karte => L[karte] || [];

const R = (g, f, x, y, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const VORN = { // Requisit vor der Figur; n: Boot in der Nähe
  hammer(g, x, y, t, q) { const s = Math.sin(t / 170 * (q.takt || 1)), o = s > 0.3 ? -9 : 0; R(g, '#8A5D36', x + 8, y - 17 + o, 3, 12); R(g, '#5A6068', x + 5, y - 20 + o, 9, 5); if (s < -0.85) { R(g, '#FFF0B0', x + 14, y - 4, 3, 2); R(g, '#FFF0B0', x + 4, y - 3, 2, 2); } },
  fische(g, x, y) { R(g, INK, x - 34, y - 8, 28, 13); R(g, '#8A5D36', x - 33, y - 7, 26, 11); R(g, '#DDEFF8', x - 31, y - 6, 22, 7); for (let i = 0; i < 4; i++) { R(g, i % 2 ? '#7F9AA8' : '#A9BCC8', x - 30 + i * 5.4, y - 5 + (i % 2) * 2, 5, 2); R(g, INK, x - 26 + i * 5.4, y - 5 + (i % 2) * 2, 1, 1); } },
  fernrohr(g, x, y, t, q, n) { const h = n ? -4 : 0; R(g, INK, x + 5, y - 24 + h, 17, 6); R(g, '#C99A3A', x + 6, y - 23 + h, 9, 4); R(g, '#F0CF7A', x + 15, y - 24 + h, 6, 5); },
  noten(g, x, y, t, q) { for (let i = 0; i < 3; i++) { const k = (t / 2200 + i / 3 + (q.takt || 1) * 0.37) % 1; g.globalAlpha = 1 - k; const X = x + 10 + Math.sin(k * 9 + i) * 7, Y = y - 34 - k * 34; R(g, INK, X - 1, Y - 1, 6, 5); R(g, '#FFF4C8', X, Y, 4, 3); R(g, '#FFF4C8', X + 3, Y - 8, 2, 9); if (i % 2) R(g, '#FFF4C8', X + 3, Y - 8, 6, 2); } g.globalAlpha = 1; },
};
const HINTEN = {
  fenster(g, x, y) { R(g, INK, x - 17, y - 36, 34, 31); R(g, '#8A5D36', x - 16, y - 35, 32, 29); R(g, '#FFDF8A', x - 13, y - 32, 26, 23); R(g, '#FFF4C8', x - 13, y - 32, 26, 5); },
};
const sims = (g, x, y, q, t) => { R(g, INK, x - 20, y - 10, 40, 9); R(g, '#B9854E', x - 19, y - 9, 38, 7); R(g, '#D9A86A', x - 19, y - 9, 38, 2); for (const s of [-15, 9]) { R(g, '#3F8F5A', x + s, y - 13, 7, 4); R(g, '#E85C4A', x + s + 1, y - 14, 2, 2); R(g, '#F2C94C', x + s + 4, y - 14, 2, 2); } if (q.feder) { const a = Math.sin(t / 220) * 5; R(g, '#FFFFFF', x + 4 + a, y - 17, 9, 6); R(g, INK, x + 5 + a, y - 11, 2, 3); } };
function wal(g, x, y, t, p) { // Rücken, Fontäne, Fluke; p: 0..1 vom Auftauchen bis weg
  const h = p < 0.12 ? p / 0.12 : p < 0.5 ? 1 : p < 0.62 ? 1 - (p - 0.5) / 0.12 : 0; if (h <= 0) return;
  const l = 74, H = Math.round(20 * h); g.globalAlpha = 0.75; for (let i = 0; i < 9; i++) R(g, '#DDF3F6', x - 46 + i * 11 + Math.sin(t / 300 + i) * 2, y + 6 + (i % 3), 7, 2); g.globalAlpha = 1;
  for (let i = -l / 2; i < l / 2; i += 2) { const d = Math.round(H * Math.sqrt(1 - (i / (l / 2)) ** 2)); if (d < 1) continue; R(g, INK, x + i, y + 5 - d, 2, 2); R(g, '#2F5468', x + i, y + 7 - d, 2, d); R(g, '#4F7F96', x + i, y + 7 - d, 2, Math.min(4, d)); }
  if (p > 0.16 && p < 0.42) { const k = (p - 0.16) / 0.26, f = Math.sin(k * Math.PI) * 44; for (let i = 0; i < 16; i++) { const q = (t / 700 + i / 16) % 1, s = (i % 2 ? 1 : -1) * q * (6 + (i % 5) * 3); g.globalAlpha = 1 - q * 0.7; R(g, i % 3 ? '#FFFFFF' : '#BFE6F2', x - 20 + s, y - 12 - Math.sin(q * 2.6) * f, 4, 4); } g.globalAlpha = 1; }
  if (p > 0.42 && p < 0.62) { const k = Math.sin((p - 0.42) / 0.2 * Math.PI) * 26; R(g, INK, x + 34, y + 4 - k, 6, k + 2); R(g, '#2F5468', x + 35, y + 5 - k, 4, k); for (const s of [-1, 1]) { R(g, INK, x + 37 + s * 9 - 9, y - k - 1, 18, 7); R(g, '#4F7F96', x + 37 + s * 9 - 8, y - k, 16, 4); } }
}
let rufe = new Map();
// boote: [{ x, y, eigen }] der Karte · api: { img, faceFrame } · label(x, y, text)
export function maleLeute(g, karte, view, t, boote, api, label) {
  for (const [i, q] of leute(karte).entries()) {
    if (q.x < view.x0 - 2 || q.x > view.x1 + 2 || q.y < view.y0 - 2 || q.y > view.y1 + 3) continue;
    const b = q.r || q.nah ? boote.reduce((a, w) => { const d = Math.hypot(w.x - q.x, w.y - q.y); return d < a.d ? { d, w } : a; }, { d: 1e9 }) : { d: 1e9 }, n = b.d < (q.r || 7), x = q.x * T, y = q.y * T;
    if (q.was === 'wal') { const ich = boote.find(w => w.eigen && Math.hypot(w.x - q.x, w.y - q.y) < 11); if (!ich) q.ab = null; else q.ab ??= t; if (ich || !boote.some(w => Math.hypot(w.x - q.x, w.y - q.y) < 3.4)) wal(g, x, y, t, ich ? Math.min(1, (t - q.ab) / 8000) : (t / 14000) % 1); continue; } // kommt ein Boot mit euch, taucht er sofort auf
    const w = q.laeuft ? Math.sin(t / (q.eilig ? 500 : 1700) + i) : 0, dx = q.laeuft ? Math.cos(t / (q.eilig ? 500 : 1700) + i) : n ? b.w.x - q.x : q.dx || (i % 2 ? 1 : -1), bewegt = n && q.nah ? q.nah : q.bewegt;
    HINTEN[q.was]?.(g, x, y);
    maleFigur(g, q.fig, { haltung: 'steht', geht: !!q.laeuft, dx, dy: 0, pi: -1, e: { als: bewegt ? { bewegt } : {} } }, x + w * (q.laeuft || 0) * T, y, t * (q.takt || 1), api, 1);
    if (q.was === 'fenster') sims(g, x, y, q, t); else VORN[q.was]?.(g, x, y, t, q, n);
    if (q.ruf && n && b.w.eigen) { const s = Math.floor(t / 3600); if (rnd(s, i, 4) < 0.62) label(x, y - (q.was === 'fenster' ? 44 : 38), q.ruf[Math.floor(rnd(s, i) * q.ruf.length)]); }
  }
}

// ---------- Messlatten: Neun Bahnen haben eine Mindestgröße, und an jeder wird gerade ein Kind gemessen ----------
// [x, y: Fuß des Pfostens in Feldern, 1: Pfosten steht schon im gebackenen Bild]. Alle zwölf Sekunden stellt sich das nächste darunter
export const LATTEN = { dive: [13.3, 33.1], mlc: [11.6, 9.8], inka: [18.5, 3.5], familie: [8, 7.4], wildwasser: [38, 39.3], turm: [4.5, 11.9, 1], rafting: [1.5, 9.9, 1], flug: [15.5, 38.9, 1], eis: [6.5, 81.9, 1] };
const KIND = new Map(), PASST = ['Passt!', 'Passt. Genau.', 'Du darfst.'], ZU_KLEIN = ['Nächstes Jahr!', 'Zehenspitzen zählen nicht.', 'Die Mütze zählt nicht.', 'Noch zweimal schlafen. Oder dreihundertmal.'], hoehe = cm => cm * 0.17; // eine Figur mit 175 cm ist 30 Punkte hoch
/** Wer gerade unter der Latte der Bahn x steht: { nr, cm, passt, q: 0..1 durch die zwölf Sekunden } */
export const gemessen = (x, ab, t) => { const z = t / 12_000 + x.length * 0.37, nr = Math.floor(z), cm = Math.round(ab - 13 + rnd(nr, x.charCodeAt(0), ab) * 24); return { nr, cm, passt: cm >= ab, q: z - nr }; };
export function maleLatte(g, x, ab, view, t, api, label) {
  const [fx, fy, steht] = LATTEN[x]; if (fx < view.x0 - 2 || fx > view.x1 + 2 || fy < view.y0 - 1 || fy > view.y1 + 3) return;
  const X = Math.round(fx * T), Y = Math.round(fy * T), h = Math.round(hoehe(ab));
  if (!steht) { R(g, 'rgba(11,16,22,0.35)', X - 7, Y - 3, 15, 5); R(g, INK, X - 4, Y - 40, 8, 40); for (let i = 0; i < 6; i++) R(g, i % 2 ? '#C8503C' : '#F4E8C8', X - 3, Y - 39 + i * 6.4, 6, 6); R(g, INK, X - 6, Y - 2, 12, 3); R(g, INK, X - 3, Y - h - 4, 22, 5); R(g, '#F2C94C', X - 2, Y - h - 3, 20, 3); }
  R(g, INK, X - 13, Y - 54, 26, 14); R(g, '#F4E8C8', X - 12, Y - 53, 24, 12); g.fillStyle = INK; g.font = '700 11px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(ab), X, Y - 46.5);
  const K = gemessen(x, ab, t), da = klemm(Math.min(K.q / 0.16, (1 - K.q) / 0.2)), id = `bahnen-kind#${x}${K.nr % 40}`; let f = KIND.get(id); if (!f) KIND.set(id, f = { id, def: { id: 'bahnen-kind', look: { kurz: true } }, seed: 500 + (K.nr % 40) * 17 + x.charCodeAt(0) });
  const kx = X + 11 + (1 - da) * 46, froh = K.passt && K.q > 0.4 && K.q < 0.8; g.globalAlpha = Math.min(1, da * 3); maleFigur(g, f, { haltung: 'steht', geht: da < 1, dx: K.q < 0.5 ? -1 : 1, dy: 0, pi: -1, e: { als: froh ? { bewegt: 'jubelt' } : {} } }, kx, Y + 1, t, api, Math.round(K.cm / 175 * 20) / 20); g.globalAlpha = 1;
  if (K.q > 0.36 && K.q < 0.8) label(X + 12, Y - 66, `${K.cm}. ${(K.passt ? PASST : ZU_KLEIN)[K.nr % (K.passt ? 3 : 4)]}`);
}

// ---------- Wer ansteht: So viele, wie die Simulation meldet, auf den Wartestellen der Karten ----------
// Räume je Bahn vom Einstieg nach hinten. In den Karten der Maschinenstadt zählen die Plätze ab dem Eingang (docs/park/innen-maschinen.md), überall sonst ab dem Einstieg
const AB_EINGANG = new Set(['dive', 'mlc']);
const WARTE = { dive: ['park-giesshalle.schlange', 'park-giesshalle.suedhalle', 'park-warte-dive.umkleide', 'park-warte-dive.meisterbuero', 'park-warte-dive.steg', 'park-warte-dive.giessgrube'], mlc: ['park-turbinenhalle.zugang', 'park-warte-mlc.schlange', 'park-warte-mlc.turbinen'], inka: ['park-inka-station.einstieg', 'park-inka-station.wartegang', 'park-inka-station.bruecke', 'park-inka-station.heiligtum', 'park-inka-station.eingang'],
  familie: ['park-familien-station.einstieg', 'park-familien-station.wartebereich'], schweber: ['park-schweber-station.wartebereich', 'park-schweber-station'], flug: ['park-polarhalle.flug-warte'], eis: ['park-polarhalle.eis-station', 'park-polarhalle.eis-warte'], turm: ['park-leuchtturm.einstieg', 'park-leuchtturm.wartebereich'], rafting: ['park-rafting-station.einstieg', 'park-rafting-station.wartebereich'], grotte: ['park-schmugglergrotte.wartebereich'], rundfahrt: ['park-kontorhaus.anleger', 'park-kontorhaus.wartebereich'],
  grabkammern: ['park-pyramide.grabkammern', 'park-pyramide.vorhalle'], wildwasser: ['park-pyramide.grabkanal-einstieg', 'park-pyramide.grabkanal', 'park-pyramide.grabkanal-gang'], nordlicht: ['park-polarhalle.legende-warte'] };
const PLAETZE = new Map();
export function warteplaetze(ORTE, x) { // [{ karte, x, y }] vom Einstieg nach hinten
  let l = PLAETZE.get(x); if (l) return l; l = [];
  const je = new Map(), r = AB_EINGANG.has(x) ? -1 : 1, nr = q => (Number.isFinite(q[2]) ? q[2] * r : 0);
  for (const o of WARTE[x] || []) { const O = ORTE?.[o] || ortDaten(o); if (O) je.set(O.map, [...(je.get(O.map) || []), ...(O.spots?.schlange || [])]); }
  for (const [karte, q] of je) for (const [px, py] of q.sort((a, b) => nr(a) - nr(b))) l.push({ karte, x: px + (rnd(px, py, 1) - 0.5) * 0.2, y: py + 0.2 + (rnd(px, py, 2) - 0.5) * 0.2 });
  PLAETZE.set(x, l); return l;
}
export const aufKarte = (ORTE, x, karte) => warteplaetze(ORTE, x).some(p => p.karte === karte);
// Stelle auf dem Weg der Schlange in dieser Halle, s Plätze hinter dem Einstieg; über drei Plätze gemittelt, damit man in einer Zweierreihe nicht im Zickzack geht
export function wegPunkt(x, halle, s) {
  const l = warteplaetze(null, x); let n = 0; while (n < l.length && l[n].karte === halle) n++; if (!n) return null;
  const f = q => { const w = klemm(q, 0, n - 1), i = Math.min(n - 1, Math.floor(w)), a = l[i], b = l[Math.min(n - 1, i + 1)], k = w - i; return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k]; }, l3 = [f(s - 1), f(s), f(s + 1)];
  return { x: (l3[0][0] + l3[1][0] + l3[2][0]) / 3, y: (l3[0][1] + l3[1][1] + l3[2][1]) / 3, n };
}
// Die Gruppe steht an: R = { x, n (so viele standen vor ihr), rest (1 hinten … 0 dran) } hängt an ihrer Aktivität (index.js), die Bildschicht reicht es jeden Takt her.
// Bevor sie das erste Mal gezählt hat, gilt die letzte Zählung der Bahn
let wir = null; export const anzahl = new Map(), setzeGruppe = R => { wir = R; };
export const stelleDerGruppe = (x, halle) => { const p = wegPunkt(x, halle, 0), R = wir?.x === x ? wir : { n: anzahl.get(x) || 5, rest: 1 }; return p ? R.rest * Math.min(R.n, p.n - 1) : 0; };
export function platz(x, halle, i, gast) { // schlange.platz des Rahmens: Die fünf echten Gäste stehen direkt vor und hinter der Gruppe, alle anderen sind gemalt
  const s = stelleDerGruppe(x, halle) + (i < gast ? i - gast - 0.4 : i > gast ? i - gast + 1.6 : 0), p = wegPunkt(x, halle, s); return p && [p.x, p.y];
}
const GAST = new Map(), gast = n => { let f = GAST.get(n); if (!f) { if (GAST.size > 500) GAST.clear(); GAST.set(n, f = { id: `bahnen-wartet#${n}`, def: { id: 'bahnen-wartet', look: { kurz: false } }, seed: 3000 + n * 17 }); } return f; };
// becher(i): hat der i-te schon einen Becher? · n: Wartende laut Simulation · min: Uhr der Welt (die Schlange rückt jede Parkminute einen Platz auf) · belegt: [[x, y]] Felder, auf denen schon wer steht
export function maleWartende(g, ORTE, x, karte, view, n, min, belegt, t, api, becher = null) {
  const l = warteplaetze(ORTE, x), salz = x.charCodeAt(0) * 40 + x.length, um = Math.floor(min), k = klemm((min - um) / 0.22); let da = 0;
  for (let i = 0; i < l.length && i < n; i++) {
    const p = l[i]; if (p.karte !== karte || p.x < view.x0 - 1 || p.x > view.x1 + 1 || p.y < view.y0 - 1 || p.y > view.y1 + 2 || belegt.some(q => Math.hypot(q[0] - p.x, q[1] - p.y) < 0.85)) continue;
    const v = l[i + 1], nah = v && v.karte === karte && Math.hypot(v.x - p.x, v.y - p.y) < 2.6 && k < 1, X = nah ? v.x + (p.x - v.x) * k : p.x, Y = nah ? v.y + (p.y - v.y) * k : p.y;
    maleFigur(g, gast(salz + (um + i) % 400), { haltung: 'steht', geht: !!nah, dx: nah ? p.x - v.x || -1 : rnd(i, salz) < 0.5 ? -1 : 1, dy: 0, pi: -1, e: null }, X * T, Y * T + 6, t, api, 1); da++;
    if (becher?.(i)) malBecher(g, X * T + 8, Y * T - 6, t + i * 300);
  }
  return da;
}

// ---------- Wer etwas ausgibt, kommt mit dem Wagen durch die Reihe ----------
const KELLNER = { id: 'bahnen-wagen', def: { id: 'bahnen-wagen', look: { hemd: '#E8E2D0', hose: '#2B3440', hut: 'kappe', kurz: false } }, seed: 777 };
const malBecher = (g, x, y, t, f = '#F4E8C8') => { R(g, INK, x - 1, y - 1, 7, 8); R(g, f, x, y, 5, 6); R(g, '#6B4526', x, y, 5, 2); const k = (t / 1100) % 1; g.globalAlpha = 0.6 * (1 - k); R(g, '#FFFFFF', x + 1 + Math.sin(k * 6) * 2, y - 3 - k * 9, 2, 3); g.globalAlpha = 1; };
export function maleBecher(g, koepfe, becher, t) { if (becher) koepfe.forEach((k, i) => { if (becher(i)) malBecher(g, Math.round(k.x * T) + 8, Math.round(k.y * T), t + i * 300); }); } // den Gästen des Pakets besucher in die Hand
export function maleTablett(g, x, y, t) { R(g, INK, x - 17, y - 1, 34, 5); R(g, '#C99A3A', x - 16, y, 32, 3); for (let i = 0; i < 4; i++) malBecher(g, x - 14 + i * 8, y - 7, t + i * 270); }
export const RUNDE = 13_000, NACHKLANG = 22_000; // ms: So lange geht der Wagen durch die Halle, so lange haben die Leute danach noch ihren Becher in der Hand
// t: ms seit dem Start · hin: true = er pendelt, solange die Bahn steht → { s: Stelle auf dem Weg, becher(i) } oder null
export function wagenStelle(x, halle, t, pendelt) {
  const p = wegPunkt(x, halle, 0); if (!p || t < 0 || (!pendelt && t > RUNDE + NACHKLANG)) return null;
  const w = pendelt ? (t / RUNDE) % 2 : Math.min(1, t / RUNDE), k = w > 1 ? 2 - w : w, bis = pendelt && t > RUNDE ? 1 : k; return { s: k * Math.min(p.n - 1, 40), da: pendelt || t <= RUNDE, vor: w > 1, becher: i => i < bis * Math.min(p.n - 1, 40) - 0.5 };
}
export function maleVersorgung(g, x, halle, W, t, api) {
  const p = W?.da && wegPunkt(x, halle, W.s); if (!p) return false; const q = wegPunkt(x, halle, W.s + (W.vor ? -0.6 : 0.6)), d = q.x - p.x < -0.01 ? -1 : 1, X = Math.round(p.x * T), Y = Math.round(p.y * T + 16);
  maleFigur(g, KELLNER, { haltung: 'steht', geht: true, dx: d, dy: 0, pi: -1, e: null }, X, Y, t, api, 1);
  const w = X + d * 25, hub = Math.floor(t / 130) % 2; R(g, 'rgba(11,16,22,.25)', w - 17, Y + 1, 34, 4); R(g, INK, w - 17, Y - 21, 34, 20); R(g, '#B03B2B', w - 16, Y - 20, 32, 18); R(g, '#D65A44', w - 16, Y - 20, 32, 3); R(g, '#F2C94C', w - 16, Y - 9, 32, 2); for (const s of [-11, 7]) { R(g, INK, w + s, Y - 3, 7, 7); R(g, '#8B939B', w + s + 2, Y - 1 + hub, 3, 3); }
  R(g, INK, w - 14, Y - 37, 12, 17); R(g, '#9FB0BA', w - 13, Y - 36, 10, 15); R(g, '#DDE6EA', w - 13, Y - 36, 3, 15); R(g, INK, w - 9, Y - 40, 3, 4); for (let i = 0; i < 3; i++) malBecher(g, w + 1 + i * 6, Y - 27, t + i * 340); R(g, INK, X + d * 7, Y - 17, d * 4, 3);
  return true;
}

// ---------- Eisdrachenflug: die Halle verschwindet hinter der Projektion ----------
const DOM = () => typeof document !== 'undefined', BILD = new Map();
function scholle(i) { // drei Größen, vier Formen; auf manchen steht ein Eisbär
  let c = BILD.get(i); if (c) return c; const s = [26, 44, 70][i % 3], n = 2 * s + 8; c = Object.assign(document.createElement('canvas'), { width: n, height: n }); const g = c.getContext('2d');
  const r = a => s * (0.62 + 0.3 * rnd(i, Math.floor(a / 0.7), 7)); for (const [f, dy, k] of [['#0F4A68', 5, 1], ['#8FD3E8', 2, 1], ['#EAF8FC', 0, 0.94], ['#FFFFFF', -2, 0.6]]) { g.fillStyle = f; for (let y = -s; y < s; y += 3) for (let x = -s; x < s; x += 3) if (Math.hypot(x, y * 1.25) < r(((Math.atan2(y, x) + 6.283) % 6.283)) * k) g.fillRect(n / 2 + x, n / 2 + y + dy, 3, 3); }
  if (i % 3 === 2 || i % 4 === 1) for (const [bx, by] of [[-6, -4], [12, 6]]) { g.fillStyle = '#C9B98E'; g.fillRect(n / 2 + bx - 1, n / 2 + by - 1, 14, 9); g.fillStyle = '#FBF3DC'; g.fillRect(n / 2 + bx, n / 2 + by, 12, 7); g.fillRect(n / 2 + bx + 11, n / 2 + by + 1, 5, 5); g.fillStyle = INK; g.fillRect(n / 2 + bx + 15, n / 2 + by + 3, 2, 2); }
  BILD.set(i, c); return c;
}
function vorhang(g, view, t, a) { // Nordlicht: vier Bänder aus Licht, die durcheinander wehen
  const X0 = view.x0 * T, Y0 = view.y0 * T, W = (view.x1 - view.x0) * T, H = (view.y1 - view.y0) * T, F = ['#2FE08A', '#3FC9C0', '#8A5CF0', '#E05CB0']; g.save(); g.globalCompositeOperation = 'lighter';
  for (let b = 0; b < 4; b++) for (let x = 0; x < W; x += 6) { const s = Math.sin(x / 90 + t / 1500 + b * 1.9) + Math.sin(x / 37 - t / 1100 + b), y = H * (0.16 + b * 0.22) + s * 34, h = 90 + 50 * Math.sin(x / 23 + t / 600 + b * 2); g.globalAlpha = a * (0.16 + 0.12 * Math.sin(x / 17 + t / 400 + b)); R(g, F[b], X0 + x, Y0 + y - h, 6, h); g.globalAlpha *= 1.5; R(g, F[b], X0 + x, Y0 + y - h * 0.3, 6, h * 0.3); }
  g.restore();
}
const BIS = [27, 48, 67, 80, 115, 130]; // Sekunden, zu denen im Rechenkern Packeis, Eisbären, Gletscher, Polarnacht, Nordlicht und Landeanflug beginnen
export function projektion(sek) { // wie deckend das Bild steht und welche Szene es zeigt; ohne DOM
  const auf = klemm((sek - 6) / 3), zu = klemm((133 - sek) / 4), nacht = klemm((sek - BIS[3] + 2) / 9);
  return { a: Math.min(auf, zu), nacht, nordlicht: klemm((sek - BIS[4] + 3) / 5) * zu, bruch: sek > BIS[2] - 5 && sek < BIS[3] + 3 ? klemm((sek - BIS[2] + 5) / 16) : 0 };
}
export function maleProjektion(g, F, view, t) {
  const p = projektion(F.sek); if (p.a <= 0) return false;
  const X0 = view.x0 * T, Y0 = view.y0 * T, W = (view.x1 - view.x0) * T, H = (view.y1 - view.y0) * T; g.globalAlpha = p.a;
  R(g, '#1B6E92', X0, Y0, W + 1, H + 1); if (!DOM()) { g.globalAlpha = 1; return true; }
  for (let y = 0; y < H; y += 14) for (let i = 0; i < 5; i++) { const q = (rnd(Math.floor((Y0 + y) / 14), i) + t / 26000 * (i % 2 ? 1 : -1) + 9) % 1; R(g, i % 2 ? '#2B86AB' : '#155A7A', X0 + q * W, Y0 + y, 20 + rnd(i, y) * 40, 2); }
  const Z = 118, V = 2.1, ox = X0 * V, oy = Y0 * V - t / 45; // Schollen laufen doppelt so schnell unter dem Zug durch wie der Boden: So sieht Tempo aus
  if (p.nacht < 1) { g.globalAlpha = p.a * (1 - p.nacht); for (let cy = Math.floor(oy / Z) - 1; cy <= (oy + H) / Z + 1; cy++) for (let cx = Math.floor(ox / Z) - 1; cx <= (ox + W) / Z + 1; cx++) { if (rnd(cx, cy, 1) < 0.3) continue; const S = scholle(Math.floor(rnd(cx, cy, 2) * 12)); g.drawImage(S, Math.round(X0 + cx * Z - ox + rnd(cx, cy, 3) * 50 - S.width / 2), Math.round(Y0 + cy * Z - oy + rnd(cx, cy, 4) * 50 - S.height / 2)); } }
  if (p.bruch > 0) { // Gletscher: Die Wand kommt von rechts herein, reißt und stürzt in Blöcken ins Meer
    const k = p.bruch, rand = X0 + W * (1.05 - 0.55 * Math.min(1, k * 2.4)) + Math.max(0, k - 0.75) * W * 2.4; g.globalAlpha = p.a;
    for (let y = -20; y < H + 20; y += 8) { const z = Math.floor((Y0 + y) / 8), e = rand + rnd(z >> 2, 5) * 46 + rnd(z, 6) * 12; R(g, '#0F4A68', e - 10, Y0 + y, 12, 8); R(g, '#7FC6DC', e, Y0 + y, 22, 8); R(g, '#BFE6F2', e + 22, Y0 + y, 26, 8); R(g, '#F4FBFE', e + 48, Y0 + y, W * 1.6, 8); if (rnd(z, 8) < 0.3) R(g, '#A9DCF2', e + 60 + rnd(z, 9) * W * 0.4, Y0 + y, 40, 3); }
    if (k > 0.45) for (let i = 0; i < 14; i++) { const q = klemm((k - 0.45 - rnd(i, 1) * 0.16) * 3.2); if (q <= 0) continue; const s = 16 + rnd(i, 2) * 34, x = rand + 20 - q * (60 + rnd(i, 3) * 130), y = Y0 + H * (0.08 + 0.84 * rnd(i, 4)); R(g, '#0F4A68', x + 4, y + 6, s, s * 0.7); R(g, '#8FD3E8', x, y, s, s * 0.7); R(g, '#F4FBFE', x, y, s, s * 0.42); g.globalAlpha = p.a * (1 - q); for (let j = 0; j < 8; j++) R(g, '#FFFFFF', x + s / 2 + Math.cos(j * 0.8 + i) * q * 60, y + s / 2 + Math.sin(j * 0.8 + i) * q * 44, 6, 6); g.globalAlpha = p.a; }
  }
  if (p.nacht > 0) { g.globalAlpha = p.a * p.nacht; R(g, '#0A1030', X0, Y0, W + 1, H + 1); const sx = X0 * 0.5, sy = Y0 * 0.5; for (let i = 0; i < 120; i++) { const x = ((rnd(i, 1) * 900 - sx) % W + W) % W, y = ((rnd(i, 2) * 1500 - sy) % H + H) % H, f = 0.4 + 0.6 * Math.abs(Math.sin(t / 700 + i)); g.globalAlpha = p.a * p.nacht * f; R(g, i % 7 ? '#FFFFFF' : '#BFD8FF', X0 + x, Y0 + y, i % 9 ? 2 : 4, i % 9 ? 2 : 4); } }
  if (p.nordlicht > 0) vorhang(g, view, t, p.a * p.nordlicht);
  g.globalAlpha = 1; return true;
}
export function maleSchiene(g, b, F, W) { // was von der Bahn noch zu sehen ist: ein Stück Schiene vor und hinter dem Zug
  const alt = { p: null }; for (let i = -9; i <= 16; i++) { const f = fahrt(b.sim, klemm(F.sek + i * 0.16, 0, 143.9)), p = lage(b, f); if (p.karte !== W[0]?.karte) { alt.p = null; continue; } const x = p.x * T, y = p.y * T; g.globalAlpha = 0.85 * (1 - Math.abs(i - 3) / 14); if (alt.p) { const [a, c] = alt.p, d = Math.hypot(x - a, y - c) || 1, nx = -(y - c) / d, ny = (x - a) / d; g.strokeStyle = '#0B1016'; g.lineWidth = 9; g.beginPath(); g.moveTo(a, c); g.lineTo(x, y); g.stroke(); g.lineWidth = 3; for (const s of [-10, 10]) { g.strokeStyle = '#9FB6C6'; g.beginPath(); g.moveTo(a + nx * s, c + ny * s); g.lineTo(x + nx * s, y + ny * s); g.stroke(); } g.strokeStyle = '#5A7486'; g.beginPath(); g.moveTo(x + nx * 13, y + ny * 13); g.lineTo(x - nx * 13, y - ny * 13); g.stroke(); } alt.p = [x, y]; }
  g.globalAlpha = 1;
}

// ---------- Dunkelheit um den eigenen Wagen, Lichtadern im Eis ----------
export const DUNKEL = { eis: { 1: 0.45, 2: 0.74, 3: 0.7, 4: 0.45 }, mlc: { 2: 0.62 }, rafting: { 5: 0.56 }, grotte: { 1: 0.35, 2: 0.45, 5: 0.66, 7: 0.3 }, wildwasser: { 2: 0.66, 3: 0.5 }, grabkammern: { 1: 0.3, 5: 0.5 } }; // je Szene, wie schwarz es drumherum wird
// Bootslift der Wildwasserbahn: Das Becken fährt senkrecht im Schacht, die Quader laufen nach unten weg, von oben kommt das Licht näher. h: Höhe des Boots in m, 6 unten, 28 oben
export const schacht = F => (F.b.x === 'wildwasser' && (F.szene === 3 || F.szene === 4) /* „Licht!“ sagt schon die nächste Szene, da ist man noch drin */ && F.karte !== 'park' ? klemm((F.z.ort[2] - 9.2) / 2.2) : 0);
export function maleSchacht(g, F, w, view, t) {
  const a = schacht(F); if (a <= 0) return false; const h = F.z.ort[2], X0 = view.x0 * T, Y0 = view.y0 * T, W = (view.x1 - view.x0) * T, H = (view.y1 - view.y0) * T, x = w.x * T, y = w.y * T, lauf = h * 58, B = 150;
  g.globalAlpha = a; R(g, '#1B130C', X0, Y0, W + 1, H + 1);
  for (let r = Math.floor((Y0 - lauf) / 40) - 1; r * 40 + lauf < Y0 + H; r++) { const yy = r * 40 + lauf, v = r & 1 ? 0 : 38, fries = ((r % 6) + 6) % 6 === 0; for (let c = -5; c < 5; c++) R(g, fries ? '#8A6A34' : rnd(r, c, 3) < 0.5 ? '#5A4228' : '#4E3922', x + c * 76 + v, yy, 74, 38);
    if (fries) for (let i = -9; i < 10; i++) { const k = Math.floor(rnd(r, i, 5) * 4), X = x + i * 30; R(g, '#3A2A18', X - 5, yy + 9, k === 1 ? 3 : 10, k === 2 ? 5 : 20); if (k > 1) R(g, '#C0503A', X - 2, yy + 16, 5, 5); }
    if (((r % 6) + 6) % 6 === 3) for (const s of [-1, 1]) { const X = x + s * (B + 26), f = Math.sin(t / 90 + r + s) * 3; g.globalAlpha = a * 0.28; R(g, '#FFB84A', X - 34, yy - 40, 68, 78); g.globalAlpha = a; R(g, '#2A1C10', X - 4, yy, 8, 26); R(g, '#E2622B', X - 7, yy - 14 - f, 14, 16 + f); R(g, '#FFD66B', X - 4, yy - 8 - f, 8, 10); } }
  for (const s of [-1, 1]) { R(g, '#120C07', x + s * B - 9, Y0, 18, H + 1); R(g, '#C99A3A', x + s * B - 3, Y0, 6, H + 1); for (let i = Math.floor((Y0 - lauf * 1.5) / 18) - 1; i * 18 + lauf * 1.5 < Y0 + H; i++) R(g, '#7A5A1E', x + s * B - 3, i * 18 + lauf * 1.5, 6, 6); } // zwei Ketten
  const hell = klemm((h - 13) / 14); if (hell > 0) for (let i = 0; i < 9; i++) { g.globalAlpha = a * hell * 0.13; R(g, '#FFF3C4', X0, Y0, W + 1, H * (0.62 - i * 0.055)); } // das Licht von oben
  g.globalAlpha = a; R(g, '#120C07', x - B - 8, y - 46, B * 2 + 16, 104); R(g, '#8A6A34', x - B - 4, y - 42, B * 2 + 8, 92); R(g, '#C99A3A', x - B - 4, y - 42, B * 2 + 8, 5); R(g, '#1F8296', x - B + 6, y - 33, B * 2 - 12, 68); for (let i = 0; i < 9; i++) R(g, '#7FD0DA', x - B + 14 + ((i * 61 + t / 40) % (B * 2 - 50)), y - 28 + (i * 23) % 58, 20, 2);
  for (let i = 0; i < 26; i++) { const q = (t / 700 + rnd(i, 1)) % 1; g.globalAlpha = a * (1 - q) * 0.9; R(g, '#BFEAF0', x + (rnd(i, 2) - 0.5) * B * 1.9, y + 50 + q * 190, 3, 10); } // Wasser, das über den Rand fällt
  g.globalAlpha = 1; return true;
}
export function maleDunkel(g, F, W, view, t) {
  const soll = F.stand === 'steg' ? 0 : DUNKEL[F.b.x]?.[F.szene] || 0, dt = Math.min(200, t - (F.dunkelT ?? t)); F.dunkelT = t; F.dunkel = (F.dunkel || 0) + (soll - (F.dunkel || 0)) * Math.min(1, dt / 420); const d = F.dunkel * (1 - schacht(F)), w = W[0]; if (d < 0.02 || !w) return d;
  const X0 = view.x0 * T, Y0 = view.y0 * T, B = (view.x1 - view.x0) * T, H = (view.y1 - view.y0) * T, x = (w.x + w.rx) * T, y = (w.y + w.ry) * T, r = 7 * T;
  const G = g.createRadialGradient(x, y, 1.6 * T, x, y, r); G?.addColorStop(0, 'rgba(6,10,18,0)'); G?.addColorStop(1, `rgba(6,10,18,${d.toFixed(3)})`); g.fillStyle = G; g.fillRect(X0, Y0, B, H);
  if (F.b.x === 'rafting') { g.strokeStyle = '#CFE6F2'; g.lineWidth = 2; g.globalAlpha = d; g.beginPath(); for (let i = 0; i < 70; i++) { const s = Math.floor(t / 70) + i * 13, a = X0 + rnd(s, i, 1) * B, c = Y0 + rnd(s, i, 2) * H; g.moveTo(a, c); g.lineTo(a - 7, c + 22); } g.stroke(); g.globalAlpha = 1; }
  return d;
}
// Durch das Eis: Eine Ader im Eis leuchtet auf und zeigt die nächste Kurve, erst im letzten Moment
export function maleAdern(g, b, F, t) {
  const an = klemm((F.sek - 20) / 3) * klemm((44 - F.sek) / 2); if (an <= 0) return 0; let alt = null, n = 0;
  for (let i = 2; i <= 16; i++) { const p = lage(b, fahrt(b.sim, F.sek + i * 0.13)), x = p.x * T, y = p.y * T, k = an * (1 - i / 18) * (0.7 + 0.3 * Math.sin(t / 90 - i)); if (alt) for (const s of [-1, 1]) { const zack = (rnd(Math.round(p.x * 2), Math.round(p.y * 2), s + 2) - 0.5) * 16, ox = -p.ry * (40 + zack) * s, oy = p.rx * (40 + zack) * s; for (const [f, l, a] of [['#2FA8E0', 11, 0.3], ['#7FE0FF', 5, 0.75], ['#F2FDFF', 2, 1]]) { g.globalAlpha = k * a; g.strokeStyle = f; g.lineWidth = l; g.beginPath(); g.moveTo(alt[s][0], alt[s][1]); g.lineTo(x + ox, y + oy); g.stroke(); } alt[s] = [x + ox, y + oy]; n++; } else alt = { [-1]: [x + p.ry * 40, y - p.rx * 40], 1: [x - p.ry * 40, y + p.rx * 40] }; }
  g.globalAlpha = 1; return n;
}

// ---------- Gemalte Bühnen, die sich rühren, wenn ein Wagen kommt ----------
// boote wie bei maleLeute → was gerade lebt: { waechter, sonne, waage, vorhang } je 0..1 (Tests)
export function maleBuehne(g, karte, view, t, boote, F) {
  const nah = (x, y, r) => klemm((r - boote.reduce((a, b) => Math.min(a, Math.hypot(b.x - x, b.y - y)), 1e9)) / 2), im = (x, y, r = 5) => x > view.x0 - r && x < view.x1 + r && y > view.y0 - r && y < view.y1 + r, an = {};
  if (karte === 'park-pyramide') {
    for (const [x0, x1, y] of [[6.1, 13.8, 22.35], [7.1, 14.5, 28.2]]) if (im((x0 + x1) / 2, y, 6)) for (let i = 0; i < 6; i++) { // Fackelgang: Aus der Reihe der Zeichen laufen kleine Leute los
      const k = (t / 26000 + i / 6) % 1, x = (x0 + (x1 - x0) * k) * T, Y = y * T, s = Math.floor(t / 260 + i) % 2, f = i % 2 ? '#8E2F22' : '#2A4A86'; g.globalAlpha = klemm(k * 8) * klemm((1 - k) * 8); R(g, f, x - 2, Y - 13, 4, 4); R(g, f, x - 3, Y - 9, 6, 5); R(g, f, x + 3, Y - 9 - s, 3, 2); R(g, f, x - 3 + s, Y - 4, 2, 4); R(g, f, x + 1 - s, Y - 4, 2, 4); } g.globalAlpha = 1;
    an.waage = nah(29.5, 25.5, 6); if (im(29.5, 23)) { const s = Math.sin(t / 420), h = Math.max(0, Math.sin(t / 260)); g.globalAlpha = 0.25 + 0.55 * an.waage * h; R(g, '#FF6A5A', 30.62 * T - 8, 23.6 * T - 8, 15, 14); g.globalAlpha = 0.3 + 0.6 * an.waage; for (let i = 0; i < 5; i++) R(g, '#FFFFFF', 28.38 * T + Math.sin(t / 300 + i * 1.3) * 11, 23.3 * T - i * 5 + s * 3, 2, 2); g.globalAlpha = 1; }
    an.waechter = nah(41, 30.5, 5.5); if (im(41, 31)) for (const x of [40.84, 41.09]) { const X = x * T, Y = 31.02 * T; if (an.waechter <= 0) R(g, '#C99A3A', X - 1, Y - 1, 8, 7); else { g.globalAlpha = an.waechter * (0.35 + 0.2 * Math.sin(t / 70)); R(g, '#FF3A1E', X - 7, Y - 5, 19, 15); g.globalAlpha = an.waechter; R(g, '#FF4A2A', X - 1, Y - 1, 7, 6); R(g, '#FFF0B0', X + 1, Y + 1, 3, 2); } } g.globalAlpha = 1; // Lider zu, bis einer kommt
    an.sonne = nah(19.5, 30, 6.5); if (an.sonne > 0) { const x = 19.5 * T, y = 28.65 * T; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 13; i++) { const a = Math.PI + (i + 0.5) / 13 * Math.PI + Math.sin(t / 2600) * 0.1, l = (70 + 26 * Math.sin(t / 340 + i * 2)) * an.sonne; g.globalAlpha = 0.4 * an.sonne; g.strokeStyle = i % 2 ? '#FFD35A' : '#FFF0B0'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + Math.cos(a) * 24, y + Math.sin(a) * 24); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } g.restore(); }
  } else if (karte === 'park-polarhalle') {
    if (im(30, 28, 8)) for (const [i, [x, y, f]] of [[25.3, 28, '#8FF0C0'], [28.4, 28.4, '#C79CF0'], [31.4, 27.9, '#8FD8F0'], [34.4, 28.4, '#8FF0C0']].entries()) for (let j = 0; j < 9; j++) { const k = (t / 1500 + j / 9 + i * 0.2) % 1; g.globalAlpha = 0.5 * (1 - k); R(g, f, x * T - 8 - k * 62, y * T + Math.sin(k * 7 + t / 300 + i) * 5, 9 - k * 5, 3); } g.globalAlpha = 1; // die Reiter ziehen Licht hinter sich her
    an.vorhang = F?.b.x === 'nordlicht' && F.stand !== 'steg' ? klemm((F.sek - 141) / 5) * klemm((178 - F.sek) / 4) : 0; if (an.vorhang > 0) vorhang(g, view, t, an.vorhang * 0.8);
  }
  return an;
}
