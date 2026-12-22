// Woche 4 (22.6.): „Mückenabwehr“. Mücken meiden Viktor, sein Geruch ist erstmals eine Team-Fähigkeit.
// Mücken (Gegnertyp m06-muecke) wissen immer, wo die Rüther sind, und stechen jeden, den sie erreichen (kurz festgehalten, danach
// etwas langsamer). Nur im Umkreis von dreieinhalb Kacheln um Viktor haben alle Ruhe (avoids, siehe a/garten.js und stalkStep der
// Engine). Fünf Fackeln aus dem Schuppen in die Halter stecken, bevor den Gästen die Geduld ausgeht (Ofen-Uhr als „Gäste“).
// Belohnung dazu: die Event-Fähigkeit „Dunstglocke“ für Viktor (missionen.js).
import { garten, LAYOUT, STUEMPFE, BASIS, BAEUME, art } from './garten.js';

const UHR = { ms: 60_000, add: 15_000, did: 'Fackel brennt!', labels: ['Gäste: entspannt', 'Gäste: kratzen sich', 'Gäste: schlagen um sich', 'Gäste: flüchten ins Haus!'] };
const M = (at, start = 0) => ({ type: 'm06-muecke', at, dir: 0, start });

export default {
  ...BASIS, id: 'm06-woche4', name: 'Mückenabwehr', theme: 'm06-abend', timeMs: null, finish: 'goal',
  oven: UHR,
  objective: { type: 'do', label: 'Fünf Fackeln aufstellen', art: art('q-fackel') },
  intro: 'Abends am Teich hinter der Schanze stehen die Mücken in Wolken, und in acht Tagen sollen hier Gäste sitzen. Hildegard hat Gartenfackeln mit Zitronenöl besorgt, die im Schuppen liegen. Aufstellen müsste man sie, nur wird man dabei gefressen. Alle außer Viktor: Um ihn machen die Mücken einen Bogen von dreieinhalb Metern. Zum ersten Mal in der Familiengeschichte ist das für alle ein Vorteil.',
  hint: 'Mücken wissen immer, wo ihr seid, und stechen jeden, den sie erreichen: Der steht dann kurz und kratzt sich. Nur wer nah bei Viktor steht, hat Ruhe, und an Viktor selbst gehen sie gar nicht. Holt die Fackeln aus dem Schuppen und steckt sie in die fünf Halter im Garten, jeder trägt eine. Stellt Viktor dorthin, wo gearbeitet wird. Oben läuft die Geduld der Gäste ab, jede brennende Fackel bringt Zeit zurück.',
  texts: {
    success: 'Fünf Fackeln brennen, der Garten riecht nach Zitrone und ein bisschen nach Viktor. Die Mücken ziehen zum Nachbarn um. Hildegard stellt Viktor einen Stuhl mitten auf die Festwiese: „Da bleibst du sitzen bis zum Dreißigsten.“',
    fail: 'Die Mücken haben gewonnen.',
    burnt: 'Die Gäste der Generalprobe sind ins Haus geflüchtet und zählen ihre Stiche. Viktor sitzt als Einziger noch draußen. Ohne einen einzigen.',
  },
  things: { fackel: { art: art('q-fackel'), label: 'Fackel' } },
  legend: {
    f: { art: 'q-kiste', name: 'Kiste mit Gartenfackeln', ms: 1000, quiet: true, gives: 'fackel', say: 'Zitronenöl. Hält Mücken fern. Viktor hält alles fern.' },
    h: { art: art('q-halter'), name: 'Fackelhalter', ms: 4500, quiet: true, needs: 'fackel', goal: true, oven: true, n: 1, done: 'Brennt!', say: 'Steht. Die nächste.' },
    // Fundstücke (zählen nicht zum Ziel)
    l: { art: 'q-liege', name: 'Viktors Liegestuhl', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Hier liegt er sonst. Im Umkreis von drei Metern summt nichts.' },
    a: { art: 'q-hygieneset', name: 'Mückenspray von 2019', ms: 2000, quiet: true, done: 'Geschüttelt. Leer.', say: 'Abgelaufen. Ramona sagt: Das ist noch gut. Die Mücken sagen das auch.' },
  },
  layouts: [{
    id: 'garten', name: 'Garten der Schanze, abends', gate: [3, 22], ...LAYOUT, stumpf: STUEMPFE,
    map: garten()
      .put('T', ...BAEUME)
      .room(20, 7, 22, 9, 'P')                                       // Start auf der Terrasse
      .put('f', [36, 2])
      .put('h', [10, 12], [16, 19], [24, 23], [28, 13], [36, 22])
      .put('l', [8, 20]).put('a', [41, 6])
      .put('~', [14, 13], [15, 13], [22, 17], [23, 17], [26, 20], [12, 9], [33, 10], [40, 14], [34, 18], [27, 26], [20, 3], [26, 4], [8, 26], [3, 18], [19, 12], [29, 24])
      .put('T', [12, 17], [26, 16], [9, 5], [41, 12], [3, 11], [20, 21], [38, 27])
      .rows(),
    variants: [{
      id: 'daemmerung', name: 'In der Dämmerung', desc: 'Fünf Mücken, und sie kommen nacheinander: die erste vom Teich, die letzte aus der Einfahrt. Windstill, schwül, ideal. Für die Mücken.',
      enemies: [M([12, 19]), M([27, 27], 4000), M([40, 26], 8000), M([8, 3], 12_000), M([3, 26], 16_000)],
    }, {
      id: 'schwuel', name: 'Schwül vor dem Regen', desc: 'Sieben Mücken, und alle sind schon wach. Dafür haben die Gäste heute mehr Geduld: Es gibt Bowle.',
      over: { oven: { ...UHR, ms: 70_000 } },
      enemies: [M([12, 19]), M([16, 23]), M([27, 27]), M([40, 26], 3000), M([8, 3], 6000), M([3, 26], 9000), M([40, 9], 12_000)],
    }],
  }],
};
