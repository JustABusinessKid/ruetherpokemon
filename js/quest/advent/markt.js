// v18: Missionen für markt (Datenform: docs/superpowers/specs/2026-12-10-v18-missions-authoring.md)
// Drei Ecken vom Weihnachtsmarkt Worringen: die Budengasse (Tür 1), der Platz mit der Tombola-Bühne (Tür 9), die Fressgasse (Tür 17).
export default [
  // ---------- Tür 1: Junge, komm mal her! ----------
  // Budengasse von West nach Ost. Hildegard steht vor dem Plätzchenstand (mittlere Bude) und schaut reihum nach Westen, Süden, Osten.
  // Drei Wege: mitten durch die Gasse von Stehtisch zu Stehtisch, hinten herum hinter den Buden (dort torkelt der Trinker),
  // oder unten an den Würstchenbuden vorbei (eine Lücke, in die Hildegard hineinsieht). Start und Glühweinstand liegen außerhalb ihrer Sicht.
  {
    id: 'komm-her', name: 'Junge, komm mal her!', place: 'Weihnachtsmarkt Worringen', theme: 'markt',
    timeMs: 180_000, nofight: true, mirror: false, exitLabel: 'Prost!',
    objective: { type: 'bring', thing: 'gluehwein', n: 3, label: 'Glühwein holen', art: 'q-gluehwein' },
    intro: 'Eine Runde Glühwein vom Stand am anderen Ende der Budengasse, drei Becher, mehr soll es gar nicht sein. Nur steht mittendrin Hildegard am Plätzchenstand und hat seit drei Tagen niemanden mehr zum Erzählen gehabt.',
    hint: 'Tipp auf den Glühweinstand, danach zurück auf die Fußmatte, jeder trägt nur einen Becher. Hildegard schaut reihum: Lauf, wenn sie wegsieht, und bleib auf einem Stehtisch stehen, dort sieht dich keiner.',
    texts: {
      success: 'Drei Becher, heiß, süß und mit Schuss. Hildegard erzählt immer noch, nur eben jemand anderem.',
      fail: 'Der Glühwein bleibt am Stand, und du weißt jetzt alles über die von nebenan.',
      time: 'Feierabend! Der Glühweinstand macht zu, und Hildegard ist erst bei den Nachbarn von gegenüber.',
    },
    legend: { g: { art: 'q-gluehwein', name: 'Glühweinstand', ms: 2500, gives: 'gluehwein', quiet: true, say: 'Einen mit Schuss, bitte.' } },
    things: { gluehwein: { art: 'q-gluehwein', label: 'Glühwein', slow: 0.85 } },
    layouts: [{
      id: 'budengasse', name: 'Budengasse', gate: [1, 8],
      map: [
        '####################',
        '#......~.......T...#',
        '#............~.....#',
        '#...##TTT##TTT##...#',
        '#.T.##TTT##TTT##...#',
        '#.................g#',
        '#....~.............#',
        '#.........~..~.....#',
        '#....##......##..T.#',
        '#PP..##......##....#',
        '#PP................#',
        '####################',
      ],
      variants: [{
        id: 'abend', name: 'Früher Abend', desc: 'Hildegard hat den Plätzchenstand fest im Griff. Hinter den Buden sucht einer seinen Becher.',
        enemies: [
          { type: 'hildegard', at: [10, 5], dir: 180, look: [180, 90, 0], talks: 6000, tag: { id: 'tuete', slow: 0.7, label: 'Plätzchentüte' } },
          { type: 'trinker', at: [5, 1], dir: 0, patrol: [[5, 1, 2500, 270], [14, 1, 2500, 270]] },
        ],
      }],
    }],
  },

  // ---------- Tür 9: Hauptgewinn ----------
  // Der Platz vor der Tombola. Oben die Losbude, davor die Bühne (Zielbereich) mit der Lostrommel. Ramona läuft ihr Dreieck:
  // vorne links verkaufen, vorne rechts verkaufen, an der Trommel Nachschub holen. Wer an der Trommel steht, wenn sie kommt, hört „Feierabend!“.
  // Zwei Wege: links an der Security vorbei zum Stehtisch neben der Bühne (kurzer Griff), rechts über den Platz hinter dem Nikolaus her
  // (leichter hin, dafür quer über die Bühne). Der Kniff: von links in die Trommel greifen, dort sieht Ramona beim Verkaufen nicht hin.
  {
    id: 'hauptgewinn', name: 'Hauptgewinn', place: 'Weihnachtsmarkt Worringen', theme: 'markt',
    timeMs: 180_000, nofight: true, mirror: false, exitLabel: 'Gewonnen!',
    objective: { type: 'do', label: 'Gewinnerlos fischen', art: 'q-lostrommel' },
    intro: 'Hauptgewinn der Tombola: eine PS3, originalverpackt. Micha hat vierzig Lose gekauft, alles Nieten. Das Gewinnerlos liegt noch in der Trommel auf der Bühne, und vorne verkauft Ramona weiter Lose, als wäre nichts.',
    hint: 'Ramona verkauft erst links, dann rechts, dann holt sie Nachschub aus der Trommel. Greif zweimal hinein, solange sie vorne steht, und warte dazwischen auf dem Stehtisch neben der Bühne.',
    texts: {
      success: 'Los Nummer 1337: Hauptgewinn. Ramona versteht die Welt nicht mehr, das Los hatte sie doch extra ganz unten reingelegt.',
      fail: 'Die PS3 gewinnt ein Kind, das genau ein Los gekauft hat.',
      time: 'Feierabend! Ramona klappt die Trommel zu und nimmt sie mit nach Hause.',
    },
    legend: { l: { art: 'q-lostrommel', name: 'Lostrommel', goal: true, n: 2, ms: 5000, done: 'Raschel, raschel …', say: 'Eins davon muss es sein.' } },
    layouts: [{
      id: 'tombola', name: 'Tombola-Bühne', gate: [9, 8],
      map: [
        '####################',
        '#.....########.....#',
        '#....~ZZZZlZZZ~..T.#',
        '#.....ZZZZZZZZ.....#',
        '#..................#',
        '#T...............T.#',
        '#........T.........#',
        '#..................#',
        '#...~....~~....~...#',
        '#......##PP##......#',
        '#......##PP##......#',
        '####################',
      ],
      variants: [{
        id: 'ziehung', name: 'Kurz vor der Ziehung', desc: 'Ramona verkauft die letzten Lose, der Nikolaus dreht seine Runde über den Platz, und links passt die Security auf den Bühnenaufgang auf.',
        enemies: [
          { type: 'ramona', at: [7, 4], dir: 90, talks: 5000, patrol: [[7, 4, 3500, 90], [12, 4, 3500, 90], [10, 3, 2500, 270]] },
          { type: 'security', at: [2, 9], dir: 90, patrol: [[2, 9, 1500], [2, 2, 2500, 0]] },
          { type: 'nikolaus', at: [4, 7], dir: 180, patrol: [[4, 7, 2000], [16, 7, 2000]] },
        ],
      }],
    }],
  },

  // ---------- Tür 17: Hier Bitcoin ----------
  // Die Fressgasse: zwei Reihen Buden, dazwischen die schönste Gasse vom Markt, und keiner steht an, weil Viktor dort Vorträge hält.
  // Budenbesitzer A pendelt außen herum: Nordwest-Ecke (Schild 1), Ostseite (Schild 2), Südgasse (Schild 3) und zurück; an jedem Schild,
  // an dem er vorbeikommt, reißt er es ab. Budenbesitzer B schleppt hinten Kisten. Der Kniff: Viktors Gasse ist die Abkürzung von West
  // nach Ost. Zwei Wege: hinter den Buden an B vorbei oder mitten durch an Viktor vorbei (Stehtisch neben ihm, er dreht sich nie nach Norden).
  {
    id: 'hier-bitcoin', name: 'Hier Bitcoin', place: 'Weihnachtsmarkt Worringen', theme: 'markt',
    timeMs: 180_000, nofight: true, mirror: false, finish: 'goal',
    objective: { type: 'do', label: 'Schilder aufhängen', art: 'q-btc-sign' },
    intro: 'Christian modernisiert den Weihnachtsmarkt: An drei Buden soll „Wir akzeptieren Bitcoin“ hängen, das bringt Plus 70 Prozent Umsatz, mindestens. Der Budenbesitzer sieht das anders und reißt jedes Schild ab, an dem er vorbeikommt.',
    hint: 'Alle drei Schilder müssen gleichzeitig hängen. Häng eins auf, kurz nachdem der Budenbesitzer daran vorbei ist. Die Gasse in der Mitte ist leer, weil Viktor dort Vorträge hält: eine Abkürzung, solange er in die andere Richtung redet.',
    texts: {
      success: 'Drei Buden, drei Schilder. Bezahlt hat mit Bitcoin noch keiner, aber Christian rechnet schon mal den Kurs in Reibekuchen um.',
      fail: 'Hier gibt es weiter nur Bares.',
      time: 'Der Markt macht dicht. Die Schilder nimmt Christian wieder mit, nächstes Jahr sind sie mehr wert.',
    },
    legend: { s: { art: 'q-btc-sign', name: 'Bude ohne Schild', goal: true, ms: 3000, done: 'Hängt!', say: 'Wir akzeptieren Bitcoin.' } },
    layouts: [{
      id: 'fressgasse', name: 'Fressgasse', gate: [1, 8],
      map: [
        '####################',
        '#..................#',
        '#........~.........#',
        '#...s####TT#####...#',
        '#...#####TT####s...#',
        '#........~...~.....#',
        '#..~...............#',
        '#...#####TT#####..~#',
        '#...#####TT#s###...#',
        '#PP................#',
        '#PP......~.......~.#',
        '####################',
      ],
      variants: [{
        id: 'vortrag', name: 'Viktor hält einen Vortrag', desc: 'Thema heute: warum Duschen eine Erfindung der Seifenindustrie ist. Um ihn herum ist die Gasse leer, die Budenbesitzer bleiben lieber außen.',
        enemies: [
          { type: 'budenmann', at: [3, 2], dir: 90, resets: true, patrol: [[3, 2, 3000, 90], [16, 2, 1500], [16, 5], [18, 9, 1000], [12, 9, 3000, 270], [18, 9, 3500], [16, 5], [16, 2, 1000]] },
          { type: 'budenmann', at: [5, 1], dir: 90, patrol: [[5, 1, 2500, 90], [14, 1, 2500, 90]] },
          { type: 'viktor', at: [9, 6], dir: 180, look: [180, 0], talks: 6000 },
        ],
      }],
    }],
  },
];
