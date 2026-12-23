// Adventskalender Jahr 2: Baukasten einer Tür. Jede Tür ist eine kleine Weihnachtsmission an einem Ort aus 2027 (eine Karte, zwei
// Varianten, ein Kniff). Schauplatz, Gegnertypen und Bilder kommen aus dem Monat, in dem der Ort gebaut wurde.
// meta = { ruether: empfohlener Rüther (null = frei), solo: nur dieser eine }; q = Missionsfelder; map = Zeilen; varianten = zwei.
// Jede Tür führt: schritte (js/quest/schritte.js) sagt oben, was jetzt dran ist und wo, tipps (js/quest/tipps.js) erklärt eine Regel erst,
// wenn sie dran ist. Die Karten stehen hochkant (Start meist unten): So füllen sie das Handy, und die Kacheln sind groß genug zum Tippen.
import { fuehrung } from '../../../quest/schritte.js';
import { THEMES as JUNI } from '../../m06-sommerfest/a/garten.js';
import { THEMEN as JULI } from '../../m07-splash/a/themen.js';
import { THEMES as SEPTEMBER } from '../../m09-mosel/a/typen.js';

export const TUEREN = [];
export function tuer(tag, meta, q) {
  const { map, gate, varianten, layout, schritte, reden, mit, tipps = [], ...rest } = q, id = `m12-tuer-${String(tag).padStart(2, '0')}`;
  const mission = { id, timeMs: null, nofight: true, mirror: false, finish: 'goal', ...rest, ...(meta.solo && { solo: meta.ruether }),
    regie: fuehrung({ schritte, reden, mit: { ...mit, schritt(st, ...a) { st.regie.vor = st.regie.ziel; mit?.schritt?.(st, ...a); } } }), tipps: tipps.map((t, i) => ({ id: `${id}-${i + 1}`, ...t })),
    layouts: [{ id: 'karte', name: rest.place, gate, ...layout, map, variants: varianten }] };
  TUEREN[tag - 1] = { mission, door: { id, title: rest.name, place: rest.place, theme: rest.theme, ruether: meta.ruether || null, solo: !!meta.solo } };
  return mission;
}

// ---------- Bausteine der Führung ----------
export const objekte = (st, zeichen) => st.objs.filter(o => o.kind === 'obj' && zeichen.includes(o.ch));
export const offen = (st, zeichen) => objekte(st, zeichen).filter(o => o.count < (st.legend[o.ch].n ?? 1) && !(o.cdUntil > st.time));
export const matte = (st, u) => st.pads.map(p => ({ x: p.x, y: p.y, wer: u.i })); // die Fußmatte am Start, für diese Einheit
export const bleib = (st, liste) => { const Z = st.regie.vor, l = Z?.id != null ? liste.filter(o => o.id === Z.id) : []; return l.length ? l : liste; }; // zwei gleich nahe Ziele: Die Spur springt nicht hin und her (vor = Ziel von eben)
// Hin und her tragen: Hat jemand die Sache, wird er zum Ziel geführt (Zeichen der Legende, ohne ziel zur Startmatte), sonst der Nächste zur
// Quelle. holt, bringt = Text des Schritts (bringt auch als Funktion des Ziels)
export const tragen = ({ sache, holen, ziel = null, holt, bringt }) => ({
  text: (st, z) => (st.objective.done >= st.objective.total ? 'Geschafft!' : (z ? holen.includes(z.ch) : !st.units.some(u => u.thing === sache)) ? holt : typeof bringt === 'function' ? bringt(z, st) : bringt),
  fertig: st => st.objective.done >= st.objective.total,
  ziele(st) {
    const traeger = st.units.filter(u => u.thing === sache);
    return bleib(st, traeger.length ? traeger.flatMap(u => (ziel ? offen(st, ziel).map(o => ({ ...o, wer: u.i })) : matte(st, u))) : objekte(st, holen));
  },
});
// Zweite Regie für Eiskarten: Ein Loch im Eis friert nach ms wieder zu. So kann sich niemand den Rückweg abschneiden.
export const friertZu = ms => ({
  start(st) { st.regie = { ...st.regie, eis: st.tiles.flatMap((c, i) => (c === 'i' ? [i] : [])), zu: {} }; },
  schritt(st) {
    const { eis, zu } = st.regie;
    for (const i of eis) {
      if (st.tiles[i] !== 'W') continue;
      zu[i] ??= st.time + ms;
      if (st.time < zu[i]) continue;
      delete zu[i]; st.tiles[i] = 'i'; st.broken.push(i); st.paths.clear(); // broken: Die Ansicht malt diese Kacheln neu
    }
  },
});

// ---------- Winter an Orten, die ihr Monat nur im Sommer gebaut hat ----------
// Der Schauplatz des Monats bleibt, wie er ist (dort ist Juni, Juli, September). Hier liegt Schnee: Rasen weiß, dazu mission.winter für
// Schneehauben, Lichterketten und Flocken.
const SCHNEE = { f1: '#eef3f8', f2: '#e3ebf3', fd: '#c3d1de', fl: '#ffffff', t1: '#5f8f6a', t2: '#3f6f50', t3: '#254a36', h1: '#3f6f50', h2: '#2f5a40', h3: '#1d3d2b', hl: '#6f9f7c', q1: '#5f86a6', q2: '#7ba3c0', q3: '#a5c6dc', ql: '#eaf6ff', cone: '#E0A52B' };
const NACHT = { ...SCHNEE, f1: '#a9b9cf', f2: '#9eafc7', fd: '#8093ae', fl: '#dde7ef', cone: '#F4E8C8' };
const zeichen = (st, x, y) => st.tiles[y * st.w + x];
const strasse = JULI['m07-strasse'];
export const WINTER = {
  'm12-grillplatz': { ...JUNI['m06-schanze'], ...SCHNEE },
  'm12-schanze': { ...JUNI['m06-abend'], ...NACHT },
  'm12-weinberg': { ...SEPTEMBER['m09-camp'], ...SCHNEE },
  // Hüttenbergstraße: Vorgärten tief verschneit, auf Fahrbahn und Gehweg liegen Reste, Autos und Tonnen tragen Hauben
  'm12-rodelbahn': { ...strasse, ...SCHNEE, paint: {
    floor(g, t, st, x, y, K) {
      const c = zeichen(st, x, y), weiss = c === ',' || (!':=_+.Z'.includes(c) && [[0, 1], [0, -1], [-1, 0], [1, 0]].some(([dx, dy]) => zeichen(st, x + dx, y + dy) === ','));
      if (weiss) K.px(g, (x + y) % 2 ? t.f1 : t.f2, 0, 0, 16, 16); else strasse.paint.floor(g, t, st, x, y, K);
      for (let k = 0; k < (weiss ? 4 : 7); k++) if (K.hash(x, y, k + 700) < 0.6) K.px(g, weiss ? t.fd : k % 2 ? t.f1 : t.fd, Math.floor(K.hash(x, y, k + 710) * 11), Math.floor(K.hash(x, y, k + 720) * 14), weiss ? 2 : 5, weiss ? 1 : 2);
      return true;
    },
    cover(g, t, st, x, y, K) { strasse.paint.cover(g, t, st, x, y, K); K.px(g, t.f1, 3, 2, 10, 2); K.px(g, t.fd, 4, 4, 8, 1); return true; },
  } },
};
export const WINTER_BG = { 'm12-grillplatz': 'art/jahr/m12-lichterkrieg/a/bg-nachbarn.png', 'm12-schanze': 'art/bg-silvester.png', 'm12-weinberg': 'art/bg-silvester.png', 'm12-rodelbahn': 'art/jahr/m12-lichterkrieg/a/bg-nachbarn.png' };
