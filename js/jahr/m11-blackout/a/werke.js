// Blackout, Agent A: die sieben Infiltrationen „Leistung hochdrehen“ (Plan Nummer 7 und 8). Je Werk drei Regler auf Sollwert,
// Wachen mit Taschenlampenkegeln, von Stadtteil zu Stadtteil schwerer:
//   Mitte           Christian + Micha     Wachen, eine Kamera                                  (3.11.)
//   Haspe           Viktor solo           Wachen besetzen die Regler und fliehen vor dem Geruch (6.11.)
//   Hohenlimburg    Hildegard + Ramona    dazu Hunde                                            (9.11.)
//   Boele           Micha solo            dazu Kameras (mit dem PS3-Controller hacken), Bewegungsmelder (12.11.)
//   Eilpe           Christian + Viktor    dazu Stefan, der auf seiner Runde einen Regler wieder runterdreht (15.11.)
//   Wehringhausen   Ramona solo           Stefan geht von selbst zu jedem Regler, der länger als 60 s steht (18.11.)
//   Worringen       alle fünf             alles zusammen, Stefan nach 40 s, dazu der Abgang zur Schanze (21.11.)
// Zeichen: a b c Regler, v w Kameras, m n Bewegungsmelder, e Batterien, s Ablenkung, f g Fundstücke; je Werk eigene dazu.
import { plan, art, DUNKEL, regler, kamera, melder, batterien, laerm, fund, STEFAN } from './bau.js';

const WERK = { ...DUNKEL, theme: 'm11-werk', objective: { type: 'do', label: 'Drei Regler auf Sollwert drehen', art: art('regler') } };
const REGEL = 'Am Regler stehen bleiben, bis die Nadel im grünen Feld ist, dann sofort weggehen oder stoppen. Wer zu lange dreht, löst eine Überlast aus: Es knallt, die Wachen kommen, und der Regler steht wieder auf null. Im Dunkeln sehen die Wachleute nur so weit, wie ihre Taschenlampe reicht. Nach drei Verwarnungen geht es zurück zum letzten Regler.';

// ---------- 1: Mitte (46×30, Christian + Micha) ----------
const mitte = {
  ...WERK, id: 'm11-werk-mitte', name: 'Umspannwerk Mitte', place: 'Hagen-Mitte, hinter dem Bahnhof',
  intro: 'Hagen ist seit drei Tagen dunkel, weil Christians Mega-Farm in Hildegards Keller das Verbundnetz leergesaugt hat. Die Stadtwerke haben alle Umspannwerke heruntergeregelt und Wachleute davorgestellt. Christian will sein Netz zurück, Micha seine PS3. Also rein ins Umspannwerk Mitte: drei Regler auf Sollwert drehen, dann hat die Innenstadt wieder Strom.',
  hint: `${REGEL} Die Kamera im Hof schaltet ihren Scheinwerfer im Takt an und aus. Christian bekommt die verschlossene Seitentür am Schalthaus auf. Die Werkssirene am Osttor lockt alle in Hörweite an.`,
  texts: {
    success: 'Drei Nadeln im grünen Feld. In der Innenstadt gehen die Ampeln wieder an, alle gleichzeitig auf Rot. Christian schaut aufs Handy: „Hashrate läuft aber.“ Micha schaut auf seins: Die PS3 lädt ein Update.',
    fail: 'Mitte bleibt dunkel.',
    thrown: 'Der Wachmann leuchtet den beiden bis zum letzten Regler hinterher.',
  },
  legend: {
    a: regler('Regler Schalthaus', 5000, 3000, 'Grünes Feld. Wie ein guter Tag im Depot.'),
    b: regler('Regler Leitwarte', 5000, 3000, 'Sollwert erreicht. Speichern nicht vergessen.'),
    c: regler('Regler Trafohalle', 5000, 3000, 'Läuft. Das Netz und die Hashrate.'),
    v: kamera(),
    e: batterien('Aus der Notfallkiste der Stadtwerke. Heute ist Notfall.'),
    s: laerm(art('sirene'), 'Werkssirene', 'TRÖÖÖÖT!', 'Probealarm. Den hört ganz Hagen, sieht aber keiner.'),
    f: fund(art('stoertafel'), 'Störungstafel', 'Störung 1 bis 11: „Keller, Hagen“. Störung 12: „siehe 1 bis 11“.'),
    g: fund('q-kaffee', 'Kaffeeautomat', 'Kein Strom, kein Kaffee. Stefan würde hier zusammenbrechen.'),
  },
  layouts: [{
    id: 'mitte', name: 'Werksgelände Mitte', gate: [2, 22],
    map: plan(46, 30)
      .room(1, 1, 44, 28)
      .block(4, 3, 17, 12).room(5, 4, 16, 11)          // Schalthaus
      .block(26, 3, 41, 13).room(27, 4, 40, 12)        // Leitwarte
      .block(16, 18, 33, 27).room(17, 19, 32, 26)      // Trafohalle
      .put('D', [11, 12], [26, 8], [25, 18], [33, 22], [41, 9]).put('L', [17, 7])
      .room(2, 24, 4, 26, 'P')
      .put('a', [10, 4]).put('b', [39, 4]).put('c', [24, 26])
      .put('v', [22, 9]).put('e', [6, 11]).put('s', [44, 20]).put('f', [28, 12]).put('g', [18, 26])
      .h('T', 15, 6, 12, 3).h('T', 15, 36, 42, 3)      // Trafos im Hof
      .put('T', [21, 2], [22, 2], [8, 20], [9, 20], [38, 24], [39, 24], [20, 21], [21, 21], [28, 21], [29, 21])
      .put('~', [14, 14], [15, 14], [20, 16], [30, 16], [31, 16], [6, 22], [7, 22], [12, 25], [36, 20], [42, 26], [23, 13], [8, 8], [9, 8], [13, 6],
        [30, 6], [31, 6], [35, 10], [36, 10], [22, 23], [23, 23], [30, 24], [2, 8], [43, 4], [12, 18], [36, 27])
      .rows(),
    variants: [{
      id: 'nacht', name: 'Dritte Nacht ohne Strom', desc: 'Eine Streife läuft quer über den Hof, eine zwischen Schalthaus und Leitwarte. In der Leitwarte sitzt ein Posten, in der Trafohalle misst ein Monteur nach.',
      enemies: [
        { type: 'm11-wache', at: [10, 16], dir: 0, patrol: [[10, 16, 2500], [34, 16, 2500]] },
        { type: 'm11-wache', at: [20, 5], dir: 90, patrol: [[20, 5, 3000], [20, 13, 3000]] },
        { type: 'm11-wache', at: [33, 8], dir: 180, look: [180, 90, 0] },
        { type: 'm11-wache', at: [43, 18], dir: 90, patrol: [[43, 18, 3000], [43, 27, 3000]] },
        { type: 'm11-monteur', at: [25, 22], dir: 0, look: [0, 90, 180] },
      ],
    }, {
      id: 'schicht', name: 'Schichtwechsel', desc: 'Die Ablösung ist da, und alle stehen woanders: Eine Streife dreht ihre Runde im Südhof, eine läuft um die Leitwarte, der Monteur ist in die Leitwarte umgezogen. Die Sirene hängt heute am Westzaun.',
      patch: [[44, 20, '.'], [1, 13, 's']],
      enemies: [
        { type: 'm11-wache', at: [14, 14], dir: 180, patrol: [[14, 14, 2500], [5, 14, 2500], [14, 14], [14, 23, 2500]] },
        { type: 'm11-wache', at: [9, 7], dir: 0, look: [0, 90] },
        { type: 'm11-wache', at: [34, 15], dir: 0, patrol: [[34, 15, 3000], [43, 15], [43, 2, 3000], [43, 15]] },
        { type: 'm11-monteur', at: [29, 6], dir: 0, patrol: [[29, 6, 5000], [38, 10, 5000]] },
        { type: 'm11-wache', at: [27, 23], dir: 90, look: [90, 0, 180] },
      ],
    }],
  }],
};

// ---------- 2: Haspe (48×30, Viktor solo): Wachen fliehen vor dem Geruch ----------
// An jedem Regler steht ein Wachmann (blocker: besetzt). Die Lüftungsanlage (clears) verteilt Viktor im ganzen Werk: alle mit
// blocker verlassen das Gelände. Es bleiben der Wachmann mit Schnupfen und der Monteur aus dem Kanalbau.
const SCHNUPFEN = { sus: ['Hatschi! Ist da wer?', 'Ich hör was. Riechen tu ich seit Dienstag nichts.'], talk: ['Hatschi! Ausweis, bitte.', 'Alle rennen raus, keiner sagt mir, warum. Hatschi!', 'Ich riech nichts, ich schmeck nichts. Aber sehen tu ich dich.'], calm: ['Hatschi.'] };
const KANAL = { talk: ['Zwanzig Jahre Kanalbau. Mich schockt nichts mehr.', 'Die Kollegen sind empfindlich. Ich erklär dir derweil den Lastfluss.'], sus: ['Kollege? Die anderen sind draußen.'] };
const haspe = {
  ...WERK, id: 'm11-werk-haspe', name: 'Umspannwerk Haspe', place: 'Hagen-Haspe, an der alten Hütte', solo: 'viktor',
  intro: 'Haspe ist dran, und Viktor geht allein. Die Stadtwerke haben dazugelernt: An jedem der drei Regler steht jetzt ein Wachmann, da kommt keiner dran. Viktor hat seit dem Blackout allerdings einen Vorteil. Ohne Strom gibt es kein warmes Wasser, und ohne warmes Wasser muss er nicht einmal mehr Ausreden erfinden. Mitten im Werk steht die Lüftungsanlage. Wer die auf Umluft stellt, verteilt Viktor im ganzen Gebäude.',
  hint: `Solange ein Wachmann am Regler steht, ist der besetzt. Erst die Lüftungsanlage in der Lüftungszentrale einschalten: Danach verlassen fast alle das Werk. Einer hat Schnupfen und riecht nichts, und der Monteur war früher im Kanalbau. Vor der Zentrale laufen zwei Streifen, drinnen sitzt ein Posten, der abwechselnd zur Tür und zur Wand schaut. ${REGEL} Die Tröte am Westzaun lockt alle in Hörweite an.`,
  texts: {
    success: 'Haspe hat wieder Strom. Die Wachleute stehen draußen vor dem Tor und wollen erst wieder rein, wenn gelüftet ist. Viktor findet, das müsse man mal ausdiskutieren: Die Lüftung lief doch die ganze Zeit.',
    fail: 'Haspe bleibt dunkel.',
    thrown: 'Der Wachmann mit Schnupfen bringt Viktor zurück. Er ist der Einzige, der das kann.',
  },
  legend: {
    a: regler('Regler Halle West', 5500, 2800, 'Sollwert. Ganz ohne Seife.'),
    b: regler('Regler Halle Ost', 5500, 2800, 'Ungeschlagen logisch: erst lüften, dann drehen.'),
    c: regler('Regler Schaltkeller', 5500, 2800, 'Läuft. Und ich hab nicht mal geschwitzt. Glaub ich.'),
    l: { art: art('lueftung'), name: 'Lüftungsanlage', ms: 5000, quiet: true, cp: true, clears: true, clearSay: 'Was ist DAS denn? Ich mach Pause. Draußen!', done: 'Umluft läuft. Es verteilt sich.', say: 'Umluft. Ich teile gern.' },
    e: batterien('Lagen neben einem Raumspray. Das Raumspray lass ich liegen.'),
    s: laerm(art('sirene'), 'Drucklufttröte', 'TRÖÖÖÖT!', 'Lärm stört mich nicht. Mich stört wenig.'),
    f: fund('q-aushang', 'Aushang der Werksleitung', '„Türen und Fenster geschlossen halten.“ Guter Plan. Für mich.'),
    g: fund('q-spind', 'Spind mit Duschzeug', 'Duschgel, original verpackt. Der Mann weiß, wie man Vorräte schont.'),
  },
  layouts: [{
    id: 'haspe', name: 'Werksgelände Haspe', gate: [2, 14],
    map: plan(48, 30)
      .room(1, 1, 46, 28)
      .block(3, 3, 14, 11).room(4, 4, 13, 10)          // Halle West
      .block(19, 3, 30, 12).room(20, 4, 29, 11)        // Lüftungszentrale
      .block(34, 3, 45, 11).room(35, 4, 44, 10)        // Halle Ost
      .block(17, 18, 32, 27).room(18, 19, 31, 26)      // Schaltkeller
      .put('D', [9, 11], [14, 7], [24, 12], [19, 8], [39, 11], [34, 7], [24, 18], [17, 22], [32, 22])
      .room(2, 24, 4, 26, 'P')
      .put('a', [5, 4]).put('b', [43, 4]).put('c', [30, 26]).put('l', [25, 4])
      .put('e', [44, 10]).put('s', [1, 20]).put('f', [20, 11]).put('g', [12, 10])
      .h('T', 15, 5, 11, 3).h('T', 15, 37, 43, 3).put('T', [22, 22], [23, 22], [26, 23], [27, 23], [40, 20], [41, 20], [8, 21], [9, 21])
      .put('~', [22, 7], [23, 7], [27, 10], [21, 5], [16, 5], [17, 10], [32, 6], [31, 14], [18, 14], [24, 15], [25, 15], [12, 18], [36, 24], [37, 24],
        [8, 7], [9, 7], [38, 7], [39, 7], [20, 21], [28, 20], [6, 27], [44, 26], [14, 23], [35, 17], [2, 5], [46, 14])
      .rows(),
    variants: [{
      id: 'dicht', name: 'Fenster zu', desc: 'An jedem Regler steht ein Wachmann. Zwei Streifen laufen vor der Lüftungszentrale, eine davon hat Schnupfen. Drinnen sitzt ein Posten, im Schaltkeller schraubt der Monteur.',
      enemies: [
        { type: 'm11-wache', at: [6, 5], dir: 90, look: [90, 0], blocker: true },
        { type: 'm11-wache', at: [42, 5], dir: 90, look: [90, 180], blocker: true },
        { type: 'm11-wache', at: [29, 25], dir: 180, look: [180, 270], blocker: true },
        { type: 'm11-wache', at: [27, 8], dir: 180, look: [180, 0], blocker: true },
        { type: 'm11-wache', at: [16, 2], dir: 90, patrol: [[16, 2, 2000], [16, 13, 2000]], blocker: true },
        { type: 'm11-wache', at: [17, 16], dir: 0, patrol: [[17, 16, 2500], [33, 16, 2500]], lines: SCHNUPFEN },
        { type: 'm11-monteur', at: [21, 24], dir: 0, look: [0, 270], lines: KANAL },
      ],
    }, {
      id: 'umluft', name: 'Gegenwind', desc: 'Der Posten in der Lüftungszentrale läuft heute zwischen Tür und Anlage hin und her, eine Streife umrundet das Gebäude. Der Wachmann mit Schnupfen läuft zwischen den Hallen, der Monteur misst im Hof.',
      enemies: [
        { type: 'm11-wache', at: [6, 5], dir: 90, look: [90, 0], blocker: true },
        { type: 'm11-wache', at: [42, 5], dir: 90, look: [90, 180], blocker: true },
        { type: 'm11-wache', at: [29, 25], dir: 180, look: [180, 270], blocker: true },
        { type: 'm11-wache', at: [22, 10], dir: 0, patrol: [[22, 10, 3500, 180], [28, 6, 3500, 90]], blocker: true },
        { type: 'm11-wache', at: [17, 2], dir: 0, patrol: [[17, 2, 1500], [32, 2, 1500], [32, 13, 1500], [17, 13, 1500]], blocker: true },
        { type: 'm11-wache', at: [15, 13], dir: 90, patrol: [[15, 13, 2500], [15, 27, 2500]], lines: SCHNUPFEN },
        { type: 'm11-monteur', at: [38, 16], dir: 180, patrol: [[38, 16, 5000], [34, 26, 5000]], lines: KANAL },
      ],
    }],
  }],
};

// ---------- 3: Hohenlimburg (50×32, Hildegard + Ramona): Hunde ----------
const hohenlimburg = {
  ...WERK, id: 'm11-werk-hohenlimburg', name: 'Umspannwerk Hohenlimburg', place: 'Hagen-Hohenlimburg, unterhalb vom Schloss',
  intro: 'In Hohenlimburg haben die Stadtwerke Hunde geholt. Die sehen im Dunkeln nicht weit, aber sie sind schnell, und wenn einer bellt, kommen die Wachleute nachsehen. Hildegard und Ramona gehen trotzdem rein. Hildegard, weil im Schloss seit Tagen die Heizung aus ist und sich das herumgesprochen hat. Ramona, weil ihre Kühltruhe abtaut.',
  hint: `Hunde laufen ihre Runde doppelt so schnell wie Wachleute. Bellt ein Hund, kommen alle in Hörweite zu ihm. ${REGEL} Der Futterautomat am Zwinger rasselt drei Sekunden nach dem Auslösen: Dann rennt alles dorthin, auch die Hunde. Im Lager neben dem Zwinger liegen Batterien.`,
  texts: {
    success: 'Hohenlimburg leuchtet. Oben im Schloss geht die Heizung an, unten bei Ramona die Kühltruhe. Die M&Ms darin waren ohnehin schon aufgetaut, und zwar seit 2019. Hildegard hat dem einen Hund zum Abschied ein Plätzchen gegeben. Der ist jetzt ihrer.',
    fail: 'Hohenlimburg bleibt dunkel.',
    thrown: 'Der Hund bringt die beiden zurück. Er wedelt dabei.',
  },
  legend: {
    a: regler('Regler Leitstand', 5500, 2600, 'So. Und jetzt macht mal einer das Licht im Flur an.'),
    b: regler('Regler Schaltanlage', 5500, 2600, 'Sollwert. Reduziert war der schon lange genug.'),
    c: regler('Regler Trafohaus', 5500, 2600, 'Fertig. Das hätte der Junge auch gekonnt.'),
    e: batterien('Vier Stück. Die halten länger als jede Ehe in der Nachbarschaft.'),
    s: laerm('q-schuessel', 'Futterautomat', 'RASSEL! FUTTER!', 'Wer frisst, bellt nicht.', 14),
    f: fund('q-aushang', 'Dienstplan der Hundestaffel', 'Hundeführer: Dienstag bis Sonntag. Montags passt der Hund auf sich selbst auf.'),
    g: fund(art('powerbank'), 'Powerbank des Wachmanns', 'Aus dem Shop vom Investment-Code. 4.999 Sats, null Prozent Ladung. Er hat zwei gekauft.'),
  },
  layouts: [{
    id: 'hohenlimburg', name: 'Werksgelände Hohenlimburg', gate: [2, 24],
    map: plan(50, 32)
      .room(1, 1, 48, 30)
      .block(3, 3, 16, 10).room(4, 4, 15, 9)           // Leitstand
      .block(22, 3, 35, 12).room(23, 4, 34, 11)        // Schaltanlage
      .block(38, 16, 47, 28).room(39, 17, 46, 27)      // Trafohaus
      .block(8, 18, 20, 27).room(9, 19, 19, 26)        // Zwinger und Lager
      .put('D', [10, 10], [16, 6], [28, 12], [22, 8], [35, 8], [38, 22], [42, 16], [14, 18], [20, 22])
      .room(2, 27, 4, 29, 'P')
      .put('a', [5, 4]).put('b', [33, 4]).put('c', [45, 27])
      .put('e', [18, 26]).put('s', [10, 19]).put('f', [34, 11]).put('g', [39, 17])
      .h('T', 16, 24, 32, 4).put('T', [40, 6], [41, 6], [44, 10], [45, 10], [4, 20], [5, 20], [26, 24], [27, 24], [12, 22], [12, 23], [42, 20], [43, 24])
      .put('~', [19, 5], [20, 5], [18, 12], [12, 13], [13, 13], [6, 13], [30, 14], [31, 14], [37, 12], [38, 12], [44, 14], [24, 21], [30, 21], [31, 21],
        [34, 28], [35, 28], [22, 29], [6, 24], [8, 6], [9, 6], [13, 8], [26, 7], [27, 7], [31, 9], [16, 21], [16, 24], [41, 23], [44, 19], [47, 4], [2, 16])
      .rows(),
    variants: [{
      id: 'streife', name: 'Zwei Hunde, freilaufend', desc: 'Ein Hund läuft den Hof von West nach Ost ab, der andere pendelt vor dem Trafohaus. Dazu eine Streife zwischen Leitstand und Schaltanlage, Posten in der Schaltanlage und im Trafohaus, ein Monteur im Leitstand.',
      enemies: [
        { type: 'm11-hund', at: [8, 14], dir: 0, patrol: [[8, 14, 1200], [43, 14, 1200]] },
        { type: 'm11-hund', at: [36, 15], dir: 90, patrol: [[36, 15, 1500], [36, 29, 1500]] },
        { type: 'm11-wache', at: [18, 2], dir: 90, patrol: [[18, 2, 2500], [18, 11, 2500]] },
        { type: 'm11-wache', at: [28, 8], dir: 90, look: [90, 180, 0] },
        { type: 'm11-wache', at: [42, 22], dir: 180, look: [180, 270, 90] },
        { type: 'm11-wache', at: [24, 18], dir: 0, patrol: [[24, 18, 2500], [33, 26, 2500]] },
        { type: 'm11-monteur', at: [12, 7], dir: 180, look: [180, 90] },
      ],
    }, {
      id: 'gassi', name: 'Gassirunde', desc: 'Der Hundeführer dreht mit einem Hund die große Runde um die Schaltanlage, der zweite Hund bewacht den Zwinger. Im Leitstand sitzt heute ein Wachmann, der Monteur steht im Trafohaus.',
      enemies: [
        { type: 'm11-hund', at: [20, 2], dir: 0, patrol: [[20, 2, 1000], [37, 2, 1000], [37, 14, 1000], [20, 14, 1000]] },
        { type: 'm11-wache', at: [20, 14], dir: 270, patrol: [[20, 14, 1000], [20, 2, 1000], [37, 2, 1000], [37, 14, 1000]] },
        { type: 'm11-hund', at: [8, 17], dir: 0, patrol: [[8, 17, 1500], [22, 17, 1500], [22, 29, 1500], [11, 29, 1500]] },
        { type: 'm11-wache', at: [11, 6], dir: 180, look: [180, 90, 0] },
        { type: 'm11-wache', at: [29, 9], dir: 0, patrol: [[29, 9, 3000], [24, 5, 3000]] },
        { type: 'm11-monteur', at: [41, 25], dir: 0, look: [0, 270] },
        { type: 'm11-wache', at: [36, 20], dir: 90, patrol: [[36, 20, 2500], [36, 29, 2500]] },
      ],
    }],
  }],
};

// ---------- 4: Boele (50×32, Micha solo): Kameras mit dem PS3-Controller hacken ----------
// Der Controller liegt in einem der Spinde der Pförtnerloge (suchen). Jede Kamera lässt sich damit hacken (needs, keep): Ihr
// Scheinwerfer bleibt danach aus. Dazu die ersten Bewegungsmelder.
const HACK = { n: 1, needs: 'controller', keep: true, ms: 3000, quiet: true, done: 'Gehackt. Zeigt jetzt die Wiederholung von gestern.' };
const boele = {
  ...WERK, id: 'm11-werk-boele', name: 'Umspannwerk Boele', place: 'Hagen-Boele, Schaltgebäude', solo: 'micha',
  things: { controller: { art: 'q-controller', label: 'PS3-Controller' } },
  intro: 'In Boele steht kein Hof voller Trafos, sondern ein einziges langes Schaltgebäude, und in dem hängen Kameras. Notstromversorgt, mit Scheinwerfer. Micha geht allein, weil er als Einziger weiß, dass die Anlage auf derselben Hardware läuft wie eine PS3. In der Pförtnerloge liegt ein beschlagnahmter Controller. Mit dem kommt er in jede Kamera.',
  hint: `In einem der Spinde der Pförtnerloge liegt der PS3-Controller. Damit lässt sich jede Kamera aus der Nähe hacken, danach bleibt ihr Scheinwerfer aus. Ohne Hack schaltet er im Takt an und aus: Wer dann im Lichtfleck steht, hat sofort die Wachen am Hals, auch mitten beim Drehen. Bewegungsmelder blinken ebenfalls im Takt, melden aber nur, wer sich bewegt: stehen bleiben, solange sie leuchten. ${REGEL} Die Gegensprechanlage im Westgang lockt alle in Hörweite an.`,
  texts: {
    success: 'Boele ist wieder am Netz. Auf allen Monitoren der Wache läuft jetzt Gran Turismo, Runde 3 von 99. Micha hat den Controller mitgenommen. Der war noch gut.',
    fail: 'Boele bleibt dunkel.',
    thrown: 'Der Wachmann setzt Micha zurück an den letzten Regler. Ohne Speicherstand wäre es schlimmer.',
  },
  legend: {
    a: regler('Regler Schaltraum', 6000, 2500, 'Sollwert. Wie Autosave, nur mit 10.000 Volt.'),
    b: regler('Regler Leitwarte', 6000, 2500, 'Im grünen Bereich. Trophäe freigeschaltet.'),
    c: regler('Regler Trafohalle', 6000, 2500, 'Drin. Das war das Tutorial, oder?'),
    x: { art: 'q-spind', name: 'Spind', kind: 'search', hits: 1, traps: 1, ms: 2500, quiet: true, gives: 'controller', cp: true, done: 'Ein PS3-Controller! Mit Asservaten-Aufkleber.', empty: 'Nur eine Warnweste.', trap: 'Ein Stapel Dienstpläne rutscht raus!', trapMs: 5000, say: 'Original, nicht mal nachgemacht. Den behalt ich.' },
    v: kamera({ a: 4500, b: 4500 }, { ...HACK, say: 'Kreis, Kreis, Dreieck, Start. Standardpasswort.' }),
    w: kamera({ a: 4500, b: 4500, offset: 4500 }, { ...HACK, say: 'Die Firmware ist von 2009. Wie meine.' }),
    m: melder(), n: melder({ offset: 4500 }),
    e: batterien('AA. Passen auch in den Controller, wenn es eng wird.'),
    s: laerm('q-phone', 'Gegensprechanlage', 'KRRRK! PFORTE AN ALLE!', 'Pizza für den Pförtner. Zwölf Stück, Barzahlung.'),
    f: fund('q-tv', 'Monitorwand der Wache', 'Zwölf Bildschirme, auf allen dasselbe: schwarz. Ich seh das eher als Ladebildschirm.'),
    g: fund('q-kiste', 'Asservatenkiste', 'Drei gebrannte Rohlinge, beschriftet mit meiner Handschrift. Zufall.'),
  },
  layouts: [{
    id: 'boele', name: 'Schaltgebäude Boele', gate: [24, 28],
    map: plan(50, 32)
      .room(1, 1, 48, 5).room(1, 26, 48, 30).room(1, 6, 3, 25).room(46, 6, 48, 25)   // Gänge außen herum
      .room(5, 7, 18, 15).room(20, 7, 32, 15).room(34, 7, 44, 15)                    // Pförtnerloge, Schaltraum, Leitwarte
      .room(5, 17, 44, 19)                                                           // Mittelflur
      .room(5, 21, 20, 24).room(22, 21, 44, 24)                                      // Lager, Trafohalle
      .put('D', [4, 11], [12, 16], [26, 16], [39, 16], [26, 6], [45, 11], [12, 20], [33, 20], [33, 25], [45, 18], [4, 18], [19, 11])
      .room(23, 27, 25, 29, 'P')
      .h('x', 7, 7, 13, 2)
      .put('a', [31, 8]).put('b', [43, 8]).put('c', [43, 21])
      .put('v', [28, 7], [41, 21], [2, 21]).put('w', [41, 7], [24, 17])
      .put('m', [36, 3]).put('n', [47, 21])
      .put('e', [6, 24]).put('s', [1, 8]).put('f', [35, 15]).put('g', [19, 21])
      .put('T', [22, 9], [22, 10], [24, 13], [25, 13], [36, 10], [37, 10], [28, 23], [29, 23], [36, 22], [37, 22], [10, 23], [11, 23])
      .put('~', [9, 12], [10, 12], [16, 9], [6, 14], [28, 11], [29, 11], [30, 13], [40, 12], [41, 12], [38, 14], [14, 18], [20, 18], [30, 18], [36, 18], [41, 18],
        [15, 22], [16, 22], [24, 22], [32, 23], [40, 23], [10, 3], [11, 3], [20, 2], [30, 4], [42, 2], [2, 14], [47, 14], [8, 28], [14, 29], [34, 28], [42, 28], [18, 27])
      .rows(),
    variants: [{
      id: 'nachtschicht', name: 'Nachtschicht', desc: 'Der Pförtner sitzt in seiner Loge und schaut alle paar Sekunden aufs Handy. Eine Streife läuft den Mittelflur ab, eine den Nordgang. In der Leitwarte sitzt ein Posten, in der Trafohalle der Monteur.',
      enemies: [
        { type: 'm11-wache', at: [15, 12], dir: 180, look: [180, 270], takt: { a: 9000, b: 6000, dir: 90 } },
        { type: 'm11-wache', at: [7, 18], dir: 0, patrol: [[7, 18, 2500], [42, 18, 2500]] },
        { type: 'm11-wache', at: [5, 3], dir: 0, patrol: [[5, 3, 2500], [44, 3, 2500]] },
        { type: 'm11-wache', at: [38, 12], dir: 270, look: [270, 0, 180] },
        { type: 'm11-monteur', at: [31, 22], dir: 0, look: [0, 180] },
        { type: 'm11-wache', at: [36, 29], dir: 0, patrol: [[36, 29, 3000], [45, 29, 3000]] },
      ],
    }, {
      id: 'wartung', name: 'Wartungstag', desc: 'Der Monteur prüft im Schaltraum die Anlage, die Leitwarte ist dafür leer. Zwei Streifen laufen gegeneinander um das Gebäude, der Pförtner steht im Mittelflur.',
      enemies: [
        { type: 'm11-wache', at: [9, 18], dir: 0, look: [0, 180], takt: { a: 9000, b: 6000, dir: 90 } },
        { type: 'm11-monteur', at: [24, 10], dir: 0, patrol: [[24, 10, 6000, 0], [29, 14, 6000, 270]] },
        { type: 'm11-wache', at: [2, 3], dir: 0, patrol: [[2, 3, 1500], [47, 3, 1500], [47, 24, 1500], [47, 3, 1500]] },
        { type: 'm11-wache', at: [2, 24], dir: 270, patrol: [[2, 24, 1500], [2, 7, 1500]] },
        { type: 'm11-wache', at: [39, 23], dir: 180, patrol: [[39, 23, 3000], [30, 22, 3000]] },
        { type: 'm11-wache', at: [44, 29], dir: 180, patrol: [[44, 29, 3000], [33, 29, 3000]] },
      ],
    }],
  }],
};

// ---------- 5: Eilpe (52×34, Christian + Viktor): Stefan dreht einen Regler wieder runter ----------
// Die Volme teilt das Gelände, zwei Stege führen hinüber (Bewegungsmelder). Stefan läuft eine feste Runde und kommt dabei am Regler
// der Trafohalle vorbei: Steht der auf Sollwert, dreht er ihn zurück (resets). Den also zuletzt, wenn Stefan gerade weg ist.
const eilpe = {
  ...WERK, id: 'm11-werk-eilpe', name: 'Umspannwerk Eilpe', place: 'Hagen-Eilpe, an der Volme',
  lines: { stefan: STEFAN },
  intro: 'In Eilpe liegt das Werk auf beiden Seiten der Volme, und auf den Stegen hängen Bewegungsmelder. Das eigentliche Problem heißt Stefan. Er hat erkannt, dass ein Blackout das Ende des Kapitalismus ist, und sorgt dafür, dass es dabei bleibt: Auf seiner Runde dreht er jeden Regler, an dem er vorbeikommt, wieder runter. Christian und Viktor müssen also drei Regler so drehen, dass alle drei gleichzeitig stehen.',
  hint: `Alle drei Regler müssen gleichzeitig auf Sollwert stehen. Stefan läuft von der Trafohalle über den Oststeg ans Nordufer und zurück. Am Regler der Trafohalle bleibt er stehen und dreht ihn runter. Den also zuletzt drehen, wenn Stefan gerade drüben ist. ${REGEL} Die Bewegungsmelder an den Stegen melden nur, wer sich bewegt, solange sie leuchten. Die Schiffsglocke am Wehr lockt alle in Hörweite an.`,
  texts: {
    success: 'Eilpe leuchtet, auf beiden Seiten der Volme. Stefan steht vor dem Regler und will ihn runterdrehen, aber Viktor diskutiert das gerade mit ihm aus. Seit vierzig Minuten. Christian rechnet derweil vor, was der Blackout das Kollektiv gekostet hat: plus 70 Prozent.',
    fail: 'Eilpe bleibt dunkel.',
    thrown: 'Stefan begleitet die beiden zurück und erklärt unterwegs den Mehrwert.',
  },
  legend: {
    a: regler('Regler Schalthaus Nord', 6000, 2500, 'Sollwert. Das Nordufer ist schon mal solvent.'),
    b: regler('Regler Leitwarte', 6000, 2500, 'Steht. Solange keiner dran dreht, der Prinzipien hat.'),
    c: regler('Regler Trafohalle', 6000, 2500, 'Jetzt schnell weg, bevor Stefan das mitbekommt.'),
    m: melder(), n: melder({ offset: 4500 }),
    e: batterien('Die lagen bei Stefans Flugblättern. Jetzt sind sie Volkseigentum. Meins.'),
    s: laerm('q-mikro', 'Schiffsglocke am Wehr', 'DONG! DONG! DONG!', 'Glocke. An der Wall Street läutet man die auch.'),
    f: fund('q-zettel', 'Stefans Flugblatt', '„Licht aus für alle statt Strom für wenige.“ Gedruckt vor dem Blackout, offensichtlich.'),
    g: fund('q-kaffee', 'Campingkocher mit Kanne', 'Bulletproof Coffee auf Gas. Der Mann ist vorbereitet.'),
  },
  layouts: [{
    id: 'eilpe', name: 'Werksgelände an der Volme', gate: [2, 26],
    map: plan(52, 34)
      .room(1, 1, 50, 32)
      .room(1, 15, 50, 17, 'W').room(10, 15, 12, 17).room(38, 15, 40, 17)            // Volme mit zwei Stegen
      .block(4, 3, 16, 11).room(5, 4, 15, 10)          // Schalthaus Nord
      .block(30, 3, 46, 11).room(31, 4, 45, 10)        // Leitwarte
      .block(18, 21, 34, 30).room(19, 22, 33, 29)      // Trafohalle
      .put('D', [10, 11], [16, 7], [38, 11], [30, 7], [26, 21], [18, 25], [34, 25])
      .room(2, 28, 4, 30, 'P')
      .put('a', [6, 4]).put('b', [44, 4]).put('c', [28, 22])
      .put('m', [11, 14]).put('n', [39, 18])
      .put('e', [32, 29]).put('s', [50, 19]).put('f', [20, 22]).put('g', [42, 20])
      .put('T', [20, 5], [21, 5], [24, 9], [25, 9], [22, 26], [23, 26], [30, 26], [31, 26], [44, 24], [45, 24], [8, 22], [9, 22], [14, 27], [48, 6])
      .put('~', [18, 13], [19, 13], [26, 12], [27, 12], [33, 13], [44, 13], [6, 13], [8, 7], [9, 7], [12, 5], [34, 6], [35, 6], [40, 8], [41, 8],
        [14, 19], [15, 19], [22, 19], [30, 19], [36, 20], [44, 19], [6, 24], [7, 24], [12, 30], [24, 24], [26, 27], [37, 28], [38, 28], [46, 29], [2, 20], [28, 2])
      .rows(),
    variants: [{
      id: 'niedrigwasser', name: 'Niedrigwasser', desc: 'Beide Stege sind frei. Stefan pendelt zwischen Trafohalle und Nordufer. Ein Hund läuft das Nordufer ab, einer den Südhof. Posten im Schalthaus, Streifen in der Leitwarte und im Südhof, ein Monteur in der Trafohalle.',
      enemies: [
        { type: 'stefan', at: [28, 23], dir: 270, resets: true, patrol: [[28, 23, 6000, 270], [39, 19, 1500], [39, 13, 5000, 180], [39, 19, 1500]] },
        { type: 'm11-hund', at: [18, 12], dir: 0, patrol: [[18, 12, 1200], [28, 13, 1200]] },
        { type: 'm11-hund', at: [36, 21], dir: 0, patrol: [[36, 21, 1200], [48, 30, 1200]] },
        { type: 'm11-wache', at: [12, 8], dir: 180, look: [180, 270] },
        { type: 'm11-wache', at: [33, 5], dir: 0, patrol: [[33, 5, 4000], [43, 9, 4000]] },
        { type: 'm11-wache', at: [10, 19], dir: 0, patrol: [[10, 19, 3000], [16, 19, 3000]] },
        { type: 'm11-wache', at: [43, 22], dir: 90, patrol: [[43, 22, 3000], [43, 30, 3000]] },
        { type: 'm11-monteur', at: [22, 28], dir: 0, look: [0, 270] },
      ],
    }, {
      id: 'hochwasser', name: 'Hochwasser', desc: 'Die Volme hat den Weststeg überspült. Dafür liegt in der Mitte ein Bohlensteg, und über den läuft jetzt auch Stefan. Der Monteur sichert das Nordufer, die Hunde laufen beide im Süden.',
      patch: [[10, 15, 'W'], [11, 15, 'W'], [12, 15, 'W'], [10, 16, 'W'], [11, 16, 'W'], [12, 16, 'W'], [10, 17, 'W'], [11, 17, 'W'], [12, 17, 'W'],
        [24, 15, '.'], [25, 15, '.'], [24, 16, '.'], [25, 16, '.'], [24, 17, '.'], [25, 17, '.'], [11, 14, '.'], [23, 14, 'm']],
      enemies: [
        { type: 'stefan', at: [28, 23], dir: 270, resets: true, patrol: [[28, 23, 6000, 270], [25, 19, 1500], [25, 13, 5000, 0], [25, 19, 1500]] },
        { type: 'm11-hund', at: [6, 19], dir: 0, patrol: [[6, 19, 1200], [16, 20, 1200]] },
        { type: 'm11-hund', at: [36, 21], dir: 0, patrol: [[36, 21, 1200], [48, 30, 1200]] },
        { type: 'm11-wache', at: [12, 8], dir: 180, look: [180, 270] },
        { type: 'm11-wache', at: [36, 8], dir: 0, look: [0, 180, 90] },
        { type: 'm11-wache', at: [44, 13], dir: 180, patrol: [[44, 13, 3000], [32, 13, 3000]] },
        { type: 'm11-wache', at: [10, 21], dir: 0, patrol: [[10, 21, 3000], [16, 26, 3000]] },
        { type: 'm11-monteur', at: [14, 13], dir: 0, patrol: [[14, 13, 5000], [20, 2, 5000]] },
      ],
    }],
  }],
};

// ---------- 6: Wehringhausen (48×32, Ramona solo): Stefan geht von selbst hin ----------
// Stefan dreht jeden Regler zurück, der länger als 60 s auf Sollwert steht (resetAfter), egal wo. Ramona muss alle drei in einem Zug
// schaffen. Dazu Hunde, Bewegungsmelder und zwei Kameras vor den Türen.
const wehringhausen = {
  ...WERK, id: 'm11-werk-wehringhausen', name: 'Umspannwerk Wehringhausen', place: 'Hagen-Wehringhausen, Hinterhof der Lange Straße', solo: 'ramona',
  lines: { stefan: STEFAN },
  intro: 'Wehringhausen ist Stefans Viertel, und Stefan hat dazugelernt. Er wartet nicht mehr, bis er zufällig an einem Regler vorbeikommt: Steht einer länger als eine Minute auf Sollwert, geht er hin und dreht ihn runter. Ramona geht allein. Bei ihr im Laden ist seit dem Blackout alles reduziert, weil die Kasse nicht mehr rechnet. Das muss aufhören.',
  hint: `Alle drei Regler müssen gleichzeitig auf Sollwert stehen, und Stefan dreht jeden zurück, der länger als 60 Sekunden steht. Also erst den Weg ansehen, dann alle drei in einem Zug. Wer Stefan festsetzt, gewinnt Zeit. Kameras leuchten vor der Schalthalle und vor dem Trafokeller, Bewegungsmelder blinken in den Durchgängen: stehen bleiben, solange sie leuchten. ${REGEL} Die Feierabendsirene am Nordzaun lockt alle in Hörweite an.`,
  texts: {
    success: 'Wehringhausen hat Strom. Ramonas Kasse rechnet wieder, und zwar als Erstes den Schaden aus. Stefan steht vor dem letzten Regler und kommt nicht dran: Ramona hat ein Schild davorgehängt. „Alles muss raus. Außer dem Strom.“',
    fail: 'Wehringhausen bleibt dunkel.',
    thrown: 'Stefan bringt Ramona zurück und fragt, ob sie schon mal über eine Genossenschaft nachgedacht hat.',
  },
  legend: {
    a: regler('Regler Altbau', 6000, 2300, 'Sollwert. Den Regler gab es früher mal für die Hälfte.'),
    b: regler('Regler Schalthalle', 6000, 2300, 'Steht. Mindestens haltbar bis in einer Minute.'),
    c: regler('Regler Trafokeller', 6000, 2300, 'Drei für zwei. Feierabend!'),
    v: kamera(), w: kamera({ offset: 4500 }),
    m: melder(), n: melder({ offset: 4500 }),
    e: batterien('Abgelaufen 2021. Also quasi neu.'),
    s: laerm(art('sirene'), 'Feierabendsirene', 'FEIERABEND!', 'Feierabend! Für die anderen.'),
    f: fund('q-sign', 'Stefans Transparent', '„Enteignet die Stadtwerke“. Darunter, kleiner: „Spenden bitte bar“.'),
    g: fund('q-box', 'Karton aus Ramonas Laden', 'Mein Restposten! Den hat er als Barrikade genommen.'),
  },
  layouts: [{
    id: 'wehringhausen', name: 'Hinterhof-Werk Wehringhausen', gate: [2, 24],
    map: plan(48, 32)
      .room(1, 1, 46, 30)
      .block(5, 4, 18, 13).room(6, 5, 17, 12)          // Altbau
      .block(24, 4, 42, 12).room(25, 5, 41, 11)        // Schalthalle
      .block(22, 19, 42, 28).room(23, 20, 41, 27)      // Trafokeller
      .block(6, 18, 15, 27).room(7, 19, 14, 26)        // Werkstatt
      .put('D', [12, 13], [18, 8], [33, 12], [24, 8], [32, 19], [22, 23], [15, 22], [10, 18], [42, 23])
      .room(2, 27, 4, 29, 'P')
      .put('a', [7, 5]).put('b', [40, 5]).put('c', [40, 27])
      .put('v', [31, 14]).put('w', [30, 17]).put('m', [21, 9], [44, 9]).put('n', [19, 24])
      .put('e', [8, 26]).put('s', [22, 1]).put('f', [34, 11]).put('g', [13, 19])
      .put('T', [10, 8], [11, 8], [30, 8], [31, 8], [36, 9], [28, 23], [29, 23], [34, 24], [35, 24], [10, 22], [3, 8], [3, 9], [44, 18])
      .put('~', [14, 6], [15, 6], [8, 10], [27, 6], [28, 6], [38, 7], [26, 10], [25, 22], [26, 25], [38, 22], [37, 26], [12, 24], [9, 20],
        [20, 5], [21, 13], [22, 15], [36, 15], [37, 15], [44, 14], [26, 16], [17, 16], [18, 20], [19, 28], [20, 28], [8, 15], [9, 15], [44, 26], [2, 20], [12, 2], [30, 2], [44, 3])
      .rows(),
    variants: [{
      id: 'plenum', name: 'Nach dem Plenum', desc: 'Stefan pendelt quer über den Hof. Ein Hund läuft die Westseite ab, einer die Ostseite. Posten in der Schalthalle und im Altbau, Streifen im Trafokeller und am Nordzaun, der Monteur in der Werkstatt.',
      enemies: [
        { type: 'stefan', at: [20, 16], dir: 0, resets: true, resetAfter: 60_000, patrol: [[20, 16, 4000], [43, 16, 4000]] },
        { type: 'm11-hund', at: [3, 15], dir: 0, patrol: [[3, 15, 1200], [18, 15, 1200]] },
        { type: 'm11-hund', at: [45, 19], dir: 90, patrol: [[45, 19, 1200], [45, 29, 1200]] },
        { type: 'm11-wache', at: [32, 9], dir: 0, look: [0, 180, 90] },
        { type: 'm11-wache', at: [26, 21], dir: 0, patrol: [[26, 21, 3000], [36, 26, 3000]] },
        { type: 'm11-wache', at: [14, 9], dir: 180, look: [180, 270] },
        { type: 'm11-wache', at: [24, 2], dir: 0, patrol: [[24, 2, 2500], [44, 2, 2500]] },
        { type: 'm11-monteur', at: [11, 24], dir: 0, look: [0, 270] },
      ],
    }, {
      id: 'mahnwache', name: 'Mahnwache', desc: 'Stefan hält am Nordzaun Mahnwache und läuft von dort nach Süden. Die Hunde laufen beide im Südhof, die Streife ist aus dem Trafokeller in die Schalthalle gewechselt.',
      enemies: [
        { type: 'stefan', at: [20, 2], dir: 90, resets: true, resetAfter: 60_000, patrol: [[20, 2, 5000, 90], [20, 29, 5000, 270]] },
        { type: 'm11-hund', at: [17, 29], dir: 0, patrol: [[17, 29, 1200], [44, 29, 1200]] },
        { type: 'm11-hund', at: [3, 15], dir: 90, patrol: [[3, 15, 1200], [3, 20, 1200]] },
        { type: 'm11-wache', at: [27, 8], dir: 0, patrol: [[27, 8, 3000], [38, 10, 3000]] },
        { type: 'm11-wache', at: [36, 21], dir: 180, look: [180, 90] },
        { type: 'm11-wache', at: [14, 9], dir: 180, look: [180, 270] },
        { type: 'm11-wache', at: [18, 15], dir: 180, patrol: [[18, 15, 2500], [5, 15, 2500]] },
        { type: 'm11-monteur', at: [44, 12], dir: 90, patrol: [[44, 12, 5000], [44, 16, 5000]] },
      ],
    }],
  }],
};

// ---------- 7: Worringen (64×40, alle fünf): mit der Schanze als Ziel ----------
// Drei Regler weit auseinander, Stefan dreht jeden zurück, der länger als 40 s steht: Das geht nur, wenn sich die fünf aufteilen.
// Viertes Ziel ist der Abgang zur Schanze in der Übergabestation (den lässt Stefan in Ruhe).
const worringen = {
  ...WERK, id: 'm11-werk-worringen', name: 'Umspannwerk Worringen', place: 'Köln-Worringen, Übergabestation zur Schanze', units: 5,
  objective: { type: 'do', label: 'Drei Regler auf Sollwert und die Schanze ans Netz', art: art('abgang') },
  lines: { stefan: STEFAN },
  intro: 'Das siebte Werk steht in Worringen, und es ist das größte. Von hier geht die Leitung zur Schanze. Stefan ist extra hergekommen und dreht jeden Regler zurück, der länger als vierzig Sekunden auf Sollwert steht. Allein schafft das keiner. Also gehen alle fünf: Drei drehen gleichzeitig, und in der Übergabestation legt jemand den Abgang zur Schanze um. Erst wenn alles zugleich steht, hat Worringen wieder Strom.',
  hint: `Die drei Regler stehen im Schalthaus oben links, in der Leitwarte oben in der Mitte und in der Trafohalle unten links. Sie müssen gleichzeitig auf Sollwert stehen, zusammen mit dem Abgang zur Schanze in der Übergabestation rechts. Stefan dreht jeden Regler zurück, der länger als 40 Sekunden steht: aufteilen und fast gleichzeitig drehen. Den Abgang lässt er in Ruhe. ${REGEL} Hunde, Kameras und Bewegungsmelder wie in den anderen Werken. Der Gong der Kantine lockt alle in Hörweite an.`,
  texts: {
    success: 'Der Abgang rastet ein, und auf der Schanze geht das Flutlicht an. Sieben Werke, sieben Stadtteile. Hildegard zählt durch, ob noch alle fünf da sind. Christian sagt, die Hashrate laufe übrigens immer noch. Keiner antwortet ihm.',
    fail: 'Worringen bleibt dunkel, die Schanze auch.',
    thrown: 'Die Wache bringt euch zurück an den letzten Regler.',
  },
  legend: {
    a: regler('Regler Schalthaus', 6000, 2300, 'Schalthaus steht!'),
    b: regler('Regler Leitwarte', 6000, 2300, 'Leitwarte steht!'),
    c: regler('Regler Trafohalle', 6000, 2300, 'Trafohalle steht!'),
    z: { art: art('abgang'), name: 'Abgang Schanze', ms: 8000, quiet: true, goal: true, cp: true, done: 'Die Schanze hängt am Netz!', say: 'Die Schanze zuerst. Der Rest von Worringen darf danach.' },
    v: kamera(), w: kamera({ offset: 4500 }),
    m: melder(), n: melder({ offset: 4500 }),
    e: batterien('Kantinenvorrat. Stand neben dem Dosenbier.'),
    s: laerm('q-mikro', 'Kantinengong', 'GONG! ESSEN FASSEN!', 'Mittag! Danach ist Mittagsruhe.', 14),
    f: fund('q-aushang', 'Lageplan des Verbundnetzes', 'Sieben rote Kreise. Und ein Pfeil auf einen Keller in Hagen: „HIER“.'),
    g: fund('q-dose', 'Dosenbier im Kantinenkühlschrank', 'Warm. Der Blackout hat keine Gewinner.'),
  },
  layouts: [{
    id: 'worringen', name: 'Werk Worringen mit Übergabestation', gate: [2, 20],
    map: plan(64, 40)
      .room(1, 1, 62, 38)
      .block(4, 3, 18, 12).room(5, 4, 17, 11)          // Schalthaus
      .block(24, 3, 40, 11).room(25, 4, 39, 10)        // Leitwarte
      .block(6, 24, 22, 35).room(7, 25, 21, 34)        // Trafohalle
      .block(28, 18, 42, 30).room(29, 19, 41, 29)      // Kantine und Lager
      .block(48, 14, 60, 36).room(49, 15, 59, 35)      // Übergabestation zur Schanze
      .put('D', [11, 12], [18, 7], [32, 11], [24, 7], [40, 7], [14, 24], [22, 29], [35, 18], [28, 24], [42, 24], [48, 20], [54, 14], [48, 31])
      .room(2, 16, 4, 18, 'P')
      .put('a', [6, 4]).put('b', [38, 4]).put('c', [8, 34]).put('z', [58, 34])
      .put('v', [21, 9], [45, 22]).put('w', [16, 22]).put('m', [44, 5], [24, 32]).put('n', [52, 12], [45, 33])
      .put('e', [30, 29], [59, 15]).put('s', [41, 19]).put('f', [26, 10]).put('g', [29, 19])
      .h('T', 15, 8, 20, 4).h('T', 14, 30, 42, 4).v('T', 53, 19, 31, 4).v('T', 56, 19, 31, 4)
      .put('T', [12, 28], [13, 28], [16, 31], [17, 31], [34, 23], [35, 23], [34, 26], [35, 26], [44, 34], [45, 36], [26, 36], [27, 36], [46, 9], [47, 9], [56, 6], [57, 6])
      .put('~', [9, 7], [10, 7], [14, 9], [28, 6], [29, 6], [34, 8], [35, 8], [10, 30], [11, 30], [18, 27], [19, 33], [31, 21], [38, 21], [32, 27], [39, 27],
        [51, 17], [51, 24], [51, 29], [58, 22], [58, 28], [55, 33], [20, 2], [21, 13], [22, 17], [10, 18], [11, 18], [25, 21], [25, 27], [44, 16], [45, 28],
        [3, 22], [3, 30], [30, 33], [36, 34], [42, 37], [50, 3], [60, 9], [61, 20], [46, 2], [14, 37], [5, 37], [44, 12])
      .rows(),
    variants: [{
      id: 'vollschicht', name: 'Volle Schicht', desc: 'Stefan pendelt in der Mitte des Geländes. Drei Hunde, sieben Wachleute, zwei Monteure. In jedem Gebäude sitzt ein Posten, auf dem Hof laufen die Streifen über Kreuz.',
      enemies: [
        { type: 'stefan', at: [26, 14], dir: 0, resets: 'abc', resetAfter: 40_000, patrol: [[26, 14, 3000], [44, 15, 3000]] },
        { type: 'm11-hund', at: [26, 22], dir: 180, patrol: [[26, 22, 1200], [11, 22, 1200]] },
        { type: 'm11-hund', at: [44, 3], dir: 90, patrol: [[44, 3, 1200], [44, 11, 1200], [61, 11, 1200], [44, 11, 1200]] },
        { type: 'm11-hund', at: [26, 37], dir: 0, patrol: [[26, 37, 1200], [46, 31, 1200]] },
        { type: 'm11-wache', at: [13, 8], dir: 180, look: [180, 270, 90] },
        { type: 'm11-wache', at: [32, 7], dir: 90, look: [90, 0, 180] },
        { type: 'm11-wache', at: [15, 30], dir: 180, look: [180, 90, 270] },
        { type: 'm11-wache', at: [55, 24], dir: 90, patrol: [[55, 24, 3000], [55, 34, 3000]] },
        { type: 'm11-wache', at: [21, 2], dir: 90, patrol: [[21, 2, 2500], [22, 22, 2500]] },
        { type: 'm11-wache', at: [45, 18], dir: 90, patrol: [[45, 18, 2500], [45, 30, 2500]] },
        { type: 'm11-wache', at: [50, 12], dir: 0, patrol: [[50, 12, 2500], [61, 12, 2500]] },
        { type: 'm11-monteur', at: [36, 24], dir: 180, look: [180, 90] },
        { type: 'm11-monteur', at: [51, 20], dir: 0, look: [0, 90] },
      ],
    }, {
      id: 'schanzenfest', name: 'Stefan hält eine Rede', desc: 'Stefan steht vor der Kantine und hält eine Rede über den Strom. Alle paar Minuten läuft er nach Westen und wieder zurück. Die Hunde laufen heute außen am Zaun entlang, in der Übergabestation sitzen zwei Posten.',
      enemies: [
        { type: 'stefan', at: [35, 16], dir: 90, resets: 'abc', resetAfter: 40_000, patrol: [[35, 16, 6000, 90], [22, 15, 3000]] },
        { type: 'm11-hund', at: [2, 2], dir: 0, patrol: [[2, 2, 1200], [61, 2, 1200]] },
        { type: 'm11-hund', at: [61, 37], dir: 180, patrol: [[61, 37, 1200], [24, 37, 1200]] },
        { type: 'm11-hund', at: [2, 36], dir: 270, patrol: [[2, 36, 1200], [2, 25, 1200]] },
        { type: 'm11-wache', at: [9, 9], dir: 0, patrol: [[9, 9, 3000], [15, 6, 3000]] },
        { type: 'm11-wache', at: [36, 8], dir: 180, look: [180, 270, 90] },
        { type: 'm11-wache', at: [15, 27], dir: 180, patrol: [[15, 27, 3000], [18, 33, 3000]] },
        { type: 'm11-wache', at: [51, 33], dir: 0, look: [0, 270] },
        { type: 'm11-wache', at: [55, 17], dir: 180, look: [180, 90] },
        { type: 'm11-wache', at: [24, 20], dir: 90, patrol: [[24, 20, 2500], [24, 30, 2500]] },
        { type: 'm11-wache', at: [45, 6], dir: 90, patrol: [[45, 6, 2500], [45, 20, 2500]] },
        { type: 'm11-monteur', at: [31, 25], dir: 0, look: [0, 270] },
        { type: 'm11-monteur', at: [20, 8], dir: 90, patrol: [[20, 8, 5000], [22, 18, 5000]] },
      ],
    }],
  }],
};

export const WERKE = [mitte, haspe, hohenlimburg, boele, eilpe, wehringhausen, worringen];
