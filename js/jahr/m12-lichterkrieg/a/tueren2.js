// Adventskalender Jahr 2, Türen 13 bis 24: Juni (Grillplatz der Rubberts) bis November (Hildegards Keller).
import { tuer } from './tuer.js';
import { art, fremd, fund, laerm } from './bau.js';

// ---------- 13 · Juni · Grillplatz der Rubberts: besetztes Gerät, Glocke räumt ----------
tuer(13, { ruether: 'micha' }, {
  name: 'Wintergrillen', place: 'Grillplatz der Rubberts', theme: 'm06-schanze',
  objective: { type: 'do', label: 'Eine Bratwurst auf den Grill legen', art: art('wurst') },
  intro: 'Vater Rubbert grillt auch im Dezember, und zwar Fisch. Er steht am Rost und geht nicht weg. Micha will eine einzige Bratwurst dazwischenlegen. Aus Prinzip.',
  hint: 'Bratwurst aus der Kühlbox holen. Solange Vater Rubbert am Grill steht, ist der besetzt: Die Essensglocke ruft ihn weg, oder man lockt ihn anders fort. Mutter Rubbert dreht ihre Runde.',
  texts: { success: 'Zwischen acht Makrelen liegt eine Bratwurst. Vater Rubbert bemerkt sie erst beim Wenden. „Die nehmen wir mit auf die Platte“, sagt er. Sie schmeckt nach Fisch.', fail: 'Auf dem Grill liegt nur Fisch.' },
  things: { wurst: { art: art('wurst'), label: 'Bratwurst' } },
  legend: {
    w: { art: fremd('m06-sommerfest', 'q-kuehlbox'), name: 'Kühlbox', ms: 1500, gives: 'wurst', quiet: true, say: 'Ganz unten, unter dem Fisch. Eine Packung, ungeöffnet, vom Sommerfest.' },
    g: { art: fremd('m06-sommerfest', 'q-grill'), name: 'Grill', ms: 3000, needs: 'wurst', goal: true, quiet: true, done: 'Liegt drauf!', say: 'Mittig. Wo es am heißesten ist.' },
    e: { art: fremd('m06-sommerfest', 'q-glocke'), name: 'Essensglocke', ms: 1500, clears: true, quiet: true, clearSay: 'Nachschlag? Ich komme!', done: 'BIMM BIMM!', say: 'Bei „Essen ist fertig“ rennt jeder Rubbert.' },
    f: fund('q-liege', 'Liege mit Handtuch', 'Reserviert. Im Dezember. Das Handtuch ist festgefroren.'),
  },
  gate: [3, 2],
  map: [
    '######################',
    '#PP.....~......T.....#',
    '#PP.....~............#',
    '#............~~....w.#',
    '#....T...............#',
    '#.........g......~...#',
    '#..~~............~...#',
    '#.............T......#',
    '#.e....~.............#',
    '#......~.....~~...f..#',
    '#....................#',
    '######################',
  ],
  varianten: [{
    id: 'rost', name: 'Am Rost', desc: 'Vater Rubbert steht am Grill und wendet. Mutter Rubbert läuft zwischen Kühlbox und Tisch.',
    enemies: [
      { type: 'vater-rubbert', at: [11, 5], dir: 0, blocker: true, look: [0, 90] },
      { type: 'mutter-rubbert', at: [17, 2], dir: 180, patrol: [[17, 2, 3000], [15, 8, 3000]] },
    ],
  }, {
    id: 'besuch', name: 'Besuch von nebenan', desc: 'Der Nachbar steht mit am Grill und beschwert sich über den Rauch. Mutter Rubbert sitzt an der Kühlbox.',
    enemies: [
      { type: 'vater-rubbert', at: [9, 5], dir: 180, blocker: true, look: [180, 270] },
      { type: 'm06-nachbar', at: [10, 7], dir: 270, look: [270, 0] },
      { type: 'mutter-rubbert', at: [17, 4], dir: 180, look: [180, 90] },
    ],
  }],
});

// ---------- 14 · Juni · Rütherschanze: Schneebälle als Ablenkung ----------
tuer(14, { ruether: null }, {
  name: 'Schneeballschlacht', place: 'Rütherschanze, Garten', theme: 'm06-abend',
  objective: { type: 'do', label: 'Beide Lichterketten einschalten', art: 'q-plug' },
  intro: 'Vom Sommerfest hängen noch die Lichterketten in den Stümpfen der Obstbäume. Zwei Stecker, und der Garten der Schanze leuchtet wieder. An beiden steht jemand, der reden will.',
  hint: 'Am Schneehaufen gibt es Schneebälle: Knopf „werfen“, dann ein Ziel antippen. Wo er landet, gehen alle in der Nähe nachsehen. Beide Stecker müssen rein.',
  texts: { success: 'Die Schanze leuchtet. Der Nachbar schreibt es ins Protokoll: „21:14 Uhr, Lichtbelästigung, festlich.“', fail: 'Die Schanze bleibt dunkel.' },
  lines: { 'm06-nachbar': { talk: ['Um zehn ist Nachtruhe. Auch für Lichterketten.', 'Der Schnee von Ihrem Dach liegt auf meiner Seite. Ich hab gemessen.'] } },
  things: { schneeball: { art: art('schneeball'), label: 'Schneeball', throw: { range: 5, r: 4, ms: 4000, text: 'Platsch!' } } },
  legend: {
    s: { art: art('schneemann'), name: 'Schneehaufen', ms: 800, gives: 'schneeball', quiet: true, say: 'Schön fest gedrückt.' },
    a: { art: 'q-plug', name: 'Stecker am Schuppen', ms: 2500, goal: true, quiet: true, done: 'Leuchtet!', say: 'Die Kette vom Sommerfest. Eine Birne ist noch von der Bierdusche.' },
    b: { art: 'q-plug', name: 'Stecker an der Terrasse', ms: 2500, goal: true, quiet: true, done: 'Leuchtet!', say: 'Klick. Die halbe Kette blinkt. Die andere Hälfte überlegt noch.' },
    f: fund(fremd('m06-sommerfest', 'q-fass'), 'Fass vom Sommerfest', 'Noch halb voll. Und gefroren. Christian nennt es „Bier am Stiel“.'),
  },
  gate: [3, 9],
  map: [
    '######################',
    '#....~........T...a..#',
    '#....~...............#',
    '#.b........~~........#',
    '#................T...#',
    '#....T...............#',
    '#..........s....~~...#',
    '#...~~...............#',
    '#PP..........T.......#',
    '#PP.....~.........f..#',
    '#.......~............#',
    '######################',
  ],
  varianten: [{
    id: 'abend', name: 'Früher Abend', desc: 'Der Nachbar steht am Schuppen, eine Tante an der Terrasse. Ein Dackel läuft dazwischen.',
    enemies: [
      { type: 'm06-nachbar', at: [16, 2], dir: 0, look: [0, 90] },
      { type: 'tante', at: [4, 4], dir: 270, look: [270, 0] },
      { type: 'dackel', at: [9, 8], dir: 0, patrol: [[9, 8, 2000], [15, 4, 2000]] },
    ],
  }, {
    id: 'nacht', name: 'Kurz vor zehn', desc: 'Der Nachbar patrouilliert mit der Taschenlampe den Zaun entlang. Die Tante hat sich einen Stuhl an den Schuppen gestellt.',
    enemies: [
      { type: 'm06-nachbar', at: [3, 5], dir: 0, patrol: [[3, 5, 2500], [3, 2, 2500], [9, 2, 2500]] },
      { type: 'tante', at: [19, 3], dir: 180, look: [180, 270] },
    ],
  }],
});

// ---------- 15 · Juli · Hüttenbergstraße: Schneekanonen im Takt, Schnee-Leiste ----------
const KANONE = offset => ({ art: art('schneekanone'), name: 'Schneekanone', n: 0, zone: { r: 1.8, a: 3500, b: 2500, offset, meter: 0.4, color: '#dde7ef' } });
tuer(15, { ruether: null }, {
  name: 'Die Rodelbahn', place: 'Hagen, Hüttenbergstraße', theme: 'm07-strasse',
  meter: { label: 'Eingeschneit', decay: 0.04 },
  objective: { type: 'reach', label: 'Oben an der Rodelbahn ankommen' },
  intro: 'Im Juli war die Hüttenbergstraße eine Wasserrutsche. Hildegard hat die Plane liegen lassen und vier Schneekanonen geliehen: Jetzt ist es eine Rodelbahn. Der Start ist oben, die Kanonen laufen schon.',
  hint: 'Vier Schneekanonen stehen in den Lücken der Hecken und pusten im Takt. Wer im weißen Kreis steht, solange sie laufen, schneit ein: Die Leiste oben zeigt es. Voll heißt Schneemann. Durch die Lücke nur, wenn die Kanone Pause macht, oder außen herum: Jede Hecke hat nur an einem Ende einen Durchschlupf, mal links, mal rechts. Das ist weit, und dort warten die Kinder.',
  texts: { success: 'Oben. Trocken, soweit man das im Dezember sagen kann. Hildegard gibt das Startsignal, und ganz Hagen rodelt die Straße hinunter. Eine Genehmigung gibt es wieder nicht.', fail: 'Die Rodelbahn startet ohne dich.', meter: 'Eingeschneit bis zur Mütze. Die Kinder der Straße setzen dir eine Möhre ins Gesicht und gehen weiter.' },
  lines: { 'm07-kid': { talk: ['Schneeball! Volltreffer!', 'Im Sommer Wasser, im Winter Schnee. Du kriegst immer was ab.'] } },
  legend: {
    1: KANONE(0), 2: KANONE(2000), 3: KANONE(4000), 4: KANONE(1000),
    f: fund(fremd('m07-splash', 'q-messlatte'), 'Messlatte vom Splash', '„Nass ab hier.“ Jemand hat ergänzt: „Kalt ab überall.“'),
  },
  gate: [3, 23],
  map: [
    '######################',
    '#,,,,,::..ZZ..::,,,,,#',
    '#,,,,,::..ZZ..::,,,,,#',
    '#,,T,,::......::,,T,,#',
    '#,,,,,::......::,,,,,#',
    '#,TTTTTTT.4.TTTTTTTTT#',
    '#,,,,,::......::,,,,,#',
    '#,,,,,::....~~::,,f,,#',
    '#,,T,,::......::,,T,,#',
    '#,,,,,::~~....::,,,,,#',
    '#TTTTTTTT.3.TTTTTTTT,#',
    '#,,,,,::......::,,,,,#',
    '#,,,,,::....~~::,,,,,#',
    '#,,T,,::......::,,T,,#',
    '#,,,,,::~~....::,,,,,#',
    '#,TTTTTTT.2.TTTTTTTTT#',
    '#,,,,,::......::,,,,,#',
    '#,,,,,::....~~::,,,,,#',
    '#,,T,,::......::,,T,,#',
    '#,,,,,::~~....::,,,,,#',
    '#TTTTTTTT.1.TTTTTTTT,#',
    '#,,,,,::......::,,,,,#',
    '#PP,,,::......::,,,,,#',
    '#PP,,,::......::,,,,,#',
    '######################',
  ],
  varianten: [{
    id: 'nachmittag', name: 'Nachmittag', desc: 'Zwei Kinder mit Schneebällen streifen zwischen den Hecken quer über die Straße.',
    enemies: [
      { type: 'm07-kid', at: [5, 17], dir: 0, patrol: [[5, 17, 2000], [15, 17, 2000]] },
      { type: 'm07-kid', at: [16, 12], dir: 180, patrol: [[16, 12, 2000], [4, 12, 2000]] },
    ],
  }, {
    id: 'flutlicht', name: 'Flutlicht', desc: 'Es ist dunkel geworden, die Kinder sind zu dritt, und der Nachbar von Nummer 12 steht oben am Start und zählt Dezibel.',
    enemies: [
      { type: 'm07-kid', at: [4, 18], dir: 0, patrol: [[4, 18, 2000], [17, 16, 2000]] },
      { type: 'm07-kid', at: [17, 13], dir: 180, patrol: [[17, 13, 2000], [4, 11, 2000]] },
      { type: 'm07-kid', at: [4, 7], dir: 0, patrol: [[4, 7, 2000], [16, 8, 2000]] },
      { type: 'm07-nachbar', at: [17, 3], dir: 180, look: [180, 90] },
    ],
  }],
});

// ---------- 16 · Juli · Hengsteysee: Tretboot auf dem Wasser ----------
tuer(16, { ruether: null }, {
  name: 'Lichterbojen', place: 'Hengsteysee', theme: 'm07-see',
  vehicle: { art: fremd('m07-splash', 'q-tretboot'), water: true, speed: 1.2, size: 46 },
  objective: { type: 'do', label: 'Drei Bojen zum Leuchten bringen', art: fremd('m07-splash', 'q-boje') },
  intro: 'Das Tretboot vom Sommer liegt noch am Steg, weil Stefan es nie zurückgebracht hat. Auf dem See schaukeln drei Bojen mit Lichterkette. Jemand muss hinfahren und sie einschalten, bevor es dunkel wird.',
  hint: 'Im Tretboot ist das Wasser befahrbar. Drei Bojen anfahren und einschalten. Die Schwäne überwintern hier und halten jeden an, der ihnen vor den Schnabel fährt.',
  texts: { success: 'Drei Lichter auf dem schwarzen See. Vom Ufer sieht es aus wie ein sehr kleiner, sehr nasser Weihnachtsbaum. Die Schwäne sind beleidigt.', fail: 'Der See bleibt dunkel.' },
  legend: {
    o: { art: fremd('m07-splash', 'q-boje'), name: 'Boje mit Lichterkette', ms: 1200, goal: true, quiet: true, done: 'Leuchtet!', say: 'Der Schalter ist unter Wasser. Natürlich.' },
    f: fund(fremd('m07-splash', 'q-entenhaus'), 'Entenhaus', 'Mit Adventskranz an der Tür. Vier Kerzen, alle nass.'),
  },
  gate: [4, 10],
  map: [
    '########################',
    '#WWWWWWWWWWWWWWWWWWWWWW#',
    '#WWWWoWWWWWWWWWWWWWoWWW#',
    '#WWWWWWWWWTTWWWWWWWWWWW#',
    '#WWWWWWWWWTTWWWWWWWWWWW#',
    '#WWWWWWWWWWWWWWWTWWWWWW#',
    '#WWWfWWWWWWWoWWWWWWWWWW#',
    '#WWWWWWWWWWWWWWWWWWWWWW#',
    '#+++++==WWWWWWWWWWWWWWW#',
    '#+PP+++WWWWWWTTWWWWWWWW#',
    '#+PP+++WWWWWWWWWWWWWWWW#',
    '########################',
  ],
  varianten: [{
    id: 'daemmerung', name: 'Dämmerung', desc: 'Zwei Schwäne ziehen ihre Bahnen zwischen den Bojen.',
    enemies: [
      { type: 'm07-schwan', at: [7, 4], dir: 0, patrol: [[7, 4, 1500], [7, 1, 1500]] },
      { type: 'm07-schwan', at: [15, 7], dir: 0, patrol: [[15, 7, 1500], [20, 4, 1500]] },
    ],
  }, {
    id: 'nebel', name: 'Nebel', desc: 'Das DLRG-Boot fährt Streife, weil im Dezember niemand auf den See gehört. Ein Schwan bewacht die mittlere Boje.',
    enemies: [
      { type: 'm07-dlrg-boot', at: [8, 5], dir: 0, patrol: [[8, 5, 2000], [20, 7, 2000], [18, 1, 2000]] },
      { type: 'm07-schwan', at: [13, 7], dir: 180, patrol: [[13, 7, 2000], [10, 7, 2000]] },
    ],
  }],
});

// ---------- 17 · August · Ibiza: der Animateur läuft hinterher ----------
tuer(17, { ruether: null }, {
  name: 'Feliz Navidad', place: 'Ibiza, Poolbar', theme: 'm12-ibiza',
  objective: { type: 'do', label: 'Drei Palmen mit Lichterketten umwickeln', art: art('lichterkette') },
  intro: 'Ibiza im Dezember: 17 Grad, der Pool ist leer, nur der Animateur ist noch da. Er hat seit Oktober niemanden mehr zur Polonaise gehabt. Drei Palmen brauchen Lichterketten, und er weiß immer, wo man steht.',
  hint: 'Der Animateur sieht nicht, er weiß: Er läuft dem nächsten Rüther einfach hinterher und holt ihn in die Polonaise. Danach lässt er kurz locker: In dieser Pause wickeln. Wer zu zweit kommt, kann ihn auch im Kreis um den Pool führen.',
  texts: { success: 'Drei Palmen blinken. Der Animateur steht darunter und singt „Feliz Navidad“, allein, mit Rassel. Man hört ihn bis zum Flughafen.', fail: 'Die Palmen bleiben dunkel. Die Polonaise läuft.' },
  legend: {
    a: { art: art('lichterkette'), name: 'Palme am Pool', ms: 3300, goal: true, quiet: true, done: 'Blinkt!', say: 'Dreimal rum. Die Kokosnuss ist jetzt eine Kugel.' },
    b: { art: art('lichterkette'), name: 'Palme an der Bar', ms: 3300, goal: true, quiet: true, done: 'Blinkt!', say: 'Der Barkeeper ist seit September weg. Der Eiswürfel auch.' },
    c: { art: art('lichterkette'), name: 'Palme am Strand', ms: 3300, goal: true, quiet: true, done: 'Blinkt!', say: 'Sand im Schuh. Im Dezember. Immerhin.' },
    f: fund('q-liege', 'Liege mit Handtuch', 'Reserviert seit August. Auf dem Handtuch steht „Rubbert“.'),
  },
  gate: [3, 9],
  map: [
    '######################',
    '#....T.......~....b..#',
    '#............~.......#',
    '#..a....WWWW.....T...#',
    '#.......WWWW.........#',
    '#...~...WWWW....~~...#',
    '#...~................#',
    '#..........T.....f...#',
    '#PP...~~.............#',
    '#PP............c..T..#',
    '#....................#',
    '######################',
  ],
  varianten: [{
    id: 'nebensaison', name: 'Nebensaison', desc: 'Ein Animateur, sehr motiviert. Ein letzter Urlauber torkelt um den leeren Pool.',
    enemies: [
      { type: 'm12-animateur', at: [18, 6], dir: 180, start: 4000 },
      { type: 'urlauber', at: [13, 6], dir: 0, patrol: [[13, 6, 1500], [6, 2, 1500]] },
    ],
  }, {
    id: 'silvestergala', name: 'Probe für die Silvestergala', desc: 'Der Animateur probt schon und legt sofort los. An der Bar sitzt ein Gast, der seit dem Sommer auf sein Getränk wartet, am Strand torkelt ein Urlauber.',
    enemies: [
      { type: 'm12-animateur', at: [10, 10], dir: 0, start: 1500 },
      { type: 'gast', at: [16, 2], dir: 0, look: [0, 90] },
      { type: 'urlauber', at: [12, 8], dir: 0, patrol: [[12, 8, 1500], [18, 10, 1500]] },
    ],
  }],
});

// ---------- 18 · September · Campingplatz Mosel: die Ofen-Uhr ----------
tuer(18, { ruether: 'hildegard' }, {
  name: 'Feuerzangenbowle', place: 'Campingplatz an der Mosel', theme: 'mosel', winter: true,
  oven: { ms: 80_000, add: 40_000 },
  objective: { type: 'do', label: 'Drei Becher Bowle an die Vorzelte bringen', art: art('bowle') },
  intro: 'Die Dauercamper bleiben auch im Winter. Hildegard hat ihnen eine Feuerzangenbowle versprochen, und der Zuckerhut brennt schon. Drei Vorzelte warten auf je einen Becher.',
  hint: 'Oben läuft die Uhr: Ist der Zuckerhut heruntergebrannt, ist die Bowle hin. Am Kessel nachlegen bringt Zeit. Becher gibt es am Kessel, jeder trägt einen. Der Platzwart pfeift auch im Dezember.',
  texts: { success: 'Drei Becher, drei Vorzelte, und der Platz riecht nach Rum und Zimt. Der Platzwart bekommt den Rest und vergisst, was er aufschreiben wollte.', fail: 'Die Dauercamper trinken wieder Tee.', burnt: 'Der Zuckerhut ist weg, die Bowle ist Karamell. Man könnte sie schneiden.' },
  things: { becher: { art: 'q-gluehwein', label: 'Becher Bowle', slow: 0.9 } },
  legend: {
    b: { art: art('bowle'), name: 'Kessel', ms: 1200, gives: 'becher', quiet: true, say: 'Vorsicht, heiß. Und brennt.' },
    z: { art: fremd('m09-mosel', 'q-kocher'), name: 'Zuckerhut nachlegen', ms: 2000, oven: true, cd: 8000, quiet: true, done: 'Brennt wieder.', say: 'Noch ein Schuss Rum. Für die Flamme.' },
    a: { art: fremd('m09-mosel', 'q-vorzelt'), name: 'Vorzelt Platz 12', ms: 2000, needs: 'becher', goal: true, quiet: true, done: 'Prost!', say: 'Die sitzen da seit 1994. Mit Heizlüfter.' },
    c: { art: fremd('m09-mosel', 'q-vorzelt'), name: 'Vorzelt Platz 31', ms: 2000, needs: 'becher', goal: true, quiet: true, done: 'Prost!', say: 'Lichterkette am Wohnwagen. Synchron zur Standheizung.' },
    d: { art: fremd('m09-mosel', 'q-vorzelt'), name: 'Vorzelt Platz 40', ms: 2000, needs: 'becher', goal: true, quiet: true, done: 'Prost!', say: 'Der Dackel bekommt Kinderpunsch.' },
    f: fund(fremd('m09-mosel', 'q-postkarten'), 'Postkartenständer', '„Frohes Fest von der Mosel.“ Das Foto ist vom September. Alle im T-Shirt.'),
  },
  gate: [3, 9],
  map: [
    '######################',
    '#..a....~.......c....#',
    '#.......~............#',
    '#....T........~~.....#',
    '#.........b.z........#',
    '#..~~................#',
    '#...........T....~...#',
    '#.....~..........~.d.#',
    '#PP...~..............#',
    '#PP........~~....f...#',
    '#....................#',
    '######################',
  ],
  varianten: [{
    id: 'nachmittag', name: 'Nachmittag', desc: 'Der Platzwart dreht seine Runde, ein Camper steht vor seinem Vorzelt und will reden.',
    enemies: [
      { type: 'platzwart', at: [6, 6], dir: 0, patrol: [[6, 6, 2500], [15, 6, 2500], [15, 9, 2500]] },
      { type: 'camper', at: [14, 2], dir: 180, look: [180, 90] },
    ],
  }, {
    id: 'abendruhe', name: 'Abendruhe ab 18 Uhr', desc: 'Der Platzwart steht am Kessel und prüft die Brandschutzordnung. Ein Dackel läuft frei.',
    enemies: [
      { type: 'platzwart', at: [10, 6], dir: 270, look: [270, 0, 180] },
      { type: 'dackel', at: [15, 3], dir: 0, patrol: [[15, 3, 2000], [18, 9, 2000], [9, 9, 2000]] },
    ],
  }],
});

// ---------- 19 · September · Weinberg: der Winzer nimmt alles ab ----------
tuer(19, { ruether: null }, {
  name: 'Eiswein', place: 'Weinberg an der Mosel', theme: 'm09-camp',
  objective: { type: 'bring', thing: 'trauben', n: 2, label: 'Zwei Kisten gefrorene Trauben holen', art: fremd('m09-mosel', 'q-trauben') },
  intro: 'Im September waren die Trauben reif. Der Winzer hat eine Reihe hängen lassen, für Eiswein, und bewacht sie seit dem ersten Frost. Hildegard möchte zwei Kisten. Für den Punsch.',
  hint: 'Jeder trägt eine Kiste zurück zum Start. Der Winzer kontrolliert jeden, den er sieht, und nimmt Trauben sofort ab: Dann hängen sie wieder am Stock. Er sieht weit, aber nur geradeaus.',
  texts: { success: 'Zwei Kisten Trauben, hart wie Murmeln. Hildegard kocht Punsch daraus. Der Winzer schmeckt es an Silvester heraus und sagt nichts.', fail: 'Die Trauben bleiben hängen. Für Eiswein, sagt der Winzer.' },
  lines: { 'm09-winzer': { take: ['Eiswein wird bei minus sieben gelesen. Von mir. Her damit.', 'Das sind 2027er. Die gehen nicht in den Punsch.'], help: ['Zeig mal die Taschen. Und die Mütze.'] } },
  things: { trauben: { art: fremd('m09-mosel', 'q-trauben'), label: 'Kiste Trauben', slow: 0.85 } },
  legend: {
    r: { art: fremd('m09-mosel', 'q-rebe'), name: 'Rebstock mit Eiswein-Trauben', ms: 2500, gives: 'trauben', quiet: true, tall: true, say: 'Gefroren. Die klackern in der Kiste.' },
    f: fund(fremd('m09-mosel', 'q-scheuche'), 'Vogelscheuche', 'Trägt Schal und Mütze. Und ein Schild: „Auch Rüthers sind gemeint.“'),
  },
  gate: [3, 9],
  map: [
    '######################',
    '#......~.....r....~..#',
    '#..TT..~..TT...TT.~..#',
    '#....................#',
    '#..TT.....TT...TT....#',
    '#......~.............#',
    '#..TT..~..TT...TT....#',
    '#..............r.....#',
    '#PP.TT....TT....~....#',
    '#PP..............f...#',
    '#....................#',
    '######################',
  ],
  varianten: [{
    id: 'frost', name: 'Erster Frost', desc: 'Der Winzer geht am Rand des Weinbergs auf und ab und schaut an beiden Enden lange die Zeilen entlang.',
    enemies: [
      { type: 'm09-winzer', at: [19, 3], dir: 180, patrol: [[19, 3, 4000, 180], [19, 10, 4000, 180]] },
    ],
  }, {
    id: 'lese', name: 'Lese bei Nacht', desc: 'Heute wird gelesen: Der Winzer steht am Rand und schaut die mittlere Zeile entlang, bis er sich wieder nach seinem Traktor umdreht. Ein Erntehelfer läuft die linke Zeile ab.',
    enemies: [
      { type: 'm09-winzer', at: [19, 5], dir: 180, takt: { a: 6000, b: 5000, dir: 0 } },
      { type: 'm09-leser', at: [6, 3], dir: 0, patrol: [[6, 3, 3000], [6, 10, 3000]] },
    ],
  }],
});

// ---------- 20 · Oktober · Hildegards Haus: knarzende Dielen, Hildegard schläft ----------
tuer(20, { ruether: 'christian', solo: true }, {
  name: 'Kursalarm unterm Baum', place: 'Hildegards Haus, 3:00 Uhr', theme: 'm10-haus', dark: true,
  wake: { step: 0.34, decay: 0.03, avoid: true },
  objective: { type: 'do', label: 'Den Kursalarm ausstellen und das Geschenk hinlegen', art: 'q-phone' },
  intro: 'Im Oktober hat Christians Kursalarm um drei Uhr das ganze Haus geweckt. Jetzt ist Heiligabend, drei Uhr, und der Alarm steht noch auf „laut“. Das Handy liegt neben Hildegards Sessel. Und wenn er schon da ist: Das Geschenk gehört unter den Baum.',
  hint: 'Hildegard schläft im Sessel. Jeder Tritt auf eine knarzende Diele füllt die Weck-Leiste: Voll heißt wach. Hinter jeder Tür liegt eine, an denen führt kein Weg vorbei: also nicht hin und her laufen und die Leiste abklingen lassen. Es ist dunkel, alle sehen nur halb so weit.',
  texts: { success: 'Alarm aus, Geschenk liegt. Um 3:07 Uhr steigt der Kurs um vier Prozent, und zum ersten Mal erfährt es Christian erst beim Frühstück.', fail: 'Der Alarm steht noch auf laut.', wake: 'Hildegard ist wach. „Junge! Weißt du, wie spät es ist?“ Es ist drei. Sie weiß es jetzt auch.' },
  lines: { viktor: { talk: ['Ich hab nur was am Kühlschrank geprüft. Und du?', 'Um drei Uhr nachts schleicht man nicht. Man diskutiert. Leise.'] }, micha: { talk: ['Pst. Ich bin im Endgegner. Bleib da stehen, du bringst Glück.'] } },
  legend: {
    h: { art: 'q-phone', name: 'Christians Handy', ms: 2500, goal: true, quiet: true, done: 'Stumm.', say: 'Alarm bei plus drei Prozent. Und bei minus drei. Und stündlich.' },
    g: { art: 'q-tanne-deko', name: 'Platz unter dem Baum', ms: 2500, goal: true, quiet: true, tall: true, done: 'Liegt.', say: 'Eine Seed-Phrase im Umschlag. Für Hildegard. Sie wird sie für ein Kreuzworträtsel halten.' },
    f: fund(fremd('m10-uptober', 'q-postit'), 'Post-it am Kühlschrank', '„Kursalarm aus!!! Mama“. Vom Oktober. Dreimal unterstrichen.'),
  },
  gate: [3, 9],
  map: [
    '######################',
    '#........#.....~...g.#',
    '#..~~....#.......kk..#',
    '#........Dk..........#',
    '#...kk...#.....~~....#',
    '####D#####...kkk.....#',
    '#...kk...####D########',
    '#........#...kkk.....#',
    '#PP..~...Dk..........#',
    '#PP..~...#..~....h...#',
    '#........#..~..kk..f.#',
    '######################',
  ],
  varianten: [{
    id: 'sessel', name: 'Im Sessel eingeschlafen', desc: 'Hildegard schläft im Sessel neben dem Handy. Micha zockt oben im Wohnzimmer und schaut nur auf, wenn ein Level lädt.',
    enemies: [
      { type: 'hildegard', at: [18, 9], dir: 180, sleeps: true },
      { type: 'micha', at: [16, 2], dir: 180, takt: { a: 3000, b: 6000, dir: 0 } },
    ],
  }, {
    id: 'kuehlschrank', name: 'Viktor am Kühlschrank', desc: 'Hildegard schläft im Sessel. Viktor wandert zwischen Küche und Flur, weil er nachts am besten denkt.',
    enemies: [
      { type: 'hildegard', at: [18, 9], dir: 180, sleeps: true },
      { type: 'viktor', at: [4, 2], dir: 0, patrol: [[4, 2, 3000], [7, 4, 2000], [11, 4, 3000]] },
    ],
  }],
});

// ---------- 21 · Oktober · Worringen: dunkel, die Kerze brennt herunter ----------
const KUERBIS = say => ({ art: fremd('m10-uptober', 'q-kuerbis'), name: 'Kürbis von Halloween', ms: 2500, goal: true, quiet: true, done: 'Mütze sitzt.', say });
tuer(21, { ruether: 'ramona' }, {
  name: 'Laterne, Laterne', place: 'Worringen, die Straße von Halloween', theme: 'm10-spuk',
  light: { ms: 40_000, r: 3.6, low: 1.3, move: true, label: 'Kerze' },
  objective: { type: 'do', label: 'Drei Kürbissen eine Nikolausmütze aufsetzen', art: fremd('m10-uptober', 'q-kuerbis') },
  intro: 'Die Kürbisse von Halloween stehen immer noch vor den Türen, weil in Worringen keiner als Erster abräumt. Ramona hat eine Lösung: Mütze drauf, dann ist es Weihnachtsdeko. Die Straßenlaternen sind seit November aus.',
  hint: 'Es ist dunkel bis auf den Kreis um die Kerze, und die brennt beim Gehen herunter. Auf den Fensterbänken stehen neue Kerzen. Drei Kürbisse, drei Mützen. Die Tante von Nummer 9 schläft nie.',
  texts: { success: 'Drei Kürbisse mit Mütze. Im Kerzenlicht sehen sie fast freundlich aus. Ramona verkauft die Idee im Januar als „Ganzjahresdeko“, drei zum Preis von fünf.', fail: 'Die Kürbisse bleiben Halloween.', lightOut: 'Die Kerze ist aus. Man sieht noch die eigene Hand.' },
  legend: {
    a: KUERBIS('Er grinst. Mit Mütze grinst er festlich.'), b: KUERBIS('Der ist innen schon weich. Die Mütze hält ihn zusammen.'), c: KUERBIS('Der größte. Braucht die Mütze von Viktor.'),
    e: { art: fremd('m11-blackout', 'q-kerzen'), name: 'Kerzen auf der Fensterbank', ms: 1200, quiet: true, light: 30_000, done: 'Neue Kerze.', say: 'Noch vom Blackout. Die hat keiner zurückverlangt.' },
    f: fund(fremd('m10-uptober', 'q-tonne'), 'Tonne mit Süßkram', 'Reste von Halloween. Ramona verschenkt sie zu Weihnachten. Nächstes Jahr.'),
  },
  gate: [3, 9],
  map: [
    '######################',
    '#....a....~.......b..#',
    '#.........~..........#',
    '#..##........##......#',
    '#..##...e....##...~..#',
    '#.................~..#',
    '#......~~......e.....#',
    '#..........##........#',
    '#PP........##....f...#',
    '#PP..~...........c...#',
    '#....~...............#',
    '######################',
  ],
  varianten: [{
    id: 'still', name: 'Stille Straße', desc: 'Eine Tante schaut aus der Haustür, Viktor geht mit einer Tüte Süßkram auf und ab.',
    enemies: [
      { type: 'tante', at: [8, 2], dir: 90, look: [90, 180, 0] },
      { type: 'viktor', at: [14, 6], dir: 0, patrol: [[14, 6, 2500], [14, 10, 2500], [8, 10, 2500]] },
    ],
  }, {
    id: 'geister', name: 'Ein Geist ist übrig', desc: 'Eines der Trollkids hat sein Kostüm nie ausgezogen und läuft jedem hinterher, der ein Licht trägt. Die Tante steht am mittleren Haus.',
    enemies: [
      { type: 'm10-trollkid', at: [19, 6], dir: 180, start: 8000 },
      { type: 'tante', at: [15, 5], dir: 180, look: [180, 90] },
    ],
  }],
});

// ---------- 22 · Oktober · Spukfestung Neuschwabenland: Eisplatten tragen nur einmal ----------
tuer(22, { ruether: null }, {
  name: 'Stille Nacht unter dem Eis', place: 'Spukfestung Neuschwabenland', theme: 'm12-spukfestung',
  objective: { type: 'reach', label: 'Den Baum auf der anderen Seite erreichen' },
  intro: 'In der Spukfestung brennt seit Halloween noch Licht. Hinter dem Schmelzwassersee steht ein Baum, den dort niemand aufgestellt haben will. Über den See führen nur Eisplatten.',
  hint: 'Jede Eisplatte trägt genau einmal: Wer sie verlässt, hinterlässt Wasser. Es gibt zwei Wege über den See. Die Pinguine tragen noch ihre Kostüme und halten jeden auf.',
  texts: { success: 'Am Baum hängen Kugeln aus Eis und eine einzelne Socke. Darunter liegt ein Zettel: „Frohes Fest. Wir sehen uns im Oktober.“ Keine Unterschrift.', fail: 'Der Baum bleibt drüben.' },
  legend: {
    b: { art: 'q-tanne-deko', name: 'Der Baum', n: 0, tall: true },
    f: fund(fremd('m10-uptober', 'q-kuerbis'), 'Kürbislaterne im Eis', 'Eingefroren mitten im Grinsen. Die Kerze brennt trotzdem.'),
  },
  gate: [3, 5],
  map: [
    '######################',
    '#.....~..WWWW.....~..#',
    '#........iiWW........#',
    '#..T.....WiiW.....T..#',
    '#PP......WWii......b.#',
    '#PP..~...WWWW...ZZZ..#',
    '#........WWii...ZZZ..#',
    '#..f.....WiiW........#',
    '#........iiWW.....T..#',
    '#.....~..WWWW....~...#',
    '#........WWWW........#',
    '######################',
  ],
  varianten: [{
    id: 'wache', name: 'Kostümierte Wache', desc: 'Ein Pinguin wacht vor dem See, einer dahinter.',
    enemies: [
      { type: 'pinguin', at: [6, 7], dir: 270, patrol: [[6, 7, 2500], [6, 2, 2500]] },
      { type: 'pinguin', at: [14, 2], dir: 90, patrol: [[14, 2, 2500], [14, 9, 2500]] },
    ],
  }, {
    id: 'drohne', name: 'Drohne über dem See', desc: 'Eine Tachionen-Drohne fliegt den See ab, ein Pinguin steht drüben am Baum.',
    enemies: [
      { type: 'drohne', at: [7, 3], dir: 90, patrol: [[7, 3, 1500], [7, 9, 1500]] },
      { type: 'pinguin', at: [18, 2], dir: 180, look: [180, 90] },
    ],
  }],
});

// ---------- 23 · November · Umspannwerk: Regler auf Sollwert ----------
const REGLER = (name, say) => ({ art: fremd('m11-blackout', 'q-regler'), name, ms: 5000, goal: true, quiet: true, hold: { over: 2600, noise: 9, text: 'ÜBERLAST!' }, done: 'Auf Sollwert!', say });
tuer(23, { ruether: 'micha' }, {
  name: 'Sollwert Weihnachten', place: 'Umspannwerk Hagen, nachts', theme: 'm11-werk', dark: true,
  objective: { type: 'do', label: 'Zwei Regler auf Sollwert drehen', art: fremd('m11-blackout', 'q-regler') },
  intro: 'Seit die Rubberts schmücken, ist das Netz in Hagen wieder am Limit. Zwei Regler im Umspannwerk müssen ein Stück höher, sonst ist an Heiligabend um 18 Uhr Schluss. Micha kennt die Anlage noch vom November.',
  hint: 'Am Regler stehen bleiben, bis die Nadel im grünen Feld ist, dann sofort loslassen. Zu lange gedreht heißt Überlast: Es knallt, und die Wache kommt. Es ist Nacht: Die Wache sieht nur so weit, wie ihre Taschenlampe reicht. Zwei Regler, beide müssen stehen.',
  texts: { success: 'Beide Nadeln stehen im Grünen. Hagen hält durch bis Neujahr, einschließlich zwölftausend Lämpchen in der Hüttenbergstraße. Micha lädt bei der Gelegenheit sein Handy.', fail: 'Die Regler stehen zu tief. Um 18 Uhr wird es dunkel.' },
  legend: {
    a: REGLER('Regler Nord', 'Ein Strich über normal. Das ist der Rubbert-Zuschlag.'), b: REGLER('Regler Süd', 'Im November waren es drei. Man wird bescheiden.'),
    f: fund(fremd('m11-blackout', 'q-stoertafel'), 'Störungstafel', '„Störung 0412: Hüttenbergstraße, Vorgarten. Ursache: Rentier.“'),
  },
  gate: [3, 9],
  map: [
    '######################',
    '#....T....~......a...#',
    '#....T....~..........#',
    '#.............TT.....#',
    '#..~~................#',
    '#........##......~...#',
    '#........##......~...#',
    '#...T................#',
    '#PP.T.....~~.....T...#',
    '#PP...............b..#',
    '#............f.......#',
    '######################',
  ],
  varianten: [{
    id: 'nachtschicht', name: 'Nachtschicht', desc: 'Ein Wachmann läuft mit der Taschenlampe im Kreis um die Trafos.',
    enemies: [
      { type: 'm11-wache', at: [12, 2], dir: 0, patrol: [[12, 2, 2500], [19, 4, 2500], [13, 9, 2500], [7, 5, 2500]] },
    ],
  }, {
    id: 'hund', name: 'Mit Hund', desc: 'Der Wachmann steht am Tor und lässt den Hund laufen. Der Hund bellt alles an, auch Regler.',
    enemies: [
      { type: 'm11-wache', at: [8, 10], dir: 0, look: [0, 270] },
      { type: 'm11-hund', at: [13, 6], dir: 0, patrol: [[13, 6, 2000], [19, 6, 2000], [12, 2, 2000]] },
    ],
  }],
});

// ---------- 24 · November · Hildegards Keller: alle drei gleichzeitig, Hildegard zieht Stecker ----------
const STRANG = (name, say) => ({ art: 'q-plug', name, ms: 2500, goal: true, quiet: true, done: 'Steckt!', say });
tuer(24, { ruether: 'christian' }, {
  name: 'Der Stern', place: 'Hildegards Keller, Christians Farm', theme: 'm11-keller',
  objective: { type: 'do', label: 'Alle drei Stränge gleichzeitig einstecken', art: art('stern') },
  intro: 'Oben auf Hildegards Baum sitzt ein Stern mit dreihundert Watt, ein Geschenk von Christian. Er leuchtet nur, wenn im Keller alle drei Stränge der Farm gleichzeitig laufen. Hildegard hat seit dem Blackout eine klare Meinung zu Steckern im Keller.',
  hint: 'Drei Stecker, und alle drei müssen gleichzeitig stecken. Hildegard dreht ihre Runde durch den Keller und zieht jeden heraus, an dem sie vorbeikommt. Die Reihenfolge entscheidet.',
  texts: { success: 'Drei Stränge laufen, und oben geht der Stern an. Er ist heller als alles bei den Rubberts. Hildegard steht davor und sagt lange nichts. Dann: „Junge. Der bleibt an.“ Die Farm macht nebenbei 0,00004 Bitcoin.', fail: 'Der Stern bleibt dunkel.' },
  lines: { hildegard: { reset: ['Stecker raus! Hier unten leuchtet mir nichts mehr.', 'Einmal Blackout reicht mir fürs Leben.', 'Junge, was hab ich über den Keller gesagt?'], talk: ['Junge, komm mal her! Was summt hier schon wieder?', 'Im November saßen wir hier bei Kerzen. Deinetwegen.'] }, micha: { talk: ['Ich such nur ein Netzteil. Für die PS3. Hilf mal suchen.'] } },
  legend: {
    a: STRANG('Strang 1', 'Sechzehn Rigs. Sie nennt es „das Gebläse“.'), b: STRANG('Strang 2', 'Der hier heizt nebenbei die Waschküche.'), c: STRANG('Strang 3', 'Plus 70 Prozent Hashrate. Für einen Stern.'),
    s: { art: art('stern'), name: 'Karton vom Stern', ms: 2000, quiet: true, done: 'Angesehen.', say: '„Stern XXL, 300 Watt. Nicht für den Hausgebrauch.“ Christian hat „Hausgebrauch“ durchgestrichen.' },
  },
  gate: [3, 9],
  map: [
    '######################',
    '#.a....T.....T.....b.#',
    '#......T.....T.......#',
    '#....................#',
    '#..~~......~.........#',
    '#..........~.....~~..#',
    '#......T.............#',
    '#......T......T......#',
    '#PP...........T...s..#',
    '#PP..~...............#',
    '#....~.....c.........#',
    '######################',
  ],
  varianten: [{
    id: 'runde', name: 'Hildegards Runde', desc: 'Hildegard geht den Keller ab: Waschküche, Vorratsregal, zurück. An jedem Stecker, an dem sie vorbeikommt, bleibt sie stehen.',
    enemies: [
      { type: 'hildegard', at: [3, 2], dir: 0, resets: true, patrol: [[3, 2, 4000], [18, 2, 4000], [12, 9, 4000]] },
    ],
  }, {
    id: 'netzteil', name: 'Micha sucht ein Netzteil', desc: 'Hildegard läuft nur zwischen den beiden oberen Steckern hin und her. Dafür kramt Micha mitten im Keller in einer Kiste.',
    enemies: [
      { type: 'hildegard', at: [3, 2], dir: 0, resets: true, patrol: [[3, 2, 5000], [18, 2, 5000]] },
      { type: 'micha', at: [9, 7], dir: 90, look: [90, 0, 180] },
    ],
  }],
});
