// Mai 2027, Finale 31.5.: „Herrentag“ (72×40, feste Besetzung Christian, Micha, Viktor). Die Bollerwagen-Tour endet bei Hildegard,
// und die will um sechs essen: Oben läuft die Uhr (Ofen-Uhr der Engine). Bis sechs müssen der Bollerwagen in der Garage stehen,
// Blumen in der Vase, drei Paar Hände gewaschen sein und alle drei am Terrassentisch sitzen. Unterwegs: der Junggesellenverein
// sucht seinen Maibaum, Stefan hält seine Abschlusskundgebung am Gartentor, im Garten liegt Ramona, und Hildegard schaut auf den Tisch.
// Zwei Wege: Dorfstraße zum Vordertor oder Feldweg und Uferweg zum Gartentor hinten. Anrufen („Wir sind gleich da!“) bringt Zeit.
import { plan, MAI, ART } from './bau.js';

const UHR = { add: 40_000, did: 'Hildegard weiß Bescheid.', labels: ['Kurz nach fünf', 'Halb sechs', 'Viertel vor sechs', 'Gleich sechs!'] };
export default [{
  ...MAI, id: 'm05-herrentag', name: 'Herrentag', place: 'Vom Rheinufer bis zu Hildegards Terrasse', theme: 'm05-rhein', strikes: 3,
  padArt: `${ART}q-bollerwagen`, oven: { ms: 360_000, ...UHR },
  objective: { type: 'do', label: 'Bis sechs am Tisch sitzen', art: 'q-gedeck' },
  intro: 'Der letzte Tag im Mai, die letzte Etappe der Bollerwagen-Tour. Sie endet, wo jede Tour endet: bei Hildegard. Und Hildegard will um sechs essen. Nicht um fünf nach. Bis dahin muss der Bollerwagen in der Garage stehen, ein Strauß Blumen in der Vase, drei Paar Hände müssen gewaschen sein und drei Herren am Terrassentisch sitzen, als wären sie nie weg gewesen.',
  hint: 'Oben läuft die Uhr bis sechs. Ein Anruf bei Hildegard an einer der beiden Telefonzellen bringt Zeit zurück. Wer den Bollerwagen zieht, ist langsam und klappert. Die Dorfstraße führt zum Vordertor, Feldweg und Uferweg zum Gartentor hinten: An einem der Tore steht Stefan mit dem Megafon, nicht näher als vier Kacheln, wenn er ruft. Hildegard schaut immer wieder kurz weg. Die Glocke vom Eiswagen lockt alle in Hörweite an. Nach drei Verwarnungen geht es zurück zum letzten Speicherpunkt.',
  texts: {
    success: 'Sechs Uhr, auf die Minute. Der Bollerwagen steht in der Garage, die Blumen stehen in der Vase, und drei Herren sitzen mit sauberen Händen am Tisch und tun, als säßen sie da seit halb. Hildegard stellt den Braten hin, zählt die Köpfe und sagt: „Geht doch.“ Die Tour ist zu Ende. Nächstes Jahr wieder. Mit Ersatzachse.',
    fail: 'Der Tisch bleibt leer.',
    burnt: 'Sechs Uhr. Hildegard hat gegessen. Allein, mit Blick auf drei leere Stühle. Der Braten steht im Kühlschrank, und das hört ihr noch bis Weihnachten.',
    thrown: 'Zurück zum Anfang der Etappe. Der Vorsitzende hat sich alles notiert.',
  },
  lines: {
    hildegard: {
      sus: ['Junge? Seid ihr das endlich?'],
      talk: ['Junge, komm mal her! Wisst ihr, wie spät es ist?', 'Um sechs wird gegessen. Nicht um fünf nach.', 'Hände gewaschen? Zeig mal. Beide.', 'Der Braten wartet nicht. Der Braten hat noch nie gewartet.'],
      calm: ['Ich sag ja nix. Aber ich guck auf die Uhr.'],
    },
    ramona: { sus: ['Ach, die Herren.'], talk: ['Feierabend! Ich lieg hier schon seit eins.', 'Wer zu spät kommt, kriegt die Reste. Die sind noch gut.', 'Bringt ihr mir was mit? Nein? Dann bleibt stehen und erzählt.'], calm: ['Weckt mich, wenn es Nachtisch gibt.'] },
    stefan: {
      sus: ['Genossen! Wohin?'],
      talk: ['Feierabend ist ein Menschenrecht! Pünktliches Abendessen ist Ausbeutung!', 'Bleibt stehen. Solidarität heißt: Keiner isst, bevor ich fertig bin.', 'Kommt ihr danach mit zu Kieser? Ich geb ’n Bulletproof Coffee aus. Also das Kollektiv.'],
      calm: ['Die gehen essen. Kleinbürger.'],
    },
    trinker: { sus: ['Hicks. Die mit dem heilen Wagen!'], talk: ['Vatertag ist erst vorbei, wenn der Kasten leer ist!', 'Einer geht noch. Einer geht immer.', 'Habt ihr unseren Wagen gesehen? Der war grün. Oder blau.'], calm: ['Wo wollte ich hin?'] },
  },
  things: {
    wagen: { art: `${ART}q-bollerwagen`, label: 'Bollerwagen', slow: 0.75, clink: { ms: 1600, r: 5, rest: 600 } },
    blumen: { art: `${ART}q-blumen`, label: 'Blumen' },
  },
  legend: {
    w: { art: `${ART}q-bollerwagen`, name: 'Bollerwagen', ms: 1500, quiet: true, gives: 'wagen', say: 'Vierzig Dosen leichter. Zieht sich trotzdem wie ein Klavier.' },
    g: { art: `${ART}q-bierkasten`, name: 'Stellplatz in der Garage', ms: 3000, quiet: true, needs: 'wagen', goal: true, cp: true, done: 'Der Bollerwagen steht!', say: 'Rückwärts eingeparkt. Beim ersten Versuch.' },
    f: { art: `${ART}q-blumen`, name: 'Blumen zum Selberschneiden', ms: 3000, quiet: true, gives: 'blumen', cp: true, done: 'Ein Strauß.', say: 'Zwei Euro in die Kasse des Vertrauens. Christian will eine Quittung.' },
    v: { art: `${ART}q-blumen`, name: 'Vase auf dem Terrassentisch', ms: 2500, quiet: true, needs: 'blumen', goal: true, done: 'Die Blumen stehen.', say: 'Blumen wirken. Das hat sie uns selbst beigebracht.' },
    h: { art: `${ART}q-waschbecken`, name: 'Wasserhahn an der Hauswand', ms: 3000, quiet: true, goal: true, n: 3, done: 'Ein Paar Hände sauber.', say: 'Hände waschen. Mit Seife. Unter Protest.' },
    s: { art: 'q-stuhl', name: 'Stuhl am Terrassentisch', ms: 1500, quiet: true, goal: true, done: 'Sitzt.', say: 'Hinsetzen und gucken, als säße ich hier seit halb.' },
    t: { art: 'q-phone', name: 'Telefonzelle', ms: 3000, quiet: true, oven: true, n: 1, cp: true, done: '„Wir sind gleich da!“', say: 'Wir sind quasi schon in der Einfahrt. Quasi.' },
    q: { art: `${ART}q-megafon`, name: 'Stefans Megafon', n: 0, zone: { r: 4, a: 8000, b: 4000, hold: 2500, text: 'FEIERABEND IST EIN MENSCHENRECHT!' } },
    // Ablenkung und Fundstücke
    e: { art: `${ART}q-glocke`, name: 'Glocke vom Eiswagen', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 14, text: 'BIMMELIMM! EIS!' }, done: 'Gleich bimmelt es.', say: 'Eis vor dem Essen. Das darf Hildegard nie erfahren.' },
    m: { art: `${ART}q-maibaum`, name: 'Ersatz-Maibaum auf dem Dorfplatz', ms: 2000, quiet: true, tall: true, done: 'Angesehen.', say: 'Die haben einen neuen. Kleiner. Und angekettet.' },
    l: { art: 'q-container', name: 'Dosencontainer', ms: 2000, quiet: true, done: 'Reingeguckt.', say: 'Hier fehlen genau vierzig Dosen. Also neununddreißig.' },
  },
  layouts: [{
    id: 'heimweg', name: 'Heimweg', gate: [5, 22],
    map: plan(72, 40)
      .room(1, 1, 70, 38)
      .room(1, 36, 48, 38, 'W')                                                 // Rhein
      .block(12, 3, 22, 6).block(26, 3, 36, 6).block(40, 3, 50, 6)             // Häuser an der Dorfstraße
      .block(12, 14, 20, 20).block(24, 14, 32, 20).block(36, 14, 44, 20)       // Häuser zwischen Dorfstraße und Feldweg
      .block(14, 26, 24, 30).block(30, 26, 40, 30)                             // Häuser zwischen Feldweg und Uferweg
      .v('T', 54, 1, 9).v('T', 54, 11, 27).v('T', 54, 29, 38)                  // Hecke um Hildegards Grundstück: Vordertor y 10, Gartentor y 28
      .block(60, 3, 68, 11)                                                     // Hildegards Haus
      .block(58, 30, 64, 35).room(59, 31, 63, 34).put('D', [58, 33])           // Garage
      .room(60, 19, 64, 20, '~')                                                // Terrassentisch
      .room(2, 18, 4, 20, 'P')
      .put('w', [6, 19]).put('g', [63, 31]).put('s', [60, 18], [62, 18], [64, 18]).put('v', [62, 21]).put('h', [69, 14]).put('f', [27, 23])
      .put('t', [23, 10], [44, 33]).put('q', [51, 9]).put('e', [34, 23]).put('m', [38, 10]).put('l', [48, 24])
      .put('T', [8, 8], [8, 28], [30, 9], [46, 12], [10, 23], [44, 24], [52, 20], [58, 14], [67, 24], [66, 36], [26, 33], [5, 12])
      .put('~', [16, 9], [17, 9], [28, 11], [29, 11], [42, 8], [43, 8], [22, 16], [22, 17], [34, 16], [34, 17], [18, 23], [19, 23], [38, 22], [39, 22], [46, 18], [47, 18],
        [10, 32], [11, 32], [26, 28], [27, 28], [42, 32], [43, 32], [50, 30], [51, 26], [8, 15], [9, 15], [50, 14], [51, 14], [56, 22], [57, 22], [66, 16], [67, 16],
        [56, 6], [57, 6], [66, 28], [67, 28], [34, 34], [35, 34], [20, 33], [47, 10], [6, 26], [7, 26])
      .rows(),
    variants: [{
      id: 'dorfstrasse', name: 'Der Verein sucht seinen Baum', desc: 'Auf der Dorfstraße läuft der Vorsitzende vom Junggesellenverein mit einer Liste auf und ab, zwei Junggesellen durchkämmen die Gassen bis zum Feldweg. Stefan steht mit dem Megafon am Vordertor, davor läuft der Dackel vom Nachbarn. Im Garten liegt Ramona auf der Liege, genau zwischen Garage und Terrasse.',
      enemies: [
        { type: 'hildegard', at: [62, 16], dir: 90, look: [90, 0, 180], takt: { a: 10_000, b: 5000, dir: 270 } },
        { type: 'stefan', at: [50, 11], dir: 180, look: [180, 270] },
        { type: 'ramona', at: [57, 23], dir: 90, look: [90, 0] },
        { type: 'm05-vorsitz', at: [14, 9], dir: 0, patrol: [[14, 9, 3000], [48, 9, 3000]] },
        { type: 'm05-junggeselle', at: [22, 8], dir: 90, patrol: [[22, 8, 2000], [22, 19, 2000]] },
        { type: 'm05-junggeselle', at: [34, 8], dir: 90, patrol: [[34, 8, 2000], [34, 19, 2000]] },
        { type: 'trinker', at: [6, 33], dir: 0, patrol: [[6, 33, 1000], [44, 32, 1000]] },
        { type: 'trinker', at: [46, 23], dir: 180, patrol: [[46, 23, 1000], [26, 24, 1000]] },
        { type: 'dackel', at: [52, 6], dir: 90, patrol: [[52, 6, 1500], [52, 16, 1500]] },
      ],
    }, {
      id: 'gewitter', name: 'Gewitter zieht auf', desc: 'Es wird dunkel, alle sehen schlechter, und Hildegard deckt früher: Die Uhr läuft kürzer. Stefan hat seine Kundgebung ans Gartentor hinten verlegt, der Vorsitzende sucht jetzt auf dem Feldweg, und Ramona hat ihre Liege vors Haus getragen.',
      over: { sight: 0.75, oven: { ms: 300_000, ...UHR } },
      patch: [[51, 9, '.'], [51, 29, 'q']],
      enemies: [
        { type: 'hildegard', at: [62, 16], dir: 90, look: [90, 0, 180], takt: { a: 10_000, b: 5000, dir: 270 } },
        { type: 'stefan', at: [51, 31], dir: 180, look: [180, 90] },
        { type: 'ramona', at: [57, 8], dir: 180, look: [180, 90] },
        { type: 'm05-vorsitz', at: [12, 23], dir: 0, patrol: [[12, 23, 3000], [46, 22, 3000]] },
        { type: 'm05-junggeselle', at: [14, 10], dir: 0, patrol: [[14, 10, 2000], [46, 10, 2000]] },
        { type: 'm05-junggeselle', at: [22, 8], dir: 90, patrol: [[22, 8, 2000], [22, 19, 2000]] },
        { type: 'trinker', at: [6, 33], dir: 0, patrol: [[6, 33, 1000], [44, 32, 1000]] },
        { type: 'dackel', at: [56, 14], dir: 90, patrol: [[56, 14, 1500], [56, 24, 1500]] },
      ],
    }],
  }],
}];
