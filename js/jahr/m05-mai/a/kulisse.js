// Mai 2027, Agent A: Gegnertypen und Schauplätze der Mai-Missionen. Alle Figuren hier sind ausgedachte Statisten (gezeichnet,
// art/jahr/m05-mai/a/mai.py); die Rüther selbst stehen mit ihrem echten Gesicht als vorhandene Typen auf den Karten, Stefan ist die
// gemeinsame Figur aus js/jahr/figuren.js (redet über Kieser, Bulletproof Coffee und die Arbeiterklasse, nie über Viktors Geruch).
import { ART } from './bau.js';

export const GEGNER = {
  // Maiwache des (ausgedachten) Junggesellenvereins: schläft meistens, wer wach ist, verteidigt den Baum mit Vorträgen
  'm05-junggeselle': {
    name: 'Junggeselle', sight: 5, angle: 90, speed: 2.2, hp: 70, dps: 5, sprite: `${ART}q-junggeselle`, quits: true, opt: { talks: 5000 },
    lines: {
      sus: ['Wer da? Maiwache!', 'Hallo? Der Baum ist bewacht. Theoretisch.'],
      talk: ['Der Baum bleibt stehen. Das ist Tradition.', 'Auslöse für einen Maibaum: ein Kasten. Pro Meter.', 'Maiwache heißt wach bleiben. Ich übe noch.', 'Setz dich, ich erklär dir die Satzung. Paragraf eins: Bier.'],
      calm: ['War wohl der Wind.', 'Der Baum steht. Glaub ich.'], wake: ['Wo ist der Baum?'], sleep: ['Zzz … noch ’n Kölsch …', 'Zzz … Tradition …'],
    },
  },
  'm05-vorsitz': {
    name: 'Vorsitzender vom Junggesellenverein', sight: 6, angle: 80, speed: 2.1, hp: 90, dps: 5, sprite: `${ART}q-vorsitz`, special: true, opt: { talks: 6000 },
    lines: {
      sus: ['Moment. Sie kommen mir bekannt vor.', 'Halt. Vereinsangelegenheit.'],
      talk: ['Unser Maibaum ist weg. Sie wissen nicht zufällig etwas?', 'Die Auslöse steht in der Satzung: ein Fass. Und eine Entschuldigung.', 'Ich führe eine Liste. Sie stehen ganz oben.', 'Seit 1887 ist uns kein Baum abhandengekommen. Bis dieses Jahr.'],
      calm: ['Ich behalte Sie im Auge.', 'Das kommt ins Protokoll.'], wake: ['Wo ist meine Liste?'],
    },
  },
  'm05-demonstrant': {
    name: 'Demonstrant', sight: 4, angle: 110, speed: 1.8, hp: 60, dps: 3, sprite: `${ART}q-demonstrant`, quits: true, opt: { talks: 4000 },
    lines: {
      sus: ['Kollege? Auch für den Sechsstundentag?', 'Ey, hier ist Demo. Nicht drängeln.'],
      talk: ['Unterschreib mal hier. Und hier. Und hier.', 'Halt mal kurz das Schild. Ich muss was nachlesen.', 'Wir fordern die Viertagewoche. Der Fünfte ist für Kieser.', 'Stefan hat das alles durchgerechnet. Fast bis zum Ende.'],
      calm: ['Dann eben ohne dich.', 'Wo war ich? Ach ja: Solidarität.'], wake: ['Ist die Rede vorbei?'],
    },
  },
  'm05-radler': {
    name: 'Rennradfahrer', sight: 5, angle: 50, speed: 3.6, hp: 60, dps: 4, sprite: `${ART}q-radler`, opt: { talks: 2500 },
    lines: {
      sus: ['Klingeling!', 'Achtung, links!'],
      talk: ['Das ist ein Radweg! Ein RADWEG!', 'Bollerwagen haben hier nichts verloren. Steht in der StVO.', 'Ich hatte gerade einen Schnitt von 32!'],
      calm: ['Fußgänger.', 'Weiter. Der Schnitt.'], wake: ['Platten?'],
    },
  },
  // Wettläufer: der Bollerwagen der Junggesellen. Kommt er vor den Rüthern ins Ziel, ist das Rennen verloren.
  'm05-rennwagen': {
    name: 'Bollerwagen vom Junggesellenverein', sight: 0, angle: 0, speed: 1.4, hp: 30, dps: 0, sprite: `${ART}q-rennwagen`, opt: { runner: true },
    lines: { talk: ['Wir fahren nur zur Kontrolle rechts ran!', 'Das Bier ist für den Eigenbedarf!'], wake: ['Weiter! Die holen auf!'] },
  },
  'm05-kassiererin': {
    name: 'Kassiererin', sight: 5, angle: 100, speed: 1.8, hp: 60, dps: 3, sprite: `${ART}q-kassiererin`, quits: true, opt: { talks: 4000 },
    lines: {
      sus: ['Der Nächste, bitte?', 'Hallo? Die Kasse ist hier.'],
      talk: ['Haben Sie eine Kundenkarte?', 'Sammeln Sie die Treuepunkte? Die Sammelheftchen?', 'Mit Karte erst ab zehn Euro.', 'Den Bon bitte am Automaten ziehen. Nicht hier.'],
      calm: ['Dann nicht.', 'Schönen Tag noch.'], wake: ['Kasse drei ist geschlossen.'],
    },
  },
  'm05-marktleiter': {
    name: 'Marktleiter', sight: 6, angle: 70, speed: 2.4, hp: 80, dps: 5, sprite: `${ART}q-marktleiter`, special: true, opt: { talks: 6000 },
    lines: {
      sus: ['Kann ich Ihnen helfen?', 'Moment. Sind das alles Ihre Dosen?'],
      talk: ['Der Automat ist geeicht. Der irrt sich nicht.', 'Haushaltsübliche Mengen. Vierzig Dosen sind kein Haushalt.', 'Beschwerden bitte schriftlich. Formular liegt an der Information.', 'Verbeulte Gebinde nimmt der Automat nicht. Das ist Physik.'],
      calm: ['Ich bin im Büro.', 'Bitte gehen Sie weiter.'], wake: ['Wer hat die Durchsage gemacht?'],
    },
  },
  'm05-troedler': {
    name: 'Trödelhändler', sight: 5, angle: 100, speed: 1.9, hp: 70, dps: 4, sprite: `${ART}q-troedler`, quits: true, opt: { talks: 5000 },
    lines: {
      sus: ['Nur gucken oder kaufen?', 'Finger weg, das ist Ware.'],
      talk: ['Die Konsole? Fuffzich. Ohne Kabel. Kabel kostet extra.', 'Das ist kein Schrott, das ist Sammlerzustand.', 'Letzter Preis. Ich hab selbst mehr bezahlt.', 'Anfassen heißt kaufen.'],
      calm: ['Kommt eh wieder.', 'Der kauft noch.'], wake: ['Wer war an der Kasse?'],
    },
  },
};

// ---------- eigene Kachelmaler (16×16 Kunst-Pixel, K.px(g, farbe, x, y, w, h)) ----------
const INK = '#163A2C';
// Bierzeltgarnitur: Tisch mit zwei Bänken, darauf ein Glas (Deckung ~ auf dem Dorfplatz)
function bierbank(g, t, st, x, y, K) {
  K.px(g, INK, 0, 2, 16, 3); K.px(g, '#b08250', 0, 2, 16, 2);          // Bank oben
  K.px(g, INK, 0, 6, 16, 5); K.px(g, '#d9b98a', 0, 6, 16, 4); K.px(g, '#b08250', 0, 9, 16, 1); // Tisch
  K.px(g, INK, 0, 12, 16, 3); K.px(g, '#b08250', 0, 12, 16, 2);        // Bank unten
  K.px(g, INK, 2, 14, 1, 2); K.px(g, INK, 13, 14, 1, 2);
  if (K.hash(x, y, 7) < 0.6) { const gx = 3 + Math.floor(K.hash(x, y, 8) * 9); K.px(g, INK, gx, 5, 3, 4); K.px(g, '#F2C94C', gx, 6, 2, 2); K.px(g, '#ffffff', gx, 5, 2, 1); }
}
// Kronkorken und leere Flaschen auf dem Pflaster: die „knarzende Diele“ (k) des Dorfplatzes. Alles andere malt das Thema.
function korken(g, t, st, x, y, K) {
  if (st.tiles[y * st.w + x] !== 'k') return false;
  K.px(g, t.fd, 0, 0, 16, 16);
  for (let row = 0; row < 4; row++) for (let c = 0; c < 4; c++) K.px(g, K.hash(x * 4 + c, y * 4 + row, 5) < 0.5 ? t.f1 : t.f2, c * 4 + (row % 2) * 2 - (c === 3 && row % 2 ? 2 : 0), row * 4, 3, 3);
  for (let k = 0; k < 5; k++) { const cx = 1 + Math.floor(K.hash(x, y, 30 + k) * 13), cy = 1 + Math.floor(K.hash(x, y, 40 + k) * 13); K.px(g, INK, cx, cy, 2, 2); K.px(g, k % 2 ? '#F2C94C' : '#c9ced4', cx, cy, 1, 1); }
  const fx = 2 + Math.floor(K.hash(x, y, 60) * 8), fy = 6 + Math.floor(K.hash(x, y, 61) * 6);
  K.px(g, INK, fx, fy, 6, 3); K.px(g, '#2F6B4F', fx + 1, fy + 1, 4, 1); K.px(g, '#F4E8C8', fx + 5, fy + 1, 1, 1);
  return true;
}
// Trödeltisch mit Kram (Deckung ~ auf dem Flohmarkt und an der Rheinwiese)
function troedeltisch(g, t, st, x, y, K) {
  K.px(g, INK, 0, 4, 16, 8); K.px(g, '#B03B2B', 0, 5, 16, 3); K.px(g, '#F4E8C8', 0, 8, 16, 3);
  for (let k = 0; k < 16; k += 4) K.px(g, '#F4E8C8', k, 5, 2, 3);
  K.px(g, INK, 1, 12, 1, 3); K.px(g, INK, 14, 12, 1, 3);
  const a = K.hash(x, y, 3), b = K.hash(x, y, 4);
  K.px(g, INK, 2, 1, 4, 4); K.px(g, a < 0.5 ? '#3F8EF5' : '#E0A52B', 3, 2, 2, 2);
  K.px(g, INK, 9, 2, 5, 3); K.px(g, b < 0.5 ? '#3FC1B0' : '#8a5d36', 10, 3, 3, 1);
}
// Getränkekisten-Stapel (Deckung ~ im Getränkemarkt)
function kistenstapel(g, t, st, x, y, K) {
  const c = ['#B03B2B', '#3F8EF5', '#2F6B4F', '#E0A52B'][Math.floor(K.hash(x, y, 2) * 4) % 4];
  for (const oy of [1, 8]) {
    K.px(g, INK, 1, oy, 14, 7); K.px(g, c, 2, oy + 1, 12, 5); K.px(g, INK, 5, oy + 2, 6, 2);
    for (let k = 3; k < 13; k += 3) K.px(g, '#F4E8C8', k, oy + 1, 1, 1);
  }
}
// Hildegards Garten: Rechtecke layout.outdoor [[x0, y0, x1, y1] …] sind draußen. Dort Rasen statt Dielen, Hecke statt Tapete, Beet statt Möbel.
const draussen = (st, x, y) => (st.layout?.outdoor || []).some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
function rasen(g, t, st, x, y, K) {
  if (!draussen(st, x, y)) return false;
  K.px(g, (x + y) % 2 ? '#86b552' : '#7aa94a', 0, 0, 16, 16);
  for (let k = 0; k < 5; k++) K.px(g, '#5f8f3a', Math.floor(K.hash(x, y, k) * 15), Math.floor(K.hash(x, y, k + 9) * 14), 1, 2);
  if (K.hash(x, y, 20) < 0.25) K.px(g, '#F4E8C8', 3 + Math.floor(K.hash(x, y, 21) * 10), 3 + Math.floor(K.hash(x, y, 22) * 10), 1, 1); // Gänseblümchen
  return true;
}
function gartenhecke(g, t, st, x, y, K) {
  if (!draussen(st, x, y)) return false;
  K.px(g, '#1d461b', 0, 0, 16, 16); K.px(g, '#2f6128', 1, 1, 14, 13); K.px(g, '#3f7a34', 2, 1, 12, 9);
  for (let k = 0; k < 6; k++) K.px(g, '#5c9a45', 2 + Math.floor(K.hash(x, y, k) * 11), 2 + Math.floor(K.hash(x, y, k + 6) * 8), 2, 1);
  return true;
}
function beet(g, t, st, x, y, K) {
  if (!rasen(g, t, st, x, y, K)) return false; // der Rahmen hat schon Dielen daruntergelegt: erst Rasen
  K.px(g, INK, 1, 5, 14, 9); K.px(g, '#5e4428', 2, 6, 12, 7);
  for (let k = 0; k < 4; k++) { const fx = 2 + k * 3, c = ['#B03B2B', '#F2C94C', '#ffffff', '#E58AB0'][(k + x + y) % 4]; K.px(g, '#3f7a34', fx + 1, 4, 1, 4); K.px(g, INK, fx, 1, 3, 3); K.px(g, c, fx, 1, 2, 2); }
  return true;
}

// ---------- Schauplätze: Farbpaletten aus vorhandenen Kachelarten ----------
export const SCHAUPLAETZE = {
  // Dorfplatz Worringen und die Straße vor der Kieser-Filiale: Pflaster, Fachwerkhäuser (innere #-Blöcke), Kartenrand Hecke,
  // T einzeln = Laterne (bei Nacht mit Lichtkegel), T-Reihe = Absperrgitter, ~ = Bierzeltgarnitur, k = Kronkorken und Flaschen.
  // n1/n2 färben die Flecken der Pflaster-Kachel als helle und dunkle Steine (im Winter-Thema wäre das Schnee).
  'm05-dorf': { bg: '#16120e', floor: 'cobble', wall: 'brick', cover: 'crate', edge: true, lamp: true, cone: '#F4E8C8', coneK: 1.6,
    f1: '#a39a8c', f2: '#afa698', fd: '#7a7166', n1: '#b9b0a2', n2: '#8d8478', w1: '#b8573d', w2: '#efe3c6', w3: '#7e3426', wl: '#d98366', wf: '#8a5d36',
    v1: '#b08250', v2: '#8a5d36', v3: '#4e3218', d1: '#8a6a44', d2: '#5a4128', h1: '#3f7a34', h2: '#2f6128', h3: '#1d461b', hl: '#5c9a45',
    paint: { cover: bierbank, floor: korken } },
  // Rheinwiese, Deich und Trödelmarkt: Gras, Buden und Lauben (innere #-Blöcke, bis 8 Kacheln = Wohnwagen), Kartenrand Hecke,
  // W = Rhein, T = Pappel, T-Reihe = Hecke, ~ = Trödeltisch
  'm05-rhein': { bg: '#1b2e1c', floor: 'grass', wall: 'camp', cover: 'tent', edge: true, cone: '#F4E8C8', coneK: 1.8,
    f1: '#86b552', f2: '#7aa94a', fd: '#5f8f3a', fl: '#F2C94C', w1: '#b8573d', w2: '#e8dcc0', w3: '#7e3426', wl: '#d98366', wf: '#bfae8c',
    v1: '#4e8a35', v2: '#b07a20', v3: '#6b3a7a', d1: '#9a8a70', d2: '#5e5240', q1: '#2f6f9f', q2: '#3a7fb2', q3: '#5c9fcf', ql: '#bfe3f5',
    k1: '#cfc4a6', k2: '#b8ab8a', k3: '#8f8468', s1: '#e2cf98', s2: '#cdb87e', t1: '#6aa845', t2: '#3f7a34', t3: '#25521f', tr: '#6b4423',
    h1: '#3f7a34', h2: '#2f6128', h3: '#1d461b', hl: '#5c9a45', p1: '#b08250', p2: '#7d5530', c1: '#f1ece0', c2: '#cfc8b6', c3: '#9a9384',
    paint: { cover: troedeltisch } },
  // Getränkemarkt: helle Fliesen, Regalwände, T-Reihe = Kassenband, ~ = Kistenstapel
  'm05-markt': { bg: '#141a14', floor: 'lino', wall: 'shelf', cover: 'box', belt: true, cone: '#3F8EF5', coneK: 1.3,
    f1: '#eef0e4', f2: '#e3e6d8', fd: '#c3c8b6', w1: '#3f7a4a', w2: '#2a5a36', w3: '#1b3d25', wl: '#6aa878', v1: '#c99f68', v2: '#a47b48', v3: '#5e4426', d1: '#9aa3ab', d2: '#5f676f',
    paint: { cover: kistenstapel } },
  // Hildegards Haus im Mai: Dielen und Teppich, Tapete, Möbel als Deckung; ohne Lichterketten und ohne Schnee. Der Garten
  // (layout.outdoor) hat Rasen, Hecke und Blumenbeete (~); T steht nur im Haus
  'm05-haus': { bg: '#1a1410', floor: 'plank', wall: 'tapete', cover: 'moebel', cone: '#F4E8C8', coneK: 1.5,
    f1: '#b98a56', f2: '#a97a48', fd: '#7d5530', w1: '#5a3a24', w2: '#e3d6a8', w3: '#6b4a2a', wl: '#f2e6c2', wf: '#c2a878', v1: '#8a4a3a', v2: '#6b3528', v3: '#3d1f16', d1: '#9a7a50', d2: '#5e4428',
    r1: '#3f7a6a', r2: '#c9a24a', t1: '#5cc06a', t2: '#2f8a3f', t3: '#1f5f2c', tr: '#7d5530', h1: '#2f5a36', h2: '#24492c', h3: '#16331f', hl: '#467a50',
    paint: { floor: rasen, wall: gartenhecke, cover: beet } },
};
export const KULISSEN = { 'm05-dorf': 'art/jahr/m05-mai/a/bg-dorfplatz.png', 'm05-rhein': 'art/jahr/m05-mai/a/bg-rheinwiese.png' };
