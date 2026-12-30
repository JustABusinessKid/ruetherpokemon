// Rechnet die festen Stege und Notausstiege der Bahnen aus → js/park/sicherheit/stege.gen.js · node tools/park/stege.mjs (braucht python mit Pillow für die Höhenkarte, 5 bis 30 Sekunden)
// Schienenbahnen: ein Steg je Haltepunkt der Blocksicherung. Alle anderen Strecken: ein Notausstieg alle 50 Meter. Der Turm hat keine Strecke, sondern die Wendeltreppe im Schaft (park-leuchtturm.treppe).
// Der Steg läuft am Gleis entlang und, wo es sein muss, quer davon weg bis zu der nächsten Stelle, an der eine Treppe auf den Boden passt: am liebsten dort, wo jeder gehen kann, sonst auf das Betriebsgelände der Bahn. Nie auf ein Dach, in eine Wand,
// ins Wasser, in eine Baumkrone, auf ein Gleis oder vor den Zaun.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ZUSATZKARTEN } from '../../js/park/index.js';
import { gitter } from '../../js/ibiza/figuren.js';
import { ALLE, sekBeiMeter, wagenBei } from '../../js/park/bahnen/plan.js';
import { haltepunkte } from '../../js/park/bahnen/lauf.js';
import { RING } from '../../js/park/sicherheit/streife.js';

const NEBEN = 1.35, WEIT = 60, QUER = 26, ALLE_M = 50, SCHRITT = 0.7, BRETT = 0.55, HK = 4; // Felder neben der Gleismitte · Meter am Gleis entlang · Felder quer davon weg · Abstand der Notausstiege · Meter je Schritt der Suche · Felder je Brett · Punkte der Höhenkarte je Feld
const pfad = p => fileURLToPath(new URL(`../../${p}`, import.meta.url));
const H = execFileSync('python', ['-c', 'import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert("RGB").split()[0];sys.stdout.buffer.write(im.tobytes())', pfad('art/park/karte-lage-nass/hoehe.webp')], { maxBuffer: 1 << 25 }), HB = Math.sqrt(H.length);
const G = {}, netz = k => G[k] ||= gitter(ZUSATZKARTEN[k]), hoehe = (x, y) => H[Math.floor(y * HK) * HB + Math.floor(x * HK)] ?? 255;
const punkt = new Map(), bei = (b, m) => { const q = Math.round(m * 10) / 10, k = `${b.x}|${q}`; if (!punkt.has(k)) punkt.set(k, wagenBei(b, sekBeiMeter(b, Math.max(0.5, Math.min(b.mess.laenge - 0.5, q))))[0]); return punkt.get(k); };
const GLEIS = {}; for (const b of ALLE) if (b.art !== 'turm') for (let m = 1; m < b.mess.laenge; m++) { const w = bei(b, m); (GLEIS[w.karte] ||= []).push([w.x, w.y]); }
const amRing = (x, y) => RING.some((a, i) => { const b = RING[(i + 1) % RING.length], X = b[0] - a[0], Y = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * X + (y - a[1]) * Y) / (X * X + Y * Y))); return Math.hypot(x - a[0] - X * t, y - a[1] - Y * t) < 7; }); // Ringstraße: schon vor dem Zaun
const RICHTUNG = [[0, 1], [1, 0], [-1, 0], [0, -1]], stufen = h => (Math.abs(h) < 1.5 ? 2 : 5);
/** Was kostet eine Treppe, die bei x, y beginnt? 0: endet, wo jeder gehen kann · 30: auf dem Gelände der Bahn · null: geht nicht */
function treppe(karte, x, y, [dx, dy], n) {
  const N = netz(karte), lang = 0.25 + n * 0.22; let frei = true;
  for (let s = 0.45; s <= lang + 0.5; s += 0.2) for (const q of [-0.35, 0, 0.35]) { const a = x + dx * s + dy * q, b = y + dy * s + dx * q; if (N.frei(a, b)) continue; frei = false; if (karte !== 'park' || N.rows[Math.floor(b)]?.[Math.floor(a)] !== 'T' || hoehe(a, b) > 3) return null; }
  for (const [a, b] of GLEIS[karte]) for (const s of [0.5, lang, lang + 0.5]) if (Math.hypot(a - x - dx * s, b - y - dy * s) < 1) return null;
  return frei ? 0 : 30;
}
const gleich = l => { const aus = [l[0]]; for (const p of l) for (let q = aus.at(-1), d; (d = Math.hypot(p[0] - q[0], p[1] - q[1])) >= BRETT; q = aus.at(-1)) aus.push([q[0] + (p[0] - q[0]) * BRETT / d, q[1] + (p[1] - q[1]) * BRETT / d]); return aus; }; // Bretter in gleichem Abstand
function steg(b, meter) {
  const [vor, nach] = b.art === 'schiene' ? [5, 2] : [2, 0.8], mitte = meter - vor * 0.6, karte = bei(b, mitte).karte; let best = null; // so weit vor und hinter dem Haltepunkt liegen Bretter: ein Zug ist länger als Boot, Gondel und Themenwagen
  for (let d = 0; d <= WEIT; d += SCHRITT) { if (best && d >= best.preis) break; for (const v of d ? [-1, 1] : [1]) for (const seite of [NEBEN, -NEBEN]) {
    const m = mitte + v * d; if (m < 1 || m > b.mess.laenge - 1) continue; const w = bei(b, m); if (w.karte !== karte) continue;
    const x = w.x - w.ry * seite, y = w.y + w.rx * seite, von = Math.min(meter - vor, m), bis = Math.max(meter + nach, m), bretter = []; let wand = 0;
    for (let q = von; q <= bis + 0.01; q += SCHRITT) { const p = bei(b, q); if (p.karte !== karte) continue; const X = p.x - p.ry * seite, Y = p.y + p.rx * seite; bretter.push([X, Y]); if (karte !== 'park' && netz(karte).wand(X, Y)) wand++; }
    for (const [i, r] of RICHTUNG.entries()) {
      if (bretter.some(([a, c]) => { const s = (a - x) * r[0] + (c - y) * r[1], q = Math.abs((a - x) * r[1] + (c - y) * r[0]); return s > 0.5 && s < 1.6 && q < 0.7; })) continue; // weder Treppe noch Quersteg liegen unter dem eigenen Steg
      for (let quer = 0; quer <= QUER; quer += BRETT) {
        const X = x + r[0] * quer, Y = y + r[1] * quer; if (karte === 'park' && amRing(X, Y) || quer && GLEIS[karte].some(([a, c]) => Math.hypot(a - X, c - Y) < 1)) break; // über kein Gleis und nicht über den Zaun
        const preis0 = d * (b.boot ? 2 : 1) + quer * 1.8 + wand * 3 + [0, 1.5, 1.5, 4][i]; if (best && preis0 >= best.preis) break;
        const preis = treppe(karte, X, Y, r, stufen(w.h)); if (preis == null) continue;
        const p = preis0 + preis; if (!best || p < best.preis) best = { preis: p, karte, h: w.h, weit: Math.round(v * d), quer: Math.round(quer), frei: preis === 0, richtung: i, treppe: [X, Y], bretter: [...gleich(bretter), ...Array.from({ length: Math.round(quer / BRETT) + 1 }, (_, j) => [x + r[0] * j * BRETT, y + r[1] * j * BRETT])].filter(([a, c]) => a > 0.4 && c > 0.4 && a < netz(karte).w - 0.4 && c < netz(karte).h - 0.4) /* am Rand der Karte ist Schluss: Hinter der Station inka-station steht der Zug schon im Tunnel */ };
      }
    }
  } }
  return best;
}
const r1 = v => Math.round(v * 100) / 100, aus = {}; let fehlt = 0;
for (const b of ALLE) if (b.art !== 'turm') {
  const l = b.art === 'schiene' ? haltepunkte(b) : Array.from({ length: Math.max(2, Math.round(b.mess.laenge / ALLE_M)) }, (_, i, n = Math.max(2, Math.round(b.mess.laenge / ALLE_M))) => b.mess.laenge * (i + 0.5) / n);
  for (const meter of l) { const s = steg(b, meter); if (!s) { fehlt++; console.log(`${b.x} ${meter.toFixed(0)}: keine Stelle`); continue; } console.log(b.x, meter.toFixed(0), s.karte, `${s.weit} m weiter, ${s.quer} quer`, s.frei ? 'Weg' : 'Gelände', 'ab nach', 'S O W N'.split(' ')[s.richtung], s.treppe.map(v => v.toFixed(1)).join('/'), `h ${s.h.toFixed(1)}`, s.bretter.length);
    (aus[s.karte] ||= []).push([b.x, r1(meter), +(s.karte === 'park' && s.h >= 3), stufen(s.h), s.richtung, ...s.treppe.map(r1), s.bretter.flat().map(r1)]); }
}
const zeilen = Object.entries(aus).map(([k, l]) => `  '${k}': [\n${l.map(s => `    ${JSON.stringify(s)},`).join('\n')}\n  ],`);
fs.writeFileSync(pfad('js/park/sicherheit/stege.gen.js'), `// Erzeugt von tools/park/stege.mjs. Nicht von Hand ändern.\n// Je Karte: [Bahn, Meter des Haltepunkts, über den Kronen, Stufen, Richtung der Treppe (S O W N), Treppe x, y, Bretter x, y, x, y …] in Feldern\nexport const STEGE = {\n${zeilen.join('\n')}\n};\n`);
console.log(Object.values(aus).flat().length, 'Stege,', fehlt, 'ohne Stelle'); process.exit(0);
