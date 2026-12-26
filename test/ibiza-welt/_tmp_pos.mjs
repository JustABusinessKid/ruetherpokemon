import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { KARTEN } from './hilfe.mjs';
import { spiel, meineFiguren, meinePunkte } from './laeden-hilfe.mjs';
const { ORTE, REG, stellen } = K;
const G = {}; for (const id of ['stadt', 'stadt-laden']) G[id] = F.gitter(KARTEN[id] || (await import(`../../js/quest/karten/${id}.gen.js`)).default);
const g = G.stadt, w = g.w, h = g.h;
// BFS vom Anleger
const a = stellen('stadt.anleger', 'treff')[0] || [(ORTE['stadt.anleger'].rect[0] + ORTE['stadt.anleger'].rect[2]) / 2, (ORTE['stadt.anleger'].rect[1] + ORTE['stadt.anleger'].rect[3]) / 2];
const seen = new Uint8Array(w * h); let s0 = F.naheFrei(g, a[0], a[1], 8); const Q = [Math.floor(s0[1] ?? s0.y) * w + Math.floor(s0[0] ?? s0.x)]; seen[Q[0]] = 1;
for (let q = 0; q < Q.length; q++) { const j = Q[q], x = j % w, y = (j / w) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h && g.feld(X, Y) && !seen[Y * w + X]) { seen[Y * w + X] = 1; Q.push(Y * w + X); } } }
console.log('erreichbar vom Anleger', Q.length);
const nah = (x, y) => { let best = 99; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const X = Math.floor(x) + dx, Y = Math.floor(y) + dy; if (X >= 0 && Y >= 0 && X < w && Y < h && seen[Y * w + X]) best = Math.min(best, Math.hypot(dx, dy)); } return best; };
const umg = (x, y, r = 4) => { const o = []; for (let Y = Math.floor(y) - r; Y <= Math.floor(y) + r; Y++) o.push(g.rows[Y]?.slice(Math.max(0, Math.floor(x) - r - 3), Math.floor(x) + r + 4)); return o.join('\n'); };
const zeig = process.argv.includes('alle');
const pr = (was, x, y, extra = '') => { const c = g.rows[Math.floor(y)]?.[Math.floor(x)], d = nah(x, y); const bad = d > 1.5 || c === 'W'; console.log(`${bad ? '!!' : '  '} ${was} [${x},${y}] '${c}' d=${d.toFixed(1)} ${extra}`); if (bad || zeig) console.log(umg(x, y)); };
for (const p of meinePunkte()) { if (p.karte === 'stadt-laden' || p.ort === '@zimmer') continue; const st = stellen(p.ort, p.platz)[p.i || 0]; if (!st) { console.log('!! kein Platz', p.id, p.ort, p.platz, p.i); continue; } pr(`P ${p.id}`, st[0], st[1], ORTE[p.ort].name); }
for (const zeit of ['11:30', '15:00', '20:00']) { const S = spiel({ zeit, team: ['micha'] }); for (const f of meineFiguren()) { const n = f.n || 1; for (let i = 0; i < n; i++) { const id = f.n ? `${f.id}#${i}` : f.id, q = S.wo(id); if (!q || q.karte !== 'stadt') continue; pr(`F ${zeit} ${id} ${f.name} (${q.tut})`, +q.x.toFixed(1), +q.y.toFixed(1), q.ort); } } }
// der Raum
const gl = G['stadt-laden']; console.log(gl.rows.join('\n'));
for (const p of meinePunkte().filter(p => p.karte === 'stadt-laden')) console.log(p.id, p.at, gl.rows[p.at[1]][p.at[0]], gl.frei(p.at[0], p.at[1]) ? 'frei' : 'zu', 'darunter', gl.rows[p.at[1] + 1]?.[p.at[0]]);
for (const [id, O] of Object.entries(ORTE)) if (O.map === 'stadt-laden') console.log(id, JSON.stringify(O.rect), JSON.stringify(O.spots));
