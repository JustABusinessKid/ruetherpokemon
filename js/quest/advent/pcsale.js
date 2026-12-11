// v18: Missionen für pcsale (Datenform: docs/superpowers/specs/2026-12-10-v18-missions-authoring.md)
// Drei Ecken desselben Ladens im Weihnachtsgeschäft: Verkaufsraum (Tür 3), Vorführ-Ecke (Tür 11), Kassenzone (Tür 19).
export default [
  {
    id: 'alles-raus', name: 'Alles muss raus', place: 'PC Sale', theme: 'pcsale', winter: true,
    timeMs: 210_000, nofight: true, mirror: false, finish: 'goal',
    objective: { type: 'do', label: 'Sale-Schilder aufhängen', art: 'q-sign' },
    intro: 'Bei PC Sale ist Weihnachtsgeschäft, und kein einziges Sale-Schild hängt. Ramona hat selbst welche gemalt, der Karton steht im Windfang. Drei Regale, drei Schilder. Die Detektive hängen alles wieder ab, was nicht vom Chef kommt.',
    hint: 'Ein Schild je Gang zum Regal tragen. Hängt eins 45 Sekunden, holt es der Detektiv wieder runter. Es zählt erst, wenn alle drei gleichzeitig hängen.',
    texts: {
      success: 'Drei Schilder, überall Sale. Die Preise sind dieselben, aber das merkt vor Weihnachten keiner.',
      fail: 'Die Schilder liegen wieder im Karton. Ohne Sale kauft hier keiner.',
      time: 'Feierabend! Die Kasse ist zu, und nirgends hängt ein Schild.',
    },
    legend: {
      k: { art: 'q-box', name: 'Karton mit Schildern', ms: 1200, gives: 'schild', quiet: true, say: 'Selbst gemalt. Mit Glitzer.' },
      s: { art: 'q-sign', name: 'Regal', ms: 4000, needs: 'schild', goal: true, done: 'SALE!', say: 'Alles muss raus!' },
    },
    things: { schild: { art: 'q-sign', label: 'Sale-Schild', slow: 0.8 } },
    layouts: [{
      id: 'verkaufsraum', name: 'Verkaufsraum', gate: [3, 12],
      map: [
        '########################',
        '#.....~................#',
        '#.##..##..#s..##..##.~.#',
        '#.##..##..##..##..##...#',
        '#.#s..##..##..##..##...#',
        '#.##..##..##..##..s#...#',
        '#.##..##..##..##..##...#',
        '#......~..........~....#',
        '#......................#',
        '######D####.....T......#',
        '#PP.....k.#..###...~...#',
        '#PP...~...#..###.......#',
        '#.........D............#',
        '########################',
      ],
      variants: [{
        id: 'advent', name: 'Dritter Advent', desc: 'Ein Detektiv dreht seine Runde um die Regale, einer steht an der Kasse. Christian klebt neue Preisschilder: plus 70 Prozent.',
        enemies: [
          { type: 'detektiv', at: [22, 8], dir: 180, patrol: [[22, 8, 1500, 180], [1, 8, 1500, 270], [1, 1, 1500, 0], [22, 1, 1500, 90]], resets: true, resetAfter: 60_000 },
          { type: 'detektiv', at: [5, 7], dir: 0, patrol: [[5, 7, 2500, 90], [20, 7, 2500, 90]] },
          { type: 'christian', at: [17, 11], dir: 180, look: [180, 270, 0], talks: 7000 },
        ],
      }],
    }],
  },
  {
    id: 'selbstgebrannt', name: 'Selbstgebrannt', place: 'PC Sale', theme: 'pcsale', winter: true,
    timeMs: 210_000, nofight: true, mirror: false, exitLabel: 'Frohes Fest!',
    objective: { type: 'do', label: 'Rohlinge brennen', art: 'q-brenner' },
    intro: 'X',
    hint: 'X',
    texts: { success: 'X', fail: 'X', time: 'X' },
    legend: {
      b: { art: 'q-brenner', name: 'Vorführ-PC', ms: 6000, goal: true, n: 3, done: 'Gebrannt!', say: 'Sechzehnfach. Läuft.' },
      t: { art: 'q-tv', name: 'Vorführ-Fernseher', ms: 1500, quiet: true, done: 'Nur Werbung.' },
    },
    layouts: [{
      id: 'vorfuehrecke', name: 'Vorführ-Ecke', gate: [3, 11],
      map: [
        '####################',
        '#.....~............#',
        '#..................#',
        '#..##.....###...~..#',
        '#..##.....tbt......#',
        '#..................#',
        '#.~................#',
        '#......#...~~...##.#',
        '#......#........##.#',
        '####D###...........#',
        '#PP....#..##..~....#',
        '#PP.......##.......#',
        '####################',
      ],
      variants: [{
        id: 'advent', name: 'Zweiter Advent', desc: 'X',
        enemies: [
          { type: 'detektiv', at: [8, 6], dir: 270, patrol: [[8, 6, 1500, 270], [8, 2, 2000, 0], [14, 2, 2000, 90], [14, 6, 1500, 180]] },
          { type: 'ramona', at: [5, 4], dir: 90, look: [90, 0, 270], talks: 5000 },
          { type: 'detektiv', at: [9, 9], dir: 0, patrol: [[9, 9, 2000, 0], [18, 9, 2000, 180]] },
        ],
      }],
    }],
  },
];
