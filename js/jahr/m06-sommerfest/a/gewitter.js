// 26.6.: „Gewitter“. Pavillon festhalten, Lichterkette retten, Ramona rettet nur die M&Ms.
// Die Uhr des Pavillons läuft ab (Ofen-Uhr der Engine): Ein Bein festhalten bringt Zeit zurück, jedes Bein braucht danach eine Pause.
// Die Lichterkette hängt in fünf Stücken an Haken und muss in die Kiste in der Küche. Ramona (confiscate, always) nimmt jedem die
// Kette aus der Hand und drückt ihm die M&M-Schüssel in den Arm (macht langsamer): Die Kette hängt dann wieder an ihrem Haken.
// Böen (Zone im Takt) halten kurz fest, wer in der Windschneise steht. Zweite Variante: Stromausfall (dunkel).
import { garten, LAYOUT, STUEMPFE, BASIS, BAEUME, art } from './garten.js';

const UHR = { ms: 45_000, add: 20_000, did: 'Festgehalten!', labels: ['Pavillon: steht', 'Pavillon: wackelt', 'Pavillon: hebt ab!', 'Pavillon: fliegt!'] };
const RAMONA = { confiscate: true, always: true, talks: 4000, tag: { id: 'mms', slow: 0.85, label: 'M&M-Schüssel' } };
const HILDEGARD = { talks: 5000, tag: { id: 'korb', slow: 0.85, label: 'Wäschekorb' } };

export default {
  ...BASIS, id: 'm06-gewitter', name: 'Gewitter', theme: 'm06-gewitter', timeMs: null, finish: 'goal', oven: UHR,
  objective: { type: 'do', label: 'Lichterkette ins Haus bringen', art: art('q-kette') },
  intro: 'Vier Tage vor dem Fest zieht über der Schanze ein Gewitter auf. Der Pavillon steht schon, die Lichterkette hängt schon, und beides ist nicht für Windstärke acht gebaut. Der Pavillon muss am Boden bleiben und die Lichterkette ins Haus. Ramona ist auch draußen, rettet aber ausschließlich die M&Ms.',
  hint: 'Hängt die fünf Stücke der Lichterkette ab und bringt sie in die Kiste in der Küche. Oben läuft die Uhr des Pavillons: Wer ein Bein festhält, gewinnt Zeit, jedes Bein braucht danach eine Pause. Ramona nimmt jedem die Lichterkette aus der Hand und drückt ihm die M&M-Schüssel in den Arm: Die Kette hängt dann wieder am Haken. In den Windschneisen kommt alle paar Sekunden eine Böe. Wer dann drinsteht, steht.',
  texts: {
    success: 'Die Lichterkette liegt trocken in der Küche, der Pavillon steht schief, aber er steht. Ramona sitzt im Flur auf dem Boden, die Schüssel im Arm: „Kein einziges ist nass geworden. Die halten jetzt wieder bis 2031.“',
    fail: 'Die Lichterkette hängt noch im Regen.',
    burnt: 'Der Pavillon hebt ab, dreht sich einmal über der Hecke und landet beim Nachbarn im Gemüsebeet. Der Nachbar schreibt mit.',
  },
  lines: {
    ramona: { sus: ['Du da! Hände frei?'], talk: ['Die M&Ms werden nass! Halt die Schüssel!', 'Abgelaufen sind die erst, wenn sie nass werden. Vorher nicht.', 'Der Pavillon ist versichert. Die M&Ms nicht.'],
      take: ['Die Kette ist egal! Nimm die M&Ms!', 'Leg das hin. Erst die Schüssel, dann der Rest.'], help: ['Du hast die Hände frei? Dann halt die M&Ms!', 'Schüssel. Arm. Halten. Danke.'], calm: ['Die roten zuerst. Die sind am wertvollsten.'] },
    hildegard: { sus: ['Junge! Die Wäsche!'], talk: ['Junge, komm mal her! Die Wäsche wird nass, halt den Korb!', 'Bei Gewitter geht man nicht unter Bäume. Und nicht unter Pavillons.', 'Ich hab gleich gesagt, wir feiern drinnen.'], calm: ['Die Handtücher sind hin.'] },
    'm06-nachbar': { talk: ['Wenn Ihr Pavillon in mein Beet fliegt, schreibe ich das auf.', 'Bei Gewitter grillen. Typisch Rüther.', 'Ihre Lichterkette blinkt in mein Schlafzimmer.'] },
  },
  things: { kette: { art: art('q-kette'), label: 'Lichterkette', slow: 0.9 } },
  legend: {
    b: { art: art('q-bein'), name: 'Pavillon-Bein', ms: 2500, quiet: true, oven: true, n: 99, cd: 15_000, done: 'Hält wieder.', say: 'Vier Beine, vier Heringe. Drei davon sind Löffel.' },
    l: { art: art('q-kette'), name: 'Lichterkette am Haken', ms: 3000, quiet: true, gives: 'kette', n: 1, say: 'Abgehängt. Zwanzig Birnen, eine geht.' },
    k: { art: 'q-kiste', name: 'Kiste in der Küche', ms: 1200, quiet: true, needs: 'kette', goal: true, n: 5, done: 'Trocken verstaut.', say: 'Rein damit. Das Entwirren macht nächstes Jahr jemand anders.' },
    w: { art: art('q-boee'), name: 'Windschneise', n: 0, zone: { r: 2.2, a: 6000, b: 3000, hold: 1500, text: 'BÖE!', cd: 4000, color: '#c8dce8' } },
    // Fundstücke (zählen nicht zum Ziel)
    m: { art: art('q-mms'), name: 'Ramonas M&Ms', ms: 2000, quiet: true, done: 'Probiert. Knuspern nicht mehr.', say: 'Abgelaufen seit 2019. Sie rettet sie trotzdem zuerst.' },
    g: { art: art('q-grill'), name: 'Der Grill im Regen', ms: 2000, quiet: true, done: 'Deckel drauf.', say: 'Die Kohle hat Christian gemacht. Die brennt auch nass. Sagt er.' },
  },
  layouts: [{
    id: 'garten', name: 'Garten der Schanze im Gewitter', gate: [3, 22], ...LAYOUT, stumpf: STUEMPFE,
    map: garten()
      .put('T', ...BAEUME)
      .room(20, 7, 22, 9, 'P')                                       // Start auf der Terrasse
      .put('b', [18, 13], [25, 13], [18, 18], [25, 18])              // der Pavillon steht auf der Festwiese
      .put('l', [15, 11], [28, 11], [11, 18], [29, 21], [22, 23])
      .put('k', [15, 2])
      .put('w', [13, 14], [28, 16])
      .put('m', [21, 15]).put('g', [27, 13])
      .h('~', 16, 20, 23).put('~', [20, 14], [23, 14], [9, 12], [15, 21], [26, 25], [33, 13], [36, 19], [40, 24], [20, 3], [26, 4], [38, 5], [3, 18], [8, 24], [16, 26])
      .put('T', [9, 16], [26, 22], [9, 5], [41, 12], [3, 11], [33, 26])
      .rows(),
    variants: [{
      id: 'wolkenbruch', name: 'Wolkenbruch', desc: 'Ramona pendelt mit der Schüssel zwischen Pavillon und Terrassentür. Hildegard nimmt am Teich die Wäsche ab und drückt jedem einen Korb in die Hand.',
      enemies: [
        { type: 'ramona', at: [21, 17], dir: 270, ...RAMONA, patrol: [[21, 17, 3000, 270], [24, 11, 1000], [26, 8, 3000, 90]] },
        { type: 'hildegard', at: [9, 19], dir: 0, ...HILDEGARD, patrol: [[9, 19, 4000, 0], [16, 22, 4000, 270]] },
        { type: 'm06-nachbar', at: [38, 16], dir: 180, look: [180, 90] },
      ],
    }, {
      id: 'stromausfall', name: 'Stromausfall', desc: 'Der erste Blitz hat die Sicherung mitgenommen: Es ist stockdunkel, alle sehen nur halb so weit. Ramona irrt mit der Schüssel zwischen Pavillon und Teich herum, Hildegard sammelt hinten auf der Wiese die Handtücher ein, und der Nachbar steht mit der Taschenlampe am Gartentor.',
      over: { dark: true },
      enemies: [
        { type: 'ramona', at: [21, 20], dir: 270, ...RAMONA, patrol: [[21, 20, 3000, 270], [14, 17, 3000, 0], [27, 20, 3000, 180]] },
        { type: 'hildegard', at: [27, 19], dir: 180, ...HILDEGARD, patrol: [[27, 19, 4000, 180], [27, 25, 4000, 180]] },
        { type: 'm06-nachbar', at: [30, 23], dir: 180, look: [180, 270] },
      ],
    }],
  }],
};
