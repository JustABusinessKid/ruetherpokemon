// Termin mit Krämers: Das Wellness-Wochenende (72×56, Viktor). Krämers können nicht, weil der Gutschein fürs Wellnesshotel sonst verfällt.
// Viktor löst ihn vorher ein: Bademantel (Umkleide) → Gutschein aus dem Fach am Empfang → Massage, Moorbad, Aufguss durchliegen (je ein Stempel)
// → volle Stempelkarte am Empfang abgeben. Die Anwendungen dauern lang: Wird Viktor dabei festgequatscht, fängt sie von vorn an.
// Im Bademantel ist er Gast: Das Personal beachtet ihn nicht mehr. Die Liegenwächter sind selbst Gäste, die stört jeder; Krämers kennen ihn.
// Vom Moorbad (oben links) in die Sauna (oben rechts) führen drei Wege: Flur, Schwimmbad und Garten. Vom Flur zum Empfang drei: Umkleide,
// Saftbar, Technikgang. Der Gong im Schwimmbad lockt alle aus dem Saunabereich.
import { fuehrung } from '../schritte.js';
import { plan, BIG } from './plan.js';

const LIEGEN = { ms: 8000, quiet: true };
export default {
  ...BIG, id: 'kr-wellness', name: 'Das Wellness-Wochenende', place: 'Wellnesshotel im Mittelgebirge, vier Sterne (gefühlt)', theme: 'wellness', solo: 'viktor',
  objective: { type: 'regie', label: 'Krämers Gutschein einlösen', art: 'q-gutschein' },
  regie: fuehrung({
    schritte: [
      { ch: 's', text: 'Bademantel anziehen: Umkleide, links' },
      { ch: 'g', text: 'Krämers Gutschein: Fach am Empfang' },
      { ch: 'm', text: 'Massage durchliegen: Massage 2, Mitte' },
      { ch: 'o', text: 'Moorbad durchliegen: oben links' },
      { ch: 'a', text: 'Aufguss durchsitzen: Sauna, oben rechts' },
      { ch: 'e', text: 'Stempelkarte abgeben: Empfang, unten' },
    ],
    tarnung: { ab: 0, typen: ['kurempfang', 'bademeister', 'masseurin'], text: 'Im Bademantel ist Viktor Gast. Nur Liegenwächter und Krämers stört er noch.' },
  }),
  intro: 'Krämers können nicht, weil sie ins Wellnesshotel müssen: Der Gutschein verfällt sonst. Viktor löst ihn vorher ein. Dafür muss er alle drei Anwendungen an einem Nachmittag durchliegen.',
  hint: 'Folge der goldenen Spur, oben steht der nächste Schritt. Bei den Anwendungen liegen bleiben, bis der Stempel da ist. Wer über seine Liege wacht, quatscht Viktor fest.',
  texts: {
    success: 'Massage, Moor, Aufguss: drei Stempel an einem Nachmittag. Der Gutschein ist eingelöst, Krämers Wochenende ist frei. Viktor hat noch nie so hart gelegen.',
    fail: 'Der Gutschein gilt noch. Krämers müssen leider ins Wellnesshotel.',
  },
  // Krämers reden hier über das Hotel statt über Apotheke und Resort
  lines: {
    maita: { sus: ['Ach. Ihr seid auch hier?'], talk: ['Wir bekommen das Upgrade. Das steht uns zu, wir waren schon zweimal hier.', 'Ihr auch hier? Mit Gutschein, nehme ich an.', 'Die Suite hat Bergblick. Also seitlich, wenn man sich vorbeugt.'], calm: ['Ich muss zum Empfang. Wegen des Upgrades.'] },
    joerg: { sus: ['Moment. Kennen wir uns nicht?'], talk: ['Beim Aufguss kommt es auf die Wedeltechnik an. Ich zeig das mal.', 'Menthol ist im Grunde ein Arzneistoff. Da kenn ich mich aus.', 'Neunzig Grad. Das hab ich dem Bademeister erst mal erklärt.'], calm: ['Ich muss dem Bademeister noch was erklären.'] },
    jana: { talk: ['Weißt du das WLAN-Passwort?', 'Im Ruheraum ist kein Netz. Wie soll man da ruhen.', 'Mach mal ein Foto. Nee, von mir. Im Bademantel.'] },
    finn: { talk: ['Hier ist kein WLAN. Nur Edge.', 'WLAN kostet extra. Frag Papa.', 'Bin gleich AFK. Also noch mehr.'] },
  },
  things: {
    gutschein: { art: 'q-gutschein', label: 'Gutschein' }, stempel1: { art: 'q-stempelkarte', label: 'Stempel 1/3' },
    stempel2: { art: 'q-stempelkarte', label: 'Stempel 2/3' }, stempel3: { art: 'q-stempelkarte', label: 'Stempel 3/3' },
  },
  legend: {
    s: { art: 'q-spind', name: 'Spind mit Bademantel', ms: 2000, quiet: true, done: 'Bademantel an!', say: 'Bademantel und Schlappen. Duschen steht nicht auf dem Gutschein.' },
    g: { art: 'q-gutscheinfach', name: 'Fach „Krämer“', ms: 3000, quiet: true, gives: 'gutschein', done: 'Krämers Gutschein!', say: 'Übertragbar, nicht auszahlbar. Ich bin die Übertragung.' },
    m: { ...LIEGEN, art: 'q-massageliege', name: 'Massageliege', needs: 'gutschein', gives: 'stempel1', done: 'Durchgelegen. Erster Stempel!', say: 'Fünfzig Minuten liegen. Dafür trainiere ich seit Jahren.' },
    o: { ...LIEGEN, art: 'q-moorwanne', name: 'Moorwanne', needs: 'stempel1', gives: 'stempel2', done: 'Durchgelegen. Zweiter Stempel!', say: 'Moor ist rechtlich gesehen Erde. Das zählt also nicht als Baden.' },
    a: { ...LIEGEN, ms: 9000, art: 'q-aufgusskuebel', name: 'Saunabank, unterste Stufe', needs: 'stempel2', gives: 'stempel3', done: 'Durchgesessen. Dritter Stempel!', say: 'Drei Stufen, ich sitze unten. Und wer hier schwitzt, muss danach nicht duschen. Das war schon Wasser.' },
    e: { art: 'q-stempel', name: 'Tresen am Empfang', ms: 3000, quiet: true, needs: 'stempel3', goal: true, done: 'Abgegeben!', say: 'Alle drei Anwendungen, ein Nachmittag. Der Gutschein ist damit erloschen. Rechtskräftig.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    b: { art: 'q-kurgong', name: 'Gong für den Aufguss', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 16, text: 'GONG! AUFGUSS!' }, done: 'Gleich schlägt es.', say: 'Laut Hausordnung schlägt den nur der Bademeister. Das muss man mal ausdiskutieren. Später.' },
    p: { art: 'q-aushang', name: 'Aufgussplan', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Birke-Menthol, 15 Uhr. Teilnahme auf eigene Gefahr. Immerhin ehrlich.' },
    z: { art: 'q-zettel', name: 'Karte der Saftbar', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Leitungswasser heißt hier „Hausquelle“ und kostet 4,90. Mit Gurke 6,50.' },
    n: { art: 'q-aushang', name: 'Schild am Kneippbecken', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Kaltes Wasser bis zum Knie. Das ist schon fast Duschen. Ohne mich.' },
  },
  labels: [[35.5, 8.5, 'Garten'], [33.5, 5.5, 'Kneippbecken'], [10.5, 14.5, 'Moorbad'], [31, 18, 'Schwimmbad'], [53, 19.5, 'Saunabereich'], [63.5, 15, 'Aufguss'], [35, 27.4, 'Flur'],
    [6.5, 37.5, 'Umkleide'], [19.5, 32.4, 'Massage 1'], [31.5, 32.4, 'Massage 2'], [44.5, 35.5, 'Ruheraum'], [60.5, 36.5, 'Saftbar'], [23.5, 50.5, 'Empfang'], [70.5, 38, 'Technik']],
  layouts: [{
    id: 'hotel', name: 'Wellnessbereich und Garten', gate: [34, 50], indoor: [[1, 45, 68, 54], [52, 30, 68, 43]], // in Lobby und Saftbar sind ~ Tische, sonst Liegen
    map: plan(72, 56)
      .room(1, 1, 70, 9)                                                               // Garten
      .room(1, 11, 16, 24).room(18, 11, 44, 24).room(46, 11, 68, 24)                   // Moorbad, Schwimmbad, Saunabereich
      .room(1, 26, 68, 28)                                                             // Flur
      .room(1, 30, 12, 43).room(14, 30, 24, 43).room(26, 30, 36, 43).room(38, 30, 50, 43).room(52, 30, 68, 43) // Umkleide, Massage 1 und 2, Ruheraum, Saftbar
      .room(1, 45, 68, 54)                                                             // Lobby mit Empfang
      .room(70, 11, 70, 54)                                                            // Technikgang: Garten – Sauna – Flur – Lobby
      .block(59, 11, 68, 17).room(60, 12, 67, 16)                                      // Saunakabine
      .put('D', [8, 10], [31, 10], [52, 10], [70, 10], [17, 18], [45, 18], [63, 17], [8, 25], [24, 25], [38, 25], [52, 25],
        [6, 29], [19, 29], [31, 29], [44, 29], [60, 29], [6, 44], [60, 44], [69, 20], [69, 27], [69, 50])
      .room(33, 51, 35, 53, 'P')
      .room(30, 4, 37, 6, 'W').room(22, 14, 40, 21, 'W').room(48, 14, 50, 16, 'W')      // Kneippbecken, Schwimmbecken, Tauchbecken
      .h('T', 5, 3, 26).h('T', 5, 41, 66)                                              // Hecken im Garten
      .put('T', [2, 2], [12, 2], [22, 8], [28, 2], [39, 8], [46, 2], [58, 2], [68, 2], [15, 8], [13, 26], [36, 28], [57, 26], [2, 53], [66, 53], [40, 45])
      .put('s', [12, 31]).put('g', [20, 45]).put('m', [31, 38]).put('o', [4, 20]).put('a', [66, 13]).put('e', [26, 45])
      .put('b', [44, 22]).put('p', [57, 11]).put('z', [68, 36]).put('n', [33, 3])
      .block(1, 33, 3, 33).block(1, 36, 3, 36).block(1, 39, 3, 39).block(10, 33, 12, 33).block(10, 36, 12, 36).block(10, 39, 12, 39) // Umkleidekabinen
      .block(28, 34, 34, 34).block(7, 18, 7, 22)                                       // Sichtschutz vor der Massageliege und vor der Moorwanne
      .h('~', 12, 23, 41, 3)                                                           // Liegen am Becken
      .h('~', 33, 39, 49, 2).h('~', 37, 39, 49, 2).h('~', 41, 39, 49, 2)               // Liegen im Ruheraum
      .h('~', 34, 54, 66, 4).h('~', 39, 54, 66, 4)                                     // Tische der Saftbar
      .put('~', [5, 2], [7, 2], [9, 2], [18, 2], [20, 2], [48, 8], [50, 8], [60, 8], [62, 8], [64, 8], [66, 8],
        [12, 13], [14, 13], [12, 22], [14, 22], [2, 13], [48, 22], [50, 22], [54, 22], [56, 22], [66, 21], [66, 23], [61, 13], [61, 15],
        [16, 34], [22, 34], [16, 40], [22, 40], [27, 42], [35, 42],
        [8, 49], [9, 49], [8, 52], [9, 52], [44, 48], [45, 48], [50, 52], [51, 52], [58, 48], [59, 48],
        [16, 48], [17, 48], [16, 53], [17, 53], [40, 52], [41, 52], [64, 46], [65, 46], [56, 42], [64, 42], [10, 18], [12, 18], [10, 16], [52, 2], [54, 2], [62, 2], [64, 2])
      .rows(),
    variants: [{
      id: 'werktag', name: 'Nachmittag unter der Woche', desc: 'Wenig Betrieb, aber jeder Gast hat seine Liege. Einer wacht am Becken, einer vor der Sauna, einer läuft den hinteren Flur ab.',
      enemies: [
        { type: 'kurempfang', at: [23, 45], dir: 90, look: [90, 45, 135] },
        { type: 'bademeister', at: [20, 23], dir: 0, patrol: [[20, 23, 3000, 270], [42, 23, 3000, 270]] },
        { type: 'masseurin', at: [19, 36], dir: 270, patrol: [[19, 36, 6000, 90], [19, 27, 2000, 0]] },
        { type: 'liegengast', at: [36, 27], dir: 0, patrol: [[36, 27, 2500, 0], [58, 27, 2500, 180]] },
        { type: 'liegengast', at: [44, 32], dir: 270, look: [270, 0, 180] },
        { type: 'liegengast', at: [30, 13], dir: 90, look: [90, 45, 135] },
        { type: 'liegengast', at: [52, 21], dir: 90, look: [90, 180] },
      ],
    }, {
      id: 'anreise', name: 'Anreisetag', desc: 'Krämers reisen schon an: Maita fragt am Empfang nach dem Upgrade, Jörg erklärt dem Bademeister den Aufguss, Jana und Finn suchen WLAN.',
      enemies: [
        { type: 'maita', at: [23, 48], dir: 270, patrol: [[23, 48, 7000, 270], [15, 50, 3000, 0]] },
        { type: 'kurempfang', at: [23, 45], dir: 90 },
        { type: 'joerg', at: [56, 20], dir: 0, patrol: [[56, 20, 5000, 0], [56, 13, 5000, 270]] },
        { type: 'bademeister', at: [58, 21], dir: 180 },
        { type: 'jana', at: [20, 27], dir: 0, patrol: [[20, 27, 3000], [50, 27, 3000]] },
        { type: 'finn', at: [42, 50], dir: 0, patrol: [[42, 50, 4000], [62, 53, 4000]] },
        { type: 'masseurin', at: [19, 36], dir: 270, patrol: [[19, 36, 6000, 90], [19, 27, 2000, 0]] },
        { type: 'liegengast', at: [20, 23], dir: 0, patrol: [[20, 23, 3000, 0], [42, 23, 3000, 180]] },
        { type: 'liegengast', at: [40, 8], dir: 180, look: [180, 0] },
        { type: 'liegengast', at: [44, 35], dir: 270, look: [270, 180, 0] },
      ],
    }],
  }],
};
