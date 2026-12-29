// Park-Welt, Paket „einzug“: Bildschicht auf der Parkkarte. Das Namensschild am Stahltor (alt, neu, der Wechsel an Ketten), die sieben Zahnräder, wenn jemand den Hebel umlegt, dazu die zwei Torflügel,
// die Bühne am Kesselplatz und das Feuerwerk am 28.2. Die Kamera schaut in diesen Sekunden dorthin. Merker mit der Weltzeit in ms: einzug-tor, einzug-schild, einzug-feuerwerk.
const T = 32, TOR = [279.47, 384.56], SCHILD = [279.5, 386.72], BUEHNE = [255, 293.1]; // Felder: Nabe des großen Rads, Oberkante des Schilds unter dem Träger, Oberkante der Bühne
const RAEDER = [['zahnrad-gold', 274.44, 1, -2.4], ['zahnrad-gold', 276.63, 1.16, 2.1], ['zahnrad-gold', 282.28, 1.16, 2.1], ['zahnrad-gold', 284.47, 1, -2.4]].map(([n, x, k, v]) => [n, x, 384.81, k, v]);
RAEDER.push(['zahnrad-grau', 275.53, 383.59, 1, -3], ['zahnrad-grau', 283.41, 383.59, 1, -3], ['rad', ...TOR, 1, -1]);
export const DAUER = { tor: 7000, schild: 8500, feuerwerk: 15000 };
const Z = { blick: null, tuch: null, vorher: null, abend: null };
const seit = (c, was) => { const v = c.s?.flags?.[`einzug-${was}`], d = v == null ? -1 : c.L.ms - v; return d >= 0 && d < DAUER[was] ? d : -1; };
const sanft = q => { const k = Math.max(0, Math.min(1, q)); return k * k * (3 - 2 * k); };
const da = (c, x0, y0, x1, y1) => c.view.x1 > x0 && c.view.x0 < x1 && c.view.y1 > y0 && c.view.y0 < y1;
const bild = (c, n) => { const src = `art/park/einzug/${n}.png`, im = c.v?.img?.(src); if (!im) c.v?.loadImg?.(src); return im; };
const R = (g, f, x, y, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), w, h); };
const zufall = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

function raeder(g, c, d) {
  const winkel = (Math.PI * 1.5) * sanft(d / 6000); // sechs Sekunden: anfahren, laufen, ausrollen
  g.imageSmoothingEnabled = false;
  for (const [n, x, y, k, v] of RAEDER) {
    const im = bild(c, n); if (!im) continue;
    const w = im.width * k; g.save(); g.translate(Math.round(x * T), Math.round(y * T)); g.rotate(winkel * v); g.drawImage(im, -w / 2, -w / 2, w, w); g.restore();
  }
  for (const [i, x] of [274.6, 284.6].entries()) for (let j = 0; j < 9; j++) { // Dampf aus beiden Türmen
    const q = ((d / 1400 + j / 9 + i * 0.05) % 1), a = (1 - q) * 0.55 * (1 - sanft((d - 5200) / 1800)); if (a <= 0.02) continue;
    g.globalAlpha = a; const s = 6 + q * 22; R(g, '#F4F1E8', x * T + (zufall(j, i) - 0.5) * 30 * q - s / 2, 381.6 * T - q * 78 - s / 2, s, s);
  }
  g.globalAlpha = 1;
}
// Zwei Flügel aus Stahl, zu bis zur Übergabe; sie schwenken in sechs Sekunden nach vorn auf. In die Karte ist das offene Tor gebacken: Danach und in jedem anderen Stand malt hier nichts
const ANGEL = [276.1, 282.9], FLUEGEL_Y = 386.66;
function fluegel(g, c) {
  const F = c.s?.flags ?? {}, a = +F['ankunft-schritt'] || 0, d = seit(c, 'tor'); if (!a || (F['einzug-tor'] != null && d < 0)) return;
  const im = bild(c, 'torfluegel'), q = d < 0 ? 0 : sanft(d / 6000) * Math.PI / 2, b = Math.cos(q), vor = Math.sin(q); if (!im || b < 0.03) return;
  g.imageSmoothingEnabled = false;
  for (const [i, x] of ANGEL.entries()) { g.save(); g.translate(Math.round(x * T), Math.round(FLUEGEL_Y * T)); g.scale(i ? -1 : 1, 1);
    for (let s = 0; s < im.width; s += 2) { const n = s / im.width; g.drawImage(im, s, 0, 2, im.height, s * b, n * vor * 12, 2 * b + 0.6, im.height * (1 + n * vor * 0.14)); } // in Streifen: Was nach vorn kommt, wird größer
    if (q) { g.globalAlpha = 0.35 * vor; R(g, '#0E1412', 0, 0, im.width * b, im.height); g.globalAlpha = 1; } g.restore(); }
}
function schild(g, c, n, runter, wackel = 0) { // an zwei Ketten unter dem Träger
  const im = bild(c, n); if (!im) return;
  const x = SCHILD[0] * T + wackel, y = SCHILD[1] * T + runter;
  if (runter > 1) for (const s of [-1, 1]) for (let q = SCHILD[1] * T - 6; q < y + 2; q += 6) R(g, '#3A4048', x + s * 62 - 1 - wackel * (1 - (q - SCHILD[1] * T) / (runter + 1)), q, 3, 4);
  g.imageSmoothingEnabled = false; g.drawImage(im, Math.round(x - im.width / 2), Math.round(y), im.width, im.height);
}
function schilder(g, c) {
  const d = seit(c, 'schild'), neu = !!c.s?.flags?.['eigentuemer-umbenannt'];
  if (d < 0) return schild(g, c, neu ? 'schild-neu' : 'schild-alt', 0);
  if (d < 3800) return schild(g, c, 'schild-alt', sanft(d / 3400) * 66, Math.sin(d / 260) * 3);
  const q = sanft((d - 4000) / 3200); schild(g, c, 'schild-neu', (1 - q) * 66, Math.sin(d / 260) * 3 * (1 - q));
  if (d > 7200) for (let i = 0; i < 16; i++) if ((i + Math.floor(d / 120)) % 3 === 0) { const x = SCHILD[0] * T - 77 + i * 10; R(g, '#FFF6C8', x, SCHILD[1] * T + 5, 5, 5); R(g, '#FFF6C8', x, SCHILD[1] * T + 41, 5, 5); } // Lauflicht, wenn es hängt
}
function feuerwerk(g, d) {
  for (let k = Math.max(0, Math.floor((d - 1900) / 380)); k <= d / 380; k++) {
    const t = (d - k * 380) / 1900; if (t < 0 || t > 1 || k * 380 > DAUER.feuerwerk - 2300) continue;
    const x = (273.5 + zufall(k, 1) * 12) * T, y = (379.5 + zufall(k, 2) * 5) * T, f = ['#F2C94C', '#E0634C', '#3FC1B0', '#F28FB0', '#8FD0FF', '#FFFFFF'][k % 6], auf = Math.min(1, t / 0.18);
    if (t < 0.18) { R(g, '#FFE9A8', x - 1, y + (1 - auf) * 190, 3, 9); continue; } // die Rakete steigt
    const q = (t - 0.18) / 0.82, r = 62 + zufall(k, 3) * 56;
    if (q < 0.12) for (const [b, a] of [[26, 0.3], [15, 0.5], [7, 1]]) { g.globalAlpha = a * (1 - q / 0.12); for (let z = -b; z < b; z += 3) { const h = Math.sqrt(b * b - z * z); R(g, '#FFF6D8', x - h, y + z, h * 2, 3); } } // der Knall
    for (let j = 3; j >= 0; j--) { // vier Bilder derselben Funken, die älteren blasser und kleiner: ein Schweif
      const p = Math.max(0, q - j * 0.05), n = 1 - (1 - p) ** 3, b = 5 - j; g.globalAlpha = (1 - q * q) * (1 - j * 0.24);
      for (let i = 0; i < 40; i++) { const w = (i / 40) * Math.PI * 2 + k, s = r * n * (i % 3 === 0 ? 0.45 : i % 3 === 1 ? 0.75 : 1); if (q > 0.55 && zufall(i, Math.floor(d / 90) + k) < 0.4) continue; /* glitzert aus */ R(g, i % 3 ? f : '#FFFFFF', x + Math.cos(w) * s - b / 2, y + Math.sin(w) * s + p * p * 38 - b / 2, b, b); }
    }
  }
  g.globalAlpha = 1;
}
function buehne(g, c) {
  const im = bild(c, 'buehne'), neu = !!c.s?.flags?.['eigentuemer-umbenannt']; if (!im) return;
  const x = BUEHNE[0] * T - im.width / 2, y = BUEHNE[1] * T, S = bild(c, 'schild-neu'), sy = y - 34;
  g.imageSmoothingEnabled = false; g.drawImage(im, Math.round(x), Math.round(y), im.width, im.height);
  if (S) g.drawImage(S, Math.round(BUEHNE[0] * T - S.width / 2), Math.round(sy), S.width, S.height);
  const q = !neu ? 0 : Z.tuch == null ? 1 : (c.echt - Z.tuch) / 900; if (q >= 1) return;
  const fall = q * q * 70; g.globalAlpha = 1 - Math.max(0, q - 0.6) * 2.5; // das Tuch
  for (let i = 0; i < 17; i++) R(g, i % 2 ? '#8E2F24' : '#B03B2B', BUEHNE[0] * T - 85 + i * 10, sy - 2 + fall + Math.sin(i * 1.3 + c.echt / 400) * 2 * (1 + q * 4), 10, 52 - q * 20);
  g.globalAlpha = 1;
}
const fest = c => !!c.L.ereignisse?.includes('einzug-festakt');

export default {
  id: 'einzug-tor', karten: ['park'],
  takt(c) {
    const neu = !!c.s?.flags?.['eigentuemer-umbenannt']; if (Z.vorher === false && neu) Z.tuch = c.echt; Z.vorher = neu;
    Z.blick = seit(c, 'tor') >= 0 ? { x: TOR[0], y: 389 } : seit(c, 'schild') >= 0 ? { x: SCHILD[0], y: 390.5 } : seit(c, 'feuerwerk') >= 0 ? { x: TOR[0], y: 387 } : null;
    Z.abend = c.s?.flags?.['einzug-feuerwerk'] ?? null;
  },
  geht() { Z.blick = Z.vorher = Z.tuch = Z.abend = null; },
  blick: karte => (karte === 'park' ? Z.blick : null),
  boden(g, c) { if (da(c, 275, 386, 284, 391)) fluegel(g, c); if (fest(c) && da(c, 250, 290, 260, 297)) buehne(g, c); },
  kronen(g, c) {
    if (!da(c, 270, 374, 289, 391)) return;
    const d = seit(c, 'tor'), f = seit(c, 'feuerwerk'); if (d >= 0 || f >= 0) raeder(g, c, d >= 0 ? d : DAUER.tor); schilder(g, c); /* zum Feuerwerk bleiben die Räder bis zum Schluss im Licht */ if (f >= 0) feuerwerk(g, f);
  },
  licht: c => (da(c, 270, 374, 289, 391) && c.s?.flags?.['eigentuemer-umbenannt'] ? [[278, 387.4, 3, [1, 0.82, 0.5], 0.6], [281, 387.4, 3, [1, 0.82, 0.5], 0.6]] : []),
  hell(l, L, karte) { // zum Feuerwerk wird es Abend, egal wie spät es ist
    const d = karte === 'park' && Z.abend != null ? L.ms - Z.abend : -1; if (d < 0 || d > DAUER.feuerwerk) return l;
    const v = sanft(d / 1200) * (1 - sanft((d - DAUER.feuerwerk + 1500) / 1500));
    const m = (a, b) => a.map((q, i) => q + (Math.min(q, b[i]) - q) * v); return { ...l, sonne: m(l.sonne, [0.34, 0.38, 0.62]), schatten: m(l.schatten, [0.28, 0.32, 0.55]), dunkel: Math.max(l.dunkel || 0, v), lampen: Math.max(l.lampen || 0, v), ...(l.fenster != null && { fenster: Math.max(l.fenster, v) }) };
  },
};
