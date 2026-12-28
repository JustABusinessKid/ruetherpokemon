// Termin mit Krämers: Die neue Küche (72×56, Micha). Krämers können nicht, weil die Küche kommt und sie beim Aufbau dabei sein müssen.
// Micha baut sie in der Nacht davor selbst auf: Blaumann und Schränke von der Palette (Garage) → Kochinsel verschrauben (Küche) →
// Arbeitsplatte von der Terrasse holen und auflegen → Strom im Keller einschalten → am Kühlschrank den Lieferschein abzeichnen.
// Dasselbe Haus wie in „Die besseren Gäste“, von der Garagenseite und bei Nacht. Zwei Wege überall hin: durchs Haus (Hauswirtschaftsraum,
// Flur) oder außen herum (Seitenweg links, Garten unten, Terrasse rechts; Kellertür und Terrassentür stehen offen).
import { fuehrung } from '../schritte.js';
import { plan, BIG } from './plan.js';

// Nachts reden Krämers über anderes als tagsüber (mission.lines gilt vor den Sprüchen des Typs)
const NACHTS = {
  maita: {
    sus: ['Jörg? Schraubst du da?'],
    talk: ['Ich hole nur Wasser. Still, zimmerwarm, aus der Glasflasche.', 'Die Schlafmaske trage ich auf der Stirn. Auf den Augen macht sie Falten.', 'Morgen kommt die Küche. Kochinsel, vier Meter. Da müssen wir dabei sein.', 'Sie sind von der Küchenfirma? Um drei? Das nenne ich Service.'],
    calm: ['Ich brauche meine acht Stunden. Gute Nacht.'],
  },
  joerg: {
    sus: ['Moment. Sind Sie der Vorarbeiter?'],
    talk: ['Zwölf Grad. Auch nachts. Da sehe ich lieber selbst nach.', 'Vier Meter Kochinsel. Wissen Sie, was das für die Statik heißt? Ich erkläre es Ihnen.', 'Induktion habe ich mir angelesen. Im Grunde ist das wie in der Apotheke.', 'Beim Aufbau bin ich morgen dabei. Sonst wird das nichts.'],
    calm: ['Ich sehe noch mal nach dem Wein.'],
  },
  jana: {
    sus: ['Warte kurz, hier läuft einer rum.'],
    talk: ['Nee, ich telefoniere. Seit elf.', 'Die Küche wird so krass. Ich hab sie schon gepostet.', 'Kannst du das Flurlicht anlassen? Wegen der Story.'],
    calm: ['Bin wieder da. Wo war ich?'],
  },
  finn: {
    talk: ['Hm? Ich schlaf gleich. Nur noch die Runde.', 'Psst. Mama denkt, ich schlafe.', 'Papa sagt, die Insel hat vier Meter. Keine Ahnung, wofür.'],
  },
};

export default {
  ...BIG, id: 'kr-kueche', name: 'Die neue Küche', place: 'Bei Krämers zu Hause, in der Nacht davor', theme: 'villanacht', solo: 'micha', lines: NACHTS,
  objective: { type: 'regie', label: 'Krämers Küche über Nacht aufbauen', art: 'q-kochinsel' },
  regie: fuehrung({
    schritte: [
      { ch: 'b', text: 'Blaumann und Schränke: Garage, oben links' },
      { ch: 'o', text: 'Kochinsel verschrauben: Küche, Mitte' },
      { ch: 'p', text: 'Arbeitsplatte holen: Terrasse, rechts' },
      { ch: 'a', text: 'Platte auflegen: Kochinsel, Küche' },
      { ch: 's', text: 'Strom einschalten: Keller, unten links' },
      { ch: 'l', text: 'Lieferschein abzeichnen: Kühlschrank' },
    ],
    tarnung: { ab: 0, typen: ['hundenachbar', 'kuechenmonteur'], text: 'Im Blaumann ist Micha ein Monteur. Nur Krämers wundern sich, wer nachts schraubt.' },
  }),
  intro: 'Krämers können nicht, weil die neue Küche kommt. Kochinsel, vier Meter. Da müssen sie dabei sein, wenn die Monteure aufbauen. Micha baut sie in der Nacht davor selbst auf.',
  hint: 'Folge der goldenen Spur, oben steht der nächste Schritt. Maita holt sich nachts Wasser, Jörg sieht nach dem Wein. Außen ums Haus herum sieht einen keiner.',
  texts: {
    success: 'Um sieben klingeln die Monteure. Die Küche steht, der Lieferschein ist abgezeichnet. Jörg erklärt ihnen trotzdem, wie man eine Kochinsel aufbaut. Maita findet, es hätten auch vier Meter zehn sein können.',
    fail: 'Die Küche liegt noch in der Garage. Beim Aufbau müssen Krämers dabei sein.',
  },
  things: { schraenke: { art: 'q-korpus', label: 'Unterschränke' }, platte: { art: 'q-arbeitsplatte', label: 'Arbeitsplatte' } },
  legend: {
    b: { art: 'q-palette', name: 'Palette der Monteure', ms: 2500, quiet: true, gives: 'schraenke', done: 'Blaumann an, Schränke geschultert!', say: 'Der Blaumann lag obendrauf. Passt. Die Schränke wiegen nichts, alles Pressspan.' },
    o: { art: 'q-korpus', name: 'Platz der Kochinsel', ms: 4500, quiet: true, needs: 'schraenke', goal: true, done: 'Die Insel steht!', say: 'Anleitung? 48 Seiten, kein Wort. Ich schraub nach Gefühl. Hält länger.' },
    p: { art: 'q-arbeitsplatte', name: 'Arbeitsplatte', ms: 2500, quiet: true, gives: 'platte', done: 'Arbeitsplatte!', say: 'Vier Meter. Kam nicht um die Ecke, also liegt sie draußen. Planung vom Fachmann.' },
    a: { art: 'q-kochinsel', name: 'Kochinsel', ms: 3500, quiet: true, needs: 'platte', goal: true, done: 'Die Platte liegt!', say: 'Deren Wasserwaage sagt: schief. Meine sagt: gerade. Meine ist von 1998.' },
    s: { art: 'q-kasten', name: 'Sicherungskasten', ms: 3000, quiet: true, goal: true, done: 'Strom ist da!', say: 'Induktion. Angeblich wird nur der Topf heiß. Glaub ich, wenn ich draufgefasst hab.' },
    l: { art: 'q-kuehlschrank', name: 'Kühlschrank mit Lieferschein', ms: 3000, quiet: true, goal: true, done: 'Abgezeichnet!', say: 'Montage abgenommen, Mängel: keine. Unterschrift unleserlich, wie beim Fachmann.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    w: { art: 'q-waschmaschine', name: 'Waschmaschine', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 18, text: 'RUMMS! RUMMS! RUMMS!' }, done: 'Gleich schleudert sie.', say: 'Schleudergang, 1600 Touren. Die Transportsicherung ist noch drin. Das hört man.' },
    q: { art: 'q-prospekt', name: 'Prospekt vom Küchenstudio', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Kochinsel 23.900 Euro. Ohne Geräte. Dafür bau ich dir drei, mit Geräten.' },
    r: { art: 'q-altekueche', name: 'Die alte Küche', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Eiche rustikal, 1994. Die war noch gut. Die hält im Keller noch dreißig Jahre.' },
    v: { art: 'q-lieferwagen', name: 'Lieferwagen der Monteure', ms: 2000, quiet: true, done: 'Reingeschaut.', say: 'Auf dem Auftrag steht: drei Mann, zwei Tage. Ich brauch eine Nacht und keinen Kaffee.' },
    e: { art: 'q-weinschrank', name: 'Weinklimaschrank', ms: 2000, quiet: true, done: 'Bewundert.', say: 'Zwölf Grad, WLAN, App. Ein Kühlschrank, der nach Hause telefoniert. Mein Keller kann das ohne Strom.' },
  },
  labels: [[36, 4.6, 'Einfahrt'], [11.5, 16, 'Garage'], [26, 12, 'Hauswirtschaft'], [42, 11.5, 'Küche'], [58, 19.5, 'Esszimmer'], [67, 18, 'Terrasse'], [32, 26.4, 'Flur'],
    [9, 37, 'Keller'], [25, 35, 'Weinkeller'], [36, 37, 'Treppe'], [46.5, 34, 'Schlafzimmer'], [58, 34, 'Finns Zimmer'], [36, 50.5, 'Garten']],
  layouts: [{
    id: 'haus', name: 'Haus, Keller, Garten', gate: [4, 5],
    outdoor: [[0, 0, 71, 6], [0, 7, 1, 45], [64, 7, 71, 45], [0, 46, 71, 55]],            // hier liegt Schnee
    kartons: [[3, 8, 52, 22], [3, 30, 17, 44]],                                             // Garage, Hauswirtschaft, Küche, Keller: Kartons statt Möbel
    map: plan(72, 56)
      .room(1, 1, 70, 6)                                                                     // Straße und Einfahrt
      .room(1, 7, 1, 45)                                                                     // Seitenweg links am Haus: Einfahrt – Kellertür – Garten
      .room(3, 8, 20, 22).room(22, 8, 30, 22).room(32, 8, 52, 22).room(54, 8, 62, 22)       // Garage, Hauswirtschaft, Küche, Esszimmer
      .room(64, 8, 70, 45)                                                                   // Terrasse und Garten rechts
      .room(3, 24, 62, 28)                                                                   // Flur
      .room(3, 30, 17, 44).room(19, 30, 31, 44).room(33, 30, 39, 44).room(41, 30, 52, 44).room(54, 30, 62, 44) // Keller, Weinkeller, Treppe, Schlafzimmer, Finns Zimmer
      .room(1, 46, 70, 54)                                                                   // Garten
      .put('D', [10, 7], [11, 7], [2, 15], [21, 15], [31, 15], [53, 15], [63, 15], [67, 7])  // Garagentor, Seitentür, quer durchs Erdgeschoss, Terrassentür, Gartentor
      .put('D', [12, 23], [26, 23], [42, 23], [58, 23], [63, 26])                            // zum Flur
      .put('D', [10, 29], [25, 29], [36, 29], [58, 29], [40, 37], [18, 37], [2, 37], [10, 45]) // Keller, Weinkeller, Treppe, Finn, Schlafzimmer, Kellertüren nach außen
      .room(3, 2, 5, 4, 'P')
      .put('b', [5, 8]).put('o', [41, 15]).put('a', [43, 15]).put('~', [40, 15], [42, 15], [44, 15]) // Palette; Kochinsel, vier Meter
      .put('p', [67, 13]).put('s', [3, 44]).put('l', [35, 8])
      .put('w', [22, 22]).put('q', [60, 8]).put('r', [16, 31]).put('v', [24, 2]).put('e', [25, 44])
      .h('~', 12, 5, 8).h('~', 13, 5, 8).h('~', 11, 14, 18).h('~', 12, 14, 18).h('~', 19, 5, 8).h('~', 19, 14, 17).put('~', [8, 8], [9, 8], [19, 20], [19, 21]) // Paletten in der Garage
      .put('~', [22, 8], [23, 8], [26, 11], [23, 19], [24, 19], [28, 20], [29, 20], [30, 22])                // Hauswirtschaft
      .put('~', [33, 21], [34, 21], [50, 9], [51, 9], [51, 21], [38, 8], [39, 8], [47, 8], [33, 11])         // Küche: Kartons vor den Anschlüssen
      .room(57, 11, 59, 13, '~').put('~', [55, 20], [56, 20], [61, 19], [55, 9])                             // Esszimmer mit Esstisch
      .put('~', [5, 24], [6, 24], [20, 28], [21, 28], [30, 24], [31, 24], [46, 28], [47, 28], [54, 24], [16, 24], [39, 28]) // Flur
      .block(13, 34, 13, 41).put('~', [14, 30], [15, 30], [16, 30], [7, 43], [8, 43], [5, 33], [6, 33], [9, 40], [15, 43]) // Keller: Regal, alte Küche, Sessel
      .block(21, 33, 21, 41).block(29, 33, 29, 41).put('~', [23, 31], [27, 31])                              // Weinregale
      .put('T', [33, 30], [39, 30], [33, 44], [39, 44]).put('~', [36, 40])                                   // Treppe
      .block(44, 39, 48, 42).put('~', [43, 40], [49, 40], [51, 31], [42, 31], [51, 43])                      // Schlafzimmer: Bett, Nachttische
      .block(57, 40, 60, 42).put('~', [55, 31], [61, 31], [61, 36], [56, 43])                                // Finns Zimmer
      .put('T', [14, 2], [34, 1], [46, 2], [58, 1], [69, 5], [65, 20], [69, 24], [66, 31], [69, 37], [65, 42],
        [6, 48], [18, 52], [30, 48], [44, 52], [56, 48], [66, 52], [24, 53], [50, 47], [38, 53])             // Tannen
      .h('T', 9, 65, 69, 4).put('~', [12, 50], [60, 51])                                                     // Schneemänner im Garten
      .rows(),
    variants: [{
      id: 'drei', name: 'Nachts um drei', desc: 'Maita holt sich Wasser, die Schlafmaske auf der Stirn. Jörg sieht nach dem Weinklimaschrank. Auf der Straße geht der Nachbar mit dem Hund.',
      enemies: [
        { type: 'maita', at: [46, 36], dir: 180, patrol: [[46, 36, 9000, 180], [36, 26], [48, 20, 5000, 270], [36, 26]] },
        { type: 'joerg', at: [25, 40], dir: 90, patrol: [[25, 40, 8000, 90], [25, 26, 3500, 0], [25, 40, 6000, 90], [25, 26, 3500, 180]] },
        { type: 'jana', at: [50, 26], dir: 180, patrol: [[50, 26, 5000, 180], [56, 26, 5000, 0]] },
        { type: 'finn', at: [58, 37], dir: 90 },
        { type: 'hundenachbar', at: [14, 4], dir: 180, patrol: [[14, 4, 4000, 180], [44, 4, 4000, 0]] },
      ],
    }, {
      id: 'sechs', name: 'Kurz vor sechs', desc: 'Die Monteure sind zu früh, sitzen am Lieferwagen und frühstücken. Finn zockt im Keller, Jörg ist schon wach und geht den Flur ab.',
      patch: [[24, 2, '.'], [15, 2, 'v']],
      enemies: [
        { type: 'maita', at: [46, 36], dir: 180, patrol: [[46, 36, 7000, 180], [36, 26], [58, 16, 4000, 180], [36, 26]] },
        { type: 'joerg', at: [16, 26], dir: 0, patrol: [[16, 26, 4000, 0], [52, 26, 4000, 180], [25, 26], [25, 40, 6000, 90], [25, 26]] },
        { type: 'jana', at: [36, 38], dir: 270, patrol: [[36, 38, 6000, 270], [36, 33, 6000, 90]] },
        { type: 'finn', at: [9, 38], dir: 180 },
        { type: 'kuechenmonteur', at: [15, 5], dir: 180, look: [180, 90] },
        { type: 'kuechenmonteur', at: [19, 4], dir: 0, look: [0, 270] },
        { type: 'hundenachbar', at: [20, 51], dir: 0, patrol: [[20, 51, 4000, 270], [50, 51, 4000, 270]] },
      ],
    }],
  }],
};
