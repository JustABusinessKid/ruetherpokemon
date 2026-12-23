// Rabino Expo, Agent A: Karten-Baukasten und gemeinsame Vorgaben der acht Missionen.
// plan() wie in js/quest/kraemer-missions.js (dort nicht exportiert): Raster aus Wand, room schneidet Boden hinein (Ränder
// eingeschlossen), block füllt wieder Wand, put/h/v setzen Zeichen. test/jahr/m03-expo-a-karten.test.mjs prüft Türen, Wege, Standorte.
export function plan(w, h) {
  const g = Array.from({ length: h }, () => Array(w).fill('#'));
  const P = {
    room(x0, y0, x1, y1, ch = '.') { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; return P; },
    block(x0, y0, x1, y1) { return P.room(x0, y0, x1, y1, '#'); },
    put(ch, ...pts) { for (const [x, y] of pts) g[y][x] = ch; return P; },
    h(ch, y, x0, x1, step = 1) { for (let x = x0; x <= x1; x += step) g[y][x] = ch; return P; },
    v(ch, x, y0, y1, step = 1) { for (let y = y0; y <= y1; y += step) g[y][x] = ch; return P; },
    rows: () => g.map(r => r.join('')),
  };
  return P;
}
// Alle Missionen des Monats: kein Kampf (erwischt = festgequatscht), nie gespiegelt (Wege und Sprüche hängen an der Karte)
export const BASIS = { nofight: true, mirror: false, timeMs: null };
// Bilder dieses Monats (art/jahr/m03-expo/a/<name>.png)
export const A = name => `jahr/m03-expo/a/${name}`;

// ---------- Führung (js/quest/schritte.js): Ziele für Schritte, die sich wiederholen (holen und bringen, alle gleichzeitig). Auch im April. ----------
export const obj = (st, ch) => st.objs.filter(o => o.kind === 'obj' && ch.includes(o.ch));
export const offen = (st, ch) => obj(st, ch).filter(o => !o.count);
export const traegt = (st, sache) => st.units.some(u => !u.down && u.thing === sache);
const auftragVon = u => u.busy?.obj ?? u.intent?.obj ?? null;
const ruht = u => !u.down && !u.busy && !u.intent && !u.path.length && !u.held;
// Wer gerade steht, bekommt den nächsten Auftrag; sind alle unterwegs, gilt weiter ihrer. was(u) → Ziele für diese Einheit
export function jeder(st, was) {
  const paare = l => l.flatMap(u => was(u).map(o => ({ ...o, wer: u.i }))), da = st.units.filter(u => !u.down), r = paare(da.filter(ruht));
  const l = r.length ? r : paare(da), z = st.regie?.ziel, alt = z && l.find(o => o.x === z.x && o.y === z.y && o.wer === z.wer);
  return alt ? [alt] : l; // einmal gezeigt, bleibt es dabei
}
// Erledigen, was noch offen ist: Was ein anderer schon macht, zeigt die Spur keinem zweiten
export const verteilt = (st, liste, kann = () => true) => jeder(st, u => (kann(u) ? liste.filter(o => !st.units.some(x => x !== u && auftragVon(x) === o.id)) : []));
// Holen und bringen: Wer die Sache trägt, bringt sie; sonst holt der Nächste eine, solange noch welche fehlen
export function tragen(st, sache, quellen, ziele, fehlen = 1) {
  const hat = st.units.filter(u => !u.down && u.thing === sache), bringt = jeder(st, u => (u.thing === sache ? ziele : []));
  if (hat.some(ruht) || hat.length >= fehlen) return bringt;
  const holt = verteilt(st, quellen, u => !u.thing);
  return holt.length ? holt : bringt;
}
// Freie Stelle der Plattform, möglichst weit weg von denen, die dort herumstehen (ein Tipp auf sie wählt sie nur aus)
export function platz(st, art) {
  const frei = p => Math.min(9, ...st.units.filter(u => !ruht(u) ? false : !u.thing).map(u => Math.hypot(u.x - p.x - 0.5, u.y - p.y - 0.5)));
  const p = [...st.pads].sort((a, b) => frei(b) - frei(a))[0];
  return [{ x: p.x, y: p.y, art }];
}
// Einer dreht seine Runde und macht Fertiges rückgängig (Ramona, Christian, Viktor): Felder bis zu ihm, Pausen mitgezählt. 0 = er steht dort
export function kommt(st, typ, o, r = 2.6) {
  const e = st.enemies.find(x => x.type === typ), n = e?.patrol.length || 0, nah = (x, y) => Math.hypot(x - o.x - 0.5, y - o.y - 0.5) <= r;
  if (e && nah(e.x, e.y)) return 0;
  for (let k = 0, x = e?.x, y = e?.y, weg = 0; k <= n && n; k++) {
    const q = e.patrol[(e.wp + k) % n], l = Math.hypot(q.x + 0.5 - x, q.y + 0.5 - y);
    for (let i = 0; i <= l; i += 0.5) if (nah(x + (q.x + 0.5 - x) * i / (l || 1), y + (q.y + 0.5 - y) * i / (l || 1))) return weg + i;
    weg += l + (q.wait || 0) / 400; x = q.x + 0.5; y = q.y + 0.5;
  }
  return Infinity;
}
// Hinter ihm her: zuerst, wo er so bald nicht mehr vorbeikommt (vorsprung Felder), sonst das, wo er zuletzt war. Leer = er steht gerade davor
export function hinterher(st, typ, liste, vorsprung = Infinity) {
  const l = liste.map(o => [kommt(st, typ, o), o]).filter(([k]) => k > 3).sort((a, b) => b[0] - a[0]);
  const s = l.filter(([k]) => k >= vorsprung);
  return (s.length ? s : l.slice(0, 1)).map(([, o]) => o);
}
// Wo ein Ziel auf der Karte liegt, für den Schritttext: „oben links“, „unten“, „Mitte“
export const wo = (st, o) => [['oben', '', 'unten'][Math.floor(o.y / st.h * 3)], ['links', '', 'rechts'][Math.floor(o.x / st.w * 3)]].filter(Boolean).join(' ') || 'Mitte';
