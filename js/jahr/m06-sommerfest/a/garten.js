// Sommerfest auf der Schanze: der Garten der Rütherschanze als gemeinsame Grundkarte aller sechs Missionen (44×30), die drei
// Schauplätze (Tag, Abend, Gewitter) mit eigenen Kachelmalern und die Gegnertypen des Monats. Jede Mission baut auf garten() auf
// und stellt ihre eigenen Sachen hinein: So wächst der Festplatz von Woche zu Woche.
import { fuehrung } from '../../../quest/schritte.js';

const ART = 'jahr/m06-sommerfest/a';
export const art = name => `${ART}/${name}`;

// Raum-Baukasten wie in js/quest/kraemer-missions.js: Raster aus Wand; room schneidet Boden hinein, block füllt Wand, put/h/v setzen Zeichen.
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

// Der Garten (x 0…43, y 0…29). Oben in der Mitte das Haus mit Küchentür (17,6) und Terrassentür (26,6), davor die Terrasse.
// Oben rechts der Schuppen mit Tür nach Westen (35,4) und nach Süden (38,7). Links die Einfahrt hinter einer Hecke mit Gartentor
// (6,14); die Hecke ist oben und unten offen. Rechts der Obstgarten hinter einer Hecke mit Lücke (31,15…16) und Tor (31,23).
// Unten links der Teich. In der Mitte die Festwiese.
export const W = 44, H = 30;
export const HAUS = [14, 2, 29, 5], SCHUPPEN = [36, 2, 41, 6], TERRASSE = [13, 7, 30, 9];
// Die acht alten Obstbäume (Woche 1), immer ein Paar aus einem trockenen und einem Baum im Rasensprenger (drei Kacheln daneben)
export const BAEUME = [[34, 12], [37, 12], [39, 20], [39, 17], [34, 25], [37, 25], [17, 26], [20, 26]];
export function garten() {
  return plan(W, H)
    .room(1, 1, 42, 28)
    .block(13, 1, 30, 6).room(...HAUS).put('D', [17, 6], [26, 6])
    .block(35, 1, 42, 7).room(...SCHUPPEN).put('D', [35, 4], [38, 7])
    .v('T', 6, 8, 22).put('D', [6, 14])
    .v('T', 31, 11, 27).put('.', [31, 15], [31, 16]).put('D', [31, 23])
    .room(9, 21, 14, 25, 'W');
}
// Karten-Zusätze, die jede Mission mitgibt: indoor = gedeckte Tische statt Liegen (draw.js), innen/deck = eigener Boden,
// stumpf = Baumstümpfe statt Bäume (was von Woche 1 übrig ist)
export const LAYOUT = { indoor: [HAUS, SCHUPPEN], innen: [HAUS, SCHUPPEN], deck: [TERRASSE] };
export const STUEMPFE = BAEUME.map(([x, y]) => `${x},${y}`);

// ---------- Kachelmaler ----------
const INK = '#1E2A22', PAPER = '#F4E8C8';
const inRect = (list, x, y) => (list || []).some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
const paint = {
  // Boden: im Haus Dielen, im Schuppen Beton, auf der Terrasse Holzdeck; sonst malt das Thema Rasen, Kies und Ufer
  floor(g, t, st, x, y, K) {
    const L = st.layout || {};
    if (inRect(L.deck, x, y)) {
      K.px(g, t.p2, 0, 0, 16, 16);
      for (let k = 0; k < 4; k++) K.px(g, t.p1, 0, k * 4, 16, 3);
      K.px(g, t.p2, (x * 5 + 3) % 16, 0, 1, 16);
      return true;
    }
    if (!inRect(L.innen, x, y)) return false;
    if (x >= SCHUPPEN[0]) { // Schuppen: Beton mit Fugen und Ölfleck
      K.px(g, '#9a9ea3', 0, 0, 16, 16); K.px(g, '#74787d', 0, 0, 16, 1); K.px(g, '#74787d', 0, 0, 1, 16);
      if (K.hash(x, y, 3) < 0.2) K.px(g, '#5d6166', 4 + Math.floor(K.hash(x, y, 4) * 8), 5 + Math.floor(K.hash(x, y, 5) * 7), 3, 2);
      return true;
    }
    K.px(g, '#b98a56', 0, 0, 16, 16); // Dielen
    for (let k = 0; k < 4; k++) K.px(g, '#7d5530', 0, k * 4 + 3, 16, 1);
    K.px(g, '#7d5530', (x * 7 + y * 3) % 14 + 1, ((x + y) % 4) * 4, 1, 3);
    return true;
  },
  // Deckung: draußen jede dritte Kachel eine Bierbank oder ein Sonnenschirm statt der Liege; drinnen malt das Thema gedeckte Tische
  cover(g, t, st, x, y, K) {
    if (inRect(st.layout?.indoor, x, y)) return false;
    const r = K.hash(x, y, 61);
    if (r < 0.34) { // Biertisch mit zwei Bänken, von oben
      g.fillStyle = 'rgba(30,42,34,.25)'; g.fillRect(4, 26, 26, 4);
      K.px(g, INK, 1, 2, 14, 3); K.px(g, '#b08250', 2, 3, 12, 1);
      K.px(g, INK, 0, 5, 16, 6); K.px(g, '#d9a45c', 1, 6, 14, 4); K.px(g, '#b08250', 1, 9, 14, 1);
      K.px(g, INK, 1, 11, 14, 3); K.px(g, '#b08250', 2, 12, 12, 1);
      K.px(g, '#F2C94C', 4, 7, 2, 2); K.px(g, PAPER, 9, 6, 3, 2);
      return true;
    }
    if (r < 0.6) { // Sonnenschirm von oben: acht Felder, abwechselnd Farbe und Creme
      const c = ['#B03B2B', '#3FC1B0', '#E0A52B', '#3F8EF5'][Math.floor(K.hash(x, y, 62) * 4) % 4];
      g.fillStyle = 'rgba(30,42,34,.25)'; g.fillRect(6, 24, 24, 6);
      K.px(g, INK, 3, 1, 10, 14); K.px(g, INK, 1, 3, 14, 10);
      K.px(g, c, 4, 2, 8, 12); K.px(g, c, 2, 4, 12, 8);
      K.px(g, PAPER, 7, 2, 2, 12); K.px(g, PAPER, 2, 7, 12, 2);
      K.px(g, INK, 7, 7, 2, 2);
      return true;
    }
    return false; // Liege mit Handtuch
  },
  // Deko: Baumstümpfe, wo in Woche 1 die Obstbäume standen (layout.stumpf); sonst Baum bzw. Hecke
  deco(g, t, st, x, y, K) {
    if (!(st.layout?.stumpf || []).includes(`${x},${y}`)) return false;
    g.fillStyle = 'rgba(30,42,34,.3)'; g.fillRect(6, 24, 22, 5);
    K.px(g, INK, 4, 6, 8, 8); K.px(g, '#3a2c22', 5, 7, 6, 6); K.px(g, '#5a4636', 6, 7, 4, 2); K.px(g, '#1c1512', 7, 9, 2, 2);
    K.px(g, INK, 3, 12, 2, 2); K.px(g, INK, 11, 12, 2, 2);
    K.px(g, '#2a2a2a', 2, 14, 3, 1); K.px(g, '#2a2a2a', 10, 15, 4, 1); // Asche
    return true;
  },
};

// ---------- Schauplätze ----------
// Tag (Wochen 1 bis 3): sattes Grün, Backsteinhaus, Liegen, Bierbänke und Sonnenschirme. Abend (Mückenabwehr, Finale): dunkler,
// Lichterketten an den Wänden. Gewitter: graublau, nasser Rasen.
const TAG = { bg: '#1b2e1c', floor: 'grass', wall: 'camp', cover: 'liege', edge: true, cone: '#F4E8C8', coneK: 1.8,
  f1: '#86b552', f2: '#7aa94a', fd: '#5f8f3a', fl: '#F4E8C8', w1: '#b8573d', w2: '#e8dcc0', w3: '#7e3426', wl: '#d98366', wf: '#bfae8c',
  v1: '#4e8a35', v2: '#b07a20', v3: '#6b3a7a', d1: '#9a8a70', d2: '#5e5240', q1: '#2f6f9f', q2: '#3a7fb2', q3: '#5c9fcf', ql: '#bfe3f5',
  k1: '#cfc4a6', k2: '#b8ab8a', k3: '#8f8468', s1: '#e2cf98', s2: '#cdb87e', t1: '#6aa845', t2: '#3f7a34', t3: '#25521f', tr: '#6b4423',
  h1: '#3f7a34', h2: '#2f6128', h3: '#1d461b', hl: '#5c9a45', p1: '#b08250', p2: '#7d5530', c1: '#f1ece0', c2: '#cfc8b6', c3: '#9a9384', paint };
export const THEMES = {
  'm06-schanze': TAG,
  'm06-abend': { ...TAG, bg: '#0f1830', lights: true, coneK: 2, f1: '#4f7a4a', f2: '#477043', fd: '#355a37', fl: '#c9b98a', w1: '#7e3f33', w2: '#b9ad94', w3: '#562620', wl: '#a0604e',
    q1: '#1f4a68', q2: '#285a7c', q3: '#3f7a9a', ql: '#8fb9cf', k1: '#9a927c', k2: '#878069', k3: '#69634f', s1: '#a89a70', s2: '#94875f',
    t1: '#467a3c', t2: '#2f5a30', t3: '#1b3d22', h1: '#2f5a36', h2: '#24492c', h3: '#16331f', hl: '#467a50', p1: '#8a6540', p2: '#5f4228' },
  'm06-gewitter': { ...TAG, bg: '#0e141c', coneK: 2, f1: '#5c8a66', f2: '#538060', fd: '#3d6650', fl: '#9fb6c4', w1: '#7a4a44', w2: '#a9a9a2', w3: '#4f2c2a', wl: '#94645c',
    q1: '#2a4f6a', q2: '#33607e', q3: '#4f7f9c', ql: '#a9c6d6', k1: '#8f948f', k2: '#7c817c', k3: '#5f645f', s1: '#8f9a86', s2: '#7b8672',
    t1: '#4a7c56', t2: '#335c44', t3: '#1f3f30', h1: '#33604a', h2: '#274d3c', h3: '#18362a', hl: '#4a7c60', p1: '#7d6850', p2: '#574636' },
};
const BG = 'art/jahr/m06-sommerfest/a';
export const THEME_BG = { 'm06-schanze': `${BG}/bg-schanze.png`, 'm06-abend': `${BG}/bg-abend.png`, 'm06-gewitter': `${BG}/bg-gewitter.png` };

// ---------- Gegnertypen ----------
export const ENEMIES = {
  // Hildegard mit dem Gartenschlauch: löscht, was brennt (fire), und quatscht fest
  'm06-hildegard': { name: 'Hildegard mit Schlauch', sight: 6, angle: 90, speed: 2.1, hp: 120, dps: 4, face: 'hildegard', fire: true, opt: { talks: 5000 },
    lines: { sus: ['Junge? Was machst du da am Baum?', 'Riecht das hier nach Rauch?'], talk: ['Junge, komm mal her! Was hast du mit dem Feuerzeug vor?', 'In meinem Garten wird nicht gezündelt.', 'Der Kirschbaum ist von deinem Opa. Der bleibt stehen.', 'Hol dir Kohle im Baumarkt wie normale Leute.'],
      fire: ['Mein Garten! Wasser marsch!', 'Wer zündelt hier? Na warte!', 'Junge! Das ist kein Lagerfeuer!'], calm: ['Ich sag ja nix. Aber ich hab den Schlauch.', 'Das merk ich mir bis Weihnachten.'], wake: ['Wo ist der Schlauch?'] } },
  // Der Nachbar hinter dem Zaun: in der zweiten Variante löscht er mit der Gießkanne mit
  'm06-nachbar': { name: 'Nachbar', sight: 5, angle: 90, speed: 2, hp: 80, dps: 4, sprite: 'q-camper', fire: true, quits: true, opt: { talks: 5000 },
    lines: { sus: ['Was ist denn bei Rüthers wieder los?', 'Hallo? Geht das auch leiser?'], talk: ['Um eins ist Mittagsruhe. Das wissen Sie.', 'Ihr Rauch zieht auf meine Wäsche.', 'Die Hecke ist auf Ihrer Seite zu hoch. Ich hab gemessen.', 'Feiern Sie ruhig. Ich schreibe nur mit.'],
      fire: ['Es brennt bei Rüthers! Schon wieder!', 'Die Gießkanne! Wo ist die Gießkanne?'], calm: ['Ich sag nur: Hausordnung.', 'Das geht alles ins Protokoll.'], wake: ['Ist schon Mittagsruhe?'] } },
  // Mücke: weiß immer, wo die Rüther sind (stalks), sticht statt zu reden und meidet Viktor (avoids, js/quest/engine.js stalkStep)
  'm06-muecke': { name: 'Mücke', sight: 0, angle: 0, speed: 2.8, hp: 20, dps: 0, sprite: art('q-muecke'), heldText: 'Gestochen!',   // statt „Festgequatscht!“ aus der Ansicht
    opt: { stalks: true, talks: 3500, avoids: { unit: 'viktor', r: 3.5 }, tag: { id: 'stich', slow: 0.9, label: 'Mückenstich' } },
    lines: { talk: ['Bsssss!', 'Sssst. Pieks.', 'Bssss … pieks!'], calm: ['Bsss.'], wake: ['Bss?'] } },
};

// Für alle Missionen gleich: Event-Missionen ohne Kampf, nie gespiegelt (die Hinweise nennen links und rechts)
export const BASIS = { nofight: true, mirror: false, place: 'Rütherschanze, Garten' };
// Essensglocke an der Terrasse: die Ablenkung im Garten (lockt alle in Hörweite an)
export const GLOCKE = { art: art('q-glocke'), name: 'Essensglocke', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 13, text: 'BIMM BIMM! ESSEN!' }, done: 'Gleich bimmelt es.' };

// Eine Regel im Spiel (js/quest/tipps.js): kommt, wenn man sie zum ersten Mal braucht
export const R = (id, sagt, wann, x) => ({ id, sagt, wann, ...x });

// Dieselben zwei Helfer wie in js/jahr/m05-mai/a/bau.js (Monate laden einander nicht)
// ---------- Führung ----------
// Was ist jetzt dran? Die Missionen dieses Monats haben freie Reihenfolge, Teams und Figuren, die einem Sachen abnehmen. Deshalb rechnet die Führung
// den nächsten Handgriff aus dem Stand aus statt aus einer festen Liste: Wer die Zutat schon trägt, bringt sie hin, sonst wird sie geholt (Kette
// needs/gives der Legende). Wohin schon jemand unterwegs ist, das zeigt sie dem Nächsten nicht noch einmal.
//   dran(st, 'ar', { x: 'micha' }) → [{ x, y, ch, id, wer }]   Ziel-Zeichen in Reihenfolge; wer = wen sie dafür vorschlägt, wenn er die Hände frei hat;
//   darf(st, Zeichen, u) → false = für den gerade nichts
const zahl = D => D.n ?? (D.gives && !D.goal ? Infinity : 1);
export function dran(st, ziele, wer = {}, darf = null) {
  const hin = u => u.intent?.obj ?? u.busy?.obj, objs = ch => st.objs.filter(o => o.kind === 'obj' && o.ch === ch);
  const da = st.units.filter(u => !u.down), leer = da.filter(u => !u.thing && hin(u) == null);
  const offen = ch => {
    const D = st.legend[ch], l = objs(ch), treffer = l.filter(o => o.content === 'hit' && o.open && !o.count);
    return D.kind !== 'search' ? l.filter(o => (o.count || 0) < zahl(D)) : treffer.length ? treffer : l.some(o => o.count) ? [] : l.filter(o => !o.open);
  };
  const paare = (l, us) => l.flatMap(o => us.filter(u => !darf || darf(st, o.ch, u)).map(u => ({ x: o.x, y: o.y, ch: o.ch, id: o.id, wer: u.i, warten: o.cdUntil > st.time })));
  const listen = [], kette = new Set();
  const plane = (ch, noch) => {
    kette.add(ch);
    const D = st.legend[ch], l = offen(ch), frei = D.needs && l.some(o => o.free), traeger = D.needs && !frei ? da.filter(u => u.thing === D.needs) : null;
    if (!l.length || noch <= 0) return;
    if (!traeger) { const lieb = leer.filter(u => u.id === wer[ch]); listen.push(paare(l, lieb.length ? lieb : leer)); return; }
    if (traeger.length) listen.push(paare(l, traeger));
    if (noch > traeger.length) plane(Object.keys(st.legend).find(c => st.legend[c].gives === D.needs), noch - traeger.length);
  };
  for (const ch of ziele) plane(ch, offen(ch).reduce((n, o) => n + zahl(st.legend[ch]) - (o.count || 0), 0));
  const frei = listen.map(l => l.filter(z => !st.units.some(u => hin(u) === z.id))), los = frei.map(l => l.filter(z => !z.warten)).find(l => l.length) || frei.find(l => l.length);
  // sonst: wer schon dran ist, damit Text und Spur stehen bleiben, bis es erledigt ist
  return los || da.map(u => ({ u, o: st.objs[hin(u)] })).filter(q => q.o && kette.has(q.o.ch)).map(({ u, o }) => ({ x: o.x, y: o.y, ch: o.ch, id: o.id, wer: u.i }));
}
// Die Führung dazu: ein Schritt, dessen Ziel und Text aus dem Stand kommen. texte = { Zeichen: 'was: wo' | (st, ziel) => Text }, im Team steht der Name davor.
// ziele(st) statt des Ziel-Zeichens, sonst(st) = Text, solange nichts zu zeigen ist. Wege und Spur machen einen Bogen um Blickkegel, knarzende Felder (k) und Zonen.
const NAME = { christian: 'Christian', hildegard: 'Hildegard', micha: 'Micha', viktor: 'Viktor', ramona: 'Ramona' };
export function lotse({ ziele, texte = {}, wer = {}, darf = null, sonst = () => 'Gleich geht es weiter', bilder = [], ...rest }) {
  const text = (st, z) => {
    if (!z) return sonst(st);
    const T = z.text ?? texte[z.ch], t = typeof T === 'function' ? T(st, z) : T;
    return st.units.length > 1 && z.wer != null && !z.alle ? `${NAME[st.units[z.wer].id]}: ${t}` : t;
  };
  const F = fuehrung({ schritte: [{ text, ziele: typeof ziele === 'function' ? ziele : st => dran(st, ziele, wer, darf), fertig: () => false }], ...rest });
  F.bilder = bilder; // für den Wegweiser am Rand, was nicht schon als Sache oder Station geladen wird
  const kegel = F.kosten;
  F.kosten = st => {
    const k = kegel(st), Z = st.objs.filter(o => o.kind === 'obj' && st.legend[o.ch].zone && !o.done).map(o => [o.x, o.y, st.legend[o.ch].zone.r + 0.7]);
    return (x, y) => k(x, y) + (st.tiles[y * st.w + x] === 'k' ? 20 : 0) + (Z.some(([a, b, r]) => Math.hypot(x - a, y - b) < r) ? 12 : 0);
  };
  return F;
}
