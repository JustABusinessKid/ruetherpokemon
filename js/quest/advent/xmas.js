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
  flee: { gas: { every: [15_000, 25_000], ms: 6000, len: 3 } },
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
      id: 'obergeschoss', name: 'Obergeschoss', gate: [25, 6], outdoor: [[8, 1, 28, 1]],
      map: [
        '####################################',
        '########......~.........~....#######',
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
          patch: [[4, 2, 'p']],
          enemies: [
            { type: 'viktor', at: [31, 5], dir: 180, flee: true },
            { type: 'tante', at: [19, 15], dir: 270, blocker: true },
          ],
        },
        {
          id: 'eingeschlossen', name: 'Eingeschlossen', desc: 'Viktor hat sich in der Abstellkammer vor dem Bad verbarrikadiert und abgeschlossen. So nah an der Dusche war er seit der Mosel nicht. Der Ersatzschlüssel liegt in einer von Hildegards Kommoden. In welcher, weiß nicht einmal Hildegard.',
          over: { key: 'schluessel', legend: { c: KOMMODE } },
          // Die Kammer ist der vordere Teil vom Bad: Flurtür abgeschlossen, dahinter eine zweite Tür zur Dusche.
          // (Die Karten-Prüfung verlangt, dass Viktor das Ziel ohne Schlüssel erreicht: Er ist mit dem Bad zusammen eingeschlossen.)
          patch: [
            [19, 11, 'L'], [17, 12, '.'], [18, 12, '.'], [19, 12, '.'], [20, 12, '.'], [21, 12, '.'], [17, 13, '.'], [18, 13, '.'], [19, 13, '.'], [20, 13, '.'], [21, 13, '.'],
            [17, 14, '#'], [18, 14, '#'], [19, 14, 'D'], [20, 14, '#'], [21, 14, '#'],
            [4, 2, 'c'], [12, 2, 'c'], [31, 2, 'c'], [8, 14, 'c'], [16, 16, 'c'], [22, 16, 'c'], [29, 14, 'c'],
          ],
          enemies: [
            { type: 'viktor', at: [17, 12], dir: 0, flee: true },
          ],
        },
        {
          id: 'verstaerkung', name: 'Verstärkung', desc: 'Stefan steht unten im Flur und zieht sich die Schuhe an: Er will Viktor zum Kieser mitnehmen. Kommt er vor euch bei ihm an, gibt es nur die halbe Belohnung.',
          enemies: [
            { type: 'viktor', at: [26, 15], dir: 0, flee: true },
            { type: 'bernd', at: [25, 6], dir: 90, hunts: true, start: 75_000 },
          ],
        },
      ],
    },
    {
      // Sechs Gartenzimmer hinter Hecken, drei Rundläufe (links, rechts, außen herum). Jede Lücke liegt in einer Ecke.
      // Gartenhaus (unten links) und Schuppen (oben rechts) sind Sackgassen. Der Schlauch hängt in der Nische an der Hauswand.
      id: 'garten', name: 'Garten und Gartenhaus', gate: [2, 2], outdoor: [[0, 2, 35, 21], [16, 1, 19, 1]],
      over: { objective: { type: 'flee', door: false, label: 'Viktor unter den Gartenschlauch', art: 'q-schlauch' } },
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
            { type: 'bernd', at: [33, 19], dir: 180, hunts: true, start: 75_000 },
          ],
        },
      ],
    },
  ],
};

export default [stillenacht];
