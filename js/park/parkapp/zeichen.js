// Park-Welt, Paket „parkapp“: Bildzeichen der App, 12 × 12 Punkte als Text. # Tinte, o Gold, + Papier, x Rot, ~ Blau, g Grün, . leer
const Z = {
  zeiten: ['...######...', '..#++++++#..', '.#+++#++++#.', '#++++#+++++#', '#++++#+++++#', '#++++#+++++#', '#++++####++#', '#++++++++++#', '#++++++++++#', '.#++++++++#.', '..#++++++#..', '...######...'],
  tickets: ['............', '...........#', '.########.#o', '#oooooo#oo#o', '#o####o#oo#o', '.oooooo#oo..', '.o###oo#oo..', '#oooooo#oo#o', '#o####o#oo#o', '.########.#o', '...........#', '............'],
  plan: ['###......###', '#++##..##++#', '#+++####++g#', '#g++#++#+gg#', '#gg+#++#++g#', '#g++#x+#+++#', '#+++xxx#+++#', '#++~#x+#~++#', '#+~~#++#~~+#', '#++~####~++#', '#++#....#++#', '###......###'],
  essen: ['.#.#.#...##.', '.#.#.#..#o#.', '.#.#.#..#o#.', '.#####..#o#.', '..###...#o#.', '...#....###.', '...#.....#..', '...#.....#..', '...#.....#..', '...#.....#..', '...#.....#..', '...#.....#..'],
  tische: ['............', '....xx......', '...xxxx.....', '....##......', '.##########.', '#oooooooooo#', '.##########.', '....#..#....', '....#..#....', '....#..#....', '...##..##...', '............'],
  schatz: ['............', '..########..', '.#oooooooo#.', '#oooooooooo#', '#oo##oo##oo#', '############', '#ooo#++#ooo#', '#ooo#++#ooo#', '#oooo##oooo#', '#oooooooooo#', '############', '............'],
  fotos: ['............', '...####.....', '..#++++#....', '############', '#++++++++xx#', '#+++####+++#', '#++#~~~~#++#', '#++#~++~#++#', '#++#~~~~#++#', '#+++####+++#', '############', '............'],
  chat: ['............', '.##########.', '#++++++++++#', '#+###+###++#', '#++++++++++#', '#+######+++#', '#++++++++++#', '.####++####.', '....#+#.....', '....##......', '....#.......', '............'],
  flug: ['............', '##.##.##.##.', '#+#++#++#++#', '############', '#~~~~~~~~~~#', '#~~o~~~~~~~#', '#~ooo~~g~~~#', '#~~o~~ggg~~#', '#gggggggggg#', '############', '#+#++#++#++#', '##.##.##.##.'],
  rechnung: ['.##########.', '.#++++++++#.', '.#+####+++#.', '.#++++++++#.', '.#+###++##+#', '.#++++++++#.', '.#+####+##+#', '.#++++++++#.', '.#+++++xx+#.', '.#++++++++#.', '.#+#++#++##.', '..#.##.##...'],
};
const FARBE = { '#': '#1E2A22', o: '#F2C94C', '+': '#FFF9E8', x: '#B03B2B', '~': '#3F8EF5', g: '#2F8F4E' };
const fertig = new Map();
export const NAMEN = Object.keys(Z);
/** SVG eines Zeichens; gleiche Farben einer Zeile werden ein Streifen */
export function zeichen(id) {
  if (!fertig.has(id)) {
    let s = '';
    Z[id].forEach((zeile, y) => { for (let x = 0; x < zeile.length;) { let n = 1; while (zeile[x + n] === zeile[x]) n++; if (FARBE[zeile[x]]) s += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${FARBE[zeile[x]]}"/>`; x += n; } });
    fertig.set(id, `<svg class="pw-parkapp-zeichen" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`);
  }
  return fertig.get(id);
}
// Der Code auf der Eintrittskarte: ein Muster aus der Kennung, das nichts bedeutet und trotzdem gescannt aussieht
export function code(text) { let h = 7, s = ''; for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { h = (Math.imul(h, 1103515245) + 12345 + text.charCodeAt((x + y * 13) % text.length)) >>> 0; const e = (x < 4 && y < 4) || (x > 8 && y < 4) || (x < 4 && y > 8), r = e && (x % 9 === 0 || x % 9 === 3 || y % 9 === 0 || y % 9 === 3 || (x % 9 === 1 && y % 9 === 1)); if (e ? r : (h >>> 16) & 1) s += `<rect x="${x}" y="${y}" width="1" height="1"/>`; } return `<svg class="pw-parkapp-code" viewBox="0 0 13 13" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`; }
