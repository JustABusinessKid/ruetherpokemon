// Lichterkrieg mit den Rubberts, Agent A: Gegnertypen, Schauplätze mit Kachelmalern und Kulissen.
// Die Türen des Adventskalenders spielen an Orten aus 2027: Wo ein anderer Monat den Schauplatz schon gebaut hat, nennt die Tür
// dessen Kennung (m01-parkett, m02-lokal …). Hier stehen nur die Schauplätze, die es als Quest-Karte noch nicht gab.
import { art } from './bau.js';
import { WINTER, WINTER_BG } from './tuer.js';

const inRects = (list, x, y) => (list || []).some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
const INK = '#1E2A22', GOLD = '#F2C94C', ROT = '#B03B2B', WEISS = '#f4f8fb';

// ---------- Kachelmaler (16×16 Kunst-Pixel) ----------
// Vorgarten der Rubberts: Auf den Kacheln aus layout.lichter steht statt einer Tanne eine Leuchtfigur (Stern, Rentier, Kerzenbogen)
function lichtfigur(g, t, st, x, y, K) {
  if (!(st.layout?.lichter || []).includes(`${x},${y}`)) return false;
  const p = (c, a, b, w, h) => K.px(g, c, a, b, w, h), art = Math.floor(K.hash(x, y, 31) * 3) % 3;
  g.fillStyle = 'rgba(242,201,76,.22)'; g.fillRect(0, 0, 32, 32);                    // Lichtschein im Schnee
  if (art === 0) {                                                                    // Stern auf Stab
    p(INK, 7, 9, 2, 6); p(GOLD, 7, 1, 2, 9); p(GOLD, 3, 4, 10, 2); p(GOLD, 5, 2, 6, 6); p(WEISS, 7, 4, 2, 2); p(INK, 5, 14, 6, 1);
  } else if (art === 1) {                                                             // Leucht-Rentier aus Draht
    p(GOLD, 3, 7, 8, 4); p(GOLD, 3, 11, 1, 4); p(GOLD, 10, 11, 1, 4); p(GOLD, 10, 3, 2, 5); p(GOLD, 11, 2, 3, 3); p(ROT, 14, 3, 1, 1);
    p(GOLD, 10, 0, 1, 2); p(GOLD, 13, 0, 1, 2); p(WEISS, 5, 8, 1, 1); p(WEISS, 8, 9, 1, 1); p(INK, 2, 15, 11, 1);
  } else {                                                                            // Kerzenbogen
    p(INK, 1, 13, 14, 2); p('#8a5d36', 2, 12, 12, 1);
    for (const [a, b] of [[2, 9], [5, 6], [7, 5], [9, 6], [12, 9]]) { p(WEISS, a, b, 2, 12 - b); p(GOLD, a, b - 2, 2, 2); }
  }
  return true;
}
// Straße vor den Häusern (layout.strasse): Asphalt mit Schneematsch, oben der Bordstein
function strasse(g, t, st, x, y, K) {
  if (!inRects(st.layout?.strasse, x, y)) return false;
  const p = (c, a, b, w, h) => K.px(g, c, a, b, w, h), top = !inRects(st.layout.strasse, x, y - 1);
  p('#3d424a', 0, 0, 16, 16);
  if (K.hash(x, y, 5) < 0.5) p('#454a52', Math.floor(K.hash(x, y, 6) * 10), Math.floor(K.hash(x, y, 7) * 12) + 2, 5, 2);
  if (K.hash(x, y, 8) < 0.3) p('#c9d3dd', Math.floor(K.hash(x, y, 9) * 11), Math.floor(K.hash(x, y, 10) * 11) + 3, 4, 2);
  if (top) { p('#9aa3ab', 0, 0, 16, 3); p('#e9eef3', 0, 0, 16, 1); p('#5f676f', 0, 3, 16, 1); }
  return true;
}
// Osterinsel: T = Moai (Steinkopf) im Gras
function moai(g, t, st, x, y, K) {
  const p = (c, a, b, w, h) => K.px(g, c, a, b, w, h);
  g.fillStyle = 'rgba(30,42,34,.3)'; g.fillRect(6, 26, 22, 5);
  p(INK, 4, 0, 8, 15); p('#7d7468', 5, 1, 6, 13); p('#9a9184', 5, 1, 6, 2); p('#5e564c', 5, 5, 6, 1); p(INK, 6, 6, 1, 1); p(INK, 9, 6, 1, 1);
  p('#5e564c', 7, 6, 2, 4); p('#4d463e', 6, 11, 4, 1); p('#5e564c', 4, 13, 8, 2);
  if (K.hash(x, y, 3) < 0.5) { p(ROT, 4, 0, 8, 2); p(WEISS, 4, 2, 8, 1); p(WEISS, 12, 0, 2, 2); }   // manche tragen schon eine Mütze
}
// Jobcenter: T = Wartenummern-Automat bzw. Reihe = Spinde malt das Thema; Deckung bleibt Schreibtisch
function automat(g, t, st, x, y, K) {
  const row = [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy]) => st.tiles[(y + dy) * st.w + x + dx] === 'T');
  if (row) return false;
  const p = (c, a, b, w, h) => K.px(g, c, a, b, w, h);
  p(INK, 4, 1, 8, 14); p('#3F8EF5', 5, 2, 6, 12); p('#f4f2ec', 6, 3, 4, 3); p(ROT, 7, 4, 2, 1); p('#f4f2ec', 6, 9, 4, 4); p(INK, 6, 12, 4, 1);
}
// Spukfestung: T = Eissäule mit Kürbislaterne
function eissaeule(g, t, st, x, y, K) {
  const p = (c, a, b, w, h) => K.px(g, c, a, b, w, h);
  p('#2d4b70', 4, 2, 8, 13); p('#86afd6', 5, 2, 6, 12); p('#c3e0f6', 6, 2, 2, 10); p('#2d4b70', 3, 14, 10, 1);
  p(INK, 5, 8, 6, 5); p('#E0642B', 6, 9, 4, 3); p(GOLD, 6, 10, 1, 1); p(GOLD, 9, 10, 1, 1); p(GOLD, 7, 11, 2, 1); p('#2f6128', 7, 7, 2, 1);
}

// ---------- Schauplätze ----------
// Hildegards Haus und das Nachbarhaus: Palette wie das verschneite Haus von 2026 (Dielen, Tapete, Möbel, Lichterketten, draußen Schnee in
// den Rechtecken layout.outdoor), dazu die Straße und die Leuchtfiguren der Rubberts als eigene Kacheln.
const HAUS = { bg: '#1a1410', floor: 'plank', wall: 'tapete', cover: 'moebel', fir: true, out: 'rects', lights: true, cone: '#F4E8C8', coneK: 1.5,
  f1: '#b98a56', f2: '#a97a48', fd: '#7d5530', w1: '#5a3a24', w2: '#d9c9a0', w3: '#6b4a2a', wl: '#efe2bd', wf: '#b9a070', v1: '#8a4a3a', v2: '#6b3528', v3: '#3d1f16',
  d1: '#9a7a50', d2: '#5e4428', n1: '#f4f8fb', n2: '#dde7ef', n3: '#b9c9d8', r1: '#8a2f2a', r2: '#c9a24a', t1: '#3f8a4a', t2: '#2a6a3a', t3: '#1b4a2a', tr: '#5a3a1e',
  h1: '#2f5a36', h2: '#24492c', h3: '#16331f', hl: '#467a50' };
export const THEMES = {
  ...WINTER, // Kalendertüren 13, 14, 15, 19: Orte aus dem Sommer im Schnee
  'm12-nachbarn': { ...HAUS, paint: { deco: lichtfigur, floor: strasse } },
  // Osterinsel: Gras bis ans Meer, Steinmauern, Moai
  'm12-osterinsel': { bg: '#10304a', floor: 'grass', wall: 'camp', cover: 'reed', edge: true, cone: '#F4E8C8', coneK: 1.8,
    f1: '#9ab85a', f2: '#8eac50', fd: '#6f8f3e', fl: '#F4E8C8', w1: '#7d7468', w2: '#9a9184', w3: '#4d463e', wl: '#b0a798', wf: '#5e564c', v1: '#a8b85a', v2: '#6f8f3a', v3: '#8a7a3a',
    d1: '#8a6a44', d2: '#5a4128', q1: '#1f6fa8', q2: '#2a86c4', q3: '#5fb2e0', ql: '#d2f0ff', paint: { deco: moai } },
  // Jobcenter Worringen: Linoleum, Bürowände, Schreibtische, Spinde im Flur, Wartenummern-Automat
  'm12-jobcenter': { bg: '#1a1a22', floor: 'lino', wall: 'office', cover: 'desk', locker: true, cone: '#3F8EF5', coneK: 1.3,
    f1: '#d9d6c8', f2: '#cfccbd', fd: '#aeab9c', w1: '#e9e6da', w2: '#d6d2c2', w3: '#a39f90', wl: '#f7f5ec', wf: '#8fa7b8', v1: '#b9a070', v2: '#8d7a52', v3: '#4e4430', d1: '#9aa3ab', d2: '#5f676f',
    paint: { deco: automat } },
  // Ibiza im Dezember: heller Sand, weiße Mauern, Liegen, Palmen, Pool
  'm12-ibiza': { bg: '#176a84', floor: 'lino', wall: 'office', cover: 'liege', edge: true, palm: true, cone: '#3F8EF5', coneK: 1.3,
    f1: '#f2e2b6', f2: '#ead8a8', fd: '#d1bb88', w1: '#f3efe6', w2: '#ddd7ca', w3: '#b9b2a2', wl: '#ffffff', wf: '#7fb6d8', v1: '#f4e8c8', v2: '#3FC1B0', v3: '#B03B2B', d1: '#9aa3ab', d2: '#5f676f',
    q1: '#1f869c', q2: '#2fa9b4', q3: '#58cdc6', ql: '#d9f6ee' },
  // Spukfestung Neuschwabenland: Eis wie unter der Antarktis, lila Schein, Eissäulen mit Kürbislaternen
  'm12-spukfestung': { bg: '#1a1230', floor: 'snow', wall: 'ice', cover: 'ice', cone: '#C9A0F5', coneK: 1.5,
    f1: '#d9d6ee', f2: '#cbc8e4', fd: '#a9a4cc', w1: '#8f86d0', w2: '#5a4f9e', w3: '#322a66', wl: '#cfc6f6', v1: '#d0c4f7', v2: '#9a86e4', v3: '#5a3fad', d1: '#7b8794', d2: '#4a545e',
    q1: '#241c4a', q2: '#30265e', q3: '#4a3c86', ql: '#b9a8f0', paint: { deco: eissaeule } },
};
export const THEME_BG = {
  ...WINTER_BG,
  'm12-nachbarn': 'art/jahr/m12-lichterkrieg/a/bg-nachbarn.png',
  // Kulissen der Arenen, die Agent B der anderen Monate gebaut hat (nur gelesen)
  'm12-osterinsel': 'art/jahr/m04-ostern/b/bg-osterinsel.png',
  'm12-jobcenter': 'art/jahr/m05-mai/b/bg-jobcenter.png',
  'm12-spukfestung': 'art/jahr/m10-uptober/b/bg-spukfestung.png',
};

// ---------- Gegnertypen ----------
// Stefan dreimal, jedes Mal mit seinem Requisit (gezeichnet über der gemeinsamen Figur art/q-bernd.png). Über Viktors Geruch sagt er nie etwas.
const STEFAN = { sight: 6, angle: 70, speed: 2.3, hp: 150, dps: 5, special: true };
export const ENEMIES = {
  'm12-stefan-schild': { ...STEFAN, name: 'Stefan mit Schild', sprite: art('stefan-schild'), opt: { talks: 6000 },
    lines: { sus: ['Halt. Wer konsumiert da?', 'Moment. Das sieht nach Lichterkette aus.'],
      talk: ['Lichter sind Klassenkampf. Lies das Schild. Laut.', 'Weihnachten ist eine Erfindung des Einzelhandels. Ich hab eine Tabelle.', 'Jede Lichterkette ist eine Kilowattstunde, die dem Kollektiv fehlt.', 'Unterschreib hier. Gegen Konsum. Der Kuli kostet zwei Euro.'],
      calm: ['Der Protest geht weiter. Nach dem Kaffee.', 'Erst mal ’n Bulletproof Coffee.'], wake: ['Wo ist mein Schild?'] } },
  'm12-stefan-tuev': { ...STEFAN, name: 'Stefan vom Lichter-TÜV', sprite: art('stefan-tuev'), opt: { talks: 6000, resets: true },
    lines: { sus: ['Wer fasst da an meine Mängelliste?', 'Moment. Hier wird geprüft.'],
      talk: ['Ich bin zweimal durch die Steuerfachprüfung. Brandschutz kann ich im Schlaf.', 'Abstand Lichterkette zu Tanne: mindestens ein Protokoll.', 'Die Plakette vergebe ich. Ich allein. Das Kollektiv bin in dem Fall ich.', 'Setz dich. Ich lese dir Paragraf vier vor. Den ganzen.'],
      reset: ['Stillgelegt. Die Plakette ist nicht von mir.', 'Mangel. Kommt wieder ab.', 'Das war eben noch nicht so. Protokoll!'],
      calm: ['Erst mal ’n Bulletproof Coffee. Dienstlich.', 'Wahrscheinlich ein Kurzschluss im System.'], wake: ['Wo ist mein Klemmbrett?'] } },
  'm12-stefan-bescheid': { ...STEFAN, name: 'Stefan mit Steuerbescheiden', sprite: art('stefan-bescheid'), opt: { talks: 5000 },
    lines: { sus: ['Wer hat seinen Umschlag noch nicht?', 'Moment. Du stehst nicht auf meiner Liste. Doch. Da.'],
      talk: ['Statt Geschenken gibt es dieses Jahr Steuerbescheide. Deiner ist dick.', 'Geschenke sind Konsum. Ein Bescheid ist Aufklärung.', 'Ich hab das alles selbst ausgerechnet. Fast richtig.', 'Frohes Fest. Zahlbar bis zum Zehnten.'],
      nachschlag: ['Dein Bescheid. Und weil der Teller leer ist: Nachschlag.', 'Umverteilung: Du kriegst noch einen Teller.'],
      calm: ['Der kriegt seinen Bescheid per Post.', 'Erst mal ’n Bulletproof Coffee.'], wake: ['Wo sind meine Umschläge?'] } },
  // Vater Rubbert in Lichterkette (gezeichnet über der gemeinsamen Figur art/q-vater-rubbert.png): prüft, flickt und steckt um
  'm12-vater-licht': { name: 'Vater Rubbert in Lichterkette', sight: 5, angle: 90, speed: 2, hp: 130, dps: 5, sprite: art('vater-licht'), opt: { talks: 6000 },
    lines: { sus: ['Wer schleicht da an meinen Lichtern rum?', 'Da flackert doch was.'],
      talk: ['Zwölftausend Lämpchen. Ich hab sie gezählt. Zähl mit.', 'Das ist warmweiß. Bei euch drüben ist das kaltweiß. Das sieht man.', 'Ich zeig dir den Blinkmodus. Alle neun.', 'Nächstes Jahr kommt ein Schlitten aufs Dach. Mit Motor.'],
      reset: ['Wer war das? Flicken drauf, Pumpe an.', 'Das Rentier steht. Das Rentier steht immer.', 'Stecker raus? Nicht bei mir.'],
      nachschlag: ['Leerer Teller unterm Lichterbogen? Nachschlag!', 'Die Weihnachtsplatte reicht für alle. Zweimal.'],
      calm: ['War wohl der Wind.', 'Ich mach noch eine Kette dran.'], wake: ['Ist die Zeitschaltuhr schon um?'] } },
  // Animateur der Poolbar auf Ibiza (Tür 17): weiß immer, wo die Rüther sind, holt sie in die Polonaise
  'm12-animateur': { name: 'Animateur', sight: 0, angle: 0, speed: 3.2, hp: 80, dps: 0, sprite: 'q-animateur', opt: { stalks: true, talks: 5000 },
    lines: { talk: ['Polonaise! Alle hinter mir her! Auch du!', 'Feliz Navidad! Und jetzt die Arme! Und jetzt die Hüfte!', 'Aquagymnastik um elf. Der Pool ist leer, das macht nichts.'], calm: ['Kurze Trinkpause!', 'Gleich geht es weiter!'], wake: ['Hat jemand Polonaise gesagt?'] } },
};
