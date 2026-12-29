// Park-Welt, Bildschicht „wetter“: Regen, fallender Schnee und Frostnebel, überall unter freiem Himmel. Was fällt und wie dicht der Nebel steht, sagt L.wetter (../wetter.js: faellt, nebel),
// im Gewitter himmelJetzt (Regenwand, Wolkenbruch); liegender Schnee und nasses Pflaster sind Lagen (./lagen.js). Strähnen und Wolken sind dieselben Kacheln wie auf Ibiza. Jede Tiefe ist eine eigene Zeichenfläche, einmal gemalt und danach nur noch vom Browser verschoben: In das Bild gemalt kostete dasselbe
// drei bis sechs Millisekunden je Bild (gemessen, Firefox), so unter einer.
import { rnd, hashStr } from '../../ibiza/kern.js';
import { buildRain, buildCloud, himmelJetzt, SLANT } from '../../quest/ibiza-weather.js';
import { wetter } from '../wetter.js';

const H = hashStr('park-schneefall'), T = 32, flaeche = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), klemm = v => Math.max(0, Math.min(1, v));
// Drei Tiefen: Kante der Kachel, Zahl und Größe der Flocken, Fall je Sekunde (CSS-Punkte), mit: so weit wandert die Schicht mit der Karte (1 = sie liegt auf ihr)
const TIEFEN = [{ k: 160, n: 120, s: [1, 2], fall: 46, mit: 0.85, a: 0.75 }, { k: 224, n: 70, s: [2, 3], fall: 74, mit: 1, a: 0.95 }, { k: 320, n: 26, s: [3, 5], fall: 128, mit: 1.35, a: 0.9 }];
const SCHWADEN = [{ q: 7, tempo: 5, a: 0.5 }, { q: 4, tempo: -9, a: 0.34 }], N = 128; // q: CSS-Punkte je Bildpunkt
function flocken(i) { // eine Kachel
  const { k: K, n, s } = TIEFEN[i], c = flaeche(K, K), x = c.getContext('2d');
  for (let j = 0; j < n; j++) { const d = Math.max(1, Math.round(s[0] + rnd(j, i, H) * (s[1] - s[0]))), a = Math.floor(rnd(j, i, H + 1) * (K - d)), b = Math.floor(rnd(j, i, H + 2) * (K - d)); x.fillStyle = `rgba(255,255,255,${(0.65 + 0.35 * rnd(j, i, H + 3)).toFixed(2)})`; if (d > 3) { x.fillRect(a + 1, b, d - 2, d); x.fillRect(a, b + 1, d, d - 2); } else x.fillRect(a, b, d, d); }
  return c;
}
function schwaden() { // weiches Rauschen, kachelt; wird groß gezogen
  const c = flaeche(N, N), x = c.getContext('2d'), I = x.createImageData(N, N), z = (X, Y, w, s) => rnd(((X % w) + w) % w, ((Y % w) + w) % w, H + s), n = (X, Y, w, s) => { const xf = Math.floor(X), yf = Math.floor(Y), a = X - xf, b = Y - yf, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (z(xf, yf, w, s) * (1 - u) + z(xf + 1, yf, w, s) * u) * (1 - v) + (z(xf, yf + 1, w, s) * (1 - u) + z(xf + 1, yf + 1, w, s) * u) * v; };
  for (let y = 0; y < N; y++) for (let X = 0; X < N; X++) { const v = 0.55 * n(X / 32, y / 16, N / 32, 20) + 0.3 * n(X / 16, y / 8, N / 8, 21) + 0.15 * n(X / 8, y / 4, N / 4, 22); I.data.set([255, 255, 255, Math.round(255 * klemm((v - 0.3) * 2.1))], (y * N + X) * 4); }
  x.putImageData(I, 0, 0); return c;
}
let B = null, dunst = null, kacheln = {}; // B: { el, schleier, regen, wolken, r: [Strähnen], l: [Schwaden, dann Tiefen] }, hängt im Bild über den Lampen und unter Wolken und Schrift
function haenge(licht) {
  const el = licht.licht.parentNode; if (B?.el === el) return B;
  const neu = (e, pixel) => { e.className = 'pk-wetter'; e.setAttribute('aria-hidden', 'true'); e.style.cssText = `position:absolute;left:0;top:0;pointer-events:none;display:none;will-change:transform;image-rendering:${pixel ? 'pixelated' : 'auto'}`; el.insertBefore(e, licht.himmel); return e; };
  B = { el, wolken: { el: neu(flaeche(1, 1)), key: '' }, schleier: neu(document.createElement('div')), regen: neu(document.createElement('div')) };
  for (const e of [B.schleier, B.regen]) e.style.width = e.style.height = '100%'; B.regen.style.overflow = 'hidden';
  B.r = [0, 1, 2].map(() => { const e = neu(flaeche(1, 1), true); B.regen.append(e); return { el: e, key: '' }; });
  B.l = [...SCHWADEN.map(() => ({ el: neu(flaeche(1, 1)), key: '' })), ...TIEFEN.map(() => ({ el: neu(flaeche(1, 1), true), key: '' }))];
  return B;
}
// Fläche o zeigen: kachel() (K breit, KH hoch, art: welche) so oft nebeneinander, dass sie den Ausschnitt samt Verschiebung deckt, ein Bildpunkt = q CSS-Punkte; gemalt wird nur, wenn sich die Größe ändert
function zeige(o, kachel, K, q, W, Hh, x, y, a, KH = K, art = '') {
  const st = o.el.style; if (a < 0.02) { if (o.an) { o.an = false; st.display = 'none'; } return; }
  const w = Math.ceil(W / q) + K, h = Math.ceil(Hh / q) + KH, key = `${w},${h},${q},${art}`;
  if (o.key !== key) { o.key = key; o.el.width = w; o.el.height = h; st.width = `${w * q}px`; st.height = `${h * q}px`; const g = o.el.getContext('2d'); g.fillStyle = g.createPattern(kachel(), 'repeat'); g.fillRect(0, 0, w, h); }
  if (!o.an) { o.an = true; st.display = ''; }
  const d = window.devicePixelRatio || 1, m = (v, k) => Math.round((((v % (k * q)) + k * q) % (k * q) - k * q) * d) / d, deck = a.toFixed(2);
  st.transform = `translate3d(${m(x, K)}px,${m(y, KH)}px,0)`; if (o.deck !== deck) st.opacity = o.deck = deck;
}
// Regen in drei Tiefen, Regenschleier, Wolkenschatten auf dem Boden: Maße und Tempo aus js/quest/ibiza-weather.js skyDraw
function guss(b, c, W, Hh, rain, dk, G) {
  const { cam, zoom } = c.v, d = window.devicePixelRatio || 1, t = c.t, viel = G.guss > 0.5 ? 2.6 : 1, st = b.regen.style, an = rain >= 0.02;
  zeige(b.wolken, () => (kacheln.wolken ||= buildCloud(b.wolken.el.getContext('2d')).cv), 256, 9 * zoom, W, Hh, W / 2 - cam.x * zoom + t * 0.04 * zoom, Hh / 2 - cam.y * zoom + t * 0.015 * zoom, 0.4 * dk);
  if (b.regnet !== an) { b.regnet = an; st.display = an ? '' : 'none'; } if (!an) return;
  const wand = G.wand == null ? 0 : Math.round(Math.max(0, Math.min(Hh, (G.wand - cam.y) * zoom + Hh / 2))), schleier = `rgba(195,210,226,${(0.05 * rain).toFixed(3)})`, boe = 0.82 + 0.18 * Math.sin(t / 1700) * Math.sin(t / 610 + 1);
  if (b.wand !== wand) { b.wand = wand; st.clipPath = wand ? `inset(${wand}px 0 0 0)` : ''; } if (b.schleierR !== schleier) st.background = b.schleierR = schleier; // oberhalb der Regenwand ist es noch trocken
  const S = (kacheln[`${viel},${d}`] ||= buildRain(b.r[0].el.getContext('2d'), d, viel).layers);
  S.forEach((l, i) => zeige(b.r[i], () => l.cv, l.w, 1 / d, W, Hh, -t * l.vy * SLANT / d, t * l.vy / d, klemm(rain * boe * (i === 2 ? rain : 1)), l.h, viel));
}
export default {
  id: 'park-wetter',
  kronen(g, c) {
    if (typeof document === 'undefined' || !c.v?.lichtEl?.licht?.parentNode) return;
    const w = c.L.wetter, offen = !c.hell?.drin, f = offen ? w.faellt || 0 : 0, nebel = offen ? w.nebel || 0 : 0;
    const p = offen ? wetter(c.echt, c.L) : {}, G = offen && himmelJetzt(c.L.ms - (c.L.vor || 0)) || {}, rain = G.rain ?? p.rain ?? 0, dk = G.dark ?? p.dark ?? 0; // dieselben Werte wie im Bild (js/ibiza/welt.js himmel)
    if (f < 0.02 && nebel < 0.02 && rain < 0.02 && dk < 0.02 && !B?.an) return;
    const { cam, zoom } = c.v, W = (c.view.x1 - c.view.x0) * T * zoom, Hh = (c.view.y1 - c.view.y0) * T * zoom, s = c.hell.sonne, tag = klemm((s[0] + s[1] + s[2]) / 3), wind = c.L.wind || { x: 0, kraft: 0 }, t = c.t / 1000, b = haenge(c.v.lichtEl);
    b.an = f >= 0.02 || nebel >= 0.02 || rain >= 0.02 || dk >= 0.02;
    guss(b, c, W, Hh, rain, dk, G);
    const n = [0.3 + 0.7 * tag, 0.35 + 0.65 * tag, 0.5 + 0.5 * tag].map(v => Math.round(51 * v) * 5).join(), A = (q, sn) => (Math.max(q * nebel, sn * f)).toFixed(2), grund = b.an ? `linear-gradient(rgba(${n},${A(0.62, 0.1)}),rgba(${n},${A(0.26, 0.1)}) 35%,rgba(${n},${A(0.16, 0.1)}))${dk < 0.1 ? '' : `,radial-gradient(circle,rgba(6,12,28,0) ${Math.round(Math.min(W, Hh) * 0.35)}px,rgba(6,12,28,${(0.24 * dk).toFixed(2)}) ${Math.round(Math.hypot(W, Hh) * 0.56)}px)`}` : '';
    if (b.grund !== grund) { b.grund = grund; b.schleier.style.background = grund; b.schleier.style.display = grund ? '' : 'none'; }
    SCHWADEN.forEach((q, i) => zeige(b.l[i], () => (dunst ||= schwaden()), N, q.q * Math.max(0.5, Math.min(1.4, zoom)), W, Hh, -cam.x * zoom + t * q.tempo, -cam.y * zoom + t * q.tempo * 0.25, q.a * nebel * (0.35 + 0.65 * tag)));
    TIEFEN.forEach((q, i) => { // die große, nahe Schicht nur, wenn es dicht schneit
      const treib = wind.x * (12 + 90 * wind.kraft) * (0.6 + 0.4 * i);
      zeige(b.l[SCHWADEN.length + i], () => flocken(i), q.k, 1, W, Hh, -cam.x * zoom * q.mit + treib * t + Math.sin(t * 0.7 + i * 2) * 9, -cam.y * zoom * q.mit + q.fall * t, (i === 2 ? klemm(f * 1.6 - 0.5) : klemm(f * 1.4)) * q.a * (0.42 + 0.58 * tag));
    });
  },
  geht() { if (B) { B.schleier.remove(); B.regen.remove(); for (const o of [B.wolken, ...B.l]) o.el.remove(); B = null; } },
};
