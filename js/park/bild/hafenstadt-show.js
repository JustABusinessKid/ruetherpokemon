// Park-Welt, Bildschicht „hafenstadt-show“: die Abendshow um 19:30 Uhr am Hafenbecken und die kurzen Projektionen danach (js/park/hafenstadt/show.js).
// Sechs Akte: Der Leuchtturm erlischt, der Kapitän ruft den Sturm, zwölf Fontänen, Projektionen auf den Fassaden, ein Schiff über den Dächern, warmes Licht. Alles aus der Minute der Show
// gerechnet; gezeichnet über der Nacht, aufgehellt wie echtes Licht. Wer zusieht (Aktivität hafenstadt-zuschauen oder hafenstadt-lichtschau, Blatt offen), dem führt die Schicht die Kamera.
// Wer nur dasteht (am Kai, auf dem Dach der Kapitänskajüte), dem zieht sie nach zwei Sekunden auf, bis er alles sieht: Zusehen kostet keinen Tipp. Ein Schritt, und sie ist wieder bei ihm.
// Die Fenster der Suite malt hotels/bild.js, das Glas des Leuchtturms leuchtturm.js, beide nach showMinute(): Es gibt nur diese eine Show. prefers-reduced-motion: kein Wetterleuchten, die Kamera steht.
import { rnd, hashStr, REG } from '../../ibiza/kern.js';
import { ereignisZeiten } from '../../ibiza/uhr.js';
import { sanft } from './leben.js';
import { bogen, stueck, inSicht } from './hafenstadt.js';
import { H, SHOW, KURZ, SCHAU, WINTER, ZUSCHAUEN, DUESEN, INSEL, an, parkname } from '../hafenstadt/hilfe.js';

const T = 32, S = hashStr('hafenstadt-show'), DOM = typeof document !== 'undefined', klemm = v => Math.max(0, Math.min(1, v)), weich = v => { const q = klemm(v); return q * q * (3 - 2 * q); };
// Die Akte: [Kennung, Beginn, Dauer] in Minuten der Show; show.js macht daraus die Augenblicke des Ereignisses
export const AKTE = [['stille', 0, 1.5], ['sturm', 1.5, 3], ['fontaenen', 4.5, 3.5], ['fassaden', 8, 2.5], ['schiff', 10.5, 2.5], ['finale', 13, 2]];
export const akt = m => { const a = AKTE.find(q => m >= q[1] && m < q[1] + q[2]); return a ? { id: a[0], p: (m - a[1]) / a[2], m: m - a[1] } : null; };
const lauf = (L, id) => { if (!an(L, id)) return null; const E = REG.ereignisse.get(id), z = E && ereignisZeiten(E, L.tag).find(q => L.min >= q.von && L.min < q.bis); return z ? { m: L.min - z.von, von: z.von, rest: z.bis - L.min } : null; };
export const showMinute = L => lauf(L, SHOW)?.m ?? null, bildLauf = L => lauf(L, KURZ);
// Von wo man denselben Hafen sieht: wo die linke obere Ecke der Karte im Park liegt (DAECHER in tools/park/wetterkarte.py)
export const DACH = 'park-kapitaenskajuete-og1', LAGE = { park: [0, 0], [DACH]: [160, 161] };
const blickfeld = c => { const [a, b] = LAGE[c.karte] || LAGE.park, v = c.view; return v && a ? { x0: v.x0 + a, x1: v.x1 + a, y0: v.y0 + b, y1: v.y1 + b } : v; };
// Steht die Familie still und hat nichts vor sich, sieht sie zu: Millisekunden seit dem letzten Schritt. Wer selbst zoomt, behält seinen Ausschnitt bis zum nächsten Schritt
const R = { x: 0, y: 0, ms: 0, frage: 0, frei: true, zoom: 0 };
export function ruht(c, dt) {
  const u = c.u, z = c.v?.zoom || 0; if (!u || Math.hypot(u.x - R.x, u.y - R.y) > 0.05) { R.x = u?.x ?? 0; R.y = u?.y ?? 0; R.ms = 0; R.frage = 0; R.zoom = z; return 0; }
  if ((R.frage -= dt) <= 0) { R.frage = 200; const q = c.kx?.().gerade?.().find(a => !a.ids); R.frei = !q?.akt && !q?.blatt; }
  if (R.zoom && Math.abs(z / R.zoom - 1) > 0.15) R.ms = -Infinity; R.zoom = z;
  return (R.ms = R.frei ? R.ms + dt : Math.min(R.ms, 0));
}
export const MOTIVE = ['wale', 'fische', 'sterne', 'kompass', 'quallen', 'anker'];
export const motivVon = (L, von) => (an(L, WINTER) ? 'flocken' : MOTIVE[(Math.round(von / 15) + L.tag) % MOTIVE.length]);

// Häuser am Nordufer, auf die der Projektor zielt (Mauern und Dächer, von der Karte abgelesen)
export const FASSADEN = [
  [[150.4, 171.6], [159, 166.6], [161.7, 171], [161.7, 174.4], [156.9, 177.9], [156.2, 175.8], [152.3, 177.6], [150.3, 173]], [[162.7, 171.4], [171, 169.5], [171, 172.2], [162.7, 174]],
  [[146.3, 175], [155.6, 180.2], [150.4, 187.4], [150.4, 189.9], [144, 187.2], [144, 180.5]], [[177.7, 166.2], [183.6, 163.8], [184.3, 169.3], [178, 170.9]],
  [[192.2, 169.1], [194, 166.6], [198.4, 168], [198.4, 170.7], [196.4, 174], [192.2, 171.9]], [[197.7, 171.5], [202, 165], [210, 170.3], [211.4, 171], [205.7, 179.6], [197.7, 173.8]],
];
const ZIEL = [148, 163, 212, 190]; // Rechteck um alle Fassaden
const FARBEN = { blau: [120, 200, 255], weiss: [226, 244, 255], tuerkis: [90, 240, 220], violett: [200, 140, 255], rosa: [255, 140, 190], gold: [255, 206, 110], rot: [255, 130, 90] };
const vorrat = new Map(), hol = (k, f) => { if (!vorrat.has(k)) vorrat.set(k, f()); return vorrat.get(k); }, flaeche = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const strahl = (farbe, n) => hol(`s${farbe}${n}`, () => { // eine Wassersäule, 28 × 128: unten schmal und dicht, oben breit und zerrissen
  const c = flaeche(28, 128), g = c.getContext('2d'), f = FARBEN[farbe];
  for (let y = 0; y < 128; y += 2) { const q = 1 - y / 128, b = 2.5 + 7.5 * q ** 1.6; for (let x = -Math.ceil(b); x <= b; x += 2) { const z = rnd(x + 40, (y + n * 37) >> 1, S), k = 1 - Math.abs(x) / (b + 1); if (z > 0.35 + 0.6 * k) continue; const h = k > 0.6 ? 1 : 0.72; g.fillStyle = `rgba(${f.map(v => Math.round(v * h + 255 * (1 - h) * k * 0.4))},${(0.35 + 0.6 * k * z).toFixed(2)})`; g.fillRect(14 + x, y, 2, 2); } }
  return c;
});
const gischt = farbe => hol(`g${farbe}`, () => { const c = flaeche(48, 32), g = c.getContext('2d'), f = FARBEN[farbe]; for (let i = 0; i < 260; i++) { const a = rnd(i, 1, S) * 6.28, r = rnd(i, 2, S) ** 0.7; g.fillStyle = `rgba(${f},${(0.5 * (1 - r) + 0.08).toFixed(2)})`; g.fillRect(24 + Math.cos(a) * r * 23, 16 + Math.sin(a) * r * 15, 2, 2); } return c; });

// Höhe (in Feldern) und Farbe der Düse i zur Sekunde s: Jede Figur läuft drei bis fünf Sekunden
const FIGUREN = [(s, i) => 4 + 3 * Math.sin(s * 2.1 - i * Math.PI / 3), (s, i) => (Math.floor(s * 5) % 12 === i || (Math.floor(s * 5) + 6) % 12 === i ? 9.5 : 2.2), (s, i) => (i % 2 === Math.floor(s * 1.2) % 2 ? 8 : 2.6), s => 3 + 6.5 * Math.abs(Math.sin(s * 1.6)), (s, i) => 2.5 + 6 * Math.exp(-(((s * 4 - i + 24) % 12) ** 2) / 5)];
const PALETTE = [['blau', 'tuerkis'], ['violett', 'rosa'], ['weiss', 'gold'], ['tuerkis', 'violett']];
export function duesen(a, s) { // → je Düse [Höhe, Farbe] oder null, wenn kein Wasser kommt
  if (!a || a.id === 'stille') return null;
  if (a.id === 'sturm') return a.p < 0.35 ? null : DUESEN.map((_, i) => [1.4 + 3.4 * Math.abs(Math.sin(s * 2.7 + i * 2.3)) * weich((a.p - 0.35) * 4), 'weiss']);
  if (a.id === 'fassaden') return DUESEN.map((_, i) => [1 + 0.5 * Math.sin(s * 2 + i), 'blau']);
  if (a.id === 'schiff') return DUESEN.map((_, i) => [1.6 + 1.2 * Math.sin(s * 1.3 - i * 0.7), 'tuerkis']);
  if (a.id === 'finale') return DUESEN.map((_, i) => [(a.p < 0.8 ? 6 + 2.4 * Math.sin(s * 1.6 + i % 3) : 10.5) * (1 - weich((a.p - 0.88) / 0.12)), i % 3 ? 'gold' : 'rot']);
  const n = Math.floor(s / 3.5), q = s / 3.5 - n, P = PALETTE[n % 4], w = q < 0.12 ? q / 0.12 : 1, h = i => FIGUREN[n % 5](s, i), v = i => FIGUREN[(n + 4) % 5](s, i);
  return DUESEN.map((_, i) => [Math.max(0.6, v(i) * (1 - w) + h(i) * w) * weich(a.p * 12), P[(i + n) % 2]]);
}

const Z = { a: null, m: null, nah: 0, akt: '', schaut: 0, frage: 0, z0: 0, z: 0, x: 0, y: 0, u: null, name: '' };
const MUSIK = { stille: [{ f: 82, t: 1.6, type: 'sawtooth', g: 0.09 }], sturm: [{ f: 55, f2: 70, t: 1.2, type: 'sawtooth', g: 0.12 }], fontaenen: 'wave', fassaden: [523, 659, 784, 1047].map(f => ({ f, t: 0.12, type: 'triangle', g: 0.08 })), schiff: [{ f: 98, t: 0.9, type: 'sawtooth', g: 0.1 }, { f: 0, t: 0.2 }, { f: 98, t: 1.4, type: 'sawtooth', g: 0.1 }], finale: 'bells' };
// Wohin die Kamera schaut und wie viele Felder sie breit ist
export const KAMERA = { stille: [182, 196, 26], sturm: [181, 200, 40], fontaenen: [182, 203, 40], fassaden: [180, 176, 34], schiff: [181, 177, 40], finale: [182, 203, 44], licht: [180, 172, 34] };
const SCHIFF = p => 144 + p * 78, FAHRT = { fassaden: p => 157 + 46 * weich(p * 1.1), licht: p => 157 + 46 * weich(p * 1.1), schiff: p => Math.max(158, Math.min(206, SCHIFF(p) + 3)) }; // wohin sie dabei schwenkt

function takt(c, dt = 16) {
  const { L } = c, v = blickfeld(c), dach = c.karte === DACH, m = showMinute(L), a = m == null ? null : akt(m), hier = !!v && v.x1 > 118 && v.x0 < 250 && v.y1 > 100 && v.y0 < 262;
  Z.m = m; Z.a = a; Z.nah = klemm(Z.nah + (hier ? 1 : -1) * dt / 700); Z.name = c.s?.flags?.[H('logbuch')] === 7 && Math.floor(m * 6) % 2 ? 'Ahoi, Rüthers!' : parkname({ s: c.s }); // wer dem Kapitän das Logbuch wiedergebracht hat, wird gegrüßt
  if (a?.id !== Z.akt) { Z.akt = a?.id || ''; if (a && hier && a.m < 0.5) c.kx?.().env?.ton?.(MUSIK[a.id]); }
  // Zuschauer: Die Kamera zieht auf und geht am Ende zurück auf den Ausschnitt von vorher
  const K = a ? null : lauf(L, KURZ), was = a || (K && { id: 'licht', p: K.m / (K.m + K.rest) });
  Z.frage -= dt; if (Z.frage <= 0) { Z.frage = 200; Z.u = was && c.v ? c.kx?.().gerade?.().some(q => !q.ids && [ZUSCHAUEN, SCHAU].includes(q.akt?.id) && q.blatt) : false; }
  const steht = a && ruht(c, dt) > 2000 && (dach || (c.u && Math.hypot(c.u.x - INSEL[0], (c.u.y - 200) * 1.1) < 34)), los = !!was && (!!Z.u || steht); if (los && !Z.schaut) { Z.z0 = c.v.zoom; Z.x = (v.x0 + v.x1) / 2; Z.y = (v.y0 + v.y1) / 2; Z.z = Z.z0; }
  Z.schaut = klemm(Z.schaut + (los ? 1 : -1) * dt / 1400);
  if (!Z.schaut || !c.v) return;
  const breit = (v.x1 - v.x0) * c.v.zoom, [zx, zy, b] = KAMERA[was?.id || 'finale'], f = sanft() ? 1 : 1 - Math.exp(-dt / 900), u = c.u;
  const wx = FAHRT[was?.id] && !sanft() ? FAHRT[was.id](was.p) : zx, ziel = !los ? [u?.x ?? Z.x, u?.y ?? Z.y, Z.z0] : Z.u ? [wx, zy + b * 0.14, Math.min(Z.z0, breit / b)]
    : dach ? [u.x, u.y, Math.min(Z.z0, breit / 44)] : [Math.max(u.x - 18, Math.min(u.x + 18, wx)), zy - 3, Math.min(Z.z0, breit / 44)]; // wer nur dasteht, bleibt selbst im Bild; auf dem Dach hält die Karte die Mitte
  const g = los ? f : Math.min(1, dt / 260); Z.x += (ziel[0] - Z.x) * g; Z.y += (ziel[1] - Z.y) * g; Z.z += (ziel[2] - Z.z) * g;
}

const pfad = g => { g.beginPath(); for (const p of FASSADEN) { p.forEach(([x, y], i) => (i ? g.lineTo(x * T, y * T) : g.moveTo(x * T, y * T))); g.closePath(); } };
function motiv(g, im, was, t, k) { bilder(g, im, was, t, k * 0.3, false); bilder(g, im, was, t, k, true); } // hell auf den Fassaden; daneben liegt ein Rest der Figuren auf Dächern und Pflaster, aber keine Fläche: Die hätte eine Kante quer durchs Wasser
function bilder(g, im, was, t, k, fassade) { // k 0..1 = Helligkeit
  const [x0, y0, x1, y1] = ZIEL, W = x1 - x0, H = y1 - y0, z = (i, n) => rnd(i, n, S);
  g.save(); if (fassade) { pfad(g); g.clip(); } g.globalCompositeOperation = 'lighter';
  if (fassade) { g.globalAlpha = 0.55 * k; g.fillStyle = { wale: '#1E5FB4', fische: '#1E7FA8', quallen: '#4A2E9A', sterne: '#1C2C78', kompass: '#6A4A18', anker: '#1E5F8A', flocken: '#3A6FA8' }[was]; g.fillRect(x0 * T, y0 * T, W * T, H * T); }
  g.globalAlpha = 0.95 * k;
  if (was === 'wale') { for (let i = 0; i < 2; i++) { const p = (t / 15000 + i * 0.5) % 1; stueck(g, im, 'pwal', x0 - 9 + p * (W + 18), y0 + 7 + i * 4 + Math.sin(t / 1600 + i * 3) * 1.2, { gross: 3.4 - i, flip: true }); } }
  if (was === 'fische' || was === 'wale') for (let i = 0; i < (was === 'wale' ? 12 : 36); i++) { const r = z(i, 1) < 0.5 ? 1 : -1, p = (t / (7000 + 6000 * z(i, 2)) + z(i, 3)) % 1; stueck(g, im, `pfisch${1 + i % 3}`, r > 0 ? x1 + 2 - p * (W + 4) : x0 - 2 + p * (W + 4), y0 + 2 + z(i, 4) * (H - 4) + Math.sin(t / 500 + i) * 0.3, { flip: r < 0, gross: 1.8 + 0.9 * z(i, 5) }); }
  if (was === 'quallen') for (let i = 0; i < 30; i++) { const p = (t / (9000 + 5000 * z(i, 2)) + z(i, 3)) % 1; stueck(g, im, 'pqualle', x0 + 2 + z(i, 4) * (W - 4) + Math.sin(t / 900 + i) * 0.5, y1 - p * (H + 3) + 1, { gross: 1.7 + 1.1 * z(i, 5) + 0.08 * Math.sin(t / 260 + i) }); }
  if (was === 'sterne') for (let i = 0; i < 110; i++) { g.globalAlpha = k * (0.35 + 0.65 * Math.abs(Math.sin(t / 700 + i * 1.7))); stueck(g, im, 'pstern', x0 + z(i, 1) * W, y0 + z(i, 2) * H, { gross: 0.9 + 1.2 * z(i, 3) }); }
  if (was === 'kompass') for (const [x, y] of [[156, 172], [180.8, 167.4], [204, 172], [150, 182]]) stueck(g, im, 'pkompass', x, y, { gross: 2.4, dreh: t / 2600 * (x > 170 ? 1 : -1) });
  if (was === 'anker') for (let i = 0; i < 22; i++) { const p = klemm((t / 6000 + z(i, 1)) % 1 * 2); stueck(g, im, 'panker', x0 + 2 + i / 22 * W, y0 - 4 + (H * (0.35 + 0.5 * z(i, 2)) + 4) * weich(p), { gross: 2.1, dreh: Math.sin(t / 900 + i) * 0.2 }); }
  if (was === 'flocken') for (let i = 0; i < 80; i++) { const p = (t / (6000 + 5000 * z(i, 2)) + z(i, 3)) % 1; stueck(g, im, 'pflocke', x0 + z(i, 4) * W + Math.sin(t / 1100 + i) * 0.8, y0 + p * H, { gross: 1 + 0.8 * z(i, 5) }); }
  g.restore();
}
export function fontaene(g, i, h, farbe, t, k) {
  const [x, y] = DUESEN[i], X = Math.round(x * T), Y = Math.round(y * T), H = h * 1.35 * T, B = 34 + 5 * h;
  g.globalAlpha = k * 0.7; g.drawImage(gischt(farbe), X - 52, Y - 20, 104, 46);
  if (H < 14) return;
  g.globalAlpha = k; g.drawImage(strahl(farbe, Math.floor(t / 90 + i) % 4), Math.round(X - B / 2), Math.round(Y - H), Math.round(B), Math.round(H));
  const b = 40 + 11 * h; g.globalAlpha = 0.85 * k; g.drawImage(gischt(farbe), X - b / 2, Math.round(Y - H - b * 0.3), b, b * 0.6);
  g.fillStyle = `rgb(${FARBEN[farbe]})`; for (let j = 0; j < 14; j++) { const p = (t / 950 + j / 14 + i * 0.13) % 1, d = (j % 2 ? 1 : -1) * (6 + (4 + j % 5) * 1.6 * h * p); g.globalAlpha = k * (1 - p) * 0.95; g.fillRect(Math.round(X + d), Math.round(Y - H * (1 - p * p)), 5, 5); }
}

export default {
  id: 'hafenstadt-show', karten: Object.keys(LAGE), takt,
  hell(l, L, karte) { // Das Hafenviertel wird dunkel, damit man die Bilder sieht; im Finale gehen Lampen und Fenster wieder an
    if (!LAGE[karte] || !Z.nah) return l;
    const m = showMinute(L); if (m == null) return l;
    const k = 1 - 0.86 * weich(m / 0.6) * (1 - weich((m - 13.1) / 1.2)) * Z.nah;
    return { ...l, lampen: (l.lampen || 0) * k, fenster: (l.fenster || 0) * k, turmAus: m < 13.1 };
  },
  blick: karte => (LAGE[karte] && Z.schaut > 0 ? { x: Z.x, y: Z.y, zoom: Z.z } : null),
  kronen(g, c) {
    const v = blickfeld(c), { L, echt: t } = c, [ox, oy] = LAGE[c.karte] || LAGE.park; if (!DOM || !v) return;
    const a = Z.a, K = a ? null : lauf(L, KURZ); if (!a && !K) return;
    if (v.x1 < 140 || v.x0 > 222 || v.y1 < 155 || v.y0 > 226) return;
    const im = bogen(c); if (!im) return;
    const a0 = g.globalAlpha, still = sanft(), s = Z.m * 5; g.save();
    if (ox) { g.beginPath(); g.rect(-60 * T, -60 * T, 140 * T, 140 * T); g.rect(0.6 * T, 0, 11.6 * T, 12.2 * T); g.clip('evenodd'); g.translate(-ox * T, -oy * T); } // die Terrasse selbst liegt davor
    g.globalCompositeOperation = 'lighter';
    if (K) { motiv(g, im, motivVon(L, K.von), t, Math.min(weich(K.m / 0.35), weich(K.rest / 0.35))); g.restore(); g.globalAlpha = a0; return; }
    if (a.id === 'sturm' || a.id === 'schiff') { // Strudel: Schaumkronen drehen sich um die Insel
      const k = a.id === 'sturm' ? weich(a.p * 3) * (1 - weich((a.p - 0.92) / 0.08)) : 0.55; g.fillStyle = '#BFE8FF';
      for (let i = 0; i < 90; i++) { const r = 8.4 + 14 * rnd(i, 1, S), w = i * 2.4 + (still ? 0 : t / 1000 * (9 / r)), x = INSEL[0] + Math.cos(w) * r, y = INSEL[1] - 4 + Math.sin(w) * r * 0.82; if (!inSicht(v, x, y, 1) || x < 157 || x > 203.5 || y < 181 || y > 219.5) continue; g.globalAlpha = k * (0.2 + 0.4 * rnd(i, 2, S)); const l = 10 + 22 * rnd(i, 3, S), X = x * T, Y = y * T, dx = -Math.sin(w), dy = Math.cos(w) * 0.82; for (let j = 0; j < 4; j++) g.fillRect(Math.round(X + dx * l * j / 3), Math.round(Y + dy * l * j / 3), 7, 2); }
    }
    if (a.id === 'sturm') { // Regen aus Licht und Wetterleuchten auf den Fassaden, höchstens zweimal je Sekunde
      g.fillStyle = '#8FC4F0'; for (let i = 0; i < 70; i++) { const p = (t / (520 + 300 * rnd(i, 4, S)) + rnd(i, 5, S)) % 1, x = 150 + 60 * rnd(i, 6, S) - p * 3, y = 168 + 44 * rnd(i, 7, S) + p * 7; if (!inSicht(v, x, y, 1)) continue; g.globalAlpha = 0.34 * weich(a.p * 4) * (1 - p); g.fillRect(Math.round(x * T), Math.round(y * T), 2, 16); }
      if (!still) { const n = Math.floor(t / 900), q = (t % 900) / 900; if (rnd(n, 8, S) < 0.6 && q < 0.4) { g.save(); pfad(g); g.clip(); g.globalAlpha = 0.5 * (1 - q / 0.4) * weich(a.p * 5); g.fillStyle = '#BFD8FF'; g.fillRect(ZIEL[0] * T, ZIEL[1] * T, (ZIEL[2] - ZIEL[0]) * T, (ZIEL[3] - ZIEL[1]) * T); g.restore(); } }
    }
    if (a.id === 'fassaden') { // erst steigt das Meer an den Häusern, darin ziehen Wale, dann greift der Krake nach den Dächern
      const k = Math.min(weich(a.p * 7), 1 - weich((a.p - 0.94) / 0.06)); motiv(g, im, a.p < 0.62 ? 'wale' : 'fische', a.p < 0.62 ? a.m * 6500 + 1800 : t, k); // der Wal schwimmt mit der Kamera
      const q = weich((a.p - 0.55) / 0.2) * (1 - weich((a.p - 0.92) / 0.08)); if (q > 0) { g.save(); pfad(g); g.clip(); for (const [i, [x, y]] of [[152, 180], [158.5, 179], [167, 175], [181, 172], [195, 175], [201, 176.5], [207, 178]].entries()) { g.globalAlpha = 0.95 * q; stueck(g, im, 'parm', x + Math.sin(t / 800 + i) * 0.5, y + (1 - q) * 9, { fuss: true, gross: 2.3, flip: i % 2 === 1 }); } g.restore(); }
    }
    if (a.id === 'schiff') { // von West nach Ost über die Dächer am Nordufer, auf einem Streifen Wellen aus Licht
      const x = SCHIFF(a.p), y = 170 + (still ? 0 : Math.sin(t / 900) * 0.5), k = Math.min(weich(a.p * 8), 1 - weich((a.p - 0.93) / 0.07)); g.fillStyle = '#9FE0FF';
      for (let i = 0; i < 44; i++) { const q = x - 15 + i * 0.7, h = Math.sin(t / 420 + i * 0.8) * 0.35; g.globalAlpha = k * 0.6 * Math.sin(i / 43 * Math.PI); g.fillRect(Math.round(q * T), Math.round((y + 6.4 + h) * T), 16, 3); g.fillRect(Math.round((q - 0.4) * T), Math.round((y + 7.1 - h) * T), 12, 2); }
      g.globalAlpha = 0.9 * k; stueck(g, im, 'geisterschiff', x, y, { gross: 3, dreh: still ? 0 : Math.sin(t / 1300) * 0.05 });
      for (let i = 0; i < 16; i++) { const p = (t / 2400 + i / 16) % 1; g.globalAlpha = k * (1 - p) * 0.8; stueck(g, im, 'pstern', x - 9 - p * 12, y - 2 + 5 * Math.sin(i * 2.1) + p * 2, { gross: 0.7 }); }
    }
    const D = duesen(a, s); if (D) for (const i of [0, 11, 1, 10, 2, 9, 3, 8, 4, 7, 5, 6]) if (inSicht(v, DUESEN[i][0], DUESEN[i][1] - 4, 7)) fontaene(g, i, D[i][0], D[i][1], t, 1);
    if (a.id === 'finale') { // warmes Licht: Herzen steigen, auf dem Wasserschleier steht der Name des Parks
      const k = Math.min(weich((a.p - 0.12) * 5), 1 - weich((a.p - 0.95) / 0.05));
      for (let i = 0; i < 18; i++) { const p = (t / 5200 + rnd(i, 9, S)) % 1; g.globalAlpha = k * Math.sin(Math.PI * p) * 0.9; stueck(g, im, 'pherz', 158 + 46 * rnd(i, 10, S) + Math.sin(t / 700 + i), 217 - p * 34, { gross: 0.6 + 0.5 * rnd(i, 11, S) }); }
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 112px "Pixelify Sans", ui-monospace, monospace'; g.fillStyle = '#FFD98A'; g.globalAlpha = 0.95 * k; g.fillText?.(Z.name, 182 * T, 184.6 * T);
    }
    g.restore(); g.globalAlpha = a0;
  },
  licht(c) { // das Licht der Show fällt auf Wasser, Kai und Leute
    const v = c.view, a = Z.a; if (!v) return []; if (c.karte === DACH) { const f = a?.id === 'finale' ? [1, 0.78, 0.45] : [0.45, 0.8, 1]; return a && a.id !== 'stille' ? [[12, 12, 9, f, 0.4]] : []; } const K = a ? null : lauf(c.L, KURZ); if (!a && !K) return [];
    const o = [], f = n => FARBEN[n].map(q => q / 255), s = Z.m * 5, D = duesen(a, s);
    if (D) for (let i = 0; i < 12; i += 2) if (inSicht(v, ...DUESEN[i], 8)) o.push([DUESEN[i][0], DUESEN[i][1] - D[i][0] / 2, 3.5 + D[i][0] * 0.8, f(D[i][1]), 0.42]);
    if (K || a?.id === 'fassaden') for (const x of [154, 166, 181, 196, 206]) if (inSicht(v, x, 178, 9)) o.push([x, 178, 7, [0.35, 0.7, 1], 0.45]);
    if (a?.id === 'schiff') { const x = SCHIFF(a.p); if (inSicht(v, x, 174, 12)) o.push([x, 175, 11, [0.45, 0.85, 1], 0.7]); }
    if (a?.id === 'finale') o.push([182, 214, 22, [1, 0.78, 0.45], 0.5 * weich(a.p * 4)]);
    return o;
  },
};
