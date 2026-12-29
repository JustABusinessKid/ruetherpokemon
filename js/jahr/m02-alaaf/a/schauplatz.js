// Alaaf, Agent A: Gegnertypen und Schauplätze (Farbpaletten und eigene Kachelmaler) der vier Karnevals-Missionen und der fünf Missionen
// der Ostsee-Kur in Zingst. Die Kur ist in den Mai gezogen (js/jahr/m05-zingst/): Jeder der zwei Monate hängt nur seinen Teil ein (TEILE unten).
// Kachelmaler: (g, t, st, x, y, K) malt 16×16 Kunst-Pixel über K.px(g, farbe, x, y, w, h); false = das Thema malt wie sonst.
// Layout-Felder, die die Maler lesen (Karten-Koordinaten): wagen [x0, y0, x1, y1] = Prinzenwagen, holz / sand [[x0, y0, x1, y1] …].
import { A } from './bau.js';

// ---------- Gegnertypen ----------
// Alle quatschen fest (talks), niemand kämpft. Witze gehen auf die Rollen, nie auf echte Betriebe; Stefan sagt nichts über Viktors Geruch.
export const ENEMIES = {
  'm02-koebes': { name: 'Köbes', sight: 6, angle: 80, speed: 2.4, hp: 70, dps: 5, sprite: A('q-koebes'), quits: true, opt: { talks: 4000 },
    lines: { sus: ['Wat willste?', 'He! Wohin mit dem Kranz?'], talk: ['Noch e Kölsch? Dat wor kein Frage.', 'Wasser? Mer sin he doch kein Schwimmbad.', 'Deckel drauf heißt: Ich bin fertig. Du bist nit fertig.', 'Bestellt wird he nit. Ich bring, du drinks.'],
      take: ['Der Kranz bliev he. Dä es jezählt.', 'Kränze verlasse dat Hus nur leer.'], help: ['Leer Häng? Dann nimm e Kölsch.'], reset: ['Wer hät dat dann he hinjestellt?'],
      calm: ['Is jut.', 'Der kütt widder. Die kumme all widder.'], wake: ['Wo is ming Kranz?'], task: ['Jo, jo. Eins nach däm andere.'], taskEnd: ['Su. Wo wor ich? Kölsch.'] } },
  'm02-jeck': { name: 'Jeck', sight: 3.5, angle: 110, speed: 1.8, hp: 50, dps: 2, sprite: A('q-jeck'), quits: true, opt: { talks: 4000 },
    lines: { sus: ['Alaaf? Wer bes du dann?'], talk: ['Drink doch ene met!', 'Dreimol Kölle Alaaf! Du och!', 'Schunkele! Links, rechts, links!', 'Kamelle! Häs du Kamelle?'],
      calm: ['Ejal. Alaaf!'], wake: ['Es schon Aschermettwoch?'], nachschlag: ['Do, nimm! Mer deile he alles.'] } },
  'm02-ordner': { name: 'Zugordner', sight: 7, angle: 60, speed: 2.6, hp: 90, dps: 6, sprite: A('q-ordner'), quits: true, opt: { talks: 5000 },
    lines: { sus: ['Halt. Hinter dem Gitter bleiben.'], talk: ['Zugweg frei! Zurück hinters Gitter.', 'Ohne Wagenkarte kommt hier keiner durch.', 'Der Zoch kütt. Und zwar ohne Sie drauf.'],
      calm: ['Weitergehen. Also: stehen bleiben.'], wake: ['Funkspruch? Welcher Funkspruch?'] } },
  'm02-pferd': { name: 'Pferd vom Reiterkorps', sight: 4, angle: 140, speed: 3.2, hp: 120, dps: 6, sprite: A('q-pferd'), special: true, opt: { talks: 3000 },
    lines: { sus: ['*schnaub*'], talk: ['*wieher* (steht mitten im Weg)', '*kaut an deiner Jacke*', '*stampft und bleibt stehen*'], calm: ['*trottet weiter*'], wake: ['*schüttelt die Mähne*'] } },
  'm02-mariechen': { name: 'Funkenmariechen', sight: 5, angle: 120, speed: 2.6, hp: 70, dps: 3, sprite: A('q-mariechen'), quits: true, opt: { talks: 5000 },
    lines: { sus: ['Huch! Ein Tanzpartner?'], talk: ['Bützchen! Stillhalten!', 'Mitmachen! Und das Bein: hoch!', 'Einmal um mich rum, dann darfst du weiter.', 'Du stehst in meiner Formation.'],
      calm: ['Und fünf, sechs, sieben, acht.'], wake: ['Wo ist mein Takt?'] } },
  'm02-feuerwehr': { name: 'Brandwache', sight: 6, angle: 80, speed: 2.6, hp: 90, dps: 6, fire: true, sprite: A('q-feuerwehr'), quits: true, opt: { talks: 4000 },
    lines: { sus: ['Moment. Riecht das hier nach Feuerzeug?'], talk: ['Offenes Feuer nur mit Genehmigung. In dreifacher Ausfertigung.', 'Der Nubbel brennt um Mitternacht. Keine Minute früher.', 'Abstand zum Stroh. Drei Meter. Ich hab ein Maßband.'],
      fire: ['FEUER! Wer hat den Eimer?', 'Der Nubbel brennt zu früh! Wasser marsch!'], calm: ['Brandwache ist ein ruhiger Dienst. Normalerweise.'], wake: ['Wo ist mein Eimer?'] } },
  'm02-redner': { name: 'Trauerredner', sight: 5, angle: 120, speed: 1.6, hp: 70, dps: 3, sprite: A('q-redner'), opt: { talks: 7000 },
    lines: { sus: ['Wer stört die Anklage?'], talk: ['Wer hät dä Zoch jekapert? Dat wor der Nubbel!', 'Wer hät dat Kamelle-Lager leerjerüümp? Der Nubbel!', 'Wer hät drei Kränze nit bezahlt? Der Nubbel!', 'Und wer es schuld, dat ich he stonn? Och der Nubbel.'],
      calm: ['Wo wor ich? Bei der Schuld.'], wake: ['Amen. Äh, Alaaf.'] } },
  'm02-kellner': { name: 'Kellner', sight: 6, angle: 80, speed: 2.4, hp: 80, dps: 4, sprite: 'q-kellner', quits: true, opt: { talks: 4000 },
    lines: { sus: ['Fehlt hier noch etwas am Tisch?'], talk: ['Die Empfehlung des Hauses. Ungefragt, aber von Herzen.', 'Familie Rubbert hat für Sie mitbestellt. Wie jedes Jahr.', 'Darf es noch eine Fischplatte sein? Das war keine Frage.'],
      nachschlag: ['Die Empfehlung des Hauses! Geht auf Familie Rubbert.', 'Sie haben ja schon auf! Da kommt gleich die nächste.'], calm: ['Tisch vier wartet.'], wake: ['Die Bestellung!'] } },
  'm02-moewe': { name: 'Möwe', sight: 5, angle: 100, speed: 2.1, hp: 30, dps: 2, flying: true, sprite: 'q-moewe', opt: { confiscate: true, talks: 2500 },
    lines: { sus: ['Krah?'], talk: ['KRAAAH!'], take: ['*schnapp* Meins!', '*schnapp* Krah!'], help: ['*hack* Nix dabei? Krah.', '*kreist über dir und landet auf deinem Kopf*'], calm: ['*kreist weiter*'], wake: ['Krah?'] } },
  'm02-vermieter': { name: 'Strandkorbvermieter', sight: 6, angle: 70, speed: 2.2, hp: 80, dps: 4, sprite: A('q-vermieter'), quits: true, opt: { talks: 5000 },
    lines: { sus: ['Moin. Kurkarte dabei?'], talk: ['Ohne Kurkarte kein Korb. Ohne Korb kein Handtuch.', 'Reservieren kostet. Liegenlassen kostet doppelt.', 'Die Rubberts haben Korb 12 seit 1998. Da hängt ein Schild dran.'],
      reset: ['Wem gehört das Handtuch? Das kommt in die Fundkiste.'], calm: ['Ich bin dann mal am Quittungsblock.'], wake: ['Wer hat Korb 7 umgedreht?'] } },
  'm02-kurgast': { name: 'Kurgast', sight: 4, angle: 110, speed: 1.6, hp: 60, dps: 2, sprite: A('q-kurgast'), quits: true, opt: { talks: 5000 },
    lines: { sus: ['Sitzen Sie auch in Reihe drei?'], talk: ['Pst! Jetzt kommt der Radetzkymarsch.', 'Wir sind zum neunten Mal hier. Das Programm ist dasselbe. Herrlich.', 'Der Platz ist frei. Der daneben auch. Setzen Sie sich, ich erzähl Ihnen von meiner Kur.'],
      calm: ['Die Jugend hat kein Sitzfleisch.'], wake: ['War schon Zugabe?'], nachschlag: ['Sie essen das nicht? Dann bestell ich Ihnen was anderes dazu.'] } },
  'm02-kurdirektor': { name: 'Kurdirektor', sight: 7, angle: 70, speed: 2.4, hp: 90, dps: 5, sprite: A('q-kurdirektor'), opt: { talks: 7000 },
    lines: { sus: ['Moment. Ihre Kurkarte, bitte.'], talk: ['Die Kurtaxe ist keine Gebühr. Sie ist eine Haltung.', 'Drei Euro am Tag, auch bei Regen. Gerade bei Regen.', 'Das Kurkonzert ist im Preis enthalten. Das Zuhören nicht.'],
      take: ['Das gehört der Kurverwaltung. Das bleibt bei der Kur.'], help: ['Kurkarte? Nachlösen kostet das Doppelte.'], calm: ['Ich zähle dann mal nach.'], wake: ['Stimmt die Kasse?'] } },
};

// ---------- Kachelmaler ----------
const INK = '#1E2A22', PAPER = '#F4E8C8', GOLD = '#F2C94C', RED = '#B03B2B', TEAL = '#3FC1B0', BLUE = '#3F8EF5', GREEN = '#5BB55A', PINK = '#E96BA8';
const BUNT = [RED, GOLD, TEAL, BLUE, PINK, GREEN];
const inRects = (st, rects, x, y) => { const X = st.mirror ? st.w - 1 - x : x; return (rects || []).some(([x0, y0, x1, y1]) => X >= x0 && X <= x1 && y >= y0 && y <= y1); };
const schatten = (g, x, w) => { g.fillStyle = 'rgba(30,42,34,.28)'; g.fillRect(x, 27, w, 4); };

// Kopfsteinpflaster ohne Schnee; konfetti = Anteil der Kacheln, auf denen Konfetti liegt
const pflaster = konfetti => (g, t, st, x, y, K) => {
  K.px(g, t.fd, 0, 0, 16, 16);
  for (let row = 0; row < 4; row++) for (let c = -1; c < 4; c++) {
    const ox = c * 4 + (row % 2) * 2, x0 = Math.max(0, ox), w = Math.min(3, 16 - x0, ox + 3);
    if (w > 0) K.px(g, K.hash(x * 4 + c, y * 4 + row, 5) < 0.5 ? t.f1 : t.f2, x0, row * 4, w, 3);
  }
  if (K.hash(x, y, 801) < konfetti) for (let k = 0; k < 5; k++) K.px(g, BUNT[Math.floor(K.hash(x, y, 810 + k) * BUNT.length) % BUNT.length], Math.floor(K.hash(x, y, 820 + k) * 15), Math.floor(K.hash(x, y, 830 + k) * 15));
};
function sand(g, x, y, K) {
  K.px(g, '#ecd9a8', 0, 0, 16, 16);
  for (let k = 0; k < 4; k++) if (K.hash(x, y, 840 + k) < 0.4) K.px(g, '#e4cf98', (k % 2) * 8, (k >> 1) * 8, 8, 8);
  for (let k = 0; k < 4; k++) K.px(g, '#c9b27a', Math.floor(K.hash(x, y, 850 + k) * 14), Math.floor(K.hash(x, y, 855 + k) * 15), 2, 1);
  if (K.hash(x, y, 860) < 0.07) { const sx = 3 + Math.floor(K.hash(x, y, 861) * 8), sy = 3 + Math.floor(K.hash(x, y, 862) * 8); K.px(g, PAPER, sx, sy, 2, 2); K.px(g, '#c9b27a', sx, sy + 2, 2, 1); } // Muschel
}
function dielen(g, t, x, y, K) {
  K.px(g, t.p1, 0, 0, 16, 16);
  for (let k = 0; k < 4; k++) { K.px(g, t.p2, 0, k * 4 + 3, 16, 1); K.px(g, t.p2, (k * 5 + x * 3 + y) % 16, k * 4, 1, 3); }
}
// Strand: Sand, auf layout.holz Dielen (Promenade, Buden). Lokal: Dielen, auf layout.sand Sand.
const strandBoden = (g, t, st, x, y, K) => (inRects(st, st.layout?.holz, x, y) ? dielen(g, t, x, y, K) : sand(g, x, y, K));
const lokalBoden = (g, t, st, x, y, K) => (inRects(st, st.layout?.sand, x, y) ? sand(g, x, y, K) : dielen(g, t, x, y, K));

// Stehtisch mit drei Kölschstangen
function stehtisch(g, t, st, x, y, K) {
  schatten(g, 6, 20);
  K.px(g, INK, 6, 8, 4, 7); K.px(g, t.v2, 7, 8, 2, 7); K.px(g, INK, 4, 14, 8, 2);
  K.px(g, INK, 1, 4, 14, 4); K.px(g, t.v1, 2, 5, 12, 2);
  for (const gx of [3, 7, 11]) { K.px(g, INK, gx - 1, 0, 4, 5); K.px(g, GOLD, gx, 2, 2, 3); K.px(g, PAPER, gx, 1, 2, 1); }
}
// Kölschfass (feste Deko im Brauhaus)
function fass(g, t, st, x, y, K) {
  schatten(g, 4, 24);
  K.px(g, INK, 3, 1, 10, 14); K.px(g, INK, 2, 3, 12, 10);
  K.px(g, t.v1, 4, 2, 8, 12); K.px(g, t.v1, 3, 4, 10, 8); K.px(g, t.v2, 10, 2, 2, 12); K.px(g, t.v2, 12, 4, 1, 8);
  K.px(g, '#9aa3ab', 3, 4, 10, 1); K.px(g, '#9aa3ab', 3, 11, 10, 1); K.px(g, INK, 7, 7, 2, 2);
}
// Absperrgitter am Zugweg
function gitter(g, t, st, x, y, K) {
  K.px(g, INK, 0, 3, 16, 3); K.px(g, '#c9d3dd', 0, 4, 16, 1); K.px(g, INK, 0, 11, 16, 3); K.px(g, '#9aa3ab', 0, 12, 16, 1);
  for (let k = 1; k < 16; k += 3) { K.px(g, INK, k, 5, 2, 7); K.px(g, '#c9d3dd', k, 6, 1, 5); }
  K.px(g, INK, 1, 14, 3, 2); K.px(g, INK, 12, 14, 3, 2);
}
// Prinzenwagen: rot-weiß gestreifte Brüstung mit Goldborte, nur im Rechteck layout.wagen
function wagen(g, t, st, x, y, K) {
  const R = st.layout?.wagen;
  if (!R || x < R[0] || x > R[2] || y < R[1] || y > R[3]) return false;
  for (let k = 0; k < 4; k++) K.px(g, (k + x) % 2 ? PAPER : RED, k * 4, 0, 4, 16);
  K.px(g, GOLD, 0, 2, 16, 2); K.px(g, GOLD, 0, 12, 16, 2);
  for (let k = 1; k < 16; k += 4) K.px(g, BUNT[(k + x + y) % BUNT.length], k, 6, 2, 2);
  const frei = (dx, dy) => !'#LD'.includes(st.tiles[(y + dy) * st.w + x + dx]);
  if (frei(0, -1)) K.px(g, INK, 0, 0, 16, 1);
  if (frei(0, 1)) K.px(g, INK, 0, 15, 16, 1);
  if (frei(-1, 0)) K.px(g, INK, 0, 0, 1, 16);
  if (frei(1, 0)) K.px(g, INK, 15, 0, 1, 16);
  return true;
}
// Strandkorb mit gestreiftem Polster, Farbe je Kachel fest
function strandkorb(g, t, st, x, y, K) {
  const c = [BLUE, RED, TEAL, GOLD][Math.floor(K.hash(x, y, 871) * 4) % 4];
  schatten(g, 4, 26);
  K.px(g, INK, 1, 0, 14, 15); K.px(g, '#d9c08a', 2, 1, 12, 13);
  for (let k = 0; k < 5; k++) K.px(g, '#b89a62', 2, 2 + k * 3, 12, 1);
  K.px(g, INK, 3, 4, 10, 9);
  for (let k = 0; k < 4; k++) K.px(g, k % 2 ? PAPER : c, 4 + k * 2, 5, 2, 4);
  K.px(g, c, 4, 9, 8, 3);
}
// Buhne: drei Pfähle
function buhne(g, t, st, x, y, K) {
  for (const [bx, h] of [[2, 9], [7, 12], [12, 8]]) { K.px(g, INK, bx - 1, 14 - h, 4, h + 2); K.px(g, '#6b4a2a', bx, 15 - h, 2, h); K.px(g, '#8a5d36', bx, 15 - h, 1, h); }
}
// Gedeckter Tisch mit blau-weißer Decke und Fischplatte
function esstisch(g, t, st, x, y, K) {
  schatten(g, 4, 24);
  K.px(g, INK, 3, 13, 2, 3); K.px(g, INK, 11, 13, 2, 3);
  K.px(g, INK, 0, 3, 16, 11); K.px(g, '#f7f5ef', 1, 4, 14, 9);
  for (let k = 0; k < 3; k++) K.px(g, '#9fc4ee', 2 + k * 5, 4, 2, 9);
  K.px(g, INK, 4, 5, 8, 6); K.px(g, '#f7f5ef', 5, 6, 6, 4); K.px(g, '#96aabe', 6, 7, 3, 2); K.px(g, '#96aabe', 9, 6, 1, 4); K.px(g, INK, 6, 7, 1, 1);
}
// Poller mit Tau (feste Deko am Hafen)
function poller(g, t, st, x, y, K) {
  schatten(g, 8, 16);
  K.px(g, INK, 4, 2, 8, 3); K.px(g, '#3a2817', 5, 3, 6, 1); K.px(g, INK, 5, 4, 6, 11); K.px(g, '#6b4a2a', 6, 5, 4, 9); K.px(g, '#8a5d36', 6, 5, 2, 9);
  K.px(g, PAPER, 5, 8, 6, 1); K.px(g, PAPER, 5, 10, 6, 1);
}
// Zwei Klappstühle vom Kurkonzert
function stuehle(g, t, st, x, y, K) {
  for (const sx of [1, 9]) { K.px(g, INK, sx, 2, 6, 10); K.px(g, '#f7f5ef', sx + 1, 3, 4, 5); K.px(g, '#d8d2c4', sx + 1, 8, 4, 3); K.px(g, INK, sx, 12, 2, 3); K.px(g, INK, sx + 4, 12, 2, 3); }
}

// ---------- Schauplätze ----------
const WASSER = { q1: '#1f6fa8', q2: '#2a86c4', q3: '#5fb2e0', ql: '#d2f0ff' };
export const THEMES = {
  // Brauhaus: Steinboden, Ziegelgewölbe, Girlanden an den Wänden; ~ Stehtisch mit Kölsch, T Fass
  'm02-brauhaus': { bg: '#1c1512', floor: 'stone', wall: 'brick', cover: 'crate', lights: true, cone: '#F4E8C8', coneK: 1.5, f1: '#8a7460', f2: '#7c6855', fd: '#57493d', w1: '#5e3a2c', w2: '#8a4832', w3: '#4a2418', wl: '#b0664a',
    v1: '#b08250', v2: '#8a5d36', v3: '#4e3218', d1: '#7d7468', d2: '#4d463e', paint: { cover: stehtisch, deco: fass } },
  // Zugweg am Rosenmontag: Pflaster voller Konfetti, Häuserzeilen, T Absperrgitter, ~ Stehtisch, der Prinzenwagen als eigener Block
  'm02-zoch': { bg: '#141a24', floor: 'cobble', wall: 'brick', cover: 'crate', lights: true, cone: '#F4E8C8', coneK: 1.6, f1: '#7f8894', f2: '#8b94a0', fd: '#5d6570', w1: '#6e4a3a', w2: '#b08a6a', w3: '#4a2e22', wl: '#d6b08a',
    v1: '#b08250', v2: '#8a5d36', v3: '#4e3218', d1: '#8a6a44', d2: '#5a4128', paint: { floor: pflaster(0.6), cover: stehtisch, deco: gitter, wall: wagen } },
  // Veedel in der Nacht zum Aschermittwoch: Pflaster mit Rest-Konfetti, Kneipen, T einzeln = Laterne, T-Reihe = Absperrgitter
  'm02-veedel': { bg: '#0a0d14', floor: 'cobble', wall: 'brick', cover: 'crate', lamp: true, lights: true, cone: '#F4E8C8', coneK: 1.6, f1: '#4d525a', f2: '#565b63', fd: '#33373e', w1: '#4e3228', w2: '#7a4a3a', w3: '#33201a', wl: '#9a6650', wf: '#F2C94C',
    v1: '#b08250', v2: '#8a5d36', v3: '#4e3218', d1: '#8b939c', d2: '#565e67', n1: '#e9eef3', n2: '#c9d3dd', n3: '#9aa8b6', h1: '#5a6068', h2: '#4a5058', h3: '#33383f', hl: '#8b939c', paint: { floor: pflaster(0.25), cover: stehtisch } },
  // Strand von Zingst: Sand, Ostsee (W), Holzbuden; ~ Strandkorb, T Buhne
  'm02-strand': { bg: '#10304a', floor: 'lino', wall: 'wood', cover: 'liege', cone: '#3F8EF5', coneK: 1.3, f1: '#ecd9a8', f2: '#e4cf98', fd: '#c9b27a', w1: '#8a5d36', w2: '#b08250', w3: '#5a3a1e', wl: '#d6b98a',
    v1: '#d9c08a', v2: '#b89a62', v3: '#5a4630', d1: '#9a8a70', d2: '#5e5240', ...WASSER, paint: { floor: strandBoden, cover: strandkorb, deco: buhne } },
  // Futterkutter und Küstenbengel: Dielen, weiß-blaue Holzwände, Hafenbecken (W); ~ gedeckter Tisch, T Poller
  'm02-lokal': { bg: '#10202c', floor: 'plank', wall: 'wood', cover: 'moebel', cone: '#3F8EF5', coneK: 1.3, f1: '#b98a56', f2: '#a97a48', fd: '#7d5530', w1: '#e8eef2', w2: '#3f6f9a', w3: '#9fb4c4', wl: '#ffffff',
    v1: '#b08250', v2: '#8a5d36', v3: '#4e3218', d1: '#9a8a70', d2: '#5e5240', r1: '#3f6f9a', r2: '#F4E8C8', ...WASSER, paint: { floor: lokalBoden, cover: esstisch, deco: poller } },
  // Kurpark: Rasen mit Kieswegen an den Gebäuden, Hecken (T-Reihen und Kartenrand), Bäume (T einzeln); ~ Klappstühle
  'm02-kurpark': { bg: '#1b2e1c', floor: 'grass', wall: 'wood', cover: 'tent', edge: true, cone: '#F4E8C8', coneK: 1.8, f1: '#86b552', f2: '#7aa94a', fd: '#5f8f3a', fl: '#F4E8C8', w1: '#b8573d', w2: '#f1ece0', w3: '#7e3426', wl: '#ffffff', wf: '#cfc8b6',
    v1: '#f7f5ef', v2: '#d8d2c4', v3: '#5f676f', d1: '#9a8a70', d2: '#5e5240', ...WASSER, k1: '#cfc4a6', k2: '#b8ab8a', k3: '#8f8468', s1: '#e2cf98', s2: '#cdb87e', t1: '#6aa845', t2: '#3f7a34', t3: '#25521f', tr: '#6b4423',
    h1: '#3f7a34', h2: '#2f6128', h3: '#1d461b', hl: '#5c9a45', p1: '#b08250', p2: '#7d5530', paint: { cover: stuehle } },
};
const BG = n => `art/${A(n)}.png`;
export const THEME_BG = { 'm02-brauhaus': BG('bg-brauhaus'), 'm02-zoch': BG('bg-zoch'), 'm02-veedel': BG('bg-nubbel'), 'm02-strand': BG('bg-strand'), 'm02-lokal': BG('bg-lokal'), 'm02-kurpark': BG('bg-kurpark') };

// ---------- je Monat ein Teil ----------
const nur = (o, ids) => Object.fromEntries(ids.map(id => [id, o[id]]));
const teil = (gegner, orte) => ({ enemies: nur(ENEMIES, gegner), themes: nur(THEMES, orte), themeBg: nur(THEME_BG, orte) });
export const TEILE = {
  karneval: teil(['m02-koebes', 'm02-jeck', 'm02-ordner', 'm02-pferd', 'm02-mariechen', 'm02-feuerwehr', 'm02-redner'], ['m02-brauhaus', 'm02-zoch', 'm02-veedel']),   // m02-alaaf
  zingst: teil(['m02-kellner', 'm02-moewe', 'm02-vermieter', 'm02-kurgast', 'm02-kurdirektor'], ['m02-strand', 'm02-lokal', 'm02-kurpark']),                          // m05-zingst
};
