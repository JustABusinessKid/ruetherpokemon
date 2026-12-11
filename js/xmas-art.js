// v18: Weihnachtsdeko als Pixelgrafik aus Zeichenreihen (wie das Schwert in js/map.js), keine Bilddateien. Jede Grafik wird ein
// SVG aus harten Rechtecken und steht als CSS-Variable --x-<name> bereit (installArt); css/xmas.css setzt sie als Hintergrund.
// Dazu die Bausteine „Dein Baum“ und Adventskranz als HTML (Kalender, Profil, Karten-Banner). Ohne DOM importierbar.
const PAL = {
  O: '#1E2A22', R: '#B03B2B', r: '#7E2A1F', W: '#FFFFFF', w: '#C9D8E4', G: '#F2C94C', g: '#E0A52B', N: '#2F6B4F', n: '#1F4A36',
  B: '#5A3A1E', b: '#3D2612', P: '#F4E8C8', K: '#D9A066', T: '#3FC1B0',
};
// Reihen → SVG; gleiche Nachbarn einer Reihe werden ein Rechteck (weniger Knoten, keine Haarlinien beim Skalieren)
export function pxSvg(rows) {
  const w = Math.max(...rows.map(r => r.length));
  let out = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      let n = 1;
      while (row[x + n] === row[x]) n++;
      if (PAL[row[x]]) out += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${PAL[row[x]]}"/>`;
      x += n;
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${rows.length}" shape-rendering="crispEdges">${out}</svg>`;
}
export const dataUrl = svg => `data:image/svg+xml,${encodeURIComponent(svg)}`;

const ART = {
  // Weihnachtsmütze: sitzt ÜBER dem Gesicht auf dem Rahmen (Fallback, falls art/x-muetze.png fehlt)
  hat: ['..........OOO...', '.....OOOOOWWWO..', '....ORRRRROWWO..', '...ORRRRRRROOO..', '...ORRRRRRRRO...', '..ORRRRRRRRRO...', '..ORRRRRRRRRRO..',
    '.ORRRRRRRRRRRO..', '.OOOOOOOOOOOOOO.', 'OWWWWWWWWWWWWWWO', 'OWWwWWWWWwWWWWWO', '.OOOOOOOOOOOOOO.'],
  // Christbaumkugel: Fang-Münze im Event
  kugel: ['......OOOO......', '......OGGO......', '.....OOGGOO.....', '...OORRRRRROO...', '..ORRRRRRRRRRO..', '.ORRWWRRRRRRRRO.', '.ORWWRRRRRRRRRO.',
    'ORRWRRRRRRRRRRRO', 'OGGGGGGGGGGGGGGO', 'ORRRRRRRRRRRRRRO', 'ORRRRRRRRRRRRrRO', '.ORRRRRRRRRRrRO.', '.ORRRRRRRRRrrRO.', '..ORRRRRRRrrRO..',
    '...OORRRRRROO...', '.....OOOOOO.....'],
  // Glühweinbude: gestreiftes Dach, Tresen, Becher
  bude: ['.OOOOOOOOOOOOOO.', 'ORRWWRRWWRRWWRRO', 'ORRWWRRWWRRWWRRO', 'OOOOOOOOOOOOOOOO', '.OBBBBBBBBBBBBO.', '.OBbbbbbbbbbbBO.', '.OBbbbRRRbbbbBO.',
    '.OBbbbRRROObbBO.', '.OBbbbRRRbbbbBO.', '.OBBBBBBBBBBBBO.', '.OPPPPPPPPPPPPO.', '.OPPPPPPPPPPPPO.', '.OBBBBBBBBBBBBO.', '.OBBBBBBBBBBBBO.',
    '.OBBBBBBBBBBBBO.', '.OOOOOOOOOOOOOO.'],
  bow: ['.OOO........OOO.', 'ORRROO....OORRRO', 'ORRRRROOOORRRRRO', 'ORRRRRRGGRRRRRRO', 'ORRRRROGGORRRRRO', 'ORRROOOGGOOORRRO', '.OOO.ORRRRO.OOO.',
    '....ORRO.ORRO...', '...ORRO...ORRO..', '...OOO.....OOO..'],
  strumpf: ['.OOOOOO...', 'OWWWWWWO..', 'OWWWWWWO..', '.ORRRRO...', '.ORRRRO...', '.ORRRRO...', '.ORRRRO...', '.ORRRRO...', '.ORRRROOO.', '.ORRRRRRRO',
    '.ORRRRRRRO', '..ORRRRRRO', '...OOOOOO.'],
  haken: ['..OOOO..', '.OG..GO.', '.OG..GO.', '..OGGO..', '.OOOOOO.', 'OGGGGGGO', 'OGgGgGgO', 'OOOOOOOO'],
  geweih: ['O..O......', 'OO.OO..O..', '.OBOO.OO..', '.OBBOOBO..', '..OBBBBO..', '...OBBO...', '...OBBO...', '....OBBO..', '....OBBO..', '....OOOO..'],
  baum: ['.....GG.....', '.....OO.....', '....ONNO....', '...ONNNNO...', '...ONRNNO...', '..ONNNNNNO..', '..ONNNGNNO..', '.ONNNNNNNNO.', '.ONRNNNNNNO.',
    'ONNNNNNGNNNO', 'OOOOOOOOOOOO', '....OBBO....', '....OBBO....', '....OOOO....'],
  keks: ['....OOOOOOOO....', '..OOKKKKKKKKOO..', '.OKKKKRKKKKKKKO.', '.OKKKKKKKKNKKKO.', 'OKKNKKKKKKKKKKKO', 'OKKKKKKWKKKKRKKO', 'OKKKKKKKKKKKKKKO',
    'OKKRKKKKKNKKKKKO', 'OKKKKKKKKKKKKKKO', 'OKKKKNKKKKKKWKKO', 'OKKKKKKKRKKKKKKO', 'OKWKKKKKKKKKNKKO', '.OKKKKKKKKKKKKO.', '.OKKKRKKKKNKKKO.',
    '..OOKKKKKKKKOO..', '....OOOOOOOO....'],
  taler: ['....OOOOOOOO....', '..OOGGGGGGGGOO..', '.OGGPPGGGGGGGGO.', '.OGPGGGGGGGGGGO.', 'OGGPGGOOOOGGGGGO', 'OGGGGGOGGGOGGgGO', 'OGGGGGOGGGOGGgGO',
    'OGGGGGOOOOGGGgGO', 'OGGGGGOGGGOGGgGO', 'OGGGGGOGGGOGGgGO', 'OGGGGGOOOOGGGgGO', 'OGGGGGGGGGGGggGO', '.OGGGGGGGGGggGO.', '.OGGGGGGGgggGGO.',
    '..OOGGGGGGGGOO..', '....OOOOOOOO....'],
  // Kacheln (wiederholen sich waagerecht): Schneehaube liegt oben auf, Eiszapfen hängen unten
  cap: ['WWWWWWWWWWWWWWWW', 'WWWWWWWWWWWWWWWW', 'WWWWWWWWWWWwWWWW', 'wWWWWwwWWWWwwWWw', '.wWWw..wWWw..ww.', '..ww....ww......'],
  // v19 Silvester: Partyhut (Fallback für art/x-partyhut.png), Sektkorken, Wunderkerze, Rakete, Luftschlangen-Kachel
  partyhut: ['......GG......', '......GG......', '.....OTTO.....', '.....OTTO.....', '....OTRRTO....', '....OTTTTO....', '...OTTGGTTO...', '...OTTTTTTO...',
    '..OTRRTTTRRO..', '..OTTTTTTTTO..', '.OTTTGGTTGGTO.', '.OOOOOOOOOOOO.', 'OWWWWWWWWWWWWO', '.OOOOOOOOOOOO.'],
  korken: ['..OOOO..', '.OKKKKO.', 'OKKKKKKO', 'OKKKKKKO', '.OOOOOO.', '..OKKO..', '..OKKO..', '..OKKO..', '..OOOO..'],
  wunderkerze: ['G..W..G.', '.G.W.G..', '..WGW...', 'WWGWGWW.', '..WGW...', '.G.O.G..', 'G..O..G.', '...O....', '...O....', '...O....', '...O....', '...O....'],
  rakete: ['...OO...', '..ORRO..', '..ORRO..', '.ORRRRO.', '.OWWWWO.', '.OWTTWO.', '.OWWWWO.', '.ORRRRO.', 'OOORROOO', 'OR.OO.RO', 'O..OB..O', '...OB...', '...OB...', '...OB...'],
  schlange: ['TT......GG......', '..TT..GG..GG....', '....TT......GG..', '..RR..TT......GG', 'RR......TT..RR..', '..........RR....'],
  // Kachel mit fallenden Flocken (Kampf-Kulisse, Kneipenbild, Kalender): css/xmas.css schiebt sie in Stufen nach unten
  flocken: ['................', '..W.............', '..............w.', '................', '.........W......', '................', '................', '.......w........', '................', '.............W..', '................', '.....W..........', '................', '.w..............', '...........W....', '................'],
  zapfen: ['WWWWWWWWWWWWWWWW', 'wWWwwWWWwwWWwWWw', '.WW..WWW..WW.WW.', '.Ww..WWw..Ww.Ww.', '.W....W...W..W..', '.w....W...w.....', '......w.........'],
};
// Großer Tannenbaum (40×48): drei Stufen, Stamm, Ink-Kontur; Kugeln, Lichter und Stern setzt treeHtml als Elemente darauf
const TIERS = [[4, 14, 1, 8], [12, 26, 4, 13], [24, 40, 7, 18]];
const treeHw = y => Math.max(0, ...TIERS.filter(([a, b]) => y >= a && y < b).map(([a, b, h0, h1]) => Math.round(h0 + ((h1 - h0) * (y - a)) / (b - a))));
function treeSvg() {
  let ink = '', fill = '';
  for (let y = 4; y < 40; y++) {
    const hw = treeHw(y);
    ink += `<rect x="${19 - hw}" y="${y - 1}" width="${2 * hw + 2}" height="3" fill="${PAL.O}"/>`;
    fill += `<rect x="${20 - hw}" y="${y}" width="${2 * hw}" height="1" fill="${PAL.N}"/>`
      + (hw > 3 ? `<rect x="${20 + hw - Math.ceil(hw / 3)}" y="${y}" width="${Math.ceil(hw / 3)}" height="1" fill="${PAL.n}"/>` : '')
      + (y % 4 === 1 && hw > 4 ? `<rect x="${20 - hw + 2}" y="${y}" width="2" height="1" fill="${PAL.n}"/>` : '');
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 48" shape-rendering="crispEdges">'
    + `<rect x="17" y="39" width="6" height="8" fill="${PAL.O}"/><rect x="18" y="40" width="4" height="6" fill="${PAL.B}"/>${ink}${fill}</svg>`;
}
export const artUrl = name => dataUrl(name === 'tree' ? treeSvg() : pxSvg(ART[name]));

// Setzt die Variablen einmal am Dokument. Liegt art/x-muetze.png vor (Grafik-Runde), ersetzt sie die gezeichnete Mütze.
export function installArt(doc = document) {
  const st = doc.documentElement.style;
  for (const name of [...Object.keys(ART), 'tree']) st.setProperty(`--x-${name}`, `url("${artUrl(name)}")`);
  const probe = new Image();
  probe.onload = () => st.setProperty('--x-hat', `url("${new URL('art/x-muetze.png', doc.baseURI).href}")`);
  probe.src = 'art/x-muetze.png';
  const hut = new Image(); // v19: Partyhut vom Grafik-Strang, sonst der gezeichnete
  hut.onload = () => st.setProperty('--x-partyhut', `url("${new URL('art/x-partyhut.png', doc.baseURI).href}")`);
  hut.src = 'art/x-partyhut.png';
}

// ---------- Dein Baum ----------
// 24 Kugelplätze (in % der Baumfläche), von oben nach unten in Reihen; Tür n hängt an Platz (n·7) mod 24, so füllt sich der Baum verteilt
const ROWS = [[10, 2, 2.5], [16, 3, 4.5], [21, 3, 7], [25, 4, 9.5], [30, 3, 8], [34, 4, 11], [38, 5, 14]];
const SLOTS = ROWS.flatMap(([y, n, span]) => Array.from({ length: n }, (_, k) => [20 + (n === 1 ? 0 : (k / (n - 1) - 0.5) * 2 * span), y]));
const LAMPS = [[13, 3, 5], [23.5, 5, 10], [36.5, 7, 15]].flatMap(([y, n, span]) => Array.from({ length: n }, (_, k) => [20 + (k / (n - 1) - 0.5) * 2 * span, y + (k % 2 ? 1 : 0)]));
const pct = ([x, y]) => `left:${(x / 40 * 100).toFixed(1)}%;top:${(y / 48 * 100).toFixed(1)}%`;
export const ballSlot = day => (day * 7) % 24;
// doors = save.event.doors ({ n: true }); lights: volle Beleuchtung als Lauflicht (Look „fest“); small: Profil
export function treeHtml(doors = {}, { lights = false, small = false } = {}) {
  const done = Object.keys(doors).length;
  const balls = Array.from({ length: 24 }, (_, i) => i + 1).map(day =>
    `<i class="x-ball c${day % 4}${doors[day] ? ' on' : ''}" data-day="${day}" style="${pct(SLOTS[ballSlot(day)])}"></i>`).join('');
  const lamps = LAMPS.map((p, i) => `<i class="x-lamp c${i % 4}" style="${pct(p)};--i:${i}"></i>`).join('');
  return `<div class="x-tree${small ? ' small' : ''}${done >= 24 ? ' star' : ''}${lights ? ' lit' : ''}" role="img" aria-label="Dein Baum: ${done} von 24 Kugeln">`
    + `<i class="x-star"></i>${lamps}${balls}</div>`;
}
// Adventskranz: vier Kerzen, n brennen (xmas.js candles)
export const kranzHtml = n => `<span class="x-kranz" role="img" aria-label="Adventskranz: ${n} von 4 Kerzen brennen">`
  + [1, 2, 3, 4].map(k => `<i class="x-kerze${k <= n ? ' lit' : ''}"><b></b></i>`).join('') + '</span>';
