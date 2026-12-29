// Park-Welt, Bildschicht „wetter“: fallender Schnee und Frostnebel, überall unter freiem Himmel. Beides sind Kacheln, die einmal gemalt und dann verschoben werden, wie der Regen der
// Ansicht (js/quest/ibiza-weather.js skyDraw). Was fällt und wie dicht der Nebel steht, sagt L.wetter (../wetter.js: faellt, nebel); der liegende Schnee ist eine Lage (./lagen.js).
import { rnd, hashStr } from '../../ibiza/kern.js';

const H = hashStr('park-schneefall'), T = 32, flaeche = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), klemm = v => Math.max(0, Math.min(1, v));
// Drei Tiefen: Kante der Kachel und Größe der Flocken in CSS-Punkten, Fall in CSS-Punkten je Sekunde, mit: so weit wandert die Schicht mit der Karte (1 = sie liegt auf ihr)
const TIEFEN = [{ k: 160, n: 120, s: [1, 2], fall: 46, mit: 0.85, a: 0.75 }, { k: 224, n: 70, s: [2, 3], fall: 74, mit: 1, a: 0.95 }, { k: 320, n: 26, s: [3, 5], fall: 128, mit: 1.35, a: 0.9 }];
let muster = null, dunst = null;
function baue(g, dpr) {
  return { dpr, l: TIEFEN.map((q, i) => {
    const K = Math.round(q.k * dpr), c = flaeche(K, K), x = c.getContext('2d');
    for (let n = 0; n < q.n; n++) { const s = Math.max(1, Math.round((q.s[0] + rnd(n, i, H) * (q.s[1] - q.s[0])) * dpr)), a = Math.floor(rnd(n, i, H + 1) * (K - s)), b = Math.floor(rnd(n, i, H + 2) * (K - s)); x.fillStyle = `rgba(255,255,255,${(0.65 + 0.35 * rnd(n, i, H + 3)).toFixed(2)})`; if (s > 3) { const r = Math.round(s / 4); x.fillRect(a + r, b, s - 2 * r, s); x.fillRect(a, b + r, s, s - 2 * r); } else x.fillRect(a, b, s, s); }
    return { K, pat: g.createPattern(c, 'repeat'), ...q };
  }) };
}
function schwaden(g) { // weiches Rauschen, 128 Punkte, kachelt; wird groß gezogen
  const N = 128, c = flaeche(N, N), x = c.getContext('2d'), I = x.createImageData(N, N), z = (X, Y, w, s) => rnd(((X % w) + w) % w, ((Y % w) + w) % w, H + s), n = (X, Y, w, s) => { const xf = Math.floor(X), yf = Math.floor(Y), a = X - xf, b = Y - yf, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (z(xf, yf, w, s) * (1 - u) + z(xf + 1, yf, w, s) * u) * (1 - v) + (z(xf, yf + 1, w, s) * (1 - u) + z(xf + 1, yf + 1, w, s) * u) * v; };
  for (let y = 0; y < N; y++) for (let X = 0; X < N; X++) { const v = 0.55 * n(X / 32, y / 16, N / 32, 20) + 0.3 * n(X / 16, y / 8, N / 8, 21) + 0.15 * n(X / 8, y / 4, N / 4, 22); I.data.set([255, 255, 255, Math.round(255 * klemm((v - 0.3) * 2.1))], (y * N + X) * 4); }
  x.putImageData(I, 0, 0); return g.createPattern(c, 'repeat');
}
export default {
  id: 'park-wetter',
  kronen(g, c) {
    const w = c.L.wetter, f = w.faellt || 0, nebel = w.nebel || 0, cam = c.v?.cam, m = g.getTransform?.();
    if (c.hell?.drin || !cam || !m?.a || typeof document === 'undefined' || (f < 0.02 && nebel < 0.02)) return;
    const zoom = c.v.zoom, dpr = m.a / zoom, W = Math.ceil((c.view.x1 - c.view.x0) * T * m.a), Hh = Math.ceil((c.view.y1 - c.view.y0) * T * m.a), s = c.hell.sonne, tag = klemm((s[0] + s[1] + s[2]) / 3), wind = c.L.wind || { x: 0, kraft: 0 };
    const ton = [0.3 + 0.7 * tag, 0.35 + 0.65 * tag, 0.5 + 0.5 * tag].map(v => Math.round(255 * v)), t = c.t / 1000;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    if (nebel > 0.02) {
      dunst ||= schwaden(g); g.imageSmoothingEnabled = true; g.fillStyle = dunst;
      const alt = g.globalCompositeOperation;
      for (const [k, tempo, a] of [[7, 5, 0.5], [4, -9, 0.34]]) { const q = k * dpr * Math.max(0.5, Math.min(1.4, zoom)), ox = -cam.x * m.a + t * tempo * dpr, oy = -cam.y * m.a + t * tempo * 0.25 * dpr; g.setTransform(q, 0, 0, q, ox, oy); g.globalAlpha = a * nebel * (0.35 + 0.65 * tag); g.fillRect(-ox / q, -oy / q, W / q, Hh / q); }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = alt;
      const v = g.createLinearGradient(0, 0, 0, Hh), n = ton.join(); v.addColorStop(0, `rgba(${n},${0.62 * nebel})`); v.addColorStop(0.35, `rgba(${n},${0.26 * nebel})`); v.addColorStop(1, `rgba(${n},${0.16 * nebel})`); g.globalAlpha = 1; g.fillStyle = v; g.fillRect(0, 0, W, Hh);
    }
    if (f > 0.02) {
      if (muster?.dpr !== dpr) muster = baue(g, dpr);
      g.globalAlpha = 0.1 * f; g.fillStyle = `rgb(${ton})`; g.fillRect(0, 0, W, Hh);
      muster.l.forEach((q, i) => { // die große, nahe Schicht nur, wenn es dicht schneit
        const a = i === 2 ? klemm(f * 1.6 - 0.5) : klemm(f * 1.4), treib = wind.x * (12 + 90 * wind.kraft) * (0.6 + 0.4 * i), K = q.K, mod = v => ((Math.round(v) % K) + K) % K - K;
        if (a < 0.02) return;
        const ox = mod(-cam.x * m.a * q.mit + (treib * t + Math.sin(t * 0.7 + i * 2) * 9) * dpr), oy = mod(-cam.y * m.a * q.mit + q.fall * t * dpr);
        g.globalAlpha = a * q.a * (0.42 + 0.58 * tag); g.fillStyle = q.pat; g.translate(ox, oy); g.fillRect(0, 0, W + K, Hh + K); g.translate(-ox, -oy);
      });
    }
    g.restore();
  },
};
