// v25: Tür 20, spontan getauscht (Sebi, 19.12.2026): Wichteln in Viktors Schule. Gleiche Datenform wie die anderen Türchen.
// Kette: Hygieneset aus dem Sekretariat (gives set), im Lehrerzimmer einpacken (needs set, gives paket), am Gabentisch gegen
// Viktors Wichtelgeschenk tauschen (needs paket).
// Solange die Klasse singt, schauen Viktor und die Mitschüler zur Tafel; der Lehrer singt nicht mit.
export default [
  {
    id: 'schulwichteln', name: 'Schulwichteln', place: 'Viktors Schule, Klassenraum', theme: 'schule',
    timeMs: 240_000, nofight: true, mirror: false, exitLabel: 'Schöne Ferien!',
    takt: { a: 15000, b: 6000, at: [5, 1], label: 'Die Klasse singt' },
    objective: { type: 'do', label: 'Wichtelgeschenk tauschen', art: 'q-hygieneset' },
    intro: 'Letzter Schultag vor den Ferien, in Viktors Klasse wird gewichtelt. Auf dem Gabentisch liegt schon das Päckchen mit seinem Namen: ein Gutschein für die Pommesbude. Hildegard hat etwas Sinnvolleres besorgt, ein Hygieneset mit Duschgel, Deo und Zahnbürste. Es wartet im Sekretariat, unverpackt. Geschenkpapier liegt im Lehrerzimmer. Holt es, packt es ein und tauscht die Päckchen, ohne dass Viktor es merkt.',
    hint: 'Erst ins Sekretariat, dann zum Einpacken ins Lehrerzimmer, dann in den Klassenraum. Solange die Klasse singt, schauen alle zur Tafel und sehen nichts. Der Lehrer singt nicht mit, und der Hausmeister läuft den Flur ab.',
    texts: {
      success: 'Getauscht. Viktor packt aus, hält das Duschgel hoch und fängt an, die Seifenindustrie auszudiskutieren. Die Klasse klatscht trotzdem.',
      fail: 'Viktor bekommt den Pommes-Gutschein. Die Klasse lüftet weiter.',
      time: 'Es klingelt zur Bescherung. Viktor packt den Pommes-Gutschein aus und ist sehr zufrieden.',
    },
    legend: {
      h: { art: 'q-hygieneset', name: 'Hygieneset im Sekretariat', ms: 3000, quiet: true, n: 1, gives: 'set', say: 'Duschgel, Deo, Zahnbürste. Alles drin.' },
      w: { art: 'q-zettel', name: 'Geschenkpapier', ms: 6000, quiet: true, n: 1, needs: 'set', gives: 'paket', say: 'Schleife drum. Sieht aus wie Pommes-Gutschein.' },
      g: { art: 'q-gift', name: 'Gabentisch', ms: 4000, quiet: true, needs: 'paket', goal: true, done: 'Getauscht!', say: 'Frohe Weihnachten, Viktor.' },
    },
    things: { set: { art: 'q-hygieneset', label: 'Hygieneset' }, paket: { art: 'q-gift', label: 'Päckchen' } },
    layouts: [{
      id: 'schule', name: 'Erdgeschoss', gate: [3, 10],
      map: [
        '####################',
        '#g..ZZZ...#.......h#',
        '#..~.~.~..#..~~....#',
        '#.........#........#',
        '#..~.~.~..#....~...#',
        '#.........#........#',
        '###D#########D######',
        '#..................#',
        '#.TTTT...~...TTTT..#',
        '########D########D##',
        '#PP.........#......#',
        '#PP.....~...#..~..w#',
        '####################',
      ],
      variants: [{
        id: 'ferien', name: 'Letzter Schultag', desc: 'Die Klasse singt Weihnachtslieder, dazwischen wird gequatscht. Viktor sitzt vorn am Gabentisch, der Lehrer pendelt zwischen Tafel und Tür, die Sekretärin zwischen Schreibtisch und Kopierer, der Hausmeister bohnert den Flur, und im Lehrerzimmer macht ein Kollege Kaffeepause.',
        enemies: [
          { type: 'viktor', at: [2, 3], dir: 270, talks: 6000, takt: true },
          { type: 'mitschueler', at: [4, 3], dir: 270, takt: true },
          { type: 'mitschueler', at: [6, 3], dir: 270, takt: true },
          { type: 'mitschueler', at: [5, 5], dir: 270, takt: true },
          { type: 'lehrer', at: [8, 1], dir: 180, patrol: [[8, 1, 3500, 180], [8, 5, 3500, 180]] },
          { type: 'sekretaerin', at: [16, 3], dir: 0, patrol: [[16, 3, 5000, 0], [12, 1, 5000, 180]] },
          { type: 'hausmeister', at: [2, 7], dir: 0, patrol: [[2, 7, 5000], [17, 7, 5000]] },
          { type: 'lehrer', at: [13, 10], dir: 0, look: [0, 270, 180] },
        ],
      }],
    }],
  },
];
