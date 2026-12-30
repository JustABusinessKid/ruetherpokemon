// Park-Welt, Bildschicht „maschinen“ (Paket maschinen): was sich im Reich der Maschinen bewegt. Auf dem Podest der Schaltzentrale treiben Kolben, Pleuel und Kurbel das
// Schwungrad, das Schwungrad treibt zwei Zahnräder; in der Mini-Fabrik drehen sich Karussell, drei Räder, Kinderbahn und Fontänen; die Kohlen-Lore fährt auf den gemalten Gleisen;
// am Stahltor laufen sieben Räder und zwei Flügel; an der Information stehen Kinderwagen; aus der Gießhalle fliegen beim Abstich Funken; zu Halloween kommt die Nachtschicht.
// Schornsteine, Ventile, Feuerschalen und den Dampfstoß alle fünf Minuten malt ./leben.js. Wo etwas steht und wie weit es ist, rechnet ../maschinen/takt.js aus der Uhr.
// Die Karte zeigt dieselben Maschinen als Standbild: maschine-leer.png deckt sie zu (art/park/maschinen/bau.py). prefers-reduced-motion: Räder und Wagen stehen, nichts fliegt.
import { rnd, gilt } from '../../ibiza/kern.js';
import * as F from '../../ibiza/figuren.js';
import { fern } from '../../quest/ibiza-life.js';
import { sanft, ballen, saeule, flamme, schein } from './leben.js';
import { M, H, RAEDER, BUCHTEN, BLAU, TOR, winkel, kurbel, greift, druck, handstoss, fahrt, schluss, offen, spukt, spuk, abstich, rad, stanzt, kinderFahren, lore, wagen, torHaelt, torSoll, torHebel, OELSTELLEN, geoelt, absMin, VENTILE, KERBE, ROHRPOST, GITTER, SPIND, KREIDE, HIER, RUTSCHEN, RUTSCHT } from '../maschinen/takt.js';
import { hatFund, istNacht } from '../maschinen/hilfe.js';
import { RING } from '../maschinen/gleise.gen.js';
import { zeiten, ampel, SEITE, WECHSEL } from '../maschinen/tafeln.js';
import { WELTEN } from '../parkapp/daten.js';
import { abschuss } from './maschinen-innen.js';

const T = 32, DOM = typeof document !== 'undefined', ORDNER = 'art/park/maschinen/', TAU = Math.PI * 2, klemm = v => Math.max(0, Math.min(1, v));
const bild = (c, n) => { const p = `${ORDNER}${n}.png`, im = c.v?.img?.(p); if (!im) c.v?.loadImg?.(p); return im || null; };
const da = (v, x0, y0, x1, y1) => x1 > v.x0 && x0 < v.x1 && y1 > v.y0 && y0 < v.y1; // Felder
const nah = (c, x, y, r) => (c.u ? klemm(1 - Math.hypot(c.u.x - x, c.u.y - y) / r) : 0); // 0..1: so nah steht die Gruppe
function dreh(g, im, x, y, w, k = 1) { if (!im) return; g.save(); g.translate(x, y); g.rotate(w); if (k !== 1) g.scale(k, k); g.drawImage(im, -im.width / 2, -im.height / 2); g.restore(); }
const mitte = (g, im, x, y) => { if (im) g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height / 2)); };
const hellstufe = c => Math.round(klemm((c.hell.sonne[0] + c.hell.sonne[1] + c.hell.sonne[2]) / 3 * 1.12 - 0.12) * 7);

// ---------- was von Hand gedreht wird, läuft hier mit: Winkel je Teil ----------
const Z = { ux: 0, uy: 0, ur: 1, t: 0, karussell: 0, platte: [0, 0, 0], ring: 0, oel: 0, klein: 0, tor: 0, torOffen: null, tempo: 0, W: null, figs: null, schlag: null, schaut: false };
function schritt(c) {
  const dt = Math.min(0.1, Math.max(0, (c.t - Z.t) / 1000)); Z.t = c.t;
  const s = c.s, auf = offen(c.L, s), soll = torSoll(s, auf, nah(c, TOR.x, TOR.y, 8) > 0); if (Z.torOffen == null || sanft() || torHaelt(s)) Z.torOffen = soll;
  if (sanft() || !dt) return;
  const ziel = !auf ? 0 : rad(c.L, s, 2) > 0 ? 1.9 : kinderFahren(c.L, s) ? 0.5 : 0; // zum Ein- und Aussteigen steht es
  Z.tempo += (ziel - Z.tempo) * Math.min(1, dt * 0.8); Z.karussell = (Z.karussell + Z.tempo * dt) % TAU;
  RAEDER.forEach((r, i) => { const n = rad(c.L, s, r.n); if (n > 0) Z.platte[i] = (Z.platte[i] + dt * (0.5 + Math.min(4, n) * 0.55) * (i === 1 ? -1 : 1)) % TAU; }); // läuft aus: je weniger Minuten, desto langsamer
  if (auf) Z.ring = (Z.ring + dt * (stanzt(c.L, s) != null ? 4.2 : 1.7)) % RINGLANG;
  Z.oel = (Z.oel + dt * 0.8) % TAU; Z.klein += dt * 0.7 * fahrt(c.L.min, schluss(s));
  const v = Math.sign(soll - Z.torOffen) * dt / TOR.sek; if (v) { Z.torOffen = klemm(Z.torOffen + v); if (Math.abs(soll - Z.torOffen) < 0.002) Z.torOffen = soll; }
  Z.tor += dt * ((auf ? 0.06 : 0) + 0.9 * (Math.sign(v) || (torHebel(s, c.L.ms) ? 1 : 0)));
}

// ---------- Podest der Schaltzentrale ----------
const PX = 7894, PY = 9660, SX = PX + 190, SY = PY + 176, A1 = 43 * Math.PI / 180, A2 = -0.35, GX = SX + 216 * Math.cos(A1), GY = SY + 216 * Math.sin(A1), KX = GX + 104 * Math.cos(A2), KY = GY + 104 * Math.sin(A2);
const UHREN = [[PX + 30, PY + 360, 8], [PX + 508, PY + 38, 6], [PX + 456, PY + 38, 6], ...[302, 321, 340, 359, 378].map(x => [PX + x, PY + 374, 5])]; // Druckmesser: Kessel, Zylinder, Pult
function maschine(g, c) {
  const leer = bild(c, 'maschine-leer'), rad0 = bild(c, 'schwungrad');
  if (!leer || !rad0) return; // bis alles geladen ist, bleibt das Standbild der Karte
  const w = sanft() ? 0.6 : winkel(c.L, c.s), q = kurbel(w), w1 = greift(A1, w, 48, 24), w2 = greift(A2, w1, 24, 13), px = SX + q.x, py = SY + q.y, hx = SX + q.kx, hy = SY + q.ky;
  g.drawImage(leer, PX + 24, PY + 10);
  dreh(g, bild(c, 'stahlrad'), GX, GY, w1); mitte(g, bild(c, 'stahlrad-licht'), GX, GY); dreh(g, bild(c, 'kupferrad'), KX, KY, w2);
  dreh(g, rad0, SX, SY, w); mitte(g, bild(c, 'schwungrad-licht'), SX, SY); dreh(g, bild(c, 'kurbel'), SX, SY, w);
  const f = bild(c, 'fuehrung'), k = bild(c, 'kreuzkopf'), p = bild(c, 'pleuel');
  if (f) g.drawImage(f, SX + 112, hy - 34);
  g.fillStyle = '#14101A'; g.fillRect(hx, hy - 6, PX + 424 - hx, 12); g.fillStyle = '#E6ECF0'; g.fillRect(hx, hy - 4, PX + 424 - hx, 8); g.fillStyle = '#98A4AC'; g.fillRect(hx, hy + 1, PX + 424 - hx, 2);
  if (k) g.drawImage(k, Math.round(hx - 28), hy - 22);
  if (p) { g.save(); g.translate(px, py); g.rotate(q.w); g.drawImage(p, -24, -24); g.restore(); }
  const vorn = bild(c, 'maschine-vorn'); if (vorn) g.drawImage(vorn, PX, PY + 260);
  const d = druck(c.L, c.s), zittert = sanft() ? 0 : 0.04 * Math.sin(c.t / 60) * d;
  for (const [x, y, r] of UHREN) { // Zeiger von links unten nach rechts unten, der rote Bereich steht rechts
    const a = Math.PI * (0.78 + 1.44 * klemm(d + zittert)); g.fillStyle = '#FFF6E0'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.strokeStyle = '#D8402E'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r - 1, Math.PI * 1.79, Math.PI * 2.22); g.stroke(); g.strokeStyle = '#28201E'; g.lineWidth = r > 6 ? 2 : 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85); g.stroke();
  }
  const heiz = Math.max(0.15, fahrt(c.L.min, schluss(c.s))); g.fillStyle = '#FFE9A0'; // Feuerlöcher und Feuerbüchse flackern
  for (let i = 0; i < 10; i++) { g.globalAlpha = heiz * (0.2 + 0.2 * Math.sin(c.t / 130 + i * 2.3) + 0.12 * Math.sin(c.t / 57 + i)); if (g.globalAlpha > 0.02) g.fillRect(PX + 30 + i * 52, PY + 430, 19, 17); }
  g.globalAlpha = 1;
}
function abdampf(g, c) { // bei jedem Hub schnauft der Zylinder, abwechselnd links und rechts
  const v = fahrt(c.L.min, schluss(c.s)); if (v < 0.1 || sanft()) return;
  const h = hellstufe(c), w = winkel(c.L, c.s), n = Math.floor(w / Math.PI), a = w / Math.PI - n, x0 = PX + (n % 2 ? 540 : 428), y0 = SY - 62 - 40;
  if (a < 0.7) for (let i = 0; i < 4; i++) { const q = a / 0.7 - i * 0.08; if (q <= 0) continue; const s = 9 + 30 * q; g.globalAlpha = 0.75 * v * (1 - q) * Math.min(1, q * 8); g.drawImage(ballen('dampf', (n + i) & 3, h), x0 + (n % 2 ? 1 : -1) * (6 + 16 * q) - s / 2 + i * 3, y0 - 44 * q - s / 2, s, s); }
  const e = handstoss(c.L, c.s); if (e == null) return; // der Stoß von Hand: aus beiden Schloten und den zwei Pfeifen am Rand
  const w0 = c.L.wind || { x: 0.6 };
  for (let i = 0; i < 26; i++) { const q = e * 1.4 - i * 0.012; if (q <= 0 || q >= 1) continue; const o = [[40, 290], [76, 306], [500, 354], [480, 340]][i & 3], s = 26 + 210 * q ** 0.8; g.globalAlpha = 0.85 * Math.min(1, q * 9) * (1 - q) ** 1.1; g.drawImage(ballen('dampf', i % 4, h), PX + o[0] + Math.sin(i * 2.4) * 110 * q + w0.x * 120 * q * q - s / 2, PY + o[1] - 300 * q ** 0.7 + Math.cos(i * 1.9) * 40 * q - s / 2, s, s); }
  for (let i = 0; i < 44; i++) { // und aus den Bögen unter dem Podest rollt er über den Platz, bis man die Hand nicht mehr sieht
    const z = rnd(i, 51, H), q = e * 1.25 - 0.22 * rnd(i, 52, H); if (q <= 0 || q >= 1) continue; const s = 70 + 230 * q ** 0.6;
    g.globalAlpha = 0.9 * Math.min(1, q * 7) * (1 - q) ** 0.8; g.drawImage(ballen('dampf', i % 4, h), PX + 20 + 520 * z + (z - 0.5) * 260 * q + w0.x * 70 * q - s / 2, PY + 440 + (40 + 250 * rnd(i, 53, H)) * q ** 0.55 - s / 2, s, s);
  }
}

// ---------- Mini-Fabrik ----------
const KA = [199 * T, 341.4 * T], WASSER = [197 * T, 364 * T], SCHLOT = { x: 205.25 * T, y: 344.6 * T, z: 0.31 }, TUER = [203.95 * T, 348.7 * T];
const LANG = RING.reduce((l, p, i) => [...l, i ? l[i - 1] + Math.hypot(p[0] - RING[i - 1][0], p[1] - RING[i - 1][1]) : 0], []), RINGLANG = LANG[LANG.length - 1];
function ringpunkt(s) { s = ((s % RINGLANG) + RINGLANG) % RINGLANG; let a = 0, b = LANG.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (LANG[m] <= s) a = m; else b = m; } const f = (s - LANG[a]) / (LANG[b] - LANG[a] || 1), p = RING[a], q = RING[b]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, Math.atan2(q[1] - p[1], q[0] - p[0])]; }
function karussell(g, c) { // Boden mit acht Loren, in jeder zweiten sitzt ein Kind, darüber das Dach: Wer hinten vorbeifährt, verschwindet dahinter
  dreh(g, bild(c, 'karussell'), KA[0], KA[1], Z.karussell); const schnell = rad(c.L, c.s, 2) > 0;
  if (kinderFahren(c.L, c.s)) for (let i = 0; i < 4; i++) { const w = Z.karussell + TAU * i / 4 + 0.2, im = bild(c, `f-kind-${i % 3 + 1}`), h = schnell && !sanft() ? 2 * Math.abs(Math.sin(c.t / 110 + i)) : 0; if (im) g.drawImage(im, 0, 20, 64, 34, Math.round(KA[0] + 86 * Math.cos(w) - 15), Math.round(KA[1] + 86 * Math.sin(w) - 15 - h), 30, 16); }
  const d = bild(c, 'karussell-dach'); if (d) g.drawImage(d, KA[0] - 80, KA[1] - 124);
}
function fabrik(g, c) {
  const v = c.view, L = c.L, s = c.s;
  for (const r of RAEDER) if (da(v, r.x - 2, r.y - 2, r.x + 2, r.y + 2)) dreh(g, bild(c, r.bild), r.x * T, r.y * T, Z.platte[r.n - 1]);
  if (da(v, 195, 336, 203, 345)) karussell(g, c);
  if (da(v, 208, 350, 211, 354)) { g.fillStyle = '#241E1C'; g.beginPath(); g.arc(209.55 * T, 351.85 * T, 26, 0, TAU); g.fill(); dreh(g, bild(c, 'kupferrad'), 209.55 * T, 351.85 * T, Z.platte[2] * 2 + Z.karussell, 0.62); }
  for (let i = 0; i < 4; i++) { const [x, y, w] = ringpunkt(Z.ring - i * 1.75); if (da(v, x - 1, y - 1, x + 1, y + 1)) dreh(g, bild(c, i ? 'kinder-wagen' : 'kinder-lok'), x * T, y * T, w); }
  if (da(v, 210, 354, 213, 359)) { g.save(); g.transform(1, 0, 0.217, 1, 6732, 11338); for (const [f, x, b] of [['#C8442E', 0, 24], ['#FFFFFF', 4, 10], ['#EC785C', 14, 6]]) { g.fillStyle = f; g.fillRect(x, 0, b, 136); } g.fillStyle = '#1E1A1C'; for (const y of [20, 58, 96, 133]) { g.fillRect(-1, y, 3, 3); g.fillRect(22, y, 3, 3); } g.restore(); } // die rote Rutsche führt über das Gleis: Der Zug fährt darunter durch
  if (da(v, 194, 359, 200, 368) && !fern(g, 0.45)) { // Fontänen: ohne Pumpe plätschert es, mit Pumpe stehen sie
    const p = Math.min(1, rad(L, s, 1) / 2), auf = offen(L, s) || p > 0; if (!auf) return;
    for (let i = 0; i < 9; i++) { const w = TAU * i / 8, q = i === 8 ? 0 : 46, x = Math.round(WASSER[0] + q * Math.cos(w)), y = Math.round(WASSER[1] + q * Math.sin(w)), h = Math.round((i === 8 ? 26 : 13) * (1 + 0.16 * Math.sin(c.t / 260 + i * 1.7)) + p * (i === 8 ? 74 : 44) * (0.86 + 0.14 * Math.sin(c.t / 170 + i)));
      g.globalAlpha = 0.9; g.fillStyle = '#E8FBFF'; g.fillRect(x - 1, y - h, 3, h); g.fillStyle = '#9ADFF0'; g.fillRect(x + 2, y - h + 4, 1, h - 6);
      if (!sanft()) for (let k = 0; k < (p ? 5 : 2); k++) { const a = (c.t / (620 + 120 * p) + k / 5 + i * 0.13) % 1, dx = (k % 2 ? 1 : -1) * a * (7 + 16 * p); g.globalAlpha = 1 - a * 0.6; g.fillStyle = k & 1 ? '#C8F2FC' : '#FFFFFF'; g.fillRect(Math.round(x + dx), Math.round(y - h + a * a * h), 2, 3); } }
    g.globalAlpha = 1;
  }
}
function fabrikOben(g, c) {
  const L = c.L, s = c.s, z = stanzt(L, s), drei = rad(L, s, 3) > 0; if (!da(c.view, 195, 330, 216, 362)) return;
  for (const [x, y] of [[195, 340], [202, 341]]) { g.save(); g.beginPath(); g.rect(x * T, y * T, T, 2 * T); g.clip(); karussell(g, c); g.restore(); } // hier liegt ein Stück der Loren in der Deckschicht der Karte
  if (sanft()) return;
  if (z != null) saeule(g, c, SCHLOT, 'dampf', 12, 900, 120, 10, 58, 0.95); else if (drei) saeule(g, c, SCHLOT, 'schlot', 9, 2400, 110, 9, 44, 0.85); else if (offen(L, s)) saeule(g, c, SCHLOT, 'esse', 4, 5200, 60, 6, 22, 0.5);
  if (z != null) { const a = 0.5 + 0.5 * Math.sin(c.t / 70); g.globalAlpha = 0.5 + 0.5 * a; g.drawImage(flamme(Math.floor(c.t / 90) % 4), TUER[0] - 9, TUER[1] - 14, 18, 24); g.globalAlpha = 1; for (let i = 0; i < 10; i++) { const q = (c.t / 700 + i / 10) % 1; g.fillStyle = i & 1 ? '#FFE08A' : '#FF8A3A'; g.globalAlpha = 1 - q; g.fillRect(Math.round(TUER[0] + Math.sin(i * 2.4) * 34 * q), Math.round(TUER[1] - 8 - 40 * q + 60 * q * q), 3, 3); } g.globalAlpha = 1; }
}

// Rutschen: Alle paar Sekunden kommt auf jeder ein Kind herunter, hüpft im Sand und rennt zurück unter die Kletterfabrik. Rutscht die Gruppe, gleiten ihre Gesichter eins nach dem anderen
const RT = 9000, GLEITET = 1250, FOLGT = 420, strecke = (a, b, q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
function rutscht(c) { // Takt: Wer noch oben ist, wird an seinem Platz unten nicht gemalt
  const U = c.v?.st?.units || []; if (RUTSCHT.neu) { RUTSCHT.neu = false; const r = RUTSCHT.r, l = U.filter(u => Math.hypot(u.x - r.aus[0] - 0.5, u.y - r.aus[1] - 0.5) < 1.5); Z.rutsch = sanft() || !l.length ? null : { r, t0: c.echt, l }; } // echt: die eine Uhr, die Takt und Zeichnen gemeinsam haben
  if (!Z.rutsch) return; Z.rutsch.l.forEach((u, j) => { u.versteckt = c.echt < Z.rutsch.t0 + j * FOLGT + GLEITET; }); if (c.echt > Z.rutsch.t0 + Z.rutsch.l.length * FOLGT + GLEITET) Z.rutsch = null;
}
function rutschen(g, c) {
  if (sanft() || !da(c.view, 202, 345, 214, 361)) return; const kinder = c.L.min >= 550 && c.L.min < 1140 && offen(c.L, c.s);
  if (kinder) RUTSCHEN.forEach((r, i) => {
    if (Z.rutsch?.r === r) return; const t = c.t + i * 3300, q = t % RT, im = bild(c, `f-kind-${(Math.floor(t / RT) + i) % 3 + 1}`); if (!im || q > 3900) return;
    const unten = [r.aus[0] + 0.4, r.aus[1] + 0.5], rechts = r.nach[0] > r.von[0] + 1 ? 1 : 0;
    if (q < GLEITET) { const p = strecke(r.von, r.nach, (q / GLEITET) ** 1.5); g.save(); g.translate(Math.round(p[0] * T), Math.round(p[1] * T - 6)); g.rotate(rechts ? -0.45 : -0.12); g.drawImage(im, 0, 20, 64, 36, -16, -10, 32, 18); g.restore(); return; }
    const laeuft = q > 2100, z = laeuft ? strecke(unten, r.weg, (q - 2100) / 1800) : strecke(r.nach, unten, Math.min(1, (q - GLEITET) / 260)), h = Math.abs(Math.sin(t / (laeuft ? 90 : 135))) * (laeuft ? 2 : 7);
    g.globalAlpha = Math.min(1, (3900 - q) / 220); g.fillStyle = 'rgba(40,28,12,0.28)'; g.fillRect(Math.round(z[0] * T - 8), Math.round(z[1] * T + 12), 16, 4); g.drawImage(im, Math.round(z[0] * T - 16), Math.round(z[1] * T - 16 - h), 32, 32); g.globalAlpha = 1;
  });
}
function rutschendeGruppe(g, c) {
  const R = Z.rutsch; if (!R) return; const gr = Math.round(Math.max(27, Math.min(40, 27 / (c.v.zoom || 1))));
  R.l.forEach((u, j) => { const q = (c.echt - R.t0 - j * FOLGT) / GLEITET; if (q < 0 || q >= 1) return; const src = `sprites/${u.id}.png`, ziel = c.v.upos?.(u) || u, a = q < 0.8 ? strecke(R.r.von, R.r.nach, (q / 0.8) ** 1.5) : strecke(R.r.nach, [ziel.x, ziel.y], (q - 0.8) / 0.2);
    if (!c.v.img(src)) return; g.save(); g.translate(Math.round(a[0] * T), Math.round(a[1] * T - 6)); g.rotate(q < 0.8 ? -0.35 + 0.1 * Math.sin(c.t / 60 + j) : 0); c.v.faceFrame(g, c.v.img(src), 0, 0, gr, u.rarity, { src }); g.restore(); });
}

// ---------- Zahnradgruppen in den Höfen und Gassen: gemalt sind sie überall, bei Fahrt drehen sie sich ----------
const GRUPPEN = [[237.5, 314.8, 7], [281.5, 307.8, 34], [134.5, 387.8, 15], [286.5, 379.8, 83], [110.5, 270.8, 87], [137.5, 383.8, 19], [244.5, 349.8, 19], [197.5, 377.8, 36], [350.5, 379.8, 62], [165.5, 387.8, 14], [122.5, 383.8, 71], [299.5, 230.8, 7], [315.5, 276.8, 4], [133.5, 271.8, 58], [276.5, 279.8, 84], [178.5, 370.8, 59], [150.5, 335.8, 15], [296.5, 259.8, 34], [345.5, 389.8, 37], [295.5, 353.8, 2], [244.5, 339.8, 94]]; // Fuß in Feldern, Saat: „ma_raeder“ aus tools/park/v_maschinen_gassen.py dinge()
function radgruppen(g, c) {
  const im = bild(c, 'kleinraeder'); if (!im || fern(g, 0.3)) return;
  const eins = (x, y, z, s, w) => { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(w); g.drawImage(im, s * 56, z * 56, 56, 56, -28, -28, 56, 56); g.restore(); };
  for (const [x, y, s] of GRUPPEN) if (da(c.view, x - 2, y - 2, x + 2, y + 1)) { const X = Math.floor(x * T), Y = Math.floor(y * T), w = Z.klein * (s % 2 ? 1 : -1); eins(X + 12, Y - 20, 0, s % 4, -w * 1.25 + s * 0.2); eins(X - 14, Y - 12, 1 + s % 3, s % 5, w + s * 0.4); eins(X + 16, Y + 2, 4, s % 3, -w * 1.8 + 0.2); }
}

// ---------- Kupferner Kessel neben der Turbinenhalle: Reißt sich drinnen der Zug los, springt sein Zeiger ins Rote. Angeschlossen ist nichts ----------
const KESSEL = [9390, 11783], kesseldruck = () => { const s = abschuss(); return s == null ? 0 : s < 0.35 ? s / 0.35 : Math.max(0, 1 - (s - 0.35) / 5); };
function kesselpfiff(g, c) { const k = da(c.view, 292, 364, 297, 370) ? kesseldruck() : 0; if (k > 0 && !sanft()) saeule(g, c, { x: 9417, y: 11738, z: 0.4 }, 'dampf', 8, 1100, 74 * k, 7, 30, 0.9 * k); } // aus dem Stutzen pfeift es kurz
function kesselzeiger(g, c) {
  const k = da(c.view, 292, 364, 297, 370) ? kesseldruck() : -1; if (k < 0) return; const w = Math.PI * (0.8 + 1.35 * klemm(k + (k > 0.05 && !sanft() ? 0.06 * Math.sin(c.t / 30) : 0)));
  g.fillStyle = '#FFF6E0'; g.beginPath(); g.arc(...KESSEL, 5, 0, TAU); g.fill(); g.strokeStyle = '#D8402E'; g.lineWidth = 1.5; g.beginPath(); g.arc(...KESSEL, 4.2, Math.PI * 1.79, Math.PI * 2.22); g.stroke(); g.strokeStyle = '#28201E'; g.beginPath(); g.moveTo(...KESSEL); g.lineTo(KESSEL[0] + 4.4 * Math.cos(w), KESSEL[1] + 4.4 * Math.sin(w)); g.stroke();
}

// ---------- Leuchttafel am Verteilerplatz: Farbe der Welt, Balken und Minuten, fünf Bahnen je Seite; dieselben Zahlen wie in der Park-App. Im Dunkeln malt sie sich noch einmal
// über die Nacht (kronen), sonst leuchten dort die gemalten Balken der Karte ----------
const ZX = 9203, ZY = 12038, ZIFFER = ['75557', '26227', '71747', '71717', '55711', '74717', '74757', '71222', '75757', '75717']; // je Ziffer fünf Zeilen zu drei Punkten
const AMPEL = { gruen: '#5BE08A', gelb: '#FFC23A', rot: '#FF6A4A', zu: '#4A4650' };
function ziffern(g, n, x, y) { const s = String(n); for (let i = 0; i < s.length; i++) for (let r = 0; r < 5; r++) for (let b = 0; b < 3; b++) if (+ZIFFER[+s[i]][r] >> (2 - b) & 1) g.fillRect(x - 4 * (s.length - i) + b, y + r, 1, 1); }
function leuchttafel(g, c) {
  if (!da(c.view, 286, 373, 290, 377)) return; const m = Math.floor(c.L.min); if (Z.tafel?.m !== m) { const k = c.kx?.(); if (!k) return; Z.tafel = { m, l: zeiten(k) }; }
  const l = Z.tafel.l, n = Math.floor(c.t / WECHSEL) % Math.ceil(l.length / SEITE); g.fillStyle = '#16151C'; g.fillRect(ZX - 36, ZY - 76, 73, 49);
  l.slice(n * SEITE, (n + 1) * SEITE).forEach((b, i) => { const y = ZY - 73 + i * 9, f = AMPEL[ampel(b.min)]; g.fillStyle = WELTEN[b.welt][1]; g.fillRect(ZX - 33, y, 5, 6); g.fillStyle = '#2B2933'; g.fillRect(ZX - 25, y, 42, 6); g.fillStyle = f;
    if (b.min == null) { g.fillRect(ZX + 24, y + 2, 8, 2); return; } const w = Math.max(2, Math.round(42 * Math.min(1, b.min / 60))); g.fillRect(ZX - 25, y, w, 6); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(ZX - 25, y, w, 1); g.fillStyle = f; ziffern(g, b.min, ZX + 35, y); });
}

// ---------- Kohlen-Lore ----------
const ansicht = l => (Math.abs(l.dx) > Math.abs(l.dy) * 0.55 ? 'seite' : l.dy > 0 ? 'vorn' : 'hinten');
const ANSICHT = { seite: { ax: 72, ay: 100, frau: -1.42, schlot: -82 }, vorn: { ax: 42, ay: 116, frau: -1.67, schlot: -58 }, hinten: { ax: 42, ay: 116, frau: -1.04, schlot: -114 } }; // Anker im Bild, Füße der Verkäuferin (Felder) und Schlot (Punkte) über der Mitte des Wagens
function loreMalen(g, c) {
  const l = lore(c.L, c.s); if (!da(c.view, l.x - 3, l.y - 4, l.x + 3, l.y + 1)) return;
  const von = ansicht(l), A = ANSICHT[von], im = bild(c, `lore-${von}`); if (!im) return;
  const x = Math.round(l.x * T), y = Math.round(l.y * T) - (l.faehrt && !sanft() ? Math.floor(c.t / 160) % 2 : 0);
  if (von === 'seite' && l.dx < 0) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(im, -A.ax, -A.ay); g.restore(); } else g.drawImage(im, x - A.ax, y - A.ay);
}
function loreRauch(g, c) {
  const l = lore(c.L, c.s); if (!l.offen || sanft() || !da(c.view, l.x - 5, l.y - 8, l.x + 5, l.y + 1)) return;
  const von = ansicht(l), s = von === 'seite', r = l.dx < 0 ? -1 : 1, h = hellstufe(c), zieht = l.faehrt ? 34 : 8, zur = von === 'vorn' ? 46 : 0; // von vorn zieht der Rauch zur Seite, sonst sähe man die Verkäuferin nicht
  if (l.wende != null) for (let i = 0; i < 16; i++) { const b = 60 + 40 * rnd(i, 61, H), q = Math.sin(Math.PI * l.wende); g.globalAlpha = Math.min(1, 1.5 * q); g.drawImage(ballen('dampf', i & 3, h), l.x * T + (rnd(i, 62, H) - 0.5) * 120 - b / 2, l.y * T - 40 + (rnd(i, 63, H) - 0.5) * 100 - 14 * l.wende - b / 2, b, b); } // sie wendet: ein Schwall Dampf, dann steht sie andersherum
  for (let i = 0; i < 6; i++) { const a = (c.t / (l.faehrt ? 1100 : 2600) + i / 6) % 1, b = 7 + 20 * a, n = Math.hypot(l.dx, l.dy) || 1; g.globalAlpha = (l.faehrt ? 0.8 : 0.5) * (1 - a) * Math.min(1, a * 7); g.drawImage(ballen(l.faehrt ? 'schlot' : 'esse', i & 3, h), l.x * T + (s ? 44 * r : 0) + zur * a - l.dx / n * zieht * a - b / 2, l.y * T + ANSICHT[von].schlot - 34 * a - l.dy / n * zieht * 0.4 * a - b / 2, b, b); }
  g.globalAlpha = 1;
}

// ---------- Figuren führen: die Verkäuferin fährt mit; wer im Karussell sitzt, wird dort gemalt und steht so lange nicht daneben ----------
function fuehre(c, id, x, y, e, dx = 1, karte = 'park') {
  const f = Z.figs.get(id); if (!f || (f.lokal && !f.lokal.maschinen)) return;
  const l = f.lokal; f.lokal = null; const q = F.stand(c.W, f, c.L, { n: 0 }); f.lokal = l; // steht sie laut Plan im Dienst?
  if (!q || q.karte !== 'park') { if (l) f.lokal = null; return; }
  if (!l) f.lokal = { maschinen: true, leg: null, start: 0, p: { karte: 'park', pi: 0, lokal: true } };
  Object.assign(f.lokal.p, { karte, x, y, haltung: 'steht', geht: false, dx, e });
}
const lasse = () => { if (Z.figs) for (const f of Z.figs.values()) if (f.lokal?.maschinen) f.lokal = null; };
const KINDER = [1, 2, 3, 4].map(i => M(`kind-${i}`)), AM_TRESEN = { ansicht: 'theke' }, WOANDERS = 'park-giesshalle'; // eine andere Karte: weder zu sehen noch anzutippen
function leute(c) {
  if (!c.W) return;
  if (Z.W !== c.W) { Z.W = c.W; Z.figs = new Map(c.W.figs.filter(f => f.def.id === M('lore-frau') || KINDER.includes(f.def.id)).map(f => [f.id, f])); }
  const l = lore(c.L, c.s), r = l.dx < 0 ? -1 : 1, von = ansicht(l);
  if (l.offen) fuehre(c, M('lore-frau'), l.x + (von === 'seite' ? -r : 0), l.y + ANSICHT[von].frau, { als: AM_TRESEN, tut: 'verkauft Kohle, die keine ist' }, r);
  else { const f = Z.figs.get(M('lore-frau')); if (f?.lokal?.maschinen) f.lokal = null; }
  const faehrt = kinderFahren(c.L, c.s);
  for (const id of KINDER) { const f = Z.figs.get(id); if (faehrt) fuehre(c, id, 1.5, 1.5, { tut: 'fährt Lorenkarussell' }, 1, WOANDERS); else if (f?.lokal?.maschinen) f.lokal = null; }
}

// ---------- Stahltor ----------
const TX = 8943, TY = 12306, ZAHN = [[-160, 8, 'rad-30', 12, -1], [160, 8, 'rad-30', 12, -1], [-126, -30, 'rad-24', 10, 1], [126, -30, 'rad-24', 10, 1], [-90, 8, 'rad-36', 14, -1], [90, 8, 'rad-36', 14, -1], [0, 0, 'rad-75', 26, 1]];
function torRaeder(g, c) { if (Math.abs((c.u?.x ?? 0) - 279.5) < 4 && Math.abs(c.u.y - 384.5) < 3.5) g.globalAlpha *= 0.4; /* wer durchs Tor geht, bleibt zu sehen */ if (da(c.view, 273, 381, 286, 388)) for (const [x, y, n, z, r] of ZAHN) dreh(g, bild(c, n), TX + x, TY + y, Z.tor * r * 26 / z + 0.1); }
function torFluegel(g, c) {
  const a = Z.torOffen ?? 1; if (a >= 1 || !da(c.view, 274, 384, 285, 391)) return;
  const im = bild(c, 'torfluegel'), b = Math.max(0.05, Math.cos(a * Math.PI / 2)); if (!im) return;
  for (const r of [1, -1]) { g.save(); g.translate(r > 0 ? 8832 : 9056, 12444); g.scale(r * b, 1); g.drawImage(im, 0, -92); g.restore(); }
  if (a > 0 && !sanft()) for (let i = 0; i < 10; i++) { const q = (c.t / 800 + i / 10) % 1, s = 10 + 30 * q; g.globalAlpha = 0.7 * (1 - q); g.drawImage(ballen('dampf', i & 3, hellstufe(c)), (i & 1 ? 9056 : 8832) + (i & 1 ? -1 : 1) * 30 * q - s / 2, 12430 - 50 * q - s / 2, s, s); }
  g.globalAlpha = 1;
}

// ---------- Kinderwagenparkplatz ----------
function parkplatz(g, c) {
  if (!da(c.view, 245, 345, 256, 352)) return;
  g.fillStyle = 'rgba(244,238,220,0.75)'; for (const [x, y] of [...BUCHTEN, [254.2, 347.7]]) { const X = Math.round((x - 0.55) * T), Y = Math.round((y + 0.35) * T); for (let i = 0; i < 5; i++) g.fillRect(X + i * 2, Y - 26 + i * 7, 2, 7); }
  BUCHTEN.forEach(([x, y], i) => { const n = wagen(c.L, i, c.s), im = n && bild(c, `kinderwagen-${n}`); if (im) g.drawImage(im, Math.round(x * T - 18), Math.round(y * T - 26)); });
  const s = bild(c, 'wagen-schild'); if (s) g.drawImage(s, Math.round(246.5 * T - 22), Math.round(351.1 * T - 62));
}

function geschoben(g, c) { // der blaue Wagen vor der Gruppe, solange sie ihn zurückschiebt
  if (!c.s.flags[M('schiebt')] || !c.u) return; const im = bild(c, `kinderwagen-${BLAU}`); if (!im) return;
  const dx = c.u.x - Z.ux; if (Math.abs(dx) > 0.01) Z.ur = Math.sign(dx); const rollt = Math.abs(dx) + Math.abs(c.u.y - Z.uy) > 0.004; Z.ux = c.u.x; Z.uy = c.u.y;
  const vorn = Math.max(0, ...(c.v?.st?.units || []).map(q => ((c.v.upos?.(q) || q).x - c.u.x) * Z.ur).filter(d => d < 3.5)); // vor dem Vordersten, so aufgefächert, wie die Gesichter gemalt werden
  g.save(); g.translate(Math.round((c.u.x + (vorn + 1.05) * Z.ur) * T), Math.round((c.u.y + 0.35) * T) - (rollt && !sanft() ? Math.floor(c.t / 120) % 2 : 0)); g.scale(-Z.ur, 1); /* der Griff zeigt zur Gruppe */ g.drawImage(im, -18, -28); g.restore();
}

// ---------- was zu Funden gehört: Ventilorgel, Rohrpost, Gitter, Spind, Kerbe, Kreide, Eisblume ----------
const STEHT = [...VENTILE.map(([x, y], i) => [`ventil-${i + 1}`, x + 0.5, y + 0.9, 20, 80]), ['rohrpost', ROHRPOST[0] + 0.5, ROHRPOST[1] + 0.9, 24, 86], ['gitter', GITTER[0] + 0.5, GITTER[1] + 0.5, 28, 18], ['spind', SPIND[0] + 0.5, SPIND[1] + 0.4, 20, 66]]; // Bild, Fuß in Feldern, Anker im Bild
const WAND = { ventil: [257.55, 282.9], walzwerk: [207.75, 301.6], tor: [271.05, 388.4] }, BLUME = [261.2, 280.75]; // hier stehen die Kreidezeilen, hier wächst die Eisblume
function stellen(g, c) {
  if (da(c.view, 268, 342, 275, 361)) { const w = bild(c, 'weiche'); if (w) g.drawImage(w, 268 * T, 342 * T); } // das Gleis an dem gemalten Stand vorbei: Der steht auf dem Abstellgleis
  for (const [n, x, y, ax, ay] of STEHT) if (da(c.view, x - 1.5, y - 3, x + 1.5, y + 1)) { const im = bild(c, n === 'spind' && hatFund(c, 'spind') ? 'spind-auf' : n); if (im) g.drawImage(im, Math.round(x * T) - ax, Math.round(y * T) - ay); }
  if (da(c.view, KERBE[0] - 1, KERBE[1] - 1, KERBE[0] + 1, KERBE[1] + 1)) { const x = Math.round(KERBE[0] * T), y = Math.round(KERBE[1] * T); g.fillStyle = '#14101A'; g.fillRect(x - 4, y - 4, 9, 7); g.fillStyle = '#E8DCC0'; g.fillRect(x - 3, y + 2, 7, 1); if (c.s.flags[M('muenze')] != null) { g.fillStyle = '#7A5630'; g.fillRect(x - 5, y - 4, 11, 8); g.fillStyle = '#F2CC74'; g.fillRect(x - 4, y - 4, 9, 6); g.fillStyle = '#FFF0B8'; g.fillRect(x - 3, y - 3, 3, 2); } }
}
function stellenOben(g, c) {
  const v = c.view, k = da(v, 254, 270, 264, 293) || da(v, 205, 299, 210, 305) || da(v, 269, 385, 274, 391) ? c.kx?.() : null; if (!k) return;
  if (istNacht(k) && gilt({ traegt: M('lampe') }, k)) for (const id in WAND) mitte(g, bild(c, 'kreide'), WAND[id][0] * T, WAND[id][1] * T); // Kreide zeigt sich nur im Schein der Grubenlampe
  if (gilt({ wetter: 'frost' }, k) && !hatFund(c, 'eisblume')) { const [x, y] = BLUME.map(q => q * T); g.strokeStyle = '#F4FCFF'; g.lineWidth = 2; for (let i = 0; i < 7; i++) { const w = TAU * i / 7, a = Math.cos(w), b = Math.sin(w); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 11 * a, y + 11 * b); g.moveTo(x + 6 * a - 3 * b, y + 6 * b + 3 * a); g.lineTo(x + 8 * a, y + 8 * b); g.lineTo(x + 6 * a + 3 * b, y + 6 * b - 3 * a); g.stroke(); } g.fillStyle = '#9AD8F0'; g.fillRect(x - 1, y - 1, 3, 3); }
  if (sanft()) return; const o = +c.s.flags[M('orgel')] || 0, seit = absMin(c.L) - (c.s.flags[M('orgel-klingt')] ?? -1e9), n = seit >= 0 && seit < 4 ? 5 : absMin(c.L) - Math.floor(o / 10) < 20 ? o % 10 : 0; // jede Pfeife, die schon richtig klang, dampft weiter; ist das Stück fertig, alle fünf
  for (let i = 0; i < n; i++) saeule(g, c, { x: (VENTILE[i][0] + 0.5) * T, y: (VENTILE[i][1] + 0.9) * T - 74 + 6 * i, z: i / 5 }, 'dampf', 6, 1500, n === 5 ? 90 : 44, 6, n === 5 ? 34 : 18, 0.8);
}

// ---------- Kühlhaustor: Hier trifft kalte Luft auf warme, darum steht zwischen Polar und Maschinen immer eine Nebelbank ----------
const BANK = Array.from({ length: 14 }, (_, i) => [325 + 15 * rnd(i, 31, H), 284 + 13 * rnd(i, 32, H), rnd(i, 33, H)]);
function kuehltor(g, c) {
  if (!da(c.view, 320, 280, 345, 300) || fern(g, 0.35)) return; const h = hellstufe(c);
  for (const [i, [x, y, z]] of BANK.entries()) { const q = sanft() ? z : (c.t / 21000 + z) % 1, s = 90 + 80 * z + 60 * q; g.globalAlpha = 0.4 * Math.sin(Math.PI * q); g.drawImage(ballen('dampf', i & 3, h), Math.round((x - 4 * q) * T - s / 2), Math.round((y - 1.5 * q) * T - s * 0.35), Math.round(s), Math.round(s * 0.7)); }
  g.globalAlpha = 1;
}

// ---------- Gießhalle von außen: Beim Abstich leuchtet das Dach, Funken steigen aus der Öffnung, aus der die Bahn kommt ----------
const DACH = [180.4, 292.4];
function giessdach(g, c) {
  const a = abstich(c.L); if (a == null || !da(c.view, 172, 276, 190, 300)) return;
  const k = Math.sin(Math.PI * Math.min(1, a * 1.1)), n = sanft() ? 0 : 46, x = DACH[0] * T, y = DACH[1] * T; g.globalCompositeOperation = 'lighter'; g.globalAlpha = k * (0.35 + 0.4 * (c.hell.dunkel || 0)); g.drawImage(schein(255, 120, 40), x - 150, y - 130, 300, 260); g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < n; i++) { const p = c.t / (1500 + 900 * rnd(i, 1, H)) + rnd(i, 2, H), q = p % 1, r = Math.floor(p); g.globalAlpha = k * (1 - q); g.fillStyle = q < 0.35 ? '#FFF0B0' : q < 0.7 ? '#FFA03A' : '#E8501E'; g.fillRect(Math.round(x + (rnd(i, r, H) - 0.5) * 70 + (rnd(r, i, H) - 0.3) * 120 * q), Math.round(y - 150 * q + 70 * q * q - rnd(i, 3, H) * 30), 3, 3); }
  g.globalAlpha = 1;
}

// ---------- Halloween: die Nachtschicht (Merker eigentuemer-jahreszeit) ----------
const KUERBIS = [[249, 300], [262, 299.5], [244.5, 306], [266.5, 313], [258, 318], [271.5, 340], [252.6, 349.5], [262, 354], [276, 378], [283, 378.5], [205, 303.5], [172, 288.5], [189, 299.5], [233, 312], [262.4, 345.6], [241.8, 321], [193.5, 337.5], [207.5, 345.5]];
const NETZE = [[276.1, 380.4, 1], [283, 380.4, -1], [246.8, 302, 1], [264.1, 302, -1]], AUGEN = [[237, 318], [262, 326], [243, 343], [259, 341], [231, 306], [214, 311], [198, 298], [274, 334], [281, 352], [247, 377]], BANNER = [[279.5, 379.4], [255.5, 298.6]];
const NEBEL = Array.from({ length: 26 }, (_, i) => [234 + 50 * rnd(i, 21, H), 296 + 92 * rnd(i, 22, H), rnd(i, 23, H)]);
function spukBoden(g, c) {
  const v = c.view; if (!da(v, 165, 276, 296, 392)) return;
  for (const [x, y] of KUERBIS) if (da(v, x - 1, y - 1, x + 1, y + 1)) { const im = bild(c, 'kuerbis'); if (im) g.drawImage(im, Math.round(x * T - 22), Math.round(y * T - 34)); }
}
function spukOben(g, c) {
  const v = c.view, an = spukt(c.L, c.s), h = hellstufe(c); if (!da(v, 165, 276, 296, 392)) return;
  for (const [x, y, r] of NETZE) { const im = bild(c, 'netz'); if (im && da(v, x - 3, y - 3, x + 3, y + 3)) { g.save(); g.translate(x * T, y * T); g.scale(r, 1); g.drawImage(im, 0, 0); g.restore(); } }
  for (const [x, y] of BANNER) mitte(g, bild(c, 'banner'), x * T, y * T);
  if (!an) return;
  for (const [i, [x, y]] of AUGEN.entries()) { const k = Math.floor(c.L.min / 2) + i * 3, blinkt = Math.floor(c.t / 130 + i * 7) % 29 === 0; if (rnd(k >> 1, i, H) < 0.55 && !blinkt && da(v, x - 1, y - 1, x + 1, y + 1)) { const X = Math.round(x * T), Y = Math.round(y * T); g.fillStyle = 'rgba(255,150,40,0.35)'; g.fillRect(X - 6, Y - 3, 13, 7); g.fillStyle = i & 1 ? '#9CFFD8' : '#FFC23A'; g.fillRect(X - 5, Y - 1, 3, 3); g.fillRect(X + 3, Y - 1, 3, 3); } }
  if (!fern(g, 0.35)) for (const [x, y, z] of NEBEL) { const q = sanft() ? z : (c.t / 46000 + z) % 1, X = x + (q - 0.5) * 14, s = 210 + 90 * z; if (!da(v, X - 5, y - 4, X + 5, y + 4)) continue; g.globalAlpha = 0.26 * Math.sin(Math.PI * q); g.drawImage(ballen('dampf', Math.floor(z * 4), Math.max(2, h)), Math.round(X * T - s / 2), Math.round(y * T - s * 0.3), Math.round(s), Math.round(s * 0.6)); }
  g.globalAlpha = 1;
}

// ---------- Pfeife, wenn leben.js schweigt: von Hand gezogen, und zu Halloween nach acht ----------
function pfeifen(c) {
  const hand = c.s.flags[M('stoss')] ?? null, spaet = spuk(c.s) && c.L.min >= 1200 && c.L.min < schluss(c.s) ? Math.floor(c.L.min / 5) : null, nr = `${hand}/${spaet}`;
  const war = Z.pfiff; Z.pfiff = nr; if (war == null || war === nr || nah(c, 255, 309, 30) <= 0 || (hand == war.split('/')[0] && spaet == null)) return;
  const ton = c.kx?.().env?.ton; ton?.('gas'); for (const f of [587, 740, 880]) ton?.({ f, f2: f * 1.04, type: 'triangle', t: 1.3, g: 0.07 });
}

// ---------- Klang der Maschine: jeder Hub ein Schlag, umso leiser, je weiter weg ----------
function schlagen(c) {
  const v = fahrt(c.L.min, schluss(c.s)), n = Math.floor(winkel(c.L, c.s) / Math.PI), k = nah(c, 255, 309, 26);
  if (Z.schlag === n) return; const erster = Z.schlag == null; Z.schlag = n; if (erster || v < 0.1 || k <= 0) return;
  c.kx?.().env?.ton?.({ f: n % 2 ? 74 : 62, f2: 34, type: 'triangle', t: 0.26, g: 0.16 * k * k * v });
}

export default {
  id: 'park-maschinen', karten: ['park'],
  blick: () => (Z.schaut ? { x: 257.6, y: 311 } : null), // am Kreuzkopf steht der Kreuzkopf im Bild, über dem Blatt
  takt(c) { rutscht(c); Z.schaut = nah(c, 255, 300, 9) > 0 && !!c.kx?.().gerade?.().some(q => q.blatt?.name === 'Kreuzkopf'); HIER.x = c.u?.x ?? null; HIER.y = c.u?.y ?? null; leute(c); pfeifen(c); if (!sanft()) schlagen(c); },
  geht() { for (const u of Z.rutsch?.l || []) u.versteckt = false; Z.rutsch = null; lasse(); HIER.x = HIER.y = null; Z.schaut = false; },
  boden(g, c) {
    if (!DOM) return; schritt(c); const v = c.view, a0 = g.globalAlpha;
    if (da(v, 246, 301, 265, 317)) maschine(g, c);
    if (da(v, 187, 333, 216, 371)) fabrik(g, c);
    radgruppen(g, c); kesselzeiger(g, c); rutschen(g, c); leuchttafel(g, c); parkplatz(g, c); for (const r of OELSTELLEN) if (geoelt(c.L, c.s, r.n) && da(v, r.x - 2, r.y - 2, r.x + 2, r.y + 2)) dreh(g, bild(c, r.bild), r.x * T, r.y * T, (r.n & 1 ? 1 : -1) * Z.oel, r.k); if (spuk(c.s)) spukBoden(g, c); stellen(g, c); loreMalen(g, c); torFluegel(g, c); g.globalAlpha = a0;
  },
  figuren(g, c) { if (DOM) { geschoben(g, c); rutschendeGruppe(g, c); } },
  kronen(g, c) {
    if (!DOM) return; const v = c.view, a0 = g.globalAlpha;
    for (const f of [kuehltor, da(v, 238, 290, 272, 326) && abdampf, fabrikOben, kesselpfiff, stellenOben, loreRauch, torRaeder, giessdach, c.hell.dunkel > 0.05 && leuchttafel, spuk(c.s) && spukOben]) if (f) { g.globalAlpha = a0; f(g, c); }
    g.globalAlpha = a0;
  },
  licht(c) {
    if (!(c.hell?.dunkel > 0.05)) return [];
    const v = c.view, out = [], L = c.L, s = c.s, l = lore(L, s), a = abstich(L), f = sanft() ? 0 : Math.sin(c.t / 170) * 0.06;
    if (l.offen && da(v, l.x - 5, l.y - 5, l.x + 5, l.y + 5)) out.push([l.x, l.y - 1, 3.4, [1, 0.8, 0.5], 0.75]);
    if (a != null && da(v, 168, 280, 194, 306)) out.push([DACH[0], DACH[1], 7, [1, 0.5, 0.2], 0.7 * Math.sin(Math.PI * a) + f]);
    if (da(v, 246, 301, 265, 319)) { const k = Math.max(0.25, fahrt(L.min, schluss(s))); out.push([252, 313.2, 3, [1, 0.55, 0.22], (0.5 + f) * k], [257.2, 313.6, 2.4, [1, 0.8, 0.5], 0.55]); }
    if (da(v, 283, 371, 292, 379)) out.push([ZX / T, ZY / T - 1.6, 2.4, [0.75, 0.9, 1], 0.7]);
    if (stanzt(L, s) != null) out.push([TUER[0] / T, TUER[1] / T, 4, [1, 0.7, 0.3], 0.8]);
    if (spuk(s)) KUERBIS.forEach(([x, y], i) => { if (da(v, x - 3, y - 3, x + 3, y + 3)) out.push([x, y - 0.4, 2.3, i % 3 ? [1, 0.5, 0.14] : [0.35, 1, 0.6], 0.6 + 0.12 * Math.sin(c.t / 140 + i * 3)]); });
    return out;
  },
};
