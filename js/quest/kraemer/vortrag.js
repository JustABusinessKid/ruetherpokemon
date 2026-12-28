// Termin mit Krämers: Jörgs Vortrag (72×52, Christian). Jörg hält beim Gewerbeverein „Die Apotheke der Zukunft“, zwei Stunden mit Fragerunde.
// Weste „Technik“ (Anmeldetisch) → Stick aus Jörgs Aktentasche (Garderobe) → am Rechner alles bis auf die Schlussfolie löschen (Technik)
// → Stick ins Rednerpult (Bühne) → am Mischpult hinten im Saal das Licht dimmen: Es geht los und ist sofort vorbei.
// Stuhlreihen (~) verdecken die Sicht. Hinter die Bühne führen außer den Bühnentreppen die Kegelbahn (links) und das Stuhllager (rechts).
// Schauplatz 'saal' (js/quest/draw.js) liest aus dem Layout: stuhl (dort sind ~ Stühle), buehne (Bretter und Bühnenkante), platz (Pflaster).
import { fuehrung } from '../schritte.js';
import { plan, BIG } from './plan.js';

const REIHEN = [18, 20, 22, 24, 26, 28];
const saal = () => {
  const p = plan(72, 52)
    .room(1, 1, 26, 7).room(28, 1, 50, 7).room(52, 1, 70, 7)                                  // Kegelbahn, Hinterbühne, Stuhllager
    .room(1, 9, 12, 20).room(1, 22, 12, 34).room(14, 9, 56, 34).room(58, 9, 70, 20).room(58, 22, 70, 34) // Nebenzimmer, Küche, Saal mit Bühne, Technik, Vereinszimmer
    .room(1, 36, 16, 43).room(18, 36, 52, 43).room(54, 36, 70, 43).room(1, 45, 70, 50)        // Garderobe, Foyer, Gaststube, Vorplatz
    .put('D', [6, 8], [27, 4], [51, 4], [32, 8], [46, 8], [64, 8], [13, 15], [6, 21], [13, 28], [57, 16], [64, 21], [57, 28],
      [6, 35], [20, 35], [34, 35], [35, 35], [49, 35], [62, 35], [17, 40], [53, 40], [35, 44], [36, 44], [62, 44])
    .room(34, 48, 36, 50, 'P')
    .h('W', 14, 14, 56).put('.', [16, 14], [17, 14], [53, 14], [54, 14])                      // Bühnenkante mit zwei Treppen
    .h('W', 2, 5, 22).h('W', 5, 5, 22)                                                        // zwei Kegelbahnen
    .put('w', [29, 39]).put('t', [2, 39]).put('r', [68, 9]).put('p', [44, 12]).put('m', [32, 31])
    .put('g', [23, 2]).put('c', [39, 1]).put('l', [42, 36]).put('b', [35, 9]);
  for (const y of REIHEN) p.h('~', y, 19, 32).h('~', y, 37, 50);                              // Stuhlreihen, Mittelgang frei
  return p
    .h('~', 2, 54, 68).h('~', 3, 54, 68).h('~', 6, 54, 61).h('~', 6, 67, 69)                  // gestapelte Stühle im Lager
    .h('~', 39, 24, 28).h('~', 31, 28, 31)                                                    // Anmeldetisch, Regietisch
    .h('T', 38, 4, 13).h('T', 41, 4, 13).v('T', 60, 11, 15).h('T', 1, 42, 48).v('T', 1, 24, 29) // Garderobenschränke, Technikschrank, Fundus, Küchenzeile
    .h('~', 25, 4, 10).h('~', 31, 4, 9).h('~', 38, 58, 68).room(62, 26, 66, 29, '~')          // Küche, Theke, Sitzungstisch
    .put('T', [19, 37], [51, 37], [15, 33], [55, 33], [69, 23], [2, 10])                      // Wasserspender
    .put('~', [2, 3], [3, 3], [2, 4], [3, 4], [30, 2], [31, 2], [36, 5], [37, 5], [44, 6], [45, 6],
      [4, 12], [5, 12], [4, 13], [5, 13], [9, 17], [10, 17], [9, 18], [10, 18], [66, 9], [67, 9], [62, 18], [63, 18], [68, 16], [68, 17],
      [57, 41], [58, 41], [64, 41], [65, 41], [68, 33], [22, 37], [23, 37], [46, 37], [47, 37], [10, 43], [11, 43])
    .rows();
};

export default {
  ...BIG, id: 'kr-vortrag', name: 'Jörgs Vortrag', place: 'Bürgerhaus, Saal des Gewerbevereins', theme: 'saal', solo: 'christian',
  objective: { type: 'regie', label: 'Jörgs Vortrag auf eine Folie kürzen', art: 'q-stick' },
  regie: fuehrung({
    schritte: [
      { ch: 'w', text: 'Weste „Technik“ holen: Anmeldetisch' },
      { ch: 't', text: 'Jörgs Stick holen: Garderobe, links' },
      { ch: 'r', text: 'Folien löschen: Technik, oben rechts' },
      { ch: 'p', text: 'Stick einstecken: Rednerpult, Bühne' },
      { ch: 'm', text: 'Licht dimmen: Mischpult hinten im Saal' },
    ],
    tarnung: { ab: 0, typen: ['vorsitz', 'wirtin', 'saalwart', 'zuhoerer'], text: 'Mit Weste ist Christian die Technik. Nur Krämers kennen ihn.' },
  }),
  intro: 'Krämers können nicht, weil Jörg beim Gewerbeverein spricht: „Die Apotheke der Zukunft“, zwei Stunden mit Fragerunde. Christian hat die Rendite ausgerechnet und kürzt: auf die Schlussfolie.',
  hint: 'Folge der goldenen Spur, oben steht der nächste Schritt. Stuhlreihen verdecken die Sicht. Hinter die Bühne geht es auch über die Kegelbahn oder das Stuhllager.',
  texts: {
    success: 'Das Licht geht aus, Jörg drückt auf den Klicker: „Vielen Dank für Ihre Aufmerksamkeit.“ Elf Leute klatschen, so schnell sie können. Jörg nickt: „Lief flüssig.“ Der Abend ist frei.',
    fail: 'Jörg spricht. Folie 3 von 214. Die Fragerunde beginnt gegen Mitternacht.',
  },
  lines: { // eigene Sprüche für diesen Abend, der Rest kommt aus den Gegnertypen
    joerg: { sus: ['Ah. Sie kommen wie gerufen.'], talk: ['Hören Sie kurz zu. Folie 12: „Die Apotheke als Erlebnisraum“.', 'Ich spreche frei. Bis auf die 214 Folien.', 'Nach der Fragerunde kommt noch der Ausblick. Der dauert.', 'Karte 3: Pause für Applaus. Sie dürfen.'], calm: ['Ich muss weiterproben. Folie 13.'] },
    maita: { sus: ['Ach. Seid ihr etwa auch eingeladen?'], talk: ['Die beiden Plätze sind reserviert. Für wichtige Leute.', 'Jörg spricht zwei Stunden. Frei. Also fast.', 'Wir würden ja gern, aber nach dem Vortrag ist noch Empfang.'], calm: ['Ich muss die Plätze im Auge behalten.'] },
    jana: { talk: ['Kannst du mich filmen, wie ich zuhöre? Nee, von links.', 'Papa redet zwei Stunden. Ich hab 40 Prozent Akku.'] },
    finn: { talk: ['Hm? Weiß nicht. Frag Papa. Aber nicht jetzt, der redet.', 'Gibt’s hier WLAN?'] },
  },
  things: { stick: { art: 'q-stick', label: 'Jörgs Stick' }, kurz: { art: 'q-stick', label: 'Stick, gekürzt' } },
  legend: {
    w: { art: 'q-weste', name: 'Weste mit Namensschild', ms: 2000, quiet: true, done: 'Weste an!', say: 'Auf dem Schild steht „Technik“. Bei der Bank hieß das Vice President.' },
    t: { art: 'q-aktentasche', name: 'Jörgs Aktentasche', ms: 3000, quiet: true, gives: 'stick', done: 'Der Stick!', say: '214 Folien für elf Zuhörer. Macht 19 Folien pro Kopf.' },
    r: { art: 'q-pc', name: 'Rechner am Beamer', ms: 5000, quiet: true, needs: 'stick', gives: 'kurz', done: '213 Folien gelöscht.', say: 'Folie 87: ein Tortendiagramm mit 140 Prozent. Dafür gab es bei uns Abmahnungen.' },
    p: { art: 'q-pult', name: 'Rednerpult', ms: 3000, quiet: true, needs: 'kurz', done: 'Der Stick steckt!', say: 'Eine Folie: „Vielen Dank für Ihre Aufmerksamkeit.“ Die mit der besten Rendite.' },
    m: { art: 'q-mischpult', name: 'Mischpult', ms: 3000, quiet: true, nach: 'p', nachText: 'Erst muss der Stick ins Rednerpult.', goal: true, done: 'Licht aus, Vortrag ab!', say: 'Zwei Stunden auf zehn Sekunden. Zeitersparnis: 99,86 Prozent.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: 'q-kegel', name: 'Kugel auf der Kegelbahn', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 16, text: 'RUMMS! ALLE NEUNE!' }, done: 'Die Kugel rollt.', say: 'Alle Neune. Die einzige sichere Anlage in diesem Haus.' },
    c: { art: 'q-karteikarten', name: 'Jörgs Karteikarten', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Karte 3: „Pause für Applaus“. Karte 4: „Längere Pause für Applaus“.' },
    l: { art: 'q-zettel', name: 'Teilnehmerliste', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Elf Anmeldungen. Vier davon heißen Krämer.' },
    b: { art: 'q-leinwand', name: 'Leinwand', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Folie 1 von 214: „Über mich“. Folie 2: „Mehr über mich“.' },
  },
  labels: [[13.5, 4.4, 'Kegelbahn'], [39.5, 4.4, 'Hinterbühne'], [61.5, 5, 'Stuhllager'], [7, 15.5, 'Nebenzimmer'], [7, 28.5, 'Küche'], [27, 11.5, 'Bühne'], [35.5, 33, 'Saal'],
    [65, 14, 'Technik'], [64.5, 31.5, 'Vereinszimmer'], [9, 39.9, 'Garderobe'], [35.5, 41, 'Foyer'], [62, 40, 'Gaststube'], [18, 48, 'Vorplatz']],
  layouts: [{
    id: 'saal', name: 'Bürgerhaus', gate: [35, 47], buehne: [14, 9, 56, 14], stuhl: [[19, 18, 50, 28], [52, 1, 70, 7]], platz: [1, 45, 70, 50],
    map: saal(),
    variants: [{
      id: 'probe', name: 'Generalprobe', desc: 'Jörg probt auf der Bühne und macht Pausen für den Applaus. Maita hält vor der ersten Reihe zwei Plätze frei.',
      enemies: [
        { type: 'joerg', at: [24, 11], dir: 90, patrol: [[24, 11, 5000, 90], [40, 11, 5000, 90]] },
        { type: 'maita', at: [27, 17], dir: 0 },
        { type: 'jana', at: [41, 33], dir: 270 },
        { type: 'finn', at: [14, 37], dir: 180 },
        { type: 'vorsitz', at: [37, 37], dir: 90, look: [90, 135, 45] },
        { type: 'zuhoerer', at: [45, 41], dir: 180, look: [180, 270] },
        { type: 'zuhoerer', at: [22, 40], dir: 0, look: [0, 90] },
        { type: 'zuhoerer', at: [52, 21], dir: 180, look: [180, 90] },
        { type: 'wirtin', at: [6, 28], dir: 0, patrol: [[6, 28, 3000], [16, 30, 3000]] },
        { type: 'saalwart', at: [20, 32], dir: 0, patrol: [[20, 32, 3000], [50, 33, 3000]] },
      ],
    }, {
      id: 'einlass', name: 'Einlass', desc: 'Jörg läuft mit den Karteikarten durch den Saal und sucht jemanden zum Vorhören. Maita begrüßt im Foyer, wen sie für wichtig hält.',
      enemies: [
        { type: 'joerg', at: [35, 16], dir: 90, patrol: [[35, 16, 3000, 90], [35, 30, 2500, 90], [53, 30, 2500, 270], [53, 16, 3000, 180]] },
        { type: 'maita', at: [44, 38], dir: 180 },
        { type: 'jana', at: [38, 5], dir: 180 },
        { type: 'finn', at: [47, 31], dir: 180 },
        { type: 'vorsitz', at: [30, 11], dir: 90, look: [90, 45, 135] },
        { type: 'zuhoerer', at: [40, 42], dir: 180, look: [180, 270] },
        { type: 'zuhoerer', at: [16, 21], dir: 0, look: [0, 90] },
        { type: 'zuhoerer', at: [60, 40], dir: 180, look: [180, 270] },
        { type: 'wirtin', at: [6, 31], dir: 90, patrol: [[6, 32, 3000], [14, 37, 3000]] },
        { type: 'saalwart', at: [54, 4], dir: 0, patrol: [[54, 4, 3000], [69, 5, 3000], [64, 12, 3000]] },
      ],
    }],
  }],
};
