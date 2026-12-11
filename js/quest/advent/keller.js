// v18: Missionen für keller (Datenform: docs/superpowers/specs/2026-12-10-v18-missions-authoring.md)
// Drei Ecken desselben Kellers: Kistengewölbe (Tür 2), Lichterketten-Rundgang um die Rig-Halle (Tür 10), Heizungsraum (Tür 18).
export default [
  {
    id: 'dritte-kiste', name: 'Dritte Kiste von links', place: 'Keller der Rütherschanze', theme: 'keller', winter: true,
    timeMs: 180_000, nofight: true, mirror: false, exitLabel: 'Hoch damit',
    objective: { type: 'do', label: 'Kugeln, Lametta und Baumspitze finden', art: 'q-kiste' },
    intro: 'Hildegard braucht die Weihnachtsdeko: Kugeln, Lametta, Baumspitze. „Im Keller, dritte Kiste von links. Oder von rechts. Oder im anderen Regal.“ Es sind drei verschiedene Kisten. In den falschen liegen Michas alte Controller, und an einem Controller kommt hier keiner einfach so vorbei.',
    hint: 'Kisten antippen und öffnen, bis alle drei Teile der Deko gefunden sind. Alte Controller halten euch ein paar Sekunden fest. Mit der Deko zurück zur Kellertreppe.',
    texts: {
      success: 'Die Deko lag zwischen dem Fondue-Set und Lametta von 1987. Hildegard: „Sag ich doch. Dritte Kiste von links.“',
      fail: 'Der Baum bleibt nackt. Hildegard geht jetzt selber runter, und das will keiner.',
      time: 'Zu lange gekramt. Hildegard ruft von oben: „Junge, lass, ich mach das selber!“',
    },
    legend: {
      c: { art: 'q-kiste', name: 'Umzugskiste', kind: 'search', goal: true, hits: 3, traps: 3, ms: 3500, trapMs: 5000, done: 'Deko!', empty: 'Nur Einmachgläser.', trap: 'Alte Controller! Nur eine Runde …' },
    },
    layouts: [{
      id: 'gewoelbe', name: 'Kistengewölbe', gate: [1, 4],
      map: [
        '##################',
        '#PP.#.c.c.c.c.c..#',
        '#PP.#...........c#',
        '#...#..~~....~~..#',
        '#...D............#',
        '#...####..########',
        '#.........~......#',
        '#..~~..##.....##.#',
        '#......##.~...##c#',
        '#.c.c.........##.#',
        '#......~......c..#',
        '##################',
      ],
      variants: [{
        id: 'advent', name: 'Zweiter Advent', desc: 'Ein Wachpinguin geht das Regal ab, eine Drohne kreist durch das hintere Gewölbe.',
        enemies: [
          { type: 'pinguin', at: [6, 4], dir: 0, patrol: [[6, 4, 2000], [15, 4, 2000]] },
          { type: 'drohne', at: [1, 6], dir: 90, patrol: [[1, 6], [1, 10, 1500], [12, 10], [12, 6, 1500]] },
        ],
      }],
    }],
  },
  {
    id: 'hashrate', name: 'Hashrate', place: 'Keller der Rütherschanze', theme: 'keller', winter: true,
    timeMs: 200_000, nofight: true, mirror: false, finish: 'goal',
    objective: { type: 'do', label: 'Alle 3 Stecker gleichzeitig ziehen', art: 'q-plug' },
    intro: 'Hildegard hat den Keller mit Lichterketten behängt. Drei Stück, alle an Christians Stromkreis, und seitdem bricht die Hashrate ein. Die Stecker müssen raus, alle drei gleichzeitig. Hildegard dreht ihre Runde um die Rig-Halle und steckt jeden wieder ein, den sie dunkel findet.',
    hint: 'Es zählt erst, wenn alle drei Stecker gleichzeitig draußen sind. Zieht jeden erst, wenn Hildegard gerade daran vorbei ist, und fangt mit dem oberen an: Von unten bis wieder nach oben braucht sie am längsten. Die Stecker sitzen in der Hallenwand, man kommt auch von innen dran.',
    texts: {
      success: 'Drei Ketten dunkel, die Rigs laufen wieder rund. Hashrate plus 70 Prozent. Oben sucht Hildegard schon die Ersatzkette.',
      fail: 'Die Lichterketten blinken weiter. Die Hashrate nicht.',
      time: 'Zu spät. Hildegard hat eine vierte Lichterkette gefunden, und die blinkt.',
    },
    legend: {
      p: { art: 'q-plug', name: 'Stecker der Lichterkette', ms: 6000, goal: true, tall: true, done: 'Dunkel.', say: 'Weniger Lametta, mehr Hashrate.' },
    },
    layouts: [{
      id: 'rundgang', name: 'Rundgang um die Rig-Halle', gate: [1, 3],
      map: [
        '######################',
        '#PP#.................#',
        '#PP#.########.p#####.#',
        '#..#.#.............#.#',
        '#..D.#.~..##...~...D.#',
        '#..#.D....##.......#.#',
        '#.~#.#........##...#.#',
        '#..#.#.~......##.~.p.#',
        '#..#.#....##.......#.#',
        '#..#.#.~..##....~..#.#',
        '#..#.#.............#.#',
        '#..#.####p.#########.#',
        '#..D.................#',
        '######################',
      ],
      variants: [{
        id: 'runde', name: 'Hildegards Runde', desc: 'Hildegard läuft außen um die Halle, immer im Uhrzeigersinn, und zupft an jeder Lichterkette. Drinnen watscheln zwei Wachpinguine zwischen den Rigs auf und ab.',
        enemies: [
          { type: 'hildegard', at: [4, 1], dir: 0, resets: true, patrol: [[4, 1], [14, 1, 4000, 90], [20, 1, 2500, 90], [20, 7, 4000, 180], [20, 12], [9, 12, 4000, 270], [4, 12]] },
          { type: 'pinguin', at: [6, 3], dir: 90, patrol: [[6, 3, 2500], [6, 10, 2500]] },
          { type: 'pinguin', at: [12, 10], dir: 270, patrol: [[12, 10, 2000], [12, 3, 2000]] },
        ],
      }],
    }],
  },
  {
    id: 'gluehbier', name: 'Glühbier', place: 'Heizungsraum der Rütherschanze', theme: 'keller', winter: true,
    timeMs: 210_000, nofight: true, mirror: false, finish: 'goal',
    objective: { type: 'do', label: '3 Dosen an der Heizung wärmen', art: 'q-dose' },
    intro: 'Glühwein kommt Christian nicht ins Haus. Dosenbier schon, und warm wird das an der Bitcoin-Heizung von ganz allein. Drei Dosen, jede vier Sekunden. Wer trödelt, hat eine geplatzte Dose und sämtliche Pinguine am Hals.',
    hint: 'Dose aus dem Kasten am Kellerfenster holen, an die Heizung stellen und stehen bleiben. Blinkt „WEG DA!“, sofort weggehen, sonst platzt die Dose und der Knall ruft alle Pinguine.',
    texts: {
      success: 'Drei Dosen Glühbier, handwarm, mit einer Note Mining-Rig. Christian: „Besser als jeder Weihnachtsmarkt. Und plus 70 Prozent billiger.“',
      fail: 'Das Bier bleibt kalt. Dann gibt es eben doch Glühwein, und Christian guckt den ganzen Abend so.',
      time: 'Die Heizung hat sich wegen Überhitzung abgeschaltet. Kaltes Bier zu Weihnachten.',
    },
    legend: {
      b: { art: 'q-dose', name: 'Bierkasten am Kellerfenster', ms: 1200, gives: 'dose', quiet: true, say: 'Eiskalt. Noch.' },
      h: { art: 'boss-heizung', name: 'Bitcoin-Heizung', ms: 4000, needs: 'dose', goal: true, n: 3, tall: true, hold: { over: 2500, noise: 12, text: 'PENG!' }, done: 'Handwarm!' },
    },
    things: { dose: { art: 'q-dose', label: 'Dose Bier' } },
    layouts: [{
      id: 'heizung', name: 'Heizungsraum', gate: [1, 4],
      map: [
        '##################',
        '#PP.#......~.....#',
        '#PP.#.##..##..##.#',
        '#b..D.##..##..##~#',
        '#...#............#',
        '##D##..~........h#',
        '#...#............#',
        '#.~.D.##..##..##~#',
        '#...#.##..##..##.#',
        '#................#',
        '#..~.#.~...~..~..#',
        '##################',
      ],
      variants: [{
        id: 'sauna', name: 'Sauna-Betrieb', desc: 'Ein Wachpinguin hat die Heizung im Blick, einer watschelt den unteren Gang ab. Micha zockt oben in der Ecke und schaut nur zwischen zwei Runden hoch.',
        enemies: [
          { type: 'pinguin', at: [8, 5], dir: 0, patrol: [[8, 5, 3000], [12, 5, 2000]] },
          { type: 'pinguin', at: [5, 9], dir: 0, patrol: [[5, 9, 1500], [15, 9, 1500]] },
          { type: 'micha', at: [16, 1], dir: 180, look: [180, 90], takt: { a: 4000, b: 5000, dir: 0 } },
        ],
      }],
    }],
  },
];
