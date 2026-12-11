// v18: Missionen für bruch (Datenform: docs/superpowers/specs/2026-12-10-v18-missions-authoring.md)
// Drei Ecken im verschneiten Bruch: Verkaufsstand am Parkplatz (Tür 4), Schonung (Tür 12), Hof der Rangerstation (Tür 23).
export default [
  {
    id: 'plus-70', name: 'Plus 70 Prozent', place: 'Tannenbaumverkauf im Bruch', theme: 'bruch', winter: true,
    timeMs: 180_000, nofight: true, mirror: false, finish: 'goal', padArt: 'q-auto',
    objective: { type: 'bring', thing: 'baum', label: 'Tanne fällen und zum Auto tragen', art: 'q-tanne' },
    intro: 'Die Nordmanntanne kostet dieses Jahr 70 Prozent mehr. Bei Bitcoin findet Christian so was großartig, bei Tannen ist es Wucher. Also: Säge von der Rangerhütte leihen, hinter der Hecke selber fällen, ab in den Kofferraum. Nur hört man Sägen im halben Bruch.',
    hint: 'Erst die Säge holen, dann eine Tanne fällen (6 s) und zum Auto tragen. Jeder Ranger in Hörweite kommt nachsehen. Sägt, wenn die Streife am anderen Ende ist, und nehmt mit dem Baum das Tor, durch das keiner kommt.',
    texts: {
      success: 'Eine Tanne für null Euro. Christian rechnet auf der Heimfahrt vor: „Gegenüber dem Listenpreis sind das plus unendlich Prozent.“ Die Säge bringt er nie zurück.',
      fail: 'Kein Baum. Christian zahlt an der Kasse den vollen Preis und redet bis Silvester von nichts anderem.',
      time: 'Feierabend! Ramona macht die Kasse zu, die Ranger schließen den Parkplatz ab.',
    },
    legend: {
      x: { art: 'q-saw', name: 'Säge an der Rangerhütte', ms: 1500, gives: 'saege', n: 1, quiet: true, say: 'Nur geliehen.' },
      t: { art: 'q-tanne', name: 'Nordmanntanne', ms: 6000, needs: 'saege', gives: 'baum', n: 1, noise: 6, tall: true, say: 'Baum fällt!' },
    },
    things: {
      saege: { art: 'q-saw', label: 'Säge' },
      baum: { art: 'q-tanne', label: 'Tanne', slow: 0.6 },
    },
    layouts: [{
      id: 'stand', name: 'Verkaufsstand am Parkplatz', gate: [1, 8],
      map: [
        '##################',
        '#..........T..T..#',
        '#.##...~.......~.#',
        '#.##x.....~T.....#',
        '#..........T.t...#',
        '#..........T....T#',
        '#..~...T...T.....#',
        '#.....##...T.t...#',
        '#.T...##...T..~..#',
        '#PP..............#',
        '#PP....~~.~T.T...#',
        '##################',
      ],
      variants: [{
        id: 'samstag', name: 'Verkaufsoffener Samstag', desc: 'Ramona kassiert am Stand. Zwei Ranger gehen Streife, einer an der Hütte entlang, einer quer über den Platz.',
        enemies: [
          { type: 'ranger', at: [4, 1], dir: 0, patrol: [[4, 1, 2500], [10, 1, 2500]] },
          { type: 'ranger', at: [2, 5], dir: 0, patrol: [[2, 5, 3500], [9, 5, 2000]] },
          { type: 'ramona', at: [8, 8], dir: 0, look: [0, 90], talks: 5000 },
        ],
      }],
    }],
  },
  {
    id: 'schief', name: 'Der ist schief', place: 'Schonung im Bruch', theme: 'bruch', winter: true,
    timeMs: 200_000, nofight: true, mirror: false, exitLabel: 'Der wird’s',
    objective: { type: 'do', label: 'Den geraden Baum finden und markieren', art: 'q-tanne' },
    intro: 'Hildegard will den perfekten Baum. In der Schonung kommen drei in Frage, und zwei davon sind schief. Das sieht sie aber erst, wenn sie direkt davorsteht. Der gerade bekommt ihr Markierband. Die Ranger zählen derweil ihre Tannen, und mittendrin steht Christian und rechnet aus, was die alle kosten.',
    hint: 'Erst das Markierband holen, dann die drei leuchtenden Tannen aus der Nähe prüfen, bis die gerade dabei ist. Danach zurück zum Start. Im Schilf sieht euch keiner.',
    texts: {
      success: 'Kerzengerade. Hildegard bindet das Band dran und tritt drei Schritte zurück. „Na ja. Von hier sieht er doch ein bisschen schief aus.“',
      fail: 'Kein Baum markiert. Hildegard nimmt den aus dem Baumarkt und findet ihn bis Dreikönig schief.',
      time: 'Es wird dunkel. Im Dunkeln sind alle Tannen schief.',
    },
    legend: {
      r: { art: 'q-kabel', name: 'Rolle Markierband', ms: 1200, gives: 'band', n: 1, quiet: true, say: 'Orange. Passt zu nichts.' },
      g: { art: 'q-tanne', name: 'Tanne in der engeren Wahl', kind: 'search', goal: true, hits: 1, needs: 'band', tall: true, ms: 3000, done: 'Der ist gerade!', empty: 'Der ist schief.' },
    },
    things: { band: { art: 'q-kabel', label: 'Markierband' } },
    layouts: [{
      id: 'schonung', name: 'Schonung', gate: [1, 9],
      map: [
        '##################',
        '#g......~.......r#',
        '#.TTTT.TTTT.TTTT~#',
        '#................#',
        '#.TT.TTTT~TTT.TT.#',
        '#........g.......#',
        '#.TTTT.TT.TTTTT..#',
        '#......~.........#',
        '#.TT.TTTT.TTT.TT.#',
        '#PP.T..........~g#',
        '#PP.TTT.TTTT.TTT.#',
        '##################',
      ],
      variants: [{
        id: 'inventur', name: 'Inventur', desc: 'Zwei Ranger zählen die Reihen durch. Christian steht in der Mitte und erklärt jedem, dass sich Tannen nicht lohnen.',
        enemies: [
          { type: 'ranger', at: [1, 3], dir: 0, patrol: [[1, 3, 1500], [16, 3, 1500], [16, 7, 1500], [1, 7, 1500]] },
          { type: 'ranger', at: [2, 1], dir: 0, patrol: [[2, 1, 2000], [14, 1, 2000]] },
          { type: 'christian', at: [13, 5], dir: 180, look: [180, 270, 180, 0], talks: 7000 },
        ],
      }],
    }],
  },
  {
    id: 'vergessen', name: 'Vergessen', place: 'Rangerstation im Bruch', theme: 'bruch', winter: true,
    timeMs: 210_000, nofight: true, mirror: false, finish: 'goal', padArt: 'q-auto',
    objective: { type: 'bring', thing: 'baum', label: 'Den geschmückten Baum vom Hof tragen', art: 'q-tanne-deko' },
    intro: 'Der 23. Dezember, und Micha sollte seit drei Wochen den Baum besorgen. Er hat gezockt. Jetzt gibt es im ganzen Bruch keine Tanne mehr, nur auf dem Hof der Rangerstation steht eine, fertig geschmückt für die Weihnachtsfeier. Die Ranger sitzen am Lagerfeuer, und Viktor erklärt ihnen, warum man im Winter nicht duschen muss.',
    hint: 'Den Baum nehmen und zum Auto tragen. Wer mit ihm länger als einen Moment am Stück läuft, klirrt, und das hören alle am Feuer. Also: zwei Schritte, kurz stehen, weiter.',
    texts: {
      success: 'Der Baum steht, die Kugeln sind fast alle noch dran. Micha: „Hab ich doch gesagt, ich kümmer mich.“ Die Ranger feiern dieses Jahr um einen Gummibaum.',
      fail: 'Kein Baum am 23. Dezember. Micha schlägt vor, einfach das Kaminfeuer-Video auf dem Fernseher laufen zu lassen.',
      time: 'Die Feier ist vorbei, die Ranger tragen ihren Baum selber rein. Micha hat es wieder vergessen.',
    },
    legend: {
      d: { art: 'q-tanne-deko', name: 'Baum der Ranger-Weihnachtsfeier', ms: 3000, gives: 'baum', n: 1, tall: true, say: 'Nur geliehen. Bis Dreikönig.' },
      f: { art: 'fx-heat', name: 'Lagerfeuer', ms: 800, quiet: true, say: 'Schön warm.' },
    },
    things: { baum: { art: 'q-tanne-deko', label: 'Geschmückter Baum', slow: 0.6, clink: { ms: 1200, r: 7, rest: 600 } } },
    layouts: [{
      id: 'hof', name: 'Hof der Rangerstation', gate: [1, 9],
      map: [
        '##################',
        '#..~.########....#',
        '#....####D###.d..#',
        '#................#',
        '#.~...~......~...#',
        '#...f.......T....#',
        '#..........~...~.#',
        '#.T.....##.......#',
        '#....~..##..~....#',
        '#................#',
        '#PP....~.....T...#',
        '##################',
      ],
      variants: [{
        id: 'feier', name: 'Weihnachtsfeier', desc: 'Zwei Ranger und Viktor am Lagerfeuer, einer pendelt zwischen Feuer und Stationstür und holt Nachschub.',
        enemies: [
          { type: 'viktor', at: [4, 3], dir: 90, look: [90, 60, 120], talks: 6000 },
          { type: 'ranger', at: [3, 7], dir: 270, look: [270, 270, 270, 0] },
          { type: 'ranger', at: [6, 6], dir: 225, look: [225, 225, 90, 225, 0] },
          { type: 'ranger', at: [9, 3], dir: 0, patrol: [[9, 3, 3000, 0], [6, 4, 4000, 180]] },
        ],
      }],
    }],
  },
];
