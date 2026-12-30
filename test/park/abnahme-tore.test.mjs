// Abnahmepunkt 20 auf der Spielkarte: Sind alle sechs Sektortore zu (und ihre Fluchttüren auch), kommt man von jedem begehbaren Feld noch zu Fuß zu einem Ausgang und zu allen vier Sammelplätzen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './hilfe.mjs';
import karte from '../../js/park/karten/park.gen.js';
import { TORE } from '../../js/park/sicherheit/szene.js';

const { infrastruktur: I } = JSON.parse(readFileSync(new URL('../../tools/park/data/imaginelane-karte.json', import.meta.url), 'utf8'));
const rows = karte.layouts[0].map, W = 560, H = 560, feld = ([x, y]) => [x / 1.28, y / 1.28], GEH = new Set('.,:_=+P'), geh = (x, y) => x >= 0 && y >= 0 && x < W && y < H && GEH.has(rows[y][x]);
// Ein geschlossenes Tor: alles Begehbare quer zum Weg, von Wand zu Wand, zwei Felder tief
const quer = (at, [rx, ry]) => { const zu = new Set(), [ox, oy] = feld(at); for (const s of [1, -1]) for (const tief of [-0.75, -0.25, 0.25, 0.75]) for (let l = 0; l < 30; l += 0.2) { const x = Math.floor(ox + rx * tief - ry * l * s), y = Math.floor(oy + ry * tief + rx * l * s); if (!geh(x, y)) { if (l > 2) break; continue; } zu.add(y * W + x); } return zu; };
function inseln(zu) { // zusammenhängende begehbare Flächen
  const nr = new Int32Array(W * H).fill(-1), l = []; for (let i = 0; i < W * H; i++) { if (nr[i] >= 0 || zu.has(i) || !geh(i % W, (i / W) | 0)) continue; const q = [i]; nr[i] = l.length; for (const p of q) { const x = p % W, y = (p / W) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (y + b) * W + x + a; if (geh(x + a, y + b) && nr[n] < 0 && !zu.has(n)) { nr[n] = l.length; q.push(n); } } } l.push(q.length); }
  return { l, bei: at => { const [x, y] = feld(at).map(Math.floor), s = new Set(); for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const n = nr[(y + b) * W + x + a]; if (n >= 0) s.add(n); } return s; }, nr };
}

test('Abnahmepunkt 20: Alle Sektortore zu, und jedes begehbare Feld hat noch einen Weg zu einem Ausgang und zu den Sammelplätzen', t => {
  const tore = I.sektortore.map((s, i) => quer([s.x, s.y], TORE[i].r)), zu = new Set(tore.flatMap(s => [...s])); tore.forEach((s, i) => assert.ok(s.size >= 8, `${I.sektortore[i].n}: ${s.size} Felder`));
  const A = inseln(zu), start = karte.layouts[0].gate, draussen = A.nr[start[1] * W + start[0]], ohne = A.l.reduce((s, n, i) => s + (i === draussen ? 0 : n), 0);
  assert.equal(ohne, 0, `${ohne} Felder ohne Weg hinaus`); for (const p of I.sammelplaetze) assert.ok(A.bei([p.x, p.y]).has(draussen), p.n);
  // Gegenprobe: Erst wenn auch die zehn Notausgänge zu sind, zerfällt der Park in seine Sektoren. Die Tore trennen also wirklich, und jeden hinter ihnen retten die Notausgänge
  const aus = new Set(zu); for (const p of I.notausgaenge) { const [x, y] = feld(p).map(Math.floor); for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (geh(x + a, y + b)) aus.add((y + b) * W + x + a); }
  const B = inseln(aus), gross = B.l.filter(n => n > 500); assert.ok(gross.length >= 5, `nur ${gross.length} Sektoren`);
  t.diagnostic(`Tore zu (${tore.map((s, i) => `${I.sektortore[i].n} ${s.size} Felder`).join(', ')}): ${A.l[draussen]} begehbare Felder, ${ohne} ohne Ausgang; dazu die Notausgänge zu: ${gross.length} getrennte Sektoren (${gross.join(', ')} Felder)`);
});
