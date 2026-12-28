// Termin mit Krämers: „Der neue Wagen“ (72×54, Ramona). Krämers können nicht, weil sie den neuen Wagen abholen, mit Einweisung. Ramona holt ihn vorher ab.
// Ausweis und Klemmbrett (Empfang) → Abholschein (Büro 2) → Stempel (Kasse) → Schlüssel (Werkstatt) → Einweisung am Wagen (Übergabehalle, der lange Schritt).
// Zwei Wege nach hinten: vorn durch Ausstellung und Flur oder außen herum durch Werkstatt und Hof. Die obere Raumreihe hat Zwischentüren, so kommt man
// am Flur vorbei. Schauplatz autohaus (js/quest/draw.js): ~~ = Wagen, in layout.indoor auf Podest oder Hebebühne; ~ einzeln oder ab drei = Schreibtisch, Tresen; zwei übereinander = Sitzgruppe.
import { fuehrung } from '../schritte.js';
import { plan, BIG } from './plan.js';

const HAUS = ['autoverkaeufer', 'autokasse', 'kfzmeister', 'wartekundin']; // fallen auf Ausweis und Klemmbrett herein
const STAMM = [ // stehen in beiden Varianten gleich
  { type: 'autoverkaeufer', at: [4, 32], dir: 90 },
  { type: 'autoverkaeufer', at: [5, 14], dir: 0, look: [0, 90] },
  { type: 'autokasse', at: [28, 12], dir: 90 },
  { type: 'wartekundin', at: [52, 34], dir: 180, look: [180, 270] },
];

export default {
  ...BIG, id: 'kr-wagen', name: 'Der neue Wagen', place: 'Autohaus, Neuwagenauslieferung', theme: 'autohaus', solo: 'ramona',
  objective: { type: 'regie', label: 'Krämers neuen Wagen abholen', art: 'q-wagen-tuch' },
  regie: fuehrung({
    schritte: [
      { ch: 'e', text: 'Ausweis und Klemmbrett: Empfang, links' },
      { ch: 'a', text: 'Abholschein holen: Büro 2, oben links' },
      { ch: 'k', text: 'Schein stempeln lassen: Kasse, nebenan' },
      { ch: 's', text: 'Schlüssel holen: Werkstatt, unten rechts' },
      { ch: 'w', text: 'Einweisung durchstehen: am Wagen, Halle' },
    ],
    tarnung: { ab: 0, typen: HAUS, text: 'Mit Ausweis und Klemmbrett gehört Ramona zum Haus. Nur der Verkaufsleiter und Krämers stutzen.' },
  }),
  intro: 'Krämers können nicht, weil sie den neuen Wagen abholen. Mit Einweisung, das dauert den ganzen Tag. Ramona holt ihn vorher ab und stellt ihn Krämers vor die Tür.',
  hint: 'Folge der goldenen Spur, oben steht der nächste Schritt. Hinter den Ausstellungswagen sieht dich kein Verkäufer.',
  texts: {
    success: 'Der Wagen steht vor Krämers Tür, mit Schleife. Der Tag ist frei. Jörg möchte trotzdem eine Einweisung geben: der ganzen Familie, zwei Stunden, mit Handbuch.',
    fail: 'Der Wagen steht noch unter dem Tuch. Krämers holen ihn ab. Mit Einweisung.',
  },
  things: { schein: { art: 'q-zettel', label: 'Abholschein' }, stempel: { art: 'q-plan', label: 'Gestempelter Schein' }, schluessel: { art: 'q-key', label: 'Wagenschlüssel' } },
  legend: {
    e: { art: 'q-klemmbrett', name: 'Empfangstresen', ms: 2000, quiet: true, done: 'Ausweis um, Klemmbrett dabei!', say: 'Besucherausweis. Pfand fünf Euro. Schreib ich auf.' },
    a: { art: 'q-schublade', name: 'Schreibtisch des Verkäufers', ms: 3000, quiet: true, gives: 'schein', done: 'Abholschein!', say: 'Überführung 1.190. Der Wagen steht vierzig Meter weiter. Gestrichen.' },
    k: { art: 'q-stempel', name: 'Kasse und Zulassung', ms: 4000, quiet: true, needs: 'schein', gives: 'stempel', done: 'Gestempelt.', say: 'Servicepaket Gold, 1.490. Was ist drin? „Service.“ Gestrichen.' },
    s: { art: 'q-kasten', name: 'Schlüsselkasten', ms: 3000, quiet: true, needs: 'stempel', gives: 'schluessel', done: 'Schlüssel!', say: 'Winterräder 2.300. Es ist Dezember, die sind schon drauf. Gestrichen.' },
    w: { art: 'q-wagen-tuch', gross: 64, name: 'Der neue Wagen', ms: 9000, quiet: true, needs: 'schluessel', goal: true, done: 'Eingewiesen!', say: 'Vierzig Minuten Einweisung. Mitgeschrieben: Der Blinker ist links.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: 'q-mikro', name: 'Mikrofon für Durchsagen', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 16, text: 'DING DONG! FAMILIE KRÄMER ZUR KASSE!' }, done: 'Gleich kommt die Durchsage.', say: 'Bei „Kasse“ kommen sie. Bei „Treffen“ nie.' },
    l: { art: 'q-zettel', name: 'Sonderausstattungsliste', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Einstiegsleisten, beleuchtet, mit Namen: 890. Falls sie vergessen, wem er gehört.' },
    n: { art: 'q-plan', name: 'Angebot mit Nachlass', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Nachlass, von Hand: 0,5 Prozent. Dahinter drei Ausrufezeichen.' },
    f: { art: 'q-felge', name: 'Felgenwand', ms: 2000, quiet: true, done: 'Angesehen.', say: '21 Zoll, 4.800 der Satz. Rund sind die anderen auch.' },
    c: { art: 'q-kaffee', name: 'Kaffeeautomat', ms: 2000, quiet: true, done: 'Probiert.', say: 'Kaffee gratis. Der Becher kostet 50 Cent.' },
  },
  labels: [[30, 4.4, 'Hof'], [5.5, 19, 'Büro 1'], [17, 19, 'Büro 2'], [28.5, 18, 'Kasse'], [43, 20, 'Übergabe'], [55, 21.4, 'Teilelager'], [65.5, 28, 'Werkstatt'], [24, 25.4, 'Flur'],
    [7, 40, 'Empfang'], [30, 34.6, 'Ausstellung'], [53, 40, 'Wartebereich'], [50, 49, 'Kundenparkplatz']],
  layouts: [{
    id: 'autohaus', name: 'Autohaus mit Werkstatt und Hof', gate: [30, 47], indoor: [[14, 28, 45, 44], [60, 8, 70, 44]],
    map: plan(72, 54)
      .room(1, 1, 70, 6)                                                                  // Hof
      .room(1, 8, 10, 22).room(12, 8, 21, 22).room(23, 8, 34, 22).room(36, 8, 49, 22).room(51, 8, 58, 22) // Büro 1, Büro 2, Kasse, Übergabehalle, Teilelager
      .room(60, 8, 70, 44)                                                                // Werkstatt
      .room(1, 24, 58, 26)                                                                // Flur
      .room(1, 28, 12, 44).room(14, 28, 45, 44).room(47, 28, 58, 44)                      // Empfang, Ausstellung, Wartebereich
      .room(1, 46, 70, 52)                                                                // Straße mit Kundenparkplatz
      .put('D', [29, 45], [30, 45], [65, 45], [13, 36], [46, 36], [59, 40])               // Eingang, Werkstatttor, vorn von Raum zu Raum
      .put('D', [6, 27], [20, 27], [40, 27], [52, 27], [59, 25], [6, 23], [17, 23], [28, 23], [40, 23], [54, 23]) // am Flur
      .put('D', [22, 15], [35, 15], [50, 16], [59, 12], [5, 7], [42, 7], [43, 7], [65, 7]) // Zwischentüren der oberen Reihe, Rolltor und Hoftüren
      .room(29, 48, 31, 50, 'P')
      .h('~', 35, 3, 9).put('e', [6, 35]).put('a', [17, 11]).h('~', 14, 25, 32).put('k', [28, 14]).put('s', [69, 44]).put('w', [43, 14])
      .put('g', [33, 21]).put('l', [9, 9]).put('n', [21, 20]).put('f', [70, 30]).put('c', [58, 29])
      .h('~', 31, 17, 18).h('~', 31, 24, 25).h('~', 31, 31, 32).h('~', 31, 37, 38).h('~', 31, 43, 44)   // Ausstellungswagen, hintere Reihe
      .h('~', 37, 18, 19).h('~', 37, 25, 26).h('~', 37, 33, 34).h('~', 37, 41, 42)                      // mittlere Reihe (33/34: Vorführwagen)
      .h('~', 42, 16, 17).h('~', 42, 22, 23).h('~', 42, 36, 37).h('~', 42, 42, 43)                      // vordere Reihe am Schaufenster
      .h('~', 16, 62, 63).h('~', 16, 67, 68).h('~', 24, 62, 63).h('~', 24, 67, 68).h('~', 32, 62, 63).h('~', 32, 67, 68) // Hebebühnen
      .h('~', 2, 8, 9).h('~', 2, 14, 15).h('~', 2, 20, 21).h('~', 2, 26, 27).h('~', 2, 50, 51).h('~', 2, 56, 57)         // Neuwagen im Hof
      .h('~', 51, 4, 5).h('~', 51, 10, 11).h('~', 51, 16, 17).h('~', 51, 40, 41).h('~', 51, 46, 47).h('~', 51, 52, 53)   // Kundenparkplatz
      .h('T', 22, 1, 3).h('T', 8, 12, 14).h('T', 8, 30, 33).h('T', 22, 46, 48).h('T', 15, 53, 56).h('T', 19, 53, 56).v('T', 70, 18, 22).v('T', 70, 34, 38) // Schränke und Regale
      .put('T', [1, 24], [46, 24], [47, 44], [1, 44])                                    // Wasserspender
      .put('~', [3, 12], [8, 12], [3, 17], [8, 17], [14, 11], [20, 11], [14, 17], [20, 17], [25, 19], [31, 19], [37, 9], [48, 9],
        [21, 34], [29, 34], [39, 34], [2, 41], [2, 42], [10, 41], [10, 42], [50, 31], [50, 32], [55, 31], [55, 32], [50, 38], [50, 39], [55, 38], [55, 39], [61, 10], [69, 10], [61, 42], [69, 42])
      .rows(),
    variants: [{
      id: 'abholtag', name: 'Krämers sind schon da', desc: 'Maita lässt sich in der Ausstellung die Farbe erklären, Jörg sieht sich in der Werkstatt Felgen an. Jana und Finn sitzen im Vorführwagen.',
      enemies: [
        { type: 'maita', at: [21, 40], dir: 180, patrol: [[21, 40, 5000, 180], [27, 40, 4000, 0]] },
        { type: 'joerg', at: [68, 30], dir: 0, patrol: [[68, 30, 6000, 0], [64, 36, 3000, 90]] },
        { type: 'jana', at: [33, 37], dir: 90 },
        { type: 'finn', at: [34, 37], dir: 90 },
        { type: 'verkaufsleiter', at: [12, 25], dir: 0, patrol: [[12, 25, 3000, 0], [48, 25, 3000, 180]] },
        { type: 'autoverkaeufer', at: [16, 40], dir: 0 },
        { type: 'autoverkaeufer', at: [16, 33], dir: 0, patrol: [[16, 33, 2500, 0], [44, 33, 2500, 180]] },
        { type: 'kfzmeister', at: [65, 11], dir: 90, patrol: [[65, 11, 3000], [65, 41, 3000]] },
        ...STAMM,
      ],
    }, {
      id: 'vorgefahren', name: 'Maita ist vorgefahren', desc: 'Maita umkreist den Wagen unter dem Tuch und prüft die Schleife. Jörg sucht draußen noch einen Parkplatz, der Verkaufsleiter dreht seine Runde durch die Ausstellung.',
      enemies: [
        { type: 'maita', at: [39, 11], dir: 0, patrol: [[39, 11, 4000, 0], [47, 11, 4000, 90], [47, 18, 4000, 180], [39, 18, 4000, 270]] },
        { type: 'joerg', at: [42, 47], dir: 0, patrol: [[42, 47, 4000, 0], [62, 47, 4000, 180]] },
        { type: 'jana', at: [56, 30], dir: 0 },
        { type: 'verkaufsleiter', at: [16, 39], dir: 0, patrol: [[16, 39, 3000, 0], [44, 39, 3000, 180]] },
        { type: 'autoverkaeufer', at: [29, 33], dir: 90, look: [90, 0, 180] },
        { type: 'autoverkaeufer', at: [8, 25], dir: 0, patrol: [[8, 25, 2500, 0], [50, 25, 2500, 180]] },
        { type: 'kfzmeister', at: [60, 4], dir: 0, patrol: [[60, 4, 3000], [68, 4, 3000]] },
        ...STAMM,
      ],
    }],
  }],
};
