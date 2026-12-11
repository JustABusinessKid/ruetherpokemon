// v18: Missionen für bank (Datenform: docs/superpowers/specs/2026-12-10-v18-missions-authoring.md)
// Betriebsweihnachtsfeier der Deutschen Bank, Christian solo: Foyer, Großraumbüro, Vorstandsetage.
// Die Kollegen sind das Hauptproblem: Wer gesehen wird, steckt im Smalltalk über Zinsen fest (Zeit statt Leben).
export default [
  {
    id: 'auftritt', name: 'Der Auftritt', place: 'Deutsche Bank, Foyer', theme: 'bank', solo: 'christian',
    timeMs: 180_000, nofight: true, mirror: false, finish: 'goal',
    objective: { type: 'reach', label: 'Ungesehen in den Saal' },
    intro: 'x', hint: 'x',
    texts: { success: 'x', fail: 'x', time: 'x' },
    legend: {
      t: { art: 'q-phone', name: 'Telefon am Empfang', ms: 4000, quiet: true, clears: true, clearSay: 'Der Vorstand? Für mich? Ich komme!', say: 'Der Vorstand möchte Sie sprechen. Am Aufzug.' },
    },
    layouts: [{
      id: 'foyer', name: 'Foyer', gate: [16, 10],
      map: [
        '##################',
        '#.~~~.#......#ZZZ#',
        '#.....#..T...#ZZZ#',
        '##D####......#ZZZ#',
        '#........~...DZZZ#',
        '#.T......~...#ZZZ#',
        '#............#####',
        '#~~~t...T........#',
        '#..........~~....#',
        '##T##............#',
        '#PP.....T........#',
        '##################',
      ],
      variants: [{
        id: 'empfang', name: 'Sektempfang', desc: 'x',
        enemies: [
          { type: 'chef', at: [12, 4], dir: 180, blocker: true, look: [180, 150, 210] },
          { type: 'kollege', at: [6, 9], dir: 0, takt: { a: 7000, b: 4000, dir: 90 } },
          { type: 'kollege', at: [12, 9], dir: 180, takt: { a: 7000, b: 4000, dir: 270, offset: 5500 } },
          { type: 'kollege', at: [4, 4], dir: 90, takt: { a: 7000, b: 4000, dir: 0, offset: 2500 } },
        ],
      }],
    }],
  },
];
