// Mai 2027, 22.5.: „Leergut“ (Getränkemarkt, 44×28, Christian allein). 40 Dosen vom Vatertag müssen zurück: drei Säcke zu je
// dreizehn Dosen in den Automaten (39). Die vierzigste hat eine Beule, der Automat nimmt sie nicht, also diskutiert Christian
// sie an Kasse 1 persönlich aus. Der Sack klappert: wer zu lange am Stück läuft, lockt an. Der Getränkemarkt ist ausgedacht.
import { plan, MAI, ART, R, lotse } from './bau.js';

export default [{
  ...MAI, id: 'm05-leergut', name: 'Leergut', place: 'Getränkemarkt, Leergutannahme', theme: 'm05-markt', solo: 'christian',
  padArt: `${ART}q-bollerwagen`,
  objective: { type: 'do', label: '40 Dosen zurückbringen', art: 'q-dose' },
  intro: 'Vom Vatertag sind 40 leere Dosen übrig. Das sind zehn Euro, und zehn Euro sind in Bitcoin irgendwann ein Haus. Drei Säcke zu je dreizehn, bleibt eine. Die hat eine Beule.',
  hint: 'Bring die Säcke zum Automaten oben rechts und kümmere dich dann um die letzte Dose. Immer der Spur nach.',
  regie: lotse({ ziele: 'aj', texte: {
    b: st => `Sack ${st.objs.find(o => o.ch === 'a').count + 1} von 3 holen: Bollerwagen, links`, a: 'Sack abgeben: Automat, oben rechts',
    v: 'Letzte Dose holen: Bollerwagen, links', x: 'Dose 40 einwerfen: Klappe unterm Automat', j: 'Dose ausdiskutieren: Kasse 1, unten',
  } }),
  tipps: [
    R('klappert', 'Der Sack klappert, wenn du lange am Stück läufst. Dann kommt jemand nachsehen.', { hand: 'sack' }),
    R('reden', 'Alle hier haben eine Meinung zu deinen Dosen. Anhören kostet ein paar Sekunden.', { erwischt: 1 }),
    R('beule', 'Die mit der Beule. Der Automat hat auch dafür eine Klappe.', { hand: 'dose40' }),
    R('kasse', '„Gebinde nicht erkannt.“ Dann eben persönlich, an Kasse 1. Christian hat Zeit.', { hand: 'beule' }),
    R('durchsage', 'Die Durchsage an der Information lockt alle in Hörweite dorthin.', { nah: 'd' }),
    R('schluss', 'Noch drei Minuten bis Ladenschluss. Dann fährt das Rolltor runter.', { rest: 180_000 }, { variante: 'ladenschluss' }),
  ],
  texts: {
    success: '39 Dosen im Automaten: 9,75 Euro. Die vierzigste hat Christian an Kasse 1 persönlich ausdiskutiert, zwanzig Minuten, mit Verweis auf seine Zeit als Vice President: 25 Cent, bar auf die Hand. Macht zehn Euro. Er legt sie an. Plus 70 Prozent, irgendwann.',
    fail: 'Die Dosen fahren wieder mit nach Hause.',
    time: 'Ladenschluss. Das Rolltor fährt runter, die Dosen fahren wieder mit nach Hause. Morgen sind sie mehr wert. Bestimmt.',
  },
  lines: {
    hildegard: {
      sus: ['Christian? Was machst du denn hier?'],
      talk: ['Junge, komm mal her! Trag mir mal den Kasten Wasser.', 'Vierzig Dosen? Wer hat die denn alle getrunken?', 'Wenn du schon da bist: Nimm Sprudel mit. Den stillen. Nein, den anderen.'],
      calm: ['Dann trag ich ihn eben selbst. Mit meinem Rücken.'],
    },
    ramona: { sus: ['Auch wegen dem Angebot hier?'], talk: ['Dosenbier im Angebot! Abgelaufen, aber im Angebot!', 'Alles muss raus! Der Laden gehört mir zwar nicht, aber trotzdem!', 'Zwei Kästen zum Preis von dreien. Das ist noch gut.'], calm: ['Dann nicht. Das Angebot gilt eh nur bis gestern.'] },
    detektiv: { sus: ['Moment. Was ist in dem Sack?'], talk: ['Sackkontrolle. Sind das alles Ihre Dosen?', 'Wir hatten hier schon Leute, die Dosen von der Straße bringen.', 'Ich beobachte Sie seit dem Eingang.'], calm: ['Nur Leergut. Schade.'] },
    kunde: { sus: ['Ey. Hinten anstellen.'], talk: ['Mit vierzig Dosen an die Kasse? Hinten anstellen!', 'Ich hab nur ein Teil. Ein Teil!', 'Die Schlange fängt da hinten an.'] },
    putzkraft: { talk: ['Nicht mit dem tropfenden Sack über den nassen Boden!', 'Hier wird gewischt. Außen rum.'] },
  },
  things: {
    sack: { art: `${ART}q-dosensack`, label: 'Sack mit 13 Dosen', slow: 0.9, clink: { ms: 1500, r: 5, rest: 600 } },
    dose40: { art: `${ART}q-dose40`, label: 'Dose 40' }, beule: { art: `${ART}q-dose40`, label: 'Dose 40, abgelehnt' },
  },
  legend: {
    b: { art: `${ART}q-bollerwagen`, name: 'Bollerwagen mit Leergut', ms: 1500, quiet: true, gives: 'sack', say: 'Dreizehn Stück. Sauber gezählt, wie bei der Deutschen Bank.' },
    a: { art: `${ART}q-automat`, name: 'Leergutautomat', ms: 3000, needs: 'sack', goal: true, n: 3, done: 'Dreizehn Dosen durch.', say: 'Null Komma zwei fünf mal dreizehn. Das läuft.' },
    v: { art: `${ART}q-dose40`, name: 'Die vierzigste Dose', ms: 1000, quiet: true, gives: 'dose40', n: 1, done: 'Eingesteckt.', say: 'Die letzte. Die hat eine Beule. Das ist Charakter.' },
    x: { art: `${ART}q-automat`, name: 'Leergutautomat, rechte Klappe', ms: 3000, needs: 'dose40', gives: 'beule', n: 1, done: '„Gebinde nicht erkannt.“', say: 'Nicht erkannt? Die ist von derselben Palette wie die anderen 39!' },
    j: { art: 'q-tresen', name: 'Kasse 1', ms: 6000, quiet: true, needs: 'beule', goal: true, done: '25 Cent. Bar auf die Hand.', say: 'Deutsche Bank ist kein Geringverdiener. Aber Pfand ist Pfand.' },
    // Ablenkung und Fundstücke
    d: { art: 'q-mikro', name: 'Durchsage an der Information', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 14, text: 'BITTE DIE 17 AN DIE INFORMATION!' }, done: 'Gleich knackt der Lautsprecher.', say: 'Die 17 bitte. Wer immer die 17 ist.' },
    o: { art: 'q-sign', name: 'Angebotsschild', ms: 2000, quiet: true, done: 'Gelesen.', say: '24 Dosen für 9,99. Macht 6 Euro Pfand. Das ist eine Rendite von sechzig Prozent. Ich kauf zwei.' },
    s: { art: `${ART}q-pfandbon`, name: 'Spendenbox für Pfandbons', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Pfand spenden? Ich bin doch nicht die Sparkasse.' },
  },
  layouts: [{
    id: 'markt', name: 'Getränkemarkt', gate: [8, 24],
    map: plan(44, 28)
      .room(1, 1, 30, 20)                                                  // Verkaufsraum
      .room(32, 1, 42, 12).room(32, 14, 42, 20)                           // Leergutannahme, Lager
      .room(1, 22, 10, 26).room(12, 22, 42, 26)                           // Eingang, Kassenzone
      .put('D', [5, 21], [20, 21], [11, 24], [31, 6], [37, 13], [37, 21])
      .block(6, 4, 7, 16).block(11, 4, 12, 16).block(16, 4, 17, 16).block(21, 4, 22, 16).block(26, 4, 27, 16) // Regalreihen
      .room(2, 23, 4, 25, 'P')
      .h('T', 23, 15, 18).h('T', 25, 30, 33)                              // Kassenbänder
      .put('b', [6, 26]).put('v', [7, 26]).put('a', [42, 3]).put('x', [42, 7]).put('j', [19, 23])
      .put('d', [1, 1]).put('o', [14, 17]).put('s', [40, 12])
      .put('~', [3, 10], [9, 8], [14, 12], [19, 6], [24, 14], [29, 10], [9, 18], [10, 18], [24, 18], [25, 18], [34, 16], [35, 16], [40, 18], [13, 25], [14, 25],
        [33, 3], [34, 3], [39, 23], [40, 23], [8, 23], [34, 10], [35, 10], [29, 2], [3, 3], [18, 19], [24, 25], [25, 25])
      .rows(),
    variants: [{
      id: 'samstag', name: 'Samstagvormittag', desc: 'Der Laden ist voll. Hildegard sucht in Gang drei den richtigen Sprudel, Ramona hat das Dosenbier-Angebot entdeckt, der Detektiv dreht seine Runde, an Kasse 2 steht eine Schlange, und ein Kunde läuft vor den Kassen auf und ab und sucht die kürzeste. Der Marktleiter zählt im Lager Kästen.',
      enemies: [
        { type: 'm05-marktleiter', at: [37, 17], dir: 270, look: [270, 180] },
        { type: 'm05-kassiererin', at: [34, 24], dir: 180, look: [180, 270] },
        { type: 'kunde', at: [29, 24], dir: 0, look: [0, 270] },
        { type: 'kunde', at: [28, 25], dir: 0, look: [0, 90] },
        { type: 'kunde', at: [13, 22], dir: 0, patrol: [[13, 22, 3000, 90], [27, 22, 3000, 90]] },
        { type: 'hildegard', at: [14, 8], dir: 90, look: [90, 270], tag: { id: 'wasser', slow: 0.8, label: 'Kasten Wasser' } },
        { type: 'ramona', at: [24, 2], dir: 90, look: [90, 180, 0] },
        { type: 'detektiv', at: [3, 2], dir: 0, patrol: [[3, 2, 1500], [24, 2, 1500], [24, 18, 1500], [3, 18, 1500]] },
      ],
    }, {
      id: 'ladenschluss', name: 'Kurz vor Ladenschluss', desc: 'In acht Minuten fährt das Rolltor runter, oben läuft die Zeit. Der Laden ist fast leer, dafür wird gewischt, der Detektiv steht vorn an der Information, Hildegard sucht im Lager den stillen Sprudel, und der Marktleiter macht seine Abschlussrunde durch die Kassenzone.',
      over: { timeMs: 480_000 },
      enemies: [
        { type: 'm05-marktleiter', at: [14, 24], dir: 0, patrol: [[14, 24, 4000], [26, 25, 4000]] },
        { type: 'detektiv', at: [3, 4], dir: 0, look: [0, 90, 270] },
        { type: 'putzkraft', at: [9, 19], dir: 0, patrol: [[9, 19, 2500], [24, 19, 2500]] },
        { type: 'hildegard', at: [40, 16], dir: 0, look: [0, 90], tag: { id: 'wasser', slow: 0.8, label: 'Kasten Wasser' } },
        { type: 'kunde', at: [29, 24], dir: 0, look: [0, 270] },
      ],
    }],
  }],
}];
