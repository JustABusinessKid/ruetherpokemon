// Adventskalender Jahr 2, Türen 1 bis 12: Januar (Wall Street) bis Mai (Worringen). Jede Tür führt an einen Ort aus 2027 zurück und
// hat dort eine kurze Weihnachtsmission mit einem Kniff. Schauplätze, Gegnertypen und Bilder stammen aus dem jeweiligen Monat.
import { tuer } from './tuer.js';
import { art, fremd, fund, laerm } from './bau.js';

// ---------- 1 · Januar · Wall Street: Takt (alle starren auf den Ticker) ----------
tuer(1, { ruether: 'christian' }, {
  name: 'Jingle Bell', place: 'New Yorker Börse, Parkett', theme: 'm01-parkett',
  takt: { a: 7000, b: 4000, at: [13, 1], label: 'Kurssprung am Ticker' },
  objective: { type: 'do', label: 'Die Schlussglocke schmücken', art: fremd('m01-wallstreet', 'q-glocke') },
  intro: 'Im Januar hat Viktor hier die Glocke geläutet. Jetzt hängt sie nackt über dem Parkett, und das an Weihnachten. Ein Tannenzweig muss dran, bevor der Handel schließt.',
  hint: 'Erst einen Zweig vom Baum holen, dann zur Glocke. Alle paar Sekunden springt der Kurs: Dann starren alle Broker vier Sekunden auf den Ticker und sehen nichts.',
  texts: { success: 'Die Glocke trägt Tanne. Beim Schlussläuten rieselt es Nadeln aufs Parkett, und der Dow schließt im Plus. Christian sagt, das sei Kausalität.', fail: 'Die Glocke bleibt kahl.' },
  things: { zweig: { art: 'q-tanne', label: 'Tannenzweig' } },
  legend: {
    z: { art: 'q-tanne-deko', name: 'Weihnachtsbaum der Börse', ms: 2000, gives: 'zweig', quiet: true, tall: true, say: 'Einer fällt nicht auf. Der Baum hat vierhundert.' },
    g: { art: fremd('m01-wallstreet', 'q-glocke'), name: 'Schlussglocke', ms: 3000, needs: 'zweig', goal: true, quiet: true, done: 'Geschmückt!', say: 'Jingle Bell. Einzahl. Reicht.' },
    t: { art: fremd('m01-wallstreet', 'q-ticker'), name: 'Kursticker', n: 0, tall: true },
    f: fund(fremd('m01-wallstreet', 'q-pokal'), 'Pokal „Trader des Jahres“', 'Graviert: „V. Rüther, Glöckner“. Jemand hat eine Christbaumkugel hineingelegt.'),
  },
  gate: [3, 2],
  map: [
    '########################',
    '#PP....~.....t.......g.#',
    '#PP....~...........~...#',
    '#..........~~..........#',
    '#....~.............##..#',
    '#....~....##.......##..#',
    '#.........##...~.......#',
    '#..~...........~.....~.#',
    '#..~.......~...........#',
    '#.......##.~.....##....#',
    '#.z.....##.......##..f.#',
    '#......................#',
    '########################',
  ],
  varianten: [{
    id: 'handelsschluss', name: 'Kurz vor Handelsschluss', desc: 'Zwei Broker rennen ihre Runden, die Security steht unter der Glocke.',
    enemies: [
      { type: 'm01-broker', at: [9, 3], dir: 0, takt: true, patrol: [[9, 3, 1500], [18, 3, 1500]] },
      { type: 'm01-broker', at: [13, 8], dir: 180, takt: true, patrol: [[13, 8, 1500], [5, 11, 1500]] },
      { type: 'm01-security', at: [21, 6], dir: 270, takt: true, look: [270, 180] },
    ],
  }, {
    id: 'weihnachtsfeier', name: 'Weihnachtsfeier auf dem Parkett', desc: 'Die Security ist am Buffet. Dafür verkauft der Wolf vom Parkett jedem, den er erwischt, ein Zertifikat auf Lametta.',
    enemies: [
      { type: 'm01-wolf', at: [15, 4], dir: 180, takt: true, patrol: [[15, 4, 2500], [15, 9, 2500]] },
      { type: 'm01-broker', at: [6, 6], dir: 0, takt: true, look: [0, 90] },
      { type: 'm01-broker', at: [20, 8], dir: 180, takt: true, patrol: [[20, 8, 1500], [13, 11, 1500]] },
    ],
  }],
});

// ---------- 2 · Januar · Fifth Avenue: Tragelast, die klirrt ----------
tuer(2, { ruether: 'hildegard' }, {
  name: 'Last Minute', place: 'Fifth Avenue, Manhattan', theme: 'm01-avenue', padArt: fremd('m01-wallstreet', 'q-taxi'), exitLabel: 'Zum Flughafen',
  objective: { type: 'bring', thing: 'tuete', label: 'Das Geschenk zum Taxi bringen', art: fremd('m01-wallstreet', 'q-tuete') },
  intro: 'Hildegard braucht noch etwas für Mutter Rubbert, und zwar etwas, das die nicht schon hat. Also etwas aus New York. Das Taxi wartet mit laufender Uhr.',
  hint: 'Die Tüte aus dem Schaufenster ist voller Glas: Wer länger am Stück rennt, klirrt, und der Kaufhausdetektiv hört das. In Etappen laufen, Touristen umgehen.',
  texts: { success: 'Eine Schneekugel mit Freiheitsstatue, 89 Dollar. Mutter Rubbert wird sagen, in Zingst gebe es schönere. Aber diese ist aus New York.', fail: 'Das Taxi fährt ohne Geschenk.' },
  things: { tuete: { art: fremd('m01-wallstreet', 'q-tuete'), label: 'Geschenktüte', slow: 0.8, clink: { ms: 1500, r: 6, rest: 600 } } },
  legend: {
    s: { art: fremd('m01-wallstreet', 'q-schaufenster'), name: 'Schaufenster', ms: 2500, gives: 'tuete', n: 1, tall: true, say: 'Die da. Nein, die daneben. Die mit dem Glitzer.' },
    f: fund(fremd('m01-wallstreet', 'q-hotdog'), 'Hotdog-Stand', '„Christmas Special“: derselbe Hotdog, vier Dollar mehr, mit Mütze.'),
  },
  gate: [3, 2], layout: { outdoor: [[1, 1, 22, 10]] },
  map: [
    '########################',
    '#PP.......T.......###..#',
    '#PP...~~..........###..#',
    '#.................###..#',
    '#....T.......~~.....s..#',
    '#..###.................#',
    '#..###....T.......T....#',
    '#..###..~~.............#',
    '#...........###....~~..#',
    '#..f..T.....###........#',
    '#......................#',
    '########################',
  ],
  varianten: [{
    id: 'abend', name: 'Heiligabend, 16 Uhr', desc: 'Der Kaufhausdetektiv dreht seine Runde vor dem Schaufenster, zwei Touristen fotografieren die Lichter.',
    enemies: [
      { type: 'm01-detektiv', at: [16, 5], dir: 0, patrol: [[16, 5, 2500], [21, 5, 2500], [21, 9, 2000], [15, 7, 2000]] },
      { type: 'm01-tourist', at: [9, 4], dir: 90, look: [90, 0] },
      { type: 'm01-tourist', at: [10, 9], dir: 0, look: [0, 270] },
    ],
  }, {
    id: 'demo', name: 'Kundgebung gegen Geschenke', desc: 'Vor dem Kaufhaus wird demonstriert: gegen Konsum, für warme Füße. Der Detektiv steht fest am Eingang.',
    enemies: [
      { type: 'm01-detektiv', at: [17, 4], dir: 0, look: [0, 90, 180] },
      { type: 'm01-demonstrant', at: [10, 3], dir: 90, patrol: [[10, 3, 2500], [10, 8, 2500]] },
      { type: 'm01-demonstrant', at: [15, 10], dir: 180, look: [180, 270] },
      { type: 'm01-tourist', at: [7, 5], dir: 0, look: [0, 90] },
    ],
  }],
});

// ---------- 3 · Februar · Alter Markt: der Kranz Kölsch macht langsam ----------
const KRANZ = { id: 'kranz', slow: 0.7, label: 'Kranz Kölsch' };
tuer(3, { ruether: 'hildegard' }, {
  name: 'Kamelle im Advent', place: 'Köln, Alter Markt', theme: 'm02-veedel',
  objective: { type: 'bring', thing: 'kamelle', n: 2, label: 'Zwei Beutel Weihnachtskamelle holen', art: fremd('m02-alaaf', 'q-kamelle') },
  intro: 'Am Alten Markt steht jetzt ein Weihnachtsmarkt, aber die Jecken sind geblieben: Sie werfen Printen statt Kamelle. Hildegard will zwei Beutel für den bunten Teller.',
  hint: 'Jeder trägt einen Beutel zurück zum Start. Der Köbes quatscht nicht nur fest: Er hängt jedem einen Kranz Kölsch an, und der macht für den Rest der Tür langsam.',
  texts: { success: 'Zwei Beutel Printen, hart wie im Februar die Kamelle. Hildegard legt sie auf den bunten Teller. Dort liegen sie bis Ostern.', fail: 'Der bunte Teller bleibt halb leer.' },
  things: { kamelle: { art: fremd('m02-alaaf', 'q-kamelle'), label: 'Beutel Weihnachtskamelle', slow: 0.9 } },
  legend: {
    c: { art: fremd('m02-alaaf', 'q-kamelle'), name: 'Kamelle-Kiste vom Zoch', ms: 2000, gives: 'kamelle', quiet: true, say: 'Übrig seit Rosenmontag. Printen halten ewig.' },
    f: fund(fremd('m02-alaaf', 'q-nubbel'), 'Der Nubbel', 'Er hängt wieder. Mit Nikolausmütze. Schuld ist er trotzdem an allem.'),
  },
  gate: [3, 9],
  map: [
    '######################',
    '#......~.....##....c.#',
    '#..T...~.....##......#',
    '#..........T.....~...#',
    '#....##..........~...#',
    '#....##....~~........#',
    '#..........~~....T...#',
    '#..~...............f.#',
    '#PP....T....##.......#',
    '#PP.........##...~...#',
    '#....................#',
    '######################',
  ],
  varianten: [{
    id: 'schunkeln', name: 'Schunkeln am Glühweinstand', desc: 'Der Köbes läuft mit dem Kranz quer über den Platz, zwei Jecken schunkeln an den Stehtischen.',
    enemies: [
      { type: 'm02-koebes', at: [6, 7], dir: 0, tag: KRANZ, patrol: [[6, 7, 2000], [15, 7, 2000], [15, 3, 2000]] },
      { type: 'm02-jeck', at: [10, 4], dir: 90, look: [90, 0] },
      { type: 'm02-jeck', at: [18, 6], dir: 270, look: [270, 180] },
    ],
  }, {
    id: 'sitzung', name: 'Weihnachtssitzung', desc: 'Zwei Köbesse, ein Kranz für jeden. Der Jeck an der Kiste verteidigt die Printen.',
    enemies: [
      { type: 'm02-koebes', at: [9, 2], dir: 90, tag: KRANZ, patrol: [[9, 2, 2500], [9, 9, 2500]] },
      { type: 'm02-koebes', at: [15, 9], dir: 0, tag: KRANZ, patrol: [[15, 9, 2500], [19, 5, 2500]] },
      { type: 'm02-jeck', at: [16, 2], dir: 0, look: [0, 90] },
    ],
  }],
});

// ---------- 4 · Februar · Zingst, Strand: Möwen nehmen ab ----------
tuer(4, { ruether: 'micha' }, {
  name: 'Strandtanne', place: 'Zingst, Strand an der Seebrücke', theme: 'm02-strand',
  objective: { type: 'do', label: 'Drei Kugeln an die Strandtanne hängen', art: art('kugel') },
  intro: 'In Zingst steht im Winter eine Tanne am Strand, und sie ist kahl. Die Kugeln liegen im Strandkorb der Rubberts. Die Möwen halten alles, was glänzt, für Fischbrötchen.',
  hint: 'Jeder trägt eine Kugel. Möwen fliegen über alles hinweg und nehmen sie ab: Dann liegt sie wieder im Strandkorb. Ohne Kugel in der Hand lassen sie dich in Ruhe.',
  texts: { success: 'Drei Kugeln, eine Tanne, und der Wind hat sie sofort schief gedreht. Die Möwen sitzen drumherum und warten, dass eine herunterfällt.', fail: 'Die Tanne bleibt kahl.' },
  things: { kugel: { art: art('kugel'), label: 'Christbaumkugel' } },
  legend: {
    c: { art: fremd('m02-alaaf', 'q-strandkorb'), name: 'Strandkorb der Rubberts', ms: 1500, gives: 'kugel', quiet: true, tall: true, say: 'Reserviert bis März. Mit Handtuch und Kugelkarton.' },
    t: { art: 'q-tanne-steht', name: 'Strandtanne', ms: 2000, needs: 'kugel', n: 3, goal: true, quiet: true, tall: true, done: 'Hängt!', say: 'Schief ist die von allein.' },
    f: fund(fremd('m02-alaaf', 'q-sandburg'), 'Sandburg im Schnee', 'Jemand hat einen Schneemann draufgesetzt. Mit Fischbrötchen als Nase.'),
  },
  gate: [2, 3],
  map: [
    '######################',
    '#PP.....~.........c..#',
    '#PP.....~............#',
    '#...........~~.......#',
    '#....~...............#',
    '#....~......T....~...#',
    '#................~...#',
    '#..f....~~...........#',
    '#...............~....#',
    '#.t.........~........#',
    '#....................#',
    '######################',
  ],
  varianten: [{
    id: 'ebbe', name: 'Ruhige See', desc: 'Zwei Möwen kreisen über dem Strand, eine oben, eine unten.',
    enemies: [
      { type: 'm02-moewe', at: [10, 2], dir: 0, patrol: [[10, 2, 1500], [18, 4, 1500], [12, 6, 1500]] },
      { type: 'm02-moewe', at: [6, 9], dir: 0, patrol: [[6, 9, 1500], [14, 10, 1500], [10, 7, 1500]] },
    ],
  }, {
    id: 'sturm', name: 'Steife Brise', desc: 'Die Möwen kreisen weiter draußen, dafür sieht der Strandkorbvermieter nach, wer sich an seinen Körben zu schaffen macht.',
    enemies: [
      { type: 'm02-moewe', at: [7, 4], dir: 0, patrol: [[7, 4, 2500], [13, 6, 2500]] },
      { type: 'm02-moewe', at: [12, 9], dir: 0, patrol: [[12, 9, 2500], [19, 9, 2500]] },
      { type: 'm02-vermieter', at: [14, 2], dir: 0, look: [0, 90, 180] },
    ],
  }],
});

// ---------- 5 · Februar · Zingst, Futterkutter: Teller loswerden ----------
const ABLAGE = { ablage: true, needs: 'teller', ms: 500, quiet: true };
tuer(5, { ruether: 'viktor' }, {
  name: 'Weihnachtsfeier der Rubberts', place: 'Zingst, Futterkutter', theme: 'm02-lokal',
  objective: { type: 'teller', label: 'Teller loswerden', art: 'q-teller' },
  teller: { n: 3, max: 7, thing: 'teller', mitnehmen: { viktor: 1 }, more: 'Nachschlag! +1 Teller', mitText: 'Viktor nimmt einen mit. Für die Rückfahrt.' },
  intro: 'Die Rubberts feiern Weihnachten vor, am Stammtisch im Futterkutter. Es gibt die Festtagsplatte. Drei Teller stehen vor den Rüthers, und Mutter Rubbert passt auf.',
  hint: 'Teller vom Tisch nehmen und verschwinden lassen: im Blumenkübel, über die Reling oder bei der Möwe (die braucht Pausen). Wen ein Rubbert oder der Kellner anspricht, der bekommt Nachschlag.',
  texts: { success: 'Alle Teller leer. Mutter Rubbert strahlt und bestellt für Ostern vor. Die Möwe draußen kann nicht mehr fliegen.', fail: 'Die Festtagsplatte steht noch.', teller: 'Der Tisch biegt sich. Die Rubberts haben nachbestellt, bis die Küche zu war.' },
  lines: { 'mutter-rubbert': { nachschlag: ['Leerer Teller? An Weihnachten? Nachschlag!', 'Du hast ja gar nichts mehr! Herr Ober!'] }, 'vater-rubbert': { nachschlag: ['Da geht noch was. Ich hatte auch zwei.'] }, 'm02-kellner': { nachschlag: ['Noch eine Festtagsplatte für den Herrn. Sehr gern.'] } },
  things: { teller: { art: 'q-teller', label: 'Teller Festtagsplatte' } },
  legend: {
    t: { art: 'q-teller', name: 'Stammtisch', ms: 400, tisch: true, gives: 'teller', quiet: true },
    b: { ...ABLAGE, art: 'q-kuebel', name: 'Blumenkübel', n: 2, done: 'Im Kübel.', say: 'Die Palme mag Fisch. Hoffentlich.' },
    r: { ...ABLAGE, art: 'q-reling', name: 'Reling', n: 99, done: 'Platsch.', say: 'Zurück ins Meer. Kreislaufwirtschaft.' },
    m: { ...ABLAGE, art: 'q-moewe', name: 'Möwe', n: 99, cd: 10_000, done: 'Die Möwe nimmt ihn.', say: 'Frohes Fest.' },
    f: fund('q-zettel', 'Reservierungsbuch', '„Rubbert, 24.12., 25.12., 26.12. Tisch 1. Wie immer.“ Seit 1998.'),
  },
  gate: [3, 2],
  map: [
    '######################',
    '#PP.......~......b...#',
    '#PP.......~..........#',
    '#.....~..........~...#',
    '#.....~....t.....~...#',
    '#....................#',
    '#..f......~~.......r.#',
    '#....~...............#',
    '#....~.......~.......#',
    '#.b..........~....m..#',
    '#....................#',
    '######################',
  ],
  varianten: [{
    id: 'vorspeise', name: 'Vorspeise', desc: 'Mutter Rubbert sitzt am Stammtisch und schaut alle paar Sekunden zur Theke. Der Kellner pendelt.',
    enemies: [
      { type: 'mutter-rubbert', at: [13, 4], dir: 180, takt: { a: 6000, b: 4000, dir: 0 } },
      { type: 'm02-kellner', at: [16, 7], dir: 180, patrol: [[16, 7, 2500], [8, 9, 2500]] },
    ],
  }, {
    id: 'hauptgang', name: 'Hauptgang', desc: 'Vater Rubbert ist dazugekommen und läuft mit der Platte durch das Lokal, um allen aufzutun. Der Kellner bedient jetzt die Ecke an der Möwe.',
    enemies: [
      { type: 'mutter-rubbert', at: [13, 4], dir: 180, takt: { a: 6000, b: 4000, dir: 0 } },
      { type: 'vater-rubbert', at: [5, 6], dir: 0, patrol: [[5, 6, 3000], [9, 10, 3000], [3, 10, 3000]] },
      { type: 'm02-kellner', at: [14, 9], dir: 0, patrol: [[14, 9, 3000], [19, 8, 3000]] },
    ],
  }],
});

// ---------- 6 · März · Rabino Expo: Festquatschen kostet Sats ----------
tuer(6, { ruether: 'ramona' }, {
  name: 'Der Investment-Adventskalender', place: 'Rabino Expo, Halle 1', theme: 'm03-messe',
  objective: { type: 'do', label: 'Den Widerruf einwerfen', art: 'q-postfach' },
  intro: 'Hildegard hat den Investment-Adventskalender bestellt: 24 Türchen, hinter jedem ein Upsell, 4.999 im Abo. Der Widerruf geht nur persönlich, am Stand, in den Briefkasten hinter den Closern.',
  hint: 'Erst das Formular holen, dann zum Briefkasten. Jeder Closer, der dich erwischt, verkauft dir ein Upgrade: Das kostet echte Sats.',
  texts: { success: 'Widerruf eingeworfen. Drei Minuten später kommt eine Mail: „Schade, dass du nicht an dich glaubst.“ Und ein Rabattcode.', fail: 'Das Abo läuft weiter. Türchen 2 kostet extra.' },
  lines: { 'm03-closer': { talk: ['Widerruf? Lass uns erst über dein Mindset reden.', 'Türchen 25 gibt es nur im Platin-Paket. Unterschreib hier.', 'Weihnachten ist die beste Zeit, um zu skalieren.'] } },
  things: { widerruf: { art: 'q-zettel', label: 'Widerrufsformular' } },
  legend: {
    w: { art: 'q-zettel', name: 'Formularständer', ms: 2000, gives: 'widerruf', quiet: true, say: 'In Schriftgröße vier. Ramona liest so etwas im Stehen.' },
    p: { art: 'q-postfach', name: 'Briefkasten für Widerrufe', ms: 3000, needs: 'widerruf', goal: true, quiet: true, done: 'Eingeworfen!', say: 'Der Schlitz ist zugeklebt. Gewesen.' },
    f: fund('q-gift', 'Der Riesen-Adventskalender', 'Türchen 1: ein Gutschein für Türchen 2. Türchen 2: kostenpflichtig.'),
  },
  gate: [2, 9],
  map: [
    '######################',
    '#.w....~.......##..p.#',
    '#......~.......##....#',
    '#..........T.........#',
    '#...##...........~~..#',
    '#...##....~..........#',
    '#.........~....T.....#',
    '#..T.........f.......#',
    '#PP.....##.......~...#',
    '#PP.....##.......~...#',
    '#....................#',
    '######################',
  ],
  varianten: [{
    id: 'messetag', name: 'Messetag', desc: 'Zwei Closer arbeiten die Gänge ab, ein Seminarteilnehmer steht verloren am Kalender.',
    enemies: [
      { type: 'm03-closer', at: [11, 2], dir: 180, cost: 500, patrol: [[11, 2, 2500], [11, 9, 2500]] },
      { type: 'm03-closer', at: [19, 4], dir: 180, cost: 500, look: [180, 90] },
      { type: 'm03-teilnehmer', at: [12, 8], dir: 0, look: [0, 270] },
    ],
  }, {
    id: 'blackweek', name: 'Nur heute: minus 70 Prozent', desc: 'Drei Closer, alle auf Provision. Einer bewacht den Formularständer.',
    enemies: [
      { type: 'm03-closer', at: [5, 2], dir: 180, cost: 500, look: [180, 90] },
      { type: 'm03-closer', at: [13, 5], dir: 0, cost: 500, patrol: [[13, 5, 2500], [19, 7, 2500]] },
      { type: 'm03-closer', at: [6, 7], dir: 0, cost: 500, patrol: [[6, 7, 2500], [14, 10, 2500]] },
    ],
  }],
});

// ---------- 7 · März · Limassol: Schlüssel suchen, Zollkäfig aufschließen ----------
tuer(7, { ruether: 'christian' }, {
  name: 'Zollfrei', place: 'Limassol, Halle 7', theme: 'm03-lager', key: 'schluessel',
  objective: { type: 'do', label: 'Das Wichtelpaket aus dem Zollkäfig holen', art: 'q-paket' },
  intro: 'Das Wichtelpaket für Hildegard ist im Versandlager auf Zypern gelandet und sitzt dort im Zollkäfig fest. Der Schlüssel liegt in einem der Schließfächer. In welchem, weiß keiner.',
  hint: 'Schließfächer durchsuchen, bis der Schlüssel auftaucht, dann die Gittertür antippen. In einem Fach klemmt die Tür: Das kostet Zeit. Christian bekommt den Käfig auch ohne Schlüssel auf.',
  texts: { success: 'Das Paket ist frei. Inhalt laut Zollerklärung: „Geschenk, Wert 0 Euro, bezahlt mit Credits“. Der Zoll hat es trotzdem dreimal geröntgt.', fail: 'Das Paket bleibt beim Zoll. Bis Ostern.' },
  things: { schluessel: { art: 'q-key', label: 'Käfigschlüssel' } },
  legend: {
    x: { art: fremd('m03-expo', 'q-fach'), name: 'Schließfach', kind: 'search', hits: 1, traps: 1, gives: 'schluessel', ms: 2000, trapMs: 4000, done: 'Der Schlüssel!', empty: 'Eine Brotdose.', trap: 'Die Tür klemmt. Der Finger auch.' },
    w: { art: 'q-paket', name: 'Wichtelpaket', ms: 2500, goal: true, quiet: true, done: 'Befreit!', say: 'Absender: Ramona. Deshalb also Zypern.' },
    f: fund(fremd('m03-expo', 'q-etikett'), 'Stapel Retouren-Etiketten', '„Rücksendung bis 24.12. kostenlos. Danach gilt das Paket als Mindset.“'),
  },
  gate: [3, 9],
  map: [
    '######################',
    '#.x..x......T...#..w.#',
    '#...........T...#....#',
    '#......~~.......L....#',
    '#...............#....#',
    '#..##......~....######',
    '#..##......~.........#',
    '#.......T.........x..#',
    '#PP.....T....~~......#',
    '#PP..............f...#',
    '#.....x..............#',
    '######################',
  ],
  varianten: [{
    id: 'fruehschicht', name: 'Frühschicht', desc: 'Zwei Lagerarbeiter schieben ihre Runden zwischen den Bändern.',
    enemies: [
      { type: 'm03-lagerist', at: [9, 2], dir: 180, patrol: [[9, 2, 2500], [9, 6, 2000], [14, 6, 2500]] },
      { type: 'm03-lagerist', at: [12, 9], dir: 0, patrol: [[12, 9, 2500], [19, 9, 2500]] },
    ],
  }, {
    id: 'inventur', name: 'Inventur', desc: 'Der Dropshipping-Guru zählt persönlich nach und steht vor dem Käfig. Ein Lagerarbeiter läuft die Fächer ab.',
    enemies: [
      { type: 'm03-drop-guru', at: [14, 3], dir: 180, look: [180, 90, 0] },
      { type: 'm03-lagerist', at: [4, 3], dir: 0, patrol: [[4, 3, 2500], [10, 9, 2500], [18, 8, 2500]] },
    ],
  }],
});

// ---------- 8 · April · Osterinsel: Suchen mit Fallen ----------
tuer(8, { ruether: null }, {
  name: 'Moai mit Mütze', place: 'Osterinsel, Steinkreis', theme: 'm12-osterinsel',
  objective: { type: 'do', label: 'Das versteckte Geschenk finden', art: 'q-gift' },
  intro: 'Ostern hat hier jemand ein Nest versteckt und nie wieder abgeholt. Inzwischen ist es ein Weihnachtsgeschenk. Es liegt unter einem der Steinköpfe, und die sehen alle gleich aus.',
  hint: 'Einen Moai nach dem anderen anheben. Zwei stehen wacklig: Wer die anhebt, steht eine Weile da und hält fest. Die Reisegruppe will Fotos, von allem und mit jedem.',
  texts: { success: 'Unter dem Kopf lag ein Nest: sechs Eier, bemalt, vom April. Und ein Zettel: „Frohe Ostern, Hildegard“. Es zählt als Weihnachtsgeschenk.', fail: 'Das Nest liegt bis nächstes Ostern.' },
  lines: { security: { talk: ['Parkaufsicht. Die Köpfe bleiben, wo sie sind.', 'Das ist Weltkulturerbe. Und Sie heben das an?'] },
    gast: { talk: ['Machen Sie mal ein Foto von uns? Nein, hochkant. Nein, quer.', 'Wir sind mit der Reisegruppe da. Die ist weg. Seit Dienstag.'] }, gaestin: { talk: ['Entschuldigung, wissen Sie, welcher Kopf der berühmte ist?', 'Stellen Sie sich mal daneben. Für die Größe.'] } },
  legend: {
    m: { art: art('moai'), name: 'Moai', kind: 'search', hits: 1, traps: 2, goal: true, ms: 2500, trapMs: 4500, tall: true, done: 'Hier liegt es!', empty: 'Nur Stein.', trap: 'Der Kopf kippt! Festhalten!' },
    f: fund(art('muetze'), 'Kiste Nikolausmützen', 'Größe XXXL. Lieferadresse: „Die Steinköpfe, alle“. Absender unleserlich.'),
  },
  gate: [3, 9],
  map: [
    '######################',
    '#....m......~.....m..#',
    '#...........~........#',
    '#..~~.....T..........#',
    '#.............m...~..#',
    '#......m..........~..#',
    '#....................#',
    '#..f.......~~....m...#',
    '#PP..................#',
    '#PP....T......m......#',
    '#....................#',
    '######################',
  ],
  varianten: [{
    id: 'reisegruppe', name: 'Reisegruppe', desc: 'Zwei Nachzügler einer Reisegruppe mit Kamera, die Parkaufsicht dreht eine Runde.',
    enemies: [
      { type: 'gast', at: [9, 3], dir: 0, look: [0, 90, 180] },
      { type: 'gaestin', at: [15, 8], dir: 180, look: [180, 270] },
      { type: 'security', at: [10, 6], dir: 0, patrol: [[10, 6, 2500], [19, 6, 2500], [19, 2, 2000]] },
    ],
  }, {
    id: 'sonnenuntergang', name: 'Sonnenuntergang', desc: 'Die Reisegruppe ist weg, dafür steht die Aufsicht mitten im Steinkreis und ein Urlauber torkelt von der Strandbar herüber.',
    enemies: [
      { type: 'security', at: [11, 5], dir: 0, look: [0, 90, 180, 270] },
      { type: 'urlauber', at: [4, 5], dir: 0, patrol: [[4, 5, 1500], [16, 10, 1500]] },
      { type: 'gaestin', at: [19, 3], dir: 180, look: [180, 90] },
    ],
  }],
});

// ---------- 9 · April · Michas PS3-Lager: Kette in drei Schritten ----------
tuer(9, { ruether: 'ramona' }, {
  name: 'Die Weihnachts-PS3', place: 'Bei Micha, PS3-Lager', theme: 'm04-ps3lager',
  objective: { type: 'do', label: 'Eine PS3 einpacken und unter den Baum legen', art: 'q-ps3' },
  intro: 'Beim Frühjahrsputz sind bei Micha 46 PS3 übrig geblieben. Eine davon soll Hildegard bekommen, ob sie will oder nicht. Micha darf es nicht merken: Er zählt nach.',
  hint: 'Drei Schritte: PS3 vom Stapel, am Packtisch einwickeln, unter den Baum. Micha zockt und schaut nur kurz auf, wenn ein Level lädt.',
  texts: { success: 'Unter dem Baum liegt ein Paket in PS3-Form. Micha zählt abends nach, kommt auf 45 und sagt: „Stimmt.“', fail: 'Hildegard bekommt wieder Socken.' },
  lines: { micha: { talk: ['Finger weg. Die sind sortiert. Nach Seriennummer.', 'Die gelbe LED heißt nicht kaputt. Die heißt Charakter.', 'Warte, ich zeig dir kurz alle 46.'] }, christian: { talk: ['Eine PS3 als Wallet. Hab ich schon mal gemacht. Frag nicht.', 'Was ist die wert? In Sats?'] } },
  things: { ps3: { art: 'q-ps3', label: 'PS3', slow: 0.85 }, paket: { art: 'q-gift', label: 'PS3, eingepackt', slow: 0.85 } },
  legend: {
    s: { art: fremd('m04-ostern', 'q-ps3turm'), name: 'PS3-Stapel', ms: 2000, gives: 'ps3', quiet: true, tall: true, say: 'Die unterste. Die vermisst er zuletzt.' },
    g: { art: 'q-schere', name: 'Packtisch', ms: 3500, needs: 'ps3', gives: 'paket', done: 'Eingewickelt.', say: 'Das Papier ist von 2019. Passt zur Konsole.' },
    b: { art: 'q-tanne-deko', name: 'Michas Baum', ms: 2000, needs: 'paket', goal: true, quiet: true, tall: true, done: 'Liegt drunter!', say: 'Statt Kugeln hängen Controller dran.' },
    f: fund('q-controller', 'Controller ohne Akku', '„Für Viktor“, steht drauf. Seit drei Weihnachten.'),
  },
  gate: [3, 9],
  map: [
    '######################',
    '#.s.....T......#...b.#',
    '#.......T......#.....#',
    '#....~.........D.....#',
    '#....~.....~...#.....#',
    '#..........~...#..~..#',
    '#..##..........###D###',
    '#..##.....T..........#',
    '#PP.......T....~...g.#',
    '#PP............~.....#',
    '#.......f............#',
    '######################',
  ],
  varianten: [{
    id: 'ladebildschirm', name: 'Ladebildschirm', desc: 'Micha sitzt im Nebenzimmer vor dem Fernseher und dreht sich nur um, wenn das Level lädt.',
    enemies: [
      { type: 'micha', at: [18, 3], dir: 180, takt: { a: 3000, b: 6000, dir: 0 } },
    ],
  }, {
    id: 'besuch', name: 'Besuch', desc: 'Christian ist da und will wissen, was die Geräte in Bitcoin wert sind. Micha läuft zwischen Fernseher und Lager hin und her.',
    enemies: [
      { type: 'micha', at: [17, 3], dir: 180, patrol: [[17, 3, 4000, 0], [12, 3, 2500, 180]] },
      { type: 'christian', at: [12, 9], dir: 0, look: [0, 270] },
    ],
  }],
});

// ---------- 10 · April · Viktors Wohnung: die Mief-Leiste ----------
const HAUFEN = offset => ({ art: fremd('m04-ostern', 'q-socken'), name: 'Sockenhaufen', ms: 2500, needs: 'duftbaum', goal: true, quiet: true, done: 'Tannenduft!', say: 'Einer pro Haufen. Statistisch reicht das nicht.',
  zone: { r: 1.9, meter: 0.13, offset, text: 'Mief!', color: '#8a9a3a' } });
tuer(10, { ruether: 'hildegard' }, {
  name: 'O Tannenduft', place: 'Viktors Wohnung', theme: 'm04-wohnung',
  meter: { label: 'Mief', decay: 0.06 },
  objective: { type: 'do', label: 'Drei Duftbäume aufhängen', art: art('duftbaum') },
  intro: 'Im April wurde bei Viktor gelüftet. Das hat bis Mai gehalten. Hildegard kommt Weihnachten zum Kaffee und schickt vorher jemanden mit einer Tüte Duftbäume, Sorte „Tanne“.',
  hint: 'Duftbäume liegen auf der Kommode, jeder trägt einen. An jeden Sockenhaufen gehört einer. In der Nähe eines Haufens steigt die Mief-Leiste: Voll heißt umgekippt. Nicht trödeln, zwischendurch durchatmen.',
  texts: { success: 'Drei Duftbäume hängen. Es riecht jetzt nach Tanne und nach Viktor, in dieser Reihenfolge. Hildegard bringt zum Kaffee einen vierten mit.', fail: 'Die Duftbäume liegen noch in der Tüte.', meter: 'Zu lange am Haufen gestanden. Die Luft wurde dick, dann wurde es dunkel. Viktor fächelt mit einer Socke.' },
  lines: { viktor: { talk: ['Duftbäume? Das ist Geruchszensur. Darüber reden wir jetzt.', 'Die Socken liegen da nach System.', 'Hier riecht nichts. Ich wohne hier, ich müsste es wissen.'] }, micha: { talk: ['Ich bin nur wegen der PS3 hier. Ich atme durch den Mund.'] } },
  things: { duftbaum: { art: art('duftbaum'), label: 'Duftbaum „Tanne“' } },
  legend: {
    d: { art: art('duftbaum'), name: 'Tüte Duftbäume', ms: 1200, gives: 'duftbaum', quiet: true, say: 'Zwölf Stück. Hildegard hat großzügig geschätzt.' },
    a: HAUFEN(0), b: HAUFEN(0), c: HAUFEN(0),
    f: fund(fremd('m04-ostern', 'q-deo'), 'Deo, ungeöffnet', 'Ein Geschenk vom letzten Jahr. Die Folie ist noch dran. Die Schleife auch.'),
  },
  gate: [3, 2],
  map: [
    '######################',
    '#PP.d.....#.......a..#',
    '#PP.......#..........#',
    '#.........D....~~....#',
    '#....~~...#..........#',
    '#.........#######D####',
    '###D#######..........#',
    '#.........#....~.....#',
    '#.b.......D....~...f.#',
    '#.....~...#........c.#',
    '#.........#..........#',
    '######################',
  ],
  varianten: [{
    id: 'zuhause', name: 'Viktor ist zu Hause', desc: 'Viktor läuft durch seine Zimmer und will jeden Duftbaum einzeln ausdiskutieren.',
    enemies: [
      { type: 'viktor', at: [14, 2], dir: 180, patrol: [[14, 2, 3000], [7, 3, 2500], [14, 9, 3000]] },
    ],
  }, {
    id: 'besuch', name: 'Micha ist auch da', desc: 'Viktor sitzt im hinteren Zimmer, Micha wartet im Flur auf eine PS3, die Viktor ihm seit Ostern schuldet.',
    enemies: [
      { type: 'viktor', at: [14, 8], dir: 0, look: [0, 90, 270] },
      { type: 'micha', at: [6, 7], dir: 270, look: [270, 0] },
    ],
  }],
});

// ---------- 11 · Mai · Jobcenter Worringen: Passierschein in vier Schritten ----------
tuer(11, { ruether: 'viktor' }, {
  name: 'Antrag auf Bescherung', place: 'Jobcenter Worringen', theme: 'm12-jobcenter',
  objective: { type: 'do', label: 'Den Antrag auf Bescherung abgeben', art: 'q-stempel' },
  intro: 'Bescherung gibt es dieses Jahr nur auf Antrag: Formular B-24, gestempelt, in dreifacher Ausfertigung, abzugeben bis Dienstschluss. Dienstschluss ist heute um zwölf.',
  hint: 'Vier Stationen in fester Folge: Formular holen, an Schalter 1 stempeln lassen, am Kopierer verdreifachen, in den Hausbriefkasten werfen. Wer in der Schlange jemanden streift, wird aufgehalten.',
  texts: { success: 'Antrag abgegeben, um 11:58 Uhr. Der Bescheid kommt im März: „Bescherung bewilligt, rückwirkend, in zwei Raten.“', fail: 'Kein Antrag, keine Bescherung. So steht es im Merkblatt.' },
  lines: { kunde: { talk: ['Ich war zuerst da. Ich bin seit Oktober zuerst da.', 'Nummer 412. Sie haben 587. Viel Glück.'] }, sekretaerin: { talk: ['Dafür bin ich nicht zuständig. Zimmer 3. Das ist zu.', 'Haben Sie das Formular B-24a? Nein? Das b reicht nicht.', 'Ich mach jetzt Mittag.'] }, security: { talk: ['Ohne Wartenummer kein Durchgang.'] } },
  things: { antrag: { art: 'q-zettel', label: 'Formular B-24' }, stempel: { art: 'q-stempel', label: 'Formular, gestempelt' }, kopie: { art: 'q-kopierer', label: 'Formular, dreifach' } },
  legend: {
    a: { art: 'q-aushang', name: 'Formularständer', ms: 1500, gives: 'antrag', quiet: true, say: 'B-24: Antrag auf Bescherung. Daneben B-25: Antrag auf den Antrag.' },
    b: { art: 'q-stempel', name: 'Schalter 1', ms: 3000, needs: 'antrag', gives: 'stempel', done: 'Gestempelt.', say: 'Der Stempel sagt „Eingang“. Ausgang kostet extra.' },
    c: { art: 'q-kopierer', name: 'Kopierer', ms: 3500, needs: 'stempel', gives: 'kopie', done: 'Dreifach.', say: 'Papierstau nach der zweiten Kopie. Wie jedes Jahr.' },
    d: { art: 'q-postfach', name: 'Hausbriefkasten', ms: 2000, needs: 'kopie', goal: true, quiet: true, done: 'Abgegeben!', say: 'Fristgerecht. Viktor verlangt eine Quittung.' },
    f: fund('q-infotafel', 'Wartenummern-Anzeige', '„Aktuell: 412. Ihre Nummer: 587. Geschätzte Wartezeit: bis Ostern.“'),
  },
  gate: [3, 9],
  map: [
    '######################',
    '#.a....T....#.....b..#',
    '#...........#........#',
    '#....~......D....~...#',
    '#....~......#........#',
    '#...........###D######',
    '#..TTT...............#',
    '#............~....c..#',
    '#PP..........~.......#',
    '#PP....~.............#',
    '#......~....f.....d..#',
    '######################',
  ],
  varianten: [{
    id: 'sprechzeit', name: 'Sprechzeit', desc: 'Zwei Wartende stehen in der Schlange, die Sachbearbeiterin läuft zwischen Schalter und Kopierer.',
    enemies: [
      { type: 'kunde', at: [9, 3], dir: 0, look: [0, 180] },
      { type: 'kunde', at: [16, 8], dir: 0, look: [0, 90] },
      { type: 'sekretaerin', at: [16, 2], dir: 180, patrol: [[16, 2, 3000], [15, 7, 3000]] },
    ],
  }, {
    id: 'mittag', name: 'Kurz vor der Mittagspause', desc: 'Die Sachbearbeiterin sitzt fest an Schalter 1 und schaut auf die Uhr. Dafür steht die Security im Flur.',
    enemies: [
      { type: 'sekretaerin', at: [16, 3], dir: 0, look: [0, 270, 180] },
      { type: 'security', at: [10, 8], dir: 0, patrol: [[10, 8, 2500], [19, 9, 2500]] },
      { type: 'kunde', at: [6, 2], dir: 180, look: [180, 90] },
    ],
  }],
});

// ---------- 12 · Mai · Dorfplatz Worringen: laute Arbeit, Glocke als Ablenkung ----------
tuer(12, { ruether: 'christian' }, {
  name: 'Der Maibaum bleibt', place: 'Dorfplatz Worringen', theme: 'm05-dorf',
  objective: { type: 'do', label: 'Die Lichterkette in den Maibaum hängen', art: art('lichterkette') },
  intro: 'Der Maibaum steht seit Mai, weil ihn keiner abbauen will. Christian findet: Ein Baum ist ein Baum. Eine Lichterkette, und Worringen hat den höchsten Weihnachtsbaum im Kölner Norden.',
  hint: 'Lichterkette aus dem Bollerwagen holen, dann am Maibaum hochwickeln. Das dauert und klappert: Die Junggesellen hören es. Vorher die Kirchenglocke läuten, dann laufen alle erst einmal dorthin.',
  texts: { success: 'Der Maibaum leuchtet. Die Junggesellen stehen davor und streiten, ob das noch Brauchtum ist. Christian nennt es „Plus 70 Prozent Baum“.', fail: 'Der Maibaum bleibt dunkel.' },
  lines: { 'm05-junggeselle': { talk: ['Finger weg vom Baum. Der gehört dem Verein. Seit Mai.', 'Weihnachtsbaum? Das ist ein Maibaum mit Winterpause.'] } },
  things: { kette: { art: art('lichterkette'), label: 'Lichterkette, 40 Meter' } },
  legend: {
    l: { art: fremd('m05-mai', 'q-bollerwagen'), name: 'Bollerwagen', ms: 1500, gives: 'kette', quiet: true, say: 'Zwischen den Kästen vom Vatertag. Die sind noch voll.' },
    m: { art: fremd('m05-mai', 'q-maibaum'), name: 'Maibaum', ms: 5000, needs: 'kette', goal: true, noise: 6, tall: true, done: 'Leuchtet!', say: 'Bis ganz oben. Der Kranz hängt da auch noch.' },
    g: laerm(fremd('m05-mai', 'q-glocke'), 'Kirchenglocke', 'BIMM! BAMM! Zehn vor irgendwas.', 'Wer läutet, hat Zeit gewonnen.', 22),
    f: fund('q-zettel', 'Aushang vom Junggesellenverein', '„Der Baum bleibt bis zum nächsten Mai. Dann wird er ersetzt. Durch denselben.“'),
  },
  gate: [3, 9],
  map: [
    '######################',
    '#.g.....~~...........#',
    '#....................#',
    '#....T.......~~......#',
    '#....................#',
    '#..~~..........m...T.#',
    '#..........~.........#',
    '#......T...~....~~...#',
    '#PP..................#',
    '#PP.....l........f...#',
    '#....................#',
    '######################',
  ],
  varianten: [{
    id: 'wache', name: 'Baumwache', desc: 'Zwei Junggesellen halten Wache, einer am Baum, einer auf Streife über den Platz.',
    enemies: [
      { type: 'm05-junggeselle', at: [17, 4], dir: 180, look: [180, 270, 90] },
      { type: 'm05-junggeselle', at: [8, 3], dir: 0, patrol: [[8, 3, 2500], [18, 2, 2500], [13, 8, 2500]] },
    ],
  }, {
    id: 'gluehwein', name: 'Glühwein am Baum', desc: 'Die Wache hat einen Topf mitgebracht. Zwei stehen am Baum und schauen in verschiedene Richtungen, ein Trinker dreht seine Kreise.',
    enemies: [
      { type: 'm05-junggeselle', at: [13, 5], dir: 180, look: [180, 90] },
      { type: 'm05-junggeselle', at: [17, 6], dir: 0, look: [0, 270] },
      { type: 'trinker', at: [18, 8], dir: 270, patrol: [[18, 8, 1000], [19, 2, 1000]] },
    ],
  }],
});
