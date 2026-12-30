// Servicegänge im Bild: Karts, Transporter, Reinigungsmaschinen, Rettungswagen in jeder Fahrtrichtung, Brandtore, Schranken am Rohrbruch, Bremsspuren, Weg des eigenen Karts,
// der Fahrzeuglift in Fahrt, die Anzeige beim Fahren (Tempo, Gas, Bremse) und der Röntgenblick auf der Karte park. Was geschieht, rechnet ../gaenge/kart.js; hier wird nur gemalt.
import { PARK } from '../daten.gen.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { linien } from '../sim/netze/index.js';
import { park } from '../simwelt.js';
import { KNOTEN, KANTEN, TORE, ZUGAENGE, FELD, stelle, kmh, amGang } from '../gaenge/netz.js';
import { ARTEN, RECHTS } from '../gaenge/fahren.js';
import { male } from '../../ibiza/figuren.js';
import { R, takt, geparkt, KARTS, UNTEN, HUB, inKart, ZIELE, SITZE } from '../gaenge/kart.js';

const INK = '#1F2A33', T = 32, HAUT = ['#F0C8A0', '#C98F62', '#8A5A3C', '#E2B08A'];
// ---------- Körper ----------
// Eine Kiste am Boden (Mitte x, y in Pixeln, Winkel w, Länge l, Breite b), von z0 bis z1 Pixel hoch. Die Welt schaut schräg von oben: Höhe geht im Bild nach oben, man sieht Deckel und die Seiten, die zu uns zeigen
export function kiste(g, x, y, w, l, b, z0, z1, oben, seite, rand = INK) {
  const c = Math.cos(w), s = Math.sin(w), e = [[l / 2, -b / 2], [l / 2, b / 2], [-l / 2, b / 2], [-l / 2, -b / 2]].map(([p, q]) => [x + p * c - q * s, y + p * s + q * c]);
  g.strokeStyle = rand; g.lineWidth = 1.5; g.lineJoin = 'round';
  for (let i = 0; i < 4; i++) { const a = e[i], d = e[(i + 1) % 4]; if (d[0] - a[0] >= 0) continue; /* zeigt von uns weg */ g.fillStyle = typeof seite === 'function' ? seite(i) : seite; g.beginPath(); g.moveTo(a[0], a[1] - z0); g.lineTo(d[0], d[1] - z0); g.lineTo(d[0], d[1] - z1); g.lineTo(a[0], a[1] - z1); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = oben; g.beginPath(); e.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1] - z1)); g.closePath(); g.fill(); g.stroke();
}
export const an = (x, y, w, p, q) => [x + p * Math.cos(w) - q * Math.sin(w), y + p * Math.sin(w) + q * Math.cos(w)]; // Punkt am Fahrzeug: p nach vorn, q nach rechts
const rund = (g, x, y, r, f, rand = true) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (rand) { g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); } };
export function raeder(g, x, y, w, l, b) { for (const [p, q] of [[l * 0.32, -b / 2], [-l * 0.32, -b / 2], [l * 0.32, b / 2], [-l * 0.32, b / 2]]) { const e = an(x, y, w, p, q); kiste(g, e[0], e[1], w, 9, 4, 0, 8, '#2A2F33', '#17191B'); } }
function kopf(g, x, y, i, kappe) { rund(g, x, y, 5.5, HAUT[i % 4]); g.fillStyle = kappe; g.beginPath(); g.arc(x, y - 1, 5.5, Math.PI, 0); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); }
export const schatten = (g, x, y, w, l, b) => { const e = [[l / 2, -b / 2], [l / 2, b / 2], [-l / 2, b / 2], [-l / 2, -b / 2]].map(([p, q]) => an(x + 4, y + 5, w, p, q)); g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); e.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fill(); };
export const hell = (f, d) => { const n = parseInt(f.slice(1), 16), k = v => Math.max(0, Math.min(255, v + d)); return `rgb(${k(n >> 16)},${k((n >> 8) & 255)},${k(n & 255)})`; };
const KLASSE = { technik: '#E2B636', sicherheit: '#3474B8', ware: '#F2F2EC', reinigung: '#2E9E93', rettung: '#F4F4F0' }, LADUNG = [['#B98A54', '#8E6A40'], ['#C8452F', '#8F2F20'], ['#4C86C0', '#335E8A'], ['#7FA35A', '#5A7740']];

/** Ein Fahrzeug an x, y (Felder), Blick w. fahrer: Nummer oder null (leer) */
export function maleAuto(g, art, x, y, w, { farbe = '#E2B636', klasse = 'technik', nr = 0, fahrer = null, t = 0, faehrt = false } = {}) {
  const A = ARTEN[art], l = A.l * T, b = A.b * T, px = Math.round(x * T), py = Math.round(y * T), mit = fahrer != null;
  schatten(g, px, py, w, l, b); raeder(g, px, py, w, l, b);
  const P = (p, q, z = 0) => { const e = an(px, py, w, p, q); return [e[0], e[1] - z]; }, K = (p, q, ll, bb, z0, z1, o, s) => { const e = an(px, py, w, p, q); kiste(g, e[0], e[1], w, ll, bb, z0, z1, o, s); };
  // Aufbauten von hinten nach vorn malen: Was weiter oben im Bild steht, zuerst
  const reihe = teile => teile.map(q => [an(px, py, w, q[0], q[1])[1], q]).sort((a, c) => a[0] - c[0]).forEach(([, q]) => q[2](q[0], q[1]));
  if (art === 'gruppe' || art === 'kart') {
    const f = farbe, d = hell(f, -45), sitze = art === 'gruppe' ? [SITZE[0][0], SITZE[2][0]] : [-0.05];
    K(0, 0, l, b * 0.94, 4, 11, f, d); K(-l * 0.07, 0, l * 0.8, b * 0.76, 11, 11, '#4A5258', '#4A5258'); K(l * 0.42, 0, l * 0.14, b * 0.8, 11, 15, hell(f, 25), d); for (const q of [-1, 1]) K(l * 0.47, q * b * 0.28, 4, 6, 8, 13, '#FFF3B8', '#FFE27A');
    reihe([...sitze.flatMap(p => [[p * T - 13, 0, (a, q) => K(a, q, 5, b * 0.7, 11, 24, '#E9DFC4', '#BFB28C')], [p * T - 4, 0, (a, q) => K(a, q, 13, b * 0.7, 11, 16, '#E9DFC4', '#BFB28C')]]), [l * 0.35, 0, (a, q) => K(a, q, 2.5, b * 0.8, 13, 27, 'rgba(190,225,240,0.75)', 'rgba(190,225,240,0.45)')]]);
    if (mit) { const e = P(0, 0, 19); kiste(g, e[0], e[1] + 7, w, 8, 11, 0, 8, KLASSE[klasse], hell(KLASSE[klasse], -50)); kopf(g, e[0], e[1] - 6, fahrer, KLASSE[klasse]); }
    if (art === 'kart') { for (const [p, q] of [[l * 0.3, -b * 0.4], [-l * 0.4, -b * 0.4], [l * 0.3, b * 0.4], [-l * 0.4, b * 0.4]]) { const a = P(p, q, 11), e = P(p, q, 33); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(...a); g.lineTo(...e); g.stroke(); } K(-l * 0.05, 0, l * 0.82, b * 0.98, 33, 37, '#F4F4F0', f); }
  } else if (art === 'transporter') {
    const teile = [[l * 0.36, 0, (a, q) => { K(a, q, l * 0.27, b * 0.95, 5, 17, '#F2F2EC', '#D5D5CC'); K(a - 2, q, l * 0.22, b * 0.88, 17, 32, '#F7F7F2', '#9FD0EA'); const e = P(l * 0.36 - 2, 0, 40); if (mit) kopf(g, e[0], e[1] + 16, fahrer, '#C8452F'); }]];
    K(-l * 0.13, 0, l * 0.72, b * 0.96, 5, 10, '#8A939A', '#5E676E');
    const L = LADUNG[nr % 4], M = LADUNG[(nr + 1) % 4]; teile.push([-l * 0.02, -b * 0.2, (a, q) => K(a, q, l * 0.17, b * 0.4, 10, 25, ...L)], [-l * 0.02, b * 0.22, (a, q) => K(a, q, l * 0.17, b * 0.4, 10, 21, ...M)], [-l * 0.3, 0, (a, q) => K(a, q, l * 0.26, b * 0.78, 10, 28, ...M)]);
    reihe(teile);
  } else if (art === 'rettung') {
    K(0, 0, l, b * 0.96, 4, 16, '#F4F4F0', '#D8D8D2'); K(-l * 0.12, 0, l * 0.68, b * 0.92, 16, 32, '#F7F7F2', i => (i % 2 ? '#E9E9E3' : '#D0342C')); K(l * 0.34, 0, l * 0.2, b * 0.84, 16, 27, '#9FD0EA', '#6FA9C6');
    const an1 = Math.floor(t / 160) % 2, e = P(-l * 0.02, 0, 35); for (const s of [-1, 1]) { const q = P(-l * 0.02, s * b * 0.26, 34); rund(g, q[0], q[1], 4, (s > 0) === !!an1 ? '#5FB4FF' : '#1E4C86'); } if (an1) { g.fillStyle = 'rgba(95,180,255,0.16)'; g.beginPath(); g.arc(e[0], e[1], 62, 0, 7); g.fill(); }
  } else { // Reinigungsmaschine: Bürsten vorn, Tank hinten
    const f = '#2E9E93', d = '#1F6E67', dreh = faehrt ? t / 90 : 0; for (const s of [-1, 1]) { const q = P(l * 0.42, s * b * 0.3, 1); rund(g, q[0], q[1], 8, '#E2B636'); g.strokeStyle = '#8A6A14'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { const a = dreh * s + i * Math.PI / 4; g.beginPath(); g.moveTo(q[0] - Math.cos(a) * 7, q[1] - Math.sin(a) * 7); g.lineTo(q[0] + Math.cos(a) * 7, q[1] + Math.sin(a) * 7); g.stroke(); } }
    reihe([[-l * 0.22, 0, (a, q) => K(a, q, l * 0.5, b * 0.9, 5, 24, f, d)], [l * 0.16, 0, (a, q) => K(a, q, l * 0.3, b * 0.84, 5, 14, hell(f, 30), d)]]);
    if (mit) { const e = P(art === 'kehrgross' ? 0 : l * 0.08, 0, 24); kiste(g, e[0], e[1] + 7, w, 8, 11, 0, 8, f, d); kopf(g, e[0], e[1] - 6, fahrer, '#E2B636'); } }
}
// Scheinwerfer: heller Boden davor, kein Verlauf je Bild
function kegel(g, x, y, w, l) { for (const [a, b, f] of [[3.6, 1.5, 0.07], [2.4, 1, 0.09]]) { const e = [an(x * T, y * T, w, l / 2, -9), an(x * T, y * T, w, l / 2 + a * T, -b * T), an(x * T, y * T, w, l / 2 + a * T, b * T), an(x * T, y * T, w, l / 2, 9)]; g.fillStyle = `rgba(255,240,190,${f})`; g.beginPath(); e.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fill(); } }

const im = (v, x, y, r = 3) => x > v.x0 - r && x < v.x1 + r && y > v.y0 - r && y < v.y1 + r;
// ---------- Brandtore ----------
function maleTor(g, T0, zu) {
  const [x, y] = T0.at, w = Math.atan2(T0.dir[1], T0.dir[0]), quer = w + Math.PI / 2, px = x * T, py = y * T, H = 54;
  if (zu > 0) { // Rolltor: fährt von oben herab
    const z0 = H * (1 - zu); kiste(g, px, py, quer, 3.5 * T, 5, z0, H, '#7C858C', '#9AA3AA'); const a = an(px, py, quer, -1.7 * T, 2.5), b = an(px, py, quer, 1.7 * T, 2.5); g.strokeStyle = 'rgba(31,42,51,0.35)'; g.lineWidth = 1; for (let z = z0 + 7; z < H; z += 7) { g.beginPath(); g.moveTo(a[0], a[1] - z); g.lineTo(b[0], b[1] - z); g.stroke(); }
    for (let i = 0; i < 10; i++) { const u = i / 10, r = (i + 1) / 10; g.fillStyle = i % 2 ? INK : '#F2C230'; g.beginPath(); g.moveTo(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - z0); g.lineTo(a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r - z0); g.lineTo(a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r - z0 - 6); g.lineTo(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - z0 - 6); g.closePath(); g.fill(); }
    if (zu > 0.98 && Math.abs(Math.cos(quer)) > 0.3) { const m = [a[0] + (b[0] - a[0]) * 0.22, a[1] + (b[1] - a[1]) * 0.22]; g.fillStyle = '#2F8E57'; g.fillRect(m[0] - 9, m[1] - 34, 18, 34); g.strokeStyle = INK; g.strokeRect(m[0] - 9, m[1] - 34, 18, 34); g.fillStyle = '#F4F4F0'; g.fillRect(m[0] + 3, m[1] - 18, 3, 5); } // Schlupftür für Fußgänger
  }
}
const lampe = (g, [x, y], t) => { const an1 = Math.floor(t / 300) % 2, px = x * T, py = y * T - 58; rund(g, px, py, 7, an1 ? '#FF4B32' : '#7A1E14'); if (an1) { g.fillStyle = 'rgba(255,75,50,0.13)'; g.beginPath(); g.arc(px, py + 30, 70, 0, 7); g.fill(); } }; // über der grünen Lampe im Kartenbild
// Gesperrtes Gangstück: rot-weiße Schranke an beiden Enden, in der Mitte steht Wasser
function maleSperre(g, nr, v, t) {
  const K = KANTEN[nr], a = KNOTEN[K.a], b = KNOTEN[K.b], w = Math.atan2(b[1] - a[1], b[0] - a[0]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  for (const [q, s] of [[a, 1], [b, -1]]) { const x = q[0] + Math.cos(w) * 4 * s, y = q[1] + Math.sin(w) * 4 * s; if (!im(v, x, y)) continue; for (let i = -3; i < 3; i++) { const e = an(x * T, y * T, w + Math.PI / 2, (i + 0.5) * 17, 0); kiste(g, e[0], e[1], w + Math.PI / 2, 17, 5, 12, 21, i % 2 ? '#D0342C' : '#F4F4F0', i % 2 ? '#A3271F' : '#D5D5CC'); } for (const s2 of [-1, 1]) { const e = an(x * T, y * T, w + Math.PI / 2, s2 * 50, 0); rund(g, e[0], e[1] - 28, 5, Math.floor(t / 350) % 2 === (s2 > 0 ? 0 : 1) ? '#FFB020' : '#7A5410'); } }
  maleWasser(g, m, w, v, t);
}
// Wasser aus einem geplatzten Rohr: eine Lache, darüber Spritzer
function maleWasser(g, m, w, v, t) {
  if (!im(v, ...m, 9)) return;
  g.fillStyle = 'rgba(67,150,205,0.55)'; for (let i = -4; i <= 4; i++) { const e = [m[0] + Math.cos(w) * i * 1.6, m[1] + Math.sin(w) * i * 1.6]; g.beginPath(); g.ellipse(e[0] * T, e[1] * T, 42 - Math.abs(i) * 4, 26 - Math.abs(i) * 2, w, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(225,245,255,0.8)'; for (let i = 0; i < 18; i++) { const p = (t / 700 + i / 18) % 1, r = (i % 6 - 2.5) * 9; g.fillRect(m[0] * T + r * p * 1.6, m[1] * T - 46 * (1 - (2 * p - 1) ** 2) * 0.9 - 6 + 20 * p, 3, 4); }
}

// ---------- Anzeige beim Fahren ----------
let tafel = null;
function anzeige(c, id) {
  const stage = c.v?.stage; if (!stage || typeof document === 'undefined') return;
  if (!id) { if (tafel) tafel.el.hidden = true; return; }
  if (!tafel || tafel.stage !== stage) {
    const el = document.createElement('div'); el.className = 'pw-gaenge-fahrt'; el.innerHTML = '<button class="pw-gaenge-bremse" aria-label="Bremse, gedrückt halten">Bremse</button><div class="pw-gaenge-tacho" aria-live="off"><b>0</b><i>km/h</i><span></span><em><u></u></em></div><button class="pw-gaenge-gas" aria-label="Gas, gedrückt halten">Gas</button>';
    for (const [k, n] of [['bremse', '.pw-gaenge-bremse'], ['gas', '.pw-gaenge-gas']]) { const b = el.querySelector(n), auf = e => { R[k] = true; b.classList.add('an'); try { b.setPointerCapture(e.pointerId); } catch { /* Taste statt Finger */ } e.preventDefault(); e.stopPropagation(); /* sonst greift sich die Karte den Finger */ }, los = () => { R[k] = false; b.classList.remove('an'); }; b.addEventListener('pointerdown', auf); for (const e of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) b.addEventListener(e, los); b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') auf(e); }); b.addEventListener('keyup', los); b.addEventListener('contextmenu', e => e.preventDefault()); }
    stage.appendChild(el); tafel = { el, stage, b: el.querySelector('b'), s: el.querySelector('span'), u: el.querySelector('u'), alt: '' };
  }
  tafel.el.hidden = false;
  const f = R.eigen, v = Math.round(kmh(f?.v || 0)), m = R.naechste, vor = { kreuzung: 'Kreuzung, 20', zugang: 'Zugang, Schritt', knick: 'Kurve, 20', tor: 'Brandtor zu' }[m?.art];
  const text = !f?.faehrt ? 'Tippt an, wohin.' : m && m.d < 45 ? `${vor} · ${Math.round(m.d / 5) * 5} m` : R.ziel?.name || 'Freie Fahrt, 45', neu = `${v}|${text}|${Math.round(R.akku)}`;
  if (neu !== tafel.alt) { tafel.alt = neu; tafel.b.textContent = v; tafel.s.textContent = text; tafel.u.style.width = `${Math.round(R.akku)}%`; tafel.u.className = R.akku < 20 ? 'leer' : ''; tafel.el.classList.toggle('zuschnell', !!f?.faehrt && !!m && m.d < 6 && f.v > m.v * 1.3); }
}

// ---------- Schichten ----------
const nachY = (g, l) => l.sort((a, b) => a[0] - b[0]).forEach(x => x[1](g));
export const unten = {
  id: 'gaenge', karten: [UNTEN], takt(c, dt) { takt(c, dt); anzeige(c, inKart(c.s)); }, geht() { if (tafel) { tafel.el.remove(); tafel = null; } R.gas = R.bremse = false; R.hub = null; },
  blick(karte) { const f = R.eigen; if (karte !== UNTEN || !f?.faehrt) return null; const a = Math.min(4, f.v * 0.45); return { x: f.x + Math.cos(f.wBild) * a, y: f.y + Math.sin(f.wBild) * a * 1.3 }; }, // die Kamera schaut voraus
  boden(g, c) {
    const v = c.view, f = R.eigen;
    for (const q of R.spuren) if (im(v, q.x, q.y, 14)) { const e = 1 - (R.t - q.t) / 90; if (e <= 0) continue; g.strokeStyle = `rgba(18,16,15,${0.55 * e})`; g.lineWidth = 5; for (const s of [-0.42, 0.42]) { const a = an(q.x * T, q.y * T, q.w, 0, s * T), b = an(q.x * T, q.y * T, q.w, q.l * T, s * T); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } }
    for (const o of R.V.autos) if (o.art === 'kehr' && im(v, o.x, o.y, 8)) { g.strokeStyle = 'rgba(190,225,240,0.22)'; g.lineWidth = 34; const a = stelle(o.weg, Math.max(0, o.s - 6), o.quer); g.beginPath(); g.moveTo(a.x * T, a.y * T); g.lineTo(o.x * T, o.y * T); g.stroke(); } // nasser Streifen
    if (f?.faehrt) for (let i = 0; i < 9; i++) { const s = Math.ceil(f.s / 2.4) * 2.4 + 1.2 + i * 2.4; if (s > f.weg.len - 0.5) break; const p = stelle(f.weg, s, RECHTS), a = 0.85 - i * 0.08; g.strokeStyle = `rgba(255,205,60,${a})`; g.lineWidth = 4; g.beginPath(); g.moveTo(...an(p.x * T, p.y * T, p.w, -5, -9)); g.lineTo(...an(p.x * T, p.y * T, p.w, 5, 0)); g.lineTo(...an(p.x * T, p.y * T, p.w, -5, 9)); g.stroke(); }
    for (const nr of R.sperren) maleSperre(g, nr, v, c.t);
    for (const m of R.lecks) { const k = KANTEN[amGang(m).kante], [a, b] = [KNOTEN[k.a], KNOTEN[k.b]]; maleWasser(g, m, Math.atan2(b[1] - a[1], b[0] - a[0]), v, c.t); }
  },
  figuren(g, c) {
    const v = c.view, l = [], f = R.eigen;
    for (const o of R.V.autos) if (im(v, o.x, o.y)) l.push([o.y, h => { if (o.art !== 'kehr') kegel(h, o.x, o.y, o.w, ARTEN[o.art].l * T); maleAuto(h, o.art, o.x, o.y, o.w, { farbe: o.lack || KLASSE[o.klasse], klasse: o.klasse, nr: o.farbe, fahrer: o.raus > 0 ? null : o.fahrer, t: c.t, faehrt: o.v > 0.2 }); }]);
    for (const o of R.V.autos) if (o.raus > 0 && !o.ohneMann && im(v, o.x, o.y)) { // ausgestiegen: Er steht neben seinem Wagen, auf der Seite der Gruppe
      const u = c.u || o, q = -Math.sin(o.w) * (u.x - o.x) + Math.cos(o.w) * (u.y - o.y) < 0 ? -1 : 1, [x, y] = an(o.x, o.y, o.w, ARTEN[o.art].l * 0.2, q * (ARTEN[o.art].b / 2 + 0.5));
      l.push([y + 0.2, h => male(h, o.mann ||= { seed: o.fahrer, def: { look: { hemd: KLASSE[o.klasse], hut: 'kappe' } } }, { haltung: 'steht', dx: u.x - x, dy: u.y - y }, x * T, y * T, c.t)]);
    }
    for (const q of geparkt(c.s, c.L, UNTEN)) if (im(v, q.x, q.y)) l.push([q.y, h => maleAuto(h, KARTS[q.id].art || 'gruppe', q.x, q.y, q.w, { farbe: KARTS[q.id].farbe, t: c.t })]);
    for (const t0 of TORE) if ((R.tor[t0.nr] > 0 || R.zu[t0.nr]) && im(v, ...t0.at)) l.push([t0.at[1], h => maleTor(h, t0, R.tor[t0.nr])]);
    if (f && !f.weg?.x) l.push([f.y - 0.4, h => { kegel(h, f.x, f.y, f.wBild, 3 * T); maleAuto(h, f.art, f.x, f.y, f.wBild, { farbe: KARTS[R.id]?.farbe, t: c.t, faehrt: f.v > 0.2 }); }]);
    nachY(g, l);
  },
  kronen(g, c) { for (const t0 of TORE) if ((R.tor[t0.nr] > 0 || R.zu[t0.nr]) && im(c.view, ...t0.at)) lampe(g, t0.at, c.t); if (R.hub) maleHub(g, c, R.hub); },
  licht(c) { return [...R.V.autos, ...(R.eigen ? [R.eigen] : [])].filter(o => im(c.view, o.x, o.y)).map(o => [o.x + Math.cos(o.w) * 2, o.y + Math.sin(o.w) * 2, 3, [1, 0.94, 0.75], 0.5]); },
};
// Der Hub: Schachtwände ziehen vorbei, die Warnleuchten drehen sich, am Ende wird es hell (hinauf) oder dunkel (hinab)
function maleHub(g, c, h) {
  const x = h.x * T, y = h.y * T, p = 1 - h.rest / HUB, B = 2.4 * T, H = 2.9 * T, v = c.view, rand = [[v.x0 * T, v.y0 * T, (v.x1 - v.x0) * T, y - H - v.y0 * T], [v.x0 * T, y + H, (v.x1 - v.x0) * T, v.y1 * T - y - H], [v.x0 * T, y - H, x - B - v.x0 * T, 2 * H], [x + B, y - H, v.x1 * T - x - B, 2 * H]];
  g.fillStyle = `rgba(10,13,16,${Math.min(0.93, p * 5, (1 - p) * 5 + 0.2)})`; for (const r of rand) g.fillRect(...r); // ringsum dunkel: nur noch der Schacht
  const s = (h.hinauf ? 1 : -1) * (c.t / 9) % 64; for (const q of [x - B - 14, x + B]) { g.fillStyle = '#59636B'; g.fillRect(q, y - H, 14, 2 * H); for (let i = -1; i < 2 * H / 64 + 1; i++) { const a = y - H + i * 64 + ((s + 64) % 64), z0 = Math.max(y - H, a), z1 = Math.min(y + H, a + 32); if (z1 > z0) { g.fillStyle = '#F2C230'; g.fillRect(q + 2, z0, 10, z1 - z0); } } }
  g.strokeStyle = '#F2C230'; g.lineWidth = 5; g.strokeRect(x - B, y - H, 2 * B, 2 * H);
  for (const [a, b] of [[-B, -H], [B, -H], [-B, H], [B, H]]) { const an1 = (c.t / 260 + (a > 0 ? 1 : 0)) % 2 < 1; rund(g, x + a, y + b, 7, an1 ? '#FFB020' : '#7A5410'); }
  g.fillStyle = INK; g.fillRect(x - 46, y - H - 34, 92, 24); g.fillStyle = '#FFCD3C'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText?.(`${h.hinauf ? 'AUF' : 'AB'}  ${Math.max(0, h.rest).toFixed(1)} s`, x, y - H - 17);
  if (p > 0.85) { g.fillStyle = h.hinauf ? `rgba(240,246,250,${(p - 0.85) * 5})` : `rgba(8,10,12,${(p - 0.85) * 6})`; g.fillRect(v.x0 * T, v.y0 * T, (v.x1 - v.x0) * T, (v.y1 - v.y0) * T); }
}

// ---------- Röntgenblick (Karte park) ----------
export const NETZE = [['strom', 'Strom'], ['daten', 'Daten'], ['wasser', 'Wasser'], ['trinkwasser', 'Trinkwasser'], ['waerme', 'Fernwärme'], ['kaelte', 'Kälte']];
const RAUM = ZIELE.filter(z => z.art !== 'zugang' && z.art !== 'fahrzeuglift').map(z => ({ name: z.name, r: ORTE[z.id].rect }));
let rohre = null, rohreAb = 0;
export function rohrnetz(k) { const S = park(k); if (!S?.z?.m?.netze) return null; try { const l = linien(S.z.m.netze, { PARK, lies: S.lies }); return NETZE.flatMap(([n], i) => l[n].filter(q => q.art !== 'anschluss').map(q => ({ netz: n, farbe: q.farbe, zustand: q.zustand, i, a: q.punkte[0].map(z => z / FELD), b: q.punkte[1].map(z => z / FELD) }))); } catch { return null; } }
const strich = (g, a, b, f, d) => { g.strokeStyle = f; g.lineWidth = d; g.beginPath(); g.moveTo(a[0] * T, a[1] * T); g.lineTo(b[0] * T, b[1] * T); g.stroke(); };
const sichtbar = (v, a, b) => Math.max(a[0], b[0]) > v.x0 - 2 && Math.min(a[0], b[0]) < v.x1 + 2 && Math.max(a[1], b[1]) > v.y0 - 2 && Math.min(a[1], b[1]) < v.y1 + 2;
/** Steht unter dem Ausschnitt v kein Gang und kein Raum: Richtung und Meter zum nächsten Gang, sonst null */
export function wegweiser(v, u) {
  const imBlick = K => { const a = KNOTEN[K.a], b = KNOTEN[K.b]; if (!sichtbar(v, a, b)) return false; for (let s = 0; s <= K.l; s++) if (im(v, a[0] + (b[0] - a[0]) * s / K.l, a[1] + (b[1] - a[1]) * s / K.l, 0)) return true; return false; }; // schräge Gänge: Punkt für Punkt
  if (KANTEN.some(imBlick) || RAUM.some(q => q.r[2] > v.x0 && q.r[0] < v.x1 && q.r[3] > v.y0 && q.r[1] < v.y1)) return null;
  const q = amGang([u.x, u.y]); return { w: Math.atan2(q.y - u.y, q.x - u.x), m: Math.round(q.d * FELD) };
}
export const roentgen = {
  id: 'gaenge-roentgen', karten: ['park'], takt(c, dt) { takt(c, dt); if (c.s.flags['eigentuemer-roentgen'] && c.u) { R.V.takt(Math.min(dt, 100) / 1000, { p: [c.u.x, c.u.y], min: R.min, leute: [], zu: nr => R.tor[nr] > 0.25, gesperrt: R.sperren, einsatz: R.einsatz, tore: R.tore }); if (c.echt >= rohreAb) { rohreAb = c.echt + 5000; rohre = rohrnetz(c.kx()); } } }, geht() { rohreAb = 0; R.hub = null; },
  figuren(g, c) { if (!c.s) return; const id = inKart(c.s); for (const q of geparkt(c.s, c.L, 'park')) if (im(c.view, q.x, q.y)) maleAuto(g, KARTS[q.id].art || 'gruppe', q.x, q.y, q.w, { farbe: KARTS[q.id].farbe, t: c.t }); const m = id && c.s.fzg[id]; if (m && c.u) maleAuto(g, KARTS[id].art || 'gruppe', c.u.x, c.u.y, m.w || 0, { farbe: KARTS[id].farbe, t: c.t, faehrt: true }); },
  kronen(g, c) {
    if (R.hub) maleHub(g, c, R.hub);
    if (!c.s?.flags['eigentuemer-roentgen'] || !c.view) return;
    const v = c.view; g.fillStyle = 'rgba(8,20,34,0.62)'; g.fillRect(v.x0 * T, v.y0 * T, (v.x1 - v.x0) * T, (v.y1 - v.y0) * T); g.lineCap = 'round';
    for (const K of KANTEN) { const a = KNOTEN[K.a], b = KNOTEN[K.b]; if (sichtbar(v, a, b)) { strich(g, a, b, 'rgba(120,205,235,0.55)', 4.1 * T); strich(g, a, b, 'rgba(20,42,60,0.92)', 3.8 * T); } }
    for (const q of RAUM) if (q.r[2] > v.x0 && q.r[0] < v.x1 && q.r[3] > v.y0 && q.r[1] < v.y1) { g.fillStyle = 'rgba(28,62,86,0.9)'; g.fillRect(q.r[0] * T, q.r[1] * T, (q.r[2] - q.r[0] + 1) * T, (q.r[3] - q.r[1] + 1) * T); g.strokeStyle = 'rgba(120,205,235,0.8)'; g.lineWidth = 2; g.strokeRect(q.r[0] * T, q.r[1] * T, (q.r[2] - q.r[0] + 1) * T, (q.r[3] - q.r[1] + 1) * T); c.v?.label?.((q.r[0] + q.r[2] + 1) / 2 * T, (q.r[1] + q.r[3] + 1) / 2 * T, q.name, '#CFEFFF', 11); }
    for (const q of rohre || []) if (sichtbar(v, q.a, q.b)) { const w = Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]), d = (q.i - 2.5) * 0.42, o = [-Math.sin(w) * d, Math.cos(w) * d], a = [q.a[0] + o[0], q.a[1] + o[1]], b = [q.b[0] + o[0], q.b[1] + o[1]], kaputt = q.zustand === 'defekt'; g.globalAlpha = q.zustand === 'ok' ? 0.95 : kaputt ? (Math.floor(c.t / 250) % 2 ? 1 : 0.25) : 0.3; strich(g, a, b, kaputt ? '#FF3B2E' : q.farbe, kaputt ? 8 : 4); if (q.zustand === 'ok') { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(l / 3); g.fillStyle = '#FFFFFF'; for (let i = 0; i < n; i++) { const p = ((i + c.t / 1400 * (q.i % 2 ? 1 : -1)) / n % 1 + 1) % 1; g.fillRect((a[0] + (b[0] - a[0]) * p) * T - 2, (a[1] + (b[1] - a[1]) * p) * T - 2, 4, 4); } } g.globalAlpha = 1; } // Tropfen, Pakete, Kilowatt: Es fließt
    for (const o of R.V.autos) if (im(v, o.x, o.y)) maleAuto(g, o.art, o.x, o.y, o.w, { farbe: KLASSE[o.klasse], klasse: o.klasse, nr: o.farbe, fahrer: o.fahrer, t: c.t, faehrt: o.v > 0.2 });
    for (const Z of ZUGAENGE) if (im(v, ...Z.at)) { rund(g, Z.at[0] * T, Z.at[1] * T, 11, Z.lift ? '#F2C230' : '#2F8E57'); c.v?.label?.(Z.at[0] * T, Z.at[1] * T - 20, Z.name, '#FFE9A8', 11); }
    for (const t0 of TORE) if (im(v, ...t0.at)) { const w = Math.atan2(t0.dir[1], t0.dir[0]) + Math.PI / 2; strich(g, an(t0.at[0], t0.at[1], w, -1.8, 0), an(t0.at[0], t0.at[1], w, 1.8, 0), R.zu[t0.nr] ? '#FF3B2E' : '#E07A5F', 6); }
    const w = c.u && wegweiser(v, c.u); if (w) { const [x, y] = [c.u.x * T, c.u.y * T], p = an(x, y, w.w, 74, 0); strich(g, an(c.u.x, c.u.y, w.w, 1.5, 0), an(c.u.x, c.u.y, w.w, 2.4, 0), '#78CDEB', 6); g.fillStyle = '#78CDEB'; g.beginPath(); for (const [i, [a, b]] of [[22, 0], [0, -13], [0, 13]].entries()) g[i ? 'lineTo' : 'moveTo'](...an(...p, w.w, a, b)); g.fill(); c.v?.label?.(x, y - 62, `Hier ist kein Gang. Der nächste: ${w.m} m`, '#CFEFFF', 12); }
  },
};
export default [unten, roentgen];
