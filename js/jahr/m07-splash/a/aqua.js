// 20.7. „Aqua-Kieser“ (46×28, 1 bis 3 Rüther): die vier Tretboote am Hengsteysee losmachen, bevor Stefan sie für seinen Kurs belegt.
// Kette: Schlüssel aus den Schlüsselkästen am Bootsverleih (suchen, zwei Treffer) → vier Boote an zwei Stegen losschließen.
// Stefan ist der Wettläufer (m07-stefan, langsam): Erst trinkt er seinen Kaffee aus, dann schleppt er das Kursmaterial zur Anmeldung. Kommt er an, ist die Mission verloren.
// Kursteilnehmerinnen, die ihn sehen, halten ihn mit Fragen auf (die Kursglocke lockt sie in seinen Weg). An einem Boot sitzt ein Schwan
// (blocker): altes Brot vom Kiosk an die Futterstelle am Ufer bringen (er zieht ab) oder werfen (er ist kurz beschäftigt).
import { fuehrung } from '../../../quest/schritte.js';
import { plan, A, BASIS, stellen, traeger, besetzt, rivale } from './bau.js';

const BOOT = { art: A('q-tretboot'), ms: 4000, quiet: true, needs: 'schluessel', keep: true, goal: true, done: 'Losgemacht!' };
const see = () => plan(46, 28)
  .room(1, 1, 44, 15).room(1, 16, 44, 17, '+').room(1, 18, 44, 26, 'W')                    // Liegewiese, Sandstreifen, See
  .room(1, 1, 8, 6, ':').room(2, 2, 4, 4, 'P')                                             // Parkplatz
  .room(9, 4, 44, 5, ':').room(21, 6, 22, 17, ':')                                         // Uferweg und Weg zum Verleih
  .room(12, 16, 13, 24, '=').room(30, 16, 31, 24, '=')                                     // zwei Stege
  .block(19, 11, 24, 14).block(36, 1, 41, 3).block(15, 15, 16, 17)                         // Bootsverleih, Kiosk, DLRG-Turm
  .h('T', 8, 3, 9).h('T', 9, 26, 34).put('T', [2, 12], [10, 11], [28, 12], [35, 13], [41, 12], [43, 8], [6, 14], [26, 7], [33, 7], [16, 7])
  .put('~', [4, 10], [8, 13], [11, 13], [14, 10], [27, 14], [33, 12], [38, 14], [42, 15], [25, 16], [36, 16], [5, 16], [18, 9], [38, 9]);

// Was gerade dran ist, je Rüther: Brot zur Futterstelle, Schlüssel zu einem freien Boot. Wer nichts trägt, holt erst Brot (solange ein Schwan
// ein Boot besetzt), sonst einen Schlüssel. Gezeigt wird nur der nächste geschlossene Kasten, nicht der richtige.
const kasten = o => o.open && o.content === 'hit' && !o.done;
function naechstes(st) {
  // Solange der Schwan sitzt, zählt sein ganzer Steg als besetzt: Er stellt jeden, der dort vorbeiwill
  const offen = stellen(st, 'abcd').filter(o => !o.done), sitzt = offen.find(o => besetzt(st, o)), frei = offen.filter(o => !sitzt || (o.x < 22) !== (sitzt.x < 22)), hat = n => st.units.filter(u => u.thing === n).length;
  const schwan = offen.length > frei.length && !stellen(st, 'h')[0].done, s = stellen(st, 's'), bund = s.filter(kasten);
  const fuer = u => {
    if (u.thing === 'brot') return stellen(st, 'h');
    if (u.thing) return frei.length ? frei : schwan && !hat('brot') && hat(null) === 0 ? stellen(st, 'q') : [];
    if (schwan && !hat('brot')) return stellen(st, 'q');
    return offen.length > hat('schluessel') && hat('schluessel') < 2 ? (bund.length ? bund : s.filter(o => !o.open)) : [];
  };
  return traeger(st.units.filter(u => fuer(u).length)).flatMap(u => fuer(u).map(o => ({ ...o, wer: u.i })));
}
const TEXT = { q: 'Altes Brot holen: Kiosk, oben rechts', h: 'Schwan füttern: Futterstelle am Ufer', s: 'Schlüssel suchen: Kästen am Verleih', a: 'Boot losmachen: linker Steg, links', b: 'Boot losmachen: linker Steg, rechts', c: 'Boot losmachen: rechter Steg, links', d: 'Boot losmachen: rechter Steg, rechts' };

export const aqua = {
  ...BASIS, id: 'm07-aqua', name: 'Aqua-Kieser', place: 'Hengsteysee, Bootsverleih', theme: 'm07-see',
  objective: { type: 'do', label: 'Alle vier Tretboote losmachen', art: A('q-tretboot') },
  ohneUhr: 'Stefan kommt', meter: { label: 'Stefan' },
  regie: fuehrung({
    schritte: [{ ziele: naechstes, fertig: st => stellen(st, 'abcd').every(o => o.done), text: (st, z) => TEXT[z?.ch] || 'Vier Tretboote losmachen: an den Stegen' }],
    mit: {
      ...rivale('m07-stefan', 'Stefan kommt in', 'Stefan am Verleih in'),
      // Schlüssel und Brot passen nicht in eine Hand: Fürs Brot kommt der Schlüssel zurück in seinen Kasten, dort ist er wieder zu holen und anzutippen
      darf(st, u, o) {
        if (o.ch !== 'q' || u.thing !== 'schluessel') return null;
        const k = st.objs.find(s => s.ch === 's' && s.open && s.content === 'hit'); k.count = 0; k.done = false;
        return true;
      },
    },
  }),
  intro: 'Stefan plant Aqua-Kieser: Krafttraining im Hengsteysee, die Geräte sind vier Tretboote. Die Rüther brauchen sie für das Rennen am Sonntag. Also müssen sie weg sein, bevor er sie belegt.',
  hint: 'Füttert den Schwan weg, sucht einen Schlüssel und macht alle vier Boote los. Die Leiste oben zeigt, wann Stefan da ist.',
  tipps: [
    { id: 'schwan', sagt: 'Auf einem Boot sitzt ein Schwan und lässt niemanden ran. Altes Brot an der Futterstelle, und er zieht ab.', wann: { ab: 1500 } },
    { id: 'kasten', sagt: 'In zwei der fünf Kästen steckt ein Bootsschlüssel. Einer reicht für alle Boote.', wann: { nah: 's', r: 5 } },
    { id: 'schluessel', sagt: 'Den Schlüssel behältst du. Damit gehen alle vier Boote auf.', wann: { hand: 'schluessel' } },
    { id: 'stefan', sagt: 'Stefan läuft los. Wer ihn sieht, hält ihn mit Fragen auf. Die Kursglocke am Uferweg ruft die Kursteilnehmerinnen in seinen Weg.', wann: { wenn: st => st.enemies.some(e => e.type === 'm07-stefan' && st.time > e.opt.start) }, an: [24, 3] },
    { id: 'kegel', sagt: 'Wer in einen Blickkegel läuft, wird festgequatscht. Das kostet Zeit, und die läuft für Stefan.', wann: { erwischt: 1 } },
  ],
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
      id: 'vormittag', name: 'Vormittagskurs', desc: 'Der Schwan sitzt am rechten Steg vor Boot 4. Der Rettungsschwimmer schaut vom Turm über das Wasser, der Bootsverleiher pendelt vor der Anmeldung, und auf der Wiese warten vier Kursteilnehmerinnen. Stefan steht am Kiosk und trinkt aus.',
      enemies: [
        { type: 'm07-stefan', at: [42, 4], dir: 180, to: [22, 9], start: 125_000 },
        { type: 'm07-schwan', at: [31, 20], dir: 90, blocker: true, look: [90, 180, 0] },
        { type: 'm07-dlrg', at: [17, 16], dir: 90, look: [90, 135, 45] },
        { type: 'platzwart', at: [20, 9], dir: 270, patrol: [[20, 9, 3000, 270], [25, 9, 3000, 270]] },
        { type: 'm07-kursler', at: [9, 9], dir: 0, look: [0, 90] },
        { type: 'm07-kursler', at: [12, 12], dir: 270, look: [270, 0] },
        { type: 'm07-kursler', at: [30, 13], dir: 180, look: [180, 270] },
        { type: 'm07-kursler', at: [37, 10], dir: 270, look: [270, 180] },
      ],
    }, {
      id: 'abendkurs', name: 'Abendkurs', desc: 'Der Schwan hat den linken Steg übernommen und bewacht Boot 1. Der Rettungsschwimmer läuft das Ufer ab, die Kursteilnehmerinnen stehen schon am Verleih Schlange. Stefan kommt früher, dafür vom anderen Ende des Parkplatzes.',
      enemies: [
        { type: 'm07-stefan', at: [7, 6], dir: 0, to: [22, 9], start: 135_000, lines: { talk: ['Abendkurs ist der beste Kurs. Danach ist man schon bettfertig.', 'Moment. Ich muss erst die Boote belegen.', 'Die Zehnerkarte gilt auch im Wasser. Doppelt, eigentlich.'] } },
        { type: 'm07-schwan', at: [12, 20], dir: 90, blocker: true, look: [90, 0, 180] },
        { type: 'm07-dlrg', at: [4, 17], dir: 0, patrol: [[4, 17, 2500, 90], [27, 17, 2500, 90], [42, 17, 2500, 90], [27, 17, 0]] },
        { type: 'platzwart', at: [25, 10], dir: 0, look: [0, 90] },
        { type: 'm07-kursler', at: [20, 8], dir: 90, look: [90, 180] },
        { type: 'm07-kursler', at: [13, 9], dir: 0, look: [0, 270] },
        { type: 'm07-kursler', at: [35, 11], dir: 180, look: [180, 90] },
        { type: 'm07-kursler', at: [40, 7], dir: 180, look: [180, 270] },
      ],
    }],
  }],
};
