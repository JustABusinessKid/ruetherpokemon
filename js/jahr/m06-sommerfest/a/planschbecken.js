// Woche 2 (8.6.): „Das Planschbecken“. Micha pumpt mit einem PS3-Lüfter auf, Viktor will rein, alle anderen wollen das nicht.
// Wettlauf der Engine: Viktor (runner) läuft ab start zum Beckenrand; kommt er an, ist die Mission verloren. Jeder aus der Familie,
// der ihn sieht, hält ihn drei Sekunden auf. Micha kann die Gartentore schließen (closable): Dann muss Viktor außen herum an der
// Terrasse vorbei. Der Obstgarten ist hier ganz von der Hecke umschlossen (zwei Tore), der Weg oben herum bleibt immer offen.
import { garten, LAYOUT, STUEMPFE, BASIS, GLOCKE, BAEUME, art } from './garten.js';

const VIKTOR = { talk: ['Ich will nur kurz rein!', 'Baden ist nicht Duschen. Das ist ein Unterschied.', 'Lasst mich durch. Ich hab Hitzefrei.', 'Im Becken ist noch Platz. Ungeschlagen logisch.'] };
const KAMMER = { art: art('q-ventil'), ms: 5000, noise: 4, needs: 'luefter', keep: true, goal: true, done: 'Prall!' };

export default {
  ...BASIS, id: 'm06-woche2', name: 'Das Planschbecken', theme: 'm06-schanze', solo: 'micha', timeMs: null, finish: 'goal', closable: true,
  objective: { type: 'do', label: 'Alle drei Luftkammern aufpumpen', art: art('q-ventil') },
  intro: 'Das Planschbecken fürs Sommerfest liegt platt auf der Wiese. Die Luftpumpe ist weg, aber Micha hat eine bessere Idee: Der Lüfter einer PS3 der ersten Generation schafft mehr als jede Pumpe und ist lauter als ein Laubbläser. Er steckt in einem der Kartons mit Michas PS3-Teilen. Das Problem ist Viktor. Der will rein, sobald Luft drin ist, und alle anderen wollen genau das nicht.',
  hint: 'Suche den PS3-Lüfter in den Kartons (mal stehen sie in der Küche, mal liegen sie noch im Auto in der Einfahrt) und pumpe damit die drei Luftkammern am Becken auf. Viktor kommt aus dem Obstgarten. Tippe die beiden Gartentore in der Hecke an, um sie zu schließen: Dann muss er oben herum an der Terrasse vorbei, und dort hält ihn die Familie immer wieder auf. Der Lüfter ist laut und lockt an, wer in der Nähe steht. Sitzt Viktor im Becken, bevor es voll ist, war alles umsonst.',
  texts: {
    success: 'Drei Kammern, prall wie ein Autoreifen. Viktor steht am Beckenrand und erklärt, dass Baden kein Duschen ist. Hildegard hält den Schlauch im Anschlag. Das Planschbecken kann aufgebaut werden, und die PS3 klingt ohne Lüfter fast wie vorher.',
    fail: 'Das Becken bleibt platt.',
    race: 'Viktor sitzt drin. Halb voll, aber er sitzt. „Wer zuerst drin ist, dem gehört es. Ungeschlagen logisch.“ Das Wasser kann man jetzt wegkippen.',
  },
  lines: {
    hildegard: { sus: ['Halt! Keiner geht ins Becken!', 'Moment mal. Wo willst du hin?'], talk: ['Micha! Ist das der Lüfter aus deiner PlayStation?', 'Junge, das Ding ist lauter als der Rasenmäher.', 'Pass auf, dass der Viktor nicht reinsteigt!', 'Erst wird geduscht, dann gebadet. Das gilt für alle.'] },
    christian: { sus: ['Stopp. Das Becken ist noch nicht an der Börse.'], talk: ['Lüfter auf Volllast. Plus 70 Prozent Luft.', 'Ein Planschbecken ist auch nur eine Blase. Damit kenn ich mich aus.', 'Wenn Viktor reingeht, fällt der Kurs von dem Wasser.'] },
    ramona: { sus: ['Halt! Das Becken ist noch nicht eröffnet.'], talk: ['Das Becken ist von 2019. Das ist noch gut.', 'Die Luftpumpe hab ich verkauft. War im Sale.', 'Wenn Viktor drin war, kriegst du dafür nichts mehr.'] },
  },
  things: { luefter: { art: art('q-luefter'), label: 'PS3-Lüfter' } },
  legend: {
    s: { art: 'q-kiste', name: 'Karton mit PS3-Teilen', kind: 'search', hits: 1, traps: 1, ms: 2500, quiet: true, gives: 'luefter', done: 'Der Lüfter!', trap: 'Vierzig Controller rutschen raus!', trapMs: 1500, say: 'Erste Generation. Der hebt ein Planschbecken an, wenn man nicht aufpasst.' },
    a: { ...KAMMER, name: 'Luftkammer am Boden', say: 'Klingt wie ein Düsenjet. Läuft also normal.' },
    b: { ...KAMMER, name: 'Luftkammer in der Mitte', say: 'Die PS3 hat das acht Stunden am Tag gemacht. Ohne Pause.' },
    c: { ...KAMMER, name: 'Luftkammer am Rand', say: 'Noch ein Stoß. Der Lüfter wird nicht mal warm. Doch, wird er.' },
    e: { ...GLOCKE, say: 'Essen! Wer kommt, steht Viktor im Weg. So ist der Plan.' },
    u: { art: 'q-auto', name: 'Michas Auto', n: 0 },
    // Fundstücke (zählen nicht zum Ziel)
    k: { art: 'q-paket', name: 'Karton vom Planschbecken', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Für zwei Kinder oder einen Viktor.“ Steht da wirklich.' },
    y: { art: 'q-ps3', name: 'Michas PS3 ohne Lüfter', ms: 2000, quiet: true, done: 'Angefasst. Heiß.', say: 'Läuft auch ohne. Ungefähr vier Minuten.' },
  },
  layouts: [{
    id: 'garten', name: 'Garten der Schanze', gate: [3, 22], ...LAYOUT, stumpf: STUEMPFE,
    map: garten()
      .put('T', ...BAEUME)                                           // was von Woche 1 übrig ist
      .v('T', 31, 8, 10).put('T', [31, 16], [31, 28]).put('D', [31, 15]) // Obstgarten ganz umschlossen: Tore (31,15) und (31,23), oben herum am Schuppen vorbei
      .h('T', 10, 20, 30)                                            // Hecke vor der Terrasse: Wer oben herum kommt, muss fast die ganze Terrasse entlang
      .room(14, 7, 16, 9, 'P')                                       // Start am linken Ende der Terrasse
      .room(24, 17, 29, 20, 'W')                                     // das Becken (noch platt, das Wasser ist schon drin)
      .put('a', [23, 18]).put('b', [26, 21]).put('c', [28, 21])
      .put('s', [14, 2], [16, 2])
      .put('u', [3, 9])
      .put('e', [18, 11]).put('k', [20, 17]).put('y', [19, 7])
      .put('~', [18, 13], [19, 13], [14, 14], [16, 22], [21, 23], [22, 23], [10, 10], [11, 10], [33, 13], [40, 22], [36, 17], [22, 3], [24, 4], [38, 5], [8, 4], [3, 17], [20, 20])
      .put('T', [12, 16], [22, 26], [9, 5], [41, 12], [3, 12], [18, 19])
      .rows(),
    variants: [{
      id: 'nachmittag', name: 'Viktor hat Hitzefrei', desc: 'Viktor steht hinten im Obstgarten und hat das Becken schon gesehen. Hildegard jätet dort die Beete, Christian telefoniert am Ende der Terrasse, und Ramona sortiert neben dem Schuppen die Poolnudeln für den Sale. Die Kartons mit den PS3-Teilen stehen in der Küche.',
      enemies: [
        { type: 'viktor', at: [41, 27], dir: 180, runner: true, to: [26, 16], start: 22_000, lines: VIKTOR },
        { type: 'hildegard', at: [38, 21], dir: 90 },
        { type: 'christian', at: [30, 8], dir: 180 },
        { type: 'ramona', at: [33, 3], dir: 90, look: [90, 135] },
      ],
    }, {
      id: 'kofferraum', name: 'Die Kartons sind noch im Auto', desc: 'Micha hat die Kartons mit den PS3-Teilen im Kofferraum vergessen, das Auto steht in der Einfahrt. Viktor döst noch hinten im Obstgarten. Ramona zählt dort, was sich verkaufen lässt, Hildegard gießt am Ende der Terrasse die Kübel, und Christian liegt neben dem Schuppen in der Sonne.',
      patch: [[14, 2, '.'], [16, 2, '.'], [2, 10, 's'], [4, 10, 's']],
      enemies: [
        { type: 'viktor', at: [41, 27], dir: 180, runner: true, to: [26, 16], start: 28_000, lines: VIKTOR },
        { type: 'ramona', at: [36, 19], dir: 90 },
        { type: 'hildegard', at: [29, 8], dir: 180 },
        { type: 'christian', at: [34, 5], dir: 90, look: [90, 180] },
      ],
    }],
  }],
};
