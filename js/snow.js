// v18: Schneefall über Karte und Menüs (Spec §7.1). Ein Canvas in CSS-Pixeln (kein Geräte-Pixel-Faktor: billig und pixelig),
// drei Tiefenebenen (hinten klein, langsam, blass; vorn groß, schnell), Windböen. Steht still, wenn die App im Hintergrund ist,
// der Schalter aus ist oder ein Kampf/eine Quest läuft (dort hat die Bühne eigenen Schnee bzw. braucht die Bildrate).
// createSnow(canvas) -> { set({ on, paused }) }; step(dt) und flakes sind für Tests ohne rAF da.
const LAYERS = [{ size: 2, vy: 22, alpha: 0.55, share: 0.5 }, { size: 3, vy: 38, alpha: 0.8, share: 0.32 }, { size: 4, vy: 60, alpha: 1, share: 0.18 }];
export const SNOW_MAX = 90; // Deckel; schwache Geräte bekommen die Hälfte
// Flocken je Fläche: etwa eine je 5.500 px², höchstens max
export const flakeCount = (w, h, weak = false) => Math.min(weak ? SNOW_MAX / 2 : SNOW_MAX, Math.round((w * h) / 5500));

const CONFETTI = ['#F2C94C', '#3FC1B0', '#B03B2B', '#F4E8C8', '#A24FE0']; // v19: Look silvester, Konfetti statt Schneefall
export function createSnow(canvas, { rng = Math.random } = {}) {
  const ctx = canvas.getContext?.('2d');
  const weak = (globalThis.navigator?.hardwareConcurrency || 8) <= 4 || (globalThis.navigator?.deviceMemory || 8) <= 2;
  const reduced = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let flakes = [], w = 0, h = 0, raf = 0, last = 0, on = false, paused = false, confetti = false;
  let wind = 0, gust = 0, gustLeft = 0, nextGust = 4; // Böe: Zielwind für gustLeft Sekunden, dann Ruhe bis nextGust

  function resize() {
    w = canvas.width = canvas.clientWidth || globalThis.innerWidth || 360;
    h = canvas.height = canvas.clientHeight || globalThis.innerHeight || 640;
    const n = flakeCount(w, h, weak);
    flakes = Array.from({ length: n }, (_, i) => {
      const k = i / n, l = k < LAYERS[0].share ? 0 : k < LAYERS[0].share + LAYERS[1].share ? 1 : 2;
      return { x: rng() * w, y: rng() * h, l, sway: rng() * 6.28, c: i % CONFETTI.length };
    });
  }
  function step(dt) {
    nextGust -= dt;
    if (gustLeft > 0) { gustLeft -= dt; if (gustLeft <= 0) gust = 0; } else if (nextGust <= 0) { gust = (rng() < 0.5 ? -1 : 1) * (40 + rng() * 70); gustLeft = 1.5 + rng() * 2; nextGust = 6 + rng() * 9; }
    wind += (gust - wind) * Math.min(1, dt * 1.5);
    for (const f of flakes) {
      const L = LAYERS[f.l];
      f.sway += dt * 1.3;
      f.y += L.vy * dt;
      f.x += (wind * (0.4 + f.l * 0.3) + Math.sin(f.sway) * 6) * dt;
      if (f.y > h) { f.y = -L.size; f.x = rng() * w; }
      if (f.x < -4) f.x += w + 4; else if (f.x > w) f.x -= w + 4;
    }
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      const L = LAYERS[f.l];
      ctx.globalAlpha = L.alpha;
      ctx.fillStyle = confetti ? CONFETTI[f.c] : '#fff';
      ctx.fillRect(Math.round(f.x), Math.round(f.y), L.size, L.size);
    }
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (t - last) / 1000);
    if (dt < 0.03) return; // etwa 30 Bilder je Sekunde reichen
    last = t;
    step(dt); draw();
  }
  const running = () => on && !paused && !globalThis.document?.hidden && !reduced();
  function sync() {
    canvas.classList?.toggle('hidden', !(on && !paused));
    if (running() === !!raf || !ctx) return;
    if (raf) { cancelAnimationFrame(raf); raf = 0; return; }
    resize(); last = performance.now(); raf = requestAnimationFrame(frame);
  }
  globalThis.addEventListener?.('resize', () => { if (raf) resize(); });
  globalThis.document?.addEventListener('visibilitychange', sync);
  return {
    set(o = {}) { if ('on' in o) on = !!o.on; if ('paused' in o) paused = !!o.paused; if ('confetti' in o) confetti = !!o.confetti; sync(); },
    step, resize, get flakes() { return flakes; },
  };
}
