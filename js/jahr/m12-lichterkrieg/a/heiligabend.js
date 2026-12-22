// 24.12. Finale „Heiligabend bei beiden“: Weil keine Familie zur anderen gehen wollte, steht die Tafel genau auf der Grundstücksgrenze,
// mitten in der Lücke, die für diesen Abend in die Hecke geschnitten wurde. Das Catering kommt vom Futterkutter: Weihnachtsplatte.
// Teller-Mechanik der Engine (Fundament 2, wie in Zingst): zehn Teller auf der Tafel, jeder Rüther trägt einen, Ablageorte lassen sie
// verschwinden. Wer von einem Rubbert, von Stefan oder vom Kellner angesprochen wird, bekommt Nachschlag; über achtzehn ist Schluss.
// Die Witze gehen auf den Geschmack der Rubberts, nie auf den Futterkutter: Die Platte ist gut, die Rüthers wollten nur Würstchen
// mit Kartoffelsalat.
import { nachbarn, LAYOUT, BASIS, art, fremd, laerm, fund } from './bau.js';

const WEG = { ablage: true, needs: 'teller', ms: 600, quiet: true };
const TAFEL = { art: 'q-teller', name: 'Festtafel', ms: 400, tisch: true, gives: 'teller', quiet: true, say: 'Unauffällig. Ganz unauffällig.' };

export const heiligabend = {
  ...BASIS, id: 'm12-heiligabend', name: 'Heiligabend bei beiden', place: 'Hagen, Hüttenbergstraße: genau auf der Grundstücksgrenze', theme: 'm12-nachbarn', units: 5,
  objective: { type: 'teller', label: 'Teller loswerden', art: 'q-teller' },
  teller: { n: 10, max: 18, thing: 'teller', mitnehmen: { viktor: 2, ramona: 1 }, more: 'Nachschlag! +1 Teller', mitText: 'Der Teller verschwindet in der Jackentasche. Für später.' },
  takt: { a: 9000, b: 5000, at: [24, 16], label: 'Mutter Rubbert stimmt „O Tannenbaum“ an' },
  intro: 'Heiligabend. Hildegard wollte nicht zu den Rubberts, die Rubberts wollten nicht zu Hildegard. Also steht die Tafel genau auf der Grundstücksgrenze, in einer Lücke in der Hecke, unter beiden Lichterketten zugleich. Das Essen haben die Rubberts bestellt: Weihnachtsplatte vom Futterkutter, „wie in Zingst, nur festlicher“. Der Wagen parkt vor dem Tor und lädt nach. Rüthers hatten sich auf Würstchen mit Kartoffelsalat gefreut. Zehn Teller stehen auf der Tafel, und keiner davon darf stehen bleiben. Stefan verteilt derweil die Geschenke. Es sind Steuerbescheide.',
  hint: 'Nimm einen Teller von der Tafel und lass ihn verschwinden: im Schneemann, in der Biotonne, im Kamin, bei Nachbars Katze in der Gasse (die braucht nach jedem Teller eine Pause), im Geschenkkarton unter dem Baum der Rubberts, unter dem platten Rentier oder zurück im Wagen vom Futterkutter. Jeder trägt nur einen Teller. Wen ein Rubbert, Stefan oder der Kellner anspricht, der bekommt Nachschlag: ein Teller mehr. Über achtzehn ist der Abend gelaufen. Mutter Rubbert sitzt am Kopf der Tafel und stimmt alle paar Sekunden „O Tannenbaum“ an: Solange sie singt, sieht sie nichts. Das Glöckchen in Hildegards Diele ruft alle in Hörweite zur Bescherung.',
  texts: {
    success: 'Die Tafel ist leer. Mutter Rubbert ist gerührt: „Seht ihr, zusammen schmeckt es am besten!“ Hildegard nickt und sagt nichts. Der Schneemann hat einen Bauch bekommen, die Katze ist umgezogen, und im Kamin riecht es bis Dreikönig nach Hering. Stefan hat alle Bescheide verteilt. Dann macht Vater Rubbert das Licht aus, zum ersten Mal seit dem ersten Advent, und für einen Moment ist es einfach nur Weihnachten.',
    fail: 'Die Weihnachtsplatte steht noch.',
    teller: 'Die Tafel biegt sich. Der Futterkutter hat dreimal nachgeladen, Vater Rubbert hat persönlich aufgetan. Bei Rüthers gibt es bis Silvester Weihnachtsplatte.',
  },
  lines: {
    'mutter-rubbert': { nachschlag: ['Du hast ja gar nichts mehr! Nachschlag! Es ist Weihnachten!', 'Leerer Teller an Heiligabend? Nicht an meiner Tafel.', 'Nimm noch! Der Futterkutter hat extra den Wagen geschickt.'] },
    'vater-rubbert': { nachschlag: ['Leerer Teller? Nicht bei uns. Nachschlag!', 'Da geht noch eine Platte. Ich hatte auch drei.'] },
    'm02-kellner': { nachschlag: ['Darf es noch etwas sein? Es darf. Bitte sehr.', 'Die Weihnachtsplatte, zum Zweiten. Geht aufs Haus Rubbert.'], talk: ['Im Wagen ist noch reichlich. Bestellt wurde für zwanzig.'] },
    tante: { nachschlag: ['Kind, du isst ja nichts! Ich hol dir was.', 'Bei den Rubberts wird aufgegessen. Hier, noch ein Teller.'] },
  },
  things: { teller: { art: 'q-teller', label: 'Teller Weihnachtsplatte' } },
  legend: {
    t: TAFEL,
    s: { ...WEG, art: art('schneemann'), name: 'Schneemann', n: 2, done: 'Im Bauch.', say: 'Er hat jetzt Knöpfe aus Rollmops.' },
    b: { ...WEG, art: fremd('m06-sommerfest', 'q-tonne'), name: 'Biotonne', n: 99, done: 'Deckel zu.', say: 'Abfuhr ist am 27. Bis dahin weiß es keiner.' },
    o: { ...WEG, art: art('kamin'), name: 'Kamin', n: 3, cd: 6000, done: 'Es knistert.', say: 'Räucherfisch. War er vorher auch schon.' },
    c: { ...WEG, art: fremd('m06-sommerfest', 'q-katze'), name: 'Nachbars Katze', n: 99, cd: 14_000, done: 'Die Katze trägt ihn weg.', say: 'Wenigstens eine, die sich freut.' },
    g: { ...WEG, art: 'q-gift', name: 'Geschenkkarton unter dem Baum', n: 2, done: 'Schleife drum.', say: 'Das packt nächstes Jahr jemand aus. Viel Freude.' },
    r: { ...WEG, art: art('rentier-platt'), name: 'Das platte Rentier', n: 2, done: 'Unter die Hülle.', say: 'Rudi hat wieder ein bisschen Volumen.' },
    w: { ...WEG, art: art('futterkutter'), name: 'Wagen vom Futterkutter', n: 99, tall: true, done: 'Zurück in die Kiste.', say: 'Reklamation ist das nicht. Eher eine Rückgabe aus Respekt.' },
    q: laerm(fremd('m06-sommerfest', 'q-glocke'), 'Glöckchen in der Diele', 'BIMMELIMM! BESCHERUNG!', 'Wer läutet, bestimmt, wann das Christkind da war.', 15),
    f: fund(art('steuerbescheid'), 'Stefans Gabentisch', 'Für jeden ein Umschlag mit Schleife. „Steuerbescheid 2027“. Bei Viktor steht: „Erstattung: 4,12 Euro. Frohes Fest.“'),
    h: fund('q-zettel', 'Lieferschein vom Futterkutter', '„Weihnachtsplatte für 20 Personen. Gäste: 9. Besteller: Rubbert. Vermerk: Lieber zu viel als zu wenig.“'),
  },
  layouts: [{
    id: 'grenze', name: 'Die Tafel auf der Grenze', gate: [6, 26], ...LAYOUT,
    map: nachbarn()
      .room(23, 18, 24, 20)                                                          // die Lücke in der Hecke
      .h('t', 19, 20, 27)                                                            // die Tafel: acht Kacheln, vier auf jeder Seite der Grenze
      .put('s', [8, 20]).put('b', [2, 23]).put('o', [20, 4]).put('c', [24, 6]).put('g', [28, 3]).put('r', [40, 20]).put('w', [40, 27])
      .put('q', [4, 10]).put('f', [31, 12]).put('h', [38, 27])
      .put('~', [16, 17], [15, 21], [11, 18], [5, 17], [19, 22], [31, 17], [33, 21], [37, 17], [42, 22], [29, 15], [14, 4], [7, 5], [9, 11], [16, 12], [31, 4], [34, 6], [39, 11], [42, 4], [22, 5], [25, 8], [18, 26], [19, 26], [30, 26], [31, 26])
      .put('T', [9, 16], [3, 20], [38, 22])
      .rows(),
    variants: [{
      id: 'bescherung', name: 'Vor der Bescherung', desc: 'Mutter Rubbert sitzt am Kopfende auf Hildegards Seite und schaut die Tafel entlang, Vater Rubbert am anderen Ende schaut mal zum Tisch, mal zu seinen Lichtern. Stefan geht mit den Umschlägen einmal um beide Gärten, der Kellner vom Futterkutter pendelt zwischen Wagen und Tafel.',
      enemies: [
        { type: 'mutter-rubbert', at: [19, 19], dir: 0, takt: true },
        { type: 'm12-vater-licht', at: [28, 19], dir: 180, look: [180, 270, 90] },
        { type: 'm12-stefan-bescheid', at: [17, 17], dir: 90, patrol: [[17, 17, 3000], [17, 22, 3000], [33, 22, 3000], [33, 17, 3000]] },
        { type: 'm02-kellner', at: [38, 26], dir: 180, patrol: [[38, 26, 4000, 180], [36, 22, 1000], [29, 21, 3000, 180]] },
      ],
    }, {
      id: 'nachtisch', name: 'Nachtisch', desc: 'Mutter Rubbert sitzt jetzt auf ihrer eigenen Seite am Kopfende und singt von dort. Vater Rubbert geht mit der Platte einmal um die ganze Tafel und tut auf, Stefan steht mit den Umschlägen vor Hildegards Haustür, der Kellner bringt Nachtisch, und in Hildegards Diele wartet eine Tante der Rubberts auf jemanden mit leeren Händen.',
      enemies: [
        { type: 'mutter-rubbert', at: [28, 19], dir: 180, takt: true },
        { type: 'm12-vater-licht', at: [18, 17], dir: 0, patrol: [[18, 17, 3000], [29, 17, 3000], [29, 21, 3000], [18, 21, 3000]] },
        { type: 'm12-stefan-bescheid', at: [12, 17], dir: 0, look: [0, 90, 180] },
        { type: 'm02-kellner', at: [38, 26], dir: 180, patrol: [[38, 26, 4000, 180], [36, 22, 1000], [30, 22, 3000, 180]] },
        { type: 'tante', at: [12, 11], dir: 0, look: [0, 180] },
      ],
    }],
  }],
};
