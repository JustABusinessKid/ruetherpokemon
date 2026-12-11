// v18: die zwei großen Weihnachtsmissionen (Datenform: docs/superpowers/specs/2026-12-10-v18-missions-authoring.md)
//
// Kartenbau für den fliehenden Viktor (stillenacht), damit es beim Ändern so bleibt:
// - Er nimmt jeden Schritt das Nachbarfeld, das am weitesten von den Verfolgern weg ist, und schaut nie zwei Schritte voraus.
//   Jede Ecke ohne Ausgang ist deshalb eine Falle, in der ihn zwei Rüther ohne jeden Plan stellen.
// - Zimmer haben genau zwei Türen in schräg gegenüberliegenden Ecken (oder eine in jeder Ecke): Wer zur einen hereinkommt,
//   treibt ihn zur anderen hinaus. Der Flur ist zwei breit und hat an jedem Ende oben und unten eine Tür.
// - Verbindungen sind einzelne Kacheln (Tür oder Durchgang), nie ein Gang von einer Kachel Breite mit totem Ende: Dort käme er
//   an den Rüthern nicht mehr vorbei ins Ziel. Der Balkon ist ein Gang, aber er verbindet zwei Zimmer.
// - Kommoden, Telefon, Kübel und Fenster sitzen in der Wand bzw. Hecke, nie im Raum (keine neuen Ecken).
// - Jede Karte hat genau drei Rundläufe. Drei Stück Seife (oder Türen) machen daraus eine Sackgasse.

// ---------- Heiligabend bei Hildegard ----------
// Hildegard nimmt Geschenke ab (confiscate) und spannt auch ein, wer mit leeren Händen in ihrer Runde steht (always): Tischdecken.
// Alle anderen (Viktor, Tanten, Christian, Micha) quatschen jeden fest.
const HILDE = { type: 'hildegard', confiscate: true, always: true, talks: 6000 };

const heiligabend = {
  id: 'heiligabend', name: 'Heiligabend bei Hildegard', place: 'Bei Hildegard, kurz vor der Bescherung', theme: 'haus',
  timeMs: null, nofight: true, finish: 'goal', padArt: 'q-auto', oven: { ms: 150_000, add: 30_000 },
  objective: { type: 'do', min: 3, label: 'Geschenke unter den Baum', art: 'q-gift' },
  intro: 'Heiligabend, kurz vor der Bescherung, und die Geschenke der Rüthers liegen noch im Kofferraum. Hildegard pendelt zwischen Küche, Esszimmer und Wohnzimmer und hat alles im Blick, vor allem den Ofen. Tragt mindestens drei Geschenke ungesehen unter den Baum, bevor das Essen fertig ist.',
  hint: 'Jeder trägt ein Geschenk. Wen Hildegard erwischt, der hilft 6 s beim Tischdecken, und ein Geschenk ist er los. Der Ofen ist die Uhr: Runterdrehen bringt 30 s und geht nur alle 45 s, und die Küche liegt mitten in ihrer Runde.',
  texts: {
    success: 'Drei Geschenke liegen unter dem Baum, und keiner hat etwas gesehen. Hildegard läutet das Glöckchen, die Familie setzt sich an den Tisch, und in der Mitte dampft ein großer Teller goldbrauner Dinonuggets. „Die esst ihr doch so gern.“ Frohe Weihnachten.',
    fail: 'Unter dem Baum liegt zu wenig. Hildegard fragt in die Runde, wer dieses Jahr wieder nichts besorgt hat.',
    burnt: 'Es riecht verbrannt. Hildegard reißt den Ofen auf: Die Dinonuggets sind schwarz wie Grillkohle. Die Bescherung wird verschoben, es gibt Butterbrot, und alle helfen beim Lüften.',
  },
  legend: {
    a: { art: 'q-gift', name: 'Kofferraum', ms: 1200, gives: 'geschenk', quiet: true, say: 'Eins nach dem anderen.' },
    b: { art: 'q-tanne-deko', name: 'Weihnachtsbaum', ms: 1500, needs: 'geschenk', goal: true, n: 3, tall: true, quiet: true, done: 'Liegt unterm Baum.' },
    o: { art: 'q-oven', name: 'Ofen', ms: 3000, oven: true, cd: 45_000, done: 'Runtergedreht. Die Dinonuggets bleiben noch etwas blass.', say: 'Auf 120 Grad. Merkt sie nie.' },
  },
  things: { geschenk: { art: 'q-gift', label: 'Geschenk', slow: 0.6 } },
  layouts: [
    {
      // Oben Küche (Ofen), Esszimmer, Wohnzimmer (Baum); darunter Hauswirtschaftsraum, Flur, Garderobe; unten die Einfahrt, rechts der Weg
      // ums Haus zur Terrassentür. Vier Wege zum Baum: Flur und Garderobe, Flur und Esszimmer, Seitentür und Küche, außen herum.
      id: 'vorderhaus', name: 'Vorderhaus', gate: [2, 14], outdoor: [[0, 14, 35, 18], [20, 13, 35, 13], [33, 0, 35, 12]],
      map: [
        '####################################',
        '#...o...#..........#............#T.#',
        '#.......#..~~~~~~..#......b.....#..#',
        '#.......D..~~~~~~..D............#..#',
        '#....~..#..........#............D.~#',
        '#.......#..........#....~.~.....#..#',
        '#.......#....~.....#............#..#',
        '###D######D#########...........~#.T#',
        '#....#........#....#............#..#',
        '#....#........#....D............#..#',
        '#....D........D....#..~.........#~.#',
        '#..~.#...~....#..~.#............#..#',
        '#....#........#....##############..#',
        '##D#####DD##########T..............#',
        '#T.................................#',
        '#...~....PP....~........~......~...#',
        '#........PPa.......................#',
        '#T............T.........T.........T#',
        '####################################',
      ],
      variants: [
        {
          id: 'ruhe', name: 'Ruhe vor dem Sturm', desc: 'Noch ist keiner da außer Hildegard. Und Viktor: Der sitzt seit dem Mittag auf dem Sofa vor dem Baum und will über die Mehrwertsteuer auf Geschenkpapier reden. Um den macht jeder einen Bogen, am besten hinter dem Baum entlang.',
          enemies: [
            { ...HILDE, at: [3, 3], dir: 270, patrol: [[3, 3, 3000, 270], [13, 5, 1500, 0], [24, 3, 3500, 0], [13, 5, 1000, 180]] },
            { type: 'viktor', at: [25, 5], dir: 270, look: [270, 90] },
          ],
        },
        {
          id: 'verwandtschaft', name: 'Verwandtschaft ist da', desc: 'Die Tanten sind zu früh und stehen im Flur. Wer an ihnen vorbei will, erfährt alles über Onkel Herberts Hüfte. Tante Gisela raucht heimlich am Weg ums Haus. Bleibt die Seitentür, und die führt durch die Küche.',
          enemies: [
            { ...HILDE, at: [3, 3], dir: 270, patrol: [[3, 3, 3000, 270], [13, 5, 1500, 0], [24, 3, 3500, 0], [13, 5, 1000, 180]] },
            { type: 'tante', at: [11, 9], dir: 180, look: [180, 90, 0] },
            { type: 'tante', at: [12, 11], dir: 0, patrol: [[12, 11, 1500, 180], [16, 10, 1500, 0], [17, 9, 1500, 0]] },
            { type: 'tante', at: [33, 8], dir: 90, look: [90, 180, 270, 180] },
          ],
        },
        {
          id: 'stromausfall', name: 'Stromausfall', desc: 'Michas Lichterkette mit 4.000 Lämpchen hat die Sicherung rausgehauen. Alle sehen nur halb so weit, dafür laufen jetzt alle durchs Haus und suchen irgendwas: Micha den Sicherungskasten, Viktor die Fernbedienung, Christian draußen die Schuld bei den Nachbarn.',
          over: { dark: true },
          enemies: [
            { ...HILDE, at: [3, 3], dir: 270, patrol: [[3, 3, 3000, 270], [13, 5, 1500, 0], [24, 3, 3500, 0], [13, 5, 1000, 180]] },
            { type: 'viktor', at: [22, 8], dir: 0, patrol: [[22, 8, 2000, 0], [29, 9, 2000, 270], [29, 4, 1500, 180], [22, 6, 1000, 90]] },
            { type: 'tante', at: [7, 9], dir: 90, patrol: [[7, 9, 1500, 90], [12, 11, 1500, 0], [16, 10, 2000, 0]] },
            { type: 'christian', at: [33, 9], dir: 90, look: [90, 180, 270, 180] },
            { type: 'micha', at: [2, 10], dir: 0, look: [0, 90, 270] },
          ],
        },
      ],
    },
    {
      // Unten links die Garage mit dem Auto, dazwischen der verschneite Garten (Schneemänner und Hecken als Deckung), oben das Haus:
      // Küche (Ofen), Wohnzimmer (Baum), Wintergarten (gedeckter Tisch). Drei Türen: Küchentür, Terrassentür, Wintergarten.
      id: 'gartenseite', name: 'Gartenseite', gate: [5, 21], outdoor: [[7, 8, 35, 23], [0, 8, 6, 16]],
      map: [
        '####################################',
        '#...o...#..............#...........#',
        '#.......#......b.......#...~~~~....#',
        '#.......#..........~...#...~~~~....#',
        '#....~..D..........~...D...........#',
        '#.......#..........~...#...........#',
        '#.......#..............#...........#',
        '####D##########DD############D######',
        '#..................................#',
        '#........~................~........#',
        '#..................................#',
        '#..TTTT..........~.......TTTTT.....#',
        '#..........~..................~....#',
        '#.................TTTT.............#',
        '#......~...................~.......#',
        '#..........TTT..........~.......T..#',
        '#..................~...............#',
        '#######.......................TTT..#',
        '#.....#....~........TT.............#',
        '#.PP..#.............TT......~......#',
        '#.PPa.D.......~....................#',
        '#.....#..................~.......T.#',
        '#.....#............................#',
        '####################################',
      ],
      variants: [
        {
          id: 'ruhe-garten', name: 'Ruhe vor dem Sturm', desc: 'Der Garten liegt still im Schnee. Drinnen dreht Hildegard ihre Runde von der Küche bis in den Wintergarten, und Viktor liegt quer auf dem Sofa und bewacht den Baum, ohne es zu wissen. Links am Baum vorbei sieht er euch nicht.',
          enemies: [
            { ...HILDE, at: [4, 3], dir: 270, patrol: [[4, 3, 3000, 270], [12, 4, 1500, 0], [28, 4, 2500, 90], [12, 5, 1000, 180]] },
            { type: 'viktor', at: [19, 4], dir: 180, look: [180, 0] },
          ],
        },
        {
          id: 'verwandtschaft-garten', name: 'Verwandtschaft ist da', desc: 'Die Tanten sind „nur kurz frische Luft schnappen“: Eine läuft die Terrasse ab, die andere bewundert den Schneemann mitten im Garten. Hinter Hecken und Schneemännern kommt man vorbei, auf dem freien Rasen nicht.',
          enemies: [
            { ...HILDE, at: [4, 3], dir: 270, patrol: [[4, 3, 3000, 270], [12, 4, 1500, 0], [28, 4, 2500, 90], [12, 5, 1000, 180]] },
            { type: 'tante', at: [8, 8], dir: 90, patrol: [[8, 8, 2500, 90], [26, 8, 2500, 90]] },
            { type: 'tante', at: [17, 12], dir: 90, look: [90, 180, 0] },
          ],
        },
        {
          id: 'stromausfall-garten', name: 'Stromausfall', desc: 'Michas Lichterkette hat die Sicherung rausgehauen, das ganze Haus ist dunkel. Alle sehen nur halb so weit. Christian leuchtet mit dem Handy den Garten ab, Micha sucht an der Küchentür den Sicherungskasten, und eine Tante hält auf der Terrasse Ausschau nach dem Elektriker.',
          over: { dark: true },
          enemies: [
            { ...HILDE, at: [4, 3], dir: 270, patrol: [[4, 3, 3000, 270], [12, 4, 1500, 0], [28, 4, 2500, 90], [12, 5, 1000, 180]] },
            { type: 'viktor', at: [19, 4], dir: 180, look: [180, 0] },
            { type: 'tante', at: [12, 8], dir: 90, patrol: [[12, 8, 2500, 90], [30, 8, 2500, 90]] },
            { type: 'christian', at: [10, 10], dir: 0, patrol: [[10, 10, 1500, 90], [28, 10, 1500, 90], [28, 20, 1500, 180], [12, 21, 1500, 270]] },
            { type: 'micha', at: [4, 9], dir: 90, look: [90, 0, 180] },
          ],
        },
      ],
    },
  ],
};

// ---------- Stille Nacht, stinkende Nacht ----------
const SCHLUESSEL = { schluessel: { art: 'q-key', label: 'Schlüssel' } };
const KOMMODE = {
  kind: 'search', art: 'q-kiste', name: 'Kommode', ms: 2500, hits: 1, traps: 2, trapMs: 4000, gives: 'schluessel', quiet: true,
  done: 'Der Schlüssel zur Abstellkammer!', empty: 'Nur einzelne Socken.', trap: 'Hildegards Fotoalbum. „Guck mal, da warst du drei!“',
};
const KUEBEL = {
  kind: 'search', art: 'q-kiste', name: 'Blumenkübel', ms: 2500, hits: 1, traps: 1, trapMs: 4000, gives: 'schluessel', quiet: true,
  done: 'Der Schlüssel vom Verschlag!', empty: 'Nur gefrorene Erde.', trap: 'Ein Igel im Winterschlaf. Ganz leise wieder zudecken.',
};
const TELEFON = {
  art: 'q-phone', name: 'Haustelefon', ms: 3000, clears: true, quiet: true,
  done: '„Hildegard? Gibt es schon Kuchen?“', say: 'Kuchen ist das einzige, was bei Tante Gisela wirkt.', clearSay: 'KUCHEN? Ich komme!',
};
const FENSTER = {
  art: 'q-schuessel', name: 'Küchenfenster', ms: 3000, clears: true, quiet: true,
  done: '„Hildegard! Ist der Kuchen fertig?“', say: 'Hildegard ruft zum Kuchen. Das hört man bis Worringen.', clearSay: 'KUCHEN? Ich komme!',
};

const stillenacht = {
  id: 'stillenacht', name: 'Stille Nacht, stinkende Nacht', place: 'Bei Hildegard, erster Weihnachtstag', theme: 'haus',
  timeMs: 300_000, nofight: true, finish: 'goal', soap: 3, closable: true,
  // speed 3.6: schneller als die Rüther (3,0), Hinterherlaufen holt ihn nicht ein; gestellt wird er nur, wo er nicht mehr weiterkann.
  // fear 9: Er läuft früh los. Giftgas nur ab und zu (alle 20–30 s).
  // panic 1.2: gestellt ist er erst, wenn neben ihm kein Feld mehr frei ist, das nicht direkt an einem Rüther liegt (Ecke, Sackgasse, Zange).
  flee: { speed: 3.6, fear: 9, panic: 1.2, gas: { every: [20_000, 30_000], ms: 6000, len: 3 } },
  objective: { type: 'flee', label: 'Viktor unter die Dusche', art: 'q-soap' },
  intro: 'Erster Weihnachtstag, um drei kommt die Verwandtschaft, und Viktor hat seit dem Campingplatz an der Mosel nicht geduscht. Freiwillig geht er nicht, er hat Argumente. Treibt ihn ins Bad und macht die Tür hinter ihm zu, bevor es klingelt.',
  hint: 'Viktor weicht immer dorthin aus, wo keiner von euch ist, und läuft im Kreis, solange es einen Kreis gibt. Seife und geschlossene Türen sind für ihn Wände: Macht aus dem Rundlauf eine Sackgasse und kommt dann zu zweit. Wer allein vor ihm steht, wird in eine Diskussion verwickelt.',
  texts: {
    success: 'Die Tür ist zu, das Wasser läuft, aus dem Schlüsselloch quillt Dampf. Viktor singt „Stille Nacht“, die Familie jubelt, und Hildegard reißt trotzdem alle Fenster auf.',
    fail: 'Viktor riecht weiter nach Campingplatz.',
    time: 'Es klingelt. Die Verwandtschaft ist da, Viktor auch. Kaffeetrinken bei offenen Fenstern, alle im Mantel, die Sahne flockt. Tante Gisela fragt, ob hier etwas angebrannt ist.',
    half: 'Stefan war schneller und hat Viktor zum Kieser mitgenommen. Dort gibt es immerhin Duschen. Ob er sie benutzt, weiß nur Stefan, und der redet gerade über Bulletproof Coffee.',
  },
  things: SCHLUESSEL,
  layouts: [
    {
      // Flur (y 9–10) mit je zwei Türen an beiden Enden. Rundläufe: Kinderzimmer – Balkon – Viktors Zimmer; Gästezimmer – Nähzimmer;
      // Arbeitszimmer – Bügelzimmer. Schlafzimmer, Abstellkammer und Treppenhaus sind Sackgassen. Das Bad liegt mitten am Flur.
      id: 'obergeschoss', name: 'Obergeschoss', gate: [25, 7], outdoor: [[8, 1, 28, 2]],
      map: [
        '####################################',
        '########......~.........~....#######',
        '########.....................#######',
        '########D###################D#######',
        '#........#.......#...#.....#.......#',
        '#..~.....#..~~...#...#.PP..#....~..#',
        '#........#..~~...#...#.PP..#.......#',
        '#.....~..#.......#...#.....#..~....#',
        '#........#.......#...#.....#.......#',
        '#D###########D#####D####.#########D#',
        '#..................................#',
        '#..................................#',
        '#D#############D###D###D##########D#',
        '#.......#.......#ZZZZZ#......#.....#',
        '#...~~..#..~....#ZZZZZ#..~~..#..~..#',
        '#...~~..#.......#ZZZZZ#..~~..#.....#',
        '#.......#....~..#ZZZZZ#......#.....#',
        '#..~....#.......#ZZZZZ#...~..#..~..#',
        '#.......#.......#ZZZZZ#......#.....#',
        '#...............#ZZZZZ#............#',
        '####################################',
      ],
      variants: [
        {
          id: 'besetzt', name: 'Besetzt', desc: 'Tante Gisela ist im Bad und pudert sich die Nase, seit einer halben Stunde. Solange sie drin ist, geht Viktor nicht rein. Vom Haustelefon im Kinderzimmer aus ruft Hildegard zum Kuchen.',
          over: { legend: { p: TELEFON } },
          patch: [[4, 3, 'p']],
          enemies: [
            { type: 'viktor', at: [31, 6], dir: 180, flee: true },
            { type: 'tante', at: [19, 16], dir: 270, blocker: true },
          ],
        },
        {
          id: 'eingeschlossen', name: 'Eingeschlossen', desc: 'Viktor hat sich in der Abstellkammer vor dem Bad verbarrikadiert und abgeschlossen. So nah an der Dusche war er seit der Mosel nicht. Der Ersatzschlüssel liegt in einer von Hildegards Kommoden. In welcher, weiß nicht einmal Hildegard.',
          over: { key: 'schluessel', legend: { c: KOMMODE } },
          // Die Kammer ist der vordere Teil vom Bad: Flurtür abgeschlossen, dahinter eine zweite Tür zur Dusche.
          // (Die Karten-Prüfung verlangt, dass Viktor das Ziel ohne Schlüssel erreicht: Er ist mit dem Bad zusammen eingeschlossen.)
          patch: [
            [19, 12, 'L'], [17, 13, '.'], [18, 13, '.'], [19, 13, '.'], [20, 13, '.'], [21, 13, '.'], [17, 14, '.'], [18, 14, '.'], [19, 14, '.'], [20, 14, '.'], [21, 14, '.'],
            [17, 15, '#'], [18, 15, '#'], [19, 15, 'D'], [20, 15, '#'], [21, 15, '#'],
            [4, 3, 'c'], [12, 3, 'c'], [31, 3, 'c'], [8, 15, 'c'], [16, 17, 'c'], [22, 17, 'c'], [29, 15, 'c'],
          ],
          enemies: [
            { type: 'viktor', at: [17, 13], dir: 0, flee: true },
          ],
        },
        {
          id: 'verstaerkung', name: 'Verstärkung', desc: 'Stefan steht unten im Flur und zieht sich die Schuhe an: Er will Viktor zum Kieser mitnehmen. Kommt er vor euch bei ihm an, gibt es nur die halbe Belohnung.',
          enemies: [
            { type: 'viktor', at: [26, 16], dir: 0, flee: true },
            { type: 'bernd', at: [25, 7], dir: 90, hunts: true, start: 120_000 },
          ],
        },
      ],
    },
    {
      // Sechs Gartenzimmer hinter Hecken, drei Rundläufe (links, rechts, außen herum). Jede Lücke liegt in einer Ecke.
      // Gartenhaus (unten links) und Schuppen (oben rechts) sind Sackgassen. Der Schlauch hängt in der Nische an der Hauswand.
      id: 'garten', name: 'Garten und Gartenhaus', gate: [2, 2], outdoor: [[0, 2, 35, 21], [16, 1, 19, 1]],
      over: {
        objective: { type: 'flee', door: false, label: 'Viktor unter den Gartenschlauch', art: 'q-schlauch' },
        texts: {
          success: 'Wasser marsch! Viktor steht im Strahl vom Gartenschlauch, es dampft wie in der Waschküche, und die Familie jubelt vom Wintergarten aus. Er nennt es Körperverletzung. Hildegard nennt es Weihnachtswunder und holt ein Handtuch.',
          fail: 'Viktor riecht weiter nach Campingplatz.',
          time: 'Es klingelt. Die Verwandtschaft ist da, Viktor kommt aus dem Garten dazu. Kaffeetrinken bei offenen Fenstern, alle im Mantel, die Sahne flockt. Tante Gisela fragt, ob hier etwas angebrannt ist.',
          half: 'Stefan war schneller und hat Viktor über den Gartenzaun zum Kieser mitgenommen. Dort gibt es immerhin Duschen. Ob er sie benutzt, weiß nur Stefan, und der redet gerade über Bulletproof Coffee.',
        },
      },
      legend: { s: { art: 'q-schlauch', name: 'Gartenschlauch', n: 0 } },
      map: [
        '####################################',
        '################ZZZs################',
        '#...........................#......#',
        '#...~.......T.......~..T....#......#',
        '#...........T..........T....#......#',
        '#....PP.....T..........T....###D####',
        '#....PP.....T....~.....T......~....#',
        '#...........T..........T...........#',
        '#.......~...T..........T..~........#',
        '#...........T..~.......T...........#',
        '#...........T..........T...........#',
        '#.TTTTTTTTTTT.TTTTTTTT.TTTTTTTTTTT.#',
        '#...........T..........T...........#',
        '#......~....T...~......T.....~.....#',
        '#...........T..........T...........#',
        '###D###.....T....TT....T...........#',
        '#.....#.....T....TT....T..~........#',
        '#.....#..~..T..........T...........#',
        '#.....#.....T......~...T......~....#',
        '#.....#.....T..........T...........#',
        '#.....#............................#',
        '####################################',
      ],
      variants: [
        {
          id: 'raucherecke', name: 'Raucherecke', desc: 'Viktor ist in den Garten geflohen. Am Gartenschlauch steht Tante Gisela und raucht heimlich. Solange sie da steht, kommt keiner an den Schlauch. Am Küchenfenster hinten rechts kann man Hildegard zum Kuchen rufen lassen.',
          over: { legend: { g: FENSTER } },
          patch: [[26, 1, 'g']],
          enemies: [
            { type: 'viktor', at: [29, 16], dir: 180, flee: true },
            { type: 'tante', at: [17, 1], dir: 90, blocker: true },
          ],
        },
        {
          id: 'verschlag', name: 'Eingeschlossen', desc: 'Viktor hat sich im Verschlag an der Hauswand eingeschlossen, ausgerechnet in dem mit dem Gartenschlauch. Der Schlüssel liegt unter einem der Blumenkübel in den Hecken.',
          over: { key: 'schluessel', legend: { c: KUEBEL } },
          patch: [
            [14, 2, '#'], [14, 3, '#'], [20, 2, '#'], [20, 3, '#'], [14, 4, '#'], [15, 4, '#'], [16, 4, '#'], [17, 4, 'L'], [18, 4, '#'], [19, 4, '#'], [20, 4, '#'],
            [12, 6, 'c'], [23, 7, 'c'], [18, 11, 'c'], [28, 11, 'c'], [23, 16, 'c'], [12, 16, 'c'],
          ],
          enemies: [
            { type: 'viktor', at: [15, 3], dir: 90, flee: true },
          ],
        },
        {
          id: 'kieser', name: 'Verstärkung', desc: 'Stefan kommt durchs Gartentor und will Viktor zum Kieser mitnehmen. Ist er vor euch bei ihm, gibt es nur die halbe Belohnung. Stefan redet dabei ausschließlich über Bulletproof Coffee.',
          enemies: [
            { type: 'viktor', at: [20, 18], dir: 180, flee: true },
            { type: 'bernd', at: [33, 19], dir: 180, hunts: true, start: 120_000 },
          ],
        },
      ],
    },
  ],
};

export default [heiligabend, stillenacht];
