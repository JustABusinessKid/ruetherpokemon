// v18: Missionen für lager (Datenform: docs/superpowers/specs/2026-12-10-v18-missions-authoring.md)
// Rabino-Versandlager: drei Ecken desselben Lagers (Regalgänge mit Packstation, Büroflur mit Postfächern, Drehset).
// Der Witz geht auf den Shop und seine Maschen (nur noch 12 Personen, Upgrades, Abos), Moshe bleibt würdevoll.
export default [
  {
    id: 'zwoelf-personen', name: 'Nur noch 12 Personen bestellen', place: 'Rabino-Versandlager', theme: 'lager',
    timeMs: 180_000, nofight: true, mirror: false, exitLabel: 'Ab zur Post',
    objective: { type: 'bring', thing: 'paket', n: 3, label: 'Pakete zur Packstation', art: 'q-paket' },
    intro: 'Ramona hat mit „Unlimited Credits“ bestellt, gekommen ist nichts. Im Regal stehen genau zwölf Kartons: „Nur noch 12 Personen bestellen.“ In drei davon ist wirklich etwas drin.',
    hint: 'Kartons antippen und nachsehen. Die meisten sind leer. Jeder trägt nur ein Paket, also dreimal zur Packstation.',
    texts: {
      success: 'Drei Pakete, alle mit Inhalt. Im Shop steht weiter: „Nur noch 12 Personen bestellen.“',
      fail: 'Die Pakete bleiben im Regal. Lieferzeit laut Shop: 3 bis 5 Werktage, seit Oktober.',
      time: 'Schichtende. Das Rolltor geht runter, die Bestellung bleibt „in Bearbeitung“.',
    },
    legend: {
      c: { art: 'q-kiste', name: 'Karton', kind: 'search', tall: true, hits: 3, ms: 3000, gives: 'paket', done: 'Ein Paket! Sogar mit Inhalt.', empty: 'Leer. Nur Luftpolsterfolie.' },
    },
    things: { paket: { art: 'q-paket', label: 'Paket', slow: 0.8 } },
    layouts: [{
      id: 'regale', name: 'Regalgänge', gate: [16, 1],
      map: [
        '##################',
        '#PP.TTTTTTTTT....#',
        '#PP..............#',
        '#TTT.c##c.c##c#..#',
        '#................#',
        '#...~.......~..~.#',
        '#....c##c.c##c#..#',
        '#................#',
        '#...~.......~....#',
        '#.~..c##c.c##c#..#',
        '#................#',
        '##################',
      ],
      variants: [{
        id: 'spaetschicht', name: 'Spätschicht', desc: 'Moshe geht den oberen Gang ab und sucht eine Kulisse, ein Berater im Weihnachtspulli zählt den unteren. Hildegard sucht die Kündigungs-Hotline.',
        enemies: [
          { type: 'moshe', at: [4, 4], dir: 0, patrol: [[4, 4, 1500], [15, 4, 1500]] },
          { type: 'xmasberater', at: [15, 7], dir: 180, patrol: [[15, 7, 1500], [4, 7, 1500]] },
          { type: 'xmasberater', at: [16, 2], dir: 180, patrol: [[16, 2, 2000, 180], [16, 10, 2000, 180]] },
          { type: 'hildegard', at: [1, 10], dir: 0, look: [0, 270] },
        ],
      }],
    }],
  },
  {
    id: 'kuendigung', name: 'Kündigung', place: 'Rabino-Versandlager, Büroflur', theme: 'lager',
    timeMs: 210_000, nofight: true, mirror: false, exitLabel: 'Gekündigt!',
    objective: { type: 'do', label: 'Kündigung einwerfen', art: 'q-postfach' },
    intro: 'Hildegard hat aus Versehen zwölf Abos abgeschlossen. Kündigen geht bei Rabino nur schriftlich, in dreifacher Ausfertigung, persönlich eingeworfen in Moshes Postfach.',
    hint: 'Formular im Kopierraum ziehen, ins Postfach werfen, dreimal. Wen ein Berater erwischt, dem verkauft er ein Upgrade: 500 Sats.',
    texts: {
      success: 'Dreimal eingeworfen. Antwort von Rabino: „Ihre Kündigung wird in 12 bis 14 Monaten bearbeitet.“',
      fail: 'Die Abos laufen weiter. Das Premium-Upgrade jetzt auch.',
      time: 'Postschluss. Das Abo hat sich gerade um ein Jahr verlängert.',
    },
    legend: {
      f: { art: 'q-zettel', name: 'Formularständer', ms: 1500, quiet: true, gives: 'kuendigung', say: 'Formular 12b. Bitte in Druckbuchstaben.' },
      m: { art: 'q-postfach', name: 'Moshes Postfach', ms: 2500, needs: 'kuendigung', goal: true, n: 3, done: 'Eingeworfen.' },
      b: { art: 'q-postfach', name: 'Postfach der Berater', ms: 800, quiet: true, done: 'Falsches Fach. Voll mit Upgrade-Prospekten.' },
    },
    things: { kuendigung: { art: 'q-zettel', label: 'Kündigung' } },
    layouts: [{
      id: 'flur', name: 'Büroflur', gate: [16, 5],
      map: [
        '##################',
        '#...#....#....#f.#',
        '#.~.D....D....D..#',
        '#...#~...#...~#..#',
        '##D####D###D####D#',
        '#PP~.............#',
        '#PP~.~......~....#',
        '####D##bmb####D###',
        '#.....#...#......#',
        '#.~...D...D..~...#',
        '#.....#.~.#......#',
        '##################',
      ],
      variants: [{
        id: 'buerozeit', name: 'Bürozeit', desc: 'Ein Berater geht den Flur ab und bleibt am Flurende stehen, einer pendelt durch die Durchgangsbüros. Moshe schaut aus dem Chefbüro, Ramona bestellt in der Teeküche mit Unlimited Credits.',
        enemies: [
          { type: 'xmasberater', at: [16, 5], dir: 0, talks: 5000, cost: 500, patrol: [[16, 5, 3000], [5, 5, 1500]] },
          { type: 'xmasberater', at: [6, 2], dir: 180, talks: 5000, cost: 500, patrol: [[6, 2, 2000], [12, 2, 2000]] },
          { type: 'moshe', at: [15, 9], dir: 180, talks: 6000, patrol: [[15, 9, 3000, 180], [14, 8, 2500, 270]] },
          { type: 'ramona', at: [1, 10], dir: 0, look: [0, 315, 270] },
        ],
      }],
    }],
  },
];
