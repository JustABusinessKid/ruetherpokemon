// Teil 1, Ostern (26.3. bis 5.4.2027): Eierversteck, Hildegards Osterfrühstück, Osterfeuer XXL.
// Datenform wie js/quest/kraemer-missions.js; die Karten kommen aus dem Raum-Baukasten (plan.js).
import { plan, A, BASIS } from './plan.js';

// ---------- Eierversteck (44×30, Micha allein) ----------
// Zehn Verstecke, sechs müssen gleichzeitig belegt sein. Ramona macht Inventur: Jedes Ei, an dem sie vorbeikommt, isst sie (resets),
// und nach einer Minute findet sie auch die abgelegenen (resetAfter). Die Durchsage im Büro lockt alle in Hörweite weg.
const lager = () => plan(44, 30)
  .room(1, 1, 42, 4).room(1, 6, 10, 16).room(12, 6, 31, 22).room(33, 6, 42, 16).room(1, 18, 10, 28).room(12, 24, 31, 28).room(33, 18, 42, 28)
  .put('D', [5, 5], [20, 5], [37, 5], [11, 10], [32, 10], [5, 17], [37, 17], [11, 26], [32, 26], [16, 23], [27, 23])
  .room(2, 23, 4, 25, 'P')
  .block(15, 9, 16, 13).block(20, 9, 21, 13).block(25, 9, 26, 13).block(15, 16, 16, 20).block(20, 16, 21, 20).block(25, 16, 26, 20) // Hochregale
  .put('e', [18, 11], [23, 18], [30, 21], [13, 21], [2, 7], [41, 7], [34, 15], [41, 27], [28, 1], [22, 28])
  .put('g', [9, 7]).put('u', [34, 27]).put('j', [41, 2])
  .put('T', [29, 9], [29, 10], [13, 16], [38, 21], [39, 21], [8, 2], [9, 2])                                                         // Paletten mit Röhrenmonitoren
  .put('~', [13, 9], [18, 15], [19, 15], [23, 14], [28, 14], [28, 19], [18, 20], [23, 8], [30, 15], [13, 12],
    [3, 11], [4, 11], [7, 14], [35, 9], [36, 9], [40, 12], [38, 14], [14, 2], [15, 2], [24, 3], [32, 2], [33, 2],
    [6, 20], [7, 20], [8, 26], [15, 26], [20, 25], [25, 27], [30, 25], [35, 22], [36, 25], [40, 23]);
const eierversteck = {
  ...BASIS, id: 'm04-eierversteck', name: 'Eierversteck', place: 'PC Sale, Lager', theme: 'm04-pclager', solo: 'micha',
  objective: { type: 'do', min: 6, label: 'Sechs Eier gleichzeitig versteckt halten', art: A('q-ei') },
  intro: 'Micha versteckt die Ostereier dieses Jahr im Lager von PC Sale, zwischen Retouren und Raubkopien. Ramona macht dort gerade Inventur. Sie findet jedes Ei, an dem sie vorbeikommt, und was sie findet, isst sie. Liegen sechs Eier gleichzeitig im Versteck, ist Ostern gerettet.',
  hint: 'Zehn Verstecke, sechs davon müssen gleichzeitig belegt sein. Ramona isst jedes Ei, an dem sie auf ihrer Runde vorbeikommt, und nach einer Minute riecht sie auch die anderen. Die Durchsage im Büro lockt alle in Hörweite dorthin.',
  texts: {
    success: 'Sechs Eier, sechs Verstecke, null Ramona. Micha speichert ab. Am Ostersonntag findet die Familie fünf davon. Das sechste findet Ramona im Juli, und es ist noch gut.',
    fail: 'Ramona hat alle gefunden. Und gegessen.',
  },
  lines: {
    ramona: {
      sus: ['Raschelt da Alufolie?'],
      talk: ['Inventur! Hier wird nichts versteckt, hier wird gezählt.', 'Was hast du in dem Korb? Zeig mal. Nur gucken.', 'Feierabend ist erst, wenn alles gezählt ist.'],
      reset: ['Ein Ei! Das ist noch gut.', 'Gefunden. Alles muss raus. Auch aus der Schale.', 'Schokolade im Lager? Die ist seit eben abgeschrieben.'],
      calm: ['Wo war ich? Regal vier, Fach zwei.'],
    },
    detektiv: { talk: ['Was verstecken wir denn da, Freundchen?', 'Eier im Lager. Das ist eine Ordnungswidrigkeit. Glaub ich.'] },
  },
  legend: {
    e: { art: A('q-nest'), name: 'Versteck', ms: 3000, quiet: true, goal: true, done: 'Versteckt!', say: 'Hinter die Raubkopien. Da guckt sie nie.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: 'q-mikro', name: 'Durchsage-Mikrofon', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 14, text: 'ALLES MUSS RAUS! AUCH IM BÜRO!' }, done: 'Gleich kommt die Durchsage.', say: 'Sale im Büro. Da rennt sie hin.' },
    u: { art: 'q-kiste', name: 'Retourenkiste', ms: 2000, quiet: true, done: 'Durchgesehen.', say: '„PS3, defekt, Kunde will 80 Euro zurück.“ Die ist noch gut. Die nehm ich mit.' },
    j: { art: 'q-zettel', name: 'Ramonas Inventurliste', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Soll: 400 Controller. Ist: 400 Controller. Kabel: null.' },
  },
  layouts: [{
    id: 'lager', name: 'Lager hinter dem Laden', gate: [20, 2],
    map: lager().rows(),
    variants: [{
      id: 'karfreitag', name: 'Karfreitag, Laden zu', desc: 'Ramona zählt die Hochregale einmal im Kreis ab. Der Ladendetektiv hat nichts zu tun und läuft im Gang zum Laden auf und ab, in den Retouren wird gewischt.',
      enemies: [
        { type: 'ramona', at: [13, 7], dir: 0, resets: 'e', resetAfter: 60_000, patrol: [[13, 7, 2500], [29, 7, 2500], [29, 22, 2500], [13, 22, 2500]] },
        { type: 'detektiv', at: [14, 26], dir: 0, patrol: [[14, 26, 2000], [30, 26, 2000]] },
        { type: 'putzkraft', at: [35, 8], dir: 90, patrol: [[35, 8, 3000], [40, 14, 3000]] },
      ],
    }, {
      id: 'inventur', name: 'Inventur mit Verstärkung', desc: 'Ramona zählt heute von der Anlieferung bis in die Retouren. Zwei Detektive helfen: einer steht mitten im Lager, der andere dreht seine Runde durchs Büro.',
      enemies: [
        { type: 'ramona', at: [4, 2], dir: 0, resets: 'e', resetAfter: 60_000, patrol: [[4, 2, 2500], [36, 2, 2500], [36, 12, 2500], [24, 15, 2500], [14, 15, 2500], [14, 7, 0], [20, 7, 0], [20, 3, 0]] },
        { type: 'detektiv', at: [22, 15], dir: 90, look: [90, 0, 180] },
        { type: 'detektiv', at: [6, 8], dir: 90, patrol: [[6, 8, 2500], [6, 15, 2500]] },
        { type: 'putzkraft', at: [36, 20], dir: 0, patrol: [[36, 20, 3000], [40, 26, 3000]] },
      ],
    }],
  }],
};

// ---------- Hildegards Osterfrühstück (48×32, Hildegard allein, bis 10 Uhr) ----------
// Vier Plätze am Tisch. Jedes Familienmitglied wird an seiner Ablenkung abgeholt (kommt als getragene „Sache“ mit dem echten Gesicht
// mit) und an seinen Platz gesetzt. Stefan nimmt jeden, den er sieht, mit zu Kieser (confiscate: der sitzt dann wieder an seiner
// Ablenkung). Micha kommt erst, wenn die Sicherung raus ist; Viktor hat sich versteckt (Suchen).
const schanze = () => plan(48, 32)
  .room(1, 1, 46, 3).room(1, 5, 12, 14).room(14, 5, 29, 14).room(31, 5, 46, 14).room(1, 16, 46, 18)
  .room(1, 20, 10, 30).room(12, 20, 23, 30).room(25, 20, 34, 30).room(36, 20, 46, 30)
  .put('D', [6, 4], [21, 4], [40, 4], [13, 9], [30, 9], [6, 15], [21, 15], [38, 15], [5, 19], [17, 19], [29, 19], [41, 19])
  .room(40, 26, 42, 28, 'P')
  .room(19, 8, 24, 10, '~')                                                  // Frühstückstisch
  .put('c', [20, 7]).put('m', [23, 7]).put('v', [20, 11]).put('r', [23, 11])
  .put('1', [17, 30]).put('2', [34, 25]).put('x', [2, 16]).put('4', [2, 29])
  .put('3', [45, 6], [32, 13], [45, 13], [45, 1])
  .put('g', [45, 21]).put('u', [2, 6]).put('j', [28, 6])
  .put('T', [15, 6], [28, 13], [10, 2], [30, 2], [36, 21])                    // Ostersträuche
  .put('~', [4, 9], [5, 9], [9, 12], [10, 6], [16, 12], [27, 9], [15, 9], [34, 8], [35, 8], [39, 11], [40, 11], [42, 7], [36, 13],
    [14, 2], [15, 2], [24, 2], [35, 2], [36, 2], [4, 2], [9, 17], [10, 17], [20, 17], [27, 17], [33, 17], [34, 17], [44, 17],
    [4, 23], [5, 23], [8, 27], [14, 23], [15, 23], [20, 26], [21, 26], [14, 28], [27, 22], [28, 22], [31, 27], [27, 28], [38, 23], [44, 25], [37, 29]);
const SITZ = { art: 'q-stuhl', ms: 2000, quiet: true, goal: true };
const fruehstueck = {
  ...BASIS, id: 'm04-fruehstueck', name: 'Hildegards Osterfrühstück', place: 'Rütherschanze, Ostersonntag', theme: 'm04-schanze', solo: 'hildegard', timeMs: 420_000,
  objective: { type: 'do', label: 'Die Familie bis 10 Uhr an den Tisch setzen', art: 'q-stuhl' },
  intro: 'Ostersonntag, kurz nach halb zehn. Um zehn gibt es Frühstück, und zwar für alle, sagt Hildegard. Am Tisch sitzt noch niemand: Christian schaut im Keller auf den Kurs, Micha zockt, Ramona zählt ihre Vorräte, und Viktor hat das Wort „Osterwasser“ gehört und sich versteckt. Hildegard holt sie einzeln ab und setzt jeden auf seinen Platz. Sie zählt mit.',
  hint: 'Immer nur einen auf einmal: abholen, zum Tisch bringen, hinsetzen. Micha kommt erst, wenn die Sicherung aus dem Kasten im Flur ist. Viktor steckt in einem von vier Verstecken. Stefan nimmt jeden mit zu Kieser, den er in Hildegards Schlepptau sieht: Dann sitzt der wieder da, wo er vorher war. Die Türklingel lockt alle in Hörweite in die Diele.',
  texts: {
    success: 'Zehn Uhr. Hildegard zählt durch: Christian, Micha, Viktor, Ramona. Vier. „Na also. Und jetzt wird gegessen, bis nichts mehr da ist.“ Christian fragt, ob man die Eier auch in Bitcoin bezahlen kann.',
    fail: 'Am Tisch fehlt noch jemand.',
    time: 'Zehn Uhr. Hildegard zählt durch und kommt nicht bis vier. „Dann essen wir eben um elf. Und um zwölf gibt es Mittag.“',
  },
  lines: {
    stefan: {
      sus: ['Moment. Wo wollt ihr denn hin?'],
      take: ['Mitkommen. Erst Kieser, dann Ostern. Das ist die Reihenfolge.', 'Frühstück? Es gibt Bulletproof Coffee. Mit Butter. Abmarsch zu Kieser.', 'Nach Kieser ist man so breit, da passt man an keinen Tisch. Also los.'],
      calm: ['Erst mal ’n Bulletproof Coffee.'],
    },
    tante: {
      talk: ['Frohe Ostern, Hildegard! Wir sind extra früher gekommen.', 'Hast du die Eier selbst gefärbt? Sieht man.', 'Wo sitzen wir denn? Wir brauchen nicht viel Platz.', 'Der Viktor, wäscht der sich eigentlich inzwischen?'],
      calm: ['Dann schau ich mal, ob der Kaffee fertig ist.'],
    },
  },
  things: {
    christian: { art: A('q-fam-christian'), label: 'Christian', slow: 0.85 }, micha: { art: A('q-fam-micha'), label: 'Micha', slow: 0.85 },
    viktor: { art: A('q-fam-viktor'), label: 'Viktor', slow: 0.7 }, ramona: { art: A('q-fam-ramona'), label: 'Ramona', slow: 0.85 },
    sicherung: { art: 'q-plug', label: 'Sicherung' },
  },
  legend: {
    1: { art: 'q-pc', name: 'Christians Laptop im Keller', ms: 6000, quiet: true, n: 1, gives: 'christian', done: 'Christian kommt mit.', say: 'Junge, der Kurs läuft auch ohne dich. Das Frühstück nicht.' },
    x: { art: 'q-kasten', name: 'Sicherungskasten', ms: 2500, quiet: true, n: 1, gives: 'sicherung', done: 'Sicherung raus.', say: 'Michas Zimmer. Die dritte von links.' },
    2: { art: 'q-ps3', name: 'Michas PS3', ms: 3000, quiet: true, n: 1, needs: 'sicherung', gives: 'micha', done: 'Micha kommt mit.', say: 'Stromausfall, Junge. Am Tisch gibt es Licht.' },
    3: { art: A('q-vorhang'), name: 'Versteck', kind: 'search', hits: 1, traps: 1, n: 1, ms: 2500, quiet: true, tall: true, gives: 'viktor', done: 'Viktor! Komm da raus.', empty: 'Nur Staub.', trap: 'Der Staubsauger fällt raus!', trapMs: 4000, say: 'Das Osterwasser ist nur zum Trinken. Versprochen.' },
    4: { art: A('q-mms'), name: 'Ramonas Vorrat', ms: 4000, quiet: true, n: 1, gives: 'ramona', done: 'Ramona kommt mit.', say: 'Die sind von 2019, die laufen nicht weg. Du schon. Komm.' },
    c: { ...SITZ, name: 'Christians Platz', needs: 'christian', done: 'Christian sitzt!', say: 'Handy weg. Am Tisch gibt es keinen Kurs.' },
    m: { ...SITZ, name: 'Michas Platz', needs: 'micha', done: 'Micha sitzt!', say: 'Der Controller bleibt oben.' },
    v: { ...SITZ, name: 'Viktors Platz', needs: 'viktor', done: 'Viktor sitzt!', say: 'Am Fenster. Das bleibt gekippt.' },
    r: { ...SITZ, name: 'Ramonas Platz', needs: 'ramona', done: 'Ramona sitzt!', say: 'Es gibt Brötchen. Die sind von heute.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: 'q-phone', name: 'Türklingel', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 16, text: 'DING DONG!' }, done: 'Gleich klingelt es.', say: 'Sollen sie ruhig alle zur Tür rennen.' },
    u: { art: A('q-osterkorb'), name: 'Osterkörbchen', ms: 2000, quiet: true, done: 'Nachgezählt.', say: 'Fünf Körbchen. In Viktors liegt Seife. Wie jedes Jahr.' },
    j: { art: A('q-ei'), name: 'Eierbecher-Sammlung', ms: 2000, quiet: true, done: 'Gerade gerückt.', say: 'Zwölf Stück, alle von Oma. Der mit dem Sprung ist für Stefan.' },
  },
  layouts: [{
    id: 'schanze', name: 'Erdgeschoss, Keller und Garten', gate: [44, 23], aussen: [[1, 1, 46, 3]],
    map: schanze().rows(),
    variants: [{
      id: 'halbzehn', name: 'Kurz nach halb zehn', desc: 'Stefan läuft den Flur auf und ab und sucht jemanden für Kieser. Eine Tante steht schon in der Küche, die andere bewundert das Wohnzimmer.',
      enemies: [
        { type: 'stefan', at: [4, 17], dir: 0, confiscate: true, patrol: [[4, 17, 3000], [44, 17, 3000]] },
        { type: 'tante', at: [8, 8], dir: 180, look: [180, 90, 0] },
        { type: 'tante', at: [33, 7], dir: 0, patrol: [[33, 7, 3000], [43, 12, 3000]] },
      ],
    }, {
      id: 'besuch', name: 'Der Besuch ist schon da', desc: 'Stefan wartet im Garten auf Mitfahrer, dafür stehen zwei Tanten im Flur und eine am Tisch. Wer durch den Garten will, kommt an Stefan vorbei.',
      enemies: [
        { type: 'stefan', at: [3, 2], dir: 0, confiscate: true, patrol: [[3, 2, 4000], [44, 2, 4000]] },
        { type: 'tante', at: [12, 17], dir: 0, patrol: [[12, 17, 3000], [30, 17, 3000]] },
        { type: 'tante', at: [43, 17], dir: 180, look: [180, 90] },
        { type: 'tante', at: [27, 12], dir: 180, look: [180, 270] },
      ],
    }],
  }],
};

// ---------- Osterfeuer XXL (60×40, illegal, die Steigerung von „Feuer im Bruch“) ----------
// Sechs Brandherde zu je sieben Bäumen. Das Feuer springt von Baum zu Baum (fire.spread), Christians Dosenbier beschleunigt es
// (boost). Hildegard löscht mit dem Gartenschlauch hinterher, die Ranger erwischen mit 10.000 Sats Strafe (fines) und löschen
// ebenfalls; der erste Alarm ruft die Feuerwehr (reinforce). Gezählt wird, was beim Abhauen brennt: je mehr, desto mehr Sats.
const herd = (P, x, y) => P.put('B', [x, y], [x + 2, y], [x + 4, y], [x + 1, y + 2], [x + 3, y + 2], [x + 5, y + 2], [x + 2, y + 4]);
export const HERDE = [[8, 4], [17, 17], [9, 25], [38, 4], [48, 16], [38, 27]];
const bruch = () => {
  const P = plan(60, 40).room(1, 1, 58, 38)
    .room(27, 1, 31, 13, 'W').room(27, 19, 31, 38, 'W').h('.', 30, 27, 31)   // Altarm: Furt in der Mitte, Holzsteg im Süden
    .room(2, 34, 4, 36, 'P')
    .block(51, 30, 55, 33)                                                   // Rangerstation
    .h('T', 11, 3, 6).h('T', 11, 15, 21).v('T', 24, 21, 27).h('T', 22, 4, 7).h('T', 32, 8, 14).v('T', 6, 28, 31)
    .h('T', 12, 36, 43).h('T', 12, 50, 56).v('T', 45, 20, 26).h('T', 24, 34, 41).v('T', 34, 2, 8).h('T', 36, 40, 46)
    .put('T', [3, 8], [20, 3], [23, 8], [14, 14], [4, 18], [12, 20], [22, 30], [16, 36], [36, 16], [56, 6], [46, 8], [54, 24], [44, 34], [34, 34], [57, 37])
    .v('~', 26, 2, 12, 2).v('~', 32, 3, 13, 2).v('~', 26, 20, 28, 2).v('~', 32, 21, 37, 2).v('~', 26, 32, 38, 2)
    .put('~', [5, 5], [6, 5], [15, 7], [16, 7], [10, 13], [11, 13], [20, 13], [21, 13], [3, 15], [4, 15], [14, 23], [15, 23], [24, 16], [25, 16],
      [6, 32], [7, 32], [17, 27], [18, 27], [12, 34], [13, 34], [20, 34], [21, 34], [8, 20], [9, 20],
      [36, 10], [37, 10], [46, 5], [47, 5], [52, 9], [53, 9], [40, 14], [41, 14], [34, 18], [35, 18], [44, 22], [56, 18], [57, 18],
      [46, 30], [47, 30], [36, 34], [37, 34], [50, 36], [51, 36], [40, 22], [41, 22], [54, 14], [44, 2], [45, 2]);
  for (const [x, y] of HERDE) herd(P, x, y);
  return P;
};
const osterfeuer = {
  ...BASIS, id: 'm04-osterfeuer', name: 'Osterfeuer XXL', place: 'Worringer Bruch, Ostern', theme: 'bruch', timeMs: 420_000, finish: null,
  fines: true, reinforce: 'm04-feuerwehr', exitLabel: 'Abhauen',
  fire: { spread: 6000, r: 2.6, boost: 0.4, boostR: 2.5, douse: true },
  objective: { type: 'ignite', min: 21, label: 'Den Bruch niederbrennen' },
  intro: 'Letztes Mal waren es drei Bäume. Dieses Jahr gibt es das Osterfeuer XXL: Der ganze Worringer Bruch soll brennen, sagt Christian, das sei Tradition und außerdem gut für den Kurs. Sechs Brandherde stehen bereit. Das Feuer frisst sich von Baum zu Baum weiter, und alles, was beim Abhauen brennt, wird bezahlt. Angemeldet ist davon nichts.',
  hint: 'Anzünden dauert 3 s. Ein brennender Baum steckt nach 6 s die Nachbarn an, Christians Dosenbier daneben macht es mehr als doppelt so schnell. Hildegard löscht mit dem Gartenschlauch hinter euch her, die Ranger löschen auch. Mindestens 21 Bäume müssen brennen, wenn ihr am Auto abhaut: je mehr, desto mehr Sats. Erwischt euch ein Ranger oder die Feuerwehr, kostet das 10.000 Sats. Der erste Alarm ruft die Feuerwehr.',
  texts: {
    success: 'Der Himmel über Worringen ist orange, man sieht es bis Hagen. Hildegard steht mit dem Gartenschlauch im Rauch und ruft: „Junge, das ist ein Naturschutzgebiet!“ Christian rechnet schon: plus 70 Prozent Flammenhöhe gegenüber dem Vorjahr.',
    fail: 'Der Bruch steht noch. Die Ranger machen Fotos für die Infotafel, Hildegard rollt den Schlauch auf.',
    caught: 'Das wird teuer! 10.000 Sats Strafe, und Hildegard holt euch von der Wache ab.',
    time: 'Die Feuerwehr hat den Bruch umstellt. Feierabend.',
    spread: 'Das Feuer springt über!', boost: 'Dosenbier! Das brennt wie Zunder.', doused: 'Gelöscht!',
  },
  layouts: [{
    id: 'bruch', name: 'Zwischen Altarm und Rangerstation', gate: [56, 2],
    map: bruch().rows(),
    variants: [{
      id: 'osternacht', name: 'Osternacht', desc: 'Drei Ranger auf Streife: einer im Westen, einer an der Furt, einer dreht die große Runde am Ostufer. Hildegard ist mit dem Gartenschlauch am Westufer unterwegs und wartet nur darauf, dass etwas brennt.',
      enemies: [
        { type: 'm04-ranger', at: [18, 9], dir: 180, patrol: [[18, 9, 2500, 180], [18, 14, 1500], [5, 14, 2500, 0]] },
        { type: 'm04-ranger', at: [29, 16], dir: 180, look: [180, 90, 0] },
        { type: 'm04-ranger', at: [36, 10], dir: 0, patrol: [[36, 10, 2500], [55, 10, 2500], [50, 26, 2500], [36, 36, 2500]] },
        { type: 'm04-schlauch', at: [20, 30], dir: 270, patrol: [[20, 30, 3000], [14, 16, 3000], [22, 9, 3000], [14, 16, 3000]] },
      ],
    }, {
      id: 'brandwache', name: 'Brandwache am Ostermontag', desc: 'Nach der Osternacht sind die Ranger gewarnt: Einer steht am Hochsitz im Westen, einer läuft das Westufer ab, einer bewacht den Holzsteg, und einer dreht die Runde am Ostufer. Hildegard hat den Schlauch dorthin verlegt.',
      enemies: [
        { type: 'm04-ranger', at: [12, 15], dir: 0, look: [0, 90, 180, 270] },
        { type: 'm04-ranger', at: [22, 5], dir: 180, patrol: [[22, 5, 2000, 180], [22, 14, 2000, 180]] },
        { type: 'm04-ranger', at: [33, 30], dir: 0, look: [0, 90, 270] },
        { type: 'm04-ranger', at: [36, 20], dir: 0, patrol: [[36, 20, 2500], [56, 22, 2500], [56, 36, 2500], [36, 37, 2500]] },
        { type: 'm04-schlauch', at: [44, 10], dir: 90, patrol: [[44, 10, 3000], [44, 18, 3000], [35, 30, 3000], [44, 18, 3000]] },
      ],
    }],
  }],
};

export default [eierversteck, fruehstueck, osterfeuer];
