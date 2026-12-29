// Drohne vom Verwaltungsdach: Livebild über dem ganzen Park mit der gebackenen Karte (js/quest/boden.js), Wärmebild mit den Gästen der Simulation, Störfälle als Marke. Ziehen fliegt. Die Drohnen melden nur
import { kartenEbene } from '../../quest/boden.js';
import { KARTEN } from '../karten/index.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { gaeste, stoerfaelle } from '../simwelt.js';
import { fach } from './stand.js';

const ZOOM = 0.42, T = 32, N = KARTEN.park.layouts[0].map.length, B = KARTEN.park.layouts[0].map[0].length;
export const F = { an: false, nr: 1, x: 367, y: 340, waerme: true, akku: 100, ziel: null, el: null, hoch: 0 };
export const starte = (nr, x, y) => Object.assign(F, { an: true, nr, x, y, akku: 100, ziel: null, hoch: 1700 }); // erst hebt sie sichtbar ab, dann kommt das Bild; der Rest passiert in takt
const NAMEN = Object.entries(ORTE).filter(([id, o]) => /^park\.[a-z0-9-]+$/.test(id) && !['zone', 'gang'].includes(o.kind) && o.rect).map(([, o]) => ({ name: o.name, x: (o.rect[0] + o.rect[2]) / 2, y: (o.rect[1] + o.rect[3]) / 2, r: o.rect }));
/** Was die Drohne unter sich hat: { ort, leute, falle: [Störfall …] } */
export function sicht(k, x, y) { const l = (gaeste(k, x, y, 26)?.figuren || []).map(q => ({ x: q.feld[0], y: q.feld[1], n: q.personen, art: q.art })); return { ort: NAMEN.map(o => ({ o, d: Math.max(0, o.r[0] - x, x - o.r[2], 0) + Math.max(0, o.r[1] - y, y - o.r[3], 0) + Math.hypot(o.x - x, o.y - y) * 0.2 })).sort((a, b) => a.d - b.d)[0]?.o.name || 'Park', leute: l.reduce((n, g) => n + g.n, 0), gruppen: l, falle: stoerfaelle(k).filter(a => Math.hypot(a.ort.x - x, a.ort.y - y) < 40) }; }
export function lande(s) { F.an = false; if (s) fach(s).drohne = null; if (F.el) { F.el.remove(); F.el = null; for (const e of F.ebenen || []) e.weg(); F.ebenen = null; } }
function baue(stage) {
  const el = document.createElement('div'); el.className = 'pw-betriebshof-drohne'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Livebild der Drohne');
  el.innerHTML = '<div class="pw-betriebshof-bild"><div class="q-karte"></div><div class="q-karte"></div></div><canvas></canvas><div class="pw-betriebshof-kopf"><b></b><span></span></div><p></p><div class="pw-betriebshof-fuss"><button data-a="waerme">Wärmebild</button><button data-a="fall">Zum Störfall</button><button data-a="ende">Landen</button></div>';
  let zug = null; const halt = e => { e.stopPropagation(); };
  el.addEventListener('pointerdown', e => { halt(e); if (e.target.closest('button')) return; zug = [e.clientX, e.clientY]; try { el.setPointerCapture(e.pointerId); } catch { /* Taste */ } });
  el.addEventListener('pointermove', e => { halt(e); if (!zug) return; F.x -= (e.clientX - zug[0]) / (ZOOM * T); F.y -= (e.clientY - zug[1]) / (ZOOM * T); F.ziel = null; zug = [e.clientX, e.clientY]; });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => { halt(e); zug = null; });
  for (const n of ['click', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'wheel']) el.addEventListener(n, halt, { passive: true });
  el.addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (a === 'waerme') F.waerme = !F.waerme; else if (a === 'ende') F.schluss = true; else if (a === 'fall' && F.fall) F.ziel = [F.fall.ort.x, F.fall.ort.y]; });
  (stage.querySelector('.iw') || stage).appendChild(el); F.el = el; /* über den Anzeigen, unter jedem Gespräch */ F.ebenen = [...el.querySelectorAll('.q-karte')].map((d, i) => kartenEbene(d, ['base', 'top'][i]));
}
let bildAb = 0, mess = null;
/** je Bild aus der Bildschicht des Dachs */
export function takt(c, dt) {
  if (!F.an) { if (F.el) lande(c.s); return; }
  if (F.hoch > 0) { F.hoch -= dt; return; }
  const stage = c.v?.stage; if (!stage || typeof document === 'undefined') return; if (!F.el) { F.waerme = c.L.wetter.dark > 0.4; baue(stage); }
  F.akku -= dt / 1200; // zwei Minuten je Ladung
  if (F.ziel) { const dx = F.ziel[0] - F.x, dy = F.ziel[1] - F.y, d = Math.hypot(dx, dy), v = Math.min(d, 40 * dt / 1000); if (d < 0.5) F.ziel = null; else { F.x += dx / d * v; F.y += dy / d * v; } }
  F.x = Math.max(8, Math.min(B - 8, F.x)); F.y = Math.max(12, Math.min(N - 12, F.y));
  const el = F.el, w = el.clientWidth || 412, h = el.clientHeight || 780, z = ZOOM, schweb = Math.sin(c.t / 700) * 3, tx = w / 2 - F.x * T * z + schweb, ty = h / 2 - F.y * T * z + Math.cos(c.t / 900) * 2, dpr = window.devicePixelRatio || 1, l = { tx, ty, zoom: z, dpr, x0: -tx / z, y0: -ty / z, x1: (w - tx) / z, y1: (h - ty) / z };
  for (const e of F.ebenen) e.zeige(KARTEN.park.bake, { w: B * T, h: N * T }, l);
  el.classList.toggle('waerme', F.waerme); const W = c.L.wetter; el.firstChild.style.filter = F.waerme ? '' : `brightness(${(1 - (W.dark || 0) * 0.6 + (W.decke || 0) * 0.12).toFixed(2)}) saturate(${(1 - (W.decke || 0) * 0.6).toFixed(2)})`;
  if (c.echt >= bildAb) { bildAb = c.echt + 400; const k = c.kx(); mess = sicht(k, F.x, F.y); F.fall = stoerfaelle(k)[0] || null; fach(c.s).drohne = { nr: F.nr, x: F.x, y: F.y, ab: 0, bis: c.L.tag * 1440 + c.L.min + 1 };
    const [b, sp] = el.querySelectorAll('.pw-betriebshof-kopf > *'); b.textContent = mess.ort; sp.textContent = `Drohne ${F.nr} · ${Math.max(0, Math.round(F.akku))} % · ${mess.leute} Personen im Bild`; el.querySelector('p').textContent = mess.falle[0] ? `Gemeldet: ${mess.falle[0].name}. ${mess.falle[0].text}` : F.akku < 15 ? 'Ladung niedrig. Sie kommt gleich von selbst zurück.' : 'Ziehen fliegt. Die Drohne meldet nur, entscheiden tut die Zentrale.'; el.querySelector('[data-a=fall]').hidden = !F.fall; }
  const cv = el.querySelector('canvas'); if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); } const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  const P = (x, y) => [x * T * z + tx, y * T * z + ty];
  for (const q of mess?.gruppen || []) { const [x, y] = P(q.x, q.y), n = Math.min(q.n, 6); for (let i = 0; i < n; i++) { const a = x + (i % 3) * 8 - 8 + ((i * 5 + q.n) % 3), b = y + Math.floor(i / 3) * 9 + ((i * 7 + q.n) % 4); if (F.waerme) { g.fillStyle = 'rgba(255,120,30,0.35)'; g.beginPath(); g.arc(a, b, 6, 0, 7); g.fill(); g.fillStyle = '#FFF3B0'; g.fillRect(a - 1.5, b - 2, 3, 4); } else { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(a - 2, b + 4, 7, 2); g.fillStyle = '#26303A'; g.fillRect(a - 2, b + 2, 4, 3); g.fillStyle = ['#C8452F', '#2F6FB4', '#3E8E4E', '#E2B636', '#7A4FA0', '#F2EDE0'][(q.n + i * 5) % 6]; g.fillRect(a - 2.5, b - 2, 5, 5); g.fillStyle = ['#E8B890', '#C98F62', '#8C5A3A'][(q.n + i) % 3]; g.fillRect(a - 2, b - 5, 4, 3); g.fillStyle = ['#2A1E18', '#6B4A2B', '#C9A24A', '#C8452F'][(q.n * 3 + i) % 4]; g.fillRect(a - 2, b - 6, 4, 2); } } }
  for (const a of mess?.falle || []) { const [x, y] = P(a.ort.x, a.ort.y), r = 16 + (c.t / 40) % 22; g.strokeStyle = '#FF4B32'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 1.5; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.moveTo(w / 2 + a * 46, h / 2 + b * 30); g.lineTo(w / 2 + a * 46, h / 2 + b * 46); g.lineTo(w / 2 + a * 30, h / 2 + b * 46); g.stroke(); } g.fillStyle = '#FFFFFF'; g.fillRect(w / 2 - 1, h / 2 - 5, 2, 10); g.fillRect(w / 2 - 5, h / 2 - 1, 10, 2);
  if (F.akku <= 0) F.schluss = true;
  if (F.schluss) { F.schluss = false; const m = mess, n = F.nr; lande(c.s); c.sag(`Drohne ${n} ist zurück auf dem Dach.${m?.falle[0] ? ` Gesehen: ${m.falle[0].name}.` : ''}`, 2600); }
}
