// 20.7. „Aqua-Kieser“ (46×28, 1 bis 3 Rüther): die vier Tretboote am Hengsteysee losmachen, bevor Stefan sie für seinen Kurs belegt.
// Kette: Schlüssel aus den Schlüsselkästen am Bootsverleih (suchen, zwei Treffer) → vier Boote an zwei Stegen losschließen.
// Stefan ist der Wettläufer (m07-stefan, langsam): Erst trinkt er seinen Kaffee aus, dann schleppt er das Kursmaterial zur Anmeldung. Kommt er an, ist die Mission verloren.
// Kursteilnehmerinnen, die ihn sehen, halten ihn mit Fragen auf (die Kursglocke lockt sie in seinen Weg). An einem Boot sitzt ein Schwan
// (blocker): altes Brot vom Kiosk an die Futterstelle am Ufer bringen (er zieht ab) oder werfen (er ist kurz beschäftigt).
import { plan, A, BASIS } from './bau.js';

const BOOT = { art: A('q-tretboot'), ms: 4000, quiet: true, needs: 'schluessel', keep: true, goal: true, done: 'Losgemacht!' };
const see = () => plan(46, 28)
  .room(1, 1, 44, 15).room(1, 16, 44, 17, '+').room(1, 18, 44, 26, 'W')                    // Liegewiese, Sandstreifen, See
  .room(1, 1, 8, 6, ':').room(2, 2, 4, 4, 'P')                                             // Parkplatz
  .room(9, 4, 44, 5, ':').room(21, 6, 22, 17, ':')                                         // Uferweg und Weg zum Verleih
  .room(12, 16, 13, 24, '=').room(30, 16, 31, 24, '=')                                     // zwei Stege
  .block(19, 11, 24, 14).block(36, 1, 41, 3).block(15, 15, 16, 17)                         // Bootsverleih, Kiosk, DLRG-Turm
  .h('T', 8, 3, 9).h('T', 9, 26, 34).put('T', [2, 12], [10, 11], [28, 12], [35, 13], [41, 12], [43, 8], [6, 14], [26, 7], [33, 7], [16, 7])
  .put('~', [4, 10], [8, 13], [11, 13], [14, 10], [27, 14], [33, 12], [38, 14], [42, 15], [25, 16], [36, 16], [5, 16], [18, 9], [38, 9]);

export const aqua = {
  ...BASIS, id: 'm07-aqua', name: 'Aqua-Kieser', place: 'Hengsteysee, Bootsverleih', theme: 'm07-see',
  objective: { type: 'do', label: 'Alle vier Tretboote losmachen', art: A('q-tretboot') },
  intro: 'Stefan hat eine Geschäftsidee, die keine sein darf: Aqua-Kieser am Hengsteysee, Krafttraining im Wasser, die Geräte sind vier Tretboote. In ein paar Minuten belegt er sie für seinen Kurs, und dann fährt bis zum Herbst niemand mehr Tretboot. Die Rüther brauchen die Boote für das Rennen am Sonntag. Also müssen sie weg sein, bevor Stefan an der Anmeldung steht.',
  hint: 'Die Bootsschlüssel hängen in den Kästen rund um den Verleih: In zweien steckt einer. Wer einen Schlüssel trägt, kann Boote losschließen, und behält ihn dabei. An einem Boot sitzt ein Schwan und lässt niemanden ran: Altes Brot vom Kiosk an die Futterstelle zwischen den Stegen bringen, dann zieht er ab. Geworfenes Brot lenkt ihn und alle in der Nähe nur kurz ab. Brot und Schlüssel passen nicht gleichzeitig in eine Hand. Stefan trinkt erst seinen Kaffee aus und schleppt dann das Kursmaterial zur Anmeldung. Jede Kursteilnehmerin, die ihn sieht, hält ihn mit einer Frage auf. Die Kursglocke am Uferweg ruft alle in Hörweite zusammen, am besten genau in seinen Weg.',
  texts: {
    success: 'Vier Tretboote treiben in der Seemitte, Stefan steht an der Anmeldung und füllt trotzdem das Formular aus. „Dann machen wir Trockenübungen“, sagt er. Die Kursteilnehmerinnen stellen sich in einer Reihe auf den Steg und treten in die Luft.',
    fail: 'Die Boote bleiben am Steg.',
    race: 'Stefan steht an der Anmeldung: „Vier Boote, zwölf Wochen, auf das Kollektiv.“ Aqua-Kieser findet statt. Die Tretboote sind jetzt Geräte.',
  },
  lines: {
    platzwart: { sus: ['He! Die Boote sind reserviert!'], talk: ['Ohne Pfandmarke kein Boot. Und Pfandmarken sind aus.', 'Der Herr mit dem Stirnband hat alle vier vorbestellt. Fürs Kollektiv, sagt er.', 'Zwanzig Euro die halbe Stunde. Treten müssen Sie selbst.'], calm: ['Ich bin im Kassenhäuschen.'] },
  },
  things: {
    schluessel: { art: 'q-key', label: 'Bootsschlüssel' },
    brot: { art: A('q-brot'), label: 'Altes Brot', throw: { range: 5, r: 5, ms: 9000, text: 'Platsch. Brot!' } },
  },
  legend: {
    s: { art: 'q-kasten', name: 'Schlüsselkasten', kind: 'search', hits: 2, traps: 1, ms: 2500, quiet: true, gives: 'schluessel', done: 'Ein Bootsschlüssel!', empty: 'Nur Pfandmarken.', trap: 'Die Schwimmwesten fallen raus!', trapMs: 4000, say: 'Am Anhänger steht „Boot“. Mehr Sicherheit braucht ein See nicht.' },
    a: { ...BOOT, name: 'Tretboot 1', say: 'Die Kette ist ab. Das Boot gehört jetzt dem See.' },
    b: { ...BOOT, name: 'Tretboot 2', say: 'Los. Leise treiben, nicht treten.' },
    c: { ...BOOT, name: 'Tretboot 3', say: 'Nummer drei. Der Lack ist ab, die Pedale gehen.' },
    d: { ...BOOT, name: 'Tretboot 4, der Schwan', say: 'Das mit dem Schwanenhals. Das nimmt beim Rennen bestimmt wieder Stefan.' },
    q: { art: A('q-brot'), name: 'Brotkorb am Kiosk', ms: 1000, quiet: true, gives: 'brot', say: 'Von vorgestern. Für Schwäne ist das frisch.' },
    h: { art: A('q-futterstelle'), name: 'Futterstelle am Ufer', ms: 2000, quiet: true, needs: 'brot', clears: true, done: 'Gefüttert.', say: 'Hier, Brot. Der Steg ist ab jetzt nur noch ein Steg.', clearSay: '*Der Schwan watschelt los. Brot geht vor Boot.*' },
    n: { art: 'q-tresen', name: 'Anmeldung am Bootsverleih', n: 0 },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: A('q-glocke'), name: 'Kursglocke', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 14, text: 'BIMM! KURSBEGINN!' }, done: 'Gleich läutet sie.', say: 'Kursbeginn. Nur dass der Kurs gerade woanders stattfindet.' },
    p: { art: 'q-aushang', name: 'Kursplan', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Aqua-Kieser: 90 Minuten treten, danach ist man breit. Zwölf Wochen, Zahlung an das Kollektiv.' },
    t: { art: 'q-kaffee', name: 'Stefans Thermoskanne', ms: 2000, quiet: true, done: 'Dran gerochen.', say: 'Bulletproof Coffee. Die Butter schwimmt oben. Wie später die Kursteilnehmer.' },
  },
  layouts: [{
    id: 'ufer', name: 'Ufer mit zwei Stegen', gate: [43, 16],
    map: see()
      .put('s', [18, 12], [25, 12], [20, 15], [23, 15], [18, 14]).put('n', [22, 10])
      .put('a', [11, 20]).put('b', [14, 23]).put('c', [29, 22]).put('d', [32, 20])
      .put('q', [38, 4]).put('h', [24, 17]).put('g', [24, 3]).put('p', [34, 5]).put('t', [42, 2])
      .rows(),
    variants: [{
      id: 'vormittag', name: 'Vormittagskurs', desc: 'Der Schwan sitzt am rechten Steg vor Boot 4. Der Rettungsschwimmer schaut vom Turm über das Wasser, der Bootsverleiher pendelt zwischen Kasse und Steg, und auf der Wiese warten vier Kursteilnehmerinnen. Stefan steht am Kiosk und trinkt aus.',
      enemies: [
        { type: 'm07-stefan', at: [42, 4], dir: 180, to: [22, 9], start: 60_000 },
        { type: 'm07-schwan', at: [31, 20], dir: 90, blocker: true, look: [90, 180, 0] },
        { type: 'm07-dlrg', at: [17, 16], dir: 90, look: [90, 135, 45] },
        { type: 'platzwart', at: [22, 15], dir: 90, patrol: [[22, 15, 3000, 90], [30, 17, 3000, 90]] },
        { type: 'm07-kursler', at: [9, 9], dir: 0, look: [0, 90] },
        { type: 'm07-kursler', at: [12, 12], dir: 270, look: [270, 0] },
        { type: 'm07-kursler', at: [30, 13], dir: 180, look: [180, 270] },
        { type: 'm07-kursler', at: [37, 10], dir: 270, look: [270, 180] },
      ],
    }, {
      id: 'abendkurs', name: 'Abendkurs', desc: 'Der Schwan hat den linken Steg übernommen und bewacht Boot 1. Der Rettungsschwimmer läuft das Ufer ab, die Kursteilnehmerinnen stehen schon am Verleih Schlange. Stefan kommt früher, dafür vom anderen Ende des Parkplatzes.',
      enemies: [
        { type: 'm07-stefan', at: [7, 6], dir: 0, to: [22, 9], start: 75_000, lines: { talk: ['Abendkurs ist der beste Kurs. Danach ist man schon bettfertig.', 'Moment. Ich muss erst die Boote belegen.', 'Die Zehnerkarte gilt auch im Wasser. Doppelt, eigentlich.'] } },
        { type: 'm07-schwan', at: [12, 20], dir: 90, blocker: true, look: [90, 0, 180] },
        { type: 'm07-dlrg', at: [4, 17], dir: 0, patrol: [[4, 17, 2500, 90], [27, 17, 2500, 90], [42, 17, 2500, 90], [27, 17, 0]] },
        { type: 'platzwart', at: [25, 10], dir: 0, look: [0, 90] },
        { type: 'm07-kursler', at: [20, 8], dir: 90, look: [90, 180] },
        { type: 'm07-kursler', at: [17, 10], dir: 0, look: [0, 270] },
        { type: 'm07-kursler', at: [35, 11], dir: 180, look: [180, 90] },
        { type: 'm07-kursler', at: [40, 7], dir: 180, look: [180, 270] },
      ],
    }],
  }],
};
