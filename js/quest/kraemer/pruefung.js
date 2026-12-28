// Termin mit Krämers: „Die Prüfung“ (72×52, Christian). Die Apotheke aus Mission 1 (kr-apotheke in ../kraemer-missions.js), derselbe Grundriss,
// damit man sie wiedererkennt. Anders: Start im Hof statt auf der Straße, die Rezeptur ist geteilt (Labor), der Raum unten links ist der
// Beratungsraum, und zwischen Personalraum, Rezeptur und Lager gibt es Türen (ein Weg am Flur vorbei).
// Kittel (Personalraum) → Ordner aus Jörgs Büro → im Beratungsraum auslegen → Temperaturprotokoll an den Kühlschrank → Waage auf null →
// Laufzettel an den Prüfer am Eingang. In der Apotheke ist alles in Ordnung: Der Witz ist, dass Jörg sechs Stunden lang zeigen will, wie gut
// alles stimmt. Keine Mängel, keine Verstöße erfinden. Der Prüfer ist eine erfundene Figur und steht als Ziel auf der Karte (Legende p).
import { fuehrung } from '../schritte.js';
import { plan, BIG } from './plan.js';

export default {
  ...BIG, id: 'kr-pruefung', name: 'Die Prüfung', place: 'Apotheke Krämer', theme: 'apotheke', solo: 'christian',
  objective: { type: 'regie', label: 'Die Prüfung auf fünf Minuten kürzen', art: 'q-pruef-laufzettel' },
  regie: fuehrung({
    schritte: [
      { ch: 's', text: 'Kittel anziehen: Personalraum, links' },
      { ch: 'o', text: 'Ordner holen: Jörgs Büro, oben rechts' },
      { ch: 'b', text: 'Ordner auslegen: Beratung, unten links' },
      { ch: 'k', text: 'Protokoll aushängen: Kühlschrank im Lager' },
      { ch: 'w', text: 'Waage auf null stellen: Rezeptur' },
      { ch: 'p', text: 'Laufzettel abgeben: Prüfer am Eingang' },
    ],
    tarnung: { ab: 0, typen: ['pta', 'kundin', 'bote'], text: 'Im Kittel mit Klemmbrett fragt keiner mehr. Nur Krämers kennen Christian.' },
  }),
  intro: 'Krämers können nicht, weil die Kammer die Apotheke besichtigt. Jörg will dem Prüfer alles zeigen. Jede Schublade. Christian bereitet alles so vor, dass der Prüfer nach fünf Minuten fertig ist.',
  hint: 'Folge der goldenen Spur, oben steht der nächste Schritt. Jörg sucht jemanden für seinen Rundgang: Warte, bis er weitergeht, sonst fängt er bei Station 1 an.',
  texts: {
    success: 'Der Prüfer zählt 37 Haken, sieht auf die Uhr und geht nach fünf Minuten: „Ohne Beanstandung.“ Jörg steht mit dem Zeigestock an Station 1. So schnell war hier noch keiner fertig. So enttäuscht auch nicht.',
    fail: 'Der Prüfer bekommt den Rundgang. Alle 37 Stationen. Jörg hat sich den Tag freigehalten.',
  },
  // Sprüche für diesen Tag (sonst gelten die des Typs, js/quest/engine.js)
  lines: {
    joerg: {
      sus: ['Moment. Sind Sie der Herr von der Kammer?'],
      talk: ['Schön, dass Sie da sind. Wir fangen vorn an. Station 1: meine Geschichte.', 'Bei mir ist alles in Ordnung. Das dauert, bis man das alles gesehen hat.', 'Jede Schublade ist beschriftet. Ich zeige Ihnen jede. Einzeln.', 'Sechs Stunden hab ich eingeplant. Mit Urkundenwand sieben.'],
      calm: ['Ich muss weiter. Der Prüfer wartet auf den Rundgang.'],
    },
    maita: {
      sus: ['Ach. Du bist auch hier?'],
      talk: ['Die Schnittchen sind für den Herrn von der Kammer. Finger weg.', 'Lachs vom Feinkostladen. So ein Prüfer sieht das sofort.', 'Wir würden ja gern, aber heute ist Prüfung. Ihr kennt das ja nicht.'],
      calm: ['Ich muss zurück zu den Schnittchen.'],
    },
    pta: {
      talk: ['Heute ist Prüfung. Der Chef hat seit sechs den Zeigestock in der Hand.', 'Wir haben den Rundgang dreimal geprobt. Ich war der Prüfer.', 'Der Chef hat gestern jede Schublade neu beschriftet. In Schönschrift.'],
    },
  },
  things: { ordner: { art: 'q-pruef-ordner', label: 'Jörgs Ordner' }, protokoll: { art: 'q-pruef-protokoll', label: 'Protokoll' }, laufzettel: { art: 'q-pruef-laufzettel', label: 'Laufzettel' } },
  legend: {
    s: { art: 'q-spind', name: 'Spind mit Kittel', ms: 2000, quiet: true, done: 'Kittel an!', say: 'Kittel und Klemmbrett. Ab jetzt bin ich die Innenrevision.' },
    o: { art: 'q-pruef-akten', name: 'Jörgs Aktenschrank', ms: 3000, quiet: true, gives: 'ordner', done: 'Ordner!', say: 'Vierzehn Ordner, alle lückenlos. Der hat nichts zu verbergen. Nur zu viel zu zeigen.' },
    b: { art: 'q-pruef-tisch', name: 'Tisch im Beratungsraum', ms: 3000, quiet: true, needs: 'ordner', gives: 'protokoll', done: 'Die Ordner liegen aus.', say: 'Ampelsystem: grün, grün, grün. Für Gelb und Rot hab ich nichts gefunden.' },
    k: { art: 'q-pruef-kuehlschrank', name: 'Arzneikühlschrank', ms: 3000, quiet: true, needs: 'protokoll', done: 'Das Protokoll hängt!', say: 'Fünf Grad, jeden Tag. Null Volatilität. Als Aktie langweilig, als Kühlschrank perfekt.' },
    w: { art: 'q-pruef-waage', name: 'Rezepturwaage', ms: 3000, quiet: true, gives: 'laufzettel', done: 'Null. Das Schild „geprüft“ klebt.', say: '0,000 Gramm. So genau rechne ich sonst nur Sats.' },
    p: { art: 'q-pruef-pruefer', name: 'Prüfer der Kammer', ms: 3000, quiet: true, needs: 'laufzettel', goal: true, done: 'Laufzettel übergeben!', say: '37 Punkte, 37 Haken, alles grün. In fünf Minuten sind Sie durch.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    e: { art: 'q-pruef-kasse', name: 'Kasse am HV-Tisch', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 24, text: 'KA-TSCHING!' }, done: 'Gleich klingelt die Kasse.', say: 'Das schönste Geräusch nach „Plus 70 Prozent“.' },
    r: { art: 'q-plan', name: 'Jörgs Rundgang, 40 Kopien', ms: 2000, quiet: true, done: 'Gelesen.', say: '37 Stationen, sechs Stunden. Station 1: „Meine Geschichte“.' },
    x: { art: 'q-pruef-korb', name: 'Präsentkorb für den Prüfer', ms: 2000, quiet: true, done: 'Weggestellt.', say: 'Das ist ein geldwerter Vorteil. Den stell ich weg.' },
    u: { art: 'q-aushang', name: 'Jörgs Urkundenwand', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Ohne Beanstandung“, jedes Jahr. Und jedes Jahr ein größerer Rahmen.' },
  },
  labels: [[9, 12.5, 'Personalraum'], [24, 15.5, 'Rezeptur'], [24, 22.5, 'Labor'], [43.5, 11.5, 'Lager'], [59.5, 17, 'Jörgs Büro'], [67.5, 13, 'Kopierer'], [28, 27.4, 'Flur'], [7.5, 33, 'Beratung'], [35.5, 31.5, 'Verkaufsraum'], [65, 38, 'Nachtdienst'], [24, 4.5, 'Hof']],
  layouts: [{
    id: 'apotheke', name: 'Apotheke Krämer am Prüfungstag', gate: [36, 6],
    map: plan(72, 52)
      .room(1, 1, 70, 7).room(3, 9, 14, 24).room(16, 9, 31, 17).room(16, 19, 31, 24).room(33, 9, 54, 24).room(56, 9, 63, 24).room(65, 9, 70, 24)
      .room(3, 26, 70, 28).room(3, 30, 12, 44).room(14, 30, 57, 44).room(59, 30, 70, 44).room(1, 46, 70, 50)
      .room(1, 8, 1, 45)                                                               // Lieferantengang: Hof – Flur – Straße
      .put('D', [2, 27], [12, 8], [44, 8], [8, 25], [24, 25], [40, 25], [50, 25], [60, 25], [67, 25], [6, 29], [22, 29], [48, 29], [64, 29], [13, 38], [58, 37], [35, 45], [36, 45])
      .put('D', [15, 13], [32, 13], [20, 18])                                          // neu: Personalraum – Rezeptur – Lager, Rezeptur – Labor
      .room(35, 3, 37, 5, 'P')                                                         // Start im Hof
      .v('~', 3, 11, 19, 2).put('s', [3, 15])                                          // Spinde
      .put('o', [63, 20]).put('u', [57, 9]).put('r', [70, 16])
      .put('~', [5, 37], [9, 37]).put('b', [7, 37])                                    // Beratungstisch mit zwei Stühlen
      .put('k', [49, 9])
      .h('~', 12, 20, 27).put('w', [24, 12])                                           // Arbeitstisch der Rezeptur mit Waage
      .h('~', 34, 18, 25).h('~', 34, 28, 43).h('~', 34, 46, 52).put('x', [36, 34]).put('e', [52, 34]) // Verkaufstisch mit zwei Durchgängen
      .put('p', [33, 42])
      .block(20, 37, 21, 41).block(27, 37, 28, 41).block(41, 37, 42, 41).block(48, 37, 49, 41) // Freiwahl-Regale
      .h('T', 14, 37, 50).h('T', 20, 37, 50).block(39, 17, 48, 17)                     // Kommissionierautomat mit Regalzeile
      .put('~', [8, 16], [9, 16], [8, 17], [9, 17], [12, 22], [13, 22], [17, 9], [18, 9], [29, 16], [30, 16], [18, 21], [19, 21], [27, 22], [28, 22], [30, 19],
        [34, 10], [34, 22], [35, 22], [53, 11], [53, 12], [52, 22], [53, 22], [58, 14], [59, 14], [60, 14], [57, 21], [66, 11], [66, 18], [68, 22],
        [8, 4], [9, 4], [20, 3], [21, 3], [22, 3], [28, 6], [29, 6], [50, 4], [51, 4], [58, 2], [59, 2], [1, 20], [1, 36],
        [16, 26], [34, 28], [46, 26], [56, 28], [4, 31], [11, 31], [4, 43], [11, 43], [16, 42], [17, 42], [54, 42], [55, 42], [34, 38], [35, 38],
        [62, 40], [63, 40], [66, 34], [69, 43], [10, 47], [11, 47], [22, 49], [23, 49], [46, 47], [55, 49], [56, 49])
      .rows(),
    variants: [{
      id: 'probe', name: 'Generalprobe', desc: 'Jörg probt den Rundgang: vom Prüfer am Eingang zur Urkundenwand in seinem Büro und zurück. Jana filmt im Flur, Finn steht am Verkaufstisch.',
      enemies: [
        { type: 'joerg', at: [59, 12], dir: 270, patrol: [[59, 12, 14000, 270], [60, 27, 500], [35, 40, 9000, 90], [60, 27, 500]] },
        { type: 'jana', at: [18, 28], dir: 0 },
        { type: 'finn', at: [45, 35], dir: 90 },
        { type: 'pta', at: [9, 20], dir: 90, look: [90, 180] },
        { type: 'pta', at: [34, 32], dir: 90, look: [90, 45, 135] },
        { type: 'pta', at: [36, 22], dir: 0, patrol: [[36, 22, 3000], [52, 22, 3000]] },
        { type: 'kundin', at: [24, 40], dir: 270, look: [270, 0] },
        { type: 'kundin', at: [45, 41], dir: 270, look: [270, 180] },
        { type: 'bote', at: [62, 5], dir: 180, patrol: [[62, 5, 3000], [14, 5, 3000]] },
      ],
    }, {
      id: 'schnittchen', name: 'Schnittchen', desc: 'Maita hat Schnittchen für den Prüfer gebracht und pendelt zwischen ihm und dem Präsentkorb auf dem Verkaufstisch. Jörg geht im Lager noch einmal jede Schublade durch.',
      enemies: [
        { type: 'maita', at: [37, 42], dir: 180, patrol: [[37, 42, 6000, 180], [36, 36, 4000, 270]] },
        { type: 'joerg', at: [35, 11], dir: 0, patrol: [[35, 11, 4000, 0], [52, 11, 4000, 180], [52, 22, 4000, 180], [35, 22, 4000, 0]] },
        { type: 'jana', at: [58, 22], dir: 270 },
        { type: 'finn', at: [10, 34], dir: 90 },
        { type: 'pta', at: [20, 6], dir: 270, look: [270, 0] },
        { type: 'pta', at: [34, 32], dir: 90, look: [90, 45, 135] },
        { type: 'pta', at: [22, 21], dir: 0, look: [0, 180] },
        { type: 'kundin', at: [24, 40], dir: 270, look: [270, 0] },
        { type: 'kundin', at: [52, 39], dir: 180, look: [180, 270] },
        { type: 'bote', at: [1, 12], dir: 90, patrol: [[1, 12, 3000], [1, 40, 3000]] },
      ],
    }],
  }],
};
